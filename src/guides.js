// Guias (aba Guias): eventos, dicas e tutoriais, com os textos em [pt, es, en]. Só dados e helpers sem React,
// porque o app (components/Guide.jsx) e o gerador de páginas (scripts/prerender.mjs) desenham o mesmo conteúdo.
//
// Marcas dentro dos textos, trocadas pelo nome oficial do idioma e por um link quando o site tem a página:
//   {wing:121-200}  asa (tipo-id do 1º item do visual, como em routes.js)
//   {mob:5404}      monstro (id do grupo em monsters.json)
//   {map:131}       mapa
//   {item:148-6}    item sem página no site (materiais, pesca, offhands): nome oficial e ícone de ITEM_NAMES
//   {el:2}          elemento (1 Fogo, 2 Água, 3 Terra, 4 Vento) com ícone; {dmg:max|mid|low} selo do tipo de dano
//   **texto**       destaque
// Blocos de uma seção: { p }, { list: [...] }, { steps: [...] }, { note }, { wings: [ids] },
// { table: { head: [...], rows: [[...]] } } (célula = texto [pt, es, en], número ou marca), { spots: [...] }
// (posição no minimapa: mapa e coordenadas X/Z do jogo), { elements: "cycle" | "matrix" | "calc" } (elements.js).
import { ITEMS, OFFHANDS } from "./guides/data.js";

// Itens sem página no site: {n: [pt, es, en], ic?: [atlas, célula]}, gerados do cliente (guides/data.js)
export const ITEM_NAMES = ITEMS;

// ── guia de offhands: as tabelas saem de OFFHANDS (atributos do DBItemData) ──
const LOC = ["pt-BR", "es", "en"];
const STAT_LABEL = {
  def: ["Defesa", "Defensa", "Defense"], mdef: ["Resistência", "Resistencia", "Resistance"], hp: ["HP", "HP", "HP"],
  rec: ["REC", "REC", "REC"], str: ["FOR", "STR", "STR"], dex: ["DES", "DEX", "DEX"],
  int: ["INT", "INT", "INT"], wis: ["SAB", "WIS", "WIS"], luc: ["SOR", "LUC", "LUC"],
};
const statText = (st) => [0, 1, 2].map((li) => Object.entries(st).map(([k, v]) => {
  const n = v.toLocaleString(LOC[li]);
  return k === "def" || k === "mdef" ? `${STAT_LABEL[k][li]} ${n}` : `${STAT_LABEL[k][li]} +${n}`;
}).join(" · "));
const CLASSES_OF = {
  medallion: ["Lutador, Guerreiro, Defensor e Guardião", "Luchador, Guerrero, Defensor y Guardián", "Fighter, Warrior, Defender and Guardian"],
  quiver: ["Arqueiro e Caçador", "Arquero y Cazador", "Archer and Hunter"],
  stone: ["Ranger e Assassino", "Ranger y Asesino", "Ranger and Assassin"],
  orb: ["Mago e Pagão", "Mago y Pagano", "Mage and Pagan"],
  relic: ["Clérigo e Oráculo", "Cura y Oráculo", "Priest and Oracle"],
};
CLASSES_OF.shield = CLASSES_OF.medallion;
const KIND = {
  medallion: ["Medalhão", "Medallón", "Medallion"], shield: ["Escudo", "Escudo", "Shield"], quiver: ["Aljava", "Carcaj", "Quiver"],
  stone: ["Pedra espiritual", "Piedra espiritual", "Spirit stone"], orb: ["Orbe", "Orbe", "Orb"], relic: ["Relíquia", "Reliquia", "Relic"],
};
const KIT = { medallion: "79-167", shield: "79-168", quiver: "79-169", stone: "79-170", orb: "79-171", relic: "79-172" };
const GROUP_H = {
  medallion: ["Medalhões", "Medallones", "Medallions"], shield: ["Escudos novos", "Escudos nuevos", "New shields"],
  quiver: ["Aljavas", "Carcajes", "Quivers"], stone: ["Pedras espirituais", "Piedras espirituales", "Spirit stones"],
  orb: ["Orbes", "Orbes", "Orbs"], relic: ["Relíquias", "Reliquias", "Relics"],
};
const offhandSection = (g) => ({
  id: g,
  h: GROUP_H[g],
  body: [
    { p: [
      `Para ${CLASSES_OF[g][0]}. O kit de criação é o {item:${KIT[g]}}.`,
      `Para ${CLASSES_OF[g][1]}. El kit de creación es el {item:${KIT[g]}}.`,
      `For ${CLASSES_OF[g][2]}. Crafting kit: {item:${KIT[g]}}.`,
    ] },
    { table: {
      head: [["Nível", "Nivel", "Level"], ["Offhand", "Offhand", "Offhand"], ["Atributos", "Atributos", "Stats"], ["Lapis", "Lapis", "Lapis"]],
      rows: OFFHANDS[g].map((r) => [r.lv, `{item:${r.id}}`, statText(r.st), r.lapis]),
    } },
  ],
});

