'use strict';

// =========================================================================
// CHAPTER 16 DATA: THE STARLIGHT REVERIE (10 DREAMY EPILOGUE LEVELS: 58-67)
// Ingredients, Feel-Good Potions, Graceful Dragons & Levels 58-67
// =========================================================================

// 1. Chapter 16 Ingredients
Object.assign(INGREDIENTS, {
  moonblossom:  { id: 'moonblossom',  name: 'Moonblossom Petal', color: '#e2c2ff', cost: 60, desc: 'Soft lavender-silver petal drifted from twilight boughs.' },
  lanternHoney: { id: 'lanternHoney', name: 'Lantern Honey',     color: '#ffd07a', cost: 62, desc: 'Warm amber nectar glowing gently inside paper lanterns.' },
  reverieDew:   { id: 'reverieDew',   name: 'Reverie Dew',       color: '#9bf6ff', cost: 68, desc: 'Pearlescent starlight dew from the Starlight Reverie.' }
});

// 2. Chapter 16 Potions
POTION_RECIPES.push(
  {
    id: 'lullabyTea', name: 'Lullaby Tea', color: '#d7b4ff',
    ingredients: ['moonblossom', 'moonDew'],
    desc: 'Hatches Lullaby Eggs, or sip for Full HP & 60s Gentle Glide.'
  },
  {
    id: 'lanternNectar', name: 'Lantern Nectar', color: '#ffd07a',
    ingredients: ['lanternHoney', 'glowmoss'],
    desc: 'Hatches Lantern Eggs, or sip for 60s Speed, Glow & +25 Gold.'
  },
  {
    id: 'moonbloomElixir', name: 'Moonbloom Elixir', color: '#9bf6ff',
    ingredients: ['reverieDew', 'moonblossom'],
    desc: 'Hatches Moonbloom Eggs, or sip for Full Mana, Frost Shield & 20s Calm.'
  },
  {
    id: 'reverieAmbrosia', name: 'Reverie Ambrosia', color: '#fff3d6',
    ingredients: ['dragonScale', 'lanternHoney', 'reverieDew'],
    desc: 'Legendary! Hatches Reverie Eggs, or Full Restore + 40s Festival Aura + Overdrive.'
  }
);

// 3. Chapter 16 Graceful Dragons
Object.assign(DRAGON_TYPES, {
  lullaby: {
    id: 'lullaby', name: 'Seren', title: 'Lullaby Dragon', role: 'offensive',
    color: '#c9a0ff', belly: '#f4ebff', horn: 'crescent', pattern: 'moons',
    hatchPotion: 'lullabyTea', eggGold: 220, eggDiamonds: 8,
    fireRate: 1.35, strikeDmg: 48,
    abilityName: 'Twilight Chime [Reverie]',
    abilityDesc: 'Calming starlight notes! [X] 10 chimes, calms foes & heals +2 Hearts.'
  },
  lantern: {
    id: 'lantern', name: 'Fable', title: 'Lantern Dragon', role: 'offensive',
    color: '#ffbe6b', belly: '#fff4db', horn: 'curved', pattern: 'spots',
    hatchPotion: 'lanternNectar', eggGold: 240, eggDiamonds: 8,
    fireRate: 1.25, strikeDmg: 50,
    abilityName: 'Lantern Parade [Reverie]',
    abilityDesc: 'Warm paper-lantern orbs! [X] 12 piercing lanterns + +45 Gold.'
  },
  moonbloom: {
    id: 'moonbloom', name: 'Petalyn', title: 'Moonbloom Dragon', role: 'offensive',
    color: '#ffa6d5', belly: '#fff0f8', horn: 'crystal', pattern: 'swirls',
    hatchPotion: 'moonbloomElixir', eggGold: 260, eggDiamonds: 9,
    fireRate: 1.1, strikeDmg: 52,
    abilityName: 'Blossom Drift [Reverie]',
    abilityDesc: 'Homing sakura-silver petals! [X] 14 homing petals + Shield & +80 Mana.'
  },
  reverie: {
    id: 'reverie', name: 'Elysia', title: 'Reverie Dragon', role: 'offensive',
    color: '#b8f7ff', belly: '#fff8e1', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'reverieAmbrosia', eggGold: 0, eggDiamonds: 28,
    fireRate: 0.85, strikeDmg: 85,
    abilityName: 'Symphony of Light [Legendary]',
    abilityDesc: 'Radiant petal symphony! [X] 20-ray burst, Full Restore, Shield & 8s Calm.'
  }
});

