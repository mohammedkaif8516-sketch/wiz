'use strict';

// =========================================================================
// CHAPTER 15 SYSTEMS: ZENITH GATES, ZENITH CROWN RELIC (500G),
// VOID SERAPH / ASTRAL COLOSSUS / ZENITH TURRET,
// ZENITH DRAGON STRIKES & CHAPTER 15 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Register ultimate 500G Zenith Crown offer on RELIC_OFFERS
if (typeof RELIC_OFFERS !== 'undefined') {
  RELIC_OFFERS.zenithCrown = {
    name: 'Zenith Crown',
    cost: 500,
    desc: 'Full Restore, 90s Power, 75s Overdrive, 25s Cloak & Time Slow',
    color: '#ffe57f'
  };
}

// 2. Extend AudioEngine for Chapter 15 Zones & Zenith Gate
(function extendAudioForChapter15() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch15Chords = {
      astralzenith: [196.00, 246.94, 293.66, 392.00],
      prismvault:   [220.00, 277.18, 329.63, 440.00],
      astralapex:   [261.63, 329.63, 392.00, 523.25]
    };
    if (ch15Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch15Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playZenithGate = function () {
    this.playTone(523.25, 0.24, 'sine', 0.12, 1046.5, 0);
    this.playTone(783.99, 0.22, 'triangle', 0.10, 1567.98, 0.04);
  };
})();

// 3. Extend Enemy with Chapter 15 AI (voidSeraph, astralColossus, zenithTurret)
(function extendEnemiesForChapter15() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'voidSeraph') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.hypot(player.x - this.x, (player.y - 24) - this.y);
      if (dist < 350) {
        const ang = Math.atan2((player.y - 30) - this.y, player.x - this.x);
        this.x = EASING.clamp(this.x + Math.cos(ang) * 145 * dt, this.minX, this.maxX);
        this.y = EASING.clamp(this.y + Math.sin(ang) * 112 * dt, this.baseY - 100, this.baseY + 100);
        this.dir = player.x > this.x ? 1 : -1;
      } else {
        this.x += this.dir * 115 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 5.6 + this.id) * 26;
      }
      return;
    }

    if (this.kind === 'astralColossus') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 320) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 260 ? 92 : 60;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    if (this.kind === 'zenithTurret') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      this.y = this.baseY + Math.sin(time * 3.6 + this.id) * 10;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'voidSeraph' || this.kind === 'astralColossus' || this.kind === 'zenithTurret') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'voidSeraph') {
        drawSubtleCoreGlow(ctx, 0, 0, 26, '#7cf7ff', time, this.id, 1.45);
        const wing = Math.sin(time * 8 + this.id) * 8;
        ctx.fillStyle = 'rgba(124, 247, 255, 0.55)';
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.lineTo(-28, -14 + wing); ctx.lineTo(-18, 12 + wing * 0.5); ctx.closePath();
        ctx.moveTo(6, 0);  ctx.lineTo(28, -14 + wing);  ctx.lineTo(18, 12 + wing * 0.5);  ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#141233';
        ctx.strokeStyle = '#ffe57f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (this.kind === 'astralColossus') {
        drawSubtleCoreGlow(ctx, 0, -4, 34, '#ffe57f', time, this.id, 1.45);
        ctx.fillStyle = '#141638';
        ctx.strokeStyle = '#ffe57f';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(-24, -28, 48, 52, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7cf7ff';
        ctx.fillRect(-14, -16, 28, 5.5);
      } else {
        drawSubtleCoreGlow(ctx, 0, 0, 30, '#ff85d0', time, this.id, 1.5);
        ctx.fillStyle = '#1a1038';
        ctx.strokeStyle = '#7cf7ff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe57f';
        ctx.beginPath();
        ctx.arc(0, 0, 7 + Math.sin(time * 9) * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (this.hp < this.maxHp) {
        ctx.filter = 'none';
        ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
        ctx.fillRect(-18, -42, 36, 4.5);
        ctx.fillStyle = PALETTE.magenta;
        ctx.fillRect(-18, -42, 36 * (this.hp / this.maxHp), 4.5);
      }
      ctx.restore();
      return;
    }

    return origDraw.call(this, ctx, time);
  };
})();

