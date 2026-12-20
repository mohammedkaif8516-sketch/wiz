'use strict';

// =========================================================================
// CHAPTER 2 SYSTEMS: PHASE PLATFORMS, GEYSERS, NEW ENEMIES,
// OFFENSIVE DRAGON AI + STRIKE, POISON DoT & CHAPTER 2 TUTORIAL
// =========================================================================

// 1. Extend AudioEngine with Chapter 2 SFX & Zone Chords
(function extendAudioForChapter2() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch2Chords = {
      caldera:  [146.83, 174.61, 220.00, 261.63],
      astral:   [196.00, 246.94, 293.66, 392.00],
      obsidian: [130.81, 164.81, 196.00, 246.94]
    };
    if (ch2Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch2Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playDragonAttack = function (type, isStrike = false) {
    if (type === 'magma') {
      this.playTone(isStrike ? 190 : 280, isStrike ? 0.32 : 0.18, 'sawtooth', isStrike ? 0.13 : 0.08, 95, 0, 720);
    } else if (type === 'astral') {
      this.playTone(isStrike ? 760 : 620, 0.2, 'triangle', 0.09, isStrike ? 1240 : 980, 0);
    } else if (type === 'venom') {
      this.playTone(320, 0.2, 'sine', 0.09, 170, 0);
    } else {
      this.playTone(520, 0.25, 'triangle', 0.11, 880, 0);
      if (isStrike) this.playTone(260, 0.3, 'sine', 0.12, 130, 0.04);
    }
  };
})();

// 2. Extend Enemy with Chapter 2 AI (cinderling, voidstalker) & Poison DoT
(function extendEnemiesForChapter2() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;

    // Poison DoT tick (from Blightscale Venom Dragon)
    if (this.poisonTimer > 0) {
      this.poisonTimer -= dt;
      this.poisonTick = (this.poisonTick || 0) + dt;
      if (this.poisonTick >= 1.0) {
        this.poisonTick = 0;
        this.hp -= 1;
        this.hitFlash = 0.12;
        if (this.hp <= 0) {
          this.dead = true;
          return;
        }
      }
    }

    if (this.kind === 'cinderling') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      const spd = dist < 240 ? 115 : 82;
      if (dist < 240 && Math.abs(player.y - this.y) < 150) {
        this.dir = player.x > this.x ? 1 : -1;
      }
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      // Hopping arc
      const hop = Math.abs(Math.sin(time * 4.6 + this.id * 1.3));
      this.y = this.baseY - hop * 34;
      return;
    }

    if (this.kind === 'voidstalker') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      this.blinkCd = (this.blinkCd || 1.8) - dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 270 && this.blinkCd <= 0) {
        this.blinkCd = 2.4;
        const step = player.x > this.x ? 95 : -95;
        this.x = EASING.clamp(this.x + step, this.minX, this.maxX);
        this.dir = player.x > this.x ? 1 : -1;
        this.blinkFlash = 0.35;
      } else {
        this.x += this.dir * 72 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
      }
      if (this.blinkFlash > 0) this.blinkFlash -= dt;
      this.y = this.baseY + Math.sin(time * 3.4 + this.id) * 10;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'cinderling' || this.kind === 'voidstalker') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'cinderling') {
        drawSubtleCoreGlow(ctx, 0, 0, 20, '#ff6b35', time, this.id, 1.35);
        ctx.fillStyle = '#3b1410';
        ctx.strokeStyle = '#ff8547';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Flame crest
        ctx.fillStyle = '#ffd54a';
        ctx.beginPath();
        ctx.moveTo(-8, -12); ctx.lineTo(0, -25 - Math.sin(time * 12) * 3); ctx.lineTo(8, -12);
        ctx.closePath();
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#fff6cc';
        ctx.fillRect(-6, -3, 3.5, 4);
        ctx.fillRect(2.5, -3, 3.5, 4);
      } else {
        drawSubtleCoreGlow(ctx, 0, 0, 22, '#9d7bff', time, this.id, this.blinkFlash > 0 ? 2.0 : 1.3);
        ctx.fillStyle = '#190f36';
        ctx.strokeStyle = '#b49aff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -22); ctx.lineTo(14, 0); ctx.lineTo(0, 18); ctx.lineTo(-14, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d8f6ff';
        ctx.beginPath();
        ctx.arc(-4.5, -3, 2.4, 0, Math.PI * 2);
        ctx.arc(4.5, -3, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (this.poisonTimer > 0) {
        ctx.strokeStyle = '#6ee05a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (this.hp < this.maxHp) {
        ctx.filter = 'none';
        ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
        ctx.fillRect(-18, -34, 36, 4.5);
        ctx.fillStyle = PALETTE.magenta;
        ctx.fillRect(-18, -34, 36 * (this.hp / this.maxHp), 4.5);
      }
      ctx.restore();
      return;
    }

    origDraw.call(this, ctx, time);
    if (this.poisonTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#6ee05a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 21, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  };
})();

