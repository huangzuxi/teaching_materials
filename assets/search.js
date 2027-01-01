// Search: downloads search.json the first time it is used, then works in the browser.
(function () {
  'use strict';
  var form = document.querySelector('.search');
  var input = form.querySelector('input'), box = form.querySelector('.results'), status = form.querySelector('[role=status]');
  var base = form.dataset.base, index = null, loading = null, active = -1;
  var LIMIT = 20;

  // Subject and area of study details come from the navigation panel.
  var subjects = Array.prototype.map.call(document.querySelectorAll('.panel-nav .subject'), function (li) {
    var a = li.querySelector('.row a');
    return {
      path: a.pathname, key: li.className.match(/s-(\w+)/)[0], name: a.firstChild.textContent.trim(),
      pages: Array.prototype.map.call(li.querySelectorAll('.section ul a'), function (p) { return { path: p.pathname, name: tidy(p.querySelector('small') ? p.textContent.replace(/^(\s*Area of Study \d)/, '$1:') : p.textContent) }; }),
      sections: Array.prototype.map.call(li.querySelectorAll('.section > .row a'), function (s) { return s.pathname; })
    };
  });

  function plain(s) { return s.toLowerCase().replace(/[\u2010-\u2015]/g, '-').replace(/[\u2018\u2019]/g, "'"); }
  function tidy(s) { return s.replace(/\s+/g, ' ').trim(); }

  // Split each page into one entry per heading, so results open at the right place.
  function build(pages) {
    var out = [];
    pages.forEach(function (page) {
      var doc = new DOMParser().parseFromString(page.html, 'text/html');
      var url = base + page.url;
      var subject = subjects.filter(function (s) { return url.indexOf(s.path) === 0; }).pop(); // The last match is a study inside VCE Mathematics.
      var overview = subject && subject.path === url;
      var h2 = '', entry = { title: page.title, where: '', url: url, lines: [] };
      var entries = [entry];
      Array.prototype.forEach.call(doc.body.querySelectorAll('h1,h2,h3,h4,p,li,td,img'), function (el) {
        var level = /^H([1-4])$/.test(el.nodeName) && +el.nodeName[1];
        if (level === 1) return;
        if (level) {
          if (level === 2) h2 = el.id;
          var target = url + '#' + el.id;
          // A unit's "Area of Study 2" heading opens that area's own page.
          var area = subject && !overview && /^Area of Study \d:/.test(el.textContent);
          if (area) subject.pages.forEach(function (p) { if (p.path.indexOf(url) === 0 && p.name === tidy(el.textContent)) target = p.path; });
          entry = { title: tidy(el.textContent), where: page.title, url: target, lines: [] };
          // Skip help on using this site, lists of folders, and the topic lists that the unit pages already have.
          entry.skip = h2 === 'folders' || h2 === 'find-your-way-around' || (overview && h2 === 'curriculum-structure' && /^(Area of Study|Unit) \d/.test(entry.title));
          entries.push(entry);
          return;
        }
        if (el.closest('blockquote') || (el.nodeName === 'P' && el.closest('li'))) return;
        var text = tidy(el.nodeName === 'IMG' ? el.alt : el.nodeName === 'LI' ? el.firstChild.textContent + (el.querySelector('ul') ? '' : el.textContent.slice(el.firstChild.textContent.length)) : el.textContent);
        if (text && !/^(Back to |The topics are in|The content descriptions are in|No materials yet|Students learn|Key (knowledge|skills) \(summary\))/.test(text)) entry.lines.push(text);
      });
      entries.forEach(function (e, i) {
        if (e.skip) return;
        if (i && !e.lines.length) return;
        // A page's own materials and its topics lead to the same place, so merge them.
        var same = out.filter(function (o) { return o.url === e.url; })[0];
        if (same) { same.lines = same.lines.concat(e.lines); if (e.where) same.where = e.where; return; }
        e.key = subject ? subject.key : '';
        e.subject = subject ? subject.name : '';
        out.push(e);
      });
    });
    out.forEach(function (e) {
      e.head = plain(e.title);
      e.context = plain(e.where + ' ' + e.subject);
      e.low = e.lines.map(plain);
    });
    return out;
  }

  function load() {
    return loading || (loading = fetch(form.dataset.index).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (pages) { index = build(pages); }).catch(function (e) { loading = null; throw e; }));
  }

  // Each word must start a word in the entry. Numbers must match exactly.
  function words(q) {
    return plain(q).replace(/\baos\b/g, 'area of study').replace(/\baos(\d)/g, 'area of study $1').split(/[^a-z0-9'-]+/).filter(Boolean).map(function (w) {
      var safe = w.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      return new RegExp('(^|[^a-z0-9])(' + safe + ')' + (/^\d+$/.test(w) ? '(?![a-z0-9])' : ''));
    });
  }
  function find(q) {
    var terms = words(q), found = [];
    if (!terms.length) return found;
    index.forEach(function (e) {
      var score = 0, best = -1, most = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], hit = 0;
        if (t.test(e.head)) hit = 8;
        else if (e.low.some(function (l) { return t.test(l); })) hit = 3;
        else if (t.test(e.context)) hit = 2;
        if (!hit) return;
        score += hit;
      }
      e.low.forEach(function (l, n) {
        var c = terms.filter(function (t) { return t.test(l); }).length;
        if (c > most) { most = c; best = n; }
      });
      if (most === terms.length) score += 4;
      found.push({ e: e, score: score, line: best < 0 ? '' : e.lines[best] });
    });
    return found.sort(function (a, b) { return b.score - a.score; });
  }

  function mark(el, text, terms) {
    var low = plain(text), spans = [];
    terms.forEach(function (t) {
      var g = new RegExp(t.source, 'g'), m;
      while ((m = g.exec(low))) { spans.push([m.index + m[1].length, m.index + m[0].length]); if (!m[0].length) g.lastIndex++; }
    });
    spans.sort(function (a, b) { return a[0] - b[0]; });
    var at = 0;
    spans.forEach(function (s) {
      if (s[0] < at) return;
      el.appendChild(document.createTextNode(text.slice(at, s[0])));
      var m = document.createElement('mark');
      m.textContent = text.slice(s[0], s[1]);
      el.appendChild(m);
      at = s[1];
    });
    el.appendChild(document.createTextNode(text.slice(at)));
    return el;
  }
  function clip(text, terms) {
    if (text.length < 170) return text;
    var m = terms.map(function (t) { var x = t.exec(plain(text)); return x ? x.index : 1e9; });
    var from = Math.max(0, Math.min.apply(null, m) - 50);
    if (from) from = text.indexOf(' ', from) + 1;
    return (from ? '… ' : '') + text.slice(from, from + 150).replace(/\s\S*$/, '') + ' …';
  }

  function message(text) {
    var p = document.createElement('p');
    p.textContent = text;
    box.replaceChildren(p);
    status.textContent = text;
    open(true);
  }
  function open(on) {
    box.hidden = !on;
    input.setAttribute('aria-expanded', on);
    if (!on) { active = -1; input.removeAttribute('aria-activedescendant'); }
  }
  function select(n) {
    var links = box.querySelectorAll('a');
    if (!links.length) return;
    active = (n + links.length) % links.length;
    links.forEach(function (a, i) { a.setAttribute('aria-selected', i === active); });
    input.setAttribute('aria-activedescendant', links[active].id);
    links[active].scrollIntoView({ block: 'nearest' });
  }
  function update() {
    var q = input.value.trim();
    if (q.length < 2) return open(false);
    if (!index) message('Loading search…');
    load().then(function () {
      if (q !== input.value.trim()) return;
      var terms = words(q), found = find(q);
      active = -1;
      input.removeAttribute('aria-activedescendant');
      if (!found.length) return message('No matches for “' + q + '”. Try a topic such as depreciation, or a code such as VC2TDI8C02.');
      box.replaceChildren.apply(box, found.slice(0, LIMIT).map(function (f, i) {
        var a = document.createElement('a'), where = document.createElement('small');
        a.id = 'result-' + i;
        a.href = f.e.url;
        a.className = f.e.key;
        a.tabIndex = -1;
        a.setAttribute('role', 'option');
        a.setAttribute('aria-selected', 'false');
        a.appendChild(mark(document.createElement('strong'), f.e.title, terms));
        where.textContent = f.e.where || f.e.subject;
        if (where.textContent && where.textContent !== f.e.title) a.appendChild(where);
        if (f.line) a.appendChild(mark(document.createElement('span'), clip(f.line, terms), terms));
        return a;
      }));
      box.scrollTop = 0;
      status.textContent = found.length > LIMIT ? 'Showing the first ' + LIMIT + ' of ' + found.length + ' results' : found.length + (found.length === 1 ? ' result' : ' results');
      open(true);
    }).catch(function () { message('Search could not load. Check your connection, then type again.'); });
  }

  input.addEventListener('focus', function () { load().catch(function () {}); if (input.value.trim().length > 1 && box.hidden) update(); });
  input.addEventListener('input', update);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!box.hidden) { e.preventDefault(); select(e.key === 'ArrowDown' ? active + 1 : active < 0 ? -1 : active - 1); } }
    else if (e.key === 'Escape') { if (!box.hidden) { e.preventDefault(); open(false); } else input.blur(); }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = box.querySelectorAll('a')[Math.max(active, 0)];
    if (a && !box.hidden) a.click();
  });
  box.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
  document.addEventListener('pointerdown', function (e) { if (!form.contains(e.target)) open(false); });
  form.addEventListener('focusout', function (e) { if (e.relatedTarget && !form.contains(e.relatedTarget)) open(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.nodeName)) return;
    e.preventDefault();
    input.focus();
  });
})();
