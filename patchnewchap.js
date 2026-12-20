'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const sagePath = path.join(process.cwd(), 'js/recipe_sage.js');

if (!fs.existsSync(sagePath)) {
  console.error('[ERROR] js/recipe_sage.js not found.');
  process.exit(1);
}

const before = fs.readFileSync(sagePath, 'utf8');

if (before.includes('/* sage-elder-dialogue */')) {
  console.log('[NOOP] Elder-style conversation already applied to js/recipe_sage.js');
  process.exit(0);
}

const DIALOGUE_PATCH = `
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
    box.innerHTML = \`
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
    \`;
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
      if (pageEl) pageEl.textContent = \`\${this._dlgIndex + 1} / \${this._dlgLines.length}\`;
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
        \`"My grimoire pages are still settling, young mage. Return in <strong style="color:#ffd54a;">\${secs} seconds</strong> and I shall share another forgotten formula."\`
      ]);
      return true;
    }

    const recipe = this.pickNextRecipe();
    if (!recipe) {
      this.openConversation(sage, [
        \`"Remarkable! You have already inscribed every single potion recipe across the realms."\`,
        \`"There is nothing left in my grimoire to teach you—go forth and brew freely!"\`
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
      \`"Ah, welcome traveler. Let me open my grimoire and share a formula with you for free..."\`,
      \`"To brew <strong style="color:\${recipe.color || '#ffd54a'};">\${recipe.name}</strong>, combine <strong style="color:#7cf7ff;">\${ingNames}</strong>.<br><span style="opacity:0.82;font-size:13px;">\${recipe.desc || ''}</span>"\`,
      \`"I have inscribed it into your Potion Book. Give me <strong style="color:#ffd54a;">50 seconds</strong> to recall the next recipe, then speak with me again!"\`
    ]);
    return true;
  };
})();
`;

if (DRY_RUN) {
  console.log('[DRY-RUN] Would upgrade js/recipe_sage.js to Elder-style conversation dialogue');
} else {
  fs.copyFileSync(sagePath, `${sagePath}.bak`);
  fs.writeFileSync(sagePath, before + DIALOGUE_PATCH, 'utf8');
  console.log('[PATCHED] js/recipe_sage.js (backup: js/recipe_sage.js.bak)');
}