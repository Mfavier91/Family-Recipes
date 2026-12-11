# Family Recipe Website

A website with Marco's family recipes, shared with the family and hosted on **GitHub Pages**.
Served as static HTML, CSS and vanilla JavaScript (no frameworks, no npm, no server).

Status: **live** at https://mfavier91.github.io/Family-Recipes/ (repo Mfavier91/Family-Recipes), 300 recipes,
with an in-site editor for proposals (see "Proposing and editing"). This file records the decisions and
the open questions; update it whenever a decision changes.

## Commands

```bash
python3 tools/build_index.py           # validate everything + write recipes/index.json
python3 tools/build_index.py --check   # validate only
python3 tools/format_data.py           # rewrite data/ and recipes/ in the canonical layout (the editor's)
python3 -m http.server 8765            # preview at http://localhost:8765 (also "site" in .claude/launch.json)
```

Run the build script after any change to `recipes/` or `data/`, then reload the page.

## Hard constraints

- The site that is served is only HTML, CSS, JS, JSON and images. No backend and no database.
- No JS frameworks or npm dependencies. Use plain ES modules (`<script type="module">`).
- Node is not installed on Marco's machine; `python3` is. Tooling scripts are written in Python
  (standard library only).
- `fetch()` does not work from `file://`. Preview locally with `python3 -m http.server` in the repo root.
- GitHub Pages has no URL rewriting, so routing uses query strings (`recipe.html?id=lasagna`).

## Audience and use

- Family members on both phones and computers: responsive layout, equally good on both.
- **Unlisted, not secret.** The site is public but hidden from search engines:
  `<meta name="robots" content="noindex, nofollow">` on every page plus a `robots.txt` that disallows everything.
  Don't put personal information (full names, addresses, phone numbers) on the site.
- Visual style: **clean & minimal** (white, plenty of space, modern sans-serif, system fonts preferred).
- Planned size: **100+ recipes**, so search and filters must stay fast with that many.

## Languages

- Bilingual **Italian / English**, with a toggle on every page. The chosen language is saved in settings.
- Every user-visible recipe text field holds both languages: `{"it": "...", "en": "..."}`.
- UI strings live in one file (e.g. `js/i18n.js` or `data/ui-strings.json`), never hard-coded in HTML/JS.
- Recipes come from Marco's digital notes. **Claude writes both language versions when importing a
  recipe, and Marco reviews them.** Mark machine-translated text as unreviewed until Marco confirms it
  (e.g. `"reviewed": false` in the recipe metadata).

## Features (decided)

### Recipe content
Every recipe has:
- title, short description, tags/categories (course, season, holiday, vegetarian…)
- servings (base amount the quantities refer to)
- ingredients in **grams** (or ml for liquids) as the primary unit
- **equipment** needed (pasta machine, 24 cm springform…), referencing a shared equipment list
- steps
- time estimate (see time model below)
- photos (optional)
- **references to other recipes** (sub-recipes such as ragù inside lasagna)

### Quantities and scaling
- Show the **exact weight** first, then a **rounded human suggestion** as a hint,
  e.g. `165 g (≈ 3 eggs)` or `310 g (≈ 2 onions)`.
- Suggestions use pieces, spoons, pinches and so on, **never US cups or imperial units**.
- Per-piece weights come from a shared ingredient table (`data/ingredients.json`).
- Scaling can be based on:
  1. **number of servings**
  2. **amount of one ingredient** ("I have 700 g of flour": scale everything to that)
  3. **pan/mould size**: scale by base area (round: πr², rectangular: w×l) from the recipe's pan to the
     user's pan. Users can pick from the pans they saved in settings.
- **Sub-recipe links carry the amount.** If lasagna lists `600 g ragù`, the link opens the ragù recipe
  already scaled to a 600 g yield (`recipe.html?id=ragu&yield=600`). A recipe that can be used as a
  sub-recipe therefore needs a declared total yield in grams.

