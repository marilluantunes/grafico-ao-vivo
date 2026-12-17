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
  const ptsR = rotaCel.map(p => [10 + p[0] * step + cell / 2, 24 + p[1] * step + cell / 2]);
  let d = `M ${ptsR[0][0]} ${ptsR[0][1]}`;
  for (let i = 1; i < ptsR.length - 1; i++) {
    const mx = (ptsR[i][0] + ptsR[i + 1][0]) / 2, my = (ptsR[i][1] + ptsR[i + 1][1]) / 2;
    d += ` Q ${ptsR[i][0]} ${ptsR[i][1]} ${mx} ${my}`;
  }
  d += ` L ${ptsR[ptsR.length - 1][0]} ${ptsR[ptsR.length - 1][1]}`;
  parts.push(`<path id="rota" d="${d}" fill="none"/>`);
  for (let k = 8; k >= 1; k--) {
    const r_ = (5.6 - k * 0.45).toFixed(2);
    const atraso = (k * 0.55).toFixed(2);
    const cor = k <= 2 ? '#c2183f' : (k <= 5 ? '#d6335f' : '#e0456f');
    parts.push(`<circle r="${r_}" fill="${cor}"><animateMotion dur="120s" begin="-${atraso}s" repeatCount="indefinite"><mpath href="#rota"/></animateMotion></circle>`);
  }
  parts.push('<g><circle r="5.8" fill="#8c1230"/><circle cx="2" cy="-2" r="1.2" fill="#ffffff"/><circle cx="2" cy="2" r="1.2" fill="#ffffff"/><circle cx="2.6" cy="-2" r="0.65" fill="#141428"/><circle cx="2.6" cy="2" r="0.65" fill="#141428"/><path d="M5.5 0 L9.5 0 M9.5 0 L11.5 -2 M9.5 0 L11.5 2" stroke="#e0456f" stroke-width="1.2" fill="none"/><animateMotion dur="120s" repeatCount="indefinite" rotate="auto"><mpath href="#rota"/></animateMotion></g>');
  parts.push('</svg>');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate');
  res.status(200).send(parts.join(''));
}
