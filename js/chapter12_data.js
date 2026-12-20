'use strict';

// =========================================================================
// CHAPTER 12 DATA: THE VERDANT CATACLYSM (5 LEVELS: 38–42, SCALED ECONOMY)
// =========================================================================

// 1. New Chapter 12 Ingredients
Object.assign(INGREDIENTS, {
  verdantSap: { id: 'verdantSap', name: 'Verdant Sap', color: '#4dff88', cost: 38, desc: 'Bioluminescent emerald resin from Overgrown Causeway.' },
  thornAmber: { id: 'thornAmber', name: 'Thorn Amber', color: '#ffb74d', cost: 40, desc: 'Barbed golden amber from the Canopy of Thorns.' },
  bloomHeart: { id: 'bloomHeart', name: 'Bloom Heart', color: '#ff66cc', cost: 44, desc: 'Pulsing primordial core from the World-Root Nexus.' }
});

// 2. New Chapter 12 Potions
POTION_RECIPES.push(
  {
    id: 'brambleBrew', name: 'Bramble Brew', color: '#4dff88',
    ingredients: ['verdantSap', 'glowmoss'],
    desc: 'Hatches Bramble Eggs, or sip for +Spell Power (65s) & Frost Shield.'
  },
  {
    id: 'sporeTonic', name: 'Spore Tonic', color: '#ff66cc',
    ingredients: ['bloomHeart', 'moonDew'],
    desc: 'Hatches Spore Eggs, or sip for Full HP, Full Mana & 15s Cloak.'
  },
  {
    id: 'canopyDraft', name: 'Canopy Draft', color: '#ffb74d',
    ingredients: ['thornAmber', 'verdantSap'],
    desc: 'Hatches Canopy Eggs, or sip for 55s Speed, Glide & 15s Time Slow.'
  },
  {
    id: 'worldrootElixir', name: 'World-Root Elixir', color: '#a8ffcb',
    ingredients: ['dragonScale', 'verdantSap', 'bloomHeart'],
    desc: 'Legendary! Hatches World-Root Egg, or Full Restore + 35s Aura + Overdrive.'
  }
);

// 3. New Chapter 12 Verdant-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  bramble: {
    id: 'bramble', name: 'Thornscale', title: 'Bramble Dragon', role: 'offensive',
    color: '#3ce878', belly: '#d6ffe4', horn: 'curved', pattern: 'swirls',
    hatchPotion: 'brambleBrew', eggGold: 160, eggDiamonds: 7,
    fireRate: 1.45, strikeDmg: 28,
    abilityName: 'Bramble Volley [Verdant]',
    abilityDesc: 'Piercing poison thorns! [X] 8 thorns + poison & +25 Gold.'
  },
  spore: {
    id: 'spore', name: 'Mycelia', title: 'Spore Dragon', role: 'offensive',
    color: '#ff5ec4', belly: '#ffd9f1', horn: 'crescent', pattern: 'spots',
    hatchPotion: 'sporeTonic', eggGold: 180, eggDiamonds: 7,
    fireRate: 1.2, strikeDmg: 26,
    abilityName: 'Spore Nova [Verdant]',
    abilityDesc: 'Homing spore orbs! [X] 11 homing orbs + +4 Hearts & +55 Mana.'
  },
  canopy: {
    id: 'canopy', name: 'Sylphwing', title: 'Canopy Dragon', role: 'offensive',
    color: '#ffb74d', belly: '#fff0d6', horn: 'bolt', pattern: 'facets',
    hatchPotion: 'canopyDraft', eggGold: 200, eggDiamonds: 8,
    fireRate: 1.3, strikeDmg: 30,
    abilityName: 'Emerald Gale [Verdant]',
    abilityDesc: 'Rapid emerald lances! [X] 9 lances + 18s Speed/Glide & 4s Stun.'
  },
  worldroot: {
    id: 'worldroot', name: 'Yggdrasil-X', title: 'World-Root Dragon', role: 'offensive',
    color: '#7dffb3', belly: '#fff6cc', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'worldrootElixir', eggGold: 0, eggDiamonds: 25,
    fireRate: 0.9, strikeDmg: 50,
    abilityName: 'Cataclysmic Bloom [Legendary]',
    abilityDesc: 'Omni-verdant beams! [X] 18-ray burst, Full Restore, Shield & 6.5s Freeze.'
  }
});

