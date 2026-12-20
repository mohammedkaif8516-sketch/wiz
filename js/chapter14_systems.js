'use strict';

// =========================================================================
// CHAPTER 14 SYSTEMS: PLASMA VENTS, CALDERA HEART RELIC (420G),
// OBSIDIAN STALKER / OBSIDIAN COLOSSUS / MAGMA TURRET,
// CALDERA DRAGON STRIKES & CHAPTER 14 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Register new 420G Caldera Heart offer on RELIC_OFFERS
if (typeof RELIC_OFFERS !== 'undefined') {
  RELIC_OFFERS.calderaHeart = {
    name: 'Caldera Heart',
    cost: 420,
    desc: 'Full Restore, 75s Spell Power, 60s Overdrive & 15s Cloak',
    color: '#ff5277'
  };
}

// 2. Extend AudioEngine for Chapter 14 Zones & Plasma Vent
(function extendAudioForChapter14() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch14Chords = {
      caldera: [130.81, 155.56, 196.00, 261.63],
      basalt:  [116.54, 146.83, 174.61, 233.08],
      throne:  [146.83, 174.61, 220.00, 293.66]
    };
    if (ch14Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch14Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playPlasmaVent = function () {
    this.playTone(170, 0.26, 'sawtooth', 0.12, 820, 0, 900);
    this.playTone(460, 0.20, 'triangle', 0.09, 1120, 0.04);
  };
})();

// 3. Extend Enemy with Chapter 14 AI (obsidianStalker, obsidianColossus, magmaTurret)
(function extendEnemiesForChapter14() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'obsidianStalker') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 320) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 260 ? 142 : 98;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    if (this.kind === 'obsidianColossus') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 310) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 250 ? 86 : 56;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    if (this.kind === 'magmaTurret') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      this.y = this.baseY + Math.sin(time * 3.4 + this.id) * 9;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'obsidianStalker' || this.kind === 'obsidianColossus' || this.kind === 'magmaTurret') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'obsidianStalker') {
        drawSubtleCoreGlow(ctx, 0, -2, 24, '#ff5277', time, this.id, 1.35);
        ctx.scale(this.dir, 1);
        ctx.fillStyle = '#1f0b14';
        ctx.strokeStyle = '#ff5277';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(21, 0); ctx.lineTo(-4, -15); ctx.lineTo(-19, 0); ctx.lineTo(-4, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d580ff';
        ctx.beginPath();
        ctx.arc(8, -2, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.kind === 'obsidianColossus') {
        drawSubtleCoreGlow(ctx, 0, -4, 32, '#ff9100', time, this.id, 1.4);
        ctx.fillStyle = '#240f14';
        ctx.strokeStyle = '#ff9100';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-23, -27, 46, 50, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff5277';
        ctx.fillRect(-13, -15, 26, 5.5);
      } else {
        drawSubtleCoreGlow(ctx, 0, 0, 28, '#d580ff', time, this.id, 1.45);
        ctx.fillStyle = '#1c0c26';
        ctx.strokeStyle = '#ff5277';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d580ff';
        ctx.beginPath();
        ctx.arc(0, 0, 7 + Math.sin(time * 8) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (this.hp < this.maxHp) {
        ctx.filter = 'none';
        ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
        ctx.fillRect(-18, -40, 36, 4.5);
        ctx.fillStyle = PALETTE.magenta;
        ctx.fillRect(-18, -40, 36 * (this.hp / this.maxHp), 4.5);
      }
      ctx.restore();
      return;
    }

    return origDraw.call(this, ctx, time);
  };
})();

