// recipe.html?id=…  One recipe, with scaling, times, equipment hints and wake lock.
//
// Scaling modes, each with its URL parameters:
//   servings   ?servings=8
//   ingredient ?ing=2&amount=700     (ing = position in the ingredient list, from 0)
//   pan        ?pan=<id of a pan saved in settings>
//   yield      ?yield=600            (total grams; used by links from other recipes)

import { h, positive } from './dom.js';
import { t, tr, plural, formatNumber } from './i18n.js';
import { initPage } from './layout.js';
import { loadIndex, loadRecipe, loadTables, PREVIEW_KEY } from './data.js';
import { loadSettings } from './settings.js';
import { describePan, formatGrams, formatHalves, panArea, suggestion } from './scaling.js';
import { formatDuration, recipeTime } from './timing.js';

const DEFAULT_UNIT = { it: ['porzione', 'porzioni'], en: ['serving', 'servings'] };

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const id = params.get('id');
// ?preview=1 shows the proposal the editor left in localStorage instead of a published recipe.
const previewing = params.has('preview');

function previewData() {
  const p = JSON.parse(localStorage.getItem(PREVIEW_KEY) ?? 'null');
  if (!p) throw Object.assign(new Error('no preview'), { status: 404 });
  return p;
}

let recipe = null;
let tables = null;
let titles = {};  // recipe id -> {it, en}, for sub-recipe links
let error = null;
let dynamicBox;

const scale = { mode: 'servings', servings: 1, ing: 0, amount: 1, pan: null, yield: 1 };

// ---------- loading ----------

initPage('recipe', render);

Promise.all([
  previewing ? Promise.resolve().then(previewData)
    : id ? loadRecipe(id).then((r) => ({ recipe: r }))
      : Promise.reject(Object.assign(new Error('no id'), { status: 404 })),
  loadTables(),
  loadIndex().catch(() => []),
])
  .then(([data, tb, index]) => {
    recipe = data.recipe;
    // In a preview, new ingredients and equipment from the proposal are not in the tables yet.
    tables = {
      ...tb,
      ingredients: { ...tb.ingredients, ...data.added?.ingredients },
      equipment: { ...tb.equipment, ...data.added?.equipment },
    };
    titles = Object.fromEntries(index.map((e) => [e.id, e.title]));
    readScaleFromUrl();
  })
  .catch((e) => { error = e; })
  .finally(render);

// Ingredient lines that have a weight (not headings, not "to taste").
const weighed = (ing) => typeof ing.grams === 'number';

function readScaleFromUrl() {
  scale.servings = recipe.servings;
  scale.ing = Math.max(0, recipe.ingredients.findIndex(weighed));
  scale.amount = recipe.ingredients[scale.ing].grams;
  scale.yield = recipe.yield_g ?? 1;
  const userPans = loadSettings().pans;
  scale.pan = userPans[0]?.id ?? null;

  if (params.has('yield') && recipe.yield_g) {
    scale.mode = 'yield';
    scale.yield = positive(params.get('yield')) ?? recipe.yield_g;
  } else if (params.has('pan') && recipe.pan && userPans.some((p) => p.id === params.get('pan'))) {
    scale.mode = 'pan';
    scale.pan = params.get('pan');
  } else if (params.has('ing')) {
    const i = Number(params.get('ing'));
    if (Number.isInteger(i) && weighed(recipe.ingredients[i] ?? {})) {
      scale.mode = 'ingredient';
      scale.ing = i;
      scale.amount = positive(params.get('amount')) ?? recipe.ingredients[i].grams;
    }
  } else if (params.has('servings')) {
    scale.servings = positive(params.get('servings')) ?? recipe.servings;
  }
}

function writeUrl() {
  const p = new URLSearchParams(previewing ? { preview: '1' } : { id });
  if (scale.mode === 'servings' && scale.servings !== recipe.servings) p.set('servings', scale.servings);
  if (scale.mode === 'ingredient') { p.set('ing', scale.ing); p.set('amount', scale.amount); }
  if (scale.mode === 'pan' && scale.pan) p.set('pan', scale.pan);
  if (scale.mode === 'yield') p.set('yield', scale.yield);
  history.replaceState(null, '', `?${p}`);
}

// ---------- scaling ----------

// "6 porzioni", "30 panini", "1 torta"…
function amountText(n) {
  const unit = recipe.servings_unit ?? DEFAULT_UNIT;
  return `${formatNumber(n, 1)} ${plural(unit, n)}`;
}

