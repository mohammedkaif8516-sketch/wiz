'use strict';

// =========================================================================
// CHAPTER 15 DATA: THE ASTRAL ZENITH (FINAL 5 LEVELS: 53–57, ULTIMATE TIER)
// =========================================================================

// 1. New Chapter 15 Ingredients
Object.assign(INGREDIENTS, {
  astralEssence: { id: 'astralEssence', name: 'Astral Essence',  color: '#7cf7ff', cost: 62, desc: 'Pure starlight condensate from Starlight Ascent.' },
  zenithCrystal: { id: 'zenithCrystal', name: 'Zenith Crystal',  color: '#ffe57f', cost: 66, desc: 'Prismatic apex shard from The Prism Vaults.' },
  apexCrownDust: { id: 'apexCrownDust', name: 'Apex Crown-Dust', color: '#ff85d0', cost: 70, desc: 'Celestial gold-rose dust from The Astral Apex.' }
});

// 2. New Chapter 15 Potions
POTION_RECIPES.push(
  {
    id: 'starlightBrew', name: 'Starlight Brew', color: '#7cf7ff',
    ingredients: ['astralEssence', 'moonDew'],
    desc: 'Hatches Starlight Eggs, or sip for +Spell Power (85s) & Frost Shield.'
  },
  {
    id: 'nebulonTonic', name: 'Nebulon Tonic', color: '#ffe57f',
    ingredients: ['zenithCrystal', 'glowmoss'],
    desc: 'Hatches Nebulon Eggs, or sip for Full HP, Full Mana & 25s Cloak.'
  },
  {
    id: 'celestialDraft', name: 'Celestial Draft', color: '#ff85d0',
    ingredients: ['apexCrownDust', 'astralEssence'],
    desc: 'Hatches Celestial Eggs, or sip for 75s Speed, Glide & 25s Time Slow.'
  },
  {
    id: 'astralApexElixir', name: 'Astral Apex Elixir', color: '#ffffff',
    ingredients: ['dragonScale', 'zenithCrystal', 'apexCrownDust'],
    desc: 'Ultimate! Hatches Astral Apex Egg, or Full Restore + 50s Aura + Overdrive.'
  }
);

// 3. New Chapter 15 Zenith-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  starlight: {
    id: 'starlight', name: 'Luminary', title: 'Starlight Dragon', role: 'offensive',
    color: '#6ef2ff', belly: '#e8fdff', horn: 'crystal', pattern: 'facets',
    hatchPotion: 'starlightBrew', eggGold: 360, eggDiamonds: 10,
    fireRate: 1.3, strikeDmg: 52,
    abilityName: 'Starlight Cascade [Zenith]',
    abilityDesc: 'Piercing star-lances! [X] 12 lances + slows foes & +40 Gold.'
  },
  nebulon: {
    id: 'nebulon', name: 'Aetheris', title: 'Nebulon Dragon', role: 'offensive',
    color: '#ffd740', belly: '#fff9d6', horn: 'crescent', pattern: 'swirls',
    hatchPotion: 'nebulonTonic', eggGold: 400, eggDiamonds: 11,
    fireRate: 1.05, strikeDmg: 50,
    abilityName: 'Nebula Convergence [Zenith]',
    abilityDesc: 'Homing golden stars! [X] 15 homing stars + Shield & +75 Mana.'
  },
  celestial: {
    id: 'celestial', name: 'Seraphim', title: 'Celestial Dragon', role: 'offensive',
    color: '#ff77c8', belly: '#ffe0f2', horn: 'bolt', pattern: 'moons',
    hatchPotion: 'celestialDraft', eggGold: 440, eggDiamonds: 12,
    fireRate: 1.15, strikeDmg: 58,
    abilityName: 'Seraphic Judgment [Zenith]',
    abilityDesc: 'Piercing radiant arcs! [X] 13 arcs + +6 Hearts & 5.5s Stun.'
  },
  astralApex: {
    id: 'astralApex', name: 'Aurelius-X', title: 'Astral Apex Dragon', role: 'offensive',
    color: '#ffffff', belly: '#7cf7ff', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'astralApexElixir', eggGold: 0, eggDiamonds: 36,
    fireRate: 0.75, strikeDmg: 90,
    abilityName: 'Astral Singularity [Ultimate]',
    abilityDesc: 'Omni-zenith beams! [X] 24-ray burst, Full Restore, Shield & 8s Freeze.'
  }
});

