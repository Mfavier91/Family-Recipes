#!/usr/bin/env python3
"""Write the data tables and recipes in the one canonical layout.

Usage:
    python3 tools/format_data.py            reformat data/*.json and recipes/*.json in place
    python3 tools/format_data.py --check    only report files that are not in canonical layout

The editor (js/page-editor.js, formatTable) produces exactly this layout, so a proposal made in the
browser only changes the lines it really changes. Canonical layout:
- data tables: keys sorted, 2-space indent, short [one, other] lists and {"it", "en"} pairs on one line;
  tags.json: one tag per line;
- recipes: 2-space indent, keys in the order written;
- numbers: whole numbers without ".0" (as JavaScript writes them).
Standard library only.
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def whole_numbers(x):
    if isinstance(x, float) and x.is_integer():
        return int(x)
    if isinstance(x, dict):
        return {k: whole_numbers(v) for k, v in x.items()}
    if isinstance(x, list):
        return [whole_numbers(v) for v in x]
    return x


def format_table(table):
    """Must match formatTable() in js/page-editor.js."""
    text = json.dumps(dict(sorted(whole_numbers(table).items())), indent=2, ensure_ascii=False)
    text = re.sub(r'\[\s+("[^"\n]*"),\s+("[^"\n]*")\s+\]', r'[\1, \2]', text)
    text = re.sub(r'\{\s+"it": ("[^"\n]*"),\s+"en": ("[^"\n]*")\s+\}', r'{"it": \1, "en": \2}', text)
    text = re.sub(r'\{\s+"it": (\[[^\]\n]*\]),\s+"en": (\[[^\]\n]*\])\s+\}', r'{"it": \1, "en": \2}', text)
    return text + "\n"


def format_tags(tags):
    lines = [f'  "{k}": {{"it": {json.dumps(v["it"], ensure_ascii=False)}, "en": {json.dumps(v["en"], ensure_ascii=False)}}}'
             for k, v in tags.items()]
    return "{\n" + ",\n".join(lines) + "\n}\n"


def format_recipe(recipe):
    """Must match JSON.stringify(recipe, null, 2) + '\\n' in the editor."""
    return json.dumps(whole_numbers(recipe), indent=2, ensure_ascii=False) + "\n"


def main(argv):
    check = "--check" in argv
    targets = []
    for path in sorted((ROOT / "data").glob("*.json")):
        fmt = format_tags if path.name == "tags.json" else format_table
        targets.append((path, fmt))
    for path in sorted((ROOT / "recipes").glob("*.json")):
        if path.name != "index.json":
            targets.append((path, format_recipe))

    changed = []
    for path, fmt in targets:
        old = path.read_text(encoding="utf-8")
        new = fmt(json.loads(old))
        if new != old:
            changed.append(path.relative_to(ROOT).as_posix())
            if not check:
                path.write_text(new, encoding="utf-8")

    verb = "not canonical" if check else "reformatted"
    print(f"{len(changed)} file(s) {verb}" + (":\n  " + "\n  ".join(changed) if changed else "."))
    return 1 if check and changed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
