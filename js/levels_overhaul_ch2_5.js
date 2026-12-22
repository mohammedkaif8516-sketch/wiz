'use strict';

// =========================================================================
// CHAPTERS 2-5 LEVEL OVERHAUL PACK (LEVELS 6-17)
// Every level has a distinct Buff, Threat, Boss Twist, NPC/Encounter,
// Layout Twist, and First-Time Micro-Tutorial.
// Intro levels (6, 9, 12, 15) strictly keep x < 920 untouched.
// =========================================================================

(function registerChapters2To5() {
  if (!window.LevelIdentity) return;
  const reg = window.LevelIdentity.register.bind(window.LevelIdentity);

  // =======================================================================
  // CHAPTER 2: LEVELS 6-8
  // =======================================================================
  reg('level6', {
    extraPlatforms: [
      { x: 1090, y: 560, w: 110, h: 20, style: 'caldera' },
      { x: 1965, y: 575, w: 85, h: 20, style: 'caldera' }
    ],
    extraCollectibles: [
      { kind: 'gold', x: 1145, y: 525 },
      { kind: 'gold', x: 2005, y: 540 }
    ],
    interactives: [
      {
        kind: 'anvil', name: 'Forge-Heat Anvil (15 Mana)', x: 1475, y: 610, color: '#ff8a3d', repeatable: true
      },
      {
        kind: 'choice', visual: 'npc', name: 'Cinder Peddler Tarn', x: 1855, y: 610,
        color: '#ff8a3d', robe: '#3d1912',
        desc: 'Volcanic trader! Trade 15G for +1 Ember Core & +2 Hearts, or take free Cooling Ash.',
        optA: { label: '15G: Core + 2 Hearts', costGold: 15, giveItem: 'emberCore', heal: 2, toast: '+1 Ember Core & +2 Hearts!' },
        optB: { label: 'Free Cooling Ash', fullMana: true, coolingAsh: true, toast: 'Cooling Ash: Full Mana & Heat Focus!' }
      }
    ],
    hazards: [
      { kind: 'mortar', x: 1620, y: 610, offset: 0.4 },
      { kind: 'mortar', x: 2135, y: 515, offset: 2.1 }
    ],
    bossTwist: 'lava_wave',
    tutorials: [
      { triggerX: 960, x: 1475, y: 585, tag: 'BUFF', color: '#ff8a3d', title: 'Forge-Heat Anvil Ahead', sub: 'Use [E] (15 Mana) for Molten Overcharge: +35% spell speed & Lava Grace.' },
      { triggerX: 1480, x: 1620, y: 590, tag: 'THREAT', color: '#ff5277', title: 'Watch for Slag Mortars', sub: 'Step clear of glowing impact rings—and jump Pyroclast Lava Waves!' },
      { triggerX: 1700, x: 1855, y: 580, tag: 'TRADER', color: '#ffd54a', title: 'Meet Cinder Peddler Tarn', sub: 'Tap [E] to barter 15G for an Ember Core + Heal, or grab free Mana.' }
    ]
  });

  reg('level7', {
    leyZones: [
      { kind: 'phase_ley', x: 470, y: 575 },
      { kind: 'phase_ley', x: 1210, y: 505 },
      { kind: 'phase_ley', x: 1910, y: 425 }
    ],
    relays: [
      { x: 680, y: 485 },
      { x: 1365, y: 305 },
      { x: 1775, y: 425 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Masked Astral Oracle', x: 1320, y: 540,
        color: '#b49aff', robe: '#1d123d',
        desc: 'Mirror Riddle: "I copy every spell you cast, yet vanish in total darkness. What am I?"',
        optA: { label: 'A Reflection', giveDiamonds: 2, giveGold: 25, toast: 'Correct! +2 Diamonds & +25G' },
        optB: { label: 'A Shadow', spawnPiñata: true, toast: 'Trick answer! Grab the spilled Gold!' }
      }
    ],
    hazards: [
      { kind: 'scan_beam', x1: 780, x2: 2180, y: 455, offset: 0.6 }
    ],
    bossTwist: 'low_g_pulse',
    tutorials: [
      { triggerX: 280, x: 470, y: 540, tag: 'LEY-LINE', color: '#b49aff', title: 'Prism Phase Ley-Lines', sub: 'Standing in violet bands freezes nearby Phase Platforms solid & fires Twin Bolts!' },
      { triggerX: 650, x: 1050, y: 455, tag: 'THREAT', color: '#ff5277', title: 'Astral Scan Beam & Relays', sub: 'Duck below yellow warning lines; touch all 3 purple Relays to unlock +2 Diamonds.' },
      { triggerX: 1120, x: 1320, y: 510, tag: 'RIDDLE', color: '#ffd54a', title: 'Masked Astral Oracle', sub: 'Tap [E] to solve the Mirror Riddle for instant Diamonds.' }
    ]
  });

  reg('level8', {
    extraPlatforms: [
      { x: 1150, y: 465, w: 95, h: 20, style: 'obsidian' },
      { x: 1270, y: 385, w: 95, h: 20, style: 'obsidian' },
      { x: 1655, y: 335, w: 110, h: 20, style: 'obsidian' }
    ],
    interactives: [
      {
        kind: 'choice', name: 'Crownblood Altar', x: 1380, y: 580, color: '#ff5277',
        desc: 'Risk-Reward Altar: Trade 1 Heart for 45s Sovereign Pact (+2 Dmg & Speed), or take free Ashen Blessing.',
        optA: {
          label: '-1 Heart: Sovereign Pact', costHp: 1,
          buff: { label: 'SOVEREIGN PACT', color: '#ff5277', duration: 45, spellDmgBonus: 2, speedMult: 1.2, toast: 'SOVEREIGN PACT! +2 Dmg & Speed' }
        },
        optB: { label: 'Free Ashen Blessing', shield: true, fullMana: true, toast: 'Ashen Blessing: Frost Shield & Full Mana!' }
      },
      {
        kind: 'trial', visual: 'npc', trialMode: 'rings', name: 'Oathbreaker Serrik', x: 1655, y: 580,
        color: '#ffd54a', robe: '#2b1224', duration: 11, rewardGold: 40, rewardDiamonds: 1, rewardWard: 2,
        startToast: 'Dodge falling Ember Rings for 11s!'
      }
    ],
    hazards: [
      { kind: 'spike', x: 940, y: 440, offset: 0.2 },
      { kind: 'spike', x: 1470, y: 580, offset: 1.4 },
      { kind: 'spike', x: 1910, y: 475, offset: 2.3 }
    ],
    bossObjects: [
      { x: 2420, y: 610, color: '#ffd54a' },
      { x: 2850, y: 610, color: '#ffd54a' }
    ],
    bossTwist: 'ignite_pillars',
    tutorials: [
      { triggerX: 1050, x: 1380, y: 550, tag: 'ALTAR', color: '#ff5277', title: 'Crownblood Risk-Reward Altar', sub: 'Tap [E] to trade 1 Heart for massive power, or claim a free Frost Shield.' },
      { triggerX: 1460, x: 1655, y: 550, tag: 'TRIAL', color: '#ffd54a', title: 'Serrik Survival Trial', sub: 'Tap [E] to dodge falling rings for 11s and earn a 2-Hit Crown Ward!' },
      { triggerX: 2150, x: 2420, y: 575, tag: 'BOSS TWIST', color: '#ffd54a', title: 'Vaelor Ignite Pillars', sub: 'Shoot both golden arena pillars to stagger Vaelor for 3.5s!' }
    ]
  });

  // =======================================================================
  // CHAPTER 3: LEVELS 9-11
  // =======================================================================
  reg('level9', {
    extraPlatforms: [
      { x: 1810, y: 430, w: 115, h: 20, style: 'abyss' }
    ],
    extraJellyPads: [
      { x: 1295, y: 565, boost: -700 }
    ],
    leyZones: [
      { kind: 'air_pocket', x: 1145, y: 380 },
      { kind: 'air_pocket', x: 1640, y: 565 },
      { kind: 'air_pocket', x: 2125, y: 460 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Scavenger Plink', x: 1850, y: 610,
        color: '#38e8ff', robe: '#113347',
        desc: 'Hermit trader! Crack a Sunken Clam for 10G (+1 Pearl & +2 Hearts), or sip free Kelp Tonic.',
        optA: { label: '10G: Crack Sunken Clam', costGold: 10, giveItem: 'abyssPearl', heal: 2, toast: 'Clam Reward: +1 Abyssal Pearl & +2 Hearts!' },
        optB: { label: 'Free Kelp Tonic', fullMana: true, shield: true, toast: 'Kelp Tonic: Full Mana & Frost Shield!' }
      }
    ],
    hazards: [
      { kind: 'urchin', x: 1290, y: 465, offset: 0 },
      { kind: 'urchin', x: 1790, y: 505, offset: 1.3 },
      { kind: 'urchin', x: 2270, y: 465, offset: 2.1 }
    ],
    pressurePulse: true,
    tutorials: [
      { triggerX: 960, x: 1145, y: 380, tag: 'SHRINE', color: '#38e8ff', title: 'Biolume Air-Pockets', sub: 'Pass through cyan domes for Tidal Surge: buoyant jumps & pressure immunity.' },
      { triggerX: 1160, x: 1290, y: 465, tag: 'THREAT', color: '#ff78d4', title: 'Spore-Urchin Mines', sub: 'Shoot expanding urchin mines to pop them for +20 Mana!' },
      { triggerX: 1650, x: 1850, y: 580, tag: 'TRADER', color: '#ffd54a', title: 'Scavenger Plink', sub: 'Tap [E] to crack a Sunken Clam (10G) or take a free Kelp Shield.' }
    ]
  });

  reg('level10', {
    extraPlatforms: [
      { x: 1710, y: 365, w: 125, h: 20, style: 'chrono' }
    ],
    leyZones: [
      { kind: 'hourglass', x: 800, y: 465 },
      { kind: 'hourglass', x: 1470, y: 520 },
      { kind: 'hourglass', x: 2060, y: 415 }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Echo-Scribe Vex', x: 1020, y: 430,
        color: '#ffe07d', robe: '#2e204d', duration: 15, rewardGold: 35, rewardDiamonds: 2,
        rings: [{ x: 1240, y: 430 }, { x: 1540, y: 265 }, { x: 1860, y: 450 }],
        startToast: 'Touch all 3 Golden Chrono Gates in 15s!'
      }
    ],
    hazards: [
      { kind: 'turret', x: 1155, y: 430, offset: 0.4 },
      { kind: 'turret', x: 1780, y: 580, offset: 1.6 },
      { kind: 'turret', x: 2490, y: 610, offset: 2.2 }
    ],
    bossTwist: 'chrono_rewind',
    tutorials: [
      { triggerX: 520, x: 800, y: 465, tag: 'CONDUIT', color: '#ffe07d', title: 'Shoot Hourglass Conduits', sub: 'Hit floating brass hourglasses with spells to freeze enemy shots for 5.5s!' },
      { triggerX: 880, x: 1020, y: 400, tag: 'RELAY', color: '#ffd54a', title: 'Echo-Scribe Vex Relay', sub: 'Tap [E] to start a 15s 3-Gate Chrono Relay for +2 Diamonds & 35G.' },
      { triggerX: 1080, x: 1155, y: 410, tag: 'THREAT', color: '#ff5277', title: 'Boomerang Turrets', sub: 'Turret orbs reverse direction mid-air—watch your back!' }
    ]
  });

  reg('level11', {
    extraPlatforms: [
      { x: 2450, y: 485, w: 130, h: 20, style: 'primordial' },
      { x: 2780, y: 485, w: 130, h: 20, style: 'primordial' }
    ],
    interactives: [
      { kind: 'tide_switch', name: 'Ebb / Flow Switch', x: 420, y: 610, color: '#38e8ff', repeatable: true },
      { kind: 'tide_switch', name: 'Ebb / Flow Switch', x: 1410, y: 580, color: '#7dff9b', repeatable: true },
      { kind: 'tide_switch', name: 'Ebb / Flow Switch', x: 2340, y: 610, color: '#38e8ff', repeatable: true },
      { kind: 'leviathan_spirit', visual: 'npc', name: 'Leviathan Spirit', x: 1500, y: 295, color: '#a8f9ff', robe: '#10324a' }
    ],
    hazards: [
      { kind: 'vortex', x: 790, y: 430 },
      { kind: 'vortex', x: 1860, y: 440 }
    ],
    bossTwist: 'tidal_flood',
    tutorials: [
      { triggerX: 260, x: 420, y: 585, tag: 'SWITCH', color: '#38e8ff', title: 'Ebb & Flow Tidal Switches', sub: 'Tap [E] to toggle Ebb (Speed+Mana) or Flow (High Jump+Vortex Resist). Try both for a Seal Bonus!' },
      { triggerX: 1260, x: 1500, y: 270, tag: 'ALLY', color: '#a8f9ff', title: 'Ancient Leviathan Spirit', sub: 'Reach the upper deck & tap [E] so every Dragon Strike heals +1 Heart.' },
      { triggerX: 2220, x: 2490, y: 485, tag: 'BOSS TWIST', color: '#38e8ff', title: 'Reef Perches vs Tidal Flood', sub: 'When the floor flashes yellow, leap onto the elevated Reef Perches!' }
    ]
  });

  // =======================================================================
  // CHAPTER 4: LEVELS 12-14
  // =======================================================================
  reg('level12', {
    extraPlatforms: [
      { x: 1820, y: 445, w: 120, h: 20, style: 'forge' }
    ],
    interactives: [
      { kind: 'quench', name: 'Quench-Coil Vat', x: 1210, y: 400, color: '#ffae42', repeatable: true },
      { kind: 'quench', name: 'Quench-Coil Vat', x: 1740, y: 610, color: '#ffae42', repeatable: true },
      { kind: 'tinker_drone', name: 'Tinker-Drone MK-IV (Spell or 10G)', x: 1875, y: 610, color: '#ffae42' }
    ],
    hazards: [
      { kind: 'press', x: 1580, yTop: 470, yBot: 610, offset: 0.4 },
      { kind: 'press', x: 2150, yTop: 355, yBot: 485, offset: 1.9 }
    ],
    bossTwist: 'anvil_drop',
    tutorials: [
      { triggerX: 960, x: 1210, y: 375, tag: 'BUFF', color: '#ffae42', title: 'Quench-Coil Vats', sub: 'Tap [E] for 18s Piercing Plasma Bolts + Gold Magnet!' },
      { triggerX: 1410, x: 1580, y: 540, tag: 'THREAT', color: '#ff5277', title: 'Molten Smelter Presses', sub: 'Yellow glow warns before the slam—and bait Boss falling anvils onto Ignis-Prime!' },
      { triggerX: 1720, x: 1875, y: 585, tag: 'ALLY', color: '#ffd54a', title: 'Reboot Tinker-Drone MK-IV', sub: 'Shoot the drone with 1 spell (or [E] 10G) for a 35s auto-zapping buddy!' }
    ]
  });

  reg('level13', {
    extraPlatforms: [
      { x: 1090, y: 265, w: 135, h: 20, style: 'nebula' },
      { x: 1760, y: 265, w: 145, h: 20, style: 'nebula' }
    ],
    extraCollectibles: [
      { kind: 'gold', x: 1155, y: 230 },
      { kind: 'diamond', x: 1830, y: 228 }
    ],
    leyZones: [
      { kind: 'zero_g', x: 740, y: 455, r: 120 },
      { kind: 'zero_g', x: 1600, y: 515, r: 130 },
      { kind: 'zero_g', x: 2060, y: 400, r: 120 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Nebula Smuggler Kora', x: 1485, y: 290,
        color: '#e07bff', robe: '#281347',
        desc: 'Upper-rail smuggler! Buy a Mystery Star-Crate (15G) or take a free Safe-Pad Shield.',
        optA: { label: '15G: Star-Crate', costGold: 15, giveItem: 'nebulaPollen', fullMana: true, heal: 2, toast: 'Star-Crate: +1 Nebula Pollen, +2 Hearts & Mana!' },
        optB: { label: 'Free Safe-Pad Shield', shield: true, fullMana: true, safeBeacons: true, toast: 'Frost Shield & Full Mana!' }
      }
    ],
    hazards: [
      { kind: 'tracksaw', x1: 980, x2: 1180, y: 396, spd: 1.8 },
      { kind: 'tracksaw', x1: 1460, x2: 1810, y: 566, spd: 1.5 }
    ],
    bossTwist: 'star_rail_sweep',
    tutorials: [
      { triggerX: 500, x: 740, y: 455, tag: 'ZONE', color: '#6ef2ff', title: 'Zero-G Starlight Beacons', sub: 'Dotted cyan rings grant floaty air hangtime for long rail leaps.' },
      { triggerX: 860, x: 1080, y: 396, tag: 'THREAT', color: '#ff5277', title: 'Track-Saw Drones', sub: 'Hop over lit plasma rails or take the Upper Rail Express for bonus loot!' },
      { triggerX: 1300, x: 1485, y: 265, tag: 'SMUGGLER', color: '#e07bff', title: 'Nebula Smuggler Kora', sub: 'Climb the upper deck & tap [E] for a Star-Crate or free Shield.' }
    ]
  });

  reg('level14', {
    overhangs: [
      { x: 990, y: 290, w: 125 },
      { x: 1500, y: 485, w: 145 },
      { x: 2380, y: 520, w: 135 }
    ],
    leyZones: [
      { kind: 'obelisk', x: 965, y: 380 },
      { kind: 'obelisk', x: 1740, y: 580 },
      { kind: 'obelisk', x: 2540, y: 610 }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'arena', name: 'Forged Sentinel Echo', x: 1410, y: 580,
        color: '#ffe570', robe: '#332512', duration: 20, rewardGold: 45, rewardDiamonds: 3, rewardWard: 2,
        startToast: 'MINI-ARENA: Defeat 4 Sentinel Drones in 20s!'
      }
    ],
    solarFlare: true,
    tutorials: [
      { triggerX: 760, x: 965, y: 350, tag: 'OBELISK', color: '#ffe570', title: 'Star-Core Obelisks', sub: 'Stand beside an Obelisk for 1.5s to trigger 10s Zero-Mana Overdrive & 2x Strike CD!' },
      { triggerX: 960, x: 1050, y: 300, tag: 'HAZARD', color: '#ffae42', title: 'Solar Flare Sweeps', sub: 'When the screen border glows amber, duck under a golden Overhang or pop Shield!' },
      { triggerX: 1240, x: 1410, y: 550, tag: 'ARENA', color: '#ffd54a', title: 'Sentinel 2-Wave Mini-Arena', sub: 'Tap [E] for an optional 4-drone challenge awarding +3 Diamonds & 2-Hit Aegis!' }
    ]
  });

  // =======================================================================
  // CHAPTER 5: LEVELS 15-17
  // =======================================================================
  reg('level15', {
    extraPlatforms: [
      { x: 1300, y: 480, w: 100, h: 20, style: 'veil' },
      { x: 1890, y: 390, w: 115, h: 20, style: 'veil' }
    ],
    interactives: [
      { kind: 'lucid_bell', name: 'Lucid Dream Bell (Spell or [E])', x: 1150, y: 410, color: '#b388ff', repeatable: true },
      { kind: 'lucid_bell', name: 'Lucid Dream Bell (Spell or [E])', x: 1840, y: 610, color: '#b388ff', repeatable: true },
      {
        kind: 'choice', visual: 'npc', name: 'Dream-Catcher Lyris', x: 1660, y: 330,
        color: '#b388ff', robe: '#26144a',
        desc: 'Dream weaver! Trade 12G for a Lucid Charm (+1 Petal & +2 Hearts), or take a free Wakeful Spark.',
        optA: { label: '12G: Lucid Charm', costGold: 12, giveItem: 'dreamPetal', heal: 2, toast: 'Lucid Charm: +1 Dream Petal & +2 Hearts!' },
        optB: { label: 'Free Wakeful Spark', fullMana: true, fogImmune: true, toast: 'Wakeful Spark: Full Mana & Fog Immunity!' }
      }
    ],
    hazards: [
      { kind: 'fog', x: 1560, y: 610, w: 200 },
      { kind: 'fog', x: 2100, y: 490, w: 200 }
    ],
    bossTwist: 'nightmare_ring',
    tutorials: [
      { triggerX: 960, x: 1150, y: 385, tag: 'BUFF', color: '#b388ff', title: 'Ring Lucid Dream Bells', sub: 'Hit or tap [E] on Bells for Lucid Clarity: +28% speed & Slumber Fog immunity.' },
      { triggerX: 1420, x: 1650, y: 580, tag: 'HAZARD', color: '#b388ff', title: 'Slumber Fog Wells', sub: 'Violet mist slows your stride—ring a Bell or take the upper mirage deck!' },
      { triggerX: 1520, x: 1660, y: 305, tag: 'NPC', color: '#ffd54a', title: 'Dream-Catcher Lyris', sub: 'Tap [E] on the upper ledge for a Lucid Charm or free Wakeful Spark.' }
    ]
  });

  reg('level16', {
    extraPlatforms: [
      { x: 1190, y: 275, w: 130, h: 20, style: 'prism' },
      { x: 1810, y: 325, w: 130, h: 20, style: 'prism' }
    ],
    leyZones: [
      { kind: 'prism_turntable', x: 1090, y: 400 },
      { kind: 'prism_turntable', x: 1700, y: 580 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Glass-Maker Orin', x: 1520, y: 580,
        color: '#7cf7ff', robe: '#162845',
        desc: 'Spectrum Riddle: "Split white starlight through a crystal—which hue carries the highest energy?"',
        optA: { label: 'Violet', giveDiamonds: 2, giveGold: 30, toast: 'Spot-on! +2 Diamonds & +30G!' },
        optB: { label: 'Red', shield: true, fullMana: true, toast: 'Warm guess! Take a Frost Shield & Mana.' }
      }
    ],
    hazards: [
      { kind: 'laser_sweep', x: 890, y: 325, len: 180, offset: 0.3 },
      { kind: 'laser_sweep', x: 1930, y: 335, len: 185, offset: 1.8 }
    ],
    bossObjects: [
      { x: 2520, y: 610, color: '#7cf7ff' },
      { x: 2940, y: 610, color: '#7cf7ff' }
    ],
    bossTwist: 'prism_mirrors',
    tutorials: [
      { triggerX: 720, x: 890, y: 350, tag: 'THREAT', color: '#ff5277', title: 'Refracted Laser Sweeps', sub: 'Time your jump during the dotted yellow recharge phase.' },
      { triggerX: 940, x: 1090, y: 375, tag: 'PRISM', color: '#7cf7ff', title: 'Chromatic Prism Turntables', sub: 'Shoot rotating Prisms to swap between Gold (+2 Dmg) and Cyan (Shield + Mana)!' },
      { triggerX: 2350, x: 2520, y: 575, tag: 'BOSS TWIST', color: '#7cf7ff', title: 'Lumina Ricochet Mirrors', sub: 'Shoot the arena crystal pillars to ricochet bonus damage into Lumina!' }
    ]
  });

  reg('level17', {
    extraPlatforms: [
      { x: 1180, y: 300, w: 120, h: 20, style: 'nexus' },
      { x: 1780, y: 340, w: 130, h: 20, style: 'nexus' }
    ],
    interactives: [
      { kind: 'nexus_conduit', name: 'World-Root Conduit', x: 1015, y: 380, color: '#7dff9b', repeatable: true },
      { kind: 'nexus_conduit', name: 'World-Root Conduit', x: 1730, y: 580, color: '#7dff9b', repeatable: true },
      { kind: 'nexus_conduit', name: 'World-Root Conduit', x: 2560, y: 610, color: '#7dff9b', repeatable: true },
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Elder Sap-Warden', x: 1480, y: 270,
        color: '#7dff9b', robe: '#143826', duration: 15, rewardGold: 45, rewardDiamonds: 3, rewardWard: 2,
        rings: [{ x: 1640, y: 245 }, { x: 1840, y: 300 }, { x: 2060, y: 415 }],
        startToast: 'Gather 3 Heart-Lights in 15s for World-Heart Ward!'
      }
    ],
    hazards: [
      { kind: 'spike', x: 1460, y: 580, offset: 0.3 },
      { kind: 'spike', x: 1640, y: 580, offset: 1.6 },
      { kind: 'spike', x: 2060, y: 460, offset: 2.2 }
    ],
    bossTwist: 'blight_spores',
    tutorials: [
      { triggerX: 820, x: 1015, y: 355, tag: 'CONDUIT', color: '#7dff9b', title: 'World-Root Heart Conduits', sub: 'Tap [E] for Nexus Bloom: Twin Spells, +1 Heart & faster Dragon Strike!' },
      { triggerX: 1300, x: 1480, y: 245, tag: 'TRIAL', color: '#ffd54a', title: 'Elder Sap-Warden Trial', sub: 'Tap [E] on the upper bough to chase 3 Heart-Lights for +3 Diamonds & 2-Hit Ward!' },
      { triggerX: 2300, x: 2700, y: 500, tag: 'BOSS TWIST', color: '#7dff9b', title: 'Pop Eternia Blight Spores', sub: 'Shoot 3 floating green Spores in the arena to unleash a World-Tree Stun!' }
    ]
  });
})();
