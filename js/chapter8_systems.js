'use strict';

// =========================================================================
// CHAPTER 8 SYSTEMS: DUNE SPIRALS, SANDSTALKER & SCARAB SENTINEL,
// DESERT DRAGON STRIKES (SANDSTORM / GILDED SWARM / OASIS / SOLAR JUDGMENT),
// & CHAPTER 8 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Extend AudioEngine for Chapter 8 Zones & Desert Strikes
(function extendAudioForChapter8() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch8Chords = {
      dunes:   [146.83, 185.00, 220.00, 277.18],
      temple:  [164.81, 207.65, 246.94, 311.13],
      pharaoh: [174.61, 220.00, 261.63, 349.23]
    };
    if (ch8Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch8Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playDuneSpiral = function () {
    this.playTone(220, 0.28, 'triangle', 0.12, 740, 0);
    this.playTone(330, 0.22, 'sine', 0.09, 880, 0.04);
  };

  AudioEngine.prototype.playSolarJudgment = function () {
    [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) => {
      this.playTone(f, 0.42, 'triangle', 0.11, f * 1.04, i * 0.045);
    });
  };
})();

// 2. Extend Enemy with Chapter 8 AI (sandStalker, scarabSentinel)
(function extendEnemiesForChapter8() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'sandStalker') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 280) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 280 ? 116 : 80;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    if (this.kind === 'scarabSentinel') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 270) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 270 ? 64 : 46;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'sandStalker' || this.kind === 'scarabSentinel') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'sandStalker') {
        drawSubtleCoreGlow(ctx, 0, -2, 22, '#ffca28', time, this.id, 1.3);
        ctx.scale(this.dir, 1);
        ctx.fillStyle = '#332011';
        ctx.strokeStyle = '#ffca28';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(18, 0); ctx.lineTo(-4, -14); ctx.lineTo(-18, 0); ctx.lineTo(-4, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#26c6da';
        ctx.beginPath();
        ctx.arc(6, -2, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawSubtleCoreGlow(ctx, 0, -2, 26, '#ff8f00', time, this.id, 1.35);
        ctx.fillStyle = '#2e1d0b';
        ctx.strokeStyle = '#ffd740';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Glowing turquoise scarab gem
        ctx.fillStyle = '#26c6da';
        ctx.beginPath();
        ctx.arc(0, -2, 6, 0, Math.PI * 2);
        ctx.fill();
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

// 3. Extend Chapter2Manager for Chapter 8 Desert Dragon Strikes
(function extendStrikeForChapter8() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['dune', 'scarab', 'oasis', 'pharaoh'].includes(off.def.id)) {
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
    const dmg = def.strikeDmg + (data.awakened ? 6 : 0) + data.stage;
    this.strikeCooldown = data.awakened ? 3.8 : this.strikeMaxCd;
    this.usedStrike = true;
    if (g.ch8) g.ch8.usedStrike = true;

    g.audio.init();
    g.camera.shake = 11;

    const target = this.findNearestTarget(sx, sy, 680);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'dune') {
      g.audio.playDuneSpiral();
      const stunDur = data.awakened ? 3.8 : 2.5;
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, stunDur);
      g.addFloatingText(sx, sy - 28, 'SANDSTORM VORTEX! (Stun)', def.color);
      for (let i = -2; i <= 2; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.15) * 570, vy: Math.sin(baseAng + i * 0.15) * 570,
          dmg, color: def.color, type: 'dune', pierce: true, slow: true, radius: 11, life: 1.55
        });
      }
    } else if (def.id === 'scarab') {
      g.audio.playPickup(true);
      g.gold += 15;
      g.player.shieldActive = true;
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'GILDED SWARM! +15G & Shield', def.color);
      for (let i = 0; i < 8; i++) {
        const offAng = (i - 3.5) * 0.14;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 590, vy: Math.sin(baseAng + offAng) * 590,
          dmg, color: def.color, type: 'scarab', homing: true, pierce: true, radius: 9.5, life: 1.55
        });
      }
    } else if (def.id === 'oasis') {
      g.audio.playJellyBounce();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 3);
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 35);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'OASIS SURGE! +3 Hearts & 35 Mana', def.color);
      for (let i = 0; i < 6; i++) {
        const offAng = (i - 2.5) * 0.14;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 580, vy: Math.sin(baseAng + offAng) * 580,
          dmg, color: def.color, type: 'oasis', pierce: true, radius: 11, life: 1.55
        });
      }
    } else {
      // Pharaoh Solar Judgment
      g.audio.playSolarJudgment();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 4);
      g.player.mana = g.player.maxMana;
      g.player.shieldActive = true;
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, 4.5);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 32, 'SOLAR JUDGMENT! +4 Hearts & 4.5s Stun', '#ffd740');
      for (let i = 0; i < 11; i++) {
        const a = baseAng + (i - 5) * 0.13;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 630, vy: Math.sin(a) * 630,
          dmg, color: i % 2 === 0 ? '#ffd740' : '#26c6da', type: 'pharaoh',
          pierce: true, stun: true, poison: true, manaSteal: 14, radius: 12.5, life: 1.7
        });
      }
    }
  };
})();

