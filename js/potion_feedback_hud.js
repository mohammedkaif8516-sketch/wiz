'use strict';

// =========================================================================
// POTION DRINK FEEDBACK ANIMATION & SMART NON-OVERLAPPING BUFFS HUD
// 1. Moves #buffs-bar cleanly below #quest-tracker (desktop & mobile) and
//    auto-collapses 4+ buffs (3+ on mobile) behind a tappable "+N more" chip
//    so stacked combo drinks never cover the quest box or touch controls.
// 2. Plays a crisp, battery-friendly Potion Consumed animation whenever you
//    drink 1 potion OR swipe-drink multiple potions together:
//    - World-space concentric potion-colored rings, swirling upward motes,
//      and a rising mini potion-vial icon above the wizard (zero radial gradients).
//    - Subtle screen-edge elixir tint pulse (pure CSS opacity transition).
//    - Crisp "Drank Potion" / "Combo Drank N Potions" toast banner + #buffs-bar pop.
// =========================================================================

(function initPotionFeedbackAndBuffsHud() {
  function injectStyles() {
    if (document.getElementById('pot-fb-hud-styles')) return;
    const st = document.createElement('style');
    st.id = 'pot-fb-hud-styles';
    st.textContent = [
      // 1. Desktop: anchor Quest Tracker at top: 54px and place #buffs-bar cleanly BELOW it
      'body:not(.is-touch) #quest-tracker {',
      '  top: 54px !important;',
      '  left: 10px !important;',
      '}',
      'body:not(.is-touch) #buffs-bar {',
      '  top: var(--buffs-top, 54px) !important;',
      '  left: 10px !important;',
      '  max-width: min(46vw, 430px) !important;',
      '  max-height: calc(100vh - 210px);',
      '  overflow-y: auto;',
      '  scrollbar-width: none;',
      '  transition: transform 0.18s ease;',
      '}',
      'body:not(.is-touch) #buffs-bar::-webkit-scrollbar { display: none; }',

      // Mobile: cap height so stacked buffs never cover left/right movement buttons
      'body.is-touch #buffs-bar {',
      '  top: var(--buffs-top-touch, calc(78px + env(safe-area-inset-top, 0px))) !important;',
      '  max-width: min(46vw, 260px) !important;',
      '  max-height: calc(100vh - 215px);',
      '  overflow-y: auto;',
      '  scrollbar-width: none;',
      '  transition: transform 0.18s ease;',
      '}',
      'body.is-touch #buffs-bar::-webkit-scrollbar { display: none; }',

      // Expanded tray styling when user taps "+N more"
      '#buffs-bar.buffs-expanded {',
      '  pointer-events: auto !important;',
      '  padding: 5px 6px;',
      '  border-radius: 10px;',
      '  background: rgba(9, 7, 28, 0.88);',
      '  border: 1px solid rgba(124, 247, 255, 0.35);',
      '}',
      '#buffs-bar.buffs-pop { transform: scale(1.045); }',

      // Hidden overflow pills & tappable "+N more" / "Hide" toggle chip
      '.buff-pill.buff-overflow-hidden { display: none !important; }',
      '.buff-more-btn {',
      '  pointer-events: auto !important;',
      '  cursor: pointer;',
      '  border-color: rgba(255, 213, 74, 0.78) !important;',
      '  background: rgba(34, 24, 68, 0.94) !important;',
      '  color: #fff6cc !important;',
      '  font-weight: 800 !important;',
      '  touch-action: manipulation;',
      '  user-select: none;',
      '}',
      '.buff-more-btn:active { transform: scale(0.94); }',

      // 2. Screen-edge potion drink pulse (lightweight border-tint opacity fade, zero blur)
      '#pot-drink-vignette {',
      '  position: fixed;',
      '  inset: 0;',
      '  pointer-events: none;',
      '  z-index: 9700;',
      '  opacity: 0;',
      '  border: 6px solid transparent;',
      '  box-sizing: border-box;',
      '  transition: opacity 0.45s ease-out;',
      '}',
      '#pot-drink-vignette.flash {',
      '  transition: none;',
      '  opacity: 0.72;',
      '}',

      // 3. Crisp Potion Consumed Feedback Banner (above spell bar, clear of Boss bar & Lumi)
      '#pot-drink-banner {',
      '  position: fixed;',
      '  left: 50%;',
      '  bottom: 66px;',
      '  transform: translateX(-50%) translateY(10px) scale(0.95);',
      '  z-index: 9720;',
      '  pointer-events: none;',
      '  opacity: 0;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 4px;',
      '  max-width: min(90vw, 480px);',
      '  padding: 7px 14px;',
      '  border-radius: 14px;',
      '  background: rgba(11, 8, 34, 0.94);',
      '  border: 1.5px solid #ffd54a;',
      '  color: #eef7ff;',
      '  font-family: var(--font-ui);',
      '  transition: opacity 0.22s ease, transform 0.22s ease;',
      '}',
      '#pot-drink-banner.show {',
      '  opacity: 1;',
      '  transform: translateX(-50%) translateY(0) scale(1);',
      '}',
      'body.is-touch #pot-drink-banner {',
      '  bottom: calc(52px + env(safe-area-inset-bottom, 0px));',
      '  padding: 5px 11px;',
      '  border-radius: 11px;',
      '}',
      'body:not(.is-touch).boss-bar-visible #pot-drink-banner {',
      '  bottom: 126px;',
      '}',
      '.pdb-title {',
      '  font-size: 11.5px;',
      '  font-weight: 900;',
      '  letter-spacing: 0.03em;',
      '  color: #fff8dc;',
      '  white-space: nowrap;',
      '}',
      'body.is-touch .pdb-title { font-size: 10.5px; }',
      '.pdb-chips {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  justify-content: center;',
      '  gap: 4px;',
      '}',
      '.pdb-chip {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  padding: 2px 7px;',
      '  border-radius: 999px;',
      '  background: rgba(255, 255, 255, 0.08);',
      '  border: 1px solid rgba(255, 255, 255, 0.25);',
      '  font-size: 10px;',
      '  font-weight: 800;',
      '  color: #eef7ff;',
      '}',
      '.pdb-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }'
    ].join('\n');
    document.head.appendChild(st);
  }
  injectStyles();

  function ensureFeedbackDOM() {
    let vig = document.getElementById('pot-drink-vignette');
    if (!vig) {
      vig = document.createElement('div');
      vig.id = 'pot-drink-vignette';
      document.body.appendChild(vig);
    }
    let ban = document.getElementById('pot-drink-banner');
    if (!ban) {
      ban = document.createElement('div');
      ban.id = 'pot-drink-banner';
      document.body.appendChild(ban);
    }
    return { vig, ban };
  }

  function getPotionInfo(id) {
    if (window.LockInPotions && window.LockInPotions.defs && window.LockInPotions.defs[id]) {
      const d = window.LockInPotions.defs[id];
      return { id, name: d.name, color: d.color, duration: d.duration };
    }
    if (window.WingPotions && window.WingPotions.defs && window.WingPotions.defs[id]) {
      const d = window.WingPotions.defs[id];
      return { id, name: d.name, color: d.color, duration: d.duration };
    }
    if (typeof POTION_RECIPES !== 'undefined' && Array.isArray(POTION_RECIPES)) {
      const r = POTION_RECIPES.find(x => x.id === id);
      if (r) {
        const m = /(\d+)\s*s/i.exec(r.desc || '');
        return { id, name: r.name, color: r.color || '#7cf7ff', duration: m ? parseInt(m[1], 10) : 0 };
      }
    }
    return { id, name: id, color: '#7cf7ff', duration: 0 };
  }

  // -----------------------------------------------------------------------
  // 1. SMART NON-OVERLAPPING BUFFS BAR CONTROLLER
  // -----------------------------------------------------------------------
  const BuffsHud = {
    expanded: false,
    _popTimer: null,

    syncBuffsOffset() {
      const qt = document.getElementById('quest-tracker');
      const root = document.documentElement;
      if (!qt || !qt.classList.contains('visible')) {
        root.style.setProperty('--buffs-top', '54px');
        root.style.setProperty('--buffs-top-touch', 'calc(44px + env(safe-area-inset-top, 0px))');
        return;
      }
      const r = qt.getBoundingClientRect();
      const bottomPx = Math.max(54, Math.round(r.bottom + 6));
      if (document.body.classList.contains('is-touch')) {
        root.style.setProperty('--buffs-top-touch', bottomPx + 'px');
      } else {
        root.style.setProperty('--buffs-top', bottomPx + 'px');
      }
    },

    applyCollapse() {
      const bar = document.getElementById('buffs-bar');
      if (!bar) return;

      // Remove any stale toggle button before measuring pills
      bar.querySelectorAll('.buff-more-btn').forEach(el => el.remove());

      const pills = Array.from(bar.children).filter(el => el.classList && el.classList.contains('buff-pill'));
      const isTouch = document.body.classList.contains('is-touch');
      const maxVisible = isTouch ? 3 : 4;

      if (pills.length <= maxVisible) {
        this.expanded = false;
        bar.classList.remove('buffs-expanded');
        pills.forEach(p => p.classList.remove('buff-overflow-hidden'));
        return;
      }

      bar.classList.toggle('buffs-expanded', this.expanded);
      pills.forEach((p, idx) => {
        const shouldHide = !this.expanded && idx >= maxVisible;
        p.classList.toggle('buff-overflow-hidden', shouldHide);
      });

      const hiddenCount = pills.length - maxVisible;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'buff-pill buff-more-btn';
      btn.textContent = this.expanded ? 'Hide \u25b4' : ('+' + hiddenCount + ' more \u25be');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.expanded = !this.expanded;
        this.applyCollapse();
      });
      bar.appendChild(btn);
    },

    popHighlight() {
      const bar = document.getElementById('buffs-bar');
      if (!bar) return;
      bar.classList.add('buffs-pop');
      if (this._popTimer) clearTimeout(this._popTimer);
      this._popTimer = setTimeout(() => bar.classList.remove('buffs-pop'), 260);
    },

    bindQuestTrackerObserver() {
      const qt = document.getElementById('quest-tracker');
      if (!qt || qt.dataset.buffOffsetBound) return;
      qt.dataset.buffOffsetBound = '1';
      this.syncBuffsOffset();
      if (typeof MutationObserver !== 'undefined') {
        new MutationObserver(() => this.syncBuffsOffset()).observe(qt, {
          attributes: true,
          attributeFilter: ['class'],
          childList: true,
          subtree: true,
          characterData: true
        });
      }
      window.addEventListener('resize', () => this.syncBuffsOffset());
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => BuffsHud.bindQuestTrackerObserver());
  } else {
    BuffsHud.bindQuestTrackerObserver();
  }

  // -----------------------------------------------------------------------
  // 2. POTION CONSUMED ANIMATION (WORLD + SCREEN-EDGE + BANNER)
  // -----------------------------------------------------------------------
  const DrinkFeedback = {
    _inBatch: false,
    _bannerTimer: null,
    _vigTimer: null,
    // Active world-space effects: rings, swirling motes, rising vial badge
    rings: [],
    motes: [],
    vialPop: null,

    trigger(g, items) {
      if (!items || !items.length) return;
      const primary = items[0];
      const primaryCol = primary.color || '#ffd54a';
      const isCombo = items.length >= 2;
      const isLow = !!(g && g.graphicsLow);

      // A. World-space concentric rings & swirling upward motes around wizard
      const ringCount = Math.min(items.length, isLow ? 3 : 5);
      for (let i = 0; i < ringCount; i++) {
        this.rings.push({
          delay: i * 0.08,
          age: 0,
          dur: 0.68,
          color: items[i].color || primaryCol,
          maxR: 48 + i * 10
        });
      }

      const moteCount = isLow ? 6 : Math.min(14, 6 + items.length * 2);
      for (let i = 0; i < moteCount; i++) {
        this.motes.push({
          age: 0,
          dur: 0.72 + (i % 3) * 0.14,
          angle: (i / moteCount) * Math.PI * 2,
          spin: (i % 2 === 0 ? 1 : -1) * (4.2 + (i % 3)),
          rStart: 26 + (i % 3) * 7,
          rise: 54 + (i % 4) * 10,
          size: 2.2 + (i % 2) * 1.1,
          color: items[i % items.length].color || primaryCol
        });
      }

      this.vialPop = {
        age: 0,
        dur: 1.05,
        color: primaryCol,
        accent: items.length > 1 ? items[items.length - 1].color : '#ffffff',
        count: items.length
      };

      // B. Lightweight screen-edge elixir pulse (pure CSS opacity fade)
      const { vig, ban } = ensureFeedbackDOM();
      vig.style.borderColor = isCombo ? '#ffd54a' : primaryCol;
      vig.classList.add('flash');
      if (this._vigTimer) clearTimeout(this._vigTimer);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => vig.classList.remove('flash'));
      });

      // C. Crisp Consumed Potion Feedback Banner
      ban.style.borderColor = isCombo ? '#ffd54a' : primaryCol;
      const titleText = isCombo
        ? ('\ud83e\uddea Combo Drank ' + items.length + ' Potions!')
        : ('\ud83e\uddea Drank ' + primary.name + (primary.duration ? (' (' + primary.duration + 's)') : '!'));

      const chipsHtml = items.map(it => {
        const shortName = it.name.replace(/\s+(Brew|Potion|Tonic|Elixir|Draught|Vial|Nectar|Draft)$/i, '');
        const durTag = it.duration ? (' ' + it.duration + 's') : '';
        return '<span class="pdb-chip" style="border-color:' + it.color + '88;">' +
          '<span class="pdb-dot" style="background:' + it.color + ';"></span>' +
          shortName + durTag + '</span>';
      }).join('');

      ban.innerHTML = '<div class="pdb-title">' + titleText + '</div>' +
        (isCombo ? '<div class="pdb-chips">' + chipsHtml + '</div>' : '');
      ban.classList.add('show');

      if (this._bannerTimer) clearTimeout(this._bannerTimer);
      this._bannerTimer = setTimeout(() => ban.classList.remove('show'), isCombo ? 2400 : 1850);

      // D. Pop-highlight top-left #buffs-bar & refresh layout offset
      BuffsHud.syncBuffsOffset();
      BuffsHud.applyCollapse();
      BuffsHud.popHighlight();
    },

    update(dt) {
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        if (r.delay > 0) { r.delay -= dt; continue; }
        r.age += dt;
        if (r.age >= r.dur) this.rings.splice(i, 1);
      }
      for (let i = this.motes.length - 1; i >= 0; i--) {
        const m = this.motes[i];
        m.age += dt;
        if (m.age >= m.dur) this.motes.splice(i, 1);
      }
      if (this.vialPop) {
        this.vialPop.age += dt;
        if (this.vialPop.age >= this.vialPop.dur) this.vialPop = null;
      }
    },

    drawWorld(g, ctx, t) {
      if (!g || !g.player || g.mode !== 'playing') return;
      if (!this.rings.length && !this.motes.length && !this.vialPop) return;

      const p = g.player;
      const sc = typeof p.getScale === 'function' ? p.getScale() : 1;
      const cx = p.x;
      const cy = p.y - 24 * sc;

      ctx.save();

      // 1. Expanding crisp arcane rings (flat stroke, zero radial gradient)
      for (const r of this.rings) {
        if (r.delay > 0) continue;
        const u = Math.min(1, r.age / r.dur);
        const ease = 1 - Math.pow(1 - u, 3);
        const rad = 10 + ease * r.maxR * sc;
        ctx.globalAlpha = Math.max(0, (1 - u) * 0.85);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(1.2, 3.4 * (1 - u * 0.65));
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Spiraling upward absorption motes
      for (const m of this.motes) {
        const u = Math.min(1, m.age / m.dur);
        const ang = m.angle + u * m.spin;
        const rad = m.rStart * (1 - u * 0.55) * sc;
        const mx = cx + Math.cos(ang) * rad;
        const my = (p.y - 4) - u * m.rise * sc;
        ctx.globalAlpha = Math.sin(u * Math.PI) * 0.92;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(mx, my, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Cute rising mini potion bottle above wizard's head
      if (this.vialPop) {
        const v = this.vialPop;
        const u = Math.min(1, v.age / v.dur);
        const popScale = u < 0.2 ? (0.5 + (u / 0.2) * 0.65) : (1.15 - (u - 0.2) * 0.22);
        const vy = p.y - (52 * sc) - u * 26;
        const alpha = u > 0.72 ? Math.max(0, (1 - u) / 0.28) : 1;

        ctx.save();
        ctx.translate(cx, vy);
        ctx.scale(popScale, popScale);
        ctx.globalAlpha = alpha;

        // Flask bulb
        ctx.fillStyle = v.color;
        ctx.strokeStyle = '#eef8ff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 3, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Flask neck + cork
        ctx.fillStyle = '#d9ecf7';
        ctx.fillRect(-3, -8, 6, 4);
        ctx.fillStyle = '#c88c4b';
        ctx.fillRect(-2.5, -11, 5, 3);

        // Specular glint
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = alpha * 0.75;
        ctx.beginPath();
        ctx.arc(-2.5, 1, 2, 0, Math.PI * 2);
        ctx.fill();

        // Combo badge ("x3") if multiple potions linked
        if (v.count >= 2) {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#ffd54a';
          ctx.font = '900 10.5px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('x' + v.count, 10, 6);
        }
        ctx.restore();
      }

      ctx.restore();
    }
  };

  window.PotionDrinkFeedback = DrinkFeedback;
  window.BuffsHudController = BuffsHud;

  // -----------------------------------------------------------------------
  // 3. ENGINE HOOKS (UIManager, Game, PotionsOverhaul, PotionSwipeDrink)
  // -----------------------------------------------------------------------
  if (typeof UIManager !== 'undefined' && UIManager.prototype && typeof UIManager.prototype.updateBuffs === 'function') {
    const origUpdateBuffs = UIManager.prototype.updateBuffs;
    UIManager.prototype.updateBuffs = function () {
      const res = origUpdateBuffs.apply(this, arguments);
      BuffsHud.bindQuestTrackerObserver();
      BuffsHud.applyCollapse();
      return res;
    };
  }

  if (typeof Game !== 'undefined' && Game.prototype) {
    // Capture single-potion drinks (across Base, Wing, Overhaul & Lock-In)
    const origDrink = Game.prototype.drinkPotion;
    if (typeof origDrink === 'function') {
      Game.prototype.drinkPotion = function (potionId) {
        const before = (this.potions && this.potions[potionId]) || 0;
        const res = origDrink.apply(this, arguments);
        const after = (this.potions && this.potions[potionId]) || 0;
        if (after < before && !DrinkFeedback._inBatch) {
          DrinkFeedback.trigger(this, [getPotionInfo(potionId)]);
        }
        return res;
      };
    }

    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function (rawDt) {
        const dt = typeof rawDt === 'number' ? Math.min(rawDt, 0.045) : 0.016;
        DrinkFeedback.update(dt);
        return origUpdate.apply(this, arguments);
      };
    }
  }

  // Capture multi-potion Swipe-Drink combos for one unified multi-color animation
  if (window.PotionSwipeDrink && typeof window.PotionSwipeDrink.drinkLinkedPotions === 'function') {
    const origSwipeDrink = window.PotionSwipeDrink.drinkLinkedPotions;
    window.PotionSwipeDrink.drinkLinkedPotions = function (g, linked) {
      const beforeMap = {};
      if (g && g.potions && Array.isArray(linked)) {
        for (const it of linked) beforeMap[it.id] = g.potions[it.id] || 0;
      }
      DrinkFeedback._inBatch = true;
      let res;
      try {
        res = origSwipeDrink.apply(this, arguments);
      } finally {
        DrinkFeedback._inBatch = false;
      }
      const drunk = [];
      if (g && g.potions && Array.isArray(linked)) {
        for (const it of linked) {
          if ((g.potions[it.id] || 0) < (beforeMap[it.id] || 0)) {
            drunk.push(getPotionInfo(it.id));
          }
        }
      }
      if (drunk.length) {
        DrinkFeedback.trigger(g, drunk);
      }
      return res;
    };
  }

  // Draw world-space potion animation via PotionsOverhaul.drawWorld (zero game.js edits)
  if (window.PotionsOverhaul && typeof window.PotionsOverhaul.drawWorld === 'function') {
    const origPoDraw = window.PotionsOverhaul.drawWorld;
    window.PotionsOverhaul.drawWorld = function (g, ctx, t) {
      const res = origPoDraw.apply(this, arguments);
      DrinkFeedback.drawWorld(g, ctx, t);
      return res;
    };
  }
})();
