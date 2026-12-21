'use strict';

// =========================================================================
// 9. MAIN GAME ENGINE (STAGE 1-4: POTIONS + HATCHERY + DRAGONS)
// =========================================================================
class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d', { alpha: false }) || this.canvas.getContext('2d');
    this.audio = new AudioEngine();
    this.input = new InputManager();
    this.ui = new UIManager();
    this.tutorial = new InteractiveTutorial(this);
    this.recipeSage = new RecipeSageManager(this);
    this.ch2 = new Chapter2Manager(this);
    this.ch3 = new Chapter3Manager(this);
    this.ch4 = new Chapter4Manager(this);
    this.ch5 = new Chapter5Manager(this);
    this.ch6 = new Chapter6Manager(this);
    this.ch7 = new Chapter7Manager(this);
    this.ch8 = new Chapter8Manager(this);
    this.ch9 = new Chapter9Manager(this);
    this.ch10 = new Chapter10Manager(this);
    this.ch11 = new Chapter11Manager(this);
    this.ch12 = new Chapter12Manager(this);
    this.ch13 = new Chapter13Manager(this);
    this.ch14 = new Chapter14Manager(this);
    this.ch15 = new Chapter15Manager(this);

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
    this.worldProgress = {};
    this.openerStep = 0;
    this.resetConfirmArmed = false;
    this.visualTutStep = 0; // 0:Move, 1:Jump, 2:Cast, 3:Talk Oakhart, 4:Hatch Egg, 5:Climb Vine, 6:Brew Potion, 7:Done
    this._tutBrewed = false;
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

    this.stars = Array.from({ length: 24 }, () => ({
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

  getLevelState(levelId) {
    if (!this.worldProgress[levelId]) {
      this.worldProgress[levelId] = { collectedIds: [], deadEnemies: [], bossDefeated: false };
    }
    return this.worldProgress[levelId];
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
        worldProgress: this.worldProgress,
        tutStep: this.tutorial ? this.tutorial.step : 12,
        ch2TutStep: this.ch2 ? this.ch2.tutStep : 0,
        ch2TutDone: this.ch2 ? this.ch2.tutDone : false,
        ch3TutStep: this.ch3 ? this.ch3.tutStep : 0,
        ch3TutDone: this.ch3 ? this.ch3.tutDone : false,
        ch4TutStep: this.ch4 ? this.ch4.tutStep : 0,
        ch4TutDone: this.ch4 ? this.ch4.tutDone : false,
        ch5TutStep: this.ch5 ? this.ch5.tutStep : 0,
        ch5TutDone: this.ch5 ? this.ch5.tutDone : false,
        ch6TutStep: this.ch6 ? this.ch6.tutStep : 0,
        ch6TutDone: this.ch6 ? this.ch6.tutDone : false,
        ch7TutStep: this.ch7 ? this.ch7.tutStep : 0,
        ch7TutDone: this.ch7 ? this.ch7.tutDone : false,
        ch8TutStep: this.ch8 ? this.ch8.tutStep : 0,
        ch8TutDone: this.ch8 ? this.ch8.tutDone : false,
        ch9TutStep: this.ch9 ? this.ch9.tutStep : 0,
        ch9TutDone: this.ch9 ? this.ch9.tutDone : false,
        ch10TutStep: this.ch10 ? this.ch10.tutStep : 0,
        ch10TutDone: this.ch10 ? this.ch10.tutDone : false,
        ch11TutStep: this.ch11 ? this.ch11.tutStep : 0,
        ch11TutDone: this.ch11 ? this.ch11.tutDone : false,
        ch12TutStep: this.ch12 ? this.ch12.tutStep : 0,
        ch12TutDone: this.ch12 ? this.ch12.tutDone : false,
        ch13TutStep: this.ch13 ? this.ch13.tutStep : 0,
        ch13TutDone: this.ch13 ? this.ch13.tutDone : false,
        ch14TutStep: this.ch14 ? this.ch14.tutStep : 0,
        ch14TutDone: this.ch14 ? this.ch14.tutDone : false,
        ch15TutStep: this.ch15 ? this.ch15.tutStep : 0,
        ch15TutDone: this.ch15 ? this.ch15.tutDone : false,
        visualTutStep: this.visualTutStep,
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
      if (data.worldProgress && typeof data.worldProgress === 'object') {
        this.worldProgress = data.worldProgress;
      }
      if (data.levelId && LEVELS[data.levelId]) {
        this.loadLevel(data.levelId);
      } else {
        this.loadLevel(this.level.id);
      }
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
      if (this.clearedLevels.includes('level5') && !this.unlockedLevels.includes('level6')) this.unlockedLevels.push('level6');
      if (this.clearedLevels.includes('level8') && !this.unlockedLevels.includes('level9')) this.unlockedLevels.push('level9');
      if (this.clearedLevels.includes('level11') && !this.unlockedLevels.includes('level12')) this.unlockedLevels.push('level12');
      if (this.clearedLevels.includes('level14') && !this.unlockedLevels.includes('level15')) this.unlockedLevels.push('level15');
      if (this.clearedLevels.includes('level17') && !this.unlockedLevels.includes('level18')) this.unlockedLevels.push('level18');
      if (this.clearedLevels.includes('level20') && !this.unlockedLevels.includes('level21')) this.unlockedLevels.push('level21');
      if (this.clearedLevels.includes('level23') && !this.unlockedLevels.includes('level24')) this.unlockedLevels.push('level24');
      if (this.clearedLevels.includes('level26') && !this.unlockedLevels.includes('level27')) this.unlockedLevels.push('level27');
      if (this.clearedLevels.includes('level29') && !this.unlockedLevels.includes('level30')) this.unlockedLevels.push('level30');
      if (this.clearedLevels.includes('level32') && !this.unlockedLevels.includes('level33')) this.unlockedLevels.push('level33');
      if (this.clearedLevels.includes('level37') && !this.unlockedLevels.includes('level38')) this.unlockedLevels.push('level38');
      if (this.clearedLevels.includes('level42') && !this.unlockedLevels.includes('level43')) this.unlockedLevels.push('level43');
      if (this.clearedLevels.includes('level47') && !this.unlockedLevels.includes('level48')) this.unlockedLevels.push('level48');
      if (this.clearedLevels.includes('level52') && !this.unlockedLevels.includes('level53')) this.unlockedLevels.push('level53');
      if (this.ch15 && typeof data.ch15TutStep === 'number') {
        this.ch15.tutStep = data.ch15TutStep;
        this.ch15.tutDone = !!data.ch15TutDone;
      }
      if (this.ch14 && typeof data.ch14TutStep === 'number') {
        this.ch14.tutStep = data.ch14TutStep;
        this.ch14.tutDone = !!data.ch14TutDone;
      }
      if (this.ch13 && typeof data.ch13TutStep === 'number') {
        this.ch13.tutStep = data.ch13TutStep;
        this.ch13.tutDone = !!data.ch13TutDone;
      }
      if (this.ch12 && typeof data.ch12TutStep === 'number') {
        this.ch12.tutStep = data.ch12TutStep;
        this.ch12.tutDone = !!data.ch12TutDone;
      }
      if (this.ch11 && typeof data.ch11TutStep === 'number') {
        this.ch11.tutStep = data.ch11TutStep;
        this.ch11.tutDone = !!data.ch11TutDone;
      }
      if (this.ch10 && typeof data.ch10TutStep === 'number') {
        this.ch10.tutStep = data.ch10TutStep;
        this.ch10.tutDone = !!data.ch10TutDone;
      }
      if (this.ch9 && typeof data.ch9TutStep === 'number') {
        this.ch9.tutStep = data.ch9TutStep;
        this.ch9.tutDone = !!data.ch9TutDone;
      }
      if (this.ch8 && typeof data.ch8TutStep === 'number') {
        this.ch8.tutStep = data.ch8TutStep;
        this.ch8.tutDone = !!data.ch8TutDone;
      }
      if (this.ch7 && typeof data.ch7TutStep === 'number') {
        this.ch7.tutStep = data.ch7TutStep;
        this.ch7.tutDone = !!data.ch7TutDone;
      }
      if (this.ch6 && typeof data.ch6TutStep === 'number') {
        this.ch6.tutStep = data.ch6TutStep;
        this.ch6.tutDone = !!data.ch6TutDone;
      }
      if (this.ch5 && typeof data.ch5TutStep === 'number') {
        this.ch5.tutStep = data.ch5TutStep;
        this.ch5.tutDone = !!data.ch5TutDone;
      }
      if (this.ch4 && typeof data.ch4TutStep === 'number') {
        this.ch4.tutStep = data.ch4TutStep;
        this.ch4.tutDone = !!data.ch4TutDone;
      }
      if (this.ch3 && typeof data.ch3TutStep === 'number') {
        this.ch3.tutStep = data.ch3TutStep;
        this.ch3.tutDone = !!data.ch3TutDone;
      }
      if (this.ch2 && typeof data.ch2TutStep === 'number') {
        this.ch2.tutStep = data.ch2TutStep;
        this.ch2.tutDone = !!data.ch2TutDone;
      }
      if (this.tutorial) {
        if (typeof data.tutStep === 'number') {
          this.tutorial.step = data.tutStep;
          this.tutorial.done = data.tutStep >= this.tutorial.totalSteps;
        } else if (this.dragons.length > 0 || this.quests.completed.length > 0) {
          this.tutorial.step = this.tutorial.totalSteps;
          this.tutorial.done = true;
        }
      }
      if (typeof data.visualTutStep === 'number') this.visualTutStep = data.visualTutStep;
      else if (this.dragons.length > 0 || this.quests.completed.length > 0) this.visualTutStep = 7;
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

    const lvState = this.getLevelState(this.level.id);
    this.collectibles.forEach(c => { if (lvState.collectedIds.includes(c.id)) c.collected = true; });
    this.enemies.forEach(e => { if (lvState.deadEnemies.includes(e.id)) e.dead = true; });
    if (this.miniBoss && lvState.bossDefeated) this.miniBoss.defeated = true;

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
    document.getElementById('boss-bar').classList.remove('visible');
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.showLumiHint('Restored at your Starlight Checkpoint!');
  }

  selectSpell(idx) {
    this.selectedSpellIdx = EASING.clamp(idx, 0, SPELLS.length - 1);
    this.ui.renderSpellBar(this.selectedSpellIdx, (i) => this.selectSpell(i));
  }

  castActiveSpell() {
    if (this.mode !== 'playing') return;
    if (this.recipeSage && this.recipeSage.tryInteract()) return;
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
    const compBonus = (comp && (comp.type === 'fire' || comp.type === 'golden')) ? (comp.awakened ? 2 : 1) : 0;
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
    else if (potionId === 'magmaBrew') { this.player.buffs.firePower = 30; msg = 'Magma Brew: +Spell Power (30s)!'; }
    else if (potionId === 'astralDraught') { this.player.mana = this.player.maxMana; this.player.buffs.speed = 25; msg = 'Astral Draught: Full Mana & Speed!'; }
    else if (potionId === 'venomVial') { this.player.hp = Math.min(this.player.maxHp, this.player.hp + 3); this.player.shieldActive = true; msg = 'Venom Vial: +3 Hearts & Shield!'; }
    else if (potionId === 'eclipseElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 12; msg = 'Eclipse Elixir: Full Restore & 12s Aura!'; }
    else if (potionId === 'tidalElixir') { this.player.hp = Math.min(this.player.maxHp, this.player.hp + 4); this.player.mana = this.player.maxMana; msg = 'Tidal Elixir: +4 Hearts & Full Mana!'; }
    else if (potionId === 'chronoTonic') { if (this.ch3) this.ch3.timeDilation = 12; msg = 'Chrono Tonic: Time Slowed (12s)!'; }
    else if (potionId === 'mirageDraught') { this.player.invuln = 8; this.player.buffs.speed = 25; msg = 'Mirage Draught: Phase Cloak & Speed!'; }
    else if (potionId === 'primordialNectar') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 15; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Primordial Nectar: Full Restore & Strike Ready!'; }
    else if (potionId === 'forgeTonic') { this.player.buffs.firePower = 35; this.player.shieldActive = true; msg = 'Forge Tonic: +Spell Power & Frost Shield!'; }
    else if (potionId === 'nebulaNectar') { this.player.mana = this.player.maxMana; this.player.buffs.speed = 30; this.player.buffs.glow = 30; msg = 'Nebula Nectar: Full Mana, Speed & Glow!'; }
    else if (potionId === 'aetherDraft') { this.player.buffs.featherfall = 35; this.player.buffs.stormJump = 35; msg = 'Aether Draft: Featherfall & Storm Jump!'; }
    else if (potionId === 'zenithElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 15; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Zenith Elixir: Full Restore & Strike Ready!'; }
    else if (potionId === 'dreamTonic') { this.player.mana = this.player.maxMana; this.player.invuln = 10; msg = 'Dream Tonic: Full Mana & 10s Dream Cloak!'; }
    else if (potionId === 'prismBrew') { this.player.buffs.firePower = 40; this.player.shieldActive = true; msg = 'Prism Brew: +Spell Power (40s) & Shield!'; }
    else if (potionId === 'voidDraft') { this.player.buffs.speed = 30; this.player.buffs.stormJump = 30; this.player.buffs.featherfall = 30; msg = 'Void Draft: Speed, Jump & Glide!'; }
    else if (potionId === 'nexusElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 18; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Nexus Elixir: Full Restore & Strike Ready!'; }
    else if (potionId === 'horizonBrew') { this.player.mana = this.player.maxMana; this.player.invuln = 12; msg = 'Horizon Brew: Full Mana & 12s Event Cloak!'; }
    else if (potionId === 'solarElixir') { this.player.buffs.firePower = 45; this.player.buffs.speed = 35; msg = 'Solar Elixir: +Spell Power & Speed!'; }
    else if (potionId === 'quasarDraught') { this.player.hp = Math.min(this.player.maxHp, this.player.hp + 4); this.player.shieldActive = true; if (this.ch3) this.ch3.timeDilation = 10; msg = 'Quasar Draught: +4 Hearts, Shield & Time Slow!'; }
    else if (potionId === 'infinityNectar') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 20; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Infinity Nectar: Full Restore & Strike Ready!'; }
    else if (potionId === 'borealBrew') { this.player.hp = Math.min(this.player.maxHp, this.player.hp + 4); this.player.shieldActive = true; msg = 'Boreal Brew: +4 Hearts & Frost Shield!'; }
    else if (potionId === 'auroraTonic') { this.player.mana = this.player.maxMana; this.player.buffs.speed = 35; this.player.buffs.featherfall = 35; msg = 'Aurora Tonic: Full Mana, Speed & Glide!'; }
    else if (potionId === 'rimeDraft') { this.player.buffs.firePower = 45; if (this.ch3) this.ch3.timeDilation = 12; msg = 'Rime Draft: +Spell Power & 12s Time Slow!'; }
    else if (potionId === 'zeroElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 20; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Absolute Elixir: Full Restore & Strike Ready!'; }
    else if (potionId === 'duneBrew') { this.player.buffs.speed = 40; this.player.buffs.stormJump = 40; msg = 'Dune Brew: 40s Speed & Storm Jump!'; }
    else if (potionId === 'scarabTonic') { this.player.buffs.firePower = 50; this.player.shieldActive = true; msg = 'Scarab Tonic: +Spell Power (50s) & Shield!'; }
    else if (potionId === 'oasisDraft') { this.player.hp = Math.min(this.player.maxHp, this.player.hp + 5); this.player.mana = this.player.maxMana; msg = 'Oasis Draft: +5 Hearts & Full Mana!'; }
    else if (potionId === 'pharaohElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 22; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Pharaoh Elixir: Full Restore & Strike Ready!'; }
    else if (potionId === 'voltBrew') { this.player.mana = this.player.maxMana; this.player.buffs.firePower = 50; msg = 'Volt Brew: Full Mana & +Spell Power (50s)!'; }
    else if (potionId === 'cycloneTonic') { this.player.buffs.speed = 45; this.player.buffs.featherfall = 45; this.player.buffs.stormJump = 45; msg = 'Cyclone Tonic: Speed, Glide & Storm Jump!'; }
    else if (potionId === 'tempestDraft') { this.player.hp = Math.min(this.player.maxHp, this.player.hp + 5); this.player.shieldActive = true; msg = 'Tempest Draft: +5 Hearts & Frost Shield!'; }
    else if (potionId === 'sovereignElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 24; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Sovereign Elixir: Full Restore & Strike Ready!'; }
    else if (potionId === 'dawnBrew') { this.player.hp = this.player.maxHp; this.player.buffs.firePower = 55; msg = 'Dawn Brew: Full HP & +Spell Power (55s)!'; }
    else if (potionId === 'tapestryTonic') { this.player.mana = this.player.maxMana; this.player.buffs.speed = 50; this.player.buffs.featherfall = 50; msg = 'Tapestry Tonic: Full Mana, Speed & Glide!'; }
    else if (potionId === 'radianceDraft') { this.player.shieldActive = true; if (this.ch3) this.ch3.timeDilation = 15; msg = 'Radiance Draft: Frost Shield & 15s Time Slow!'; }
    else if (potionId === 'genesisElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 30; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Genesis Elixir: Full Restore & Strike Ready!'; }
    else if (potionId === 'umbraBrew') { this.player.buffs.firePower = 60; this.player.invuln = 12; msg = 'Umbra Brew: +Spell Power (60s) & 12s Cloak!'; }
    else if (potionId === 'penumbraTonic') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.shieldActive = true; msg = 'Penumbra Tonic: Full Restore & Frost Shield!'; }
    else if (potionId === 'coronaDraft') { this.player.buffs.speed = 50; this.player.buffs.featherfall = 50; if (this.ch3) this.ch3.timeDilation = 15; msg = 'Corona Draft: Speed, Glide & 15s Time Slow!'; }
    else if (potionId === 'totalEclipseElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 30; if (this.ch11) this.ch11.overdriveTimer = 45; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Total Eclipse Elixir: Full Restore & Overdrive!'; }
    else if (potionId === 'brambleBrew') { this.player.buffs.firePower = 65; this.player.shieldActive = true; msg = 'Bramble Brew: +Spell Power (65s) & Shield!'; }
    else if (potionId === 'sporeTonic') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 15; msg = 'Spore Tonic: Full Restore & 15s Cloak!'; }
    else if (potionId === 'canopyDraft') { this.player.buffs.speed = 55; this.player.buffs.featherfall = 55; if (this.ch3) this.ch3.timeDilation = 15; msg = 'Canopy Draft: Speed, Glide & 15s Time Slow!'; }
    else if (potionId === 'worldrootElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 35; if (this.ch11) this.ch11.overdriveTimer = 45; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'World-Root Elixir: Full Restore & Overdrive!'; }
    else if (potionId === 'cogworkBrew') { this.player.buffs.firePower = 70; this.player.shieldActive = true; msg = 'Cogwork Brew: +Spell Power (70s) & Shield!'; }
    else if (potionId === 'pendulumTonic') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; if (this.ch3) this.ch3.timeDilation = 18; msg = 'Pendulum Tonic: Full Restore & 18s Time Slow!'; }
    else if (potionId === 'mainspringDraft') { this.player.buffs.speed = 60; this.player.buffs.featherfall = 60; this.player.invuln = 15; msg = 'Mainspring Draft: Speed, Glide & 15s Cloak!'; }
    else if (potionId === 'horologiumElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 40; if (this.ch11) this.ch11.overdriveTimer = 60; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Horologium Elixir: Full Restore & Overdrive!'; }
    else if (potionId === 'obsidianBrew') { this.player.buffs.firePower = 75; this.player.shieldActive = true; msg = 'Obsidian Brew: +Spell Power (75s) & Shield!'; }
    else if (potionId === 'plasmaTonic') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 20; msg = 'Plasma Tonic: Full Restore & 20s Cloak!'; }
    else if (potionId === 'calderaDraft') { this.player.buffs.speed = 65; this.player.buffs.featherfall = 65; if (this.ch3) this.ch3.timeDilation = 20; msg = 'Caldera Draft: Speed, Glide & 20s Time Slow!'; }
    else if (potionId === 'calderaThroneElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 45; if (this.ch11) this.ch11.overdriveTimer = 60; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Caldera Throne Elixir: Full Restore & Overdrive!'; }
    else if (potionId === 'starlightBrew') { this.player.buffs.firePower = 85; this.player.shieldActive = true; msg = 'Starlight Brew: +Spell Power (85s) & Shield!'; }
    else if (potionId === 'nebulonTonic') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 25; msg = 'Nebulon Tonic: Full Restore & 25s Cloak!'; }
    else if (potionId === 'celestialDraft') { this.player.buffs.speed = 75; this.player.buffs.featherfall = 75; if (this.ch3) this.ch3.timeDilation = 25; msg = 'Celestial Draft: Speed, Glide & 25s Time Slow!'; }
    else if (potionId === 'astralApexElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 50; if (this.ch11) this.ch11.overdriveTimer = 75; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Astral Apex Elixir: Full Restore & Overdrive!'; }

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
      if (this.tutorial) this.tutorial.onPotionBrewed();
      this._tutBrewed = true;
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

  grantDragonXp(d, amount) {
    if (!d || d.stage >= 3) return false;
    d.xp += amount;
    let evolved = false;
    while (d.stage < 3 && d.xp >= LIFE_STAGES[d.stage].xpNeed) {
      d.xp -= LIFE_STAGES[d.stage].xpNeed;
      d.stage++;
      evolved = true;
      this.discoveredDragons[d.type] = Math.max(this.discoveredDragons[d.type] ?? 0, d.stage);
    }
    if (d.stage >= 3) d.xp = 0;
    return evolved;
  }

  awakenDragon(dragonId) {
    const d = this.dragons.find(x => x.id === dragonId);
    if (!d || d.awakened) return;
    const eggIdx = this.eggs.findIndex(e => e.type === d.type);
    if (eggIdx === -1) return;
    this.eggs.splice(eggIdx, 1);
    this.selectedEggIdx = Math.max(0, Math.min(this.selectedEggIdx, this.eggs.length - 1));
    d.awakened = true;
    const dt = DRAGON_TYPES[d.type];
    this.audio.playQuestComplete();
    this.hatchAnim.msg = `✦ ${dt.name} Awakened! Passive ability permanently upgraded!`;
    this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
    this.saveProgress();
    this.renderHatcheryModal();
  }

  feedDragon(dragonId) {
    const d = this.dragons.find(x => x.id === dragonId);
    if (!d || d.stage >= 3 || this.gold < 5) return;
    this.gold -= 5;
    const evolved = this.grantDragonXp(d, 15);
    if (evolved) this.audio.playHatchFanfare();
    else this.audio.playPickup(false);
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
      const awakenedDescs = {
        forest: 'Gently restores 1 heart every 22s when injured (Awakened!).',
        fire: '+2 bonus damage to all arcane spells (Awakened!).',
        ice: '2.7x passive mana regeneration (Awakened!).',
        storm: '+24% movement speed & +18% jump height (Awakened!).',
        shadow: 'Doubled 260px loot magnet for coins & herbs (Awakened!).',
        golden: '+2 bonus Gold on coin pickups & +2 spell damage (Awakened!).'
      };
      for (const d of this.dragons) {
        const dt = DRAGON_TYPES[d.type];
        const st = LIFE_STAGES[d.stage];
        const isComp = this.activeDragonId === d.id && !d.mission;
        const hasDupEgg = !d.awakened && this.eggs.some(e => e.type === d.type);
        const xpPct = d.stage >= 3 ? 100 : Math.min(100, Math.round((d.xp / st.xpNeed) * 100));
        html += `<div class="item-card ${isComp ? 'highlight' : ''}">
          <div>
            <div class="item-title">
              <span><span class="dot-swatch" style="background:${dt.color};"></span>${dt.name}${d.awakened ? ` <span style="color:${PALETTE.gold};font-size:10px;">✦ Awakened</span>` : ''}</span>
              <span style="font-size:10.5px;color:${PALETTE.lime};">${st.name}</span>
            </div>
            <div class="item-desc" style="margin-top:3px;"><strong>${dt.abilityName}:</strong> ${d.awakened ? (awakenedDescs[d.type] || (dt.abilityDesc + " (Awakened!)")) : dt.abilityDesc}</div>
            <div style="font-size:10.5px;margin-top:5px;color:rgba(210,228,244,0.72);">${d.stage >= 3 ? 'Max Stage (Elder)' : `Growth XP: ${d.xp}/${st.xpNeed}`}</div>
            <div class="xp-track"><div class="xp-fill" style="width:${xpPct}%;"></div></div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
            ${d.mission ? `<span style="font-size:11px;color:${PALETTE.gold};font-weight:700;">On Mission...</span>` :
              `<button class="neon-btn small ${isComp ? 'lime' : ''}" data-comp="${d.id}" style="flex:1;">${isComp ? 'Active Companion' : 'Fly With Me'}</button>`}
            ${d.stage < 3 ? `<button class="neon-btn small gold" data-feed="${d.id}" ${this.gold >= 5 ? '' : 'disabled'}>Feed (5G)</button>` : ''}
            ${hasDupEgg ? `<button class="neon-btn small magenta" data-awaken="${d.id}" style="width:100%;">✦ Awaken Passive (Use ${dt.title} Egg)</button>` : ''}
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
      bodyEl.querySelectorAll('[data-awaken]').forEach(btn => btn.addEventListener('click', () => this.awakenDragon(btn.getAttribute('data-awaken'))));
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
      titleEl.textContent = `Dragon Collection (${count}/${Object.keys(DRAGON_TYPES).length} Discovered)`;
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
    subEl.textContent = `Realms Unlocked: ${this.unlockedLevels.length}/${LEVEL_ORDER.length} • Cleared: ${this.clearedLevels.length}/${LEVEL_ORDER.length} • Return to Level 1 anytime for the Village.`;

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
        <div class="vstat">Realms Cleared<strong>${this.clearedLevels.length} / ${LEVEL_ORDER.length}</strong></div>
        <div class="vstat">Dragons Hatched<strong>${this.dragons.length} (${Object.keys(this.discoveredDragons).length}/${Object.keys(DRAGON_TYPES).length} Species)</strong></div>
        <div class="vstat">Quests Completed<strong>${this.quests.completed.length} / ${Object.keys(QUEST_DEFS).length}</strong></div>
        <div class="vstat">Treasure &amp; Trees<strong>${this.gold}G • ${this.diamonds}D • ${grownTrees} Trees</strong></div>`;
    }
    const ch2Btn = document.getElementById('btn-victory-ch2');
    if (ch2Btn) ch2Btn.hidden = !this.unlockedLevels.includes('level6') || this.level.chapter >= 2;
    const ch3Btn = document.getElementById('btn-victory-ch3');
    if (ch3Btn) ch3Btn.hidden = !this.unlockedLevels.includes('level9') || this.level.chapter >= 3;
    const ch4Btn = document.getElementById('btn-victory-ch4');
    if (ch4Btn) ch4Btn.hidden = !this.unlockedLevels.includes('level12') || this.level.chapter >= 4;
    const ch5Btn = document.getElementById('btn-victory-ch5');
    if (ch5Btn) ch5Btn.hidden = !this.unlockedLevels.includes('level15') || this.level.chapter >= 5;
    const ch6Btn = document.getElementById('btn-victory-ch6');
    if (ch6Btn) ch6Btn.hidden = !this.unlockedLevels.includes('level18') || this.level.chapter >= 6;
    const ch7Btn = document.getElementById('btn-victory-ch7');
    if (ch7Btn) ch7Btn.hidden = !this.unlockedLevels.includes('level21') || this.level.chapter >= 7;
    const ch8Btn = document.getElementById('btn-victory-ch8');
    if (ch8Btn) ch8Btn.hidden = !this.unlockedLevels.includes('level24') || this.level.chapter >= 8;
    const ch9Btn = document.getElementById('btn-victory-ch9');
    if (ch9Btn) ch9Btn.hidden = !this.unlockedLevels.includes('level27') || this.level.chapter >= 9;
    const ch10Btn = document.getElementById('btn-victory-ch10');
    if (ch10Btn) ch10Btn.hidden = !this.unlockedLevels.includes('level30') || this.level.chapter >= 10;
    const ch11Btn = document.getElementById('btn-victory-ch11');
    if (ch11Btn) ch11Btn.hidden = !this.unlockedLevels.includes('level33') || this.level.chapter >= 11;
    const ch12Btn = document.getElementById('btn-victory-ch12');
    if (ch12Btn) ch12Btn.hidden = !this.unlockedLevels.includes('level38') || this.level.chapter >= 12;
    const ch13Btn = document.getElementById('btn-victory-ch13');
    if (ch13Btn) ch13Btn.hidden = !this.unlockedLevels.includes('level43') || this.level.chapter >= 13;
    const ch14Btn = document.getElementById('btn-victory-ch14');
    if (ch14Btn) ch14Btn.hidden = !this.unlockedLevels.includes('level48') || this.level.chapter >= 14;
    const ch15Btn = document.getElementById('btn-victory-ch15');
    if (ch15Btn) ch15Btn.hidden = !this.unlockedLevels.includes('level53') || this.level.chapter === 15;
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
    if (this.ch3 && this.ch3.tryWarpInteract()) return;
    if (this.ch11 && this.ch11.tryPedestalInteract()) return;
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
    if (this.recipeSage && this.recipeSage.isPlayerNear()) return true;
    if (this.ch11 && this.ch11.isNearPedestal()) return true;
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
    if (this.tutorial) this.tutorial.update(dtBase);
    if (this.recipeSage) this.recipeSage.update(dtBase);
    if (this.ch2) this.ch2.update(dtBase);
    if (this.ch3) this.ch3.update(dtBase);
    if (this.ch4) this.ch4.update(dtBase);
    if (this.ch5) this.ch5.update(dtBase);
    if (this.ch6) this.ch6.update(dtBase);
    if (this.ch7) this.ch7.update(dtBase);
    if (this.ch8) this.ch8.update(dtBase);
    if (this.ch9) this.ch9.update(dtBase);
    if (this.ch10) this.ch10.update(dtBase);
    if (this.ch11) this.ch11.update(dtBase);
    if (this.ch12) this.ch12.update(dtBase);
    if (this.ch13) this.ch13.update(dtBase);
    if (this.ch14) this.ch14.update(dtBase);
    if (this.ch15) this.ch15.update(dtBase);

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

    if (this.level.witchHut && Math.random() < 0.03) {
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
        const magRange = activeDragon.awakened ? 260 : 130;
        if (Math.hypot(this.player.x - c.x, (this.player.y - 22) - c.y) < magRange) {
          c.x = EASING.lerp(c.x, this.player.x, 0.10);
          c.y = EASING.lerp(c.y, this.player.y - 22, 0.10);
        }
      }
      if (Math.hypot(this.player.x - c.x, (this.player.y - 20 * this.player.getScale()) - c.y) < 34) {
        c.collected = true;
        const lvState = this.getLevelState(this.level.id);
        if (!lvState.collectedIds.includes(c.id)) lvState.collectedIds.push(c.id);
        if (c.kind === 'gold') {
          const bonus = (activeDragon && activeDragon.type === 'golden') ? (activeDragon.awakened ? 2 : 1) : 0;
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
          const existingDragon = this.dragons.find(d => d.type === dtInfo.id);
          const hasEgg = this.eggs.some(e => e.type === dtInfo.id);
          if (existingDragon || hasEgg) {
            this.ingredients.dragonScale = (this.ingredients.dragonScale || 0) + 1;
            if (existingDragon) {
              const evolved = this.grantDragonXp(existingDragon, 35);
              this.audio.playHatchFanfare();
              this.addFloatingText(c.x, c.y - 18, evolved ? `${dtInfo.name} Evolved! +1 Scale` : `Dragon Essence: +35 XP & +1 Scale!`, PALETTE.gold);
              this.showLumiHint(`Duplicate ${dtInfo.title} Egg shattered into Essence! ${dtInfo.name} gained +35 XP and you got +1 Dragon Scale.`);
            } else {
              this.gold += 10;
              this.audio.playPickup(true);
              this.addFloatingText(c.x, c.y - 18, 'Dragon Essence: +10G & +1 Scale!', PALETTE.gold);
              this.showLumiHint(`Duplicate ${dtInfo.title} Egg converted into +10 Gold and +1 Dragon Scale!`);
            }
          } else {
            this.eggs.push({ id: 'egg_' + Date.now() + '_' + c.id, type: dtInfo.id });
            this.audio.playHatchFanfare();
            this.addFloatingText(c.x, c.y - 18, `Found ${dtInfo.title} Egg!`, dtInfo.color);
            this.showLumiHint(`You found a dormant ${dtInfo.title} Egg! Press [H] or tap Hatchery to hatch it.`);
          }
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
        this.saveProgress();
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
      if (Math.random() < 0.15) {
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
            const lvState = this.getLevelState(this.level.id);
            if (!lvState.deadEnemies.includes(e.id)) lvState.deadEnemies.push(e.id);
            this.saveProgress();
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
            b.defeated = true;
            /* boss-gold-reward */
            const _lvlNum = parseInt(String(this.level.id).replace(/\D/g, ''), 10) || 1;
            const _bossGold = 25 + _lvlNum * 5 + (b.isFinalBoss ? 40 : 0);
            this.gold += _bossGold;
            this.addFloatingText(b.x, b.y - 72, `+${_bossGold} Gold!`, PALETTE.gold); this.slowMo = 1.5; this.camera.shake = 14;
            this.getLevelState(this.level.id).bossDefeated = true;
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
      const lx = Math.round(l.x), ly = Math.round(l.y);
      ctx.strokeText(l.text, lx, ly);
      ctx.fillStyle = l.fill;
      ctx.fillText(l.text, lx, ly);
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

  clearTutSpotlights() {
    document.querySelectorAll('.tut-spotlight').forEach(el => el.classList.remove('tut-spotlight'));
  }

  updateVisualTutorial() {
    const bar = document.getElementById('interactive-tut');
    if (!bar) return;
    if (this.mode !== 'playing' || this.visualTutStep >= 7) {
      bar.classList.remove('visible');
      this.clearTutSpotlights();
      return;
    }

    // Advance steps based on live player actions
    if (this.visualTutStep === 0 && Math.abs(this.player.vx) > 60) {
      this.visualTutStep = 1;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 1 && !this.player.onGround && this.player.vy < -120) {
      this.visualTutStep = 2;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 2 && this.player.castCharge > 0) {
      this.visualTutStep = 3;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 3 && (this.quests.active.length > 0 || this.quests.completed.length > 0)) {
      this.visualTutStep = 4;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 4 && this.dragons.length > 0) {
      this.visualTutStep = 5;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 5 && this.player.climbing) {
      this.visualTutStep = 6;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 6 && this._tutBrewed) {
      this.visualTutStep = 7;
      this.audio.playQuestComplete();
      this.addFloatingText(this.player.x, this.player.y - 68, 'Tutorial Complete!', PALETTE.gold);
      this.saveProgress();
      bar.classList.remove('visible');
      this.clearTutSpotlights();
      return;
    }

    const isTouch = document.body.classList.contains('is-touch');
    const steps = [
      { text: isTouch ? 'Tap & hold ← / → to move' : 'Press [A] / [D] to move left & right', ids: ['touch-left', 'touch-right'] },
      { text: isTouch ? 'Tap ↑ to jump over ledges' : 'Press [SPACE] to jump', ids: ['touch-jump'] },
      { text: isTouch ? 'Tap ✦ to cast Light Bolt' : 'Press [F] to cast your selected spell', ids: ['touch-cast'] },
      { text: isTouch ? 'Walk to Elder Oakhart & tap E' : 'Walk to Elder Oakhart & press [E] to talk', ids: ['touch-interact'] },
      { text: 'Open Hatchery & pour Glow Potion to hatch your Forest Egg!', ids: ['btn-hatchery'] },
      { text: isTouch ? 'Walk to the glowing vine & hold ↑ to climb' : 'Walk to the glowing vine & hold [W]/[↑] to climb', ids: ['touch-jump'] },
      { text: isTouch ? 'Stand by Witch Morwenna\'s Cauldron, tap E & brew a potion!' : 'Stand by Witch Morwenna\'s Cauldron, press [E] & brew a potion!', ids: ['touch-interact'] }
    ];

    const cur = steps[this.visualTutStep];
    bar.classList.add('visible');
    document.getElementById('itut-step').textContent = `Step ${this.visualTutStep + 1}/7`;
    document.getElementById('itut-text').textContent = cur.text;

    this.clearTutSpotlights();
    for (const id of cur.ids) {
      const el = document.getElementById(id);
      if (el) el.classList.add('tut-spotlight');
    }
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
    if (this.level.warpPads && this.level.warpPads.some(wp => Math.hypot(this.player.x - wp.x, this.player.y - wp.y) < 58)) return true;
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
    const _skyKey = zone + ':' + h;
    let sky = this._skyGrad;
    if (this._skyKey !== _skyKey || !sky) {
      sky = ctx.createLinearGradient(0, 0, 0, h);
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
    } else if (zone === 'astralzenith') {
      sky.addColorStop(0, '#04061a');
      sky.addColorStop(0.55, '#121d4f');
      sky.addColorStop(1, '#26174d');
    } else if (zone === 'prismvault') {
      sky.addColorStop(0, '#070821');
      sky.addColorStop(0.5, '#1f1654');
      sky.addColorStop(1, '#361a4a');
    } else if (zone === 'astralapex') {
      sky.addColorStop(0, '#030514');
      sky.addColorStop(0.5, '#142652');
      sky.addColorStop(1, '#3b2447');
    } else if (zone === 'caldera') {
      sky.addColorStop(0, '#12060c');
      sky.addColorStop(0.55, '#2e1018');
      sky.addColorStop(1, '#1a0c24');
    } else if (zone === 'astral') {
      sky.addColorStop(0, '#07051c');
      sky.addColorStop(0.5, '#1d124a');
      sky.addColorStop(1, '#0c233d');
    } else if (zone === 'abyss') {
      sky.addColorStop(0, '#030817');
      sky.addColorStop(0.55, '#08223d');
      sky.addColorStop(1, '#09384a');
    } else if (zone === 'chrono') {
      sky.addColorStop(0, '#120d26');
      sky.addColorStop(0.55, '#2b204d');
      sky.addColorStop(1, '#3d2c3b');
    } else if (zone === 'forge') {
      sky.addColorStop(0, '#12080a');
      sky.addColorStop(0.55, '#331712');
      sky.addColorStop(1, '#1d102b');
    } else if (zone === 'nebula') {
      sky.addColorStop(0, '#0a051f');
      sky.addColorStop(0.5, '#2b124c');
      sky.addColorStop(1, '#102b47');
    } else if (zone === 'clockwork') {
      sky.addColorStop(0, '#0a0814');
      sky.addColorStop(0.55, '#261b17');
      sky.addColorStop(1, '#122933');
    } else if (zone === 'pendulum') {
      sky.addColorStop(0, '#070b1a');
      sky.addColorStop(0.5, '#17243d');
      sky.addColorStop(1, '#2b1e16');
    } else if (zone === 'horologium') {
      sky.addColorStop(0, '#060814');
      sky.addColorStop(0.5, '#122d30');
      sky.addColorStop(1, '#302212');
    } else if (zone === 'verdant') {
      sky.addColorStop(0, '#04120c');
      sky.addColorStop(0.55, '#0e3322');
      sky.addColorStop(1, '#1d2b1a');
    } else if (zone === 'canopy') {
      sky.addColorStop(0, '#061412');
      sky.addColorStop(0.5, '#133b2d');
      sky.addColorStop(1, '#2b1630');
    } else if (zone === 'worldroot') {
      sky.addColorStop(0, '#040d0a');
      sky.addColorStop(0.5, '#0f3829');
      sky.addColorStop(1, '#2e2414');
    } else if (zone === 'eclipse') {
      sky.addColorStop(0, '#070414');
      sky.addColorStop(0.55, '#210f3b');
      sky.addColorStop(1, '#361630');
    } else if (zone === 'moonbridge') {
      sky.addColorStop(0, '#090517');
      sky.addColorStop(0.5, '#261442');
      sky.addColorStop(1, '#182442');
    } else if (zone === 'totaleclipse') {
      sky.addColorStop(0, '#04020a');
      sky.addColorStop(0.5, '#1a0a2e');
      sky.addColorStop(1, '#331d14');
    } else if (zone === 'cradle') {
      sky.addColorStop(0, '#12081c');
      sky.addColorStop(0.55, '#3b1936');
      sky.addColorStop(1, '#2b2442');
    } else if (zone === 'tapestry') {
      sky.addColorStop(0, '#0a0821');
      sky.addColorStop(0.5, '#261c52');
      sky.addColorStop(1, '#362736');
    } else if (zone === 'crown') {
      sky.addColorStop(0, '#0b0a24');
      sky.addColorStop(0.5, '#242954');
      sky.addColorStop(1, '#3b2438');
    } else if (zone === 'shoals') {
      sky.addColorStop(0, '#050a18');
      sky.addColorStop(0.55, '#112645');
      sky.addColorStop(1, '#1a1f42');
    } else if (zone === 'maelstrom') {
      sky.addColorStop(0, '#07081a');
      sky.addColorStop(0.5, '#1b1647');
      sky.addColorStop(1, '#0d2b40');
    } else if (zone === 'hurricane') {
      sky.addColorStop(0, '#060717');
      sky.addColorStop(0.5, '#18244a');
      sky.addColorStop(1, '#29223d');
    } else if (zone === 'dunes') {
      sky.addColorStop(0, '#0d081c');
      sky.addColorStop(0.55, '#2b1b36');
      sky.addColorStop(1, '#3d2817');
    } else if (zone === 'temple') {
      sky.addColorStop(0, '#120a1f');
      sky.addColorStop(0.5, '#332026');
      sky.addColorStop(1, '#1a2e38');
    } else if (zone === 'pharaoh') {
      sky.addColorStop(0, '#0c071a');
      sky.addColorStop(0.5, '#302216');
      sky.addColorStop(1, '#18333b');
    } else if (zone === 'boreal') {
      sky.addColorStop(0, '#040c1a');
      sky.addColorStop(0.55, '#0b2b3c');
      sky.addColorStop(1, '#103b38');
    } else if (zone === 'fjord') {
      sky.addColorStop(0, '#070b21');
      sky.addColorStop(0.5, '#13284a');
      sky.addColorStop(1, '#1a2442');
    } else if (zone === 'aurora') {
      sky.addColorStop(0, '#05081a');
      sky.addColorStop(0.5, '#0e3638');
      sky.addColorStop(1, '#241747');
    } else if (zone === 'horizon') {
      sky.addColorStop(0, '#050312');
      sky.addColorStop(0.55, '#190d38');
      sky.addColorStop(1, '#091f38');
    } else if (zone === 'solar') {
      sky.addColorStop(0, '#140605');
      sky.addColorStop(0.5, '#3b150c');
      sky.addColorStop(1, '#261029');
    } else if (zone === 'singularity') {
      sky.addColorStop(0, '#040314');
      sky.addColorStop(0.5, '#141242');
      sky.addColorStop(1, '#0a2b3d');
    } else if (zone === 'veil') {
      sky.addColorStop(0, '#0a061c');
      sky.addColorStop(0.55, '#25154a');
      sky.addColorStop(1, '#152d47');
    } else if (zone === 'prism') {
      sky.addColorStop(0, '#090b24');
      sky.addColorStop(0.5, '#1b2754');
      sky.addColorStop(1, '#2b1b4a');
    } else if (zone === 'nexus') {
      sky.addColorStop(0, '#060c1a');
      sky.addColorStop(0.5, '#123836');
      sky.addColorStop(1, '#241845');
    } else if (zone === 'zenith') {
      sky.addColorStop(0, '#0d0724');
      sky.addColorStop(0.5, '#291c59');
      sky.addColorStop(1, '#3b2b1d');
    } else if (zone === 'primordial') {
      sky.addColorStop(0, '#06051c');
      sky.addColorStop(0.5, '#19144f');
      sky.addColorStop(1, '#0d364d');
    } else if (zone === 'obsidian') {
      sky.addColorStop(0, '#09040e');
      sky.addColorStop(0.5, '#260c26');
      sky.addColorStop(1, '#171029');
    } else if (zone === 'spire') {
      sky.addColorStop(0, '#070417');
      sky.addColorStop(0.5, '#1c0f40');
      sky.addColorStop(1, '#10243d');
    } else {
      sky.addColorStop(0, PALETTE.bgDeep1);
      sky.addColorStop(0.55, PALETTE.forestTeal);
      sky.addColorStop(1, PALETTE.forestEmerald);
    }
      this._skyGrad = sky;
      this._skyKey = _skyKey;
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    if (window.BiomeVariety) window.BiomeVariety.drawBackground(this, ctx, this.camera ? this.camera.x : 0, this.camera ? this.camera.y : 0, w, h, this.time || 0);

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

    /* low-gfx-skip-birds */
    if (!this.graphicsLow) {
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

    /* low-gfx-skip-fog */
    if (!this.graphicsLow) {
    const fog = ctx.createLinearGradient(0, h * 0.56, 0, h);
    fog.addColorStop(0, hexToRgba(PALETTE.cyan, 0));
    fog.addColorStop(0.7, hexToRgba(PALETTE.cyan, GLOW_SETTINGS.fogAlpha));
    fog.addColorStop(1, hexToRgba(PALETTE.bgDeep1, 0.38));
    ctx.fillStyle = fog;
    ctx.fillRect(0, h * 0.56, w, h * 0.44);
    }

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
    const viewL = camX - 160, viewR = camX + w + 160;

    this.drawWitchHutAndHatchery(ctx, t);

    for (const pr of this.level.props) {
      if (pr.x < viewL || pr.x > viewR) continue;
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
      if (cp.x < viewL || cp.x > viewR) continue;
      ctx.fillStyle = '#221a45';
      ctx.beginPath();
      ctx.moveTo(cp.x - 14, cp.y); ctx.lineTo(cp.x - 8, cp.y - 44); ctx.lineTo(cp.x, cp.y - 56);
      ctx.lineTo(cp.x + 8, cp.y - 44); ctx.lineTo(cp.x + 14, cp.y);
      ctx.closePath(); ctx.fill();
      drawSoftGlowOrb(ctx, cp.x, cp.y - 42, cp.active ? 10 : 5, cp.active ? PALETTE.gold : PALETTE.purple, t, cp.x, false);
    }

    for (const cl of this.level.climbables) {
      if (cl.x + cl.w < viewL || cl.x > viewR) continue;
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
      if (p.x + p.w < viewL || p.x > viewR) continue;
      ctx.save();
      if (p.phasedOut) ctx.globalAlpha = 0.22;
      else if (p.phaseWarn && Math.floor(t * 18) % 2 === 0) ctx.globalAlpha = 0.55;
      if (this.graphicsLow) {
        ctx.fillStyle = '#11222b';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = hexToRgba(p.style === 'vine' ? PALETTE.cyan : PALETTE.lime, GLOW_SETTINGS.outlineAlpha);
        ctx.fillRect(p.x + 4, p.y, Math.max(0, p.w - 8), 2);
      } else {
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
      ctx.restore();
    }

    for (const wz of this.level.waterZones) {
      if (wz.x + wz.w < viewL || wz.x > viewR) continue;
      if (this.graphicsLow) {
        ctx.fillStyle = 'rgba(11, 34, 62, 0.84)';
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        ctx.fillStyle = hexToRgba(PALETTE.cyan, 0.42);
        ctx.fillRect(wz.x, wz.y, wz.w, 3);
        continue;
      }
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
        if (wz.x + wz.w < viewL || wz.x > viewR) continue;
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
        if (cr.x < viewL || cr.x > viewR) continue;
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
      if (c.collected || c.x < viewL || c.x > viewR) continue;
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

    if (this.ch2) this.ch2.drawWorldObjects(ctx, t);
    if (this.ch3) this.ch3.drawWorldObjects(ctx, t);
    if (this.ch4) this.ch4.drawWorldObjects(ctx, t);
    if (this.ch5) this.ch5.drawWorldObjects(ctx, t);
    if (this.ch6) this.ch6.drawWorldObjects(ctx, t);
    if (this.ch7) this.ch7.drawWorldObjects(ctx, t);
    if (this.ch8) this.ch8.drawWorldObjects(ctx, t);
    if (this.ch9) this.ch9.drawWorldObjects(ctx, t);
    if (this.ch10) this.ch10.drawWorldObjects(ctx, t);
    if (this.ch11) this.ch11.drawWorldObjects(ctx, t);
    if (this.ch12) this.ch12.drawWorldObjects(ctx, t);
    if (this.ch13) this.ch13.drawWorldObjects(ctx, t);
    if (this.ch14) this.ch14.drawWorldObjects(ctx, t);
    if (this.ch15) this.ch15.drawWorldObjects(ctx, t);
    if (window.BiomeVariety) window.BiomeVariety.drawWorld(this, ctx, t);
    if (window.ChapterNPCs) window.ChapterNPCs.drawWorld(this, ctx, t);
    if (window.WitchApprentice) window.WitchApprentice.drawWorld(this, ctx, t);
    if (window.PotionsOverhaul) window.PotionsOverhaul.drawWorld(this, ctx, t);
    if (this.recipeSage) this.recipeSage.draw(ctx, t);
    this.enemies.forEach(e => { if (!e.dead && e.x >= viewL && e.x <= viewR) e.draw(ctx, t); });
    if (this.miniBoss) this.miniBoss.draw(ctx, t);

    for (const sp of this.spells) drawSoftGlowOrb(ctx, sp.x, sp.y, sp.id === 'fireBurst' ? 9 : 7, sp.color, t, 0, true);
    if (this.ch2) this.ch2.drawProjectiles(ctx, t);
    for (const ep of this.enemyProjectiles) drawSoftGlowOrb(ctx, ep.x, ep.y, 7.5, ep.color, t, 0, false);

    // Player, Lumi & Active Dragon Companion
    if (this.mode !== 'title') {
      this.player.draw(ctx, t, SPELLS[this.selectedSpellIdx].color);
      this.lumi.draw(ctx, t, this.player.buffs.glow > 0);
      this.dragonCompanion.draw(ctx, t, this.getActiveDragon());
    }

    for (const p of this.particles) {
      if (p.x < viewL || p.x > viewR) continue;
      const a = EASING.clamp(p.life / p.maxLife, 0, 1) * 0.72;
      if (p.ring) {
        ctx.strokeStyle = hexToRgba(p.color, a); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = hexToRgba(p.color, a);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (this.mode === 'playing' && this.level.id === 'level1') {
      let bx = null, by = null;
      if (this.visualTutStep === 3) {
        bx = NPC_DEFS.oakhart.x; by = NPC_DEFS.oakhart.y - 26;
      } else if (this.visualTutStep === 5 && this.level.climbables && this.level.climbables[0]) {
        const cl = this.level.climbables[0];
        bx = cl.x + cl.w / 2; by = cl.y + cl.h - 42;
      } else if (this.visualTutStep === 6 && this.level.witchHut) {
        bx = this.level.witchHut.cauldronX; by = this.level.witchHut.cauldronY - 18;
      }
      if (bx !== null) {
        const pulse = 26 + Math.sin(t * 5) * 6;
        ctx.save();
        ctx.strokeStyle = hexToRgba(PALETTE.gold, 0.88);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(bx, by, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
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
      /* low-gfx-roots-vignette */
      if (this.graphicsLow) {
        const psx = this.player.x - camX + shakeX;
        const psy = this.player.y - 22 - camY + shakeY;
        const rad = this.player.buffs.glow > 0 ? 270 : 190;
        const vg = ctx.createRadialGradient(psx, psy, rad * 0.25, psx, psy, Math.max(w, h) * 0.72);
        vg.addColorStop(0, 'rgba(5, 3, 16, 0)');
        vg.addColorStop(0.38, 'rgba(5, 3, 16, 0.42)');
        vg.addColorStop(1, 'rgba(5, 3, 16, 0.78)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, w, h);
      } else {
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

    if (this.tutorial) this.tutorial.drawWorld(ctx, camX, camY, w, h, t);
    if (this.ch2) this.ch2.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch3) this.ch3.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch4) this.ch4.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch5) this.ch5.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch6) this.ch6.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch7) this.ch7.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch8) this.ch8.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch9) this.ch9.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch10) this.ch10.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch11) this.ch11.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch12) this.ch12.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch13) this.ch13.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch14) this.ch14.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (this.ch15) this.ch15.drawTutorialWorld(ctx, camX, camY, w, h, t);
    if (window.BiomeVariety) window.BiomeVariety.drawOverlay(this, ctx, w, h, t);
    if (window.ChapterNPCs) window.ChapterNPCs.drawOverlay(this, ctx, w, h);
    if (window.NPCTutorials) window.NPCTutorials.drawWorld(this, ctx, camX, camY, w, h, t);
    if (window.PotionsOverhaul) window.PotionsOverhaul.drawOverlay(this, ctx, camX, camY, w, h, t);

    if (this.hurtFlash > 0) {
      const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.72);
      vg.addColorStop(0, 'rgba(220, 45, 95, 0)');
      vg.addColorStop(1, `rgba(220, 45, 95, ${this.hurtFlash * 0.45})`);
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    }
    if (this.diamondFlash > 0) {
      ctx.fillStyle = `rgba(216, 246, 255, ${this.diamondFlash * 0.06})`;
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
      onDragonStrike: () => { if (this.ch2) this.ch2.triggerDragonStrike(); },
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
    const skipTut = document.getElementById('btn-skip-tut');
    if (skipTut) skipTut.addEventListener('click', () => { if (this.tutorial) this.tutorial.skip(); if (this.ch2) this.ch2.skipTutorial(); if (this.ch3) this.ch3.skipTutorial(); if (this.ch4) this.ch4.skipTutorial(); if (this.ch5) this.ch5.skipTutorial(); if (this.ch6) this.ch6.skipTutorial(); if (this.ch7) this.ch7.skipTutorial(); if (this.ch8) this.ch8.skipTutorial(); if (this.ch9) this.ch9.skipTutorial(); if (this.ch10) this.ch10.skipTutorial(); if (this.ch11) this.ch11.skipTutorial(); if (this.ch12) this.ch12.skipTutorial(); if (this.ch13) this.ch13.skipTutorial(); if (this.ch14) this.ch14.skipTutorial(); if (this.ch15) this.ch15.skipTutorial(); });
    const replayTut = document.getElementById('btn-replay-tut');
    if (replayTut) replayTut.addEventListener('click', () => { if (this.tutorial) this.tutorial.reset(); this.togglePause(); });


    const ch2BtnEv = document.getElementById('btn-victory-ch2');
    if (ch2BtnEv) ch2BtnEv.addEventListener('click', () => this.travelToLevel('level6'));
    const ch3BtnEv = document.getElementById('btn-victory-ch3');
    if (ch3BtnEv) ch3BtnEv.addEventListener('click', () => this.travelToLevel('level9'));
    const ch4BtnEv = document.getElementById('btn-victory-ch4');
    if (ch4BtnEv) ch4BtnEv.addEventListener('click', () => this.travelToLevel('level12'));
    const ch5BtnEv = document.getElementById('btn-victory-ch5');
    if (ch5BtnEv) ch5BtnEv.addEventListener('click', () => this.travelToLevel('level15'));
    const ch6BtnEv = document.getElementById('btn-victory-ch6');
    if (ch6BtnEv) ch6BtnEv.addEventListener('click', () => this.travelToLevel('level18'));
    const ch7BtnEv = document.getElementById('btn-victory-ch7');
    if (ch7BtnEv) ch7BtnEv.addEventListener('click', () => this.travelToLevel('level21'));
    const ch8BtnEv = document.getElementById('btn-victory-ch8');
    if (ch8BtnEv) ch8BtnEv.addEventListener('click', () => this.travelToLevel('level24'));
    const ch9BtnEv = document.getElementById('btn-victory-ch9');
    if (ch9BtnEv) ch9BtnEv.addEventListener('click', () => this.travelToLevel('level27'));
    const ch10BtnEv = document.getElementById('btn-victory-ch10');
    if (ch10BtnEv) ch10BtnEv.addEventListener('click', () => this.travelToLevel('level30'));
    const ch11BtnEv = document.getElementById('btn-victory-ch11');
    if (ch11BtnEv) ch11BtnEv.addEventListener('click', () => this.travelToLevel('level33'));
    const ch12BtnEv = document.getElementById('btn-victory-ch12');
    if (ch12BtnEv) ch12BtnEv.addEventListener('click', () => this.travelToLevel('level38'));
    const ch13BtnEv = document.getElementById('btn-victory-ch13');
    if (ch13BtnEv) ch13BtnEv.addEventListener('click', () => this.travelToLevel('level43'));
    const ch14BtnEv = document.getElementById('btn-victory-ch14');
    if (ch14BtnEv) ch14BtnEv.addEventListener('click', () => this.travelToLevel('level48'));
    const ch15BtnEv = document.getElementById('btn-victory-ch15');
    if (ch15BtnEv) ch15BtnEv.addEventListener('click', () => this.travelToLevel('level53'));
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

    const MODAL_MODES = new Set(['paused', 'potion', 'hatchery', 'quest', 'map', 'gameover', 'victory', 'lyra']);
    let rafId = 0;
    const tick = (now) => {
      if (document.hidden) {
        rafId = 0;
        this.lastTime = 0;
        return;
      }
      const elapsed = this.lastTime ? (now - this.lastTime) : 33.4;
      if (this.graphicsLow && elapsed < 32) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = this.lastTime ? elapsed / 1000 : 0.016;
      this.lastTime = now;
      this.update(dt);
      const freezeCanvas = this.graphicsLow && MODAL_MODES.has(this.mode) && !this._forceRenderOnce;
      if (!freezeCanvas) {
        this._forceRenderOnce = false;
        this.render();
      }
      rafId = requestAnimationFrame(tick);
    };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !rafId) {
        this.lastTime = 0;
        this._forceRenderOnce = true;
        rafId = requestAnimationFrame(tick);
      }
    });
    rafId = requestAnimationFrame(tick);
  }
}

window.addEventListener('load', () => {
  const game = new Game();
  game.start();
});
