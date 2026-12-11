// editor.html?id=…  Full recipe editor: change an existing recipe, or write a new one (no id),
// then send it as a GitHub pull request (js/github.js) or download it.
//
// The form edits a "draft": the recipe with every number kept as the text typed, so half-typed
// values never get lost. toRecipe() turns a draft into the recipe format of docs/RECIPE_FORMAT.md.
// Drafts are saved in localStorage as you type. New ingredients and equipment typed in the form go
// into `added` and are written into the shared tables in the same proposal.

import { h } from './dom.js';
import { t, tr } from './i18n.js';
import { initPage } from './layout.js';
import { loadIndex, loadRecipe, loadTables, PREVIEW_KEY } from './data.js';
import { normalize } from './search.js';
import { getToken, openPullRequest, readFile } from './github.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const editId = params.get('id');
const DRAFTS_KEY = 'recipes.drafts.v1';
const draftKey = editId ?? '__new__';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

let tables = null;
let index = [];
let loaded = null;      // the recipe as it is on the site (when editing)
let error = null;
let draft = null;
let added = null;       // {ingredients: {id: raw}, equipment: {id: raw}}
let restoredAt = null;
let baseline = '';
let eqFilter = '';
let sending = false;
let sentUrl = null;
let sendError = null;
let checkBox;
let sendBox;
let eqBox;

// ---------- small helpers ----------

const pair = () => ({ it: '', en: '' });
const copyPair = (o) => ({ it: o?.it ?? '', en: o?.en ?? '' });
const str = (n) => (n == null ? '' : String(n));
const hasText = (o) => Boolean(o.it.trim() || o.en.trim());
const cleanPair = (o) => ({ it: o.it.trim(), en: o.en.trim() });
const toNumber = (v) => Number(String(v).trim().replace(',', '.'));
const positive = (v) => { const n = toNumber(v); return String(v).trim() && Number.isFinite(n) && n > 0 ? n : null; };
const nonNegative = (v) => { const n = toNumber(v); return String(v).trim() && Number.isFinite(n) && n >= 0 ? n : null; };

export function slugify(s) {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

// Shared tables in the canonical layout of tools/format_data.py (keep the two in step).
export function formatTable(table) {
  const sorted = Object.fromEntries(Object.keys(table).sort().map((k) => [k, table[k]]));
  return JSON.stringify(sorted, null, 2)
    .replace(/\[\s+("[^"\n]*"),\s+("[^"\n]*")\s+\]/g, '[$1, $2]')
    .replace(/\{\s+"it": ("[^"\n]*"),\s+"en": ("[^"\n]*")\s+\}/g, '{"it": $1, "en": $2}')
    .replace(/\{\s+"it": (\[[^\]\n]*\]),\s+"en": (\[[^\]\n]*\])\s+\}/g, '{"it": $1, "en": $2}') + '\n';
}

// ---------- draft <-> recipe ----------

const blankLine = (kind = 'ingredient') => ({
  kind, ingredient: '', recipe: '', heading: pair(), grams: '', to_taste: false, unit: '',
  original: '', estimated: false, note: pair(),
});
const blankStep = () => ({ text: pair(), actions: [], active_min: '', passive_min: '', original_time: '' });

function blankDraft() {
  return {
    id: '', idTouched: false, title: pair(), description: pair(), tags: [],
    servings: '4', unit: { it1: '', it2: '', en1: '', en2: '' }, yield_g: '',
    pan: { shape: '', d: '', w: '', l: '', equipment: '' }, equipment: [],
    ingredients: [blankLine()], steps: [blankStep()], tips: [], photos: [],
    source: { file: '', url: '', credit: '', origUrl: '', origStatus: '', origChecked: '' }, reviewed: false, message: '',
  };
}

function fromLine(i) {
  if (i.heading) return { ...blankLine('heading'), heading: copyPair(i.heading) };
  return {
    ...blankLine(i.recipe ? 'recipe' : 'ingredient'),
    ingredient: i.ingredient ?? '', recipe: i.recipe ?? '', grams: str(i.grams), to_taste: Boolean(i.to_taste),
    unit: i.unit ?? '', original: i.original ?? '', estimated: Boolean(i.estimated), note: copyPair(i.note),
  };
}

