/*
  moon.js: where the moon is on a given day, and how to draw it.
  New and full moons after Jean Meeus, "Astronomical Algorithms", chapter 49, without the smallest terms: right to a few minutes.
*/
window.MOON = (function () {
  'use strict';
  var DAY = 864e5, MONTH = 29.530588861, R = Math.PI / 180;

  // the moment of a new moon (n = 0, 1, 2 …) or a full moon (n = 0.5, 1.5 …), counted from January 2000, in milliseconds
  function moment(n) {
    var T = n / 1236.85, E = 1 - 0.002516 * T, full = n % 1 !== 0, s = Math.sin;
    var M = (2.5534 + 29.1053567 * n) * R, m = (201.5643 + 385.81693528 * n + 0.0107582 * T * T) * R;
    var F = (160.7108 + 390.67050284 * n - 0.0016118 * T * T) * R, O = (124.7746 - 1.56375588 * n) * R;
    var d = 2451550.09766 + MONTH * n + 0.00015437 * T * T
      + (full ? -0.40614 : -0.4072) * s(m) + (full ? 0.17302 : 0.17241) * E * s(M) + 0.0161 * s(2 * m) + 0.0104 * s(2 * F)
      + 0.0074 * E * s(m - M) - 0.00515 * E * s(m + M) + 0.00208 * E * E * s(2 * M) - 0.00111 * s(m - 2 * F) - 0.00057 * s(m + 2 * F)
      + 0.00056 * E * s(2 * m + M) - 0.00042 * s(3 * m) + 0.00042 * E * s(M + 2 * F) + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * m - M) - 0.00017 * s(O);
    return (d - 2440587.5) * DAY;
  }
  function lunation(t) { // the number of the last new moon before this moment
    var n = Math.floor((t - moment(0)) / DAY / MONTH) + 1; while (moment(n) > t) n--; return n;
  }

  // { age: days since the new moon, phase: 0 new … 0.5 full … 1 new, lit: 0 … 1, name }
  function on(date) {
    var t = +date, n = lunation(t), a = moment(n), f = moment(n + 0.5), b = moment(n + 1);
    var phase = t < f ? 0.5 * (t - a) / (f - a) : 0.5 + 0.5 * (t - f) / (b - f);
    var names = [[0.03, 'new moon'], [0.225, 'waxing crescent'], [0.275, 'first quarter'], [0.47, 'waxing gibbous'], [0.53, 'full moon'], [0.725, 'waning gibbous'], [0.775, 'last quarter'], [0.97, 'waning crescent'], [2, 'new moon']];
    return { age: (t - a) / DAY, phase: phase, lit: (1 - Math.cos(2 * Math.PI * phase)) / 2, name: names.filter(function (x) { return phase < x[0]; })[0][1] };
  }

  function nextFull(date, count) { // the next full moons, as dates
    var out = [], n = lunation(+date) - 0.5; while (out.length < count) { if (moment(n) > +date) out.push(new Date(moment(n))); n++; } return out;
  }

  // the lit part of a moon with radius 1 around 0,0, as an SVG path. wide: go on past the edge, for a photo that has its own edge
  function lit(phase, wide) {
    var p = ((phase % 1) + 1) % 1, right = p <= 0.5, c = (right ? 1 : -1) * Math.cos(2 * Math.PI * p), side = right ? 1 : -1;
    var edge = 'M0 -1A' + Math.max(0.0001, Math.abs(c)).toFixed(4) + ' 1 0 0 ' + (c > 0 ? 1 : 0) + ' 0 1';
    return edge + (wide ? 'V1.5H' + 1.5 * side + 'V-1.5H0Z' : 'A1 1 0 0 ' + (right ? 0 : 1) + ' 0 -1Z');
  }

  var count = 0;
  function drawing(phase) { return '<svg viewBox="-1.06 -1.06 2.12 2.12" aria-hidden="true"><circle class="dark" r="1"/><path class="lit" d="' + lit(phase) + '"/></svg>'; }
  function photo(node, phase, src) { // the real moon, with the real shadow. src: another picture of a moon
    var path = node.querySelector('[data-lit]');
    if (!path) {
      var id = 'moon-' + (++count), pic = '<image href="' + (src || 'images/moon.webp') + '" x="-1" y="-1" width="2" height="2"';
      node.innerHTML = '<svg viewBox="-1 -1 2 2" aria-hidden="true"><defs><filter id="' + id + '-f" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="0.035"/></filter><mask id="' + id + '" maskUnits="userSpaceOnUse" x="-1" y="-1" width="2" height="2"><path data-lit fill="#fff" filter="url(#' + id + '-f)"/></mask></defs>'
        + pic + ' opacity=".075"/>' + pic + ' mask="url(#' + id + ')"/></svg>';
      path = node.querySelector('[data-lit]');
    }
    path.setAttribute('d', lit(phase, true));
  }

  return { on: on, nextFull: nextFull, lit: lit, drawing: drawing, photo: photo, DAY: DAY, MONTH: MONTH };
})();
