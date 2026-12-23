#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const ROOT = process.cwd();
const TARGET = path.join(ROOT, 'js', 'level_micro_tutorials.js');
const MARKER = '/* boss-bar-clearance-fix-v1 */';

const INJECTED_BLOCK = `
  ${MARKER}
  (function installBossBarClearance() {
    if (!document.getElementById('tut-boss-clearance-style')) {
      const st = document.createElement('style');
      st.id = 'tut-boss-clearance-style';
      st.textContent = [
        '#game-container.boss-bar-open #lvl-tut-card,',
        '#game-container.boss-bar-open #npc-tut-card,',
        '#game-container.boss-bar-open #tut-hud,',
        'body.is-touch #game-container.boss-bar-open #lvl-tut-card,',
        'body.is-touch #game-container.boss-bar-open #npc-tut-card,',
        'body.is-touch #game-container.boss-bar-open #tut-hud {',
        '  top: var(--boss-clear-top, 118px) !important;',
        '}'
      ].join('\\n');
      document.head.appendChild(st);
    }

    let hostEl = null;
    let barEl = null;

    function syncBossClearance() {
      if (!hostEl) hostEl = document.getElementById('game-container') || document.body;
      if (!barEl) barEl = document.getElementById('boss-bar');
      if (!hostEl || !barEl) return;

      const isOpen = barEl.classList.contains('visible');
      hostEl.classList.toggle('boss-bar-open', isOpen);
      if (!isOpen) return;

      const isTouch = document.body && document.body.classList.contains('is-touch');
      const rect = barEl.getBoundingClientRect();
      const layoutBottom = (barEl.offsetTop || 0) + (barEl.offsetHeight || 0);
      const rawBottom = Math.max(layoutBottom, rect.bottom || 0);
      const minClear = isTouch ? 104 : 118;
      const maxClear = Math.max(minClear, Math.floor((window.innerHeight || 400) * 0.44));
      const clearTop = Math.min(maxClear, Math.max(minClear, Math.ceil(rawBottom + 10)));

      hostEl.style.setProperty('--boss-clear-top', clearTop + 'px');
    }

    function bindObserver() {
      barEl = document.getElementById('boss-bar');
      if (!barEl) return;
      syncBossClearance();
      if (typeof MutationObserver !== 'undefined') {
        new MutationObserver(function () {
          syncBossClearance();
          requestAnimationFrame(syncBossClearance);
        }).observe(barEl, { attributes: true, attributeFilter: ['class', 'style'] });
      }
      window.addEventListener('resize', syncBossClearance);
      window.addEventListener('orientationchange', function () { setTimeout(syncBossClearance, 140); });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bindObserver);
    } else {
      bindObserver();
    }
  })();
`;

function run() {
  console.log('=== Patch: Fix Tutorial Overlap on Boss Health Bar ===');
  console.log('Mode: ' + (DRY_RUN ? 'DRY RUN' : 'APPLY'));

  if (!fs.existsSync(TARGET)) {
    console.error('ERROR: js/level_micro_tutorials.js not found. Run from your game root directory.');
    process.exit(1);
  }

  let src = fs.readFileSync(TARGET, 'utf8');
  if (src.includes(MARKER)) {
    console.log('  [skip] Boss bar clearance fix is already installed.');
    return;
  }

  // Fix lazy bossBarEl init bug in update()
  const oldLine = "const bossVis = !!(bossBarEl && bossBarEl.classList.contains('visible'));";
  const newLine = "if (!bossBarEl) bossBarEl = document.getElementById('boss-bar');\n      const bossVis = !!(bossBarEl && bossBarEl.classList.contains('visible'));";
  if (src.includes(oldLine)) {
    src = src.replace(oldLine, newLine);
  }

  // Inject MutationObserver clearance helper right before the closing })();
  const closeIdx = src.lastIndexOf('})();');
  if (closeIdx === -1) {
    console.error('ERROR: Could not locate IIFE closing in js/level_micro_tutorials.js');
    process.exit(1);
  }

  const nextSrc = src.slice(0, closeIdx) + INJECTED_BLOCK + '\n' + src.slice(closeIdx);

  if (DRY_RUN) {
    console.log('  [dry-run] Would patch js/level_micro_tutorials.js (+' + (nextSrc.length - src.length) + ' bytes)');
    return;
  }

  const bakPath = TARGET + '.bossfix.bak';
  if (!fs.existsSync(bakPath)) {
    fs.copyFileSync(TARGET, bakPath);
    console.log('  [backup] Created js/level_micro_tutorials.js.bossfix.bak');
  }
  fs.writeFileSync(TARGET, nextSrc, 'utf8');
  console.log('  [patch] Updated js/level_micro_tutorials.js');
}

run();