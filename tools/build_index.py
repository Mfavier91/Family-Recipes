#!/usr/bin/env python3
"""Validate the data tables and every recipe, then write recipes/index.json.

Usage:
    python3 tools/build_index.py          validate and write the index
    python3 tools/build_index.py --check  validate only

Exits with status 1 and lists every problem if anything is invalid,
so a broken recipe never reaches the published site.
Standard library only.
"""

import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
RECIPES = ROOT / "recipes"
INDEX = RECIPES / "index.json"

LANGS = ("it", "en")
SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")

RECIPE_KEYS = {"id", "title", "description", "tags", "servings", "servings_unit", "yield_g", "pan",
               "equipment", "ingredients", "steps", "tips", "photos", "source", "reviewed"}
RECIPE_REQUIRED = {"id", "title", "tags", "servings", "ingredients", "steps", "reviewed"}
INGREDIENT_KEYS = {"ingredient", "recipe", "grams", "to_taste", "unit", "original", "estimated", "note"}
STEP_KEYS = {"text", "actions", "active_min", "passive_min", "original_time"}
SOURCE_KEYS = {"file", "url", "url_status", "checked", "credit"}
URL_STATUSES = {"ok", "redirect", "dead", "truncated", "unchecked"}  # "unchecked": added in the editor
# Unit used for the "≈ …" suggestion, and the ingredient-table field it needs.
UNITS = {"piece": "piece_g", "tbsp": "tbsp_g", "tsp": "tsp_g", "ml": "density", "g": None}
PAN_KEYS = {"equipment", "shape", "d_cm", "w_cm", "l_cm"}
PHOTO_KEYS = {"src", "thumb", "alt"}


# ---------- helpers ----------

def is_num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def is_pos(v):
    return is_num(v) and v > 0


def is_nonneg(v):
    return is_num(v) and v >= 0


def is_text(v):
    """A bilingual text: {"it": "...", "en": "..."} with both non-empty."""
    return (isinstance(v, dict) and set(v) == set(LANGS)
            and all(isinstance(v[l], str) and v[l].strip() for l in LANGS))


def is_pair(v):
    """Singular/plural per language: {"it": [one, other], "en": [one, other]}."""
    return (isinstance(v, dict) and set(v) == set(LANGS)
            and all(isinstance(v[l], list) and len(v[l]) == 2
                    and all(isinstance(s, str) and s.strip() for s in v[l]) for l in LANGS))


def normalize(s):
    """Lowercase and strip accents; must match normalize() in js/search.js."""
    return "".join(c for c in unicodedata.normalize("NFD", s)
                   if not unicodedata.category(c).startswith("M")).lower()


def rel(path):
    return path.relative_to(ROOT).as_posix()


def load_json(path, errors):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as e:
        errors.append(f"{rel(path)}: cannot read: {e}")
        return None


def unknown_keys(obj, allowed, where, errors):
    for k in sorted(set(obj) - allowed):
        errors.append(f"{where}: unknown field '{k}'")


# ---------- data tables ----------

def check_tables(tables, errors):
    for name, table in tables.items():
        if not isinstance(table, dict):
            errors.append(f"data/{name}.json: must be an object keyed by id")
            tables[name] = {}
            continue
        for key in table:
            if not SLUG.match(key):
                errors.append(f"data/{name}.json: id '{key}' is not a lowercase slug")

    for key, d in tables["ingredients"].items():
        w = f"data/ingredients.json [{key}]"
        if not isinstance(d, dict) or not is_text(d.get("name")):
            errors.append(f"{w}: needs a bilingual 'name'")
            continue
        unknown_keys(d, {"name", "piece_g", "piece", "tbsp_g", "tsp_g", "density"}, w, errors)
        if "piece_g" in d or "piece" in d:
            if not is_pos(d.get("piece_g")) or not is_pair(d.get("piece")):
                errors.append(f"{w}: 'piece_g' (> 0) and 'piece' (singular/plural per language) go together")
        for k in ("density", "tbsp_g", "tsp_g"):
            if k in d and not is_pos(d[k]):
                errors.append(f"{w}: '{k}' must be > 0")

    for key, d in tables["actions"].items():
        w = f"data/actions.json [{key}]"
        if not isinstance(d, dict):
            errors.append(f"{w}: must be an object")
            continue
        unknown_keys(d, {"name", "unit", "default_s"}, w, errors)
        if not is_text(d.get("name")):
            errors.append(f"{w}: needs a bilingual 'name'")
        if not is_pair(d.get("unit")):
            errors.append(f"{w}: needs 'unit' with singular/plural per language")
        if not is_pos(d.get("default_s")):
            errors.append(f"{w}: 'default_s' must be > 0 seconds")

    for key, d in tables["equipment"].items():
        w = f"data/equipment.json [{key}]"
        if not isinstance(d, dict):
            errors.append(f"{w}: must be an object")
            continue
        unknown_keys(d, {"name", "kind"}, w, errors)
        if not is_text(d.get("name")):
            errors.append(f"{w}: needs a bilingual 'name'")
        if d.get("kind") not in ("tool", "pan"):
            errors.append(f"{w}: 'kind' must be 'tool' or 'pan'")

    for key, d in tables["tags"].items():
        if not is_text(d):
            errors.append(f"data/tags.json [{key}]: must be a bilingual label")


