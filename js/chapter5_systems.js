'use strict';

// =========================================================================
// CHAPTER 5 SYSTEMS: DREAM MIRRORS, NIGHTMARE WISP & PRISM KNIGHT,
// ASCENDANT DRAGON STRIKES (DREAMWEAVER / REFRACTION / EVENT HORIZON / AWAKENING),
// & CHAPTER 5 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Extend AudioEngine for Chapter 5 Zones & Ascendant Strikes
(function extendAudioForChapter5() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch5Chords = {
      veil:  [164.81, 207.65, 246.94, 329.63],
      prism: [220.00, 277.18, 329.63, 415.30],
      nexus: [174.61, 220.00, 261.63, 392.00]
    };
    if (ch5Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch5Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playMirrorDash = function () {
    this.playTone(320, 0.22, 'triangle', 0.12, 920, 0);
    this.playTone(640, 0.18, 'sine', 0.09, 1120, 0.04);
  };

  AudioEngine.prototype.playAwakening = function () {
    [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) => {
      this.playTone(f, 0.4, 'triangle', 0.11, f * 1.04, i * 0.05);
    });
  };
})();

// 2. Extend Enemy with Chapter 5 AI (nightmareWisp, prismKnight)
(function extendEnemiesForChapter5() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'nightmareWisp') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.hypot(player.x - this.x, (player.y - 24) - this.y);
      if (dist < 290) {
        const ang = Math.atan2((player.y - 30) - this.y, player.x - this.x);
        this.x = EASING.clamp(this.x + Math.cos(ang) * 104 * dt, this.minX, this.maxX);
        this.y = EASING.clamp(this.y + Math.sin(ang) * 88 * dt, this.baseY - 90, this.baseY + 90);
        this.dir = player.x > this.x ? 1 : -1;
      } else {
        this.x += this.dir * 86 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 4.2 + this.id) * 28;
      }
      return;
    }

    if (this.kind === 'prismKnight') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 270) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 270 ? 68 : 48;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'nightmareWisp' || this.kind === 'prismKnight') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'nightmareWisp') {
        drawSubtleCoreGlow(ctx, 0, 0, 24, '#b388ff', time, this.id, 1.35);
        ctx.fillStyle = '#1d1038';
        ctx.strokeStyle = '#b388ff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Orbiting dream rings
        ctx.strokeStyle = 'rgba(124, 247, 255, 0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 8, time * 2.4 + this.id, 0, Math.PI * 2);
        ctx.stroke();
        // Glowing crescent eyes
        ctx.fillStyle = '#fff6cc';
        ctx.beginPath();
        ctx.arc(-5, -2, 2.5, 0, Math.PI * 2);
        ctx.arc(5, -2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawSubtleCoreGlow(ctx, 0, -2, 26, '#7cf7ff', time, this.id, 1.3);
        ctx.fillStyle = '#15243b';
        ctx.strokeStyle = '#7cf7ff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -24); ctx.lineTo(17, -6); ctx.lineTo(13, 18); ctx.lineTo(-13, 18); ctx.lineTo(-17, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Prism visor
        ctx.fillStyle = '#ff8ce6';
        ctx.fillRect(-9, -11, 18, 4.5);
      }

      if (this.stunTimer > 0) {
        ctx.strokeStyle = '#b388ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -28, 14, 4, 0, 0, Math.PI * 2);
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

// 3. Extend Chapter2Manager for Chapter 5 Ascendant Dragon Strikes
(function extendStrikeForChapter5() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['dream', 'prism', 'void', 'worldheart'].includes(off.def.id)) {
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
    const dmg = def.strikeDmg + (data.awakened ? 4 : 0) + data.stage;
    this.strikeCooldown = data.awakened ? 4.0 : this.strikeMaxCd;
    this.usedStrike = true;
    if (g.ch5) g.ch5.usedStrike = true;

    g.audio.init();
    g.camera.shake = 10;

    const target = this.findNearestTarget(sx, sy, 640);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'dream') {
      g.audio.playMirrorDash();
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 25);
      g.ui.updateManaOnly(g.player);
      const sleepDur = data.awakened ? 4.2 : 3.0;
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, sleepDur);
      g.addFloatingText(sx, sy - 28, 'DREAMWEAVER SURGE! (Sleep +25 Mana)', def.color);
      for (let i = 0; i < 4; i++) {
        const offAng = (i - 1.5) * 0.2;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 510, vy: Math.sin(baseAng + offAng) * 510,
          dmg, color: def.color, type: 'dream', homing: true, stun: true, radius: 9.5, life: 1.5
        });
      }
    } else if (def.id === 'prism') {
      g.audio.playSupernova();
      g.player.shieldActive = true;
      g.addFloatingText(sx, sy - 28, 'REFRACTION NOVA + Shield!', def.color);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560,
          dmg, color: i % 2 === 0 ? '#7cf7ff' : '#ff8ce6', type: 'prism', pierce: true, radius: 9.5, life: 1.45
        });
      }
    } else if (def.id === 'void') {
      g.audio.playTimeFreeze();
      for (const ep of g.enemyProjectiles) { ep.vx *= 0.3; ep.vy *= 0.3; }
      g.addFloatingText(sx, sy - 28, 'EVENT HORIZON!', def.color);
      for (let i = -1; i <= 1; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.16) * 530, vy: Math.sin(baseAng + i * 0.16) * 530,
          dmg, color: def.color, type: 'void', pierce: true, slow: true, radius: 12, life: 1.55
        });
      }
    } else {
      // World Heart Awakening
      g.audio.playAwakening();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 3);
      g.player.mana = g.player.maxMana;
      g.player.shieldActive = true;
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 30, 'WORLD TREE AWAKENING! +3 Hearts', '#7dff9b');
      for (let i = 0; i < 8; i++) {
        const a = baseAng + (i - 3.5) * 0.14;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 600, vy: Math.sin(a) * 600,
          dmg, color: i % 2 === 0 ? '#7dff9b' : '#fff8cc', type: 'worldheart',
          pierce: true, stun: true, manaSteal: 12, radius: 12, life: 1.65
        });
      }
    }
  };
})();