// 4. Extend Chapter2Manager for Chapter 14 Caldera Dragon Strikes
(function extendStrikeForChapter14() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['obsidian', 'plasma', 'ruby', 'calderaSovereign'].includes(off.def.id)) {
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
    const dmg = def.strikeDmg + (data.awakened ? 14 : 0) + data.stage;
    const baseCd = data.awakened ? 3.2 : this.strikeMaxCd;
    this.strikeCooldown = (g.ch11 && g.ch11.overdriveTimer > 0) ? baseCd * 0.5 : baseCd;
    this.usedStrike = true;
    if (g.ch14) g.ch14.usedStrike = true;

    g.audio.init();
    g.camera.shake = 13;

    const target = this.findNearestTarget(sx, sy, 800);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'obsidian') {
      g.audio.playPlasmaVent();
      g.gold += 35;
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'OBSIDIAN SHATTER! +35G', def.color);
      for (let i = 0; i < 10; i++) {
        const offAng = (i - 4.5) * 0.12;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 650, vy: Math.sin(baseAng + offAng) * 650,
          dmg, color: def.color, type: 'obsidian', pierce: true, slow: true, radius: 12, life: 1.7
        });
      }
    } else if (def.id === 'plasma') {
      g.audio.playSupernova();
      g.player.shieldActive = true;
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 65);
      g.ui.updateManaOnly(g.player);
      g.addFloatingText(sx, sy - 28, 'PLASMA ARC! +65 Mana & Shield', def.color);
      for (let i = 0; i < 13; i++) {
        const offAng = (i - 6) * 0.11;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 650, vy: Math.sin(baseAng + offAng) * 650,
          dmg, color: def.color, type: 'plasma', homing: true, pierce: true, radius: 11, life: 1.7
        });
      }
    } else if (def.id === 'ruby') {
      g.audio.playSkyfall();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 5);
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, 5.0);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'RUBY NOVA! +5 Hearts & 5s Stun', def.color);
      for (let i = 0; i < 11; i++) {
        const offAng = (i - 5) * 0.11;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 660, vy: Math.sin(baseAng + offAng) * 660,
          dmg, color: def.color, type: 'ruby', pierce: true, stun: true, radius: 13, life: 1.75
        });
      }
    } else {
      // Caldera Sovereign — Cataclysmic Eruption
      g.audio.playFirstDawn();
      g.player.hp = g.player.maxHp;
      g.player.mana = g.player.maxMana;
      g.player.shieldActive = true;
      for (const e of g.enemies) if (!e.dead) e.freezeTimer = Math.max(e.freezeTimer || 0, 7.5);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 34, 'CATACLYSMIC ERUPTION! Full Restore', '#ff6e40');
      for (let i = 0; i < 22; i++) {
        const a = baseAng + (i - 10.5) * 0.085;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 700, vy: Math.sin(a) * 700,
          dmg, color: i % 2 === 0 ? '#ff5277' : '#d580ff',
          type: 'calderaSovereign', pierce: true, stun: true, slow: true, manaSteal: 28, radius: 15, life: 1.95
        });
      }
    }
  };
})();