export function fromRecipe(r) {
  const u = r.servings_unit;
  return {
    id: r.id, idTouched: true, title: copyPair(r.title), description: copyPair(r.description), tags: [...r.tags],
    servings: str(r.servings),
    unit: { it1: u?.it[0] ?? '', it2: u?.it[1] ?? '', en1: u?.en[0] ?? '', en2: u?.en[1] ?? '' },
    yield_g: str(r.yield_g),
    pan: { shape: r.pan?.shape ?? '', d: str(r.pan?.d_cm), w: str(r.pan?.w_cm), l: str(r.pan?.l_cm), equipment: r.pan?.equipment ?? '' },
    equipment: [...(r.equipment ?? [])],
    ingredients: r.ingredients.map(fromLine),
    steps: r.steps.map((s) => ({
      text: copyPair(s.text),
      actions: (s.actions ?? []).map((a) => ({ action: a.action, units: str(a.units) })),
      active_min: str(s.active_min), passive_min: str(s.passive_min), original_time: s.original_time ?? '',
    })),
    tips: (r.tips ?? []).map(copyPair),
    photos: r.photos ?? [],
    source: {
      file: r.source?.file ?? '', url: r.source?.url ?? '', credit: r.source?.credit ?? '',
      origUrl: r.source?.url ?? '', origStatus: r.source?.url_status ?? '', origChecked: r.source?.checked ?? '',
    },
    reviewed: Boolean(r.reviewed), message: '',
  };
}

function toLine(l) {
  if (l.kind === 'heading') return { heading: cleanPair(l.heading) };
  const o = l.kind === 'recipe' ? { recipe: l.recipe } : { ingredient: l.ingredient };
  if (l.to_taste) o.to_taste = true;
  else {
    o.grams = positive(l.grams);
    if (l.unit && l.kind === 'ingredient') o.unit = l.unit;
    if (l.estimated) o.estimated = true;
  }
  if (l.original.trim()) o.original = l.original.trim();
  if (hasText(l.note)) o.note = cleanPair(l.note);
  return o;
}

function toStep(s) {
  const o = { text: cleanPair(s.text) };
  const actions = s.actions.filter((a) => a.action).map((a) => ({ action: a.action, units: positive(a.units) }));
  if (actions.length) o.actions = actions;
  const active = nonNegative(s.active_min);
  const passive = nonNegative(s.passive_min);
  if (active) o.active_min = active;
  if (passive) o.passive_min = passive;
  if (s.original_time.trim()) o.original_time = s.original_time.trim();
  return o;
}

export function toRecipe(d) {
  const r = { id: d.id, title: cleanPair(d.title) };
  if (hasText(d.description)) r.description = cleanPair(d.description);
  r.tags = [...d.tags];
  r.servings = positive(d.servings);
  const u = d.unit;
  if (u.it1.trim() || u.en1.trim()) {
    r.servings_unit = {
      it: [u.it1.trim(), (u.it2 || u.it1).trim()],
      en: [u.en1.trim(), (u.en2 || u.en1).trim()],
    };
  }
  if (positive(d.yield_g)) r.yield_g = positive(d.yield_g);
  if (d.pan.shape) {
    r.pan = {};
    if (d.pan.equipment) r.pan.equipment = d.pan.equipment;
    r.pan.shape = d.pan.shape;
    if (d.pan.shape === 'round') r.pan.d_cm = positive(d.pan.d);
    else { r.pan.w_cm = positive(d.pan.w); r.pan.l_cm = positive(d.pan.l); }
  }
  if (d.equipment.length) r.equipment = [...d.equipment];
  r.ingredients = d.ingredients.map(toLine);
  r.steps = d.steps.map(toStep);
  const tips = d.tips.filter(hasText).map(cleanPair);
  if (tips.length) r.tips = tips;
  if (d.photos.length) r.photos = d.photos;
  const src = {};
  if (d.source.file) src.file = d.source.file;
  const url = d.source.url.trim();
  if (url) {
    src.url = url;
    // A link that was already there keeps its check; a new or changed one is "unchecked".
    const same = url === d.source.origUrl && d.source.origStatus;
    src.url_status = same ? d.source.origStatus : 'unchecked';
    if (same && d.source.origChecked) src.checked = d.source.origChecked;
  }
  if (d.source.credit.trim()) src.credit = d.source.credit.trim();
  if (Object.keys(src).length) r.source = src;
  r.reviewed = d.reviewed;
  return r;
}

// New table entries, from the raw form fields.
function toIngredientEntry(raw) {
  const e = { name: { it: raw.it.trim(), en: raw.en.trim() } };
  if (positive(raw.piece_g) && raw.it1.trim()) {
    e.piece_g = positive(raw.piece_g);
    e.piece = { it: [raw.it1.trim(), (raw.it2 || raw.it1).trim()], en: [raw.en1.trim(), (raw.en2 || raw.en1).trim()] };
  }
  if (positive(raw.tbsp_g)) e.tbsp_g = positive(raw.tbsp_g);
  if (positive(raw.tsp_g)) e.tsp_g = positive(raw.tsp_g);
  if (positive(raw.density)) e.density = positive(raw.density);
  return e;
}
const toEquipmentEntry = (raw) => ({ name: { it: raw.it.trim(), en: raw.en.trim() }, kind: raw.kind });

const ingredientDef = (id) => tables.ingredients[id]
  ?? (added.ingredients[id] ? toIngredientEntry(added.ingredients[id]) : null);
