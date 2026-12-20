'use strict';

// =========================================================================
// CHAPTER 10 DATA (GRAND FINALE): INGREDIENTS, POTIONS, GENESIS DRAGONS & LEVELS 30–32
// =========================================================================

// 1. New Chapter 10 Ingredients
Object.assign(INGREDIENTS, {
  dawnPetal:       { id: 'dawnPetal',       name: 'Dawn Petal',       color: '#ff9eb5', cost: 24, desc: 'Rose-gold blossom from the Cradle of Genesis.' },
  starlightThread: { id: 'starlightThread', name: 'Starlight Thread', color: '#ffe57f', cost: 24, desc: 'Woven celestial filament from the Astral Tapestry.' },
  genesisSeed:     { id: 'genesisSeed',     name: 'Genesis Seed',     color: '#a7ffeb', cost: 28, desc: 'Primordial World Tree seed from the Crown.' }
});

// 2. New Chapter 10 Potions
POTION_RECIPES.push(
  {
    id: 'dawnBrew', name: 'Dawn Brew', color: '#ff9eb5',
    ingredients: ['dawnPetal', 'moonDew'],
    desc: 'Hatches Dawn Dragon Eggs, or sip for Full HP & +Spell Power (55s).'
  },
  {
    id: 'tapestryTonic', name: 'Tapestry Tonic', color: '#ffe57f',
    ingredients: ['starlightThread', 'glowmoss'],
    desc: 'Hatches Tapestry Dragon Eggs, or sip for Full Mana, Speed & Glide (50s).'
  },
  {
    id: 'radianceDraft', name: 'Radiance Draft', color: '#80d8ff',
    ingredients: ['dawnPetal', 'starlightThread'],
    desc: 'Hatches Radiance Dragon Eggs, or sip for Frost Shield & 15s Time Slow.'
  },
  {
    id: 'genesisElixir', name: 'Genesis Elixir', color: '#ffffff',
    ingredients: ['dragonScale', 'genesisSeed', 'dawnPetal'],
    desc: 'Ultimate! Hatches The First Dragon, or Full Restore + 30s Aura + Strike.'
  }
);

// 3. New Chapter 10 Genesis-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  dawn: {
    id: 'dawn', name: 'Eosian', title: 'Dawn Dragon', role: 'offensive',
    color: '#ff8aa8', belly: '#ffe6ed', horn: 'crescent', pattern: 'moons',
    hatchPotion: 'dawnBrew', eggGold: 70, eggDiamonds: 5,
    fireRate: 1.6, strikeDmg: 20,
    abilityName: 'Daybreak Wave [Genesis]',
    abilityDesc: 'Radiant stun beams! [X] 6 piercing beams, +2 Hearts & 3s Stun.'
  },
  tapestry: {
    id: 'tapestry', name: 'Aurelia', title: 'Tapestry Dragon', role: 'offensive',
    color: '#ffd740', belly: '#fff8d6', horn: 'crystal', pattern: 'facets',
    hatchPotion: 'tapestryTonic', eggGold: 70, eggDiamonds: 5,
    fireRate: 1.25, strikeDmg: 18,
    abilityName: 'Starweave Nova [Genesis]',
    abilityDesc: 'Rapid golden threads! [X] 9 homing bolts + +45 Mana & Frost Shield.'
  },
  radiance: {
    id: 'radiance', name: 'Luxion', title: 'Radiance Dragon', role: 'offensive',
    color: '#6ef2ff', belly: '#e8fdff', horn: 'bolt', pattern: 'swirls',
    hatchPotion: 'radianceDraft', eggGold: 72, eggDiamonds: 6,
    fireRate: 1.4, strikeDmg: 21,
    abilityName: 'Radiant Convergence [Genesis]',
    abilityDesc: 'Piercing solar lances! [X] 7 lances, 15s Speed/Glide & slows shots 80%.'
  },
  genesis: {
    id: 'genesis', name: 'Genesis', title: 'The First Dragon', role: 'offensive',
    color: '#a7ffeb', belly: '#ffffff', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'genesisElixir', eggGold: 0, eggDiamonds: 20,
    fireRate: 1.0, strikeDmg: 35,
    abilityName: 'First Dawn [Ultimate]',
    abilityDesc: 'Omni-elemental beams! [X] 14-ray burst, Full HP/Mana, Shield & 6s Freeze.'
  }
});

