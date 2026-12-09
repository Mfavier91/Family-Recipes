// Shared page setup: language, header with navigation and language toggle.

import { h } from './dom.js';
import { t, getLang, setLang } from './i18n.js';
import { loadSettings, updateSettings } from './settings.js';

function browserLang() {
  return (navigator.language ?? '').toLowerCase().startsWith('it') ? 'it' : 'en';
}

// `current` is 'list' | 'recipe' | 'settings'; `render` redraws the page body.
// Returns a function that redraws header and body (e.g. after importing settings).
export function initPage(current, render) {
  setLang(loadSettings().lang ?? browserLang());
  const header = document.querySelector('header.site');

  const navLink = (href, key, page) =>
    h('a', { href, 'aria-current': page === current ? 'page' : null }, t(key));

  function toggleLang() {
    const next = getLang() === 'it' ? 'en' : 'it';
    updateSettings((s) => { s.lang = next; });
    setLang(next);
    redraw();
  }

  function redraw() {
    setLang(loadSettings().lang ?? getLang());
    header.replaceChildren(
      h('a', { class: 'brand', href: 'index.html' }, t('site_title')),
      h('nav', {}, navLink('index.html', 'nav_recipes', 'list'), navLink('settings.html', 'nav_settings', 'settings')),
      h('button', { type: 'button', onclick: toggleLang, title: t('switch_lang'), 'aria-label': t('switch_lang') },
        getLang() === 'it' ? 'EN' : 'IT'),
    );
    render();
  }

  redraw();
  return redraw;
}
