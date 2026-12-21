'use strict';

// =========================================================================
// 1. CONSTANTS, GLOW_SETTINGS, POTIONS, DRAGONS & EASING
// =========================================================================
const GLOW = 0.075;

const GLOW_SETTINGS = {
  global: GLOW,
  shadowBlurScale: GLOW,
  haloRadiusScale: GLOW,
  haloAlphaScale: 0.075,
  godRayAlpha: 0.007,
  waterfallAlpha: 0.009,
  fogAlpha: 0.012,
  pulseSpeed: 1.4,
  pulseAmp: 0.055,
  outlineWidth: 1,
  outlineAlpha: 0.50,
  moonAlpha: 0.70,
  starAlpha: 0.22,
  fireflyAlpha: 0.14,
  maxParticles: 48,
  fireflyCount: 6
};

const PALETTE = Object.freeze({
  bgDeep1: '#070516',
  bgDeep2: '#0d0a2a',
  bgDeep3: '#1a0f3d',
  cyan: '#4ab8c4',
  magenta: '#b84a9b',
  purple: '#7854b8',
  lime: '#7db556',
  gold: '#ffd54a',
  diamond: '#d8f6ff',
  fire: '#d97a3a',
  frost: '#7ab8d4',
  storm: '#d9cf6c',
  forestTeal: '#09232e',
  forestEmerald: '#0c3029'
});

const PHYSICS = Object.freeze({
  gravity: 1320,
  maxFall: 720,
  moveSpeed: 265,
  climbSpeed: 185,
  jumpForce: -540
});

const SPELLS = [
  { id: 'lightBolt', key: '1', name: 'Light Bolt', mana: 12, dmg: 1, color: PALETTE.cyan, desc: 'Fast arcane bolt' },
  { id: 'vineGrab', key: '2', name: 'Vine Grab', mana: 16, dmg: 1, color: PALETTE.lime, desc: 'Pulls loot & lashes foes' },
  { id: 'frostShield', key: '3', name: 'Frost Shield', mana: 22, dmg: 0, color: PALETTE.frost, desc: 'Absorbs next hit' },
  { id: 'fireBurst', key: '4', name: 'Fire Burst', mana: 28, dmg: 2, color: PALETTE.fire, desc: 'Heavy twin flame nova' }
];

const INGREDIENTS = {
  glowmoss:     { id: 'glowmoss',     name: 'Glowmoss',      color: PALETTE.lime,    cost: 3, desc: 'Soft bioluminescent forest moss.' },
  fireBlossom:  { id: 'fireBlossom',  name: 'Fire Blossom',  color: PALETTE.fire,    cost: 4, desc: 'Warm ember petals from sunlit boughs.' },
  frostPetal:   { id: 'frostPetal',   name: 'Frost Petal',   color: PALETTE.frost,   cost: 4, desc: 'Chilled crystalline forest petal.' },
  stormFeather: { id: 'stormFeather', name: 'Storm Feather', color: PALETTE.storm,   cost: 5, desc: 'Crackling sky-bird plume.' },
  moonDew:      { id: 'moonDew',      name: 'Moon Dew',      color: PALETTE.cyan,    cost: 3, desc: 'Silvery dewdrop gathered at twilight.' },
  dragonScale:  { id: 'dragonScale',  name: 'Dragon Scale',  color: PALETTE.magenta, cost: 12, desc: 'Rare iridescent scale of ancient kin.' }
};

