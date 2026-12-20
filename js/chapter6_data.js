'use strict';

// =========================================================================
// CHAPTER 6 DATA: INGREDIENTS, POTIONS, COSMIC DRAGONS & LEVELS 18–20
// =========================================================================

// 1. New Chapter 6 Ingredients
Object.assign(INGREDIENTS, {
  singularityDust: { id: 'singularityDust', name: 'Singularity Dust', color: '#8a6bff', cost: 16, desc: 'Compressed starlight from Event Horizon Reach.' },
  solarEmber:      { id: 'solarEmber',      name: 'Solar Ember',      color: '#ff9e3d', cost: 16, desc: 'Blazing corona spark from the Solar Crown.' },
  cosmicTear:      { id: 'cosmicTear',      name: 'Cosmic Tear',      color: '#5ef2ff', cost: 18, desc: 'Crystallized infinity droplet from the Singularity.' }
});

// 2. New Chapter 6 Potions
POTION_RECIPES.push(
  {
    id: 'horizonBrew', name: 'Horizon Brew', color: '#8a6bff',
    ingredients: ['singularityDust', 'moonDew'],
    desc: 'Hatches Horizon Dragon Eggs, or sip for Full Mana & 12s Event Cloak.'
  },
  {
    id: 'solarElixir', name: 'Solar Elixir', color: '#ff9e3d',
    ingredients: ['solarEmber', 'fireBlossom'],
    desc: 'Hatches Solar Dragon Eggs, or sip for +Spell Power (45s) & Speed (35s).'
  },
  {
    id: 'quasarDraught', name: 'Quasar Draught', color: '#5ef2ff',
    ingredients: ['cosmicTear', 'starShard'],
    desc: 'Hatches Quasar Dragon Eggs, or sip for +4 Hearts, Shield & 10s Time Slow.'
  },
  {
    id: 'infinityNectar', name: 'Infinity Nectar', color: '#ffffff',
    ingredients: ['dragonScale', 'singularityDust', 'cosmicTear'],
    desc: 'Legendary! Hatches Infinity Eggs, or Full Restore + 20s Aura + Strike.'
  }
);

// 3. New Chapter 6 Cosmic-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  horizon: {
    id: 'horizon', name: 'Umbrax', title: 'Horizon Dragon', role: 'offensive',
    color: '#7e5cff', belly: '#d9ccff', horn: 'crescent', pattern: 'swirls',
    hatchPotion: 'horizonBrew', eggGold: 46, eggDiamonds: 3,
    fireRate: 1.8, strikeDmg: 11,
    abilityName: 'Gravity Collapse [Cosmic]',
    abilityDesc: 'Slows foes on hit! [X] 5-way piercing implosion & slows enemy shots 80%.'
  },
  solar: {
    id: 'solar', name: 'Solarius', title: 'Solar Dragon', role: 'offensive',
    color: '#ff8c2b', belly: '#fff0b8', horn: 'curved', pattern: 'spots',
    hatchPotion: 'solarElixir', eggGold: 46, eggDiamonds: 3,
    fireRate: 1.75, strikeDmg: 12,
    abilityName: 'Solar Corona [Cosmic]',
    abilityDesc: 'Blazing burn flares! [X] fires 6-way Solar Corona & heals +2 Hearts.'
  },
  quasar: {
    id: 'quasar', name: 'Quasar', title: 'Quasar Dragon', role: 'offensive',
    color: '#4deeff', belly: '#e0fcff', horn: 'bolt', pattern: 'facets',
    hatchPotion: 'quasarDraught', eggGold: 48, eggDiamonds: 4,
    fireRate: 1.25, strikeDmg: 10,
    abilityName: 'Quasar Barrage [Cosmic]',
    abilityDesc: 'Ultra-rapid piercing beams! [X] fires 8 homing beams & restores +40 Mana.'
  },
  infinity: {
    id: 'infinity', name: 'Infinitus', title: 'Infinity Dragon', role: 'offensive',
    color: '#c8f5ff', belly: '#fff7cc', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'infinityNectar', eggGold: 0, eggDiamonds: 10,
    fireRate: 1.25, strikeDmg: 18,
    abilityName: 'Big Bang [Legendary]',
    abilityDesc: 'Stun + slow + mana lances! [X] 10-ray Big Bang, +4 Hearts, Shield & Freeze.'
  }
});

