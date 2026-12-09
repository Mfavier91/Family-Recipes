// Interface strings and language helpers. Recipe content carries its own
// {it, en} texts; use tr() for those and t() for interface strings.

const STRINGS = {
  it: {
    site_title: 'Ricette di famiglia',
    nav_recipes: 'Ricette',
    nav_settings: 'Impostazioni',
    switch_lang: 'Switch to English',
    loading: 'Caricamento…',
    error_load: 'Impossibile caricare i dati.',
    error_index: 'Manca l’indice delle ricette: esegui python3 tools/build_index.py.',
    not_found: 'Ricetta non trovata.',

    search_label: 'Cerca',
    search_placeholder: 'Cerca per nome, ingrediente, tag…',
    filter_tags: 'Filtra per tag',
    clear_filters: 'Azzera filtri',
    count_one: '{n} ricetta',
    count_other: '{n} ricette',
    no_results: 'Nessuna ricetta trovata.',
    no_recipes: 'Ancora nessuna ricetta.',

    back: '← Tutte le ricette',
    unreviewed: 'Traduzione da rivedere',
    keep_awake: 'Tieni lo schermo acceso',
    scale_title: 'Quantità',
    mode_servings: 'Porzioni',
    mode_ingredient: 'Un ingrediente',
    mode_pan: 'Teglia',
    mode_yield: 'Quantità totale',
    servings_label: 'Porzioni',
    fewer: 'Meno',
    more: 'Più',
    ingredient_label: 'Ingrediente',
    amount_label: 'Grammi',
    yield_label: 'Totale (g)',
    your_pan: 'La tua teglia',
    recipe_pan: 'Teglia della ricetta: {pan}',
    no_pans: 'Aggiungi le tue teglie nelle impostazioni.',
    factor: '{f} rispetto alla ricetta originale · circa {amount}',
    times_title: 'Tempi',
    time_total: 'Totale',
    time_active: 'Di lavoro',
    time_passive: 'Di attesa',
    uses_your_speeds: 'Calcolato con i tuoi tempi personali.',
    equipment_title: 'Attrezzatura',
    not_owned: 'non ce l’hai',
    ingredients_title: 'Ingredienti',
    steps_title: 'Procedimento',
    hands_on: '{t} di lavoro',
    to_taste: 'q.b.',
    estimated: 'Peso stimato dalla quantità originale',
    original_label: 'originale: {text}',
    original_time: 'Testo originale (per {amount}): «{text}»',
    time_standard: 'Standard',
    time_yours: 'Con i tuoi tempi',
    set_speeds: 'Imposta i tuoi tempi',
    times_note: 'I tempi di attesa vengono dal testo originale (per {amount}) dove indicati, altrimenti sono stime, e non cambiano con le quantità. I tempi di lavoro sono stime che crescono con le quantità.',
    tips_title: 'Consigli e note',
    source_title: 'Fonte',
    source_dead: '{host} (sito non più disponibile)',
    waiting: '{t} di attesa',

    speeds_title: 'I tuoi tempi',
    speeds_help: 'Quanto ci metti per ogni operazione, in secondi per unità. Lascia vuoto per usare il valore predefinito.',
    per_unit: 'secondi per {unit}',
    default_value: 'predefinito: {v}',
    equipment_help: 'Spunta quello che hai in cucina: le ricette segnaleranno ciò che ti manca.',
    pans_title: 'Le tue teglie',
    pans_help: 'Servono per adattare le dosi alla tua teglia.',
    pan_name: 'Nome',
    pan_name_placeholder: 'es. Tortiera della nonna',
    shape: 'Forma',
    shape_round: 'Rotonda',
    shape_rect: 'Rettangolare',
    diameter: 'Diametro (cm)',
    width: 'Larghezza (cm)',
    length: 'Lunghezza (cm)',
    add_pan: 'Aggiungi teglia',
    remove: 'Rimuovi',
    no_pans_yet: 'Nessuna teglia salvata.',
    backup_title: 'Sposta le impostazioni',
    backup_help: 'Le impostazioni restano in questo browser. Per usarle su un altro dispositivo, scarica il file o copia il codice e caricalo lì.',
    export_file: 'Scarica file',
    import_file: 'Carica file',
    copy_code: 'Copia codice',
    apply_code: 'Applica codice',
    code_placeholder: 'Incolla qui un codice di impostazioni',
    copied: 'Codice copiato.',
    copy_failed: 'Copia non riuscita: seleziona il codice qui sotto e copialo a mano.',
    imported: 'Impostazioni importate.',
    import_error: 'File o codice non valido.',
  },
  en: {
    site_title: 'Family recipes',
    nav_recipes: 'Recipes',
    nav_settings: 'Settings',
    switch_lang: 'Passa all’italiano',
    loading: 'Loading…',
    error_load: 'Could not load the data.',
    error_index: 'The recipe index is missing: run python3 tools/build_index.py.',
    not_found: 'Recipe not found.',

    search_label: 'Search',
    search_placeholder: 'Search by name, ingredient, tag…',
    filter_tags: 'Filter by tag',
    clear_filters: 'Clear filters',
    count_one: '{n} recipe',
    count_other: '{n} recipes',
    no_results: 'No recipes found.',
    no_recipes: 'No recipes yet.',

    back: '← All recipes',
    unreviewed: 'Translation not yet reviewed',
    keep_awake: 'Keep screen on',
    scale_title: 'Amounts',
    mode_servings: 'Servings',
    mode_ingredient: 'One ingredient',
    mode_pan: 'Pan',
    mode_yield: 'Total amount',
    servings_label: 'Servings',
    fewer: 'Fewer',
    more: 'More',
    ingredient_label: 'Ingredient',
    amount_label: 'Grams',
    yield_label: 'Total (g)',
    your_pan: 'Your pan',
    recipe_pan: 'Recipe pan: {pan}',
    no_pans: 'Add your pans in Settings.',
    factor: '{f} the original recipe · about {amount}',
    times_title: 'Time',
    time_total: 'Total',
    time_active: 'Hands-on',
    time_passive: 'Waiting',
    uses_your_speeds: 'Calculated with your personal speeds.',
    equipment_title: 'Equipment',
    not_owned: 'not in your kitchen',
    ingredients_title: 'Ingredients',
    steps_title: 'Method',
    hands_on: '{t} hands-on',
    to_taste: 'to taste',
    estimated: 'Weight estimated from the original amount',
    original_label: 'original: {text}',
    original_time: 'Original text (for {amount}): «{text}»',
    time_standard: 'Standard',
    time_yours: 'With your speeds',
    set_speeds: 'Set your speeds',
    times_note: 'Waiting times come from the original text (for {amount}) where given, otherwise they are estimates, and do not change with quantities. Hands-on times are estimates that grow with quantities.',
    tips_title: 'Tips and notes',
    source_title: 'Source',
    source_dead: '{host} (site no longer available)',
    waiting: '{t} waiting',

    speeds_title: 'Your speeds',
    speeds_help: 'How long each task takes you, in seconds per unit. Leave empty to use the default.',
    per_unit: 'seconds per {unit}',
    default_value: 'default: {v}',
    equipment_help: 'Tick what you have in your kitchen: recipes will flag what you are missing.',
    pans_title: 'Your pans',
    pans_help: 'Used to adapt amounts to your pan.',
    pan_name: 'Name',
    pan_name_placeholder: 'e.g. Grandma’s cake tin',
    shape: 'Shape',
    shape_round: 'Round',
    shape_rect: 'Rectangular',
    diameter: 'Diameter (cm)',
    width: 'Width (cm)',
    length: 'Length (cm)',
    add_pan: 'Add pan',
    remove: 'Remove',
    no_pans_yet: 'No pans saved.',
    backup_title: 'Move your settings',
    backup_help: 'Settings stay in this browser. To use them on another device, download the file or copy the code and load it there.',
    export_file: 'Download file',
    import_file: 'Load file',
    copy_code: 'Copy code',
    apply_code: 'Apply code',
    code_placeholder: 'Paste a settings code here',
    copied: 'Code copied.',
    copy_failed: 'Copy failed: select the code below and copy it by hand.',
    imported: 'Settings imported.',
    import_error: 'Invalid file or code.',
  },
};

export const LANGS = ['it', 'en'];
let lang = 'it';

export const getLang = () => lang;

export function setLang(next) {
  lang = LANGS.includes(next) ? next : 'it';
  document.documentElement.lang = lang;
}

// Interface string, with {name} placeholders filled from vars.
export function t(key, vars = {}) {
  const s = STRINGS[lang][key] ?? STRINGS.it[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

// Pick the current language from a {it, en} object.
export function tr(text) {
  if (!text) return '';
  return text[lang] ?? text.it ?? text.en ?? '';
}

// Choose singular or plural from a {it: [one, other], en: [...]} pair.
export function plural(pair, n) {
  const forms = pair[lang] ?? pair.it;
  return n > 1 ? forms[1] : forms[0];
}

export function count(key, n) {
  return t(n === 1 ? `${key}_one` : `${key}_other`, { n });
}

export function formatNumber(x, maxFraction = 0) {
  return new Intl.NumberFormat(lang === 'it' ? 'it-IT' : 'en-GB', {
    maximumFractionDigits: maxFraction,
  }).format(x);
}