const equipmentDef = (id) => tables.equipment[id]
  ?? (added.equipment[id] ? toEquipmentEntry(added.equipment[id]) : null);
const ingredientLabel = (id) => {
  const d = ingredientDef(id);
  return d ? `${d.name.it || d.name.en} [${id}]` : '';
};

function uniqueId(base, taken) {
  let id = base || 'nuovo';
  for (let k = 2; taken(id); k++) id = `${base}-${k}`;
  return id;
}

// Typed text -> ingredient id; unknown names become a new ingredient.
function resolveIngredient(text) {
  const m = text.match(/\[([a-z0-9-]+)\]\s*$/);
  if (m && ingredientDef(m[1])) return m[1];
  const n = normalize(text.trim());
  if (!n) return '';
  const all = { ...tables.ingredients, ...Object.fromEntries(Object.entries(added.ingredients).map(([k, v]) => [k, toIngredientEntry(v)])) };
  for (const [id, d] of Object.entries(all)) {
    if (normalize(d.name.it) === n || normalize(d.name.en) === n) return id;
  }
  const id = uniqueId(slugify(text), (x) => tables.ingredients[x] || added.ingredients[x]);
  added.ingredients[id] = { it: text.trim(), en: '', piece_g: '', it1: '', it2: '', en1: '', en2: '', tbsp_g: '', tsp_g: '', density: '' };
  return id;
}

// Drop new table entries nothing uses any more.
function pruneAdded() {
  const usedIng = new Set(draft.ingredients.map((l) => l.ingredient));
  for (const id of Object.keys(added.ingredients)) if (!usedIng.has(id)) delete added.ingredients[id];
  const usedEq = new Set([...draft.equipment, draft.pan.equipment]);
  for (const id of Object.keys(added.equipment)) if (!usedEq.has(id)) delete added.equipment[id];
}

// ---------- checks ----------

function englishMissing(r) {
  const pairs = [r.title, r.description, ...(r.tips ?? []),
    ...r.ingredients.flatMap((l) => [l.heading, l.note]), ...r.steps.map((s) => s.text),
    ...Object.values(added.ingredients).map((x) => ({ it: x.it, en: x.en })),
    ...Object.values(added.equipment).map((x) => ({ it: x.it, en: x.en }))];
  return pairs.some((p) => p && p.it?.trim() && !p.en?.trim());
}

function check() {
  const r = toRecipe(draft);
  const errors = [];
  const warnings = [];
  if (!r.title.it) errors.push(t('e_title'));
  if (!editId) {
    if (!SLUG.test(r.id)) errors.push(t('e_id'));
    else if (index.some((e) => e.id === r.id)) errors.push(t('e_id_taken'));
  }
  if (!r.servings) errors.push(t('e_servings'));
  if (r.pan && !(r.pan.d_cm || (r.pan.w_cm && r.pan.l_cm))) errors.push(t('e_pan'));
  if (!r.ingredients.some((l) => !l.heading)) errors.push(t('e_no_ingredients'));
  r.ingredients.forEach((l, i) => {
    if (l.heading) return;
    const n = i + 1;
    if (!(l.ingredient || l.recipe)) errors.push(t('e_ing_missing', { n }));
    else if (!l.to_taste && !l.grams) errors.push(t('e_ing_grams', { n }));
    if (l.unit && l.ingredient) {
      const field = { piece: 'piece_g', tbsp: 'tbsp_g', tsp: 'tsp_g', ml: 'density' }[l.unit];
      if (field && !ingredientDef(l.ingredient)?.[field]) warnings.push(t('w_unit', { n, unit: t(`unit_${l.unit}`) }));
    }
  });
  if (!r.steps.length) errors.push(t('e_no_steps'));
  r.steps.forEach((s, i) => {
    if (!s.text.it) errors.push(t('e_step_text', { n: i + 1 }));
    if ((s.actions ?? []).some((a) => !a.units)) errors.push(t('e_action', { n: i + 1 }));
  });
  if (englishMissing(r)) warnings.push(t('w_english'));
  const unchanged = JSON.stringify({ draft: comparable(draft), added }) === baseline;
  if (unchanged) errors.push(t('e_no_change'));
  return { errors, warnings };
}

const comparable = (d) => ({ ...d, message: '' });

// ---------- saving drafts ----------

function readDrafts() {
  try { return JSON.parse(localStorage.getItem(DRAFTS_KEY) ?? '{}'); } catch { return {}; }
}

let saveTimer = null;
function changed() {
  pruneAdded();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveDraft, 400);
  renderChecks();
}

function saveDraft() {
  const all = readDrafts();
  if (JSON.stringify({ draft: comparable(draft), added }) === baseline && !draft.message) delete all[draftKey];
  else all[draftKey] = { draft, added, at: new Date().toISOString() };
  localStorage.setItem(DRAFTS_KEY, JSON.stringify(all));
}

