'use strict';

// =========================================================================
// CHAPTER 4 DATA: INGREDIENTS, POTIONS, MYTHIC DRAGONS & LEVELS 12–14
// =========================================================================

// 1. New Chapter 4 Ingredients
Object.assign(INGREDIENTS, {
  starMetal:    { id: 'starMetal',    name: 'Starmetal Ingot', color: '#ffae42', cost: 12, desc: 'Forged from fallen comets in the Starforged Foundry.' },
  nebulaPollen: { id: 'nebulaPollen', name: 'Nebula Pollen',   color: '#e07bff', cost: 12, desc: 'Shimmering cosmic dust from the Nebula Gardens.' },
  aetherDew:    { id: 'aetherDew',    name: 'Aether Dew',      color: '#6ef2ff', cost: 13, desc: 'Weightless starlight condensation from the Zenith.' }
});

// 2. New Chapter 4 Potions
POTION_RECIPES.push(
  {
    id: 'forgeTonic', name: 'Forge Tonic', color: '#ffae42',
    ingredients: ['starMetal', 'emberCore'],
    desc: 'Hatches Forge Dragon Eggs, or sip for +Spell Power (35s) & Frost Shield.'
  },
  {
    id: 'nebulaNectar', name: 'Nebula Nectar', color: '#e07bff',
    ingredients: ['nebulaPollen', 'moonDew'],
    desc: 'Hatches Nebula Dragon Eggs, or sip for Full Mana + 30s Speed & Glow.'
  },
  {
    id: 'aetherDraft', name: 'Aether Draft', color: '#6ef2ff',
    ingredients: ['aetherDew', 'stormFeather'],
    desc: 'Hatches Aether Dragon Eggs, or sip for 35s Featherfall & Storm Jump.'
  },
  {
    id: 'zenithElixir', name: 'Zenith Elixir', color: '#fff2a6',
    ingredients: ['dragonScale', 'starMetal', 'nebulaPollen'],
    desc: 'Legendary! Hatches Zenith Eggs, or Full Restore + 15s Aura + Instant Strike.'
  }
);

// 3. New Chapter 4 Mythic-Offensive Dragons
Object.assign(DRAGON_TYPES, {
  forge: {
    id: 'forge', name: 'Ferrum', title: 'Forge Dragon', role: 'offensive',
    color: '#ff9636', belly: '#ffe0a3', horn: 'curved', pattern: 'facets',
    hatchPotion: 'forgeTonic', eggGold: 34, eggDiamonds: 2,
    fireRate: 2.1, strikeDmg: 8,
    abilityName: 'Anvil Crash [Mythic]',
    abilityDesc: 'Stuns enemies on hit! [X] slams a 3-way Anvil Crash shockwave.'
  },
  nebula: {
    id: 'nebula', name: 'Lyra', title: 'Nebula Dragon', role: 'offensive',
    color: '#d46bff', belly: '#f7d6ff', horn: 'crescent', pattern: 'moons',
    hatchPotion: 'nebulaNectar', eggGold: 34, eggDiamonds: 2,
    fireRate: 1.65, strikeDmg: 6,
    abilityName: 'Nebula Bloom [Mythic]',
    abilityDesc: 'Homing starlight petals! [X] fires an 8-way Bloom & restores +35 Mana.'
  },
  aether: {
    id: 'aether', name: 'Zephyrus', title: 'Aether Dragon', role: 'offensive',
    color: '#5ce8ff', belly: '#d9fbff', horn: 'bolt', pattern: 'zigzags',
    hatchPotion: 'aetherDraft', eggGold: 36, eggDiamonds: 2,
    fireRate: 1.35, strikeDmg: 7,
    abilityName: 'Skybreaker [Mythic]',
    abilityDesc: 'Rapid piercing bolts! [X] fires Skybreaker + grants 10s Speed & Glide.'
  },
  zenith: {
    id: 'zenith', name: 'Celestia', title: 'Zenith Dragon', role: 'offensive',
    color: '#ffe570', belly: '#ffffff', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'zenithElixir', eggGold: 0, eggDiamonds: 6,
    fireRate: 1.45, strikeDmg: 11,
    abilityName: 'Supernova [Legendary]',
    abilityDesc: 'Piercing stun + mana lances! [X] Supernova heals +2 Hearts & Shields.'
  }
});

