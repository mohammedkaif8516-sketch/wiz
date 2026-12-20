'use strict';

// =========================================================================
// CHAPTER 3 DATA: INGREDIENTS, POTIONS, TACTICAL-OFFENSIVE DRAGONS & LEVELS 9–11
// =========================================================================

// 1. New Chapter 3 Ingredients
Object.assign(INGREDIENTS, {
  abyssPearl: { id: 'abyssPearl', name: 'Abyssal Pearl', color: '#38e8ff', cost: 10, desc: 'Luminous pearl from the Sunken Starlight Trench.' },
  chronoSand: { id: 'chronoSand', name: 'Chrono Sand',   color: '#ffe07d', cost: 11, desc: 'Suspended hourglass dust from the Clockwork Orrery.' },
  riftLotus:  { id: 'riftLotus',  name: 'Rift Lotus',    color: '#ff78d4', cost: 10, desc: 'Rare mirage blossom blooming between timelines.' }
});

// 2. New Chapter 3 Potions
POTION_RECIPES.push(
  {
    id: 'tidalElixir', name: 'Tidal Elixir', color: '#38e8ff',
    ingredients: ['abyssPearl', 'moonDew'],
    desc: 'Hatches Tidal Dragon Eggs, or sip for +4 Hearts & Full Mana.'
  },
  {
    id: 'chronoTonic', name: 'Chrono Tonic', color: '#ffe07d',
    ingredients: ['chronoSand', 'stormFeather'],
    desc: 'Hatches Chrono Dragon Eggs, or sip for 12s Time Dilation (slows all foes!).'
  },
  {
    id: 'mirageDraught', name: 'Mirage Draught', color: '#ff78d4',
    ingredients: ['riftLotus', 'frostPetal'],
    desc: 'Hatches Mirage Dragon Eggs, or sip for 8s Phase Cloak (invulnerable + speed).'
  },
  {
    id: 'primordialNectar', name: 'Primordial Nectar', color: '#ffffff',
    ingredients: ['dragonScale', 'abyssPearl', 'chronoSand'],
    desc: 'Legendary! Hatches Primordial Eggs, or Full Restore + instant Dragon Strike.'
  }
);

// 3. New Chapter 3 Tactical-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  tidal: {
    id: 'tidal', name: 'Coralyn', title: 'Tidal Dragon', role: 'offensive',
    color: '#2ad4f5', belly: '#c4f8ff', horn: 'curved', pattern: 'swirls',
    hatchPotion: 'tidalElixir', eggGold: 28, eggDiamonds: 2,
    fireRate: 2.0, strikeDmg: 6,
    abilityName: 'Abyssal Surge [Tactical]',
    abilityDesc: 'Piercing knockback waves! [X] fires Abyssal Surge & heals +1 Heart.'
  },
  chrono: {
    id: 'chrono', name: 'Tempus', title: 'Chrono Dragon', role: 'offensive',
    color: '#f5cb5c', belly: '#fff6d6', horn: 'crystal', pattern: 'facets',
    hatchPotion: 'chronoTonic', eggGold: 30, eggDiamonds: 2,
    fireRate: 1.85, strikeDmg: 5,
    abilityName: 'Time Freeze [Tactical]',
    abilityDesc: 'Slows enemies on hit! [X] freezes all enemies & shots for 3.5s.'
  },
  mirage: {
    id: 'mirage', name: 'Vespera', title: 'Mirage Dragon', role: 'offensive',
    color: '#e868c8', belly: '#ffd6f5', horn: 'crescent', pattern: 'moons',
    hatchPotion: 'mirageDraught', eggGold: 28, eggDiamonds: 2,
    fireRate: 1.55, strikeDmg: 5,
    abilityName: 'Illusion Nova [Tactical]',
    abilityDesc: 'Rapid Prism Shards! [X] unleashes 6-way Nova + grants Frost Shield.'
  },
  primordial: {
    id: 'primordial', name: 'Aetherion', title: 'Primordial Dragon', role: 'offensive',
    color: '#a8f9ff', belly: '#ffffff', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'primordialNectar', eggGold: 0, eggDiamonds: 5,
    fireRate: 1.5, strikeDmg: 9,
    abilityName: 'Genesis Beam [Legendary]',
    abilityDesc: 'Tri-elemental piercing bolts (slow + poison + mana)! [X] Genesis Beam.'
  }
});