// 4. Chapter 16 Realms (10 Dreamy Epilogue Levels: 58-67)
LEVELS.level58 = {
  id: 'level58',
  chapter: 16,
  name: 'Level 58: Twilight Lantern Promenade',
  zone: 'reverie',
  desc: 'Chapter 16 begins! Drift on warm Sky-Lanterns above still plum waters and claim the Lullaby Egg.',
  width: 3450,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 600, h: 190, style: 'vine' },
    { x: 380, y: 355, w: 230, h: 24, style: 'vine' },
    { x: 760, y: 505, w: 280, h: 26, style: 'vine' },
    { x: 1170, y: 425, w: 280, h: 26, style: 'vine' },
    { x: 1580, y: 610, w: 620, h: 190, style: 'vine' },
    { x: 1730, y: 330, w: 270, h: 24, style: 'vine' },
    { x: 2330, y: 495, w: 260, h: 26, style: 'vine' },
    { x: 2690, y: 610, w: 760, h: 190, style: 'vine' }
  ],
  skyLanterns: [
    { id: 'sl58_1', x: 485, y: 535, vx: 380, vy: -640 },
    { id: 'sl58_2', x: 1090, y: 475, vx: 420, vy: -500 },
    { id: 'sl58_3', x: 1660, y: 535, vx: 230, vy: -680 },
    { id: 'sl58_4', x: 2245, y: 505, vx: 420, vy: -490 }
  ],
  climbables: [],
  waterZones: [
    { x: 600, y: 690, w: 980, h: 110 },
    { x: 2200, y: 690, w: 490, h: 110 }
  ],
  checkpoints: [
    { id: 'l58_cp1', x: 1620, y: 610 },
    { id: 'l58_cp2', x: 2740, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Welcome to Chapter 16: The Starlight Reverie! Ride warm Sky-Lanterns for gentle flight, +1 Heart & +20 Mana.' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1860, y: 330, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'moonblossom', x: 310, y: 586 },
    { kind: 'gold', x: 435, y: 315 }, { kind: 'egg', dragonType: 'lullaby', x: 525, y: 332 },
    { kind: 'mana', x: 900, y: 465 }, { kind: 'ingredient', item: 'lanternHoney', x: 960, y: 480 },
    { kind: 'diamond', x: 1310, y: 380 },
    { kind: 'gold', x: 1810, y: 290 }, { kind: 'diamond', x: 1920, y: 285 },
    { kind: 'mana', x: 2450, y: 455 }
  ],
  enemies: [
    { kind: 'slumberMoth', x: 910, y: 425, minX: 770, maxX: 1030, hp: 42 },
    { kind: 'dewSprite', x: 1940, y: 530, minX: 1690, maxX: 2130, hp: 44 }
  ],
  miniBoss: {
    name: 'Lantern-Keeper Haku',
    x: 3090, y: 552, minX: 2820, maxX: 3320, maxHp: 140, color: '#ffd07a', spread: 3
  },
  portal: { x: 3385, y: 545, nextLevel: 'level59', label: 'Drift to Mirror-Lake Pavilion (Level 59)' }
};

