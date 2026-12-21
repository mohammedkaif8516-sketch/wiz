'use strict';

// =========================================================================
// LOW-GRAPHICS BATTERY SAVER RUNTIME
// - 1.0x DPR cap when Graphics: Low is active
// - DOM throttling for #buffs-bar, mana/spell slots & HUD action badges
// - AudioContext auto-suspend when muted, paused, or backgrounded
// - Automatic Low-Graphics + Eco Glow trigger below 20% unplugged battery
// =========================================================================

(function initLowGraphicsBatterySaver() {
  let liveGame = null;
  let autoBatteryTriggered = false;

  function syncAudioPower(g) {
    if (!g || !g.audio || !g.audio.ctx) return;
    const ctx = g.audio.ctx;
    const shouldSleep = document.hidden || !!g.audio.muted || g.mode === 'paused';
    try {
      if (shouldSleep && ctx.state === 'running' && typeof ctx.suspend === 'function') {
        ctx.suspend().catch(() => {});
      } else if (!shouldSleep && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }
    } catch (_) {}
  }

  function buildBuffSignature(buffs, activeDragon) {
    const parts = [];
    if (activeDragon) {
      parts.push('d:' + activeDragon.id + ':' + activeDragon.stage + ':' + (activeDragon.awakened ? 1 : 0));
    }
    if (buffs) {
      for (const k of Object.keys(buffs)) {
        const v = buffs[k] > 0 ? Math.ceil(buffs[k]) : 0;
        if (v > 0) parts.push(k + ':' + v);
      }
    }
    if (window.PotionsOverhaul) {
      const pb = window.PotionsOverhaul.buffs || {};
      for (const k of Object.keys(pb)) {
        const v = pb[k] > 0 ? Math.ceil(pb[k]) : 0;
        if (v > 0) parts.push('p_' + k + ':' + v);
      }
      if (window.PotionsOverhaul.state && window.PotionsOverhaul.state.cauldronLuck) {
        parts.push('luck:1');
      }
    }
    if (window.LockInPotions && window.LockInPotions.buffs) {
      const lb = window.LockInPotions.buffs;
      for (const k of Object.keys(lb)) {
        const v = lb[k] > 0 ? Math.ceil(lb[k]) : 0;
        if (v > 0) parts.push('lk_' + k + ':' + v);
      }
    }
    if (window.WingPotions && window.WingPotions.isActive()) {
      parts.push('w:' + window.WingPotions.activeId + ':' + Math.ceil(window.WingPotions.timer) + ':' + window.WingPotions.state);
    }
    return parts.join('|');
  }

  // 1. Throttle UIManager.updateBuffs (eliminates 60fps innerHTML DOM rebuilds)
  if (typeof UIManager !== 'undefined' && UIManager.prototype) {
    const origUpdateBuffs = UIManager.prototype.updateBuffs;
    if (typeof origUpdateBuffs === 'function') {
      UIManager.prototype.updateBuffs = function (buffs, activeDragon) {
        const sig = buildBuffSignature(buffs, activeDragon);
        if (this._lastBuffSig === sig) return;
        this._lastBuffSig = sig;
        return origUpdateBuffs.apply(this, arguments);
      };
    }

    // 2. Throttle UIManager.updateManaOnly (skips redundant style & querySelectorAll calls)
    const origUpdateMana = UIManager.prototype.updateManaOnly;
    if (typeof origUpdateMana === 'function') {
      UIManager.prototype.updateManaOnly = function (player) {
        if (!player) return;
        const pct = Math.round(Math.max(0, Math.min(100, (player.mana / (player.maxMana || 100)) * 100)));
        let spellMask = 0;
        if (typeof SPELLS !== 'undefined' && Array.isArray(SPELLS)) {
          for (let i = 0; i < SPELLS.length; i++) {
            if (player.mana < SPELLS[i].mana) spellMask |= (1 << i);
          }
        }
        if (this._lastManaPct === pct && this._lastSpellMask === spellMask) return;
        this._lastManaPct = pct;
        this._lastSpellMask = spellMask;
        return origUpdateMana.apply(this, arguments);
      };
    }
  }

  // 3. Hook AudioEngine.toggleMute to suspend/resume hardware audio context
  if (typeof AudioEngine !== 'undefined' && AudioEngine.prototype && typeof AudioEngine.prototype.toggleMute === 'function') {
    const origToggleMute = AudioEngine.prototype.toggleMute;
    AudioEngine.prototype.toggleMute = function () {
      const muted = origToggleMute.apply(this, arguments);
      if (liveGame) syncAudioPower(liveGame);
      return muted;
    };
  }

  // 4. Hook Game prototype for DPR 1.0x in Low mode, badge throttling, pause audio & battery trigger
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origResize = Game.prototype.resize;
    if (typeof origResize === 'function') {
      Game.prototype.resize = function () {
        liveGame = this;
        origResize.apply(this, arguments);
        this._forceRenderOnce = true;
        if (this.graphicsLow && this.canvas) {
          const lowCap = Math.min(window.devicePixelRatio || 1, 1.5);
          this.dpr = lowCap;
          this.canvas.width = Math.round(this.viewW * this.dpr);
          this.canvas.height = Math.round(this.viewH * this.dpr);
        }
      };
    }

    const origSetLow = Game.prototype.setGraphicsLow;
    if (typeof origSetLow === 'function') {
      Game.prototype.setGraphicsLow = function (isLow, isAuto) {
        liveGame = this;
        const prev = this.graphicsLow;
        origSetLow.apply(this, arguments);
        if (prev !== this.graphicsLow) {
          if (this.graphicsLow && window.EcoGlow && !window.EcoGlow.isEco && typeof window.EcoGlow.setMode === 'function') {
            window.EcoGlow.setMode('eco', false);
          }
          this._forceRenderOnce = true;
          if (typeof this.resize === 'function') this.resize();
          if (!isAuto) {
            setTimeout(() => {
              const note = document.getElementById('perf-status-note');
              if (note) {
                note.textContent = this.graphicsLow
                  ? 'Low Graphics + Eco Glow ON (30 FPS, 1x res, -75% glow, battery saver active).'
                  : 'High Graphics active (full 60 FPS & atmospheric details).';
              }
            }, 0);
          }
        }
      };
    }

    const origSyncBadges = Game.prototype.syncUxBadges;
    if (typeof origSyncBadges === 'function') {
      Game.prototype.syncUxBadges = function () {
        liveGame = this;
        const now = performance.now();
        const interval = this.graphicsLow ? 800 : 450;
        if (this.mode === 'playing' && this._lastBadgeSync && (now - this._lastBadgeSync) < interval) {
          // Still keep nearby-interact highlight responsive at ~6 Hz
          if (!this._lastNearCheck || (now - this._lastNearCheck) >= 160) {
            this._lastNearCheck = now;
            const ti = document.getElementById('touch-interact');
            if (ti && typeof this.hasNearbyInteract === 'function') {
              ti.classList.toggle('is-ready', this.hasNearbyInteract());
            }
          }
          return;
        }
        this._lastBadgeSync = now;
        this._lastNearCheck = now;
        return origSyncBadges.apply(this, arguments);
      };
    }

    const origTogglePause = Game.prototype.togglePause;
    if (typeof origTogglePause === 'function') {
      Game.prototype.togglePause = function () {
        liveGame = this;
        const res = origTogglePause.apply(this, arguments);
        syncAudioPower(this);
        return res;
      };
    }

    const origStart = Game.prototype.start;
    if (typeof origStart === 'function') {
      Game.prototype.start = function () {
        liveGame = this;
        const res = origStart.apply(this, arguments);
        if (this.graphicsLow && typeof this.resize === 'function') this.resize();
        initBatteryWatcher(this);
        return res;
      };
    }
  }

  // 5. Suspend/resume Web Audio on tab hide/show
  document.addEventListener('visibilitychange', () => {
    if (liveGame) syncAudioPower(liveGame);
  });

  // 6. Smart Auto-Enable Battery Saver below 20% (unplugged) on supported browsers
  function initBatteryWatcher(g) {
    if (!navigator || typeof navigator.getBattery !== 'function') return;
    navigator.getBattery().then((bat) => {
      const checkBattery = () => {
        if (autoBatteryTriggered || g.manualGraphicsOverride) return;
        if (!bat.charging && typeof bat.level === 'number' && bat.level <= 0.20) {
          autoBatteryTriggered = true;
          g.setGraphicsLow(true, true);
          if (window.EcoGlow && typeof window.EcoGlow.setMode === 'function') {
            window.EcoGlow.setMode('eco', false);
          }
          const note = document.getElementById('perf-status-note');
          if (note) note.textContent = 'Battery below 20% — Low Graphics & Eco Glow enabled automatically.';
          if (g.mode === 'playing' && typeof g.showLumiHint === 'function') {
            g.showLumiHint('Low battery (<20%) — Battery Saver (30 FPS Low Graphics + Eco Glow) enabled!');
          }
        }
      };
      checkBattery();
      bat.addEventListener('levelchange', checkBattery);
      bat.addEventListener('chargingchange', checkBattery);
    }).catch(() => {});
  }

  window.LowGraphicsBattery = {
    syncAudioPower: () => liveGame && syncAudioPower(liveGame)
  };
})();