// 4. Chapter 4 Realms (Levels 12–14)
LEVELS.level12 = {
  id: 'level12',
  chapter: 4,
  name: 'Level 12: Starforged Foundry',
  zone: 'forge',
  desc: 'Chapter 4 begins! Low-gravity Starlight Wells, armored Forge Golems, and the Forge Dragon Egg.',
  width: 3100,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 580, h: 190, style: 'forge' },
    { x: 350, y: 340, w: 230, h: 24, style: 'forge' },
    { x: 690, y: 540, w: 250, h: 26, style: 'forge' },
    { x: 1050, y: 400, w: 240, h: 26, style: 'forge' },
    { x: 1390, y: 610, w: 560, h: 190, style: 'forge' },
    { x: 1540, y: 310, w: 250, h: 24, style: 'forge' },
    { x: 2040, y: 485, w: 230, h: 26, style: 'forge' },
    { x: 2370, y: 610, w: 730, h: 190, style: 'forge' }
  ],
  gravityWells: [
    { x: 380, y: 320, w: 180, h: 290 },
    { x: 960, y: 280, w: 190, h: 300 },
    { x: 1470, y: 290, w: 180, h: 320 }
  ],
  climbables: [],
  waterZones: [
    { x: 580, y: 650, w: 810, h: 150, lava: true },
    { x: 1950, y: 650, w: 420, h: 150, lava: true }
  ],
  checkpoints: [
    { id: 'l12_cp1', x: 1435, y: 610 },
    { id: 'l12_cp2', x: 2435, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'Chapter 4! Jump inside violet Gravity Wells to float effortlessly to high celestial ledges!' },
    { kind: 'lantern', x: 525, y: 610 },
    { kind: 'rune', x: 1660, y: 310, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'starMetal', x: 295, y: 586 },
    { kind: 'gold', x: 410, y: 300 }, { kind: 'egg', dragonType: 'forge', x: 505, y: 318 },
    { kind: 'mana', x: 815, y: 500 }, { kind: 'ingredient', item: 'starMetal', x: 880, y: 516 },
    { kind: 'diamond', x: 1170, y: 355 },
    { kind: 'ingredient', item: 'aetherDew', x: 1610, y: 286 },
    { kind: 'egg', dragonType: 'aether', x: 1715, y: 288 },
    { kind: 'mana', x: 2130, y: 445 }, { kind: 'diamond', x: 2215, y: 440 }
  ],
  enemies: [
    { kind: 'forgeGolem', x: 810, y: 520, minX: 710, maxX: 920, hp: 10 },
    { kind: 'forgeGolem', x: 1690, y: 590, minX: 1520, maxX: 1910, hp: 11 },
    { kind: 'cinderling', x: 2140, y: 465, minX: 2055, maxX: 2255, hp: 9 }
  ],
  miniBoss: {
    name: 'Ignis-Prime, The Forge Warden',
    x: 2730, y: 562, minX: 2480, maxX: 2940, maxHp: 68, color: '#ffae42', spread: 5
  },
  portal: { x: 3015, y: 545, nextLevel: 'level13', label: 'Enter Nebula Gardens (Level 13)' }
};

LEVELS.level13 = {
  id: 'level13',
  chapter: 4,
  name: 'Level 13: Nebula Gardens',
  zone: 'nebula',
  desc: 'Cosmic blossoms, Gravity Wells, Phase Platforms, Starlight Weavers, and the Nebula Dragon Egg.',
  width: 3100,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 540, h: 190, style: 'nebula' },
    { x: 640, y: 510, w: 220, h: 24, style: 'nebula', phase: true, phaseOffset: 0.0 },
    { x: 960, y: 410, w: 240, h: 26, style: 'nebula' },
    { x: 1300, y: 580, w: 540, h: 220, style: 'nebula' },
    { x: 1430, y: 290, w: 260, h: 24, style: 'nebula' },
    { x: 1940, y: 460, w: 220, h: 24, style: 'nebula', phase: true, phaseOffset: 1.7 },
    { x: 2260, y: 610, w: 840, h: 190, style: 'nebula' }
  ],
  gravityWells: [
    { x: 1340, y: 260, w: 190, h: 320 },
    { x: 1850, y: 290, w: 180, h: 290 }
  ],
  climbables: [],
  waterZones: [
    { x: 540, y: 710, w: 1720, h: 90 }
  ],
  checkpoints: [
    { id: 'l13_cp1', x: 1330, y: 580 },
    { id: 'l13_cp2', x: 2330, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 215, y: 610, hint: 'Starlight Weavers drift through the Nebula! Use Ferrum to Stun them or Lyra to out-range them.' },
    { kind: 'lantern', x: 465, y: 610 },
    { kind: 'rune', x: 1560, y: 290, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'nebulaPollen', x: 340, y: 586 },
    { kind: 'gold', x: 750, y: 470 }, { kind: 'mana', x: 1080, y: 370 },
    { kind: 'egg', dragonType: 'nebula', x: 1580, y: 268 },
    { kind: 'ingredient', item: 'nebulaPollen', x: 1500, y: 266 },
    { kind: 'diamond', x: 2050, y: 415 }, { kind: 'ingredient', item: 'dragonScale', x: 2390, y: 586 }
  ],
  enemies: [
    { kind: 'starWeaver', x: 1070, y: 330, minX: 930, maxX: 1220, hp: 10 },
    { kind: 'starWeaver', x: 1620, y: 470, minX: 1390, maxX: 1810, hp: 11 },
    { kind: 'voidstalker', x: 2050, y: 440, minX: 1950, maxX: 2145, hp: 10 }
  ],
  miniBoss: {
    name: 'Sylphira, Weaver of Stars',
    x: 2700, y: 550, minX: 2440, maxX: 2920, maxHp: 74, color: '#e07bff', spread: 5
  },
  portal: { x: 3015, y: 545, nextLevel: 'level14', label: 'Ascend to The Zenith Sanctum (Level 14)' }
};