// 4. Chapter 15 Realms (5 Levels: 53–57)
LEVELS.level53 = {
  id: 'level53',
  chapter: 15,
  name: 'Level 53: Starlight Ascent',
  zone: 'astralzenith',
  desc: 'Final Chapter begins! Fly through Zenith Gates for +2 Hearts, +40 Mana & +35G, and claim the Starlight Egg.',
  width: 3650,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 560, h: 190, style: 'astralzenith' },
    { x: 380, y: 350, w: 230, h: 24, style: 'astralzenith' },
    { x: 820, y: 485, w: 260, h: 26, style: 'astralzenith' },
    { x: 1240, y: 380, w: 260, h: 26, style: 'astralzenith' },
    { x: 1650, y: 610, w: 580, h: 190, style: 'astralzenith' },
    { x: 1780, y: 290, w: 260, h: 24, style: 'astralzenith' },
    { x: 2410, y: 470, w: 250, h: 26, style: 'astralzenith' },
    { x: 2770, y: 610, w: 880, h: 190, style: 'astralzenith' }
  ],
  zenithGates: [
    { id: 'zg53_1', x: 485, y: 545, vx: 450, vy: -710 },
    { id: 'zg53_2', x: 1130, y: 455, vx: 490, vy: -550 },
    { id: 'zg53_3', x: 1720, y: 545, vx: 260, vy: -770 },
    { id: 'zg53_4', x: 2295, y: 495, vx: 490, vy: -540 }
  ],
  relicPedestals: [
    { id: 'rp53_1', x: 2850, y: 610, offer: 'calderaHeart' }
  ],
  climbables: [],
  waterZones: [
    { x: 560, y: 685, w: 1090, h: 115 },
    { x: 2230, y: 685, w: 540, h: 115 }
  ],
  checkpoints: [
    { id: 'l53_cp1', x: 1680, y: 610 },
    { id: 'l53_cp2', x: 2810, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Final Chapter 15! Jump through Zenith Gates for +2 Hearts, +40 Mana & +35 Gold!' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1910, y: 290, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'astralEssence', x: 310, y: 586 },
    { kind: 'gold', x: 435, y: 310 }, { kind: 'egg', dragonType: 'starlight', x: 525, y: 328 },
    { kind: 'mana', x: 950, y: 445 }, { kind: 'ingredient', item: 'astralEssence', x: 1010, y: 460 },
    { kind: 'diamond', x: 1370, y: 335 },
    { kind: 'ingredient', item: 'zenithCrystal', x: 1855, y: 266 },
    { kind: 'gold', x: 1955, y: 250 },
    { kind: 'mana', x: 2520, y: 430 }, { kind: 'diamond', x: 2600, y: 425 }
  ],
  enemies: [
    { kind: 'voidSeraph', x: 940, y: 400, minX: 820, maxX: 1080, hp: 225 },
    { kind: 'astralColossus', x: 1370, y: 360, minX: 1255, maxX: 1485, hp: 260 },
    { kind: 'zenithTurret', x: 1970, y: 570, minX: 1965, maxX: 1975, hp: 230 },
    { kind: 'voidSeraph', x: 2535, y: 390, minX: 2400, maxX: 2660, hp: 235 }
  ],
  miniBoss: {
    name: 'Aetherion, The Starlight Warden',
    x: 3230, y: 554, minX: 2910, maxX: 3510, maxHp: 3200, color: '#7cf7ff', spread: 16
  },
  portal: { x: 3580, y: 545, nextLevel: 'level54', label: 'Enter The Prism Vaults (Level 54)' }
};

