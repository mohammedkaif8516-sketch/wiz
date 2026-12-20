'use strict';

// =========================================================================
// CHAPTER 2 DATA: INGREDIENTS, POTIONS, OFFENSIVE DRAGONS & LEVELS 6–8
// =========================================================================

// 1. New Chapter 2 Ingredients
Object.assign(INGREDIENTS, {
  emberCore:  { id: 'emberCore',  name: 'Ember Core',  color: '#ff6b35', cost: 8,  desc: 'Pulsing volcanic heart from Ember Caldera.' },
  starShard:  { id: 'starShard',  name: 'Star Shard',  color: '#9d7bff', cost: 9,  desc: 'Crystallized rift glass from the Astral Mirror.' },
  venomGland: { id: 'venomGland', name: 'Venom Gland', color: '#6ee05a', cost: 8,  desc: 'Potent luminescent toxin from deep caldera roots.' }
});

// 2. New Chapter 2 Potions
POTION_RECIPES.push(
  {
    id: 'magmaBrew', name: 'Magma Brew', color: '#ff6b35',
    ingredients: ['emberCore', 'fireBlossom'],
    desc: 'Hatches Magma Dragon Eggs, or sip for +2 spell damage (30s).'
  },
  {
    id: 'astralDraught', name: 'Astral Draught', color: '#9d7bff',
    ingredients: ['starShard', 'moonDew'],
    desc: 'Hatches Astral Dragon Eggs, or sip for Full Mana + Speed (25s).'
  },
  {
    id: 'venomVial', name: 'Venom Vial', color: '#6ee05a',
    ingredients: ['venomGland', 'glowmoss'],
    desc: 'Hatches Venom Dragon Eggs, or sip for +3 Hearts & Frost Shield.'
  },
  {
    id: 'eclipseElixir', name: 'Eclipse Elixir', color: '#ffd54a',
    ingredients: ['dragonScale', 'emberCore', 'starShard'],
    desc: 'Legendary! Hatches Eclipse Dragon Eggs, or Full Restore + 12s Aura.'
  }
);

// 3. New Chapter 2 Offensive Dragons (Auto-Attack + Active [X] Dragon Strike)
Object.assign(DRAGON_TYPES, {
  magma: {
    id: 'magma', name: 'Pyrofang', title: 'Magma Dragon', role: 'offensive',
    color: '#e85d2a', belly: '#ffc285', horn: 'curved', pattern: 'spots',
    hatchPotion: 'magmaBrew', eggGold: 22, eggDiamonds: 1,
    fireRate: 2.2, strikeDmg: 5,
    abilityName: 'Molten Barrage [Offensive]',
    abilityDesc: 'Auto-shoots fireballs at foes! Press [X] for Meteor Nova.'
  },
  astral: {
    id: 'astral', name: 'Nebulon', title: 'Astral Dragon', role: 'offensive',
    color: '#8c6bff', belly: '#dcd4ff', horn: 'crystal', pattern: 'facets',
    hatchPotion: 'astralDraught', eggGold: 24, eggDiamonds: 1,
    fireRate: 1.45, strikeDmg: 4,
    abilityName: 'Star Lance [Offensive]',
    abilityDesc: 'Rapid homing bolts + slows enemy shots. [X] fires Star Barrage.'
  },
  venom: {
    id: 'venom', name: 'Blightscale', title: 'Venom Dragon', role: 'offensive',
    color: '#52c44d', belly: '#c6f7b0', horn: 'antler', pattern: 'zigzags',
    hatchPotion: 'venomVial', eggGold: 22, eggDiamonds: 1,
    fireRate: 2.35, strikeDmg: 4,
    abilityName: 'Acid Fang [Offensive]',
    abilityDesc: 'Spits poison orbs (DoT damage). [X] unleashes Venom Burst.'
  },
  eclipse: {
    id: 'eclipse', name: 'Solstice', title: 'Eclipse Dragon', role: 'offensive',
    color: '#f2b830', belly: '#fff5cc', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'eclipseElixir', eggGold: 0, eggDiamonds: 4,
    fireRate: 1.75, strikeDmg: 7,
    abilityName: 'Solar Eclipse [Offensive]',
    abilityDesc: 'Twin bolts that restore Mana on hit! [X] fires Eclipse Beam.'
  }
});