function userPan(settings) {
  return settings.pans.find((p) => p.id === scale.pan) ?? null;
}

function factor(settings) {
  switch (scale.mode) {
    case 'ingredient': return scale.amount / recipe.ingredients[scale.ing].grams;
    case 'yield': return scale.yield / recipe.yield_g;
    case 'pan': {
      const pan = userPan(settings);
      return pan ? panArea(pan) / panArea(recipe.pan) : 1;
    }
    default: return scale.servings / recipe.servings;
  }
}

// Switching mode keeps the current factor, so amounts don't jump.
function setMode(mode) {
  const f = factor(loadSettings());
  scale.servings = Math.max(1, Math.round(recipe.servings * f));
  scale.amount = Math.round(recipe.ingredients[scale.ing].grams * f);
  if (recipe.yield_g) scale.yield = Math.round(recipe.yield_g * f);
  scale.mode = mode;
  render();
}

// ---------- rendering ----------

function render() {
  if (error) {
    document.title = t('site_title');
    app.replaceChildren(
      h('p', { class: 'back' }, h('a', { href: 'index.html' }, t('back'))),
      h('p', { class: 'error' }, error.status === 404 ? t('not_found') : t('error_load')));
    return;
  }
  if (!recipe) {
    app.replaceChildren(h('p', { class: 'status' }, t('loading')));
    return;
  }

  document.title = `${tr(recipe.title)} · ${t('site_title')}`;
  const settings = loadSettings();
  const photo = recipe.photos?.[0];
  dynamicBox = h('div', {});

  app.replaceChildren(
    h('p', { class: 'back' }, h('a', { href: 'index.html' }, t('back'))),
    h('article', { class: 'recipe' },
      previewing ? h('p', { class: 'banner' }, t('preview_banner')) : null,
      h('h1', {}, tr(recipe.title)),
      previewing ? null : h('p', { class: 'edit-link' },
        h('a', { href: `editor.html?id=${encodeURIComponent(recipe.id)}` }, `✎ ${t('edit_link')}`)),
      recipe.description ? h('p', { class: 'lead' }, tr(recipe.description)) : null,
      h('ul', { class: 'tags' }, recipe.tags.map((tag) => h('li', {}, tr(tables.tags[tag])))),
      recipe.reviewed ? null : h('span', { class: 'badge' }, t('unreviewed')),
      photo ? h('figure', {}, h('img', { src: photo.src, alt: tr(photo.alt) })) : null,
      wakeLockToggle(),
      scalePanel(settings),
      dynamicBox,
    ),
  );
  update();
}

// Re-render everything that depends on the scale factor (keeps input focus in the scale panel).
function update() {
  const settings = loadSettings();
  const f = factor(settings);
  const standard = recipeTime(recipe, f, tables.actions, {});
  const personal = recipeTime(recipe, f, tables.actions, settings.speeds);
  dynamicBox.replaceChildren(...[
    h('p', { class: 'factor' },
      t('factor', { f: `×${formatNumber(f, 2)}`, amount: amountText(recipe.servings * f) })),
    timesPanel(standard, personal),
    equipmentSection(settings),
    ingredientsSection(f),
    stepsSection(personal),
    tipsSection(),
    sourceSection(),
  ].filter(Boolean));
  writeUrl();
}

function scalePanel(settings) {
  const modes = ['servings', 'ingredient'];
  if (recipe.pan) modes.push('pan');
  if (recipe.yield_g) modes.push('yield');
  const unit = recipe.servings_unit ?? DEFAULT_UNIT;
  const label = (m) => {
    if (m !== 'servings') return t(`mode_${m}`);
    const word = plural(unit, 2);
    return word.charAt(0).toUpperCase() + word.slice(1);
  };

  return h('section', { class: 'panel', 'aria-labelledby': 'scale-title' },
    h('h2', { id: 'scale-title' }, t('scale_title')),
    h('div', { class: 'modes', role: 'group' }, modes.map((m) => h('button', {
      type: 'button',
      'aria-pressed': String(scale.mode === m),
      onclick: () => setMode(m),
    }, label(m)))),
    h('div', { class: 'scale-row' }, scaleInputs(settings)),
  );
}

function numberInput(value, onValue, attrs = {}) {
  return h('input', {
    type: 'number', inputmode: 'decimal', min: '0', step: 'any', value, ...attrs,
    oninput: (e) => {
      const v = positive(e.target.value);
      if (v) { onValue(v); update(); }
    },
  });
}

