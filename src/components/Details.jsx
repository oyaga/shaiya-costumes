import { useState } from "react";
import { statChips, synText, charCode, CLASSES, itemFits, mobVariant, isTransform, mapSummary, lvText, norm, dropTier } from "../catalog.js";
import Icon from "./Icon.jsx";

// Título do visual; com o ícone oficial do cliente ao lado, quando há
const Heading = ({ g }) => (g.ic
  ? <div className="hd"><Icon ic={g.ic} size={48} /><h2>{g.name}</h2></div>
  : <h2>{g.name}</h2>);

const nameOf =(list, k) => { const g = list.find((x) => x.k === k); return g ? g.name : null; };

// Classes que usam o item (bit de classe + raça/facção da ficha)
function classLine(st, t) {
  const ok = CLASSES.filter((c) => itemFits(st, c));
  if (!ok.length) return null;
  return t("cls.uses", { c: ok.length === CLASSES.length ? t("cls.all").toLowerCase() : ok.map((c) => t("cls." + c.id)).join(", ") });
}

function Items({ items, t, gear }) {
  return (
    <ul className="itemlist">
      {items.map((x, i) => (
        <li key={i}>
          <div className="ithead"><code>{x[0]}/{x[1]}</code><span>{x[2]}</span></div>
          <div className="chips">
            {statChips(x[3], x[0], t, gear).map((c, j) => <span key={j} className={c.good ? "stat good" : "stat"}>{c.text}</span>)}
          </div>
          {gear && classLine(x[3], t) && <div className="classes">{classLine(x[3], t)}</div>}
          {x[4] && <p className="itdesc">{x[4]}</p>}
        </li>
      ))}
    </ul>
  );
}

// Bônus do set por quantidade de peças vestidas (o "Synergy" do cliente)
function Synergy({ syn, t }) {
  return (
    <ul className="synlist">
      {syn.map(([n, b]) => (
        <li key={n}><b>{t("syn.n", { n })}</b><span>{synText(b, t).join(" · ")}</span></li>
      ))}
    </ul>
  );
}

// ── drop list (drops = índices montados no App a partir de drops.json; null = carregando, false = falhou) ──
const Tier = ({ rate, t }) => {
  const k = dropTier(rate);
  return <span className={`stat tier t${k}`} title={t("drop.value", { v: rate.toLocaleString() })}>{t("drop.t" + k)}</span>;
};

// Um espaço de drop: faixa da chance + itens do grupo (os que têm página no site viram link); grupo grande recolhe
function DropSlot({ grp, rate, drops, t, onOpen }) {
  const [open, setOpen] = useState(false);
  const keys = drops.data.g[grp] || [];
  const shown = open ? keys : keys.slice(0, 10);
  return (
    <li>
      <div className="ithead"><Tier rate={rate} t={t} /><code>{rate.toLocaleString()}</code></div>
      <div className="dropitems">
        {shown.map((key) => {
          const p = drops.page[key];
          return p
            ? <button key={key} type="button" className="chip link" onClick={() => onOpen(p.cat, p.k)}>{drops.name(key)}</button>
            : <span key={key} className="chip">{drops.name(key)}</span>;
        })}
        {keys.length > 10 && <button type="button" className="chip link" onClick={() => setOpen(!open)}>{open ? t("drop.less") : t("drop.more", { n: keys.length - 10 })}</button>}
      </div>
    </li>
  );
}

