'use strict';

// =========================================================================
// CHAPTER 11 SYSTEMS: ECLIPSE OBELISKS, RELIC PEDESTALS (GOLD SINKS),
// ENEMY GOLD BOUNTIES, ECLIPSE KNIGHT / UMBRA WRAITH / ECLIPSE TURRET,
// ECLIPSE DRAGON STRIKES & CHAPTER 11 INTERACTIVE TUTORIAL
// =========================================================================

// 1. Extend AudioEngine for Chapter 11 Zones & Effects
(function extendAudioForChapter11() {
  if (typeof AudioEngine === 'undefined') return;
  const origMood = AudioEngine.prototype.setZoneMood;
  AudioEngine.prototype.setZoneMood = function (zone) {
    const ch11Chords = {
      eclipse:      [130.81, 155.56, 196.00, 233.08],
      moonbridge:   [146.83, 174.61, 220.00, 261.63],
      totaleclipse: [110.00, 130.81, 164.81, 220.00]
    };
    if (ch11Chords[zone] && this.ctx && this.padNodes.length) {
      const now = this.ctx.currentTime;
      ch11Chords[zone].forEach((f, i) => {
        if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.45);
      });
      return;
    }
    return origMood.call(this, zone);
  };

  AudioEngine.prototype.playObeliskPulse = function () {
    this.playTone(180, 0.28, 'sawtooth', 0.12, 740, 0, 700);
    this.playTone(540, 0.22, 'triangle', 0.09, 1080, 0.04);
  };
})();

