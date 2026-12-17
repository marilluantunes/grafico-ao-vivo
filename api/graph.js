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
  let pts = [];
  for (let row = 0; row < 7; row++) {
    const y = 24 + row * step + cell / 2;
    if (row % 2 === 0) { pts.push([10 + cell / 2, y]); pts.push([10 + (cols - 1) * step + cell / 2, y]); }
    else { pts.push([10 + (cols - 1) * step + cell / 2, y]); pts.push([10 + cell / 2, y]); }
  }
  const d = 'M ' + pts.map(p => `${Math.round(p[0])} ${Math.round(p[1])}`).join(' L ');
  parts.push(`<path id="rota" d="${d}" fill="none"/>`);
  for (let k = 0; k < 6; k++) {
    const r_ = (5.5 - k * 0.6).toFixed(1);
    const delay = (k * 0.35).toFixed(2);
    const cor = k === 0 ? '#8c1230' : (k < 3 ? '#c2183f' : '#ff5c8a');
    parts.push(`<circle r="${r_}" fill="${cor}"><animateMotion dur="40s" begin="-${delay}s" repeatCount="indefinite"><mpath href="#rota"/></animateMotion></circle>`);
  }
  parts.push('</svg>');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate');
  res.status(200).send(parts.join(''));
}