// 5. Chapter 14 Manager (Plasma Vents, Magma Turrets & Ch.14 Interactive Tutorial)
class Chapter14Manager {
  constructor(game) {
    this.game = game;
    this.ventCd = 0;
    this.turretCd = 0;
    this.triggeredVents = new Set();

    // Chapter 14 Interactive Tutorial (6 live steps inside Level 48)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.usedVent = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.usedVent = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;
    if (this.ventCd > 0) this.ventCd = Math.max(0, this.ventCd - dt);

    if (g.mode === 'playing') {
      // 1. Magma Turret 3-Way Violet Plasma Bolts
      this.turretCd -= dt;
      if (this.turretCd <= 0) {
        this.turretCd = 1.8;
        for (const e of g.enemies) {
          if (!e.dead && e.kind === 'magmaTurret' && !(e.stunTimer > 0) && !(e.freezeTimer > 0)) {
            const dist = Math.hypot(g.player.x - e.x, (g.player.y - 24) - e.y);
            if (dist < 480) {
              const ang = Math.atan2((g.player.y - 24) - e.y, g.player.x - e.x);
              for (const off of [-0.18, 0, 0.18]) {
                g.enemyProjectiles.push({
                  x: e.x, y: e.y, vx: Math.cos(ang + off) * 295, vy: Math.sin(ang + off) * 295,
                  color: '#d580ff', life: 2.2
                });
              }
            }
          }
        }
      }

      // 2. Plasma Vents (Sky-launch + 4s Cloak + 30G first trigger)
      if (g.level.plasmaVents && this.ventCd <= 0) {
        for (const pv of g.level.plasmaVents) {
          if (Math.hypot(g.player.x - pv.x, (g.player.y - 22) - pv.y) < 42) {
            this.ventCd = 0.45;
            this.usedVent = true;
            g.player.vx = pv.vx || 460;
            g.player.vy = pv.vy || -700;
            g.player.onGround = false;
            g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
            g.player.invuln = Math.max(g.player.invuln, 4.0);
            g.audio.playPlasmaVent();

            let msg = 'Plasma Vent! (4s Cloak)';
            if (!this.triggeredVents.has(pv.id)) {
              this.triggeredVents.add(pv.id);
              g.gold += 30;
              msg = 'Plasma Vent! +30G & 4s Cloak';
            }
            g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
            g.addFloatingText(pv.x, pv.y - 44, msg, '#ff5277');
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * Math.PI * 2;
              g.spawnParticle({ x: pv.x, y: pv.y, vx: Math.cos(a) * 125, vy: Math.sin(a) * 125, r: 2.6, color: i % 2 === 0 ? '#ff5277' : '#d580ff', life: 0.45 });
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
    if (g.level.chapter !== 14 || g.level.id !== 'level48') return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch14Ids = ['obsidian', 'plasma', 'ruby', 'calderaSovereign'];
    const hasEgg = g.eggs.some(e => ch14Ids.includes(e.type));
    const hasDragon = g.dragons.some(d => ch14Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh14 = !!(active && ch14Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.obsidianGlass || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.usedVent) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasEgg || hasDragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasDragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh14) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    if (this.tutStep === 3 && hasEgg && !hasDragon) {
      const egg = g.eggs.find(e => ch14Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect Obsidian Glass ahead', goal: 'Ch.14 Ingredient for Caldera brews', sel: '#touch-right' },
      { action: 'Jump into the crimson Plasma Vent', goal: 'Launches skyward, grants 4s Cloak & +30G!', sel: '#touch-jump' },
      { action: 'Grab the Obsidian Dragon Egg on the ledge', goal: 'Cinderclaw pierces foes & earns +35G on Strike!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch Cinderclaw', goal: 'Starter Obsidian Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Cinderclaw in "My Dragons"', goal: 'Unlocks Obsidian Shatter (10 shards + 35G!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Obsidian Shatter!' : 'Press [X] to unleash Obsidian Shatter!', goal: 'Piercing volcanic shards + bonus Gold!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH14 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 14 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.plasmaVents) return;
    for (const pv of g.level.plasmaVents) {
      ctx.save();
      drawSubtleCoreGlow(ctx, pv.x, pv.y - 8, 34, '#ff5277', t, pv.x * 0.03, 1.4);
      ctx.fillStyle = '#240b16';
      ctx.strokeStyle = '#ff5277';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(pv.x - 18, pv.y + 18);
      ctx.lineTo(pv.x - 10, pv.y - 14);
      ctx.lineTo(pv.x + 10, pv.y - 14);
      ctx.lineTo(pv.x + 18, pv.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rising plasma plume
      const h = 22 + Math.sin(t * 9 + pv.x) * 8;
      ctx.fillStyle = 'rgba(213, 128, 255, 0.65)';
      ctx.beginPath();
      ctx.ellipse(pv.x, pv.y - 16 - h * 0.4, 9, h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level48' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Obsidian Glass'; }
    else if (this.tutStep === 1) { tx = 485; ty = 565; lbl = 'Plasma Vent'; }
    else if (this.tutStep === 2) { tx = 525; ty = 325; lbl = 'Obsidian Egg'; }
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