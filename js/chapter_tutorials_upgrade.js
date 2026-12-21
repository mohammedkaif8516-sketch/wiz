'use strict';

// =========================================================================
// UNIFIED CHAPTER 2-10 TUTORIAL UPGRADE (CHAPTER 1 POLISH & MOBILE UX)
// =========================================================================
(function upgradeChapterTutorials() {
  const CH_TARGETS = {
    2:  { level: 'level6',  t: [{ x: 290, y: 580, lbl: 'Ember Core' },        { x: 470, y: 560, lbl: 'Thermal Geyser' },   { x: 490, y: 458, lbl: 'Magma Egg' }] },
    3:  { level: 'level9',  t: [{ x: 295, y: 582, lbl: 'Abyssal Pearl' },     { x: 460, y: 580, lbl: 'Jelly-Pad' },        { x: 495, y: 365, lbl: 'Tidal Egg' }] },
    4:  { level: 'level12', t: [{ x: 295, y: 582, lbl: 'Starmetal Ingot' },   { x: 470, y: 480, lbl: 'Gravity Well' },     { x: 505, y: 315, lbl: 'Forge Egg' }] },
    5:  { level: 'level15', t: [{ x: 300, y: 582, lbl: 'Dream Petal' },       { x: 470, y: 535, lbl: 'Dream Mirror' },     { x: 810, y: 482, lbl: 'Dream Egg' }] },
    6:  { level: 'level18', t: [{ x: 310, y: 582, lbl: 'Singularity Dust' },  { x: 565, y: 505, lbl: 'Slingshot' },        { x: 840, y: 448, lbl: 'Horizon Egg' }] },
    7:  { level: 'level21', t: [{ x: 310, y: 582, lbl: 'Boreal Shard' },      { x: 610, y: 500, lbl: 'Aurora Stream' },    { x: 900, y: 438, lbl: 'Boreal Egg' }] },
    8:  { level: 'level24', t: [{ x: 310, y: 582, lbl: 'Sunstone Shard' },    { x: 485, y: 565, lbl: 'Dune Spiral' },      { x: 525, y: 338, lbl: 'Dune Egg' }] },
    9:  { level: 'level27', t: [{ x: 310, y: 582, lbl: 'Stormglass' },        { x: 485, y: 550, lbl: 'Lightning Conduit' },{ x: 525, y: 334, lbl: 'Volt Egg' }] },
    10: { level: 'level30', t: [{ x: 310, y: 582, lbl: 'Dawn Petal' },        { x: 485, y: 545, lbl: 'Dawn Prism' },       { x: 525, y: 328, lbl: 'Dawn Egg' }] }
  };

  function hideTutorialChrome() {
    const hud = document.getElementById('tut-hud');
    const ptr = document.getElementById('tut-pointer');
    if (hud) hud.classList.remove('visible');
    if (ptr) ptr.classList.remove('visible');
    document.querySelectorAll('.tut-spotlight').forEach(el => el.classList.remove('tut-spotlight'));
  }

  function pointToElement(el) {
    document.querySelectorAll('.tut-spotlight').forEach(n => n.classList.remove('tut-spotlight'));
    const ptr = document.getElementById('tut-pointer');
    if (el && el.offsetParent !== null) {
      el.classList.add('tut-spotlight');
      if (ptr) {
        const r = el.getBoundingClientRect();
        const above = r.top > 76;
        ptr.style.left = `${Math.round(r.left + r.width / 2)}px`;
        ptr.style.top = `${Math.round(above ? r.top - 10 : r.bottom + 10)}px`;
        ptr.classList.toggle('point-up', !above);
        ptr.classList.add('visible');
      }
    } else if (ptr) {
      ptr.classList.remove('visible');
    }
  }

  // Draw Chapter-1-style pulsing world beacon + off-screen directional edge arrow
  function drawEnhancedBeacon(ctx, camX, camY, w, h, t, target) {
    if (!target) return;
    const sx = target.x - camX;
    const sy = target.y - camY;

    ctx.save();
    if (sx > 24 && sx < w - 24 && sy > 24 && sy < h - 24) {
      // On-screen pulsing beacon + bobbing down-arrow
      const pulse = 22 + Math.sin(t * 5.2) * 4;
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(sx, sy, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const bob = Math.sin(t * 6) * 4;
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 24 + bob);
      ctx.lineTo(sx - 7, sy - 35 + bob);
      ctx.lineTo(sx + 7, sy - 35 + bob);
      ctx.closePath();
      ctx.fill();

      ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#fff6cc';
      ctx.textAlign = 'center';
      ctx.fillText(target.lbl.toUpperCase(), sx, sy - 41 + bob);
    } else {
      // Off-screen directional edge indicator
      const goRight = sx >= w - 24;
      const ex = goRight ? w - 64 : 64;
      const ey = Math.max(96, Math.min(h - 110, sy));
      const dist = Math.max(1, Math.round(Math.abs(sx - w / 2) / 10));
      const bob = Math.sin(t * 6) * 4;

      ctx.fillStyle = 'rgba(10, 8, 28, 0.86)';
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(ex - 54, ey - 16, 108, 32, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff6cc';
      ctx.font = '800 10px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(goRight ? `${target.lbl} →` : `← ${target.lbl}`, ex + (goRight ? bob * 0.4 : -bob * 0.4), ey - 2);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = '700 9px "Trebuchet MS", sans-serif';
      ctx.fillText(`${dist}m`, ex, ey + 11);
    }
    ctx.restore();
  }

  const CLASSES = [
    [2,  typeof Chapter2Manager  !== 'undefined' ? Chapter2Manager  : null],
    [3,  typeof Chapter3Manager  !== 'undefined' ? Chapter3Manager  : null],
    [4,  typeof Chapter4Manager  !== 'undefined' ? Chapter4Manager  : null],
    [5,  typeof Chapter5Manager  !== 'undefined' ? Chapter5Manager  : null],
    [6,  typeof Chapter6Manager  !== 'undefined' ? Chapter6Manager  : null],
    [7,  typeof Chapter7Manager  !== 'undefined' ? Chapter7Manager  : null],
    [8,  typeof Chapter8Manager  !== 'undefined' ? Chapter8Manager  : null],
    [9,  typeof Chapter9Manager  !== 'undefined' ? Chapter9Manager  : null],
    [10, typeof Chapter10Manager !== 'undefined' ? Chapter10Manager : null]
  ];

  for (const [chNum, Cls] of CLASSES) {
    if (!Cls || !Cls.prototype) continue;
    const origUpdate = Cls.prototype.updateTutorial;

    Cls.prototype.updateTutorial = function () {
      const g = this.game;
      const cfg = CH_TARGETS[chNum];

      // Auto-hide if paused, in menu, or player left this chapter's intro level
      if (g.level && g.level.chapter === chNum) {
        if (this.tutDone || g.level.id !== cfg.level || g.mode === 'paused' || g.mode === 'title' || g.mode === 'gameover' || g.mode === 'victory') {
          if (!g.tutorial || g.tutorial.done) hideTutorialChrome();
          return;
        }
      }

      if (origUpdate) origUpdate.call(this);

      // Enhance mobile spotlighting on Hatchery steps (Steps 3 & 4)
      if (!this.tutDone && g.level && g.level.id === cfg.level) {
        const isTouch = document.body.classList.contains('is-touch');
        if (isTouch) {
          const actEl = document.getElementById('tut-hud-action');
          if (actEl) {
            actEl.innerHTML = actEl.innerHTML
              .replace(/Open Hatchery.*?[H]/i, 'Tap <span class="tut-kbd">HATCHERY</span>')
              .replace(new RegExp('Press <span class="tut-kbd">X</span>', 'i'), 'Tap <span class="tut-kbd">🐉</span>');
          }
        }
        // Step 4: if already inside My Dragons tab, spotlight the "Fly With Me" button directly
        if (this.tutStep === 4 && g.mode === 'hatchery') {
          const flyBtn = document.querySelector('[data-comp]:not(.lime)');
          if (flyBtn && flyBtn.offsetParent !== null) {
            pointToElement(flyBtn);
          }
        }
      }
    };

    Cls.prototype.drawTutorialWorld = function (ctx, camX, camY, w, h, t) {
      const g = this.game;
      const cfg = CH_TARGETS[chNum];
      if (!cfg || this.tutDone || g.level.id !== cfg.level || g.mode !== 'playing') return;
      const target = cfg.t[this.tutStep];
      if (target) drawEnhancedBeacon(ctx, camX, camY, w, h, t, target);
    };
  }

  // Show "Replay Tutorial" ONLY on the first level of every chapter (Ch.1–15)
  const CHAPTER_INTRO_LEVELS = new Set([
    'level1', 'level6', 'level9', 'level12', 'level15',
    'level18', 'level21', 'level24', 'level27', 'level30',
    'level33', 'level38', 'level43', 'level48', 'level53'
  ]);

  let activeGame = null;

  function findReplayBtn() {
    return (
      document.getElementById('btn-replay-tutorial') ||
      document.getElementById('btn-replay-tut') ||
      Array.from(document.querySelectorAll('#pause-overlay button')).find(
        b => /replay\s*tutorial/i.test(b.textContent || '')
      )
    );
  }

  const syncReplayBtn = (game) => {
    const g = game || activeGame || window.game;
    const replayBtn = findReplayBtn();
    if (!replayBtn || !g || !g.level) return;
    replayBtn.hidden = !CHAPTER_INTRO_LEVELS.has(g.level.id);
  };

  if (typeof Game !== 'undefined' && Game.prototype) {
    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function () {
        if (activeGame !== this) {
          activeGame = this;
          syncReplayBtn(this);
        }
        if (this.level && (this.level.chapter || 1) >= 2 && this.tutorial && !this.tutorial.done) {
          this.tutorial.done = true;
          if (typeof this.tutorial.hideUI === 'function') this.tutorial.hideUI();
        }
        return origUpdate.apply(this, arguments);
      };
    }

    const origTravel = Game.prototype.travelToLevel;
    if (typeof origTravel === 'function') {
      Game.prototype.travelToLevel = function () {
        activeGame = this;
        const res = origTravel.apply(this, arguments);
        syncReplayBtn(this);
        return res;
      };
    }
  }

  // Strip Chapter 1's old listener from the Replay button and attach one chapter-aware handler
  function bindCleanReplayButton() {
    const oldBtn = findReplayBtn();
    if (!oldBtn || oldBtn.dataset.cleanReplayBound) return;

    const freshBtn = oldBtn.cloneNode(true);
    freshBtn.dataset.cleanReplayBound = '1';
    oldBtn.parentNode.replaceChild(freshBtn, oldBtn);

    freshBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const g = activeGame || window.game;
      if (!g || !g.level) return;

      const ch = g.level.chapter || 1;
      const pauseOverlay = document.getElementById('pause-overlay');
      if (pauseOverlay) pauseOverlay.classList.remove('active');

      if (ch === 1) {
        if (g.tutorial && typeof g.tutorial.reset === 'function') {
          g.tutorial.reset();
        } else if (g.tutorial) {
          g.tutorial.done = false;
          g.tutorial.step = 0;
        }
        g.mode = 'playing';
        return;
      }

      // Chapters 2–15: keep Ch.1 tutorial permanently off and replay ONLY this chapter's tutorial
      if (g.tutorial) {
        g.tutorial.done = true;
        if (typeof g.tutorial.hideUI === 'function') g.tutorial.hideUI();
      }

      const mgr = g['ch' + ch];
      if (mgr && typeof mgr.resetTutorial === 'function') {
        mgr.resetTutorial();
        if (typeof mgr.updateTutorial === 'function') mgr.updateTutorial();
      }
      g.mode = 'playing';
    });
  }

  // Run once on load and also keep Pause / Skip synced
  window.addEventListener('load', () => setTimeout(bindCleanReplayButton, 150));

  document.addEventListener('click', (e) => {
    const g = activeGame || window.game;
    if (!g || !g.level) return;

    // Sync Replay button visibility & clean handler whenever Pause is opened
    if (e.target && e.target.closest && e.target.closest('#btn-pause')) {
      setTimeout(() => {
        bindCleanReplayButton();
        syncReplayBtn(g);
      }, 0);
      return;
    }

    // Make the Tutorial HUD "SKIP" button work reliably across all chapters (Ch.1–15)
    const skipBtn = e.target && e.target.closest && e.target.closest('#tut-hud button, #tut-skip, #btn-tut-skip');
    if (skipBtn) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      if (g.tutorial) {
        g.tutorial.done = true;
        if (typeof g.tutorial.hideUI === 'function') g.tutorial.hideUI();
      }

      const ch = g.level.chapter || 1;
      const mgr = ch >= 2 ? g['ch' + ch] : null;
      if (mgr) {
        if (typeof mgr.skipTutorial === 'function') mgr.skipTutorial();
        else mgr.tutDone = true;
      }

      const hud = document.getElementById('tut-hud');
      if (hud) hud.classList.remove('visible');
      const ptr = document.getElementById('tut-pointer');
      if (ptr) ptr.classList.remove('visible');
      if (typeof g.saveProgress === 'function') g.saveProgress();
    }
  }, true);

  // Sync Hatchery egg labels to show "Name (Title)" (e.g. "Somnus (Dream Dragon)")
  const syncHatcheryEggNames = () => {
    if (typeof DRAGON_TYPES === 'undefined') return;
    const overlay = document.getElementById('hatchery-overlay');
    if (!overlay || !overlay.classList.contains('active')) return;

    const defs = Object.values(DRAGON_TYPES).filter(d => d && d.name && d.title && d.name !== d.title);
    const walker = document.createTreeWalker(overlay, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const txt = node.nodeValue;
      if (!txt || txt.trim().length < 4) continue;
      for (const def of defs) {
        if (txt.includes(def.title) && !txt.includes(def.name)) {
          node.nodeValue = txt.replace(def.title, `${def.name} (${def.title})`);
          break;
        }
      }
    }
  };

  const hatchOverlay = document.getElementById('hatchery-overlay');
  if (hatchOverlay && typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncHatcheryEggNames).observe(hatchOverlay, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });
  }

})();
