import { cacheLife } from "next/cache";

// Looks up a person's members of Congress from their home address.
// 1. The U.S. Census Bureau geocoder turns the address into a congressional district
//    (with OpenStreetMap as a fallback for addresses Census doesn't know).
// 2. The public @unitedstates congress-legislators dataset gives who holds that seat.
// None of these services needs an API key. The Census API does not allow browser (CORS)
// requests, so the lookup runs here on the server.

const CENSUS_URL = "https://geocoding.geo.census.gov/geocoder/geographies";
const OSM_URL = "https://nominatim.openstreetmap.org/search";
const LEGISLATORS_URL =
  "https://unitedstates.github.io/congress-legislators/legislators-current.json";

export type Official = {
  name: string;
  salutation: string;
  title: "U.S. Representative" | "U.S. Delegate" | "U.S. Senator";
  party: string;
  phone?: string;
  url?: string;
  contactForm?: string;
};

export type LookupResult =
  | {
      partial?: false;
      matchedAddress: string;
      state: string;
      district: string;
      officials: Official[];
    }
  | { partial: true; state: string; officials: Official[] };

type Legislator = {
  lastName: string;
  fullName: string;
  type: "rep" | "sen";
  state: string;
  district?: number;
  party: string;
  phone?: string;
  url?: string;
  contactForm?: string;
};

type RawLegislator = {
  name: { official_full?: string; first: string; last: string };
  terms: {
    type: "rep" | "sen";
    state: string;
    district?: number;
    party: string;
    phone?: string;
    url?: string;
    contact_form?: string;
  }[];
};

// Members of Congress for which territories are non-voting delegates.
const DELEGATE_STATES = new Set(["DC", "PR", "GU", "VI", "AS", "MP"]);

async function getLegislators(): Promise<Legislator[]> {
  "use cache";
  cacheLife("hours");
  const res = await fetch(LEGISLATORS_URL);
  if (!res.ok) throw new Error(`Legislators data returned ${res.status}`);
  const raw = (await res.json()) as RawLegislator[];
  // Keep only the fields we use; the full file is ~1.5 MB.
  return raw.map(({ name, terms }) => {
    const t = terms[terms.length - 1];
    return {
      lastName: name.last,
      fullName: name.official_full ?? `${name.first} ${name.last}`,
      type: t.type,
      state: t.state,
      district: t.district,
      party: t.party,
      phone: t.phone,
      url: t.url,
      contactForm: t.contact_form,
    };
  });
}

// The Congress currently in session. Each one starts on Jan 3 of an odd year
// (the 119th began Jan 3, 2025).
function currentCongress(now = new Date()): number {
  const year = now.getUTCFullYear();
  let n = Math.floor((year - 1789) / 2) + 1;
  if (year % 2 === 1 && now.getUTCMonth() === 0 && now.getUTCDate() < 3) n -= 1;
  return n;
}

type Geography = Record<string, string>;
type Geographies = Record<string, Geography[]>;
type Place = { kind: "address"; address: string } | { kind: "point"; lat: string; lon: string };
type GeoResult = {
  matchedAddress: string;
  state?: string;
  session?: number;
  district?: number;
};

function readGeographies(g: Geographies) {
  const cdKey = Object.keys(g).find((k) => k.endsWith("Congressional Districts"));
  const cd = cdKey ? g[cdKey]?.[0] : undefined;
  return {
    state: g["States"]?.[0]?.STUSAB,
    session: cd ? Number(cd.CDSESSN) : undefined,
    // GEOID is the 2-digit state FIPS code followed by the 2-digit district.
    district: cd ? Number(cd.GEOID.slice(2)) : undefined,
  };
}

