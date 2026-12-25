/*
  site.js: what this page does with the film, the night you pick, the two wheels and the engraving.
  The words of the page are in index.html. Colors and sizes are in css/site.css. The moon itself is worked out in js/moon.js.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var M = window.MOON, calm = matchMedia('(prefers-reduced-motion: reduce)');
  var long = function (d) { return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); };

  /* ---- the film: fifteen seconds, fifteen nights ------------------------------------------------ */
  var track = $('[data-film]'), stage = $('[data-stage]'), row = $('[data-moons]'), NIGHTS = 15;
  for (var i = 0; i < NIGHTS; i++) { var li = document.createElement('li'); li.innerHTML = M.drawing(0.5 * (i + 0.6) / (NIGHTS - 0.4)); row.appendChild(li); }
  var small = row.children, shown = -1;
  window.film = window.mountFilm && window.mountFilm({ // handy in the browser console: film.state()
    track: track,
    canvas: $('canvas', track),
    // where on the scroll each chapter of the film is reached, and how long it rests there
    stops: [{ at: 0, hold: 0.05 }, { at: 0.17, hold: 0 }, { at: 0.44, hold: 0 }, { at: 0.64, hold: 0 }, { at: 0.95, hold: 0.08 }],
    onFrame: function (s) {
      stage.style.setProperty('--dark', (1 - s.film).toFixed(3));
      var n = Math.round(s.film * (NIGHTS - 1)); if (n === shown) return; shown = n;
      for (var i = 0; i < small.length; i++) { small[i].className = i === n ? 'is-now' : i < n ? 'is-past' : ''; }
    }
  });

  /* ---- tonight: the menu button, the menu and the foot of the page --------------------------------- */
  var now = new Date(), tonight = M.on(now), full = M.nextFull(now, 13);
  function days(n) { n = Math.floor(n); return n === 1 ? 'one day' : n < 1 ? 'less than a day' : (['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || n) + ' days'; }
  if (document.querySelector('[data-tonight]')) M.photo($('[data-tonight]'), tonight.phase, 'images/gold-moon.webp');
  $('[data-tonight-words]').textContent = 'Tonight: ' + tonight.name + ', ' + days(tonight.age) + ' old.';
  if (document.querySelector('[data-rise]')) M.photo($('[data-rise]'), tonight.phase);
  var year = now.getFullYear() + 1;
  $('[data-means]').textContent = 'An epact is the age of the moon on the first of January. In ' + year + ' it is ' + days(M.on(new Date(year, 0, 1, 12)).age) + '.';

  /* ---- the menu: the moon grows until it fills the window --------------------------------------------- */
  var top = $('[data-top]'), button = $('[data-menu]'), sky = $('[data-sky]');
  function isOpen() { return sky.classList.contains('is-open'); }
  function menu(open, back) {
    var r = (button.querySelector('i') || button).getBoundingClientRect(); sky.style.setProperty('--x', (r.left + r.width / 2) + 'px'); sky.style.setProperty('--y', (r.top + r.height / 2) + 'px');
    sky.classList.toggle('is-open', open); top.classList.toggle('is-open', open); button.setAttribute('aria-expanded', open); $('span', button).textContent = open ? 'Close' : 'Menu';
    if (back) button.focus();
  }
  button.addEventListener('click', function () { menu(!isOpen()); });
  sky.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) menu(false, true); });
  document.addEventListener('focusin', function (e) { if (isOpen() && !sky.contains(e.target) && !top.contains(e.target)) menu(false); });

  /* ---- the header: dark or light like the ground under it, and out of the way while you read on ---- */
  var grounds = $$('[data-ground]'), before = scrollY, seen = false;
  function head() {
    var d = scrollY - before, light = false, past = track.getBoundingClientRect().bottom < innerHeight - 2; before = scrollY;
    grounds.forEach(function (g) { var r = g.getBoundingClientRect(); if (r.top <= 42 && r.bottom > 42) light = g.getAttribute('data-ground') === 'light'; });
    top.classList.toggle('on-light', light);
    // it leaves while you read on. When it comes back it brings its own ground, so that it never stands on the words
    if (!past) top.classList.remove('is-bar', 'is-away');
    else { if (d < -2 || !seen) top.classList.add('is-bar'); if (Math.abs(d) > 2) top.classList.toggle('is-away', d > 0); }
    seen = true;
  }
  addEventListener('scroll', head, { passive: true }); addEventListener('resize', head); head();

  /* ---- pick a night: one date for the moon, the watch, the engraving and the order ----------------------- */
  var dates = $$('[data-date]'), texts = $$('[data-text]'), disc = $('[data-disc]'), own = false, phase = null, turn = 0;
  function local(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function show(p) { // the disc under the dial: the moon comes out on the left, stands in the middle when it is full, and leaves on the right
    if (document.querySelector('[data-moon]')) M.photo($('[data-moon]'), p);
    disc.setAttribute('transform', 'rotate(' + ((0.5 - p) * 2 * 116).toFixed(2) + ' 599 143)');
  }
  function engrave(text) { $$('[data-cut]').forEach(function (n) { n.textContent = text; }); texts.forEach(function (t) { if (t.value !== text) t.value = text; }); }
  function pick(value, still) {
    var part = /^(\d{4})-(\d\d)-(\d\d)$/.exec(value); if (!part || +part[1] < 1900 || +part[1] > 2100) return; // a date that is still being typed
    var night = new Date(+part[1], part[2] - 1, +part[3], 22), m = M.on(night), today = local(new Date());
    var be = value < today ? 'was' : value > today ? 'will be' : 'is', lit = Math.round(m.lit * 100);
    dates.forEach(function (n) { if (n.value !== value) n.value = value; });
    $$('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-pick') || today) === value); });
    $('[data-sentence]').textContent = (value === today ? 'Tonight' : 'On the night of ' + long(night) + ',') + ' the moon ' + be + ' ' + days(m.age) + ' old, ' + (/crescent|gibbous/.test(m.name) ? 'a ' + m.name : /quarter/.test(m.name) ? 'at its ' + m.name : 'a ' + m.name) + '. '
      + (lit < 2 ? 'Nothing of it ' + be + ' lit.' : lit > 98 ? 'All of it ' + be + ' lit.' : lit + ' percent of it ' + be + ' lit.');
    $('[data-cut-moon]').setAttribute('d', M.lit(m.phase)); if (!own) engrave(long(night));
    var from = phase === null || still || calm.matches ? m.phase : phase, start = 0, id = ++turn; phase = m.phase;
    if (from === m.phase) return show(m.phase);
    requestAnimationFrame(function go(t) { if (id !== turn) return; start = start || t; var p = clamp((t - start) / 1400, 0, 1); show(from + (m.phase - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(go); });
  }
  dates.forEach(function (n) { n.addEventListener('input', function () { pick(n.value); }); });
  $$('[data-pick]').forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-pick') || local(new Date())); }); });
  texts.forEach(function (t) { t.addEventListener('input', function () { own = !!t.value; engrave(t.value); }); });
  if (!dates.length) { own = true; if (texts[0]) engrave(texts[0].value); } // without a date the engraving is the text of the first field
  pick((dates[0] && dates[0].value) || '1969-07-20', true);

  /* ---- the two wheels: how many days each one is wrong after some years -------------------------------------- */
  var MONTHS = 365.2425 / M.MONTH, WRONG = { 59: MONTHS * (M.MONTH - 29.5), 135: MONTHS * (M.MONTH - 29.53125) }; // days in a year. More than 0: the watch runs ahead
  var gears = $$('[data-gear]'), slide = $('[data-slide]');
  function gear(teeth) {
    var out = '', tall = 2.4 + 150 / teeth, a = 2 * Math.PI / teeth, at = function (r, t) { return (r * Math.cos(t)).toFixed(2) + ' ' + (r * Math.sin(t)).toFixed(2); };
    for (var i = 0; i < teeth; i++) { var t = i * a; out += (i ? 'L' : 'M') + at(100 - tall, t) + 'L' + at(100, t + a * 0.2) + 'L' + at(100, t + a * 0.45) + 'L' + at(100 - tall, t + a * 0.65); }
    return '<svg viewBox="-101 -101 202 202" aria-hidden="true"><path d="' + out + 'ZM76 0A76 76 0 1 0 -76 0A76 76 0 1 0 76 0Z"/></svg><div></div>';
  }
  function years(y) {
    $('[data-years]').textContent = y; $('[data-year-word]').textContent = y === 1 ? 'year' : 'years';
    gears.forEach(function (g) {
      var n = g.getAttribute('data-gear'), off = WRONG[n] * y, far = Math.abs(off);
      $('svg', g).style.rotate = (-y * 9 * 59 / n) + 'deg'; M.photo(g.lastChild, 0.5 + off / M.MONTH);
      $$('[data-off="' + n + '"]').forEach(function (b) { b.textContent = y < 1 ? 'right' : far < 0.95 ? (far * 24 < 1.9 ? Math.round(far * 1440) + ' minutes' : Math.round(far * 24) + ' hours') + (off > 0 ? ' ahead' : ' behind') : (far < 10 ? far.toFixed(1).replace('.0', '') : Math.round(far)) + (far < 1.05 ? ' day' : ' days') + (off > 0 ? ' ahead' : ' behind'); });
    });
    slide.style.setProperty('--at', y / (slide.max || 122));
  }
  gears.forEach(function (g) { g.innerHTML = gear(+g.getAttribute('data-gear')); });
  slide.addEventListener('input', function () { years(+slide.value); }); years(+(slide.value || 10));

  /* ---- the next full moons ------------------------------------------------------------------------------------- */
  var NAMES = ['Wolf', 'Snow', 'Worm', 'Pink', 'Flower', 'Strawberry', 'Buck', 'Sturgeon', 'Corn', 'Hunter’s', 'Beaver', 'Cold'], list = $('[data-full]');
  function harvest(d) { // the full moon nearest to the first day of fall
    var f = Date.UTC(d.getUTCFullYear(), 8, 22, 18), near = M.nextFull(new Date(f - 16 * M.DAY), 2).sort(function (a, b) { return Math.abs(a - f) - Math.abs(b - f); })[0]; return Math.abs(near - d) < M.DAY;
  }
  if (full.length) list.textContent = '';
  full.forEach(function (d, i) {
    var twice = i && full[i - 1].getMonth() === d.getMonth(), tr = document.createElement('tr'), left = Math.round((new Date(d).setHours(12, 0, 0, 0) - new Date(now).setHours(12, 0, 0, 0)) / M.DAY);
    [twice ? 'Blue Moon' : harvest(d) ? 'Harvest Moon' : NAMES[d.getMonth()] + ' Moon',
      d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + (d.getFullYear() !== now.getFullYear() && (i === 0 || full[i - 1].getFullYear() !== d.getFullYear()) ? ', ' + d.getFullYear() : ''),
      d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase()].forEach(function (text, n) { var c = document.createElement(n ? 'td' : 'th'); if (!n) c.scope = 'row'; c.textContent = text; tr.appendChild(c); });
    if (i === 0) { var s = document.createElement('span'); s.textContent = left < 1 ? 'tonight' : left === 1 ? 'tomorrow' : 'in ' + days(left); tr.firstChild.appendChild(s); }
    list.appendChild(tr);
  });
})();