LEVELS.level54 = {
  id: 'level54',
  chapter: 15,
  name: 'Level 54: The Prism Vaults',
  zone: 'prismvault',
  desc: 'Phase bridges, Zenith Turrets, Astral Colossi, and the Nebulon Dragon Egg.',
  width: 3700,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'astralzenith' },
    { x: 790, y: 495, w: 230, h: 24, style: 'astralzenith', phase: true, phaseOffset: 0.0 },
    { x: 1190, y: 390, w: 260, h: 26, style: 'astralzenith' },
    { x: 1600, y: 580, w: 580, h: 220, style: 'astralzenith' },
    { x: 1740, y: 275, w: 280, h: 24, style: 'astralzenith' },
    { x: 2370, y: 460, w: 230, h: 24, style: 'astralzenith', phase: true, phaseOffset: 1.5 },
    { x: 2720, y: 610, w: 980, h: 190, style: 'astralzenith' }
  ],
  zenithGates: [
    { id: 'zg54_1', x: 495, y: 545, vx: 510, vy: -520 },
    { id: 'zg54_2', x: 1670, y: 515, vx: 260, vy: -760 },
    { id: 'zg54_3', x: 2245, y: 485, vx: 490, vy: -510 }
  ],
  relicPedestals: [
    { id: 'rp54_1', x: 2810, y: 610, offer: 'chronoCore' }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 2180, h: 90 }
  ],
  checkpoints: [
    { id: 'l54_cp1', x: 1630, y: 580 },
    { id: 'l54_cp2', x: 2765, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Zenith Turrets fire 4-way starlight spreads! Freeze or burst them before crossing.' },
    { kind: 'lantern', x: 410, y: 610 },
    { kind: 'rune', x: 1875, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'zenithCrystal', x: 330, y: 586 },
    { kind: 'gold', x: 905, y: 455 }, { kind: 'mana', x: 1320, y: 350 },
    { kind: 'egg', dragonType: 'nebulon', x: 1915, y: 252 },
    { kind: 'ingredient', item: 'zenithCrystal', x: 1820, y: 250 },
    { kind: 'diamond', x: 2485, y: 415 }, { kind: 'gold', x: 2880, y: 586 }
  ],
  enemies: [
    { kind: 'zenithTurret', x: 1320, y: 350, minX: 1315, maxX: 1325, hp: 245 },
    { kind: 'astralColossus', x: 1920, y: 560, minX: 1720, maxX: 2130, hp: 280 },
    { kind: 'voidSeraph', x: 2485, y: 375, minX: 2360, maxX: 2610, hp: 250 }
  ],
  miniBoss: {
    name: 'Valkyra-Prime, The Prism Empress',
    x: 3260, y: 550, minX: 2910, maxX: 3540, maxHp: 3400, color: '#ffe57f', spread: 16
  },
  portal: { x: 3630, y: 545, nextLevel: 'level55', label: 'Enter Nexus of Eternity (Level 55)' }
};

LEVELS.level55 = {
  id: 'level55',
  chapter: 15,
  name: 'Level 55: Nexus of Eternity',
  zone: 'astralzenith',
  desc: 'Gravity Wells, Zenith Gates, the 500G Zenith Crown Pedestal, and the Celestial Dragon Egg.',
  width: 3700,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'astralzenith' },
    { x: 760, y: 460, w: 250, h: 26, style: 'astralzenith' },
    { x: 1180, y: 350, w: 260, h: 26, style: 'astralzenith' },
    { x: 1600, y: 580, w: 580, h: 220, style: 'astralzenith' },
    { x: 1740, y: 260, w: 290, h: 24, style: 'astralzenith' },
    { x: 2360, y: 450, w: 250, h: 26, style: 'astralzenith' },
    { x: 2720, y: 610, w: 980, h: 190, style: 'astralzenith' }
  ],
  gravityWells: [
    { x: 550, y: 280, w: 185, h: 310 },
    { x: 1640, y: 240, w: 185, h: 340 }
  ],
  zenithGates: [
    { id: 'zg55_1', x: 1080, y: 430, vx: 490, vy: -520 },
    { id: 'zg55_2', x: 2245, y: 500, vx: 490, vy: -520 }
  ],
  relicPedestals: [
    { id: 'rp55_1', x: 2810, y: 610, offer: 'zenithCrown' }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 710, w: 2200, h: 90 }
  ],
  checkpoints: [
    { id: 'l55_cp1', x: 1630, y: 580 },
    { id: 'l55_cp2', x: 2765, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Zenith Crown (500G) grants Full Restore + 90s Power + 75s Overdrive + 25s Cloak & Time Slow!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1880, y: 260, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'apexCrownDust', x: 325, y: 586 },
    { kind: 'gold', x: 885, y: 420 }, { kind: 'mana', x: 1310, y: 310 },
    { kind: 'egg', dragonType: 'celestial', x: 1930, y: 236 },
    { kind: 'ingredient', item: 'apexCrownDust', x: 1835, y: 235 },
    { kind: 'diamond', x: 2485, y: 405 }, { kind: 'gold', x: 2880, y: 586 }
  ],
  enemies: [
    { kind: 'astralColossus', x: 885, y: 440, minX: 775, maxX: 995, hp: 290 },
    { kind: 'zenithTurret', x: 1310, y: 310, minX: 1305, maxX: 1315, hp: 260 },
    { kind: 'astralColossus', x: 1920, y: 560, minX: 1720, maxX: 2130, hp: 300 },
    { kind: 'voidSeraph', x: 2485, y: 365, minX: 2360, maxX: 2610, hp: 265 }
  ],
  miniBoss: {
    name: 'Chronos-Omega, Keeper of Aeons',
    x: 3260, y: 550, minX: 2910, maxX: 3540, maxHp: 3650, color: '#ff85d0', spread: 17
  },
  portal: { x: 3630, y: 545, nextLevel: 'level56', label: 'Ascend The Infinite Spire (Level 56)' }
};

