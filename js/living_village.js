'use strict';

// =========================================================================
// LIVING, GROWING HOME VILLAGE (LEVEL 1 EXPANSION) + "NPCS RESCUED" ROSTER
// - Adds "NPCs Rescued" button (#btn-rescued-npcs, hotkey N) showing exact
//   Chapter, Level, Boss, Home Village building & role for every ally
// - Expands Level 1 horizontally (+2900px) & vertically (3 airy terrace tiers)
//   with 14 spacious, well-separated buildings (vacant until ally is rescued)
// - Interactive Services: Brim Forge Discount, Kael Campfire, Mirage Bazaar,
//   Clockwork Live DPS Training Dummy, Cartographer Egg Radar, Archivist Stipends
// - Blooming World Tree Backdrop (grows across Chapters 1-16) + Sky Moods
// - Free-Roaming Dragon Flock (up to 4 non-active hatched dragons to pet!)
// Strict Eco/Battery Safe: Viewport-culled, flat fills, zero backdrop-filter
// =========================================================================

(function initLivingVillage() {
  const SAVE_KEY = 'hatchery_living_village_v1';
  const RESCUE_KEY = 'hatchery_rescued_npcs_v1';

  const CHAPTER_INTRO_LEVEL = {
    1: 'level1', 2: 'level6', 3: 'level9', 4: 'level12', 5: 'level15',
    6: 'level18', 7: 'level21', 8: 'level24', 9: 'level27', 10: 'level30',
    11: 'level33', 12: 'level38', 13: 'level43', 14: 'level48', 15: 'level53', 16: 'level58'
  };

  // All 14 Chapter 2-15 Rescued Allies & their spacious Level 1 Annex buildings
  // Coordinates are offsets from annexBaseX (placed well east of original Level 1)
  const VILLAGE_ALLIES = [
    // GROUND PROMENADE (y = 610) — 370px+ apart, zero clutter
    {
      ch: 2, id: 'brim', name: 'Forgemaster Brim', role: 'Ember Smith',
      building: 'Ember Forge & Anvil Hall', style: 'forge', tierY: 610, dx: 180,
      color: '#ff8a3d', robe: '#3d1c14', accent: '#ffd54a',
      homeRole: 'Spell Upgrade Anvil — opens Evolving Spellbook with a 10% Gold Forge Rebate.'
    },
    {
      ch: 7, id: 'kael', name: 'Frost-Trapper Kael', role: 'Boreal Hunter',
      building: 'Cozy Hearth & Campfire Lodge', style: 'lodge', tierY: 610, dx: 560,
      color: '#80deea', robe: '#1b3b4b', accent: '#ffab40',
      homeRole: 'Village Campfire — standing nearby heals to Full Hearts; [E] grants a free Frost Shield.'
    },
    {
      ch: 8, id: 'mirage', name: 'Mirage Merchant', role: 'Dune Trader',
      building: 'Mirage Grand Bazaar', style: 'bazaar', tierY: 610, dx: 940,
      color: '#ffca28', robe: '#5c2c16', accent: '#ff7043',
      homeRole: 'Rotating Bazaar — sells 3 discounted unlocked rare herbs + 1 featured Rare Dragon Egg (15% off).'
    },
    {
      ch: 13, id: 'apprentice', name: 'Clockwork Apprentice', role: 'Time Tinkerer',
      building: 'Clockwork DPS Training Yard', style: 'clockwork', tierY: 610, dx: 1320,
      color: '#ffb74d', robe: '#3b281c', accent: '#80deea',
      homeRole: 'Live DPS Training Dummy — hit the spring dummy to test evolved spells, poison melts & combos.'
    },
    {
      ch: 3, id: 'nera', name: 'Coral Diver Nera', role: 'Abyssal Diver',
      building: 'Starlit Tidal Basin', style: 'basin', tierY: 610, dx: 1850,
      color: '#5ce1e6', robe: '#14384a', accent: '#7cf7ff',
      homeRole: 'Tidal Refresh — restores Full Mana & grants 30s Featherfall Glide before heading out.'
    },
    {
      ch: 11, id: 'druid', name: 'Verdant Druid', role: 'Root Keeper',
      building: 'Emerald Sapling Greenhouse', style: 'greenhouse', tierY: 610, dx: 2230,
      color: '#81c784', robe: '#163826', accent: '#dcedc8',
      homeRole: 'Greenhouse Keeper — resets Living Tree cooldowns & gifts 1 unlocked herb every 90s.'
    },
    {
      ch: 14, id: 'caldera', name: 'Caldera Smith', role: 'Plasma Forger',
      building: 'Plasma Polishing Foundry', style: 'foundry', tierY: 610, dx: 2610,
      color: '#ff5252', robe: '#331116', accent: '#ffab40',
      homeRole: 'Plasma Temper — grants 45s Spell Power (+Fire Power buff) before your next boss fight.'
    },

    // MIDDLE TERRACE AVENUE (y = 415) — 440px apart
    {
      ch: 4, id: 'unit7', name: 'Automaton Unit-7', role: 'Starforge Golem',
      building: 'Starforge Strike Dock', style: 'dock', tierY: 415, dx: 340,
      color: '#f5b041', robe: '#473620', accent: '#7cf7ff',
      homeRole: 'Charge Bay — instantly resets Dragon Strike cooldown & refills Full Mana.'
    },
    {
      ch: 5, id: 'sleepwalker', name: 'The Sleepwalker', role: 'Dream Weaver',
      building: 'Moon-Hammock Balcony', style: 'balcony', tierY: 415, dx: 790,
      color: '#c77dff', robe: '#26174d', accent: '#ffe082',
      homeRole: 'Sky Dreamer — toggles Home Village sky mood (Starlit Night / Lavender Dusk / Golden Dawn) + heals.'
    },
    {
      ch: 6, id: 'cartographer', name: 'Void Cartographer', role: 'Star Mapper',
      building: 'Starlight Observatory Dome', style: 'observatory', tierY: 415, dx: 1240,
      color: '#b388ff', robe: '#1a1238', accent: '#ff80ab',
      homeRole: 'Realm Radar — shows which unlocked realms still have hidden Dragon Eggs or missing allies.'
    },
    {
      ch: 12, id: 'archivist', name: 'Astral Archivist', role: 'Lore Keeper',
      building: 'Starlight Codex Library', style: 'library', tierY: 415, dx: 1690,
      color: '#90caf9', robe: '#1b1d4a', accent: '#ffd54a',
      homeRole: 'Lore Stipend — pays +40G for each cleared chapter & tracks your Training Dummy Peak Burst.'
    },

    // UPPER SKY-PROMENADE (y = 230) — 460px apart
    {
      ch: 9, id: 'rodder', name: 'Lightning Rodder', role: 'Storm Mage',
      building: 'Storm-Vane Spire', style: 'spire', tierY: 230, dx: 520,
      color: '#fff176', robe: '#1d2747', accent: '#4fc3f7',
      homeRole: 'Gale Departure — grants 35s Speed Boost & Storm Jump before departing.'
    },
    {
      ch: 10, id: 'herald', name: 'Dawn Herald', role: 'Prism Guardian',
      building: 'Sun-Prism Bell Pavilion', style: 'bell', tierY: 230, dx: 980,
      color: '#ffd54f', robe: '#4a3219', accent: '#ffffff',
      homeRole: 'Dawn Chime — auto-harvests all ready Living Trees & gifts +20G Village Blessing (90s CD).'
    },
    {
      ch: 15, id: 'seraph', name: 'Zenith Seraph', role: 'Celestial Warden',
      building: 'Zenith Blessing Arch', style: 'arch', tierY: 230, dx: 1440,
      color: '#fff59d', robe: '#2b2452', accent: '#7cf7ff',
      homeRole: 'Zenith Grace — grants Full HP, Full Mana, Frost Shield & 1-Hit Ward before fast-travel.'
    }
  ];

  const SKY_MOODS = [
    { id: 'night', name: 'Starlit Night', top: null, mid: null, bot: null },
    { id: 'dusk',  name: 'Lavender Dusk', top: '#140b2e', mid: '#321952', bot: '#4a265c' },
    { id: 'dawn',  name: 'Golden Dawn',   top: '#18143d', mid: '#3f2759', bot: '#6e4552' }
  ];

  function loadState() {
    const def = {
      skyIdx: 0,
      bazaarSeed: 1,
      bazaarBought: {},
      claimedChapters: [],
      peakBurst: 0
    };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return def;
      return Object.assign(def, JSON.parse(raw));
    } catch (_) {
      return def;
    }
  }

  function saveState(s) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(s));
    } catch (_) {}
  }

  function getRescuedMap() {
    if (window.ChapterNPCs && window.ChapterNPCs.rescuedMap) {
      return window.ChapterNPCs.rescuedMap;
    }
    try {
      const raw = localStorage.getItem(RESCUE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  /* audit-fix-v1 */
  let rescueInfoCache = new Map();
  let rescueInfoCacheSize = -1;
  // Returns { rescued: bool, levelId, levelName, bossName } for a Ch.2-15 ally
  function findAllyRescueInfo(ally) {
    if (!ally) return { rescued: false, levelId: null, levelName: '', bossName: '' };
    const map = getRescuedMap();
    const mapSize = Object.keys(map).length;
    if (mapSize !== rescueInfoCacheSize) {
      rescueInfoCache.clear();
      rescueInfoCacheSize = mapSize;
    }
    if (rescueInfoCache.has(ally.id)) return rescueInfoCache.get(ally.id);
    const keys = Object.keys(map);
    for (let i = 0; i < keys.length; i++) {
      const lvlId = keys[i];
      const entry = map[lvlId];
      if (entry && (entry.id === ally.id || entry.ch === ally.ch)) {
        const lv = (typeof LEVELS !== 'undefined' && LEVELS[lvlId]) ? LEVELS[lvlId] : null;
        const resObj = {
          rescued: true,
          levelId: lvlId,
          levelName: (lv && lv.name) || lvlId,
          bossName: (lv && lv.miniBoss && lv.miniBoss.name) || 'Realm Guardian'
        };
        rescueInfoCache.set(ally.id, resObj);
        return resObj;
      }
    }
    // Not yet rescued — inspect chapter intro level boss for hint
    const introId = CHAPTER_INTRO_LEVEL[ally.ch];
    const introLv = (typeof LEVELS !== 'undefined' && introId && LEVELS[introId]) ? LEVELS[introId] : null;
    const missObj = {
      rescued: false,
      levelId: introId,
      levelName: (introLv && introLv.name) || ('Chapter ' + ally.ch),
      bossName: (introLv && introLv.miniBoss && introLv.miniBoss.name) || ('Chapter ' + ally.ch + ' Boss')
    };
    rescueInfoCache.set(ally.id, missObj);
    return missObj;
  }

  function countClearedChapters(g) {
    if (!g || !Array.isArray(g.clearedLevels) || typeof LEVELS === 'undefined') return 0;
    const chs = new Set();
    for (let i = 0; i < g.clearedLevels.length; i++) {
      const lv = LEVELS[g.clearedLevels[i]];
      if (lv && lv.chapter) chs.add(lv.chapter);
    }
    return chs.size;
  }

  function getClearedChapterList(g) {
    if (!g || !Array.isArray(g.clearedLevels) || typeof LEVELS === 'undefined') return [];
    const chs = new Set();
    for (let i = 0; i < g.clearedLevels.length; i++) {
      const lv = LEVELS[g.clearedLevels[i]];
      if (lv && lv.chapter) chs.add(lv.chapter);
    }
    return Array.from(chs).sort(function (a, b) { return a - b; });
  }

  function countRescuedTotal(g) {
    let count = (g && g.rescuedPip) ? 1 : 0;
    for (let i = 0; i < VILLAGE_ALLIES.length; i++) {
      if (findAllyRescueInfo(VILLAGE_ALLIES[i]).rescued) count++;
    }
    return count;
  }

  function burst(g, x, y, col, n) {
    if (!g || !g.spawnParticle) return;
    const count = g.graphicsLow ? Math.min(3, n || 4) : Math.min(6, n || 5);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      g.spawnParticle({
        x: x, y: y, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85 - 20,
        r: 2.3, color: col || '#ffd54a', life: 0.45
      });
    }
  }

  // -----------------------------------------------------------------------
  // RUNTIME STATE
  // -----------------------------------------------------------------------
  const persist = loadState();
  let liveGame = null;
  let annexBaseX = 2900;
  let lifts = [];
  let flock = [];
  let flockKey = '';
  let kaelHealCd = 0;
  let druidCd = 0;
  let heraldCd = 0;
  let hudBadgeKey = '';
  let skyGradCache = { key: '', grad: null };

  // Live DPS Training Dummy state (placed in Clockwork Apprentice's Courtyard)
  const dummy = {
    x: 0,
    y: 582,
    hp: 99999,
    maxHp: 99999,
    hitFlash: 0,
    wobble: 0,
    wobbleVel: 0,
    lastHit: 0,
    hits: [],       // { t, dmg }
    liveDps: 0,
    idleTimer: 0,
    freezeTimer: 0,
    slowTimer: 0,
    stunTimer: 0,
    poisonTimer: 0,
    _pxTimer: 0,
    _pxStacks: 0,
    _pxTick: 0,
    _pxFxCd: 0,
    _pxSpec: null
  };

  // -----------------------------------------------------------------------
  // 1. LEVEL 1 SPACIOUS EXPANSION (HORIZONTAL + 3 AIRY VERTICAL TIERS)
  // -----------------------------------------------------------------------
  function expandLevel1(lv) {
    if (!lv || lv.id !== 'level1' || lv._lvAnnexBuilt) return;
    lv._lvAnnexBuilt = true;

    const origW = lv.width || 2700;
    annexBaseX = origW + 240;
    lv.width = annexBaseX + 2920;

    // Seamless ground promenade from original east edge across the full Sanctuary Annex
    lv.platforms.push(
      { x: origW - 90, y: 610, w: 3060, h: 190, style: 'vine' },
      // Middle Terrace Avenue (y = 415, wide airy boulevard for 4 buildings)
      { x: annexBaseX + 170, y: 415, w: 1740, h: 26, style: 'vine' },
      // Upper Sky-Promenade (y = 230, elevated deck for 3 grand sanctuaries)
      { x: annexBaseX + 350, y: 230, w: 1290, h: 24, style: 'vine' }
    );

    // Gentle vertical updraft lifts connecting Ground <-> Mid <-> Upper smoothly
    lifts = [
      { x: annexBaseX + 125, yBot: 610, yTop: 415, w: 54 },
      { x: annexBaseX + 1945, yBot: 610, yTop: 415, w: 54 },
      { x: annexBaseX + 305, yBot: 415, yTop: 230, w: 54 },
      { x: annexBaseX + 1665, yBot: 415, yTop: 230, w: 54 }
    ];

    // Position the Training Dummy in the wide courtyard beside Clockwork Apprentice
    dummy.x = annexBaseX + 1505;
    dummy.y = 582;
  }

  function getAllyWorldPos(ally) {
    return { x: annexBaseX + ally.dx, y: ally.tierY };
  }

  // -----------------------------------------------------------------------
  // 2. FREE-ROAMING DRAGON FLOCK (Up to 4 Non-Active Hatched Dragons in L1)
  // -----------------------------------------------------------------------
  function syncDragonFlock(g) {
    if (!g || !g.level || g.level.id !== 'level1' || !Array.isArray(g.dragons)) {
      flock = [];
      flockKey = '';
      return;
    }
    const candidates = g.dragons.filter(function (d) {
      return d && d.id !== g.activeDragonId && !d.mission && typeof DRAGON_TYPES !== 'undefined' && DRAGON_TYPES[d.type];
    }).slice(0, 4);

    const key = candidates.map(function (d) { return d.id + ':' + d.stage; }).join('|');
    if (key === flockKey) return;
    flockKey = key;

    const perches = [
      { x: 320, y: 505 },
      { x: 760, y: 495 },
      { x: annexBaseX + 410, y: 515 },
      { x: annexBaseX + 1090, y: 515 }
    ];

    flock = candidates.map(function (d, idx) {
      const home = perches[idx % perches.length];
      return {
        dragon: d,
        homeX: home.x,
        homeY: home.y,
        x: home.x,
        y: home.y - 30,
        dir: idx % 2 === 0 ? 1 : -1,
        state: idx % 3 === 0 ? 'swoop' : (idx % 3 === 1 ? 'perch' : 'nap'),
        stateTimer: 4 + idx * 2.2,
        hopTimer: 0,
        heartTimer: 0,
        giftCd: 0,
        phase: idx * 1.7
      };
    });
  }

  function petFlockDragon(g, f) {
    if (!g || !f || !f.dragon) return;
    f.hopTimer = 0.65;
    f.heartTimer = 1.4;
    if (f.state === 'nap') { f.state = 'perch'; f.stateTimer = 5; }

    if (g.audio) {
      if (typeof g.audio.playChimeNote === 'function') g.audio.playChimeNote(659.25);
      else if (typeof g.audio.playPickup === 'function') g.audio.playPickup(false);
    }

    const dtInfo = DRAGON_TYPES[f.dragon.type] || { name: 'Dragon', color: '#ffd54a' };
    burst(g, f.x, f.y - 12, dtInfo.color, 5);

    if (f.giftCd <= 0) {
      f.giftCd = 60;
      const evolved = typeof g.grantDragonXp === 'function' ? g.grantDragonXp(f.dragon, 5) : false;
      const roll = Math.floor(Math.random() * 3);
      let msg = dtInfo.name + ' is happy! +5 XP';
      if (roll === 0) {
        g.gold = (g.gold || 0) + 10;
        msg = dtInfo.name + ' gifted +10G & +5 XP!';
      } else if (roll === 1 && g.player) {
        g.player.mana = Math.min(g.player.maxMana, g.player.mana + 20);
        msg = dtInfo.name + ' shared +20 Mana & +5 XP!';
      } else if (typeof INGREDIENTS !== 'undefined') {
        const pool = ['glowmoss', 'moonDew', 'fireBlossom', 'frostPetal'];
        const hid = pool[Math.floor(Math.random() * pool.length)];
        if (g.ingredients) g.ingredients[hid] = (g.ingredients[hid] || 0) + 1;
        msg = dtInfo.name + ' found +1 ' + (INGREDIENTS[hid] ? INGREDIENTS[hid].name : hid) + '!';
      }
      if (evolved) msg = dtInfo.name + ' EVOLVED from your care!';
      if (g.addFloatingText) g.addFloatingText(f.x, f.y - 36, msg, dtInfo.color);
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      if (typeof g.saveProgress === 'function') g.saveProgress();
    } else {
      if (g.addFloatingText) g.addFloatingText(f.x, f.y - 34, '♥ ' + dtInfo.name + ' chirps happily!', dtInfo.color);
    }
  }

  // -----------------------------------------------------------------------
  // 3. LIVE DPS TRAINING DUMMY (Tests Evolved Spells, Poison & Combos!)
  // -----------------------------------------------------------------------
  function recordDummyHit(g, dmg, color, label) {
    const now = g.time || 0;
    const dealt = Math.max(1, Math.round(dmg));
    dummy.lastHit = dealt;
    dummy.idleTimer = 0;
    dummy.hitFlash = 0.14;
    dummy.wobbleVel = (g.player && g.player.x < dummy.x ? 1 : -1) * 9.5;
    dummy.hits.push({ t: now, dmg: dealt });

    // Calculate 3-second rolling DPS & track Peak Burst
    let sum3 = 0;
    for (let i = dummy.hits.length - 1; i >= 0; i--) {
      if (now - dummy.hits[i].t > 3.0) {
        dummy.hits.splice(i, 1);
      } else {
        sum3 += dummy.hits[i].dmg;
      }
    }
    dummy.liveDps = Math.round(sum3 / 3.0);
    if (sum3 > persist.peakBurst) {
      persist.peakBurst = Math.round(sum3);
      saveState(persist);
    }

    if (g.addFloatingText) {
      const txt = label ? (label + ' -' + dealt) : ('-' + dealt);
      g.addFloatingText(dummy.x + (Math.random() - 0.5) * 26, dummy.y - 46, txt, color || '#ffd54a');
    }
  }

  function updateTrainingDummy(g, dt) {
    const appInfo = findAllyRescueInfo(VILLAGE_ALLIES.find(function (a) { return a.id === 'apprentice'; }));
    if (!appInfo.rescued) return;

    const now = g.time || 0;
    if (dummy.hitFlash > 0) dummy.hitFlash = Math.max(0, dummy.hitFlash - dt);
    if (dummy.freezeTimer > 0) dummy.freezeTimer = Math.max(0, dummy.freezeTimer - dt);
    if (dummy.slowTimer > 0) dummy.slowTimer = Math.max(0, dummy.slowTimer - dt);
    if (dummy.stunTimer > 0) dummy.stunTimer = Math.max(0, dummy.stunTimer - dt);

    // Spring-damped wobble physics
    dummy.wobble += dummy.wobbleVel * dt;
    dummy.wobbleVel += (-dummy.wobble * 68 - dummy.wobbleVel * 7.5) * dt;

    // Expire old DPS samples
    dummy.idleTimer += dt;
    let sum3 = 0;
    for (let i = dummy.hits.length - 1; i >= 0; i--) {
      if (now - dummy.hits[i].t > 3.0) dummy.hits.splice(i, 1);
      else sum3 += dummy.hits[i].dmg;
    }
    dummy.liveDps = Math.round(sum3 / 3.0);
    if (dummy.idleTimer > 4.5 && dummy.hits.length === 0) {
      dummy.lastHit = 0;
      dummy._pxStacks = 0;
      dummy._pxTimer = 0;
    }

    // Check player spell hits on dummy
    if (Array.isArray(g.spells)) {
      for (let i = g.spells.length - 1; i >= 0; i--) {
        const sp = g.spells[i];
        if (sp._lvHitDummy) continue;
        if (Math.hypot(sp.x - dummy.x, sp.y - (dummy.y - 16)) < 34) {
          sp._lvHitDummy = true;
          let bonusLabel = '';
          let totalDmg = sp.dmg || 2;
          let col = sp.color || '#7cf7ff';

          // Elemental Reactions on the Training Dummy!
          if (sp.id === 'fireBurst' && dummy.freezeTimer > 0) {
            dummy.freezeTimer = 0;
            totalDmg += 18;
            bonusLabel = 'THERMAL SHATTER!';
            col = '#a8f9ff';
          } else if (sp.id === 'fireBurst' && dummy._pxTimer > 0) {
            totalDmg += 12 + (dummy._pxStacks || 1) * 4;
            bonusLabel = 'WILDFIRE POP!';
            col = '#b8ff6b';
          } else if (sp.id === 'vineGrab' && dummy.slowTimer > 0) {
            dummy.stunTimer = 2.4;
            if (g.player) g.player.mana = Math.min(g.player.maxMana, g.player.mana + 18);
            bonusLabel = 'ROOT-BIND +18M!';
            col = '#4dff88';
          } else if (sp.id === 'lightBolt' && dummy.stunTimer > 0) {
            totalDmg += 14;
            bonusLabel = 'OVERCHARGE!';
            col = '#ffd54a';
          }

          if (sp._sbVineSlow) dummy.slowTimer = Math.max(dummy.slowTimer, 2.5);
          recordDummyHit(g, totalDmg, col, bonusLabel);
          burst(g, dummy.x, dummy.y - 18, col, 4);
          if (!sp.pierce) g.spells.splice(i, 1);
        }
      }
    }

    // Check dragon projectile hits (including Poison Dragons!)
    if (g.ch2 && Array.isArray(g.ch2.dragonProjectiles)) {
      const activeDr = g.getActiveDragon ? g.getActiveDragon() : null;
      for (let i = g.ch2.dragonProjectiles.length - 1; i >= 0; i--) {
        const dp = g.ch2.dragonProjectiles[i];
        if (dp._lvHitDummy) continue;
        if (Math.hypot(dp.x - dummy.x, dp.y - (dummy.y - 16)) < 38) {
          dp._lvHitDummy = true;
          recordDummyHit(g, dp.dmg || 5, dp.color || '#ffd54a', '');
          if (dp.slow) dummy.slowTimer = Math.max(dummy.slowTimer, 3.5);
          if (dp.stun) dummy.stunTimer = Math.max(dummy.stunTimer, 2.5);
          if (dp.type === 'boreal' || dp.type === 'abszero' || dp.type === 'frostblight' || dp.type === 'chrono') {
            dummy.freezeTimer = Math.max(dummy.freezeTimer, 3.0);
          }
          if (dp.poison) {
            dummy._pxTimer = 6.5;
            dummy._pxStacks = Math.min(10, (dummy._pxStacks || 0) + (dp.isStrike ? 3 : 1));
            dummy._pxSpec = { color: dp.color || '#4dff77', fume: '#7dff96', bubble: '#b8ff6b' };
          }
          burst(g, dummy.x, dummy.y - 18, dp.color || '#ffd54a', 4);
          if (!dp.pierce) g.ch2.dragonProjectiles.splice(i, 1);
        }
      }
    }

    // Visible Poison Bubbles & Fumes ticking on the Training Dummy
    if (dummy._pxTimer > 0) {
      dummy._pxTimer = Math.max(0, dummy._pxTimer - dt);
      dummy._pxFxCd -= dt;
      if (dummy._pxFxCd <= 0 && window.PoisonSystem) {
        dummy._pxFxCd = g.graphicsLow ? 0.30 : 0.14;
        window.PoisonSystem.spawnBubble(g, dummy.x, dummy.y - 14, 34, dummy._pxSpec);
        window.PoisonSystem.spawnFume(g, dummy.x, dummy.y - 18, 34, dummy._pxSpec);
      }
      dummy._pxTick -= dt;
      if (dummy._pxTick <= 0) {
        dummy._pxTick = 0.40;
        const tickDmg = 6 * (dummy._pxStacks || 1);
        recordDummyHit(g, tickDmg, '#9eff63', '☠');
      }
      if (dummy._pxTimer <= 0) dummy._pxStacks = 0;
    }
  }

  // -----------------------------------------------------------------------
  // 4. MODALS: "NPCS RESCUED" ROSTER, MIRAGE BAZAAR, CARTOGRAPHER & ARCHIVIST
  // -----------------------------------------------------------------------
  let modalEl = null;
  let modalTitleEl = null;
  let modalSubEl = null;
  let modalBodyEl = null;
  let modalMode = null; // 'roster' | 'bazaar' | 'radar' | 'milestones'

  function ensureStyles() {
    if (document.getElementById('living-village-style')) return;
    const st = document.createElement('style');
    st.id = 'living-village-style';
    st.textContent = [
      '#btn-rescued-npcs { white-space: nowrap; }',
      'body.is-touch #btn-rescued-npcs { padding: 4px 7px; font-size: 10px; }',
      '#lv-modal-overlay {',
      '  position: absolute; inset: 0; z-index: 55; display: none;',
      '  align-items: center; justify-content: center; padding: 12px;',
      '  background: rgba(6, 4, 18, 0.80);',
      '  font-family: var(--font-ui, "Trebuchet MS", sans-serif);',
      '}',
      '#lv-modal-overlay.active { display: flex; }',
      '.lv-modal {',
      '  width: min(94vw, 620px); max-height: min(86vh, 520px);',
      '  display: flex; flex-direction: column; overflow: hidden;',
      '  background: #100c29; border: 1.8px solid #ffd54a; border-radius: 14px; color: #f4f9ff;',
      '}',
      '.lv-head {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 8px;',
      '  padding: 10px 14px; background: #1c1442; border-bottom: 1px solid rgba(255, 213, 74, 0.25);',
      '}',
      '.lv-title { font-size: 15px; font-weight: 800; color: #fff6cc; }',
      '.lv-sub { font-size: 10.5px; color: #b9d9f2; margin-top: 2px; }',
      '.lv-body { padding: 10px 14px 14px; overflow-y: auto; -webkit-overflow-scrolling: touch; }',
      '.lv-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 9px; }',
      '.lv-card {',
      '  background: #181238; border: 1.4px solid rgba(124, 247, 255, 0.34);',
      '  border-radius: 11px; padding: 9px 10px; display: flex; flex-direction: column; gap: 5px;',
      '}',
      '.lv-card.saved { border-color: #7dff9b; }',
      '.lv-card.missing { opacity: 0.72; border-color: rgba(150, 140, 190, 0.28); }',
      '.lv-card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }',
      '.lv-name { font-size: 12.5px; font-weight: 800; }',
      '.lv-pill { font-size: 9.5px; font-weight: 800; padding: 2px 7px; border-radius: 999px; white-space: nowrap; }',
      '.lv-pill.ok { background: rgba(60, 165, 92, 0.28); color: #9effb3; }',
      '.lv-pill.no { background: rgba(140, 120, 180, 0.22); color: #c9c2e8; }',
      '.lv-meta { font-size: 10.5px; color: #cfe6f8; line-height: 1.35; }',
      '.lv-meta b { color: #ffd54a; }',
      '.lv-role { font-size: 10.8px; color: #b8f2ff; line-height: 1.32; background: rgba(10, 8, 28, 0.65); padding: 5px 7px; border-radius: 7px; }',
      '.lv-act-btn {',
      '  margin-top: auto; padding: 6px 10px; min-height: 30px; border-radius: 8px;',
      '  border: 1.3px solid #ffd54a; background: #2c2052; color: #fff6cc;',
      '  font-size: 11px; font-weight: 800; cursor: pointer; touch-action: manipulation;',
      '}',
      '.lv-act-btn.green { border-color: #7dff9b; background: #18422b; color: #eaffdc; }',
      '.lv-act-btn:disabled { opacity: 0.42; cursor: default; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    ensureStyles();
    const host = document.getElementById('game-container') || document.body;
    modalEl = document.createElement('div');
    modalEl.id = 'lv-modal-overlay';
    modalEl.setAttribute('role', 'dialog');
    modalEl.innerHTML = [
      '<div class="lv-modal">',
      '  <div class="lv-head">',
      '    <div>',
      '      <div class="lv-title" id="lv-modal-title">NPCs Rescued</div>',
      '      <div class="lv-sub" id="lv-modal-sub"></div>',
      '    </div>',
      '    <button type="button" class="neon-btn small magenta" id="btn-lv-close">Close</button>',
      '  </div>',
      '  <div class="lv-body" id="lv-modal-body"></div>',
      '</div>'
    ].join('');
    host.appendChild(modalEl);

    modalTitleEl = modalEl.querySelector('#lv-modal-title');
    modalSubEl = modalEl.querySelector('#lv-modal-sub');
    modalBodyEl = modalEl.querySelector('#lv-modal-body');

    modalEl.querySelector('#btn-lv-close').addEventListener('click', closeLvModal);
    modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeLvModal(); });
    return modalEl;
  }

  function closeLvModal() {
    if (!modalEl || !modalEl.classList.contains('active')) return;
    modalEl.classList.remove('active');
    modalMode = null;
    if (liveGame && liveGame.mode === 'village_modal') {
      liveGame.mode = 'playing';
    }
  }

  function visitAllyInVillage(g, targetX, targetY) {
    closeLvModal();
    if (!g) return;
    if (g.level && g.level.id !== 'level1') {
      g.travelToLevel('level1');
    }
    if (g.level && g.level.id === 'level1') {
      expandLevel1(g.level);
      g.player.x = targetX;
      g.player.y = targetY - 12;
      g.player.vx = 0;
      g.player.vy = 0;
      g.camera.x = Math.max(0, Math.min(g.level.width - g.viewW, targetX - g.viewW * 0.5));
      g.mode = 'playing';
      if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
    }
  }

  function openRescuedRoster(g) {
    liveGame = g || liveGame;
    if (!liveGame) return;
    if (liveGame.mode !== 'playing' && liveGame.mode !== 'village_modal') return;
    ensureModal();
    modalMode = 'roster';
    liveGame.mode = 'village_modal';

    const rescuedCount = countRescuedTotal(liveGame);
    const totalCount = VILLAGE_ALLIES.length + 1;
    modalTitleEl.textContent = '✦ NPCs Rescued (' + rescuedCount + ' / ' + totalCount + ')';
    modalSubEl.textContent = 'Rescued allies move into their own buildings in Level 1 Starlight Sanctuary!';

    let html = '<div class="lv-grid">';

    // Chapter 1 Pip Card
    const pipSaved = !!liveGame.rescuedPip;
    html += '<div class="lv-card ' + (pipSaved ? 'saved' : 'missing') + '">';
    html += '<div class="lv-card-top"><span class="lv-name" style="color:#ffd54a;">Pip the Forager</span><span class="lv-pill ' + (pipSaved ? 'ok' : 'no') + '">' + (pipSaved ? 'Rescued • Ch. 1' : 'Missing • Ch. 1') + '</span></div>';
    html += '<div class="lv-meta"><b>Chapter:</b> Chapter 1 &nbsp;•&nbsp; <b>Level:</b> Level 1: Whispering Woods<br><b>Threat:</b> Cursed Wisps (East Vine Ledge)<br><b>Home Building:</b> Rootbound Village Plaza</div>';
    html += '<div class="lv-role"><b>Home Role:</b> Village Forager — rewards an Ice Dragon Egg via Elder Oakhart & celebrates with you.</div>';
    if (pipSaved) {
      html += '<button type="button" class="lv-act-btn green" data-lv-visit="440:610">Visit in Village</button>';
    } else {
      html += '<button type="button" class="lv-act-btn" data-lv-travel="level1">Search Level 1 Woods</button>';
    }
    html += '</div>';

    // Chapters 2-15 Allies
    for (let i = 0; i < VILLAGE_ALLIES.length; i++) {
      const a = VILLAGE_ALLIES[i];
      const info = findAllyRescueInfo(a);
      const pos = getAllyWorldPos(a);
      const unlockedCh = liveGame.unlockedLevels && info.levelId && liveGame.unlockedLevels.includes(info.levelId);

      html += '<div class="lv-card ' + (info.rescued ? 'saved' : 'missing') + '">';
      html += '<div class="lv-card-top"><span class="lv-name" style="color:' + a.color + ';">' + a.name + '</span><span class="lv-pill ' + (info.rescued ? 'ok' : 'no') + '">' + (info.rescued ? 'Rescued • Ch. ' + a.ch : 'Missing • Ch. ' + a.ch) + '</span></div>';
      html += '<div class="lv-meta"><b>Chapter:</b> Chapter ' + a.ch + ' &nbsp;•&nbsp; <b>Level:</b> ' + info.levelName + '<br><b>Boss Arena:</b> ' + info.bossName + '<br><b>Home Building:</b> ' + a.building + (info.rescued ? ' (Open)' : ' (Vacant)') + '</div>';
      html += '<div class="lv-role"><b>Home Role:</b> ' + a.homeRole + '</div>';
      if (info.rescued) {
        html += '<button type="button" class="lv-act-btn green" data-lv-visit="' + pos.x + ':' + pos.y + '">Visit ' + a.building + '</button>';
      } else if (unlockedCh) {
        html += '<button type="button" class="lv-act-btn" data-lv-travel="' + info.levelId + '">Go Rescue in Ch. ' + a.ch + '</button>';
      } else {
        html += '<button type="button" class="lv-act-btn" disabled>Unlock Chapter ' + a.ch + ' First</button>';
      }
      html += '</div>';
    }

    html += '</div>';
    modalBodyEl.innerHTML = html;
    modalBodyEl.scrollTop = 0;

    modalBodyEl.querySelectorAll('[data-lv-visit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const parts = btn.getAttribute('data-lv-visit').split(':');
        visitAllyInVillage(liveGame, parseInt(parts[0], 10), parseInt(parts[1], 10));
      });
    });
    modalBodyEl.querySelectorAll('[data-lv-travel]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const lid = btn.getAttribute('data-lv-travel');
        closeLvModal();
        if (liveGame && typeof liveGame.travelToLevel === 'function') liveGame.travelToLevel(lid);
      });
    });

    modalEl.classList.add('active');
  }

  // Mirage Merchant Rotating Rare-Herb & Egg Bazaar
  function getBazaarStock(g) {
    const seed = persist.bazaarSeed + ((g && g.clearedLevels) ? g.clearedLevels.length : 0);
    const ingKeys = typeof INGREDIENTS !== 'undefined' ? Object.keys(INGREDIENTS) : [];
    const herbs = [];
    for (let i = 0; i < Math.min(3, ingKeys.length); i++) {
      const idx = (seed * 7 + i * 11) % ingKeys.length;
      const id = ingKeys[idx];
      const ing = INGREDIENTS[id];
      if (ing && !herbs.some(function (h) { return h.id === id; })) {
        herbs.push({ id: id, name: ing.name, color: ing.color, cost: Math.max(4, Math.round((ing.cost || 12) * 0.85)) });
      }
    }
    const drgKeys = typeof DRAGON_TYPES !== 'undefined' ? Object.keys(DRAGON_TYPES).filter(function (k) { return (DRAGON_TYPES[k].eggGold || 0) > 0; }) : [];
    let egg = null;
    if (drgKeys.length) {
      const ek = drgKeys[(seed * 5) % drgKeys.length];
      const dt = DRAGON_TYPES[ek];
      egg = {
        id: ek, name: dt.name + ' (' + dt.title + ')', color: dt.color,
        gold: Math.max(10, Math.round((dt.eggGold || 30) * 0.85)),
        diamonds: dt.eggDiamonds || 0
      };
    }
    return { seed: seed, herbs: herbs, egg: egg };
  }

  function openMirageBazaar(g) {
    liveGame = g;
    ensureModal();
    modalMode = 'bazaar';
    g.mode = 'village_modal';
    const stock = getBazaarStock(g);

    modalTitleEl.textContent = '✦ Mirage Grand Bazaar';
    modalSubEl.textContent = 'Gold: ' + (g.gold || 0) + ' • Diamonds: ' + (g.diamonds || 0) + ' • 15% Village Discount!';

    let html = '<div class="lv-grid">';
    for (let i = 0; i < stock.herbs.length; i++) {
      const h = stock.herbs[i];
      const icon = (window.HerbVisuals && window.HerbVisuals.createHerbSVG) ? window.HerbVisuals.createHerbSVG(h.id, 24) : '';
      const canBuy = (g.gold || 0) >= h.cost;
      html += '<div class="lv-card saved">';
      html += '<div class="lv-card-top"><span class="lv-name" style="color:' + h.color + ';">' + icon + ' ' + h.name + '</span><span class="lv-pill ok">' + h.cost + 'G</span></div>';
      html += '<div class="lv-meta">Owned: x' + ((g.ingredients && g.ingredients[h.id]) || 0) + ' • Discounted desert caravan stock.</div>';
      html += '<button type="button" class="lv-act-btn green" data-bz-herb="' + h.id + ':' + h.cost + '" ' + (canBuy ? '' : 'disabled') + '>Buy x1 (' + h.cost + 'G)</button>';
      html += '</div>';
    }
    if (stock.egg) {
      const eg = stock.egg;
      const canEgg = (g.gold || 0) >= eg.gold && (g.diamonds || 0) >= eg.diamonds;
      const priceStr = eg.gold + 'G' + (eg.diamonds ? (' + ' + eg.diamonds + 'D') : '');
      html += '<div class="lv-card saved" style="border-color:#ffd54a;">';
      html += '<div class="lv-card-top"><span class="lv-name" style="color:' + eg.color + ';">Featured Egg: ' + eg.name + '</span><span class="lv-pill ok">15% OFF</span></div>';
      html += '<div class="lv-meta"><b>Price:</b> ' + priceStr + ' • Rare traveling bazaar egg!</div>';
      html += '<button type="button" class="lv-act-btn" data-bz-egg="' + eg.id + ':' + eg.gold + ':' + eg.diamonds + '" ' + (canEgg ? '' : 'disabled') + '>Adopt Egg (' + priceStr + ')</button>';
      html += '</div>';
    }
    html += '</div>';
    html += '<div style="margin-top:10px;text-align:right;"><button type="button" class="lv-act-btn" id="btn-bz-restock" ' + ((g.gold || 0) >= 15 ? '' : 'disabled') + '>Rotate Caravan Stock (15G)</button></div>';

    modalBodyEl.innerHTML = html;

    modalBodyEl.querySelectorAll('[data-bz-herb]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const parts = btn.getAttribute('data-bz-herb').split(':');
        const id = parts[0];
        const cost = parseInt(parts[1], 10);
        if ((g.gold || 0) < cost) return;
        g.gold -= cost;
        if (g.ingredients) g.ingredients[id] = (g.ingredients[id] || 0) + 1;
        if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        if (typeof g.saveProgress === 'function') g.saveProgress();
        openMirageBazaar(g);
      });
    });

    modalBodyEl.querySelectorAll('[data-bz-egg]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const parts = btn.getAttribute('data-bz-egg').split(':');
        const id = parts[0];
        const cg = parseInt(parts[1], 10);
        const cd = parseInt(parts[2], 10);
        if ((g.gold || 0) < cg || (g.diamonds || 0) < cd) return;
        g.gold -= cg;
        g.diamonds -= cd;
        if (Array.isArray(g.eggs)) g.eggs.push({ id: 'egg_bz_' + Date.now(), type: id });
        if (g.audio && g.audio.playHatchFanfare) g.audio.playHatchFanfare();
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        if (typeof g.saveProgress === 'function') g.saveProgress();
        openMirageBazaar(g);
      });
    });

    const restockBtn = modalBodyEl.querySelector('#btn-bz-restock');
    if (restockBtn) {
      restockBtn.addEventListener('click', function () {
        if ((g.gold || 0) < 15) return;
        g.gold -= 15;
        persist.bazaarSeed++;
        saveState(persist);
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        openMirageBazaar(g);
      });
    }
    modalEl.classList.add('active');
  }

  // Void Cartographer Missing Eggs & Allies Radar
  function openCartographerRadar(g) {
    liveGame = g;
    ensureModal();
    modalMode = 'radar';
    g.mode = 'village_modal';

    modalTitleEl.textContent = '✦ Void Cartographer — Realm Radar';
    modalSubEl.textContent = 'Unlocked realms with uncollected Dragon Eggs or missing allies.';

    const items = [];
    if (typeof LEVEL_ORDER !== 'undefined' && typeof LEVELS !== 'undefined') {
      for (let i = 0; i < LEVEL_ORDER.length; i++) {
        const lid = LEVEL_ORDER[i];
        if (!g.unlockedLevels || !g.unlockedLevels.includes(lid)) continue;
        const lv = LEVELS[lid];
        if (!lv) continue;
        const lvState = g.getLevelState ? g.getLevelState(lid) : { collectedIds: [] };
        const missingEggs = [];
        (lv.collectibles || []).forEach(function (c, idx) {
          if (c.kind === 'egg' && (!lvState.collectedIds || !lvState.collectedIds.includes(idx))) {
            const dt = typeof DRAGON_TYPES !== 'undefined' && DRAGON_TYPES[c.dragonType];
            missingEggs.push(dt ? dt.name : c.dragonType);
          }
        });
        if (missingEggs.length) {
          items.push({ lid: lid, name: lv.name, detail: 'Uncollected Egg: ' + missingEggs.join(', ') });
        }
      }
    }

    let html = items.length ? '<div class="lv-grid">' : '<div class="lv-card saved"><div class="lv-meta">Every Dragon Egg across all unlocked realms has been gathered!</div></div>';
    for (let i = 0; i < items.length; i++) {
      html += '<div class="lv-card"><div class="lv-card-top"><span class="lv-name" style="color:#b388ff;">' + items[i].name + '</span></div>'
        + '<div class="lv-meta">' + items[i].detail + '</div>'
        + '<button type="button" class="lv-act-btn" data-lv-travel="' + items[i].lid + '">Fast Travel</button></div>';
    }
    if (items.length) html += '</div>';

    modalBodyEl.innerHTML = html;
    modalBodyEl.querySelectorAll('[data-lv-travel]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const lid = btn.getAttribute('data-lv-travel');
        closeLvModal();
        g.travelToLevel(lid);
      });
    });
    modalEl.classList.add('active');
  }

  // Astral Archivist Milestones & Chapter Stipend Modal
  function openArchivistModal(g) {
    liveGame = g;
    ensureModal();
    modalMode = 'milestones';
    g.mode = 'village_modal';

    const clearedChs = getClearedChapterList(g);
    const unclaimed = clearedChs.filter(function (ch) { return !persist.claimedChapters.includes(ch); });
    const stipendGold = unclaimed.length * 40;

    modalTitleEl.textContent = '✦ Astral Archivist — Journey Codex';
    modalSubEl.textContent = 'Claim +40G Research Stipends for every chapter you clear!';

    modalBodyEl.innerHTML = [
      '<div class="lv-grid">',
      '  <div class="lv-card saved"><div class="lv-name" style="color:#90caf9;">World Progress</div><div class="lv-meta"><b>Chapters Cleared:</b> ' + clearedChs.length + ' / 16<br><b>Realms Cleared:</b> ' + (g.clearedLevels ? g.clearedLevels.length : 0) + '<br><b>Allies Rescued:</b> ' + countRescuedTotal(g) + ' / 15</div></div>',
      '  <div class="lv-card saved"><div class="lv-name" style="color:#ffd54a;">Combat Records</div><div class="lv-meta"><b>Dragons Hatched:</b> ' + (g.dragons ? g.dragons.length : 0) + '<br><b>Dummy Peak 3s Burst:</b> ' + persist.peakBurst + ' dmg<br><b>Village Sky Mood:</b> ' + SKY_MOODS[persist.skyIdx % SKY_MOODS.length].name + '</div></div>',
      '</div>',
      '<div style="margin-top:12px;">',
      '  <button type="button" class="lv-act-btn green" id="btn-claim-stipend" style="width:100%;" ' + (stipendGold > 0 ? '' : 'disabled') + '>'
        + (stipendGold > 0 ? ('Claim Chapter Stipend (+' + stipendGold + ' Gold for ' + unclaimed.length + ' Chapters)') : 'All Cleared Chapter Stipends Claimed') + '</button>',
      '</div>'
    ].join('');

    const claimBtn = modalBodyEl.querySelector('#btn-claim-stipend');
    if (claimBtn && stipendGold > 0) {
      claimBtn.addEventListener('click', function () {
        g.gold = (g.gold || 0) + stipendGold;
        unclaimed.forEach(function (ch) { persist.claimedChapters.push(ch); });
        saveState(persist);
        if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        if (typeof g.saveProgress === 'function') g.saveProgress();
        openArchivistModal(g);
      });
    }
    modalEl.classList.add('active');
  }

  // -----------------------------------------------------------------------
  // 5. INJECT "NPCS RESCUED" HUD BUTTON
  // -----------------------------------------------------------------------
  function ensureHudButton(g) {
    ensureStyles();
    let btn = document.getElementById('btn-rescued-npcs');
    if (!btn) {
      const pauseBtn = document.getElementById('btn-pause');
      if (!pauseBtn || !pauseBtn.parentNode) return;
      btn = document.createElement('button');
      btn.id = 'btn-rescued-npcs';
      btn.className = 'neon-btn small';
      btn.title = 'View NPCs Rescued & Home Village Roles (N)';
      pauseBtn.parentNode.insertBefore(btn, pauseBtn);
      btn.addEventListener('click', function () {
        if (!liveGame) return;
        if (liveGame.mode === 'village_modal' && modalMode === 'roster') closeLvModal();
        else openRescuedRoster(liveGame);
      });
    }
    /* int-hardening-v1 */
    const cnt = countRescuedTotal(g);
    const compact = (document.body && document.body.classList.contains('is-touch')) || window.innerWidth < 860;
    const key = cnt + (compact ? ':C' : ':W');
    if (hudBadgeKey !== key) {
      hudBadgeKey = key;
      btn.textContent = (compact ? 'Allies (' : 'NPCs Rescued (') + cnt + '/15)';
    }
  }

  // -----------------------------------------------------------------------
  // 6. INTERACTION HANDLER FOR SANCTUARY GATE, 14 BUILDINGS & DRAGON FLOCK
  // -----------------------------------------------------------------------
  function isNearVillageInteractive(g) {
    if (!g || !g.level || g.level.id !== 'level1' || !g.player || g.mode !== 'playing') return false;
    const p = g.player;
    // Sanctuary Gate Arch near spawn (x: 56) & Annex return gate
    if (Math.hypot(p.x - 56, p.y - 610) < 62) return true;
    if (Math.hypot(p.x - (annexBaseX - 60), p.y - 610) < 62) return true;
    // All 14 Sanctuary buildings
    for (let i = 0; i < VILLAGE_ALLIES.length; i++) {
      const pos = getAllyWorldPos(VILLAGE_ALLIES[i]);
      if (Math.hypot(p.x - pos.x, p.y - pos.y) < 70) return true;
    }
    // Roaming dragon flock
    for (let i = 0; i < flock.length; i++) {
      if (Math.hypot(p.x - flock[i].x, (p.y - 24) - flock[i].y) < 60) return true;
    }
    return false;
  }

  function tryVillageInteract(g) {
    if (!g || !g.level || g.level.id !== 'level1' || !g.player || g.mode !== 'playing') return false;
    const p = g.player;

    // 1. Home Village <-> Starlight Sanctuary Gate Archways
    if (Math.hypot(p.x - 56, p.y - 610) < 62) {
      p.x = annexBaseX - 35;
      p.y = 590;
      p.vx = 0; p.vy = 0;
      if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
      if (g.addFloatingText) g.addFloatingText(p.x, p.y - 48, 'Welcome to Starlight Sanctuary!', '#ffd54a');
      return true;
    }
    if (Math.hypot(p.x - (annexBaseX - 60), p.y - 610) < 62) {
      p.x = 120;
      p.y = 585;
      p.vx = 0; p.vy = 0;
      if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
      if (g.addFloatingText) g.addFloatingText(p.x, p.y - 48, 'Returned to Rootbound Plaza!', '#7cf7ff');
      return true;
    }

    // 2. Interact with any of the 14 Ally Buildings
    for (let i = 0; i < VILLAGE_ALLIES.length; i++) {
      const a = VILLAGE_ALLIES[i];
      const pos = getAllyWorldPos(a);
      if (Math.hypot(p.x - pos.x, p.y - pos.y) > 70) continue;

      const info = findAllyRescueInfo(a);
      if (!info.rescued) {
        if (g.showLumiHint) {
          g.showLumiHint('Vacant ' + a.building + ' — Rescue ' + a.name + ' in Chapter ' + a.ch + ' (' + info.bossName + ') to open this building!');
        }
        return true;
      }

      if (a.id === 'brim') {
        g._atBrimAnvil = true;
        const chip = document.getElementById('btn-spellbook-chip');
        if (chip) chip.click();
        if (g.addFloatingText) g.addFloatingText(pos.x, pos.y - 64, 'Brim Forge: 10% Gold Rebate Active!', '#ff8a3d');
        return true;
      }
      if (a.id === 'kael') {
        p.hp = p.maxHp;
        p.shieldActive = true;
        if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
        if (g.addFloatingText) g.addFloatingText(pos.x, pos.y - 60, 'Kael Hearth: Full Hearts & Frost Shield!', '#80deea');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        return true;
      }
      if (a.id === 'mirage') {
        openMirageBazaar(g);
        return true;
      }
      if (a.id === 'apprentice') {
        if (g.showLumiHint) g.showLumiHint('Clockwork Apprentice: Attack the Training Dummy on the right with spells, Poison Dragons, or [X] Strikes to measure live DPS! Peak 3s Burst: ' + persist.peakBurst);
        return true;
      }
      if (a.id === 'nera') {
        p.mana = p.maxMana;
        p.buffs.featherfall = Math.max(p.buffs.featherfall || 0, 30);
        if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
        if (g.addFloatingText) g.addFloatingText(pos.x, pos.y - 60, 'Tidal Basin: Full Mana & 30s Glide!', '#5ce1e6');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        return true;
      }
      if (a.id === 'unit7') {
        p.mana = p.maxMana;
        if (g.ch2) g.ch2.strikeCooldown = 0;
        if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
        if (g.addFloatingText) g.addFloatingText(pos.x, pos.y - 60, 'UNIT-7: Full Mana & Strike Ready!', '#f5b041');
        if (g.ui && g.ui.updateManaOnly) g.ui.updateManaOnly(p);
        return true;
      }
      if (a.id === 'sleepwalker') {
        persist.skyIdx = (persist.skyIdx + 1) % SKY_MOODS.length;
        saveState(persist);
        p.hp = Math.min(p.maxHp, p.hp + 1);
        if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
        if (g.addFloatingText) g.addFloatingText(pos.x, pos.y - 60, 'Sky Mood: ' + SKY_MOODS[persist.skyIdx].name + ' (+1 Heart)', '#c77dff');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        return true;
      }
      if (a.id === 'cartographer') {
        openCartographerRadar(g);
        return true;
      }
      if (a.id === 'rodder') {
        p.buffs.speed = Math.max(p.buffs.speed || 0, 35);
        p.buffs.stormJump = Math.max(p.buffs.stormJump || 0, 35);
        if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
        if (g.addFloatingText) g.addFloatingText(pos.x, pos.y - 60, 'Gale Departure: 35s Speed & Storm Jump!', '#fff176');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        return true;
      }
      if (a.id === 'herald') {
        if (heraldCd > 0) {
          if (g.showLumiHint) g.showLumiHint('Dawn Bell recharging (' + Math.ceil(heraldCd) + 's)...');
          return true;
        }
        heraldCd = 90;
        let treesHarvested = 0;
        if (Array.isArray(g.livingTrees)) {
          g.livingTrees.forEach(function (plot) {
            if (plot.stage >= 3 && plot.harvestCooldown <= 0) {
              plot.harvestCooldown = 28;
              g.gold = (g.gold || 0) + 4;
              treesHarvested++;
            }
          });
        }
        g.gold = (g.gold || 0) + 20;
        if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
        if (g.addFloatingText) g.addFloatingText(pos.x, pos.y - 60, 'Dawn Bell: +20G' + (treesHarvested ? (' & ' + treesHarvested + ' Trees!') : '!'), '#ffd54f');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        return true;
      }
      if (a.id === 'druid') {
        if (druidCd > 0) {
          if (g.showLumiHint) g.showLumiHint('Greenhouse herb sprouting (' + Math.ceil(druidCd) + 's)...');
          return true;
        }
        druidCd = 90;
        if (Array.isArray(g.livingTrees)) {
          g.livingTrees.forEach(function (plot) { plot.harvestCooldown = 0; });
        }
        const keys = typeof INGREDIENTS !== 'undefined' ? Object.keys(INGREDIENTS) : [];
        const pick = keys.length ? keys[Math.floor(Math.random() * Math.min(keys.length, 16))] : 'glowmoss';
        if (g.ingredients) g.ingredients[pick] = (g.ingredients[pick] || 0) + 1;
        if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
        if (g.addFloatingText) g.addFloatingText(pos.x, pos.y - 60, 'Trees Ready +1 ' + (INGREDIENTS[pick] ? INGREDIENTS[pick].name : pick) + '!', '#81c784');
        return true;
      }
      if (a.id === 'archivist') {
        openArchivistModal(g);
        return true;
      }
      if (a.id === 'caldera') {
        p.buffs.firePower = Math.max(p.buffs.firePower || 0, 45);
        if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
        if (g.addFloatingText) g.addFloatingText(pos.x, pos.y - 60, 'Caldera Temper: 45s Spell Power!', '#ff5252');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        return true;
      }
      if (a.id === 'seraph') {
        p.hp = p.maxHp;
        p.mana = p.maxMana;
        p.shieldActive = true;
        if (window.LevelIdentity && window.LevelIdentity.state) {
          window.LevelIdentity.state.wardHits = Math.max(window.LevelIdentity.state.wardHits || 0, 1);
        }
        if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
        if (g.addFloatingText) g.addFloatingText(pos.x, pos.y - 60, 'Zenith Grace: Full Restore, Shield & Ward!', '#fff59d');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        return true;
      }
    }

    // 3. Pet nearby roaming dragon with [E]
    for (let i = 0; i < flock.length; i++) {
      if (Math.hypot(p.x - flock[i].x, (p.y - 24) - flock[i].y) < 60) {
        petFlockDragon(g, flock[i]);
        return true;
      }
    }
    return false;
  }

  // -----------------------------------------------------------------------
  // 7. UPDATE LOOP (Runs ONLY on Level 1; Zero Overhead on Levels 2-67)
  // -----------------------------------------------------------------------
  let hudPollCd = 0;
  let flockPollCd = 0;
  function updateLivingVillage(g, dt) {
    hudPollCd -= dt;
    if (hudPollCd <= 0) {
      hudPollCd = 0.5;
      ensureHudButton(g);
    }
    if (!g || !g.level || g.level.id !== 'level1') return;
    expandLevel1(g.level);
    flockPollCd -= dt;
    if (flockPollCd <= 0) {
      flockPollCd = 0.5;
      syncDragonFlock(g);
    }
    if (g.mode !== 'playing' || !g.player) return;

    const p = g.player;
    const t = g.time || 0;
    if (kaelHealCd > 0) kaelHealCd = Math.max(0, kaelHealCd - dt);
    if (druidCd > 0) druidCd = Math.max(0, druidCd - dt);
    if (heraldCd > 0) heraldCd = Math.max(0, heraldCd - dt);

    // Clear Brim forge discount flag when walking away from his anvil
    if (g._atBrimAnvil) {
      const bPos = getAllyWorldPos(VILLAGE_ALLIES[0]);
      if (Math.hypot(p.x - bPos.x, p.y - bPos.y) > 120) g._atBrimAnvil = false;
    }

    // Gentle vertical updraft lifts between Ground / Mid / Upper Sanctuary avenues
    for (let i = 0; i < lifts.length; i++) {
      const lf = lifts[i];
      if (p.x >= lf.x - lf.w * 0.5 && p.x <= lf.x + lf.w * 0.5 && p.y <= lf.yBot + 8 && p.y >= lf.yTop - 20) {
        if (p.vy > -310) p.vy = -310;
        p.onGround = false;
        p.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
      }
    }

    // Kael's Cozy Village Campfire passive healing when rescued
    const kaelAlly = VILLAGE_ALLIES[1];
    if (findAllyRescueInfo(kaelAlly).rescued) {
      const kPos = getAllyWorldPos(kaelAlly);
      if (Math.hypot(p.x - kPos.x, p.y - kPos.y) < 95 && kaelHealCd <= 0 && p.hp < p.maxHp) {
        kaelHealCd = 1.6;
        p.hp = Math.min(p.maxHp, p.hp + 1);
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 46, '+1 ♥ Hearth Warmth', '#ffab40');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
    }

    // Update Free-Roaming Dragon Flock
    for (let i = 0; i < flock.length; i++) {
      const f = flock[i];
      if (f.giftCd > 0) f.giftCd = Math.max(0, f.giftCd - dt);
      if (f.hopTimer > 0) f.hopTimer = Math.max(0, f.hopTimer - dt);
      if (f.heartTimer > 0) f.heartTimer = Math.max(0, f.heartTimer - dt);
      f.stateTimer -= dt;
      if (f.stateTimer <= 0) {
        const states = ['swoop', 'perch', 'nap'];
        f.state = states[(states.indexOf(f.state) + 1) % states.length];
        f.stateTimer = 5.5 + (i % 3) * 2.0;
      }
      if (f.state === 'swoop') {
        const tx = f.homeX + Math.sin(t * 0.65 + f.phase) * 140;
        const ty = f.homeY - 68 + Math.sin(t * 1.3 + f.phase) * 28;
        f.dir = tx >= f.x ? 1 : -1;
        f.x += (tx - f.x) * Math.min(1, dt * 3.2);
        f.y += (ty - f.y) * Math.min(1, dt * 3.2);
      } else if (f.state === 'perch') {
        const tx = f.homeX;
        const ty = f.homeY - 6;
        f.x += (tx - f.x) * Math.min(1, dt * 3.5);
        f.y += (ty - f.y) * Math.min(1, dt * 3.5);
        f.dir = p.x >= f.x ? 1 : -1;
      } else {
        // Nap near ground/roof
        const tx = f.homeX + 26;
        const ty = f.homeY + 4;
        f.x += (tx - f.x) * Math.min(1, dt * 3.0);
        f.y += (ty - f.y) * Math.min(1, dt * 3.0);
      }
    }

    // Update Live DPS Training Dummy
    updateTrainingDummy(g, dt);
  }

  // -----------------------------------------------------------------------
  // 8. RENDERING: BLOOMING WORLD TREE BACKDROP, 14 BUILDINGS, DUMMY & FLOCK
  // -----------------------------------------------------------------------
  function drawBloomingWorldTree(g, ctx, camX, w, h, t) {
    if (!g || !g.level || g.level.id !== 'level1') return;
    const mood = SKY_MOODS[persist.skyIdx % SKY_MOODS.length];

    ctx.save();
    // Optional Sky Mood tint from The Sleepwalker
    if (mood && mood.top) {
      if (g.graphicsLow) {
        ctx.fillStyle = mood.mid;
        ctx.globalAlpha = 0.48;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
      } else {
        const k = mood.id + ':' + h;
        if (skyGradCache.key !== k || !skyGradCache.grad) {
          const gr = ctx.createLinearGradient(0, 0, 0, h);
          gr.addColorStop(0, mood.top);
          gr.addColorStop(0.55, mood.mid);
          gr.addColorStop(1, mood.bot);
          skyGradCache = { key: k, grad: gr };
        }
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = skyGradCache.grad;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
      }
    }

    // Grand Blooming World Tree silhouette behind Rootbound Village (parallax 0.22x)
    const cleared = countClearedChapters(g);
    const tx = w * 0.52 - ((camX * 0.22) % (w + 420)) + 120;
    const baseY = h * 0.92;
    const trunkW = 34 + Math.min(24, cleared * 1.5);
    const crownY = h * 0.36;

    // Trunk & spreading roots
    ctx.fillStyle = 'rgba(18, 16, 44, 0.72)';
    ctx.beginPath();
    ctx.moveTo(tx - trunkW * 1.4, baseY);
    ctx.quadraticCurveTo(tx - trunkW * 0.5, baseY - 120, tx - trunkW * 0.45, crownY);
    ctx.lineTo(tx + trunkW * 0.45, crownY);
    ctx.quadraticCurveTo(tx + trunkW * 0.5, baseY - 120, tx + trunkW * 1.4, baseY);
    ctx.closePath();
    ctx.fill();

    // Glowing sap vein along trunk (grows brighter after Ch.2+)
    if (cleared >= 2) {
      ctx.strokeStyle = cleared >= 12 ? 'rgba(255, 213, 122, 0.42)' : 'rgba(124, 247, 255, 0.34)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tx, baseY - 20);
      ctx.quadraticCurveTo(tx + Math.sin(t * 1.2) * 5, (baseY + crownY) * 0.5, tx, crownY + 10);
      ctx.stroke();
    }

    // Progressive Canopy Boughs & Blossoms (scales from 2 buds to 12 full blooming boughs!)
    const boughCount = Math.min(12, 2 + cleared);
    const leafColors = ['#2e6b5e', '#3c8f7a', '#5c4b99', '#8a5ca8', '#d97fb8', '#ffd07a'];
    for (let i = 0; i < boughCount; i++) {
      const ang = -Math.PI + ((i + 0.5) / boughCount) * Math.PI;
      const reach = 95 + (i % 3) * 32 + Math.min(48, cleared * 3);
      const bx = tx + Math.cos(ang) * reach;
      const by = crownY + Math.sin(ang) * (reach * 0.62);

      ctx.strokeStyle = 'rgba(26, 22, 56, 0.75)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(tx, crownY + 12);
      ctx.lineTo(bx, by);
      ctx.stroke();

      const col = leafColors[Math.min(leafColors.length - 1, Math.floor((i + cleared * 0.35) % leafColors.length))];
      ctx.fillStyle = col;
      ctx.globalAlpha = g.graphicsLow ? 0.30 : 0.40;
      ctx.beginPath();
      ctx.arc(bx, by, 26 + (i % 2) * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Hanging twilight lanterns once 6+ chapters are cleared
      if (cleared >= 6 && i % 2 === 0) {
        const sway = Math.sin(t * 2 + i) * 3;
        ctx.strokeStyle = 'rgba(255, 213, 122, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(bx, by + 16); ctx.lineTo(bx + sway, by + 34); ctx.stroke();
        ctx.fillStyle = '#ffd07a';
        ctx.fillRect(bx + sway - 3.5, by + 34, 7, 10);
      }
    }

    // Crown Starlight Halo once 10+ chapters are cleared
    if (cleared >= 10) {
      ctx.strokeStyle = cleared >= 16 ? 'rgba(255, 213, 122, 0.45)' : 'rgba(184, 247, 255, 0.32)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(tx, crownY - 22, 92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  function drawBuilding(ctx, ally, x, y, rescued, t, isLow) {
    ctx.save();
    ctx.translate(x, y);

    const wallCol = rescued ? '#241b44' : '#141126';
    const roofCol = rescued ? ally.robe : '#1c1830';
    const trimCol = rescued ? ally.color : 'rgba(130, 125, 165, 0.42)';
    const winCol = rescued ? '#ffe49e' : '#0b0918';

    // Distinct architectural silhouette by building style
    if (ally.style === 'bazaar') {
      // Striped desert pavilion awning
      ctx.fillStyle = wallCol;
      ctx.strokeStyle = trimCol;
      ctx.lineWidth = 2;
      ctx.fillRect(-52, -74, 104, 74);
      ctx.strokeRect(-52, -74, 104, 74);
      ctx.fillStyle = rescued ? '#ffca28' : '#2a243d';
      ctx.beginPath();
      ctx.moveTo(-60, -74); ctx.lineTo(0, -104); ctx.lineTo(60, -74);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (ally.style === 'observatory' || ally.style === 'greenhouse') {
      // Glass dome observatory / conservatory
      ctx.fillStyle = wallCol;
      ctx.strokeStyle = trimCol;
      ctx.lineWidth = 2;
      ctx.fillRect(-46, -54, 92, 54);
      ctx.strokeRect(-46, -54, 92, 54);
      ctx.fillStyle = rescued ? 'rgba(130, 210, 255, 0.24)' : 'rgba(40, 36, 70, 0.45)';
      ctx.beginPath();
      ctx.arc(0, -54, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (ally.style === 'spire' || ally.style === 'arch') {
      // Tall elegant celestial / storm tower
      ctx.fillStyle = wallCol;
      ctx.strokeStyle = trimCol;
      ctx.lineWidth = 2;
      ctx.fillRect(-38, -86, 76, 86);
      ctx.strokeRect(-38, -86, 76, 86);
      ctx.fillStyle = roofCol;
      ctx.beginPath();
      ctx.moveTo(-46, -86); ctx.lineTo(0, -124); ctx.lineTo(46, -86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Cozy gabled timber/stone cottage or workshop
      ctx.fillStyle = wallCol;
      ctx.strokeStyle = trimCol;
      ctx.lineWidth = 2;
      ctx.fillRect(-48, -68, 96, 68);
      ctx.strokeRect(-48, -68, 96, 68);
      ctx.fillStyle = roofCol;
      ctx.beginPath();
      ctx.moveTo(-58, -66); ctx.lineTo(0, -104); ctx.lineTo(58, -66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Door & glowing (or shuttered vacant) windows
    ctx.fillStyle = rescued ? '#38231a' : '#0f0c1f';
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-13, -36, 26, 36, [10, 10, 0, 0]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = winCol;
    ctx.fillRect(-36, -50, 16, 16);
    ctx.fillRect(20, -50, 16, 16);
    ctx.strokeRect(-36, -50, 16, 16);
    ctx.strokeRect(20, -50, 16, 16);

    // Special exterior props when ally is rescued
    if (rescued && ally.id === 'brim') {
      ctx.fillStyle = '#4a3d4f';
      ctx.fillRect(-68, -14, 24, 14);
      ctx.fillStyle = '#ff8a3d';
      ctx.fillRect(-64, -18, 16, 4);
    } else if (rescued && ally.id === 'kael') {
      // Crackling cozy village campfire
      const flick = Math.sin(t * 11) * 3;
      ctx.fillStyle = '#5c3c28';
      ctx.fillRect(-68, -5, 22, 5);
      ctx.fillStyle = '#ff8a3d';
      ctx.beginPath(); ctx.moveTo(-65, -5); ctx.lineTo(-57, -22 + flick); ctx.lineTo(-49, -5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd54a';
      ctx.beginPath(); ctx.moveTo(-62, -5); ctx.lineTo(-57, -15 - flick * 0.5); ctx.lineTo(-52, -5); ctx.closePath(); ctx.fill();
    }

    // Wooden nameplate sign above building
    const signTxt = rescued ? ally.building : ('Vacant • Ch. ' + ally.ch);
    ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
    const sw = Math.max(82, ctx.measureText(signTxt).width + 14);
    ctx.fillStyle = 'rgba(10, 8, 28, 0.86)';
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-sw * 0.5, -124, sw, 17, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rescued ? '#fff6cc' : '#a8a2c8';
    ctx.textAlign = 'center';
    ctx.fillText(signTxt, 0, -112);

    ctx.restore();

    // Draw the rescued ally standing outside their building!
    if (rescued && window.ChapterNPCs && typeof window.ChapterNPCs.drawCharacter === 'function') {
      ctx.save();
      ctx.translate(x + 36, y);
      window.ChapterNPCs.drawCharacter(ctx, ally, t, false);
      ctx.restore();
    }
  }

  function drawTrainingDummy(g, ctx, t) {
    const appInfo = findAllyRescueInfo(VILLAGE_ALLIES[3]);
    if (!appInfo.rescued) return;
    const camX = g.camera ? g.camera.x : 0;
    if (dummy.x < camX - 160 || dummy.x > camX + (g.viewW || 1280) + 160) return;

    ctx.save();
    ctx.translate(dummy.x, dummy.y + 28);
    // Brass spring base
    ctx.fillStyle = '#5c4228';
    ctx.fillRect(-18, -6, 36, 6);
    ctx.rotate(dummy.wobble * 0.14);

    // Post + straw torso + target bullseye
    ctx.fillStyle = '#8a623a';
    ctx.fillRect(-4, -56, 8, 50);
    ctx.fillStyle = dummy.hitFlash > 0 ? '#ffffff' : '#d4a259';
    ctx.strokeStyle = '#ffd54a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-16, -54, 32, 34, 8);
    ctx.fill();
    ctx.stroke();
    // Crossbars & head
    ctx.fillStyle = '#8a623a';
    ctx.fillRect(-26, -42, 52, 5);
    ctx.fillStyle = '#e8c488';
    ctx.beginPath();
    ctx.arc(0, -64, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Red target rings
    ctx.strokeStyle = '#ff5277';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -37, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ff5277';
    ctx.beginPath();
    ctx.arc(0, -37, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Live DPS & Peak Burst Board above the dummy
    ctx.save();
    const statuses = [];
    if (dummy._pxStacks > 0) statuses.push('☠x' + dummy._pxStacks);
    if (dummy.freezeTimer > 0) statuses.push('❄');
    if (dummy.slowTimer > 0) statuses.push('💧');
    if (dummy.stunTimer > 0) statuses.push('⚡');
    const line1 = 'DPS: ' + dummy.liveDps + '/s  •  Last: ' + dummy.lastHit + (statuses.length ? ('  ' + statuses.join(' ')) : '');
    const line2 = 'Peak 3s Burst: ' + persist.peakBurst + '  (Hit to test!)';
    ctx.font = '800 10px "Trebuchet MS", sans-serif';
    const bw = Math.max(170, Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width) + 18);
    ctx.fillStyle = 'rgba(11, 9, 34, 0.90)';
    ctx.strokeStyle = '#ffb74d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(dummy.x - bw * 0.5, dummy.y - 102, bw, 32, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff6cc';
    ctx.textAlign = 'center';
    ctx.fillText(line1, dummy.x, dummy.y - 89);
    ctx.fillStyle = '#80deea';
    ctx.fillText(line2, dummy.x, dummy.y - 76);
    ctx.restore();
  }

  function drawLivingVillageWorld(g, ctx, t) {
    if (!g || !g.level || g.level.id !== 'level1') return;
    const camX = g.camera ? g.camera.x : 0;
    const viewL = camX - 200;
    const viewR = camX + (g.viewW || 1280) + 200;
    const p = g.player;
    const key = typeof g.promptKey === 'function' ? g.promptKey() : '[E]';

    ctx.save();

    // 1. Sanctuary Gate Archways (Home Village x: 56 <-> Sanctuary Annex)
    const gates = [
      { x: 56, y: 610, lbl: 'Sanctuary Annex (14 Halls)' },
      { x: annexBaseX - 60, y: 610, lbl: 'Back to Rootbound Plaza' }
    ];
    for (let i = 0; i < gates.length; i++) {
      const gt = gates[i];
      if (gt.x < viewL || gt.x > viewR) continue;
      ctx.strokeStyle = '#ffd54a';
      ctx.fillStyle = 'rgba(124, 247, 255, 0.14)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(gt.x - 24, gt.y - 68, 48, 68, [24, 24, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff6cc';
      ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(i === 0 ? 'SANCTUARY →' : '← PLAZA', gt.x, gt.y - 75);
      if (p && Math.hypot(p.x - gt.x, p.y - gt.y) < 62 && typeof g.queueLabel === 'function') {
        g.queueLabel(ctx, key + ' ' + gt.lbl, gt.x, gt.y - 92);
      }
    }

    // 2. Vertical Terrace Updraft Lifts
    for (let i = 0; i < lifts.length; i++) {
      const lf = lifts[i];
      if (lf.x < viewL || lf.x > viewR) continue;
      ctx.fillStyle = 'rgba(124, 247, 255, 0.10)';
      ctx.fillRect(lf.x - lf.w * 0.5, lf.yTop, lf.w, lf.yBot - lf.yTop);
      ctx.strokeStyle = 'rgba(124, 247, 255, 0.45)';
      ctx.lineWidth = 1.6;
      const chevY = lf.yBot - ((t * 68 + i * 50) % (lf.yBot - lf.yTop));
      ctx.beginPath();
      ctx.moveTo(lf.x - 8, chevY + 5); ctx.lineTo(lf.x, chevY - 4); ctx.lineTo(lf.x + 8, chevY + 5);
      ctx.stroke();
    }

    // 3. All 14 Sanctuary Buildings (Vacant or Active)
    for (let i = 0; i < VILLAGE_ALLIES.length; i++) {
      const a = VILLAGE_ALLIES[i];
      const pos = getAllyWorldPos(a);
      if (pos.x < viewL || pos.x > viewR) continue;
      const info = findAllyRescueInfo(a);
      drawBuilding(ctx, a, pos.x, pos.y, info.rescued, t, !!g.graphicsLow);

      if (p && Math.hypot(p.x - pos.x, p.y - pos.y) < 70 && typeof g.queueLabel === 'function') {
        const prompt = info.rescued ? (key + ' ' + a.name + ' (' + a.building + ')') : (key + ' Inspect Vacant Hall (Ch. ' + a.ch + ')');
        g.queueLabel(ctx, prompt, pos.x, pos.y - 134);
      }
    }

    // 4. Live DPS Training Dummy
    drawTrainingDummy(g, ctx, t);

    // 5. Free-Roaming Dragon Flock
    for (let i = 0; i < flock.length; i++) {
      const f = flock[i];
      if (f.x < viewL || f.x > viewR) continue;
      const hopY = f.hopTimer > 0 ? -Math.sin((f.hopTimer / 0.65) * Math.PI) * 22 : 0;
      const dy = f.y + hopY;
      if (typeof drawDragonSprite === 'function') {
        drawDragonSprite(ctx, f.x, dy, f.dragon.type, f.dragon.stage || 0, t, f.dir, false);
      } else {
        const dtInfo = DRAGON_TYPES[f.dragon.type] || { color: '#ffd54a' };
        ctx.fillStyle = dtInfo.color;
        ctx.beginPath(); ctx.arc(f.x, dy, 12, 0, Math.PI * 2); ctx.fill();
      }
      if (f.state === 'nap') {
        ctx.fillStyle = '#d8f6ff';
        ctx.font = '800 10px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('z Z', f.x + 12, dy - 18 - ((t * 14 + i * 7) % 12));
      }
      if (f.heartTimer > 0) {
        ctx.fillStyle = '#ff85d0';
        ctx.font = '900 14px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('♥', f.x, dy - 26 - (1.4 - f.heartTimer) * 18);
      }
    }

    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // 9. CANVAS DIRECT TAP ON ROAMING DRAGON FLOCK
  // -----------------------------------------------------------------------
  function bindFlockTap(g) {
    if (!g || !g.canvas || g.canvas.dataset.lvFlockBound) return;
    g.canvas.dataset.lvFlockBound = '1';
    g.canvas.addEventListener('pointerdown', function (e) {
      if (!liveGame || liveGame.mode !== 'playing' || !liveGame.level || liveGame.level.id !== 'level1') return;
      const rect = liveGame.canvas.getBoundingClientRect();
      const wx = (e.clientX - rect.left) + (liveGame.camera ? liveGame.camera.x : 0);
      const wy = (e.clientY - rect.top) + (liveGame.camera ? liveGame.camera.y : 0);
      for (let i = 0; i < flock.length; i++) {
        if (Math.hypot(wx - flock[i].x, wy - flock[i].y) <= 44) {
          e.preventDefault();
          e.stopPropagation();
          petFlockDragon(liveGame, flock[i]);
          return;
        }
      }
    });
  }

  // -----------------------------------------------------------------------
  // 10. ENGINE HOOKS (Zero edits to js/game.js)
  // -----------------------------------------------------------------------
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origLoad = Game.prototype.loadLevel;
    if (typeof origLoad === 'function') {
      Game.prototype.loadLevel = function (id) {
        if (id === 'level1' && typeof LEVELS !== 'undefined' && LEVELS.level1) {
          expandLevel1(LEVELS.level1);
        }
        return origLoad.apply(this, arguments);
      };
    }

    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function (rawDt) {
        liveGame = this;
        bindFlockTap(this);
        const res = origUpdate.apply(this, arguments);
        updateLivingVillage(this, typeof rawDt === 'number' ? Math.min(rawDt, 0.05) : 0.016);
        return res;
      };
    }

    const origHasNear = Game.prototype.hasNearbyInteract;
    if (typeof origHasNear === 'function') {
      Game.prototype.hasNearbyInteract = function () {
        if (isNearVillageInteractive(this)) return true;
        return origHasNear.apply(this, arguments);
      };
    }

    const origInteract = Game.prototype.handleInteract;
    if (typeof origInteract === 'function') {
      Game.prototype.handleInteract = function () {
        if (tryVillageInteract(this)) return;
        return origInteract.apply(this, arguments);
      };
    }

    const origPause = Game.prototype.togglePause;
    if (typeof origPause === 'function') {
      Game.prototype.togglePause = function () {
        if (this.mode === 'village_modal') {
          closeLvModal();
          return;
        }
        return origPause.apply(this, arguments);
      };
    }
  }

  // Hook Brim's 10% Gold Rebate onto EvolvingSpellbook.upgradeSpell
  if (window.EvolvingSpellbook && typeof window.EvolvingSpellbook.upgradeSpell === 'function') {
    const origUpg = window.EvolvingSpellbook.upgradeSpell;
    window.EvolvingSpellbook.upgradeSpell = function (g, spellId) {
      const preGold = g ? (g.gold || 0) : 0;
      const ok = origUpg.apply(this, arguments);
      if (ok && g && g._atBrimAnvil) {
        const spent = Math.max(0, preGold - (g.gold || 0));
        const rebate = Math.round(spent * 0.10);
        if (rebate > 0) {
          g.gold += rebate;
          if (g.addFloatingText && g.player) g.addFloatingText(g.player.x, g.player.y - 78, 'Brim Forge Rebate +' + rebate + 'G!', '#ff8a3d');
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        }
      }
      return ok;
    };
  }

  // Chain into BiomeVariety background & world passes
  if (window.BiomeVariety) {
    const origBg = window.BiomeVariety.drawBackground;
    window.BiomeVariety.drawBackground = function (g, ctx, camX, camY, w, h, t) {
      if (origBg) origBg.call(this, g, ctx, camX, camY, w, h, t);
      drawBloomingWorldTree(g, ctx, camX, w, h, t);
    };
    const origWorld = window.BiomeVariety.drawWorld;
    window.BiomeVariety.drawWorld = function (g, ctx, t) {
      if (origWorld) origWorld.call(this, g, ctx, t);
      drawLivingVillageWorld(g, ctx, t);
    };
  }

  // Hotkey [N] for NPCs Rescued + Reset Save cleanup
  window.addEventListener('keydown', function (e) {
    if (e.code === 'KeyN' && liveGame) {
      if (liveGame.mode === 'village_modal' && modalMode === 'roster') closeLvModal();
      else if (liveGame.mode === 'playing') openRescuedRoster(liveGame);
    }
  });

  document.addEventListener('click', function (e) {
    const btn = e.target && e.target.closest && e.target.closest('#btn-reset-save');
    if (btn && liveGame && liveGame.resetConfirmArmed) {
      persist.skyIdx = 0; persist.bazaarSeed = 1; persist.bazaarBought = {};
      persist.claimedChapters = []; persist.peakBurst = 0;
      try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
    }
  }, true);

  window.LivingVillage = {
    openRoster: function () { if (liveGame) openRescuedRoster(liveGame); },
    getAllies: function () { return VILLAGE_ALLIES; }
  };
})();