function discardDraft() {
  const all = readDrafts();
  delete all[draftKey];
  localStorage.setItem(DRAFTS_KEY, JSON.stringify(all));
  startFresh();
  restoredAt = null;
  render();
}

function startFresh() {
  draft = loaded ? fromRecipe(loaded) : blankDraft();
  added = { ingredients: {}, equipment: {} };
  baseline = JSON.stringify({ draft: comparable(draft), added });
}

// ---------- loading ----------

initPage('editor', render);

Promise.all([loadTables(), loadIndex().catch(() => []), editId ? loadRecipe(editId) : null])
  .then(([tb, idx, r]) => {
    tables = tb;
    index = idx;
    loaded = r;
    startFresh();
    const saved = readDrafts()[draftKey];
    if (saved) {
      draft = { ...blankDraft(), ...saved.draft };
      added = saved.added ?? { ingredients: {}, equipment: {} };
      restoredAt = saved.at;
    }
  })
  .catch((e) => { error = e; })
  .finally(render);

// ---------- form building blocks ----------

function field(label, input, cls = '') {
  return h('label', { class: `f ${cls}` }, h('span', {}, label), input);
}

function textInput(obj, key, attrs = {}) {
  return h('input', {
    type: 'text', value: obj[key], ...attrs,
    oninput: (e) => { obj[key] = e.target.value; changed(); },
  });
}

function numberInput(obj, key, attrs = {}) {
  return h('input', {
    type: 'text', inputmode: 'decimal', value: obj[key], class: 'num', ...attrs,
    oninput: (e) => { obj[key] = e.target.value; changed(); },
  });
}

function checkbox(obj, key, label, onChange) {
  return h('label', { class: 'check' },
    h('input', { type: 'checkbox', checked: obj[key], onchange: (e) => { obj[key] = e.target.checked; onChange?.(); changed(); } }),
    label);
}

// An {it, en} pair of fields side by side.
function pairInput(label, obj, { multiline = false } = {}) {
  const one = (lang) => field(`${label} · ${lang.toUpperCase()}`, h(multiline ? 'textarea' : 'input', {
    ...(multiline ? { rows: 3 } : { type: 'text' }), value: obj[lang], lang,
    oninput: (e) => { obj[lang] = e.target.value; changed(); },
  }));
  return h('div', { class: 'pair' }, one('it'), one('en'));
}

// Move / delete buttons for an item of a list.
function rowTools(list, i) {
  const move = (d) => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; changed(); render(); };
  return h('span', { class: 'row-tools' },
    h('button', { type: 'button', 'aria-label': t('move_up'), title: t('move_up'), disabled: i === 0, onclick: () => move(-1) }, '↑'),
    h('button', { type: 'button', 'aria-label': t('move_down'), title: t('move_down'), disabled: i === list.length - 1, onclick: () => move(1) }, '↓'),
    h('button', { type: 'button', 'aria-label': t('remove'), title: t('remove'), onclick: () => { list.splice(i, 1); changed(); render(); } }, '✕'));
}

const addButton = (label, onclick) => h('button', { type: 'button', class: 'add', onclick: () => { onclick(); changed(); render(); } }, label);

const byName = (table) => Object.entries(table)
  .sort(([, a], [, b]) => normalize(tr(a.name)).localeCompare(normalize(tr(b.name))));

// ---------- sections ----------

function basicsSection() {
  const idInput = h('input', {
    type: 'text', value: draft.id, readonly: Boolean(editId), spellcheck: 'false',
    oninput: (e) => { draft.id = e.target.value.trim(); draft.idTouched = true; changed(); },
  });
  const titleIt = h('input', {
    type: 'text', value: draft.title.it, lang: 'it',
    oninput: (e) => {
      draft.title.it = e.target.value;
      if (!editId && !draft.idTouched) { draft.id = slugify(e.target.value); idInput.value = draft.id; }
      changed();
    },
  });
  return h('section', { class: 'panel' },
    h('h2', {}, t('sec_basics')),
    h('div', { class: 'pair' },
      field(`${t('f_title')} · IT`, titleIt),
      field(`${t('f_title')} · EN`, textInput(draft.title, 'en', { lang: 'en' }))),
    pairInput(t('f_description'), draft.description, { multiline: true }),
    field(t('f_id'), idInput),
    h('fieldset', { class: 'tags-pick' }, h('legend', {}, t('f_tags')),
      Object.entries(tables.tags).map(([id, label]) => h('label', { class: 'check' },
        h('input', {
          type: 'checkbox', checked: draft.tags.includes(id),
          onchange: (e) => { draft.tags = draft.tags.filter((x) => x !== id); if (e.target.checked) draft.tags.push(id); changed(); },
        }), tr(label)))),
  );
}

