'use strict';

// =========================================================================
// CHAPTER 9 SYSTEMS: LIGHTNING CONDUITS, VOLT SPRITE & TEMPEST GUARD,
// STORM DRAGON STRIKES (THUNDERCLAP / HURRICANE / TIDAL TEMPEST / SKYFALL),
// & CHAPTER 9 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Extend AudioEngine for Chapter 9 Zones & Storm Strikes
(function extendAudioForChapter9() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch9Chords = {
      shoals:    [164.81, 196.00, 246.94, 329.63],
      maelstrom: [146.83, 174.61, 220.00, 293.66],
      hurricane: [196.00, 246.94, 293.66, 392.00]
    };
    if (ch9Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch9Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playConduitZap = function () {
    this.playTone(360, 0.2, 'sawtooth', 0.11, 980, 0, 850);
    this.playTone(720, 0.18, 'triangle', 0.09, 1240, 0.03);
  };

  AudioEngine.prototype.playSkyfall = function () {
    this.playTone(120, 0.45, 'sawtooth', 0.14, 52, 0, 620);
    [440, 554.37, 659.25, 880, 1108.73, 1318.5].forEach((f, i) => {
      this.playTone(f, 0.4, 'triangle', 0.11, f * 1.04, 0.03 + i * 0.04);
    });
  };
})();

// 2. Extend Enemy with Chapter 9 AI (voltSprite, tempestGuard)
(function extendEnemiesForChapter9() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'voltSprite') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.hypot(player.x - this.x, (player.y - 24) - this.y);
      if (dist < 300) {
        const ang = Math.atan2((player.y - 30) - this.y, player.x - this.x);
        this.x = EASING.clamp(this.x + Math.cos(ang) * 114 * dt, this.minX, this.maxX);
        this.y = EASING.clamp(this.y + Math.sin(ang) * 94 * dt, this.baseY - 90, this.baseY + 90);
        this.dir = player.x > this.x ? 1 : -1;
      } else {
        this.x += this.dir * 96 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 5.2 + this.id) * 26;
      }
      return;
    }

    if (this.kind === 'tempestGuard') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 280) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 280 ? 66 : 48;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'voltSprite' || this.kind === 'tempestGuard') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'voltSprite') {
        drawSubtleCoreGlow(ctx, 0, 0, 24, '#40c4ff', time, this.id, 1.4);
        ctx.fillStyle = '#0f2847';
        ctx.strokeStyle = '#ffd740';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -18); ctx.lineTo(13, -4); ctx.lineTo(5, 0); ctx.lineTo(14, 16);
        ctx.lineTo(-12, 4); ctx.lineTo(-4, 0); ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -2, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawSubtleCoreGlow(ctx, 0, -4, 28, '#b388ff', time, this.id, 1.35);
        ctx.fillStyle = '#1b1d3b';
        ctx.strokeStyle = '#40c4ff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-19, -24, 38, 44, 8);
        ctx.fill();
        ctx.stroke();
        // Storm visor + crest
        ctx.fillStyle = '#ffd740';
        ctx.fillRect(-10, -14, 20, 4.5);
        ctx.beginPath();
        ctx.moveTo(-6, -24); ctx.lineTo(0, -34); ctx.lineTo(6, -24); ctx.closePath();
        ctx.fill();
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

// 3. Extend Chapter2Manager for Chapter 9 Storm Dragon Strikes
(function extendStrikeForChapter9() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['volt', 'cyclone', 'typhoon', 'sovereign'].includes(off.def.id)) {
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
    const dmg = def.strikeDmg + (data.awakened ? 7 : 0) + data.stage;
    this.strikeCooldown = data.awakened ? 3.6 : this.strikeMaxCd;
    this.usedStrike = true;
    if (g.ch9) g.ch9.usedStrike = true;

    g.audio.init();
    g.camera.shake = 12;

    const target = this.findNearestTarget(sx, sy, 700);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'volt') {
      g.audio.playConduitZap();
      const stunDur = data.awakened ? 4.2 : 3.0;
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, stunDur);
      g.addFloatingText(sx, sy - 28, 'THUNDERCLAP! (3s Stun)', def.color);
      for (let i = -2; i <= 2; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.14) * 610, vy: Math.sin(baseAng + i * 0.14) * 610,
          dmg, color: def.color, type: 'volt', pierce: true, stun: true, radius: 11, life: 1.55
        });
      }
    } else if (def.id === 'cyclone') {
      g.audio.playWarp();
      g.player.buffs.speed = Math.max(g.player.buffs.speed, 12);
      g.player.buffs.featherfall = Math.max(g.player.buffs.featherfall, 12);
      g.ui.updateBuffs(g.player.buffs, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'HURRICANE SPIRAL! (Speed + Glide)', def.color);
      for (let i = 0; i < 8; i++) {
        const offAng = (i - 3.5) * 0.14;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 600, vy: Math.sin(baseAng + offAng) * 600,
          dmg, color: def.color, type: 'cyclone', homing: true, pierce: true, radius: 9.5, life: 1.55
        });
      }
    } else if (def.id === 'typhoon') {
      g.audio.playJellyBounce();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 3);
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 40);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'TIDAL TEMPEST! +3 Hearts & 40 Mana', def.color);
      for (let i = 0; i < 6; i++) {
        const offAng = (i - 2.5) * 0.14;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 590, vy: Math.sin(baseAng + offAng) * 590,
          dmg, color: def.color, type: 'typhoon', pierce: true, slow: true, radius: 11.5, life: 1.55
        });
      }
    } else {
      // Tempest Sovereign Skyfall Cataclysm
      g.audio.playSkyfall();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 5);
      g.player.mana = g.player.maxMana;
      g.player.shieldActive = true;
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, 5.0);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 32, 'SKYFALL CATACLYSM! +5 Hearts & 5s Stun', '#ffd740');
      for (let i = 0; i < 12; i++) {
        const a = baseAng + (i - 5.5) * 0.12;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 650, vy: Math.sin(a) * 650,
          dmg, color: i % 2 === 0 ? '#ffd740' : '#40c4ff', type: 'sovereign',
          pierce: true, stun: true, slow: true, manaSteal: 16, radius: 13, life: 1.75
        });
      }
    }
  };
})();

