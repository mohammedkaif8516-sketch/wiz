'use strict';

// =========================================================================
// CHAPTER 8 DATA: INGREDIENTS, POTIONS, DESERT DRAGONS & LEVELS 24–26
// =========================================================================

// 1. New Chapter 8 Ingredients
Object.assign(INGREDIENTS, {
  sunstoneShard: { id: 'sunstoneShard', name: 'Sunstone Shard', color: '#ffca28', cost: 20, desc: 'Warm nocturnal crystal from the Whispering Dunes.' },
  oasisLotus:    { id: 'oasisLotus',    name: 'Oasis Lotus',    color: '#26c6da', cost: 20, desc: 'Glowing desert bloom from the Sunken Sun.' },
  pharaohAmber:  { id: 'pharaohAmber',  name: 'Pharaoh Amber',  color: '#ff8f00', cost: 22, desc: 'Ancient golden resin from the Pharaoh\'s Zenith.' }
});

// 2. New Chapter 8 Potions
POTION_RECIPES.push(
  {
    id: 'duneBrew', name: 'Dune Brew', color: '#ffca28',
    ingredients: ['sunstoneShard', 'moonDew'],
    desc: 'Hatches Dune Dragon Eggs, or sip for 40s Speed & Storm Jump.'
  },
  {
    id: 'scarabTonic', name: 'Scarab Tonic', color: '#ff8f00',
    ingredients: ['pharaohAmber', 'fireBlossom'],
    desc: 'Hatches Scarab Dragon Eggs, or sip for +Spell Power (50s) & Frost Shield.'
  },
  {
    id: 'oasisDraft', name: 'Oasis Draft', color: '#26c6da',
    ingredients: ['oasisLotus', 'glowmoss'],
    desc: 'Hatches Oasis Dragon Eggs, or sip for +5 Hearts & Full Mana.'
  },
  {
    id: 'pharaohElixir', name: 'Pharaoh Elixir', color: '#ffe57f',
    ingredients: ['dragonScale', 'sunstoneShard', 'pharaohAmber'],
    desc: 'Legendary! Hatches Pharaoh Eggs, or Full Restore + 22s Aura + Strike.'
  }
);

// 3. New Chapter 8 Desert-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  dune: {
    id: 'dune', name: 'Sirocco', title: 'Dune Dragon', role: 'offensive',
    color: '#f5b82e', belly: '#fff2c2', horn: 'curved', pattern: 'swirls',
    hatchPotion: 'duneBrew', eggGold: 58, eggDiamonds: 4,
    fireRate: 1.7, strikeDmg: 15,
    abilityName: 'Sandstorm Vortex [Desert]',
    abilityDesc: 'Slows foes on hit! [X] 5 piercing sand bolts & stuns foes (2.5s).'
  },
  scarab: {
    id: 'scarab', name: 'Kheprion', title: 'Scarab Dragon', role: 'offensive',
    color: '#ff9100', belly: '#ffe0b2', horn: 'crystal', pattern: 'facets',
    hatchPotion: 'scarabTonic', eggGold: 58, eggDiamonds: 4,
    fireRate: 1.4, strikeDmg: 13,
    abilityName: 'Gilded Swarm [Desert]',
    abilityDesc: 'Rapid golden bolts! [X] 8 homing bolts + +15 Gold & Frost Shield.'
  },
  oasis: {
    id: 'oasis', name: 'Miraj', title: 'Oasis Dragon', role: 'offensive',
    color: '#18d8e8', belly: '#d4fcff', horn: 'crescent', pattern: 'moons',
    hatchPotion: 'oasisDraft', eggGold: 60, eggDiamonds: 5,
    fireRate: 1.55, strikeDmg: 15,
    abilityName: 'Oasis Surge [Desert]',
    abilityDesc: 'Piercing oasis lances! [X] 6 piercing lances + +3 Hearts & +35 Mana.'
  },
  pharaoh: {
    id: 'pharaoh', name: 'Ra-Sol', title: 'Pharaoh Dragon', role: 'offensive',
    color: '#ffd740', belly: '#ffffff', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'pharaohElixir', eggGold: 0, eggDiamonds: 14,
    fireRate: 1.15, strikeDmg: 24,
    abilityName: 'Solar Judgment [Legendary]',
    abilityDesc: 'Stun + burn + mana beams! [X] 11-ray burst, +4 Hearts, Shield & 4.5s Stun.'
  }
});

