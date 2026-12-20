'use strict';

// =========================================================================
// 7. ENEMIES & MINI-BOSS
// =========================================================================
class Enemy {
  constructor(cfg, idx) {
    this.id = idx;
    this.kind = cfg.kind;
    this.x = cfg.x;
    this.y = cfg.y;
    this.baseY = cfg.y;
    this.minX = cfg.minX;
    this.maxX = cfg.maxX;
    this.hp = cfg.hp;
    this.maxHp = cfg.hp;
    this.dir = 1;
    this.hitFlash = 0;
    this.dead = false;
  }

  update(dt, player, time) {
    if (this.dead) return;
    if (this.hitFlash > 0) this.hitFlash -= dt;

    const dist = Math.abs(player.x - this.x);
    const speed = this.kind === 'wisp' ? 88 : 76;
    if (dist < 210 && Math.abs(player.y - this.y) < 120) {
      const chaseDir = player.x > this.x ? 1 : -1;
      this.x = EASING.clamp(this.x + chaseDir * speed * 1.18 * dt, this.minX, this.maxX);
      this.dir = chaseDir;
    } else {
      this.x += this.dir * speed * dt;
      if (this.x < this.minX) this.dir = 1;
      if (this.x > this.maxX) this.dir = -1;
    }

    if (this.kind === 'wisp') {
      this.y = this.baseY + Math.sin(time * 2.8 + this.id) * 22;
    }
  }

  draw(ctx, time) {
    if (this.dead) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

    if (this.kind === 'thorn') {
      ctx.strokeStyle = hexToRgba(PALETTE.lime, 0.72);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(time * 2.8 * this.dir);
      ctx.fillStyle = '#244734';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#407d4b';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
        ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
        ctx.stroke();
      }
      ctx.rotate(-time * 2.8 * this.dir);
      ctx.fillStyle = PALETTE.lime;
      ctx.beginPath();
      ctx.arc(-5, -2, 2.8, 0, Math.PI * 2);
      ctx.arc(5, -2, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.kind === 'wisp') {
      drawSubtleCoreGlow(ctx, 0, 0, 22, PALETTE.lime, time, this.id, 1.55);
      ctx.fillStyle = '#1b3326';
      ctx.beginPath();
      ctx.moveTo(0, -21 + Math.sin(time * 7) * 2.5);
      ctx.quadraticCurveTo(13, -4, 0, 14);
      ctx.quadraticCurveTo(-13, -4, 0, -21);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(PALETTE.cyan, 0.7);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#eaffc2';
      ctx.fillRect(-5.5, -4.5, 3.6, 4.4);
      ctx.fillRect(2, -4.5, 3.6, 4.4);
    }

    if (this.hp < this.maxHp) {
      ctx.filter = 'none';
      ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
      ctx.fillRect(-18, -32, 36, 4.5);
      ctx.fillStyle = PALETTE.magenta;
      ctx.fillRect(-18, -32, 36 * (this.hp / this.maxHp), 4.5);
    }
    ctx.restore();
  }
}

class MiniBoss {
  constructor(cfg) {
    this.name = cfg.name;
    this.x = cfg.x;
    this.y = cfg.y;
    this.minX = cfg.minX;
    this.maxX = cfg.maxX;
    this.hp = cfg.maxHp;
    this.maxHp = cfg.maxHp;
    this.dir = -1;
    this.active = false;
    this.defeated = false;
    this.hitFlash = 0;
    this.attackTimer = 2.0;
    this.color = cfg.color || PALETTE.lime;
    this.spread = cfg.spread || 1;
    this.isFinalBoss = !!cfg.isFinalBoss;
  }

  update(dt, player, game) {
    if (this.defeated) return;
    const inArena = player.x > this.minX - 240 && player.x < this.maxX + 240;
    const bossBar = document.getElementById('boss-bar');
    if (!this.active && player.x > this.minX - 180) {
      this.active = true;
      document.getElementById('boss-name').textContent = this.name;
      document.getElementById('boss-fill').style.width = `${Math.max(0, (this.hp / this.maxHp) * 100)}%`;
      game.showLumiHint(`${this.name} blocks the portal! Use Fire Burst or Light Bolt!`);
    }
    if (!this.active) return;
    if (bossBar) bossBar.classList.toggle('visible', inArena);
    if (!inArena) return;

    if (this.hitFlash > 0) this.hitFlash -= dt;
    this.x += this.dir * 66 * dt;
    if (this.x < this.minX) this.dir = 1;
    if (this.x > this.maxX) this.dir = -1;

    this.attackTimer -= dt;
    if (this.attackTimer <= 0) {
      const enraged = this.hp <= this.maxHp * 0.5;
      this.attackTimer = enraged ? 1.65 : 2.15;
      const baseAng = Math.atan2((player.y - 24) - this.y, player.x - this.x);
      const count = enraged ? Math.min(3, this.spread + 1) : this.spread;
      const spd = this.isFinalBoss ? 275 : 240;
      for (let i = 0; i < count; i++) {
        const off = (i - (count - 1) / 2) * 0.24;
        game.enemyProjectiles.push({
          x: this.x, y: this.y - 10,
          vx: Math.cos(baseAng + off) * spd, vy: Math.sin(baseAng + off) * spd,
          life: 3.2, color: this.color
        });
      }
    }
  }

  draw(ctx, time) {
    if (this.defeated) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.hitFlash > 0) ctx.filter = 'brightness(2.0)';

    const telegraphing = this.active && this.attackTimer > 0 && this.attackTimer <= 0.42;
    drawSubtleCoreGlow(ctx, 0, -4, this.isFinalBoss ? 42 : 34, this.color, time, 0, telegraphing ? 2.1 : 1.15);
    if (telegraphing) {
      const p = this.attackTimer / 0.42;
      ctx.save();
      ctx.strokeStyle = hexToRgba(PALETTE.gold, 0.85);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, (this.isFinalBoss ? 42 : 36) + p * 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.gold;
      ctx.font = '900 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, -(this.isFinalBoss ? 50 : 44));
      ctx.restore();
    }
    ctx.rotate(time * (this.isFinalBoss ? 1.8 : 1.2) * this.dir);
    ctx.fillStyle = this.isFinalBoss ? '#1c103b' : '#193626';
    ctx.beginPath();
    ctx.arc(0, 0, this.isFinalBoss ? 36 : 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(this.color, 0.76);
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40);
      ctx.stroke();
    }
    ctx.rotate(-time * 1.2 * this.dir);
    ctx.fillStyle = PALETTE.magenta;
    ctx.beginPath();
    ctx.arc(-10, -5, 4.8, 0, Math.PI * 2);
    ctx.arc(10, -5, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
