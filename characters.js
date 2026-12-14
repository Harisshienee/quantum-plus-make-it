// Quantum+ Colour-to-Life characters (Quiver-style). ONE shape list per character is used for BOTH
// the printed colouring sheet (drawChar) and the 3D model (buildChar3D). Side view, sheet units 0..1
// inside the black border, y goes down, ground line G. 3D colours come from projecting every vertex
// straight onto the side view, so whatever a student colours lands on that body part.
//
// Part types: ell {c:[u,v], r:[rx,ry], d}   tube {pts, r}   poly {pts, d}   disc {c, r, w}   eye {c, r}
//             deco {pts, open?} (sheet only)   dots {list:[[u,v,r]]} (sheet only)   text {at, s, size} (sheet only)
// Options: y (depth offset), mirror (copy at -y), parent, name, pivot:[u,v], fill (sample colour),
//          anim {ax, amp, spd, ph, base, alt, spin}
const G = 0.82;

function spots(cx, cy, rx, ry, n, seed, r = 0.012) {   // deterministic spots inside an ellipse
  const out = []; let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  while (out.length < n) { const a = rnd() * 6.283, k = Math.sqrt(rnd()) * 0.85; out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, r * (0.7 + rnd() * 0.6)]); }
  return out;
}
function arc(cx, cy, R, a0, a1, n = 20) { return [...Array(n + 1)].map((_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }); }

const LEG = (pts, r, y, ph, parent = 'body', amp = 0.3, spd = 0.0032) => ({ t: 'tube', pts, r, y, mirror: true, parent, pivot: pts[0], anim: { ax: 'y', amp, spd, ph, alt: true } });

const E = (cx, cy, rx, ry, n = 28) => [...Array(n)].map((_, i) => [cx + rx * Math.cos(i / n * 6.2832), cy + ry * Math.sin(i / n * 6.2832)]);   // ellipse outline
const RR = (x0, y0, x1, y1, r, n = 5) => {   // rounded rectangle outline
  const c = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]], out = [];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * Math.PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return out;
};
const STAR = (cx, cy, R) => [...Array(10)].map((_, i) => { const a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? R * 0.45 : R; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });

// Each sheet has an ID (dot code) so the app knows which character it is. 1 = Vesak lantern.
const CHARS = [
  { key: 'elephant', id: 2, name: 'Raja the Perahera Elephant', emoji: '🐘', sound: 'trumpet', alive: 'Tap Raja to trumpet!',
    tap: [{ type: 'rot', part: 'trunk', ax: 'y', amp: -1.5, dur: 1500 }],
    parts: [
      { t: 'tube', pts: [[0.235, 0.5], [0.2, 0.55], [0.19, 0.6]], r: 0.012, parent: 'body', pivot: [0.235, 0.5], fill: '#7E8799', anim: { ax: 'x', amp: 0.4, spd: 0.0033 } },
      LEG([[0.31, 0.64], [0.31, 0.79]], 0.048, 0.07, 0), LEG([[0.53, 0.64], [0.53, 0.79]], 0.048, 0.07, Math.PI),
      { t: 'dots', list: [[0.295, 0.79, 0.01], [0.325, 0.79, 0.01], [0.515, 0.79, 0.01], [0.545, 0.79, 0.01]], fill: '#F4EEE0' },
      { t: 'ell', name: 'body', c: [0.42, 0.55], r: [0.2, 0.15], d: 0.15, fill: '#8A93A6' },
      { t: 'deco', pts: [[0.29, 0.43], [0.55, 0.43], [0.56, 0.63], [0.51, 0.6], [0.465, 0.64], [0.42, 0.6], [0.375, 0.64], [0.33, 0.6], [0.28, 0.62]], fill: '#C0392B' },
      { t: 'deco', open: true, pts: [[0.295, 0.48], [0.552, 0.48]] },
      { t: 'dots', list: [[0.35, 0.54, 0.02], [0.42, 0.54, 0.02], [0.49, 0.54, 0.02]], fill: '#F6C343' },
      { t: 'ell', name: 'head', c: [0.66, 0.41], r: [0.14, 0.13], d: 0.12, parent: 'body', pivot: [0.56, 0.45], fill: '#8A93A6', anim: { ax: 'y', amp: 0.05, spd: 0.0032 } },
      { t: 'deco', pts: [[0.6, 0.29], [0.72, 0.283], [0.755, 0.33], [0.64, 0.345]], fill: '#F6C343' },
      { t: 'tube', name: 'trunk', pts: [[0.77, 0.45], [0.82, 0.54], [0.83, 0.64], [0.79, 0.71], [0.76, 0.69]], r: 0.034, parent: 'head', pivot: [0.77, 0.45], fill: '#8A93A6', anim: { ax: 'y', amp: 0.22, spd: 0.0014 } },
      { t: 'ell', c: [0.6, 0.44], r: [0.075, 0.105], d: 0.015, y: 0.12, mirror: true, parent: 'head', pivot: [0.63, 0.44], fill: '#E8A0A8', anim: { ax: 'z', amp: 0.2, spd: 0.004, base: -0.15 } },
      { t: 'tube', pts: [[0.75, 0.52], [0.79, 0.55]], r: 0.009, y: 0.06, mirror: true, parent: 'head', fill: '#F8F3E6' },
      { t: 'eye', c: [0.7, 0.38], r: 0.026, y: 0.11, mirror: true, parent: 'head' },
      { t: 'deco', open: true, pts: [[0.7, 0.46], [0.725, 0.472], [0.75, 0.465]] },
    ] },

  { key: 'dragon', id: 3, name: 'Agni the Dragon', emoji: '🐉', sound: 'fire', alive: 'Tap Agni to breathe fire!',
    tap: [{ type: 'fire', at: [0.87, 0.41], dur: 1700 }, { type: 'rot', part: 'neck', ax: 'y', amp: -0.2, dur: 1700 }],
    parts: [
      { t: 'tube', pts: [[0.29, 0.64], [0.2, 0.68], [0.12, 0.63], [0.1, 0.53]], r: 0.032, parent: 'body', pivot: [0.29, 0.64], fill: '#2E9E5B', anim: { ax: 'z', amp: 0.35, spd: 0.0025 } },
      { t: 'deco', pts: [[0.1, 0.545], [0.065, 0.48], [0.105, 0.44], [0.135, 0.49]], fill: '#E5484D' },
      { t: 'poly', pts: [[0.4, 0.5], [0.33, 0.24], [0.42, 0.3], [0.48, 0.2], [0.54, 0.3], [0.62, 0.23], [0.6, 0.5]], d: 0.006, y: 0.09, mirror: true, parent: 'body', pivot: [0.5, 0.5], fill: '#8E44AD', anim: { ax: 'x', amp: 0.45, spd: 0.006, base: 0.55 } },
      { t: 'deco', open: true, pts: [[0.48, 0.49], [0.42, 0.3]] }, { t: 'deco', open: true, pts: [[0.5, 0.49], [0.48, 0.21]] }, { t: 'deco', open: true, pts: [[0.52, 0.49], [0.61, 0.24]] },
      LEG([[0.36, 0.68], [0.36, 0.79]], 0.042, 0.07, 0), LEG([[0.55, 0.68], [0.55, 0.79]], 0.042, 0.07, Math.PI),
      { t: 'dots', list: [[0.345, 0.79, 0.009], [0.375, 0.79, 0.009], [0.535, 0.79, 0.009], [0.565, 0.79, 0.009]], fill: '#F5E6C8' },
      { t: 'tube', name: 'neck', pts: [[0.57, 0.56], [0.64, 0.46]], r: 0.05, parent: 'body', pivot: [0.57, 0.56], fill: '#2E9E5B', anim: { ax: 'y', amp: 0.06, spd: 0.002 } },
      { t: 'ell', name: 'body', c: [0.45, 0.6], r: [0.17, 0.13], d: 0.12, fill: '#2E9E5B' },
      { t: 'deco', pts: E(0.47, 0.665, 0.1, 0.045), fill: '#F6C343' },
      { t: 'deco', pts: [[0.36, 0.495], [0.385, 0.44], [0.415, 0.485]], fill: '#E5484D' },
      { t: 'deco', pts: [[0.43, 0.475], [0.46, 0.42], [0.49, 0.472]], fill: '#E5484D' },
      { t: 'deco', pts: [[0.505, 0.478], [0.535, 0.43], [0.56, 0.49]], fill: '#E5484D' },
      { t: 'ell', name: 'head', c: [0.7, 0.37], r: [0.12, 0.1], d: 0.1, parent: 'neck', pivot: [0.64, 0.44], fill: '#2E9E5B' },
      { t: 'ell', c: [0.8, 0.41], r: [0.065, 0.055], d: 0.07, parent: 'head', fill: '#3DBE6E' },
      { t: 'poly', pts: [[0.655, 0.29], [0.64, 0.2], [0.695, 0.28]], d: 0.006, y: 0.04, mirror: true, parent: 'head', fill: '#F5E6C8' },
      { t: 'eye', c: [0.71, 0.34], r: 0.028, y: 0.085, mirror: true, parent: 'head' },
      { t: 'dots', list: [[0.83, 0.39, 0.007]], fill: '#1B5E36' },
      { t: 'deco', open: true, pts: [[0.765, 0.45], [0.8, 0.462], [0.84, 0.448]] },
    ] },

  { key: 'trex', id: 4, name: 'Rexy the T-Rex', emoji: '🦖', sound: 'roar', alive: 'Tap Rexy to ROAR!',
    tap: [{ type: 'rot', part: 'jaw', ax: 'y', amp: 0.5, dur: 1400 }, { type: 'jump', h: 0.05, dur: 700 }],
    parts: [
      { t: 'poly', pts: [[0.34, 0.49], [0.24, 0.55], [0.15, 0.6], [0.08, 0.64], [0.16, 0.645], [0.26, 0.64], [0.35, 0.63]], d: 0.05, parent: 'body', pivot: [0.33, 0.57], fill: '#E67E22', anim: { ax: 'z', amp: 0.25, spd: 0.002 } },
      LEG([[0.47, 0.72], [0.48, 0.79]], 0.04, 0.08, 0, 'thigh', 0.1, 0.003),
      { t: 'ell', name: 'jaw', c: [0.69, 0.45], r: [0.12, 0.04], d: 0.07, parent: 'head', pivot: [0.58, 0.45], fill: '#F39C4B' },
      { t: 'ell', name: 'body', c: [0.45, 0.56], r: [0.18, 0.15], d: 0.13, fill: '#E67E22' },
      { t: 'deco', pts: E(0.5, 0.625, 0.1, 0.06), fill: '#F6C343' },
      { t: 'dots', list: [[0.36, 0.5, 0.022], [0.43, 0.46, 0.02], [0.33, 0.585, 0.018]], fill: '#B9531A' },
      { t: 'ell', name: 'thigh', c: [0.47, 0.665], r: [0.07, 0.085], d: 0.05, y: 0.08, mirror: true, parent: 'body', pivot: [0.47, 0.58], fill: '#E67E22', anim: { ax: 'y', amp: 0.25, spd: 0.003, alt: true } },
      { t: 'tube', pts: [[0.6, 0.56], [0.64, 0.6], [0.645, 0.63]], r: 0.016, y: 0.09, mirror: true, parent: 'body', pivot: [0.6, 0.56], fill: '#E67E22', anim: { ax: 'y', amp: 0.3, spd: 0.006 } },
      { t: 'ell', name: 'head', c: [0.67, 0.37], r: [0.15, 0.1], d: 0.1, parent: 'body', pivot: [0.57, 0.43], fill: '#E67E22', anim: { ax: 'y', amp: 0.06, spd: 0.002 } },
      { t: 'eye', c: [0.71, 0.33], r: 0.028, y: 0.09, mirror: true, parent: 'head' },
      { t: 'dots', list: [[0.8, 0.34, 0.007]], fill: '#7A3B0C' },
      { t: 'deco', open: true, pts: [[0.6, 0.42], [0.66, 0.432], [0.72, 0.43], [0.78, 0.415]] },
    ] },

  { key: 'hero', id: 5, name: 'Captain Lanka', emoji: '🦸', sound: 'zap', alive: 'Tap Captain Lanka to loop!', bob: 0.015, shadow: [0.62, 0.22],
    tap: [{ type: 'loop', part: 'torso', r: 0.1, dur: 1400 }, { type: 'sparkle', at: [0.5, 0.44], dur: 1400 }],
    parts: [
      { t: 'ell', c: [0.36, 0.68], r: [0.09, 0.07], d: 0.1, fill: '#DDEBFA' },
      { t: 'ell', c: [0.64, 0.68], r: [0.09, 0.07], d: 0.1, fill: '#DDEBFA' },
      { t: 'ell', c: [0.5, 0.665], r: [0.11, 0.085], d: 0.11, fill: '#DDEBFA' },
      { t: 'ell', c: [0.5, 0.745], r: [0.3, 0.065], d: 0.13, fill: '#DDEBFA' },
      { t: 'poly', pts: [[0.62, 0.37], [0.44, 0.33], [0.24, 0.26], [0.16, 0.32], [0.24, 0.4], [0.44, 0.43]], d: 0.006, parent: 'torso', pivot: [0.6, 0.37], fill: '#E5484D', anim: { ax: 'y', amp: 0.12, spd: 0.008 } },
      LEG([[0.4, 0.45], [0.28, 0.47], [0.19, 0.48]], 0.04, 0.04, 0, 'torso', 0.08, 0.005),
      { t: 'deco', pts: [[0.24, 0.452], [0.17, 0.448], [0.135, 0.47], [0.14, 0.5], [0.17, 0.512], [0.24, 0.508]], fill: '#E5484D' },
      { t: 'ell', name: 'torso', c: [0.5, 0.44], r: [0.15, 0.075], d: 0.08, fill: '#2453C9' },
      { t: 'deco', pts: [[0.4, 0.47], [0.6, 0.47], [0.6, 0.5], [0.4, 0.5]], fill: '#F6C343' },
      { t: 'deco', pts: STAR(0.53, 0.43, 0.035), fill: '#F6C343' },
      { t: 'tube', pts: [[0.6, 0.41], [0.72, 0.35], [0.81, 0.31]], r: 0.028, y: 0.05, mirror: true, parent: 'torso', pivot: [0.6, 0.41], fill: '#2453C9', anim: { ax: 'y', amp: 0.08, spd: 0.004, alt: true } },
      { t: 'ell', c: [0.835, 0.3], r: [0.034, 0.034], d: 0.032, y: 0.05, mirror: true, parent: 'torso', fill: '#C98B5B' },
      { t: 'ell', name: 'head', c: [0.7, 0.36], r: [0.075, 0.08], d: 0.07, parent: 'torso', pivot: [0.64, 0.4], fill: '#C98B5B' },
      { t: 'deco', pts: [[0.63, 0.34], [0.645, 0.29], [0.72, 0.275], [0.775, 0.315], [0.735, 0.305], [0.675, 0.315]], fill: '#2B2118' },
      { t: 'deco', pts: [[0.66, 0.34], [0.772, 0.34], [0.772, 0.375], [0.66, 0.375]], fill: '#111827' },
      { t: 'eye', c: [0.73, 0.357], r: 0.016, y: 0.065, mirror: true, parent: 'head' },
      { t: 'deco', open: true, pts: [[0.725, 0.405], [0.748, 0.414], [0.77, 0.403]] },
    ] },

  { key: 'robot', id: 6, name: 'Bot-X the Robot', emoji: '🤖', sound: 'robot', alive: 'Tap Bot-X to dance!',
    tap: [{ type: 'spin', dur: 1200 }, { type: 'jump', h: 0.04, dur: 1200 }],
    parts: [
      { t: 'tube', name: 'legL', pts: [[0.44, 0.66], [0.44, 0.78]], r: 0.042, parent: 'body', pivot: [0.44, 0.66], fill: '#9AA6B8', anim: { ax: 'y', amp: 0.1, spd: 0.005 } },
      { t: 'tube', name: 'legR', pts: [[0.56, 0.66], [0.56, 0.78]], r: 0.042, parent: 'body', pivot: [0.56, 0.66], fill: '#9AA6B8', anim: { ax: 'y', amp: 0.1, spd: 0.005, ph: Math.PI } },
      { t: 'ell', c: [0.43, 0.795], r: [0.06, 0.025], d: 0.06, parent: 'legL', fill: '#4F6DF5' },
      { t: 'ell', c: [0.57, 0.795], r: [0.06, 0.025], d: 0.06, parent: 'legR', fill: '#4F6DF5' },
      { t: 'tube', name: 'armL', pts: [[0.35, 0.47], [0.28, 0.56], [0.26, 0.63]], r: 0.034, parent: 'body', pivot: [0.35, 0.47], fill: '#9AA6B8', anim: { ax: 'y', amp: 0.45, spd: 0.004 } },
      { t: 'tube', name: 'armR', pts: [[0.65, 0.47], [0.72, 0.56], [0.74, 0.63]], r: 0.034, parent: 'body', pivot: [0.65, 0.47], fill: '#9AA6B8', anim: { ax: 'y', amp: 0.45, spd: 0.004, ph: Math.PI } },
      { t: 'ell', c: [0.255, 0.655], r: [0.032, 0.032], d: 0.032, parent: 'armL', fill: '#4F6DF5' },
      { t: 'ell', c: [0.745, 0.655], r: [0.032, 0.032], d: 0.032, parent: 'armR', fill: '#4F6DF5' },
      { t: 'tube', pts: [[0.5, 0.38], [0.5, 0.43]], r: 0.026, parent: 'body', fill: '#9AA6B8' },
      { t: 'poly', name: 'body', pts: RR(0.34, 0.43, 0.66, 0.68, 0.04), d: 0.1, pivot: [0.5, 0.68], fill: '#4F6DF5' },
      { t: 'deco', pts: RR(0.4, 0.48, 0.6, 0.58, 0.02), fill: '#00B2A9' },
      { t: 'dots', list: [[0.44, 0.63, 0.016], [0.5, 0.63, 0.016], [0.56, 0.63, 0.016]], fill: '#FFC400' },
      { t: 'poly', name: 'head', pts: RR(0.37, 0.18, 0.63, 0.38, 0.05), d: 0.09, parent: 'body', pivot: [0.5, 0.4], fill: '#4F6DF5', anim: { ax: 'y', amp: 0.06, spd: 0.004 } },
      { t: 'deco', pts: RR(0.405, 0.215, 0.595, 0.345, 0.03), fill: '#BFE6F7' },
      { t: 'ell', c: [0.362, 0.28], r: [0.018, 0.032], d: 0.03, parent: 'head', fill: '#FFC400' },
      { t: 'ell', c: [0.638, 0.28], r: [0.018, 0.032], d: 0.03, parent: 'head', fill: '#FFC400' },
      { t: 'tube', pts: [[0.5, 0.18], [0.5, 0.12]], r: 0.008, parent: 'head', fill: '#9AA6B8' },
      { t: 'ell', c: [0.5, 0.105], r: [0.025, 0.025], d: 0.025, parent: 'head', fill: '#E5484D' },
      { t: 'eye', c: [0.46, 0.27], r: 0.028, y: 0.095, front: true, parent: 'head' },
      { t: 'eye', c: [0.54, 0.27], r: 0.028, y: 0.095, front: true, parent: 'head' },
      { t: 'deco', open: true, pts: [[0.465, 0.315], [0.5, 0.33], [0.535, 0.315]] },
    ] },

  { key: 'peacock', id: 7, name: 'Mayura the Peacock', emoji: '🦚', sound: 'peacock', alive: 'Tap Mayura to open the tail!',
    tap: [{ type: 'grow', part: 'fan', from: 0.7, dur: 2200 }],
    parts: [
      { t: 'poly', name: 'fan', pts: [[0.47, 0.64], ...arc(0.47, 0.64, 0.36, 190, 350, 32)], d: 0.006, y: -0.04, parent: 'body', pivot: [0.47, 0.64], fill: '#0F9D8E', anim: { ax: 'y', amp: 0.04, spd: 0.002 } },
      ...[1, 2, 3, 4, 5, 6].map(k => ({ t: 'deco', open: true, pts: [[0.47, 0.64], arc(0.47, 0.64, 0.36, 190 + k * 160 / 7, 190 + k * 160 / 7, 1)[0]] })),
      { t: 'dots', list: [0, 1, 2, 3, 4, 5, 6].map(k => [...arc(0.47, 0.64, 0.27, 190 + (k + 0.5) * 160 / 7, 0, 1)[0], 0.034]), fill: '#1F4FB2' },
      { t: 'dots', list: [0, 1, 2, 3, 4, 5, 6].map(k => [...arc(0.47, 0.64, 0.27, 190 + (k + 0.5) * 160 / 7, 0, 1)[0], 0.015]), fill: '#F6C343' },
      { t: 'tube', pts: [[0.53, 0.68], [0.53, 0.79]], r: 0.01, parent: 'body', fill: '#FF9A2E' },
      { t: 'tube', pts: [[0.585, 0.68], [0.585, 0.79]], r: 0.01, parent: 'body', fill: '#FF9A2E' },
      { t: 'ell', name: 'body', c: [0.56, 0.64], r: [0.11, 0.08], d: 0.07, fill: '#1F6FB2' },
      { t: 'deco', pts: E(0.53, 0.645, 0.07, 0.045), fill: '#2E9E5B' },
      { t: 'tube', name: 'neck', pts: [[0.62, 0.6], [0.66, 0.49], [0.665, 0.39]], r: 0.03, parent: 'body', pivot: [0.62, 0.6], fill: '#1F6FB2', anim: { ax: 'y', amp: 0.12, spd: 0.004 } },
      { t: 'ell', name: 'head', c: [0.67, 0.35], r: [0.045, 0.042], d: 0.04, parent: 'neck', pivot: [0.665, 0.39], fill: '#1F6FB2' },
      { t: 'poly', pts: [[0.705, 0.34], [0.75, 0.355], [0.705, 0.37]], d: 0.006, parent: 'head', fill: '#FF9A2E' },
      { t: 'tube', pts: [[0.665, 0.31], [0.655, 0.255]], r: 0.004, parent: 'head', fill: '#1F6FB2' },
      { t: 'dots', list: [[0.655, 0.245, 0.012]], fill: '#F6C343' },
      { t: 'eye', c: [0.68, 0.343], r: 0.014, y: 0.035, mirror: true, parent: 'head' },
    ] },

  { key: 'rocket', id: 8, name: 'Lanka-1 Rocket', emoji: '🚀', sound: 'rocket', alive: 'Tap Lanka-1 to blast off!', shadow: [0.36, 0.22],
    tap: [{ type: 'launch', h: 0.65, dur: 2600 }, { type: 'flame', at: [0.5, 0.83], dur: 2600 }],
    parts: [
      { t: 'poly', pts: [[0.445, 0.76], [0.555, 0.76], [0.54, 0.805], [0.515, 0.79], [0.5, 0.82], [0.485, 0.79], [0.46, 0.805]], d: 0.03, parent: 'body', fill: '#FF7A00' },
      { t: 'poly', pts: [[0.41, 0.58], [0.3, 0.72], [0.3, 0.79], [0.41, 0.74]], d: 0.01, parent: 'body', fill: '#E5484D' },
      { t: 'poly', pts: [[0.59, 0.58], [0.7, 0.72], [0.7, 0.79], [0.59, 0.74]], d: 0.01, parent: 'body', fill: '#E5484D' },
      { t: 'tube', name: 'body', pts: [[0.5, 0.66], [0.5, 0.37]], r: 0.09, pivot: [0.5, 0.8], fill: '#ECEFF4', anim: { ax: 'y', amp: 0.03, spd: 0.004 } },
      { t: 'poly', pts: [[0.41, 0.37], [0.425, 0.3], [0.455, 0.23], [0.5, 0.15], [0.545, 0.23], [0.575, 0.3], [0.59, 0.37]], d: 0.07, parent: 'body', fill: '#E5484D' },
      { t: 'poly', pts: [[0.43, 0.715], [0.57, 0.715], [0.585, 0.765], [0.415, 0.765]], d: 0.06, parent: 'body', fill: '#5F6B7A' },
      { t: 'deco', pts: [[0.41, 0.58], [0.59, 0.58], [0.59, 0.62], [0.41, 0.62]], fill: '#FFC400' },
      { t: 'dots', list: [[0.5, 0.46, 0.052]], fill: '#39A0FF' },
      { t: 'dots', list: [[0.5, 0.46, 0.032]], fill: '#BFE6F7' },
    ] },

  { key: 'turtle', id: 9, name: 'Kasi the Sea Turtle', emoji: '🐢', sound: 'bloop', alive: 'Tap Kasi to hide!', bob: 0.012, shadow: [0.66, 0.3],
    tap: [{ type: 'hide', part: 'neck', dx: 0.08, dur: 1700 }],
    parts: [
      { t: 'poly', pts: [[0.3, 0.66], [0.19, 0.74], [0.24, 0.765], [0.34, 0.7]], d: 0.008, y: 0.12, mirror: true, parent: 'shell', pivot: [0.32, 0.68], fill: '#7FBF6A', anim: { ax: 'x', amp: 0.35, spd: 0.004, base: 0.2, alt: true } },
      { t: 'poly', pts: [[0.6, 0.66], [0.7, 0.72], [0.79, 0.78], [0.72, 0.795], [0.62, 0.73]], d: 0.008, y: 0.13, mirror: true, parent: 'shell', pivot: [0.61, 0.68], fill: '#7FBF6A', anim: { ax: 'x', amp: 0.35, spd: 0.004, base: 0.2, ph: Math.PI, alt: true } },
      { t: 'tube', name: 'neck', pts: [[0.68, 0.62], [0.76, 0.6]], r: 0.035, parent: 'shell', pivot: [0.67, 0.62], fill: '#7FBF6A' },
      { t: 'ell', c: [0.8, 0.58], r: [0.07, 0.06], d: 0.06, parent: 'neck', pivot: [0.76, 0.6], fill: '#7FBF6A' },
      { t: 'ell', name: 'shell', c: [0.47, 0.58], r: [0.26, 0.15], d: 0.18, fill: '#2E8B57' },
      { t: 'deco', pts: [[0.22, 0.63], [0.73, 0.63], [0.71, 0.69], [0.24, 0.69]], fill: '#F6C343' },
      { t: 'deco', pts: arc(0.47, 0.55, 0.075, 0, 360, 6), fill: '#A8D86B' },
      { t: 'deco', pts: arc(0.32, 0.575, 0.055, 0, 360, 6), fill: '#A8D86B' },
      { t: 'deco', pts: arc(0.62, 0.575, 0.055, 0, 360, 6), fill: '#A8D86B' },
      { t: 'eye', c: [0.82, 0.565], r: 0.017, y: 0.05, mirror: true, parent: 'neck' },
      { t: 'deco', open: true, pts: [[0.815, 0.61], [0.84, 0.617], [0.862, 0.605]] },
    ] },

  { key: 'leopard', id: 10, name: 'Yala the Leopard', emoji: '🐆', sound: 'growl', alive: 'Tap Yala to pounce!',
    tap: [{ type: 'pounce', h: 0.08, dx: 0.12, dur: 900 }],
    parts: [
      { t: 'tube', pts: [[0.29, 0.5], [0.19, 0.46], [0.15, 0.36], [0.2, 0.3]], r: 0.02, parent: 'body', pivot: [0.29, 0.5], fill: '#E0A43C', anim: { ax: 'z', amp: 0.3, spd: 0.0025 } },
      LEG([[0.34, 0.6], [0.34, 0.79]], 0.036, 0.05, 0, 'body', 0.3, 0.0035), LEG([[0.55, 0.6], [0.56, 0.79]], 0.036, 0.05, Math.PI, 'body', 0.3, 0.0035),
      { t: 'dots', list: [[0.325, 0.79, 0.009], [0.355, 0.79, 0.009], [0.545, 0.79, 0.009], [0.575, 0.79, 0.009]], fill: '#F5DEB3' },
      { t: 'ell', name: 'body', c: [0.44, 0.54], r: [0.17, 0.1], d: 0.09, fill: '#E0A43C' },
      { t: 'dots', list: [[0.34, 0.5, 0.022], [0.42, 0.48, 0.024], [0.5, 0.5, 0.022], [0.38, 0.575, 0.02], [0.47, 0.575, 0.022], [0.3, 0.56, 0.017]], fill: '#3B2A12' },
      { t: 'poly', pts: [[0.59, 0.36], [0.6, 0.28], [0.65, 0.33]], d: 0.008, parent: 'head', fill: '#E0A43C' },
      { t: 'poly', pts: [[0.7, 0.32], [0.75, 0.27], [0.76, 0.35]], d: 0.008, parent: 'head', fill: '#E0A43C' },
      { t: 'ell', name: 'head', c: [0.67, 0.42], r: [0.11, 0.1], d: 0.09, parent: 'body', pivot: [0.6, 0.47], fill: '#E0A43C', anim: { ax: 'y', amp: 0.05, spd: 0.003 } },
      { t: 'dots', list: [[0.61, 0.38, 0.012], [0.74, 0.37, 0.012], [0.6, 0.45, 0.01]], fill: '#3B2A12' },
      { t: 'ell', c: [0.69, 0.47], r: [0.05, 0.035], d: 0.05, parent: 'head', fill: '#F5DEB3' },
      { t: 'deco', pts: [[0.675, 0.448], [0.705, 0.448], [0.69, 0.465]], fill: '#3B2A12' },
      { t: 'eye', c: [0.64, 0.4], r: 0.021, y: 0.088, front: true, parent: 'head' },
      { t: 'eye', c: [0.72, 0.4], r: 0.021, y: 0.088, front: true, parent: 'head' },
      { t: 'deco', open: true, pts: [[0.64, 0.475], [0.6, 0.47]] }, { t: 'deco', open: true, pts: [[0.74, 0.475], [0.78, 0.47]] },
    ] },

  { key: 'tuktuk', id: 11, name: 'Tuk-Tuk Turbo', emoji: '🛺', sound: 'horn', alive: 'Tap Tuk-Tuk Turbo to honk!', shadow: [0.7, 0.32],
    tap: [{ type: 'drive', dx: 0.1, dur: 1200 }],
    parts: [
      { t: 'disc', c: [0.29, 0.735], r: 0.075, w: 0.035, y: 0.13, mirror: true, parent: 'body', fill: '#222831', anim: { ax: 'y', spin: 0.006 } },
      { t: 'disc', c: [0.77, 0.745], r: 0.065, w: 0.03, parent: 'body', fill: '#222831', anim: { ax: 'y', spin: 0.006 } },
      { t: 'tube', pts: [[0.21, 0.31], [0.21, 0.43]], r: 0.012, parent: 'body', fill: '#1E7B3C' },
      { t: 'tube', pts: [[0.66, 0.31], [0.72, 0.43]], r: 0.012, parent: 'body', fill: '#1E7B3C' },
      { t: 'poly', name: 'body', pts: [[0.17, 0.72], [0.17, 0.44], [0.27, 0.43], [0.29, 0.58], [0.6, 0.58], [0.66, 0.46], [0.74, 0.42], [0.81, 0.47], [0.85, 0.6], [0.85, 0.7], [0.8, 0.72]], d: 0.12, pivot: [0.5, 0.75], fill: '#FFC400' },
      { t: 'poly', pts: [[0.17, 0.29], [0.21, 0.23], [0.63, 0.23], [0.72, 0.29], [0.7, 0.32], [0.19, 0.32]], d: 0.14, parent: 'body', fill: '#1E7B3C' },
      { t: 'deco', pts: [[0.29, 0.58], [0.43, 0.58], [0.43, 0.5], [0.3, 0.47]], fill: '#8B5A2B' },
      { t: 'deco', pts: [[0.67, 0.455], [0.735, 0.425], [0.77, 0.45], [0.7, 0.48]], fill: '#BFE6F7' },
      { t: 'deco', pts: [[0.17, 0.63], [0.85, 0.63], [0.85, 0.66], [0.17, 0.66]], fill: '#E5484D' },
      { t: 'deco', pts: RR(0.2, 0.67, 0.29, 0.7, 0.008), fill: '#FFFFFF' },
      { t: 'dots', list: [[0.83, 0.53, 0.02], [0.29, 0.735, 0.03], [0.77, 0.745, 0.025]], fill: '#F6C343' },
    ] },
];

