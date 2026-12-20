'use strict';

// =========================================================================
// CHAPTER 11 DATA: THE ECLIPSE EXPANSE (5 LEVELS: 33–37, SCALED GOLD ECONOMY)
// =========================================================================

// 1. New Chapter 11 Ingredients (Higher-tier gold costs)
Object.assign(INGREDIENTS, {
  eclipseShard:  { id: 'eclipseShard',  name: 'Eclipse Shard',  color: '#b388ff', cost: 30, desc: 'Crystallized shadow-light from Twilight Causeway.' },
  shadowVelvet:  { id: 'shadowVelvet',  name: 'Shadow Velvet',  color: '#ff6e9c', cost: 32, desc: 'Silken dark-bloom from the Shattered Moonbridge.' },
  coronaAsh:     { id: 'coronaAsh',     name: 'Corona Ash',     color: '#ffd54f', cost: 36, desc: 'Smoldering golden rim-dust from the Total Eclipse.' }
});

// 2. New Chapter 11 Potions
POTION_RECIPES.push(
  {
    id: 'umbraBrew', name: 'Umbra Brew', color: '#b388ff',
    ingredients: ['eclipseShard', 'moonDew'],
    desc: 'Hatches Umbra Dragon Eggs, or sip for +Spell Power (60s) & 12s Cloak.'
  },
  {
    id: 'penumbraTonic', name: 'Penumbra Tonic', color: '#ff6e9c',
    ingredients: ['shadowVelvet', 'glowmoss'],
    desc: 'Hatches Penumbra Eggs, or sip for Full HP, Full Mana & Frost Shield.'
  },
  {
    id: 'coronaDraft', name: 'Corona Draft', color: '#ffd54f',
    ingredients: ['coronaAsh', 'eclipseShard'],
    desc: 'Hatches Corona Eggs, or sip for 50s Speed, Glide & 15s Time Slow.'
  },
  {
    id: 'totalEclipseElixir', name: 'Total Eclipse Elixir', color: '#e0c3ff',
    ingredients: ['dragonScale', 'eclipseShard', 'coronaAsh'],
    desc: 'Legendary! Hatches Total Eclipse Egg, or Full Restore + 30s Aura + Overdrive.'
  }
);

// 3. New Chapter 11 Eclipse-Offensive Dragons (Scaled Gold Sinks)
Object.assign(DRAGON_TYPES, {
  umbra: {
    id: 'umbra', name: 'Nyxis', title: 'Umbra Dragon', role: 'offensive',
    color: '#9c6bff', belly: '#e9ddff', horn: 'crescent', pattern: 'swirls',
    hatchPotion: 'umbraBrew', eggGold: 120, eggDiamonds: 6,
    fireRate: 1.5, strikeDmg: 24,
    abilityName: 'Shadow Rend [Eclipse]',
    abilityDesc: 'Piercing shadow bolts! [X] 7 bolts + slows all foes & +20 Gold.'
  },
  penumbra: {
    id: 'penumbra', name: 'Vespera-X', title: 'Penumbra Dragon', role: 'offensive',
    color: '#ff5c93', belly: '#ffd6e5', horn: 'crystal', pattern: 'moons',
    hatchPotion: 'penumbraTonic', eggGold: 135, eggDiamonds: 6,
    fireRate: 1.25, strikeDmg: 22,
    abilityName: 'Moonveil Barrage [Eclipse]',
    abilityDesc: 'Homing crimson crescents! [X] 10 homing bolts + Frost Shield & +50 Mana.'
  },
  corona: {
    id: 'corona', name: 'Solis-Umbra', title: 'Corona Dragon', role: 'offensive',
    color: '#ffca28', belly: '#fff6cc', horn: 'bolt', pattern: 'facets',
    hatchPotion: 'coronaDraft', eggGold: 150, eggDiamonds: 7,
    fireRate: 1.35, strikeDmg: 26,
    abilityName: 'Corona Flare [Eclipse]',
    abilityDesc: 'Blazing stun beams! [X] 8 piercing flares + +3 Hearts & 3.5s Stun.'
  },
  totalEclipse: {
    id: 'totalEclipse', name: 'Erebus-Prime', title: 'Total Eclipse Dragon', role: 'offensive',
    color: '#d1a3ff', belly: '#ffd54f', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'totalEclipseElixir', eggGold: 0, eggDiamonds: 22,
    fireRate: 0.95, strikeDmg: 42,
    abilityName: 'Umbral Annihilation [Legendary]',
    abilityDesc: 'Omni-shadow lances! [X] 16-ray burst, Full Restore, Shield & 6s Freeze.'
  }
});