const POTION_RECIPES = [
  { id: 'healing',      name: 'Healing Potion',     color: '#d46a9e',     ingredients: ['glowmoss', 'moonDew'],                desc: 'Restores 3 hearts immediately.' },
  { id: 'glow',         name: 'Glow Potion',        color: PALETTE.lime,  ingredients: ['glowmoss', 'glowmoss'],               desc: 'Expands Lumi\'s light radius for 45s & hatches Forest Eggs.' },
  { id: 'fire',         name: 'Fire Potion',        color: PALETTE.fire,  ingredients: ['fireBlossom', 'moonDew'],             desc: 'Hatches Fire Dragon Eggs, or sip for +1 spell damage (25s).' },
  { id: 'frost',        name: 'Frost Potion',       color: PALETTE.frost, ingredients: ['frostPetal', 'moonDew'],              desc: 'Hatches Ice Dragon Eggs, or sip for Frost Shield + 40 Mana.' },
  { id: 'storm',        name: 'Storm Potion',       color: PALETTE.storm, ingredients: ['stormFeather', 'moonDew'],            desc: 'Hatches Storm Dragon Eggs, or sip for higher jumps (25s).' },
  { id: 'featherfall',  name: 'Featherfall Potion', color: '#9ed4e0',     ingredients: ['frostPetal', 'stormFeather'],         desc: 'Gentle slow-fall gliding for 35s.' },
  { id: 'shrink',       name: 'Shrink Potion',      color: PALETTE.purple,ingredients: ['frostPetal', 'glowmoss'],             desc: 'Shrinks you for 30s & hatches Shadow Dragon Eggs!' },
  { id: 'speed',        name: 'Speed Potion',       color: PALETTE.cyan,  ingredients: ['fireBlossom', 'stormFeather'],        desc: '+45% running speed with breezy trail for 25s.' },
  { id: 'goldenElixir', name: 'Golden Elixir',      color: PALETTE.gold,  ingredients: ['dragonScale', 'fireBlossom', 'moonDew'], desc: 'Rare! Hatches Legendary Golden Dragon, or full restore.' }
];

// 6 Dragon Species with unique colors, horns, egg patterns, hatching potions & abilities
const DRAGON_TYPES = {
  forest: {
    id: 'forest', name: 'Verdantleaf', title: 'Forest Dragon',
    color: PALETTE.lime, belly: '#b5d694', horn: 'antler', pattern: 'swirls',
    hatchPotion: 'glow', eggGold: 10, eggDiamonds: 0,
    abilityName: 'Heartbloom', abilityDesc: 'Gently restores 1 heart every 35s when injured.'
  },
  fire: {
    id: 'fire', name: 'Emberwing', title: 'Fire Dragon',
    color: PALETTE.fire, belly: '#f0b67d', horn: 'curved', pattern: 'spots',
    hatchPotion: 'fire', eggGold: 12, eggDiamonds: 0,
    abilityName: 'Ember Aura', abilityDesc: '+1 bonus damage to all arcane spells.'
  },
  ice: {
    id: 'ice', name: 'Frostcrest', title: 'Ice Dragon',
    color: PALETTE.frost, belly: '#d8f6ff', horn: 'crystal', pattern: 'facets',
    hatchPotion: 'frost', eggGold: 12, eggDiamonds: 0,
    abilityName: 'Chilled Ward', abilityDesc: 'Doubles passive mana regeneration.'
  },
  storm: {
    id: 'storm', name: 'Voltscale', title: 'Storm Dragon',
    color: PALETTE.storm, belly: '#f5efb3', horn: 'bolt', pattern: 'zigzags',
    hatchPotion: 'storm', eggGold: 15, eggDiamonds: 0,
    abilityName: 'Gale Lift', abilityDesc: '+15% movement speed & higher jumps.'
  },
  shadow: {
    id: 'shadow', name: 'Umbraveil', title: 'Shadow Dragon',
    color: PALETTE.purple, belly: '#b99ce0', horn: 'crescent', pattern: 'moons',
    hatchPotion: 'shrink', eggGold: 18, eggDiamonds: 1,
    abilityName: 'Veil Magnet', abilityDesc: 'Draws nearby coins and herbs toward you.'
  },
  golden: {
    id: 'golden', name: 'Aurelion', title: 'Golden Dragon',
    color: PALETTE.gold, belly: '#fff6cc', horn: 'crown', pattern: 'filigree',
    hatchPotion: 'goldenElixir', eggGold: 0, eggDiamonds: 3,
    abilityName: 'Midas Starlight', abilityDesc: '+1 bonus Gold on coin pickups & +1 spell damage.'
  }
};