LEVELS.level56 = {
  id: 'level56',
  chapter: 15,
  name: 'Level 56: The Infinite Spire',
  zone: 'prismvault',
  desc: 'Singularity Slingshots, Chrono Fields, Astral Colossi, and Zenith Turrets.',
  width: 3750,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 520, h: 190, style: 'astralzenith' },
    { x: 780, y: 485, w: 240, h: 24, style: 'astralzenith', phase: true, phaseOffset: 0.0 },
    { x: 1200, y: 380, w: 260, h: 26, style: 'astralzenith' },
    { x: 1610, y: 580, w: 580, h: 220, style: 'astralzenith' },
    { x: 1750, y: 265, w: 290, h: 24, style: 'astralzenith' },
    { x: 2400, y: 460, w: 240, h: 24, style: 'astralzenith', phase: true, phaseOffset: 1.5 },
    { x: 2760, y: 610, w: 990, h: 190, style: 'astralzenith' }
  ],
  slingshots: [
    { x: 600, y: 510, vx: 530, vy: -510 },
    { x: 2280, y: 485, vx: 520, vy: -500 }
  ],
  zenithGates: [
    { id: 'zg56_1', x: 1680, y: 515, vx: 260, vy: -770 }
  ],
  chronoFields: [
    { x: 2940, y: 410, w: 460, h: 210 }
  ],
  relicPedestals: [
    { id: 'rp56_1', x: 2850, y: 610, offer: 'calderaHeart' }
  ],
  climbables: [],
  waterZones: [
    { x: 520, y: 710, w: 2240, h: 90 }
  ],
  checkpoints: [
    { id: 'l56_cp1', x: 1640, y: 580 },
    { id: 'l56_cp2', x: 2805, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Solis-Aeterna unleashes 17-shot twin-star fans—use the Chrono Field to counter!' },
    { kind: 'lantern', x: 400, y: 610 },
    { kind: 'rune', x: 1895, y: 265, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'astralEssence', x: 325, y: 586 },
    { kind: 'gold', x: 900, y: 445 }, { kind: 'mana', x: 1330, y: 340 },
    { kind: 'diamond', x: 1895, y: 220 }, { kind: 'ingredient', item: 'apexCrownDust', x: 1820, y: 240 },
    { kind: 'gold', x: 2520, y: 420 }, { kind: 'ingredient', item: 'dragonScale', x: 2920, y: 586 }
  ],
  enemies: [
    { kind: 'voidSeraph', x: 1330, y: 300, minX: 1200, maxX: 1460, hp: 280 },
    { kind: 'zenithTurret', x: 1880, y: 540, minX: 1875, maxX: 1885, hp: 275 },
    { kind: 'astralColossus', x: 2010, y: 560, minX: 1740, maxX: 2150, hp: 315 },
    { kind: 'voidSeraph', x: 2520, y: 375, minX: 2390, maxX: 2640, hp: 285 }
  ],
  miniBoss: {
    name: 'Solis-Aeterna, Twin Star',
    x: 3310, y: 550, minX: 2950, maxX: 3590, maxHp: 3900, color: '#7cf7ff', spread: 17
  },
  portal: { x: 3680, y: 545, nextLevel: 'level57', label: 'Ascend to The Astral Apex (True Grand Finale)' }
};

