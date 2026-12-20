'use strict';

// =========================================================================
// CHAPTER 10 SYSTEMS (GRAND FINALE): DAWN PRISMS, DAWN WARDEN & STARLIGHT SERAPH,
// GENESIS DRAGON STRIKES (DAYBREAK / STARWEAVE / RADIANCE / FIRST DAWN),
// & CHAPTER 10 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Extend AudioEngine for Chapter 10 Zones & Ultimate Strikes
(function extendAudioForChapter10() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch10Chords = {
      cradle:   [174.61, 220.00, 261.63, 349.23],
      tapestry: [196.00, 246.94, 293.66, 392.00],
      crown:    [220.00, 277.18, 329.63, 440.00]
    };
    if (ch10Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch10Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playDawnPrism = function () {
    this.playTone(440, 0.24, 'sine', 0.12, 980, 0);
    this.playTone(659.25, 0.22, 'triangle', 0.09, 1318.5, 0.04);
  };

  AudioEngine.prototype.playFirstDawn = function () {
    [392, 493.88, 587.33, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      this.playTone(f, 0.48, 'triangle', 0.11, f * 1.03, i * 0.045);
    });
  };
})();

// 2. Extend Enemy with Chapter 10 AI (dawnWarden, starlightSeraph)
(function extendEnemiesForChapter10() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'dawnWarden') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.hypot(player.x - this.x, (player.y - 24) - this.y);
      if (dist < 310) {
        const ang = Math.atan2((player.y - 30) - this.y, player.x - this.x);
        this.x = EASING.clamp(this.x + Math.cos(ang) * 118 * dt, this.minX, this.maxX);
        this.y = EASING.clamp(this.y + Math.sin(ang) * 96 * dt, this.baseY - 90, this.baseY + 90);
        this.dir = player.x > this.x ? 1 : -1;
      } else {
        this.x += this.dir * 98 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 4.6 + this.id) * 26;
      }
      return;
    }

    if (this.kind === 'starlightSeraph') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 290) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 290 ? 70 : 50;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'dawnWarden' || this.kind === 'starlightSeraph') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'dawnWarden') {
        drawSubtleCoreGlow(ctx, 0, 0, 26, '#ff9eb5', time, this.id, 1.4);
        ctx.fillStyle = '#33122a';
        ctx.strokeStyle = '#ff9eb5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -20); ctx.lineTo(15, 0); ctx.lineTo(0, 20); ctx.lineTo(-15, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe57f';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawSubtleCoreGlow(ctx, 0, -4, 30, '#ffe57f', time, this.id, 1.4);
        const wing = Math.sin(time * 7 + this.id) * 7;
        ctx.fillStyle = 'rgba(255, 229, 127, 0.65)';
        ctx.beginPath();
        ctx.moveTo(-10, -4); ctx.lineTo(-32, -16 + wing); ctx.lineTo(-22, 10 + wing * 0.5); ctx.closePath();
        ctx.moveTo(10, -4);  ctx.lineTo(32, -16 + wing);  ctx.lineTo(22, 10 + wing * 0.5);  ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1f193b';
        ctx.strokeStyle = '#a7ffeb';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-18, -24, 36, 44, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-10, -13, 20, 4.5);
      }

      if (this.hp < this.maxHp) {
        ctx.filter = 'none';
        ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
        ctx.fillRect(-18, -38, 36, 4.5);
        ctx.fillStyle = PALETTE.magenta;
        ctx.fillRect(-18, -38, 36 * (this.hp / this.maxHp), 4.5);
      }
      ctx.restore();
      return;
    }

    return origDraw.call(this, ctx, time);
  };
})();

// 3. Extend Chapter2Manager for Chapter 10 Genesis Dragon Strikes
(function extendStrikeForChapter10() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['dawn', 'tapestry', 'radiance', 'genesis'].includes(off.def.id)) {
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
    const dmg = def.strikeDmg + (data.awakened ? 8 : 0) + data.stage;
    this.strikeCooldown = data.awakened ? 3.5 : this.strikeMaxCd;
    this.usedStrike = true;
    if (g.ch10) g.ch10.usedStrike = true;

    g.audio.init();
    g.camera.shake = 12;

    const target = this.findNearestTarget(sx, sy, 720);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'dawn') {
      g.audio.playDawnPrism();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 2);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      const stunDur = data.awakened ? 4.2 : 3.0;
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, stunDur);
      g.addFloatingText(sx, sy - 28, 'DAYBREAK WAVE! +2 Hearts & 3s Stun', def.color);
      for (let i = 0; i < 6; i++) {
        const offAng = (i - 2.5) * 0.14;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 610, vy: Math.sin(baseAng + offAng) * 610,
          dmg, color: def.color, type: 'dawn', pierce: true, stun: true, radius: 11.5, life: 1.6
        });
      }
    } else if (def.id === 'tapestry') {
      g.audio.playSupernova();
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 45);
      g.player.shieldActive = true;
      g.ui.updateManaOnly(g.player);
      g.addFloatingText(sx, sy - 28, 'STARWEAVE NOVA! +45 Mana & Shield', def.color);
      for (let i = 0; i < 9; i++) {
        const offAng = (i - 4) * 0.13;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 610, vy: Math.sin(baseAng + offAng) * 610,
          dmg, color: def.color, type: 'tapestry', homing: true, pierce: true, radius: 10, life: 1.6
        });
      }
    } else if (def.id === 'radiance') {
      g.audio.playWarp();
      g.player.buffs.speed = Math.max(g.player.buffs.speed, 15);
      g.player.buffs.featherfall = Math.max(g.player.buffs.featherfall, 15);
      for (const ep of g.enemyProjectiles) { ep.vx *= 0.2; ep.vy *= 0.2; }
      g.ui.updateBuffs(g.player.buffs, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'RADIANT CONVERGENCE!', def.color);
      for (let i = -3; i <= 3; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.12) * 620, vy: Math.sin(baseAng + i * 0.12) * 620,
          dmg, color: def.color, type: 'radiance', pierce: true, slow: true, radius: 11.5, life: 1.6
        });
      }
    } else {
      // Genesis — First Dawn (Ultimate)
      g.audio.playFirstDawn();
      g.player.hp = g.player.maxHp;
      g.player.mana = g.player.maxMana;
      g.player.shieldActive = true;
      for (const e of g.enemies) if (!e.dead) e.freezeTimer = Math.max(e.freezeTimer || 0, 6.0);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 34, 'FIRST DAWN! Full Restore & 6s Freeze', '#a7ffeb');
      for (let i = 0; i < 14; i++) {
        const a = baseAng + (i - 6.5) * 0.11;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 660, vy: Math.sin(a) * 660,
          dmg, color: i % 3 === 0 ? '#a7ffeb' : i % 3 === 1 ? '#ffe57f' : '#ff9eb5',
          type: 'genesis', pierce: true, stun: true, slow: true, poison: true, manaSteal: 20, radius: 13.5, life: 1.8
        });
      }
    }
  };
})();

