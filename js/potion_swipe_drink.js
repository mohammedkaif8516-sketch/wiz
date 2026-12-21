'use strict';

// =========================================================================
// POTION SWIPE-LINK COMBO DRINK
// - Lets you swipe a glowing line linking 2+ available potions in the Satchel
//   to drink ALL of them together on release (touch + mouse).
// - Works with ALL potion systems (Base, Wing, 16 Overhaul & 8 Lock-In).
// - Includes dedicated Swipe-Link Mode (compact grid of drinkable potions)
//   PLUS instant drag-from-handle (⛓) in normal Satchel view.
// - Backtrack onto previous linked potion to unlink; drag to Cancel or ESC
//   to abort cleanly. Zero idle loops (SVG updates only during active swipe).
// =========================================================================

(function initPotionSwipeDrink() {
  const PENTATONIC = [440, 493.88, 554.37, 659.25, 739.99, 880, 987.77, 1108.73];

  function injectSwipeStyles() {
    if (document.getElementById('pot-swipe-styles')) return;
    const st = document.createElement('style');
    st.id = 'pot-swipe-styles';
    st.textContent = [
      // Toggle button & Swipe mode banner
      '.pot-swipe-toggle { border-color: rgba(124, 247, 255, 0.55) !important; color: #ccf7ff !important; }',
      '.pot-swipe-toggle.active { background: linear-gradient(135deg, rgba(124, 247, 255, 0.28), rgba(199, 125, 255, 0.28)) !important; border-color: #ffd54a !important; color: #fff8d6 !important; }',
      '.pot-swipe-banner { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding: 7px 11px; margin-bottom: 9px; border-radius: 10px; background: rgba(14, 11, 42, 0.92); border: 1.5px solid rgba(124, 247, 255, 0.48); font-size: 11.5px; color: #e8f6ff; }',
      '.pot-swipe-banner strong { color: #ffd54a; }',

      // Quick-link drag handle on normal Satchel cards
      '.pot-link-handle { display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; margin-left: 5px; border-radius: 999px; background: rgba(124, 247, 255, 0.14); border: 1px solid rgba(124, 247, 255, 0.5); color: #7cf7ff; font-size: 10px; font-weight: 800; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }',
      '.pot-link-handle:active { cursor: grabbing; background: rgba(255, 213, 74, 0.25); border-color: #ffd54a; color: #fff6cc; }',

      // Compact Swipe-Link Grid Mode (fits many drinkable potions on screen for effortless swiping)
      '.grid-cards.pot-swipe-grid { grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)) !important; gap: 8px !important; touch-action: none !important; user-select: none !important; -webkit-user-select: none !important; }',
      'body.is-touch .grid-cards.pot-swipe-grid { grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)) !important; gap: 7px !important; }',
      '.grid-cards.pot-swipe-grid .item-card.unowned-pot { opacity: 0.28; pointer-events: none; }',
      '.grid-cards.pot-swipe-grid .item-card[data-swipe-potion] { position: relative; padding: 10px 9px; min-height: 76px; cursor: crosshair; touch-action: none; justify-content: center; align-items: center; text-align: center; gap: 4px; border-width: 1.5px; transition: transform 0.1s ease, border-color 0.1s ease, background 0.1s ease; }',
      '.grid-cards.pot-swipe-grid .item-card[data-swipe-potion] .item-desc,',
      '.grid-cards.pot-swipe-grid .item-card[data-swipe-potion] .pot-ing-line,',
      '.grid-cards.pot-swipe-grid .item-card[data-swipe-potion] .egg-need-badge,',
      '.grid-cards.pot-swipe-grid .item-card[data-swipe-potion] button,',
      '.grid-cards.pot-swipe-grid .item-card[data-swipe-potion] .pot-link-handle { display: none !important; }',
      '.grid-cards.pot-swipe-grid .item-card[data-swipe-potion] .item-title { flex-direction: column; align-items: center; gap: 3px; font-size: 11.5px; line-height: 1.2; }',
      '.grid-cards.pot-swipe-grid .item-card[data-swipe-potion] .pot-tag-row { justify-content: center; }',
      '.grid-cards.pot-swipe-grid .item-card[data-swipe-potion] .pot-tag-pill { font-size: 9px; padding: 1px 5px; }',

      // Visual state while a card is linked in the active swipe chain
      '.item-card.pot-swipe-linked { border-color: #ffd54a !important; background: rgba(34, 24, 72, 0.96) !important; transform: scale(1.03); z-index: 2; }',
      '.pot-swipe-order { position: absolute; top: -7px; right: -7px; min-width: 22px; height: 22px; padding: 0 5px; border-radius: 999px; background: #ffd54a; color: #120b29; font-family: var(--font-ui); font-size: 11px; font-weight: 900; display: flex; align-items: center; justify-content: center; border: 2px solid #120b29; pointer-events: none; z-index: 4; }',
      '.item-card[data-swipe-potion] { position: relative; }',

      // Fixed SVG connector overlay (only visible during active drag, zero idle cost)
      '#pot-swipe-svg { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 9850; display: none; }',
      '#pot-swipe-hud { position: fixed; top: calc(10px + env(safe-area-inset-top, 0px)); left: 50%; transform: translateX(-50%); z-index: 9860; display: none; align-items: center; gap: 10px; max-width: min(92vw, 620px); padding: 7px 14px; border-radius: 999px; background: rgba(11, 8, 32, 0.96); border: 2px solid #ffd54a; color: #fff8dc; font-family: var(--font-ui); font-size: 12px; font-weight: 800; pointer-events: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '#pot-swipe-cancel { position: fixed; bottom: calc(14px + env(safe-area-inset-bottom, 0px)); left: 50%; transform: translateX(-50%); z-index: 9860; display: none; padding: 7px 18px; border-radius: 999px; background: rgba(58, 12, 26, 0.94); border: 1.5px solid #ff5277; color: #ffd4de; font-family: var(--font-ui); font-size: 11.5px; font-weight: 800; pointer-events: none; }',
      '#pot-swipe-cancel.hovering { background: #ff3d68; color: #ffffff; transform: translateX(-50%) scale(1.06); }'
    ].join('\n');
    document.head.appendChild(st);
  }
  injectSwipeStyles();

  function ensureOverlayDOM() {
    let svg = document.getElementById('pot-swipe-svg');
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.id = 'pot-swipe-svg';
      document.body.appendChild(svg);
    }
    let hud = document.getElementById('pot-swipe-hud');
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'pot-swipe-hud';
      document.body.appendChild(hud);
    }
    let cancel = document.getElementById('pot-swipe-cancel');
    if (!cancel) {
      cancel = document.createElement('div');
      cancel.id = 'pot-swipe-cancel';
      cancel.textContent = '\u2715 Drag Here to Cancel';
      document.body.appendChild(cancel);
    }
    return { svg, hud, cancel };
  }

  function getRecipeMeta(id) {
    if (typeof POTION_RECIPES !== 'undefined' && Array.isArray(POTION_RECIPES)) {
      const r = POTION_RECIPES.find(x => x.id === id);
      if (r) return r;
    }
    return { id, name: id, color: '#7cf7ff' };
  }

  const SwipeDrink = {
    modeOn: false,
    _prevAvailFilter: null,
    dragging: false,
    pointerId: null,
    game: null,
    chain: [],       // [{ id, name, color, el }]
    pointerX: 0,
    pointerY: 0,
    startX: 0,
    startY: 0,
    cancelHover: false,

    playLinkTone(idx, isUndo) {
      const g = this.game;
      if (!g || !g.audio || typeof g.audio.playTone !== 'function') return;
      g.audio.init();
      const freq = isUndo
        ? 300
        : PENTATONIC[Math.min(idx, PENTATONIC.length - 1)];
      g.audio.playTone(freq, isUndo ? 0.08 : 0.14, 'triangle', 0.10, isUndo ? 240 : freq * 1.06, 0);
    },

    toggleMode(g) {
      this.cancelDrag();
      this.modeOn = !this.modeOn;
      if (window.PotionsOverhaul) {
        if (this.modeOn) {
          this._prevAvailFilter = window.PotionsOverhaul.availFilter;
          window.PotionsOverhaul.availFilter = 'owned';
        } else if (this._prevAvailFilter) {
          window.PotionsOverhaul.availFilter = this._prevAvailFilter;
          this._prevAvailFilter = null;
        }
      }
      if (g && typeof g.renderPotionModal === 'function') {
        g.renderPotionModal();
      }
    },

    getCardCenter(el) {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, rect: r };
    },

    // Inner-box hit detection (10% inset) so diagonal swipes cleanly bypass corner neighbors
    findCardAtPoint(x, y) {
      const body = document.getElementById('potion-modal-body');
      if (!body) return null;
      const cards = body.querySelectorAll('.item-card[data-swipe-potion]');
      for (const card of cards) {
        const r = card.getBoundingClientRect();
        const padX = Math.min(12, r.width * 0.10);
        const padY = Math.min(10, r.height * 0.10);
        if (x >= r.left + padX && x <= r.right - padX && y >= r.top + padY && y <= r.bottom - padY) {
          return card;
        }
      }
      return null;
    },

    isOverCancel(x, y) {
      const cancel = document.getElementById('pot-swipe-cancel');
      if (!cancel || cancel.style.display === 'none') return false;
      const r = cancel.getBoundingClientRect();
      return x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12;
    },

    syncCardBadges() {
      const body = document.getElementById('potion-modal-body');
      if (!body) return;
      body.querySelectorAll('.item-card.pot-swipe-linked').forEach(el => el.classList.remove('pot-swipe-linked'));
      body.querySelectorAll('.pot-swipe-order').forEach(el => el.remove());

      this.chain.forEach((node, idx) => {
        if (!node.el) return;
        node.el.classList.add('pot-swipe-linked');
        const badge = document.createElement('span');
        badge.className = 'pot-swipe-order';
        badge.style.background = node.color || '#ffd54a';
        badge.textContent = String(idx + 1);
        node.el.appendChild(badge);
      });
    },

    renderLine() {
      const { svg, hud, cancel } = ensureOverlayDOM();
      if (!this.dragging || !this.chain.length) {
        svg.style.display = 'none';
        hud.style.display = 'none';
        cancel.style.display = 'none';
        return;
      }

      svg.style.display = 'block';
      hud.style.display = 'flex';
      cancel.style.display = 'block';
      cancel.classList.toggle('hovering', this.cancelHover);

      // Update floating live chain HUD pill
      const names = this.chain.map(n => n.name.replace(/\s+(Brew|Potion|Tonic|Elixir|Draught|Vial|Nectar|Draft)$/i, ''));
      const wingCount = this.chain.filter(n => window.WingPotions && window.WingPotions.defs && window.WingPotions.defs[n.id]).length;
      if (this.cancelHover) {
        hud.innerHTML = '<span style="color:#ff6e9c;">Release to Cancel Swipe</span>';
      } else if (this.chain.length === 1) {
        hud.innerHTML = '<span>\u26d3 Linking: <strong style="color:#ffd54a;">' + names[0] + '</strong> \u2014 Drag across more potions to drink together</span>';
      } else {
        const wingNote = wingCount > 1 ? ' <span style="color:#ffab40;font-size:10.5px;">(last Wing wins)</span>' : '';
        hud.innerHTML = '<span>\u26d3 Drink ' + this.chain.length + ' Together: <strong style="color:#ffd54a;">' + names.join(' \u2192 ') + '</strong>' + wingNote + '</span>';
      }

      // Compute node centers in viewport coordinates
      const pts = this.chain.map(n => {
        const c = this.getCardCenter(n.el);
        return { x: c.x, y: c.y, color: n.color || '#7cf7ff' };
      });

      const strokeCol = this.cancelHover ? '#ff5277' : '#ffd54a';
      let markup = '';

      // 1. Solid luminous connector polyline between linked potions
      if (pts.length >= 2) {
        const ptStr = pts.map(p => Math.round(p.x) + ',' + Math.round(p.y)).join(' ');
        markup += '<polyline points="' + ptStr + '" fill="none" stroke="rgba(11,8,30,0.85)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>';
        markup += '<polyline points="' + ptStr + '" fill="none" stroke="' + strokeCol + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
      }

      // 2. Live dashed tether from last linked potion to current pointer
      const last = pts[pts.length - 1];
      markup += '<line x1="' + Math.round(last.x) + '" y1="' + Math.round(last.y) + '" x2="' + Math.round(this.pointerX) + '" y2="' + Math.round(this.pointerY) + '" stroke="' + strokeCol + '" stroke-width="3.2" stroke-dasharray="8 6" stroke-linecap="round" opacity="0.88"/>';

      // 3. Numbered nodes at each linked card center
      pts.forEach((p, idx) => {
        markup += '<circle cx="' + Math.round(p.x) + '" cy="' + Math.round(p.y) + '" r="13" fill="#120b29" stroke="' + p.color + '" stroke-width="3"/>';
        markup += '<text x="' + Math.round(p.x) + '" y="' + (Math.round(p.y) + 4) + '" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="900" font-family="Trebuchet MS, sans-serif">' + (idx + 1) + '</text>';
      });

      // 4. Pointer cursor dot
      markup += '<circle cx="' + Math.round(this.pointerX) + '" cy="' + Math.round(this.pointerY) + '" r="6" fill="' + strokeCol + '" opacity="0.9"/>';

      svg.innerHTML = markup;
    },

    startDrag(g, cardEl, e) {
      if (!cardEl || !g) return;
      const id = cardEl.getAttribute('data-swipe-potion');
      if (!id || !(g.potions && g.potions[id] > 0)) return;

      e.preventDefault();
      const rec = getRecipeMeta(id);
      this.game = g;
      this.dragging = true;
      this.pointerId = e.pointerId;
      this.startX = e.clientX;
      this.startY = e.clientY;
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
      this.cancelHover = false;
      this.chain = [{ id, name: rec.name, color: rec.color || '#7cf7ff', el: cardEl }];

      this.playLinkTone(0, false);
      this.syncCardBadges();
      this.renderLine();

      window.addEventListener('pointermove', this._onMove, { passive: false });
      window.addEventListener('pointerup', this._onUp);
      window.addEventListener('pointercancel', this._onCancel);
      window.addEventListener('keydown', this._onKey);
    },

    onMove(e) {
      if (!this.dragging) return;
      if (this.pointerId !== null && e.pointerId !== this.pointerId) return;
      e.preventDefault();

      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
      this.cancelHover = this.isOverCancel(e.clientX, e.clientY);

      if (!this.cancelHover) {
        const hitCard = this.findCardAtPoint(e.clientX, e.clientY);
        if (hitCard) {
          const hitId = hitCard.getAttribute('data-swipe-potion');
          const g = this.game;
          if (hitId && g && g.potions && g.potions[hitId] > 0) {
            const len = this.chain.length;
            const prevNode = len >= 2 ? this.chain[len - 2] : null;

            // Backtrack onto the immediately preceding potion to unlink the last one!
            if (prevNode && prevNode.id === hitId) {
              this.chain.pop();
              this.playLinkTone(this.chain.length, true);
              this.syncCardBadges();
            } else if (!this.chain.some(n => n.id === hitId)) {
              const rec = getRecipeMeta(hitId);
              this.chain.push({ id: hitId, name: rec.name, color: rec.color || '#7cf7ff', el: hitCard });
              this.playLinkTone(this.chain.length - 1, false);
              this.syncCardBadges();
            }
          }
        }
      }

      this.renderLine();
    },

    onUp(e) {
      if (!this.dragging) return;
      if (this.pointerId !== null && e.pointerId !== this.pointerId) return;

      const g = this.game;
      const shouldCancel = this.cancelHover;
      const linked = this.chain.slice();
      this.cleanupDrag();

      if (shouldCancel || !g) return;

      if (linked.length >= 2) {
        this.drinkLinkedPotions(g, linked);
      } else if (linked.length === 1) {
        // Only 1 card touched without linking a 2nd: give gentle guidance instead of mis-drinking
        const hintEl = document.getElementById('pot-swipe-status');
        if (hintEl) {
          hintEl.innerHTML = 'Swipe across <strong>2 or more</strong> available potions in one stroke to drink them all together!';
        }
      }
    },

    cancelDrag() {
      if (!this.dragging) return;
      this.cleanupDrag();
    },

    cleanupDrag() {
      this.dragging = false;
      this.pointerId = null;
      this.cancelHover = false;
      this.chain = [];
      window.removeEventListener('pointermove', this._onMove);
      window.removeEventListener('pointerup', this._onUp);
      window.removeEventListener('pointercancel', this._onCancel);
      window.removeEventListener('keydown', this._onKey);
      this.syncCardBadges();
      this.renderLine();
    },

    drinkLinkedPotions(g, linked) {
      const origClose = g.closePotionModal;
      const origSave = g.saveProgress;
      const origPlayDrink = g.audio ? g.audio.playDrink : null;
      const drunk = [];

      try {
        // Suppress per-potion modal close, duplicate save writes & overlapping audio
        g.closePotionModal = function () {};
        g.saveProgress = function () {};
        if (g.audio && origPlayDrink) {
          g.audio.playDrink = function () {};
        }

        for (const item of linked) {
          if (g.potions && g.potions[item.id] > 0) {
            const before = g.potions[item.id];
            g.drinkPotion(item.id);
            if ((g.potions[item.id] || 0) < before) {
              drunk.push(item);
            }
          }
        }
      } finally {
        g.closePotionModal = origClose;
        g.saveProgress = origSave;
        if (g.audio && origPlayDrink) {
          g.audio.playDrink = origPlayDrink;
        }
      }

      if (!drunk.length) return;

      // Play one clean celebratory combo chime
      if (g.audio) {
        g.audio.init();
        if (typeof g.audio.playBrewSuccess === 'function') {
          g.audio.playBrewSuccess(drunk.length >= 3);
        } else if (typeof g.audio.playDrink === 'function') {
          g.audio.playDrink();
        }
      }

      // One eco-friendly multi-color burst matching the linked potions
      if (g.player && typeof g.spawnParticle === 'function') {
        const count = Math.min(8, drunk.length * 2);
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          const col = drunk[i % drunk.length].color || '#ffd54a';
          g.spawnParticle({
            x: g.player.x, y: g.player.y - 26,
            vx: Math.cos(a) * 105, vy: Math.sin(a) * 105 - 24,
            r: 2.8, color: col, life: 0.55
          });
        }
      }

      if (g.player && typeof g.addFloatingText === 'function') {
        g.addFloatingText(g.player.x, g.player.y - 72, 'Combo Drink! ' + drunk.length + ' Potions Linked!', '#ffd54a');
      }
      if (g.ui && typeof g.ui.syncHUD === 'function') {
        g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      }
      if (g.ui && typeof g.ui.updateBuffs === 'function') {
        g.ui.updateBuffs(g.player.buffs, g.getActiveDragon());
      }
      if (typeof g.saveProgress === 'function') g.saveProgress();
      if (typeof g.closePotionModal === 'function') g.closePotionModal();
    },

    decorateSatchel(g) {
      if (!g || g.potionModalTab !== 'satchel') {
        this.cancelDrag();
        return;
      }
      const body = document.getElementById('potion-modal-body');
      if (!body) return;

      // 1. Tag every owned/drinkable card & add instant ⛓ Link handle
      const drinkBtns = body.querySelectorAll('button[data-drink]');
      let drinkableCount = 0;
      drinkBtns.forEach(btn => {
        const id = btn.getAttribute('data-drink');
        const card = btn.closest('.item-card');
        if (!id || !card || !(g.potions && g.potions[id] > 0)) return;
        drinkableCount++;

        const rec = getRecipeMeta(id);
        card.setAttribute('data-swipe-potion', id);
        card.setAttribute('data-swipe-color', rec.color || '#7cf7ff');

        // Add compact ⛓ Link drag handle on card header (usable even when Swipe Mode is OFF)
        const titleRow = card.querySelector('.item-title');
        if (titleRow && !titleRow.querySelector('.pot-link-handle')) {
          const handle = document.createElement('span');
          handle.className = 'pot-link-handle';
          handle.title = 'Drag from here across other potions to drink them all together!';
          handle.textContent = '\u26d3 Link';
          handle.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            this.startDrag(g, card, e);
          });
          titleRow.appendChild(handle);
        }

        // In Swipe-Link Mode, dragging anywhere on the card starts linking immediately
        if (this.modeOn && !card.dataset.swipeCardBound) {
          card.dataset.swipeCardBound = '1';
          card.addEventListener('pointerdown', (e) => {
            if (!this.modeOn) return;
            this.startDrag(g, card, e);
          });
        }
      });

      // 2. Inject Swipe-Link toggle button in the availability row
      const availGroup = body.querySelector('.pot-avail-group');
      if (availGroup && !document.getElementById('btn-pot-swipe-mode')) {
        const btn = document.createElement('button');
        btn.id = 'btn-pot-swipe-mode';
        btn.className = 'pot-cat-chip pot-swipe-toggle' + (this.modeOn ? ' active' : '');
        btn.innerHTML = this.modeOn ? '\u26d3 Swipe-Drink: ON' : '\u26d3 Swipe-Drink';
        btn.title = 'Switch to Swipe-Link grid to draw a line connecting multiple potions and drink them all together';
        btn.addEventListener('click', () => this.toggleMode(g));
        availGroup.appendChild(btn);
      }

      // 3. Apply compact swipeable grid & instruction banner when Swipe-Link Mode is ON
      const grid = body.querySelector('.grid-cards');
      if (this.modeOn && grid) {
        grid.classList.add('pot-swipe-grid');

        if (!document.getElementById('pot-swipe-banner')) {
          const banner = document.createElement('div');
          banner.id = 'pot-swipe-banner';
          banner.className = 'pot-swipe-banner';
          const statusMsg = drinkableCount >= 2
            ? 'Draw a line linking <strong>2+ available potions</strong> &amp; release to drink them all together! (Drag back to unlink)'
            : 'Need <strong>2+ drinkable potions</strong> in this filter to swipe-link \u2014 switch category to <strong>All</strong> or brew more!';
          banner.innerHTML =
            '<span id="pot-swipe-status">' + statusMsg + '</span>' +
            '<button class="pot-cat-chip" id="btn-exit-swipe-mode" style="min-height:24px;padding:3px 9px;">Done</button>';
          grid.parentNode.insertBefore(banner, grid);

          const exitBtn = document.getElementById('btn-exit-swipe-mode');
          if (exitBtn) exitBtn.addEventListener('click', () => this.toggleMode(g));
        }
      }
    }
  };

  SwipeDrink._onMove = (e) => SwipeDrink.onMove(e);
  SwipeDrink._onUp = (e) => SwipeDrink.onUp(e);
  SwipeDrink._onCancel = () => SwipeDrink.cancelDrag();
  SwipeDrink._onKey = (e) => {
    if (e.code === 'Escape') {
      e.preventDefault();
      SwipeDrink.cancelDrag();
    }
  };

  window.PotionSwipeDrink = SwipeDrink;

  // Hook Game.prototype.renderPotionModal & closePotionModal
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origRender = Game.prototype.renderPotionModal;
    if (typeof origRender === 'function') {
      Game.prototype.renderPotionModal = function () {
        const res = origRender.apply(this, arguments);
        SwipeDrink.decorateSatchel(this);
        return res;
      };
    }

    const origClose = Game.prototype.closePotionModal;
    if (typeof origClose === 'function') {
      Game.prototype.closePotionModal = function () {
        SwipeDrink.cancelDrag();
        return origClose.apply(this, arguments);
      };
    }
  }
})();
