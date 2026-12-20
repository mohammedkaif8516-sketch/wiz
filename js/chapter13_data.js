'use strict';

// =========================================================================
// CHAPTER 13 DATA: THE CLOCKWORK ABYSS (5 LEVELS: 43–47, SCALED ECONOMY)
// =========================================================================

// 1. New Chapter 13 Ingredients
Object.assign(INGREDIENTS, {
  brassGear:     { id: 'brassGear',     name: 'Brass Gear',     color: '#f5b041', cost: 46, desc: 'Precision-forged cog from The Brass Vestibule.' },
  aetherSpring:  { id: 'aetherSpring',  name: 'Aether Spring',  color: '#5dade2', cost: 48, desc: 'Coiled starlight tension spring from Pendulum Chasm.' },
  chronoCrystal: { id: 'chronoCrystal', name: 'Chrono Crystal', color: '#48c9b0', cost: 52, desc: 'Time-locked prism from The Grand Horologium.' }
});

// 2. New Chapter 13 Potions
POTION_RECIPES.push(
  {
    id: 'cogworkBrew', name: 'Cogwork Brew', color: '#f5b041',
    ingredients: ['brassGear', 'moonDew'],
    desc: 'Hatches Cogwork Eggs, or sip for +Spell Power (70s) & Frost Shield.'
  },
  {
    id: 'pendulumTonic', name: 'Pendulum Tonic', color: '#5dade2',
    ingredients: ['aetherSpring', 'glowmoss'],
    desc: 'Hatches Pendulum Eggs, or sip for Full HP, Full Mana & 18s Time Slow.'
  },
  {
    id: 'mainspringDraft', name: 'Mainspring Draft', color: '#48c9b0',
    ingredients: ['chronoCrystal', 'brassGear'],
    desc: 'Hatches Mainspring Eggs, or sip for 60s Speed, Glide & 15s Cloak.'
  },
  {
    id: 'horologiumElixir', name: 'Horologium Elixir', color: '#a3e4d7',
    ingredients: ['dragonScale', 'brassGear', 'chronoCrystal'],
    desc: 'Legendary! Hatches Horologium Egg, or Full Restore + 40s Aura + Overdrive.'
  }
);

// 3. New Chapter 13 Clockwork-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  cogwork: {
    id: 'cogwork', name: 'Brasswing', title: 'Cogwork Dragon', role: 'offensive',
    color: '#e59836', belly: '#fdebd0', horn: 'curved', pattern: 'facets',
    hatchPotion: 'cogworkBrew', eggGold: 210, eggDiamonds: 8,
    fireRate: 1.4, strikeDmg: 34,
    abilityName: 'Gearstorm [Clockwork]',
    abilityDesc: 'Piercing brass discs! [X] 9 discs + slows foes & +30 Gold.'
  },
  pendulum: {
    id: 'pendulum', name: 'Ticktock', title: 'Pendulum Dragon', role: 'offensive',
    color: '#5dade2', belly: '#d6eaf8', horn: 'crystal', pattern: 'swirls',
    hatchPotion: 'pendulumTonic', eggGold: 235, eggDiamonds: 8,
    fireRate: 1.15, strikeDmg: 32,
    abilityName: 'Pendulum Arc [Clockwork]',
    abilityDesc: 'Homing clock needles! [X] 12 homing needles + Shield & +60 Mana.'
  },
  mainspring: {
    id: 'mainspring', name: 'Aethercoil', title: 'Mainspring Dragon', role: 'offensive',
    color: '#48c9b0', belly: '#d1f2eb', horn: 'bolt', pattern: 'zigzags',
    hatchPotion: 'mainspringDraft', eggGold: 260, eggDiamonds: 9,
    fireRate: 1.25, strikeDmg: 36,
    abilityName: 'Mainspring Snap [Clockwork]',
    abilityDesc: 'Piercing time-lances! [X] 10 lances + +4 Hearts & 4.5s Stun.'
  },
  horologium: {
    id: 'horologium', name: 'Kronos-X', title: 'Horologium Dragon', role: 'offensive',
    color: '#76d7c4', belly: '#fcf3cf', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'horologiumElixir', eggGold: 0, eggDiamonds: 28,
    fireRate: 0.85, strikeDmg: 60,
    abilityName: 'Grand Reset [Legendary]',
    abilityDesc: 'Omni-chrono lances! [X] 20-ray burst, Full Restore, Shield & 7s Freeze.'
  }
});

