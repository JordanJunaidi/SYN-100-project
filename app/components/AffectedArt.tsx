import type { ReactNode } from "react";

/*
 * Illustrations for the "Who pays the price" cards, in the same flat style as
 * the hero landscape. The canvas is wider than a card, so keep the important
 * parts between x=135 and x=465: the sides are cropped on narrow cards.
 */
function Scene({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 600 190"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
      className="block h-[190px] w-full"
    >
      {children}
    </svg>
  );
}

function House({
  x,
  y,
  wall,
  roof,
}: {
  x: number;
  y: number;
  wall: string;
  roof: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="34" y="4" width="7" height="16" fill={roof} />
      <rect y="24" width="50" height="34" fill={wall} />
      <path d="M-5 26 L25 2 L55 26 Z" fill={roof} />
      <rect x="20" y="40" width="11" height="18" fill="#5C3A0A" />
      <rect x="6" y="33" width="9" height="9" fill="#FBEFD9" />
      <rect x="36" y="33" width="9" height="9" fill="#FBEFD9" />
    </g>
  );
}

export function NeighborhoodArt() {
  return (
    <Scene label="Illustration of small houses beside a large data center with hazy air above it">
      <rect width="600" height="190" fill="#E6EDE2" />
      {/* haze */}
      <g fill="#7E9A79" opacity="0.35">
        <ellipse cx="345" cy="44" rx="34" ry="14" />
        <ellipse cx="382" cy="31" rx="44" ry="17" />
        <ellipse cx="426" cy="40" rx="30" ry="12" />
      </g>
      <path
        d="M0 132 C 120 100 240 128 360 118 S 520 100 600 116 L600 190 L0 190 Z"
        fill="#B9CDB3"
      />
      {/* data center */}
      <rect x="350" y="58" width="9" height="30" fill="#2F6B4F" />
      <rect x="372" y="64" width="9" height="24" fill="#2F6B4F" />
      <rect x="330" y="86" width="132" height="70" rx="5" fill="#1E4433" />
      <rect x="330" y="79" width="132" height="12" rx="4" fill="#2F6B4F" />
      {[100, 118, 136].map((y) => (
        <g key={y}>
          <rect x="346" y={y} width="104" height="7" rx="3.5" fill="#8FAE8B" />
          <circle cx="338" cy={y + 3.5} r="2" fill="#E2A23B" />
        </g>
      ))}
      <path
        d="M0 154 C 180 144 400 160 600 148 L600 190 L0 190 Z"
        fill="#8FAE8B"
      />
      <House x={140} y={104} wall="#EADBC0" roof="#94570F" />
      <House x={207} y={112} wall="#FAF7F0" roof="#2F6B4F" />
      <House x={274} y={100} wall="#E2A23B" roof="#5C3A0A" />
    </Scene>
  );
}

function Pylon({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      stroke="#5C3A0A"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path d="M-24 120 L-6 0 L6 0 L24 120" />
      <path d="M-34 18 H34 M-28 40 H28" />
      <path d="M-9 20 L12 46 M9 20 L-12 46 M-13 50 L17 82 M13 50 L-17 82 M-18 86 L22 118 M18 86 L-22 118" />
    </g>
  );
}

export function PowerLinesArt() {
  return (
    <Scene label="Illustration of transmission towers and power lines crossing farmland next to a house">
      <rect width="600" height="190" fill="#FBEFD9" />
      <circle cx="434" cy="40" r="17" fill="#E2A23B" />
      <path
        d="M0 118 C 150 96 300 126 450 108 S 560 108 600 112 L600 190 L0 190 Z"
        fill="#EADBC0"
      />
      {/* lines */}
      <g stroke="#5C3A0A" strokeWidth="1.5" fill="none">
        <path d="M0 38 Q 80 62 158 44 M226 44 Q 285 82 345 37 M395 37 Q 500 80 600 42" />
        <path d="M0 58 Q 80 84 164 64 M220 64 Q 285 100 350 55 M390 55 Q 500 100 600 62" />
      </g>
      <Pylon x={192} y={28} />
      <Pylon x={370} y={24} scale={0.76} />
      <House x={265} y={94} wall="#FAF7F0" roof="#94570F" />
      {/* field and fence */}
      <path
        d="M0 152 C 200 140 400 162 600 146 L600 190 L0 190 Z"
        fill="#8FAE8B"
      />
      <g stroke="#2F6B4F" strokeWidth="2.5" fill="none">
        <path d="M110 190 Q 220 164 330 157 M250 190 Q 320 168 400 159 M400 190 Q 440 170 480 157" />
      </g>
      <g stroke="#5C3A0A" strokeWidth="3" strokeLinecap="round">
        <path d="M388 140 V164 M416 138 V162 M444 137 V161 M472 136 V160" />
        <path d="M382 147 L480 142 M382 156 L480 151" />
      </g>
    </Scene>
  );
}