// 3. Chapter 2 Manager (Mechanics + Offensive Dragon Combat + Ch.2 Tutorial)
class Chapter2Manager {
  constructor(game) {
    this.game = game;
    this.dragonProjectiles = [];
    this.autoFireTimer = 0;
    this.strikeCooldown = 0;
    this.strikeMaxCd = 6.0;

    // Chapter 2 Interactive Tutorial (6 live steps inside Level 6)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.usedStrike = false;
    this.geyserCleared = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.usedStrike = false;
    this.geyserCleared = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  getActiveOffensiveDragon() {
    const d = this.game.getActiveDragon();
    if (!d) return null;
    const dt = DRAGON_TYPES[d.type];
    return (dt && dt.role === 'offensive') ? { data: d, def: dt } : null;
  }

  findNearestTarget(x, y, maxRange = 460) {
    const g = this.game;
    let best = null;
    let bestDist = maxRange;
    for (const e of g.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < bestDist) { bestDist = d; best = { obj: e, isBoss: false, x: e.x, y: e.y }; }
    }
    if (g.miniBoss && g.miniBoss.active && !g.miniBoss.defeated) {
      const d = Math.hypot(g.miniBoss.x - x, g.miniBoss.y - y);
      if (d < bestDist) { best = { obj: g.miniBoss, isBoss: true, x: g.miniBoss.x, y: g.miniBoss.y }; }
    }
    return best;
  }

