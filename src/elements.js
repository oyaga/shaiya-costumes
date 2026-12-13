// Ciclo dos elementos (guia elemental). Ids do jogo (DBMonsterData.attrib): 1 Fogo, 2 Água, 3 Terra, 4 Vento; os nomes
// vêm de i18n.js (el.1 … el.4). O ciclo é o que as quests de treino de magia do cliente ensinam: Água vence Fogo, Fogo
// vence Vento, Vento vence Terra e Terra vence Água. Sem React: usado pelo app e por scripts/prerender.mjs.
export const EL_ORDER = [2, 1, 4, 3];                        // ordem do ciclo: cada um vence o seguinte
export const BEATS = { 2: 1, 1: 4, 4: 3, 3: 2 };             // arma → elemento em que dá dano máximo
export const PAIR = { 2: 4, 4: 2, 1: 3, 3: 1 };              // dano baixo: trocar pelo outro do par
export const NEXT = { 2: 3, 4: 1, 3: 4, 1: 2 };              // dano neutro: ir para o outro par
export const beaterOf = (el) => EL_ORDER.find((w) => BEATS[w] === el);

// dano da arma w contra quem está com o elemento a: "max" | "low" | "mid"
export const hit = (w, a) => (BEATS[w] === a ? "max" : BEATS[a] === w ? "low" : "mid");

// O que fazer depois de bater com a arma w e ver o dano r; cands = elementos que o adversário ainda pode ter.
// → { cands, next } (next = próxima arma; a mesma w no dano máximo; null se o resultado contradiz os anteriores)
export function step(w, r, cands = EL_ORDER) {
  const left = cands.filter((a) => hit(w, a) === r);
  if (!left.length) return { cands: left, next: null };
  if (r === "max") return { cands: left, next: w };
  return { cands: left, next: left.length === 1 ? beaterOf(left[0]) : NEXT[w] };
}

// ícones de 24×24 (traço/preenchimento na cor do elemento, ver .el1 … .el4 em styles.css)
export const EL_ICON = {
  1: '<path d="M12.300 2.800c.7 3.700 5.200 5.700 5.200 10.700a5.500 5.500 0 0 1-11 0c0-2.300 1.100-3.700 2.300-4.800.2 1.700.8 2.600 1.700 3-.4-3.300-.1-6.200 1.800-8.900z" fill="currentColor"/>',
  2: '<path d="M12 3c3.200 4.200 5.700 7.200 5.700 10.700a5.700 5.700 0 0 1-11.400 0C6.300 10.200 8.800 7.200 12 3z" fill="currentColor"/>',
  3: '<path d="M2.500 19.500 9.700 6.200l3.700 6.600 2.300-3.600 5.800 10.300z" fill="currentColor"/>',
  4: '<path d="M3 9.200h10.200a2.700 2.700 0 1 0-2.700-2.700M3 13.200h14.800a2.700 2.700 0 1 1-2.700 2.700M3 17.200h6.700a2.100 2.100 0 1 1-2.100 2.100" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};
