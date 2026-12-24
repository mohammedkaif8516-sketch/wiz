'use strict';

// =========================================================================
// POISON DRAGONS EXPANSION PACK (8 NEW POISON DRAGONS + 8 POTIONS)
// + VISIBLE BOSS/ENEMY HP DRAIN, POPPING UPWARD GREEN BUBBLES & TOXIC FUMES
// Strict Eco/Battery Safe: Viewport-culled, flat fills, zero shadowBlur
// =========================================================================

(function initPoisonDragonsPack() {
  if (typeof DRAGON_TYPES === 'undefined' || typeof POTION_RECIPES === 'undefined') return;

  // -----------------------------------------------------------------------
  // 1. REGISTER 8 NEW POISON POTIONS (Zero recipe collisions)
  // -----------------------------------------------------------------------
  const NEW_POTIONS = [
    {
      id: 'bogVenomBrew', name: 'Bog Venom Brew', color: '#3eb857',
      ingredients: ['venomGland', 'moonDew'],
      desc: 'Hatches Mirefang Eggs, or sip for +3 Hearts & 25s Toxic Aura.'
    },
    {
      id: 'acidBileTonic', name: 'Acid Bile Tonic', color: '#9be32f',
      ingredients: ['venomGland', 'fireBlossom'],
      desc: 'Hatches Cinderbile Eggs, or sip for +Spell Power (35s) & Acid Bolts.'
    },
    {
      id: 'rimeVenomDraft', name: 'Rime Venom Draft', color: '#2fe0a5',
      ingredients: ['venomGland', 'frostPetal'],
      desc: 'Hatches Frostblight Eggs, or sip for Frost Shield, +3 Hearts & Slow.'
    },
    {
      id: 'miasmaMistBrew', name: 'Miasma Mist Brew', color: '#72d64b',
      ingredients: ['venomGland', 'stormFeather'],
      desc: 'Hatches Galetoxin Eggs, or sip for 35s Speed, Glide & Miasma Aura.'
    },
    {
      id: 'sulfurPlagueElixir', name: 'Sulfur Plague Elixir', color: '#b8e82a',
      ingredients: ['venomGland', 'emberCore'],
      desc: 'Hatches Scorchtoxin Eggs, or sip for +Spell Power (45s) & Full Mana.'
    },
    {
      id: 'voidBlightDraught', name: 'Void Blight Draught', color: '#52f27a',
      ingredients: ['venomGland', 'starShard'],
      desc: 'Hatches Voidvenom Eggs, or sip for Full Mana, 12s Cloak & Speed.'
    },
    {
      id: 'hydraIchors', name: 'Hydra Ichor', color: '#2ec963',
      ingredients: ['venomGland', 'dragonScale'],
      desc: 'Hatches Plaguefang Eggs, or sip for Full HP, Shield & +Spell Power.'
    },
    {
      id: 'sovereignVenomElixir', name: 'Sovereign Venom Elixir', color: '#4dff77',
      ingredients: ['venomGland', 'glowmoss', 'dragonScale'],
      desc: 'Legendary! Hatches Viridion Eggs, or Full Restore + 25s Aura + Strike.'
    }
  ];

  for (let i = 0; i < NEW_POTIONS.length; i++) {
    const rec = NEW_POTIONS[i];
    if (!POTION_RECIPES.some(function (r) { return r.id === rec.id; })) {
      POTION_RECIPES.push(rec);
    }
  }

  // -----------------------------------------------------------------------
  // 2. REGISTER 8 NEW POISON DRAGONS
  // -----------------------------------------------------------------------
    Object.assign(DRAGON_TYPES, {
    mirefang: {
      id: 'mirefang', name: 'Mirefang', title: 'Swamp Viper Dragon', role: 'offensive',
      color: '#3eb857', belly: '#b7f5a6', horn: 'curved', pattern: 'spots',
      hatchPotion: 'bogVenomBrew', eggGold: 234, eggDiamonds: 4,
      fireRate: 2.0, strikeDmg: 6,
      abilityName: 'Bog Rot [Poison]',
      abilityDesc: 'Stacking swamp rot slows & melts bosses! [X] Mire Deluge +1 Heart.'
    },
    cinderbile: {
      id: 'cinderbile', name: 'Cinderbile', title: 'Acidic Magma Dragon', role: 'offensive',
      color: '#9be32f', belly: '#f4ff9c', horn: 'bolt', pattern: 'zigzags',
      hatchPotion: 'acidBileTonic', eggGold: 342, eggDiamonds: 7,
      fireRate: 1.75, strikeDmg: 8,
      abilityName: 'Boiling Acid [Poison]',
      abilityDesc: 'Rapid sizzling acid ticks melt large HP pools! [X] 6 piercing arcs.'
    },
    frostblight: {
      id: 'frostblight', name: 'Frostblight', title: 'Rime-Toxin Dragon', role: 'offensive',
      color: '#2fe0a5', belly: '#c8fff0', horn: 'crystal', pattern: 'facets',
      hatchPotion: 'rimeVenomDraft', eggGold: 432, eggDiamonds: 7,
      fireRate: 1.7, strikeDmg: 9,
      abilityName: 'Cryo-Venom [Poison]',
      abilityDesc: 'Chilling teal-green fumes slow & drain foes! [X] Freeze + Shield.'
    },
    galetoxin: {
      id: 'galetoxin', name: 'Galetoxin', title: 'Miasma Gale Dragon', role: 'offensive',
      color: '#72d64b', belly: '#e4ffbf', horn: 'crescent', pattern: 'swirls',
      hatchPotion: 'miasmaMistBrew', eggGold: 540, eggDiamonds: 11,
      fireRate: 1.5, strikeDmg: 10,
      abilityName: 'Spreading Miasma [Poison]',
      abilityDesc: 'Toxic fume clouds splash nearby enemies! [X] 8 homing gusts + Speed.'
    },
    scorchtoxin: {
      id: 'scorchtoxin', name: 'Scorchtoxin', title: 'Sulfur Plague Dragon', role: 'offensive',
      color: '#b8e82a', belly: '#fff8b8', horn: 'curved', pattern: 'spots',
      hatchPotion: 'sulfurPlagueElixir', eggGold: 765, eggDiamonds: 14,
      fireRate: 1.55, strikeDmg: 13,
      abilityName: 'Sulfur Corrosion [Poison]',
      abilityDesc: 'Every 3rd tick erupts in a Corrosive Pop burst! [X] 8 orbs + 3s Stun.'
    },
    voidvenom: {
      id: 'voidvenom', name: 'Voidvenom', title: 'Abyssal Blight Dragon', role: 'offensive',
      color: '#52f27a', belly: '#d2ffde', horn: 'crescent', pattern: 'moons',
      hatchPotion: 'voidBlightDraught', eggGold: 1035, eggDiamonds: 18,
      fireRate: 1.35, strikeDmg: 16,
      abilityName: 'Siphon Toxin [Poison]',
      abilityDesc: 'Drains boss HP & restores +4 Mana every tick! [X] 10 homing shards.'
    },
    plaguefang: {
      id: 'plaguefang', name: 'Plaguefang', title: 'Dread Hydra Dragon', role: 'offensive',
      color: '#2ec963', belly: '#a9ffbd', horn: 'antler', pattern: 'zigzags',
      hatchPotion: 'hydraIchors', eggGold: 1440, eggDiamonds: 25,
      fireRate: 1.25, strikeDmg: 22,
      abilityName: 'Hydra Venom [Poison]',
      abilityDesc: 'Stacks up to 8x lethal venom melting bosses fast! [X] 12 fangs +3 Hearts.'
    },
    viridion: {
      id: 'viridion', name: 'Viridion', title: 'Plague Sovereign', role: 'offensive',
      color: '#4dff77', belly: '#eeffd6', horn: 'crown', pattern: 'filigree',
      hatchPotion: 'sovereignVenomElixir', eggGold: 0, eggDiamonds: 49,
      fireRate: 1.0, strikeDmg: 38,
      abilityName: 'Sovereign Meltdown [Legendary]',
      abilityDesc: 'Up to 10x stacks + Toxic Rupture bursts! [X] 16 beams + Full Mana + Stun.'
    }
  });

  // -----------------------------------------------------------------------
  // 3. POISON SPECS FOR ALL 9 POISON DRAGONS (Including Blightscale 'venom')
  // -----------------------------------------------------------------------
  const POISON_SPECS = {
    venom:       { flat: 3,  pctPerStack: 0.008, maxStacks: 4, dur: 5.5, tick: 0.45, color: '#52c44d', fume: '#7dff6b', bubble: '#9eff63' },
    mirefang:    { flat: 4,  pctPerStack: 0.010, maxStacks: 5, dur: 6.0, tick: 0.45, color: '#3eb857', fume: '#6bf288', bubble: '#9bff82', slow: true },
    cinderbile:  { flat: 6,  pctPerStack: 0.011, maxStacks: 6, dur: 5.5, tick: 0.35, color: '#9be32f', fume: '#c8ff4d', bubble: '#e4ff66', pierce: true },
    frostblight: { flat: 7,  pctPerStack: 0.011, maxStacks: 6, dur: 6.5, tick: 0.42, color: '#2fe0a5', fume: '#5cffcc', bubble: '#8cffdb', slow: true, pierce: true },
    galetoxin:   { flat: 8,  pctPerStack: 0.011, maxStacks: 6, dur: 6.5, tick: 0.40, color: '#72d64b', fume: '#98ff63', bubble: '#bfff78', homing: true, splash: true },
    scorchtoxin: { flat: 11, pctPerStack: 0.012, maxStacks: 7, dur: 7.0, tick: 0.40, color: '#b8e82a', fume: '#d9ff52', bubble: '#f0ff70', popBurst: 0.03 },
    voidvenom:   { flat: 14, pctPerStack: 0.013, maxStacks: 7, dur: 7.0, tick: 0.38, color: '#52f27a', fume: '#7dff9b', bubble: '#a6ffba', homing: true, manaPerTick: 4 },
    plaguefang:  { flat: 19, pctPerStack: 0.014, maxStacks: 8, dur: 7.5, tick: 0.36, color: '#2ec963', fume: '#52f285', bubble: '#85ffaa', pierce: true },
    viridion:    { flat: 28, pctPerStack: 0.015, maxStacks: 10, dur: 8.5, tick: 0.34, color: '#4dff77', fume: '#7dff96', bubble: '#b8ff6b', pierce: true, slow: true, popBurst: 0.04, manaPerTick: 5 }
  };

  // -----------------------------------------------------------------------
  // 4. BOSS HEALTH BAR TOXIC DRAIN UI (Cached DOM, Zero Per-Frame Thrash)
  // -----------------------------------------------------------------------
  let bossBarEl = null;
  let bossFillEl = null;
  let bossTrackEl = null;
  let bossTitleEl = null;
  let ghostEl = null;
  let badgeEl = null;
  let bubblesWrapEl = null;
  let lastHudKey = '';

  function ensureBossPoisonHUD() {
    if (!document.getElementById('poison-hud-style')) {
      const st = document.createElement('style');
      st.id = 'poison-hud-style';
      st.textContent = [
        '#boss-bar.is-poisoned {',
        '  border-color: rgba(88, 245, 112, 0.85) !important;',
        '}',
        '#boss-bar .boss-track { position: relative; overflow: hidden; }',
        '.boss-poison-ghost {',
        '  position: absolute; top: 0; left: 0; bottom: 0;',
        '  background: #c8ff6b;',
        '  opacity: 0;',
        '  transition: width 0.55s ease-out, opacity 0.25s ease;',
        '  pointer-events: none; z-index: 1;',
        '}',
        '#boss-bar.is-poisoned .boss-poison-ghost { opacity: 0.82; }',
        '#boss-bar.is-poisoned #boss-fill {',
        '  position: relative; z-index: 2;',
        '  background: linear-gradient(90deg, #1ea84a, #54f56e 65%, #a8ff52) !important;',
        '  transition: width 0.16s linear;',
        '}',
        '.boss-poison-tag {',
        '  display: none; margin-left: 7px; padding: 1px 6px; border-radius: 999px;',
        '  background: rgba(30, 110, 48, 0.92); border: 1px solid #85ff6b;',
        '  color: #dcffbd; font-size: 9.5px; font-weight: 800; vertical-align: middle;',
        '}',
        '#boss-bar.is-poisoned .boss-poison-tag { display: inline-block; }',
        '.boss-poison-bubbles {',
        '  position: absolute; inset: 0; pointer-events: none; z-index: 3; display: none; overflow: hidden;',
        '}',
        '#boss-bar.is-poisoned .boss-poison-bubbles { display: block; }',
        '.bpb-dot {',
        '  position: absolute; bottom: -4px; width: 5px; height: 5px; border-radius: 50%;',
        '  background: #c8ff6b; border: 1px solid #1b6b2f;',
        '  animation: bpbRise 1.1s linear infinite;',
        '}',
        '@keyframes bpbRise {',
        '  0% { transform: translateY(0) scale(0.7); opacity: 0.95; }',
        '  75% { transform: translateY(-12px) scale(1.15); opacity: 0.85; }',
        '  100% { transform: translateY(-16px) scale(1.45); opacity: 0; }',
        '}'
      ].join('\n');
      document.head.appendChild(st);
    }

    if (!bossBarEl) bossBarEl = document.getElementById('boss-bar');
    if (!bossFillEl) bossFillEl = document.getElementById('boss-fill');
    if (!bossTitleEl) bossTitleEl = document.getElementById('boss-name');
    if (!bossBarEl || !bossFillEl) return false;
    if (!bossTrackEl) bossTrackEl = bossFillEl.parentNode;

    if (!ghostEl && bossTrackEl) {
      ghostEl = document.createElement('div');
      ghostEl.className = 'boss-poison-ghost';
      ghostEl.style.width = '100%';
      bossTrackEl.insertBefore(ghostEl, bossFillEl);
    }
    if (!bubblesWrapEl && bossTrackEl) {
      bubblesWrapEl = document.createElement('div');
      bubblesWrapEl.className = 'boss-poison-bubbles';
      bubblesWrapEl.innerHTML = [
        '<span class="bpb-dot" style="left:12%;animation-delay:0s;"></span>',
        '<span class="bpb-dot" style="left:31%;animation-delay:0.28s;"></span>',
        '<span class="bpb-dot" style="left:52%;animation-delay:0.55s;"></span>',
        '<span class="bpb-dot" style="left:71%;animation-delay:0.18s;"></span>',
        '<span class="bpb-dot" style="left:86%;animation-delay:0.75s;"></span>'
      ].join('');
      bossTrackEl.appendChild(bubblesWrapEl);
    }
    if (!badgeEl && bossTitleEl && bossTitleEl.parentNode) {
      badgeEl = document.createElement('span');
      badgeEl.className = 'boss-poison-tag';
      bossTitleEl.parentNode.insertBefore(badgeEl, bossTitleEl.nextSibling);
    }
    return true;
  }

  function syncBossPoisonHUD(g, boss) {
    if (!ensureBossPoisonHUD()) return;
    const active = !!(boss && boss.active && !boss.defeated && !boss.dead && boss._pxTimer > 0);
    const pct = boss && boss.maxHp > 0 ? Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100)) : 0;
    const stacks = active ? (boss._pxStacks || 1) : 0;
    const dps = active ? Math.round(boss._pxLastDps || 0) : 0;
    const key = (active ? '1' : '0') + ':' + stacks + ':' + Math.round(pct * 2) + ':' + dps + ':' + (g.graphicsLow ? 'L' : 'H');
    if (lastHudKey === key) return;
    lastHudKey = key;

    bossBarEl.classList.toggle('is-poisoned', active);
    if (bubblesWrapEl) bubblesWrapEl.style.visibility = g.graphicsLow ? 'hidden' : 'visible';
    if (active) {
      const pctStr = pct.toFixed(1) + '%';
      bossFillEl.style.width = pctStr;
      if (ghostEl) {
        // Keep trailing ghost bar slightly behind current fill so the melt is visible
        const prevW = parseFloat(ghostEl.style.width);
        if (isNaN(prevW) || prevW < pct) ghostEl.style.width = Math.min(100, pct + 3.5).toFixed(1) + '%';
        setTimeout(function () {
          if (ghostEl) ghostEl.style.width = pctStr;
        }, 120);
      }
      if (badgeEl) badgeEl.textContent = '☠ x' + stacks + ' (-' + dps + '/s)';
    } else if (ghostEl) {
      ghostEl.style.width = pct.toFixed(1) + '%';
    }
  }

  // -----------------------------------------------------------------------
  // 5. CORE POISON ENGINE (BUBBLES, POPPING RINGS, RISING FUMES & SCALED DoT)
  // -----------------------------------------------------------------------
  const PoisonSystem = {
    bubbles: [],
    pops: [],
    fumes: [],

    reset() {
      this.bubbles.length = 0;
      this.pops.length = 0;
      this.fumes.length = 0;
      lastHudKey = '';
    },

    spawnBubble(g, x, y, spreadX, spec) {
      const cap = g && g.graphicsLow ? 14 : 34;
      if (this.bubbles.length >= cap) this.bubbles.shift();
      this.bubbles.push({
        x: x + (Math.random() - 0.5) * spreadX,
        y: y + (Math.random() - 0.5) * 16,
        vy: 34 + Math.random() * 38,
        wobble: Math.random() * Math.PI * 2,
        r: 2.8 + Math.random() * 3.4,
        maxR: 6.2 + Math.random() * 3.4,
        life: 0.65 + Math.random() * 0.55,
        maxLife: 1.1,
        color: (spec && spec.bubble) || '#9eff63',
        rim: (spec && spec.color) || '#2ec963'
      });
    },

    spawnFume(g, x, y, spreadX, spec) {
      const cap = g && g.graphicsLow ? 10 : 24;
      if (this.fumes.length >= cap) this.fumes.shift();
      this.fumes.push({
        x: x + (Math.random() - 0.5) * spreadX,
        y: y - 4 + (Math.random() - 0.5) * 14,
        vy: 22 + Math.random() * 20,
        vx: (Math.random() - 0.5) * 16,
        r: 7 + Math.random() * 6,
        life: 0.85 + Math.random() * 0.45,
        maxLife: 1.25,
        color: (spec && spec.fume) || '#6bf288'
      });
    },

    spawnPop(g, x, y, color) {
      const cap = g && g.graphicsLow ? 10 : 22;
      if (this.pops.length >= cap) this.pops.shift();
      this.pops.push({
        x: x, y: y, r: 4, life: 0.22, maxLife: 0.22, color: color || '#b8ff6b'
      });
    },

    applyPoison(g, target, isBoss, spec, isStrike, dragonData) {
      if (!target || !spec) return;
      const awakened = !!(dragonData && dragonData.awakened);
      const stage = (dragonData && typeof dragonData.stage === 'number') ? dragonData.stage : 0;
      const maxStacks = spec.maxStacks + (awakened ? 2 : 0);
      const addStacks = isStrike ? 3 : 1;

      target._pxSpec = spec;
      target._pxStacks = Math.min(maxStacks, (target._pxStacks || 0) + addStacks);
      target._pxTimer = Math.max(target._pxTimer || 0, spec.dur + (awakened ? 1.5 : 0));
      target._pxInterval = spec.tick || 0.4;
      target._pxMult = (1 + stage * 0.14) * (awakened ? 1.35 : 1.0);
      if (typeof target._pxTick !== 'number') target._pxTick = 0.25;
      if (typeof target._pxTickCount !== 'number') target._pxTickCount = 0;

      // Keep legacy poisonTimer non-zero for compatibility, suppress ch2's 1-dmg silent tick
      target.poisonTimer = target._pxTimer;
      target.poisonTick = -999;

      if (spec.slow && !isBoss) target.slowTimer = Math.max(target.slowTimer || 0, 3.0);

      // Immediate juicy green bubble & fume burst on hit
      const spread = isBoss ? 58 : 28;
      const bCount = g && g.graphicsLow ? 2 : (isBoss ? 5 : 3);
      for (let i = 0; i < bCount; i++) this.spawnBubble(g, target.x, target.y, spread, spec);
      this.spawnFume(g, target.x, target.y - 8, spread, spec);
    },

    finishEnemy(g, e) {
      e.dead = true;
      e._pxTimer = 0;
      e.poisonTimer = 0;
      const lvState = g.getLevelState ? g.getLevelState(g.level.id) : null;
      if (lvState && !lvState.deadEnemies.includes(e.id)) lvState.deadEnemies.push(e.id);
      if (Array.isArray(g.lootDrops)) {
        g.lootDrops.push({ x: e.x, y: e.y - 10, vx: (Math.random() - 0.5) * 110, vy: -220, amount: 4 });
      }
      if (typeof g.saveProgress === 'function') g.saveProgress();
    },

    finishBoss(g, b) {
      b.hp = 0;
      b.defeated = true;
      b._pxTimer = 0;
      b.poisonTimer = 0;
      if (g.getLevelState) g.getLevelState(g.level.id).bossDefeated = true;
      g.slowMo = 1.4;
      g.camera.shake = 14;
      syncBossPoisonHUD(g, b);
      const bossBar = document.getElementById('boss-bar');
      if (bossBar) bossBar.classList.remove('visible');
      if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
      if (Array.isArray(g.clearedLevels) && !g.clearedLevels.includes(g.level.id)) g.clearedLevels.push(g.level.id);
      const nextLvl = g.level.portal && g.level.portal.nextLevel;
      if (nextLvl && typeof LEVELS !== 'undefined' && LEVELS[nextLvl] && !g.unlockedLevels.includes(nextLvl)) {
        g.unlockedLevels.push(nextLvl);
      }
      const lvlNum = parseInt(String(g.level.id).replace(/\D/g, ''), 10) || 1;
      const bossGold = 25 + lvlNum * 5 + (b.isFinalBoss ? 40 : 0);
      g.gold = (g.gold || 0) + bossGold;
      g.diamonds = (g.diamonds || 0) + 3;
      if (g.ingredients) g.ingredients.dragonScale = (g.ingredients.dragonScale || 0) + 1;
      if (g.addFloatingText) {
        g.addFloatingText(b.x, b.y - 72, '+' + bossGold + ' Gold!', '#ffd54a');
        g.addFloatingText(b.x, b.y - 46, b.name + ' Melted by Poison! +3D & Scale', '#6bf288');
      }
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      if (typeof g.saveProgress === 'function') g.saveProgress();
      if (b.isFinalBoss && typeof g.showVictoryOverlay === 'function') {
        setTimeout(function () { g.showVictoryOverlay(); }, 1400);
      }
    },

    tickTarget(g, target, isBoss, dt) {
      if (!target || target._pxTimer <= 0) return;
      target._pxTimer = Math.max(0, target._pxTimer - dt);
      target.poisonTimer = target._pxTimer;
      target.poisonTick = -999;

      const spec = target._pxSpec || POISON_SPECS.venom;
      const stacks = target._pxStacks || 1;
      const interval = target._pxInterval || 0.4;
      const spread = isBoss ? 64 : 30;

      // Continuous rising green fumes & bubbles while poisoned
      target._pxFxCd = (target._pxFxCd || 0) - dt;
      if (target._pxFxCd <= 0) {
        target._pxFxCd = g.graphicsLow ? 0.28 : (isBoss ? 0.11 : 0.18);
        this.spawnBubble(g, target.x, target.y, spread, spec);
        if (Math.random() < (isBoss ? 0.8 : 0.55)) {
          this.spawnFume(g, target.x, target.y - 6, spread, spec);
        }
      }

      // Periodic visible HP drain tick
      target._pxTick = (target._pxTick || 0) - dt;
      if (target._pxTick <= 0) {
        target._pxTick = interval;
        target._pxTickCount = (target._pxTickCount || 0) + 1;

        const maxHp = target.maxHp || 20;
        const pctDps = maxHp * spec.pctPerStack * stacks;
        const flatDps = spec.flat * (1 + (stacks - 1) * 0.45);
        const dps = Math.max(flatDps, pctDps) * (target._pxMult || 1);
        target._pxLastDps = dps;

        let dmg = Math.max(1, Math.round(dps * interval));
        let burstTag = '';

        // Scorchtoxin / Viridion Corrosive Pop burst every 3rd tick!
        if (spec.popBurst && target._pxTickCount % 3 === 0) {
          const extra = Math.max(4, Math.round(maxHp * spec.popBurst));
          dmg += extra;
          burstTag = ' POP!';
          for (let k = 0; k < (g.graphicsLow ? 2 : 4); k++) {
            this.spawnBubble(g, target.x, target.y - 10, spread, spec);
            this.spawnPop(g, target.x + (Math.random() - 0.5) * spread, target.y - 18 - Math.random() * 18, spec.bubble);
          }
        }

        // Voidvenom / Viridion Mana Siphon on boss ticks
        if (spec.manaPerTick && g.player) {
          g.player.mana = Math.min(g.player.maxMana, g.player.mana + spec.manaPerTick);
          if (g.ui && g.ui.updateManaOnly) g.ui.updateManaOnly(g.player);
        }

        // Galetoxin Miasma splash to nearby enemies
        if (spec.splash && Array.isArray(g.enemies)) {
          for (let i = 0; i < g.enemies.length; i++) {
            const other = g.enemies[i];
            if (other !== target && !other.dead && Math.hypot(other.x - target.x, other.y - target.y) < 130) {
              other.hp -= Math.max(1, Math.round(dmg * 0.5));
              other.hitFlash = 0.1;
              if (other.hp <= 0) this.finishEnemy(g, other);
            }
          }
        }

        target.hp -= dmg;
        target.hitFlash = 0.12;

        // Visible floating toxic damage tick
        if (g.addFloatingText) {
          const jx = (Math.random() - 0.5) * (isBoss ? 44 : 18);
          g.addFloatingText(target.x + jx, target.y - (isBoss ? 48 : 28), '-' + dmg + ' ☠' + burstTag, spec.bubble || '#9eff63');
        }

        if (isBoss) {
          syncBossPoisonHUD(g, target);
          if (target.hp <= 0) this.finishBoss(g, target);
        } else if (target.hp <= 0) {
          this.finishEnemy(g, target);
        }
      }

      if (target._pxTimer <= 0) {
        target._pxStacks = 0;
        target.poisonTimer = 0;
      }
    },

    update(g, dt) {
      if (!g || !g.level) return;
      if (this._lvlId !== g.level.id) {
        this._lvlId = g.level.id;
        this.reset();
      }
      if (g.mode !== 'playing') return;

      // Tick all poisoned enemies
      if (Array.isArray(g.enemies)) {
        for (let i = 0; i < g.enemies.length; i++) {
          const e = g.enemies[i];
          if (!e.dead && e._pxTimer > 0) this.tickTarget(g, e, false, dt);
        }
      }

      // Tick poisoned boss & sync toxic boss health bar
      const boss = g.miniBoss && !g.miniBoss.defeated ? g.miniBoss : null;
      if (boss && boss.active) {
        if (boss._pxTimer > 0) this.tickTarget(g, boss, true, dt);
        syncBossPoisonHUD(g, boss);
      } else {
        syncBossPoisonHUD(g, null);
      }

      // Update rising bubbles -> pop when life ends!
      const t = g.time || 0;
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.life -= dt;
        b.y -= b.vy * dt;
        b.x += Math.sin(t * 7 + b.wobble) * 16 * dt;
        b.r = Math.min(b.maxR, b.r + dt * 3.4);
        if (b.life <= 0) {
          this.spawnPop(g, b.x, b.y, b.color);
          this.bubbles.splice(i, 1);
        }
      }

      // Update pop rings
      for (let i = this.pops.length - 1; i >= 0; i--) {
        const p = this.pops[i];
        p.life -= dt;
        p.r += 48 * dt;
        if (p.life <= 0) this.pops.splice(i, 1);
      }

      // Update rising green fumes
      for (let i = this.fumes.length - 1; i >= 0; i--) {
        const f = this.fumes[i];
        f.life -= dt;
        f.y -= f.vy * dt;
        f.x += (f.vx + Math.sin(t * 3 + i) * 12) * dt;
        f.r += dt * 7.5;
        if (f.life <= 0) this.fumes.splice(i, 1);
      }
    },

    drawWorld(g, ctx, t) {
      if (!g || !g.level) return;
      const camX = g.camera ? g.camera.x : 0;
      const viewL = camX - 160;
      const viewR = camX + (g.viewW || 1280) + 160;

      ctx.save();

      // 1. Rising green toxic fumes (behind bubbles)
      for (let i = 0; i < this.fumes.length; i++) {
        const f = this.fumes[i];
        if (f.x < viewL || f.x > viewR) continue;
        const a = Math.max(0, Math.min(1, f.life / f.maxLife)) * 0.26;
        ctx.globalAlpha = a;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 2. Poisoned target auras & stack badges (Bosses & Enemies)
      const drawBadge = function (target, isBoss) {
        if (!target || !(target._pxTimer > 0) || target.x < viewL || target.x > viewR) return;
        const spec = target._pxSpec || POISON_SPECS.venom;
        const rad = isBoss ? 44 : 24;
        ctx.strokeStyle = spec.bubble || '#9eff63';
        ctx.lineWidth = isBoss ? 2.4 : 1.8;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(target.x, target.y, rad + Math.sin(t * 7) * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Stack pill above poisoned boss/enemy
        const stacks = target._pxStacks || 1;
        const tag = isBoss ? ('☠ POISON x' + stacks) : ('☠ x' + stacks);
        ctx.font = '800 10px "Trebuchet MS", sans-serif';
        const tw = ctx.measureText(tag).width + 12;
        const by = target.y - (isBoss ? 62 : 44);
        ctx.fillStyle = 'rgba(12, 38, 18, 0.88)';
        ctx.strokeStyle = spec.bubble || '#9eff63';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(target.x - tw * 0.5, by - 9, tw, 16, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e4ffbd';
        ctx.textAlign = 'center';
        ctx.fillText(tag, target.x, by + 2.5);
      };

      if (Array.isArray(g.enemies)) {
        for (let i = 0; i < g.enemies.length; i++) {
          if (!g.enemies[i].dead && g.enemies[i]._pxTimer > 0) drawBadge(g.enemies[i], false);
        }
      }
      if (g.miniBoss && g.miniBoss.active && !g.miniBoss.defeated && g.miniBoss._pxTimer > 0) {
        drawBadge(g.miniBoss, true);
      }

      // 3. Rising green bubbles with bright specular dot
      for (let i = 0; i < this.bubbles.length; i++) {
        const b = this.bubbles[i];
        if (b.x < viewL || b.x > viewR) continue;
        const a = Math.max(0.25, Math.min(1, b.life / 0.45));
        ctx.globalAlpha = a;
        ctx.fillStyle = b.color;
        ctx.strokeStyle = b.rim;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Crisp highlight dot
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, Math.max(1, b.r * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Popping bubble rings & droplets
      for (let i = 0; i < this.pops.length; i++) {
        const p = this.pops[i];
        if (p.x < viewL || p.x > viewR) continue;
        const frac = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = frac;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
        // 3 tiny popping droplets
        ctx.fillStyle = p.color;
        for (let d = 0; d < 3; d++) {
          const ang = (d / 3) * Math.PI * 2 + 0.4;
          ctx.beginPath();
          ctx.arc(p.x + Math.cos(ang) * (p.r + 2), p.y + Math.sin(ang) * (p.r + 2), 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      ctx.restore();
    }
  };

  window.PoisonSystem = PoisonSystem;

  // -----------------------------------------------------------------------
  // 6. HOOK DRAGON STRIKES, AUTO-ATTACKS, POTION DRINKING & WORLD RENDERING
  // -----------------------------------------------------------------------
  if (typeof Chapter2Manager !== 'undefined' && Chapter2Manager.prototype) {
    // A. Custom [X] Dragon Strikes for all 8 new Poison Dragons
    const origStrike = Chapter2Manager.prototype.triggerDragonStrike;
    Chapter2Manager.prototype.triggerDragonStrike = function () {
      const g = this.game;
      const off = this.getActiveOffensiveDragon();
      const newIds = ['mirefang', 'cinderbile', 'frostblight', 'galetoxin', 'scorchtoxin', 'voidvenom', 'plaguefang', 'viridion'];
      if (!off || !newIds.includes(off.def.id)) {
        return origStrike.call(this);
      }
      if (g.mode !== 'playing') return;
      if (this.strikeCooldown > 0) {
        g.showLumiHint('Dragon Strike recharging (' + Math.ceil(this.strikeCooldown) + 's)...');
        return;
      }

      const data = off.data;
      const def = off.def;
      const spec = POISON_SPECS[def.id];
      const sx = g.dragonCompanion.x;
      const sy = g.dragonCompanion.y;
      const dmg = def.strikeDmg + (data.awakened ? 6 : 0) + data.stage * 2;
      const baseCd = data.awakened ? 3.8 : this.strikeMaxCd;
      this.strikeCooldown = (g.ch11 && g.ch11.overdriveTimer > 0) ? baseCd * 0.5 : baseCd;
      this.usedStrike = true;

      g.audio.init();
      if (g.audio.playDragonAttack) g.audio.playDragonAttack('venom', true);
      g.camera.shake = 10;

      const target = this.findNearestTarget(sx, sy, 740);
      const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

      let count = 6;
      let spread = 0.14;
      let speed = 560;
      let banner = def.name.toUpperCase() + ': TOXIC STRIKE!';

      if (def.id === 'mirefang') {
        count = 5;
        g.player.hp = Math.min(g.player.maxHp, g.player.hp + 1);
        banner = 'MIRE DELUGE! +1 Heart & Bog Rot';
      } else if (def.id === 'cinderbile') {
        count = 6; speed = 590;
        banner = 'CAUSTIC BOIL! Rapid Acid Melt';
      } else if (def.id === 'frostblight') {
        count = 6;
        g.player.shieldActive = true;
        for (let i = 0; i < (g.enemies || []).length; i++) {
          if (!g.enemies[i].dead) g.enemies[i].freezeTimer = Math.max(g.enemies[i].freezeTimer || 0, 2.5);
        }
        banner = 'PERMAFROST TOXIN! Freeze & Shield';
      } else if (def.id === 'galetoxin') {
        count = 8;
        g.player.buffs.speed = Math.max(g.player.buffs.speed || 0, 10);
        banner = 'MIASMA CYCLONE! +10s Speed';
      } else if (def.id === 'scorchtoxin') {
        count = 8;
        for (let i = 0; i < (g.enemies || []).length; i++) {
          if (!g.enemies[i].dead) g.enemies[i].stunTimer = Math.max(g.enemies[i].stunTimer || 0, 3.0);
        }
        banner = 'SULFUR ERUPTION! Corrosive Pop + Stun';
      } else if (def.id === 'voidvenom') {
        count = 10; speed = 600;
        g.player.mana = Math.min(g.player.maxMana, g.player.mana + 45);
        banner = 'BLIGHT NOVA! +45 Mana & Siphon';
      } else if (def.id === 'plaguefang') {
        count = 12; speed = 620; spread = 0.11;
        g.player.hp = Math.min(g.player.maxHp, g.player.hp + 3);
        g.gold = (g.gold || 0) + 30;
        banner = 'HYDRA FANGS! +3 Hearts & +30G';
      } else if (def.id === 'viridion') {
        count = 16; speed = 660; spread = 0.095;
        g.player.hp = Math.min(g.player.maxHp, g.player.hp + 4);
        g.player.mana = g.player.maxMana;
        g.player.shieldActive = true;
        for (let i = 0; i < (g.enemies || []).length; i++) {
          if (!g.enemies[i].dead) g.enemies[i].stunTimer = Math.max(g.enemies[i].stunTimer || 0, 4.0);
        }
        for (let i = 0; i < (g.enemyProjectiles || []).length; i++) {
          g.enemyProjectiles[i].vx *= 0.35;
          g.enemyProjectiles[i].vy *= 0.35;
        }
        banner = 'SOVEREIGN BLIGHTSTORM! Meltdown';
      }

      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 30, banner, spec.bubble || def.color);

      for (let i = 0; i < count; i++) {
        const offAng = (i - (count - 1) * 0.5) * spread;
        this.dragonProjectiles.push({
          x: sx, y: sy,
          vx: Math.cos(baseAng + offAng) * speed,
          vy: Math.sin(baseAng + offAng) * speed,
          dmg: dmg,
          color: i % 2 === 0 ? def.color : (spec.bubble || def.color),
          type: def.id,
          poison: true,
          isStrike: true,
          homing: !!spec.homing,
          pierce: true,
          slow: !!spec.slow,
          manaSteal: spec.manaPerTick || 0,
          radius: def.id === 'viridion' ? 13 : 10,
          life: 1.75
        });
      }
    };

    // B. Auto-attack poison tagging + accurate collision poison stacking
    const origCh2Update = Chapter2Manager.prototype.update;
    Chapter2Manager.prototype.update = function (dt) {
      const g = this.game;
      const activeDragon = g && g.getActiveDragon ? g.getActiveDragon() : null;

      if (g && g.mode === 'playing' && Array.isArray(this.dragonProjectiles)) {
        for (let i = 0; i < this.dragonProjectiles.length; i++) {
          const dp = this.dragonProjectiles[i];
          const spec = POISON_SPECS[dp.type];
          if (!spec) continue;
          if (!dp._pxInit) {
            dp._pxInit = true;
            dp.poison = true;
            if (spec.homing) dp.homing = true;
            if (spec.pierce) dp.pierce = true;
            if (spec.slow) dp.slow = true;
            dp._pxHit = new Set();
          }

          // Detect poison projectile hits on enemies
          if (Array.isArray(g.enemies)) {
            for (let j = 0; j < g.enemies.length; j++) {
              const e = g.enemies[j];
              if (e.dead || dp._pxHit.has('e' + e.id)) continue;
              if (Math.hypot(dp.x - e.x, dp.y - e.y) < 34) {
                dp._pxHit.add('e' + e.id);
                PoisonSystem.applyPoison(g, e, false, spec, !!dp.isStrike, activeDragon);
              }
            }
          }

          // Detect poison projectile hits on active boss
          const b = g.miniBoss;
          if (b && b.active && !b.defeated && !dp._pxHit.has('boss')) {
            if (Math.hypot(dp.x - b.x, dp.y - b.y) < 50) {
              dp._pxHit.add('boss');
              PoisonSystem.applyPoison(g, b, true, spec, !!dp.isStrike, activeDragon);
            }
          }
        }
      }

      const res = origCh2Update.apply(this, arguments);

      // Ensure any newly auto-fired poison projectile is tagged immediately
      if (g && g.mode === 'playing' && Array.isArray(this.dragonProjectiles)) {
        for (let i = 0; i < this.dragonProjectiles.length; i++) {
          const dp = this.dragonProjectiles[i];
          const spec = POISON_SPECS[dp.type];
          if (spec && !dp._pxInit) {
            dp._pxInit = true;
            dp.poison = true;
            if (spec.homing) dp.homing = true;
            if (spec.pierce) dp.pierce = true;
            if (spec.slow) dp.slow = true;
            dp._pxHit = new Set();
          }
        }
      }
      return res;
    };
  }

  // Hook Game.prototype.update & drinkPotion (Zero edits to game.js)
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origUpdate = Game.prototype.update;
    Game.prototype.update = function (dt) {
      const res = origUpdate.apply(this, arguments);
      PoisonSystem.update(this, typeof dt === 'number' ? Math.min(dt, 0.05) : 0.016);
      return res;
    };

    const origDrink = Game.prototype.drinkPotion;
    Game.prototype.drinkPotion = function (potionId) {
      const had = this.potions && this.potions[potionId] > 0;
      const res = origDrink.apply(this, arguments);
      if (!had || !this.player) return res;

      if (potionId === 'bogVenomBrew') {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 3);
      } else if (potionId === 'acidBileTonic') {
        this.player.buffs.firePower = Math.max(this.player.buffs.firePower || 0, 35);
      } else if (potionId === 'rimeVenomDraft') {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 3);
        this.player.shieldActive = true;
      } else if (potionId === 'miasmaMistBrew') {
        this.player.buffs.speed = Math.max(this.player.buffs.speed || 0, 35);
        this.player.buffs.featherfall = Math.max(this.player.buffs.featherfall || 0, 35);
      } else if (potionId === 'sulfurPlagueElixir') {
        this.player.buffs.firePower = Math.max(this.player.buffs.firePower || 0, 45);
        this.player.mana = this.player.maxMana;
      } else if (potionId === 'voidBlightDraught') {
        this.player.mana = this.player.maxMana;
        this.player.invuln = Math.max(this.player.invuln || 0, 12);
        this.player.buffs.speed = Math.max(this.player.buffs.speed || 0, 30);
      } else if (potionId === 'hydraIchors') {
        this.player.hp = this.player.maxHp;
        this.player.shieldActive = true;
        this.player.buffs.firePower = Math.max(this.player.buffs.firePower || 0, 40);
      } else if (potionId === 'sovereignVenomElixir') {
        this.player.hp = this.player.maxHp;
        this.player.mana = this.player.maxMana;
        this.player.invuln = Math.max(this.player.invuln || 0, 25);
        if (this.ch2) this.ch2.strikeCooldown = 0;
      } else {
        return res;
      }
      if (this.ui && this.ui.syncHUD) this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
      return res;
    };
  }

  // Chain into BiomeVariety.drawWorld for world-space bubbles, pops & rising fumes
  if (window.BiomeVariety) {
    const origDrawWorld = window.BiomeVariety.drawWorld;
    window.BiomeVariety.drawWorld = function (g, ctx, t) {
      if (origDrawWorld) origDrawWorld.call(this, g, ctx, t);
      PoisonSystem.drawWorld(g, ctx, t);
    };
  }
})();