// 4. Chapter 13 Realms (5 Levels: 43–47)
LEVELS.level43 = {
  id: 'level43',
  chapter: 13,
  name: 'Level 43: The Brass Vestibule',
  zone: 'clockwork',
  desc: 'Chapter 13 begins! Ride spinning Chrono Gears for Time Slow & +25G, and claim the Cogwork Egg.',
  width: 3550,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 560, h: 190, style: 'clockwork' },
    { x: 380, y: 350, w: 230, h: 24, style: 'clockwork' },
    { x: 800, y: 485, w: 260, h: 26, style: 'clockwork' },
    { x: 1220, y: 380, w: 260, h: 26, style: 'clockwork' },
    { x: 1620, y: 610, w: 580, h: 190, style: 'clockwork' },
    { x: 1750, y: 290, w: 260, h: 24, style: 'clockwork' },
    { x: 2360, y: 470, w: 250, h: 26, style: 'clockwork' },
    { x: 2720, y: 610, w: 830, h: 190, style: 'clockwork' }
  ],
  chronoGears: [
    { id: 'cg43_1', x: 485, y: 550, vx: 430, vy: -690 },
    { id: 'cg43_2', x: 1110, y: 455, vx: 490, vy: -540 },
    { id: 'cg43_3', x: 1690, y: 550, vx: 260, vy: -750 },
    { id: 'cg43_4', x: 2250, y: 495, vx: 490, vy: -530 }
  ],
  relicPedestals: [
    { id: 'rp43_1', x: 2800, y: 610, offer: 'verdantAegis' }
  ],
  climbables: [],
  waterZones: [
    { x: 560, y: 685, w: 1060, h: 115 },
    { x: 2200, y: 685, w: 520, h: 115 }
  ],
  checkpoints: [
    { id: 'l43_cp1', x: 1650, y: 610 },
    { id: 'l43_cp2', x: 2760, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 13! Jump into spinning Chrono Gears for sky-launches, 3s Time Slow & +25 Gold!' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1880, y: 290, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'brassGear', x: 310, y: 586 },
    { kind: 'gold', x: 435, y: 310 }, { kind: 'egg', dragonType: 'cogwork', x: 525, y: 328 },
    { kind: 'mana', x: 930, y: 445 }, { kind: 'ingredient', item: 'brassGear', x: 990, y: 460 },
    { kind: 'diamond', x: 1350, y: 335 },
    { kind: 'ingredient', item: 'aetherSpring', x: 1825, y: 266 },
    { kind: 'gold', x: 1925, y: 250 },
    { kind: 'mana', x: 2470, y: 430 }, { kind: 'diamond', x: 2550, y: 425 }
  ],
  enemies: [
    { kind: 'clockworkDrone', x: 920, y: 400, minX: 800, maxX: 1060, hp: 112 },
    { kind: 'gearJuggernaut', x: 1350, y: 360, minX: 1235, maxX: 1465, hp: 130 },
    { kind: 'pendulumTurret', x: 1930, y: 570, minX: 1925, maxX: 1935, hp: 116 },
    { kind: 'clockworkDrone', x: 2485, y: 390, minX: 2350, maxX: 2610, hp: 118 }
  ],
  miniBoss: {
    name: 'Chronos-V, The Gearsmith',
    x: 3150, y: 554, minX: 2850, maxX: 3410, maxHp: 1580, color: '#f5b041', spread: 14
  },
  portal: { x: 3480, y: 545, nextLevel: 'level44', label: 'Cross Pendulum Chasm (Level 44)' }
};

