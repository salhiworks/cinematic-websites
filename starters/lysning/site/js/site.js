/*
  site.js: what this page does with the film, the path, the map, the cabins, the year and the price.
  The words of the page are in index.html. Colors and sizes are in css/site.css.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), tall = matchMedia('(max-aspect-ratio: 4/5)');

  /* ---- the path: change your distances and these sentences here -------------- */
  var KM = 2.1;                                                               // from the gate to the clearing
  var HEIGHT = [212, 212, 213, 214, 217, 222, 229, 239, 244, 240, 228, 213, 201, 197, 195, 193, 196, 202, 206, 211, 218, 226, 229, 228, 230, 234, 238, 243, 247, 248, 250, 252, 251, 250, 251, 253, 256, 256, 257, 262, 268, 274, 276]; // meters above the sea, at equal steps from the gate to the clearing
  var PLACES = [ // from this distance on, the map says this
    [0, 'The gate. It is never locked, and the cart stands beside it.'],
    [60, 'The first red ring after the gate, on the left, at eye height.'],
    [300, 'Up over the first hill. The cart is heavier here than at any other place.'],
    [480, 'Down to the stream. You hear it before you see it.'],
    [660, 'The bridge. It has no rail, so pull the cart in the middle.'],
    [820, 'Up along the water. It comes out of the pond.'],
    [920, 'The black pond. In July you can swim in it. It is warmer than it looks.'],
    [1250, 'Between the old spruces. Nobody has cut wood here for a hundred years.'],
    [1620, 'The first light between the trees. It belongs to Nord.'],
    [1900, 'The steep part. It is short.'],
    [2060, 'The clearing. Boots off, kettle on.']
  ];

  /* ---- the film ---------------------------------------------------------------- */
  var track = $('[data-film]'), route = $('[data-route]'), you = $('[data-you]'), behind = $('.behind', route), line = $('.ahead', route), stations = $$('li', route);
  // which kilometer belongs to which chapter of the film: data-km of the stations in index.html, one station for each chapter
  var FILM = ((window.FILM || {}).chapters || []).map(function (c, i) { return stations[i] ? [c, +stations[i].getAttribute('data-km')] : 0; }).filter(Boolean);
  if (FILM.length < 2) FILM = [[0, 0], [1, KM]];
  function between(table, v) {
    for (var i = 1; i < table.length; i++) if (v <= table[i][0]) { var a = table[i - 1], b = table[i]; return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0] || 1); }
    return table[table.length - 1][1];
  }
  var shape = line.getAttribute('d') || '', long = 0, wide = 1, high = 1; // the line is drawn for a box of 90 x 600
  function spot(part) { // where on the line you are: part of the box, 0 to 1
    if (tall.matches || !long) return [part, 0.5];
    var p = line.getPointAtLength(part * long); return [p.x / wide, p.y / high];
  }
  function put(el, part) { var p = spot(part); el.style.left = (p[0] * 100).toFixed(2) + '%'; el.style.top = (p[1] * 100).toFixed(2) + '%'; }
  function lay() { // the line in the real size of its box, so that the red part ends exactly at the ring
    wide = route.clientWidth || 1; high = route.clientHeight || 1; $('svg', route).setAttribute('viewBox', '0 0 ' + wide + ' ' + high);
    var d = shape.replace(/(-?[\d.]+) (-?[\d.]+)/g, function (m, a, b) { return (a / 90 * wide).toFixed(1) + ' ' + (b / 600 * high).toFixed(1); });
    [line, behind].forEach(function (p) { p.setAttribute('d', d); });
    long = !tall.matches && line.getTotalLength ? line.getTotalLength() : 0;
    behind.style.strokeDasharray = long + ' ' + (long + 20);
    stations.forEach(function (s) { put(s, s.getAttribute('data-km') / KM); });
  }
  lay();
  var film = window.mountFilm && window.mountFilm({
    track: track,
    canvas: $('canvas', track),
    // where on the scroll each chapter of the film is reached, and how long it rests there
    stops: [{ at: 0, hold: 0.04 }, { at: 0.38, hold: 0 }, { at: 0.52, hold: 0 }, { at: 0.75, hold: 0 }, { at: 0.95, hold: 0.06 }],
    onFrame: function (s) {
      var km = between(FILM, s.film), part = km / KM;
      $('[data-km-now]').textContent = km.toFixed(1);
      put(you, part); behind.style.strokeDashoffset = long * (1 - part); behind.style.opacity = part > 0.004 ? 1 : 0; route.style.setProperty('--done', part.toFixed(4));
      stations.forEach(function (li) { li.classList.toggle('is-here', Math.abs(li.getAttribute('data-km') - km) < 0.13); });
    }
  });
  window.film = film; // handy in the browser console: film.state()
  stations.forEach(function (li, i) { $('button', li).addEventListener('click', function () { if (film) film.go(i); }); });
  addEventListener('resize', function () { lay(); if (film) film.refresh(); });

  /* ---- the top leaves on the way down and returns on the way up ------------------ */
  var top = $('[data-top]'), before = scrollY;
  addEventListener('scroll', function () {
    var y = scrollY, past = track.getBoundingClientRect().bottom < 72;
    if (Math.abs(y - before) < 6) return;
    top.classList.toggle('is-away', y > before && track.getBoundingClientRect().bottom < innerHeight - 1);
    top.classList.toggle('is-solid', past);
    before = y;
  }, { passive: true });
  top.addEventListener('focusin', function () { top.classList.remove('is-away'); });

  /* ---- the menu: a red line from station to station --------------------------------- */
  var menu = $('[data-links]'), trail = $('[data-trail] path');
  function draw() {
    var box = $('nav', menu).getBoundingClientRect(), pts = $$('nav a', menu).map(function (a) { var r = a.getBoundingClientRect(); return [r.left - box.left + 11, r.top - box.top + r.height / 2 + 1]; });
    if (!pts.length) return;
    pts.unshift([pts[0][0] - box.width * 0.02, -20]);
    var d = 'M' + pts[0];
    for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], h = (b[1] - a[1]) * 0.94; d += 'C' + [a[0], a[1] + h, b[0], b[1] - h, b[0], b[1]].join(' '); } // it runs between the words, never through them
    trail.setAttribute('d', d); trail.setAttribute('pathLength', 1);
    $('[data-trail]').style.height = box.height + 'px';
  }
  $('[data-menu]').addEventListener('click', function () { menu.showModal(); draw(); });
  $('[data-close]').addEventListener('click', function () { menu.close(); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.close(); });
  addEventListener('resize', function () { if (menu.open) draw(); });

  /* ---- walking on the map -------------------------------------------------------------- */
  var walk = $('[data-walk]'), way = $('[data-path]'), dot = $('[data-spot]'), sheet = $('[data-sheet]'), far = way.getTotalLength ? way.getTotalLength() : 0;
  function height(m) { var i = clamp(m / (KM * 1000), 0, 1) * (HEIGHT.length - 1), a = Math.floor(i), b = Math.min(a + 1, HEIGHT.length - 1); return HEIGHT[a] + (HEIGHT[b] - HEIGHT[a]) * (i - a); }
  function hill(to) {
    var low = Math.min.apply(0, HEIGHT) - 14, high = Math.max.apply(0, HEIGHT) + 4, d = 'M0 100';
    for (var m = 0; m <= to; m += 25) d += 'L' + m + ' ' + (100 - (height(m) - low) / (high - low) * 100).toFixed(1);
    return d + 'L' + to + ' ' + (100 - (height(to) - low) / (high - low) * 100).toFixed(1) + 'L' + to + ' 100Z';
  }
  walk.max = KM * 1000; $('.hill svg').setAttribute('viewBox', '0 0 ' + KM * 1000 + ' 100'); $('[data-ground-line]').setAttribute('d', hill(KM * 1000));
  function step() {
    var m = +walk.value || 0, p = far ? way.getPointAtLength(m / (KM * 1000) * far) : { x: 800, y: 430 }, place = PLACES.filter(function (x) { return m >= x[0]; }).pop();
    dot.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
    $('[data-walked-line]').setAttribute('d', hill(m));
    $('[data-far]').textContent = (m / 1000).toFixed(1) + ' km';
    $('[data-high]').textContent = Math.round(height(m)) + ' m above the sea';
    if ($('[data-there]').textContent !== place[1]) $('[data-there]').textContent = place[1];
    walk.setAttribute('aria-valuetext', (m / 1000).toFixed(1) + ' kilometers: ' + place[1]);
    sheet.style.setProperty('--pan', clamp(50 - p.x / 1600 * 232, -132, 0).toFixed(2) + 'vw'); // on phones the map follows you
  }
  walk.addEventListener('input', step); step();

  /* ---- the cabins: the chosen one lights its window ------------------------------------------ */
  var list = $('[data-cabins]'), glow = $('[data-glow]'), timer;
  function light(li) {
    if (li.classList.contains('is-on')) return;
    $$('li', list).forEach(function (x) { var on = x === li; x.classList.toggle('is-on', on); $('button', x).setAttribute('aria-expanded', on); });
    $('[data-chosen]').textContent = $('button', li).textContent;
    glow.classList.add('is-off'); clearTimeout(timer); timer = setTimeout(aim, calm.matches ? 0 : 280);
  }
  function aim() {
    var li = $('.is-on', list); glow.style.setProperty('--x', li.getAttribute('data-x') + '%'); glow.style.setProperty('--y', li.getAttribute('data-y') + '%'); glow.classList.remove('is-off');
  }
  list.addEventListener('click', function (e) { var b = e.target.closest('h3 button'); if (b) light(b.closest('li')); });
  $('[data-take]').addEventListener('click', function () { choose($('[data-chosen]').textContent); });

  /* ---- the year ---------------------------------------------------------------------------------- */
  var YEAR = [
    ['January', 'Skis or snowshoes. The path is tracked after every snowfall, by us, before breakfast.'],
    ['February', 'The snow is at its deepest and the sky at its clearest. This is the month for stars.'],
    ['March', 'Sun on the step at noon, and still enough snow for skis.'],
    ['April', 'Closed. The path is half ice, half mud, and we leave it alone.'],
    ['May', 'The birches turn green within one week. Nobody can tell you which one.'],
    ['June', 'It does not get dark. Bring something to cover your eyes.'],
    ['July', 'Warm enough for the pond. Nobody closes a door.'],
    ['August', 'Blueberries, from the step to the stream. There is a bucket in every cabin.'],
    ['September', 'The mushrooms are not on the map. You will have to look.'],
    ['October', 'The first night of frost. We leave more wood.'],
    ['November', 'The quietest month. You may be the only ones here.'],
    ['December', 'Under six hours of light. Most people come for the other eighteen.']
  ];
  var NORTH = 60.5; // degrees north: decides how long the days are
  function daylight(month) { // hours of daylight in the middle of the month
    var rad = Math.PI / 180, n = Math.round((month - 1) * 30.44 + 15), sun = -23.44 * Math.cos(360 / 365 * (n + 10) * rad);
    var c = (Math.sin(-0.833 * rad) - Math.sin(NORTH * rad) * Math.sin(sun * rad)) / (Math.cos(NORTH * rad) * Math.cos(sun * rad));
    return c <= -1 ? 24 : c >= 1 ? 0 : 2 * Math.acos(c) / rad / 15;
  }
  var month = $('[data-pick-month]');
  function season() {
    var m = +month.value || 2, quarter = Math.round(daylight(m) * 4), h = Math.floor(quarter / 4), min = quarter % 4 * 15;
    $('[data-month]').textContent = YEAR[m - 1][0]; $('[data-said]').textContent = YEAR[m - 1][1];
    $('[data-light]').textContent = h + ' h' + (min ? ' ' + min + ' min' : '');
    month.setAttribute('aria-valuetext', YEAR[m - 1][0]);
    $$('.weather img').forEach(function (i) { i.classList.toggle('is-on', i.getAttribute('data-when').split(' ').indexOf('' + m) > -1); });
    $$('[data-letters] span').forEach(function (s, i) { s.classList.toggle('is-on', i === m - 1); });
  }
  month.addEventListener('input', season); season();

  /* ---- the nights and the price --------------------------------------------------------------------- */
  var form = $('.stay form'), day = $('[data-day]'), nights = $('[data-nights]'), people = $('select[data-people]'), bill = $('[data-bill]'), answer = $('[data-answer]'), closed = false;
  function choose(name) { $$('[data-cabin] input').forEach(function (r) { r.checked = r.value === name; }); price(); }
  function price() {
    var r = $('[data-cabin] input:checked'), room = +(r.getAttribute('data-people') || form.getAttribute('data-people')) || 2, n = +nights.value || 3, was = +people.value || 2, d = (day.value || '').split('-').map(Number);
    if (people.options && people.options.length !== room) { people.innerHTML = ''; for (var i = 1; i <= room; i++) people.add(new Option(i, i)); people.value = Math.min(was, room); }
    var end = d.length === 3 ? new Date(d[0], d[1] - 1, d[2] + n - 1) : null;
    closed = !!end && (d[1] === 4 || end.getMonth() === 3);
    if (closed) { bill.textContent = 'We are closed in April. Choose another day.'; return; }
    bill.textContent = (r.value || 'Your cabin') + ', ' + n + ' nights: '; // without a choice of cabins, the price stands on the form itself: data-price in index.html
    var b = document.createElement('b'); b.textContent = 'kr\u00a0' + ((+(r.getAttribute('data-price') || form.getAttribute('data-price')) || 0) * n).toLocaleString('en-US'); bill.append(b);
  }
  var now = new Date(), two = function (v) { return ('0' + v).slice(-2); }, iso = function (d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); };
  var soon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 21); while (soon.getDay() !== 5) soon.setDate(soon.getDate() + 1); // a Friday, about three weeks from now
  if (soon.getMonth() === 3 || new Date(+soon + 2 * 864e5).getMonth() === 3) { soon = new Date(soon.getFullYear(), 4, 1); while (soon.getDay() !== 5) soon.setDate(soon.getDate() + 1); }
  day.value = iso(soon); day.min = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  form.addEventListener('change', price); price();
  form.addEventListener('input', function () { answer.textContent = ''; }); // an old answer does not stay when you go on writing
  form.addEventListener('submit', function (e) { // nothing is sent for days on which you are closed
    if (!closed) return;
    e.preventDefault(); e.stopImmediatePropagation(); answer.className = 'answer is-wrong'; answer.textContent = 'We are closed in April. Choose another day and send it again.'; day.focus();
  }, true);
})();
