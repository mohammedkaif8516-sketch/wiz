'use strict';

// =========================================================================
// ECO GLOW & BATTERY SAVER (-75% GLOW / SHINE, PRESERVES CHAPTER ESSENCE)
// - Cuts global core glows & soft orb halos by 75% (zero shadowBlur stalls)
// - Replaces expensive CSS backdrop-filter blurs & continuous DOM repaints
// - Caps mobile canvas DPR to 1.25 (cuts pixel fill-rate by ~60%)
// - Throttles ambient glow trails while keeping silhouettes & colors crisp
// =========================================================================

(function initEcoGlow75() {
  // 1. Scale GLOW_SETTINGS down by 75% (keep 25% subtle storybook essence)
  if (typeof GLOW_SETTINGS !== 'undefined' && GLOW_SETTINGS) {
    GLOW_SETTINGS.global = 0.075;
    GLOW_SETTINGS.shadowBlurScale = 0.0;
    GLOW_SETTINGS.haloRadiusScale = 0.25;
    GLOW_SETTINGS.haloAlphaScale = 0.075;
    GLOW_SETTINGS.godRayAlpha = 0.007;
    GLOW_SETTINGS.waterfallAlpha = 0.009;
    GLOW_SETTINGS.fogAlpha = 0.012;
    GLOW_SETTINGS.starAlpha = 0.22;
    GLOW_SETTINGS.moonAlpha = 0.55;
    GLOW_SETTINGS.fireflyAlpha = 0.14;
    GLOW_SETTINGS.maxParticles = 48;
    GLOW_SETTINGS.fireflyCount = 6;
  }

  // 2. Replace heavy radial-gradient glows with ultra-light 25%-strength halos
  //    (zero createRadialGradient per frame, zero shadowBlur!)
  if (typeof window.drawSubtleCoreGlow === 'function') {
    window.drawSubtleCoreGlow = function ecoSubtleCoreGlow(ctx, x, y, radius, color, time, phase, intensity) {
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

  if (typeof window.drawSoftGlowOrb === 'function') {
    window.drawSoftGlowOrb = function ecoSoftGlowOrb(ctx, x, y, radius, color, time, phase, bright) {
      const r = Math.max(2.5, radius || 6);
      ctx.save();
      // Subtle 25% outer aura (flat circle, zero radial gradient)
      ctx.fillStyle = color || '#4ab8c4';
      ctx.globalAlpha = bright ? 0.18 : 0.12;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.65, 0, Math.PI * 2);
      ctx.fill();
      // Crisp colored orb body
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      // Tiny bright center dot so spells & shots stay super readable
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
  }

  // 3. Inject Battery-Saving CSS Overrides
  //    Removes GPU-heavy backdrop-filter blurs, glowing shadows & idle 60fps DOM animations
  function injectEcoCSS() {
    if (document.getElementById('eco-glow-75-css')) return;
    const st = document.createElement('style');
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
  }
  injectEcoCSS();

  // 4. Cap DPR for big battery savings & trim ambient particle pools on Game
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origResize = Game.prototype.resize;
    if (typeof origResize === 'function') {
      Game.prototype.resize = function () {
        origResize.apply(this, arguments);
        const isTouch = document.body && document.body.classList.contains('is-touch');
        const cap = isTouch ? 1.25 : 1.5;
        if (this.dpr > cap && this.canvas) {
          this.dpr = cap;
          this.canvas.width = Math.round(this.viewW * this.dpr);
          this.canvas.height = Math.round(this.viewH * this.dpr);
        }
      };
    }

    const origStart = Game.prototype.start;
    if (typeof origStart === 'function') {
      Game.prototype.start = function () {
        if (Array.isArray(this.stars) && this.stars.length > 24) this.stars.length = 24;
        if (Array.isArray(this.fireflies) && this.fireflies.length > 6) this.fireflies.length = 6;
        return origStart.apply(this, arguments);
      };
    }
  }
})();
