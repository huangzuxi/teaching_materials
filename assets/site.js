(function () {
  'use strict';

  // Contact form: show Google's reply on this page, and keep what was typed in case it needs another go.
  document.querySelectorAll('form.contact').forEach(function (form) {
    var reply = document.querySelector('.contact-reply'), holder = reply.querySelector('.reply-frame');
    var subject = form.querySelector('#c-subject'), tick = form.querySelector('.tick'), marked = document.createElement('input');
    // A ticked box adds a note to the subject. The email script looks for it, asks for the file, and removes it.
    marked.type = 'hidden';
    marked.name = subject.name;
    subject.removeAttribute('name');
    form.appendChild(marked);
    tick.hidden = false;
    function showNote() {
      document.querySelectorAll('.file-note').forEach(function (note) { note.hidden = !tick.querySelector('input').checked; });
    }
    tick.addEventListener('change', showNote);
    showNote(); // The browser may keep the box ticked when the page is reloaded.
    form.action += '?embedded=true';
    form.target = 'contact-reply';
    form.addEventListener('submit', function () {
      marked.value = (tick.querySelector('input').checked ? '[Respond to obtain attachment] ' : '') + subject.value;
      var frame = document.createElement('iframe');
      frame.name = 'contact-reply';
      frame.title = 'Reply from Google Forms';
      holder.replaceChildren(frame);
      form.hidden = true;
      reply.hidden = false;
      reply.focus();
    });
    reply.querySelector('button').addEventListener('click', function () {
      holder.replaceChildren();
      reply.hidden = true;
      form.hidden = false;
      form.querySelector('textarea').focus();
    });
  });

  // Maps: let wide images scroll on phones and open at full size.
  document.querySelectorAll('.prose img').forEach(function (img) {
    var map = document.createElement('div'), view = document.createElement('div'), link = document.createElement('a');
    map.className = 'map';
    view.tabIndex = 0;
    view.setAttribute('role', 'group');
    view.setAttribute('aria-label', 'Map, scrolls sideways on small screens');
    link.href = img.src;
    link.textContent = 'Open this map full size';
    var p = img.parentNode;
    p.parentNode.insertBefore(map, p);
    view.appendChild(img);
    map.appendChild(view);
    map.appendChild(link);
    if (!p.textContent.trim()) p.remove();
  });
  document.querySelectorAll('.prose table').forEach(function (table) {
    var box = document.createElement('div');
    box.className = 'scroll';
    table.parentNode.insertBefore(box, table);
    box.appendChild(table);
  });

  // Navigation panel: arrows that open and close each subject and unit.
  var panel = document.getElementById('panel'), menu = document.querySelector('.menu'), top = document.querySelector('.top');
  panel.querySelectorAll('.row').forEach(function (row) {
    var item = row.parentNode, button = document.createElement('button'), link = row.querySelector('a');
    button.type = 'button';
    button.className = 'toggle';
    button.setAttribute('aria-label', 'Show pages in ' + link.textContent.replace(/\s+/g, ' ').trim());
    button.setAttribute('aria-expanded', item.classList.contains('open'));
    button.addEventListener('click', function () {
      button.setAttribute('aria-expanded', item.classList.toggle('open'));
    });
    row.appendChild(button);
  });
  function setMenu(on) {
    document.body.style.setProperty('--head', top.offsetHeight + 'px');
    document.body.classList.toggle('menu-open', on);
    menu.setAttribute('aria-expanded', on);
    menu.textContent = on ? 'Close' : 'Menu';
  }
  menu.addEventListener('click', function () {
    window.scrollTo(0, window.scrollY);
    setMenu(!document.body.classList.contains('menu-open'));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); menu.focus(); }
  });
  document.getElementById('search').addEventListener('focus', function () { setMenu(false); });
  window.matchMedia('(min-width: 60.01rem)').addEventListener('change', function () { setMenu(false); });

  // Menu bar: one dropdown open at a time. Escape or a click elsewhere closes it.
  var drops = document.querySelectorAll('.drop');
  function closeDrops(except) { drops.forEach(function (d) { if (d !== except) d.open = false; }); }
  drops.forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) closeDrops(d); });
    d.addEventListener('focusout', function (e) { if (e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false; });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); }
    });
  });
  document.addEventListener('pointerdown', function (e) { closeDrops(e.target.closest('.drop')); });

  // On this page: a list of headings for longer pages.
  var grid = document.querySelector('.with-panel'), text = document.querySelector('.prose:not(.js-sections)');
  var heads = grid && text ? Array.prototype.filter.call(text.querySelectorAll('h2, h3'), function (h) { return h.id; }) : [];
  if (heads.length > 2) {
    var toc = document.createElement('nav'), ul = document.createElement('ul');
    toc.className = 'toc';
    toc.setAttribute('aria-labelledby', 'toc-title');
    toc.innerHTML = '<h2 id="toc-title">On this page</h2>';
    heads.forEach(function (h) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent;
      if (h.nodeName === 'H3') li.className = 'sub';
      li.appendChild(a);
      ul.appendChild(li);
    });
    toc.appendChild(ul);
    grid.appendChild(toc);
    grid.classList.add('has-toc');
  }

  // Subject overviews: turn the README's sections into tabs.
  var root = document.querySelector('.js-sections');
  if (!root) return;
  var vce = root.dataset.levels === 'VCE';
  var groups = [
    { label: vce ? 'Units' : 'Year levels', ids: ['folders'] },
    { label: 'Curriculum structure', ids: ['curriculum-structure'] },
    { label: 'Progression', ids: ['progression'] },
    { label: document.getElementById('concept-maps') ? 'Concept maps' : 'Concept map', ids: ['concept-map', 'concept-maps'] },
    { label: 'Curriculum documents', ids: ['curriculum', 'curriculum-version', 'source'] }
  ];

  // Collect each h2 with everything up to the next one.
  var sections = [], current = null;
  Array.prototype.slice.call(root.childNodes).forEach(function (node) {
    if (node.nodeName === 'H2') sections.push(current = { id: node.id, title: node.textContent, nodes: [] });
    if (current) current.nodes.push(node);
  });
  // A section added to a README later gets its own tab.
  sections.forEach(function (s) {
    if (!groups.some(function (g) { return g.ids.indexOf(s.id) > -1; })) groups.push({ label: s.title, ids: [s.id] });
  });

  var list = document.createElement('div');
  list.className = 'tabs';
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'About this subject');
  var tabs = [];
  groups.forEach(function (g, i) {
    var found = sections.filter(function (s) { return g.ids.indexOf(s.id) > -1; });
    if (!found.length) return;
    var panel = document.createElement('div'), tab = document.createElement('button');
    panel.className = 'panel';
    panel.id = 'panel-' + i;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'tab-' + i);
    panel.tabIndex = 0;
    found.forEach(function (s) { s.nodes.forEach(function (n) { panel.appendChild(n); }); });
    tab.type = 'button';
    tab.id = 'tab-' + i;
    tab.textContent = g.label;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    tab.dataset.hash = found[0].id;
    tab.addEventListener('click', function () {
      if (tab.getAttribute('aria-selected') === 'true') return;
      show(tab);
      history.pushState(null, '', '#' + tab.dataset.hash);
    });
    tabs.push(tab);
    list.appendChild(tab);
    root.appendChild(panel);
  });
  root.insertBefore(list, root.firstChild);

  var folders = document.getElementById('folders');
  if (folders) {
    folders.textContent = vce ? 'Units and areas of study' : 'Year levels';
    folders.parentNode.querySelectorAll('.panel > ul').forEach(function (ul) { ul.classList.add('contents'); });
  }

  function show(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  // Links such as #curriculum-version open the tab that holds that heading.
  function fromAddress(jump) {
    var target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    var panel = target && target.closest('.panel');
    show(tabs.filter(function (t) { return panel && t.getAttribute('aria-controls') === panel.id; })[0] || tabs[0]);
    if (jump && panel && target.id !== 'folders') target.scrollIntoView();
  }
  list.addEventListener('keydown', function (e) {
    var i = tabs.indexOf(document.activeElement), n = tabs.length;
    var to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined || i < 0) return;
    e.preventDefault();
    tabs[to].focus();
    tabs[to].click();
  });
  window.addEventListener('popstate', function () { fromAddress(false); });
  window.addEventListener('hashchange', function () { fromAddress(true); });
  fromAddress(true);
})();