function scaleInputs(settings) {
  switch (scale.mode) {
    case 'ingredient': {
      const amount = numberInput(scale.amount, (v) => { scale.amount = v; }, { 'aria-label': t('amount_label') });
      return [
        h('select', {
          'aria-label': t('ingredient_label'),
          onchange: (e) => {
            scale.ing = Number(e.target.value);
            scale.amount = recipe.ingredients[scale.ing].grams;
            amount.value = scale.amount;
            update();
          },
        }, recipe.ingredients.map((ing, i) => (weighed(ing)
          ? h('option', { value: i, selected: i === scale.ing }, ingredientLabel(ing))
          : null))),
        amount, 'g',
      ];
    }
    case 'pan': {
      if (!settings.pans.length) {
        return h('p', { class: 'muted' }, h('a', { href: 'settings.html' }, t('no_pans')));
      }
      return [
        h('label', {}, `${t('your_pan')} `,
          h('select', { onchange: (e) => { scale.pan = e.target.value; update(); } },
            settings.pans.map((p) => h('option', { value: p.id, selected: p.id === scale.pan },
              `${p.label || describePan(p)}${p.label ? ` (${describePan(p)})` : ''}`)))),
        h('span', { class: 'muted small' }, t('recipe_pan', { pan: describePan(recipe.pan) })),
      ];
    }
    case 'yield':
      return [numberInput(scale.yield, (v) => { scale.yield = v; }, { 'aria-label': t('yield_label') }), 'g'];
    default: {
      const unit = recipe.servings_unit ?? DEFAULT_UNIT;
      const word = h('span', {}, plural(unit, scale.servings));
      const input = numberInput(scale.servings, (v) => { scale.servings = v; word.textContent = plural(unit, v); }, {
        min: '1', step: '1', 'aria-label': plural(unit, 2),
      });
      const bump = (d) => {
        scale.servings = Math.max(1, Math.round(scale.servings) + d);
        input.value = scale.servings;
        word.textContent = plural(unit, scale.servings);
        update();
      };
      return [
        h('button', { type: 'button', 'aria-label': t('fewer'), onclick: () => bump(-1) }, '−'),
        input,
        h('button', { type: 'button', 'aria-label': t('more'), onclick: () => bump(1) }, '+'),
        word,
      ];
    }
  }
}

function ingredientLabel(ing) {
  return ing.ingredient
    ? tr(tables.ingredients[ing.ingredient].name)
    : tr(titles[ing.recipe]) || ing.recipe;
}

function timesPanel(standard, personal) {
  const row = (key, time) => h('tr', {},
    h('th', { scope: 'row' }, t(key)),
    h('td', {}, formatDuration(time.total)),
    h('td', {}, formatDuration(time.active)),
    h('td', {}, formatDuration(time.passive)));
  return h('section', { class: 'panel', 'aria-labelledby': 'times-title' },
    h('h2', { id: 'times-title' }, t('times_title')),
    h('table', { class: 'times' },
      h('thead', {}, h('tr', {},
        h('td', {}), h('th', { scope: 'col' }, t('time_total')),
        h('th', { scope: 'col' }, t('time_active')), h('th', { scope: 'col' }, t('time_passive')))),
      h('tbody', {},
        row('time_standard', standard),
        personal.personal
          ? row('time_yours', personal)
          : h('tr', {}, h('th', { scope: 'row' }, t('time_yours')),
            h('td', { colspan: '3' }, h('a', { href: 'settings.html' }, t('set_speeds')))))),
    h('p', { class: 'muted small' }, t('times_note', { amount: amountText(recipe.servings) })),
  );
}

function equipmentSection(settings) {
  if (!recipe.equipment?.length) return null;
  const checkOwned = settings.equipment.length > 0;
  return h('section', {},
    h('h2', {}, t('equipment_title')),
    h('ul', { class: 'plain equipment' }, recipe.equipment.map((eq) => h('li', {},
      tr(tables.equipment[eq].name),
      recipe.pan?.equipment === eq ? h('span', { class: 'muted' }, ` (${describePan(recipe.pan)})`) : null,
      checkOwned && !settings.equipment.includes(eq) ? h('span', { class: 'missing' }, ` · ${t('not_owned')}`) : null,
    ))));
}

