'use strict';

// =========================================================================
// CHAPTER 4 SYSTEMS: GRAVITY WELLS, FORGE GOLEM & STAR WEAVER, STUN STATUS,
// MYTHIC DRAGON STRIKES (ANVIL CRASH / NEBULA BLOOM / SKYBREAKER / SUPERNOVA),
// & CHAPTER 4 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Extend AudioEngine for Chapter 4 Zones & Mythic Strikes
(function extendAudioForChapter4() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch4Chords = {
      forge:  [146.83, 185.00, 220.00, 293.66],
      nebula: [196.00, 246.94, 329.63, 392.00],
      zenith: [220.00, 277.18, 329.63, 440.00]
    };
    if (ch4Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch4Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playAnvilCrash = function () {
    this.playTone(135, 0.34, 'sawtooth', 0.14, 52, 0, 650);
    this.playTone(270, 0.24, 'triangle', 0.10, 90, 0.03);
  };

  AudioEngine.prototype.playSupernova = function () {
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      this.playTone(f, 0.38, 'triangle', 0.11, f * 1.06, i * 0.055);
    });
  };
})();

// 2. Extend Enemy with Chapter 4 AI (forgeGolem, starWeaver) & Stun Status
(function extendEnemiesForChapter4() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;

    // Stun status (from Forge / Zenith dragons)
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'forgeGolem') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 260) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 260 ? 58 : 42;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    if (this.kind === 'starWeaver') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.hypot(player.x - this.x, (player.y - 24) - this.y);
      if (dist < 290) {
        const ang = Math.atan2((player.y - 36) - this.y, player.x - this.x);
        this.x = EASING.clamp(this.x + Math.cos(ang) * 96 * dt, this.minX, this.maxX);
        this.y = EASING.clamp(this.y + Math.sin(ang) * 82 * dt, this.baseY - 85, this.baseY + 85);
        this.dir = player.x > this.x ? 1 : -1;
      } else {
        this.x += this.dir * 78 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 3.0 + this.id) * 26;
      }
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'forgeGolem' || this.kind === 'starWeaver') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'forgeGolem') {
        drawSubtleCoreGlow(ctx, 0, -2, 26, '#ffae42', time, this.id, 1.3);
        ctx.fillStyle = '#2d1c1e';
        ctx.strokeStyle = '#ffae42';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-18, -22, 36, 40, 8);
        ctx.fill();
        ctx.stroke();
        // Glowing furnace core
        ctx.fillStyle = '#ff6b35';
        ctx.beginPath();
        ctx.arc(0, 2, 7 + Math.sin(time * 6) * 1.2, 0, Math.PI * 2);
        ctx.fill();
        // Visor eyes
        ctx.fillStyle = '#fff6cc';
        ctx.fillRect(-10, -14, 7, 4);
        ctx.fillRect(3, -14, 7, 4);
      } else {
        drawSubtleCoreGlow(ctx, 0, 0, 24, '#e07bff', time, this.id, 1.35);
        ctx.fillStyle = '#241242';
        ctx.strokeStyle = '#e07bff';
        ctx.lineWidth = 1.8;
        // 4-point starlight silhouette
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + time * 1.1;
          const r = i % 2 === 0 ? 20 : 9;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (this.stunTimer > 0) {
        ctx.strokeStyle = '#ffe570';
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

    origDraw.call(this, ctx, time);
    if (this.stunTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#ffe570';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(this.x, this.y - 26, 13, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  };
})();

// 3. Extend Chapter2Manager for Chapter 4 Mythic Dragon Strikes
(function extendStrikeForChapter4() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['forge', 'nebula', 'aether', 'zenith'].includes(off.def.id)) {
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
    this.strikeCooldown = data.awakened ? 4.2 : this.strikeMaxCd;
    this.usedStrike = true;
    if (g.ch4) g.ch4.usedStrike = true;

    g.audio.init();
    g.camera.shake = 10;

    const target = this.findNearestTarget(sx, sy, 620);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'forge') {
      g.audio.playAnvilCrash();
      g.addFloatingText(sx, sy - 28, 'ANVIL CRASH! (Stun)', def.color);
      for (let i = -1; i <= 1; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.2) * 510, vy: Math.sin(baseAng + i * 0.2) * 510,
          dmg, color: def.color, type: 'forge', stun: true, pierce: true, radius: 12, life: 1.4
        });
      }
    } else if (def.id === 'nebula') {
      g.audio.playSupernova();
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 35);
      g.ui.updateManaOnly(g.player);
      g.addFloatingText(sx, sy - 28, 'NEBULA BLOOM! +35 Mana', def.color);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 480, vy: Math.sin(a) * 480,
          dmg, color: def.color, type: 'nebula', homing: true, radius: 8.5, life: 1.5
        });
      }
    } else if (def.id === 'aether') {
      g.audio.playWarp();
      g.player.buffs.speed = Math.max(g.player.buffs.speed, 10);
      g.player.buffs.featherfall = Math.max(g.player.buffs.featherfall, 10);
      g.ui.updateBuffs(g.player.buffs, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'SKYBREAKER! (Speed + Glide)', def.color);
      for (let i = 0; i < 4; i++) {
        const offAng = (i - 1.5) * 0.14;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 600, vy: Math.sin(baseAng + offAng) * 600,
          dmg, color: def.color, type: 'aether', pierce: true, radius: 9.5, life: 1.4
        });
      }
    } else {
      // Zenith Supernova
      g.audio.playSupernova();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 2);
      g.player.shieldActive = true;
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 30, 'SUPERNOVA! +2 Hearts & Shield', '#ffe570');
      for (let i = -3; i <= 3; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.15) * 590, vy: Math.sin(baseAng + i * 0.15) * 590,
          dmg, color: i % 2 === 0 ? '#ffe570' : '#e07bff', type: 'zenith',
          pierce: true, stun: true, manaSteal: 10, radius: 11.5, life: 1.6
        });
      }
    }
  };
})();

