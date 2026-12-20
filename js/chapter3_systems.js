'use strict';

// =========================================================================
// CHAPTER 3 SYSTEMS: JELLY-PADS, CHRONO FIELDS, WARP PADS, NEW ENEMIES,
// TACTICAL DRAGON STRIKES (HEAL / TIME FREEZE / SHIELD / GENESIS),
// & CHAPTER 3 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Extend AudioEngine for Chapter 3 Zones & Effects
(function extendAudioForChapter3() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch3Chords = {
      abyss:      [130.81, 164.81, 196.00, 246.94],
      chrono:     [174.61, 220.00, 261.63, 349.23],
      primordial: [196.00, 246.94, 293.66, 392.00]
    };
    if (ch3Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch3Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playJellyBounce = function () {
    this.playTone(210, 0.22, 'sine', 0.13, 620, 0);
    this.playTone(420, 0.16, 'triangle', 0.08, 760, 0.04);
  };

  AudioEngine.prototype.playWarp = function () {
    this.playTone(360, 0.25, 'triangle', 0.11, 980, 0);
    this.playTone(720, 0.22, 'sine', 0.09, 1180, 0.05);
  };

  AudioEngine.prototype.playTimeFreeze = function () {
    this.playTone(680, 0.42, 'sine', 0.13, 180, 0);
    this.playTone(520, 0.36, 'triangle', 0.10, 140, 0.06);
  };
})();