function amountsSection() {
  const pans = byName({ ...tables.equipment, ...Object.fromEntries(Object.keys(added.equipment).map((k) => [k, equipmentDef(k)])) })
    .filter(([, e]) => e.kind === 'pan');
  const p = draft.pan;
  return h('section', { class: 'panel' },
    h('h2', {}, t('scale_title')),
    h('div', { class: 'inline' },
      field(t('f_servings'), numberInput(draft, 'servings')),
      field(t('f_yield'), numberInput(draft, 'yield_g'))),
    h('p', { class: 'muted small' }, t('f_unit_help')),
    h('div', { class: 'inline' },
      field(`${t('f_unit')} · IT (1)`, textInput(draft.unit, 'it1', { placeholder: 'panino' })),
      field(`${t('f_unit')} · IT (2+)`, textInput(draft.unit, 'it2', { placeholder: 'panini' })),
      field(`${t('f_unit')} · EN (1)`, textInput(draft.unit, 'en1', { placeholder: 'roll' })),
      field(`${t('f_unit')} · EN (2+)`, textInput(draft.unit, 'en2', { placeholder: 'rolls' }))),
    h('div', { class: 'inline' },
      field(t('f_pan'), h('select', { onchange: (e) => { p.shape = e.target.value; changed(); render(); } },
        h('option', { value: '', selected: !p.shape }, t('pan_none')),
        h('option', { value: 'round', selected: p.shape === 'round' }, t('shape_round')),
        h('option', { value: 'rect', selected: p.shape === 'rect' }, t('shape_rect')))),
      p.shape === 'round' ? field(t('diameter'), numberInput(p, 'd')) : null,
      p.shape === 'rect' ? [field(t('width'), numberInput(p, 'w')), field(t('length'), numberInput(p, 'l'))] : null,
      p.shape ? field(t('f_pan_kind'), h('select', { onchange: (e) => { p.equipment = e.target.value; changed(); } },
        h('option', { value: '', selected: !p.equipment }, '—'),
        pans.map(([id, e]) => h('option', { value: id, selected: p.equipment === id }, tr(e.name))))) : null),
  );
}

function equipmentSection() {
  eqBox = h('div', { class: 'eq-list' });
  const newName = h('input', { type: 'text', placeholder: t('f_new_equipment') });
  const addNew = () => {
    const name = newName.value.trim();
    if (!name) return;
    const existing = Object.entries(tables.equipment).find(([, e]) => normalize(e.name.it) === normalize(name) || normalize(e.name.en) === normalize(name));
    const id = existing ? existing[0] : uniqueId(slugify(name), (x) => tables.equipment[x] || added.equipment[x]);
    if (!existing) added.equipment[id] = { it: name, en: '', kind: 'tool' };
    if (!draft.equipment.includes(id)) draft.equipment.push(id);
    changed();
    render();
  };
  const section = h('section', { class: 'panel' },
    h('h2', {}, t('equipment_title')),
    h('input', {
      type: 'search', placeholder: t('f_filter'), value: eqFilter, 'aria-label': t('f_filter'),
      oninput: (e) => { eqFilter = e.target.value; renderEquipmentList(); },
    }),
    eqBox,
    h('div', { class: 'inline' }, newName, h('button', { type: 'button', onclick: addNew }, t('add'))),
  );
  renderEquipmentList();
  return section;
}

function renderEquipmentList() {
  const q = normalize(eqFilter.trim());
  const all = byName({ ...tables.equipment, ...Object.fromEntries(Object.keys(added.equipment).map((k) => [k, equipmentDef(k)])) });
  eqBox.replaceChildren(...all
    .filter(([id, e]) => draft.equipment.includes(id) || !q || normalize(`${e.name.it} ${e.name.en}`).includes(q))
    .map(([id, e]) => h('label', { class: 'check' },
      h('input', {
        type: 'checkbox', checked: draft.equipment.includes(id),
        onchange: (ev) => { draft.equipment = draft.equipment.filter((x) => x !== id); if (ev.target.checked) draft.equipment.push(id); changed(); },
      }), tr(e.name))));
}