// 4. Chapter 11 Realms (5 Levels: 33–37)
LEVELS.level33 = {
  id: 'level33',
  chapter: 11,
  name: 'Level 33: Twilight Causeway',
  zone: 'eclipse',
  desc: 'Chapter 11 begins! Trigger Eclipse Obelisks for sky-launches & Gold, and spend Gold at Relic Pedestals.',
  width: 3450,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 560, h: 190, style: 'eclipse' },
    { x: 380, y: 350, w: 230, h: 24, style: 'eclipse' },
    { x: 780, y: 485, w: 260, h: 26, style: 'eclipse' },
    { x: 1200, y: 380, w: 250, h: 26, style: 'eclipse' },
    { x: 1580, y: 610, w: 580, h: 190, style: 'eclipse' },
    { x: 1710, y: 290, w: 260, h: 24, style: 'eclipse' },
    { x: 2310, y: 470, w: 250, h: 26, style: 'eclipse' },
    { x: 2660, y: 610, w: 790, h: 190, style: 'eclipse' }
  ],
  obelisks: [
    { id: 'ob33_1', x: 485, y: 550, vx: 430, vy: -680 },
    { id: 'ob33_2', x: 1085, y: 455, vx: 490, vy: -540 },
    { id: 'ob33_3', x: 1650, y: 550, vx: 260, vy: -740 },
    { id: 'ob33_4', x: 2200, y: 490, vx: 490, vy: -530 }
  ],
  relicPedestals: [
    { id: 'rp33_1', x: 2740, y: 610, offer: 'astralEdge' }
  ],
  climbables: [],
  waterZones: [
    { x: 560, y: 685, w: 1020, h: 115 },
    { x: 2160, y: 685, w: 500, h: 115 }
  ],
  checkpoints: [
    { id: 'l33_cp1', x: 1615, y: 610 },
    { id: 'l33_cp2', x: 2700, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 11! Jump into Eclipse Obelisks for sky-launches + 15G, and spend Gold at Relic Pedestals [E]!' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1840, y: 290, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'eclipseShard', x: 310, y: 586 },
    { kind: 'gold', x: 435, y: 310 }, { kind: 'egg', dragonType: 'umbra', x: 525, y: 328 },
    { kind: 'mana', x: 910, y: 445 }, { kind: 'ingredient', item: 'eclipseShard', x: 970, y: 460 },
    { kind: 'diamond', x: 1325, y: 335 },
    { kind: 'ingredient', item: 'shadowVelvet', x: 1785, y: 266 },
    { kind: 'gold', x: 1885, y: 250 },
    { kind: 'mana', x: 2420, y: 430 }, { kind: 'diamond', x: 2500, y: 425 }
  ],
  enemies: [
    { kind: 'umbraWraith', x: 900, y: 400, minX: 780, maxX: 1040, hp: 58 },
    { kind: 'eclipseKnight', x: 1325, y: 360, minX: 1215, maxX: 1435, hp: 66 },
    { kind: 'eclipseTurret', x: 1880, y: 570, minX: 1875, maxX: 1885, hp: 60 },
    { kind: 'umbraWraith', x: 2435, y: 390, minX: 2300, maxX: 2560, hp: 60 }
  ],
  miniBoss: {
    name: 'Vesper, Herald of Dusk',
    x: 3060, y: 554, minX: 2790, maxX: 3310, maxHp: 720, color: '#b388ff', spread: 12
  },
  portal: { x: 3380, y: 545, nextLevel: 'level34', label: 'Cross Shattered Moonbridge (Level 34)' }
};

