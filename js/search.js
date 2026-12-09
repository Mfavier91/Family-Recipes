// Accent- and case-insensitive search over the index's precomputed `search` text.

// Must match normalize() in tools/build_index.py.
export function normalize(s) {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

// Every word of the query must appear somewhere in the entry; every selected tag must be on it.
export function filterRecipes(index, query, tags) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return index.filter((entry) =>
    [...tags].every((tag) => entry.tags.includes(tag)) &&
    words.every((w) => entry.search.includes(w)));
}