// At the original size the hint is the original wording ("1 cipolla media");
// once scaled it is a suggestion in the same kind of unit ("≈ 2 cipolle").
function ingredientsSection(f) {
  const unscaled = Math.abs(f - 1) < 1e-9;
  return h('section', {},
    h('h2', {}, t('ingredients_title')),
    h('ul', { class: 'plain ingredients' }, recipe.ingredients.map((ing) => {
      if (ing.heading) return h('li', { class: 'heading' }, h('h3', {}, tr(ing.heading)));
      const note = ing.note ? h('span', { class: 'note' }, `, ${tr(ing.note)}`) : null;

      if (ing.to_taste) {
        const label = ing.recipe
          ? h('a', { href: `recipe.html?id=${encodeURIComponent(ing.recipe)}` }, ingredientLabel(ing), ' →')
          : ingredientLabel(ing);
        return h('li', {},
          h('span', { class: 'qty' }, t('to_taste')),
          h('span', {}, label, note,
            ing.original ? h('span', { class: 'hint' }, t('original_label', { text: ing.original })) : null));
      }

      const grams = ing.grams * f;
      const qty = h('span', { class: 'qty', title: ing.estimated ? t('estimated') : null },
        `${ing.estimated ? '~' : ''}${formatGrams(grams)}`);
      let hint = null;
      if (unscaled && ing.original) hint = t('original_label', { text: ing.original });
      else if (ing.ingredient) hint = suggestion(tables.ingredients[ing.ingredient], grams, ing.unit);

      const name = ing.recipe
        ? h('a', { href: `recipe.html?id=${encodeURIComponent(ing.recipe)}&yield=${Math.round(grams)}` },
          ingredientLabel(ing), ' →')
        : ingredientLabel(ing);
      return h('li', {}, qty, h('span', {}, name, note, hint ? h('span', { class: 'hint' }, hint) : null));
    })));
}

function stepsSection(time) {
  return h('section', {},
    h('h2', {}, t('steps_title')),
    h('ol', { class: 'steps' }, recipe.steps.map((step, i) => {
      const st = time.steps[i];
      const meta = [
        ...st.parts.map((p) => {
          const { text, value } = formatHalves(p.units);
          return `${tr(p.def.name)}: ${text} ${plural(p.def.unit, value)}`;
        }),
        st.active ? t('hands_on', { t: formatDuration(st.active) }) : null,
        st.passive ? t('waiting', { t: formatDuration(st.passive) }) : null,
      ].filter(Boolean);
      return h('li', {},
        h('p', {}, tr(step.text)),
        meta.length ? h('p', { class: 'step-meta' }, meta.join(' · ')) : null,
        step.original_time
          ? h('p', { class: 'step-meta' },
            t('original_time', { amount: amountText(recipe.servings), text: step.original_time }))
          : null);
    })));
}

function tipsSection() {
  if (!recipe.tips?.length) return null;
  return h('section', {},
    h('h2', {}, t('tips_title')),
    h('ul', { class: 'tips' }, recipe.tips.map((tip) => h('li', {}, tr(tip)))));
}

function sourceSection() {
  const src = recipe.source;
  if (!src?.url && !src?.credit) return null;
  let link = null;
  if (src.url) {
    const host = new URL(src.url).hostname.replace(/^www\./, '');
    link = src.url_status === 'dead' || src.url_status === 'redirect'
      ? h('span', {}, t('source_dead', { host }))
      : h('a', { href: src.url, rel: 'noopener noreferrer', target: '_blank' }, host);
  }
  return h('section', {},
    h('h2', {}, t('source_title')),
    h('p', {}, [src.credit, link].filter(Boolean).flatMap((x, i) => (i ? [' · ', x] : [x]))));
}

// ---------- keep the screen awake ----------

let wakeLock = null;
let wantAwake = false;

function wakeLockToggle() {
  if (!('wakeLock' in navigator)) return null;
  return h('label', { class: 'switch' },
    h('input', { type: 'checkbox', checked: wantAwake, onchange: (e) => setAwake(e.target.checked) }),
    t('keep_awake'));
}

async function setAwake(on) {
  wantAwake = on;
  if (on) await acquireWakeLock();
  else if (wakeLock) { await wakeLock.release(); wakeLock = null; }
}

async function acquireWakeLock() {
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
  } catch {
    // Refused (e.g. battery saver): nothing to do, the screen just dims as usual.
  }
}

// The browser drops the lock when the tab is hidden; take it again on return.
document.addEventListener('visibilitychange', () => {
  if (wantAwake && !wakeLock && document.visibilityState === 'visible') acquireWakeLock();
});