// ---------- 2D: the colouring sheet (mode 'outline'), a coloured example (mode 'sample'),
//            or a random example colouring (mode 'random': colours are always the student's choice)
const randomColour = () => `hsl(${Math.floor(Math.random() * 360)}, ${65 + Math.floor(Math.random() * 30)}%, ${45 + Math.floor(Math.random() * 20)}%)`;
function catmull(pts, n = 16) {
  if (pts.length < 3) return pts;
  const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    out.push([0, 1].map(j => 0.5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t * t * t)));
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function drawChar(g, S, ch, mode) {
  const line = mode === 'outline', ink = '#111', W = 0.0075, w = 0.0045;   // bold outlines, thinner BLACK pattern lines (photocopy-safe)
  g.lineJoin = 'round'; g.lineCap = 'round';
  const path = (pts, close) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * S, y * S)); if (close) g.closePath(); };
  const rnd = mode === 'random', bodyFill = rnd ? randomColour() : (ch.parts.find(p => p.name === 'body' || p.name === 'torso' || p.name === 'shell') || {}).fill || '#ddd';
  for (const p0 of ch.parts) {
    const p = rnd && p0.t !== 'eye' ? { ...p0, fill: p0.t === 'tube' && !p0.fill ? bodyFill : randomColour() } : p0;
    const fill = line ? '#fff' : p.fill || bodyFill;
    if (p.t === 'ell') { g.beginPath(); g.ellipse(p.c[0] * S, p.c[1] * S, p.r[0] * S, p.r[1] * S, 0, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = W * S; g.strokeStyle = ink; g.stroke(); }
    else if (p.t === 'poly') { path(p.pts, true); g.fillStyle = fill; g.fill(); g.lineWidth = W * S; g.strokeStyle = ink; g.stroke(); }
    else if (p.t === 'disc') { g.beginPath(); g.arc(p.c[0] * S, p.c[1] * S, p.r * S, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = W * S; g.strokeStyle = ink; g.stroke(); }
    else if (p.t === 'tube') {
      const c = catmull(p.pts);
      path(c); g.lineWidth = (2 * p.r + 2 * W) * S; g.strokeStyle = ink; g.stroke();
      path(c); g.lineWidth = 2 * p.r * S; g.strokeStyle = fill; g.stroke();
    }
    else if (p.t === 'eye') {   // cute eye: white, black pupil looking forward, white shine
      const [x, y] = [p.c[0] * S, p.c[1] * S], r = p.r * S, px = p.front ? 0 : r * 0.28;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = w * S; g.strokeStyle = ink; g.stroke();
      g.beginPath(); g.arc(x + px, y + r * 0.08, r * 0.58, 0, 7); g.fillStyle = ink; g.fill();
      g.beginPath(); g.arc(x + px + r * 0.2, y - r * 0.15, r * 0.2, 0, 7); g.fillStyle = '#fff'; g.fill();
    }
    else if (p.t === 'deco') {
      path(p.pts, !p.open);
      if (!p.open) { g.fillStyle = line ? '#fff' : p.fill; g.fill(); }
      g.lineWidth = w * S; g.strokeStyle = ink; g.stroke();
    }
    else if (p.t === 'dots') for (const [x, y, r] of p.list) { g.beginPath(); g.arc(x * S, y * S, r * S, 0, 7); g.fillStyle = line ? '#fff' : p.fill; g.fill(); g.lineWidth = w * S; g.strokeStyle = ink; g.stroke(); }
  }
}

// ---------- 3D model (needs THREE)
function buildChar3D(THREE, texture, ch) {
  const mat = new THREE.MeshLambertMaterial({ map: texture, side: THREE.DoubleSide });
  const V = (u, v, y = 0) => new THREE.Vector3(u, y, G - v);
  const setUV = geo => {
    const pos = geo.attributes.position, uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i); uv[i * 2 + 1] = 1 - (G - pos.getZ(i)); }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  };
  function geos(p, y) {
    if (p.t === 'ell') { const s = new THREE.SphereGeometry(1, 36, 24); s.rotateX(Math.PI / 2); s.scale(p.r[0], p.d, p.r[1]); s.translate(p.c[0], y, G - p.c[1]); return [s]; }
    if (p.t === 'eye') { const s = new THREE.SphereGeometry(p.r, 16, 12); s.scale(1, 0.55, 1); s.translate(p.c[0], y, G - p.c[1]); return [s]; }
    if (p.t === 'disc') { const c = new THREE.CylinderGeometry(p.r, p.r, p.w, 32); c.translate(p.c[0], y, G - p.c[1]); return [c]; }
    if (p.t === 'tube') {
      const pts = p.pts.map(([u, v]) => V(u, v, y)), out = [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, p.r, 12, false)];
      for (const e of [pts[0], pts[pts.length - 1]]) { const s = new THREE.SphereGeometry(p.r, 12, 8); s.translate(e.x, e.y, e.z); out.push(s); }
      return out;
    }
    if (p.t === 'poly') {
      const sh = new THREE.Shape(p.pts.map(([u, v]) => new THREE.Vector2(u, G - v)));
      const e = new THREE.ExtrudeGeometry(sh, { depth: 2 * p.d, bevelEnabled: false });
      e.rotateX(Math.PI / 2); e.translate(0, p.d + y, 0); return [e];
    }
    return [];
  }
  const root = new THREE.Group(), groups = {}, pivots = {}, anims = [];
  // build parents before children (the list itself is in drawing order, back to front)
  const solid = ch.parts.map((p, i) => [p, i]).filter(([p]) => ['ell', 'eye', 'disc', 'tube', 'poly'].includes(p.t)), order = [], done = new Set();
  while (order.length < solid.length) {
    const before = order.length;
    for (const [p, i] of solid) if (!done.has(i) && (!p.parent || [...done].some(j => ch.parts[j].name === p.parent))) { order.push([p, i]); done.add(i); }
    if (order.length === before) throw new Error(ch.key + ': missing parent');
  }
  order.forEach(([p, i]) => {
    for (const sd of p.mirror ? [1, -1] : [1]) {
      const y = (p.y || 0) * sd;
      const pv = p.pivot ? V(p.pivot[0], p.pivot[1], y) : p.c ? V(p.c[0], p.c[1], y) : V(p.pts[0][0], p.pts[0][1], y);
      const pk = p.parent ? (groups[p.parent + sd] ? p.parent + sd : p.parent + 1) : null;
      const grp = new THREE.Group(); grp.position.copy(pv).sub(pk ? pivots[pk] : new THREE.Vector3());
      for (const geo of geos(p, y)) { setUV(geo); geo.translate(-pv.x, -pv.y, -pv.z); grp.add(new THREE.Mesh(geo, mat)); }
      (pk ? groups[pk] : root).add(grp);
      const key = (p.name || 'p' + i) + sd; groups[key] = grp; pivots[key] = pv;
      grp.userData.base = grp.position.clone();
      if (p.anim) anims.push({ g: grp, a: p.anim, sd });
    }
  });
  return { root, groups, anims, ch };
}

