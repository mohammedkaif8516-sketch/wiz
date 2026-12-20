'use strict';

// =========================================================================
// CHAPTER 13 SYSTEMS: CHRONO GEARS, CHRONO CORE RELIC (360G),
// CLOCKWORK DRONE / GEAR JUGGERNAUT / PENDULUM TURRET,
// CLOCKWORK DRAGON STRIKES & CHAPTER 13 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Register new 360G Chrono Core offer on RELIC_OFFERS
if (typeof RELIC_OFFERS !== 'undefined') {
  RELIC_OFFERS.chronoCore = {
    name: 'Chrono Core',
    cost: 360,
    desc: 'Full Restore, 20s Time Slow & 60s Dragon Overdrive',
    color: '#48c9b0'
  };
}

// 2. Extend AudioEngine for Chapter 13 Zones & Gear Launch
(function extendAudioForChapter13() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch13Chords = {
      clockwork:  [146.83, 174.61, 220.00, 293.66],
      pendulum:   [130.81, 164.81, 196.00, 261.63],
      horologium: [164.81, 196.00, 246.94, 329.63]
    };
    if (ch13Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch13Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playGearLaunch = function () {
    this.playTone(260, 0.22, 'sawtooth', 0.11, 780, 0, 800);
    this.playTone(520, 0.18, 'triangle', 0.09, 1040, 0.04);
  };
})();

// 3. Extend Enemy with Chapter 13 AI (clockworkDrone, gearJuggernaut, pendulumTurret)
(function extendEnemiesForChapter13() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'clockworkDrone') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.hypot(player.x - this.x, (player.y - 24) - this.y);
      if (dist < 330) {
        const ang = Math.atan2((player.y - 30) - this.y, player.x - this.x);
        this.x = EASING.clamp(this.x + Math.cos(ang) * 132 * dt, this.minX, this.maxX);
        this.y = EASING.clamp(this.y + Math.sin(ang) * 102 * dt, this.baseY - 95, this.baseY + 95);
        this.dir = player.x > this.x ? 1 : -1;
      } else {
        this.x += this.dir * 108 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 5.4 + this.id) * 24;
      }
      return;
    }

    if (this.kind === 'gearJuggernaut') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 300) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 240 ? 82 : 52;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    if (this.kind === 'pendulumTurret') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      this.y = this.baseY + Math.sin(time * 3.0 + this.id) * 9;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'clockworkDrone' || this.kind === 'gearJuggernaut' || this.kind === 'pendulumTurret') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'clockworkDrone') {
        drawSubtleCoreGlow(ctx, 0, 0, 24, '#5dade2', time, this.id, 1.35);
        ctx.fillStyle = '#241b12';
        ctx.strokeStyle = '#f5b041';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Spinning rotor
        ctx.strokeStyle = '#48c9b0';
        ctx.beginPath();
        ctx.moveTo(-18, -12); ctx.lineTo(18, -12);
        ctx.stroke();
        ctx.fillStyle = '#5dade2';
        ctx.beginPath();
        ctx.arc(4 * this.dir, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.kind === 'gearJuggernaut') {
        drawSubtleCoreGlow(ctx, 0, -4, 30, '#f5b041', time, this.id, 1.35);
        ctx.fillStyle = '#2b1e10';
        ctx.strokeStyle = '#f5b041';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-22, -26, 44, 48, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#48c9b0';
        ctx.fillRect(-12, -15, 24, 5);
      } else {
        drawSubtleCoreGlow(ctx, 0, 0, 28, '#48c9b0', time, this.id, 1.45);
        ctx.rotate(time * 1.6);
        ctx.fillStyle = '#1c2633';
        ctx.strokeStyle = '#f5b041';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#5dade2';
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (this.hp < this.maxHp) {
        ctx.filter = 'none';
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.restore();

      if (this.hp < this.maxHp) {
        ctx.save();
        ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
        ctx.fillRect(this.x - 18, this.y - 38, 36, 4.5);
        ctx.fillStyle = PALETTE.magenta;
        ctx.fillRect(this.x - 18, this.y - 38, 36 * (this.hp / this.maxHp), 4.5);
        ctx.restore();
      }
      return;
    }

    return origDraw.call(this, ctx, time);
  };
})();