# ---------- recipes ----------

def check_pan(pan, w, tables, errors):
    if not isinstance(pan, dict):
        errors.append(f"{w}: 'pan' must be an object")
        return
    unknown_keys(pan, PAN_KEYS, f"{w} pan", errors)
    if "equipment" in pan and pan["equipment"] not in tables["equipment"]:
        errors.append(f"{w}: pan equipment '{pan['equipment']}' is not in data/equipment.json")
    if pan.get("shape") == "round":
        if not is_pos(pan.get("d_cm")):
            errors.append(f"{w}: a round pan needs 'd_cm' > 0")
    elif pan.get("shape") == "rect":
        if not (is_pos(pan.get("w_cm")) and is_pos(pan.get("l_cm"))):
            errors.append(f"{w}: a rectangular pan needs 'w_cm' and 'l_cm' > 0")
    else:
        errors.append(f"{w}: pan 'shape' must be 'round' or 'rect'")


def check_recipe(path, r, tables, errors):
    """Validate one recipe. Returns the ids of the sub-recipes it uses."""
    w = rel(path)
    if not isinstance(r, dict):
        errors.append(f"{w}: must be a JSON object")
        return []
    unknown_keys(r, RECIPE_KEYS, w, errors)
    for k in sorted(RECIPE_REQUIRED - set(r)):
        errors.append(f"{w}: missing required field '{k}'")

    if r.get("id") != path.stem:
        errors.append(f"{w}: 'id' must equal the file name ('{path.stem}')")
    if not SLUG.match(path.stem):
        errors.append(f"{w}: file name must be a lowercase slug like 'lasagna-al-forno'")
    if "title" in r and not is_text(r["title"]):
        errors.append(f"{w}: 'title' must have non-empty 'it' and 'en'")
    if "description" in r and not is_text(r["description"]):
        errors.append(f"{w}: 'description' must have non-empty 'it' and 'en'")
    if "servings" in r and not is_pos(r["servings"]):
        errors.append(f"{w}: 'servings' must be > 0")
    if "yield_g" in r and not is_pos(r["yield_g"]):
        errors.append(f"{w}: 'yield_g' must be > 0")
    if "reviewed" in r and not isinstance(r["reviewed"], bool):
        errors.append(f"{w}: 'reviewed' must be true or false")

    for tag in r.get("tags", []) if isinstance(r.get("tags"), list) else []:
        if tag not in tables["tags"]:
            errors.append(f"{w}: tag '{tag}' is not in data/tags.json")
    if "tags" in r and not isinstance(r["tags"], list):
        errors.append(f"{w}: 'tags' must be a list")

    equipment = r.get("equipment", [])
    if not isinstance(equipment, list):
        errors.append(f"{w}: 'equipment' must be a list")
        equipment = []
    for eq in equipment:
        if eq not in tables["equipment"]:
            errors.append(f"{w}: equipment '{eq}' is not in data/equipment.json")

    if "pan" in r:
        check_pan(r["pan"], w, tables, errors)

    subs = []
    ingredients = r.get("ingredients", [])
    if not isinstance(ingredients, list) or not any(isinstance(i, dict) and "heading" not in i for i in ingredients):
        errors.append(f"{w}: 'ingredients' must be a non-empty list")
        ingredients = []
    for i, ing in enumerate(ingredients, 1):
        wi = f"{w} ingredient {i}"
        if not isinstance(ing, dict):
            errors.append(f"{wi}: must be an object")
            continue
        if "heading" in ing:
            if set(ing) != {"heading"} or not is_text(ing["heading"]):
                errors.append(f"{wi}: a heading line has only 'heading' with non-empty 'it' and 'en'")
            continue
        unknown_keys(ing, INGREDIENT_KEYS, wi, errors)
        definition = None
        if ("ingredient" in ing) == ("recipe" in ing):
            errors.append(f"{wi}: needs exactly one of 'ingredient' or 'recipe'")
        elif "ingredient" in ing:
            definition = tables["ingredients"].get(ing["ingredient"])
            if definition is None:
                errors.append(f"{wi}: '{ing['ingredient']}' is not in data/ingredients.json")
        else:
            subs.append(ing["recipe"])
        if ing.get("to_taste") is True:
            if "grams" in ing or "unit" in ing:
                errors.append(f"{wi}: a 'to_taste' line has no 'grams' or 'unit'")
        elif "to_taste" in ing:
            errors.append(f"{wi}: 'to_taste' can only be true (leave it out otherwise)")
        elif not is_pos(ing.get("grams")):
            errors.append(f"{wi}: 'grams' must be > 0 (or set \"to_taste\": true)")
        if "unit" in ing:
            if ing["unit"] not in UNITS:
                errors.append(f"{wi}: 'unit' must be one of {', '.join(UNITS)}")
            elif "recipe" in ing and ing["unit"] != "g":
                errors.append(f"{wi}: a sub-recipe line can only use unit 'g'")
            elif definition is not None and UNITS[ing["unit"]] and UNITS[ing["unit"]] not in definition:
                errors.append(f"{wi}: unit '{ing['unit']}' needs '{UNITS[ing['unit']]}' "
                              f"on '{ing['ingredient']}' in data/ingredients.json")
        if "original" in ing and not (isinstance(ing["original"], str) and ing["original"].strip()):
            errors.append(f"{wi}: 'original' must be the non-empty original wording")
        if "estimated" in ing and not isinstance(ing["estimated"], bool):
            errors.append(f"{wi}: 'estimated' must be true or false")
        if "note" in ing and not is_text(ing["note"]):
            errors.append(f"{wi}: 'note' must have non-empty 'it' and 'en'")

    steps = r.get("steps", [])
    if not isinstance(steps, list) or not steps:
        errors.append(f"{w}: 'steps' must be a non-empty list")
        steps = []
    for i, step in enumerate(steps, 1):
        ws = f"{w} step {i}"
        if not isinstance(step, dict):
            errors.append(f"{ws}: must be an object")
            continue
        unknown_keys(step, STEP_KEYS, ws, errors)
        if not is_text(step.get("text")):
            errors.append(f"{ws}: 'text' must have non-empty 'it' and 'en'")
        for k in ("active_min", "passive_min"):
            if k in step and not is_nonneg(step[k]):
                errors.append(f"{ws}: '{k}' must be >= 0")
        if "original_time" in step and not (isinstance(step["original_time"], str) and step["original_time"].strip()):
            errors.append(f"{ws}: 'original_time' must be the non-empty original wording")
        actions = step.get("actions", [])
        if not isinstance(actions, list):
            errors.append(f"{ws}: 'actions' must be a list")
            actions = []
        for a in actions:
            if not isinstance(a, dict) or set(a) != {"action", "units"}:
                errors.append(f"{ws}: each action needs exactly 'action' and 'units'")
                continue
            if a["action"] not in tables["actions"]:
                errors.append(f"{ws}: action '{a['action']}' is not in data/actions.json")
            if not is_pos(a["units"]):
                errors.append(f"{ws}: action 'units' must be > 0")

    if "servings_unit" in r and not is_pair(r["servings_unit"]):
        errors.append(f"{w}: 'servings_unit' needs singular/plural per language")
    tips = r.get("tips", [])
    if not isinstance(tips, list) or not all(is_text(x) for x in tips):
        errors.append(f"{w}: 'tips' must be a list of texts with non-empty 'it' and 'en'")
    if "source" in r:
        src = r["source"]
        if not isinstance(src, dict) or not src:
            errors.append(f"{w}: 'source' must be an object with at least one field")
        elif "file" in src and not (isinstance(src["file"], str) and src["file"].strip()):
            errors.append(f"{w}: source 'file' must be the path of the original document")
        else:
            unknown_keys(src, SOURCE_KEYS, f"{w} source", errors)
            if "url" in src:
                if not (isinstance(src["url"], str) and src["url"].startswith(("http://", "https://"))):
                    errors.append(f"{w}: source 'url' must start with http:// or https://")
                if src.get("url_status") not in URL_STATUSES:
                    errors.append(f"{w}: source with a 'url' needs 'url_status': {', '.join(sorted(URL_STATUSES))}")
                if src.get("url_status") != "unchecked" and not (
                        isinstance(src.get("checked"), str) and re.match(r"^\d{4}-\d{2}-\d{2}$", src["checked"])):
                    errors.append(f"{w}: source with a checked 'url' needs 'checked' as YYYY-MM-DD")
            elif "url_status" in src or "checked" in src:
                errors.append(f"{w}: 'url_status' and 'checked' only go with a source 'url'")
            if "credit" in src and not (isinstance(src["credit"], str) and src["credit"].strip()):
                errors.append(f"{w}: source 'credit' must be a non-empty string")

    photos = r.get("photos", [])
    if not isinstance(photos, list):
        errors.append(f"{w}: 'photos' must be a list")
        photos = []
    for i, p in enumerate(photos, 1):
        wp = f"{w} photo {i}"
        if not isinstance(p, dict):
            errors.append(f"{wp}: must be an object with 'src' and 'alt'")
            continue
        unknown_keys(p, PHOTO_KEYS, wp, errors)
        if not is_text(p.get("alt")):
            errors.append(f"{wp}: 'alt' text must have non-empty 'it' and 'en'")
        for k in ("src", "thumb"):
            if k not in p:
                if k == "src":
                    errors.append(f"{wp}: missing 'src'")
                continue
            src = p[k]
            if not isinstance(src, str) or not src.startswith(f"images/{path.stem}/"):
                errors.append(f"{wp}: '{k}' must be a path under images/{path.stem}/")
            elif not (ROOT / src).is_file():
                errors.append(f"{wp}: file '{src}' does not exist")

    return subs


