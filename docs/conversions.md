# Standard conversions

Used when a recipe gives an amount without a weight ("1 cipolla media", "2 cucchiai di farina").
The recipe line then gets `"estimated": true` and keeps the wording in `"original"`, so it can be
checked later. Values were cross-checked online in December 2026; sources disagree, so the value
used is a middle one. **Unverified** means no source gave a number and the value is a common
kitchen convention: weigh one at home if it matters.

When a document says e.g. "1 cipolla grande", scale from the medium value (grande ≈ ×1.5, piccola ≈ ×0.6)
and say so in the line's `original`. Eggs are the exception: use the large/small weights below.
Many more piece weights (chicken legs, peppers, cloves…) were added to `data/ingredients.json` during the
conversion; those without a source are listed in [review-notes.md](review-notes.md).

## Spoons

Italian recipes usually mean a level-ish household spoon, not a measuring spoon.

| Ingredient | 1 cucchiaio (tbsp) | 1 cucchiaino (tsp) | Sources say |
|---|---|---|---|
| Flour, starch, cornflour | 12 g | 4 g | tbsp 12–20 g, tsp 3–5 g |
| Sugar | 12 g | 4 g | tbsp 10–15 g, tsp ≈ 5 g |
| Icing sugar | 8 g | 3 g | tsp ≈ 2.8 g |
| Fine salt | 15 g | 5 g | tbsp 13–20 g, tsp 5–7 g |
| Oil | 10 g | 4 g | tbsp ≈ 10 ml / 9–10 g |
| Water, milk, wine, juice, liquid cream | 15 g | 5 g | 15 ml / 5 ml |
| Honey | 20 g | 7 g | unverified (honey is ~1.4 g/ml) |
| Tomato paste, curry paste | 15 g | 5 g | unverified |
| Baking powder, bicarbonate | 10 g | 4 g | unverified |
| Ground spices | 6 g | 2 g | unverified |
| Cocoa powder | 6 g | 2 g | unverified |
| Breadcrumbs | 8 g | 3 g | unverified |
| Grated cheese | 6 g | 2 g | unverified |

## Pieces

| Item | Weight | Sources say |
|---|---|---|
| Egg, medium, without shell | 55 g | 50–63 g |
| Egg, large / small, without shell | 62 g / 42 g | EU sizes L and S (eggs don't follow the ×1.5 / ×0.6 rule) |
| Egg yolk | 18 g | unverified (17–20 g) |
| Egg white | 35 g | unverified |
| Onion, medium | 120 g | 50–150 g (wide range) |
| Carrot, medium | 75 g | ≈ 75 g |
| Potato, medium, peeled | 150 g | 120 g peeled – 200 g whole |
| Garlic clove | 4 g | 2–4 g |
| Spring onion (cipollotto) | 30 g | unverified |
| Shallot | 30 g | unverified |
| Fresh ginger, 1 cm piece | 3 g | 7–15 g per inch (2.5 cm) |
| Lemon juice, 1 lemon | 35 g | 30–60 ml, medium 30–40 ml |
| Fresh bay leaf | 0.3 g | unverified |
| Celery stalk | 40 g | unverified |
| Apple or pear, medium | 180 g | unverified |
| Orange juice, 1 orange | 80 g | unverified |
| Grated zest of 1 lemon / 1 orange | 3 g / 5 g | unverified |

## Packets and household measures

| Item | Weight | Sources say |
|---|---|---|
| Noce di burro (knob of butter) | 15 g | 5–20 g, most often 15–20 g |
| Pizzico (pinch) of salt/spice | 0.5 g | unverified (0.5–1 g) |
| Fresh yeast cube (cubetto) | 25 g | 25 g = 7 g dried yeast |
| Dried yeast sachet | 7 g | 7 g |
| Baking powder sachet (bustina lievito per dolci) | 16 g | 16 g (check the packet) |
| Vanillin sachet | 0.5 g | 0.5–0.6 g |
| Bicchierino (liqueur glass) | 50 ml | ≈ 50 ml |
| Bicchiere (glass) | 200 ml | unverified convention |
| Tazzina da caffè (espresso cup) | 30–50 ml | unverified; recipes so far used 30 ml (coffee) and 50 ml (honey, milk) |
| Bottle of wine | 750 ml | standard |
| dl | 100 ml | definition |

## Densities (g per ml), for "ml" suggestions

Water 1.00 · milk 1.03 · cream 1.00 · wine 0.99 · oil 0.91 · 95% alcohol 0.81 · honey 1.40 ·
passata 1.03 · lemon juice 1.03 · broth 1.00.

## Sources consulted

- giallozafferano.it blogs: "un cucchiaio quanti gr sono", "come pesare senza bilancia", "le diverse unità di misura"
- dica33.it, "peso del cucchiaio degli alimenti" and "pesare gli alimenti senza bilancia"
- my-personaltrainer.it, "peso uovo" and "peso alimenti"
- qualcherisposta.it (spicchio d'aglio, bustina di lievito, succo di limone)
- cooksinfo.com, "noce di burro"; altroconsumo.it, buying guide for butter
- ilfattoalimentare.it on baking powder sachets; casinetto.com (Paneangeli vanillina 0.5 g)
- chinesecookingdemystified.substack.com and missvickie.com on inches of ginger
