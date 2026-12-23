/*
  form.js: makes the enquiry form and the contact links work.
  You set the address in settings.js. There is nothing to change here.

  With an endpoint  the form is sent there.
  With an email     it opens the visitor's email program with the message written.
  With neither      it says honestly that this is a demonstration.
*/
(function () {
  'use strict';
  var S = window.SITE || {}, form = S.form || {};

  document.querySelectorAll('[data-contact]').forEach(function (a) {
    var kind = a.getAttribute('data-contact'), v = S[kind] || (S.social || {})[kind];
    if (!v) { (a.closest('li') || a).hidden = true; return; }
    a.href = kind === 'email' ? 'mailto:' + v : kind === 'phone' ? 'tel:' + v.replace(/[^\d+]/g, '') : v;
    if (kind === 'email' || kind === 'phone') a.textContent = v;
  });
  document.querySelectorAll('[data-note]').forEach(function (n) { if (S.note === '') n.hidden = true; else if (S.note) n.textContent = S.note; });

  document.querySelectorAll('form[data-enquiry]').forEach(function (f) {
    var out = f.querySelector('[data-answer]'), button = f.querySelector('[type=submit]'), busy = false;
    var say = function (kind, text) { out.className = 'answer is-' + kind; out.textContent = text; };
    f.noValidate = true;
    f.addEventListener('input', function (e) { if (e.target.checkValidity && e.target.checkValidity()) e.target.removeAttribute('aria-invalid'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var bad = [].filter.call(f.elements, function (el) { return el.willValidate && !el.checkValidity(); });
      [].forEach.call(f.elements, function (el) { if (el.willValidate) { if (el.checkValidity()) el.removeAttribute('aria-invalid'); else el.setAttribute('aria-invalid', 'true'); } });
      if (bad.length) {
        var label = bad[0].labels && bad[0].labels[0], name = label ? label.textContent.trim().toLowerCase() : 'this field';
        say('wrong', bad[0].validity.typeMismatch ? 'That email address is not complete. Check it and send again.' : 'Please fill in ' + name + '.');
        return bad[0].focus();
      }
      if (f.elements.website && f.elements.website.value) return; // a robot filled the hidden field
      if (form.endpoint) {
        busy = true; button.disabled = true; say('busy', 'Sending…');
        fetch(form.endpoint, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } }).then(function (r) {
          if (!r.ok) throw new Error(r.status); f.reset(); say('done', S.thanks || 'Thank you. Your message has arrived and we will answer by email.');
        }).catch(function () {
          say('wrong', 'Your message was not sent. Check your connection and try again' + (S.email ? ', or write to ' + S.email : '') + '.');
        }).then(function () { busy = false; button.disabled = false; });
        return;
      }
      if (S.email) {
        var lines = [].filter.call(f.elements, function (el) { return el.name && el.name !== 'website' && el.value && (el.type !== 'radio' || el.checked); }).map(function (el) {
          var l = el.type === 'radio' ? el.name : el.labels && el.labels[0] ? el.labels[0].textContent.trim() : el.name;
          return l + ': ' + (el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value);
        });
        location.href = 'mailto:' + S.email + '?subject=' + encodeURIComponent((S.brand || document.title) + ': ' + (f.getAttribute('data-enquiry') || 'enquiry')) + '&body=' + encodeURIComponent(lines.join('\n'));
        return say('done', 'Your email program is opening with the message ready. Press send there. If nothing opens, write to ' + S.email + '.');
      }
      say('demo', 'This is a demonstration website, so nothing was sent.');
    });
  });
})();