// 4. Chapter 8 Realms (Levels 24–26)
LEVELS.level24 = {
  id: 'level24',
  chapter: 8,
  name: 'Level 24: Whispering Dunes',
  zone: 'dunes',
  desc: 'Chapter 8 begins! Ride golden Dune Spirals, evade Sandstalkers, and claim the Dune Dragon Egg.',
  width: 3300,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'dunes' },
    { x: 380, y: 365, w: 230, h: 24, style: 'dunes' },
    { x: 740, y: 490, w: 250, h: 26, style: 'dunes' },
    { x: 1150, y: 390, w: 250, h: 26, style: 'dunes' },
    { x: 1520, y: 610, w: 560, h: 190, style: 'dunes' },
    { x: 1660, y: 300, w: 260, h: 24, style: 'dunes' },
    { x: 2220, y: 475, w: 240, h: 26, style: 'dunes' },
    { x: 2560, y: 610, w: 740, h: 190, style: 'dunes' }
  ],
  duneSpirals: [
    { x: 485, y: 595, boost: -750 },
    { x: 1055, y: 515, boost: -720 },
    { x: 1605, y: 595, boost: -770 },
    { x: 2125, y: 535, boost: -730 }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 685, w: 980, h: 115 },
    { x: 2080, y: 685, w: 480, h: 115 }
  ],
  checkpoints: [
    { id: 'l24_cp1', x: 1555, y: 610 },
    { id: 'l24_cp2', x: 2625, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 8! Step into golden Dune Spirals to launch skyward with a 4s Speed Boost!' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1785, y: 300, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'sunstoneShard', x: 310, y: 586 },
    { kind: 'gold', x: 435, y: 325 }, { kind: 'egg', dragonType: 'dune', x: 525, y: 342 },
    { kind: 'mana', x: 865, y: 450 }, { kind: 'ingredient', item: 'sunstoneShard', x: 925, y: 465 },
    { kind: 'diamond', x: 1275, y: 345 },
    { kind: 'ingredient', item: 'oasisLotus', x: 1735, y: 276 },
    { kind: 'egg', dragonType: 'oasis', x: 1845, y: 278 },
    { kind: 'mana', x: 2320, y: 435 }, { kind: 'diamond', x: 2400, y: 430 }
  ],
  enemies: [
    { kind: 'sandStalker', x: 855, y: 470, minX: 755, maxX: 975, hp: 25 },
    { kind: 'sandStalker', x: 1275, y: 370, minX: 1165, maxX: 1385, hp: 25 },
    { kind: 'scarabSentinel', x: 1825, y: 590, minX: 1640, maxX: 2040, hp: 28 },
    { kind: 'sandStalker', x: 2335, y: 455, minX: 2235, maxX: 2445, hp: 26 }
  ],
  miniBoss: {
    name: 'Anubis-Rex, The Dune Warden',
    x: 2920, y: 556, minX: 2660, maxX: 3160, maxHp: 265, color: '#ffca28', spread: 8
  },
  portal: { x: 3225, y: 545, nextLevel: 'level25', label: 'Enter Temple of the Sunken Sun (Level 25)' }
};

LEVELS.level25 = {
  id: 'level25',
  chapter: 8,
  name: 'Level 25: Temple of the Sunken Sun',
  zone: 'temple',
  desc: 'Dune Spirals, Phase Platforms, Warp Pads, Scarab Sentinels, and the Scarab Dragon Egg.',
  width: 3350,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'temple' },
    { x: 740, y: 495, w: 230, h: 24, style: 'temple', phase: true, phaseOffset: 0.0 },
    { x: 1110, y: 390, w: 250, h: 26, style: 'temple' },
    { x: 1480, y: 580, w: 560, h: 220, style: 'temple' },
    { x: 1610, y: 275, w: 280, h: 24, style: 'temple' },
    { x: 2180, y: 460, w: 230, h: 24, style: 'temple', phase: true, phaseOffset: 1.6 },
    { x: 2510, y: 610, w: 840, h: 190, style: 'temple' }
  ],
  duneSpirals: [
    { x: 495, y: 595, boost: -730 },
    { x: 2010, y: 565, boost: -730 }
  ],
  warpPads: [
    { id: 'w25_a', x: 1540, y: 580, toX: 1660, toY: 275, label: 'Warp to Sun Vault' },
    { id: 'w25_b', x: 1840, y: 275, toX: 1940, toY: 580, label: 'Warp to East Hall' }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 1970, h: 90 }
  ],
  checkpoints: [
    { id: 'l25_cp1', x: 1505, y: 580 },
    { id: 'l25_cp2', x: 2575, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Scarab Sentinels have thick gilded shells! Use piercing lances or Sirocco\'s Sandstorm Vortex.' },
    { kind: 'lantern', x: 410, y: 610 },
    { kind: 'rune', x: 1745, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'pharaohAmber', x: 330, y: 586 },
    { kind: 'gold', x: 855, y: 455 }, { kind: 'mana', x: 1235, y: 350 },
    { kind: 'egg', dragonType: 'scarab', x: 1785, y: 252 },
    { kind: 'ingredient', item: 'pharaohAmber', x: 1690, y: 250 },
    { kind: 'diamond', x: 2295, y: 415 }, { kind: 'ingredient', item: 'dragonScale', x: 2640, y: 586 }
  ],
  enemies: [
    { kind: 'scarabSentinel', x: 1225, y: 370, minX: 1125, maxX: 1345, hp: 29 },
    { kind: 'scarabSentinel', x: 1775, y: 560, minX: 1590, maxX: 1980, hp: 30 },
    { kind: 'sandStalker', x: 2295, y: 440, minX: 2195, maxX: 2395, hp: 28 }
  ],
  miniBoss: {
    name: 'Khepri, The Solar Scarab',
    x: 2950, y: 550, minX: 2650, maxX: 3190, maxHp: 285, color: '#ff8f00', spread: 8
  },
  portal: { x: 3275, y: 545, nextLevel: 'level26', label: 'Ascend to The Pharaoh\'s Zenith (Level 26)' }
};

