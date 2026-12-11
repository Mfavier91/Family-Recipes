// settings.html: personal speeds, equipment, pans, and moving settings between devices.

import { h, positive } from './dom.js';
import { t, tr, plural } from './i18n.js';
import { initPage } from './layout.js';
import { loadTables } from './data.js';
import { loadSettings, saveSettings, updateSettings, sanitize, toCode, fromCode } from './settings.js';
import { describePan } from './scaling.js';
import { formatDuration } from './timing.js';
import { normalize } from './search.js';
import { getToken, setToken, checkAccess, REPO } from './github.js';

const app = document.getElementById('app');
let tables = null;
let error = null;
let statusBox;
let newPanShape = 'round';

const redraw = initPage('settings', render);

loadTables()
  .then((tb) => { tables = tb; })
  .catch((e) => { error = e; })
  .finally(render);

const byName = (table) => Object.entries(table)
  .sort(([, a], [, b]) => normalize(tr(a.name)).localeCompare(normalize(tr(b.name))));

function render() {
  document.title = `${t('nav_settings')} · ${t('site_title')}`;
  if (error) { app.replaceChildren(h('p', { class: 'error' }, t('error_load'))); return; }
  if (!tables) { app.replaceChildren(h('p', { class: 'status' }, t('loading'))); return; }

  const settings = loadSettings();
  statusBox = h('p', { role: 'status' });
  app.replaceChildren(h('div', { class: 'settings' },
    h('h1', {}, t('nav_settings')),
    speedsSection(settings),
    equipmentSection(settings),
    pansSection(settings),
    backupSection(settings),
    githubSection(),
  ));
  if (location.hash === '#github') document.getElementById('github')?.scrollIntoView();
}

function say(key) {
  statusBox.textContent = t(key);
}

// ---------- speeds ----------

function speedsSection(settings) {
  return h('section', {},
    h('h2', {}, t('speeds_title')),
    h('p', { class: 'muted' }, t('speeds_help')),
    byName(tables.actions).map(([id, a]) => h('div', { class: 'row' },
      h('label', { for: `speed-${id}` }, tr(a.name),
        h('span', { class: 'muted small' }, ` · ${t('per_unit', { unit: plural(a.unit, 1) })}`)),
      h('span', {},
        h('input', {
          id: `speed-${id}`,
          type: 'number', inputmode: 'decimal', min: '1', step: 'any',
          value: settings.speeds[id] ?? '',
          placeholder: a.default_s,
          oninput: (e) => updateSettings((s) => {
            const v = positive(e.target.value);
            if (v) s.speeds[id] = v; else delete s.speeds[id];
          }),
        }),
        h('span', { class: 'muted small default' }, t('default_value', { v: formatDuration(a.default_s) }))),
    )),
  );
}

// ---------- equipment ----------

function equipmentSection(settings) {
  return h('section', {},
    h('h2', {}, t('equipment_title')),
    h('p', { class: 'muted' }, t('equipment_help')),
    byName(tables.equipment).map(([id, eq]) => h('label', { class: 'check' },
      h('input', {
        type: 'checkbox',
        checked: settings.equipment.includes(id),
        onchange: (e) => updateSettings((s) => {
          s.equipment = s.equipment.filter((x) => x !== id);
          if (e.target.checked) s.equipment.push(id);
        }),
      }),
      tr(eq.name))),
  );
}

// ---------- pans ----------

function pansSection(settings) {
  const dims = newPanShape === 'round'
    ? [h('label', {}, t('diameter'), h('input', { name: 'd', type: 'number', min: '1', step: 'any', required: true }))]
    : [h('label', {}, t('width'), h('input', { name: 'w', type: 'number', min: '1', step: 'any', required: true })),
      h('label', {}, t('length'), h('input', { name: 'l', type: 'number', min: '1', step: 'any', required: true }))];

  return h('section', {},
    h('h2', {}, t('pans_title')),
    h('p', { class: 'muted' }, t('pans_help')),
    settings.pans.length
      ? settings.pans.map((p) => h('div', { class: 'row' },
        h('span', {}, p.label || describePan(p), p.label ? h('span', { class: 'muted' }, ` · ${describePan(p)}`) : null),
        h('button', {
          type: 'button',
          onclick: () => { updateSettings((s) => { s.pans = s.pans.filter((x) => x.id !== p.id); }); render(); },
        }, t('remove'))))
      : h('p', { class: 'muted small' }, t('no_pans_yet')),
    h('form', { onsubmit: addPan },
      h('label', {}, t('pan_name'), h('input', { name: 'label', type: 'text', maxlength: '80', placeholder: t('pan_name_placeholder') })),
      h('label', {}, t('shape'), h('select', {
        name: 'shape',
        onchange: (e) => { newPanShape = e.target.value; render(); },
      },
      h('option', { value: 'round', selected: newPanShape === 'round' }, t('shape_round')),
      h('option', { value: 'rect', selected: newPanShape === 'rect' }, t('shape_rect')))),
      dims,
      h('button', { type: 'submit', class: 'primary' }, t('add_pan')),
    ),
  );
}

