'use strict';

// =========================================================================
// POTION CHECKBOX & AUTO-MIX BOWL (REPLACES SWIPE-TO-DRINK)
// - Adds a crisp checkbox (☐ Mix / ✅ Added) to every Satchel potion card
// - Checking 1+ potions visibly pours them into a sticky Mixing Bowl
// - Checking 2+ potions automatically stirs, blends, and drinks the bowl
// Strict Eco/Battery Safe: Flat fills, zero shadowBlur, zero backdrop-filter
// =========================================================================

(function initPotionBowlMix() {
  let liveGame = null;
  let bowlPanelEl = null;
  let bowlCanvasEl = null;
  let bowlStatusEl = null;
  let bowlChipsEl = null;
  let bowlProgFillEl = null;
  let mixNowBtnEl = null;
  let clearBtnEl = null;
  let observerBound = false;
  let isDecorating = false;

  // Bowl runtime state
  const state = {
    selected: [],        // Array of potion IDs checked for mixing
    phase: 'idle',       // 'idle' | 'countdown' | 'mixing' | 'drinking'
    countdown: 0,
    countdownMax: 2.0,
    mixTimer: 0,
    mixDur: 1.15,
    drinkTimer: 0,
    drinkDur: 0.45,
    pourFx: [],          // Falling droplets when a potion is checked
    activePour: null,    /* flask-pour-upgrade-v1 */
    bubbles: [],         // Rising bubbles while stirring
    rafId: 0,
    lastTs: 0,
    time: 0,
    bubbleSfxDone: false
  };

  function getRecipe(id) {
    if (typeof POTION_RECIPES === 'undefined') return null;
    for (let i = 0; i < POTION_RECIPES.length; i++) {
      if (POTION_RECIPES[i].id === id) return POTION_RECIPES[i];
    }
    return null;
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#7cf7ff').replace('#', '');
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    if (isNaN(n)) return [124, 247, 255];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function blendColors(ids) {
    if (!ids.length) return '#7cf7ff';
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < ids.length; i++) {
      const rec = getRecipe(ids[i]);
      const rgb = hexToRgb(rec && rec.color);
      r += rgb[0]; g += rgb[1]; b += rgb[2];
    }
    const n = ids.length;
    return 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b / n) + ')';
  }

  function isSatchelOpen() {
    const overlay = document.getElementById('potion-overlay');
    const tab = document.getElementById('tab-satchel');
    return !!(overlay && overlay.classList.contains('active') && tab && tab.classList.contains('active'));
  }

  // -----------------------------------------------------------------------
  // 1. INJECT COMPACT ECO-SAFE STYLES
  // -----------------------------------------------------------------------
  function ensureStyles() {
    if (document.getElementById('potion-bowl-style')) return;
    const st = document.createElement('style');
    st.id = 'potion-bowl-style';
    st.textContent = [
      '.pb-card-actions { display: flex; gap: 6px; align-items: center; margin-top: 6px; flex-wrap: wrap; }',
      '.pb-card-actions > button { flex: 1; min-width: 82px; }',
      '.pb-check-btn {',
      '  padding: 5px 9px; min-height: 30px; border-radius: 9px;',
      '  border: 1.4px solid rgba(124, 247, 255, 0.45);',
      '  background: rgba(18, 15, 44, 0.92); color: #dceeff;',
      '  font-size: 11px; font-weight: 800; cursor: pointer;',
      '  touch-action: manipulation; white-space: nowrap;',
      '}',
      '.pb-check-btn.checked {',
      '  border-color: #7dff9b; background: rgba(24, 72, 42, 0.95); color: #eaffdc;',
      '}',
      '.pb-check-btn:disabled { opacity: 0.45; cursor: default; }',
      '.pb-card-selected { border-color: #7dff9b !important; }',
      '#potion-bowl-panel {',
      '  display: none; align-items: center; gap: 10px;',
      '  margin: 0 0 8px 0; padding: 8px 10px;',
      '  border-radius: 12px; border: 1.5px solid #ffd54a;',
      '  background: #130e30; color: #f4f9ff;',
      '  font-family: var(--font-ui, "Trebuchet MS", sans-serif);',
      '  flex-shrink: 0;',
      '}',
      '#potion-bowl-panel.visible { display: flex; }',
      '#potion-bowl-canvas {',
      '  width: 112px; height: 70px; flex-shrink: 0;',
      '  border-radius: 9px; background: #09061a;',
      '  border: 1px solid rgba(255, 213, 74, 0.3);',
      '}',
      '.pb-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; text-align: left; }',
      '.pb-status { font-size: 11.5px; font-weight: 800; color: #fff6cc; line-height: 1.25; }',
      '.pb-chips { display: flex; flex-wrap: wrap; gap: 4px; }',
      '.pb-chip {',
      '  display: inline-flex; align-items: center; gap: 4px;',
      '  padding: 2px 7px; border-radius: 999px; font-size: 10px; font-weight: 700;',
      '  background: rgba(28, 22, 62, 0.95); border: 1px solid rgba(155, 130, 225, 0.45);',
      '  color: #e8f4ff; cursor: pointer;',
      '}',
      '.pb-chip-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }',
      '.pb-prog-track { width: 100%; height: 5px; border-radius: 999px; background: rgba(255, 255, 255, 0.12); overflow: hidden; }',
      '.pb-prog-fill { height: 100%; width: 0%; background: #7dff9b; transition: width 0.08s linear; }',
      '.pb-btns { display: flex; gap: 6px; margin-top: 2px; }',
      '.pb-btn {',
      '  padding: 4px 10px; min-height: 28px; border-radius: 8px;',
      '  border: 1.2px solid #7dff9b; background: #18422b; color: #eaffdc;',
      '  font-size: 10.5px; font-weight: 800; cursor: pointer; touch-action: manipulation;',
      '}',
      '.pb-btn.clear { border-color: rgba(255, 120, 160, 0.65); background: #361729; color: #ffd9e6; }',
      '.pb-btn:disabled { opacity: 0.4; cursor: default; }',
      'body.is-touch #potion-bowl-panel { padding: 6px 8px; gap: 8px; }',
      'body.is-touch #potion-bowl-canvas { width: 96px; height: 60px; }',
      'body.is-touch .pb-status { font-size: 10.5px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  // -----------------------------------------------------------------------
  // 2. STICKY MIXING BOWL DOM PANEL (Placed right above #potion-modal-body)
  // -----------------------------------------------------------------------
  function ensureBowlPanel() {
    if (bowlPanelEl && bowlPanelEl.isConnected) return bowlPanelEl;
    ensureStyles();
    const body = document.getElementById('potion-modal-body');
    if (!body || !body.parentNode) return null;

    bowlPanelEl = document.createElement('div');
    bowlPanelEl.id = 'potion-bowl-panel';
    bowlPanelEl.innerHTML = [
      '<canvas id="potion-bowl-canvas" width="112" height="70"></canvas>',
      '<div class="pb-info">',
      '  <div class="pb-status" id="pb-status">Mixing Bowl</div>',
      '  <div class="pb-chips" id="pb-chips"></div>',
      '  <div class="pb-prog-track"><div class="pb-prog-fill" id="pb-prog-fill"></div></div>',
      '  <div class="pb-btns">',
      '    <button type="button" class="pb-btn" id="pb-mix-now">Mix &amp; Drink Now</button>',
      '    <button type="button" class="pb-btn clear" id="pb-clear">Clear</button>',
      '  </div>',
      '</div>'
    ].join('');
    body.parentNode.insertBefore(bowlPanelEl, body);

    bowlCanvasEl = bowlPanelEl.querySelector('#potion-bowl-canvas');
    bowlStatusEl = bowlPanelEl.querySelector('#pb-status');
    bowlChipsEl = bowlPanelEl.querySelector('#pb-chips');
    bowlProgFillEl = bowlPanelEl.querySelector('#pb-prog-fill');
    mixNowBtnEl = bowlPanelEl.querySelector('#pb-mix-now');
    clearBtnEl = bowlPanelEl.querySelector('#pb-clear');

    mixNowBtnEl.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (state.selected.length >= 2 && state.phase === 'countdown') {
        startMixingPhase();
      }
    });
    clearBtnEl.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      resetBowl(true);
    });
    return bowlPanelEl;
  }

  // -----------------------------------------------------------------------
  // 3. BOWL STATE MANAGEMENT
  // -----------------------------------------------------------------------
  function resetBowl(updateUI) {
    state.selected.length = 0;
    state.phase = 'idle';
    state.countdown = 0;
    state.mixTimer = 0;
    state.drinkTimer = 0;
    state.pourFx.length = 0;
    state.activePour = null;
    state.bubbles.length = 0;
    state.bubbleSfxDone = false;
    stopAnimLoop();
    if (updateUI) {
      syncBowlPanelUI();
      syncCheckboxButtons();
    }
  }

  function togglePotionSelection(potionId) {
    if (!liveGame || state.phase === 'mixing' || state.phase === 'drinking') return;
    if (!(liveGame.potions && liveGame.potions[potionId] > 0)) return;

    const idx = state.selected.indexOf(potionId);
    if (idx >= 0) {
      state.selected.splice(idx, 1);
      if (liveGame.audio && liveGame.audio.playPickup) liveGame.audio.playPickup(false);
    } else {
      state.selected.push(potionId);
      const rec = getRecipe(potionId);
      const col = (rec && rec.color) || '#7cf7ff';
      state.activePour = { id: potionId, color: col, timer: 0.78, dur: 0.78 };
      // Spawn visible pouring droplets into the bowl!
      for (let i = 0; i < 4; i++) {
        state.pourFx.push({
          x: 56 + (Math.random() - 0.5) * 18,
          y: 4 - i * 6,
          vy: 95 + Math.random() * 35,
          r: 3 + Math.random() * 1.5,
          color: col
        });
      }
      if (liveGame.audio && liveGame.audio.playBubble) liveGame.audio.playBubble();
    }

    if (state.selected.length >= 2) {
      state.phase = 'countdown';
      state.countdown = state.countdownMax;
    } else {
      state.phase = 'idle';
      state.countdown = 0;
    }

    syncBowlPanelUI();
    syncCheckboxButtons();
    if (state.selected.length > 0) startAnimLoop();
    else stopAnimLoop();
  }

  function startMixingPhase() {
    if (state.selected.length < 2) return;
    state.phase = 'mixing';
    state.mixTimer = state.mixDur;
    state.bubbleSfxDone = false;
    if (liveGame && liveGame.audio && liveGame.audio.playBubble) liveGame.audio.playBubble();
    syncBowlPanelUI();
    syncCheckboxButtons();
  }

  function finishAndDrinkBowl() {
    const g = liveGame;
    const batch = state.selected.slice();
    const blendedCol = blendColors(batch);
    resetBowl(true);
    if (!g || !batch.length) return;

    const origClose = g.closePotionModal;
    const origPlayDrink = g.audio && g.audio.playDrink;
    let drankCount = 0;

    try {
      g.closePotionModal = function () {};
      for (let i = 0; i < batch.length; i++) {
        const pid = batch[i];
        if (g.potions && g.potions[pid] > 0) {
          // Play one crisp gulp sound instead of overlapping N sounds at once
          if (g.audio && origPlayDrink) {
            g.audio.playDrink = i === 0 ? origPlayDrink : function () {};
          }
          g.drinkPotion(pid);
          drankCount++;
        }
      }
    } finally {
      g.closePotionModal = origClose;
      if (g.audio && origPlayDrink) g.audio.playDrink = origPlayDrink;
    }

    if (typeof g.closePotionModal === 'function') g.closePotionModal();

    if (drankCount > 0 && g.player) {
      if (g.addFloatingText) {
        g.addFloatingText(g.player.x, g.player.y - 68, 'Drank Mixed Bowl (' + drankCount + ' Potions)!', blendedCol);
      }
      if (g.spawnParticle) {
        const n = g.graphicsLow ? 3 : 6;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          g.spawnParticle({
            x: g.player.x, y: g.player.y - 26,
            vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 20,
            r: 2.5, color: blendedCol, life: 0.5
          });
        }
      }
      if (typeof g.saveProgress === 'function') g.saveProgress();
    }
  }

  // -----------------------------------------------------------------------
  // 4. UI SYNCHRONIZATION (Event-Driven, Zero Per-Frame DOM Thrash)
  // -----------------------------------------------------------------------
  function syncBowlPanelUI() {
    const panel = ensureBowlPanel();
    if (!panel) return;

    const show = isSatchelOpen() && state.selected.length > 0;
    panel.classList.toggle('visible', show);
    if (!show) return;

    const locked = state.phase === 'mixing' || state.phase === 'drinking';

    if (state.phase === 'idle') {
      bowlStatusEl.textContent = '1 potion in bowl — check 1 more ✅ to auto-mix!';
      bowlProgFillEl.style.width = '18%';
      bowlProgFillEl.style.background = '#7cf7ff';
    } else if (state.phase === 'countdown') {
      bowlStatusEl.textContent = state.selected.length + ' potions in bowl — auto-mixing in ' + Math.max(0.1, state.countdown).toFixed(1) + 's...';
      bowlProgFillEl.style.background = '#ffd54a';
    } else if (state.phase === 'mixing') {
      bowlStatusEl.textContent = 'Mixing ' + state.selected.length + ' potions together...';
      bowlProgFillEl.style.background = '#7dff9b';
    } else {
      bowlStatusEl.textContent = 'Drinking your mixed elixir!';
      bowlProgFillEl.style.background = '#7dff9b';
    }

    if (mixNowBtnEl) mixNowBtnEl.disabled = !(state.selected.length >= 2 && state.phase === 'countdown');
    if (clearBtnEl) clearBtnEl.disabled = locked;

    // Render removable potion chips
    bowlChipsEl.innerHTML = state.selected.map(function (pid) {
      const rec = getRecipe(pid);
      const name = rec ? rec.name : pid;
      const col = (rec && rec.color) || '#7cf7ff';
      const flaskIcon = (window.PotionFlasks && window.PotionFlasks.createFlaskSVG) ? window.PotionFlasks.createFlaskSVG(pid, 16, false) : ('<span class="pb-chip-dot" style="background:' + col + ';"></span>');
      return '<span class="pb-chip" data-pb-rm="' + pid + '">' + flaskIcon + '<span>' + name + (locked ? '' : ' ×') + '</span></span>';
    }).join('');

    if (!locked) {
      bowlChipsEl.querySelectorAll('[data-pb-rm]').forEach(function (el) {
        el.addEventListener('click', function (e) {
          e.stopPropagation();
          togglePotionSelection(el.getAttribute('data-pb-rm'));
        });
      });
    }
  }

  function syncCheckboxButtons() {
    const body = document.getElementById('potion-modal-body');
    if (!body) return;
    const locked = state.phase === 'mixing' || state.phase === 'drinking';
    body.querySelectorAll('.pb-check-btn').forEach(function (btn) {
      const pid = btn.getAttribute('data-pb-check');
      const isChecked = state.selected.includes(pid);
      btn.classList.toggle('checked', isChecked);
      const nextTxt = isChecked ? '✅ Added' : '☐ Mix';
      if (btn.textContent !== nextTxt) btn.textContent = nextTxt; /* freeze-fix-v1 */
      btn.disabled = locked;
      const card = btn.closest('.item-card, .po-card, .potion-card');
      if (card) card.classList.toggle('pb-card-selected', isChecked);
    });
  }

  function decorateSatchelCards() {
    if (isDecorating) return;
    if (!isSatchelOpen()) {
      if (bowlPanelEl) bowlPanelEl.classList.remove('visible');
      return;
    }

    const body = document.getElementById('potion-modal-body');
    if (!body) return;
    ensureStyles();
    ensureBowlPanel();

    isDecorating = true;
    try {
      // Drop any selected potions no longer owned
      if (liveGame && liveGame.potions) {
        state.selected = state.selected.filter(function (pid) {
          return (liveGame.potions[pid] || 0) > 0;
        });
      }

      const drinkBtns = body.querySelectorAll('[data-drink], [data-drink-potion]');
      drinkBtns.forEach(function (btn) {
        const pid = btn.getAttribute('data-drink') || btn.getAttribute('data-drink-potion');
        if (!pid) return;
        const card = btn.closest('.item-card, .po-card, .potion-card') || btn.parentElement;
        if (!card || card.querySelector('.pb-check-btn')) return;

        const chk = document.createElement('button');
        chk.type = 'button';
        chk.className = 'pb-check-btn';
        chk.setAttribute('data-pb-check', pid);
        chk.textContent = '☐ Mix';
        chk.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          togglePotionSelection(pid);
        });

        // Place Drink & Checkbox cleanly side-by-side in one action row
        const parent = btn.parentElement;
        if (parent && parent.classList && parent.classList.contains('pb-card-actions')) {
          parent.appendChild(chk);
        } else {
          const row = document.createElement('div');
          row.className = 'pb-card-actions';
          btn.parentNode.insertBefore(row, btn);
          row.appendChild(btn);
          row.appendChild(chk);
        }
      });
    } finally {
      isDecorating = false;
    }

    syncCheckboxButtons();
    syncBowlPanelUI();
  }

  // -----------------------------------------------------------------------
  // 5. ANIMATED BOWL CANVAS (Eco-Safe Flat Fills, Runs Only When Visible)
  // -----------------------------------------------------------------------
  function drawBowlCanvas(dt) {
    if (!bowlCanvasEl) return;
    const ctx = bowlCanvasEl.getContext('2d');
    if (!ctx) return;

    const w = bowlCanvasEl.width;
    const h = bowlCanvasEl.height;
    const cx = w * 0.5;
    const t = state.time;

    ctx.clearRect(0, 0, w, h);

    // Subtle rim stand
    ctx.fillStyle = '#181236';
    ctx.beginPath();
    ctx.ellipse(cx, h - 8, 30, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bowl exterior
    ctx.fillStyle = '#211848';
    ctx.strokeStyle = '#ffd54a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, 32, 30, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Compute liquid fill level & colour
    let fillFrac = Math.min(1, 0.35 + state.selected.length * 0.22);
    if (state.phase === 'drinking') {
      fillFrac *= Math.max(0, state.drinkTimer / state.drinkDur);
    }

    const liqY = 44 - fillFrac * 14;
    const liqRx = 22 + fillFrac * 5;
    const blended = blendColors(state.selected);

    if (fillFrac > 0.02 && state.selected.length > 0) {
      // Layered bands before mixing; unified blended swirl while mixing/drinking
      if (state.phase === 'mixing' || state.phase === 'drinking') {
        ctx.fillStyle = blended;
        ctx.beginPath();
        ctx.ellipse(cx, liqY, liqRx, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Swirling spiral line inside liquid
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        const a0 = t * 8;
        ctx.ellipse(cx, liqY, liqRx * 0.55, 3.2, 0, a0, a0 + Math.PI * 1.3);
        ctx.stroke();
      } else {
        // Show each checked potion's distinct colour band inside the bowl!
        const n = state.selected.length;
        for (let i = 0; i < n; i++) {
          const rec = getRecipe(state.selected[i]);
          const frac = (n - i) / n;
          ctx.fillStyle = (rec && rec.color) || '#7cf7ff';
          ctx.beginPath();
          ctx.ellipse(cx, liqY + i * 1.4, liqRx * frac, Math.max(3, 6.5 * frac), 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Bowl rim oval
    ctx.strokeStyle = '#ffd54a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, 32, 29, 8.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Animated wooden/golden stirring ladle during mixing phase
    if (state.phase === 'mixing') {
      const sx = cx + Math.cos(t * 11) * 12;
      const sy = liqY + Math.sin(t * 11) * 3;
      ctx.strokeStyle = '#ffd54a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(cx + Math.cos(t * 11) * 6 + 10, 6);
      ctx.stroke();
    }

    // Tilted chemistry round-bottom flask pouring solution into bowl
    if (state.activePour) {
      state.activePour.timer -= dt;
      const pr = state.activePour;
      const prog = 1 - Math.max(0, pr.timer / pr.dur);
      const tilt = -0.95 - Math.sin(prog * Math.PI) * 0.45;
      const fx = cx + 22;
      const fy = 17;
      // Continuous liquid pour stream from flask neck into bowl
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(fx - 14, fy + 2);
      ctx.quadraticCurveTo(cx + 2, fy + 10, cx, liqY);
      ctx.stroke();
      if (window.PotionFlasks && window.PotionFlasks.drawCanvasFlask) {
        window.PotionFlasks.drawCanvasFlask(ctx, fx, fy, 0.72, tilt, pr.id, Math.max(0.2, 0.8 - prog * 0.5), t);
      }
      if (pr.timer <= 0) state.activePour = null;
    }

    // Falling pour droplets
    for (let i = state.pourFx.length - 1; i >= 0; i--) {
      const p = state.pourFx[i];
      p.y += p.vy * dt;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      if (p.y >= liqY) state.pourFx.splice(i, 1);
    }

    // Rising mixing bubbles
    const isLow = !!(liveGame && liveGame.graphicsLow);
    if (state.phase === 'mixing' && Math.random() < (isLow ? 0.16 : 0.38)) {
      state.bubbles.push({
        x: cx + (Math.random() - 0.5) * 34,
        y: liqY,
        vy: 24 + Math.random() * 20,
        r: 2 + Math.random() * 2.2,
        life: 0.65,
        color: blended
      });
    }
    for (let i = state.bubbles.length - 1; i >= 0; i--) {
      const b = state.bubbles[i];
      b.y -= b.vy * dt;
      b.life -= dt;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
      if (b.life <= 0) state.bubbles.splice(i, 1);
    }
  }

  function animStep(ts) {
    if (!isSatchelOpen() || state.selected.length === 0) {
      if (!isSatchelOpen() && state.selected.length > 0) resetBowl(true);
      stopAnimLoop();
      return;
    }

    const dt = state.lastTs ? Math.min(0.05, (ts - state.lastTs) / 1000) : 0.016;
    state.lastTs = ts;
    state.time += dt;

    if (state.phase === 'countdown') {
      state.countdown -= dt;
      if (bowlProgFillEl) {
        const pct = Math.max(0, Math.min(100, (1 - state.countdown / state.countdownMax) * 100));
        bowlProgFillEl.style.width = pct.toFixed(1) + '%';
      }
      if (bowlStatusEl) {
        bowlStatusEl.textContent = state.selected.length + ' potions in bowl — auto-mixing in ' + Math.max(0.1, state.countdown).toFixed(1) + 's...';
      }
      if (state.countdown <= 0) startMixingPhase();
    } else if (state.phase === 'mixing') {
      state.mixTimer -= dt;
      if (!state.bubbleSfxDone && state.mixTimer < state.mixDur * 0.5) {
        state.bubbleSfxDone = true;
        if (liveGame && liveGame.audio && liveGame.audio.playBubble) liveGame.audio.playBubble();
      }
      if (bowlProgFillEl) {
        const pct = Math.max(0, Math.min(100, (1 - state.mixTimer / state.mixDur) * 100));
        bowlProgFillEl.style.width = pct.toFixed(1) + '%';
      }
      if (state.mixTimer <= 0) {
        state.phase = 'drinking';
        state.drinkTimer = state.drinkDur;
        syncBowlPanelUI();
      }
    } else if (state.phase === 'drinking') {
      state.drinkTimer -= dt;
      if (bowlProgFillEl) {
        const pct = Math.max(0, Math.min(100, (state.drinkTimer / state.drinkDur) * 100));
        bowlProgFillEl.style.width = pct.toFixed(1) + '%';
      }
      if (state.drinkTimer <= 0) {
        finishAndDrinkBowl();
        return;
      }
    }

    drawBowlCanvas(dt);
    state.rafId = requestAnimationFrame(animStep);
  }

  function startAnimLoop() {
    if (state.rafId) return;
    state.lastTs = 0;
    state.rafId = requestAnimationFrame(animStep);
  }

  function stopAnimLoop() {
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    state.lastTs = 0;
  }

  // -----------------------------------------------------------------------
  // 6. SAFE HOOKS (Zero edits to js/game.js)
  // -----------------------------------------------------------------------
  function bindSatchelObserver() {
    if (observerBound) return;
    const body = document.getElementById('potion-modal-body');
    const overlay = document.getElementById('potion-overlay');
    if (!body || !overlay || typeof MutationObserver === 'undefined') return;
    observerBound = true;

    let decRaf = 0;
    let bodyObs = null;
    function scheduleDecorate() {
      if (decRaf) return;
      decRaf = requestAnimationFrame(function () {
        decRaf = 0;
        if (bodyObs) bodyObs.disconnect();
        decorateSatchelCards();
        if (bodyObs) bodyObs.observe(body, { childList: true, subtree: true });
      });
    }
    bodyObs = new MutationObserver(scheduleDecorate);
    bodyObs.observe(body, { childList: true, subtree: true });

    new MutationObserver(function () {
      if (!overlay.classList.contains('active') && state.selected.length > 0) {
        resetBowl(true);
      } else if (overlay.classList.contains('active')) {
        scheduleDecorate();
      }
    }).observe(overlay, { attributes: true, attributeFilter: ['class'] });
  }

  if (typeof Game !== 'undefined' && Game.prototype) {
    const origOpen = Game.prototype.openPotionModal;
    if (typeof origOpen === 'function') {
      Game.prototype.openPotionModal = function () {
        liveGame = this;
        const res = origOpen.apply(this, arguments);
        bindSatchelObserver();
        decorateSatchelCards();
        return res;
      };
    }

    const origRender = Game.prototype.renderPotionModal;
    if (typeof origRender === 'function') {
      Game.prototype.renderPotionModal = function () {
        liveGame = this;
        const res = origRender.apply(this, arguments);
        bindSatchelObserver();
        decorateSatchelCards();
        return res;
      };
    }

    const origClose = Game.prototype.closePotionModal;
    if (typeof origClose === 'function') {
      Game.prototype.closePotionModal = function () {
        if (state.selected.length > 0) resetBowl(true);
        return origClose.apply(this, arguments);
      };
    }
  }

  window.addEventListener('load', bindSatchelObserver);
  window.PotionBowlMix = { reset: function () { resetBowl(true); } };
})();
