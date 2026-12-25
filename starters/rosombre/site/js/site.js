/*
  site.js: what this page does with the film, the ten hours of the night and the 140 petals.
  The words of the page are in index.html. Colors and sizes are in css/site.css. The petals themselves are in js/heap.js.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement;

  /* ---- the film, and the name that stands inside it -------------------------------------------- */
  var track = $('[data-film]'), stage = $('[data-stage]'), giant = $('[data-giant]'), film, there = false;
  var other = !window.FILM || !window.FILM.original; // your own film: the bottle and the red petals of the first film are not in it
  root.classList.toggle('other-film', other);
  $$('i', giant).forEach(function (n, i) { // the storm takes every letter in its own direction
    n.style.setProperty('--x', [-22, -14, -9, -3, 4, 9, 15, 23][i % 8]); n.style.setProperty('--y', [-9, 13, -16, 9, -14, 12, -7, 15][i % 8]); n.style.setProperty('--r', [-50, 38, -24, 60, -46, 30, -64, 42][i % 8]);
  });
  var LEAVES = [0.02, 0.19], RETURNS = [0.845, 0.955]; // where in the film the name goes away, and where it comes back
  window.film = film = window.mountFilm && window.mountFilm({ // handy in the browser console: film.state()
    track: track,
    canvas: $('canvas', track),
    // where on the scroll each chapter of the film is reached, and how long it rests there
    stops: [{ at: 0, hold: 0.05 }, { at: 0.25, hold: 0 }, { at: 0.47, hold: 0.03 }, { at: 0.7, hold: 0.02 }, { at: 0.95, hold: 0.08 }],
    onFrame: function (s) {
      var away = s.film < 0.5 ? clamp((s.film - LEAVES[0]) / (LEAVES[1] - LEAVES[0]), 0, 1) : clamp((RETURNS[1] - s.film) / (RETURNS[1] - RETURNS[0]), 0, 1);
      stage.style.setProperty('--away', (away * away * (3 - 2 * away)).toFixed(3));
      stage.classList.toggle('is-closed', s.film > 0.8);
      there = away < 1 && s.scroll < 1; if (there) lift();
    }
  });

  /* ---- the petals in front of the name ------------------------------------------------------------
     Every picture of the film is drawn a second time, above the letters, and a small program for the
     graphics chip keeps only what is red. So the petals fly in front of the name. It needs the page to
     come from a server; opened as a file, the letters simply stand in front. */
  var front = $('[data-petals]'), gl = null, last = -1, running = false, before = 0, late = 0;
  function start() {
    if (other || !front.getContext || !(gl = front.getContext('webgl', { premultipliedAlpha: true, antialias: false }))) return gl = null;
    var make = function (type, text) { var s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; }, p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 d;'
      + 'float red(vec2 p){vec3 c=texture2D(t,p).rgb;return max(smoothstep(.05,.17,c.r-max(c.g,c.b)),smoothstep(.36,.5,c.r)*smoothstep(.12,.26,c.r-c.b));}'
      // the edge: the middle of nine points, and a little inside the petal, so that no dark rim stays. Then a soft shadow on the letters
      + 'void main(){vec4 c=texture2D(t,v);float a=0.,s=0.;for(int i=0;i<9;i++)a+=red(v+d*.14*vec2(mod(float(i),3.)-1.,floor(float(i)/3.)-1.));'
      + 'a=smoothstep(.5,.96,a/9.);if(a<1.)for(int i=0;i<24;i++){float f=float(i)*2.4,r=sqrt((float(i)+.5)/24.)*1.9;s+=red(v+d*(vec2(cos(f),sin(f))*r+vec2(-.7,1.2)));}'
      + 's=s/24.;s=s*s*(3.-2.*s)*.5*(1.-a);gl_FragColor=vec4(c.rgb*a,a+s);}'));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return gl = null;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    gl.size = gl.getUniformLocation(p, 'd');
  }
  function lift() { if (!running && gl) { running = true; requestAnimationFrame(step); } }
  function step(t) {
    running = false; if (!gl || !film) return;
    // a computer without a graphics chip cannot keep up with this: after three late pictures the letters stand in front, and the page stays quick
    late = before && t - before > 120 ? late + 1 : 0; before = t; if (late > 2) { gl = null; front.classList.remove('is-ready'); return; }
    var from = $('canvas', track), now = film.state().shown;
    if (now > -1 && now !== last) {
      last = now;
      try {
        if (front.width !== from.width || front.height !== from.height) { front.width = from.width; front.height = from.height; gl.viewport(0, 0, front.width, front.height); gl.uniform2f(gl.size, 12 / front.width, 12 / front.height); }
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, from); gl.drawArrays(gl.TRIANGLES, 0, 3); front.classList.add('is-ready');
      } catch (e) { gl = null; front.classList.remove('is-ready'); return; }
    }
    if (there) lift(); else front.classList.remove('is-ready'), last = -1, before = 0;
  }
  front.addEventListener('webglcontextlost', function () { gl = null; front.classList.remove('is-ready'); });
  start(); if (film) film.refresh(); if (there) lift();

  /* ---- the menu --------------------------------------------------------------------------------------- */
  var top = $('[data-top]'), button = $('[data-menu]'), links = $('[data-links]');
  function isOpen() { return links.classList.contains('is-open'); }
  function menu(open, back) {
    root.classList.toggle('menu-open', open); links.classList.toggle('is-open', open); top.classList.toggle('is-open', open); button.setAttribute('aria-expanded', open); $('span', button).textContent = open ? 'Close' : 'Menu';
    if (back) button.focus();
  }
  button.addEventListener('click', function () { menu(!isOpen()); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) menu(false, true); });
  document.addEventListener('focusin', function (e) { if (isOpen() && !links.contains(e.target) && !top.contains(e.target)) menu(false); });

  /* ---- the header: like the ground under it, and out of the way while you read on ----------------------- */
  var grounds = $$('[data-ground]'), before = scrollY, seen = false;
  function head() {
    var d = scrollY - before, light = false, end = track.getBoundingClientRect().bottom, past = end < innerHeight - 2; before = scrollY;
    grounds.forEach(function (g) { var r = g.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) light = g.getAttribute('data-ground') === 'light'; });
    top.classList.toggle('on-light', light); top.classList.toggle('in-film', !past);
    // it leaves while you read on. When it comes back it brings its own ground, so that it never stands on the words
    if (!past) top.classList.remove('is-bar', 'is-away');
    else { if (d < -2 || !seen) top.classList.add('is-bar'); if (Math.abs(d) > 2) top.classList.toggle('is-away', d > 0); }
    seen = true;
  }

  /* ---- ten hours: each picture has its hour, and the clock runs between them ------------------------------- */
  var night = $('[data-night]'), hours = $$('[data-hour]', night), clock = $('[data-clock]'), half = $('[data-half]'), told = '';
  function run() {
    var r = night.getBoundingClientRect(), n = hours.length - 1; if (n < 1 || r.top > innerHeight || r.bottom < 0) return;
    var p = clamp(-r.top / (r.height - innerHeight || 1), 0, 1) * (n + 0.9) - 0.2, a = clamp(Math.floor(p), 0, n), f = clamp((p - a - 0.5) / 0.5, 0, 1); if (p < 0) f = 0; if (a === n) f = 0;
    f = f * f * (3 - 2 * f);
    var time = +hours[a].getAttribute('data-hour'), next = hours[a + 1] ? +hours[a + 1].getAttribute('data-hour') : time, m = Math.round((time + (next - time) * f) / 5) * 5 % 1440, h = Math.floor(m / 60);
    var text = (h % 12 || 12) + ':' + ('0' + m % 60).slice(-2); if (text !== told) { told = text; clock.textContent = text; half.textContent = h < 12 ? 'am' : 'pm'; }
    hours.forEach(function (el, i) { var v = i === a ? clamp(1 - f * 2, 0, 1) : i === a + 1 ? clamp(f * 2 - 1, 0, 1) : 0; // the light goes out, and comes on over the next thing
       el.style.setProperty('--on', v.toFixed(3)); el.style.setProperty('--say', (i === a ? clamp(1 - f * 2.4, 0, 1) : i === a + 1 ? clamp(f * 2.4 - 1.4, 0, 1) : 0).toFixed(3)); });
  }
  night.classList.toggle('is-running', !calm.matches && hours.length > 1); night.style.setProperty('--pictures', hours.length); // one picture alone simply stands on the page
  function move() { head(); if (!calm.matches) run(); }
  addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); move();

  /* ---- the heap of petals ------------------------------------------------------------------------------------- */
  var heap = window.mountHeap && window.mountHeap({ box: $('[data-roses]'), canvas: $('[data-heap]'), src: 'images/petals.webp', columns: 4, rows: 3, count: 140 });
  $$('[data-heap-of]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = +b.getAttribute('data-heap-of'); if (heap) heap.show(n); $('[data-count]').textContent = n; $('[data-vessel]').textContent = b.getAttribute('data-in') || 'bottle';
      $$('[data-heap-of]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    });
  });

  /* ---- buttons that already know what you want ---------------------------------------------------------------------- */
  $$('[data-choose]').forEach(function (a) { a.addEventListener('click', function () { $$('input[name=order]').forEach(function (i) { i.checked = i.value === a.getAttribute('data-choose'); }); }); });
})();
