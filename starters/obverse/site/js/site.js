/*
  site.js: what this page does with the film, the parts list and the finishes.
  The words of the page are in index.html. Colours and sizes are in css/site.css.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  var calm = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };

  /* ---- the film ----------------------------------------------------------- */
  var track = $('[data-film]'), pan = $('[data-pan]'), slot = $('[data-slot]'), bars = $$('[data-axis] i'), top = $('[data-top]');
  var upright = matchMedia('(max-aspect-ratio: 4/5)');

  var film = window.mountFilm && window.mountFilm({
    track: track,
    canvas: $('canvas', track),
    // where on the scroll each chapter of the film is reached, and how long it rests there
    stops: [{ at: 0, hold: 0.08 }, { at: 0.24, hold: 0.1 }, { at: 0.5, hold: 0.03 }, { at: 0.76, hold: 0.02 }, { at: 0.86, hold: 0.04 }],
    onFrame: function (s) {
      // the headphones start large on the right and settle in the middle before they open
      var near = ease((s.scroll - 0.04) / 0.34), back = ease((s.scroll - 0.33) / 0.16);
      if (upright.matches) pan.style.transform = 'none';
      else pan.style.transform = 'translate3d(' + mix(mix(17, 15, near), 0, back).toFixed(2) + 'vw,' + mix(mix(2.6, 0, near), 0, back).toFixed(2) + 'vh,0) scale(' + mix(mix(1.15, 1.16, near), 1, back).toFixed(4) + ')';
      // the screw in the name turns, the bars at the bottom come apart
      slot.style.transform = 'rotate(' + (-38 - s.film * 900).toFixed(1) + 'deg)';
      var gap = mix(5, Math.min(26, innerWidth / 60), ease((s.film - 0.2) / 0.6));
      bars.forEach(function (b, i) { b.style.transform = 'translateX(' + ((i - 6) * gap).toFixed(1) + 'px)'; });
    }
  });
  window.film = film; // handy in the browser console: film.state()

  var solid = function () { top.classList.toggle('is-solid', track.getBoundingClientRect().bottom < innerHeight - 4); };
  addEventListener('scroll', solid, { passive: true }); solid();

  /* ---- menu on phones -------------------------------------------------------- */
  var menu = $('[data-menu]');
  var toggle = function (open) { top.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', function () { toggle(menu.getAttribute('aria-expanded') !== 'true'); });
  $('#links').addEventListener('click', function (e) { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { toggle(false); menu.focus(); } });

  /* ---- parts list --------------------------------------------------------------- */
  var list = $('[data-list]'), view = $('[data-view]'), picture = $('img', view), wait;
  function show(button) {
    $$('button', list).forEach(function (b) {
      var on = b === button; b.setAttribute('aria-expanded', on); b.closest('li').lastElementChild.hidden = !on;
    });
    var src = button.getAttribute('data-img');
    if (picture.getAttribute('src') !== src) {
      view.classList.add('is-changing'); clearTimeout(wait);
      var next = new Image();
      next.onload = next.onerror = function () { wait = setTimeout(function () { picture.src = src; view.classList.remove('is-changing'); }, 200); };
      next.src = src;
    }
    picture.alt = button.getAttribute('data-alt');
  }
  picture.alt = $('[aria-expanded=true]', list).getAttribute('data-alt') || '';
  list.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.getAttribute('aria-expanded') === 'true') { b.setAttribute('aria-expanded', false); b.closest('li').lastElementChild.hidden = true; } else show(b);
  });
  $$('[data-part]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var li = document.getElementById('part-' + a.getAttribute('data-part')); if (!li) return;
      e.preventDefault(); var b = $('button', li); show(b);
      li.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
      b.focus({ preventScroll: true });
    });
  });

  /* ---- finishes ------------------------------------------------------------------- */
  var pick = $('[data-pick]');
  function finish(name) {
    var r = $$('input[name=finish]').filter(function (x) { return x.value === name; })[0]; if (!r) return;
    r.checked = true; pick.value = name;
    $$('[data-show] img').forEach(function (im) { im.classList.toggle('on', im.getAttribute('data-finish') === name); });
    $('.buy [data-price]').textContent = r.getAttribute('data-price');
    $('.buy [data-text]').textContent = r.getAttribute('data-text');
  }
  $$('input[name=finish]').forEach(function (r) { r.addEventListener('change', function () { finish(r.value); }); });
  pick.addEventListener('change', function () { finish(pick.value); });
})();
