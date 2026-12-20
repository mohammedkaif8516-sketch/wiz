'use strict';

// =========================================================================
// CHAPTER 9 DATA: INGREDIENTS, POTIONS, TEMPEST DRAGONS & LEVELS 27–29
// =========================================================================

// 1. New Chapter 9 Ingredients
Object.assign(INGREDIENTS, {
  stormglass:   { id: 'stormglass',   name: 'Stormglass',    color: '#40c4ff', cost: 22, desc: 'Lightning-fused crystal from Stormspire Shoals.' },
  thunderRoot:  { id: 'thunderRoot',  name: 'Thunder Root',  color: '#ffd740', cost: 22, desc: 'Crackling amber root from the Maelstrom Reef.' },
  cyclonePearl: { id: 'cyclonePearl', name: 'Cyclone Pearl', color: '#b388ff', cost: 24, desc: 'Swirling wind-core pearl from the Eye of the Hurricane.' }
});

// 2. New Chapter 9 Potions
POTION_RECIPES.push(
  {
    id: 'voltBrew', name: 'Volt Brew', color: '#40c4ff',
    ingredients: ['stormglass', 'stormFeather'],
    desc: 'Hatches Volt Dragon Eggs, or sip for Full Mana & +Spell Power (50s).'
  },
  {
    id: 'cycloneTonic', name: 'Cyclone Tonic', color: '#b388ff',
    ingredients: ['cyclonePearl', 'moonDew'],
    desc: 'Hatches Cyclone Dragon Eggs, or sip for 45s Speed, Glide & Storm Jump.'
  },
  {
    id: 'tempestDraft', name: 'Tempest Draft', color: '#ffd740',
    ingredients: ['thunderRoot', 'glowmoss'],
    desc: 'Hatches Typhoon Dragon Eggs, or sip for +5 Hearts & Frost Shield.'
  },
  {
    id: 'sovereignElixir', name: 'Sovereign Elixir', color: '#e1f5fe',
    ingredients: ['dragonScale', 'stormglass', 'cyclonePearl'],
    desc: 'Legendary! Hatches Tempest Sovereign Eggs, or Full Restore + 24s Aura + Strike.'
  }
);

// 3. New Chapter 9 Storm-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  volt: {
    id: 'volt', name: 'Voltaic', title: 'Volt Dragon', role: 'offensive',
    color: '#29b6f6', belly: '#e1f5fe', horn: 'bolt', pattern: 'zigzags',
    hatchPotion: 'voltBrew', eggGold: 64, eggDiamonds: 5,
    fireRate: 1.65, strikeDmg: 17,
    abilityName: 'Thunderclap [Tempest]',
    abilityDesc: 'Stuns foes on hit! [X] 5 piercing lightning bolts & 3s Stun.'
  },
  cyclone: {
    id: 'cyclone', name: 'Galeon', title: 'Cyclone Dragon', role: 'offensive',
    color: '#b388ff', belly: '#ede7f6', horn: 'crescent', pattern: 'swirls',
    hatchPotion: 'cycloneTonic', eggGold: 64, eggDiamonds: 5,
    fireRate: 1.3, strikeDmg: 15,
    abilityName: 'Hurricane Spiral [Tempest]',
    abilityDesc: 'Rapid wind-blades! [X] 8 homing blades + 12s Speed & Glide.'
  },
  typhoon: {
    id: 'typhoon', name: 'Maelstrom', title: 'Typhoon Dragon', role: 'offensive',
    color: '#00e5ff', belly: '#e0f7fa', horn: 'curved', pattern: 'moons',
    hatchPotion: 'tempestDraft', eggGold: 66, eggDiamonds: 5,
    fireRate: 1.5, strikeDmg: 17,
    abilityName: 'Tidal Tempest [Tempest]',
    abilityDesc: 'Piercing storm waves! [X] 6 piercing waves + +3 Hearts & +40 Mana.'
  },
  sovereign: {
    id: 'sovereign', name: 'Raiju', title: 'Tempest Sovereign', role: 'offensive',
    color: '#ffd740', belly: '#ffffff', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'sovereignElixir', eggGold: 0, eggDiamonds: 16,
    fireRate: 1.1, strikeDmg: 28,
    abilityName: 'Skyfall Cataclysm [Legendary]',
    abilityDesc: 'Stun + slow + mana lances! [X] 12-ray burst, +5 Hearts, Shield & 5s Stun.'
  }
});

