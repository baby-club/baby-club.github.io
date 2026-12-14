/* =========================================================================
   Страница «Материалы»: выводит карточки из data/materials.json
   и открывает подробный материал в модальном окне.
   Править этот файл для добавления тем не нужно — только data/materials.json
   (через Pages CMS, поля описаны в .pages.yml).
   ========================================================================= */
(function () {
  'use strict';

  var materials = [];

  var grid = document.getElementById('cards');
  var dialog = document.getElementById('material-dialog');
  var dialogBody = document.getElementById('material-dialog-body');
  var lastTrigger = null;

  /* Экранирование текста для безопасной вставки */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function photo(src, alt, extraClass) {
    return '<figure class="photo ' + (extraClass || '') + '">' +
      '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">' +
      '</figure>';
  }

  /* ---------- Карточки ---------- */
  function renderCards() {
    grid.innerHTML = materials.map(function (m) {
      var tags = (m.tags || []).map(function (t) {
        return '<span class="tag">' + esc(t) + '</span>';
      }).join('');
      if (m.paid && m.paid.title) tags += '<span class="tag tag--accent">Есть расширенная версия</span>';

      return '<button type="button" class="card" data-id="' + esc(m.id) + '" aria-haspopup="dialog">' +
        photo(m.cover, '', '') +
        '<span class="card__body">' +
          '<span class="card__title">' + esc(m.title) + '</span>' +
          '<span class="card__subtitle">' + esc(m.subtitle) + '</span>' +
          '<span class="card__meta">' + tags + '</span>' +
        '</span>' +
      '</button>';
    }).join('');
  }

  /* ---------- Блоки бесплатного материала ---------- */
  function placeholder(text) {
    return '<div class="embed" style="display:grid;place-items:center">' +
      '<span class="muted">' + esc(text) + '</span></div>';
  }

  function renderBlock(b) {
    var head = b.title ? '<h3>' + esc(b.title) + '</h3>' : '';
    var inner = '';

    switch (b.type) {
      case 'text':
        // html пишется владельцем сайта в редакторе, поэтому вставляется как есть
        inner = '<div class="material__text">' + (b.html || '') + '</div>';
        break;

      case 'video':
        if (b.file) {
          inner = '<div class="embed"><video controls preload="none" playsinline' +
            (b.poster ? ' poster="' + esc(b.poster) + '"' : '') + '>' +
            '<source src="' + esc(b.file) + '"></video></div>';
        } else if (b.src) {
          inner = '<div class="embed"><iframe src="' + esc(b.src) + '" loading="lazy" ' +
            'title="' + esc(b.title || 'Видео') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" ' +
            'allowfullscreen></iframe></div>';
        } else {
          inner = placeholder('Здесь будет видео');
        }
        break;

      case 'presentation':
        inner = b.src
          ? '<div class="embed"><iframe src="' + esc(b.src) + '" loading="lazy" title="' +
            esc(b.title || 'Презентация') + '" allowfullscreen></iframe></div>'
          : placeholder('Здесь будет презентация');
        break;

      case 'gallery':
        inner = '<div class="material__gallery">' + (b.images || []).map(function (img) {
          return photo(img.src, img.alt, 'photo--square');
        }).join('') + '</div>';
        break;

      case 'file':
        if (!b.href) { inner = '<p class="muted">Файл скоро появится</p>'; break; }
        inner = '<a class="file-link" href="' + esc(b.href) + '" target="_blank" rel="noopener">' +
          '<span class="file-link__icon">PDF</span><span>' + esc(b.label || 'Открыть файл') + '</span></a>';
        break;
    }
    return '<section class="material__section">' + head + inner + '</section>';
  }

  /* ---------- Блок платного расширения ---------- */
  function renderOffer(p) {
    if (!p || !p.title) return '';
    var url = p.buyUrl;
    var ready = url && url !== '#';
    var includes = (p.includes || []).map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('');

    var button = ready
      ? '<a class="btn" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(p.buttonText || 'Купить') + '</a>'
      : '<span class="btn" aria-disabled="true" style="opacity:.6;cursor:default">Скоро</span>';

    return '<aside class="offer">' +
      '<div class="offer__label">Расширенный материал</div>' +
      '<h3>' + esc(p.title) + '</h3>' +
      (p.description ? '<p>' + esc(p.description) + '</p>' : '') +
      (includes ? '<p class="muted" style="margin-bottom:.5em">Что входит:</p><ul class="soft-list">' + includes + '</ul>' : '') +
      '<div class="offer__footer">' +
        '<span class="offer__price">' + esc(p.price || '') + '</span>' + button +
      '</div>' +
    '</aside>';
  }

  /* ---------- Модальное окно ---------- */
  function openMaterial(id, pushHash) {
    var m = materials.find(function (x) { return x.id === id; });
    if (!m) return;

    dialogBody.innerHTML =
      photo(m.cover, m.title, 'material__cover') +
      '<div class="material__content">' +
        '<span class="eyebrow">Бесплатный материал</span>' +
        '<h2 id="material-title">' + esc(m.title) + '</h2>' +
        '<p class="material__subtitle">' + esc(m.subtitle) + '</p>' +
        (m.free || []).map(renderBlock).join('') +
        renderOffer(m.paid) +
      '</div>';

    dialog.querySelector('.material-dialog__scroll').scrollTop = 0;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('dialog-open');
    if (pushHash) history.replaceState(null, '', '#' + id);
  }

  function closeMaterial() {
    if (dialog.open) dialog.close();
  }

  dialog.addEventListener('close', function () {
    document.body.classList.remove('dialog-open');
    dialogBody.innerHTML = ''; // останавливает видео
    history.replaceState(null, '', location.pathname + location.search);
    if (lastTrigger) lastTrigger.focus();
  });

  // Клик по фону закрывает окно
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) closeMaterial();
  });
  dialog.querySelector('.material-dialog__close').addEventListener('click', closeMaterial);

  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.card');
    if (!card) return;
    lastTrigger = card;
    openMaterial(card.dataset.id, true);
  });

  fetch('data/materials.json', { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (data) {
      materials = data.materials || [];
      renderCards();
      // Прямая ссылка на тему: materials.html#sleep
      if (location.hash.length > 1) openMaterial(decodeURIComponent(location.hash.slice(1)), false);
    })
    .catch(function (err) {
      console.error(err);
      grid.innerHTML = '<p class="muted">Не удалось загрузить материалы. Обновите страницу.</p>';
    });
})();
