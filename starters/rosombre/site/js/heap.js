/*
  heap.js: petals that fall, lie in a heap and fly up when something goes through them.
  mountHeap({ box, canvas, src, columns, rows, count }) returns { show(n) }
    src, columns, rows   one picture with all petals in a grid, on a transparent ground
    count                how many petals there are; the first six lie on the floor, so that a small heap also looks right
*/
window.mountHeap = function (o) {
  'use strict';
  var box = o.box, canvas = o.canvas, ctx = canvas && canvas.getContext && canvas.getContext('2d');
  if (!box || !ctx) return null;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, img = new Image(), all = [], W = 0, H = 0, D = 1, want = o.count, seen = false, near = false, running = false, last = 0;
  var seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (var i = 0; i < o.count; i++) all.push({ i: i, u: i < 6 ? 0.2 + 0.12 * i + 0.05 * rnd() : (i + rnd()) / o.count, z: i < 6 ? 0 : rnd(), s: 0.78 + 0.5 * rnd(), k: Math.floor(rnd() * o.columns * o.rows), a: rnd() * 6.3, f: 1.2 + 1.6 * rnd(), p: rnd() * 6.3, x: 0, y: -999, vx: 0, vy: 0, va: 0, air: true, out: false, on: false });
  var order = all.slice().sort(function (a, b) { return b.z - a.z; }); // the lowest petals are drawn last, in front

  function floor(p) { // where a petal comes to lie: on a soft hill, higher up for the ones that lie on others
    var t = p.x / W, hill = 0.5 + 0.28 * Math.sin(t * 5.1 + 0.6) + 0.22 * Math.sin(t * 11.7 + 2.1);
    return H - unit() * 0.34 - p.z * hill * Math.min(H * 0.24, 210);
  }
  function unit() { return clampTo(W * 0.05, 46, 78); }
  function clampTo(v, a, b) { return v < a ? a : v > b ? b : v; }
  function place(p, from) { p.x = p.u * W; p.on = true; p.out = false; p.vx = p.vy = 0; if (calm) { p.y = floor(p); p.air = false; } else { p.y = from - 40 - rnd() * H * 0.4; p.vy = 420; p.air = true; } }
  function size() {
    var r = box.getBoundingClientRect(), w = W; D = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
    canvas.width = Math.round(W * D); canvas.height = Math.round(H * D);
    all.forEach(function (p) { if (w) p.x *= W / w; if (p.on && !p.air) p.y = floor(p); }); draw();
  }
  function draw() {
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
    if (!img.naturalWidth) return;
    var cw = img.naturalWidth / o.columns, ch = img.naturalHeight / o.rows, u = unit() * 1.75;
    order.forEach(function (p) {
      if (!p.on || p.y < -u) return;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); if (p.air) ctx.scale(1, 0.62 + 0.38 * Math.abs(Math.cos(last / 1000 * p.f + p.p)));
      ctx.drawImage(img, (p.k % o.columns) * cw, Math.floor(p.k / o.columns) * ch, cw, ch, -u * p.s / 2, -u * p.s / 2 * ch / cw, u * p.s, u * p.s * ch / cw); ctx.restore();
    });
  }
  function tick(t) {
    var dt = Math.min(0.033, (t - last) / 1000 || 0.016), busy = false; last = t;
    all.forEach(function (p) {
      if (!p.on || !p.air) return; busy = true;
      p.vy += 980 * dt; p.vx += Math.sin(t / 1000 * p.f * 1.6 + p.p) * 260 * dt;
      var drag = Math.exp(-1.9 * dt); p.vx *= p.out ? 1 : drag; p.vy *= p.out ? 1 : drag; p.va += (p.vx * 0.012 - p.va) * 2 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      if (p.out) { if (p.x > W + 120 || p.y > H + 120) p.on = p.air = false; return; }
      if (p.x < 0) { p.x = 0; p.vx = Math.abs(p.vx); } if (p.x > W) { p.x = W; p.vx = -Math.abs(p.vx); }
      if (p.y >= floor(p) && p.vy > 0) { p.y = floor(p); p.air = false; p.vx = p.vy = p.va = 0; }
    });
    draw(); running = busy && near; if (running) requestAnimationFrame(tick);
  }
  function go() { if (running || !near) return; running = true; last = performance.now(); requestAnimationFrame(tick); }

  /* ---- wind: whatever moves through the heap lifts it -------------------------------------------- */
  var before = null;
  function wind(e) {
    if (calm || !seen) return;
    var r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, t = performance.now(), b = before; before = { x: x, y: y, t: t };
    if (!b || t - b.t > 120 || t === b.t) return;
    var vx = clampTo((x - b.x) / (t - b.t) * 1000, -1500, 1500), vy = clampTo((y - b.y) / (t - b.t) * 1000, -1500, 1500), speed = Math.hypot(vx, vy), reach = unit() * 2.3;
    if (speed < 60) return;
    all.forEach(function (p) {
      if (!p.on || p.out) return; var d = Math.hypot(p.x - x, p.y - y); if (d > reach) return;
      var f = 1 - d / reach; p.vx += vx * 0.42 * f; p.vy += Math.min(vy, 0) * 0.42 * f - (170 + speed * 0.22) * f; p.va += (vx > 0 ? 5 : -5) * f; p.air = true;
    });
    go();
  }
  box.addEventListener('pointermove', wind); box.addEventListener('touchmove', function (e) { wind(e.touches[0]); }, { passive: true });

  function show(n) {
    want = n; if (!seen) return;
    all.forEach(function (p) {
      if (p.i < n) { if (!p.on || p.out) place(p, 0); } // these fall from above
      else if (p.on && !p.out) { if (calm) p.on = false; else { p.out = p.air = true; p.vx = 700 + 900 * rnd(); p.vy = -500 - 500 * rnd(); } } // and these blow away
    });
    if (calm) draw(); else go();
  }
  new IntersectionObserver(function (es) {
    near = es[es.length - 1].isIntersecting; if (!near) return;
    if (!seen) { seen = true; size(); show(want); } go();
  }, { rootMargin: '0px 0px -30% 0px' }).observe(box);
  addEventListener('resize', size); img.onload = function () { size(); }; img.src = o.src;
  return { show: show };
};