// O que o monstro solta. Versões (níveis) com drops iguais aparecem juntas; as diferentes, cada uma com seu nível.
function DropList({ g, drops, t, lang, onOpen }) {
  if (drops === false) return null;
  if (!drops) return <p className="desc note">{t("drop.loading")}</p>;
  const sets = [];
  for (const v of g.v) {
    const slots = drops.data.m[v[0]] || [];
    const key = JSON.stringify(slots);
    let s = sets.find((x) => x.key === key);
    if (!s) sets.push(s = { key, slots, lv: [], ids: [] });
    s.lv.push(v[1]); s.ids.push(v[0]);
  }
  const gold = drops.data.$[g.v[0][0]];
  const miss = drops.data.x[g.v[0][0]];
  const n = (x) => x.toLocaleString(lang);
  return (
    <>
      <div className="label">{t("drop.title")}</div>
      {gold && gold[1] > 1 && <div className="chips"><span className="stat">{t("drop.gold", { a: n(gold[0]), b: n(gold[1]) })}</span></div>}
      {sets.map((s) => (
        <div key={s.key} className="dropset">
          {sets.length > 1 && <div className="sub">{lvText(Math.min(...s.lv), Math.max(...s.lv), t)}</div>}
          {s.slots.length
            ? <ul className="itemlist droplist">{[...s.slots].sort((a, b) => b[1] - a[1]).map(([grp, rate], i) => <DropSlot key={i} grp={grp} rate={rate} drops={drops} t={t} onOpen={onOpen} />)}</ul>
            : <p className="desc note">{t("drop.none")}</p>}
        </div>
      ))}
      {miss > 0 && <p className="desc note">{t("drop.missing", { n: miss })}</p>}
      <p className="desc note">{t("drop.note")}</p>
    </>
  );
}

// Onde cai: monstros que soltam o item (ou alguma peça do set), da maior chance para a menor
function WhereDrops({ items, drops, t, maps, pieces }) {
  const [all, setAll] = useState(false);
  if (drops === false) return null;
  if (!drops) return <p className="desc note">{t("drop.loading")}</p>;
  const rows = drops.where(items.map((x) => `${x[0]}-${x[1]}`));
  const shown = all ? rows : rows.slice(0, 12);
  return (
    <>
      <div className="label">{t("drop.where")}{rows.length ? ` · ${rows.length}` : ""}</div>
      {!rows.length && <p className="desc note">{t("drop.where_none")}</p>}
      {rows.length > 0 && (
        <ul className="itemlist maplist">
          {shown.map(({ g, rate, keys }) => {
            const lv = g.v.map((v) => v[1]);
            return (
              <li key={g.k}>
                <button type="button" className="rowbtn" onClick={() => maps.onGoMob(g.k)}>
                  <span className="nm">{g.name}</span>
                  <span className="sub"><Tier rate={rate} t={t} /> {lvText(Math.min(...lv), Math.max(...lv), t)}{pieces ? ` · ${t("drop.pieces", { n: keys.size })}` : ""}</span>
                </button>
                <button type="button" className="mini" onClick={() => maps.onGoMob(g.k)} title={t("map.seemob")}>↗</button>
              </li>
            );
          })}
        </ul>
      )}
      {rows.length > 12 && <div className="btnrow"><button type="button" className="btn" onClick={() => setAll(!all)}>{all ? t("drop.less") : t("drop.more_mobs", { n: rows.length - 12 })}</button></div>}
    </>
  );
}

