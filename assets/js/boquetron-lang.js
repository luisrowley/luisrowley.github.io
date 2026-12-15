/**
 * Boquetron — Bilingual language switcher (English / Spanish)
 * Defaults to English ('en') and persists the user's preference in localStorage.
 */
(function () {
  var STORAGE_KEY = 'boquetron-lang';

  function getActiveLang() {
    var attr = document.documentElement.getAttribute('data-lang');
    if (attr === 'es' || attr === 'en') {
      return attr;
    }
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'es' || saved === 'en') {
        return saved;
      }
    } catch (e) {}
    return 'en';
  }

  function applyLang(lang) {
    var normalized = lang === 'es' ? 'es' : 'en';
    document.documentElement.setAttribute('data-lang', normalized);
    document.documentElement.setAttribute('lang', normalized);

    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch (e) {}

    var titleEl = document.querySelector('title');
    if (titleEl) {
      var localizedTitle = titleEl.getAttribute('data-title-' + normalized);
      if (localizedTitle) {
        document.title = localizedTitle;
      }
    }

    var buttons = document.querySelectorAll('.lang-toggle-btn[data-set-lang]');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var isActive = btn.getAttribute('data-set-lang') === normalized;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }

    var searchInput = document.getElementById('nav-search-input');
    if (searchInput) {
      var localizedPlaceholder = searchInput.getAttribute('data-placeholder-' + normalized);
      if (localizedPlaceholder) {
        searchInput.setAttribute('placeholder', localizedPlaceholder);
      }
    }

    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
      window.MathJax.typesetPromise();
    }
  }

  function initLangSwitcher() {
    applyLang(getActiveLang());

    document.addEventListener('click', function (event) {
      var btn = event.target.closest('.lang-toggle-btn[data-set-lang]');
      if (!btn) return;
      event.preventDefault();
      var targetLang = btn.getAttribute('data-set-lang');
      applyLang(targetLang);
    });
  }

  window.setBoquetronLang = applyLang;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangSwitcher);
  } else {
    initLangSwitcher();
  }
})();

