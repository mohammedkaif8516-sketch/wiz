'use strict';

// =========================================================================
// CHAPTER 16 SYSTEMS: THE STARLIGHT REVERIE
// Sky-Lantern Updrafts, Pentatonic Audio, Dreamy Twilight Skies, Gentle
// Spirits, Luminous Guardians, Ch.16 Dragon Strikes, Potion Hooks & Tutorial
// Strict Eco/Battery Safe: Cached gradients, flat Low mode, zero shadowBlur
// =========================================================================

(function initChapter16Systems() {
  // Register level58 as a protected intro level for LevelIdentity
  if (window.LevelIdentity && window.LevelIdentity.introLevels) {
    window.LevelIdentity.introLevels.add('level58');
  }

  // 1. Soft Pentatonic Audio Extensions
  if (typeof AudioEngine !== 'undefined') {
    const origMood = AudioEngine.prototype.setZoneMood;
    AudioEngine.prototype.setZoneMood = function (zone) {
      const ch16Chords = {
        reverie:      [196.00, 246.94, 293.66, 369.99],
        mirrorlake:   [174.61, 220.00, 261.63, 329.63],
        cloudtea:     [220.00, 261.63, 329.63, 392.00],
        wisteria:     [196.00, 246.94, 329.63, 392.00],
        conservatory: [174.61, 220.00, 293.66, 349.23],
        viaduct:      [220.00, 277.18, 329.63, 440.00],
        bellgarden:   [164.81, 220.00, 246.94, 329.63],
        sanctuary:    [196.00, 246.94, 293.66, 440.00],
        lullaby:      [174.61, 220.00, 261.63, 392.00],
        festival:     [261.63, 329.63, 392.00, 523.25]
      };
      if (ch16Chords[zone] && this.ctx && this.padNodes.length) {
        const now = this.ctx.currentTime;
        ch16Chords[zone].forEach((f, i) => {
          if (this.padNodes[i]) this.padNodes[i].osc.frequency.setTargetAtTime(f * 0.5, now, 0.55);
        });
        return;
      }
      return origMood.call(this, zone);
    };

    AudioEngine.prototype.playChimeNote = function (freq) {
      this.playTone(freq || 523.25, 0.34, 'sine', 0.10, (freq || 523.25) * 1.01, 0);
      this.playTone((freq || 523.25) * 2, 0.24, 'triangle', 0.045, (freq || 523.25) * 2.01, 0.02);
    };

    AudioEngine.prototype.playLanternFloat = function () {
      const notes = [392.00, 440.00, 523.25, 659.25];
      const f = notes[Math.floor(Math.random() * notes.length)];
      this.playTone(f, 0.3, 'sine', 0.10, f * 1.25, 0);
      this.playTone(f * 1.5, 0.24, 'triangle', 0.06, f * 1.52, 0.04);
    };

    AudioEngine.prototype.playReverieSymphony = function () {
      [392.00, 440.00, 523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
        this.playTone(f, 0.45, 'sine', 0.09, f * 1.02, i * 0.06);
      });
    };
  }

  // 2. Gentle Roaming Spirits (slumberMoth, dewSprite, cloudWisp)
  if (typeof Enemy !== 'undefined') {
    const origUpdate = Enemy.prototype.update;
    const origDraw = Enemy.prototype.draw;

    Enemy.prototype.update = function (dt, player, time) {
      if (this.dead) return;
      if (this.kind === 'slumberMoth' || this.kind === 'dewSprite' || this.kind === 'cloudWisp') {
        if (this.stunTimer > 0) { this.stunTimer -= dt; return; }
        if (this.freezeTimer > 0) { this.freezeTimer -= dt; return; }
        const effDt = this.slowTimer > 0 ? (this.slowTimer -= dt, dt * 0.45) : dt;
        if (this.hitFlash > 0) this.hitFlash -= effDt;
        const spd = this.kind === 'slumberMoth' ? 52 : this.kind === 'dewSprite' ? 46 : 42;
        this.x += this.dir * spd * effDt;
        if (this.x < this.minX) this.dir = 1;
        if (this.x > this.maxX) this.dir = -1;
        this.y = this.baseY + Math.sin(time * 2.2 + this.id * 1.3) * 18;
        return;
      }
      return origUpdate.call(this, dt, player, time);
    };

    Enemy.prototype.draw = function (ctx, time) {
      if (this.dead) return;
      if (this.kind === 'slumberMoth' || this.kind === 'dewSprite' || this.kind === 'cloudWisp') {
        ctx.save();
        ctx.translate(this.x, this.y);
        if (this.hitFlash > 0) ctx.globalAlpha = 0.6;

        if (this.kind === 'slumberMoth') {
          const flap = Math.sin(time * 6 + this.id) * 6;
          ctx.fillStyle = 'rgba(215, 180, 255, 0.85)';
          ctx.strokeStyle = '#fff3d6';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(-12, -2 + flap * 0.4, 13, 9, -0.3, 0, Math.PI * 2);
          ctx.ellipse(12, -2 + flap * 0.4, 13, 9, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#3b2459';
          ctx.beginPath(); ctx.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
        } else if (this.kind === 'dewSprite') {
          ctx.fillStyle = 'rgba(155, 246, 255, 0.82)';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.quadraticCurveTo(14, 0, 0, 14);
          ctx.quadraticCurveTo(-14, 0, 0, -18);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#18364d';
          ctx.beginPath();
          ctx.arc(-4, 0, 2, 0, Math.PI * 2);
          ctx.arc(4, 0, 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(240, 224, 255, 0.88)';
          ctx.strokeStyle = '#c9a0ff';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(-8, 2, 10, 0, Math.PI * 2);
          ctx.arc(8, 2, 10, 0, Math.PI * 2);
          ctx.arc(0, -5, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#382259';
          ctx.beginPath();
          ctx.arc(-4, -2, 1.8, 0, Math.PI * 2);
          ctx.arc(4, -2, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }

        if (this.hp < this.maxHp) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = 'rgba(7, 5, 22, 0.82)';
          ctx.fillRect(-16, -28, 32, 4);
          ctx.fillStyle = '#ffa6d5';
          ctx.fillRect(-16, -28, 32 * (this.hp / this.maxHp), 4);
        }
        ctx.restore();
        return;
      }
      return origDraw.call(this, ctx, time);
    };
  }

  // 3. Harmonious Guardians (Gentle Speed + Luminous Spirit Art)
  const REVERIE_GUARDIANS = {
    'Lantern-Keeper Haku':            { body: '#ffd07a', rim: '#fff3d6', shape: 'lantern' },
    'Koi-Spirit Mizuki':              { body: '#9bf6ff', rim: '#ffffff', shape: 'koi' },
    'Master Teapot-Golem Cha':        { body: '#d7b4ff', rim: '#ffd07a', shape: 'teapot' },
    'Wisteria Stag-Spirit':           { body: '#ffa6d5', rim: '#e2c2ff', shape: 'stag' },
    'Crescent Owl-Spirit Noctis':     { body: '#e2c2ff', rim: '#fff3d6', shape: 'owl' },
    'Blossom-Dancer Hana':            { body: '#ff9eb5', rim: '#fff0f8', shape: 'blossom' },
    'Tidal Harpist Nerissa':          { body: '#9bf6ff', rim: '#d7b4ff', shape: 'harp' },
    'Elder Sky-Mother':               { body: '#fff3d6', rim: '#ffd07a', shape: 'wings' },
    'Night-Song Seraph':              { body: '#d7b4ff', rim: '#9bf6ff', shape: 'wings' },
    'Spirit of the Blooming World Tree': { body: '#b8f7ff', rim: '#ffd07a', shape: 'crown' }
  };

  if (typeof MiniBoss !== 'undefined') {
    const origBossUpdate = MiniBoss.prototype.update;
    const origBossDraw = MiniBoss.prototype.draw;

    MiniBoss.prototype.update = function (dt, player, game) {
      const isRev = !!REVERIE_GUARDIANS[this.name];
      if (isRev && this.stunTimer > 0) {
        this.stunTimer -= dt;
        return;
      }
      const preLen = game && game.enemyProjectiles ? game.enemyProjectiles.length : 0;
      const res = origBossUpdate.call(this, isRev ? dt * 0.72 : dt, player, game);
      if (isRev && game && game.enemyProjectiles) {
        for (let i = preLen; i < game.enemyProjectiles.length; i++) {
          const ep = game.enemyProjectiles[i];
          ep.vx *= 0.62;
          ep.vy *= 0.62;
        }
      }
      return res;
    };

    MiniBoss.prototype.draw = function (ctx, time) {
      const style = REVERIE_GUARDIANS[this.name];
      if (!style) return origBossDraw.call(this, ctx, time);
      if (this.defeated) return;
      ctx.save();
      ctx.translate(this.x, this.y + Math.sin(time * 2.4) * 6);
      if (this.hitFlash > 0) ctx.globalAlpha = 0.65;

      // Soft aura ring (flat stroke, Eco safe)
      ctx.strokeStyle = style.rim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 38 + Math.sin(time * 3.5) * 3, 0, Math.PI * 2);
      ctx.stroke();

      // Luminous spirit silhouette
      ctx.fillStyle = '#241745';
      ctx.strokeStyle = style.body;
      ctx.lineWidth = 2.6;
      if (style.shape === 'lantern') {
        ctx.beginPath(); ctx.roundRect(-22, -28, 44, 54, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = style.body;
        ctx.fillRect(-14, -14, 28, 26);
      } else if (style.shape === 'wings' || style.shape === 'owl') {
        const wFlap = Math.sin(time * 5) * 7;
        ctx.fillStyle = style.body;
        ctx.beginPath();
        ctx.moveTo(-10, -4); ctx.lineTo(-42, -18 + wFlap); ctx.lineTo(-28, 12); ctx.closePath();
        ctx.moveTo(10, -4);  ctx.lineTo(42, -18 + wFlap);  ctx.lineTo(28, 12);  ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#241745';
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (style.shape === 'crown') {
        ctx.fillStyle = '#1b2b3d';
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffd07a';
        ctx.beginPath();
        ctx.moveTo(-18, -22); ctx.lineTo(-10, -38); ctx.lineTo(0, -24);
        ctx.lineTo(10, -38); ctx.lineTo(18, -22); ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = style.body;
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      }

      // Friendly luminous eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-8, -4, 3.2, 0, Math.PI * 2);
      ctx.arc(8, -4, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
  }

  // 4. Chapter 16 Graceful Dragon Strikes
  if (typeof Chapter2Manager !== 'undefined' && Chapter2Manager.prototype.triggerDragonStrike) {
    const origStrike = Chapter2Manager.prototype.triggerDragonStrike;
    Chapter2Manager.prototype.triggerDragonStrike = function () {
      const g = this.game;
      const off = this.getActiveOffensiveDragon();
      if (!off || !['lullaby', 'lantern', 'moonbloom', 'reverie'].includes(off.def.id)) {
        return origStrike.call(this);
      }
      if (g.mode !== 'playing') return;
      if (this.strikeCooldown > 0) {
        g.showLumiHint('Dragon Strike recharging (' + Math.ceil(this.strikeCooldown) + 's)...');
        return;
      }

      const data = off.data;
      const def = off.def;
      const sx = g.dragonCompanion.x;
      const sy = g.dragonCompanion.y;
      const dmg = def.strikeDmg + (data.awakened ? 16 : 0) + data.stage;
      const baseCd = data.awakened ? 3.2 : this.strikeMaxCd;
      this.strikeCooldown = (g.ch11 && g.ch11.overdriveTimer > 0) ? baseCd * 0.5 : baseCd;
      this.usedStrike = true;
      if (g.ch16) g.ch16.usedStrike = true;

      g.audio.init();
      const target = this.findNearestTarget(sx, sy, 820);
      const baseAng = target ? Math.atan2(target.y - sy, target.x - sx) : (g.player.facing > 0 ? 0 : Math.PI);

      if (def.id === 'lullaby') {
        if (g.audio.playReverieSymphony) g.audio.playReverieSymphony();
        g.player.hp = Math.min(g.player.maxHp, g.player.hp + 2);
        for (const e of g.enemies) if (!e.dead) e.slowTimer = Math.max(e.slowTimer || 0, 5.0);
        g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
        g.addFloatingText(sx, sy - 28, 'TWILIGHT CHIME! +2 Hearts', def.color);
        for (let i = 0; i < 10; i++) {
          const a = baseAng + (i - 4.5) * 0.12;
          this.dragonProjectiles.push({
            x: sx, y: sy, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620,
            dmg: dmg, color: def.color, type: 'lullaby', pierce: true, slow: true, radius: 11.5, life: 1.7
          });
        }
      } else if (def.id === 'lantern') {
        if (g.audio.playLanternFloat) g.audio.playLanternFloat();
        g.gold += 45;
        g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
        g.addFloatingText(sx, sy - 28, 'LANTERN PARADE! +45G', def.color);
        for (let i = 0; i < 12; i++) {
          const a = baseAng + (i - 5.5) * 0.11;
          this.dragonProjectiles.push({
            x: sx, y: sy, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620,
            dmg: dmg, color: def.color, type: 'lantern', pierce: true, radius: 11.5, life: 1.7
          });
        }
      } else if (def.id === 'moonbloom') {
        if (g.audio.playReverieSymphony) g.audio.playReverieSymphony();
        g.player.shieldActive = true;
        g.player.mana = Math.min(g.player.maxMana, g.player.mana + 80);
        g.ui.updateManaOnly(g.player);
        g.addFloatingText(sx, sy - 28, 'BLOSSOM DRIFT! +80 Mana & Shield', def.color);
        for (let i = 0; i < 14; i++) {
          const a = baseAng + (i - 6.5) * 0.11;
          this.dragonProjectiles.push({
            x: sx, y: sy, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640,
            dmg: dmg, color: def.color, type: 'moonbloom', homing: true, pierce: true, radius: 10.5, life: 1.75
          });
        }
      } else {
        // Elysia — Symphony of Light
        if (g.audio.playReverieSymphony) g.audio.playReverieSymphony();
        g.player.hp = g.player.maxHp;
        g.player.mana = g.player.maxMana;
        g.player.shieldActive = true;
        for (const e of g.enemies) if (!e.dead) e.freezeTimer = Math.max(e.freezeTimer || 0, 8.0);
        g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
        g.addFloatingText(sx, sy - 34, 'SYMPHONY OF LIGHT! Full Restore & Calm', '#fff3d6');
        for (let i = 0; i < 20; i++) {
          const a = baseAng + (i - 9.5) * 0.09;
          this.dragonProjectiles.push({
            x: sx, y: sy, vx: Math.cos(a) * 680, vy: Math.sin(a) * 680,
            dmg: dmg, color: i % 3 === 0 ? '#b8f7ff' : i % 3 === 1 ? '#ffd07a' : '#ffa6d5',
            type: 'reverie', pierce: true, stun: true, slow: true, manaSteal: 28, radius: 13.5, life: 1.9
          });
        }
      }
    };
  }

  // 5. Dreamy Chapter 16 Sky Renderer (Cached Gradients / Eco Flat Fills)
  const CH16_PALETTES = {
    reverie:      ['#110926', '#2a1545', '#422252'],
    mirrorlake:   ['#071426', '#102e47', '#1a4259'],
    cloudtea:     ['#180f33', '#36215c', '#52346e'],
    wisteria:     ['#0d0924', '#24144a', '#3b1e5c'],
    conservatory: ['#081029', '#16244f', '#2c275c'],
    viaduct:      ['#1a0d2e', '#3c1e4f', '#572d59'],
    bellgarden:   ['#081726', '#143347', '#263a52'],
    sanctuary:    ['#1b0e2e', '#40204c', '#5e3254'],
    lullaby:      ['#06071c', '#151942', '#291c4d'],
    festival:     ['#140a29', '#361a4a', '#593354']
  };

  let cachedSkyKey = '';
  let cachedSkyGrad = null;
  const ambientDrifters = Array.from({ length: 16 }, function (_, i) {
    return { x: (i * 97) % 1400, y: (i * 61) % 720, r: 1.6 + (i % 3) * 0.9, p: i * 0.8 };
  });

  function drawCh16Background(g, ctx, camX, camY, w, h, t) {
    if (!g || !g.level || g.level.chapter !== 16) return;
    const zone = g.level.zone || 'reverie';
    const pal = CH16_PALETTES[zone] || CH16_PALETTES.reverie;

    ctx.save();
    if (g.graphicsLow) {
      ctx.fillStyle = pal[0];
      ctx.fillRect(0, 0, w, h * 0.45);
      ctx.fillStyle = pal[1];
      ctx.fillRect(0, h * 0.45, w, h * 0.35);
      ctx.fillStyle = pal[2];
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
    } else {
      const key = zone + ':' + h;
      if (cachedSkyKey !== key || !cachedSkyGrad) {
        cachedSkyGrad = ctx.createLinearGradient(0, 0, 0, h);
        cachedSkyGrad.addColorStop(0, pal[0]);
        cachedSkyGrad.addColorStop(0.55, pal[1]);
        cachedSkyGrad.addColorStop(1, pal[2]);
        cachedSkyKey = key;
      }
      ctx.fillStyle = cachedSkyGrad;
      ctx.fillRect(0, 0, w, h);
    }

    // Oversized dreamy pale crescent moon
    const mx = w * 0.72 - (camX * 0.03 % 180);
    const my = h * 0.22;
    ctx.fillStyle = 'rgba(255, 243, 214, 0.34)';
    ctx.beginPath(); ctx.arc(mx, my, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal[0];
    ctx.beginPath(); ctx.arc(mx + 15, my - 8, 42, 0, Math.PI * 2); ctx.fill();

    // Zone-specific serene silhouettes
    if (zone === 'wisteria') {
      ctx.fillStyle = 'rgba(180, 130, 255, 0.14)';
      for (let i = 0; i < (g.graphicsLow ? 4 : 8); i++) {
        const wx = ((i * 210 - camX * 0.14) % (w + 180) + (w + 180)) % (w + 180) - 60;
        const len = 95 + (i % 3) * 40;
        ctx.beginPath();
        ctx.moveTo(wx - 16, 0); ctx.lineTo(wx + 16, 0); ctx.lineTo(wx + Math.sin(t + i) * 6, len);
        ctx.closePath(); ctx.fill();
      }
    } else if (zone === 'lullaby') {
      ctx.strokeStyle = 'rgba(184, 247, 255, 0.08)';
      ctx.lineWidth = 22;
      ctx.beginPath();
      const step = g.graphicsLow ? 96 : 42;
      for (let x = 0; x <= w + step; x += step) {
        const y = 115 + Math.sin(x * 0.007 + t * 0.7) * 26;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else if (zone === 'festival' || zone === 'reverie') {
      // Distant rising twilight lanterns
      ctx.fillStyle = 'rgba(255, 208, 122, 0.26)';
      const count = g.graphicsLow ? 5 : 10;
      for (let i = 0; i < count; i++) {
        const lx = ((i * 170 - camX * 0.12) % (w + 120) + (w + 120)) % (w + 120) - 40;
        const ly = ((h - ((t * 14 + i * 75) % (h + 60))) + h) % h;
        ctx.fillRect(lx - 4, ly - 6, 8, 11);
      }
    } else if (zone === 'mirrorlake') {
      ctx.fillStyle = 'rgba(155, 246, 255, 0.08)';
      for (let i = 0; i < 4; i++) {
        const ry = h * 0.78 + i * 16;
        ctx.fillRect(0, ry, w, 2);
      }
    }

    // Soft drifting petals / fireflies
    const maxDr = g.graphicsLow ? 6 : ambientDrifters.length;
    ctx.fillStyle = zone === 'viaduct' ? 'rgba(255, 166, 213, 0.30)' : 'rgba(255, 243, 214, 0.24)';
    for (let i = 0; i < maxDr; i++) {
      const d = ambientDrifters[i];
      const px = ((d.x + t * 18 - camX * 0.18) % w + w) % w;
      const py = ((d.y + Math.sin(t + d.p) * 18 + t * 10) % h + h) % h;
      ctx.beginPath(); ctx.arc(px, py, d.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 6. Chapter 16 Manager (Sky-Lantern Updrafts + Level 58 Intro Tutorial)
  class Chapter16Manager {
    constructor(game) {
      this.game = game;
      this.lanternCd = 0;
      this.triggeredLanterns = new Set();
      this.tutStep = 0;
      this.tutDone = false;
      this.tutTotal = 6;
      this.usedLantern = false;
      this.usedStrike = false;
      this.lastTutKey = '';
    }

    resetTutorial() {
      this.tutStep = 0;
      this.tutDone = false;
      this.usedLantern = false;
      this.usedStrike = false;
      this.lastTutKey = '';
    }

    skipTutorial() {
      this.tutStep = this.tutTotal;
      this.tutDone = true;
      this.lastTutKey = '';
      const hud = document.getElementById('tut-hud');
      if (hud) hud.classList.remove('visible');
      this.game.saveProgress();
    }

    update(dt) {
      const g = this.game;
      if (this.lanternCd > 0) this.lanternCd = Math.max(0, this.lanternCd - dt);

      if (g.mode === 'playing' && g.level && g.level.skyLanterns && this.lanternCd <= 0) {
        for (let i = 0; i < g.level.skyLanterns.length; i++) {
          const sl = g.level.skyLanterns[i];
          if (Math.hypot(g.player.x - sl.x, (g.player.y - 22) - sl.y) < 44) {
            this.lanternCd = 0.45;
            this.usedLantern = true;
            g.player.vx = sl.vx || 380;
            g.player.vy = sl.vy || -620;
            g.player.onGround = false;
            g.player.jumpsLeft = g.doubleJumpUnlocked ? 2 : 1;
            g.player.invuln = Math.max(g.player.invuln, 0.5);
            g.player.hp = Math.min(g.player.maxHp, g.player.hp + 1);
            g.player.mana = Math.min(g.player.maxMana, g.player.mana + 20);
            if (g.audio && g.audio.playLanternFloat) g.audio.playLanternFloat();

            let msg = 'Sky-Lantern Lift! +1 Heart & +20 Mana';
            if (!this.triggeredLanterns.has(sl.id)) {
              this.triggeredLanterns.add(sl.id);
              g.gold += 30;
              msg = 'Sky-Lantern Lift! +1 Heart & +30G';
            }
            g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
            g.addFloatingText(sl.x, sl.y - 44, msg, '#ffd07a');
            const n = g.graphicsLow ? 3 : 5;
            for (let k = 0; k < n; k++) {
              const a = (k / n) * Math.PI * 2;
              g.spawnParticle({ x: sl.x, y: sl.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 20, r: 2.4, color: k % 2 === 0 ? '#ffd07a' : '#e2c2ff', life: 0.45 });
            }
          }
        }
      }

      this.updateTutorial();
    }

    updateTutorial() {
      const g = this.game;
      if (this.tutDone || (g.tutorial && !g.tutorial.done)) return;
      if (!g.level || g.level.chapter !== 16 || g.level.id !== 'level58') return;
      if (g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') return;

      const ch16Ids = ['lullaby', 'lantern', 'moonbloom', 'reverie'];
      const hasEgg = g.eggs.some(function (e) { return ch16Ids.includes(e.type); });
      const hasDragon = g.dragons.some(function (d) { return ch16Ids.includes(d.type); });
      const active = g.getActiveDragon();
      const activeCh16 = !!(active && ch16Ids.includes(active.type));

      if (this.tutStep === 0 && (g.ingredients.moonblossom || 0) > 0) this.advanceTut(1);
      else if (this.tutStep === 1 && this.usedLantern) this.advanceTut(2);
      else if (this.tutStep === 2 && (hasEgg || hasDragon)) this.advanceTut(3);
      else if (this.tutStep === 3 && hasDragon) this.advanceTut(4);
      else if (this.tutStep === 4 && activeCh16) this.advanceTut(5);
      else if (this.tutStep === 5 && this.usedStrike) this.advanceTut(6);

      if (this.tutDone) return;

      if (this.tutStep === 3 && hasEgg && !hasDragon) {
        const egg = g.eggs.find(function (e) { return ch16Ids.includes(e.type); });
        const pot = DRAGON_TYPES[egg.type].hatchPotion;
        if (!(g.potions[pot] > 0)) g.potions[pot] = 1;
      }

      const touch = document.body.classList.contains('is-touch');
      const key = this.tutStep + ':' + (touch ? 1 : 0) + ':' + g.mode;
      if (this.lastTutKey === key) return;
      this.lastTutKey = key;

      const steps = [
        { action: 'Collect a Moonblossom Petal ahead', goal: 'Ch.16 Epilogue Ingredient for Reverie teas' },
        { action: 'Jump into the warm Sky-Lantern', goal: 'Floats you skyward, +1 Heart & +20 Mana!' },
        { action: 'Claim the Lullaby Dragon Egg on the terrace', goal: 'Seren plays calming chimes & heals +2 Hearts!' },
        { action: 'Open Hatchery [H] & hatch Seren', goal: 'Starter Lullaby Tea ready in your satchel!' },
        { action: 'Equip Seren in "My Dragons"', goal: 'Unlocks Twilight Chime Strike!' },
        { action: touch ? 'Tap 🐉 to play Twilight Chime!' : 'Press [X] to play Twilight Chime!', goal: 'Graceful chime volley + heals +2 Hearts!' }
      ];
      const cur = steps[this.tutStep];
      if (!cur) return;

      const hud = document.getElementById('tut-hud');
      if (hud) {
        hud.classList.add('visible');
        const stepEl = document.getElementById('tut-hud-step');
        const actEl = document.getElementById('tut-hud-action');
        const goalEl = document.getElementById('tut-hud-goal');
        if (stepEl) stepEl.textContent = 'CH16 ' + (this.tutStep + 1) + '/' + this.tutTotal;
        if (actEl) actEl.innerHTML = String(cur.action).replace(/\[([^\]]+)\]/g, '<span class="tut-kbd">$1</span>');
        if (goalEl) goalEl.textContent = cur.goal;
        const wrap = document.getElementById('tut-hud-pips');
        if (wrap) {
          if (wrap.childElementCount !== this.tutTotal) {
            wrap.innerHTML = Array.from({ length: this.tutTotal }, function () { return '<span class="tut-pip"></span>'; }).join('');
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
      this.lastTutKey = '';
      if (this.game.audio && this.game.audio.playChimeNote) this.game.audio.playChimeNote(523.25 + next * 55);
      if (this.tutStep >= this.tutTotal) {
        this.tutDone = true;
        if (this.game.audio && this.game.audio.playReverieSymphony) this.game.audio.playReverieSymphony();
        this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Starlight Reverie Basics Mastered!', '#ffd07a');
        if (this.game.tutorial) this.game.tutorial.hideUI();
        this.game.saveProgress();
      }
    }

    drawWorldObjects(ctx, t) {
      const g = this.game;
      if (!g.level || !g.level.skyLanterns) return;
      const camX = g.camera ? g.camera.x : 0;
      const viewL = camX - 160;
      const viewR = camX + (g.viewW || 1280) + 160;

      for (let i = 0; i < g.level.skyLanterns.length; i++) {
        const sl = g.level.skyLanterns[i];
        if (sl.x < viewL || sl.x > viewR) continue;
        const bob = Math.sin(t * 2.6 + sl.x * 0.02) * 5;
        ctx.save();
        ctx.translate(sl.x, sl.y + bob);
        // Warm paper lantern silhouette (flat Eco draw)
        ctx.fillStyle = 'rgba(255, 208, 122, 0.22)';
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3b201e';
        ctx.strokeStyle = '#ffd07a';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-13, -18, 26, 32, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff3d6';
        ctx.fillRect(-8, -10, 16, 16);
        // Gentle rising chevron
        ctx.strokeStyle = '#e2c2ff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-6, -24); ctx.lineTo(0, -30); ctx.lineTo(6, -24);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawTutorialWorld(ctx, camX, camY, w, h, t) {
      const g = this.game;
      if (this.tutDone || !g.level || g.level.id !== 'level58' || g.mode !== 'playing') return;
      let tx = null, ty = null, lbl = '';
      if (this.tutStep === 0) { tx = 310; ty = 582; lbl = 'Moonblossom'; }
      else if (this.tutStep === 1) { tx = 485; ty = 535; lbl = 'Sky-Lantern'; }
      else if (this.tutStep === 2) { tx = 525; ty = 328; lbl = 'Lullaby Egg'; }
      if (tx === null) return;
      const sx = tx - camX;
      const sy = ty - camY;
      if (sx > -40 && sx < w + 40) {
        const pulse = 22 + Math.sin(t * 4.5) * 4;
        ctx.save();
        ctx.strokeStyle = '#ffd07a';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(sx, sy, pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '800 10px "Trebuchet MS", sans-serif';
        ctx.fillStyle = '#fff3d6';
        ctx.textAlign = 'center';
        ctx.fillText(lbl.toUpperCase(), sx, sy - 30);
        ctx.restore();
      }
    }
  }

  window.Chapter16Manager = Chapter16Manager;

  // 7. Safe Hooks onto Game.prototype & BiomeVariety (Zero edits to js/game.js)
  let liveGame = null;
  function ensureCh16(g) {
    if (!g.ch16) g.ch16 = new Chapter16Manager(g);
    liveGame = g;
    return g.ch16;
  }

  if (typeof Game !== 'undefined' && Game.prototype) {
    const origUpdate = Game.prototype.update;
    Game.prototype.update = function (dt) {
      const mgr = ensureCh16(this);
      const res = origUpdate.apply(this, arguments);
      mgr.update(typeof dt === 'number' ? Math.min(dt, 0.05) : 0.016);
      return res;
    };

    const origDrink = Game.prototype.drinkPotion;
    Game.prototype.drinkPotion = function (potionId) {
      const had = (this.potions && this.potions[potionId] > 0);
      const res = origDrink.apply(this, arguments);
      if (!had || !this.player) return res;
      if (potionId === 'lullabyTea') {
        this.player.hp = this.player.maxHp;
        this.player.buffs.featherfall = Math.max(this.player.buffs.featherfall || 0, 60);
      } else if (potionId === 'lanternNectar') {
        this.player.buffs.speed = Math.max(this.player.buffs.speed || 0, 60);
        this.player.buffs.glow = Math.max(this.player.buffs.glow || 0, 60);
        this.gold = (this.gold || 0) + 25;
      } else if (potionId === 'moonbloomElixir') {
        this.player.mana = this.player.maxMana;
        this.player.shieldActive = true;
        if (this.ch3) this.ch3.timeDilation = Math.max(this.ch3.timeDilation || 0, 20);
      } else if (potionId === 'reverieAmbrosia') {
        this.player.hp = this.player.maxHp;
        this.player.mana = this.player.maxMana;
        this.player.invuln = Math.max(this.player.invuln || 0, 40);
        if (this.ch11) this.ch11.overdriveTimer = Math.max(this.ch11.overdriveTimer || 0, 75);
        if (this.ch2) this.ch2.strikeCooldown = 0;
      } else {
        return res;
      }
      if (this.ui && this.ui.syncHUD) this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
      return res;
    };

    const origSave = Game.prototype.saveProgress;
    Game.prototype.saveProgress = function () {
      const res = origSave.apply(this, arguments);
      try {
        if (this.ch16) {
          localStorage.setItem('hatchery_ch16_tut_v1', JSON.stringify({
            step: this.ch16.tutStep, done: this.ch16.tutDone
          }));
        }
      } catch (_) {}
      return res;
    };

    const origRestore = Game.prototype.restoreProgress;
    Game.prototype.restoreProgress = function () {
      const mgr = ensureCh16(this);
      const res = origRestore.apply(this, arguments);
      try {
        if (this.clearedLevels && this.clearedLevels.includes('level57') && !this.unlockedLevels.includes('level58')) {
          this.unlockedLevels.push('level58');
        }
        const raw = localStorage.getItem('hatchery_ch16_tut_v1');
        if (raw) {
          const sv = JSON.parse(raw);
          if (typeof sv.step === 'number') mgr.tutStep = sv.step;
          mgr.tutDone = !!sv.done;
        }
      } catch (_) {}
      return res;
    };

    const origVictory = Game.prototype.showVictoryOverlay;
    Game.prototype.showVictoryOverlay = function () {
      const res = origVictory.apply(this, arguments);
      const ref = document.getElementById('btn-victory-ch15');
      let btn = document.getElementById('btn-victory-ch16');
      if (!btn && ref && ref.parentNode) {
        btn = document.createElement('button');
        btn.id = 'btn-victory-ch16';
        btn.className = 'neon-btn small lime';
        btn.textContent = 'Enter Ch.16: Starlight Reverie!';
        ref.parentNode.insertBefore(btn, ref.nextSibling);
        btn.addEventListener('click', () => {
          if (liveGame) liveGame.travelToLevel('level58');
        });
      }
      if (btn) {
        btn.hidden = !this.unlockedLevels.includes('level58') || (this.level && this.level.chapter >= 16);
      }
      return res;
    };
  }

  // Hook into BiomeVariety background & world passes
  if (window.BiomeVariety) {
    const origBg = window.BiomeVariety.drawBackground;
    window.BiomeVariety.drawBackground = function (g, ctx, camX, camY, w, h, t) {
      if (g && g.level && g.level.chapter === 16) {
        drawCh16Background(g, ctx, camX, camY, w, h, t);
        return;
      }
      if (origBg) origBg.call(this, g, ctx, camX, camY, w, h, t);
    };

    const origWorld = window.BiomeVariety.drawWorld;
    window.BiomeVariety.drawWorld = function (g, ctx, t) {
      if (origWorld) origWorld.call(this, g, ctx, t);
      if (g && g.ch16) g.ch16.drawWorldObjects(ctx, t);
    };

    const origOver = window.BiomeVariety.drawOverlay;
    window.BiomeVariety.drawOverlay = function (g, ctx, w, h, t) {
      if (origOver) origOver.call(this, g, ctx, w, h, t);
      if (g && g.ch16) g.ch16.drawTutorialWorld(ctx, g.camera ? g.camera.x : 0, g.camera ? g.camera.y : 0, w, h, t);
    };
  }

  // Ensure Skip Tutorial skips Ch.16 intro tutorial cleanly too
  document.addEventListener('click', function (e) {
    const skip = e.target && e.target.closest && e.target.closest('#tut-hud button, #btn-skip-tut');
    if (skip && liveGame && liveGame.ch16) {
      liveGame.ch16.skipTutorial();
    }
  }, true);
})();
