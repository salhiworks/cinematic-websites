/*
  site.js: what this page does with the film, the light, the paper tag, the three branches and the dates.
  The words of the page are in index.html. Colors and sizes are in css/site.css.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), tall = matchMedia('(max-aspect-ratio: 4/5)');

  /* ---- the branches: every day and date is here. Prices and names are in index.html, too --------------- */
  var KINDS = { // days until it flowers, days of color before that, days it stays in flower
    Forsythia: { days: 9, color: 3, lasts: 10 },
    Cherry: { days: 18, color: 5, lasts: 8 },
    Quince: { days: 24, color: 7, lasts: 14 }
  };
  var FILM_DAYS = [1, 8, 16, 18, 18];           // the day at each chapter of the film
  var DELIVERY = 9, POST = 2;                   // euros, and days in the post
  var SEASON = { from: [1, 10], to: [3, 31] };  // first and last day on which a branch can be sent: month, day
  var NAMES = Object.keys(KINDS);

  /* ---- the film ---------------------------------------------------------------- */
  var track = $('[data-film]'), stage = $('[data-stage]'), dayNumber = $('[data-day]'), lamp = $('[data-lamp]'), hint = $('[data-hint]');
  var CH = (window.FILM || {}).chapters || [0, 1], DAYS = CH.map(function (c, i) { return [c, FILM_DAYS[Math.min(i, FILM_DAYS.length - 1)]]; });
  var first = CH[1], full = CH[Math.max(1, CH.length - 2)], bloom = 0; // the light goes out before the second chapter, the branch is in flower at the last but one
  function dayAt(f) {
    for (var i = 1; i < DAYS.length; i++) if (f <= DAYS[i][0]) { var a = DAYS[i - 1], b = DAYS[i]; return a[1] + (b[1] - a[1]) * (f - a[0]) / (b[0] - a[0] || 1); }
    return DAYS[DAYS.length - 1][1];
  }
  var film = window.mountFilm && window.mountFilm({
    track: track,
    canvas: $('canvas', track),
    // where on the scroll each chapter of the film is reached, and how long it rests there
    stops: [{ at: 0, hold: 0.07 }, { at: 0.24, hold: 0.05 }, { at: 0.6, hold: 0.03 }, { at: 0.87, hold: 0.02 }, { at: 1, hold: 0.06 }],
    onFrame: function (s) {
      bloom = s.film;
      dayNumber.textContent = Math.round(dayAt(s.film));
      dayNumber.style.fontWeight = Math.round(100 + 600 * clamp(s.film / full, 0, 1));
      light();
    }
  });
  window.film = film; // handy in the browser console: film.state()

  /* ---- the light: it shows the last picture of the film before its time. The branch is bare first, then the light comes by itself for a few seconds, or as soon as you move it --- */
  var x = 0.62, y = 0.42, gx = x, gy = y, size = 0, held = 0, moving = false;
  function picture() {
    var F = window.FILM; if (!F) return;
    var set = F.sets[tall.matches && F.sets.phone ? 'phone' : 'desktop'];
    lamp.style.backgroundImage = 'url("' + set.path + String(F.frames).padStart(4, '0') + '.' + F.ext + '?v=' + F.version + '")';
  }
  function wander(t) { // along the branch, slowly, never twice the same way
    var w = 0.5 + 0.5 * Math.sin(t / 5200) * Math.cos(t / 14000);
    gx = tall.matches ? 0.2 + 0.66 * w : 0.14 + 0.58 * w;
    gy = (tall.matches ? 0.3 + 0.24 * w : 0.2 + 0.3 * w) + 0.05 * Math.sin(t / 2300);
  }
  function lit() { return bloom < first && track.getBoundingClientRect().bottom > 0; }
  function light() { if (!moving && lit()) { moving = true; requestAnimationFrame(step); } }
  function step(t) {
    var own = t > held, k = own ? 0.03 : 0.12, turn = (t - 2600) % 14000, on = !own ? 1 : turn > 0 && turn < 8500 ? 0.72 : 0;
    if (calm.matches) { x = gx; y = gy; size = held ? 1 : 0; }
    else { if (own) wander(t); x += (gx - x) * k; y += (gy - y) * k; size += (on - size) * (own ? 0.03 : 0.07); }
    lamp.style.setProperty('--sx', (x * 100).toFixed(2) + '%');
    lamp.style.setProperty('--sy', (y * 100).toFixed(2) + '%');
    lamp.style.setProperty('--r', ((tall.matches ? 21 : 15) * size * (calm.matches ? 1 : 1 + 0.05 * Math.sin(t / 900))).toFixed(2) + 'vmax');
    lamp.style.opacity = clamp(1.05 - bloom / first * 1.4, 0, 1);
    hint.classList.toggle('is-on', !held && t > 2600 && bloom < first * 0.2);
    if (lit() && !calm.matches) requestAnimationFrame(step); else moving = false;
  }
  function follow(e) {
    var r = lamp.getBoundingClientRect(); if (!r.height) return;
    gx = clamp((e.clientX - r.left) / r.width, 0, 1); gy = clamp((e.clientY - r.top) / r.height, 0, 1);
    held = performance.now() + (e.pointerType === 'mouse' ? 6000 : 2600); light();
  }
  stage.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') follow(e); });
  stage.addEventListener('pointerdown', follow);
  picture(); light();
  if (tall.addEventListener) tall.addEventListener('change', picture);

  /* ---- the paper tag -------------------------------------------------------------------- */
  var tag = $('[data-tag]'), pull = $('[data-menu]'), roomy = matchMedia('(min-width: 861px) and (min-height: 560px)'), asked = false;
  function hang(down) { tag.classList.toggle('is-down', down); pull.setAttribute('aria-expanded', down); }
  function rest() { hang(roomy.matches && scrollY < innerHeight * 0.4); } // where it hangs when nobody pulled it
  rest();
  pull.addEventListener('click', function () { asked = !tag.classList.contains('is-down'); hang(asked); });
  tag.addEventListener('click', function (e) { if (e.target.closest('a')) { asked = false; hang(false); } });
  document.addEventListener('pointerdown', function (e) { if (asked && !tag.contains(e.target)) { asked = false; hang(false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tag.classList.contains('is-down')) { asked = false; hang(false); pull.focus(); } });
  tag.addEventListener('focusin', function () { tag.classList.remove('is-away'); });
  tag.addEventListener('focusout', function (e) { if (asked && e.relatedTarget && !tag.contains(e.relatedTarget)) { asked = false; hang(false); } });
  var before = scrollY, angle = 0, speed = 0, swinging = false;
  function swing() { // a tag on a string: scrolling pushes it, then it settles
    speed = (speed - angle * 0.035) * 0.94; angle += speed;
    swinging = Math.abs(angle) + Math.abs(speed) > 0.02;
    tag.style.setProperty('--sway', (swinging ? angle.toFixed(3) : 0) + 'deg');
    if (swinging) requestAnimationFrame(swing);
  }
  addEventListener('scroll', function () {
    var d = scrollY - before; before = scrollY;
    if (!asked && !tag.contains(document.activeElement)) rest();
    if (Math.abs(d) > 2) tag.classList.toggle('is-away', d > 0 && track.getBoundingClientRect().bottom < innerHeight * 0.6); // it leaves while you read on and comes back on the way up
    if (calm.matches) return;
    speed = clamp(speed + d * 0.0025, -0.5, 0.5);
    if (!swinging) { swinging = true; requestAnimationFrame(swing); }
  }, { passive: true });

  /* ---- three branches: the day decides how far each one is ---------------------------------- */
  var slide = $('[data-day-slide]'), wakes = $$('.wake'), nows = $$('[data-now]'), demo = 0;
  slide.max = Math.max.apply(0, NAMES.map(function (n) { return KINDS[n].days; })) + 6;
  function table() {
    var d = +slide.value || 1, told = [];
    $('[data-day-out]').textContent = Math.floor(d);
    $('.slide').style.setProperty('--at', (d - 1) / (slide.max - 1));
    NAMES.forEach(function (name, i) {
      var K = KINDS[name], p = clamp((d - (K.days - K.color)) / K.color, 0, 1);
      var gone = clamp((d - K.days - K.lasts) / 3, 0, 1); // the flowers are over after `lasts` days
      var state = gone > 0 ? 'Petals on the table' : p >= 1 ? 'In flower' : p > 0 ? 'Opening' : d > K.days * 0.45 ? 'In bud' : 'Asleep';
      if (wakes[i]) { wakes[i].style.setProperty('--r', (p * 46).toFixed(2) + 'cqw'); wakes[i].style.opacity = 1 - gone; }
      [nows[i], nows[i + NAMES.length]].forEach(function (n) { if (n) n.textContent = state; }); // once under the picture for phones, once beside the price
      told.push(name + ' ' + state.toLowerCase());
    });
    slide.setAttribute('aria-valuetext', 'Day ' + Math.floor(d) + ': ' + told.join(', '));
  }
  slide.addEventListener('input', function () { clearInterval(demo); demo = 1; table(); });
  if (window.IntersectionObserver && !calm.matches && slide.value) { // the first time it comes into view, the days pass once by themselves
    slide.value = 1; var stop = KINDS[NAMES[NAMES.length >> 1]].days; // the days run until the branch in the middle is in flower
    var seen = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      seen.disconnect(); if (demo) return;
      demo = setInterval(function () { slide.value = +slide.value + 0.5; table(); if (+slide.value >= stop) clearInterval(demo); }, 75);
    }, { rootMargin: '0px 0px -30% 0px', threshold: 1 });
    seen.observe($('.slide'));
  }
  table();

  /* ---- your date --------------------------------------------------------------------------------- */
  var kind = $('[data-kind]'), when = $('[data-when]'), sorry = $('[data-sorry]'), orderDate = $('[data-order-date]');
  var add = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var read = function (s) { var p = (s || '').split('-').map(Number); return p.length === 3 && p[0] > 2000 ? new Date(p[0], p[1] - 1, p[2]) : null; };
  var words = function (d, year) { return d.toLocaleDateString('en-GB', year ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' }).replace(/ /g, '\u00a0'); };
  var today = add(new Date(), 0);
  function nearest(d, K) { // the closest day on which this branch can flower
    var best = null, lead = K.days + POST;
    for (var y = today.getFullYear(); y < today.getFullYear() + 3; y++) {
      var a = new Date(y, SEASON.from[0] - 1, SEASON.from[1]), b = new Date(y, SEASON.to[0] - 1, SEASON.to[1]);
      if (a <= today) a = add(today, 1);
      if (a > b) continue;
      a = add(a, lead); b = add(b, lead);
      var c = d < a ? a : d > b ? b : d;
      if (!best || Math.abs(c - d) < Math.abs(best - d)) best = c;
    }
    return best;
  }
  function known(name) { return KINDS[name] ? name : NAMES[0]; } // with only one branch, there is nothing to choose
  function late(d, name) { // what to say when this branch cannot flower on that day
    var ok = nearest(d, KINDS[name]); if (+ok === +d) return '';
    return 'We send branches from ' + words(new Date(2000, SEASON.from[0] - 1, SEASON.from[1])) + ' to ' + words(new Date(2000, SEASON.to[0] - 1, SEASON.to[1])) + '. The nearest day for ' + name.toLowerCase() + ' is ' + words(ok, true) + '.';
  }
  function plan() {
    var name = known(kind.value), K = KINDS[name], d = read(when.value); if (!d) return;
    var ok = nearest(d, K);
    sorry.textContent = late(d, name);
    var dates = { sent: add(ok, -K.days - POST), there: add(ok, -K.days), color: add(ok, -K.color), open: ok, over: add(ok, K.lasts) };
    for (var k in dates) $('[data-out=' + k + ']').textContent = words(dates[k]);
    orderDate.value = iso(ok);
  }
  var party = new Date(today.getFullYear(), 1, 20); if (party < add(today, 28)) party = new Date(today.getFullYear() + 1, 1, 20);
  when.value = iso(party); when.min = orderDate.min = iso(add(today, 1)); plan();
  kind.addEventListener('change', plan); when.addEventListener('change', plan);

  /* ---- the order ------------------------------------------------------------------------------------ */
  var form = $('.order form'), vase = $('[data-vase]'), answer = $('[data-answer]');
  function picked() { return known($('[data-order-kind] input:checked').value); }
  function sum() { // without a choice of branches, the price stands on the form itself: data-price in index.html
    var branch = +($('[data-order-kind] input:checked').getAttribute('data-price') || form.getAttribute('data-price')) || 0, glass = +vase.value || 0;
    $('[data-sum]').textContent = '€' + (branch + glass + DELIVERY);
    $('[data-parts]').textContent = '€' + branch + ' for the branch, ' + (glass ? '€' + glass + ' for the vase, ' : '') + '€' + DELIVERY + ' for the delivery';
  }
  function check() { // the same season as above
    var d = read(orderDate.value), text = d ? late(d, picked()) : '';
    answer.className = 'answer' + (text ? ' is-wrong' : ''); answer.textContent = text; return text;
  }
  form.addEventListener('input', function (e) { if (e.target !== orderDate && !$('[data-order-kind]').contains(e.target)) check(); });
  form.addEventListener('submit', function (e) { if (check()) { e.preventDefault(); e.stopImmediatePropagation(); orderDate.focus(); } }, true);
  function choose(name) { $$('[data-order-kind] input').forEach(function (r) { r.checked = r.value === name; }); sum(); check(); }
  $$('[data-want]').forEach(function (a) { a.addEventListener('click', function () { choose(a.getAttribute('data-want')); }); });
  $('[data-take]').addEventListener('click', function () { choose(known(kind.value)); });
  $('[data-order-kind]').addEventListener('change', function () { sum(); check(); }); orderDate.addEventListener('change', check); vase.addEventListener('change', sum); sum();

  /* ---- petals ------------------------------------------------------------------------------------------- */
  function petal(r, i, many) {
    var p = document.createElement('i'), s = 14 + Math.random() * 20, a = Math.PI * 2 * (i + Math.random()) / many, out = r.width * (0.55 + Math.random() * 0.75);
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2, x2 = cx + Math.cos(a) * out, y2 = cy + Math.sin(a) * out * 0.6 - Math.min(cy, innerHeight * 0.42) * (0.3 + Math.random() * 0.7), drift = (Math.random() - 0.4) * 200, turn = Math.random() * 360;
    var at = function (x, y, more) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + (turn + more) + 'deg) '; };
    p.className = 'petal'; p.style.width = p.style.height = s + 'px';
    p.style.backgroundPosition = (i % 5) * 25 + '% ' + (i % 10 > 4 ? 100 : 0) + '%';
    document.body.append(p);
    p.animate([
      { transform: at(cx + Math.cos(a) * r.width * 0.42, cy + Math.sin(a) * r.width * 0.42, 0) + 'scale(.2)', opacity: 0 },
      { transform: at(x2, y2, 90), opacity: 1, offset: 0.24, easing: 'ease-in-out' },
      { transform: at(x2 + drift * 0.6, y2 + innerHeight * 0.3, 210) + 'rotateX(140deg)', opacity: 1, offset: 0.6, easing: 'ease-in-out' },
      { transform: at(x2 + drift, y2 + innerHeight * 0.75, 330) + 'rotateX(320deg)', opacity: 0 }
    ], { duration: 3000 + Math.random() * 2200, easing: 'cubic-bezier(.15,.7,.3,1)' }).onfinish = function () { p.remove(); };
  }
  $$('[data-petals]').forEach(function (b) {
    var last = -1e4;
    function go() {
      var t = performance.now(); if (calm.matches || !b.animate || t - last < 900) return;
      last = t; var r = b.getBoundingClientRect(); for (var i = 0; i < 16; i++) petal(r, i, 16);
    }
    b.addEventListener('pointerenter', go); b.addEventListener('focus', go); b.addEventListener('click', go);
  });

  /* ---- the name at the end wakes up as well -------------------------------------------------------------- */
  var foot = $('.foot'), last = $('.last');
  addEventListener('scroll', function () {
    var r = foot.getBoundingClientRect(); if (r.top > innerHeight) return;
    last.style.setProperty('--grow', calm.matches ? 500 : Math.round(100 + 600 * clamp((innerHeight - r.top) / (r.height || 1), 0, 1)));
  }, { passive: true });
})();
