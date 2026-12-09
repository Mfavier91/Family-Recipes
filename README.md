# Ricette di famiglia · Family recipes

Our family recipes, in Italian and English, as a small static website for GitHub Pages.
Amounts scale by servings, by one ingredient or by the size of your pan, and times can be
personalised with how fast you are at each task.

- **How a recipe file is written:** [docs/RECIPE_FORMAT.md](docs/RECIPE_FORMAT.md)
- **Standard weights for pieces and spoons:** [docs/conversions.md](docs/conversions.md)

## Adding or changing a recipe

1. Add or edit `recipes/<id>.json` following the [format](docs/RECIPE_FORMAT.md).
2. Run the checker: `python3 tools/build_index.py`
3. Preview: `python3 -m http.server 8765`, then open http://localhost:8765
4. Commit and push: the site updates by itself if the checker passes.