// 4. Extend Chapter2Manager for Chapter 13 Clockwork Dragon Strikes
(function extendStrikeForChapter13() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['cogwork', 'pendulum', 'mainspring', 'horologium'].includes(off.def.id)) {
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
    const dmg = def.strikeDmg + (data.awakened ? 12 : 0) + data.stage;
    const baseCd = data.awakened ? 3.3 : this.strikeMaxCd;
    this.strikeCooldown = (g.ch11 && g.ch11.overdriveTimer > 0) ? baseCd * 0.5 : baseCd;
    this.usedStrike = true;
    if (g.ch13) g.ch13.usedStrike = true;

    g.audio.init();
    g.camera.shake = 12;

    const target = this.findNearestTarget(sx, sy, 780);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'cogwork') {
      g.audio.playGearLaunch();
      g.gold += 30;
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'GEARSTORM! +30G', def.color);
      for (let i = 0; i < 9; i++) {
        const offAng = (i - 4) * 0.12;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 640, vy: Math.sin(baseAng + offAng) * 640,
          dmg, color: def.color, type: 'cogwork', pierce: true, slow: true, radius: 12, life: 1.65
        });
      }
    } else if (def.id === 'pendulum') {
      g.audio.playSupernova();
      g.player.shieldActive = true;
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 60);
      g.ui.updateManaOnly(g.player);
      g.addFloatingText(sx, sy - 28, 'PENDULUM ARC! +60 Mana & Shield', def.color);
      for (let i = 0; i < 12; i++) {
        const offAng = (i - 5.5) * 0.11;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 640, vy: Math.sin(baseAng + offAng) * 640,
          dmg, color: def.color, type: 'pendulum', homing: true, pierce: true, radius: 10.5, life: 1.65
        });
      }
    } else if (def.id === 'mainspring') {
      g.audio.playSkyfall();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 4);
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, 4.5);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'MAINSPRING SNAP! +4 Hearts & 4.5s Stun', def.color);
      for (let i = 0; i < 10; i++) {
        const offAng = (i - 4.5) * 0.12;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 650, vy: Math.sin(baseAng + offAng) * 650,
          dmg, color: def.color, type: 'mainspring', pierce: true, stun: true, radius: 12.5, life: 1.7
        });
      }
    } else {
      // Horologium — Grand Reset
      g.audio.playFirstDawn();
      g.player.hp = g.player.maxHp;
      g.player.mana = g.player.maxMana;
      g.player.shieldActive = true;
      for (const e of g.enemies) if (!e.dead) e.freezeTimer = Math.max(e.freezeTimer || 0, 7.0);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 34, 'GRAND RESET! Full Restore & 7s Freeze', '#76d7c4');
      for (let i = 0; i < 20; i++) {
        const a = baseAng + (i - 9.5) * 0.09;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 690, vy: Math.sin(a) * 690,
          dmg, color: i % 2 === 0 ? '#76d7c4' : '#f5b041',
          type: 'horologium', pierce: true, stun: true, slow: true, manaSteal: 26, radius: 14.5, life: 1.9
        });
      }
    }
  };
})();

