(function () {
  'use strict';

  // Contact form: send to the script, and only say "Message sent" when it confirms that.
  document.querySelectorAll('form.contact').forEach(function (form) {
    var sent = document.querySelector('.contact-sent'), problem = form.querySelector('.problem'), button = form.querySelector('.send button');
    var question = form.querySelector('.question'), asked = null;
    var box = form.elements, label = button.textContent, newId = function () { return Date.now() + '-' + Math.random(); }, id = newId();
    var problems = {
      check: 'Your message wasn’t sent. Please check each box and your email address, then try again.',
      wait: 'Your message wasn’t sent, because this email address has sent several in the last hour. Please try again later.',
      full: 'Your message wasn’t sent, because the form has reached its limit for now. Please try again tomorrow.',
      unknown: 'I couldn’t confirm that your message was sent. Please check your connection and try again.'
    };
    function showNote() { form.querySelector('.file-note').hidden = !box.hasFile.checked; }
    box.hasFile.addEventListener('change', showNote);
    showNote(); // The browser may keep the box ticked when the page is reloaded.
    button.disabled = false;

    function busy(on) {
      form.setAttribute('aria-busy', on);
      button.setAttribute('aria-disabled', on);
      button.textContent = on ? 'Sending…' : label;
    }
    function showProblem(reason) {
      var text = document.createElement('p'), other = document.createElement('p'), link = document.createElement('a');
      text.textContent = problems[reason] || problems.unknown;
      link.href = '#report-on-github';
      link.textContent = 'report it on GitHub';
      other.append('What you typed is still here. If it keeps happening, you can ', link, ' instead. Reports there are public.');
      problem.replaceChildren(text, other);
      problem.scrollIntoView({ block: 'nearest' });
    }
    function showSent(answer, data) {
      sent.querySelector('.ref').textContent = answer.ref;
      sent.querySelector('.to').textContent = data.email;
      // Older versions of the script don't send hadOne, so the page then gives no reason.
      var email = answer.replied ? 'replied' : answer.hadOne ? 'had-one' : 'not-replied';
      ['replied', 'had-one', 'not-replied'].forEach(function (name) {
        sent.querySelector('.' + name).hidden = name !== email;
        sent.querySelector('.file-' + name).hidden = name !== email || !data.hasFile;
      });
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    }

    // The script asks this, before sending anything, when the address was used earlier with a different name.
    function ask(data) {
      asked = data;
      question.hidden = !data;
      button.parentNode.hidden = !!data;
      if (data) question.focus();
    }
    question.addEventListener('click', function (e) {
      if (!e.target.value) return;
      var data = asked;
      ask(null);
      button.focus();
      data.sameSender = e.target.value === 'yes';
      send(data);
    });
    form.addEventListener('input', function () { if (asked) ask(null); });
    // They already pressed Send, so a message isn't lost if the page is closed at the question. Without canAsk, the
    // script takes it as a new message, and the id stops a second copy if they come back and answer.
    window.addEventListener('pagehide', function () {
      if (!asked) return;
      var data = Object.assign({}, asked);
      delete data.canAsk;
      navigator.sendBeacon(form.getAttribute('action'), JSON.stringify(data));
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.getAttribute('aria-busy') === 'true') return;
      ask(null);
      // The id lets the script spot the same message sent twice, such as after a lost connection.
      send({ id: id, name: box.name.value, email: box.email.value, subject: box.subject.value, message: box.message.value, hasFile: box.hasFile.checked, extra: box.extra.value, canAsk: true });
    });
    function send(data) {
      var next, stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 45000);
      problem.replaceChildren();
      busy(true);
      // Sent as plain text, because Google's scripts can't answer the extra check browsers make for JSON.
      fetch(form.getAttribute('action'), { method: 'POST', body: JSON.stringify(data), credentials: 'omit', signal: stop.signal })
        .then(function (r) { return r.json(); })
        .then(function (answer) {
          if (answer.ok === true && answer.ref) showSent(answer, data);
          else if (answer.reason === 'ask') next = function () { ask(data); };
          else showProblem(answer.reason);
        })
        .catch(function () { showProblem('unknown'); })
        .then(function () { clearTimeout(timer); busy(false); if (next) next(); });
    }
    sent.querySelector('button').addEventListener('click', function () {
      id = newId();
      box.subject.value = box.message.value = '';
      box.hasFile.checked = false;
      showNote();
      sent.hidden = true;
      form.hidden = false;
      box.subject.focus();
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
    var p = img.parentNode, downloads = p.nextElementSibling;
    p.parentNode.insertBefore(map, p);
    view.appendChild(img);
    map.appendChild(view);
    map.appendChild(link);
    if (downloads && downloads.className === 'downloads') map.appendChild(downloads);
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
    if (!row.nextElementSibling) return; // Mathematics levels have no pages below them.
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

  // Menu bar and map downloads: one dropdown open at a time. Escape or a click elsewhere closes it.
  var drops = document.querySelectorAll('.drop, .map-menu');
  function closeDrops(except) { drops.forEach(function (d) { if (d !== except) d.open = false; }); }
  drops.forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) closeDrops(d); });
    d.addEventListener('focusout', function (e) { if (e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false; });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); }
    });
  });
  document.addEventListener('pointerdown', function (e) { closeDrops(e.target.closest('.drop, .map-menu')); });

  // Display menu. The choice is kept in this browser; setDisplay, in the page's head, applies it.
  var display = document.querySelector('.display'), contrast = display.querySelector('[type=checkbox]');
  function showDisplay() {
    var theme = setDisplay().theme || '';
    display.querySelectorAll('[type=radio]').forEach(function (r) { r.checked = r.value === theme; });
    contrast.checked = document.documentElement.dataset.contrast === 'more';
  }
  display.addEventListener('change', function (e) {
    var box = e.target, value = box === contrast ? (box.checked ? 'more' : 'normal') : box.value;
    try {
      if (value) localStorage.setItem(box.name, value); else localStorage.removeItem(box.name);
      showDisplay();
    } catch (error) { // Storage is blocked, so the choice lasts for this page only.
      if (box === contrast) document.documentElement.dataset.contrast = value;
      else if (value) document.documentElement.dataset.theme = value;
      else showDisplay();
    }
  });
  ['(prefers-color-scheme: dark)', '(prefers-contrast: more)'].forEach(function (q) { matchMedia(q).addEventListener('change', showDisplay); });
  window.addEventListener('storage', showDisplay); // Changed in another tab
  window.addEventListener('pageshow', showDisplay); // Also after the Back button
  display.addEventListener('toggle', function () { if (display.open && document.body.classList.contains('menu-open')) setMenu(false); });
  showDisplay();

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