  // Active Dragon Strike ([X] key or Dragon Strike button)
  triggerDragonStrike() {
    const g = this.game;
    if (g.mode !== 'playing') return;
    const off = this.getActiveOffensiveDragon();
    if (!off) {
      g.showLumiHint('Equip an Offensive Dragon (Magma, Astral, Venom, or Eclipse) in Hatchery to use Dragon Strike!');
      return;
    }
    if (this.strikeCooldown > 0) {
      g.showLumiHint(`Dragon Strike recharging (${Math.ceil(this.strikeCooldown)}s)...`);
      return;
    }

    const { data, def } = off;
    const sx = g.dragonCompanion.x;
    const sy = g.dragonCompanion.y;
    const dmg = def.strikeDmg + (data.awakened ? 2 : 0) + data.stage;
    this.strikeCooldown = data.awakened ? 4.5 : this.strikeMaxCd;
    this.usedStrike = true;

    g.audio.init();
    g.audio.playDragonAttack(def.id, true);
    g.camera.shake = 8;
    g.addFloatingText(sx, sy - 26, `${def.name}: DRAGON STRIKE!`, def.color);

    const target = this.findNearestTarget(sx, sy, 560);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    const count = def.id === 'astral' ? 4 : def.id === 'eclipse' ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const offAng = (i - (count - 1) / 2) * 0.22;
      this.dragonProjectiles.push({
        x: sx, y: sy,
        vx: Math.cos(baseAng + offAng) * 520,
        vy: Math.sin(baseAng + offAng) * 520,
        dmg, color: def.color, type: def.id,
        homing: def.id === 'astral',
        poison: def.id === 'venom',
        manaSteal: def.id === 'eclipse' ? (data.awakened ? 10 : 6) : 0,
        pierce: data.awakened && def.id === 'magma',
        radius: 10, life: 1.5
      });
    }
  }

  update(dt) {
    const g = this.game;

    // Update Dragon Strike UI button visibility & cooldown
    const strikeBtn = document.getElementById('touch-dragon');
    const off = this.getActiveOffensiveDragon();
    if (this.strikeCooldown > 0) this.strikeCooldown = Math.max(0, this.strikeCooldown - dt);
    if (strikeBtn) {
      strikeBtn.hidden = !off;
      strikeBtn.classList.toggle('on-cd', this.strikeCooldown > 0);
      const cdEl = strikeBtn.querySelector('.dragon-cd');
      if (cdEl) cdEl.textContent = this.strikeCooldown > 0 ? `${Math.ceil(this.strikeCooldown)}s` : 'X';
    }

    if (g.mode === 'playing') {
      // 1. Update Phase Platforms (solid 2.6s -> warn 0.6s -> ghost 1.8s = 5.0s cycle)
      for (const p of g.level.platforms) {
        if (!p.phase) continue;
        const cyc = (g.time + (p.phaseOffset || 0)) % 5.0;
        p.phaseWarn = cyc >= 2.6 && cyc < 3.2;
        p.phasedOut = cyc >= 3.2;
      }

      // 2. Update Thermal Geysers (dormant 2.2s -> warn 0.8s -> erupt 1.2s = 4.2s cycle)
      if (g.level.geysers) {
        for (const gz of g.level.geysers) {
          const cyc = (g.time + (gz.offset || 0)) % 4.2;
          gz.state = cyc < 2.2 ? 'idle' : cyc < 3.0 ? 'warn' : 'erupt';
          if (gz.state === 'erupt') {
            const hitX = Math.abs(g.player.x - gz.x) < 24;
            const hitY = g.player.y > gz.y - gz.h && g.player.y <= gz.y + 8;
            if (hitX && hitY) {
              if (g.player.shieldActive) {
                g.player.vy = -660;
                g.addFloatingText(g.player.x, g.player.y - 50, 'Shield Geyser Boost!', PALETTE.frost);
              } else {
                g.hurtPlayer(g.player.x < gz.x ? -1 : 1);
              }
            }
          }
          if (g.level.id === 'level6' && g.player.x > gz.x + 40) this.geyserCleared = true;
        }
      }

      // 3. Boss Poison DoT tick
      if (g.miniBoss && g.miniBoss.active && !g.miniBoss.defeated && g.miniBoss.poisonTimer > 0) {
        g.miniBoss.poisonTimer -= dt;
        g.miniBoss.poisonTick = (g.miniBoss.poisonTick || 0) + dt;
        if (g.miniBoss.poisonTick >= 1.0) {
          g.miniBoss.poisonTick = 0;
          g.miniBoss.hp = Math.max(1, g.miniBoss.hp - 1);
          g.miniBoss.hitFlash = 0.12;
          document.getElementById('boss-fill').style.width = `${Math.max(0, (g.miniBoss.hp / g.miniBoss.maxHp) * 100)}%`;
        }
      }

      // 4. Offensive Dragon Auto-Attack & Astral Projectile Slow
      if (off) {
        const { data, def } = off;
        if (def.id === 'astral') {
          const slowFactor = data.awakened ? 0.5 : 0.7;
          for (const ep of g.enemyProjectiles) {
            if (!ep._astralSlowed && Math.hypot(ep.x - g.dragonCompanion.x, ep.y - g.dragonCompanion.y) < 170) {
              ep.vx *= slowFactor;
              ep.vy *= slowFactor;
              ep._astralSlowed = true;
            }
          }
        }

        this.autoFireTimer -= dt;
        if (this.autoFireTimer <= 0) {
          const target = this.findNearestTarget(g.dragonCompanion.x, g.dragonCompanion.y, 440);
          if (target) {
            const rate = def.fireRate * (data.awakened ? 0.72 : 1.0);
            this.autoFireTimer = rate;
            const sx = g.dragonCompanion.x;
            const sy = g.dragonCompanion.y;
            const ang = Math.atan2(target.y - sy, target.x - sx);
            const dmg = 1 + Math.floor(data.stage / 2) + (data.awakened ? 1 : 0);
            g.audio.playDragonAttack(def.id, false);

            const bolts = def.id === 'eclipse' ? (data.awakened ? 3 : 2) : 1;
            for (let b = 0; b < bolts; b++) {
              const spread = (b - (bolts - 1) / 2) * 0.16;
              this.dragonProjectiles.push({
                x: sx, y: sy,
                vx: Math.cos(ang + spread) * 460,
                vy: Math.sin(ang + spread) * 460,
                dmg, color: def.color, type: def.id,
                homing: def.id === 'astral',
                poison: def.id === 'venom',
                manaSteal: def.id === 'eclipse' ? (data.awakened ? 8 : 5) : 0,
                pierce: false,
                radius: 6.5, life: 1.35
              });
            }
          } else {
            this.autoFireTimer = 0.25;
          }
        }
      }

      // 5. Update Dragon Projectiles & Collisions
      for (let i = this.dragonProjectiles.length - 1; i >= 0; i--) {
        const dp = this.dragonProjectiles[i];
        dp.life -= dt;
        if (dp.homing) {
          const tgt = this.findNearestTarget(dp.x, dp.y, 340);
          if (tgt) {
            const ang = Math.atan2(tgt.y - dp.y, tgt.x - dp.x);
            dp.vx = EASING.lerp(dp.vx, Math.cos(ang) * 480, 0.14);
            dp.vy = EASING.lerp(dp.vy, Math.sin(ang) * 480, 0.14);
          }
        }
        dp.x += dp.vx * dt;
        dp.y += dp.vy * dt;

        let hit = false;
        for (const e of g.enemies) {
          if (e.dead) continue;
          if (Math.hypot(dp.x - e.x, dp.y - e.y) < 28) {
            hit = true;
            e.hp -= dp.dmg;
            e.hitFlash = 0.16;
            if (dp.poison) e.poisonTimer = 4.0;
            if (dp.manaSteal) {
              g.player.mana = Math.min(g.player.maxMana, g.player.mana + dp.manaSteal);
              g.ui.updateManaOnly(g.player);
            }
            g.spawnParticle({ x: dp.x, y: dp.y, r: 7, color: dp.color, life: 0.28, ring: true });
            if (e.hp <= 0) {
              e.dead = true;
              const lvState = g.getLevelState ? g.getLevelState(g.level.id) : null;
              if (lvState && !lvState.deadEnemies.includes(e.id)) lvState.deadEnemies.push(e.id);
              g.lootDrops.push({ x: e.x, y: e.y - 10, vx: (Math.random() - 0.5) * 110, vy: -220, amount: 4 });
              g.saveProgress();
            }
            if (!dp.pierce) break;
          }
        }

        if ((!hit || dp.pierce) && g.miniBoss && g.miniBoss.active && !g.miniBoss.defeated) {
          const b = g.miniBoss;
          if (Math.hypot(dp.x - b.x, dp.y - b.y) < 44) {
            hit = true;
            b.hp -= dp.dmg;
            b.hitFlash = 0.14;
            if (dp.poison) b.poisonTimer = 4.5;
            if (dp.manaSteal) {
              g.player.mana = Math.min(g.player.maxMana, g.player.mana + dp.manaSteal);
              g.ui.updateManaOnly(g.player);
            }
            g.spawnParticle({ x: dp.x, y: dp.y, r: 9, color: dp.color, life: 0.32, ring: true });
            document.getElementById('boss-fill').style.width = `${Math.max(0, (b.hp / b.maxHp) * 100)}%`;
            if (b.hp <= 0) {
              b.defeated = true;
              if (g.getLevelState) g.getLevelState(g.level.id).bossDefeated = true;
              g.slowMo = 1.4;
              g.camera.shake = 14;
              document.getElementById('boss-bar').classList.remove('visible');
              g.audio.playQuestComplete();
              if (!g.clearedLevels.includes(g.level.id)) g.clearedLevels.push(g.level.id);
              const nextLvl = g.level.portal && g.level.portal.nextLevel;
              if (nextLvl && LEVELS[nextLvl] && !g.unlockedLevels.includes(nextLvl)) g.unlockedLevels.push(nextLvl);
              /* boss-gold-reward */
              const _lvlNum = parseInt(String(g.level.id).replace(/\D/g, ''), 10) || 1;
              const _bossGold = 25 + _lvlNum * 5 + (b.isFinalBoss ? 40 : 0);
              g.gold += _bossGold;
              g.diamonds += 3;
              g.addFloatingText(b.x, b.y - 72, `+${_bossGold} Gold!`, PALETTE.gold);
              g.ingredients.dragonScale = (g.ingredients.dragonScale || 0) + 1;
              g.addFloatingText(b.x, b.y - 46, `${b.name} Defeated! +3D & Scale`, PALETTE.gold);
              g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
              g.saveProgress();
              if (b.isFinalBoss) setTimeout(() => g.showVictoryOverlay(), 1400);
            }
          }
        }
        if ((hit && !dp.pierce) || dp.life <= 0) this.dragonProjectiles.splice(i, 1);
      }
    }

    // 6. Chapter 2 Interactive Tutorial (runs only when Ch.1 tutorial is finished and player is in Level 6+)
    this.updateTutorial();
  }

  updateTutorial() {
    const g = this.game;
    if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
    if (g.level.chapter !== 2) return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const hasOffensiveEgg = g.eggs.some(e => DRAGON_TYPES[e.type] && DRAGON_TYPES[e.type].role === 'offensive');
    const hasOffensiveDragon = g.dragons.some(d => DRAGON_TYPES[d.type] && DRAGON_TYPES[d.type].role === 'offensive');
    const activeOff = !!this.getActiveOffensiveDragon();

    // Advance checks
    if (this.tutStep === 0 && (g.ingredients.emberCore || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.geyserCleared) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasOffensiveEgg || hasOffensiveDragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasOffensiveDragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeOff) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    // Resource safety net for step 3 (give 1 Magma Brew if player has the Magma Egg and no brew yet)
    if (this.tutStep === 3 && hasOffensiveEgg && !hasOffensiveDragon) {
      const egg = g.eggs.find(e => DRAGON_TYPES[e.type] && DRAGON_TYPES[e.type].role === 'offensive');
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) {
        g.potions[pot] = 1;
      }
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect an Ember Core ahead', goal: 'Ch.2 Ingredient for Offensive Dragon potions', sel: '#touch-right' },
      { action: 'Cross the Thermal Geyser safely', goal: 'Tip: Frost Shield [3] turns eruptions into a boost!', sel: '#touch-jump' },
      { action: 'Climb & grab the Magma Dragon Egg', goal: 'Offensive dragons auto-fire at enemies!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch your Offensive Dragon', goal: 'Starter Magma Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Set Pyrofang as Active Companion in My Dragons', goal: 'Equip an Offensive Dragon to unlock Dragon Strike', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap the 🐉 Dragon Strike button!' : 'Press [X] to unleash Dragon Strike!', goal: 'Massive offensive burst (6s cooldown)', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH2 ${this.tutStep + 1}/${this.tutTotal}`;
      if (actEl) actEl.innerHTML = String(cur.action).replace(/\[([^\]]+)\]/g, '<span class="tut-kbd">$1</span>');
      if (goalEl) goalEl.textContent = cur.goal;

      const wrap = document.getElementById('tut-hud-pips');
      if (wrap) {
        if (wrap.childElementCount !== this.tutTotal) {
          wrap.innerHTML = Array.from({ length: this.tutTotal }, () => '<span class="tut-pip"></span>').join('');
        }
        Array.from(wrap.children).forEach((el, i) => {
          el.classList.toggle('done', i < this.tutStep);
          el.classList.toggle('active', i === this.tutStep);
        });
      }
    }

    document.querySelectorAll('.tut-spotlight').forEach(el => el.classList.remove('tut-spotlight'));
    const ptr = document.getElementById('tut-pointer');
    const targetEl = cur.sel ? document.querySelector(cur.sel) : null;
    if (targetEl && targetEl.offsetParent !== null) {
      targetEl.classList.add('tut-spotlight');
      if (ptr) {
        const r = targetEl.getBoundingClientRect();
        const above = r.top > 72;
        ptr.style.left = `${Math.round(r.left + r.width / 2)}px`;
        ptr.style.top = `${Math.round(above ? r.top - 10 : r.bottom + 10)}px`;
        ptr.classList.toggle('point-up', !above);
        ptr.classList.add('visible');
      }
    } else if (ptr) {
      ptr.classList.remove('visible');
    }
  }

  advanceTut(next) {
    this.tutStep = next;
    this.game.audio.playPickup(false);
    if (this.tutStep >= this.tutTotal) {
      this.tutDone = true;
      this.game.audio.playQuestComplete();
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 2 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  // Draw Thermal Geysers & Lava Glow
  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (g.level.geysers) {
      for (const gz of g.level.geysers) {
        // Vent base
        ctx.fillStyle = '#291014';
        ctx.beginPath();
        ctx.ellipse(gz.x, gz.y - 2, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = gz.state === 'idle' ? 'rgba(255,107,53,0.45)' : '#ffd54a';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        if (gz.state === 'warn') {
          drawSubtleCoreGlow(ctx, gz.x, gz.y - 10, 26, '#ffd54a', t, gz.x, 1.5);
          ctx.fillStyle = '#ffd54a';
          ctx.font = '900 13px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', gz.x, gz.y - 24);
        } else if (gz.state === 'erupt') {
          const grad = ctx.createLinearGradient(gz.x, gz.y, gz.x, gz.y - gz.h);
          grad.addColorStop(0, 'rgba(255, 107, 53, 0.92)');
          grad.addColorStop(0.6, 'rgba(255, 213, 74, 0.72)');
          grad.addColorStop(1, 'rgba(255, 107, 53, 0)');
          ctx.fillStyle = grad;
          const wobble = Math.sin(t * 28 + gz.x) * 4;
          ctx.beginPath();
          ctx.moveTo(gz.x - 16, gz.y);
          ctx.lineTo(gz.x - 10 + wobble, gz.y - gz.h);
          ctx.lineTo(gz.x + 10 + wobble, gz.y - gz.h);
          ctx.lineTo(gz.x + 16, gz.y);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  drawProjectiles(ctx, t) {
    for (const dp of this.dragonProjectiles) {
      drawSoftGlowOrb(ctx, dp.x, dp.y, dp.radius, dp.color, t, 0, true);
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level6' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 290; ty = 580; lbl = 'Ember Core'; }
    else if (this.tutStep === 1) { tx = 470; ty = 560; lbl = 'Thermal Geyser'; }
    else if (this.tutStep === 2) { tx = 490; ty = 458; lbl = 'Magma Egg'; }
    if (tx === null) return;

    const sx = tx - camX;
    const sy = ty - camY;
    if (sx > -40 && sx < w + 40) {
      const pulse = 22 + Math.sin(t * 5) * 4;
      ctx.save();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(sx, sy, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '800 10px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#fff6cc';
      ctx.textAlign = 'center';
      ctx.fillText(lbl.toUpperCase(), sx, sy - 30);
      ctx.restore();
    }
  }
}