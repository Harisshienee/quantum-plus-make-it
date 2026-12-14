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
