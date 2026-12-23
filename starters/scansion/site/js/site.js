/*
  site.js: what this page does with the film, the verse, the hands and the engraving.
  The words of the page are in index.html. Colours and sizes are in css/site.css.
*/
(function () {
  'use strict';
  // a part you removed from index.html gets an empty stand-in here, so that everything else keeps working
  var $ = function (s, p) { return (p || document).querySelector(s) || document.createElement('i'); };
  var $$ = function (s, p) { return [].slice.call((p || document).querySelectorAll(s)); };

  /* ---- the verse: a bar over every stressed syllable -------------------------------
     data-scan="The ^plate is ^bare, and ^ev·ery ^hole is ^planned."
     ^ marks a stressed syllable, · splits a word into syllables.
     The plain sentence stays in the page for screen readers.                          */
  $$('[data-scan]').forEach(function (el) {
    var plain = document.createElement('span'), marked = document.createElement('span'), beats = 0;
    plain.className = 'hidden'; plain.textContent = el.textContent; marked.setAttribute('aria-hidden', 'true');
    el.getAttribute('data-scan').split(/\s+/).forEach(function (word, i) {
      if (i) marked.appendChild(document.createTextNode(' '));
      var w = document.createElement('span'); w.className = 'w';
      word.split('·').forEach(function (part) {
        var m = part.replace('^', '').match(/^(.*?)([,.;:!?]*)$/), s = document.createElement('span');
        s.textContent = m[1]; if (part.charAt(0) === '^') { s.className = 'b'; s.style.setProperty('--i', beats++); }
        w.appendChild(s); w.appendChild(document.createTextNode(m[2]));
      });
      marked.appendChild(w);
    });
    el.style.setProperty('--beats', beats);
    el.textContent = ''; el.appendChild(plain); el.appendChild(marked);
  });

  /* ---- the film and its five bars --------------------------------------------------- */
  var track = $('[data-film]'), bars = $$('[data-go]');
  // where on the scroll each chapter of the film is reached, and how long it rests there
  var stops = [{ at: 0, hold: 0.04 }, { at: 0.15, hold: 0.03 }, { at: 0.31, hold: 0.04 }, { at: 0.48, hold: 0.05 }, { at: 0.65, hold: 0.04 }, { at: 0.81, hold: 0.04 }, { at: 0.95, hold: 0.06 }];
  var edges = [0.1, 0.23, 0.4, 0.56, 0.73, 1]; // where one bar ends and the next begins
  // on wide windows the picture is cut at the top or the bottom: which part you see at each point of the scroll (0 = top, 100 = bottom)
  var tilt = [[0, 0], [0.04, 0], [0.13, 100], [0.2, 100], [0.31, 85], [0.48, 70], [0.65, 75], [0.78, 30], [1, 45]], screen = $('.screen', track);
  function look(at) {
    for (var i = 1; i < tilt.length - 1 && tilt[i][0] < at; i++);
    var a = tilt[i - 1], b = tilt[i], t = Math.max(0, Math.min(1, (at - a[0]) / (b[0] - a[0])));
    return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t);
  }
  var film = window.mountFilm && window.mountFilm({
    track: track,
    canvas: $('canvas', track),
    stops: stops,
    onFrame: function (s) {
      screen.style.setProperty('--tilt', look(s.scroll).toFixed(1) + '%');
      bars.forEach(function (b, i) {
        var t = Math.max(0, Math.min(1, (s.scroll - edges[i]) / (edges[i + 1] - edges[i])));
        b.style.setProperty('--full', t.toFixed(3));
        if (s.scroll >= edges[i] && (s.scroll < edges[i + 1] || i === 4)) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }
  });
  window.film = film; // handy in the browser console: film.state()
  bars.forEach(function (b) { b.addEventListener('click', function (e) { if (film) { e.preventDefault(); film.go(+b.getAttribute('data-go')); } }); });

  /* ---- menu on phones ------------------------------------------------------------------ */
  var top = $('[data-top]'), menu = $('[data-menu]');
  var toggle = function (open) { top.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', function () { toggle(menu.getAttribute('aria-expanded') !== 'true'); });
  top.addEventListener('click', function (e) { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { toggle(false); menu.focus(); } });

  /* ---- the hands: they are drawn over the pictures and show the visitor's own time -------
     The middle of the dial is at 147, 190 in a picture of 300 by 400.                        */
  var hands = $$('[data-hands]');
  hands.forEach(function (svg) {
    var c = svg.getAttribute('data-hands');
    svg.innerHTML = '<g class="shade"><g data-h><path d="M145.9 201 146 143l1-3 1 3 .1 58z" fill="' + c + '"/></g><g data-m><path d="M146.2 204 146.3 117l.7-3 .7 3 .1 87z" fill="' + c + '"/></g></g><circle cx="147" cy="190" r="3.3" fill="' + c + '"/><circle cx="147" cy="190" r="1.7" fill="#c9c8c5"/>';
  });
  var now = $('[data-now]');
  function tell() {
    var d = new Date(), h = d.getHours(), m = d.getMinutes() + d.getSeconds() / 60;
    hands.forEach(function (svg) {
      $('[data-h]', svg).setAttribute('transform', 'rotate(' + ((h % 12) * 30 + m / 2).toFixed(2) + ' 147 190)');
      $('[data-m]', svg).setAttribute('transform', 'rotate(' + (m * 6).toFixed(2) + ' 147 190)');
    });
    now.textContent = 'all showing ' + ('0' + h).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  tell(); setInterval(tell, 5000);

  /* ---- the edition: one choice, used in the pictures and in the form ------------------------- */
  var field = $('[data-edition-field]');
  $('[data-editions]').addEventListener('change', function (e) { field.value = e.target.value; });
  field.addEventListener('change', function () { $$('input[name=edition]').forEach(function (r) { r.checked = r.value === field.value; }); });

  /* ---- the engraving: what you type is cut into the back ---------------------------------------- */
  var ring = $('[data-engraving]'), own = $$('[data-own]');
  own.forEach(function (box) {
    box.addEventListener('input', function () {
      own.forEach(function (o) { if (o !== box) o.value = box.value; });
      ring.textContent = box.value || ' ';
      if (ring.parentNode) ring.parentNode.style.fontSize = Math.min(38, 1500 / Math.max(1, box.value.length)) + 'px';
    });
  });

  /* ---- the last line is scanned when you reach it -------------------------------------------------- */
  var last = $('[data-closing]');
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { last.classList.add('is-read'); o.disconnect(); } }, { threshold: 0.6 }).observe(last);
  else last.classList.add('is-read');
})();
