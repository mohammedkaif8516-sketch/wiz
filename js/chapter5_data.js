'use strict';

// =========================================================================
// CHAPTER 5 DATA: INGREDIENTS, POTIONS, ASCENDANT DRAGONS & LEVELS 15–17
// =========================================================================

// 1. New Chapter 5 Ingredients
Object.assign(INGREDIENTS, {
  dreamPetal: { id: 'dreamPetal', name: 'Dream Petal',     color: '#b388ff', cost: 14, desc: 'Weightless twilight bloom from the Whispering Mirage.' },
  prismShard: { id: 'prismShard', name: 'Prism Shard',     color: '#7cf7ff', cost: 14, desc: 'Refracted crystal sliver from the Shattered Prism.' },
  heartSap:   { id: 'heartSap',   name: 'World Heart Sap', color: '#7dff9b', cost: 16, desc: 'Pure golden-emerald sap from the World Heart Nexus.' }
});

// 2. New Chapter 5 Potions
POTION_RECIPES.push(
  {
    id: 'dreamTonic', name: 'Dream Tonic', color: '#b388ff',
    ingredients: ['dreamPetal', 'moonDew'],
    desc: 'Hatches Dream Dragon Eggs, or sip for Full Mana & 10s Dream Cloak.'
  },
  {
    id: 'prismBrew', name: 'Prism Brew', color: '#7cf7ff',
    ingredients: ['prismShard', 'glowmoss'],
    desc: 'Hatches Prism Dragon Eggs, or sip for +Spell Power (40s) & Frost Shield.'
  },
  {
    id: 'voidDraft', name: 'Void Draft', color: '#9c6bff',
    ingredients: ['dreamPetal', 'prismShard'],
    desc: 'Hatches Void Dragon Eggs, or sip for 30s Speed, Storm Jump & Glide.'
  },
  {
    id: 'nexusElixir', name: 'Nexus Elixir', color: '#7dff9b',
    ingredients: ['dragonScale', 'heartSap', 'dreamPetal'],
    desc: 'Legendary! Hatches World Heart Eggs, or Full Restore + 18s Aura + Strike.'
  }
);

// 3. New Chapter 5 Ascendant-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  dream: {
    id: 'dream', name: 'Somnus', title: 'Dream Dragon', role: 'offensive',
    color: '#a87dff', belly: '#ebdbff', horn: 'crescent', pattern: 'moons',
    hatchPotion: 'dreamTonic', eggGold: 40, eggDiamonds: 3,
    fireRate: 1.9, strikeDmg: 9,
    abilityName: 'Dreamweaver Surge [Ascendant]',
    abilityDesc: 'Puts foes to sleep on hit! [X] sleeps all foes (3s) & restores +25 Mana.'
  },
  prism: {
    id: 'prism', name: 'Kaelis', title: 'Prism Dragon', role: 'offensive',
    color: '#6ef2ff', belly: '#e3fdff', horn: 'crystal', pattern: 'facets',
    hatchPotion: 'prismBrew', eggGold: 40, eggDiamonds: 3,
    fireRate: 1.5, strikeDmg: 8,
    abilityName: 'Refraction Nova [Ascendant]',
    abilityDesc: 'Piercing prism beams! [X] fires 6-way Nova + grants Frost Shield.'
  },
  void: {
    id: 'void', name: 'Vortex', title: 'Void Dragon', role: 'offensive',
    color: '#7c4dff', belly: '#d1c4ff', horn: 'bolt', pattern: 'swirls',
    hatchPotion: 'voidDraft', eggGold: 42, eggDiamonds: 3,
    fireRate: 1.65, strikeDmg: 10,
    abilityName: 'Event Horizon [Ascendant]',
    abilityDesc: 'Singularity bolts! [X] fires piercing Vortex & slows enemy shots 70%.'
  },
  worldheart: {
    id: 'worldheart', name: 'Yggdras', title: 'World Heart Dragon', role: 'offensive',
    color: '#6eff9a', belly: '#fff8cc', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'nexusElixir', eggGold: 0, eggDiamonds: 8,
    fireRate: 1.35, strikeDmg: 14,
    abilityName: 'World Tree Awakening [Legendary]',
    abilityDesc: 'Piercing stun + mana bolts! [X] 8-ray burst +3 Hearts, Full Mana & Shield.'
  }
});