function ingredientRow(l, i) {
  const list = draft.ingredients;
  const kind = h('select', {
    'aria-label': t('f_kind_line'),
    onchange: (e) => { list[i] = { ...blankLine(e.target.value), original: l.original, note: l.note }; changed(); render(); },
  }, ['ingredient', 'recipe', 'heading'].map((k) => h('option', { value: k, selected: l.kind === k }, t(`kind_${k}`))));
  const head = h('div', { class: 'row-head' }, h('strong', {}, `${i + 1}`), kind, rowTools(list, i));

  if (l.kind === 'heading') {
    return h('div', { class: 'row-card heading-card' }, head, pairInput(t('kind_heading'), l.heading));
  }

  let picker;
  if (l.kind === 'recipe') {
    picker = field(t('kind_recipe'), h('select', { onchange: (e) => { l.recipe = e.target.value; changed(); } },
      h('option', { value: '', selected: !l.recipe }, t('choose_recipe')),
      [...index].filter((e) => e.id !== draft.id)
        .sort((a, b) => normalize(tr(a.title)).localeCompare(normalize(tr(b.title))))
        .map((e) => h('option', { value: e.id, selected: l.recipe === e.id }, tr(e.title)))), 'grow');
  } else {
    picker = field(t('kind_ingredient'), h('input', {
      type: 'text', list: 'dl-ingredients', value: ingredientLabel(l.ingredient), placeholder: t('f_search_ingredient'),
      onchange: (e) => {
        const wasNew = l.ingredient in added.ingredients;
        l.ingredient = resolveIngredient(e.target.value);
        const isNew = l.ingredient in added.ingredients;
        changed();
        // Only rebuild the form when the list of new ingredients changes (keeps keyboard focus).
        if (wasNew || isNew) render();
        else e.target.value = ingredientLabel(l.ingredient);
      },
    }), 'grow');
  }

  const units = ['', 'g', 'piece', 'tbsp', 'tsp', 'ml'];
  const amount = l.to_taste ? [] : [
    field(t('amount_label'), numberInput(l, 'grams')),
    l.kind === 'ingredient' ? field(t('f_unit_hint'), h('select', { onchange: (e) => { l.unit = e.target.value; changed(); } },
      units.map((u) => h('option', { value: u, selected: l.unit === u }, t(`unit_${u || 'auto'}`))))) : null,
  ];
  return h('div', { class: 'row-card' }, head,
    h('div', { class: 'inline' }, picker, ...amount),
    h('div', { class: 'inline' },
      checkbox(l, 'to_taste', t('f_to_taste'), () => render()),
      l.to_taste ? null : checkbox(l, 'estimated', t('f_estimated'))),
    field(t('f_original'), textInput(l, 'original')),
    pairInput(t('f_note'), l.note));
}

function ingredientsSection() {
  const list = draft.ingredients;
  return h('section', { class: 'panel' },
    h('h2', {}, t('ingredients_title')),
    h('p', { class: 'muted small' }, t('ingredients_help')),
    list.map(ingredientRow),
    h('div', { class: 'actions' },
      addButton(t('add_ingredient'), () => list.push(blankLine())),
      addButton(t('add_subrecipe'), () => list.push(blankLine('recipe'))),
      addButton(t('add_heading'), () => list.push(blankLine('heading')))));
}

function newItemsSection() {
  const ing = Object.entries(added.ingredients);
  const eq = Object.entries(added.equipment);
  if (!ing.length && !eq.length) return null;
  return h('section', { class: 'panel' },
    h('h2', {}, t('sec_new_items')),
    h('p', { class: 'muted small' }, t('new_items_help')),
    ing.map(([id, raw]) => h('div', { class: 'row-card' },
      h('div', { class: 'row-head' }, h('strong', {}, `${t('kind_ingredient')} · ${id}`)),
      h('div', { class: 'pair' },
        field(`${t('f_name')} · IT`, textInput(raw, 'it')),
        field(`${t('f_name')} · EN`, textInput(raw, 'en'))),
      h('div', { class: 'inline' },
        field(t('f_piece_g'), numberInput(raw, 'piece_g')),
        field(`${t('f_piece_name')} · IT (1)`, textInput(raw, 'it1')),
        field(`${t('f_piece_name')} · IT (2+)`, textInput(raw, 'it2')),
        field(`${t('f_piece_name')} · EN (1)`, textInput(raw, 'en1')),
        field(`${t('f_piece_name')} · EN (2+)`, textInput(raw, 'en2'))),
      h('div', { class: 'inline' },
        field(t('f_tbsp_g'), numberInput(raw, 'tbsp_g')),
        field(t('f_tsp_g'), numberInput(raw, 'tsp_g')),
        field(t('f_density'), numberInput(raw, 'density'))))),
    eq.map(([id, raw]) => h('div', { class: 'row-card' },
      h('div', { class: 'row-head' }, h('strong', {}, `${t('equipment_title')} · ${id}`)),
      h('div', { class: 'pair' },
        field(`${t('f_name')} · IT`, textInput(raw, 'it')),
        field(`${t('f_name')} · EN`, textInput(raw, 'en'))),
      field(t('f_kind'), h('select', { onchange: (e) => { raw.kind = e.target.value; changed(); render(); } },
        h('option', { value: 'tool', selected: raw.kind === 'tool' }, t('kind_tool')),
        h('option', { value: 'pan', selected: raw.kind === 'pan' }, t('kind_pan')))))));
}

