'use strict';

// =========================================================================
// RECIPE SAGE — ONE FREE-RECIPE ENTITY PER CHAPTER (50s COOLDOWN)
// =========================================================================
const CHAPTER_SAGES = {
  level1:  { name: 'Archivist Quill',   x: 420, y: 610, color: '#7cf7ff', chapter: 1 },
  level6:  { name: 'Cinder Sage',       x: 255, y: 610, color: '#ff8547', chapter: 2 },
  level9:  { name: 'Tide Scholar',      x: 255, y: 610, color: '#38e8ff', chapter: 3 },
  level12: { name: 'Forge Archivist',   x: 255, y: 610, color: '#ffae42', chapter: 4 },
  level15: { name: 'Dream Chronicler',  x: 255, y: 610, color: '#b388ff', chapter: 5 },
  level18: { name: 'Horizon Scribe',    x: 255, y: 610, color: '#8a6bff', chapter: 6 },
  level21: { name: 'Boreal Mystic',     x: 255, y: 610, color: '#64ffda', chapter: 7 },
  level24: { name: 'Dune Oracle',       x: 255, y: 610, color: '#ffca28', chapter: 8 },
  level27: { name: 'Storm Seer',        x: 255, y: 610, color: '#40c4ff', chapter: 9 },
  level30: { name: 'Dawn Keeper',       x: 255, y: 610, color: '#ff9eb5', chapter: 10 },
  level33: { name: 'Eclipse Scribe',    x: 255, y: 610, color: '#b388ff', chapter: 11 },
  level38: { name: 'Verdant Herbalist', x: 255, y: 610, color: '#4dff88', chapter: 12 },
  level43: { name: 'Clockwork Savant',  x: 255, y: 610, color: '#f5b041', chapter: 13 },
  level48: { name: 'Caldera Alchemist', x: 255, y: 610, color: '#ff5277', chapter: 14 },
  level53: { name: 'Zenith Oracle',     x: 255, y: 610, color: '#7cf7ff', chapter: 15 }
};

class RecipeSageManager {
  constructor(game) {
    this.game = game;
    this.cooldown = 0;
    this.cooldownMax = 90;
    /* direct-sage-input */
    window.addEventListener('keydown', (e) => {
      if ((e.code === 'KeyE' || e.key === 'e' || e.key === 'E') && this.isPlayerNear()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.tryInteract();
      }
    }, true);
    const touchE = document.getElementById('touch-interact');
    if (touchE) {
      touchE.addEventListener('pointerdown', (e) => {
        if (this.isPlayerNear()) {
          e.preventDefault();
          e.stopImmediatePropagation();
          this.tryInteract();
        }
      }, true);
    }
  }

  getCurrentSage() {
    const id = this.game.level && this.game.level.id;
    return id ? (CHAPTER_SAGES[id] || null) : null;
  }

  isPlayerNear() {
    const sage = this.getCurrentSage();
    if (!sage || this.game.mode !== 'playing') return false;
    return Math.hypot(this.game.player.x - sage.x, this.game.player.y - sage.y) < 64;
  }

