import { Fragment, useState } from "react";
import { EL_ICON, EL_ORDER, hit, step } from "../elements.js";

// Elemento (1 Fogo, 2 Água, 3 Terra, 4 Vento) e selo do tipo de dano, usados nos textos e nas tabelas dos guias
export function El({ id, t }) {
  return (
    <span className={`el el${id}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EL_ICON[id] }} />{t("el." + id)}
    </span>
  );
}
export const Dmg = ({ r, t }) => <span className={`dmg ${r}`}>{t("dmg." + r)}</span>;

// Água → Fogo → Vento → Terra → Água
function Cycle({ t }) {
  return (
    <p className="elcycle">
      {[...EL_ORDER, EL_ORDER[0]].map((id, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="arrow"><span aria-hidden="true">→</span><span className="vh"> {t("elg.beats")} </span></span>}
          <El id={id} t={t} />
        </Fragment>
      ))}
    </p>
  );
}

function Matrix({ t }) {
  return (
    <div className="gtable-wrap">
      <table className="gtable elmatrix">
        <thead><tr><th scope="col">{t("elg.vs")}</th>{EL_ORDER.map((a) => <th key={a} scope="col"><El id={a} t={t} /></th>)}</tr></thead>
        <tbody>{EL_ORDER.map((w) => (
          <tr key={w}><th scope="row"><El id={w} t={t} /></th>{EL_ORDER.map((a) => <td key={a}><Dmg r={hit(w, a)} t={t} /></td>)}</tr>
        ))}</tbody>
      </table>
    </div>
  );
}

// Calculadora: arma usada + dano que saiu → próxima arma. "Troquei, e agora?" guarda o que já se sabe do adversário
// (cands), então o segundo golpe sempre fecha o elemento dele.
function Calc({ t }) {
  const [w, setW] = useState(null);
  const [r, setR] = useState(null);
  const [cands, setCands] = useState(EL_ORDER);
  const out = w && r ? step(w, r, cands) : null;
  const reset = () => { setW(null); setR(null); setCands(EL_ORDER); };
  return (
    <div className="elcalc">
      <div className="elq" role="group" aria-label={t("elg.weapon")}>
        <span className="label">{t("elg.weapon")}</span>
        <div className="elopts">{EL_ORDER.map((id) => (
          <button key={id} type="button" className="elbtn" aria-pressed={w === id} onClick={() => { if (id !== w) { setW(id); setR(null); setCands(EL_ORDER); } }}><El id={id} t={t} /></button>
        ))}</div>
      </div>
      <div className="elq" role="group" aria-label={t("elg.damage")}>
        <span className="label">{t("elg.damage")}</span>
        <div className="elopts">{["max", "mid", "low"].map((k) => (
          <button key={k} type="button" className="elbtn" aria-pressed={r === k} disabled={!w} onClick={() => setR(k)}><Dmg r={k} t={t} /></button>
        ))}</div>
      </div>
      <div className="elout" aria-live="polite">
        {out && out.next == null && <p>{t("elg.clash")}</p>}
        {out && out.next != null && (
          <>
            <p className="elnext">{out.next === w ? t("elg.keep") : <>{t("elg.swap")} <El id={out.next} t={t} /></>}</p>
            <p className="elfoe">{t(out.cands.length > 1 ? "elg.foe_may" : "elg.foe")} {out.cands.map((a, i) => <Fragment key={a}>{i > 0 && ` ${t("elg.or")} `}<El id={a} t={t} /></Fragment>)}.</p>
          </>
        )}
      </div>
      {(w || cands.length < 4) && (
        <div className="btnrow">
          {out && out.next != null && out.next !== w && <button type="button" className="btn primary" onClick={() => { setCands(out.cands); setW(out.next); setR(null); }}>{t("elg.used")}</button>}
          <button type="button" className="btn" onClick={reset}>{t("elg.reset")}</button>
        </div>
      )}
    </div>
  );
}

export default function Elements({ kind, t }) {
  return kind === "cycle" ? <Cycle t={t} /> : kind === "matrix" ? <Matrix t={t} /> : <Calc t={t} />;
}
