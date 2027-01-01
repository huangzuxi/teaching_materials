(function () {
  'use strict';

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