// 4. Chapter 3 Realms (Levels 9–11)
LEVELS.level9 = {
  id: 'level9',
  chapter: 3,
  name: 'Level 9: Sunken Starlight Trench',
  zone: 'abyss',
  desc: 'Chapter 3 begins! Bouncy Abyssal Jelly-Pads, mana-draining Leeches, and the Tidal Dragon Egg.',
  width: 3050,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 580, h: 190, style: 'abyss' },
    { x: 350, y: 390, w: 220, h: 24, style: 'abyss' },
    { x: 690, y: 540, w: 240, h: 26, style: 'abyss' },
    { x: 1030, y: 420, w: 230, h: 26, style: 'abyss' },
    { x: 1360, y: 610, w: 560, h: 190, style: 'abyss' },
    { x: 1520, y: 340, w: 240, h: 24, style: 'abyss' },
    { x: 2010, y: 500, w: 230, h: 26, style: 'abyss' },
    { x: 2340, y: 610, w: 710, h: 190, style: 'abyss' }
  ],
  jellyPads: [
    { x: 460, y: 588, boost: -730 },
    { x: 960, y: 540, boost: -710 },
    { x: 1465, y: 588, boost: -750 },
    { x: 1945, y: 565, boost: -710 }
  ],
  climbables: [],
  waterZones: [
    { x: 580, y: 650, w: 780, h: 150 },
    { x: 1920, y: 650, w: 420, h: 150 }
  ],
  checkpoints: [
    { id: 'l9_cp1', x: 1405, y: 610 },
    { id: 'l9_cp2', x: 2400, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 3! Jump onto glowing Jelly-Pads to launch high into the Starlight Trench!' },
    { kind: 'lantern', x: 530, y: 610 },
    { kind: 'rune', x: 1640, y: 340, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'abyssPearl', x: 295, y: 586 },
    { kind: 'gold', x: 405, y: 350 }, { kind: 'egg', dragonType: 'tidal', x: 495, y: 368 },
    { kind: 'mana', x: 810, y: 500 }, { kind: 'ingredient', item: 'abyssPearl', x: 870, y: 516 },
    { kind: 'diamond', x: 1145, y: 375 },
    { kind: 'ingredient', item: 'riftLotus', x: 1590, y: 316 },
    { kind: 'egg', dragonType: 'mirage', x: 1695, y: 318 },
    { kind: 'mana', x: 2100, y: 460 }, { kind: 'diamond', x: 2190, y: 455 }
  ],
  enemies: [
    { kind: 'abyssLeech', x: 780, y: 440, minX: 640, maxX: 960, hp: 6 },
    { kind: 'abyssLeech', x: 1160, y: 340, minX: 1000, maxX: 1320, hp: 7 },
    { kind: 'cinderling', x: 1680, y: 590, minX: 1490, maxX: 1870, hp: 7 },
    { kind: 'abyssLeech', x: 2120, y: 400, minX: 1980, maxX: 2280, hp: 7 }
  ],
  miniBoss: {
    name: 'Leviathan of the Deep',
    x: 2680, y: 565, minX: 2460, maxX: 2880, maxHp: 44, color: '#38e8ff', spread: 4
  },
  portal: { x: 2960, y: 545, nextLevel: 'level10', label: 'Enter The Clockwork Orrery (Level 10)' }
};

LEVELS.level10 = {
  id: 'level10',
  chapter: 3,
  name: 'Level 10: The Clockwork Orrery',
  zone: 'chrono',
  desc: 'Chrono-Distortion Fields slow foes, Warp Pads bridge broken gears, and the Chrono Dragon Egg awaits.',
  width: 3050,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'chrono' },
    { x: 640, y: 520, w: 220, h: 24, style: 'chrono', phase: true, phaseOffset: 0.0 },
    { x: 950, y: 430, w: 240, h: 26, style: 'chrono' },
    { x: 1290, y: 580, w: 520, h: 220, style: 'chrono' },
    { x: 1410, y: 315, w: 260, h: 24, style: 'chrono' },
    { x: 1910, y: 470, w: 220, h: 24, style: 'chrono', phase: true, phaseOffset: 1.8 },
    { x: 2230, y: 610, w: 820, h: 190, style: 'chrono' }
  ],
  chronoFields: [
    { x: 960, y: 310, w: 220, h: 140 },
    { x: 1360, y: 440, w: 360, h: 150 },
    { x: 2420, y: 430, w: 340, h: 190 }
  ],
  warpPads: [
    { id: 'w10_a', x: 1350, y: 580, toX: 1460, toY: 315, label: 'Warp to Upper Orrery' },
    { id: 'w10_b', x: 1620, y: 315, toX: 1750, toY: 580, label: 'Warp to East Deck' }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 1690, h: 90 }
  ],
  checkpoints: [
    { id: 'l10_cp1', x: 1315, y: 580 },
    { id: 'l10_cp2', x: 2295, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Golden Chrono Fields slow enemies & shots! Use glowing Warp Pads [E] to reach high vaults.' },
    { kind: 'lantern', x: 460, y: 610 },
    { kind: 'rune', x: 1535, y: 315, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'chronoSand', x: 340, y: 586 },
    { kind: 'gold', x: 750, y: 480 }, { kind: 'mana', x: 1070, y: 390 },
    { kind: 'egg', dragonType: 'chrono', x: 1555, y: 292 },
    { kind: 'ingredient', item: 'chronoSand', x: 1485, y: 290 },
    { kind: 'diamond', x: 2020, y: 425 }, { kind: 'ingredient', item: 'dragonScale', x: 2350, y: 586 }
  ],
  enemies: [
    { kind: 'chronoSentinel', x: 1060, y: 410, minX: 970, maxX: 1170, hp: 8 },
    { kind: 'chronoSentinel', x: 1560, y: 560, minX: 1380, maxX: 1770, hp: 8 },
    { kind: 'voidstalker', x: 2020, y: 450, minX: 1920, maxX: 2110, hp: 8 }
  ],
  miniBoss: {
    name: 'Archon Chronos',
    x: 2660, y: 560, minX: 2410, maxX: 2870, maxHp: 50, color: '#ffe07d', spread: 5
  },
  portal: { x: 2960, y: 545, nextLevel: 'level11', label: 'Enter Heart of the Primordial Rift (Level 11)' }
};

