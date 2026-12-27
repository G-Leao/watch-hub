import React, { useState } from "react";

// Imagem real quando existe. Sem foto, desenha um mostrador ilustrativo
// próprio da peça (nunca foto de outro relógio e sem baixar imagem de marca
// ou loja): paleta, caixa, pulseira, índices e complicações variam de forma
// determinística a partir dos dados da ficha.

const PALETTES = [
  { dial: "#12263f", dial2: "#081627", ink: "#e8eef6", accent: "#c9a86a" },
  { dial: "#101114", dial2: "#050607", ink: "#f2ead8", accent: "#c9a86a" },
  { dial: "#12362b", dial2: "#071f18", ink: "#eaf3ec", accent: "#d6b45a" },
  { dial: "#3d1420", dial2: "#200a12", ink: "#f6e9e4", accent: "#d6b45a" },
  { dial: "#e9e2d2", dial2: "#cfc3aa", ink: "#2b2620", accent: "#8a6d3b" },
  { dial: "#2b3440", dial2: "#151b23", ink: "#eef2f6", accent: "#9fc3e8" },
  { dial: "#4a2f1d", dial2: "#2a1a10", ink: "#f4e8d8", accent: "#d6b45a" },
  { dial: "#d8d5cc", dial2: "#aaa69b", ink: "#24262a", accent: "#7a5c2e" },
  { dial: "#1d2b53", dial2: "#0d1730", ink: "#edf1fb", accent: "#e0b15c" },
  { dial: "#26221f", dial2: "#12100e", ink: "#efe6d4", accent: "#b08d57" },
];

const DIAL_KEYWORDS = [
  [/verde|green/, 2],
  [/azul|blue/, 0],
  [/preto|black/, 1],
  [/vermelho|red|burgundy/, 3],
  [/branco|white|snowflake|enamel|esmalte/, 4],
  [/marrom|brown/, 6],
  [/prata|silver|wimbledon/, 7],
  [/dourado|champagne|gold/, 4],
];