LEVELS.level59 = {
  id: 'level59',
  chapter: 16,
  name: 'Level 59: Mirror-Lake Pavilion',
  zone: 'mirrorlake',
  desc: 'Bloom emerald lotus pads across a moonlit reflecting lake and claim the Lantern Dragon Egg.',
  width: 3450,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 580, h: 190, style: 'vine' },
    { x: 730, y: 555, w: 260, h: 26, style: 'vine' },
    { x: 1120, y: 495, w: 270, h: 26, style: 'vine' },
    { x: 1520, y: 600, w: 620, h: 200, style: 'vine' },
    { x: 1680, y: 345, w: 280, h: 24, style: 'vine' },
    { x: 2290, y: 515, w: 270, h: 26, style: 'vine' },
    { x: 2680, y: 610, w: 770, h: 190, style: 'vine' }
  ],
  skyLanterns: [
    { id: 'sl59_1', x: 540, y: 540, vx: 360, vy: -520 },
    { id: 'sl59_2', x: 1615, y: 525, vx: 220, vy: -680 },
    { id: 'sl59_3', x: 2195, y: 525, vx: 380, vy: -490 }
  ],
  climbables: [],
  waterZones: [
    { x: 580, y: 660, w: 940, h: 140 },
    { x: 2140, y: 660, w: 540, h: 140 }
  ],
  checkpoints: [
    { id: 'l59_cp1', x: 1560, y: 600 },
    { id: 'l59_cp2', x: 2735, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Step by dormant Lotus Buds to bloom wide lily bridges and skim swiftly across the lake!' },
    { kind: 'lantern', x: 430, y: 610 },
    { kind: 'rune', x: 1815, y: 345, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'lanternHoney', x: 340, y: 586 },
    { kind: 'gold', x: 855, y: 515 }, { kind: 'mana', x: 1255, y: 455 },
    { kind: 'egg', dragonType: 'lantern', x: 1860, y: 322 },
    { kind: 'ingredient', item: 'reverieDew', x: 1755, y: 320 },
    { kind: 'diamond', x: 2425, y: 470 }, { kind: 'gold', x: 2810, y: 586 }
  ],
  enemies: [
    { kind: 'dewSprite', x: 1255, y: 425, minX: 1120, maxX: 1390, hp: 46 },
    { kind: 'slumberMoth', x: 2425, y: 440, minX: 2290, maxX: 2560, hp: 46 }
  ],
  miniBoss: {
    name: 'Koi-Spirit Mizuki',
    x: 3090, y: 552, minX: 2810, maxX: 3320, maxHp: 150, color: '#9bf6ff', spread: 3
  },
  portal: { x: 3385, y: 545, nextLevel: 'level60', label: 'Ascend to Lavender Cloud-Tea Terrace (Level 60)' }
};

LEVELS.level60 = {
  id: 'level60',
  chapter: 16,
  name: 'Level 60: Lavender Cloud-Tea Terrace',
  zone: 'cloudtea',
  desc: 'Cozy floating cloud terraces, fragrant tea-kettle updrafts, and zero lethal pits—clouds catch every fall!',
  width: 3450,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 560, h: 190, style: 'vine' },
    { x: 710, y: 505, w: 260, h: 26, style: 'vine' },
    { x: 1110, y: 405, w: 270, h: 26, style: 'vine' },
    { x: 1520, y: 565, w: 620, h: 235, style: 'vine' },
    { x: 1690, y: 315, w: 280, h: 24, style: 'vine' },
    { x: 2300, y: 470, w: 270, h: 26, style: 'vine' },
    { x: 2690, y: 610, w: 760, h: 190, style: 'vine' }
  ],
  skyLanterns: [
    { id: 'sl60_1', x: 520, y: 535, vx: 370, vy: -560 },
    { id: 'sl60_2', x: 1020, y: 455, vx: 380, vy: -520 },
    { id: 'sl60_3', x: 1615, y: 495, vx: 220, vy: -670 }
  ],
  climbables: [],
  waterZones: [],
  checkpoints: [
    { id: 'l60_cp1', x: 1560, y: 565 },
    { id: 'l60_cp2', x: 2740, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Soft lavender clouds cushion every fall here! Steep Tea Kettles [E] for warm steam lifts.' },
    { kind: 'lantern', x: 420, y: 610 },
    { kind: 'rune', x: 1830, y: 315, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'moonblossom', x: 335, y: 586 },
    { kind: 'gold', x: 840, y: 465 }, { kind: 'mana', x: 1245, y: 365 },
    { kind: 'diamond', x: 1830, y: 275 }, { kind: 'ingredient', item: 'lanternHoney', x: 1755, y: 292 },
    { kind: 'gold', x: 2435, y: 430 }, { kind: 'diamond', x: 2815, y: 565 }
  ],
  enemies: [
    { kind: 'cloudWisp', x: 1245, y: 325, minX: 1100, maxX: 1380, hp: 48 },
    { kind: 'cloudWisp', x: 2435, y: 390, minX: 2290, maxX: 2570, hp: 48 }
  ],
  miniBoss: {
    name: 'Master Teapot-Golem Cha',
    x: 3090, y: 552, minX: 2810, maxX: 3320, maxHp: 160, color: '#d7b4ff', spread: 3
  },
  portal: { x: 3385, y: 545, nextLevel: 'level61', label: 'Enter Firefly Wisteria Canopy (Level 61)' }
};