// 4. Chapter 6 Realms (Levels 18–20)
LEVELS.level18 = {
  id: 'level18',
  chapter: 6,
  name: 'Level 18: Event Horizon Reach',
  zone: 'horizon',
  desc: 'Chapter 6 begins! Launch off Singularity Slingshots, evade Eclipse Stalkers, and claim the Horizon Egg.',
  width: 3200,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'horizon' },
    { x: 690, y: 475, w: 240, h: 26, style: 'horizon' },
    { x: 1080, y: 380, w: 250, h: 26, style: 'horizon' },
    { x: 1450, y: 610, w: 560, h: 190, style: 'horizon' },
    { x: 1580, y: 300, w: 260, h: 24, style: 'horizon' },
    { x: 2140, y: 475, w: 240, h: 26, style: 'horizon' },
    { x: 2480, y: 610, w: 720, h: 190, style: 'horizon' }
  ],
  slingshots: [
    { x: 565, y: 505, vx: 560, vy: -520 },
    { x: 980, y: 405, vx: 540, vy: -500 },
    { x: 1510, y: 480, vx: 320, vy: -640 },
    { x: 2045, y: 495, vx: 540, vy: -510 }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 680, w: 930, h: 120 },
    { x: 2010, y: 680, w: 470, h: 120 }
  ],
  checkpoints: [
    { id: 'l18_cp1', x: 1485, y: 610 },
    { id: 'l18_cp2', x: 2545, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 6! Jump into glowing Singularity Slingshots to launch across cosmic chasms & gain +20 Mana!' },
    { kind: 'lantern', x: 405, y: 610 },
    { kind: 'rune', x: 1705, y: 300, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'singularityDust', x: 310, y: 586 },
    { kind: 'gold', x: 770, y: 435 }, { kind: 'egg', dragonType: 'horizon', x: 840, y: 452 },
    { kind: 'mana', x: 1190, y: 340 }, { kind: 'ingredient', item: 'singularityDust', x: 1255, y: 356 },
    { kind: 'diamond', x: 1660, y: 255 },
    { kind: 'egg', dragonType: 'quasar', x: 1765, y: 276 },
    { kind: 'mana', x: 2240, y: 435 }, { kind: 'diamond', x: 2320, y: 430 }
  ],
  enemies: [
    { kind: 'eclipseStalker', x: 800, y: 455, minX: 705, maxX: 915, hp: 16 },
    { kind: 'eclipseStalker', x: 1200, y: 360, minX: 1095, maxX: 1315, hp: 16 },
    { kind: 'prismKnight', x: 1740, y: 590, minX: 1540, maxX: 1960, hp: 18 },
    { kind: 'eclipseStalker', x: 2250, y: 455, minX: 2155, maxX: 2365, hp: 17 }
  ],
  miniBoss: {
    name: 'Nyx-Zero, The Horizon Maw',
    x: 2830, y: 556, minX: 2570, maxX: 3060, maxHp: 135, color: '#8a6bff', spread: 7
  },
  portal: { x: 3125, y: 545, nextLevel: 'level19', label: 'Ascend to The Solar Crown (Level 19)' }
};

LEVELS.level19 = {
  id: 'level19',
  chapter: 6,
  name: 'Level 19: The Solar Crown',
  zone: 'solar',
  desc: 'Blazing Thermal Geysers, Singularity Slingshots, Solar Seraphs, and the Solar Dragon Egg.',
  width: 3250,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'solar' },
    { x: 690, y: 500, w: 220, h: 24, style: 'solar', phase: true, phaseOffset: 0.0 },
    { x: 1040, y: 390, w: 240, h: 26, style: 'solar' },
    { x: 1400, y: 580, w: 560, h: 220, style: 'solar' },
    { x: 1530, y: 275, w: 280, h: 24, style: 'solar' },
    { x: 2090, y: 460, w: 220, h: 24, style: 'solar', phase: true, phaseOffset: 1.6 },
    { x: 2420, y: 610, w: 830, h: 190, style: 'solar' }
  ],
  slingshots: [
    { x: 585, y: 515, vx: 520, vy: -490 },
    { x: 1470, y: 455, vx: 320, vy: -640 },
    { x: 2010, y: 485, vx: 510, vy: -480 }
  ],
  geysers: [
    { x: 1160, y: 390, h: 150, offset: 0.5 },
    { x: 1740, y: 580, h: 170, offset: 1.7 }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 1880, h: 90, lava: true }
  ],
  checkpoints: [
    { id: 'l19_cp1', x: 1435, y: 580 },
    { id: 'l19_cp2', x: 2485, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Solar Seraphs patrol the burning corona! Use Umbrax to slow them or Quasar to pierce them.' },
    { kind: 'lantern', x: 420, y: 610 },
    { kind: 'rune', x: 1660, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'solarEmber', x: 330, y: 586 },
    { kind: 'gold', x: 800, y: 460 }, { kind: 'mana', x: 1160, y: 350 },
    { kind: 'egg', dragonType: 'solar', x: 1700, y: 252 },
    { kind: 'ingredient', item: 'solarEmber', x: 1605, y: 250 },
    { kind: 'diamond', x: 2200, y: 415 }, { kind: 'ingredient', item: 'dragonScale', x: 2550, y: 586 }
  ],
  enemies: [
    { kind: 'solarSeraph', x: 1150, y: 300, minX: 1020, maxX: 1290, hp: 18 },
    { kind: 'solarSeraph', x: 1690, y: 470, minX: 1460, maxX: 1920, hp: 19 },
    { kind: 'eclipseStalker', x: 2200, y: 440, minX: 2105, maxX: 2295, hp: 18 }
  ],
  miniBoss: {
    name: 'Helios, The Burning Star',
    x: 2850, y: 550, minX: 2570, maxX: 3090, maxHp: 148, color: '#ff9e3d', spread: 7
  },
  portal: { x: 3175, y: 545, nextLevel: 'level20', label: 'Enter The Infinite Singularity (Level 20)' }
};

