/* Freeform shorthand <-> blocks
   Writing rules (one section = one text box):
     blank line            → new paragraph
     > line                → quote (consecutive > lines join into one quote)
     ! line                → note / callout
     ## line               → small heading
     img: https://...      → image
     KEY :: value          → readout row (consecutive rows join into one table)
*/
const Freeform = (() => {
  function toBlocks(text) {
    const blocks = [];
    const lines = (text || '').replace(/\r/g, '').split('\n');
    let para = [];
    const flushPara = () => { if (para.length) { blocks.push({ type: 'p', text: para.join(' ').trim() }); para = []; } };
    const last = () => blocks[blocks.length - 1];

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { flushPara(); continue; }
      let m;
      if ((m = line.match(/^>\s?(.*)$/))) {
        flushPara();
        if (last()?.type === 'quote' && last()._open) last().lines.push(m[1]);
        else blocks.push({ type: 'quote', lines: [m[1]], _open: true });
        continue;
      }
      if ((m = line.match(/^!\s?(.*)$/)))     { flushPara(); blocks.push({ type: 'note', text: m[1] }); continue; }
      if ((m = line.match(/^##\s?(.*)$/)))    { flushPara(); blocks.push({ type: 'h', text: m[1] }); continue; }
      if ((m = line.match(/^img:\s*(\S+)\s*(.*)$/i))) { flushPara(); blocks.push(m[2] ? { type: 'img', src: m[1], alt: m[2] } : { type: 'img', src: m[1] }); continue; }
      if ((m = line.match(/^(.+?)\s::\s(.*)$/))) {
        flushPara();
        if (last()?.type === 'kv' && last()._open) last().rows.push([m[1].trim(), m[2].trim()]);
        else blocks.push({ type: 'kv', rows: [[m[1].trim(), m[2].trim()]], _open: true });
        continue;
      }
      /* a plain line ends any open quote / table */
      blocks.forEach(b => delete b._open);
      para.push(line);
    }
    flushPara();
    blocks.forEach(b => delete b._open);
    return blocks;
  }

  function toText(blocks) {
    return (blocks || []).map(b => {
      switch (b.type) {
        case 'p': return b.text;
        case 'quote': return (b.lines || [b.text]).map(l => '> ' + l).join('\n');
        case 'note': return '! ' + b.text;
        case 'h': return '## ' + b.text;
        case 'img': return 'img: ' + b.src + (b.alt ? ' ' + b.alt : '');
        case 'kv': return b.rows.map(([k, v]) => `${k} :: ${v}`).join('\n');
        default: return '';
      }
    }).join('\n\n');
  }

  return { toBlocks, toText };
})();
