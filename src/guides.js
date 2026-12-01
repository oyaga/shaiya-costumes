// Guias (aba Guias): eventos, dicas e tutoriais, com os textos em [pt, es, en]. Só dados e helpers sem React,
// porque o app (components/Guide.jsx) e o gerador de páginas (scripts/prerender.mjs) desenham o mesmo conteúdo.
//
// Marcas dentro dos textos, trocadas pelo nome oficial do idioma e por um link quando o site tem a página:
//   {wing:121-200}  asa (tipo-id do 1º item do visual, como em routes.js)
//   {mob:5404}      monstro (id do grupo em monsters.json)
//   {map:131}       mapa
//   {item:148-6}    item sem página no site (materiais, pesca): nome de ITEM_NAMES abaixo
//   **texto**       destaque
// Blocos de uma seção: { p }, { list: [...] }, { steps: [...] }, { note }, { wings: [ids] },
// { table: { head: [...], rows: [[...]] } } (célula = texto [pt, es, en], número ou marca), { spots: [...] }
// (posição no minimapa: mapa e coordenadas X/Z do jogo).

// Nomes dos itens do cliente de 01/12/2026 (DBItemText_BRZ / SPN / USA) que não têm página no site
export const ITEM_NAMES = {
  "148-1": ["Estrela de Natal", "Estrella de Navidad", "Christmas Star"],
  "148-2": ["Quadrado Caótico de Natal", "Cuadro Caótico de Navidad", "Christmas Chaotic Square"],
  "148-3": ["Estilhaço de Geada", "Esquirla de Escarcha", "Frost Shard"],
  "148-4": ["Migalha de Gengibre", "Miga de Jengibre", "Gingerbread Crumb"],
  "148-5": ["Presente Roubado", "Regalo Robado", "Stolen Gift"],
  "148-6": ["Alma do Krampus", "Alma de Krampus", "Soul of Krampus"],
  "148-7": ["Garra do Krampus", "Garra de Krampus", "Krampus Claw"],
  "148-8": ["Pena do Krampus", "Pluma de Krampus", "Krampus Feather"],
  "148-9": ["Selo do Krampus", "Sello de Krampus", "Krampus Seal"],
  "149-1": ["Vara de pesca", "Caña de pescar", "Fishing Rod"],
  "149-2": ["Isca", "Cebo", "Bait"],
  "149-3": ["Piaba nadadeira-de-prata", "Alevín aleta de plata", "Silverfin Minnow"],
  "149-4": ["Carpa dourada de Teos", "Carpa dorada de Teos", "Golden Carp of Teos"],
  "149-5": ["Pargo-brasa", "Pargo de brasa", "Ember Snapper"],
  "149-6": ["Truta nadadeira-gelada", "Trucha aleta helada", "Frostfin Trout"],
  "149-7": ["Perca-do-junco", "Perca de juncal", "Reed Perch"],
  "149-8": ["Robalo-do-crepúsculo", "Lubina del ocaso", "Twilight Bass"],
};