// 4. Chapter 10 Realms (Levels 30–32)
LEVELS.level30 = {
  id: 'level30',
  chapter: 10,
  name: 'Level 30: Cradle of Genesis',
  zone: 'cradle',
  desc: 'Chapter 10 begins! Launch off Dawn Prisms, evade Dawn Wardens, and claim the Dawn Dragon Egg.',
  width: 3400,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'cradle' },
    { x: 380, y: 355, w: 230, h: 24, style: 'cradle' },
    { x: 770, y: 485, w: 250, h: 26, style: 'cradle' },
    { x: 1190, y: 380, w: 250, h: 26, style: 'cradle' },
    { x: 1560, y: 610, w: 560, h: 190, style: 'cradle' },
    { x: 1700, y: 290, w: 260, h: 24, style: 'cradle' },
    { x: 2280, y: 475, w: 240, h: 26, style: 'cradle' },
    { x: 2620, y: 610, w: 780, h: 190, style: 'cradle' }
  ],
  dawnPrisms: [
    { x: 485, y: 545, vx: 420, vy: -660 },
    { x: 1065, y: 455, vx: 480, vy: -520 },
    { x: 1630, y: 545, vx: 260, vy: -720 },
    { x: 2170, y: 495, vx: 480, vy: -520 }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 685, w: 1020, h: 115 },
    { x: 2120, y: 685, w: 500, h: 115 }
  ],
  checkpoints: [
    { id: 'l30_cp1', x: 1595, y: 610 },
    { id: 'l30_cp2', x: 2685, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 10 Finale! Jump into rose-gold Dawn Prisms to launch skyward, heal +1 Heart & gain +30 Mana!' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1825, y: 290, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'dawnPetal', x: 310, y: 586 },
    { kind: 'gold', x: 435, y: 315 }, { kind: 'egg', dragonType: 'dawn', x: 525, y: 332 },
    { kind: 'mana', x: 895, y: 445 }, { kind: 'ingredient', item: 'dawnPetal', x: 955, y: 460 },
    { kind: 'diamond', x: 1315, y: 335 },
    { kind: 'ingredient', item: 'starlightThread', x: 1775, y: 266 },
    { kind: 'egg', dragonType: 'radiance', x: 1885, y: 268 },
    { kind: 'mana', x: 2380, y: 435 }, { kind: 'diamond', x: 2460, y: 430 }
  ],
  enemies: [
    { kind: 'dawnWarden', x: 885, y: 405, minX: 770, maxX: 1020, hp: 38 },
    { kind: 'dawnWarden', x: 1315, y: 300, minX: 1190, maxX: 1440, hp: 38 },
    { kind: 'starlightSeraph', x: 1865, y: 590, minX: 1670, maxX: 2080, hp: 44 },
    { kind: 'dawnWarden', x: 2395, y: 395, minX: 2270, maxX: 2520, hp: 40 }
  ],
  miniBoss: {
    name: 'Eos, The First Light',
    x: 3000, y: 556, minX: 2720, maxX: 3250, maxHp: 490, color: '#ff9eb5', spread: 10
  },
  portal: { x: 3325, y: 545, nextLevel: 'level31', label: 'Enter The Astral Tapestry (Level 31)' }
};

LEVELS.level31 = {
  id: 'level31',
  chapter: 10,
  name: 'Level 31: The Astral Tapestry',
  zone: 'tapestry',
  desc: 'Dawn Prisms, Phase Platforms, Lightning Conduits, Starlight Seraphs, and the Tapestry Egg.',
  width: 3450,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'tapestry' },
    { x: 770, y: 495, w: 230, h: 24, style: 'tapestry', phase: true, phaseOffset: 0.0 },
    { x: 1160, y: 390, w: 250, h: 26, style: 'tapestry' },
    { x: 1530, y: 580, w: 560, h: 220, style: 'tapestry' },
    { x: 1660, y: 275, w: 280, h: 24, style: 'tapestry' },
    { x: 2250, y: 460, w: 230, h: 24, style: 'tapestry', phase: true, phaseOffset: 1.6 },
    { x: 2580, y: 610, w: 870, h: 190, style: 'tapestry' }
  ],
  dawnPrisms: [
    { x: 495, y: 545, vx: 500, vy: -520 },
    { x: 1595, y: 515, vx: 260, vy: -720 }
  ],
  conduits: [
    { x: 2130, y: 485, vx: 480, vy: -500 }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 2040, h: 90 }
  ],
  checkpoints: [
    { id: 'l31_cp1', x: 1555, y: 580 },
    { id: 'l31_cp2', x: 2645, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Starlight Seraphs guard the Tapestry! Use Eosian or Luxion to break through their ranks.' },
    { kind: 'lantern', x: 410, y: 610 },
    { kind: 'rune', x: 1795, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'starlightThread', x: 330, y: 586 },
    { kind: 'gold', x: 885, y: 455 }, { kind: 'mana', x: 1285, y: 350 },
    { kind: 'egg', dragonType: 'tapestry', x: 1835, y: 252 },
    { kind: 'ingredient', item: 'starlightThread', x: 1740, y: 250 },
    { kind: 'diamond', x: 2365, y: 415 }, { kind: 'ingredient', item: 'dragonScale', x: 2710, y: 586 }
  ],
  enemies: [
    { kind: 'starlightSeraph', x: 1275, y: 370, minX: 1175, maxX: 1395, hp: 46 },
    { kind: 'starlightSeraph', x: 1825, y: 560, minX: 1640, maxX: 2030, hp: 48 },
    { kind: 'dawnWarden', x: 2365, y: 375, minX: 2240, maxX: 2490, hp: 44 }
  ],
  miniBoss: {
    name: 'Astraea, Keeper of Threads',
    x: 3040, y: 550, minX: 2720, maxX: 3290, maxHp: 540, color: '#ffe57f', spread: 10
  },
  portal: { x: 3375, y: 545, nextLevel: 'level32', label: 'Ascend to The World Tree\'s Crown (Level 32)' }
};