LEVELS.level34 = {
  id: 'level34',
  chapter: 11,
  name: 'Level 34: Shattered Moonbridge',
  zone: 'moonbridge',
  desc: 'Phase bridges, Eclipse Turrets, Umbra Wraiths, and the Penumbra Dragon Egg.',
  width: 3500,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'eclipse' },
    { x: 760, y: 495, w: 230, h: 24, style: 'eclipse', phase: true, phaseOffset: 0.0 },
    { x: 1150, y: 390, w: 260, h: 26, style: 'eclipse' },
    { x: 1540, y: 580, w: 560, h: 220, style: 'eclipse' },
    { x: 1670, y: 275, w: 280, h: 24, style: 'eclipse' },
    { x: 2260, y: 460, w: 230, h: 24, style: 'eclipse', phase: true, phaseOffset: 1.5 },
    { x: 2600, y: 610, w: 900, h: 190, style: 'eclipse' }
  ],
  obelisks: [
    { id: 'ob34_1', x: 495, y: 550, vx: 510, vy: -520 },
    { id: 'ob34_2', x: 1605, y: 520, vx: 260, vy: -720 },
    { id: 'ob34_3', x: 2145, y: 485, vx: 490, vy: -500 }
  ],
  relicPedestals: [
    { id: 'rp34_1', x: 2690, y: 610, offer: 'titansVigor' }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 2060, h: 90 }
  ],
  checkpoints: [
    { id: 'l34_cp1', x: 1565, y: 580 },
    { id: 'l34_cp2', x: 2645, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Eclipse Turrets fire rhythmic shadow bolts! Freeze or burst them before crossing phase bridges.' },
    { kind: 'lantern', x: 410, y: 610 },
    { kind: 'rune', x: 1805, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'shadowVelvet', x: 330, y: 586 },
    { kind: 'gold', x: 875, y: 455 }, { kind: 'mana', x: 1280, y: 350 },
    { kind: 'egg', dragonType: 'penumbra', x: 1845, y: 252 },
    { kind: 'ingredient', item: 'shadowVelvet', x: 1750, y: 250 },
    { kind: 'diamond', x: 2375, y: 415 }, { kind: 'gold', x: 2750, y: 586 }
  ],
  enemies: [
    { kind: 'eclipseTurret', x: 1280, y: 350, minX: 1275, maxX: 1285, hp: 64 },
    { kind: 'eclipseKnight', x: 1830, y: 560, minX: 1640, maxX: 2040, hp: 72 },
    { kind: 'umbraWraith', x: 2375, y: 375, minX: 2250, maxX: 2500, hp: 66 }
  ],
  miniBoss: {
    name: 'Selene-Null, The Hollow Moon',
    x: 3090, y: 550, minX: 2780, maxX: 3340, maxHp: 780, color: '#ff6e9c', spread: 12
  },
  portal: { x: 3430, y: 545, nextLevel: 'level35', label: 'Climb Obsidian Spire (Level 35)' }
};