LEVELS.level61 = {
  id: 'level61',
  chapter: 16,
  name: 'Level 61: Firefly Wisteria Canopy',
  zone: 'wisteria',
  desc: 'Hanging violet wisteria boughs, golden firefly jars, a twilight poem riddle, and the Moonbloom Egg.',
  width: 3500,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 560, h: 190, style: 'vine' },
    { x: 720, y: 495, w: 260, h: 26, style: 'vine' },
    { x: 1130, y: 395, w: 270, h: 26, style: 'vine' },
    { x: 1540, y: 585, w: 620, h: 215, style: 'vine' },
    { x: 1700, y: 295, w: 290, h: 24, style: 'vine' },
    { x: 2320, y: 470, w: 270, h: 26, style: 'vine' },
    { x: 2720, y: 610, w: 780, h: 190, style: 'vine' }
  ],
  skyLanterns: [
    { id: 'sl61_1', x: 515, y: 535, vx: 380, vy: -550 },
    { id: 'sl61_2', x: 1630, y: 515, vx: 230, vy: -700 },
    { id: 'sl61_3', x: 2225, y: 500, vx: 390, vy: -500 }
  ],
  climbables: [
    { x: 1175, y: 395, w: 32, h: 185, kind: 'vine' }
  ],
  waterZones: [
    { x: 560, y: 700, w: 2160, h: 100 }
  ],
  checkpoints: [
    { id: 'l61_cp1', x: 1580, y: 585 },
    { id: 'l61_cp2', x: 2770, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Gather 3 drifting Firefly Clusters to awaken Canopy Radiance!' },
    { kind: 'lantern', x: 420, y: 610 },
    { kind: 'rune', x: 1845, y: 295, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'moonblossom', x: 340, y: 586 },
    { kind: 'gold', x: 850, y: 455 }, { kind: 'mana', x: 1265, y: 355 },
    { kind: 'egg', dragonType: 'moonbloom', x: 1895, y: 272 },
    { kind: 'ingredient', item: 'reverieDew', x: 1785, y: 270 },
    { kind: 'diamond', x: 2455, y: 425 }, { kind: 'gold', x: 2850, y: 586 }
  ],
  enemies: [
    { kind: 'slumberMoth', x: 850, y: 415, minX: 720, maxX: 980, hp: 50 },
    { kind: 'dewSprite', x: 1890, y: 505, minX: 1660, maxX: 2100, hp: 52 }
  ],
  miniBoss: {
    name: 'Wisteria Stag-Spirit',
    x: 3130, y: 552, minX: 2850, maxX: 3370, maxHp: 170, color: '#ffa6d5', spread: 3
  },
  portal: { x: 3435, y: 545, nextLevel: 'level62', label: 'Enter Crescent Moon Conservatory (Level 62)' }
};

