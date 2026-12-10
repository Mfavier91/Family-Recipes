# Conversion review notes

What the conversion of the family collection (December 2026) guessed, estimated or changed,
group by group. Use it when reviewing recipes (set `"reviewed": true` once checked).
Every recipe also keeps the original wording of amounts (`original`) and times (`original_time`),
and `source.file` points to the original document.

Fixed after the merge: duplicate ingredient ids folded together; links added between groups
(pav bhaji → ladi pav, chili and ropa vieja → tortillas, bastoncini → ketchup, tarte au fromage →
caramel sauce, banana bread → licoli); the mother's first name in two tips replaced by "la mamma";
vegetarian tags made consistent; new source links checked.

## Batch b01-pani-piccoli — report (saved by main session from the agent's reply)

32 documents → 32 recipes. Validator OK: 42.

### Merges
- Two biove documents different → `biove-delle-sorelle-simili`, `biove-con-poolish`.
- Uvetta/noci/panna/mascarpone rolls share the "standard method" of `panini-al-latte` but kept separate.

### Estimates to review
- Servings derived from dough weight ÷ piece weight for: biove (4, 12), ciriola 8, micca-di-parma 22, panini-al-mais 6, panini-casarecci-all-olio 6, pane-alla-birra-scura 8, pane-tigrato 35 (orig 20 rolls + 2 loaves, tip), pane-di-segale-al-limone 45, panini-ai-semi-penny 12, uvetta/noci 18, panna/mascarpone 16, morato 20, kucinare 18, buffet 110, ladi-pav 11, nodini 8 knots ("per quattro persone").
- Rebuilt methods: `panini-alle-patate` (doc stops after potatoes), `panini-semidolci-tipo-morato` (label ingredients only; yeast/salt to taste) — tips flag.
- pane-al-vapore: "10 panetti da 50 g" vs 750 g dough (tip). panini-intrecciati: "250 g" = 250 °C. mascarpone rolls: "1 c farina di malto" = 1 tsp; "la panna" copy error (tip); eggs+water split. pane-turco: oil 100 ml vs "(30 g)" (tip). penny seeds: flax seeds not listed (tip). panini-rigonfi: yeast placement assumed (tip).
- Generic farina → flour-00 (pane all'olio, morato → flour-0); farina forte → manitoba. Ladi pav US cups converted.
- Many rise/bake times estimated (no original_time).

### Wanted links
- `micca-di-parma` → lievito madre (b02 licoluva? — it's licoli, may not match "lievito madre in forza").
- `pav-bhaji` (b03) → `ladi-pav-senza-uova`.

### New table entries
barley-malt (honey values), malt-flour, poppy-seeds tsp 3*, anise/fennel seeds, whole-spelt-flour, soy-lecithin tbsp 8*, penny-black-bread-flour (wheat+rye, NOT GF), water tsp 5; name-only: sesame-seeds, old-dough, candied-orange-peel, pumpkin, milk-powder, cooked-polenta, beer, glucose-syrup, soft-cheese. Equipment: baking-stone.

### Names / links
Maria Teresa (first name) in tip; credit Gennarino. Raffy, Adriano, Leila. Public: Laurel Evans, Giorilli, Sorelle Simili, Masalakorb. Pav: dead print URL replaced by working recipe page. Rosetta cookaround redirect → dead. panefattoincasa.net, kucinare.it: credits only.

## Batch b02-pane-pizza — report (saved by main session from the agent's reply)

31 documents → 33 recipes. Validator OK: 43.

### Splits / merges
- Pizza Focaccia alta e bassa → `impasto-base-pizza-e-focaccia` (sub-recipe, 500 g flour, yield 880) + `pizza-in-teglia`, `focaccia-bassa-classica`, `focaccia-alta-con-pieghe` (mum's 30 × 36 tray; amounts from her focaccia calculator spreadsheet).
- LICOLI Stecche di Jim (one line) → tip in `stecche-senza-impasto`.
- Pão flor vs Stella di Natale: different doughs → 2 files, cross-tips. Santa Bread two doughs → one file. Pizzette RO original → tip.

### Estimates to review
- Thin focaccia method was only a link ("QUI") → standard steps, times estimated. Pizza toppings "a piacere" not listed.
- licoli-con-uva: yield 250 g; grapes 10 g; times from diary.
- panini-all-olio-con-licoli 16 rolls; panfocaccia 1 tray, rises est.
- pane-a-pasta-dura: "per errore mio 100 in più" unclear whose note.
- cioppini 25; friselle 2 trays/16 rings; pizzi-leccesi 40 rolls, "45/50 mm" = minutes; pizza-pugliese "come nella ricetta precedente" for potatoes not available → boiled & mashed.
- pane-di-porto-santo: 1 h 20 vs 90 min stages (tip).
- pane-integrale-con-semi: "buono con eps L birra" unclear (tip).
- baguette-con-lievito-madre: "e birra" = brewer's yeast → "con lievito madre e biga".
- pane-bulgaro: oven temp ~180 °C est.
- Loaf counts not given (spiga 1, sfogliato 2, pao flor 1, stella 1).
- vegetariano when vegetarian alternative to lard offered; not on lard-only/ham recipes.

### New table entries (unverified)
malt tsp 7 (DUP of barley-malt), sesame 9/3, cheddar density 0.4, buttermilk 1.03, dried-sourdough tsp 3, grapes 5 g; barley-flour, pecorino; many name-only; milk/water tsp 5. Equipment: baking-stone, proofing-basket.

### Names
a surname and a friend's name dropped; blogger credited by first name; forum nicks RO, FaVa, Paoletta kept as credits.

### Wanted links
None (licoli recipes link `licoli-con-uva`).

## Batch b03-senza-glutine-e-mondo — report (saved by main session from the agent's reply)

32 documents → 33 recipes. Validator OK: 43.

### Splits / merges / links
- AAA Crepes → `crepes-senza-glutine` + `crepes`. Kebab → `pane-per-kebab` (yield 1070) + `kebab-fatto-in-casa`.
- Focaccia bianca alta/bassa → one file. Mdp pane al latte/acqua → one file. Panini.doc two options → one file.
- `mix-per-pane-di-felix-e-cappera` used by focaccia-bianca, stecche-di-jim, panini, pita (all senza glutine).
- `tahine` → hummus; `crepes-senza-glutine` → girelle; ravioli notes folded into tips.

### Estimates to review
- besan-ka-puda: US cups converted (1 cup besan 90 g etc.).
- crepes: 25 crêpes, yield 850, no method in sheet (standard + 60 min rest). crepes-senza-glutine yield 480.
- girelle: which crêpes not said → GF ones; 4 large = 130 g.
- pane-per-kebab: "1 pacchetto e mezzo di lievito in polvere" read as dried yeast 10.5 g; 8 rolls.
- falafel: 1 can chickpeas = 240 g; optional flour → not GF-tagged (tip).
- pav-bhaji: not GF (masala may contain asafoetida with wheat).
- "2 grossi pizzichi" of salt = 2 g in several breads. Bread machine Classico 1 = 180 min assumed.
- panini-ai-fiocchi-di-latte-senza-glutine: transcribed from photo; book mix → gluten-free-flour.
- panini-rigonfi-al-vapore-senza-glutine: "per 4 persone" kept though batch is huge; ~20 discs.
- pate-di-carne-alle-noci: loaf tin 25 × 11 cm (width assumed); aspic tablet 10 g unverified.
- ravioli-cinesi: source list vs method contradict (360 g flour/300 water vs 310+50 / 130+150) → followed method (tip).
- torta-rustica-di-spinaci: 8 servings; round 30 cm.

### Wanted links
- `pav-bhaji` → Eggless Ladi Pav (b01) "pane Pav (vedi ricetta)".
- optional: `panini-rigonfi-al-vapore-senza-glutine` ↔ regular PANINI RIGONFI AL VAPORE (b01).

### New table entries (unverified marked)
GF flours: gf-flour-bi-aglut (DUP with b06 gf-flour-mix-bi-aglut?), gf-flour-mix-b, glutafin, farmo-fibrepan, pandea, agluten. chickpea-flour, precooked-corn-flour. coriander-seeds 5/2, sesame 9/3 (USDA), chickpeas can 240 g, cloves 0.1, aspic tablet 10*, stock-cube 10. thyme/rosemary tbsp 3*, walnuts kernel 5 g*, yogurt density 1.03. Actions: shape-dumpling 45 s, cook-crepe 90 s. Equipment: cheesecloth, crepe-pan, mortar, baking-stone, silicone-moulds (pan). Suggested tag: torte salate.

### Names
Blog author's full name dropped (ravioli). Mother's first name in a stecche-di-jim tip → "la mamma" (done).

### Other
Hidden links (not checked, not added): scally.typepad.com (rotolini), cucinainsimpatia.net (pita), manjulaskitchen.com (besan puda), cookaround.com (tahine). Kebab video youtube Ed_0pLggDvM probably belongs to kebab — no url in .odt.

## Batch b04-carne-e-pesce — report (saved by main session from the agent's reply)

30 documents → 31 recipes. Validator OK: 41.

### Splits / merges
- `lonza-al-ginepro` + `insalata-di-melone-e-pomodorini` (sub-recipe).
- Chili: GZ PDF and mum's copy are the same → one `chili-con-carne` (GZ amounts; mum's version in tip: 500 g beef only, no pork/beans/cumin, ≥3 h); `pancakes-di-fagioli-rossi` linked.

### Estimates to review
- gamberi-marinati: no amounts; 300 g prawns for 4.
- agnello-e-carciofi: 6 servings; garlic 1 clove (only in method); final cooking 45 min.
- capretto-al-forno: potatoes & vinegar listed but unused → put in marinade/tin (tip).
- arrosto-di-lonza-al-miele: "tazzina da caffè" = 50 ml (NB b10 used 30 g for a coffee cup — harmonise).
- arrosto-affumicato-al-marsala: scatolino pancetta 100 g; glass 200 ml.
- costine-grano-saraceno: no amounts; 1 kg ribs, 60 g flour, 4 servings.
- lonzino-speziato: herbs to taste; "un bel cucchiaio di pepe" 6 g.
- uccellini-scappati: no amounts; 480 g loin (16 slices), 100 g cured meat, 100 ml wine.
- involtini: slice 30 g.
- lonza-al-ginepro: 1 lonza 1 kg; 1 conf. juniper 15 g; ½ conf cumin 10 g.
- insalata-di-melone: "palline di limone" read as melon balls (tip).
- arrosto-di-lonza-base: 800 g; 10–15 min per side → 25 min.
- costine-sous-vide: rubs in "parti" → 1 part = 1 g / 4 g for 1.5 kg ribs; brine 8 h. brisket-sous-vide: 2 kg, 8 servings, 1 part = 5 g.
- chili: peppers 400 g; bunch coriander 20 g.
- guancia: "2 guanciali da circa 1 kg" = 1 kg total.
- polpettone: "120 bietole" = 120 g; tin vegetables estimated.
- manzo-all-olio-di-rovato: beef 1 kg, wine 200 ml, 6 servings (no amounts).
- anelli-di-calamari: "2 cucchiai da tè" of oil → 2 tbsp (tip).
- crema-di-fagioli-e-calamari: "3 prese di alloro" = 3 leaves; soaking/cooking est.
- salmone-al-cartoccio: per person (servings 1).
- polpo-al-coccio, soppressata-di-polpo, baccala-alla-portoghese: times/servings est.
- GF tag only on plain-ingredient recipes.

### Wanted links
- `chili-con-carne` → tortillas (b03 `tortillas-di-mais`, "tortillas di farina calde" — note: b03 recipe is corn tortillas).
- `ropa-vieja` → tortillas.

### New table entries (unverified marked)
grapefruit 350*, artichoke 200*, juniper 0.1*, pork-loin-slices 30*, stock-cube 10*, melon 1200*, bell-pepper 200*, cloves 0.1*, veal-shank-slices 350 (doc), salmon 180*, chili 5*, eggplant 300*, leek 200*; curry-powder 6/2 (separate from curry-paste); honey density 1.4. Equipment: vacuum-sealer, blender, terracotta-pot, flame-diffuser, skewers, melon-baller. Action: roll-involtini 40 s.

### Names
"Filippo V®" → "Filippo (da un blog)"; colleague's surname removed → "un collega della mamma"; mother's first name in ropa-vieja tip → "la mamma" (done). Credits: Lalage, Adeline, Massimo Camia (La Cucina Italiana), Madame Jo Jo (blog), Mariella.

## Batch b05-pollame-e-verdure — report (saved by main session from the agent's reply)

27 documents → 27 recipes. Validator OK: 37.

### Merges / splits
- Polpette: .doc = web recipe + mum's "FATTE IO"; .odt = mum's version → `polpette-di-pollo-e-verdure-al-forno` (web) and `polpette-di-pollo-e-verdure-della-mamma`; cross-referenced in tips.
- Torihamu: used mum's Italian version; English blog text → tips. Credit "Maki (blog Just Hungry)".

### Estimates to review
- Servings guessed (4): coscette, faraona, pollo-con-funghi, pollo-croccante, both polpette, insalata-di-pollo, asparagi, lenticchie, trevisano, fagottini, caponata, finta-parmigiana, melanzane-grigliate. 3: pollo-al-curry-con-le-mele. 2: melanzane-alla-senape. torihamu: 4 breasts, yield 850. cavolo al forno: 5.
- No amounts in doc (to_taste): pollo-con-funghi, polpette-della-mamma, insalata-di-pollo, trevisano, fagottini, caponata, finta-parmigiana, melanzane-grigliate.
- pollo-croccante: chicken 1500 g est.; pollo-arrosto-al-limone: 2 small chickens 1800 g; pollo-tandoori: "8 cosce" = whole legs 2 kg (maybe drumsticks), oven 50 min est.
- tacchino: brine 1800 min (1 night – 2 days); whole spices at ground-spice weights.
- faraona: handfuls → breadcrumbs 80 g, parmigiano 30 g.
- hamburger-di-melanzane: "1 pane in cassetta" ≈ 100 g (tip); garlic not in method (tip).
- pollo-con-funghi: title "panna acida" but list "panna da cucina + limone" (tip).
- Many waiting times estimated (no text).
- GF tag only on polpette-della-mamma; naturally GF dishes not tagged (consistent with pilot bietole) — owner to decide.

### Wanted links
- `bastoncini-di-pollo-al-sesamo` → `fai da te/Ketchup.docx` (b03): mum uses her homemade spicy ketchup instead of the sweet-and-sour sauce.

### New table entries (* = unverified)
chicken 1500*, chicken-breast 250*, drumstick 120*, leg 250*, thigh 200*, guinea-fowl 1200*, bell-pepper 200*, sandwich-bread slice 25*, cinnamon-stick 3*, star-anise 0.5*, orange 200*, cabbage 1000*, cardamom pod 0.25*, cloves 0.1*, preserved-lemon slice 10*, cashews tbsp 10*, fresh-coriander tsp 1*, kefir density 1.03; + many name-only. Fields: parsley tbsp 4*, basil leaf 0.5*, eggplant 300*, chili 10*.

### Names
two family surnames removed from titles ("Pollo al curry con le mele", "Caponata di melanzane, patate e peperoni"); web author dropped (credit Vini Santa Margherita); spice shop owner's name dropped.

## Batch b06-primi-pasta-gnocchi — report (saved by main session from the agent's reply)

22 documents → 22 recipes. Validator: OK: 32 recipe(s) valid.

### 3. Merged / duplicates
- "AAA Ragù bianco.doc" (mum's: beef, onion, cloves, milk) and "lospaziodistaximo.com-Il Ragù in Bianco.pdf" (Bele's: mixed mince, mushrooms in milk, Grana): different → `ragu-bianco-di-manzo`, `ragu-in-bianco-con-funghi`.
- `rotolo-di-patate-e-spinaci` uses `gnocchi-di-patate` (yield_g 1300) as sub-recipe.

### 4. Estimates to review
- `gnocchi-di-patate`: no amounts in doc ("vado a occhio") — 1 kg potatoes, 300 g Bi-Aglut, 1 egg; 6 servings; boil 35 min.
- `rotolo-di-patate-e-spinaci`: 1 batch of gnocchi dough; 6 servings; spinach/cheese to taste.
- `pizzoccheri-senza-glutine`: servings 1 (amounts per person); "farina bianca (mix senza bicarbonato)" read as GF mix; leaf 40 g, ½ large potato 112 g; text breaks off at "10 min prima"; 18 min cooking estimated; no dressing given.
- `spatzle-alla-canapa-con-verdure-alla-birra`: 3 servings; 2 large eggs = 120 g; rest 30 min est.; glass of beer 200 ml; handful sun-dried tomatoes 30 g.
- `spatzle-con-le-rape-rosse`: 3 servings; not GF/vegetarian as written (flour 0, pancetta).
- `canederli-di-spinaci`: "C" = cucchiaio; ~12 dumplings.
- `agnello-con-la-fregola-…`: ½ pack frozen artichokes = 200 g; onion 95 g; soaking 15 min est.
- `ragu-di-coniglio`: braise 50 min est. (header total 60 min); cooling 20 min est.
- `pasta-alla-norcina`: 3 servings; barattolino panna = 200 ml.
- `ragu-bianco-di-maiale-etnicamente-contaminato`: 5 servings; guanciale removed and never put back (tip).
- `ragu-bianco-di-manzo`: 4 servings. `ragu-di-carne`: 6 servings; barattolo passata = 700 g; 2–3 h → 150 min.
- `ragu-alla-quasi-bolognese`: 12 servings, yield 1700 g; carrot/celery split 70/130; bay leaves 7; milk 772 g.
- `salmi`: no amounts/times; 6 servings; 120 + 20 min cooking est.; marinade 5–6 days.
- `ragu-in-bianco-con-funghi`: no amounts; 6 servings; dried mushrooms assumed; "coccia di grana" = grated chunk/rind.
- `linguine-al-pesce-spada`: 3 servings; pasta amount to taste (tip 240–320 g).
- `tagliolini-al-salmone-affumicato`: 250 ml stock listed, 2 tbsp used (tip).

### 6. New table entries (unverified values)
beer density 1.01; sun-dried-tomatoes 5 g; savoy-cabbage leaf 40 g; stock-cube 10 g; juniper 0.1 g; allspice 0.15 g; cloves 0.1 g; sausage 100 g; fresh-anchovies 15 g; black-olives 4 g; capers 0.5 g; tomatoes 120 g; cherry-tomatoes 15 g; eggplant 250 g; zucchini 150 g; peppercorn 0.05 g; sage leaf 0.5 g. Generic `pasta` and `egg-pasta` with shape in note. New equipment: spaetzle-maker, potato-ricer, tea-towel, kitchen-string, food-mill. New action: shape-balls (30 s).

### 7. Names
"nonno Vittorio", forum nickname "Bele" kept as credits.

### Other
- lospaziodistaximo.com/2016/12/il-ragu-in-bianco.html not in link-check: url left out — CHECK.

## Batch b07-primi-riso-zuppe-liquori — report

21 recipes written; `python3 tools/build_index.py --check` → `OK: 31 recipe(s) valid.` (10 pilot + 21 new).

### 1. Converted

- `penne-ritorte-ai-carciofi` ← PRIMI/pasta con sugo di verdure/AAA Penne ritorte ai carciofi.doc
- `spaghetti-con-cipolle-fondenti-e-olio-al-rosmarino` ← PRIMI/pasta con sugo di verdure/AAA Ricetta _Spaghetti con cipolle fondenti e olio al rosmarino_.pdf
- `candelotti-con-pesto-di-zucchine-noci-e-mandorle` ← PRIMI/pasta con sugo di verdure/AAA _Candelotti con pesto di zucchine noci e mandorle_.pdf
- `tagliatelle-di-farro-con-asparagi-creme-fraiche-e-limone` ← PRIMI/pasta con sugo di verdure/AAA tagliatelle-grezze-con-asparagi-creme-fraiche-e-scorza-di-limone.pdf
- `risoni-risottati-alle-zucchine` ← PRIMI/pasta con sugo di verdure/Risoni risottati.doc
- `crema-di-champignon-e-patata-dolce` ← PRIMI/primi in brodo/AAA CREMA DI  CHAMPIGNON e patate dolci.DOC
- `vellutata-di-carote-mela-e-arancia` ← PRIMI/primi in brodo/AAA Ricetta _Vellutata di carote, mela e arancia_.pdf
- `vellutata-di-zucca-e-patate` ← PRIMI/primi in brodo/Vellutata di zucca e patate.docx
- `minestra-di-riso-e-patate` ← PRIMI/primi in brodo/minestra di riso e patate.doc
- `risotto-ai-porri-e-parmigiano` ← PRIMI/riso risotto sformati di riso/AAA RISOTTO AI PORRI E PARMIGIANO.odt
- `riso-venere-con-gamberetti-pomodorini-e-zucchine` ← PRIMI/riso risotto sformati di riso/AAA Riso venere con gamberetti pomodorini (e zucchine).doc
- `risotto-ai-topinambur` ← PRIMI/riso risotto sformati di riso/AAA Risotto ai topinambur.odt
- `risotto-alla-melagrana` ← PRIMI/riso risotto sformati di riso/AAA Risotto alla melagrana.doc
- `risotto-alle-zucchine` ← PRIMI/riso risotto sformati di riso/AAA Risotto alle zucchine.doc
- `risotto-con-speck-mele-e-caprino` ← PRIMI/riso risotto sformati di riso/AAA Risotto mele speck.doc
- `risotto-nero-con-le-seppie` ← PRIMI/riso risotto sformati di riso/AAA Risotto nero con le seppie (mio).doc
- `riso-alla-barbabietola-con-crema-al-gorgonzola` ← PRIMI/riso risotto sformati di riso/Ricetta _Riso alla barbabietola con crema al gorgonzola.pdf
- `risotto-alla-birra-con-radicchio-e-salsiccia` ← PRIMI/riso risotto sformati di riso/Risotto alla birra o vino bianco con radicchio e salsiccia (sostituibile con pancetta aff o spek).pdf
- `anima-nera` ← liquori/Anima Nera.doc
- `crema-di-limoncello` ← liquori/Crema di limoncello.doc
- `vov` ← liquori/VOV.doc

### 2. Skipped

- None.

### 3. Merged / duplicates

- `risoni-risottati-alle-zucchine` and `risotto-alle-zucchine` have almost the same text (same ingredients and method), but one uses risoni pasta and the other rice. Kept as two files because they are different dishes. Each has a tip pointing to the other.
- Expo 2015 PDFs: only the recipe was kept. Nutrition boxes, partner logos and the long blog intros were dropped. Their practical notes went into tips.

### 4. Estimates to review

- Recipes with no amounts at all in the original: almost every line is `to_taste` and the servings are guessed (4). These are `crema-di-champignon-e-patata-dolce`, `vellutata-di-zucca-e-patate` (pumpkin and potato "a pari volume") and `riso-venere-con-gamberetti-pomodorini-e-zucchine`.
- In all risotti, ingredients listed without an amount (broth, oil, a bare "scalogno", wine, grana) are `to_taste`. "Una manciata di grana" is also `to_taste`.
- `risotto-ai-porri-e-parmigiano`: servings 3 guessed from 250 g rice. Broth "750 - 1000 g" → 875 g. Cooking time "15-20 minuti" → 17.5 min. The text never says when to add the rice; I put it after the leeks, and a tip says so.
- `risotto-ai-topinambur`: "9 pugni di riso" → about 315 g (about 35 g per handful, ~80 g per person for 4). "1 scalogno grande o 2 piccoli" → 45 g (grande ×1.5). Adding hot water a little at a time is implied by the stock cubes; the text does not say it.
- `minestra-di-riso-e-patate`: servings 4 guessed. "un pugnetto di riso a testa" → 100 g for 4. "alcune patate" → 3 potatoes (450 g). The rice cooking time (15 min) is estimated.
- `risoni-risottati-alle-zucchine` and `risotto-alle-zucchine`: "3 zucchine grandi o 4 medie" → 4 × 150 g = 600 g. "Scalogno o una cipolla piccola" → 1 shallot (30 g).
- `risotto-alla-melagrana`: "2 melagrane medie" → 600 g whole (300 g each).
- `risotto-nero-con-le-seppie`: "2 grosse seppie" → 750 g (250 g × 1.5 for "grosse"). The half onion comes from the method.
- `riso-alla-barbabietola-con-crema-al-gorgonzola`: "20 milligrammi di vino" and "25 milligrammi di panna" read as ml, with a tip saying so. "25-30 minuti" → 27.5 min.
- `risotto-alla-birra-con-radicchio-e-salsiccia`: "1 bicchiere di birra" → 200 ml (202 g). Onion "10-15 minuti" → 12.5 min.
- `tagliatelle-di-farro-con-asparagi-creme-fraiche-e-limone`: "1 mazzolino di asparagi" → 400 g (there is no standard value). "1 porro" → 150 g. Zest of 2 lemons → 6 g.
- `penne-ritorte-ai-carciofi`: 35 g oil, taken from the method (2 + 1½ tbsp). The artichoke braising time (15 min) is estimated.
- `candelotti-con-pesto-di-zucchine-noci-e-mandorle`: the onion appears only in the method, so it is `to_taste`. It is unclear whether the 3 tbsp of pan oil are part of the 50 ml; a tip says so.
- `spaghetti-con-cipolle-fondenti-e-olio-al-rosmarino`: "1 Alloro" → 1 leaf. The onion stewing time (25 min) is estimated.
- `anima-nera`: "Alcool 1000" read as 1 litre of 95% alcohol (810 g), consistent with the water amounts in litres; a tip says so. Yield of about 3.6 l estimated. Syrup cooling time (60 min) estimated.
- `crema-di-limoncello`: "alcol" assumed to be 95% alcohol. Peel of 6 lemons → 18 g, using the grated-zest value (peeled strips may weigh more). Yield of about 2 l estimated. Cooling time estimated.
- `vov`: yield of about 1.2 l estimated. Cooling times (25 + 45 min) estimated.

### 5. Wanted links

- None. No document in this batch refers to a recipe in another batch.

### 6. New table entries

New ingredients. Values that are not in `docs/conversions.md` are in bold, with their basis:

- `dried-pasta` (Pasta secca). Used for penne, spaghetti, candelotti, spelt tagliatelle and risoni, with the shape in `note`.
- `artichoke`: piece_g **200**, a whole medium artichoke as bought (unverified).
- `sun-dried-tomatoes`: piece_g **5**, one dried half (unverified).
- `dried-mint`
- `creme-fraiche`
- `asparagus`
- `stock-cube`: piece_g **10**, the standard Italian cube.
- `grana-padano`: tbsp_g 6 and tsp_g 2, from the grated-cheese row.
- `button-mushrooms`
- `dried-mushrooms`
- `sweet-potato`
- `jerusalem-artichoke`
- `processed-cheese-slices`: piece_g **20**, from a 200 g pack of 10 slices.
- `rice`: generic soup rice, distinct from `risotto-rice`.
- `black-rice` (Riso Venere)
- `pomegranate`: piece_g **300**, medium and whole (unverified).
- `speck`
- `goat-cheese`
- `chives`
- `cuttlefish`: piece_g **250**, medium and whole (unverified).
- `shrimp`
- `brandy`: density **0.95** (same as `rum`), tbsp_g 15.
- `cooked-beetroot`
- `gorgonzola`
- `sichuan-pepper`
- `radicchio`
- `pork-sausage`
- `beer`: density **1.01** (beer is typically 1.008–1.015).
- `pumpkin`
- `orange`: whole fruit, distinct from `orange-juice` and `orange-zest`.
- `liquorice`

Fields added to existing ingredients:

- `zucchini`: piece_g **150**, a medium courgette (unverified), plus piece names.
- `leek`: piece_g **150**, a trimmed medium leek (unverified), plus piece names.
- `whipping-cream`: tbsp_g 15, from the liquid-cream row. No recipe in this batch uses it.

No new actions, equipment or tags.

### 7. Names changed

- None needed. All credits are public blogs or brands: Fantasia in cucina con Valentina, Fatto in casa è più buono, Quantobasta, La signora dei fornelli and GialloZafferano.it (all via Expo 2015 World Recipes), and cameo.
- `anima-nera`: the unnamed market stallholder is credited as "Bancarella della fiera di San Faustino".
- `crema-di-limoncello`: Dario Bressanini appears only in a tip.

## Batch b08-dolci-torte — report (saved by main session from the agent's reply)

28 documents → 29 recipes (2 duplicate pairs merged, 2 split). Validator OK: 39.

### Merges / splits / links
- Pastiera eretica ×2 → one `pastiera-eretica` (Pastiera folder copy: sugar "(180 sono già ok)", GF millet variant in tip). Uses pilot `crema-pasticcera` (mum used ready-made Penny custard).
- Torta veloce di fecola ×2 identical → `torta-veloce-di-fecola-di-patate`.
- Crostata di riso → + `frolla-leggera-allo-yogurt` (also used by `torta-di-mele-coperta-senza-glutine`).
- Torta al cioccolato → + `pan-di-spagna-al-cacao`.
- Two chiffon cakes, two almond cakes: different → separate files.

### Estimates to review
- Cakes servings 1 torta; portions in description.
- pane-dei-morti: 20 pieces; ripening 4–5 days.
- Eggs: large 62 g, small 42 g (not ×1.5/×0.6) — consistent with other batches (60–65 g) → add to conversions.md.
- frolla-leggera-allo-yogurt: "¼ di bicchiere di olio" = 46 g, but apple pie doc says 100 g — contradiction in tip.
- torta-al-cioccolato-farcita: milk split 500/230/30; pudding mix 40 g; glaze "ricetta allegata" not in collection.
- tarte-au-fromage-blanc: mum's substitutions as main lines (500 g milk + 500 g ricotta…); French sachet baking powder ~11 g vs 8 g used.
- Untyped oil → seed-oil; generic farina → flour-00.
- Pan ranges: sbrisolona 28.5; crostata di riso 25.
- banana bread: 350 °F → 175 °C; no credit (blog name not in doc; adapted from Moosewood).
- GF tags: torta-paradiso-di-elena, both dolce-di-farina-di-riso.

### Wanted links
- `banana-bread-con-lievito-madre` → licoli starter (b02 licoluva.doc?).
- `pastiera-eretica` → candied orange peel (b09 `scorzette-di-arancia-candite` / `canditi-di-arancia-sotto-sciroppo`) — optional.
- `tarte-au-fromage-blanc` → `salsa-al-caramello` (b09) — optional.

### New table entries (unverified marked)
jam tbsp 20*, coffee tazzina 50 ml* (b10 used 30 g, b04 50 ml — harmonise), ready-shortcrust-pastry roll 230 g*, orange-blossom vial 2 g*, pudding mixes 40 g*, poppy-seeds 9/3 (USDA), vanilla pod 3 g*, lemon-zest tbsp 6*. Equipment: chiffon-tin (pan). Suggested tag: Ognissanti/Morti.

### Names
Surnames of three friends removed (Paola, Laura, Elena). Public: Sal De Riso, Rose Bakery, Kucinare, Marianna Franchi, Mollie Katzen, Expo author.

## Batch b09-dolci-creme-conserve — report (saved by main session from the agent's reply)

23 documents → 25 recipes (2 split). Validator OK: 35.

### Splits / merges / links
- SCORZETTE DI ARANCIA CANDITE → `scorzette-di-arancia-candite` + `sciroppo-di-limone` (credited Rossanina, reads like a copied "antica ricetta"); candied lemons → tip.
- Semifreddo base → `semifreddo-base` + `pate-a-bombe`; Semifreddo al caffè uses `pate-a-bombe` (alt. method in tips).
- `meringata-allo-zabaione` → `zabaione` (405 g = 1.5×); `meringata`, `semifreddo-base` → `salsa-al-caramello` (to_taste).
- Two candied orange documents are different methods → 2 files. Cotognata → extra steps in `confettura-di-mele-cotogne`.

### Estimates to review
- Tags: added `vegetariano`/`senza-glutine` where they apply incl. jams — pilots (marmellata-di-fragole, crema-pasticcera) lack `vegetariano`: make consistent. Gelatine recipes not vegetarian.
- `fichi-caramellati`: 2 × 500 ml jars; simmer 90 min est.
- `confettura-di-albicocche`: 6 jars est. `confettura-di-limoni-e-mele`: 15 jars est.; cooking 90 min est.
- `marmellata-di-ciliegie`: 6 jars est.; "Mia modifica"/"ho aggiunto" read as Mum's changes — check.
- `confettura-di-mele-cotogne`: no fruit weight; 1 kg quinces per kg purée assumed; cotognata drying 3 days.
- `marmellata-di-kumquat`: 2 jars est.
- `scorzette-di-arancia-candite`: 200 g per orange.
- `sciroppo-di-limone`: 10 lemons → 350 g juice; yield ~1 l est.
- `canditi-di-arancia-sotto-sciroppo`: soaking 1.5 days; 110 min; 10 daily reboils.
- `marmellata-di-arance-non-amara`: water contradictory (1 l vs equal weight ≈ 2 kg) → 1 l with tip; 5 heaped tbsp rum → 75 g.
- `crema-yogurt-e-ricotta-al-limone`: 15 servings; 2–3 gelatine sheets → 5 g; setting 240 min est.
- `crema-catalana`: 15 pots; "250 panna" = 250 g.
- `zabaione`: 4 servings, yield 270 g est.
- `gelato-fiordilatte-con-farina-di-carrube`: "200 centilitri di panna" (2 l) read as 200 ml — tip.
- `gelato-fiordilatte-veloce`, `sorbetto-al-limone`: churning/cooling est.
- Yields est.: bagna 300, sciroppo cioccolato 330, caramello 300, pâte à bombe 380 g.
- Semifreddi: freezer 360 min est.; ½ tazzina latte = 25 ml (tazzina 50 ml, not in conversions); 2 bustine Nescafé = 4 g.
- `meringata`: discs 25 cm; bake 60 min; `meringata-allo-zabaione`: discs baking borrowed from meringata (tip).

### New table entries (unverified values)
orange piece 200 g; agar tsp 2 g; kirsch/brandy density 0.95; greek-yogurt tbsp 15; gelatine sheet 2 g; instant coffee sachet 2 g. Equipment: blowtorch, cake-ring (pan), ramekins, microwave. Action: pit-cherries (60 s / 100 g). Suggested tag: gelati/semifreddi.

### Names
Mother's first name in first-person notes → "la mamma"/"Mum". Credits: Mamma Puzzola (Kucinare.it), Rolando Morandin, La Cucina Italiana, Rossanina, Zio Piero.

## Batch b10-dolci-vari — report (saved by main session from the agent's reply)

18 documents → 21 recipes. Validator OK: 31.

### Splits / merges / links
- Tiramisù → `tiramisu` + `pan-di-spagna-bi-aglut` (different from pilot sponge; "oppure savoiardi pronti").
- Rotolo Elena + Rotolo Foresta Nera share sponge → `pasta-biscotto-al-cacao` (yield 400).
- Angelica → `angelica-delle-sorelle-simili` + `angelica-con-impasto-di-glutine` (filling/shaping/glaze copied from Simili version, estimated, tip).
- `buhteljni` → pilot `crema-pasticcera` (~112 g est.).
- Mousse aquafaba transcribed from original PDF (text extraction garbled).

### Estimates to review
- `tiramisu`: 8 servings; sponge 600 g; 5 eggs 275 g; 4 h fridge est.; not GF (savoiardi first; tip for Bi-Aglut sponge).
- `pan-di-spagna-bi-aglut`: 4 large eggs 260 g; yield 600 est.; no pan size.
- `torta-di-biscotti-al-cioccolato`: «g cacao» without number → 30 g (tip); cooling est.
- `caghicchi-al-cioccolato`: 60 squares; tazzina caffè 30 g; freezer 120 min.
- `meringhe-vegane-all-aquafaba`: 8 servings (Expo header).
- `dita-della-strega`: ~22 fingers vs 25 g pieces → ~20 (tip).
- `strudel-di-mele`: 1 large strudel (mum makes 2 small); ½ bicchiere scarso = 90 g.
- `rotolo-di-elena-alle-castagne`: cream 250 ml, marrons glacés 150 g est. (no amounts).
- `rotolo-foresta-nera`: 2/3–½ jar jam = 200 g.
- `pere-al-miele`: 2 servings; large pear 270 g.
- `torta-di-rose`: milk 162 g derived from "circa 270 g" with yolks; pan 27 cm (26/28); ~12 rolls.
- `arancini-di-carnevale`: 34 (32–35); peanut oil → seed-oil note.
- `star-bread-alla-cannella`: large egg 65 g.
- `angelica-*`: farina di forza → manitoba; times est.
- `chiocciola-al-miele`: milk 107 g derived; rising times est.
- `tartufini-veloci`: 40 balls; sugar 125 g.
- `candy-cane-marshmallows`: 36 cubes; 2 large whites 80 g; drying 8 h.
- Large eggs taken as 65 g (not ×1.5) — consider adding to conversions.md.

### Links to check and add (not in link-check.md)
- `arancini-di-carnevale`: www.pandispagna.net/blog/2018/02/05/arancini-di-carnevale/
- `star-bread-alla-cannella`: www.pandispagna.net/blog/2018/01/21/star-bread-alla-cannella/
- `mousse-di-cioccolato-all-aquafaba`: https://la.repubblica.it/cucina/ricetta/mousse-allaquafaba/54214/
- `candy-cane-marshmallows`: www.arabafeliceincucina.com/2011/01/candy-cane-marshmallows.html

### New table entries (unverified)
gf-flour-bi-aglut (DUPLICATE of b06 gf-flour-mix-bi-aglut?), coffee (tazzina 30 g), dry-biscuits, sandwich-biscuits, aquafaba, jam, marron-glace, cream-cheese, vanilla-extract (tsp 5), candied-orange-peel, barley-malt (tsp 7), desiccated-coconut, glucose-syrup (tbsp 20), gelatine-sheets, mint-extract, food-colouring. almonds piece 1.2 g; mascarpone tbsp 15; lemon-zest tsp 2.

### Names
Meringhe author full name dropped → blog "Golosamente Intollerante". Forum names dropped except "Glutine". Public: Sorelle Simili, Lisa Biondi, Francesca Quaglia, Martha Stewart/Araba Felice, Gennarino, pandispagna.net.

## Marco's notes (Dropbox/Cucina/ricette da codificare) — converted 2026-12-10

18 notes → 16 recipes. Most notes list ingredients only: methods for crêpes, Grand Marnier sauce, kimchi
pancake, muffins, pancakes, courgette fritters, pizza dough, polenta, pretzels, spherified olives and vegan
faux gras are standard methods written from scratch (each has a tip saying so). Times in those recipes are estimates.

- `gnocchi.txt` and `gnocchi_eng.txt` are the same recipe → `gnocchi-di-patate-al-forno` (Italian version, 525 g potatoes; the English one says 500 g).
- Skipped: "zuppa che non piace alla patti" (only a spice-paste list).
- `risotto-allo-zafferano`: note gives onion/salt/grana/butter only; read as for 160 g rice (2 people); rice, stock 800 ml and one saffron sachet added.
- `zuppa-di-salmone-miso-e-porro`: "50g Tbsp corn starch" → 50 g as written (first read as 1 tbsp; corrected).
- `impasto-per-pizza-a-lunga-lievitazione`: "3 gr lievito" read as fresh yeast with a 24 h fridge rise; 6 pizzas.
- `salsa-al-grand-marnier-per-crepes`: "prova: farina 20 gr" kept as a tip; yield 400 g estimated.
- `crepes-serious-eats`: 6 crêpes estimated; links to the Grand Marnier sauce.
- `muffin-al-cioccolato`: 12 muffins, 190 °C for 20 min estimated. `pancakes-al-latticello`: 4 servings (~16 pancakes).
- `polenta`: "glutammato 5-10 gr" → 7.5 g; cooking 45 min estimated.
- `brezel-bavaresi-alla-birra`: 8 pretzels; "baking malt" → malt flour; "bread flour" → Manitoba.
- `olive-sferificate`: about 25 olives; resting times estimated.
- `finto-foie-gras-vegano`: method entirely reconstructed (soak, sauté, blend, set with agar).
- New ingredients: shiitake, tapioca-starch, xanthan-gum, white-miso, coconut-oil, molasses, yeast-extract, saffron,
  grand-marnier, kimchi, msg, ladyfingers, fish-sauce, green-olives, sodium-alginate, calcium-lactate-gluconate. New equipment: muffin-tin.

## Exact-amount check (2026-12-10)

Rule: when the original gives an exact amount, that amount is used. All 300 recipes were scanned; fixed:
- `zuppa-di-salmone-miso-e-porro`: cornstarch 12 g → 50 g.
- `pane-turco-sfogliato`: butter 40 g → 80 g as written ("ne bastano 40" kept as a note).
- `ravioli-cinesi-brasati-alla-carne`: salt 2 teaspoons → the list's 3 g in total, split between dough and filling.
- `finto-foie-gras-vegano`: 110 ml brandy stored as 110 g → 104.5 g.
- 19 lines taken straight from exact amounts were wrongly marked as estimates; flag removed.
Ranges ("600/700 g") keep their middle value and stay marked as estimates.