LEVELS.level35 = {
  id: 'level35',
  chapter: 11,
  name: 'Level 35: Obsidian Spire',
  zone: 'eclipse',
  desc: 'Gravity Wells, Eclipse Obelisks, armored Eclipse Knights, and the Corona Dragon Egg.',
  width: 3500,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'eclipse' },
    { x: 720, y: 460, w: 250, h: 26, style: 'eclipse' },
    { x: 1140, y: 350, w: 260, h: 26, style: 'eclipse' },
    { x: 1520, y: 580, w: 580, h: 220, style: 'eclipse' },
    { x: 1660, y: 260, w: 290, h: 24, style: 'eclipse' },
    { x: 2250, y: 450, w: 250, h: 26, style: 'eclipse' },
    { x: 2600, y: 610, w: 900, h: 190, style: 'eclipse' }
  ],
  gravityWells: [
    { x: 540, y: 280, w: 170, h: 310 },
    { x: 1560, y: 240, w: 170, h: 340 }
  ],
  obelisks: [
    { id: 'ob35_1', x: 1035, y: 430, vx: 480, vy: -520 },
    { id: 'ob35_2', x: 2150, y: 500, vx: 490, vy: -520 }
  ],
  relicPedestals: [
    { id: 'rp35_1', x: 2690, y: 610, offer: 'dragonOverdrive' }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 710, w: 2080, h: 90, lava: true }
  ],
  checkpoints: [
    { id: 'l35_cp1', x: 1550, y: 580 },
    { id: 'l35_cp2', x: 2645, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Dragon Overdrive (250G) at the Pedestal halves your Dragon Strike cooldown for 45s!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1800, y: 260, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'coronaAsh', x: 325, y: 586 },
    { kind: 'gold', x: 845, y: 420 }, { kind: 'mana', x: 1270, y: 310 },
    { kind: 'egg', dragonType: 'corona', x: 1850, y: 236 },
    { kind: 'ingredient', item: 'coronaAsh', x: 1755, y: 235 },
    { kind: 'diamond', x: 2375, y: 405 }, { kind: 'gold', x: 2760, y: 586 }
  ],
  enemies: [
    { kind: 'eclipseKnight', x: 845, y: 440, minX: 735, maxX: 955, hp: 74 },
    { kind: 'eclipseTurret', x: 1270, y: 310, minX: 1265, maxX: 1275, hp: 68 },
    { kind: 'eclipseKnight', x: 1840, y: 560, minX: 1640, maxX: 2050, hp: 78 },
    { kind: 'umbraWraith', x: 2375, y: 365, minX: 2250, maxX: 2500, hp: 70 }
  ],
  miniBoss: {
    name: 'Malakor, The Umbral Blade',
    x: 3090, y: 550, minX: 2780, maxX: 3340, maxHp: 840, color: '#ffd54f', spread: 13
  },
  portal: { x: 3430, y: 545, nextLevel: 'level36', label: 'Enter Court of the Penumbra (Level 36)' }
};

LEVELS.level36 = {
  id: 'level36',
  chapter: 11,
  name: 'Level 36: Court of the Penumbra',
  zone: 'moonbridge',
  desc: 'Singularity Slingshots, Chrono Fields, Eclipse Knights, and twin shadow ambushes.',
  width: 3550,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'eclipse' },
    { x: 740, y: 485, w: 240, h: 24, style: 'eclipse', phase: true, phaseOffset: 0.0 },
    { x: 1140, y: 380, w: 260, h: 26, style: 'eclipse' },
    { x: 1520, y: 580, w: 580, h: 220, style: 'eclipse' },
    { x: 1660, y: 265, w: 290, h: 24, style: 'eclipse' },
    { x: 2270, y: 460, w: 240, h: 24, style: 'eclipse', phase: true, phaseOffset: 1.5 },
    { x: 2620, y: 610, w: 930, h: 190, style: 'eclipse' }
  ],
  slingshots: [
    { x: 575, y: 510, vx: 530, vy: -510 },
    { x: 2150, y: 485, vx: 520, vy: -500 }
  ],
  obelisks: [
    { id: 'ob36_1', x: 1590, y: 520, vx: 260, vy: -740 }
  ],
  chronoFields: [
    { x: 2790, y: 410, w: 430, h: 210 }
  ],
  relicPedestals: [
    { id: 'rp36_1', x: 2710, y: 610, offer: 'titansVigor' }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 710, w: 2100, h: 90 }
  ],
  checkpoints: [
    { id: 'l36_cp1', x: 1550, y: 580 },
    { id: 'l36_cp2', x: 2665, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Stand inside the boss Chrono Field to slow Nyx-Aurelia\'s 13-shot shadow volleys!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1805, y: 265, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'eclipseShard', x: 325, y: 586 },
    { kind: 'gold', x: 860, y: 445 }, { kind: 'mana', x: 1270, y: 340 },
    { kind: 'diamond', x: 1805, y: 220 }, { kind: 'ingredient', item: 'coronaAsh', x: 1730, y: 240 },
    { kind: 'gold', x: 2390, y: 420 }, { kind: 'ingredient', item: 'dragonScale', x: 2780, y: 586 }
  ],
  enemies: [
    { kind: 'umbraWraith', x: 1270, y: 300, minX: 1140, maxX: 1400, hp: 74 },
    { kind: 'eclipseTurret', x: 1790, y: 540, minX: 1785, maxX: 1795, hp: 72 },
    { kind: 'eclipseKnight', x: 1920, y: 560, minX: 1660, maxX: 2060, hp: 82 },
    { kind: 'umbraWraith', x: 2390, y: 375, minX: 2260, maxX: 2510, hp: 76 }
  ],
  miniBoss: {
    name: 'Nyx-Aurelia, Twin Shadow',
    x: 3140, y: 550, minX: 2810, maxX: 3390, maxHp: 900, color: '#e07bff', spread: 13
  },
  portal: { x: 3480, y: 545, nextLevel: 'level37', label: 'Enter The Total Eclipse (Level 37 Finale)' }
};

