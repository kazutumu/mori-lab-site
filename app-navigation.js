(() => {
const localLinks = Array.from(document.querySelectorAll('a[href]'), link => [link, link.getAttribute('href')]);
function updateNavigation(lang) {
  for (const [link, href] of localLinks) {
    if (/^(apps|notepad)\.html(?:#|$)/.test(href)) {
      link.setAttribute('href', lang === 'en' ? href.replace('.html', '.html?lang=en') : href);
    } else if (href === 'index.html') {
      link.setAttribute('href', lang === 'en' ? 'index.html#english' : href);
    } else if (href === 'toitoyohaku.html') {
      link.setAttribute('href', lang === 'en' ? 'toitoyohaku.html#english' : href);
    }
  }
}

  function syncNavigation(lang) {
    updateNavigation(lang);
    document.querySelectorAll('[data-en-label]').forEach(el => el.setAttribute('aria-label', el.getAttribute(lang === 'en' ? 'data-en-label' : 'data-ja-label')));
    document.querySelectorAll('[data-en-alt]').forEach(el => el.alt = el.getAttribute(lang === 'en' ? 'data-en-alt' : 'data-ja-alt'));
  }

  const startLanguage = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ja';
  if (startLanguage === 'en') setLanguage('en');
  syncNavigation(startLanguage);

  // apps.js handles the button and changes the document language first.
  document.querySelector('#language').addEventListener('click', () => {
    const lang = document.documentElement.lang;
    const url = new URL(location.href);
    if (lang === 'en') url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    history.replaceState(history.state, '', url);
    syncNavigation(lang);
  });
})();
