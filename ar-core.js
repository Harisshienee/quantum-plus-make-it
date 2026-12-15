// Quantum+ paper AR core: find the thick black border of a printed sheet (like an AR.js square marker),
// then map the sheet (unit square) to the camera image (homography) and get the camera pose.
// Used by colour-life.html and beat-board.html.
const DW = 320, dc = document.createElement('canvas'), dx = dc.getContext('2d', { willReadFrequently: true });
function detect(src, sw, sh) {
  const W = DW, H = Math.round(DW * sh / sw); dc.width = W; dc.height = H;
  dx.drawImage(src, 0, 0, W, H);
  const px = dx.getImageData(0, 0, W, H).data, N = W * H, gray = new Uint8Array(N);
  let sum = 0;
  for (let i = 0; i < N; i++) { gray[i] = (px[i * 4] * 3 + px[i * 4 + 1] * 6 + px[i * 4 + 2]) / 10; sum += gray[i]; }
  const thr = Math.min(110, (sum / N) * 0.55), lab = new Int32Array(N), stack = new Int32Array(N);
  let best = null, nl = 0;
  for (let s = 0; s < N; s++) {
    if (lab[s] || gray[s] >= thr) continue;
    nl++; let top = 0, cnt = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; stack[top++] = s; lab[s] = nl;
    while (top) {
      const p = stack[--top], x = p % W, y = (p / W) | 0; cnt++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && !lab[p - 1] && gray[p - 1] < thr) { lab[p - 1] = nl; stack[top++] = p - 1; }
      if (x < W - 1 && !lab[p + 1] && gray[p + 1] < thr) { lab[p + 1] = nl; stack[top++] = p + 1; }
      if (y > 0 && !lab[p - W] && gray[p - W] < thr) { lab[p - W] = nl; stack[top++] = p - W; }
      if (y < H - 1 && !lab[p + W] && gray[p + W] < thr) { lab[p + W] = nl; stack[top++] = p + W; }
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, area = bw * bh, fill = cnt / area;
    if (area > N * 0.04 && fill > 0.06 && fill < 0.6 && bw / bh > 0.35 && bw / bh < 2.8 && (!best || area > best.area)) best = { area, l: nl };
  }
  if (!best) return null;
  return quadOf(lab, best.l, W, sw / W);
}

// 4 corners (top-left first, clockwise) of one labelled blob, in source pixels (k = source px per blob px)
function quadOf(lab, l, W, k) {
  const pts = []; let mx = 0, my = 0;
  for (let i = 0; i < lab.length; i++) if (lab[i] === l) { const x = i % W, y = (i / W) | 0; pts.push([x, y]); mx += x; my += y; }
  mx /= pts.length; my /= pts.length;
  const far = f => pts.reduce((b, p) => ((p[0] - f[0]) ** 2 + (p[1] - f[1]) ** 2 > (b[0] - f[0]) ** 2 + (b[1] - f[1]) ** 2 ? p : b));
  const p1 = far([mx, my]), p2 = far(p1);
  const side = p => (p2[0] - p1[0]) * (p[1] - p1[1]) - (p2[1] - p1[1]) * (p[0] - p1[0]);
  let p3 = p1, p4 = p1, s3 = 0, s4 = 0;
  for (const p of pts) { const d = side(p); if (d > s3) { s3 = d; p3 = p; } if (d < s4) { s4 = d; p4 = p; } }
  let q = [p1, p3, p2, p4].sort((a, b) => Math.atan2(a[1] - my, a[0] - mx) - Math.atan2(b[1] - my, b[0] - mx));
  const tl = q.reduce((bi, p, i) => (p[0] + p[1] < q[bi][0] + q[bi][1] ? i : bi), 0);
  q = q.slice(tl).concat(q.slice(0, tl));
  return q.map(([x, y]) => [(x + 0.5) * k, (y + 0.5) * k]);
}

// ===== 2. homography (unit square -> pixels) and camera pose
function homography(d) {
  const s = [[0, 0], [1, 0], [1, 1], [0, 1]], A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = s[i], [u, v] = d[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  for (let c = 0; c < 8; c++) {
    let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
    [A[c], A[m]] = [A[m], A[c]]; [b[c], b[m]] = [b[m], b[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  const h = b.map((v, i) => v / A[i][i]);
  return [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]];
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function poseFromH(H, f, cx, cy) {
  const col = j => [(H[0][j] - cx * H[2][j]) / f, (H[1][j] - cy * H[2][j]) / f, H[2][j]];
  const m1 = col(0), m2 = col(1), m3 = col(2);
  let l = 2 / (Math.hypot(...m1) + Math.hypot(...m2)); if (m3[2] * l < 0) l = -l;
  const r1 = m1.map(v => v * l), r2 = m2.map(v => v * l);
  return { r1, r2, r3: cross(r1, r2), t: m3.map(v => v * l), f, cx, cy };
}

// sheet point (u, v) -> image pixel through a homography
const mapH = (H, u, v) => { const w = H[2][0] * u + H[2][1] * v + 1; return [(H[0][0] * u + H[0][1] * v + H[0][2]) / w, (H[1][0] * u + H[1][1] * v + H[1][2]) / w]; };