LEVELS.level37 = {
  id: 'level37',
  chapter: 11,
  name: 'Level 37: The Total Eclipse',
  zone: 'totaleclipse',
  desc: 'Chapter 11 Grand Finale! Claim the Total Eclipse Egg and defeat Erebus, Lord of the Total Eclipse!',
  width: 3600,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'eclipse' },
    { x: 740, y: 485, w: 230, h: 24, style: 'eclipse', phase: true, phaseOffset: 0.0 },
    { x: 1130, y: 375, w: 250, h: 26, style: 'eclipse' },
    { x: 1510, y: 580, w: 580, h: 220, style: 'eclipse' },
    { x: 1650, y: 255, w: 300, h: 24, style: 'eclipse' },
    { x: 2260, y: 460, w: 230, h: 24, style: 'eclipse', phase: true, phaseOffset: 1.5 },
    { x: 2600, y: 610, w: 1000, h: 190, style: 'eclipse' }
  ],
  obelisks: [
    { id: 'ob37_1', x: 460, y: 545, vx: 520, vy: -520 },
    { id: 'ob37_2', x: 1580, y: 515, vx: 260, vy: -750 }
  ],
  slingshots: [
    { x: 1030, y: 410, vx: 520, vy: -490 }
  ],
  auroraStreams: [
    { x: 2080, y: 455, w: 185, h: 95, vx: 440, vy: -120 }
  ],
  chronoFields: [
    { x: 2800, y: 410, w: 460, h: 210 }
  ],
  relicPedestals: [
    { id: 'rp37_1', x: 2715, y: 610, offer: 'dragonOverdrive' }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 2100, h: 90 }
  ],
  checkpoints: [
    { id: 'l37_cp1', x: 1545, y: 580 },
    { id: 'l37_cp2', x: 2665, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'The Total Eclipse! Claim Erebus-Prime\'s Egg above the Obelisk and buy Dragon Overdrive before the final clash!' },
    { kind: 'lantern', x: 375, y: 610 },
    { kind: 'rune', x: 1795, y: 255, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'coronaAsh', x: 325, y: 586 },
    { kind: 'mana', x: 855, y: 445 }, { kind: 'diamond', x: 1255, y: 330 },
    { kind: 'egg', dragonType: 'totalEclipse', x: 1850, y: 232 },
    { kind: 'ingredient', item: 'eclipseShard', x: 1735, y: 230 },
    { kind: 'ingredient', item: 'dragonScale', x: 1790, y: 230 },
    { kind: 'mana', x: 2375, y: 420 }, { kind: 'diamond', x: 2765, y: 565 }
  ],
  enemies: [
    { kind: 'eclipseTurret', x: 1255, y: 335, minX: 1250, maxX: 1260, hp: 78 },
    { kind: 'eclipseKnight', x: 1830, y: 560, minX: 1620, maxX: 2040, hp: 86 },
    { kind: 'umbraWraith', x: 2375, y: 375, minX: 2250, maxX: 2500, hp: 80 }
  ],
  miniBoss: {
    name: 'Erebus, Lord of the Total Eclipse',
    x: 3170, y: 550, minX: 2810, maxX: 3440, maxHp: 980, color: '#d1a3ff', spread: 14, isFinalBoss: true, isChapter11Boss: true
  },
  portal: { x: 3530, y: 545, nextLevel: 'victory', label: 'Shatter the Total Eclipse (Chapter 11 Finale)' }
};

// Append Chapter 11 realms to LEVEL_ORDER
['level33', 'level34', 'level35', 'level36', 'level37'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 32 -> Level 33
if (LEVELS.level32 && LEVELS.level32.portal) {
  LEVELS.level32.portal.nextLevel = 'level33';
  LEVELS.level32.portal.label = 'Enter Chapter 11: Twilight Causeway (Level 33)';
}