// 2. Extend Enemy with Chapter 11 AI (umbraWraith, eclipseKnight, eclipseTurret)
(function extendEnemiesForChapter11() {
  if (typeof Enemy === 'undefined') return;
  const origUpdate = Enemy.prototype.update;
  const origDraw = Enemy.prototype.draw;

  Enemy.prototype.update = function (dt, player, time) {
    if (this.dead) return;
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    if (this.kind === 'umbraWraith') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      this.blinkCd = (this.blinkCd || 2.2) - dt;
      const dist = Math.hypot(player.x - this.x, (player.y - 24) - this.y);
      if (dist < 320 && this.blinkCd <= 0) {
        this.blinkCd = 2.4;
        this.x = EASING.clamp(this.x + (player.x > this.x ? 95 : -95), this.minX, this.maxX);
        this.hitFlash = 0.14;
      } else if (dist < 320) {
        const ang = Math.atan2((player.y - 30) - this.y, player.x - this.x);
        this.x = EASING.clamp(this.x + Math.cos(ang) * 124 * dt, this.minX, this.maxX);
        this.y = EASING.clamp(this.y + Math.sin(ang) * 98 * dt, this.baseY - 95, this.baseY + 95);
        this.dir = player.x > this.x ? 1 : -1;
      } else {
        this.x += this.dir * 102 * dt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 5.0 + this.id) * 26;
      }
      return;
    }

    if (this.kind === 'eclipseKnight') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      const dist = Math.abs(player.x - this.x);
      if (dist < 300) this.dir = player.x > this.x ? 1 : -1;
      const spd = dist < 240 ? 96 : 56;
      this.x = EASING.clamp(this.x + this.dir * spd * dt, this.minX, this.maxX);
      if (this.x <= this.minX + 2) this.dir = 1;
      if (this.x >= this.maxX - 2) this.dir = -1;
      return;
    }

    if (this.kind === 'eclipseTurret') {
      if (this.hitFlash > 0) this.hitFlash -= dt;
      this.y = this.baseY + Math.sin(time * 2.8 + this.id) * 10;
      return;
    }

    return origUpdate.call(this, dt, player, time);
  };

  Enemy.prototype.draw = function (ctx, time) {
    if (this.dead) return;
    if (this.kind === 'umbraWraith' || this.kind === 'eclipseKnight' || this.kind === 'eclipseTurret') {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

      if (this.kind === 'umbraWraith') {
        drawSubtleCoreGlow(ctx, 0, 0, 26, '#b388ff', time, this.id, 1.4);
        ctx.fillStyle = '#140926';
        ctx.strokeStyle = '#ff6e9c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -22); ctx.lineTo(16, 4); ctx.lineTo(0, 18); ctx.lineTo(-16, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffd54f';
        ctx.beginPath();
        ctx.arc(-4.5, -3, 2.5, 0, Math.PI * 2);
        ctx.arc(4.5, -3, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.kind === 'eclipseKnight') {
        drawSubtleCoreGlow(ctx, 0, -4, 30, '#ff6e9c', time, this.id, 1.35);
        ctx.fillStyle = '#1d102b';
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-20, -25, 40, 46, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff6e9c';
        ctx.fillRect(-11, -14, 22, 5);
      } else {
        drawSubtleCoreGlow(ctx, 0, 0, 28, '#ffd54f', time, this.id, 1.45);
        ctx.fillStyle = '#140b24';
        ctx.strokeStyle = '#b388ff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff6e9c';
        ctx.beginPath();
        ctx.arc(0, 0, 6 + Math.sin(time * 7) * 1.5, 0, Math.PI * 2);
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

// 3. Extend Chapter2Manager for Chapter 11 Eclipse Dragon Strikes
(function extendStrikeForChapter11() {
  if (typeof Chapter2Manager === 'undefined') return;
  const origStrike = Chapter2Manager.prototype.triggerDragonStrike;

  Chapter2Manager.prototype.triggerDragonStrike = function () {
    const g = this.game;
    const off = this.getActiveOffensiveDragon();
    if (!off || !['umbra', 'penumbra', 'corona', 'totalEclipse'].includes(off.def.id)) {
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
    const dmg = def.strikeDmg + (data.awakened ? 9 : 0) + data.stage;
    const baseCd = data.awakened ? 3.5 : this.strikeMaxCd;
    this.strikeCooldown = (g.ch11 && g.ch11.overdriveTimer > 0) ? baseCd * 0.5 : baseCd;
    this.usedStrike = true;
    if (g.ch11) g.ch11.usedStrike = true;

    g.audio.init();
    g.camera.shake = 12;

    const target = this.findNearestTarget(sx, sy, 740);
    const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

    if (def.id === 'umbra') {
      g.audio.playObeliskPulse();
      g.gold += 20;
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'SHADOW REND! +20G', def.color);
      for (let i = -3; i <= 3; i++) {
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + i * 0.13) * 620, vy: Math.sin(baseAng + i * 0.13) * 620,
          dmg, color: def.color, type: 'umbra', pierce: true, slow: true, radius: 11.5, life: 1.65
        });
      }
    } else if (def.id === 'penumbra') {
      g.audio.playSupernova();
      g.player.shieldActive = true;
      g.player.mana = Math.min(g.player.maxMana, g.player.mana + 50);
      g.ui.updateManaOnly(g.player);
      g.addFloatingText(sx, sy - 28, 'MOONVEIL BARRAGE! +50 Mana', def.color);
      for (let i = 0; i < 10; i++) {
        const offAng = (i - 4.5) * 0.12;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 620, vy: Math.sin(baseAng + offAng) * 620,
          dmg, color: def.color, type: 'penumbra', homing: true, pierce: true, radius: 10.5, life: 1.65
        });
      }
    } else if (def.id === 'corona') {
      g.audio.playSkyfall();
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + 3);
      for (const e of g.enemies) if (!e.dead) e.stunTimer = Math.max(e.stunTimer || 0, 3.5);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 28, 'CORONA FLARE! +3 Hearts & Stun', def.color);
      for (let i = 0; i < 8; i++) {
        const offAng = (i - 3.5) * 0.13;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(baseAng + offAng) * 630, vy: Math.sin(baseAng + offAng) * 630,
          dmg, color: def.color, type: 'corona', pierce: true, stun: true, radius: 12, life: 1.65
        });
      }
    } else {
      // Total Eclipse — Umbral Annihilation
      g.audio.playFirstDawn();
      g.player.hp = g.player.maxHp;
      g.player.mana = g.player.maxMana;
      g.player.shieldActive = true;
      for (const e of g.enemies) if (!e.dead) e.freezeTimer = Math.max(e.freezeTimer || 0, 6.0);
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
      g.addFloatingText(sx, sy - 34, 'UMBRAL ANNIHILATION! Full Restore', '#d1a3ff');
      for (let i = 0; i < 16; i++) {
        const a = baseAng + (i - 7.5) * 0.10;
        this.dragonProjectiles.push({
          x: sx, y: sy, vx: Math.cos(a) * 670, vy: Math.sin(a) * 670,
          dmg, color: i % 2 === 0 ? '#d1a3ff' : '#ffd54f',
          type: 'totalEclipse', pierce: true, stun: true, slow: true, manaSteal: 22, radius: 14, life: 1.85
        });
      }
    }
  };
})();