// 5. Chapter 13 Manager (Chrono Gears, Pendulum Turrets & Ch.13 Interactive Tutorial)
class Chapter13Manager {
  constructor(game) {
    this.game = game;
    this.gearCd = 0;
    this.turretCd = 0;
    this.triggeredGears = new Set();

    // Chapter 13 Interactive Tutorial (6 live steps inside Level 43)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.usedGear = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.usedGear = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;
    if (this.gearCd > 0) this.gearCd = Math.max(0, this.gearCd - dt);

    if (g.mode === 'playing') {
      // 1. Pendulum Turret 3-Way Bronze Arc Bolts
      this.turretCd -= dt;
      if (this.turretCd <= 0) {
        this.turretCd = 1.9;
        for (const e of g.enemies) {
          if (!e.dead && e.kind === 'pendulumTurret' && !(e.stunTimer > 0) && !(e.freezeTimer > 0)) {
            const dist = Math.hypot(g.player.x - e.x, (g.player.y - 24) - e.y);
            if (dist < 470) {
              const ang = Math.atan2((g.player.y - 24) - e.y, g.player.x - e.x);
              for (const off of [-0.18, 0, 0.18]) {
                g.enemyProjectiles.push({
                  x: e.x, y: e.y, vx: Math.cos(ang + off) * 285, vy: Math.sin(ang + off) * 285,
                  color: '#f5b041', life: 2.2
                });
              }
            }
          }
        }
      }

      // 2. Chrono Gears (Launch + 3s Time Slow + 5s Speed + 25G first trigger)
      if (g.level.chronoGears && this.gearCd <= 0) {
        for (const cg of g.level.chronoGears) {
          if (Math.hypot(g.player.x - cg.x, (g.player.y - 22) - cg.y) < 42) {
            this.gearCd = 0.45;
            this.usedGear = true;
            g.player.vx = cg.vx || 460;
            g.player.vy = cg.vy || -680;
            g.player.onGround = false;
            g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
            g.player.invuln = Math.max(g.player.invuln, 0.42);
            g.player.buffs.speed = Math.max(g.player.buffs.speed, 5);
            if (g.ch3) g.ch3.timeDilation = Math.max(g.ch3.timeDilation, 3);
            g.audio.playGearLaunch();

            let msg = 'Chrono Gear! (Time Slow)';
            if (!this.triggeredGears.has(cg.id)) {
              this.triggeredGears.add(cg.id);
              g.gold += 25;
              msg = 'Chrono Gear! +25G & Time Slow';
            }
            g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
            g.addFloatingText(cg.x, cg.y - 44, msg, '#48c9b0');
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * Math.PI * 2;
              g.spawnParticle({ x: cg.x, y: cg.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, r: 2.5, color: i % 2 === 0 ? '#f5b041' : '#48c9b0', life: 0.45 });
            }
          }
        }
      }
    }

    this.updateTutorial();
  }

  updateTutorial() {
    const g = this.game;
    if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
    if (g.level.chapter !== 13 || g.level.id !== 'level43') return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch13Ids = ['cogwork', 'pendulum', 'mainspring', 'horologium'];
    const hasEgg = g.eggs.some(e => ch13Ids.includes(e.type));
    const hasDragon = g.dragons.some(d => ch13Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh13 = !!(active && ch13Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.brassGear || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.usedGear) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasEgg || hasDragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasDragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh13) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    if (this.tutStep === 3 && hasEgg && !hasDragon) {
      const egg = g.eggs.find(e => ch13Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect a Brass Gear ahead', goal: 'Ch.13 Ingredient for Clockwork brews', sel: '#touch-right' },
      { action: 'Jump into the spinning Chrono Gear', goal: 'Launches skyward, slows time & grants +25G!', sel: '#touch-jump' },
      { action: 'Grab the Cogwork Dragon Egg on the ledge', goal: 'Brasswing pierces foes & earns +30G on Strike!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch Brasswing', goal: 'Starter Cogwork Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Brasswing in "My Dragons"', goal: 'Unlocks Gearstorm (9 discs + 30G!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Gearstorm!' : 'Press [X] to unleash Gearstorm!', goal: 'Piercing brass discs + bonus Gold!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH13 ${this.tutStep + 1}/${this.tutTotal}`;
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
  }

  advanceTut(next) {
    this.tutStep = next;
    this.game.audio.playPickup(false);
    if (this.tutStep >= this.tutTotal) {
      this.tutDone = true;
      this.game.audio.playQuestComplete();
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 13 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.chronoGears) return;
    for (const cg of g.level.chronoGears) {
      ctx.save();
      drawSubtleCoreGlow(ctx, cg.x, cg.y, 34, '#f5b041', t, cg.x * 0.03, 1.35);
      ctx.translate(cg.x, cg.y);
      ctx.rotate(t * 2.1);
      ctx.fillStyle = '#241b12';
      ctx.strokeStyle = '#f5b041';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = i % 2 === 0 ? 22 : 16;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#48c9b0';
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level43' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Brass Gear'; }
    else if (this.tutStep === 1) { tx = 485; ty = 550; lbl = 'Chrono Gear'; }
    else if (this.tutStep === 2) { tx = 525; ty = 325; lbl = 'Cogwork Egg'; }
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