'use strict';

// =========================================================================
// UX, DRAGON CATEGORIZATION & 15-CHAPTER QUESTS UPGRADE
// 1. Fixes #lumi-toast overlapping #boss-bar (mobile & desktop) + shortens
//    "Not enough mana" toast so boss health bar stays 100% readable.
// 2. Categorizes ALL 62 Dragon Eggs & Hatched Dragons (multi-tag ability
//    filters + Chapter filter) & shows which Chapter each egg was discovered in.
// 3. Full 15-Chapter Quest System: Chapter 1 keeps its 4 Village quests,
//    while Chapters 2-15 each have 4 unique, retroactive, claimable quests
//    with Chapter selector in Quest Journal & Chapter-aware HUD tracker.
// =========================================================================

(function initUxDragonsQuestsUpgrade() {
  const QUEST_SAVE_KEY = 'hatchery_chapter_quests_v1';

  // -----------------------------------------------------------------------
  // 1. MASTER METADATA FOR ALL 15 CHAPTERS & ALL 62 DRAGONS
  // -----------------------------------------------------------------------
  const CHAPTER_INFO = {
    1:  { name: 'Whispering Woods',   color: '#7db556', levels: ['level1','level2','level3','level4','level5'],       ings: ['glowmoss','fireBlossom','frostPetal','stormFeather','moonDew'], dragons: ['forest','fire','ice','storm','shadow','golden'], elixir: 'goldenElixir' },
    2:  { name: 'Embers of the Rift', color: '#ff6b35', levels: ['level6','level7','level8'],                         ings: ['emberCore','starShard','venomGland'],        dragons: ['magma','astral','venom','eclipse'],          elixir: 'eclipseElixir' },
    3:  { name: 'Chrono-Abyss',       color: '#38e8ff', levels: ['level9','level10','level11'],                       ings: ['abyssPearl','chronoSand','riftLotus'],       dragons: ['tidal','chrono','mirage','primordial'],      elixir: 'primordialNectar' },
    4:  { name: 'Celestial Forge',    color: '#ffae42', levels: ['level12','level13','level14'],                      ings: ['starMetal','nebulaPollen','aetherDew'],      dragons: ['forge','nebula','aether','zenith'],          elixir: 'zenithElixir' },
    5:  { name: 'The Dreaming Veil',  color: '#b388ff', levels: ['level15','level16','level17'],                      ings: ['dreamPetal','prismShard','heartSap'],        dragons: ['dream','prism','void','worldheart'],         elixir: 'nexusElixir' },
    6:  { name: 'Astral Singularity', color: '#8a6bff', levels: ['level18','level19','level20'],                      ings: ['singularityDust','solarEmber','cosmicTear'], dragons: ['horizon','solar','quasar','infinity'],       elixir: 'infinityNectar' },
    7:  { name: 'The Boreal Citadel', color: '#64ffda', levels: ['level21','level22','level23'],                      ings: ['borealShard','frostLotus','auroraEssence'],  dragons: ['boreal','aurora','rime','abszero'],          elixir: 'zeroElixir' },
    8:  { name: 'The Gilded Dunes',   color: '#ffca28', levels: ['level24','level25','level26'],                      ings: ['sunstoneShard','oasisLotus','pharaohAmber'], dragons: ['dune','scarab','oasis','pharaoh'],           elixir: 'pharaohElixir' },
    9:  { name: 'Tempest Archipelago',color: '#40c4ff', levels: ['level27','level28','level29'],                      ings: ['stormglass','thunderRoot','cyclonePearl'],   dragons: ['volt','cyclone','typhoon','sovereign'],      elixir: 'sovereignElixir' },
    10: { name: 'The First Dawn',     color: '#ff9eb5', levels: ['level30','level31','level32'],                      ings: ['dawnPetal','starlightThread','genesisSeed'], dragons: ['dawn','tapestry','radiance','genesis'],      elixir: 'genesisElixir' },
    11: { name: 'Eclipse Sanctum',    color: '#b388ff', levels: ['level33','level34','level35','level36','level37'],  ings: ['eclipseShard','shadowVelvet','coronaAsh'],   dragons: ['umbra','penumbra','corona','totalEclipse'],  elixir: 'totalEclipseElixir' },
    12: { name: 'Verdant World-Root', color: '#4dff88', levels: ['level38','level39','level40','level41','level42'],  ings: ['verdantSap','thornAmber','bloomHeart'],      dragons: ['bramble','spore','canopy','worldroot'],      elixir: 'worldrootElixir' },
    13: { name: 'Grand Horologium',   color: '#f5b041', levels: ['level43','level44','level45','level46','level47'],  ings: ['brassGear','aetherSpring','chronoCrystal'],  dragons: ['cogwork','pendulum','mainspring','horologium'], elixir: 'horologiumElixir' },
    14: { name: 'Obsidian Caldera',   color: '#ff5277', levels: ['level48','level49','level50','level51','level52'],  ings: ['obsidianGlass','plasmaCore','calderaRuby'],  dragons: ['obsidian','plasma','ruby','calderaSovereign'],  elixir: 'calderaThroneElixir' },
    15: { name: 'The Astral Apex',    color: '#7cf7ff', levels: ['level53','level54','level55','level56','level57'],  ings: ['astralEssence','zenithCrystal','apexCrownDust'], dragons: ['starlight','nebulon','celestial','astralApex'], elixir: 'astralApexElixir' }
  };

  // Reverse lookup: dragon typeId -> chapter number (1..15)
  const DRAGON_CHAPTER = {};
  for (const [chStr, info] of Object.entries(CHAPTER_INFO)) {
    const chNum = parseInt(chStr, 10);
    for (const dId of info.dragons) DRAGON_CHAPTER[dId] = chNum;
  }

  // Dragon Categories (matching Potions Overhaul style)
  const DRAGON_CATS = [
    { id: 'all',      label: 'All',         icon: '\ud83d\udc09', color: '#7cf7ff' },
    { id: 'healing',  label: 'Healing',     icon: '\u2764',       color: '#ff6e9c' },
    { id: 'mana',     label: 'Mana',        icon: '\u2726',       color: '#4fc3f7' },
    { id: 'shield',   label: 'Shield',      icon: '\ud83d\udee1', color: '#6ce8ff' },
    { id: 'control',  label: 'Stun/Freeze', icon: '\u2744',       color: '#b3e5fc' },
    { id: 'homing',   label: 'Homing',      icon: '\ud83c\udfaf', color: '#e0aaff' },
    { id: 'pierce',   label: 'Pierce',      icon: '\u2694',       color: '#ff8a65' },
    { id: 'poison',   label: 'Poison',      icon: '\u2620',       color: '#6ee05a' },
    { id: 'speed',    label: 'Speed/Glide', icon: '\u26a1',       color: '#ffe066' },
    { id: 'economy',  label: 'Gold/Loot',   icon: '\ud83d\udcb0', color: '#ffd54a' },
    { id: 'apex',     label: 'Apex',        icon: '\ud83d\udc51', color: '#fff2a6' },
    { id: 'passive',  label: 'Passive',     icon: '\ud83c\udf3f', color: '#7db556' }
  ];
  const DRAGON_CAT_META = {};
  DRAGON_CATS.forEach(c => { DRAGON_CAT_META[c.id] = c; });

  const EXPLICIT_DRAGON_CATS = {
    // Chapter 1 (Passive Companions)
    forest: ['passive', 'healing'],
    fire:   ['passive', 'pierce'],
    ice:    ['passive', 'mana'],
    storm:  ['passive', 'speed'],
    shadow: ['passive', 'economy'],
    golden: ['passive', 'economy', 'apex'],
    // Chapter 2
    magma:   ['pierce'],
    astral:  ['homing', 'control'],
    venom:   ['poison'],
    eclipse: ['mana', 'apex'],
    // Chapter 3
    tidal:      ['healing', 'pierce', 'control'],
    chrono:     ['control', 'homing'],
    mirage:     ['shield', 'homing'],
    primordial: ['apex', 'pierce', 'poison', 'mana', 'control'],
    // Chapter 4
    forge:  ['control', 'pierce'],
    nebula: ['mana', 'homing'],
    aether: ['speed', 'pierce'],
    zenith: ['apex', 'healing', 'shield', 'control', 'mana', 'pierce'],
    // Chapter 5
    dream:      ['mana', 'control', 'homing'],
    prism:      ['shield', 'pierce'],
    void:       ['control', 'pierce'],
    worldheart: ['apex', 'healing', 'mana', 'shield', 'control', 'pierce'],
    // Chapter 6
    horizon:  ['control', 'pierce'],
    solar:    ['healing', 'pierce', 'poison'],
    quasar:   ['mana', 'homing', 'pierce'],
    infinity: ['apex', 'healing', 'mana', 'shield', 'control', 'pierce'],
    // Chapter 7
    boreal:  ['control', 'pierce'],
    aurora:  ['shield', 'mana', 'homing', 'pierce'],
    rime:    ['control', 'pierce'],
    abszero: ['apex', 'healing', 'shield', 'control', 'mana', 'pierce'],
    // Chapter 8
    dune:    ['control', 'pierce'],
    scarab:  ['economy', 'shield', 'homing', 'pierce'],
    oasis:   ['healing', 'mana', 'pierce'],
    pharaoh: ['apex', 'healing', 'mana', 'shield', 'control', 'poison', 'pierce'],
    // Chapter 9
    volt:      ['control', 'pierce'],
    cyclone:   ['speed', 'homing', 'pierce'],
    typhoon:   ['healing', 'mana', 'control', 'pierce'],
    sovereign: ['apex', 'healing', 'mana', 'shield', 'control', 'pierce'],
    // Chapter 10
    dawn:     ['healing', 'control', 'pierce'],
    tapestry: ['mana', 'shield', 'homing', 'pierce'],
    radiance: ['speed', 'control', 'pierce'],
    genesis:  ['apex', 'healing', 'mana', 'shield', 'control', 'poison', 'pierce'],
    // Chapter 11
    umbra:        ['economy', 'control', 'pierce'],
    penumbra:     ['mana', 'shield', 'homing', 'pierce'],
    corona:       ['healing', 'control', 'pierce'],
    totalEclipse: ['apex', 'healing', 'mana', 'shield', 'control', 'pierce'],
    // Chapter 12
    bramble:   ['economy', 'poison', 'pierce'],
    spore:     ['healing', 'mana', 'homing', 'pierce'],
    canopy:    ['speed', 'control', 'pierce'],
    worldroot: ['apex', 'healing', 'mana', 'shield', 'control', 'poison', 'pierce'],
    // Chapter 13
    cogwork:    ['economy', 'control', 'pierce'],
    pendulum:   ['mana', 'shield', 'homing', 'pierce'],
    mainspring: ['healing', 'control', 'pierce'],
    horologium: ['apex', 'healing', 'mana', 'shield', 'control', 'pierce'],
    // Chapter 14
    obsidian:         ['economy', 'control', 'pierce'],
    plasma:           ['mana', 'shield', 'homing', 'pierce'],
    ruby:             ['healing', 'control', 'pierce'],
    calderaSovereign: ['apex', 'healing', 'mana', 'shield', 'control', 'pierce'],
    // Chapter 15
    starlight:  ['economy', 'control', 'pierce'],
    nebulon:    ['mana', 'shield', 'homing', 'pierce'],
    celestial:  ['healing', 'control', 'pierce'],
    astralApex: ['apex', 'healing', 'mana', 'shield', 'control', 'poison', 'pierce']
  };

  function getDragonChapter(typeId) {
    return DRAGON_CHAPTER[typeId] || 1;
  }

  function getDragonCategories(typeId) {
    if (EXPLICIT_DRAGON_CATS[typeId]) return EXPLICIT_DRAGON_CATS[typeId];
    const def = (typeof DRAGON_TYPES !== 'undefined' && DRAGON_TYPES[typeId]) || null;
    if (!def) return ['pierce'];
    const txt = ((def.abilityName || '') + ' ' + (def.abilityDesc || '')).toLowerCase();
    const out = [];
    if (def.role !== 'offensive') out.push('passive');
    if (/heal|heart|restore/.test(txt)) out.push('healing');
    if (/mana/.test(txt)) out.push('mana');
    if (/shield|ward/.test(txt)) out.push('shield');
    if (/stun|freeze|slow|sleep/.test(txt)) out.push('control');
    if (/homing|seek/.test(txt)) out.push('homing');
    if (/pierc|beam|lance|bolt|damage/.test(txt)) out.push('pierce');
    if (/poison|venom/.test(txt)) out.push('poison');
    if (/speed|glide|jump|gale/.test(txt)) out.push('speed');
    if (/gold|magnet|loot|\+\d+g/.test(txt)) out.push('economy');
    return out.length ? out : ['pierce'];
  }

  function formatChapterBadge(chNum, foundLevel) {
    const info = CHAPTER_INFO[chNum] || CHAPTER_INFO[1];
    const lvlPart = foundLevel ? (' \u2022 ' + foundLevel.replace(/^Level \d+:\s*/i, '')) : '';
    return '<span class="dq-ch-badge" style="color:' + info.color + ';border-color:' + info.color + '66;">Ch. ' + chNum + ' \u2022 ' + info.name + lvlPart + '</span>';
  }

  function formatDragonTags(typeId) {
    return getDragonCategories(typeId).map(cid => {
      const m = DRAGON_CAT_META[cid];
      if (!m) return '';
      return '<span class="dq-tag-pill" style="color:' + m.color + ';border-color:' + m.color + '55;">' + m.icon + ' ' + m.label + '</span>';
    }).join('');
  }

  // -----------------------------------------------------------------------
  // 2. PART A — FIX LUMI TOAST OVERLAPPING BOSS HEALTH BAR
  // -----------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('ux-dq-styles')) return;
    const st = document.createElement('style');
    st.id = 'ux-dq-styles';
    st.textContent = [
      // Keep Boss Health Bar strictly on top & move Lumi toast cleanly below it when boss is active
      '#boss-bar { z-index: 20 !important; }',
      'body.is-touch.boss-bar-visible #lumi-toast, body.is-touch #game-container:has(#boss-bar.visible) #lumi-toast {',
      '  top: calc(86px + env(safe-area-inset-top, 0px)) !important;',
      '  max-width: min(56vw, 300px) !important;',
      '  padding: 3px 9px !important;',
      '  font-size: 9.5px !important;',
      '}',
      'body:not(.is-touch).boss-bar-visible #lumi-toast, body:not(.is-touch) #game-container:has(#boss-bar.visible) #lumi-toast {',
      '  top: 56px;',
      '}',
      '@media (max-height: 460px) {',
      '  body:not(.is-touch) #boss-bar { bottom: 56px; padding: 5px 10px; }',
      '  body:not(.is-touch) #lumi-toast { top: 48px; padding: 5px 12px; font-size: 11px; }',
      '}',

      // Shared Dragon & Quest Filter Bars (matches Potions Overhaul look + mobile scroll)
      '.dq-cat-bar { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid rgba(124, 247, 255, 0.16); }',
      '.dq-chip { display: inline-flex; align-items: center; gap: 4px; padding: 4px 9px; min-height: 28px; border-radius: 999px; border: 1px solid rgba(120, 84, 184, 0.45); background: rgba(12, 9, 36, 0.85); color: #dcebf7; font-family: var(--font-ui); font-size: 11px; font-weight: 700; cursor: pointer; touch-action: manipulation; }',
      '.dq-chip:active { transform: scale(0.95); }',
      '.dq-chip.active { background: rgba(124, 247, 255, 0.22); border-color: #7cf7ff; color: #ffffff; }',
      '.dq-chip.has-claim { border-color: rgba(255, 213, 74, 0.85); color: #fff6cc; }',
      '.dq-chip.is-done { border-color: rgba(125, 181, 86, 0.65); color: #c8ffaa; }',
      '.dq-chip.is-locked { opacity: 0.48; }',
      '.dq-cnt { font-size: 9.5px; opacity: 0.78; padding: 1px 5px; border-radius: 999px; background: rgba(255, 255, 255, 0.1); }',
      '.dq-subbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }',
      '.dq-select { padding: 5px 9px; border-radius: 9px; border: 1.5px solid rgba(199, 125, 255, 0.65); background: #1a1038; color: #fff6cc; font-family: var(--font-ui); font-size: 11.5px; font-weight: 700; outline: none; cursor: pointer; }',
      '.dq-select option { background: #140c2e; color: #f3e8ff; }',
      '.dq-ch-badge { display: inline-block; font-size: 9.5px; font-weight: 800; padding: 1.5px 7px; border-radius: 999px; background: rgba(10, 8, 28, 0.8); border: 1px solid rgba(124, 247, 255, 0.35); margin-top: 4px; }',
      '.dq-tag-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }',
      '.dq-tag-pill { font-size: 9.5px; font-weight: 800; padding: 1px 6px; border-radius: 999px; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.15); }',
      '.dq-egg-btn { flex-direction: column !important; align-items: flex-start !important; gap: 4px !important; text-align: left !important; }',
      '.dq-egg-top { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 6px; }',
      '.dq-egg-meta { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 4px; flex-wrap: wrap; font-size: 9.5px; opacity: 0.88; }',
      '.dq-quest-ch-bar { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid rgba(124, 247, 255, 0.18); }',
      '.dq-claim-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #ffd54a; margin-left: 2px; }',
      '.dq-ch-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; padding: 8px 11px; border-radius: 10px; background: rgba(14, 10, 38, 0.85); border: 1px solid rgba(124, 247, 255, 0.25); }',
      'body.is-touch .dq-cat-bar, body.is-touch .dq-quest-ch-bar { flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; }',
      'body.is-touch .dq-cat-bar::-webkit-scrollbar, body.is-touch .dq-quest-ch-bar::-webkit-scrollbar { display: none; }',
      'body.is-touch .dq-chip { flex-shrink: 0; padding: 4px 8px; min-height: 26px; font-size: 10px; }'
    ].join('\n');
    document.head.appendChild(st);
  }
  injectStyles();

  // Observe #boss-bar class changes (works even in older mobile browsers without :has())
  function bindBossBarObserver() {
    const bb = document.getElementById('boss-bar');
    if (!bb || bb.dataset.uxBossBound) return;
    bb.dataset.uxBossBound = '1';
    const sync = () => {
      document.body.classList.toggle('boss-bar-visible', bb.classList.contains('visible'));
    };
    sync();
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(sync).observe(bb, { attributes: true, attributeFilter: ['class'] });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindBossBarObserver);
  } else {
    bindBossBarObserver();
  }

  // Shorten "Not enough mana!" Lumi hint duration so it doesn't linger during boss fights
  if (typeof UIManager !== 'undefined' && UIManager.prototype && typeof UIManager.prototype.showHint === 'function') {
    const origShowHint = UIManager.prototype.showHint;
    UIManager.prototype.showHint = function (msg) {
      bindBossBarObserver();
      const res = origShowHint.apply(this, arguments);
      if (typeof msg === 'string' && /not enough mana/i.test(msg)) {
        this.toastTimer = 1.85;
      }
      return res;
    };
  }

  // -----------------------------------------------------------------------
  // 3. PART B — CHAPTER-SPECIFIC QUESTS (ALL 15 CHAPTERS)
  // -----------------------------------------------------------------------
  function loadQuestState() {
    try {
      const raw = localStorage.getItem(QUEST_SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          claimed: Array.isArray(parsed.claimed) ? parsed.claimed : [],
          herbsCollected: (parsed.herbsCollected && typeof parsed.herbsCollected === 'object') ? parsed.herbsCollected : {}
        };
      }
    } catch (_) {}
    return { claimed: [], herbsCollected: {} };
  }

  function saveQuestState(st) {
    try {
      localStorage.setItem(QUEST_SAVE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function buildChapterQuests(ch) {
    const info = CHAPTER_INFO[ch];
    if (!info || ch <= 1) return [];
    const tier = ch - 1; // 1..14
    const lvlCount = info.levels.length;
    const herbTarget = ch <= 6 ? 3 : 4;
    const slayTarget = ch <= 5 ? 4 : (ch <= 10 ? 5 : 7);

    const ingNames = info.ings.map(id => (typeof INGREDIENTS !== 'undefined' && INGREDIENTS[id]) ? INGREDIENTS[id].name : id);
    const primaryIng = info.ings[0];
    const primaryIngName = ingNames[0];
    const elixirRec = (typeof POTION_RECIPES !== 'undefined') ? POTION_RECIPES.find(r => r.id === info.elixir) : null;
    const elixirName = elixirRec ? elixirRec.name : 'Chapter Elixir';

    const g1 = 20 + tier * 10;
    const g2 = 30 + tier * 12;
    const g3 = 40 + tier * 14;
    const g4 = 65 + tier * 22;
    const d1 = ch >= 10 ? 2 : 1;
    const d2 = ch >= 8 ? 2 : 1;
    const d3 = ch >= 7 ? 2 : 1;
    const d4 = ch >= 11 ? 4 : (ch >= 6 ? 3 : 2);

    return [
      {
        id: 'ch' + ch + '_forage',
        chapter: ch,
        kind: 'forage',
        title: info.name + ' Forager',
        desc: 'Gather ' + herbTarget + ' Chapter ' + ch + ' ingredients (' + ingNames.join(', ') + ').',
        target: herbTarget,
        reward: { gold: g1, diamonds: d1, ingId: primaryIng, ingQty: 2 },
        rewardDesc: '+' + g1 + ' Gold, +' + d1 + ' Diamond' + (d1 > 1 ? 's' : '') + ' & +2 ' + primaryIngName
      },
      {
        id: 'ch' + ch + '_slay',
        chapter: ch,
        kind: 'slay',
        title: 'Cleanse ' + info.name,
        desc: 'Defeat ' + slayTarget + ' enemies across Chapter ' + ch + ' realms.',
        target: slayTarget,
        reward: { gold: g2, diamonds: d2 },
        rewardDesc: '+' + g2 + ' Gold & +' + d2 + ' Diamond' + (d2 > 1 ? 's' : '')
      },
      {
        id: 'ch' + ch + '_dragon',
        chapter: ch,
        kind: 'dragon',
        title: 'Tame a Chapter ' + ch + ' Dragon',
        desc: 'Hatch at least 1 dragon native to ' + info.name + ' in the Starlight Hatchery.',
        target: 1,
        reward: { gold: g3, diamonds: d3, ingId: 'dragonScale', ingQty: 1 },
        rewardDesc: '+' + g3 + ' Gold, +' + d3 + ' Diamond' + (d3 > 1 ? 's' : '') + ' & +1 Dragon Scale'
      },
      {
        id: 'ch' + ch + '_conquer',
        chapter: ch,
        kind: 'conquer',
        title: 'Conquer ' + info.name,
        desc: 'Clear all ' + lvlCount + ' realms and defeat the Chapter ' + ch + ' bosses.',
        target: lvlCount,
        reward: { gold: g4, diamonds: d4, potionId: info.elixir, potionQty: 1 },
        rewardDesc: '+' + g4 + ' Gold, +' + d4 + ' Diamonds & +1 ' + elixirName
      }
    ];
  }

  const CHAPTER_QUEST_MAP = {};
  for (let ch = 2; ch <= 15; ch++) {
    CHAPTER_QUEST_MAP[ch] = buildChapterQuests(ch);
  }

  // -----------------------------------------------------------------------
  // 4. STATE CONTROLLER FOR HATCHERY FILTERS & CHAPTER QUESTS
  // -----------------------------------------------------------------------
  const UxDQ = {
    questState: loadQuestState(),
    // Hatchery filters
    nestCat: 'all',
    nestChapter: 0,      // 0 = All Chapters
    dragonCat: 'all',
    dragonChapter: 0,
    dragonStatus: 'all', // 'all' | 'awaken' | 'feed'
    codexCat: 'all',
    codexChapter: 0,
    // Quest Journal selected chapter
    questChapter: 1,
    // Snapshot for cumulative herb tracking
    _prevIngs: null,

    getDragonChapter,
    getDragonCategories,
    CHAPTER_INFO,

    // Track newly gathered chapter herbs cumulatively so spending them never loses quest progress
    trackHerbDelta(g) {
      if (!g || !g.ingredients) return;
      if (!this._prevIngs) {
        this._prevIngs = { ...g.ingredients };
        return;
      }
      let dirty = false;
      for (let ch = 2; ch <= 15; ch++) {
        const info = CHAPTER_INFO[ch];
        let delta = 0;
        for (const id of info.ings) {
          const cur = g.ingredients[id] || 0;
          const prev = this._prevIngs[id] || 0;
          if (cur > prev) delta += (cur - prev);
          this._prevIngs[id] = cur;
        }
        if (delta > 0) {
          const key = 'ch' + ch;
          this.questState.herbsCollected[key] = (this.questState.herbsCollected[key] || 0) + delta;
          dirty = true;
        }
      }
      if (dirty) saveQuestState(this.questState);
    },

    isChapterUnlocked(g, ch) {
      if (ch <= 1) return true;
      const info = CHAPTER_INFO[ch];
      if (!info || !g || !Array.isArray(g.unlockedLevels)) return false;
      return info.levels.some(id => g.unlockedLevels.includes(id));
    },

    getChapterQuestProgress(g, q) {
      const info = CHAPTER_INFO[q.chapter];
      if (!info || !g) return 0;
      if (q.kind === 'forage') {
        const invSum = info.ings.reduce((acc, id) => acc + ((g.ingredients && g.ingredients[id]) || 0), 0);
        const recSum = this.questState.herbsCollected['ch' + q.chapter] || 0;
        return Math.max(invSum, recSum);
      }
      if (q.kind === 'slay') {
        let total = 0;
        for (const lid of info.levels) {
          const st = g.worldProgress && g.worldProgress[lid];
          if (st && Array.isArray(st.deadEnemies)) total += st.deadEnemies.length;
        }
        return total;
      }
      if (q.kind === 'dragon') {
        const owned = (g.dragons || []).some(d => info.dragons.includes(d.type));
        const disc = g.discoveredDragons && info.dragons.some(id => typeof g.discoveredDragons[id] === 'number');
        return (owned || disc) ? 1 : 0;
      }
      if (q.kind === 'conquer') {
        const cleared = g.clearedLevels || [];
        return info.levels.filter(id => cleared.includes(id)).length;
      }
      return 0;
    },

    isChapterQuestClaimed(qId) {
      return this.questState.claimed.includes(qId);
    },

    isChapterQuestReady(g, q) {
      return !this.isChapterQuestClaimed(q.id) && this.getChapterQuestProgress(g, q) >= q.target;
    },

    hasAnyChapterClaimable(g, ch) {
      if (ch === 1) {
        return !!(g && g.quests && g.quests.active.some(qId => g.isQuestReady(qId)));
      }
      const list = CHAPTER_QUEST_MAP[ch] || [];
      return list.some(q => this.isChapterQuestReady(g, q));
    },

    isChapterAllComplete(g, ch) {
      if (ch === 1) {
        return !!(g && g.quests && g.quests.completed.length >= Object.keys(QUEST_DEFS).length);
      }
      const list = CHAPTER_QUEST_MAP[ch] || [];
      return list.length > 0 && list.every(q => this.isChapterQuestClaimed(q.id));
    },

    claimChapterQuest(g, qId) {
      let targetQ = null;
      for (let ch = 2; ch <= 15; ch++) {
        const found = (CHAPTER_QUEST_MAP[ch] || []).find(q => q.id === qId);
        if (found) { targetQ = found; break; }
      }
      if (!targetQ || !this.isChapterQuestReady(g, targetQ)) return false;

      this.questState.claimed.push(targetQ.id);
      saveQuestState(this.questState);

      const rw = targetQ.reward || {};
      if (rw.gold) g.gold += rw.gold;
      if (rw.diamonds) g.diamonds += rw.diamonds;
      if (rw.ingId && rw.ingQty) {
        g.ingredients[rw.ingId] = (g.ingredients[rw.ingId] || 0) + rw.ingQty;
        if (this._prevIngs) this._prevIngs[rw.ingId] = g.ingredients[rw.ingId];
      }
      if (rw.potionId && rw.potionQty) {
        g.potions[rw.potionId] = (g.potions[rw.potionId] || 0) + rw.potionQty;
        if (Array.isArray(g.discoveredRecipes) && !g.discoveredRecipes.includes(rw.potionId)) {
          g.discoveredRecipes.push(rw.potionId);
        }
      }

      if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
      if (g.addFloatingText && g.player) {
        g.addFloatingText(g.player.x, g.player.y - 64, 'Quest Claimed: ' + targetQ.title + '!', '#ffd54a');
      }
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.updateQuestTracker();
      g.syncUxBadges();
      g.saveProgress();
      return true;
    },

    // ---------------------------------------------------------------------
    // 5. CHAPTER-AWARE QUEST JOURNAL MODAL RENDERER
    // ---------------------------------------------------------------------
    renderChapterQuestModal(g) {
      const titleEl = document.getElementById('quest-modal-title');
      const subEl = document.getElementById('quest-modal-sub');
      const bodyEl = document.getElementById('quest-modal-body');
      if (!bodyEl) return;

      const curCh = (g.level && g.level.chapter) || 1;
      const viewCh = this.questChapter || curCh;
      const chInfo = CHAPTER_INFO[viewCh] || CHAPTER_INFO[1];

      // Total completed across all 15 chapters
      const ch1Done = (g.quests && g.quests.completed) ? g.quests.completed.length : 0;
      const totalDone = ch1Done + this.questState.claimed.length;
      const totalQuests = Object.keys(QUEST_DEFS).length + 14 * 4;

      if (titleEl) titleEl.textContent = 'Chapter ' + viewCh + ' Quests \u2014 ' + chInfo.name;
      if (subEl) subEl.textContent = 'All Chapters Completed: ' + totalDone + '/' + totalQuests + ' \u2022 Select any chapter below to view & claim its quests.';

      // Chapter Selector Strip (Ch. 1 .. Ch. 15)
      let html = '<div class="dq-quest-ch-bar">';
      for (let ch = 1; ch <= 15; ch++) {
        const unlocked = this.isChapterUnlocked(g, ch);
        const ready = this.hasAnyChapterClaimable(g, ch);
        const allDone = this.isChapterAllComplete(g, ch);
        const act = viewCh === ch ? ' active' : '';
        const cls = 'dq-chip' + act + (ready ? ' has-claim' : (allDone ? ' is-done' : '')) + (!unlocked ? ' is-locked' : '');
        const badge = ready ? '<span class="dq-claim-dot"></span>' : (allDone ? ' \u2713' : (ch === curCh ? ' \u2605' : ''));
        html += '<button class="' + cls + '" data-q-ch="' + ch + '">Ch. ' + ch + badge + '</button>';
      }
      html += '</div>';

      if (viewCh === 1) {
        // Chapter 1: Original Home Village NPC Quests
        html += '<div class="dq-ch-header">' +
          '<div><strong style="color:#7db556;font-size:12.5px;">Chapter 1: Whispering Woods (Home Village)</strong>' +
          '<div style="font-size:11px;opacity:0.78;margin-top:2px;">Completed: ' + ch1Done + '/' + Object.keys(QUEST_DEFS).length + ' \u2022 Double Jump: ' + (g.doubleJumpUnlocked ? 'Unlocked!' : 'Visit Archmage Zephyr') + '</div></div>' +
          (curCh !== 1 ? '<button class="neon-btn small" data-q-travel="level1">Visit Village</button>' : '') +
          '</div>';

        html += '<div class="grid-cards">';
        for (const q of Object.values(QUEST_DEFS)) {
          const done = g.quests.completed.includes(q.id);
          const active = g.quests.active.includes(q.id);
          const prog = Math.min(q.target, g.getQuestProgress(q.id));
          const pct = Math.round((prog / q.target) * 100);
          const statusText = done ? 'Completed' : (active ? (prog >= q.target ? 'Ready to Turn In!' : 'Active (' + prog + '/' + q.target + ')') : 'Available');
          const statusCol = done ? PALETTE.lime : (active ? PALETTE.gold : PALETTE.cyan);
          html += '<div class="item-card ' + (active ? 'highlight' : '') + '">' +
            '<div>' +
            '  <div class="item-title"><span>' + q.title + '</span><span style="font-size:10.5px;color:' + statusCol + ';">' + statusText + '</span></div>' +
            '  <div class="item-desc" style="margin-top:4px;">' + q.desc + '</div>' +
            '  <div style="font-size:10.5px;margin-top:5px;color:' + PALETTE.cyan + ';">Giver: ' + NPC_DEFS[q.giver].name + ' \u2022 Reward: ' + q.rewardDesc + '</div>' +
            '  <div class="xp-track"><div class="xp-fill" style="width:' + (done ? 100 : pct) + '%;"></div></div>' +
            '</div></div>';
        }
        html += '</div>';
      } else {
        // Chapters 2-15: Chapter-Specific Quests
        const list = CHAPTER_QUEST_MAP[viewCh] || [];
        const unlocked = this.isChapterUnlocked(g, viewCh);
        const claimedCnt = list.filter(q => this.isChapterQuestClaimed(q.id)).length;
        const readyList = list.filter(q => this.isChapterQuestReady(g, q));

        html += '<div class="dq-ch-header" style="border-color:' + chInfo.color + '66;">' +
          '<div><strong style="color:' + chInfo.color + ';font-size:12.5px;">Chapter ' + viewCh + ': ' + chInfo.name + (viewCh === curCh ? ' (Current Chapter)' : '') + '</strong>' +
          '<div style="font-size:11px;opacity:0.8;margin-top:2px;">' +
          (unlocked ? ('Quests Claimed: ' + claimedCnt + '/' + list.length + ' \u2022 Realms: ' + chInfo.levels.length) : 'Locked \u2014 Defeat prior chapter boss to unlock this realm.') +
          '</div></div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          (readyList.length > 1 ? '<button class="neon-btn small gold" id="btn-claim-all-ch">Claim All (' + readyList.length + ')</button>' : '') +
          (unlocked && viewCh !== curCh ? '<button class="neon-btn small" data-q-travel="' + chInfo.levels[0] + '">Travel to Ch. ' + viewCh + '</button>' : '') +
          '</div></div>';

        html += '<div class="grid-cards">';
        for (const q of list) {
          const claimed = this.isChapterQuestClaimed(q.id);
          const rawProg = this.getChapterQuestProgress(g, q);
          const prog = Math.min(q.target, rawProg);
          const ready = !claimed && prog >= q.target;
          const pct = Math.round((prog / q.target) * 100);
          const statusText = claimed ? 'Claimed \u2713' : (ready ? 'Ready to Claim!' : (unlocked ? ('In Progress (' + prog + '/' + q.target + ')') : 'Locked'));
          const statusCol = claimed ? PALETTE.lime : (ready ? PALETTE.gold : PALETTE.cyan);

          html += '<div class="item-card ' + (ready ? 'highlight' : '') + '">' +
            '<div>' +
            '  <div class="item-title"><span>' + q.title + '</span><span style="font-size:10.5px;color:' + statusCol + ';">' + statusText + '</span></div>' +
            '  <div class="item-desc" style="margin-top:4px;">' + q.desc + '</div>' +
            '  <div style="font-size:10.5px;margin-top:5px;color:' + chInfo.color + ';">Reward: ' + q.rewardDesc + '</div>' +
            '  <div class="xp-track"><div class="xp-fill" style="width:' + (claimed ? 100 : pct) + '%;"></div></div>' +
            '</div>' +
            (ready ? '<button class="neon-btn small gold" data-claim-chq="' + q.id + '">Claim Reward</button>' : '') +
            '</div>';
        }
        html += '</div>';
      }

      bodyEl.innerHTML = html;

      bodyEl.querySelectorAll('[data-q-ch]').forEach(btn => btn.addEventListener('click', () => {
        this.questChapter = parseInt(btn.getAttribute('data-q-ch'), 10) || 1;
        this.renderChapterQuestModal(g);
      }));
      bodyEl.querySelectorAll('[data-claim-chq]').forEach(btn => btn.addEventListener('click', () => {
        this.claimChapterQuest(g, btn.getAttribute('data-claim-chq'));
        this.renderChapterQuestModal(g);
      }));
      const claimAllBtn = document.getElementById('btn-claim-all-ch');
      if (claimAllBtn) {
        claimAllBtn.addEventListener('click', () => {
          const list = CHAPTER_QUEST_MAP[viewCh] || [];
          for (const q of list) {
            if (this.isChapterQuestReady(g, q)) this.claimChapterQuest(g, q.id);
          }
          this.renderChapterQuestModal(g);
        });
      }
      bodyEl.querySelectorAll('[data-q-travel]').forEach(btn => btn.addEventListener('click', () => {
        const lid = btn.getAttribute('data-q-travel');
        g.closeQuestModal();
        if (typeof g.travelToLevel === 'function') g.travelToLevel(lid);
      }));
    },

    // Update #quest-tracker HUD pill for Chapters 2-15 with live chapter quest progress
    updateChapterHudTracker(g) {
      if (!g || !g.level || g.mode === 'title') return;
      const ch = g.level.chapter || 1;
      if (ch <= 1) return; // Chapter 1 keeps original Village quest tracker

      const box = document.getElementById('quest-tracker');
      const labelEl = document.getElementById('qt-label');
      const bodyEl = document.getElementById('qt-body');
      if (!box || !labelEl || !bodyEl) return;

      box.classList.add('visible');
      const info = CHAPTER_INFO[ch] || { name: 'Chapter ' + ch };
      const list = CHAPTER_QUEST_MAP[ch] || [];
      const claimedCnt = list.filter(q => this.isChapterQuestClaimed(q.id)).length;
      const readyQ = list.find(q => this.isChapterQuestReady(g, q));
      const activeQ = list.find(q => !this.isChapterQuestClaimed(q.id));

      let label, body;
      if (readyQ) {
        label = 'Ch. ' + ch + ' \u2022 Claim Reward!';
        body = 'Tap to claim: ' + readyQ.title;
      } else if (activeQ) {
        const prog = Math.min(activeQ.target, this.getChapterQuestProgress(g, activeQ));
        label = 'Ch. ' + ch + ' \u2022 ' + info.name + ' (' + claimedCnt + '/' + list.length + ')';
        body = activeQ.title + ' (' + prog + '/' + activeQ.target + ')';
      } else {
        label = 'Ch. ' + ch + ' \u2022 Chapter Mastered!';
        body = 'All 4 ' + info.name + ' quests complete!';
      }

      const sig = label + '|' + body;
      if (box.dataset.dqTrackerSig === sig) return;
      box.dataset.dqTrackerSig = sig;
      box.dataset.lastBanner = sig;
      labelEl.textContent = label;
      bodyEl.textContent = body;
    },

    // ---------------------------------------------------------------------
    // 6. CATEGORIZED HATCHERY MODAL (EGGS, MY DRAGONS, CODEX + CHAPTER TAGS)
    // ---------------------------------------------------------------------
    buildChapterOptions(selectedCh, countMap) {
      let opts = '<option value="0"' + (selectedCh === 0 ? ' selected' : '') + '>All Chapters</option>';
      for (let ch = 1; ch <= 15; ch++) {
        const cnt = countMap ? (countMap[ch] || 0) : null;
        const suffix = cnt !== null ? (' (' + cnt + ')') : '';
        opts += '<option value="' + ch + '"' + (selectedCh === ch ? ' selected' : '') + '>Ch. ' + ch + ': ' + CHAPTER_INFO[ch].name + suffix + '</option>';
      }
      return opts;
    },

    renderCategorizedHatchery(g, origRender) {
      const titleEl = document.getElementById('hatchery-modal-title');
      const subEl = document.getElementById('hatchery-modal-sub');
      const bodyEl = document.getElementById('hatchery-modal-body');
      if (!bodyEl || typeof DRAGON_TYPES === 'undefined') return origRender.call(g);

      document.getElementById('htab-nests').classList.toggle('active', g.hatcheryTab === 'nests');
      document.getElementById('htab-dragons').classList.toggle('active', g.hatcheryTab === 'dragons');
      document.getElementById('htab-missions').classList.toggle('active', g.hatcheryTab === 'missions');
      document.getElementById('htab-codex').classList.toggle('active', g.hatcheryTab === 'codex');

      // Missions tab: keep original intact
      if (g.hatcheryTab === 'missions') {
        return origRender.call(g);
      }

      const allTypes = Object.values(DRAGON_TYPES);

      // -------------------- TAB 1: NESTS & EGGS --------------------
      if (g.hatcheryTab === 'nests') {
        titleEl.textContent = 'Starlight Hatchery \u2014 Nests & Eggs';
        subEl.textContent = 'Gold: ' + g.gold + ' \u2022 Diamonds: ' + g.diamonds + ' \u2022 Filter eggs by ability category or chapter discovered.';

        if (g.selectedEggIdx >= g.eggs.length) g.selectedEggIdx = Math.max(0, g.eggs.length - 1);
        const egg = g.eggs[g.selectedEggIdx] || null;
        const dt = egg ? DRAGON_TYPES[egg.type] : null;
        const potRec = dt ? POTION_RECIPES.find(r => r.id === dt.hatchPotion) : null;
        const havePot = potRec ? (g.potions[potRec.id] || 0) : 0;
        const eggCh = egg ? (egg.foundInChapter || getDragonChapter(egg.type)) : 1;

        // Category counts across all adoptable/egg species
        const catCounts = { all: allTypes.length };
        for (const c of DRAGON_CATS) if (c.id !== 'all') catCounts[c.id] = 0;
        const chCounts = {};
        for (const info of allTypes) {
          const ch = getDragonChapter(info.id);
          chCounts[ch] = (chCounts[ch] || 0) + 1;
          for (const cid of getDragonCategories(info.id)) {
            if (catCounts[cid] !== undefined) catCounts[cid]++;
          }
        }

        // Top Filter Bar (Categories + Chapter dropdown)
        let html = '<div class="dq-cat-bar">';
        for (const c of DRAGON_CATS) {
          html += '<button class="dq-chip' + (this.nestCat === c.id ? ' active' : '') + '" data-nest-cat="' + c.id + '">' +
            '<span>' + c.icon + ' ' + c.label + '</span><span class="dq-cnt">' + (catCounts[c.id] || 0) + '</span></button>';
        }
        html += '</div>';

        html += '<div class="dq-subbar">' +
          '<span style="font-size:11px;color:rgba(210,228,244,0.78);">Dormant Eggs: <strong style="color:#ffd54a;">' + g.eggs.length + '</strong> \u2022 Species: ' + allTypes.length + '</span>' +
          '<select class="dq-select" id="nest-ch-select">' + this.buildChapterOptions(this.nestChapter, chCounts) + '</select>' +
          '</div>';

        // Left Stage Box (Nest Canvas + Hatch Controls)
        html += '<div class="studio-layout"><div class="stage-box">' +
          '<canvas id="hatchery-canvas" width="240" height="142"></canvas>';

        if (dt) {
          html += '<div style="margin-bottom:5px;">' + formatChapterBadge(eggCh, egg && egg.foundInLevel) + '</div>' +
            '<div class="dq-tag-row" style="justify-content:center;margin-bottom:6px;">' + formatDragonTags(dt.id) + '</div>';
        }

        html += '<div style="font-size:12px;font-weight:700;color:' + PALETTE.diamond + ';margin-bottom:8px;">' +
          (g.hatchAnim.msg || (dt ? (dt.name + ' (' + dt.title + ') Egg \u2014 Needs 1x ' + (potRec ? potRec.name : '?') + ' (Have: ' + havePot + ')') : 'No egg in nest! Find eggs in the realms or adopt below.')) +
          '</div>';

        if (dt && !g.hatchAnim.active) {
          const reqHerbs = potRec ? potRec.ingredients.map(id => (INGREDIENTS[id] ? INGREDIENTS[id].name : id)).join(' + ') : '';
          html += '<button class="neon-btn small lime" id="btn-hatch-egg" style="width:100%;" ' + (havePot > 0 ? '' : 'disabled') + '>' +
            (havePot > 0 ? ('Pour ' + potRec.name + ' & Hatch!') : ('Need ' + (potRec ? potRec.name : 'Potion') + ' (' + reqHerbs + ')')) +
            '</button>';
          if (havePot <= 0 && potRec) {
            html += '<button class="neon-btn small" id="btn-goto-recipe" style="width:100%;margin-top:6px;">Open ' + (g.atWitchHut ? 'Cauldron' : 'Recipes') + ' for ' + potRec.name + '</button>';
          }
        }
        html += '</div><div>';

        // Right Column A: Filtered Dormant Eggs
        const filteredEggs = g.eggs
          .map((eg, realIdx) => ({ eg, realIdx, info: DRAGON_TYPES[eg.type], ch: eg.foundInChapter || getDragonChapter(eg.type) }))
          .filter(item => {
            if (!item.info) return false;
            if (this.nestChapter > 0 && item.ch !== this.nestChapter) return false;
            if (this.nestCat !== 'all' && !getDragonCategories(item.info.id).includes(this.nestCat)) return false;
            return true;
          });

        html += '<div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:' + PALETTE.cyan + ';margin-bottom:7px;">Dormant Eggs (' + filteredEggs.length + '/' + g.eggs.length + ')</div>';
        if (filteredEggs.length === 0) {
          html += '<div class="item-card" style="margin-bottom:10px;"><div class="item-desc">' +
            (g.eggs.length === 0 ? 'Your egg basket is empty. Explore the realms or adopt an egg below!' : 'No dormant eggs match this category/chapter filter.') +
            '</div></div>';
        } else {
          html += '<div class="ing-grid" style="margin-bottom:10px;">';
          for (const { eg, realIdx, info, ch } of filteredEggs) {
            const icons = getDragonCategories(info.id).slice(0, 3).map(c => DRAGON_CAT_META[c] ? DRAGON_CAT_META[c].icon : '').join('');
            const chCol = (CHAPTER_INFO[ch] && CHAPTER_INFO[ch].color) || '#7cf7ff';
            const selStyle = realIdx === g.selectedEggIdx ? ('border-color:' + info.color + ';background:rgba(74,184,196,0.18);') : '';
            html += '<button class="ing-btn dq-egg-btn" data-sel-egg="' + realIdx + '" style="' + selStyle + '">' +
              '<div class="dq-egg-top"><span><span class="dot-swatch" style="background:' + info.color + ';"></span>' + info.name + '</span><span style="font-size:10px;color:' + chCol + ';font-weight:800;">Ch. ' + ch + '</span></div>' +
              '<div class="dq-egg-meta"><span>' + info.title + '</span><span>' + icons + '</span></div>' +
              '</button>';
          }
          html += '</div>';
        }

        // Right Column B: Filtered Adoptable Rare Dragon Eggs
        const filteredAdopt = allTypes.filter(info => {
          const ch = getDragonChapter(info.id);
          if (this.nestChapter > 0 && ch !== this.nestChapter) return false;
          if (this.nestCat !== 'all' && !getDragonCategories(info.id).includes(this.nestCat)) return false;
          return true;
        });

        html += '<div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:' + PALETTE.gold + ';margin-bottom:7px;">Adopt Rare Dragon Eggs (' + filteredAdopt.length + ')</div>';
        if (filteredAdopt.length === 0) {
          html += '<div class="item-card"><div class="item-desc">No dragon eggs in this category &amp; chapter combination.</div></div>';
        } else {
          html += '<div class="ing-grid">';
          for (const info of filteredAdopt) {
            const ch = getDragonChapter(info.id);
            const chCol = (CHAPTER_INFO[ch] && CHAPTER_INFO[ch].color) || '#7cf7ff';
            const canAfford = g.gold >= info.eggGold && g.diamonds >= info.eggDiamonds;
            const priceStr = [info.eggGold ? (info.eggGold + 'G') : '', info.eggDiamonds ? (info.eggDiamonds + 'D') : ''].filter(Boolean).join('+');
            const icons = getDragonCategories(info.id).slice(0, 3).map(c => DRAGON_CAT_META[c] ? DRAGON_CAT_META[c].icon : '').join('');
            html += '<button class="ing-btn dq-egg-btn" data-buy-egg="' + info.id + '" ' + (canAfford ? '' : 'disabled') + '>' +
              '<div class="dq-egg-top"><span><span class="dot-swatch" style="background:' + info.color + ';"></span>' + info.name + '</span><span style="color:' + PALETTE.gold + ';font-size:10px;">' + priceStr + '</span></div>' +
              '<div class="dq-egg-meta"><span style="color:' + chCol + ';">Ch. ' + ch + ' \u2022 ' + info.title + '</span><span>' + icons + '</span></div>' +
              '</button>';
          }
          html += '</div>';
        }
        html += '</div></div>';
        bodyEl.innerHTML = html;

        // Bind Nest events
        bodyEl.querySelectorAll('[data-nest-cat]').forEach(btn => btn.addEventListener('click', () => {
          this.nestCat = btn.getAttribute('data-nest-cat');
          g.renderHatcheryModal();
        }));
        const chSel = document.getElementById('nest-ch-select');
        if (chSel) chSel.addEventListener('change', (e) => {
          this.nestChapter = parseInt(e.target.value, 10) || 0;
          g.renderHatcheryModal();
        });
        const hatchBtn = document.getElementById('btn-hatch-egg');
        if (hatchBtn) hatchBtn.addEventListener('click', () => g.hatchSelectedEgg());
        const recipeBtn = document.getElementById('btn-goto-recipe');
        if (recipeBtn) recipeBtn.addEventListener('click', () => g.openPotionModal(g.atWitchHut ? 'cauldron' : 'recipes'));
        bodyEl.querySelectorAll('[data-sel-egg]').forEach(btn => btn.addEventListener('click', () => {
          g.selectedEggIdx = parseInt(btn.getAttribute('data-sel-egg'), 10);
          g.hatchAnim.msg = '';
          g.renderHatcheryModal();
        }));
        bodyEl.querySelectorAll('[data-buy-egg]').forEach(btn => btn.addEventListener('click', () => {
          const info = DRAGON_TYPES[btn.getAttribute('data-buy-egg')];
          if (info && g.gold >= info.eggGold && g.diamonds >= info.eggDiamonds) {
            g.gold -= info.eggGold;
            g.diamonds -= info.eggDiamonds;
            const nativeCh = getDragonChapter(info.id);
            g.eggs.push({
              id: 'egg_' + Date.now(),
              type: info.id,
              foundInChapter: nativeCh,
              foundInLevel: 'Adopted (' + CHAPTER_INFO[nativeCh].name + ')'
            });
            g.selectedEggIdx = g.eggs.length - 1;
            g.hatchAnim.msg = 'Adopted a ' + info.name + ' (' + info.title + ') Egg!';
            if (g.audio && g.audio.playPickup) g.audio.playPickup(info.eggDiamonds > 0);
            g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
            g.saveProgress();
            g.renderHatcheryModal();
          }
        }));
        return;
      }

      // -------------------- TAB 2: MY DRAGONS (CATEGORIZED) --------------------
      if (g.hatcheryTab === 'dragons') {
        titleEl.textContent = 'My Dragons (' + g.dragons.length + ')';
        subEl.textContent = 'Gold: ' + g.gold + ' \u2022 Filter your hatched dragons by ability category, chapter, or growth status.';

        if (g.dragons.length === 0) {
          bodyEl.innerHTML = '<div class="item-card"><div class="item-desc">No dragons hatched yet! Switch to "Nests & Eggs" and pour a Glow Potion onto your starter Forest Dragon Egg.</div></div>';
          return;
        }

        // Compute counts across player's hatched dragons
        const catCounts = { all: g.dragons.length };
        for (const c of DRAGON_CATS) if (c.id !== 'all') catCounts[c.id] = 0;
        const chCounts = {};
        for (const d of g.dragons) {
          const ch = d.foundInChapter || getDragonChapter(d.type);
          chCounts[ch] = (chCounts[ch] || 0) + 1;
          for (const cid of getDragonCategories(d.type)) {
            if (catCounts[cid] !== undefined) catCounts[cid]++;
          }
        }

        let html = '<div class="dq-cat-bar">';
        for (const c of DRAGON_CATS) {
          html += '<button class="dq-chip' + (this.dragonCat === c.id ? ' active' : '') + '" data-drg-cat="' + c.id + '">' +
            '<span>' + c.icon + ' ' + c.label + '</span><span class="dq-cnt">' + (catCounts[c.id] || 0) + '</span></button>';
        }
        html += '</div>';

        html += '<div class="dq-subbar">' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
          '  <button class="dq-chip' + (this.dragonStatus === 'all' ? ' active' : '') + '" data-drg-st="all">All (' + g.dragons.length + ')</button>' +
          '  <button class="dq-chip' + (this.dragonStatus === 'awaken' ? ' active' : '') + '" data-drg-st="awaken">\u2726 Ready to Awaken</button>' +
          '  <button class="dq-chip' + (this.dragonStatus === 'feed' ? ' active' : '') + '" data-drg-st="feed">Can Grow</button>' +
          '</div>' +
          '<select class="dq-select" id="drg-ch-select">' + this.buildChapterOptions(this.dragonChapter, chCounts) + '</select>' +
          '</div>';

        const filtered = g.dragons.filter(d => {
          const ch = d.foundInChapter || getDragonChapter(d.type);
          if (this.dragonChapter > 0 && ch !== this.dragonChapter) return false;
          if (this.dragonCat !== 'all' && !getDragonCategories(d.type).includes(this.dragonCat)) return false;
          if (this.dragonStatus === 'awaken' && (d.awakened || !g.eggs.some(e => e.type === d.type))) return false;
          if (this.dragonStatus === 'feed' && d.stage >= 3) return false;
          return true;
        });

        // Sort: Active companion first, then higher chapter, then higher stage
        filtered.sort((a, b) => {
          const aAct = (g.activeDragonId === a.id && !a.mission) ? 1 : 0;
          const bAct = (g.activeDragonId === b.id && !b.mission) ? 1 : 0;
          if (aAct !== bAct) return bAct - aAct;
          const chDiff = (getDragonChapter(b.type) - getDragonChapter(a.type));
          if (chDiff !== 0) return chDiff;
          return (b.stage || 0) - (a.stage || 0);
        });

        if (filtered.length === 0) {
          html += '<div class="item-card"><div class="item-desc">No hatched dragons match this filter \u2014 tap "All" above to see all your companions.</div></div>';
        } else {
          const awakenedDescs = {
            forest: 'Gently restores 1 heart every 22s when injured (Awakened!).',
            fire: '+2 bonus damage to all arcane spells (Awakened!).',
            ice: '2.7x passive mana regeneration (Awakened!).',
            storm: '+24% movement speed & +18% jump height (Awakened!).',
            shadow: 'Doubled 260px loot magnet for coins & herbs (Awakened!).',
            golden: '+2 bonus Gold on coin pickups & +2 spell damage (Awakened!).'
          };
          html += '<div class="grid-cards">';
          for (const d of filtered) {
            const dt = DRAGON_TYPES[d.type];
            if (!dt) continue;
            const st = LIFE_STAGES[d.stage] || LIFE_STAGES[0];
            const isComp = g.activeDragonId === d.id && !d.mission;
            const hasDupEgg = !d.awakened && g.eggs.some(e => e.type === d.type);
            const xpPct = d.stage >= 3 ? 100 : Math.min(100, Math.round((d.xp / st.xpNeed) * 100));
            const ch = d.foundInChapter || getDragonChapter(d.type);

            html += '<div class="item-card ' + (isComp ? 'highlight' : '') + '">' +
              '<div>' +
              '  <div class="item-title">' +
              '    <span><span class="dot-swatch" style="background:' + dt.color + ';"></span>' + dt.name + (d.awakened ? ' <span style="color:' + PALETTE.gold + ';font-size:10px;">\u2726 Awakened</span>' : '') + '</span>' +
              '    <span style="font-size:10.5px;color:' + PALETTE.lime + ';">' + st.name + '</span>' +
              '  </div>' +
              '  <div>' + formatChapterBadge(ch, d.foundInLevel) + '</div>' +
              '  <div class="dq-tag-row">' + formatDragonTags(dt.id) + '</div>' +
              '  <div class="item-desc" style="margin-top:4px;"><strong>' + dt.abilityName + ':</strong> ' + (d.awakened ? (awakenedDescs[d.type] || (dt.abilityDesc + ' (Awakened!)')) : dt.abilityDesc) + '</div>' +
              '  <div style="font-size:10.5px;margin-top:5px;color:rgba(210,228,244,0.72);">' + (d.stage >= 3 ? 'Max Stage (Elder)' : ('Growth XP: ' + d.xp + '/' + st.xpNeed)) + '</div>' +
              '  <div class="xp-track"><div class="xp-fill" style="width:' + xpPct + '%;"></div></div>' +
              '</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">' +
              (d.mission ? '<span style="font-size:11px;color:' + PALETTE.gold + ';font-weight:700;">On Mission...</span>'
                : '<button class="neon-btn small ' + (isComp ? 'lime' : '') + '" data-comp="' + d.id + '" style="flex:1;">' + (isComp ? 'Active Companion' : 'Fly With Me') + '</button>') +
              (d.stage < 3 ? '<button class="neon-btn small gold" data-feed="' + d.id + '" ' + (g.gold >= 5 ? '' : 'disabled') + '>Feed (5G)</button>' : '') +
              (hasDupEgg ? '<button class="neon-btn small magenta" data-awaken="' + d.id + '" style="width:100%;">\u2726 Awaken Passive (Use ' + dt.name + ' Egg)</button>' : '') +
              '</div></div>';
          }
          html += '</div>';
        }

        bodyEl.innerHTML = html;

        bodyEl.querySelectorAll('[data-drg-cat]').forEach(btn => btn.addEventListener('click', () => {
          this.dragonCat = btn.getAttribute('data-drg-cat');
          g.renderHatcheryModal();
        }));
        bodyEl.querySelectorAll('[data-drg-st]').forEach(btn => btn.addEventListener('click', () => {
          this.dragonStatus = btn.getAttribute('data-drg-st');
          g.renderHatcheryModal();
        }));
        const dChSel = document.getElementById('drg-ch-select');
        if (dChSel) dChSel.addEventListener('change', (e) => {
          this.dragonChapter = parseInt(e.target.value, 10) || 0;
          g.renderHatcheryModal();
        });
        bodyEl.querySelectorAll('[data-comp]').forEach(btn => btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-comp');
          g.activeDragonId = g.activeDragonId === id ? null : id;
          if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
          g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
          g.saveProgress();
          g.renderHatcheryModal();
        }));
        bodyEl.querySelectorAll('[data-feed]').forEach(btn => btn.addEventListener('click', () => g.feedDragon(btn.getAttribute('data-feed'))));
        bodyEl.querySelectorAll('[data-awaken]').forEach(btn => btn.addEventListener('click', () => g.awakenDragon(btn.getAttribute('data-awaken'))));
        return;
      }

      // -------------------- TAB 4: COLLECTION CODEX (CATEGORIZED) --------------------
      const count = Object.keys(g.discoveredDragons || {}).length;
      titleEl.textContent = 'Dragon Collection (' + count + '/' + allTypes.length + ' Discovered)';
      subEl.textContent = 'Browse all ' + allTypes.length + ' dragon species by category & chapter of origin.';

      const catCounts = { all: allTypes.length };
      for (const c of DRAGON_CATS) if (c.id !== 'all') catCounts[c.id] = 0;
      const chCounts = {};
      for (const dt of allTypes) {
        const ch = getDragonChapter(dt.id);
        chCounts[ch] = (chCounts[ch] || 0) + 1;
        for (const cid of getDragonCategories(dt.id)) {
          if (catCounts[cid] !== undefined) catCounts[cid]++;
        }
      }

      let html = '<div class="dq-cat-bar">';
      for (const c of DRAGON_CATS) {
        html += '<button class="dq-chip' + (this.codexCat === c.id ? ' active' : '') + '" data-cdx-cat="' + c.id + '">' +
          '<span>' + c.icon + ' ' + c.label + '</span><span class="dq-cnt">' + (catCounts[c.id] || 0) + '</span></button>';
      }
      html += '</div>';

      html += '<div class="dq-subbar">' +
        '<span style="font-size:11px;color:rgba(210,228,244,0.78);">Discovered species appear highlighted</span>' +
        '<select class="dq-select" id="cdx-ch-select">' + this.buildChapterOptions(this.codexChapter, chCounts) + '</select>' +
        '</div>';

      const filteredCodex = allTypes.filter(dt => {
        const ch = getDragonChapter(dt.id);
        if (this.codexChapter > 0 && ch !== this.codexChapter) return false;
        if (this.codexCat !== 'all' && !getDragonCategories(dt.id).includes(this.codexCat)) return false;
        return true;
      });

      html += '<div class="grid-cards">';
      for (const dt of filteredCodex) {
        const maxStage = g.discoveredDragons[dt.id];
        const unlocked = typeof maxStage === 'number';
        const potRec = POTION_RECIPES.find(r => r.id === dt.hatchPotion);
        const ch = getDragonChapter(dt.id);
        html += '<div class="item-card ' + (unlocked ? 'highlight' : '') + '">' +
          '<div class="item-title">' +
          '  <span><span class="dot-swatch" style="background:' + (unlocked ? dt.color : '#332d4f') + ';"></span>' + (unlocked ? (dt.name + ' (' + dt.title + ')') : ('??? ' + dt.title)) + '</span>' +
          '  <span style="font-size:10.5px;color:' + (unlocked ? PALETTE.gold : PALETTE.purple) + ';">' + (unlocked ? LIFE_STAGES[maxStage].name : 'Locked') + '</span>' +
          '</div>' +
          '<div>' + formatChapterBadge(ch, null) + '</div>' +
          '<div class="dq-tag-row">' + formatDragonTags(dt.id) + '</div>' +
          '<div class="item-desc" style="margin-top:4px;">' + (unlocked ? ('<strong>' + dt.abilityName + ':</strong> ' + dt.abilityDesc) : 'Hatch this Chapter ' + ch + ' dragon egg to reveal its lore & power.') + '</div>' +
          '<div style="font-size:10.5px;color:' + PALETTE.cyan + ';">Hatch Potion: ' + (potRec ? potRec.name : '?') + ' \u2022 Horns: ' + dt.horn + '</div>' +
          '</div>';
      }
      html += '</div>';
      bodyEl.innerHTML = html;

      bodyEl.querySelectorAll('[data-cdx-cat]').forEach(btn => btn.addEventListener('click', () => {
        this.codexCat = btn.getAttribute('data-cdx-cat');
        g.renderHatcheryModal();
      }));
      const cdxChSel = document.getElementById('cdx-ch-select');
      if (cdxChSel) cdxChSel.addEventListener('change', (e) => {
        this.codexChapter = parseInt(e.target.value, 10) || 0;
        g.renderHatcheryModal();
      });
    }
  };

  window.UxDragonsQuests = UxDQ;

  // -----------------------------------------------------------------------
  // 7. SAFE PROTOTYPE HOOKS ON GAME
  // -----------------------------------------------------------------------
  if (typeof Game !== 'undefined' && Game.prototype) {
    // 1. Track wild egg discovery chapter & cumulative herb pickups
    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function () {
        const prevEggsLen = Array.isArray(this.eggs) ? this.eggs.length : 0;
        const res = origUpdate.apply(this, arguments);
        if (Array.isArray(this.eggs) && this.eggs.length > prevEggsLen) {
          const ch = (this.level && this.level.chapter) || 1;
          const lvlName = (this.level && this.level.name) || '';
          for (let i = prevEggsLen; i < this.eggs.length; i++) {
            const eg = this.eggs[i];
            if (eg && !eg.foundInChapter) {
              eg.foundInChapter = ch;
              eg.foundInLevel = lvlName;
            }
          }
        }
        UxDQ.trackHerbDelta(this);
        return res;
      };
    }

    // 2. Carry egg discovery metadata onto newly hatched dragon
    const origHatch = Game.prototype.hatchSelectedEgg;
    if (typeof origHatch === 'function') {
      Game.prototype.hatchSelectedEgg = function () {
        const selEgg = this.eggs && this.eggs[this.selectedEggIdx];
        const prevDrgLen = Array.isArray(this.dragons) ? this.dragons.length : 0;
        const res = origHatch.apply(this, arguments);
        if (selEgg && Array.isArray(this.dragons) && this.dragons.length > prevDrgLen) {
          const newest = this.dragons[this.dragons.length - 1];
          if (newest) {
            newest.foundInChapter = selEgg.foundInChapter || getDragonChapter(newest.type);
            newest.foundInLevel = selEgg.foundInLevel || '';
            this.saveProgress();
          }
        }
        return res;
      };
    }

    // 3. Upgraded Categorized Hatchery Modal
    const origRenderHatchery = Game.prototype.renderHatcheryModal;
    if (typeof origRenderHatchery === 'function') {
      Game.prototype.renderHatcheryModal = function () {
        return UxDQ.renderCategorizedHatchery(this, origRenderHatchery);
      };
    }

    // 4. Open Quest Journal directly to the player's CURRENT Chapter
    const origOpenQuest = Game.prototype.openQuestModal;
    if (typeof origOpenQuest === 'function') {
      Game.prototype.openQuestModal = function () {
        UxDQ.questChapter = (this.level && this.level.chapter) || 1;
        return origOpenQuest.apply(this, arguments);
      };
    }

    const origRenderQuest = Game.prototype.renderQuestModal;
    if (typeof origRenderQuest === 'function') {
      Game.prototype.renderQuestModal = function () {
        return UxDQ.renderChapterQuestModal(this);
      };
    }

    // 5. Chapter-aware HUD Quest Tracker (supersedes static Ch.2-10 banner)
    const origTracker = Game.prototype.updateQuestTracker;
    if (typeof origTracker === 'function') {
      Game.prototype.updateQuestTracker = function () {
        const res = origTracker.apply(this, arguments);
        UxDQ.updateChapterHudTracker(this);
        return res;
      };
    }

    const origLoadLevel = Game.prototype.loadLevel;
    if (typeof origLoadLevel === 'function') {
      Game.prototype.loadLevel = function () {
        const res = origLoadLevel.apply(this, arguments);
        UxDQ.questChapter = (this.level && this.level.chapter) || 1;
        UxDQ.updateChapterHudTracker(this);
        return res;
      };
    }

    const origSave = Game.prototype.saveProgress;
    if (typeof origSave === 'function') {
      Game.prototype.saveProgress = function () {
        const res = origSave.apply(this, arguments);
        UxDQ.updateChapterHudTracker(this);
        return res;
      };
    }

    // 6. Include Chapter 2-15 claimable quests in the Quests HUD gold notification badge
    const origSyncBadges = Game.prototype.syncUxBadges;
    if (typeof origSyncBadges === 'function') {
      Game.prototype.syncUxBadges = function () {
        const res = origSyncBadges.apply(this, arguments);
        const qBtn = document.getElementById('btn-quests');
        if (qBtn && !qBtn.classList.contains('has-badge')) {
          let anyReady = false;
          for (let ch = 2; ch <= 15; ch++) {
            if (UxDQ.hasAnyChapterClaimable(this, ch)) { anyReady = true; break; }
          }
          if (anyReady) qBtn.classList.add('has-badge');
        }
        return res;
      };
    }
  }
})();
