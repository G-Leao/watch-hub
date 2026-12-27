import { COMPLICATION_LABELS } from "../data/catalog.js";
import { resolveBrand } from "../data/brands.js";
import { bestValueIn } from "./watchModel.js";

export const SORTS = {
  destaque: "Destaques",
  yearDesc: "Mais recentes",
  yearAsc: "Mais antigos",
  nome: "Marca A–Z",
  priceDesc: "Maior preço (na moeda escolhida)",
  priceAsc: "Menor preço (na moeda escolhida)",
  caixaAsc: "Menor caixa",
  caixaDesc: "Maior caixa",
};
export const DIAMETER_RANGES = {
  ate36: { label: "Até 36 mm", min: 0, max: 37 },
  "37a39": { label: "37 a 39 mm", min: 37, max: 40 },
  "40a42": { label: "40 a 42 mm", min: 40, max: 43 },
  "43mais": { label: "43 mm ou mais", min: 43, max: Infinity },
};

// Primeira medida documentada da caixa, em mm. Ficha com medidas
// alternativas (por exemplo "34 ou 37mm") fica fora do filtro de caixa,
// para eu não escolher uma medida pela peça.
export function caseSizeMm(w) {
  const text = String(w?.diameter ?? "");
  if (!text || /\bou\b/i.test(text)) return null;
  const match = text.replace(",", ".").match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}
export const CURRENCIES = ["BRL", "CHF", "USD"];

const norm = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function parseFilters(params) {
  const get = (k) => params.get(k) || "";
  const currency = CURRENCIES.includes(get("moeda")) ? get("moeda") : "";
  let sort = SORTS[get("ordem")] ? get("ordem") : "destaque";
  if (!currency && (sort === "priceDesc" || sort === "priceAsc")) sort = "destaque";
  const num = (k) => {
    const n = Number(get(k));
    return get(k) !== "" && Number.isFinite(n) && n >= 0 ? n : null;
  };
  return {
    q: get("q"),
    brand: resolveBrand(get("marca"))?.slug || "",
    segment: ["luxo", "entrada"].includes(get("segmento")) ? get("segmento") : "",
    comps: get("comp").split(",").filter((c) => COMPLICATION_LABELS[c]),
    edition: ["qualquer", "unica"].includes(get("edicao")) ? get("edicao") : "",
    vintage: get("vintage") === "1",
    material: get("material"),
    photo: get("foto") === "oficial",
    diameter: DIAMETER_RANGES[get("caixa")] ? get("caixa") : "",
    currency,
    min: num("min"),
    max: num("max"),
    sort,
    page: Math.max(1, Number(get("pagina")) || 1),
  };
}

function searchText(w) {
  const comps = (w.complications || []).map((c) => COMPLICATION_LABELS[c] || c).join(" ");
  return norm([w.brand, w.model, w.reference, w.caliber, w.movement, w.material, w.dialColor, w.year, comps].join(" "));
}

export function applyFilters(watches, f) {
  const terms = norm(f.q).split(/\s+/).filter(Boolean);
  const out = watches.filter((w) => {
    if (f.brand && w.brandSlug !== f.brand) return false;
    if (f.segment && w.segment !== f.segment) return false;
    if (f.comps.length && !f.comps.every((c) => (w.complications || []).includes(c))) return false;
    if (f.edition === "qualquer" && !w.edition) return false;
    if (f.edition === "unica" && w.edition !== "unica") return false;
    if (f.vintage && !w.vintage) return false;
    if (f.material && w.material !== f.material) return false;
    if (f.photo && !w.imageUrl) return false;
    if (f.diameter) {
      const size = caseSizeMm(w);
      const range = DIAMETER_RANGES[f.diameter];
      if (size === null || size < range.min || size >= range.max) return false;
    }
    if (f.currency && (f.min !== null || f.max !== null)) {
      const v = bestValueIn(w, f.currency);
      if (v === null) return false;
      if (f.min !== null && v < f.min) return false;
      if (f.max !== null && v > f.max) return false;
    }
    if (terms.length) {
      const hay = searchText(w);
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    return true;
  });

  const cmp = {
    destaque: () => 0,
    yearDesc: (a, b) => (b.year ?? -1) - (a.year ?? -1),
    yearAsc: (a, b) => (a.year ?? 1e9) - (b.year ?? 1e9),
    nome: (a, b) => `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`, "pt-BR"),
    priceDesc: (a, b) => (bestValueIn(b, f.currency) ?? -1) - (bestValueIn(a, f.currency) ?? -1),
    priceAsc: (a, b) => (bestValueIn(a, f.currency) ?? 1e15) - (bestValueIn(b, f.currency) ?? 1e15),
    caixaAsc: (a, b) => (caseSizeMm(a) ?? 1e9) - (caseSizeMm(b) ?? 1e9),
    caixaDesc: (a, b) => (caseSizeMm(b) ?? -1) - (caseSizeMm(a) ?? -1),
  }[f.sort];
  return [...out].sort(cmp); // sort estável: "destaque" mantém a ordem curada
}

export function availableComplications(watches) {
  const set = new Set(watches.flatMap((w) => w.complications || []));
  return Object.keys(COMPLICATION_LABELS).filter((k) => set.has(k));
}
export function availableMaterials(watches) {
  return [...new Set(watches.map((w) => w.material).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}