// 4. Chapter 12 Realms (5 Levels: 38–42)
LEVELS.level38 = {
  id: 'level38',
  chapter: 12,
  name: 'Level 38: Overgrown Causeway',
  zone: 'verdant',
  desc: 'Chapter 12 begins! Bounce off glowing Spore Pods for +1 Heart & +20G, and claim the Bramble Egg.',
  width: 3500,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 560, h: 190, style: 'verdant' },
    { x: 380, y: 350, w: 230, h: 24, style: 'verdant' },
    { x: 790, y: 485, w: 260, h: 26, style: 'verdant' },
    { x: 1210, y: 380, w: 260, h: 26, style: 'verdant' },
    { x: 1600, y: 610, w: 580, h: 190, style: 'verdant' },
    { x: 1730, y: 290, w: 260, h: 24, style: 'verdant' },
    { x: 2340, y: 470, w: 250, h: 26, style: 'verdant' },
    { x: 2690, y: 610, w: 810, h: 190, style: 'verdant' }
  ],
  sporePods: [
    { id: 'sp38_1', x: 485, y: 585, boost: -760 },
    { id: 'sp38_2', x: 1105, y: 515, boost: -730 },
    { id: 'sp38_3', x: 1670, y: 585, boost: -780 },
    { id: 'sp38_4', x: 2230, y: 530, boost: -740 }
  ],
  relicPedestals: [
    { id: 'rp38_1', x: 2770, y: 610, offer: 'astralEdge' }
  ],
  climbables: [],
  waterZones: [
    { x: 560, y: 685, w: 1040, h: 115 },
    { x: 2180, y: 685, w: 510, h: 115 }
  ],
  checkpoints: [
    { id: 'l38_cp1', x: 1630, y: 610 },
    { id: 'l38_cp2', x: 2730, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 12! Jump on glowing Spore Pods to launch high, heal +1 Heart & earn +20 Gold!' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1860, y: 290, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'verdantSap', x: 310, y: 586 },
    { kind: 'gold', x: 435, y: 310 }, { kind: 'egg', dragonType: 'bramble', x: 525, y: 328 },
    { kind: 'mana', x: 920, y: 445 }, { kind: 'ingredient', item: 'verdantSap', x: 980, y: 460 },
    { kind: 'diamond', x: 1340, y: 335 },
    { kind: 'ingredient', item: 'thornAmber', x: 1805, y: 266 },
    { kind: 'gold', x: 1905, y: 250 },
    { kind: 'mana', x: 2450, y: 430 }, { kind: 'diamond', x: 2530, y: 425 }
  ],
  enemies: [
    { kind: 'briarStalker', x: 910, y: 465, minX: 805, maxX: 1035, hp: 82 },
    { kind: 'thornbackGolem', x: 1340, y: 360, minX: 1225, maxX: 1455, hp: 94 },
    { kind: 'venomBlossom', x: 1910, y: 570, minX: 1905, maxX: 1915, hp: 84 },
    { kind: 'briarStalker', x: 2465, y: 450, minX: 2355, maxX: 2575, hp: 86 }
  ],
  miniBoss: {
    name: 'Sylvanus, The Rooted Maw',
    x: 3110, y: 554, minX: 2820, maxX: 3360, maxHp: 1080, color: '#4dff88', spread: 13
  },
  portal: { x: 3430, y: 545, nextLevel: 'level39', label: 'Enter Canopy of Thorns (Level 39)' }
};

