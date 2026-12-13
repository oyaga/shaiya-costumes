// Páginas para buscadores e para compartilhar, geradas DEPOIS do `vite build` (npm/bun run build):
//   - uma por item, uma por categoria e a inicial, nos 3 idiomas (endereços em src/routes.js);
//   - sitemap.xml (com as versões de cada idioma), robots.txt e 404.html.
// Cada página é o dist/index.html do build com título, descrição, links canônicos/alternativos e um conteúdo
// estático dentro de #root (nome, atributos, versões, links) — é o que o buscador lê sem rodar JavaScript; o
// app troca esse conteúdo ao montar e abre o item pelo endereço. Usa os mesmos textos, rotas e atributos do app.
// Endereço dos links absolutos (canônico, sitemap, imagem): SITE_URL (env) > domínio de produção que a Vercel
// informa no build (VERCEL_PROJECT_PRODUCTION_URL — acompanha um domínio próprio, se um dia tiver) > MAIN_SITE.
// O build do GitHub Pages também aponta para a Vercel: lá é só uma cópia.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeT, HTML_LANG } from "../src/i18n.js";
import { statChips, mobSummary, mobVariant, visualName, LANG_IX, mapName, mapSummary, lvText, dropTier } from "../src/catalog.js";
import { MAIN_SITE, ROUTE_LANGS, ROUTE_CATS, itemId, itemPath, catPath, homePath } from "../src/routes.js";
import { EL_ICON, EL_ORDER, hit } from "../src/elements.js";
import { GUIDES, ITEM_NAMES, parseRich, pick, guideDate } from "../src/guides.js";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(repo, "dist");
const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE = (process.env.SITE_URL || (vercelProd ? `https://${vercelProd}/` : MAIN_SITE)).replace(/\/?$/, "/");
const LANG_NAME = { pt: "Português", es: "Español", en: "English" };
const OG_LOCALE = { pt: "pt_BR", es: "es_ES", en: "en_US" };
const HREFLANG = { pt: "pt-BR", es: "es", en: "en" };
const NEIGHBORS = 12;   // links "mais itens" em cada página de item

const readJSON = (f) => JSON.parse(fs.readFileSync(path.join(dist, "data", f), "utf8"));
const catalog = readJSON("catalog.json");
const gear = readJSON("gear.json");
const TR = { pt: null, es: readJSON("i18n/es.json"), en: readJSON("i18n/en.json") };
const MOBS = fs.existsSync(path.join(dist, "data", "monsters.json")) ? readJSON("monsters.json").mobs : [];
const MAPS = fs.existsSync(path.join(dist, "data", "maps.json")) ? readJSON("maps.json").maps : [];
const TPL = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const HAS_OG = fs.existsSync(path.join(dist, "og.jpg"));   // imagem de compartilhamento (public/og.jpg, 1200x630)

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const oneLine = (s) => String(s || "").replace(/\s+/g, " ").trim();
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");
const sortKey = (g) => g.name.replace(/^[[(]SP[\])]\s*/i, "");

// ── catálogo por idioma (mesma montagem do App: loc / gearL / lists) ──────────────────────────
function localizeItems(items, tr) {
  if (!tr) return items;
  return items.map((x) => { const l = tr.items[`${x[0]}-${x[1]}`]; return l ? [x[0], x[1], l[0], x[3], l[1]] : x; });
}