export const GUIDES = [
  {
    id: "elementos",
    date: "2026-12-12",
    slug: { pt: "elementos", es: "elementos", en: "elements" },
    og: "guides/elementos/og-{lang}.jpg",
    title: ["Guia elemental: mais dano no PvP", "Guía elemental: más daño en PvP", "Elemental guide: more PvP damage"],
    desc: [
      "Guia elemental de Shaiya: qual elemento bate em qual, o que fazer com dano máximo, neutro ou baixo e uma calculadora que diz para qual arma trocar no PvP.",
      "Guía elemental de Shaiya: qué elemento vence a cuál, qué hacer con daño máximo, neutro o bajo y una calculadora que dice a qué arma cambiar en PvP.",
      "Shaiya elemental guide: which element beats which, what to do on maximum, neutral or low damage, and a calculator that tells you which weapon to swap to in PvP.",
    ],
    intro: [
      "O dano que sai na tela mostra se a sua arma está no elemento certo. Com duas regras simples, você acha o elemento que dá dano máximo em **no máximo duas trocas de arma**, seja qual for a arma com que começou.",
      "El daño que sale en pantalla muestra si tu arma tiene el elemento correcto. Con dos reglas simples encuentras el elemento que hace daño máximo en **dos cambios de arma como mucho**, sin importar con cuál empezaste.",
      "The damage on your screen tells you whether your weapon has the right element. With two simple rules you reach the element that deals maximum damage in **two weapon swaps at most**, whatever you started with.",
    ],
    sections: [
      {
        id: "dano",
        h: ["O que o dano está dizendo", "Lo que dice el daño", "What the damage is telling you"],
        body: [
          { table: {
            head: [["Dano", "Daño", "Damage"], ["O que significa", "Qué significa", "What it means"], ["O que fazer", "Qué hacer", "What to do"]],
            rows: [
              ["{dmg:max}", ["Vantagem elemental", "Ventaja elemental", "Elemental advantage"], ["Continue com a mesma arma", "Sigue con la misma arma", "Keep the same weapon"]],
              ["{dmg:mid}", ["Nem vantagem, nem desvantagem", "Ni ventaja ni desventaja", "No advantage either way"], ["Mude para o outro par", "Cambia al otro par", "Move to the other pair"]],
              ["{dmg:low}", ["Desvantagem elemental", "Desventaja elemental", "Elemental disadvantage"], ["Troque pelo outro elemento do par", "Cambia al otro elemento del par", "Swap to the other element of the pair"]],
            ],
          } },
          { note: [
            "Os números mudam com a sua classe e a defesa do adversário. Como referência dos jogadores no PvP: o dano baixo fica entre 1 e 500, e o máximo, entre 3 e 6 mil.",
            "Los números cambian con tu clase y la defensa del rival. Como referencia de los jugadores en PvP: el daño bajo queda entre 1 y 500, y el máximo, entre 3 y 6 mil.",
            "The numbers change with your class and your opponent's defense. As a player reference for PvP: low damage is around 1 to 500, and maximum is around 3,000 to 6,000.",
          ] },
        ],
      },
      {
        id: "calculadora",
        h: ["Para qual arma trocar?", "¿A qué arma cambiar?", "Which weapon do I swap to?"],
        body: [
          { p: [
            "Marque o elemento da arma que você usou e o dano que saiu:",
            "Marca el elemento del arma que usaste y el daño que salió:",
            "Pick the element of the weapon you used and the damage you got:",
          ] },
          { elements: "calc" },
        ],
      },
      {
        id: "ciclo",
        h: ["Qual elemento bate em qual", "Qué elemento vence a cuál", "Which element beats which"],
        body: [
          { elements: "cycle" },
          { p: [
            "Cada elemento vence o seguinte, e o último volta ao começo. Na tabela, a linha é a sua arma, e a coluna é o elemento da defesa do adversário, que normalmente vem do **peitoral** dele:",
            "Cada elemento vence al siguiente, y el último vuelve al principio. En la tabla, la fila es tu arma y la columna es el elemento de la defensa del rival, que normalmente viene de su **pechera**:",
            "Each element beats the next one, and the last goes back to the start. In the table, the row is your weapon and the column is your opponent's defense element, which usually comes from their **chest armor**:",
          ] },
          { elements: "matrix" },
        ],
      },
      {
        id: "regras",
        h: ["As duas regras", "Las dos reglas", "The two rules"],
        body: [
          { p: [
            "Memorize os dois pares: {el:2} com {el:4} e {el:1} com {el:3}.",
            "Memoriza los dos pares: {el:2} con {el:4} y {el:1} con {el:3}.",
            "Memorize the two pairs: {el:2} with {el:4}, and {el:1} with {el:3}.",
          ] },
          { table: {
            head: [["Sua arma", "Tu arma", "Your weapon"], ["Dano baixo: troque por", "Daño bajo: cambia a", "Low damage: swap to"], ["Dano neutro: troque por", "Daño neutro: cambia a", "Neutral damage: swap to"]],
            rows: [["{el:2}", "{el:4}", "{el:3}"], ["{el:4}", "{el:2}", "{el:1}"], ["{el:3}", "{el:1}", "{el:4}"], ["{el:1}", "{el:3}", "{el:2}"]],
          } },
          { steps: [
            ["Ataque com a arma que estiver na mão e olhe o dano.", "Ataca con el arma que tengas en la mano y mira el daño.", "Attack with whatever weapon you're holding and check the damage."],
            ["Saiu **baixo**? Troque pelo outro elemento do par: o próximo golpe já sai máximo.", "¿Salió **bajo**? Cambia al otro elemento del par: el siguiente golpe ya sale máximo.", "**Low**? Swap to the other element of the pair: your next hit is already maximum."],
            ["Saiu **neutro**? Vá para o outro par, seguindo a tabela. Se o golpe seguinte sair baixo, aplique a regra do par e pronto.", "¿Salió **neutro**? Ve al otro par, según la tabla. Si el siguiente golpe sale bajo, aplica la regla del par y listo.", "**Neutral**? Move to the other pair, following the table. If the next hit is low, apply the pair rule and you're done."],
          ] },
          { p: [
            "**Exemplo:** você bate de {el:2} e sai neutro. Troca para {el:3} e sai baixo. Troca para {el:1}, o par de Terra, e sai máximo: o adversário estava de {el:4}.",
            "**Ejemplo:** pegas con {el:2} y sale neutro. Cambias a {el:3} y sale bajo. Cambias a {el:1}, el par de Tierra, y sale máximo: el rival tenía {el:4}.",
            "**Example:** you hit with {el:2} and it's neutral. You swap to {el:3} and it's low. You swap to {el:1}, Earth's pair, and it's maximum: your opponent had {el:4}.",
          ] },
          { note: [
            "Para seguir as regras até o fim, leve uma arma de cada elemento.",
            "Para seguir las reglas hasta el final, lleva un arma de cada elemento.",
            "To follow the rules all the way, carry one weapon of each element.",
          ] },
        ],
      },
      {
        id: "monstros",
        h: ["Contra monstros", "Contra monstruos", "Against monsters"],
        body: [
          { p: [
            "O ciclo é o mesmo, e aqui não precisa adivinhar: a página de cada monstro na aba Monstros mostra o elemento dele.",
            "El ciclo es el mismo, y aquí no hace falta adivinar: la página de cada monstruo en la pestaña Monstruos muestra su elemento.",
            "The cycle is the same, and here there's no guessing: each monster's page in the Monsters tab shows its element.",
          ] },
          { table: {
            head: [["Elemento do monstro", "Elemento del monstruo", "Monster's element"], ["Use arma de", "Usa arma de", "Use a weapon of"]],
            rows: [["{el:1}", "{el:2}"], ["{el:2}", "{el:3}"], ["{el:3}", "{el:4}"], ["{el:4}", "{el:1}"]],
          } },
        ],
      },
    ],
    source: [
      "Fontes: regras e valores de dano de jogadores de PvP; o ciclo dos elementos foi conferido nas quests de treino de magia do próprio jogo.",
      "Fuentes: reglas y valores de daño de jugadores de PvP; el ciclo de los elementos se comprobó en las misiones de entrenamiento de magia del propio juego.",
      "Sources: rules and damage values from PvP players; the element cycle was checked against the game's own magic training quests.",
    ],
  },
  {
    id: "offhands",
    date: "2026-12-06",
    slug: { pt: "offhands", es: "offhands", en: "offhands" },
    title: ["Offhands de todas as classes", "Offhands de todas las clases", "Offhands for every class"],
    desc: [
      "Guia de offhands em Shaiya: qual é o de cada classe, os kits de criação, os 7 materiais e de onde vêm, e os atributos dos 60 offhands e 12 escudos novos.",
      "Guía de offhands en Shaiya: cuál es el de cada clase, los kits de creación, los 7 materiales y de dónde salen, y los atributos de los 60 offhands y 12 escudos nuevos.",
      "Shaiya offhand guide: which one fits each class, the crafting kits, the 7 materials and where they come from, and the stats of all 60 offhands and 12 new shields.",
    ],
    intro: [
      "Cada classe tem um item de mão secundária, o offhand: medalhão ou escudo para Lutadores, Guerreiros, Defensores e Guardiões, aljava para Arqueiros e Caçadores, pedra espiritual para Rangers e Assassinos, orbe para Magos e Pagãos e relíquia para Clérigos e Oráculos. Todos são criados com um kit (um Quadrado Caótico) e com sete materiais. Este guia junta o que o cliente do jogo traz sobre eles.",
      "Cada clase tiene un objeto de mano secundaria, el offhand: medallón o escudo para Luchadores, Guerreros, Defensores y Guardianes, carcaj para Arqueros y Cazadores, piedra espiritual para Rangers y Asesinos, orbe para Magos y Paganos y reliquia para Curas y Oráculos. Todos se crean con un kit (un Cuadro Caótico) y siete materiales. Esta guía reúne lo que trae el cliente del juego sobre ellos.",
      "Every class has an off-hand item: a medallion or shield for Fighters, Warriors, Defenders and Guardians, a quiver for Archers and Hunters, a spirit stone for Rangers and Assassins, an orb for Mages and Pagans and a relic for Priests and Oracles. All of them are crafted with a kit (a Chaotic Square) and seven materials. This guide gathers what the game client contains about them.",
    ],
    sections: [
      {
        id: "classes",
        h: ["O offhand de cada classe", "El offhand de cada clase", "Each class's offhand"],
        body: [
          { table: {
            head: [["Classes", "Clases", "Classes"], ["Offhand", "Offhand", "Offhand"], ["Kit de criação", "Kit de creación", "Crafting kit"]],
            rows: ["medallion", "shield", "quiver", "stone", "orb", "relic"].map((g) => [CLASSES_OF[g], KIND[g], `{item:${KIT[g]}}`]),
          } },
          { note: [
            "Na tabela de itens do jogo, cada kit vale 10.000 de ouro. Cada offhand vem em quatro faixas de nível (15, 30, 60 e 80) e em três versões por faixa.",
            "En la tabla de objetos del juego, cada kit vale 10.000 de oro. Cada offhand viene en cuatro rangos de nivel (15, 30, 60 y 80) y en tres versiones por rango.",
            "In the game's item table, each kit is worth 10,000 gold. Every offhand comes in four level tiers (15, 30, 60 and 80), with three versions per tier.",
          ] },
        ],
      },
      {
        id: "materiais",
        h: ["Os 7 materiais", "Los 7 materiales", "The 7 materials"],
        body: [
          { list: ["79-160", "79-161", "79-162", "79-163", "79-164", "79-165", "79-166"].map((id) => [`{item:${id}}`, `{item:${id}}`, `{item:${id}}`]) },
          { p: [
            "Os sete são negociáveis. De onde eles vêm, segundo as descrições dos itens:",
            "Los siete son comerciables. De dónde salen, según las descripciones de los objetos:",
            "All seven are tradeable. Where they come from, according to the item descriptions:",
          ] },
          { list: [
            [
              "{item:79-173}: um material aleatório. Não é negociável.",
              "{item:79-173}: un material aleatorio. No es comerciable.",
              "{item:79-173}: one random material. Not tradeable.",
            ],
            [
              "Pacotes com 100 unidades de cada material, como {item:79-177}: vinculados à conta.",
              "Paquetes con 100 unidades de cada material, como {item:79-177}: vinculados a la cuenta.",
              "Packs of 100 of each material, such as the {item:79-177}: account-bound.",
            ],
            [
              "{item:79-184}: Quadrado Caótico que empacota os materiais (1.000 de ouro na tabela do jogo).",
              "{item:79-184}: Cuadro Caótico que empaqueta los materiales (1.000 de oro en la tabla del juego).",
              "{item:79-184}: a Chaotic Square that packs the materials (1,000 gold in the game's table).",
            ],
            [
              "{item:126-133}: uma seleção de materiais de offhand.",
              "{item:126-133}: una selección de materiales de offhand.",
              "{item:126-133}: a selection of offhand materials.",
            ],
            [
              "{item:127-72}: chance de vir um dos itens finais de qualquer offhand ou escudo novo.",
              "{item:127-72}: probabilidad de obtener uno de los objetos finales de cualquier offhand o escudo nuevo.",
              "{item:127-72}: a chance at one of the final items for any of the new offhands or shields.",
            ],
          ] },
          { note: [
            "O cliente não diz onde esses pacotes e caixas são vendidos ou de onde caem.",
            "El cliente no dice dónde se venden estos paquetes y cajas ni de dónde salen.",
            "The client doesn't say where these packs and crates are sold or dropped.",
          ] },
        ],
      },
      {
        id: "receitas",
        h: ["Receitas", "Recetas", "Recipes"],
        body: [
          { p: [
            "Para ver a receita de um offhand, abra o kit dele no jogo (clique com o botão direito). A lista de materiais e quantidades vem do servidor quando a janela abre: ela não está nos arquivos do cliente.",
            "Para ver la receta de un offhand, abre su kit en el juego (clic derecho). La lista de materiales y cantidades la envía el servidor al abrir la ventana: no está en los archivos del cliente.",
            "To see an offhand's recipe, open its kit in the game (right-click). The list of materials and amounts is sent by the server when the window opens: it isn't in the client files.",
          ] },
        ],
      },
      ...["medallion", "shield", "quiver", "stone", "orb", "relic"].map(offhandSection),
    ],
    source: [
      "Fontes: tabelas e textos do cliente de 01/12/2026 (itens, Quadrados Caóticos e ícones). O servidor pode mudar receitas, preços e atributos.",
      "Fuentes: tablas y textos del cliente del 01/12/2026 (objetos, Cuadros Caóticos e iconos). El servidor puede cambiar recetas, precios y atributos.",
      "Sources: client tables and texts from December 1, 2026 (items, Chaotic Squares and icons). The server may change recipes, prices and stats.",
    ],
  },
  {
    id: "natal-2026",
    date: "2026-12-01",
    until: "2027-01-15",   // até esta data o topo do site mostra o aviso do guia
    slug: { pt: "natal-2026", es: "navidad-2026", en: "christmas-2026" },
    og: "guides/natal-2026/og-{lang}.jpg",   // imagem de compartilhamento 1200x630 (public/), uma por idioma
    // foto de cada asa nas costas de um personagem (vitrine do site, recortada): public/guides/natal-2026/
    pics: Object.fromEntries(["121-200", "121-202", "121-204", "121-206"].map((id) => [id, `guides/natal-2026/wing-${id}.webp`])),
    title: ["Evento de Natal 2026", "Evento de Navidad 2026", "Christmas Event 2026"],
    promo: [
      "4 asas novas, o Krampus, o mapa do evento e a pesca",
      "4 alas nuevas, Krampus, el mapa del evento y la pesca",
      "4 new wings, Krampus, the event map and fishing",
    ],
    desc: [
      "Guia do Natal 2026 em Shaiya: as 4 asas novas, o Papai Noel em Apulune, o Krampus, o mapa do evento em 3 faixas, a pesca e onde ficam os NPCs.",
      "Guía de Navidad 2026 en Shaiya: las 4 alas nuevas, Papá Noel en Apulune, Krampus, el mapa del evento en 3 rangos, la pesca y dónde están los NPC.",
      "Shaiya Christmas 2026 guide: the 4 new wings, Santa Claus in Apulune, Krampus, the 3-tier event map, fishing and where the NPCs are.",
    ],
    intro: [
      "A atualização de 1º de dezembro de 2026 trouxe o evento de Natal: quatro asas novas, o Papai Noel em Apulune, o Krampus, um mapa de evento em três faixas de nível e a pesca. Este guia junta o que o cliente do jogo traz e o que os jogadores já confirmaram.",
      "La actualización del 1 de diciembre de 2026 trajo el evento de Navidad: cuatro alas nuevas, Papá Noel en Apulune, Krampus, un mapa de evento en tres rangos de nivel y la pesca. Esta guía reúne lo que trae el cliente del juego y lo que los jugadores ya confirmaron.",
      "The December 1, 2026 update brought the Christmas event: four new wings, Santa Claus in Apulune, Krampus, a three-tier event map and fishing. This guide gathers what the game client contains and what players have already confirmed.",
    ],
    sections: [
      {
        id: "asas",
        h: ["As 4 asas novas", "Las 4 alas nuevas", "The 4 new wings"],
        body: [
          { wings: ["121-200", "121-202", "121-204", "121-206"] },
          { p: [
            "As quatro têm os mesmos atributos: **+15 em todos os atributos** (FOR, DES, REC, INT, SAB e SOR). Cada uma existe em duas versões:",
            "Las cuatro tienen los mismos atributos: **+15 a todos los atributos** (STR, DEX, REC, INT, WIS y LUC). Cada una viene en dos versiones:",
            "All four have the same stats: **+15 to all stats** (STR, DEX, REC, INT, WIS and LUC). Each comes in two versions:",
          ] },
          { table: {
            head: [["Versão", "Versión", "Version"], ["Nível exigido", "Nivel requerido", "Required level"], ["Poder", "Poder", "Power"]],
            rows: [
              [["Normal", "Normal", "Regular"], ["Qualquer", "Cualquiera", "Any"],
                ["Cresce com você: vale como nível 15 até o 29, como nível 30 até o 60 e completo a partir do 61",
                  "Crece contigo: cuenta como nivel 15 hasta el 29, como nivel 30 hasta el 60 y completo desde el 61",
                  "Grows with you: counts as level 15 up to 29, as level 30 up to 60 and full from 61"]],
              [["Lv.61", "Lv.61", "Lv.61"], "61", ["Já vem completa", "Viene completa", "Full from the start"]],
            ],
          } },
        ],
      },
      {
        id: "papai-noel",
        h: ["Papai Noel e as asas", "Papá Noel y las alas", "Santa Claus and the wings"],
        body: [
          { p: [
            "O Papai Noel fica no **centro da praça de Apulune** (Luz). Por enquanto ele só tem uma quest, que **troca peixes por** {item:148-1} (veja a pesca mais abaixo).",
            "Papá Noel está en el **centro de la plaza de Apulune** (Luz). Por ahora solo tiene una misión, que **canjea peces por** {item:148-1} (mira la pesca más abajo).",
            "Santa Claus is in the **middle of Apulune's square** (Light). For now he only has one quest, which **trades fish for** {item:148-1} (see fishing below).",
          ] },
          { spots: [
            { map: 35, x: 510, z: 334, label: ["Apulune (Luz) · Papai Noel", "Apulune (Luz) · Papá Noel", "Apulune (Light) · Santa Claus"] },
            { map: 36, x: 525, z: 470, label: ["Iris (Fúria) · NPC novo, deve ser o mesmo", "Iris (Furia) · NPC nuevo, debe ser el mismo", "Iris (Fury) · new NPC, likely the same"] },
          ] },
          { p: [
            "Na Fúria, o NPC novo no centro da praça de Iris está no mesmo lugar e deve ser o mesmo Papai Noel, mas isso ainda não foi confirmado.",
            "En la Furia, el NPC nuevo en el centro de la plaza de Iris está en el mismo lugar y debe ser el mismo Papá Noel, pero aún no está confirmado.",
            "For Fury, the new NPC in the middle of Iris's square is in the same spot and should be the same Santa, but this hasn't been confirmed yet.",
          ] },
          { p: [
            "As descrições dos itens dizem que é o Papai Noel quem forja as asas de Natal, em troca de:",
            "Las descripciones de los objetos dicen que es Papá Noel quien forja las alas de Navidad, a cambio de:",
            "The item descriptions say Santa is the one who forges the Christmas wings, in exchange for:",
          ] },
          { list: [
            ["**1×** {item:148-6}", "**1×** {item:148-6}", "**1×** {item:148-6}"],
            ["**10×** {item:148-7}", "**10×** {item:148-7}", "**10×** {item:148-7}"],
            ["**100×** {item:148-8}", "**100×** {item:148-8}", "**100×** {item:148-8}"],
            ["**200×** {item:148-1}", "**200×** {item:148-1}", "**200×** {item:148-1}"],
            ["**1×** {item:148-9}", "**1×** {item:148-9}", "**1×** {item:148-9}"],
          ] },
          { table: {
            head: [["Item", "Objeto", "Item"], ["De onde vem", "De dónde sale", "Where it comes from"]],
            rows: [
              ["{item:148-6}", [
                "Recompensa do Papai Noel por salvar o Natal. Pela descrição, deve vir de entregar a ele o {item:148-5}, que fica com quem enfrenta o {mob:5404}.",
                "Recompensa de Papá Noel por salvar la Navidad. Por la descripción, debe salir de entregarle el {item:148-5}, que consigue quien enfrenta a {mob:5404}.",
                "Santa's reward for saving Christmas. From the description, it should come from handing him the {item:148-5}, which you get by fighting {mob:5404}.",
              ]],
              ["{item:148-7}", [
                "Muito rara: cai do {mob:5404} em combate ou sai na pesca.",
                "Muy rara: sale de {mob:5404} en combate o al pescar.",
                "Very rare: drops from {mob:5404} in combat or comes from fishing.",
              ]],
              ["{item:148-8}", [
                "Quem luta contra o {mob:5404} ganha algumas; às vezes sai na pesca.",
                "Todo el que lucha contra {mob:5404} se lleva algunas; a veces salen al pescar.",
                "Everyone who fights {mob:5404} gets some; sometimes they come from fishing.",
              ]],
              ["{item:148-1}", [
                "Na quest do Papai Noel em Apulune, trocando peixes.",
                "En la misión de Papá Noel en Apulune, canjeando peces.",
                "From Santa's quest in Apulune, by trading fish.",
              ]],
              ["{item:148-9}", [
                "Vendido na Loja de Itens.",
                "Se vende en la Tienda.",
                "Sold in the Item Mall.",
              ]],
            ],
          } },
          { note: [
            "A forja das asas ainda não aparece no Papai Noel: por enquanto ele só troca peixes por estrelas. Ela pode chegar mais para a frente no evento. O jogo também não diz como escolher qual das quatro asas você recebe.",
            "La forja de las alas todavía no aparece en Papá Noel: por ahora solo canjea peces por estrellas. Puede llegar más adelante en el evento. El juego tampoco dice cómo elegir cuál de las cuatro alas recibes.",
            "Wing forging doesn't show up on Santa yet: for now he only trades fish for stars. It may come later in the event. The game also doesn't say how to choose which of the four wings you get.",
          ] },
        ],
      },
      {
        id: "krampus",
        h: ["Krampus", "Krampus", "Krampus"],
        body: [
          { p: [
            "O {mob:5404} é o monstro novo do Natal, com o visual do Troll Noel. Ele vem em três níveis:",
            "{mob:5404} es el monstruo nuevo de Navidad, con el aspecto del Duendón Claus. Viene en tres niveles:",
            "{mob:5404} is the new Christmas monster, with the Santa Troll's look. He comes in three levels:",
          ] },
          { table: {
            head: [["Nível", "Nivel", "Level"], ["HP", "HP", "HP"]],
            rows: [[15, 189750], [30, 450500], [80, 25739000]],
          } },
          { p: [
            "Enfrentá-lo dá {item:148-8} e, raramente, {item:148-7}, e é dele que se recupera o {item:148-5}. Os arquivos do cliente não o colocam em nenhum mapa: ele deve surgir durante o evento.",
            "Enfrentarlo da {item:148-8} y, rara vez, {item:148-7}, y es a él a quien se le recupera el {item:148-5}. Los archivos del cliente no lo colocan en ningún mapa: debe aparecer durante el evento.",
            "Fighting him gives {item:148-8} and, rarely, {item:148-7}, and he's the one you recover the {item:148-5} from. The client files don't place him on any map: he should appear during the event.",
          ] },
        ],
      },
      {
        id: "mapa",
        h: ["Mapa do evento", "Mapa del evento", "Event map"],
        body: [
          { p: [
            "O evento usa o mesmo mapa de inverno em três faixas de nível. A saída dos três leva a Apulune (Luz) e Iris (Fúria), e um teleportador novo apareceu no centro da praça dessas cidades, ao lado do Papai Noel (veja o mapa acima): deve ser a entrada.",
            "El evento usa el mismo mapa de invierno en tres rangos de nivel. La salida de los tres lleva a Apulune (Luz) e Iris (Furia), y apareció un teletransportador nuevo en el centro de la plaza de esas ciudades, junto a Papá Noel (mira el mapa de arriba): debe ser la entrada.",
            "The event uses the same winter map in three level tiers. All three exit to Apulune (Light) and Iris (Fury), and a new teleporter appeared in the middle of those cities' squares, next to Santa (see the map above): it should be the entrance.",
          ] },
          { table: {
            head: [["Faixa", "Rango", "Tier"], ["Mapa", "Mapa", "Map"], ["Monstros", "Monstruos", "Monsters"]],
            rows: [
              [["Nível 15", "Nivel 15", "Level 15"], "{map:131}", "{mob:3605} · {mob:3609}"],
              [["Nível 30", "Nivel 30", "Level 30"], "{map:132}", "{mob:3606} · {mob:3610}"],
              [["Nível 80", "Nivel 80", "Level 80"], "{map:110}", "{mob:3607} · {mob:3608} · {mob:3611} · {mob:3612}"],
            ],
          } },
          { p: [
            "Os Invocadores do Frio soltam o {item:148-3}, que só existe nesses Reinos do Inverno.",
            "Los Conjuradores del frío sueltan la {item:148-3}, que solo existe en estos Reinos del Invierno.",
            "The Summoners of the Cold drop the {item:148-3}, found only in these Realms of Winter.",
          ] },
        ],
      },
      {
        id: "pesca",
        h: ["Pesca", "Pesca", "Fishing"],
        body: [
          { steps: [
            [
              "Compre a {item:149-1} (20.000 de ouro) e a {item:149-2} (200 cada) no NPC novo ao lado do que vende o Transporte ao Contrabando: em Keolloseu (Erina) na Luz e em Gliter (Reikeuseu) na Fúria.",
              "Compra la {item:149-1} (20.000 de oro) y el {item:149-2} (200 cada uno) en el NPC nuevo junto al que vende la Runa Transportadora al Contrabando: en Keolloseu (Erina) en la Luz y en Gliter (Reikeuseu) en la Furia.",
              "Buy the {item:149-1} (20,000 gold) and {item:149-2} (200 each) from the new NPC next to the one selling the Bootleggery Recall Rune: in Keolloseu (Erina) for Light and Gliter (Reikeuseu) for Fury.",
            ],
            [
              "Vá para a beira de um lago ou rio e use a vara.",
              "Ve a la orilla de un lago o río y usa la caña.",
              "Go to the shore of a lake or river and use the rod.",
            ],
            [
              "Cada lançamento gasta 1 isca.",
              "Cada lanzamiento gasta 1 cebo.",
              "Each cast uses 1 bait.",
            ],
            [
              "Leve os peixes ao Papai Noel em Apulune: a quest dele troca peixes por {item:148-1}.",
              "Lleva los peces a Papá Noel en Apulune: su misión canjea peces por {item:148-1}.",
              "Take the fish to Santa in Apulune: his quest trades fish for {item:148-1}.",
            ],
          ] },
          { spots: [
            { map: 1, x: 927, z: 784, label: ["Erina · Keolloseu", "Erina · Keolloseu", "Erina · Keolloseu"] },
            { map: 2, x: 1027, z: 1049, label: ["Reikeuseu · Gliter", "Reikeuseu · Gliter", "Reikeuseu · Gliter"] },
          ] },
          { table: {
            head: [["Peixe", "Pez", "Fish"], ["Venda (ouro)", "Venta (oro)", "Sells for (gold)"]],
            rows: [["{item:149-4}", 600], ["{item:149-8}", 250], ["{item:149-5}", 90], ["{item:149-6}", 90], ["{item:149-3}", 40], ["{item:149-7}", 40]],
          } },
          { p: [
            "Além de vender aos mercadores, no Natal os peixes viram {item:148-1} com o Papai Noel. A pesca também pode dar {item:148-8} e, bem raramente, {item:148-7}.",
            "Además de venderlos a los mercaderes, en Navidad los peces se convierten en {item:148-1} con Papá Noel. La pesca también puede dar {item:148-8} y, muy rara vez, {item:148-7}.",
            "Besides selling them to merchants, at Christmas fish turn into {item:148-1} with Santa. Fishing can also give {item:148-8} and, very rarely, {item:148-7}.",
          ] },
        ],
      },
      {
        id: "itens",
        h: ["Outros itens do evento", "Otros objetos del evento", "Other event items"],
        body: [
          { list: [
            [
              "{item:148-2}: troca Estrelas de Natal por prêmios do evento; gasta um por troca.",
              "{item:148-2}: canjea Estrellas de Navidad por premios del evento; se gasta uno por canje.",
              "{item:148-2}: trades Christmas Stars for event prizes; one is used per trade.",
            ],
            [
              "{item:148-3}: dos Invocadores do Frio, só nos Reinos do Inverno. O Papai Noel pede por ele.",
              "{item:148-3}: de los Conjuradores del frío, solo en los Reinos del Invierno. Papá Noel la pide.",
              "{item:148-3}: from the Summoners of the Cold, only in the Realms of Winter. Santa asks for it.",
            ],
            [
              "{item:148-4}: dos Duendes da Neve e do Ogro de Gengibre da invasão de inverno. O Papai Noel está juntando.",
              "{item:148-4}: de los Goblins de Nieve y del Ogro de Jengibre de la invasión de invierno. Papá Noel las está juntando.",
              "{item:148-4}: from the Snow Goblins and the Gingerbread Ogre of the winter invasion. Santa is collecting them.",
            ],
          ] },
        ],
      },
    ],
    source: [
      "Fontes: textos e arquivos do cliente de 01/12/2026 e o que os jogadores confirmaram (vara e isca em Keolloseu; o Papai Noel em Apulune, com a troca de peixes por estrelas). O servidor pode mudar quantidades, chances e lugares.",
      "Fuentes: textos y archivos del cliente del 01/12/2026 y lo que confirmaron los jugadores (caña y cebo en Keolloseu; Papá Noel en Apulune, con el canje de peces por estrellas). El servidor puede cambiar cantidades, probabilidades y lugares.",
      "Sources: client texts and files from December 1, 2026, plus what players have confirmed (rod and bait in Keolloseu; Santa in Apulune, trading fish for stars). The server may change amounts, chances and places.",
    ],
  },
];