LEVELS.level20 = {
  id: 'level20',
  chapter: 6,
  name: 'Level 20: The Infinite Singularity',
  zone: 'singularity',
  desc: 'Ultimate Finale! Claim the Legendary Infinity Egg and defeat Ouroboros, The Cosmic Eternal!',
  width: 3300,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'singularity' },
    { x: 640, y: 490, w: 220, h: 24, style: 'singularity', phase: true, phaseOffset: 0.0 },
    { x: 990, y: 380, w: 240, h: 26, style: 'singularity' },
    { x: 1350, y: 580, w: 560, h: 220, style: 'singularity' },
    { x: 1490, y: 265, w: 290, h: 24, style: 'singularity' },
    { x: 2040, y: 460, w: 220, h: 24, style: 'singularity', phase: true, phaseOffset: 1.5 },
    { x: 2370, y: 610, w: 930, h: 190, style: 'singularity' }
  ],
  slingshots: [
    { x: 545, y: 515, vx: 530, vy: -500 },
    { x: 1955, y: 485, vx: 520, vy: -490 }
  ],
  dreamMirrors: [
    { x: 825, y: 420, dir: 1 }
  ],
  gravityWells: [
    { x: 1370, y: 240, w: 190, h: 340 }
  ],
  chronoFields: [
    { x: 2560, y: 415, w: 420, h: 205 }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 1870, h: 90 }
  ],
  checkpoints: [
    { id: 'l20_cp1', x: 1390, y: 580 },
    { id: 'l20_cp2', x: 2445, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'The Edge of Infinity! Claim the Infinity Egg above the Gravity Well and unleash Big Bang on Ouroboros!' },
    { kind: 'lantern', x: 385, y: 610 },
    { kind: 'rune', x: 1625, y: 265, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'cosmicTear', x: 325, y: 586 },
    { kind: 'mana', x: 750, y: 450 }, { kind: 'diamond', x: 1110, y: 335 },
    { kind: 'egg', dragonType: 'infinity', x: 1670, y: 242 },
    { kind: 'ingredient', item: 'cosmicTear', x: 1560, y: 240 },
    { kind: 'ingredient', item: 'dragonScale', x: 1615, y: 240 },
    { kind: 'mana', x: 2150, y: 420 }, { kind: 'diamond', x: 2510, y: 565 }
  ],
  enemies: [
    { kind: 'solarSeraph', x: 1100, y: 295, minX: 970, maxX: 1240, hp: 20 },
    { kind: 'eclipseStalker', x: 1640, y: 560, minX: 1440, maxX: 1860, hp: 20 },
    { kind: 'solarSeraph', x: 2150, y: 370, minX: 2030, maxX: 2270, hp: 20 }
  ],
  miniBoss: {
    name: 'Ouroboros, The Cosmic Eternal',
    x: 2890, y: 552, minX: 2560, maxX: 3140, maxHp: 175, color: '#5ef2ff', spread: 8, isFinalBoss: true, isChapter6Boss: true
  },
  portal: { x: 3220, y: 545, nextLevel: 'victory', label: 'Transcend the Astral Singularity (Chapter 6 Finale)' }
};

// Append Chapter 6 realms to LEVEL_ORDER
['level18', 'level19', 'level20'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 17 -> Level 18
if (LEVELS.level17 && LEVELS.level17.portal) {
  LEVELS.level17.portal.nextLevel = 'level18';
  LEVELS.level17.portal.label = 'Enter Chapter 6: Event Horizon Reach (Level 18)';
}