// 4. Chapter 5 Realms (Levels 15–17)
LEVELS.level15 = {
  id: 'level15',
  chapter: 5,
  name: 'Level 15: Whispering Mirage',
  zone: 'veil',
  desc: 'Chapter 5 begins! Dash through glowing Dream Mirrors, evade Nightmare Wisps, and claim the Dream Egg.',
  width: 3150,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'veil' },
    { x: 660, y: 510, w: 240, h: 26, style: 'veil' },
    { x: 1030, y: 410, w: 250, h: 26, style: 'veil' },
    { x: 1400, y: 610, w: 580, h: 190, style: 'veil' },
    { x: 1540, y: 330, w: 250, h: 24, style: 'veil' },
    { x: 2080, y: 490, w: 240, h: 26, style: 'veil' },
    { x: 2420, y: 610, w: 730, h: 190, style: 'veil' }
  ],
  dreamMirrors: [
    { x: 470, y: 535, dir: 1 },
    { x: 860, y: 440, dir: 1 },
    { x: 1475, y: 535, dir: 1, upBoost: -520 },
    { x: 1930, y: 535, dir: 1 }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 665, w: 860, h: 135 },
    { x: 1980, y: 665, w: 440, h: 135 }
  ],
  checkpoints: [
    { id: 'l15_cp1', x: 1435, y: 610 },
    { id: 'l15_cp2', x: 2485, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 5! Jump through violet Dream Mirrors to trigger a high-speed Starlight Dash!' },
    { kind: 'lantern', x: 390, y: 610 },
    { kind: 'rune', x: 1665, y: 330, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'dreamPetal', x: 300, y: 586 },
    { kind: 'gold', x: 750, y: 470 }, { kind: 'egg', dragonType: 'dream', x: 810, y: 486 },
    { kind: 'mana', x: 1150, y: 370 }, { kind: 'ingredient', item: 'dreamPetal', x: 1210, y: 386 },
    { kind: 'diamond', x: 1620, y: 285 },
    { kind: 'egg', dragonType: 'void', x: 1715, y: 306 },
    { kind: 'mana', x: 2180, y: 450 }, { kind: 'diamond', x: 2260, y: 445 }
  ],
  enemies: [
    { kind: 'nightmareWisp', x: 780, y: 410, minX: 650, maxX: 930, hp: 12 },
    { kind: 'nightmareWisp', x: 1170, y: 325, minX: 1020, maxX: 1310, hp: 12 },
    { kind: 'starWeaver', x: 1710, y: 495, minX: 1460, maxX: 1940, hp: 13 },
    { kind: 'nightmareWisp', x: 2190, y: 400, minX: 2050, maxX: 2350, hp: 13 }
  ],
  miniBoss: {
    name: 'Morpheus, Weaver of Slumber',
    x: 2770, y: 558, minX: 2520, maxX: 2990, maxHp: 92, color: '#b388ff', spread: 6
  },
  portal: { x: 3065, y: 545, nextLevel: 'level16', label: 'Enter The Shattered Prism (Level 16)' }
};

LEVELS.level16 = {
  id: 'level16',
  chapter: 5,
  name: 'Level 16: The Shattered Prism',
  zone: 'prism',
  desc: 'Dream Mirrors, Gravity Wells, Phase Platforms, Prism Knights, and the Prism Dragon Egg.',
  width: 3200,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'prism' },
    { x: 660, y: 505, w: 220, h: 24, style: 'prism', phase: true, phaseOffset: 0.0 },
    { x: 1000, y: 400, w: 240, h: 26, style: 'prism' },
    { x: 1350, y: 580, w: 560, h: 220, style: 'prism' },
    { x: 1480, y: 285, w: 270, h: 24, style: 'prism' },
    { x: 2020, y: 460, w: 220, h: 24, style: 'prism', phase: true, phaseOffset: 1.6 },
    { x: 2350, y: 610, w: 850, h: 190, style: 'prism' }
  ],
  dreamMirrors: [
    { x: 470, y: 535, dir: 1 },
    { x: 1850, y: 505, dir: 1 }
  ],
  gravityWells: [
    { x: 1380, y: 255, w: 190, h: 325 }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 1810, h: 90 }
  ],
  checkpoints: [
    { id: 'l16_cp1', x: 1385, y: 580 },
    { id: 'l16_cp2', x: 2415, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Prism Knights are heavily armored! Use Sleep/Stun or piercing Prism Beams to shatter them.' },
    { kind: 'lantern', x: 410, y: 610 },
    { kind: 'rune', x: 1610, y: 285, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'prismShard', x: 330, y: 586 },
    { kind: 'gold', x: 770, y: 465 }, { kind: 'mana', x: 1120, y: 360 },
    { kind: 'egg', dragonType: 'prism', x: 1640, y: 262 },
    { kind: 'ingredient', item: 'prismShard', x: 1550, y: 260 },
    { kind: 'diamond', x: 2130, y: 415 }, { kind: 'ingredient', item: 'dragonScale', x: 2480, y: 586 }
  ],
  enemies: [
    { kind: 'prismKnight', x: 1110, y: 380, minX: 1015, maxX: 1225, hp: 14 },
    { kind: 'prismKnight', x: 1650, y: 560, minX: 1440, maxX: 1860, hp: 15 },
    { kind: 'nightmareWisp', x: 2130, y: 380, minX: 2010, maxX: 2250, hp: 14 }
  ],
  miniBoss: {
    name: 'Lumina, The Refracted Crown',
    x: 2790, y: 552, minX: 2520, maxX: 3020, maxHp: 102, color: '#7cf7ff', spread: 6
  },
  portal: { x: 3115, y: 545, nextLevel: 'level17', label: 'Enter The World Heart Nexus (Level 17)' }
};

