'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');

const RECIPE_SAGE_JS = `'use strict';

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
  level30: { name: 'Dawn Keeper',       x: 255, y: 610, color: '#ff9eb5', chapter: 10 }
};

class RecipeSageManager {
  constructor(game) {
    this.game = game;
    this.cooldown = 0;
    this.cooldownMax = 50;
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
      g.addFloatingText(sage.x, sage.y - 68, \`Wait \${secs}s for next recipe\`, '#ffd54a');
      g.showLumiHint(\`\${sage.name}: "Give me \${secs}s to recall the next formula!"\`);
      return true;
    }

    const recipe = this.pickNextRecipe();
    if (!recipe) {
      if (g.audio && g.audio.playDialogueBlip) g.audio.playDialogueBlip(480);
      g.addFloatingText(sage.x, sage.y - 68, 'All Recipes Mastered!', PALETTE.gold);
      g.showLumiHint(\`\${sage.name}: "You already know every potion recipe in all 10 chapters!"\`);
      return true;
    }

    // Unlock recipe for free & start 50-second cooldown
    g.discoveredRecipes.push(recipe.id);
    this.cooldown = this.cooldownMax;

    const ingNames = recipe.ingredients
      .map(id => (INGREDIENTS[id] ? INGREDIENTS[id].name : id))
      .join(' + ');

    if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
    g.addFloatingText(sage.x, sage.y - 74, \`New Recipe: \${recipe.name}!\`, recipe.color || PALETTE.gold);
    g.showLumiHint(\`\${sage.name}: "\${recipe.name} = \${ingNames}." (Unlocked in Grimoire! Next in 50s)\`);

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
      ctx.fillText(\`\${secs}s\`, 0, -52);
    }

    // Interact prompt when player approaches
    if (this.isPlayerNear()) {
      const label = this.cooldown > 0
        ? \`\${g.promptKey()} \${sage.name} (\${Math.ceil(this.cooldown)}s)\`
        : \`\${g.promptKey()} \${sage.name}: Free Recipe\`;
      g.queueLabel(ctx, label, sage.x, sage.y - (this.cooldown > 0 ? 74 : 58));
    }

    ctx.restore();
  }
}
`;

function patchFile(relPath, fn) {
  const full = path.join(process.cwd(), relPath);
  if (!fs.existsSync(full)) {
    console.warn('[SKIP] Missing', relPath);
    return false;
  }
  const before = fs.readFileSync(full, 'utf8');
  const after = fn(before);
  if (after === before) {
    console.log('[NOOP]', relPath);
    return false;
  }
  if (DRY_RUN) {
    console.log('[DRY-RUN] Would patch', relPath);
  } else {
    fs.copyFileSync(full, `${full}.bak`);
    fs.writeFileSync(full, after, 'utf8');
    console.log(`[PATCHED] ${relPath} (backup: ${relPath}.bak)`);
  }
  return true;
}

// 1. Write js/recipe_sage.js
const sagePath = path.join(process.cwd(), 'js/recipe_sage.js');
if (DRY_RUN) {
  console.log('[DRY-RUN] Would create js/recipe_sage.js');
} else {
  fs.writeFileSync(sagePath, RECIPE_SAGE_JS, 'utf8');
  console.log('[CREATED] js/recipe_sage.js');
}

let count = 0;

// 2. Wire js/recipe_sage.js into index.html
if (patchFile('index.html', (src) => {
  if (src.includes('js/recipe_sage.js')) return src;
  return src.replace(
    `<script src="js/game.js"></script>`,
    `<script src="js/recipe_sage.js"></script>\n<script src="js/game.js"></script>`
  );
})) count++;

// 3. Wire RecipeSageManager into js/game.js
if (patchFile('js/game.js', (src) => {
  let out = src;

  if (!out.includes('this.recipeSage = new RecipeSageManager(this)')) {
    out = out.replace(
      `    this.tutorial = new InteractiveTutorial(this);`,
      `    this.tutorial = new InteractiveTutorial(this);\n    this.recipeSage = new RecipeSageManager(this);`
    );
  }

  if (!out.includes('this.recipeSage.tryInteract()')) {
    out = out.replace(
      `    if (this.mode !== 'playing') return;`,
      `    if (this.mode !== 'playing') return;\n    if (this.recipeSage && this.recipeSage.tryInteract()) return;`
    );
  }

  if (!out.includes('this.recipeSage.isPlayerNear()')) {
    out = out.replace(
      `    const pt = this.level.portal;`,
      `    if (this.recipeSage && this.recipeSage.isPlayerNear()) return true;\n    const pt = this.level.portal;`
    );
  }

  if (!out.includes('this.recipeSage.update(dtBase)')) {
    out = out.replace(
      `    if (this.tutorial) this.tutorial.update(dtBase);`,
      `    if (this.tutorial) this.tutorial.update(dtBase);\n    if (this.recipeSage) this.recipeSage.update(dtBase);`
    );
  }

  if (!out.includes('this.recipeSage.draw(ctx, t)')) {
    out = out.replace(
      `    this.enemies.forEach(e => e.draw(ctx, t));`,
      `    if (this.recipeSage) this.recipeSage.draw(ctx, t);\n    this.enemies.forEach(e => e.draw(ctx, t));`
    );
  }

  return out;
})) count++;

console.log(`Recipe Sage wiring complete. ${count} existing file(s) ${DRY_RUN ? 'would be ' : ''}updated.`);