// 4. Chapter 11 Manager (Obelisks, Relic Pedestals Gold Sinks, Turrets, Enemy Gold & Tutorial)
const RELIC_OFFERS = {
  astralEdge:      { name: 'Astral Edge',      cost: 120, desc: '+Spell Power (90s) & Full Mana',       color: '#b388ff' },
  titansVigor:     { name: 'Titan\'s Vigor',   cost: 180, desc: 'Full HP, Frost Shield & 20s Aura',     color: '#ff6e9c' },
  dragonOverdrive: { name: 'Dragon Overdrive', cost: 250, desc: 'Instant Strike & 50% Strike CD (45s)', color: '#ffd54f' }
};

class Chapter11Manager {
  constructor(game) {
    this.game = game;
    this.obeliskCd = 0;
    this.overdriveTimer = 0;
    this.turretFireCd = 0;
    this.triggeredObelisks = new Set();

    // Chapter 11 Interactive Tutorial (6 live steps inside Level 33)
    this.tutStep = 0;
    this.tutDone = false;
    this.tutTotal = 6;
    this.usedObelisk = false;
    this.usedStrike = false;
  }

  resetTutorial() {
    this.tutStep = 0;
    this.tutDone = false;
    this.usedObelisk = false;
    this.usedStrike = false;
  }

  skipTutorial() {
    this.tutStep = this.tutTotal;
    this.tutDone = true;
    this.game.saveProgress();
  }

  isNearPedestal() {
    const g = this.game;
    if (!g.level.relicPedestals || g.mode !== 'playing') return false;
    return g.level.relicPedestals.some(rp => Math.hypot(g.player.x - rp.x, g.player.y - rp.y) < 62);
  }

  tryPedestalInteract() {
    const g = this.game;
    if (!g.level.relicPedestals || g.mode !== 'playing') return false;
    for (const rp of g.level.relicPedestals) {
      if (Math.hypot(g.player.x - rp.x, g.player.y - rp.y) < 62) {
        const offer = RELIC_OFFERS[rp.offer] || RELIC_OFFERS.astralEdge;
        if (g.gold < offer.cost) {
          g.addFloatingText(rp.x, rp.y - 62, `Need ${offer.cost}G!`, '#ff6e9c');
          g.showLumiHint(`Relic Pedestal: ${offer.name} costs ${offer.cost}G (You have ${g.gold}G).`);
          return true;
        }
        g.gold -= offer.cost;
        if (rp.offer === 'astralEdge') {
          g.player.buffs.firePower = Math.max(g.player.buffs.firePower, 90);
          g.player.mana = g.player.maxMana;
        } else if (rp.offer === 'titansVigor') {
          g.player.hp = g.player.maxHp;
          g.player.shieldActive = true;
          g.player.invuln = Math.max(g.player.invuln, 20);
        } else if (rp.offer === 'zenithCrown') {
          g.player.hp = g.player.maxHp;
          g.player.mana = g.player.maxMana;
          g.player.shieldActive = true;
          g.player.invuln = Math.max(g.player.invuln, 25);
          g.player.buffs.firePower = Math.max(g.player.buffs.firePower, 90);
          if (g.ch3) g.ch3.timeDilation = Math.max(g.ch3.timeDilation, 25);
          this.overdriveTimer = 75;
          if (g.ch2) g.ch2.strikeCooldown = 0;
        } else if (rp.offer === 'calderaHeart') {
          g.player.hp = g.player.maxHp;
          g.player.mana = g.player.maxMana;
          g.player.shieldActive = true;
          g.player.invuln = Math.max(g.player.invuln, 15);
          g.player.buffs.firePower = Math.max(g.player.buffs.firePower, 75);
          this.overdriveTimer = 60;
          if (g.ch2) g.ch2.strikeCooldown = 0;
        } else if (rp.offer === 'chronoCore') {
          g.player.hp = g.player.maxHp;
          g.player.mana = g.player.maxMana;
          g.player.shieldActive = true;
          if (g.ch3) g.ch3.timeDilation = Math.max(g.ch3.timeDilation, 20);
          this.overdriveTimer = 60;
          if (g.ch2) g.ch2.strikeCooldown = 0;
        } else if (rp.offer === 'verdantAegis') {
          g.player.hp = g.player.maxHp;
          g.player.mana = g.player.maxMana;
          g.player.shieldActive = true;
          g.player.buffs.firePower = Math.max(g.player.buffs.firePower, 60);
          this.overdriveTimer = 45;
          if (g.ch2) g.ch2.strikeCooldown = 0;
        } else {
          this.overdriveTimer = 45;
          if (g.ch2) g.ch2.strikeCooldown = 0;
        }
        g.audio.playQuestComplete();
        g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
        g.addFloatingText(rp.x, rp.y - 68, `${offer.name} Activated! (-${offer.cost}G)`, offer.color);
        g.saveProgress();
        return true;
      }
    }
    return false;
  }

