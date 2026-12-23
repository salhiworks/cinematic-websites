/*
  plan.js: the "Will it fit?" room plan. Everything is in centimetres.
  To change a piece, edit PIECES: w and d are its width and depth on the floor.
*/
(function () {
  'use strict';
  var PIECES = {
    chair: { name: 'chair', w: 78, d: 82, x: 520, y: 100, turn: 0, on: true, draw: function (w, d) { return '<path d="M0 0H' + w + 'V' + d + 'H0Z" class="edge"/><path d="M12 0V' + d + 'M' + (w - 12) + ' 0V' + d + '"/>'; } },
    table: { name: 'table', w: 140, d: 140, x: 330, y: 220, turn: 0, on: false, draw: function (w) { return '<circle cx="' + w / 2 + '" cy="' + w / 2 + '" r="' + w / 2 + '" class="edge"/><path d="M' + w / 2 + ' 30V' + (w - 30) + 'M30 ' + w / 2 + 'H' + (w - 30) + '"/>'; } },
    sofa: { name: 'sofa', w: 290, d: 105, x: 200, y: 60, turn: 0, on: true, draw: function (w, d) { return '<rect width="' + w + '" height="' + d + '" rx="26" class="edge"/><path d="M26 32H' + (w - 26) + 'M26 0V' + d + 'M' + (w - 26) + ' 0V' + d + 'M' + w / 3 + ' 32V' + d + 'M' + w * 2 / 3 + ' 32V' + d + '"/>'; } },
    low: { name: 'low table', w: 120, d: 60, x: 200, y: 200, turn: 0, on: true, draw: function (w, d) { return '<rect width="' + w + '" height="' + d + '" class="edge"/>'; } }
  };
  var WALL = 14, PASS = 60; // the thickness of the walls, and the narrowest way through that still feels comfortable

  var svg = document.querySelector('[data-plan]'); if (!svg) return;
  var room = { w: 640, d: 440 }, unit = 'cm', chosen = null, drag = null;
  var NS = 'http://www.w3.org/2000/svg';
  var part = function (q) { return document.querySelector(q) || document.createElement('i'); }; // a part you removed gets an empty stand-in
  var verdict = part('[data-verdict]');

  window.toUnit = function (cm) { return unit === 'cm' ? String(Math.round(cm)) : (cm / 2.54).toFixed(1).replace(/\.0$/, ''); };
  window.unitName = function () { return unit; };

  function size(p) { return p.turn % 2 ? { w: p.d, d: p.w } : { w: p.w, d: p.d }; }
  function keepInside(p) {
    var s = size(p);
    p.x = Math.max(s.w / 2, Math.min(room.w - s.w / 2, p.x));
    p.y = Math.max(s.d / 2, Math.min(room.d - s.d / 2, p.y));
  }
  function list() { return Object.keys(PIECES).map(function (k) { return PIECES[k]; }).filter(function (p) { return p.on; }); }

  svg.innerHTML = '<rect class="wall" data-w/><rect class="ground" data-g/><path class="gap" data-gap/><path class="swing" data-swing/><g data-all></g>';
  var all = svg.querySelector('[data-all]');
  Object.keys(PIECES).forEach(function (k) {
    var p = PIECES[k], g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'piece ' + k); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
    g.setAttribute('aria-label', 'The ' + p.name + '. Move it with the arrow keys, turn it with R.');
    g.innerHTML = '<g>' + p.draw(p.w, p.d) + '</g><text>' + p.name + '</text>';
    p.el = g; all.appendChild(g);
    g.addEventListener('focus', function () { chosen = p; draw(); });
    g.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 50 : 10, m = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (m) { p.x += m[0]; p.y += m[1]; keepInside(p); draw(); e.preventDefault(); }
      if (e.key === 'r' || e.key === 'R') turn(p);
    });
    g.addEventListener('pointerdown', function (e) {
      var at = point(e); drag = { p: p, dx: p.x - at.x, dy: p.y - at.y }; chosen = p;
      g.setPointerCapture(e.pointerId); all.appendChild(g); g.focus({ preventScroll: true }); draw(); e.preventDefault();
    });
    g.addEventListener('pointermove', function (e) { if (!drag || drag.p !== p) return; var at = point(e); p.x = at.x + drag.dx; p.y = at.y + drag.dy; keepInside(p); draw(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { g.addEventListener(n, function () { drag = null; }); });
  });
  function point(e) { var m = svg.getScreenCTM().inverse(), q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(m); }
  function turn(p) { p.turn = (p.turn + 1) % 4; keepInside(p); draw(); }

  /* the free floor between two pieces: below zero means that they touch */
  function between(a, b) {
    var s = size(a), t = size(b), dx = Math.abs(a.x - b.x) - (s.w + t.w) / 2, dy = Math.abs(a.y - b.y) - (s.d + t.d) / 2;
    return dx > 0 && dy > 0 ? Math.sqrt(dx * dx + dy * dy) : Math.max(dx, dy);
  }
  /* a piece that comes into the room looks for free floor first, away from the others and from the door */
  function settle(p) {
    var s = size(p), others = list().filter(function (q) { return q !== p; }), best = null, door = { x: room.w * 0.16 + 45, y: room.d - 45, w: 90, d: 90, turn: 0 };
    for (var y = s.d / 2; y <= room.d - s.d / 2; y += 10) for (var x = s.w / 2; x <= room.w - s.w / 2; x += 10) {
      var at = { x: x, y: y, w: p.w, d: p.d, turn: p.turn }, free = Math.min.apply(null, others.concat(door).map(function (q) { return between(at, q); })), far = Math.abs(x - p.x) + Math.abs(y - p.y);
      if (free >= 0 && (!best || Math.min(free, PASS) - far / 1000 > best.v)) best = { x: x, y: y, v: Math.min(free, PASS) - far / 1000 };
    }
    if (best) { p.x = best.x; p.y = best.y; }
  }
  function judge() {
    var L = list(), hit = [], tight = null, big = null;
    L.forEach(function (p, i) {
      p.bad = false; var s = size(p);
      if (s.w > room.w || s.d > room.d) big = p;
      L.slice(i + 1).forEach(function (q) {
        var g = between(p, q), pair = [p, q];
        var close = (p === PIECES.sofa && q === PIECES.low) ? 30 : PASS; // a low table may stand nearer to the sofa
        if (g < 0) hit.push(pair); else if (g < close && (!tight || g < tight.g)) tight = { g: g, pair: pair };
      });
    });
    hit.forEach(function (h) { h[0].bad = h[1].bad = true; });
    if (!L.length) return 'The room is empty. That is also a choice.';
    if (big) { big.bad = true; return 'The ' + big.name + ' is larger than this room.'; }
    if (hit.length) return 'The ' + hit[0][0].name + ' and the ' + hit[0][1].name + ' are in the same place.';
    if (tight) return 'It fits, but there are only ' + window.toUnit(tight.g) + ' ' + unit + ' between the ' + tight.pair[0].name + ' and the ' + tight.pair[1].name + '.';
    var used = L.reduce(function (n, p) { return n + p.w * p.d; }, 0) / (room.w * room.d);
    return 'It fits. ' + Math.round((1 - used) * 100) + ' percent of the floor stays free.';
  }
  function set(sel, o) { var e = svg.querySelector(sel); Object.keys(o).forEach(function (k) { e.setAttribute(k, o[k]); }); }
  function draw() {
    svg.setAttribute('viewBox', [-WALL, -WALL, room.w + WALL * 2, room.d + WALL * 2].join(' '));
    set('[data-w]', { x: -WALL, y: -WALL, width: room.w + WALL * 2, height: room.d + WALL * 2 });
    set('[data-g]', { width: room.w, height: room.d });
    var x = room.w * 0.16; // the doorway, 90 cm wide
    set('[data-gap]', { d: 'M' + x + ' ' + (room.d - 1) + 'h90v' + (WALL + 1) + 'h-90z' });
    set('[data-swing]', { d: 'M' + x + ' ' + room.d + 'v-90a90 90 0 0 1 90 90' });
    var words = judge(); if (verdict.textContent !== words) verdict.textContent = words;
    Object.keys(PIECES).forEach(function (k) {
      var p = PIECES[k], s = size(p);
      p.el.style.display = p.on ? '' : 'none';
      p.el.classList.toggle('is-bad', !!p.bad); p.el.classList.toggle('is-chosen', p === chosen);
      p.el.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
      p.el.firstChild.setAttribute('transform', 'rotate(' + p.turn * 90 + ') translate(' + -p.w / 2 + ' ' + -p.d / 2 + ')');
      p.el.lastChild.setAttribute('y', s.d / 2 > 40 ? 6 : 6);
    });
  }

  document.querySelectorAll('[data-room]').forEach(function (r) {
    r.addEventListener('input', function () { room[r.getAttribute('data-room')] = +r.value; list().forEach(keepInside); words(); draw(); });
  });
  part('[data-pieces]').addEventListener('change', function (e) {
    var p = PIECES[e.target.value]; p.on = e.target.checked; keepInside(p); if (p.on) { settle(p); chosen = p; } draw();
  });
  part('[data-turn]').addEventListener('click', function () { turn(chosen && chosen.on ? chosen : list()[0] || PIECES.chair); });
  function words() {
    document.querySelectorAll('[data-out]').forEach(function (o) { o.textContent = window.toUnit(room[o.getAttribute('data-out')]) + ' ' + unit; });
    document.querySelectorAll('[data-size]').forEach(function (d) { d.textContent = d.getAttribute('data-size').split(' ').map(Number).map(window.toUnit).join(' × ') + ' ' + unit; });
  }
  document.querySelectorAll('input[name=unit]').forEach(function (r) { r.addEventListener('change', function () { unit = r.value; words(); draw(); }); });
  chosen = PIECES.sofa; words(); draw();
})();
