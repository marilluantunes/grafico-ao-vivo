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
  parts.push('<g><path d="M-34 0 Q -20 -4 -10 0 Q 0 4 6 0" stroke="#c2183f" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="8" cy="0" r="5" fill="#8c1230"/><circle cx="9.5" cy="-1.8" r="1.1" fill="#ffffff"/><circle cx="9.5" cy="1.8" r="1.1" fill="#ffffff"/><path d="M13 0 L17 0 M17 0 L19 -2 M17 0 L19 2" stroke="#e0456f" stroke-width="1.2" fill="none"/><animateMotion dur="40s" repeatCount="indefinite" rotate="auto"><mpath href="#rota"/></animateMotion></g>');
  parts.push('</svg>');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate');
  res.status(200).send(parts.join(''));
}
