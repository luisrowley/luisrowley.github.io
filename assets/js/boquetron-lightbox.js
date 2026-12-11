/**
 * Boquetron — Image Modal / Lightbox for blog posts
 * Expands post images on click (or Enter/Space) in a full-viewport modal.
 */
(function () {
  var IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|svg|avif|bmp)(\?.*)?(#.*)?$/i;

  var I18N = {
    en: {
      zoomHint: 'Click to enlarge',
      closeLabel: 'Close expanded image (Esc)',
      dialogLabel: 'Expanded image view'
    },
    es: {
      zoomHint: 'Haz clic para ampliar',
      closeLabel: 'Cerrar imagen ampliada (Esc)',
      dialogLabel: 'Vista ampliada de la imagen'
    }
  };

  function getLang() {
    return document.documentElement.getAttribute('data-lang') === 'es' ? 'es' : 'en';
  }

  function getStrings() {
    return I18N[getLang()];
  }

  function initLightbox() {
    var postContainers = document.querySelectorAll('.blog-post');
    if (!postContainers.length) return;

    var modal = null;
    var modalImg = null;
    var modalCaption = null;
    var closeBtn = null;
    var lastFocusedEl = null;
    var clearSrcTimer = null;

    function ensureModal() {
      if (modal) return;

      var strings = getStrings();

      modal = document.createElement('div');
      modal.id = 'boquetron-img-modal';
      modal.className = 'boquetron-img-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-hidden', 'true');
      modal.setAttribute('aria-label', strings.dialogLabel);

      closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'boquetron-modal-close';
      closeBtn.setAttribute('aria-label', strings.closeLabel);
      closeBtn.setAttribute('title', strings.closeLabel);
      closeBtn.innerHTML = '<span aria-hidden="true">&times;</span>';

      var contentWrap = document.createElement('div');
      contentWrap.className = 'boquetron-modal-content';

      modalImg = document.createElement('img');
      modalImg.className = 'boquetron-modal-img';
      modalImg.alt = '';

      modalCaption = document.createElement('div');
      modalCaption.className = 'boquetron-modal-caption';

      contentWrap.appendChild(modalImg);
      contentWrap.appendChild(modalCaption);
      modal.appendChild(closeBtn);
      modal.appendChild(contentWrap);
      document.body.appendChild(modal);

      closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        closeModal();
      });

      modal.addEventListener('click', function (e) {
        // Allow interacting with links or selecting text inside the caption
        if (e.target.closest('.boquetron-modal-caption a')) {
          return;
        }
        if (e.target.closest('.boquetron-modal-caption')) {
          var selection = window.getSelection ? String(window.getSelection()) : '';
          if (selection.length > 0) return;
        }
        closeModal();
      });
    }

    function syncModalLang() {
      var strings = getStrings();
      if (modal && closeBtn) {
        modal.setAttribute('aria-label', strings.dialogLabel);
        closeBtn.setAttribute('aria-label', strings.closeLabel);
        closeBtn.setAttribute('title', strings.closeLabel);
      }

      var zoomables = document.querySelectorAll('.boquetron-zoomable[data-auto-title="true"]');
      for (var i = 0; i < zoomables.length; i++) {
        zoomables[i].setAttribute('title', strings.zoomHint);
      }
    }

    function openModal(src, altText, captionHtml, triggerEl) {
      if (!src) return;
      ensureModal();
      syncModalLang();

      if (clearSrcTimer) {
        clearTimeout(clearSrcTimer);
        clearSrcTimer = null;
      }

      lastFocusedEl = triggerEl || document.activeElement;

      modalImg.src = src;
      modalImg.alt = altText || '';

      if (captionHtml) {
        modalCaption.innerHTML = captionHtml;
        modalCaption.hidden = false;
      } else if (altText) {
        modalCaption.textContent = altText;
        modalCaption.hidden = false;
      } else {
        modalCaption.textContent = '';
        modalCaption.hidden = true;
      }

      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('boquetron-modal-open');

      // Force reflow so the opening transition runs cleanly on first mount
      void modal.offsetWidth;
      modal.classList.add('is-open');

      closeBtn.focus({ preventScroll: true });

      if (captionHtml && window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
        window.MathJax.typesetPromise([modalCaption]);
      }
    }

    function closeModal() {
      if (!modal || !modal.classList.contains('is-open')) return;

      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('boquetron-modal-open');

      clearSrcTimer = setTimeout(function () {
        if (modal && !modal.classList.contains('is-open')) {
          modalImg.removeAttribute('src');
        }
      }, 220);

      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus({ preventScroll: true });
      }
      lastFocusedEl = null;
    }

    document.addEventListener('keydown', function (e) {
      if (!modal || !modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      } else if (e.key === 'Tab') {
        var focusables = modal.querySelectorAll('button, a[href]');
        if (focusables.length === 1) {
          e.preventDefault();
          closeBtn.focus();
        }
      }
    });

    function resolveImageTarget(img) {
      if (img.classList.contains('no-lightbox') || img.hasAttribute('data-no-lightbox')) {
        return null;
      }

      var link = img.closest('a');
      var targetSrc = img.getAttribute('data-full-src') || img.currentSrc || img.getAttribute('src');

      if (link) {
        var href = link.getAttribute('href') || '';
        if (link.hasAttribute('data-no-lightbox')) return null;
        if (link.hasAttribute('data-lightbox') || IMAGE_EXT_RE.test(href)) {
          targetSrc = link.href;
        } else {
          // Image is wrapped in a normal navigation link; preserve link behavior
          return null;
        }
      }

      var figure = img.closest('figure');
      var figcaption = figure ? figure.querySelector('figcaption') : null;
      var captionHtml = figcaption ? figcaption.innerHTML.trim() : '';

      return {
        src: targetSrc,
        alt: img.getAttribute('alt') || '',
        captionHtml: captionHtml,
        link: link
      };
    }

    var strings = getStrings();
    for (var c = 0; c < postContainers.length; c++) {
      var imgs = postContainers[c].querySelectorAll('img');
      for (var i = 0; i < imgs.length; i++) {
        (function (img) {
          var resolved = resolveImageTarget(img);
          if (!resolved) return;

          img.classList.add('boquetron-zoomable');

          if (!img.hasAttribute('title')) {
            img.setAttribute('data-auto-title', 'true');
            img.setAttribute('title', strings.zoomHint);
          }

          if (resolved.link) {
            resolved.link.classList.add('boquetron-zoomable-link');
            resolved.link.addEventListener('click', function (e) {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              var latest = resolveImageTarget(img);
              if (latest) {
                openModal(latest.src, latest.alt, latest.captionHtml, resolved.link);
              }
            });
          } else {
            if (!img.hasAttribute('tabindex')) {
              img.setAttribute('tabindex', '0');
            }
            img.setAttribute('role', 'button');
            img.setAttribute('aria-haspopup', 'dialog');

            img.addEventListener('click', function () {
              var latest = resolveImageTarget(img);
              if (latest) {
                openModal(latest.src, latest.alt, latest.captionHtml, img);
              }
            });

            img.addEventListener('keydown', function (e) {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                var latest = resolveImageTarget(img);
                if (latest) {
                  openModal(latest.src, latest.alt, latest.captionHtml, img);
                }
              }
            });
          }
        })(imgs[i]);
      }
    }

    if (typeof MutationObserver !== 'undefined') {
      var observer = new MutationObserver(syncModalLang);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-lang']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLightbox);
  } else {
    initLightbox();
  }
})();

