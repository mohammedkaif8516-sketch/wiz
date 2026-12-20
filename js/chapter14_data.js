'use strict';

// =========================================================================
// CHAPTER 14 DATA: THE OBSIDIAN CALDERA (5 LEVELS: 48–52, SCALED ECONOMY)
// =========================================================================

// 1. New Chapter 14 Ingredients
Object.assign(INGREDIENTS, {
  obsidianGlass: { id: 'obsidianGlass', name: 'Obsidian Glass', color: '#ff5277', cost: 54, desc: 'Razor-sharp volcanic glass from Magma Causeway.' },
  plasmaCore:    { id: 'plasmaCore',    name: 'Plasma Core',    color: '#d580ff', cost: 56, desc: 'Superheated violet sphere from Basalt Bridges.' },
  calderaRuby:   { id: 'calderaRuby',   name: 'Caldera Ruby',   color: '#ff9100', cost: 60, desc: 'Molten crimson heartstone from The Obsidian Throne.' }
});

// 2. New Chapter 14 Potions
POTION_RECIPES.push(
  {
    id: 'obsidianBrew', name: 'Obsidian Brew', color: '#ff5277',
    ingredients: ['obsidianGlass', 'moonDew'],
    desc: 'Hatches Obsidian Eggs, or sip for +Spell Power (75s) & Frost Shield.'
  },
  {
    id: 'plasmaTonic', name: 'Plasma Tonic', color: '#d580ff',
    ingredients: ['plasmaCore', 'glowmoss'],
    desc: 'Hatches Plasma Eggs, or sip for Full HP, Full Mana & 20s Cloak.'
  },
  {
    id: 'calderaDraft', name: 'Caldera Draft', color: '#ff9100',
    ingredients: ['calderaRuby', 'obsidianGlass'],
    desc: 'Hatches Ruby Eggs, or sip for 65s Speed, Glide & 20s Time Slow.'
  },
  {
    id: 'calderaThroneElixir', name: 'Caldera Throne Elixir', color: '#ffab91',
    ingredients: ['dragonScale', 'plasmaCore', 'calderaRuby'],
    desc: 'Legendary! Hatches Caldera Sovereign Egg, or Full Restore + 45s Aura + Overdrive.'
  }
);

// 3. New Chapter 14 Caldera-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  obsidian: {
    id: 'obsidian', name: 'Cinderclaw', title: 'Obsidian Dragon', role: 'offensive',
    color: '#ff476f', belly: '#ffd6df', horn: 'curved', pattern: 'facets',
    hatchPotion: 'obsidianBrew', eggGold: 280, eggDiamonds: 9,
    fireRate: 1.35, strikeDmg: 42,
    abilityName: 'Obsidian Shatter [Caldera]',
    abilityDesc: 'Piercing volcanic shards! [X] 10 shards + slows foes & +35 Gold.'
  },
  plasma: {
    id: 'plasma', name: 'Plasmor', title: 'Plasma Dragon', role: 'offensive',
    color: '#c96bff', belly: '#f2dcff', horn: 'bolt', pattern: 'zigzags',
    hatchPotion: 'plasmaTonic', eggGold: 310, eggDiamonds: 9,
    fireRate: 1.1, strikeDmg: 40,
    abilityName: 'Plasma Arc [Caldera]',
    abilityDesc: 'Homing plasma bolts! [X] 13 homing bolts + Shield & +65 Mana.'
  },
  ruby: {
    id: 'ruby', name: 'Rubicon', title: 'Ruby Dragon', role: 'offensive',
    color: '#ff8800', belly: '#ffe6c7', horn: 'crystal', pattern: 'spots',
    hatchPotion: 'calderaDraft', eggGold: 340, eggDiamonds: 10,
    fireRate: 1.2, strikeDmg: 46,
    abilityName: 'Ruby Nova [Caldera]',
    abilityDesc: 'Piercing crimson flares! [X] 11 flares + +5 Hearts & 5s Stun.'
  },
  calderaSovereign: {
    id: 'calderaSovereign', name: 'Surtur-X', title: 'Caldera Sovereign', role: 'offensive',
    color: '#ff6e40', belly: '#fff3cc', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'calderaThroneElixir', eggGold: 0, eggDiamonds: 32,
    fireRate: 0.8, strikeDmg: 72,
    abilityName: 'Cataclysmic Eruption [Legendary]',
    abilityDesc: 'Omni-plasma lances! [X] 22-ray burst, Full Restore, Shield & 7.5s Freeze.'
  }
});