// 4. Chapter 9 Manager (Lightning Conduits & Ch.9 Interactive Tutorial)
class Chapter9Manager {
  constructor(game) {
    this.game = game;
    this.conduitCd = 0;

    // Chapter 9 Interactive Tutorial (6 live steps inside Level 27)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.usedConduit = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.usedConduit = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;
    if (this.conduitCd > 0) this.conduitCd = Math.max(0, this.conduitCd - dt);

    if (g.mode === 'playing' && g.level.conduits && this.conduitCd <= 0) {
      for (const cd of g.level.conduits) {
        if (Math.hypot(g.player.x - cd.x, (g.player.y - 22) - cd.y) < 38) {
          this.conduitCd = 0.42;
          this.usedConduit = true;
          g.player.vx = cd.vx || 460;
          g.player.vy = cd.vy || -600;
          g.player.onGround = false;
          g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
          g.player.invuln = Math.max(g.player.invuln, 0.38);
          g.player.mana = Math.min(g.player.maxMana, g.player.mana + 25);
          g.ui.updateManaOnly(g.player);
          g.audio.playConduitZap();
          g.addFloatingText(cd.x, cd.y - 42, 'Conduit Surge! +25 Mana', '#40c4ff');
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            g.spawnParticle({ x: cd.x, y: cd.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, r: 2.5, color: i % 2 === 0 ? '#40c4ff' : '#ffd740', life: 0.42 });
          }
        }
      }
    }

    this.updateTutorial();
  }

  updateTutorial() {
    const g = this.game;
    if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
    if (g.level.chapter !== 9) return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch9Ids = ['volt', 'cyclone', 'typhoon', 'sovereign'];
    const hasCh9Egg = g.eggs.some(e => ch9Ids.includes(e.type));
    const hasCh9Dragon = g.dragons.some(d => ch9Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh9 = !!(active && ch9Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.stormglass || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.usedConduit) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasCh9Egg || hasCh9Dragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasCh9Dragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh9) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    // Zero soft-lock: give 1 Volt Brew when player has a Ch.9 egg & no matching brew yet
    if (this.tutStep === 3 && hasCh9Egg && !hasCh9Dragon) {
      const egg = g.eggs.find(e => ch9Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect Stormglass ahead', goal: 'Ch.9 Ingredient for Tempest brews', sel: '#touch-right' },
      { action: 'Jump into the crackling Lightning Conduit', goal: 'Launches you skyward & restores +25 Mana', sel: '#touch-jump' },
      { action: 'Grab the Volt Dragon Egg on the shoal ledge', goal: 'Voltaic stuns Volt Sprites with Thunderclap!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch Voltaic', goal: 'Starter Volt Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Voltaic in "My Dragons"', goal: 'Unlocks Thunderclap (5 bolts + 3s Stun!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Thunderclap!' : 'Press [X] to unleash Thunderclap!', goal: 'Piercing lightning + stuns all foes 3s!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH9 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 9 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  // Draw Lightning Conduits
  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.conduits) return;
    for (const cd of g.level.conduits) {
      ctx.save();
      drawSubtleCoreGlow(ctx, cd.x, cd.y, 34, '#40c4ff', t, cd.x * 0.03, 1.4);
      // Pylon core
      ctx.fillStyle = '#122240';
      ctx.strokeStyle = '#40c4ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cd.x, cd.y - 26); ctx.lineTo(cd.x + 12, cd.y); ctx.lineTo(cd.x, cd.y + 26); ctx.lineTo(cd.x - 12, cd.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crackling electric spark
      ctx.strokeStyle = '#ffd740';
      ctx.lineWidth = 1.8;
      const jit = Math.sin(t * 28 + cd.x) * 4;
      ctx.beginPath();
      ctx.moveTo(cd.x - 14, cd.y - 8);
      ctx.lineTo(cd.x + jit, cd.y - 16);
      ctx.lineTo(cd.x + 14, cd.y + 6);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level27' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Stormglass'; }
    else if (this.tutStep === 1) { tx = 485; ty = 550; lbl = 'Lightning Conduit'; }
    else if (this.tutStep === 2) { tx = 525; ty = 334; lbl = 'Volt Egg'; }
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