export const pick = (v, li) => (Array.isArray(v) ? v[li] ?? v[0] : v);
export const guideById = (id) => GUIDES.find((g) => g.id === id) || null;
export const guideSlug = (id, lang) => { const g = guideById(id); return g ? g.slug[lang] || g.slug.pt : id; };
export const guideBySlug = (slug) => GUIDES.find((g) => Object.values(g.slug).includes(slug)) || null;
// guia em destaque (aviso no topo) enquanto não passa a data `until`
export const featuredGuide = (now = new Date()) => GUIDES.find((g) => g.until && now < new Date(g.until + "T00:00:00Z")) || null;
export const guideDate = (g, lang) => new Date(g.date + "T12:00:00Z").toLocaleDateString(lang === "pt" ? "pt-BR" : lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Texto com marcas → pedaços: { s } texto, { b } destaque, { ref: "wing"|"mob"|"map"|"item", id }
const RICH = /(\{(?:wing|mob|map|item|el|dmg):[\w-]+\}|\*\*[^*]+\*\*)/;
export function parseRich(text) {
  return String(text).split(RICH).filter(Boolean).map((part) => {
    const m = part.match(/^\{(wing|mob|map|item|el|dmg):([\w-]+)\}$/);
    if (m) return { ref: m[1], id: m[2] };
    if (part.startsWith("**") && part.endsWith("**")) return { b: part.slice(2, -2) };
    return { s: part };
  });
}