function buildLists(lang) {
  const tr = TR[lang], li = LANG_IX[lang];
  const mk = (rows, kind, cat) => rows.map((g, k) => {
    const l = tr && tr[kind][k];
    const items = localizeItems(g.items || [[g.t, g.i, g.name]], tr);
    const desc = l && l.desc != null ? l.desc : g.desc;
    const own = l ? l.name : g.name;
    return { cat: cat || g.cat, raw: g, name: g.cat === "wing" || g.cat === "pet" ? visualName(own, items) : own, slug: own, desc: desc || (items[0] && items[0][4]) || "", items };
  });
  const it = (x) => [x[0], x[1], x[2][li] || x[2][0], x[3], x[4][li] || x[4][0]];
  const costumes = mk(catalog.costumes, "costumes", "costume");
  const other = mk(catalog.catalog, "catalog");
  const out = {
    costume: costumes,
    set: gear.sets.map((g) => ({ cat: "set", raw: g, name: g.name, desc: "", items: g.items.map(it) })),
    weapon: gear.weapons.map((g) => {
      const items = g.items.map(it);
      return { cat: "weapon", raw: g, name: g.name[li] || g.name[0], desc: (items[0] && items[0][4]) || "", items };
    }),
    mount: other.filter((g) => g.cat === "mount"),
    wing: other.filter((g) => g.cat === "wing"),
    pet: other.filter((g) => g.cat === "pet"),
    monster: MOBS.map((g) => ({ cat: "monster", raw: g, name: g.name[li] || g.name[0], desc: "", items: [] })),
    map: MAPS.map((g) => ({ cat: "map", raw: g, name: mapName(g, makeT(lang), li), desc: "", items: [] })),
    guide: GUIDES.map((g) => ({ cat: "guide", raw: g, name: pick(g.title, li), desc: pick(g.desc, li), items: [] })),
  };
  for (const c of ROUTE_CATS) {
    if (c === "map") out[c].sort((x, y) => x.raw.id - y.raw.id);   // mapas: pela ordem do jogo
    else if (c === "guide") { /* guias: a ordem de GUIDES (do mais novo) */ }
    else out[c].sort((x, y) => sortKey(x).localeCompare(sortKey(y), lang, { sensitivity: "base" }));
    for (const g of out[c]) {
      g.id = itemId(c, g.raw);
      g.rel = itemPath(lang, c, g.slug || g.name, g.id);
    }
  }
  return out;
}

const LISTS = Object.fromEntries(ROUTE_LANGS.map((l) => [l, buildLists(l)]));
const MOBBY = Object.fromEntries(ROUTE_LANGS.map((l) => [l, Object.fromEntries(LISTS[l].monster.map((g) => [g.raw.id, g]))]));
const MAPBY = Object.fromEntries(ROUTE_LANGS.map((l) => [l, Object.fromEntries(LISTS[l].map.map((g) => [g.raw.id, g]))]));
// drop list (drops.json): versão do monstro → grupo da lista; item → [id do monstro, chance]
const DROPS = fs.existsSync(path.join(dist, "data", "drops.json")) ? readJSON("drops.json") : null;
const DROP_REV = {};
if (DROPS) for (const [mid, slots] of Object.entries(DROPS.m)) for (const [grp, rate] of slots) for (const key of DROPS.g[grp] || []) (DROP_REV[key] ||= []).push([+mid, rate]);
const MOB_OF = Object.fromEntries(ROUTE_LANGS.map((l) => [l, Object.fromEntries(LISTS[l].monster.flatMap((g) => g.raw.v.map((v) => [v[0], g])))]));
const dropName = (key, li) => { const n = DROPS.n[key]; return n ? n[li] || n[0] : key; };
function dropsHtml(g, lang, t) {          // página do monstro: o que ele solta (todas as versões juntas, maior chance de cada grupo)
  if (!DROPS) return "";
  const li = LANG_IX[lang], best = new Map();
  for (const v of g.raw.v) for (const [grp, rate] of DROPS.m[v[0]] || []) best.set(grp, Math.max(best.get(grp) || 0, rate));
  if (!best.size) return "";
  const rows = [...best].sort((a, b) => b[1] - a[1]).map(([grp, rate]) => {
    const keys = DROPS.g[grp] || [];
    const names = keys.slice(0, 30).map((k) => esc(dropName(k, li))).join(", ") + (keys.length > 30 ? ` ${esc(t("drop.more", { n: keys.length - 30 }))}` : "");
    return `<li><b>${esc(t("drop.t" + dropTier(rate)))}</b>: ${names}</li>`;
  });
  return `<section><h2>${esc(t("drop.title"))}</h2><p>${esc(t("drop.note"))}</p><ul>${rows.join("")}</ul></section>`;
}
function whereHtml(items, lang, t) {      // páginas de arma e set: monstros que soltam (até 20)
  if (!DROPS) return "";
  const by = new Map();
  for (const x of items) for (const [mid, rate] of DROP_REV[`${x[0]}-${x[1]}`] || []) {
    const g = MOB_OF[lang][mid];
    if (g) by.set(g, Math.max(by.get(g) || 0, rate));
  }
  if (!by.size) return "";
  const rows = [...by].sort((a, b) => b[1] - a[1]).slice(0, 20)
    .map(([g, rate]) => `<li><a href="${esc(g.rel)}">${esc(g.name)}</a> — ${esc(t("drop.t" + dropTier(rate)))}</li>`);
  return `<section><h2>${esc(t("drop.where"))}</h2><ul>${rows.join("")}</ul></section>`;
}