  update(dt) {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }
  }

  pickNextRecipe() {
    const g = this.game;
    if (!Array.isArray(g.discoveredRecipes)) g.discoveredRecipes = [];
    const unknown = POTION_RECIPES.filter(r => !g.discoveredRecipes.includes(r.id));
    if (!unknown.length) return null;

    // Prioritize recipes from the current chapter's potion slice first
    const ch = (g.level && g.level.chapter) || 1;
    const chapterRanges = {
      1: [0, 9],   2: [9, 13],  3: [13, 17], 4: [17, 21], 5: [21, 25],
      6: [25, 29], 7: [29, 33], 8: [33, 37], 9: [37, 41], 10: [41, 45]
    };
    const [start, end] = chapterRanges[ch] || [0, POTION_RECIPES.length];
    const chRecipes = POTION_RECIPES.slice(start, end);
    const chUnknown = chRecipes.find(r => !g.discoveredRecipes.includes(r.id));
    return chUnknown || unknown[0];
  }

  tryInteract() {
    const g = this.game;
    const sage = this.getCurrentSage();
    if (!sage || g.mode !== 'playing' || !this.isPlayerNear()) return false;

    if (this.cooldown > 0) {
      const secs = Math.ceil(this.cooldown);
      if (g.audio && g.audio.playDialogueBlip) g.audio.playDialogueBlip(320);
      g.addFloatingText(sage.x, sage.y - 68, `Wait ${secs}s for next recipe`, '#ffd54a');
      g.showLumiHint(`${sage.name}: "Give me ${secs}s to recall the next formula!"`);
      return true;
    }

    const recipe = this.pickNextRecipe();
    if (!recipe) {
      if (g.audio && g.audio.playDialogueBlip) g.audio.playDialogueBlip(480);
      g.addFloatingText(sage.x, sage.y - 68, 'All Recipes Mastered!', PALETTE.gold);
      g.showLumiHint(`${sage.name}: "You already know every potion recipe in all 10 chapters!"`);
      return true;
    }

    // Unlock recipe for free & start 50-second cooldown
    g.discoveredRecipes.push(recipe.id);
    this.cooldown = this.cooldownMax;

    const ingNames = recipe.ingredients
      .map(id => (INGREDIENTS[id] ? INGREDIENTS[id].name : id))
      .join(' + ');

    if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
    g.addFloatingText(sage.x, sage.y - 74, `New Recipe: ${recipe.name}!`, recipe.color || PALETTE.gold);
    g.showLumiHint(`${sage.name}: "${recipe.name} = ${ingNames}." (Unlocked in Grimoire! Next in 50s)`);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.spawnParticle({
        x: sage.x, y: sage.y - 34,
        vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 20,
        r: 2.5, color: recipe.color || sage.color, life: 0.55
      });
    }

    g.saveProgress();
    return true;
  }

  draw(ctx, t) {
    const g = this.game;
    const sage = this.getCurrentSage();
    if (!sage) return;

    ctx.save();
    ctx.translate(sage.x, sage.y);

    // Subtle lantern aura
    drawSubtleCoreGlow(ctx, 0, -28, 30, sage.color, t, sage.chapter * 1.7, 1.25);

    // Cloak & body
    ctx.fillStyle = '#1b1433';
    ctx.strokeStyle = sage.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-10, -34);
    ctx.quadraticCurveTo(0, -48, 10, -34);
    ctx.lineTo(14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hooded eyes
    ctx.fillStyle = sage.color;
    ctx.beginPath();
    ctx.arc(-3.5, -34, 1.8, 0, Math.PI * 2);
    ctx.arc(3.5, -34, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Floating open Grimoire beside the sage
    const bob = Math.sin(t * 3.6) * 3.5;
    ctx.fillStyle = '#fff5d6';
    ctx.strokeStyle = sage.color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(14, -36 + bob, 13, 10, 2);
    ctx.fill();
    ctx.stroke();

    // Cooldown badge above head when recharging
    if (this.cooldown > 0) {
      const secs = Math.ceil(this.cooldown);
      ctx.fillStyle = 'rgba(10, 8, 28, 0.85)';
      ctx.beginPath();
      ctx.roundRect(-20, -64, 40, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd54a';
      ctx.font = '800 10px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${secs}s`, 0, -52);
    }

    // Interact prompt when player approaches
    if (this.isPlayerNear()) {
      const label = this.cooldown > 0
        ? `${g.promptKey()} ${sage.name} (${Math.ceil(this.cooldown)}s)`
        : `${g.promptKey()} ${sage.name}: Free Herbs`;
      g.queueLabel(ctx, label, sage.x, sage.y - (this.cooldown > 0 ? 74 : 58));
    }

    ctx.restore();
  }
}

/* sage-elder-dialogue */
(function upgradeRecipeSageToDialogue() {
  if (typeof RecipeSageManager === 'undefined') return;

  function ensureDialogueDOM() {
    let box = document.getElementById('sage-dialogue-box');
    if (box) return box;
    box = document.createElement('div');
    box.id = 'sage-dialogue-box';
    Object.assign(box.style, {
      position: 'fixed',
      left: '50%',
      bottom: '18px',
      transform: 'translateX(-50%)',
      width: 'min(640px, calc(100vw - 28px))',
      zIndex: '9500',
      display: 'none',
      background: 'rgba(11, 8, 28, 0.94)',
      border: '2px solid rgba(124, 247, 255, 0.72)',
      borderRadius: '16px',
      padding: '14px 18px',
      boxShadow: '0 10px 32px rgba(0, 0, 0, 0.65)',
      color: '#eef6ff',
      fontFamily: '"Trebuchet MS", system-ui, sans-serif',
      backdropFilter: 'blur(6px)'
    });
    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span id="sage-dlg-dot" style="width:10px;height:10px;border-radius:50%;display:inline-block;background:#7cf7ff;"></span>
          <strong id="sage-dlg-speaker" style="font-size:13px;letter-spacing:0.6px;text-transform:uppercase;color:#ffd54a;"></strong>
        </div>
        <span id="sage-dlg-page" style="font-size:11px;opacity:0.7;"></span>
      </div>
      <div id="sage-dlg-text" style="font-size:14.5px;line-height:1.45;min-height:42px;margin-bottom:10px;"></div>
      <div style="display:flex;justify-content:flex-end;">
        <button id="sage-dlg-next" type="button" style="cursor:pointer;padding:6px 16px;border-radius:999px;border:1px solid rgba(124,247,255,0.75);background:rgba(124,247,255,0.16);color:#eef6ff;font-weight:800;font-size:12px;letter-spacing:0.4px;">Next ▸</button>
      </div>
    `;
    document.body.appendChild(box);
    return box;
  }

  RecipeSageManager.prototype.openConversation = function (sage, lines) {
    const g = this.game;
    const box = ensureDialogueDOM();
    this._dlgLines = lines;
    this._dlgIndex = 0;
    this._dlgActive = true;
    this._prevMode = g.mode;
    g.mode = 'dialogue';

    box.style.borderColor = sage.color || '#7cf7ff';
    const dot = document.getElementById('sage-dlg-dot');
    const speaker = document.getElementById('sage-dlg-speaker');
    const nextBtn = document.getElementById('sage-dlg-next');
    if (dot) dot.style.background = sage.color || '#7cf7ff';
    if (speaker) speaker.textContent = sage.name;

    const renderLine = () => {
      const textEl = document.getElementById('sage-dlg-text');
      const pageEl = document.getElementById('sage-dlg-page');
      if (textEl) textEl.innerHTML = this._dlgLines[this._dlgIndex];
      if (pageEl) pageEl.textContent = `${this._dlgIndex + 1} / ${this._dlgLines.length}`;
      if (nextBtn) {
        const isLast = this._dlgIndex >= this._dlgLines.length - 1;
        nextBtn.textContent = isLast ? 'Close [E]' : 'Next [E] ▸';
      }
      if (g.audio && g.audio.playDialogueBlip) g.audio.playDialogueBlip(420);
    };

    const advance = () => {
      if (!this._dlgActive) return;
      if (this._dlgIndex < this._dlgLines.length - 1) {
        this._dlgIndex++;
        renderLine();
      } else {
        this.closeConversation();
      }
    };

    this._advanceDlg = advance;
    if (nextBtn) nextBtn.onclick = (e) => { e.stopPropagation(); advance(); };
    box.onclick = () => advance();
    box.style.display = 'block';
    renderLine();

    if (!this._dlgKeyBound) {
      this._dlgKeyBound = true;
      window.addEventListener('keydown', (e) => {
        if (!this._dlgActive) return;
        if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (e.code === 'Escape') this.closeConversation();
          else if (this._advanceDlg) this._advanceDlg();
        }
      }, true);
    }
  };

  RecipeSageManager.prototype.closeConversation = function () {
    const box = document.getElementById('sage-dialogue-box');
    if (box) box.style.display = 'none';
    this._dlgActive = false;
    if (this.game && this.game.mode === 'dialogue') {
      this.game.mode = this._prevMode || 'playing';
    }
  };

  RecipeSageManager.prototype.tryInteract = function () {
    const g = this.game;
    if (this._dlgActive) {
      if (this._advanceDlg) this._advanceDlg();
      return true;
    }
    const sage = this.getCurrentSage();
    if (!sage || g.mode !== 'playing' || !this.isPlayerNear()) return false;

    if (this.cooldown > 0) {
      const secs = Math.ceil(this.cooldown);
      this.openConversation(sage, [
        `"My grimoire pages are still settling, young mage. Return in <strong style="color:#ffd54a;">${secs} seconds</strong> and I shall share another forgotten formula."`
      ]);
      return true;
    }

    const recipe = this.pickNextRecipe();
    if (!recipe) {
      this.openConversation(sage, [
        `"Remarkable! You have already inscribed every single potion recipe across the realms."`,
        `"There is nothing left in my grimoire to teach you—go forth and brew freely!"`
      ]);
      return true;
    }

    // Unlock recipe for free & start 50-second cooldown
    g.discoveredRecipes.push(recipe.id);
    this.cooldown = this.cooldownMax;

    const ingNames = recipe.ingredients
      .map(id => (INGREDIENTS[id] ? INGREDIENTS[id].name : id))
      .join(' + ');

    if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.spawnParticle({
        x: sage.x, y: sage.y - 34,
        vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 20,
        r: 2.5, color: recipe.color || sage.color, life: 0.55
      });
    }
    g.saveProgress();

    this.openConversation(sage, [
      `"Ah, welcome traveler. Let me open my grimoire and share a formula with you for free..."`,
      `"To brew <strong style="color:${recipe.color || '#ffd54a'};">${recipe.name}</strong>, combine <strong style="color:#7cf7ff;">${ingNames}</strong>.<br><span style="opacity:0.82;font-size:13px;">${recipe.desc || ''}</span>"`,
      `"I have inscribed it into your Potion Book. Give me <strong style="color:#ffd54a;">50 seconds</strong> to recall the next recipe, then speak with me again!"`
    ]);
    return true;
  };
})();

