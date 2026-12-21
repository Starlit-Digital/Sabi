const audio = new Audio();
let active = null;
const status = document.querySelector('.status');
function clearActive() {
  if (active) active.setAttribute('aria-pressed', 'false');
  active = null;
}
document.querySelectorAll('[data-audio]').forEach(button => {
  button.addEventListener('click', () => {
    audio.pause();
    clearActive();
    status.textContent = '';
    active = button;
    active.setAttribute('aria-pressed', 'true');
    audio.src = button.dataset.audio;
    audio.play().catch(error => {
      if (active !== button || error.name === 'AbortError') return;
      clearActive();
      status.textContent = 'Audio could not play. Tap to try again.';
    });
  });
});
audio.addEventListener('ended', clearActive);
audio.addEventListener('error', () => {
  clearActive();
  status.textContent = 'Audio could not play. Tap to try again.';
});

// Installation can finish even when the visitor has not played any questions.
const offlineStatus = document.querySelector('#offline-status');
function showOfflineStatus(message) {
  offlineStatus.hidden = false;
  offlineStatus.textContent = message;
}
async function checkOfflineReady() {
  const worker = navigator.serviceWorker.controller;
  if (!worker) return;
  const channel = new MessageChannel();
  channel.port1.onmessage = event => {
    showOfflineStatus(event.data ? 'Ready to use offline.' : 'Offline download incomplete. Reconnect and reload.');
    channel.port1.close();
  };
  worker.postMessage('offline-status', [channel.port2]);
}
if ('serviceWorker' in navigator) {
  showOfflineStatus('Preparing offline access…');
  navigator.serviceWorker.addEventListener('controllerchange', checkOfflineReady);
  checkOfflineReady();
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
    .then(() => navigator.serviceWorker.ready)
    .then(checkOfflineReady)
    .catch(() => {
      if (navigator.serviceWorker.controller) checkOfflineReady();
      else showOfflineStatus('Offline download unavailable. Reconnect and reload.');
    });
}
