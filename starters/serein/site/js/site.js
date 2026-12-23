/*
  site.js: what this page does with the film, the three products, the ingredients and the time of day.
  The words of the page are in index.html. Colours and sizes are in css/site.css.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };

  /* ---- the film ----------------------------------------------------------- */
  var track = $('[data-film]');
  var film = window.mountFilm && window.mountFilm({
    track: track,
    canvas: $('canvas', track),
    // where on the scroll each chapter of the film is reached, and how long it rests there
    stops: [{ at: 0, hold: 0.05 }, { at: 0.34, hold: 0 }, { at: 0.68, hold: 0.02 }, { at: 0.95, hold: 0.05 }]
  });
  window.film = film; // handy in the browser console: film.state()

  /* ---- the top leaves on the way down and returns on the way up -------------- */
  var top = $('[data-top]'), before = scrollY;
  addEventListener('scroll', function () {
    var y = scrollY, past = track.getBoundingClientRect().bottom < innerHeight - 1; // the film has let go of the window
    if (Math.abs(y - before) < 6) return;
    top.classList.toggle('is-away', past && y > before);
    top.classList.toggle('is-solid', past);
    before = y;
  }, { passive: true });
  top.addEventListener('focusin', function () { top.classList.remove('is-away'); });

  /* ---- menu --------------------------------------------------------------------- */
  var links = $('[data-links]');
  $('[data-menu]').addEventListener('click', function () { links.showModal(); });
  $('[data-close]').addEventListener('click', function () { links.close(); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) links.close(); });

  /* ---- the three ------------------------------------------------------------------ */
  var shore = $('[data-shore]');
  shore.addEventListener('click', function (e) {
    var b = e.target.closest('h3 button'); if (!b) return;
    $$('article', shore).forEach(function (a) {
      var on = a.contains(b); a.classList.toggle('is-open', on); $('h3 button', a).setAttribute('aria-expanded', on);
    });
  });
  $$('[data-want]').forEach(function (a) {
    a.addEventListener('click', function () { $('[data-choose] input[value="' + a.getAttribute('data-want') + '"]').checked = true; });
  });

  /* ---- what is inside --------------------------------------------------------------- */
  var inside = $('[data-inside]');
  inside.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('button', inside).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    $('[data-part-out]').textContent = b.getAttribute('data-part');
    $('[data-does-out]').textContent = b.getAttribute('data-does');
  });

  /* ---- morning and evening ------------------------------------------------------------- */
  var when = $('[data-when]');
  $$('input[name=when]').forEach(function (r) {
    r.addEventListener('change', function () {
      when.setAttribute('data-when', r.value);
      $$('[data-list]', when).forEach(function (l) { l.hidden = l.getAttribute('data-list') !== r.value; });
    });
  });
})();
