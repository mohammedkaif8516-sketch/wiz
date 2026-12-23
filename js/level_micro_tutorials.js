'use strict';

// =========================================================================
// FIRST-TIME LEVEL MICRO-TUTORIALS (LEVELS 6-57)
// - Triggers ONCE per level on first encounter with Buff/Threat/NPC
// - Persisted in localStorage (never auto-triggers on retries/reloads)
// - One-tap Skip button on card; Replay Level Tutorial button in Pause menu
// - Queues cleanly behind #tut-hud.visible and #npc-tut-card.visible
// - Zero backdrop-filter, zero DOM thrashing in update()
// =========================================================================

(function initLevelMicroTutorials() {
  const STORAGE_KEY = 'hatchery_lvl_tut_v1';

  function loadMap() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveMap(m) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(m));
    } catch (_) {}
  }

  let cardEl = null;
  let badgeEl = null;
  let titleEl = null;
  let subEl = null;
  let skipBtnEl = null;
  let tutHudEl = null;
  let npcCardEl = null;
  let bossBarEl = null;
  let pauseReplayBtn = null;
  let liveGame = null;

  function ensureStyles() {
    if (document.getElementById('lvl-tut-style')) return;
    const st = document.createElement('style');
    st.id = 'lvl-tut-style';
    st.textContent = [
      '#lvl-tut-card {',
      '  position: absolute;',
      '  top: calc(52px + env(safe-area-inset-top, 0px));',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  width: min(86vw, 355px);',
      '  padding: 7px 10px;',
      '  z-index: 38;',
      '  display: none;',
      '  align-items: center;',
      '  gap: 8px;',
      '  background: rgba(11, 9, 34, 0.94);',
      '  border: 1.5px solid #ffd54a;',
      '  border-radius: 11px;',
      '  color: #f4f9ff;',
      '  font-family: var(--font-ui, "Trebuchet MS", sans-serif);',
      '  pointer-events: auto;',
      '}',
      '#lvl-tut-card.visible { display: flex; }',
      '#lvl-tut-card.shift-boss { top: calc(96px + env(safe-area-inset-top, 0px)); }',
      '.lvl-tut-body { flex: 1; min-width: 0; text-align: left; }',
      '.lvl-tut-top { display: flex; align-items: center; gap: 6px; }',
      '.lvl-tut-badge { font-size: 9px; font-weight: 800; padding: 1px 6px; border-radius: 999px; background: rgba(255, 213, 74, 0.2); color: #ffd54a; white-space: nowrap; }',
      '.lvl-tut-title { font-size: 11.5px; font-weight: 800; color: #ffffff; line-height: 1.2; }',
      '.lvl-tut-sub { font-size: 10px; color: #b9e8ff; margin-top: 2px; line-height: 1.22; }',
      '.lvl-tut-skip { padding: 5px 10px; min-height: 28px; border-radius: 8px; border: 1.2px solid rgba(255, 213, 74, 0.65); background: rgba(28, 22, 58, 0.95); color: #fff6cc; font-size: 10px; font-weight: 800; cursor: pointer; flex-shrink: 0; touch-action: manipulation; }',
      'body.is-touch #lvl-tut-card { top: calc(44px + env(safe-area-inset-top, 0px)); width: min(64vw, 315px); padding: 5px 8px; }',
      'body.is-touch #lvl-tut-card.shift-boss { top: calc(86px + env(safe-area-inset-top, 0px)); }',
      'body.is-touch .lvl-tut-title { font-size: 10.5px; }',
      'body.is-touch .lvl-tut-sub { font-size: 9.2px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureCard(onSkip) {
    if (cardEl) return cardEl;
    ensureStyles();
    const host = document.getElementById('game-container') || document.body;
    cardEl = document.createElement('div');
    cardEl.id = 'lvl-tut-card';
    cardEl.innerHTML = [
      '<div class="lvl-tut-body">',
      '  <div class="lvl-tut-top">',
      '    <span class="lvl-tut-badge" id="lvl-tut-badge">REALM 1/3</span>',
      '    <span class="lvl-tut-title" id="lvl-tut-title"></span>',
      '  </div>',
      '  <div class="lvl-tut-sub" id="lvl-tut-sub"></div>',
      '</div>',
      '<button type="button" class="lvl-tut-skip" id="lvl-tut-skip">Skip</button>'
    ].join('');
    host.appendChild(cardEl);
    badgeEl = cardEl.querySelector('#lvl-tut-badge');
    titleEl = cardEl.querySelector('#lvl-tut-title');
    subEl = cardEl.querySelector('#lvl-tut-sub');
    skipBtnEl = cardEl.querySelector('#lvl-tut-skip');
    tutHudEl = document.getElementById('tut-hud');
    npcCardEl = document.getElementById('npc-tut-card');
    bossBarEl = document.getElementById('boss-bar');

    skipBtnEl.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      onSkip();
    });
    return cardEl;
  }

  function ensurePauseReplayButton() {
    if (pauseReplayBtn && pauseReplayBtn.isConnected) return pauseReplayBtn;
    const refBtn = document.getElementById('btn-replay-tut');
    if (!refBtn || !refBtn.parentNode) return null;
    pauseReplayBtn = document.createElement('button');
    pauseReplayBtn.id = 'btn-replay-lvl-tut';
    pauseReplayBtn.className = 'neon-btn small gold';
    pauseReplayBtn.textContent = 'Replay Level Tutorial';
    pauseReplayBtn.hidden = true;
    refBtn.parentNode.insertBefore(pauseReplayBtn, refBtn.nextSibling);

    pauseReplayBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const g = liveGame || window.game;
      if (!g || !g.level) return;
      LevelMicroTutorials.replayCurrentLevel(g);
      const po = document.getElementById('pause-overlay');
      if (po) po.classList.remove('active');
      g.mode = 'playing';
    });
    return pauseReplayBtn;
  }

  const LevelMicroTutorials = {
    doneMap: loadMap(),
    levelId: null,
    steps: [],
    stepIdx: 0,
    active: false,
    stepTimer: 0,
    lastKey: '',

    syncPauseButton(g) {
      const btn = ensurePauseReplayButton();
      if (!btn || !g || !g.level) return;
      const num = parseInt(String(g.level.id).replace(/\D+/g, ''), 10) || 1;
      const hasSpec = !!(window.LevelIdentity && window.LevelIdentity.getSpec(g.level.id));
      btn.hidden = !(num >= 6 && hasSpec);
    },

    onLevelLoaded(g, spec) {
      liveGame = g;
      this.levelId = g && g.level ? g.level.id : null;
      this.steps = (spec && Array.isArray(spec.tutorials)) ? spec.tutorials : [];
      this.stepIdx = 0;
      this.stepTimer = 0;
      this.lastKey = '';
      this.active = !!(this.levelId && this.steps.length && !this.doneMap[this.levelId]);
      this.hideCard();
      this.syncPauseButton(g);
    },

    replayCurrentLevel(g) {
      liveGame = g;
      if (!g || !g.level) return;
      const spec = window.LevelIdentity ? window.LevelIdentity.getSpec(g.level.id) : null;
      if (!spec || !Array.isArray(spec.tutorials) || !spec.tutorials.length) return;
      delete this.doneMap[g.level.id];
      saveMap(this.doneMap);
      this.levelId = g.level.id;
      this.steps = spec.tutorials;
      this.stepIdx = 0;
      this.stepTimer = 0;
      this.lastKey = '';
      this.active = true;
    },

    skipLevel() {
      if (this.levelId) {
        this.doneMap[this.levelId] = true;
        saveMap(this.doneMap);
      }
      this.active = false;
      this.hideCard();
    },

    hideCard() {
      if (cardEl && cardEl.classList.contains('visible')) {
        cardEl.classList.remove('visible');
      }
      this.lastKey = '';
    },

    isBlockedByOtherTut(g) {
      if (!tutHudEl) tutHudEl = document.getElementById('tut-hud');
      if (!npcCardEl) npcCardEl = document.getElementById('npc-tut-card');
      if (tutHudEl && tutHudEl.classList.contains('visible')) return true;
      if (npcCardEl && npcCardEl.classList.contains('visible')) return true;
      if (g && g.level && window.LevelIdentity && window.LevelIdentity.introLevels.has(g.level.id)) {
        if (g.player && g.player.x < 920) return true;
      }
      return false;
    },

    update(g, dt, spec) {
      liveGame = g;
      if (!this.active || !this.steps.length || !g || g.mode !== 'playing') {
        this.hideCard();
        return;
      }
      if (this.isBlockedByOtherTut(g)) {
        this.hideCard();
        return;
      }

      const step = this.steps[this.stepIdx];
      if (!step) {
        this.skipLevel();
        return;
      }

      const p = g.player;
      if (!p) return;

      // Trigger proximity check: wait until player approaches step trigger X
      if (typeof step.triggerX === 'number' && p.x < step.triggerX && this.stepTimer <= 0) {
        this.hideCard();
        return;
      }

      this.stepTimer += dt;
      if (!bossBarEl) bossBarEl = document.getElementById('boss-bar');
      const bossVis = !!(bossBarEl && bossBarEl.classList.contains('visible'));
      const renderKey = this.levelId + ':' + this.stepIdx + ':' + (bossVis ? '1' : '0');
      if (this.lastKey !== renderKey) {
        const card = ensureCard(this.skipLevel.bind(this));
        this.lastKey = renderKey;
        badgeEl.textContent = (step.tag || 'REALM') + ' ' + (this.stepIdx + 1) + '/' + this.steps.length;
        titleEl.textContent = step.title || '';
        subEl.textContent = step.sub || '';
        card.style.borderColor = step.color || '#ffd54a';
        card.classList.toggle('shift-boss', bossVis);
        card.classList.add('visible');
      }

      // Auto-advance once player passes target or after readable dwell time (7s)
      const passedTarget = typeof step.x === 'number' && p.x > step.x + 220 && this.stepTimer > 2.2;
      if (passedTarget || this.stepTimer >= 7.0) {
        this.stepIdx++;
        this.stepTimer = 0;
        if (this.stepIdx >= this.steps.length) {
          this.skipLevel();
        }
      }
    },

    drawWorld(g, ctx, camX, camY, w, h, t) {
      if (!this.active || !this.steps.length || !g || g.mode !== 'playing') return;
      if (this.isBlockedByOtherTut(g)) return;
      const step = this.steps[this.stepIdx];
      if (!step || typeof step.x !== 'number' || typeof step.y !== 'number') return;
      if (typeof step.triggerX === 'number' && g.player && g.player.x < step.triggerX && this.stepTimer <= 0) return;

      const sx = step.x - camX;
      const sy = step.y - camY;
      if (sx < -40 || sx > w + 40) return;

      ctx.save();
      const col = step.color || '#ffd54a';
      const r = 22 + Math.sin(t * 5) * 3;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const bob = Math.sin(t * 6) * 3.5;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r - 4 + bob);
      ctx.lineTo(sx - 6, sy - r - 14 + bob);
      ctx.lineTo(sx + 6, sy - r - 14 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  };

  window.LevelMicroTutorials = LevelMicroTutorials;

  // Sync Pause button whenever Pause is opened
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('#btn-pause')) {
      setTimeout(function () {
        if (liveGame) LevelMicroTutorials.syncPauseButton(liveGame);
      }, 0);
    }
  });

  /* boss-bar-clearance-fix-v1 */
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
      ].join('\n');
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

})();
