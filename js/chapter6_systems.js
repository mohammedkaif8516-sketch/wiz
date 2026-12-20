'use strict';

// =========================================================================
// CHAPTER 6 SYSTEMS: SINGULARITY SLINGSHOTS, ECLIPSE STALKER & SOLAR SERAPH,
// COSMIC DRAGON STRIKES (GRAVITY COLLAPSE / SOLAR CORONA / QUASAR / BIG BANG),
// & CHAPTER 6 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Extend AudioEngine for Chapter 6 Zones & Cosmic Strikes
(function extendAudioForChapter6() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch6Chords = {
      horizon:     [130.81, 155.56, 196.00, 261.63],
      solar:       [174.61, 220.00, 261.63, 349.23],
      singularity: [196.00, 246.94, 329.63, 440.00]
    };
    if (ch6Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch6Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playSlingshot = function () {
    this.playTone(240, 0.24, 'sine', 0.13, 860, 0);
    this.playTone(480, 0.20, 'triangle', 0.10, 1140, 0.04);
  };

  AudioEngine.prototype.playBigBang = function () {
    this.playTone(110, 0.45, 'sawtooth', 0.14, 48, 0, 580);
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.playTone(f, 0.42, 'triangle', 0.11, f * 1.05, 0.04 + i * 0.045);
    });
  };
})();

// 2. Extend Enemy with Chapter 6 AI (eclipseStalker, solarSeraph)
(function extendEnemiesForChapter6() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'eclipseStalker') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      this.dashCd = (this.dashCd || 1.6) - dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 280 && this.dashCd <= 0) {
        this.dashCd = 2.0;
        const step = player.x > this.x ? 115 : -115;
        this.x = EASING.clamp(this.x + step, this.minX, this.maxX);
        this.dir = player.x > this.x ? 1 : -1;
        this.hitFlash = 0.12;
      } else {
        this.x += this.dir * 92 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
      }
      return;
    }

    if (this.kind === 'solarSeraph') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.hypot(player.x - this.x, (player.y - 24) - this.y);
      if (dist < 300) {
        const ang = Math.atan2((player.y - 42) - this.y, player.x - this.x);
        this.x = EASING.clamp(this.x + Math.cos(ang) * 98 * dt, this.minX, this.maxX);
        this.y = EASING.clamp(this.y + Math.sin(ang) * 84 * dt, this.baseY - 90, this.baseY + 90);
        this.dir = player.x > this.x ? 1 : -1;
      } else {
        this.x += this.dir * 84 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 3.5 + this.id) * 26;
      }
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'eclipseStalker' || this.kind === 'solarSeraph') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'eclipseStalker') {
        drawSubtleCoreGlow(ctx, 0, -2, 24, '#8a6bff', time, this.id, 1.35);
        ctx.fillStyle = '#0e081f';
        ctx.strokeStyle = '#8a6bff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -2, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Eclipse corona ring
        ctx.strokeStyle = '#ffd54a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(3 * this.dir, -2, 16, -0.8, 0.8);
        ctx.stroke();
        ctx.fillStyle = '#5ef2ff';
        ctx.fillRect(-5, -5, 3.5, 4);
        ctx.fillRect(2, -5, 3.5, 4);
      } else {
        drawSubtleCoreGlow(ctx, 0, 0, 26, '#ff9e3d', time, this.id, 1.4);
        const wing = Math.sin(time * 8 + this.id) * 8;
        ctx.fillStyle = 'rgba(255, 158, 61, 0.72)';
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.lineTo(-26, -12 + wing); ctx.lineTo(-18, 10 + wing * 0.5); ctx.closePath();
        ctx.moveTo(6, 0);  ctx.lineTo(26, -12 + wing);  ctx.lineTo(18, 10 + wing * 0.5);  ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff5cc';
        ctx.strokeStyle = '#ff6b35';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (this.hp < this.maxHp) {
        ctx.filter = 'none';
        ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
        ctx.fillRect(-18, -36, 36, 4.5);
        ctx.fillStyle = PALETTE.magenta;
        ctx.fillRect(-18, -36, 36 * (this.hp / this.maxHp), 4.5);
      }
      ctx.restore();
      return;
    }

    return origDraw.call(this, ctx, time);
  };
})();

