/* Character Archive — shared data loading + rendering helpers */
const Archive = (() => {
  const STATS = [
    ['power', 'POWER', 'PWR'], ['speed', 'SPEED', 'SPD'], ['agility', 'AGILITY', 'AGI'],
    ['endurance', 'ENDURANCE', 'END'], ['teamwork', 'TEAMWORK', 'TMW'], ['technique', 'TECHNIQUE', 'TEC']
  ];

  async function getJSON(path) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Couldn't load ${path}`);
    return res.json();
  }

  async function loadAll() {
    const [sites, ids] = await Promise.all([
      getJSON('data/sites.json'),
      getJSON('data/characters/index.json')
    ]);
    const chars = await Promise.all(ids.map(id => getJSON(`data/characters/${id}.json`)));
    return { sites, chars };
  }

  /* tiny DOM builder: el('div.class#id', {attrs}, children...) */
  function el(spec, attrs, ...kids) {
    const [tag, ...rest] = spec.split(/(?=[.#])/);
    const node = document.createElement(tag || 'div');
    rest.forEach(p => p[0] === '.' ? node.classList.add(p.slice(1)) : (node.id = p.slice(1)));
    if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(Infinity).forEach(k => { if (k == null || k === false) return; node.append(k instanceof Node ? k : document.createTextNode(String(k))); });
    return node;
  }

  /* group colors → CSS custom properties on a node */
  function applyGroup(node, site, group) {
    const c = (site.groups && site.groups[group]) || ['#777', '#555', '#333'];
    node.style.setProperty('--c1', c[0]);
    node.style.setProperty('--c2', c[1]);
    node.style.setProperty('--c3', c[2]);
  }

  function applyTheme(siteKey, site) {
    document.documentElement.dataset.site = siteKey;
    const link = document.getElementById('theme');
    if (link) link.href = `themes/${site.theme}.css`;
  }

  function statBars(stats, compact) {
    return el('div.stats' + (compact ? '.stats--compact' : ''),
      STATS.map(([k, label, short]) => {
        const v = Math.max(0, Math.min(100, Number(stats?.[k] ?? 0)));
        return el('div.stat',
          el('span.stat__label', compact ? short : label),
          el('span.stat__track', el('span.stat__fill', { style: { width: v + '%' } })),
          el('span.stat__val', v)
        );
      })
    );
  }

  function pill(text, cls) { return el('span.pill' + (cls ? '.' + cls : ''), text); }

  function param(name) { return new URLSearchParams(location.search).get(name); }

  return { loadAll, el, applyGroup, applyTheme, statBars, pill, param, STATS };
})();