// Monstro ↔ mapa: linhas que levam de um ao outro (maps = { byId, mobById, appears, hl, onHl, onGoMap, onGoMob })
function MapDetails({ g, maps, t, lang }) {
  const [f, setF] = useState("");
  const nf = norm(f.trim());
  const mobs = g.m.map(([id, c, a, vid]) => [maps.mobById[id], c, a, vid]).filter((x) => x[0] && (!nf || norm(x[0].name).includes(nf)));
  const to = g.to.filter((id) => id !== g.id && maps.byId[id]);
  return (
    <section className="details" aria-live="polite">
      <div className="label">{t("cat.map")} · #{g.id}</div>
      <h2>{g.name}</h2>
      <div className="chips">
        <span className="stat">{mapSummary(g, t)}</span>
        {g.na > 0 && <span className="stat">{t("map.areas", { n: g.na })}</span>}
        {g.nn > 0 && <span className="stat">{t("map.npcs", { n: g.nn })}</span>}
        {g.cp && <span className="stat">{t("map.copies", { ids: g.cp.join(", ") })}</span>}
      </div>
      {g.reg.length > 0 && <><div className="label">{t("map.regions")}</div><div className="chips">{g.reg.map((r) => <span key={r} className="chip">{r}</span>)}</div></>}
      {to.length > 0 && (
        <>
          <div className="label">{t("map.portals")}</div>
          <div className="chips">{to.map((id) => <button key={id} type="button" className="chip link" onClick={() => maps.onGoMap(maps.byId[id].k, null)}>→ {maps.byId[id].name}</button>)}</div>
        </>
      )}
      {mobs.length > 0 && (
        <>
          <div className="label">{t("map.monsters")} · {g.m.length}</div>
          {g.m.length > 8 && <input className="search mapfilter" type="search" placeholder={t("map.filter")} aria-label={t("map.filter")} value={f} onChange={(e) => setF(e.target.value)} />}
          <ul className="itemlist maplist">
            {mobs.map(([mob, c, a, vid]) => (
              <li key={mob.id} className={maps.hl === mob.id ? "on" : ""}>
                <button type="button" className="rowbtn" aria-pressed={maps.hl === mob.id} onClick={() => maps.onHl(maps.hl === mob.id ? null : mob.id)}>
                  <span className="nm">{mob.name}</span>
                  <span className="sub">{mobVariant(mob.v.find((x) => x[0] === vid) || mob.v[0], t, lang)}{mob.el ? ` · ${t("el." + mob.el)}` : ""}</span>
                  <span className="sub">{t("map.mob_row", { a, c })}</span>
                </button>
                {mob.k != null && <button type="button" className="mini" onClick={() => maps.onGoMob(mob.k)} title={t("map.seemob")}>↗</button>}
              </li>
            ))}
          </ul>
        </>
      )}
      {g.m.some((x) => x[0] < 0) && <p className="desc note">{t("map.nomodel")}</p>}
      {g.unk > 0 && <p className="desc note">{t("map.unk", { n: g.unk })}</p>}
      <p className="desc note">{t("map.note")}</p>
    </section>
  );
}

