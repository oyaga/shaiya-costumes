# Galeria Shaiya

Catálogo 3D não oficial de **fantasias, sets, armas, montarias, asas, pets, monstros e mapas** de Shaiya, com animação, provador (monte o visual completo por raça, classe e gênero, com set, arma e escudo na mão), pintura (a tintura do jogo, reproduzida do shader do cliente) e **guias** de eventos.

Cada raça joga três classes, e a classe escolhe o corpo do personagem — por isso o mesmo set veste diferente no Ranger e no Mago, que são Elfos:

| Raça | Corpo 0 | Corpo 1 |
|---|---|---|
| Humano | Lutador, Defensor (humf/huwf) | Clérigo (humm/huwm) |
| Elfo | Ranger, Arqueiro (elmr/elwr) | Mago (elmm/elwm) |
| Vail | Assassino (vimr/viwr) | Pagão, Oráculo (vimm/viwm) |
| Deatheater | Guerreiro, Guardião (demf/dewf) | Caçador (demr/dewr) |

`?cls=mage&sex=f` no endereço abre o site já nessa classe e gênero.

**Comparar** mostra duas vitrines lado a lado (A e B): a lista, o provador, a pintura e a raça/classe mexem no lado ativo, e "Trocar A ↔ B" inverte os dois.

Site: https://shaiya-costumes.vercel.app/ (cópia no GitHub Pages: https://oyaga.github.io/shaiya-costumes/, com os links canônicos apontando para a Vercel)

## Rodar localmente

```sh
bun install
bun run dev
```

`bun run build` gera a versão estática em `dist/`. O deploy no GitHub Pages é automático a cada push na `main` (`.github/workflows/deploy.yml`). O build usa caminhos relativos (`base: "./"`), então a mesma `dist/` funciona na raiz de qualquer host estático (Vercel, Netlify…).

## Página por item

Depois do `vite build`, `scripts/prerender.mjs` gera uma página HTML para cada item, cada categoria e a inicial, nos três idiomas (o português fica na raiz):

```
fantasia/sp-dracula-150-67/      es/disfraz/sp-dracula-150-67/      en/costume/sp-draculea-150-67/
```

O número no fim é o id do item no jogo (tipo-id; set = id do set), então o endereço não muda quando os dados são regerados. Cada página tem título, descrição, link canônico, as versões nos outros idiomas (`hreflang`), imagem de compartilhamento (`public/og.jpg`) e um conteúdo estático com nome, atributos e links, que é o que os buscadores leem; o app abre por cima e mantém o endereço em dia enquanto você navega. Também saem `sitemap.xml`, `robots.txt` e `404.html`. Rotas em `src/routes.js` (as mesmas no app e no gerador).

Os links absolutos (canônico, sitemap, imagem) usam, nesta ordem: `SITE_URL`, o domínio de produção que a Vercel informa no build (`VERCEL_PROJECT_PRODUCTION_URL` — acompanha um domínio próprio, se o projeto ganhar um) ou `MAIN_SITE` em `src/routes.js` (`https://shaiya-costumes.vercel.app/`). O build do GitHub Pages também aponta para a Vercel.

## Guias

A aba **Guias** traz eventos, dicas e tutoriais (o primeiro: Natal 2026). O conteúdo fica em `src/guides.js`, nos três idiomas, e o mesmo arquivo serve ao app (`src/components/Guide.jsx`) e às páginas geradas (`scripts/prerender.mjs`). Os textos citam asas, monstros e mapas por marcas como `{wing:121-200}`, `{mob:5404}` e `{map:131}`, que viram o nome oficial do idioma e um link para a página do item; materiais sem página usam `{item:148-6}`, com o nome oficial e o ícone de `src/guides/data.js`. Esse arquivo é gerado do cliente por `guide_items.py` (pasta privada de extração), junto com as tabelas de atributos do guia de offhands e os atlas de ícone que ele usa (`public/data/icons/{offhands,somo1,season148,fishing149}.webp`). O endereço é só o nome do guia (`guia/natal-2026/`, `es/guia/navidad-2026/`, `en/guide/christmas-2026/`). Fotos e a imagem de compartilhamento de cada idioma (1200×630) ficam em `public/guides/<guia>/`. O guia elemental usa `src/elements.js` (ciclo Água → Fogo → Vento → Terra, conferido nas quests de magia do cliente, e as regras de troca) e `src/components/Elements.jsx` (tabela e calculadora). Enquanto não passa a data `until` do guia, o topo do site mostra um aviso com o link.

## Analytics