// 4. Chapter 14 Realms (5 Levels: 48–52)
LEVELS.level48 = {
  id: 'level48',
  chapter: 14,
  name: 'Level 48: Magma Causeway',
  zone: 'caldera',
  desc: 'Chapter 14 begins! Ride pressurized Plasma Vents for 4s Cloak & +30G, and claim the Obsidian Egg.',
  width: 3600,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 560, h: 190, style: 'caldera' },
    { x: 380, y: 350, w: 230, h: 24, style: 'caldera' },
    { x: 810, y: 485, w: 260, h: 26, style: 'caldera' },
    { x: 1230, y: 380, w: 260, h: 26, style: 'caldera' },
    { x: 1630, y: 610, w: 580, h: 190, style: 'caldera' },
    { x: 1760, y: 290, w: 260, h: 24, style: 'caldera' },
    { x: 2380, y: 470, w: 250, h: 26, style: 'caldera' },
    { x: 2740, y: 610, w: 860, h: 190, style: 'caldera' }
  ],
  plasmaVents: [
    { id: 'pv48_1', x: 485, y: 575, vx: 440, vy: -700 },
    { id: 'pv48_2', x: 1120, y: 470, vx: 490, vy: -540 },
    { id: 'pv48_3', x: 1700, y: 575, vx: 260, vy: -760 },
    { id: 'pv48_4', x: 2265, y: 505, vx: 490, vy: -540 }
  ],
  relicPedestals: [
    { id: 'rp48_1', x: 2820, y: 610, offer: 'chronoCore' }
  ],
  climbables: [],
  waterZones: [
    { x: 560, y: 685, w: 1070, h: 115, lava: true },
    { x: 2210, y: 685, w: 530, h: 115, lava: true }
  ],
  checkpoints: [
    { id: 'l48_cp1', x: 1660, y: 610 },
    { id: 'l48_cp2', x: 2780, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 14! Jump into Plasma Vents for sky-launches, 4s Cloak & +30 Gold!' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1890, y: 290, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'obsidianGlass', x: 310, y: 586 },
    { kind: 'gold', x: 435, y: 310 }, { kind: 'egg', dragonType: 'obsidian', x: 525, y: 328 },
    { kind: 'mana', x: 940, y: 445 }, { kind: 'ingredient', item: 'obsidianGlass', x: 1000, y: 460 },
    { kind: 'diamond', x: 1360, y: 335 },
    { kind: 'ingredient', item: 'plasmaCore', x: 1835, y: 266 },
    { kind: 'gold', x: 1935, y: 250 },
    { kind: 'mana', x: 2490, y: 430 }, { kind: 'diamond', x: 2570, y: 425 }
  ],
  enemies: [
    { kind: 'obsidianStalker', x: 930, y: 465, minX: 825, maxX: 1055, hp: 155 },
    { kind: 'obsidianColossus', x: 1360, y: 360, minX: 1245, maxX: 1475, hp: 180 },
    { kind: 'magmaTurret', x: 1950, y: 570, minX: 1945, maxX: 1955, hp: 160 },
    { kind: 'obsidianStalker', x: 2505, y: 450, minX: 2395, maxX: 2615, hp: 165 }
  ],
  miniBoss: {
    name: 'Ignis-Vex, The Caldera Warden',
    x: 3190, y: 554, minX: 2880, maxX: 3460, maxHp: 2250, color: '#ff5277', spread: 15
  },
  portal: { x: 3530, y: 545, nextLevel: 'level49', label: 'Cross Basalt Bridges (Level 49)' }
};