const LIFE_STAGES = [
  { stage: 0, name: 'Hatchling', xpNeed: 20, scale: 0.72 },
  { stage: 1, name: 'Juvenile',  xpNeed: 45, scale: 0.90 },
  { stage: 2, name: 'Adult',     xpNeed: 80, scale: 1.12 },
  { stage: 3, name: 'Elder',     xpNeed: 0,  scale: 1.28 }
];

const DRAGON_MISSIONS = [
  { id: 'forage',  name: 'Mossy Hollow Foraging', dur: 18, desc: 'Gather 2 random Forest herbs + Gold.', rewardDesc: 'Herbs + 4–10 Gold' },
  { id: 'crystals',name: 'Crystal Vein Scouting', dur: 24, desc: 'Scout glowing caves for Gold & Diamond shards.', rewardDesc: '8–16 Gold + Diamond chance' },
  { id: 'relics',  name: 'Ancient Canopy Hunt',   dur: 30, desc: 'Hunt rare Dragon Scales & treasure.', rewardDesc: 'Dragon Scale + 10–20 Gold' }
];

// Stage 5: Quests & Villager NPCs
const QUEST_DEFS = {
  q_trees: {
    id: 'q_trees', title: 'Awaken the World Saplings', giver: 'oakhart',
    desc: 'Plant and grow 2 Living Trees in the Home Village to full Radiant stage (Stage 3).',
    target: 2, rewardDesc: '+15 Gold, +1 Diamond & Village Harvests'
  },
  q_alchemy: {
    id: 'q_alchemy', title: 'Moonlit Alchemy', giver: 'morwenna',
    desc: 'Discover at least 4 potion recipes at Witch Morwenna\'s Cauldron or Grimoire.',
    target: 4, rewardDesc: '+12 Gold, +2 Storm Feathers & +2 Frost Petals'
  },
  q_rescue_pip: {
    id: 'q_rescue_pip', title: 'Find Lost Villager Pip', giver: 'oakhart',
    desc: 'Travel past the glowing stream to the eastern woods and rescue Pip.',
    target: 1, rewardDesc: '+15 Gold, +1 Diamond & Ice Dragon Egg'
  },
  q_archmage: {
    id: 'q_archmage', title: 'Arcane Mastery', giver: 'zephyr',
    desc: 'Hatch at least 1 dragon at the Starlight Hatchery and speak with Archmage Zephyr.',
    target: 1, rewardDesc: 'Unlock Double Jump & +1 Max Heart!'
  }
};

const NPC_DEFS = {
  oakhart: {
    id: 'oakhart', name: 'Elder Oakhart', role: 'Village Elder',
    x: 345, y: 610, facing: 1, robe: '#284a3d', accent: PALETTE.lime, hat: 'hood'
  },
  morwenna: {
    id: 'morwenna', name: 'Witch Morwenna', role: 'Potion Alchemist',
    x: 1822, y: 610, facing: -1, robe: '#2d164a', accent: PALETTE.magenta, hat: 'witch'
  },
  zephyr: {
    id: 'zephyr', name: 'Archmage Zephyr', role: 'Canopy Mentor',
    x: 1695, y: 360, facing: -1, robe: '#1e2c5c', accent: PALETTE.cyan, hat: 'wizard'
  },
  pip: {
    id: 'pip', name: 'Pip', role: 'Village Forager',
    x: 2320, y: 525, homeX: 560, homeY: 610, facing: -1, robe: '#4f3524', accent: PALETTE.gold, hat: 'cap'
  }
};

function matchRecipe(ingList) {
  const key = [...ingList].sort().join('+');
  return POTION_RECIPES.find(r => [...r.ingredients].sort().join('+') === key) || null;
}

const SAVE_KEY = 'hatchery_of_light_rootbound_save_v1';

const EASING = {
  easeOutBack(t) {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  lerp(a, b, t) { return a + (b - a) * t; },
  clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
};

function hexToRgba(hex, alpha) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