function addPan(e) {
  e.preventDefault();
  const f = new FormData(e.target);
  const pan = { id: `pan-${Date.now().toString(36)}`, label: String(f.get('label') ?? '').trim(), shape: newPanShape };
  if (newPanShape === 'round') pan.d_cm = positive(f.get('d'));
  else { pan.w_cm = positive(f.get('w')); pan.l_cm = positive(f.get('l')); }
  if (Object.values(pan).some((v) => v === null)) return;
  updateSettings((s) => { s.pans.push(pan); });
  render();
}

// ---------- export / import ----------

function backupSection(settings) {
  const codeBox = h('textarea', { placeholder: t('code_placeholder'), 'aria-label': t('code_placeholder') });

  const applyImported = (s) => {
    saveSettings(s);
    redraw();  // language may have changed: redraw header too
    say('imported');
  };

  const fileInput = h('input', {
    type: 'file', accept: 'application/json,.json', hidden: true,
    onchange: async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try { applyImported(sanitize(JSON.parse(await file.text()))); } catch { say('import_error'); }
    },
  });

  return h('section', {},
    h('h2', {}, t('backup_title')),
    h('p', { class: 'muted' }, t('backup_help')),
    h('div', { class: 'actions' },
      h('button', { type: 'button', onclick: () => downloadSettings(settings) }, t('export_file')),
      h('button', { type: 'button', onclick: () => fileInput.click() }, t('import_file')),
      fileInput,
      h('button', {
        type: 'button',
        onclick: async () => {
          const code = toCode(loadSettings());
          codeBox.value = code;
          try { await navigator.clipboard.writeText(code); say('copied'); } catch { codeBox.select(); say('copy_failed'); }
        },
      }, t('copy_code')),
    ),
    codeBox,
    h('div', { class: 'actions' },
      h('button', {
        type: 'button',
        onclick: () => {
          try { applyImported(fromCode(codeBox.value)); } catch { say('import_error'); }
        },
      }, t('apply_code'))),
    statusBox,
  );
}

function downloadSettings(settings) {
  const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: 'family-recipes-settings.json' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------- GitHub token for proposals ----------

function githubSection() {
  const status = h('p', { role: 'status' });
  const input = h('input', {
    type: 'password', autocomplete: 'off', spellcheck: 'false', 'aria-label': t('gh_token'),
    placeholder: getToken() ? t('gh_token_saved') : 'github_pat_… / ghp_…',
  });
  const verify = async () => {
    status.textContent = t('loading');
    try {
      const { login, canPush } = await checkAccess();
      status.textContent = t(canPush ? 'gh_ok' : 'gh_no_push', { login });
    } catch (e) {
      status.textContent = e.code === 'no_token' ? t('gh_none') : e.status === 401 ? t('gh_bad') : t('err_send', { msg: e.message });
    }
  };
  return h('section', { id: 'github' },
    h('h2', {}, t('gh_title')),
    h('p', { class: 'muted' }, t('gh_help')),
    h('p', { class: 'muted small' },
      h('a', { href: `https://github.com/${REPO}/blob/main/docs/EDITING.md`, target: '_blank', rel: 'noopener noreferrer' }, t('gh_guide'))),
    h('div', { class: 'actions' },
      input,
      h('button', { type: 'button', class: 'primary', onclick: () => { if (!input.value.trim()) return; setToken(input.value); input.value = ''; input.placeholder = t('gh_token_saved'); verify(); } }, t('gh_save')),
      h('button', { type: 'button', onclick: verify }, t('gh_check')),
      h('button', { type: 'button', onclick: () => { setToken(''); input.placeholder = 'github_pat_… / ghp_…'; status.textContent = t('gh_removed'); } }, t('gh_remove'))),
    status,
  );
}