// id → endereço em cada idioma (links alternativos)
const ALT = Object.fromEntries(ROUTE_CATS.map((c) => [c, {}]));
for (const l of ROUTE_LANGS) for (const c of ROUTE_CATS) for (const g of LISTS[l][c]) (ALT[c][g.id] ||= {})[l] = g.rel;

// ── montagem da página ────────────────────────────────────────────────────────────────────────
const pages = new Map();   // rel → html
const sitemap = [];        // { alts: {lang: rel} }

function swap(html, re, to, what) {
  if (!re.test(html)) throw new Error(`index.html sem ${what} — o template mudou?`);
  return html.replace(re, to);
}

function render({ lang, rel, title, desc, alts, crumbs, body, image }) {
  const depth = rel.split("/").filter(Boolean).length;
  const url = SITE + rel;
  const head = [];
  head.push(`<link rel="canonical" href="${esc(url)}" />`);
  for (const l of ROUTE_LANGS) if (alts[l] != null) head.push(`<link rel="alternate" hreflang="${HREFLANG[l]}" href="${esc(SITE + alts[l])}" />`);
  if (alts.pt != null) head.push(`<link rel="alternate" hreflang="x-default" href="${esc(SITE + alts.pt)}" />`);
  head.push(`<meta property="og:type" content="website" />`, `<meta property="og:site_name" content="Galeria Shaiya" />`,
    `<meta property="og:title" content="${esc(title)}" />`, `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`, `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
    `<meta name="twitter:card" content="${HAS_OG || image ? "summary_large_image" : "summary"}" />`);
  // imagem própria da página (guias: public/guides/…, 1200x630) ou a geral do site
  const img = image && fs.existsSync(path.join(dist, image)) ? image : HAS_OG ? "og.jpg" : null;
  if (img) head.push(`<meta property="og:image" content="${esc(SITE + img)}" />`, `<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`);
  if (crumbs.length > 1) {
    const ld = { "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: SITE + c.rel })) };
    head.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`);
  }
  let html = TPL;
  html = swap(html, /<html lang="[^"]*">/, `<html lang="${HTML_LANG[lang]}">`, "<html lang>");
  // <base> logo no começo do <head>: tudo que é relativo (./assets, ./favicon.svg, links do conteúdo) aponta p/ a raiz
  if (depth) html = swap(html, /<head>/, `<head>\n    <base href="${"../".repeat(depth)}" />`, "<head>");
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`, "<title>");
  html = swap(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(desc)}" />`, "meta description");
  html = swap(html, /<\/head>/, `    ${head.join("\n    ")}\n  </head>`, "</head>");
  html = swap(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`, '<div id="root">');
  if (pages.has(rel)) throw new Error(`endereço repetido: ${rel}`);
  pages.set(rel, html);
}

const crumbHtml = (crumbs) => `<nav class="crumbs">${crumbs.map((c, i) => (i < crumbs.length - 1 ? `<a href="${esc(c.rel || "./")}">${esc(c.name)}</a>` : esc(c.name))).join(" › ")}</nav>`;
const langLinks = (t, alts, lang) => {
  const links = ROUTE_LANGS.filter((l) => l !== lang && alts[l] != null)
    .map((l) => `<a href="${esc(alts[l] || "./")}" hreflang="${HREFLANG[l]}" lang="${HTML_LANG[l]}">${LANG_NAME[l]}</a>`);
  return links.length ? `<p class="crumbs">${esc(t("seo.langs"))}: ${links.join(" · ")}</p>` : "";
};

// ── guia (aba Guias): o mesmo conteúdo de components/Guide.jsx, em HTML estático ──────────────
const NUM_LOCALE = { pt: "pt-BR", es: "es", en: "en" };
function guideHtml(G, lang, rel) {
  const li = LANG_IX[lang], t = makeT(lang), L = LISTS[lang];
  const ref = (kind, id) => {
    if (kind === "wing") { const g = L.wing.find((x) => x.id === id); return g && { name: g.name, rel: g.rel, ic: g.raw.ic }; }
    if (kind === "mob") { const g = MOBBY[lang][+id]; return g && { name: g.name, rel: g.rel }; }
    if (kind === "map") { const g = MAPBY[lang][+id]; return g && { name: g.name, rel: g.rel, size: g.raw.size }; }
    return null;
  };
  // elementos (components/Elements.jsx): a calculadora só existe no app; aqui ficam o ciclo e a tabela
  const el = (id) => `<span class="el el${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${EL_ICON[id]}</svg>${esc(t("el." + id))}</span>`;
  const dmg = (r) => `<span class="dmg ${r}">${esc(t("dmg." + r))}</span>`;
  const sections = G.sections.filter((x) => !x.body.some((b) => b.elements === "calc"));   // a calculadora precisa do app
  const rich = (text) => parseRich(pick(text, li)).map((p) => {
    if (p.s != null) return esc(p.s);
    if (p.b != null) return `<strong>${esc(p.b)}</strong>`;
    if (p.ref === "el") return el(+p.id);
    if (p.ref === "dmg") return dmg(p.id);
    if (p.ref === "item") {
      const it = ITEM_NAMES[p.id];
      return it ? `<span class="gitem">${icon(it.ic, 22)}<b>${esc(pick(it.n, li))}</b></span>` : `<b class="gitem">?</b>`;
    }
    const r = ref(p.ref, p.id);
    return r ? `<a href="${esc(r.rel)}">${esc(r.name)}</a>` : "?";
  }).join("");
  const cell = (v) => (typeof v === "number" ? v.toLocaleString(NUM_LOCALE[lang]) : rich(v));
  const icon = (ic, size) => {
    if (!ic) return "";
    const n = ic[1] - 1;
    return `<span class="ico" aria-hidden="true" style="width:${size}px;height:${size}px;background-image:url(data/icons/${ic[0]}.webp);background-size:${size * 16}px auto;background-position:${-(n % 16) * size}px ${-Math.floor(n / 16) * size}px"></span>`;
  };
  const spot = (s) => {
    const r = ref("map", s.map), S = (r && r.size) || 1024, w = S * (S >= 2048 ? 0.2 : 0.36), cx = s.x, cy = S - s.z;   // o mesmo recorte do Guide.jsx
    const vx = Math.min(S - w, Math.max(0, cx - w / 2)), vy = Math.min(S - w, Math.max(0, cy - w / 2));
    const label = pick(s.label, li), xy = t("guide.coords", { x: s.x, z: s.z });
    return `<figure class="gspot"><svg viewBox="${vx} ${vy} ${w} ${w}" role="img" aria-label="${esc(label)} — ${esc(xy)}">`
      + `<image href="data/map/${s.map}.webp" x="0" y="0" width="${S}" height="${S}" />`
      + `<circle class="gspot-ring" cx="${cx}" cy="${cy}" r="${w * 0.07}" /><circle class="gspot-dot" cx="${cx}" cy="${cy}" r="${w * 0.018}" /></svg>`
      + `<figcaption><span class="gspot-l">${esc(label)}</span><span class="gspot-c">${esc(xy)}</span>`
      + (r ? `<a class="chip link" href="${esc(r.rel)}">${esc(t("guide.open_map"))}</a>` : "") + `</figcaption></figure>`;
  };
  const block = (b) => {
    if (b.p) return `<p>${rich(b.p)}</p>`;
    if (b.note) return `<p class="gnote">${rich(b.note)}</p>`;
    if (b.list) return `<ul class="glist">${b.list.map((x) => `<li>${rich(x)}</li>`).join("")}</ul>`;
    if (b.steps) return `<ol class="gsteps">${b.steps.map((x) => `<li>${rich(x)}</li>`).join("")}</ol>`;
    if (b.spots) return `<div class="gspots">${b.spots.map(spot).join("")}</div>`;
    if (b.wings) return `<ul class="gcards">${b.wings.map((id) => {
      const r = ref("wing", id);
      if (!r) return "";
      const pic = G.pics && G.pics[id] ? `<a class="gpic" href="${esc(r.rel)}"><img src="${esc(G.pics[id])}" alt="${esc(r.name)}" loading="lazy" width="560" height="420" /></a>` : "";
      return `<li class="gcard">${pic}<div class="gcard-hd">${icon(r.ic, 40)}<a class="gname" href="${esc(r.rel)}">${esc(r.name)}</a></div></li>`;
    }).join("")}</ul>`;
    if (b.elements === "cycle") return `<p class="elcycle">${[...EL_ORDER, EL_ORDER[0]].map(el).join(`<span class="arrow"><span aria-hidden="true">→</span><span class="vh"> ${esc(t("elg.beats"))} </span></span>`)}</p>`;
    if (b.elements === "matrix") {
      return `<div class="gtable-wrap"><table class="gtable elmatrix"><thead><tr><th scope="col">${esc(t("elg.vs"))}</th>${EL_ORDER.map((a) => `<th scope="col">${el(a)}</th>`).join("")}</tr></thead><tbody>`
        + EL_ORDER.map((w) => `<tr><th scope="row">${el(w)}</th>${EL_ORDER.map((a) => `<td>${dmg(hit(w, a))}</td>`).join("")}</tr>`).join("") + `</tbody></table></div>`;
    }
    if (b.table) {
      return `<div class="gtable-wrap"><table class="gtable"><thead><tr>${b.table.head.map((h) => `<th scope="col">${esc(pick(h, li))}</th>`).join("")}</tr></thead><tbody>`
        + b.table.rows.map((row) => `<tr>${row.map((c, j) => (j === 0 ? `<th scope="row">${cell(c)}</th>` : `<td>${cell(c)}</td>`)).join("")}</tr>`).join("")
        + `</tbody></table></div>`;
    }
    return "";
  };
  return `<article class="guide"><header class="ghead"><div class="label">${esc(t("cat.guide"))} · ${esc(t("guide.updated", { date: guideDate(G, lang) }))}</div>`
    + `<h1>${esc(pick(G.title, li))}</h1><p class="glede">${rich(G.intro)}</p>`
    + `<nav class="gtoc" aria-label="${esc(t("guide.toc"))}">${sections.map((s) => `<a class="chip link" href="${esc(rel)}#g-${s.id}">${esc(pick(s.h, li))}</a>`).join("")}</nav></header>`   // com <base>, "#x" sozinho iria para a inicial
    + sections.map((s) => `<section id="g-${s.id}" class="gsec"><h2>${esc(pick(s.h, li))}</h2>${s.body.map(block).join("")}</section>`).join("")
    + (G.source ? `<p class="gsource">${esc(pick(G.source, li))}</p>` : "") + `</article>`;
}

