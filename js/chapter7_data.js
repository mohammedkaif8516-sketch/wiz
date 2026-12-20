'use strict';

// =========================================================================
// CHAPTER 7 DATA: INGREDIENTS, POTIONS, GLACIAL DRAGONS & LEVELS 21–23
// =========================================================================

// 1. New Chapter 7 Ingredients
Object.assign(INGREDIENTS, {
  borealShard:   { id: 'borealShard',   name: 'Boreal Shard',   color: '#64ffda', cost: 18, desc: 'Crystallized northern light from the Boreal Glaciers.' },
  frostLotus:    { id: 'frostLotus',    name: 'Frost Lotus',    color: '#80d8ff', cost: 18, desc: 'Sub-zero blossom thriving in the Mirror Fjord.' },
  auroraEssence: { id: 'auroraEssence', name: 'Aurora Essence', color: '#b9f6ca', cost: 20, desc: 'Pure ribboned starlight from the Crown of the Aurora.' }
});

// 2. New Chapter 7 Potions
POTION_RECIPES.push(
  {
    id: 'borealBrew', name: 'Boreal Brew', color: '#64ffda',
    ingredients: ['borealShard', 'frostPetal'],
    desc: 'Hatches Boreal Dragon Eggs, or sip for Frost Shield & +4 Hearts.'
  },
  {
    id: 'auroraTonic', name: 'Aurora Tonic', color: '#b9f6ca',
    ingredients: ['auroraEssence', 'moonDew'],
    desc: 'Hatches Aurora Dragon Eggs, or sip for Full Mana, Speed & Glide (35s).'
  },
  {
    id: 'rimeDraft', name: 'Rime Draft', color: '#80d8ff',
    ingredients: ['frostLotus', 'borealShard'],
    desc: 'Hatches Rime Dragon Eggs, or sip for +Spell Power (45s) & 12s Time Slow.'
  },
  {
    id: 'zeroElixir', name: 'Absolute Elixir', color: '#e0f7fa',
    ingredients: ['dragonScale', 'borealShard', 'auroraEssence'],
    desc: 'Legendary! Hatches Absolute Zero Eggs, or Full Restore + 20s Aura + Strike.'
  }
);

// 3. New Chapter 7 Glacial-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  boreal: {
    id: 'boreal', name: 'Glacius', title: 'Boreal Dragon', role: 'offensive',
    color: '#4de8c2', belly: '#d6fff4', horn: 'crystal', pattern: 'facets',
    hatchPotion: 'borealBrew', eggGold: 52, eggDiamonds: 4,
    fireRate: 1.75, strikeDmg: 13,
    abilityName: 'Glacial Cascade [Glacial]',
    abilityDesc: 'Slows foes on hit! [X] 5 piercing ice lances & freezes foes (2.5s).'
  },
  aurora: {
    id: 'aurora', name: 'Aurorix', title: 'Aurora Dragon', role: 'offensive',
    color: '#7dffb3', belly: '#e8fff2', horn: 'crescent', pattern: 'swirls',
    hatchPotion: 'auroraTonic', eggGold: 52, eggDiamonds: 4,
    fireRate: 1.35, strikeDmg: 11,
    abilityName: 'Northern Lights [Glacial]',
    abilityDesc: 'Rapid aurora beams! [X] 7 homing beams + Frost Shield & +30 Mana.'
  },
  rime: {
    id: 'rime', name: 'Permafrost', title: 'Rime Dragon', role: 'offensive',
    color: '#5cc8ff', belly: '#dff4ff', horn: 'curved', pattern: 'spots',
    hatchPotion: 'rimeDraft', eggGold: 54, eggDiamonds: 4,
    fireRate: 1.9, strikeDmg: 15,
    abilityName: 'Avalanche [Glacial]',
    abilityDesc: 'Heavy stunning ice boulders! [X] 4 piercing boulders & 3s Stun.'
  },
  abszero: {
    id: 'abszero', name: 'Cryon', title: 'Absolute Zero Dragon', role: 'offensive',
    color: '#b8f3ff', belly: '#ffffff', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'zeroElixir', eggGold: 0, eggDiamonds: 12,
    fireRate: 1.2, strikeDmg: 21,
    abilityName: 'Absolute Zero [Legendary]',
    abilityDesc: 'Freeze + mana lances! [X] 10-ray burst, 5s Freeze, +4 Hearts & Shield.'
  }
});

