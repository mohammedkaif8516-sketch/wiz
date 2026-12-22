#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const ROOT = process.cwd();
const INDEX_PATH = path.join(ROOT, 'index.html');
const JS_DIR = path.join(ROOT, 'js');

const FILE_REL = 'js/levels_overhaul_ch13_15.js';
const SCRIPT_TAG = '<script src="js/levels_overhaul_ch13_15.js"></script>';

const FILE_CONTENT = `'use strict';

// =========================================================================
// CHAPTERS 13-15 LEVEL OVERHAUL PACK (LEVELS 43-57 — FINAL BATCH)
// 15 Unique Endgame Level Identities: Buffs, Threats, Boss Twists, NPCs,
// Layouts & First-Time Skippable/Replayable Micro-Tutorials
// Strict Eco/Battery Safe: Viewport-culled, flat fills, zero DOM thrash
// =========================================================================

(function registerChapters13To15() {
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
        x: x, y: y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 16,
        r: 2.4, color: col || '#ffd54a', life: 0.4
      });
    }
  }

  function hurtBossSafe(g, boss, dmg, label, col) {
    if (!boss || boss.defeated || boss.dead) return;
    boss.hp = Math.max(1, boss.hp - Math.max(1, Math.round(dmg)));
    boss.hitFlash = 0.16;
    const fill = document.getElementById('boss-fill');
    if (fill && boss.maxHp > 0) fill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
    if (label && g.addFloatingText) g.addFloatingText(boss.x, boss.y - 60, label, col || '#ffd54a');
  }

  // -----------------------------------------------------------------------
  // CHAINED RUNTIME HOOKS FOR CHAPTERS 13-15 (Zero edits to game.js / core)
  // -----------------------------------------------------------------------
  const origLoaded = LI.onLevelLoaded;
  LI.onLevelLoaded = function (g) {
    origLoaded.call(this, g);
    const spec = this.spec;
    const st = this.state;
    if (!spec || !st || !spec.c1315) return;
    const cfg = spec.c1315;
    const clone = function (arr) {
      return Array.isArray(arr) ? arr.map(function (o) { return Object.assign({}, o); }) : [];
    };

    st._c1315 = {
      cfg: cfg,
      // Buff & perk states
      cadenceTimer: 0,
      cadenceShotCd: 0,
      springBoots: false,
      tempoMode: null, // 'allegro' | 'adagio'
      echoTimer: 0,
      volcanicFanTimer: 0,
      plasmaOrbitTimer: 0,
      plasmaBlockCd: 0,
      rubyMode: null, // 'crimson' | 'violet'
      rubyHealTick: 0,
      pressure: 0,
      pressureImmune: false,
      radianceTimer: 0,
      radianceTick: 0,
      starRevive: false,
      mirageCloneTimer: 0,
      aeonMode: null, // 'haste' | 'still'
      aeonHealTick: 0,

      // World objects
      nodes: clone(cfg.nodes),
      coolArches: clone(cfg.coolArches),
      hazards: clone(cfg.hazards),
      arenaObjs: clone(cfg.arenaObjs),
      bolts: [],
      bossCd: 4.5,
      bossTimer: 0,
      bossPhase: 0,
      bossGhost: null,
      meteor: null
    };

    for (let i = 0; i < st._c1315.hazards.length; i++) {
      const h = st._c1315.hazards[i];
      h._t = h.offset || (i * 1.15);
      h._cd = 0;
      h._popped = false;
    }
    for (let i = 0; i < st._c1315.arenaObjs.length; i++) {
      st._c1315.arenaObjs[i]._lit = false;
      st._c1315.arenaObjs[i]._cd = 0;
    }
  };

  const origHasNear = LI.hasNearbyInteract;
  LI.hasNearbyInteract = function (g) {
    if (origHasNear.call(this, g)) return true;
    const c = this.state && this.state._c1315;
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
    const c = st && st._c1315;
    const p = g && g.player;
    if (c && p && g.mode === 'playing') {
      for (let i = 0; i < c.nodes.length; i++) {
        const n = c.nodes[i];
        if (!n.useKey || (n._used && !n.repeatable)) continue;
        if (Math.hypot(p.x - n.x, p.y - n.y) > 70) continue;

        if (n.kind === 'wind_key') {
          c.cadenceTimer = 16;
          c.cadenceShotCd = 0.6;
          LI.grantBuff(g, { label: 'CLOCKWORK CADENCE (+20G/KILL)', color: '#f5b041', duration: 16, spellDmgBonus: 4, toast: 'CLOCKWORK CADENCE! Auto-Cogs, +4 Dmg & +20G Kills' });
          burst(g, n.x, n.y - 24, '#f5b041', 5);
          return true;
        }
        if (n.kind === 'metronome') {
          toggleTempo(g, c, n);
          return true;
        }
        if (n.kind === 'magma_forge') {
          c.volcanicFanTimer = 16;
          LI.grantBuff(g, { label: 'OBSIDIAN EDGE (3-WAY FAN)', color: '#ff5277', duration: 16, spellDmgBonus: 4, lavaGrace: true, toast: 'OBSIDIAN EDGE! +4 Dmg, 3-Way Fan & Lava Grace' });
          burst(g, n.x, n.y - 24, '#ff5277', 5);
          return true;
        }
        if (n.kind === 'ruby_prism') {
          toggleRuby(g, c, n);
          return true;
        }
        if (n.kind === 'star_font') {
          c.radianceTimer = 16;
          c.radianceTick = 1.0;
          p.hp = Math.min(p.maxHp, p.hp + 2);
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          LI.grantBuff(g, { label: 'CELESTIAL RADIANCE', color: '#7cf7ff', duration: 16, spellDmgBonus: 5, toast: 'CELESTIAL RADIANCE! +2 Hearts, +5 Dmg & Star-Burst' });
          burst(g, n.x, n.y - 24, '#7cf7ff', 5);
          return true;
        }
        if (n.kind === 'prism_conduit') {
          activateMirageClone(g, c, n);
          return true;
        }
        if (n.kind === 'aeon_dial') {
          toggleAeon(g, c, n);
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
    const c = st && st._c1315;
    if (!opt) return;
    if (opt.wardHits && st) st.wardHits = Math.max(st.wardHits, opt.wardHits);
    if (opt.fullRestore && g && g.player) {
      g.player.hp = g.player.maxHp;
      g.player.mana = g.player.maxMana;
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
    }
    if (c && opt.springBoots) c.springBoots = true;
    if (c && opt.starRevive) c.starRevive = true;
  };

  const origCompleteTrial = LI.completeTrial;
  LI.completeTrial = function (g) {
    const c = this.state && this.state._c1315;
    if (c && this.levelId === 'level51') {
      c.pressureImmune = true;
      c.pressure = 0;
    }
    return origCompleteTrial.call(this, g);
  };

  function toggleTempo(g, c, n) {
    c.tempoMode = c.tempoMode === 'allegro' ? 'adagio' : 'allegro';
    if (c.tempoMode === 'allegro') {
      LI.grantBuff(g, { label: 'ALLEGRO (+32% SPEED)', color: '#f5b041', duration: 18, speedMult: 1.32, spellSpeedMult: 1.35, toast: 'ALLEGRO TEMPO: +32% Speed & Rapid Spells!' });
    } else {
      if (g.player) g.player.shieldActive = true;
      LI.grantBuff(g, { label: 'ADAGIO (SLOW 70% + SHIELD)', color: '#5dade2', duration: 18, toast: 'ADAGIO TEMPO: Shield & Bolts Slowed 70%!' });
    }
    burst(g, n.x, n.y - 24, c.tempoMode === 'allegro' ? '#f5b041' : '#5dade2', 5);
  }

  function toggleRuby(g, c, n) {
    c.rubyMode = c.rubyMode === 'crimson' ? 'violet' : 'crimson';
    if (c.rubyMode === 'crimson') {
      LI.grantBuff(g, { label: 'CRIMSON FURY (+5 DMG)', color: '#ff5277', duration: 18, spellDmgBonus: 5, burnBolts: true, toast: 'CRIMSON FURY: +5 Dmg & Volcanic Burn!' });
    } else {
      c.rubyHealTick = 6.5;
      if (g.player) { g.player.shieldActive = true; g.player.mana = g.player.maxMana; }
      LI.grantBuff(g, { label: 'VIOLET WARD (SHIELD + HEAL)', color: '#d580ff', duration: 18, toast: 'VIOLET WARD: Shield, Full Mana & Regen!' });
    }
    burst(g, n.x, n.y - 24, c.rubyMode === 'crimson' ? '#ff5277' : '#d580ff', 5);
  }

  function activateMirageClone(g, c, n) {
    c.mirageCloneTimer = 16;
    LI.grantBuff(g, { label: 'PRISMATIC MIRAGE CLONE', color: '#ffe57f', duration: 16, speedMult: 1.25, toast: 'PRISMATIC MIRAGE! Golden Clone Echoes Spells!' });
    burst(g, n.x, n.y - 24, '#ffe57f', 5);
  }

  function toggleAeon(g, c, n) {
    c.aeonMode = c.aeonMode === 'haste' ? 'still' : 'haste';
    if (c.aeonMode === 'haste') {
      LI.grantBuff(g, { label: 'AEON HASTE (+35% SPD +5 DMG)', color: '#ffe57f', duration: 18, speedMult: 1.35, spellDmgBonus: 5, toast: 'AEON HASTE: +35% Speed, +5 Dmg & Air-Jump!' });
    } else {
      c.aeonHealTick = 6.0;
      LI.grantBuff(g, { label: 'AEON STILLNESS (SLOW 75%)', color: '#7cf7ff', duration: 18, toast: 'AEON STILLNESS: Bolts Slowed 75% & Heart Regen!' });
    }
    burst(g, n.x, n.y - 24, c.aeonMode === 'haste' ? '#ffe57f' : '#7cf7ff', 5);
  }

  // Hook castActiveSpell for L46 Afterimage Echo, L48 Volcanic Fan, L54 Golden Clone
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.castActiveSpell === 'function') {
    const origCast = Game.prototype.castActiveSpell;
    Game.prototype.castActiveSpell = function () {
      const st = LI.state;
      const c = st && st._c1315;
      const preLen = this.spells ? this.spells.length : 0;
      const res = origCast.apply(this, arguments);
      if (!c || !this.player || !this.spells || this.spells.length <= preLen) return res;
      const base = this.spells[preLen];
      if (!base) return res;

      if (c.echoTimer > 0) {
        this.spells.push(Object.assign({}, base, {
          x: base.x - this.player.facing * 42, y: base.y - 12, color: '#48c9b0', pierce: true
        }));
      }
      if (c.volcanicFanTimer > 0) {
        this.spells.push(Object.assign({}, base, { vy: -82, color: '#ff5277' }));
        this.spells.push(Object.assign({}, base, { vy: 82, color: '#ff9100' }));
      }
      if (c.mirageCloneTimer > 0) {
        this.spells.push(Object.assign({}, base, {
          x: base.x - this.player.facing * 44, y: base.y - 12, dmg: base.dmg + 3, color: '#ffe57f', pierce: true
        }));
      }
      return res;
    };
  }

  // Hook hurtPlayer for L53 Starlight Revive (1-time lethal-hit rescue)
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.hurtPlayer === 'function') {
    const origHurt = Game.prototype.hurtPlayer;
    Game.prototype.hurtPlayer = function () {
      const st = LI.state;
      const c = st && st._c1315;
      if (c && c.starRevive && this.player && this.player.invuln <= 0 && !this.player.shieldActive && !(st.wardHits > 0) && this.player.hp <= 1) {
        c.starRevive = false;
        this.player.hp = Math.min(this.player.maxHp, 4);
        this.player.mana = this.player.maxMana;
        this.player.invuln = 1.8;
        if (this.audio && this.audio.playQuestComplete) this.audio.playQuestComplete();
        if (this.addFloatingText) this.addFloatingText(this.player.x, this.player.y - 58, 'STARLIGHT REVIVE! +4 Hearts & Full Mana', '#7cf7ff');
        if (this.ui && this.ui.syncHUD) this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon && this.getActiveDragon());
        return;
      }
      return origHurt.apply(this, arguments);
    };
  }

  // -----------------------------------------------------------------------
  // UPDATE HOOK FOR CHAPTERS 13-15
  // -----------------------------------------------------------------------
  const origUpdate = LI.update;
  LI.update = function (g, dt) {
    origUpdate.call(this, g, dt);
    const st = this.state;
    const c = st && st._c1315;
    if (!c || !g || g.mode !== 'playing' || !g.player) return;

    const p = g.player;
    const t = g.time || 0;
    const projs = getPlayerProjectiles(g);

    // 1. Decay timers & active perks
    if (c.springBoots && !p.onGround && p.vy < -240) {
      p.vy -= 180 * dt;
    }

    if (c.cadenceTimer > 0) {
      c.cadenceTimer = Math.max(0, c.cadenceTimer - dt);
      c.cadenceShotCd -= dt;
      if (c.cadenceShotCd <= 0) {
        c.cadenceShotCd = 1.4;
        g.spells.push({
          id: 'lightBolt', x: p.x + p.facing * 20, y: p.y - 24,
          vx: p.facing * 560, vy: 0, dmg: 6, color: '#f5b041', pierce: true, life: 0.95
        });
      }
      for (let i = 0; i < (g.enemies || []).length; i++) {
        const en = g.enemies[i];
        if (en.dead && !en._cadPaid) {
          en._cadPaid = true;
          g.gold = (g.gold || 0) + 20;
          if (g.addFloatingText) g.addFloatingText(en.x, en.y - 42, '+20G Cadence', '#f5b041');
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        }
      }
    }

    if (c.tempoMode === 'adagio' || c.aeonMode === 'still') {
      const factor = c.aeonMode === 'still' ? 0.28 : 0.35;
      for (let i = 0; i < (g.enemyProjectiles || []).length; i++) {
        const ep = g.enemyProjectiles[i];
        if (!ep._c1315Slow) { ep.vx *= factor; ep.vy *= factor; ep._c1315Slow = true; }
      }
    }

    if (c.aeonMode === 'haste' && !p.onGround && p.vy > 180 && p.jumpsLeft < 1) {
      p.jumpsLeft = 1;
    }

    if (c.aeonMode === 'still') {
      c.aeonHealTick -= dt;
      if (c.aeonHealTick <= 0 && p.hp < p.maxHp) {
        c.aeonHealTick = 6.5;
        p.hp = Math.min(p.maxHp, p.hp + 1);
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 48, '+1 HEART (STILLNESS)', '#7cf7ff');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
    }

    if (c.rubyMode === 'violet') {
      c.rubyHealTick -= dt;
      if (c.rubyHealTick <= 0 && p.hp < p.maxHp) {
        c.rubyHealTick = 6.5;
        p.hp = Math.min(p.maxHp, p.hp + 1);
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 48, '+1 HEART (WARD)', '#d580ff');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
    }

    if (c.echoTimer > 0) c.echoTimer = Math.max(0, c.echoTimer - dt);
    if (c.volcanicFanTimer > 0) c.volcanicFanTimer = Math.max(0, c.volcanicFanTimer - dt);
    if (c.mirageCloneTimer > 0) c.mirageCloneTimer = Math.max(0, c.mirageCloneTimer - dt);

    // L49 Plasma Arc Orbit
    if (c.plasmaOrbitTimer > 0) {
      c.plasmaOrbitTimer = Math.max(0, c.plasmaOrbitTimer - dt);
      if (c.plasmaBlockCd > 0) c.plasmaBlockCd = Math.max(0, c.plasmaBlockCd - dt);
      for (let s = 0; s < 2; s++) {
        const ang = t * 4.5 + s * Math.PI;
        const ox = p.x + Math.cos(ang) * 46;
        const oy = (p.y - 24) + Math.sin(ang) * 32;
        for (let i = 0; i < (g.enemies || []).length; i++) {
          const en = g.enemies[i];
          if (!en.dead && (!en._pOrbCd || en._pOrbCd <= 0) && Math.hypot(ox - en.x, oy - en.y) < 28) {
            en._pOrbCd = 0.4;
            en.hp -= 12;
            en.hitFlash = 0.14;
            if (en.hp <= 0) en.dead = true;
          }
          if (en._pOrbCd > 0) en._pOrbCd -= dt;
        }
      }
      if (c.plasmaBlockCd <= 0 && Array.isArray(g.enemyProjectiles)) {
        for (let i = g.enemyProjectiles.length - 1; i >= 0; i--) {
          const ep = g.enemyProjectiles[i];
          if (Math.hypot(ep.x - p.x, ep.y - (p.y - 24)) < 58) {
            g.enemyProjectiles.splice(i, 1);
            c.plasmaBlockCd = 4.0;
            if (g.addFloatingText) g.addFloatingText(p.x, p.y - 54, 'PLASMA VAPORIZED!', '#d580ff');
            break;
          }
        }
      }
    }

    // L53 Celestial Radiance Star-Burst
    if (c.radianceTimer > 0) {
      c.radianceTimer = Math.max(0, c.radianceTimer - dt);
      c.radianceTick -= dt;
      if (c.radianceTick <= 0) {
        c.radianceTick = 3.0;
        burst(g, p.x, p.y - 24, '#7cf7ff', 5);
        for (let i = (g.enemyProjectiles || []).length - 1; i >= 0; i--) {
          const ep = g.enemyProjectiles[i];
          if (Math.hypot(ep.x - p.x, ep.y - (p.y - 24)) < 115) g.enemyProjectiles.splice(i, 1);
        }
        for (let i = 0; i < (g.enemies || []).length; i++) {
          const en = g.enemies[i];
          if (!en.dead && Math.hypot(en.x - p.x, en.y - (p.y - 24)) < 135) {
            en.hp -= 18;
            en.hitFlash = 0.16;
            if (en.hp <= 0) en.dead = true;
          }
        }
      }
    }

    // L51 Thermal Pressure Gauge + Cooling Arches
    if (c.cfg.thermalPressure && !c.pressureImmune && p.x > 550) {
      let cool = false;
      for (let i = 0; i < c.coolArches.length; i++) {
        const ca = c.coolArches[i];
        if (p.x >= ca.x && p.x <= ca.x + ca.w && p.y >= ca.y && p.y <= ca.y + 150) {
          cool = true;
          break;
        }
      }
      if (cool) c.pressure = Math.max(0, c.pressure - 48 * dt);
      else {
        c.pressure = Math.min(100, c.pressure + 6.4 * dt);
        if (c.pressure >= 100) {
          c.pressure = 35;
          g.hurtPlayer(-1);
          if (g.addFloatingText) g.addFloatingText(p.x, p.y - 54, 'CRUCIBLE HEAT! Step under Cooling Arch!', '#ff5277');
        }
      }
    }

    // 2. Nodes (Pass-through, Stand-charge, Shootable)
    for (let i = 0; i < c.nodes.length; i++) {
      const n = c.nodes[i];
      if (n._cd > 0) n._cd -= dt;

      if (n.kind === 'chrono_mirror' && n._cd <= 0) {
        if (Math.abs(p.x - n.x) < 30 && Math.abs((p.y - 24) - n.y) < 54) {
          n._cd = 4.0;
          c.echoTimer = 16;
          LI.grantBuff(g, { label: 'AFTERIMAGE ECHO', color: '#48c9b0', duration: 16, speedMult: 1.22, toast: 'AFTERIMAGE ECHO! Twin Cyan Lances (16s)' });
          burst(g, n.x, n.y, '#48c9b0', 5);
        }
      } else if (n.kind === 'plasma_gate' && n._cd <= 0) {
        if (Math.abs(p.x - n.x) < 30 && Math.abs((p.y - 24) - n.y) < 54) {
          n._cd = 4.0;
          c.plasmaOrbitTimer = 16;
          LI.grantBuff(g, { label: 'PLASMA ARC ORBIT', color: '#d580ff', duration: 16, toast: 'PLASMA ARC ORBIT! 2 Shielding Plasma Orbs (16s)' });
          burst(g, n.x, n.y, '#d580ff', 5);
        }
      } else if (n.kind === 'sanctuary') {
        if (n._cd > 0) continue;
        if (Math.hypot(p.x - n.x, (p.y - 22) - n.y) < 60) {
          n._charge = (n._charge || 0) + dt;
          if (n._charge >= 1.2) {
            n._charge = 0;
            n._cd = 11.0;
            if (n.heal) {
              p.hp = Math.min(p.maxHp, p.hp + n.heal);
              if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
            }
            LI.grantBuff(g, {
              label: n.buffLabel || 'SANCTUARY OVERDRIVE',
              color: n.color || '#ffe57f',
              duration: n.dur || 14,
              zeroMana: true, spellDmgBonus: n.dmgBonus || 5,
              twinBolts: true, pierceBolts: !!n.pierce, halfStrikeCd: true,
              toast: n.toast || 'SANCTUARY OVERDRIVE!'
            });
            burst(g, n.x, n.y - 16, n.color || '#ffe57f', 5);
          }
        } else if (n._charge > 0) {
          n._charge = Math.max(0, n._charge - dt);
        }
      } else if ((n.kind === 'metronome' || n.kind === 'ruby_prism' || n.kind === 'prism_conduit' || n.kind === 'aeon_dial') && n._cd <= 0) {
        for (let j = 0; j < projs.length; j++) {
          const pr = projs[j];
          if (pr._c1315Hit) continue;
          if (Math.hypot(pr.x - n.x, pr.y - (n.y - 24)) < 32) {
            pr._c1315Hit = true;
            n._cd = 1.5;
            if (n.kind === 'metronome') toggleTempo(g, c, n);
            else if (n.kind === 'ruby_prism') toggleRuby(g, c, n);
            else if (n.kind === 'prism_conduit') activateMirageClone(g, c, n);
            else toggleAeon(g, c, n);
            break;
          }
        }
      }
    }

    // 3. Hazards (L43-L57)
    for (let i = 0; i < c.hazards.length; i++) {
      const hz = c.hazards[i];
      hz._t += dt;

      if (hz.kind === 'steam_jet' || hz.kind === 'sky_lance') {
        const cyc = hz._t % 4.4;
        hz._state = cyc < 2.4 ? 'idle' : cyc < 3.4 ? 'warn' : 'fire';
        if (hz._state === 'fire' && Math.abs(p.x - hz.x) < 24 && p.y > hz.yTop && p.y <= hz.yBot + 8) {
          g.hurtPlayer(p.x < hz.x ? -1 : 1);
        }
      } else if (hz.kind === 'pendulum') {
        const ang = Math.sin(hz._t * (hz.spd || 1.9)) * 0.92;
        const len = hz.len || 135;
        hz._bx = hz.x + Math.sin(ang) * len;
        hz._by = hz.y + Math.cos(ang) * len;
        if (Math.hypot(p.x - hz._bx, (p.y - 22) - hz._by) < 24) {
          g.hurtPlayer(p.x < hz._bx ? -1 : 1);
        }
      } else if (hz.kind === 'defuse_mine') {
        if (hz._popped) {
          hz._cd -= dt;
          if (hz._cd <= 0) hz._popped = false;
        } else {
          hz._cy = hz.y + Math.sin(t * 2.8 + i) * 16;
          if (Math.hypot(p.x - hz.x, (p.y - 22) - hz._cy) < 26) {
            g.hurtPlayer(p.x < hz.x ? -1 : 1);
          }
          for (let j = 0; j < projs.length; j++) {
            const pr = projs[j];
            if (pr._hitDm) continue;
            if (Math.hypot(pr.x - hz.x, pr.y - hz._cy) < 28) {
              pr._hitDm = true;
              hz._popped = true;
              hz._cd = 8.0;
              p.mana = Math.min(p.maxMana, p.mana + 30);
              const bonusG = hz.gold || 15;
              g.gold = (g.gold || 0) + bonusG;
              if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
              if (g.addFloatingText) g.addFloatingText(hz.x, hz._cy - 22, '+30 Mana +' + bonusG + 'G', hz.color || '#48c9b0');
              burst(g, hz.x, hz._cy, hz.color || '#48c9b0', 4);
              break;
            }
          }
        }
      } else if (hz.kind === 'shock_ring') {
        const cyc = hz._t % 4.6;
        hz._r = cyc < 1.8 ? 0 : (cyc - 1.8) * 98;
        if (hz._r > 18 && hz._r < 215) {
          if (Math.abs(Math.abs(p.x - hz.x) - hz._r) < 16 && Math.abs(p.y - hz.y) < 18) {
            g.hurtPlayer(p.x < hz.x ? -1 : 1);
          }
        }
      } else if (hz.kind === 'bridge_surge') {
        const cyc = hz._t % 4.2;
        hz._state = cyc < 2.2 ? 'idle' : cyc < 3.2 ? 'warn' : 'hot';
        if (hz._state === 'hot' && p.onGround && p.x >= hz.x && p.x <= hz.x + hz.w && Math.abs(p.y - hz.y) < 18) {
          g.hurtPlayer(-1);
        }
      }
    }

    // 4. Custom bolts
    const boltScale = (c.tempoMode === 'adagio') ? 0.35 : (c.aeonMode === 'still' ? 0.28 : 1);
    for (let i = c.bolts.length - 1; i >= 0; i--) {
      const b = c.bolts[i];
      b.x += b.vx * dt * boltScale;
      b.y += b.vy * dt * boltScale;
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
    if (boss && Math.abs(p.x - boss.x) < 780) {
      updateCh1315BossTwist(g, boss, p, c, projs, dt);
    }
  };

  function updateCh1315BossTwist(g, boss, p, c, projs, dt) {
    const twist = c.cfg.bossTwist;
    if (!twist) return;
    c.bossCd -= dt;

    if (twist === 'saw_cogs' && c.bossCd <= 0) {
      c.bossCd = 4.6;
      c.bolts.push({ x: boss.x, y: 590, vx: (p.x < boss.x ? -1 : 1) * 255, vy: 0, life: 4.2, bounce: true, minX: boss.minX, maxX: boss.maxX, color: '#f5b041' });
    } else if (twist === 'alt_waves' && c.bossCd <= 0) {
      c.bossCd = 4.5;
      c.bossPhase = c.bossPhase === 0 ? 1 : 0;
      const wy = c.bossPhase === 0 ? 588 : 532;
      c.bolts.push({ x: boss.x, y: wy, vx: (p.x < boss.x ? -1 : 1) * 270, vy: 0, life: 2.6, color: c.cfg.waveColor || '#5dade2' });
    } else if (twist === 'multi_nodes') {
      let lit = 0;
      for (let i = 0; i < c.arenaObjs.length; i++) {
        const ao = c.arenaObjs[i];
        if (ao._cd > 0) ao._cd -= dt;
        if (!ao._lit && ao._cd <= 0) {
          for (let j = 0; j < projs.length; j++) {
            const pr = projs[j];
            if (pr._hitAo1315) continue;
            if (Math.hypot(pr.x - ao.x, pr.y - ao.y) < 32) {
              pr._hitAo1315 = true;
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
        boss.stunTimer = Math.max(boss.stunTimer || 0, c.cfg.breakStun || 4.2);
        if (c.cfg.fullManaOnBreak) p.mana = p.maxMana;
        if (c.cfg.fullRestoreOnBreak) {
          p.hp = p.maxHp;
          p.mana = p.maxMana;
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        }
        hurtBossSafe(g, boss, boss.maxHp * (c.cfg.breakPct || 0.14), c.cfg.breakMsg || 'SEALS SHATTERED!', c.cfg.breakColor || '#ffe57f');
      }
    } else if (twist === 'rewind_waves') {
      if (!c.bossGhost) c.bossGhost = { x: boss.x, y: boss.y };
      if (c.bossCd <= 0) {
        c.bossCd = 6.8;
        const gx = c.bossGhost.x;
        c.bossGhost = { x: boss.x, y: boss.y };
        boss.x = gx;
        c.bolts.push({ x: boss.x, y: 588, vx: -240, vy: 0, life: 2.5, color: c.cfg.waveColor || '#f5b041' });
        c.bolts.push({ x: boss.x, y: 588, vx: 240, vy: 0, life: 2.5, color: c.cfg.waveColor || '#f5b041' });
        if (g.addFloatingText) g.addFloatingText(boss.x, boss.y - 54, 'TEMPORAL REWIND!', c.cfg.waveColor || '#f5b041');
      }
    } else if (twist === 'obsidian_meteor') {
      if (c.meteor) {
        c.meteor.t -= dt;
        if (c.meteor.t <= 0) {
          if (Math.abs(p.x - c.meteor.x) < 30 && p.y > 530) g.hurtPlayer(p.x < c.meteor.x ? -1 : 1);
          burst(g, c.meteor.x, 595, '#ff5277', 5);
          c.meteor = null;
        }
      } else if (c.bossCd <= 0) {
        c.bossCd = 4.2;
        c.meteor = { x: p.x, t: 1.0 };
      }
    } else if (twist === 'ash_halves') {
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
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 58, c.bossPhase === 0 ? 'ASH STORM LEFT! Move Right!' : 'ASH STORM RIGHT! Move Left!', '#d580ff');
      }
    } else if (twist === 'twin_columns' && c.bossCd <= 0) {
      c.bossCd = 5.4;
      c.bolts.push({ x: boss.minX + 10, y: 582, vx: 215, vy: 0, life: 2.6, color: '#ff5277' });
      c.bolts.push({ x: boss.maxX - 10, y: 582, vx: -215, vy: 0, life: 2.6, color: '#ff9100' });
    }
  }

  // -----------------------------------------------------------------------
  // WORLD-SPACE & OVERLAY DRAWING (Eco-Safe Flat Fills, Strict Culling)
  // -----------------------------------------------------------------------
  const origDrawWorld = LI.drawWorld;
  LI.drawWorld = function (g, ctx, t) {
    origDrawWorld.call(this, g, ctx, t);
    const c = this.state && this.state._c1315;
    if (!c || !g || !g.level) return;

    const camX = g.camera ? g.camera.x : 0;
    const viewL = camX - 160;
    const viewR = camX + (g.viewW || 1280) + 160;
    const p = g.player;
    const key = typeof g.promptKey === 'function' ? g.promptKey() : '[E]';

    ctx.save();

    // 1. L51 Basalt Cooling Arches
    for (let i = 0; i < c.coolArches.length; i++) {
      const ca = c.coolArches[i];
      if (ca.x + ca.w < viewL || ca.x > viewR) continue;
      ctx.fillStyle = 'rgba(18, 22, 46, 0.9)';
      ctx.fillRect(ca.x, ca.y, ca.w, 10);
      ctx.strokeStyle = '#7cf7ff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ca.x, ca.y, ca.w, 10);
      ctx.fillStyle = 'rgba(124, 247, 255, 0.10)';
      ctx.fillRect(ca.x + 2, ca.y + 10, ca.w - 4, 130);
    }

    // 2. Nodes
    for (let i = 0; i < c.nodes.length; i++) {
      const n = c.nodes[i];
      if (n.x < viewL || n.x > viewR) continue;
      ctx.save();
      ctx.translate(n.x, n.y);
      const col = n.color || '#ffe57f';

      if (n.kind === 'chrono_mirror' || n.kind === 'plasma_gate') {
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 42, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (n.kind === 'sanctuary') {
        ctx.fillStyle = 'rgba(255, 229, 127, 0.12)';
        ctx.strokeStyle = n._cd > 0 ? '#667' : col;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (n._charge > 0) {
          ctx.fillStyle = col;
          ctx.fillRect(-20, -54, 40 * Math.min(1, n._charge / 1.2), 5);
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

    // 3. Hazards
    for (let i = 0; i < c.hazards.length; i++) {
      const hz = c.hazards[i];
      const hx = hz._bx || hz.x || 0;
      if (hx < viewL - 120 || hx > viewR + 120) continue;

      if (hz.kind === 'steam_jet' || hz.kind === 'sky_lance') {
        if (hz._state === 'warn') {
          ctx.strokeStyle = '#ffe57f';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.moveTo(hz.x, hz.yTop); ctx.lineTo(hz.x, hz.yBot); ctx.stroke();
          ctx.setLineDash([]);
        } else if (hz._state === 'fire') {
          ctx.strokeStyle = hz.color || '#f5b041';
          ctx.lineWidth = 9;
          ctx.beginPath(); ctx.moveTo(hz.x, hz.yTop); ctx.lineTo(hz.x, hz.yBot); ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(hz.x, hz.yTop); ctx.lineTo(hz.x, hz.yBot); ctx.stroke();
        }
      } else if (hz.kind === 'pendulum') {
        const bx = hz._bx || hz.x;
        const by = hz._by || (hz.y + 120);
        ctx.strokeStyle = '#f5b041';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(hz.x, hz.y); ctx.lineTo(bx, by); ctx.stroke();
        ctx.fillStyle = '#ff5277';
        ctx.strokeStyle = '#ffe57f';
        ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (hz.kind === 'defuse_mine' && !hz._popped) {
        const my = hz._cy || hz.y;
        ctx.fillStyle = '#221436';
        ctx.strokeStyle = hz.color || '#f5b041';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(hz.x, my, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (hz.kind === 'shock_ring' && hz._r > 0 && hz._r < 215) {
        ctx.strokeStyle = hz.color || '#7cf7ff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(hz.x, hz.y - 4, hz._r, 10, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (hz.kind === 'bridge_surge') {
        if (hz._state === 'warn' || hz._state === 'hot') {
          ctx.fillStyle = hz._state === 'hot' ? 'rgba(213, 128, 255, 0.65)' : 'rgba(255, 213, 74, 0.30)';
          ctx.fillRect(hz.x, hz.y - 8, hz.w, 10);
        }
      }
    }

    // 4. Active Buff Visuals (Clones / Orbit / Radiance)
    if (p && c.echoTimer > 0) {
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#48c9b0';
      ctx.beginPath(); ctx.arc(p.x - p.facing * 42, p.y - 26, 13, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (p && c.mirageCloneTimer > 0) {
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = '#ffe57f';
      ctx.beginPath(); ctx.arc(p.x - p.facing * 44, p.y - 26, 13, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (p && c.plasmaOrbitTimer > 0) {
      ctx.fillStyle = '#d580ff';
      ctx.strokeStyle = '#ff5277';
      ctx.lineWidth = 1.6;
      for (let s = 0; s < 2; s++) {
        const ang = t * 4.5 + s * Math.PI;
        ctx.beginPath(); ctx.arc(p.x + Math.cos(ang) * 46, (p.y - 24) + Math.sin(ang) * 32, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    if (p && c.radianceTimer > 0) {
      ctx.strokeStyle = 'rgba(124, 247, 255, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y - 24, 36 + Math.sin(t * 5) * 4, 0, Math.PI * 2); ctx.stroke();
    }

    // 5. Boss Arena Objects & Telegraphs
    for (let i = 0; i < c.arenaObjs.length; i++) {
      const ao = c.arenaObjs[i];
      if (ao.x < viewL || ao.x > viewR) continue;
      ctx.fillStyle = ao._lit ? '#ffe57f' : '#21153b';
      ctx.strokeStyle = ao.color || '#7cf7ff';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(ao.x, ao.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (c.bossGhost && c.bossGhost.x >= viewL && c.bossGhost.x <= viewR) {
      ctx.strokeStyle = 'rgba(255, 229, 127, 0.65)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(c.bossGhost.x, c.bossGhost.y, 28, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (c.meteor) {
      ctx.strokeStyle = '#ff5277';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(c.meteor.x, 606, 28, 8, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const boss = getActiveBoss(g);
    if (boss && c.cfg.bossTwist === 'ash_halves' && c.bossTimer > 0) {
      const mid = (boss.minX + boss.maxX) * 0.5;
      const sx = c.bossPhase === 0 ? boss.minX : mid;
      const sw = (boss.maxX - boss.minX) * 0.5;
      ctx.fillStyle = c.bossTimer < 1.8 ? 'rgba(213, 128, 255, 0.45)' : 'rgba(255, 213, 74, 0.22)';
      ctx.fillRect(sx, 582, sw, 28);
    }

    // 6. Custom Bolts
    for (let i = 0; i < c.bolts.length; i++) {
      const b = c.bolts[i];
      if (b.x < viewL || b.x > viewR) continue;
      ctx.fillStyle = b.color || '#ffe57f';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  };

  const origDrawOverlay = LI.drawOverlay;
  LI.drawOverlay = function (g, ctx, w, h, t) {
    origDrawOverlay.call(this, g, ctx, w, h, t);
    const c = this.state && this.state._c1315;
    if (!c || !g || g.mode !== 'playing') return;
    if (c.cfg.thermalPressure && !c.pressureImmune && c.pressure > 5) {
      ctx.save();
      const bx = 12;
      const by = 112;
      ctx.fillStyle = 'rgba(22, 8, 12, 0.88)';
      ctx.strokeStyle = c.pressure > 75 ? '#ff5277' : '#ff9100';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(bx, by, 148, 18, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.pressure > 75 ? '#ff5277' : '#ff9100';
      ctx.fillRect(bx + 4, by + 4, 140 * (c.pressure / 100), 10);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CRUCIBLE HEAT ' + Math.round(c.pressure) + '%', bx + 74, by + 12.5);
      ctx.restore();
    }
  };

  // =======================================================================
  // CHAPTER 13: LEVELS 43-47 (5 DISTINCT CLOCKWORK REALMS)
  // =======================================================================
  reg('level43', {
    extraPlatforms: [
      { x: 1510, y: 465, w: 110, h: 20, style: 'clockwork' },
      { x: 2090, y: 365, w: 120, h: 20, style: 'clockwork' }
    ],
    extraCollectibles: [
      { kind: 'gold', x: 1565, y: 430 },
      { kind: 'gold', x: 2150, y: 330 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Horologist Cog', x: 2120, y: 610,
        color: '#f5b041', robe: '#2b1e10',
        desc: 'Gearsmith! Trade 30G for Brass Gear + 2 Hearts, or equip free Spring-Loaded Boots (+Jump all level).',
        optA: { label: '30G: Gear + 2 Hearts', costGold: 30, giveItem: 'brassGear', heal: 2, toast: '+1 Brass Gear & +2 Hearts!' },
        optB: { label: 'Free Spring Boots', springBoots: true, fullMana: true, toast: 'Spring-Loaded Boots Equipped! +Jump & Mana' }
      }
    ],
    c1315: {
      nodes: [
        { kind: 'wind_key', useKey: true, repeatable: true, name: 'Escapement Wind-Key', x: 1350, y: 380, color: '#f5b041' },
        { kind: 'wind_key', useKey: true, repeatable: true, name: 'Escapement Wind-Key', x: 2050, y: 610, color: '#f5b041' }
      ],
      hazards: [
        { kind: 'steam_jet', x: 1780, yTop: 385, yBot: 610, color: '#f5b041', offset: 0.4 },
        { kind: 'steam_jet', x: 2475, yTop: 265, yBot: 470, color: '#48c9b0', offset: 1.8 }
      ],
      bossTwist: 'saw_cogs'
    },
    tutorials: [
      { triggerX: 960, x: 1350, y: 355, tag: 'CADENCE', color: '#f5b041', title: 'Escapement Wind-Keys', sub: 'Tap [E] for 16s Clockwork Cadence: auto-firing brass cogs, +4 Dmg & +20G per kill!' },
      { triggerX: 1580, x: 1780, y: 475, tag: 'JETS', color: '#48c9b0', title: 'Steam-Piston Jets & Saw-Cogs', sub: 'Step off yellow telegraph lines—and hop Chronos-V bouncing Brass Saw-Cogs!' },
      { triggerX: 1920, x: 2120, y: 580, tag: 'SMITH', color: '#ffd54a', title: 'Horologist Cog', sub: 'Tap [E] for Brass Gear + Heal, or free Spring-Loaded Boots for higher leaps!' }
    ]
  });

  reg('level44', {
    extraPlatforms: [
      { x: 1440, y: 325, w: 115, h: 20, style: 'clockwork' },
      { x: 2060, y: 335, w: 120, h: 20, style: 'clockwork' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Pendulum-Keeper Tick', x: 1210, y: 390,
        color: '#5dade2', robe: '#16243b', duration: 15, rewardGold: 80, rewardDiamonds: 3, rewardWard: 2,
        rings: [{ x: 1495, y: 290 }, { x: 1850, y: 230 }, { x: 2120, y: 300 }],
        startToast: 'Chime all 3 Pendulum Bells in 15s!'
      }
    ],
    c1315: {
      nodes: [
        { kind: 'metronome', useKey: true, repeatable: true, name: 'Metronome (Allegro / Adagio)', x: 410, y: 610, color: '#5dade2' },
        { kind: 'metronome', useKey: true, repeatable: true, name: 'Metronome (Allegro / Adagio)', x: 1325, y: 390, color: '#f5b041' },
        { kind: 'metronome', useKey: true, repeatable: true, name: 'Metronome (Allegro / Adagio)', x: 2010, y: 580, color: '#5dade2' }
      ],
      hazards: [
        { kind: 'pendulum', x: 960, y: 300, len: 140, spd: 1.8, offset: 0.2 },
        { kind: 'pendulum', x: 1850, y: 395, len: 145, spd: 2.0, offset: 1.5 }
      ],
      bossTwist: 'alt_waves',
      waveColor: '#5dade2'
    },
    tutorials: [
      { triggerX: 250, x: 410, y: 580, tag: 'TEMPO', color: '#5dade2', title: 'Pendulum Metronomes', sub: 'Shoot or tap [E] to toggle Allegro (+32% Speed) vs. Adagio (Shield & Slows Bolts 70%)!' },
      { triggerX: 780, x: 960, y: 410, tag: 'BLADES', color: '#ff5277', title: 'Swinging Pendulum Blades', sub: 'Time your jump as the crimson pendulum bob swings away!' },
      { triggerX: 1050, x: 1210, y: 365, tag: 'RELAY', color: '#ffd54a', title: 'Pendulum-Keeper Tick Relay', sub: 'Tap [E] to tag 3 upper Chimes in 15s for +80G, +3D & 2-Hit Brass Ward!' }
    ]
  });

  reg('level45', {
    extraPlatforms: [
      { x: 1410, y: 315, w: 115, h: 20, style: 'clockwork' },
      { x: 2060, y: 340, w: 120, h: 20, style: 'clockwork' }
    ],
    relays: [
      { x: 865, y: 420 },
      { x: 1840, y: 220 },
      { x: 2435, y: 405 }
    ],
    interactives: [
      {
        kind: 'choice', name: 'Mainspring Tension Coil', x: 865, y: 460, color: '#48c9b0',
        desc: 'Vault Coil: Spend 40G for 50s Overwound Fury (+5 Dmg, Twin Pierce & 2-Hit Ward), or free Oil & Repair.',
        optA: {
          label: '40G: Overwound Fury', costGold: 40, wardHits: 2,
          buff: { label: 'OVERWOUND FURY', color: '#48c9b0', duration: 50, spellDmgBonus: 5, twinBolts: true, pierceBolts: true, toast: 'OVERWOUND FURY! +5 Dmg, Twin Pierce & Ward!' }
        },
        optB: { label: 'Free Oil & Repair', heal: 3, fullMana: true, toast: 'Oil & Repair: +3 Hearts & Full Mana!' }
      },
      {
        kind: 'choice', visual: 'npc', name: 'Vault-Locksmith Merek', x: 1730, y: 580,
        color: '#f5b041', robe: '#261b12',
        desc: 'Clockwork Riddle: "I have two hands and a face, yet never hold a sword or smile. What am I?"',
        optA: { label: 'A Clock', giveDiamonds: 3, giveGold: 70, fullRestore: true, toast: 'Master Locksmith! +3D, +70G & Full Restore!' },
        optB: { label: 'A Golem', shield: true, giveGold: 30, toast: 'Take a Frost Shield & +30G!' }
      }
    ],
    hazards: [
      { kind: 'press', x: 1640, yTop: 440, yBot: 580, offset: 0.4 },
      { kind: 'press', x: 1990, yTop: 440, yBot: 580, offset: 1.9 }
    ],
    c1315: {
      arenaObjs: [
        { x: 2910, y: 465, color: '#48c9b0' },
        { x: 3360, y: 465, color: '#48c9b0' }
      ],
      bossTwist: 'multi_nodes',
      breakMsg: 'MAINSPRING SNAPPED!',
      breakColor: '#48c9b0'
    },
    tutorials: [
      { triggerX: 680, x: 865, y: 435, tag: 'COIL', color: '#48c9b0', title: 'Mainspring Tension Coil', sub: 'Tap [E] to trade 40G for 50s +5 Dmg Twin Pierce & Ward—or tag 3 purple Gear-Locks!' },
      { triggerX: 1540, x: 1730, y: 550, tag: 'RIDDLE', color: '#f5b041', title: 'Vault-Locksmith Merek', sub: 'Dodge Crusher Presses & tap [E] for the Clockwork Riddle (+3D & Full Restore)!' },
      { triggerX: 2680, x: 2910, y: 465, tag: 'BOSS TWIST', color: '#48c9b0', title: 'Snap 2 Tension Anchors', sub: 'Shoot both teal arena coils to stagger Aethel-Gear for 4.2s + 14% HP!' }
    ]
  });

  reg('level46', {
    extraPlatforms: [
      { x: 1430, y: 315, w: 115, h: 20, style: 'clockwork' },
      { x: 2070, y: 335, w: 120, h: 20, style: 'clockwork' }
    ],
    extraCollectibles: [
      { kind: 'diamond', x: 2130, y: 298 }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'rings', name: 'Time-Warden Sybil', x: 1740, y: 580,
        color: '#f5b041', robe: '#1c2436', duration: 12, rewardGold: 85, rewardDiamonds: 3, rewardWard: 2,
        startToast: 'Dodge falling Ticking Rings for 12s!'
      }
    ],
    c1315: {
      nodes: [
        { kind: 'chrono_mirror', name: 'Chrono-Mirror Portal', x: 420, y: 560, color: '#48c9b0' },
        { kind: 'chrono_mirror', name: 'Chrono-Mirror Portal', x: 1300, y: 330, color: '#48c9b0' },
        { kind: 'chrono_mirror', name: 'Chrono-Mirror Portal', x: 2020, y: 530, color: '#48c9b0' }
      ],
      hazards: [
        { kind: 'defuse_mine', x: 960, y: 410, gold: 15, color: '#f5b041', offset: 0 },
        { kind: 'defuse_mine', x: 1560, y: 455, gold: 15, color: '#48c9b0', offset: 1.2 },
        { kind: 'defuse_mine', x: 2240, y: 405, gold: 15, color: '#f5b041', offset: 2.1 }
      ],
      bossTwist: 'rewind_waves',
      waveColor: '#f5b041'
    },
    tutorials: [
      { triggerX: 250, x: 420, y: 560, tag: 'ECHO', color: '#48c9b0', title: 'Chrono-Mirror Portals', sub: 'Pass through for a 16s Afterimage Echo firing piercing cyan lances + 22% speed!' },
      { triggerX: 780, x: 960, y: 410, tag: 'BOMBS', color: '#f5b041', title: 'Defuse Ticking Time-Bombs', sub: 'Shoot floating mines to defuse them for +30 Mana & +15G!' },
      { triggerX: 1550, x: 1740, y: 550, tag: 'TRIAL', color: '#ffd54a', title: 'Time-Warden Sybil Trial', sub: 'Tap [E] to survive 12s of Ticking Rings for +85G, +3D & 2-Hit Chrono Ward!' }
    ]
  });

  reg('level47', {
    extraPlatforms: [
      { x: 1430, y: 295, w: 115, h: 20, style: 'clockwork' },
      { x: 2070, y: 325, w: 120, h: 20, style: 'clockwork' },
      { x: 2960, y: 475, w: 125, h: 20, style: 'clockwork' },
      { x: 3360, y: 475, w: 125, h: 20, style: 'clockwork' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'arena', name: 'Master Horologist Archon', x: 1720, y: 580,
        color: '#76d7c4', robe: '#182b30', duration: 18, rewardGold: 95, rewardDiamonds: 3, rewardWard: 2,
        startToast: 'MINI-ARENA: Defeat 4 Clockwork Drones in 18s!'
      }
    ],
    c1315: {
      nodes: [
        { kind: 'sanctuary', name: 'Horologium Dial', x: 1235, y: 345, color: '#76d7c4', buffLabel: 'GRAND ALIGNMENT', dmgBonus: 4, toast: 'GRAND ALIGNMENT! 0 Mana, Twin & +4 Dmg' },
        { kind: 'sanctuary', name: 'Horologium Dial', x: 1990, y: 545, color: '#76d7c4', buffLabel: 'GRAND ALIGNMENT', dmgBonus: 4, toast: 'GRAND ALIGNMENT! 0 Mana, Twin & +4 Dmg' },
        { kind: 'sanctuary', name: 'Horologium Dial', x: 2890, y: 575, color: '#76d7c4', buffLabel: 'GRAND ALIGNMENT', dmgBonus: 4, toast: 'GRAND ALIGNMENT! 0 Mana, Twin & +4 Dmg' }
      ],
      hazards: [
        { kind: 'shock_ring', x: 875, y: 485, color: '#76d7c4', offset: 0.4 },
        { kind: 'shock_ring', x: 1840, y: 580, color: '#f5b041', offset: 1.8 }
      ],
      arenaObjs: [
        { x: 2990, y: 415, color: '#76d7c4' },
        { x: 3240, y: 375, color: '#f5b041' },
        { x: 3450, y: 415, color: '#76d7c4' }
      ],
      bossTwist: 'multi_nodes',
      breakPct: 0.15,
      breakStun: 4.5,
      fullManaOnBreak: true,
      breakMsg: 'HOROLOGIUM UNWOUND!',
      breakColor: '#76d7c4'
    },
    tutorials: [
      { triggerX: 1000, x: 1235, y: 345, tag: 'DIAL', color: '#76d7c4', title: 'Horologium Dial Sanctuaries', sub: 'Stand inside 1.2s for 14s Grand Alignment: Zero Mana, +4 Dmg, Twin & 2x Strike CD!' },
      { triggerX: 1520, x: 1720, y: 550, tag: 'ARENA', color: '#f5b041', title: 'Archon Clockwork Arena', sub: 'Hop Shock Rings & tap [E] for 4 drones awarding +95G, +3D & Horologium Aegis!' },
      { triggerX: 2710, x: 3240, y: 375, tag: 'BOSS TWIST', color: '#76d7c4', title: 'Shatter 3 Master Cog-Seals', sub: 'Use the arena perches to break all 3 seals and stun Kronos-Prime for 4.5s!' }
    ]
  });

  // =======================================================================
  // CHAPTER 14: LEVELS 48-52 (5 DISTINCT CALDERA REALMS)
  // =======================================================================
  reg('level48', {
    extraPlatforms: [
      { x: 1520, y: 465, w: 110, h: 20, style: 'caldera' },
      { x: 2110, y: 365, w: 120, h: 20, style: 'caldera' }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Ash-Forger Kaelis', x: 2140, y: 610,
        color: '#ff5277', robe: '#2b0d18',
        desc: 'Caldera smith! Trade 35G for Obsidian Glass + 3 Hearts, or take a free Basalt Mantle (Shield + 1-Hit Ward).',
        optA: { label: '35G: Glass + 3 Hearts', costGold: 35, giveItem: 'obsidianGlass', heal: 3, toast: '+1 Obsidian Glass & +3 Hearts!' },
        optB: { label: 'Free Basalt Mantle', shield: true, wardHits: 1, fullMana: true, toast: 'Basalt Mantle: Shield + 1-Hit Ward + Mana!' }
      }
    ],
    c1315: {
      nodes: [
        { kind: 'magma_forge', useKey: true, repeatable: true, name: 'Magma-Quench Forge', x: 1360, y: 380, color: '#ff5277' },
        { kind: 'magma_forge', useKey: true, repeatable: true, name: 'Magma-Quench Forge', x: 2060, y: 610, color: '#ff5277' }
      ],
      hazards: [
        { kind: 'steam_jet', x: 1800, yTop: 385, yBot: 610, color: '#ff5277', offset: 0.4 },
        { kind: 'steam_jet', x: 2500, yTop: 265, yBot: 470, color: '#ff9100', offset: 1.9 }
      ],
      bossTwist: 'obsidian_meteor'
    },
    tutorials: [
      { triggerX: 960, x: 1360, y: 355, tag: 'FORGE', color: '#ff5277', title: 'Magma-Quench Forges', sub: 'Tap [E] for 16s Obsidian Edge: +4 Dmg, 3-Way Volcanic Fan & 1-Hit Lava Grace!' },
      { triggerX: 1600, x: 1800, y: 475, tag: 'PLUMES', color: '#ff9100', title: 'Magma Plumes & Meteors', sub: 'Avoid erupting columns—and step off red target rings during Ignis-Vex!' },
      { triggerX: 1940, x: 2140, y: 580, tag: 'FORGER', color: '#ffd54a', title: 'Ash-Forger Kaelis', sub: 'Tap [E] for Obsidian Glass + 3 Hearts, or a free Basalt Mantle (Shield + Ward).' }
    ]
  });

  reg('level49', {
    extraPlatforms: [
      { x: 1450, y: 325, w: 115, h: 20, style: 'caldera' },
      { x: 2080, y: 335, w: 120, h: 20, style: 'caldera' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Bridge-Runner Varek', x: 1220, y: 390,
        color: '#d580ff', robe: '#261133', duration: 15, rewardGold: 90, rewardDiamonds: 3, rewardWard: 2,
        rings: [{ x: 1505, y: 290 }, { x: 1860, y: 230 }, { x: 2140, y: 300 }],
        startToast: 'Sprint through all 3 Basalt Beacons in 15s!'
      }
    ],
    c1315: {
      nodes: [
        { kind: 'plasma_gate', name: 'Plasma Capacitor Gate', x: 420, y: 560, color: '#d580ff' },
        { kind: 'plasma_gate', name: 'Plasma Capacitor Gate', x: 1330, y: 340, color: '#d580ff' },
        { kind: 'plasma_gate', name: 'Plasma Capacitor Gate', x: 2020, y: 530, color: '#d580ff' }
      ],
      hazards: [
        { kind: 'bridge_surge', x: 1660, y: 580, w: 220, offset: 0.4 },
        { kind: 'bridge_surge', x: 2350, y: 460, w: 210, offset: 1.8 }
      ],
      bossTwist: 'ash_halves'
    },
    tutorials: [
      { triggerX: 250, x: 420, y: 560, tag: 'ORBIT', color: '#d580ff', title: 'Plasma Capacitor Gates', sub: 'Pass through for 16s Plasma Arc Orbit: 2 orbs slice foes & vaporize enemy shots!' },
      { triggerX: 1050, x: 1220, y: 365, tag: 'RELAY', color: '#ffd54a', title: 'Varek 3-Beacon Relay', sub: 'Hop charged Plasma Bridges—tap [E] to race 3 beacons for +90G, +3D & Ward!' },
      { triggerX: 2700, x: 3180, y: 580, tag: 'BOSS TWIST', color: '#d580ff', title: 'Pyra-Null Ash-Storm Halves', sub: 'Watch the yellow floor glow and move to the safe half of the bridge!' }
    ]
  });

  reg('level50', {
    extraPlatforms: [
      { x: 1430, y: 315, w: 115, h: 20, style: 'caldera' },
      { x: 2090, y: 340, w: 120, h: 20, style: 'caldera' }
    ],
    relays: [
      { x: 875, y: 420 },
      { x: 1860, y: 220 },
      { x: 2455, y: 405 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Gem-Cutter Orla', x: 1750, y: 580,
        color: '#ff9100', robe: '#301410',
        desc: 'Caldera Riddle: "Formed when volcanic lava cools almost instantly into glossy dark blades—what rock am I?"',
        optA: { label: 'Obsidian', giveDiamonds: 3, giveGold: 80, fullRestore: true, toast: 'Sharp mind! +3D, +80G & Full Restore!' },
        optB: { label: 'Limestone', shield: true, giveGold: 35, toast: 'Take a Frost Shield & +35G!' }
      }
    ],
    hazards: [
      { kind: 'laser_sweep', x: 1030, y: 295, len: 185, offset: 0.4 },
      { kind: 'tracksaw', x1: 1650, x2: 2060, y: 566, spd: 1.7 }
    ],
    c1315: {
      nodes: [
        { kind: 'ruby_prism', useKey: true, repeatable: true, name: 'Ruby Prism (Fury / Ward)', x: 410, y: 610, color: '#ff5277' },
        { kind: 'ruby_prism', useKey: true, repeatable: true, name: 'Ruby Prism (Fury / Ward)', x: 1230, y: 350, color: '#ff5277' },
        { kind: 'ruby_prism', useKey: true, repeatable: true, name: 'Ruby Prism (Fury / Ward)', x: 2040, y: 580, color: '#d580ff' }
      ],
      arenaObjs: [
        { x: 2940, y: 465, color: '#ff9100' },
        { x: 3410, y: 465, color: '#ff9100' }
      ],
      bossTwist: 'multi_nodes',
      breakMsg: 'MOLTEN CORE CRACKED!',
      breakColor: '#ff9100'
    },
    tutorials: [
      { triggerX: 250, x: 410, y: 580, tag: 'PRISM', color: '#ff5277', title: 'Ruby Resonance Prisms', sub: 'Shoot or tap [E] to toggle Crimson Fury (+5 Dmg) vs. Violet Ward (Shield + Regen)!' },
      { triggerX: 1550, x: 1750, y: 550, tag: 'RIDDLE', color: '#ff9100', title: 'Gem-Cutter Orla & Ruby Plates', sub: 'Tap [E] for the Caldera Riddle—and tag 3 purple Crystal Plates for extra Diamonds!' },
      { triggerX: 2700, x: 2940, y: 465, tag: 'BOSS TWIST', color: '#ff9100', title: 'Crack 2 Molten Core Pillars', sub: 'Shoot both arena core orbs to stagger Vulcan-X for 4.2s + 14% HP!' }
    ]
  });

  reg('level51', {
    extraPlatforms: [
      { x: 1450, y: 315, w: 115, h: 20, style: 'caldera' },
      { x: 2090, y: 335, w: 120, h: 20, style: 'caldera' }
    ],
    interactives: [
      {
        kind: 'choice', name: 'Crucible Bloodstone Altar', x: 1310, y: 380, color: '#ff5277',
        desc: 'Crucible Pact: Spend 45G for 55s Overburn (+6 Dmg, Pierce, Speed & 2-Hit Ward), or free Ember Mend.',
        optA: {
          label: '45G: Crucible Overburn', costGold: 45, wardHits: 2,
          buff: { label: 'CRUCIBLE OVERBURN', color: '#ff5277', duration: 55, spellDmgBonus: 6, pierceBolts: true, speedMult: 1.24, toast: 'OVERBURN! +6 Dmg, Pierce, Speed & Ward!' }
        },
        optB: { label: 'Free Ember Mend', heal: 4, fullMana: true, toast: 'Ember Mend: +4 Hearts & Full Mana!' }
      },
      {
        kind: 'trial', visual: 'npc', trialMode: 'rings', name: 'Crucible-Champion Drax', x: 1760, y: 580,
        color: '#ff9100', robe: '#301018', duration: 12, rewardGold: 95, rewardDiamonds: 3, rewardWard: 2,
        startToast: 'Dodge falling Lava Rings for 12s for Heat Immunity!'
      }
    ],
    c1315: {
      thermalPressure: true,
      coolArches: [
        { x: 1185, y: 265, w: 115 },
        { x: 1620, y: 460, w: 135 },
        { x: 2860, y: 485, w: 135 }
      ],
      bossTwist: 'twin_columns'
    },
    tutorials: [
      { triggerX: 700, x: 1240, y: 295, tag: 'HEAT', color: '#ff9100', title: 'Crucible Heat & Cooling Arches', sub: 'Pause under cyan Basalt Arches to cool down—or clear Drax Trial for Heat Immunity!' },
      { triggerX: 1100, x: 1310, y: 355, tag: 'ALTAR', color: '#ff5277', title: 'Crucible Bloodstone Altar', sub: 'Tap [E] to trade 45G for 55s Overburn (+6 Dmg & Ward) or free +4 Hearts!' },
      { triggerX: 1580, x: 1760, y: 550, tag: 'TRIAL', color: '#ffd54a', title: 'Champion Drax Survival Trial', sub: 'Tap [E] to dodge Lava Rings for 12s for Heat Immunity, +95G, +3D & Ward!' }
    ]
  });

  reg('level52', {
    extraPlatforms: [
      { x: 1450, y: 295, w: 115, h: 20, style: 'caldera' },
      { x: 2100, y: 325, w: 120, h: 20, style: 'caldera' },
      { x: 3000, y: 475, w: 125, h: 20, style: 'caldera' },
      { x: 3420, y: 475, w: 125, h: 20, style: 'caldera' }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'arena', name: 'Flame-Valkyrie Ignia', x: 1750, y: 580,
        color: '#ff6e40', robe: '#301014', duration: 18, rewardGold: 110, rewardDiamonds: 4, rewardWard: 2,
        startToast: 'MINI-ARENA: Defeat 4 Plasma Drones in 18s!'
      }
    ],
    c1315: {
      nodes: [
        { kind: 'sanctuary', name: 'Throne-Fire Brazier', x: 1250, y: 345, color: '#ff6e40', buffLabel: 'SOVEREIGN FLAME', dmgBonus: 5, toast: 'SOVEREIGN FLAME! 0 Mana, Twin & +5 Dmg' },
        { kind: 'sanctuary', name: 'Throne-Fire Brazier', x: 2020, y: 545, color: '#ff6e40', buffLabel: 'SOVEREIGN FLAME', dmgBonus: 5, toast: 'SOVEREIGN FLAME! 0 Mana, Twin & +5 Dmg' },
        { kind: 'sanctuary', name: 'Throne-Fire Brazier', x: 2940, y: 575, color: '#ff6e40', buffLabel: 'SOVEREIGN FLAME', dmgBonus: 5, toast: 'SOVEREIGN FLAME! 0 Mana, Twin & +5 Dmg' }
      ],
      hazards: [
        { kind: 'shock_ring', x: 885, y: 485, color: '#ff5277', offset: 0.4 },
        { kind: 'shock_ring', x: 1880, y: 580, color: '#ff9100', offset: 1.8 }
      ],
      arenaObjs: [
        { x: 3030, y: 415, color: '#ff5277' },
        { x: 3290, y: 375, color: '#ff9100' },
        { x: 3510, y: 415, color: '#ff5277' }
      ],
      bossTwist: 'multi_nodes',
      breakPct: 0.15,
      breakStun: 4.5,
      fullManaOnBreak: true,
      breakMsg: 'OBSIDIAN CROWN SHATTERED!',
      breakColor: '#ff6e40'
    },
    tutorials: [
      { triggerX: 1020, x: 1250, y: 345, tag: 'BRAZIER', color: '#ff6e40', title: 'Throne-Fire Braziers', sub: 'Stand inside 1.2s for 14s Sovereign Flame: Zero Mana, +5 Dmg, Twin & 2x Strike CD!' },
      { triggerX: 1550, x: 1750, y: 550, tag: 'ARENA', color: '#ffd54a', title: 'Flame-Valkyrie Ignia Arena', sub: 'Hop Caldera Rings & tap [E] for 4 drones awarding +110G, +4D & Throne Aegis!' },
      { triggerX: 2760, x: 3290, y: 375, tag: 'BOSS TWIST', color: '#ff6e40', title: 'Shatter 3 Obsidian Seals', sub: 'Use the arena perches to shoot all 3 seals and stagger Surtur-Prime!' }
    ]
  });

  // =======================================================================
  // CHAPTER 15: LEVELS 53-57 (FINAL 5 ZENITH REALMS)
  // =======================================================================
  reg('level53', {
    extraPlatforms: [
      { x: 1540, y: 465, w: 110, h: 20, style: 'astralzenith' },
      { x: 2130, y: 365, w: 120, h: 20, style: 'astralzenith' }
    ],
    extraCollectibles: [
      { kind: 'gold', x: 1595, y: 430 },
      { kind: 'gold', x: 2190, y: 330 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Star-Pilot Lyraen', x: 2160, y: 610,
        color: '#7cf7ff', robe: '#121a45',
        desc: 'Zenith navigator! Trade 40G for Astral Essence + 3 Hearts, or take a free Starlight Revive (1 lethal-hit save).',
        optA: { label: '40G: Essence + 3 Hearts', costGold: 40, giveItem: 'astralEssence', heal: 3, toast: '+1 Astral Essence & +3 Hearts!' },
        optB: { label: 'Free Starlight Revive', starRevive: true, fullMana: true, toast: 'Starlight Revive Armed! 1 Lethal-Hit Save + Mana' }
      }
    ],
    c1315: {
      nodes: [
        { kind: 'star_font', useKey: true, repeatable: true, name: 'Starlight Well-Font', x: 1370, y: 380, color: '#7cf7ff' },
        { kind: 'star_font', useKey: true, repeatable: true, name: 'Starlight Well-Font', x: 2080, y: 610, color: '#7cf7ff' }
      ],
      hazards: [
        { kind: 'sky_lance', x: 1820, yTop: 375, yBot: 610, color: '#7cf7ff', offset: 0.4 },
        { kind: 'sky_lance', x: 2530, yTop: 265, yBot: 470, color: '#ffe57f', offset: 1.9 }
      ],
      bossTwist: 'alt_waves',
      waveColor: '#7cf7ff'
    },
    tutorials: [
      { triggerX: 960, x: 1370, y: 355, tag: 'FONT', color: '#7cf7ff', title: 'Starlight Well-Fonts', sub: 'Tap [E] for +2 Hearts, +5 Dmg & 16s Celestial Radiance clearing nearby enemy shots!' },
      { triggerX: 1620, x: 1820, y: 475, tag: 'LANCES', color: '#ffe57f', title: 'Falling Star-Lances', sub: 'Step past dashed gold vertical shafts—and jump Aetherion Horizon Waves!' },
      { triggerX: 1960, x: 2160, y: 580, tag: 'PILOT', color: '#7cf7ff', title: 'Star-Pilot Lyraen', sub: 'Tap [E] for Astral Essence + Heal, or a free 1-time Starlight Revive!' }
    ]
  });

  reg('level54', {
    extraPlatforms: [
      { x: 1470, y: 325, w: 115, h: 20, style: 'astralzenith' },
      { x: 2110, y: 335, w: 120, h: 20, style: 'astralzenith' }
    ],
    extraCollectibles: [
      { kind: 'diamond', x: 2170, y: 298 }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Vault-Keeper Celestia', x: 1230, y: 390,
        color: '#ffe57f', robe: '#1d1447', duration: 15, rewardGold: 100, rewardDiamonds: 3, rewardWard: 2,
        rings: [{ x: 1525, y: 290 }, { x: 1875, y: 230 }, { x: 2170, y: 300 }],
        startToast: 'Tag all 3 Prism Stars in 15s!'
      }
    ],
    hazards: [
      { kind: 'laser_sweep', x: 1010, y: 305, len: 185, offset: 0.4 },
      { kind: 'laser_sweep', x: 2180, y: 340, len: 185, offset: 1.8 }
    ],
    c1315: {
      nodes: [
        { kind: 'prism_conduit', useKey: true, repeatable: true, name: 'Prism-Mirror Conduit', x: 420, y: 610, color: '#ffe57f' },
        { kind: 'prism_conduit', useKey: true, repeatable: true, name: 'Prism-Mirror Conduit', x: 1340, y: 390, color: '#ffe57f' },
        { kind: 'prism_conduit', useKey: true, repeatable: true, name: 'Prism-Mirror Conduit', x: 2040, y: 580, color: '#ffe57f' }
      ],
      hazards: [
        { kind: 'defuse_mine', x: 960, y: 410, gold: 20, color: '#ff85d0', offset: 0 },
        { kind: 'defuse_mine', x: 1740, y: 455, gold: 20, color: '#7cf7ff', offset: 1.4 }
      ],
      arenaObjs: [
        { x: 2970, y: 465, color: '#ffe57f' },
        { x: 3450, y: 465, color: '#ffe57f' }
      ],
      bossTwist: 'multi_nodes',
      breakMsg: 'PRISM SHARDS SHATTERED!',
      breakColor: '#ffe57f'
    },
    tutorials: [
      { triggerX: 250, x: 420, y: 580, tag: 'MIRAGE', color: '#ffe57f', title: 'Prism-Mirror Conduits', sub: 'Shoot or tap [E] for 16s Prismatic Mirage: Golden Clone echoes piercing bolts + Speed!' },
      { triggerX: 1060, x: 1230, y: 365, tag: 'RELAY', color: '#7cf7ff', title: 'Celestia 3-Star Relay', sub: 'Pop Star-Mines for +30 Mana & +20G—tap [E] to race 3 stars for +100G, +3D & Ward!' },
      { triggerX: 2740, x: 2970, y: 465, tag: 'BOSS TWIST', color: '#ffe57f', title: 'Shatter 2 Prism Shards', sub: 'Shoot both golden arena shards to stagger Valkyra-Prime for 4.2s + 14% HP!' }
    ]
  });

  reg('level55', {
    extraPlatforms: [
      { x: 1450, y: 315, w: 115, h: 20, style: 'astralzenith' },
      { x: 2110, y: 340, w: 120, h: 20, style: 'astralzenith' }
    ],
    relays: [
      { x: 885, y: 420 },
      { x: 1880, y: 220 },
      { x: 2485, y: 405 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Aeon-Sage Thalor', x: 1760, y: 580,
        color: '#ff85d0', robe: '#1a1442',
        desc: 'Eternity Riddle: "What flies forever without wings, never turns back, and ages every star?"',
        optA: { label: 'Time', giveDiamonds: 4, giveGold: 100, fullRestore: true, toast: 'Timeless Wisdom! +4D, +100G & Full Restore!' },
        optB: { label: 'Light', shield: true, giveGold: 45, toast: 'Take a Frost Shield & +45G!' }
      }
    ],
    hazards: [
      { kind: 'vortex', x: 1020, y: 410 },
      { kind: 'turret', x: 1380, y: 350, offset: 0.4 },
      { kind: 'turret', x: 2050, y: 580, offset: 1.6 }
    ],
    c1315: {
      nodes: [
        { kind: 'aeon_dial', useKey: true, repeatable: true, name: 'Eternity Dial (Haste / Stillness)', x: 410, y: 610, color: '#ffe57f' },
        { kind: 'aeon_dial', useKey: true, repeatable: true, name: 'Eternity Dial (Haste / Stillness)', x: 1240, y: 350, color: '#ffe57f' },
        { kind: 'aeon_dial', useKey: true, repeatable: true, name: 'Eternity Dial (Haste / Stillness)', x: 2020, y: 580, color: '#7cf7ff' }
      ],
      bossTwist: 'rewind_waves',
      waveColor: '#ff85d0'
    },
    tutorials: [
      { triggerX: 250, x: 410, y: 580, tag: 'AEON', color: '#ffe57f', title: 'Eternity Hourglass Dials', sub: 'Shoot or tap [E] to toggle Aeon Haste (+35% Spd, +5 Dmg & Air-Jump) vs. Stillness (Slows 75% + Heal)!' },
      { triggerX: 1560, x: 1760, y: 550, tag: 'RIDDLE', color: '#ff85d0', title: 'Aeon-Sage Thalor & Sigils', sub: 'Tap [E] for the Eternity Riddle—and touch all 3 purple Sigil Plates for extra Diamonds!' },
      { triggerX: 2740, x: 3260, y: 540, tag: 'BOSS TWIST', color: '#ff85d0', title: 'Chronos-Omega Rewind', sub: 'Watch the dashed ghost silhouette where Chronos-Omega rewinds and emits twin shockwaves!' }
    ]
  });

  reg('level56', {
    extraPlatforms: [
      { x: 1470, y: 315, w: 115, h: 20, style: 'astralzenith' },
      { x: 2130, y: 335, w: 120, h: 20, style: 'astralzenith' }
    ],
    interactives: [
      {
        kind: 'choice', name: 'Spire Ascension Altar', x: 1330, y: 380, color: '#7cf7ff',
        desc: 'Spire Pact: Spend 50G for 60s Infinite Ascendancy (+7 Dmg, Twin Pierce & 3-Hit Ward), or free Celestial Grace.',
        optA: {
          label: '50G: Infinite Ascendancy', costGold: 50, wardHits: 3,
          buff: { label: 'INFINITE ASCENDANCY', color: '#7cf7ff', duration: 60, spellDmgBonus: 7, twinBolts: true, pierceBolts: true, toast: 'ASCENDANCY! +7 Dmg, Twin Pierce & 3-Hit Ward!' }
        },
        optB: { label: 'Free Celestial Grace', fullRestore: true, shield: true, toast: 'Celestial Grace: Full HP, Mana & Shield!' }
      },
      {
        kind: 'trial', visual: 'npc', trialMode: 'rings', name: 'Spire-Duelist Orion', x: 1780, y: 580,
        color: '#ffe57f', robe: '#161b47', duration: 12, rewardGold: 110, rewardDiamonds: 3, rewardWard: 3,
        startToast: 'Dodge falling Starfall Rings for 12s!'
      }
    ],
    c1315: {
      hazards: [
        { kind: 'sky_lance', x: 960, yTop: 260, yBot: 485, color: '#7cf7ff', offset: 0.3 },
        { kind: 'sky_lance', x: 1960, yTop: 340, yBot: 580, color: '#ffe57f', offset: 1.5 },
        { kind: 'sky_lance', x: 2520, yTop: 245, yBot: 460, color: '#ff85d0', offset: 2.3 }
      ],
      arenaObjs: [
        { x: 3010, y: 465, color: '#7cf7ff' },
        { x: 3500, y: 465, color: '#ffe57f' }
      ],
      bossTwist: 'multi_nodes',
      breakMsg: 'TWIN STARS ECLIPSED!',
      breakColor: '#7cf7ff'
    },
    tutorials: [
      { triggerX: 1120, x: 1330, y: 355, tag: 'ALTAR', color: '#7cf7ff', title: 'Spire Ascension Altar', sub: 'Tap [E] to trade 50G for 60s +7 Dmg Twin Pierce & 3-Hit Ward, or free Full Restore!' },
      { triggerX: 1580, x: 1780, y: 550, tag: 'DUEL', color: '#ffe57f', title: 'Spire-Duelist Orion Trial', sub: 'Dodge Sky-Lances & tap [E] to survive 12s of Starfall Rings for +110G & 3-Hit Ward!' },
      { triggerX: 2780, x: 3010, y: 465, tag: 'BOSS TWIST', color: '#7cf7ff', title: 'Shatter 2 Twin-Star Orbs', sub: 'Shoot both glowing arena stars to stun Solis-Aeterna for 4.2s + 14% HP!' }
    ]
  });

  reg('level57', {
    extraPlatforms: [
      { x: 1470, y: 295, w: 115, h: 20, style: 'astralzenith' },
      { x: 2130, y: 325, w: 120, h: 20, style: 'astralzenith' },
      { x: 3040, y: 470, w: 130, h: 20, style: 'astralzenith' },
      { x: 3470, y: 470, w: 130, h: 20, style: 'astralzenith' }
    ],
    overhangs: [
      { x: 1200, y: 275, w: 125 },
      { x: 1740, y: 485, w: 145 },
      { x: 2900, y: 515, w: 140 }
    ],
    solarFlare: true,
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'arena', name: 'First-Keeper Lumina', x: 1760, y: 580,
        color: '#ffffff', robe: '#1c184d', duration: 20, rewardGold: 150, rewardDiamonds: 5, rewardWard: 3,
        startToast: 'FINAL TRIAL: Defeat 4 Zenith Seraph Drones in 20s!'
      }
    ],
    c1315: {
      nodes: [
        { kind: 'sanctuary', name: 'Astral Apex Sanctuary', x: 1265, y: 345, color: '#ffffff', buffLabel: 'APEX SINGULARITY', dmgBonus: 7, dur: 15, heal: 2, pierce: true, toast: 'APEX SINGULARITY! 0 Mana, +7 Dmg, Twin Pierce & +2 Hearts' },
        { kind: 'sanctuary', name: 'Astral Apex Sanctuary', x: 2040, y: 545, color: '#7cf7ff', buffLabel: 'APEX SINGULARITY', dmgBonus: 7, dur: 15, heal: 2, pierce: true, toast: 'APEX SINGULARITY! 0 Mana, +7 Dmg, Twin Pierce & +2 Hearts' },
        { kind: 'sanctuary', name: 'Astral Apex Sanctuary', x: 2970, y: 575, color: '#ffe57f', buffLabel: 'APEX SINGULARITY', dmgBonus: 7, dur: 15, heal: 2, pierce: true, toast: 'APEX SINGULARITY! 0 Mana, +7 Dmg, Twin Pierce & +2 Hearts' }
      ],
      hazards: [
        { kind: 'shock_ring', x: 895, y: 485, color: '#7cf7ff', offset: 0.4 },
        { kind: 'shock_ring', x: 1920, y: 580, color: '#ffe57f', offset: 1.8 }
      ],
      arenaObjs: [
        { x: 3080, y: 410, color: '#7cf7ff' },
        { x: 3340, y: 365, color: '#ffffff' },
        { x: 3560, y: 410, color: '#ffe57f' }
      ],
      bossTwist: 'multi_nodes',
      breakPct: 0.15,
      breakStun: 5.0,
      fullRestoreOnBreak: true,
      breakMsg: 'SOVEREIGN SEALS BROKEN! FULL RESTORE!',
      breakColor: '#ffffff'
    },
    tutorials: [
      { triggerX: 980, x: 1265, y: 345, tag: 'APEX', color: '#ffffff', title: 'Apex Sanctuaries & Astral Flares', sub: 'Stand 1.2s in glowing Sanctuaries for Zero-Mana +7 Dmg—and duck under gold Overhangs on amber Flare warnings!' },
      { triggerX: 1560, x: 1760, y: 550, tag: 'FINAL TRIAL', color: '#ffe57f', title: 'First-Keeper Lumina Arena', sub: 'Tap [E] for the ultimate 4-drone trial awarding +150G, +5D & 3-Hit Apex Aegis!' },
      { triggerX: 2800, x: 3340, y: 365, tag: 'GRAND FINALE', color: '#7cf7ff', title: 'Break 3 Sovereign Apex Seals', sub: 'Use the arena perches to shatter all 3 Seals for 15% HP, 5s Stun & Full Restore!' }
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
  console.log('=== Batch 4 Patch (Final): Chapters 13-15 Level Overhaul (Levels 43-57) ===');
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

  console.log('\nDone!' + (DRY_RUN ? ' Re-run without --dry-run to apply.' : ' All 52 levels (Levels 6-57) are now overhauled!'));
}

run();