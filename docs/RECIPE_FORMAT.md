# Recipe format

Every recipe is one JSON file in [`recipes/`](../recipes), named after its `id`:
`recipes/panini-al-latte.json`. The site reads these files directly; there is no database.

The easiest way to add or change a recipe is the editor on the site (see [EDITING.md](EDITING.md)).
When working on the files directly, run the checker after adding or changing a recipe. It lists every problem and must say `OK`:

```bash
python3 tools/build_index.py
```

The same check runs on GitHub at every push. If it fails, the site is not updated.

- [The idea in short](#the-idea-in-short)
- [A complete example](#a-complete-example)
- [Recipe fields](#recipe-fields)
- [Ingredient lines](#ingredient-lines)
- [Steps and times](#steps-and-times)
- [Source](#source)
- [Shared tables](#shared-tables)
- [Converting a recipe from the old documents](#converting-a-recipe-from-the-old-documents)

## The idea in short

- **Both languages everywhere.** Every text the reader sees is `{"it": "…", "en": "…"}`.
- **Grams first.** Every amount is stored in grams so it can be scaled. When the original gave no
  weight ("1 cipolla media"), the grams are an estimate (`"estimated": true`) and the original
  wording is kept in `"original"`.
- **Nothing is lost.** The original wording of amounts and times stays in the file, and `source.file`
  says which document the recipe came from.
- **Ingredients, tasks, equipment and tags are ids** pointing to the shared tables in [`data/`](../data),
  so names are translated once and search works in both languages.

## A complete example

```json
{
  "id": "panini-al-latte",
  "title": {"it": "Panini al latte", "en": "Milk rolls"},
  "description": {"it": "Panini morbidi…", "en": "Soft rolls…"},
  "tags": ["pane"],
  "servings": 30,
  "servings_unit": {"it": ["panino", "panini"], "en": ["roll", "rolls"]},
  "equipment": ["baking-tray", "cooling-rack"],
  "ingredients": [
    {"heading": {"it": "Lievitino", "en": "Starter"}},
    {"ingredient": "flour-00", "grams": 100},
    {"ingredient": "sugar", "grams": 1, "unit": "tsp", "estimated": true, "original": "1/4 cucchiaino di zucchero"},
    {"ingredient": "fresh-yeast", "grams": 12, "unit": "piece", "original": "12 g lievito di birra fresco (1/2 cubetto)"},
    {"heading": {"it": "Impasto finale", "en": "Final dough"}},
    {"ingredient": "milk", "grams": 300, "unit": "g", "note": {"it": "parzialmente scremato", "en": "semi-skimmed"}},
    {"ingredient": "salt", "to_taste": true, "original": "sale q.b."}
  ],
  "steps": [
    {
      "text": {"it": "Impasta…", "en": "Knead…"},
      "actions": [{"action": "knead-dough", "units": 1.2}],
      "passive_min": 20,
      "original_time": "lasciar riposare per circa 20 minuti"
    }
  ],
  "tips": [{"it": "Si può fare con la macchina del pane.", "en": "You can use a bread machine."}],
  "source": {"file": "PANE  Pizza Focaccia  Pan Brioches/pani piccoli/Panini al Latte.doc"},
  "reviewed": false
}
```

## Recipe fields

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Lowercase letters, digits and dashes; same as the file name. |
| `title` | yes | `{it, en}`. |
| `description` | no | One or two sentences, `{it, en}`. |
| `tags` | yes | List of ids from [`data/tags.json`](../data/tags.json) (may be empty). |
| `servings` | yes | How much the amounts make, as a number: 4 people, 30 rolls, 750 g of cream. |
| `servings_unit` | no | What `servings` counts, singular and plural: `{"it": ["panino", "panini"], "en": ["roll", "rolls"]}`. Default: porzione/serving. |
| `yield_g` | no | Total weight produced. **Required if another recipe uses this one as an ingredient with an amount** (a "serve with" line with `to_taste` doesn't need it). |
| `pan` | no | The pan the amounts are for, so readers can scale to their own pan: `{"equipment": "springform", "shape": "round", "d_cm": 24}` or `{"shape": "rect", "w_cm": 30, "l_cm": 40}`. |
| `equipment` | no | List of ids from [`data/equipment.json`](../data/equipment.json). |
| `ingredients` | yes | See [Ingredient lines](#ingredient-lines). |
| `steps` | yes | See [Steps and times](#steps-and-times). |
| `tips` | no | Notes, variations and warnings from the original, each `{it, en}`. |
| `photos` | no | `[{"src": "images/<id>/1.webp", "thumb": "images/<id>/1-thumb.webp", "alt": {it, en}}]`. |
| `source` | no | Where the recipe came from; see [Source](#source). |
| `reviewed` | yes | `false` until someone has checked the translation and the estimates; then `true`. |

## Ingredient lines

Each line is one of:

```json
{"ingredient": "onion", "grams": 120, "unit": "piece", "estimated": true, "original": "1 cipolla media"}
{"recipe": "crema-pasticcera", "grams": 1000, "original": "1 kg di crema pasticcera"}
{"ingredient": "salt", "to_taste": true, "original": "sale q.b."}
{"heading": {"it": "Per la bagna", "en": "For the syrup"}}
```

| Field | Meaning |
|---|---|
| `ingredient` | Id from [`data/ingredients.json`](../data/ingredients.json). |
| `recipe` | Id of another recipe used as an ingredient (sub-recipe). The page links to it, already scaled. With `to_taste` instead of `grams` it is a plain "serve with" link. |
| `grams` | Amount in grams. Required unless `to_taste`. Liquids too (water: 100 ml = 100 g; see the densities in [conversions](conversions.md)). |
| `to_taste` | `true` for "q.b.", "a piacere", "un po' di": no amount, not scaled. |
| `unit` | Which unit to use for the "≈" suggestion when the recipe is scaled: `piece`, `tbsp`, `tsp`, `ml` or `g` (no suggestion). Use the unit of the original wording: "2 cucchiai" → `tbsp`. The ingredient must have the matching weight in the table (`piece_g`, `tbsp_g`, `tsp_g`, `density`). |
| `original` | The amount exactly as written in the original, in Italian. Shown to the reader at the original size. |
| `estimated` | `true` when the grams were worked out from a non-weight amount using [conversions](conversions.md). The page shows them as `~120 g`. |
| `note` | Extra detail or alternatives, `{it, en}`: "o amido di mais", "fresche". |

**When the original gives an exact amount (in g, kg, ml, dl or l), always use that amount**, even if the method or
your own judgement suggests something else; explain doubts in `tips` instead. Volumes become grams through the
ingredient's `density` (110 ml brandy = 104.5 g). Only amounts worked out from non-weight wording are `estimated`.
When the original gives a range ("600/700 gr"), use the middle and mark it `estimated`.
When the same ingredient appears in two parts of the recipe (flour for the dough and for the béchamel),
use two lines under different headings.

## Steps and times

```json
{
  "text": {"it": "…", "en": "…"},
  "actions": [{"action": "chop-onion", "units": 2}],
  "active_min": 5,
  "passive_min": 40,
  "original_time": "cuocere per circa 40 minuti"
}
```

| Field | Meaning |
|---|---|
| `text` | The step, `{it, en}`. Short, imperative, in our own words (don't copy long passages from websites or books). |
| `actions` | Repetitive tasks whose time grows with the amount, using ids from [`data/actions.json`](../data/actions.json). `units` is for the original amount: 2 onions, 30 rolls. Readers can set their own speed for each task. |
| `active_min` | Other hands-on minutes (stirring, assembling) that don't fit an action. An estimate. |
| `passive_min` | Waiting minutes: rising, baking, resting, simmering. Taken from the original text when it gives one; otherwise estimated. Days are fine: 15 days = 21600. |
| `original_time` | The timing exactly as written in the original, in Italian. The page shows it labelled with the original amount ("for 30 rolls"), since times only hold for that amount. |

The page shows two totals: a **standard** one using the default task times, and one **with your
speeds** using the times each reader saved in Settings.

## Source

```json
"source": {
  "file": "PRIMI/…/AAA Gnocchi di ricotta ed erbe di campo_io spinaci.pdf",
  "url": "http://worldrecipes.expo2015.org/it/ricetta-gnocchi_di_ricotta_ed_erbe",
  "url_status": "dead",
  "checked": "2026-12-09",
  "credit": "Monicucci's, Expo 2015 World Recipes"
}
```

| Field | Meaning |
|---|---|
| `file` | Path of the original document (kept in Dropbox, not on the site). Optional: recipes written in the editor have no original document. Paths starting with `Cucina/` are Marco's own notes (`Dropbox/Cucina/…`); all others are inside the shared family folder "RICETTARIO CONDIVISO". |
| `url` | Web page the recipe came from, if any. |
| `url_status` | Required with `url`: `ok`, `redirect`, `dead`, `truncated` (the address was cut off in the printout), or `unchecked` (added in the editor, not checked yet). Dead and redirected links are shown as plain text, not as links. |
| `checked` | Required with `url` unless it is `unchecked`: date of the check, `YYYY-MM-DD`. Results so far are in [link-check.md](link-check.md). |
| `credit` | Who the recipe comes from: "Rossanina", "Zio Piero", a blog name. Shown on the page. Use first names only for private people. |

## Shared tables

Before adding a new ingredient, task, piece of equipment or tag, check whether it already exists.

| File | Entry |
|---|---|
| [`data/ingredients.json`](../data/ingredients.json) | `"onion": {"name": {it, en}, "piece_g": 120, "piece": {"it": ["cipolla", "cipolle"], "en": ["onion", "onions"]}, "tbsp_g": …, "tsp_g": …, "density": …}`. Everything except `name` is optional; add what the recipes need for suggestions. |
| [`data/actions.json`](../data/actions.json) | `"chop-onion": {"name": {it, en}, "unit": {"it": [one, many], "en": [one, many]}, "default_s": 120}` (seconds per unit). |
| [`data/equipment.json`](../data/equipment.json) | `"springform": {"name": {it, en}, "kind": "pan"}`; `kind` is `pan` or `tool`. |
| [`data/tags.json`](../data/tags.json) | `"dolce": {"it": "Dolci", "en": "Desserts"}`. |

Standard weights for pieces and spoons, with the sources they were checked against, are in
[conversions.md](conversions.md). Use them so the same "1 cucchiaio di farina" is always the same weight.

## Converting a recipe from the old documents

1. Copy every amount's original wording into `original`, and every timing into `original_time`.
2. Convert amounts to grams with [conversions.md](conversions.md); mark converted ones `estimated`.
3. Split ingredients into parts with `heading` lines when the original does (dough / filling / sauce).
4. Rewrite the method as short steps in Italian and translate to English. Keep the author's tips and
   warnings in `tips`. Don't copy long passages from websites word for word.
5. If the document contains a second recipe (e.g. the sponge inside a layer cake), make it its own
   file and use it as a `recipe` line. If it says "use a standard recipe" for something that exists
   in the collection, link that one.
6. Fill `source.file`; if there is a web link, check it and fill `url`, `url_status` and `checked`.
7. Leave `"reviewed": false` until it has been checked by someone in the family.
8. Run `python3 tools/build_index.py` and fix anything it reports.
