'use strict';

// =========================================================================
// 6. PLAYER, LUMI & ACTIVE DRAGON COMPANION
// =========================================================================
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.w = 28;
    this.h = 46;
    this.facing = 1;
    this.onGround = false;
    this.climbing = false;
    this.jumpsLeft = 1;
    this.hp = 5;
    this.maxHp = 5;
    this.mana = 100;
    this.maxMana = 100;
    this.invuln = 0;
    this.shieldActive = false;
    this.castCharge = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.hatBounce = 0;
    this.capePhase = 0;
    this.stepTimer = 0;
    this.healTimer = 0;
    this.trail = [];
    this.buffs = { speed: 0, featherfall: 0, shrink: 0, glow: 0, firePower: 0, stormJump: 0 };
  }

  getScale() { return this.buffs.shrink > 0 ? 0.58 : 1.0; }

  update(dt, input, level, game) {
    if (this.invuln > 0) this.invuln -= dt;
    if (this.castCharge > 0) this.castCharge -= dt;

    const comp = game.getActiveDragon();
    const compType = comp ? comp.type : null;

    // Companion passive: Forest Heartbloom (slow heal)
    if (compType === 'forest' && this.hp < this.maxHp) {
      this.healTimer += dt;
      const healInterval = comp.awakened ? 22 : 35;
      if (this.healTimer >= healInterval) {
        this.healTimer = 0;
        this.hp = Math.min(this.maxHp, this.hp + 1);
        game.addFloatingText(this.x, this.y - 54, 'Heartbloom +1 HP', PALETTE.lime);
        game.ui.syncHUD(this, game.gold, game.diamonds, level.name);
      }
    } else {
      this.healTimer = 0;
    }

    let buffsChanged = false;
    for (const k of Object.keys(this.buffs)) {
      if (this.buffs[k] > 0) {
        this.buffs[k] = Math.max(0, this.buffs[k] - dt);
        buffsChanged = true;
      }
    }
    if (buffsChanged) game.ui.updateBuffs(this.buffs, comp);

    // Companion passive: Ice Chilled Ward (2x mana regen)
    if (this.mana < this.maxMana) {
      const manaRate = compType === 'ice' ? (comp.awakened ? 26.0 : 19.0) : 9.5;
      this.mana = Math.min(this.maxMana, this.mana + dt * manaRate);
      game.ui.updateManaOnly(this);
    }

    const left = input.isLeft();
    const right = input.isRight();
    const up = input.isUp();
    const down = input.isDown();

    const onVine = level.climbables.some(c =>
      this.x > c.x - 24 && this.x < c.x + c.w + 24 &&
      this.y >= c.y - 14 && this.y <= c.y + c.h + 22
    );

    if (onVine && (up || down)) {
      this.climbing = true;
      this.jumpsLeft = game.doubleJumpUnlocked ? 2 : 1;
    } else if (!onVine) {
      this.climbing = false;
    }

    // Companion passive: Storm Gale Lift (+15% speed & +10% jump)
    const stormSpd = compType === 'storm' ? (comp.awakened ? 1.24 : 1.15) : 1.0;
    const moveSpd = PHYSICS.moveSpeed * (this.buffs.speed > 0 ? 1.45 : 1) * stormSpd;
    if (left) {
      this.vx = EASING.lerp(this.vx, -moveSpd, 0.22);
      this.facing = -1;
    } else if (right) {
      this.vx = EASING.lerp(this.vx, moveSpd, 0.22);
      this.facing = 1;
    } else {
      this.vx *= 0.78;
      if (Math.abs(this.vx) < 4) this.vx = 0;
    }

    if (this.climbing) {
      const climbSpd = PHYSICS.climbSpeed * 1.18;
      this.vy = up ? -climbSpd : down ? climbSpd : 0;
      this.onGround = false;
      if (input.isJump() && !up && (left || right)) {
        this.climbing = false;
        this.vy = PHYSICS.jumpForce * 0.78;
        this.vx = (left ? -1 : 1) * moveSpd * 1.05;
        game.audio.playJump();
      }
    } else {
      if (input.isJump() && this.onGround) {
        const stormJmp = compType === 'storm' ? (comp.awakened ? 1.18 : 1.10) : 1.0;
        this.vy = PHYSICS.jumpForce * (this.buffs.stormJump > 0 ? 1.18 : 1) * stormJmp;
        this.onGround = false;
        this.jumpsLeft = game.doubleJumpUnlocked ? 1 : 0;
        this.squashX = 0.76;
        this.squashY = 1.28;
        this.hatBounce = -8;
        game.audio.playJump();
      }
      // Stage 6: Canopy Wind Updrafts & Adult/Elder Dragon Soaring
      let inWind = false;
      if (level.windZones) {
        for (const wz of level.windZones) {
          if (this.x > wz.x && this.x < wz.x + wz.w && this.y > wz.y && this.y < wz.y + wz.h) {
            inWind = true;
            this.vy = Math.max(-340, this.vy - 1850 * dt);
            this.jumpsLeft = game.doubleJumpUnlocked ? 1 : 0;
          }
        }
      }
      const canDragonGlide = level.zone === 'canopy' && comp && comp.stage >= 2 && input.isJump() && this.vy > 0;
      const slowFall = this.buffs.featherfall > 0 || canDragonGlide;
      const grav = (!inWind && slowFall && this.vy > 0) ? PHYSICS.gravity * 0.24 : PHYSICS.gravity;
      const maxF = slowFall ? 130 : PHYSICS.maxFall;
      if (!inWind) this.vy = Math.min(this.vy + grav * dt, maxF);
    }

    const prevX = this.x;
    const prevY = this.y;
    let nextX = EASING.clamp(this.x + this.vx * dt, 24, level.width - 24);
    const curH = this.h * this.getScale();

    if (level.shrinkBarriers) {
      for (const sb of level.shrinkBarriers) {
        const headY = this.y - curH;
        const overlapsY = this.y > sb.y && headY < sb.y + sb.h;
        const overlapsX = nextX + 12 > sb.x && nextX - 12 < sb.x + sb.w;
        if (overlapsY && overlapsX) {
          nextX = prevX;
          this.vx = 0;
          if (!game.shrinkHintShown) {
            game.shrinkHintShown = true;
            game.showLumiHint('That mossy root gap is too tiny! Brew a Shrink Potion (Glowmoss + Frost Petal) at the hut.');
            setTimeout(() => { game.shrinkHintShown = false; }, 6000);
          }
        }
      }
    }

    this.x = nextX;
    this.y += this.vy * dt;

    const wasGrounded = this.onGround;
    this.onGround = false;
    if (!this.climbing) {
      for (const p of level.platforms) {
        if (p.phasedOut) continue;
        if (this.x + 12 > p.x && this.x - 12 < p.x + p.w) {
          if (prevY <= p.y + 8 && this.y >= p.y && this.vy >= 0) {
            this.y = p.y;
            this.vy = 0;
            this.onGround = true;
            this.jumpsLeft = game.doubleJumpUnlocked ? 2 : 1;
            if (!wasGrounded) {
              this.squashX = 1.28;
              this.squashY = 0.74;
              this.hatBounce = 6;
              for (let i = 0; i < 4; i++) {
                game.spawnParticle({
                  x: this.x + (Math.random() - 0.5) * 16,
                  y: this.y - 2,
                  vx: (Math.random() - 0.5) * 80,
                  vy: -18 - Math.random() * 36,
                  r: 2.2,
                  color: PALETTE.diamond,
                  life: 0.36
                });
              }
            }
          }
        }
      }
    }

    for (const wz of level.waterZones) {
      if (this.x > wz.x && this.x < wz.x + wz.w && this.y > wz.y + 12) {
        this.vy = -490;
        game.showLumiHint('Whoa! The glowing stream lifted you right back up.');
        for (let i = 0; i < 6; i++) {
          game.spawnParticle({
            x: this.x + (Math.random() - 0.5) * 18,
            y: wz.y + 4,
            vx: (Math.random() - 0.5) * 95,
            vy: -55 - Math.random() * 75,
            r: 2.4,
            color: PALETTE.cyan,
            life: 0.45
          });
        }
      }
    }

    this.squashX = EASING.lerp(this.squashX, 1, 0.16);
    this.squashY = EASING.lerp(this.squashY, 1, 0.16);
    this.hatBounce = EASING.lerp(this.hatBounce, 0, 0.14);
    this.capePhase += dt * (4.0 + Math.abs(this.vx) * 0.032);

    if (this.onGround && Math.abs(this.vx) > 90) {
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = this.buffs.speed > 0 ? 0.19 : 0.27;
        game.audio.playStep();
      }
    }

    if (Math.abs(this.vx) > 215 || this.buffs.speed > 0) {
      this.trail.push({ x: this.x, y: this.y - 20 * this.getScale(), life: 0.22 });
      if (this.trail.length > 6) this.trail.shift();
    }
    this.trail.forEach(tr => tr.life -= dt);
    this.trail = this.trail.filter(tr => tr.life > 0);
  }

  draw(ctx, time, activeSpellColor) {
    const sc = this.getScale();
    for (const tr of this.trail) {
      ctx.fillStyle = hexToRgba(this.buffs.speed > 0 ? PALETTE.lime : PALETTE.cyan, tr.life * 0.65);
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, 7 * sc * (tr.life / 0.22), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.invuln > 0 && Math.floor(time * 16) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.scale(this.facing * this.squashX * sc, this.squashY * sc);

    if (this.shieldActive) {
      ctx.strokeStyle = hexToRgba(PALETTE.frost, 0.58);
      ctx.lineWidth = GLOW_SETTINGS.outlineWidth;
      ctx.fillStyle = hexToRgba(PALETTE.frost, 0.07);
      ctx.beginPath();
      ctx.arc(0, -25, 30 + Math.sin(time * GLOW_SETTINGS.pulseSpeed * 2) * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const capeWave = Math.sin(this.capePhase) * 5.5;
    const capeDrag = Math.min(17, Math.abs(this.vx) * 0.055);
    ctx.fillStyle = '#4e258a';
    ctx.beginPath();
    ctx.moveTo(-4, -30);
    ctx.quadraticCurveTo(-18 - capeDrag, -16 + capeWave * 0.4, -20 - capeDrag, -2 + capeWave);
    ctx.lineTo(-4, -5);
    ctx.closePath();
    ctx.fill();

    const rg = ctx.createLinearGradient(0, -34, 0, 0);
    rg.addColorStop(0, '#2a2063');
    rg.addColorStop(1, '#130d33');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-10, 0); ctx.lineTo(-8, -30); ctx.lineTo(8, -30); ctx.lineTo(10, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f2d5be';
    ctx.beginPath();
    ctx.arc(1, -35, 8.5, 0, Math.PI * 2);
    ctx.fill();
    const blink = Math.sin(time * 1.35) > 0.96;
    ctx.fillStyle = '#120a2e';
    if (blink) {
      ctx.fillRect(3, -36, 4.5, 1.5);
    } else {
      ctx.beginPath();
      ctx.arc(5, -36, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    const hb = this.hatBounce + Math.sin(time * 3.2) * 1.2;
    ctx.fillStyle = '#221552';
    ctx.beginPath();
    ctx.ellipse(0, -41, 16, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, -41);
    ctx.quadraticCurveTo(-2, -62 + hb, -12, -66 + hb);
    ctx.quadraticCurveTo(4, -60 + hb, 10, -41);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexToRgba(activeSpellColor || PALETTE.cyan, 0.7);
    ctx.lineWidth = GLOW_SETTINGS.outlineWidth;
    ctx.beginPath();
    ctx.moveTo(-9, -42); ctx.lineTo(9, -42);
    ctx.stroke();

    ctx.strokeStyle = '#8c6046';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(11, -4);
    ctx.lineTo(15, -36);
    ctx.stroke();
    const orbR = this.castCharge > 0 ? 8 : 4.5;
    drawSoftGlowOrb(ctx, 15, -39, orbR, activeSpellColor || PALETTE.cyan, time, 0, false);

    ctx.restore();
  }
}

class FairyLumi {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.phase = 0;
    this.brightTimer = 0;
  }

  update(dt, player, game) {
    this.phase += dt * 2.1;
    if (this.brightTimer > 0) this.brightTimer -= dt;
    const tx = player.x - player.facing * 42 + Math.cos(this.phase) * 14;
    const ty = player.y - 54 * player.getScale() + Math.sin(this.phase * 2) * 7;
    this.x = EASING.lerp(this.x, tx, 0.08);
    this.y = EASING.lerp(this.y, ty, 0.08);

    if (Math.random() < 0.14) {
      game.spawnParticle({
        x: this.x, y: this.y,
        vx: (Math.random() - 0.5) * 14,
        vy: 8 + Math.random() * 12,
        r: 1.5,
        color: (this.brightTimer > 0 || player.buffs.glow > 0) ? PALETTE.lime : PALETTE.cyan,
        life: 0.42
      });
    }
  }

  draw(ctx, time, glowBuffActive = false) {
    const flap = Math.sin(time * 15) * 4;
    const boost = (this.brightTimer > 0 ? 1.25 : 1) * (glowBuffActive ? 1.65 : 1);
    drawSoftGlowOrb(ctx, this.x, this.y, 8 * boost, (this.brightTimer > 0 || glowBuffActive) ? PALETTE.lime : PALETTE.cyan, time, 1.2, false);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.fillStyle = hexToRgba(PALETTE.diamond, 0.5);
    ctx.beginPath();
    ctx.ellipse(-8.5, -3 + flap * 0.35, 7.5, 3.8, -0.45, 0, Math.PI * 2);
    ctx.ellipse(8.5, -3 - flap * 0.35, 7.5, 3.8, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class DragonCompanion {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.facing = 1;
    this.phase = 0;
    this.yawnTimer = 0;
  }

  update(dt, player, dragonData, game) {
    if (!dragonData) return;
    this.phase += dt * 2.4;
    const tx = player.x + player.facing * 46 + Math.sin(this.phase) * 10;
    const ty = player.y - 70 + Math.cos(this.phase * 1.4) * 9;
    this.x = EASING.lerp(this.x, tx, 0.065);
    this.y = EASING.lerp(this.y, ty, 0.065);
    this.facing = player.facing;

    // Occasional cute yawn when idle
    if (Math.abs(player.vx) < 10 && Math.random() < 0.004) this.yawnTimer = 1.2;
    if (this.yawnTimer > 0) this.yawnTimer -= dt;

    // Elemental particles per dragon type
    if (Math.random() < 0.12) {
      const dtInfo = DRAGON_TYPES[dragonData.type];
      game.spawnParticle({
        x: this.x + (Math.random() - 0.5) * 14,
        y: this.y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 20,
        vy: dragonData.type === 'fire' ? -24 : 16,
        r: dragonData.type === 'golden' ? 2.2 : 1.7,
        color: dtInfo ? dtInfo.color : PALETTE.cyan,
        life: 0.48
      });
    }
  }

  draw(ctx, time, dragonData) {
    if (!dragonData) return;
    drawDragonSprite(ctx, this.x, this.y, dragonData.type, dragonData.stage, time, this.facing, this.yawnTimer > 0);
  }
}