function stepRow(s, i) {
  const list = draft.steps;
  return h('div', { class: 'row-card' },
    h('div', { class: 'row-head' }, h('strong', {}, `${t('f_step')} ${i + 1}`), rowTools(list, i)),
    pairInput(t('f_text'), s.text, { multiline: true }),
    h('div', { class: 'inline' },
      field(t('f_active'), numberInput(s, 'active_min')),
      field(t('f_passive'), numberInput(s, 'passive_min')),
      field(t('f_original_time'), textInput(s, 'original_time'), 'grow')),
    h('div', { class: 'step-actions' },
      h('span', { class: 'muted small' }, t('f_actions')),
      s.actions.map((a, j) => h('div', { class: 'inline' },
        h('select', { 'aria-label': t('f_actions'), onchange: (e) => { a.action = e.target.value; changed(); } },
          h('option', { value: '', selected: !a.action }, '—'),
          byName(tables.actions).map(([id, def]) => h('option', { value: id, selected: a.action === id }, tr(def.name)))),
        field(t('f_units'), numberInput(a, 'units')),
        a.action ? h('span', { class: 'muted small' }, tr({ it: tables.actions[a.action].unit.it[1], en: tables.actions[a.action].unit.en[1] })) : null,
        h('button', { type: 'button', 'aria-label': t('remove'), onclick: () => { s.actions.splice(j, 1); changed(); render(); } }, '✕'))),
      addButton(t('add_action'), () => s.actions.push({ action: '', units: '' }))));
}

function stepsSection() {
  return h('section', { class: 'panel' },
    h('h2', {}, t('steps_title')),
    h('p', { class: 'muted small' }, t('steps_help')),
    draft.steps.map(stepRow),
    h('div', { class: 'actions' }, addButton(t('add_step'), () => draft.steps.push(blankStep()))));
}

function tipsSection() {
  return h('section', { class: 'panel' },
    h('h2', {}, t('tips_title')),
    draft.tips.map((tip, i) => h('div', { class: 'row-card' },
      h('div', { class: 'row-head' }, h('strong', {}, `${i + 1}`), rowTools(draft.tips, i)),
      pairInput(t('f_tip'), tip, { multiline: true }))),
    h('div', { class: 'actions' }, addButton(t('add_tip'), () => draft.tips.push(pair()))));
}

function sourceSection() {
  return h('section', { class: 'panel' },
    h('h2', {}, t('source_title')),
    draft.source.file ? h('p', { class: 'muted small' }, `${t('f_file')}: ${draft.source.file}`) : null,
    h('div', { class: 'inline' },
      field(t('f_credit'), textInput(draft.source, 'credit'), 'grow'),
      field(t('f_url'), textInput(draft.source, 'url', { inputmode: 'url', placeholder: 'https://' }), 'grow')),
    draft.photos.length ? h('p', { class: 'muted small' }, t('photos_kept', { n: draft.photos.length })) : h('p', { class: 'muted small' }, t('photos_note')),
    checkbox(draft, 'reviewed', t('f_reviewed')));
}

function sendSection() {
  sendBox = h('div', {});
  renderSend();
  return h('section', { class: 'panel send' },
    h('h2', {}, t('sec_send')),
    checkBox = h('div', { class: 'checks', 'aria-live': 'polite' }),
    field(t('pr_message'), h('textarea', { rows: 3, value: draft.message, oninput: (e) => { draft.message = e.target.value; changed(); } })),
    sendBox);
}

function renderChecks() {
  if (!checkBox) return;
  const { errors, warnings } = check();
  checkBox.replaceChildren(...[
    errors.length ? h('div', { class: 'check-errors' }, h('p', {}, t('check_errors')), h('ul', {}, errors.map((e) => h('li', {}, e)))) : null,
    warnings.length ? h('div', { class: 'check-warnings' }, h('p', {}, t('check_warnings')), h('ul', {}, warnings.map((w) => h('li', {}, w)))) : null,
    !errors.length && !warnings.length ? h('p', { class: 'check-ok' }, t('check_ok')) : null,
  ].filter(Boolean));
  renderSend();
}

function renderSend() {
  if (!sendBox) return;
  const blocked = check().errors.length > 0;
  if (sentUrl) {
    sendBox.replaceChildren(
      h('p', { class: 'check-ok' }, t('sent')),
      h('p', {}, h('a', { href: sentUrl, target: '_blank', rel: 'noopener noreferrer' }, t('view_pr'))),
      h('p', { class: 'muted small' }, t('sent_help')));
    return;
  }
  sendBox.replaceChildren(...[
    h('div', { class: 'actions' },
      h('button', { type: 'button', onclick: preview }, t('preview')),
      h('button', { type: 'button', onclick: download }, t('download')),
      h('button', { type: 'button', class: 'primary', disabled: blocked || sending, onclick: send }, sending ? t('sending') : t('send'))),
    getToken() ? null : h('p', { class: 'muted small' }, t('need_token'), ' ', h('a', { href: 'settings.html#github' }, t('nav_settings'))),
    sendError ? h('p', { class: 'error' }, sendError) : null,
  ].filter(Boolean));
}

