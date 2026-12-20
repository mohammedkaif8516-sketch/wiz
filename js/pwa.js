'use strict';

// =========================================================================
// FULLSCREEN + PWA (install prompt, service worker)
// =========================================================================
(() => {
  const root = document.documentElement;
  const reqFs = root.requestFullscreen || root.webkitRequestFullscreen || root.msRequestFullscreen;
  const exitFs = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
  const fsActive = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

  // Already running as an installed app in true fullscreen? Then no button needed.
  const appIsFullscreen = () =>
    window.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  const appIsInstalled = () =>
    appIsFullscreen() ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  const fsButtons = document.querySelectorAll('.js-fs');
  const installButtons = document.querySelectorAll('.js-install');
  const iosHint = document.getElementById('ios-install-hint');

  // ---------------- Fullscreen ----------------
  function refreshFsButtons() {
    const supported = !!reqFs && !appIsFullscreen();
    fsButtons.forEach((btn) => {
      btn.hidden = !supported;
      btn.textContent = fsActive() ? 'Exit Fullscreen' : 'Fullscreen';
    });
  }

  async function toggleFullscreen() {
    try {
      if (!fsActive()) {
        await Promise.resolve(reqFs.call(root, { navigationUI: 'hide' }));
        // Android / mobile: lock to landscape while fullscreen (ignored where unsupported)
        if (window.matchMedia('(pointer: coarse)').matches && screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {});
        }
      } else {
        if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
        await Promise.resolve(exitFs.call(document));
      }
    } catch (_) { /* user denied or unsupported */ }
  }

  fsButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleFullscreen();
      btn.blur();
    });
  });

  function onFsChange() {
    refreshFsButtons();
    // Let the game re-measure its canvas after the viewport changes
    setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
    setTimeout(() => window.dispatchEvent(new Event('resize')), 450);
  }
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
  refreshFsButtons();

  // ---------------- Install (Android / desktop Chrome & Edge) ----------------
  let deferredPrompt = null;
  const showInstall = (show) => installButtons.forEach((b) => { b.hidden = !show; });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (!appIsInstalled()) showInstall(true);
  });

  installButtons.forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      btn.blur();
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (_) {}
      deferredPrompt = null;
      showInstall(false);
    });
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    showInstall(false);
  });

  // ---------------- iPhone / iPad hint (no install prompt API there) ----------------
  if (iosHint && isIOS && !appIsInstalled()) iosHint.hidden = false;

  // ---------------- Service worker (offline + installable) ----------------
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
})();