LEVELS.level39 = {
  id: 'level39',
  chapter: 12,
  name: 'Level 39: Canopy of Thorns',
  zone: 'canopy',
  desc: 'Phase vines, Venom Blossoms, Thornback Golems, and the Spore Dragon Egg.',
  width: 3550,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'verdant' },
    { x: 760, y: 495, w: 230, h: 24, style: 'verdant', phase: true, phaseOffset: 0.0 },
    { x: 1160, y: 390, w: 260, h: 26, style: 'verdant' },
    { x: 1550, y: 580, w: 580, h: 220, style: 'verdant' },
    { x: 1690, y: 275, w: 280, h: 24, style: 'verdant' },
    { x: 2290, y: 460, w: 230, h: 24, style: 'verdant', phase: true, phaseOffset: 1.5 },
    { x: 2630, y: 610, w: 920, h: 190, style: 'verdant' }
  ],
  sporePods: [
    { id: 'sp39_1', x: 495, y: 585, boost: -740 },
    { id: 'sp39_2', x: 1620, y: 555, boost: -780 },
    { id: 'sp39_3', x: 2170, y: 530, boost: -740 }
  ],
  relicPedestals: [
    { id: 'rp39_1', x: 2720, y: 610, offer: 'titansVigor' }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 2090, h: 90 }
  ],
  checkpoints: [
    { id: 'l39_cp1', x: 1580, y: 580 },
    { id: 'l39_cp2', x: 2675, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Venom Blossoms spit rapid twin spore bolts! Clear them before leaping across phase vines.' },
    { kind: 'lantern', x: 410, y: 610 },
    { kind: 'rune', x: 1825, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'bloomHeart', x: 330, y: 586 },
    { kind: 'gold', x: 875, y: 455 }, { kind: 'mana', x: 1290, y: 350 },
    { kind: 'egg', dragonType: 'spore', x: 1865, y: 252 },
    { kind: 'ingredient', item: 'bloomHeart', x: 1770, y: 250 },
    { kind: 'diamond', x: 2405, y: 415 }, { kind: 'gold', x: 2790, y: 586 }
  ],
  enemies: [
    { kind: 'venomBlossom', x: 1290, y: 350, minX: 1285, maxX: 1295, hp: 90 },
    { kind: 'thornbackGolem', x: 1860, y: 560, minX: 1670, maxX: 2070, hp: 102 },
    { kind: 'briarStalker', x: 2405, y: 440, minX: 2305, maxX: 2505, hp: 94 }
  ],
  miniBoss: {
    name: 'Briar-Queen Vex',
    x: 3140, y: 550, minX: 2820, maxX: 3390, maxHp: 1160, color: '#ff66cc', spread: 13
  },
  portal: { x: 3480, y: 545, nextLevel: 'level40', label: 'Enter The Sunken Conservatory (Level 40)' }
};

LEVELS.level40 = {
  id: 'level40',
  chapter: 12,
  name: 'Level 40: The Sunken Conservatory',
  zone: 'verdant',
  desc: 'Gravity Wells, Spore Pods, the 300G Verdant Aegis Pedestal, and the Canopy Dragon Egg.',
  width: 3550,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'verdant' },
    { x: 730, y: 460, w: 250, h: 26, style: 'verdant' },
    { x: 1150, y: 350, w: 260, h: 26, style: 'verdant' },
    { x: 1540, y: 580, w: 580, h: 220, style: 'verdant' },
    { x: 1680, y: 260, w: 290, h: 24, style: 'verdant' },
    { x: 2280, y: 450, w: 250, h: 26, style: 'verdant' },
    { x: 2630, y: 610, w: 920, h: 190, style: 'verdant' }
  ],
  gravityWells: [
    { x: 545, y: 280, w: 175, h: 310 },
    { x: 1580, y: 240, w: 175, h: 340 }
  ],
  sporePods: [
    { id: 'sp40_1', x: 1050, y: 465, boost: -730 },
    { id: 'sp40_2', x: 2180, y: 515, boost: -740 }
  ],
  relicPedestals: [
    { id: 'rp40_1', x: 2720, y: 610, offer: 'verdantAegis' }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 710, w: 2110, h: 90 }
  ],
  checkpoints: [
    { id: 'l40_cp1', x: 1570, y: 580 },
    { id: 'l40_cp2', x: 2675, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Verdant Aegis (300G) grants Full Restore + 60s Spell Power + 45s Dragon Overdrive!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1820, y: 260, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'thornAmber', x: 325, y: 586 },
    { kind: 'gold', x: 855, y: 420 }, { kind: 'mana', x: 1280, y: 310 },
    { kind: 'egg', dragonType: 'canopy', x: 1870, y: 236 },
    { kind: 'ingredient', item: 'thornAmber', x: 1775, y: 235 },
    { kind: 'diamond', x: 2405, y: 405 }, { kind: 'gold', x: 2790, y: 586 }
  ],
  enemies: [
    { kind: 'thornbackGolem', x: 855, y: 440, minX: 745, maxX: 965, hp: 104 },
    { kind: 'venomBlossom', x: 1280, y: 310, minX: 1275, maxX: 1285, hp: 96 },
    { kind: 'thornbackGolem', x: 1860, y: 560, minX: 1660, maxX: 2070, hp: 110 },
    { kind: 'briarStalker', x: 2405, y: 430, minX: 2295, maxX: 2515, hp: 98 }
  ],
  miniBoss: {
    name: 'Florian, The Bloom Warden',
    x: 3140, y: 550, minX: 2820, maxX: 3390, maxHp: 1240, color: '#ffb74d', spread: 14
  },
  portal: { x: 3480, y: 545, nextLevel: 'level41', label: 'Enter Heart of the Bramble (Level 41)' }
};

