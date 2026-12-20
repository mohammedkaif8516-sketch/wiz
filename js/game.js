'use strict';

// =========================================================================
// 9. MAIN GAME ENGINE (STAGE 1-4: POTIONS + HATCHERY + DRAGONS)
// =========================================================================
class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.audio = new AudioEngine();
    this.input = new InputManager();
    this.ui = new UIManager();

    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.graphicsLow = false;
    this.manualGraphicsOverride = false;
    this.fpsFrames = 0;
    this.fpsTimer = 0;
    this.lowFpsStreak = 0;

    this.mode = 'title';
    this.time = 0;
    this.lastTime = 0;
    this.gold = 0;
    this.diamonds = 0;
    this.selectedSpellIdx = 0;
    this.shrinkHintShown = false;

    // Stage 3: Ingredients & Potions
    this.ingredients = {
      glowmoss: 2, fireBlossom: 1, frostPetal: 1, stormFeather: 0, moonDew: 2, dragonScale: 0
    };
    this.potions = { healing: 1, glow: 1 };
    this.discoveredRecipes = ['healing', 'glow'];
    this.potionModalTab = 'satchel';
    this.atWitchHut = false;
    this.cauldronSlots = [];
    this.brewGame = {
      active: false, cursor: 0, dir: 1, hits: 0, attempts: 0, maxAttempts: 2,
      color: PALETTE.cyan, bubbles: [], resultMsg: ''
    };

    // Stage 4: Eggs, Dragons, Missions & Codex
    this.eggs = [{ id: 'egg_starter', type: 'forest' }];
    this.dragons = [];
    this.activeDragonId = null;
    this.discoveredDragons = {}; // typeId -> highest stage reached
    this.hatcheryTab = 'nests';
    this.selectedEggIdx = 0;
    this.hatchAnim = { active: false, timer: 0, type: 'forest', msg: '' };
    this.missionRefreshTimer = 0;

    // Stage 5: Home Village, Quests, Living Trees, NPCs & Double Jump
    this.quests = { active: [], completed: [] };
    this.livingTrees = [
      { id: 'plot_west', x: 245, y: 610, stage: 0, harvestCooldown: 0 },
      { id: 'plot_mid',  x: 645, y: 610, stage: 0, harvestCooldown: 0 },
      { id: 'plot_east', x: 1590, y: 610, stage: 0, harvestCooldown: 0 }
    ];
    this.rescuedPip = false;
    this.doubleJumpUnlocked = false;
    this.unlockedLevels = ['level1'];
    this.clearedLevels = [];
    this.openerStep = 0;
    this.resetConfirmArmed = false;
    this.tutorialStep = 0;
    this.tutorialSeen = false;
    this.dialogue = {
      active: false, npcId: 'oakhart', lines: [], lineIdx: 0,
      charIdx: 0, charTimer: 0, actions: []
    };

    this.diamondFlash = 0;
    this.hurtFlash = 0;
    this.hitStop = 0;
    this.slowMo = 0;
    this.camera = { x: 0, y: 0, shake: 0 };

    this.particles = [];
    this.floatingTexts = [];
    this.spells = [];
    this.enemyProjectiles = [];
    this.lootDrops = [];

    this.stars = Array.from({ length: 50 }, () => ({
      x: Math.random(), y: Math.random() * 0.60,
      r: 0.7 + Math.random() * 1.5, phase: Math.random() * Math.PI * 2, speed: 0.9 + Math.random() * 1.4
    }));
    this.fireflies = Array.from({ length: GLOW_SETTINGS.fireflyCount }, () => ({
      x: Math.random() * 3000, y: 120 + Math.random() * 500,
      depth: 0.45 + Math.random() * 0.75, phase: Math.random() * Math.PI * 2
    }));
    this.birds = Array.from({ length: 5 }, (_, i) => ({
      x: i * 360 + Math.random() * 140, y: 85 + Math.random() * 125,
      speed: 20 + Math.random() * 14, phase: Math.random() * Math.PI * 2
    }));

    this.loadLevel('level1');
    this.restoreProgress();
  }

  getActiveDragon() {
    return this.dragons.find(d => d.id === this.activeDragonId && !d.mission) || null;
  }

  saveProgress() {
    try {
      const data = {
        levelId: this.level.id,
        gold: this.gold,
        diamonds: this.diamonds,
        hp: this.player.hp,
        mana: Math.round(this.player.mana),
        activeSpawn: this.activeSpawn,
        activeCheckpoints: this.checkpoints.filter(c => c.active).map(c => c.id),
        graphicsLow: this.graphicsLow,
        ingredients: this.ingredients,
        potions: this.potions,
        discoveredRecipes: this.discoveredRecipes,
        eggs: this.eggs,
        dragons: this.dragons,
        activeDragonId: this.activeDragonId,
        discoveredDragons: this.discoveredDragons,
        quests: this.quests,
        livingTrees: this.livingTrees.map(t => ({ id: t.id, stage: t.stage })),
        rescuedPip: this.rescuedPip,
        doubleJumpUnlocked: this.doubleJumpUnlocked,
        maxHp: this.player.maxHp,
        unlockedLevels: this.unlockedLevels,
        clearedLevels: this.clearedLevels,
        tutorialSeen: this.tutorialSeen,
        openerStep: this.openerStep
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  restoreProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.gold === 'number') this.gold = data.gold;
      if (typeof data.diamonds === 'number') this.diamonds = data.diamonds;
      if (data.activeSpawn && typeof data.activeSpawn.x === 'number') {
        this.activeSpawn = { x: data.activeSpawn.x, y: data.activeSpawn.y };
        this.player.x = this.activeSpawn.x;
        this.player.y = this.activeSpawn.y - 30;
      }
      if (Array.isArray(data.activeCheckpoints)) {
        this.checkpoints.forEach(cp => {
          if (data.activeCheckpoints.includes(cp.id)) cp.active = true;
        });
      }
      if (typeof data.hp === 'number' && data.hp > 0) this.player.hp = Math.min(this.player.maxHp, data.hp);
      if (typeof data.graphicsLow === 'boolean') {
        this.graphicsLow = data.graphicsLow;
        this.manualGraphicsOverride = true;
      }
      if (data.ingredients && typeof data.ingredients === 'object') this.ingredients = { ...this.ingredients, ...data.ingredients };
      if (data.potions && typeof data.potions === 'object') this.potions = { ...this.potions, ...data.potions };
      if (Array.isArray(data.discoveredRecipes)) this.discoveredRecipes = Array.from(new Set(['healing', 'glow', ...data.discoveredRecipes]));
      if (Array.isArray(data.eggs)) this.eggs = data.eggs;
      if (Array.isArray(data.dragons)) this.dragons = data.dragons;
      if (typeof data.activeDragonId === 'string') this.activeDragonId = data.activeDragonId;
      if (data.discoveredDragons && typeof data.discoveredDragons === 'object') this.discoveredDragons = data.discoveredDragons;
      if (data.quests && Array.isArray(data.quests.active) && Array.isArray(data.quests.completed)) this.quests = data.quests;
      if (Array.isArray(data.livingTrees)) {
        data.livingTrees.forEach(sv => {
          const plot = this.livingTrees.find(p => p.id === sv.id);
          if (plot && typeof sv.stage === 'number') plot.stage = EASING.clamp(sv.stage, 0, 3);
        });
      }
      if (typeof data.rescuedPip === 'boolean') this.rescuedPip = data.rescuedPip;
      if (typeof data.doubleJumpUnlocked === 'boolean') this.doubleJumpUnlocked = data.doubleJumpUnlocked;
      if (typeof data.maxHp === 'number' && data.maxHp >= 5) {
        this.player.maxHp = data.maxHp;
        this.player.hp = Math.min(this.player.maxHp, this.player.hp);
      }
      if (Array.isArray(data.unlockedLevels)) this.unlockedLevels = Array.from(new Set(['level1', ...data.unlockedLevels]));
      if (Array.isArray(data.clearedLevels)) this.clearedLevels = Array.from(new Set(data.clearedLevels));
      if (typeof data.tutorialSeen === 'boolean') this.tutorialSeen = data.tutorialSeen;
      if (typeof data.openerStep === 'number') this.openerStep = data.openerStep;
      else if (this.dragons.length > 0 || this.quests.completed.length > 0) this.openerStep = 3;
      this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
      this.updateQuestTracker();
      this.syncUxBadges();
    } catch (_) {}
  }

  setGraphicsLow(isLow, isAuto = false) {
    if (this.graphicsLow === isLow) return;
    this.graphicsLow = isLow;
    SpriteCache.build(this.graphicsLow);
    const btn = document.getElementById('btn-graphics');
    if (btn) btn.textContent = this.graphicsLow ? 'Graphics: Low' : 'Graphics: High';
    const note = document.getElementById('perf-status-note');
    if (note && isAuto) note.textContent = 'Performance mode enabled automatically for smoother FPS.';
    this.saveProgress();
  }

  loadLevel(id) {
    const prevMaxHp = this.player ? this.player.maxHp : 5;
    this.level = LEVELS[id] || LEVELS.level1;
    if (!this.unlockedLevels.includes(this.level.id)) this.unlockedLevels.push(this.level.id);
    this.collectibles = this.level.collectibles.map((c, idx) => ({ ...c, id: idx, collected: false, phase: idx * 0.65 }));
    this.checkpoints = this.level.checkpoints.map(cp => ({ ...cp, active: false }));
    this.activeSpawn = { x: this.level.spawn.x, y: this.level.spawn.y };
    this.enemies = this.level.enemies.map((e, idx) => new Enemy(e, idx));
    this.miniBoss = this.level.miniBoss ? new MiniBoss(this.level.miniBoss) : null;

    this.player = new Player(this.activeSpawn.x, this.activeSpawn.y);
    this.player.maxHp = prevMaxHp;
    this.player.hp = prevMaxHp;
    this.audio.setZoneMood(this.level.zone);
    this.lumi = new FairyLumi(this.activeSpawn.x - 40, this.activeSpawn.y - 45);
    this.dragonCompanion = new DragonCompanion(this.activeSpawn.x + 40, this.activeSpawn.y - 60);
    this.particles = [];
    this.floatingTexts = [];
    this.spells = [];
    this.enemyProjectiles = [];
    this.lootDrops = [];

    document.getElementById('boss-bar').classList.remove('visible');
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.ui.renderSpellBar(this.selectedSpellIdx, (i) => this.selectSpell(i));
  }

  respawnAtCheckpoint() {
    this.player.x = this.activeSpawn.x;
    this.player.y = this.activeSpawn.y - 40;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.hp = this.player.maxHp;
    this.player.mana = this.player.maxMana;
    this.player.invuln = 1.5;
    this.enemyProjectiles = [];
    this.mode = 'playing';
    document.getElementById('gameover-overlay').classList.remove('active');
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.showLumiHint('Restored at your Starlight Checkpoint!');
  }

  selectSpell(idx) {
    this.selectedSpellIdx = EASING.clamp(idx, 0, SPELLS.length - 1);
    this.ui.renderSpellBar(this.selectedSpellIdx, (i) => this.selectSpell(i));
  }

  castActiveSpell() {
    if (this.mode !== 'playing') return;
    const sp = SPELLS[this.selectedSpellIdx];
    if (this.player.mana < sp.mana) {
      this.showLumiHint('Not enough mana! Grab glowing Mana Crystals or wait a moment.');
      return;
    }

    this.audio.init();
    this.audio.playSpell(sp.id);
    this.player.mana -= sp.mana;
    this.player.castCharge = 0.24;
    this.ui.updateManaOnly(this.player);
    if (this.openerStep === 2) {
      this.openerStep = 3;
      this.addFloatingText(this.player.x, this.player.y - 66, 'Basics Mastered!', PALETTE.lime);
      this.saveProgress();
    }

    const sx = this.player.x + this.player.facing * 24;
    const sy = this.player.y - 24 * this.player.getScale();
    const comp = this.getActiveDragon();
    const compBonus = (comp && (comp.type === 'fire' || comp.type === 'golden')) ? 1 : 0;
    const bonusDmg = (this.player.buffs.firePower > 0 ? 1 : 0) + compBonus;

    if (sp.id === 'frostShield') {
      this.player.shieldActive = true;
      this.addFloatingText(this.player.x, this.player.y - 54, 'Frost Shield!', PALETTE.frost);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        this.spawnParticle({ x: this.player.x, y: sy, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85, r: 2.4, color: PALETTE.frost, life: 0.42 });
      }
      return;
    }

    if (sp.id === 'fireBurst') {
      this.camera.shake = 5;
      [-1, 1].forEach(dir => {
        this.spells.push({
          id: sp.id, x: this.player.x + dir * 20, y: sy,
          vx: dir * 470, vy: 0, dmg: sp.dmg + bonusDmg, color: sp.color, life: 0.95
        });
      });
      this.spawnParticle({ x: this.player.x, y: sy, r: 9, color: PALETTE.fire, life: 0.34, ring: true });
      return;
    }

    this.spells.push({
      id: sp.id, x: sx, y: sy,
      vx: this.player.facing * (sp.id === 'vineGrab' ? 430 : 540),
      vy: 0, dmg: sp.dmg + bonusDmg, color: sp.color, life: sp.id === 'vineGrab' ? 0.65 : 1.25
    });
  }

  // -----------------------------------------------------------------------
  // STAGE 3: POTION SATCHEL & WITCH'S CAULDRON
  // -----------------------------------------------------------------------
  isNearWitchHut() {
    const h = this.level.witchHut;
    return !!(h && Math.hypot(this.player.x - h.cauldronX, this.player.y - h.cauldronY) < 135);
  }

  isNearHatcheryArch() {
    const s = this.level.hatcherySpot;
    return !!(s && Math.hypot(this.player.x - s.x, this.player.y - s.y) < 95);
  }

  openPotionModal(tab = 'satchel') {
    if (this.mode !== 'playing' && this.mode !== 'potion' && this.mode !== 'hatchery') return;
    document.getElementById('hatchery-overlay').classList.remove('active');
    this.atWitchHut = this.isNearWitchHut();
    this.potionModalTab = tab;
    this.mode = 'potion';
    this.brewGame.active = false;
    this.brewGame.resultMsg = '';
    document.getElementById('potion-overlay').classList.add('active');
    this.renderPotionModal();
  }

  closePotionModal() {
    if (this.mode !== 'potion') return;
    this.brewGame.active = false;
    this.mode = 'playing';
    document.getElementById('potion-overlay').classList.remove('active');
    this.syncUxBadges();
    this.saveProgress();
  }

  drinkPotion(potionId) {
    if (!this.potions[potionId] || this.potions[potionId] <= 0) return;
    const rec = POTION_RECIPES.find(r => r.id === potionId);
    if (!rec) return;

    this.potions[potionId]--;
    this.audio.init();
    this.audio.playDrink();

    let msg = `Drank ${rec.name}!`;
    if (potionId === 'healing') { this.player.hp = Math.min(this.player.maxHp, this.player.hp + 3); msg = '+3 Hearts Restored!'; }
    else if (potionId === 'glow') { this.player.buffs.glow = 45; msg = 'Lumi\'s Light Expanded (45s)!'; }
    else if (potionId === 'fire') { this.player.buffs.firePower = 25; msg = 'Spell Damage +1 (25s)!'; }
    else if (potionId === 'frost') { this.player.shieldActive = true; this.player.mana = Math.min(this.player.maxMana, this.player.mana + 40); msg = 'Frost Shield + 40 Mana!'; }
    else if (potionId === 'storm') { this.player.buffs.stormJump = 25; msg = 'Storm Jump Active (25s)!'; }
    else if (potionId === 'featherfall') { this.player.buffs.featherfall = 35; msg = 'Featherfall Gliding (35s)!'; }
    else if (potionId === 'shrink') { this.player.buffs.shrink = 30; msg = 'Shrunk to Tiny Size (30s)!'; }
    else if (potionId === 'speed') { this.player.buffs.speed = 25; msg = 'Speed Boost Active (25s)!'; }
    else if (potionId === 'goldenElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 8; msg = 'Golden Elixir: Full Restore & Aura!'; }

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      this.spawnParticle({ x: this.player.x, y: this.player.y - 24, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 20, r: 2.6, color: rec.color, life: 0.55 });
    }
    this.addFloatingText(this.player.x, this.player.y - 54, msg, rec.color);
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.saveProgress();
    this.closePotionModal();
  }

  startBrewMiniGame() {
    if (!this.atWitchHut || this.cauldronSlots.length < 2 || this.brewGame.active) return;
    const rec = matchRecipe(this.cauldronSlots);
    this.brewGame.active = true;
    this.brewGame.cursor = 0.08;
    this.brewGame.dir = 1;
    this.brewGame.hits = 0;
    this.brewGame.attempts = 0;
    this.brewGame.color = rec ? rec.color : PALETTE.purple;
    this.brewGame.resultMsg = 'Tap STIR (or Space) when the star enters the green sweet spot!';
    this.audio.init();
    this.audio.playBubble();
    this.renderPotionModal();
  }

  triggerStir() {
    if (!this.brewGame.active) return;
    this.brewGame.attempts++;
    const inSweet = this.brewGame.cursor >= 0.35 && this.brewGame.cursor <= 0.65;
    if (inSweet) {
      this.brewGame.hits++;
      this.audio.playTone(680 + this.brewGame.hits * 180, 0.2, 'triangle', 0.12);
    } else {
      this.audio.playBubble();
    }
    if (this.brewGame.attempts >= this.brewGame.maxAttempts) {
      this.finishBrewMiniGame();
    } else {
      this.brewGame.resultMsg = inSweet ? 'Nice stir! One more sweet-spot stir for a Masterwork bonus!' : 'Bubble splash! Try one more stir!';
      const msgEl = document.getElementById('brew-status-msg');
      if (msgEl) msgEl.textContent = this.brewGame.resultMsg;
    }
  }

  finishBrewMiniGame() {
    this.brewGame.active = false;
    for (const id of this.cauldronSlots) {
      if (this.ingredients[id] > 0) this.ingredients[id]--;
    }
    const rec = matchRecipe(this.cauldronSlots);
    const isMasterwork = this.brewGame.hits >= 2;
    this.cauldronSlots = [];

    if (rec) {
      const qty = isMasterwork ? 2 : 1;
      this.potions[rec.id] = (this.potions[rec.id] || 0) + qty;
      const isNew = !this.discoveredRecipes.includes(rec.id);
      if (isNew) this.discoveredRecipes.push(rec.id);
      this.audio.playBrewSuccess(isMasterwork);
      this.brewGame.resultMsg = `${isNew ? 'New Recipe Discovered! ' : ''}${isMasterwork ? 'Masterwork! ' : ''}Brewed ${qty}x ${rec.name}!`;
    } else {
      this.player.mana = Math.min(this.player.maxMana, this.player.mana + 20);
      this.ui.updateManaOnly(this.player);
      this.audio.playBubble();
      this.brewGame.resultMsg = 'Sparkling Fizz! Unknown mix restored +20 Mana. Try pairing herbs with Moon Dew!';
    }
    this.saveProgress();
    this.renderPotionModal();
  }

  renderPotionModal() {
    const titleEl = document.getElementById('potion-modal-title');
    const subEl = document.getElementById('potion-modal-sub');
    const bodyEl = document.getElementById('potion-modal-body');

    document.getElementById('tab-satchel').classList.toggle('active', this.potionModalTab === 'satchel');
    document.getElementById('tab-cauldron').classList.toggle('active', this.potionModalTab === 'cauldron');
    document.getElementById('tab-recipes').classList.toggle('active', this.potionModalTab === 'recipes');

    if (this.potionModalTab === 'satchel') {
      titleEl.textContent = 'Potion Satchel';
      subEl.textContent = this.atWitchHut ? 'At Witch Morwenna\'s Hut — switch to Cauldron to brew!' : 'Drink potions anytime, or visit Witch Morwenna\'s Hut to brew.';
      const owned = POTION_RECIPES.filter(r => (this.potions[r.id] || 0) > 0);
      let html = '';
      if (owned.length === 0) {
        html += `<div class="item-card" style="margin-bottom:12px;"><div class="item-desc">No potions brewed yet! Gather herbs and visit Witch Morwenna's Hut.</div></div>`;
      } else {
        html += `<div class="grid-cards" style="margin-bottom:14px;">`;
        for (const r of owned) {
          const matchingEgg = this.eggs.find(e => DRAGON_TYPES[e.type] && DRAGON_TYPES[e.type].hatchPotion === r.id);
          const eggTag = matchingEgg ? `<div class="egg-need-badge">Needed for ${DRAGON_TYPES[matchingEgg.type].title} Egg</div>` : '';
          html += `<div class="item-card">
            <div>
              <div class="item-title"><span><span class="dot-swatch" style="background:${r.color};"></span>${r.name}</span><span style="color:${PALETTE.gold};">x${this.potions[r.id]}</span></div>
              <div class="item-desc" style="margin-top:4px;">${r.desc}</div>
              ${eggTag}
            </div>
            <button class="neon-btn small lime" data-drink="${r.id}">Drink Potion</button>
          </div>`;
        }
        html += `</div>`;
      }
      html += `<div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${PALETTE.cyan};margin-bottom:7px;">Gathered Ingredients</div><div class="ing-grid">`;
      for (const ing of Object.values(INGREDIENTS)) {
        html += `<div class="item-card" style="padding:7px 10px;flex-direction:row;align-items:center;">
          <span style="font-size:12px;font-weight:700;"><span class="dot-swatch" style="background:${ing.color};"></span>${ing.name}</span>
          <span style="font-size:12.5px;font-weight:800;color:${PALETTE.gold};">x${this.ingredients[ing.id] || 0}</span>
        </div>`;
      }
      html += `</div>`;
      bodyEl.innerHTML = html;
      bodyEl.querySelectorAll('[data-drink]').forEach(btn => btn.addEventListener('click', () => this.drinkPotion(btn.getAttribute('data-drink'))));
    } else if (this.potionModalTab === 'cauldron') {
      titleEl.textContent = 'Witch Morwenna\'s Cauldron';
      subEl.textContent = this.atWitchHut ? 'Toss 2 or 3 ingredients into the cauldron and stir on the sweet spot!' : 'Walk to Witch Morwenna\'s Hut in the central Forest Clearing to brew.';
      const matched = this.cauldronSlots.length >= 2 ? matchRecipe(this.cauldronSlots) : null;
      const previewText = this.cauldronSlots.length < 2 ? 'Add 2–3 ingredients to begin brewing'
        : (matched && this.discoveredRecipes.includes(matched.id)) ? `Known Recipe: ${matched.name}` : '??? Experimenting (New Discovery Possible!)';
      const usedMap = {};
      for (const id of this.cauldronSlots) usedMap[id] = (usedMap[id] || 0) + 1;

      let html = `<div class="studio-layout"><div class="stage-box">
          <canvas id="cauldron-canvas" width="230" height="130"></canvas>
          <div style="font-size:12px;font-weight:700;color:${PALETTE.diamond};margin-bottom:8px;" id="brew-status-msg">${this.brewGame.resultMsg || previewText}</div>`;
      if (this.brewGame.active) {
        html += `<div class="stir-bar-wrap"><div class="stir-track"><div class="stir-sweet"></div>
            <div class="stir-cursor" id="stir-cursor" style="left:${Math.round(this.brewGame.cursor * 100)}%;"></div></div>
            <button class="neon-btn gold" id="btn-stir" style="width:100%;">STIR CAULDRON! (${this.brewGame.attempts}/${this.brewGame.maxAttempts})</button></div>`;
      } else {
        html += `<div class="slot-row">`;
        for (let i = 0; i < 3; i++) {
          const id = this.cauldronSlots[i];
          const ing = id ? INGREDIENTS[id] : null;
          html += `<button class="brew-slot ${ing ? 'filled' : ''}" data-remove-slot="${i}">${ing ? `<span><span class="dot-swatch" style="background:${ing.color};"></span>${ing.name}</span>` : (i === 2 ? 'Optional 3rd' : `Slot ${i + 1}`)}</button>`;
        }
        html += `</div><div class="btn-row" style="margin-bottom:0;">
            <button class="neon-btn small lime" id="btn-start-brew" ${(!this.atWitchHut || this.cauldronSlots.length < 2) ? 'disabled' : ''}>Brew Potion</button>
            <button class="neon-btn small" id="btn-clear-slots" ${this.cauldronSlots.length === 0 ? 'disabled' : ''}>Clear</button>
          </div>`;
      }
      html += `</div><div><div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${PALETTE.lime};margin-bottom:8px;">Tap Ingredients to Add</div><div class="ing-grid">`;
      for (const ing of Object.values(INGREDIENTS)) {
        const avail = (this.ingredients[ing.id] || 0) - (usedMap[ing.id] || 0);
        const dis = !this.atWitchHut || this.brewGame.active || this.cauldronSlots.length >= 3 || avail <= 0;
        html += `<button class="ing-btn" data-add-ing="${ing.id}" ${dis ? 'disabled' : ''}>
          <span><span class="dot-swatch" style="background:${ing.color};"></span>${ing.name}</span>
          <span style="color:${PALETTE.gold};">x${avail}</span></button>`;
      }
      html += `</div></div></div>`;
      bodyEl.innerHTML = html;

      bodyEl.querySelectorAll('[data-add-ing]').forEach(btn => btn.addEventListener('click', () => {
        if (this.cauldronSlots.length < 3) { this.cauldronSlots.push(btn.getAttribute('data-add-ing')); this.brewGame.resultMsg = ''; this.audio.playBubble(); this.renderPotionModal(); }
      }));
      bodyEl.querySelectorAll('[data-remove-slot]').forEach(btn => btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-remove-slot'), 10);
        if (idx < this.cauldronSlots.length) { this.cauldronSlots.splice(idx, 1); this.renderPotionModal(); }
      }));
      const brewBtn = document.getElementById('btn-start-brew');
      if (brewBtn) brewBtn.addEventListener('click', () => this.startBrewMiniGame());
      const clearBtn = document.getElementById('btn-clear-slots');
      if (clearBtn) clearBtn.addEventListener('click', () => { this.cauldronSlots = []; this.renderPotionModal(); });
      const stirBtn = document.getElementById('btn-stir');
      if (stirBtn) stirBtn.addEventListener('click', () => this.triggerStir());
    } else {
      titleEl.textContent = 'Grimoire Recipes & Witch Shop';
      subEl.textContent = `Gold: ${this.gold} • Discover recipes by experimenting or learn them from Witch Morwenna.`;
      let html = `<div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${PALETTE.gold};margin-bottom:8px;">Witch Morwenna's Herb Shop ${this.atWitchHut ? '(Open)' : '(Visit Hut to Buy)'}</div><div class="ing-grid" style="margin-bottom:14px;">`;
      for (const ing of Object.values(INGREDIENTS)) {
        const canBuy = this.atWitchHut && this.gold >= ing.cost;
        html += `<div class="item-card" style="padding:8px 10px;flex-direction:row;align-items:center;gap:6px;">
          <div><div style="font-size:12px;font-weight:700;"><span class="dot-swatch" style="background:${ing.color};"></span>${ing.name} <span style="opacity:0.65;">(x${this.ingredients[ing.id] || 0})</span></div>
          <div style="font-size:10.5px;color:${PALETTE.gold};">${ing.cost} Gold</div></div>
          <button class="neon-btn small gold" data-buy-ing="${ing.id}" ${canBuy ? '' : 'disabled'}>Buy</button></div>`;
      }
      html += `</div><div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${PALETTE.cyan};margin-bottom:8px;">Potion Recipes (${this.discoveredRecipes.length}/${POTION_RECIPES.length} Discovered)</div><div class="grid-cards">`;
      for (const r of POTION_RECIPES) {
        const known = this.discoveredRecipes.includes(r.id);
        const ingNames = r.ingredients.map(id => INGREDIENTS[id].name).join(' + ');
        html += `<div class="item-card"><div>
            <div class="item-title"><span><span class="dot-swatch" style="background:${r.color};"></span>${r.name}</span>
            <span style="font-size:10.5px;color:${known ? PALETTE.lime : PALETTE.purple};">${known ? 'Known' : 'Locked'}</span></div>
            <div class="item-desc" style="margin-top:4px;">${r.desc}</div>
            <div style="font-size:11px;margin-top:5px;color:${known ? PALETTE.diamond : 'rgba(200,215,230,0.72)'};">${known ? `Mix: ${ingNames}` : `Hint: ${r.ingredients.map(id => `<span class="dot-swatch" style="background:${INGREDIENTS[id].color};margin-right:3px;"></span>`).join('+ ')} (${r.ingredients.length} herbs)`}</div>
          </div>`;
        if (known && this.atWitchHut) html += `<button class="neon-btn small" data-load-rec="${r.id}">Load in Cauldron</button>`;
        else if (!known) html += `<button class="neon-btn small gold" data-learn-rec="${r.id}" ${this.gold >= 5 ? '' : 'disabled'}>Learn Recipe (5 Gold)</button>`;
        html += `</div>`;
      }
      html += `</div>`;
      bodyEl.innerHTML = html;

      bodyEl.querySelectorAll('[data-buy-ing]').forEach(btn => btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-buy-ing');
        const ing = INGREDIENTS[id];
        if (this.atWitchHut && ing && this.gold >= ing.cost) {
          this.gold -= ing.cost; this.ingredients[id] = (this.ingredients[id] || 0) + 1;
          this.audio.playPickup(false); this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
          this.saveProgress(); this.renderPotionModal();
        }
      }));
      bodyEl.querySelectorAll('[data-learn-rec]').forEach(btn => btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-learn-rec');
        if (this.gold >= 5 && !this.discoveredRecipes.includes(id)) {
          this.gold -= 5; this.discoveredRecipes.push(id);
          this.audio.playBrewSuccess(false); this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
          this.saveProgress(); this.renderPotionModal();
        }
      }));
      bodyEl.querySelectorAll('[data-load-rec]').forEach(btn => btn.addEventListener('click', () => {
        const rec = POTION_RECIPES.find(r => r.id === btn.getAttribute('data-load-rec'));
        if (!rec) return;
        const need = {};
        rec.ingredients.forEach(i => need[i] = (need[i] || 0) + 1);
        const hasAll = Object.entries(need).every(([k, v]) => (this.ingredients[k] || 0) >= v);
        this.cauldronSlots = hasAll ? [...rec.ingredients] : [];
        this.potionModalTab = 'cauldron';
        this.brewGame.resultMsg = hasAll ? `Loaded ${rec.name}!` : `You need more ingredients for ${rec.name}.`;
        this.renderPotionModal();
      }));
    }
  }

  renderCauldronCanvas(dt) {
    const c = document.getElementById('cauldron-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);

    let liqColor = PALETTE.cyan;
    if (this.brewGame.active) liqColor = this.brewGame.color;
    else if (this.cauldronSlots.length > 0) {
      const rec = this.cauldronSlots.length >= 2 ? matchRecipe(this.cauldronSlots) : null;
      liqColor = rec ? rec.color : INGREDIENTS[this.cauldronSlots[this.cauldronSlots.length - 1]].color;
    }

    drawSubtleCoreGlow(ctx, w / 2, h - 14, 38, PALETTE.fire, this.time, 0, 1.1);
    ctx.fillStyle = PALETTE.fire;
    ctx.beginPath(); ctx.ellipse(w / 2, h - 12, 26, 6, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#18142b';
    ctx.strokeStyle = hexToRgba(PALETTE.purple, 0.5);
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(w / 2, 82, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#241e42';
    ctx.beginPath(); ctx.ellipse(w / 2, 54, 40, 11, 0, 0, Math.PI * 2); ctx.fill();

    drawSubtleCoreGlow(ctx, w / 2, 54, 34, liqColor, this.time, 1, 1.1);
    ctx.fillStyle = hexToRgba(liqColor, 0.82);
    ctx.beginPath(); ctx.ellipse(w / 2, 54, 34, 8, 0, 0, Math.PI * 2); ctx.fill();

    if (Math.random() < (this.brewGame.active ? 0.35 : 0.14)) {
      this.brewGame.bubbles.push({ x: w / 2 + (Math.random() - 0.5) * 48, y: 54, r: 2 + Math.random() * 3.5, vy: 24 + Math.random() * 28, life: 1.0 });
    }
    for (let i = this.brewGame.bubbles.length - 1; i >= 0; i--) {
      const b = this.brewGame.bubbles[i];
      b.y -= b.vy * dt; b.life -= dt * 1.1;
      ctx.strokeStyle = hexToRgba(liqColor, Math.max(0, b.life) * 0.75);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
      if (b.life <= 0) this.brewGame.bubbles.splice(i, 1);
    }

    if (this.brewGame.active) {
      this.brewGame.cursor += this.brewGame.dir * dt * 1.15;
      if (this.brewGame.cursor >= 0.96) { this.brewGame.cursor = 0.96; this.brewGame.dir = -1; }
      if (this.brewGame.cursor <= 0.04) { this.brewGame.cursor = 0.04; this.brewGame.dir = 1; }
      const curEl = document.getElementById('stir-cursor');
      if (curEl) curEl.style.left = `${(this.brewGame.cursor * 100).toFixed(1)}%`;
    }
  }

  // -----------------------------------------------------------------------
  // STAGE 4: STARLIGHT HATCHERY, DRAGONS, MISSIONS & COLLECTION CODEX
  // -----------------------------------------------------------------------
  openHatcheryModal(tab = 'nests') {
    if (this.mode !== 'playing' && this.mode !== 'potion' && this.mode !== 'hatchery') return;
    document.getElementById('potion-overlay').classList.remove('active');
    this.hatcheryTab = tab;
    this.mode = 'hatchery';
    this.hatchAnim.active = false;
    this.hatchAnim.msg = '';
    document.getElementById('hatchery-overlay').classList.add('active');
    this.renderHatcheryModal();
  }

  closeHatcheryModal() {
    if (this.mode !== 'hatchery') return;
    this.hatchAnim.active = false;
    this.mode = 'playing';
    document.getElementById('hatchery-overlay').classList.remove('active');
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.syncUxBadges();
    this.saveProgress();
    if (this.openerStep === 2) {
      this.showLumiHint(document.body.classList.contains('is-touch')
        ? 'Step 3/3: Tap the ✦ Cast button to try your Light Bolt spell!'
        : 'Step 3/3: Press [F] to try your Light Bolt spell on a Thorn enemy!');
    }
  }

  hatchSelectedEgg() {
    const egg = this.eggs[this.selectedEggIdx];
    if (!egg || this.hatchAnim.active) return;
    const dt = DRAGON_TYPES[egg.type];
    const potId = dt.hatchPotion;
    if (!this.potions[potId] || this.potions[potId] <= 0) return;

    this.potions[potId]--;
    this.eggs.splice(this.selectedEggIdx, 1);
    this.selectedEggIdx = Math.max(0, Math.min(this.selectedEggIdx, this.eggs.length - 1));

    const newDragon = {
      id: 'drg_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      type: dt.id,
      stage: 0,
      xp: 0,
      mission: null
    };
    this.dragons.push(newDragon);
    if (!this.activeDragonId) this.activeDragonId = newDragon.id;
    this.discoveredDragons[dt.id] = Math.max(this.discoveredDragons[dt.id] ?? -1, 0);

    if (this.openerStep <= 1) this.openerStep = 2;
    this.hatchAnim = {
      active: true,
      timer: 2.2,
      type: dt.id,
      msg: `Hatched a chibi ${dt.name} (${dt.title})! Check "My Dragons" to feed & fly together.`
    };
    this.audio.init();
    this.audio.playHatchFanfare();
    this.saveProgress();
    this.renderHatcheryModal();
  }

  feedDragon(dragonId) {
    const d = this.dragons.find(x => x.id === dragonId);
    if (!d || d.stage >= 3 || this.gold < 5) return;
    this.gold -= 5;
    d.xp += 15;
    const need = LIFE_STAGES[d.stage].xpNeed;
    if (d.xp >= need) {
      d.xp -= need;
      d.stage++;
      this.discoveredDragons[d.type] = Math.max(this.discoveredDragons[d.type] ?? 0, d.stage);
      this.audio.playHatchFanfare();
    } else {
      this.audio.playPickup(false);
    }
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.saveProgress();
    this.renderHatcheryModal();
  }

  startMission(dragonId, missionId) {
    const d = this.dragons.find(x => x.id === dragonId);
    const m = DRAGON_MISSIONS.find(x => x.id === missionId);
    if (!d || !m || d.mission) return;
    if (this.activeDragonId === d.id) this.activeDragonId = null;
    d.mission = { id: m.id, endsAt: Date.now() + m.dur * 1000 };
    this.audio.playJump();
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.saveProgress();
    this.renderHatcheryModal();
  }

  claimMission(dragonId) {
    const d = this.dragons.find(x => x.id === dragonId);
    if (!d || !d.mission || Date.now() < d.mission.endsAt) return;
    const mId = d.mission.id;
    const stageBonus = 1 + d.stage * 0.45;
    d.mission = null;

    let summary = '';
    if (mId === 'forage') {
      const g = Math.round((4 + Math.random() * 4) * stageBonus);
      this.gold += g;
      const pool = ['glowmoss', 'fireBlossom', 'frostPetal', 'stormFeather', 'moonDew'];
      const i1 = pool[Math.floor(Math.random() * pool.length)];
      const i2 = pool[Math.floor(Math.random() * pool.length)];
      this.ingredients[i1] = (this.ingredients[i1] || 0) + 1;
      this.ingredients[i2] = (this.ingredients[i2] || 0) + 1;
      summary = `+${g} Gold, +1 ${INGREDIENTS[i1].name}, +1 ${INGREDIENTS[i2].name}`;
    } else if (mId === 'crystals') {
      const g = Math.round((8 + Math.random() * 5) * stageBonus);
      this.gold += g;
      const gotDia = Math.random() < (0.35 + d.stage * 0.15);
      if (gotDia) this.diamonds++;
      summary = `+${g} Gold${gotDia ? ', +1 Diamond!' : ''}`;
    } else {
      const g = Math.round((10 + Math.random() * 6) * stageBonus);
      this.gold += g;
      this.ingredients.dragonScale = (this.ingredients.dragonScale || 0) + 1;
      summary = `+${g} Gold, +1 Dragon Scale!`;
    }

    // Bonus XP for completing mission
    if (d.stage < 3) {
      d.xp += 12;
      if (d.xp >= LIFE_STAGES[d.stage].xpNeed) {
        d.xp -= LIFE_STAGES[d.stage].xpNeed;
        d.stage++;
        this.discoveredDragons[d.type] = Math.max(this.discoveredDragons[d.type] ?? 0, d.stage);
      }
    }

    this.audio.playBrewSuccess(true);
    this.hatchAnim.msg = `Mission Complete! Earned ${summary}`;
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.syncUxBadges();
    this.saveProgress();
    this.renderHatcheryModal();
  }

  renderHatcheryModal() {
    const titleEl = document.getElementById('hatchery-modal-title');
    const subEl = document.getElementById('hatchery-modal-sub');
    const bodyEl = document.getElementById('hatchery-modal-body');

    document.getElementById('htab-nests').classList.toggle('active', this.hatcheryTab === 'nests');
    document.getElementById('htab-dragons').classList.toggle('active', this.hatcheryTab === 'dragons');
    document.getElementById('htab-missions').classList.toggle('active', this.hatcheryTab === 'missions');
    document.getElementById('htab-codex').classList.toggle('active', this.hatcheryTab === 'codex');

    if (this.hatcheryTab === 'nests') {
      titleEl.textContent = 'Starlight Hatchery — Nests & Eggs';
      subEl.textContent = `Gold: ${this.gold} • Diamonds: ${this.diamonds} • Pour matching potions over dormant eggs to hatch them.`;

      const egg = this.eggs[this.selectedEggIdx] || null;
      const dt = egg ? DRAGON_TYPES[egg.type] : null;
      const potRec = dt ? POTION_RECIPES.find(r => r.id === dt.hatchPotion) : null;
      const havePot = potRec ? (this.potions[potRec.id] || 0) : 0;

      let html = `<div class="studio-layout">
        <div class="stage-box">
          <canvas id="hatchery-canvas" width="240" height="142"></canvas>
          <div style="font-size:12px;font-weight:700;color:${PALETTE.diamond};margin-bottom:8px;">
            ${this.hatchAnim.msg || (dt ? `${dt.title} Egg — Needs 1x ${potRec.name} (Have: ${havePot})` : 'No egg in nest! Find eggs in the woods or adopt below.')}
          </div>`;
      if (dt && !this.hatchAnim.active) {
        const reqHerbs = potRec ? potRec.ingredients.map(id => INGREDIENTS[id].name).join(' + ') : '';
        html += `<button class="neon-btn small lime" id="btn-hatch-egg" style="width:100%;" ${havePot > 0 ? '' : 'disabled'}>
          ${havePot > 0 ? `Pour ${potRec.name} & Hatch!` : `Need ${potRec.name} (${reqHerbs})`}
        </button>`;
        if (havePot <= 0 && potRec) {
          html += `<button class="neon-btn small" id="btn-goto-recipe" style="width:100%;margin-top:6px;">Open ${this.atWitchHut ? 'Cauldron' : 'Recipes'} for ${potRec.name}</button>`;
        }
      }
      html += `</div><div>
        <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${PALETTE.cyan};margin-bottom:7px;">Dormant Eggs (${this.eggs.length})</div>`;
      if (this.eggs.length === 0) {
        html += `<div class="item-card" style="margin-bottom:10px;"><div class="item-desc">Your egg basket is empty. Explore Whispering Woods or adopt an egg below!</div></div>`;
      } else {
        html += `<div class="ing-grid" style="margin-bottom:10px;">`;
        this.eggs.forEach((eg, idx) => {
          const info = DRAGON_TYPES[eg.type];
          html += `<button class="ing-btn" data-sel-egg="${idx}" style="${idx === this.selectedEggIdx ? `border-color:${info.color};background:rgba(74,184,196,0.16);` : ''}">
            <span><span class="dot-swatch" style="background:${info.color};"></span>${info.title}</span>
            <span style="font-size:10px;opacity:0.75;">Egg</span>
          </button>`;
        });
        html += `</div>`;
      }

      html += `<div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${PALETTE.gold};margin-bottom:7px;">Adopt Rare Dragon Eggs</div><div class="ing-grid">`;
      for (const info of Object.values(DRAGON_TYPES)) {
        const canAfford = this.gold >= info.eggGold && this.diamonds >= info.eggDiamonds;
        const priceStr = [info.eggGold ? `${info.eggGold}G` : '', info.eggDiamonds ? `${info.eggDiamonds}D` : ''].filter(Boolean).join(' + ');
        html += `<button class="ing-btn" data-buy-egg="${info.id}" ${canAfford ? '' : 'disabled'}>
          <span><span class="dot-swatch" style="background:${info.color};"></span>${info.title}</span>
          <span style="color:${PALETTE.gold};font-size:10.5px;">${priceStr}</span>
        </button>`;
      }
      html += `</div></div></div>`;
      bodyEl.innerHTML = html;

      const hatchBtn = document.getElementById('btn-hatch-egg');
      if (hatchBtn) hatchBtn.addEventListener('click', () => this.hatchSelectedEgg());
      const recipeBtn = document.getElementById('btn-goto-recipe');
      if (recipeBtn) recipeBtn.addEventListener('click', () => this.openPotionModal(this.atWitchHut ? 'cauldron' : 'recipes'));
      bodyEl.querySelectorAll('[data-sel-egg]').forEach(btn => btn.addEventListener('click', () => {
        this.selectedEggIdx = parseInt(btn.getAttribute('data-sel-egg'), 10);
        this.hatchAnim.msg = '';
        this.renderHatcheryModal();
      }));
      bodyEl.querySelectorAll('[data-buy-egg]').forEach(btn => btn.addEventListener('click', () => {
        const info = DRAGON_TYPES[btn.getAttribute('data-buy-egg')];
        if (info && this.gold >= info.eggGold && this.diamonds >= info.eggDiamonds) {
          this.gold -= info.eggGold;
          this.diamonds -= info.eggDiamonds;
          this.eggs.push({ id: 'egg_' + Date.now(), type: info.id });
          this.selectedEggIdx = this.eggs.length - 1;
          this.hatchAnim.msg = `Adopted a ${info.title} Egg!`;
          this.audio.playPickup(info.eggDiamonds > 0);
          this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
          this.saveProgress();
          this.renderHatcheryModal();
        }
      }));
    } else if (this.hatcheryTab === 'dragons') {
      titleEl.textContent = `My Dragons (${this.dragons.length})`;
      subEl.textContent = `Gold: ${this.gold} • Feed dragons to grow them from Hatchling to Elder, or set one as your flying companion!`;
      if (this.dragons.length === 0) {
        bodyEl.innerHTML = `<div class="item-card"><div class="item-desc">No dragons hatched yet! Switch to "Nests & Eggs" and pour a Glow Potion onto your starter Forest Dragon Egg.</div></div>`;
        return;
      }
      let html = `<div class="grid-cards">`;
      for (const d of this.dragons) {
        const dt = DRAGON_TYPES[d.type];
        const st = LIFE_STAGES[d.stage];
        const isComp = this.activeDragonId === d.id && !d.mission;
        const xpPct = d.stage >= 3 ? 100 : Math.min(100, Math.round((d.xp / st.xpNeed) * 100));
        html += `<div class="item-card ${isComp ? 'highlight' : ''}">
          <div>
            <div class="item-title">
              <span><span class="dot-swatch" style="background:${dt.color};"></span>${dt.name}</span>
              <span style="font-size:10.5px;color:${PALETTE.lime};">${st.name}</span>
            </div>
            <div class="item-desc" style="margin-top:3px;"><strong>${dt.abilityName}:</strong> ${dt.abilityDesc}</div>
            <div style="font-size:10.5px;margin-top:5px;color:rgba(210,228,244,0.72);">${d.stage >= 3 ? 'Max Stage (Elder)' : `Growth XP: ${d.xp}/${st.xpNeed}`}</div>
            <div class="xp-track"><div class="xp-fill" style="width:${xpPct}%;"></div></div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
            ${d.mission ? `<span style="font-size:11px;color:${PALETTE.gold};font-weight:700;">On Mission...</span>` :
              `<button class="neon-btn small ${isComp ? 'lime' : ''}" data-comp="${d.id}" style="flex:1;">${isComp ? 'Active Companion' : 'Fly With Me'}</button>`}
            ${d.stage < 3 ? `<button class="neon-btn small gold" data-feed="${d.id}" ${this.gold >= 5 ? '' : 'disabled'}>Feed (5G)</button>` : ''}
          </div>
        </div>`;
      }
      html += `</div>`;
      bodyEl.innerHTML = html;

      bodyEl.querySelectorAll('[data-comp]').forEach(btn => btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-comp');
        this.activeDragonId = this.activeDragonId === id ? null : id;
        this.audio.playPickup(false);
        this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
        this.saveProgress();
        this.renderHatcheryModal();
      }));
      bodyEl.querySelectorAll('[data-feed]').forEach(btn => btn.addEventListener('click', () => this.feedDragon(btn.getAttribute('data-feed'))));
    } else if (this.hatcheryTab === 'missions') {
      titleEl.textContent = 'Dragon Expeditions';
      subEl.textContent = this.hatchAnim.msg || 'Send dragons on quick foraging missions for herbs, Gold, Diamonds, and Dragon Scales!';
      if (this.dragons.length === 0) {
        bodyEl.innerHTML = `<div class="item-card"><div class="item-desc">Hatch at least one dragon first to send expeditions!</div></div>`;
        return;
      }
      let html = `<div class="grid-cards">`;
      for (const d of this.dragons) {
        const dt = DRAGON_TYPES[d.type];
        const st = LIFE_STAGES[d.stage];
        html += `<div class="item-card">
          <div class="item-title">
            <span><span class="dot-swatch" style="background:${dt.color};"></span>${dt.name}</span>
            <span style="font-size:10.5px;color:${PALETTE.cyan};">${st.name}</span>
          </div>`;
        if (d.mission) {
          const rem = Math.max(0, Math.ceil((d.mission.endsAt - Date.now()) / 1000));
          const mInfo = DRAGON_MISSIONS.find(x => x.id === d.mission.id);
          html += `<div class="item-desc">${mInfo.name}: ${rem > 0 ? `Returns in ${rem}s` : 'Returned with treasure!'}</div>
            <button class="neon-btn small ${rem === 0 ? 'gold' : ''}" data-claim="${d.id}" ${rem > 0 ? 'disabled' : ''}>${rem === 0 ? 'Claim Rewards' : `In Flight (${rem}s)`}</button>`;
        } else {
          html += `<div class="item-desc">Choose an expedition (higher stages yield more loot):</div>`;
          for (const m of DRAGON_MISSIONS) {
            html += `<button class="neon-btn small" data-send="${d.id}:${m.id}" style="text-align:left;">${m.name} (${m.dur}s) — ${m.rewardDesc}</button>`;
          }
        }
        html += `</div>`;
      }
      html += `</div>`;
      bodyEl.innerHTML = html;

      bodyEl.querySelectorAll('[data-send]').forEach(btn => btn.addEventListener('click', () => {
        const [dId, mId] = btn.getAttribute('data-send').split(':');
        this.startMission(dId, mId);
      }));
      bodyEl.querySelectorAll('[data-claim]').forEach(btn => btn.addEventListener('click', () => this.claimMission(btn.getAttribute('data-claim'))));
    } else {
      const count = Object.keys(this.discoveredDragons).length;
      titleEl.textContent = `Dragon Collection (${count}/6 Discovered)`;
      subEl.textContent = 'Hatch and raise all 6 elemental species of the World Tree to complete your Codex.';
      let html = `<div class="grid-cards">`;
      for (const dt of Object.values(DRAGON_TYPES)) {
        const maxStage = this.discoveredDragons[dt.id];
        const unlocked = typeof maxStage === 'number';
        const potRec = POTION_RECIPES.find(r => r.id === dt.hatchPotion);
        html += `<div class="item-card ${unlocked ? 'highlight' : ''}">
          <div class="item-title">
            <span><span class="dot-swatch" style="background:${unlocked ? dt.color : '#332d4f'};"></span>${unlocked ? dt.name : '??? Undiscovered'}</span>
            <span style="font-size:10.5px;color:${unlocked ? PALETTE.gold : PALETTE.purple};">${unlocked ? LIFE_STAGES[maxStage].name : dt.title}</span>
          </div>
          <div class="item-desc">${unlocked ? `<strong>${dt.abilityName}:</strong> ${dt.abilityDesc}` : 'Hatch this dragon egg to reveal its lore and companion power.'}</div>
          <div style="font-size:10.5px;color:${PALETTE.cyan};">Hatch Potion: ${potRec ? potRec.name : '?'} • Horns: ${dt.horn}</div>
        </div>`;
      }
      html += `</div>`;
      bodyEl.innerHTML = html;
    }
  }

  renderHatcheryCanvas(dt) {
    const c = document.getElementById('hatchery-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);

    // Cozy moss nest bed
    ctx.fillStyle = '#241c38';
    ctx.beginPath(); ctx.ellipse(w / 2, h - 22, 62, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b3a2e';
    ctx.beginPath(); ctx.ellipse(w / 2, h - 26, 50, 10, 0, 0, Math.PI * 2); ctx.fill();

    if (this.hatchAnim.active) {
      this.hatchAnim.timer -= dt;
      if (this.hatchAnim.timer > 1.1) {
        const wob = Math.sin(this.time * 28) * 0.22;
        drawDragonEgg(ctx, w / 2, h - 46, this.hatchAnim.type, 2.0, this.time, wob, this.hatchAnim.timer < 1.6 ? 2 : 1);
      } else {
        // Chibi hatchling pops out!
        drawDragonSprite(ctx, w / 2, h - 54, this.hatchAnim.type, 0, this.time, 1, false);
      }
      if (this.hatchAnim.timer <= 0) {
        this.hatchAnim.active = false;
        this.renderHatcheryModal();
      }
      return;
    }

    const egg = this.eggs[this.selectedEggIdx];
    if (egg) {
      const wob = Math.sin(this.time * 2.8) * 0.08;
      drawDragonEgg(ctx, w / 2, h - 46, egg.type, 1.95, this.time, wob, 0);
    } else {
      ctx.fillStyle = 'rgba(200, 220, 240, 0.45)';
      ctx.font = '700 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Empty Starlight Nest', w / 2, h / 2);
    }
  }

  // -----------------------------------------------------------------------
  // STAGE 5: NPCs, TYPEWRITER DIALOGUE, QUESTS, LIVING TREES & DOUBLE JUMP
  // -----------------------------------------------------------------------
  tryDoubleJump() {
    if (this.mode !== 'playing') return;
    if (!this.doubleJumpUnlocked || this.player.onGround || this.player.climbing || this.player.jumpsLeft <= 0) return;
    this.player.jumpsLeft--;
    const comp = this.getActiveDragon();
    const stormJmp = (comp && comp.type === 'storm') ? 1.10 : 1.0;
    this.player.vy = PHYSICS.jumpForce * 0.92 * (this.player.buffs.stormJump > 0 ? 1.18 : 1) * stormJmp;
    this.player.squashX = 0.78;
    this.player.squashY = 1.24;
    this.player.hatBounce = -7;
    this.audio.playJump();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.spawnParticle({ x: this.player.x, y: this.player.y - 4, vx: Math.cos(a) * 75, vy: Math.sin(a) * 28, r: 2.2, color: PALETTE.cyan, life: 0.36 });
    }
  }

  getNpcPos(npcId) {
    const n = NPC_DEFS[npcId];
    if (npcId === 'pip' && this.rescuedPip) return { x: n.homeX, y: n.homeY };
    return { x: n.x, y: n.y };
  }

  getQuestProgress(qId) {
    if (qId === 'q_trees') return this.livingTrees.filter(t => t.stage >= 3).length;
    if (qId === 'q_alchemy') return this.discoveredRecipes.length;
    if (qId === 'q_rescue_pip') return this.rescuedPip ? 1 : 0;
    if (qId === 'q_archmage') return this.dragons.length >= 1 ? 1 : 0;
    return 0;
  }

  isQuestReady(qId) {
    const q = QUEST_DEFS[qId];
    return !!(q && this.quests.active.includes(qId) && !this.quests.completed.includes(qId) && this.getQuestProgress(qId) >= q.target);
  }

  getNpcMarker(npcId) {
    // Check turn-in [?]
    for (const qId of this.quests.active) {
      if (QUEST_DEFS[qId].giver === npcId && this.isQuestReady(qId)) return '?';
    }
    // Special: Pip waiting to be rescued!
    if (npcId === 'pip' && !this.rescuedPip) return '!';
    // Check available quest [!]
    for (const q of Object.values(QUEST_DEFS)) {
      if (q.giver === npcId && !this.quests.active.includes(q.id) && !this.quests.completed.includes(q.id)) return '!';
    }
    return '';
  }

  acceptQuest(qId) {
    if (this.quests.active.includes(qId) || this.quests.completed.includes(qId)) return;
    this.quests.active.push(qId);
    const q = QUEST_DEFS[qId];
    this.audio.playPickup(false);
    this.addFloatingText(this.player.x, this.player.y - 60, `Quest Accepted: ${q.title}`, PALETTE.gold);
    this.updateQuestTracker();
    this.syncUxBadges();
    this.saveProgress();
  }

  completeQuest(qId) {
    if (!this.isQuestReady(qId)) return;
    this.quests.active = this.quests.active.filter(id => id !== qId);
    this.quests.completed.push(qId);
    const q = QUEST_DEFS[qId];

    if (qId === 'q_trees') {
      this.gold += 15; this.diamonds += 1;
    } else if (qId === 'q_alchemy') {
      this.gold += 12;
      this.ingredients.stormFeather = (this.ingredients.stormFeather || 0) + 2;
      this.ingredients.frostPetal = (this.ingredients.frostPetal || 0) + 2;
    } else if (qId === 'q_rescue_pip') {
      this.gold += 15; this.diamonds += 1;
      this.eggs.push({ id: 'egg_pip_' + Date.now(), type: 'ice' });
    } else if (qId === 'q_archmage') {
      this.doubleJumpUnlocked = true;
      this.player.maxHp = Math.max(this.player.maxHp, 6);
      this.player.hp = this.player.maxHp;
    }

    this.audio.playQuestComplete();
    this.addFloatingText(this.player.x, this.player.y - 64, `Quest Complete: ${q.title}!`, PALETTE.gold);
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.updateQuestTracker();
    this.syncUxBadges();
    this.saveProgress();
  }

  updateQuestTracker() {
    const tracker = document.getElementById('quest-tracker');
    const labelEl = document.getElementById('qt-label');
    const bodyEl = document.getElementById('qt-body');
    if (!tracker || !labelEl || !bodyEl) return;

    if (this.mode === 'title') {
      tracker.classList.remove('visible');
      return;
    }
    tracker.classList.add('visible');

    if (this.quests.active.length > 0) {
      const qId = this.quests.active[0];
      const q = QUEST_DEFS[qId];
      const prog = Math.min(q.target, this.getQuestProgress(qId));
      const ready = prog >= q.target;
      labelEl.textContent = ready ? `Turn In • ${NPC_DEFS[q.giver].name}` : `Quest • ${q.title}`;
      bodyEl.textContent = ready ? `Return to ${NPC_DEFS[q.giver].name} for your reward!` : `${q.desc} (${prog}/${q.target})`;
    } else if (this.quests.completed.length < Object.keys(QUEST_DEFS).length) {
      labelEl.textContent = 'Home Village';
      bodyEl.textContent = 'Talk to villagers marked [!] for quests & upgrades.';
    } else {
      labelEl.textContent = 'Village Restored!';
      bodyEl.textContent = 'All Whispering Woods quests complete! Explore & hatch dragons.';
    }
  }

  openDialogue(npcId) {
    const npc = NPC_DEFS[npcId];
    if (!npc) return;
    if (this.openerStep === 0 && npcId === 'oakhart') this.openerStep = 1;
    this.mode = 'dialogue';
    const lines = [];
    const actions = [];

    if (npcId === 'oakhart') {
      if (this.isQuestReady('q_trees')) {
        lines.push('Look at those radiant canopies! The World Tree\'s heartbeat is returning to our village.');
        lines.push('Take this Gold and Starlight Diamond as our gratitude. Remember to harvest the trees whenever they bear golden fruit!');
        actions.push({ label: 'Claim Reward (+15G, +1D)', style: 'gold', fn: () => { this.completeQuest('q_trees'); this.closeDialogue(); } });
      } else if (this.isQuestReady('q_rescue_pip')) {
        lines.push('Pip made it home safe and sound! You have the courage of the ancient Keepers.');
        lines.push('Pip found this shimmering Ice Dragon Egg near the stream and insisted you care for it.');
        actions.push({ label: 'Claim Ice Egg & Reward', style: 'gold', fn: () => { this.completeQuest('q_rescue_pip'); this.closeDialogue(); } });
      } else if (!this.quests.active.includes('q_trees') && !this.quests.completed.includes('q_trees')) {
        lines.push('Welcome home, young Keeper! Shadows have dimmed the Whispering Woods, and our village soil plots lie bare.');
        lines.push('Walk up to the glowing soil mounds in our village and press [E] to plant and infuse 2 Living Trees to full Radiant bloom.');
        actions.push({ label: 'Accept: Awaken Saplings', style: 'lime', fn: () => { this.acceptQuest('q_trees'); this.closeDialogue(); } });
      } else if (!this.quests.active.includes('q_rescue_pip') && !this.quests.completed.includes('q_rescue_pip')) {
        lines.push('Our forager Pip wandered east across the glowing stream and hasn\'t returned!');
        lines.push('Could you search the eastern woods and guide Pip safely back to the Home Village?');
        actions.push({ label: 'Accept: Rescue Pip', style: 'lime', fn: () => { this.acceptQuest('q_rescue_pip'); this.closeDialogue(); } });
      } else {
        lines.push('Our Home Village feels warmer already. Keep tending the Living Trees and raising your dragons at the Starlight Hatchery!');
      }
    } else if (npcId === 'morwenna') {
      if (this.isQuestReady('q_alchemy')) {
        lines.push('Aha! Four true recipes inscribed in your Grimoire! Your cauldron sense is razor-sharp.');
        lines.push('Here—take some rare Storm Feathers and Frost Petals from my private shelf!');
        actions.push({ label: 'Claim Alchemy Reward', style: 'gold', fn: () => { this.completeQuest('q_alchemy'); this.closeDialogue(); } });
      } else if (!this.quests.active.includes('q_alchemy') && !this.quests.completed.includes('q_alchemy')) {
        lines.push('Heh-heh! Smell that Glowmoss simmering? Mix 2 or 3 herbs in my cauldron and stir on the sweet spot for Masterwork brews.');
        lines.push('Discover 4 potion recipes and I\'ll share my rare storm and frost herbs with you!');
        actions.push({ label: 'Accept: Moonlit Alchemy', style: 'lime', fn: () => { this.acceptQuest('q_alchemy'); this.closeDialogue(); } });
      } else {
        lines.push('Need a Shrink Potion for that tiny root hollow nearby, or an elemental brew for a Dragon Egg? My cauldron is always warm.');
      }
      actions.push({ label: 'Open Cauldron', style: '', fn: () => { this.closeDialogue(); this.openPotionModal('cauldron'); } });
    } else if (npcId === 'zephyr') {
      if (this.isQuestReady('q_archmage')) {
        lines.push('Marvelous! I can feel the bond of a newly hatched dragon resonating beside you.');
        lines.push('As promised, I bestow the Windstep Seal upon your boots—press Jump again in mid-air to Double Jump, and take +1 Max Heart!');
        actions.push({ label: 'Unlock Double Jump!', style: 'gold', fn: () => { this.completeQuest('q_archmage'); this.closeDialogue(); } });
      } else if (!this.quests.active.includes('q_archmage') && !this.quests.completed.includes('q_archmage')) {
        lines.push('Well climbed, young Keeper! From these high boughs you can see the entire Canopy.');
        lines.push('Hatch at least one dragon at the Starlight Hatchery [H] and return to me—I will teach you the art of Double Jumping!');
        actions.push({ label: 'Accept: Arcane Mastery', style: 'lime', fn: () => { this.acceptQuest('q_archmage'); this.closeDialogue(); } });
      } else if (this.doubleJumpUnlocked) {
        lines.push('With Double Jump unlocked, no high canopy ledge is out of reach. Soon you\'ll be ready to cross the Forest Portal!');
      } else {
        lines.push('Open the Starlight Hatchery [H] and hatch your first dragon egg, then return to me for Double Jump!');
      }
      actions.push({ label: 'Open Hatchery', style: '', fn: () => { this.closeDialogue(); this.openHatcheryModal('nests'); } });
    } else if (npcId === 'pip') {
      if (!this.rescuedPip) {
        lines.push('Oh thank the starlight! Those Cursed Wisps chased me all the way up onto this vine ledge!');
        lines.push('If you\'ll clear the way, I can dash straight back to our Home Village right now!');
        actions.push({
          label: 'Escort Pip Home!',
          style: 'gold',
          fn: () => {
            this.rescuedPip = true;
            if (!this.quests.active.includes('q_rescue_pip') && !this.quests.completed.includes('q_rescue_pip')) {
              this.quests.active.push('q_rescue_pip');
            }
            this.audio.playQuestComplete();
            this.addFloatingText(this.player.x, this.player.y - 56, 'Pip Rescued! Return to Elder Oakhart', PALETTE.gold);
            this.updateQuestTracker();
            this.saveProgress();
            this.closeDialogue();
          }
        });
      } else {
        lines.push('It feels so good to be back in Rootbound Village! Speak to Elder Oakhart if you haven\'t claimed my Ice Dragon Egg gift yet!');
      }
    }

    this.dialogue = { active: true, npcId, lines, lineIdx: 0, charIdx: 0, charTimer: 0, actions };
    document.getElementById('dialogue-name').textContent = npc.name;
    document.getElementById('dialogue-role').textContent = npc.role;
    document.getElementById('dialogue-text').textContent = '';
    this.renderDialogueActions();
    document.getElementById('dialogue-box').classList.add('active');
  }

  renderDialogueActions() {
    const wrap = document.getElementById('dialogue-actions');
    const hint = document.getElementById('dialogue-hint');
    if (!wrap) return;
    wrap.innerHTML = '';
    const isLastLine = this.dialogue.lineIdx >= this.dialogue.lines.length - 1;
    const lineDone = this.dialogue.charIdx >= (this.dialogue.lines[this.dialogue.lineIdx] || '').length;
    if (isLastLine && lineDone) {
      this.dialogue.actions.forEach(act => {
        const btn = document.createElement('button');
        btn.className = 'neon-btn small ' + (act.style || '');
        btn.textContent = act.label;
        btn.addEventListener('click', (e) => { e.stopPropagation(); act.fn(); });
        wrap.appendChild(btn);
      });
      const closeBtn = document.createElement('button');
      closeBtn.className = 'neon-btn small';
      closeBtn.textContent = 'Goodbye';
      closeBtn.addEventListener('click', (e) => { e.stopPropagation(); this.closeDialogue(); });
      wrap.appendChild(closeBtn);
      if (hint) hint.textContent = 'Choose an option or tap to close';
    } else if (hint) {
      hint.textContent = 'Tap or press [E] / [Space] to continue';
    }
  }

  advanceDialogue() {
    if (!this.dialogue.active) return;
    const curLine = this.dialogue.lines[this.dialogue.lineIdx] || '';
    if (this.dialogue.charIdx < curLine.length) {
      this.dialogue.charIdx = curLine.length;
      document.getElementById('dialogue-text').textContent = curLine;
      this.renderDialogueActions();
      return;
    }
    if (this.dialogue.lineIdx < this.dialogue.lines.length - 1) {
      this.dialogue.lineIdx++;
      this.dialogue.charIdx = 0;
      document.getElementById('dialogue-text').textContent = '';
      this.renderDialogueActions();
    } else {
      this.closeDialogue();
    }
  }

  closeDialogue() {
    if (!this.dialogue.active) return;
    this.dialogue.active = false;
    this.mode = 'playing';
    document.getElementById('dialogue-box').classList.remove('active');
    this.syncUxBadges();
    if (this.openerStep === 1 && this.eggs.length > 0) {
      this.showLumiHint('Step 2/3: Open Hatchery to hatch your starter Forest Egg with your Glow Potion!');
    }
  }

  renderDialoguePortrait() {
    const c = document.getElementById('dialogue-portrait');
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    drawNPCSprite(ctx, c.width / 2, c.height - 6, this.dialogue.npcId, this.time, 1, 1.05);
  }

  openQuestModal() {
    if (this.mode !== 'playing' && this.mode !== 'potion' && this.mode !== 'hatchery' && this.mode !== 'quest') return;
    document.getElementById('potion-overlay').classList.remove('active');
    document.getElementById('hatchery-overlay').classList.remove('active');
    this.mode = 'quest';
    document.getElementById('quest-overlay').classList.add('active');
    this.renderQuestModal();
  }

  closeQuestModal() {
    if (this.mode !== 'quest') return;
    this.mode = 'playing';
    document.getElementById('quest-overlay').classList.remove('active');
    this.syncUxBadges();
  }

  renderQuestModal() {
    const bodyEl = document.getElementById('quest-modal-body');
    const subEl = document.getElementById('quest-modal-sub');
    subEl.textContent = `Completed: ${this.quests.completed.length}/${Object.keys(QUEST_DEFS).length} • Double Jump: ${this.doubleJumpUnlocked ? 'Unlocked!' : 'Visit Archmage Zephyr'}`;

    let html = `<div class="grid-cards">`;
    for (const q of Object.values(QUEST_DEFS)) {
      const done = this.quests.completed.includes(q.id);
      const active = this.quests.active.includes(q.id);
      const prog = Math.min(q.target, this.getQuestProgress(q.id));
      const pct = Math.round((prog / q.target) * 100);
      const statusText = done ? 'Completed' : (active ? (prog >= q.target ? 'Ready to Turn In!' : `Active (${prog}/${q.target})`) : 'Available');
      const statusCol = done ? PALETTE.lime : (active ? PALETTE.gold : PALETTE.cyan);
      html += `<div class="item-card ${active ? 'highlight' : ''}">
        <div>
          <div class="item-title">
            <span>${q.title}</span>
            <span style="font-size:10.5px;color:${statusCol};">${statusText}</span>
          </div>
          <div class="item-desc" style="margin-top:4px;">${q.desc}</div>
          <div style="font-size:10.5px;margin-top:5px;color:${PALETTE.cyan};">Giver: ${NPC_DEFS[q.giver].name} • Reward: ${q.rewardDesc}</div>
          <div class="xp-track"><div class="xp-fill" style="width:${done ? 100 : pct}%;"></div></div>
        </div>
      </div>`;
    }
    html += `</div>`;
    bodyEl.innerHTML = html;
  }

  interactLivingTree(plot) {
    if (plot.stage === 0) {
      if (this.gold < 5) {
        this.showLumiHint('You need 5 Gold to plant a Starlight World Seed here!');
        return;
      }
      this.gold -= 5;
      plot.stage = 1;
      this.audio.playTreeGrow();
      this.addFloatingText(plot.x, plot.y - 42, 'Planted Starlight Sprout!', PALETTE.lime);
    } else if (plot.stage < 3) {
      if (this.player.mana < 20) {
        this.showLumiHint('Need 20 Mana to infuse this sapling! Wait a moment for mana to refill.');
        return;
      }
      this.player.mana -= 20;
      plot.stage++;
      this.audio.playTreeGrow();
      this.addFloatingText(plot.x, plot.y - 58, plot.stage === 3 ? 'Radiant World Tree Grown!' : 'Sapling Grew Stronger!', PALETTE.lime);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        this.spawnParticle({ x: plot.x, y: plot.y - 40, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95 - 30, r: 2.5, color: i % 2 === 0 ? PALETTE.lime : PALETTE.gold, life: 0.55 });
      }
    } else {
      if (plot.harvestCooldown > 0) {
        this.showLumiHint(`This Radiant Tree will bear fresh starfruit in ${Math.ceil(plot.harvestCooldown)}s!`);
        return;
      }
      plot.harvestCooldown = 28;
      const g = 4;
      this.gold += g;
      this.player.mana = Math.min(this.player.maxMana, this.player.mana + 30);
      const herbPool = ['glowmoss', 'moonDew', 'fireBlossom', 'frostPetal'];
      const hId = herbPool[Math.floor(Math.random() * herbPool.length)];
      this.ingredients[hId] = (this.ingredients[hId] || 0) + 1;
      this.audio.playPickup(true);
      this.addFloatingText(plot.x, plot.y - 76, `Harvested +${g}G & +1 ${INGREDIENTS[hId].name}!`, PALETTE.gold);
    }
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.updateQuestTracker();
    this.saveProgress();
  }

  // -----------------------------------------------------------------------
  // STAGE 6: WORLD TREE MAP, LEVEL TRAVEL & VICTORY ENDING
  // -----------------------------------------------------------------------
  travelToLevel(levelId) {
    if (!LEVELS[levelId]) return;
    this.closeMapModal();
    this.loadLevel(levelId);
    this.mode = 'playing';
    document.getElementById('victory-overlay').classList.remove('active');
    this.audio.playCheckpoint();
    this.showLumiHint(`Arrived at ${this.level.name}!`);
    this.saveProgress();
  }

  // -----------------------------------------------------------------------
  // COMPREHENSIVE BEGINNER'S TUTORIAL MODAL (MOBILE + DESKTOP)
  // -----------------------------------------------------------------------
  getTutorialChapters() {
    return [
      {
        tab: '1. Controls',
        title: 'Controls, Climbing & Movement',
        html: `
          <div class="tut-callout">
            <strong>Your Goal:</strong> Restore Rootbound Village, brew magic potions, hatch 6 elemental dragon species, and defeat <strong>Malakor</strong> in Level 5.
          </div>
          <div class="tut-two-col">
            <div class="item-card">
              <div class="item-title" style="color:${PALETTE.cyan};">Mobile / Touch</div>
              <ul class="tut-list">
                <li><strong>&larr; / &rarr; (Left):</strong> Move left and right.</li>
                <li><strong>&uarr; (Right):</strong> Jump, Double Jump (once unlocked), and climb up vines.</li>
                <li><strong>✦ (Right):</strong> Cast your selected spell.</li>
                <li><strong>E (Right):</strong> Talk, brew, hatch, plant trees, or enter portals (glows gold when in range).</li>
                <li><strong>Bottom Bar:</strong> Tap a spell pill to switch active spells.</li>
              </ul>
            </div>
            <div class="item-card">
              <div class="item-title" style="color:${PALETTE.lime};">Desktop / Keyboard</div>
              <ul class="tut-list">
                <li><strong>A / D or &larr; / &rarr;:</strong> Move left and right.</li>
                <li><strong>Space / W / &uarr;:</strong> Jump, Double Jump, or climb vines.</li>
                <li><strong>F:</strong> Cast spell &bull; <strong>1–4:</strong> Switch spells.</li>
                <li><strong>E:</strong> Interact with NPCs, trees, cauldron, hatchery, or portals.</li>
                <li><strong>M / J / Q / H:</strong> Map, Quests, Potions, Hatchery &bull; <strong>ESC:</strong> Pause.</li>
              </ul>
            </div>
          </div>
          <div class="item-card" style="margin-top:9px;">
            <div class="item-title" style="color:${PALETTE.gold};">Climbing Vines &amp; Double Jump</div>
            <div class="item-desc">Walk up to any glowing green vine (marked with rising gold sparkles) and hold <strong>Up / Jump</strong> to climb. While climbing, press <strong>Left/Right + Jump</strong> to hop off onto a ledge. Complete <strong>Archmage Zephyr's</strong> quest on the high canopy ledge in Level 1 to unlock <strong>Double Jump</strong> and +1 Max Heart!</div>
          </div>`
      },
      {
        tab: '2. Spells',
        title: 'Spells, Combat & Checkpoints',
        html: `
          <div class="grid-cards">
            <div class="item-card">
              <div class="item-title"><span style="color:${PALETTE.cyan};">✦ [1] Light Bolt</span><span style="color:${PALETTE.gold};">12 Mana</span></div>
              <div class="item-desc">Fast, reliable arcane bolt. Great for poking Thorn monsters and Wisps from a safe distance.</div>
            </div>
            <div class="item-card">
              <div class="item-title"><span style="color:${PALETTE.lime};">🌿 [2] Vine Grab</span><span style="color:${PALETTE.gold};">16 Mana</span></div>
              <div class="item-desc">Lashes enemies AND pulls nearby Gold, Diamonds, and Herbs straight toward you!</div>
            </div>
            <div class="item-card">
              <div class="item-title"><span style="color:${PALETTE.frost};">❄ [3] Frost Shield</span><span style="color:${PALETTE.gold};">22 Mana</span></div>
              <div class="item-desc">Wraps you in an ice barrier that completely absorbs the next hit or boss projectile.</div>
            </div>
            <div class="item-card">
              <div class="item-title"><span style="color:${PALETTE.fire};">🔥 [4] Fire Burst</span><span style="color:${PALETTE.gold};">28 Mana</span></div>
              <div class="item-desc">Fires heavy twin flames left and right for 2x damage—your best spell for breaking bosses.</div>
            </div>
          </div>
          <div class="tut-callout" style="margin-top:9px;">
            <strong>Combat Tips:</strong> Mana regenerates automatically (and twice as fast with an <strong>Ice Dragon</strong>). When a boss flashes a <strong>gold warning ring + !</strong>, jump or cast <strong>Frost Shield</strong>! Touching any stone <strong>Starlight Checkpoint</strong> heals +1 Heart and saves your respawn point.
          </div>`
      },
      {
        tab: '3. Potions',
        title: 'Herbs & Witch Morwenna\'s Cauldron',
        html: `
          <div class="tut-two-col">
            <div class="item-card">
              <div class="item-title" style="color:${PALETTE.lime};">1. Gather &amp; Brew</div>
              <div class="item-desc">Collect glowing herbs (<em>Glowmoss, Moon Dew, Fire Blossom, Frost Petal, Storm Feather, Dragon Scale</em>) across the woods or buy them from Witch Morwenna's shop. Stand by her bubbling cauldron in central Level 1 and press <strong>E</strong> to mix 2–3 herbs.</div>
            </div>
            <div class="item-card">
              <div class="item-title" style="color:${PALETTE.gold};">2. Masterwork Stir Bonus</div>
              <div class="item-desc">During brewing, tap <strong>STIR</strong> (or <strong>Space</strong>) when the gold marker enters the green sweet spot. Hitting it twice crafts a <strong>Masterwork (2x Potions)</strong> for the same ingredients!</div>
            </div>
          </div>
          <div class="item-card" style="margin-top:9px;">
            <div class="item-title" style="color:${PALETTE.magenta};">Potions Are Also Keys!</div>
            <div class="item-desc">Don't drink your last potion blindly—look for the gold <strong>"Needed for Egg"</strong> badge in your Satchel:
              <br>&bull; <strong>Glow Potion</strong> (Glowmoss + Glowmoss): Hatches Forest Eggs &amp; lights up dark caves.
              <br>&bull; <strong>Shrink Potion</strong> (Frost Petal + Glowmoss): Hatches Shadow Eggs &amp; lets you squeeze through the <em>Tiny Root Hollow</em> in Level 1.
              <br>&bull; <strong>Golden Elixir</strong> (Dragon Scale + Fire Blossom + Moon Dew): Hatches the Legendary Golden Dragon.</div>
          </div>`
      },
      {
        tab: '4. Dragons',
        title: 'Starlight Hatchery & Dragon Companions',
        html: `
          <div class="tut-callout">
            <strong>First-Timer Quick Win:</strong> You start with <strong>1 Forest Egg</strong> and <strong>1 Glow Potion</strong>! Open <strong>Hatchery</strong> right away to hatch <em>Verdantleaf</em> and set it as your flying companion.
          </div>
          <div class="grid-cards">
            <div class="item-card"><div class="item-title" style="color:${PALETTE.lime};">Forest — Verdantleaf</div><div class="item-desc"><strong>Heartbloom:</strong> Gently restores +1 Heart every 35s when injured.</div></div>
            <div class="item-card"><div class="item-title" style="color:${PALETTE.fire};">Fire — Emberwing</div><div class="item-desc"><strong>Ember Aura:</strong> +1 bonus damage on every spell you cast.</div></div>
            <div class="item-card"><div class="item-title" style="color:${PALETTE.frost};">Ice — Frostcrest</div><div class="item-desc"><strong>Chilled Ward:</strong> Doubles passive mana regeneration.</div></div>
            <div class="item-card"><div class="item-title" style="color:${PALETTE.storm};">Storm — Voltscale</div><div class="item-desc"><strong>Gale Lift:</strong> +15% movement speed &amp; +10% jump height.</div></div>
            <div class="item-card"><div class="item-title" style="color:${PALETTE.purple};">Shadow — Umbraveil</div><div class="item-desc"><strong>Veil Magnet:</strong> Pulls nearby Gold &amp; Herbs straight to you.</div></div>
            <div class="item-card"><div class="item-title" style="color:${PALETTE.gold};">Golden — Aurelion</div><div class="item-desc"><strong>Midas Starlight:</strong> +1 bonus Gold per coin &amp; +1 spell damage.</div></div>
          </div>
          <div class="item-card" style="margin-top:9px;">
            <div class="item-desc"><strong>Growing &amp; Missions:</strong> Feed dragons (5 Gold) to evolve them from <em>Hatchling &rarr; Juvenile &rarr; Adult &rarr; Elder</em>. Send idle dragons on <strong>Expeditions</strong> in the Missions tab to passively farm herbs, Gold, Diamonds, and Dragon Scales!</div>
          </div>`
      },
      {
        tab: '5. Village',
        title: 'Home Village, Quests & Living Trees',
        html: `
          <div class="tut-two-col">
            <div class="item-card">
              <div class="item-title" style="color:${PALETTE.gold};">NPCs &amp; Quest Markers</div>
              <ul class="tut-list">
                <li><strong>Green [!]:</strong> Villager has a new quest or needs rescue.</li>
                <li><strong>Gold [?]:</strong> Quest ready to turn in for rewards!</li>
                <li><strong>Edge Arrow:</strong> Follow the gold arrow on the left/right edge of the screen to find your active objective.</li>
              </ul>
            </div>
            <div class="item-card">
              <div class="item-title" style="color:${PALETTE.lime};">Living World Trees</div>
              <ul class="tut-list">
                <li><strong>Stage 0 &rarr; 1:</strong> Stand on a glowing soil mound and press <strong>E</strong> (5 Gold) to plant a sprout.</li>
                <li><strong>Stage 1 &rarr; 3:</strong> Infuse with 20 Mana twice to grow a <strong>Radiant World Tree</strong>.</li>
                <li><strong>Harvest:</strong> Every 28s, harvest golden starfruits for free Gold, Mana, and Herbs!</li>
              </ul>
            </div>
          </div>
          <div class="item-card" style="margin-top:9px;">
            <div class="item-desc"><strong>Watch the Gold Dots:</strong> A small glowing dot on <strong>Quests</strong>, <strong>Potions</strong>, or <strong>Hatchery</strong> in the top bar means you have a quest to turn in, a brewable potion, a hatchable egg, or a finished dragon expedition waiting.</div>
          </div>`
      },
      {
        tab: '6. Realms',
        title: 'The 5 Realms, Fast Travel & Saving',
        html: `
          <div class="grid-cards">
            <div class="item-card"><div class="item-title" style="color:${PALETTE.gold};">1. Whispering Woods</div><div class="item-desc">Your Home Village, Witch's Cauldron, Hatchery, and Elder Bramble Guardian.</div></div>
            <div class="item-card"><div class="item-title" style="color:${PALETTE.magenta};">2. Glimmer Caves</div><div class="item-desc">Dark underground roots. Drink a <strong>Glow Potion</strong> to expand Lumi's light!</div></div>
            <div class="item-card"><div class="item-title" style="color:${PALETTE.cyan};">3. Fairy Canopy</div><div class="item-desc">Ride rising wind currents. <strong>Adult/Elder</strong> dragons let you glide by holding Jump!</div></div>
            <div class="item-card"><div class="item-title" style="color:${PALETTE.lime};">4. Witch's Bog</div><div class="item-desc">Misty marshland with rare Dragon Scales and the triple-shot Blightfang Hydra.</div></div>
            <div class="item-card"><div class="item-title" style="color:${PALETTE.purple};">5. The Wizard's Spire</div><div class="item-desc">Final summit! Claim the Golden Egg and defeat <strong>Malakor, the Rootbound Lich</strong>.</div></div>
          </div>
          <div class="tut-callout" style="margin-top:9px;">
            <strong>Fast Travel &amp; Auto-Save:</strong> Defeating each realm's boss unlocks the next realm. Open <strong>Map [M]</strong> anytime to jump back to Level 1 for brewing or hatching. Your progress auto-saves whenever you switch tabs, pause, or close the game!
          </div>`
      }
    ];
  }

  openTutorialModal(step = 0, returnToMode = null) {
    this._tutReturnMode = returnToMode || (this.mode === 'tutorial' ? (this._tutReturnMode || 'playing') : this.mode);
    document.getElementById('pause-overlay').classList.remove('active');
    document.getElementById('potion-overlay').classList.remove('active');
    document.getElementById('hatchery-overlay').classList.remove('active');
    document.getElementById('quest-overlay').classList.remove('active');
    document.getElementById('map-overlay').classList.remove('active');
    this.tutorialStep = EASING.clamp(step, 0, 5);
    this.mode = 'tutorial';
    document.getElementById('tutorial-overlay').classList.add('active');
    this.renderTutorialModal();
  }

  closeTutorialModal() {
    if (this.mode !== 'tutorial') return;
    this.tutorialSeen = true;
    document.getElementById('tutorial-overlay').classList.remove('active');
    const back = this._tutReturnMode || 'playing';
    this.mode = back;
    if (back === 'title') {
      document.getElementById('title-overlay').classList.add('active');
    } else if (back === 'paused') {
      document.getElementById('pause-overlay').classList.add('active');
    }
    this.saveProgress();
  }

  renderTutorialModal() {
    const chapters = this.getTutorialChapters();
    const cur = chapters[this.tutorialStep] || chapters[0];
    document.getElementById('tut-modal-title').textContent = cur.title;
    document.getElementById('tut-step-indicator').textContent = `${this.tutorialStep + 1} / ${chapters.length}`;

    const tabsEl = document.getElementById('tut-tabs');
    tabsEl.innerHTML = '';
    chapters.forEach((ch, idx) => {
      const b = document.createElement('button');
      b.className = 'tab-btn' + (idx === this.tutorialStep ? ' active' : '');
      b.textContent = ch.tab;
      b.addEventListener('click', () => {
        this.tutorialStep = idx;
        this.renderTutorialModal();
      });
      tabsEl.appendChild(b);
    });

    const bodyEl = document.getElementById('tut-modal-body');
    bodyEl.innerHTML = cur.html;
    bodyEl.scrollTop = 0;

    const prevBtn = document.getElementById('btn-tut-prev');
    const nextBtn = document.getElementById('btn-tut-next');
    prevBtn.disabled = this.tutorialStep === 0;
    nextBtn.textContent = this.tutorialStep === chapters.length - 1 ? 'Start Playing!' : 'Next →';
  }

  openMapModal() {
    if (this.mode !== 'playing' && this.mode !== 'potion' && this.mode !== 'hatchery' && this.mode !== 'quest' && this.mode !== 'map') return;
    document.getElementById('potion-overlay').classList.remove('active');
    document.getElementById('hatchery-overlay').classList.remove('active');
    document.getElementById('quest-overlay').classList.remove('active');
    this.mode = 'map';
    document.getElementById('map-overlay').classList.add('active');
    this.renderMapModal();
  }

  closeMapModal() {
    if (this.mode !== 'map') return;
    this.mode = 'playing';
    document.getElementById('map-overlay').classList.remove('active');
  }

  renderMapModal() {
    const bodyEl = document.getElementById('map-modal-body');
    const subEl = document.getElementById('map-modal-sub');
    subEl.textContent = `Realms Unlocked: ${this.unlockedLevels.length}/5 • Cleared: ${this.clearedLevels.length}/5 • Return to Level 1 anytime for the Village.`;

    let html = `<div class="grid-cards">`;
    for (const id of LEVEL_ORDER) {
      const lv = LEVELS[id];
      const unlocked = this.unlockedLevels.includes(id);
      const cleared = this.clearedLevels.includes(id);
      const current = this.level.id === id;
      const zCol = lv.zone === 'roots' ? PALETTE.magenta : lv.zone === 'canopy' ? PALETTE.cyan : lv.zone === 'bog' ? PALETTE.lime : lv.zone === 'spire' ? PALETTE.purple : PALETTE.gold;
      html += `<div class="item-card ${current ? 'highlight' : ''}">
        <div>
          <div class="item-title">
            <span><span class="dot-swatch" style="background:${zCol};"></span>${lv.name}</span>
            <span style="font-size:10.5px;color:${cleared ? PALETTE.lime : unlocked ? PALETTE.gold : PALETTE.purple};">${cleared ? 'Cleared' : current ? 'Here' : unlocked ? 'Unlocked' : 'Locked'}</span>
          </div>
          <div class="item-desc" style="margin-top:4px;">${lv.desc || 'Your cozy Home Village, Witch\'s Cauldron, and Starlight Hatchery.'}</div>
          <div style="font-size:10.5px;margin-top:5px;color:${PALETTE.cyan};">Boss: ${lv.miniBoss ? lv.miniBoss.name : 'None'}</div>
        </div>
        <button class="neon-btn small ${current ? 'lime' : ''}" data-travel="${id}" ${(!unlocked || current) ? 'disabled' : ''}>
          ${current ? 'Current Realm' : unlocked ? 'Fast Travel' : 'Defeat Prior Boss'}
        </button>
      </div>`;
    }
    html += `</div>`;
    bodyEl.innerHTML = html;
    bodyEl.querySelectorAll('[data-travel]').forEach(btn => btn.addEventListener('click', () => this.travelToLevel(btn.getAttribute('data-travel'))));
  }

  showVictoryOverlay() {
    this.mode = 'victory';
    this.audio.playQuestComplete();
    const statsEl = document.getElementById('victory-stats');
    if (statsEl) {
      const grownTrees = this.livingTrees.filter(t => t.stage >= 3).length;
      statsEl.innerHTML = `
        <div class="vstat">Realms Cleared<strong>${this.clearedLevels.length} / 5</strong></div>
        <div class="vstat">Dragons Hatched<strong>${this.dragons.length} (${Object.keys(this.discoveredDragons).length}/6 Species)</strong></div>
        <div class="vstat">Quests Completed<strong>${this.quests.completed.length} / ${Object.keys(QUEST_DEFS).length}</strong></div>
        <div class="vstat">Treasure &amp; Trees<strong>${this.gold}G • ${this.diamonds}D • ${grownTrees} Trees</strong></div>`;
    }
    document.getElementById('victory-overlay').classList.add('active');
    this.saveProgress();
  }

  hurtPlayer(knockDir) {
    if (this.player.invuln > 0) return;
    if (this.player.shieldActive) {
      this.player.shieldActive = false;
      this.player.invuln = 1.0;
      this.audio.playImpact(false);
      this.addFloatingText(this.player.x, this.player.y - 54, 'Shield Absorbed!', PALETTE.frost);
      this.spawnParticle({ x: this.player.x, y: this.player.y - 24, r: 10, color: PALETTE.frost, life: 0.35, ring: true });
      return;
    }
    this.player.hp = Math.max(0, this.player.hp - 1);
    this.player.invuln = 1.25;
    this.player.vx = knockDir * 240;
    this.player.vy = -270;
    this.hurtFlash = 0.55;
    this.camera.shake = 9;
    this.hitStop = 0.055;
    this.audio.playImpact(true);
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());

    if (this.player.hp <= 0) {
      this.mode = 'gameover';
      document.getElementById('gameover-overlay').classList.add('active');
    }
  }

  spawnParticle(p) {
    const cap = this.graphicsLow ? Math.floor(GLOW_SETTINGS.maxParticles * 0.5) : GLOW_SETTINGS.maxParticles;
    if (this.particles.length >= cap) this.particles.shift();
    this.particles.push({
      x: p.x, y: p.y, vx: p.vx || 0, vy: p.vy || 0,
      r: p.r || 2.2, color: p.color || PALETTE.cyan,
      life: p.life || 0.55, maxLife: p.life || 0.55, ring: !!p.ring
    });
  }

  addFloatingText(x, y, text, color) {
    this.floatingTexts.push({ x, y, text, color, life: 1.0, maxLife: 1.0 });
  }

  showLumiHint(msg) {
    if (this.mode !== 'playing') return;
    this.lumi.brightTimer = 3.6;
    this.ui.showHint(msg);
  }

  handleInteract() {
    if (this.mode === 'dialogue') { this.advanceDialogue(); return; }
    if (this.mode !== 'playing') return;
    if (this.level.id === 'level1') {
      // 1. Nearby Village NPCs
      for (const npc of Object.values(NPC_DEFS)) {
        const pos = this.getNpcPos(npc.id);
        if (Math.hypot(this.player.x - pos.x, this.player.y - pos.y) < 68) {
          this.openDialogue(npc.id);
          return;
        }
      }
      // 2. Nearby Living Tree Soil Plots
      for (const plot of this.livingTrees) {
        if (Math.hypot(this.player.x - plot.x, this.player.y - plot.y) < 58) {
          this.interactLivingTree(plot);
          return;
        }
      }
    }
    // 3. Witch's Cauldron & Starlight Hatchery
    if (this.isNearWitchHut()) { this.openPotionModal('cauldron'); return; }
    if (this.isNearHatcheryArch()) { this.openHatcheryModal('nests'); return; }
    for (const pr of this.level.props) {
      if (pr.hint && Math.hypot(this.player.x - pr.x, this.player.y - pr.y) < 78) {
        this.showLumiHint(pr.hint);
        return;
      }
      if (pr.secret && Math.hypot(this.player.x - pr.x, this.player.y - pr.y) < 78) {
        this.showLumiHint('You discovered the Hidden Forest Rune! Bonus areas unlock in later stages.');
        return;
      }
    }
    const pt = this.level.portal;
    if (pt && Math.hypot(this.player.x - pt.x, this.player.y - pt.y) < 88) {
      if (this.miniBoss && !this.miniBoss.defeated) {
        this.showLumiHint(`Defeat ${this.miniBoss.name} to unseal this portal!`);
      } else if (pt.nextLevel === 'victory') {
        this.showVictoryOverlay();
      } else if (pt.nextLevel && LEVELS[pt.nextLevel]) {
        this.travelToLevel(pt.nextLevel);
      }
    }
  }

  togglePause() {
    if (this.mode === 'dialogue') { this.closeDialogue(); return; }
    if (this.mode === 'tutorial') { this.closeTutorialModal(); return; }
    if (this.mode === 'map') { this.closeMapModal(); return; }
    if (this.mode === 'quest') { this.closeQuestModal(); return; }
    if (this.mode === 'potion') { this.closePotionModal(); return; }
    if (this.mode === 'hatchery') { this.closeHatcheryModal(); return; }
    if (this.mode === 'playing') {
      this.mode = 'paused';
      document.getElementById('pause-overlay').classList.add('active');
      this.saveProgress();
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      document.getElementById('pause-overlay').classList.remove('active');
    }
  }

  updateDeviceClasses() {
    const isTouch = window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const isPortrait = window.innerHeight > window.innerWidth;
    document.body.classList.toggle('is-touch', isTouch);
    document.body.classList.toggle('is-portrait', isPortrait);
  }

  resize() {
    const box = document.getElementById('game-container');
    this.viewW = box.clientWidth || window.innerWidth;
    this.viewH = box.clientHeight || window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.viewW * this.dpr);
    this.canvas.height = Math.round(this.viewH * this.dpr);
    this.updateDeviceClasses();
  }

  update(rawDt) {
    const dtBase = Math.min(rawDt, 0.045);
    this.time += dtBase;
    this.ui.update(dtBase);

    if (this.mode === 'dialogue' && this.dialogue.active) {
      this.renderDialoguePortrait();
      const curLine = this.dialogue.lines[this.dialogue.lineIdx] || '';
      if (this.dialogue.charIdx < curLine.length) {
        this.dialogue.charTimer += dtBase;
        if (this.dialogue.charTimer >= 0.022) {
          this.dialogue.charTimer = 0;
          this.dialogue.charIdx++;
          document.getElementById('dialogue-text').textContent = curLine.slice(0, this.dialogue.charIdx);
          if (this.dialogue.charIdx % 4 === 0) this.audio.playDialogueBlip(this.dialogue.npcId === 'pip' ? 540 : this.dialogue.npcId === 'morwenna' ? 460 : 340);
          if (this.dialogue.charIdx >= curLine.length) this.renderDialogueActions();
        }
      }
    }
    if (this.mode === 'potion' && this.potionModalTab === 'cauldron') this.renderCauldronCanvas(dtBase);
    if (this.mode === 'hatchery') {
      if (this.hatcheryTab === 'nests') this.renderHatcheryCanvas(dtBase);
      if (this.hatcheryTab === 'missions') {
        this.missionRefreshTimer += dtBase;
        if (this.missionRefreshTimer >= 1.0) {
          this.missionRefreshTimer = 0;
          this.renderHatcheryModal();
        }
      }
    }

    if (!this.manualGraphicsOverride && !this.graphicsLow && this.mode === 'playing') {
      this.fpsFrames++;
      this.fpsTimer += rawDt;
      if (this.fpsTimer >= 1.0) {
        const fps = this.fpsFrames / this.fpsTimer;
        this.lowFpsStreak = fps < 45 ? this.lowFpsStreak + 1 : 0;
        if (this.lowFpsStreak >= 2) this.setGraphicsLow(true, true);
        this.fpsFrames = 0;
        this.fpsTimer = 0;
      }
    }

    if (this.diamondFlash > 0) this.diamondFlash = Math.max(0, this.diamondFlash - dtBase * 2.5);
    if (this.hurtFlash > 0) this.hurtFlash = Math.max(0, this.hurtFlash - dtBase * 1.9);
    if (this.mode !== 'playing') return;

    if (this.hitStop > 0) { this.hitStop -= dtBase; return; }
    const timeScale = this.slowMo > 0 ? 0.32 : 1;
    if (this.slowMo > 0) this.slowMo -= dtBase;
    const dt = dtBase * timeScale;

    this.livingTrees.forEach(plot => {
      if (plot.harvestCooldown > 0) plot.harvestCooldown = Math.max(0, plot.harvestCooldown - dt);
    });
    this.player.update(dt, this.input, this.level, this);
    this.lumi.update(dt, this.player, this);
    const activeDragon = this.getActiveDragon();
    this.dragonCompanion.update(dt, this.player, activeDragon, this);

    if (this.level.witchHut && Math.random() < 0.09) {
      const h = this.level.witchHut;
      this.spawnParticle({ x: h.x + 52 + (Math.random() - 0.5) * 8, y: h.y - 168, vx: 8 + Math.random() * 10, vy: -22 - Math.random() * 14, r: 4.5, color: '#9c92bd', life: 1.4 });
      this.spawnParticle({ x: h.cauldronX + (Math.random() - 0.5) * 18, y: h.cauldronY - 22, vx: (Math.random() - 0.5) * 12, vy: -26 - Math.random() * 20, r: 2.2, color: PALETTE.lime, life: 0.75 });
    }

    // Checkpoints
    for (const cp of this.checkpoints) {
      if (!cp.active && Math.hypot(this.player.x - cp.x, this.player.y - cp.y) < 58) {
        cp.active = true;
        this.activeSpawn = { x: cp.x, y: cp.y };
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 1);
        this.player.mana = this.player.maxMana;
        this.audio.playCheckpoint();
        this.addFloatingText(cp.x, cp.y - 68, 'Checkpoint Ignited!', PALETTE.gold);
        this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, activeDragon);
        this.saveProgress();
        for (let i = 0; i < 10; i++) {
          this.spawnParticle({ x: cp.x + (Math.random() - 0.5) * 18, y: cp.y - 25, vx: (Math.random() - 0.5) * 95, vy: -45 - Math.random() * 95, r: 2.5, color: i % 2 === 0 ? PALETTE.gold : PALETTE.cyan, life: 0.65 });
        }
      }
    }

    // Collectibles (with Shadow Dragon Veil Magnet & Golden Dragon Midas Starlight!)
    for (const c of this.collectibles) {
      if (c.collected) continue;
      if (activeDragon && activeDragon.type === 'shadow' && (c.kind === 'gold' || c.kind === 'ingredient')) {
        if (Math.hypot(this.player.x - c.x, (this.player.y - 22) - c.y) < 130) {
          c.x = EASING.lerp(c.x, this.player.x, 0.10);
          c.y = EASING.lerp(c.y, this.player.y - 22, 0.10);
        }
      }
      if (Math.hypot(this.player.x - c.x, (this.player.y - 20 * this.player.getScale()) - c.y) < 34) {
        c.collected = true;
        if (c.kind === 'gold') {
          const bonus = (activeDragon && activeDragon.type === 'golden') ? 1 : 0;
          this.gold += 1 + bonus;
          this.audio.playPickup(false);
          this.addFloatingText(c.x, c.y - 12, '+' + (1 + bonus), PALETTE.gold);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            this.spawnParticle({ x: c.x, y: c.y, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85, r: 2.2, color: PALETTE.gold, life: 0.4 });
          }
        } else if (c.kind === 'mana') {
          this.player.mana = Math.min(this.player.maxMana, this.player.mana + 30);
          this.audio.playPickup(false);
          this.addFloatingText(c.x, c.y - 14, '+30 Mana', PALETTE.cyan);
          for (let i = 0; i < 7; i++) {
            const a = (i / 7) * Math.PI * 2;
            this.spawnParticle({ x: c.x, y: c.y, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85, r: 2.3, color: PALETTE.cyan, life: 0.42 });
          }
        } else if (c.kind === 'ingredient') {
          const ing = INGREDIENTS[c.item];
          if (ing) {
            this.ingredients[ing.id] = (this.ingredients[ing.id] || 0) + 1;
            this.audio.playPickup(ing.id === 'dragonScale');
            this.addFloatingText(c.x, c.y - 16, `+1 ${ing.name}`, ing.color);
            for (let i = 0; i < 8; i++) {
              const a = (i / 8) * Math.PI * 2;
              this.spawnParticle({ x: c.x, y: c.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, r: 2.4, color: ing.color, life: 0.48 });
            }
            this.saveProgress();
          }
        } else if (c.kind === 'egg') {
          const dtInfo = DRAGON_TYPES[c.dragonType] || DRAGON_TYPES.forest;
          this.eggs.push({ id: 'egg_' + Date.now() + '_' + c.id, type: dtInfo.id });
          this.audio.playHatchFanfare();
          this.addFloatingText(c.x, c.y - 18, `Found ${dtInfo.title} Egg!`, dtInfo.color);
          this.showLumiHint(`You found a dormant ${dtInfo.title} Egg! Press [H] or tap Hatchery to hatch it.`);
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            this.spawnParticle({ x: c.x, y: c.y, vx: Math.cos(a) * 105, vy: Math.sin(a) * 105, r: 2.6, color: dtInfo.color, life: 0.55 });
          }
          this.saveProgress();
        } else {
          this.diamonds++;
          this.diamondFlash = 0.24;
          this.audio.playPickup(true);
          this.addFloatingText(c.x, c.y - 16, '+1 Diamond!', PALETTE.diamond);
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            this.spawnParticle({ x: c.x, y: c.y, vx: Math.cos(a) * 115, vy: Math.sin(a) * 115, r: 2.5, color: i % 2 === 0 ? PALETTE.diamond : PALETTE.cyan, life: 0.55 });
          }
        }
        this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, activeDragon);
      }
    }

    // Loot drops
    for (let i = this.lootDrops.length - 1; i >= 0; i--) {
      const l = this.lootDrops[i];
      l.vy += 880 * dt; l.x += l.vx * dt; l.y += l.vy * dt;
      for (const p of this.level.platforms) {
        if (l.x > p.x && l.x < p.x + p.w && l.y >= p.y - 8 && l.vy > 0) {
          l.y = p.y - 8; l.vy *= -0.45; l.vx *= 0.72;
        }
      }
      if (Math.hypot(this.player.x - l.x, (this.player.y - 20) - l.y) < 30) {
        this.gold += l.amount;
        this.audio.playPickup(false);
        this.addFloatingText(l.x, l.y - 12, '+' + l.amount, PALETTE.gold);
        this.lootDrops.splice(i, 1);
        this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, activeDragon);
      }
    }

    // Spells
    for (let i = this.spells.length - 1; i >= 0; i--) {
      const sp = this.spells[i];
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
      if (Math.random() < 0.5) {
        this.spawnParticle({ x: sp.x, y: sp.y, vx: -sp.vx * 0.08, vy: (Math.random() - 0.5) * 28, r: 2.1, color: sp.color, life: 0.22 });
      }
      if (sp.id === 'vineGrab') {
        for (const c of this.collectibles) {
          if (!c.collected && Math.hypot(sp.x - c.x, sp.y - c.y) < 55) {
            c.x = EASING.lerp(c.x, this.player.x, 0.25);
            c.y = EASING.lerp(c.y, this.player.y - 22, 0.25);
          }
        }
      }

      let hit = false;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.hypot(sp.x - e.x, sp.y - e.y) < 30) {
          hit = true;
          e.hp -= sp.dmg; e.hitFlash = 0.18; this.hitStop = 0.038;
          this.camera.shake = sp.dmg > 1 ? 7 : 4;
          this.audio.playImpact(sp.dmg > 1);
          this.spawnParticle({ x: sp.x, y: sp.y, r: 7, color: sp.color, life: 0.32, ring: true });

          if (e.hp <= 0) {
            e.dead = true; this.camera.shake = 7;
            for (let k = 0; k < 10; k++) {
              const a = Math.random() * Math.PI * 2;
              this.spawnParticle({ x: e.x, y: e.y, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, r: 2.6, color: k % 2 === 0 ? PALETTE.magenta : PALETTE.lime, life: 0.52 });
            }
            this.lootDrops.push({ x: e.x, y: e.y - 10, vx: (Math.random() - 0.5) * 110, vy: -240, amount: 3 });
          }
          break;
        }
      }

      if (!hit && this.miniBoss && this.miniBoss.active && !this.miniBoss.defeated) {
        const b = this.miniBoss;
        if (Math.hypot(sp.x - b.x, sp.y - b.y) < 44) {
          hit = true;
          b.hp -= sp.dmg; b.hitFlash = 0.16; this.hitStop = 0.045; this.camera.shake = 6;
          this.audio.playImpact(true);
          this.spawnParticle({ x: sp.x, y: sp.y, r: 9, color: sp.color, life: 0.34, ring: true });
          document.getElementById('boss-fill').style.width = `${Math.max(0, (b.hp / b.maxHp) * 100)}%`;

          if (b.hp <= 0) {
            b.defeated = true; this.slowMo = 1.5; this.camera.shake = 14;
            document.getElementById('boss-bar').classList.remove('visible');
            this.audio.playQuestComplete();
            if (!this.clearedLevels.includes(this.level.id)) this.clearedLevels.push(this.level.id);
            const nextLvl = this.level.portal && this.level.portal.nextLevel;
            if (nextLvl && LEVELS[nextLvl] && !this.unlockedLevels.includes(nextLvl)) {
              this.unlockedLevels.push(nextLvl);
            }
            this.addFloatingText(b.x, b.y - 46, `${b.name} Defeated! +2D & Scale`, PALETTE.gold);
            this.diamonds += 2;
            this.ingredients.dragonScale = (this.ingredients.dragonScale || 0) + 1;
            this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, activeDragon);
            this.saveProgress();
            if (b.isFinalBoss) {
              setTimeout(() => this.showVictoryOverlay(), 1400);
            } else {
              this.showLumiHint(`${b.name} defeated! Enter the portal [E] or open Map [M] to travel onward.`);
            }
            for (let k = 0; k < 18; k++) {
              const a = Math.random() * Math.PI * 2;
              this.spawnParticle({ x: b.x, y: b.y, vx: Math.cos(a) * (80 + Math.random() * 150), vy: Math.sin(a) * (80 + Math.random() * 150), r: 3, color: k % 3 === 0 ? PALETTE.gold : k % 3 === 1 ? PALETTE.lime : PALETTE.cyan, life: 0.9 });
            }
          }
        }
      }
      if (hit || sp.life <= 0) this.spells.splice(i, 1);
    }

    for (const e of this.enemies) {
      if (e.dead) continue;
      e.update(dt, this.player, this.time);
      if (Math.hypot(this.player.x - e.x, (this.player.y - 20 * this.player.getScale()) - e.y) < 28) {
        this.hurtPlayer(this.player.x < e.x ? -1 : 1);
      }
    }

    if (this.miniBoss && !this.miniBoss.defeated) {
      this.miniBoss.update(dt, this.player, this);
      if (this.miniBoss.active && Math.hypot(this.player.x - this.miniBoss.x, (this.player.y - 22) - this.miniBoss.y) < 40) {
        this.hurtPlayer(this.player.x < this.miniBoss.x ? -1 : 1);
      }
    }

    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = this.enemyProjectiles[i];
      ep.x += ep.vx * dt; ep.y += ep.vy * dt; ep.life -= dt;
      if (Math.hypot(this.player.x - ep.x, (this.player.y - 20 * this.player.getScale()) - ep.y) < 22) {
        this.hurtPlayer(this.player.x < ep.x ? -1 : 1);
        this.enemyProjectiles.splice(i, 1);
      } else if (ep.life <= 0) {
        this.enemyProjectiles.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.ring) p.r += 150 * dt;
      else { p.x += p.vx * dt; p.y += p.vy * dt; }
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt; ft.y -= 34 * dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    const lookAhead = this.player.facing * 80;
    const targetX = EASING.clamp(this.player.x + lookAhead - this.viewW / 2, 0, Math.max(0, this.level.width - this.viewW));
    this.syncUxBadges();
    const targetY = EASING.clamp(this.player.y - this.viewH * 0.62, 0, Math.max(0, this.level.height - this.viewH));
    this.camera.x = EASING.lerp(this.camera.x, targetX, 0.085);
    this.camera.y = EASING.lerp(this.camera.y, targetY, 0.085);
    if (this.camera.shake > 0) this.camera.shake = Math.max(0, this.camera.shake - dtBase * 28);
  }

  queueLabel(ctx, text, x, y) {
    (this._labels || (this._labels = [])).push({
      text, x, y, fill: ctx.fillStyle, font: ctx.font, align: ctx.textAlign
    });
  }

  flushLabels(ctx) {
    const q = this._labels;
    if (!q || !q.length) return;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(7, 5, 22, 0.85)';
    for (const l of q) {
      ctx.font = l.font;
      ctx.textAlign = l.align;
      ctx.strokeText(l.text, l.x, l.y);
      ctx.fillStyle = l.fill;
      ctx.fillText(l.text, l.x, l.y);
    }
    ctx.restore();
    q.length = 0;
  }

  drawWitchHutAndHatchery(ctx, t) {
    if (this.level.id !== 'level1') return;
    // Home Village Cottages
    if (this.level.villageCottages) {
      const cot = SpriteCache.sprites.villageCottage;
      if (cot) {
        for (const vc of this.level.villageCottages) {
          ctx.drawImage(cot, vc.x - cot.width / 2, vc.y - cot.height);
        }
      }
    }

    // Living Growable Village Trees
    for (const plot of this.livingTrees) {
      drawLivingTree(ctx, plot, t);
      if (this.mode === 'playing' && Math.hypot(this.player.x - plot.x, this.player.y - plot.y) < 58) {
        ctx.fillStyle = '#d8f6ff';
        ctx.font = '700 11.5px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        const keyLbl = this.promptKey();
        const lbl = plot.stage === 0 ? `${keyLbl} Plant Seed (5G)`
          : plot.stage < 3 ? `${keyLbl} Infuse Tree (20 Mana)`
          : (plot.harvestCooldown <= 0 ? `${keyLbl} Harvest Starfruit!` : `Ready in ${Math.ceil(plot.harvestCooldown)}s`);
        this.queueLabel(ctx, lbl, plot.x, plot.y - (plot.stage === 3 ? 132 : 42));
      }
    }

    // Starlight Hatchery Nest Arch
    if (this.level.hatcherySpot) {
      const hs = this.level.hatcherySpot;
      const arch = SpriteCache.sprites.hatcheryArch;
      if (arch) ctx.drawImage(arch, hs.x - arch.width / 2, hs.y - arch.height);
      if (this.eggs.length > 0) {
        drawDragonEgg(ctx, hs.x, hs.y - 24, this.eggs[0].type, 0.9, t, Math.sin(t * 2.2) * 0.08, 0);
      }
      if (this.mode === 'playing' && this.isNearHatcheryArch()) {
        ctx.fillStyle = '#d8f6ff';
        ctx.font = '700 12px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        this.queueLabel(ctx, `${this.promptKey()} Starlight Hatchery`, hs.x, hs.y - 118);
      }
    }

    // Witch's Hut & Cauldron
    const h = this.level.witchHut;
    if (!h) return;
    const hutImg = SpriteCache.sprites.witchHut;
    if (hutImg) ctx.drawImage(hutImg, h.x - hutImg.width / 2, h.y - hutImg.height);

    const cx = h.cauldronX, cy = h.cauldronY;
    drawSubtleCoreGlow(ctx, cx, cy - 18, 22, PALETTE.lime, t, 0.4, 1.0);
    ctx.fillStyle = '#18142b';
    ctx.beginPath(); ctx.arc(cx, cy - 12, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.lime;
    ctx.beginPath(); ctx.ellipse(cx, cy - 23, 13, 3.6, 0, 0, Math.PI * 2); ctx.fill();

    // Draw all Village & Woods NPCs with Quest Markers [!] / [?]
    for (const npc of Object.values(NPC_DEFS)) {
      const pos = this.getNpcPos(npc.id);
      const face = this.player.x >= pos.x ? 1 : -1;
      drawNPCSprite(ctx, pos.x, pos.y, npc.id, t, face, 1);

      const marker = this.getNpcMarker(npc.id);
      if (marker) {
        const my = pos.y - 76 + Math.sin(t * 3.5) * 3;
        ctx.fillStyle = marker === '?' ? PALETTE.gold : PALETTE.lime;
        ctx.font = '800 16px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        this.queueLabel(ctx, marker, pos.x, my);
      }

      if (this.mode === 'playing' && Math.hypot(this.player.x - pos.x, this.player.y - pos.y) < 68) {
        ctx.fillStyle = '#d8f6ff';
        ctx.font = '700 11.5px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        this.queueLabel(ctx, `${this.promptKey()} Talk to ${npc.name}`, pos.x, pos.y - (marker ? 94 : 74));
      }
    }

    if (this.mode === 'playing' && this.isNearWitchHut()) {
      ctx.fillStyle = '#d8f6ff';
      ctx.font = '700 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      this.queueLabel(ctx, `${this.promptKey()} Brew at Witch Morwenna's Cauldron`, cx + 10, cy - 72);
    }
  }

  promptKey() {
    return document.body.classList.contains('is-touch') ? 'Tap E' : '[E]';
  }

  getQuestTarget() {
    if (this.mode !== 'playing') return null;
    if (this.level.id === 'level1') {
      if (this.openerStep === 0) return { x: NPC_DEFS.oakhart.x, label: 'Elder Oakhart' };
      if (this.quests.active.length > 0) {
        const qId = this.quests.active[0];
        const q = QUEST_DEFS[qId];
        if (this.isQuestReady(qId)) {
          return { x: this.getNpcPos(q.giver).x, label: `Turn In: ${NPC_DEFS[q.giver].name}` };
        }
        if (qId === 'q_trees') {
          const plot = this.livingTrees.find(p => p.stage < 3);
          if (plot) return { x: plot.x, label: 'Grow Living Tree' };
        } else if (qId === 'q_alchemy' && this.level.witchHut) {
          return { x: this.level.witchHut.cauldronX, label: 'Witch Cauldron' };
        } else if (qId === 'q_rescue_pip') {
          return { x: this.getNpcPos('pip').x, label: 'Find Pip' };
        } else if (qId === 'q_archmage') {
          return this.dragons.length > 0
            ? { x: NPC_DEFS.zephyr.x, label: 'Archmage Zephyr' }
            : { x: this.level.hatcherySpot.x, label: 'Hatchery' };
        }
      }
    }
    if (this.level.portal) return { x: this.level.portal.x, label: 'Realm Portal' };
    return null;
  }

  hasNearbyInteract() {
    if (this.mode !== 'playing') return false;
    if (this.level.id === 'level1') {
      for (const npc of Object.values(NPC_DEFS)) {
        const pos = this.getNpcPos(npc.id);
        if (Math.hypot(this.player.x - pos.x, this.player.y - pos.y) < 68) return true;
      }
      for (const plot of this.livingTrees) {
        if (Math.hypot(this.player.x - plot.x, this.player.y - plot.y) < 58) return true;
      }
    }
    if (this.isNearWitchHut() || this.isNearHatcheryArch()) return true;
    for (const pr of this.level.props) {
      if ((pr.hint || pr.secret) && Math.hypot(this.player.x - pr.x, this.player.y - pr.y) < 78) return true;
    }
    const pt = this.level.portal;
    return !!(pt && Math.hypot(this.player.x - pt.x, this.player.y - pt.y) < 88);
  }

  syncUxBadges() {
    const questReady = this.quests.active.some(qId => this.isQuestReady(qId));
    const missionDone = this.dragons.some(d => d.mission && Date.now() >= d.mission.endsAt);
    const eggReady = this.eggs.some(e => {
      const dt = DRAGON_TYPES[e.type];
      return dt && (this.potions[dt.hatchPotion] || 0) > 0;
    });
    const potionReady = POTION_RECIPES.some(r => {
      if ((this.ingredients.dragonScale || 0) === 0 && r.id === 'goldenElixir') return false;
      const need = {};
      r.ingredients.forEach(id => need[id] = (need[id] || 0) + 1);
      return Object.entries(need).every(([k, v]) => (this.ingredients[k] || 0) >= v);
    });
    this.ui.updateActionBadges({ questReady, hatcheryReady: missionDone || eggReady, potionReady });
    const touchInteract = document.getElementById('touch-interact');
    if (touchInteract) touchInteract.classList.toggle('is-ready', this.hasNearbyInteract());
  }

  render() {
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;
    const t = this.time;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const camX = this.mode === 'title' ? (Math.sin(t * 0.14) + 1) * 260 : this.camera.x;
    const camY = this.mode === 'title' ? Math.max(0, this.level.height - h - 40) : this.camera.y;
    const shakeX = this.camera.shake > 0 ? (Math.random() - 0.5) * this.camera.shake : 0;
    const shakeY = this.camera.shake > 0 ? (Math.random() - 0.5) * this.camera.shake : 0;

    // LAYER 1: ZONE-AWARE FAR BACKGROUND (Soft Glow)
    const zone = this.level.zone || 'forest';
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (zone === 'roots') {
      sky.addColorStop(0, '#050310');
      sky.addColorStop(0.6, '#0c0821');
      sky.addColorStop(1, '#160d30');
    } else if (zone === 'canopy') {
      sky.addColorStop(0, '#160d3b');
      sky.addColorStop(0.5, '#3b1c4f');
      sky.addColorStop(1, '#133b4a');
    } else if (zone === 'bog') {
      sky.addColorStop(0, '#070a14');
      sky.addColorStop(0.55, '#122622');
      sky.addColorStop(1, '#1f1636');
    } else if (zone === 'spire') {
      sky.addColorStop(0, '#070417');
      sky.addColorStop(0.5, '#1c0f40');
      sky.addColorStop(1, '#10243d');
    } else {
      sky.addColorStop(0, PALETTE.bgDeep1);
      sky.addColorStop(0.55, PALETTE.forestTeal);
      sky.addColorStop(1, PALETTE.forestEmerald);
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Zone-specific distant details (Soft clouds in Canopy, Lightning arcs in Spire)
    if (zone === 'canopy') {
      ctx.fillStyle = 'rgba(216, 246, 255, 0.06)';
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 290 + t * 10 - camX * 0.14) % (w + 320) + (w + 320)) % (w + 320) - 160;
        const cy = 90 + (i % 3) * 65;
        ctx.beginPath(); ctx.ellipse(cx, cy, 90, 24, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (zone === 'spire' && !this.graphicsLow && Math.sin(t * 2.1) > 0.92) {
      ctx.strokeStyle = hexToRgba(PALETTE.cyan, 0.25);
      ctx.lineWidth = 1.5;
      const lx = (w * 0.65) - (camX * 0.1 % 180);
      ctx.beginPath();
      ctx.moveTo(lx, 0); ctx.lineTo(lx - 18, h * 0.22); ctx.lineTo(lx + 14, h * 0.36); ctx.lineTo(lx - 8, h * 0.58);
      ctx.stroke();
    }

    for (const s of this.stars) {
      const a = (0.25 + 0.75 * ((Math.sin(t * s.speed + s.phase) + 1) * 0.5)) * GLOW_SETTINGS.starAlpha;
      ctx.fillStyle = hexToRgba('#cfe4ed', a);
      const sx = ((s.x * w * 1.4 - camX * 0.05) % w + w) % w;
      ctx.beginPath(); ctx.arc(sx, s.y * h, s.r, 0, Math.PI * 2); ctx.fill();
    }

    const mx = w * 0.78 - camX * 0.03;
    const my = h * 0.22;
    drawSubtleCoreGlow(ctx, mx, my, 46, PALETTE.diamond, t, 0, 0.75);
    ctx.fillStyle = hexToRgba('#d4e8f0', GLOW_SETTINGS.moonAlpha);
    ctx.beginPath(); ctx.arc(mx, my, 32, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(11, 9, 34, 0.68)';
    ctx.lineWidth = 1.6;
    for (const b of this.birds) {
      const bx = ((b.x + t * b.speed - camX * 0.12) % (w + 140)) - 70;
      const flap = Math.sin(t * 6 + b.phase) * 4.5;
      ctx.beginPath();
      ctx.moveTo(bx - 8, b.y + flap); ctx.quadraticCurveTo(bx - 3, b.y - 4, bx, b.y);
      ctx.quadraticCurveTo(bx + 3, b.y - 4, bx + 8, b.y + flap);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(9, 15, 34, 0.76)';
    const span = 160;
    const startIdx = Math.floor((camX * 0.22) / span) - 1;
    for (let i = startIdx; i < startIdx + Math.ceil(w / span) + 3; i++) {
      const sx = i * span - camX * 0.22;
      const sh = 175 + ((i * 53) % 95);
      ctx.beginPath();
      ctx.moveTo(sx, h); ctx.lineTo(sx + 22, h - sh); ctx.lineTo(sx + 54, h - sh + 26); ctx.lineTo(sx + 80, h);
      ctx.closePath(); ctx.fill();
    }

    const fog = ctx.createLinearGradient(0, h * 0.56, 0, h);
    fog.addColorStop(0, hexToRgba(PALETTE.cyan, 0));
    fog.addColorStop(0.7, hexToRgba(PALETTE.cyan, GLOW_SETTINGS.fogAlpha));
    fog.addColorStop(1, hexToRgba(PALETTE.bgDeep1, 0.38));
    ctx.fillStyle = fog;
    ctx.fillRect(0, h * 0.56, w, h * 0.44);

    // LAYER 2: MID-GROUND
    if (!this.graphicsLow) {
      for (let i = 0; i < 3; i++) {
        const wx = (440 + i * 820) - camX * 0.45;
        const wg = ctx.createLinearGradient(wx, 180, wx, h);
        wg.addColorStop(0, hexToRgba(PALETTE.cyan, 0));
        wg.addColorStop(0.5, hexToRgba(PALETTE.cyan, GLOW_SETTINGS.waterfallAlpha));
        wg.addColorStop(1, hexToRgba(PALETTE.diamond, GLOW_SETTINGS.waterfallAlpha * 1.4));
        ctx.fillStyle = wg;
        ctx.fillRect(wx, 180, 22, h - 180);
      }
      for (let i = 0; i < 4; i++) {
        const rx = ((i * 310 + 90) - camX * 0.3) % (w + 300);
        const sway = Math.sin(t * 0.45 + i) * 18;
        const rg = ctx.createLinearGradient(rx, 0, rx + 120, h);
        rg.addColorStop(0, hexToRgba(PALETTE.lime, GLOW_SETTINGS.godRayAlpha));
        rg.addColorStop(0.55, hexToRgba(PALETTE.cyan, GLOW_SETTINGS.godRayAlpha * 0.55));
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(rx + sway, 0); ctx.lineTo(rx + 80 + sway, 0);
        ctx.lineTo(rx + 215 + sway, h); ctx.lineTo(rx + 115 + sway, h);
        ctx.closePath(); ctx.fill();
      }
    }

    // LAYER 3: GAMEPLAY WORLD
    ctx.save();
    ctx.translate(-camX + shakeX, -camY + shakeY);

    this.drawWitchHutAndHatchery(ctx, t);

    for (const pr of this.level.props) {
      const sp = SpriteCache.sprites[pr.kind];
      if (sp) ctx.drawImage(sp, pr.x - sp.width / 2, pr.y - sp.height);
      if (this.mode === 'playing' && (pr.hint || pr.secret) && Math.hypot(this.player.x - pr.x, this.player.y - pr.y) < 78) {
        ctx.fillStyle = '#c5e8a9';
        ctx.font = '700 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        this.queueLabel(ctx, `${this.promptKey()} Inspect`, pr.x, pr.y - 76);
      }
    }

    if (this.level.shrinkBarriers) {
      for (const sb of this.level.shrinkBarriers) {
        ctx.fillStyle = '#1b1436';
        ctx.strokeStyle = hexToRgba(PALETTE.purple, 0.52);
        ctx.lineWidth = GLOW_SETTINGS.outlineWidth;
        ctx.beginPath(); ctx.roundRect(sb.x, sb.y, sb.w, sb.h, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#132a2e';
        ctx.fillRect(sb.x, sb.y, 175, 16);
        ctx.fillStyle = hexToRgba(PALETTE.purple, 0.7);
        ctx.font = '700 10px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        this.queueLabel(ctx, 'Tiny Gap', sb.x + sb.w / 2, sb.y - 6);
      }
    }

    for (const cp of this.checkpoints) {
      ctx.fillStyle = '#221a45';
      ctx.beginPath();
      ctx.moveTo(cp.x - 14, cp.y); ctx.lineTo(cp.x - 8, cp.y - 44); ctx.lineTo(cp.x, cp.y - 56);
      ctx.lineTo(cp.x + 8, cp.y - 44); ctx.lineTo(cp.x + 14, cp.y);
      ctx.closePath(); ctx.fill();
      drawSoftGlowOrb(ctx, cp.x, cp.y - 42, cp.active ? 10 : 5, cp.active ? PALETTE.gold : PALETTE.purple, t, cp.x, false);
    }

    for (const cl of this.level.climbables) {
      ctx.strokeStyle = hexToRgba(PALETTE.lime, 0.72);
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let y = cl.y; y <= cl.y + cl.h; y += 16) {
        const sx = cl.x + cl.w / 2 + Math.sin(t * 1.6 + y * 0.05) * 3.5;
        if (y === cl.y) ctx.moveTo(sx, y); else ctx.lineTo(sx, y);
      }
      ctx.stroke();
      ctx.fillStyle = hexToRgba(PALETTE.cyan, 0.65);
      for (let y = cl.y + 18; y < cl.y + cl.h; y += 34) {
        ctx.beginPath();
        ctx.ellipse(cl.x + cl.w / 2 + 8, y, 6.5, 3.2, 0.4, 0, Math.PI * 2);
        ctx.ellipse(cl.x + cl.w / 2 - 8, y + 14, 6.5, 3.2, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Rising climb sparkles + base chevron cue
      const midX = cl.x + cl.w / 2;
      for (let s = 0; s < 3; s++) {
        const sy = cl.y + cl.h - ((t * 58 + s * (cl.h / 3)) % cl.h);
        ctx.fillStyle = hexToRgba(PALETTE.gold, 0.65);
        ctx.beginPath();
        ctx.arc(midX + Math.sin(t * 3 + s) * 6, sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.mode === 'playing' && Math.abs(this.player.x - midX) < 240) {
        const bob = Math.sin(t * 4.2) * 3;
        ctx.strokeStyle = hexToRgba(PALETTE.gold, 0.8);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(midX - 6, cl.y + cl.h - 14 + bob);
        ctx.lineTo(midX, cl.y + cl.h - 21 + bob);
        ctx.lineTo(midX + 6, cl.y + cl.h - 14 + bob);
        ctx.stroke();
      }
    }

    for (const p of this.level.platforms) {
      const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
      g.addColorStop(0, '#162d36'); g.addColorStop(1, '#090719');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, [10, 10, 4, 4]); ctx.fill();
      ctx.strokeStyle = hexToRgba(p.style === 'vine' ? PALETTE.cyan : PALETTE.lime, GLOW_SETTINGS.outlineAlpha);
      ctx.lineWidth = GLOW_SETTINGS.outlineWidth;
      ctx.beginPath(); ctx.moveTo(p.x + 6, p.y + 1); ctx.lineTo(p.x + p.w - 6, p.y + 1); ctx.stroke();

      if (p.style === 'vine') {
        ctx.strokeStyle = hexToRgba(PALETTE.lime, 0.45);
        ctx.lineWidth = 1.5;
        for (let vx = p.x + 22; vx < p.x + p.w - 16; vx += 38) {
          const sw = Math.sin(t * 1.8 + vx) * 4;
          ctx.beginPath(); ctx.moveTo(vx, p.y + p.h);
          ctx.quadraticCurveTo(vx + sw, p.y + p.h + 16, vx + sw * 0.5, p.y + p.h + 30); ctx.stroke();
        }
      }
    }

    for (const wz of this.level.waterZones) {
      const wg = ctx.createLinearGradient(wz.x, wz.y, wz.x, wz.y + wz.h);
      wg.addColorStop(0, hexToRgba(PALETTE.cyan, 0.42));
      wg.addColorStop(0.35, 'rgba(11, 34, 62, 0.86)');
      wg.addColorStop(1, PALETTE.bgDeep1);
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.moveTo(wz.x, wz.y + wz.h);
      for (let x = wz.x; x <= wz.x + wz.w; x += 18) ctx.lineTo(x, wz.y + Math.sin(t * 2.4 + x * 0.05) * 3.5);
      ctx.lineTo(wz.x + wz.w, wz.y + wz.h); ctx.closePath(); ctx.fill();
    }

    // Wind Updraft Ribbons (Fairy Canopy & Wizard's Spire)
    if (this.level.windZones) {
      for (const wz of this.level.windZones) {
        const wg = ctx.createLinearGradient(wz.x, wz.y + wz.h, wz.x, wz.y);
        wg.addColorStop(0, hexToRgba(PALETTE.cyan, 0.02));
        wg.addColorStop(0.5, hexToRgba(PALETTE.cyan, 0.09));
        wg.addColorStop(1, hexToRgba(PALETTE.diamond, 0.02));
        ctx.fillStyle = wg;
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        ctx.strokeStyle = hexToRgba(PALETTE.diamond, 0.28);
        ctx.lineWidth = 1.2;
        for (let r = 0; r < 3; r++) {
          const rx = wz.x + (r + 0.5) * (wz.w / 3);
          const ry = wz.y + wz.h - ((t * 140 + r * 110) % wz.h);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.quadraticCurveTo(rx + Math.sin(t * 4 + r) * 8, ry - 26, rx, ry - 52);
          ctx.stroke();
        }
      }
    }

    // Glowing Cave Crystals (Glimmer Caves)
    if (this.level.crystals) {
      for (const cr of this.level.crystals) {
        drawSubtleCoreGlow(ctx, cr.x, cr.y - 18, 22, cr.color, t, cr.x * 0.05, 1.15);
        ctx.fillStyle = cr.color;
        ctx.beginPath();
        ctx.moveTo(cr.x - 10, cr.y); ctx.lineTo(cr.x - 4, cr.y - 28); ctx.lineTo(cr.x + 2, cr.y);
        ctx.moveTo(cr.x + 1, cr.y); ctx.lineTo(cr.x + 9, cr.y - 22); ctx.lineTo(cr.x + 13, cr.y);
        ctx.fill();
      }
    }

    if (this.level.portal) {
      const pt = this.level.portal;
      drawSubtleCoreGlow(ctx, pt.x, pt.y, 26, PALETTE.purple, t, 0, 1);
      for (let r = 0; r < 3; r++) {
        ctx.strokeStyle = hexToRgba(r === 0 ? PALETTE.cyan : r === 1 ? PALETTE.magenta : PALETTE.diamond, 0.55);
        ctx.lineWidth = GLOW_SETTINGS.outlineWidth;
        ctx.beginPath(); ctx.ellipse(pt.x, pt.y, 23 - r * 5, 34 - r * 7, t * (r % 2 === 0 ? 1.2 : -1.5), 0, Math.PI * 1.65); ctx.stroke();
      }
      if (this.mode === 'playing' && Math.hypot(this.player.x - pt.x, this.player.y - pt.y) < 88) {
        ctx.fillStyle = '#c8edf2';
        ctx.font = '700 12px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        this.queueLabel(ctx, this.promptKey() + ' ' + pt.label, pt.x, pt.y - 54);
      }
    }

    // Collectibles, Magic Ingredients & Dragon Eggs
    for (const c of this.collectibles) {
      if (c.collected) continue;
      const cy = c.y + Math.sin(t * 2.2 + c.phase) * 4;
      if (c.kind === 'gold') {
        drawSubtleCoreGlow(ctx, c.x, cy, 10, PALETTE.gold, t, c.phase, 1.45);
        const spinW = Math.max(3, Math.abs(Math.cos(t * 2.5 + c.phase)) * 8);
        ctx.fillStyle = PALETTE.gold;
        ctx.beginPath(); ctx.ellipse(c.x, cy, spinW, 8.5, 0, 0, Math.PI * 2); ctx.fill();
      } else if (c.kind === 'mana') {
        drawSubtleCoreGlow(ctx, c.x, cy, 10, PALETTE.cyan, t, c.phase, 1.1);
        ctx.fillStyle = PALETTE.cyan;
        ctx.beginPath(); ctx.moveTo(c.x, cy - 9.5); ctx.lineTo(c.x + 5.5, cy); ctx.lineTo(c.x, cy + 9.5); ctx.lineTo(c.x - 5.5, cy); ctx.closePath(); ctx.fill();
      } else if (c.kind === 'egg') {
        drawDragonEgg(ctx, c.x, cy, c.dragonType, 0.95, t, Math.sin(t * 2.6 + c.phase) * 0.1, 0);
      } else if (c.kind === 'ingredient') {
        const ing = INGREDIENTS[c.item];
        if (!ing) continue;
        drawSubtleCoreGlow(ctx, c.x, cy, 11, ing.color, t, c.phase, 1.15);
        ctx.fillStyle = ing.color;
        if (ing.id === 'glowmoss') {
          ctx.beginPath(); ctx.arc(c.x - 4, cy + 2, 5, 0, Math.PI * 2); ctx.arc(c.x + 4, cy + 2, 4.5, 0, Math.PI * 2); ctx.arc(c.x, cy - 3, 5.5, 0, Math.PI * 2); ctx.fill();
        } else if (ing.id === 'fireBlossom' || ing.id === 'frostPetal') {
          for (let p = 0; p < 5; p++) {
            const a = (p / 5) * Math.PI * 2 + t * 0.4;
            ctx.beginPath(); ctx.ellipse(c.x + Math.cos(a) * 4.5, cy + Math.sin(a) * 4.5, 4.5, 2.5, a, 0, Math.PI * 2); ctx.fill();
          }
        } else if (ing.id === 'stormFeather') {
          ctx.beginPath(); ctx.ellipse(c.x, cy, 8, 3.6, -0.5, 0, Math.PI * 2); ctx.fill();
        } else if (ing.id === 'moonDew') {
          ctx.beginPath(); ctx.moveTo(c.x, cy - 8); ctx.quadraticCurveTo(c.x + 7, cy + 2, c.x, cy + 8); ctx.quadraticCurveTo(c.x - 7, cy + 2, c.x, cy - 8); ctx.fill();
        } else {
          ctx.beginPath(); ctx.moveTo(c.x, cy - 9); ctx.lineTo(c.x + 7, cy - 1); ctx.lineTo(c.x, cy + 9); ctx.lineTo(c.x - 7, cy - 1); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 1; ctx.stroke();
        }
      } else {
        drawSubtleCoreGlow(ctx, c.x, cy, 12, PALETTE.diamond, t, c.phase, 1.6);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(c.x, cy - 11); ctx.lineTo(c.x + 8, cy); ctx.lineTo(c.x, cy + 11); ctx.lineTo(c.x - 8, cy); ctx.closePath(); ctx.fill();
      }
    }

    for (const l of this.lootDrops) {
      drawSubtleCoreGlow(ctx, l.x, l.y, 8, PALETTE.gold, t, 0, 1.3);
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath(); ctx.arc(l.x, l.y, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    this.enemies.forEach(e => e.draw(ctx, t));
    if (this.miniBoss) this.miniBoss.draw(ctx, t);

    for (const sp of this.spells) drawSoftGlowOrb(ctx, sp.x, sp.y, sp.id === 'fireBurst' ? 9 : 7, sp.color, t, 0, true);
    for (const ep of this.enemyProjectiles) drawSoftGlowOrb(ctx, ep.x, ep.y, 7.5, ep.color, t, 0, false);

    // Player, Lumi & Active Dragon Companion
    if (this.mode !== 'title') {
      this.player.draw(ctx, t, SPELLS[this.selectedSpellIdx].color);
      this.lumi.draw(ctx, t, this.player.buffs.glow > 0);
      this.dragonCompanion.draw(ctx, t, this.getActiveDragon());
    }

    for (const p of this.particles) {
      const a = EASING.clamp(p.life / p.maxLife, 0, 1) * 0.72;
      if (p.ring) {
        ctx.strokeStyle = hexToRgba(p.color, a); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = hexToRgba(p.color, a);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    this.flushLabels(ctx);
    ctx.font = '800 13.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      const a = EASING.clamp(ft.life / ft.maxLife, 0, 1);
      ctx.fillStyle = hexToRgba(ft.color, a);
      ctx.fillText(ft.text, ft.x, ft.y);
    }

    ctx.restore();

    // FOREGROUND
    const ffLimit = this.graphicsLow ? Math.floor(this.fireflies.length * 0.5) : this.fireflies.length;
    for (let i = 0; i < ffLimit; i++) {
      const f = this.fireflies[i];
      const fx = ((f.x - camX * f.depth + Math.sin(t * 0.6 + f.phase) * 24) % w + w) % w;
      const fy = (f.y + Math.cos(t * 0.8 + f.phase) * 14) % h;
      const a = (0.3 + 0.7 * ((Math.sin(t * GLOW_SETTINGS.pulseSpeed + f.phase) + 1) * 0.5)) * GLOW_SETTINGS.fireflyAlpha;
      ctx.fillStyle = hexToRgba(f.depth > 0.85 ? PALETTE.lime : PALETTE.cyan, a);
      ctx.beginPath(); ctx.arc(fx, fy, 1.5 + f.depth * 1.2, 0, Math.PI * 2); ctx.fill();
    }

    if (!this.graphicsLow) {
      ctx.fillStyle = 'rgba(7, 5, 22, 0.38)';
      for (let i = 0; i < 10; i++) {
        const gx = ((i * 180 - camX * 1.22) % (w + 180) + w + 180) % (w + 180) - 90;
        const sway = Math.sin(t * 1.6 + i) * 10;
        ctx.beginPath(); ctx.moveTo(gx - 12, h);
        ctx.quadraticCurveTo(gx + sway, h - 40, gx + 10 + sway, h - 60);
        ctx.quadraticCurveTo(gx + 14, h - 24, gx + 18, h); ctx.closePath(); ctx.fill();
      }
    }

    // ROOTS ZONE: Soft Darkness Overlay with Radial Light Holes (Player, Lumi, Crystals)
    if (zone === 'roots' && this.mode !== 'title') {
      if (!this._darkCanvas) this._darkCanvas = document.createElement('canvas');
      if (this._darkCanvas.width !== w || this._darkCanvas.height !== h) {
        this._darkCanvas.width = w;
        this._darkCanvas.height = h;
      }
      const dctx = this._darkCanvas.getContext('2d');
      dctx.globalCompositeOperation = 'source-over';
      dctx.clearRect(0, 0, w, h);
      dctx.fillStyle = 'rgba(5, 3, 16, 0.78)';
      dctx.fillRect(0, 0, w, h);

      dctx.globalCompositeOperation = 'destination-out';
      const punchHole = (wx, wy, rad) => {
        const sx = wx - camX + shakeX;
        const sy = wy - camY + shakeY;
        const g = dctx.createRadialGradient(sx, sy, rad * 0.12, sx, sy, rad);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(0.65, 'rgba(0,0,0,0.55)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        dctx.fillStyle = g;
        dctx.beginPath();
        dctx.arc(sx, sy, rad, 0, Math.PI * 2);
        dctx.fill();
      };

      const lumiRad = this.player.buffs.glow > 0 ? 310 : 195;
      punchHole(this.player.x, this.player.y - 22, 150);
      punchHole(this.lumi.x, this.lumi.y, lumiRad);
      if (this.getActiveDragon()) punchHole(this.dragonCompanion.x, this.dragonCompanion.y, 130);
      if (this.level.crystals) {
        for (const cr of this.level.crystals) punchHole(cr.x, cr.y - 16, 125);
      }
      for (const cp of this.checkpoints) {
        if (cp.active) punchHole(cp.x, cp.y - 40, 135);
      }
      for (const e of this.enemies) {
        if (!e.dead && Math.hypot(e.x - this.player.x, e.y - this.player.y) < 420) {
          punchHole(e.x, e.y, 92);
        }
      }
      if (this.miniBoss && !this.miniBoss.defeated && Math.hypot(this.miniBoss.x - this.player.x, this.miniBoss.y - this.player.y) < 520) {
        punchHole(this.miniBoss.x, this.miniBoss.y, 165);
      }
      ctx.drawImage(this._darkCanvas, 0, 0);
      ctx.save();
      ctx.translate(-camX + shakeX, -camY + shakeY);
      for (const e of this.enemies) {
        if (!e.dead && Math.hypot(e.x - this.player.x, e.y - this.player.y) < 440) {
          drawSubtleCoreGlow(ctx, e.x, e.y, 18, PALETTE.magenta, t, e.id, 1.35);
          e.draw(ctx, t);
        }
      }
      if (this.miniBoss && !this.miniBoss.defeated) {
        this.miniBoss.draw(ctx, t);
      }
      ctx.restore();
    }

    // Active Quest / Objective Edge-of-Screen Pointer
    const qTarget = this.getQuestTarget();
    if (qTarget) {
      const screenX = qTarget.x - camX;
      if (screenX < 40 || screenX > w - 40) {
        const isRight = screenX > w - 40;
        const px = isRight ? w - 16 : 16;
        const py = Math.min(h * 0.48, h - 150);
        const text = isRight ? `${qTarget.label} ►` : `◄ ${qTarget.label}`;
        ctx.save();
        ctx.font = '700 11px "Trebuchet MS", sans-serif';
        const tw = ctx.measureText(text).width + 18;
        const bx = isRight ? px - tw : px;
        ctx.fillStyle = 'rgba(13, 10, 42, 0.84)';
        ctx.strokeStyle = hexToRgba(PALETTE.gold, 0.72);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, py - 13, tw, 26, 999);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.gold;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + tw / 2, py);
        ctx.restore();
      }
    }

    if (this.hurtFlash > 0) {
      const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.72);
      vg.addColorStop(0, 'rgba(220, 45, 95, 0)');
      vg.addColorStop(1, `rgba(220, 45, 95, ${this.hurtFlash * 0.45})`);
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    }
    if (this.diamondFlash > 0) {
      ctx.fillStyle = `rgba(216, 246, 255, ${this.diamondFlash * 0.22})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  start() {
    SpriteCache.build(this.graphicsLow);
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 120));

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.saveProgress();
    });
    window.addEventListener('pagehide', () => this.saveProgress());

    this.input.bind({
      onFirstGesture: () => this.audio.init(),
      onPause: () => this.togglePause(),
      onInteract: () => this.handleInteract(),
      onMap: () => {
        if (this.mode === 'map') this.closeMapModal();
        else if (this.mode === 'playing' || this.mode === 'potion' || this.mode === 'hatchery' || this.mode === 'quest') this.openMapModal();
      },
      onQuests: () => {
        if (this.mode === 'quest') this.closeQuestModal();
        else if (this.mode === 'playing' || this.mode === 'potion' || this.mode === 'hatchery' || this.mode === 'map') this.openQuestModal();
      },
      onPotions: () => {
        if (this.mode === 'potion') this.closePotionModal();
        else if (this.mode === 'playing' || this.mode === 'hatchery' || this.mode === 'quest') this.openPotionModal('satchel');
      },
      onHatchery: () => {
        if (this.mode === 'hatchery') this.closeHatcheryModal();
        else if (this.mode === 'playing' || this.mode === 'potion' || this.mode === 'quest') this.openHatcheryModal('nests');
      },
      onCast: () => this.castActiveSpell(),
      onJumpPress: () => this.tryDoubleJump(),
      onSpaceTap: () => {
        if (this.mode === 'dialogue') this.advanceDialogue();
        else if (this.mode === 'potion' && this.brewGame.active) this.triggerStir();
      },
      onSelectSpell: (idx) => this.selectSpell(idx)
    });

    const syncMuteLabels = () => {
      this.audio.init();
      const m = this.audio.toggleMute();
      document.getElementById('btn-mute').textContent = m ? 'Sound: Off' : 'Sound: On';
      document.getElementById('btn-title-mute').textContent = m ? 'Audio: Off' : 'Audio: On';
    };

    document.getElementById('btn-start').addEventListener('click', () => {
      this.audio.init();
      this.mode = 'playing';
      document.getElementById('title-overlay').classList.remove('active');
      document.getElementById('hud').classList.add('visible');
      document.getElementById('spell-bar').classList.add('visible');
      document.getElementById('touch-controls').classList.add('visible');
      this.updateQuestTracker();
      if (!this.tutorialSeen) {
        this.openTutorialModal(0, 'playing');
      }
      this.syncUxBadges();
      if (this.openerStep === 0 && this.level.id === 'level1') {
        this.showLumiHint(`Step 1/3: Walk right and ${this.promptKey()} to speak with Elder Oakhart!`);
      } else {
        this.showLumiHint('Welcome back to Rootbound Village!');
      }
    });
    document.getElementById('btn-quests').addEventListener('click', () => {
      if (this.mode === 'quest') this.closeQuestModal();
      else if (this.mode === 'playing' || this.mode === 'potion' || this.mode === 'hatchery') this.openQuestModal();
    });
    document.getElementById('btn-close-quest').addEventListener('click', () => this.closeQuestModal());
    document.getElementById('quest-tracker').addEventListener('click', () => {
      if (this.mode === 'playing') this.openQuestModal();
    });
    document.getElementById('dialogue-box').addEventListener('click', () => this.advanceDialogue());
    document.getElementById('btn-mute').addEventListener('click', syncMuteLabels);
    document.getElementById('btn-title-mute').addEventListener('click', syncMuteLabels);
    document.getElementById('btn-pause').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-potions').addEventListener('click', () => {
      if (this.mode === 'potion') this.closePotionModal();
      else if (this.mode === 'playing' || this.mode === 'hatchery') this.openPotionModal('satchel');
    });
    document.getElementById('btn-close-potion').addEventListener('click', () => this.closePotionModal());
    document.getElementById('tab-satchel').addEventListener('click', () => { this.potionModalTab = 'satchel'; this.renderPotionModal(); });
    document.getElementById('tab-cauldron').addEventListener('click', () => { this.potionModalTab = 'cauldron'; this.renderPotionModal(); });
    document.getElementById('tab-recipes').addEventListener('click', () => { this.potionModalTab = 'recipes'; this.renderPotionModal(); });

    document.getElementById('btn-hatchery').addEventListener('click', () => {
      if (this.mode === 'hatchery') this.closeHatcheryModal();
      else if (this.mode === 'playing' || this.mode === 'potion') this.openHatcheryModal('nests');
    });
    document.getElementById('btn-close-hatchery').addEventListener('click', () => this.closeHatcheryModal());
    document.getElementById('htab-nests').addEventListener('click', () => { this.hatcheryTab = 'nests'; this.renderHatcheryModal(); });
    document.getElementById('htab-dragons').addEventListener('click', () => { this.hatcheryTab = 'dragons'; this.renderHatcheryModal(); });
    document.getElementById('htab-missions').addEventListener('click', () => { this.hatcheryTab = 'missions'; this.renderHatcheryModal(); });
    document.getElementById('htab-codex').addEventListener('click', () => { this.hatcheryTab = 'codex'; this.renderHatcheryModal(); });

    document.getElementById('btn-graphics').addEventListener('click', () => {
      this.manualGraphicsOverride = true;
      this.setGraphicsLow(!this.graphicsLow, false);
      document.getElementById('perf-status-note').textContent = this.graphicsLow
        ? 'Low graphics mode active (reduced effects for battery & FPS).'
        : 'High graphics mode active (cozy atmospheric details enabled).';
    });
    document.getElementById('btn-map').addEventListener('click', () => {
      if (this.mode === 'map') this.closeMapModal();
      else if (this.mode === 'playing' || this.mode === 'potion' || this.mode === 'hatchery' || this.mode === 'quest') this.openMapModal();
    });
    document.getElementById('btn-close-map').addEventListener('click', () => this.closeMapModal());
    document.getElementById('btn-title-tutorial').addEventListener('click', () => {
      document.getElementById('title-overlay').classList.remove('active');
      this.openTutorialModal(0, 'title');
    });
    document.getElementById('btn-pause-tutorial').addEventListener('click', () => this.openTutorialModal(0, 'paused'));
    document.getElementById('btn-close-tutorial').addEventListener('click', () => this.closeTutorialModal());
    document.getElementById('btn-tut-prev').addEventListener('click', () => {
      if (this.tutorialStep > 0) { this.tutorialStep--; this.renderTutorialModal(); }
    });
    document.getElementById('btn-tut-next').addEventListener('click', () => {
      if (this.tutorialStep < 5) { this.tutorialStep++; this.renderTutorialModal(); }
      else { this.closeTutorialModal(); }
    });

    document.getElementById('btn-victory-continue').addEventListener('click', () => {
      document.getElementById('victory-overlay').classList.remove('active');
      this.mode = 'playing';
    });
    document.getElementById('btn-victory-home').addEventListener('click', () => {
      this.travelToLevel('level1');
    });

    document.getElementById('btn-save-now').addEventListener('click', () => {
      this.saveProgress();
      const note = document.getElementById('perf-status-note');
      if (note) note.textContent = 'Progress saved safely to this browser!';
      this.audio.playPickup(false);
    });

    document.getElementById('btn-reset-save').addEventListener('click', () => {
      const btn = document.getElementById('btn-reset-save');
      if (!this.resetConfirmArmed) {
        this.resetConfirmArmed = true;
        btn.textContent = 'Tap Again to Confirm Reset';
        setTimeout(() => { this.resetConfirmArmed = false; btn.textContent = 'Reset Save Data'; }, 4000);
        return;
      }
      try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
      window.location.reload();
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
      this.loadLevel(this.level.id);
      this.togglePause();
    });
    document.getElementById('btn-respawn-cp').addEventListener('click', () => this.respawnAtCheckpoint());
    document.getElementById('btn-gameover-restart').addEventListener('click', () => {
      document.getElementById('gameover-overlay').classList.remove('active');
      this.mode = 'playing';
      this.loadLevel(this.level.id);
    });

    const gfxBtn = document.getElementById('btn-graphics');
    if (gfxBtn) gfxBtn.textContent = this.graphicsLow ? 'Graphics: Low' : 'Graphics: High';

    const tick = (now) => {
      const dt = this.lastTime ? (now - this.lastTime) / 1000 : 0.016;
      this.lastTime = now;
      this.update(dt);
      this.render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

window.addEventListener('load', () => {
  const game = new Game();
  game.start();
});