### Time model: actions × personal speed
- Times are **not** linear in quantity. The model:
  - A shared list of **basic actions** (`data/actions.json`): chop an onion, peel a potato, knead
    dough, etc. Each has a default duration per unit and IT/EN names.
  - A recipe step's **active time** = `active_min` (fixed hands-on time not covered by an action) +
    Σ (number of units × the user's personal time for that action), where the number of units
    scales with the recipe (2 onions → 4 onions).
  - **Passive time** (baking, resting, rising, simmering) is set per step and mostly stays fixed when
    scaling. The exact rule for passive time that does depend on quantity (a bigger roast cooks longer)
    is **still open**: keep the JSON flexible enough to add a rule later.
  - Each user can override the default action durations in settings ("I chop an onion in 90 s").
- Show total time, split into active and passive.

### Finding recipes
- Text search (title, ingredients, tags; both languages; accent-insensitive: "ragu" matches "ragù").
- Filter by tags.

### In the kitchen
- **Keep the screen awake** on the recipe page (Screen Wake Lock API, with a toggle; degrade
  gracefully where unsupported).

### Personal settings (per browser, `localStorage`)
- Personal **action speeds**
- **Equipment and pans** owned (for pan scaling and equipment hints)
- **Language**
- **Export/import** of settings as a JSON file (and/or a copyable code) to move them between devices.
  There is no real sync between devices.
- Store everything under one versioned key (e.g. `recipes.settings.v1`) so the format can change later.

### Proposing and editing (decided 2026-12-11)
- Marco **and family** can propose new recipes and changes through the **full editor** on the site
  (`editor.html`: every field of the format, both languages, new ingredients/equipment).
- "Send" opens a **GitHub pull request** from the browser (one commit on a `proposta/…` branch) using
  the editor's personal token, stored only in that browser (`recipes.github.v1`, not in the settings
  export). Nothing goes live until Marco merges; the workflow validates every pull request.
- Family members need a GitHub account, collaborator access and a *classic* token with `public_repo`.
  Guide for family and Marco: [docs/EDITING.md](docs/EDITING.md).
- When Marco asks to "complete" a proposal: check out its branch, translate/convert per the format
  rules, run the validator, push to the same branch.
- The editor writes recipes with `JSON.stringify(r, null, 2)` and tables with `formatTable()`; both match
  `tools/format_data.py`. Keep the three in step, and run `format_data.py` after hand edits.
- Not in the editor yet: photos, deleting recipes, new tags/actions.

### Not wanted (for now)
- Family stories/origin text, printable layout, tick-off checklists, built-in timers,
  "what can I make with…" search, US/imperial units.

## Data

- **The recipe format is specified in [docs/RECIPE_FORMAT.md](docs/RECIPE_FORMAT.md)** (the
  GitHub-facing reference). Keep it in sync with `tools/build_index.py` whenever a field changes.
- One JSON file per recipe in `recipes/`; shared tables (ingredients, actions, equipment, tags) in `data/`,
  referenced by id. `recipes/index.json` is generated and gitignored.
- Standard weights for pieces/spoons, cross-checked online: [docs/conversions.md](docs/conversions.md).
  Always use these so the same wording always gives the same grams.
- The validator rejects unknown fields, so a typo in a field name fails loudly.

## Converting the family recipe collection

- Originals: `~/Dropbox/mom/RICETTARIO CONDIVISO-20261209T125722Z-1-001/RICETTARIO CONDIVISO`
  (278 files: .doc, .docx, .odt, .pdf, one .jpeg, one .html, two spreadsheets). Never modify them.
  `source.file` in each recipe is the path relative to that folder.
- To get plain text: `soffice --headless --convert-to "txt:Text (encoded):UTF8"` for Word/ODT files and
  `pdftotext -layout` for PDFs, into the scratchpad (not the repo).
- Marco's decisions (2026-12-09): convert **all** recipes; the "AAA" filename prefix means nothing.
  Estimate grams for non-weight amounts but **keep the original wording** (`original`), and keep the
  original timing with the amount it refers to (`original_time`). Show standard and personal times
  separately. Web links: check whether they still work ([docs/link-check.md](docs/link-check.md)).
- Rewrite methods in our own words (many documents are copied from websites); keep tips in `tips`.
  Documents that contain two recipes become two files linked as sub-recipe.
- "La mamma" in tips refers to Marco's mother, whose collection this is.
- Status (2026-12-09): **conversion complete** — 300 recipes in total; 284 (10 pilot + 274 converted by 10 parallel
  subagents, one per folder group, then merged). All `reviewed: false`. What each group estimated or
  guessed is in [docs/review-notes.md](docs/review-notes.md). Duplicate ingredient ids were folded
  together during the merge: keep one id per ingredient and search `data/ingredients.json` before adding.