LEVELS.level62 = {
  id: 'level62',
  chapter: 16,
  name: 'Level 62: Crescent Moon Conservatory',
  zone: 'conservatory',
  desc: 'Starlit glasshouse arches where shooting suspended crystal chimes weaves a glowing Star-Glass bridge.',
  width: 3500,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 560, h: 190, style: 'vine' },
    { x: 730, y: 495, w: 260, h: 24, style: 'vine' },
    { x: 1140, y: 390, w: 270, h: 26, style: 'vine' },
    { x: 1550, y: 585, w: 620, h: 215, style: 'vine' },
    { x: 1710, y: 285, w: 290, h: 24, style: 'vine' },
    { x: 2330, y: 465, w: 270, h: 24, style: 'vine' },
    { x: 2730, y: 610, w: 770, h: 190, style: 'vine' }
  ],
  skyLanterns: [
    { id: 'sl62_1', x: 515, y: 535, vx: 380, vy: -550 },
    { id: 'sl62_2', x: 1640, y: 515, vx: 230, vy: -710 },
    { id: 'sl62_3', x: 2235, y: 495, vx: 390, vy: -500 }
  ],
  climbables: [],
  waterZones: [
    { x: 560, y: 700, w: 2170, h: 100 }
  ],
  checkpoints: [
    { id: 'l62_cp1', x: 1590, y: 585 },
    { id: 'l62_cp2', x: 2780, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Shoot the 3 Hanging Crystal Chimes to play a Moon-Chord and awaken Moon-Chord Echo!' },
    { kind: 'lantern', x: 420, y: 610 },
    { kind: 'rune', x: 1855, y: 285, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'reverieDew', x: 340, y: 586 },
    { kind: 'gold', x: 860, y: 455 }, { kind: 'mana', x: 1275, y: 350 },
    { kind: 'diamond', x: 1855, y: 245 }, { kind: 'ingredient', item: 'moonblossom', x: 1775, y: 262 },
    { kind: 'gold', x: 2465, y: 425 }, { kind: 'diamond', x: 2860, y: 565 }
  ],
  enemies: [
    { kind: 'cloudWisp', x: 1275, y: 315, minX: 1140, maxX: 1410, hp: 52 },
    { kind: 'slumberMoth', x: 2465, y: 385, minX: 2330, maxX: 2600, hp: 52 }
  ],
  miniBoss: {
    name: 'Crescent Owl-Spirit Noctis',
    x: 3140, y: 545, minX: 2860, maxX: 3380, maxHp: 180, color: '#e2c2ff', spread: 3
  },
  portal: { x: 3435, y: 545, nextLevel: 'level63', label: 'Soar to Petal-Wind Viaduct (Level 63)' }
};

LEVELS.level63 = {
  id: 'level63',
  chapter: 16,
  name: 'Level 63: Petal-Wind Viaduct',
  zone: 'viaduct',
  desc: 'Unfurl Wind-Chime Sails along lavender sky-arches and ride warm rose-gold petal tailwinds.',
  width: 3550,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 560, h: 190, style: 'vine' },
    { x: 750, y: 495, w: 260, h: 26, style: 'vine' },
    { x: 1170, y: 390, w: 270, h: 26, style: 'vine' },
    { x: 1580, y: 585, w: 620, h: 215, style: 'vine' },
    { x: 1740, y: 290, w: 290, h: 24, style: 'vine' },
    { x: 2370, y: 465, w: 270, h: 26, style: 'vine' },
    { x: 2770, y: 610, w: 780, h: 190, style: 'vine' }
  ],
  skyLanterns: [
    { id: 'sl63_1', x: 520, y: 535, vx: 420, vy: -540 },
    { id: 'sl63_2', x: 1070, y: 445, vx: 420, vy: -510 },
    { id: 'sl63_3', x: 1670, y: 515, vx: 230, vy: -700 },
    { id: 'sl63_4', x: 2275, y: 495, vx: 420, vy: -500 }
  ],
  climbables: [],
  waterZones: [
    { x: 560, y: 700, w: 2210, h: 100 }
  ],
  checkpoints: [
    { id: 'l63_cp1', x: 1620, y: 585 },
    { id: 'l63_cp2', x: 2820, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Unfurl Wind-Chime Sails [E] or with spells to ride effortless petal tailwinds!' },
    { kind: 'lantern', x: 420, y: 610 },
    { kind: 'rune', x: 1885, y: 290, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'moonblossom', x: 340, y: 586 },
    { kind: 'gold', x: 880, y: 455 }, { kind: 'mana', x: 1305, y: 350 },
    { kind: 'diamond', x: 1885, y: 250 }, { kind: 'ingredient', item: 'lanternHoney', x: 1805, y: 266 },
    { kind: 'gold', x: 2505, y: 425 }, { kind: 'diamond', x: 2900, y: 565 }
  ],
  enemies: [
    { kind: 'slumberMoth', x: 880, y: 415, minX: 750, maxX: 1010, hp: 54 },
    { kind: 'cloudWisp', x: 2505, y: 385, minX: 2370, maxX: 2640, hp: 54 }
  ],
  miniBoss: {
    name: 'Blossom-Dancer Hana',
    x: 3180, y: 552, minX: 2900, maxX: 3420, maxHp: 190, color: '#ff9eb5', spread: 3
  },
  portal: { x: 3485, y: 545, nextLevel: 'level64', label: 'Visit Sunken Bell-Garden (Level 64)' }
};

