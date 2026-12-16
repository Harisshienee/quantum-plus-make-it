// Doodle AI: a small CNN that guesses what a doodle is. Runs in plain JS, fully offline.
// Trained on the Quick Draw dataset by Google (CC BY 4.0), 40 categories. Weights: doodle-model.bin.
const DOODLE_WORDS = [
  ['apple', '🍎'], ['banana', '🍌'], ['cat', '🐱'], ['dog', '🐶'], ['fish', '🐟'], ['bird', '🐦'], ['house', '🏠'], ['tree', '🌳'],
  ['sun', '☀️'], ['moon', '🌙'], ['star', '⭐'], ['car', '🚗'], ['bicycle', '🚲'], ['airplane', '✈️'], ['sailboat', '⛵'], ['train', '🚆'],
  ['flower', '🌸'], ['butterfly', '🦋'], ['elephant', '🐘'], ['umbrella', '☂️'], ['cup', '☕'], ['clock', '🕒'], ['eye', '👁️'],
  ['smiley face', '😀'], ['guitar', '🎸'], ['ice cream', '🍦'], ['key', '🔑'], ['ladder', '🪜'], ['lightning', '⚡'], ['mountain', '⛰️'],
  ['pizza', '🍕'], ['rainbow', '🌈'], ['snake', '🐍'], ['spider', '🕷️'], ['table', '🪑'], ['television', '📺'], ['envelope', '✉️'],
  ['hat', '🎩'], ['cloud', '☁️'], ['candle', '🕯️']
];

const DoodleAI = (() => {
  let W = null;

  async function load(url = 'doodle-model.bin') {
    const f = new Float32Array(await (await fetch(url)).arrayBuffer());
    let o = 0; const take = n => f.subarray(o, (o += n));
    W = { c1: take(16 * 1 * 9), b1: take(16), c2: take(32 * 16 * 9), b2: take(32), c3: take(64 * 32 * 9), b3: take(64),
          f1: take(128 * 576), g1: take(128), f2: take(40 * 128), g2: take(40) };
  }

  // 3x3 conv, padding 1, then ReLU. x: [cin][s*s]
  function conv(x, cin, s, w, b, cout) {
    const y = new Float32Array(cout * s * s);
    for (let o = 0; o < cout; o++) for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) {
      let v = b[o];
      for (let c = 0; c < cin; c++) for (let di = -1; di <= 1; di++) {
        const ii = i + di; if (ii < 0 || ii >= s) continue;
        for (let dj = -1; dj <= 1; dj++) {
          const jj = j + dj; if (jj < 0 || jj >= s) continue;
          v += x[c * s * s + ii * s + jj] * w[((o * cin + c) * 3 + di + 1) * 3 + dj + 1];
        }
      }
      y[o * s * s + i * s + j] = v > 0 ? v : 0;
    }
    return y;
  }
  function pool(x, c, s) {
    const t = s >> 1, y = new Float32Array(c * t * t);
    for (let k = 0; k < c; k++) for (let i = 0; i < t; i++) for (let j = 0; j < t; j++) {
      const a = k * s * s + 2 * i * s + 2 * j;
      y[k * t * t + i * t + j] = Math.max(x[a], x[a + 1], x[a + s], x[a + s + 1]);
    }
    return y;
  }
  function dense(x, w, b, relu) {
    const n = b.length, m = x.length, y = new Float32Array(n);
    for (let o = 0; o < n; o++) { let v = b[o]; for (let i = 0; i < m; i++) v += x[i] * w[o * m + i]; y[o] = relu && v < 0 ? 0 : v; }
    return y;
  }
  function logits(img28) {
    let x = pool(conv(img28, 1, 28, W.c1, W.b1, 16), 16, 28);
    x = pool(conv(x, 16, 14, W.c2, W.b2, 32), 32, 14);
    x = pool(conv(x, 32, 7, W.c3, W.b3, 64), 64, 7);
    return dense(dense(x, W.f1, W.g1, true), W.f2, W.g2, false);
  }

  // average pool into out x out bins (same as PyTorch adaptive_avg_pool2d / interpolate 'area')
  function area(src, h, w, oh, ow) {
    const y = new Float32Array(oh * ow);
    for (let i = 0; i < oh; i++) {
      const y0 = Math.floor(i * h / oh), y1 = Math.ceil((i + 1) * h / oh);
      for (let j = 0; j < ow; j++) {
        const x0 = Math.floor(j * w / ow), x1 = Math.ceil((j + 1) * w / ow);
        let s = 0; for (let a = y0; a < y1; a++) for (let b = x0; b < x1; b++) s += src[a * w + b];
        y[i * ow + j] = s / ((y1 - y0) * (x1 - x0));
      }
    }
    return y;
  }

  // strokes: [[[x, y], ...], ...] in any units -> 28x28 image normalised like the training data
  const work = document.createElement('canvas'); work.width = work.height = 280;
  function toImage(strokes) {
    const pts = strokes.flat(); if (pts.length < 2) return null;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const minX = Math.min(...xs), minY = Math.min(...ys), size = Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY, 1);
    const k = 252 / size, g = work.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.fillRect(0, 0, 280, 280);
    g.strokeStyle = '#fff'; g.lineWidth = 17.5; g.lineCap = g.lineJoin = 'round';
    for (const s of strokes) {
      g.beginPath();
      s.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](14 + (x - minX) * k, 14 + (y - minY) * k));
      if (s.length === 1) g.lineTo(14 + (s[0][0] - minX) * k + .1, 14 + (s[0][1] - minY) * k);
      g.stroke();
    }
    const d = g.getImageData(0, 0, 280, 280).data, grey = new Float32Array(280 * 280);
    for (let i = 0; i < grey.length; i++) grey[i] = d[i * 4] / 255;
    return normalize(area(grey, 280, 280, 28, 28));
  }

  // crop to ink, fit the longest side into 20px, centre in 28x28, scale to max 1 (mirrors train.py)
  function normalize(t) {
    let y0 = 28, y1 = -1, x0 = 28, x1 = -1;
    for (let i = 0; i < 28; i++) for (let j = 0; j < 28; j++) if (t[i * 28 + j] > 0.1) {
      y0 = Math.min(y0, i); y1 = Math.max(y1, i + 1); x0 = Math.min(x0, j); x1 = Math.max(x1, j + 1);
    }
    const out = new Float32Array(784); if (y1 < 0) return out;
    const h = y1 - y0, w = x1 - x0, s = 20 / Math.max(h, w);
    const nh = Math.max(1, Math.round(h * s)), nw = Math.max(1, Math.round(w * s));
    const crop = new Float32Array(h * w);
    for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) crop[i * w + j] = t[(y0 + i) * 28 + x0 + j];
    const r = area(crop, h, w, nh, nw), oy = (28 - nh) >> 1, ox = (28 - nw) >> 1;
    let mx = 1e-6; for (const v of r) mx = Math.max(mx, v);
    for (let i = 0; i < nh; i++) for (let j = 0; j < nw; j++) out[(oy + i) * 28 + ox + j] = r[i * nw + j] / mx;
    return out;
  }

  // -> [{ word, emoji, p }] best first
  function guess(strokes) {
    const img = W && toImage(strokes); if (!img) return [];
    const z = logits(img), m = Math.max(...z), e = Array.from(z, v => Math.exp(v - m)), sum = e.reduce((a, b) => a + b, 0);
    return e.map((v, i) => ({ word: DOODLE_WORDS[i][0], emoji: DOODLE_WORDS[i][1], p: v / sum })).sort((a, b) => b.p - a.p);
  }

  return { load, guess, logits, toImage };
})();