// 3. Extend Chapter2Manager for Chapter 6 Cosmic Dragon Strikes
(function extendStrikeForChapter6() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['horizon', 'solar', 'quasar', 'infinity'].includes(off.def.id)) {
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
    const dmg = def.strikeDmg + (data.awakened ? 5 : 0) + data.stage;
    this.strikeCooldown = data.awakened ? 3.8 : this.strikeMaxCd;
    this.usedStrike = true;
    if (g.ch6) g.ch6.usedStrike = true;

    g.audio.init();
    g.camera.shake = 11;

    const target = this.findNearestTarget(sx, sy, 660);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'horizon') {
      g.audio.playSlingshot();
      for (const ep of g.enemyProjectiles) { ep.vx *= 0.2; ep.vy *= 0.2; }
      g.addFloatingText(sx, sy - 28, 'GRAVITY COLLAPSE!', def.color);
      for (let i = -2; i <= 2; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.16) * 550, vy: Math.sin(baseAng + i * 0.16) * 550,
          dmg, color: def.color, type: 'horizon', pierce: true, slow: true, radius: 11, life: 1.55
        });
      }
    } else if (def.id === 'solar') {
      g.audio.playSupernova();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 2);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'SOLAR CORONA! +2 Hearts', def.color);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 540, vy: Math.sin(a) * 540,
          dmg, color: def.color, type: 'solar', pierce: true, poison: true, radius: 11, life: 1.5
        });
      }
    } else if (def.id === 'quasar') {
      g.audio.playWarp();
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 40);
      g.ui.updateManaOnly(g.player);
      g.addFloatingText(sx, sy - 28, 'QUASAR BARRAGE! +40 Mana', def.color);
      for (let i = 0; i < 8; i++) {
        const offAng = (i - 3.5) * 0.13;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 610, vy: Math.sin(baseAng + offAng) * 610,
          dmg, color: def.color, type: 'quasar', homing: true, pierce: true, radius: 9.5, life: 1.55
        });
      }
    } else {
      // Infinity Big Bang
      g.audio.playBigBang();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 4);
      g.player.mana = g.player.maxMana;
      g.player.shieldActive = true;
      for (const e of g.enemies) if (!e.dead) e.freezeTimer = Math.max(e.freezeTimer || 0, 4.0);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 32, 'BIG BANG! +4 Hearts & Freeze', '#ffffff');
      for (let i = 0; i < 10; i++) {
        const a = baseAng + (i - 4.5) * 0.14;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 630, vy: Math.sin(a) * 630,
          dmg, color: i % 2 === 0 ? '#5ef2ff' : '#ffd54a', type: 'infinity',
          pierce: true, stun: true, slow: true, manaSteal: 14, radius: 12.5, life: 1.7
        });
      }
    }
  };
})();

// 4. Chapter 6 Manager (Singularity Slingshots & Ch.6 Interactive Tutorial)
class Chapter6Manager {
  constructor(game) {
    this.game = game;
    this.slingCd = 0;

    // Chapter 6 Interactive Tutorial (6 live steps inside Level 18)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.usedSlingshot = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.usedSlingshot = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;
    if (this.slingCd > 0) this.slingCd = Math.max(0, this.slingCd - dt);

    if (g.mode === 'playing' && g.level.slingshots && this.slingCd <= 0) {
      for (const sl of g.level.slingshots) {
        if (Math.hypot(g.player.x - sl.x, (g.player.y - 22) - sl.y) < 38) {
          this.slingCd = 0.48;
          this.usedSlingshot = true;
          g.player.vx = sl.vx || 540;
          g.player.vy = sl.vy || -520;
          g.player.onGround = false;
          g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
          g.player.invuln = Math.max(g.player.invuln, 0.4);
          g.player.mana = Math.min(g.player.maxMana, g.player.mana + 20);
          g.ui.updateManaOnly(g.player);
          g.audio.playSlingshot();
          g.addFloatingText(sl.x, sl.y - 36, 'Slingshot! +20 Mana', '#5ef2ff');
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            g.spawnParticle({ x: sl.x, y: sl.y, vx: Math.cos(a) * 115, vy: Math.sin(a) * 115, r: 2.6, color: i % 2 === 0 ? '#8a6bff' : '#5ef2ff', life: 0.45 });
          }
        }
      }
    }

    this.updateTutorial();
  }

  updateTutorial() {
    const g = this.game;
    if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
    if (g.level.chapter !== 6) return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch6Ids = ['horizon', 'solar', 'quasar', 'infinity'];
    const hasCh6Egg = g.eggs.some(e => ch6Ids.includes(e.type));
    const hasCh6Dragon = g.dragons.some(d => ch6Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh6 = !!(active && ch6Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.singularityDust || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.usedSlingshot) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasCh6Egg || hasCh6Dragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasCh6Dragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh6) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    // Zero soft-lock: give 1 Horizon Brew when player has a Ch.6 egg & no matching brew yet
    if (this.tutStep === 3 && hasCh6Egg && !hasCh6Dragon) {
      const egg = g.eggs.find(e => ch6Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect Singularity Dust ahead', goal: 'Ch.6 Ingredient for Cosmic brews', sel: '#touch-right' },
      { action: 'Jump into the Singularity Slingshot', goal: 'Launches you across cosmic chasms & +20 Mana', sel: '#touch-jump' },
      { action: 'Grab the Horizon Dragon Egg on the ledge', goal: 'Umbrax slows Eclipse Stalkers & shots!', sel: '#touch-right' },
      { action: 'Open Hatchery [H] & hatch Umbrax', goal: 'Starter Horizon Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Umbrax in "My Dragons"', goal: 'Unlocks Gravity Collapse (5-way implosion!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Gravity Collapse!' : 'Press [X] to unleash Gravity Collapse!', goal: 'Piercing implosion + slows enemy shots 80%!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH6 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 6 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  // Draw Singularity Slingshots
  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.slingshots) return;
    for (const sl of g.level.slingshots) {
      ctx.save();
      drawSubtleCoreGlow(ctx, sl.x, sl.y, 34, '#8a6bff', t, sl.x * 0.03, 1.4);
      // Dark singularity core
      ctx.fillStyle = '#070414';
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5ef2ff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Rotating orbital rings
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.rotate(t * 2.2);
      ctx.strokeStyle = 'rgba(138, 107, 255, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 10, 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-t * 4.0);
      ctx.strokeStyle = 'rgba(94, 242, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 8, -0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level18' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Singularity Dust'; }
    else if (this.tutStep === 1) { tx = 565; ty = 505; lbl = 'Slingshot'; }
    else if (this.tutStep === 2) { tx = 840; ty = 448; lbl = 'Horizon Egg'; }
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