'use strict';

// =========================================================================
// PART 5: STARLIGHT FLOW METER, ENDLESS SKY-CLIMB & TRAVELER POSTCARD ALBUM
// - Starlight Flow Meter: 0-100 streak (x1 / x2 Radiant / x3 Starlight),
//   pentatonic Web Audio harmonics, zero-DOM flat canvas bar
// - Endless Sky-Climb: Fixed-pool vertical arcade climb with 3-potion belt,
//   4 altitude bands, Elder Catch save, Gold & permanent altitude milestones
// - Traveler Postcard Album: 18 cached flat-vector SVG postcards (Ch.1-16 +
//   2 specials) with interactive Front/Back flip & Realm Postage Stamps
// Strict Eco/Battery Safe: Flat fills, cached SVGs, zero backdrop-filter
// =========================================================================

(function initFlowSkyClimbPostcards() {
  const STORAGE_KEY = 'hatchery_arcade_album_v1';
  const PENTA_NOTES = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];

  const SKY_MILESTONES = [
    { m: 100, label: '100m Cloudbreak',   gold: 40,  diamonds: 0, herbs: 2, scale: 0, note: '+40G & +2 Herbs' },
    { m: 250, label: '250m Above Clouds', gold: 80,  diamonds: 3, herbs: 0, scale: 0, note: '+80G, +3D & Postcard' },
    { m: 500, label: '500m Starlit Peak', gold: 150, diamonds: 5, herbs: 0, scale: 1, note: '+150G, +5D & +1 Scale' },
    { m: 800, label: '800m Cloudstrider', gold: 220, diamonds: 10, herbs: 0, scale: 0, note: '+220G, +10D & Crest' }
  ];

  // 18 Postcards: Chapters 1-16 + 2 Special Milestone Postcards
  const POSTCARDS = [
    { id: 'ch1',  ch: 1,  title: 'Whispering Woods',     sky: '#101438', mid: '#1f3b4d', acc: '#7dff9b', motif: 'tree',     signer: 'Lumi & Elder Oakhart',   note: 'Our first lantern lit beneath the boughs of Rootbound Village. Every grand journey begins with one tiny hatchling.' },
    { id: 'ch2',  ch: 2,  title: 'Ember Caldera',        sky: '#240f24', mid: '#591d1d', acc: '#ff8a3d', motif: 'volcano',  signer: 'Forgemaster Brim',       note: 'The anvil rings brighter when dragonfire warms the stone. Keep your spells sharp, Keeper!' },
    { id: 'ch3',  ch: 3,  title: 'Abyssal Reef',         sky: '#0a1c38', mid: '#12465e', acc: '#5ce1e6', motif: 'waves',    signer: 'Coral Diver Nera',       note: 'Even in the deepest trench, glowing jelly-pads lift anyone brave enough to dive.' },
    { id: 'ch4',  ch: 4,  title: 'Starforge Vaults',     sky: '#181433', mid: '#3a2a4d', acc: '#f5b041', motif: 'pillars',  signer: 'Automaton Unit-7',       note: 'Calibration complete: Keeper resonance exceeds factory projections by 314 percent.' },
    { id: 'ch5',  ch: 5,  title: 'Prism Dreamscape',     sky: '#1f1042', mid: '#48246e', acc: '#c77dff', motif: 'mirrors',  signer: 'The Sleepwalker',        note: 'Reflections carry you farther than footsteps when the sky is painted in twilight violet.' },
    { id: 'ch6',  ch: 6,  title: 'Event Horizon',        sky: '#0b0824', mid: '#231652', acc: '#b388ff', motif: 'ring',     signer: 'Void Cartographer',      note: 'I charted every star across the rift, yet none shines steadier than your little guide fairy.' },
    { id: 'ch7',  ch: 7,  title: 'Boreal Glaciers',      sky: '#0c1c36', mid: '#1a4a61', acc: '#64ffda', motif: 'aurora',   signer: 'Frost-Trapper Kael',     note: 'Nothing beats frost on the pine needles and a crackling village fire waiting back home.' },
    { id: 'ch8',  ch: 8,  title: 'Sunken Mirage',        sky: '#291a14', mid: '#6e4526', acc: '#ffd54a', motif: 'dunes',    signer: 'Mirage Merchant',        note: 'Golden dunes hide the rarest spices and eggs. Come visit my bazaar whenever your pouch is heavy!' },
    { id: 'ch9',  ch: 9,  title: 'Tempest Spires',       sky: '#101836', mid: '#233c5e', acc: '#fff176', motif: 'storm',    signer: 'Lightning Rodder',       note: 'Ride the gale instead of fighting it, and even thunderbolts turn into stepping stones.' },
    { id: 'ch10', ch: 10, title: 'Tapestry of Dawn',     sky: '#261a3d', mid: '#6b3e54', acc: '#ffd54f', motif: 'sun',      signer: 'Dawn Herald',            note: 'Sixteen realms woven onto one golden loom—and your dragon wings stitched them back together.' },
    { id: 'ch11', ch: 11, title: 'Eclipse Citadel',      sky: '#0d0921', mid: '#2b143b', acc: '#ff80ab', motif: 'eclipse',  signer: 'Verdant Druid',          note: 'Even during total eclipse, tiny roots drink starlight and wait patiently to bloom.' },
    { id: 'ch12', ch: 12, title: 'Overgrown Spire',      sky: '#0e2421', mid: '#1d4f3c', acc: '#81c784', motif: 'canopy',   signer: 'Astral Archivist',       note: 'Every page of the conservatory codex remembers a Keeper who chose curiosity over fear.' },
    { id: 'ch13', ch: 13, title: 'Clockwork Orrery',     sky: '#1f1512', mid: '#4a3121', acc: '#ffb74d', motif: 'gears',    signer: 'Clockwork Apprentice',   note: 'Ticks, tocks, and flying straw from the Training Dummy—science has never been this lively!' },
    { id: 'ch14', ch: 14, title: 'Obsidian Crucible',    sky: '#210b12', mid: '#541621', acc: '#ff5252', motif: 'volcano',  signer: 'Caldera Smith',          note: 'Tempered in plasma and cooled in starlight. That is the mark of a true master Keeper.' },
    { id: 'ch15', ch: 15, title: 'Astral Zenith',        sky: '#110d30', mid: '#2e2466', acc: '#fff59d', motif: 'zenith',   signer: 'Zenith Seraph',          note: 'Standing above the clouds with your flock beside you, the whole World Tree glows in harmony.' },
    { id: 'ch16', ch: 16, title: 'Starlight Reverie',    sky: '#1d1238', mid: '#472859', acc: '#ffa6d5', motif: 'lanterns', signer: 'Lumi & All Allies',      note: 'Paper lanterns drifting across calm lavender skies. Thank you for bringing light home to Rootbound.' },
    { id: 'sp_sanctuary', ch: 0, special: 'sanctuary', title: 'Sanctuary Hearth', sky: '#141033', mid: '#2f2057', acc: '#ffd07a', motif: 'village', signer: 'Rootbound Sanctuary', note: 'Five rescued friends lit up the village halls, turning a quiet outpost into a warm home.' },
    { id: 'sp_clouds',    ch: 0, special: 'clouds',    title: 'Above the Clouds', sky: '#101b42', mid: '#284578', acc: '#7cf7ff', motif: 'clouds',  signer: 'Lumi (Sky-Climb)',    note: 'Past 250 metres of sky-lanterns and jelly-pads, the stars feel close enough to pocket!' }
  ];

  function loadStore() {
    const def = {
      bestAltitude: 0,
      claimedMilestones: [],
      bestFlow: 0,
      cloudstrider: false,
      beltPotions: []
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      return Object.assign(def, JSON.parse(raw));
    } catch (_) {
      return def;
    }
  }

  function saveStore(s) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch (_) {}
  }

  const store = loadStore();
  let liveGame = null;
  const POSTCARD_SVG_CACHE = new Map();

  // =======================================================================
  // 1. STARLIGHT FLOW METER
  // =======================================================================
  const Flow = {
    value: 0,
    idleTimer: 0,
    chimeCd: 0,
    chimeStep: 0,
    launchCd: 0,
    trailCd: 0,
    lastLevelId: null,
    hudY: 88,
    hudMeasureCd: 0, /* int-hardening-v1 */

    getTier() {
      if (this.value >= 75) return 3;
      if (this.value >= 35) return 2;
      return 1;
    },

    add(g, amount, withChime) {
      if (!g || g.mode !== 'playing') return;
      const prevTier = this.getTier();
      this.value = Math.min(100, this.value + amount);
      this.idleTimer = 6.5;
      if (this.value > store.bestFlow) {
        store.bestFlow = Math.round(this.value);
        saveStore(store);
      }

      if (withChime && this.chimeCd <= 0 && g.audio && typeof g.audio.playTone === 'function') {
        this.chimeCd = 0.14;
        const note = PENTA_NOTES[this.chimeStep % PENTA_NOTES.length];
        this.chimeStep = (this.chimeStep + 1) % PENTA_NOTES.length;
        g.audio.playTone(note, 0.14, 'sine', 0.065, note * 1.02, 0);
      }

      const nextTier = this.getTier();
      if (nextTier > prevTier && g.player && g.addFloatingText) {
        const lbl = nextTier === 3 ? '✦ STARLIGHT FLOW x3!' : '✦ RADIANT FLOW x2!';
        g.addFloatingText(g.player.x, g.player.y - 64, lbl, nextTier === 3 ? '#ffd54a' : '#7cf7ff');
      }
    },

    onRealDamage() {
      if (this.value >= 75) this.value = 48;
      else if (this.value >= 35) this.value = 14;
      else this.value = 0;
      this.chimeStep = 0;
    },

    update(g, dt) {
      if (!g || !g.level) return;
      if (this.lastLevelId !== g.level.id) {
        this.lastLevelId = g.level.id;
        this.value = 0;
        this.idleTimer = 0;
        this.chimeStep = 0;
        if (Array.isArray(g.collectibles)) {
          for (let i = 0; i < g.collectibles.length; i++) {
            if (g.collectibles[i].collected) g.collectibles[i]._flPaid = true;
          }
        }
        if (Array.isArray(g.enemies)) {
          for (let i = 0; i < g.enemies.length; i++) {
            if (g.enemies[i].dead) g.enemies[i]._flPaid = true;
          }
        }
      }
      if (g.mode !== 'playing' || !g.player) return;

      if (this.chimeCd > 0) this.chimeCd = Math.max(0, this.chimeCd - dt);
      this.hudMeasureCd -= dt;
      if (this.hudMeasureCd <= 0) {
        this.hudMeasureCd = 0.5;
        const bb = document.getElementById('buffs-bar');
        const gc = document.getElementById('game-container');
        if (bb && gc) {
          const bRect = bb.getBoundingClientRect();
          const cRect = gc.getBoundingClientRect();
          const relBot = Math.round(bRect.bottom - cRect.top);
          this.hudY = Math.max(82, Math.min(150, relBot + 6));
        }
      }
      if (this.launchCd > 0) this.launchCd = Math.max(0, this.launchCd - dt);

      // Gentle decay after 6.5s idle
      if (this.idleTimer > 0) {
        this.idleTimer = Math.max(0, this.idleTimer - dt);
      } else if (this.value > 0) {
        this.value = Math.max(0, this.value - 14 * dt);
        if (this.value === 0) this.chimeStep = 0;
      }

      // Detect fresh pickups -> +8 Flow + tier Gold bonus
      if (Array.isArray(g.collectibles)) {
        for (let i = 0; i < g.collectibles.length; i++) {
          const c = g.collectibles[i];
          if (c.collected && !c._flPaid) {
            c._flPaid = true;
            this.add(g, 8, true);
            const tier = this.getTier();
            if (c.kind === 'gold' && tier >= 2) {
              g.gold = (g.gold || 0) + (tier === 3 ? 2 : 1);
            }
          }
        }
      }

      // Detect fresh enemy defeats -> +15 Flow + tier Gold bonus
      if (Array.isArray(g.enemies)) {
        for (let i = 0; i < g.enemies.length; i++) {
          const e = g.enemies[i];
          if (e.dead && !e._flPaid) {
            e._flPaid = true;
            this.add(g, 15, true);
            const tier = this.getTier();
            if (tier >= 2) {
              g.gold = (g.gold || 0) + (tier === 3 ? 4 : 2);
            }
          }
        }
      }

      // Detect Starlight Graze procs from EvolvingSpellbook -> +18 Flow
      if (window.EvolvingSpellbook && Array.isArray(window.EvolvingSpellbook.grazeArcs)) {
        const arcs = window.EvolvingSpellbook.grazeArcs;
        for (let i = 0; i < arcs.length; i++) {
          if (!arcs[i]._flSeen) {
            arcs[i]._flSeen = true;
            this.add(g, 18, true);
          }
        }
      }

      // Detect high aerial gadget launch -> +12 Flow
      const p = g.player;
      if (this.launchCd <= 0 && !p.onGround && p.vy < -530) {
        this.launchCd = 1.0;
        this.add(g, 12, true);
      }

      // Active tier passive bonuses
      const tier = this.getTier();
      if (tier >= 2) {
        p.mana = Math.min(p.maxMana, p.mana + 2.0 * dt);
      }
      if (tier >= 3) {
        if (g.ch2 && g.ch2.strikeCooldown > 0) {
          g.ch2.strikeCooldown = Math.max(0, g.ch2.strikeCooldown - 0.15 * dt);
        }
        // Subtle Eco-safe starlight trail behind wizard
        this.trailCd -= dt;
        if (this.trailCd <= 0 && Math.abs(p.vx || 0) > 60 && g.spawnParticle) {
          this.trailCd = g.graphicsLow ? 0.22 : 0.11;
          g.spawnParticle({
            x: p.x - (p.facing || 1) * 10,
            y: p.y - 22 + (Math.random() - 0.5) * 12,
            vx: -(p.facing || 1) * 28,
            vy: -14,
            r: 2.1,
            color: '#ffd54a',
            life: 0.34
          });
        }
      }
    },

    drawOverlay(g, ctx) {
      if (!g || g.mode !== 'playing' || this.value <= 0.5) return;
      const tier = this.getTier();
      const frac = Math.max(0, Math.min(1, this.value / 100));
      const x = 14;
      const y = this.hudY || 88;
      const w = 136;
      const h = 18;
      const col = tier === 3 ? '#ffd54a' : (tier === 2 ? '#7cf7ff' : '#b8b2e6');
      const lbl = tier === 3 ? '✦ FLOW x3 (2x GOLD)' : (tier === 2 ? '✦ FLOW x2 (+35% G)' : '✦ FLOW x1');

      ctx.save();
      ctx.fillStyle = 'rgba(11, 8, 32, 0.86)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, Math.max(4, (w - 4) * frac), h - 4, 6);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#fff9e6';
      ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, x + w * 0.5, y + h * 0.5 + 0.5);
      ctx.restore();
    }
  };

  // =======================================================================
  // 2. ENDLESS SKY-CLIMB (VERTICAL TREADMILL ARCADE MODE)
  // =======================================================================
  const SKY_W = 960;
  const SKY_H = 640; /* skyclimb-floor-y-v2 */

  // Register virtual compact arena inside LEVELS (never added to LEVEL_ORDER)
  function ensureSkyLevel() {
    if (typeof LEVELS === 'undefined') return null;
    if (!LEVELS.sky_climb) {
      LEVELS.sky_climb = {
        id: 'sky_climb',
        name: 'Endless Sky-Climb',
        chapter: 16,
        width: SKY_W,
        height: SKY_H,
        desc: 'Ride Sky-Lanterns, Jelly-Pads, Gravity Wells & Dream Mirrors skyward!',
        spawn: { x: 480, y: 515 },
        platforms: [{ x: 0, y: 560, w: SKY_W, h: 80, style: 'vine' }],
        climbables: [],
        waterZones: [],
        collectibles: [],
        enemies: [],
        props: [],
        checkpoints: [],
        portal: { x: 480, y: -9999, nextLevel: 'level1' } /* skyclimb-clean-hud-v1 */
      };
    }
    return LEVELS.sky_climb;
  }

  const SkyClimb = {
    active: false,
    altitude: 0,
    mistY: 625,
    elderUsed: false,
    runCoins: 0,
    gadgets: [],      // { kind, x, y, r, cd, dir }
    coins: [],        // { x, y, taken }
    shots: [],        // { x, y, vx, vy, r }
    shotCd: 2.2,
    highestPlatY: 560,
    lastPlatX: 480,
    returnState: null, // { levelId, x, y, hp, mana }
    beltEl: null,
    hudEl: null,
    lastHudAlt: -1,

    getFloorY(g) { /* skyclimb-adaptive-floor-v3 */
      const vh = (g && g.viewH) || window.innerHeight || 600;
      return Math.max(240, Math.min(540, Math.round(vh - 78)));
    },

    getBand() {
      if (this.altitude >= 480) return { id: 3, name: 'Astral Zenith',    bg: '#100a2e', tint: '#ffd54a' };
      if (this.altitude >= 280) return { id: 2, name: 'Prism Mirage',     bg: '#1c0f38', tint: '#c77dff' };
      if (this.altitude >= 120) return { id: 1, name: 'Abyssal Drift',    bg: '#0c1c36', tint: '#5ce1e6' };
      return                           { id: 0, name: 'Rootbound Canopy', bg: '#0e1d2b', tint: '#7dff9b' };
    },

    spawnNextPlatform(plats) {
      const band = this.getBand().id;
      const gapY = 92 + Math.random() * 24;
      const ny = this.highestPlatY - gapY;
      const w = Math.max(126, 196 - band * 16 - Math.random() * 24);

      // Guarantee horizontal shift so player never bonks overhead, yet stays 100% reachable
      const dir = (this.lastPlatX < 280) ? 1 : (this.lastPlatX > SKY_W - 280 ? -1 : (Math.random() < 0.5 ? -1 : 1));
      const shift = 150 + Math.random() * 115;
      let cx = Math.max(w * 0.5 + 34, Math.min(SKY_W - w * 0.5 - 34, this.lastPlatX + dir * shift));
      const crumble = band >= 2 && Math.random() < 0.26;

      plats.push({
        x: Math.round(cx - w * 0.5),
        y: Math.round(ny),
        w: Math.round(w),
        h: 20,
        style: 'vine',
        _skyCrumble: crumble,
        _skyTimer: 0,
        _skyGone: false
      });

      // Spawn a coin above platform
      if (Math.random() < 0.72) {
        this.coins.push({ x: Math.round(cx), y: Math.round(ny - 28), taken: false });
      }

      // Spawn themed chapter gadgets based on altitude band
      if (Math.random() < 0.46) {
        const pool = ['skyLantern'];
        if (band >= 1) pool.push('jellyPad', 'gravityWell');
        if (band >= 2) pool.push('dreamMirror');
        const kind = pool[Math.floor(Math.random() * pool.length)];
        this.gadgets.push({
          kind: kind,
          x: Math.round(cx + (Math.random() - 0.5) * 44),
          y: Math.round(ny - (kind === 'gravityWell' ? 58 : 26)),
          r: kind === 'gravityWell' ? 54 : 24,
          cd: 0,
          dir: cx < SKY_W * 0.5 ? 1 : -1
        });
      }

      this.highestPlatY = ny;
      this.lastPlatX = cx;
    },

    startClimb(g) {
      if (!g) return;
      const lv = ensureSkyLevel();
      if (!lv) return;

      // Save return point once (keep original village return if retrying)
      if (!this.returnState && g.level && g.level.id !== 'sky_climb') {
        this.returnState = {
          levelId: g.level.id,
          x: g.player ? g.player.x : 120,
          y: g.player ? g.player.y : 560,
          hp: g.player ? g.player.hp : 6,
          mana: g.player ? g.player.mana : 100
        };
      }

      closeArcadeModal();
      this.active = true;
      this.altitude = 0;
      const floorY = this.getFloorY(g);
      this.floorY = floorY;
      lv.height = floorY + 95;
      lv.spawn = { x: 480, y: floorY - 42 };
      this.mistY = floorY + 62;
      this.elderUsed = false;
      this.runCoins = 0;
      this.gadgets = [];
      this.coins = [];
      this.shots = [];
      this.shotCd = 2.4;
      this.highestPlatY = floorY;
      this.lastPlatX = 480;
      this.lastHudAlt = -1;

      // Build clean initial vertical stack from visible floorY
      lv.platforms = [{ x: 0, y: floorY, w: SKY_W, h: 90, style: 'vine', _skyFloor: true }];
      for (let i = 0; i < 12; i++) this.spawnNextPlatform(lv.platforms);

      g.loadLevel('sky_climb');
      g.mode = 'playing';
      if (g.player) {
        g.player.x = 480;
        g.player.y = floorY - 42;
        g.player.vx = 0;
        g.player.vy = 0;
        g.player.hp = g.player.maxHp;
        g.player.mana = g.player.maxMana;
        g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
      }
      if (g.camera) { /* skyclimb-mobile-cam-v1 */
        const vh = g.viewH || 600;
        g.camera.x = Math.max(0, (SKY_W - (g.viewW || 960)) * 0.5);
        g.camera.y = 0;
      }
      if (window.BiomeVariety && Array.isArray(window.BiomeVariety.runes)) {
        window.BiomeVariety.runes.length = 0;
      }
      Flow.value = 0;
      showSkyHUD(g);
    },

    finishClimb(g, exitedEarly) {
      if (!this.active) return;
      this.active = false;
      hideSkyHUD();

      const alt = Math.floor(this.altitude);
      const isRecord = alt > (store.bestAltitude || 0);
      if (isRecord) store.bestAltitude = alt;

      const baseGold = Math.floor(alt / 5) + this.runCoins;
      g.gold = (g.gold || 0) + baseGold;

      // Check permanent milestones
      const newMilestones = [];
      for (let i = 0; i < SKY_MILESTONES.length; i++) {
        const ms = SKY_MILESTONES[i];
        if (alt >= ms.m && !store.claimedMilestones.includes(ms.m)) {
          store.claimedMilestones.push(ms.m);
          g.gold += ms.gold;
          g.diamonds = (g.diamonds || 0) + ms.diamonds;
          if (ms.scale && g.ingredients) g.ingredients.dragonScale = (g.ingredients.dragonScale || 0) + ms.scale;
          if (ms.herbs && g.ingredients && typeof INGREDIENTS !== 'undefined') {
            const keys = Object.keys(INGREDIENTS);
            for (let h = 0; h < ms.herbs; h++) {
              const hk = keys[Math.floor(Math.random() * Math.min(keys.length, 16))];
              g.ingredients[hk] = (g.ingredients[hk] || 0) + 1;
            }
          }
          if (ms.m >= 800) store.cloudstrider = true;
          newMilestones.push(ms);
        }
      }
      saveStore(store);

      if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      if (typeof g.saveProgress === 'function') g.saveProgress();

      if (exitedEarly) {
        this.returnToOrigin(g);
      } else {
        openSkySummaryModal(g, alt, isRecord, baseGold, newMilestones);
      }
    },

    returnToOrigin(g) {
      this.active = false;
      hideSkyHUD();
      closeArcadeModal();
      const ret = this.returnState || { levelId: 'level1', x: 120, y: 560, hp: g.player ? g.player.maxHp : 6, mana: g.player ? g.player.maxMana : 100 };
      this.returnState = null;
      g.loadLevel(ret.levelId || 'level1');
      if (g.player) {
        g.player.x = ret.x;
        g.player.y = ret.y;
        g.player.vx = 0;
        g.player.vy = 0;
        g.player.hp = Math.max(1, Math.min(g.player.maxHp, ret.hp));
        g.player.mana = Math.min(g.player.maxMana, ret.mana);
      }
      g.mode = 'playing';
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
    },

    update(g, dt) {
      if (!this.active || !g || !g.level || g.level.id !== 'sky_climb') return;
      if (g.mode !== 'playing' || !g.player) return;

      const p = g.player;
      const plats = g.level.platforms || [];
      const vh = g.viewH || 600;
      const camY = 0;
      if (g.camera) g.camera.y = camY;
      const floorY = this.floorY || this.getFloorY(g);
      const triggerY = Math.max(120, Math.round(floorY * 0.48));

      // 1. Vertical Treadmill Shift whenever player climbs above upper-middle of viewport
      if (p.y < triggerY) {
        const dy = triggerY - p.y;
        p.y = triggerY;
        this.altitude += dy / 16;
        this.highestPlatY += dy;
        this.mistY = Math.min(floorY + 75, this.mistY + dy * 0.72);

        for (let i = 0; i < plats.length; i++) plats[i].y += dy;
        for (let i = 0; i < this.gadgets.length; i++) this.gadgets[i].y += dy;
        for (let i = 0; i < this.coins.length; i++) this.coins[i].y += dy;
        for (let i = 0; i < this.shots.length; i++) this.shots[i].y += dy;
        if (g.dragonCompanion) g.dragonCompanion.y += dy;
        if (g.lumi) g.lumi.y += dy;
      }

      // 2. Rising Twilight Mist (starts once player climbs above 18m)
      if (this.altitude > 18) {
        const mistSpeed = 16 + Math.min(44, this.altitude * 0.065);
        this.mistY = Math.max(floorY - 22, this.mistY - mistSpeed * dt);
      }

      // 3. Recycle off-bottom platforms & spawn fresh ones at the top
      for (let i = plats.length - 1; i >= 0; i--) {
        const pl = plats[i];
        if (pl._skyCrumble && !pl._skyGone && p.onGround && p.x >= pl.x && p.x <= pl.x + pl.w && Math.abs(p.y - pl.y) < 12) {
          pl._skyTimer += dt;
          if (pl._skyTimer >= 0.75) {
            pl._skyGone = true;
            pl.y = 2600; // Hide smoothly below world
          }
        }
        if (pl.y > floorY + 95) {
          plats.splice(i, 1);
        }
      }
      while (this.highestPlatY > -120 && plats.length < 15) {
        this.spawnNextPlatform(plats);
      }

      // 4. Update & trigger aerial gadgets
      for (let i = this.gadgets.length - 1; i >= 0; i--) {
        const gd = this.gadgets[i];
        if (gd.y > floorY + 95) { this.gadgets.splice(i, 1); continue; }
        if (gd.cd > 0) gd.cd = Math.max(0, gd.cd - dt);
        const dist = Math.hypot(p.x - gd.x, (p.y - 22) - gd.y);

        if (gd.kind === 'gravityWell' && dist < gd.r) {
          if (p.vy > -290) p.vy -= 560 * dt;
          p.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
        } else if (gd.cd <= 0 && dist < 34) {
          gd.cd = 0.55;
          p.onGround = false;
          p.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
          if (gd.kind === 'skyLantern') {
            p.vy = -570;
            p.mana = Math.min(p.maxMana, p.mana + 15);
            Flow.add(g, 12, true);
          } else if (gd.kind === 'jellyPad') {
            p.vy = -720;
            p.mana = Math.min(p.maxMana, p.mana + 15);
            Flow.add(g, 12, true);
            if (g.addFloatingText) g.addFloatingText(gd.x, gd.y - 24, 'BOING!', '#5ce1e6');
          } else if (gd.kind === 'dreamMirror') {
            p.vy = -660;
            p.vx = gd.dir * 310;
            Flow.add(g, 12, true);
            if (g.addFloatingText) g.addFloatingText(gd.x, gd.y - 24, 'STARLIGHT DASH!', '#c77dff');
          }
          if (g.audio && g.audio.playJump) g.audio.playJump();
        }
      }

      // 5. Sky Coins
      for (let i = this.coins.length - 1; i >= 0; i--) {
        const c = this.coins[i];
        if (c.y > floorY + 80 || c.taken) { this.coins.splice(i, 1); continue; }
        if (Math.hypot(p.x - c.x, (p.y - 22) - c.y) < 34) {
          c.taken = true;
          const mult = Flow.getTier() === 3 ? 2 : 1;
          this.runCoins += 2 * mult;
          Flow.add(g, 8, true);
          if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
          if (g.addFloatingText) g.addFloatingText(c.x, c.y - 16, '+' + (2 * mult) + 'G', '#ffd54a');
        }
      }

      // 6. Gentle Grazeable Horizontal Star-Shots at 200m+
      if (this.altitude >= 200) {
        this.shotCd -= dt;
        if (this.shotCd <= 0 && this.shots.length < 3) {
          this.shotCd = Math.max(1.5, 3.0 - this.altitude * 0.002);
          const fromLeft = Math.random() < 0.5;
          this.shots.push({
            x: fromLeft ? 10 : SKY_W - 10,
            y: Math.max(70, Math.min(floorY - 50, p.y - 30 + (Math.random() - 0.5) * 90)),
            vx: (fromLeft ? 1 : -1) * (170 + Math.min(90, this.altitude * 0.12)),
            vy: 0,
            r: 8,
            grazed: false
          });
        }
      }
      for (let i = this.shots.length - 1; i >= 0; i--) {
        const s = this.shots[i];
        s.x += s.vx * dt;
        if (s.x < -30 || s.x > SKY_W + 30 || s.y > SKY_H + 30) {
          this.shots.splice(i, 1);
          continue;
        }
        const d = Math.hypot(p.x - s.x, (p.y - 20) - s.y);
        if (d < 22) {
          if (p.shieldActive) {
            p.shieldActive = false;
            p.invuln = 1.0;
          } else if (p.invuln <= 0) {
            p.vy = -260;
            p.invuln = 1.0;
            Flow.onRealDamage();
            if (g.addFloatingText) g.addFloatingText(p.x, p.y - 44, 'STAGGERED!', '#ff8aa8');
          }
          this.shots.splice(i, 1);
        } else if (!s.grazed && d < 56) {
          s.grazed = true;
          p.mana = Math.min(p.maxMana, p.mana + 8);
          Flow.add(g, 18, true);
          if (g.addFloatingText) g.addFloatingText(p.x, p.y - 44, 'GRAZE +8✦', '#b8f7ff');
        }
      }

      // 7. Falling into Twilight Mist -> Elder Catch (1x) or Clean Run End
      if (p.y >= this.mistY - 6 || p.y > floorY + 75) {
        const hasElder = (window.DragonBuilds && window.DragonBuilds.getBestElderDragon && window.DragonBuilds.getBestElderDragon(g)) ||
          (Array.isArray(g.dragons) && g.dragons.find(function (d) { return (d.stage || 0) >= 3; }));
        if (hasElder && !this.elderUsed) {
          this.elderUsed = true;
          // Lift wizard safely to the highest visible mid-screen platform
          let safePl = null;
          for (let i = 0; i < plats.length; i++) {
            if (plats[i].y > 70 && plats[i].y < floorY - 30 && !plats[i]._skyGone) {
              safePl = plats[i];
              break;
            }
          }
          p.x = safePl ? (safePl.x + safePl.w * 0.5) : 480;
          p.y = safePl ? (safePl.y - 34) : Math.round(floorY * 0.5);
          p.vx = 0;
          p.vy = -340;
          p.invuln = 2.0;
          p.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
          if (g.audio && g.audio.playJump) g.audio.playJump();
          if (g.addFloatingText) g.addFloatingText(p.x, p.y - 48, 'ELDER CATCH! Saved from Mist!', '#ffd54a');
        } else {
          this.finishClimb(g, false);
          return;
        }
      }

      // Update compact Altitude HUD only when integer metre changes (zero DOM thrash)
      const altInt = Math.floor(this.altitude);
      if (altInt !== this.lastHudAlt) {
        this.lastHudAlt = altInt;
        const txt = document.getElementById('sc-alt-text');
        if (txt) {
          const band = this.getBand();
          const compact = (document.body && document.body.classList.contains('is-touch')) || window.innerWidth < 760 || window.innerHeight < 500;
          txt.textContent = compact
            ? ('☁ ' + altInt + 'm • Best ' + Math.max(altInt, store.bestAltitude || 0) + 'm')
            : ('☁ ' + altInt + 'm  •  ' + band.name + '  •  Best: ' + Math.max(altInt, store.bestAltitude || 0) + 'm');
        }
      }
    },

    drawBackground(g, ctx, w, h) {
      if (!this.active || !g || !g.level || g.level.id !== 'sky_climb') return;
      const band = this.getBand();
      ctx.save();
      ctx.fillStyle = band.bg;
      ctx.fillRect(0, 0, w, h);
      // Faint altitude grid lines (Eco flat strokes)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      const off = (this.altitude * 16) % 120;
      for (let y = off; y < h; y += 120) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.restore();
    },

    drawWorld(g, ctx, t) {
      if (!this.active || !g || !g.level || g.level.id !== 'sky_climb') return;
      ctx.save();

      // Highlight crumbling mist platforms
      const plats = g.level.platforms || [];
      for (let i = 0; i < plats.length; i++) {
        const pl = plats[i];
        if (!pl._skyCrumble || pl._skyGone) continue;
        ctx.strokeStyle = '#ff9eb5';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);
        ctx.setLineDash([]);
      }

      // Draw Sky-Climb Gadgets
      for (let i = 0; i < this.gadgets.length; i++) {
        const gd = this.gadgets[i];
        const bob = Math.sin(t * 3 + i) * 4;
        if (gd.kind === 'skyLantern') {
          ctx.fillStyle = '#3d2224'; ctx.strokeStyle = '#ffd07a'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.roundRect(gd.x - 10, gd.y - 13 + bob, 20, 24, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff3d6'; ctx.fillRect(gd.x - 6, gd.y - 8 + bob, 12, 14);
        } else if (gd.kind === 'jellyPad') {
          ctx.fillStyle = '#5ce1e6'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.ellipse(gd.x, gd.y + 4, 22, 10, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (gd.kind === 'gravityWell') {
          ctx.fillStyle = 'rgba(179, 136, 255, 0.16)';
          ctx.strokeStyle = '#c77dff'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(gd.x, gd.y, gd.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (gd.kind === 'dreamMirror') {
          ctx.fillStyle = 'rgba(199, 125, 255, 0.25)';
          ctx.strokeStyle = '#ffd54a'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(gd.x, gd.y + bob, 13, 20, gd.dir * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }

      // Draw Sky Coins
      for (let i = 0; i < this.coins.length; i++) {
        const c = this.coins[i];
        if (c.taken) continue;
        ctx.fillStyle = '#ffd54a'; ctx.strokeStyle = '#fff9d6'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(c.x, c.y + Math.sin(t * 4 + i) * 3, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // Draw Grazeable Star-Shots
      for (let i = 0; i < this.shots.length; i++) {
        const s = this.shots[i];
        ctx.fillStyle = '#ff80ab'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // Crisp Sky-Tower side walls (frames 960px vertical shaft on wide desktop screens)
      ctx.strokeStyle = 'rgba(124, 247, 255, 0.32)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(1.5, 0); ctx.lineTo(1.5, SKY_H);
      ctx.moveTo(SKY_W - 1.5, 0); ctx.lineTo(SKY_W - 1.5, SKY_H);
      ctx.stroke();

      // Draw Rising Twilight Mist Floor
      ctx.fillStyle = 'rgba(34, 16, 66, 0.78)';
      ctx.fillRect(0, this.mistY, SKY_W, SKY_H - this.mistY + 60);
      ctx.strokeStyle = '#c77dff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, this.mistY);
      ctx.lineTo(SKY_W, this.mistY);
      ctx.stroke();

      ctx.restore();
    }
  };

  // =======================================================================
  // 3. TRAVELER POSTCARD ALBUM (18 CACHED FLAT-VECTOR SVGS + FRONT/BACK FLIP)
  // =======================================================================
  function getClearedChaptersSet(g) {
    const out = new Set();
    if (!g || !Array.isArray(g.clearedLevels) || typeof LEVELS === 'undefined') return out;
    for (let i = 0; i < g.clearedLevels.length; i++) {
      const lv = LEVELS[g.clearedLevels[i]];
      if (lv && lv.chapter) out.add(lv.chapter);
    }
    return out;
  }

  function isPostcardUnlocked(g, pc) {
    if (pc.ch > 0) return getClearedChaptersSet(g).has(pc.ch);
    if (pc.special === 'clouds') return (store.bestAltitude || 0) >= 250;
    if (pc.special === 'sanctuary') {
      const map = (window.ChapterNPCs && window.ChapterNPCs.rescuedMap) || {};
      const cnt = Object.keys(map).length + ((g && g.rescuedPip) ? 1 : 0);
      return cnt >= 5;
    }
    return false;
  }

  function getChapterStars(ch) {
    if (!ch || !window.SecretsMastery || typeof LEVELS === 'undefined') return { earned: 0, max: 0 };
    let earned = 0, max = 0;
    const ids = typeof LEVEL_ORDER !== 'undefined' ? LEVEL_ORDER : Object.keys(LEVELS);
    for (let i = 0; i < ids.length; i++) {
      const lv = LEVELS[ids[i]];
      if (!lv || lv.chapter !== ch) continue;
      max += 3;
      const st = window.SecretsMastery.getLevelStars(ids[i]);
      if (st.c) earned++;
      if (st.s) earned++;
      if (st.u) earned++;
    }
    return { earned: earned, max: max };
  }

  function createPostcardSVG(pc, unlocked) {
    const key = pc.id + ':' + (unlocked ? '1' : '0');
    if (POSTCARD_SVG_CACHE.has(key)) return POSTCARD_SVG_CACHE.get(key);

    if (!unlocked) {
      const lockedSvg = [
        '<svg viewBox="0 0 240 120" width="100%" height="110" aria-hidden="true">',
        '<rect x="0" y="0" width="240" height="120" rx="8" fill="#171230"/>',
        '<rect x="8" y="8" width="224" height="104" rx="6" fill="none" stroke="#453a70" stroke-dasharray="5 4" stroke-width="1.4"/>',
        '<rect x="192" y="16" width="28" height="32" rx="3" fill="none" stroke="#5c4f94" stroke-width="1.2"/>',
        '<text x="120" y="64" text-anchor="middle" font-size="12" font-weight="800" fill="#887eb8" font-family="Trebuchet MS,sans-serif">Undiscovered Postcard</text>',
        '</svg>'
      ].join('');
      POSTCARD_SVG_CACHE.set(key, lockedSvg);
      return lockedSvg;
    }

    let art = '';
    const ac = pc.acc;
    if (pc.motif === 'tree' || pc.motif === 'canopy') {
      art = '<path d="M110 115 Q116 70 112 42 L128 42 Q124 70 130 115 Z" fill="#18122b"/>'
        + '<circle cx="96" cy="48" r="24" fill="' + ac + '" opacity="0.45"/><circle cx="144" cy="46" r="24" fill="' + ac + '" opacity="0.45"/>'
        + '<circle cx="120" cy="34" r="28" fill="' + ac + '" opacity="0.65"/>';
    } else if (pc.motif === 'volcano') {
      art = '<polygon points="40,115 112,32 184,115" fill="#1f0d14"/><polygon points="100,45 112,32 124,45" fill="' + ac + '"/>'
        + '<circle cx="112" cy="24" r="6" fill="' + ac + '" opacity="0.75"/>';
    } else if (pc.motif === 'waves') {
      art = '<path d="M0 78 Q40 62 80 78 T160 78 T240 78 L240 120 L0 120 Z" fill="' + ac + '" opacity="0.35"/>'
        + '<path d="M0 94 Q40 80 80 94 T160 94 T240 94 L240 120 L0 120 Z" fill="' + ac + '" opacity="0.55"/>'
        + '<circle cx="62" cy="54" r="10" fill="' + ac + '" opacity="0.7"/><circle cx="172" cy="46" r="14" fill="' + ac + '" opacity="0.55"/>';
    } else if (pc.motif === 'aurora') {
      art = '<path d="M0 44 Q70 16 140 42 T240 30 L240 54 Q160 64 110 46 T0 64 Z" fill="' + ac + '" opacity="0.45"/>'
        + '<polygon points="18,115 72,56 122,115" fill="#12283d"/><polygon points="108,115 168,48 228,115" fill="#0d1e30"/>';
    } else if (pc.motif === 'dunes') {
      art = '<circle cx="176" cy="36" r="18" fill="' + ac + '" opacity="0.8"/>'
        + '<path d="M0 92 Q70 62 150 92 T240 86 L240 120 L0 120 Z" fill="#4a2b16"/>'
        + '<path d="M0 104 Q90 78 180 106 L240 100 L240 120 L0 120 Z" fill="' + ac + '" opacity="0.35"/>';
    } else if (pc.motif === 'gears') {
      art = '<circle cx="84" cy="64" r="24" fill="none" stroke="' + ac + '" stroke-width="5" stroke-dasharray="8 5"/>'
        + '<circle cx="144" cy="56" r="18" fill="none" stroke="' + ac + '" stroke-width="4" stroke-dasharray="6 4"/>'
        + '<circle cx="84" cy="64" r="8" fill="' + ac + '"/><circle cx="144" cy="56" r="6" fill="' + ac + '"/>';
    } else if (pc.motif === 'lanterns') {
      art = '<circle cx="182" cy="34" r="18" fill="#fff3d6" opacity="0.75"/>'
        + '<rect x="52" y="42" width="14" height="20" rx="5" fill="#ffd07a"/><rect x="108" y="28" width="16" height="22" rx="5" fill="' + ac + '"/>'
        + '<rect x="148" y="52" width="12" height="18" rx="4" fill="#ffd07a"/>';
    } else if (pc.motif === 'village') {
      art = '<rect x="44" y="72" width="44" height="36" fill="#231a42"/><polygon points="38,72 66,48 94,72" fill="' + ac + '"/>'
        + '<rect x="134" y="64" width="52" height="44" fill="#231a42"/><polygon points="126,64 160,38 194,64" fill="#c77dff"/>'
        + '<rect x="58" y="84" width="10" height="10" fill="#ffe49e"/><rect x="150" y="78" width="12" height="12" fill="#ffe49e"/>';
    } else if (pc.motif === 'clouds') {
      art = '<ellipse cx="64" cy="86" rx="42" ry="16" fill="#ffffff" opacity="0.22"/><ellipse cx="164" cy="76" rx="48" ry="18" fill="#ffffff" opacity="0.25"/>'
        + '<circle cx="118" cy="40" r="14" fill="' + ac + '" opacity="0.7"/><rect x="112" y="34" width="12" height="16" rx="4" fill="#ffd07a"/>';
    } else {
      art = '<circle cx="120" cy="54" r="24" fill="none" stroke="' + ac + '" stroke-width="2.4" stroke-dasharray="6 4"/>'
        + '<circle cx="120" cy="54" r="12" fill="' + ac + '" opacity="0.7"/>'
        + '<polygon points="28,115 76,68 124,115" fill="rgba(14,10,36,0.75)"/><polygon points="118,115 174,62 224,115" fill="rgba(14,10,36,0.75)"/>';
    }

    const svg = [
      '<svg viewBox="0 0 240 120" width="100%" height="110" aria-hidden="true">',
      '<rect x="0" y="0" width="240" height="120" rx="8" fill="' + pc.sky + '"/>',
      '<rect x="0" y="54" width="240" height="66" fill="' + pc.mid + '" opacity="0.72"/>',
      '<circle cx="34" cy="22" r="1.6" fill="#ffffff"/><circle cx="88" cy="18" r="1.4" fill="#ffffff"/>',
      '<circle cx="198" cy="24" r="1.8" fill="#ffffff"/><circle cx="218" cy="42" r="1.2" fill="' + ac + '"/>',
      art,
      '<rect x="4" y="4" width="232" height="112" rx="6" fill="none" stroke="' + ac + '" stroke-width="1.4" opacity="0.65"/>',
      '</svg>'
    ].join('');
    POSTCARD_SVG_CACHE.set(key, svg);
    return svg;
  }

  // =======================================================================
  // 4. MODALS & UI (SKY-CLIMB LOADOUT / SUMMARY / BELT + POSTCARD ALBUM)
  // =======================================================================
  let arcadeModalEl = null;
  let arcadeTitleEl = null;
  let arcadeSubEl = null;
  let arcadeBodyEl = null;

  function ensureStyles() {
    if (document.getElementById('flow-sky-postcards-style')) return;
    const st = document.createElement('style');
    st.id = 'flow-sky-postcards-style';
    st.textContent = [
      '#arcade-overlay { position: absolute; inset: 0; z-index: 57; display: none; align-items: center; justify-content: center; padding: 12px; background: rgba(6, 4, 18, 0.84); font-family: var(--font-ui, "Trebuchet MS", sans-serif); }',
      '#arcade-overlay.active { display: flex; }',
      '.arc-modal { width: min(94vw, 640px); max-height: min(88vh, 530px); display: flex; flex-direction: column; overflow: hidden; background: #100c29; border: 1.8px solid #ffd54a; border-radius: 14px; color: #f4f9ff; }',
      '.arc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px; background: #1c1442; border-bottom: 1px solid rgba(255, 213, 74, 0.25); }',
      '.arc-body { padding: 11px 14px 14px; overflow-y: auto; -webkit-overflow-scrolling: touch; }',
      '.arc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }',
      '.arc-card { background: #181238; border: 1.4px solid rgba(124, 247, 255, 0.34); border-radius: 11px; padding: 9px 10px; display: flex; flex-direction: column; gap: 6px; }',
      '.arc-btn { padding: 6px 12px; min-height: 31px; border-radius: 9px; border: 1.4px solid #ffd54a; background: #2c2052; color: #fff6cc; font-size: 11px; font-weight: 800; cursor: pointer; touch-action: manipulation; }',
      '.arc-btn.green { border-color: #7dff9b; background: #18422b; color: #eaffdc; }',
      '.arc-btn:disabled { opacity: 0.42; cursor: default; }',
      '.pc-card { background: #181238; border: 1.4px solid rgba(255, 213, 74, 0.35); border-radius: 11px; padding: 8px; cursor: pointer; display: flex; flex-direction: column; gap: 5px; }',
      '.pc-card.locked { opacity: 0.62; cursor: default; border-color: rgba(130, 120, 175, 0.28); }',
      '.pc-back { display: none; min-height: 110px; padding: 8px; border-radius: 8px; background: #120d2b; border: 1px dashed rgba(255, 213, 74, 0.48); flex-direction: column; justify-content: space-between; gap: 6px; }',
      '.pc-card.flipped .pc-front { display: none; }',
      '.pc-card.flipped .pc-back { display: flex; }',
      '.pc-stamp { align-self: flex-end; padding: 2px 7px; border: 1px solid #ffd54a; border-radius: 5px; font-size: 9.5px; font-weight: 800; color: #ffd54a; background: rgba(40, 28, 74, 0.9); }',
      '#sc-top-hud { position: absolute; top: 46px; left: 50%; transform: translateX(-50%); z-index: 36; display: none; align-items: center; gap: 8px; padding: 5px 11px; border-radius: 999px; background: rgba(11, 8, 32, 0.9); border: 1.4px solid #7cf7ff; color: #eef9ff; font-size: 11px; font-weight: 800; font-family: var(--font-ui, "Trebuchet MS", sans-serif); }',
      '#sc-top-hud.visible { display: flex; }',
      '#sc-belt { position: absolute; top: 82px; left: 50%; transform: translateX(-50%); z-index: 36; display: none; gap: 6px; padding: 4px 8px; border-radius: 12px; background: rgba(11, 8, 32, 0.9); border: 1.3px solid #ffd54a; max-width: 92vw; flex-wrap: nowrap; overflow-x: auto; }',
      'body.is-touch #sc-top-hud { padding: 2px 8px; gap: 6px; font-size: 9.5px; max-width: 94vw; white-space: nowrap; }',
      'body.is-touch #sc-belt { padding: 2px 5px; gap: 4px; max-width: 94vw; border-radius: 10px; }',
      'body.is-touch .sc-belt-slot { padding: 2px 6px; min-height: 24px; font-size: 9px; max-width: 118px; }',
      'body.is-touch .sc-belt-slot span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
      '@media (max-height: 500px) { #sc-top-hud { padding: 2px 8px; gap: 6px; font-size: 9.5px; } #sc-belt { padding: 2px 5px; gap: 4px; } .sc-belt-slot { padding: 2px 6px; min-height: 24px; font-size: 9px; } }',
      '#sc-belt.visible { display: flex; }',
      '.sc-belt-slot { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 8px; border: 1.2px solid #7cf7ff; background: #1a1442; color: #ffffff; font-size: 10.5px; font-weight: 800; cursor: pointer; touch-action: manipulation; }',
      '.sc-belt-slot:disabled { opacity: 0.4; cursor: default; }',
      '.sc-pick-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }',
      '.sc-pick-btn { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 8px; border: 1.2px solid rgba(155, 130, 225, 0.45); background: #151036; color: #dceeff; font-size: 10.5px; font-weight: 800; cursor: pointer; }',
      '.sc-pick-btn.sel { border-color: #7dff9b; background: #173d28; color: #eaffdc; }',
      'body.in-sky-climb #quest-tracker { display: none !important; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureArcadeModal() {
    if (arcadeModalEl) return arcadeModalEl;
    ensureStyles();
    const host = document.getElementById('game-container') || document.body;
    arcadeModalEl = document.createElement('div');
    arcadeModalEl.id = 'arcade-overlay';
    arcadeModalEl.setAttribute('role', 'dialog');
    arcadeModalEl.innerHTML = [
      '<div class="arc-modal">',
      '  <div class="arc-head">',
      '    <div>',
      '      <div id="arc-title" style="font-size:15px;font-weight:800;color:#fff6cc;"></div>',
      '      <div id="arc-sub" style="font-size:10.5px;color:#b9d9f2;margin-top:2px;"></div>',
      '    </div>',
      '    <button type="button" class="neon-btn small magenta" id="btn-arc-close">Close</button>',
      '  </div>',
      '  <div class="arc-body" id="arc-body"></div>',
      '</div>'
    ].join('');
    host.appendChild(arcadeModalEl);
    arcadeTitleEl = arcadeModalEl.querySelector('#arc-title');
    arcadeSubEl = arcadeModalEl.querySelector('#arc-sub');
    arcadeBodyEl = arcadeModalEl.querySelector('#arc-body');

    arcadeModalEl.querySelector('#btn-arc-close').addEventListener('click', function () {
      if (liveGame && liveGame.level && liveGame.level.id === 'sky_climb' && !SkyClimb.active) {
        SkyClimb.returnToOrigin(liveGame);
      } else {
        closeArcadeModal();
      }
    });
    return arcadeModalEl;
  }

  function closeArcadeModal() {
    if (!arcadeModalEl || !arcadeModalEl.classList.contains('active')) return;
    arcadeModalEl.classList.remove('active');
    if (liveGame && liveGame.mode === 'arcade_modal') liveGame.mode = 'playing';
  }

  // Sky-Climb In-Run Top Altitude Bar + 3-Potion Quick Belt
  function showSkyHUD(g) {
    ensureStyles();
    const host = document.getElementById('game-container') || document.body;
    if (!SkyClimb.hudEl) {
      SkyClimb.hudEl = document.createElement('div');
      SkyClimb.hudEl.id = 'sc-top-hud';
      SkyClimb.hudEl.innerHTML = '<span id="sc-alt-text">☁ 0m</span><button type="button" class="arc-btn" id="btn-sc-exit" style="min-height:24px;padding:2px 8px;font-size:10px;">Finish &amp; Return</button>';
      host.appendChild(SkyClimb.hudEl);
      SkyClimb.hudEl.querySelector('#btn-sc-exit').addEventListener('click', function () {
        if (liveGame) SkyClimb.finishClimb(liveGame, false);
      });
    }
    if (document.body) document.body.classList.add('in-sky-climb');
    SkyClimb.hudEl.classList.add('visible'); /* skyclimb-mobile-hud-v1 */

    if (!SkyClimb.beltEl) {
      SkyClimb.beltEl = document.createElement('div');
      SkyClimb.beltEl.id = 'sc-belt';
      host.appendChild(SkyClimb.beltEl);
    }
    renderSkyBelt(g);
    layoutSkyHUD();
    if (!SkyClimb._resizeBound) {
      SkyClimb._resizeBound = true;
      window.addEventListener('resize', layoutSkyHUD);
      window.addEventListener('orientationchange', function () { setTimeout(layoutSkyHUD, 120); });
    }
  }

  function renderSkyBelt(g) {
    if (!SkyClimb.beltEl || !g) return;
    const picked = (store.beltPotions || []).slice(0, 3);
    if (!picked.length) {
      SkyClimb.beltEl.classList.remove('visible');
      return;
    }
    SkyClimb.beltEl.innerHTML = picked.map(function (pid) {
      const cnt = (g.potions && g.potions[pid]) || 0;
      const rec = (typeof POTION_RECIPES !== 'undefined') && POTION_RECIPES.find(function (r) { return r.id === pid; });
      const icon = (window.PotionFlasks && window.PotionFlasks.createFlaskSVG) ? window.PotionFlasks.createFlaskSVG(pid, 18, false) : '';
      return '<button type="button" class="sc-belt-slot" data-sc-drink="' + pid + '" ' + (cnt > 0 ? '' : 'disabled') + '>' + icon + '<span>' + (rec ? rec.name : pid) + ' (x' + cnt + ')</span></button>';
    }).join('');
    SkyClimb.beltEl.classList.add('visible');

    SkyClimb.beltEl.querySelectorAll('[data-sc-drink]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const pid = btn.getAttribute('data-sc-drink');
        if (g.potions && g.potions[pid] > 0 && typeof g.drinkPotion === 'function') {
          g.drinkPotion(pid);
          renderSkyBelt(g);
        }
      });
    });
  }

  function layoutSkyHUD() {
    if (!SkyClimb.hudEl || !SkyClimb.hudEl.classList.contains('visible')) return;
    const gc = document.getElementById('game-container');
    const hud = document.getElementById('hud');
    let topY = 44;
    if (gc && hud) {
      const cRect = gc.getBoundingClientRect();
      const hRect = hud.getBoundingClientRect();
      topY = Math.max(36, Math.round(hRect.bottom - cRect.top) + 6);
    }
    SkyClimb.hudEl.style.top = topY + 'px';
    if (SkyClimb.beltEl && SkyClimb.beltEl.classList.contains('visible')) {
      const hudH = Math.round(SkyClimb.hudEl.getBoundingClientRect().height) || 26;
      SkyClimb.beltEl.style.top = (topY + hudH + 4) + 'px';
    }
  }

  function hideSkyHUD() {
    if (document.body) document.body.classList.remove('in-sky-climb');
    if (SkyClimb.hudEl) SkyClimb.hudEl.classList.remove('visible');
    if (SkyClimb.beltEl) SkyClimb.beltEl.classList.remove('visible');
  }

  function openSkyClimbLoadout(g) {
    liveGame = g || liveGame;
    if (!liveGame) return;
    ensureArcadeModal();
    const mo = document.getElementById('map-overlay');
    if (mo) mo.classList.remove('active');
    const po = document.getElementById('pause-overlay');
    if (po) po.classList.remove('active');

    liveGame.mode = 'arcade_modal';
    const crest = store.cloudstrider ? ' 👑 Cloudstrider' : '';
    arcadeTitleEl.textContent = '☁ Endless Sky-Climb' + crest;
    arcadeSubEl.textContent = 'Best Altitude: ' + (store.bestAltitude || 0) + 'm  •  Pick up to 3 Satchel flasks for your quick belt!';

    const ownedPotions = (typeof POTION_RECIPES !== 'undefined' ? POTION_RECIPES : []).filter(function (r) {
      return liveGame.potions && liveGame.potions[r.id] > 0;
    });
    // Trim unavailable flasks from saved belt
    store.beltPotions = (store.beltPotions || []).filter(function (pid) { return liveGame.potions && liveGame.potions[pid] > 0; }).slice(0, 3);

    const activeDr = liveGame.getActiveDragon && liveGame.getActiveDragon();
    const dtName = (activeDr && typeof DRAGON_TYPES !== 'undefined' && DRAGON_TYPES[activeDr.type]) ? DRAGON_TYPES[activeDr.type].name : 'None';
    const synName = (window.DragonBuilds && window.DragonBuilds.activeSynergy) ? (' + ' + window.DragonBuilds.activeSynergy.name) : '';

    let msHtml = SKY_MILESTONES.map(function (ms) {
      const done = store.claimedMilestones.includes(ms.m);
      return '<div style="font-size:10.8px;color:' + (done ? '#9effb3' : '#cfe6f8') + ';">' + (done ? '✓ ' : '○ ') + '<b>' + ms.label + '</b>: ' + ms.note + '</div>';
    }).join('');

    let potHtml = ownedPotions.length
      ? ownedPotions.slice(0, 18).map(function (r) {
          const sel = store.beltPotions.includes(r.id);
          const icon = (window.PotionFlasks && window.PotionFlasks.createFlaskSVG) ? window.PotionFlasks.createFlaskSVG(r.id, 18, false) : '';
          return '<button type="button" class="sc-pick-btn ' + (sel ? 'sel' : '') + '" data-sc-pick="' + r.id + '">' + icon + r.name + ' (x' + liveGame.potions[r.id] + ')</button>';
        }).join('')
      : '<div style="font-size:10.5px;color:#b8cde0;">No brewed flasks in Satchel — you can still climb freely!</div>';

    arcadeBodyEl.innerHTML = [
      '<div class="arc-grid">',
      '  <div class="arc-card"><strong style="color:#7cf7ff;">Your Climb Companion</strong><div style="font-size:11.5px;">Active Dragon: <b style="color:#ffd54a;">' + dtName + '</b>' + synName + '</div><div style="font-size:10.5px;color:#b9d9f2;">Ride Sky-Lanterns, Jelly-Pads, Gravity Wells &amp; Dream Mirrors. Elder Dragons save you from the Mist once!</div></div>',
      '  <div class="arc-card"><strong style="color:#ffd54a;">Altitude Milestones</strong>' + msHtml + '</div>',
      '</div>',
      '<div class="arc-card" style="margin-top:10px;"><strong style="color:#9effb3;">Quick-Potion Belt (' + store.beltPotions.length + '/3 Selected)</strong><div class="sc-pick-row">' + potHtml + '</div></div>',
      '<div style="margin-top:12px;display:flex;justify-content:flex-end;gap:8px;"><button type="button" class="arc-btn green" id="btn-sc-launch" style="font-size:12px;padding:8px 18px;">☁ Launch Sky-Climb!</button></div>'
    ].join('');

    arcadeBodyEl.querySelectorAll('[data-sc-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const pid = btn.getAttribute('data-sc-pick');
        const idx = store.beltPotions.indexOf(pid);
        if (idx >= 0) store.beltPotions.splice(idx, 1);
        else if (store.beltPotions.length < 3) store.beltPotions.push(pid);
        saveStore(store);
        openSkyClimbLoadout(liveGame);
      });
    });

    arcadeBodyEl.querySelector('#btn-sc-launch').addEventListener('click', function () {
      SkyClimb.startClimb(liveGame);
    });

    arcadeModalEl.classList.add('active');
  }

  function openSkySummaryModal(g, alt, isRecord, goldEarned, newMilestones) {
    ensureArcadeModal();
    g.mode = 'arcade_modal';
    arcadeTitleEl.textContent = isRecord ? '✦ NEW RECORD: ' + alt + 'm!' : '☁ Sky-Climb Complete — ' + alt + 'm';
    arcadeSubEl.textContent = 'Best Altitude: ' + (store.bestAltitude || 0) + 'm  •  Gold Earned: +' + goldEarned + 'G';

    const msBlock = newMilestones.length
      ? ('<div class="arc-card" style="border-color:#ffd54a;"><strong style="color:#ffd54a;">✦ Milestones Unlocked!</strong>' +
          newMilestones.map(function (m) { return '<div style="font-size:11px;color:#eaffdc;">✓ ' + m.label + ' — ' + m.note + '</div>'; }).join('') +
        '</div>')
      : '';

    arcadeBodyEl.innerHTML = [
      '<div class="arc-card"><div style="font-size:12px;">You ascended <b style="color:#7cf7ff;">' + alt + ' metres</b> into the skies and collected <b style="color:#ffd54a;">+' + goldEarned + ' Gold</b>!</div></div>',
      msBlock,
      '<div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end;">',
      '  <button type="button" class="arc-btn" id="btn-sc-return">Return to Village</button>',
      '  <button type="button" class="arc-btn green" id="btn-sc-retry">☁ Retry Climb</button>',
      '</div>'
    ].join('');

    arcadeBodyEl.querySelector('#btn-sc-return').addEventListener('click', function () {
      SkyClimb.returnToOrigin(g);
    });
    arcadeBodyEl.querySelector('#btn-sc-retry').addEventListener('click', function () {
      SkyClimb.startClimb(g);
    });
    arcadeModalEl.classList.add('active');
  }

  function openPostcardAlbum(g) {
    liveGame = g || liveGame;
    if (!liveGame) return;
    ensureArcadeModal();
    const mo = document.getElementById('map-overlay');
    if (mo) mo.classList.remove('active');
    const po = document.getElementById('pause-overlay');
    if (po) po.classList.remove('active');

    liveGame.mode = 'arcade_modal';
    let unlockedCount = 0;
    for (let i = 0; i < POSTCARDS.length; i++) {
      if (isPostcardUnlocked(liveGame, POSTCARDS[i])) unlockedCount++;
    }

    arcadeTitleEl.textContent = '✉ Traveler Postcard Album (' + unlockedCount + ' / ' + POSTCARDS.length + ')';
    arcadeSubEl.textContent = 'Tap any unlocked postcard to flip it over and read its stamp & note!';

    const cardsHtml = POSTCARDS.map(function (pc) {
      const unlocked = isPostcardUnlocked(liveGame, pc);
      const stars = pc.ch > 0 ? getChapterStars(pc.ch) : null;
      const stampTxt = pc.ch > 0
        ? ('Ch.' + pc.ch + (stars && stars.max ? (' • ' + stars.earned + '/' + stars.max + ' ★') : ''))
        : 'Special Edition';
      const lockHint = pc.ch > 0
        ? ('Clear any Chapter ' + pc.ch + ' realm to unlock.')
        : (pc.special === 'clouds' ? 'Reach 250m in Endless Sky-Climb to unlock.' : 'Rescue 5 allies into Level 1 to unlock.');

      return [
        '<div class="pc-card ' + (unlocked ? '' : 'locked') + '" data-pc-flip="' + (unlocked ? '1' : '0') + '">',
        '  <div class="pc-front">',
        '    ' + createPostcardSVG(pc, unlocked),
        '    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">',
        '      <strong style="font-size:12px;color:' + (unlocked ? pc.acc : '#9c96c2') + ';">' + (unlocked ? pc.title : (pc.ch > 0 ? ('Chapter ' + pc.ch) : pc.title)) + '</strong>',
        '      <span style="font-size:9.5px;color:#b9d9f2;">' + (unlocked ? 'Tap to Flip ↻' : 'Locked') + '</span>',
        '    </div>',
        '    ' + (unlocked ? '' : ('<div style="font-size:10px;color:#a59ec9;">' + lockHint + '</div>')),
        '  </div>',
        '  <div class="pc-back">',
        '    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">',
        '      <strong style="font-size:12px;color:' + pc.acc + ';">' + pc.title + '</strong>',
        '      <span class="pc-stamp">' + stampTxt + '</span>',
        '    </div>',
        '    <div style="font-size:11px;color:#eef6ff;line-height:1.38;font-style:italic;">"' + pc.note + '"</div>',
        '    <div style="font-size:10px;color:#ffd54a;text-align:right;font-weight:800;">— ' + pc.signer + '</div>',
        '  </div>',
        '</div>'
      ].join('');
    }).join('');

    arcadeBodyEl.innerHTML = '<div class="arc-grid">' + cardsHtml + '</div>';
    arcadeBodyEl.scrollTop = 0;

    arcadeBodyEl.querySelectorAll('.pc-card[data-pc-flip="1"]').forEach(function (card) {
      card.addEventListener('click', function () {
        card.classList.toggle('flipped');
        if (liveGame && liveGame.audio && liveGame.audio.playPickup) liveGame.audio.playPickup(false);
      });
    });

    arcadeModalEl.classList.add('active');
  }

  // =======================================================================
  // 5. ENTRY POINTS: LEVEL 1 SKY-CLIMB SPIRE, MAP HEADER & PAUSE MENU
  // =======================================================================
  function getSkyArchPos(g) {
    const w = (g && g.level && g.level.width) || 5860;
    const base = Math.max(2940, w - 2920);
    return { x: base + 1575, y: 230 };
  }

  function injectMapButtons(g) {
    ensureStyles();
    const body = document.getElementById('map-modal-body');
    if (!body || body.querySelector('#btn-map-skyclimb')) return;
    const bar = body.querySelector('.sm-map-bar');

    const skyBtn = document.createElement('button');
    skyBtn.type = 'button';
    skyBtn.id = 'btn-map-skyclimb';
    skyBtn.className = 'arc-btn';
    skyBtn.style.margin = '0';
    skyBtn.textContent = '☁ Sky-Climb (' + (store.bestAltitude || 0) + 'm)';
    skyBtn.addEventListener('click', function () { openSkyClimbLoadout(g); });

    const pcBtn = document.createElement('button');
    pcBtn.type = 'button';
    pcBtn.id = 'btn-map-postcards';
    pcBtn.className = 'arc-btn';
    pcBtn.style.margin = '0';
    pcBtn.textContent = '✉ Postcards';
    pcBtn.addEventListener('click', function () { openPostcardAlbum(g); });

    if (bar) {
      bar.appendChild(skyBtn);
      bar.appendChild(pcBtn);
    } else {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;';
      wrap.appendChild(skyBtn);
      wrap.appendChild(pcBtn);
      body.insertBefore(wrap, body.firstChild);
    }
  }

  function ensurePausePostcardBtn() {
    if (document.getElementById('btn-pause-postcards')) return;
    const ref = document.getElementById('btn-replay-tut');
    if (!ref || !ref.parentNode) return;
    const btn = document.createElement('button');
    btn.id = 'btn-pause-postcards';
    btn.className = 'neon-btn small';
    btn.textContent = '✉ Postcard Album';
    ref.parentNode.appendChild(btn);
    btn.addEventListener('click', function () {
      if (liveGame) openPostcardAlbum(liveGame);
    });
  }

  // =======================================================================
  // 6. SAFE ENGINE HOOKS (Zero edits to js/game.js)
  // =======================================================================
  ensureSkyLevel();

  if (typeof Game !== 'undefined' && Game.prototype) {
    const origLoadLevel = Game.prototype.loadLevel;
    if (typeof origLoadLevel === 'function') {
      Game.prototype.loadLevel = function (id) {
        if (id === 'sky_climb' && !SkyClimb.active) {
          return origLoadLevel.call(this, 'level1');
        }
        if (id !== 'sky_climb' && SkyClimb.active) {
          SkyClimb.active = false;
          SkyClimb.returnState = null;
          hideSkyHUD();
        }
        return origLoadLevel.apply(this, arguments);
      };
    }

    const origUpdate = Game.prototype.update;
    Game.prototype.update = function (rawDt) {
      liveGame = this;
      const dt = typeof rawDt === 'number' ? Math.min(rawDt, 0.05) : 0.016;
      const res = origUpdate.apply(this, arguments);
      Flow.update(this, dt);
      SkyClimb.update(this, dt);
      return res;
    };

    const origHurt = Game.prototype.hurtPlayer;
    if (typeof origHurt === 'function') {
      Game.prototype.hurtPlayer = function () {
        const preHp = this.player ? this.player.hp : 0;
        const res = origHurt.apply(this, arguments);
        if (this.player && this.player.hp < preHp) Flow.onRealDamage();
        return res;
      };
    }

    const origHasNear = Game.prototype.hasNearbyInteract;
    if (typeof origHasNear === 'function') {
      Game.prototype.hasNearbyInteract = function () {
        if (this.mode === 'playing' && this.player && this.level && this.level.id === 'level1') {
          const ap = getSkyArchPos(this);
          if (Math.hypot(this.player.x - ap.x, this.player.y - ap.y) < 70) return true;
        }
        return origHasNear.apply(this, arguments);
      };
    }

    const origInteract = Game.prototype.handleInteract;
    if (typeof origInteract === 'function') {
      Game.prototype.handleInteract = function () {
        if (this.mode === 'playing' && this.player && this.level && this.level.id === 'level1') {
          const ap = getSkyArchPos(this);
          if (Math.hypot(this.player.x - ap.x, this.player.y - ap.y) < 70) {
            openSkyClimbLoadout(this);
            return;
          }
        }
        return origInteract.apply(this, arguments);
      };
    }

    const origRenderMap = Game.prototype.renderMapModal;
    if (typeof origRenderMap === 'function') {
      Game.prototype.renderMapModal = function () {
        liveGame = this;
        const res = origRenderMap.apply(this, arguments);
        injectMapButtons(this);
        return res;
      };
    }

    const origPause = Game.prototype.togglePause;
    if (typeof origPause === 'function') {
      Game.prototype.togglePause = function () {
        if (this.mode === 'arcade_modal') {
          if (this.level && this.level.id === 'sky_climb' && !SkyClimb.active) {
            SkyClimb.returnToOrigin(this);
          } else {
            closeArcadeModal();
          }
          return;
        }
        const res = origPause.apply(this, arguments);
        if (this.mode === 'paused') ensurePausePostcardBtn();
        return res;
      };
    }

    // Never leave virtual sky_climb as persisted current level on save
    const origSave = Game.prototype.saveProgress;
    if (typeof origSave === 'function') {
      Game.prototype.saveProgress = function () {
        if (this.level && this.level.id === 'sky_climb' && SkyClimb.returnState) {
          const realLv = this.level;
          this.level = (typeof LEVELS !== 'undefined' && LEVELS[SkyClimb.returnState.levelId]) || realLv;
          try {
            return origSave.apply(this, arguments);
          } finally {
            this.level = realLv;
          }
        }
        return origSave.apply(this, arguments);
      };
    }
  }

  // Feed Elemental Reactions into Starlight Flow (+15 Flow)
  if (window.EvolvingSpellbook && typeof window.EvolvingSpellbook.tryElementalReaction === 'function') {
    const origReact = window.EvolvingSpellbook.tryElementalReaction;
    window.EvolvingSpellbook.tryElementalReaction = function (g, sp, target) {
      const preCd = target ? target._sbReactCd : 0;
      const res = origReact.apply(this, arguments);
      if (target && target._sbReactCd > (preCd || 0)) {
        Flow.add(g, 15, true);
      }
      return res;
    };
  }

  // Yield DragonBuilds pit rescue while inside Endless Sky-Climb (SkyClimb handles its own Elder Catch)
  if (window.DragonBuilds && typeof window.DragonBuilds.triggerRescue === 'function') {
    const origTriggerRescue = window.DragonBuilds.triggerRescue;
    window.DragonBuilds.triggerRescue = function (g) {
      if (g && g.level && g.level.id === 'sky_climb') return;
      return origTriggerRescue.apply(this, arguments);
    };
  }

  // Chain into BiomeVariety background, world & overlay passes
  if (window.BiomeVariety) {
    const origBg = window.BiomeVariety.drawBackground;
    window.BiomeVariety.drawBackground = function (g, ctx, camX, camY, w, h, t) {
      if (origBg) origBg.call(this, g, ctx, camX, camY, w, h, t);
      SkyClimb.drawBackground(g, ctx, w, h);
    };

    const origWorld = window.BiomeVariety.drawWorld;
    window.BiomeVariety.drawWorld = function (g, ctx, t) {
      if (origWorld) origWorld.call(this, g, ctx, t);
      SkyClimb.drawWorld(g, ctx, t);

      // Draw Sky-Climb Spire Arch on Level 1 Upper Sky-Promenade
      if (g && g.level && g.level.id === 'level1') {
        const ap = getSkyArchPos(g);
        const camX = g.camera ? g.camera.x : 0;
        if (ap.x >= camX - 160 && ap.x <= camX + (g.viewW || 1280) + 160) {
          ctx.save();
          ctx.translate(ap.x, ap.y);
          ctx.fillStyle = 'rgba(124, 247, 255, 0.16)';
          ctx.strokeStyle = '#7cf7ff';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(-26, -74, 52, 74, [26, 26, 0, 0]);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fff6cc';
          ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('☁ SKY-CLIMB', 0, -82);
          ctx.restore();
          if (g.player && Math.hypot(g.player.x - ap.x, g.player.y - ap.y) < 70 && typeof g.queueLabel === 'function') {
            const key = typeof g.promptKey === 'function' ? g.promptKey() : '[E]';
            g.queueLabel(ctx, key + ' Enter Endless Sky-Climb', ap.x, ap.y - 98);
          }
        }
      }
    };

    const origOver = window.BiomeVariety.drawOverlay;
    window.BiomeVariety.drawOverlay = function (g, ctx, w, h, t) {
      if (origOver && !(g && g.level && g.level.id === 'sky_climb')) {
        origOver.call(this, g, ctx, w, h, t);
      }
      Flow.drawOverlay(g, ctx);
    };
  }

  // Reset Save Data cleanup
  document.addEventListener('click', function (e) {
    const btn = e.target && e.target.closest && e.target.closest('#btn-reset-save');
    if (btn && liveGame && liveGame.resetConfirmArmed) {
      store.bestAltitude = 0; store.claimedMilestones = []; store.bestFlow = 0;
      store.cloudstrider = false; store.beltPotions = [];
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    }
  }, true);

  window.ArcadeAlbum = {
    flow: Flow,
    skyClimb: SkyClimb,
    store: store,
    openSkyClimb: function () { if (liveGame) openSkyClimbLoadout(liveGame); },
    openPostcards: function () { if (liveGame) openPostcardAlbum(liveGame); }
  };
})();
