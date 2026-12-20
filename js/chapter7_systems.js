'use strict';

// =========================================================================
// CHAPTER 7 SYSTEMS: AURORA STREAMS, FROST WRAITH & GLACIER TITAN,
// GLACIAL DRAGON STRIKES (CASCADE / NORTHERN LIGHTS / AVALANCHE / ABS ZERO),
// & CHAPTER 7 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Extend AudioEngine for Chapter 7 Zones & Glacial Strikes
(function extendAudioForChapter7() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch7Chords = {
      boreal: [174.61, 220.00, 261.63, 329.63],
      fjord:  [146.83, 196.00, 220.00, 293.66],
      aurora: [196.00, 246.94, 293.66, 392.00]
    };
    if (ch7Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch7Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playAuroraGlide = function () {
    this.playTone(440, 0.25, 'sine', 0.11, 880, 0);
    this.playTone(660, 0.22, 'triangle', 0.08, 1100, 0.04);
  };

  AudioEngine.prototype.playAbsoluteZero = function () {
    this.playTone(880, 0.45, 'sine', 0.13, 220, 0);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 0.36, 'triangle', 0.10, f * 0.96, 0.05 + i * 0.05);
    });
  };
})();

// 2. Extend Enemy with Chapter 7 AI (frostWraith, glacierTitan)
(function extendEnemiesForChapter7() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'frostWraith') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.hypot(player.x - this.x, (player.y - 24) - this.y);
      if (dist < 300) {
        const ang = Math.atan2((player.y - 34) - this.y, player.x - this.x);
        this.x = EASING.clamp(this.x + Math.cos(ang) * 102 * dt, this.minX, this.maxX);
        this.y = EASING.clamp(this.y + Math.sin(ang) * 86 * dt, this.baseY - 90, this.baseY + 90);
        this.dir = player.x > this.x ? 1 : -1;
      } else {
        this.x += this.dir * 86 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 3.8 + this.id) * 26;
      }
      return;
    }

    if (this.kind === 'glacierTitan') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 280) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 280 ? 60 : 44;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'frostWraith' || this.kind === 'glacierTitan') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'frostWraith') {
        drawSubtleCoreGlow(ctx, 0, 0, 24, '#64ffda', time, this.id, 1.35);
        ctx.fillStyle = '#0e2938';
        ctx.strokeStyle = '#64ffda';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -22); ctx.quadraticCurveTo(16, -6, 12, 16);
        ctx.lineTo(4, 10); ctx.lineTo(0, 18); ctx.lineTo(-4, 10); ctx.lineTo(-12, 16);
        ctx.quadraticCurveTo(-16, -6, 0, -22);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e0f7fa';
        ctx.beginPath();
        ctx.arc(-4.5, -4, 2.4, 0, Math.PI * 2);
        ctx.arc(4.5, -4, 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawSubtleCoreGlow(ctx, 0, -4, 28, '#80d8ff', time, this.id, 1.3);
        ctx.fillStyle = '#162a45';
        ctx.strokeStyle = '#80d8ff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-20, -24, 40, 44, 9);
        ctx.fill();
        ctx.stroke();
        // Ice crystal shoulders
        ctx.fillStyle = '#b8f3ff';
        ctx.beginPath();
        ctx.moveTo(-20, -14); ctx.lineTo(-27, -26); ctx.lineTo(-10, -24); ctx.closePath();
        ctx.moveTo(20, -14);  ctx.lineTo(27, -26);  ctx.lineTo(10, -24);  ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#64ffda';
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

// 3. Extend Chapter2Manager for Chapter 7 Glacial Dragon Strikes
(function extendStrikeForChapter7() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['boreal', 'aurora', 'rime', 'abszero'].includes(off.def.id)) {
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
    if (g.ch7) g.ch7.usedStrike = true;

    g.audio.init();
    g.camera.shake = 11;

    const target = this.findNearestTarget(sx, sy, 660);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'boreal') {
      g.audio.playAuroraGlide();
      const freezeDur = data.awakened ? 3.8 : 2.5;
      for (const e of g.enemies) if (!e.dead) e.freezeTimer = Math.max(e.freezeTimer || 0, freezeDur);
      g.addFloatingText(sx, sy - 28, 'GLACIAL CASCADE! (Freeze)', def.color);
      for (let i = -2; i <= 2; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.15) * 560, vy: Math.sin(baseAng + i * 0.15) * 560,
          dmg, color: def.color, type: 'boreal', pierce: true, slow: true, radius: 10.5, life: 1.55
        });
      }
    } else if (def.id === 'aurora') {
      g.audio.playAuroraGlide();
      g.player.shieldActive = true;
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 30);
      g.ui.updateManaOnly(g.player);
      g.addFloatingText(sx, sy - 28, 'NORTHERN LIGHTS! +Shield & 30 Mana', def.color);
      for (let i = 0; i < 7; i++) {
        const offAng = (i - 3) * 0.15;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 580, vy: Math.sin(baseAng + offAng) * 580,
          dmg, color: i % 2 === 0 ? '#7dffb3' : '#b388ff', type: 'aurora', homing: true, pierce: true, radius: 9.5, life: 1.55
        });
      }
    } else if (def.id === 'rime') {
      g.audio.playAnvilCrash();
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, 3.0);
      g.addFloatingText(sx, sy - 28, 'AVALANCHE! (3s Stun)', def.color);
      for (let i = 0; i < 4; i++) {
        const offAng = (i - 1.5) * 0.18;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 520, vy: Math.sin(baseAng + offAng) * 520,
          dmg, color: def.color, type: 'rime', pierce: true, stun: true, radius: 12.5, life: 1.55
        });
      }
    } else {
      // Absolute Zero
      g.audio.playAbsoluteZero();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 4);
      g.player.shieldActive = true;
      for (const e of g.enemies) if (!e.dead) e.freezeTimer = Math.max(e.freezeTimer || 0, 5.0);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 32, 'ABSOLUTE ZERO! +4 Hearts & 5s Freeze', '#e0f7fa');
      for (let i = 0; i < 10; i++) {
        const a = baseAng + (i - 4.5) * 0.14;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620,
          dmg, color: i % 2 === 0 ? '#b8f3ff' : '#64ffda', type: 'abszero',
          pierce: true, slow: true, stun: true, manaSteal: 14, radius: 12.5, life: 1.7
        });
      }
    }
  };
})();