LEVELS.level49 = {
  id: 'level49',
  chapter: 14,
  name: 'Level 49: Basalt Bridges',
  zone: 'basalt',
  desc: 'Phase bridges, Magma Turrets, Obsidian Colossi, and the Plasma Dragon Egg.',
  width: 3650,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'caldera' },
    { x: 780, y: 495, w: 230, h: 24, style: 'caldera', phase: true, phaseOffset: 0.0 },
    { x: 1180, y: 390, w: 260, h: 26, style: 'caldera' },
    { x: 1580, y: 580, w: 580, h: 220, style: 'caldera' },
    { x: 1720, y: 275, w: 280, h: 24, style: 'caldera' },
    { x: 2340, y: 460, w: 230, h: 24, style: 'caldera', phase: true, phaseOffset: 1.5 },
    { x: 2690, y: 610, w: 960, h: 190, style: 'caldera' }
  ],
  plasmaVents: [
    { id: 'pv49_1', x: 495, y: 575, vx: 510, vy: -520 },
    { id: 'pv49_2', x: 1650, y: 545, vx: 260, vy: -750 },
    { id: 'pv49_3', x: 2215, y: 500, vx: 490, vy: -510 }
  ],
  relicPedestals: [
    { id: 'rp49_1', x: 2780, y: 610, offer: 'verdantAegis' }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 2150, h: 90, lava: true }
  ],
  checkpoints: [
    { id: 'l49_cp1', x: 1610, y: 580 },
    { id: 'l49_cp2', x: 2735, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Magma Turrets fire 3-way violet plasma volleys! Use Plasma Vent Cloak to rush past them.' },
    { kind: 'lantern', x: 410, y: 610 },
    { kind: 'rune', x: 1855, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'plasmaCore', x: 330, y: 586 },
    { kind: 'gold', x: 895, y: 455 }, { kind: 'mana', x: 1310, y: 350 },
    { kind: 'egg', dragonType: 'plasma', x: 1895, y: 252 },
    { kind: 'ingredient', item: 'plasmaCore', x: 1800, y: 250 },
    { kind: 'diamond', x: 2455, y: 415 }, { kind: 'gold', x: 2850, y: 586 }
  ],
  enemies: [
    { kind: 'magmaTurret', x: 1310, y: 350, minX: 1305, maxX: 1315, hp: 170 },
    { kind: 'obsidianColossus', x: 1900, y: 560, minX: 1700, maxX: 2110, hp: 195 },
    { kind: 'obsidianStalker', x: 2455, y: 440, minX: 2355, maxX: 2555, hp: 175 }
  ],
  miniBoss: {
    name: 'Pyra-Null, The Ash Empress',
    x: 3220, y: 550, minX: 2880, maxX: 3490, maxHp: 2400, color: '#d580ff', spread: 15
  },
  portal: { x: 3580, y: 545, nextLevel: 'level50', label: 'Enter The Crystalline Core (Level 50)' }
};

LEVELS.level50 = {
  id: 'level50',
  chapter: 14,
  name: 'Level 50: The Crystalline Core',
  zone: 'caldera',
  desc: 'Gravity Wells, Plasma Vents, the 420G Caldera Heart Pedestal, and the Ruby Dragon Egg.',
  width: 3650,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'caldera' },
    { x: 750, y: 460, w: 250, h: 26, style: 'caldera' },
    { x: 1170, y: 350, w: 260, h: 26, style: 'caldera' },
    { x: 1580, y: 580, w: 580, h: 220, style: 'caldera' },
    { x: 1720, y: 260, w: 290, h: 24, style: 'caldera' },
    { x: 2330, y: 450, w: 250, h: 26, style: 'caldera' },
    { x: 2690, y: 610, w: 960, h: 190, style: 'caldera' }
  ],
  gravityWells: [
    { x: 545, y: 280, w: 180, h: 310 },
    { x: 1620, y: 240, w: 180, h: 340 }
  ],
  plasmaVents: [
    { id: 'pv50_1', x: 1070, y: 445, vx: 490, vy: -520 },
    { id: 'pv50_2', x: 2220, y: 515, vx: 490, vy: -520 }
  ],
  relicPedestals: [
    { id: 'rp50_1', x: 2780, y: 610, offer: 'calderaHeart' }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 710, w: 2170, h: 90, lava: true }
  ],
  checkpoints: [
    { id: 'l50_cp1', x: 1610, y: 580 },
    { id: 'l50_cp2', x: 2735, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Caldera Heart (420G) grants Full Restore + 75s Spell Power + 60s Overdrive + 15s Cloak!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1860, y: 260, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'calderaRuby', x: 325, y: 586 },
    { kind: 'gold', x: 875, y: 420 }, { kind: 'mana', x: 1300, y: 310 },
    { kind: 'egg', dragonType: 'ruby', x: 1910, y: 236 },
    { kind: 'ingredient', item: 'calderaRuby', x: 1815, y: 235 },
    { kind: 'diamond', x: 2455, y: 405 }, { kind: 'gold', x: 2850, y: 586 }
  ],
  enemies: [
    { kind: 'obsidianColossus', x: 875, y: 440, minX: 765, maxX: 985, hp: 200 },
    { kind: 'magmaTurret', x: 1300, y: 310, minX: 1295, maxX: 1305, hp: 180 },
    { kind: 'obsidianColossus', x: 1900, y: 560, minX: 1700, maxX: 2110, hp: 210 },
    { kind: 'obsidianStalker', x: 2455, y: 430, minX: 2345, maxX: 2565, hp: 185 }
  ],
  miniBoss: {
    name: 'Vulcan-X, The Molten Titan',
    x: 3220, y: 550, minX: 2880, maxX: 3490, maxHp: 2550, color: '#ff9100', spread: 16
  },
  portal: { x: 3580, y: 545, nextLevel: 'level51', label: 'Enter Rift of the Crucible (Level 51)' }
};