function hashOf(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

function paletteFor(watch, hash) {
  const haystack = `${watch.dialColor || ""} ${watch.model || ""} ${watch.description || ""}`.toLowerCase();
  // Só usa a cor quando a ficha a declara ou a descrição a nomeia; nos
  // demais casos a paleta é apenas ilustrativa, derivada do id.
  if (watch.dialColor) {
    const hit = DIAL_KEYWORDS.find(([re]) => re.test(watch.dialColor.toLowerCase()));
    if (hit) return PALETTES[hit[1]];
  }
  const named = DIAL_KEYWORDS.find(([re]) => re.test(haystack));
  if (named && /snowflake|funky blue|white enamel|esmalte branco|mostrador (azul|verde|preto|branco)/.test(haystack)) {
    return PALETTES[named[1]];
  }
  return PALETTES[hash % PALETTES.length];
}

function caseTone(watch) {
  const material = `${watch.material || ""}`.toLowerCase();
  if (/ouro rosa|ouro vermelho|rose|red gold/.test(material)) return "#c58a6b";
  if (/ouro/.test(material)) return "#c9a24b";
  if (/platina/.test(material)) return "#d7dade";
  if (/safira/.test(material)) return "#b9d2e4";
  if (/cerâmica preta|carbono|pvd preto/.test(material)) return "#2c2e33";
  if (/titânio/.test(material)) return "#8d9299";
  if (/resina/.test(material)) return "#33363c";
  return "#b9bdc4"; // aço e demais
}

function shapeFor(watch) {
  const model = `${watch.brand} ${watch.model} ${watch.reference || ""}`.toLowerCase();
  if (watch.kind === "bolso") return "pocket";
  if (/tank|reverso|santos|monaco|dw-5600|ga-2100|american 1921|quadrad/.test(model)) return "rect";
  if (/richard mille|rm 0|rm 3|big bang|tonda|prx|epic x/.test(model)) return "tonneau";
  return "round";
}

function indexStyleFor(watch) {
  const model = `${watch.brand} ${watch.model} ${watch.description || ""}`.toLowerCase();
  if (/cartier|calatrava|tradition|ballon|classic tourbillon|classic origin|simplicity/.test(model)) return "roman";
  if (/khaki|field|navitimer|spirit|alpinist|tangente|pilot/.test(model)) return "arabic";
  if (/seamaster|submariner|fifty fathoms|superocean|aquis|hydroconquest|pelagos|black bay|sea-dweller|mergulh/.test(model)) return "diver";
  return "baton";
}

const ROMAN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

function Indices({ style, ink, accent, cx, cy, r }) {
  return (
    <g>
      {Array.from({ length: 60 }, (_, i) => (
        <line
          key={`m${i}`}
          x1={cx}
          y1={cy - r}
          x2={cx}
          y2={cy - r + (i % 5 === 0 ? 5 : 2.5)}
          stroke={ink}
          strokeWidth={i % 5 === 0 ? 1 : 0.5}
          opacity={i % 5 === 0 ? 0.85 : 0.4}
          transform={`rotate(${i * 6} ${cx} ${cy})`}
        />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x = cx + Math.sin(angle) * (r - 13);
        const y = cy - Math.cos(angle) * (r - 13);
        if (style === "roman" || style === "arabic") {
          return (
            <text
              key={i}
              x={x}
              y={y + 4}
              textAnchor="middle"
              fontSize={style === "roman" ? 11 : 12}
              fontFamily="Georgia, 'Times New Roman', serif"
              fill={ink}
            >
              {style === "roman" ? ROMAN[i] : i === 0 ? 12 : i}
            </text>
          );
        }
        if (style === "diver" && i % 3 !== 0) {
          return <circle key={i} cx={x} cy={y} r="4.4" fill={ink} opacity="0.92" />;
        }
        return (
          <rect
            key={i}
            x={cx - (i % 3 === 0 ? 2.4 : 1.6)}
            y={cy - r + 7}
            width={i % 3 === 0 ? 4.8 : 3.2}
            height={i % 3 === 0 ? 13 : 10}
            rx="1"
            fill={i === 0 ? accent : ink}
            transform={`rotate(${i * 30} ${cx} ${cy})`}
          />
        );
      })}
    </g>
  );
}

function Subdial({ cx, cy, r, ink, accent, angle }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="rgba(0,0,0,0.22)" stroke={ink} strokeWidth="0.8" opacity="0.95" />
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1={cx}
          y1={cy - r + 1.5}
          x2={cx}
          y2={cy - r + 4}
          stroke={ink}
          strokeWidth="0.6"
          opacity="0.7"
          transform={`rotate(${i * 30} ${cx} ${cy})`}
        />
      ))}
      <line x1={cx} y1={cy} x2={cx} y2={cy - r + 4} stroke={accent} strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${angle} ${cx} ${cy})`} />
      <circle cx={cx} cy={cy} r="1.6" fill={accent} />
    </g>
  );
}

function Complications({ watch, ink, accent, hash }) {
  const comps = watch.complications || [];
  const text = `${watch.model} ${watch.description || ""}`.toLowerCase();
  const parts = [];

  if (comps.includes("cronografo")) {
    parts.push(<Subdial key="c3" cx="138" cy="120" r="17" ink={ink} accent={accent} angle={hash % 360} />);
    parts.push(<Subdial key="c9" cx="62" cy="120" r="17" ink={ink} accent={accent} angle={(hash >> 3) % 360} />);
    if (!comps.includes("tourbillon")) {
      parts.push(<Subdial key="c6" cx="100" cy="158" r="17" ink={ink} accent={accent} angle={(hash >> 5) % 360} />);
    }
  }
  if (comps.includes("tourbillon")) {
    parts.push(
      <g key="tourbillon">
        <circle cx="100" cy="156" r="19" fill="rgba(0,0,0,0.35)" stroke={accent} strokeWidth="1.2" />
        <circle cx="100" cy="156" r="12" fill="none" stroke={ink} strokeWidth="0.8" opacity="0.8" />
        {[0, 60, 120].map((a) => (
          <line key={a} x1="100" y1="140" x2="100" y2="172" stroke={accent} strokeWidth="1.6" transform={`rotate(${a + (hash % 60)} 100 156)`} />
        ))}
        <circle cx="100" cy="156" r="3" fill={accent} />
      </g>,
    );
  }
  if (comps.includes("calendario-perpetuo") || comps.includes("calendario-anual")) {
    parts.push(
      <g key="calendar">
        {[74, 100, 126].map((x, i) => (
          <g key={x}>
            <rect x={x - 10} y="66" width="20" height="13" rx="2" fill="rgba(0,0,0,0.3)" stroke={ink} strokeWidth="0.8" />
            <text x={x} y="76" textAnchor="middle" fontSize="8.5" fill={ink} fontFamily="Georgia, serif">
              {["JAN", "25", "2026"][i]}
            </text>
          </g>
        ))}
      </g>,
    );
  }
  if (comps.includes("data") && !comps.includes("calendario-perpetuo")) {
    parts.push(
      <g key="date">
        <rect x="140" y="113" width="17" height="14" rx="1.5" fill="#f4efe2" stroke={accent} strokeWidth="0.8" />
        <text x="148.5" y="124" textAnchor="middle" fontSize="10" fill="#222" fontFamily="Georgia, serif">
          {1 + (hash % 28)}
        </text>
      </g>,
    );
  }
  if (comps.includes("gmt")) {
    parts.push(
      <g key="gmt">
        <circle cx="100" cy="120" r="66" fill="none" stroke={accent} strokeWidth="0.7" strokeDasharray="2 5.9" opacity="0.8" />
        <path d="M100 62 L95 78 L105 78 Z" fill={accent} transform={`rotate(${(hash >> 4) % 360} 100 120)`} />
      </g>,
    );
  }
  if (comps.includes("repeticao-minutos") || comps.includes("grande-sonnerie")) {
    parts.push(
      <g key="gongs" fill="none" stroke={accent} strokeWidth="1.4" opacity="0.85">
        <path d="M48 78 A58 58 0 0 0 48 162" />
        <path d="M56 84 A50 50 0 0 0 56 156" opacity="0.6" />
      </g>,
    );
  }
  if (comps.includes("ressonancia")) {
    parts.push(
      <g key="resonance">
        <circle cx="72" cy="146" r="13" fill="none" stroke={accent} strokeWidth="1.2" />
        <circle cx="128" cy="146" r="13" fill="none" stroke={accent} strokeWidth="1.2" />
        <circle cx="72" cy="146" r="2.4" fill={ink} />
        <circle cx="128" cy="146" r="2.4" fill={ink} />
      </g>,
    );
  }
  if (comps.includes("hora-satelital")) {
    parts.push(
      <g key="satellite">
        {[64, 100, 136].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={88 + Math.abs(i - 1) * 10} r="13" fill="rgba(0,0,0,0.28)" stroke={accent} strokeWidth="1" />
            <text x={x} y={92 + Math.abs(i - 1) * 10} textAnchor="middle" fontSize="10" fill={ink} fontFamily="Georgia, serif">
              {9 + i}
            </text>
          </g>
        ))}
      </g>,
    );
  }
  if (comps.includes("hora-saltante")) {
    parts.push(
      <g key="jump">
        <rect x="78" y="70" width="44" height="20" rx="3" fill="rgba(0,0,0,0.35)" stroke={accent} strokeWidth="1" />
        <text x="100" y="85" textAnchor="middle" fontSize="14" fill={ink} fontFamily="Georgia, serif" letterSpacing="2">
          10:10
        </text>
      </g>,
    );
  }
  if (/fase da lua|moonphase|moon/.test(text)) {
    parts.push(
      <g key="moon">
        <path d="M78 164 A24 24 0 0 1 122 164 Z" fill="#16233f" stroke={accent} strokeWidth="0.9" />
        <circle cx="100" cy="156" r="7" fill="#e8cf8f" />
        <circle cx="86" cy="160" r="1.3" fill="#fff" />
        <circle cx="114" cy="158" r="1.1" fill="#fff" />
      </g>,
    );
  }
  if (/esquelet|skeleton/.test(text)) {
    parts.push(
      <g key="skeleton" fill="none" stroke={accent} opacity="0.55">
        <circle cx="74" cy="96" r="15" strokeWidth="5" strokeDasharray="4 3" />
        <circle cx="128" cy="142" r="19" strokeWidth="6" strokeDasharray="5 3.5" />
        <circle cx="126" cy="88" r="9" strokeWidth="4" strokeDasharray="3 2.4" />
      </g>,
    );
  }
  return <>{parts}</>;
}

function IllustrativeDial({ watch }) {
  const hash = hashOf(String(watch.id || `${watch.brand}-${watch.model}`));
  const palette = paletteFor(watch, hash);
  const tone = caseTone(watch);
  const shape = shapeFor(watch);
  const indexStyle = indexStyleFor(watch);
  const digital = /dw-5600/.test(`${watch.model} ${watch.reference || ""}`.toLowerCase());
  const initials = (watch.brand || "?")
    .replace(/&/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const hourAngle = ((hash % 12) * 30 + 305) % 360;
  const minuteAngle = (60 + ((hash >> 4) % 5) * 6) % 360;
  const strap = /borracha|rubber/.test(`${watch.braceletMaterial || ""}`.toLowerCase())
    ? "#17191d"
    : ["#1a1a1c", "#3a2618", "#16233f", "#232323"][hash % 4];
  const gid = `dial-${String(watch.id || hash).replace(/[^a-z0-9-]/gi, "-")}`;

  const caseShape =
    shape === "rect" ? (
      <>
        <rect x="48" y="42" width="104" height="156" rx="16" fill={tone} />
        <rect x="56" y="50" width="88" height="140" rx="11" fill={`url(#${gid})`} stroke="rgba(0,0,0,0.35)" />
      </>
    ) : shape === "tonneau" ? (
      <>
        <path d="M62 38 Q100 24 138 38 Q158 120 138 202 Q100 216 62 202 Q42 120 62 38 Z" fill={tone} />
        <path d="M68 48 Q100 36 132 48 Q148 120 132 192 Q100 204 68 192 Q52 120 68 48 Z" fill={`url(#${gid})`} stroke="rgba(0,0,0,0.35)" />
      </>
    ) : (
      <>
        {shape === "pocket" && (
          <g fill="none" stroke={tone} strokeWidth="5">
            <circle cx="100" cy="22" r="12" />
            <path d="M100 34 L100 44" />
          </g>
        )}
        <circle cx="100" cy="120" r="82" fill={tone} />
        <circle cx="100" cy="120" r="82" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
        <circle cx="100" cy="120" r="72" fill={`url(#${gid})`} stroke="rgba(0,0,0,0.4)" />
      </>
    );

  return (
    <svg viewBox="0 0 200 240" aria-hidden="true" className="dialSvg">
      <defs>
        <radialGradient id={gid} cx="50%" cy="38%" r="75%">
          <stop offset="0%" stopColor={palette.dial} />
          <stop offset="100%" stopColor={palette.dial2} />
        </radialGradient>
      </defs>
      {shape !== "pocket" && (
        <g>
          <path d="M74 0 L126 0 L120 52 L80 52 Z" fill={strap} />
          <path d="M80 188 L120 188 L126 240 L74 240 Z" fill={strap} />
          {[10, 22, 34].map((y) => (
            <line key={`t${y}`} x1="76" y1={y} x2="124" y2={y} stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
          ))}
          {[206, 218, 230].map((y) => (
            <line key={`b${y}`} x1="76" y1={y} x2="124" y2={y} stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
          ))}
        </g>
      )}
      {caseShape}
      {digital ? (
        <g>
          <rect x="66" y="92" width="68" height="52" rx="6" fill="#c8cfc2" stroke={palette.accent} />
          <text x="100" y="126" textAnchor="middle" fontSize="21" fill="#20241f" fontFamily="'Courier New', monospace" fontWeight="bold">
            10:10
          </text>
          <text x="100" y="82" textAnchor="middle" fontSize="10" fill={palette.ink} letterSpacing="3">
            {initials}
          </text>
        </g>
      ) : (
        <g>
          <Indices style={indexStyle} ink={palette.ink} accent={palette.accent} cx={100} cy={120} r={shape === "rect" ? 58 : 66} />
          <text x="100" y="92" textAnchor="middle" fontSize="12" fill={palette.ink} letterSpacing="4" fontFamily="Georgia, serif">
            {initials}
          </text>
          <Complications watch={watch} ink={palette.ink} accent={palette.accent} hash={hash} />
          <line x1="100" y1="120" x2="100" y2="84" stroke={palette.ink} strokeWidth="4.4" strokeLinecap="round" transform={`rotate(${hourAngle} 100 120)`} />
          <line x1="100" y1="120" x2="100" y2="66" stroke={palette.ink} strokeWidth="3" strokeLinecap="round" transform={`rotate(${minuteAngle} 100 120)`} />
          <line x1="100" y1="136" x2="100" y2="62" stroke={palette.accent} strokeWidth="1.3" strokeLinecap="round" transform={`rotate(${(hash >> 6) % 360} 100 120)`} />
          <circle cx="100" cy="120" r="4" fill={palette.accent} stroke="rgba(0,0,0,0.4)" />
        </g>
      )}
      <rect x="182" y="112" width="7" height="16" rx="2" fill={tone} />
    </svg>
  );
}

export default function WatchImage({ watch, className = "" }) {
  const [failed, setFailed] = useState(false);
  const name = `${watch.brand} ${watch.model}`;

  if (watch.imageUrl && !failed) {
    return <img className={className || "watchImg"} src={watch.imageUrl} alt={name} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
  }

  return (
    <div className={`dialPlaceholder ${className}`} role="img" aria-label={`${name}: mostrador ilustrativo`}>
      <IllustrativeDial watch={watch} />
      <span className="dialLabel">Mostrador ilustrativo</span>
    </div>
  );
}
