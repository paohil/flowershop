// Registers the service worker and powers the "Get the app" button.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

(() => {
  const btn = document.getElementById('install-btn');
  const sheet = document.getElementById('install-sheet');
  if (!btn) return;

  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return; // already installed

  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null;

  // Chrome, Edge, Samsung Internet, Android
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    btn.hidden = false;
  });
  window.addEventListener('appinstalled', () => { btn.hidden = true; });

  // iPhone/iPad can't prompt, so show instructions instead
  if (isIOS) btn.hidden = false;

  btn.addEventListener('click', async () => {
    if (deferred) {
      deferred.prompt();
      await deferred.userChoice;
      deferred = null;
      btn.hidden = true;
    } else {
      sheet.hidden = false;
    }
  });
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('[data-close]')) sheet.hidden = true;
  });
})();