// 4. Chapter 10 Manager (Dawn Prisms & Ch.10 Interactive Tutorial)
class Chapter10Manager {
  constructor(game) {
    this.game = game;
    this.prismCd = 0;

    // Chapter 10 Interactive Tutorial (6 live steps inside Level 30)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.usedPrism = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.usedPrism = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;
    if (this.prismCd > 0) this.prismCd = Math.max(0, this.prismCd - dt);

    if (g.mode === 'playing' && g.level.dawnPrisms && this.prismCd <= 0) {
      for (const dp of g.level.dawnPrisms) {
        if (Math.hypot(g.player.x - dp.x, (g.player.y - 22) - dp.y) < 38) {
          this.prismCd = 0.45;
          this.usedPrism = true;
          g.player.vx = dp.vx || 460;
          g.player.vy = dp.vy || -640;
          g.player.onGround = false;
          g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
          g.player.invuln = Math.max(g.player.invuln, 0.42);
          g.player.hp = Math.min(g.player.maxHp, g.player.hp + 1);
          g.player.mana = Math.min(g.player.maxMana, g.player.mana + 30);
          g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
          g.audio.playDawnPrism();
          g.addFloatingText(dp.x, dp.y - 44, 'Dawn Prism! +1 Heart & +30 Mana', '#ff9eb5');
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            g.spawnParticle({ x: dp.x, y: dp.y, vx: Math.cos(a) * 125, vy: Math.sin(a) * 125, r: 2.6, color: i % 2 === 0 ? '#ff9eb5' : '#ffe57f', life: 0.46 });
          }
        }
      }
    }

    this.updateTutorial();
  }

  updateTutorial() {
    const g = this.game;
    if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
    if (g.level.chapter !== 10) return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch10Ids = ['dawn', 'tapestry', 'radiance', 'genesis'];
    const hasCh10Egg = g.eggs.some(e => ch10Ids.includes(e.type));
    const hasCh10Dragon = g.dragons.some(d => ch10Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh10 = !!(active && ch10Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.dawnPetal || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.usedPrism) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasCh10Egg || hasCh10Dragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasCh10Dragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh10) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    // Zero soft-lock: give 1 Dawn Brew when player has a Ch.10 egg & no matching brew yet
    if (this.tutStep === 3 && hasCh10Egg && !hasCh10Dragon) {
      const egg = g.eggs.find(e => ch10Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect a Dawn Petal ahead', goal: 'Final Chapter Ingredient for Genesis brews', sel: '#touch-right' },
      { action: 'Jump into the rose-gold Dawn Prism', goal: 'Launches skyward, heals +1 Heart & +30 Mana', sel: '#touch-jump' },
      { action: 'Grab the Dawn Dragon Egg on the sanctuary ledge', goal: 'Eosian heals & stuns with Daybreak Wave!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch Eosian', goal: 'Starter Dawn Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Eosian in "My Dragons"', goal: 'Unlocks Daybreak Wave (+2 Hearts & 3s Stun!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Daybreak Wave!' : 'Press [X] to unleash Daybreak Wave!', goal: '6 piercing beams + heals & stuns foes!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH10 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 10 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  // Draw Dawn Prisms
  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.dawnPrisms) return;
    for (const dp of g.level.dawnPrisms) {
      ctx.save();
      drawSubtleCoreGlow(ctx, dp.x, dp.y, 36, '#ff9eb5', t, dp.x * 0.03, 1.45);
      ctx.save();
      ctx.translate(dp.x, dp.y);
      ctx.rotate(t * 1.4);
      ctx.fillStyle = 'rgba(255, 158, 181, 0.35)';
      ctx.strokeStyle = '#ffe57f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = i % 2 === 0 ? 22 : 11;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(dp.x, dp.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level30' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Dawn Petal'; }
    else if (this.tutStep === 1) { tx = 485; ty = 545; lbl = 'Dawn Prism'; }
    else if (this.tutStep === 2) { tx = 525; ty = 328; lbl = 'Dawn Egg'; }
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