def find_cycle(graph):
    """Return one sub-recipe cycle as a list of ids, or None."""
    state = {}  # id -> "visiting" | "done"

    def visit(node, trail):
        state[node] = "visiting"
        for nxt in graph.get(node, []):
            if state.get(nxt) == "visiting":  # every "visiting" node is on the trail
                return trail[trail.index(nxt):] + [nxt]
            if nxt not in state:
                found = visit(nxt, trail + [nxt])
                if found:
                    return found
        state[node] = "done"
        return None

    for node in graph:
        if node not in state:
            found = visit(node, [node])
            if found:
                return found
    return None


def index_entry(r, tables, titles):
    words = []
    for field in ("title", "description"):
        if field in r:
            words += r[field].values()
    for tag in r["tags"]:
        words += tables["tags"][tag].values()
    for ing in r["ingredients"]:
        if "heading" in ing:
            continue
        if "ingredient" in ing:
            words += tables["ingredients"][ing["ingredient"]]["name"].values()
        else:
            words += titles[ing["recipe"]].values()
    for eq in r.get("equipment", []):
        words += tables["equipment"][eq]["name"].values()

    photo = None
    if r.get("photos"):
        first = r["photos"][0]
        photo = {"src": first.get("thumb", first["src"]), "alt": first["alt"]}

    return {
        "id": r["id"],
        "title": r["title"],
        "description": r.get("description"),
        "tags": r["tags"],
        "servings": r["servings"],
        "photo": photo,
        "reviewed": r["reviewed"],
        "search": normalize(" ".join(words)),
    }