LEVELS.level17 = {
  id: 'level17',
  chapter: 5,
  name: 'Level 17: The World Heart Nexus',
  zone: 'nexus',
  desc: 'Chapter 5 Grand Finale! Claim the Legendary World Heart Egg and face Eternia, Avatar of the World Tree!',
  width: 3250,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'nexus' },
    { x: 610, y: 490, w: 220, h: 24, style: 'nexus', phase: true, phaseOffset: 0.0 },
    { x: 940, y: 380, w: 240, h: 26, style: 'nexus' },
    { x: 1290, y: 580, w: 560, h: 220, style: 'nexus' },
    { x: 1430, y: 270, w: 280, h: 24, style: 'nexus' },
    { x: 1960, y: 460, w: 220, h: 24, style: 'nexus', phase: true, phaseOffset: 1.5 },
    { x: 2290, y: 610, w: 960, h: 190, style: 'nexus' }
  ],
  dreamMirrors: [
    { x: 445, y: 535, dir: 1 },
    { x: 1790, y: 505, dir: 1 }
  ],
  gravityWells: [
    { x: 1310, y: 245, w: 190, h: 335 }
  ],
  jellyPads: [
    { x: 880, y: 515, boost: -730 }
  ],
  geysers: [
    { x: 1060, y: 380, h: 145, offset: 0.8 }
  ],
  chronoFields: [
    { x: 2500, y: 420, w: 400, h: 200 }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 1790, h: 90 }
  ],
  checkpoints: [
    { id: 'l17_cp1', x: 1330, y: 580 },
    { id: 'l17_cp2', x: 2365, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'The World Heart Nexus! Claim the World Heart Egg above the Gravity Well and unleash World Tree Awakening!' },
    { kind: 'lantern', x: 375, y: 610 },
    { kind: 'rune', x: 1560, y: 270, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'heartSap', x: 325, y: 586 },
    { kind: 'mana', x: 720, y: 450 }, { kind: 'diamond', x: 1060, y: 335 },
    { kind: 'egg', dragonType: 'worldheart', x: 1595, y: 246 },
    { kind: 'ingredient', item: 'heartSap', x: 1495, y: 245 },
    { kind: 'ingredient', item: 'dragonScale', x: 1545, y: 245 },
    { kind: 'mana', x: 2070, y: 420 }, { kind: 'diamond', x: 2430, y: 565 }
  ],
  enemies: [
    { kind: 'nightmareWisp', x: 1040, y: 300, minX: 920, maxX: 1180, hp: 15 },
    { kind: 'prismKnight', x: 1580, y: 560, minX: 1400, maxX: 1800, hp: 16 },
    { kind: 'nightmareWisp', x: 2070, y: 375, minX: 1960, maxX: 2180, hp: 15 }
  ],
  miniBoss: {
    name: 'Eternia, Avatar of the World Tree',
    x: 2810, y: 554, minX: 2490, maxX: 3060, maxHp: 120, color: '#7dff9b', spread: 7, isFinalBoss: true, isChapter5Boss: true
  },
  portal: { x: 3165, y: 545, nextLevel: 'victory', label: 'Ascend as Keeper of the World Heart (Chapter 5 Finale)' }
};

// Append Chapter 5 realms to LEVEL_ORDER
['level15', 'level16', 'level17'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 14 -> Level 15
if (LEVELS.level14 && LEVELS.level14.portal) {
  LEVELS.level14.portal.nextLevel = 'level15';
  LEVELS.level14.portal.label = 'Enter Chapter 5: Whispering Mirage (Level 15)';
}