// Ask the Census Bureau which district an address (or a map point) is in.
async function censusLookup(
  place: Place,
  vintage: string,
  label = "",
): Promise<GeoResult | null> {
  const params = new URLSearchParams({
    benchmark: "Public_AR_Current",
    vintage,
    layers: "all",
    format: "json",
  });
  let url: string;
  if (place.kind === "address") {
    params.set("address", place.address);
    url = `${CENSUS_URL}/onelineaddress?${params}`;
  } else {
    params.set("x", place.lon);
    params.set("y", place.lat);
    url = `${CENSUS_URL}/coordinates?${params}`;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Census geocoder returned ${res.status}`);
  const data = (await res.json()) as {
    result?: {
      addressMatches?: { matchedAddress: string; geographies: Geographies }[];
      geographies?: Geographies;
    };
  };
  if (place.kind === "address") {
    const match = data.result?.addressMatches?.[0];
    if (!match) return null;
    return { matchedAddress: match.matchedAddress, ...readGeographies(match.geographies) };
  }
  if (!data.result?.geographies) return null;
  return { matchedAddress: label, ...readGeographies(data.result.geographies) };
}

// Right after an election, the Census "Current" maps already show the next
// Congress's districts while the old members are still in office. Fall back to
// recent yearly vintages until we find maps that match who is serving now.
async function lookupForCongress(place: Place, congress: number, label?: string) {
  const first = await censusLookup(place, "Current_Current", label);
  if (!first || first.session === congress) return first;
  const year = new Date().getUTCFullYear();
  for (const y of [year, year - 1, year - 2]) {
    const g = await censusLookup(place, `ACS${y}_Current`, label).catch(() => null);
    if (g?.session === congress) return g;
  }
  return first;
}

// The Census address list misses many real addresses (campuses, new buildings,
// some apartments). When it has no match, find the place on OpenStreetMap and
// look up the district for that map point instead.
type OsmResult = {
  lat: string;
  lon: string;
  addresstype: string;
  display_name: string;
  address: { house_number?: string; "ISO3166-2-lvl4"?: string };
};

// Results this broad can span several House districts.
const VAGUE_PLACES = new Set([
  "state", "county", "city", "town", "village", "hamlet", "municipality",
  "postcode", "suburb", "neighbourhood", "quarter", "city_district",
  "borough", "district", "region", "road",
]);

async function osmSearch(address: string) {
  const params = new URLSearchParams({
    q: address,
    format: "jsonv2",
    countrycodes: "us",
    limit: "1",
    addressdetails: "1",
  });
  const res = await fetch(`${OSM_URL}?${params}`, {
    // OpenStreetMap's usage policy asks apps to identify themselves.
    headers: { "User-Agent": "SYN100-Data-Center-Letter/1.0" },
  });
  if (!res.ok) return null;
  const [hit] = (await res.json()) as OsmResult[];
  if (!hit) return null;
  const state = hit.address["ISO3166-2-lvl4"]?.replace(/^US-/, "");
  // Only trust a map point if the person typed a street number. Otherwise a
  // city name can match a single landmark in it (e.g. "San Diego, CA" matches
  // the train station) and give a confident but wrong district.
  const withoutZip = address.replace(/\b\d{5}(-\d{4})?\b(\s*,?\s*(USA?|United States))?\s*$/i, "");
  const precise = /\d/.test(withoutZip) && !VAGUE_PLACES.has(hit.addresstype);
  return { ...hit, state, precise };
}

async function findDistrict(
  address: string,
  congress: number,
): Promise<GeoResult | { partial: true; state?: string } | null> {
  const direct = await lookupForCongress({ kind: "address", address }, congress);
  if (direct) return direct;

  const osm = await osmSearch(address).catch(() => null);
  if (!osm) return null;
  if (!osm.precise) return { partial: true, state: osm.state };
  return lookupForCongress(
    { kind: "point", lat: osm.lat, lon: osm.lon },
    congress,
    osm.display_name.replace(/, United States$/, ""),
  );
}

const PARTY_ABBR: Record<string, string> = {
  Democrat: "D",
  Republican: "R",
  Independent: "I",
};

function toOfficial(l: Legislator): Official {
  const delegate = l.type === "rep" && DELEGATE_STATES.has(l.state);
  return {
    name: l.fullName,
    salutation:
      l.type === "sen"
        ? `Senator ${l.lastName}`
        : delegate
          ? `Delegate ${l.lastName}`
          : `Representative ${l.lastName}`,
    title:
      l.type === "sen"
        ? "U.S. Senator"
        : delegate
          ? "U.S. Delegate"
          : "U.S. Representative",
    party: PARTY_ABBR[l.party] ?? l.party,
    phone: l.phone,
    url: l.url,
    contactForm: l.contactForm,
  };
}

function notFound() {
  return Response.json(
    {
      error:
        "We couldn't find that place. Check the spelling and try including the state, like “Springfield, IL”.",
    },
    { status: 404 },
  );
}

export async function GET(request: Request) {
  const address = new URL(request.url).searchParams.get("address")?.trim();
  if (!address || address.length < 5 || address.length > 200) {
    return Response.json(
      { error: "Enter your city and state, like “Springfield, IL”." },
      { status: 400 },
    );
  }

  try {
    const [geo, legislators] = await Promise.all([
      findDistrict(address, currentCongress()),
      getLegislators(),
    ]);

    const senatorsOf = (state: string) =>
      legislators.filter((l) => l.type === "sen" && l.state === state);

    // Only a city, ZIP code or street name: we know the state, so show the
    // senators, but the House district needs a full street address.
    if (geo && "partial" in geo) {
      if (!geo.state) return notFound();
      const result: LookupResult = {
        partial: true,
        state: geo.state,
        officials: senatorsOf(geo.state).map(toOfficial),
      };
      return Response.json(result);
    }

    if (!geo || !geo.state || geo.district === undefined) return notFound();

    // At-large seats are 00 in Census data (98 for DC's delegate) and 0 in the
    // legislators data.
    const district = geo.district === 98 ? 0 : geo.district;
    const rep = legislators.filter(
      (l) => l.type === "rep" && l.state === geo.state && l.district === district,
    );

    const result: LookupResult = {
      matchedAddress: geo.matchedAddress,
      state: geo.state,
      district: district === 0 ? "At-large" : String(district),
      officials: [...rep, ...senatorsOf(geo.state)].map(toOfficial),
    };
    return Response.json(result);
  } catch {
    return Response.json(
      {
        error:
          "The lookup service isn't responding right now. Please try again in a minute.",
      },
      { status: 502 },
    );
  }
}
