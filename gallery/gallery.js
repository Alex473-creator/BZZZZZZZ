/* ==========================================================
   Steal and Deal Auto — галерея: лайтбокс
   ========================================================== */
(function () {
  'use strict';

  var figures = Array.prototype.slice.call(document.querySelectorAll('.masonry figure'));
  if (!figures.length) return;

  var box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Просмотр фотографии');
  box.innerHTML =
    '<button type="button" class="lb__close" aria-label="Закрыть">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>' +
    '</button>' +
    '<button type="button" class="lb__prev lb__nav" aria-label="Предыдущее фото">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>' +
    '</button>' +
    '<img class="lb__img" alt="">' +
    '<button type="button" class="lb__next lb__nav" aria-label="Следующее фото">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' +
    '</button>' +
    '<span class="lb__count"></span>';
  document.body.appendChild(box);

  var imgEl = box.querySelector('.lb__img');
  var countEl = box.querySelector('.lb__count');
  var prevBtn = box.querySelector('.lb__prev');
  var nextBtn = box.querySelector('.lb__next');
  var closeBtn = box.querySelector('.lb__close');

  var index = 0;
  var lastFocus = null;

  function show(i) {
    if (i < 0) i = 0;
    if (i > figures.length - 1) i = figures.length - 1;
    index = i;

    var src = figures[i].querySelector('img');
    imgEl.src = src.getAttribute('data-full') || src.src;
    imgEl.alt = src.alt || '';
    countEl.textContent = (i + 1) + ' / ' + figures.length;

    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === figures.length - 1;

    /* предзагрузка соседних кадров */
    [i + 1, i - 1].forEach(function (n) {
      if (n >= 0 && n < figures.length) {
        var s = figures[n].querySelector('img');
        var pre = new Image();
        pre.src = s.getAttribute('data-full') || s.src;
      }
    });
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.classList.add('is-open');
    document.body.classList.add('is-locked');
    window.requestAnimationFrame(function () { box.classList.add('is-in'); });
    closeBtn.focus();
  }

  function close() {
    box.classList.remove('is-in');
    document.body.classList.remove('is-locked');
    setTimeout(function () {
      box.classList.remove('is-open');
      imgEl.src = '';
    }, 220);
    if (lastFocus) lastFocus.focus();
  }

  figures.forEach(function (fig, i) {
    fig.setAttribute('tabindex', '0');
    fig.setAttribute('role', 'button');
    fig.addEventListener('click', function () { open(i); });
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(i);
      }
    });
  });

  prevBtn.addEventListener('click', function (e) { e.stopPropagation(); show(index - 1); });
  nextBtn.addEventListener('click', function (e) { e.stopPropagation(); show(index + 1); });
  closeBtn.addEventListener('click', close);

  box.addEventListener('click', function (e) {
    if (e.target === box) close();
  });

  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'Tab') {
      /* фокус-трап */
      var f = [closeBtn, prevBtn, nextBtn];
      var ci = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(ci + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* свайп */
  var sx = null, sy = null;
  box.addEventListener('touchstart', function (e) {
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) show(index + 1); else show(index - 1);
    }
    sx = sy = null;
  }, { passive: true });
})();
