// Tiny DOM builder: h('a', {href: 'x', class: 'y'}, 'text', childNode, [more]).
// Text is always inserted as text, never as HTML.

const PROPS = new Set(['value', 'checked', 'selected', 'disabled']);

export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs ?? {})) {
    if (val == null || val === false) continue;
    if (key === 'class') el.className = val;
    else if (key.startsWith('on') && typeof val === 'function') el.addEventListener(key.slice(2), val);
    else if (PROPS.has(key)) el[key] = val;
    else el.setAttribute(key, val === true ? '' : String(val));
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    el.append(child instanceof Node ? child : String(child));
  }
  return el;
}

// Parse a positive number from an input value ("1,5" works too); null if invalid.
export function positive(value) {
  const n = Number(String(value).replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
}