// 4. Chapter 2 Realms (Levels 6–8)
LEVELS.level6 = {
  id: 'level6',
  chapter: 2,
  name: 'Level 6: Ember Caldera',
  zone: 'caldera',
  desc: 'Chapter 2 begins! Volcanic vents, hopping Cinderlings, and the Magma Dragon Egg.',
  width: 3000,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 620, h: 190, style: 'caldera' },
    { x: 340, y: 485, w: 190, h: 26, style: 'caldera' },
    { x: 710, y: 545, w: 240, h: 26, style: 'caldera' },
    { x: 1030, y: 460, w: 230, h: 26, style: 'caldera' },
    { x: 1350, y: 610, w: 580, h: 190, style: 'caldera' },
    { x: 1520, y: 390, w: 230, h: 26, style: 'caldera' },
    { x: 2020, y: 515, w: 230, h: 26, style: 'caldera' },
    { x: 2340, y: 610, w: 660, h: 190, style: 'caldera' }
  ],
  geysers: [
    { x: 470, y: 610, h: 155, offset: 0.0 },
    { x: 1140, y: 460, h: 145, offset: 1.4 },
    { x: 1740, y: 610, h: 165, offset: 2.3 },
    { x: 2130, y: 515, h: 145, offset: 0.7 }
  ],
  climbables: [
    { x: 1545, y: 390, w: 32, h: 220, kind: 'vine' }
  ],
  waterZones: [
    { x: 620, y: 642, w: 730, h: 158, lava: true },
    { x: 1930, y: 642, w: 410, h: 158, lava: true }
  ],
  checkpoints: [
    { id: 'l6_cp1', x: 1400, y: 610 },
    { id: 'l6_cp2', x: 2390, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 2! Watch for erupting Thermal Geysers — Frost Shield [3] turns eruptions into a super-jump!' },
    { kind: 'lantern', x: 560, y: 610 },
    { kind: 'rune', x: 1640, y: 390, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'emberCore', x: 290, y: 586 },
    { kind: 'gold', x: 395, y: 445 }, { kind: 'gold', x: 445, y: 445 },
    { kind: 'egg', dragonType: 'magma', x: 490, y: 462 },
    { kind: 'mana', x: 820, y: 505 }, { kind: 'ingredient', item: 'emberCore', x: 880, y: 522 },
    { kind: 'diamond', x: 1145, y: 410 },
    { kind: 'ingredient', item: 'venomGland', x: 1600, y: 366 },
    { kind: 'egg', dragonType: 'venom', x: 1690, y: 368 },
    { kind: 'mana', x: 2090, y: 475 }, { kind: 'diamond', x: 2180, y: 468 }
  ],
  enemies: [
    { kind: 'cinderling', x: 520, y: 590, minX: 340, maxX: 600, hp: 5 },
    { kind: 'cinderling', x: 840, y: 525, minX: 720, maxX: 930, hp: 5 },
    { kind: 'wisp', x: 1580, y: 470, minX: 1380, maxX: 1850, hp: 5 },
    { kind: 'cinderling', x: 2090, y: 495, minX: 2030, maxX: 2230, hp: 6 }
  ],
  miniBoss: {
    name: 'Pyroclast Colossus',
    x: 2660, y: 572, minX: 2450, maxX: 2820, maxHp: 28, color: '#ff6b35', spread: 3
  },
  portal: { x: 2910, y: 545, nextLevel: 'level7', label: 'Step into Astral Mirror Rift (Level 7)' }
};

LEVELS.level7 = {
  id: 'level7',
  chapter: 2,
  name: 'Level 7: Astral Mirror Rift',
  zone: 'astral',
  desc: 'Shifting Phase Platforms, blinking Voidstalkers, and the Astral Dragon Egg.',
  width: 2950,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'astral' },
    { x: 580, y: 530, w: 190, h: 24, style: 'astral', phase: true, phaseOffset: 0.0 },
    { x: 850, y: 445, w: 200, h: 24, style: 'astral', phase: true, phaseOffset: 2.2 },
    { x: 1130, y: 540, w: 460, h: 28, style: 'astral' },
    { x: 1260, y: 345, w: 210, h: 24, style: 'astral', phase: true, phaseOffset: 1.0 },
    { x: 1680, y: 470, w: 195, h: 24, style: 'astral', phase: true, phaseOffset: 0.4 },
    { x: 1960, y: 390, w: 200, h: 24, style: 'astral', phase: true, phaseOffset: 2.6 },
    { x: 2250, y: 610, w: 700, h: 190, style: 'astral' }
  ],
  windZones: [
    { x: 1155, y: 260, w: 90, h: 280 }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 1750, h: 90 }
  ],
  checkpoints: [
    { id: 'l7_cp1', x: 1200, y: 540 },
    { id: 'l7_cp2', x: 2310, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 220, y: 610, hint: 'Phase Platforms flicker before vanishing! Time your jumps or glide with a Featherfall Potion.' },
    { kind: 'lantern', x: 430, y: 610 },
    { kind: 'rune', x: 1365, y: 345, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'starShard', x: 350, y: 586 },
    { kind: 'gold', x: 675, y: 490 }, { kind: 'mana', x: 950, y: 405 },
    { kind: 'egg', dragonType: 'astral', x: 1410, y: 322 },
    { kind: 'ingredient', item: 'starShard', x: 1320, y: 320 },
    { kind: 'diamond', x: 1775, y: 425 }, { kind: 'diamond', x: 2060, y: 345 },
    { kind: 'ingredient', item: 'dragonScale', x: 2010, y: 365 }
  ],
  enemies: [
    { kind: 'voidstalker', x: 1380, y: 520, minX: 1160, maxX: 1550, hp: 6 },
    { kind: 'wisp', x: 1770, y: 365, minX: 1620, maxX: 1950, hp: 5 },
    { kind: 'voidstalker', x: 2060, y: 370, minX: 1970, maxX: 2150, hp: 6 }
  ],
  miniBoss: {
    name: 'Aether Weaver',
    x: 2620, y: 550, minX: 2400, maxX: 2790, maxHp: 32, color: '#9d7bff', spread: 4
  },
  portal: { x: 2865, y: 545, nextLevel: 'level8', label: 'Ascend to The Obsidian Crown (Level 8)' }
};