/* sage-scholar-look */
(function upgradeRecipeSageVisuals() {
  if (typeof RecipeSageManager === 'undefined') return;

  RecipeSageManager.prototype.draw = function (ctx, t) {
    const g = this.game;
    const sage = this.getCurrentSage();
    if (!sage) return;

    const accent = sage.color || '#7cf7ff';
    const breathe = Math.sin(t * 2.4) * 0.8;

    ctx.save();
    ctx.translate(sage.x, sage.y);

    // Grounded shadow (removes floating/ghostly feel)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 15, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots
    ctx.fillStyle = '#2a1d17';
    ctx.beginPath();
    ctx.roundRect(-9, -4, 7, 5, 2);
    ctx.roundRect(2, -4, 7, 5, 2);
    ctx.fill();

    // Scholar's robe (warm solid fabric with chapter-colored trim)
    ctx.fillStyle = '#2b2442';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-13, -2);
    ctx.lineTo(-10, -29 + breathe);
    ctx.lineTo(10, -29 + breathe);
    ctx.lineTo(13, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Robe sash & collar
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(-10, -14 + breathe, 20, 3);
    ctx.fillStyle = '#3d335c';
    ctx.beginPath();
    ctx.moveTo(-8, -29 + breathe);
    ctx.lineTo(0, -23 + breathe);
    ctx.lineTo(8, -29 + breathe);
    ctx.closePath();
    ctx.fill();

    // Warm visible head & face
    ctx.fillStyle = '#f2c79d';
    ctx.beginPath();
    ctx.arc(0, -36 + breathe, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Friendly dark eyes & small beard
    ctx.fillStyle = '#1b1424';
    ctx.beginPath();
    ctx.arc(-3, -37 + breathe, 1.4, 0, Math.PI * 2);
    ctx.arc(3, -37 + breathe, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d8d4e0';
    ctx.beginPath();
    ctx.moveTo(-5.5, -32 + breathe);
    ctx.quadraticCurveTo(0, -25 + breathe, 5.5, -32 + breathe);
    ctx.closePath();
    ctx.fill();

    // Scholar's cap / brimmed hat
    ctx.fillStyle = '#241d38';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -42.5 + breathe, 13, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-7.5, -43 + breathe);
    ctx.lineTo(-4, -52 + breathe);
    ctx.lineTo(5, -51 + breathe);
    ctx.lineTo(7.5, -43 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Arms & hands holding an open book in front of him
    const bookY = -20 + breathe;
    ctx.fillStyle = '#2b2442';
    ctx.fillRect(-12, bookY - 3, 5, 7);
    ctx.fillRect(7, bookY - 3, 5, 7);

    // Leather book cover
    ctx.fillStyle = '#6b3e26';
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-10, bookY - 5, 20, 11, 2);
    ctx.fill();
    ctx.stroke();

    // Open cream pages with subtle ink lines
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(-8.5, bookY - 4, 8, 8.5);
    ctx.fillRect(0.5, bookY - 4, 8, 8.5);
    ctx.fillStyle = '#8a7965';
    ctx.fillRect(-7, bookY - 2, 5, 1);
    ctx.fillRect(-7, bookY + 0.5, 4.5, 1);
    ctx.fillRect(2, bookY - 2, 5, 1);
    ctx.fillRect(2, bookY + 0.5, 4, 1);

    /* sage-page-turn */
    if (this._dlgActive) {
      const cycle = (t * 1.45) % 1.35;
      if (cycle < 0.85) {
        const u = cycle / 0.85;
        const eased = 0.5 - 0.5 * Math.cos(u * Math.PI);
        const edgeX = Math.cos(eased * Math.PI) * 8;
        const liftY = Math.sin(eased * Math.PI) * 3.4;

        // Subtle shadow cast by the turning page
        ctx.fillStyle = 'rgba(70, 50, 30, 0.18)';
        ctx.fillRect(Math.min(0, edgeX), bookY - 3.5, Math.abs(edgeX), 8);

        // Turning cream page arching from right to left across the spine
        ctx.fillStyle = '#fffdf4';
        ctx.strokeStyle = '#cbb894';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, bookY - 4);
        ctx.quadraticCurveTo(edgeX * 0.5, bookY - 4 - liftY, edgeX, bookY - 4 - liftY * 0.45);
        ctx.lineTo(edgeX, bookY + 4.5 - liftY * 0.45);
        ctx.quadraticCurveTo(edgeX * 0.5, bookY + 4.5 - liftY, 0, bookY + 4.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Foreshortened ink line on the flipping sheet
        if (Math.abs(edgeX) > 2.4) {
          ctx.strokeStyle = 'rgba(138, 121, 101, 0.65)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(edgeX * 0.2, bookY - 1.2 - liftY * 0.6);
          ctx.lineTo(edgeX * 0.78, bookY - 1.2 - liftY * 0.55);
          ctx.stroke();
        }
      }
    }

    // Hands gripping the book edges
    ctx.fillStyle = '#f2c79d';
    ctx.beginPath();
    ctx.arc(-9.5, bookY + 1, 2.5, 0, Math.PI * 2);
    ctx.arc(9.5, bookY + 1, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Cooldown badge above head when recharging
    if (this.cooldown > 0) {
      const secs = Math.ceil(this.cooldown);
      ctx.fillStyle = 'rgba(10, 8, 28, 0.85)';
      ctx.beginPath();
      ctx.roundRect(-20, -70, 40, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd54a';
      ctx.font = '800 10px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${secs}s`, 0, -58);
    }

    // Interact prompt when player approaches
    if (this.isPlayerNear()) {
      const label = this.cooldown > 0
        ? `${g.promptKey()} ${sage.name} (${Math.ceil(this.cooldown)}s)`
        : `${g.promptKey()} ${sage.name}: Free Herbs`;
      g.queueLabel(ctx, label, sage.x, sage.y - (this.cooldown > 0 ? 80 : 62));
    }

    ctx.restore();
  };
})();

/* sage-wizard-look */
(function upgradeRecipeSageToWizard() {
  if (typeof RecipeSageManager === 'undefined') return;

  RecipeSageManager.prototype.draw = function (ctx, t) {
    const g = this.game;
    const sage = this.getCurrentSage();
    if (!sage) return;
    /* sage-viewport-cull */
    const _camX = g.camera ? g.camera.x : 0;
    if (sage.x < _camX - 120 || sage.x > _camX + (g.viewW || 1280) + 120) return;

    const accent = sage.color || '#7cf7ff';
    const breathe = Math.sin(t * 2.4) * 0.8;

    ctx.save();
    ctx.translate(sage.x, sage.y);

    // Grounded shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wizard staff resting behind his right shoulder
    ctx.save();
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(18, -52 + breathe * 0.5);
    ctx.stroke();

    // Staff crystal orb + gentle pulse
    const orbY = -56 + breathe * 0.5;
    const orbPulse = 0.75 + Math.sin(t * 3.5) * 0.25;
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.22 * orbPulse;
    ctx.beginPath();
    ctx.arc(18, orbY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = accent;
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(18, orbY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Boots
    ctx.fillStyle = '#241814';
    ctx.beginPath();
    ctx.roundRect(-9, -4, 7, 5, 2);
    ctx.roundRect(2, -4, 7, 5, 2);
    ctx.fill();

    // Deep midnight-indigo wizard robe with flared hem
    ctx.fillStyle = '#1b173d';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-15, -2);
    ctx.lineTo(-10, -30 + breathe);
    ctx.lineTo(10, -30 + breathe);
    ctx.lineTo(15, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mystic gold belt & subtle starry trim on robe hem
    ctx.fillStyle = '#e0ad42';
    ctx.fillRect(-11, -15 + breathe, 22, 3);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(-12, -5.5, 24, 1.5);
    ctx.globalAlpha = 1;

    // Wide wizard sleeves
    ctx.fillStyle = '#241e52';
    ctx.beginPath();
    ctx.moveTo(-10, -28 + breathe);
    ctx.lineTo(-16, -16 + breathe);
    ctx.lineTo(-9, -15 + breathe);
    ctx.closePath();
    ctx.moveTo(10, -28 + breathe);
    ctx.lineTo(16, -16 + breathe);
    ctx.lineTo(9, -15 + breathe);
    ctx.closePath();
    ctx.fill();

    // Warm visible face
    ctx.fillStyle = '#f2c79d';
    ctx.beginPath();
    ctx.arc(0, -36 + breathe, 8.2, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & bushy wizard eyebrows
    ctx.fillStyle = '#1b1424';
    ctx.beginPath();
    ctx.arc(-3, -37 + breathe, 1.35, 0, Math.PI * 2);
    ctx.arc(3, -37 + breathe, 1.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#e8e4f0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-5.5, -39.5 + breathe);
    ctx.lineTo(-1.5, -39 + breathe);
    ctx.moveTo(1.5, -39 + breathe);
    ctx.lineTo(5.5, -39.5 + breathe);
    ctx.stroke();

    // Long flowing silver-white wizard beard
    ctx.fillStyle = '#ece9f5';
    ctx.beginPath();
    ctx.moveTo(-6.5, -33 + breathe);
    ctx.quadraticCurveTo(-7, -23 + breathe, 0, -17 + breathe);
    ctx.quadraticCurveTo(7, -23 + breathe, 6.5, -33 + breathe);
    ctx.closePath();
    ctx.fill();

    // Tall, slightly crooked pointed wizard hat
    ctx.fillStyle = '#191438';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;

    // Wide brim
    ctx.beginPath();
    ctx.ellipse(0, -42.5 + breathe, 16, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointed cone with classic wizard bend
    ctx.beginPath();
    ctx.moveTo(-9, -43 + breathe);
    ctx.quadraticCurveTo(-5, -58 + breathe, -1, -67 + breathe);
    ctx.quadraticCurveTo(5, -62 + breathe, 8.5, -55 + breathe);
    ctx.lineTo(9, -43 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold hatband & star emblem
    ctx.fillStyle = '#e0ad42';
    ctx.fillRect(-8.5, -45.5 + breathe, 17, 2.8);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, -51 + breathe, 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Open leather grimoire held in both hands
    const bookY = -19 + breathe;
    ctx.fillStyle = '#6b3e26';
    ctx.strokeStyle = '#e0ad42';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-10, bookY - 5, 20, 11, 2);
    ctx.fill();
    ctx.stroke();

    // Open cream pages with ink lines
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(-8.5, bookY - 4, 8, 8.5);
    ctx.fillRect(0.5, bookY - 4, 8, 8.5);
    ctx.fillStyle = '#8a7965';
    ctx.fillRect(-7, bookY - 2, 5, 1);
    ctx.fillRect(-7, bookY + 0.5, 4.5, 1);
    ctx.fillRect(2, bookY - 2, 5, 1);
    ctx.fillRect(2, bookY + 0.5, 4, 1);

    // Subtle page-turning animation while talking
    if (this._dlgActive) {
      const cycle = (t * 1.45) % 1.35;
      if (cycle < 0.85) {
        const u = cycle / 0.85;
        const eased = 0.5 - 0.5 * Math.cos(u * Math.PI);
        const edgeX = Math.cos(eased * Math.PI) * 8;
        const liftY = Math.sin(eased * Math.PI) * 3.4;

        ctx.fillStyle = 'rgba(70, 50, 30, 0.18)';
        ctx.fillRect(Math.min(0, edgeX), bookY - 3.5, Math.abs(edgeX), 8);

        ctx.fillStyle = '#fffdf4';
        ctx.strokeStyle = '#cbb894';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, bookY - 4);
        ctx.quadraticCurveTo(edgeX * 0.5, bookY - 4 - liftY, edgeX, bookY - 4 - liftY * 0.45);
        ctx.lineTo(edgeX, bookY + 4.5 - liftY * 0.45);
        ctx.quadraticCurveTo(edgeX * 0.5, bookY + 4.5 - liftY, 0, bookY + 4.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (Math.abs(edgeX) > 2.4) {
          ctx.strokeStyle = 'rgba(138, 121, 101, 0.65)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(edgeX * 0.2, bookY - 1.2 - liftY * 0.6);
          ctx.lineTo(edgeX * 0.78, bookY - 1.2 - liftY * 0.55);
          ctx.stroke();
        }
      }
    }

    // Hands gripping the book edges
    ctx.fillStyle = '#f2c79d';
    ctx.beginPath();
    ctx.arc(-9.5, bookY + 1, 2.5, 0, Math.PI * 2);
    ctx.arc(9.5, bookY + 1, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Cooldown badge above hat when recharging
    if (this.cooldown > 0) {
      const secs = Math.ceil(this.cooldown);
      ctx.fillStyle = 'rgba(10, 8, 28, 0.85)';
      ctx.beginPath();
      ctx.roundRect(-20, -86, 40, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd54a';
      ctx.font = '800 10px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${secs}s`, 0, -74);
    }

    // Interact prompt when player approaches
    if (this.isPlayerNear()) {
      const label = this.cooldown > 0
        ? `${g.promptKey()} ${sage.name} (${Math.ceil(this.cooldown)}s)`
        : `${g.promptKey()} ${sage.name}: Free Herbs`;
      g.queueLabel(ctx, label, sage.x, sage.y - (this.cooldown > 0 ? 96 : 76));
    }

    ctx.restore();
  };
})();

/* sage-herb-gifter */
(function upgradeRecipeSageToHerbGifter() {
  if (typeof RecipeSageManager === 'undefined') return;

  const HERB_COOLDOWN_SEC = 90;
  const BASE_HERBS = ['glowmoss', 'moonDew', 'fireBlossom', 'frostPetal', 'stormFeather'];
  const CHAPTER_HERBS = {
    1:  ['glowmoss', 'moonDew', 'fireBlossom', 'frostPetal', 'stormFeather'],
    2:  ['emberCore', 'starShard', 'venomGland'],
    3:  ['abyssPearl', 'chronoSand', 'riftLotus'],
    4:  ['starMetal', 'nebulaPollen', 'aetherDew'],
    5:  ['dreamPetal', 'prismShard', 'heartSap'],
    6:  ['singularityDust', 'solarEmber', 'cosmicTear'],
    7:  ['borealShard', 'frostLotus', 'auroraEssence'],
    8:  ['sunstoneShard', 'oasisLotus', 'pharaohAmber'],
    9:  ['stormglass', 'thunderRoot', 'cyclonePearl'],
    10: ['dawnPetal', 'starlightThread', 'genesisSeed'],
    11: ['eclipseShard', 'shadowVelvet', 'coronaAsh'],
    12: ['verdantSap', 'thornAmber', 'bloomHeart'],
    13: ['brassGear', 'aetherSpring', 'chronoCrystal'],
    14: ['obsidianGlass', 'plasmaCore', 'calderaRuby'],
    15: ['astralEssence', 'zenithCrystal', 'apexCrownDust']
  };

  function validIds(list) {
    if (typeof INGREDIENTS === 'undefined') return [];
    return (list || []).filter(id => !!INGREDIENTS[id]);
  }

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  RecipeSageManager.prototype.pickHerbBundle = function () {
    const g = this.game;
    const ch = (g && g.level && g.level.chapter) || 1;
    const chPool = validIds(CHAPTER_HERBS[ch]);
    const basePool = validIds(BASE_HERBS);
    const allPool = chPool.length ? Array.from(new Set([...chPool, ...basePool])) : basePool;
    if (!allPool.length) return { total: 0, counts: {}, isSameStack: false };

    // Total herbs gifted: 2, 3, or 4
    const total = 2 + Math.floor(Math.random() * 3);
    const counts = {};

    // 30% chance of a focused same-herb stack; 70% chance of a mixed herb bundle
    const isSameStack = Math.random() < 0.30;

    if (isSameStack) {
      const pool = (ch >= 2 && chPool.length && Math.random() < 0.65) ? chPool : allPool;
      const chosen = pickOne(pool);
      counts[chosen] = total;
    } else {
      for (let i = 0; i < total; i++) {
        let id;
        // 10% rare bonus roll for Dragon Scale on the last herb slot
        if (i === total - 1 && typeof INGREDIENTS !== 'undefined' && INGREDIENTS.dragonScale && Math.random() < 0.10) {
          id = 'dragonScale';
        } else if (ch >= 2 && chPool.length && Math.random() < 0.60) {
          id = pickOne(chPool);
        } else {
          id = pickOne(allPool);
        }
        counts[id] = (counts[id] || 0) + 1;
      }
    }

    return { total, counts, isSameStack };
  };

  RecipeSageManager.prototype.tryInteract = function () {
    const g = this.game;
    if (this._dlgActive) {
      if (this._advanceDlg) this._advanceDlg();
      return true;
    }
    const sage = this.getCurrentSage();
    if (!sage || g.mode !== 'playing' || !this.isPlayerNear()) return false;

    this.cooldownMax = HERB_COOLDOWN_SEC;

    if (this.cooldown > 0) {
      const secs = Math.ceil(this.cooldown);
      this.openConversation(sage, [
        `"My herb satchel is still replenishing, young mage. Return in <strong style="color:#ffd54a;">${secs} seconds</strong> and I shall gift you another fresh bundle of herbs."`
      ]);
      return true;
    }

    const bundle = this.pickHerbBundle();
    const entries = Object.entries(bundle.counts);
    if (!entries.length) return true;

    if (!g.ingredients) g.ingredients = {};
    for (const [id, qty] of entries) {
      g.ingredients[id] = (g.ingredients[id] || 0) + qty;
    }

    this.cooldown = HERB_COOLDOWN_SEC;

    const pillHtml = entries.map(([id, qty]) => {
      const ing = INGREDIENTS[id] || { name: id, color: '#7cf7ff' };
      return `<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;margin:3px 4px 2px 0;border-radius:999px;background:rgba(255,255,255,0.08);border:1px solid ${ing.color};color:#eef6ff;font-weight:800;font-size:12.5px;"><span style="width:8px;height:8px;border-radius:50%;background:${ing.color};display:inline-block;"></span>+${qty} ${ing.name}</span>`;
    }).join('');

    const summaryText = entries
      .map(([id, qty]) => `+${qty} ${(INGREDIENTS[id] && INGREDIENTS[id].name) || id}`)
      .join(', ');

    if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
    if (g.addFloatingText) {
      g.addFloatingText(sage.x, sage.y - 76, `Gifted ${bundle.total} Herbs!`, sage.color || '#7cf7ff');
    }

    // Eco-friendly 5-particle celebration burst
    const firstIng = INGREDIENTS[entries[0][0]];
    const burstColor = (firstIng && firstIng.color) || sage.color || '#7cf7ff';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      g.spawnParticle({
        x: sage.x, y: sage.y - 34,
        vx: Math.cos(a) * 85, vy: Math.sin(a) * 85 - 20,
        r: 2.5, color: burstColor, life: 0.48
      });
    }

    if (typeof g.syncUxBadges === 'function') g.syncUxBadges();
    if (typeof g.saveProgress === 'function') g.saveProgress();

    const bundleType = bundle.isSameStack ? 'a focused bundle' : 'a fresh assortment';
    this.openConversation(sage, [
      `"Ah, welcome traveler! I foraged ${bundleType} of <strong style="color:#ffd54a;">${bundle.total} free herbs</strong> for your potions:"<div style="margin:6px 0;">${pillHtml}</div><span style="opacity:0.82;font-size:12.5px;">Tucked into your Satchel (${summaryText}). Return in <strong style="color:#ffd54a;">90 seconds</strong> for your next harvest!</span>`
    ]);
    return true;
  };
})();
