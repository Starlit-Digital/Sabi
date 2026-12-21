const audio = new Audio();
let active = null;
const status = document.querySelector('.status');
let statusTimer;

function showStatus(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  status.hidden = !message;
  if (message) statusTimer = setTimeout(() => { status.hidden = true; }, 6500);
}

function clearActive() {
  if (active) active.setAttribute('aria-pressed', 'false');
  active = null;
}
document.querySelectorAll('[data-audio]').forEach(button => {
  button.addEventListener('click', () => {
    audio.pause();
    clearActive();
    showStatus('');
    active = button;
    active.setAttribute('aria-pressed', 'true');
    audio.src = button.dataset.audio;
    audio.play().catch(error => {
      if (active !== button || error.name === 'AbortError') return;
      clearActive();
      showStatus('Audio could not play. Tap to try again.');
    });
  });
});
audio.addEventListener('ended', clearActive);
audio.addEventListener('error', () => {
  clearActive();
  showStatus('Audio could not play. Tap to try again.');
});

// Display download progress briefly, without taking space from the grid.
const offlineStatus = document.querySelector('#offline-status');
let offlineTimer;
const wasControlled = 'serviceWorker' in navigator && !!navigator.serviceWorker.controller;
function showOfflineStatus(message, autoHide = false) {
  clearTimeout(offlineTimer);
  offlineStatus.hidden = false;
  offlineStatus.textContent = message;
  if (autoHide) offlineTimer = setTimeout(() => { offlineStatus.hidden = true; }, 3500);
}
async function checkOfflineReady() {
  const worker = navigator.serviceWorker.controller;
  if (!worker) return;
  const channel = new MessageChannel();
  channel.port1.onmessage = event => {
    if (event.data) {
      if (wasControlled) offlineStatus.hidden = true;
      else showOfflineStatus('Ready to use offline · Synthetic Tagalog speech', true);
    } else {
      showOfflineStatus('Offline download incomplete. Reconnect and reload.');
    }
    channel.port1.close();
  };
  worker.postMessage('offline-status', [channel.port2]);
}
if ('serviceWorker' in navigator) {
  if (!wasControlled) showOfflineStatus('Preparing offline access…');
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

// The browser controls whether a native installation prompt is available.
const install = document.querySelector('#install-app');
let installPrompt;
const standalone = matchMedia('(display-mode: standalone)');
function isInstalled() {
  return standalone.matches || navigator.standalone === true;
}
function syncInstallButton() {
  install.hidden = isInstalled();
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  syncInstallButton();
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  install.hidden = true;
});
standalone.addEventListener('change', syncInstallButton);
const appleBrowser = /Apple/i.test(navigator.vendor);
if (!isInstalled() && appleBrowser) syncInstallButton();
install.addEventListener('click', async () => {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
    install.hidden = true;
  } else if (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    showStatus('In Safari, tap Share, then Add to Home Screen.');
  } else {
    showStatus('In Safari, choose File, then Add to Dock.');
  }
});