// ---------- actions ----------

function proposalTables() {
  return {
    ingredients: Object.fromEntries(Object.entries(added.ingredients).map(([k, v]) => [k, toIngredientEntry(v)])),
    equipment: Object.fromEntries(Object.entries(added.equipment).map(([k, v]) => [k, toEquipmentEntry(v)])),
  };
}

function preview() {
  localStorage.setItem(PREVIEW_KEY, JSON.stringify({ recipe: toRecipe(draft), added: proposalTables() }));
  window.open('recipe.html?preview=1', '_blank');
}

function download() {
  const r = toRecipe(draft);
  const extra = proposalTables();
  const bundle = Object.keys(extra.ingredients).length || Object.keys(extra.equipment).length;
  const content = bundle
    ? JSON.stringify({ recipe: r, new_ingredients: extra.ingredients, new_equipment: extra.equipment }, null, 2)
    : JSON.stringify(r, null, 2);
  const a = h('a', {
    href: URL.createObjectURL(new Blob([content + '\n'], { type: 'application/json' })),
    download: `${bundle ? 'proposta-' : ''}${r.id || 'ricetta'}.json`,
  });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function send() {
  const r = toRecipe(draft);
  const extra = proposalTables();
  sending = true;
  sendError = null;
  renderSend();
  try {
    const files = [{ path: `recipes/${r.id}.json`, content: JSON.stringify(r, null, 2) + '\n' }];
    for (const [name, entries] of [['ingredients', extra.ingredients], ['equipment', extra.equipment]]) {
      if (!Object.keys(entries).length) continue;
      const table = JSON.parse(await readFile(`data/${name}.json`));
      Object.assign(table, entries);
      files.push({ path: `data/${name}.json`, content: formatTable(table) });
    }
    const title = editId ? `Modifica: ${r.title.it}` : `Nuova ricetta: ${r.title.it}`;
    const notes = [
      draft.message.trim(),
      Object.keys(extra.ingredients).length ? `Nuovi ingredienti: ${Object.keys(extra.ingredients).join(', ')}` : '',
      Object.keys(extra.equipment).length ? `Nuova attrezzatura: ${Object.keys(extra.equipment).join(', ')}` : '',
      englishMissing(r) ? 'Mancano alcune traduzioni inglesi.' : '',
      '_Proposta creata con l\'editor del sito._',
    ].filter(Boolean);
    sentUrl = await openPullRequest({ files, title, body: notes.join('\n\n'), branchHint: r.id });
    const all = readDrafts();
    delete all[draftKey];
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(all));
  } catch (e) {
    sendError = e.code === 'no_token' ? t('need_token')
      : e.status === 401 ? t('err_auth')
        : e.status === 403 || e.status === 404 ? t('err_access')
          : t('err_send', { msg: e.message });
  } finally {
    sending = false;
    renderSend();
  }
}

// ---------- page ----------

function render() {
  if (error) {
    app.replaceChildren(h('p', { class: 'error' }, error.status === 404 ? t('not_found') : t('error_load')));
    return;
  }
  if (!draft) { app.replaceChildren(h('p', { class: 'status' }, t('loading'))); return; }

  document.title = `${editId ? t('editor_title_edit', { title: tr(loaded.title) }) : t('editor_title_new')} · ${t('site_title')}`;
  const y = window.scrollY;
  const options = { ...tables.ingredients, ...proposalTables().ingredients };
  app.replaceChildren(h('div', { class: 'editor' },
    editId ? h('p', { class: 'back' }, h('a', { href: `recipe.html?id=${encodeURIComponent(editId)}` }, `← ${tr(loaded.title)}`)) : null,
    h('h1', {}, editId ? t('editor_title_edit', { title: tr(loaded.title) }) : t('editor_title_new')),
    h('p', { class: 'lead' }, t('editor_intro')),
    restoredAt ? h('p', { class: 'banner' },
      t('draft_restored', { date: new Date(restoredAt).toLocaleString() }), ' ',
      h('button', { type: 'button', onclick: discardDraft }, t('discard_draft'))) : null,
    h('datalist', { id: 'dl-ingredients' },
      Object.keys(options).sort().map((id) => h('option', { value: `${options[id].name.it || options[id].name.en} [${id}]` }))),
    basicsSection(),
    amountsSection(),
    equipmentSection(),
    ingredientsSection(),
    newItemsSection(),
    stepsSection(),
    tipsSection(),
    sourceSection(),
    sendSection()));
  renderChecks();
  window.scrollTo(0, y);
}