export function WildlifeArt() {
  return (
    <Scene label="Illustration of a deer among trees at night, facing a brightly lit data center">
      <rect width="600" height="190" fill="#1E2A22" />
      {/* moon and stars */}
      <circle cx="165" cy="36" r="13" fill="#FAF7F0" />
      <circle cx="172" cy="31" r="12" fill="#1E2A22" />
      <g fill="#FAF7F0" opacity="0.8">
        <circle cx="120" cy="22" r="1.5" />
        <circle cx="212" cy="52" r="1.5" />
        <circle cx="244" cy="22" r="1.5" />
        <circle cx="288" cy="42" r="1" />
      </g>
      {/* glow from security lights */}
      <ellipse
        cx="390"
        cy="100"
        rx="105"
        ry="82"
        fill="#E2A23B"
        opacity="0.16"
      />
      <ellipse
        cx="390"
        cy="108"
        rx="74"
        ry="56"
        fill="#E2A23B"
        opacity="0.18"
      />
      <rect x="330" y="98" width="112" height="54" rx="4" fill="#2F6B4F" />
      {[108, 123, 138].map((y) => (
        <rect
          key={y}
          x="340"
          y={y}
          width="92"
          height="6"
          rx="3"
          fill="#FBEFD9"
        />
      ))}
      {/* floodlights */}
      {[316, 454].map((x) => (
        <g key={x}>
          <path
            d={`M${x} 56 L${x - 34} 152 L${x + 34} 152 Z`}
            fill="#FBEFD9"
            opacity="0.2"
          />
          <rect x={x - 2} y="58" width="4" height="94" fill="#7E9A79" />
          <rect x={x - 9} y="52" width="18" height="8" rx="3" fill="#FBEFD9" />
        </g>
      ))}
      <path
        d="M0 150 C 180 138 400 158 600 144 L600 190 L0 190 Z"
        fill="#2F6B4F"
      />
      {/* trees */}
      <g fill="#8FAE8B">
        <path d="M142 154 l20 -62 l20 62 z" />
        <path d="M118 158 l15 -42 l15 42 z" />
        <path d="M60 156 l22 -66 l22 66 z" />
        <path d="M530 150 l18 -54 l18 54 z" />
      </g>
      {/* deer, facing the lights */}
      <g fill="#EADBC0" stroke="#EADBC0" strokeLinecap="round">
        <ellipse cx="226" cy="138" rx="27" ry="14" stroke="none" />
        <path d="M242 134 L255 111" strokeWidth="11" fill="none" />
        <ellipse cx="261" cy="108" rx="11" ry="7" stroke="none" />
        <path d="M253 104 L245 97" strokeWidth="4" fill="none" />
        <path
          d="M256 102 L253 86 M254 93 L246 86 M262 102 L267 86 M265 93 L274 88"
          strokeWidth="2.5"
          fill="none"
        />
        <path
          d="M207 143 L203 171 M218 147 L219 171 M236 147 L234 171 M245 142 L250 171"
          strokeWidth="4.5"
          fill="none"
        />
        <path d="M201 133 L194 127" strokeWidth="5" fill="none" />
      </g>
      <circle cx="264" cy="106" r="1.6" fill="#1E2A22" />
      <path
        d="M0 176 C 150 164 350 184 600 168 L600 190 L0 190 Z"
        fill="#1E4433"
      />
    </Scene>
  );
}
