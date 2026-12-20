'use strict';

// =========================================================================
// CHAPTER 12 SYSTEMS: SPORE PODS, VERDANT AEGIS RELIC (300G),
// BRIAR STALKER / THORNBACK GOLEM / VENOM BLOSSOM,
// VERDANT DRAGON STRIKES & CHAPTER 12 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Register new 300G Verdant Aegis offer on RELIC_OFFERS
if (typeof RELIC_OFFERS !== 'undefined') {
  RELIC_OFFERS.verdantAegis = {
    name: 'Verdant Aegis',
    cost: 300,
    desc: 'Full Restore, +Spell Power (60s) & Overdrive (45s)',
    color: '#4dff88'
  };
}

// 2. Extend AudioEngine for Chapter 12 Zones & Spore Bounce
(function extendAudioForChapter12() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch12Chords = {
      verdant:   [146.83, 185.00, 220.00, 293.66],
      canopy:    [164.81, 196.00, 246.94, 329.63],
      worldroot: [130.81, 164.81, 196.00, 293.66]
    };
    if (ch12Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch12Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playSporeBounce = function () {
    this.playTone(190, 0.24, 'sine', 0.13, 660, 0);
    this.playTone(380, 0.18, 'triangle', 0.09, 820, 0.04);
  };
})();

// 3. Extend Enemy with Chapter 12 AI (briarStalker, thornbackGolem, venomBlossom)
(function extendEnemiesForChapter12() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'briarStalker') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 300) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 260 ? 128 : 88;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    if (this.kind === 'thornbackGolem') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 290) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 240 ? 74 : 48;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    if (this.kind === 'venomBlossom') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      this.y = this.baseY + Math.sin(time * 3.2 + this.id) * 8;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'briarStalker' || this.kind === 'thornbackGolem' || this.kind === 'venomBlossom') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'briarStalker') {
        drawSubtleCoreGlow(ctx, 0, -2, 24, '#4dff88', time, this.id, 1.35);
        ctx.scale(this.dir, 1);
        ctx.fillStyle = '#0f2b1c';
        ctx.strokeStyle = '#4dff88';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(20, 0); ctx.lineTo(-4, -15); ctx.lineTo(-18, 0); ctx.lineTo(-4, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff66cc';
        ctx.beginPath();
        ctx.arc(7, -2, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.kind === 'thornbackGolem') {
        drawSubtleCoreGlow(ctx, 0, -4, 30, '#ffb74d', time, this.id, 1.35);
        ctx.fillStyle = '#1b2b18';
        ctx.strokeStyle = '#ffb74d';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-21, -25, 42, 46, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4dff88';
        ctx.fillRect(-11, -14, 22, 5);
      } else {
        drawSubtleCoreGlow(ctx, 0, 0, 28, '#ff66cc', time, this.id, 1.45);
        ctx.fillStyle = '#2b0f26';
        ctx.strokeStyle = '#ff66cc';
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + time * 0.9;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 11, Math.sin(a) * 11, 8, 5, a, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#4dff88';
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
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

// 4. Extend Chapter2Manager for Chapter 12 Verdant Dragon Strikes
(function extendStrikeForChapter12() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['bramble', 'spore', 'canopy', 'worldroot'].includes(off.def.id)) {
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
    const dmg = def.strikeDmg + (data.awakened ? 10 : 0) + data.stage;
    const baseCd = data.awakened ? 3.4 : this.strikeMaxCd;
    this.strikeCooldown = (g.ch11 && g.ch11.overdriveTimer > 0) ? baseCd * 0.5 : baseCd;
    this.usedStrike = true;
    if (g.ch12) g.ch12.usedStrike = true;

    g.audio.init();
    g.camera.shake = 12;

    const target = this.findNearestTarget(sx, sy, 760);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'bramble') {
      g.audio.playSporeBounce();
      g.gold += 25;
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'BRAMBLE VOLLEY! +25G', def.color);
      for (let i = 0; i < 8; i++) {
        const offAng = (i - 3.5) * 0.13;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 630, vy: Math.sin(baseAng + offAng) * 630,
          dmg, color: def.color, type: 'bramble', pierce: true, poison: true, radius: 11.5, life: 1.65
        });
      }
    } else if (def.id === 'spore') {
      g.audio.playSupernova();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 4);
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 55);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'SPORE NOVA! +4 Hearts & +55 Mana', def.color);
      for (let i = 0; i < 11; i++) {
        const offAng = (i - 5) * 0.12;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 620, vy: Math.sin(baseAng + offAng) * 620,
          dmg, color: def.color, type: 'spore', homing: true, pierce: true, radius: 10.5, life: 1.65
        });
      }
    } else if (def.id === 'canopy') {
      g.audio.playWarp();
      g.player.buffs.speed = Math.max(g.player.buffs.speed, 18);
      g.player.buffs.featherfall = Math.max(g.player.buffs.featherfall, 18);
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, 4.0);
      g.ui.updateBuffs(g.player.buffs, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'EMERALD GALE! 4s Stun & Glide', def.color);
      for (let i = 0; i < 9; i++) {
        const offAng = (i - 4) * 0.12;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 640, vy: Math.sin(baseAng + offAng) * 640,
          dmg, color: def.color, type: 'canopy', pierce: true, stun: true, radius: 12, life: 1.65
        });
      }
    } else {
      // World-Root — Cataclysmic Bloom
      g.audio.playFirstDawn();
      g.player.hp = g.player.maxHp;
      g.player.mana = g.player.maxMana;
      g.player.shieldActive = true;
      for (const e of g.enemies) if (!e.dead) e.freezeTimer = Math.max(e.freezeTimer || 0, 6.5);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 34, 'CATACLYSMIC BLOOM! Full Restore', '#7dffb3');
      for (let i = 0; i < 18; i++) {
        const a = baseAng + (i - 8.5) * 0.095;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 680, vy: Math.sin(a) * 680,
          dmg, color: i % 2 === 0 ? '#7dffb3' : '#ff66cc',
          type: 'worldroot', pierce: true, stun: true, poison: true, manaSteal: 24, radius: 14, life: 1.85
        });
      }
    }
  };
})();