LEVELS.level14 = {
  id: 'level14',
  chapter: 4,
  name: 'Level 14: The Zenith Sanctum',
  zone: 'zenith',
  desc: 'Chapter 4 Grand Finale! Claim the Legendary Zenith Egg and defeat Hyperion, The Astral Sovereign!',
  width: 3200,
  height: 800,
  spawn: { x: 120, y: 540 },
  platforms: [
    { x: 0, y: 610, w: 500, h: 190, style: 'zenith' },
    { x: 590, y: 490, w: 220, h: 24, style: 'zenith', phase: true, phaseOffset: 0.0 },
    { x: 910, y: 380, w: 240, h: 26, style: 'zenith' },
    { x: 1260, y: 580, w: 560, h: 220, style: 'zenith' },
    { x: 1400, y: 275, w: 270, h: 24, style: 'zenith' },
    { x: 1930, y: 460, w: 220, h: 24, style: 'zenith', phase: true, phaseOffset: 1.5 },
    { x: 2250, y: 610, w: 950, h: 190, style: 'zenith' }
  ],
  gravityWells: [
    { x: 1280, y: 250, w: 190, h: 330 }
  ],
  jellyPads: [
    { x: 455, y: 588, boost: -730 }
  ],
  geysers: [
    { x: 1030, y: 380, h: 145, offset: 0.7 },
    { x: 1660, y: 580, h: 165, offset: 1.9 }
  ],
  chronoFields: [
    { x: 2460, y: 425, w: 390, h: 195 }
  ],
  climbables: [],
  waterZones: [
    { x: 500, y: 710, w: 1750, h: 90 }
  ],
  checkpoints: [
    { id: 'l14_cp1', x: 1300, y: 580 },
    { id: 'l14_cp2', x: 2330, y: 610 }
  ],
  props: [
    { kind: 'signpost', x: 210, y: 610, hint: 'The Zenith Summit! Claim the Zenith Egg above the Gravity Well and unleash Supernova against Hyperion!' },
    { kind: 'lantern', x: 395, y: 610 },
    { kind: 'rune', x: 1525, y: 275, secret: true }
  ],
  collectibles: [
    { kind: 'ingredient', item: 'starMetal', x: 330, y: 586 },
    { kind: 'mana', x: 700, y: 450 }, { kind: 'diamond', x: 1030, y: 335 },
    { kind: 'egg', dragonType: 'zenith', x: 1560, y: 252 },
    { kind: 'ingredient', item: 'nebulaPollen', x: 1460, y: 250 },
    { kind: 'ingredient', item: 'dragonScale', x: 1510, y: 250 },
    { kind: 'mana', x: 2040, y: 420 }, { kind: 'diamond', x: 2390, y: 565 }
  ],
  enemies: [
    { kind: 'starWeaver', x: 1010, y: 300, minX: 900, maxX: 1160, hp: 11 },
    { kind: 'forgeGolem', x: 1540, y: 560, minX: 1370, maxX: 1780, hp: 12 },
    { kind: 'starWeaver', x: 2040, y: 375, minX: 1930, maxX: 2150, hp: 11 }
  ],
  miniBoss: {
    name: 'Hyperion, The Astral Sovereign',
    x: 2760, y: 556, minX: 2450, maxX: 3000, maxHp: 85, color: '#ffe570', spread: 6, isFinalBoss: true, isChapter4Boss: true
  },
  portal: { x: 3110, y: 545, nextLevel: 'victory', label: 'Crown the Celestial Zenith (Chapter 4 Finale)' }
};

// Append Chapter 4 realms to LEVEL_ORDER
['level12', 'level13', 'level14'].forEach(id => {
  if (!LEVEL_ORDER.includes(id)) LEVEL_ORDER.push(id);
});

// Link Level 11 -> Level 12
if (LEVELS.level11 && LEVELS.level11.portal) {
  LEVELS.level11.portal.nextLevel = 'level12';
  LEVELS.level11.portal.label = 'Ascend to Chapter 4: Starforged Foundry (Level 12)';
}