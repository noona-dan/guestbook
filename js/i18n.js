var NANNI_LANG_KEY = 'nanni-rec-lang';
function pickLang(value, lang, base) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  return value[lang] || value[base || 'en'] || value.en || value.es || '';
}
function attrEsc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/'/g, '&#039;');
}
function getSiteLang() {
  var saved = null;
  try {
    saved = localStorage.getItem(NANNI_LANG_KEY);
  } catch (e) {}
  return saved === 'es' ? 'es' : 'en';
}
function setSiteLang(lang) {
  try {
    localStorage.setItem(NANNI_LANG_KEY, lang);
  } catch (e) {}
}
