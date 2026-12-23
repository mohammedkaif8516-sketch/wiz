'use strict';

// =========================================================================
// SECRETS, 3-STAR MASTERY, WIZARD WARDROBE, LUMI SKINS & MOON PHASES
// - 16 Permanent Elemental Secret Alcoves (1 per Chapter, visible first visit)
// - 3-Star Realm Mastery Badges on World Tree Map (Cleared / Seeker / Untouched)
// - Unlockable Wizard Wardrobe Themes & Lumi Skins + Secrets Lore Codex
// - Rotating Moon Phases (Harvest Moon / Starfall Night / Velvet Calm) with
//   Realm Guide Lantern briefing + 10G Shift button
// Strict Eco/Battery Safe: Viewport-culled, flat fills, zero backdrop-filter
// =========================================================================

(function initSecretsMasteryMoons() {
  const STORAGE_KEY = 'hatchery_secrets_mastery_v1';

  // -----------------------------------------------------------------------
  // 1. 16 CHAPTER ELEMENTAL SECRET ALCOVES (1 PER CHAPTER, x > 980)
  // -----------------------------------------------------------------------
  const SECRET_ALCOVES = {
    level2:  { ch: 1,  x: 1360, lock: 'frozen',   name: 'Frozen Root Hollow',     gold: 60,  diamonds: 3, herb: 'fireBlossom',     egg: 'fire',    lore: 'Before shadows fell, ember roots warmed the deepest caves beneath Rootbound Village.' },
    level7:  { ch: 2,  x: 1460, lock: 'phase',    name: 'Astral Mirror Chamber',  gold: 70,  diamonds: 3, herb: 'starShard',       egg: null,      lore: 'The Astral Rift was once a calm looking-glass where young dragons practiced flying between stars.' },
    level10: { ch: 3,  x: 1620, lock: 'corroded', name: 'Clockwork Acid Vault',   gold: 80,  diamonds: 3, herb: 'chronoSand',      egg: null,      lore: 'The Orrery gears never rusted from water alone—ancient keepers sealed them against time thieves.' },
    level13: { ch: 4,  x: 1660, lock: 'shrink',   name: 'Nebula Shrink Vault',    gold: 85,  diamonds: 3, herb: 'nebulaPollen',    egg: 'nebula',  lore: 'Tiny star-seedlings sprout inside hollow nebula stones far too narrow for adult keepers.' },
    level16: { ch: 5,  x: 1640, lock: 'wind',     name: 'Prism Sky-Vault',        gold: 90,  diamonds: 3, herb: 'prismShard',      egg: null,      lore: 'Split light never truly breaks—it waits for a steady wing to weave its colours whole again.' },
    level19: { ch: 6,  x: 1690, lock: 'frozen',   name: 'Corona Frost Pocket',    gold: 95,  diamonds: 4, herb: 'solarEmber',      egg: null,      lore: 'A sliver of cosmic ice endured inside the Solar Crown, guarding a forgotten starlight cache.' },
    level22: { ch: 7,  x: 1710, lock: 'corroded', name: 'Fjord Iron Cleft',       gold: 100, diamonds: 4, herb: 'frostLotus',      egg: null,      lore: 'Boreal hunters barred this glacier cleft with dark iron after a dragon outgrew its nest.' },
    level25: { ch: 8,  x: 1730, lock: 'shrink',   name: 'Sunken Shrink Crypt',    gold: 110, diamonds: 4, herb: 'pharaohAmber',    egg: 'scarab',  lore: 'Caravan scribes hid their rarest amber behind a desert slit no taller than a lantern.' },
    level28: { ch: 9,  x: 1720, lock: 'phase',    name: 'Maelstrom Still-Vault',  gold: 115, diamonds: 4, herb: 'cyclonePearl',    egg: null,      lore: 'At the quiet heart of every storm sits one still second where lightning freezes like glass.' },
    level31: { ch: 10, x: 1760, lock: 'wind',     name: 'Tapestry Wind Loom',     gold: 120, diamonds: 4, herb: 'starlightThread', egg: null,      lore: 'The First Dawn wove sixteen worlds onto one loom so no realm would ever drift alone.' },
    level35: { ch: 11, x: 1780, lock: 'frozen',   name: 'Obsidian Frost Cleft',   gold: 125, diamonds: 4, herb: 'coronaAsh',       egg: null,      lore: 'Even beneath total eclipse, a single hidden ember remembers the warmth of morning.' },
    level40: { ch: 12, x: 1790, lock: 'corroded', name: 'Conservatory Acid Gate', gold: 130, diamonds: 5, herb: 'bloomHeart',      egg: 'canopy',  lore: 'Overgrown roots swallowed the conservatory ironworks—only living venom dissolves the lock.' },
    level45: { ch: 13, x: 1810, lock: 'shrink',   name: 'Mainspring Crawl-Vault', gold: 135, diamonds: 5, herb: 'chronoCrystal',   egg: null,      lore: 'Clockmakers built brass maintenance tunnels just wide enough for a shrunken apprentice.' },
    level50: { ch: 14, x: 1820, lock: 'phase',    name: 'Crucible Phase Vault',   gold: 140, diamonds: 5, herb: 'calderaRuby',     egg: null,      lore: 'Deep beneath molten basalt rests a quiet rift untouched by volcanic heat or passing time.' },
    level55: { ch: 15, x: 1830, lock: 'wind',     name: 'Eternity Sky-Alcove',    gold: 150, diamonds: 5, herb: 'zenithCrystal',   egg: null,      lore: 'Every star in the Zenith reflects a dragon hatched with care back in Rootbound Village.' },
    level62: { ch: 16, x: 1840, lock: 'frozen',   name: 'Moon-Glass Secret Nook', gold: 160, diamonds: 5, herb: 'reverieDew',      egg: 'lantern', lore: 'A gentle wish from ancient Keepers: may your lanterns never dim and your skies stay kind.' }
  };

  const LOCK_META = {
    frozen:   { label: 'Frozen Wall',   color: '#80e8ff', hint: 'Needs Fire Burst spell or an active Flame Dragon' },
    shrink:   { label: 'Tiny Root Gap', color: '#c77dff', hint: 'Drink a Shrink Potion and step close / press [E]' },
    corroded: { label: 'Corroded Seal', color: '#6bf288', hint: 'Needs a Poison Dragon bolt or active Poison Dragon' },
    phase:    { label: 'Phase Rift',    color: '#b388ff', hint: 'Needs Astral/Chrono/Shadow Dragon or Chrono Tonic' },
    wind:     { label: 'Sky-Wind Seal', color: '#ffd54a', hint: 'Needs Storm/Radiant/Reverie Dragon, Featherfall, or Wing Potion' }
  };

  // -----------------------------------------------------------------------
  // 2. WIZARD WARDROBE & LUMI SKINS (UNLOCKED BY 3-STAR MASTERY)
  // -----------------------------------------------------------------------
  const WARDROBES = [
    { id: 'classic',  name: 'Classic Rootbound', stars: 0,  cloak: null,      trim: '#4ab8c4', spark: '#7cf7ff', desc: 'Original Keeper robes of Whispering Woods.' },
    { id: 'violet',   name: 'Deep Violet-Gold',  stars: 12, cloak: '#2c124d', trim: '#ffd54a', spark: '#d580ff', desc: 'Velvet-violet trim with antique gold hat-band & sparkles.' },
    { id: 'sakura',   name: 'Twilight Sakura',   stars: 30, cloak: '#3b1636', trim: '#ff9eb5', spark: '#ffd6e5', desc: 'Dusk-plum cloak trim trailing soft cherry petals.' },
    { id: 'aurora',   name: 'Aurora Teal',       stars: 55, cloak: '#0d363b', trim: '#64ffda', spark: '#b9f6ca', desc: 'Midnight-teal & emerald trim with a thin aurora ribbon.' },
    { id: 'obsidian', name: 'Midnight Obsidian', stars: 85, cloak: '#0f0c1d', trim: '#c7b8ff', spark: '#ffffff', desc: 'Obsidian-black cloak trim with crisp starlight motes.' }
  ];

  const LUMI_SKINS = [
    { id: 'default', name: 'Starlight Fairy',      stars: 0,  color: '#7cf7ff', desc: 'Classic glowing cyan fairy companion.' },
    { id: 'moth',    name: 'Moon-Moth',            stars: 20, color: '#e2c2ff', desc: 'Pale silver-lavender flapping moth with crescent antennae.' },
    { id: 'lantern', name: 'Mini Paper-Lantern',   stars: 45, color: '#ffd07a', desc: 'Warm amber floating lantern with a swaying silk tassel.' },
    { id: 'phoenix', name: 'Violet Phoenix Spark', stars: 75, color: '#c96bff', desc: 'Deep-violet & gold miniature phoenix trailing ember feathers.' }
  ];

  const MOON_PHASES = [
    { id: 'harvest',  icon: '🌕', name: 'Harvest Moon',   color: '#ffd54a', desc: '2x Gold & 2x Herbs on every pickup and foe defeated!' },
    { id: 'starfall', icon: '🌠', name: 'Starfall Night', color: '#7cf7ff', desc: 'Falling Wish-Stars drop ahead every ~8s (+35 Mana & Diamond/Gold chance)!' },
    { id: 'velvet',   icon: '🌘', name: 'Velvet Calm',    color: '#c77dff', desc: 'Enemy & boss projectiles drift 28% slower—ideal for Untouched medals!' }
  ];

  // Dragon family sets for secret unlocking
  const FLAME_SET  = new Set(['fire','magma','forge','solar','ruby','obsidian','calderaSovereign','corona']);
  const POISON_SET = new Set(['venom','mirefang','cinderbile','frostblight','galetoxin','scorchtoxin','voidvenom','plaguefang','viridion','bramble','spore']);
  const PHASE_SET  = new Set(['astral','chrono','void','horizon','quasar','infinity','shadow','umbra','penumbra','totalEclipse','cogwork','pendulum','mainspring','horologium','plasma','nebulon']);
  const WIND_SET   = new Set(['storm','aether','volt','cyclone','sovereign','canopy','golden','dawn','tapestry','radiance','genesis','starlight','celestial','astralApex','reverie','lullaby','lantern','moonbloom']);

  function loadStore() {
    const def = {
      openedSecrets: {}, // levelId -> true
      stars: {},         // levelId -> { c, s, u }
      wardrobe: 'classic',
      lumiSkin: 'default',
      moonCounter: 0
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return Object.assign(def, parsed);
    } catch (_) {
      return def;
    }
  }

  function saveStore(s) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch (_) {}
  }

  function burst(g, x, y, col, n) {
    if (!g || !g.spawnParticle) return;
    const count = g.graphicsLow ? Math.min(3, n || 4) : Math.min(6, n || 5);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      g.spawnParticle({
        x: x, y: y, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95 - 24,
        r: 2.5, color: col || '#ffd54a', life: 0.48
      });
    }
  }

  function findSafePlatformSpot(lv, wantX) {
    const plats = (lv && lv.platforms) || [];
    const maxAllowedX = ((lv && lv.miniBoss && lv.miniBoss.minX) ? lv.miniBoss.minX - 180 : ((lv && lv.width) || 3000) - 900);
    let best = null;
    let bestDist = Infinity;

    for (let i = 0; i < plats.length; i++) {
      const pl = plats[i];
      if (!pl || pl.phase || pl.y > 1800 || pl.y < 180) continue;
      if (pl.x + pl.w < 960 || pl.x > maxAllowedX) continue;
      const clampedX = Math.max(pl.x + 36, Math.min(pl.x + pl.w - 36, wantX));
      if (clampedX < 960 || clampedX > maxAllowedX) continue;
      const d = Math.abs(clampedX - wantX);
      if (d < bestDist) {
        bestDist = d;
        best = { x: Math.round(clampedX), y: pl.y };
      }
    }
    return best || { x: Math.min(maxAllowedX, Math.max(1020, wantX)), y: 580 };
  }

  // -----------------------------------------------------------------------
  // RUNTIME STATE
  // -----------------------------------------------------------------------
  const store = loadStore();
  let liveGame = null;
  let modalEl = null;
  let modalBodyEl = null;
  let modalSubEl = null;
  let tabWardEl = null;
  let tabLumiEl = null;
  let tabSecEl = null;
  let activeTab = 'wardrobe';
  let lanternObsBound = false;

  const SM = {
    store: store,
    levelId: null,
    activeAlcove: null,    // { id, cfg, x, y, restUsed }
    activeMoon: null,      // MOON_PHASES item or null on level1
    runDamaged: false,
    bossWasAlive: false,
    wishStars: [],
    starSpawnCd: 6.5,
    seekerCheckCd: 0.6,
    skyTrails: [],

    getTotalStars() {
      let total = 0;
      const keys = Object.keys(store.stars || {});
      for (let i = 0; i < keys.length; i++) {
        const st = store.stars[keys[i]];
        if (!st) continue;
        if (st.c) total++;
        if (st.s) total++;
        if (st.u) total++;
      }
      return total;
    },

    getLevelStars(id) {
      const st = (store.stars && store.stars[id]) || {};
      return { c: !!st.c, s: !!st.s, u: !!st.u };
    },

    awardStar(g, id, field, label) {
      if (!id || id === 'sky_climb') return false; /* int-hardening-v1 */
      if (!store.stars[id]) store.stars[id] = { c: false, s: false, u: false };
      if (store.stars[id][field]) return false;
      store.stars[id][field] = true;
      saveStore(store);
      if (label && g && g.player && g.addFloatingText) {
        g.addFloatingText(g.player.x, g.player.y - 78, '★ ' + label, '#ffd54a');
      }
      return true;
    },

    syncClearedBackfill(g) {
      if (!g || !Array.isArray(g.clearedLevels)) return;
      let changed = false;
      for (let i = 0; i < g.clearedLevels.length; i++) {
        const lid = g.clearedLevels[i];
        if (!store.stars[lid]) store.stars[lid] = { c: false, s: false, u: false };
        if (!store.stars[lid].c) {
          store.stars[lid].c = true;
          changed = true;
        }
      }
      if (changed) saveStore(store);
    },

    onLevelLoaded(g) {
      if (!g || !g.level) return;
      this.levelId = g.level.id;
      this.runDamaged = false;
      this.bossWasAlive = !!(g.miniBoss && !g.miniBoss.defeated);
      this.wishStars.length = 0;
      this.starSpawnCd = 6.0;
      this.seekerCheckCd = 0.6;
      this.syncClearedBackfill(g);

      // Mark already-collected items so Harvest Moon never double-pays restored saves
      if (Array.isArray(g.collectibles)) {
        for (let i = 0; i < g.collectibles.length; i++) {
          if (g.collectibles[i].collected) g.collectibles[i]._mmPaid = true;
        }
      }
      if (Array.isArray(g.enemies)) {
        for (let i = 0; i < g.enemies.length; i++) {
          if (g.enemies[i].dead) g.enemies[i]._mmGoldPaid = true;
        }
      }

      // Setup Secret Alcove for this level (present from first visit!)
      const cfg = SECRET_ALCOVES[g.level.id];
      if (cfg) {
        const spot = findSafePlatformSpot(g.level, cfg.x);
        this.activeAlcove = { id: g.level.id, cfg: cfg, x: spot.x, y: spot.y, restUsed: false };
      } else {
        this.activeAlcove = null;
      }

      // Roll Rotating Moon Phase on Levels 2-67 (Level 1 & Sky-Climb stay calm)
      if (g.level.id === 'level1' || g.level.id === 'sky_climb') {
        this.activeMoon = null;
      } else {
        store.moonCounter = (store.moonCounter || 0) + 1;
        saveStore(store);
        const lvlNum = parseInt(String(g.level.id).replace(/\D+/g, ''), 10) || 2;
        this.activeMoon = MOON_PHASES[(lvlNum + store.moonCounter) % MOON_PHASES.length];
      }

      injectMoonPill(g);
    },

    shiftMoonPhase(g) {
      if (!g || !this.activeMoon) return false;
      if ((g.gold || 0) < 10) {
        if (g.showLumiHint) g.showLumiHint('Need 10 Gold to shift the Moon Phase!');
        return false;
      }
      g.gold -= 10;
      const curIdx = MOON_PHASES.findIndex(function (m) { return m.id === SM.activeMoon.id; });
      this.activeMoon = MOON_PHASES[(curIdx + 1) % MOON_PHASES.length];
      this.wishStars.length = 0;
      this.starSpawnCd = 4.5;
      if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      if (typeof g.saveProgress === 'function') g.saveProgress();
      injectMoonPill(g);
      return true;
    },

    // ---------------------------------------------------------------------
    // SECRET ALCOVE UNLOCK LOGIC (PERMANENT ONE-TIME + REPEAT REST SHRINE)
    // ---------------------------------------------------------------------
    playerMeetsLock(g, lockType) {
      if (!g || !g.player) return false;
      const p = g.player;
      const dr = g.getActiveDragon ? g.getActiveDragon() : null;
      const dType = dr ? dr.type : '';

      if (lockType === 'frozen') return FLAME_SET.has(dType);
      if (lockType === 'shrink') return (p.buffs && p.buffs.shrink > 0);
      if (lockType === 'corroded') return POISON_SET.has(dType);
      if (lockType === 'phase') return PHASE_SET.has(dType) || !!(g.ch3 && g.ch3.timeDilation > 0);
      if (lockType === 'wind') {
        const wingFly = !!(p._wingFlying || p.wingFlightTimer > 0 || (window.WingPotions && typeof window.WingPotions.isFlying === 'function' && window.WingPotions.isFlying()));
        return WIND_SET.has(dType) || (p.buffs && p.buffs.featherfall > 0) || wingFly;
      }
      return false;
    },

    openAlcovePermanently(g) {
      const alc = this.activeAlcove;
      if (!alc || store.openedSecrets[alc.id]) return;

      store.openedSecrets[alc.id] = true;
      saveStore(store);
      alc.restUsed = true;

      const c = alc.cfg;
      g.gold = (g.gold || 0) + (c.gold || 70);
      g.diamonds = (g.diamonds || 0) + (c.diamonds || 3);
      if (c.herb && g.ingredients) g.ingredients[c.herb] = (g.ingredients[c.herb] || 0) + 2;

      let eggMsg = '';
      if (c.egg && typeof DRAGON_TYPES !== 'undefined' && DRAGON_TYPES[c.egg]) {
        const dt = DRAGON_TYPES[c.egg];
        const hasD = (g.dragons || []).some(function (d) { return d.type === c.egg; });
        const hasE = (g.eggs || []).some(function (e) { return e.type === c.egg; });
        if (!hasD && !hasE && Array.isArray(g.eggs)) {
          g.eggs.push({ id: 'egg_sec_' + Date.now(), type: c.egg });
          eggMsg = ' & ' + dt.name + ' Egg!';
        } else {
          if (g.ingredients) g.ingredients.dragonScale = (g.ingredients.dragonScale || 0) + 1;
          eggMsg = ' & +1 Dragon Scale!';
        }
      }

      if (g.player) {
        g.player.hp = Math.min(g.player.maxHp, g.player.hp + 1);
        g.player.mana = g.player.maxMana;
      }

      burst(g, alc.x, alc.y - 28, LOCK_META[c.lock].color, 6);
      if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
      if (g.addFloatingText) {
        g.addFloatingText(alc.x, alc.y - 72, 'SECRET OPENED! +' + c.gold + 'G +' + c.diamonds + 'D' + eggMsg, '#ffd54a');
      }
      if (g.showLumiHint) {
        g.showLumiHint(c.name + ' Lore: "' + c.lore + '"');
      }
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      if (typeof g.saveProgress === 'function') g.saveProgress();
    },

    tryAlcoveInteract(g) {
      const alc = this.activeAlcove;
      const p = g && g.player;
      if (!alc || !p || g.mode !== 'playing') return false;
      if (Math.hypot(p.x - alc.x, p.y - alc.y) > 74) return false;

      if (store.openedSecrets[alc.id]) {
        if (!alc.restUsed) {
          alc.restUsed = true;
          p.hp = Math.min(p.maxHp, p.hp + 1);
          p.mana = p.maxMana;
          if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
          if (g.addFloatingText) g.addFloatingText(alc.x, alc.y - 56, 'Alcove Shrine: +1 Heart & Full Mana!', '#7cf7ff');
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        }
        if (g.showLumiHint) g.showLumiHint(alc.cfg.name + ' Lore: "' + alc.cfg.lore + '"');
        return true;
      }

      if (this.playerMeetsLock(g, alc.cfg.lock)) {
        this.openAlcovePermanently(g);
      } else {
        const meta = LOCK_META[alc.cfg.lock];
        if (g.audio && g.audio.playImpact) g.audio.playImpact(false);
        if (g.showLumiHint) g.showLumiHint(alc.cfg.name + ' (' + meta.label + ') — ' + meta.hint + '!');
      }
      return true;
    },

    // ---------------------------------------------------------------------
    // MAIN UPDATE LOOP
    // ---------------------------------------------------------------------
    update(g, dt) {
      if (!g || !g.level) return;
      if (this.levelId !== g.level.id) this.onLevelLoaded(g);
      if (g.level.id === 'sky_climb' || g.mode !== 'playing' || !g.player) return;

      const p = g.player;
      const alc = this.activeAlcove;

      // 1. Secret Alcove spell / dragon-shot / shrink-walk triggers
      if (alc && !store.openedSecrets[alc.id]) {
        const lock = alc.cfg.lock;
        // Shrink vault auto-opens when shrunk player walks right up to it
        if (lock === 'shrink' && p.buffs && p.buffs.shrink > 0 && Math.hypot(p.x - alc.x, p.y - alc.y) < 54) {
          this.openAlcovePermanently(g);
        }
        // Check Fire spells hitting Frozen wall
        if (lock === 'frozen' && Array.isArray(g.spells)) {
          for (let i = 0; i < g.spells.length; i++) {
            const sp = g.spells[i];
            if (sp.id === 'fireBurst' && Math.hypot(sp.x - alc.x, sp.y - (alc.y - 28)) < 44) {
              this.openAlcovePermanently(g);
              break;
            }
          }
        }
        // Check dragon projectiles hitting matching elemental wall
        if (g.ch2 && Array.isArray(g.ch2.dragonProjectiles)) {
          for (let i = 0; i < g.ch2.dragonProjectiles.length; i++) {
            const dp = g.ch2.dragonProjectiles[i];
            if (Math.hypot(dp.x - alc.x, dp.y - (alc.y - 28)) >= 46) continue;
            const match =
              (lock === 'frozen' && FLAME_SET.has(dp.type)) ||
              (lock === 'corroded' && (dp.poison || POISON_SET.has(dp.type))) ||
              (lock === 'phase' && PHASE_SET.has(dp.type)) ||
              (lock === 'wind' && WIND_SET.has(dp.type));
            if (match) {
              this.openAlcovePermanently(g);
              break;
            }
          }
        }
      }

      // 2. 3-Star Mastery Live Tracking
      // Cleared + Untouched check when boss transitions from alive -> defeated
      if (this.bossWasAlive && g.miniBoss && g.miniBoss.defeated) {
        this.bossWasAlive = false;
        this.awardStar(g, g.level.id, 'c', 'REALM CLEARED STAR!');
        if (!this.runDamaged) {
          this.awardStar(g, g.level.id, 'u', 'UNTOUCHED CLEAR STAR!');
        }
      }

      // Seeker Star check (every 0.6s — zero overhead)
      this.seekerCheckCd -= dt;
      if (this.seekerCheckCd <= 0) {
        this.seekerCheckCd = 0.6;
        const curStars = this.getLevelStars(g.level.id);
        if (!curStars.s && Array.isArray(g.collectibles) && g.collectibles.length > 0) {
          let allCol = true;
          for (let i = 0; i < g.collectibles.length; i++) {
            if (!g.collectibles[i].collected) { allCol = false; break; }
          }
          let allRunes = true;
          if (window.BiomeVariety && Array.isArray(window.BiomeVariety.runes) && window.BiomeVariety.runes.length) {
            for (let i = 0; i < window.BiomeVariety.runes.length; i++) {
              if (!window.BiomeVariety.runes[i].collected) { allRunes = false; break; }
            }
          }
          if (allCol && allRunes) {
            this.awardStar(g, g.level.id, 's', 'SEEKER STAR (100% LOOT)!');
          }
        }
      }

      // 3. Active Moon Phase Effects (Levels 2-67)
      const moon = this.activeMoon;
      if (moon) {
        if (moon.id === 'harvest') {
          // 2x Gold & 2x Herbs on freshly collected items & slain enemies
          if (Array.isArray(g.collectibles)) {
            for (let i = 0; i < g.collectibles.length; i++) {
              const col = g.collectibles[i];
              if (col.collected && !col._mmPaid) {
                col._mmPaid = true;
                if (col.kind === 'gold') {
                  g.gold = (g.gold || 0) + 1;
                  if (g.addFloatingText) g.addFloatingText(col.x, col.y - 26, '+1 Harvest Gold', '#ffd54a');
                  if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
                } else if (col.kind === 'ingredient' && col.item && g.ingredients) {
                  g.ingredients[col.item] = (g.ingredients[col.item] || 0) + 1;
                  if (g.addFloatingText) g.addFloatingText(col.x, col.y - 30, 'x2 Harvest Herb!', '#ffd54a');
                }
              }
            }
          }
          if (Array.isArray(g.enemies)) {
            for (let i = 0; i < g.enemies.length; i++) {
              const en = g.enemies[i];
              if (en.dead && !en._mmGoldPaid) {
                en._mmGoldPaid = true;
                g.gold = (g.gold || 0) + 4;
                if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
              }
            }
          }
        } else if (moon.id === 'starfall') {
          this.starSpawnCd -= dt;
          if (this.starSpawnCd <= 0 && this.wishStars.length < 2) {
            this.starSpawnCd = 7.8;
            const sx = Math.min((g.level.width || 3000) - 180, Math.max(220, p.x + (p.facing || 1) * (170 + Math.random() * 140)));
            const ty = Math.max(220, Math.min(560, p.y - 52));
            this.wishStars.push({ x: sx + 90, y: ty - 220, tx: sx, ty: ty, landed: false, life: 6.0 });
          }
          for (let i = this.wishStars.length - 1; i >= 0; i--) {
            const ws = this.wishStars[i];
            if (!ws.landed) {
              ws.x += (ws.tx - ws.x) * Math.min(1, dt * 4.5);
              ws.y += (ws.ty - ws.y) * Math.min(1, dt * 4.5);
              if (Math.hypot(ws.tx - ws.x, ws.ty - ws.y) < 10) ws.landed = true;
            } else {
              ws.life -= dt;
            }
            if (Math.hypot(p.x - ws.x, (p.y - 24) - ws.y) < 40) {
              p.mana = Math.min(p.maxMana, p.mana + 35);
              const gotDiamond = Math.random() < 0.35;
              if (gotDiamond) g.diamonds = (g.diamonds || 0) + 1;
              else g.gold = (g.gold || 0) + 15;
              if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
              if (g.addFloatingText) g.addFloatingText(ws.x, ws.y - 26, gotDiamond ? 'WISH-STAR! +35M +1💎' : 'WISH-STAR! +35M +15G', '#7cf7ff');
              if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
              burst(g, ws.x, ws.y, '#7cf7ff', 5);
              this.wishStars.splice(i, 1);
            } else if (ws.life <= 0) {
              this.wishStars.splice(i, 1);
            }
          }
        } else if (moon.id === 'velvet') {
          // Slow all incoming enemy & boss projectiles by 28%
          if (Array.isArray(g.enemyProjectiles)) {
            for (let i = 0; i < g.enemyProjectiles.length; i++) {
              const ep = g.enemyProjectiles[i];
              if (!ep._mmCalm) {
                ep._mmCalm = true;
                ep.vx *= 0.72;
                ep.vy *= 0.72;
              }
            }
          }
        }
      }
    },

    // ---------------------------------------------------------------------
    // WORLD-SPACE DRAWING (Secret Alcoves & Falling Wish-Stars)
    // ---------------------------------------------------------------------
    drawWorld(g, ctx, t) {
      if (!g || !g.level) return;
      const camX = g.camera ? g.camera.x : 0;
      const viewL = camX - 160;
      const viewR = camX + (g.viewW || 1280) + 160;
      const p = g.player;
      const key = typeof g.promptKey === 'function' ? g.promptKey() : '[E]';

      ctx.save();

      // 1. Secret Alcove / Cracked Wall (visible from first visit!)
      const alc = this.activeAlcove;
      if (alc && alc.x >= viewL && alc.x <= viewR) {
        const opened = !!store.openedSecrets[alc.id];
        const meta = LOCK_META[alc.cfg.lock];
        ctx.save();
        ctx.translate(alc.x, alc.y);

        if (opened) {
          // Permanently open recessed starlight chamber + glowing Lore Scroll
          ctx.fillStyle = '#0c0820';
          ctx.strokeStyle = '#ffd54a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-24, -56, 48, 56, [22, 22, 0, 0]);
          ctx.fill();
          ctx.stroke();
          // Floating lore scroll inside
          const bob = Math.sin(t * 3.2) * 3;
          ctx.fillStyle = '#fff3d6';
          ctx.fillRect(-9, -34 + bob, 18, 12);
          ctx.strokeStyle = '#ffd54a';
          ctx.strokeRect(-9, -34 + bob, 18, 12);
          if (!alc.restUsed) {
            ctx.fillStyle = '#7cf7ff';
            ctx.beginPath();
            ctx.arc(0, -45 + bob, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Softly shimmering sealed / cracked wall
          ctx.fillStyle = '#1b1433';
          ctx.strokeStyle = meta.color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(-24, -58, 48, 58, [18, 18, 2, 2]);
          ctx.fill();
          ctx.stroke();

          // Shimmering fracture lines
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = 0.55 + Math.sin(t * 4) * 0.25;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-6, -54); ctx.lineTo(4, -36); ctx.lineTo(-8, -18); ctx.lineTo(3, -4);
          ctx.moveTo(4, -36); ctx.lineTo(14, -26);
          ctx.stroke();
          ctx.globalAlpha = 1;

          // Lock tag badge
          ctx.font = '800 9px "Trebuchet MS", sans-serif';
          const tw = ctx.measureText(meta.label.toUpperCase()).width + 12;
          ctx.fillStyle = 'rgba(10, 8, 28, 0.88)';
          ctx.strokeStyle = meta.color;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(-tw * 0.5, -76, tw, 15, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = meta.color;
          ctx.textAlign = 'center';
          ctx.fillText(meta.label.toUpperCase(), 0, -65.5);
        }
        ctx.restore();

        if (p && Math.hypot(p.x - alc.x, p.y - alc.y) < 74 && typeof g.queueLabel === 'function') {
          const prompt = opened
            ? (key + ' Read ' + alc.cfg.name + ' Lore' + (alc.restUsed ? '' : ' & Rest'))
            : (key + ' ' + alc.cfg.name + ' (' + meta.label + ')');
          g.queueLabel(ctx, prompt, alc.x, alc.y - 84);
        }
      }

      // 2. Starfall Night Falling Wish-Stars
      for (let i = 0; i < this.wishStars.length; i++) {
        const ws = this.wishStars[i];
        if (ws.x < viewL || ws.x > viewR) continue;
        if (!ws.landed) {
          ctx.strokeStyle = '#7cf7ff';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(ws.x, ws.y);
          ctx.lineTo(ws.x + 24, ws.y - 32);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffd54a';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + t * 2.5;
          const r = k % 2 === 0 ? 11 : 4.5;
          const px = ws.x + Math.cos(a) * r;
          const py = ws.y + Math.sin(a) * r;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    },

    drawOverlay(g, ctx, w, h, t) {
      if (!g || g.mode !== 'playing' || !this.activeMoon || g.graphicsLow) return;
      if (this.activeMoon.id === 'velvet') {
        ctx.save();
        ctx.fillStyle = 'rgba(26, 12, 54, 0.12)';
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
  };

  window.SecretsMastery = SM;

  // -----------------------------------------------------------------------
  // 3. WIZARD WARDROBE & LUMI SKIN VISUAL HOOKS (Flat Vector, Eco-Safe)
  // -----------------------------------------------------------------------
  if (typeof Player !== 'undefined' && Player.prototype && typeof Player.prototype.draw === 'function') {
    const origPlayerDraw = Player.prototype.draw;
    Player.prototype.draw = function (ctx, t) {
      const res = origPlayerDraw.apply(this, arguments);
      const theme = WARDROBES.find(function (w) { return w.id === store.wardrobe; });
      if (!theme || theme.id === 'classic') return res;

      const sc = typeof this.getScale === 'function' ? this.getScale() : 1;
      const dir = this.facing || 1;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.scale(sc, sc);

      // Styled cloak trim & hem band
      ctx.strokeStyle = theme.trim;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-11, -6);
      ctx.quadraticCurveTo(0, -2, 11, -6);
      ctx.stroke();

      // Hat band accent
      const hb = this.hatBounce || 0;
      ctx.strokeStyle = theme.trim;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-12, -37 + hb);
      ctx.lineTo(12, -37 + hb);
      ctx.stroke();

      // Flowing wardrobe scarf / aurora ribbon when moving
      if (Math.abs(this.vx || 0) > 35) {
        const wave = Math.sin((t || 0) * 10) * 4;
        ctx.strokeStyle = theme.trim;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-dir * 8, -22);
        ctx.quadraticCurveTo(-dir * 18, -20 + wave, -dir * 26, -15 - wave);
        ctx.stroke();

        ctx.fillStyle = theme.spark;
        ctx.beginPath();
        ctx.arc(-dir * 24, -17 - wave, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return res;
    };
  }

  if (typeof FairyLumi !== 'undefined' && FairyLumi.prototype && typeof FairyLumi.prototype.draw === 'function') {
    const origLumiDraw = FairyLumi.prototype.draw;
    FairyLumi.prototype.draw = function (ctx, t, glowBuff) {
      const skin = store.lumiSkin || 'default';
      if (skin === 'default') return origLumiDraw.apply(this, arguments);

      ctx.save();
      ctx.translate(this.x, this.y);
      const rad = glowBuff ? 15 : 11;

      if (skin === 'moth') {
        const flap = Math.sin(t * 11) * 4.5;
        ctx.fillStyle = 'rgba(226, 194, 255, 0.24)';
        ctx.beginPath(); ctx.arc(0, 0, rad + 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2c2ff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(-7, -1 + flap * 0.35, 8, 5.5, -0.35, 0, Math.PI * 2);
        ctx.ellipse(7, -1 + flap * 0.35, 8, 5.5, 0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3b2459';
        ctx.beginPath(); ctx.ellipse(0, 0, 2.8, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffd54a';
        ctx.beginPath();
        ctx.moveTo(-1, -6); ctx.lineTo(-4, -11);
        ctx.moveTo(1, -6);  ctx.lineTo(4, -11);
        ctx.stroke();
      } else if (skin === 'lantern') {
        const sway = Math.sin(t * 4.5) * 2.5;
        ctx.fillStyle = 'rgba(255, 208, 122, 0.24)';
        ctx.beginPath(); ctx.arc(0, 0, rad + 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3d2224';
        ctx.strokeStyle = '#ffd07a';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(-6.5, -8, 13, 16, 4.5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff3d6';
        ctx.fillRect(-4, -5, 8, 10);
        ctx.strokeStyle = '#ff6e9c';
        ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(sway, 15); ctx.stroke();
      } else if (skin === 'phoenix') {
        const flap = Math.sin(t * 12) * 5;
        ctx.fillStyle = 'rgba(201, 107, 255, 0.24)';
        ctx.beginPath(); ctx.arc(0, 0, rad + 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c96bff';
        ctx.strokeStyle = '#ffd54a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-2, 0); ctx.lineTo(-14, -6 + flap); ctx.lineTo(-9, 5); ctx.closePath();
        ctx.moveTo(2, 0);  ctx.lineTo(14, -6 + flap);  ctx.lineTo(9, 5);  ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffd54a';
        ctx.beginPath(); ctx.arc(0, -1, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ff8a3d';
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(Math.sin(t * 9) * 3, 12); ctx.stroke();
      }
      ctx.restore();
    };
  }

  // -----------------------------------------------------------------------
  // 4. UI: MAP 3-STAR BADGES, WARDROBE MODAL, PAUSE BUTTON & LANTERN MOON CARD
  // -----------------------------------------------------------------------
  function ensureStyles() {
    if (document.getElementById('secrets-mastery-style')) return;
    const st = document.createElement('style');
    st.id = 'secrets-mastery-style';
    st.textContent = [
      '.sm-star-row { display: flex; align-items: center; gap: 6px; margin-top: 5px; font-size: 11px; font-weight: 800; }',
      '.sm-star { color: rgba(160, 155, 200, 0.35); }',
      '.sm-star.on { color: #ffd54a; }',
      '.sm-star-labels { font-size: 9.5px; color: #a9c6de; font-weight: 700; }',
      '.sm-map-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; padding: 8px 11px; border-radius: 11px; background: #161038; border: 1.4px solid #ffd54a; font-size: 11.5px; }',
      '.sm-moon-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 800; background: rgba(14, 10, 42, 0.88); border: 1.2px solid #ffd54a; color: #fff6cc; white-space: nowrap; }',
      '.sm-lantern-moon { background: #191240; border: 1.4px solid #ffd54a; border-radius: 10px; padding: 8px 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }',
      '#wardrobe-overlay { position: absolute; inset: 0; z-index: 56; display: none; align-items: center; justify-content: center; padding: 12px; background: rgba(6, 4, 18, 0.82); font-family: var(--font-ui, "Trebuchet MS", sans-serif); }',
      '#wardrobe-overlay.active { display: flex; }',
      '.sm-modal { width: min(94vw, 590px); max-height: min(86vh, 500px); display: flex; flex-direction: column; overflow: hidden; background: #100c29; border: 1.8px solid #ffd54a; border-radius: 14px; color: #f4f9ff; }',
      '.sm-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px; background: #1c1442; border-bottom: 1px solid rgba(255, 213, 74, 0.25); }',
      '.sm-tabs { display: flex; gap: 6px; padding: 8px 14px 0; }',
      '.sm-tab { flex: 1; padding: 6px 8px; border-radius: 9px 9px 0 0; border: 1px solid rgba(155, 130, 225, 0.35); border-bottom: none; background: #171136; color: #b8cde0; font-size: 11px; font-weight: 800; cursor: pointer; }',
      '.sm-tab.active { background: #261b54; color: #fff6cc; border-color: #ffd54a; }',
      '.sm-body { padding: 10px 14px 14px; overflow-y: auto; -webkit-overflow-scrolling: touch; }',
      '.sm-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 9px; }',
      '.sm-card { background: #181238; border: 1.4px solid rgba(124, 247, 255, 0.32); border-radius: 11px; padding: 9px 10px; display: flex; flex-direction: column; gap: 5px; }',
      '.sm-card.eq { border-color: #7dff9b; }',
      '.sm-card.locked { opacity: 0.65; }',
      '.sm-btn { margin-top: auto; padding: 6px 10px; min-height: 30px; border-radius: 8px; border: 1.3px solid #ffd54a; background: #2a1f4d; color: #fff6cc; font-size: 11px; font-weight: 800; cursor: pointer; touch-action: manipulation; }',
      '.sm-btn.on { border-color: #7dff9b; background: #18422b; color: #eaffdc; }',
      '.sm-btn:disabled { opacity: 0.42; cursor: default; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  let cachedMoonPill = null;
  let lastMoonPillKey = '';
  function injectMoonPill(g) {
    const bar = document.getElementById('buffs-bar');
    if (!bar) return;
    const m = SM.activeMoon;
    const nextKey = m ? m.id : '';
    if (nextKey === lastMoonPillKey && ((nextKey && cachedMoonPill && cachedMoonPill.parentNode === bar) || (!nextKey && (!cachedMoonPill || !cachedMoonPill.parentNode)))) return;
    lastMoonPillKey = nextKey;
    ensureStyles();
    if (!m) {
      if (cachedMoonPill && cachedMoonPill.parentNode) cachedMoonPill.remove();
      return;
    }
    if (!cachedMoonPill) {
      cachedMoonPill = document.createElement('span');
      cachedMoonPill.className = 'sm-moon-pill';
    }
    cachedMoonPill.style.borderColor = m.color;
    cachedMoonPill.style.color = m.color;
    cachedMoonPill.title = m.desc;
    cachedMoonPill.textContent = m.icon + ' ' + m.name;
    if (cachedMoonPill.parentNode !== bar) bar.appendChild(cachedMoonPill);
  }

  function ensureWardrobeModal() {
    if (modalEl) return modalEl;
    ensureStyles();
    const host = document.getElementById('game-container') || document.body;
    modalEl = document.createElement('div');
    modalEl.id = 'wardrobe-overlay';
    modalEl.setAttribute('role', 'dialog');
    modalEl.innerHTML = [
      '<div class="sm-modal">',
      '  <div class="sm-head">',
      '    <div>',
      '      <div style="font-size:15px;font-weight:800;color:#fff6cc;">✦ Wardrobe, Lumi Skins &amp; Secrets</div>',
      '      <div id="sm-sub" style="font-size:10.5px;color:#b9d9f2;margin-top:2px;"></div>',
      '    </div>',
      '    <button type="button" class="neon-btn small magenta" id="btn-sm-close">Close</button>',
      '  </div>',
      '  <div class="sm-tabs">',
      '    <button type="button" class="sm-tab active" id="smtab-ward">Wizard Wardrobe</button>',
      '    <button type="button" class="sm-tab" id="smtab-lumi">Lumi Skins</button>',
      '    <button type="button" class="sm-tab" id="smtab-sec">16 Secrets &amp; Lore</button>',
      '  </div>',
      '  <div class="sm-body" id="sm-body"></div>',
      '</div>'
    ].join('');
    host.appendChild(modalEl);

    modalSubEl = modalEl.querySelector('#sm-sub');
    modalBodyEl = modalEl.querySelector('#sm-body');
    tabWardEl = modalEl.querySelector('#smtab-ward');
    tabLumiEl = modalEl.querySelector('#smtab-lumi');
    tabSecEl = modalEl.querySelector('#smtab-sec');

    modalEl.querySelector('#btn-sm-close').addEventListener('click', closeWardrobe);
    modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeWardrobe(); });
    tabWardEl.addEventListener('click', function () { activeTab = 'wardrobe'; renderWardrobe(); });
    tabLumiEl.addEventListener('click', function () { activeTab = 'lumi'; renderWardrobe(); });
    tabSecEl.addEventListener('click', function () { activeTab = 'secrets'; renderWardrobe(); });
    return modalEl;
  }

  function openWardrobe(g, startTab) {
    liveGame = g || liveGame;
    if (!liveGame) return;
    ensureWardrobeModal();
    activeTab = startTab || 'wardrobe';
    const po = document.getElementById('pause-overlay');
    if (po) po.classList.remove('active');
    const mo = document.getElementById('map-overlay');
    if (mo) mo.classList.remove('active');
    liveGame.mode = 'wardrobe';
    renderWardrobe();
    modalEl.classList.add('active');
  }

  function closeWardrobe() {
    if (!modalEl || !modalEl.classList.contains('active')) return;
    modalEl.classList.remove('active');
    if (liveGame && liveGame.mode === 'wardrobe') liveGame.mode = 'playing';
  }

  function renderWardrobe() {
    if (!modalBodyEl || !liveGame) return;
    const totalStars = SM.getTotalStars();
    const maxStars = (typeof LEVEL_ORDER !== 'undefined' ? LEVEL_ORDER.length : 67) * 3;
    const foundSecrets = Object.keys(store.openedSecrets || {}).length;

    modalSubEl.textContent = 'Mastery Stars: ' + totalStars + ' / ' + maxStars + ' ★  •  Secret Alcoves Found: ' + foundSecrets + ' / 16';
    tabWardEl.classList.toggle('active', activeTab === 'wardrobe');
    tabLumiEl.classList.toggle('active', activeTab === 'lumi');
    tabSecEl.classList.toggle('active', activeTab === 'secrets');

    let html = '<div class="sm-grid">';
    if (activeTab === 'wardrobe') {
      for (let i = 0; i < WARDROBES.length; i++) {
        const w = WARDROBES[i];
        const unlocked = totalStars >= w.stars;
        const eq = store.wardrobe === w.id;
        html += '<div class="sm-card ' + (eq ? 'eq' : (unlocked ? '' : 'locked')) + '">';
        html += '<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="color:' + w.trim + ';">' + w.name + '</strong><span style="font-size:10px;color:#ffd54a;">' + (w.stars ? (w.stars + ' ★') : 'Starter') + '</span></div>';
        html += '<div style="font-size:11px;color:#d6e8f8;">' + w.desc + '</div>';
        html += '<button type="button" class="sm-btn ' + (eq ? 'on' : '') + '" data-eq-ward="' + w.id + '" ' + (unlocked ? '' : 'disabled') + '>' + (eq ? '✓ Equipped' : (unlocked ? 'Wear Cloak' : ('Need ' + w.stars + ' ★'))) + '</button>';
        html += '</div>';
      }
    } else if (activeTab === 'lumi') {
      for (let i = 0; i < LUMI_SKINS.length; i++) {
        const ls = LUMI_SKINS[i];
        const unlocked = totalStars >= ls.stars;
        const eq = store.lumiSkin === ls.id;
        html += '<div class="sm-card ' + (eq ? 'eq' : (unlocked ? '' : 'locked')) + '">';
        html += '<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="color:' + ls.color + ';">' + ls.name + '</strong><span style="font-size:10px;color:#ffd54a;">' + (ls.stars ? (ls.stars + ' ★') : 'Starter') + '</span></div>';
        html += '<div style="font-size:11px;color:#d6e8f8;">' + ls.desc + '</div>';
        html += '<button type="button" class="sm-btn ' + (eq ? 'on' : '') + '" data-eq-lumi="' + ls.id + '" ' + (unlocked ? '' : 'disabled') + '>' + (eq ? '✓ Active Skin' : (unlocked ? 'Equip Skin' : ('Need ' + ls.stars + ' ★'))) + '</button>';
        html += '</div>';
      }
    } else {
      const ids = Object.keys(SECRET_ALCOVES);
      for (let i = 0; i < ids.length; i++) {
        const lid = ids[i];
        const sc = SECRET_ALCOVES[lid];
        const meta = LOCK_META[sc.lock];
        const opened = !!store.openedSecrets[lid];
        const lvName = (typeof LEVELS !== 'undefined' && LEVELS[lid]) ? LEVELS[lid].name : lid;
        html += '<div class="sm-card ' + (opened ? 'eq' : 'locked') + '">';
        html += '<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="color:' + (opened ? '#ffd54a' : meta.color) + ';">Ch.' + sc.ch + ': ' + sc.name + '</strong><span style="font-size:9.5px;color:' + (opened ? '#9effb3' : '#c8c0e6') + ';">' + (opened ? 'Opened' : meta.label) + '</span></div>';
        html += '<div style="font-size:10.5px;color:#b9d9f2;">' + lvName + '</div>';
        html += '<div style="font-size:10.8px;color:#e6f2fc;line-height:1.3;">' + (opened ? ('"' + sc.lore + '"') : ('Hint: ' + meta.hint)) + '</div>';
        html += '</div>';
      }
    }
    html += '</div>';
    modalBodyEl.innerHTML = html;

    modalBodyEl.querySelectorAll('[data-eq-ward]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        store.wardrobe = btn.getAttribute('data-eq-ward');
        saveStore(store);
        if (liveGame && liveGame.audio && liveGame.audio.playPickup) liveGame.audio.playPickup(true);
        renderWardrobe();
      });
    });
    modalBodyEl.querySelectorAll('[data-eq-lumi]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        store.lumiSkin = btn.getAttribute('data-eq-lumi');
        saveStore(store);
        if (liveGame && liveGame.audio && liveGame.audio.playPickup) liveGame.audio.playPickup(true);
        renderWardrobe();
      });
    });
  }

  function decorateMapModal(g) {
    ensureStyles();
    const body = document.getElementById('map-modal-body');
    if (!body || !g) return;
    SM.syncClearedBackfill(g);

    const total = SM.getTotalStars();
    const max = (typeof LEVEL_ORDER !== 'undefined' ? LEVEL_ORDER.length : 67) * 3;
    const foundSec = Object.keys(store.openedSecrets || {}).length;

    // Top Mastery & Wardrobe Banner
    if (!body.querySelector('.sm-map-bar')) {
      const bar = document.createElement('div');
      bar.className = 'sm-map-bar';
      bar.innerHTML = '<div><strong style="color:#ffd54a;">★ Mastery: ' + total + ' / ' + max + '</strong> <span style="color:#b9d9f2;margin-left:8px;">Secrets: ' + foundSec + '/16</span></div>'
        + '<button type="button" class="sm-btn" id="btn-map-wardrobe" style="margin:0;">✦ Wardrobe &amp; Lumi</button>';
      body.insertBefore(bar, body.firstChild);
      bar.querySelector('#btn-map-wardrobe').addEventListener('click', function () {
        openWardrobe(g, 'wardrobe');
      });
    }

    // Add 3-Star Medal Strip to every level card in Map Modal
    body.querySelectorAll('[data-travel]').forEach(function (btn) {
      const lid = btn.getAttribute('data-travel');
      const card = btn.closest('.item-card');
      if (!lid || !card || card.querySelector('.sm-star-row')) return;
      const st = SM.getLevelStars(lid);
      const secTag = SECRET_ALCOVES[lid] ? (store.openedSecrets[lid] ? ' • 🗝 Secret Found' : ' • 🔒 Secret') : '';
      const row = document.createElement('div');
      row.className = 'sm-star-row';
      row.innerHTML =
        '<span class="sm-star ' + (st.c ? 'on' : '') + '" title="Realm Cleared">★</span>' +
        '<span class="sm-star ' + (st.s ? 'on' : '') + '" title="All Collectibles & Runes">★</span>' +
        '<span class="sm-star ' + (st.u ? 'on' : '') + '" title="Untouched / Harmony Clear">★</span>' +
        '<span class="sm-star-labels">' + (st.c ? 'Cleared' : 'Unclear') + (st.s ? ' • Seeker' : '') + (st.u ? ' • Untouched' : '') + secTag + '</span>';
      card.insertBefore(row, btn);
    });
  }

  function ensurePauseWardrobeBtn() {
    if (document.getElementById('btn-pause-wardrobe')) return;
    const ref = document.getElementById('btn-replay-tut');
    if (!ref || !ref.parentNode) return;
    const btn = document.createElement('button');
    btn.id = 'btn-pause-wardrobe';
    btn.className = 'neon-btn small';
    btn.textContent = 'Wardrobe & Lumi';
    ref.parentNode.appendChild(btn);
    btn.addEventListener('click', function () {
      if (liveGame) openWardrobe(liveGame, 'wardrobe');
    });
  }

  // Inject Active Moon Phase Card + 10G Shift button into Realm Guide Lantern Modal
  function injectMoonIntoLanternModal() {
    const modal = document.getElementById('realm-lantern-modal');
    const body = document.getElementById('rl-body');
    if (!modal || (!modal.classList.contains('visible') && !modal.classList.contains('active')) || !body || !SM.activeMoon) return; /* audit-fix-v1 */
    ensureStyles();

    let card = body.querySelector('.sm-lantern-moon');
    if (!card) {
      card = document.createElement('div');
      card.className = 'sm-lantern-moon';
      body.insertBefore(card, body.firstChild);
    }
    const m = SM.activeMoon;
    card.style.borderColor = m.color;
    card.innerHTML =
      '<div style="flex:1;min-width:160px;"><div style="font-size:11.5px;font-weight:800;color:' + m.color + ';">' + m.icon + ' Active Moon Phase: ' + m.name + '</div>' +
      '<div style="font-size:10.5px;color:#d6e8f8;margin-top:2px;">' + m.desc + '</div></div>' +
      '<button type="button" class="sm-btn" id="btn-shift-moon" style="margin:0;flex-shrink:0;">Shift Moon (10G)</button>';

    const shiftBtn = card.querySelector('#btn-shift-moon');
    if (shiftBtn) {
      shiftBtn.disabled = !(liveGame && (liveGame.gold || 0) >= 10);
      shiftBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (liveGame && SM.shiftMoonPhase(liveGame)) {
          injectMoonIntoLanternModal();
        }
      });
    }
  }

  function bindLanternObserver() {
    if (lanternObsBound || typeof MutationObserver === 'undefined') return;
    const modal = document.getElementById('realm-lantern-modal');
    if (!modal) return;
    lanternObsBound = true;
    new MutationObserver(injectMoonIntoLanternModal).observe(modal, { attributes: true, attributeFilter: ['class'] });
  }

  // -----------------------------------------------------------------------
  // 5. SAFE ENGINE HOOKS (Zero edits to js/game.js)
  // -----------------------------------------------------------------------
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origLoad = Game.prototype.loadLevel;
    if (typeof origLoad === 'function') {
      Game.prototype.loadLevel = function () {
        liveGame = this;
        const res = origLoad.apply(this, arguments);
        SM.onLevelLoaded(this);
        return res;
      };
    }

    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function (rawDt) {
        liveGame = this;
        bindLanternObserver();
        const res = origUpdate.apply(this, arguments);
        SM.update(this, typeof rawDt === 'number' ? Math.min(rawDt, 0.05) : 0.016);
        return res;
      };
    }

    const origHurt = Game.prototype.hurtPlayer;
    if (typeof origHurt === 'function') {
      Game.prototype.hurtPlayer = function () {
        const preHp = this.player ? this.player.hp : 0;
        const res = origHurt.apply(this, arguments);
        // Only mark run damaged if actual HP dropped (Frost Shield / Ward / Steam Veil preserve Untouched!)
        if (this.player && this.player.hp < preHp) {
          SM.runDamaged = true;
        }
        return res;
      };
    }

    const origHasNear = Game.prototype.hasNearbyInteract;
    if (typeof origHasNear === 'function') {
      Game.prototype.hasNearbyInteract = function () {
        if (this.mode === 'playing' && this.player && SM.activeAlcove) {
          if (Math.hypot(this.player.x - SM.activeAlcove.x, this.player.y - SM.activeAlcove.y) < 74) return true;
        }
        return origHasNear.apply(this, arguments);
      };
    }

    const origInteract = Game.prototype.handleInteract;
    if (typeof origInteract === 'function') {
      Game.prototype.handleInteract = function () {
        if (SM.tryAlcoveInteract(this)) return;
        // Award Untouched Clear when replaying an already-cleared realm and interacting with the portal!
        const pt = this.level && this.level.portal;
        if (this.mode === 'playing' && pt && this.player && Math.hypot(this.player.x - pt.x, this.player.y - pt.y) < 92) {
          const bossDone = !this.miniBoss || this.miniBoss.defeated;
          if (bossDone && !SM.runDamaged) {
            SM.awardStar(this, this.level.id, 'u', 'UNTOUCHED CLEAR STAR!');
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
        decorateMapModal(this);
        return res;
      };
    }

    const origPause = Game.prototype.togglePause;
    if (typeof origPause === 'function') {
      Game.prototype.togglePause = function () {
        if (this.mode === 'wardrobe') {
          closeWardrobe();
          return;
        }
        const res = origPause.apply(this, arguments);
        if (this.mode === 'paused') ensurePauseWardrobeBtn();
        return res;
      };
    }
  }

  // Keep Moon Phase pill inside #buffs-bar
  if (typeof UIManager !== 'undefined' && UIManager.prototype) {
    const origUpdateBuffs = UIManager.prototype.updateBuffs;
    if (typeof origUpdateBuffs === 'function') {
      UIManager.prototype.updateBuffs = function () {
        const res = origUpdateBuffs.apply(this, arguments);
        if (liveGame) injectMoonPill(liveGame);
        return res;
      };
    }
    const origSync = UIManager.prototype.syncHUD;
    if (typeof origSync === 'function') {
      UIManager.prototype.syncHUD = function () {
        const res = origSync.apply(this, arguments);
        if (liveGame) injectMoonPill(liveGame);
        return res;
      };
    }
  }

  // Chain into BiomeVariety world & overlay passes
  if (window.BiomeVariety) {
    const origDrawWorld = window.BiomeVariety.drawWorld;
    window.BiomeVariety.drawWorld = function (g, ctx, t) {
      if (origDrawWorld) origDrawWorld.call(this, g, ctx, t);
      SM.drawWorld(g, ctx, t);
    };
    const origDrawOver = window.BiomeVariety.drawOverlay;
    window.BiomeVariety.drawOverlay = function (g, ctx, w, h, t) {
      if (origDrawOver) origDrawOver.call(this, g, ctx, w, h, t);
      SM.drawOverlay(g, ctx, w, h, t);
    };
  }

  // Reset Save cleanup
  document.addEventListener('click', function (e) {
    const btn = e.target && e.target.closest && e.target.closest('#btn-reset-save');
    if (btn && liveGame && liveGame.resetConfirmArmed) {
      store.openedSecrets = {}; store.stars = {}; store.wardrobe = 'classic';
      store.lumiSkin = 'default'; store.moonCounter = 0;
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    }
  }, true);
})();