// 4. Chapter 9 Realms (Levels 27–29)
LEVELS.level27 = {
  id: 'level27',
  chapter: 9,
  name: 'Level 27: Stormspire Shoals',
  zone: 'shoals',
  desc: 'Chapter 9 begins! Ride crackling Lightning Conduits, evade Volt Sprites, and claim the Volt Egg.',
  width: 3350,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'shoals' },
    { x: 380, y: 360, w: 230, h: 24, style: 'shoals' },
    { x: 760, y: 485, w: 250, h: 26, style: 'shoals' },
    { x: 1180, y: 385, w: 250, h: 26, style: 'shoals' },
    { x: 1550, y: 610, w: 560, h: 190, style: 'shoals' },
    { x: 1690, y: 295, w: 260, h: 24, style: 'shoals' },
    { x: 2260, y: 475, w: 240, h: 26, style: 'shoals' },
    { x: 2600, y: 610, w: 750, h: 190, style: 'shoals' }
  ],
  conduits: [
    { x: 485, y: 550, vx: 420, vy: -640 },
    { x: 1055, y: 455, vx: 480, vy: -520 },
    { x: 1620, y: 550, vx: 260, vy: -700 },
    { x: 2150, y: 495, vx: 480, vy: -520 }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 685, w: 1010, h: 115 },
    { x: 2110, y: 685, w: 490, h: 115 }
  ],
  checkpoints: [
    { id: 'l27_cp1', x: 1585, y: 610 },
    { id: 'l27_cp2', x: 2665, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 9! Jump into crackling Lightning Conduits to arc skyward & gain +25 Mana!' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1815, y: 295, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'stormglass', x: 310, y: 586 },
    { kind: 'gold', x: 435, y: 320 }, { kind: 'egg', dragonType: 'volt', x: 525, y: 338 },
    { kind: 'mana', x: 885, y: 445 }, { kind: 'ingredient', item: 'stormglass', x: 945, y: 460 },
    { kind: 'diamond', x: 1305, y: 340 },
    { kind: 'ingredient', item: 'thunderRoot', x: 1765, y: 271 },
    { kind: 'egg', dragonType: 'typhoon', x: 1875, y: 273 },
    { kind: 'mana', x: 2360, y: 435 }, { kind: 'diamond', x: 2440, y: 430 }
  ],
  enemies: [
    { kind: 'voltSprite', x: 875, y: 405, minX: 760, maxX: 1010, hp: 30 },
    { kind: 'voltSprite', x: 1305, y: 305, minX: 1180, maxX: 1430, hp: 30 },
    { kind: 'tempestGuard', x: 1855, y: 590, minX: 1660, maxX: 2070, hp: 35 },
    { kind: 'voltSprite', x: 2375, y: 395, minX: 2250, maxX: 2500, hp: 31 }
  ],
  miniBoss: {
    name: 'Raijin, The Thunder Herald',
    x: 2970, y: 556, minX: 2700, maxX: 3210, maxHp: 360, color: '#40c4ff', spread: 9
  },
  portal: { x: 3275, y: 545, nextLevel: 'level28', label: 'Enter The Maelstrom Reef (Level 28)' }
};

LEVELS.level28 = {
  id: 'level28',
  chapter: 9,
  name: 'Level 28: The Maelstrom Reef',
  zone: 'maelstrom',
  desc: 'Lightning Conduits, Phase Platforms, Aurora Streams, Tempest Guards, and the Cyclone Egg.',
  width: 3400,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'maelstrom' },
    { x: 760, y: 495, w: 230, h: 24, style: 'maelstrom', phase: true, phaseOffset: 0.0 },
    { x: 1140, y: 390, w: 250, h: 26, style: 'maelstrom' },
    { x: 1510, y: 580, w: 560, h: 220, style: 'maelstrom' },
    { x: 1640, y: 275, w: 280, h: 24, style: 'maelstrom' },
    { x: 2220, y: 460, w: 230, h: 24, style: 'maelstrom', phase: true, phaseOffset: 1.6 },
    { x: 2550, y: 610, w: 850, h: 190, style: 'maelstrom' }
  ],
  conduits: [
    { x: 495, y: 550, vx: 500, vy: -520 },
    { x: 1575, y: 520, vx: 260, vy: -700 }
  ],
  auroraStreams: [
    { x: 2050, y: 455, w: 175, h: 95, vx: 430, vy: -120 }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 2010, h: 90 }
  ],
  checkpoints: [
    { id: 'l28_cp1', x: 1535, y: 580 },
    { id: 'l28_cp2', x: 2615, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Tempest Guards carry storm-forged shields! Stun them with Voltaic or pierce them with Maelstrom.' },
    { kind: 'lantern', x: 410, y: 610 },
    { kind: 'rune', x: 1775, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'cyclonePearl', x: 330, y: 586 },
    { kind: 'gold', x: 875, y: 455 }, { kind: 'mana', x: 1265, y: 350 },
    { kind: 'egg', dragonType: 'cyclone', x: 1815, y: 252 },
    { kind: 'ingredient', item: 'cyclonePearl', x: 1720, y: 250 },
    { kind: 'diamond', x: 2335, y: 415 }, { kind: 'ingredient', item: 'dragonScale', x: 2680, y: 586 }
  ],
  enemies: [
    { kind: 'tempestGuard', x: 1255, y: 370, minX: 1155, maxX: 1375, hp: 36 },
    { kind: 'tempestGuard', x: 1805, y: 560, minX: 1620, maxX: 2010, hp: 38 },
    { kind: 'voltSprite', x: 2335, y: 375, minX: 2210, maxX: 2460, hp: 34 }
  ],
  miniBoss: {
    name: 'Charybdis, The Storm Maw',
    x: 3000, y: 550, minX: 2690, maxX: 3240, maxHp: 390, color: '#b388ff', spread: 9
  },
  portal: { x: 3325, y: 545, nextLevel: 'level29', label: 'Enter Eye of the Hurricane (Level 29)' }
};

