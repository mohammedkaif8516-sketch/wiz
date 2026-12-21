'use strict';

// =========================================================================
// VISUAL INTERACTIVE ANIMATED TUTORIAL ("Go There -> Click This -> Achieve That")
// =========================================================================
class InteractiveTutorial {
  constructor(game) {
    this.game = game;
    this.step = 0;
    this.done = false;
    this.brewedOnce = false;
    this.viewedDragonsTab = false;
    this.celebrateTimer = 0;
    this.totalSteps = 12;
  }

  reset() {
    this.step = 0;
    this.done = false;
    this.brewedOnce = false;
    this.viewedDragonsTab = false;
    this.celebrateTimer = 0;
    this.update(0);
  }

  skip() {
    this.step = this.totalSteps;
    this.done = true;
    this.hideUI();
    this.game.saveProgress();
  }

  onPotionBrewed() {
    this.brewedOnce = true;
  }

  hideUI() {
    const hud = document.getElementById('tut-hud');
    const ptr = document.getElementById('tut-pointer');
    if (hud) hud.classList.remove('visible');
    if (ptr) ptr.classList.remove('visible');
    document.querySelectorAll('.tut-spotlight').forEach(el => el.classList.remove('tut-spotlight'));
  }

  // Prevent tutorial soft-locks if player spent starter resources early
  ensureStepResources() {
    const g = this.game;
    if (this.step === 5 && g.gold < 5 && g.livingTrees.every(t => t.stage === 0)) {
      g.gold = 5;
      g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon());
    }
    if (this.step === 7 && g.dragons.length === 0) {
      if (g.eggs.length === 0) g.eggs.push({ id: 'egg_tut_' + Date.now(), type: 'forest' });
      const egg = g.eggs[g.selectedEggIdx] || g.eggs[0];
      const dt = DRAGON_TYPES[egg.type];
      if (dt && !(g.potions[dt.hatchPotion] > 0)) {
        g.potions[dt.hatchPotion] = 1;
        g.renderHatcheryModal();
      }
    }
    if (this.step === 11 && !this.brewedOnce) {
      const totalHerbs = Object.values(g.ingredients).reduce((a, b) => a + (b || 0), 0);
      if (totalHerbs < 2 && g.cauldronSlots.length < 2) {
        g.ingredients.glowmoss = Math.max(g.ingredients.glowmoss || 0, 1);
        g.ingredients.moonDew = Math.max(g.ingredients.moonDew || 0, 1);
        if (g.mode === 'potion') g.renderPotionModal();
      }
    }
  }

  getWorldTarget() {
    const g = this.game;
    if (this.done || g.mode !== 'playing' || g.level.id !== 'level1') return null;

    if (this.step === 3) {
      return { x: NPC_DEFS.oakhart.x, y: NPC_DEFS.oakhart.y - 36, label: 'Elder Oakhart' };
    }
    if (this.step === 5) {
      const plot = g.livingTrees.find(t => t.stage === 0) || g.livingTrees[0];
      return { x: plot.x, y: plot.y - 20, label: 'Glowing Soil Mound' };
    }
    if (this.step === 9 && g.level.climbables && g.level.climbables[0]) {
      const cl = g.level.climbables[0];
      return { x: cl.x + cl.w / 2, y: cl.y + cl.h - 46, label: 'Glowing Vine' };
    }
    if (this.step === 10 && g.level.witchHut) {
      return { x: g.level.witchHut.cauldronX, y: g.level.witchHut.cauldronY - 22, label: "Witch's Cauldron" };
    }
    return null;
  }

  getStepConfig() {
    const g = this.game;
    const touch = document.body.classList.contains('is-touch');

    switch (this.step) {
      case 0:
        return {
          action: touch ? 'Hold ← or → to walk' : 'Press [A] or [D] to walk',
          goal: 'Explore Rootbound Village',
          selector: '#touch-right'
        };
      case 1:
        return {
          action: touch ? 'Tap ↑ to jump' : 'Press [SPACE] to jump',
          goal: 'Leap onto mossy ledges',
          selector: '#touch-jump'
        };
      case 2:
        return {
          action: touch ? 'Tap ✦ to cast Light Bolt' : 'Press [F] to cast Light Bolt',
          goal: 'Defend against forest foes',
          selector: '#touch-cast'
        };
      case 3: {
        const near = Math.hypot(g.player.x - NPC_DEFS.oakhart.x, g.player.y - NPC_DEFS.oakhart.y) < 68;
        return {
          action: near
            ? (touch ? 'Tap E to talk to Elder Oakhart' : 'Press [E] to talk to Elder Oakhart')
            : 'Walk to Elder Oakhart (follow the gold arrow)',
          goal: 'Get your first village quest',
          selector: near ? '#touch-interact' : (g.player.x < NPC_DEFS.oakhart.x ? '#touch-right' : '#touch-left')
        };
      }
      case 4: {
        const acceptBtn = document.querySelector('#dialogue-actions .neon-btn.lime');
        return {
          action: acceptBtn ? 'Click "Accept: Awaken Saplings"' : 'Tap dialogue to continue',
          goal: 'Start growing Living Trees',
          selector: acceptBtn ? '#dialogue-actions .neon-btn.lime' : '#dialogue-box'
        };
      }
      case 5: {
        const plot = g.livingTrees.find(t => t.stage === 0) || g.livingTrees[0];
        const near = Math.hypot(g.player.x - plot.x, g.player.y - plot.y) < 58;
        return {
          action: near
            ? (touch ? 'Tap E to plant a Starlight Sprout (5G)' : 'Press [E] to plant a Starlight Sprout (5G)')
            : 'Walk to the glowing soil mound',
          goal: 'Grow trees that harvest free Gold & Herbs',
          selector: near ? '#touch-interact' : (g.player.x < plot.x ? '#touch-right' : '#touch-left')
        };
      }
      case 6:
        return {
          action: touch ? 'Tap HATCHERY at the top' : 'Click HATCHERY (or press [H])',
          goal: 'Open your Starlight Nest',
          selector: '#btn-hatchery'
        };
      case 7:
        return {
          action: 'Click "Pour Glow Potion & Hatch!"',
          goal: 'Hatch Verdantleaf (heals +1 Heart every 35s)',
          selector: '#btn-hatch-egg'
        };
      case 8:
        if (!this.viewedDragonsTab) {
          return {
            action: 'Click the "My Dragons" tab',
            goal: 'See your dragon companion & growth XP',
            selector: '#htab-dragons'
          };
        }
        return {
          action: 'Click "Close" to fly with Verdantleaf!',
          goal: 'Return to the woods with your new dragon',
          selector: '#btn-close-hatchery'
        };
      case 9: {
        const cl = g.level.climbables && g.level.climbables[0];
        const midX = cl ? cl.x + cl.w / 2 : 1563;
        const near = cl && Math.abs(g.player.x - midX) < 60;
        return {
          action: near
            ? (touch ? 'Hold ↑ to climb the glowing vine' : 'Hold [W] or [↑] to climb the vine')
            : 'Walk east to the glowing canopy vine',
          goal: 'Reach high ledges & Archmage Zephyr',
          selector: near ? '#touch-jump' : (g.player.x < midX ? '#touch-right' : '#touch-left')
        };
      }
      case 10: {
        const near = g.isNearWitchHut();
        const cx = g.level.witchHut ? g.level.witchHut.cauldronX : 1790;
        return {
          action: near
            ? (touch ? 'Tap E to open Witch Morwenna\'s Cauldron' : 'Press [E] to open the Cauldron')
            : 'Walk to the bubbling Cauldron by the Witch\'s Hut',
          goal: 'Unlock alchemy & key potions',
          selector: near ? '#touch-interact' : (g.player.x < cx ? '#touch-right' : '#touch-left')
        };
      }
      case 11: {
        if (g.mode !== 'potion') {
          return { action: 'Open Witch Morwenna\'s Cauldron [E]', goal: 'Brew a potion', selector: '#touch-interact' };
        }
        if (g.potionModalTab !== 'cauldron') {
          return { action: 'Click the "Cauldron" tab', goal: 'Mix 2 herbs to brew', selector: '#tab-cauldron' };
        }
        if (g.brewGame.active) {
          return {
            action: 'Click STIR when the gold bar hits green!',
            goal: 'Hit twice for a 2x Masterwork Potion',
            selector: '#btn-stir'
          };
        }
        if (g.cauldronSlots.length < 2) {
          return {
            action: `Tap ${2 - g.cauldronSlots.length} herb(s) on the right to add`,
            goal: 'Combine herbs to discover recipes',
            selector: '[data-add-ing]:not([disabled])'
          };
        }
        return {
          action: 'Click "Brew Potion" to start stirring!',
          goal: 'Craft your first potion',
          selector: '#btn-start-brew'
        };
      }
      default:
        return null;
    }
  }

  formatActionHtml(text) {
    return String(text).replace(/\[([^\]]+)\]/g, '<span class="tut-kbd">$1</span>');
  }

  renderPips() {
    const wrap = document.getElementById('tut-hud-pips');
    if (!wrap) return;
    if (wrap.childElementCount !== this.totalSteps) {
      wrap.innerHTML = Array.from({ length: this.totalSteps }, () => '<span class="tut-pip"></span>').join('');
    }
    const pips = wrap.children;
    for (let i = 0; i < pips.length; i++) {
      pips[i].classList.toggle('done', i < this.step);
      pips[i].classList.toggle('active', i === this.step);
    }
  }

  triggerStepFlash() {
    const hud = document.getElementById('tut-hud');
    if (!hud) return;
    hud.classList.remove('step-flash');
    void hud.offsetWidth;
    hud.classList.add('step-flash');
  }

  advance(nextStep) {
    this.step = nextStep;
    this.game.audio.playPickup(false);
    this.triggerStepFlash();
    const p = this.game.player;
    if (p) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        this.game.spawnParticle({
          x: p.x, y: p.y - 26,
          vx: Math.cos(a) * 95, vy: Math.sin(a) * 95 - 24,
          r: 2.4, color: i % 2 === 0 ? PALETTE.gold : PALETTE.lime, life: 0.48
        });
      }
      if (this.step < this.totalSteps) {
        this.game.addFloatingText(p.x, p.y - 62, '✓ Step Clear!', PALETTE.lime);
      }
    }
    if (this.step >= this.totalSteps) {
      this.done = true;
      this.game.audio.playQuestComplete();
      this.game.addFloatingText(this.game.player.x, this.game.player.y - 68, 'Tutorial Complete! Go explore!', PALETTE.gold);
      this.hideUI();
      this.game.saveProgress();
    }
  }

  update(dt) {
    const g = this.game;
    if (this.done || g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') {
      this.hideUI();
      return;
    }

    this.ensureStepResources();

    // Live completion checks
    if (this.step === 0 && Math.abs(g.player.vx) > 65) this.advance(1);
    else if (this.step === 1 && !g.player.onGround && g.player.vy < -120) this.advance(2);
    else if (this.step === 2 && g.player.castCharge > 0) this.advance(3);
    else if (this.step === 3 && g.mode === 'dialogue' && g.dialogue.npcId === 'oakhart') this.advance(4);
    else if (this.step === 4 && (g.quests.active.includes('q_trees') || g.quests.completed.includes('q_trees'))) this.advance(5);
    else if (this.step === 5 && g.livingTrees.some(t => t.stage >= 1)) this.advance(6);
    else if (this.step === 6 && g.mode === 'hatchery') this.advance(7);
    else if (this.step === 7 && g.dragons.length > 0 && !g.hatchAnim.active) this.advance(8);
    else if (this.step === 8) {
      if (g.mode === 'hatchery' && g.hatcheryTab === 'dragons') this.viewedDragonsTab = true;
      if (this.viewedDragonsTab && g.mode === 'playing') this.advance(9);
    }
    else if (this.step === 9 && g.player.climbing) this.advance(10);
    else if (this.step === 10 && g.mode === 'potion' && g.potionModalTab === 'cauldron') this.advance(11);
    else if (this.step === 11 && this.brewedOnce) this.advance(12);

    if (this.done) return;

    const cfg = this.getStepConfig();
    if (!cfg) return;

    const hud = document.getElementById('tut-hud');
    const stepEl = document.getElementById('tut-hud-step');
    const actEl = document.getElementById('tut-hud-action');
    const goalEl = document.getElementById('tut-hud-goal');
    const barEl = document.getElementById('tut-hud-fill');
    if (hud) {
      hud.classList.add('visible');
      if (stepEl) stepEl.textContent = `${this.step + 1}/${this.totalSteps}`;
      if (actEl) actEl.innerHTML = this.formatActionHtml(cfg.action);
      if (goalEl) goalEl.textContent = cfg.goal;
      this.renderPips();
    }

    // Highlight target UI element + glide animated pointer to it
    document.querySelectorAll('.tut-spotlight').forEach(el => el.classList.remove('tut-spotlight'));
    const ptr = document.getElementById('tut-pointer');
    const targetEl = cfg.selector ? document.querySelector(cfg.selector) : null;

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

  drawWorld(ctx, camX, camY, w, h, t) {
    const target = this.getWorldTarget();
    if (!target) return;

    const g = this.game;
    const px = g.player.x - camX;
    const py = g.player.y - 22 - camY;
    const sx = target.x - camX;
    const sy = target.y - camY;

    // Subtle animated starlight guide trail from player toward objective
    const dist = Math.hypot(sx - px, sy - py);
    if (dist > 64) {
      const steps = Math.min(7, Math.floor(dist / 52));
      ctx.save();
      for (let i = 1; i <= steps; i++) {
        const frac = ((i / (steps + 1)) + (t * 0.42)) % 1;
        const tx = px + (sx - px) * frac;
        const ty = py + (sy - py) * frac - Math.sin(frac * Math.PI) * 16;
        if (tx < 12 || tx > w - 12) continue;
        const alpha = Math.sin(frac * Math.PI) * 0.62;
        ctx.fillStyle = hexToRgba(PALETTE.gold, alpha);
        ctx.beginPath();
        ctx.arc(tx, ty, 2.2 + Math.sin(t * 4 + i) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // On-screen layered runic beacon + bouncing chevron
    if (sx > -40 && sx < w + 40) {
      const pulse = 24 + Math.sin(t * 4.5) * 4;
      const bounce = Math.sin(t * 6) * 5;
      ctx.save();

      // Soft inner halo (flat in Low Graphics)
      if (g.graphicsLow) {
        ctx.fillStyle = hexToRgba(PALETTE.gold, 0.12);
      } else {
        const rad = ctx.createRadialGradient(sx, sy, 2, sx, sy, pulse + 10);
        rad.addColorStop(0, hexToRgba(PALETTE.gold, 0.24));
        rad.addColorStop(1, hexToRgba(PALETTE.gold, 0));
        ctx.fillStyle = rad;
      }
      ctx.beginPath();
      ctx.arc(sx, sy, pulse + 10, 0, Math.PI * 2);
      ctx.fill();

      // Rotating dashed outer rune ring
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(t * 0.9);
      ctx.strokeStyle = hexToRgba(PALETTE.gold, 0.85);
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Bouncing starlight arrow
      const ay = sy - 54 + bounce;
      ctx.fillStyle = PALETTE.gold;
      ctx.strokeStyle = 'rgba(7, 5, 22, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, ay + 15);
      ctx.lineTo(sx - 10, ay);
      ctx.lineTo(sx - 4, ay);
      ctx.lineTo(sx - 4, ay - 11);
      ctx.lineTo(sx + 4, ay - 11);
      ctx.lineTo(sx + 4, ay);
      ctx.lineTo(sx + 10, ay);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crisp pill label
      const lbl = target.label.toUpperCase();
      ctx.font = '800 10px "Trebuchet MS", sans-serif';
      const lw = ctx.measureText(lbl).width + 16;
      ctx.fillStyle = 'rgba(13, 10, 42, 0.88)';
      ctx.strokeStyle = hexToRgba(PALETTE.gold, 0.72);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(sx - lw / 2, ay - 34, lw, 19, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff6cc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, sx, ay - 24.5);
      ctx.restore();
    } else {
      // Off-screen directional pill
      const isRight = sx >= w + 40;
      const pxEdge = isRight ? w - 14 : 14;
      const pyEdge = Math.min(h * 0.44, h - 130);
      const text = isRight ? `Go to ${target.label} ►` : `◄ Go to ${target.label}`;
      ctx.save();
      ctx.font = '800 11px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(text).width + 20;
      const bx = isRight ? pxEdge - tw : pxEdge;
      ctx.fillStyle = 'rgba(13, 10, 42, 0.92)';
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, pyEdge - 13, tw, 26, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.gold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + tw / 2, pyEdge);
      ctx.restore();
    }
  }
}