Vercel Web Analytics, ligado só no build da Vercel (`VERCEL=1` → `VITE_VERCEL` em `vite.config.js`); a cópia do GitHub Pages fica sem. Conta uma visita por página aberta (o endereço em que a pessoa chegou), não cada item clicado — o plano grátis tem 50 mil eventos por mês. Precisa estar ativado no painel da Vercel (Analytics → Enable).

## Dados

`public/data/` contém os modelos e texturas extraídos do cliente do jogo (data.spk de 01/12/2026), já convertidos:

- `catalog.json` — índice: visuais (montarias, asas, pets), fantasias, personagens base e os itens com cada visual (atributos e descrição em PT).
- `m/NNN.json` — montaria/asa/pet: malhas com esqueleto, animações (parado/andando/correndo), texturas em JPEG embutido e, nas montarias, o osso da sela por raça.
- `m/NNN-<raça>.json` — a mesma montaria no modelo de outra raça. O jogo tem uma lista de montarias por raça (`Vehicle_{Hu,El,Vi,De}_01.MON`, mesmos índices) e as montarias clássicas mudam de criatura com a raça de quem monta (a Oyissa é cavalo no Humano e fera nas outras três). Os ossos da sela do item (`arg3`, `arg4`, `arg10`, `arg12` = Humano, Elfo, Vail, Deatheater) valem no modelo daquela raça — usar sempre o modelo do Humano deixava as outras raças fora da sela. No `catalog.json`, `rv: {el, vi, de}` aponta o arquivo das raças que diferem do Humano (raças com o mesmo modelo dividem o arquivo). Gerado por `mount_races.py` (pasta privada de extração), que deve rodar de novo depois de `prepare_data.py`.
- `c/<code>.json` — personagem base por raça/corpo/gênero (os 16 códigos da tabela acima): corpo, animações e a matriz de encaixe da asa.
- `k/NNN/<code>.json` — fantasia por variante de raça/corpo/gênero.
- `mask/masks.json` — máscaras de pintura (`<textura>_M.dds` do jogo, canal vermelho).
- `gear.json` — sets (peças, bônus por quantidade de peças vestidas) e armas/escudos agrupados por visual, com nomes e descrições em PT/ES/EN. O cliente só tem o nome do set em inglês.
- `s/NNN/<code>.json` — peças de armadura de um set por raça/gênero (trocam só as vagas que o set tem; o elmo esconde o cabelo).
- `w/NNNN.json` — arma ou escudo: malha estática presa ao osso da mão. A textura é JPEG, ou WebP com alfa nas armas que têm partes recortadas (asas e corda dos arcos, enfeites de cajados): o site recorta toda textura WebP. O alfa do DDS só vale quando o registro da arma no `NN.ITM` diz (o i32 antes dos encaixes = 0); nas outras ele vem zerado ou guarda outra coisa. Aplicado por `weapon_alpha.py` (pasta privada de extração), depois dos scripts que geram as armas.
- Skins de arma (itens dos tipos 201–214, cliente de 11/11/2026): entram em `gear.json` como armas com `skin: 1`, uma por skin e tipo-base (uma skin de "espada" tem a versão de uma mão e a de duas). O modelo vem da tabela `DBWeaponSkinData` (skin → registro do `NN.ITM` da Luz e da Fúria): `f` é o arquivo da Luz (ou o único que existe) e `ff` o da Fúria, que a vitrine usa em Vail e Deatheater. Geradas por `add_weapon_skins.py` (pasta privada de extração), que deve rodar de novo depois de `prepare_gear.py`.
- Armas "sem drop" (`nd: 1` em `gear.json`): a extração descarta itens com grade 999 (fora dos grupos de drop de monstro), e 42 visuais de arma só existiam em itens assim — os conjuntos nível 80 "Ivory…" (Luz) e "Emberstone…" (Fúria) e armas nível 60–73 como Mellan Skia e Optar Rogarr. Entram como armas normais, com um aviso na ficha; itens 999 cujo modelo e textura já aparecem em outra arma continuam de fora. Geradas por `add_nodrop_weapons.py` (pasta privada de extração), depois de `add_weapon_skins.py`.
- `c/<code>-st.json` — posturas com arma do personagem (uma mão, duas mãos, duas armas, lança, arco…), qual postura cada tipo de arma usa e os ossos das mãos.
- `drops.json` — drop list da tabela do cliente (DBMonsterData: até 9 espaços por monstro, cada um com grupo e chance; o grupo é o campo `grade` do item): `m` monstro → [[grupo, chance]], `g` grupo → itens, `n` nomes pt/es/en, `$` ouro, `x` espaços cujo grupo não tem itens no cliente. O site carrega só ao abrir monstros, armas ou sets: lista o que cada monstro solta, o "Onde cai" de armas e sets e acha monstros pelo item na busca. O cliente não diz a escala da chance (base 10.000 ou 100.000), então o site mostra faixas (`dropTier` em `src/catalog.js`) e o valor do cliente. Gerado por `drops_build.py` (pasta privada de extração), depois de `monsters.json` e `maps.json`.
- Para atualizar sets e armas a partir de uma nova extração: `python scripts/prepare_gear.py <pasta site_gear>`.
- Personagens e fantasias do corpo 1 extraídos à parte: `python scripts/merge_body1.py <pasta>` (casa as fantasias pelo item e acrescenta os personagens no `catalog.json`).
- `icons/{pet,pet123,wing,costume,mount,somo}.webp` — ícones oficiais do cliente (`interface/icon/icon_pet`, `icon_123_pet`, `icon_wing`, `icon_DualLayer`, `icon_125_mount`, `icon_somo`), atlas de células 32×32 (16 por linha); cada visual do `catalog.json` traz `ic: [atlas, n]` (n a partir de 1 = campo `icon` do DBItemData). Gerados por `icons.py` (pasta privada de extração) e gravados por `python scripts/prepare_icons.py <pasta>`, que deve rodar de novo depois de `prepare_data.py`/`merge_body1.py` (eles regeram o catálogo sem o campo). Montarias do tipo 125 têm arte própria; as do tipo 42 usam as pedras de invocação genéricas do `icon_somo`. Sets, armas e monstros não têm ícone nesses atlas.
- `monsters.json` — monstros (aba Monstros): nome em PT/ES/EN (`DBMonsterText_BRZ|SPN|USA` do cliente), elemento e as versões `[id, nível, HP, EXP]` de cada um (`DBMonsterData`). Nível, HP e EXP são os da tabela do cliente: o servidor pode usar valores diferentes, e o site avisa isso ("Valores do cliente"). Só os de verdade: sem nomes "???"/de teste, nível 1–999 e HP > 0 (pets, asas e invocações ficam de fora). Um registro por nome + modelo + cor.
- `mob/NNN.json` — modelo do monstro (NNN = índice no `Monster.MON` do cliente; vários monstros usam o mesmo), no formato do `m/`, com as animações parado/andando/correndo/atacando/morrendo. Para atualizar: `python scripts/prepare_monsters.py <pasta site_mob>`.
- `maps.json`, `map/<id>.json` e `map/<id>.webp` — aba Mapas. O índice traz, por mapa: tipo (aberto/masmorra), tamanho, faixa de nível, regiões (textos `N.txt` do cliente, só os em alfabeto latino) e os monstros que nascem nele `[id do monstro, quantidade, áreas]`; o detalhe traz as áreas de nascimento (caixas), portais (destino e posição), NPCs e pontos de início, tudo do `N.svmap` do cliente. O minimapa é a arte oficial do cliente (`interface/minimap/N.tga`, 512×512, +z para cima: conferido contra a altura do terreno e as posições dos NPCs); sem arte oficial, mapas abertos cairiam no terreno desenhado do `N.wld` (altura + textura), e os 10 mapas sem nenhum dos dois ficam só com a grade. O cliente não traz nome de mapa: os nomes de `maps_build.py` são um rascunho; os sem nome viram "Masmorra/Mapa aberto ligado a X" (pelo vizinho nos portais) e 16 ficam como "Mapa N". Monstros com nome e nível no cliente mas sem modelo 3D (ids negativos em `x`) aparecem nos mapas, sem link para a aba Monstros. Os mapas 120–204 são instâncias e eventos (Halloween, Natal, Atlântida, campos de batalha, arenas de chefe): o cliente repete o mesmo mapa em vários ids, então fica o de menor id com `cp` = ids das cópias, e os vazios (sem monstro, NPC nem portal) ficam de fora; onde a arte oficial vem em branco (155–162) vale o terreno desenhado. Gerado por `maps_build.py <repo>` (pasta privada de extração).
- `i18n/es.json`, `i18n/en.json` — nomes e descrições dos itens em espanhol e inglês, das tabelas de texto do próprio cliente (`DBItemText_SPN` / `DBItemText_USA`); `i18n/search.json` junta os nomes nos três idiomas para a busca.

Na vitrine, o personagem a pé aparece sempre de frente: a postura parada de cada corpo é girada (−20° a −47°; a Maga elfa, +34°) e a cena compensa esse giro pelo osso da bacia (`facingFix` em `src/viewer.js`), para "Frente/Lado/Costas" valerem para o corpo e a asa não parecer fora das costas.

O site tem interface em português, espanhol e inglês (`src/i18n.js`); a busca acha um item pelo nome em qualquer um dos três.

Shaiya e seus modelos pertencem aos respectivos donos. Este catálogo não tem ligação com o jogo nem com a publisher.
