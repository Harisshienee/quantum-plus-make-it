// Quantum+ Make-it apps - small shared helpers
const $ = s => document.querySelector(s);

function toast(msg, ms = 2200) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.style.opacity = 1;
  clearTimeout(t._h); t._h = setTimeout(() => (t.style.opacity = 0), ms);
}

// Back camera stream (camera looks at paper / models only)
async function backCamera(video) {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false });
  video.srcObject = stream; video.playsInline = true; video.muted = true;
  await video.play();
  return stream;
}

function cameraError(e) {
  toast('Camera not available. Open the app over https (see README).', 4000);
  console.error(e);
}

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// Offline cache
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');

// "More" sheet on phones: the ⋯ button opens it, tapping outside or ✕ closes it
document.addEventListener('DOMContentLoaded', () => {
  const back = document.createElement('div'); back.className = 'sheet-backdrop'; document.body.appendChild(back);
  const close = () => { document.querySelectorAll('.dock-more.open').forEach(m => m.classList.remove('open')); back.classList.remove('open'); };
  document.querySelectorAll('.dock-more').forEach(m => {
    const t = m.querySelector('.sheet-title');
    if (t && !t.querySelector('button')) { const x = document.createElement('button'); x.textContent = '✕'; x.className = 'btn light'; x.style.minHeight = '40px'; x.onclick = close; t.appendChild(x); }
  });
  document.querySelectorAll('.more-btn').forEach(b => (b.onclick = () => { b.closest('.dock').querySelector('.dock-more').classList.add('open'); back.classList.add('open'); }));
  back.onclick = close;
});
