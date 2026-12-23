/*
  site.js: what this page does with the film, the paints and the bar at the bottom.
  The words of the page are in index.html. Colours and sizes are in css/site.css.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };
  var ease = function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };

  /* ---- the film ----------------------------------------------------------- */
  var track = $('[data-film]'), word = $('[data-stretch]'), light = $('[data-light]');
  var film = window.mountFilm && window.mountFilm({
    track: track,
    canvas: $('canvas', track),
    // where on the scroll each chapter of the film is reached, and how long it rests there
    stops: [{ at: 0, hold: 0.06 }, { at: 0.27, hold: 0.06 }, { at: 0.53, hold: 0.05 }, { at: 0.77, hold: 0.05 }, { at: 0.94, hold: 0.06 }],
    onFrame: function (s) {
      // the word on the wall is pulled wider as the air passes over the car
      word.style.setProperty('--w', (75 + 50 * (s.still ? 1 : ease((s.scroll - 0.42) / 0.19))).toFixed(1) + '%');
      light.style.setProperty('--p', s.scroll.toFixed(4));
    }
  });
  window.film = film; // handy in the browser console: film.state()

  /* ---- the bar --------------------------------------------------------------- */
  var bar = $('[data-bar]'), menu = $('[data-menu]');
  var toggle = function (open) { bar.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', function () { toggle(menu.getAttribute('aria-expanded') !== 'true'); });
  $('#links').addEventListener('click', function (e) { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { toggle(false); menu.focus(); } });
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (list) {
      list.forEach(function (e) { var a = $('#links a[href="#' + e.target.id + '"]'); if (a) a.classList.toggle('is-here', e.isIntersecting); });
    }, { rootMargin: '-50% 0px -50% 0px' });
    $$('#links a').forEach(function (a) { var s = $(a.getAttribute('href')); if (s) seen.observe(s); });
  }

  /* ---- paints: the new colour runs over the car from nose to tail --------------- */
  var wall = $('[data-wall]'), pick = $('[data-pick]'), pictures = $$('img', wall), current = pictures[0], clean;
  function paint(name) {
    var next = pictures.filter(function (p) { return p.getAttribute('data-finish') === name; })[0];
    if (!next) return;
    $('input[value="' + name + '"]').checked = true;
    if (next === current) return;
    clearTimeout(clean);
    pictures.forEach(function (p) { p.classList.remove('is-under', 'is-new'); });
    current.classList.add('is-under'); void next.offsetWidth; next.classList.add('is-new');
    var old = current; current = next;
    clean = setTimeout(function () { old.classList.remove('is-under'); current.classList.remove('is-new'); current.classList.add('is-under'); }, 1200);
  }
  $$('input[name=paint]').forEach(function (r) { r.addEventListener('change', function () { pick.value = r.value; paint(r.value); }); });
  pick.addEventListener('change', function () { paint(pick.value); });

  /* ---- dimensions ------------------------------------------------------------------ */
  var measure = $('[data-measure]'), sizes = $('[data-sizes]');
  function place() { // the picture is cropped to the window, so the lines have to follow it
    if (!pictures.length) return;
    var w = wall.clientWidth, h = wall.clientHeight, s = Math.max(w / 2000, h / 1125), y = parseFloat(getComputedStyle(pictures[0]).objectPosition.split(' ')[1]) / 100;
    var tall = 1125 * s, off = (h - tall) * y;
    sizes.style.setProperty('--k', (2000 * s / w).toFixed(4));
    sizes.style.setProperty('--t1', ((0.475 * tall + off) / h * 100).toFixed(2) + '%');
    sizes.style.setProperty('--t2', ((h - 0.808 * tall - off) / h * 100).toFixed(2) + '%');
  }
  measure.addEventListener('click', function () {
    var on = measure.getAttribute('aria-pressed') !== 'true';
    measure.setAttribute('aria-pressed', on); measure.textContent = on ? 'Hide dimensions' : 'Show dimensions'; sizes.hidden = !on; place();
  });
  addEventListener('resize', place);
})();