// 4. Chapter 5 Manager (Dream Mirrors, Sleep Propagation & Ch.5 Interactive Tutorial)
class Chapter5Manager {
  constructor(game) {
    this.game = game;
    this.mirrorCd = 0;

    // Chapter 5 Interactive Tutorial (6 live steps inside Level 15)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.dashedMirror = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.dashedMirror = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;
    if (this.mirrorCd > 0) this.mirrorCd = Math.max(0, this.mirrorCd - dt);

    if (g.mode === 'playing') {
      // 1. Dream Mirrors (high-speed horizontal Starlight Dash + Double Jump reset)
      if (g.level.dreamMirrors && this.mirrorCd <= 0) {
        for (const dm of g.level.dreamMirrors) {
          if (Math.abs(g.player.x - dm.x) < 28 && Math.abs((g.player.y - 24) - dm.y) < 48) {
            this.mirrorCd = 0.45;
            this.dashedMirror = true;
            g.player.vx = (dm.dir || g.player.facing) * 620;
            g.player.vy = dm.upBoost || -360;
            g.player.onGround = false;
            g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
            g.player.invuln = Math.max(g.player.invuln, 0.35);
            g.audio.playMirrorDash();
            g.addFloatingText(dm.x, dm.y - 42, 'Starlight Dash!', '#b388ff');
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * Math.PI * 2;
              g.spawnParticle({ x: dm.x, y: dm.y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 80, r: 2.5, color: i % 2 === 0 ? '#b388ff' : '#7cf7ff', life: 0.45 });
            }
          }
        }
      }

      // 2. Apply Sleep/Stun from Dream & World Heart projectiles
      if (g.ch2 && g.ch2.dragonProjectiles) {
        for (const dp of g.ch2.dragonProjectiles) {
          if (dp.type !== 'dream' && dp.type !== 'worldheart') continue;
          for (const e of g.enemies) {
            if (!e.dead && Math.hypot(dp.x - e.x, dp.y - e.y) < 34) {
              e.stunTimer = Math.max(e.stunTimer || 0, 1.2);
            }
          }
        }
      }
    }

    // 3. Chapter 5 Interactive Tutorial (runs in Level 15)
    this.updateTutorial();
  }

  updateTutorial() {
    const g = this.game;
    if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
    if (g.level.chapter !== 5) return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch5Ids = ['dream', 'prism', 'void', 'worldheart'];
    const hasCh5Egg = g.eggs.some(e => ch5Ids.includes(e.type));
    const hasCh5Dragon = g.dragons.some(d => ch5Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh5 = !!(active && ch5Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.dreamPetal || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.dashedMirror) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasCh5Egg || hasCh5Dragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasCh5Dragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh5) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    // Zero soft-lock: give 1 Dream Tonic when player has a Ch.5 egg & no matching brew yet
    if (this.tutStep === 3 && hasCh5Egg && !hasCh5Dragon) {
      const egg = g.eggs.find(e => ch5Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect a Dream Petal ahead', goal: 'Ch.5 Ingredient for Ascendant Veil brews', sel: '#touch-right' },
      { action: 'Jump through the glowing Dream Mirror', goal: 'Triggers a high-speed Starlight Dash across chasms', sel: '#touch-jump' },
      { action: 'Grab the Dream Dragon Egg on the mirage ledge', goal: 'Somnus puts Nightmare Wisps to sleep!', sel: '#touch-right' },
      { action: 'Open Hatchery [H] & hatch Somnus', goal: 'Starter Dream Tonic ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Somnus in "My Dragons"', goal: 'Unlocks Dreamweaver Surge (Sleep +25 Mana!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Dreamweaver Surge!' : 'Press [X] to unleash Dreamweaver Surge!', goal: 'Sleeps all foes & restores +25 Mana!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH5 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 5 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  // Draw Dream Mirrors
  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.dreamMirrors) return;
    for (const dm of g.level.dreamMirrors) {
      ctx.save();
      drawSubtleCoreGlow(ctx, dm.x, dm.y, 32, '#b388ff', t, dm.x * 0.04, 1.35);
      const grad = ctx.createLinearGradient(dm.x, dm.y - 44, dm.x, dm.y + 44);
      grad.addColorStop(0, 'rgba(124, 247, 255, 0.15)');
      grad.addColorStop(0.5, 'rgba(179, 136, 255, 0.55)');
      grad.addColorStop(1, 'rgba(124, 247, 255, 0.15)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(dm.x, dm.y, 12, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e4d4ff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Forward dash chevron inside mirror
      const shift = Math.sin(t * 6) * 3;
      ctx.strokeStyle = '#7cf7ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dm.x - 3 + shift, dm.y - 8);
      ctx.lineTo(dm.x + 5 + shift, dm.y);
      ctx.lineTo(dm.x - 3 + shift, dm.y + 8);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level15' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 300; ty = 582; lbl = 'Dream Petal'; }
    else if (this.tutStep === 1) { tx = 470; ty = 535; lbl = 'Dream Mirror'; }
    else if (this.tutStep === 2) { tx = 810; ty = 482; lbl = 'Dream Egg'; }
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