LEVELS.level32 = {
  id: 'level32',
  chapter: 10,
  name: 'Level 32: The World Tree\'s Crown',
  zone: 'crown',
  desc: 'True Series Finale! Claim The First Dragon Egg and defeat Lumina-Prime, The First Dawn!',
  width: 3500,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'crown' },
    { x: 740, y: 485, w: 230, h: 24, style: 'crown', phase: true, phaseOffset: 0.0 },
    { x: 1120, y: 375, w: 250, h: 26, style: 'crown' },
    { x: 1490, y: 580, w: 560, h: 220, style: 'crown' },
    { x: 1630, y: 260, w: 300, h: 24, style: 'crown' },
    { x: 2210, y: 460, w: 230, h: 24, style: 'crown', phase: true, phaseOffset: 1.5 },
    { x: 2540, y: 610, w: 960, h: 190, style: 'crown' }
  ],
  dawnPrisms: [
    { x: 460, y: 545, vx: 520, vy: -520 },
    { x: 1555, y: 515, vx: 260, vy: -740 }
  ],
  slingshots: [
    { x: 1025, y: 410, vx: 520, vy: -490 }
  ],
  auroraStreams: [
    { x: 2045, y: 455, w: 175, h: 95, vx: 430, vy: -120 }
  ],
  chronoFields: [
    { x: 2730, y: 410, w: 450, h: 210 }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 2040, h: 90 }
  ],
  checkpoints: [
    { id: 'l32_cp1', x: 1525, y: 580 },
    { id: 'l32_cp2', x: 2615, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'The World Tree\'s Crown! Claim The First Dragon Egg above the Dawn Prism and unleash First Dawn!' },
    { kind: 'lantern', x: 375, y: 610 },
    { kind: 'rune', x: 1770, y: 260, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'genesisSeed', x: 325, y: 586 },
    { kind: 'mana', x: 855, y: 445 }, { kind: 'diamond', x: 1245, y: 330 },
    { kind: 'egg', dragonType: 'genesis', x: 1825, y: 236 },
    { kind: 'ingredient', item: 'genesisSeed', x: 1710, y: 235 },
    { kind: 'ingredient', item: 'dragonScale', x: 1765, y: 235 },
    { kind: 'mana', x: 2325, y: 420 }, { kind: 'diamond', x: 2680, y: 565 }
  ],
  enemies: [
    { kind: 'dawnWarden', x: 1235, y: 295, minX: 1110, maxX: 1380, hp: 46 },
    { kind: 'starlightSeraph', x: 1785, y: 560, minX: 1590, maxX: 2000, hp: 52 },
    { kind: 'dawnWarden', x: 2325, y: 375, minX: 2200, maxX: 2450, hp: 46 }
  ],
  miniBoss: {
    name: 'Lumina-Prime, The First Dawn',
    x: 3080, y: 550, minX: 2730, maxX: 3340, maxHp: 620, color: '#a7ffeb', spread: 12, isFinalBoss: true, isChapter10Boss: true
  },
  portal: { x: 3425, y: 545, nextLevel: 'victory', label: 'Complete the Saga: The First Dawn (Grand Finale)' }
};

// Append Chapter 10 realms to LEVEL_ORDER
['level30', 'level31', 'level32'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 29 -> Level 30
if (LEVELS.level29 && LEVELS.level29.portal) {
  LEVELS.level29.portal.nextLevel = 'level30';
  LEVELS.level29.portal.label = 'Enter Chapter 10: Cradle of Genesis (Level 30)';
}