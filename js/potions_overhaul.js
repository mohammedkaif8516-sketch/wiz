'use strict';

// =========================================================================
// POTIONS OVERHAUL:
// 1) Multi-Category Potion Filter UI (All / Damage / Healing / Shield /
//    Speed / Mana / Flight / Time / Transform / Boss & Rescue / Utility)
//    showing ALL potions regardless of whether currently owned/drinkable.
// 2) 16 New Potions across 4 Packs (Combat, Transform, Boss-Rescue, Economy)
//    with full mechanics, visuals, HUD buff timers & Apprentice Lyra support.
// =========================================================================

(function initPotionsOverhaul() {
  const EXTRA_SAVE_KEY = 'hatchery_potions_overhaul_v1';

  function loadExtraState() {
    try {
      const raw = localStorage.getItem(EXTRA_SAVE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { cauldronLuck: false };
  }

  function saveExtraState(st) {
    try {
      localStorage.setItem(EXTRA_SAVE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  // -----------------------------------------------------------------------
  // 1. 16 NEW POTION DEFINITIONS (4 PACKS)
  // -----------------------------------------------------------------------
  const NEW_POTIONS = {
    // Pack 1: Spell-Twisting & Combat
    echoTwinElixir: {
      id: 'echoTwinElixir', name: 'Echo Twin Elixir', color: '#e85cff',
      duration: 25, pack: 'combat',
      ingredients: ['fireBlossom', 'frostPetal', 'moonDew'],
      cats: ['damage', 'transform'],
      desc: '25s: Spawns a glowing clone behind you that mirrors every projectile spell for free!'
    },
    prismRicochetBrew: {
      id: 'prismRicochetBrew', name: 'Prism Ricochet Brew', color: '#5ef2ff',
      duration: 30, pack: 'combat',
      ingredients: ['frostPetal', 'stormFeather', 'stormFeather'],
      cats: ['damage', 'transform'],
      desc: '30s: Spells turn into rainbow beams that bounce off platforms & walls up to 3 times.'
    },
    starlightSentinelTonic: {
      id: 'starlightSentinelTonic', name: 'Starlight Sentinel Tonic', color: '#ffe57f',
      duration: 32, pack: 'combat',
      ingredients: ['dragonScale', 'glowmoss', 'moonDew'],
      cats: ['damage', 'boss'],
      desc: '32s: 3 orbiting starlight orbs auto-zap nearby foes, boss crystals, pylons & prisons.'
    },
    mirrorWardDraught: {
      id: 'mirrorWardDraught', name: 'Mirror Ward Draught', color: '#ccefff',
      duration: 28, pack: 'combat',
      ingredients: ['frostPetal', 'frostPetal', 'moonDew'],
      cats: ['shield', 'damage', 'boss'],
      desc: '28s: Crystalline mirror bubble reflects incoming enemy & boss shots right back!'
    },
    vampireRootNectar: {
      id: 'vampireRootNectar', name: 'Vampire Root Nectar', color: '#ff5277',
      duration: 30, pack: 'combat',
      ingredients: ['fireBlossom', 'glowmoss', 'moonDew'],
      cats: ['healing', 'damage'],
      desc: '30s: Every 5 spell hits on foes or bosses drains a glowing orb to heal +1 Heart.'
    },

    // Pack 2: Transformations & Physics
    titanGrowthBrew: {
      id: 'titanGrowthBrew', name: 'Titan Growth Brew', color: '#ff9100',
      duration: 22, pack: 'transform',
      ingredients: ['fireBlossom', 'fireBlossom', 'moonDew'],
      cats: ['transform', 'damage', 'shield'],
      desc: '22s: Grow 1.65x larger with +1 spell dmg, wind immunity & heavy landing shockwaves!'
    },
    bouncyJellyDraught: {
      id: 'bouncyJellyDraught', name: 'Bouncy Jelly Draught', color: '#6eff7a',
      duration: 26, pack: 'transform',
      ingredients: ['glowmoss', 'glowmoss', 'moonDew'],
      cats: ['transform', 'speed', 'damage'],
      desc: '26s: High springy bounces & stomp safely on top of enemies and bosses for heavy damage!'
    },
    phantomMistVial: {
      id: 'phantomMistVial', name: 'Phantom Mist Vial', color: '#a855f7',
      duration: 20, pack: 'transform',
      ingredients: ['frostPetal', 'frostPetal', 'glowmoss'],
      cats: ['transform', 'shield'],
      desc: '20s: Turn into smoky violet mist and phase cleanly through monsters & projectiles.'
    },
    moonstepZeroGTonic: {
      id: 'moonstepZeroGTonic', name: 'Moonstep Zero-G Tonic', color: '#b8c4ff',
      duration: 28, pack: 'transform',
      ingredients: ['glowmoss', 'stormFeather', 'stormFeather'],
      cats: ['transform', 'speed'],
      desc: '28s: Floaty lunar low-gravity with glowing boot ripples for effortless high climbs.'
    },

    // Pack 3: Boss-Arena & Rescue Utility
    wardenBreakerBrew: {
      id: 'wardenBreakerBrew', name: 'Warden-Breaker Brew', color: '#00e5ff',
      duration: 25, pack: 'boss',
      ingredients: ['dragonScale', 'fireBlossom', 'frostPetal'],
      cats: ['boss', 'damage'],
      desc: '25s: 2x damage to NPC prisons, Drain Pylons, Conduits & Boss Crystals + pauses NPC drain!'
    },
    decoyLanternBrew: {
      id: 'decoyLanternBrew', name: 'Decoy Lantern Brew', color: '#ffd54a',
      duration: 18, pack: 'boss',
      ingredients: ['fireBlossom', 'frostPetal', 'glowmoss'],
      cats: ['boss', 'shield'],
      desc: '18s: Places a golden wizard hologram that draws enemy & boss aggro away from you.'
    },
    sealSeekerPhial: {
      id: 'sealSeekerPhial', name: 'Seal-Seeker Phial', color: '#26f7fd',
      duration: 40, pack: 'boss',
      ingredients: ['dragonScale', 'frostPetal', 'moonDew'],
      cats: ['boss', 'utility'],
      desc: '40s: Stardust ribbon guides you to the nearest Seal Rune, Dragon Egg, or Diamond!'
    },

    // Pack 4: Dragon, Village & Economy
    dragonBondNectar: {
      id: 'dragonBondNectar', name: 'Dragon-Bond Nectar', color: '#ffab40',
      duration: 40, pack: 'economy',
      ingredients: ['dragonScale', 'glowmoss', 'glowmoss'],
      cats: ['utility', 'damage'],
      desc: '40s: Doubles Dragon XP gain, grants +2 XP per kill & halves Dragon Strike cooldown!'
    },
    midasHarvestElixir: {
      id: 'midasHarvestElixir', name: 'Midas Harvest Elixir', color: '#ffd700',
      duration: 30, pack: 'economy',
      ingredients: ['dragonScale', 'dragonScale', 'moonDew'],
      cats: ['utility'],
      desc: '30s: 3x Gold from defeated enemies & instantly resets Living Tree harvest timers!'
    },
    chronoKettleTonic: {
      id: 'chronoKettleTonic', name: 'Chrono-Kettle Tonic', color: '#d580ff',
      duration: 0, pack: 'economy',
      ingredients: ['fireBlossom', 'stormFeather', 'stormFeather'],
      cats: ['utility', 'mana'],
      desc: 'Instant: Immediately resets Apprentice Lyra\'s 80s batch cooldown & restores +35 Mana.'
    },
    cauldronLuckDraught: {
      id: 'cauldronLuckDraught', name: 'Cauldron Luck Draught', color: '#4dff88',
      duration: 0, pack: 'economy',
      ingredients: ['fireBlossom', 'glowmoss', 'glowmoss'],
      cats: ['utility'],
      desc: 'Next Manual Brew: Guarantees a 2x Masterwork yield at Witch Morwenna\'s Cauldron!'
    }
  };

  // Register all 16 new potions into POTION_RECIPES
  if (typeof POTION_RECIPES !== 'undefined' && Array.isArray(POTION_RECIPES)) {
    for (const def of Object.values(NEW_POTIONS)) {
      if (!POTION_RECIPES.some(r => r.id === def.id)) {
        POTION_RECIPES.push({
          id: def.id,
          name: def.name,
          color: def.color,
          ingredients: def.ingredients,
          desc: def.desc
        });
      }
    }
  }

  // -----------------------------------------------------------------------
  // 2. COMPREHENSIVE POTION CATEGORISATION ENGINE (ALL 86 POTIONS)
  // -----------------------------------------------------------------------
  const CATEGORIES = [
    { id: 'all',       label: 'All',          icon: '⚗', color: '#7cf7ff' },
    { id: 'damage',    label: 'Damage',       icon: '⚔', color: '#ff7043' },
    { id: 'lockin',    label: 'Lock-In',      icon: '🎯', color: '#ffab40' },
    { id: 'healing',   label: 'Healing',      icon: '❤', color: '#ff6e9c' },
    { id: 'shield',    label: 'Shield/Cloak', icon: '🛡', color: '#6ce8ff' },
    { id: 'speed',     label: 'Speed/Jump',   icon: '⚡', color: '#ffe066' },
    { id: 'mana',      label: 'Mana',         icon: '✦', color: '#4fc3f7' },
    { id: 'flight',    label: 'Flight',       icon: '🪽', color: '#e0aaff' },
    { id: 'time',      label: 'Time Slow',    icon: '⏳', color: '#ffd54a' },
    { id: 'transform', label: 'Transform',    icon: '✨', color: '#c77dff' },
    { id: 'boss',      label: 'Boss/Rescue',  icon: '🏆', color: '#26f7fd' },
    { id: 'utility',   label: 'Dragon/Util',  icon: '🐉', color: '#7db556' }
  ];

  const CAT_META = {};
  CATEGORIES.forEach(c => { CAT_META[c.id] = c; });

  const EXPLICIT_CATS = {
    // Chapter 1
    healing:      ['healing'],
    glow:         ['transform', 'utility'],
    fire:         ['damage', 'utility'],
    frost:        ['shield', 'mana', 'utility'],
    storm:        ['speed', 'utility'],
    featherfall:  ['speed', 'transform'],
    shrink:       ['transform', 'utility'],
    speed:        ['speed'],
    goldenElixir: ['healing', 'mana', 'shield', 'utility'],
    // Wing Potions
    emberwingDraught:       ['flight', 'speed', 'damage'],
    sylvanMothTonic:        ['flight', 'utility'],
    frostcrystalPinion:     ['flight', 'shield'],
    nightveilWingNectar:    ['flight', 'shield'],
    seraphimSunburstElixir: ['flight', 'mana'],
    // Chapter 2
    magmaBrew:     ['damage', 'utility'],
    astralDraught: ['mana', 'speed', 'utility'],
    venomVial:     ['healing', 'shield', 'utility'],
    eclipseElixir: ['healing', 'mana', 'shield', 'utility'],
    // Chapter 3
    tidalElixir:      ['healing', 'mana', 'utility'],
    chronoTonic:      ['time', 'utility'],
    mirageDraught:    ['shield', 'speed', 'utility'],
    primordialNectar: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 4
    forgeTonic:   ['damage', 'shield', 'utility'],
    nebulaNectar: ['mana', 'speed', 'transform', 'utility'],
    aetherDraft:  ['speed', 'utility'],
    zenithElixir: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 5
    dreamTonic:  ['mana', 'shield', 'utility'],
    prismBrew:   ['damage', 'shield', 'utility'],
    voidDraft:   ['speed', 'utility'],
    nexusElixir: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 6
    horizonBrew:    ['mana', 'shield', 'utility'],
    solarElixir:    ['damage', 'speed', 'utility'],
    quasarDraught:  ['healing', 'shield', 'time', 'utility'],
    infinityNectar: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 7
    borealBrew:  ['healing', 'shield', 'utility'],
    auroraTonic: ['mana', 'speed', 'utility'],
    rimeDraft:   ['damage', 'time', 'utility'],
    zeroElixir:  ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 8
    duneBrew:      ['speed', 'utility'],
    scarabTonic:   ['damage', 'shield', 'utility'],
    oasisDraft:    ['healing', 'mana', 'utility'],
    pharaohElixir: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 9
    voltBrew:        ['mana', 'damage', 'utility'],
    cycloneTonic:    ['speed', 'utility'],
    tempestDraft:    ['healing', 'shield', 'utility'],
    sovereignElixir: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 10
    dawnBrew:      ['healing', 'damage', 'utility'],
    tapestryTonic: ['mana', 'speed', 'utility'],
    radianceDraft: ['shield', 'time', 'utility'],
    genesisElixir: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 11
    umbraBrew:          ['damage', 'shield', 'utility'],
    penumbraTonic:      ['healing', 'mana', 'shield', 'utility'],
    coronaDraft:        ['speed', 'time', 'utility'],
    totalEclipseElixir: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 12
    brambleBrew:     ['damage', 'shield', 'utility'],
    sporeTonic:      ['healing', 'mana', 'shield', 'utility'],
    canopyDraft:     ['speed', 'time', 'utility'],
    worldrootElixir: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 13
    cogworkBrew:      ['damage', 'shield', 'utility'],
    pendulumTonic:    ['healing', 'mana', 'time', 'utility'],
    mainspringDraft:  ['speed', 'shield', 'utility'],
    horologiumElixir: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 14
    obsidianBrew:        ['damage', 'shield', 'utility'],
    plasmaTonic:         ['healing', 'mana', 'shield', 'utility'],
    calderaDraft:        ['speed', 'time', 'utility'],
    calderaThroneElixir: ['healing', 'mana', 'shield', 'boss', 'utility'],
    // Chapter 15
    starlightBrew:    ['damage', 'shield', 'utility'],
    nebulonTonic:     ['healing', 'mana', 'shield', 'utility'],
    celestialDraft:   ['speed', 'time', 'utility'],
    astralApexElixir: ['healing', 'mana', 'shield', 'boss', 'utility']
  };

  function getPotionCategories(rec) {
    if (!rec) return ['utility'];
    if (Array.isArray(rec.cats) && rec.cats.length) return rec.cats;
    if (NEW_POTIONS[rec.id] && NEW_POTIONS[rec.id].cats) return NEW_POTIONS[rec.id].cats;
    if (EXPLICIT_CATS[rec.id]) return EXPLICIT_CATS[rec.id];

    // Automatic fallback classification for any custom/future potion
    const txt = ((rec.name || '') + ' ' + (rec.desc || '')).toLowerCase();
    const out = [];
    if (/damage|power|dmg|burn|spark|zap|stomp|bounce/.test(txt)) out.push('damage');
    if (/heart|heal|restore|full hp|hp/.test(txt)) out.push('healing');
    if (/shield|cloak|aura|invuln|phase|reflect|ward/.test(txt)) out.push('shield');
    if (/speed|jump|glide|feather|gravity|lunar/.test(txt)) out.push('speed');
    if (/mana/.test(txt)) out.push('mana');
    if (/wing|fly|soar|hover/.test(txt)) out.push('flight');
    if (/time|slow|chrono/.test(txt)) out.push('time');
    if (/shrink|grow|titan|jelly|mist|clone|bounce|glow/.test(txt)) out.push('transform');
    if (/boss|overdrive|strike|prison|pylon|conduit|decoy|rune/.test(txt)) out.push('boss');
    if (/hatch|dragon|gold|tree|lyra|masterwork|magnet|egg/.test(txt)) out.push('utility');
    return out.length ? out : ['utility'];
  }

  function injectUIStyles() {
    if (document.getElementById('potions-overhaul-styles')) return;
    const st = document.createElement('style');
    st.id = 'potions-overhaul-styles';
    st.textContent = [
      '.pot-cat-bar { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 1px solid rgba(124, 247, 255, 0.16); }',
      '.pot-cat-chip { display: inline-flex; align-items: center; gap: 4px; padding: 5px 9px; min-height: 30px; border-radius: 999px; border: 1px solid rgba(120, 84, 184, 0.45); background: rgba(12, 9, 36, 0.85); color: #dcebf7; font-family: var(--font-ui); font-size: 11px; font-weight: 700; cursor: pointer; touch-action: manipulation; transition: transform 0.12s ease, border-color 0.15s ease, background 0.15s ease; }',
      '.pot-cat-chip:active { transform: scale(0.95); }',
      '.pot-cat-chip.active { background: rgba(124, 247, 255, 0.22); border-color: #7cf7ff; color: #ffffff; box-shadow: 0 0 10px rgba(124, 247, 255, 0.28); }',
      '.pot-cat-cnt { font-size: 9.5px; opacity: 0.78; padding: 1px 5px; border-radius: 999px; background: rgba(255, 255, 255, 0.1); }',
      '.pot-avail-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }',
      '.pot-avail-group { display: flex; gap: 6px; flex-wrap: wrap; }',
      '.pot-tag-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }',
      '.pot-tag-pill { font-size: 9.5px; font-weight: 800; padding: 1.5px 6px; border-radius: 999px; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.16); letter-spacing: 0.02em; }',
      '.item-card.unowned-pot { opacity: 0.84; border-style: dashed; border-color: rgba(120, 84, 184, 0.42); background: rgba(10, 8, 28, 0.58); }',
      '.pot-ing-line { font-size: 10.5px; margin-top: 5px; color: rgba(210, 228, 244, 0.82); line-height: 1.35; }',
      '.pot-ing-ok { color: #b8ff9e; font-weight: 700; }',
      '.pot-ing-miss { color: #ff9eb5; }',
      '.pot-details-ing { margin-top: 14px; border: 1px solid rgba(74, 184, 196, 0.28); border-radius: 11px; padding: 8px 10px; background: rgba(9, 7, 28, 0.65); }',
      '.pot-details-ing summary { cursor: pointer; font-size: 11.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #4ab8c4; list-style: none; display: flex; justify-content: space-between; align-items: center; }',
      '.pot-luck-banner { padding: 7px 10px; border-radius: 10px; margin-bottom: 10px; background: rgba(77, 255, 136, 0.14); border: 1px solid rgba(77, 255, 136, 0.55); color: #d6ffe2; font-size: 11.5px; font-weight: 800; }',
      'body.is-touch .pot-cat-bar { flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; padding-bottom: 6px; }',
      'body.is-touch .pot-cat-bar::-webkit-scrollbar { display: none; }',
      'body.is-touch .pot-cat-chip { flex-shrink: 0; padding: 4px 8px; min-height: 26px; font-size: 10px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function getIngInfo(id) {
    if (typeof INGREDIENTS !== 'undefined' && INGREDIENTS[id]) return INGREDIENTS[id];
    return { id, name: id, color: '#7cf7ff', cost: 6 };
  }

  function hasAllIngredients(g, rec) {
    const need = {};
    for (const id of rec.ingredients) need[id] = (need[id] || 0) + 1;
    return Object.entries(need).every(([k, v]) => (g.ingredients[k] || 0) >= v);
  }

  function renderIngredientLine(g, rec) {
    const need = {};
    for (const id of rec.ingredients) need[id] = (need[id] || 0) + 1;
    return Object.entries(need).map(([id, req]) => {
      const info = getIngInfo(id);
      const have = g.ingredients[id] || 0;
      const cls = have >= req ? 'pot-ing-ok' : 'pot-ing-miss';
      return '<span class="' + cls + '"><span class="dot-swatch" style="background:' + info.color + ';width:8px;height:8px;margin-right:3px;"></span>' + info.name + (req > 1 ? ' x' + req : '') + ' (' + have + ')</span>';
    }).join(' + ');
  }

  // -----------------------------------------------------------------------
  // 3. RUNTIME MECHANICS STATE FOR ALL 16 NEW POTIONS
  // -----------------------------------------------------------------------
  const BUFF_META = [
    ['echoTwin',          '👥 Echo Twin',      '#e85cff'],
    ['prismRicochet',     '🌈 Ricochet',       '#5ef2ff'],
    ['starlightSentinel', '✦ Sentinels',       '#ffe57f'],
    ['mirrorWard',        '🪞 Mirror Ward',    '#ccefff'],
    ['vampireRoot',       '🩸 Vampire Root',   '#ff5277'],
    ['titanGrowth',       '🗿 Titan 1.65x',    '#ff9100'],
    ['bouncyJelly',       '🟢 Bouncy Jelly',   '#6eff7a'],
    ['phantomMist',       '👻 Phantom Mist',   '#a855f7'],
    ['moonstepZeroG',     '🌙 Moonstep',       '#b8c4ff'],
    ['wardenBreaker',     '🎯 Warden-Breaker', '#00e5ff'],
    ['decoyLantern',      '🏮 Decoy',          '#ffd54a'],
    ['sealSeeker',        '🧭 Seal-Seeker',    '#26f7fd'],
    ['dragonBond',        '🐉 Dragon-Bond 2x', '#ffab40'],
    ['midasHarvest',      '💰 Midas 3x Gold',  '#ffd700']
  ];

  const PotionsOverhaul = {
    state: loadExtraState(),
    selectedCat: 'all',
    availFilter: 'all', // 'all' | 'owned'
    recipeCat: 'all',

    buffs: {
      echoTwin: 0,
      prismRicochet: 0,
      starlightSentinel: 0,
      mirrorWard: 0,
      vampireRoot: 0,
      titanGrowth: 0,
      bouncyJelly: 0,
      phantomMist: 0,
      moonstepZeroG: 0,
      wardenBreaker: 0,
      decoyLantern: 0,
      sealSeeker: 0,
      dragonBond: 0,
      midasHarvest: 0
    },

    // Runtime trackers
    posHistory: [],
    sentinelTimer: 0,
    vampireHits: 0,
    vampireOrbs: [],
    wasGrounded: true,
    phaseToastCd: 0,
    wardenDrainPause: 0,
    lastNpcHp: null,
    lastPrisonHp: null,
    lastPylonHp: null,
    lastCrystalHp: null,
    decoy: null,
    prevEnemyHp: new Map(),
    prevBossHp: null,
    bootRipples: [],
    rainbowHue: 0,

    getCategories: getPotionCategories,

    activate(g, potionId) {
      const def = NEW_POTIONS[potionId];
      if (!def) return false;

      if (potionId === 'echoTwinElixir') {
        this.buffs.echoTwin = def.duration;
        this.posHistory = [];
      } else if (potionId === 'prismRicochetBrew') {
        this.buffs.prismRicochet = def.duration;
      } else if (potionId === 'starlightSentinelTonic') {
        this.buffs.starlightSentinel = def.duration;
        this.sentinelTimer = 0.25;
      } else if (potionId === 'mirrorWardDraught') {
        this.buffs.mirrorWard = def.duration;
      } else if (potionId === 'vampireRootNectar') {
        this.buffs.vampireRoot = def.duration;
        this.vampireHits = 0;
      } else if (potionId === 'titanGrowthBrew') {
        this.buffs.titanGrowth = def.duration;
        if (g.player && g.player.buffs) g.player.buffs.shrink = 0;
      } else if (potionId === 'bouncyJellyDraught') {
        this.buffs.bouncyJelly = def.duration;
      } else if (potionId === 'phantomMistVial') {
        this.buffs.phantomMist = def.duration;
      } else if (potionId === 'moonstepZeroGTonic') {
        this.buffs.moonstepZeroG = def.duration;
      } else if (potionId === 'wardenBreakerBrew') {
        this.buffs.wardenBreaker = def.duration;
        this.wardenDrainPause = 10.0;
      } else if (potionId === 'decoyLanternBrew') {
        this.buffs.decoyLantern = def.duration;
        if (g.player) {
          this.decoy = {
            x: g.player.x + g.player.facing * 26,
            y: g.player.y,
            facing: g.player.facing,
            timer: def.duration,
            maxTimer: def.duration
          };
        }
      } else if (potionId === 'sealSeekerPhial') {
        this.buffs.sealSeeker = def.duration;
      } else if (potionId === 'dragonBondNectar') {
        this.buffs.dragonBond = def.duration;
      } else if (potionId === 'midasHarvestElixir') {
        this.buffs.midasHarvest = def.duration;
        if (Array.isArray(g.livingTrees)) {
          g.livingTrees.forEach(plot => { plot.harvestCooldown = 0; });
          if (g.level && g.level.id === 'level1' && g.addFloatingText) {
            g.addFloatingText(g.player.x, g.player.y - 76, 'LIVING TREES READY TO HARVEST!', '#ffd700');
          }
        }
      } else if (potionId === 'chronoKettleTonic') {
        if (window.WitchApprentice && window.WitchApprentice.state) {
          window.WitchApprentice.state.cooldownUntil = 0;
          try {
            localStorage.setItem('hatchery_witch_apprentice_v1', JSON.stringify(window.WitchApprentice.state));
          } catch (_) {}
        }
        if (g.player) g.player.mana = Math.min(g.player.maxMana || 100, (g.player.mana || 0) + 35);
      } else if (potionId === 'cauldronLuckDraught') {
        this.state.cauldronLuck = true;
        saveExtraState(this.state);
      }

      if (g.ui && g.ui.updateBuffs) g.ui.updateBuffs(g.player.buffs, g.getActiveDragon());
      if (g.showLumiHint) g.showLumiHint(def.name + ': ' + def.desc);
      return true;
    },

    // Runs BEFORE Game.prototype.update so Mirror Ward & Bouncy Jelly intercept hazards first
    preUpdate(g, dt) {
      if (!g || g.mode !== 'playing' || !g.player) return;
      const p = g.player;
      const sc = p.getScale();

      // 1. Mirror Ward: Reflect incoming enemy projectiles before contact damage!
      if (this.buffs.mirrorWard > 0 && Array.isArray(g.enemyProjectiles)) {
        for (let i = g.enemyProjectiles.length - 1; i >= 0; i--) {
          const ep = g.enemyProjectiles[i];
          const d = Math.hypot(p.x - ep.x, (p.y - 22 * sc) - ep.y);
          if (d < 44 * Math.max(1, sc * 0.85)) {
            g.enemyProjectiles.splice(i, 1);
            g.spells.push({
              id: 'mirrorReflect',
              x: ep.x,
              y: ep.y,
              vx: -ep.vx * 1.38,
              vy: -ep.vy * 1.38,
              dmg: 2.5,
              color: '#ccefff',
              life: 1.8,
              bounces: this.buffs.prismRicochet > 0 ? 3 : 0
            });
            if (g.audio && g.audio.playImpact) g.audio.playImpact(false);
            if (g.addFloatingText) g.addFloatingText(ep.x, ep.y - 18, 'REFLECTED!', '#ccefff');
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * Math.PI * 2;
              g.spawnParticle({ x: ep.x, y: ep.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, r: 2.4, color: '#ccefff', life: 0.35 });
            }
          }
        }
      }

      // 2. Bouncy Jelly Stomp: Safely stomp enemies & bosses when falling onto them!
      if (this.buffs.bouncyJelly > 0 && p.vy > 0) {
        if (Array.isArray(g.enemies)) {
          for (const e of g.enemies) {
            if (e.dead) continue;
            if (Math.abs(p.x - e.x) < 34 && p.y >= e.y - 36 && p.y <= e.y + 12) {
              e.hp -= 2.5;
              e.hitFlash = 0.2;
              p.vy = -520;
              p.invuln = Math.max(p.invuln, 0.42);
              p.squashX = 1.35;
              p.squashY = 0.65;
              if (g.audio && g.audio.playJump) g.audio.playJump();
              if (g.addFloatingText) g.addFloatingText(e.x, e.y - 26, 'JELLY STOMP!', '#6eff7a');
              if (e.hp <= 0) {
                e.dead = true;
                const lvState = g.getLevelState(g.level.id);
                if (!lvState.deadEnemies.includes(e.id)) lvState.deadEnemies.push(e.id);
                g.lootDrops.push({ x: e.x, y: e.y - 10, vx: (Math.random() - 0.5) * 110, vy: -240, amount: 3 });
              }
            }
          }
        }
        const b = g.miniBoss;
        if (b && b.active && !b.defeated && Math.abs(p.x - b.x) < 46 && p.y >= b.y - 52 && p.y <= b.y + 10) {
          b.hp = Math.max(1, b.hp - 3);
          b.hitFlash = 0.2;
          p.vy = -560;
          p.invuln = Math.max(p.invuln, 0.5);
          const fill = document.getElementById('boss-fill');
          if (fill) fill.style.width = Math.max(0, (b.hp / b.maxHp) * 100) + '%';
          if (g.audio && g.audio.playImpact) g.audio.playImpact(true);
          if (g.addFloatingText) g.addFloatingText(b.x, b.y - 44, 'BOSS STOMP -3!', '#6eff7a');
        }
      }

      // Snapshot pre-frame HPs for Vampire Root & Warden-Breaker & Dragon-Bond kill XP
      this.prevEnemyHp.clear();
      if (Array.isArray(g.enemies)) {
        for (const e of g.enemies) {
          if (!e.dead) this.prevEnemyHp.set(e.id, e.hp);
        }
      }
      this.prevBossHp = (g.miniBoss && !g.miniBoss.defeated) ? g.miniBoss.hp : null;

      if (window.ChapterNPCs && window.ChapterNPCs.npc) {
        const n = window.ChapterNPCs.npc;
        this.lastNpcHp = n.hp;
        this.lastPrisonHp = n.prisonHp;
        this.lastPylonHp = n.pylon ? n.pylon.hp : null;
      } else {
        this.lastNpcHp = this.lastPrisonHp = this.lastPylonHp = null;
      }
      if (window.BiomeVariety && window.BiomeVariety.bossState && window.BiomeVariety.bossState.crystal) {
        this.lastCrystalHp = window.BiomeVariety.bossState.crystal.hp;
      } else {
        this.lastCrystalHp = null;
      }

      this.wasGrounded = p.onGround;
    },

    // Runs AFTER Game.prototype.update
    postUpdate(g, dt) {
      if (!g || g.mode !== 'playing' || !g.player) return;
      const p = g.player;
      const t = g.time || 0;
      this.rainbowHue = (this.rainbowHue + dt * 260) % 360;
      if (this.phaseToastCd > 0) this.phaseToastCd = Math.max(0, this.phaseToastCd - dt);

      // Tick all new buff timers
      let anyActive = false;
      for (const k of Object.keys(this.buffs)) {
        if (this.buffs[k] > 0) {
          this.buffs[k] = Math.max(0, this.buffs[k] - dt);
          anyActive = true;
        }
      }
      if (anyActive && g.ui && g.ui.updateBuffs) {
        g.ui.updateBuffs(p.buffs, g.getActiveDragon());
      }

      // 1. Echo Twin position trail history
      if (this.buffs.echoTwin > 0) {
        this.posHistory.push({ x: p.x, y: p.y, facing: p.facing });
        if (this.posHistory.length > 14) this.posHistory.shift();
      }

      // 2. Prism Ricochet: Bounce player spells off platforms & viewport edges
      if (this.buffs.prismRicochet > 0 && Array.isArray(g.spells)) {
        const camX = g.camera ? g.camera.x : 0;
        const viewW = g.viewW || 1000;
        for (const sp of g.spells) {
          if (sp._prismInit === undefined) {
            sp._prismInit = true;
            sp.bounces = sp.bounces || 3;
            if (Math.abs(sp.vy) < 5) sp.vy = -55 + (Math.random() - 0.5) * 40;
          }
          sp.color = 'hsl(' + Math.round((this.rainbowHue + sp.x * 0.4) % 360) + ', 95%, 68%)';
          if (sp.bounces > 0) {
            let bounced = false;
            // Bounce off camera/level left-right walls
            if ((sp.x < camX + 18 && sp.vx < 0) || (sp.x > camX + viewW - 18 && sp.vx > 0)) {
              sp.vx = -sp.vx;
              bounced = true;
            }
            // Bounce off ceiling
            if (sp.y < 36 && sp.vy < 0) {
              sp.vy = Math.abs(sp.vy);
              bounced = true;
            }
            // Bounce off platforms
            if (!bounced && g.level && Array.isArray(g.level.platforms)) {
              for (const plat of g.level.platforms) {
                if (plat.phasedOut || plat.y > 2000) continue;
                if (sp.x >= plat.x && sp.x <= plat.x + plat.w && sp.y >= plat.y - 6 && sp.y <= plat.y + plat.h + 6) {
                  sp.vy = sp.vy > 0 ? -Math.max(130, Math.abs(sp.vy)) : Math.max(130, Math.abs(sp.vy));
                  sp.y = sp.vy < 0 ? plat.y - 8 : plat.y + plat.h + 8;
                  bounced = true;
                  break;
                }
              }
            }
            if (bounced) {
              sp.bounces--;
              sp.life = Math.min(sp.life + 0.55, 2.2);
              g.spawnParticle({ x: sp.x, y: sp.y, r: 7, color: sp.color, life: 0.28, ring: true });
            }
          }
        }
      }

      // 3. Starlight Sentinels: Auto-zap nearby foes, boss, pylons, prisons & crystals
      if (this.buffs.starlightSentinel > 0) {
        this.sentinelTimer -= dt;
        if (this.sentinelTimer <= 0) {
          this.sentinelTimer = 1.05;
          let target = null;
          let bestDist = 360;

          // Priority 1: Trapped NPC Drain Pylon / Breakable Prison / Boss Shield Crystal
          if (window.ChapterNPCs && window.ChapterNPCs.npc && window.ChapterNPCs.npc.state === 'trapped') {
            const n = window.ChapterNPCs.npc;
            if (n.pylon && n.pylon.downTimer <= 0) {
              const d = Math.hypot(n.pylon.x - p.x, n.pylon.y - p.y);
              if (d < bestDist) { bestDist = d; target = { x: n.pylon.x, y: n.pylon.y }; }
            } else if (n.def.mechanic === 'prison' || n.def.mechanic === 'shield_battery') {
              const d = Math.hypot(n.x - p.x, (n.y - 26) - p.y);
              if (d < bestDist) { bestDist = d; target = { x: n.x, y: n.y - 26 }; }
            }
          }
          if (!target && window.BiomeVariety && window.BiomeVariety.bossState && window.BiomeVariety.bossState.crystal) {
            const c = window.BiomeVariety.bossState.crystal;
            const d = Math.hypot(c.x - p.x, c.y - p.y);
            if (d < bestDist) { bestDist = d; target = { x: c.x, y: c.y }; }
          }
          // Priority 2: Enemies & MiniBoss
          if (!target && Array.isArray(g.enemies)) {
            for (const e of g.enemies) {
              if (e.dead) continue;
              const d = Math.hypot(e.x - p.x, e.y - p.y);
              if (d < bestDist) { bestDist = d; target = { x: e.x, y: e.y }; }
            }
          }
          if (!target && g.miniBoss && g.miniBoss.active && !g.miniBoss.defeated) {
            const d = Math.hypot(g.miniBoss.x - p.x, g.miniBoss.y - p.y);
            if (d < 420) target = { x: g.miniBoss.x, y: g.miniBoss.y };
          }

          if (target) {
            const ang = Math.atan2(target.y - (p.y - 34), target.x - p.x);
            g.spells.push({
              id: 'sentinelBolt',
              x: p.x + Math.cos(t * 4) * 26,
              y: p.y - 34 + Math.sin(t * 4) * 14,
              vx: Math.cos(ang) * 560,
              vy: Math.sin(ang) * 560,
              dmg: 1.5,
              damage: 32,
              color: '#ffe57f',
              life: 0.9
            });
            if (g.audio && g.audio.playTone) g.audio.playTone(940, 0.08, 'sine', 0.05);
          }
        }
      }

      // 4. Vampire Root Nectar: Count enemy/boss hits -> every 5 hits heal +1 Heart via flying orb
      if (this.buffs.vampireRoot > 0) {
        let hitCount = 0;
        if (Array.isArray(g.enemies)) {
          for (const e of g.enemies) {
            const prev = this.prevEnemyHp.get(e.id);
            if (prev !== undefined && (e.dead || e.hp < prev)) hitCount++;
          }
        }
        if (this.prevBossHp !== null && g.miniBoss && g.miniBoss.hp < this.prevBossHp) hitCount++;

        if (hitCount > 0) {
          this.vampireHits += hitCount;
          while (this.vampireHits >= 5) {
            this.vampireHits -= 5;
            this.vampireOrbs.push({
              x: p.x + p.facing * 95,
              y: p.y - 36,
              life: 0.55
            });
          }
        }
      }
      // Update Vampire healing orbs
      for (let i = this.vampireOrbs.length - 1; i >= 0; i--) {
        const orb = this.vampireOrbs[i];
        orb.x += (p.x - orb.x) * Math.min(1, dt * 8);
        orb.y += ((p.y - 24) - orb.y) * Math.min(1, dt * 8);
        orb.life -= dt;
        if (orb.life <= 0 || Math.hypot(orb.x - p.x, orb.y - (p.y - 24)) < 18) {
          this.vampireOrbs.splice(i, 1);
          if (p.hp < p.maxHp) {
            p.hp = Math.min(p.maxHp, p.hp + 1);
            g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
          }
          if (g.addFloatingText) g.addFloatingText(p.x, p.y - 54, '+1 ♥ VAMPIRE ROOT!', '#ff5277');
          if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
        }
      }

      // 5. Titan Growth: Wind immunity + Heavy landing shockwave!
      if (this.buffs.titanGrowth > 0) {
        if (window.BiomeVariety && window.BiomeVariety.windActive) {
          // Neutralize wind drift on Titan
          const ch = (g.level && g.level.chapter) || 1;
          const force = ch === 3 ? 65 : 105;
          p.vx -= window.BiomeVariety.windDir * force * dt;
        }
        if (!this.wasGrounded && p.onGround) {
          g.camera.shake = Math.max(g.camera.shake || 0, 8);
          g.spawnParticle({ x: p.x, y: p.y - 4, r: 16, color: '#ff9100', life: 0.36, ring: true });
          for (let k = 0; k < 10; k++) {
            g.spawnParticle({
              x: p.x + (Math.random() - 0.5) * 48,
              y: p.y - 4,
              vx: (Math.random() - 0.5) * 210,
              vy: -40 - Math.random() * 80,
              r: 3.2, color: '#ff9100', life: 0.45
            });
          }
          if (Array.isArray(g.enemies)) {
            for (const e of g.enemies) {
              if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 135) {
                e.hp -= 2;
                e.hitFlash = 0.2;
                e.x = EASING.clamp(e.x + (e.x >= p.x ? 34 : -34), e.minX, e.maxX);
                if (e.hp <= 0) {
                  e.dead = true;
                  const lvState = g.getLevelState(g.level.id);
                  if (!lvState.deadEnemies.includes(e.id)) lvState.deadEnemies.push(e.id);
                  g.lootDrops.push({ x: e.x, y: e.y - 10, vx: (Math.random() - 0.5) * 110, vy: -240, amount: 3 });
                }
              }
            }
          }
        }
      }

      // 6. Bouncy Jelly: Springy auto-bounce when holding Jump on landing
      if (this.buffs.bouncyJelly > 0 && !this.wasGrounded && p.onGround && g.input && g.input.isJump()) {
        p.vy = PHYSICS.jumpForce * 1.18;
        p.onGround = false;
        p.squashX = 0.72;
        p.squashY = 1.32;
        if (g.audio && g.audio.playJump) g.audio.playJump();
      }

      // 7. Phantom Mist: Wispy violet smoke trail
      if (this.buffs.phantomMist > 0 && Math.random() < 0.10) {
        g.spawnParticle({
          x: p.x + (Math.random() - 0.5) * 20,
          y: p.y - 16 - Math.random() * 24,
          vx: (Math.random() - 0.5) * 26,
          vy: -14 - Math.random() * 18,
          r: 4.0, color: '#a855f7', life: 0.5
        });
      }

      // 8. Moonstep Zero-G: Low lunar gravity & rising ring ripples under boots
      if (this.buffs.moonstepZeroG > 0 && !p.onGround && !p.climbing) {
        const wingHover = window.WingPotions && window.WingPotions.isActive() && (window.WingPotions.state === 'hovering' || window.WingPotions.state === 'ascending');
        if (!wingHover) {
          p.vy -= PHYSICS.gravity * 0.54 * dt;
          if (p.vy > 210) p.vy = 210;
        }
        if (Math.random() < 0.14) {
          this.bootRipples.push({ x: p.x, y: p.y, r: 8, life: 0.45 });
        }
      }
      for (let i = this.bootRipples.length - 1; i >= 0; i--) {
        const br = this.bootRipples[i];
        br.r += 48 * dt;
        br.life -= dt;
        if (br.life <= 0) this.bootRipples.splice(i, 1);
      }

      // 9. Warden-Breaker: 2x damage to NPC prisons/pylons/conduits/crystals + 10s drain pause
      if (this.buffs.wardenBreaker > 0) {
        if (this.wardenDrainPause > 0) this.wardenDrainPause = Math.max(0, this.wardenDrainPause - dt);
        if (window.ChapterNPCs && window.ChapterNPCs.npc && window.ChapterNPCs.npc.state === 'trapped') {
          const n = window.ChapterNPCs.npc;
          if (this.wardenDrainPause > 0 && this.lastNpcHp !== null && n.hp < this.lastNpcHp) {
            n.hp = this.lastNpcHp; // Pause NPC life-drain!
          }
          if (this.lastPrisonHp !== null && n.prisonHp < this.lastPrisonHp) {
            const dealt = this.lastPrisonHp - n.prisonHp;
            n.prisonHp = Math.max(0, n.prisonHp - dealt);
          }
          if (n.pylon && this.lastPylonHp !== null && n.pylon.hp < this.lastPylonHp) {
            const dealt = this.lastPylonHp - n.pylon.hp;
            n.pylon.hp = Math.max(0, n.pylon.hp - dealt);
          }
        }
        if (window.BiomeVariety && window.BiomeVariety.bossState && window.BiomeVariety.bossState.crystal && this.lastCrystalHp !== null) {
          const c = window.BiomeVariety.bossState.crystal;
          if (c.hp < this.lastCrystalHp) {
            c.hp = Math.max(0, c.hp - (this.lastCrystalHp - c.hp));
          }
        }
      }

      // 10. Decoy Lantern timer
      if (this.decoy) {
        this.decoy.timer -= dt;
        if (this.decoy.timer <= 0 || this.buffs.decoyLantern <= 0) {
          this.decoy = null;
        }
      }

      // 11. Dragon-Bond Nectar: Half Dragon Strike cooldown & +2 XP on kills
      if (this.buffs.dragonBond > 0) {
        if (g.ch2 && typeof g.ch2.strikeCooldown === 'number' && g.ch2.strikeCooldown > 0) {
          g.ch2.strikeCooldown = Math.max(0, g.ch2.strikeCooldown - dt);
        }
        for (let c = 2; c <= 15; c++) {
          const mgr = g['ch' + c];
          if (mgr && typeof mgr.dragonCd === 'number' && mgr.dragonCd > 0) {
            mgr.dragonCd = Math.max(0, mgr.dragonCd - dt);
          }
        }
        const comp = g.getActiveDragon && g.getActiveDragon();
        if (comp && Array.isArray(g.enemies)) {
          for (const e of g.enemies) {
            if (e.dead && this.prevEnemyHp.has(e.id)) {
              g.grantDragonXp(comp, 2); // grantDragonXp will double to +4!
              g.addFloatingText(g.dragonCompanion.x, g.dragonCompanion.y - 24, '+4 Dragon XP', '#ffab40');
            }
          }
        }
      }

      // 12. Midas Harvest Elixir: 3x Gold on newly spawned loot drops
      if (this.buffs.midasHarvest > 0 && Array.isArray(g.lootDrops)) {
        for (const l of g.lootDrops) {
          if (!l._midas) {
            l._midas = true;
            l.amount = Math.round((l.amount || 3) * 3);
          }
        }
      }
    },

    // World-space visuals for active new potions
    drawWorld(g, ctx, t) {
      if (!g || g.mode === 'title' || !g.player) return;
      const p = g.player;
      const sc = p.getScale();

      // Echo Twin Clone
      if (this.buffs.echoTwin > 0 && this.posHistory.length >= 4) {
        const ghost = this.posHistory[0];
        ctx.save();
        ctx.translate(ghost.x, ghost.y);
        ctx.scale(ghost.facing * sc, sc);
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = '#e85cff';
        ctx.strokeStyle = '#5ef2ff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-10, 0); ctx.lineTo(-8, -30); ctx.lineTo(8, -30); ctx.lineTo(10, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(1, -35, 8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-10, -41); ctx.lineTo(-4, -60); ctx.lineTo(10, -41); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // Starlight Sentinel Orbs (3 orbiting golden stars)
      if (this.buffs.starlightSentinel > 0) {
        ctx.save();
        for (let i = 0; i < 3; i++) {
          const ang = t * 3.6 + (i * Math.PI * 2) / 3;
          const ox = p.x + Math.cos(ang) * 34;
          const oy = p.y - 30 * sc + Math.sin(ang) * 16;
          ctx.fillStyle = 'rgba(255, 229, 127, 0.09)';
          ctx.beginPath(); ctx.arc(ox, oy, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff9d6';
          ctx.beginPath(); ctx.arc(ox, oy, 4.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Mirror Ward hexagonal crystal barrier
      if (this.buffs.mirrorWard > 0) {
        ctx.save();
        ctx.translate(p.x, p.y - 24 * sc);
        ctx.rotate(t * 0.9);
        ctx.strokeStyle = 'rgba(204, 239, 255, 0.85)';
        ctx.fillStyle = 'rgba(204, 239, 255, 0.12)';
        ctx.lineWidth = 2.2;
        const r = 36 * Math.max(1, sc * 0.85);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Vampire Root tendrils & flying heal orbs
      if (this.buffs.vampireRoot > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 82, 119, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 24 * sc, 24 + Math.sin(t * 7) * 3, 0, Math.PI * 1.4);
        ctx.stroke();
        ctx.restore();
      }
      for (const orb of this.vampireOrbs) {
        ctx.save();
        ctx.fillStyle = '#ff5277';
        ctx.beginPath(); ctx.arc(orb.x, orb.y, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#7db556'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
      }

      // Bouncy Jelly Aura
      if (this.buffs.bouncyJelly > 0) {
        ctx.save();
        const wob = Math.sin(t * 11) * 3;
        ctx.strokeStyle = 'rgba(110, 255, 122, 0.78)';
        ctx.fillStyle = 'rgba(110, 255, 122, 0.12)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 22 * sc, 24 + wob, 28 - wob, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Titan Growth Aura
      if (this.buffs.titanGrowth > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 145, 0, 0.65)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 2, 30, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Moonstep Boot Ripples
      for (const br of this.bootRipples) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, br.life * 1.6);
        ctx.strokeStyle = '#b8c4ff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(br.x, br.y, br.r, br.r * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Warden-Breaker Target Ring
      if (this.buffs.wardenBreaker > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(p.x, p.y - 24 * sc, 28, t * 2, t * 2 + Math.PI * 1.5);
        ctx.stroke();
        ctx.restore();
      }

      // Decoy Lantern Hologram
      if (this.decoy) {
        const d = this.decoy;
        const bob = Math.sin(t * 5) * 3;
        ctx.save();
        ctx.translate(d.x, d.y + bob);
        // Warm lantern aura
        ctx.fillStyle = 'rgba(255, 213, 74, 0.07)';
        ctx.beginPath(); ctx.arc(0, -24, 30 + Math.sin(t * 8) * 3, 0, Math.PI * 2); ctx.fill();
        // Golden wizard silhouette
        ctx.fillStyle = 'rgba(255, 213, 74, 0.78)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-10, 0); ctx.lineTo(-8, -28); ctx.lineTo(8, -28); ctx.lineTo(10, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -34, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-11, -40); ctx.lineTo(0, -58); ctx.lineTo(11, -40); ctx.closePath(); ctx.fill();
        // Timer bar
        ctx.fillStyle = 'rgba(10, 8, 28, 0.85)';
        ctx.fillRect(-18, -66, 36, 4.5);
        ctx.fillStyle = '#ffd54a';
        ctx.fillRect(-18, -66, 36 * Math.max(0, d.timer / d.maxTimer), 4.5);
        ctx.fillStyle = '#fff6cc';
        ctx.font = '800 9px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DECOY', 0, -71);
        ctx.restore();
      }

      // Dragon-Bond Golden Halo around active Dragon Companion
      if (this.buffs.dragonBond > 0 && g.getActiveDragon && g.getActiveDragon() && g.dragonCompanion) {
        const dc = g.dragonCompanion;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 171, 64, 0.82)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(dc.x, dc.y, 26 + Math.sin(t * 6) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    },

    // Screen-space overlay for Seal-Seeker Ribbon (visible even in dark Roots zones!)
    drawOverlay(g, ctx, camX, camY, w, h, t) {
      if (!g || g.mode !== 'playing' || this.buffs.sealSeeker <= 0 || !g.player) return;

      const p = g.player;
      let best = null;
      let bestDist = Infinity;

      // Check Ancient Seal Runes first
      if (window.BiomeVariety && Array.isArray(window.BiomeVariety.runes)) {
        for (const r of window.BiomeVariety.runes) {
          if (r.collected) continue;
          const d = Math.hypot(r.x - p.x, r.y - p.y);
          if (d < bestDist) { bestDist = d; best = { x: r.x, y: r.y, label: '✦ RUNE', color: '#ffd54a' }; }
        }
      }
      // Check Eggs & Diamonds
      if (Array.isArray(g.collectibles)) {
        for (const c of g.collectibles) {
          if (c.collected) continue;
          if (c.kind === 'egg' || c.kind === 'diamond') {
            const d = Math.hypot(c.x - p.x, c.y - p.y);
            if (d < bestDist) {
              bestDist = d;
              best = {
                x: c.x, y: c.y,
                label: c.kind === 'egg' ? '🥚 EGG' : '💎 DIAMOND',
                color: c.kind === 'egg' ? '#ff85d0' : '#26f7fd'
              };
            }
          }
        }
      }

      if (!best) return;
      const sx = (g.lumi ? g.lumi.x : p.x) - camX;
      const sy = (g.lumi ? g.lumi.y : p.y - 45) - camY;
      const tx = Math.max(24, Math.min(w - 24, best.x - camX));
      const ty = Math.max(62, Math.min(h - 62, best.y - camY));

      ctx.save();
      ctx.strokeStyle = best.color;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = -t * 55;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + tx) * 0.5, Math.min(sy, ty) - 42 + Math.sin(t * 4) * 10, tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);

      // Distance badge near end of ribbon
      const distM = Math.max(1, Math.round(bestDist / 10));
      const txt = best.label + ' ' + distM + 'm';
      ctx.font = '800 10px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(txt).width + 14;
      const bx = Math.max(tw / 2 + 8, Math.min(w - tw / 2 - 8, tx));
      const by = Math.max(70, Math.min(h - 32, ty - 18));
      ctx.fillStyle = 'rgba(10, 8, 30, 0.88)';
      ctx.strokeStyle = best.color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(bx - tw / 2, by - 10, tw, 18, 9);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6cc';
      ctx.textAlign = 'center';
      ctx.fillText(txt, bx, by + 2.5);
      ctx.restore();
    },

    // -----------------------------------------------------------------------
    // 4. CATEGORISED POTIONS MODAL RENDERER (SATCHEL + RECIPES)
    // -----------------------------------------------------------------------
    renderCategorisedModal(g, origRender) {
      injectUIStyles();
      const titleEl = document.getElementById('potion-modal-title');
      const subEl = document.getElementById('potion-modal-sub');
      const bodyEl = document.getElementById('potion-modal-body');

      document.getElementById('tab-satchel').classList.toggle('active', g.potionModalTab === 'satchel');
      document.getElementById('tab-cauldron').classList.toggle('active', g.potionModalTab === 'cauldron');
      document.getElementById('tab-recipes').classList.toggle('active', g.potionModalTab === 'recipes');

      // Cauldron tab: run original + show Cauldron Luck banner if active
      if (g.potionModalTab === 'cauldron') {
        origRender.call(g);
        if (this.state.cauldronLuck && bodyEl) {
          bodyEl.insertAdjacentHTML('afterbegin', '<div class="pot-luck-banner">🍀 Cauldron Luck Active! Your next manual stir is guaranteed a 2x Masterwork yield!</div>');
        }
        return;
      }

      const allRecipes = typeof POTION_RECIPES !== 'undefined' ? POTION_RECIPES : [];

      if (g.potionModalTab === 'satchel') {
        const ownedTotal = allRecipes.filter(r => (g.potions[r.id] || 0) > 0).length;
        titleEl.textContent = 'Potion Satchel (' + ownedTotal + '/' + allRecipes.length + ' In Stock)';
        subEl.textContent = 'Filter all ' + allRecipes.length + ' potions by effect category—drink owned brews or see what to craft next!';

        // Build category counts across ALL potions
        const catCounts = { all: allRecipes.length };
        for (const c of CATEGORIES) if (c.id !== 'all') catCounts[c.id] = 0;
        for (const r of allRecipes) {
          const cats = getPotionCategories(r);
          for (const cid of cats) {
            if (catCounts[cid] !== undefined) catCounts[cid]++;
          }
        }

        let html = '<div class="pot-cat-bar">';
        for (const c of CATEGORIES) {
          const act = this.selectedCat === c.id ? ' active' : '';
          html += '<button class="pot-cat-chip' + act + '" data-pot-cat="' + c.id + '">' +
            '<span>' + c.icon + ' ' + c.label + '</span>' +
            '<span class="pot-cat-cnt">' + (catCounts[c.id] || 0) + '</span></button>';
        }
        html += '</div>';

        // Filter list by chosen category
        let filtered = this.selectedCat === 'all'
          ? [...allRecipes]
          : allRecipes.filter(r => getPotionCategories(r).includes(this.selectedCat));

        const readyInCat = filtered.filter(r => (g.potions[r.id] || 0) > 0).length;

        // Availability quick-toggle row (defaults to ALL so unowned potions are always visible!)
        html += '<div class="pot-avail-row">' +
          '<div class="pot-avail-group">' +
          '  <button class="pot-cat-chip' + (this.availFilter === 'all' ? ' active' : '') + '" data-pot-avail="all">All in Category (' + filtered.length + ')</button>' +
          '  <button class="pot-cat-chip' + (this.availFilter === 'owned' ? ' active' : '') + '" data-pot-avail="owned">Ready to Drink (' + readyInCat + ')</button>' +
          '</div>' +
          '<span style="font-size:10.5px;color:rgba(206,224,240,0.72);">Owned brews appear first</span>' +
          '</div>';

        if (this.availFilter === 'owned') {
          filtered = filtered.filter(r => (g.potions[r.id] || 0) > 0);
        }

        // Sort: owned/drinkable first, then craftable, then unowned
        filtered.sort((a, b) => {
          const qa = (g.potions[a.id] || 0) > 0 ? 2 : (hasAllIngredients(g, a) ? 1 : 0);
          const qb = (g.potions[b.id] || 0) > 0 ? 2 : (hasAllIngredients(g, b) ? 1 : 0);
          return qb - qa;
        });

        if (filtered.length === 0) {
          html += '<div class="item-card" style="margin-bottom:12px;"><div class="item-desc">No drinkable potions in this category yet—switch to "All in Category" to view recipes and brew them!</div></div>';
        } else {
          html += '<div class="grid-cards" style="margin-bottom:12px;">';
          for (const r of filtered) {
            const qty = g.potions[r.id] || 0;
            const cats = getPotionCategories(r);
            const tagHtml = cats.map(cid => {
              const cm = CAT_META[cid];
              if (!cm) return '';
              return '<span class="pot-tag-pill" style="color:' + cm.color + ';border-color:' + cm.color + '55;">' + cm.icon + ' ' + cm.label + '</span>';
            }).join('');

            const matchingEgg = (g.eggs || []).find(e => DRAGON_TYPES[e.type] && DRAGON_TYPES[e.type].hatchPotion === r.id);
            const eggTag = matchingEgg ? '<div class="egg-need-badge">Needed for ' + DRAGON_TYPES[matchingEgg.type].title + ' Egg</div>' : '';
            const craftable = hasAllIngredients(g, r);
            const known = (g.discoveredRecipes || []).includes(r.id);

            html += '<div class="item-card ' + (qty > 0 ? 'highlight' : 'unowned-pot') + '">' +
              '<div>' +
              '  <div class="item-title">' +
              '    <span><span class="dot-swatch" style="background:' + r.color + ';"></span>' + r.name + '</span>' +
              '    <span style="color:' + (qty > 0 ? '#ffd54a' : 'rgba(200,215,230,0.55)') + ';font-size:11.5px;">' + (qty > 0 ? ('x' + qty) : 'x0') + '</span>' +
              '  </div>' +
              '  <div class="pot-tag-row">' + tagHtml + '</div>' +
              '  <div class="item-desc" style="margin-top:5px;">' + r.desc + '</div>' +
              eggTag +
              ((qty === 0 || g.atWitchHut) ? '<div class="pot-ing-line">Mix: ' + renderIngredientLine(g, r) + '</div>' : '') +
              '</div>';

            if (qty > 0) {
              html += '<div style="display:flex;flex-direction:column;gap:6px;">' +
                '<button class="neon-btn small lime" data-drink="' + r.id + '">Drink Potion</button>' +
                (g.atWitchHut
                  ? (craftable
                      ? '<button class="neon-btn small" data-sat-load="' + r.id + '">Load One More in Cauldron</button>'
                      : '<button class="neon-btn small" disabled>Load One More in Cauldron (Need Herbs)</button>')
                  : '') +
                '</div>';
            } else if (g.atWitchHut && craftable) {
              html += '<button class="neon-btn small" data-sat-load="' + r.id + '">Load in Cauldron</button>';
            } else if (!known && g.gold >= 5) {
              html += '<button class="neon-btn small gold" data-sat-learn="' + r.id + '">Learn Recipe (5G)</button>';
            } else {
              html += '<button class="neon-btn small" disabled>' + (craftable ? 'Visit Hut / Lyra to Brew' : 'Need Ingredients') + '</button>';
            }
            html += '</div>';
          }
          html += '</div>';
        }

        // Collapsible Gathered Ingredients drawer at bottom
        html += '<details class="pot-details-ing"><summary><span>Gathered Ingredients (' + Object.keys(INGREDIENTS).length + ' Types)</span><span style="font-size:10px;opacity:0.75;">Tap to expand ▾</span></summary><div class="ing-grid" style="margin-top:8px;">';
        for (const ing of Object.values(INGREDIENTS)) {
          html += '<div class="item-card" style="padding:7px 10px;flex-direction:row;align-items:center;">' +
            '<span style="font-size:12px;font-weight:700;"><span class="dot-swatch" style="background:' + ing.color + ';"></span>' + ing.name + '</span>' +
            '<span style="font-size:12.5px;font-weight:800;color:#ffd54a;">x' + (g.ingredients[ing.id] || 0) + '</span></div>';
        }
        html += '</div></details>';

        bodyEl.innerHTML = html;

        // Bind filter & action events
        bodyEl.querySelectorAll('[data-pot-cat]').forEach(btn => btn.addEventListener('click', () => {
          this.selectedCat = btn.getAttribute('data-pot-cat');
          g.renderPotionModal();
        }));
        bodyEl.querySelectorAll('[data-pot-avail]').forEach(btn => btn.addEventListener('click', () => {
          this.availFilter = btn.getAttribute('data-pot-avail');
          g.renderPotionModal();
        }));
        bodyEl.querySelectorAll('[data-drink]').forEach(btn => btn.addEventListener('click', () => {
          g.drinkPotion(btn.getAttribute('data-drink'));
        }));
        bodyEl.querySelectorAll('[data-sat-load]').forEach(btn => btn.addEventListener('click', () => {
          const rec = allRecipes.find(r => r.id === btn.getAttribute('data-sat-load'));
          if (!rec) return;
          g.cauldronSlots = [...rec.ingredients];
          g.potionModalTab = 'cauldron';
          g.brewGame.resultMsg = 'Loaded ' + rec.name + '!';
          g.renderPotionModal();
        }));
        bodyEl.querySelectorAll('[data-sat-learn]').forEach(btn => btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-sat-learn');
          if (g.gold >= 5 && !g.discoveredRecipes.includes(id)) {
            g.gold -= 5;
            g.discoveredRecipes.push(id);
            if (g.audio && g.audio.playBrewSuccess) g.audio.playBrewSuccess(false);
            g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
            g.saveProgress();
            g.renderPotionModal();
          }
        }));
        return;
      }

      // Recipes & Shop tab: also add Category Filter chips!
      origRender.call(g);
      if (g.potionModalTab === 'recipes' && bodyEl) {
        const grid = bodyEl.querySelector('.grid-cards');
        if (!grid) return;

        const catCounts = { all: allRecipes.length };
        for (const c of CATEGORIES) if (c.id !== 'all') catCounts[c.id] = 0;
        for (const r of allRecipes) {
          for (const cid of getPotionCategories(r)) {
            if (catCounts[cid] !== undefined) catCounts[cid]++;
          }
        }

        let barHtml = '<div class="pot-cat-bar" style="margin-bottom:10px;">';
        for (const c of CATEGORIES) {
          const act = this.recipeCat === c.id ? ' active' : '';
          barHtml += '<button class="pot-cat-chip' + act + '" data-rec-cat="' + c.id + '">' +
            '<span>' + c.icon + ' ' + c.label + '</span>' +
            '<span class="pot-cat-cnt">' + (catCounts[c.id] || 0) + '</span></button>';
        }
        barHtml += '</div>';
        grid.insertAdjacentHTML('beforebegin', barHtml);

        // Filter the rendered recipe cards cleanly
        const cards = Array.from(grid.children);
        cards.forEach((card, idx) => {
          const r = allRecipes[idx];
          if (!r) return;
          if (this.recipeCat !== 'all' && !getPotionCategories(r).includes(this.recipeCat)) {
            card.style.display = 'none';
          }
        });

        bodyEl.querySelectorAll('[data-rec-cat]').forEach(btn => btn.addEventListener('click', () => {
          this.recipeCat = btn.getAttribute('data-rec-cat');
          g.renderPotionModal();
        }));
      }
    }
  };

  window.PotionsOverhaul = PotionsOverhaul;

  // -----------------------------------------------------------------------
  // 5. ENGINE HOOKS (SAFE, NON-DESTRUCTIVE PROTOTYPE WRAPPERS)
  // -----------------------------------------------------------------------

  // A. Game hooks
  if (typeof Game !== 'undefined' && Game.prototype) {
    // 1. drinkPotion
    const origDrink = Game.prototype.drinkPotion;
    if (typeof origDrink === 'function') {
      Game.prototype.drinkPotion = function (potionId) {
        const def = NEW_POTIONS[potionId];
        if (def) {
          if (!this.potions[potionId] || this.potions[potionId] <= 0) return;
          this.potions[potionId]--;
          this.audio.init();
          if (this.audio.playDrink) this.audio.playDrink();
          PotionsOverhaul.activate(this, potionId);
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            this.spawnParticle({
              x: this.player.x, y: this.player.y - 24,
              vx: Math.cos(a) * 95, vy: Math.sin(a) * 95 - 20,
              r: 2.8, color: def.color, life: 0.6
            });
          }
          this.addFloatingText(this.player.x, this.player.y - 56, def.name + '!', def.color);
          this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
          this.saveProgress();
          this.closePotionModal();
          return;
        }
        return origDrink.apply(this, arguments);
      };
    }

    // 2. renderPotionModal
    const origRenderModal = Game.prototype.renderPotionModal;
    if (typeof origRenderModal === 'function') {
      Game.prototype.renderPotionModal = function () {
        PotionsOverhaul.renderCategorisedModal(this, origRenderModal);
      };
    }

    // 3. update (preUpdate + origUpdate + postUpdate)
    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function (rawDt) {
        const dt = typeof rawDt === 'number' ? Math.min(rawDt, 0.045) : 0.016;
        PotionsOverhaul.preUpdate(this, dt);
        const res = origUpdate.apply(this, arguments);
        PotionsOverhaul.postUpdate(this, dt);
        return res;
      };
    }

    // 4. castActiveSpell (Echo Twin mirror cast + Titan bonus dmg + Prism Ricochet tagging)
    const origCast = Game.prototype.castActiveSpell;
    if (typeof origCast === 'function') {
      Game.prototype.castActiveSpell = function () {
        const beforeLen = Array.isArray(this.spells) ? this.spells.length : 0;
        const res = origCast.apply(this, arguments);
        const afterLen = Array.isArray(this.spells) ? this.spells.length : 0;
        if (afterLen > beforeLen) {
          const added = this.spells.slice(beforeLen);
          for (const sp of added) {
            if (PotionsOverhaul.buffs.titanGrowth > 0) {
              sp.dmg = (sp.dmg || 1) + 1;
            }
            if (PotionsOverhaul.buffs.prismRicochet > 0) {
              sp.bounces = 3;
            }
            if (PotionsOverhaul.buffs.echoTwin > 0) {
              const ghost = PotionsOverhaul.posHistory[0] || { x: this.player.x - this.player.facing * 28, y: this.player.y };
              this.spells.push({
                ...sp,
                x: ghost.x + this.player.facing * 18,
                y: ghost.y - 24 * this.player.getScale(),
                color: '#e85cff',
                life: sp.life
              });
            }
          }
        }
        return res;
      };
    }

    // 5. hurtPlayer (Phantom Mist phasing immunity)
    const origHurt = Game.prototype.hurtPlayer;
    if (typeof origHurt === 'function') {
      Game.prototype.hurtPlayer = function () {
        if (PotionsOverhaul.buffs.phantomMist > 0) {
          if (PotionsOverhaul.phaseToastCd <= 0) {
            PotionsOverhaul.phaseToastCd = 0.8;
            this.addFloatingText(this.player.x, this.player.y - 54, 'PHASED!', '#a855f7');
            for (let k = 0; k < 6; k++) {
              this.spawnParticle({
                x: this.player.x, y: this.player.y - 24,
                vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90,
                r: 3.2, color: '#a855f7', life: 0.4
              });
            }
          }
          return;
        }
        return origHurt.apply(this, arguments);
      };
    }

    // 6. grantDragonXp (Dragon-Bond 2x XP)
    const origGrantXp = Game.prototype.grantDragonXp;
    if (typeof origGrantXp === 'function') {
      Game.prototype.grantDragonXp = function (d, amount) {
        const mult = PotionsOverhaul.buffs.dragonBond > 0 ? 2 : 1;
        return origGrantXp.call(this, d, amount * mult);
      };
    }

    // 7. finishBrewMiniGame (Cauldron Luck guaranteed Masterwork 2x)
    const origFinishBrew = Game.prototype.finishBrewMiniGame;
    if (typeof origFinishBrew === 'function') {
      Game.prototype.finishBrewMiniGame = function () {
        if (PotionsOverhaul.state.cauldronLuck && Array.isArray(this.cauldronSlots) && this.cauldronSlots.length >= 2) {
          const rec = typeof matchRecipe === 'function' ? matchRecipe(this.cauldronSlots) : null;
          if (rec) {
            this.brewGame.hits = Math.max(this.brewGame.hits || 0, 2);
            PotionsOverhaul.state.cauldronLuck = false;
            saveExtraState(PotionsOverhaul.state);
          }
        }
        return origFinishBrew.apply(this, arguments);
      };
    }
  }

  // B. Player hooks (Titan Growth scale + Phantom Mist opacity)
  if (typeof Player !== 'undefined' && Player.prototype) {
    const origScale = Player.prototype.getScale;
    if (typeof origScale === 'function') {
      Player.prototype.getScale = function () {
        if (PotionsOverhaul.buffs.titanGrowth > 0) return 1.65;
        return origScale.apply(this, arguments);
      };
    }
    const origDraw = Player.prototype.draw;
    if (typeof origDraw === 'function') {
      Player.prototype.draw = function (ctx) {
        if (PotionsOverhaul.buffs.phantomMist > 0) {
          ctx.save();
          ctx.globalAlpha = 0.48;
          const res = origDraw.apply(this, arguments);
          ctx.restore();
          return res;
        }
        return origDraw.apply(this, arguments);
      };
    }
  }

  // C. Enemy & MiniBoss hooks (Decoy Lantern aggro redirection)
  if (typeof Enemy !== 'undefined' && Enemy.prototype && typeof Enemy.prototype.update === 'function') {
    const origEnemyUpdate = Enemy.prototype.update;
    Enemy.prototype.update = function (dt, player, time) {
      const decoy = PotionsOverhaul.decoy;
      if (decoy && Math.hypot(decoy.x - this.x, decoy.y - this.y) < 520) {
        return origEnemyUpdate.call(this, dt, decoy, time);
      }
      return origEnemyUpdate.apply(this, arguments);
    };
  }

  if (typeof MiniBoss !== 'undefined' && MiniBoss.prototype && typeof MiniBoss.prototype.update === 'function') {
    const origBossUpdate = MiniBoss.prototype.update;
    MiniBoss.prototype.update = function (dt, player, game) {
      const decoy = PotionsOverhaul.decoy;
      if (decoy && decoy.x > this.minX - 240 && decoy.x < this.maxX + 240) {
        return origBossUpdate.call(this, dt, decoy, game);
      }
      return origBossUpdate.apply(this, arguments);
    };
  }

  // D. HUD Buffs Bar hook (Show live timers for all 16 new potions & preserve Wing pill)
  if (typeof UIManager !== 'undefined' && UIManager.prototype && typeof UIManager.prototype.updateBuffs === 'function') {
    const origUpdateBuffs = UIManager.prototype.updateBuffs;
    UIManager.prototype.updateBuffs = function (buffs, activeDragon) {
      const wingPill = document.getElementById('wing-buff-pill');
      origUpdateBuffs.apply(this, arguments);
      if (!this.buffsEl) return;

      let extra = '';
      for (const [key, label, col] of BUFF_META) {
        if (PotionsOverhaul.buffs[key] > 0) {
          extra += '<div class="buff-pill" style="border-color:' + col + ';color:' + col + ';">' + label + ' ' + Math.ceil(PotionsOverhaul.buffs[key]) + 's</div>';
        }
      }
      if (PotionsOverhaul.state.cauldronLuck) {
        extra += '<div class="buff-pill" style="border-color:#4dff88;color:#4dff88;">🍀 Masterwork Ready</div>';
      }
      if (extra) this.buffsEl.insertAdjacentHTML('beforeend', extra);
      if (wingPill && window.WingPotions && window.WingPotions.isActive()) {
        this.buffsEl.appendChild(wingPill);
      }
    };
  }
})();