// 4. Chapter 7 Realms (Levels 21–23)
LEVELS.level21 = {
  id: 'level21',
  chapter: 7,
  name: 'Level 21: Boreal Glaciers',
  zone: 'boreal',
  desc: 'Chapter 7 begins! Ride luminous Aurora Streams, evade Frost Wraiths, and claim the Boreal Egg.',
  width: 3250,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'boreal' },
    { x: 740, y: 465, w: 250, h: 26, style: 'boreal' },
    { x: 1160, y: 375, w: 250, h: 26, style: 'boreal' },
    { x: 1520, y: 610, w: 560, h: 190, style: 'boreal' },
    { x: 1650, y: 295, w: 260, h: 24, style: 'boreal' },
    { x: 2210, y: 470, w: 240, h: 26, style: 'boreal' },
    { x: 2540, y: 610, w: 710, h: 190, style: 'boreal' }
  ],
  auroraStreams: [
    { x: 500, y: 455, w: 245, h: 95, vx: 420, vy: -140 },
    { x: 985, y: 365, w: 185, h: 95, vx: 410, vy: -130 },
    { x: 1560, y: 310, w: 105, h: 280, vx: 60, vy: -420 },
    { x: 2050, y: 450, w: 175, h: 100, vx: 420, vy: -130 }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 680, w: 1000, h: 120 },
    { x: 2080, y: 680, w: 460, h: 120 }
  ],
  checkpoints: [
    { id: 'l21_cp1', x: 1555, y: 610 },
    { id: 'l21_cp2', x: 2605, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 7! Step into glowing Aurora Streams to ride the northern light & gain a Frost Shield!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1775, y: 295, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'borealShard', x: 310, y: 586 },
    { kind: 'gold', x: 820, y: 425 }, { kind: 'egg', dragonType: 'boreal', x: 900, y: 442 },
    { kind: 'mana', x: 1270, y: 335 }, { kind: 'ingredient', item: 'borealShard', x: 1335, y: 350 },
    { kind: 'diamond', x: 1730, y: 250 },
    { kind: 'egg', dragonType: 'aurora', x: 1835, y: 272 },
    { kind: 'mana', x: 2310, y: 430 }, { kind: 'diamond', x: 2390, y: 425 }
  ],
  enemies: [
    { kind: 'frostWraith', x: 850, y: 390, minX: 740, maxX: 990, hp: 20 },
    { kind: 'frostWraith', x: 1280, y: 300, minX: 1160, maxX: 1410, hp: 20 },
    { kind: 'glacierTitan', x: 1810, y: 590, minX: 1620, maxX: 2020, hp: 24 },
    { kind: 'frostWraith', x: 2320, y: 390, minX: 2200, maxX: 2450, hp: 21 }
  ],
  miniBoss: {
    name: 'Skadi, The Glacial Matriarch',
    x: 2890, y: 556, minX: 2630, maxX: 3110, maxHp: 190, color: '#64ffda', spread: 8
  },
  portal: { x: 3175, y: 545, nextLevel: 'level22', label: 'Enter The Mirror Fjord (Level 22)' }
};

LEVELS.level22 = {
  id: 'level22',
  chapter: 7,
  name: 'Level 22: The Mirror Fjord',
  zone: 'fjord',
  desc: 'Aurora Streams, Phase Platforms, Jelly-Pads, Glacier Titans, and the Rime Dragon Egg.',
  width: 3300,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'fjord' },
    { x: 740, y: 495, w: 230, h: 24, style: 'fjord', phase: true, phaseOffset: 0.0 },
    { x: 1100, y: 390, w: 250, h: 26, style: 'fjord' },
    { x: 1460, y: 580, w: 560, h: 220, style: 'fjord' },
    { x: 1590, y: 275, w: 280, h: 24, style: 'fjord' },
    { x: 2150, y: 460, w: 230, h: 24, style: 'fjord', phase: true, phaseOffset: 1.6 },
    { x: 2480, y: 610, w: 820, h: 190, style: 'fjord' }
  ],
  auroraStreams: [
    { x: 520, y: 485, w: 225, h: 90, vx: 420, vy: -120 },
    { x: 1995, y: 455, w: 165, h: 95, vx: 420, vy: -120 }
  ],
  jellyPads: [
    { x: 1525, y: 558, boost: -760 }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 1940, h: 90 }
  ],
  checkpoints: [
    { id: 'l22_cp1', x: 1495, y: 580 },
    { id: 'l22_cp2', x: 2545, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Glacier Titans are massive! Freeze or stun them with Glacius or Permafrost.' },
    { kind: 'lantern', x: 420, y: 610 },
    { kind: 'rune', x: 1720, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'frostLotus', x: 330, y: 586 },
    { kind: 'gold', x: 855, y: 455 }, { kind: 'mana', x: 1225, y: 350 },
    { kind: 'egg', dragonType: 'rime', x: 1765, y: 252 },
    { kind: 'ingredient', item: 'frostLotus', x: 1665, y: 250 },
    { kind: 'diamond', x: 2265, y: 415 }, { kind: 'ingredient', item: 'dragonScale', x: 2610, y: 586 }
  ],
  enemies: [
    { kind: 'glacierTitan', x: 1215, y: 370, minX: 1115, maxX: 1335, hp: 25 },
    { kind: 'glacierTitan', x: 1750, y: 560, minX: 1560, maxX: 1960, hp: 26 },
    { kind: 'frostWraith', x: 2265, y: 375, minX: 2140, maxX: 2390, hp: 23 }
  ],
  miniBoss: {
    name: 'Ymir-Vex, The Rime Colossus',
    x: 2910, y: 550, minX: 2620, maxX: 3140, maxHp: 210, color: '#80d8ff', spread: 8
  },
  portal: { x: 3225, y: 545, nextLevel: 'level23', label: 'Ascend to Crown of the Aurora (Level 23)' }
};

