// Endereço de cada item (uma página por item, para buscadores e para compartilhar):
//   <idioma>/<categoria>/<nome>-<id>/   — o português fica na raiz, sem prefixo.
// O id vem do jogo (tipo-id do 1º item; set = id do set), então o endereço não muda quando os dados são regerados.
// Usado pelo app (abre o item do endereço e mantém o endereço em dia) e por scripts/prerender.mjs (gera as páginas).
// Guias (guides.js) não são itens do jogo: o endereço é só o nome do guia no idioma (guia/natal-2026/,
// es/guia/navidad-2026/, en/guide/christmas-2026/) e o id é o do guia, igual nos três.
import { norm } from "./catalog.js";
import { guideSlug, guideBySlug } from "./guides.js";

// Endereço principal do site (Vercel). A cópia do GitHub Pages aponta para cá nos links canônicos.
export const MAIN_SITE = "https://shaiya-costumes.vercel.app/";

export const ROUTE_LANGS = ["pt", "es", "en"];
export const ROUTE_CATS = ["costume", "set", "weapon", "mount", "wing", "pet", "monster", "map", "guide"];
export const CAT_SEG = {
  pt: { costume: "fantasia", set: "set", weapon: "arma", mount: "montaria", wing: "asa", pet: "pet", monster: "monstro", map: "mapa", guide: "guia" },
  es: { costume: "disfraz", set: "conjunto", weapon: "arma", mount: "montura", wing: "alas", pet: "mascota", monster: "monstruo", map: "mapa", guide: "guia" },
  en: { costume: "costume", set: "set", weapon: "weapon", mount: "mount", wing: "wings", pet: "pet", monster: "monster", map: "map", guide: "guide" },
};
const ONE_ID = ["set", "monster", "map"];   // id de um número só (set = id do set; monstro = id no DBMonsterData; mapa = número do mapa)

export const langPrefix = (lang) => (lang === "pt" ? "" : lang + "/");

export function slugify(s) {
  const out = norm(s).replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return out.slice(0, 60).replace(/-+$/, "") || "item";
}

/** Id estável do item no jogo. Serve para as linhas das listas (que guardam os campos originais). */
export function itemId(cat, g) {
  if (!g) return "";
  if (ONE_ID.includes(cat) || cat === "guide") return String(g.id);
  if (cat === "costume") return `${g.t}-${g.i}`;
  const x = g.items && g.items[0];
  return x ? `${x[0]}-${x[1]}` : "";
}

export const homePath = (lang) => langPrefix(lang);
export const catPath = (lang, cat) => `${langPrefix(lang)}${CAT_SEG[lang][cat]}/`;
export const itemPath = (lang, cat, name, id) => (cat === "guide"
  ? `${catPath(lang, cat)}${guideSlug(id, lang)}/`
  : `${catPath(lang, cat)}${slugify(name)}-${id}/`);

/**
 * Caminho relativo à raiz do site → { lang, cat, id }. Raiz ("") = { lang: null } (vale o idioma do navegador);
 * sem categoria conhecida = só o idioma.
 */
export function parseRoute(rel) {
  const parts = rel.split("/").filter((p) => p && p !== "index.html");
  if (!parts.length) return { lang: null };
  let lang = "pt";
  if (parts[0] === "es" || parts[0] === "en") lang = parts.shift();
  const cat = ROUTE_CATS.find((c) => CAT_SEG[lang][c] === parts[0]);
  if (!cat) return { lang };
  if (cat === "guide") { const g = guideBySlug(parts[1] || ""); return { lang, cat, id: g ? g.id : null }; }
  const m = (parts[1] || "").match(ONE_ID.includes(cat) ? /-(\d+)$/ : /-(\d+-\d+)$/);
  return { lang, cat, id: m ? m[1] : null };
}