LEVELS.level26 = {
  id: 'level26',
  chapter: 8,
  name: 'Level 26: The Pharaoh\'s Zenith',
  zone: 'pharaoh',
  desc: 'Chapter 8 Grand Finale! Claim the Legendary Pharaoh Egg and defeat Ozymandias, The Eternal Mirage!',
  width: 3400,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'pharaoh' },
    { x: 710, y: 485, w: 230, h: 24, style: 'pharaoh', phase: true, phaseOffset: 0.0 },
    { x: 1080, y: 375, w: 250, h: 26, style: 'pharaoh' },
    { x: 1450, y: 580, w: 560, h: 220, style: 'pharaoh' },
    { x: 1590, y: 265, w: 290, h: 24, style: 'pharaoh' },
    { x: 2150, y: 460, w: 230, h: 24, style: 'pharaoh', phase: true, phaseOffset: 1.5 },
    { x: 2480, y: 610, w: 920, h: 190, style: 'pharaoh' }
  ],
  duneSpirals: [
    { x: 460, y: 595, boost: -740 },
    { x: 1515, y: 565, boost: -780 }
  ],
  auroraStreams: [
    { x: 1995, y: 455, w: 165, h: 95, vx: 430, vy: -120 }
  ],
  gravityWells: [
    { x: 960, y: 280, w: 150, h: 260 }
  ],
  chronoFields: [
    { x: 2660, y: 415, w: 430, h: 205 }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 1980, h: 90 }
  ],
  checkpoints: [
    { id: 'l26_cp1', x: 1485, y: 580 },
    { id: 'l26_cp2', x: 2555, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'The Pharaoh\'s Zenith! Claim the Pharaoh Egg above the Dune Spiral and unleash Solar Judgment!' },
    { kind: 'lantern', x: 375, y: 610 },
    { kind: 'rune', x: 1725, y: 265, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'pharaohAmber', x: 325, y: 586 },
    { kind: 'mana', x: 825, y: 445 }, { kind: 'diamond', x: 1205, y: 330 },
    { kind: 'egg', dragonType: 'pharaoh', x: 1775, y: 242 },
    { kind: 'ingredient', item: 'oasisLotus', x: 1665, y: 240 },
    { kind: 'ingredient', item: 'dragonScale', x: 1720, y: 240 },
    { kind: 'mana', x: 2265, y: 420 }, { kind: 'diamond', x: 2620, y: 565 }
  ],
  enemies: [
    { kind: 'sandStalker', x: 1195, y: 355, minX: 1095, maxX: 1315, hp: 30 },
    { kind: 'scarabSentinel', x: 1745, y: 560, minX: 1550, maxX: 1960, hp: 32 },
    { kind: 'sandStalker', x: 2265, y: 440, minX: 2165, maxX: 2365, hp: 30 }
  ],
  miniBoss: {
    name: 'Ozymandias, The Eternal Mirage',
    x: 3000, y: 552, minX: 2660, maxX: 3240, maxHp: 320, color: '#ffd740', spread: 9, isFinalBoss: true, isChapter8Boss: true
  },
  portal: { x: 3320, y: 545, nextLevel: 'victory', label: 'Claim the Gilded Crown (Chapter 8 Finale)' }
};

// Append Chapter 8 realms to LEVEL_ORDER
['level24', 'level25', 'level26'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 23 -> Level 24
if (LEVELS.level23 && LEVELS.level23.portal) {
  LEVELS.level23.portal.nextLevel = 'level24';
  LEVELS.level23.portal.label = 'Enter Chapter 8: Whispering Dunes (Level 24)';
}