LEVELS.level44 = {
  id: 'level44',
  chapter: 13,
  name: 'Level 44: Pendulum Chasm',
  zone: 'pendulum',
  desc: 'Phase cogs, Pendulum Turrets, Gear Juggernauts, and the Pendulum Dragon Egg.',
  width: 3600,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'clockwork' },
    { x: 770, y: 495, w: 230, h: 24, style: 'clockwork', phase: true, phaseOffset: 0.0 },
    { x: 1170, y: 390, w: 260, h: 26, style: 'clockwork' },
    { x: 1570, y: 580, w: 580, h: 220, style: 'clockwork' },
    { x: 1710, y: 275, w: 280, h: 24, style: 'clockwork' },
    { x: 2320, y: 460, w: 230, h: 24, style: 'clockwork', phase: true, phaseOffset: 1.5 },
    { x: 2660, y: 610, w: 940, h: 190, style: 'clockwork' }
  ],
  chronoGears: [
    { id: 'cg44_1', x: 495, y: 550, vx: 510, vy: -520 },
    { id: 'cg44_2', x: 1640, y: 520, vx: 260, vy: -740 },
    { id: 'cg44_3', x: 2195, y: 485, vx: 490, vy: -500 }
  ],
  relicPedestals: [
    { id: 'rp44_1', x: 2750, y: 610, offer: 'dragonOverdrive' }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 2120, h: 90 }
  ],
  checkpoints: [
    { id: 'l44_cp1', x: 1600, y: 580 },
    { id: 'l44_cp2', x: 2705, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Pendulum Turrets fire 3-way bronze arc bolts! Trigger a Chrono Gear to slow them down.' },
    { kind: 'lantern', x: 410, y: 610 },
    { kind: 'rune', x: 1845, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'aetherSpring', x: 330, y: 586 },
    { kind: 'gold', x: 885, y: 455 }, { kind: 'mana', x: 1300, y: 350 },
    { kind: 'egg', dragonType: 'pendulum', x: 1885, y: 252 },
    { kind: 'ingredient', item: 'aetherSpring', x: 1790, y: 250 },
    { kind: 'diamond', x: 2435, y: 415 }, { kind: 'gold', x: 2820, y: 586 }
  ],
  enemies: [
    { kind: 'pendulumTurret', x: 1300, y: 350, minX: 1295, maxX: 1305, hp: 124 },
    { kind: 'gearJuggernaut', x: 1880, y: 560, minX: 1690, maxX: 2090, hp: 140 },
    { kind: 'clockworkDrone', x: 2435, y: 375, minX: 2310, maxX: 2560, hp: 126 }
  ],
  miniBoss: {
    name: 'Horologia, The Silver Pendulum',
    x: 3180, y: 550, minX: 2850, maxX: 3440, maxHp: 1680, color: '#5dade2', spread: 14
  },
  portal: { x: 3530, y: 545, nextLevel: 'level45', label: 'Enter The Mainspring Vault (Level 45)' }
};

LEVELS.level45 = {
  id: 'level45',
  chapter: 13,
  name: 'Level 45: The Mainspring Vault',
  zone: 'clockwork',
  desc: 'Gravity Wells, Chrono Gears, the 360G Chrono Core Pedestal, and the Mainspring Egg.',
  width: 3600,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'clockwork' },
    { x: 740, y: 460, w: 250, h: 26, style: 'clockwork' },
    { x: 1160, y: 350, w: 260, h: 26, style: 'clockwork' },
    { x: 1560, y: 580, w: 580, h: 220, style: 'clockwork' },
    { x: 1700, y: 260, w: 290, h: 24, style: 'clockwork' },
    { x: 2310, y: 450, w: 250, h: 26, style: 'clockwork' },
    { x: 2660, y: 610, w: 940, h: 190, style: 'clockwork' }
  ],
  gravityWells: [
    { x: 545, y: 280, w: 175, h: 310 },
    { x: 1600, y: 240, w: 175, h: 340 }
  ],
  chronoGears: [
    { id: 'cg45_1', x: 1060, y: 430, vx: 490, vy: -520 },
    { id: 'cg45_2', x: 2200, y: 500, vx: 490, vy: -520 }
  ],
  relicPedestals: [
    { id: 'rp45_1', x: 2750, y: 610, offer: 'chronoCore' }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 710, w: 2140, h: 90 }
  ],
  checkpoints: [
    { id: 'l45_cp1', x: 1590, y: 580 },
    { id: 'l45_cp2', x: 2705, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Chrono Core (360G) grants Full Restore + 20s Time Slow + 60s Dragon Overdrive!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1840, y: 260, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'chronoCrystal', x: 325, y: 586 },
    { kind: 'gold', x: 865, y: 420 }, { kind: 'mana', x: 1290, y: 310 },
    { kind: 'egg', dragonType: 'mainspring', x: 1890, y: 236 },
    { kind: 'ingredient', item: 'chronoCrystal', x: 1795, y: 235 },
    { kind: 'diamond', x: 2435, y: 405 }, { kind: 'gold', x: 2820, y: 586 }
  ],
  enemies: [
    { kind: 'gearJuggernaut', x: 865, y: 440, minX: 755, maxX: 975, hp: 144 },
    { kind: 'pendulumTurret', x: 1290, y: 310, minX: 1285, maxX: 1295, hp: 132 },
    { kind: 'gearJuggernaut', x: 1880, y: 560, minX: 1680, maxX: 2090, hp: 150 },
    { kind: 'clockworkDrone', x: 2435, y: 365, minX: 2310, maxX: 2560, hp: 134 }
  ],
  miniBoss: {
    name: 'Aethel-Gear, The Winding Titan',
    x: 3180, y: 550, minX: 2850, maxX: 3440, maxHp: 1780, color: '#48c9b0', spread: 15
  },
  portal: { x: 3530, y: 545, nextLevel: 'level46', label: 'Enter Hall of Infinite Ticks (Level 46)' }
};