  update(dt) {
    const g = this.game;
    if (this.obeliskCd > 0) this.obeliskCd = Math.max(0, this.obeliskCd - dt);
    if (this.overdriveTimer > 0) this.overdriveTimer = Math.max(0, this.overdriveTimer - dt);

    if (g.mode === 'playing') {
      // 1. Increased Enemy Gold Bounties across Chapter 11+
      if ((g.level.chapter || 1) >= 11) {
        for (const e of g.enemies) {
          if (e.dead && !e._ch11GoldPaid) {
            e._ch11GoldPaid = true;
            const bounty = 14 + ((g.level.chapter || 11) - 10) * 4;
            g.gold += bounty;
            g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
            g.addFloatingText(e.x, e.y - 34, `+${bounty}G`, PALETTE.gold);
          }
        }
      }

      // 2. Eclipse Turret Shadow Bolts
      this.turretFireCd -= dt;
      if (this.turretFireCd <= 0) {
        this.turretFireCd = 2.1;
        for (const e of g.enemies) {
          if (!e.dead && e.kind === 'eclipseTurret' && !(e.stunTimer > 0) && !(e.freezeTimer > 0)) {
            const dist = Math.hypot(g.player.x - e.x, (g.player.y - 24) - e.y);
            if (dist < 440) {
              const ang = Math.atan2((g.player.y - 24) - e.y, g.player.x - e.x);
              g.enemyProjectiles.push({
                x: e.x, y: e.y, vx: Math.cos(ang) * 265, vy: Math.sin(ang) * 265,
                color: '#ff6e9c', life: 2.2
              });
            }
          }
        }
      }

      // 3. Eclipse Obelisks (Sky-launch + Shockwave + 15G first-time bonus)
      if (g.level.obelisks && this.obeliskCd <= 0) {
        for (const ob of g.level.obelisks) {
          if (Math.hypot(g.player.x - ob.x, (g.player.y - 22) - ob.y) < 40) {
            this.obeliskCd = 0.45;
            this.usedObelisk = true;
            g.player.vx = ob.vx || 460;
            g.player.vy = ob.vy || -660;
            g.player.onGround = false;
            g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
            g.player.invuln = Math.max(g.player.invuln, 0.42);
            g.audio.playObeliskPulse();

            let msg = 'Eclipse Surge!';
            if (!this.triggeredObelisks.has(ob.id)) {
              this.triggeredObelisks.add(ob.id);
              g.gold += 15;
              g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
              msg = 'Eclipse Surge! +15G';
            }
            g.addFloatingText(ob.x, ob.y - 44, msg, '#ffd54f');
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * Math.PI * 2;
              g.spawnParticle({ x: ob.x, y: ob.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, r: 2.5, color: i % 2 === 0 ? '#b388ff' : '#ffd54f', life: 0.45 });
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
    if (g.level.chapter !== 11 || g.level.id !== 'level33') return;
    if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

    const ch11Ids = ['umbra', 'penumbra', 'corona', 'totalEclipse'];
    const hasEgg = g.eggs.some(e => ch11Ids.includes(e.type));
    const hasDragon = g.dragons.some(d => ch11Ids.includes(d.type));
    const active = g.getActiveDragon();
    const activeCh11 = !!(active && ch11Ids.includes(active.type));

    if (this.tutStep === 0 && (g.ingredients.eclipseShard || 0) > 0) this.advanceTut(1);
    else if (this.tutStep === 1 && this.usedObelisk) this.advanceTut(2);
    else if (this.tutStep === 2 && (hasEgg || hasDragon)) this.advanceTut(3);
    else if (this.tutStep === 3 && hasDragon) this.advanceTut(4);
    else if (this.tutStep === 4 && activeCh11) this.advanceTut(5);
    else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

    if (this.tutDone) return;

    if (this.tutStep === 3 && hasEgg && !hasDragon) {
      const egg = g.eggs.find(e => ch11Ids.includes(e.type));
      const pot = DRAGON_TYPES[egg.type].hatchPotion;
      if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
    }

    const touch = document.body.classList.contains('is-touch');
    const steps = [
      { action: 'Collect an Eclipse Shard ahead', goal: 'Ch.11 Ingredient for Eclipse brews', sel: '#touch-right' },
      { action: 'Jump into the Eclipse Obelisk', goal: 'Launches skyward & grants +15 Gold!', sel: '#touch-jump' },
      { action: 'Grab the Umbra Dragon Egg on the ledge', goal: 'Nyxis pierces foes & generates +20G on Strike!', sel: '#touch-jump' },
      { action: 'Open Hatchery [H] & hatch Nyxis', goal: 'Starter Umbra Brew ready in your satchel!', sel: g.mode === 'hatchery' ? '#btn-hatch-egg' : '#btn-hatchery' },
      { action: 'Equip Nyxis in "My Dragons"', goal: 'Unlocks Shadow Rend (7 bolts + 20G!)', sel: g.mode === 'hatchery' ? '#htab-dragons' : '#btn-hatchery' },
      { action: touch ? 'Tap 🐉 to unleash Shadow Rend!' : 'Press [X] to unleash Shadow Rend!', goal: 'Piercing shadow barrage + bonus Gold!', sel: '#touch-dragon' }
    ];

    const cur = steps[this.tutStep];
    if (!cur) return;

    const hud = document.getElementById('tut-hud');
    if (hud) {
      hud.classList.add('visible');
      const stepEl = document.getElementById('tut-hud-step');
      const actEl = document.getElementById('tut-hud-action');
      const goalEl = document.getElementById('tut-hud-goal');
      if (stepEl) stepEl.textContent = `CH11 ${this.tutStep + 1}/${this.tutTotal}`;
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
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Chapter 11 Basics Mastered!', PALETTE.gold);
      if (this.game.tutorial) this.game.tutorial.hideUI();
      this.game.saveProgress();
    }
  }

  drawWorldObjects(ctx, t) {
    const g = this.game;

    // Draw Eclipse Obelisks
    if (g.level.obelisks) {
      for (const ob of g.level.obelisks) {
        ctx.save();
        drawSubtleCoreGlow(ctx, ob.x, ob.y, 36, '#b388ff', t, ob.x * 0.03, 1.4);
        ctx.fillStyle = '#150c2b';
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ob.x, ob.y - 30); ctx.lineTo(ob.x + 13, ob.y); ctx.lineTo(ob.x, ob.y + 26); ctx.lineTo(ob.x - 13, ob.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff6e9c';
        ctx.beginPath();
        ctx.arc(ob.x, ob.y - 2, 5 + Math.sin(t * 6) * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw Relic Pedestals (Gold Sinks)
    if (g.level.relicPedestals) {
      for (const rp of g.level.relicPedestals) {
        const offer = RELIC_OFFERS[rp.offer] || RELIC_OFFERS.astralEdge;
        ctx.save();
        drawSubtleCoreGlow(ctx, rp.x, rp.y - 30, 34, offer.color, t, rp.x * 0.02, 1.3);
        ctx.fillStyle = '#1f1636';
        ctx.strokeStyle = offer.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(rp.x - 18, rp.y - 28, 36, 28, 5);
        ctx.fill();
        ctx.stroke();

        // Floating golden relic orb
        const bob = Math.sin(t * 4) * 4;
        ctx.fillStyle = offer.color;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y - 42 + bob, 8, 0, Math.PI * 2);
        ctx.fill();

        if (g.mode === 'playing' && Math.hypot(g.player.x - rp.x, g.player.y - rp.y) < 62) {
          g.queueLabel(ctx, `${g.promptKey()} ${offer.name} (${offer.cost}G)`, rp.x, rp.y - 68);
        }
        ctx.restore();
      }
    }
  }

  drawTutorialWorld(ctx, camX, camY, w, h, t) {
    const g = this.game;
    if (this.tutDone || g.level.id !== 'level33' || g.mode !== 'playing') return;
    let tx = null, ty = null, lbl = '';
    if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Eclipse Shard'; }
    else if (this.tutStep === 1) { tx = 485; ty = 550; lbl = 'Eclipse Obelisk'; }
    else if (this.tutStep === 2) { tx = 525; ty = 325; lbl = 'Umbra Egg'; }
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