- Not converted: the sous-vide guide, the focaccia calculator spreadsheet (its amounts were used for the
  pizza/focaccia recipes), an empty file, and one identical duplicate (Eggless Ladi Pav in `cucina indiana/`).
- Three `source.file` paths still contain friends' surnames (they are the exact original file names).
- Second source (2026-12-10): `~/Dropbox/Cucina/ricette da codificare` — 18 short .txt notes by Marco (several in
  English, mostly ingredients only). Converted into 16 recipes (`source.file` starts with `Cucina/`); where a note had
  no method the standard one was written and a tip says so. `gnocchi.txt` + `gnocchi_eng.txt` → one recipe;
  "zuppa che non piace alla patti" skipped (only a paste list, Marco's choice); risotto zafferano read as for
  160 g rice / 2 people (Marco's choice).

## Build and deploy

- `tools/build_index.py` (Python standard library only) validates the tables and every recipe
  (both languages present, all referenced ids exist, photo files exist, sub-recipes have
  `yield_g`, no cycles) and writes `recipes/index.json`. It exits with status 1 and lists every problem.
- `.github/workflows/pages.yml` runs it on every push to `main`, copies the site files into `_site/`
  and deploys to GitHub Pages. Pull requests are validated but not deployed. In the repo settings,
  Pages → Source must be **GitHub Actions**. A failing validation stops the deploy.
- **When adding a new top-level file or folder that the site needs, add it to the `cp` line in the workflow.**
- Repo `Mfavier91/Family-Recipes` (public). `gh` CLI is not installed; Marco's token is cached in git's
  credential helper, so `git push` works from Claude's shell.

## Photos

- Stored in the repo under `images/<recipe-id>/`.
- Before adding, Claude resizes to max ~1600 px on the long side and compresses (WebP, or JPEG
  fallback), plus a small thumbnail (`thumb`) for cards. Never commit original camera files.
- Every image gets alt text in both languages.

## Layout

```
index.html, recipe.html, settings.html, editor.html   page shells; content is built by JS
css/style.css                            all styles (light + dark via prefers-color-scheme)
js/dom.js        h() element builder (text only, never innerHTML) + positive() number parsing
js/i18n.js       ALL interface strings (it + en), t() / tr() / plural() / formatNumber()
js/settings.js   localStorage settings (key recipes.settings.v1), sanitize, export code
js/data.js       cached fetch of data tables, index and recipes
js/search.js     normalize() (must match the Python one) + filtering
js/scaling.js    pan area, gram formatting, ≈ piece / ml suggestions
js/timing.js     active/passive time model, duration formatting
js/layout.js     header, navigation, language toggle; initPage()
js/github.js     token storage + branch/commit/pull request through the GitHub API
js/page-*.js     one module per page (page-editor.js = the recipe editor)
data/            shared tables
recipes/         one JSON per recipe (+ generated index.json)
images/<id>/     resized photos
tools/build_index.py   validator + index
tools/format_data.py   canonical layout for data/ and recipes/
.github/workflows/pages.yml
robots.txt       disallow all (site is unlisted)
```

Recipe page URL parameters: `servings=8`, or `ing=<0-based index>&amount=<g>`, or
`pan=<id of a pan saved in settings>`, or `yield=<g>`. Only one mode at a time.

## Working conventions

- Code and code comments in English; content in IT and EN.
- Every interface string goes in `js/i18n.js` in both languages.
- Keep the JS small and readable; no build step for JS/CSS.
- Accessibility: semantic HTML, keyboard navigable, sufficient contrast, `lang` attribute follows the toggle.
- When importing a recipe from Marco's notes: convert to grams, map ingredients/actions/equipment to
  shared ids (adding new ones to the tables), write both languages, set `"reviewed": false`, run the
  validator, and list anything ambiguous for Marco instead of guessing.

## Open questions

- Passive-time rule for quantity-dependent cooking (roasts, large pots of sauce): fixed, a formula, or a table.
- Rounding rules for suggestions: currently pieces and spoons round to the nearest ½ (minimum ½) and ml to 1/5/10 ml.
  When to show a pinch or spoon instead of grams is undecided.
- Whether pan scaling should also take height/volume into account, not only base area.
- Exact tag vocabulary (`data/tags.json` has a starter set).
- Photos from the editor (resize in the browser with a canvas, commit as a blob).