// ── páginas ───────────────────────────────────────────────────────────────────────────────────
const homeAlts = Object.fromEntries(ROUTE_LANGS.map((l) => [l, homePath(l)]));
for (const lang of ROUTE_LANGS) {
  const t = makeT(lang), L = LISTS[lang];
  const home = { name: "Galeria Shaiya", rel: homePath(lang) };

  // inicial
  const cats = ROUTE_CATS.map((c) => `<li><a href="${esc(catPath(lang, c))}">${esc(t("tab." + c))}</a> (${L[c].length})</li>`).join("");
  render({
    lang, rel: home.rel, title: t("seo.home_title"), desc: t("seo.home_desc"), alts: homeAlts, crumbs: [home],
    body: `<div class="wrap seo"><header><h1>Galeria Shaiya</h1><p class="lede">${esc(t("lede"))}</p></header>`
      + `<section><h2>${esc(t("seo.categories"))}</h2><ul>${cats}</ul></section>${langLinks(t, homeAlts, lang)}</div>`,
  });
  if (lang === "pt") sitemap.push({ alts: homeAlts });   // o sitemap lista os 3 idiomas de cada página de uma vez

  for (const c of ROUTE_CATS) {
    const list = L[c];
    const catCrumb = { name: t("tab." + c), rel: catPath(lang, c) };
    const catAlts = Object.fromEntries(ROUTE_LANGS.map((l) => [l, catPath(l, c)]));

    // categoria: todos os itens (mapas e guias têm textos próprios)
    const own = (k) => (c === "map" || c === "guide" ? `${k}_${c}` : k);
    const catDesc = t(own("seo.cat_desc"), { tab: t("tab." + c), n: list.length });
    render({
      lang, rel: catCrumb.rel,
      title: t(own("seo.cat_title"), { tab: t("tab." + c) }),
      desc: catDesc,
      alts: catAlts, crumbs: [home, catCrumb],
      body: `<div class="wrap seo"><header>${crumbHtml([home, catCrumb])}<h1>${esc(t("tab." + c))}</h1>`
        + `<p class="lede">${esc(catDesc)}</p></header>`
        + `<ul class="cols">${list.map((g) => `<li><a href="${esc(g.rel)}">${esc(g.name)}</a></li>`).join("")}</ul>`
        + `${langLinks(t, catAlts, lang)}</div>`,
    });
    if (lang === "pt") sitemap.push({ alts: catAlts });

    // item
    list.forEach((g, i) => {
      const crumbs = [home, catCrumb, { name: g.name, rel: g.rel }];
      if (c === "guide") {
        const alts = ALT[c][g.id];
        render({
          lang, rel: g.rel, title: t("seo.item_title_guide", { name: g.name }), desc: clip(oneLine(g.desc), 158), alts, crumbs,
          image: g.raw.og ? g.raw.og.replace("{lang}", lang) : null,
          body: `<div class="wrap seo"><header>${crumbHtml(crumbs)}</header>${guideHtml(g.raw, lang, g.rel)}${langLinks(t, alts, lang)}</div>`,
        });
        if (lang === "pt") sitemap.push({ alts });
        return;
      }
      const gearCat = c === "set" || c === "weapon", isMob = c === "monster", isMap = c === "map";
      const mobLinks = isMap ? g.raw.m.map(([id, n, a]) => [MOBBY[lang][id], n, a]).filter((x) => x[0]) : [];
      const versions = isMap
        ? mobLinks.map(([mob, n, a]) => `<li><a href="${esc(mob.rel)}">${esc(mob.name)}</a> — ${esc(lvText(...mob.raw.v.reduce((r, v) => [Math.min(r[0], v[1]), Math.max(r[1], v[1])], [999, 0]), t))} · ${esc(t("map.mob_row", { a, c: n }))}</li>`).join("")
          + g.raw.to.filter((id) => id !== g.raw.id && MAPBY[lang][id]).map((id) => `<li><a href="${esc(MAPBY[lang][id].rel)}">→ ${esc(MAPBY[lang][id].name)}</a></li>`).join("")
        : isMob
        ? g.raw.v.map((v) => `<li>${esc(mobVariant(v, t, lang))}</li>`).join("")
        : g.items.map((x) => {
          const chips = statChips(x[3], x[0], t, gearCat).map((s) => s.text).join(" · ");
          return `<li>${esc(x[2])}${chips ? ` — ${esc(chips)}` : ""}</li>`;
        }).join("");
      const gdesc = isMap ? `${mapSummary(g.raw, t)}.${g.raw.reg.length ? ` ${t("map.regions")}: ${g.raw.reg.slice(0, 8).join(", ")}.` : ""}`
        : isMob ? `${mobSummary(g.raw, t)}. ${g.raw.el ? t("mob.el", { e: t("el." + g.raw.el) }) : t("mob.noel")}.` : g.desc;
      const near = [];
      for (let d = 1; near.length < Math.min(NEIGHBORS, list.length - 1); d++) {
        near.push(list[(i + d) % list.length]);
        if (near.length < Math.min(NEIGHBORS, list.length - 1)) near.push(list[(i - d + list.length) % list.length]);
      }
      const intro = t(isMap ? "seo.item_desc_map" : isMob ? "seo.item_desc_mob" : "seo.item_desc", { name: g.name, cat: t("cat." + c) });
      const desc = clip(oneLine(`${intro} ${oneLine(gdesc)}`), 158);
      const alts = ALT[c][g.id];
      render({
        lang, rel: g.rel, title: t(isMap ? "seo.item_title_map" : "seo.item_title", { name: g.name, cat: t("cat." + c) }), desc, alts, crumbs,
        body: `<div class="wrap seo"><header>${crumbHtml(crumbs)}<h1>${esc(g.name)}</h1>`
          + `<p class="lede">${esc(intro)}</p></header>`
          + (gdesc ? `<p class="desc">${esc(gdesc)}</p>` : "")
          + `<section><h2>${esc(t(isMap ? "map.monsters" : isMob ? "mob.variants" : "seo.versions"))}</h2>${isMob ? `<p>${esc(t("mob.note"))}</p>` : isMap ? `<p>${esc(t("map.note"))}</p>` : ""}<ul>${versions}</ul></section>`
          + (isMob ? dropsHtml(g, lang, t) : gearCat ? whereHtml(g.items, lang, t) : "")
          + `<section><h2>${esc(t("seo.more", { tab: t("tab." + c) }))}</h2><ul class="cols">`
          + near.map((n) => `<li><a href="${esc(n.rel)}">${esc(n.name)}</a></li>`).join("")
          + `</ul><p><a href="${esc(catCrumb.rel)}">${esc(t("seo.all"))}</a></p></section>`
          + `${langLinks(t, alts, lang)}</div>`,
      });
      if (lang === "pt") sitemap.push({ alts });
    });
  }
}

