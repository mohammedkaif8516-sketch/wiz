'use strict';

// =========================================================================
// ECO / FULL GLOW LIVE TOGGLE & BATTERY SAVER
// - Toggle anytime from the Pause Menu ("Glow: Eco" / "Glow: Full")
// - Persists preference in localStorage (defaults to 'eco')
// - Live switches GLOW_SETTINGS, flat vs radial orb halos, CSS blur/animations,
//   star/firefly pools, SpriteCache, and canvas DPR cap without reloading.
// =========================================================================

(function initEcoGlowToggle() {
  const PREF_KEY = 'hatchery_eco_glow_mode_v1';

  const PRESETS = {
    eco: {
      global: 0.075,
      shadowBlurScale: 0.0,
      haloRadiusScale: 0.25,
      haloAlphaScale: 0.075,
      godRayAlpha: 0.007,
      waterfallAlpha: 0.009,
      fogAlpha: 0.012,
      starAlpha: 0.22,
      moonAlpha: 0.55,
      fireflyAlpha: 0.14,
      maxParticles: 48,
      fireflyCount: 6
    },
    full: {
      global: 0.3,
      shadowBlurScale: 0.3,
      haloRadiusScale: 0.3,
      haloAlphaScale: 0.3,
      godRayAlpha: 0.028,
      waterfallAlpha: 0.036,
      fogAlpha: 0.035,
      starAlpha: 0.45,
      moonAlpha: 0.70,
      fireflyAlpha: 0.36,
      maxParticles: 150,
      fireflyCount: 18
    }
  };

  function loadIsEco() {
    try {
      const saved = localStorage.getItem(PREF_KEY);
      if (saved === 'full') return false;
      if (saved === 'eco') return true;
    } catch (_) {}
    return true; // Default to Eco battery-saving mode
  }

  function saveMode(isEco) {
    try {
      localStorage.setItem(PREF_KEY, isEco ? 'eco' : 'full');
    } catch (_) {}
  }

  // Capture original full-glow renderers before wrapping
  const origSubtleCoreGlow = typeof window.drawSubtleCoreGlow === 'function' ? window.drawSubtleCoreGlow : null;
  const origSoftGlowOrb = typeof window.drawSoftGlowOrb === 'function' ? window.drawSoftGlowOrb : null;

  function ensureEcoCSS() {
    let st = document.getElementById('eco-glow-75-css');
    if (st) return st;
    st = document.createElement('style');
    st.id = 'eco-glow-75-css';
    st.textContent = [
      '.glass-panel, .touch-btn, #npc-tut-card, #wing-buff-pill {',
      '  backdrop-filter: none !important;',
      '  -webkit-backdrop-filter: none !important;',
      '}',
      '.glass-panel {',
      '  background: linear-gradient(145deg, rgba(11, 8, 34, 0.93), rgba(20, 14, 46, 0.90)) !important;',
      '  box-shadow: 0 2px 8px rgba(4, 3, 14, 0.45) !important;',
      '}',
      '.touch-btn {',
      '  background: rgba(13, 10, 42, 0.72) !important;',
      '  box-shadow: 0 2px 6px rgba(4, 3, 14, 0.4) !important;',
      '}',
      '.soft-heading { text-shadow: none !important; }',
      '.game-title { filter: none !important; animation: none !important; }',
      '.heart-icon { filter: none !important; }',
      '.hud-coin { box-shadow: none !important; animation: none !important; }',
      '.hud-diamond { box-shadow: none !important; }',
      '.mana-fill { animation: none !important; }',
      '.mana-shimmer { display: none !important; }',
      '.neon-btn { box-shadow: 0 1px 4px rgba(4, 3, 14, 0.35) !important; }',
      '.neon-btn.has-badge::after { box-shadow: none !important; }',
      '.tut-lumi-orb, .npc-tut-orb { animation: none !important; box-shadow: 0 0 3px rgba(124, 247, 255, 0.25) !important; }',
      '#tut-pointer { filter: none !important; text-shadow: 0 1px 3px #070516 !important; }',
      '.tut-ptr-ripple { display: none !important; }',
      '.tut-spotlight { animation: none !important; box-shadow: 0 0 0 2px rgba(255, 213, 74, 0.55) !important; }',
      '.dragon-strike-btn { box-shadow: 0 0 4px rgba(255, 107, 53, 0.2) !important; }',
      '.touch-btn.is-ready { box-shadow: 0 0 4px rgba(255, 213, 74, 0.25) !important; }'
    ].join('\n');
    document.head.appendChild(st);
    return st;
  }

  function makeStar() {
    return {
      x: Math.random(),
      y: Math.random() * 0.60,
      r: 0.7 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 1.4
    };
  }

  function makeFirefly() {
    return {
      x: Math.random() * 3000,
      y: 120 + Math.random() * 500,
      depth: 0.45 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2
    };
  }

  const EcoGlow = {
    isEco: loadIsEco(),
    game: null,

    applySettings(fromUserClick) {
      const preset = this.isEco ? PRESETS.eco : PRESETS.full;

      // 1. Update GLOW_SETTINGS
      if (typeof GLOW_SETTINGS !== 'undefined' && GLOW_SETTINGS) {
        Object.assign(GLOW_SETTINGS, preset);
      }

      // 2. Toggle battery-saving CSS overrides
      const st = ensureEcoCSS();
      if (st) st.disabled = !this.isEco;

      // 3. Apply live changes to the running Game instance
      const g = this.game;
      if (g) {
        if (Array.isArray(g.stars)) {
          const targetStars = this.isEco ? 24 : 50;
          if (g.stars.length > targetStars) g.stars.length = targetStars;
          while (g.stars.length < targetStars) g.stars.push(makeStar());
        }
        if (Array.isArray(g.fireflies)) {
          const targetFf = this.isEco ? 6 : 18;
          if (g.fireflies.length > targetFf) g.fireflies.length = targetFf;
          while (g.fireflies.length < targetFf) g.fireflies.push(makeFirefly());
        }
        if (typeof g.resize === 'function') g.resize();
        if (typeof SpriteCache !== 'undefined' && typeof SpriteCache.build === 'function') {
          SpriteCache.build(!!g.graphicsLow);
        }
        if (fromUserClick && g.audio && typeof g.audio.playPickup === 'function') {
          g.audio.playPickup(false);
        }
      }

      // 4. Sync Pause menu button & status note
      this.syncButtonUI(fromUserClick);
    },

    syncButtonUI(updateNote) {
      const btn = document.getElementById('btn-eco-glow');
      if (btn) {
        btn.textContent = this.isEco ? 'Glow: Eco' : 'Glow: Full';
        btn.classList.toggle('lime', this.isEco);
        btn.classList.toggle('gold', !this.isEco);
        btn.title = this.isEco
          ? 'Eco Mode: -75% glow & battery saver active (tap for Full Glow)'
          : 'Full Glow Mode active (tap for Eco Battery Saver)';
      }
      if (updateNote) {
        const note = document.getElementById('perf-status-note');
        if (note) {
          note.textContent = this.isEco
            ? 'Eco Glow active (-75% glow, no blur filters, battery saver ON).'
            : 'Full Glow active (original halos, full resolution & visual flair).';
        }
      }
    },

    setMode(mode, fromUserClick) {
      this.isEco = (mode === 'eco');
      saveMode(this.isEco);
      this.applySettings(!!fromUserClick);
    },

    toggle() {
      this.setMode(this.isEco ? 'full' : 'eco', true);
    },

    wirePauseButton() {
      let btn = document.getElementById('btn-eco-glow');
      if (!btn) {
        const gfxBtn = document.getElementById('btn-graphics');
        if (gfxBtn && gfxBtn.parentNode) {
          btn = document.createElement('button');
          btn.id = 'btn-eco-glow';
          btn.className = 'neon-btn small lime';
          btn.textContent = this.isEco ? 'Glow: Eco' : 'Glow: Full';
          gfxBtn.insertAdjacentElement('afterend', btn);
        }
      }
      if (btn && !btn.dataset.ecoBound) {
        btn.dataset.ecoBound = '1';
        btn.addEventListener('click', () => this.toggle());
      }
      this.syncButtonUI(false);
    }
  };

  window.EcoGlow = EcoGlow;

  // Dynamic wrappers for drawSubtleCoreGlow & drawSoftGlowOrb
  if (origSubtleCoreGlow) {
    window.drawSubtleCoreGlow = function toggledSubtleCoreGlow(ctx, x, y, radius, color, time, phase, intensity) {
      if (!EcoGlow.isEco) {
        return origSubtleCoreGlow.apply(this, arguments);
      }
      const r = Math.max(4, (radius || 16) * 0.62);
      const mult = typeof intensity === 'number' ? intensity : 1.0;
      const alpha = Math.min(0.14, 0.055 * mult);
      ctx.save();
      ctx.fillStyle = color || '#4ab8c4';
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
  }

  if (origSoftGlowOrb) {
    window.drawSoftGlowOrb = function toggledSoftGlowOrb(ctx, x, y, radius, color, time, phase, bright) {
      if (!EcoGlow.isEco) {
        return origSoftGlowOrb.apply(this, arguments);
      }
      const r = Math.max(2.5, radius || 6);
      ctx.save();
      ctx.fillStyle = color || '#4ab8c4';
      ctx.globalAlpha = bright ? 0.18 : 0.12;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
  }

  // Hook Game.prototype.resize & Game.prototype.start
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origResize = Game.prototype.resize;
    if (typeof origResize === 'function') {
      Game.prototype.resize = function () {
        EcoGlow.game = this;
        origResize.apply(this, arguments);
        if (EcoGlow.isEco) {
          const isTouch = document.body && document.body.classList.contains('is-touch');
          const cap = isTouch ? 1.25 : 1.5;
          if (this.dpr > cap && this.canvas) {
            this.dpr = cap;
            this.canvas.width = Math.round(this.viewW * this.dpr);
            this.canvas.height = Math.round(this.viewH * this.dpr);
          }
        }
      };
    }

    const origStart = Game.prototype.start;
    if (typeof origStart === 'function') {
      Game.prototype.start = function () {
        EcoGlow.game = this;
        EcoGlow.wirePauseButton();
        const res = origStart.apply(this, arguments);
        EcoGlow.applySettings(false);
        return res;
      };
    }
  }

  // Apply saved mode immediately on script load & wire Pause button when DOM is ready
  EcoGlow.applySettings(false);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => EcoGlow.wirePauseButton());
  } else {
    EcoGlow.wirePauseButton();
  }
})();