// Animate one frame. tapP = progress of the tap action 0..1 (or -1). Returns particle requests.
function animateChar(m, t, tapP) {
  const { root, groups, anims, ch } = m, emit = [];
  root.position.set(0, 0, ch.bob ? ch.bob * (1 + Math.sin(t * 0.003)) : 0); root.rotation.set(0, 0, 0);
  const animated = new Set();
  for (const { g, a, sd } of anims) {
    animated.add(g);
    const neg = (a.ax === 'x' || a.ax === 'z') && sd < 0 ? -1 : 1, ph = (a.ph || 0) + (a.alt && sd < 0 ? Math.PI : 0);
    g.rotation[a.ax] = a.spin ? t * a.spin : neg * ((a.base || 0) + a.amp * Math.sin(t * a.spd + ph));
  }
  for (const act of ch.tap) if (act.type === 'grow') for (const sd of [1, -1]) { const g = groups[act.part + sd]; if (g) g.scale.setScalar(act.from); }
  for (const act of ch.tap) if (act.type === 'hide' || act.type === 'loop') for (const sd of [1, -1]) { const g = groups[act.part + sd]; if (g) { g.position.copy(g.userData.base); if (act.type === 'loop') g.rotation.y = 0; } }
  if (tapP < 0 || tapP >= 1) return emit;
  const s = Math.sin(Math.PI * tapP);
  for (const act of ch.tap) {
    const parts = act.part ? [1, -1].map(sd => [groups[act.part + sd], sd]).filter(([g]) => g) : [];
    if (act.type === 'rot') for (const [g, sd] of parts) { const neg = (act.ax !== 'y' && sd < 0) ? -1 : 1; g.rotation[act.ax] = (animated.has(g) ? g.rotation[act.ax] : 0) + neg * act.amp * s; }
    if (act.type === 'grow') for (const [g] of parts) { g.scale.setScalar(act.from + (1 - act.from) * Math.min(1, s * 1.6)); g.rotation.y += Math.sin(t * 0.03) * 0.02 * s; }
    if (act.type === 'hide') for (const [g] of parts) g.position.x = g.userData.base.x - act.dx * Math.min(1, s * 1.5);
    if (act.type === 'jump') root.position.z += act.h * Math.abs(Math.sin(Math.PI * tapP * (act.dur > 1000 ? 2 : 1)));
    if (act.type === 'spin') {                       // turn on the spot around the character's centre (u = 0.5)
      const a = 2 * Math.PI * (0.5 - 0.5 * Math.cos(Math.PI * tapP));
      root.rotation.z = a; root.position.x += 0.5 * (1 - Math.cos(a)); root.position.y -= 0.5 * Math.sin(a);
    }
    if (act.type === 'launch') root.position.z += act.h * Math.pow(s, 0.7);
    if (act.type === 'loop') {                       // fly a loop (one part, e.g. the hero, or the whole character)
      const a = 2 * Math.PI * tapP;
      if (parts.length) for (const [g] of parts) { g.rotation.y = -a; g.position.x = g.userData.base.x + act.r * Math.sin(a); g.position.z = g.userData.base.z + act.r * (1 - Math.cos(a)); }
      else {
        const cx = 0.5, cz = 0.4; root.rotation.y = -a;
        root.position.x += act.r * Math.sin(a) + cx - (cx * Math.cos(a) - cz * Math.sin(a));
        root.position.z += act.r * (1 - Math.cos(a)) + cz - (cx * Math.sin(a) + cz * Math.cos(a));
      }
    }
    if (act.type === 'drive') root.position.x += act.dx * Math.sin(2 * Math.PI * tapP);
    if (act.type === 'pounce') { root.position.z += act.h * s; root.position.x += act.dx * s; }
    if (act.type === 'fire' || act.type === 'flame' || act.type === 'sparkle') emit.push({ kind: act.type, at: act.at });
  }
  return emit;
}