// ── grava ─────────────────────────────────────────────────────────────────────────────────────
for (const [rel, html] of pages) {
  const dir = path.join(dist, ...rel.split("/").filter(Boolean));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
}

// 404: qualquer endereço desconhecido abre o app na inicial (base ABSOLUTA, serve em qualquer profundidade).
// A base é a raiz DESTE build (/shaiya-costumes/ no Pages, / na Vercel), não a do endereço principal.
const rootPath = process.env.GITHUB_ACTIONS ? `/${(process.env.GITHUB_REPOSITORY || "/shaiya-costumes").split("/")[1]}/` : "/";
const notFound = TPL.replace(/<head>/, `<head>\n    <base href="${rootPath}" />\n    <meta name="robots" content="noindex" />`);
fs.writeFileSync(path.join(dist, "404.html"), notFound);

const today = new Date().toISOString().slice(0, 10);
const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
for (const { alts } of sitemap) {
  const links = ROUTE_LANGS.filter((l) => alts[l] != null)
    .map((l) => `<xhtml:link rel="alternate" hreflang="${HREFLANG[l]}" href="${esc(SITE + alts[l])}"/>`)
    .concat(alts.pt != null ? [`<xhtml:link rel="alternate" hreflang="x-default" href="${esc(SITE + alts.pt)}"/>`] : []);
  for (const l of ROUTE_LANGS) {
    if (alts[l] == null) continue;
    xml.push(`<url><loc>${esc(SITE + alts[l])}</loc><lastmod>${today}</lastmod>${links.join("")}</url>`);
  }
}
xml.push("</urlset>");
fs.writeFileSync(path.join(dist, "sitemap.xml"), xml.join("\n") + "\n");
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

const counts = ROUTE_CATS.map((c) => `${c} ${LISTS.pt[c].length}`).join(", ");
console.log(`prerender: ${pages.size} páginas (${counts} × ${ROUTE_LANGS.length} idiomas), sitemap ${xml.length - 3} URLs, base ${SITE}${HAS_OG ? "" : " — sem og.jpg"}`);
