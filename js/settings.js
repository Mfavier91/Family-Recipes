// Personal settings, stored in this browser's localStorage under one versioned key.
// Shape: {version: 1, lang, speeds: {actionId: seconds}, equipment: [ids], pans: [...]}

const KEY = 'recipes.settings.v1';

const defaults = () => ({ version: 1, lang: null, speeds: {}, equipment: [], pans: [] });

const isPos = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;

function sanitizePan(p) {
  if (!p || typeof p !== 'object' || typeof p.id !== 'string') return null;
  const label = typeof p.label === 'string' ? p.label.slice(0, 80) : '';
  if (p.shape === 'round' && isPos(p.d_cm)) return { id: p.id, label, shape: 'round', d_cm: p.d_cm };
  if (p.shape === 'rect' && isPos(p.w_cm) && isPos(p.l_cm)) {
    return { id: p.id, label, shape: 'rect', w_cm: p.w_cm, l_cm: p.l_cm };
  }
  return null;
}

// Validate an untrusted settings object (e.g. from an imported file). Throws if unusable.
export function sanitize(obj) {
  if (!obj || typeof obj !== 'object' || obj.version !== 1) throw new Error('Invalid settings');
  const s = defaults();
  if (obj.lang === 'it' || obj.lang === 'en') s.lang = obj.lang;
  if (obj.speeds && typeof obj.speeds === 'object') {
    for (const [id, sec] of Object.entries(obj.speeds)) if (isPos(sec)) s.speeds[id] = sec;
  }
  if (Array.isArray(obj.equipment)) s.equipment = obj.equipment.filter((x) => typeof x === 'string');
  if (Array.isArray(obj.pans)) s.pans = obj.pans.map(sanitizePan).filter(Boolean);
  return s;
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitize(JSON.parse(raw)) : defaults();
  } catch {
    return defaults();
  }
}

export function saveSettings(s) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

// Modify settings with a function and save: updateSettings(s => { s.lang = 'en'; })
export function updateSettings(fn) {
  const s = loadSettings();
  fn(s);
  saveSettings(s);
  return s;
}

// Settings as a short text code (base64 of the UTF-8 JSON), for copy/paste between devices.
export function toCode(s) {
  let bin = '';
  for (const byte of new TextEncoder().encode(JSON.stringify(s))) bin += String.fromCharCode(byte);
  return btoa(bin);
}

export function fromCode(code) {
  const bin = atob(code.replace(/\s+/g, ''));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return sanitize(JSON.parse(new TextDecoder().decode(bytes)));
}