// 4. Chapter 7 Manager (Aurora Streams & Ch.7 Interactive Tutorial)
class Chapter7Manager {
  constructor(game) {
    this.game = game;
    this.streamSfxCd = 0;

    // Chapter 7 Interactive Tutorial (6 live steps inside Level 21)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.rodeStream = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.rodeStream = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;
    if (this.streamSfxCd > 0) this.streamSfxCd = Math.max(0, this.streamSfxCd - dt);

    if (g.mode === 'playing' && g.level.auroraStreams) {
      for (const st of g.level.auroraStreams) {
        if (g.player.x > st.x && g.player.x < st.x + st.w && g.player.y > st.y && g.player.y < st.y + st.h) {
          this.rodeStream = true;
          g.player.vx = EASING.lerp(g.player.vx, st.vx, 0.28);
          g.player.vy = EASING.lerp(g.player.vy, st.vy, 0.28);
          g.player.onGround = false;
          g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
          if (!g.player.shieldActive) g.player.shieldActive = true;
          if (this.streamSfxCd <= 0) {
            this.streamSfxCd = 0.7;
            g.audio.playAuroraGlide();
            g.addFloatingText(g.player.x, g.player.y - 44, 'Aurora Stream! +Shield', '#64ffda');
          }
        }
      }
    }

    this.updateTutorial();
  }

  updateTutorial() {
    const g = this.game;
    if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
    if (g.level.chapter !== 7) return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch7Ids = ['boreal', 'aurora', 'rime', 'abszero'];
    const hasCh7Egg = g.eggs.some(e => ch7Ids.includes(e.type));
    const hasCh7Dragon = g.dragons.some(d => ch7Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh7 = !!(active && ch7Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.borealShard || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.rodeStream) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasCh7Egg || hasCh7Dragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasCh7Dragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh7) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    // Zero soft-lock: give 1 Boreal Brew when player has a Ch.7 egg & no matching brew yet
    if (this.tutStep === 3 && hasCh7Egg && !hasCh7Dragon) {
      const egg = g.eggs.find(e => ch7Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect a Boreal Shard ahead', goal: 'Ch.7 Ingredient for Glacial brews', sel: '#touch-right' },
      { action: 'Jump into the glowing Aurora Stream', goal: 'Carries you across the chasm & grants Frost Shield', sel: '#touch-jump' },
      { action: 'Grab the Boreal Dragon Egg on the glacier', goal: 'Glacius freezes Frost Wraiths solid!', sel: '#touch-right' },
      { action: 'Open Hatchery [H] & hatch Glacius', goal: 'Starter Boreal Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Glacius in "My Dragons"', goal: 'Unlocks Glacial Cascade (5 lances + Freeze!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Glacial Cascade!' : 'Press [X] to unleash Glacial Cascade!', goal: 'Piercing ice lances + freezes all foes 2.5s!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH7 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 7 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  // Draw Aurora Streams
  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.auroraStreams) return;
    for (const st of g.level.auroraStreams) {
      ctx.save();
      const grad = ctx.createLinearGradient(st.x, st.y, st.x + st.w, st.y + st.h);
      grad.addColorStop(0, 'rgba(100, 255, 218, 0.08)');
      grad.addColorStop(0.5, 'rgba(125, 255, 179, 0.20)');
      grad.addColorStop(1, 'rgba(179, 136, 255, 0.12)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(st.x, st.y, st.w, st.h, 16);
      ctx.fill();

      // Flowing aurora ribbons
      ctx.strokeStyle = 'rgba(100, 255, 218, 0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const yOff = st.y + (i + 0.5) * (st.h / 3);
        ctx.beginPath();
        for (let dx = 0; dx <= st.w; dx += 20) {
          const wy = yOff + Math.sin(t * 4.5 + dx * 0.04 + i) * 7;
          if (dx === 0) ctx.moveTo(st.x + dx, wy);
          else ctx.lineTo(st.x + dx, wy);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level21' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Boreal Shard'; }
    else if (this.tutStep === 1) { tx = 610; ty = 500; lbl = 'Aurora Stream'; }
    else if (this.tutStep === 2) { tx = 900; ty = 438; lbl = 'Boreal Egg'; }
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