LEVELS.level51 = {
  id: 'level51',
  chapter: 14,
  name: 'Level 51: Rift of the Crucible',
  zone: 'basalt',
  desc: 'Singularity Slingshots, Chrono Fields, Obsidian Colossi, and Magma Turrets.',
  width: 3700,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'caldera' },
    { x: 770, y: 485, w: 240, h: 24, style: 'caldera', phase: true, phaseOffset: 0.0 },
    { x: 1180, y: 380, w: 260, h: 26, style: 'caldera' },
    { x: 1590, y: 580, w: 580, h: 220, style: 'caldera' },
    { x: 1730, y: 265, w: 290, h: 24, style: 'caldera' },
    { x: 2370, y: 460, w: 240, h: 24, style: 'caldera', phase: true, phaseOffset: 1.5 },
    { x: 2730, y: 610, w: 970, h: 190, style: 'caldera' }
  ],
  slingshots: [
    { x: 595, y: 510, vx: 530, vy: -510 },
    { x: 2250, y: 485, vx: 520, vy: -500 }
  ],
  plasmaVents: [
    { id: 'pv51_1', x: 1660, y: 545, vx: 260, vy: -760 }
  ],
  chronoFields: [
    { x: 2910, y: 410, w: 460, h: 210 }
  ],
  relicPedestals: [
    { id: 'rp51_1', x: 2820, y: 610, offer: 'chronoCore' }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 710, w: 2210, h: 90, lava: true }
  ],
  checkpoints: [
    { id: 'l51_cp1', x: 1620, y: 580 },
    { id: 'l51_cp2', x: 2775, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Cinder-Prime unleashes 16-shot plasma fans—use the Chrono Field to counter!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1875, y: 265, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'obsidianGlass', x: 325, y: 586 },
    { kind: 'gold', x: 890, y: 445 }, { kind: 'mana', x: 1310, y: 340 },
    { kind: 'diamond', x: 1875, y: 220 }, { kind: 'ingredient', item: 'calderaRuby', x: 1800, y: 240 },
    { kind: 'gold', x: 2490, y: 420 }, { kind: 'ingredient', item: 'dragonScale', x: 2890, y: 586 }
  ],
  enemies: [
    { kind: 'obsidianStalker', x: 1310, y: 360, minX: 1195, maxX: 1425, hp: 195 },
    { kind: 'magmaTurret', x: 1860, y: 540, minX: 1855, maxX: 1865, hp: 190 },
    { kind: 'obsidianColossus', x: 1990, y: 560, minX: 1720, maxX: 2130, hp: 220 },
    { kind: 'obsidianStalker', x: 2490, y: 440, minX: 2385, maxX: 2595, hp: 200 }
  ],
  miniBoss: {
    name: 'Cinder-Prime, Twin Flame',
    x: 3270, y: 550, minX: 2920, maxX: 3540, maxHp: 2700, color: '#ff5277', spread: 16
  },
  portal: { x: 3630, y: 545, nextLevel: 'level52', label: 'Enter The Obsidian Throne (Level 52 Finale)' }
};

