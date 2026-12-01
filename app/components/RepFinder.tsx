"use client";

import { useState } from "react";
import type { LookupResult, Official } from "../api/representatives/route";

type Props = {
  selected: string | null;
  onSelect: (official: Official) => void;
};

export default function RepFinder({ selected, onSelect }: Props) {
  const [address, setAddress] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const [result, setResult] = useState<LookupResult | null>(null);
  const [error, setError] = useState("");

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    const query = address.trim();
    if (!query) return;
    setStatus("loading");
    setError("");
    try {
      const res = await fetch(
        `/api/representatives?address=${encodeURIComponent(query)}`,
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setResult(data as LookupResult);
      setStatus("done");
    } catch (err) {
      setResult(null);
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Something went wrong. Please try again.",
      );
      setStatus("error");
    }
  }

  const hasRep = result?.officials.some((o) => o.title !== "U.S. Senator");

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-line bg-white px-6 py-7 shadow-[0_2px_8px_rgba(30,68,51,0.06)] sm:px-9">
      <div className="flex flex-col gap-1.5">
        <h3 className="m-0 text-xl font-semibold text-forest">
          Find your representative
        </h3>
        <p className="m-0 text-muted">
          Enter your home address to see who represents you in Congress. Your
          address is sent to the U.S. Census Bureau (and OpenStreetMap, if
          needed) to find your district, and is not saved.
        </p>
      </div>

      <form onSubmit={lookup} className="flex flex-wrap gap-3">
        <label htmlFor="rep-address" className="sr-only">
          Home address
        </label>
        <input
          id="rep-address"
          type="text"
          autoComplete="street-address"
          placeholder="123 Main St, Springfield, IL 62701"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="min-h-12 min-w-0 flex-[1_1_260px] rounded-full border border-sage-300 bg-cream px-5 text-base text-ink placeholder:text-muted focus:border-moss focus:outline-2 focus:outline-moss"
        />
        <button
          type="submit"
          disabled={status === "loading" || !address.trim()}
          className="inline-flex min-h-12 flex-none cursor-pointer items-center gap-2 rounded-full bg-forest px-6 text-base font-semibold text-cream hover:bg-moss disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          {status === "loading" ? "Searching…" : "Search"}
        </button>
      </form>

      <div aria-live="polite">
        {status === "error" && (
          <p className="m-0 rounded-2xl bg-amber-soft px-5 py-3 text-bark">
            {error}
          </p>
        )}

        {status === "done" && result && (
          <div className="flex flex-col gap-4">
            {result.partial ? (
              <p className="m-0 rounded-2xl bg-amber-soft px-5 py-3 text-bark">
                Here are your {result.state} senators. Cities and ZIP codes can
                cover more than one House district, so add your street address
                (like &ldquo;123 Main St&rdquo;) to find your representative.
              </p>
            ) : (
              <p className="m-0 text-[15px] text-muted">
                Results for{" "}
                <span className="font-medium text-ink">{result.matchedAddress}</span>{" "}
                · {result.state} district {result.district}
              </p>
            )}
            {!result.partial && !hasRep && (
              <p className="m-0 text-[15px] text-muted">
                This House seat is currently vacant.
              </p>
            )}
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
              {result.officials.map((o) => {
                const isSelected = selected === o.salutation;
                return (
                  <li
                    key={o.name}
                    className={`flex flex-col gap-2 rounded-2xl border px-5 py-4 ${
                      isSelected ? "border-moss bg-mist" : "border-line bg-white"
                    }`}
                  >
                    <div>
                      <span className="label">{o.title}</span>
                      <p className="m-0 text-lg font-semibold text-forest">
                        {o.name}{" "}
                        <span className="font-normal text-muted">({o.party})</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
                      {o.phone && <a href={`tel:${o.phone}`}>{o.phone}</a>}
                      {(o.contactForm ?? o.url) && (
                        <a
                          href={o.contactForm ?? o.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {o.contactForm ? "Contact form" : "Website"}
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onSelect(o)}
                      className={`mt-1 min-h-10 cursor-pointer self-start rounded-full px-4 text-[15px] font-semibold ${
                        isSelected
                          ? "bg-moss text-white"
                          : "border border-forest bg-transparent text-forest hover:bg-mist"
                      }`}
                    >
                      {isSelected ? "Added to letter ✓" : "Use in my letter"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