LEVELS.level46 = {
  id: 'level46',
  chapter: 13,
  name: 'Level 46: Hall of Infinite Ticks',
  zone: 'pendulum',
  desc: 'Singularity Slingshots, Chrono Fields, Gear Juggernauts, and Pendulum Turrets.',
  width: 3650,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'clockwork' },
    { x: 760, y: 485, w: 240, h: 24, style: 'clockwork', phase: true, phaseOffset: 0.0 },
    { x: 1170, y: 380, w: 260, h: 26, style: 'clockwork' },
    { x: 1570, y: 580, w: 580, h: 220, style: 'clockwork' },
    { x: 1710, y: 265, w: 290, h: 24, style: 'clockwork' },
    { x: 2340, y: 460, w: 240, h: 24, style: 'clockwork', phase: true, phaseOffset: 1.5 },
    { x: 2700, y: 610, w: 950, h: 190, style: 'clockwork' }
  ],
  slingshots: [
    { x: 590, y: 510, vx: 530, vy: -510 },
    { x: 2220, y: 485, vx: 520, vy: -500 }
  ],
  chronoGears: [
    { id: 'cg46_1', x: 1640, y: 520, vx: 260, vy: -750 }
  ],
  chronoFields: [
    { x: 2880, y: 410, w: 450, h: 210 }
  ],
  relicPedestals: [
    { id: 'rp46_1', x: 2790, y: 610, offer: 'verdantAegis' }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 710, w: 2180, h: 90 }
  ],
  checkpoints: [
    { id: 'l46_cp1', x: 1600, y: 580 },
    { id: 'l46_cp2', x: 2745, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Tempus-Null fires 15-shot chronometric volleys—use the Chrono Field to counter!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1855, y: 265, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'brassGear', x: 325, y: 586 },
    { kind: 'gold', x: 880, y: 445 }, { kind: 'mana', x: 1300, y: 340 },
    { kind: 'diamond', x: 1855, y: 220 }, { kind: 'ingredient', item: 'chronoCrystal', x: 1780, y: 240 },
    { kind: 'gold', x: 2460, y: 420 }, { kind: 'ingredient', item: 'dragonScale', x: 2860, y: 586 }
  ],
  enemies: [
    { kind: 'clockworkDrone', x: 1300, y: 300, minX: 1170, maxX: 1430, hp: 140 },
    { kind: 'pendulumTurret', x: 1840, y: 540, minX: 1835, maxX: 1845, hp: 138 },
    { kind: 'gearJuggernaut', x: 1970, y: 560, minX: 1700, maxX: 2110, hp: 158 },
    { kind: 'clockworkDrone', x: 2460, y: 375, minX: 2330, maxX: 2580, hp: 144 }
  ],
  miniBoss: {
    name: 'Tempus-Null, The Broken Hand',
    x: 3230, y: 550, minX: 2890, maxX: 3490, maxHp: 1900, color: '#f5b041', spread: 15
  },
  portal: { x: 3580, y: 545, nextLevel: 'level47', label: 'Enter The Grand Horologium (Level 47 Finale)' }
};