LEVELS.level64 = {
  id: 'level64',
  chapter: 16,
  name: 'Level 64: Sunken Bell-Garden',
  zone: 'bellgarden',
  desc: 'Ring giant bronze Resonance Temple Bells to turn drifting orbs into Gold coins over tranquil starlit pools.',
  width: 3550,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 580, h: 190, style: 'vine' },
    { x: 750, y: 535, w: 260, h: 26, style: 'vine' },
    { x: 1160, y: 445, w: 270, h: 26, style: 'vine' },
    { x: 1580, y: 595, w: 620, h: 205, style: 'vine' },
    { x: 1740, y: 325, w: 280, h: 24, style: 'vine' },
    { x: 2360, y: 495, w: 270, h: 26, style: 'vine' },
    { x: 2770, y: 610, w: 780, h: 190, style: 'vine' }
  ],
  skyLanterns: [
    { id: 'sl64_1', x: 540, y: 540, vx: 370, vy: -520 },
    { id: 'sl64_2', x: 1665, y: 525, vx: 220, vy: -680 },
    { id: 'sl64_3', x: 2265, y: 515, vx: 380, vy: -490 }
  ],
  climbables: [],
  waterZones: [
    { x: 580, y: 668, w: 1000, h: 132 },
    { x: 2200, y: 668, w: 570, h: 132 }
  ],
  checkpoints: [
    { id: 'l64_cp1', x: 1620, y: 595 },
    { id: 'l64_cp2', x: 2820, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Shoot giant Resonance Temple Bells to send golden chimes that turn enemy orbs into Gold!' },
    { kind: 'lantern', x: 430, y: 610 },
    { kind: 'rune', x: 1880, y: 325, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'reverieDew', x: 345, y: 586 },
    { kind: 'gold', x: 880, y: 495 }, { kind: 'mana', x: 1295, y: 405 },
    { kind: 'diamond', x: 1880, y: 285 }, { kind: 'ingredient', item: 'reverieDew', x: 1800, y: 300 },
    { kind: 'gold', x: 2495, y: 455 }, { kind: 'diamond', x: 2905, y: 565 }
  ],
  enemies: [
    { kind: 'dewSprite', x: 1295, y: 375, minX: 1160, maxX: 1430, hp: 56 },
    { kind: 'dewSprite', x: 1940, y: 515, minX: 1700, maxX: 2140, hp: 56 }
  ],
  miniBoss: {
    name: 'Tidal Harpist Nerissa',
    x: 3180, y: 552, minX: 2900, maxX: 3420, maxHp: 200, color: '#9bf6ff', spread: 3
  },
  portal: { x: 3485, y: 545, nextLevel: 'level65', label: 'Fly to Dragon-Nesting Sanctuary (Level 65)' }
};