export const GUIDES = [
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
      "Guia do Natal 2026 em Shaiya: as 4 asas novas e como forjá-las, o Krampus, o mapa do evento em 3 faixas, a pesca e onde ficam os NPCs.",
      "Guía de Navidad 2026 en Shaiya: las 4 alas nuevas y cómo forjarlas, Krampus, el mapa del evento en 3 rangos, la pesca y dónde están los NPC.",
      "Shaiya Christmas 2026 guide: the 4 new wings and how to forge them, Krampus, the 3-tier event map, fishing and where the NPCs are.",
    ],
    intro: [
      "A atualização de 1º de dezembro de 2026 trouxe o evento de Natal: quatro asas novas que o Papai Noel forja, o Krampus, um mapa de evento em três faixas de nível e a pesca. Este guia junta o que o cliente do jogo traz e o que os jogadores já confirmaram.",
      "La actualización del 1 de diciembre de 2026 trajo el evento de Navidad: cuatro alas nuevas que forja Papá Noel, Krampus, un mapa de evento en tres rangos de nivel y la pesca. Esta guía reúne lo que trae el cliente del juego y lo que los jugadores ya confirmaron.",
      "The December 1, 2026 update brought the Christmas event: four new wings forged by Santa Claus, Krampus, a three-tier event map and fishing. This guide gathers what the game client contains and what players have already confirmed.",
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
        id: "receita",
        h: ["Como conseguir as asas", "Cómo conseguir las alas", "How to get the wings"],
        body: [
          { p: [
            "O Papai Noel forja as asas de Natal. Leve a ele:",
            "Papá Noel forja las alas de Navidad. Llévale:",
            "Santa Claus forges the Christmas wings. Bring him:",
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
                "Obtida durante o evento de Natal.",
                "Se consigue durante el evento de Navidad.",
                "Obtained during the Christmas event.",
              ]],
              ["{item:148-9}", [
                "Vendido na Loja de Itens.",
                "Se vende en la Tienda.",
                "Sold in the Item Mall.",
              ]],
            ],
          } },
          { note: [
            "O jogo não diz como escolher qual das quatro asas você recebe.",
            "El juego no dice cómo elegir cuál de las cuatro alas recibes.",
            "The game doesn't say how to choose which of the four wings you get.",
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
            "O evento usa o mesmo mapa de inverno em três faixas de nível. A saída dos três leva a Apulune (Luz) e Iris (Fúria), e um teleportador novo apareceu no centro da praça dessas cidades, ao lado de um NPC novo: deve ser a entrada.",
            "El evento usa el mismo mapa de invierno en tres rangos de nivel. La salida de los tres lleva a Apulune (Luz) e Iris (Furia), y apareció un teletransportador nuevo en el centro de la plaza de esas ciudades, junto a un NPC nuevo: debe ser la entrada.",
            "The event uses the same winter map in three level tiers. All three exit to Apulune (Light) and Iris (Fury), and a new teleporter appeared in the middle of those cities' squares, next to a new NPC: it should be the entrance.",
          ] },
          { table: {
            head: [["Faixa", "Rango", "Tier"], ["Mapa", "Mapa", "Map"], ["Monstros", "Monstruos", "Monsters"]],
            rows: [
              [["Nível 15", "Nivel 15", "Level 15"], "{map:131}", "{mob:3605} · {mob:3609}"],
              [["Nível 30", "Nivel 30", "Level 30"], "{map:132}", "{mob:3606} · {mob:3610}"],
              [["Nível 80", "Nivel 80", "Level 80"], "{map:110}", "{mob:3607} · {mob:3608} · {mob:3611} · {mob:3612}"],
            ],
          } },
          { spots: [
            { map: 35, x: 510, z: 334, label: ["Apulune (Luz) · centro da praça", "Apulune (Luz) · centro de la plaza", "Apulune (Light) · middle of the square"] },
            { map: 36, x: 525, z: 470, label: ["Iris (Fúria) · praça redonda", "Iris (Furia) · plaza redonda", "Iris (Fury) · round square"] },
          ] },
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
            "Durante o Natal a pesca também pode dar {item:148-8} e, bem raramente, {item:148-7}. Com a isca a 200, só a Carpa e o Robalo dão lucro sozinhos: no Natal, o que vale a pena são as penas e as garras.",
            "Durante la Navidad la pesca también puede dar {item:148-8} y, muy rara vez, {item:148-7}. Con el cebo a 200, solo la Carpa y la Lubina dan ganancia por sí solas: en Navidad lo que vale la pena son las plumas y las garras.",
            "During Christmas, fishing can also give {item:148-8} and, very rarely, {item:148-7}. With bait at 200, only the Carp and the Bass make a profit on their own: at Christmas, the feathers and claws are what make it worth it.",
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
      "Fontes: textos e arquivos do cliente de 01/12/2026 e o que os jogadores confirmaram (vara e isca em Keolloseu). O servidor pode mudar quantidades, chances e lugares.",
      "Fuentes: textos y archivos del cliente del 01/12/2026 y lo que confirmaron los jugadores (caña y cebo en Keolloseu). El servidor puede cambiar cantidades, probabilidades y lugares.",
      "Sources: client texts and files from December 1, 2026, plus what players have confirmed (rod and bait in Keolloseu). The server may change amounts, chances and places.",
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
const RICH = /(\{(?:wing|mob|map|item):[\d-]+\}|\*\*[^*]+\*\*)/;
export function parseRich(text) {
  return String(text).split(RICH).filter(Boolean).map((part) => {
    const m = part.match(/^\{(wing|mob|map|item):([\d-]+)\}$/);
    if (m) return { ref: m[1], id: m[2] };
    if (part.startsWith("**") && part.endsWith("**")) return { b: part.slice(2, -2) };
    return { s: part };
  });
}
