'use strict';

// =========================================================================
// 5. WORLD / LEVEL DATA (WITCH'S HUT, HATCHERY ARCH & DRAGON EGGS)
// =========================================================================
const LEVELS = {
  level1: {
    id: 'level1',
    name: 'Level 1: Whispering Woods',
    zone: 'forest',
    width: 3000,
    height: 800,
    spawn: { x: 140, y: 540 },
    platforms: [
      { x: 0, y: 610, w: 780, h: 190, style: 'moss' },
      { x: 320, y: 495, w: 185, h: 26, style: 'vine' },
      { x: 580, y: 405, w: 190, h: 26, style: 'moss' },
      { x: 860, y: 540, w: 220, h: 28, style: 'moss' },
      { x: 1150, y: 455, w: 210, h: 26, style: 'vine' },
      { x: 1420, y: 610, w: 740, h: 190, style: 'moss' },
      { x: 1520, y: 360, w: 230, h: 26, style: 'vine' },
      { x: 1860, y: 470, w: 210, h: 26, style: 'moss' },
      { x: 2240, y: 525, w: 200, h: 26, style: 'vine' },
      { x: 2500, y: 610, w: 500, h: 190, style: 'moss' }
    ],
    shrinkBarriers: [
      { x: 1915, y: 515, w: 28, h: 63, label: 'Tiny Root Hollow (Use Shrink Potion!)' }
    ],
    witchHut: { x: 1680, y: 610, cauldronX: 1790, cauldronY: 610 },
    hatcherySpot: { x: 1505, y: 610 },
    villageCottages: [
      { x: 120, y: 610 },
      { x: 520, y: 610 }
    ],
    treePlots: [
      { id: 'plot_west', x: 245, y: 610 },
      { id: 'plot_mid',  x: 645, y: 610 },
      { id: 'plot_east', x: 1590, y: 610 }
    ],
    climbables: [
      { x: 1546, y: 360, w: 34, h: 250, kind: 'vine' }
    ],
    waterZones: [
      { x: 780, y: 626, w: 640, h: 174 },
      { x: 2160, y: 626, w: 340, h: 174 }
    ],
    checkpoints: [
      { id: 'cp1', x: 1445, y: 610 },
      { id: 'cp2', x: 2535, y: 610 }
    ],
    props: [
      { kind: 'tree', x: 190, y: 610 },
      { kind: 'signpost', x: 290, y: 610, hint: 'Welcome to Rootbound Village! Talk to Elder Oakhart [E], grow Living Trees, or open Quests [J].' },
      { kind: 'mushroom_0', x: 460, y: 610 },
      { kind: 'lantern', x: 690, y: 610 },
      { kind: 'rune', x: 1620, y: 360, secret: true },
      { kind: 'lantern', x: 1865, y: 610 },
      { kind: 'mushroom_2', x: 2590, y: 610 },
      { kind: 'tree', x: 2740, y: 610 }
    ],
    collectibles: [
      { kind: 'gold', x: 375, y: 455 }, { kind: 'gold', x: 418, y: 455 }, { kind: 'gold', x: 460, y: 455 },
      { kind: 'mana', x: 610, y: 365 }, { kind: 'diamond', x: 695, y: 355 },
      { kind: 'gold', x: 930, y: 500 }, { kind: 'gold', x: 980, y: 500 }, { kind: 'gold', x: 1030, y: 500 },
      { kind: 'gold', x: 1225, y: 415 }, { kind: 'mana', x: 1285, y: 415 },
      { kind: 'diamond', x: 1685, y: 315 },
      { kind: 'gold', x: 1920, y: 430 }, { kind: 'gold', x: 1975, y: 430 },
      { kind: 'mana', x: 2305, y: 485 }, { kind: 'gold', x: 2360, y: 485 },
      { kind: 'diamond', x: 2670, y: 560 },
      // Magic Ingredients
      { kind: 'ingredient', item: 'glowmoss', x: 235, y: 590 },
      { kind: 'ingredient', item: 'moonDew', x: 520, y: 590 },
      { kind: 'ingredient', item: 'fireBlossom', x: 650, y: 382 },
      { kind: 'ingredient', item: 'frostPetal', x: 980, y: 516 },
      { kind: 'ingredient', item: 'stormFeather', x: 1255, y: 430 },
      { kind: 'ingredient', item: 'glowmoss', x: 1580, y: 590 },
      { kind: 'ingredient', item: 'moonDew', x: 1840, y: 590 },
      { kind: 'ingredient', item: 'fireBlossom', x: 2330, y: 500 },
      // Dormant Dragon Eggs hidden in Whispering Woods!
      { kind: 'egg', dragonType: 'forest', x: 735, y: 384 },
      { kind: 'egg', dragonType: 'fire', x: 2025, y: 448 },
      // Secret rewards behind Tiny Root Hollow (Shrink Potion!)
      { kind: 'egg', dragonType: 'shadow', x: 1985, y: 592 },
      { kind: 'ingredient', item: 'dragonScale', x: 2035, y: 588 },
      { kind: 'diamond', x: 2085, y: 585 }
    ],
    enemies: [
      { kind: 'thorn', x: 560, y: 590, minX: 430, maxX: 720, hp: 2 },
      { kind: 'wisp', x: 1040, y: 400, minX: 880, maxX: 1260, hp: 2 },
      { kind: 'wisp', x: 2140, y: 390, minX: 1940, maxX: 2360, hp: 2 }
    ],
    miniBoss: {
      name: 'Elder Bramble Guardian',
      x: 2730, y: 576, minX: 2560, maxX: 2860, maxHp: 10
    },
    portal: { x: 2910, y: 545, nextLevel: 'level2', label: 'Descend to Glimmer Caves (Level 2)' }
  },

  // LEVEL 2: GLIMMER CAVES (ROOTS ZONE — Dark underground caverns with crystal light holes)
  level2: {
    id: 'level2',
    name: 'Level 2: Glimmer Caves',
    zone: 'roots',
    desc: 'Dark subterranean root caverns lit by magenta, cyan & amber crystals. Bring a Glow Potion!',
    width: 2800,
    height: 800,
    spawn: { x: 120, y: 540 },
    platforms: [
      { x: 0, y: 610, w: 620, h: 190, style: 'crystal' },
      { x: 340, y: 485, w: 180, h: 24, style: 'crystal' },
      { x: 700, y: 540, w: 230, h: 26, style: 'crystal' },
      { x: 1010, y: 450, w: 220, h: 26, style: 'crystal' },
      { x: 1300, y: 610, w: 600, h: 190, style: 'crystal' },
      { x: 1520, y: 410, w: 220, h: 24, style: 'crystal' },
      { x: 1980, y: 520, w: 210, h: 26, style: 'crystal' },
      { x: 2260, y: 610, w: 540, h: 190, style: 'crystal' }
    ],
    climbables: [
      { x: 1550, y: 410, w: 32, h: 200, kind: 'vine' }
    ],
    waterZones: [
      { x: 620, y: 635, w: 680, h: 165 },
      { x: 1900, y: 635, w: 360, h: 165 }
    ],
    checkpoints: [
      { id: 'l2_cp1', x: 1360, y: 610 },
      { id: 'l2_cp2', x: 2310, y: 610 }
    ],
    crystals: [
      { x: 260, y: 610, color: PALETTE.magenta },
      { x: 810, y: 540, color: PALETTE.cyan },
      { x: 1120, y: 450, color: PALETTE.gold },
      { x: 1630, y: 410, color: PALETTE.magenta },
      { x: 2080, y: 520, color: PALETTE.cyan },
      { x: 2560, y: 610, color: PALETTE.gold }
    ],
    props: [
      { kind: 'signpost', x: 200, y: 610, hint: 'Glimmer Caves are dark! Drink a Glow Potion [Q] to expand Lumi\'s light radius.' },
      { kind: 'lantern', x: 540, y: 610 },
      { kind: 'rune', x: 1640, y: 410, secret: true },
      { kind: 'lantern', x: 1810, y: 610 }
    ],
    collectibles: [
      { kind: 'gold', x: 400, y: 445 }, { kind: 'gold', x: 445, y: 445 },
      { kind: 'diamond', x: 815, y: 492 }, { kind: 'mana', x: 1060, y: 410 },
      { kind: 'gold', x: 1130, y: 410 }, { kind: 'diamond', x: 1600, y: 365 },
      { kind: 'ingredient', item: 'frostPetal', x: 760, y: 516 },
      { kind: 'ingredient', item: 'moonDew', x: 1450, y: 588 },
      { kind: 'ingredient', item: 'dragonScale', x: 1690, y: 386 },
      { kind: 'egg', dragonType: 'ice', x: 1185, y: 428 },
      { kind: 'mana', x: 2065, y: 480 }, { kind: 'diamond', x: 2135, y: 475 }
    ],
    enemies: [
      { kind: 'thorn', x: 470, y: 590, minX: 330, maxX: 590, hp: 3 },
      { kind: 'wisp', x: 900, y: 390, minX: 720, maxX: 1180, hp: 3 },
      { kind: 'thorn', x: 1680, y: 590, minX: 1440, maxX: 1840, hp: 3 }
    ],
    miniBoss: {
      name: 'Obsidian Root Wyrm',
      x: 2540, y: 576, minX: 2350, maxX: 2670, maxHp: 14, color: PALETTE.magenta, spread: 2
    },
    portal: { x: 2715, y: 545, nextLevel: 'level3', label: 'Ascend to Fairy Canopy (Level 3)' }
  },

  // LEVEL 3: FAIRY CANOPY (SKY LAYER — Wind updrafts & dragon soaring!)
  level3: {
    id: 'level3',
    name: 'Level 3: Fairy Canopy',
    zone: 'canopy',
    desc: 'Floating sky islands, soft twilight clouds, and updraft wind currents. Adult dragons soar here!',
    width: 2900,
    height: 800,
    spawn: { x: 120, y: 540 },
    platforms: [
      { x: 0, y: 610, w: 500, h: 190, style: 'canopy' },
      { x: 640, y: 480, w: 220, h: 26, style: 'canopy' },
      { x: 1020, y: 360, w: 240, h: 26, style: 'canopy' },
      { x: 1380, y: 540, w: 460, h: 28, style: 'canopy' },
      { x: 1960, y: 410, w: 230, h: 26, style: 'canopy' },
      { x: 2300, y: 560, w: 600, h: 240, style: 'canopy' }
    ],
    windZones: [
      { x: 510, y: 240, w: 110, h: 420 },
      { x: 880, y: 200, w: 120, h: 440 },
      { x: 1850, y: 220, w: 100, h: 420 }
    ],
    climbables: [],
    waterZones: [
      { x: 500, y: 710, w: 1800, h: 90 }
    ],
    checkpoints: [
      { id: 'l3_cp1', x: 1440, y: 540 },
      { id: 'l3_cp2', x: 2360, y: 560 }
    ],
    props: [
      { kind: 'signpost', x: 230, y: 610, hint: 'Step into rising wind currents to float upward! Adult/Elder dragons grant sky gliding.' },
      { kind: 'tree', x: 370, y: 610 },
      { kind: 'lantern', x: 1620, y: 540 },
      { kind: 'rune', x: 1130, y: 360, secret: true }
    ],
    collectibles: [
      { kind: 'gold', x: 565, y: 420 }, { kind: 'gold', x: 565, y: 350 },
      { kind: 'ingredient', item: 'stormFeather', x: 750, y: 455 },
      { kind: 'diamond', x: 940, y: 290 },
      { kind: 'egg', dragonType: 'storm', x: 1185, y: 338 },
      { kind: 'mana', x: 1560, y: 500 }, { kind: 'gold', x: 1700, y: 500 },
      { kind: 'ingredient', item: 'stormFeather', x: 2075, y: 386 },
      { kind: 'diamond', x: 2140, y: 360 }
    ],
    enemies: [
      { kind: 'wisp', x: 760, y: 380, minX: 620, maxX: 920, hp: 3 },
      { kind: 'wisp', x: 1620, y: 420, minX: 1400, maxX: 1820, hp: 3 },
      { kind: 'wisp', x: 2100, y: 310, minX: 1940, maxX: 2240, hp: 4 }
    ],
    miniBoss: {
      name: 'Tempest Roc',
      x: 2600, y: 485, minX: 2400, maxX: 2740, maxHp: 16, color: PALETTE.storm, spread: 2
    },
    portal: { x: 2810, y: 495, nextLevel: 'level4', label: 'Enter Witch\'s Bog (Level 4)' }
  },

  // LEVEL 4: WITCH'S BOG (Misty spore marshland)
  level4: {
    id: 'level4',
    name: 'Level 4: Witch\'s Bog',
    zone: 'bog',
    desc: 'A twilight marshland thick with glowing spores, rare Dragon Scales, and ancient swamp beasts.',
    width: 2850,
    height: 800,
    spawn: { x: 120, y: 540 },
    platforms: [
      { x: 0, y: 610, w: 540, h: 190, style: 'bog' },
      { x: 640, y: 545, w: 210, h: 26, style: 'bog' },
      { x: 940, y: 470, w: 220, h: 26, style: 'bog' },
      { x: 1260, y: 610, w: 560, h: 190, style: 'bog' },
      { x: 1460, y: 390, w: 230, h: 26, style: 'vine' },
      { x: 1920, y: 515, w: 230, h: 26, style: 'bog' },
      { x: 2250, y: 610, w: 600, h: 190, style: 'bog' }
    ],
    climbables: [
      { x: 1480, y: 390, w: 32, h: 220, kind: 'vine' }
    ],
    waterZones: [
      { x: 540, y: 632, w: 720, h: 168 },
      { x: 1820, y: 632, w: 430, h: 168 }
    ],
    checkpoints: [
      { id: 'l4_cp1', x: 1320, y: 610 },
      { id: 'l4_cp2', x: 2300, y: 610 }
    ],
    props: [
      { kind: 'signpost', x: 220, y: 610, hint: 'Watch out for Blightfang Hydra\'s triple spore bursts! Frost Shield [3] absorbs hits.' },
      { kind: 'mushroom_1', x: 400, y: 610 },
      { kind: 'mushroom_2', x: 1680, y: 610 },
      { kind: 'rune', x: 1580, y: 390, secret: true }
    ],
    collectibles: [
      { kind: 'gold', x: 720, y: 505 }, { kind: 'ingredient', item: 'glowmoss', x: 775, y: 520 },
      { kind: 'mana', x: 1020, y: 430 }, { kind: 'diamond', x: 1090, y: 425 },
      { kind: 'ingredient', item: 'dragonScale', x: 1630, y: 365 },
      { kind: 'egg', dragonType: 'shadow', x: 2040, y: 492 },
      { kind: 'gold', x: 1990, y: 475 }, { kind: 'diamond', x: 2105, y: 470 }
    ],
    enemies: [
      { kind: 'thorn', x: 420, y: 590, minX: 280, maxX: 510, hp: 4 },
      { kind: 'wisp', x: 1060, y: 365, minX: 880, maxX: 1220, hp: 4 },
      { kind: 'thorn', x: 1660, y: 590, minX: 1400, maxX: 1780, hp: 4 }
    ],
    miniBoss: {
      name: 'Blightfang Hydra',
      x: 2560, y: 576, minX: 2360, maxX: 2700, maxHp: 18, color: PALETTE.lime, spread: 3
    },
    portal: { x: 2765, y: 545, nextLevel: 'level5', label: 'Ascend to The Wizard\'s Spire (Level 5)' }
  },

  // LEVEL 5: THE WIZARD'S SPIRE (FINAL REALM — Crackling arcane citadel & Final Boss!)
  level5: {
    id: 'level5',
    name: 'Level 5: The Wizard\'s Spire',
    zone: 'spire',
    desc: 'The crackling arcane pinnacle of the World Tree. Claim the Golden Egg and defeat Malakor!',
    width: 2900,
    height: 800,
    spawn: { x: 120, y: 540 },
    platforms: [
      { x: 0, y: 610, w: 500, h: 190, style: 'spire' },
      { x: 600, y: 510, w: 210, h: 26, style: 'spire' },
      { x: 920, y: 410, w: 230, h: 26, style: 'spire' },
      { x: 1260, y: 560, w: 480, h: 28, style: 'spire' },
      { x: 1420, y: 310, w: 210, h: 24, style: 'spire' },
      { x: 1850, y: 460, w: 220, h: 26, style: 'spire' },
      { x: 2180, y: 610, w: 720, h: 190, style: 'spire' }
    ],
    windZones: [
      { x: 1280, y: 260, w: 95, h: 300 }
    ],
    climbables: [],
    waterZones: [
      { x: 500, y: 710, w: 1680, h: 90 }
    ],
    checkpoints: [
      { id: 'l5_cp1', x: 1380, y: 560 },
      { id: 'l5_cp2', x: 2250, y: 610 }
    ],
    props: [
      { kind: 'signpost', x: 210, y: 610, hint: 'Final Summit! Stock up on Healing & Fire Potions, bring your best dragon, and defeat Malakor!' },
      { kind: 'lantern', x: 420, y: 610 },
      { kind: 'rune', x: 1520, y: 310, secret: true },
      { kind: 'lantern', x: 2320, y: 610 }
    ],
    collectibles: [
      { kind: 'gold', x: 675, y: 470 }, { kind: 'mana', x: 745, y: 470 },
      { kind: 'diamond', x: 1035, y: 365 },
      { kind: 'egg', dragonType: 'golden', x: 1555, y: 288 },
      { kind: 'ingredient', item: 'dragonScale', x: 1470, y: 286 },
      { kind: 'mana', x: 1955, y: 420 }, { kind: 'diamond', x: 2015, y: 415 }
    ],
    enemies: [
      { kind: 'wisp', x: 740, y: 400, minX: 580, maxX: 900, hp: 4 },
      { kind: 'wisp', x: 1620, y: 450, minX: 1340, maxX: 1740, hp: 4 },
      { kind: 'wisp', x: 1980, y: 350, minX: 1840, maxX: 2120, hp: 5 }
    ],
    miniBoss: {
      name: 'Malakor, the Rootbound Lich',
      x: 2620, y: 565, minX: 2380, maxX: 2780, maxHp: 24, color: PALETTE.purple, spread: 3, isFinalBoss: true
    },
    portal: { x: 2825, y: 545, nextLevel: 'victory', label: 'Awaken the Heart of the World Tree' }
  }
};

const LEVEL_ORDER = ['level1', 'level2', 'level3', 'level4', 'level5'];