LEVELS.level41 = {
  id: 'level41',
  chapter: 12,
  name: 'Level 41: Heart of the Bramble',
  zone: 'canopy',
  desc: 'Singularity Slingshots, Chrono Fields, Thornback Golems, and Venom Blossoms.',
  width: 3600,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'verdant' },
    { x: 750, y: 485, w: 240, h: 24, style: 'verdant', phase: true, phaseOffset: 0.0 },
    { x: 1160, y: 380, w: 260, h: 26, style: 'verdant' },
    { x: 1550, y: 580, w: 580, h: 220, style: 'verdant' },
    { x: 1690, y: 265, w: 290, h: 24, style: 'verdant' },
    { x: 2310, y: 460, w: 240, h: 24, style: 'verdant', phase: true, phaseOffset: 1.5 },
    { x: 2660, y: 610, w: 940, h: 190, style: 'verdant' }
  ],
  slingshots: [
    { x: 585, y: 510, vx: 530, vy: -510 },
    { x: 2190, y: 485, vx: 520, vy: -500 }
  ],
  sporePods: [
    { id: 'sp41_1', x: 1620, y: 555, boost: -780 }
  ],
  chronoFields: [
    { x: 2840, y: 410, w: 440, h: 210 }
  ],
  relicPedestals: [
    { id: 'rp41_1', x: 2750, y: 610, offer: 'dragonOverdrive' }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 710, w: 2140, h: 90 }
  ],
  checkpoints: [
    { id: 'l41_cp1', x: 1580, y: 580 },
    { id: 'l41_cp2', x: 2705, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Kudzu-Prime unleashes 14-shot thorn volleys—use the Chrono Field to weave through!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1835, y: 265, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'verdantSap', x: 325, y: 586 },
    { kind: 'gold', x: 870, y: 445 }, { kind: 'mana', x: 1290, y: 340 },
    { kind: 'diamond', x: 1835, y: 220 }, { kind: 'ingredient', item: 'bloomHeart', x: 1760, y: 240 },
    { kind: 'gold', x: 2430, y: 420 }, { kind: 'ingredient', item: 'dragonScale', x: 2820, y: 586 }
  ],
  enemies: [
    { kind: 'briarStalker', x: 1290, y: 360, minX: 1175, maxX: 1405, hp: 102 },
    { kind: 'venomBlossom', x: 1820, y: 540, minX: 1815, maxX: 1825, hp: 100 },
    { kind: 'thornbackGolem', x: 1950, y: 560, minX: 1680, maxX: 2090, hp: 114 },
    { kind: 'briarStalker', x: 2430, y: 440, minX: 2325, maxX: 2535, hp: 104 }
  ],
  miniBoss: {
    name: 'Kudzu-Prime, The Tangled Titan',
    x: 3190, y: 550, minX: 2850, maxX: 3440, maxHp: 1320, color: '#4dff88', spread: 14
  },
  portal: { x: 3530, y: 545, nextLevel: 'level42', label: 'Enter The World-Root Nexus (Level 42 Finale)' }
};