LEVELS.level8 = {
  id: 'level8',
  chapter: 2,
  name: 'Level 8: The Obsidian Crown',
  zone: 'obsidian',
  desc: 'Chapter 2 Finale! Master Geysers & Phase Platforms, claim the Eclipse Egg, and defeat Vaelor!',
  width: 3050,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'obsidian' },
    { x: 590, y: 525, w: 200, h: 24, style: 'obsidian', phase: true, phaseOffset: 0.0 },
    { x: 880, y: 440, w: 220, h: 26, style: 'obsidian' },
    { x: 1200, y: 580, w: 520, h: 220, style: 'obsidian' },
    { x: 1360, y: 330, w: 230, h: 24, style: 'obsidian' },
    { x: 1810, y: 475, w: 200, h: 24, style: 'obsidian', phase: true, phaseOffset: 1.6 },
    { x: 2110, y: 610, w: 940, h: 190, style: 'obsidian' }
  ],
  geysers: [
    { x: 990, y: 440, h: 145, offset: 0.5 },
    { x: 1580, y: 580, h: 165, offset: 1.9 }
  ],
  windZones: [
    { x: 1230, y: 270, w: 95, h: 310 }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 1610, h: 90, lava: true }
  ],
  checkpoints: [
    { id: 'l8_cp1', x: 1320, y: 580 },
    { id: 'l8_cp2', x: 2210, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 220, y: 610, hint: 'Final Summit of Chapter 2! Bring an Offensive Dragon and press [X] for Dragon Strike against Vaelor!' },
    { kind: 'lantern', x: 430, y: 610 },
    { kind: 'rune', x: 1475, y: 330, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'emberCore', x: 350, y: 586 },
    { kind: 'mana', x: 690, y: 485 }, { kind: 'diamond', x: 990, y: 390 },
    { kind: 'egg', dragonType: 'eclipse', x: 1510, y: 306 },
    { kind: 'ingredient', item: 'starShard', x: 1410, y: 306 },
    { kind: 'ingredient', item: 'dragonScale', x: 1460, y: 306 },
    { kind: 'mana', x: 1910, y: 435 }, { kind: 'diamond', x: 2290, y: 565 }
  ],
  enemies: [
    { kind: 'cinderling', x: 960, y: 420, minX: 890, maxX: 1080, hp: 6 },
    { kind: 'voidstalker', x: 1500, y: 560, minX: 1260, maxX: 1680, hp: 7 },
    { kind: 'voidstalker', x: 1910, y: 455, minX: 1820, maxX: 2000, hp: 7 }
  ],
  miniBoss: {
    name: 'Vaelor, The Ashen Sovereign',
    x: 2660, y: 562, minX: 2380, maxX: 2880, maxHp: 40, color: '#ff6b35', spread: 4, isFinalBoss: true, isChapter2Boss: true
  },
  portal: { x: 2955, y: 545, nextLevel: 'victory', label: 'Seal the Ashen Rift (Chapter 2 Finale)' }
};

// Append Chapter 2 realms to LEVEL_ORDER
['level6', 'level7', 'level8'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Add Level 5 -> Level 6 link while keeping Victory on first clear
LEVELS.level5.portal.nextLevel = 'level6';
LEVELS.level5.portal.label = 'Enter Chapter 2: Ember Caldera (Level 6)';