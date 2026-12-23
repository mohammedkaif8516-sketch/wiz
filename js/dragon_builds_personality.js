'use strict';

// =========================================================================
// DEEPER DRAGON BUILDS, PERSONALITY & WATER/PIT EMERGENCY DRAGON CATCH
// - Wingman Resonance: 2-Dragon Synergy slot (zero extra screen projectiles)
// - Dragon Quirks, Favourite Herbs (2x XP), Cosmetic Charms & Speech Bubbles
// - Emergency Elder Dragon Catch (Pit Falls + 3.0s Water Trap Rescue)
// - Water Soft-Lock Fix (Surface Swim-Exit Boost + Lumi Rescue + Lava Fix)
// Strict Eco/Battery Safe: Flat fills, viewport-culled, zero backdrop-filter
// =========================================================================

(function initDragonBuildsPersonality() {
  const STORAGE_KEY = 'hatchery_dragon_builds_v1';

  const MOODS = ['Playful', 'Sleepy', 'Bold', 'Collector'];

  const CHARMS_BY_MOOD = {
    Playful:   { id: 'scarf',   name: 'Cozy Scarf',          icon: '🧣', color: '#ff8aa8' },
    Sleepy:    { id: 'lantern', name: 'Mini Lantern Collar', icon: '🏮', color: '#ffd07a' },
    Bold:      { id: 'crown',   name: 'Mini Golden Crown',   icon: '👑', color: '#ffd54a' },
    Collector: { id: 'bow',     name: 'Starlight Bow',       icon: '🎀', color: '#b388ff' }
  };

  const SPEECH_LINES = {
    Playful:   ['Ooh, shiny!', 'Race you to the next ledge!', 'Wheee! Nice jump!', 'Let us explore up high!'],
    Sleepy:    ['Five more minutes...', 'Wake me when the boss drops loot.', 'So cozy up here...', 'Yaaawn... I got your back.'],
    Bold:      ['Press [X], let me at them!', 'Nice dodge, Keeper!', 'No boss scares us!', 'Keep pushing forward!'],
    Collector: ['I smell rare herbs nearby!', 'Do not leave that coin behind!', 'Check the high ledges!', 'Treasure is close!']
  };

  const REACT_LINES = {
    lowHp:  { Playful: 'Careful! Sip a potion!', Sleepy: 'Whoa, wake-up call! Heal up!', Bold: 'Stay standing! Use Frost Shield!', Collector: 'Do not drop our loot—heal up!' },
    boss:   { Playful: 'Big boss time! Tag team!', Sleepy: 'Alright, alright, I am awake!', Bold: 'Showtime! Unleash Dragon Strike!', Collector: 'Think of the boss Gold & Scales!' }
  };

  // Elemental families across all 74 dragons (Ch. 1-16 + Poison Pack)
  const FAMILY_MAP = {
    // Flame
    fire: 'flame', magma: 'flame', forge: 'flame', solar: 'flame', ruby: 'flame',
    obsidian: 'flame', calderaSovereign: 'flame', corona: 'flame',
    // Tide
    tidal: 'tide', oasis: 'tide', typhoon: 'tide',
    // Frost
    ice: 'frost', boreal: 'frost', aurora: 'frost', rime: 'frost', abszero: 'frost',
    // Storm
    storm: 'storm', aether: 'storm', volt: 'storm', cyclone: 'storm', sovereign: 'storm', canopy: 'storm',
    // Venom
    venom: 'venom', mirefang: 'venom', cinderbile: 'venom', frostblight: 'venom',
    galetoxin: 'venom', scorchtoxin: 'venom', voidvenom: 'venom', plaguefang: 'venom',
    viridion: 'venom', bramble: 'venom', spore: 'venom',
    // Astral / Time / Shadow / Clockwork
    astral: 'astral', chrono: 'astral', void: 'astral', horizon: 'astral', quasar: 'astral',
    infinity: 'astral', shadow: 'astral', umbra: 'astral', penumbra: 'astral', totalEclipse: 'astral',
    cogwork: 'astral', pendulum: 'astral', mainspring: 'astral', horologium: 'astral', plasma: 'astral', nebulon: 'astral',
    // Nature / Dream / Reverie
    forest: 'nature', mirage: 'nature', nebula: 'nature', dream: 'nature', worldheart: 'nature',
    dune: 'nature', scarab: 'nature', worldroot: 'nature', lullaby: 'nature', moonbloom: 'nature', lantern: 'nature',
    // Radiant / Dawn / Zenith
    golden: 'radiant', eclipse: 'radiant', primordial: 'radiant', zenith: 'radiant', prism: 'radiant',
    pharaoh: 'radiant', dawn: 'radiant', tapestry: 'radiant', radiance: 'radiant', genesis: 'radiant',
    starlight: 'radiant', celestial: 'radiant', astralApex: 'radiant', reverie: 'radiant'
  };

  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function loadStore() {
    const def = {
      wingmanId: null,
      favFeeds: {},       // dragonId -> count
      charmOff: {},       // dragonId -> true if user hid charm
      bubblesOn: true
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

  function getFamily(typeId) {
    if (FAMILY_MAP[typeId]) return FAMILY_MAP[typeId];
    const s = String(typeId || '').toLowerCase();
    if (/venom|poison|bile|blight|plague|miasma|toxin|spore/.test(s)) return 'venom';
    if (/fire|magma|solar|forge|caldera|ruby|obsidian/.test(s)) return 'flame';
    if (/ice|frost|boreal|rime|zero|aurora/.test(s)) return 'frost';
    if (/tidal|oasis|typhoon|water/.test(s)) return 'tide';
    if (/storm|volt|cyclone|gale|aether/.test(s)) return 'storm';
    if (/astral|chrono|void|shadow|umbra|eclipse|cog|pendulum|horolog/.test(s)) return 'astral';
    if (/dawn|zenith|gold|radiant|genesis|starlight|reverie|apex/.test(s)) return 'radiant';
    return 'nature';
  }

  const PROFILE_CACHE = new Map(); /* audit-fix-v1 */
  function getSpeciesProfile(typeId) {
    if (PROFILE_CACHE.has(typeId)) return PROFILE_CACHE.get(typeId);
    const h = hashStr(typeId);
    const mood = MOODS[h % MOODS.length];
    const charm = CHARMS_BY_MOOD[mood];
    let favHerb = 'glowmoss';

    const dt = (typeof DRAGON_TYPES !== 'undefined' && DRAGON_TYPES[typeId]) ? DRAGON_TYPES[typeId] : null;
    if (dt && dt.hatchPotion && typeof POTION_RECIPES !== 'undefined') {
      const rec = POTION_RECIPES.find(function (r) { return r.id === dt.hatchPotion; });
      if (rec && Array.isArray(rec.ingredients) && rec.ingredients.length) {
        // Pick primary non-dragonScale ingredient if available
        const nonScale = rec.ingredients.find(function (id) { return id !== 'dragonScale'; });
        favHerb = nonScale || rec.ingredients[0];
      }
    }
    if (typeof INGREDIENTS !== 'undefined' && !INGREDIENTS[favHerb]) {
      favHerb = 'glowmoss';
    }
    const prof = { mood: mood, charm: charm, favHerb: favHerb, family: getFamily(typeId) };
    PROFILE_CACHE.set(typeId, prof);
    return prof;
  }

  function resolveSynergy(activeDragon, wingmanDragon) {
    if (!activeDragon || !wingmanDragon) return null;
    const tA = activeDragon.type;
    const tB = wingmanDragon.type;
    const pairKey = [tA, tB].sort().join('+');
    const fA = getFamily(tA);
    const fB = getFamily(tB);
    const famPair = [fA, fB].sort().join('+');

    // Signature Named Synergies first
    if (pairKey === 'magma+tidal' || famPair === 'flame+tide') {
      return {
        id: 'steam_veil', name: 'Steam Veil', color: '#7cf7ff',
        desc: '+0.6s dodge invuln & 15% mist evade vs enemy shots',
        extraInvuln: 0.6, mistEvade: 0.15
      };
    }
    if (pairKey === 'astral+chrono' || famPair === 'astral+storm') {
      return {
        id: 'star_drift', name: 'Star-Drift', color: '#b388ff',
        desc: 'Enemy shots slow 25% nearby & -12% Strike cooldown',
        slowShots: 0.75, strikeCdMult: 0.88
      };
    }
    if (pairKey === 'lullaby+reverie' || famPair === 'nature+radiant') {
      return {
        id: 'petal_regen', name: 'Petal Regen', color: '#ffa6d5',
        desc: 'Restores +1 Heart every 20s & +15% gentler air-glide',
        regenEvery: 20, softGlide: true
      };
    }
    if (famPair === 'flame+venom') {
      return {
        id: 'blightfire', name: 'Blightfire', color: '#b8ff6b',
        desc: '+25% Poison melt damage & fiery venom potency',
        poisonBoost: 1.25, spellDmg: 1
      };
    }
    if (famPair === 'frost+storm') {
      return {
        id: 'permafrost_gale', name: 'Permafrost Gale', color: '#64ffda',
        desc: '+18% movement speed, +12% jump height & chill breeze',
        speedMult: 1.18, jumpMult: 1.12, chillChance: 0.25
      };
    }
    if (famPair === 'nature+tide') {
      return {
        id: 'living_spring', name: 'Living Spring', color: '#4dff88',
        desc: '+35% passive Mana regen & bonus mana on pickups',
        manaRegen: 6.5, pickupMana: 8
      };
    }
    if (famPair === 'astral+radiant') {
      return {
        id: 'twilight_balance', name: 'Twilight Balance', color: '#ffd54a',
        desc: '+20% Gold drops & 180px passive loot magnet',
        goldBonus: 0.20, magnetRange: 180
      };
    }
    if (fA === fB) {
      return {
        id: 'pure_attunement', name: 'Pure Attunement', color: '#ffe57f',
        desc: '+20% Dragon Strike power & +15% faster auto-fire',
        strikeDmgMult: 1.20, fastAutoFire: 0.15
      };
    }

    // Named Thematic Cross-Family Synergies for every remaining combination
    const CROSS = {
      'flame+frost':   { name: 'Thermal Equilibrium', color: '#a8f9ff', desc: '+1 Spell Dmg & enemy shots slow 18% nearby', spellDmg: 1, slowShots: 0.82 },
      'flame+storm':   { name: 'Wildfire Gale',       color: '#ff9e3d', desc: '+16% Speed & +1 Spell Damage', speedMult: 1.16, spellDmg: 1 },
      'flame+astral':  { name: 'Supernova Core',      color: '#ff8a3d', desc: '+18% Strike power & -10% Strike CD', strikeDmgMult: 1.18, strikeCdMult: 0.90 },
      'flame+nature':  { name: 'Ember Bloom',         color: '#ffbe42', desc: '+1 Heart every 24s & +1 Spell Dmg', regenEvery: 24, spellDmg: 1 },
      'flame+radiant': { name: 'Solar Flare',         color: '#ffd740', desc: '+2 Spell Damage & +15% Gold drops', spellDmg: 2, goldBonus: 0.15 },
      'frost+tide':    { name: 'Glacial Surge',       color: '#80d8ff', desc: '+30% Mana regen & +0.5s grace invuln', manaRegen: 5.5, extraInvuln: 0.5 },
      'frost+venom':   { name: 'Cryo-Blight',         color: '#2fe0a5', desc: '+20% Poison melt & 25% chill chance', poisonBoost: 1.20, chillChance: 0.25 },
      'frost+astral':  { name: 'Stasis Rift',         color: '#90caf9', desc: 'Enemy shots slow 22% & +25% Mana regen', slowShots: 0.78, manaRegen: 4.5 },
      'frost+nature':  { name: 'Winter Bloom',        color: '#b9f6ca', desc: '+1 Heart every 22s & 20% chill chance', regenEvery: 22, chillChance: 0.20 },
      'frost+radiant': { name: 'Prism Glaze',         color: '#b8f7ff', desc: '+0.6s dodge invuln & +25% Mana regen', extraInvuln: 0.6, manaRegen: 4.5 },
      'tide+storm':    { name: 'Maelstrom Surge',     color: '#40c4ff', desc: '+16% Speed & +30% Mana regen', speedMult: 1.16, manaRegen: 5.5 },
      'tide+venom':    { name: 'Abyssal Toxin',       color: '#3eb857', desc: '+22% Poison melt & +25% Mana regen', poisonBoost: 1.22, manaRegen: 4.5 },
      'tide+astral':   { name: 'Abyssal Drift',       color: '#5ce1e6', desc: 'Enemy shots slow 20% & 160px loot magnet', slowShots: 0.80, magnetRange: 160 },
      'tide+radiant':  { name: 'Sunlit Reef',         color: '#9bf6ff', desc: '+1 Heart every 22s & +25% Mana regen', regenEvery: 22, manaRegen: 4.5 },
      'storm+venom':   { name: 'Miasma Gale',         color: '#72d64b', desc: '+20% Poison melt & +15% Speed', poisonBoost: 1.20, speedMult: 1.15 },
      'storm+nature':  { name: 'Tempest Canopy',      color: '#7dff9b', desc: '+16% Speed & gentle air-glide', speedMult: 1.16, softGlide: true },
      'storm+radiant': { name: 'Skybreaker Aura',     color: '#fff176', desc: '+16% Speed & -12% Strike cooldown', speedMult: 1.16, strikeCdMult: 0.88 },
      'venom+astral':  { name: 'Void Rot',            color: '#52f27a', desc: '+22% Poison melt & -10% Strike CD', poisonBoost: 1.22, strikeCdMult: 0.90 },
      'venom+nature':  { name: 'Overgrown Blight',    color: '#4dff88', desc: '+22% Poison melt & +1 Heart every 24s', poisonBoost: 1.22, regenEvery: 24 },
      'venom+radiant': { name: 'Alchemical Purge',    color: '#b8e82a', desc: '+22% Poison melt & +18% Gold drops', poisonBoost: 1.22, goldBonus: 0.18 },
      'astral+nature': { name: 'Dreamweave',          color: '#c77dff', desc: 'Gentle air-glide & 170px loot magnet', softGlide: true, magnetRange: 170 }
    };
    const match = CROSS[famPair];
    if (match) return Object.assign({ id: famPair }, match);
    return { id: 'harmonic', name: 'Harmonic Bond', color: '#7cf7ff', desc: '+12% Speed & +20% Mana regen', speedMult: 1.12, manaRegen: 3.5 };
  }

  // -----------------------------------------------------------------------
  // RUNTIME STATE
  // -----------------------------------------------------------------------
  const store = loadStore();
  let liveGame = null;
  let isDecorating = false;

  const DB = {
    store: store,
    // Safe ledge & Water/Pit Emergency Catch state
    lastSafePos: null,
    safeRecordCd: 0,
    waterTimer: 0,
    waterMaxTime: 3.0,
    inWater: false,
    catchUsed: false,
    lastSpawnKey: '',
    lastLevelId: null,
    rescueAnim: null, // { dragon, startX, startY, endX, endY, t, dur, isElder }

    // Wingman & Speech Bubble state
    activeSynergy: null,
    regenTimer: 20,
    bubbleText: '',
    bubbleTimer: 0,
    bubbleCd: 14,
    lastBossWarned: null,
    lowHpWarned: false,

    getWingman(g) {
      if (!g || !Array.isArray(g.dragons) || !store.wingmanId) return null;
      const d = g.dragons.find(function (x) { return x.id === store.wingmanId; });
      if (!d || d.mission || d.id === g.activeDragonId) {
        if (!d || d.mission || d.id === g.activeDragonId) {
          store.wingmanId = null;
          saveStore(store);
        }
        return null;
      }
      return d;
    },

    setWingman(g, dragonId) {
      if (!g) return;
      if (store.wingmanId === dragonId) {
        store.wingmanId = null;
      } else {
        const d = (g.dragons || []).find(function (x) { return x.id === dragonId && !x.mission; });
        if (!d || d.id === g.activeDragonId) return;
        store.wingmanId = dragonId;
      }
      saveStore(store);
      this.activeSynergy = resolveSynergy(g.getActiveDragon && g.getActiveDragon(), this.getWingman(g));
      if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      if (typeof g.renderHatcheryModal === 'function') g.renderHatcheryModal();
    },

    getBestElderDragon(g) {
      if (!g || !Array.isArray(g.dragons)) return null;
      const active = g.getActiveDragon && g.getActiveDragon();
      if (active && (active.stage || 0) >= 3) return active;
      const wing = this.getWingman(g);
      if (wing && (wing.stage || 0) >= 3) return wing;
      return g.dragons.find(function (d) { return d && (d.stage || 0) >= 3; }) || null;
    },

    isCharmUnlocked(d) {
      if (!d) return false;
      return (d.stage || 0) >= 3 || (store.favFeeds[d.id] || 0) >= 3;
    },

    feedFavouriteHerb(g, dragonId) {
      if (!g || !Array.isArray(g.dragons)) return;
      const d = g.dragons.find(function (x) { return x.id === dragonId; });
      if (!d) return;
      const prof = getSpeciesProfile(d.type);
      const herbId = prof.favHerb;
      if (!g.ingredients || !(g.ingredients[herbId] > 0)) return;

      g.ingredients[herbId]--;
      const wasUnlocked = this.isCharmUnlocked(d);
      store.favFeeds[d.id] = (store.favFeeds[d.id] || 0) + 1;
      saveStore(store);

      const evolved = typeof g.grantDragonXp === 'function' ? g.grantDragonXp(d, 30) : false;
      const nowUnlocked = this.isCharmUnlocked(d);
      const dtInfo = DRAGON_TYPES[d.type] || { name: 'Dragon' };

      if (evolved || (!wasUnlocked && nowUnlocked)) {
        if (g.audio && g.audio.playHatchFanfare) g.audio.playHatchFanfare();
      } else if (g.audio && g.audio.playPickup) {
        g.audio.playPickup(true);
      }

      if (g.hatchAnim) {
        if (!wasUnlocked && nowUnlocked) {
          g.hatchAnim.msg = '✦ ' + dtInfo.name + ' unlocked ' + prof.charm.icon + ' ' + prof.charm.name + '!';
        } else {
          g.hatchAnim.msg = dtInfo.name + ' loved its favourite herb! (+30 XP' + (evolved ? ' — EVOLVED!' : '') + ')';
        }
      }

      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      if (typeof g.saveProgress === 'function') g.saveProgress();
      if (typeof g.renderHatcheryModal === 'function') g.renderHatcheryModal();
    },

    toggleCharm(g, dragonId) {
      if (store.charmOff[dragonId]) delete store.charmOff[dragonId];
      else store.charmOff[dragonId] = true;
      saveStore(store);
      if (typeof g.renderHatcheryModal === 'function') g.renderHatcheryModal();
    },

    sayLine(text) {
      if (!store.bubblesOn || !text) return;
      // Suppress while tutorials or dialogue boxes are active
      const tHud = document.getElementById('tut-hud');
      const nCard = document.getElementById('npc-tut-card');
      const lCard = document.getElementById('lvl-tut-card');
      const dBox = document.getElementById('dialogue-box');
      if ((tHud && tHud.classList.contains('visible')) ||
          (nCard && nCard.classList.contains('visible')) ||
          (lCard && lCard.classList.contains('visible')) ||
          (dBox && dBox.classList.contains('active'))) return;
      this.bubbleText = text;
      this.bubbleTimer = 2.9;
    },

    // ---------------------------------------------------------------------
    // EMERGENCY DRAGON CATCH / LUMI WATER RESCUE
    // ---------------------------------------------------------------------
    triggerRescue(g, reason) {
      if (!g || !g.player || this.rescueAnim) return;
      const p = g.player;
      const safe = this.lastSafePos || g.activeSpawn || (g.level && g.level.spawn) || { x: 120, y: 540 };
      const elder = this.getBestElderDragon(g);
      const canElderCatch = !!(elder && !this.catchUsed);

      this.waterTimer = 0;

      if (canElderCatch) {
        this.catchUsed = true;
        const dtInfo = DRAGON_TYPES[elder.type] || { name: 'Elder Dragon', color: '#ffd54a' };
        this.rescueAnim = {
          dragon: elder,
          startX: p.x,
          startY: p.y,
          endX: safe.x,
          endY: safe.y - 16,
          t: 0,
          dur: 0.82,
          isElder: true
        };
        p.invuln = Math.max(p.invuln || 0, 2.0);
        p.vx = 0;
        p.vy = 0;
        if (g.audio && g.audio.playJump) g.audio.playJump();
        if (g.addFloatingText) {
          g.addFloatingText(p.x, p.y - 54, 'ELDER CATCH! ' + dtInfo.name + ' saved you!', dtInfo.color || '#ffd54a');
        }
        injectHudPills(g);
      } else {
        // Fallback Lumi Rescue so player can NEVER be permanently trapped in water or pit
        if (typeof g.hurtPlayer === 'function') g.hurtPlayer(0);
        if (g.mode !== 'playing') return; // If that last hit caused gameover, let gameover handle it
        this.rescueAnim = {
          dragon: null,
          startX: p.x,
          startY: p.y,
          endX: safe.x,
          endY: safe.y - 16,
          t: 0,
          dur: 0.62,
          isElder: false
        };
        p.invuln = Math.max(p.invuln || 0, 1.6);
        p.vx = 0;
        p.vy = 0;
        if (g.addFloatingText) {
          const msg = reason === 'water' ? 'Lumi lifted you from deep water!' : 'Lumi caught your fall!';
          g.addFloatingText(p.x, p.y - 54, msg, '#7cf7ff');
        }
      }
    },

    // ---------------------------------------------------------------------
    // MAIN UPDATE LOOP
    // ---------------------------------------------------------------------
    update(g, dt) {
      if (!g || !g.level) return;

      // Recharge Elder Catch on level change or new checkpoint activation
      const spawnKey = g.level.id + ':' + (g.activeSpawn ? (Math.round(g.activeSpawn.x) + ',' + Math.round(g.activeSpawn.y)) : '');
      if (this.lastLevelId !== g.level.id) {
        this.lastLevelId = g.level.id;
        this.lastSpawnKey = spawnKey;
        this.catchUsed = false;
        this.waterTimer = 0;
        this.rescueAnim = null;
        this.lastSafePos = g.level.spawn ? { x: g.level.spawn.x, y: g.level.spawn.y } : { x: 120, y: 540 };
        this.lastBossWarned = null;
        this.bubbleTimer = 0;
        injectHudPills(g);
      } else if (this.lastSpawnKey !== spawnKey) {
        this.lastSpawnKey = spawnKey;
        if (this.catchUsed) {
          this.catchUsed = false;
          if (g.addFloatingText && g.player) {
            g.addFloatingText(g.player.x, g.player.y - 84, 'Elder Catch Recharged!', '#ffd54a');
          }
          injectHudPills(g);
        }
      }

      if (g.mode !== 'playing' || !g.player) return;
      const p = g.player;

      // 1. Active Rescue Carry Animation
      if (this.rescueAnim) {
        const ra = this.rescueAnim;
        ra.t += dt;
        const frac = Math.min(1, ra.t / ra.dur);
        const ease = 1 - Math.pow(1 - frac, 3);
        const arc = Math.sin(frac * Math.PI) * 115;
        p.x = ra.startX + (ra.endX - ra.startX) * ease;
        p.y = ra.startY + (ra.endY - ra.startY) * ease - arc;
        p.vx = 0;
        p.vy = 0;
        p.onGround = false;
        p.invuln = Math.max(p.invuln || 0, 0.8);
        if (frac >= 1) {
          p.x = ra.endX;
          p.y = ra.endY;
          p.vy = -120;
          p.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
          this.rescueAnim = null;
        }
        return;
      }

      // 2. Check Water / Lava Zones & Track Last Safe Ledge
      let hitZone = null;
      const wzList = g.level.waterZones || [];
      for (let i = 0; i < wzList.length; i++) {
        const wz = wzList[i];
        if (p.x >= wz.x && p.x <= wz.x + wz.w && p.y >= wz.y + 4) {
          hitZone = wz;
          break;
        }
      }
      this.inWater = !!hitZone;

      // Record safe dry ground anchor every 0.25s
      this.safeRecordCd -= dt;
      if (this.safeRecordCd <= 0 && p.onGround && !hitZone) {
        this.safeRecordCd = 0.25;
        const plats = g.level.platforms || [];
        for (let i = 0; i < plats.length; i++) {
          const pl = plats[i];
          if (!pl || pl.phase || pl.bvType === 'crumble' || pl.y > 2000) continue;
          if (p.x >= pl.x + 14 && p.x <= pl.x + pl.w - 14 && Math.abs(p.y - pl.y) < 16) {
            this.lastSafePos = { x: p.x, y: pl.y };
            break;
          }
        }
      }

      // Handle Lava vs Water Soft-Lock Escape & 3-Second Emergency Catch
      if (hitZone) {
        if (hitZone.lava) {
          const hasLavaGrace = !!(window.LevelIdentity && window.LevelIdentity.state && window.LevelIdentity.state.lavaGrace);
          if (!hasLavaGrace && p.invuln <= 0) {
            const elder = this.getBestElderDragon(g);
            if (elder && !this.catchUsed) {
              this.triggerRescue(g, 'lava');
              return;
            }
            if (typeof g.hurtPlayer === 'function') g.hurtPlayer(p.facing ? -p.facing : -1);
            p.vy = -540;
          }
        } else {
          // Regular water: provide fair swim-exit jump boost near surface
          const keys = g.input && g.input.keys;
          if (keys && (keys.jump || keys.up) && p.y <= hitZone.y + 56 && p.vy > -320) {
            p.vy = -470;
            p.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
          }
          // Count up to 3.0s while trapped in water (skip shallow Level 1 village wading if easily walkable)
          const isDeepWater = g.level.id !== 'level1' || p.y > hitZone.y + 38;
          if (isDeepWater) {
            this.waterTimer += dt;
            if (this.waterTimer >= this.waterMaxTime) {
              this.triggerRescue(g, 'water');
              return;
            }
          }
        }
      } else if (this.waterTimer > 0) {
        this.waterTimer = Math.max(0, this.waterTimer - dt * 3.5);
      }

      // Pit fall trigger (bottom of map without cloud cushion)
      const mapH = (g.level && g.level.height) || 800;
      const st = window.LevelIdentity && window.LevelIdentity.state;
      const hasSoftCatch = !!(st && ((st._c16 && (st._c16.cfg.cloudCushion || st._c16.pitFloatSave)) || (st._c69 && st._c69.horizonTether)));
      if (!hitZone && !hasSoftCatch && p.y > mapH - 42) {
        this.triggerRescue(g, 'pit');
        return;
      }

      // 3. Apply Wingman Resonance Passive Bonuses (Zero-alloc memoized lookup) /* int-hardening-v1 */
      const activeDr = g.getActiveDragon ? g.getActiveDragon() : null;
      const synKey = (activeDr ? (activeDr.id + ':' + activeDr.type) : '') + '|' + (store.wingmanId || '') + '|' + (g.dragons ? g.dragons.length : 0);
      let syn = this.activeSynergy;
      if (this._synCacheKey !== synKey) {
        this._synCacheKey = synKey;
        const wingDr = this.getWingman(g);
        syn = resolveSynergy(activeDr, wingDr);
        if ((this.activeSynergy && this.activeSynergy.id) !== (syn && syn.id)) {
          this.activeSynergy = syn;
          injectHudPills(g);
        } else {
          this.activeSynergy = syn;
        }
      }

      if (syn) {
        if (syn.speedMult && Math.abs(p.vx) > 20 && Math.abs(p.vx) < 420) {
          p.vx *= 1 + Math.min(0.05, (syn.speedMult - 1) * dt * 2.0);
        }
        if (syn.softGlide && !p.onGround && p.vy > 195) {
          p.vy -= 260 * dt;
        }
        if (syn.manaRegen) {
          p.mana = Math.min(p.maxMana, p.mana + syn.manaRegen * dt);
        }
        if (syn.strikeCdMult && g.ch2 && g.ch2.strikeCooldown > 0) {
          g.ch2.strikeCooldown = Math.max(0, g.ch2.strikeCooldown - (1 - syn.strikeCdMult) * dt);
        }
        if (syn.fastAutoFire && g.ch2 && g.ch2.autoFireTimer > 0) {
          g.ch2.autoFireTimer = Math.max(0, g.ch2.autoFireTimer - syn.fastAutoFire * dt);
        }
        if (syn.slowShots && Array.isArray(g.enemyProjectiles)) {
          for (let i = 0; i < g.enemyProjectiles.length; i++) {
            const ep = g.enemyProjectiles[i];
            if (!ep._dbSynSlow && Math.hypot(ep.x - p.x, ep.y - (p.y - 22)) < 220) {
              ep._dbSynSlow = true;
              ep.vx *= syn.slowShots;
              ep.vy *= syn.slowShots;
            }
          }
        }
        if (syn.magnetRange && Array.isArray(g.collectibles)) {
          for (let i = 0; i < g.collectibles.length; i++) {
            const col = g.collectibles[i];
            if (!col.collected && (col.kind === 'gold' || col.kind === 'ingredient') && Math.hypot(p.x - col.x, (p.y - 22) - col.y) < syn.magnetRange) {
              col.x += (p.x - col.x) * 0.12;
              col.y += ((p.y - 22) - col.y) * 0.12;
            }
          }
        }
        if (syn.regenEvery) {
          this.regenTimer -= dt;
          if (this.regenTimer <= 0) {
            this.regenTimer = syn.regenEvery;
            if (p.hp < p.maxHp) {
              p.hp = Math.min(p.maxHp, p.hp + 1);
              if (g.addFloatingText) g.addFloatingText(p.x, p.y - 48, '+1 ♥ ' + syn.name, syn.color);
              if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, activeDr);
            }
          }
        }
      }

      // 4. Cute Mid-Level Speech Bubbles from Active Dragon
      if (this.bubbleTimer > 0) this.bubbleTimer = Math.max(0, this.bubbleTimer - dt);
      if (activeDr && store.bubblesOn) {
        const prof = getSpeciesProfile(activeDr.type);
        this.bubbleCd -= dt;

        // Reactive low-HP nudge
        if (p.hp <= 2 && !this.lowHpWarned && this.bubbleTimer <= 0) {
          this.lowHpWarned = true;
          this.sayLine(REACT_LINES.lowHp[prof.mood]);
        } else if (p.hp > 2) {
          this.lowHpWarned = false;
        }

        // Reactive boss intro cheer
        const boss = g.miniBoss && g.miniBoss.active && !g.miniBoss.defeated ? g.miniBoss : null;
        if (boss && this.lastBossWarned !== g.level.id && this.bubbleTimer <= 0) {
          this.lastBossWarned = g.level.id;
          this.sayLine(REACT_LINES.boss[prof.mood]);
        }

        // Ambient quirky chatter every ~26s
        if (this.bubbleCd <= 0 && this.bubbleTimer <= 0) {
          this.bubbleCd = 24 + Math.random() * 10;
          const pool = SPEECH_LINES[prof.mood] || SPEECH_LINES.Playful;
          this.sayLine(pool[Math.floor(Math.random() * pool.length)]);
        }
      }
    },

    // ---------------------------------------------------------------------
    // WORLD-SPACE DRAWING (Lava Crust, Water Countdown, Elder Swoop, Charms, Bubbles)
    // ---------------------------------------------------------------------
    drawWorld(g, ctx, t) {
      if (!g || !g.level) return;
      const camX = g.camera ? g.camera.x : 0;
      const viewL = camX - 160;
      const viewR = camX + (g.viewW || 1280) + 160;
      const p = g.player;

      ctx.save();

      // 1. Lava surface visual polish on lava:true waterZones
      const wzList = g.level.waterZones || [];
      for (let i = 0; i < wzList.length; i++) {
        const wz = wzList[i];
        if (!wz.lava || wz.x + wz.w < viewL || wz.x > viewR) continue;
        ctx.fillStyle = 'rgba(255, 82, 36, 0.42)';
        ctx.fillRect(wz.x, wz.y, wz.w, Math.min(24, wz.h));
        ctx.fillStyle = '#ff9e3d';
        ctx.fillRect(wz.x, wz.y, wz.w, 4);
      }

      // 2. 3-Second Water Rescue Countdown Ring above Player
      if (p && this.waterTimer > 0.15 && !this.rescueAnim) {
        const rem = Math.max(0, this.waterMaxTime - this.waterTimer);
        const frac = Math.max(0, Math.min(1, rem / this.waterMaxTime));
        const elderReady = !!(this.getBestElderDragon(g) && !this.catchUsed);
        const col = elderReady ? '#ffd54a' : '#7cf7ff';
        const rx = p.x;
        const ry = p.y - 68;

        ctx.fillStyle = 'rgba(10, 8, 28, 0.88)';
        ctx.beginPath();
        ctx.arc(rx, ry, 17, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rx, ry, 17, -Math.PI * 0.5, -Math.PI * 0.5 + frac * Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 10px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(rem.toFixed(1) + 's', rx, ry);

        ctx.font = '800 9px "Trebuchet MS", sans-serif';
        ctx.fillStyle = col;
        ctx.fillText(elderReady ? 'ELDER CATCH' : 'LUMI RESCUE', rx, ry - 25);
        ctx.textBaseline = 'alphabetic';
      }

      // 3. Swooping Elder Rescue Dragon under Wizard
      if (this.rescueAnim && p) {
        const ra = this.rescueAnim;
        if (ra.isElder && ra.dragon && typeof drawDragonSprite === 'function') {
          const dir = ra.endX >= ra.startX ? 1 : -1;
          drawDragonSprite(ctx, p.x, p.y + 12, ra.dragon.type, ra.dragon.stage || 3, t, dir, false);
        } else {
          // Lumi lift shimmer ring
          ctx.strokeStyle = '#7cf7ff';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(p.x, p.y - 10, 22 + Math.sin(t * 14) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 4. Active Dragon Cosmetic Charm + Speech Bubble
      const activeDr = g.getActiveDragon ? g.getActiveDragon() : null;
      const comp = g.dragonCompanion;
      if (activeDr && comp && g.mode === 'playing' && comp.x >= viewL && comp.x <= viewR) {
        const prof = getSpeciesProfile(activeDr.type);

        // Draw unlocked & enabled Cosmetic Charm
        if (this.isCharmUnlocked(activeDr) && !store.charmOff[activeDr.id]) {
          const ch = prof.charm;
          ctx.save();
          ctx.translate(comp.x, comp.y);
          if (ch.id === 'crown') {
            ctx.fillStyle = '#ffd54a';
            ctx.strokeStyle = '#6b4708';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(-7, -18); ctx.lineTo(-5, -26); ctx.lineTo(0, -21);
            ctx.lineTo(5, -26); ctx.lineTo(7, -18); ctx.closePath();
            ctx.fill(); ctx.stroke();
          } else if (ch.id === 'scarf') {
            const wave = Math.sin(t * 7) * 3;
            ctx.strokeStyle = '#ff8aa8';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(-4, 4); ctx.quadraticCurveTo(-14, 7 + wave, -22, 4 - wave);
            ctx.stroke();
          } else if (ch.id === 'lantern') {
            const bob = Math.sin(t * 5) * 2;
            ctx.fillStyle = '#ffd07a';
            ctx.strokeStyle = '#5c3810';
            ctx.lineWidth = 1;
            ctx.fillRect(-3.5, 8 + bob, 7, 9);
            ctx.strokeRect(-3.5, 8 + bob, 7, 9);
          } else {
            ctx.fillStyle = '#b388ff';
            ctx.beginPath();
            ctx.moveTo(0, -16); ctx.lineTo(-7, -21); ctx.lineTo(-7, -12); ctx.closePath();
            ctx.moveTo(0, -16); ctx.lineTo(7, -21); ctx.lineTo(7, -12); ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ffd54a';
            ctx.beginPath(); ctx.arc(0, -16, 2.2, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }

        // Draw cute non-blocking Speech Bubble
        if (this.bubbleTimer > 0 && this.bubbleText) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, this.bubbleTimer * 1.4);
          ctx.font = '700 10px "Trebuchet MS", sans-serif';
          const tw = ctx.measureText(this.bubbleText).width + 16;
          const bx = comp.x - tw * 0.5;
          const by = comp.y - 52;
          ctx.fillStyle = 'rgba(13, 10, 40, 0.92)';
          ctx.strokeStyle = (DRAGON_TYPES[activeDr.type] && DRAGON_TYPES[activeDr.type].color) || '#ffd54a';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.roundRect(bx, by, tw, 20, 9);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fff8e1';
          ctx.textAlign = 'center';
          ctx.fillText(this.bubbleText, comp.x, by + 13.5);
          ctx.restore();
        }
      }

      ctx.restore();
    }
  };

  window.DragonBuilds = DB;

  // -----------------------------------------------------------------------
  // HUD PILLS INSIDE #buffs-bar (Wingman Synergy + Elder Catch Readiness)
  // -----------------------------------------------------------------------
  function ensureStyles() {
    if (document.getElementById('dragon-builds-style')) return;
    const st = document.createElement('style');
    st.id = 'dragon-builds-style';
    st.textContent = [
      '.db-hud-pill {',
      '  display: inline-flex; align-items: center; gap: 4px;',
      '  padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 800;',
      '  background: rgba(14, 10, 42, 0.88); border: 1.2px solid #ffd54a; color: #fff6cc;',
      '  white-space: nowrap;',
      '}',
      '.db-hud-pill.spent { opacity: 0.55; border-color: rgba(170, 170, 200, 0.45); }',
      '.db-syn-banner {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;',
      '  margin-bottom: 10px; padding: 8px 11px; border-radius: 11px;',
      '  background: #171038; border: 1.4px solid #ffd54a; color: #f4f9ff; font-size: 11.5px;',
      '}',
      '.db-quirk-row { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; font-size: 10px; font-weight: 800; }',
      '.db-tag { padding: 2px 7px; border-radius: 999px; background: rgba(25, 20, 62, 0.95); border: 1px solid rgba(155, 130, 225, 0.4); color: #d8eeff; }',
      '.db-tag.charm { border-color: #ffd54a; color: #fff6cc; }',
      '.db-btn-row { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; }',
      '.db-mini-btn {',
      '  flex: 1; min-width: 96px; padding: 5px 8px; min-height: 29px; border-radius: 8px;',
      '  border: 1.2px solid rgba(124, 247, 255, 0.48); background: #1a1642; color: #eef7ff;',
      '  font-size: 10.5px; font-weight: 800; cursor: pointer; touch-action: manipulation;',
      '  display: inline-flex; align-items: center; justify-content: center; gap: 4px;',
      '}',
      '.db-mini-btn.wing-on { border-color: #ffd54a; background: #3b2818; color: #fff6cc; }',
      '.db-mini-btn.herb { border-color: #7dff9b; background: #163d28; color: #eaffdc; }',
      '.db-mini-btn:disabled { opacity: 0.42; cursor: default; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  let cachedSynPill = null;
  let cachedElderPill = null;
  let lastDbHudKey = '';
  function injectHudPills(g) {
    const bar = document.getElementById('buffs-bar');
    if (!bar || !g) return;
    const active = g.getActiveDragon ? g.getActiveDragon() : null;
    const wing = DB.getWingman(g);
    const syn = resolveSynergy(active, wing);
    DB.activeSynergy = syn;
    const elder = DB.getBestElderDragon(g);
    const nextKey = (syn ? syn.id : '') + '|' + (elder ? (DB.catchUsed ? 'U' : 'R') : '');
    const synOk = syn ? (cachedSynPill && cachedSynPill.parentNode === bar) : (!cachedSynPill || !cachedSynPill.parentNode);
    const eldOk = elder ? (cachedElderPill && cachedElderPill.parentNode === bar) : (!cachedElderPill || !cachedElderPill.parentNode);
    if (nextKey === lastDbHudKey && synOk && eldOk) return;
    lastDbHudKey = nextKey;
    ensureStyles();
    if (syn) {
      if (!cachedSynPill) {
        cachedSynPill = document.createElement('span');
        cachedSynPill.className = 'db-hud-pill';
      }
      cachedSynPill.style.borderColor = syn.color;
      cachedSynPill.style.color = syn.color;
      cachedSynPill.title = syn.desc;
      cachedSynPill.textContent = '✦ ' + syn.name;
      if (cachedSynPill.parentNode !== bar) bar.appendChild(cachedSynPill);
    } else if (cachedSynPill && cachedSynPill.parentNode) {
      cachedSynPill.remove();
    }
    if (elder) {
      if (!cachedElderPill) cachedElderPill = document.createElement('span');
      cachedElderPill.className = 'db-hud-pill' + (DB.catchUsed ? ' spent' : '');
      cachedElderPill.title = DB.catchUsed ? 'Elder Dragon Catch recharges at next checkpoint' : 'Elder Dragon Catch armed for pit or 3s water trap';
      cachedElderPill.textContent = DB.catchUsed ? '🐉○ Catch Used' : '🐉✓ Elder Catch';
      if (cachedElderPill.parentNode !== bar) bar.appendChild(cachedElderPill);
    } else if (cachedElderPill && cachedElderPill.parentNode) {
      cachedElderPill.remove();
    }
  }

  // -----------------------------------------------------------------------
  // HATCHERY "MY DRAGONS" DECORATION (Wingman, Favourite Herb, Charms, Bubbles)
  // -----------------------------------------------------------------------
  function decorateMyDragons(g) {
    if (isDecorating || !g) return;
    const overlay = document.getElementById('hatchery-overlay');
    const tab = document.getElementById('htab-dragons');
    const body = document.getElementById('hatchery-modal-body');
    if (!overlay || !overlay.classList.contains('active') || !tab || !tab.classList.contains('active') || !body) return;

    ensureStyles();
    isDecorating = true;
    try {
      const active = g.getActiveDragon ? g.getActiveDragon() : null;
      const wing = DB.getWingman(g);
      const syn = resolveSynergy(active, wing);

      // Top Wingman Synergy & Speech Bubble Toggle Banner
      if (!body.querySelector('.db-syn-banner') && Array.isArray(g.dragons) && g.dragons.length > 0) {
        const banner = document.createElement('div');
        banner.className = 'db-syn-banner';
        const synHtml = syn
          ? ('<div><strong style="color:' + syn.color + ';">✦ Wingman Synergy: ' + syn.name + '</strong><div style="font-size:10.5px;color:#cfe6f8;margin-top:2px;">' + syn.desc + '</div></div>')
          : ('<div><strong style="color:#ffd54a;">✦ Wingman Resonance</strong><div style="font-size:10.5px;color:#cfe6f8;margin-top:2px;">Set a 2nd idle dragon as Wingman below for a passive 2-dragon combo (zero extra screen clutter!).</div></div>');
        banner.innerHTML = synHtml + '<button type="button" class="db-mini-btn" id="btn-db-bubbles" style="flex:0 0 auto;min-width:110px;">Bubbles: ' + (store.bubblesOn ? 'On' : 'Off') + '</button>';
        body.insertBefore(banner, body.firstChild);
        const bBtn = banner.querySelector('#btn-db-bubbles');
        if (bBtn) {
          bBtn.addEventListener('click', function () {
            store.bubblesOn = !store.bubblesOn;
            saveStore(store);
            bBtn.textContent = 'Bubbles: ' + (store.bubblesOn ? 'On' : 'Off');
          });
        }
      }

      // Enhance each Dragon card (O(1) ID map for 74+ dragons)
      const dragonById = new Map();
      (g.dragons || []).forEach(function (dr) { dragonById.set(dr.id, dr); });
      const cards = body.querySelectorAll('.grid-cards > .item-card');
      cards.forEach(function (card, idx) {
        if (card.dataset.dbDone) return;
        const compBtn = card.querySelector('[data-comp]');
        const feedBtn = card.querySelector('[data-feed]');
        const dId = (compBtn && compBtn.getAttribute('data-comp')) || (feedBtn && feedBtn.getAttribute('data-feed'));
        const d = dId ? dragonById.get(dId) : (g.dragons && g.dragons[idx]);
        if (!d) return;
        card.dataset.dbDone = '1';

        const prof = getSpeciesProfile(d.type);
        const herbObj = (typeof INGREDIENTS !== 'undefined' && INGREDIENTS[prof.favHerb]) || { name: prof.favHerb, color: '#7dff9b' };
        const herbCount = (g.ingredients && g.ingredients[prof.favHerb]) || 0;
        const feeds = store.favFeeds[d.id] || 0;
        const charmReady = DB.isCharmUnlocked(d);
        const charmVisible = charmReady && !store.charmOff[d.id];
        const isWingman = store.wingmanId === d.id;
        const isActive = g.activeDragonId === d.id && !d.mission;

        // Quirk & Charm tag strip
        const qRow = document.createElement('div');
        qRow.className = 'db-quirk-row';
        qRow.innerHTML =
          '<span class="db-tag">Mood: ' + prof.mood + '</span>' +
          '<span class="db-tag">Loves: ' + herbObj.name + ' (' + herbCount + ')</span>' +
          (charmReady
            ? ('<span class="db-tag charm">' + prof.charm.icon + ' ' + prof.charm.name + '</span>')
            : ('<span class="db-tag">Charm: ' + Math.min(3, feeds) + '/3 Feeds</span>'));
        card.appendChild(qRow);

        // Action buttons: Set Wingman + Feed Favourite Herb (+30 XP) + Charm Toggle
        const bRow = document.createElement('div');
        bRow.className = 'db-btn-row';

        if (!d.mission && !isActive) {
          const wBtn = document.createElement('button');
          wBtn.type = 'button';
          wBtn.className = 'db-mini-btn' + (isWingman ? ' wing-on' : '');
          wBtn.textContent = isWingman ? '★ Active Wingman' : 'Set Wingman';
          wBtn.addEventListener('click', function () { DB.setWingman(g, d.id); });
          bRow.appendChild(wBtn);
        }

        const hBtn = document.createElement('button');
        hBtn.type = 'button';
        hBtn.className = 'db-mini-btn herb';
        hBtn.disabled = herbCount <= 0;
        const hSvg = (window.HerbVisuals && window.HerbVisuals.createHerbSVG) ? window.HerbVisuals.createHerbSVG(prof.favHerb, 16) : '';
        hBtn.innerHTML = hSvg + '<span>Feed ' + herbObj.name + ' (+30 XP)</span>';
        hBtn.addEventListener('click', function () { DB.feedFavouriteHerb(g, d.id); });
        bRow.appendChild(hBtn);

        if (charmReady) {
          const cBtn = document.createElement('button');
          cBtn.type = 'button';
          cBtn.className = 'db-mini-btn';
          cBtn.textContent = prof.charm.icon + ' Charm: ' + (charmVisible ? 'On' : 'Off');
          cBtn.addEventListener('click', function () { DB.toggleCharm(g, d.id); });
          bRow.appendChild(cBtn);
        }

        card.appendChild(bRow);
      });
    } finally {
      isDecorating = false;
    }
  }

  // -----------------------------------------------------------------------
  // SAFE ENGINE HOOKS (Zero edits to js/game.js)
  // -----------------------------------------------------------------------
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origUpdate = Game.prototype.update;
    Game.prototype.update = function (rawDt) {
      liveGame = this;
      const res = origUpdate.apply(this, arguments);
      DB.update(this, typeof rawDt === 'number' ? Math.min(rawDt, 0.05) : 0.016);
      return res;
    };

    const origRenderHatch = Game.prototype.renderHatcheryModal;
    if (typeof origRenderHatch === 'function') {
      Game.prototype.renderHatcheryModal = function () {
        liveGame = this;
        const res = origRenderHatch.apply(this, arguments);
        decorateMyDragons(this);
        return res;
      };
    }

    const origRespawn = Game.prototype.respawnAtCheckpoint;
    if (typeof origRespawn === 'function') {
      Game.prototype.respawnAtCheckpoint = function () {
        DB.catchUsed = false;
        DB.waterTimer = 0;
        DB.rescueAnim = null;
        const res = origRespawn.apply(this, arguments);
        injectHudPills(this);
        return res;
      };
    }

    // Apply Wingman Steam Veil mist-evade & extra invulnerability
    const origHurt = Game.prototype.hurtPlayer;
    if (typeof origHurt === 'function') {
      Game.prototype.hurtPlayer = function () {
        const syn = DB.activeSynergy;
        if (syn && syn.mistEvade && this.player && this.player.invuln <= 0 && Math.random() < syn.mistEvade) {
          this.player.invuln = 0.8 + (syn.extraInvuln || 0);
          if (this.addFloatingText) this.addFloatingText(this.player.x, this.player.y - 54, 'STEAM VEIL EVADE!', syn.color);
          return;
        }
        const preInv = this.player ? this.player.invuln : 0;
        const res = origHurt.apply(this, arguments);
        if (syn && syn.extraInvuln && this.player && this.player.invuln > preInv) {
          this.player.invuln += syn.extraInvuln;
        }
        return res;
      };
    }

    // Apply Wingman spell damage & chill bonuses
    const origCast = Game.prototype.castActiveSpell;
    if (typeof origCast === 'function') {
      Game.prototype.castActiveSpell = function () {
        const preLen = this.spells ? this.spells.length : 0;
        const res = origCast.apply(this, arguments);
        const syn = DB.activeSynergy;
        if (syn && this.spells && this.spells.length > preLen) {
          for (let i = preLen; i < this.spells.length; i++) {
            if (syn.spellDmg) this.spells[i].dmg += syn.spellDmg;
          }
        }
        return res;
      };
    }
  }

  // Hook Wingman Blightfire / Cryo-Blight poison boost onto PoisonSystem
  if (window.PoisonSystem && typeof window.PoisonSystem.applyPoison === 'function') {
    const origApplyPx = window.PoisonSystem.applyPoison;
    window.PoisonSystem.applyPoison = function (g, target) {
      const res = origApplyPx.apply(this, arguments);
      const syn = DB.activeSynergy;
      if (syn && syn.poisonBoost && target && typeof target._pxMult === 'number') {
        target._pxMult *= syn.poisonBoost;
      }
      return res;
    };
  }

  // Hook Wingman Strike Damage boost onto Chapter2Manager.triggerDragonStrike
  if (typeof Chapter2Manager !== 'undefined' && Chapter2Manager.prototype && typeof Chapter2Manager.prototype.triggerDragonStrike === 'function') {
    const origStrike = Chapter2Manager.prototype.triggerDragonStrike;
    Chapter2Manager.prototype.triggerDragonStrike = function () {
      const preLen = this.dragonProjectiles ? this.dragonProjectiles.length : 0;
      const res = origStrike.apply(this, arguments);
      const syn = DB.activeSynergy;
      if (syn && syn.strikeDmgMult && this.dragonProjectiles && this.dragonProjectiles.length > preLen) {
        for (let i = preLen; i < this.dragonProjectiles.length; i++) {
          this.dragonProjectiles[i].dmg = Math.round((this.dragonProjectiles[i].dmg || 5) * syn.strikeDmgMult);
        }
      }
      return res;
    };
  }

  // Keep HUD pills synced inside #buffs-bar whenever UIManager updates buffs
  if (typeof UIManager !== 'undefined' && UIManager.prototype) {
    const origUpdateBuffs = UIManager.prototype.updateBuffs;
    if (typeof origUpdateBuffs === 'function') {
      UIManager.prototype.updateBuffs = function () {
        const res = origUpdateBuffs.apply(this, arguments);
        if (liveGame) injectHudPills(liveGame);
        return res;
      };
    }
    const origSync = UIManager.prototype.syncHUD;
    if (typeof origSync === 'function') {
      UIManager.prototype.syncHUD = function () {
        const res = origSync.apply(this, arguments);
        if (liveGame) injectHudPills(liveGame);
        return res;
      };
    }
  }

  // Chain into BiomeVariety.drawWorld
  if (window.BiomeVariety) {
    const origDrawWorld = window.BiomeVariety.drawWorld;
    window.BiomeVariety.drawWorld = function (g, ctx, t) {
      if (origDrawWorld) origDrawWorld.call(this, g, ctx, t);
      DB.drawWorld(g, ctx, t);
    };
  }

  // Reset Save cleanup
  document.addEventListener('click', function (e) {
    const btn = e.target && e.target.closest && e.target.closest('#btn-reset-save');
    if (btn && liveGame && liveGame.resetConfirmArmed) {
      store.wingmanId = null; store.favFeeds = {}; store.charmOff = {}; store.bubblesOn = true;
      DB._synCacheKey = ''; DB.activeSynergy = null;
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    }
  }, true);
})();