LEVELS.level29 = {
  id: 'level29',
  chapter: 9,
  name: 'Level 29: Eye of the Hurricane',
  zone: 'hurricane',
  desc: 'Chapter 9 Grand Finale! Claim the Legendary Tempest Sovereign Egg and defeat Zephyros!',
  width: 3450,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'hurricane' },
    { x: 730, y: 485, w: 230, h: 24, style: 'hurricane', phase: true, phaseOffset: 0.0 },
    { x: 1110, y: 375, w: 250, h: 26, style: 'hurricane' },
    { x: 1480, y: 580, w: 560, h: 220, style: 'hurricane' },
    { x: 1620, y: 265, w: 290, h: 24, style: 'hurricane' },
    { x: 2190, y: 460, w: 230, h: 24, style: 'hurricane', phase: true, phaseOffset: 1.5 },
    { x: 2520, y: 610, w: 930, h: 190, style: 'hurricane' }
  ],
  conduits: [
    { x: 460, y: 550, vx: 520, vy: -520 },
    { x: 1545, y: 520, vx: 260, vy: -720 }
  ],
  slingshots: [
    { x: 1015, y: 410, vx: 520, vy: -490 }
  ],
  duneSpirals: [
    { x: 2010, y: 565, boost: -740 }
  ],
  chronoFields: [
    { x: 2700, y: 415, w: 430, h: 205 }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 2020, h: 90 }
  ],
  checkpoints: [
    { id: 'l29_cp1', x: 1515, y: 580 },
    { id: 'l29_cp2', x: 2595, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Eye of the Hurricane! Claim the Tempest Sovereign Egg above the Conduit and unleash Skyfall Cataclysm!' },
    { kind: 'lantern', x: 375, y: 610 },
    { kind: 'rune', x: 1755, y: 265, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'cyclonePearl', x: 325, y: 586 },
    { kind: 'mana', x: 845, y: 445 }, { kind: 'diamond', x: 1235, y: 330 },
    { kind: 'egg', dragonType: 'sovereign', x: 1805, y: 242 },
    { kind: 'ingredient', item: 'thunderRoot', x: 1695, y: 240 },
    { kind: 'ingredient', item: 'dragonScale', x: 1750, y: 240 },
    { kind: 'mana', x: 2305, y: 420 }, { kind: 'diamond', x: 2660, y: 565 }
  ],
  enemies: [
    { kind: 'voltSprite', x: 1225, y: 295, minX: 1100, maxX: 1370, hp: 36 },
    { kind: 'tempestGuard', x: 1775, y: 560, minX: 1580, maxX: 1990, hp: 40 },
    { kind: 'voltSprite', x: 2305, y: 375, minX: 2180, maxX: 2430, hp: 36 }
  ],
  miniBoss: {
    name: 'Zephyros, The Tempest Sovereign',
    x: 3040, y: 552, minX: 2700, maxX: 3290, maxHp: 440, color: '#ffd740', spread: 10, isFinalBoss: true, isChapter9Boss: true
  },
  portal: { x: 3370, y: 545, nextLevel: 'victory', label: 'Calm the Tempest Archipelago (Chapter 9 Finale)' }
};

// Append Chapter 9 realms to LEVEL_ORDER
['level27', 'level28', 'level29'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 26 -> Level 27
if (LEVELS.level26 && LEVELS.level26.portal) {
  LEVELS.level26.portal.nextLevel = 'level27';
  LEVELS.level26.portal.label = 'Enter Chapter 9: Stormspire Shoals (Level 27)';
}