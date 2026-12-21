'use strict';

// =========================================================================
// BIOME VARIETY UPGRADE: CHAPTER BACKGROUNDS, WEATHER, PLATFORM MECHANICS,
// LAYOUT VARIETY (HIGH/LOW ROADS, VERTICAL TOWERS, RUNE SEALS) & BOSS MODES
// =========================================================================

(function initBiomeVariety() {
  const ENHANCED_LEVELS = new Set();

  function getActiveBoss(g) {
    const b = g.miniBoss || g.boss || null;
    if (!b || b.dead || (typeof b.hp === 'number' && b.hp <= 0)) return null;
    return b;
  }

  function getChapter(g) {
    return (g && g.level && g.level.chapter) ? g.level.chapter : 1;
  }

  function getTheme(ch) {
    const map = {
      2: 'embers', 3: 'abyss', 4: 'starforge', 5: 'dream',
      6: 'singularity', 7: 'boreal', 8: 'dunes', 9: 'stormglass',
      10: 'dawn', 11: 'verdant', 12: 'astral', 13: 'clockwork',
      14: 'caldera', 15: 'zenith'
    };
    return map[ch] || 'default';
  }

  const BiomeVariety = {
    levelId: null,
    particles: [],
    lightningAlpha: 0,
    lightningX: 0,
    lightningTimer: 3.5,
    windTimer: 0,
    windActive: false,
    windDir: 1,
    warpCd: 0,
    runes: [],
    runesBonusGiven: false,
    bossState: null,

    // ---------------------------------------------------------------------
    // 1. ENHANCE LEVEL LAYOUTS & TAG PLATFORMS (Safe for Ch.2–15 tutorials)
    // ---------------------------------------------------------------------
    enhanceLevelData(level) {
      if (!level || !level.id || (level.chapter || 1) < 2) return;
      if (ENHANCED_LEVELS.has(level.id)) return;
      ENHANCED_LEVELS.add(level.id);

      const ch = level.chapter || 2;
      const num = parseInt(String(level.id).replace(/\D+/g, ''), 10) || ch;
      const w = level.width || 3600;
      const plats = level.platforms || [];

      // Keep spawn/tutorial area (x < 920) & boss arena (x > w - 1020) safe
      const midPlats = plats.filter(p => p.x > 920 && p.x < w - 1020 && p.w <= 340 && !p.phase);

      // Tag platforms with chapter-specific physics & visuals
      midPlats.forEach((p, i) => {
        if ((ch === 2 || ch === 8 || ch === 14) && i % 2 === 0) {
          p.bvType = 'crumble';
          p._origY = p.y;
        } else if ((ch === 3 || ch === 7) && i % 2 === 0) {
          p.bvType = 'ice';
        } else if (ch === 4 || ch === 6 || ch === 13 || ch === 15) {
          p.bvType = 'moving';
          p._baseX = p.x;
          p._baseY = p.y;
          p._axis = i % 2 === 0 ? 'x' : 'y';
          p._amp = i % 2 === 0 ? 78 : 56;
          p._spd = 1.25 + (i % 3) * 0.25;
          p._phase = i * 1.4;
        }
      });

      // Layout A: High-Road Sky Route + Paired Warp Portals (num % 2 === 0)
      level._bvWarps = level._bvWarps || [];
      if (num % 2 === 0 && w >= 3000) {
        const style = (plats[0] && plats[0].style) || 'stone';
        const skyY = 200;
        plats.push(
          { x: 1080, y: skyY + 35, w: 170, h: 22, style, bvType: ch === 7 ? 'ice' : 'sky' },
          { x: 1380, y: skyY, w: 190, h: 22, style, bvType: 'moving', _baseX: 1380, _baseY: skyY, _axis: 'x', _amp: 65, _spd: 1.4, _phase: 0.6 },
          { x: 1740, y: skyY - 15, w: 200, h: 22, style, bvType: 'crumble', _origY: skyY - 15 },
          { x: 2090, y: skyY + 20, w: 180, h: 22, style, bvType: 'sky' }
        );
        level._bvWarps.push({
          ax: 980, ay: 420,
          bx: 1125, by: skyY - 10,
          color: '#7cf7ff'
        });
        if (level.collectibles) {
          level.collectibles.push(
            { kind: 'diamond', x: 1470, y: skyY - 38 },
            { kind: 'gold', x: 1840, y: skyY - 52 },
            { kind: 'diamond', x: 2180, y: skyY - 18 }
          );
        }
      } else if (w >= 3000) {
        // Layout B: Vertical Ascent Tower + Drop Warp in mid-realm
        const style = (plats[0] && plats[0].style) || 'stone';
        plats.push(
          { x: 1520, y: 455, w: 150, h: 22, style, bvType: 'moving', _baseX: 1520, _baseY: 455, _axis: 'y', _amp: 58, _spd: 1.5, _phase: 0 },
          { x: 1760, y: 315, w: 165, h: 22, style, bvType: 'crumble', _origY: 315 },
          { x: 1540, y: 195, w: 195, h: 22, style, bvType: 'sky' }
        );
        level._bvWarps.push({
          ax: 1640, ay: 155,
          bx: 2380, by: 410,
          color: '#ff85d0'
        });
        if (level.collectibles) {
          level.collectibles.push(
            { kind: 'gold', x: 1600, y: 158 },
            { kind: 'diamond', x: 1680, y: 155 }
          );
        }
      }
    },

    onLevelLoaded(g) {
      if (!g || !g.level) return;
      this.enhanceLevelData(g.level);
      this.levelId = g.level.id;
      this.warpCd = 0;
      this.windTimer = 0;
      this.windActive = false;
      this.lightningAlpha = 0;
      this.runesBonusGiven = false;

      // Reset platform runtime states
      for (const p of (g.level.platforms || [])) {
        if (p.bvType === 'crumble') {
          p._crumbleState = 'solid';
          p._crumbleTimer = 0;
          if (typeof p._origY === 'number') p.y = p._origY;
        }
        if (p.bvType === 'moving') {
          p._dx = 0;
          p._dy = 0;
        }
      }

      // Initialize 3 Ancient Seal Runes on non-intro Ch.2–15 levels
      const ch = getChapter(g);
      const num = parseInt(String(g.level.id).replace(/\D+/g, ''), 10) || 1;
      const introIds = new Set(['level1','level6','level9','level12','level15','level18','level21','level24','level27','level30','level33','level38','level43','level48','level53']);
      this.runes = [];
      if (ch >= 2 && !introIds.has(g.level.id)) {
        this.runes = [
          { x: 1020, y: 240, collected: false },
          { x: 1840, y: 185, collected: false },
          { x: 2460, y: 390, collected: false }
        ];
      }

      // Reset ambient weather pool
      this.particles = [];
      for (let i = 0; i < 14; i++) {
        this.particles.push({
          x: Math.random() * 1400,
          y: Math.random() * 820,
          s: 1.4 + Math.random() * 2.6,
          vx: (Math.random() - 0.5) * 28,
          vy: 18 + Math.random() * 44,
          phase: Math.random() * Math.PI * 2
        });
      }

      // Initialize chapter boss mechanic
      const modeIdx = ch % 3;
      this.bossState = {
        mode: ch < 2 ? 'standard' : (modeIdx === 2 ? 'swoop' : modeIdx === 0 ? 'crystal' : 'twin'),
        timer: 2.5,
        phase: 'idle',
        baseY: null,
        targetX: 0,
        targetY: 0,
        crystal: null,
        shieldDownTimer: 0,
        twin: null,
        twinShotCd: 2.2,
        lastHp: null
      };
    },

    // ---------------------------------------------------------------------
    // 2. UPDATE LOOP (PLATFORMS, WIND, WARPS, RUNES, WEATHER, BOSSES)
    // ---------------------------------------------------------------------
    update(g, dt) {
      if (!g || !g.level) return;
      if (this.levelId !== g.level.id) this.onLevelLoaded(g);
      if (g.mode !== 'playing') return;

      const ch = getChapter(g);
      const t = g.time || performance.now() * 0.001;
      const p = g.player;
      if (this.warpCd > 0) this.warpCd = Math.max(0, this.warpCd - dt);

      // A. Update Moving, Crumbling & Ice Platforms
      for (const plat of (g.level.platforms || [])) {
        if (plat.bvType === 'moving') {
          const prevX = plat.x;
          const prevY = plat.y;
          if (plat._axis === 'x') {
            plat.x = plat._baseX + Math.sin(t * plat._spd + plat._phase) * plat._amp;
          } else {
            plat.y = plat._baseY + Math.sin(t * plat._spd + plat._phase) * plat._amp;
          }
          plat._dx = plat.x - prevX;
          plat._dy = plat.y - prevY;

          // Carry player when standing on moving platform
          if (p && p.onGround && p.x >= plat.x - 16 && p.x <= plat.x + plat.w + 16 && Math.abs(p.y - plat.y) < 16) {
            p.x += plat._dx;
            p.y += plat._dy;
          }
        } else if (plat.bvType === 'crumble') {
          if (plat._crumbleState === 'solid') {
            if (p && p.onGround && p.x >= plat.x - 12 && p.x <= plat.x + plat.w + 12 && Math.abs(p.y - plat.y) < 12) {
              plat._crumbleState = 'shaking';
              plat._crumbleTimer = 0.85;
            }
          } else if (plat._crumbleState === 'shaking') {
            plat._crumbleTimer -= dt;
            if (plat._crumbleTimer <= 0) {
              plat._crumbleState = 'gone';
              plat._crumbleTimer = 3.2;
              plat.y = 9999; // Temporarily drop out of collision
              for (let k = 0; k < 8; k++) {
                if (g.spawnParticle) {
                  g.spawnParticle({
                    x: plat.x + Math.random() * plat.w,
                    y: plat._origY + 6,
                    vx: (Math.random() - 0.5) * 90,
                    vy: 40 + Math.random() * 90,
                    r: 3, color: '#ff9100', life: 0.45
                  });
                }
              }
            }
          } else if (plat._crumbleState === 'gone') {
            plat._crumbleTimer -= dt;
            if (plat._crumbleTimer <= 0) {
              plat._crumbleState = 'solid';
              plat.y = plat._origY;
            }
          }
        } else if (plat.bvType === 'ice') {
          if (p && p.onGround && p.x >= plat.x - 10 && p.x <= plat.x + plat.w + 10 && Math.abs(p.y - plat.y) < 12) {
            if (Math.abs(p.vx) > 25 && Math.abs(p.vx) < 390) {
              p.vx *= 1 + Math.min(0.08, dt * 3.2);
            }
          }
        }
      }

      // B. Wind Gusts (Ch. 9 & 11) and Underwater Currents (Ch. 3)
      if (ch === 3 || ch === 9 || ch === 11) {
        this.windTimer += dt;
        const cycle = this.windTimer % 9.5;
        this.windActive = cycle > 5.0;
        if (cycle < 0.05) this.windDir = Math.random() > 0.5 ? 1 : -1;
        if (this.windActive && p) {
          const force = ch === 3 ? 65 : 105;
          p.vx += this.windDir * force * dt;
        }
      } else {
        this.windActive = false;
      }

      // C. Paired Warp Portals
      if (p && this.warpCd <= 0 && g.level._bvWarps) {
        for (const wp of g.level._bvWarps) {
          const dA = Math.hypot(p.x - wp.ax, (p.y - 22) - wp.ay);
          const dB = Math.hypot(p.x - wp.bx, (p.y - 22) - wp.by);
          if (dA < 30 || dB < 30) {
            const toB = dA < 30;
            p.x = toB ? wp.bx : wp.ax;
            p.y = (toB ? wp.by : wp.ay) + 12;
            p.vy = -180;
            this.warpCd = 1.45;
            if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
            if (g.addFloatingText) g.addFloatingText(p.x, p.y - 42, 'WARP!', wp.color || '#7cf7ff');
            break;
          }
        }
      }

      // D. 3 Ancient Seal Runes Side-Objective
      if (p && this.runes.length) {
        let count = 0;
        for (const r of this.runes) {
          if (!r.collected && Math.hypot(p.x - r.x, (p.y - 24) - r.y) < 34) {
            r.collected = true;
            if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
            if (g.addFloatingText) g.addFloatingText(r.x, r.y - 26, 'SEAL RUNE!', '#ffd54a');
          }
          if (r.collected) count++;
        }
        if (count === this.runes.length && !this.runesBonusGiven) {
          this.runesBonusGiven = true;
          g.gold = (g.gold || 0) + 75;
          g.diamonds = (g.diamonds || 0) + 3;
          p.mana = p.maxMana;
          const boss = getActiveBoss(g);
          if (boss) boss.hp = Math.max(1, Math.round(boss.hp * 0.8));
          if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
          if (g.addFloatingText) g.addFloatingText(p.x, p.y - 54, 'ALL 3 RUNES! +75G +3💎 Boss -20% HP', '#ffd54a');
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        }
      }

      // E. Weather Particles & Storm Lightning
      const theme = getTheme(ch);
      for (const pt of this.particles) {
        if (theme === 'embers' || theme === 'caldera') {
          pt.y -= pt.vy * 0.7 * dt;
          pt.x += Math.sin(t * 2 + pt.phase) * 20 * dt;
          if (pt.y < -10) { pt.y = 820; pt.x = Math.random() * 1400; }
        } else if (theme === 'abyss') {
          pt.y -= pt.vy * 0.45 * dt;
          pt.x += Math.sin(t * 1.8 + pt.phase) * 14 * dt;
          if (pt.y < -10) { pt.y = 820; pt.x = Math.random() * 1400; }
        } else if (theme === 'stormglass') {
          pt.y += pt.vy * 8.5 * dt;
          pt.x -= 160 * dt;
          if (pt.y > 820 || pt.x < -20) { pt.y = -15; pt.x = Math.random() * 1600; }
        } else if (theme === 'dunes') {
          pt.x -= (150 + pt.vy * 2) * dt;
          pt.y += Math.sin(t * 3 + pt.phase) * 12 * dt;
          if (pt.x < -20) { pt.x = 1420; pt.y = Math.random() * 800; }
        } else {
          pt.y += pt.vy * 0.75 * dt;
          pt.x += (pt.vx + Math.sin(t + pt.phase) * 18) * dt;
          if (pt.y > 820) { pt.y = -10; pt.x = Math.random() * 1400; }
          if (pt.x < -20) pt.x = 1420;
          if (pt.x > 1420) pt.x = -20;
        }
      }

      if (theme === 'stormglass') {
        if (this.lightningAlpha > 0) this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 2.8);
        this.lightningTimer -= dt;
        if (this.lightningTimer <= 0) {
          this.lightningTimer = 4.2 + Math.random() * 5.0;
          this.lightningAlpha = 0.12;
          this.lightningX = 140 + Math.random() * 900;
        }
      }

      // F. Distinct Boss Mechanics (Swoop / Shield Crystal / Twin Phantom)
      this.updateBossMechanic(g, dt, t);
    },

    updateBossMechanic(g, dt, t) {
      const boss = getActiveBoss(g);
      const st = this.bossState;
      const p = g.player;
      if (!boss || !st || !p || st.mode === 'standard') return;
      if (Math.abs(p.x - boss.x) > 760) return; // Only engage when player is in arena

      if (st.baseY === null) st.baseY = boss.y;

      // 1. SWOOPING / DIVING BOSS
      if (st.mode === 'swoop') {
        st.timer -= dt;
        if (st.phase === 'idle' && st.timer <= 0) {
          st.phase = 'rise';
          st.timer = 0.9;
        } else if (st.phase === 'rise') {
          boss.y += ((st.baseY - 175) - boss.y) * Math.min(1, dt * 4.5);
          if (st.timer <= 0) {
            st.phase = 'telegraph';
            st.timer = 0.75;
            st.targetX = p.x;
            st.targetY = p.y - 24;
          }
        } else if (st.phase === 'telegraph') {
          if (st.timer <= 0) {
            st.phase = 'dive';
            st.timer = 0.7;
          }
        } else if (st.phase === 'dive') {
          boss.x += (st.targetX - boss.x) * Math.min(1, dt * 6.5);
          boss.y += (st.targetY - boss.y) * Math.min(1, dt * 6.5);
          if (st.timer <= 0) {
            st.phase = 'return';
            st.timer = 1.0;
          }
        } else if (st.phase === 'return') {
          boss.y += (st.baseY - boss.y) * Math.min(1, dt * 4.0);
          if (st.timer <= 0) {
            st.phase = 'idle';
            st.timer = 4.2;
          }
        }
      }

      // 2. SHIELDED CRYSTAL BOSS
      if (st.mode === 'crystal') {
        if (st.shieldDownTimer > 0) {
          st.shieldDownTimer -= dt;
        } else if (!st.crystal) {
          const cx = ((boss.minX || boss.x - 160) + (boss.maxX || boss.x + 160)) * 0.5;
          st.crystal = { x: cx, y: st.baseY - 145, hp: 110, maxHp: 110, hitFlash: 0 };
        }

        if (st.crystal) {
          // 60% damage reduction while crystal is intact
          if (st.lastHp !== null && boss.hp < st.lastHp) {
            const lost = st.lastHp - boss.hp;
            boss.hp = Math.min(boss.maxHp, boss.hp + lost * 0.6);
          }
          if (st.crystal.hitFlash > 0) st.crystal.hitFlash -= dt;
          st.crystal.y = (st.baseY - 145) + Math.sin(t * 3.2) * 14;

          // Check player & dragon projectiles hitting crystal
          const pools = [
            g.projectiles, g.spells, g.playerProjectiles,
            g.ch2 && g.ch2.dragonProjectiles
          ];
          for (const pool of pools) {
            if (!Array.isArray(pool)) continue;
            for (const proj of pool) {
              if (!proj || proj._bvHitCrystal) continue;
              if (Math.hypot(proj.x - st.crystal.x, proj.y - st.crystal.y) < 30) {
                proj._bvHitCrystal = true;
                st.crystal.hp -= (proj.dmg || proj.damage || 26);
                st.crystal.hitFlash = 0.14;
                if (!proj.pierce) proj.life = 0;
              }
            }
          }

          if (st.crystal.hp <= 0) {
            st.crystal = null;
            st.shieldDownTimer = 9.0;
            boss.stunTimer = Math.max(boss.stunTimer || 0, 2.5);
            g.gold = (g.gold || 0) + 25;
            if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
            if (g.addFloatingText) g.addFloatingText(boss.x, boss.y - 62, 'SHIELD SHATTERED! +25G', '#7cf7ff');
          }
        }
        st.lastHp = boss.hp;
      }

      // 3. TWIN PHANTOM BOSS
      if (st.mode === 'twin') {
        const midX = ((boss.minX || boss.x - 200) + (boss.maxX || boss.x + 200)) * 0.5;
        const twinX = midX + (midX - boss.x);
        const twinY = st.baseY - 45 + Math.sin(t * 3.5) * 26;
        st.twin = { x: twinX, y: twinY };
        st.twinShotCd -= dt;
        if (st.twinShotCd <= 0 && Array.isArray(g.enemyProjectiles)) {
          st.twinShotCd = 2.4;
          const ang = Math.atan2((p.y - 24) - twinY, p.x - twinX);
          g.enemyProjectiles.push({
            x: twinX, y: twinY,
            vx: Math.cos(ang) * 265, vy: Math.sin(ang) * 265,
            color: boss.color || '#ff85d0', life: 2.3
          });
        }
      }
    },

    // ---------------------------------------------------------------------
    // 3. SIGNATURE CHAPTER BACKGROUNDS (PARALLAX SILHOUETTES)
    // ---------------------------------------------------------------------
    drawBackground(g, ctx, camX, camY, w, h, t) {
      const ch = getChapter(g);
      if (ch < 2) return;
      const theme = getTheme(ch);

      ctx.save();
      if (theme === 'embers' || theme === 'caldera') {
        // Jagged volcanic ridges + glowing distant magma falls
        ctx.fillStyle = 'rgba(26, 7, 14, 0.72)';
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w + 120; x += 110) {
          const px = x - ((camX * 0.14) % 110);
          const peak = h * 0.52 + Math.sin((x + camX * 0.14) * 0.013) * 75;
          ctx.lineTo(px, peak);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        // Distant magma falls (flat fill in Low Graphics)
        for (let i = 0; i < (g.graphicsLow ? 1 : 2); i++) {
          const fx = ((i * 680 - camX * 0.18) % (w + 300) + (w + 300)) % (w + 300) - 80;
          if (g.graphicsLow) {
            ctx.fillStyle = 'rgba(255, 110, 40, 0.10)';
            ctx.fillRect(fx, h * 0.54, 12, h * 0.46);
          } else {
            const grad = ctx.createLinearGradient(fx, h * 0.5, fx, h);
            grad.addColorStop(0, 'rgba(255, 110, 40, 0.14)');
            grad.addColorStop(1, 'rgba(255, 60, 80, 0.02)');
            ctx.fillStyle = grad;
            ctx.fillRect(fx, h * 0.54, 14 + Math.sin(t * 4 + i) * 2, h * 0.46);
          }
        }
      } else if (theme === 'abyss') {
        // Underwater caustic light shafts + sunken pillars + drifting jellyfish
        if (!g.graphicsLow) for (let i = 0; i < 5; i++) {
          const sx = ((i * 290 - camX * 0.1) % (w + 260) + (w + 260)) % (w + 260) - 60;
          ctx.fillStyle = 'rgba(110, 235, 255, 0.02)';
          ctx.beginPath();
          ctx.moveTo(sx, 0); ctx.lineTo(sx + 55, 0);
          ctx.lineTo(sx - 40, h); ctx.lineTo(sx - 115, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(10, 26, 46, 0.55)';
        for (let i = 0; i < 6; i++) {
          const px = ((i * 260 - camX * 0.16) % (w + 240) + (w + 240)) % (w + 240) - 40;
          ctx.fillRect(px, h * 0.42 + (i % 2) * 50, 28, h * 0.6);
        }
        // Soft jellyfish silhouettes
        for (let i = 0; i < 3; i++) {
          const jx = ((i * 420 - camX * 0.12) % (w + 200) + (w + 200)) % (w + 200) - 50;
          const jy = 140 + i * 70 + Math.sin(t * 1.4 + i) * 18;
          ctx.fillStyle = 'rgba(130, 240, 255, 0.07)';
          ctx.beginPath();
          ctx.arc(jx, jy, 20, Math.PI, 0);
          ctx.fill();
        }
      } else if (theme === 'starforge' || theme === 'clockwork') {
        // Giant rotating celestial rings / gears in the sky
        const cx = w * 0.66 - (camX * 0.05 % 160);
        const cy = h * 0.34;
        ctx.strokeStyle = theme === 'clockwork' ? 'rgba(245, 176, 65, 0.22)' : 'rgba(124, 247, 255, 0.20)';
        ctx.lineWidth = 3;
        [95, 155, 215].forEach((r, idx) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * (idx % 2 === 0 ? 0.16 : -0.11));
          ctx.setLineDash(idx === 1 ? [18, 12] : [36, 14]);
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });
      } else if (theme === 'dream') {
        // Giant crescent moon + floating upside-down islands
        const mx = w * 0.72;
        const my = h * 0.24;
        ctx.fillStyle = 'rgba(255, 238, 195, 0.28)';
        ctx.beginPath(); ctx.arc(mx, my, 54, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#18103a';
        ctx.beginPath(); ctx.arc(mx + 18, my - 10, 48, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = 'rgba(32, 18, 66, 0.62)';
        for (let i = 0; i < 4; i++) {
          const ix = ((i * 360 - camX * 0.14) % (w + 260) + (w + 260)) % (w + 260) - 60;
          const iy = 120 + (i % 2) * 55 + Math.sin(t * 1.1 + i) * 10;
          ctx.beginPath();
          ctx.moveTo(ix - 48, iy); ctx.lineTo(ix + 48, iy); ctx.lineTo(ix, iy + 52);
          ctx.closePath();
          ctx.fill();
        }
      } else if (theme === 'singularity') {
        // Swirling black hole with glowing accretion ring
        const bx = w * 0.58;
        const by = h * 0.30;
        if (g.graphicsLow) {
          ctx.fillStyle = 'rgba(213, 128, 255, 0.09)';
          ctx.beginPath(); ctx.arc(bx, by, 76, 0, Math.PI * 2); ctx.fill();
        } else {
          const ring = ctx.createRadialGradient(bx, by, 26, bx, by, 130);
          ring.addColorStop(0, 'rgba(5, 2, 14, 0.96)');
          ring.addColorStop(0.32, 'rgba(213, 128, 255, 0.14)');
          ring.addColorStop(0.65, 'rgba(255, 160, 80, 0.05)');
          ring.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = ring;
          ctx.beginPath(); ctx.arc(bx, by, 130, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#04020a';
        ctx.beginPath(); ctx.arc(bx, by, 34, 0, Math.PI * 2); ctx.fill();
      } else if (theme === 'boreal') {
        // Waving northern lights aurora curtains
        for (let band = 0; band < (g.graphicsLow ? 1 : 3); band++) {
          ctx.strokeStyle = band === 0 ? 'rgba(90, 255, 180, 0.05)' : band === 1 ? 'rgba(110, 220, 255, 0.045)' : 'rgba(180, 130, 255, 0.04)';
          ctx.lineWidth = 28;
          ctx.beginPath();
          const stepX = g.graphicsLow ? 96 : 36;
          for (let x = 0; x <= w + stepX; x += stepX) {
            const y = 95 + band * 45 + Math.sin(x * 0.008 + t * 0.9 + band) * 32;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (theme === 'dunes') {
        // Layered desert dunes + distant pyramids/obelisks
        ctx.fillStyle = 'rgba(64, 38, 20, 0.55)';
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w + 80; x += 60) {
          const y = h * 0.62 + Math.sin((x + camX * 0.12) * 0.009) * 38;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        const px = ((460 - camX * 0.1) % (w + 300) + (w + 300)) % (w + 300) - 80;
        ctx.fillStyle = 'rgba(42, 22, 12, 0.68)';
        ctx.beginPath();
        ctx.moveTo(px - 75, h * 0.68); ctx.lineTo(px, h * 0.40); ctx.lineTo(px + 75, h * 0.68);
        ctx.closePath();
        ctx.fill();
      } else if (theme === 'stormglass') {
        // Heavy dark storm clouds + distant lightning bolt
        ctx.fillStyle = 'rgba(12, 16, 36, 0.72)';
        for (let i = 0; i < 6; i++) {
          const cx = ((i * 260 - camX * 0.1) % (w + 260) + (w + 260)) % (w + 260) - 80;
          ctx.beginPath();
          ctx.arc(cx, 62 + (i % 2) * 18, 92, 0, Math.PI * 2);
          ctx.fill();
        }
        if (this.lightningAlpha > 0.05) {
          ctx.strokeStyle = `rgba(220, 245, 255, ${this.lightningAlpha * 2})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          let lx = this.lightningX;
          ctx.moveTo(lx, 0);
          for (let ly = 45; ly < h * 0.7; ly += 45) {
            lx += (Math.sin(ly * 0.3 + t) > 0 ? 18 : -18);
            ctx.lineTo(lx, ly);
          }
          ctx.stroke();
        }
      } else if (theme === 'dawn' || theme === 'zenith' || theme === 'astral') {
        // Rotating sunburst / zenith rays
        if (g.graphicsLow) { ctx.restore(); return; }
        const cx = w * 0.5;
        const cy = h * 0.68;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.04);
        ctx.fillStyle = theme === 'dawn' ? 'rgba(255, 210, 120, 0.02)' : 'rgba(124, 247, 255, 0.018)';
        for (let i = 0; i < 10; i++) {
          ctx.rotate(Math.PI / 5);
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.lineTo(-28, -h); ctx.lineTo(28, -h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (theme === 'verdant') {
        // Giant glowing World-Tree silhouette
        const tx = w * 0.55 - (camX * 0.06 % 180);
        ctx.fillStyle = 'rgba(10, 32, 24, 0.55)';
        ctx.fillRect(tx - 26, h * 0.38, 52, h * 0.62);
        ctx.beginPath();
        ctx.arc(tx, h * 0.34, 130, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    // ---------------------------------------------------------------------
    // 4. WORLD-SPACE VISUALS (PLATFORMS, WARPS, RUNES, BOSS EXTRAS)
    // ---------------------------------------------------------------------
    drawWorld(g, ctx, t) {
      if (!g || !g.level) return;

      const bvCamX = g.camera ? g.camera.x : 0;
      const bvViewL = bvCamX - 160;
      const bvViewR = bvCamX + (g.viewW || 1280) + 160;

      // A. Platform Overlays (Cracks, Ice Icicles, Moving Thrusters)
      for (const plat of (g.level.platforms || [])) {
        if (plat.x + plat.w < bvViewL || plat.x > bvViewR) continue;
        if (plat.bvType === 'crumble' && plat._crumbleState !== 'gone') {
          ctx.save();
          const shake = plat._crumbleState === 'shaking' ? (Math.sin(t * 55) * 3.5) : 0;
          ctx.strokeStyle = plat._crumbleState === 'shaking' ? '#ff5252' : 'rgba(255, 165, 60, 0.78)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(plat.x + plat.w * 0.25 + shake, plat.y + 2);
          ctx.lineTo(plat.x + plat.w * 0.32 + shake, plat.y + plat.h * 0.6);
          ctx.lineTo(plat.x + plat.w * 0.45 + shake, plat.y + plat.h - 2);
          ctx.moveTo(plat.x + plat.w * 0.72 + shake, plat.y + 2);
          ctx.lineTo(plat.x + plat.w * 0.66 + shake, plat.y + plat.h - 2);
          ctx.stroke();
          ctx.restore();
        } else if (plat.bvType === 'ice') {
          ctx.save();
          ctx.fillStyle = 'rgba(170, 245, 255, 0.68)';
          ctx.fillRect(plat.x + 2, plat.y, plat.w - 4, 4);
          // Hanging icicles (skip in Low Graphics)
          if (!g.graphicsLow) {
          ctx.fillStyle = 'rgba(150, 235, 255, 0.55)';
          for (let ix = plat.x + 14; ix < plat.x + plat.w - 10; ix += 24) {
            ctx.beginPath();
            ctx.moveTo(ix - 4, plat.y + plat.h);
            ctx.lineTo(ix + 4, plat.y + plat.h);
            ctx.lineTo(ix, plat.y + plat.h + 11);
            ctx.closePath();
            ctx.fill();
          }
          }
          ctx.restore();
        } else if (plat.bvType === 'moving') {
          ctx.save();
          ctx.fillStyle = 'rgba(124, 247, 255, 0.7)';
          ctx.beginPath();
          ctx.arc(plat.x + 16, plat.y + plat.h + 4, 4, 0, Math.PI * 2);
          ctx.arc(plat.x + plat.w - 16, plat.y + plat.h + 4, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // B. Paired Warp Portals
      if (g.level._bvWarps) {
        for (const wp of g.level._bvWarps) {
          [[wp.ax, wp.ay], [wp.bx, wp.by]].forEach(([wx, wy]) => {
            if (wx < bvViewL || wx > bvViewR) return;
            ctx.save();
            ctx.translate(wx, wy);
            ctx.rotate(t * 2.4);
            ctx.strokeStyle = wp.color || '#7cf7ff';
            ctx.lineWidth = 2.6;
            ctx.setLineDash([8, 5]);
            ctx.beginPath();
            ctx.arc(0, 0, 19, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = 'rgba(124, 247, 255, 0.22)';
            ctx.beginPath();
            ctx.arc(0, 0, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });
        }
      }

      // C. Ancient Seal Runes
      for (const r of this.runes) {
        if (r.collected || r.x < bvViewL || r.x > bvViewR) continue;
        const bob = Math.sin(t * 4 + r.x) * 5;
        ctx.save();
        ctx.translate(r.x, r.y + bob);
        ctx.fillStyle = '#ffd54a';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -13); ctx.lineTo(10, 0); ctx.lineTo(0, 13); ctx.lineTo(-10, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // D. Boss Mechanic Visuals (Dive Telegraph, Resonance Crystal, Phantom Twin)
      const boss = getActiveBoss(g);
      const st = this.bossState;
      if (boss && st) {
        if (st.mode === 'swoop' && st.phase === 'telegraph') {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 82, 119, 0.78)';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(boss.x, boss.y);
          ctx.lineTo(st.targetX, st.targetY);
          ctx.stroke();
          ctx.restore();
        }
        if (st.mode === 'crystal' && st.crystal) {
          // Shield bubble around boss
          ctx.save();
          ctx.strokeStyle = 'rgba(124, 247, 255, 0.65)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(boss.x, boss.y, 48 + Math.sin(t * 6) * 3, 0, Math.PI * 2);
          ctx.stroke();

          // Floating Resonance Crystal
          const c = st.crystal;
          ctx.translate(c.x, c.y);
          ctx.fillStyle = c.hitFlash > 0 ? '#ffffff' : '#7cf7ff';
          ctx.strokeStyle = '#ffd54a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -18); ctx.lineTo(13, 0); ctx.lineTo(0, 18); ctx.lineTo(-13, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
          ctx.fillRect(-18, -28, 36, 4.5);
          ctx.fillStyle = '#7cf7ff';
          ctx.fillRect(-18, -28, 36 * Math.max(0, c.hp / c.maxHp), 4.5);
          ctx.restore();
        }
        if (st.mode === 'twin' && st.twin) {
          ctx.save();
          ctx.globalAlpha = 0.62;
          ctx.translate(st.twin.x, st.twin.y);
          ctx.fillStyle = boss.color || '#ff85d0';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    },

    // ---------------------------------------------------------------------
    // 5. SCREEN-SPACE WEATHER, WIND STREAKS & RUNE TRACKER OVERLAY
    // ---------------------------------------------------------------------
    drawOverlay(g, ctx, w, h, t) {
      const ch = getChapter(g);
      if (ch < 2 || g.mode !== 'playing') return;
      const theme = getTheme(ch);

      ctx.save();
      // Ambient weather particles
      const maxWeather = g.graphicsLow ? Math.min(5, this.particles.length) : this.particles.length;
      for (let pi = 0; pi < maxWeather; pi++) {
        const pt = this.particles[pi];
        const px = pt.x % w;
        const py = pt.y % h;
        if (theme === 'stormglass') {
          ctx.strokeStyle = 'rgba(180, 225, 255, 0.34)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - 6, py + 16);
          ctx.stroke();
        } else if (theme === 'dunes') {
          ctx.strokeStyle = 'rgba(255, 210, 130, 0.28)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + 20, py + 2);
          ctx.stroke();
        } else {
          ctx.fillStyle =
            (theme === 'embers' || theme === 'caldera') ? 'rgba(255, 130, 60, 0.20)' :
            theme === 'abyss' ? 'rgba(160, 245, 255, 0.15)' :
            theme === 'boreal' ? 'rgba(235, 250, 255, 0.24)' :
            theme === 'dream' ? 'rgba(255, 180, 235, 0.18)' :
            'rgba(255, 235, 160, 0.15)';
          ctx.beginPath();
          ctx.arc(px, py, pt.s, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Storm lightning flash
      if (this.lightningAlpha > 0.02) {
        ctx.fillStyle = `rgba(210, 235, 255, ${this.lightningAlpha * 0.25})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Active Wind / Current streaks + pill
      if (this.windActive) {
        if (!g.graphicsLow) {
        ctx.strokeStyle = ch === 3 ? 'rgba(110, 235, 255, 0.32)' : 'rgba(220, 240, 255, 0.28)';
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 8; i++) {
          const wy = 90 + i * 75;
          const wx = (((t * 420 * this.windDir + i * 190) % w) + w) % w;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + this.windDir * 55, wy);
          ctx.stroke();
        }
        }
        ctx.fillStyle = 'rgba(10, 8, 28, 0.75)';
        ctx.beginPath();
        ctx.roundRect(w - 156, 56, 144, 24, 12);
        ctx.fill();
        ctx.fillStyle = '#7cf7ff';
        ctx.font = '800 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ch === 3 ? (this.windDir > 0 ? 'CURRENT →' : '← CURRENT') : (this.windDir > 0 ? 'GALE PUSH →' : '← GALE PUSH'), w - 84, 72);
      }

      // 3-Rune Seal Tracker Pill
      if (this.runes.length) {
        const got = this.runes.filter(r => r.collected).length;
        ctx.fillStyle = 'rgba(10, 8, 28, 0.78)';
        ctx.strokeStyle = got === 3 ? '#7db556' : '#ffd54a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(w * 0.5 - 66, 54, 132, 24, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = got === 3 ? '#b8ff9e' : '#ffd54a';
        ctx.font = '800 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(got === 3 ? '✦ SEALS BROKEN' : `✦ RUNES: ${got} / 3`, w * 0.5, 70);
      }
      ctx.restore();
    }
  };

  window.BiomeVariety = BiomeVariety;

  // Hook Game.prototype.update safely
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.update === 'function') {
    const origUpdate = Game.prototype.update;
    Game.prototype.update = function (dt) {
      const res = origUpdate.apply(this, arguments);
      BiomeVariety.update(this, typeof dt === 'number' ? Math.min(dt, 0.05) : 0.016);
      return res;
    };
  }
})();
