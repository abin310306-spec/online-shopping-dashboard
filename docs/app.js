(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var C = window.CONFIG, D = window.DATA;
  if (!C || !D) { $('alert').hidden = false; $('alert').textContent = 'data.js or config.js is missing. Run the R scripts again.'; return; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) parent.appendChild(arguments[i]); return parent; }
  function num(n, d) { return n.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function pct(n) { return num(n, 1) + '%'; }
  function tip(node, text) {
    var t = $('tip');
    function show(x, y) { t.textContent = text; t.hidden = false; t.style.left = Math.max(8, Math.min(x + 12, innerWidth - t.offsetWidth - 8)) + 'px'; t.style.top = Math.max(8, y - t.offsetHeight - 12) + 'px'; }
    node.addEventListener('pointermove', function (e) { show(e.clientX, e.clientY); });
    node.addEventListener('pointerleave', function () { t.hidden = true; });
    node.addEventListener('focus', function () { var b = node.getBoundingClientRect(); show(b.left + b.width / 2, b.top); });
    node.addEventListener('blur', function () { t.hidden = true; });
  }
  function seg(box, options, onPick) {
    options.forEach(function (o, i) {
      var b = el('button', null, o[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(i === 0));
      if (i === 0) b.style.background = 'var(--pill)';
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(box.children, function (c) { c.setAttribute('aria-pressed', String(c === b)); c.style.background = c === b ? 'var(--pill)' : 'transparent'; });
        onPick(o[0]);
      });
      box.appendChild(b);
    });
  }

  var all = D.views.All, ret = D.views.Returning.total, neu = D.views.New.total;
  var nov = all.months.filter(function (m) { return m.label === 'Nov'; })[0];
  $('title').textContent = C.title; $('lede').textContent = C.lede; $('p-q').textContent = C.openQuestion;

  [['Sessions', num(all.total.n), 'over ten months of data'],
   ['Purchases', num(all.total.bought), pct(all.total.rate) + ' of sessions'],
   ['Returning visitors', pct(100 * ret.n / all.total.n), 'of sessions, buying at ' + pct(ret.rate)],
   ['November', pct(100 * nov.bought / all.total.bought), 'of all purchases']
  ].forEach(function (k) { add($('kpis'), add(el('article', 'kpi'), el('h3', null, k[0]), el('p', 'big', k[1]), el('p', 'meta', k[2]))); });

  /* gauge: 40 ticks spanning 0-100% */
  var NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 200 120'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', pct(all.total.rate) + ' of sessions end in a purchase');
  for (var i = 0; i < 40; i++) {
    var a = Math.PI * (1 - i / 39), l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', 100 + 70 * Math.cos(a)); l.setAttribute('y1', 105 - 70 * Math.sin(a));
    l.setAttribute('x2', 100 + 90 * Math.cos(a)); l.setAttribute('y2', 105 - 90 * Math.sin(a));
    l.setAttribute('class', 'gt' + (i < Math.round(all.total.rate / 100 * 40) ? ' on' : ''));
    s.appendChild(l);
  }
  add($('gauge'), s, add(el('div', 'g-mid'), el('b', null, pct(all.total.rate)), el('span', null, 'sessions that buy')));
  $('g-note').textContent = pct(100 - all.total.rate) + ' of sessions leave without buying. New visitors: ' + pct(neu.rate) + '. Returning: ' + pct(ret.rate) + '.';

  function columns(key) {
    var plot = $('plot'), max = Math.max.apply(null, all.months.map(function (m) { return m[key]; }));
    var step = key === 'rate' ? 10 : 1000, top = Math.ceil(max / step) * step;
    $('c-h').textContent = key === 'rate' ? 'Purchase rate by month' : 'Sessions by month';
    plot.textContent = '';
    var lines = el('div', 'lines'), cols = el('div', 'cols');
    for (var i = 0; i <= 2; i++) {
      var ln = el('div', 'ln'); ln.style.bottom = i * 50 + '%'; ln.style.top = 'auto';
      add(ln, el('span', null, num(top * i / 2) + (key === 'rate' ? '%' : ''))); lines.appendChild(ln);
    }
    all.months.forEach(function (m, k) {
      var b = el('button', 'colb'); b.type = 'button'; b.style.setProperty('--h', m[key] / top * 100); b.style.setProperty('--k', k);
      var bar = el('span', 'bar'); if (m.label === 'Nov') bar.style.background = 'var(--fc)';
      var value = key === 'rate' ? num(m.rate) + '%' : (m.n >= 1000 ? num(m.n / 1000, 1) + 'k' : num(m.n));
      var val = el('span', 'val', value); val.style.fontSize = '.75rem';
      add(b, add(el('span', 'zone'), bar, val), el('span', 'yr', m.label));
      var text = m.label + ': ' + pct(m.rate) + ' bought (' + num(m.bought) + ' of ' + num(m.n) + ' sessions)';
      b.setAttribute('aria-label', text); tip(b, text); cols.appendChild(b);
    });
    add(plot, lines, cols);
    requestAnimationFrame(function () { plot.classList.add('go'); });
  }
  seg($('c-seg'), [['rate', 'Rate'], ['n', 'Sessions']], columns);
  columns('rate');

  function card(title, sub, rows) {
    var a = el('article', 'pane col6');
    var bars = el('div', 'bars go'), max = Math.max.apply(null, rows.map(function (r) { return r.w; }).concat(0.01));
    rows.forEach(function (r, i) {
      var row = el('div', 'row' + (r.hot ? ' hot' : '')); row.tabIndex = 0; row.style.setProperty('--w', r.w / max); row.style.setProperty('--i', i);
      var f = el('span', 'bar-f'); f.style.transform = 'scaleX(' + r.w / max + ')';
      add(row, el('span', 'row-n', r.name), add(el('span', 'track'), f), el('span', 'row-v', r.value));
      tip(row, r.tip); bars.appendChild(row);
    });
    return add(a, add(el('header', 'ph'), el('h3', null, title)), el('p', 'sub', sub), bars);
  }
  function rates(list) {
    return list.map(function (g) {
      return { name: g.label, w: g.rate, value: g.n ? pct(g.rate) : '–', tip: g.label + ': ' + num(g.bought) + ' bought of ' + num(g.n) + ' sessions' + (g.n < 100 ? '. Small group.' : '') };
    });
  }
  function groups(v) {
    var w = D.views[v], box = $('groups'); box.textContent = '';
    var cmp = [];
    w.compare.forEach(function (c) {
      var max = Math.max(c.yes, c.no), d = 1;
      [['bought', c.yes], ['did not', c.no]].forEach(function (p) {
        cmp.push({ name: c.label + ', ' + p[0], w: max ? p[1] / max : 0, value: num(p[1], d) + c.unit, tip: 'Average for sessions that ' + p[0] + (p[0] === 'bought' ? '' : ' buy') });
      });
    });
    add(box,
      card('Buyers against non-buyers', 'Session averages. Each pair has its own scale.', cmp),
      card('Product pages opened', 'Purchase rate', rates(w.pages)),
      card('Session bounce rate', 'Purchase rate', rates(w.bounce)),
      card('Traffic source (six largest)', 'Purchase rate. Codes are anonymous.', rates(w.traffic)),
      card('Day of week', 'Purchase rate', rates(w.day)),
      card('Visitor type', 'Purchase rate, all sessions', rates([ret, neu]).map(function (r, i) { r.name = i ? 'New' : 'Returning'; r.hot = !i; r.tip = r.tip.replace('All', r.name); return r; })));
  }
  seg($('v-seg'), [['All', 'All visitors'], ['Returning', 'Returning'], ['New', 'New']], groups);
  groups('All');

  var table = $('cand'), head = el('tr');
  ['Visitor', 'Bounce rate', 'Sessions', 'Without purchase', 'Purchase rate'].forEach(function (h, i) { head.appendChild(el('th', i > 1 ? 'num' : null, h)); });
  add(table, add(el('thead'), head));
  var body = el('tbody');
  D.segments.forEach(function (g) {
    var tr = el('tr'), who = el('td', null); who.appendChild(el('span', g.visitor === 'Returning' ? 'fp' : null, g.visitor));
    add(tr, who, el('td', null, g.label), el('td', 'num', num(g.n)), el('td', 'num', num(g.lost)), el('td', 'num', pct(g.rate)));
    body.appendChild(tr);
  });
  table.appendChild(body);

  C.findings.forEach(function (f) { add($('finds'), add(el('article', 'fnd'), el('p', 'fn', f.n), el('h3', null, f.h), el('p', null, f.p))); });
  C.methodNotes.forEach(function (n) { $('notes').appendChild(el('li', null, n)); });
  $('theme').addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();
