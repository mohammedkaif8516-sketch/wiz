'use strict';

// =========================================================================
// CHAPTER 16 DREAMY LEVEL OVERHAUL PACK (LEVELS 58-67)
// 10 Unique Feel-Good Realms: Wishing Lanterns, Blooming Lotus Pads,
// Cloud-Tea Kettles, Firefly Shrines, Crystal Chimes, Silk Sails,
// Orb-to-Gold Temple Bells, Baby Dragon Cheer Perches, Musical Loom Tiles,
// Full Village Reunion, Festival Fireworks & First-Time Micro-Tutorials
// Strict Eco/Battery Safe: Viewport-culled, flat fills, zero DOM thrash
// =========================================================================

(function registerChapter16Levels() {
  if (!window.LevelIdentity) return;
  const LI = window.LevelIdentity;
  const reg = LI.register.bind(LI);

  const PENTATONIC = [392.00, 440.00, 523.25, 587.33, 659.25, 783.99];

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
    const count = g.graphicsLow ? Math.min(3, n || 4) : Math.min(6, n || 5);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      g.spawnParticle({
        x: x, y: y, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85 - 24,
        r: 2.4, color: col || '#ffd07a', life: 0.48
      });
    }
  }

  function chime(g, freq) {
    if (g && g.audio && g.audio.playChimeNote) g.audio.playChimeNote(freq);
  }

  function progressGuardian(g, boss, pct, msg, col) {
    if (!boss || boss.defeated || boss.dead) return;
    boss.hp = Math.max(1, boss.hp - Math.max(1, Math.round(boss.maxHp * pct)));
    boss.hitFlash = 0.16;
    boss.stunTimer = Math.max(boss.stunTimer || 0, 3.2);
    const fill = document.getElementById('boss-fill');
    if (fill && boss.maxHp > 0) fill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
    if (g.addFloatingText) g.addFloatingText(boss.x, boss.y - 58, msg, col || '#ffd07a');
    burst(g, boss.x, boss.y - 20, col || '#ffd07a', 6);
  }

  // -----------------------------------------------------------------------
  // CHAINED RUNTIME FOR CHAPTER 16 DREAMY MECHANICS
  // -----------------------------------------------------------------------
  const origLoaded = LI.onLevelLoaded;
  LI.onLevelLoaded = function (g) {
    origLoaded.call(this, g);
    const spec = this.spec;
    const st = this.state;
    if (!spec || !st || !spec.c16) return;
    const cfg = spec.c16;
    const clone = function (arr) {
      return Array.isArray(arr) ? arr.map(function (o) { return Object.assign({}, o); }) : [];
    };

    st._c16 = {
      cfg: cfg,
      lanternGlowTimer: 0,
      pitFloatSave: false,
      warmSteepTimer: 0,
      warmHealTick: 0,
      fireflyChorusTimer: 0,
      petalFanTimer: 0,
      eternalGlide: false,
      babyDragon: null,
      skyLanternCount: 0,
      risingLanterns: [],
      fireworks: [],

      toys: clone(cfg.toys),
      bubbles: clone(cfg.bubbles),
      clusters: clone(cfg.clusters),
      tiles: clone(cfg.tiles),
      reunionNpcs: clone(cfg.reunionNpcs),
      arenaObjs: clone(cfg.arenaObjs),
      waves: [],
      bossCd: 4.5,
      bossPhase: 0,
      chordDone: false,
      tilesDone: false
    };

    for (let i = 0; i < st._c16.bubbles.length; i++) {
      st._c16.bubbles[i]._popped = false;
      st._c16.bubbles[i]._cd = 0;
    }
    for (let i = 0; i < st._c16.arenaObjs.length; i++) {
      st._c16.arenaObjs[i]._lit = false;
      st._c16.arenaObjs[i]._cd = 0;
    }
  };

  const origHasNear = LI.hasNearbyInteract;
  LI.hasNearbyInteract = function (g) {
    if (origHasNear.call(this, g)) return true;
    const c = this.state && this.state._c16;
    const p = g && g.player;
    if (!c || !p || g.mode !== 'playing') return false;
    for (let i = 0; i < c.toys.length; i++) {
      const ty = c.toys[i];
      if (!ty.useKey || (ty._used && !ty.repeatable)) continue;
      if (Math.hypot(p.x - ty.x, p.y - ty.y) < 72) return true;
    }
    for (let i = 0; i < c.reunionNpcs.length; i++) {
      const rn = c.reunionNpcs[i];
      if (Math.hypot(p.x - rn.x, p.y - rn.y) < 72) return true;
    }
    return false;
  };

  const origTryInteract = LI.tryInteract;
  LI.tryInteract = function (g) {
    const st = this.state;
    const c = st && st._c16;
    const p = g && g.player;
    if (c && p && g.mode === 'playing') {
      // 1. Village Reunion NPCs (Level 67)
      for (let i = 0; i < c.reunionNpcs.length; i++) {
        const rn = c.reunionNpcs[i];
        if (Math.hypot(p.x - rn.x, p.y - rn.y) > 72) continue;
        if (!rn._gifted) {
          rn._gifted = true;
          g.gold = (g.gold || 0) + (rn.gold || 50);
          g.diamonds = (g.diamonds || 0) + (rn.diamonds || 2);
          p.hp = p.maxHp;
          p.mana = p.maxMana;
          if (rn.ward) st.wardHits = Math.max(st.wardHits, rn.ward);
          if (g.audio && g.audio.playReverieSymphony) g.audio.playReverieSymphony();
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          burst(g, rn.x, rn.y - 30, rn.color, 6);
        } else {
          chime(g, 587.33);
        }
        if (g.showLumiHint) g.showLumiHint(rn.name + ': "' + rn.line + '"');
        if (g.addFloatingText) g.addFloatingText(rn.x, rn.y - 56, rn.tag || 'REUNION GIFT!', rn.color);
        return true;
      }

      // 2. Interactive Dreamy Toys
      for (let i = 0; i < c.toys.length; i++) {
        const ty = c.toys[i];
        if (!ty.useKey || (ty._used && !ty.repeatable)) continue;
        if (Math.hypot(p.x - ty.x, p.y - ty.y) > 72) continue;

        if (ty.kind === 'wishing_post') {
          c.lanternGlowTimer = 18;
          st.lowGTimer = Math.max(st.lowGTimer, 18);
          c.risingLanterns.push({ x: ty.x, y: ty.y - 34, vy: 34, wobble: Math.random() * 6 });
          chime(g, 523.25);
          LI.grantBuff(g, { label: 'LANTERN GLOW (GLIDE + MAGNET)', color: '#ffd07a', duration: 18, toast: 'Wishing Lantern Released! Soft Glide & Magnet' });
          burst(g, ty.x, ty.y - 28, '#ffd07a', 5);
          return true;
        }
        if (ty.kind === 'tea_kettle') {
          steepKettle(g, st, c, ty);
          return true;
        }
        if (ty.kind === 'wind_sail') {
          unfurlSail(g, st, c, ty);
          return true;
        }
        if (ty.kind === 'festival_lantern') {
          c.skyLanternCount++;
          c.risingLanterns.push({ x: ty.x + (Math.random() - 0.5) * 18, y: ty.y - 34, vy: 36 + Math.random() * 14, wobble: Math.random() * 6 });
          if (!ty._bonusPaid) {
            ty._bonusPaid = true;
            g.gold = (g.gold || 0) + 25;
            if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          }
          chime(g, PENTATONIC[c.skyLanternCount % PENTATONIC.length]);
          if (g.addFloatingText) g.addFloatingText(ty.x, ty.y - 50, 'Wish Launched! (' + c.skyLanternCount + ' in Sky)', '#ffd07a');
          burst(g, ty.x, ty.y - 30, '#ffd07a', 5);
          return true;
        }
        if (ty.kind === 'feast_table') {
          p.hp = p.maxHp;
          p.mana = p.maxMana;
          p.shieldActive = true;
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          chime(g, 659.25);
          LI.grantBuff(g, { label: 'FESTIVAL FEAST', color: '#ffa6d5', duration: 25, speedMult: 1.25, toast: 'Festival Sweets! Full HP, Mana, Shield & Joy!' });
          burst(g, ty.x, ty.y - 22, '#ffa6d5', 6);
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
    const c = st && st._c16;
    if (!opt) return;
    if (opt.wardHits && st) st.wardHits = Math.max(st.wardHits, opt.wardHits);
    if (opt.fullRestore && g && g.player) {
      g.player.hp = g.player.maxHp;
      g.player.mana = g.player.maxMana;
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
    }
    if (c && opt.pitFloatSave) c.pitFloatSave = true;
    if (opt.zeroG && st) st.lowGTimer = Math.max(st.lowGTimer, 30);
  };

  const origCompleteTrial = LI.completeTrial;
  LI.completeTrial = function (g) {
    const c = this.state && this.state._c16;
    if (c && this.levelId === 'level63') c.eternalGlide = true;
    return origCompleteTrial.call(this, g);
  };

  function steepKettle(g, st, c, ty) {
    c.warmSteepTimer = 16;
    c.warmHealTick = 5.5;
    st.lowGTimer = Math.max(st.lowGTimer, 16);
    if (g.player) g.player.vy = -560;
    chime(g, 440.00);
    LI.grantBuff(g, { label: 'WARM STEEP (REGEN + FLOAT)', color: '#d7b4ff', duration: 16, toast: 'Steeping Tea! Warm Steam Lift & Heart Regen' });
    burst(g, ty.x, ty.y - 26, '#e2c2ff', 5);
  }

  function unfurlSail(g, st, c, ty) {
    c.petalFanTimer = 16;
    st.lowGTimer = Math.max(st.lowGTimer, 16);
    chime(g, 587.33);
    LI.grantBuff(g, { label: 'PETAL TAILWIND', color: '#ffa6d5', duration: 16, speedMult: 1.32, toast: 'Silk Sail Unfurled! Tailwind & 3-Way Petal Fan!' });
    burst(g, ty.x, ty.y - 28, '#ffa6d5', 5);
  }

  // Hook castActiveSpell for L63 Petal-Fan spells
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.castActiveSpell === 'function') {
    const origCast = Game.prototype.castActiveSpell;
    Game.prototype.castActiveSpell = function () {
      const c = LI.state && LI.state._c16;
      const preLen = this.spells ? this.spells.length : 0;
      const res = origCast.apply(this, arguments);
      if (!c || !this.spells || this.spells.length <= preLen) return res;
      if (c.petalFanTimer > 0) {
        const base = this.spells[preLen];
        if (base) {
          this.spells.push(Object.assign({}, base, { vy: -70, color: '#ffa6d5' }));
          this.spells.push(Object.assign({}, base, { vy: 70, color: '#ffd07a' }));
        }
      }
      return res;
    };
  }

  // -----------------------------------------------------------------------
  // UPDATE LOOP FOR CHAPTER 16
  // -----------------------------------------------------------------------
  const origUpdate = LI.update;
  LI.update = function (g, dt) {
    origUpdate.call(this, g, dt);
    const st = this.state;
    const c = st && st._c16;
    if (!c || !g || g.mode !== 'playing' || !g.player) return;

    const p = g.player;
    const t = g.time || 0;
    const projs = getPlayerProjectiles(g);

    // 1. Soft cloud-cushion safety (L60, L65, L66, L67 or L58 Pit-Float)
    if ((c.cfg.cloudCushion || c.pitFloatSave) && p.y > 665) {
      if (!c.cfg.cloudCushion) c.pitFloatSave = false;
      p.y = 615;
      p.vy = -660;
      p.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
      chime(g, 523.25);
      if (g.addFloatingText) g.addFloatingText(p.x, p.y - 44, 'Soft Cloud Catch!', '#e2c2ff');
    }

    if (c.eternalGlide) st.lowGTimer = Math.max(st.lowGTimer, 0.25);

    // 2. Magnet & gentle regen buffs
    if (c.lanternGlowTimer > 0) {
      c.lanternGlowTimer = Math.max(0, c.lanternGlowTimer - dt);
      if (Array.isArray(g.collectibles)) {
        for (let i = 0; i < g.collectibles.length; i++) {
          const col = g.collectibles[i];
          if (!col.collected && Math.hypot(p.x - col.x, (p.y - 22) - col.y) < 185) {
            col.x += (p.x - col.x) * 0.14;
            col.y += ((p.y - 22) - col.y) * 0.14;
          }
        }
      }
    }

    if (c.warmSteepTimer > 0) {
      c.warmSteepTimer = Math.max(0, c.warmSteepTimer - dt);
      c.warmHealTick -= dt;
      if (c.warmHealTick <= 0 && p.hp < p.maxHp) {
        c.warmHealTick = 5.5;
        p.hp = Math.min(p.maxHp, p.hp + 1);
        if (g.addFloatingText) g.addFloatingText(p.x, p.y - 48, '+1 Heart (Tea Warmth)', '#d7b4ff');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
    }

    if (c.fireflyChorusTimer > 0) {
      c.fireflyChorusTimer = Math.max(0, c.fireflyChorusTimer - dt);
      for (let i = 0; i < (g.enemies || []).length; i++) {
        if (!g.enemies[i].dead) g.enemies[i].slowTimer = Math.max(g.enemies[i].slowTimer || 0, 0.25);
      }
      if (Array.isArray(g.collectibles)) {
        for (let i = 0; i < g.collectibles.length; i++) {
          const col = g.collectibles[i];
          if (!col.collected && Math.hypot(p.x - col.x, (p.y - 22) - col.y) < 220) {
            col.x += (p.x - col.x) * 0.15;
            col.y += ((p.y - 22) - col.y) * 0.15;
          }
        }
      }
    }

    if (c.petalFanTimer > 0) c.petalFanTimer = Math.max(0, c.petalFanTimer - dt);

    // 3. Friendly Baby Dragon Companion (L65)
    if (c.babyDragon) {
      const bd = c.babyDragon;
      bd.timer -= dt;
      bd.x += ((p.x - p.facing * 52) - bd.x) * Math.min(1, dt * 5);
      bd.y += ((p.y - 62 + Math.sin(t * 4.5) * 7) - bd.y) * Math.min(1, dt * 5);
      bd.giftCd -= dt;
      if (bd.giftCd <= 0) {
        bd.giftCd = 5.5;
        g.gold = (g.gold || 0) + 10;
        p.mana = Math.min(p.maxMana, p.mana + 15);
        chime(g, 659.25);
        if (g.addFloatingText) g.addFloatingText(bd.x, bd.y - 18, '+10G & Mana (Baby Dragon!)', '#ffd07a');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
      if (bd.timer <= 0) c.babyDragon = null;
    }

    // 4. Interactive / Shootable / Pass-Through Toys
    for (let i = 0; i < c.toys.length; i++) {
      const ty = c.toys[i];
      if (ty._cd > 0) ty._cd -= dt;

      if (ty.kind === 'lotus_bud' && !ty._bloomed) {
        if (Math.hypot(p.x - ty.x, p.y - ty.y) < 130) {
          ty._bloomed = true;
          g.level.platforms.push({ x: ty.x - 75, y: ty.y, w: 150, h: 20, style: 'vine' });
          chime(g, 523.25);
          LI.grantBuff(g, { label: 'WATER-SKIM (+28% SPD)', color: '#9bf6ff', duration: 15, speedMult: 1.28, toast: 'Lotus Bloomed! +28% Water-Skim Speed' });
          burst(g, ty.x, ty.y - 10, '#9bf6ff', 5);
        }
      } else if ((ty.kind === 'steam_puff' || ty.kind === 'pinwheel') && ty._cd <= 0) {
        if (Math.hypot(p.x - ty.x, (p.y - 22) - ty.y) < 38) {
          ty._cd = 0.5;
          p.vy = -610;
          p.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
          chime(g, 587.33);
          if (g.addFloatingText) g.addFloatingText(ty.x, ty.y - 30, ty.kind === 'pinwheel' ? 'Pinwheel Lift!' : 'Gentle Steam Lift!', '#e2c2ff');
        }
      } else if (ty.kind === 'cheer_nest' && ty._cd <= 0) {
        if (Math.hypot(p.x - ty.x, p.y - ty.y) < 64) {
          ty._cd = 12.0;
          c.babyDragon = { x: ty.x, y: ty.y - 34, timer: 25, giftCd: 4.5 };
          chime(g, 659.25);
          if (g.addFloatingText) g.addFloatingText(ty.x, ty.y - 50, 'Baby Dragon Joined You! (25s)', '#ffd07a');
          burst(g, ty.x, ty.y - 24, '#ffd07a', 5);
        }
      } else if ((ty.kind === 'tea_kettle' || ty.kind === 'wind_sail' || ty.kind === 'crystal_chime' || ty.kind === 'temple_bell') && ty._cd <= 0) {
        for (let j = 0; j < projs.length; j++) {
          const pr = projs[j];
          if (pr._c16Hit) continue;
          if (Math.hypot(pr.x - ty.x, pr.y - (ty.y - 22)) < 34) {
            pr._c16Hit = true;
            ty._cd = 1.6;
            if (ty.kind === 'tea_kettle') steepKettle(g, st, c, ty);
            else if (ty.kind === 'wind_sail') unfurlSail(g, st, c, ty);
            else if (ty.kind === 'crystal_chime') {
              ty._rung = true;
              chime(g, ty.freq || 523.25);
              burst(g, ty.x, ty.y - 18, '#e2c2ff', 5);
              const allRung = c.toys.filter(function (x) { return x.kind === 'crystal_chime'; }).every(function (x) { return x._rung; });
              if (allRung && !c.chordDone) {
                c.chordDone = true;
                g.gold = (g.gold || 0) + 60;
                g.diamonds = (g.diamonds || 0) + 2;
                LI.grantBuff(g, { label: 'MOON-CHORD ECHO', color: '#e2c2ff', duration: 18, twinBolts: true, toast: 'MOON-CHORD COMPLETE! Twin Echo +60G +2D' });
                if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
              }
            } else if (ty.kind === 'temple_bell') {
              chime(g, 392.00);
              p.mana = Math.min(p.maxMana, p.mana + 25);
              let turned = 0;
              for (let k = (g.enemyProjectiles || []).length - 1; k >= 0; k--) {
                const ep = g.enemyProjectiles[k];
                if (Math.hypot(ep.x - ty.x, ep.y - ty.y) < 340) {
                  g.enemyProjectiles.splice(k, 1);
                  g.gold = (g.gold || 0) + 8;
                  turned++;
                }
              }
              if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
              if (g.addFloatingText) g.addFloatingText(ty.x, ty.y - 44, turned ? ('BELL CHIME! ' + turned + ' Orbs -> Gold!') : 'BELL CHIME! +25 Mana', '#ffd07a');
              burst(g, ty.x, ty.y - 20, '#ffd07a', 5);
            }
            break;
          }
        }
      }
    }

    // 5. Poppable Mist / Star Bubbles (L59, L66 — zero damage, Mana + Chime!)
    for (let i = 0; i < c.bubbles.length; i++) {
      const b = c.bubbles[i];
      if (b._popped) {
        b._cd -= dt;
        if (b._cd <= 0) b._popped = false;
        continue;
      }
      b._cy = b.y + Math.sin(t * 2.2 + i) * 16;
      for (let j = 0; j < projs.length; j++) {
        const pr = projs[j];
        if (pr._c16Bub) continue;
        if (Math.hypot(pr.x - b.x, pr.y - b._cy) < 28) {
          pr._c16Bub = true;
          b._popped = true;
          b._cd = 7.0;
          p.mana = Math.min(p.maxMana, p.mana + 25);
          g.gold = (g.gold || 0) + 10;
          chime(g, PENTATONIC[i % PENTATONIC.length]);
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          if (g.addFloatingText) g.addFloatingText(b.x, b._cy - 20, '+25 Mana +10G ♪', '#9bf6ff');
          burst(g, b.x, b._cy, '#9bf6ff', 4);
          break;
        }
      }
    }

    // 6. Firefly Clusters (L61)
    if (c.clusters.length) {
      let got = 0;
      for (let i = 0; i < c.clusters.length; i++) {
        const cl = c.clusters[i];
        if (!cl._got && Math.hypot(p.x - cl.x, (p.y - 22) - cl.y) < 40) {
          cl._got = true;
          chime(g, PENTATONIC[i % PENTATONIC.length]);
          if (g.addFloatingText) g.addFloatingText(cl.x, cl.y - 24, 'Fireflies Gathered!', '#ffd07a');
        }
        if (cl._got) got++;
      }
      if (got === c.clusters.length && !c._clustersDone) {
        c._clustersDone = true;
        c.fireflyChorusTimer = 20;
        g.gold = (g.gold || 0) + 50;
        g.diamonds = (g.diamonds || 0) + 2;
        LI.grantBuff(g, { label: 'CANOPY RADIANCE', color: '#ffd07a', duration: 20, toast: 'FIREFLY CHORUS! Auto-Loot, Calm Aura +50G +2D' });
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
    }

    // 7. Musical Star-Thread Loom Tiles (L66)
    if (c.tiles.length && !c.tilesDone) {
      let lit = 0;
      for (let i = 0; i < c.tiles.length; i++) {
        const tl = c.tiles[i];
        if (!tl._lit && Math.abs(p.x - tl.x) < 34 && Math.abs(p.y - tl.y) < 28) {
          tl._lit = true;
          chime(g, PENTATONIC[i % PENTATONIC.length]);
          burst(g, tl.x, tl.y - 8, '#d7b4ff', 4);
        }
        if (tl._lit) lit++;
      }
      if (lit === c.tiles.length) {
        c.tilesDone = true;
        g.gold = (g.gold || 0) + 80;
        g.diamonds = (g.diamonds || 0) + 3;
        if (g.audio && g.audio.playReverieSymphony) g.audio.playReverieSymphony();
        LI.grantBuff(g, {
          label: 'LULLABY OVERDRIVE', color: '#d7b4ff', duration: 20,
          zeroMana: true, twinBolts: true, halfStrikeCd: true,
          toast: 'LULLABY SYMPHONY! 0 Mana, Twin Spells +80G +3D'
        });
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
    }

    // 8. Rising Sky-Lanterns & Fireworks
    for (let i = c.risingLanterns.length - 1; i >= 0; i--) {
      const rl = c.risingLanterns[i];
      rl.y -= rl.vy * dt;
      rl.x += Math.sin(t * 2 + rl.wobble) * 14 * dt;
      if (rl.y < -40) c.risingLanterns.splice(i, 1);
    }
    for (let i = c.fireworks.length - 1; i >= 0; i--) {
      c.fireworks[i].life -= dt;
      if (c.fireworks[i].life <= 0) c.fireworks.splice(i, 1);
    }

    // 9. Gentle Guardian Wave Attacks
    for (let i = c.waves.length - 1; i >= 0; i--) {
      const wv = c.waves[i];
      wv.x += wv.vx * dt;
      wv.life -= dt;
      if (Math.hypot(p.x - wv.x, (p.y - 20) - wv.y) < 18) {
        g.hurtPlayer(p.x < wv.x ? -1 : 1);
        c.waves.splice(i, 1);
      } else if (wv.life <= 0) {
        c.waves.splice(i, 1);
      }
    }

    // 10. Harmonious Guardian Arena Rituals (Light Lanterns / Chimes / Hoops / Notes)
    const boss = getActiveBoss(g);
    if (boss && Math.abs(p.x - boss.x) < 760) {
      c.bossCd -= dt;
      if (c.cfg.guardianWaves && c.bossCd <= 0) {
        c.bossCd = 4.6;
        c.bossPhase = c.bossPhase === 0 ? 1 : 0;
        const wy = c.cfg.altHeight ? (c.bossPhase === 0 ? 588 : 532) : 588;
        c.waves.push({ x: boss.x, y: wy, vx: (p.x < boss.x ? -1 : 1) * 190, life: 3.0, color: boss.color });
      }
      if (c.arenaObjs.length) {
        let lit = 0;
        for (let i = 0; i < c.arenaObjs.length; i++) {
          const ao = c.arenaObjs[i];
          if (ao._cd > 0) ao._cd -= dt;
          if (!ao._lit && ao._cd <= 0) {
            for (let j = 0; j < projs.length; j++) {
              const pr = projs[j];
              if (pr._c16Ao) continue;
              if (Math.hypot(pr.x - ao.x, pr.y - ao.y) < 34) {
                pr._c16Ao = true;
                ao._lit = true;
                chime(g, PENTATONIC[i % PENTATONIC.length]);
                burst(g, ao.x, ao.y, ao.color || '#ffd07a', 5);
                break;
              }
            }
          }
          if (ao._lit) lit++;
        }
        if (lit === c.arenaObjs.length) {
          for (let i = 0; i < c.arenaObjs.length; i++) {
            c.arenaObjs[i]._lit = false;
            c.arenaObjs[i]._cd = 8.5;
          }
          c.fireworks.push({ x: boss.x, y: boss.y - 70, color: '#ffd07a', life: 0.9 });
          c.fireworks.push({ x: boss.x - 90, y: boss.y - 95, color: '#ffa6d5', life: 0.9 });
          c.fireworks.push({ x: boss.x + 90, y: boss.y - 95, color: '#9bf6ff', life: 0.9 });
          if (g.audio && g.audio.playReverieSymphony) g.audio.playReverieSymphony();
          progressGuardian(g, boss, 0.34, c.cfg.ritualMsg || 'HARMONY COMPLETE!', '#ffd07a');
        }
      }
    }
  };

  // -----------------------------------------------------------------------
  // WORLD-SPACE DRAWING (Viewport-Culled, Flat Eco Fills)
  // -----------------------------------------------------------------------
  const origDrawWorld = LI.drawWorld;
  LI.drawWorld = function (g, ctx, t) {
    origDrawWorld.call(this, g, ctx, t);
    const c = this.state && this.state._c16;
    if (!c || !g || !g.level) return;

    const camX = g.camera ? g.camera.x : 0;
    const viewL = camX - 160;
    const viewR = camX + (g.viewW || 1280) + 160;
    const p = g.player;
    const key = typeof g.promptKey === 'function' ? g.promptKey() : '[E]';

    ctx.save();

    // 1. Toys (Lantern Posts, Lotus Buds, Tea Kettles, Chimes, Sails, Bells, Nests, Feast)
    for (let i = 0; i < c.toys.length; i++) {
      const ty = c.toys[i];
      if (ty.x < viewL || ty.x > viewR) continue;
      ctx.save();
      ctx.translate(ty.x, ty.y);
      const col = ty.color || '#ffd07a';

      if (ty.kind === 'lotus_bud') {
        ctx.fillStyle = ty._bloomed ? '#4dff88' : '#ffa6d5';
        ctx.beginPath(); ctx.ellipse(0, 0, ty._bloomed ? 20 : 12, 8, 0, 0, Math.PI * 2); ctx.fill();
      } else if (ty.kind === 'steam_puff' || ty.kind === 'pinwheel') {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 16 + Math.sin(t * 4) * 3, 0, Math.PI * 2); ctx.stroke();
      } else if (ty.kind === 'crystal_chime') {
        ctx.fillStyle = ty._rung ? '#ffd07a' : '#e2c2ff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -34); ctx.lineTo(10, -16); ctx.lineTo(0, 0); ctx.lineTo(-10, -16);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (ty.kind === 'temple_bell') {
        ctx.fillStyle = '#5c4228';
        ctx.strokeStyle = '#ffd07a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-18, 0); ctx.lineTo(-12, -34); ctx.lineTo(12, -34); ctx.lineTo(18, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (ty.kind === 'feast_table') {
        ctx.fillStyle = '#3b201e';
        ctx.strokeStyle = '#ffd07a';
        ctx.lineWidth = 2;
        ctx.fillRect(-34, -18, 68, 18);
        ctx.strokeRect(-34, -18, 68, 18);
        ctx.fillStyle = '#ffa6d5';
        ctx.beginPath(); ctx.arc(-14, -22, 6, 0, Math.PI * 2); ctx.arc(0, -24, 7, 0, Math.PI * 2); ctx.arc(14, -22, 6, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#241745';
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-13, -32, 26, 32, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(0, -40 + Math.sin(t * 3.5) * 3, 7.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      if (ty.useKey && p && Math.hypot(p.x - ty.x, p.y - ty.y) < 72 && typeof g.queueLabel === 'function') {
        ctx.fillStyle = '#fff3d6';
        ctx.font = '800 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        g.queueLabel(ctx, key + ' ' + ty.name, ty.x, ty.y - 58);
      }
    }

    // 2. Poppable Bubbles & Firefly Clusters
    for (let i = 0; i < c.bubbles.length; i++) {
      const b = c.bubbles[i];
      if (b._popped || b.x < viewL || b.x > viewR) continue;
      ctx.fillStyle = 'rgba(155, 246, 255, 0.24)';
      ctx.strokeStyle = '#9bf6ff';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(b.x, b._cy || b.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (let i = 0; i < c.clusters.length; i++) {
      const cl = c.clusters[i];
      if (cl._got || cl.x < viewL || cl.x > viewR) continue;
      ctx.fillStyle = '#ffd07a';
      ctx.beginPath();
      ctx.arc(cl.x - 6, cl.y + Math.sin(t * 4 + i) * 4, 4, 0, Math.PI * 2);
      ctx.arc(cl.x + 6, cl.y + Math.cos(t * 4 + i) * 4, 4, 0, Math.PI * 2);
      ctx.arc(cl.x, cl.y - 7, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Musical Star-Thread Loom Tiles (L66)
    for (let i = 0; i < c.tiles.length; i++) {
      const tl = c.tiles[i];
      if (tl.x < viewL || tl.x > viewR) continue;
      ctx.fillStyle = tl._lit ? '#ffd07a' : 'rgba(215, 180, 255, 0.35)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.fillRect(tl.x - 24, tl.y - 6, 48, 8);
      ctx.strokeRect(tl.x - 24, tl.y - 6, 48, 8);
    }

    // 4. Village Reunion NPCs (L67)
    for (let i = 0; i < c.reunionNpcs.length; i++) {
      const rn = c.reunionNpcs[i];
      if (rn.x < viewL || rn.x > viewR) continue;
      ctx.save();
      ctx.translate(rn.x, rn.y);
      ctx.fillStyle = rn.robe;
      ctx.strokeStyle = rn.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-13, 0); ctx.lineTo(-10, -30); ctx.lineTo(10, -30); ctx.lineTo(13, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f3ccaa';
      ctx.beginPath(); ctx.arc(0, -37, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rn.color;
      ctx.beginPath(); ctx.moveTo(-11, -42); ctx.lineTo(0, -56); ctx.lineTo(11, -42); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (p && Math.hypot(p.x - rn.x, p.y - rn.y) < 72 && typeof g.queueLabel === 'function') {
        ctx.fillStyle = '#fff3d6';
        ctx.font = '800 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        g.queueLabel(ctx, key + ' Celebrate with ' + rn.name, rn.x, rn.y - 66);
      }
    }

    // 5. Baby Dragon Companion (L65)
    if (c.babyDragon) {
      const bd = c.babyDragon;
      ctx.fillStyle = '#ffd07a';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(bd.x, bd.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffa6d5';
      ctx.beginPath(); ctx.ellipse(bd.x - 10, bd.y - 4, 6, 3, -0.4, 0, Math.PI * 2); ctx.ellipse(bd.x + 10, bd.y - 4, 6, 3, 0.4, 0, Math.PI * 2); ctx.fill();
    }

    // 6. Arena Ritual Objects (Lanterns / Chimes / Hoops / Notes)
    for (let i = 0; i < c.arenaObjs.length; i++) {
      const ao = c.arenaObjs[i];
      if (ao.x < viewL || ao.x > viewR) continue;
      ctx.fillStyle = ao._lit ? '#ffd07a' : '#26184a';
      ctx.strokeStyle = ao.color || '#ffd07a';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(ao.x, ao.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // 7. Rising Wishing Lanterns, Gentle Waves & Fireworks
    for (let i = 0; i < c.risingLanterns.length; i++) {
      const rl = c.risingLanterns[i];
      ctx.fillStyle = '#ffd07a';
      ctx.fillRect(rl.x - 5, rl.y - 7, 10, 14);
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(rl.x - 3, rl.y - 4, 6, 8);
    }
    for (let i = 0; i < c.waves.length; i++) {
      const wv = c.waves[i];
      if (wv.x < viewL || wv.x > viewR) continue;
      ctx.fillStyle = wv.color || '#9bf6ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(wv.x, wv.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (let i = 0; i < c.fireworks.length; i++) {
      const fw = c.fireworks[i];
      const rad = (1 - fw.life / 0.9) * 58;
      ctx.strokeStyle = fw.color;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(fw.x, fw.y, rad, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  };

  // =======================================================================
  // REGISTER ALL 10 DREAMY CHAPTER 16 LEVELS (LEVELS 58-67)
  // =======================================================================
  reg('level58', {
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Lantern-Painter Mei', x: 1860, y: 610,
        color: '#ffd07a', robe: '#3d1c33',
        desc: 'Evening lantern artist! Paint a free wish for +2 Hearts & Lantern Honey, or a 1-time Pit-Float Safety.',
        optA: { label: 'Free: Honey + 2 Hearts', giveItem: 'lanternHoney', heal: 2, toast: 'Wish Painted! +1 Lantern Honey & +2 Hearts' },
        optB: { label: 'Free: Pit-Float Safety', pitFloatSave: true, fullMana: true, toast: 'Pit-Float Cloud Armed + Full Mana!' }
      }
    ],
    c16: {
      toys: [
        { kind: 'wishing_post', useKey: true, repeatable: true, name: 'Wishing Lantern Post', x: 1310, y: 425, color: '#ffd07a' },
        { kind: 'wishing_post', useKey: true, repeatable: true, name: 'Wishing Lantern Post', x: 1995, y: 610, color: '#ffd07a' }
      ],
      arenaObjs: [
        { x: 2880, y: 470, color: '#ffd07a' },
        { x: 3260, y: 470, color: '#ffd07a' }
      ],
      ritualMsg: 'HAKU BOWS IN FIREWORKS!'
    },
    tutorials: [
      { triggerX: 960, x: 1310, y: 400, tag: 'LANTERN', color: '#ffd07a', title: 'Wishing Lantern Posts', sub: 'Tap [E] to release a rising sky-lantern for 18s Soft Glide & Gold Magnet!' },
      { triggerX: 1650, x: 1860, y: 580, tag: 'ARTIST', color: '#ffa6d5', title: 'Lantern-Painter Mei', sub: 'Tap [E] for a free painted wish: Lantern Honey + Heal or Pit-Float Safety!' },
      { triggerX: 2700, x: 2880, y: 470, tag: 'DUET', color: '#ffd07a', title: 'Light 2 Arena Lanterns', sub: 'Shoot both glowing lanterns in the pavilion so Haku bows in celebration!' }
    ]
  });

  reg('level59', {
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Koi-Watcher Ren', x: 1840, y: 600,
        color: '#9bf6ff', robe: '#123347',
        desc: 'Moonlit angler! Toss breadcrumbs to summon a leaping Golden Koi for +2 Diamonds & Full Mana!',
        optA: { label: '10G: Golden Koi Leap', costGold: 10, giveDiamonds: 2, giveGold: 30, fullMana: true, toast: 'Golden Koi Leaps! +2 Diamonds, +30G & Full Mana!' },
        optB: { label: 'Free: Peaceful Ripples', heal: 2, fullMana: true, toast: 'Peaceful Ripples: +2 Hearts & Full Mana!' }
      }
    ],
    c16: {
      toys: [
        { kind: 'lotus_bud', name: 'Lotus Bud', x: 655, y: 585, color: '#9bf6ff' },
        { kind: 'lotus_bud', name: 'Lotus Bud', x: 1055, y: 525, color: '#9bf6ff' },
        { kind: 'lotus_bud', name: 'Lotus Bud', x: 2215, y: 550, color: '#9bf6ff' }
      ],
      bubbles: [
        { x: 920, y: 465 },
        { x: 1620, y: 475 },
        { x: 2430, y: 430 }
      ],
      guardianWaves: true
    },
    tutorials: [
      { triggerX: 380, x: 655, y: 585, tag: 'LOTUS', color: '#9bf6ff', title: 'Blooming Lotus Pads', sub: 'Approach pink lotus buds to bloom wide bridges & gain 15s +28% Water-Skim speed!' },
      { triggerX: 740, x: 920, y: 465, tag: 'BUBBLES', color: '#e2c2ff', title: 'Pop Mist Bubbles', sub: 'Shoot floating bubbles for musical chimes, +25 Mana & +10 Gold!' },
      { triggerX: 1640, x: 1840, y: 570, tag: 'KOI', color: '#ffd07a', title: 'Koi-Watcher Ren', sub: 'Tap [E] on the dock to summon a leaping Golden Koi for Diamonds!' }
    ]
  });

  reg('level60', {
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Tea-Master Oolong', x: 1840, y: 565,
        color: '#d7b4ff', robe: '#2b1b4d',
        desc: 'Complimentary steep! Choose a fragrant cup to enjoy across the cloud terrace:',
        optA: { label: 'Free: Lavender Cloud', zeroG: true, fullMana: true, toast: 'Lavender Cloud Tea: 30s Zero-G Float & Full Mana!' },
        optB: { label: 'Free: Honey Jasmine', buff: { label: 'HONEY JASMINE', color: '#ffd07a', duration: 30, speedMult: 1.35, twinBolts: true, toast: 'Honey Jasmine Tea: +35% Speed & Twin Spells!' } }
      }
    ],
    c16: {
      cloudCushion: true,
      toys: [
        { kind: 'tea_kettle', useKey: true, repeatable: true, name: 'Steeping Tea Kettle', x: 840, y: 505, color: '#d7b4ff' },
        { kind: 'tea_kettle', useKey: true, repeatable: true, name: 'Steeping Tea Kettle', x: 1980, y: 565, color: '#d7b4ff' },
        { kind: 'steam_puff', name: 'Sleepy Steam-Puff', x: 1440, y: 495, color: '#e2c2ff' },
        { kind: 'steam_puff', name: 'Sleepy Steam-Puff', x: 2210, y: 515, color: '#e2c2ff' }
      ],
      guardianWaves: true
    },
    tutorials: [
      { triggerX: 560, x: 840, y: 480, tag: 'TEA', color: '#d7b4ff', title: 'Steeping Tea Kettles', sub: 'Shoot or tap [E] for warm steam lifts & Heart regen—and soft clouds catch every fall!' },
      { triggerX: 1640, x: 1840, y: 535, tag: 'HOST', color: '#ffd07a', title: 'Tea-Master Oolong', sub: 'Tap [E] for a free cup of Lavender Cloud (Zero-G) or Honey Jasmine (Speed + Twin)!' }
    ]
  });

  reg('level61', {
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Firefly-Poet Kavi', x: 1820, y: 585,
        color: '#ffd07a', robe: '#23164a',
        desc: 'Twilight Poem: "We carry tiny lanterns through purple boughs, blinking softly at dusk—who are we?"',
        optA: { label: 'Fireflies', giveDiamonds: 3, giveGold: 80, fullRestore: true, toast: 'Poetic! +3 Diamonds, +80G & Full Restore!' },
        optB: { label: 'Falling Stars', shield: true, giveGold: 40, toast: 'Lovely image! Take a Frost Shield & +40G.' }
      }
    ],
    c16: {
      clusters: [
        { x: 850, y: 445 },
        { x: 1265, y: 345 },
        { x: 1845, y: 245 }
      ],
      guardianWaves: true
    },
    tutorials: [
      { triggerX: 620, x: 850, y: 445, tag: 'FIREFLIES', color: '#ffd07a', title: 'Gather 3 Firefly Clusters', sub: 'Touch all 3 golden clusters to awaken Canopy Radiance: auto-loot & calm aura!' },
      { triggerX: 1620, x: 1820, y: 555, tag: 'POET', color: '#ffa6d5', title: 'Firefly-Poet Kavi', sub: 'Tap [E] to finish Kavi twilight poem for +3 Diamonds & Full Restore!' }
    ]
  });

  reg('level62', {
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Astronomer Lyra', x: 1225, y: 390,
        color: '#e2c2ff', robe: '#16204a', duration: 18, rewardGold: 90, rewardDiamonds: 3, rewardWard: 2,
        rings: [{ x: 1520, y: 310 }, { x: 1855, y: 245 }, { x: 2180, y: 345 }],
        startToast: 'Glide gently through 3 Constellation Stars in 18s!'
      }
    ],
    c16: {
      toys: [
        { kind: 'crystal_chime', name: 'Crystal Chime C', x: 860, y: 450, freq: 523.25 },
        { kind: 'crystal_chime', name: 'Crystal Chime E', x: 1340, y: 345, freq: 659.25 },
        { kind: 'crystal_chime', name: 'Crystal Chime G', x: 1960, y: 530, freq: 783.99 }
      ],
      arenaObjs: [
        { x: 2920, y: 460, color: '#e2c2ff' },
        { x: 3320, y: 460, color: '#ffd07a' }
      ],
      ritualMsg: 'NOCTIS DAZZLED IN STARLIGHT!'
    },
    tutorials: [
      { triggerX: 620, x: 860, y: 450, tag: 'CHIMES', color: '#e2c2ff', title: 'Shoot 3 Hanging Crystal Chimes', sub: 'Ring all 3 crystal chimes to play a Moon-Chord & unlock Twin Echo + 2 Diamonds!' },
      { triggerX: 1050, x: 1225, y: 365, tag: 'GLIDE', color: '#ffd07a', title: 'Astronomer Lyra Tour', sub: 'Tap [E] for a relaxed 18s Constellation Glide awarding +90G, +3D & 2-Hit Moon Ward!' },
      { triggerX: 2740, x: 2920, y: 460, tag: 'DUET', color: '#e2c2ff', title: 'Ring 2 Owl Chimes', sub: 'Shoot both glass chimes in the conservatory to charm Noctis!' }
    ]
  });

  reg('level63', {
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Kite-Maker Soren', x: 1235, y: 390,
        color: '#ffa6d5', robe: '#361942', duration: 16, rewardGold: 100, rewardDiamonds: 3, rewardWard: 2,
        rings: [{ x: 1520, y: 315 }, { x: 1885, y: 245 }, { x: 2245, y: 345 }],
        startToast: 'Soar through 3 Silk Kites for Eternal Glide Aura!'
      }
    ],
    c16: {
      toys: [
        { kind: 'wind_sail', useKey: true, repeatable: true, name: 'Wind-Chime Sail', x: 430, y: 610, color: '#ffa6d5' },
        { kind: 'wind_sail', useKey: true, repeatable: true, name: 'Wind-Chime Sail', x: 1350, y: 390, color: '#ffa6d5' },
        { kind: 'wind_sail', useKey: true, repeatable: true, name: 'Wind-Chime Sail', x: 2040, y: 585, color: '#ffa6d5' },
        { kind: 'pinwheel', name: 'Gust-Pinwheel', x: 1090, y: 460, color: '#ffd07a' },
        { kind: 'pinwheel', name: 'Gust-Pinwheel', x: 2280, y: 495, color: '#ffd07a' }
      ],
      guardianWaves: true
    },
    tutorials: [
      { triggerX: 250, x: 430, y: 580, tag: 'SAILS', color: '#ffa6d5', title: 'Unfurl Wind-Chime Sails', sub: 'Shoot or tap [E] for 16s Petal Tailwind (+32% Speed, Glide & 3-Way Petal Fan)!' },
      { triggerX: 1060, x: 1235, y: 365, tag: 'KITES', color: '#ffd07a', title: 'Kite-Maker Soren Relay', sub: 'Tap [E] to soar through 3 Kites for Eternal Glide Aura, +100G & +3 Diamonds!' }
    ]
  });

  reg('level64', {
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Bell-Tender Mira', x: 1850, y: 595,
        color: '#ffd07a', robe: '#1a3647',
        desc: 'Shrine keeper! Receive a free Harmonic Blessing, or trade 25G for Reverie Dew + 3 Hearts.',
        optA: { label: '25G: Dew + 3 Hearts', costGold: 25, giveItem: 'reverieDew', heal: 3, toast: '+1 Reverie Dew & +3 Hearts!' },
        optB: { label: 'Free: Harmonic Shield', shield: true, fullMana: true, toast: 'Harmonic Blessing: Shield & Full Mana!' }
      }
    ],
    c16: {
      toys: [
        { kind: 'temple_bell', name: 'Resonance Temple Bell', x: 880, y: 535, color: '#ffd07a' },
        { kind: 'temple_bell', name: 'Resonance Temple Bell', x: 2010, y: 595, color: '#ffd07a' },
        { kind: 'temple_bell', name: 'Resonance Temple Bell', x: 2950, y: 610, color: '#ffd07a' }
      ],
      guardianWaves: true,
      altHeight: true
    },
    tutorials: [
      { triggerX: 640, x: 880, y: 510, tag: 'BELLS', color: '#ffd07a', title: 'Shoot Resonance Temple Bells', sub: 'Ringing bronze bells restores +25 Mana and turns nearby enemy orbs into Gold coins!' },
      { triggerX: 1650, x: 1850, y: 565, tag: 'SHRINE', color: '#9bf6ff', title: 'Bell-Tender Mira', sub: 'Tap [E] for Reverie Dew + Heal or a free Harmonic Shield!' }
    ]
  });

  reg('level65', {
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Nest-Keeper Orla', x: 1220, y: 380,
        color: '#ffd07a', robe: '#3b1e47', duration: 20, rewardGold: 120, rewardDiamonds: 4, rewardWard: 3,
        rings: [{ x: 1480, y: 310 }, { x: 1740, y: 235 }, { x: 1980, y: 235 }, { x: 2220, y: 335 }, { x: 2500, y: 410 }],
        startToast: 'Enjoy the 5-Ring Dragon-Flight Tour!'
      }
    ],
    c16: {
      cloudCushion: true,
      toys: [
        { kind: 'cheer_nest', name: 'Hatchling Cheer Perch', x: 875, y: 485, color: '#ffd07a' },
        { kind: 'cheer_nest', name: 'Hatchling Cheer Perch', x: 1920, y: 580, color: '#ffa6d5' }
      ],
      arenaObjs: [
        { x: 2950, y: 430, color: '#ffd07a' },
        { x: 3180, y: 375, color: '#fff3d6' },
        { x: 3390, y: 430, color: '#ffa6d5' }
      ],
      ritualMsg: 'SKY-MOTHER FLIGHT DUET!'
    },
    tutorials: [
      { triggerX: 620, x: 875, y: 460, tag: 'HATCHLING', color: '#ffd07a', title: 'Hatchling Cheer Perches', sub: 'Walk past cozy cliff nests to invite a baby dragon that tosses +10G & Mana for 25s!' },
      { triggerX: 1050, x: 1220, y: 355, tag: 'TOUR', color: '#ffa6d5', title: 'Orla Dragon-Flight Tour', sub: 'Tap [E] for a breezy 5-Ring Flight Tour awarding +120G, +4D & 3-Hit Ward!' },
      { triggerX: 2780, x: 3180, y: 375, tag: 'DUET', color: '#fff3d6', title: 'Light 3 Star-Hoops', sub: 'Shoot all 3 floating Star-Hoops to complete Elder Sky-Mother celebratory flight!' }
    ]
  });

  reg('level66', {
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Lullaby Harpist Aria', x: 1860, y: 580,
        color: '#d7b4ff', robe: '#1a1a4a',
        desc: 'Aurora Harmony: Which chord completes the starlight lullaby?',
        optA: { label: 'Warm Major Chord', giveDiamonds: 4, giveGold: 120, fullRestore: true, toast: 'Celestial Harmony! +4 Diamonds, +120G & Full Restore!' },
        optB: { label: 'Dreamy Pentatonic', giveDiamonds: 4, giveGold: 120, fullRestore: true, toast: 'Velvet Resonance! +4 Diamonds, +120G & Full Restore!' }
      }
    ],
    c16: {
      cloudCushion: true,
      tiles: [
        { x: 460, y: 610 }, { x: 850, y: 545 }, { x: 1280, y: 470 },
        { x: 1710, y: 580 }, { x: 2040, y: 580 }, { x: 2490, y: 500 }
      ],
      bubbles: [
        { x: 980, y: 475 },
        { x: 1410, y: 395 },
        { x: 2620, y: 430 }
      ],
      arenaObjs: [
        { x: 2980, y: 445, color: '#9bf6ff' },
        { x: 3210, y: 390, color: '#d7b4ff' },
        { x: 3420, y: 445, color: '#ffd07a' }
      ],
      ritualMsg: 'NIGHT-SONG SYMPHONY COMPLETE!'
    },
    tutorials: [
      { triggerX: 280, x: 460, y: 595, tag: 'TILES', color: '#d7b4ff', title: 'Musical Star-Thread Tiles', sub: 'Walk across 6 glowing bridge tiles to play a lullaby scale & trigger Lullaby Overdrive!' },
      { triggerX: 1660, x: 1860, y: 550, tag: 'HARPIST', color: '#9bf6ff', title: 'Lullaby Harpist Aria', sub: 'Tap [E] to play a peaceful chord harmony—every choice rewards +4D & Full Restore!' },
      { triggerX: 2800, x: 3210, y: 390, tag: 'SYMPHONY', color: '#ffd07a', title: 'Play 3 Music Notes', sub: 'Shoot the 3 glowing sky notes to complete Night-Song Seraph symphony!' }
    ]
  });

  reg('level67', {
    c16: {
      cloudCushion: true,
      toys: [
        { kind: 'festival_lantern', useKey: true, repeatable: true, name: 'Launch Festival Lantern', x: 520, y: 610, color: '#ffd07a' },
        { kind: 'feast_table', useKey: true, repeatable: true, name: 'Festival Feast Table', x: 1320, y: 575, color: '#ffa6d5' },
        { kind: 'festival_lantern', useKey: true, repeatable: true, name: 'Launch Festival Lantern', x: 2150, y: 575, color: '#ffd07a' }
      ],
      reunionNpcs: [
        { name: 'Elder Oakhart', x: 720, y: 610, color: '#7db556', robe: '#1d3626', gold: 80, diamonds: 2, ward: 1, tag: 'ELDER GIFT +80G +2D', line: 'From our tiny village soil to the highest bough—you brought light back to every root and star!' },
        { name: 'Witch Morwenna', x: 1120, y: 575, color: '#d7b4ff', robe: '#2b1647', gold: 80, diamonds: 2, tag: 'MORWENNA GIFT +80G +2D', line: 'Heh-heh! Brewed a celebratory cauldron of Reverie Tea just for you—here is my finest stash!' },
        { name: 'Archmage Zephyr', x: 1810, y: 575, color: '#9bf6ff', robe: '#15294a', gold: 100, diamonds: 3, ward: 2, tag: 'ZEPHYR GIFT +100G +3D', line: 'Watching your dragons soar across sixteen realms has been the greatest wonder of my life.' },
        { name: 'Pip the Forager', x: 2340, y: 575, color: '#ffd07a', robe: '#3d2817', gold: 90, diamonds: 3, tag: 'PIP GIFT +90G +3D', line: 'Remember when you rescued me in Whispering Woods? Look at us now—throwing a festival in the clouds!' }
      ],
      arenaObjs: [
        { x: 2920, y: 440, color: '#ffd07a' },
        { x: 3160, y: 380, color: '#ffa6d5' },
        { x: 3400, y: 440, color: '#9bf6ff' }
      ],
      ritualMsg: 'THE WORLD TREE BLOOMS IN FIREWORKS!'
    },
    tutorials: [
      { triggerX: 280, x: 520, y: 580, tag: 'FESTIVAL', color: '#ffd07a', title: 'Launch Wishing Lanterns', sub: 'Tap [E] to fill the twilight sky with drifting lanterns & enjoy infinite Festival Sweets!' },
      { triggerX: 560, x: 720, y: 580, tag: 'REUNION', color: '#7db556', title: 'Village Reunion Promenade', sub: 'Celebrate with Elder Oakhart, Morwenna, Zephyr & Pip along the deck for keepsake gifts!' },
      { triggerX: 2640, x: 3160, y: 380, tag: 'FINALE', color: '#ffa6d5', title: 'Light 3 Celebration Lanterns', sub: 'Shoot all 3 lanterns to dance beneath the Blooming World Tree & trigger Grand Fireworks!' }
    ]
  });
})();