LEVELS.level11 = {
  id: 'level11',
  chapter: 3,
  name: 'Level 11: Heart of the Primordial Rift',
  zone: 'primordial',
  desc: 'Chapter 3 Grand Finale! Claim the Primordial Dragon Egg and defeat Aethelgard, The Rift Eternal!',
  width: 3150,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'primordial' },
    { x: 590, y: 495, w: 210, h: 24, style: 'primordial', phase: true, phaseOffset: 0.0 },
    { x: 900, y: 390, w: 230, h: 26, style: 'primordial' },
    { x: 1240, y: 580, w: 560, h: 220, style: 'primordial' },
    { x: 1380, y: 295, w: 260, h: 24, style: 'primordial' },
    { x: 1910, y: 465, w: 220, h: 24, style: 'primordial', phase: true, phaseOffset: 1.5 },
    { x: 2230, y: 610, w: 920, h: 190, style: 'primordial' }
  ],
  jellyPads: [
    { x: 455, y: 588, boost: -730 },
    { x: 1315, y: 558, boost: -770 }
  ],
  geysers: [
    { x: 1015, y: 390, h: 145, offset: 0.6 },
    { x: 1640, y: 580, h: 165, offset: 1.8 }
  ],
  chronoFields: [
    { x: 2430, y: 430, w: 380, h: 190 }
  ],
  warpPads: [
    { id: 'w11_a', x: 1585, y: 295, toX: 1740, toY: 580, label: 'Warp to Rift Bridge' }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 1730, h: 90, lava: true }
  ],
  checkpoints: [
    { id: 'l11_cp1', x: 1275, y: 580 },
    { id: 'l11_cp2', x: 2305, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Final Confrontation! Grab the Primordial Egg above the Jelly-Pad and use Time Freeze or Genesis Beam!' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1495, y: 295, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'abyssPearl', x: 330, y: 586 },
    { kind: 'mana', x: 695, y: 455 }, { kind: 'diamond', x: 1015, y: 345 },
    { kind: 'egg', dragonType: 'primordial', x: 1525, y: 272 },
    { kind: 'ingredient', item: 'chronoSand', x: 1435, y: 270 },
    { kind: 'ingredient', item: 'dragonScale', x: 1480, y: 270 },
    { kind: 'mana', x: 2020, y: 425 }, { kind: 'diamond', x: 2365, y: 565 }
  ],
  enemies: [
    { kind: 'abyssLeech', x: 990, y: 310, minX: 880, maxX: 1140, hp: 8 },
    { kind: 'chronoSentinel', x: 1520, y: 560, minX: 1360, maxX: 1760, hp: 9 },
    { kind: 'voidstalker', x: 2020, y: 445, minX: 1920, maxX: 2110, hp: 9 }
  ],
  miniBoss: {
    name: 'Aethelgard, The Rift Eternal',
    x: 2720, y: 558, minX: 2420, maxX: 2960, maxHp: 62, color: '#a8f9ff', spread: 5, isFinalBoss: true, isChapter3Boss: true
  },
  portal: { x: 3060, y: 545, nextLevel: 'victory', label: 'Restore the Primordial Starlight (Chapter 3 Finale)' }
};

// Append Chapter 3 realms to LEVEL_ORDER
['level9', 'level10', 'level11'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 8 -> Level 9
if (LEVELS.level8 && LEVELS.level8.portal) {
  LEVELS.level8.portal.nextLevel = 'level9';
  LEVELS.level8.portal.label = 'Dive into Chapter 3: Sunken Starlight Trench (Level 9)';
}