// 2. Extend Enemy with Chapter 3 AI (abyssLeech, chronoSentinel) & Slow/Freeze Status
(function extendEnemiesForChapter3() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;

    // Global Time Freeze or local Chrono Slow
    if (this.freezeTimer > 0) {
      this.freezeTimer -= dt;
      return;
    }
    let effDt = dt;
    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
      effDt *= 0.45;
    }

    if (this.kind === 'abyssLeech') {
      if (this.hitFlash > 0) this.hitFlash -= effDt;
      const dist = Math.hypot(player.x - this.x, (player.y - 24) - this.y);
      if (dist < 260) {
        const ang = Math.atan2((player.y - 24) - this.y, player.x - this.x);
        this.x = EASING.clamp(this.x + Math.cos(ang) * 108 * effDt, this.minX, this.maxX);
        this.y = EASING.clamp(this.y + Math.sin(ang) * 92 * effDt, this.baseY - 95, this.baseY + 95);
        this.dir = player.x > this.x ? 1 : -1;
      } else {
        this.x += this.dir * 84 * effDt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 3.8 + this.id) * 28;
      }
      return;
    }

    if (this.kind === 'chronoSentinel') {
      if (this.hitFlash > 0) this.hitFlash -= effDt;
      this.wardTimer = ((this.wardTimer || 0) + effDt) % 4.0;
      this.warded = this.wardTimer > 2.6;
      const dist = Math.abs(player.x - this.x);
      if (dist < 250) this.dir = player.x > this.x ? 1 : -1;
      this.x = EASING.clamp(this.x + this.dir * 62 * effDt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    return origUpdate.call(this, effDt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'abyssLeech' || this.kind === 'chronoSentinel') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'abyssLeech') {
        drawSubtleCoreGlow(ctx, 0, 0, 22, '#38e8ff', time, this.id, 1.35);
        ctx.scale(this.dir, 1);
        ctx.fillStyle = '#0e2845';
        ctx.strokeStyle = '#38e8ff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Flowing bioluminescent tail
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.quadraticCurveTo(-28, Math.sin(time * 10 + this.id) * 9, -34, 0);
        ctx.stroke();
        ctx.fillStyle = '#ff78d4';
        ctx.beginPath();
        ctx.arc(10, -2, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawSubtleCoreGlow(ctx, 0, 0, 24, '#ffe07d', time, this.id, 1.25);
        ctx.fillStyle = '#292140';
        ctx.strokeStyle = '#ffe07d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-15, -20, 30, 36, 7);
        ctx.fill();
        ctx.stroke();
        // Rotating clockwork core
        ctx.save();
        ctx.rotate(time * 2.2);
        ctx.strokeStyle = '#38e8ff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, -2, 7, 0, Math.PI * 2);
        ctx.moveTo(0, -2); ctx.lineTo(0, -8);
        ctx.moveTo(0, -2); ctx.lineTo(5, -2);
        ctx.stroke();
        ctx.restore();
        // Golden ward ring when active
        if (this.warded) {
          ctx.strokeStyle = 'rgba(255, 224, 125, 0.85)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, -2, 25, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      if (this.freezeTimer > 0) {
        ctx.strokeStyle = '#ffe07d';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.stroke();
      } else if (this.slowTimer > 0) {
        ctx.strokeStyle = '#38e8ff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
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
    if (this.freezeTimer > 0 || this.slowTimer > 0) {
      ctx.save();
      ctx.strokeStyle = this.freezeTimer > 0 ? '#ffe07d' : '#38e8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  };
})();

// 3. Extend Chapter2Manager for Chapter 3 Tactical-Offensive Dragon Strikes
(function extendChapter2StrikeForChapter3() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['tidal', 'chrono', 'mirage', 'primordial'].includes(off.def.id)) {
      return origStrike.call(this);
    }
    if (g.mode !== 'playing') return;
    if (this.strikeCooldown > 0) {
      g.showLumiHint(`Dragon Strike recharging (${Math.ceil(this.strikeCooldown)}s)...`);
      return;
    }

    const { data, def } = off;
    const sx = g.dragonCompanion.x;
    const sy = g.dragonCompanion.y;
    const dmg = def.strikeDmg + (data.awakened ? 3 : 0) + data.stage;
    this.strikeCooldown = data.awakened ? 4.5 : this.strikeMaxCd;
    this.usedStrike = true;
    if (g.ch3) g.ch3.usedStrike = true;

    g.audio.init();
    g.camera.shake = 9;

    const target = this.findNearestTarget(sx, sy, 600);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'tidal') {
      g.audio.playJellyBounce();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 1);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'ABYSSAL SURGE! +1 Heart', def.color);
      for (let i = -1; i <= 1; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.14) * 540, vy: Math.sin(baseAng + i * 0.14) * 540,
          dmg, color: def.color, type: 'tidal', pierce: true, slow: true, radius: 11, life: 1.4
        });
      }
    } else if (def.id === 'chrono') {
      g.audio.playTimeFreeze();
      g.addFloatingText(sx, sy - 28, 'TIME FREEZE! (3.5s)', def.color);
      const freezeDur = data.awakened ? 5.0 : 3.5;
      for (const e of g.enemies) if (!e.dead) e.freezeTimer = freezeDur;
      for (const ep of g.enemyProjectiles) { ep.vx *= 0.1; ep.vy *= 0.1; }
      for (let i = -1; i <= 1; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.16) * 520, vy: Math.sin(baseAng + i * 0.16) * 520,
          dmg, color: def.color, type: 'chrono', homing: true, slow: true, radius: 9, life: 1.5
        });
      }
    } else if (def.id === 'mirage') {
      g.audio.playWarp();
      g.player.shieldActive = true;
      g.addFloatingText(sx, sy - 28, 'ILLUSION NOVA + Shield!', def.color);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 490, vy: Math.sin(a) * 490,
          dmg, color: def.color, type: 'mirage', homing: true, radius: 8.5, life: 1.45
        });
      }
    } else {
      // Primordial Genesis Beam
      g.audio.playQuestComplete();
      g.addFloatingText(sx, sy - 30, 'GENESIS BEAM!', '#ffffff');
      for (let i = -2; i <= 2; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.12) * 580, vy: Math.sin(baseAng + i * 0.12) * 580,
          dmg, color: i % 2 === 0 ? '#a8f9ff' : '#ffe07d', type: 'primordial',
          pierce: true, poison: true, slow: true, manaSteal: 8, radius: 11, life: 1.6
        });
      }
    }
  };
})();

