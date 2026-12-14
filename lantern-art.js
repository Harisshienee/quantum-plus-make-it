// Traditional Vesak lantern colouring sheet. Shared by lantern-sheet.html, print-pack.html (drawing)
// and colour-life.html (the 3D lantern takes each panel's colours from the matching drawn area).
// Sheet units 0..1 inside the black border, y goes down.
const LAN = {
  apexT: [0.5, 0.17], apexB: [0.5, 0.74], top: 0.38, bot: 0.56,
  xs: [0.3, 0.385, 0.615, 0.7],                       // 3 visible panels: left, centre, right
  tails: [0.43, 0.465, 0.5, 0.535, 0.57].map((x, i) => ({ x, len: 0.12 + (i % 2) * 0.03 })),
};
LAN.tailMid = LAN.tails.map(t => [t.x, 0.73 + t.len * 0.6]);   // where the app reads each tail's colour

function drawLantern(g, S, mode) {
  const line = mode === 'outline', rnd = mode === 'random', ink = '#111';
  const col = () => `hsl(${Math.random() * 360 | 0}, 85%, 55%)`;
  const SAMPLE = ['#E5484D', '#FFC400', '#0084C0', '#6EBE20', '#FF7A00', '#7C5CF2'];
  const fillOf = i => (line ? '#fff' : rnd ? col() : SAMPLE[i % SAMPLE.length]);
  const shape = (pts, fill, w = 0.0075) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * S, y * S)); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = w * S; g.strokeStyle = ink; g.lineJoin = 'round'; g.stroke(); };
  const { apexT, apexB, top, bot, xs } = LAN;
  // hanging hook
  g.lineWidth = 0.0075 * S; g.strokeStyle = ink; g.beginPath(); g.moveTo(0.5 * S, 0.1 * S); g.lineTo(0.5 * S, apexT[1] * S); g.stroke();
  g.beginPath(); g.arc(0.5 * S, 0.085 * S, 0.016 * S, 0, 7); g.stroke();
  // paper tails (drawn first, they hang behind the bottom cone)
  LAN.tails.forEach((t, i) => {
    const y0 = 0.69, y1 = 0.73 + t.len, w = 0.011, n = 8, L = [], R = [];
    for (let k = 0; k <= n; k++) { const y = y0 + (y1 - y0) * k / n, dx = Math.sin(k / n * Math.PI * 2 + i) * 0.012; L.push([t.x + dx - w, y]); R.push([t.x + dx + w, y]); }
    shape([...L, ...R.reverse()], fillOf(i + 2), 0.0055);
  });
  // top and bottom cones (3 triangles each) and the 3 panels
  for (let k = 0; k < 3; k++) {
    shape([apexT, [xs[k], top], [xs[k + 1], top]], fillOf(k));
    shape([apexB, [xs[k + 1], bot], [xs[k], bot]], fillOf(k + 3));
    shape([[xs[k], top], [xs[k + 1], top], [xs[k + 1], bot], [xs[k], bot]], fillOf(k + 1));
  }
  // frills along the top and bottom of the panels
  const scallops = (y, dir) => { for (let x = xs[0]; x < xs[3] - 0.001; x += 0.04) { const pts = [...Array(9)].map((_, i) => [x + 0.02 - 0.02 * Math.cos(i / 8 * Math.PI), y + dir * 0.02 * Math.sin(i / 8 * Math.PI)]); shape(pts, line ? '#fff' : rnd ? col() : '#FFE08A', 0.0045); } };
  scallops(top, -1); scallops(bot, 1);
  // simple patterns to colour (black lines, big areas)
  const lotus = (cx, cy, s) => { for (const a of [-0.55, 0, 0.55]) { g.save(); g.translate(cx * S, cy * S); g.rotate(a); g.beginPath(); g.ellipse(0, -s * 0.5 * S, s * 0.22 * S, s * 0.55 * S, 0, 0, 7); g.fillStyle = line ? '#fff' : rnd ? col() : '#F8C8DC'; g.fill(); g.lineWidth = 0.0045 * S; g.strokeStyle = ink; g.stroke(); g.restore(); } };
  lotus(0.5, 0.505, 0.09);
  for (const cx of [(xs[0] + xs[1]) / 2, (xs[2] + xs[3]) / 2]) shape([[cx, 0.42], [cx + 0.025, 0.47], [cx, 0.52], [cx - 0.025, 0.47]], line ? '#fff' : rnd ? col() : '#FFFFFF', 0.0045);
}
