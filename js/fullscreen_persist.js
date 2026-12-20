'use strict';

// =========================================================================
// STANDALONE MOBILE FULLSCREEN PERSISTENCE (INDEPENDENT OF GAME / CHAPTERS)
// =========================================================================
(function initFullscreenPersistence() {
  let wantedFullscreen = sessionStorage.getItem('fs_persist_wanted') === '1';
  let lastExitTs = 0;
  let needsRestore = false;
  let bannerEl = null;

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function setWanted(val) {
    wantedFullscreen = !!val;
    try { sessionStorage.setItem('fs_persist_wanted', wantedFullscreen ? '1' : '0'); } catch (_) {}
  }

  function requestFS() {
    const el = document.documentElement;
    const fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!fn) return Promise.resolve(false);
    try {
      const p = fn.call(el, { navigationUI: 'hide' });
      return Promise.resolve(p).then(() => {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {});
        }
        return true;
      }).catch(() => false);
    } catch (_) {
      return Promise.resolve(false);
    }
  }

  function showRestoreBanner() {
    if (bannerEl || isFullscreen()) return;
    bannerEl = document.createElement('div');
    bannerEl.id = 'fs-restore-pill';
    bannerEl.textContent = '⛶ Tap anywhere to restore Fullscreen';
    Object.assign(bannerEl.style, {
      position: 'fixed',
      top: '10px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: '99999',
      padding: '6px 14px',
      borderRadius: '999px',
      background: 'rgba(12, 10, 28, 0.88)',
      border: '1px solid rgba(124, 247, 255, 0.65)',
      color: '#e8f7ff',
      fontFamily: '"Trebuchet MS", system-ui, sans-serif',
      fontSize: '12px',
      fontWeight: '700',
      letterSpacing: '0.3px',
      pointerEvents: 'none',
      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.45)'
    });
    document.body.appendChild(bannerEl);
  }

  function hideRestoreBanner() {
    if (bannerEl) {
      bannerEl.remove();
      bannerEl = null;
    }
  }

  function onFirstGestureRestore() {
    if (!needsRestore) return;
    needsRestore = false;
    hideRestoreBanner();
    if (wantedFullscreen && !isFullscreen()) {
      requestFS();
    }
  }

  function armRestore() {
    if (!wantedFullscreen || isFullscreen()) return;
    // Try immediately (succeeds in some PWAs/WebViews), otherwise restore on first tap
    requestFS().then((ok) => {
      if (ok || isFullscreen()) {
        needsRestore = false;
        hideRestoreBanner();
      } else {
        needsRestore = true;
        showRestoreBanner();
        window.addEventListener('pointerdown', onFirstGestureRestore, { capture: true, once: true });
        window.addEventListener('touchstart', onFirstGestureRestore, { capture: true, once: true });
        window.addEventListener('click', onFirstGestureRestore, { capture: true, once: true });
      }
    });
  }

  // Track fullscreen transitions
  function handleFsChange() {
    if (isFullscreen()) {
      setWanted(true);
      needsRestore = false;
      hideRestoreBanner();
    } else {
      lastExitTs = Date.now();
      // If we exited while hidden, it was an app switch — keep wantedFullscreen = true
      if (!document.hidden) {
        // Delay clearing wantedFullscreen so an imminent app-switch blur/hide isn't mistaken for manual exit
        setTimeout(() => {
          if (!document.hidden && !isFullscreen() && Date.now() - lastExitTs >= 900) {
            setWanted(false);
            needsRestore = false;
            hideRestoreBanner();
          }
        }, 950);
      }
    }
  }

  document.addEventListener('fullscreenchange', handleFsChange);
  document.addEventListener('webkitfullscreenchange', handleFsChange);

  // When leaving the app, preserve wantedFullscreen if we were just in fullscreen
  window.addEventListener('blur', () => {
    if (isFullscreen() || Date.now() - lastExitTs < 1200) {
      setWanted(true);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (isFullscreen() || Date.now() - lastExitTs < 1200) {
        setWanted(true);
      }
    } else {
      armRestore();
    }
  });

  window.addEventListener('focus', () => {
    if (!document.hidden) armRestore();
  });

  window.addEventListener('pageshow', () => {
    if (!document.hidden) armRestore();
  });
})();
