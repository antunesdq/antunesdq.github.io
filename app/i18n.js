// Picks the page language and loads its dictionary. English is the source text; a dictionary maps
// each English string to its translation, and anything missing falls back to English.
(() => {
  const LANGS = [['en', 'EN', 'us', 'English'], ['pt', 'PT', 'brazil', 'Português'], ['es', 'ES', 'spain', 'Español'], ['zh', 'CH', 'china', '中文'], ['de', 'DE', 'germany', 'Deutsch'], ['sv', 'SE', 'sweden', 'Svenska']]; // code, label, flag image, own name
  const LOCALE = { en: 'en-GB', pt: 'pt-BR', es: 'es', zh: 'zh-Hans', de: 'de', sv: 'sv' };
  let lang = 'en';
  try {
    const saved = localStorage.getItem('lang'), nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    lang = LANGS.some(l => l[0] === saved) ? saved : LANGS.some(l => l[0] === nav) ? nav : 'en';
  } catch (e) {}
  document.documentElement.lang = LOCALE[lang];
  window.I18N = { lang, locale: LOCALE[lang], langs: LANGS, dict: {} };
  window.t = s => (window.I18N.dict[s] !== undefined ? window.I18N.dict[s] : s);
  if (lang !== 'en') document.write('<script src="app/i18n/' + lang + '.js"><\/script>');
})();