// 5. Chapter 12 Manager (Spore Pods, Venom Blossoms, Verdant Aegis & Tutorial)
class Chapter12Manager {
  constructor(game) {
    this.game = game;
    this.podCd = 0;
    this.blossomCd = 0;
    this.triggeredPods = new Set();

    // Chapter 12 Interactive Tutorial (6 live steps inside Level 38)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.usedPod = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.usedPod = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  update(dt) {
    const g = this.game;
    if (this.podCd > 0) this.podCd = Math.max(0, this.podCd - dt);

    if (g.mode === 'playing') {
      // 1. Venom Blossom Twin Spore Bolts
      this.blossomCd -= dt;
      if (this.blossomCd <= 0) {
        this.blossomCd = 1.95;
        for (const e of g.enemies) {
          if (!e.dead && e.kind === 'venomBlossom' && !(e.stunTimer > 0) && !(e.freezeTimer > 0)) {
            const dist = Math.hypot(g.player.x - e.x, (g.player.y - 24) - e.y);
            if (dist < 460) {
              const ang = Math.atan2((g.player.y - 24) - e.y, g.player.x - e.x);
              for (const off of [-0.14, 0.14]) {
                g.enemyProjectiles.push({
                  x: e.x, y: e.y, vx: Math.cos(ang + off) * 275, vy: Math.sin(ang + off) * 275,
                  color: '#ff66cc', life: 2.2
                });
              }
            }
          }
        }
      }

      // 2. Spore Pods (High launch + +1 Heart + +20G first trigger)
      if (g.level.sporePods && this.podCd <= 0) {
        for (const sp of g.level.sporePods) {
          if (Math.abs(g.player.x - sp.x) < 36 && Math.abs(g.player.y - sp.y) < 34 && g.player.vy >= -40) {
            this.podCd = 0.25;
            this.usedPod = true;
            g.player.vy = sp.boost || -760;
            g.player.onGround = false;
            g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
            g.player.hp = Math.min(g.player.maxHp, g.player.hp + 1);
            g.audio.playSporeBounce();

            let msg = 'Spore Launch! +1 Heart';
            if (!this.triggeredPods.has(sp.id)) {
              this.triggeredPods.add(sp.id);
              g.gold += 20;
              msg = 'Spore Launch! +1 Heart & +20G';
            }
            g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
            g.addFloatingText(sp.x, sp.y - 42, msg, '#4dff88');
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * Math.PI * 2;
              g.spawnParticle({ x: sp.x, y: sp.y - 10, vx: Math.cos(a) * 100, vy: Math.sin(a) * 70 - 35, r: 2.6, color: i % 2 === 0 ? '#4dff88' : '#ff66cc', life: 0.45 });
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
    if (g.level.chapter !== 12 || g.level.id !== 'level38') return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch12Ids = ['bramble', 'spore', 'canopy', 'worldroot'];
    const hasEgg = g.eggs.some(e => ch12Ids.includes(e.type));
    const hasDragon = g.dragons.some(d => ch12Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh12 = !!(active && ch12Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.verdantSap || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.usedPod) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasEgg || hasDragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasDragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh12) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    if (this.tutStep === 3 && hasEgg && !hasDragon) {
      const egg = g.eggs.find(e => ch12Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect Verdant Sap ahead', goal: 'Ch.12 Ingredient for Verdant brews', sel: '#touch-right' },
      { action: 'Jump onto the glowing Spore Pod', goal: 'Launches skyward, heals +1 Heart & +20G!', sel: '#touch-jump' },
      { action: 'Grab the Bramble Dragon Egg on the ledge', goal: 'Thornscale poisons foes & earns +25G on Strike!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch Thornscale', goal: 'Starter Bramble Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Thornscale in "My Dragons"', goal: 'Unlocks Bramble Volley (8 thorns + 25G!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Bramble Volley!' : 'Press [X] to unleash Bramble Volley!', goal: 'Piercing poison thorns + bonus Gold!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH12 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 12 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  drawWorldObjects(ctx, t) {
    const g = this.game;
    if (!g.level.sporePods) return;
    for (const sp of g.level.sporePods) {
      const pulse = Math.sin(t * 4.5 + sp.x * 0.03) * 2.5;
      ctx.save();
      drawSubtleCoreGlow(ctx, sp.x, sp.y - 10, 30, '#4dff88', t, sp.x * 0.02, 1.35);
      ctx.fillStyle = '#133622';
      ctx.strokeStyle = '#4dff88';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y - 4, 28 + pulse * 0.4, 15 - pulse * 0.2, 0, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(sp.x, sp.y + 6, sp.x - 28 - pulse * 0.4, sp.y - 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff66cc';
      ctx.beginPath();
      ctx.arc(sp.x - 10, sp.y - 10, 3.2, 0, Math.PI * 2);
      ctx.arc(sp.x + 8, sp.y - 12, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level38' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Verdant Sap'; }
    else if (this.tutStep === 1) { tx = 485; ty = 580; lbl = 'Spore Pod'; }
    else if (this.tutStep === 2) { tx = 525; ty = 325; lbl = 'Bramble Egg'; }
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