// 4. Extend Chapter2Manager for Chapter 15 Zenith Dragon Strikes
(function extendStrikeForChapter15() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['starlight', 'nebulon', 'celestial', 'astralApex'].includes(off.def.id)) {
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
    const dmg = def.strikeDmg + (data.awakened ? 18 : 0) + data.stage;
    const baseCd = data.awakened ? 3.0 : this.strikeMaxCd;
    this.strikeCooldown = (g.ch11 && g.ch11.overdriveTimer > 0) ? baseCd * 0.5 : baseCd;
    this.usedStrike = true;
    if (g.ch15) g.ch15.usedStrike = true;

    g.audio.init();
    g.camera.shake = 14;

    const target = this.findNearestTarget(sx, sy, 840);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'starlight') {
      g.audio.playZenithGate();
      g.gold += 40;
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'STARLIGHT CASCADE! +40G', def.color);
      for (let i = 0; i < 12; i++) {
        const offAng = (i - 5.5) * 0.11;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 670, vy: Math.sin(baseAng + offAng) * 670,
          dmg, color: def.color, type: 'starlight', pierce: true, slow: true, radius: 12.5, life: 1.75
        });
      }
    } else if (def.id === 'nebulon') {
      g.audio.playSupernova();
      g.player.shieldActive = true;
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 75);
      g.ui.updateManaOnly(g.player);
      g.addFloatingText(sx, sy - 28, 'NEBULA CONVERGENCE! +75 Mana', def.color);
      for (let i = 0; i < 15; i++) {
        const offAng = (i - 7) * 0.10;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 670, vy: Math.sin(baseAng + offAng) * 670,
          dmg, color: def.color, type: 'nebulon', homing: true, pierce: true, radius: 11.5, life: 1.75
        });
      }
    } else if (def.id === 'celestial') {
      g.audio.playSkyfall();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 6);
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, 5.5);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'SERAPHIC JUDGMENT! +6 Hearts & 5.5s Stun', def.color);
      for (let i = 0; i < 13; i++) {
        const offAng = (i - 6) * 0.105;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 680, vy: Math.sin(baseAng + offAng) * 680,
          dmg, color: def.color, type: 'celestial', pierce: true, stun: true, radius: 13.5, life: 1.8
        });
      }
    } else {
      // Astral Apex — Astral Singularity (Ultimate)
      g.audio.playFirstDawn();
      g.player.hp = g.player.maxHp;
      g.player.mana = g.player.maxMana;
      g.player.shieldActive = true;
      for (const e of g.enemies) if (!e.dead) e.freezeTimer = Math.max(e.freezeTimer || 0, 8.0);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 36, 'ASTRAL SINGULARITY! Full Restore & 8s Freeze', '#ffffff');
      for (let i = 0; i < 24; i++) {
        const a = baseAng + (i - 11.5) * 0.08;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 720, vy: Math.sin(a) * 720,
          dmg, color: i % 3 === 0 ? '#7cf7ff' : i % 3 === 1 ? '#ffe57f' : '#ff85d0',
          type: 'astralApex', pierce: true, stun: true, slow: true, poison: true, manaSteal: 32, radius: 15.5, life: 2.0
        });
      }
    }
  };
})();

