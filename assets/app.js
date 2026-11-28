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

  /* Which character files exist? Ask GitHub for the folder listing so a newly
     committed file shows up without editing any list. If the API is unavailable
     (rate limit, offline), fall back to data/characters/index.json. */
  async function listCharacterIds(config) {
    try {
      const url = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${config.charactersPath}?ref=${config.branch}`;
      const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error('api ' + res.status);
      const files = await res.json();
      const ids = files
        .filter(f => f.type === 'file' && f.name.endsWith('.json') && f.name !== 'index.json')
        .map(f => f.name.replace(/\.json$/, ''));
      if (ids.length) return ids;
      throw new Error('empty');
    } catch {
      return getJSON(`${config.charactersPath}/index.json`);
    }
  }

  async function loadAll() {
    const [config, sites] = await Promise.all([getJSON('data/config.json'), getJSON('data/sites.json')]);
    const ids = await listCharacterIds(config);
    /* A file committed seconds ago may not be published yet — skip it quietly. */
    const results = await Promise.allSettled(ids.map(id => getJSON(`${config.charactersPath}/${id}.json`)));
    const chars = results.filter(r => r.status === 'fulfilled').map(r => r.value);
    return { config, sites, chars };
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