// ---------- tap sounds (WebAudio, no files)
const SFX = (() => {
  let ac = null;
  const ctx = () => (ac = ac || new AudioContext());
  const noise = (c, sec) => { const b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
  const env = (c, g, t0, a, peak, rel) => { g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + rel); };
  function tone(type, freqs, dur, vol = 0.35, filt = 3000) {
    const c = ctx(), t0 = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = type; freqs.forEach(([fq, at], i) => (i ? o.frequency.linearRampToValueAtTime(fq, t0 + at) : o.frequency.setValueAtTime(fq, t0)));
    f.type = 'lowpass'; f.frequency.value = filt; env(c, g, t0, 0.04, vol, dur);
    o.connect(f).connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.1);
  }
  function hiss(dur, from, to, vol = 0.4, type = 'bandpass') {
    const c = ctx(), t0 = c.currentTime, n = noise(c, dur + 0.1), f = c.createBiquadFilter(), g = c.createGain();
    f.type = type; f.frequency.setValueAtTime(from, t0); f.frequency.exponentialRampToValueAtTime(to, t0 + dur); f.Q.value = 0.8;
    env(c, g, t0, 0.05, vol, dur); n.connect(f).connect(g).connect(c.destination); n.start(t0);
  }
  return {
    trumpet: () => tone('sawtooth', [[260, 0], [560, 0.25], [420, 1.1]], 1.2, 0.4, 1600),
    fire: () => { hiss(1.6, 400, 2500, 0.5); tone('sawtooth', [[90, 0], [60, 1.4]], 1.5, 0.2, 400); },
    roar: () => { tone('sawtooth', [[110, 0], [70, 1.2]], 1.3, 0.5, 700); hiss(1.2, 300, 200, 0.3, 'lowpass'); },
    zap: () => { tone('square', [[1400, 0], [200, 0.35]], 0.4, 0.2); setTimeout(() => tone('sine', [[1200, 0], [1800, 0.4]], 0.6, 0.2), 350); },
    robot: () => [0, 1, 2, 3, 4].forEach(i => setTimeout(() => tone('square', [[[520, 780, 390, 660, 880][i], 0]], 0.12, 0.15), i * 140)),
    peacock: () => { tone('sine', [[700, 0], [1400, 0.25], [900, 0.5]], 0.55, 0.3); setTimeout(() => tone('sine', [[700, 0], [1500, 0.25], [950, 0.5]], 0.55, 0.3), 650); },
    rocket: () => hiss(2.6, 200, 1200, 0.6, 'lowpass'),
    bloop: () => tone('sine', [[700, 0], [180, 0.3]], 0.35, 0.4),
    growl: () => { tone('sawtooth', [[80, 0], [65, 0.9]], 1, 0.45, 500); hiss(0.9, 250, 150, 0.25, 'lowpass'); },
    horn: () => [0, 1].forEach(i => setTimeout(() => tone('square', [[440, 0]], 0.18, 0.25, 2000), i * 260)),
  };
})();