// 4. Chapter 8 Manager (Dune Spirals & Ch.8 Interactive Tutorial)
class Chapter8Manager {
  constructor(game) {
    this.game = game;
    this.spiralCd = 0;

    // Chapter 8 Interactive Tutorial (6 live steps inside Level 24)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.usedSpiral = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.usedSpiral = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;
    if (this.spiralCd > 0) this.spiralCd = Math.max(0, this.spiralCd - dt);

    if (g.mode === 'playing' && g.level.duneSpirals && this.spiralCd <= 0) {
      for (const sp of g.level.duneSpirals) {
        if (Math.abs(g.player.x - sp.x) < 34 && Math.abs(g.player.y - sp.y) < 42) {
          this.spiralCd = 0.35;
          this.usedSpiral = true;
          g.player.vy = sp.boost || -740;
          g.player.onGround = false;
          g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
          g.player.buffs.speed = Math.max(g.player.buffs.speed, 4);
          g.ui.updateBuffs(g.player.buffs, g.getActiveDragon());
          g.audio.playDuneSpiral();
          g.addFloatingText(sp.x, sp.y - 44, 'Dune Spiral! +Speed', '#ffca28');
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            g.spawnParticle({ x: sp.x, y: sp.y - 12, vx: Math.cos(a) * 95, vy: Math.sin(a) * 60 - 45, r: 2.5, color: '#ffca28', life: 0.45 });
          }
        }
      }
    }

    this.updateTutorial();
  }

  updateTutorial() {
    const g = this.game;
    if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
    if (g.level.chapter !== 8) return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch8Ids = ['dune', 'scarab', 'oasis', 'pharaoh'];
    const hasCh8Egg = g.eggs.some(e => ch8Ids.includes(e.type));
    const hasCh8Dragon = g.dragons.some(d => ch8Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh8 = !!(active && ch8Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.sunstoneShard || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.usedSpiral) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasCh8Egg || hasCh8Dragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasCh8Dragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh8) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    // Zero soft-lock: give 1 Dune Brew when player has a Ch.8 egg & no matching brew yet
    if (this.tutStep === 3 && hasCh8Egg && !hasCh8Dragon) {
      const egg = g.eggs.find(e => ch8Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect a Sunstone Shard ahead', goal: 'Ch.8 Ingredient for Desert brews', sel: '#touch-right' },
      { action: 'Step into the golden Dune Spiral', goal: 'Launches you skyward & grants a 4s Speed Boost', sel: '#touch-jump' },
      { action: 'Grab the Dune Dragon Egg on the sandstone ledge', goal: 'Sirocco stuns Sandstalkers with Sandstorm Vortex!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch Sirocco', goal: 'Starter Dune Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Sirocco in "My Dragons"', goal: 'Unlocks Sandstorm Vortex (5 bolts + Stun!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Sandstorm Vortex!' : 'Press [X] to unleash Sandstorm Vortex!', goal: 'Piercing sand bolts + stuns all foes 2.5s!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH8 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 8 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  // Draw Golden Dune Spirals
  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.duneSpirals) return;
    for (const sp of g.level.duneSpirals) {
      ctx.save();
      drawSubtleCoreGlow(ctx, sp.x, sp.y - 24, 30, '#ffca28', t, sp.x * 0.03, 1.3);
      for (let i = 0; i < 4; i++) {
        const ry = sp.y - 8 - i * 14;
        const rw = 14 + i * 5 + Math.sin(t * 7 + i) * 3;
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? '#ffca28' : '#26c6da', 0.72 - i * 0.12);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sp.x, ry, rw, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level24' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Sunstone Shard'; }
    else if (this.tutStep === 1) { tx = 485; ty = 565; lbl = 'Dune Spiral'; }
    else if (this.tutStep === 2) { tx = 525; ty = 338; lbl = 'Dune Egg'; }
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