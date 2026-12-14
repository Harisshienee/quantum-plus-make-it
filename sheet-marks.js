// Machine-readable marks on every Colour-to-Life sheet (inside the black frame, no words):
//  - a black square in the TOP-LEFT corner: the app knows which way up the sheet is, so any rotation works;
//  - 4 small squares at the bottom: a binary ID, so the app knows which character it is (1 = lantern, 2-11 = characters).
const MARK = { tl: [0.085, 0.085], size: 0.05, bits: [0.16, 0.22, 0.28, 0.34], bitV: 0.925, bitSize: 0.035,
  corners: [[0.085, 0.085], [0.915, 0.085], [0.915, 0.915], [0.085, 0.915]] };

function drawMarks(g, S, id) {
  g.fillStyle = '#000';
  g.fillRect((MARK.tl[0] - MARK.size / 2) * S, (MARK.tl[1] - MARK.size / 2) * S, MARK.size * S, MARK.size * S);
  MARK.bits.forEach((u, i) => { if ((id >> i) & 1) g.fillRect((u - MARK.bitSize / 2) * S, (MARK.bitV - MARK.bitSize / 2) * S, MARK.bitSize * S, MARK.bitSize * S); });
}

// App side (needs homography/mapH from ar-core.js): which way up is the sheet, and which character is it?
const _mc = document.createElement('canvas'), _mx = _mc.getContext('2d', { willReadFrequently: true });
function sheetInfo(src, sw, sh, crn) {
  const k = Math.min(1, 640 / sw), W = Math.round(sw * k), H = Math.round(sh * k);
  _mc.width = W; _mc.height = H; _mx.drawImage(src, 0, 0, W, H);
  const d = _mx.getImageData(0, 0, W, H).data;
  const lum = (Hm, u, v, r) => {
    let s = 0, n = 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const [x, y] = mapH(Hm, u + i * r, v + j * r);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const q = ((y | 0) * W + (x | 0)) * 4; s += d[q] * 0.3 + d[q + 1] * 0.59 + d[q + 2] * 0.11; n++;
    }
    return n ? s / n : 255;
  };
  const scaled = c => c.map(p => [p[0] * k, p[1] * k]);
  const cl = MARK.corners.map(([u, v]) => lum(homography(scaled(crn)), u, v, 0.012));
  const paper = Math.max(...cl), dark = cl.map(v => v < paper * 0.5), marked = dark.filter(Boolean).length === 1;
  const rot = marked ? dark.indexOf(true) : 0;
  let id = 0;
  if (marked) {
    const Hm = homography(scaled(crn.slice(rot).concat(crn.slice(0, rot))));
    MARK.bits.forEach((u, i) => { if (lum(Hm, u, MARK.bitV, 0.007) < paper * 0.5) id |= 1 << i; });
  }
  return { rot, id, marked };
}
