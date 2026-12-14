// Paper Beat Board layout: shared by the printed sheet (beat-sheet.html) and the app (beat-board.html).
// Sheet units 0..1 inside the black border. 4 instruments x 8 steps.
const BEAT = {
  x0: 0.22, x1: 0.92, y0: 0.26, y1: 0.78, cols: 8,
  rows: [
    { name: 'Thammattama', emoji: '🥁', col: '#E5484D' },
    { name: 'Rabana', emoji: '🪘', col: '#FF7A00' },
    { name: 'Bell', emoji: '🔔', col: '#FFC400' },
    { name: 'Clap', emoji: '👏', col: '#0084C0' },
  ],
};
BEAT.cw = (BEAT.x1 - BEAT.x0) / BEAT.cols;
BEAT.rh = (BEAT.y1 - BEAT.y0) / BEAT.rows.length;
BEAT.cell = (r, c) => [BEAT.x0 + (c + 0.5) * BEAT.cw, BEAT.y0 + (r + 0.5) * BEAT.rh];

function drawBeatSheet(g, S, filled) {   // filled: optional 4x8 colours (or true) for an example
  g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
  g.lineWidth = 0.04 * S; g.strokeStyle = '#000'; g.strokeRect(0.02 * S, 0.02 * S, 0.96 * S, 0.96 * S);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#8a8a8a';
  for (let c = 0; c < BEAT.cols; c++) { g.beginPath(); g.arc((BEAT.x0 + (c + 0.5) * BEAT.cw) * S, (BEAT.y0 - 0.03) * S, (c % 2 ? 0.005 : 0.009) * S, 0, 7); g.fill(); }   // beat dots, no numbers
  BEAT.rows.forEach((row, r) => {
    const y = (BEAT.y0 + (r + 0.5) * BEAT.rh) * S;
    g.font = `${0.06 * S}px sans-serif`; g.fillText(row.emoji, 0.12 * S, y);   // instrument picture only, no words
    for (let c = 0; c < BEAT.cols; c++) {
      const x = (BEAT.x0 + c * BEAT.cw + 0.008) * S, yy = (BEAT.y0 + r * BEAT.rh + 0.01) * S, w = (BEAT.cw - 0.016) * S, h = (BEAT.rh - 0.02) * S;
      g.beginPath(); g.roundRect(x, yy, w, h, 0.012 * S);
      if (filled && filled[r][c]) { g.fillStyle = typeof filled[r][c] === 'string' ? filled[r][c] : row.col; g.fill(); g.fillStyle = '#8a8a8a'; }
      g.lineWidth = 0.004 * S; g.strokeStyle = c % 2 ? '#b5b5b5' : '#8a8a8a'; g.stroke();
    }
  });
}
