/*
  site.js: what this page does with the film, the three rooms and the choices.
  The words of the page are in index.html. Colours and sizes are in css/site.css.
  The room plan is in plan.js.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };

  /* ---- the film: the map at the top shows which room you are in ------------- */
  var track = $('[data-film]'), rooms = $$('[data-rooms] a'), stage = $('.stage', track);
  var sections = rooms.map(function (a) { return $(a.hash); });
  function here(n) { rooms.forEach(function (a, i) { a.classList.toggle('is-here', i === n); }); }
  var film = window.mountFilm && window.mountFilm({
    track: track,
    canvas: $('canvas', track),
    // where on the scroll each chapter of the film is reached, and how long it rests there
    stops: [{ at: 0, hold: 0.06 }, { at: 0.27, hold: 0 }, { at: 0.5, hold: 0.06 }, { at: 0.74, hold: 0 }, { at: 0.94, hold: 0.06 }],
    onFrame: function (s) {
      var n = s.film < 0.3 ? 0 : s.film < 0.76 ? 1 : 2; stage.setAttribute('data-room-now', n);
      if (track.getBoundingClientRect().bottom > innerHeight / 2) here(n);
    }
  });
  window.film = film; // handy in the browser console: film.state()

  // below the film: the room that is in the middle of the window, or none
  addEventListener('scroll', function () {
    var middle = innerHeight / 2, now = -1;
    if (track.getBoundingClientRect().bottom > middle) return;
    sections.forEach(function (r, i) { var b = r.getBoundingClientRect(); if (b.top <= middle && b.bottom > middle) now = i; });
    here(now);
  }, { passive: true });

  /* ---- menu on phones ---------------------------------------------------------- */
  var top = $('[data-top]'), menu = $('[data-menu]');
  var toggle = function (open) { top.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', function () { toggle(menu.getAttribute('aria-expanded') !== 'true'); });
  top.addEventListener('click', function (e) { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { toggle(false); menu.focus(); } });

  /* ---- materials: your choice changes the picture and travels to the form --------- */
  $$('.room').forEach(function (room) {
    var frame = $('[data-big]', room);
    room.addEventListener('change', function (e) {
      var src = e.target.getAttribute('data-img'); if (!src || !frame) return;
      var next = new Image();
      next.onload = function () {
        if ($('input:checked', room) !== e.target) return; // another choice was made while this one was loading
        next.className = 'is-new'; next.alt = e.target.getAttribute('data-alt'); frame.appendChild(next);
        next.getBoundingClientRect(); next.className = '';
        setTimeout(function () { if (frame.lastElementChild === next) frame.replaceChildren(next); }, 600);
      };
      next.src = src;
    });
  });
  var about = $('[data-about]'), choice = $('[data-choice]');
  $$('[data-ask]').forEach(function (a) {
    a.addEventListener('click', function () {
      about.value = a.getAttribute('data-ask');
      choice.value = $('input:checked', a.closest('.room')).value;
    });
  });
})();