LEVELS.level57 = {
  id: 'level57',
  chapter: 15,
  name: 'Level 57: The Astral Apex',
  zone: 'astralapex',
  desc: 'True Grand Finale! Claim the Astral Apex Egg and defeat Aurelius-Prime, Sovereign of the Astral Zenith!',
  width: 3800,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'astralzenith' },
    { x: 780, y: 485, w: 230, h: 24, style: 'astralzenith', phase: true, phaseOffset: 0.0 },
    { x: 1190, y: 375, w: 250, h: 26, style: 'astralzenith' },
    { x: 1610, y: 580, w: 580, h: 220, style: 'astralzenith' },
    { x: 1750, y: 255, w: 300, h: 24, style: 'astralzenith' },
    { x: 2400, y: 460, w: 230, h: 24, style: 'astralzenith', phase: true, phaseOffset: 1.5 },
    { x: 2770, y: 610, w: 1030, h: 190, style: 'astralzenith' }
  ],
  zenithGates: [
    { id: 'zg57_1', x: 460, y: 545, vx: 520, vy: -520 },
    { id: 'zg57_2', x: 1680, y: 515, vx: 260, vy: -780 }
  ],
  slingshots: [
    { x: 1080, y: 410, vx: 520, vy: -490 }
  ],
  auroraStreams: [
    { x: 2200, y: 455, w: 205, h: 95, vx: 450, vy: -120 }
  ],
  chronoFields: [
    { x: 2980, y: 410, w: 470, h: 210 }
  ],
  relicPedestals: [
    { id: 'rp57_1', x: 2885, y: 610, offer: 'zenithCrown' }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 2270, h: 90 }
  ],
  checkpoints: [
    { id: 'l57_cp1', x: 1645, y: 580 },
    { id: 'l57_cp2', x: 2835, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'The Astral Apex! Claim Aurelius-X\'s Egg above the Zenith Gate and activate Zenith Crown!' },
    { kind: 'lantern', x: 375, y: 610 },
    { kind: 'rune', x: 1895, y: 255, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'apexCrownDust', x: 325, y: 586 },
    { kind: 'mana', x: 895, y: 445 }, { kind: 'diamond', x: 1315, y: 330 },
    { kind: 'egg', dragonType: 'astralApex', x: 1950, y: 232 },
    { kind: 'ingredient', item: 'zenithCrystal', x: 1835, y: 230 },
    { kind: 'ingredient', item: 'dragonScale', x: 1890, y: 230 },
    { kind: 'mana', x: 2515, y: 420 }, { kind: 'diamond', x: 2935, y: 565 }
  ],
  enemies: [
    { kind: 'zenithTurret', x: 1315, y: 335, minX: 1310, maxX: 1320, hp: 295 },
    { kind: 'astralColossus', x: 1930, y: 560, minX: 1720, maxX: 2140, hp: 340 },
    { kind: 'voidSeraph', x: 2515, y: 375, minX: 2390, maxX: 2640, hp: 300 }
  ],
  miniBoss: {
    name: 'Aurelius-Prime, Sovereign of the Astral Zenith',
    x: 3360, y: 550, minX: 2990, maxX: 3640, maxHp: 4400, color: '#ffffff', spread: 18, isFinalBoss: true, isChapter15Boss: true
  },
  portal: { x: 3730, y: 545, nextLevel: 'victory', label: 'Ascend Beyond the Stars (True Grand Finale)' }
};

// Append Chapter 15 realms to LEVEL_ORDER
['level53', 'level54', 'level55', 'level56', 'level57'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 52 -> Level 53
if (LEVELS.level52 && LEVELS.level52.portal) {
  LEVELS.level52.portal.nextLevel = 'level53';
  LEVELS.level52.portal.label = 'Enter Final Chapter 15: Starlight Ascent (Level 53)';
}