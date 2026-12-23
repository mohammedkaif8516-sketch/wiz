'use strict';

// =========================================================================
// EVOLVING SPELLBOOK, ELEMENTAL REACTIONS & STARLIGHT GRAZE
// - 3-Tier Spell Evolutions: Prism Fork, Phoenix Arc, Shatter Nova, Vine Grapple
// - 4 Player + Dragon Elemental Combos: Thermal Shatter, Wildfire Pop,
//   Root-Bind Bloom, Starlight Overcharge
// - Starlight Graze: True near-miss bullet dodging (+8 Mana & 5-streak Surge)
// Strict Eco/Battery Safe: Flat fills, viewport culling, zero backdrop-filter
// =========================================================================

(function initEvolvingSpellbook() {
  const STORAGE_KEY = 'hatchery_spellbook_v1';
  const GRAZE_SCALE = [523.25, 587.33, 659.25, 783.99, 880.00];

  const SPELL_TIERS = {
    lightBolt: [
      {
        tier: 1, name: 'Light Bolt', color: '#7cf7ff',
        desc: 'Fast arcane bolt aimed straight ahead.'
      },
      {
        tier: 2, name: 'Twin Ray', color: '#7cf7ff',
        gold: 45, herbs: { glowmoss: 2, starShard: 1 },
        desc: '+25% speed, +2 damage, and fires a tight parallel twin beam.'
      },
      {
        tier: 3, name: 'Prism Fork', color: '#b8f7ff',
        gold: 140, herbs: { prismShard: 2, dragonScale: 1 },
        desc: 'Splits on hit into 3 refracted prism bolts that seek nearby foes or curve back into solo bosses.'
      }
    ],
    fireBurst: [
      {
        tier: 1, name: 'Fire Burst', color: '#ff7a3d',
        desc: 'Twin horizontal fireballs launched left and right.'
      },
      {
        tier: 2, name: 'Ember Wave', color: '#ff8a3d',
        gold: 55, herbs: { fireBlossom: 2, emberCore: 1 },
        desc: '+3 damage, longer reach, and scorches hit foes for 2s.'
      },
      {
        tier: 3, name: 'Phoenix Arc', color: '#ffbe42',
        gold: 160, herbs: { solarEmber: 2, dragonScale: 1 },
        desc: 'Launches twin sweeping high-arc flame crescents that pierce 1 foe and prime fire combos.'
      }
    ],
    frostShield: [
      {
        tier: 1, name: 'Frost Shield', color: '#6ef2ff',
        desc: 'Crystalline barrier that absorbs 1 incoming hit.'
      },
      {
        tier: 2, name: 'Glacial Ward', color: '#7cf7ff',
        gold: 50, herbs: { frostPetal: 2, moonDew: 1 },
        desc: 'Restores +15 Mana when broken and adds +0.5s grace invulnerability.'
      },
      {
        tier: 3, name: 'Shatter Nova', color: '#a8f9ff',
        gold: 150, herbs: { borealShard: 2, dragonScale: 1 },
        desc: 'Breaking the shield—or recasting [3] while shielded—freezes foes in 190px, staggers bosses & clears shots.'
      }
    ],
    vineGrab: [
      {
        tier: 1, name: 'Vine Grab', color: '#7db556',
        desc: 'Short emerald vine bolt that pulls nearby collectibles.'
      },
      {
        tier: 2, name: 'Thorn Lash', color: '#5be078',
        gold: 45, herbs: { glowmoss: 2, abyssPearl: 1 },
        desc: '110px loot-pull radius, +2 damage, and slows hit foes for 2.5s.'
      },
      {
        tier: 3, name: 'Vine Grapple', color: '#4dff88',
        gold: 140, herbs: { verdantSap: 2, dragonScale: 1 },
        desc: 'Latches onto forward/upper ledges, vines, or lanterns within 260px and zips you smoothly to safety.'
      }
    ]
  };

  function loadTiers() {
    const def = { lightBolt: 1, fireBurst: 1, frostShield: 1, vineGrab: 1 };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      Object.keys(def).forEach(function (k) {
        if (typeof parsed[k] === 'number') {
          def[k] = Math.max(1, Math.min(3, Math.round(parsed[k])));
        }
      });
    } catch (_) {}
    return def;
  }

  function saveTiers(tiers) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tiers));
    } catch (_) {}
  }

  function getActiveBoss(g) {
    const b = g && (g.miniBoss || g.boss);
    if (!b || b.dead || b.defeated || !b.active || (typeof b.hp === 'number' && b.hp <= 0)) return null;
    return b;
  }

  function syncBossBar(boss) {
    const fill = document.getElementById('boss-fill');
    if (fill && boss && boss.maxHp > 0) {
      fill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
    }
  }

  function burstParticles(g, x, y, color, count) {
    if (!g || !g.spawnParticle) return;
    const n = g.graphicsLow ? Math.min(3, count || 4) : Math.min(6, count || 5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      g.spawnParticle({
        x: x, y: y,
        vx: Math.cos(a) * 95,
        vy: Math.sin(a) * 95 - 18,
        r: 2.5,
        color: color || '#7cf7ff',
        life: 0.42
      });
    }
  }

  function playReactionSfx(g, kind) {
    if (!g || !g.audio || typeof g.audio.playTone !== 'function') return;
    if (kind === 'shatter') {
      g.audio.playTone(980, 0.14, 'triangle', 0.11, 1480, 0);
      g.audio.playTone(320, 0.22, 'sawtooth', 0.09, 140, 0.03, 900);
    } else if (kind === 'wildfire') {
      g.audio.playTone(220, 0.2, 'sawtooth', 0.11, 95, 0, 720);
      g.audio.playTone(540, 0.16, 'triangle', 0.08, 780, 0.04);
    } else if (kind === 'rootbind') {
      g.audio.playTone(440, 0.16, 'sine', 0.09, 554, 0);
      g.audio.playTone(659, 0.18, 'triangle', 0.08, 880, 0.04);
    } else if (kind === 'overcharge') {
      g.audio.playTone(720, 0.14, 'sawtooth', 0.09, 1280, 0, 1200);
      g.audio.playTone(1046, 0.14, 'triangle', 0.08, 1396, 0.03);
    } else if (kind === 'nova') {
      g.audio.playTone(840, 0.24, 'triangle', 0.12, 320, 0);
      g.audio.playTone(1240, 0.18, 'sine', 0.08, 620, 0.03);
    } else if (kind === 'grapple') {
      g.audio.playTone(340, 0.15, 'triangle', 0.09, 680, 0);
    }
  }

  function getWingFlightActive(g) {
    if (!g || !g.player) return false;
    if (g.player._wingFlying || g.player.wingFlightTimer > 0) return true;
    if (window.WingPotions && typeof window.WingPotions.isFlying === 'function' && window.WingPotions.isFlying()) return true;
    return false;
  }

  function collectAllEnemyShots(g) {
    const out = [];
    if (Array.isArray(g.enemyProjectiles)) {
      for (let i = 0; i < g.enemyProjectiles.length; i++) out.push(g.enemyProjectiles[i]);
    }
    const st = window.LevelIdentity && window.LevelIdentity.state;
    if (st) {
      if (Array.isArray(st.shots)) for (let i = 0; i < st.shots.length; i++) out.push(st.shots[i]);
      if (st._c69 && Array.isArray(st._c69.bolts)) for (let i = 0; i < st._c69.bolts.length; i++) out.push(st._c69.bolts[i]);
      if (st._c1012 && Array.isArray(st._c1012.bolts)) for (let i = 0; i < st._c1012.bolts.length; i++) out.push(st._c1012.bolts[i]);
      if (st._c1315 && Array.isArray(st._c1315.bolts)) for (let i = 0; i < st._c1315.bolts.length; i++) out.push(st._c1315.bolts[i]);
      if (st._c16 && Array.isArray(st._c16.waves)) for (let i = 0; i < st._c16.waves.length; i++) out.push(st._c16.waves[i]);
    }
    return out;
  }

  // -----------------------------------------------------------------------
  // RUNTIME STATE
  // -----------------------------------------------------------------------
  let liveGame = null;
  let modalEl = null;
  let bodyEl = null;
  let subEl = null;
  let tabUpgradeEl = null;
  let tabCombosEl = null;
  let activeTab = 'evolve';
  let prevMode = 'playing';

  const SB = {
    tiers: loadTiers(),
    grapple: null,         // { tx, ty, timer, dur }
    motes: [],             // Homing Mana Motes from Root-Bind Bloom
    rings: [],             // Expanding flat shockwave rings (Shatter Nova, Wildfire, Graze Surge)
    arcs: [],              // Chain lightning segments (Starlight Overcharge)
    grazeArcs: [],         // Near-miss crescent arcs around player
    grazeCd: 0,
    grazeStreak: 0,
    grazeStreakTimer: 0,
    lastBadgeState: '',
    prevLevelId: null,

    getTier(spellId) {
      return this.tiers[spellId] || 1;
    },

    getTierInfo(spellId, tier) {
      const list = SPELL_TIERS[spellId];
      if (!list) return null;
      const idx = Math.max(0, Math.min(list.length - 1, (tier || this.getTier(spellId)) - 1));
      return list[idx];
    },

    canAffordNext(g, spellId) {
      if (!g) return false;
      const cur = this.getTier(spellId);
      if (cur >= 3) return false;
      const next = this.getTierInfo(spellId, cur + 1);
      if (!next) return false;
      if ((g.gold || 0) < (next.gold || 0)) return false;
      const herbs = next.herbs || {};
      const keys = Object.keys(herbs);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (((g.ingredients && g.ingredients[k]) || 0) < herbs[k]) return false;
      }
      return true;
    },

    hasAnyAffordable(g) {
      const ids = ['lightBolt', 'fireBurst', 'frostShield', 'vineGrab'];
      for (let i = 0; i < ids.length; i++) {
        if (this.canAffordNext(g, ids[i])) return true;
      }
      return false;
    },

    upgradeSpell(g, spellId) {
      if (!this.canAffordNext(g, spellId)) return false;
      const nextTier = this.getTier(spellId) + 1;
      const next = this.getTierInfo(spellId, nextTier);
      g.gold = Math.max(0, (g.gold || 0) - (next.gold || 0));
      const herbs = next.herbs || {};
      Object.keys(herbs).forEach(function (k) {
        if (g.ingredients) g.ingredients[k] = Math.max(0, (g.ingredients[k] || 0) - herbs[k]);
      });

      this.tiers[spellId] = nextTier;
      saveTiers(this.tiers);

      if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
      if (g.player && g.addFloatingText) {
        g.addFloatingText(g.player.x, g.player.y - 62, 'EVOLVED: ' + next.name.toUpperCase() + '!', next.color);
      }
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      if (g.ui && g.ui.renderSpellBar) g.ui.renderSpellBar(g.selectedSpellIdx, function (idx) { g.selectSpell(idx); });
      if (typeof g.saveProgress === 'function') g.saveProgress();
      renderSpellbookModal();
      syncEvolveChip(g);
      return true;
    },

    // ---------------------------------------------------------------------
    // SHATTER NOVA (Frost Shield Tier 3 — Break or Manual Recast)
    // ---------------------------------------------------------------------
    triggerShatterNova(g) {
      const p = g && g.player;
      if (!p) return;
      const cx = p.x;
      const cy = p.y - 24;

      this.rings.push({ x: cx, y: cy, r: 16, maxR: 190, color: '#a8f9ff', life: 0.34, maxLife: 0.34 });
      playReactionSfx(g, 'nova');
      burstParticles(g, cx, cy, '#a8f9ff', 6);
      if (g.addFloatingText) g.addFloatingText(cx, cy - 36, 'SHATTER NOVA!', '#a8f9ff');

      // Freeze nearby enemies
      if (Array.isArray(g.enemies)) {
        for (let i = 0; i < g.enemies.length; i++) {
          const e = g.enemies[i];
          if (!e.dead && Math.hypot(e.x - cx, e.y - cy) <= 190) {
            e.freezeTimer = Math.max(e.freezeTimer || 0, 3.0);
            e.hp -= 5;
            e.hitFlash = 0.16;
            if (e.hp <= 0) e.dead = true;
          }
        }
      }

      // Freeze & stagger boss within 210px (safe >= 1 HP clamp)
      const boss = getActiveBoss(g);
      if (boss && Math.hypot(boss.x - cx, boss.y - cy) <= 210) {
        boss.freezeTimer = Math.max(boss.freezeTimer || 0, 2.6);
        boss.stunTimer = Math.max(boss.stunTimer || 0, 1.4);
        const burstDmg = Math.min(120, Math.max(6, Math.round((boss.maxHp || 30) * 0.04)));
        boss.hp = Math.max(1, boss.hp - burstDmg);
        boss.hitFlash = 0.16;
        syncBossBar(boss);
      }

      // Vaporize enemy projectiles within 125px
      if (Array.isArray(g.enemyProjectiles)) {
        for (let i = g.enemyProjectiles.length - 1; i >= 0; i--) {
          const ep = g.enemyProjectiles[i];
          if (Math.hypot(ep.x - cx, ep.y - cy) <= 125) g.enemyProjectiles.splice(i, 1);
        }
      }
    },

    // ---------------------------------------------------------------------
    // VINE GRAPPLE (Vine Grab Tier 3 — Safe Forward/Upper Anchor Zip)
    // ---------------------------------------------------------------------
    tryStartGrapple(g) {
      const p = g && g.player;
      if (!p || !g.level || getWingFlightActive(g)) return false;

      const candidates = [];
      const addAnchor = function (ax, ay) {
        const dx = (ax - p.x) * (p.facing || 1);
        if (dx < 26 || dx > 260) return;
        // Strict safety rule: never grapple downward into pits
        if (ay > p.y + 12) return;
        const d = Math.hypot(ax - p.x, ay - (p.y - 24));
        if (d <= 265) candidates.push({ x: ax, y: ay, d: d });
      };

      const plats = g.level.platforms || [];
      for (let i = 0; i < plats.length; i++) {
        const pl = plats[i];
        if (!pl || pl.phasedOut || pl.y > 2000) continue;
        addAnchor(pl.x + 16, pl.y);
        addAnchor(pl.x + pl.w - 16, pl.y);
        if (pl.w > 180) addAnchor(pl.x + pl.w * 0.5, pl.y);
      }
      const climbs = g.level.climbables || [];
      for (let i = 0; i < climbs.length; i++) {
        addAnchor(climbs[i].x + (climbs[i].w || 24) * 0.5, climbs[i].y + 24);
      }
      const props = g.level.props || [];
      for (let i = 0; i < props.length; i++) {
        if (props[i].kind === 'lantern') addAnchor(props[i].x, props[i].y - 36);
      }
      const aerialKeys = ['skyLanterns', 'slingshots', 'conduits', 'dawnPrisms', 'obelisks', 'chronoGears', 'zenithGates'];
      for (let k = 0; k < aerialKeys.length; k++) {
        const list = g.level[aerialKeys[k]];
        if (!Array.isArray(list)) continue;
        for (let i = 0; i < list.length; i++) addAnchor(list[i].x, list[i].y);
      }

      if (!candidates.length) return false;
      // Pick closest comfortable forward anchor
      candidates.sort(function (a, b) { return a.d - b.d; });
      const best = candidates[0];

      this.grapple = { tx: best.x, ty: best.y - 6, timer: 0.34, dur: 0.34 };
      p.onGround = false;
      p.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
      playReactionSfx(g, 'grapple');
      if (g.addFloatingText) g.addFloatingText(p.x, p.y - 46, 'VINE GRAPPLE!', '#4dff88');
      burstParticles(g, best.x, best.y, '#4dff88', 4);
      return true;
    },

    // ---------------------------------------------------------------------
    // PLAYER + DRAGON ELEMENTAL REACTIONS
    // ---------------------------------------------------------------------
    tryElementalReaction(g, sp, target, isBoss) {
      if (!target || (target._sbReactCd && target._sbReactCd > 0)) return;
      const maxHp = target.maxHp || 20;

      // 1. THERMAL SHATTER: Fire + Frozen
      if (sp.id === 'fireBurst' && target.freezeTimer > 0) {
        target._sbReactCd = 1.6;
        target.freezeTimer = 0;
        const dmg = isBoss
          ? Math.min(180, Math.max(14, Math.round(maxHp * 0.06)))
          : Math.max(14, Math.round(maxHp * 0.25));
        if (isBoss) {
          target.hp = Math.max(1, target.hp - dmg);
          target.stunTimer = Math.max(target.stunTimer || 0, 0.9);
          syncBossBar(target);
        } else {
          target.hp -= dmg;
        }
        target.hitFlash = 0.2;
        this.rings.push({ x: target.x, y: target.y, r: 10, maxR: isBoss ? 86 : 58, color: '#7cf7ff', life: 0.28, maxLife: 0.28 });
        burstParticles(g, target.x, target.y, '#ffbe42', 5);
        playReactionSfx(g, 'shatter');
        if (g.addFloatingText) g.addFloatingText(target.x, target.y - 54, 'THERMAL SHATTER! -' + dmg, '#a8f9ff');
        return;
      }

      // 2. WILDFIRE POP: Fire + Poison (Preserves poison stacks & splashes!)
      if (sp.id === 'fireBurst' && (target._pxTimer > 0 || target.poisonTimer > 0)) {
        target._sbReactCd = 1.6;
        const stacks = target._pxStacks || 1;
        const dmg = isBoss
          ? Math.min(160, Math.max(12 + stacks * 3, Math.round(maxHp * 0.045)))
          : (10 + stacks * 4);
        if (isBoss) {
          target.hp = Math.max(1, target.hp - dmg);
          syncBossBar(target);
        } else {
          target.hp -= dmg;
        }
        target.hitFlash = 0.2;

        // 150px splash to nearby enemies + spread 1 poison stack
        if (Array.isArray(g.enemies)) {
          const splashDmg = Math.max(4, Math.round(dmg * 0.6));
          for (let i = 0; i < g.enemies.length; i++) {
            const other = g.enemies[i];
            if (other !== target && !other.dead && Math.hypot(other.x - target.x, other.y - target.y) <= 150) {
              other.hp -= splashDmg;
              other.hitFlash = 0.14;
              if (window.PoisonSystem && target._pxSpec) {
                window.PoisonSystem.applyPoison(g, other, false, target._pxSpec, false, null);
              } else {
                other.poisonTimer = Math.max(other.poisonTimer || 0, 4.0);
              }
              if (other.hp <= 0) other.dead = true;
            }
          }
        }

        this.rings.push({ x: target.x, y: target.y, r: 12, maxR: 135, color: '#9eff63', life: 0.3, maxLife: 0.3 });
        burstParticles(g, target.x, target.y, '#ff8a3d', 5);
        playReactionSfx(g, 'wildfire');
        if (g.addFloatingText) g.addFloatingText(target.x, target.y - 54, 'WILDFIRE POP! -' + dmg, '#b8ff6b');
        return;
      }

      // 3. ROOT-BIND BLOOM: Vine + Slowed (Roots + 3 Homing Mana Motes)
      if (sp.id === 'vineGrab' && target.slowTimer > 0) {
        target._sbReactCd = 1.6;
        target.stunTimer = Math.max(target.stunTimer || 0, isBoss ? 0.9 : 2.4);
        for (let m = 0; m < 3; m++) {
          const a = (m / 3) * Math.PI * 2 + 0.3;
          this.motes.push({
            x: target.x + Math.cos(a) * 18,
            y: target.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 120,
            vy: Math.sin(a) * 120 - 40,
            mana: 6,
            life: 2.2
          });
        }
        this.rings.push({ x: target.x, y: target.y, r: 10, maxR: 62, color: '#4dff88', life: 0.28, maxLife: 0.28 });
        playReactionSfx(g, 'rootbind');
        if (g.addFloatingText) g.addFloatingText(target.x, target.y - 54, 'ROOT-BIND! +18 Mana', '#4dff88');
        return;
      }

      // 4. STARLIGHT OVERCHARGE: Light Bolt + Stunned/Sleeping
      if (sp.id === 'lightBolt' && target.stunTimer > 0) {
        target._sbReactCd = 1.6;
        if (g.ch2 && g.ch2.strikeCooldown > 0) {
          g.ch2.strikeCooldown = Math.max(0, g.ch2.strikeCooldown - 1.0);
        }

        let chained = 0;
        if (Array.isArray(g.enemies)) {
          for (let i = 0; i < g.enemies.length && chained < 2; i++) {
            const other = g.enemies[i];
            if (other !== target && !other.dead && Math.hypot(other.x - target.x, other.y - target.y) <= 260) {
              other.hp -= (12 + (sp.dmg || 2));
              other.hitFlash = 0.16;
              this.arcs.push({ x1: target.x, y1: target.y, x2: other.x, y2: other.y, life: 0.22 });
              if (other.hp <= 0) other.dead = true;
              chained++;
            }
          }
        }
        if (isBoss && chained === 0) {
          const crit = Math.min(130, Math.max(12, Math.round(maxHp * 0.04)));
          target.hp = Math.max(1, target.hp - crit);
          syncBossBar(target);
          this.arcs.push({ x1: target.x - 28, y1: target.y - 46, x2: target.x, y2: target.y, life: 0.22 });
        }

        burstParticles(g, target.x, target.y, '#ffd54a', 5);
        playReactionSfx(g, 'overcharge');
        if (g.addFloatingText) g.addFloatingText(target.x, target.y - 54, 'OVERCHARGE! -1s Strike', '#ffd54a');
      }
    },

    // ---------------------------------------------------------------------
    // PRISM FORK SPLIT (Light Bolt Tier 3)
    // ---------------------------------------------------------------------
    spawnPrismFork(g, sp, hitTarget, isBoss) {
      sp._sbForked = true;
      const targets = [];
      if (Array.isArray(g.enemies)) {
        for (let i = 0; i < g.enemies.length; i++) {
          const e = g.enemies[i];
          if (!e.dead && e !== hitTarget && Math.hypot(e.x - sp.x, e.y - sp.y) <= 260) {
            targets.push(e);
          }
        }
      }
      const baseDir = sp.vx >= 0 ? 1 : -1;
      const shardDmg = Math.max(2, Math.round((sp.dmg || 3) * 0.65));

      for (let s = 0; s < 3; s++) {
        let vx, vy;
        let curveBoss = false;
        if (targets[s]) {
          const ang = Math.atan2(targets[s].y - sp.y, targets[s].x - sp.x);
          vx = Math.cos(ang) * 560;
          vy = Math.sin(ang) * 560;
        } else if (isBoss && s < 2) {
          // Fan outward briefly then curve right back into the boss
          const ang = (s === 0 ? -0.95 : 0.95) + (baseDir > 0 ? 0 : Math.PI);
          vx = Math.cos(ang) * 340;
          vy = Math.sin(ang) * 340;
          curveBoss = true;
        } else {
          const ang = (s - 1) * 0.38 + (baseDir > 0 ? 0 : Math.PI);
          vx = Math.cos(ang) * 520;
          vy = Math.sin(ang) * 520;
        }

        g.spells.push({
          id: 'lightBolt',
          x: sp.x + Math.sign(vx || baseDir) * 34,
          y: sp.y + (s - 1) * 10,
          vx: vx,
          vy: vy,
          dmg: shardDmg,
          color: s === 1 ? '#ffd54a' : '#b8f7ff',
          life: 0.72,
          _sbShard: true,
          _sbCurveBoss: curveBoss,
          _sbAge: 0
        });
      }
      burstParticles(g, sp.x, sp.y, '#b8f7ff', 4);
    },

    // ---------------------------------------------------------------------
    // PRE-UPDATE: SPELL COLLISION WATCHER (Prism Fork, Phoenix Pierce, Combos)
    // Runs right BEFORE game.js splices colliding spells
    // ---------------------------------------------------------------------
    preUpdate(g, dt) {
      if (!g || g.mode !== 'playing' || !g.player) return;

      // Apply dragon status tags to bosses too so Player+Dragon combos fire on bosses
      const boss = getActiveBoss(g);
      if (boss && g.ch2 && Array.isArray(g.ch2.dragonProjectiles)) {
        for (let i = 0; i < g.ch2.dragonProjectiles.length; i++) {
          const dp = g.ch2.dragonProjectiles[i];
          if (dp._sbBossTag || Math.hypot(dp.x - boss.x, dp.y - boss.y) >= 48) continue;
          dp._sbBossTag = true;
          if (dp.slow || dp.type === 'boreal' || dp.type === 'abszero' || dp.type === 'chrono') {
            boss.slowTimer = Math.max(boss.slowTimer || 0, 3.5);
          }
          if (dp.type === 'boreal' || dp.type === 'abszero' || dp.type === 'frostblight' || dp.type === 'chrono') {
            boss.freezeTimer = Math.max(boss.freezeTimer || 0, 2.8);
          }
          if (dp.stun || dp.type === 'forge' || dp.type === 'dream' || dp.type === 'volt' || dp.type === 'dawn') {
            boss.stunTimer = Math.max(boss.stunTimer || 0, 2.2);
          }
        }
      }

      if (!Array.isArray(g.spells) || !g.spells.length) return;

      for (let i = g.spells.length - 1; i >= 0; i--) {
        const sp = g.spells[i];

        // Phoenix Arc sweeping vertical arc physics
        if (sp._sbPhoenix) {
          sp.vy = (sp.vy || 0) + 460 * dt;
        }

        // Prism Fork homing curve back into solo boss after 0.16s
        if (sp._sbCurveBoss) {
          sp._sbAge = (sp._sbAge || 0) + dt;
          if (sp._sbAge >= 0.16 && boss) {
            const ang = Math.atan2(boss.y - sp.y, boss.x - sp.x);
            sp.vx += (Math.cos(ang) * 560 - sp.vx) * Math.min(1, dt * 10);
            sp.vy += (Math.sin(ang) * 560 - sp.vy) * Math.min(1, dt * 10);
          }
        }

        // Thorn Lash (Vine Tier 2+) expanded 110px collectible pull
        if (sp.id === 'vineGrab' && sp._sbPullRadius && Array.isArray(g.collectibles)) {
          for (let c = 0; c < g.collectibles.length; c++) {
            const col = g.collectibles[c];
            if (!col.collected && Math.hypot(sp.x - col.x, sp.y - col.y) < sp._sbPullRadius) {
              col.x += (g.player.x - col.x) * 0.28;
              col.y += ((g.player.y - 22) - col.y) * 0.28;
            }
          }
        }

        // Check impending enemy hit
        let hitEnemy = null;
        if (Array.isArray(g.enemies)) {
          for (let j = 0; j < g.enemies.length; j++) {
            const e = g.enemies[j];
            if (!e.dead && Math.hypot(sp.x - e.x, sp.y - e.y) < 33) {
              hitEnemy = e;
              break;
            }
          }
        }

        if (hitEnemy) {
          if (sp._sbScorch) hitEnemy._sbScorchTimer = 2.0;
          if (sp._sbVineSlow) hitEnemy.slowTimer = Math.max(hitEnemy.slowTimer || 0, 2.5);
          this.tryElementalReaction(g, sp, hitEnemy, false);
          if (sp._sbPrismFork && !sp._sbForked) this.spawnPrismFork(g, sp, hitEnemy, false);

          // Phoenix Arc 1-target pierce continuation past enemy hitbox
          if (sp._sbPierceLeft > 0) {
            sp._sbPierceLeft--;
            const dir = sp.vx >= 0 ? 1 : -1;
            g.spells.push(Object.assign({}, sp, {
              x: hitEnemy.x + dir * 38,
              _sbPierceLeft: 0
            }));
          }
          continue;
        }

        // Check impending boss hit
        if (boss && Math.hypot(sp.x - boss.x, sp.y - boss.y) < 46) {
          if (sp._sbScorch) boss._sbScorchTimer = 2.0;
          if (sp._sbVineSlow) boss.slowTimer = Math.max(boss.slowTimer || 0, 3.0);
          this.tryElementalReaction(g, sp, boss, true);
          if (sp._sbPrismFork && !sp._sbForked) this.spawnPrismFork(g, sp, boss, true);
        }
      }
    },

    // ---------------------------------------------------------------------
    // POST-UPDATE: GRAPPLE ZIP, STATUS TICKS, MOTES, GRAZE & VISUALS
    // ---------------------------------------------------------------------
    postUpdate(g, dt) {
      if (!g || !g.level) return;
      if (this.prevLevelId !== g.level.id) {
        this.prevLevelId = g.level.id;
        this.grapple = null;
        this.motes.length = 0;
        this.rings.length = 0;
        this.arcs.length = 0;
        this.grazeArcs.length = 0;
        this.grazeStreak = 0;
        syncEvolveChip(g);
      }

      if (g.mode !== 'playing' || !g.player) return;
      const p = g.player;

      // 1. Vine Grapple smooth zip movement
      if (this.grapple) {
        if (getWingFlightActive(g)) {
          this.grapple = null;
        } else {
          this.grapple.timer -= dt;
          const dx = this.grapple.tx - p.x;
          const dy = this.grapple.ty - p.y;
          const dist = Math.hypot(dx, dy);
          const step = Math.min(dist, 860 * dt);
          if (dist > 10) {
            p.x += (dx / dist) * step;
            p.y += (dy / dist) * step;
            p.vx = (dx / dist) * 220;
            p.vy = -120;
          }
          if (dist <= 16 || this.grapple.timer <= 0) {
            p.vy = -210;
            p.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
            this.grapple = null;
          }
        }
      }

      // 2. Reaction cooldowns & Ember Wave scorch ticks
      const tickStatus = function (tgt, isBoss) {
        if (!tgt) return;
        if (tgt._sbReactCd > 0) tgt._sbReactCd = Math.max(0, tgt._sbReactCd - dt);
        if (isBoss) {
          if (tgt.freezeTimer > 0) tgt.freezeTimer = Math.max(0, tgt.freezeTimer - dt);
          if (tgt.slowTimer > 0) tgt.slowTimer = Math.max(0, tgt.slowTimer - dt);
          if (tgt.stunTimer > 0) tgt.stunTimer = Math.max(0, tgt.stunTimer - dt);
        }
        if (tgt._sbScorchTimer > 0) {
          tgt._sbScorchTimer -= dt;
          tgt._sbScorchTick = (tgt._sbScorchTick || 0) + dt;
          if (tgt._sbScorchTick >= 0.85) {
            tgt._sbScorchTick = 0;
            if (isBoss) {
              tgt.hp = Math.max(1, tgt.hp - 3);
              syncBossBar(tgt);
            } else {
              tgt.hp -= 2;
              if (tgt.hp <= 0) tgt.dead = true;
            }
            tgt.hitFlash = 0.1;
          }
        }
      };

      if (Array.isArray(g.enemies)) {
        for (let i = 0; i < g.enemies.length; i++) {
          if (!g.enemies[i].dead) tickStatus(g.enemies[i], false);
        }
      }
      tickStatus(getActiveBoss(g), true);

      // 3. Homing Mana Motes (Root-Bind Bloom)
      for (let i = this.motes.length - 1; i >= 0; i--) {
        const m = this.motes[i];
        m.life -= dt;
        const ang = Math.atan2((p.y - 24) - m.y, p.x - m.x);
        m.vx += (Math.cos(ang) * 460 - m.vx) * Math.min(1, dt * 7);
        m.vy += (Math.sin(ang) * 460 - m.vy) * Math.min(1, dt * 7);
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (Math.hypot(p.x - m.x, (p.y - 24) - m.y) < 26) {
          p.mana = Math.min(p.maxMana, p.mana + m.mana);
          if (g.ui && g.ui.updateManaOnly) g.ui.updateManaOnly(p);
          this.motes.splice(i, 1);
        } else if (m.life <= 0) {
          this.motes.splice(i, 1);
        }
      }

      // 4. Starlight Graze (True Near-Miss Bullet Dodging)
      if (this.grazeCd > 0) this.grazeCd = Math.max(0, this.grazeCd - dt);
      if (this.grazeStreakTimer > 0) {
        this.grazeStreakTimer -= dt;
        if (this.grazeStreakTimer <= 0) this.grazeStreak = 0;
      }
      if (g.hurtFlash > 0.15) this.grazeStreak = 0;

      const py = p.y - 20 * (typeof p.getScale === 'function' ? p.getScale() : 1);
      const shots = collectAllEnemyShots(g);
      for (let i = 0; i < shots.length; i++) {
        const ep = shots[i];
        if (!ep || ep._sbGrazed) continue;
        const dist = Math.hypot(p.x - ep.x, py - ep.y);
        if (dist > 22 && dist <= 58 && g.hurtFlash <= 0.08 && p.invuln <= 0.15) {
          ep._sbGrazeCand = true;
          ep._sbGrazeSide = ep.x >= p.x ? 1 : -1;
        } else if (ep._sbGrazeCand) {
          const dot = (ep.vx || 0) * (p.x - ep.x) + (ep.vy || 0) * (py - ep.y);
          if (dist > 58 || dot < 0) {
            ep._sbGrazed = true;
            ep._sbGrazeCand = false;
            if (this.grazeCd <= 0 && g.hurtFlash <= 0.05) {
              this.grazeCd = 0.20;
              this.grazeStreak = Math.min(5, this.grazeStreak + 1);
              this.grazeStreakTimer = 5.5;
              p.mana = Math.min(p.maxMana, p.mana + 8);
              if (g.ui && g.ui.updateManaOnly) g.ui.updateManaOnly(p);

              if (g.audio && g.audio.playTone) {
                const freq = GRAZE_SCALE[Math.min(4, this.grazeStreak - 1)];
                g.audio.playTone(freq, 0.14, 'sine', 0.075, freq * 1.04, 0);
              }
              this.grazeArcs.push({ side: ep._sbGrazeSide || 1, life: 0.22, maxLife: 0.22 });
              if (g.addFloatingText) g.addFloatingText(p.x + (ep._sbGrazeSide || 1) * 18, py - 24, '+8 ✦', '#b8f7ff');

              if (this.grazeStreak >= 5) {
                this.grazeStreak = 0;
                if (g.ch2 && g.ch2.strikeCooldown > 0) {
                  g.ch2.strikeCooldown = Math.max(0, g.ch2.strikeCooldown - 1.5);
                }
                this.rings.push({ x: p.x, y: py, r: 14, maxR: 72, color: '#7cf7ff', life: 0.28, maxLife: 0.28 });
                if (g.addFloatingText) g.addFloatingText(p.x, py - 46, 'GRAZE SURGE! -1.5s Strike', '#7cf7ff');
              }
            }
          }
        }
      }

      // 5. Decay visual effects
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const rg = this.rings[i];
        rg.life -= dt;
        rg.r += ((rg.maxR - rg.r) * Math.min(1, dt * 11));
        if (rg.life <= 0) this.rings.splice(i, 1);
      }
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        this.arcs[i].life -= dt;
        if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
      }
      for (let i = this.grazeArcs.length - 1; i >= 0; i--) {
        this.grazeArcs[i].life -= dt;
        if (this.grazeArcs[i].life <= 0) this.grazeArcs.splice(i, 1);
      }
    },

    // ---------------------------------------------------------------------
    // WORLD-SPACE DRAWING (Strict Viewport Culling, Eco-Safe Flat Strokes)
    // ---------------------------------------------------------------------
    drawWorld(g, ctx, t) {
      if (!g || !g.level) return;
      const camX = g.camera ? g.camera.x : 0;
      const viewL = camX - 160;
      const viewR = camX + (g.viewW || 1280) + 160;
      const p = g.player;

      ctx.save();

      // 1. Vine Grapple emerald tether line
      if (this.grapple && p) {
        ctx.strokeStyle = '#4dff88';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 22);
        ctx.lineTo(this.grapple.tx, this.grapple.ty);
        ctx.stroke();
        ctx.fillStyle = '#ffd54a';
        ctx.beginPath();
        ctx.arc(this.grapple.tx, this.grapple.ty, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Phoenix Arc crisp crescent aura on sweeping fireballs
      if (Array.isArray(g.spells)) {
        for (let i = 0; i < g.spells.length; i++) {
          const sp = g.spells[i];
          if (!sp._sbPhoenix || sp.x < viewL || sp.x > viewR) continue;
          const dir = sp.vx >= 0 ? 1 : -1;
          ctx.strokeStyle = '#ffd54a';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 13, dir > 0 ? -0.9 : Math.PI - 0.9, dir > 0 ? 0.9 : Math.PI + 0.9);
          ctx.stroke();
        }
      }

      // 3. Expanding Reaction / Nova / Graze Surge Rings
      for (let i = 0; i < this.rings.length; i++) {
        const rg = this.rings[i];
        if (rg.x < viewL - 200 || rg.x > viewR + 200) continue;
        ctx.globalAlpha = Math.max(0, rg.life / rg.maxLife);
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // 4. Overcharge Jagged Gold Chain Lightning Arcs
      for (let i = 0; i < this.arcs.length; i++) {
        const a = this.arcs[i];
        const mx = (a.x1 + a.x2) * 0.5 + Math.sin(t * 40 + i) * 14;
        const my = (a.y1 + a.y2) * 0.5 - 12;
        ctx.strokeStyle = '#ffd54a';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(a.x1, a.y1);
        ctx.lineTo(mx, my);
        ctx.lineTo(a.x2, a.y2);
        ctx.stroke();
      }

      // 5. Root-Bind Homing Mana Motes
      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        if (m.x < viewL || m.x > viewR) continue;
        ctx.fillStyle = '#7cf7ff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 6. Starlight Graze Near-Miss Crescent Arcs
      if (p && this.grazeArcs.length) {
        const py = p.y - 20 * (typeof p.getScale === 'function' ? p.getScale() : 1);
        for (let i = 0; i < this.grazeArcs.length; i++) {
          const ga = this.grazeArcs[i];
          ctx.globalAlpha = Math.max(0, ga.life / ga.maxLife);
          ctx.strokeStyle = '#d8f9ff';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          const a0 = ga.side > 0 ? -0.95 : Math.PI - 0.95;
          ctx.arc(p.x, py, 28, a0, a0 + 1.9);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }
  };

  window.EvolvingSpellbook = SB;

  // -----------------------------------------------------------------------
  // SPELLBOOK MODAL UI & COMPACT SPELL-BAR BUTTON (Zero Backdrop-Filter)
  // -----------------------------------------------------------------------
  function ensureStyles() {
    if (document.getElementById('spellbook-style')) return;
    const st = document.createElement('style');
    st.id = 'spellbook-style';
    st.textContent = [
      '#btn-spellbook-chip {',
      '  position: relative; padding: 5px 10px; min-height: 30px; border-radius: 9px;',
      '  border: 1.4px solid #ffd54a; background: #261a4a; color: #fff6cc;',
      '  font-size: 10.5px; font-weight: 800; cursor: pointer; touch-action: manipulation;',
      '  white-space: nowrap; flex-shrink: 0;',
      '}',
      'body.is-touch #btn-spellbook-chip { padding: 3px 7px; min-height: 26px; font-size: 9.5px; }', /* int-hardening-v1 */
      '#btn-spellbook-chip.has-upg::after {',
      '  content: ""; position: absolute; top: -3px; right: -3px;',
      '  width: 8px; height: 8px; border-radius: 50%; background: #7dff9b; border: 1.5px solid #09061a;',
      '}',
      '.sb-tier-stars { font-size: 9px; color: #ffd54a; margin-left: 3px; letter-spacing: 1px; }',
      '#spellbook-overlay {',
      '  position: absolute; inset: 0; z-index: 54; display: none;',
      '  align-items: center; justify-content: center; padding: 12px;',
      '  background: rgba(6, 4, 18, 0.78);',
      '  font-family: var(--font-ui, "Trebuchet MS", sans-serif);',
      '}',
      '#spellbook-overlay.active { display: flex; }',
      '.sb-modal {',
      '  width: min(94vw, 560px); max-height: min(86vh, 490px);',
      '  display: flex; flex-direction: column; overflow: hidden;',
      '  background: #100c29; border: 1.8px solid #ffd54a; border-radius: 14px; color: #f4f9ff;',
      '}',
      '.sb-head {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 8px;',
      '  padding: 10px 14px; background: #1c1442; border-bottom: 1px solid rgba(255, 213, 74, 0.25);',
      '}',
      '.sb-title { font-size: 15px; font-weight: 800; color: #fff6cc; }',
      '.sb-sub { font-size: 10.5px; color: #b9d9f2; margin-top: 2px; }',
      '.sb-tabs { display: flex; gap: 6px; padding: 8px 14px 0; }',
      '.sb-tab {',
      '  flex: 1; padding: 6px 10px; border-radius: 9px 9px 0 0;',
      '  border: 1px solid rgba(155, 130, 225, 0.35); border-bottom: none;',
      '  background: #171136; color: #b8cde0; font-size: 11px; font-weight: 800; cursor: pointer;',
      '}',
      '.sb-tab.active { background: #261b54; color: #fff6cc; border-color: #ffd54a; }',
      '.sb-body { padding: 10px 14px 13px; overflow-y: auto; -webkit-overflow-scrolling: touch; }',
      '.sb-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 9px; }',
      '.sb-card {',
      '  background: #181238; border: 1.4px solid rgba(124, 247, 255, 0.32);',
      '  border-radius: 11px; padding: 9px 10px; display: flex; flex-direction: column; gap: 6px;',
      '}',
      '.sb-card.maxed { border-color: #ffd54a; }',
      '.sb-card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }',
      '.sb-name { font-size: 12.5px; font-weight: 800; color: #ffffff; }',
      '.sb-tier-pill { font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: rgba(255, 213, 74, 0.18); color: #ffd54a; }',
      '.sb-desc { font-size: 11px; color: #d6e8f8; line-height: 1.32; }',
      '.sb-next-box { background: rgba(11, 8, 30, 0.72); border-radius: 8px; padding: 6px 8px; font-size: 10.5px; color: #c8f2ff; }',
      '.sb-cost-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 4px; font-size: 10.5px; font-weight: 800; }',
      '.sb-cost-pill { display: inline-flex; align-items: center; gap: 3px; padding: 2px 6px; border-radius: 999px; background: rgba(30, 22, 66, 0.9); }',
      '.sb-cost-pill.ok { color: #8dff9e; }',
      '.sb-cost-pill.no { color: #ff8aa8; }',
      '.sb-evolve-btn {',
      '  margin-top: auto; padding: 6px 10px; min-height: 30px; border-radius: 8px;',
      '  border: 1.4px solid #7dff9b; background: #19452c; color: #eaffdc;',
      '  font-size: 11px; font-weight: 800; cursor: pointer; touch-action: manipulation;',
      '}',
      '.sb-evolve-btn:disabled { opacity: 0.42; border-color: rgba(180, 180, 210, 0.35); background: #201a3d; color: #a9b8cc; cursor: default; }',
      '.sb-combo-card { background: #181238; border: 1.2px solid rgba(155, 130, 225, 0.35); border-radius: 10px; padding: 8px 10px; margin-bottom: 8px; }',
      '.sb-combo-title { font-size: 12px; font-weight: 800; margin-bottom: 3px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    ensureStyles();
    const host = document.getElementById('game-container') || document.body;
    modalEl = document.createElement('div');
    modalEl.id = 'spellbook-overlay';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-label', 'Evolving Spellbook');
    modalEl.innerHTML = [
      '<div class="sb-modal">',
      '  <div class="sb-head">',
      '    <div>',
      '      <div class="sb-title">✦ Evolving Spellbook</div>',
      '      <div class="sb-sub" id="sb-sub">Spend Gold &amp; herbs to evolve your 4 core spells into Tier II &amp; Tier III forms.</div>',
      '    </div>',
      '    <button type="button" class="neon-btn small magenta" id="btn-close-spellbook">Close</button>',
      '  </div>',
      '  <div class="sb-tabs">',
      '    <button type="button" class="sb-tab active" id="sbtab-evolve">Evolve Spells</button>',
      '    <button type="button" class="sb-tab" id="sbtab-combos">Elemental Combos &amp; Graze</button>',
      '  </div>',
      '  <div class="sb-body" id="sb-body"></div>',
      '</div>'
    ].join('');
    host.appendChild(modalEl);

    subEl = modalEl.querySelector('#sb-sub');
    bodyEl = modalEl.querySelector('#sb-body');
    tabUpgradeEl = modalEl.querySelector('#sbtab-evolve');
    tabCombosEl = modalEl.querySelector('#sbtab-combos');

    modalEl.querySelector('#btn-close-spellbook').addEventListener('click', closeSpellbook);
    modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeSpellbook(); });
    tabUpgradeEl.addEventListener('click', function () { activeTab = 'evolve'; renderSpellbookModal(); });
    tabCombosEl.addEventListener('click', function () { activeTab = 'combos'; renderSpellbookModal(); });
    return modalEl;
  }

  function openSpellbook(g) {
    liveGame = g || liveGame;
    if (!liveGame) return;
    if (liveGame.mode !== 'playing' && liveGame.mode !== 'spellbook') return;
    ensureModal();
    prevMode = 'playing';
    liveGame.mode = 'spellbook';
    renderSpellbookModal();
    modalEl.classList.add('active');
  }

  function closeSpellbook() {
    if (!modalEl || !modalEl.classList.contains('active')) return;
    modalEl.classList.remove('active');
    if (liveGame && liveGame.mode === 'spellbook') {
      liveGame.mode = prevMode || 'playing';
    }
    syncEvolveChip(liveGame);
  }

  function renderHerbCostPill(g, ingId, need) {
    const have = (g && g.ingredients && g.ingredients[ingId]) || 0;
    const ing = (typeof INGREDIENTS !== 'undefined' && INGREDIENTS[ingId]) || { name: ingId, color: '#7dff9b' };
    const icon = (window.HerbVisuals && window.HerbVisuals.createHerbSVG)
      ? window.HerbVisuals.createHerbSVG(ingId, 16)
      : ('<span class="dot-swatch" style="background:' + ing.color + ';"></span>');
    return '<span class="sb-cost-pill ' + (have >= need ? 'ok' : 'no') + '">' + icon + ing.name + ' ' + have + '/' + need + '</span>';
  }

  function renderSpellbookModal() {
    const g = liveGame;
    if (!bodyEl || !g) return;
    tabUpgradeEl.classList.toggle('active', activeTab === 'evolve');
    tabCombosEl.classList.toggle('active', activeTab === 'combos');
    subEl.textContent = 'Gold: ' + (g.gold || 0) + ' • Press [K] anytime to open Spellbook.';

    if (activeTab === 'combos') {
      bodyEl.innerHTML = [
        '<div class="sb-combo-card"><div class="sb-combo-title" style="color:#a8f9ff;">❄ + 🔥 Thermal Shatter (Fire hits Frozen)</div><div class="sb-desc">Shatters frozen foes (from Ice/Chrono dragons or Shatter Nova) for heavy burst damage + boss micro-stagger.</div></div>',
        '<div class="sb-combo-card"><div class="sb-combo-title" style="color:#b8ff6b;">☠ + 🔥 Wildfire Pop (Fire hits Poisoned)</div><div class="sb-desc">Detonates toxic fumes in a 150px AoE splash and spreads poison to nearby foes—without removing your boss poison stacks!</div></div>',
        '<div class="sb-combo-card"><div class="sb-combo-title" style="color:#4dff88;">💧 + 🌿 Root-Bind Bloom (Vine hits Slowed)</div><div class="sb-desc">Roots slowed targets in place and spawns 3 homing Mana Motes (+18 Mana total).</div></div>',
        '<div class="sb-combo-card"><div class="sb-combo-title" style="color:#ffd54a;">⚡ + ✦ Starlight Overcharge (Light hits Stunned/Sleeping)</div><div class="sb-desc">Chains golden lightning to nearby enemies (or crits solo bosses) and trims -1.0s off Dragon Strike cooldown!</div></div>',
        '<div class="sb-combo-card" style="border-color:#7cf7ff;"><div class="sb-combo-title" style="color:#7cf7ff;">✦ Starlight Graze (Near-Miss Dodge)</div><div class="sb-desc">Dodge just past enemy projectiles without getting hit to recover +8 Mana. Chain 5 Grazes for Graze Surge (-1.5s Dragon Strike CD)!</div></div>'
      ].join('');
      return;
    }

    const ids = ['lightBolt', 'fireBurst', 'frostShield', 'vineGrab'];
    let html = '<div class="sb-grid">';
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const tier = SB.getTier(id);
      const cur = SB.getTierInfo(id, tier);
      const next = tier < 3 ? SB.getTierInfo(id, tier + 1) : null;
      const stars = tier === 1 ? '★' : tier === 2 ? '★★' : '★★★';
      const canBuy = SB.canAffordNext(g, id);

      html += '<div class="sb-card ' + (tier >= 3 ? 'maxed' : '') + '">';
      html += '<div class="sb-card-top"><span class="sb-name" style="color:' + cur.color + ';">' + cur.name + '</span><span class="sb-tier-pill">Tier ' + tier + '/3 ' + stars + '</span></div>';
      html += '<div class="sb-desc">' + cur.desc + '</div>';

      if (next) {
        const goldOk = (g.gold || 0) >= next.gold;
        let costHtml = '<span class="sb-cost-pill ' + (goldOk ? 'ok' : 'no') + '">' + next.gold + 'G</span>';
        Object.keys(next.herbs || {}).forEach(function (hk) {
          costHtml += renderHerbCostPill(g, hk, next.herbs[hk]);
        });
        html += '<div class="sb-next-box"><strong style="color:#ffd54a;">Next: ' + next.name + '</strong><br>' + next.desc + '<div class="sb-cost-row">' + costHtml + '</div></div>';
        html += '<button type="button" class="sb-evolve-btn" data-sb-upg="' + id + '" ' + (canBuy ? '' : 'disabled') + '>Evolve to ' + next.name + '</button>';
      } else {
        html += '<div class="sb-next-box" style="color:#8dff9e;text-align:center;font-weight:800;">✦ MAX EVOLVED FORM ✦</div>';
      }
      html += '</div>';
    }
    html += '</div>';
    bodyEl.innerHTML = html;

    bodyEl.querySelectorAll('[data-sb-upg]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        SB.upgradeSpell(g, btn.getAttribute('data-sb-upg'));
      });
    });
  }

  function syncEvolveChip(g) {
    const chip = document.getElementById('btn-spellbook-chip');
    if (!chip || !g) return;
    const avail = SB.hasAnyAffordable(g);
    const key = avail ? '1' : '0';
    if (SB.lastBadgeState !== key) {
      SB.lastBadgeState = key;
      chip.classList.toggle('has-upg', avail);
    }
  }

  // -----------------------------------------------------------------------
  // SAFE ENGINE HOOKS (Zero edits to js/game.js)
  // -----------------------------------------------------------------------
  if (typeof UIManager !== 'undefined' && UIManager.prototype && typeof UIManager.prototype.renderSpellBar === 'function') {
    const origRenderBar = UIManager.prototype.renderSpellBar;
    UIManager.prototype.renderSpellBar = function () {
      const res = origRenderBar.apply(this, arguments);
      ensureStyles();
      const bar = document.getElementById('spell-bar');
      if (!bar) return res;

      // Update each spell slot with its evolved name & tier stars
      const ids = ['lightBolt', 'fireBurst', 'frostShield', 'vineGrab'];
      const buttons = bar.querySelectorAll('button:not(#btn-spellbook-chip)');
      for (let i = 0; i < Math.min(ids.length, buttons.length); i++) {
        const id = ids[i];
        const tier = SB.getTier(id);
        const info = SB.getTierInfo(id, tier);
        if (tier > 1 && info) {
          const stars = tier === 2 ? '★★' : '★★★';
          const nameEl = buttons[i].querySelector('.spell-name, span:last-child');
          if (nameEl) {
            nameEl.innerHTML = info.name + '<span class="sb-tier-stars">' + stars + '</span>';
          }
          buttons[i].title = info.name + ' (Tier ' + tier + ')';
        }
      }

      // Append compact ✦ Evolve chip inside #spell-bar
      if (!bar.querySelector('#btn-spellbook-chip')) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.id = 'btn-spellbook-chip';
        chip.textContent = '✦ Evolve';
        chip.title = 'Open Evolving Spellbook (K)';
        chip.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          openSpellbook(liveGame);
        });
        bar.appendChild(chip);
      }
      SB.lastBadgeState = '';
      if (liveGame) syncEvolveChip(liveGame);
      return res;
    };
  }

  if (typeof Game !== 'undefined' && Game.prototype) {
    // 1. Cast Active Spell evolutions
    const origCast = Game.prototype.castActiveSpell;
    if (typeof origCast === 'function') {
      Game.prototype.castActiveSpell = function () {
        liveGame = this;
        if (this.mode !== 'playing') return origCast.apply(this, arguments);

        const sp = (typeof SPELLS !== 'undefined') ? SPELLS[this.selectedSpellIdx] : null;
        if (!sp) return origCast.apply(this, arguments);

        const tier = SB.getTier(sp.id);

        // Manual Shatter Nova detonation if recasting Frost Shield Tier 3 while shielded
        if (sp.id === 'frostShield' && tier >= 3 && this.player && this.player.shieldActive) {
          if (this.player.mana >= sp.mana) {
            this.player.mana -= sp.mana;
            this.player.shieldActive = false;
            if (this.ui && this.ui.updateManaOnly) this.ui.updateManaOnly(this.player);
            SB.triggerShatterNova(this);
            return;
          }
        }

        const preLen = this.spells ? this.spells.length : 0;
        const res = origCast.apply(this, arguments);
        const postLen = this.spells ? this.spells.length : 0;

        if (sp.id === 'lightBolt' && postLen > preLen) {
          const base = this.spells[preLen];
          if (tier >= 2) {
            base.vx *= 1.25;
            base.dmg += 2;
            this.spells.push(Object.assign({}, base, { y: base.y - 11, _sbTwin: true }));
          }
          if (tier >= 3) {
            base.dmg += 2;
            base.color = '#b8f7ff';
            base._sbPrismFork = true;
          }
        } else if (sp.id === 'fireBurst' && postLen > preLen) {
          for (let i = preLen; i < postLen; i++) {
            const fb = this.spells[i];
            if (tier >= 2) {
              fb.dmg += 3;
              fb.life = 1.15;
              fb._sbScorch = true;
            }
            if (tier >= 3) {
              fb.dmg += 2;
              fb.vy = -215;
              fb.color = '#ffbe42';
              fb._sbPhoenix = true;
              fb._sbPierceLeft = 1;
            }
          }
        } else if (sp.id === 'vineGrab' && postLen > preLen) {
          const vb = this.spells[preLen];
          if (tier >= 2) {
            vb.dmg += 2;
            vb._sbPullRadius = 110;
            vb._sbVineSlow = true;
          }
          if (tier >= 3) {
            SB.tryStartGrapple(this);
          }
        }

        return res;
      };
    }

    // 2. Frost Shield Break (Glacial Ward / Shatter Nova) & Graze Streak Reset
    const origHurt = Game.prototype.hurtPlayer;
    if (typeof origHurt === 'function') {
      Game.prototype.hurtPlayer = function () {
        const hadShield = !!(this.player && this.player.shieldActive && this.player.invuln <= 0);
        const preHp = this.player ? this.player.hp : 0;
        const res = origHurt.apply(this, arguments);

        if (hadShield && this.player && !this.player.shieldActive) {
          const tier = SB.getTier('frostShield');
          if (tier >= 2) {
            this.player.mana = Math.min(this.player.maxMana, this.player.mana + 15);
            this.player.invuln += 0.5;
            if (this.ui && this.ui.updateManaOnly) this.ui.updateManaOnly(this.player);
            if (this.addFloatingText) this.addFloatingText(this.player.x, this.player.y - 66, '+15 Mana (Glacial Ward)', '#7cf7ff');
          }
          if (tier >= 3) {
            SB.triggerShatterNova(this);
          }
        }
        if (this.player && this.player.hp < preHp) {
          SB.grazeStreak = 0;
        }
        return res;
      };
    }

    // 3. Jump cancel out of Vine Grapple for responsive vaulting
    const origDoubleJump = Game.prototype.tryDoubleJump;
    if (typeof origDoubleJump === 'function') {
      Game.prototype.tryDoubleJump = function () {
        if (SB.grapple && this.player) {
          SB.grapple = null;
          this.player.vy = -440;
          if (this.audio && this.audio.playJump) this.audio.playJump();
          return;
        }
        return origDoubleJump.apply(this, arguments);
      };
    }

    // 4. Main Update Hook (preUpdate before spells splice, postUpdate after)
    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function (rawDt) {
        liveGame = this;
        const dt = typeof rawDt === 'number' ? Math.min(rawDt, 0.05) : 0.016;
        SB.preUpdate(this, dt);
        const res = origUpdate.apply(this, arguments);
        SB.postUpdate(this, dt);
        return res;
      };
    }

    // 5. Pause / ESC integration & badge sync on save
    const origPause = Game.prototype.togglePause;
    if (typeof origPause === 'function') {
      Game.prototype.togglePause = function () {
        if (this.mode === 'spellbook') {
          closeSpellbook();
          return;
        }
        return origPause.apply(this, arguments);
      };
    }

    const origSave = Game.prototype.saveProgress;
    if (typeof origSave === 'function') {
      Game.prototype.saveProgress = function () {
        const res = origSave.apply(this, arguments);
        syncEvolveChip(this);
        return res;
      };
    }
  }

  // Chain into BiomeVariety world drawing
  if (window.BiomeVariety) {
    const origDrawWorld = window.BiomeVariety.drawWorld;
    window.BiomeVariety.drawWorld = function (g, ctx, t) {
      if (origDrawWorld) origDrawWorld.call(this, g, ctx, t);
      SB.drawWorld(g, ctx, t);
    };
  }

  // Hotkey [K] for Spellbook + Clear spell tiers if Reset Save Data is confirmed
  window.addEventListener('keydown', function (e) {
    if (e.code === 'KeyK' && liveGame) {
      if (liveGame.mode === 'spellbook') closeSpellbook();
      else if (liveGame.mode === 'playing') openSpellbook(liveGame);
    }
  });

  document.addEventListener('click', function (e) {
    const btn = e.target && e.target.closest && e.target.closest('#btn-reset-save');
    if (btn && liveGame && liveGame.resetConfirmArmed) {
      SB.tiers = { lightBolt: 1, fireBurst: 1, frostShield: 1, vineGrab: 1 };
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    }
  }, true);
})();
