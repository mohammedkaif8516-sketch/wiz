'use strict';

// =========================================================================
// LEVEL 1 WITCH APPRENTICE (LYRA) - AUTO-BREW, SUGGESTIONS & CONVERSATION
// =========================================================================

(function initWitchApprentice() {
  const SAVE_KEY = 'hatchery_witch_apprentice_v1';
  const HIRE_GOLD = 40;
  const HIRE_DIAMONDS = 2;
  const COOLDOWN_SEC = 80;
  const POS = { x: 1905, y: 610 };

  const CHAT_LINES = [
    'Master Morwenna says a good alchemist never guesses—unless they have a fire extinguisher nearby!',
    'Need a rare dragon-hatching brew? Pick any potion in my Studio and set the batch count—I will handle the stirring.',
    'If you are unsure what to brew next, tap "Suggest Another" and I will pull a fresh potion you have not tried yet!',
    'I need 80 seconds between batches so my mini-cauldron does not overheat and turn into a frog.',
    'Tip: You can buy missing herbs right inside my Studio before I start your batch!'
  ];

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { hired: false, cooldownUntil: 0, brewedIds: [], chatIdx: 0 };
  }

  function saveState(st) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function getIngInfo(id) {
    if (typeof INGREDIENTS !== 'undefined' && INGREDIENTS[id]) return INGREDIENTS[id];
    return { id, name: id, color: '#7cf7ff', cost: 6 };
  }

  function getRecipeNeed(rec, count) {
    const need = {};
    for (const id of rec.ingredients) {
      need[id] = (need[id] || 0) + count;
    }
    return need;
  }

  function drawLyraSprite(ctx, x, y, t, facing, scale, onCooldown) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((facing || 1) * (scale || 1), scale || 1);
    const bob = Math.sin(t * 3.1) * 1.4;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Indigo apprentice robe
    ctx.fillStyle = '#2a1b54';
    ctx.strokeStyle = '#c77dff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-11, -2);
    ctx.lineTo(-8, -26 + bob);
    ctx.lineTo(8, -26 + bob);
    ctx.lineTo(11, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Starlight apron sash
    ctx.fillStyle = '#ffd54a';
    ctx.fillRect(-9, -15 + bob, 18, 2.8);

    // Head
    ctx.fillStyle = '#f7d3b2';
    ctx.beginPath();
    ctx.arc(0, -33 + bob, 7.6, 0, Math.PI * 2);
    ctx.fill();

    // Lavender hair tuft
    ctx.fillStyle = '#9d6bff';
    ctx.beginPath();
    ctx.arc(-5, -32 + bob, 4.2, 0, Math.PI * 2);
    ctx.arc(5, -32 + bob, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#1b122b';
    ctx.beginPath();
    ctx.arc(-2.5, -33 + bob, 1.3, 0, Math.PI * 2);
    ctx.arc(2.8, -33 + bob, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Pointed apprentice witch hat
    ctx.fillStyle = '#3c1e70';
    ctx.strokeStyle = '#e0aaff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -39 + bob, 14, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-9, -39 + bob);
    ctx.quadraticCurveTo(-2, -56 + bob, 7, -60 + bob);
    ctx.quadraticCurveTo(5, -48 + bob, 9, -39 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing star pin on hat
    ctx.fillStyle = '#ffd54a';
    ctx.beginPath();
    ctx.arc(1, -46 + bob, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Floating bubbling mini-flask
    const fx = 13;
    const fy = -20 + Math.sin(t * 4.5) * 3;
    ctx.fillStyle = onCooldown ? 'rgba(255, 180, 70, 0.85)' : 'rgba(124, 247, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  function injectModalStyles() {
    if (document.getElementById('lyra-studio-styles')) return;
    const st = document.createElement('style');
    st.id = 'lyra-studio-styles';
    st.textContent = [
      '#lyra-overlay .lyra-card { background: rgba(16, 12, 46, 0.78); border: 1px solid rgba(199, 125, 255, 0.38); border-radius: 12px; padding: 10px 12px; margin-bottom: 10px; }',
      '#lyra-overlay .lyra-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }',
      '#lyra-overlay .lyra-select { width: 100%; padding: 8px 10px; border-radius: 9px; border: 1.5px solid rgba(199, 125, 255, 0.72); background: #1e1142; color: #fff6cc; font-size: 12.5px; font-weight: 700; margin-top: 6px; outline: none; cursor: pointer; }',
      '#lyra-overlay .lyra-select:focus { border-color: #ffd54a; box-shadow: 0 0 0 2px rgba(255, 213, 74, 0.25); }',
      '#lyra-overlay .lyra-select option { background: #180d36; color: #f3e8ff; }',
      '#lyra-overlay .lyra-qty-wrap { display: flex; align-items: center; gap: 6px; margin-top: 8px; flex-wrap: wrap; }',
      '#lyra-overlay .lyra-ing-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(155px, 1fr)); gap: 6px; margin-top: 8px; }',
      '#lyra-overlay .lyra-ing-pill { display: flex; justify-content: space-between; align-items: center; padding: 6px 9px; border-radius: 8px; font-size: 11.5px; font-weight: 700; background: rgba(10, 8, 28, 0.85); border: 1px solid rgba(124, 247, 255, 0.25); }',
      '#lyra-overlay .lyra-ing-pill.short { border-color: rgba(255, 82, 119, 0.72); color: #ffb3c1; }',
      '#lyra-overlay .lyra-ing-pill.ok { border-color: rgba(125, 181, 86, 0.65); color: #d9ffbe; }',
      '#lyra-overlay .lyra-cd-bar { height: 7px; border-radius: 999px; background: rgba(255, 255, 255, 0.12); overflow: hidden; margin-top: 6px; }',
      '#lyra-overlay .lyra-cd-fill { height: 100%; background: linear-gradient(90deg, #c77dff, #ffd54a); transition: width 0.25s linear; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureModalDOM() {
    let ov = document.getElementById('lyra-overlay');
    if (ov) return ov;
    injectModalStyles();
    const host = document.getElementById('game-container') || document.body;
    ov = document.createElement('div');
    ov.className = 'overlay';
    ov.id = 'lyra-overlay';
    ov.innerHTML = [
      '<div class="glass-panel studio-modal">',
      '  <div class="modal-header">',
      '    <div>',
      '      <h2 class="soft-heading" style="margin:0;font-size:18px;color:#e0aaff;">Apprentice Lyra — Auto-Brew Studio</h2>',
      '      <div id="lyra-modal-sub" style="font-size:11.5px;color:rgba(206,224,240,0.78);margin-top:2px;">Choose any potion or let Lyra suggest a fresh brew. 80s rest between batches.</div>',
      '    </div>',
      '    <button class="neon-btn small magenta" id="btn-close-lyra">Close</button>',
      '  </div>',
      '  <div class="modal-body" id="lyra-modal-body"></div>',
      '</div>'
    ].join('');
    host.appendChild(ov);
    ov.querySelector('#btn-close-lyra').addEventListener('click', () => WitchApprentice.closeStudio());
    return ov;
  }

  const WitchApprentice = {
    state: loadState(),
    game: null,
    selectedPotionId: 'healing',
    batchCount: 1,
    suggestedId: null,
    statusMsg: '',
    refreshTimer: 0,

    getCooldownLeft() {
      return Math.max(0, Math.ceil((this.state.cooldownUntil - Date.now()) / 1000));
    },

    isNear(g) {
      if (!g || !g.level || g.level.id !== 'level1' || !g.player) return false;
      return Math.hypot(g.player.x - POS.x, g.player.y - POS.y) < 74;
    },

    pickRandomSuggestion(g, excludeId) {
      if (typeof POTION_RECIPES === 'undefined' || !POTION_RECIPES.length) return null;
      const owned = (g && g.potions) || {};
      const brewed = new Set(this.state.brewedIds || []);
      let pool = POTION_RECIPES.filter(r => !brewed.has(r.id) && !(owned[r.id] > 0) && r.id !== excludeId);
      if (!pool.length) {
        pool = POTION_RECIPES.filter(r => !brewed.has(r.id) && r.id !== excludeId);
      }
      if (!pool.length) {
        pool = POTION_RECIPES.filter(r => r.id !== excludeId);
      }
      if (!pool.length) return POTION_RECIPES[0].id;
      return pool[Math.floor(Math.random() * pool.length)].id;
    },

    openConversation(g) {
      this.game = g;
      g.mode = 'dialogue';
      const lines = [];
      const actions = [];

      if (!this.state.hired) {
        lines.push('Hi there! I am Lyra, Witch Morwenna\'s apprentice. Tired of stirring every single potion by hand?');
        lines.push('Give me ' + HIRE_GOLD + ' Gold and ' + HIRE_DIAMONDS + ' Diamonds once, and I will auto-brew any potion batch you ask for—or recommend new ones you have never tried!');
        const canAfford = g.gold >= HIRE_GOLD && g.diamonds >= HIRE_DIAMONDS;
        actions.push({
          label: canAfford ? ('Hire Lyra (' + HIRE_GOLD + 'G + ' + HIRE_DIAMONDS + '💎)') : ('Need ' + HIRE_GOLD + 'G + ' + HIRE_DIAMONDS + '💎'),
          style: canAfford ? 'gold' : '',
          fn: () => {
            if (g.gold < HIRE_GOLD || g.diamonds < HIRE_DIAMONDS) {
              g.showLumiHint('You need ' + HIRE_GOLD + ' Gold and ' + HIRE_DIAMONDS + ' Diamonds to hire Apprentice Lyra!');
              return;
            }
            g.gold -= HIRE_GOLD;
            g.diamonds -= HIRE_DIAMONDS;
            this.state.hired = true;
            saveState(this.state);
            if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
            g.addFloatingText(POS.x, POS.y - 68, 'Apprentice Lyra Hired!', '#ffd54a');
            g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
            g.saveProgress();
            g.closeDialogue();
            this.openStudio(g);
          }
        });
      } else {
        const cd = this.getCooldownLeft();
        if (cd > 0) {
          lines.push('Phew! My mini-cauldron is cooling down for ' + cd + 's—but you can still browse recipes or stock up on herbs right now!');
        } else {
          lines.push('Welcome back! My cauldron is warm and ready. Want me to auto-brew a batch or suggest a brand-new potion?');
        }
        actions.push({
          label: 'Open Auto-Brew Studio',
          style: 'lime',
          fn: () => { g.closeDialogue(); this.openStudio(g); }
        });
        actions.push({
          label: 'Chat with Lyra',
          style: '',
          fn: () => {
            const idx = (this.state.chatIdx || 0) % CHAT_LINES.length;
            this.state.chatIdx = idx + 1;
            saveState(this.state);
            g.dialogue.lines = [CHAT_LINES[idx]];
            g.dialogue.lineIdx = 0;
            g.dialogue.charIdx = 0;
            g.dialogue.charTimer = 0;
            document.getElementById('dialogue-text').textContent = '';
            g.renderDialogueActions();
          }
        });
      }

      g.dialogue = { active: true, npcId: 'lyra', lines, lineIdx: 0, charIdx: 0, charTimer: 0, actions };
      document.getElementById('dialogue-name').textContent = 'Apprentice Lyra';
      document.getElementById('dialogue-role').textContent = 'Auto-Brew Apprentice';
      document.getElementById('dialogue-text').textContent = '';
      g.renderDialogueActions();
      document.getElementById('dialogue-box').classList.add('active');
    },

    openStudio(g) {
      this.game = g;
      if (!this.suggestedId) this.suggestedId = this.pickRandomSuggestion(g, null);
      this.statusMsg = '';
      g.mode = 'lyra';
      ensureModalDOM().classList.add('active');
      this.renderStudio();
    },

    closeStudio() {
      const ov = document.getElementById('lyra-overlay');
      if (ov) ov.classList.remove('active');
      if (this.game && this.game.mode === 'lyra') {
        this.game.mode = 'playing';
        this.game.saveProgress();
      }
    },

    buyMissingIngredients(rec, count) {
      const g = this.game;
      if (!g || !rec) return;
      const need = getRecipeNeed(rec, count);
      let totalCost = 0;
      const toBuy = [];
      for (const [id, req] of Object.entries(need)) {
        const have = g.ingredients[id] || 0;
        if (have < req) {
          const diff = req - have;
          const info = getIngInfo(id);
          const unitCost = typeof info.cost === 'number' ? info.cost : 6;
          totalCost += diff * unitCost;
          toBuy.push([id, diff]);
        }
      }
      if (!toBuy.length) return;
      if (g.gold < totalCost) {
        this.statusMsg = 'Not enough Gold! You need ' + totalCost + 'G to buy the missing herbs (Have: ' + g.gold + 'G).';
        this.renderStudio();
        return;
      }
      g.gold -= totalCost;
      for (const [id, diff] of toBuy) {
        g.ingredients[id] = (g.ingredients[id] || 0) + diff;
      }
      if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.saveProgress();
      this.statusMsg = 'Bought missing ingredients for ' + totalCost + 'G! Ready to auto-brew.';
      this.renderStudio();
    },

    executeBatchBrew() {
      const g = this.game;
      if (!g || typeof POTION_RECIPES === 'undefined') return;
      const cd = this.getCooldownLeft();
      if (cd > 0) {
        this.statusMsg = 'Lyra is still resting her cauldron (' + cd + 's left)!';
        this.renderStudio();
        return;
      }
      const rec = POTION_RECIPES.find(r => r.id === this.selectedPotionId);
      if (!rec) return;

      const count = Math.max(1, Math.min(10, this.batchCount));
      const need = getRecipeNeed(rec, count);
      for (const [id, req] of Object.entries(need)) {
        if ((g.ingredients[id] || 0) < req) {
          this.statusMsg = 'Missing ingredients! Please buy or gather the missing herbs first.';
          this.renderStudio();
          return;
        }
      }

      // Deduct ingredients & grant potions
      for (const [id, req] of Object.entries(need)) {
        g.ingredients[id] -= req;
      }
      g.potions[rec.id] = (g.potions[rec.id] || 0) + count;
      if (!g.discoveredRecipes.includes(rec.id)) g.discoveredRecipes.push(rec.id);
      if (!this.state.brewedIds.includes(rec.id)) this.state.brewedIds.push(rec.id);

      // Start 80s cooldown
      this.state.cooldownUntil = Date.now() + COOLDOWN_SEC * 1000;
      saveState(this.state);

      // Refresh suggestion if player just brewed the suggested one
      if (this.suggestedId === rec.id) {
        this.suggestedId = this.pickRandomSuggestion(g, rec.id);
      }

      if (g.audio && g.audio.playBrewSuccess) g.audio.playBrewSuccess(true);
      g.addFloatingText(POS.x, POS.y - 68, 'Auto-Brewed ' + count + 'x ' + rec.name + '!', rec.color || '#ffd54a');
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        g.spawnParticle({ x: POS.x, y: POS.y - 26, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 25, r: 2.8, color: rec.color || '#c77dff', life: 0.6 });
      }
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.saveProgress();
      this.statusMsg = 'Success! Lyra brewed ' + count + 'x ' + rec.name + ' and added them to your Satchel. Resting for 80s.';
      this.renderStudio();
    },

    renderStudio() {
      const g = this.game;
      const body = document.getElementById('lyra-modal-body');
      const sub = document.getElementById('lyra-modal-sub');
      if (!g || !body || typeof POTION_RECIPES === 'undefined') return;

      const cd = this.getCooldownLeft();
      if (sub) {
        sub.textContent = 'Gold: ' + g.gold + ' • Diamonds: ' + g.diamonds + ' • ' + (cd > 0 ? ('Cauldron cooling: ' + cd + 's') : 'Ready to auto-brew!');
      }

      const sugRec = POTION_RECIPES.find(r => r.id === this.suggestedId) || POTION_RECIPES[0];
      const selRec = POTION_RECIPES.find(r => r.id === this.selectedPotionId) || POTION_RECIPES[0];
      const need = getRecipeNeed(selRec, this.batchCount);

      let missingCost = 0;
      let hasAll = true;
      const ingHtml = Object.entries(need).map(([id, req]) => {
        const info = getIngInfo(id);
        const have = g.ingredients[id] || 0;
        const ok = have >= req;
        if (!ok) {
          hasAll = false;
          missingCost += (req - have) * (typeof info.cost === 'number' ? info.cost : 6);
        }
        return '<div class="lyra-ing-pill ' + (ok ? 'ok' : 'short') + '">' +
          '<span><span class="dot-swatch" style="background:' + info.color + ';"></span>' + info.name + '</span>' +
          '<span>' + have + ' / ' + req + '</span></div>';
      }).join('');

      let html = '';

      // Cooldown status bar
      if (cd > 0) {
        const pct = Math.max(0, Math.min(100, Math.round((cd / COOLDOWN_SEC) * 100)));
        html += '<div class="lyra-card" style="border-color:rgba(255,213,74,0.6);">' +
          '<div class="lyra-row"><strong style="color:#ffd54a;font-size:12.5px;">⏳ Cauldron Cooldown: ' + cd + 's remaining</strong>' +
          '<span style="font-size:11px;opacity:0.8;">Next batch unlocks automatically</span></div>' +
          '<div class="lyra-cd-bar"><div class="lyra-cd-fill" style="width:' + pct + '%;"></div></div></div>';
      }

      // Status toast
      if (this.statusMsg) {
        html += '<div class="lyra-card" style="border-color:rgba(124,247,255,0.65);font-size:12px;font-weight:700;color:#d8f6ff;">' + this.statusMsg + '</div>';
      }

      // 1. Lyra's Random New Suggestion
      html += '<div class="lyra-card">' +
        '<div class="lyra-row">' +
        '  <span style="font-size:11px;font-weight:800;letter-spacing:0.06em;color:#ffd54a;text-transform:uppercase;">✦ Lyra\'s Random New Suggestion</span>' +
        '  <div style="display:flex;gap:6px;">' +
        '    <button class="neon-btn small" id="lyra-reroll">Suggest Another</button>' +
        '    <button class="neon-btn small lime" id="lyra-pick-sug">Choose This</button>' +
        '  </div>' +
        '</div>' +
        '<div style="margin-top:6px;font-size:13px;font-weight:800;color:#fff6cc;">' +
        '  <span class="dot-swatch" style="background:' + sugRec.color + ';"></span>' + sugRec.name +
        '</div>' +
        '<div style="font-size:11.5px;color:rgba(218,236,250,0.85);margin-top:3px;"><strong>Benefit:</strong> ' + sugRec.desc + '</div>' +
      '</div>';

      // 2. Choose Any Potion + Set Batch Count
      const brewedSet = new Set(this.state.brewedIds || []);
      const optionsHtml = POTION_RECIPES.map(r => {
        const own = g.potions[r.id] || 0;
        const tag = (!brewedSet.has(r.id) && own === 0) ? ' [NEW]' : (' (Owned: ' + own + ')');
        return '<option value="' + r.id + '"' + (r.id === selRec.id ? ' selected' : '') + '>' + r.name + tag + '</option>';
      }).join('');

      html += '<div class="lyra-card">' +
        '<div style="font-size:11px;font-weight:800;letter-spacing:0.06em;color:#7cf7ff;text-transform:uppercase;">Choose Potion &amp; Batch Count</div>' +
        '<select class="lyra-select" id="lyra-potion-select">' + optionsHtml + '</select>' +
        '<div style="font-size:11.5px;color:#d8f6ff;margin-top:6px;"><strong>Benefit:</strong> ' + selRec.desc + '</div>' +
        '<div class="lyra-qty-wrap">' +
        '  <span style="font-size:11.5px;font-weight:700;color:#ffd54a;">Quantity:</span>' +
        '  <button class="neon-btn small" id="lyra-qty-minus">-</button>' +
        '  <strong style="min-width:28px;text-align:center;font-size:13px;">' + this.batchCount + 'x</strong>' +
        '  <button class="neon-btn small" id="lyra-qty-plus">+</button>' +
        '  <button class="neon-btn small" data-lyra-q="1">1x</button>' +
        '  <button class="neon-btn small" data-lyra-q="3">3x</button>' +
        '  <button class="neon-btn small" data-lyra-q="5">5x</button>' +
        '</div>' +
        '<div style="font-size:11px;font-weight:700;color:rgba(206,224,240,0.78);margin-top:10px;">Required Ingredients for ' + this.batchCount + 'x ' + selRec.name + ':</div>' +
        '<div class="lyra-ing-list">' + ingHtml + '</div>' +
        '<div class="btn-row" style="margin-top:12px;margin-bottom:0;">' +
        (!hasAll
          ? '<button class="neon-btn small gold" id="lyra-buy-missing" ' + (g.gold >= missingCost ? '' : 'disabled') + '>Buy Missing Herbs (' + missingCost + 'G)</button>'
          : '') +
        '  <button class="neon-btn small lime" id="lyra-brew-btn" ' + ((cd > 0 || !hasAll) ? 'disabled' : '') + '>' +
        (cd > 0 ? ('Cooling Down (' + cd + 's)') : (!hasAll ? 'Need Ingredients First' : ('Auto-Brew ' + this.batchCount + 'x ' + selRec.name))) +
        '  </button>' +
        '</div>' +
      '</div>';

      body.innerHTML = html;

      // Bind events
      body.querySelector('#lyra-reroll').addEventListener('click', () => {
        this.suggestedId = this.pickRandomSuggestion(g, this.suggestedId);
        this.renderStudio();
      });
      body.querySelector('#lyra-pick-sug').addEventListener('click', () => {
        this.selectedPotionId = sugRec.id;
        this.statusMsg = 'Selected ' + sugRec.name + '!';
        this.renderStudio();
      });
      body.querySelector('#lyra-potion-select').addEventListener('change', (e) => {
        this.selectedPotionId = e.target.value;
        this.statusMsg = '';
        this.renderStudio();
      });
      body.querySelector('#lyra-qty-minus').addEventListener('click', () => {
        this.batchCount = Math.max(1, this.batchCount - 1);
        this.renderStudio();
      });
      body.querySelector('#lyra-qty-plus').addEventListener('click', () => {
        this.batchCount = Math.min(10, this.batchCount + 1);
        this.renderStudio();
      });
      body.querySelectorAll('[data-lyra-q]').forEach(btn => btn.addEventListener('click', () => {
        this.batchCount = parseInt(btn.getAttribute('data-lyra-q'), 10) || 1;
        this.renderStudio();
      }));
      const buyBtn = body.querySelector('#lyra-buy-missing');
      if (buyBtn) buyBtn.addEventListener('click', () => this.buyMissingIngredients(selRec, this.batchCount));
      const brewBtn = body.querySelector('#lyra-brew-btn');
      if (brewBtn) brewBtn.addEventListener('click', () => this.executeBatchBrew());
    },

    update(g, dt) {
      this.game = g;
      if (g.mode === 'lyra') {
        const cd = this.getCooldownLeft();
        this.refreshTimer += dt;
        if (this.refreshTimer >= 0.5) {
          this.refreshTimer = 0;
          const sel = document.getElementById('lyra-potion-select');
          const selectFocused = sel && document.activeElement === sel;
          if (cd > 0) {
            this._wasCooling = true;
            if (!selectFocused) this.renderStudio();
          } else if (this._wasCooling) {
            this._wasCooling = false;
            this.renderStudio();
          }
        }
      }
      if (g.mode === 'dialogue' && g.dialogue && g.dialogue.active && g.dialogue.npcId === 'lyra') {
        const c = document.getElementById('dialogue-portrait');
        if (c) {
          const ctx = c.getContext('2d');
          ctx.clearRect(0, 0, c.width, c.height);
          drawLyraSprite(ctx, c.width / 2, c.height - 6, g.time || 0, 1, 1.05, this.getCooldownLeft() > 0);
        }
      }
    },

    drawWorld(g, ctx, t) {
      if (!g || !g.level || g.level.id !== 'level1') return;
      const cd = this.getCooldownLeft();
      const face = (g.player && g.player.x >= POS.x) ? 1 : -1;
      drawLyraSprite(ctx, POS.x, POS.y, t, face, 1, cd > 0);

      // Overhead marker or cooldown badge
      const my = POS.y - 72 + Math.sin(t * 3.4) * 2.5;
      ctx.save();
      ctx.textAlign = 'center';
      if (!this.state.hired) {
        ctx.fillStyle = '#ffd54a';
        ctx.font = '800 13px "Trebuchet MS", sans-serif';
        g.queueLabel(ctx, '✦ Auto-Brew', POS.x, my);
      } else if (cd > 0) {
        ctx.fillStyle = '#ffca28';
        ctx.font = '800 11px "Trebuchet MS", sans-serif';
        g.queueLabel(ctx, '⏳ ' + cd + 's', POS.x, my);
      } else {
        ctx.fillStyle = '#7cf7ff';
        ctx.font = '800 12px "Trebuchet MS", sans-serif';
        g.queueLabel(ctx, '⚗ Ready', POS.x, my);
      }

      if (g.mode === 'playing' && this.isNear(g)) {
        ctx.fillStyle = '#e0aaff';
        ctx.font = '700 11.5px "Trebuchet MS", sans-serif';
        const lbl = this.state.hired ? (g.promptKey() + ' Apprentice Lyra (Auto-Brew)') : (g.promptKey() + ' Talk to Apprentice Lyra');
        g.queueLabel(ctx, lbl, POS.x, POS.y - 90);
      }
      ctx.restore();
    }
  };

  window.WitchApprentice = WitchApprentice;

  // Hook Game.prototype methods safely
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function (dt) {
        const res = origUpdate.apply(this, arguments);
        WitchApprentice.update(this, typeof dt === 'number' ? Math.min(dt, 0.05) : 0.016);
        return res;
      };
    }

    const origInteract = Game.prototype.handleInteract;
    if (typeof origInteract === 'function') {
      Game.prototype.handleInteract = function () {
        if (this.mode === 'playing' && WitchApprentice.isNear(this)) {
          WitchApprentice.openConversation(this);
          return;
        }
        return origInteract.apply(this, arguments);
      };
    }

    const origHasNear = Game.prototype.hasNearbyInteract;
    if (typeof origHasNear === 'function') {
      Game.prototype.hasNearbyInteract = function () {
        if (WitchApprentice.isNear(this)) return true;
        return origHasNear.apply(this, arguments);
      };
    }

    const origPause = Game.prototype.togglePause;
    if (typeof origPause === 'function') {
      Game.prototype.togglePause = function () {
        if (this.mode === 'lyra') {
          WitchApprentice.closeStudio();
          return;
        }
        return origPause.apply(this, arguments);
      };
    }
  }
})();
