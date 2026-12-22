#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const ROOT = process.cwd();
const INDEX_PATH = path.join(ROOT, 'index.html');
const JS_DIR = path.join(ROOT, 'js');

const FILE_REL = 'js/levels_overhaul_ch6_9.js';
const SCRIPT_TAG = '<script src="js/levels_overhaul_ch6_9.js"></script>';

const FILE_CONTENT = `'use strict';

// =========================================================================
// CHAPTERS 6-9 LEVEL OVERHAUL PACK (LEVELS 18-29)
// Unique Level Buffs, Threats, Boss Twists, NPCs, Layouts & Micro-Tutorials
// Built cleanly on window.LevelIdentity + window.LevelMicroTutorials
// Strict Eco/Battery Safe: Viewport-culled, flat fills, zero DOM thrash
// =========================================================================

(function registerChapters6To9() {
  if (!window.LevelIdentity) return;
  const LI = window.LevelIdentity;
  const reg = LI.register.bind(LI);

  function getActiveBoss(g) {
    const b = g && (g.miniBoss || g.boss);
    if (!b || b.dead || b.defeated || (typeof b.hp === 'number' && b.hp <= 0)) return null;
    return b;
  }

  function getPlayerProjectiles(g) {
    const out = [];
    const pools = [g.spells, g.projectiles, g.playerProjectiles];
    if (g.ch2 && Array.isArray(g.ch2.dragonProjectiles)) pools.push(g.ch2.dragonProjectiles);
    for (let p = 0; p < pools.length; p++) {
      const pool = pools[p];
      if (!Array.isArray(pool)) continue;
      for (let i = 0; i < pool.length; i++) {
        const pr = pool[i];
        if (pr && (pr.life === undefined || pr.life > 0)) out.push(pr);
      }
    }
    return out;
  }

  function burst(g, x, y, col, n) {
    if (!g || !g.spawnParticle) return;
    const count = g.graphicsLow ? Math.min(3, n || 4) : Math.min(5, n || 5);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      g.spawnParticle({
        x: x, y: y, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85 - 16,
        r: 2.3, color: col || '#ffd54a', life: 0.4
      });
    }
  }

  function hurtBossSafe(g, boss, dmg, label, col) {
    if (!boss || boss.defeated || boss.dead) return;
    boss.hp = Math.max(1, boss.hp - Math.max(1, Math.round(dmg)));
    boss.hitFlash = 0.16;
    const fill = document.getElementById('boss-fill');
    if (fill && boss.maxHp > 0) fill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
    if (label && g.addFloatingText) g.addFloatingText(boss.x, boss.y - 58, label, col || '#ffd54a');
  }

  // -----------------------------------------------------------------------
  // CHAINED RUNTIME HOOKS FOR CH. 6-9 BESPOKE MECHANICS (No edits to core)
  // -----------------------------------------------------------------------
  const origLoaded = LI.onLevelLoaded;
  LI.onLevelLoaded = function (g) {
    origLoaded.call(this, g);
    const spec = this.spec;
    const st = this.state;
    if (!spec || !st || !spec.ch69) return;
    const cfg = spec.ch69;
    const clone = function (arr) {
      return Array.isArray(arr) ? arr.map(function (o) { return Object.assign({}, o); }) : [];
    };

    st._c69 = {
      cfg: cfg,
      // Buff / perk states
      orbitTimer: 0,
      orbitBlockCd: 0,
      horizonTether: false,
      heat: 0,
      heatImmune: false,
      polarity: null, // 'white' | 'void'
      brazierTimer: 0,
      brazierHealTick: 0,
      crampons: false,
      cloneTimer: 0,
      ribbonTimer: 0,
      sandFanTimer: 0,
      sandCloak: false,
      templeMode: null, // 'noon' | 'midnight'
      arcTimer: 0,
      tailwindTimer: 0,

      // World objects
      nodes: clone(cfg.nodes),
      shadows: clone(cfg.shadows),
      hazards: clone(cfg.hazards),
      arenaObjs: clone(cfg.arenaObjs),
      beams: [],
      bolts: [],
      prismTrial: null,
      bossCd: 4.5,
      bossPhase: 0,
      bossTimer: 0,
      suctionActive: 0
    };

    for (let i = 0; i < st._c69.hazards.length; i++) {
      const h = st._c69.hazards[i];
      h._t = h.offset || (i * 1.15);
      h._cd = 0;
    }
    for (let i = 0; i < st._c69.arenaObjs.length; i++) {
      st._c69.arenaObjs[i]._lit = false;
      st._c69.arenaObjs[i]._cd = 0;
    }
  };

  const origHasNear = LI.hasNearbyInteract;
  LI.hasNearbyInteract = function (g) {
    if (origHasNear.call(this, g)) return true;
    const st = this.state;
    const c = st && st._c69;
    const p = g && g.player;
    if (!c || !p || g.mode !== 'playing') return false;
    for (let i = 0; i < c.nodes.length; i++) {
      const n = c.nodes[i];
      if (!n.useKey || (n._used && !n.repeatable)) continue;
      if (Math.hypot(p.x - n.x, p.y - n.y) < 70) return true;
    }
    return false;
  };

  const origTryInteract = LI.tryInteract;
  LI.tryInteract = function (g) {
    const st = this.state;
    const c = st && st._c69;
    const p = g && g.player;
    if (c && p && g.mode === 'playing') {
      for (let i = 0; i < c.nodes.length; i++) {
        const n = c.nodes[i];
        if (!n.useKey || (n._used && !n.repeatable)) continue;
        if (Math.hypot(p.x - n.x, p.y - n.y) > 70) continue;

        if (n.kind === 'capacitor') {
          c.orbitTimer = 16;
          LI.grantBuff(g, { label: 'ACCRETION ORBIT', color: '#8a6bff', duration: 16, toast: 'ACCRETION ORBIT! 2 Void Shards Active' });
          burst(g, n.x, n.y - 24, '#8a6bff', 5);
          return true;
        }
        if (n.kind === 'solis_trial') {
          n._used = true;
          c.prismTrial = {
            timer: 12,
            cx: n.x, cy: n.y - 80,
            prisms: [
              { ang: 0, dead: false },
              { ang: Math.PI * 0.66, dead: false },
              { ang: Math.PI * 1.33, dead: false }
            ]
          };
          if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
          if (g.addFloatingText) g.addFloatingText(n.x, n.y - 52, 'SOLAR PRISM TRIAL: Shoot 3 Prisms in 12s!', '#ff9e3d');
          return true;
        }
        if (n.kind === 'brazier') {
          c.brazierTimer = 16;
          c.brazierHealTick = 8;
          LI.grantBuff(g, { label: 'BOREAL WARMTH', color: '#ffab40', duration: 16, spellDmgBonus: 2, toast: 'BOREAL WARMTH! +2 Thermal Dmg & Regen' });
          burst(g, n.x, n.y - 24, '#ffab40', 5);
          return true;
        }
        if (n.kind === 'aurora_anchor') {
          c.ribbonTimer = 14;
          st.lowGTimer = Math.max(st.lowGTimer, 14);
          LI.grantBuff(g, { label: 'AURORA TETHER', color: '#64ffda', duration: 14, spellSpeedMult: 1.35, toast: 'AURORA TETHER! Glide Lift & +35% Spell Speed' });
          burst(g, n.x, n.y - 24, '#64ffda', 5);
          return true;
        }
        if (n.kind === 'oasis_well') {
          c.sandFanTimer = 16;
          p.hp = Math.min(p.maxHp, p.hp + 1);
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          LI.grantBuff(g, { label: 'OASIS CLARITY', color: '#26c6da', duration: 16, toast: 'OASIS CLARITY! +1 Heart & Sand-Fan Spells' });
          burst(g, n.x, n.y - 20, '#26c6da', 5);
          return true;
        }
        if (n.kind === 'sundial') {
          toggleSundial(g, st, c, n);
          return true;
        }
        if (n.kind === 'tesla_coil') {
          c.arcTimer = 15;
          LI.grantBuff(g, { label: 'STATIC OVERDRIVE', color: '#40c4ff', duration: 15, speedMult: 1.25, toast: 'STATIC OVERDRIVE! Arc Lightning + 25% Speed' });
          burst(g, n.x, n.y - 26, '#40c4ff', 5);
          return true;
        }
        if (n.kind === 'wind_vane') {
          triggerWindVane(g, st, c, n);
          return true;
        }
      }
    }
    return origTryInteract.call(this, g);
  };

  // Apply custom choice flags from Chapter 6-9 traders
  const origApplyChoice = LI.applyChoiceOutcome;
  LI.applyChoiceOutcome = function (g, it, opt) {
    origApplyChoice.call(this, g, it, opt);
    const c = this.state && this.state._c69;
    if (!c || !opt) return;
    if (opt.horizonTether) c.horizonTether = true;
    if (opt.crampons) c.crampons = true;
    if (opt.sandCloak) c.sandCloak = true;
    if (opt.wardHits && this.state) this.state.wardHits = Math.max(this.state.wardHits, opt.wardHits);
  };

  function toggleSundial(g, st, c, n) {
    c.templeMode = c.templeMode === 'noon' ? 'midnight' : 'noon';
    if (c.templeMode === 'noon') {
      LI.grantBuff(g, { label: 'NOON SUN (+2 DMG)', color: '#ffd740', duration: 18, spellDmgBonus: 2, spellSpeedMult: 1.25, toast: 'NOON DIAL: +2 Spell Damage!' });
    } else {
      if (g.player) g.player.shieldActive = true;
      LI.grantBuff(g, { label: 'MIDNIGHT (SLOW DARTS)', color: '#7cf7ff', duration: 18, toast: 'MIDNIGHT DIAL: Shield & Darts Slowed 70%!' });
    }
    burst(g, n.x, n.y - 24, c.templeMode === 'noon' ? '#ffd740' : '#7cf7ff', 5);
  }

  function triggerWindVane(g, st, c, n) {
    c.tailwindTimer = 14;
    LI.grantBuff(g, { label: 'TAILWIND SURGE', color: '#b388ff', duration: 14, speedMult: 1.24, toast: 'TAILWIND SURGE! Bonus Wind-Blade + Air Carry' });
    burst(g, n.x, n.y - 24, '#b388ff', 5);
  }

  // Hook castActiveSpell for L22 Frost Clone, L24 Sand-Fan, L27 Arc Lightning, L28 Wind-Blade
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.castActiveSpell === 'function') {
    const origCast = Game.prototype.castActiveSpell;
    Game.prototype.castActiveSpell = function () {
      const st = LI.state;
      const c = st && st._c69;
      const preLen = this.spells ? this.spells.length : 0;
      const res = origCast.apply(this, arguments);
      if (!c || !this.player || !this.spells || this.spells.length <= preLen) return res;
      const base = this.spells[preLen];
      if (!base) return res;

      if (c.cloneTimer > 0) {
        this.spells.push(Object.assign({}, base, {
          x: base.x - this.player.facing * 38, y: base.y - 10,
          color: '#80d8ff', dmg: Math.max(1, Math.round(base.dmg * 0.8))
        }));
      }
      if (c.sandFanTimer > 0) {
        this.spells.push(Object.assign({}, base, { vy: -75, color: '#ffca28' }));
        this.spells.push(Object.assign({}, base, { vy: 75, color: '#26c6da' }));
      }
      if (c.tailwindTimer > 0) {
        this.spells.push(Object.assign({}, base, {
          vx: base.vx * 1.18, y: base.y - 16, color: '#b388ff', pierce: true
        }));
      }
      if (c.arcTimer > 0) {
        // Arc lightning instant zap to nearest enemy within 290px
        let hitE = null;
        let best = 290;
        for (let i = 0; i < (this.enemies || []).length; i++) {
          const en = this.enemies[i];
          if (!en.dead) {
            const d = Math.hypot(en.x - this.player.x, en.y - this.player.y);
            if (d < best) { best = d; hitE = en; }
          }
        }
        if (hitE) {
          hitE.hp -= 2;
          hitE.hitFlash = 0.14;
          c.beams.push({ x1: this.player.x, y1: this.player.y - 24, x2: hitE.x, y2: hitE.y, color: '#40c4ff', life: 0.22 });
          if (hitE.hp <= 0) hitE.dead = true;
        }
      }
      return res;
    };
  }

  // -----------------------------------------------------------------------
  // UPDATE HOOK FOR CHAPTERS 6-9
  // -----------------------------------------------------------------------
  const origUpdate = LI.update;
  LI.update = function (g, dt) {
    origUpdate.call(this, g, dt);
    const st = this.state;
    const c = st && st._c69;
    if (!c || !g || g.mode !== 'playing' || !g.player) return;

    const p = g.player;
    const t = g.time || 0;
    const projs = getPlayerProjectiles(g);

    // 1. Decay bespoke timers & passive effects
    if (c.orbitTimer > 0) {
      c.orbitTimer = Math.max(0, c.orbitTimer - dt);
      if (c.orbitBlockCd > 0) c.orbitBlockCd = Math.max(0, c.orbitBlockCd - dt);
      for (let s = 0; s < 2; s++) {
        const ang = t * 4.2 + s * Math.PI;
        const ox = p.x + Math.cos(ang) * 44;
        const oy = (p.y - 24) + Math.sin(ang) * 32;
        for (let i = 0; i < (g.enemies || []).length; i++) {
          const en = g.enemies[i];
          if (!en.dead && (!en._orbCd || en._orbCd <= 0) && Math.hypot(ox - en.x, oy - en.y) < 26) {
            en._orbCd = 0.45;
            en.hp -= 2;
            en.hitFlash = 0.14;
            if (en.hp <= 0) en.dead = true;
          }
          if (en._orbCd > 0) en._orbCd -= dt;
        }
      }
      if (c.orbitBlockCd <= 0 && Array.isArray(g.enemyProjectiles)) {
        for (let i = g.enemyProjectiles.length - 1; i >= 0; i--) {
          const ep = g.enemyProjectiles[i];
          if (Math.hypot(ep.x - p.x, ep.y - (p.y - 24)) < 54) {
            g.enemyProjectiles.splice(i, 1);
            c.orbitBlockCd = 4.5;
            if (g.addFloatingText) g.addFloatingText(p.x, p.y - 54, 'ORBIT BLOCKED!', '#8a6bff');
            break;
          }
        }
      }
    }

    if (c.horizonTether && p.y > 655) {
      c.horizonTether = false;
      p.y = 600;
      p.vy = -680;
      p.invuln = 1.2;
      if (g.audio && g.audio.playSlingshot) g.audio.playSlingshot();
      if (g.addFloatingText) g.addFloatingText(p.x, p.y - 44, 'HORIZON TETHER SAVE!', '#5ef2ff');
    }

    if (c.brazierTimer > 0) {
      c.brazierTimer = Math.max(0, c.brazierTimer - dt);
      c.brazierHealTick -= dt;
      if (c.brazierHealTick <= 0 && p.hp < p.maxHp) {
        c.brazierHealTick = 8;
        p.hp = Math.min(p.maxHp, p.hp + 1);
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 48, '+1 HEART (WARMTH)', '#ffab40');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
    }

    if (c.crampons && p.onGround && Math.abs(p.vx) > 250) {
      p.vx *= 1 - Math.min(0.18, dt * 4.2);
    }
    if (c.sandCloak && Math.abs(p.vx) > 20 && Math.abs(p.vx) < 390) {
      p.vx *= 1 + Math.min(0.05, dt * 1.8);
    }
    if (c.cloneTimer > 0) c.cloneTimer = Math.max(0, c.cloneTimer - dt);
    if (c.ribbonTimer > 0) c.ribbonTimer = Math.max(0, c.ribbonTimer - dt);
    if (c.sandFanTimer > 0) c.sandFanTimer = Math.max(0, c.sandFanTimer - dt);
    if (c.arcTimer > 0) c.arcTimer = Math.max(0, c.arcTimer - dt);
    if (c.tailwindTimer > 0) c.tailwindTimer = Math.max(0, c.tailwindTimer - dt);

    // Polarity white-hole bullet deflection (L20)
    if (c.polarity === 'white') {
      p.mana = Math.min(p.maxMana, p.mana + 10 * dt);
      for (let i = 0; i < (g.enemyProjectiles || []).length; i++) {
        const ep = g.enemyProjectiles[i];
        const d = Math.hypot(ep.x - p.x, ep.y - (p.y - 24));
        if (d < 95 && !ep._whPushed) {
          ep._whPushed = true;
          ep.vx = -ep.vx * 0.7;
          ep.vy = -Math.abs(ep.vy || 140);
        }
      }
    }

    // L19 Solar Heat Gauge + Eclipse Shadow Moons
    if (c.cfg.solarHeat && !c.heatImmune && p.x > 520) {
      let inShadow = false;
      for (let i = 0; i < c.shadows.length; i++) {
        const sh = c.shadows[i];
        if (p.x >= sh.x && p.x <= sh.x + sh.w && p.y >= sh.y && p.y <= sh.y + 150) {
          inShadow = true;
          break;
        }
      }
      if (inShadow) {
        c.heat = Math.max(0, c.heat - 45 * dt);
      } else {
        c.heat = Math.min(100, c.heat + 6.5 * dt);
        if (c.heat >= 100) {
          c.heat = 35;
          g.hurtPlayer(-1);
          if (g.addFloatingText) g.addFloatingText(p.x, p.y - 54, 'SOLAR SCORCH! Find Shadow!', '#ff9e3d');
        }
      }
    }

    // 2. Interactive / Spell-Hit Nodes
    for (let i = 0; i < c.nodes.length; i++) {
      const n = c.nodes[i];
      if (n._cd > 0) n._cd -= dt;

      if (n.kind === 'sun_lens' && n._cd <= 0) {
        for (let j = 0; j < projs.length; j++) {
          const pr = projs[j];
          if (pr._c69Hit) continue;
          if (Math.hypot(pr.x - n.x, pr.y - (n.y - 24)) < 32) {
            pr._c69Hit = true;
            n._cd = 5.0;
            const dir = p.facing || 1;
            const x2 = n.x + dir * 560;
            c.beams.push({ x1: n.x, y1: n.y - 24, x2: x2, y2: n.y - 24, color: '#ffca28', life: 0.35 });
            for (let k = 0; k < (g.enemies || []).length; k++) {
              const en = g.enemies[k];
              if (!en.dead && Math.abs(en.y - (n.y - 24)) < 48 && ((dir > 0 && en.x >= n.x && en.x <= x2) || (dir < 0 && en.x <= n.x && en.x >= x2))) {
                en.hp -= 12;
                en.hitFlash = 0.2;
                if (en.hp <= 0) en.dead = true;
              }
            }
            const boss = getActiveBoss(g);
            if (boss && Math.abs(boss.y - (n.y - 24)) < 68 && Math.abs(boss.x - n.x) < 560) {
              hurtBossSafe(g, boss, 12, 'SOLAR LENS BEAM!', '#ffca28');
            }
            LI.grantBuff(g, { label: 'CORONA HASTE', color: '#ff9e3d', duration: 10, speedMult: 1.28, spellDmgBonus: 2, toast: 'SOLAR BEAM + CORONA HASTE!' });
            break;
          }
        }
      } else if (n.kind === 'polarity_gate' && n._cd <= 0) {
        if (Math.abs(p.x - n.x) < 28 && Math.abs((p.y - 24) - n.y) < 54) {
          n._cd = 1.6;
          c.polarity = c.polarity === 'white' ? 'void' : 'white';
          if (c.polarity === 'white') {
            LI.grantBuff(g, { label: 'WHITE HOLE (DEFLECT + MANA)', color: '#5ef2ff', duration: 20, toast: 'WHITE HOLE: Deflects Shots & Mana Regen!' });
          } else {
            LI.grantBuff(g, { label: 'VOID CORE (+3 DMG + PIERCE)', color: '#b388ff', duration: 20, spellDmgBonus: 3, pierceBolts: true, toast: 'VOID CORE: +3 Dmg & Piercing Spells!' });
          }
          burst(g, n.x, n.y, c.polarity === 'white' ? '#5ef2ff' : '#b388ff', 5);
        }
      } else if (n.kind === 'brazier' && n._cd <= 0) {
        for (let j = 0; j < projs.length; j++) {
          const pr = projs[j];
          if (pr._c69Hit) continue;
          if (Math.hypot(pr.x - n.x, pr.y - (n.y - 24)) < 30) {
            pr._c69Hit = true;
            n._cd = 2.0;
            c.brazierTimer = 16;
            c.brazierHealTick = 8;
            LI.grantBuff(g, { label: 'BOREAL WARMTH', color: '#ffab40', duration: 16, spellDmgBonus: 2, toast: 'BRAZIER LIT! +2 Thermal Dmg & Regen' });
            burst(g, n.x, n.y - 24, '#ffab40', 5);
            break;
          }
        }
      } else if (n.kind === 'mirror_prism' && n._cd <= 0) {
        if (Math.hypot(p.x - n.x, (p.y - 24) - (n.y - 24)) < 36) {
          n._cd = 5.0;
          c.cloneTimer = 16;
          LI.grantBuff(g, { label: 'FROST CLONE ECHO', color: '#80d8ff', duration: 16, toast: 'FROST CLONE! Echoes Every Spell (16s)' });
          burst(g, n.x, n.y - 24, '#80d8ff', 5);
        }
      } else if (n.kind === 'sundial' && n._cd <= 0) {
        for (let j = 0; j < projs.length; j++) {
          const pr = projs[j];
          if (pr._c69Hit) continue;
          if (Math.hypot(pr.x - n.x, pr.y - (n.y - 24)) < 30) {
            pr._c69Hit = true;
            n._cd = 1.5;
            toggleSundial(g, st, c, n);
            break;
          }
        }
      } else if (n.kind === 'wind_vane' && n._cd <= 0) {
        for (let j = 0; j < projs.length; j++) {
          const pr = projs[j];
          if (pr._c69Hit) continue;
          if (Math.hypot(pr.x - n.x, pr.y - (n.y - 24)) < 30) {
            pr._c69Hit = true;
            n._cd = 1.5;
            triggerWindVane(g, st, c, n);
            break;
          }
        }
      } else if (n.kind === 'storm_eye') {
        if (n._cd > 0) continue;
        if (Math.hypot(p.x - n.x, (p.y - 22) - n.y) < 58) {
          n._charge = (n._charge || 0) + dt;
          if (n._charge >= 1.2) {
            n._charge = 0;
            n._cd = 11.0;
            LI.grantBuff(g, {
              label: 'SOVEREIGN FOCUS', color: '#ffd740', duration: 12,
              zeroMana: true, spellDmgBonus: 2, halfStrikeCd: true,
              toast: 'SOVEREIGN FOCUS! Zero Mana, +2 Dmg & 2x Strike CD'
            });
            burst(g, n.x, n.y, '#ffd740', 5);
          }
        } else if (n._charge > 0) {
          n._charge = Math.max(0, n._charge - dt);
        }
      }
    }

    // 3. L19 Solis Prism Shootout Trial
    if (c.prismTrial) {
      const pt = c.prismTrial;
      pt.timer -= dt;
      let alive = 0;
      for (let i = 0; i < pt.prisms.length; i++) {
        const prm = pt.prisms[i];
        if (prm.dead) continue;
        alive++;
        prm.ang += dt * 1.9;
        const px = pt.cx + Math.cos(prm.ang) * 78;
        const py = pt.cy + Math.sin(prm.ang) * 44;
        for (let j = 0; j < projs.length; j++) {
          const pr = projs[j];
          if (pr._hitSolisP) continue;
          if (Math.hypot(pr.x - px, pr.y - py) < 24) {
            pr._hitSolisP = true;
            prm.dead = true;
            burst(g, px, py, '#ffca28', 5);
            break;
          }
        }
      }
      if (alive === 0) {
        c.prismTrial = null;
        c.heatImmune = true;
        c.heat = 0;
        st.wardHits = Math.max(st.wardHits, 2);
        g.gold = (g.gold || 0) + 40;
        g.diamonds = (g.diamonds || 0) + 2;
        if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 62, 'SOLAR MANTLE! Heat Immune + 2-Hit Ward +40G +2D', '#ffd54a');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      } else if (pt.timer <= 0) {
        c.prismTrial = null;
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 52, 'Solar Trial Expired!', '#ff5277');
      }
    }

    // 4. Custom Hazards (L18-L29)
    for (let i = 0; i < c.hazards.length; i++) {
      const hz = c.hazards[i];
      hz._t += dt;

      if (hz.kind === 'collapse_well') {
        const cyc = hz._t % 4.4;
        hz._mode = cyc < 2.4 ? 'pull' : 'repel';
        const d = Math.hypot(p.x - hz.x, (p.y - 22) - hz.y);
        if (d > 22 && d < 165) {
          const force = hz._mode === 'pull' ? 92 : -115;
          p.vx += ((hz.x - p.x) / d) * force * dt;
        }
      } else if (hz.kind === 'icicle') {
        const cyc = hz._t % 4.4;
        hz._state = cyc < 2.2 ? 'hang' : cyc < 3.1 ? 'glint' : 'fall';
        if (hz._state === 'fall') {
          const prog = (cyc - 3.1) / 1.3;
          hz._cy = hz.yTop + prog * (hz.yBot - hz.yTop);
          if (Math.abs(p.x - hz.x) < 20 && Math.abs((p.y - 20) - hz._cy) < 26) {
            g.hurtPlayer(p.x < hz.x ? -1 : 1);
          }
        } else {
          hz._cy = hz.yTop;
        }
      } else if (hz.kind === 'permafrost_ring') {
        const cyc = hz._t % 4.6;
        hz._r = cyc < 1.8 ? 0 : (cyc - 1.8) * 95;
        if (hz._r > 18 && hz._r < 210) {
          const dx = Math.abs(p.x - hz.x);
          if (Math.abs(dx - hz._r) < 16 && Math.abs(p.y - hz.y) < 18) {
            g.hurtPlayer(p.x < hz.x ? -1 : 1);
          }
        }
      } else if (hz.kind === 'quicksand') {
        if (p.onGround && p.x >= hz.x && p.x <= hz.x + hz.w && Math.abs(p.y - hz.y) < 16) {
          if (c.sandFanTimer <= 0) p.vx *= 1 - Math.min(0.4, dt * 5.2);
        }
      } else if (hz.kind === 'dart_wall') {
        const rate = c.templeMode === 'midnight' ? 5.2 : 2.6;
        if (hz._t >= rate) {
          hz._t = 0;
          if (Math.abs(p.x - hz.x) < 560) {
            const spd = c.templeMode === 'midnight' ? 115 : 275;
            c.bolts.push({ x: hz.x, y: hz.y - 16, vx: (hz.dir || -1) * spd, vy: 0, life: 2.3, color: '#ffca28' });
          }
        }
      } else if (hz.kind === 'cloud_bolt') {
        const cyc = hz._t % 4.6;
        hz._state = cyc < 2.6 ? 'idle' : cyc < 3.6 ? 'warn' : 'strike';
        if (hz._state === 'strike' && Math.abs(p.x - hz.x) < 22 && p.y > hz.yTop && p.y <= hz.yBot + 10) {
          g.hurtPlayer(p.x < hz.x ? -1 : 1);
        }
      } else if (hz.kind === 'wind_blade') {
        const cyc = hz._t % 4.8;
        hz._state = cyc < 2.4 ? 'idle' : cyc < 3.3 ? 'warn' : 'sweep';
        if (hz._state === 'sweep') {
          const prog = (cyc - 3.3) / 1.5;
          hz._cx = hz.x2 - prog * (hz.x2 - hz.x1);
          if (Math.hypot(p.x - hz._cx, (p.y - 22) - hz.y) < 24) {
            g.hurtPlayer(-1);
          }
        }
      }
    }

    // 5. Update custom beams & bolts
    for (let i = c.beams.length - 1; i >= 0; i--) {
      c.beams[i].life -= dt;
      if (c.beams[i].life <= 0) c.beams.splice(i, 1);
    }
    for (let i = c.bolts.length - 1; i >= 0; i--) {
      const b = c.bolts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.bounce && (b.x < b.minX || b.x > b.maxX)) b.vx = -b.vx;
      if (Math.hypot(p.x - b.x, (p.y - 20) - b.y) < 20) {
        g.hurtPlayer(p.x < b.x ? -1 : 1);
        c.bolts.splice(i, 1);
      } else if (b.life <= 0) {
        c.bolts.splice(i, 1);
      }
    }

    // 6. Boss Arena Twists (L18-L29)
    const boss = getActiveBoss(g);
    if (boss && Math.abs(p.x - boss.x) < 740) {
      updateCh69BossTwist(g, boss, p, st, c, projs, dt, t);
    }
  };

  function updateCh69BossTwist(g, boss, p, st, c, projs, dt, t) {
    const twist = c.cfg.bossTwist;
    if (!twist) return;
    c.bossCd -= dt;

    if (twist === 'nyx_orb') {
      const ox = (boss.minX + boss.maxX) * 0.5;
      const oy = 475 + Math.sin(t * 2.5) * 20;
      c._orbPos = { x: ox, y: oy };
      if (c.bossCd <= 0) {
        c.bossCd = 5.5;
        [-1, 1].forEach(function (d) {
          c.bolts.push({ x: ox, y: oy, vx: d * 210, vy: 60, life: 2.2, color: '#8a6bff' });
        });
      }
      if (!c._orbStunCd || c._orbStunCd <= 0) {
        for (let j = 0; j < projs.length; j++) {
          const pr = projs[j];
          if (pr._hitNyxOrb) continue;
          if (Math.hypot(pr.x - ox, pr.y - oy) < 30) {
            pr._hitNyxOrb = true;
            c._orbStunCd = 9.0;
            boss.stunTimer = Math.max(boss.stunTimer || 0, 2.8);
            hurtBossSafe(g, boss, boss.maxHp * 0.12, 'SINGULARITY COLLAPSED!', '#5ef2ff');
            burst(g, ox, oy, '#5ef2ff', 5);
            break;
          }
        }
      } else {
        c._orbStunCd -= dt;
      }
    } else if (twist === 'helios_columns' && c.bossCd <= 0) {
      c.bossCd = 5.8;
      c.bolts.push({ x: boss.minX + 10, y: 580, vx: 195, vy: 0, life: 2.6, color: '#ff9e3d' });
      c.bolts.push({ x: boss.maxX - 10, y: 580, vx: -195, vy: 0, life: 2.6, color: '#ff9e3d' });
    } else if (twist === 'ouroboros_sigils' || twist === 'borealis_crystals' || twist === 'zephyros_pylons') {
      let lit = 0;
      for (let i = 0; i < c.arenaObjs.length; i++) {
        const ao = c.arenaObjs[i];
        if (ao._cd > 0) ao._cd -= dt;
        if (!ao._lit && ao._cd <= 0) {
          for (let j = 0; j < projs.length; j++) {
            const pr = projs[j];
            if (pr._hitAo) continue;
            if (Math.hypot(pr.x - ao.x, pr.y - ao.y) < 30) {
              pr._hitAo = true;
              ao._lit = true;
              burst(g, ao.x, ao.y, ao.color || '#ffd740', 5);
              break;
            }
          }
        }
        if (ao._lit) lit++;
      }
      if (c.arenaObjs.length && lit === c.arenaObjs.length) {
        for (let i = 0; i < c.arenaObjs.length; i++) {
          c.arenaObjs[i]._lit = false;
          c.arenaObjs[i]._cd = 10.0;
        }
        boss.stunTimer = Math.max(boss.stunTimer || 0, 3.5);
        const msg = twist === 'ouroboros_sigils' ? 'LOOP SHATTERED!' : twist === 'borealis_crystals' ? 'WINTER THAWED!' : 'HURRICANE WALL BROKEN!';
        hurtBossSafe(g, boss, boss.maxHp * 0.14, msg, '#ffd740');
      }
    } else if (twist === 'skadi_blizzard') {
      if (c.bossTimer > 0) {
        c.bossTimer -= dt;
        if (c.brazierTimer <= 0) p.vx -= 145 * dt;
      } else if (c.bossCd <= 0) {
        c.bossCd = 8.5;
        c.bossTimer = 3.2;
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 58, 'BLIZZARD WHITEOUT! Ignite Brazier!', '#64ffda');
      }
    } else if (twist === 'ymir_halves') {
      if (c.bossTimer > 0) {
        c.bossTimer -= dt;
        const mid = (boss.minX + boss.maxX) * 0.5;
        const hitLeft = c.bossPhase === 0 && p.x < mid;
        const hitRight = c.bossPhase === 1 && p.x >= mid;
        if (c.bossTimer < 1.8 && (hitLeft || hitRight) && p.y > 578) {
          g.hurtPlayer(c.bossPhase === 0 ? 1 : -1);
        }
      } else if (c.bossCd <= 0) {
        c.bossCd = 7.2;
        c.bossPhase = c.bossPhase === 0 ? 1 : 0;
        c.bossTimer = 3.0;
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 58, c.bossPhase === 0 ? 'ICE SPIKES LEFT! Move Right!' : 'ICE SPIKES RIGHT! Move Left!', '#80d8ff');
      }
    } else if (twist === 'anubis_pillars') {
      if (c._pillar) {
        c._pillar.t -= dt;
        if (c._pillar.t <= 0) {
          if (Math.abs(p.x - c._pillar.x) < 28 && p.y > 530) g.hurtPlayer(p.x < c._pillar.x ? -1 : 1);
          burst(g, c._pillar.x, 595, '#ffca28', 5);
          c._pillar = null;
        }
      } else if (c.bossCd <= 0) {
        c.bossCd = 4.6;
        c._pillar = { x: p.x, t: 1.05 };
      }
    } else if (twist === 'khepri_orbs' && c.bossCd <= 0) {
      c.bossCd = 4.8;
      c.bolts.push({ x: boss.x, y: 590, vx: (p.x < boss.x ? -1 : 1) * 235, vy: 0, life: 4.0, bounce: true, minX: boss.minX, maxX: boss.maxX, color: '#ff8f00' });
    } else if (twist === 'ozymandias_sigil') {
      const ao = c.arenaObjs[0];
      if (ao) {
        if (ao._cd > 0) ao._cd -= dt;
        else {
          for (let j = 0; j < projs.length; j++) {
            const pr = projs[j];
            if (pr._hitOz) continue;
            if (Math.hypot(pr.x - ao.x, pr.y - ao.y) < 32) {
              pr._hitOz = true;
              ao._cd = 11.0;
              boss.stunTimer = Math.max(boss.stunTimer || 0, 3.2);
              hurtBossSafe(g, boss, boss.maxHp * 0.13, 'MIRAGE SHATTERED!', '#ffd740');
              burst(g, ao.x, ao.y, '#ffd740', 5);
              break;
            }
          }
        }
      }
    } else if (twist === 'raijin_lanes') {
      if (c._lanes) {
        c._lanes.t -= dt;
        if (c._lanes.t <= 0.65 && c._lanes.t > 0) {
          for (let i = 0; i < c._lanes.xs.length; i++) {
            if (Math.abs(p.x - c._lanes.xs[i]) < 24 && p.y > 410) g.hurtPlayer(p.x < c._lanes.xs[i] ? -1 : 1);
          }
        }
        if (c._lanes.t <= 0) c._lanes = null;
      } else if (c.bossCd <= 0) {
        c.bossCd = 6.2;
        const base = boss.minX + 70 + Math.random() * 60;
        c._lanes = { xs: [base, base + 170, base + 340], t: 1.75 };
      }
    } else if (twist === 'charybdis_suction') {
      if (c.suctionActive > 0) {
        c.suctionActive -= dt;
        const dir = boss.x > p.x ? 1 : -1;
        p.vx += dir * 135 * dt;
      } else if (c.bossCd <= 0) {
        c.bossCd = 8.0;
        c.suctionActive = 2.8;
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 58, 'MAELSTROM SUCTION! Resist Pull!', '#b388ff');
      }
    }
  }

  // -----------------------------------------------------------------------
  // WORLD-SPACE & OVERLAY DRAWING (Eco-Safe Flat Fills, Strict Culling)
  // -----------------------------------------------------------------------
  const origDrawWorld = LI.drawWorld;
  LI.drawWorld = function (g, ctx, t) {
    origDrawWorld.call(this, g, ctx, t);
    const st = this.state;
    const c = st && st._c69;
    if (!c || !g || !g.level) return;

    const camX = g.camera ? g.camera.x : 0;
    const viewL = camX - 160;
    const viewR = camX + (g.viewW || 1280) + 160;
    const p = g.player;
    const key = typeof g.promptKey === 'function' ? g.promptKey() : '[E]';

    ctx.save();

    // 1. L19 Eclipse Shadow Moons
    for (let i = 0; i < c.shadows.length; i++) {
      const sh = c.shadows[i];
      if (sh.x + sh.w < viewL || sh.x > viewR) continue;
      ctx.fillStyle = 'rgba(18, 12, 42, 0.88)';
      ctx.fillRect(sh.x, sh.y, sh.w, 10);
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(sh.x, sh.y, sh.w, 10);
      ctx.fillStyle = 'rgba(20, 14, 52, 0.24)';
      ctx.fillRect(sh.x + 2, sh.y + 10, sh.w - 4, 130);
    }

    // 2. Bespoke Nodes
    for (let i = 0; i < c.nodes.length; i++) {
      const n = c.nodes[i];
      if (n.x < viewL || n.x > viewR) continue;
      const done = n._used && !n.repeatable;
      ctx.save();
      ctx.translate(n.x, n.y);
      ctx.globalAlpha = done ? 0.42 : 1;
      const col = n.color || '#7cf7ff';

      if (n.kind === 'polarity_gate') {
        ctx.strokeStyle = c.polarity === 'white' ? '#5ef2ff' : '#b388ff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 42, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (n.kind === 'storm_eye') {
        ctx.fillStyle = 'rgba(255, 215, 64, 0.14)';
        ctx.strokeStyle = n._cd > 0 ? '#667' : '#ffd740';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (n._charge > 0) {
          ctx.fillStyle = '#ffd740';
          ctx.fillRect(-20, -54, 40 * Math.min(1, n._charge / 1.2), 5);
        }
      } else {
        ctx.fillStyle = '#1b1636';
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-14, -30, 28, 30, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(0, -38 + Math.sin(t * 4.5) * 3, 7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      if (n.useKey && !done && p && Math.hypot(p.x - n.x, p.y - n.y) < 70 && typeof g.queueLabel === 'function') {
        ctx.fillStyle = '#fff6cc';
        ctx.font = '800 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        g.queueLabel(ctx, key + ' ' + n.name, n.x, n.y - 56);
      }
    }

    // 3. L19 Solis Orbiting Prisms
    if (c.prismTrial) {
      const pt = c.prismTrial;
      for (let i = 0; i < pt.prisms.length; i++) {
        const prm = pt.prisms[i];
        if (prm.dead) continue;
        const px = pt.cx + Math.cos(prm.ang) * 78;
        const py = pt.cy + Math.sin(prm.ang) * 44;
        ctx.fillStyle = '#ffca28';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px, py - 12); ctx.lineTo(px + 10, py); ctx.lineTo(px, py + 12); ctx.lineTo(px - 10, py);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }

    // 4. Hazards
    for (let i = 0; i < c.hazards.length; i++) {
      const hz = c.hazards[i];
      const hx = hz._cx || hz.x || hz.x1 || 0;
      if (hx < viewL - 120 || hx > viewR + 120) continue;

      if (hz.kind === 'collapse_well') {
        ctx.strokeStyle = hz._mode === 'pull' ? '#8a6bff' : '#ff5277';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 6]);
        ctx.beginPath(); ctx.arc(hz.x, hz.y, 34 + Math.sin(t * 6) * 4, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      } else if (hz.kind === 'icicle') {
        const iy = hz._cy || hz.yTop;
        ctx.fillStyle = hz._state === 'glint' ? '#ffffff' : '#80d8ff';
        ctx.beginPath();
        ctx.moveTo(hz.x - 9, iy - 16); ctx.lineTo(hz.x + 9, iy - 16); ctx.lineTo(hz.x, iy + 14);
        ctx.closePath();
        ctx.fill();
      } else if (hz.kind === 'permafrost_ring' && hz._r > 0 && hz._r < 210) {
        ctx.strokeStyle = '#64ffda';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(hz.x, hz.y - 4, hz._r, 10, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (hz.kind === 'quicksand') {
        ctx.fillStyle = 'rgba(245, 184, 46, 0.34)';
        ctx.fillRect(hz.x, hz.y - 6, hz.w, 12);
      } else if (hz.kind === 'dart_wall') {
        ctx.fillStyle = '#3d2511';
        ctx.strokeStyle = '#ffca28';
        ctx.lineWidth = 2;
        ctx.fillRect(hz.x - 10, hz.y - 28, 20, 28);
        ctx.strokeRect(hz.x - 10, hz.y - 28, 20, 28);
      } else if (hz.kind === 'cloud_bolt') {
        ctx.fillStyle = '#1b2b4a';
        ctx.beginPath(); ctx.ellipse(hz.x, hz.yTop, 28, 12, 0, 0, Math.PI * 2); ctx.fill();
        if (hz._state === 'warn') {
          ctx.strokeStyle = '#ffd740';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.moveTo(hz.x, hz.yTop + 10); ctx.lineTo(hz.x, hz.yBot); ctx.stroke();
          ctx.setLineDash([]);
        } else if (hz._state === 'strike') {
          ctx.strokeStyle = '#40c4ff';
          ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(hz.x, hz.yTop + 10); ctx.lineTo(hz.x, hz.yBot); ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(hz.x, hz.yTop + 10); ctx.lineTo(hz.x, hz.yBot); ctx.stroke();
        }
      } else if (hz.kind === 'wind_blade') {
        if (hz._state === 'warn') {
          ctx.strokeStyle = '#ffd740';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([8, 6]);
          ctx.beginPath(); ctx.moveTo(hz.x1, hz.y); ctx.lineTo(hz.x2, hz.y); ctx.stroke();
          ctx.setLineDash([]);
        } else if (hz._state === 'sweep') {
          ctx.strokeStyle = '#40c4ff';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(hz._cx || hz.x2, hz.y, 16, 0, Math.PI * 1.3); ctx.stroke();
        }
      }
    }

    // 5. Active Buff Visuals (L18 Orbiting Shards, L22 Frost Clone)
    if (p && c.orbitTimer > 0) {
      ctx.fillStyle = '#8a6bff';
      ctx.strokeStyle = '#5ef2ff';
      ctx.lineWidth = 1.6;
      for (let s = 0; s < 2; s++) {
        const ang = t * 4.2 + s * Math.PI;
        const ox = p.x + Math.cos(ang) * 44;
        const oy = (p.y - 24) + Math.sin(ang) * 32;
        ctx.beginPath(); ctx.arc(ox, oy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    if (p && c.cloneTimer > 0) {
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#80d8ff';
      ctx.beginPath(); ctx.arc(p.x - p.facing * 38, p.y - 26, 13, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 6. Arena Boss Twist Visuals
    for (let i = 0; i < c.arenaObjs.length; i++) {
      const ao = c.arenaObjs[i];
      if (ao.x < viewL || ao.x > viewR) continue;
      ctx.fillStyle = ao._lit ? '#ffd740' : '#221942';
      ctx.strokeStyle = ao.color || '#5ef2ff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ao.x, ao.y, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (c._orbPos && c._orbPos.x >= viewL && c._orbPos.x <= viewR) {
      ctx.fillStyle = '#090418';
      ctx.strokeStyle = '#5ef2ff';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(c._orbPos.x, c._orbPos.y, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (c._pillar) {
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(c._pillar.x, 606, 26, 7, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (c._lanes) {
      const hot = c._lanes.t <= 0.65;
      for (let i = 0; i < c._lanes.xs.length; i++) {
        const lx = c._lanes.xs[i];
        ctx.strokeStyle = hot ? '#40c4ff' : '#ffd740';
        ctx.lineWidth = hot ? 8 : 2;
        if (!hot) ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(lx, 410); ctx.lineTo(lx, 610); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    const boss = getActiveBoss(g);
    if (boss && c.cfg.bossTwist === 'ymir_halves' && c.bossTimer > 0) {
      const mid = (boss.minX + boss.maxX) * 0.5;
      const sx = c.bossPhase === 0 ? boss.minX : mid;
      const sw = (boss.maxX - boss.minX) * 0.5;
      ctx.fillStyle = c.bossTimer < 1.8 ? 'rgba(128, 216, 255, 0.45)' : 'rgba(255, 213, 74, 0.22)';
      ctx.fillRect(sx, 582, sw, 28);
    }

    // 7. Beams & Bolts
    for (let i = 0; i < c.beams.length; i++) {
      const bm = c.beams[i];
      ctx.strokeStyle = bm.color || '#ffca28';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
    }
    for (let i = 0; i < c.bolts.length; i++) {
      const b = c.bolts[i];
      if (b.x < viewL || b.x > viewR) continue;
      ctx.fillStyle = b.color || '#ffca28';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(b.x, b.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  };

  const origDrawOverlay = LI.drawOverlay;
  LI.drawOverlay = function (g, ctx, w, h, t) {
    origDrawOverlay.call(this, g, ctx, w, h, t);
    const c = this.state && this.state._c69;
    if (!c || !g || g.mode !== 'playing') return;

    ctx.save();
    // L19 Solar Heat Bar (top-left below buffs)
    if (c.cfg.solarHeat && !c.heatImmune && c.heat > 5) {
      const bx = 12;
      const by = 112;
      ctx.fillStyle = 'rgba(18, 8, 12, 0.85)';
      ctx.strokeStyle = c.heat > 75 ? '#ff5277' : '#ff9e3d';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(bx, by, 136, 18, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.heat > 75 ? '#ff5277' : '#ff9e3d';
      ctx.fillRect(bx + 4, by + 4, 128 * (c.heat / 100), 10);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SOLAR HEAT ' + Math.round(c.heat) + '%', bx + 68, by + 12.5);
    }
    if (c.prismTrial) {
      ctx.fillStyle = 'rgba(18, 10, 28, 0.88)';
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(w * 0.5 - 88, 110, 176, 22, 11); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6cc';
      ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PRISM TRIAL: ' + Math.ceil(c.prismTrial.timer) + 's', w * 0.5, 124.5);
    }
    ctx.restore();
  };

  // =======================================================================
  // CHAPTER 6: LEVELS 18-20
  // =======================================================================
  reg('level18', {
    extraPlatforms: [
      { x: 1360, y: 315, w: 115, h: 20, style: 'horizon' },
      { x: 1925, y: 365, w: 120, h: 20, style: 'horizon' }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Void-Diver Korv', x: 1945, y: 610,
        color: '#8a6bff', robe: '#181038',
        desc: 'Cosmic diver! Trade 15G for Singularity Dust + 2 Hearts, or take a free Horizon Tether (1 pit-fall rescue).',
        optA: { label: '15G: Dust + 2 Hearts', costGold: 15, giveItem: 'singularityDust', heal: 2, toast: '+1 Singularity Dust & +2 Hearts!' },
        optB: { label: 'Free Horizon Tether', horizonTether: true, fullMana: true, toast: 'Horizon Tether Armed! 1 Pit-Fall Rescue + Mana' }
      }
    ],
    ch69: {
      nodes: [
        { kind: 'capacitor', useKey: true, repeatable: true, name: 'Event-Well Capacitor', x: 1210, y: 380, color: '#8a6bff' },
        { kind: 'capacitor', useKey: true, repeatable: true, name: 'Event-Well Capacitor', x: 1840, y: 610, color: '#8a6bff' }
      ],
      hazards: [
        { kind: 'collapse_well', x: 1680, y: 540, offset: 0 },
        { kind: 'collapse_well', x: 2260, y: 425, offset: 1.8 }
      ],
      bossTwist: 'nyx_orb'
    },
    tutorials: [
      { triggerX: 960, x: 1210, y: 355, tag: 'BUFF', color: '#8a6bff', title: 'Event-Well Capacitors', sub: 'Tap [E] for 16s Accretion Orbit: 2 spinning shards slice foes & block enemy shots!' },
      { triggerX: 1460, x: 1680, y: 540, tag: 'HAZARD', color: '#ff5277', title: 'Gravity Collapse Wells', sub: 'Violet rings pull, red rings repel—or take the high orbital ledges!' },
      { triggerX: 1740, x: 1945, y: 580, tag: 'NPC', color: '#5ef2ff', title: 'Void-Diver Korv', sub: 'Tap [E] for Dust + Hearts or a free 1-time Pit-Fall Tether!' }
    ]
  });

  reg('level19', {
    extraPlatforms: [
      { x: 840, y: 345, w: 115, h: 20, style: 'solar' },
      { x: 1870, y: 340, w: 125, h: 20, style: 'solar' }
    ],
    ch69: {
      solarHeat: true,
      shadows: [
        { x: 1055, y: 270, w: 115 },
        { x: 1560, y: 460, w: 135 },
        { x: 2560, y: 485, w: 130 }
      ],
      nodes: [
        { kind: 'sun_lens', name: 'Sun-Lens Mirror', x: 470, y: 610, color: '#ffca28' },
        { kind: 'sun_lens', name: 'Sun-Lens Mirror', x: 1580, y: 580, color: '#ffca28' },
        { kind: 'sun_lens', name: 'Sun-Lens Mirror', x: 2560, y: 610, color: '#ffca28' },
        { kind: 'solis_trial', useKey: true, name: 'Sun-Smith Solis (Prism Trial)', x: 1860, y: 580, color: '#ff9e3d' }
      ],
      bossTwist: 'helios_columns'
    },
    tutorials: [
      { triggerX: 280, x: 470, y: 580, tag: 'LENS', color: '#ffca28', title: 'Shoot Sun-Lens Mirrors', sub: 'Hit golden lenses with spells to fire a screen-wide Solar Beam + Corona Haste!' },
      { triggerX: 820, x: 1110, y: 295, tag: 'HEAT', color: '#ff9e3d', title: 'Watch Your Solar Heat Gauge', sub: 'Cool down under floating Eclipse Shadow Moons before reaching 100%!' },
      { triggerX: 1640, x: 1860, y: 550, tag: 'TRIAL', color: '#ffd54a', title: 'Sun-Smith Solis Shootout', sub: 'Tap [E] & shoot 3 orbiting prisms in 12s for Heat Immunity + 2-Hit Solar Mantle!' }
    ]
  });

  reg('level20', {
    extraPlatforms: [
      { x: 1210, y: 295, w: 115, h: 20, style: 'singularity' },
      { x: 1840, y: 325, w: 120, h: 20, style: 'singularity' }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Chronicle-Keeper Aion', x: 1620, y: 580,
        color: '#5ef2ff', robe: '#11163a',
        desc: 'Cosmic Paradox: "A serpent swallows its own tail forever—what does it represent?"',
        optA: { label: 'Eternal Infinity', giveDiamonds: 2, giveGold: 35, buff: { label: 'INFINITY BLESSING', color: '#5ef2ff', duration: 30, zeroMana: true, toast: 'Correct! 30s Zero Mana +2D +35G!' } },
        optB: { label: 'Sudden Ending', shield: true, giveGold: 15, toast: 'Close! Take a Frost Shield & +15G.' }
      }
    ],
    ch69: {
      nodes: [
        { kind: 'polarity_gate', name: 'Polarity Gate', x: 410, y: 560, color: '#5ef2ff' },
        { kind: 'polarity_gate', name: 'Polarity Gate', x: 1750, y: 530, color: '#b388ff' },
        { kind: 'polarity_gate', name: 'Polarity Gate', x: 2520, y: 560, color: '#5ef2ff' }
      ],
      arenaObjs: [
        { x: 2640, y: 470, color: '#5ef2ff' },
        { x: 2880, y: 410, color: '#ffd740' },
        { x: 3110, y: 470, color: '#5ef2ff' }
      ],
      bossTwist: 'ouroboros_sigils'
    },
    tutorials: [
      { triggerX: 250, x: 410, y: 560, tag: 'POLARITY', color: '#5ef2ff', title: 'Cosmic Polarity Gates', sub: 'Pass through to flip White Hole (deflects shots + Mana) vs. Void Core (+3 Dmg + Pierce)!' },
      { triggerX: 1420, x: 1620, y: 550, tag: 'RIDDLE', color: '#ffd54a', title: 'Chronicle-Keeper Aion', sub: 'Tap [E] to solve the Cosmic Paradox for 30s Zero Mana + 2 Diamonds!' },
      { triggerX: 2420, x: 2880, y: 410, tag: 'BOSS TWIST', color: '#5ef2ff', title: 'Shatter 3 Infinity Sigils', sub: 'Shoot all 3 floating arena Sigils to break Ouroboros for 14% HP + 3.5s Freeze!' }
    ]
  });

  // =======================================================================
  // CHAPTER 7: LEVELS 21-23
  // =======================================================================
  reg('level21', {
    extraPlatforms: [
      { x: 1430, y: 455, w: 105, h: 20, style: 'boreal' },
      { x: 1965, y: 350, w: 120, h: 20, style: 'boreal' }
    ],
    extraCollectibles: [
      { kind: 'gold', x: 1480, y: 420 },
      { kind: 'gold', x: 2025, y: 315 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Ice-Carver Tova', x: 1995, y: 610,
        color: '#64ffda', robe: '#103242',
        desc: 'Glacier crafter! Trade 15G for Boreal Shard + 2 Hearts, or claim free Crampon Boots (stops ice slip).',
        optA: { label: '15G: Shard + 2 Hearts', costGold: 15, giveItem: 'borealShard', heal: 2, toast: '+1 Boreal Shard & +2 Hearts!' },
        optB: { label: 'Free Crampon Boots', crampons: true, fullMana: true, toast: 'Crampon Boots Equipped! Zero Ice Slip + Mana' }
      }
    ],
    ch69: {
      nodes: [
        { kind: 'brazier', useKey: true, repeatable: true, name: 'Hearth Brazier', x: 1285, y: 375, color: '#ffab40' },
        { kind: 'brazier', useKey: true, repeatable: true, name: 'Hearth Brazier', x: 1915, y: 610, color: '#ffab40' },
        { kind: 'brazier', useKey: true, repeatable: true, name: 'Hearth Brazier', x: 2670, y: 610, color: '#ffab40' }
      ],
      hazards: [
        { kind: 'icicle', x: 1340, yTop: 210, yBot: 375, offset: 0.3 },
        { kind: 'icicle', x: 1740, yTop: 390, yBot: 610, offset: 1.6 },
        { kind: 'icicle', x: 2320, yTop: 280, yBot: 470, offset: 2.4 }
      ],
      bossTwist: 'skadi_blizzard'
    },
    tutorials: [
      { triggerX: 960, x: 1285, y: 350, tag: 'WARMTH', color: '#ffab40', title: 'Ignite Hearth Braziers', sub: 'Shoot or tap [E] for 16s Boreal Warmth: +2 Thermal Dmg, Heart regen & Blizzard resist!' },
      { triggerX: 1520, x: 1740, y: 450, tag: 'HAZARD', color: '#80d8ff', title: 'Falling Glacial Icicles', sub: 'Watch for bright white glints overhead before icicles plummet!' },
      { triggerX: 1800, x: 1995, y: 580, tag: 'CRAFTER', color: '#64ffda', title: 'Ice-Carver Tova', sub: 'Tap [E] for Boreal Shard + Heal, or free Crampon Boots to grip icy ledges.' }
    ]
  });

  reg('level22', {
    extraPlatforms: [
      { x: 1325, y: 330, w: 115, h: 20, style: 'fjord' },
      { x: 1920, y: 335, w: 120, h: 20, style: 'fjord' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Fjord Skater Sigrid', x: 1165, y: 390,
        color: '#80d8ff', robe: '#172e4d', duration: 14, rewardGold: 40, rewardDiamonds: 2, rewardWard: 2,
        rings: [{ x: 1380, y: 300 }, { x: 1690, y: 235 }, { x: 1960, y: 305 }],
        startToast: 'Glide through all 3 Fjord Ice Hoops in 14s!'
      }
    ],
    hazards: [
      { kind: 'laser_sweep', x: 960, y: 320, len: 180, offset: 0.4 },
      { kind: 'laser_sweep', x: 1995, y: 345, len: 180, offset: 1.9 }
    ],
    ch69: {
      nodes: [
        { kind: 'mirror_prism', name: 'Mirror-Ice Prism', x: 470, y: 610, color: '#80d8ff' },
        { kind: 'mirror_prism', name: 'Mirror-Ice Prism', x: 1265, y: 390, color: '#80d8ff' },
        { kind: 'mirror_prism', name: 'Mirror-Ice Prism', x: 1860, y: 580, color: '#80d8ff' }
      ],
      bossTwist: 'ymir_halves'
    },
    tutorials: [
      { triggerX: 260, x: 470, y: 580, tag: 'CLONE', color: '#80d8ff', title: 'Mirror-Ice Prisms', sub: 'Pass through to summon a 16s Frost Clone that echoes every spell you cast!' },
      { triggerX: 980, x: 1165, y: 365, tag: 'SLALOM', color: '#ffd54a', title: 'Sigrid Ice-Hoop Relay', sub: 'Tap [E] to race through 3 fjord hoops in 14s for +40G, +2D & 2-Hit Rime Ward!' },
      { triggerX: 2480, x: 2880, y: 580, tag: 'BOSS TWIST', color: '#80d8ff', title: 'Ymir Split-Floor Spikes', sub: 'Watch the yellow floor telegraph and hop to the safe half of the arena!' }
    ]
  });

  reg('level23', {
    extraPlatforms: [
      { x: 1315, y: 290, w: 115, h: 20, style: 'aurora' },
      { x: 1905, y: 325, w: 120, h: 20, style: 'aurora' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'arena', name: 'Aurora Seer Freya', x: 1710, y: 580,
        color: '#b9f6ca', robe: '#153a36', duration: 18, rewardGold: 50, rewardDiamonds: 3, rewardWard: 2,
        startToast: 'MINI-ARENA: Defeat 4 Frost Sprites in 18s!'
      }
    ],
    ch69: {
      nodes: [
        { kind: 'aurora_anchor', useKey: true, repeatable: true, name: 'Aurora Ribbon Anchor', x: 1185, y: 375, color: '#64ffda' },
        { kind: 'aurora_anchor', useKey: true, repeatable: true, name: 'Aurora Ribbon Anchor', x: 1850, y: 580, color: '#64ffda' },
        { kind: 'aurora_anchor', useKey: true, repeatable: true, name: 'Aurora Ribbon Anchor', x: 2610, y: 610, color: '#64ffda' }
      ],
      hazards: [
        { kind: 'permafrost_ring', x: 1580, y: 580, offset: 0.4 },
        { kind: 'permafrost_ring', x: 2225, y: 460, offset: 2.0 }
      ],
      arenaObjs: [
        { x: 2690, y: 470, color: '#b8f3ff' },
        { x: 3140, y: 470, color: '#b8f3ff' }
      ],
      bossTwist: 'borealis_crystals'
    },
    tutorials: [
      { triggerX: 980, x: 1185, y: 350, tag: 'TETHER', color: '#64ffda', title: 'Aurora Ribbon Anchors', sub: 'Tap [E] for 14s Glide Lift & +35% Spell Speed!' },
      { triggerX: 1460, x: 1710, y: 550, tag: 'ARENA', color: '#ffd54a', title: 'Freya Frost Mini-Arena', sub: 'Jump over Permafrost Ground Rings—tap [E] for a 4-sprite trial (+3D & Aegis)!' },
      { triggerX: 2450, x: 2690, y: 470, tag: 'BOSS TWIST', color: '#b8f3ff', title: 'Shatter Cryo-Crystals', sub: 'Shoot both floating ice crystals in the arena to thaw Borealis for 14% HP + Stun!' }
    ]
  });

  // =======================================================================
  // CHAPTER 8: LEVELS 24-26
  // =======================================================================
  reg('level24', {
    extraPlatforms: [
      { x: 1415, y: 470, w: 110, h: 20, style: 'dunes' },
      { x: 1980, y: 375, w: 120, h: 20, style: 'dunes' }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Caravan Guide Zahir', x: 1780, y: 610,
        color: '#ffca28', robe: '#472a12',
        desc: 'Desert nomad! Trade 15G for Sunstone Shard + 2 Hearts, or claim a free Sand-Sail Cloak (+Speed).',
        optA: { label: '15G: Shard + 2 Hearts', costGold: 15, giveItem: 'sunstoneShard', heal: 2, toast: '+1 Sunstone Shard & +2 Hearts!' },
        optB: { label: 'Free Sand-Sail Cloak', sandCloak: true, fullMana: true, toast: 'Sand-Sail Cloak: Speed Boost & Full Mana!' }
      }
    ],
    ch69: {
      nodes: [
        { kind: 'oasis_well', useKey: true, repeatable: true, name: 'Mirage Oasis Well', x: 1275, y: 390, color: '#26c6da' },
        { kind: 'oasis_well', useKey: true, repeatable: true, name: 'Mirage Oasis Well', x: 1950, y: 610, color: '#26c6da' }
      ],
      hazards: [
        { kind: 'quicksand', x: 1640, y: 610, w: 130 },
        { kind: 'quicksand', x: 2240, y: 475, w: 170 }
      ],
      bossTwist: 'anubis_pillars'
    },
    tutorials: [
      { triggerX: 960, x: 1275, y: 365, tag: 'OASIS', color: '#26c6da', title: 'Mirage Oasis Wells', sub: 'Tap [E] for +1 Heart, quicksand immunity & 16s 3-Way Sand-Fan Spells!' },
      { triggerX: 1520, x: 1700, y: 605, tag: 'HAZARD', color: '#ffca28', title: 'Quicksand & Anubis Pillars', sub: 'Hop briskly over golden Quicksand—and step off glowing rings during Anubis-Rex!' },
      { triggerX: 1620, x: 1780, y: 580, tag: 'NOMAD', color: '#ffd54a', title: 'Caravan Guide Zahir', sub: 'Tap [E] to barter for Sunstone + Heal, or take a free Sand-Sail Cloak.' }
    ]
  });

  reg('level25', {
    relays: [
      { x: 855, y: 455 },
      { x: 1740, y: 235 },
      { x: 2295, y: 415 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Sphinx Scribe Nephthys', x: 1680, y: 580,
        color: '#ff8f00', robe: '#3d2210',
        desc: 'Temple Riddle: "I rise without wings, turn sand to gold, and retreat when the moon climbs. What am I?"',
        optA: { label: 'The Sun', giveDiamonds: 2, giveGold: 35, fullMana: true, toast: 'Vault Unlocked! +2 Diamonds, +35G & Full Mana!' },
        optB: { label: 'A Dune Wind', spawnPiñata: true, toast: 'A desert gust scatters +16 Gold!' }
      }
    ],
    ch69: {
      nodes: [
        { kind: 'sundial', useKey: true, repeatable: true, name: 'Sun-Dial (Noon / Midnight)', x: 410, y: 610, color: '#ffd740' },
        { kind: 'sundial', useKey: true, repeatable: true, name: 'Sun-Dial (Noon / Midnight)', x: 1235, y: 390, color: '#ffd740' },
        { kind: 'sundial', useKey: true, repeatable: true, name: 'Sun-Dial (Noon / Midnight)', x: 1890, y: 580, color: '#ffd740' }
      ],
      hazards: [
        { kind: 'dart_wall', x: 1345, y: 390, dir: -1, offset: 0.4 },
        { kind: 'dart_wall', x: 1995, y: 580, dir: -1, offset: 1.5 }
      ],
      bossTwist: 'khepri_orbs'
    },
    tutorials: [
      { triggerX: 240, x: 410, y: 580, tag: 'SUN-DIAL', color: '#ffd740', title: 'Rotate Sun-Dial Pedestals', sub: 'Shoot or tap [E] to toggle Noon (+2 Dmg) vs. Midnight (Shield & slows Dart Walls 70%)!' },
      { triggerX: 700, x: 855, y: 455, tag: 'GLYPHS', color: '#ff8f00', title: '3 Sacred Hieroglyph Plates', sub: 'Touch all 3 glowing plates along the temple to unlock +35G & +2 Diamonds!' },
      { triggerX: 1500, x: 1680, y: 550, tag: 'RIDDLE', color: '#ffd54a', title: 'Sphinx Scribe Nephthys', sub: 'Tap [E] to solve the Sun Riddle for instant Diamonds!' }
    ]
  });

  reg('level26', {
    extraPlatforms: [
      { x: 1330, y: 295, w: 115, h: 20, style: 'pharaoh' },
      { x: 1945, y: 335, w: 120, h: 20, style: 'pharaoh' },
      { x: 2700, y: 485, w: 125, h: 20, style: 'pharaoh' },
      { x: 3060, y: 485, w: 125, h: 20, style: 'pharaoh' }
    ],
    interactives: [
      {
        kind: 'choice', name: 'Ankh Ascension Altar', x: 1205, y: 375, color: '#ffd740',
        desc: 'Gilded Pact: Spend 20G for 50s Gilded Ascension (+3 Dmg, Pierce & 2-Hit Ward), or take a free Solar Heal.',
        optA: {
          label: '20G: Gilded Ascension', costGold: 20, wardHits: 2,
          buff: { label: 'GILDED ASCENSION', color: '#ffd740', duration: 50, spellDmgBonus: 3, pierceBolts: true, toast: 'GILDED ASCENSION! +3 Dmg, Pierce & 2-Hit Ward!' }
        },
        optB: { label: 'Free Solar Heal', heal: 2, fullMana: true, toast: 'Solar Heal: +2 Hearts & Full Mana!' }
      },
      {
        kind: 'trial', visual: 'npc', trialMode: 'rings', name: 'Vizier Imhotep', x: 1715, y: 580,
        color: '#ffd740', robe: '#3d280e', duration: 12, rewardGold: 45, rewardDiamonds: 2, rewardWard: 2,
        startToast: 'Dodge falling Golden Rings for 12s!'
      }
    ],
    hazards: [
      { kind: 'scan_beam', x1: 860, x2: 2260, y: 445, offset: 0.7 }
    ],
    ch69: {
      arenaObjs: [
        { x: 2950, y: 430, color: '#ffd740' }
      ],
      bossTwist: 'ozymandias_sigil'
    },
    tutorials: [
      { triggerX: 980, x: 1205, y: 350, tag: 'ALTAR', color: '#ffd740', title: 'Ankh Ascension Altar', sub: 'Tap [E] to trade 20G for 50s Gilded Ascension (+3 Dmg & Ward) or free Heal!' },
      { triggerX: 1520, x: 1715, y: 550, tag: 'TRIAL', color: '#ffca28', title: 'Vizier Imhotep Trial', sub: 'Tap [E] to dodge falling rings for 12s for +45G, +2D & 2-Hit Pharaoh Aegis!' },
      { triggerX: 2520, x: 2950, y: 430, tag: 'BOSS TWIST', color: '#ffd740', title: 'Shatter the True Sigil', sub: 'Use the arena lookout ledges & shoot the golden Sigil to stun Ozymandias!' }
    ]
  });

  // =======================================================================
  // CHAPTER 9: LEVELS 27-29
  // =======================================================================
  reg('level27', {
    extraPlatforms: [
      { x: 1455, y: 455, w: 110, h: 20, style: 'shoals' },
      { x: 2015, y: 360, w: 120, h: 20, style: 'shoals' }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Storm-Fisher Kaelen', x: 1995, y: 610,
        color: '#40c4ff', robe: '#102540',
        desc: 'Shoals angler! Trade 15G for Stormglass + 2 Hearts, or claim free Rubberized Soles (Shield + 1-Hit Ward).',
        optA: { label: '15G: Stormglass + 2 Hearts', costGold: 15, giveItem: 'stormglass', heal: 2, toast: '+1 Stormglass & +2 Hearts!' },
        optB: { label: 'Free Rubberized Soles', shield: true, wardHits: 1, fullMana: true, toast: 'Rubberized Soles: Shield + 1-Hit Ward!' }
      }
    ],
    ch69: {
      nodes: [
        { kind: 'tesla_coil', useKey: true, repeatable: true, name: 'Tesla Grounding Coil', x: 1305, y: 385, color: '#40c4ff' },
        { kind: 'tesla_coil', useKey: true, repeatable: true, name: 'Tesla Grounding Coil', x: 1905, y: 610, color: '#40c4ff' },
        { kind: 'tesla_coil', useKey: true, repeatable: true, name: 'Tesla Grounding Coil', x: 2720, y: 610, color: '#40c4ff' }
      ],
      hazards: [
        { kind: 'cloud_bolt', x: 1420, yTop: 260, yBot: 610, offset: 0.4 },
        { kind: 'cloud_bolt', x: 1780, yTop: 380, yBot: 610, offset: 1.8 },
        { kind: 'cloud_bolt', x: 2380, yTop: 270, yBot: 475, offset: 2.6 }
      ],
      bossTwist: 'raijin_lanes'
    },
    tutorials: [
      { triggerX: 960, x: 1305, y: 360, tag: 'TESLA', color: '#40c4ff', title: 'Tesla Grounding Coils', sub: 'Tap [E] for 15s Static Overdrive: spells chain Arc Lightning + 25% speed!' },
      { triggerX: 1560, x: 1780, y: 440, tag: 'HAZARD', color: '#ffd740', title: 'Cloud-Strike Bolts', sub: 'Step off dashed yellow vertical lines before lightning strikes—same for Raijin!' },
      { triggerX: 1820, x: 1995, y: 580, tag: 'ANGLER', color: '#40c4ff', title: 'Storm-Fisher Kaelen', sub: 'Tap [E] for Stormglass + Heal or free Rubberized Soles (Shield + Ward).' }
    ]
  });

  reg('level28', {
    extraPlatforms: [
      { x: 1365, y: 335, w: 115, h: 20, style: 'maelstrom' },
      { x: 1965, y: 340, w: 120, h: 20, style: 'maelstrom' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Reef-Runner Maren', x: 1185, y: 390,
        color: '#b388ff', robe: '#1b1640', duration: 15, rewardGold: 45, rewardDiamonds: 2, rewardWard: 2,
        rings: [{ x: 1410, y: 305 }, { x: 1765, y: 230 }, { x: 2055, y: 315 }],
        startToast: 'Tag all 3 Gale Buoys in 15s!'
      }
    ],
    hazards: [
      { kind: 'vortex', x: 960, y: 420 },
      { kind: 'urchin', x: 1445, y: 475, offset: 0.5 },
      { kind: 'urchin', x: 2145, y: 410, offset: 1.8 }
    ],
    ch69: {
      nodes: [
        { kind: 'wind_vane', useKey: true, repeatable: true, name: 'Wind-Vane Beacon', x: 420, y: 610, color: '#b388ff' },
        { kind: 'wind_vane', useKey: true, repeatable: true, name: 'Wind-Vane Beacon', x: 1295, y: 390, color: '#b388ff' },
        { kind: 'wind_vane', useKey: true, repeatable: true, name: 'Wind-Vane Beacon', x: 1930, y: 580, color: '#b388ff' }
      ],
      bossTwist: 'charybdis_suction'
    },
    tutorials: [
      { triggerX: 240, x: 420, y: 580, tag: 'GALE', color: '#b388ff', title: 'Wind-Vane Beacons', sub: 'Shoot or tap [E] for 14s Tailwind Surge: +24% speed & bonus piercing Wind-Blades!' },
      { triggerX: 1000, x: 1185, y: 365, tag: 'RELAY', color: '#ffd54a', title: 'Maren 3-Buoy Gale Relay', sub: 'Tap [E] to race 3 buoys in 15s for +45G, +2D & 2-Hit Storm Ward!' },
      { triggerX: 2520, x: 2950, y: 550, tag: 'BOSS TWIST', color: '#b388ff', title: 'Charybdis Maelstrom Pull', sub: 'Pop floating storm mines for Mana, and run outward during Suction surges!' }
    ]
  });

  reg('level29', {
    extraPlatforms: [
      { x: 1360, y: 295, w: 115, h: 20, style: 'hurricane' },
      { x: 1965, y: 320, w: 120, h: 20, style: 'hurricane' },
      { x: 2740, y: 485, w: 125, h: 20, style: 'hurricane' },
      { x: 3110, y: 485, w: 125, h: 20, style: 'hurricane' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'arena', name: 'Sky-Captain Valen', x: 1690, y: 580,
        color: '#ffd740', robe: '#1d2747', duration: 18, rewardGold: 55, rewardDiamonds: 3, rewardWard: 2,
        startToast: 'MINI-ARENA: Defeat 4 Storm Drones in 18s!'
      }
    ],
    ch69: {
      nodes: [
        { kind: 'storm_eye', name: 'Eye-of-Storm Sanctuary', x: 1235, y: 345, color: '#ffd740' },
        { kind: 'storm_eye', name: 'Eye-of-Storm Sanctuary', x: 1890, y: 545, color: '#ffd740' },
        { kind: 'storm_eye', name: 'Eye-of-Storm Sanctuary', x: 2660, y: 575, color: '#ffd740' }
      ],
      hazards: [
        { kind: 'wind_blade', x1: 800, x2: 1450, y: 395, offset: 0.3 },
        { kind: 'wind_blade', x1: 1850, x2: 2450, y: 435, offset: 1.9 }
      ],
      arenaObjs: [
        { x: 2780, y: 425, color: '#ffd740' },
        { x: 3180, y: 425, color: '#ffd740' }
      ],
      bossTwist: 'zephyros_pylons'
    },
    tutorials: [
      { triggerX: 980, x: 1235, y: 345, tag: 'SANCTUARY', color: '#ffd740', title: 'Eye-of-Storm Sanctuaries', sub: 'Stand inside golden domes for 1.2s to trigger 12s Zero-Mana Sovereign Focus!' },
      { triggerX: 1500, x: 1690, y: 550, tag: 'ARENA', color: '#40c4ff', title: 'Sky-Captain Valen Trial', sub: 'Tap [E] for a 2-wave Storm-Drone arena awarding +55G, +3D & 2-Hit Cyclone Aegis!' },
      { triggerX: 2520, x: 2780, y: 425, tag: 'BOSS TWIST', color: '#ffd740', title: 'Break 2 Storm-Eye Pylons', sub: 'Use the arena perches to shoot both golden Pylons and stun Zephyros for 3.5s!' }
    ]
  });
})();
`;

function backupFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const bakPath = filePath + '.bak';
  if (!fs.existsSync(bakPath)) {
    fs.copyFileSync(filePath, bakPath);
    console.log('  [backup] Created ' + path.relative(ROOT, bakPath));
  }
}

function run() {
  console.log('=== Batch 2 Patch: Chapters 6-9 Level Overhaul (Levels 18-29) ===');
  console.log('Mode: ' + (DRY_RUN ? 'DRY RUN (no files modified)' : 'APPLY'));

  if (!fs.existsSync(INDEX_PATH)) {
    console.error('ERROR: index.html not found in ' + ROOT + '. Run from your game root directory.');
    process.exit(1);
  }
  if (!fs.existsSync(JS_DIR)) {
    console.error('ERROR: js/ directory not found in ' + ROOT);
    process.exit(1);
  }
  if (!fs.existsSync(path.join(JS_DIR, 'level_identity_core.js'))) {
    console.warn('WARN: js/level_identity_core.js not found yet. Be sure to run Batch 1 first!');
  }

  const absPath = path.join(ROOT, FILE_REL);
  const exists = fs.existsSync(absPath);
  if (DRY_RUN) {
    console.log('  [dry-run] Would ' + (exists ? 'overwrite' : 'create') + ' ' + FILE_REL + ' (' + FILE_CONTENT.length + ' bytes)');
  } else {
    if (exists) backupFile(absPath);
    fs.writeFileSync(absPath, FILE_CONTENT, 'utf8');
    console.log('  [write] ' + FILE_REL + ' (' + FILE_CONTENT.length + ' bytes)');
  }

  const html = fs.readFileSync(INDEX_PATH, 'utf8');
  if (html.includes(SCRIPT_TAG)) {
    console.log('  [skip] index.html already includes ' + SCRIPT_TAG);
  } else {
    const bodyCloseIdx = html.lastIndexOf('</body>');
    if (bodyCloseIdx === -1) {
      console.error('ERROR: Could not find </body> in index.html');
      process.exit(1);
    }
    const nextHtml = html.slice(0, bodyCloseIdx) + SCRIPT_TAG + '\n' + html.slice(bodyCloseIdx);
    if (DRY_RUN) {
      console.log('  [dry-run] Would insert before </body>: ' + SCRIPT_TAG);
    } else {
      backupFile(INDEX_PATH);
      fs.writeFileSync(INDEX_PATH, nextHtml, 'utf8');
      console.log('  [patch] Added ' + SCRIPT_TAG + ' to index.html');
    }
  }

  console.log('\nDone!' + (DRY_RUN ? ' Re-run without --dry-run to apply.' : ' Test Levels 18-29 and Pause -> Replay Level Tutorial.'));
}

run();