LEVELS.level47 = {
  id: 'level47',
  chapter: 13,
  name: 'Level 47: The Grand Horologium',
  zone: 'horologium',
  desc: 'Chapter 13 Grand Finale! Claim the Horologium Egg and defeat Kronos-Prime, Sovereign of Gears!',
  width: 3700,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'clockwork' },
    { x: 760, y: 485, w: 230, h: 24, style: 'clockwork', phase: true, phaseOffset: 0.0 },
    { x: 1160, y: 375, w: 250, h: 26, style: 'clockwork' },
    { x: 1560, y: 580, w: 580, h: 220, style: 'clockwork' },
    { x: 1700, y: 255, w: 300, h: 24, style: 'clockwork' },
    { x: 2330, y: 460, w: 230, h: 24, style: 'clockwork', phase: true, phaseOffset: 1.5 },
    { x: 2690, y: 610, w: 1010, h: 190, style: 'clockwork' }
  ],
  chronoGears: [
    { id: 'cg47_1', x: 460, y: 550, vx: 520, vy: -520 },
    { id: 'cg47_2', x: 1630, y: 515, vx: 260, vy: -760 }
  ],
  slingshots: [
    { x: 1055, y: 410, vx: 520, vy: -490 }
  ],
  auroraStreams: [
    { x: 2140, y: 455, w: 195, h: 95, vx: 440, vy: -120 }
  ],
  chronoFields: [
    { x: 2890, y: 410, w: 460, h: 210 }
  ],
  relicPedestals: [
    { id: 'rp47_1', x: 2805, y: 610, offer: 'chronoCore' }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 2190, h: 90 }
  ],
  checkpoints: [
    { id: 'l47_cp1', x: 1595, y: 580 },
    { id: 'l47_cp2', x: 2755, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'The Grand Horologium! Claim Kronos-X\'s Egg above the Chrono Gear and activate Chrono Core!' },
    { kind: 'lantern', x: 375, y: 610 },
    { kind: 'rune', x: 1845, y: 255, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'chronoCrystal', x: 325, y: 586 },
    { kind: 'mana', x: 875, y: 445 }, { kind: 'diamond', x: 1285, y: 330 },
    { kind: 'egg', dragonType: 'horologium', x: 1900, y: 232 },
    { kind: 'ingredient', item: 'brassGear', x: 1785, y: 230 },
    { kind: 'ingredient', item: 'dragonScale', x: 1840, y: 230 },
    { kind: 'mana', x: 2445, y: 420 }, { kind: 'diamond', x: 2855, y: 565 }
  ],
  enemies: [
    { kind: 'pendulumTurret', x: 1285, y: 335, minX: 1280, maxX: 1290, hp: 146 },
    { kind: 'gearJuggernaut', x: 1880, y: 560, minX: 1670, maxX: 2090, hp: 166 },
    { kind: 'clockworkDrone', x: 2445, y: 375, minX: 2320, maxX: 2570, hp: 150 }
  ],
  miniBoss: {
    name: 'Kronos-Prime, Sovereign of Gears',
    x: 3260, y: 550, minX: 2900, maxX: 3540, maxHp: 2100, color: '#76d7c4', spread: 16, isFinalBoss: true, isChapter13Boss: true
  },
  portal: { x: 3630, y: 545, nextLevel: 'victory', label: 'Master the Grand Horologium (Chapter 13 Finale)' }
};

// Append Chapter 13 realms to LEVEL_ORDER
['level43', 'level44', 'level45', 'level46', 'level47'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 42 -> Level 43
if (LEVELS.level42 && LEVELS.level42.portal) {
  LEVELS.level42.portal.nextLevel = 'level43';
  LEVELS.level42.portal.label = 'Enter Chapter 13: The Brass Vestibule (Level 43)';
}