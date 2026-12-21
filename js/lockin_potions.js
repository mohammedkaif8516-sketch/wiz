'use strict';

// =========================================================================
// LOCK-IN POTIONS (8 HOMING TARGET-LOCK BREWS, +15% DURATION)
// - Turns your regular Fire button [F] / mobile spell button into 360-deg
//   target-locking homing attacks with flat-stroke battery-friendly reticles.
// - Categorized under 'Lock-In' in Satchel & Recipes + Lyra studio support.
// =========================================================================

(function initLockInPotions() {
  const LOCKIN_DEFS = {
    hawkeyeSeekerBrew: {
      id: 'hawkeyeSeekerBrew',
      buffKey: 'hawkeye',
      name: 'Hawk-Eye Seeker Brew',
      pillLabel: '🎯 Hawk-Eye',
      color: '#ffab40',
      duration: 35,
      range: 420,
      reticle: 'crosshair',
      ingredients: ['fireBlossom', 'fireBlossom', 'stormFeather'],
      cats: ['lockin', 'damage'],
      desc: '35s: Fire button locks onto the nearest foe within 420px for smooth 360-deg homing shots.'
    },
    cryoLockTonic: {
      id: 'cryoLockTonic',
      buffKey: 'cryoLock',
      name: 'Cryo-Lock Tonic',
      pillLabel: '❄ Cryo-Lock',
      color: '#5ef2ff',
      duration: 37,
      range: 450,
      reticle: 'diamond',
      ingredients: ['frostPetal', 'frostPetal', 'stormFeather'],
      cats: ['lockin', 'damage', 'time'],
      desc: '37s: Frost-tipped homing shots curve straight to locked foes and chill-slow them for 2.5s.'
    },
    triLockSalvoElixir: {
      id: 'triLockSalvoElixir',
      buffKey: 'triLock',
      name: 'Tri-Lock Salvo Elixir',
      pillLabel: '🎯 Tri-Lock x3',
      color: '#ff5ca8',
      duration: 32,
      range: 440,
      reticle: 'brackets',
      ingredients: ['fireBlossom', 'fireBlossom', 'frostPetal'],
      cats: ['lockin', 'damage'],
      desc: '32s: Locks onto up to 3 targets at once; every cast fires 3 homing bolts across them (or focuses a boss).'
    },
    briarSnareLockVial: {
      id: 'briarSnareLockVial',
      buffKey: 'briarSnare',
      name: 'Briar-Snare Lock Vial',
      pillLabel: '🌿 Briar-Lock',
      color: '#6eff7a',
      duration: 35,
      range: 430,
      reticle: 'vine',
      ingredients: ['fireBlossom', 'fireBlossom', 'glowmoss'],
      cats: ['lockin', 'damage'],
      desc: '35s: Homing shots snare locked enemies on impact, stunning normal foes (1s) and inflicting 4s poison DoT.'
    },
    skyHunterDraught: {
      id: 'skyHunterDraught',
      buffKey: 'skyHunter',
      name: 'Sky-Hunter Draught',
      pillLabel: '🦅 Sky-Hunter',
      color: '#ff7b54',
      duration: 41,
      range: 620,
      reticle: 'winged',
      ingredients: ['dragonScale', 'fireBlossom', 'stormFeather'],
      cats: ['lockin', 'damage', 'flight'],
      desc: '41s: Massive 620px lock range prioritizing airborne/elevated foes & bosses, +35% bolt speed while flying.'
    },
    phantomPhaseLockBrew: {
      id: 'phantomPhaseLockBrew',
      buffKey: 'phantomLock',
      name: 'Phantom Phase-Lock Brew',
      pillLabel: '👻 Phase-Lock',
      color: '#c77dff',
      duration: 37,
      range: 500,
      reticle: 'crescent',
      ingredients: ['dragonScale', 'frostPetal', 'stormFeather'],
      cats: ['lockin', 'damage', 'transform'],
      desc: '37s: Locks onto foes across platforms or ceilings; homing shots phase cleanly through terrain and pierce targets.'
    },
    stormChainLockTonic: {
      id: 'stormChainLockTonic',
      buffKey: 'stormChain',
      name: 'Storm-Chain Lock Tonic',
      pillLabel: '⚡ Storm-Chain',
      color: '#ffd54a',
      duration: 39,
      range: 480,
      reticle: 'spark',
      ingredients: ['dragonScale', 'stormFeather', 'stormFeather'],
      cats: ['lockin', 'damage'],
      desc: '39s: Homing shots strike the locked foe and chain crackling lightning arcs to 2 nearby enemies (180px).'
    },
    apexExecutionElixir: {
      id: 'apexExecutionElixir',
      buffKey: 'apexLock',
      name: 'Apex Execution Elixir',
      pillLabel: '👑 Apex Lock',
      color: '#ff3d68',
      duration: 46,
      range: 560,
      reticle: 'crown',
      ingredients: ['dragonScale', 'fireBlossom', 'glowmoss'],
      cats: ['lockin', 'damage', 'boss'],
      desc: '46s: Priority-locks Bosses, Crystals, Pylons & Prisons with +2 spell dmg and a +4 burst every 3rd hit.'
    }
  };

  // Register all 8 Lock-In potions into POTION_RECIPES
  if (typeof POTION_RECIPES !== 'undefined' && Array.isArray(POTION_RECIPES)) {
    for (const def of Object.values(LOCKIN_DEFS)) {
      if (!POTION_RECIPES.some(r => r.id === def.id)) {
        POTION_RECIPES.push({
          id: def.id,
          name: def.name,
          color: def.color,
          ingredients: def.ingredients,
          cats: def.cats,
          desc: def.desc
        });
      }
    }
  }

  const LockIn = {
    defs: LOCKIN_DEFS,
    buffs: {
      hawkeye: 0,
      cryoLock: 0,
      triLock: 0,
      briarSnare: 0,
      skyHunter: 0,
      phantomLock: 0,
      stormChain: 0,
      apexLock: 0
    },
    activeTargets: [],
    arcs: [],
    apexHits: 0,
    _scanTimer: 0,

    isAnyActive() {
      const b = this.buffs;
      return b.hawkeye > 0 || b.cryoLock > 0 || b.triLock > 0 || b.briarSnare > 0 ||
        b.skyHunter > 0 || b.phantomLock > 0 || b.stormChain > 0 || b.apexLock > 0;
    },

    getPrimaryDef() {
      const order = ['apexExecutionElixir','stormChainLockTonic','phantomPhaseLockBrew','skyHunterDraught','triLockSalvoElixir','briarSnareLockVial','cryoLockTonic','hawkeyeSeekerBrew'];
      for (const id of order) {
        const def = LOCKIN_DEFS[id];
        if (this.buffs[def.buffKey] > 0) return def;
      }
      return null;
    },

    getMaxRange() {
      let best = 0;
      for (const def of Object.values(LOCKIN_DEFS)) {
        if (this.buffs[def.buffKey] > 0 && def.range > best) best = def.range;
      }
      return best || 420;
    },

    activate(g, potionId) {
      const def = LOCKIN_DEFS[potionId];
      if (!def) return;
      this.buffs[def.buffKey] = Math.max(this.buffs[def.buffKey] || 0, def.duration);
      if (potionId === 'apexExecutionElixir') this.apexHits = 0;
      this.activeTargets = this.findTargets(g, this.buffs.triLock > 0 ? 3 : 1);
      if (g && g.ui && g.ui.updateBuffs) {
        g.ui.updateBuffs(g.player.buffs, g.getActiveDragon());
      }
    },

    collectCandidates(g, originX, originY, maxRange) {
      const list = [];
      if (!g || !g.player) return list;
      const camX = g.camera ? g.camera.x : 0;
      const viewW = g.viewW || 1280;
      const cullL = camX - 240;
      const cullR = camX + viewW + 240;
      const apex = this.buffs.apexLock > 0;
      const sky = this.buffs.skyHunter > 0;
      const py = g.player.y;

      // 1. Trapped NPC Pylons & Breakable Prisons
      if (window.ChapterNPCs && window.ChapterNPCs.npc && window.ChapterNPCs.npc.state === 'trapped') {
        const n = window.ChapterNPCs.npc;
        if (n.pylon && n.pylon.downTimer <= 0) {
          const d = Math.hypot(n.pylon.x - originX, n.pylon.y - originY);
          if (d <= maxRange) {
            list.push({ kind: 'pylon', obj: n.pylon, npc: n, x: n.pylon.x, y: n.pylon.y, r: 24, dist: d, score: d - (apex ? 9000 : 120) });
          }
        } else if (n.def && (n.def.mechanic === 'prison' || n.def.mechanic === 'shield_battery')) {
          const d = Math.hypot(n.x - originX, (n.y - 26) - originY);
          if (d <= maxRange) {
            list.push({ kind: 'prison', obj: n, x: n.x, y: n.y - 26, r: 28, dist: d, score: d - (apex ? 9000 : 120) });
          }
        }
      }

      // 2. Boss Shield Crystal (BiomeVariety)
      if (window.BiomeVariety && window.BiomeVariety.bossState && window.BiomeVariety.bossState.crystal) {
        const c = window.BiomeVariety.bossState.crystal;
        const d = Math.hypot(c.x - originX, c.y - originY);
        if (d <= maxRange) {
          list.push({ kind: 'crystal', obj: c, x: c.x, y: c.y, r: 24, dist: d, score: d - (apex ? 9500 : 180) });
        }
      }

      // 3. Active Mini-Boss / Chapter Boss
      if (g.miniBoss && g.miniBoss.active && !g.miniBoss.defeated) {
        const b = g.miniBoss;
        const d = Math.hypot(b.x - originX, b.y - originY);
        if (d <= maxRange) {
          const prio = (apex ? 8500 : 0) + (sky ? 350 : 0);
          list.push({ kind: 'boss', obj: b, x: b.x, y: b.y, r: 36, dist: d, score: d - prio });
        }
      }

      // 4. Living Enemies within range & near viewport
      if (Array.isArray(g.enemies)) {
        for (const e of g.enemies) {
          if (!e || e.dead) continue;
          if (e.x < cullL || e.x > cullR) continue;
          const d = Math.hypot(e.x - originX, e.y - originY);
          if (d <= maxRange) {
            const elevatedBonus = (sky && e.y < py - 35) ? 380 : 0;
            list.push({ kind: 'enemy', obj: e, x: e.x, y: e.y, r: 22, dist: d, score: d - elevatedBonus });
          }
        }
      }

      list.sort((a, b) => a.score - b.score);
      return list;
    },

    findTargets(g, maxCount, originX, originY) {
      if (!g || !g.player) return [];
      const ox = typeof originX === 'number' ? originX : g.player.x;
      const oy = typeof originY === 'number' ? originY : (g.player.y - 24);
      const cands = this.collectCandidates(g, ox, oy, this.getMaxRange());
      return cands.slice(0, maxCount || 1);
    },

    isTargetAlive(t) {
      if (!t || !t.obj) return false;
      if (t.kind === 'enemy') return !t.obj.dead && t.obj.hp > 0;
      if (t.kind === 'boss') return t.obj.active && !t.obj.defeated && t.obj.hp > 0;
      if (t.kind === 'crystal') return window.BiomeVariety && window.BiomeVariety.bossState && window.BiomeVariety.bossState.crystal === t.obj && t.obj.hp > 0;
      if (t.kind === 'pylon') return t.npc && t.npc.state === 'trapped' && t.obj.downTimer <= 0;
      if (t.kind === 'prison') return t.obj.state === 'trapped';
      return false;
    },

    getTargetCoords(t) {
      if (!t || !t.obj) return null;
      if (t.kind === 'prison') return { x: t.obj.x, y: t.obj.y - 26 };
      return { x: t.obj.x, y: t.obj.y };
    },

    damageEnemyDirect(g, e, dmg, color) {
      if (!e || e.dead) return;
      e.hp -= dmg;
      e.hitFlash = 0.16;
      if (e.hp <= 0) {
        e.dead = true;
        const lvState = g.getLevelState ? g.getLevelState(g.level.id) : null;
        if (lvState && !lvState.deadEnemies.includes(e.id)) lvState.deadEnemies.push(e.id);
        if (Array.isArray(g.lootDrops)) {
          g.lootDrops.push({ x: e.x, y: e.y - 10, vx: (Math.random() - 0.5) * 110, vy: -220, amount: 4 });
        }
        if (typeof g.saveProgress === 'function') g.saveProgress();
      }
      g.spawnParticle({ x: e.x, y: e.y, r: 7, color: color || '#ffd54a', life: 0.24, ring: true });
    },

    damageBossDirect(g, b, dmg, color) {
      if (!b || !b.active || b.defeated) return;
      b.hp = Math.max(0, b.hp - dmg);
      b.hitFlash = 0.14;
      const fill = document.getElementById('boss-fill');
      if (fill) fill.style.width = Math.max(0, (b.hp / b.maxHp) * 100) + '%';
      g.spawnParticle({ x: b.x, y: b.y, r: 9, color: color || '#ff3d68', life: 0.28, ring: true });
      if (b.hp <= 0) {
        b.defeated = true;
        if (g.getLevelState) g.getLevelState(g.level.id).bossDefeated = true;
        g.slowMo = 1.4;
        g.camera.shake = 14;
        const bar = document.getElementById('boss-bar');
        if (bar) bar.classList.remove('visible');
        if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
        if (!g.clearedLevels.includes(g.level.id)) g.clearedLevels.push(g.level.id);
        const nextLvl = g.level.portal && g.level.portal.nextLevel;
        if (nextLvl && LEVELS[nextLvl] && !g.unlockedLevels.includes(nextLvl)) g.unlockedLevels.push(nextLvl);
        const lvlNum = parseInt(String(g.level.id).replace(/\D/g, ''), 10) || 1;
        const bossGold = 25 + lvlNum * 5 + (b.isFinalBoss ? 40 : 0);
        g.gold += bossGold;
        g.diamonds += 3;
        g.ingredients.dragonScale = (g.ingredients.dragonScale || 0) + 1;
        g.addFloatingText(b.x, b.y - 60, b.name + ' Defeated! +' + bossGold + 'G +3D', PALETTE.gold);
        g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
        g.saveProgress();
        if (b.isFinalBoss) setTimeout(() => g.showVictoryOverlay(), 1400);
      }
    },

    applyOnHitEffects(g, sp, targetKind, targetObj) {
      if (!sp || !targetObj) return;

      // 1. Cryo-Lock slow (2.5s)
      if (sp._lockCryo && targetKind === 'enemy') {
        targetObj.slowTimer = Math.max(targetObj.slowTimer || 0, 2.5);
      }

      // 2. Briar-Snare stun (1s on normal foes) + 4s poison DoT
      if (sp._lockBriar) {
        if (targetKind === 'enemy') {
          targetObj.stunTimer = Math.max(targetObj.stunTimer || 0, 1.0);
        }
        if (targetKind === 'enemy' || targetKind === 'boss') {
          targetObj.poisonTimer = Math.max(targetObj.poisonTimer || 0, 4.0);
        }
      }

      // 3. Storm-Chain lightning arcs to 2 extra enemies within 180px
      if (sp._lockChain && !sp._chainDone && Array.isArray(g.enemies)) {
        sp._chainDone = true;
        const ox = targetObj.x;
        const oy = targetObj.y;
        const chainDmg = Math.max(1, Math.ceil((sp.dmg || 2) * 0.75));
        const nearby = g.enemies
          .filter(e => e && !e.dead && e !== targetObj && Math.hypot(e.x - ox, e.y - oy) <= 180)
          .sort((a, b) => Math.hypot(a.x - ox, a.y - oy) - Math.hypot(b.x - ox, b.y - oy))
          .slice(0, 2);
        for (const foe of nearby) {
          this.damageEnemyDirect(g, foe, chainDmg, '#ffd54a');
          this.arcs.push({ x1: ox, y1: oy, x2: foe.x, y2: foe.y, life: 0.20, color: '#ffd54a' });
        }
      }

      // 4. Apex Execution: every 3rd hit triggers +4 burst shockwave
      if (sp._lockApex && !sp._apexCounted) {
        sp._apexCounted = true;
        this.apexHits++;
        if (this.apexHits >= 3) {
          this.apexHits = 0;
          if (targetKind === 'enemy') this.damageEnemyDirect(g, targetObj, 4, '#ff3d68');
          else if (targetKind === 'boss') this.damageBossDirect(g, targetObj, 4, '#ff3d68');
          g.spawnParticle({ x: targetObj.x, y: targetObj.y, r: 16, color: '#ff3d68', life: 0.32, ring: true });
          if (g.addFloatingText) g.addFloatingText(targetObj.x, targetObj.y - 42, 'APEX BURST! +4', '#ff3d68');
        }
      }
    },

    tagSpell(g, sp, target) {
      const def = this.getPrimaryDef();
      const b = this.buffs;
      const baseSpd = Math.max(460, Math.hypot(sp.vx || 480, sp.vy || 0));
      const speedMult = (b.skyHunter > 0 && g.player && !g.player.onGround) ? 1.35 : 1.0;
      const spd = baseSpd * speedMult;

      sp._lockIn = true;
      sp._lockTarget = target;
      sp._lockSpeed = spd;
      sp._lockTurn = b.skyHunter > 0 ? 15 : 12;
      sp._lockCryo = b.cryoLock > 0;
      sp._lockBriar = b.briarSnare > 0;
      sp._lockPhase = b.phantomLock > 0;
      sp._lockChain = b.stormChain > 0;
      sp._lockApex = b.apexLock > 0;
      if (b.apexLock > 0) sp.dmg = (sp.dmg || 1) + 2;
      if (b.phantomLock > 0) {
        sp.bounces = 0;
        sp._hitIds = new Set();
        sp.life = Math.max(sp.life || 1.2, 1.8);
      } else {
        sp.life = Math.max(sp.life || 1.2, 1.55);
      }
      if (def && !sp._preserveColor) sp.color = def.color;

      const coords = this.getTargetCoords(target);
      if (coords) {
        const ang = Math.atan2(coords.y - sp.y, coords.x - sp.x);
        sp.vx = Math.cos(ang) * spd;
        sp.vy = Math.sin(ang) * spd;
      }
    },

    update(g, dt) {
      if (!g || g.mode !== 'playing' || !g.player) return;

      // 1. Tick Lock-In buff timers
      let anyActive = false;
      for (const k of Object.keys(this.buffs)) {
        if (this.buffs[k] > 0) {
          this.buffs[k] = Math.max(0, this.buffs[k] - dt);
          anyActive = true;
        }
      }
      if (anyActive && g.ui && g.ui.updateBuffs) {
        g.ui.updateBuffs(g.player.buffs, g.getActiveDragon());
      }

      // 2. Tick Storm-Chain visual arcs
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        this.arcs[i].life -= dt;
        if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
      }

      // 3. Refresh live locked targets for reticle preview (throttled ~12 Hz for battery)
      if (anyActive) {
        this._scanTimer -= dt;
        if (this._scanTimer <= 0) {
          this._scanTimer = 0.08;
          this.activeTargets = this.findTargets(g, this.buffs.triLock > 0 ? 3 : 1);
        }
      } else {
        this.activeTargets = [];
      }

      // 4. Steer all active homing spells & apply Lock-In impact effects
      if (!Array.isArray(g.spells) || !g.spells.length) return;
      for (let i = g.spells.length - 1; i >= 0; i--) {
        const sp = g.spells[i];
        if (!sp || !sp._lockIn) continue;

        // Re-acquire a new target if the current one died
        if (!this.isTargetAlive(sp._lockTarget)) {
          const next = this.findTargets(g, 1, sp.x, sp.y);
          sp._lockTarget = next[0] || null;
        }

        // Smooth 360-deg steering toward locked target
        if (sp._lockTarget) {
          const pos = this.getTargetCoords(sp._lockTarget);
          if (pos) {
            const desiredAng = Math.atan2(pos.y - sp.y, pos.x - sp.x);
            const curAng = Math.atan2(sp.vy, sp.vx);
            let diff = desiredAng - curAng;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const maxStep = (sp._lockTurn || 12) * dt;
            const newAng = curAng + Math.max(-maxStep, Math.min(maxStep, diff));
            const spd = sp._lockSpeed || 480;
            sp.vx = Math.cos(newAng) * spd;
            sp.vy = Math.sin(newAng) * spd;
          }
        }

        // Phantom Phase-Lock piercing hit handler (passes right through targets)
        if (sp._lockPhase) {
          if (!sp._hitIds) sp._hitIds = new Set();
          if (Array.isArray(g.enemies)) {
            for (const e of g.enemies) {
              if (!e || e.dead || sp._hitIds.has('e_' + e.id)) continue;
              if (Math.hypot(sp.x - e.x, sp.y - e.y) < 30) {
                sp._hitIds.add('e_' + e.id);
                this.damageEnemyDirect(g, e, sp.dmg || 2, sp.color);
                this.applyOnHitEffects(g, sp, 'enemy', e);
              }
            }
          }
          if (g.miniBoss && g.miniBoss.active && !g.miniBoss.defeated && !sp._hitIds.has('boss')) {
            if (Math.hypot(sp.x - g.miniBoss.x, sp.y - g.miniBoss.y) < 46) {
              sp._hitIds.add('boss');
              this.damageBossDirect(g, g.miniBoss, sp.dmg || 2, sp.color);
              this.applyOnHitEffects(g, sp, 'boss', g.miniBoss);
            }
          }
          continue;
        }

        // Proximity on-hit trigger for Cryo / Briar / Storm-Chain / Apex (runs just before base collision consumes sp)
        let hitHandled = false;
        if (Array.isArray(g.enemies)) {
          for (const e of g.enemies) {
            if (!e || e.dead) continue;
            if (Math.hypot(sp.x - e.x, sp.y - e.y) < 30) {
              this.applyOnHitEffects(g, sp, 'enemy', e);
              hitHandled = true;
              break;
            }
          }
        }
        if (!hitHandled && g.miniBoss && g.miniBoss.active && !g.miniBoss.defeated) {
          if (Math.hypot(sp.x - g.miniBoss.x, sp.y - g.miniBoss.y) < 46) {
            this.applyOnHitEffects(g, sp, 'boss', g.miniBoss);
          }
        }
      }
    },

    // Crisp, battery-friendly flat-stroke target reticles & lightning chain arcs
    drawWorld(g, ctx, t) {
      if (!g || g.mode !== 'playing') return;

      // Draw Storm-Chain lightning arcs
      if (this.arcs.length) {
        ctx.save();
        ctx.lineWidth = 2.2;
        for (const a of this.arcs) {
          ctx.strokeStyle = a.color || '#ffd54a';
          ctx.globalAlpha = Math.max(0.2, a.life / 0.20);
          const mx = (a.x1 + a.x2) * 0.5 + Math.sin(t * 60 + a.x1) * 10;
          const my = (a.y1 + a.y2) * 0.5 + Math.cos(t * 60 + a.y1) * 10;
          ctx.beginPath();
          ctx.moveTo(a.x1, a.y1);
          ctx.lineTo(mx, my);
          ctx.lineTo(a.x2, a.y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (!this.isAnyActive() || !this.activeTargets.length) return;
      const def = this.getPrimaryDef();
      const col = def ? def.color : '#ffab40';
      const style = def ? def.reticle : 'crosshair';
      const pulse = Math.sin(t * 6) * 2.5;

      for (let idx = 0; idx < this.activeTargets.length; idx++) {
        const tgt = this.activeTargets[idx];
        if (!this.isTargetAlive(tgt)) continue;
        const pos = this.getTargetCoords(tgt);
        if (!pos) continue;
        const r = (tgt.r || 24) + 5 + pulse;

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;

        if (style === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0);
          ctx.closePath(); ctx.stroke();
        } else if (style === 'vine') {
          ctx.setLineDash([7, 4]);
          ctx.beginPath(); ctx.arc(0, 0, r, t * 1.4, t * 1.4 + Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        } else if (style === 'crescent') {
          ctx.beginPath(); ctx.arc(0, 0, r, t * 2, t * 2 + Math.PI * 1.35); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, r - 5, t * 2 + Math.PI, t * 2 + Math.PI * 2.1); ctx.stroke();
        } else if (style === 'crown') {
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ffd54a';
          ctx.beginPath();
          ctx.moveTo(-9, -r - 2); ctx.lineTo(-6, -r - 10); ctx.lineTo(0, -r - 5);
          ctx.lineTo(6, -r - 10); ctx.lineTo(9, -r - 2); ctx.closePath(); ctx.fill();
        } else if (style === 'winged') {
          ctx.beginPath();
          ctx.moveTo(-r - 6, -6); ctx.lineTo(-r, 0); ctx.lineTo(-r - 6, 6);
          ctx.moveTo(r + 6, -6); ctx.lineTo(r, 0); ctx.lineTo(r + 6, 6);
          ctx.moveTo(-6, -r); ctx.lineTo(6, -r);
          ctx.moveTo(-6, r); ctx.lineTo(6, r);
          ctx.stroke();
        } else {
          // Crosshair / Brackets / Spark corner reticle
          const rot = style === 'crosshair' ? t * 1.8 : 0;
          ctx.rotate(rot);
          for (let c = 0; c < 4; c++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(r - 7, -r); ctx.lineTo(r, -r); ctx.lineTo(r, -r + 7);
            ctx.stroke();
          }
        }

        // Numbered target tag for Tri-Lock Salvo
        if (this.buffs.triLock > 0) {
          ctx.fillStyle = col;
          ctx.font = '800 10px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(idx + 1), 0, -r - 6);
        }
        ctx.restore();
      }
    }
  };

  window.LockInPotions = LockIn;

  // -----------------------------------------------------------------------
  // ENGINE HOOKS (drinkPotion, castActiveSpell, update, drawWorld, updateBuffs)
  // -----------------------------------------------------------------------
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origDrink = Game.prototype.drinkPotion;
    if (typeof origDrink === 'function') {
      Game.prototype.drinkPotion = function (potionId) {
        const def = LOCKIN_DEFS[potionId];
        if (def) {
          if (!this.potions[potionId] || this.potions[potionId] <= 0) return;
          this.potions[potionId]--;
          this.audio.init();
          if (this.audio.playDrink) this.audio.playDrink();
          LockIn.activate(this, potionId);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            this.spawnParticle({
              x: this.player.x, y: this.player.y - 24,
              vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 20,
              r: 2.6, color: def.color, life: 0.48
            });
          }
          this.addFloatingText(this.player.x, this.player.y - 56, def.name + ' (' + def.duration + 's)!', def.color);
          this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
          this.saveProgress();
          this.closePotionModal();
          return;
        }
        return origDrink.apply(this, arguments);
      };
    }

    const origCast = Game.prototype.castActiveSpell;
    if (typeof origCast === 'function') {
      Game.prototype.castActiveSpell = function () {
        const beforeLen = Array.isArray(this.spells) ? this.spells.length : 0;
        const res = origCast.apply(this, arguments);
        const afterLen = Array.isArray(this.spells) ? this.spells.length : 0;
        if (afterLen > beforeLen && LockIn.isAnyActive()) {
          const wantCount = LockIn.buffs.triLock > 0 ? 3 : 1;
          const targets = LockIn.findTargets(this, wantCount);
          if (targets.length > 0) {
            const added = this.spells.slice(beforeLen);
            for (const sp of added) {
              LockIn.tagSpell(this, sp, targets[0]);
            }
            // Tri-Lock Salvo: fire 2 additional homing bolts at targets 2 & 3 (or angled onto solo boss)
            if (LockIn.buffs.triLock > 0 && added.length > 0) {
              const baseSp = added[0];
              for (let extra = 1; extra <= 2; extra++) {
                const tgt = targets[extra] || targets[0];
                const clone = Object.assign({}, baseSp, { _hitIds: new Set(), _chainDone: false, _apexCounted: false });
                LockIn.tagSpell(this, clone, tgt);
                if (!targets[extra]) {
                  // Slight fan spread before curving back into the solo target
                  const spread = extra === 1 ? -0.32 : 0.32;
                  const ang = Math.atan2(clone.vy, clone.vx) + spread;
                  const spd = clone._lockSpeed || 480;
                  clone.vx = Math.cos(ang) * spd;
                  clone.vy = Math.sin(ang) * spd;
                }
                this.spells.push(clone);
              }
            }
          }
        }
        return res;
      };
    }

    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function (rawDt) {
        const dt = typeof rawDt === 'number' ? Math.min(rawDt, 0.045) : 0.016;
        LockIn.update(this, dt);
        return origUpdate.apply(this, arguments);
      };
    }
  }

  // Hook PotionsOverhaul.drawWorld so reticles & lightning arcs draw in world space without editing game.js
  if (window.PotionsOverhaul && typeof window.PotionsOverhaul.drawWorld === 'function') {
    const origPoDraw = window.PotionsOverhaul.drawWorld;
    window.PotionsOverhaul.drawWorld = function (g, ctx, t) {
      const res = origPoDraw.apply(this, arguments);
      LockIn.drawWorld(g, ctx, t);
      return res;
    };
  }

  // Hook UIManager.updateBuffs to show live Lock-In countdown pills
  if (typeof UIManager !== 'undefined' && UIManager.prototype && typeof UIManager.prototype.updateBuffs === 'function') {
    const origUpdateBuffs = UIManager.prototype.updateBuffs;
    UIManager.prototype.updateBuffs = function (buffs, activeDragon) {
      const wingPill = document.getElementById('wing-buff-pill');
      origUpdateBuffs.apply(this, arguments);
      if (!this.buffsEl) return;
      let extra = '';
      for (const def of Object.values(LOCKIN_DEFS)) {
        const rem = LockIn.buffs[def.buffKey] || 0;
        if (rem > 0) {
          extra += '<div class="buff-pill" style="border-color:' + def.color + ';color:' + def.color + ';">' + def.pillLabel + ' ' + Math.ceil(rem) + 's</div>';
        }
      }
      if (extra) this.buffsEl.insertAdjacentHTML('beforeend', extra);
      if (wingPill && window.WingPotions && window.WingPotions.isActive()) {
        this.buffsEl.appendChild(wingPill);
      }
    };
  }
})();