LEVELS.level42 = {
  id: 'level42',
  chapter: 12,
  name: 'Level 42: The World-Root Nexus',
  zone: 'worldroot',
  desc: 'Chapter 12 Grand Finale! Claim the World-Root Egg and defeat Gaia-Null, The Overgrown Sovereign!',
  width: 3650,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'verdant' },
    { x: 750, y: 485, w: 230, h: 24, style: 'verdant', phase: true, phaseOffset: 0.0 },
    { x: 1150, y: 375, w: 250, h: 26, style: 'verdant' },
    { x: 1540, y: 580, w: 580, h: 220, style: 'verdant' },
    { x: 1680, y: 255, w: 300, h: 24, style: 'verdant' },
    { x: 2300, y: 460, w: 230, h: 24, style: 'verdant', phase: true, phaseOffset: 1.5 },
    { x: 2650, y: 610, w: 1000, h: 190, style: 'verdant' }
  ],
  sporePods: [
    { id: 'sp42_1', x: 460, y: 585, boost: -750 },
    { id: 'sp42_2', x: 1610, y: 555, boost: -790 }
  ],
  slingshots: [
    { x: 1045, y: 410, vx: 520, vy: -490 }
  ],
  auroraStreams: [
    { x: 2115, y: 455, w: 190, h: 95, vx: 440, vy: -120 }
  ],
  chronoFields: [
    { x: 2850, y: 410, w: 460, h: 210 }
  ],
  relicPedestals: [
    { id: 'rp42_1', x: 2765, y: 610, offer: 'verdantAegis' }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 2150, h: 90 }
  ],
  checkpoints: [
    { id: 'l42_cp1', x: 1575, y: 580 },
    { id: 'l42_cp2', x: 2715, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'The World-Root Nexus! Claim Yggdrasil-X\'s Egg above the Spore Pod and activate Verdant Aegis!' },
    { kind: 'lantern', x: 375, y: 610 },
    { kind: 'rune', x: 1825, y: 255, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'bloomHeart', x: 325, y: 586 },
    { kind: 'mana', x: 865, y: 445 }, { kind: 'diamond', x: 1275, y: 330 },
    { kind: 'egg', dragonType: 'worldroot', x: 1880, y: 232 },
    { kind: 'ingredient', item: 'verdantSap', x: 1765, y: 230 },
    { kind: 'ingredient', item: 'dragonScale', x: 1820, y: 230 },
    { kind: 'mana', x: 2415, y: 420 }, { kind: 'diamond', x: 2815, y: 565 }
  ],
  enemies: [
    { kind: 'venomBlossom', x: 1275, y: 335, minX: 1270, maxX: 1280, hp: 108 },
    { kind: 'thornbackGolem', x: 1860, y: 560, minX: 1650, maxX: 2070, hp: 120 },
    { kind: 'briarStalker', x: 2415, y: 440, minX: 2315, maxX: 2515, hp: 110 }
  ],
  miniBoss: {
    name: 'Gaia-Null, The Overgrown Sovereign',
    x: 3220, y: 550, minX: 2860, maxX: 3490, maxHp: 1450, color: '#7dffb3', spread: 15, isFinalBoss: true, isChapter12Boss: true
  },
  portal: { x: 3580, y: 545, nextLevel: 'victory', label: 'Purify the World-Root Nexus (Chapter 12 Finale)' }
};

// Append Chapter 12 realms to LEVEL_ORDER
['level38', 'level39', 'level40', 'level41', 'level42'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 37 -> Level 38
if (LEVELS.level37 && LEVELS.level37.portal) {
  LEVELS.level37.portal.nextLevel = 'level38';
  LEVELS.level37.portal.label = 'Enter Chapter 12: Overgrown Causeway (Level 38)';
}