LEVELS.level65 = {
  id: 'level65',
  chapter: 16,
  name: 'Level 65: Dragon-Nesting Sanctuary',
  zone: 'sanctuary',
  desc: 'Cozy sunset-violet nests, friendly baby dragon companions, zero ground traps, and the Legendary Reverie Egg!',
  width: 3550,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 560, h: 190, style: 'vine' },
    { x: 740, y: 485, w: 270, h: 26, style: 'vine' },
    { x: 1160, y: 380, w: 280, h: 26, style: 'vine' },
    { x: 1580, y: 580, w: 620, h: 220, style: 'vine' },
    { x: 1740, y: 270, w: 300, h: 24, style: 'vine' },
    { x: 2370, y: 460, w: 270, h: 26, style: 'vine' },
    { x: 2770, y: 610, w: 780, h: 190, style: 'vine' }
  ],
  skyLanterns: [
    { id: 'sl65_1', x: 520, y: 530, vx: 400, vy: -560 },
    { id: 'sl65_2', x: 1060, y: 435, vx: 400, vy: -520 },
    { id: 'sl65_3', x: 1665, y: 505, vx: 230, vy: -720 },
    { id: 'sl65_4', x: 2275, y: 495, vx: 400, vy: -510 }
  ],
  climbables: [],
  waterZones: [],
  checkpoints: [
    { id: 'l65_cp1', x: 1620, y: 580 },
    { id: 'l65_cp2', x: 2820, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Pass a Hatchling Cheer Perch to fly with a friendly baby dragon! Claim Elysia\'s Egg on the upper nest!' },
    { kind: 'lantern', x: 420, y: 610 },
    { kind: 'rune', x: 1885, y: 270, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'lanternHoney', x: 345, y: 586 },
    { kind: 'gold', x: 875, y: 445 }, { kind: 'mana', x: 1300, y: 340 },
    { kind: 'egg', dragonType: 'reverie', x: 1940, y: 246 },
    { kind: 'ingredient', item: 'reverieDew', x: 1815, y: 245 },
    { kind: 'ingredient', item: 'dragonScale', x: 1875, y: 245 },
    { kind: 'diamond', x: 2505, y: 420 }, { kind: 'gold', x: 2905, y: 586 }
  ],
  enemies: [
    { kind: 'cloudWisp', x: 1300, y: 300, minX: 1160, maxX: 1440, hp: 58 }
  ],
  miniBoss: {
    name: 'Elder Sky-Mother',
    x: 3180, y: 545, minX: 2900, maxX: 3420, maxHp: 210, color: '#fff3d6', spread: 3
  },
  portal: { x: 3485, y: 545, nextLevel: 'level66', label: 'Walk Aurora Lullaby Bridge (Level 66)' }
};

LEVELS.level66 = {
  id: 'level66',
  chapter: 16,
  name: 'Level 66: Aurora Lullaby Bridge',
  zone: 'lullaby',
  desc: 'Light up 6 musical Star-Thread Loom Tiles across an unbroken celestial aurora bridge.',
  width: 3600,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 640, h: 190, style: 'vine' },
    { x: 740, y: 545, w: 320, h: 26, style: 'vine' },
    { x: 1160, y: 470, w: 330, h: 26, style: 'vine' },
    { x: 1590, y: 580, w: 650, h: 220, style: 'vine' },
    { x: 1750, y: 325, w: 310, h: 24, style: 'vine' },
    { x: 2350, y: 500, w: 320, h: 26, style: 'vine' },
    { x: 2770, y: 610, w: 830, h: 190, style: 'vine' }
  ],
  skyLanterns: [
    { id: 'sl66_1', x: 640, y: 545, vx: 350, vy: -480 },
    { id: 'sl66_2', x: 1675, y: 515, vx: 220, vy: -670 },
    { id: 'sl66_3', x: 2270, y: 515, vx: 360, vy: -480 }
  ],
  climbables: [],
  waterZones: [],
  checkpoints: [
    { id: 'l66_cp1', x: 1630, y: 580 },
    { id: 'l66_cp2', x: 2820, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Walk over 6 glowing Star-Thread Tiles to play a lullaby scale & awaken Lullaby Overdrive!' },
    { kind: 'lantern', x: 430, y: 610 },
    { kind: 'rune', x: 1905, y: 325, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'moonblossom', x: 345, y: 586 },
    { kind: 'gold', x: 900, y: 505 }, { kind: 'mana', x: 1325, y: 430 },
    { kind: 'diamond', x: 1905, y: 285 }, { kind: 'ingredient', item: 'reverieDew', x: 1820, y: 300 },
    { kind: 'gold', x: 2510, y: 460 }, { kind: 'diamond', x: 2910, y: 565 }
  ],
  enemies: [
    { kind: 'slumberMoth', x: 1325, y: 390, minX: 1170, maxX: 1480, hp: 58 },
    { kind: 'dewSprite', x: 2510, y: 420, minX: 2360, maxX: 2660, hp: 58 }
  ],
  miniBoss: {
    name: 'Night-Song Seraph',
    x: 3210, y: 545, minX: 2910, maxX: 3460, maxHp: 220, color: '#d7b4ff', spread: 3
  },
  portal: { x: 3535, y: 545, nextLevel: 'level67', label: 'Enter The World Tree Celebration (True Epilogue)' }
};

