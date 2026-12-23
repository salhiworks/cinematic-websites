/*
  site.js: what this page does with the film, the recipes and the colours.
  The words of the page are in index.html. Colours and sizes are in css/site.css.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };

  /* ---- the film: a clock runs with it, and the menu board slides in and out ---- */
  var track = $('[data-film]'), stage = $('.stage', track), clock = $('[data-clock]');
  var FROM = 5 * 60 + 52, TO = 6 * 60 + 31; // the film runs from 05:52 to 06:31
  var smooth = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  var film = window.mountFilm && window.mountFilm({
    track: track,
    canvas: $('canvas', track),
    // where on the scroll each chapter of the film is reached, and how long it rests there
    stops: [{ at: 0, hold: 0.03 }, { at: 0.22, hold: 0.04 }, { at: 0.44, hold: 0.04 }, { at: 0.7, hold: 0.05 }, { at: 0.93, hold: 0.07 }],
    onFrame: function (s) {
      var m = Math.round(FROM + (TO - FROM) * s.scroll), text = ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2);
      if (clock.textContent !== text) clock.textContent = text;
      stage.style.setProperty('--board', (smooth((s.scroll - 0.09) / 0.07) - smooth((s.scroll - 0.8) / 0.08)).toFixed(3));
      stage.style.setProperty('--sun', smooth(s.scroll / 0.22).toFixed(3));
    }
  });
  window.film = film; // handy in the browser console: film.state()

  /* ---- the counter: the bar at the bottom ----------------------------------------- */
  var top = $('[data-top]'), menu = $('[data-menu]');
  var toggle = function (open) { top.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', function () { toggle(menu.getAttribute('aria-expanded') !== 'true'); });
  top.addEventListener('click', function (e) { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { toggle(false); menu.focus(); } });

  /* ---- the three coffees: change the numbers here ------------------------------------ */
  var COFFEES = {
    ristretto: { says: 'Two sips, then silence.', in: '18 g', out: '24 g', time: '22 s', grind: '4 of 12' },
    espresso: { says: 'The one you came for.', in: '18 g', out: '38 g', time: '28 s', grind: '5 of 12' },
    lungo: { says: 'For a letter, or a long phone call.', in: '18 g', out: '62 g', time: '41 s', grind: '7 of 12' }
  };
  var usual = $('[data-usual]');
  $('[data-coffee]').addEventListener('change', function (e) {
    var c = COFFEES[e.target.value];
    $('[data-says]').textContent = c.says;
    $$('[data-r]').forEach(function (d) { d.textContent = c[d.getAttribute('data-r')]; });
    usual.value = e.target.value.charAt(0).toUpperCase() + e.target.value.slice(1);
  });

  /* ---- the colour: one choice, used in the picture, the button and the form -------------- */
  var coats = $$('[data-coat]'), field = $('[data-coat-field]'), picture = $('[data-order-picture]');
  function wear(name) {
    coats.forEach(function (i) { var on = i.getAttribute('data-coat') === name; i.classList.toggle('is-on', on); if (on) picture.src = i.getAttribute('src'); });
    $$('input[name=coat]').forEach(function (r) { r.checked = r.value === name; });
    $('[data-coat-name]').textContent = name; field.value = name;
  }
  $('[data-colours]').addEventListener('change', function (e) { wear(e.target.value); });
  field.addEventListener('change', function () { wear(field.value); });
})();
