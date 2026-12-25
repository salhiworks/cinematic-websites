/*
  site.js: what this page does with the film, the pressure, the lever and the finishes.
  The words of the page are in index.html. Colors and sizes are in css/site.css.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- the pressure: change it here and in the words of index.html ---- */
  var START = 9, END = 4; // bar, when the lever is let go and at the last drop
  function bar(t) { return mix(START, END, Math.pow(t, 1.15)); } // t from 0 to 1

  var F = window.FILM, CH = (F || {}).chapters || [0, 0.2, 0.42, 0.66, 1];
  // The big name stands behind the machine, and the ring lies on its lever: both only fit the film this website came with.
  if (!F || !F.original) document.documentElement.classList.add('other-film');

  /* ---- the film -------------------------------------------------------------------------- */
  var track = $('[data-film]'), stage = $('[data-stage]'), number = $('[data-bar]'), top = $('[data-top]');
  window.film = window.mountFilm && window.mountFilm({ // handy in the browser console: film.state()
    track: track,
    canvas: $('canvas', track),
    // where on the scroll each chapter of the film is reached, and how long it rests there
    stops: [{ at: 0, hold: 0.05 }, { at: 0.2, hold: 0 }, { at: 0.42, hold: 0.05 }, { at: 0.66, hold: 0 }, { at: 0.94, hold: 0.08 }],
    onFrame: function (s) {
      var gone = clamp((s.scroll - 0.02) / 0.085, 0, 1), end = CH[CH.length - 1];
      var load = clamp((s.film - CH[1] * 0.75) / (CH[2] - CH[1] * 0.75), 0, 1), run = clamp((s.film - CH[2]) / (end - CH[2]), 0, 1);
      stage.style.setProperty('--gone', gone.toFixed(3));
      stage.style.setProperty('--run', run.toFixed(4));
      number.textContent = (run > 0 ? bar(run) : START * load).toFixed(1);
      top.classList.toggle('at-start', gone < 1);
    }
  });

  /* ---- the menu: the lever goes down quickly and comes up slowly ----------------------------- */
  var lever = $('[data-menu]'), sheet = $('[data-sheet]');
  function isOpen() { return sheet.classList.contains('is-open'); }
  function menu(open, back) {
    sheet.classList.toggle('is-open', open); top.classList.toggle('is-open', open); lever.setAttribute('aria-expanded', open); $('span', lever).textContent = open ? 'Close' : 'Menu';
    if (back) lever.focus();
  }
  lever.addEventListener('click', function () { menu(!isOpen()); });
  sheet.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) menu(false, true); });
  document.addEventListener('pointerdown', function (e) { if (isOpen() && !sheet.contains(e.target) && !top.contains(e.target)) menu(false); });
  document.addEventListener('focusin', function (e) { if (isOpen() && !sheet.contains(e.target) && !top.contains(e.target)) menu(false); });

  /* ---- the header: dark or light like the ground under it, and out of the way while you read on ---- */
  var grounds = $$('[data-ground]'), sides = [$('.name'), lever], before = scrollY, seen = false;
  function head() {
    var d = scrollY - before, past = track.getBoundingClientRect().bottom < innerHeight - 2, one = $('.name').getBoundingClientRect().left + 20; before = scrollY;
    sides.forEach(function (n) { // the name and the lever may stand on different grounds
      var at = n.getBoundingClientRect(), x = past ? one : at.left + at.width / 2, light = false;
      grounds.forEach(function (g) { var r = g.getBoundingClientRect(); if (r.top <= 42 && r.bottom > 42 && r.left <= x && r.right > x) light = g.getAttribute('data-ground') === 'light'; });
      n.classList.toggle('on-light', light); if (n === sides[0]) top.classList.toggle('is-light', light);
    });
    // it leaves while you read on. When it comes back it brings its own ground, so that it never stands on the words
    if (!past) top.classList.remove('is-bar', 'is-away');
    else { if (d < -2 || !seen) top.classList.add('is-bar'); if (Math.abs(d) > 2) top.classList.toggle('is-away', d > 0); }
    seen = true;
  }
  addEventListener('scroll', head, { passive: true }); addEventListener('resize', head); head();

  /* ---- the lever for the visitor --------------------------------------------------------------
     The pictures come from the film: UP to DOWN while you pull, DOWN to CUP while the coffee runs. At RISEN the lever is up again.
     WAY is the path of the grip on these pictures: [part of the way from UP to DOWN, from left, from top], all from 0 to 1. */
  var UP = CH[1] * 0.7, DOWN = mix(UP, CH[2], 0.72), RISEN = mix(CH[2], CH[3], 0.9), CUP = mix(CH[3], CH[4] || 1, 0.3);
  var WAY = [[0, 0.62, 0.117], [0.15, 0.71, 0.15], [0.3, 0.79, 0.228], [0.45, 0.83, 0.333], [0.6, 0.83, 0.43], [0.75, 0.8, 0.49], [1, 0.787, 0.525]];
  var SAY = {
    short: 'Not far enough. The spring only catches at the bottom. Once more, all the way.',
    run: [[0, 'Nine bar. What runs now is thick, dark and sweet.'], [0.36, 'Seven bar. The coffee is getting lighter, and so is the pressure.'], [0.74, 'Five, then four. Too little to press the bitter part out.']],
    done: 'Thirty seconds, 36 grams, and you pulled once. Again?'
  };
  var shot = $('[data-shot]'), paper = $('canvas', shot), ring = $('[data-ring]'), say = $('[data-say]'), button = $('[data-pull]'), curve = $('[data-curve]'), dot = $('[data-dot]');
  var pen = F && paper.getContext && paper.getContext('2d'), pics = {}, step = (navigator.connection || {}).saveData ? 6 : 2, list = [], at = UP, hand = 0, busy = false, hold = null, asked = false;

  function address(i) { var s = F.sets.phone || F.sets.desktop, n = String(i + 1); while (n.length < 4) n = '0' + n; return s.path + n + '.' + F.ext + '?v=' + F.version; }
  function fetchAll() {
    if (!pen || asked) return; asked = true;
    var N = F.frames - 1, a = Math.round(DOWN * N), b = Math.round(RISEN * N);
    for (var i = Math.floor(UP * N); i <= Math.min(N, Math.ceil(CUP * N)); i++) if (i % step === 0 || (step < 3 && i > a && i < b)) list.push(i); // every picture while the lever comes up, else every second
    var line = 0;
    function more() { // four at a time, so that nothing else has to wait
      if (line >= list.length) return;
      var i = list[line++], im = new Image();
      im.onload = function () { pics[i] = im; if (Math.abs(i - at * N) < 4) draw(); more(); };
      im.onerror = more; im.src = address(i);
    }
    more(); more(); more(); more();
  }
  function draw() {
    if (!pen) return;
    var exact = at * (F.frames - 1), a, b;
    list.forEach(function (i) { if (pics[i]) { if (i <= exact + 0.01) a = i; else if (b === undefined) b = i; } });
    if (a === undefined) a = b; if (a === undefined) return;
    shot.classList.add('is-ready');
    pen.globalAlpha = 1; pen.drawImage(pics[a], 0, 0, paper.width, paper.height);
    if (at > RISEN && b > a) { pen.globalAlpha = clamp((exact - a) / (b - a), 0, 1); pen.drawImage(pics[b], 0, 0, paper.width, paper.height); } // now only the coffee moves: mix two neighbors, slow and still smooth
  }
  function spot(p) { // where the grip is when the hand has made p of its way down: [part of the film, x, y]
    var y = mix(WAY[0][2], WAY[WAY.length - 1][2], p), i = 1; while (i < WAY.length - 1 && WAY[i][2] < y) i++;
    var a = WAY[i - 1], b = WAY[i], t = clamp((y - a[2]) / (b[2] - a[2]), 0, 1); return [mix(a[0], b[0], t), mix(a[1], b[1], t), y];
  }
  function place() { // the ring lies on the grip, also where the picture is cropped
    var r = shot.getBoundingClientRect(), k = Math.max(r.width / 864, r.height / 1080), g = spot(hand);
    ring.style.transform = 'translate(' + (r.width / 2 + (g[1] - 0.5) * 864 * k).toFixed(1) + 'px,' + (r.height / 2 + (g[2] - 0.5) * 1080 * k).toFixed(1) + 'px)';
    return (WAY[WAY.length - 1][2] - WAY[0][2]) * 1080 * k; // the whole way, in pixels
  }
  function trace(run, load) { // the curve: up while the spring is loaded, then down with the pressure
    if (!curve.getPointAtLength) return;
    var rise = 0.28, d = run > 0 ? mix(rise, 1, run) : rise * load, end = curve.getPointAtLength(d * curve.getTotalLength());
    curve.style.setProperty('--drawn', d.toFixed(4)); dot.setAttribute('cx', end.x); dot.setAttribute('cy', end.y);
  }
  function pullTo(p) { hand = clamp(p, 0, 1); at = mix(UP, DOWN, spot(hand)[0]); draw(); place(); trace(0, hand); }
  function tell(t) { if (say.textContent !== t) say.textContent = t; }
  function animate(ms, each, then) {
    if (calm.matches) { each(1); then(); return; }
    var from = 0; requestAnimationFrame(function go(t) { from = from || t; var p = clamp((t - from) / ms, 0, 1); each(p); if (p < 1) requestAnimationFrame(go); else then(); });
  }
  function lock(on) { busy = on; button.disabled = on; shot.classList.toggle('is-busy', on); }
  function coffee() {
    lock(true);
    animate(9000, function (p) {
      at = p < 0.36 ? mix(DOWN, RISEN, p / 0.36) : mix(RISEN, CUP, (p - 0.36) / 0.64); draw(); trace(p, 1);
      var line = ''; SAY.run.forEach(function (s) { if (p >= s[0]) line = s[1]; }); tell(p < 1 ? line : SAY.done);
    }, function () { lock(false); shot.classList.add('is-full'); button.textContent = 'Pull it again'; });
  }
  function release() {
    if (hand > 0.9) return coffee();
    if (hand < 0.03) return pullTo(0);
    var from = hand; busy = true; tell(SAY.short);
    animate(260 + 500 * from, function (p) { pullTo(from * Math.pow(1 - p, 2)); }, function () { busy = false; });
  }
  shot.addEventListener('pointerdown', function (e) {
    if (busy || e.button || (e.pointerType !== 'mouse' && e.target !== ring)) return; // a finger beside the ring scrolls the page
    fetchAll(); shot.classList.remove('is-full'); pullTo(0); hold = { y: e.clientY, way: place() };
    try { shot.setPointerCapture(e.pointerId); } catch (x) { /* an old browser: the hand must stay on the picture */ } e.preventDefault();
  });
  shot.addEventListener('pointermove', function (e) { if (hold) pullTo((e.clientY - hold.y) / hold.way); });
  ['pointerup', 'pointercancel'].forEach(function (n) { shot.addEventListener(n, function () { if (hold) { hold = null; release(); } }); });
  button.addEventListener('click', function () {
    if (busy) return; fetchAll(); lock(true); shot.classList.remove('is-full');
    animate(1100, function (p) { pullTo(p * p * (3 - 2 * p)); }, function () { setTimeout(coffee, calm.matches ? 0 : 320); });
  });
  if (window.IntersectionObserver) {
    var near = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { near.disconnect(); fetchAll(); } }, { rootMargin: '60% 0px' }); near.observe(shot);
  } else fetchAll();
  addEventListener('resize', place); place(); trace(1, 1); // before the first pull the whole curve is there to read

  /* ---- finishes: the pictures, the order and the price belong together ---------------------------------- */
  var kinds = $$('[data-order-finish] input');
  function choose(name) {
    $$('[data-finish-picture]').forEach(function (im) { var on = im.getAttribute('data-finish-picture') === name; im.classList.toggle('is-on', on); im.setAttribute('aria-hidden', !on); });
    $$('[data-finish] input').concat(kinds).forEach(function (r) { r.checked = r.value === name; });
    var k = kinds.filter(function (r) { return r.checked; })[0]; if (!k) return;
    $('[data-sum]').textContent = '€' + Number(k.getAttribute('data-price')).toLocaleString('en-US'); $('[data-parts]').textContent = 'in ' + name.toLowerCase() + ', delivery included';
  }
  $$('[data-finish], [data-order-finish]').forEach(function (g) { g.addEventListener('change', function (e) { choose(e.target.value); }); });
  if (kinds.length) choose((kinds.filter(function (r) { return r.checked; })[0] || kinds[0]).value); // the browser may remember a choice
})();
