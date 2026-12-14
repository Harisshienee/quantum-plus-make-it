// Vesak lantern colouring sheet artwork (SVG, viewBox 0 0 1000 1000). Shared by lantern-sheet.html and print-pack.html.
// Layout must match colour-life.html: outer border = square, hexagon centre (0.5, 0.45), radius 0.33.
function lanternSVG() {
  const cx = 500, cy = 450, R = 330, rad = d => d * Math.PI / 180;
  const P = (k, r = R) => [cx + r * Math.cos(rad(k * 60 - 90)), cy + r * Math.sin(rad(k * 60 - 90))];
  let h = '<rect x="20" y="20" width="960" height="960" fill="#fff" stroke="#000" stroke-width="40"/>';
  for (let k = 0; k < 6; k++) { const a = P(k), b = P(k + 1); h += `<path d="M${cx},${cy} L${a} L${b}Z" fill="#fff" stroke="#000" stroke-width="6"/>`; }
  const L = 'fill="none" stroke="#777" stroke-width="3"';     // thin patterns to colour
  for (let k = 0; k < 6; k++) {
    const m = k * 60 - 60, mx = cx + 205 * Math.cos(rad(m)), my = cy + 205 * Math.sin(rad(m));
    if (k % 3 === 0) for (const d of [-35, 0, 35]) h += `<ellipse cx="${mx}" cy="${my}" rx="18" ry="48" transform="rotate(${m + 90 + d} ${mx} ${my})" ${L}/>`;
    else if (k % 3 === 1) { for (let i = 0; i < 8; i++) h += `<circle cx="${mx + 42 * Math.cos(i * 0.785)}" cy="${my + 42 * Math.sin(i * 0.785)}" r="10" ${L}/>`; h += `<circle cx="${mx}" cy="${my}" r="16" ${L}/>`; }
    else { h += `<circle cx="${mx}" cy="${my}" r="22" ${L}/>`; for (let i = 0; i < 8; i++) { const a2 = i * 0.785; h += `<line x1="${mx + 32 * Math.cos(a2)}" y1="${my + 32 * Math.sin(a2)}" x2="${mx + 52 * Math.cos(a2)}" y2="${my + 52 * Math.sin(a2)}" ${L}/>`; } }
    const a = P(k, 120), b = P(k + 1, 120); h += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${L}/>`;
  }
  h += `<circle cx="${cx}" cy="${cy}" r="30" fill="#fff" stroke="#000" stroke-width="6"/>`;
  [-120, -60, 0, 60, 120].forEach(dx => h += `<path d="M${cx + dx},${cy + R + 25} q${dx > 0 ? 20 : -20},60 0,${120 - Math.abs(dx) * .3}" fill="none" stroke="#000" stroke-width="6" stroke-dasharray="14 10"/>`);
  return h;
}
