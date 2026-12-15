/**
 * Boquetron — Image Modal / Lightbox for blog posts
 * Expands post images on tap/click (or Enter/Space) with 2.2x touch pan-and-zoom for schematics.
 */
(function () {
  var IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|svg|avif|bmp)(\?.*)?(#.*)?$/i;
  var ZOOM_FACTOR = 2.2;

  var I18N = {
    en: {
      zoomHint: 'Tap or click to enlarge',
      zoomInLabel: 'Zoom in (2.2x)',
      zoomOutLabel: 'Reset zoom (1x)',
      closeLabel: 'Close expanded image (Esc)',
      dialogLabel: 'Expanded image view'
    },
    es: {
      zoomHint: 'Toca o haz clic para ampliar',
      zoomInLabel: 'Ampliar detalle (2.2x)',
      zoomOutLabel: 'Restablecer zoom (1x)',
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
    var stage = null;
    var modalImg = null;
    var modalCaption = null;
    var zoomBtn = null;
    var closeBtn = null;
    var lastFocusedEl = null;
    var clearSrcTimer = null;
    var isZoomed = false;
    var pointerStart = null;

    function updateZoomButtonUI() {
      if (!zoomBtn) return;
      var strings = getStrings();
      var label = isZoomed ? strings.zoomOutLabel : strings.zoomInLabel;
      zoomBtn.setAttribute('aria-label', label);
      zoomBtn.setAttribute('title', label);
      zoomBtn.setAttribute('aria-pressed', isZoomed ? 'true' : 'false');
      zoomBtn.innerHTML = isZoomed
        ? '<i class="fas fa-search-minus" aria-hidden="true"></i>'
        : '<i class="fas fa-search-plus" aria-hidden="true"></i>';
    }

    function setZoomState(enable, clientX, clientY) {
      if (!modal || !stage || !modalImg) return;

      if (!enable) {
        isZoomed = false;
        modal.classList.remove('is-zoomed');
        modalImg.style.width = '';
        modalImg.style.maxWidth = '';
        modalImg.style.maxHeight = '';
        stage.scrollLeft = 0;
        stage.scrollTop = 0;
        updateZoomButtonUI();
        return;
      }

      var rect = modalImg.getBoundingClientRect();
      var baseWidth = rect.width || 340;
      var relX = 0.5;
      var relY = 0.5;

      if (typeof clientX === 'number' && typeof clientY === 'number' && rect.width > 0 && rect.height > 0) {
        relX = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        relY = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      }

      isZoomed = true;
      modal.classList.add('is-zoomed');
      var targetWidth = Math.round(baseWidth * ZOOM_FACTOR);
      modalImg.style.width = targetWidth + 'px';
      modalImg.style.maxWidth = 'none';
      modalImg.style.maxHeight = 'none';
      updateZoomButtonUI();

      requestAnimationFrame(function () {
        var maxScrollX = stage.scrollWidth - stage.clientWidth;
        var maxScrollY = stage.scrollHeight - stage.clientHeight;
        if (maxScrollX > 0) {
          stage.scrollLeft = Math.round(relX * stage.scrollWidth - stage.clientWidth / 2);
        }
        if (maxScrollY > 0) {
          stage.scrollTop = Math.round(relY * stage.scrollHeight - stage.clientHeight / 2);
        }
      });
    }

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

      var toolbar = document.createElement('div');
      toolbar.className = 'boquetron-modal-toolbar';

      zoomBtn = document.createElement('button');
      zoomBtn.type = 'button';
      zoomBtn.className = 'boquetron-modal-btn boquetron-modal-zoom';

      closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'boquetron-modal-btn boquetron-modal-close';
      closeBtn.setAttribute('aria-label', strings.closeLabel);
      closeBtn.setAttribute('title', strings.closeLabel);
      closeBtn.innerHTML = '<span aria-hidden="true">&times;</span>';

      toolbar.appendChild(zoomBtn);
      toolbar.appendChild(closeBtn);

      var contentWrap = document.createElement('div');
      contentWrap.className = 'boquetron-modal-content';

      stage = document.createElement('div');
      stage.className = 'boquetron-modal-stage';

      modalImg = document.createElement('img');
      modalImg.className = 'boquetron-modal-img';
      modalImg.alt = '';
      modalImg.draggable = false;

      modalCaption = document.createElement('div');
      modalCaption.className = 'boquetron-modal-caption';

      stage.appendChild(modalImg);
      contentWrap.appendChild(stage);
      contentWrap.appendChild(modalCaption);
      modal.appendChild(toolbar);
      modal.appendChild(contentWrap);
      document.body.appendChild(modal);

      updateZoomButtonUI();

      zoomBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        setZoomState(!isZoomed);
      });

      closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        closeModal();
      });

      modalImg.addEventListener('pointerdown', function (e) {
        pointerStart = { x: e.clientX, y: e.clientY };
      });

      modalImg.addEventListener('click', function (e) {
        e.stopPropagation();
        if (pointerStart) {
          var dx = Math.abs(e.clientX - pointerStart.x);
          var dy = Math.abs(e.clientY - pointerStart.y);
          pointerStart = null;
          if (dx > 8 || dy > 8) return;
        }
        setZoomState(!isZoomed, e.clientX, e.clientY);
      });

      modal.addEventListener('click', function (e) {
        if (e.target.closest('.boquetron-modal-toolbar')) return;
        if (e.target.closest('.boquetron-modal-stage') && isZoomed) return;
        if (e.target === modalImg) return;
        if (e.target.closest('.boquetron-modal-caption a')) return;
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
        updateZoomButtonUI();
      }

      var zoomables = document.querySelectorAll('.boquetron-zoomable[data-auto-title="true"]');
      for (var i = 0; i < zoomables.length; i++) {
        zoomables[i].setAttribute('title', strings.zoomHint);
      }
    }

    function openModal(src, altText, captionHtml, triggerEl) {
      if (!src) return;
      ensureModal();
      setZoomState(false);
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

      void modal.offsetWidth;
      modal.classList.add('is-open');

      closeBtn.focus({ preventScroll: true });

      if (captionHtml && window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
        window.MathJax.typesetPromise([modalCaption]);
      }
    }

    function closeModal() {
      if (!modal || !modal.classList.contains('is-open')) return;

      setZoomState(false);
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
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoomState(true);
      } else if (e.key === '-' || e.key === '0') {
        e.preventDefault();
        setZoomState(false);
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

    function attachZoomBadge(targetNode) {
      var parent = targetNode.parentNode;
      if (!parent || parent.classList.contains('boquetron-zoom-frame')) return;

      var frame = document.createElement('span');
      frame.className = 'boquetron-zoom-frame';
      parent.insertBefore(frame, targetNode);
      frame.appendChild(targetNode);

      var badge = document.createElement('span');
      badge.className = 'boquetron-zoom-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.innerHTML = '<i class="fas fa-search-plus"></i>';
      frame.appendChild(badge);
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

          attachZoomBadge(resolved.link || img);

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
