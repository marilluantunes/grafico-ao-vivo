export default async function handler(req, res) {
  const r = await fetch('https://github.com/users/marilluantunes/contributions', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await r.text();
  const levels = [...html.matchAll(/data-level="(\d)"/g)].map(m => Number(m[1]));
  const totalMatch = html.match(/([\d,]+)\s+contributions/);
  const total = totalMatch ? totalMatch[1] : '';
  const verde = ['#d8dee4', '#9be9a8', '#40c463', '#30a14e', '#216e39'];
  const cell = 11, gap = 3, step = cell + gap;
  const cols = Math.ceil(levels.length / 7);
  const W = cols * step + 20, H = 7 * step + 34;
  let parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
  parts.push(`<text x="10" y="16" font-family="Segoe UI,Arial,sans-serif" font-size="12" fill="#8b949e">${total} contribuições no último ano</text>`);
  levels.forEach((lv, i) => {
    const c = Math.floor(i / 7), row = i % 7;
    const x = 10 + c * step, y = 24 + row * step;
    parts.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${verde[lv]}"/>`);
  });
  const rows = 7;
  const nivel = (c, r) => (c * 7 + r < levels.length ? levels[c * 7 + r] : 0);
  const vazias = [];
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if (nivel(c, r) === 0) vazias.push([c, r]);
  const restantes = new Set(vazias.map(p => p.join(',')));
  function caminho(inicio) {
    const fila = [inicio];
    const ant = new Map([[inicio.join(','), null]]);
    while (fila.length) {
      const cur = fila.shift();
      const chave = cur.join(',');
      if (restantes.has(chave) && chave !== inicio.join(',')) {
        const rota = [];
        let n = cur;
        while (n) { rota.unshift(n); n = ant.get(n.join(',')); }
        return rota;
      }
      for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nb = [cur[0] + dc, cur[1] + dr];
        const k = nb.join(',');
        if (nb[0] >= 0 && nb[0] < cols && nb[1] >= 0 && nb[1] < rows && !ant.has(k) && nivel(nb[0], nb[1]) === 0) {
          ant.set(k, cur); fila.push(nb);
        }
      }
    }
    return null;
  }
  let rotaCel = [vazias[0]];
  restantes.delete(vazias[0].join(','));
  while (restantes.size) {
    const p = caminho(rotaCel[rotaCel.length - 1]);
    if (!p) break;
    rotaCel.push(...p.slice(1));
    restantes.delete(rotaCel[rotaCel.length - 1].join(','));
  }
  const d = 'M ' + rotaCel.map(p => `${Math.round(10 + p[0] * step + cell / 2)} ${Math.round(24 + p[1] * step + cell / 2)}`).join(' L ');
  parts.push(`<path id="rota" d="${d}" fill="none"/>`);
  parts.push('<g><path d="M-34 0 Q -20 -4 -10 0 Q 0 4 6 0" stroke="#c2183f" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="8" cy="0" r="5" fill="#8c1230"/><circle cx="9.5" cy="-1.8" r="1.1" fill="#ffffff"/><circle cx="9.5" cy="1.8" r="1.1" fill="#ffffff"/><path d="M13 0 L17 0 M17 0 L19 -2 M17 0 L19 2" stroke="#e0456f" stroke-width="1.2" fill="none"/><animateMotion dur="120s" repeatCount="indefinite" rotate="auto"><mpath href="#rota"/></animateMotion></g>');
  parts.push('</svg>');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate');
  res.status(200).send(parts.join(''));
}