// catalog = lista localizada (mesmos índices k do catálogo bruto); gear = sets/armas localizados; lang = números
export default function Details({ tab, catalog, lists, gear, sel, dress, onTry, lang, t, maps, drops, onOpen }) {
  if (tab === "map") {
    const g = lists.map.find((x) => x.k === sel.map);
    return g && maps ? <MapDetails key={g.id} g={g} maps={maps} t={t} lang={lang} /> : null;
  }
  if (tab === "monster") {
    const g = lists.monster.find((x) => x.k === sel.monster);
    if (!g) return null;
    return (
      <section className="details" aria-live="polite">
        <div className="label">{t("cat.monster")}</div>
        <h2>{g.name}</h2>
        <div className="chips"><span className="stat">{g.el ? t("mob.el", { e: t("el." + g.el) }) : t("mob.noel")}</span></div>
        <div className="label">{t("mob.variants")}</div>
        <p className="desc note">{t("mob.note")}</p>
        <ul className="itemlist">
          {g.v.map((v) => (
            <li key={v[0]}><div className="ithead"><code>{v[0]}</code><span>{mobVariant(v, t, lang)}</span></div></li>
          ))}
        </ul>
        <DropList key={g.k} g={g} drops={drops} t={t} lang={lang} onOpen={onOpen} />
        {maps && maps.appears[g.id] && (
          <>
            <div className="label">{t("map.appears")}</div>
            <ul className="itemlist maplist">
              {maps.appears[g.id].map(([m, c, a]) => (
                <li key={m.id}>
                  <button type="button" className="rowbtn" onClick={() => maps.onGoMap(m.k, g.id)}>
                    <span className="nm">{m.name}</span>
                    <span className="sub">{t("map.mob_row", { a, c })}</span>
                  </button>
                  <button type="button" className="mini" onClick={() => maps.onGoMap(m.k, g.id)} title={t("map.seeon")}>↗</button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="model">{t("det.model", { m: g.f.replace(".json", ""), a: g.anims.length ? g.anims.map((a) => t("mol." + a)).join(", ") : t("det.noanim") })}</div>
      </section>
    );
  }

  const who = t("who", { race: t("race." + dress.race), sex: t("who." + dress.sex) }) + (dress.cls ? ` (${t("cls." + dress.cls)})` : "");

  if (tab === "dress") {
    const cats = ["costume", "set", "weapon", "shield", "wing", "pet", "mount"];
    const src = { weapon: lists.wpn, shield: lists.shield };
    const chips = cats.map((c) => [c, nameOf(src[c] || lists[c], dress[c])]).filter((c) => c[1]);
    const head = nameOf(lists.costume, dress.costume) || nameOf(lists.set, dress.set) || t("det.starter");
    return (
      <section className="details" aria-live="polite">
        <div className="label">{t("det.dress", { who })}</div>
        <h2>{head}</h2>
        <div className="chips">
          {chips.length ? chips.map((c) => <span key={c[0]} className="chip"><b>{t("cat." + c[0])}</b>{c[1]}</span>) : <span className="chip">{t("det.nothing")}</span>}
        </div>
        {dress.costume != null && dress.set != null && <p className="desc">{t("det.costume")}</p>}
      </section>
    );
  }

  if (tab === "costume") {
    const c = lists.costume.find((x) => x.k === sel.costume);
    if (!c) return null;
    return (
      <section className="details" aria-live="polite">
        <div className="label">{t("cat.costume")} · {who}</div>
        <Heading g={c} />
        <div className="label">{t("det.items")}</div>
        <Items items={c.items || [[c.t, c.i, c.name]]} t={t} />
        <div className="btnrow"><button type="button" className="btn primary" onClick={() => onTry("costume", c.k)}>{t("btn.try")}</button></div>
      </section>
    );
  }

  if (tab === "set") {
    const g = gear && gear.set[sel.set];
    if (!g) return null;
    const code = charCode(dress.race, dress.cls, dress.sex);
    return (
      <section className="details" aria-live="polite">
        <div className="label">{t("cat.set")} · {who}</div>
        <h2>{g.name}</h2>
        {!g.f && <p className="desc">{t("det.accessory")}</p>}
        {g.f && !g.codes.includes(code) && <p className="desc">{t("det.norace", { who })}</p>}
        {g.syn.length > 0 && <><div className="label">{t("det.syn")}</div><Synergy syn={g.syn} t={t} /></>}
        <div className="label">{t("det.pieces")}</div>
        <Items items={g.items} t={t} gear />
        {g.f && <div className="btnrow"><button type="button" className="btn primary" onClick={() => onTry("set", g.k)}>{t("btn.try")}</button></div>}
        <WhereDrops key={g.k} items={g.items} drops={drops} t={t} maps={maps} pieces />
      </section>
    );
  }

  if (tab === "weapon") {
    const g = gear && gear.weapon[sel.weapon];
    if (!g) return null;
    const cat = g.kind === "sh" ? "shield" : "weapon";
    return (
      <section className="details" aria-live="polite">
        <div className="label">{t(g.skin ? "cat.wskin" : "cat." + cat)} · {who}</div>
        <h2>{g.name}</h2>
        {g.skin && <p className="desc">{t("det.skin")}</p>}
        <p className="desc">{t("det.stance", { k: t("kind." + g.kind) })}</p>
        <div className="label">{t("det.items")}</div>
        <Items items={g.items} t={t} gear />
        {g.nd && <p className="desc note">{t("det.nodrop")}</p>}
        <div className="model">{t("det.model", { m: g.entry, a: t("kind." + g.kind) })}</div>
        <div className="btnrow"><button type="button" className="btn primary" onClick={() => onTry(cat, g.k)}>{t("btn.try")}</button></div>
        {!g.skin && <WhereDrops key={g.k} items={g.items} drops={drops} t={t} maps={maps} />}
      </section>
    );
  }

  const g = catalog[sel[tab]];
  if (!g) return null;
  return (
    <section className="details" aria-live="polite">
      <div className="label">{t("cat." + g.cat)}{g.cat !== "pet" && !isTransform(g) && ` · ${who}`}</div>
      <Heading g={g} />
      {g.desc && <p className="desc">{g.desc}</p>}
      <div className="label">{t("det.items")}</div>
      <Items items={g.items} t={t} />
      <div className="model">{t("det.model", { m: g.entry, a: g.anims.length ? g.anims.map((a) => t("mol." + a)).join(", ") : t("det.noanim") })}</div>
      <div className="btnrow"><button type="button" className="btn primary" onClick={() => onTry(g.cat, g.k)}>{t("btn.try")}</button></div>
    </section>
  );
}