// 4. Chapter 4 Manager (Gravity Wells, Stun Propagation & Ch.4 Interactive Tutorial)
class Chapter4Manager {
  constructor(game) {
    this.game = game;

    // Chapter 4 Interactive Tutorial (6 live steps inside Level 12)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.floatedWell = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.floatedWell = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;

    if (g.mode === 'playing') {
      // 1. Low-Gravity Starlight Wells
      if (g.level.gravityWells) {
        for (const gw of g.level.gravityWells) {
          if (g.player.x > gw.x && g.player.x < gw.x + gw.w && g.player.y > gw.y && g.player.y < gw.y + gw.h) {
            if (!g.player.onGround) {
              this.floatedWell = true;
              // Counteract ~62% of gravity for floaty celestial leaps
              g.player.vy -= PHYSICS.gravity * 0.62 * dt;
              if (g.player.vy > 145) g.player.vy = 145;
              g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
            }
          }
        }
      }

      // 2. Apply Stun from Forge / Zenith projectiles
      if (g.ch2 && g.ch2.dragonProjectiles) {
        for (const dp of g.ch2.dragonProjectiles) {
          if (!dp.stun && dp.type !== 'forge' && dp.type !== 'zenith') continue;
          for (const e of g.enemies) {
            if (!e.dead && Math.hypot(dp.x - e.x, dp.y - e.y) < 34) {
              e.stunTimer = Math.max(e.stunTimer || 0, dp.stun ? 1.4 : 0.85);
            }
          }
        }
      }
    }

    // 3. Chapter 4 Interactive Tutorial (runs in Level 12)
    this.updateTutorial();
  }

  updateTutorial() {
    const g = this.game;
    if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
    if (g.level.chapter !== 4) return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch4Ids = ['forge', 'nebula', 'aether', 'zenith'];
    const hasCh4Egg = g.eggs.some(e => ch4Ids.includes(e.type));
    const hasCh4Dragon = g.dragons.some(d => ch4Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh4 = !!(active && ch4Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.starMetal || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.floatedWell) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasCh4Egg || hasCh4Dragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasCh4Dragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh4) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    // Zero soft-lock: give 1 Forge Tonic when player has a Ch.4 egg & no matching brew yet
    if (this.tutStep === 3 && hasCh4Egg && !hasCh4Dragon) {
      const egg = g.eggs.find(e => ch4Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect a Starmetal Ingot ahead', goal: 'Ch.4 Ingredient for Mythic Forge & Zenith brews', sel: '#touch-right' },
      { action: 'Jump inside the violet Gravity Well', goal: 'Low-gravity field lets you soar to high ledges', sel: '#touch-jump' },
      { action: 'Grab the Forge Dragon Egg on the upper anvil', goal: 'Ferrum stuns armored Forge Golems!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch Ferrum', goal: 'Starter Forge Tonic ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Ferrum in "My Dragons"', goal: 'Unlocks Anvil Crash (3-way stun shockwave!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Anvil Crash!' : 'Press [X] to unleash Anvil Crash!', goal: 'Stuns & shatters nearby foes!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH4 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 4 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  // Draw Low-Gravity Starlight Wells
  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.gravityWells) return;
    for (const gw of g.level.gravityWells) {
      ctx.save();
      const grad = ctx.createLinearGradient(gw.x, gw.y + gw.h, gw.x, gw.y);
      grad.addColorStop(0, 'rgba(224, 123, 255, 0.16)');
      grad.addColorStop(0.5, 'rgba(110, 242, 255, 0.09)');
      grad.addColorStop(1, 'rgba(224, 123, 255, 0.02)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(gw.x, gw.y, gw.w, gw.h, 14);
      ctx.fill();

      ctx.strokeStyle = 'rgba(224, 123, 255, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = t * 28;
      ctx.stroke();
      ctx.setLineDash([]);

      // Rising starlight rings inside the well
      for (let i = 0; i < 3; i++) {
        const frac = ((t * 0.45 + i / 3) % 1);
        const ry = gw.y + gw.h - frac * gw.h;
        ctx.strokeStyle = hexToRgba('#6ef2ff', Math.sin(frac * Math.PI) * 0.48);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(gw.x + gw.w / 2, ry, gw.w * 0.34, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level12' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 295; ty = 582; lbl = 'Starmetal Ingot'; }
    else if (this.tutStep === 1) { tx = 470; ty = 480; lbl = 'Gravity Well'; }
    else if (this.tutStep === 2) { tx = 505; ty = 315; lbl = 'Forge Egg'; }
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