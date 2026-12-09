import { getLang } from './i18n.js';

// Time model: active time = fixed hands-on minutes + Σ (scaled units × personal seconds per unit).
// Passive time (baking, resting, simmering) stays fixed when scaling, for now:
// a quantity-dependent rule is still an open question (see CLAUDE.md).

export function stepTime(step, factor, actions, speeds) {
  const parts = (step.actions ?? []).map((a) => {
    const def = actions[a.action];
    const perUnit = speeds[a.action] ?? def.default_s;
    const units = a.units * factor;
    return { def, units, seconds: units * perUnit, personal: a.action in speeds };
  });
  const active = (step.active_min ?? 0) * 60 + parts.reduce((sum, p) => sum + p.seconds, 0);
  return { active, passive: (step.passive_min ?? 0) * 60, parts };
}

export function recipeTime(recipe, factor, actions, speeds) {
  const steps = recipe.steps.map((s) => stepTime(s, factor, actions, speeds));
  const active = steps.reduce((sum, s) => sum + s.active, 0);
  const passive = steps.reduce((sum, s) => sum + s.passive, 0);
  const personal = steps.some((s) => s.parts.some((p) => p.personal));
  return { steps, active, passive, total: active + passive, personal };
}

export function formatDuration(seconds) {
  if (seconds <= 0) return '0 min';
  const minutes = Math.max(1, Math.round(seconds / 60));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h >= 48) {
    const days = Math.round(h / 24);
    return getLang() === 'it' ? `${days} giorni` : `${days} days`;
  }
  if (!h) return `${m} min`;
  if (h >= 10) return `${Math.round(minutes / 60)} h`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