LEVELS.level23 = {
  id: 'level23',
  chapter: 7,
  name: 'Level 23: Crown of the Aurora',
  zone: 'aurora',
  desc: 'Chapter 7 Grand Finale! Claim the Absolute Zero Egg and defeat Borealis, The Eternal Winter!',
  width: 3350,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'aurora' },
    { x: 700, y: 485, w: 230, h: 24, style: 'aurora', phase: true, phaseOffset: 0.0 },
    { x: 1060, y: 375, w: 250, h: 26, style: 'aurora' },
    { x: 1420, y: 580, w: 560, h: 220, style: 'aurora' },
    { x: 1560, y: 265, w: 290, h: 24, style: 'aurora' },
    { x: 2110, y: 460, w: 230, h: 24, style: 'aurora', phase: true, phaseOffset: 1.5 },
    { x: 2440, y: 610, w: 910, h: 190, style: 'aurora' }
  ],
  auroraStreams: [
    { x: 485, y: 475, w: 225, h: 95, vx: 430, vy: -130 },
    { x: 1965, y: 455, w: 165, h: 95, vx: 420, vy: -120 }
  ],
  slingshots: [
    { x: 970, y: 410, vx: 520, vy: -490 }
  ],
  gravityWells: [
    { x: 1440, y: 240, w: 190, h: 340 }
  ],
  chronoFields: [
    { x: 2620, y: 415, w: 420, h: 205 }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 1940, h: 90 }
  ],
  checkpoints: [
    { id: 'l23_cp1', x: 1460, y: 580 },
    { id: 'l23_cp2', x: 2515, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Crown of the Aurora! Claim the Absolute Zero Egg above the Gravity Well and freeze Borealis!' },
    { kind: 'lantern', x: 385, y: 610 },
    { kind: 'rune', x: 1695, y: 265, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'auroraEssence', x: 325, y: 586 },
    { kind: 'mana', x: 815, y: 445 }, { kind: 'diamond', x: 1185, y: 330 },
    { kind: 'egg', dragonType: 'abszero', x: 1740, y: 242 },
    { kind: 'ingredient', item: 'auroraEssence', x: 1630, y: 240 },
    { kind: 'ingredient', item: 'dragonScale', x: 1685, y: 240 },
    { kind: 'mana', x: 2225, y: 420 }, { kind: 'diamond', x: 2580, y: 565 }
  ],
  enemies: [
    { kind: 'frostWraith', x: 1175, y: 295, minX: 1050, maxX: 1320, hp: 24 },
    { kind: 'glacierTitan', x: 1710, y: 560, minX: 1510, maxX: 1920, hp: 28 },
    { kind: 'frostWraith', x: 2225, y: 375, minX: 2100, maxX: 2350, hp: 25 }
  ],
  miniBoss: {
    name: 'Borealis, The Eternal Winter',
    x: 2950, y: 552, minX: 2620, maxX: 3190, maxHp: 240, color: '#b8f3ff', spread: 8, isFinalBoss: true, isChapter7Boss: true
  },
  portal: { x: 3270, y: 545, nextLevel: 'victory', label: 'Awaken the Boreal Crown (Chapter 7 Finale)' }
};

// Append Chapter 7 realms to LEVEL_ORDER
['level21', 'level22', 'level23'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 20 -> Level 21
if (LEVELS.level20 && LEVELS.level20.portal) {
  LEVELS.level20.portal.nextLevel = 'level21';
  LEVELS.level20.portal.label = 'Enter Chapter 7: Boreal Glaciers (Level 21)';
}