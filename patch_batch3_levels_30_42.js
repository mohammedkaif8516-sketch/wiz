#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const ROOT = process.cwd();
const INDEX_PATH = path.join(ROOT, 'index.html');
const JS_DIR = path.join(ROOT, 'js');

const FILE_REL = 'js/levels_overhaul_ch10_12.js';
const SCRIPT_TAG = '<script src="js/levels_overhaul_ch10_12.js"></script>';

const FILE_CONTENT = `'use strict';

// =========================================================================
// CHAPTERS 10-12 LEVEL OVERHAUL PACK (LEVELS 30-42)
// 13 Unique Level Identities: Buffs, Threats, Boss Twists, NPCs, Layouts
// & First-Time Skippable/Replayable Micro-Tutorials
// Strict Eco/Battery Safe: Viewport-culled, flat fills, zero DOM thrash
// =========================================================================

(function registerChapters10To12() {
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
  // CHAINED RUNTIME HOOKS FOR CHAPTERS 10-12 (Zero edits to game.js / core)
  // -----------------------------------------------------------------------
  const origLoaded = LI.onLevelLoaded;
  LI.onLevelLoaded = function (g) {
    origLoaded.call(this, g);
    const spec = this.spec;
    const st = this.state;
    if (!spec || !st || !spec.c1012) return;
    const cfg = spec.c1012;
    const clone = function (arr) {
      return Array.isArray(arr) ? arr.map(function (o) { return Object.assign({}, o); }) : [];
    };

    st._c1012 = {
      cfg: cfg,
      // Buff & perk flags
      haloTimer: 0,
      haloTick: 0,
      morningRevive: false,
      loomTimer: 0,
      loomCastCount: 0,
      duskGoldTimer: 0,
      lunarMode: null, // 'waxing' | 'full'
      twinTimer: 0,
      coronaTimer: 0,
      coronaHealTick: 0,
      chill: 0,
      chillImmune: false,
      thornFanTimer: 0,
      sporeGlideTimer: 0,
      climateMode: null, // 'sun' | 'rain'
      rainHealTick: 0,

      // Cloned entities
      nodes: clone(cfg.nodes),
      hazards: clone(cfg.hazards),
      arenaObjs: clone(cfg.arenaObjs),
      bolts: [],
      bossCd: 4.5,
      bossTimer: 0,
      bossPhase: 0,
      pillar: null
    };

    for (let i = 0; i < st._c1012.hazards.length; i++) {
      const h = st._c1012.hazards[i];
      h._t = h.offset || (i * 1.15);
      h._cd = 0;
      h._popped = false;
    }
    for (let i = 0; i < st._c1012.arenaObjs.length; i++) {
      st._c1012.arenaObjs[i]._lit = false;
      st._c1012.arenaObjs[i]._cd = 0;
    }
  };

  const origHasNear = LI.hasNearbyInteract;
  LI.hasNearbyInteract = function (g) {
    if (origHasNear.call(this, g)) return true;
    const c = this.state && this.state._c1012;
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
    const c = st && st._c1012;
    const p = g && g.player;
    if (c && p && g.mode === 'playing') {
      for (let i = 0; i < c.nodes.length; i++) {
        const n = c.nodes[i];
        if (!n.useKey || (n._used && !n.repeatable)) continue;
        if (Math.hypot(p.x - n.x, p.y - n.y) > 70) continue;

        if (n.kind === 'dawn_font') {
          c.haloTimer = 16;
          c.haloTick = 1.2;
          p.hp = Math.min(p.maxHp, p.hp + 1);
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          LI.grantBuff(g, { label: 'FIRST-LIGHT HALO', color: '#ff9eb5', duration: 16, toast: 'FIRST-LIGHT HALO! +1 Heart & Cleansing Pulse' });
          burst(g, n.x, n.y - 24, '#ff9eb5', 5);
          return true;
        }
        if (n.kind === 'loom_anchor') {
          activateLoom(g, c, n);
          return true;
        }
        if (n.kind === 'dusk_lantern') {
          c.duskGoldTimer = 16;
          LI.grantBuff(g, { label: 'TWILIGHT PIERCER (+15G/KILL)', color: '#b388ff', duration: 16, spellDmgBonus: 3, pierceBolts: true, toast: 'TWILIGHT PIERCER! +3 Dmg, Pierce & +15G Kills' });
          burst(g, n.x, n.y - 24, '#b388ff', 5);
          return true;
        }
        if (n.kind === 'lunar_altar') {
          toggleLunar(g, c, n);
          return true;
        }
        if (n.kind === 'corona_brazier') {
          igniteCorona(g, c, n);
          return true;
        }
        if (n.kind === 'nectar_shrine') {
          c.thornFanTimer = 16;
          p.hp = Math.min(p.maxHp, p.hp + 1);
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          LI.grantBuff(g, { label: 'EMERALD SAP-SURGE', color: '#4dff88', duration: 16, jumpMult: 1.18, toast: 'EMERALD SAP-SURGE! +1 Heart & 3-Way Thorn Fan' });
          burst(g, n.x, n.y - 24, '#4dff88', 5);
          return true;
        }
        if (n.kind === 'climate_dial') {
          toggleClimate(g, c, n);
          return true;
        }
      }
    }
    return origTryInteract.call(this, g);
  };

  const origApplyChoice = LI.applyChoiceOutcome;
  LI.applyChoiceOutcome = function (g, it, opt) {
    origApplyChoice.call(this, g, it, opt);
    const st = this.state;
    const c = st && st._c1012;
    if (!opt) return;
    if (opt.wardHits && st) st.wardHits = Math.max(st.wardHits, opt.wardHits);
    if (opt.duskCloak && g && g.player) g.player.invuln = Math.max(g.player.invuln, 10);
    if (opt.fullHp && g && g.player) {
      g.player.hp = g.player.maxHp;
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
    }
    if (c && opt.morningRevive) c.morningRevive = true;
  };

  const origCompleteTrial = LI.completeTrial;
  LI.completeTrial = function (g) {
    const c = this.state && this.state._c1012;
    if (c && this.levelId === 'level37') {
      c.chillImmune = true;
      c.chill = 0;
    }
    return origCompleteTrial.call(this, g);
  };

  function activateLoom(g, c, n) {
    c.loomTimer = 15;
    LI.grantBuff(g, { label: 'WOVEN VOLLEY', color: '#ffe57f', duration: 15, speedMult: 1.25, toast: 'WOVEN VOLLEY! Homing Thread Spears + Speed' });
    burst(g, n.x, n.y - 24, '#ffe57f', 5);
  }

  function toggleLunar(g, c, n) {
    c.lunarMode = c.lunarMode === 'waxing' ? 'full' : 'waxing';
    if (c.lunarMode === 'waxing') {
      LI.grantBuff(g, { label: 'WAXING MOON (SPEED + AIR)', color: '#ff6e9c', duration: 18, speedMult: 1.3, toast: 'WAXING MOON: +30% Speed & Air-Jump Refresh!' });
    } else {
      if (g.player) g.player.shieldActive = true;
      LI.grantBuff(g, { label: 'FULL MOON (SHIELD + ARC)', color: '#d1a3ff', duration: 18, toast: 'FULL MOON: Frost Shield & Lunar Arc Waves!' });
    }
    burst(g, n.x, n.y - 24, c.lunarMode === 'waxing' ? '#ff6e9c' : '#d1a3ff', 5);
  }

  function igniteCorona(g, c, n) {
    c.coronaTimer = 16;
    c.coronaHealTick = 7.5;
    c.chill = 0;
    LI.grantBuff(g, { label: 'CORONA RADIANCE', color: '#ffd54f', duration: 16, spellDmgBonus: 3, twinBolts: true, toast: 'CORONA RADIANCE! +3 Dmg, Twin Bolts & Warmth' });
    burst(g, n.x, n.y - 24, '#ffd54f', 5);
  }

  function toggleClimate(g, c, n) {
    c.climateMode = c.climateMode === 'sun' ? 'rain' : 'sun';
    if (c.climateMode === 'sun') {
      LI.grantBuff(g, { label: 'SUNLAMP (+3 DMG + PIERCE)', color: '#ffb74d', duration: 18, spellDmgBonus: 3, pierceBolts: true, toast: 'SUNLAMP: +3 Dmg & Piercing Beams!' });
    } else {
      c.rainHealTick = 6.5;
      LI.grantBuff(g, { label: 'MISTING RAIN (SLOW + HEAL)', color: '#4dff88', duration: 18, toast: 'MISTING RAIN: Bolts Slowed 70% & Heart Regen!' });
    }
    burst(g, n.x, n.y - 24, c.climateMode === 'sun' ? '#ffb74d' : '#4dff88', 5);
  }

  // Hook castActiveSpell for Loom Spear (L31), Full Moon Wave (L34), Shadow Twin (L36), Thorn Fan (L38)
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.castActiveSpell === 'function') {
    const origCast = Game.prototype.castActiveSpell;
    Game.prototype.castActiveSpell = function () {
      const st = LI.state;
      const c = st && st._c1012;
      const preLen = this.spells ? this.spells.length : 0;
      const res = origCast.apply(this, arguments);
      if (!c || !this.player || !this.spells || this.spells.length <= preLen) return res;
      const base = this.spells[preLen];
      if (!base) return res;

      if (c.loomTimer > 0) {
        c.loomCastCount++;
        if (c.loomCastCount % 2 === 0) {
          this.spells.push(Object.assign({}, base, {
            vx: base.vx * 1.25, y: base.y - 12, dmg: base.dmg + 3, color: '#ffe57f', pierce: true
          }));
        }
      }
      if (c.lunarMode === 'full') {
        this.spells.push(Object.assign({}, base, {
          vx: base.vx * 1.12, y: base.y - 16, dmg: base.dmg + 2, color: '#d1a3ff', pierce: true
        }));
      }
      if (c.twinTimer > 0) {
        this.spells.push(Object.assign({}, base, {
          x: base.x - this.player.facing * 42, y: base.y - 10, color: '#b388ff', pierce: true
        }));
      }
      if (c.thornFanTimer > 0) {
        this.spells.push(Object.assign({}, base, { vy: -78, color: '#4dff88' }));
        this.spells.push(Object.assign({}, base, { vy: 78, color: '#ff66cc' }));
      }
      return res;
    };
  }

  // Hook hurtPlayer for L30 Morning Revive (1-time lethal-hit rescue)
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.hurtPlayer === 'function') {
    const origHurt = Game.prototype.hurtPlayer;
    Game.prototype.hurtPlayer = function () {
      const st = LI.state;
      const c = st && st._c1012;
      if (c && c.morningRevive && this.player && this.player.invuln <= 0 && !this.player.shieldActive && !(st.wardHits > 0) && this.player.hp <= 1) {
        c.morningRevive = false;
        this.player.hp = Math.min(this.player.maxHp, 3);
        this.player.invuln = 1.6;
        if (this.audio && this.audio.playQuestComplete) this.audio.playQuestComplete();
        if (this.addFloatingText) this.addFloatingText(this.player.x, this.player.y - 56, 'MORNING REVIVE! +3 Hearts', '#ff9eb5');
        if (this.ui && this.ui.syncHUD) this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon && this.getActiveDragon());
        return;
      }
      return origHurt.apply(this, arguments);
    };
  }

  // -----------------------------------------------------------------------
  // UPDATE HOOK FOR CHAPTERS 10-12
  // -----------------------------------------------------------------------
  const origUpdate = LI.update;
  LI.update = function (g, dt) {
    origUpdate.call(this, g, dt);
    const st = this.state;
    const c = st && st._c1012;
    if (!c || !g || g.mode !== 'playing' || !g.player) return;

    const p = g.player;
    const t = g.time || 0;
    const projs = getPlayerProjectiles(g);

    // 1. Decay timers & passive effects
    if (c.haloTimer > 0) {
      c.haloTimer = Math.max(0, c.haloTimer - dt);
      c.haloTick -= dt;
      if (c.haloTick <= 0) {
        c.haloTick = 3.2;
        burst(g, p.x, p.y - 24, '#ff9eb5', 5);
        for (let i = (g.enemyProjectiles || []).length - 1; i >= 0; i--) {
          const ep = g.enemyProjectiles[i];
          if (Math.hypot(ep.x - p.x, ep.y - (p.y - 24)) < 105) g.enemyProjectiles.splice(i, 1);
        }
        for (let i = 0; i < (g.enemies || []).length; i++) {
          const en = g.enemies[i];
          if (!en.dead && Math.hypot(en.x - p.x, en.y - (p.y - 24)) < 125) {
            en.hp -= 8;
            en.hitFlash = 0.16;
            if (en.hp <= 0) en.dead = true;
          }
        }
      }
    }

    if (c.loomTimer > 0) c.loomTimer = Math.max(0, c.loomTimer - dt);
    if (c.duskGoldTimer > 0) {
      c.duskGoldTimer = Math.max(0, c.duskGoldTimer - dt);
      for (let i = 0; i < (g.enemies || []).length; i++) {
        const en = g.enemies[i];
        if (en.dead && !en._duskPaid) {
          en._duskPaid = true;
          g.gold = (g.gold || 0) + 15;
          if (g.addFloatingText) g.addFloatingText(en.x, en.y - 42, '+15G Dusk Bonus', '#ffd54f');
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        }
      }
    }

    if (c.lunarMode === 'waxing' && !p.onGround && p.vy > 180 && p.jumpsLeft < 1) {
      p.jumpsLeft = 1;
    }
    if (c.twinTimer > 0) c.twinTimer = Math.max(0, c.twinTimer - dt);
    if (c.thornFanTimer > 0) c.thornFanTimer = Math.max(0, c.thornFanTimer - dt);
    if (c.sporeGlideTimer > 0) {
      c.sporeGlideTimer = Math.max(0, c.sporeGlideTimer - dt);
      st.lowGTimer = Math.max(st.lowGTimer, 0.2);
      st.fogImmune = true;
    }

    if (c.coronaTimer > 0) {
      c.coronaTimer = Math.max(0, c.coronaTimer - dt);
      c.coronaHealTick -= dt;
      if (c.coronaHealTick <= 0 && p.hp < p.maxHp) {
        c.coronaHealTick = 7.5;
        p.hp = Math.min(p.maxHp, p.hp + 1);
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 48, '+1 HEART (CORONA)', '#ffd54f');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
    }

    if (c.climateMode === 'rain') {
      c.rainHealTick -= dt;
      if (c.rainHealTick <= 0 && p.hp < p.maxHp) {
        c.rainHealTick = 7.0;
        p.hp = Math.min(p.maxHp, p.hp + 1);
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 48, '+1 HEART (RAIN)', '#4dff88');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
      for (let i = 0; i < (g.enemyProjectiles || []).length; i++) {
        const ep = g.enemyProjectiles[i];
        if (!ep._rainSlow) { ep.vx *= 0.35; ep.vy *= 0.35; ep._rainSlow = true; }
      }
    }

    // L37 Eclipse Shadow Chill Gauge
    if (c.cfg.shadowChill && !c.chillImmune && p.x > 600) {
      if (c.coronaTimer > 0) {
        c.chill = Math.max(0, c.chill - 38 * dt);
      } else {
        c.chill = Math.min(100, c.chill + 6.2 * dt);
        if (c.chill >= 100) {
          c.chill = 35;
          g.hurtPlayer(-1);
          if (g.addFloatingText) g.addFloatingText(p.x, p.y - 54, 'SHADOW CHILL! Ignite a Corona Beacon!', '#d1a3ff');
        }
      }
    }

    // 2. Interactive / Spell / Pass-Through Nodes
    for (let i = 0; i < c.nodes.length; i++) {
      const n = c.nodes[i];
      if (n._cd > 0) n._cd -= dt;

      if (n.kind === 'crown_brazier' || n.kind === 'heartwell') {
        if (n._cd > 0) continue;
        if (Math.hypot(p.x - n.x, (p.y - 22) - n.y) < 58) {
          n._charge = (n._charge || 0) + dt;
          if (n._charge >= 1.2) {
            n._charge = 0;
            n._cd = 11.0;
            const isCrown = n.kind === 'crown_brazier';
            if (!isCrown) {
              p.hp = Math.min(p.maxHp, p.hp + 1);
              if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
            }
            LI.grantBuff(g, {
              label: isCrown ? 'GENESIS RESONANCE' : 'WORLD-ROOT SURGE',
              color: isCrown ? '#a7ffeb' : '#4dff88',
              duration: 14, zeroMana: true, spellDmgBonus: 3, twinBolts: isCrown, halfStrikeCd: true,
              toast: isCrown ? 'GENESIS RESONANCE! 0 Mana, Twin & +3 Dmg' : 'WORLD-ROOT SURGE! 0 Mana, +3 Dmg & +1 Heart'
            });
            burst(g, n.x, n.y - 20, isCrown ? '#a7ffeb' : '#4dff88', 5);
          }
        } else if (n._charge > 0) {
          n._charge = Math.max(0, n._charge - dt);
        }
      } else if (n.kind === 'penumbra_gate' && n._cd <= 0) {
        if (Math.abs(p.x - n.x) < 30 && Math.abs((p.y - 24) - n.y) < 54) {
          n._cd = 4.0;
          c.twinTimer = 16;
          LI.grantBuff(g, { label: 'SHADOW TWIN ECHO', color: '#e07bff', duration: 16, speedMult: 1.2, toast: 'SHADOW TWIN! Echoes Piercing Bolts (16s)' });
          burst(g, n.x, n.y, '#e07bff', 5);
        }
      } else if (n.kind === 'pollen_blossom' && n._cd <= 0) {
        if (Math.hypot(p.x - n.x, (p.y - 22) - n.y) < 42) {
          n._cd = 4.0;
          c.sporeGlideTimer = 15;
          LI.grantBuff(g, { label: 'SPORE-GLIDE', color: '#4dff88', duration: 15, toast: 'SPORE-GLIDE! Floaty Air & Mist Immunity' });
          burst(g, n.x, n.y, '#4dff88', 5);
        }
      } else if ((n.kind === 'loom_anchor' || n.kind === 'lunar_altar' || n.kind === 'corona_brazier' || n.kind === 'climate_dial') && n._cd <= 0) {
        for (let j = 0; j < projs.length; j++) {
          const pr = projs[j];
          if (pr._c1012Hit) continue;
          if (Math.hypot(pr.x - n.x, pr.y - (n.y - 24)) < 30) {
            pr._c1012Hit = true;
            n._cd = 1.5;
            if (n.kind === 'loom_anchor') activateLoom(g, c, n);
            else if (n.kind === 'lunar_altar') toggleLunar(g, c, n);
            else if (n.kind === 'corona_brazier') igniteCorona(g, c, n);
            else toggleClimate(g, c, n);
            break;
          }
        }
      }
    }

    // 3. Hazards (L30-L42)
    for (let i = 0; i < c.hazards.length; i++) {
      const hz = c.hazards[i];
      hz._t += dt;

      if (hz.kind === 'glare_col') {
        const cyc = hz._t % 4.6;
        hz._state = cyc < 2.6 ? 'idle' : cyc < 3.6 ? 'warn' : 'beam';
        if (hz._state === 'beam' && Math.abs(p.x - hz.x) < 24 && p.y > hz.yTop && p.y <= hz.yBot + 8) {
          g.hurtPlayer(p.x < hz.x ? -1 : 1);
        }
      } else if (hz.kind === 'shears') {
        const cyc = hz._t % 3.8;
        hz._state = cyc < 1.9 ? 'open' : cyc < 2.7 ? 'warn' : 'snip';
        if (hz._state === 'snip' && Math.abs(p.x - hz.x) < 22 && Math.abs((p.y - 24) - hz.y) < 38) {
          g.hurtPlayer(p.x < hz.x ? -1 : 1);
        }
      } else if (hz.kind === 'pulse_ring') {
        const cyc = hz._t % 4.6;
        hz._r = cyc < 1.8 ? 0 : (cyc - 1.8) * 95;
        if (hz._r > 18 && hz._r < 210) {
          if (Math.abs(Math.abs(p.x - hz.x) - hz._r) < 16 && Math.abs(p.y - hz.y) < 18) {
            g.hurtPlayer(p.x < hz.x ? -1 : 1);
          }
        }
      } else if (hz.kind === 'moon_meteor') {
        const cyc = hz._t % 4.4;
        hz._state = cyc < 2.3 ? 'idle' : cyc < 3.2 ? 'warn' : 'fall';
        if (hz._state === 'fall') {
          const prog = (cyc - 3.2) / 1.2;
          hz._cx = hz.x + (1 - prog) * 120;
          hz._cy = hz.y - (1 - prog) * 240;
          if (Math.hypot(p.x - hz._cx, (p.y - 20) - hz._cy) < 24) {
            g.hurtPlayer(-1);
          }
        }
      } else if (hz.kind === 'briar_snap') {
        const cyc = hz._t % 3.4;
        hz._state = cyc < 1.8 ? 'idle' : cyc < 2.6 ? 'warn' : 'snap';
        if (hz._state === 'snap' && Math.abs(p.x - hz.x) < 24 && Math.abs(p.y - hz.y) < 26) {
          g.hurtPlayer(p.x < hz.x ? -1 : 1);
        }
      } else if (hz.kind === 'pollen_mine') {
        if (hz._popped) {
          hz._cd -= dt;
          if (hz._cd <= 0) hz._popped = false;
        } else {
          hz._cy = hz.y + Math.sin(t * 2.6 + i) * 18;
          if (Math.hypot(p.x - hz.x, (p.y - 22) - hz._cy) < 26) {
            g.hurtPlayer(p.x < hz.x ? -1 : 1);
          }
          for (let j = 0; j < projs.length; j++) {
            const pr = projs[j];
            if (pr._hitPm) continue;
            if (Math.hypot(pr.x - hz.x, pr.y - hz._cy) < 26) {
              pr._hitPm = true;
              hz._popped = true;
              hz._cd = 8.0;
              p.mana = Math.min(p.maxMana, p.mana + 25);
              g.gold = (g.gold || 0) + 10;
              if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
              if (g.addFloatingText) g.addFloatingText(hz.x, hz._cy - 22, '+25 Mana +10G', '#4dff88');
              burst(g, hz.x, hz._cy, '#4dff88', 4);
              break;
            }
          }
        }
      }
    }

    // 4. Custom bolts
    for (let i = c.bolts.length - 1; i >= 0; i--) {
      const b = c.bolts[i];
      b.age = (b.age || 0) + dt;
      if (b.boomerang && !b._rev && b.age >= 1.2) {
        b._rev = true;
        b.vx = -b.vx;
      }
      const spdScale = (c.climateMode === 'rain') ? 0.35 : 1;
      b.x += b.vx * dt * spdScale;
      b.y += b.vy * dt * spdScale;
      b.life -= dt;
      if (b.bounce && (b.x < b.minX || b.x > b.maxX)) b.vx = -b.vx;
      if (Math.hypot(p.x - b.x, (p.y - 20) - b.y) < 20) {
        g.hurtPlayer(p.x < b.x ? -1 : 1);
        c.bolts.splice(i, 1);
      } else if (b.life <= 0) {
        c.bolts.splice(i, 1);
      }
    }

    // 5. Boss Arena Twists
    const boss = getActiveBoss(g);
    if (boss && Math.abs(p.x - boss.x) < 760) {
      updateCh1012BossTwist(g, boss, p, st, c, projs, dt);
    }
  };

  function updateCh1012BossTwist(g, boss, p, st, c, projs, dt) {
    const twist = c.cfg.bossTwist;
    if (!twist) return;
    c.bossCd -= dt;

    if (twist === 'daybreak_waves' && c.bossCd <= 0) {
      c.bossCd = 4.6;
      c.bossPhase = c.bossPhase === 0 ? 1 : 0;
      const wy = c.bossPhase === 0 ? 586 : 532;
      c.bolts.push({ x: boss.x, y: wy, vx: (p.x < boss.x ? -1 : 1) * 265, vy: 0, life: 2.6, color: '#ff9eb5' });
    } else if (twist === 'multi_nodes') {
      let lit = 0;
      for (let i = 0; i < c.arenaObjs.length; i++) {
        const ao = c.arenaObjs[i];
        if (ao._cd > 0) ao._cd -= dt;
        if (!ao._lit && ao._cd <= 0) {
          for (let j = 0; j < projs.length; j++) {
            const pr = projs[j];
            if (pr._hitAo1012) continue;
            if (Math.hypot(pr.x - ao.x, pr.y - ao.y) < 30) {
              pr._hitAo1012 = true;
              ao._lit = true;
              burst(g, ao.x, ao.y, ao.color || '#ffe57f', 5);
              break;
            }
          }
        }
        if (ao._lit) lit++;
      }
      if (c.arenaObjs.length && lit === c.arenaObjs.length) {
        for (let i = 0; i < c.arenaObjs.length; i++) {
          c.arenaObjs[i]._lit = false;
          c.arenaObjs[i]._cd = 10.5;
        }
        boss.stunTimer = Math.max(boss.stunTimer || 0, 3.8);
        if (c.cfg.fullManaOnBreak) p.mana = p.maxMana;
        hurtBossSafe(g, boss, boss.maxHp * 0.14, c.cfg.breakMsg || 'SEAL SHATTERED!', c.cfg.breakColor || '#ffd54f');
      }
    } else if (twist === 'dusk_waves' && c.bossCd <= 0) {
      c.bossCd = 4.8;
      c.bolts.push({ x: boss.x, y: 590, vx: (p.x < boss.x ? -1 : 1) * 260, vy: 0, life: 2.6, color: '#b388ff' });
    } else if (twist === 'lunar_drop' && c.bossCd <= 0) {
      c.bossCd = 6.5;
      st.lowGTimer = Math.max(st.lowGTimer, 2.8);
      c.bolts.push({ x: boss.x, y: 590, vx: -225, vy: 0, life: 2.4, color: '#ff6e9c' });
      c.bolts.push({ x: boss.x, y: 590, vx: 225, vy: 0, life: 2.4, color: '#ff6e9c' });
    } else if (twist === 'umbral_blades' && c.bossCd <= 0) {
      c.bossCd = 5.0;
      const dir = p.x < boss.x ? -1 : 1;
      c.bolts.push({ x: boss.x, y: boss.y - 12, vx: dir * 280, vy: 0, life: 2.6, boomerang: true, color: '#ffd54f' });
    } else if (twist === 'root_pillars') {
      if (c.pillar) {
        c.pillar.t -= dt;
        if (c.pillar.t <= 0) {
          if (Math.abs(p.x - c.pillar.x) < 28 && p.y > 530) g.hurtPlayer(p.x < c.pillar.x ? -1 : 1);
          burst(g, c.pillar.x, 595, '#4dff88', 5);
          c.pillar = null;
        }
      } else if (c.bossCd <= 0) {
        c.bossCd = 4.4;
        c.pillar = { x: p.x, t: 1.0 };
      }
    } else if (twist === 'thorn_orbs' && c.bossCd <= 0) {
      c.bossCd = 4.6;
      c.bolts.push({ x: boss.x, y: 590, vx: (p.x < boss.x ? -1 : 1) * 245, vy: 0, life: 4.2, bounce: true, minX: boss.minX, maxX: boss.maxX, color: '#ff66cc' });
    } else if (twist === 'kudzu_halves') {
      if (c.bossTimer > 0) {
        c.bossTimer -= dt;
        const mid = (boss.minX + boss.maxX) * 0.5;
        const hitL = c.bossPhase === 0 && p.x < mid;
        const hitR = c.bossPhase === 1 && p.x >= mid;
        if (c.bossTimer < 1.8 && (hitL || hitR) && p.y > 578) {
          g.hurtPlayer(c.bossPhase === 0 ? 1 : -1);
        }
      } else if (c.bossCd <= 0) {
        c.bossCd = 7.0;
        c.bossPhase = c.bossPhase === 0 ? 1 : 0;
        c.bossTimer = 3.0;
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 58, c.bossPhase === 0 ? 'BRAMBLE SURGE LEFT! Move Right!' : 'BRAMBLE SURGE RIGHT! Move Left!', '#4dff88');
      }
    }
  }

  // -----------------------------------------------------------------------
  // WORLD-SPACE & OVERLAY DRAWING (Eco-Safe Flat Fills, Strict Culling)
  // -----------------------------------------------------------------------
  const origDrawWorld = LI.drawWorld;
  LI.drawWorld = function (g, ctx, t) {
    origDrawWorld.call(this, g, ctx, t);
    const c = this.state && this.state._c1012;
    if (!c || !g || !g.level) return;

    const camX = g.camera ? g.camera.x : 0;
    const viewL = camX - 160;
    const viewR = camX + (g.viewW || 1280) + 160;
    const p = g.player;
    const key = typeof g.promptKey === 'function' ? g.promptKey() : '[E]';

    ctx.save();

    // 1. Bespoke Nodes
    for (let i = 0; i < c.nodes.length; i++) {
      const n = c.nodes[i];
      if (n.x < viewL || n.x > viewR) continue;
      ctx.save();
      ctx.translate(n.x, n.y);
      const col = n.color || '#ffd54f';

      if (n.kind === 'penumbra_gate') {
        ctx.strokeStyle = '#e07bff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 42, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (n.kind === 'pollen_blossom') {
        ctx.fillStyle = 'rgba(77, 255, 136, 0.16)';
        ctx.strokeStyle = '#4dff88';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 30 + Math.sin(t * 4) * 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (n.kind === 'crown_brazier' || n.kind === 'heartwell') {
        ctx.fillStyle = 'rgba(167, 255, 235, 0.12)';
        ctx.strokeStyle = n._cd > 0 ? '#667' : col;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (n._charge > 0) {
          ctx.fillStyle = col;
          ctx.fillRect(-20, -52, 40 * Math.min(1, n._charge / 1.2), 5);
        }
      } else {
        ctx.fillStyle = '#1b1536';
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-14, -30, 28, 30, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(0, -38 + Math.sin(t * 4.5) * 3, 7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      if (n.useKey && p && Math.hypot(p.x - n.x, p.y - n.y) < 70 && typeof g.queueLabel === 'function') {
        ctx.fillStyle = '#fff6cc';
        ctx.font = '800 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        g.queueLabel(ctx, key + ' ' + n.name, n.x, n.y - 56);
      }
    }

    // 2. Hazards
    for (let i = 0; i < c.hazards.length; i++) {
      const hz = c.hazards[i];
      const hx = hz._cx || hz.x || 0;
      if (hx < viewL - 120 || hx > viewR + 120) continue;

      if (hz.kind === 'glare_col') {
        if (hz._state === 'warn') {
          ctx.strokeStyle = '#ffe57f';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.moveTo(hz.x, hz.yTop); ctx.lineTo(hz.x, hz.yBot); ctx.stroke();
          ctx.setLineDash([]);
        } else if (hz._state === 'beam') {
          ctx.strokeStyle = '#ff9eb5';
          ctx.lineWidth = 9;
          ctx.beginPath(); ctx.moveTo(hz.x, hz.yTop); ctx.lineTo(hz.x, hz.yBot); ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(hz.x, hz.yTop); ctx.lineTo(hz.x, hz.yBot); ctx.stroke();
        }
      } else if (hz.kind === 'shears') {
        ctx.strokeStyle = hz._state === 'snip' ? '#ff5277' : (hz._state === 'warn' ? '#ffe57f' : '#9c8ac9');
        ctx.lineWidth = hz._state === 'snip' ? 5 : 2;
        const gap = hz._state === 'snip' ? 0 : 18;
        ctx.beginPath();
        ctx.moveTo(hz.x - 16, hz.y - 26 - gap); ctx.lineTo(hz.x + 16, hz.y - gap);
        ctx.moveTo(hz.x - 16, hz.y + 26 + gap); ctx.lineTo(hz.x + 16, hz.y + gap);
        ctx.stroke();
      } else if (hz.kind === 'pulse_ring' && hz._r > 0 && hz._r < 210) {
        ctx.strokeStyle = hz.color || '#a7ffeb';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(hz.x, hz.y - 4, hz._r, 10, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (hz.kind === 'moon_meteor') {
        if (hz._state === 'warn') {
          ctx.strokeStyle = '#ff6e9c';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(hz.x, hz.y - 4, 24, 7, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (hz._state === 'fall') {
          ctx.fillStyle = '#d1a3ff';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(hz._cx || hz.x, hz._cy || hz.y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      } else if (hz.kind === 'briar_snap') {
        ctx.fillStyle = hz._state === 'snap' ? '#ff66cc' : (hz._state === 'warn' ? '#ffb74d' : '#1b3b24');
        const h = hz._state === 'snap' ? 28 : 9;
        ctx.beginPath();
        ctx.moveTo(hz.x - 18, hz.y); ctx.lineTo(hz.x - 8, hz.y - h); ctx.lineTo(hz.x, hz.y - 4);
        ctx.lineTo(hz.x + 8, hz.y - h); ctx.lineTo(hz.x + 18, hz.y);
        ctx.closePath();
        ctx.fill();
      } else if (hz.kind === 'pollen_mine' && !hz._popped) {
        const my = hz._cy || hz.y;
        ctx.fillStyle = '#291030';
        ctx.strokeStyle = '#ff66cc';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(hz.x, my, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    // 3. Active Buff Visuals (Halo / Shadow Twin)
    if (p && c.haloTimer > 0) {
      ctx.strokeStyle = 'rgba(255, 158, 181, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y - 24, 34 + Math.sin(t * 5) * 4, 0, Math.PI * 2); ctx.stroke();
    }
    if (p && c.twinTimer > 0) {
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#e07bff';
      ctx.beginPath(); ctx.arc(p.x - p.facing * 42, p.y - 26, 13, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 4. Boss Arena Objects & Telegraphs
    for (let i = 0; i < c.arenaObjs.length; i++) {
      const ao = c.arenaObjs[i];
      if (ao.x < viewL || ao.x > viewR) continue;
      ctx.fillStyle = ao._lit ? '#ffd54f' : '#21153b';
      ctx.strokeStyle = ao.color || '#a7ffeb';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ao.x, ao.y, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (c.pillar) {
      ctx.strokeStyle = '#4dff88';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(c.pillar.x, 606, 26, 7, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const boss = getActiveBoss(g);
    if (boss && c.cfg.bossTwist === 'kudzu_halves' && c.bossTimer > 0) {
      const mid = (boss.minX + boss.maxX) * 0.5;
      const sx = c.bossPhase === 0 ? boss.minX : mid;
      const sw = (boss.maxX - boss.minX) * 0.5;
      ctx.fillStyle = c.bossTimer < 1.8 ? 'rgba(77, 255, 136, 0.44)' : 'rgba(255, 213, 74, 0.22)';
      ctx.fillRect(sx, 582, sw, 28);
    }

    // 5. Custom Bolts
    for (let i = 0; i < c.bolts.length; i++) {
      const b = c.bolts[i];
      if (b.x < viewL || b.x > viewR) continue;
      ctx.fillStyle = b.color || '#ffd54f';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  };

  const origDrawOverlay = LI.drawOverlay;
  LI.drawOverlay = function (g, ctx, w, h, t) {
    origDrawOverlay.call(this, g, ctx, w, h, t);
    const c = this.state && this.state._c1012;
    if (!c || !g || g.mode !== 'playing') return;
    if (c.cfg.shadowChill && !c.chillImmune && c.chill > 5) {
      ctx.save();
      const bx = 12;
      const by = 112;
      ctx.fillStyle = 'rgba(14, 8, 28, 0.88)';
      ctx.strokeStyle = c.chill > 75 ? '#ff5277' : '#d1a3ff';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(bx, by, 142, 18, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.chill > 75 ? '#ff5277' : '#b388ff';
      ctx.fillRect(bx + 4, by + 4, 134 * (c.chill / 100), 10);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SHADOW CHILL ' + Math.round(c.chill) + '%', bx + 71, by + 12.5);
      ctx.restore();
    }
  };

  // =======================================================================
  // CHAPTER 10: LEVELS 30-32
  // =======================================================================
  reg('level30', {
    extraPlatforms: [
      { x: 1470, y: 455, w: 105, h: 20, style: 'cradle' },
      { x: 2040, y: 370, w: 120, h: 20, style: 'cradle' }
    ],
    extraCollectibles: [
      { kind: 'gold', x: 1520, y: 420 },
      { kind: 'gold', x: 2100, y: 335 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Dawn-Keeper Aelira', x: 2050, y: 610,
        color: '#ff9eb5', robe: '#3b1530',
        desc: 'Cradle guardian! Trade 20G for Dawn Petal + 2 Hearts, or accept a free Morning Revive (1 lethal-hit save).',
        optA: { label: '20G: Petal + 2 Hearts', costGold: 20, giveItem: 'dawnPetal', heal: 2, toast: '+1 Dawn Petal & +2 Hearts!' },
        optB: { label: 'Free Morning Revive', morningRevive: true, fullMana: true, toast: 'Morning Revive Armed! 1 Lethal-Hit Save + Mana' }
      }
    ],
    c1012: {
      nodes: [
        { kind: 'dawn_font', useKey: true, repeatable: true, name: 'Dawn Dew Font', x: 1315, y: 380, color: '#ff9eb5' },
        { kind: 'dawn_font', useKey: true, repeatable: true, name: 'Dawn Dew Font', x: 1960, y: 610, color: '#ff9eb5' }
      ],
      hazards: [
        { kind: 'glare_col', x: 1710, yTop: 370, yBot: 610, offset: 0.4 },
        { kind: 'glare_col', x: 2400, yTop: 265, yBot: 475, offset: 1.9 }
      ],
      bossTwist: 'daybreak_waves'
    },
    tutorials: [
      { triggerX: 960, x: 1315, y: 355, tag: 'HALO', color: '#ff9eb5', title: 'Dawn Dew Fonts', sub: 'Tap [E] for +1 Heart & 16s First-Light Halo: pulsing light clears enemy shots!' },
      { triggerX: 1500, x: 1710, y: 460, tag: 'HAZARD', color: '#ffe57f', title: 'Solar Glare Columns', sub: 'Step past dashed gold shafts before they blaze—and hop Eos Daybreak Waves!' },
      { triggerX: 1840, x: 2050, y: 580, tag: 'NPC', color: '#ff9eb5', title: 'Dawn-Keeper Aelira', sub: 'Tap [E] for Dawn Petal + Heal, or a free 1-time Morning Revive!' }
    ]
  });

  reg('level31', {
    extraPlatforms: [
      { x: 1390, y: 330, w: 115, h: 20, style: 'tapestry' },
      { x: 1980, y: 345, w: 120, h: 20, style: 'tapestry' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Weaver-Monk Orpheus', x: 1730, y: 580,
        color: '#ffe57f', robe: '#261a4f', duration: 15, rewardGold: 55, rewardDiamonds: 2, rewardWard: 2,
        rings: [{ x: 1790, y: 230 }, { x: 2020, y: 305 }, { x: 2360, y: 415 }],
        startToast: 'Weave through all 3 Golden Spools in 15s!'
      }
    ],
    c1012: {
      nodes: [
        { kind: 'loom_anchor', useKey: true, repeatable: true, name: 'Loom-Thread Anchor', x: 420, y: 610, color: '#ffe57f' },
        { kind: 'loom_anchor', useKey: true, repeatable: true, name: 'Loom-Thread Anchor', x: 1285, y: 390, color: '#ffe57f' },
        { kind: 'loom_anchor', useKey: true, repeatable: true, name: 'Loom-Thread Anchor', x: 1940, y: 580, color: '#ffe57f' }
      ],
      hazards: [
        { kind: 'shears', x: 1020, y: 430, offset: 0.3 },
        { kind: 'shears', x: 1760, y: 540, offset: 1.7 }
      ],
      arenaObjs: [
        { x: 2790, y: 465, color: '#ffe57f' },
        { x: 3220, y: 465, color: '#ffe57f' }
      ],
      bossTwist: 'multi_nodes',
      breakMsg: 'TAPESTRY UNRAVELED!',
      breakColor: '#ffe57f'
    },
    tutorials: [
      { triggerX: 250, x: 420, y: 580, tag: 'LOOM', color: '#ffe57f', title: 'Loom-Thread Anchors', sub: 'Shoot or tap [E] for 15s Woven Volley: every 2nd cast fires a piercing Gold Spear!' },
      { triggerX: 1540, x: 1730, y: 550, tag: 'RELAY', color: '#ffd54a', title: 'Orpheus 3-Spool Relay', sub: 'Dodge Loom-Shears & tap [E] to race 3 golden spools for +55G, +2D & Silk Ward!' },
      { triggerX: 2580, x: 2790, y: 465, tag: 'BOSS TWIST', color: '#ffe57f', title: 'Unravel Astraea Weft Nodes', sub: 'Shoot both golden arena nodes to stun Astraea for 3.8s + 14% HP!' }
    ]
  });

  reg('level32', {
    extraPlatforms: [
      { x: 1380, y: 295, w: 115, h: 20, style: 'crown' },
      { x: 2005, y: 320, w: 120, h: 20, style: 'crown' },
      { x: 2800, y: 475, w: 125, h: 20, style: 'crown' },
      { x: 3180, y: 475, w: 125, h: 20, style: 'crown' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'arena', name: 'Arch-Chronicler Solon', x: 1680, y: 580,
        color: '#a7ffeb', robe: '#1c234d', duration: 18, rewardGold: 65, rewardDiamonds: 3, rewardWard: 2,
        startToast: 'MINI-ARENA: Defeat 4 Crown Drones in 18s!'
      }
    ],
    c1012: {
      nodes: [
        { kind: 'crown_brazier', name: 'Crown-Seed Brazier', x: 1245, y: 345, color: '#a7ffeb' },
        { kind: 'crown_brazier', name: 'Crown-Seed Brazier', x: 1860, y: 545, color: '#a7ffeb' },
        { kind: 'crown_brazier', name: 'Crown-Seed Brazier', x: 2745, y: 575, color: '#a7ffeb' }
      ],
      hazards: [
        { kind: 'pulse_ring', x: 860, y: 485, color: '#a7ffeb', offset: 0.4 },
        { kind: 'pulse_ring', x: 1680, y: 580, color: '#ffe57f', offset: 1.8 }
      ],
      arenaObjs: [
        { x: 2830, y: 415, color: '#a7ffeb' },
        { x: 3060, y: 375, color: '#ffe57f' },
        { x: 3260, y: 415, color: '#ff9eb5' }
      ],
      bossTwist: 'multi_nodes',
      breakMsg: 'FIRST-DAWN BREAK!',
      breakColor: '#a7ffeb'
    },
    tutorials: [
      { triggerX: 980, x: 1245, y: 345, tag: 'CROWN', color: '#a7ffeb', title: 'Crown-Seed Braziers', sub: 'Stand inside 1.2s for 14s Genesis Resonance: Zero Mana, Twin Bolts & +3 Dmg!' },
      { triggerX: 1490, x: 1680, y: 550, tag: 'ARENA', color: '#ffd54a', title: 'Solon Crown-Guard Arena', sub: 'Hop Pulse Rings & tap [E] for a 4-drone trial awarding +65G, +3D & Genesis Aegis!' },
      { triggerX: 2560, x: 3060, y: 375, tag: 'BOSS TWIST', color: '#a7ffeb', title: 'Shatter 3 Dawn-Seal Orbs', sub: 'Use the arena perches to shoot all 3 orbs and shatter Lumina-Prime!' }
    ]
  });

  // =======================================================================
  // CHAPTER 11: LEVELS 33-37 (5 DISTINCT ECLIPSE REALMS)
  // =======================================================================
  reg('level33', {
    extraPlatforms: [
      { x: 1480, y: 460, w: 110, h: 20, style: 'eclipse' },
      { x: 2060, y: 360, w: 120, h: 20, style: 'eclipse' }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Lantern-Broker Dusk', x: 2090, y: 610,
        color: '#b388ff', robe: '#1a0e33',
        desc: 'Twilight merchant! Trade 25G for Eclipse Shard + 2 Hearts, or claim a free 10s Dusk-Cloak.',
        optA: { label: '25G: Shard + 2 Hearts', costGold: 25, giveItem: 'eclipseShard', heal: 2, toast: '+1 Eclipse Shard & +2 Hearts!' },
        optB: { label: 'Free 10s Dusk-Cloak', duskCloak: true, fullMana: true, toast: 'Dusk-Cloak: 10s Invuln & Full Mana!' }
      }
    ],
    hazards: [
      { kind: 'scan_beam', x1: 1220, x2: 1860, y: 490, offset: 0.4 },
      { kind: 'scan_beam', x1: 2220, x2: 2620, y: 430, offset: 2.0 }
    ],
    c1012: {
      nodes: [
        { kind: 'dusk_lantern', useKey: true, repeatable: true, name: 'Dusk-Lantern Totem', x: 1325, y: 380, color: '#b388ff' },
        { kind: 'dusk_lantern', useKey: true, repeatable: true, name: 'Dusk-Lantern Totem', x: 1995, y: 610, color: '#b388ff' }
      ],
      bossTwist: 'dusk_waves'
    },
    tutorials: [
      { triggerX: 960, x: 1325, y: 355, tag: 'LANTERN', color: '#b388ff', title: 'Dusk-Lantern Totems', sub: 'Tap [E] for 16s Twilight Piercer: +3 Dmg, Piercing Shots & +15G bonus per kill!' },
      { triggerX: 1460, x: 1620, y: 490, tag: 'HAZARD', color: '#ff6e9c', title: 'Shadow-Gaze Beams', sub: 'Duck below yellow telegraph lines—and hop Vesper Dusk-Curtain Floor Waves!' },
      { triggerX: 1880, x: 2090, y: 580, tag: 'BROKER', color: '#ffd54f', title: 'Lantern-Broker Dusk', sub: 'Tap [E] for Eclipse Shard + Heal, or a free 10s invulnerable Dusk-Cloak!' }
    ]
  });

  reg('level34', {
    extraPlatforms: [
      { x: 1420, y: 325, w: 115, h: 20, style: 'eclipse' },
      { x: 2010, y: 335, w: 120, h: 20, style: 'eclipse' }
    ],
    extraCollectibles: [
      { kind: 'diamond', x: 2070, y: 298 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Moon-Watcher Echo', x: 1710, y: 580,
        color: '#ff6e9c', robe: '#26113b',
        desc: 'Lunar Riddle: "When the moon hides the sun completely, what bright ring of fire still shines?"',
        optA: { label: 'The Corona', giveDiamonds: 3, giveGold: 50, fullMana: true, toast: 'Correct! +3 Diamonds, +50G & Full Mana!' },
        optB: { label: 'The Horizon', shield: true, giveGold: 20, toast: 'Take a Frost Shield & +20G!' }
      }
    ],
    c1012: {
      nodes: [
        { kind: 'lunar_altar', useKey: true, repeatable: true, name: 'Lunar Altar (Waxing / Full)', x: 420, y: 610, color: '#ff6e9c' },
        { kind: 'lunar_altar', useKey: true, repeatable: true, name: 'Lunar Altar (Waxing / Full)', x: 1280, y: 390, color: '#ff6e9c' },
        { kind: 'lunar_altar', useKey: true, repeatable: true, name: 'Lunar Altar (Waxing / Full)', x: 1970, y: 580, color: '#d1a3ff' }
      ],
      hazards: [
        { kind: 'moon_meteor', x: 875, y: 495, offset: 0.4 },
        { kind: 'moon_meteor', x: 1850, y: 580, offset: 1.6 },
        { kind: 'moon_meteor', x: 2375, y: 460, offset: 2.5 }
      ],
      bossTwist: 'lunar_drop'
    },
    tutorials: [
      { triggerX: 250, x: 420, y: 580, tag: 'LUNAR', color: '#ff6e9c', title: 'Lunar Crescent Altars', sub: 'Shoot or tap [E] to toggle Waxing (+30% Speed & Air-Jump) vs. Full Moon (Shield + Arc Wave)!' },
      { triggerX: 700, x: 875, y: 495, tag: 'METEORS', color: '#d1a3ff', title: 'Moon-Shard Meteorites', sub: 'Step off pink landing ellipses before falling moon-shards strike!' },
      { triggerX: 1520, x: 1710, y: 550, tag: 'RIDDLE', color: '#ffd54f', title: 'Moon-Watcher Echo', sub: 'Tap [E] to solve the Lunar Riddle for +3 Diamonds & +50G!' }
    ]
  });

  reg('level35', {
    extraPlatforms: [
      { x: 990, y: 325, w: 110, h: 20, style: 'eclipse' },
      { x: 1435, y: 380, w: 105, h: 20, style: 'eclipse' },
      { x: 2030, y: 345, w: 115, h: 20, style: 'eclipse' }
    ],
    interactives: [
      {
        kind: 'choice', name: 'Obsidian Forge-Rift', x: 845, y: 460, color: '#ffd54f',
        desc: 'Spire Furnace: Spend 30G for 45s Obsidian Temper (+4 Dmg & 2-Hit Ward), or take free Cool Quench.',
        optA: {
          label: '30G: Obsidian Temper', costGold: 30, wardHits: 2,
          buff: { label: 'OBSIDIAN TEMPER', color: '#ffd54f', duration: 45, spellDmgBonus: 4, burnBolts: true, toast: 'OBSIDIAN TEMPER! +4 Dmg & 2-Hit Ward!' }
        },
        optB: { label: 'Free Cool Quench', heal: 2, fullMana: true, toast: 'Cool Quench: +2 Hearts & Full Mana!' }
      },
      {
        kind: 'trial', visual: 'npc', trialMode: 'rings', name: 'Spire-Breaker Korr', x: 1760, y: 580,
        color: '#ffd54f', robe: '#2b1420', duration: 12, rewardGold: 60, rewardDiamonds: 2, rewardWard: 2,
        startToast: 'Dodge falling Obsidian Rings for 12s!'
      }
    ],
    hazards: [
      { kind: 'spike', x: 1200, y: 350, offset: 0.3 },
      { kind: 'spike', x: 1650, y: 580, offset: 1.5 },
      { kind: 'spike', x: 1960, y: 580, offset: 2.3 }
    ],
    c1012: {
      bossTwist: 'umbral_blades'
    },
    tutorials: [
      { triggerX: 660, x: 845, y: 435, tag: 'RIFT', color: '#ffd54f', title: 'Obsidian Forge-Rift', sub: 'Tap [E] to trade 30G for 45s +4 Dmg & 2-Hit Ward, or take a free Cool Quench!' },
      { triggerX: 1560, x: 1760, y: 550, tag: 'TRIAL', color: '#ff6e9c', title: 'Spire-Breaker Korr Trial', sub: 'Avoid Spire Spikes & tap [E] to survive 12s of Obsidian Rings for +60G & Ward!' },
      { triggerX: 2620, x: 3090, y: 540, tag: 'BOSS TWIST', color: '#ffd54f', title: 'Malakor Boomerang Blades', sub: 'Malakor umbral blades reverse mid-air—watch your back after jumping them!' }
    ]
  });

  reg('level36', {
    extraPlatforms: [
      { x: 1410, y: 320, w: 115, h: 20, style: 'eclipse' },
      { x: 2040, y: 345, w: 120, h: 20, style: 'eclipse' }
    ],
    relays: [
      { x: 860, y: 445 },
      { x: 1805, y: 225 },
      { x: 2390, y: 420 }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Courtier Vexil', x: 1190, y: 380,
        color: '#e07bff', robe: '#211240', duration: 15, rewardGold: 65, rewardDiamonds: 2, rewardWard: 2,
        rings: [{ x: 1460, y: 290 }, { x: 1805, y: 220 }, { x: 2100, y: 315 }],
        startToast: 'Tag all 3 Penumbra Crests in 15s!'
      }
    ],
    hazards: [
      { kind: 'laser_sweep', x: 1010, y: 305, len: 185, offset: 0.4 },
      { kind: 'laser_sweep', x: 2090, y: 340, len: 185, offset: 1.8 }
    ],
    c1012: {
      nodes: [
        { kind: 'penumbra_gate', name: 'Penumbra Mirror-Gate', x: 420, y: 560, color: '#e07bff' },
        { kind: 'penumbra_gate', name: 'Penumbra Mirror-Gate', x: 1320, y: 330, color: '#e07bff' },
        { kind: 'penumbra_gate', name: 'Penumbra Mirror-Gate', x: 1980, y: 530, color: '#e07bff' }
      ],
      arenaObjs: [
        { x: 2860, y: 465, color: '#e07bff' },
        { x: 3320, y: 465, color: '#e07bff' }
      ],
      bossTwist: 'multi_nodes',
      breakMsg: 'TWIN SHADOW SHATTERED!',
      breakColor: '#e07bff'
    },
    tutorials: [
      { triggerX: 250, x: 420, y: 560, tag: 'TWIN', color: '#e07bff', title: 'Penumbra Mirror-Gates', sub: 'Pass through to summon a 16s Shadow Twin echoing piercing bolts + 20% speed!' },
      { triggerX: 1040, x: 1190, y: 355, tag: 'RELAY', color: '#ffd54f', title: 'Courtier Vexil Relay', sub: 'Tap [E] to tag 3 upper Crests in 15s—and touch all 3 purple Sigil Plates for extra loot!' },
      { triggerX: 2640, x: 2860, y: 465, tag: 'BOSS TWIST', color: '#e07bff', title: 'Shatter 2 Twin Anchors', sub: 'Shoot both arena Shadow Anchors to break Nyx-Aurelia for 14% HP + 3.8s Stun!' }
    ]
  });

  reg('level37', {
    extraPlatforms: [
      { x: 1400, y: 295, w: 115, h: 20, style: 'eclipse' },
      { x: 2020, y: 325, w: 120, h: 20, style: 'eclipse' },
      { x: 2870, y: 475, w: 125, h: 20, style: 'eclipse' },
      { x: 3270, y: 475, w: 125, h: 20, style: 'eclipse' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'arena', name: 'Eclipse-Knight Valerius', x: 1710, y: 580,
        color: '#d1a3ff', robe: '#1a0c2e', duration: 18, rewardGold: 75, rewardDiamonds: 3, rewardWard: 2,
        startToast: 'MINI-ARENA: Defeat 4 Umbral Drones in 18s for Chill Immunity!'
      }
    ],
    c1012: {
      shadowChill: true,
      nodes: [
        { kind: 'corona_brazier', useKey: true, repeatable: true, name: 'Corona Beacon Brazier', x: 1255, y: 375, color: '#ffd54f' },
        { kind: 'corona_brazier', useKey: true, repeatable: true, name: 'Corona Beacon Brazier', x: 1920, y: 580, color: '#ffd54f' },
        { kind: 'corona_brazier', useKey: true, repeatable: true, name: 'Corona Beacon Brazier', x: 2820, y: 610, color: '#ffd54f' }
      ],
      arenaObjs: [
        { x: 2900, y: 415, color: '#d1a3ff' },
        { x: 3150, y: 375, color: '#ffd54f' },
        { x: 3360, y: 415, color: '#d1a3ff' }
      ],
      bossTwist: 'multi_nodes',
      breakMsg: 'TOTALITY SHATTERED!',
      breakColor: '#ffd54f'
    },
    tutorials: [
      { triggerX: 700, x: 1255, y: 350, tag: 'CHILL', color: '#ffd54f', title: 'Shadow Chill & Corona Beacons', sub: 'Shoot or tap [E] on gold Beacons to reset Shadow Chill & gain +3 Dmg Twin Bolts!' },
      { triggerX: 1520, x: 1710, y: 550, tag: 'ARENA', color: '#d1a3ff', title: 'Valerius Umbral Arena', sub: 'Tap [E] to clear 4 Umbral Drones for Chill Immunity, +75G, +3D & Corona Aegis!' },
      { triggerX: 2640, x: 3150, y: 375, tag: 'BOSS TWIST', color: '#ffd54f', title: 'Break 3 Eclipse Seal Orbs', sub: 'Climb the arena perches and shoot all 3 orbs to shatter Erebus!' }
    ]
  });

  // =======================================================================
  // CHAPTER 12: LEVELS 38-42 (5 DISTINCT VERDANT REALMS)
  // =======================================================================
  reg('level38', {
    extraPlatforms: [
      { x: 1500, y: 465, w: 110, h: 20, style: 'verdant' },
      { x: 2070, y: 365, w: 120, h: 20, style: 'verdant' }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Herbalist Rowan', x: 2100, y: 610,
        color: '#4dff88', robe: '#123320',
        desc: 'Canopy herbalist! Trade 25G for Verdant Sap + 2 Hearts, or claim free Thorn-Guard Salve.',
        optA: { label: '25G: Sap + 2 Hearts', costGold: 25, giveItem: 'verdantSap', heal: 2, toast: '+1 Verdant Sap & +2 Hearts!' },
        optB: { label: 'Free Thorn-Guard Salve', shield: true, wardHits: 1, fullMana: true, toast: 'Thorn-Guard Salve: Shield + 1-Hit Ward!' }
      }
    ],
    c1012: {
      nodes: [
        { kind: 'nectar_shrine', useKey: true, repeatable: true, name: 'Nectar-Bloom Shrine', x: 1340, y: 380, color: '#4dff88' },
        { kind: 'nectar_shrine', useKey: true, repeatable: true, name: 'Nectar-Bloom Shrine', x: 2040, y: 610, color: '#4dff88' }
      ],
      hazards: [
        { kind: 'briar_snap', x: 1740, y: 610, offset: 0.3 },
        { kind: 'briar_snap', x: 2440, y: 470, offset: 1.7 }
      ],
      bossTwist: 'root_pillars'
    },
    tutorials: [
      { triggerX: 960, x: 1340, y: 355, tag: 'SHRINE', color: '#4dff88', title: 'Nectar-Bloom Shrines', sub: 'Tap [E] for +1 Heart & 16s Emerald Sap-Surge: 3-Way Thorn Fan spells + high leaps!' },
      { triggerX: 1560, x: 1740, y: 595, tag: 'TRAPS', color: '#ff66cc', title: 'Snapping Briar-Traps', sub: 'Hop over orange warning jaws—and dodge Sylvanus erupting Root Pillars!' },
      { triggerX: 1900, x: 2100, y: 580, tag: 'HERBALIST', color: '#4dff88', title: 'Herbalist Rowan', sub: 'Tap [E] for Verdant Sap + Heal or free Thorn-Guard Salve (Shield + Ward).' }
    ]
  });

  reg('level39', {
    extraPlatforms: [
      { x: 1420, y: 330, w: 115, h: 20, style: 'verdant' },
      { x: 2050, y: 335, w: 120, h: 20, style: 'verdant' }
    ],
    extraCollectibles: [
      { kind: 'diamond', x: 2110, y: 298 }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Canopy-Scout Lira', x: 1185, y: 390,
        color: '#ff66cc', robe: '#2b132e', duration: 15, rewardGold: 70, rewardDiamonds: 2, rewardWard: 2,
        rings: [{ x: 1470, y: 295 }, { x: 1825, y: 230 }, { x: 2110, y: 295 }],
        startToast: 'Glide through all 3 Canopy Blossoms in 15s!'
      }
    ],
    hazards: [
      { kind: 'fog', x: 1680, y: 580, w: 220 }
    ],
    c1012: {
      nodes: [
        { kind: 'pollen_blossom', name: 'Pollen-Updraft Blossom', x: 420, y: 580, color: '#4dff88' },
        { kind: 'pollen_blossom', name: 'Pollen-Updraft Blossom', x: 1290, y: 360, color: '#4dff88' },
        { kind: 'pollen_blossom', name: 'Pollen-Updraft Blossom', x: 1980, y: 550, color: '#4dff88' }
      ],
      hazards: [
        { kind: 'pollen_mine', x: 940, y: 410, offset: 0 },
        { kind: 'pollen_mine', x: 1560, y: 460, offset: 1.2 },
        { kind: 'pollen_mine', x: 2210, y: 410, offset: 2.1 }
      ],
      bossTwist: 'thorn_orbs'
    },
    tutorials: [
      { triggerX: 250, x: 420, y: 580, tag: 'GLIDE', color: '#4dff88', title: 'Pollen-Updraft Blossoms', sub: 'Pass through green blooms for 15s Spore-Glide: floaty air & Bramble Mist immunity!' },
      { triggerX: 760, x: 940, y: 410, tag: 'MINES', color: '#ff66cc', title: 'Pop Toxic Pollen Mines', sub: 'Shoot floating pink mines to burst them for +25 Mana & +10G!' },
      { triggerX: 1020, x: 1185, y: 365, tag: 'RELAY', color: '#ffd54f', title: 'Canopy-Scout Lira Relay', sub: 'Tap [E] to glide through 3 high blossoms in 15s for +70G, +2D & Canopy Ward!' }
    ]
  });

  reg('level40', {
    extraPlatforms: [
      { x: 1380, y: 315, w: 115, h: 20, style: 'verdant' },
      { x: 2040, y: 340, w: 120, h: 20, style: 'verdant' }
    ],
    relays: [
      { x: 855, y: 420 },
      { x: 1820, y: 220 },
      { x: 2405, y: 405 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Botanist Fern', x: 1710, y: 580,
        color: '#ffb74d', robe: '#1a3622',
        desc: 'Conservatory Riddle: "What process lets green leaves turn starlight and water into living energy?"',
        optA: { label: 'Photosynthesis', giveDiamonds: 3, giveGold: 60, fullHp: true, toast: 'Brilliant! +3 Diamonds, +60G & Full HP!' },
        optB: { label: 'Hibernation', shield: true, giveGold: 25, toast: 'Close! Take a Frost Shield & +25G.' }
      }
    ],
    hazards: [
      { kind: 'laser_sweep', x: 1020, y: 295, len: 185, offset: 0.4 },
      { kind: 'tracksaw', x1: 1620, x2: 2020, y: 566, spd: 1.6 }
    ],
    c1012: {
      nodes: [
        { kind: 'climate_dial', useKey: true, repeatable: true, name: 'Climate Dial (Sun / Rain)', x: 410, y: 610, color: '#ffb74d' },
        { kind: 'climate_dial', useKey: true, repeatable: true, name: 'Climate Dial (Sun / Rain)', x: 1210, y: 350, color: '#ffb74d' },
        { kind: 'climate_dial', useKey: true, repeatable: true, name: 'Climate Dial (Sun / Rain)', x: 1990, y: 580, color: '#4dff88' }
      ],
      arenaObjs: [
        { x: 2880, y: 465, color: '#ffb74d' },
        { x: 3320, y: 465, color: '#ffb74d' }
      ],
      bossTwist: 'multi_nodes',
      breakMsg: 'SUN-BULBS WILTED!',
      breakColor: '#ffb74d'
    },
    tutorials: [
      { triggerX: 250, x: 410, y: 580, tag: 'CLIMATE', color: '#ffb74d', title: 'Glasshouse Climate Dials', sub: 'Shoot or tap [E] to toggle Sunlamp (+3 Dmg Pierce) vs. Misting Rain (Slows Bolts + Heal)!' },
      { triggerX: 1520, x: 1710, y: 550, tag: 'RIDDLE', color: '#4dff88', title: 'Botanist Fern & Dew Plates', sub: 'Tap [E] for the Conservatory Riddle—and tag all 3 purple Dew Plates for extra Diamonds!' },
      { triggerX: 2660, x: 2880, y: 465, tag: 'BOSS TWIST', color: '#ffb74d', title: 'Wilt Florian Sun-Bulbs', sub: 'Shoot both golden Sun-Bulbs in the arena to stagger Florian for 3.8s!' }
    ]
  });

  reg('level41', {
    extraPlatforms: [
      { x: 1420, y: 315, w: 115, h: 20, style: 'verdant' },
      { x: 2020, y: 340, w: 120, h: 20, style: 'verdant' }
    ],
    interactives: [
      {
        kind: 'choice', name: 'Amber-Heart Altar', x: 1290, y: 380, color: '#ffb74d',
        desc: 'Overgrowth Pact: Spend 35G for 50s Amber Frenzy (+4 Dmg, Twin, Speed & 2-Hit Ward), or free Sap Mending.',
        optA: {
          label: '35G: Amber Frenzy', costGold: 35, wardHits: 2,
          buff: { label: 'AMBER FRENZY', color: '#ffb74d', duration: 50, spellDmgBonus: 4, twinBolts: true, speedMult: 1.22, toast: 'AMBER FRENZY! +4 Dmg, Twin, Speed & Ward!' }
        },
        optB: { label: 'Free Sap Mending', heal: 3, fullMana: true, toast: 'Sap Mending: +3 Hearts & Full Mana!' }
      },
      {
        kind: 'trial', visual: 'npc', trialMode: 'rings', name: 'Bramble-Hunter Thorne', x: 1730, y: 580,
        color: '#4dff88', robe: '#152e1c', duration: 12, rewardGold: 75, rewardDiamonds: 2, rewardWard: 2,
        startToast: 'Dodge falling Thorn Rings for 12s!'
      }
    ],
    hazards: [
      { kind: 'press', x: 1630, yTop: 440, yBot: 580, offset: 0.4 },
      { kind: 'press', x: 1960, yTop: 440, yBot: 580, offset: 1.9 },
      { kind: 'press', x: 2430, yTop: 330, yBot: 460, offset: 1.1 }
    ],
    c1012: {
      bossTwist: 'kudzu_halves'
    },
    tutorials: [
      { triggerX: 1080, x: 1290, y: 355, tag: 'ALTAR', color: '#ffb74d', title: 'Amber-Heart Altar', sub: 'Tap [E] to trade 35G for 50s Amber Frenzy (+4 Dmg, Twin & Ward) or free +3 Hearts!' },
      { triggerX: 1520, x: 1730, y: 550, tag: 'TRIAL', color: '#4dff88', title: 'Bramble Presses & Thorne Trial', sub: 'Time Crusher Vines—tap [E] by Thorne to survive 12s of Thorn Rings for +75G & Ward!' },
      { triggerX: 2680, x: 3120, y: 580, tag: 'BOSS TWIST', color: '#4dff88', title: 'Kudzu Split-Floor Surge', sub: 'Watch the yellow floor flash and dash to the safe half of the arena!' }
    ]
  });

  reg('level42', {
    extraPlatforms: [
      { x: 1420, y: 295, w: 115, h: 20, style: 'verdant' },
      { x: 2050, y: 325, w: 120, h: 20, style: 'verdant' },
      { x: 2920, y: 475, w: 125, h: 20, style: 'verdant' },
      { x: 3320, y: 475, w: 125, h: 20, style: 'verdant' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'arena', name: 'Root-Warden Sylvan', x: 1710, y: 580,
        color: '#7dffb3', robe: '#103824', duration: 18, rewardGold: 85, rewardDiamonds: 3, rewardWard: 2,
        startToast: 'MINI-ARENA: Defeat 4 Bramble Drones in 18s!'
      }
    ],
    c1012: {
      nodes: [
        { kind: 'heartwell', name: 'World-Root Heartwell', x: 1215, y: 345, color: '#4dff88' },
        { kind: 'heartwell', name: 'World-Root Heartwell', x: 1960, y: 545, color: '#4dff88' },
        { kind: 'heartwell', name: 'World-Root Heartwell', x: 2850, y: 575, color: '#4dff88' }
      ],
      hazards: [
        { kind: 'pulse_ring', x: 865, y: 485, color: '#4dff88', offset: 0.4 },
        { kind: 'pulse_ring', x: 1820, y: 580, color: '#ff66cc', offset: 1.8 }
      ],
      arenaObjs: [
        { x: 2950, y: 415, color: '#4dff88' },
        { x: 3200, y: 375, color: '#ff66cc' },
        { x: 3410, y: 415, color: '#4dff88' }
      ],
      bossTwist: 'multi_nodes',
      fullManaOnBreak: true,
      breakMsg: 'WORLD-ROOT PURIFIED!',
      breakColor: '#7dffb3'
    },
    tutorials: [
      { triggerX: 1000, x: 1215, y: 345, tag: 'HEARTWELL', color: '#4dff88', title: 'World-Root Heartwells', sub: 'Stand inside 1.2s for 14s Zero-Mana Surge, +3 Dmg, +1 Heart & 2x Strike CD!' },
      { triggerX: 1520, x: 1710, y: 550, tag: 'ARENA', color: '#ffd54f', title: 'Sylvan Bramble Mini-Arena', sub: 'Hop Root-Quake Rings & tap [E] for 4 Bramble Drones awarding +85G, +3D & Aegis!' },
      { triggerX: 2680, x: 3200, y: 375, tag: 'BOSS TWIST', color: '#7dffb3', title: 'Purify 3 Corrupted Root-Hearts', sub: 'Use the arena perches to shoot all 3 Root-Hearts and purify Gaia-Null!' }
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
  console.log('=== Batch 3 Patch: Chapters 10-12 Level Overhaul (Levels 30-42) ===');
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

  console.log('\nDone!' + (DRY_RUN ? ' Re-run without --dry-run to apply.' : ' Test Levels 30-42 and Pause -> Replay Level Tutorial.'));
}

run();