def main(argv):
    check_only = "--check" in argv
    errors = []

    tables = {}
    for name in ("ingredients", "actions", "equipment", "tags"):
        tables[name] = load_json(DATA / f"{name}.json", errors) or {}
    check_tables(tables, errors)

    recipes = {}   # id -> recipe, valid ones only
    known = set()  # ids of every recipe file, valid or not
    graph = {}     # id -> sub-recipe ids
    for path in sorted(RECIPES.glob("*.json")):
        if path == INDEX:
            continue
        known.add(path.stem)
        r = load_json(path, errors)
        if r is None:
            continue
        n_before = len(errors)
        graph[path.stem] = check_recipe(path, r, tables, errors)
        if len(errors) == n_before:
            recipes[path.stem] = r

    for rid, subs in graph.items():
        for sub in subs:
            if sub not in known:
                errors.append(f"recipes/{rid}.json: sub-recipe '{sub}' does not exist")
            elif sub in recipes and "yield_g" not in recipes[sub] and any(
                    i.get("recipe") == sub and "grams" in i for i in recipes.get(rid, {}).get("ingredients", [])):
                # only lines with an amount need the sub-recipe's total weight, to scale the link
                errors.append(f"recipes/{sub}.json: used with an amount by '{rid}', so it needs 'yield_g'")
    cycle = find_cycle(graph)
    if cycle:
        errors.append("sub-recipe cycle: " + " -> ".join(cycle))

    if errors:
        print(f"{len(errors)} problem(s) found:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1

    titles = {rid: r["title"] for rid, r in recipes.items()}
    index = [index_entry(r, tables, titles) for r in recipes.values()]
    index.sort(key=lambda e: normalize(e["title"]["it"]))

    if check_only:
        print(f"OK: {len(index)} recipe(s) valid.")
        return 0
    INDEX.write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")) + "\n",
                     encoding="utf-8")
    print(f"OK: {len(index)} recipe(s) valid, wrote {rel(INDEX)}.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