LEVELS.level67 = {
  id: 'level67',
  chapter: 16,
  name: 'Level 67: The World Tree Celebration',
  zone: 'festival',
  desc: 'True Epilogue Finale! Launch wishing lanterns, reunite with your Village friends, and dance beneath the blooming World Tree!',
  width: 3650,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 920, h: 190, style: 'vine' },
    { x: 960, y: 575, w: 680, h: 225, style: 'vine' },
    { x: 1160, y: 395, w: 300, h: 24, style: 'vine' },
    { x: 1680, y: 575, w: 860, h: 225, style: 'vine' },
    { x: 1930, y: 375, w: 320, h: 24, style: 'vine' },
    { x: 2580, y: 610, w: 1070, h: 190, style: 'vine' }
  ],
  skyLanterns: [
    { id: 'sl67_1', x: 1095, y: 515, vx: 210, vy: -610 },
    { id: 'sl67_2', x: 1860, y: 515, vx: 210, vy: -620 }
  ],
  climbables: [],
  waterZones: [],
  checkpoints: [
    { id: 'l67_cp1', x: 1010, y: 575 },
    { id: 'l67_cp2', x: 2660, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'The World Tree blooms in full starlight! Speak with Elder Oakhart, Morwenna, Zephyr & Pip along the festival promenade!' },
    { kind: 'lantern', x: 460, y: 610 },
    { kind: 'lantern', x: 840, y: 610 },
    { kind: 'lantern', x: 1540, y: 575 },
    { kind: 'lantern', x: 2440, y: 575 },
    { kind: 'rune', x: 2090, y: 375, secret: true }
  ],
  collectibles: [
    { kind: 'gold', x: 350, y: 570 }, { kind: 'gold', x: 410, y: 570 },
    { kind: 'diamond', x: 1310, y: 355 },
    { kind: 'gold', x: 2040, y: 335 }, { kind: 'diamond', x: 2140, y: 335 },
    { kind: 'ingredient', item: 'reverieDew', x: 2730, y: 586 }
  ],
  enemies: [],
  miniBoss: {
    name: 'Spirit of the Blooming World Tree',
    x: 3160, y: 535, minX: 2860, maxX: 3440, maxHp: 220, color: '#fff3d6', spread: 3, isFinalBoss: true, isChapter16Boss: true
  },
  portal: { x: 3570, y: 545, nextLevel: 'victory', label: 'Celebrate Beneath the World Tree (True Epilogue)' }
};

// Append Chapter 16 realms to LEVEL_ORDER
['level58','level59','level60','level61','level62','level63','level64','level65','level66','level67'].forEach(function (id) {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 57 -> Level 58
if (LEVELS.level57 && LEVELS.level57.portal) {
  LEVELS.level57.portal.nextLevel = 'level58';
  LEVELS.level57.portal.label = 'Enter Epilogue Chapter 16: The Starlight Reverie (Level 58)';
}