LEVELS.level52 = {
  id: 'level52',
  chapter: 14,
  name: 'Level 52: The Obsidian Throne',
  zone: 'throne',
  desc: 'Chapter 14 Grand Finale! Claim the Caldera Sovereign Egg and defeat Surtur-Prime!',
  width: 3750,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'caldera' },
    { x: 770, y: 485, w: 230, h: 24, style: 'caldera', phase: true, phaseOffset: 0.0 },
    { x: 1180, y: 375, w: 250, h: 26, style: 'caldera' },
    { x: 1590, y: 580, w: 580, h: 220, style: 'caldera' },
    { x: 1730, y: 255, w: 300, h: 24, style: 'caldera' },
    { x: 2370, y: 460, w: 230, h: 24, style: 'caldera', phase: true, phaseOffset: 1.5 },
    { x: 2740, y: 610, w: 1010, h: 190, style: 'caldera' }
  ],
  plasmaVents: [
    { id: 'pv52_1', x: 460, y: 575, vx: 520, vy: -520 },
    { id: 'pv52_2', x: 1660, y: 545, vx: 260, vy: -770 }
  ],
  slingshots: [
    { x: 1070, y: 410, vx: 520, vy: -490 }
  ],
  auroraStreams: [
    { x: 2175, y: 455, w: 200, h: 95, vx: 440, vy: -120 }
  ],
  chronoFields: [
    { x: 2940, y: 410, w: 460, h: 210 }
  ],
  relicPedestals: [
    { id: 'rp52_1', x: 2855, y: 610, offer: 'calderaHeart' }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 2240, h: 90, lava: true }
  ],
  checkpoints: [
    { id: 'l52_cp1', x: 1625, y: 580 },
    { id: 'l52_cp2', x: 2805, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'The Obsidian Throne! Claim Surtur-X\'s Egg above the Plasma Vent and activate Caldera Heart!' },
    { kind: 'lantern', x: 375, y: 610 },
    { kind: 'rune', x: 1875, y: 255, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'calderaRuby', x: 325, y: 586 },
    { kind: 'mana', x: 885, y: 445 }, { kind: 'diamond', x: 1305, y: 330 },
    { kind: 'egg', dragonType: 'calderaSovereign', x: 1930, y: 232 },
    { kind: 'ingredient', item: 'plasmaCore', x: 1815, y: 230 },
    { kind: 'ingredient', item: 'dragonScale', x: 1870, y: 230 },
    { kind: 'mana', x: 2485, y: 420 }, { kind: 'diamond', x: 2905, y: 565 }
  ],
  enemies: [
    { kind: 'magmaTurret', x: 1305, y: 335, minX: 1300, maxX: 1310, hp: 205 },
    { kind: 'obsidianColossus', x: 1910, y: 560, minX: 1700, maxX: 2120, hp: 230 },
    { kind: 'obsidianStalker', x: 2485, y: 440, minX: 2385, maxX: 2585, hp: 210 }
  ],
  miniBoss: {
    name: 'Surtur-Prime, Sovereign of the Caldera',
    x: 3310, y: 550, minX: 2950, maxX: 3590, maxHp: 2950, color: '#ff6e40', spread: 17, isFinalBoss: true, isChapter14Boss: true
  },
  portal: { x: 3680, y: 545, nextLevel: 'victory', label: 'Conquer the Obsidian Caldera (Chapter 14 Finale)' }
};

// Append Chapter 14 realms to LEVEL_ORDER
['level48', 'level49', 'level50', 'level51', 'level52'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 47 -> Level 48
if (LEVELS.level47 && LEVELS.level47.portal) {
  LEVELS.level47.portal.nextLevel = 'level48';
  LEVELS.level47.portal.label = 'Enter Chapter 14: Magma Causeway (Level 48)';
}