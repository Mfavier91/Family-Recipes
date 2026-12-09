// Quantities: exact grams first, then a rounded human suggestion (pieces or ml).
// No cups or imperial units, by design.

import { formatNumber, plural } from './i18n.js';

export function panArea(pan) {
  return pan.shape === 'round' ? Math.PI * (pan.d_cm / 2) ** 2 : pan.w_cm * pan.l_cm;
}

export function describePan(pan) {
  return pan.shape === 'round'
    ? `Ø ${formatNumber(pan.d_cm, 1)} cm`
    : `${formatNumber(pan.w_cm, 1)} × ${formatNumber(pan.l_cm, 1)} cm`;
}

// Exact amount: one decimal below 10 g, whole grams above.
export function formatGrams(g) {
  return `${formatNumber(g, g < 10 ? 1 : 0)} g`;
}

// Round to the nearest half (minimum ½) and write it as "2", "1½", "½".
export function formatHalves(x) {
  const r = Math.max(0.5, Math.round(x * 2) / 2);
  const whole = Math.floor(r);
  const half = r > whole ? '½' : '';
  return { text: whole ? `${whole}${half}` : half, value: r };
}

const SPOONS = {
  tbsp: { it: ['cucchiaio', 'cucchiai'], en: ['tbsp', 'tbsp'] },
  tsp: { it: ['cucchiaino', 'cucchiaini'], en: ['tsp', 'tsp'] },
};

// Unit for the suggestion: the line's own `unit` (taken from the original wording),
// otherwise pieces if the ingredient has a piece weight, otherwise ml if it has a density.
function suggestionUnit(def, unit) {
  if (unit) return unit;
  if (def.piece_g) return 'piece';
  if (def.density) return 'ml';
  return 'g';
}

// Suggested household amount for `grams` of an ingredient, or null if none applies.
export function suggestion(def, grams, unit) {
  switch (suggestionUnit(def, unit)) {
    case 'piece': {
      const { text, value } = formatHalves(grams / def.piece_g);
      return `≈ ${text} ${plural(def.piece, value)}`;
    }
    case 'tbsp':
    case 'tsp': {
      const u = suggestionUnit(def, unit);
      const { text, value } = formatHalves(grams / def[`${u}_g`]);
      return `≈ ${text} ${plural(SPOONS[u], value)}`;
    }
    case 'ml': {
      const ml = grams / def.density;
      const step = ml < 50 ? 1 : ml < 200 ? 5 : 10;
      return `≈ ${formatNumber(Math.max(1, Math.round(ml / step) * step))} ml`;
    }
    default:
      return null;
  }
}