// 5. Chapter 15 Manager (Zenith Gates, Zenith Turrets & Ch.15 Interactive Tutorial)
class Chapter15Manager {
  constructor(game) {
    this.game = game;
    this.gateCd = 0;
    this.turretCd = 0;
    this.triggeredGates = new Set();

    // Chapter 15 Interactive Tutorial (6 live steps inside Level 53)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.usedGate = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.usedGate = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;
    if (this.gateCd > 0) this.gateCd = Math.max(0, this.gateCd - dt);

    if (g.mode === 'playing') {
      // 1. Zenith Turret 4-Way Starlight Spread
      this.turretCd -= dt;
      if (this.turretCd <= 0) {
        this.turretCd = 1.75;
        for (const e of g.enemies) {
          if (!e.dead && e.kind === 'zenithTurret' && !(e.stunTimer > 0) && !(e.freezeTimer > 0)) {
            const dist = Math.hypot(g.player.x - e.x, (g.player.y - 24) - e.y);
            if (dist < 500) {
              const ang = Math.atan2((g.player.y - 24) - e.y, g.player.x - e.x);
              for (const off of [-0.24, -0.08, 0.08, 0.24]) {
                g.enemyProjectiles.push({
                  x: e.x, y: e.y, vx: Math.cos(ang + off) * 305, vy: Math.sin(ang + off) * 305,
                  color: '#ffe57f', life: 2.2
                });
              }
            }
          }
        }
      }

      // 2. Zenith Gates (Launch + +2 Hearts + +40 Mana + +35G first trigger)
      if (g.level.zenithGates && this.gateCd <= 0) {
        for (const zg of g.level.zenithGates) {
          if (Math.hypot(g.player.x - zg.x, (g.player.y - 22) - zg.y) < 42) {
            this.gateCd = 0.45;
            this.usedGate = true;
            g.player.vx = zg.vx || 460;
            g.player.vy = zg.vy || -710;
            g.player.onGround = false;
            g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
            g.player.invuln = Math.max(g.player.invuln, 0.48);
            g.player.hp = Math.min(g.player.maxHp, g.player.hp + 2);
            g.player.mana = Math.min(g.player.maxMana, g.player.mana + 40);
            g.audio.playZenithGate();

            let msg = 'Zenith Gate! +2 Hearts & +40 Mana';
            if (!this.triggeredGates.has(zg.id)) {
              this.triggeredGates.add(zg.id);
              g.gold += 35;
              msg = 'Zenith Gate! +2 Hearts & +35G';
            }
            g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
            g.addFloatingText(zg.x, zg.y - 46, msg, '#7cf7ff');
            for (let i = 0; i < 14; i++) {
              const a = (i / 14) * Math.PI * 2;
              g.spawnParticle({ x: zg.x, y: zg.y, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, r: 2.8, color: i % 2 === 0 ? '#7cf7ff' : '#ffe57f', life: 0.48 });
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
    if (g.level.chapter !== 15 || g.level.id !== 'level53') return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch15Ids = ['starlight', 'nebulon', 'celestial', 'astralApex'];
    const hasEgg = g.eggs.some(e => ch15Ids.includes(e.type));
    const hasDragon = g.dragons.some(d => ch15Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh15 = !!(active && ch15Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.astralEssence || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.usedGate) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasEgg || hasDragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasDragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh15) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    if (this.tutStep === 3 && hasEgg && !hasDragon) {
      const egg = g.eggs.find(e => ch15Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect Astral Essence ahead', goal: 'Final Chapter Ingredient for Zenith brews', sel: '#touch-right' },
      { action: 'Jump through the glowing Zenith Gate', goal: 'Launches skyward, +2 Hearts, +40 Mana & +35G!', sel: '#touch-jump' },
      { action: 'Grab the Starlight Dragon Egg on the ledge', goal: 'Luminary pierces foes & earns +40G on Strike!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch Luminary', goal: 'Starter Starlight Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Luminary in "My Dragons"', goal: 'Unlocks Starlight Cascade (12 lances + 40G!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Starlight Cascade!' : 'Press [X] to unleash Starlight Cascade!', goal: 'Piercing star-lances + bonus Gold!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH15 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 15 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.zenithGates) return;
    for (const zg of g.level.zenithGates) {
      ctx.save();
      drawSubtleCoreGlow(ctx, zg.x, zg.y, 38, '#7cf7ff', t, zg.x * 0.03, 1.45);
      ctx.translate(zg.x, zg.y);
      ctx.rotate(t * 1.6);
      ctx.strokeStyle = '#ffe57f';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-t * 3.2);
      ctx.strokeStyle = '#7cf7ff';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level53' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Astral Essence'; }
    else if (this.tutStep === 1) { tx = 485; ty = 545; lbl = 'Zenith Gate'; }
    else if (this.tutStep === 2) { tx = 525; ty = 325; lbl = 'Starlight Egg'; }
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