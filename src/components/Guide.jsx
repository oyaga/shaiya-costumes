import { Fragment } from "react";
import { DATA_BASE } from "../config.js";
import { ITEM_NAMES, parseRich, pick, guideDate } from "../guides.js";
import Icon from "./Icon.jsx";
import Elements, { El, Dmg } from "./Elements.jsx";

const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const LOCALE = { pt: "pt-BR", es: "es", en: "en" };

// Link para uma página do site que, no clique simples, só troca de aba dentro do app (ctrl/cmd/meio abrem nova aba).
function Go({ r, onOpen, children, className }) {
  const click = (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpen(r.cat, r.k);
  };
  return <a className={className} href={r.href} onClick={click}>{children}</a>;
}

// Texto com marcas ({wing:…} {mob:…} {map:…} {item:…} **…**): nome oficial do idioma e link quando há página
function Rich({ text, ctx }) {
  return parseRich(pick(text, ctx.li)).map((p, i) => {
    if (p.s != null) return <Fragment key={i}>{p.s}</Fragment>;
    if (p.b != null) return <strong key={i}>{p.b}</strong>;
    if (p.ref === "el") return <El key={i} id={+p.id} t={ctx.t} />;
    if (p.ref === "dmg") return <Dmg key={i} r={p.id} t={ctx.t} />;
    if (p.ref === "item") {   // item sem página: ícone oficial (quando há) + nome
      const it = ITEM_NAMES[p.id];
      if (!it) return <b key={i} className="gitem">?</b>;
      return <span key={i} className="gitem">{it.ic && <Icon ic={it.ic} size={22} />}<b>{pick(it.n, ctx.li)}</b></span>;
    }
    const r = ctx.ref(p.ref, p.id);
    return r ? <Go key={i} r={r} onOpen={ctx.onOpen}>{r.name}</Go> : <Fragment key={i}>?</Fragment>;
  });
}

function Cell({ v, ctx }) {
  if (typeof v === "number") return v.toLocaleString(LOCALE[ctx.lang]);
  return <Rich text={v} ctx={ctx} />;
}

// Cartão de asa: foto no personagem (public/guides/…), ícone oficial e os atalhos para a aba Asas e o provador
function Wings({ ids, ctx }) {
  return (
    <ul className="gcards">
      {ids.map((id) => {
        const r = ctx.ref("wing", id);
        if (!r) return null;
        return (
          <li key={id} className="gcard">
            {ctx.guide.pics && ctx.guide.pics[id] && (
              <Go r={r} onOpen={ctx.onOpen} className="gpic"><img src={ctx.base + ctx.guide.pics[id]} alt={r.name} loading="lazy" width="560" height="420" /></Go>
            )}
            <div className="gcard-hd"><Icon ic={r.ic} size={40} /><Go r={r} onOpen={ctx.onOpen} className="gname">{r.name}</Go></div>
            <div className="btnrow">
              <button type="button" className="btn primary" onClick={() => ctx.onTry(r.k)}>{ctx.t("btn.try")}</button>
              <button type="button" className="btn" onClick={() => ctx.onOpen("wing", r.k)}>{ctx.t("guide.view")}</button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// Onde fica: recorte do minimapa oficial (map/<id>.webp) em volta do ponto, com as coordenadas do jogo
export function Spot({ s, ctx }) {
  const r = ctx.ref("map", String(s.map));
  const S = (r && r.size) || 1024, w = S * (S >= 2048 ? 0.2 : 0.36);   // cidade pequena: mais em volta para reconhecer
  const cx = s.x, cy = S - s.z;   // o mapa é desenhado com +z para cima (mesmo eixo do MapView)
  const vx = Math.min(S - w, Math.max(0, cx - w / 2)), vy = Math.min(S - w, Math.max(0, cy - w / 2));
  const label = pick(s.label, ctx.li);
  return (
    <figure className="gspot">
      <svg viewBox={`${vx} ${vy} ${w} ${w}`} role="img" aria-label={`${label} — ${ctx.t("guide.coords", { x: s.x, z: s.z })}`}>
        <image href={`${ctx.base}data/map/${s.map}.webp`} x="0" y="0" width={S} height={S} />
        <circle className="gspot-ring" cx={cx} cy={cy} r={w * 0.07} />
        <circle className="gspot-dot" cx={cx} cy={cy} r={w * 0.018} />
      </svg>
      <figcaption>
        <span className="gspot-l">{label}</span>
        <span className="gspot-c">{ctx.t("guide.coords", { x: s.x, z: s.z })}</span>
        {r && <Go r={r} onOpen={ctx.onOpen} className="chip link">{ctx.t("guide.open_map")}</Go>}
      </figcaption>
    </figure>
  );
}

function Block({ b, ctx }) {
  if (b.p) return <p><Rich text={b.p} ctx={ctx} /></p>;
  if (b.note) return <p className="gnote"><Rich text={b.note} ctx={ctx} /></p>;
  if (b.list) return <ul className="glist">{b.list.map((x, i) => <li key={i}><Rich text={x} ctx={ctx} /></li>)}</ul>;
  if (b.steps) return <ol className="gsteps">{b.steps.map((x, i) => <li key={i}><Rich text={x} ctx={ctx} /></li>)}</ol>;
  if (b.wings) return <Wings ids={b.wings} ctx={ctx} />;
  if (b.spots) return <div className="gspots">{b.spots.map((s, i) => <Spot key={i} s={s} ctx={ctx} />)}</div>;
  if (b.elements) return <Elements kind={b.elements} t={ctx.t} />;
  if (b.table) {
    return (
      <div className="gtable-wrap">
        <table className="gtable">
          <thead><tr>{b.table.head.map((h, i) => <th key={i} scope="col">{pick(h, ctx.li)}</th>)}</tr></thead>
          <tbody>{b.table.rows.map((row, i) => (
            <tr key={i}>{row.map((c, j) => (j === 0 ? <th key={j} scope="row"><Cell v={c} ctx={ctx} /></th> : <td key={j}><Cell v={c} ctx={ctx} /></td>))}</tr>
          ))}</tbody>
        </table>
      </div>
    );
  }
  return null;
}

// Guia inteiro. ctx = { lang, li, t, ref(kind, id) → { cat, k, name, href, ic?, size? } | null, onOpen(cat, k), onTry(k), base }
export default function Guide({ guide, ctx }) {
  const c = { ...ctx, guide };
  const go = (id) => {
    const el = document.getElementById("g-" + id);
    if (el) el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  };
  return (
    <article className="guide" aria-labelledby="guide-title">
      <header className="ghead">
        <div className="label">{ctx.t("cat.guide")} · {ctx.t("guide.updated", { date: guideDate(guide, ctx.lang) })}</div>
        <h2 id="guide-title">{pick(guide.title, ctx.li)}</h2>
        <p className="glede"><Rich text={guide.intro} ctx={c} /></p>
        <nav className="gtoc" aria-label={ctx.t("guide.toc")}>
          {guide.sections.map((s) => <button key={s.id} type="button" className="chip link" onClick={() => go(s.id)}>{pick(s.h, ctx.li)}</button>)}
        </nav>
      </header>
      {guide.sections.map((s) => (
        <section key={s.id} id={"g-" + s.id} className="gsec">
          <h3>{pick(s.h, ctx.li)}</h3>
          {s.body.map((b, i) => <Block key={i} b={b} ctx={c} />)}
        </section>
      ))}
      {guide.source && <p className="gsource">{pick(guide.source, ctx.li)}</p>}
    </article>
  );
}
