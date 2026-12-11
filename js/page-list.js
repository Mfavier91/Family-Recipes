// index.html: recipe list with text search and tag filters.

import { h } from './dom.js';
import { t, tr, count } from './i18n.js';
import { initPage } from './layout.js';
import { loadIndex, loadTables } from './data.js';
import { filterRecipes, normalize } from './search.js';

const app = document.getElementById('app');
const state = { query: '', tags: new Set() };
let index = null;
let tables = null;
let error = null;
let chipsBox, resultsBox;

initPage('list', render);

Promise.all([loadIndex(), loadTables()])
  .then(([i, tb]) => { index = i; tables = tb; })
  .catch((e) => { error = e; })
  .finally(render);

function render() {
  document.title = t('site_title');
  if (error) {
    app.replaceChildren(h('p', { class: 'error' },
      error.status === 404 && String(error.message).includes('index.json') ? t('error_index') : t('error_load')));
    return;
  }
  if (!index) {
    app.replaceChildren(h('p', { class: 'status' }, t('loading')));
    return;
  }

  chipsBox = h('div', { class: 'chips', role: 'group', 'aria-label': t('filter_tags') });
  resultsBox = h('div', {});
  app.replaceChildren(
    h('p', { class: 'list-actions' }, h('a', { class: 'button', href: 'editor.html' }, t('new_recipe'))),
    h('div', { class: 'search' },
      h('input', {
        type: 'search',
        value: state.query,
        placeholder: t('search_placeholder'),
        'aria-label': t('search_label'),
        oninput: (e) => { state.query = e.target.value; renderResults(); },
      })),
    chipsBox,
    resultsBox,
  );
  renderChips();
  renderResults();
}

function renderChips() {
  const used = [...new Set(index.flatMap((e) => e.tags))]
    .sort((a, b) => normalize(tr(tables.tags[a])).localeCompare(normalize(tr(tables.tags[b]))));
  const toggle = (tag) => {
    if (state.tags.has(tag)) state.tags.delete(tag); else state.tags.add(tag);
    renderChips();
    renderResults();
  };
  chipsBox.replaceChildren(...[
    ...used.map((tag) => h('button', {
      type: 'button',
      class: 'chip',
      'aria-pressed': String(state.tags.has(tag)),
      onclick: () => toggle(tag),
    }, tr(tables.tags[tag]))),
    state.tags.size ? h('button', {
      type: 'button',
      class: 'chip',
      onclick: () => { state.tags.clear(); renderChips(); renderResults(); },
    }, `× ${t('clear_filters')}`) : null,
  ].filter(Boolean));
}

function renderResults() {
  if (!index.length) {
    resultsBox.replaceChildren(h('p', { class: 'status' }, t('no_recipes')));
    return;
  }
  const found = filterRecipes(index, state.query, state.tags)
    .sort((a, b) => normalize(tr(a.title)).localeCompare(normalize(tr(b.title))));
  resultsBox.replaceChildren(
    h('p', { class: 'muted small', 'aria-live': 'polite' }, count('count', found.length)),
    found.length
      ? h('ul', { class: 'cards' }, found.map(card))
      : h('p', { class: 'status' }, t('no_results')),
  );
}

function card(entry) {
  return h('li', { class: 'card' },
    h('a', { href: `recipe.html?id=${encodeURIComponent(entry.id)}` },
      entry.photo ? h('img', { src: entry.photo.src, alt: tr(entry.photo.alt), loading: 'lazy' }) : null,
      h('div', { class: 'body' },
        h('h2', {}, tr(entry.title)),
        entry.description ? h('p', {}, tr(entry.description)) : null,
        h('ul', { class: 'tags' }, entry.tags.map((tag) => h('li', {}, tr(tables.tags[tag])))))));
}
