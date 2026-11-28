/* Character Archive — add / edit form
   Nothing is stored in the browser. Saving copies the finished character file
   and opens GitHub's own new-file / edit page, where you click "Commit changes". */
(async () => {
  const { el, applyTheme, param, STATS } = Archive;
  const $ = id => document.getElementById(id);
  const msg = (text, kind) => { $('msg').textContent = text; $('msg').dataset.kind = kind || ''; };

  const { config, sites, chars } = await Archive.loadAll();
  const editId = param('id');
  const existing = editId ? chars.find(c => c.id === editId) : null;
  let dirty = false;

  /* ---------- site + theme ---------- */
  $('site').replaceChildren(...Object.entries(sites).map(([k, s]) => el('option', { value: k }, s.name)));
  function onSite() {
    const key = $('site').value, site = sites[key];
    applyTheme(key, site);
    $('site-name').textContent = site.name.toUpperCase();
    $('group-list').replaceChildren(...Object.keys(site.groups || {}).map(g => el('option', { value: g })));
  }
  $('site').addEventListener('change', onSite);

  /* ---------- repeatable rows ---------- */
  const NET_STATUSES = ['Romantic', 'Familial', 'Allied', 'Friend', 'Rival', 'Enemy', 'Other'];
  const builders = {
    ident: (d = {}) => [
      el('input.r-k', { placeholder: 'FIELD (e.g. Age)', value: d.k || '' }),
      el('input.r-v', { placeholder: 'value', value: d.v || '' })
    ],
    deviations: (d = {}) => [
      el('input.r-name', { placeholder: 'Deviation name', value: d.name || '' }),
      el('textarea.r-desc', { rows: 4, placeholder: 'What it does' }, d.desc || ''),
      el('textarea.r-weak', { rows: 3, placeholder: 'Weakness' }, d.weakness || '')
    ],
    network: (d = {}) => [
      el('input.r-name', { placeholder: 'Name', value: d.name || '' }),
      el('select.r-status', NET_STATUSES.map(s => el('option', { selected: (d.status || 'Allied').toLowerCase() === s.toLowerCase() }, s))),
      el('input.r-ship', { placeholder: 'Ship name (optional)', value: d.ship || '' }),
      el('input.r-url', { type: 'url', placeholder: 'Their profile link (optional)', value: d.url || '' }),
      el('textarea.r-note', { rows: 2, placeholder: 'How they know each other' }, d.note || '')
    ],
    hooks: (d = {}) => [
      el('input.r-title', { placeholder: 'Hook title', value: d.title || '' }),
      el('textarea.r-text', { rows: 2, placeholder: 'Details' }, d.text || '')
    ],
    freeform: (d = {}) => [
      el('input.r-title', { placeholder: 'Section title (e.g. the journal, AGE 12, 01.09.2209)', value: d.title || '' }),
      el('input.r-meta', { placeholder: 'Right-side label (optional, e.g. BAL 43,500)', value: d.meta || '' }),
      el('textarea.r-body', { rows: 10, placeholder: 'Write or paste the section here…' }, d.blocks ? Freeform.toText(d.blocks) : '')
    ]
  };

  function addRow(kind, data) {
    const wrap = $(kind);
    const row = el('div.row.row--' + kind, builders[kind](data),
      el('div.row__tools',
        el('button.rt', { type: 'button', title: 'Move up', onclick: () => { row.previousElementSibling && wrap.insertBefore(row, row.previousElementSibling); dirty = true; } }, '↑'),
        el('button.rt', { type: 'button', title: 'Move down', onclick: () => { row.nextElementSibling && wrap.insertBefore(row.nextElementSibling, row); dirty = true; } }, '↓'),
        el('button.rt.rt--del', { type: 'button', title: 'Remove', onclick: () => { row.remove(); dirty = true; } }, '✕')
      )
    );
    wrap.append(row);
    return row;
  }
  document.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => {
    const row = addRow(b.dataset.add);
    row.querySelector('input, textarea')?.focus();
  }));

  /* ---------- stats ---------- */
  $('stats').replaceChildren(...STATS.map(([k, label]) => {
    const range = el('input', { type: 'range', min: 0, max: 100, step: 5, value: 50, id: 'stat-' + k });
    const num = el('input.statnum', { type: 'number', min: 0, max: 100, value: 50 });
    range.addEventListener('input', () => num.value = range.value);
    num.addEventListener('input', () => range.value = num.value);
    return el('label.statrow', el('span', label), range, num);
  }));
  const setStat = (k, v) => { const r = $('stat-' + k); r.value = v; r.nextElementSibling.value = v; };

  /* ---------- image previews ---------- */
  function previews() {
    const urls = [$('img-icon').value, ...[...document.querySelectorAll('.img-tile')].map(i => i.value)];
    $('previews').replaceChildren(...urls.map((u, i) => el('figure.pv',
      u ? el('img', { src: u, alt: '', onerror: e => e.target.closest('.pv').classList.add('pv--bad') }) : el('div.pv__empty', '—'),
      el('figcaption', i === 0 ? 'ICON' : 'TILE ' + i)
    )));
  }
  document.querySelectorAll('#img-icon, .img-tile').forEach(i => i.addEventListener('change', previews));

  /* ---------- id from name ---------- */
  const slug = s => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  let idTouched = false;
  $('id').addEventListener('input', () => idTouched = true);
  $('name').addEventListener('input', () => { if (!idTouched && !existing) $('id').value = slug($('name').value); });

  /* ---------- fill ---------- */
  const DEFAULT_IDENT = ['Age', 'Birth Date', 'Ethnicity', 'Hometown', 'Residence', 'District', 'Neighborhood', 'Occupation', 'Orientation', 'Reg. Status'];
  function fill(c) {
    $('site').value = c.site in sites ? c.site : Object.keys(sites)[0];
    $('status').value = c.status || 'Active';
    $('name').value = c.name || '';
    $('id').value = c.id || '';
    $('alias').value = c.alias || '';
    $('group').value = c.group || '';
    $('di').value = c.di || '';
    $('profile').value = c.profile || '';
    $('faceclaim').value = c.faceclaim || '';
    $('twinning').checked = !!c.twinning;
    Object.entries(c.ident || {}).forEach(([k, v]) => addRow('ident', { k, v }));
    $('img-icon').value = c.images?.icon || '';
    document.querySelectorAll('.img-tile').forEach((inp, i) => inp.value = c.images?.tiles?.[i] || '');
    STATS.forEach(([k]) => setStat(k, c.stats?.[k] ?? 50));
    (c.deviations || []).forEach(d => addRow('deviations', d));
    $('skills').value = (c.skills || []).join(', ');
    $('mods').value = c.mods || '';
    (c.network || []).forEach(n => addRow('network', n));
    (c.hooks || []).forEach(h => addRow('hooks', h));
    $('warnings').value = (c.warnings || []).join(', ');
    $('tagline').value = (c.tagline || []).join('\n');
    (c.freeform || []).forEach(f => addRow('freeform', f));
  }

  if (existing) {
    fill(existing);
    $('id').readOnly = true;
    $('crumb').textContent = '→ EDITING ' + existing.name.toUpperCase();
    document.title = `Edit ${existing.name} · Character Archive`;
    $('save').textContent = 'SAVE CHANGES TO GITHUB ↗';
  } else {
    $('site').value = param('site') && sites[param('site')] ? param('site') : Object.keys(sites)[0];
    DEFAULT_IDENT.forEach(k => addRow('ident', { k }));
    addRow('deviations'); addRow('network'); addRow('freeform');
  }
  onSite(); previews();

  /* ---------- collect ---------- */
  const val = (row, sel) => (row.querySelector(sel)?.value || '').trim();
  const list = s => s.split(',').map(x => x.trim()).filter(Boolean);
  function collect() {
    const rows = kind => [...$(kind).children];
    const ident = {};
    rows('ident').forEach(r => { const k = val(r, '.r-k'), v = val(r, '.r-v'); if (k && v) ident[k] = v; });
    return {
      id: $('id').value.trim(),
      site: $('site').value,
      profile: $('profile').value.trim(),
      status: $('status').value,
      name: $('name').value.trim(),
      alias: $('alias').value.trim(),
      group: $('group').value.trim(),
      ident,
      faceclaim: $('faceclaim').value.trim(),
      twinning: $('twinning').checked,
      di: $('di').value.trim(),
      stats: Object.fromEntries(STATS.map(([k]) => [k, Number($('stat-' + k).value)])),
      deviations: rows('deviations').map(r => ({ name: val(r, '.r-name'), desc: val(r, '.r-desc'), weakness: val(r, '.r-weak') })).filter(d => d.name || d.desc),
      skills: list($('skills').value),
      mods: $('mods').value.trim(),
      network: rows('network').map(r => ({ name: val(r, '.r-name'), url: val(r, '.r-url'), ship: val(r, '.r-ship'), status: val(r, '.r-status'), note: val(r, '.r-note') })).filter(n => n.name),
      hooks: rows('hooks').map(r => ({ title: val(r, '.r-title'), text: val(r, '.r-text') })).filter(h => h.title || h.text),
      warnings: list($('warnings').value),
      tagline: $('tagline').value.split('\n').map(s => s.trim()).filter(Boolean),
      freeform: rows('freeform').map(r => {
        const sec = { title: val(r, '.r-title') || 'freeform' };
        const meta = val(r, '.r-meta'); if (meta) sec.meta = meta;
        sec.blocks = Freeform.toBlocks(r.querySelector('.r-body').value);
        return sec;
      }).filter(s => s.blocks.length),
      images: {
        icon: $('img-icon').value.trim(),
        tiles: [...document.querySelectorAll('.img-tile')].map(i => i.value.trim()).filter(Boolean)
      }
    };
  }

  function validate(c) {
    const problems = [];
    if (!c.name) problems.push('a name');
    if (!c.id || !/^[a-z0-9-]+$/.test(c.id)) problems.push('a file ID (lowercase letters, numbers and dashes)');
    if (!existing && chars.some(x => x.id === c.id)) problems.push(`a different file ID ("${c.id}" is already used)`);
    if (!c.images.tiles.length && !c.images.icon) problems.push('at least one image');
    return problems;
  }

  const fileText = c => JSON.stringify(c, null, 2) + '\n';

  /* ---------- save → GitHub ---------- */
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = el('textarea', { style: { position: 'fixed', opacity: 0 } }, text);
      document.body.append(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    }
  }

  let lastText = '';
  $('cform').addEventListener('submit', async e => {
    e.preventDefault();
    const c = collect();
    const problems = validate(c);
    if (problems.length) { msg('Still needs ' + problems.join(', ') + '.', 'error'); return; }
    msg('');
    lastText = fileText(c);
    const copied = await copy(lastText);

    const base = `https://github.com/${config.owner}/${config.repo}`;
    const dir = config.charactersPath;
    let url, steps, prefilled = false;
    if (existing) {
      url = `${base}/edit/${config.branch}/${dir}/${c.id}.json`;
      steps = [
        'Click <b>Open GitHub</b>. The current file opens in GitHub\'s editor.',
        'Click inside the editor, press <b>Ctrl+A</b> to select everything, then <b>Ctrl+V</b> to paste the updated file.',
        'Click <b>Commit changes</b>, then <b>Commit changes</b> again in the pop-up.'
      ];
    } else {
      const encoded = encodeURIComponent(lastText);
      prefilled = encoded.length < 7000;
      url = `${base}/new/${config.branch}/${dir}?filename=${encodeURIComponent(c.id + '.json')}` + (prefilled ? `&value=${encoded}` : '');
      steps = prefilled ? [
        'Click <b>Open GitHub</b>. The new file opens with its name and contents filled in.',
        'If the editor is empty, click inside it and press <b>Ctrl+V</b> to paste the file.',
        'Click <b>Commit changes</b>, then <b>Commit changes</b> again in the pop-up.'
      ] : [
        'Click <b>Open GitHub</b>. A new file opens with its name filled in.',
        'Click inside the empty editor and press <b>Ctrl+V</b> to paste the file.',
        'Click <b>Commit changes</b>, then <b>Commit changes</b> again in the pop-up.'
      ];
    }
    steps.push(`${c.name} shows up on the archive a minute or two later.`);

    $('handoff-text').textContent = copied
      ? 'The character file is copied to your clipboard.'
      : 'Your browser blocked copying. Use “Download file”, then drag it onto the GitHub page instead of pasting.';
    $('handoff-steps').innerHTML = steps.map(s => `<li>${s}</li>`).join('');
    $('handoff-go').href = url;
    $('handoff').hidden = false;
    dirty = false;
  });

  $('handoff-copy').addEventListener('click', async () => { if (await copy(lastText)) $('handoff-text').textContent = 'Copied again.'; });
  $('handoff-close').addEventListener('click', () => $('handoff').hidden = true);

  $('preview-btn').addEventListener('click', () => {
    const out = $('jsonout');
    out.textContent = fileText(collect());
    out.hidden = !out.hidden;
  });
  $('download').addEventListener('click', () => {
    const c = collect();
    const problems = validate(c);
    if (problems.length) { msg('Still needs ' + problems.join(', ') + '.', 'error'); return; }
    const a = el('a', { href: URL.createObjectURL(new Blob([fileText(c)], { type: 'application/json' })), download: c.id + '.json' });
    document.body.append(a); a.click(); a.remove();
  });

  /* warn before leaving with unsaved work */
  $('cform').addEventListener('input', () => dirty = true);
  window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
})().catch(err => {
  document.querySelector('main').textContent = err.message;
});