// 4. Chapter 3 Manager (Jelly-Pads, Chrono Fields, Warp Pads, Time Tonic & Ch.3 Tutorial)
class Chapter3Manager {
  constructor(game) {
    this.game = game;
    this.timeDilation = 0;
    this.jellyCd = 0;
    this.warpCd = 0;

    // Chapter 3 Interactive Tutorial (6 live steps inside Level 9)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.bouncedJelly = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.bouncedJelly = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  tryWarpInteract() {
    const g = this.game;
    if (this.warpCd > 0 || !g.level.warpPads || g.mode !== 'playing') return false;
    for (const wp of g.level.warpPads) {
      if (Math.hypot(g.player.x - wp.x, g.player.y - wp.y) < 58) {
        this.warpCd = 0.65;
        g.player.x = wp.toX;
        g.player.y = wp.toY - 10;
        g.player.vx = 0;
        g.player.vy = -120;
        g.audio.playWarp();
        g.addFloatingText(wp.toX, wp.toY - 46, 'Rift Warped!', '#ffe07d');
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          g.spawnParticle({ x: wp.toX, y: wp.toY - 22, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95, r: 2.5, color: '#ffe07d', life: 0.45 });
        }
        return true;
      }
    }
    return false;
  }

  update(dt) {
    const g = this.game;
    if (this.jellyCd > 0) this.jellyCd = Math.max(0, this.jellyCd - dt);
    if (this.warpCd > 0) this.warpCd = Math.max(0, this.warpCd - dt);

    if (g.mode === 'playing') {
      // 1. Chrono Tonic global time dilation
      if (this.timeDilation > 0) {
        this.timeDilation = Math.max(0, this.timeDilation - dt);
        for (const e of g.enemies) if (!e.dead) e.slowTimer = Math.max(e.slowTimer || 0, 0.25);
        for (const ep of g.enemyProjectiles) {
          if (!ep._chronoTonicSlowed) {
            ep.vx *= 0.48; ep.vy *= 0.48; ep._chronoTonicSlowed = true;
          }
        }
      }

      // 2. Abyssal Jelly-Pads (high bounce + double-jump reset)
      if (g.level.jellyPads && this.jellyCd <= 0) {
        for (const jp of g.level.jellyPads) {
          if (jp.squish > 0) jp.squish = Math.max(0, jp.squish - dt * 4);
          const nearX = Math.abs(g.player.x - jp.x) < 34;
          const nearY = Math.abs(g.player.y - jp.y) < 28 && g.player.vy >= -40;
          if (nearX && nearY) {
            this.jellyCd = 0.22;
            jp.squish = 1.0;
            this.bouncedJelly = true;
            g.player.vy = jp.boost || -720;
            g.player.onGround = false;
            g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
            g.player.mana = Math.min(g.player.maxMana, g.player.mana + 15);
            g.ui.updateManaOnly(g.player);
            g.audio.playJellyBounce();
            g.addFloatingText(jp.x, jp.y - 34, 'Jelly Boost! +15 Mana', '#38e8ff');
            for (let i = 0; i < 8; i++) {
              const a = (i / 8) * Math.PI * 2;
              g.spawnParticle({ x: jp.x, y: jp.y - 8, vx: Math.cos(a) * 85, vy: Math.sin(a) * 60 - 30, r: 2.4, color: '#38e8ff', life: 0.42 });
            }
          }
        }
      }

      // 3. Chrono-Distortion Fields (slow enemies & enemy projectiles inside)
      if (g.level.chronoFields) {
        for (const cf of g.level.chronoFields) {
          for (const e of g.enemies) {
            if (!e.dead && e.x > cf.x && e.x < cf.x + cf.w && e.y > cf.y && e.y < cf.y + cf.h) {
              e.slowTimer = Math.max(e.slowTimer || 0, 0.2);
            }
          }
          for (const ep of g.enemyProjectiles) {
            if (!ep._cfSlowed && ep.x > cf.x && ep.x < cf.x + cf.w && ep.y > cf.y && ep.y < cf.y + cf.h) {
              ep.vx *= 0.45; ep.vy *= 0.45; ep._cfSlowed = true;
            }
          }
          // Slightly faster Dragon Strike recharge while player stands in a Chrono Field
          if (g.ch2 && g.ch2.strikeCooldown > 0 && g.player.x > cf.x && g.player.x < cf.x + cf.w && g.player.y > cf.y && g.player.y < cf.y + cf.h) {
            g.ch2.strikeCooldown = Math.max(0, g.ch2.strikeCooldown - dt * 0.8);
          }
        }
      }

      // 4. Apply Slow status from Chapter 3 projectiles (Tidal / Chrono / Primordial)
      if (g.ch2 && g.ch2.dragonProjectiles) {
        for (const dp of g.ch2.dragonProjectiles) {
          if (!dp.slow) continue;
          for (const e of g.enemies) {
            if (!e.dead && Math.hypot(dp.x - e.x, dp.y - e.y) < 34) {
              e.slowTimer = 3.0;
              if (dp.type === 'tidal') e.x = EASING.clamp(e.x + (dp.vx > 0 ? 22 : -22), e.minX, e.maxX);
            }
          }
        }
      }
    }

    // 5. Chapter 3 Interactive Tutorial (runs in Level 9)
    this.updateTutorial();
  }

  updateTutorial() {
    const g = this.game;
    if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
    if (g.level.chapter !== 3) return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch3Ids = ['tidal', 'chrono', 'mirage', 'primordial'];
    const hasCh3Egg = g.eggs.some(e => ch3Ids.includes(e.type));
    const hasCh3Dragon = g.dragons.some(d => ch3Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh3 = !!(active && ch3Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.abyssPearl || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.bouncedJelly) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasCh3Egg || hasCh3Dragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasCh3Dragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh3) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    // Zero soft-lock: give 1 Tidal Elixir when player has a Ch.3 egg & no matching brew yet
    if (this.tutStep === 3 && hasCh3Egg && !hasCh3Dragon) {
      const egg = g.eggs.find(e => ch3Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect an Abyssal Pearl ahead', goal: 'Ch.3 Ingredient for Tidal & Primordial brews', sel: '#touch-right' },
      { action: 'Jump onto the glowing Jelly-Pad', goal: 'Launches you high & restores +15 Mana', sel: '#touch-jump' },
      { action: 'Grab the Tidal Dragon Egg on the coral ledge', goal: 'Tactical dragons attack AND support you!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch Coralyn', goal: 'Starter Tidal Elixir ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Coralyn in "My Dragons"', goal: 'Unlocks Abyssal Surge (+1 Heart heal strike!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Abyssal Surge!' : 'Press [X] to unleash Abyssal Surge!', goal: 'Piercing wave + heals +1 Heart!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH3 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 3 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  // Draw Chrono Fields, Warp Pads & Abyssal Jelly-Pads
  drawWorldObjects(ctx, t) {
    const g = this.game;

    // Chrono-Distortion Fields
    if (g.level.chronoFields) {
      for (const cf of g.level.chronoFields) {
        ctx.save();
        const grad = ctx.createLinearGradient(cf.x, cf.y, cf.x, cf.y + cf.h);
        grad.addColorStop(0, 'rgba(255, 224, 125, 0.05)');
        grad.addColorStop(0.5, 'rgba(255, 224, 125, 0.14)');
        grad.addColorStop(1, 'rgba(56, 232, 255, 0.05)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(cf.x, cf.y, cf.w, cf.h, 14);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 224, 125, 0.42)';
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -t * 24;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Linked Warp Pads
    if (g.level.warpPads) {
      for (const wp of g.level.warpPads) {
        ctx.save();
        drawSubtleCoreGlow(ctx, wp.x, wp.y - 16, 28, '#ffe07d', t, wp.x * 0.05, 1.3);
        ctx.strokeStyle = '#ffe07d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(wp.x, wp.y - 4, 24, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(56, 232, 255, 0.72)';
        ctx.beginPath();
        ctx.ellipse(wp.x, wp.y - 18 + Math.sin(t * 4) * 3, 16, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (g.mode === 'playing' && Math.hypot(g.player.x - wp.x, g.player.y - wp.y) < 58) {
          ctx.fillStyle = '#fff6cc';
          ctx.font = '700 11.5px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          g.queueLabel(ctx, `${g.promptKey()} ${wp.label}`, wp.x, wp.y - 44);
        }
        ctx.restore();
      }
    }

    // Abyssal Jelly-Pads
    if (g.level.jellyPads) {
      for (const jp of g.level.jellyPads) {
        const sq = jp.squish || 0;
        const bob = Math.sin(t * 3.2 + jp.x * 0.03) * 3;
        ctx.save();
        ctx.translate(jp.x, jp.y + bob);
        ctx.scale(1 + sq * 0.25, 1 - sq * 0.25);
        drawSubtleCoreGlow(ctx, 0, -6, 26, '#38e8ff', t, jp.x, 1.25);
        // Tentacles
        ctx.strokeStyle = 'rgba(255, 120, 212, 0.65)';
        ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 7, 2);
          ctx.quadraticCurveTo(i * 7 + Math.sin(t * 5 + i) * 4, 14, i * 6, 22);
          ctx.stroke();
        }
        // Bioluminescent Dome
        const jg = ctx.createRadialGradient(0, -10, 2, 0, -4, 28);
        jg.addColorStop(0, '#ffffff');
        jg.addColorStop(0.45, '#38e8ff');
        jg.addColorStop(1, '#1a2b5e');
        ctx.fillStyle = jg;
        ctx.beginPath();
        ctx.ellipse(0, 0, 28, 15, 0, Math.PI, Math.PI * 2);
        ctx.quadraticCurveTo(0, 6, -28, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level9' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 295; ty = 582; lbl = 'Abyssal Pearl'; }
    else if (this.tutStep === 1) { tx = 460; ty = 580; lbl = 'Jelly-Pad'; }
    else if (this.tutStep === 2) { tx = 495; ty = 365; lbl = 'Tidal Egg'; }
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