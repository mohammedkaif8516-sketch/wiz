'use strict';

// =========================================================================
// 5 WING FLIGHT POTIONS: VISIBLE WINGS, DOUBLE-TAP SOAR & HOVER,
// DOUBLE-TAP [E] TO DESCEND (REPEATABLE) & UNIQUE AIRBORNE PERKS
// Durations: 28s, 32s, 35s, 38s, 39s
// =========================================================================

(function initWingPotions() {
  const WING_DEFS = {
    emberwingDraught: {
      id: 'emberwingDraught',
      name: 'Emberwing Draught',
      color: '#ff7b29',
      secondary: '#ffd54a',
      glow: '#ff3d00',
      duration: 28,
      style: 'flame',
      ingredients: ['fireBlossom', 'stormFeather', 'moonDew'],
      desc: '28s Fiery Wings! 2x Jump to soar & hover high, 2x E to land. Faster air speed + ember sparks.'
    },
    sylvanMothTonic: {
      id: 'sylvanMothTonic',
      name: 'Sylvan Moth Tonic',
      color: '#52e57b',
      secondary: '#d4ff8a',
      glow: '#2ecc71',
      duration: 32,
      style: 'moth',
      ingredients: ['glowmoss', 'stormFeather', 'moonDew'],
      desc: '32s Emerald Moth Wings! 2x Jump to soar & hover high, 2x E to land. Air loot magnet.'
    },
    frostcrystalPinion: {
      id: 'frostcrystalPinion',
      name: 'Frostcrystal Pinion Brew',
      color: '#6ce8ff',
      secondary: '#e0fbff',
      glow: '#00bcd4',
      duration: 35,
      style: 'crystal',
      ingredients: ['frostPetal', 'stormFeather', 'moonDew'],
      desc: '35s Crystal Wings! 2x Jump to soar & hover high, 2x E to land. Grants Frost Shield on takeoff.'
    },
    nightveilWingNectar: {
      id: 'nightveilWingNectar',
      name: 'Nightveil Wing Nectar',
      color: '#a855f7',
      secondary: '#f472b6',
      glow: '#7c3aed',
      duration: 38,
      style: 'astral',
      ingredients: ['glowmoss', 'frostPetal', 'stormFeather'],
      desc: '38s Royal Violet Wings! 2x Jump to soar & hover high, 2x E to land. Higher soar & phase grace.'
    },
    seraphimSunburstElixir: {
      id: 'seraphimSunburstElixir',
      name: 'Seraphim Sunburst Elixir',
      color: '#ffd54a',
      secondary: '#fff9e6',
      glow: '#ffb300',
      duration: 39,
      style: 'seraph',
      ingredients: ['dragonScale', 'stormFeather', 'moonDew'],
      desc: '39s Radiant Gold Wings! 2x Jump to soar & hover high, 2x E to land. Boosted Mana regen in air.'
    }
  };

  // Register all 5 wing potions into POTION_RECIPES (works in Cauldron, Satchel, Grimoire & Lyra)
  if (typeof POTION_RECIPES !== 'undefined' && Array.isArray(POTION_RECIPES)) {
    for (const def of Object.values(WING_DEFS)) {
      if (!POTION_RECIPES.some(r => r.id === def.id)) {
        POTION_RECIPES.push({
          id: def.id,
          name: def.name,
          color: def.color,
          ingredients: def.ingredients,
          desc: def.desc
        });
      }
    }
  }

  const DOUBLE_TAP_MS = 380;

  const WingPotions = {
    defs: WING_DEFS,
    activeId: null,
    timer: 0,
    maxTimer: 0,
    state: 'ground', // 'ground' | 'ascending' | 'hovering' | 'descending'
    ascendTimer: 0,
    hoverY: 220,
    lastJumpTap: 0,
    lastETap: 0,
    sparkTimer: 0,
    liveGame: null,

    isActive() {
      return !!(this.activeId && this.timer > 0);
    },

    getDef() {
      return this.activeId ? WING_DEFS[this.activeId] : null;
    },

    activate(g, potionId) {
      const def = WING_DEFS[potionId];
      if (!def) return false;
      this.activeId = potionId;
      this.timer = def.duration;
      this.maxTimer = def.duration;
      this.state = 'ground';
      this.ascendTimer = 0;

      if (def.id === 'frostcrystalPinion' && g.player) {
        g.player.shieldActive = true;
      }
      if (def.id === 'nightveilWingNectar' && g.player) {
        g.player.invuln = Math.max(g.player.invuln || 0, 2.0);
      }

      if (g.showLumiHint) {
        g.showLumiHint(def.name + ' (' + def.duration + 's)! Double-tap Jump to soar & hover, double-tap E to descend.');
      }
      return true;
    },

    triggerSoar(g) {
      if (!this.isActive() || !g || !g.player || g.mode !== 'playing') return;
      const p = g.player;
      const def = this.getDef();

      // Launch high into the air and lock hover at peak
      this.state = 'ascending';
      this.ascendTimer = def && def.id === 'nightveilWingNectar' ? 0.42 : 0.36;
      const launchHeight = def && def.id === 'nightveilWingNectar' ? 275 : 240;
      const minCeiling = 95;
      this.hoverY = Math.max(minCeiling, p.y - launchHeight);
      p.onGround = false;
      p.vy = -760;

      if (def && def.id === 'frostcrystalPinion') {
        p.shieldActive = true;
      }

      if (g.audio && g.audio.playJump) g.audio.playJump();
      if (g.addFloatingText) g.addFloatingText(p.x, p.y - 58, '✦ SOAR!', def ? def.color : '#ffd54a');

      for (let i = 0; i < 12; i++) {
        if (g.spawnParticle) {
          const ang = (i / 12) * Math.PI * 2;
          g.spawnParticle({
            x: p.x, y: p.y - 20,
            vx: Math.cos(ang) * 105,
            vy: Math.sin(ang) * 60 + 30,
            r: 2.8,
            color: i % 2 === 0 ? def.color : def.secondary,
            life: 0.55
          });
        }
      }
    },

    triggerDescend(g) {
      if (!this.isActive() || !g || !g.player || g.mode !== 'playing') return;
      if (this.state !== 'hovering' && this.state !== 'ascending') return;
      const p = g.player;
      const def = this.getDef();

      this.state = 'descending';
      p.vy = 220;

      if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
      if (g.addFloatingText) g.addFloatingText(p.x, p.y - 52, '↓ DESCEND', def ? def.secondary : '#7cf7ff');
    },

    onJumpTap(g) {
      if (!this.isActive() || !g || g.mode !== 'playing') return;
      const now = performance.now();
      if (now - this.lastJumpTap <= DOUBLE_TAP_MS) {
        this.lastJumpTap = 0;
        this.triggerSoar(g);
      } else {
        this.lastJumpTap = now;
      }
    },

    onETap(g) {
      if (!this.isActive() || !g || g.mode !== 'playing') return;
      if (this.state !== 'hovering' && this.state !== 'ascending') {
        this.lastETap = 0;
        return;
      }
      const now = performance.now();
      if (now - this.lastETap <= DOUBLE_TAP_MS) {
        this.lastETap = 0;
        this.triggerDescend(g);
      } else {
        this.lastETap = now;
      }
    },

    update(g, dt) {
      this.liveGame = g;
      if (!this.isActive()) {
        this.syncBuffPill(false);
        return;
      }
      if (g.mode !== 'playing') return;

      const p = g.player;
      const def = this.getDef();
      this.timer = Math.max(0, this.timer - dt);

      if (this.timer <= 0) {
        this.activeId = null;
        this.state = 'ground';
        this.syncBuffPill(false);
        if (g.addFloatingText && p) g.addFloatingText(p.x, p.y - 56, 'Wings Faded', '#cfe8ff');
        return;
      }

      if (!p) return;

      // Flight State Machine
      if (this.state === 'ascending') {
        this.ascendTimer -= dt;
        p.vy = Math.min(p.vy, -620);
        if (p.y <= this.hoverY || this.ascendTimer <= 0) {
          p.y = Math.max(90, Math.min(p.y, this.hoverY));
          p.vy = 0;
          this.state = 'hovering';
        }
      } else if (this.state === 'hovering') {
        // Keep wizard locked high in the air with a gentle wingbeat bob
        const t = g.time || 0;
        p.vy = 0;
        p.onGround = false;
        p.y = this.hoverY + Math.sin(t * 4.2) * 4.5;

        // Horizontal air control boost for Emberwing
        if (def.id === 'emberwingDraught' && Math.abs(p.vx) > 20) {
          p.x += Math.sign(p.vx) * 65 * dt;
        }
      } else if (this.state === 'descending') {
        if (p.onGround) {
          this.state = 'ground';
        } else {
          // Smooth controlled descent
          p.vy = Math.min(p.vy + 520 * dt, 440);
        }
      } else {
        if (p.onGround) this.state = 'ground';
      }

      // Unique Airborne Perks
      const airborne = this.state === 'hovering' || this.state === 'ascending' || !p.onGround;
      if (airborne) {
        if (def.id === 'seraphimSunburstElixir') {
          p.mana = Math.min(p.maxMana || 100, (p.mana || 0) + 18 * dt);
        }
        if (def.id === 'sylvanMothTonic' && Array.isArray(g.collectibles)) {
          for (const c of g.collectibles) {
            if (!c.collected && (c.kind === 'gold' || c.kind === 'ingredient')) {
              const dist = Math.hypot(p.x - c.x, (p.y - 24) - c.y);
              if (dist < 220) {
                c.x += (p.x - c.x) * Math.min(1, dt * 6);
                c.y += ((p.y - 24) - c.y) * Math.min(1, dt * 6);
              }
            }
          }
        }
        if (def.id === 'emberwingDraught') {
          this.sparkTimer -= dt;
          if (this.sparkTimer <= 0) {
            this.sparkTimer = 0.25;
            if (g.spawnParticle) {
              g.spawnParticle({
                x: p.x + (Math.random() - 0.5) * 24,
                y: p.y - 10,
                vx: (Math.random() - 0.5) * 35,
                vy: 110 + Math.random() * 50,
                r: 2.6,
                color: Math.random() > 0.5 ? def.color : def.secondary,
                life: 0.45
              });
            }
            // Singe enemies directly underneath
            if (Array.isArray(g.enemies)) {
              for (const e of g.enemies) {
                if (!e.dead && Math.abs(e.x - p.x) < 42 && e.y > p.y && e.y - p.y < 180) {
                  e.hp -= 0.45;
                  e.hitFlash = 0.12;
                  if (e.hp <= 0) e.dead = true;
                }
              }
            }
          }
        }
      }

      // Wing trail particles
      if (Math.random() < (airborne ? 0.35 : 0.12) && g.spawnParticle) {
        g.spawnParticle({
          x: p.x + (Math.random() - 0.5) * 34,
          y: p.y - 26 + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 24,
          vy: 15 + Math.random() * 25,
          r: 2.0,
          color: Math.random() > 0.45 ? def.color : def.secondary,
          life: 0.4
        });
      }

      this.syncBuffPill(true);
    },

    syncBuffPill(show) {
      const bar = document.getElementById('buffs-bar');
      if (!bar) return;
      let pill = document.getElementById('wing-buff-pill');
      if (!show || !this.isActive()) {
        if (pill) pill.remove();
        return;
      }
      const def = this.getDef();
      if (!pill) {
        pill = document.createElement('div');
        pill.id = 'wing-buff-pill';
        pill.className = 'buff-pill';
        pill.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;background:rgba(13,10,42,0.88);backdrop-filter:blur(6px);';
        bar.appendChild(pill);
      }
      const sec = Math.ceil(this.timer);
      const lowWarn = this.timer <= 4;
      const hint = (this.state === 'hovering' || this.state === 'ascending') ? '2×E: Land' : '2×Jump: Soar';
      pill.style.border = '1.5px solid ' + (lowWarn ? '#ff5277' : def.color);
      pill.style.color = lowWarn ? '#ffb3c1' : def.secondary;
      pill.textContent = '🪽 ' + def.name + ' ' + sec + 's • ' + hint;
    },

    drawWings(ctx, player, t) {
      if (!this.isActive() || !player) return;
      const def = this.getDef();
      if (!def) return;

      // Flicker warning in final 4 seconds
      if (this.timer <= 4 && Math.floor(t * 10) % 2 === 0) return;

      const scale = typeof player.getScale === 'function' ? player.getScale() : 1;
      const airborne = this.state === 'hovering' || this.state === 'ascending' || !player.onGround;
      const flapSpeed = this.state === 'ascending' ? 18 : (airborne ? 9.5 : 3.2);
      const flapAmp = this.state === 'ascending' ? 0.55 : (airborne ? 0.36 : 0.12);
      const flap = Math.sin(t * flapSpeed) * flapAmp;

      ctx.save();
      ctx.translate(player.x, player.y - 26 * scale);
      ctx.scale(scale, scale);

      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(-0.18 + flap);

        // Soft wing aura
        ctx.fillStyle = def.glow;
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.ellipse(22, -4, 24, 13, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.92;

        if (def.style === 'moth') {
          // Broad translucent moth wings (upper + lower lobe)
          ctx.fillStyle = def.color;
          ctx.strokeStyle = def.secondary;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(4, 0);
          ctx.bezierCurveTo(18, -26, 44, -22, 40, -2);
          ctx.bezierCurveTo(36, 8, 16, 8, 4, 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(4, 3);
          ctx.bezierCurveTo(18, 8, 30, 18, 22, 22);
          ctx.bezierCurveTo(12, 22, 6, 12, 4, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (def.style === 'crystal') {
          // Sharp faceted ice-crystal pinions
          ctx.fillStyle = def.color;
          ctx.strokeStyle = def.secondary;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(3, 0);
          ctx.lineTo(22, -22);
          ctx.lineTo(44, -14);
          ctx.lineTo(34, -2);
          ctx.lineTo(40, 6);
          ctx.lineTo(18, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (def.style === 'astral') {
          // Sleek crescent-tipped royal violet wings with starlight dots
          ctx.fillStyle = def.color;
          ctx.strokeStyle = def.secondary;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(4, 2);
          ctx.quadraticCurveTo(22, -26, 46, -16);
          ctx.quadraticCurveTo(32, -4, 36, 6);
          ctx.quadraticCurveTo(20, 4, 4, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(20, -9, 1.8, 0, Math.PI * 2);
          ctx.arc(31, -11, 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Flame / Seraph layered feathered wings
          ctx.fillStyle = def.color;
          ctx.strokeStyle = def.secondary;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(3, 2);
          ctx.quadraticCurveTo(18, -28, 46, -18);
          ctx.lineTo(36, -6);
          ctx.lineTo(42, 0);
          ctx.lineTo(30, 6);
          ctx.lineTo(34, 12);
          ctx.quadraticCurveTo(16, 12, 3, 7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Inner bright feather highlight
          ctx.fillStyle = def.secondary;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.moveTo(6, 2);
          ctx.quadraticCurveTo(18, -14, 32, -10);
          ctx.quadraticCurveTo(20, 0, 6, 4);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      });

      ctx.restore();
    }
  };

  window.WingPotions = WingPotions;

  // 1. Hook Game.prototype.drinkPotion
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.drinkPotion === 'function') {
    const origDrink = Game.prototype.drinkPotion;
    Game.prototype.drinkPotion = function (potionId) {
      const def = WING_DEFS[potionId];
      if (def) {
        if (!this.potions[potionId] || this.potions[potionId] <= 0) return;
        this.potions[potionId]--;
        this.audio.init();
        if (this.audio.playDrink) this.audio.playDrink();
        WingPotions.activate(this, potionId);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          this.spawnParticle({
            x: this.player.x, y: this.player.y - 24,
            vx: Math.cos(a) * 95, vy: Math.sin(a) * 95 - 20,
            r: 2.8, color: def.color, life: 0.6
          });
        }
        this.addFloatingText(this.player.x, this.player.y - 56, def.name + ' (' + def.duration + 's)!', def.color);
        this.ui.syncHUD(this.player, this.gold, this.diamonds, this.level.name, this.getActiveDragon());
        this.saveProgress();
        this.closePotionModal();
        return;
      }
      return origDrink.apply(this, arguments);
    };
  }

  // 2. Hook Game.prototype.update
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.update === 'function') {
    const origUpdate = Game.prototype.update;
    Game.prototype.update = function (dt) {
      const res = origUpdate.apply(this, arguments);
      WingPotions.update(this, typeof dt === 'number' ? Math.min(dt, 0.05) : 0.016);
      return res;
    };
  }

  // 3. Hook Player.prototype.draw so wings render cleanly behind the wizard
  if (typeof Player !== 'undefined' && Player.prototype && typeof Player.prototype.draw === 'function') {
    const origPlayerDraw = Player.prototype.draw;
    Player.prototype.draw = function (ctx, t) {
      WingPotions.drawWings(ctx, this, t || 0);
      return origPlayerDraw.apply(this, arguments);
    };
  }

  // 4. Desktop Keyboard Double-Tap Listeners (Jump & E)
  window.addEventListener('keydown', (e) => {
    if (e.repeat || !WingPotions.liveGame) return;
    if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
      WingPotions.onJumpTap(WingPotions.liveGame);
    } else if (e.code === 'KeyE') {
      WingPotions.onETap(WingPotions.liveGame);
    }
  });

  // 5. Mobile Touch Double-Tap Listeners (#touch-jump & #touch-interact)
  document.addEventListener('pointerdown', (e) => {
    if (!WingPotions.liveGame || !e.target || !e.target.closest) return;
    if (e.target.closest('#touch-jump')) {
      WingPotions.onJumpTap(WingPotions.liveGame);
    } else if (e.target.closest('#touch-interact')) {
      WingPotions.onETap(WingPotions.liveGame);
    }
  }, true);
})();
