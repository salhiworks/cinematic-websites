/*
  film.js: plays a film by scrolling.

  The film is a folder of numbered pictures (site/film/). film/film.js lists them.
  This file loads them, coarse to fine, and draws the one that belongs to the
  scroll position. You should not need to edit it. To change the film, use
  tools/media.mjs. To change what happens on the page, use site.js.

  mountFilm({ track, canvas, stops, onFrame }) returns { go(n), refresh(), state }
    track   the tall section that is scrolled through
    canvas  the canvas inside it
    stops   one entry per chapter of the film: { at: 0…1, hold: 0…1 }
            at   = where on the scroll this chapter is reached
            hold = how long the film rests there
    onFrame called after each change with { scroll, film, frame, loaded, still }
*/
(function () {
  'use strict';

  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  window.mountFilm = function (o) {
    var F = window.FILM, track = o.track, canvas = o.canvas;
    if (!F || !track || !canvas || !canvas.getContext) return null;

    var ctx = canvas.getContext('2d', { alpha: false });
    var calm = matchMedia('(prefers-reduced-motion: reduce)');
    var tall = matchMedia('(max-aspect-ratio: 4/5)');
    var net = navigator.connection || {};
    var thrifty = !!net.saveData || /(^|-)2g$/.test(net.effectiveType || '');
    var local = location.protocol === 'file:';
    var N = F.frames, cues = [], set, gen = 0;
    var marks = F.chapters.map(function (c) { return clamp(Math.round(c * (N - 1)), 0, N - 1); });
    var stops = (o.stops && o.stops.length === F.chapters.length) ? o.stops
      : F.chapters.map(function (c) { return { at: c, hold: 0 }; });

    /* ---- scroll position to film position ------------------------------ */
    function filmAt(p) {
      var last = stops.length - 1;
      if (last < 1) return p;
      for (var i = 0; i < last; i++) {
        var a = stops[i].at + (stops[i].hold || 0) / 2, b = stops[i + 1].at - (stops[i + 1].hold || 0) / 2;
        if (p <= a) return F.chapters[i];
        if (p < b) {
          var t = (p - a) / (b - a), s = t * t * (3 - 2 * t);
          return F.chapters[i] + (F.chapters[i + 1] - F.chapters[i]) * (t * 0.45 + s * 0.55);
        }
      }
      return F.chapters[last];
    }

    /* ---- loading: a rough film first, then every picture in between ---- */
    var files, level, tries, inFlight, done, wanted, broken;
    function reset() {
      gen++;
      set = F.sets[(tall.matches || thrifty) && F.sets.phone ? 'phone' : 'desktop'];
      canvas.width = set.width; canvas.height = set.height;
      files = new Array(N); level = new Uint8Array(N); tries = new Uint8Array(N);
      inFlight = done = broken = 0;
      bitmaps.forEach(function (b) { if (b.close) b.close(); }); bitmaps.clear(); decoding.clear();
      var finest = calm.matches ? 0 : thrifty ? 3 : 6;
      wanted = 0;
      for (var i = 0; i < N; i++) {
        var l = marks.indexOf(i) > -1 ? 0 : i % 32 === 0 ? 1 : i % 16 === 0 ? 2 : i % 8 === 0 ? 3 : i % 4 === 0 ? 4 : i % 2 === 0 ? 5 : 6;
        level[i] = l <= finest ? l : 9;
        if (level[i] < 9) wanted++;
      }
      shown = -1;
      feed();
    }
    function url(i) { return set.path + String(i + 1).padStart(4, '0') + '.' + F.ext + (F.version ? '?v=' + F.version : ''); }
    function next() {
      var best = -1, score = Infinity, here = Math.round(now * (N - 1));
      for (var i = 0; i < N; i++) {
        if (files[i] || level[i] > 8) continue;
        var s = level[i] * 1000 + Math.abs(i - here);
        if (s < score) { score = s; best = i; }
      }
      return best;
    }
    function feed() {
      var limit = done < 12 ? 6 : 10;
      while (inFlight < limit) {
        var i = next();
        if (i < 0) return;
        fetchOne(i, gen);
      }
    }
    function fetchOne(i, g) {
      files[i] = 'loading'; inFlight++;
      var job = local ? new Promise(function (ok, no) {
        var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = url(i);
      }) : fetch(url(i)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); });
      job.then(function (file) {
        if (g !== gen) return;
        files[i] = file; inFlight--; done++; wake(); feed();
      }, function () {
        if (g !== gen) return;
        inFlight--;
        if (++tries[i] < 3) { files[i] = undefined; setTimeout(function () { if (g === gen) feed(); }, 600 * tries[i]); }
        else { files[i] = null; level[i] = 9; broken++; feed(); }
      });
    }

    /* ---- decoding: only the pictures around the current one are kept ---- */
    var bitmaps = new Map(), decoding = new Set();
    var room = (navigator.deviceMemory && navigator.deviceMemory < 4) ? 14 : 26;
    function ready(i) { return files[i] && files[i] !== 'loading'; }
    function decode(i) {
      if (!ready(i) || bitmaps.has(i) || decoding.has(i) || decoding.size > 5) return;
      if (local || !window.createImageBitmap) { keep(i, files[i]); return; }
      decoding.add(i); var g = gen;
      createImageBitmap(files[i]).then(function (b) {
        if (g !== gen) { b.close(); return; }
        decoding.delete(i); keep(i, b); wake();
      }, function () { if (g === gen) { decoding.delete(i); level[i] = 9; files[i] = null; } });
    }
    function keep(i, b) {
      bitmaps.set(i, b);
      if (bitmaps.size <= room) return;
      var far = -1, d = -1, here = Math.round(now * (N - 1));
      bitmaps.forEach(function (_, k) { var x = Math.abs(k - here); if (x > d && k !== shown) { d = x; far = k; } });
      if (far > -1) { var old = bitmaps.get(far); if (old.close) old.close(); bitmaps.delete(far); }
    }
    function nearest(i, test) {
      for (var d = 0; d < N; d++) {
        if (i - d >= 0 && test(i - d)) return i - d;
        if (i + d < N && test(i + d)) return i + d;
      }
      return -1;
    }

    /* ---- drawing --------------------------------------------------------- */
    var now = 0, goal = 0, scroll = 0, shown = -1, frame = 0, ticking = false, last = 0, way = 1, told = '';
    function measure() {
      var r = track.getBoundingClientRect(), len = r.height - innerHeight;
      scroll = len > 0 ? clamp(-r.top / len, 0, 1) : 0;
      goal = filmAt(scroll);
      if (calm.matches) { // no moving picture: show the still of the nearest chapter
        var k = 0; stops.forEach(function (s, i) { if (scroll >= (i ? (stops[i - 1].at + s.at) / 2 : -1)) k = i; });
        goal = F.chapters[k];
      }
      return r.bottom > -innerHeight && r.top < innerHeight * 2;
    }
    function tick(t) {
      ticking = false;
      var near = measure(), dt = Math.min(64, t - last || 16); last = t;
      if (calm.matches || !near) now = goal;
      else {
        var gap = goal - now; if (gap) way = gap > 0 ? 1 : -1;
        now = Math.abs(gap) < 0.0004 ? goal : now + gap * (1 - Math.exp(-dt / 85));
      }
      frame = Math.round(now * (N - 1));
      if (near) {
        var i = nearest(frame, function (k) { return bitmaps.has(k); });
        if (i > -1 && i !== shown) { ctx.drawImage(bitmaps.get(i), 0, 0, set.width, set.height); shown = i; canvas.classList.add('is-ready'); }
        var j = nearest(frame, ready);
        if (j > -1) decode(j);
        for (var a = 1; a < 12; a++) { var k = frame + a * way; if (k >= 0 && k < N) decode(k); if (a < 5) { k = frame - a * way; if (k >= 0 && k < N) decode(k); } }
      }
      tell();
      if (near && (now !== goal || decoding.size)) wake();
    }
    function wake() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
    function tell() {
      var key = scroll.toFixed(4) + frame + (done === wanted);
      if (key === told) return; told = key;
      for (var i = 0; i < cues.length; i++) {
        var c = cues[i], on = scroll >= c.a && scroll <= c.b;
        if (on !== c.on) { c.on = on; c.el.classList.toggle('is-on', on); c.el.classList.toggle('is-past', scroll > c.b); }
        if (on || c.t !== (scroll > c.b ? 1 : 0)) { c.t = clamp((scroll - c.a) / (c.b - c.a || 1), 0, 1); c.el.style.setProperty('--t', c.t.toFixed(4)); }
      }
      if (o.onFrame) o.onFrame({ scroll: scroll, film: now, frame: frame, loaded: wanted ? done / wanted : 1, still: calm.matches });
    }

    /* ---- words that come and go: <div data-cue="0.10 0.24"> --------------
       data-cue-tall="0.08 0.30" is used instead on phones and other upright
       windows, where the words have their own place and can stay longer. */
    function times() {
      cues.forEach(function (c) {
        var v = (tall.matches && c.el.getAttribute('data-cue-tall') || c.el.getAttribute('data-cue')).split(/\s+/).map(Number);
        c.a = v[0]; c.b = v[1];
      });
      told = '';
    }
    [].forEach.call(track.querySelectorAll('[data-cue]'), function (el) {
      var c;
      cues.push(c = { el: el, on: null, t: -1 });
      el.addEventListener('focusin', function () { if (!c.on) to((c.a + c.b) / 2); });
    });
    times();
    function to(p, how) {
      var r = track.getBoundingClientRect();
      scrollTo({ top: Math.round(scrollY + r.top + p * (r.height - innerHeight)), behavior: how || (calm.matches ? 'auto' : 'smooth') });
    }

    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    [tall, calm].forEach(function (m) { if (m.addEventListener) m.addEventListener('change', function () { times(); reset(); wake(); }); });
    measure(); now = goal; reset(); wake();

    return {
      go: function (n) { to(stops[clamp(n, 0, stops.length - 1)].at); },
      to: to, refresh: wake, stops: stops,
      state: function () { return { set: set.path, frames: N, wanted: wanted, loaded: done, failed: broken, decoded: bitmaps.size, frame: frame, shown: shown, scroll: scroll, film: now }; }
    };
  };
})();
