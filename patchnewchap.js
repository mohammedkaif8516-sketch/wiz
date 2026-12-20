'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');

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

let count = 0;

// -------------------------------------------------------------------------
// 1. index.html: Load chapter2_data.js & chapter2_systems.js + Dragon Strike button
// -------------------------------------------------------------------------
if (patchFile('index.html', (src) => {
  let out = src;
  if (!out.includes('js/chapter2_data.js')) {
    out = out.replace(
      `<script src="js/world.js"></script>`,
      `<script src="js/world.js"></script>\n<script src="js/chapter2_data.js"></script>`
    );
  }
  if (!out.includes('js/chapter2_systems.js')) {
    out = out.replace(
      `<script src="js/game.js"></script>`,
      `<script src="js/chapter2_systems.js"></script>\n<script src="js/game.js"></script>`
    );
  }
  if (!out.includes('id="touch-dragon"')) {
    out = out.replace(
      `<button class="touch-btn" id="touch-cast"`,
      `<button class="touch-btn dragon-strike-btn" id="touch-dragon" aria-label="Dragon Strike" hidden><span>🐉</span><span class="desk-key dragon-cd">X</span></button>\n      <button class="touch-btn" id="touch-cast"`
    );
  }
  if (!out.includes('id="btn-victory-ch2"')) {
    out = out.replace(
      `<button class="neon-btn small lime" id="btn-victory-continue">Continue Exploring</button>`,
      `<button class="neon-btn small magenta" id="btn-victory-ch2" hidden>Enter Chapter 2!</button>\n        <button class="neon-btn small lime" id="btn-victory-continue">Continue Exploring</button>`
    );
  }
  return out;
})) count++;

// -------------------------------------------------------------------------
// 2. js/player.js: Skip phased-out astral platforms during collision
// -------------------------------------------------------------------------
if (patchFile('js/player.js', (src) => {
  if (src.includes('if (p.phasedOut) continue;')) return src;
  return src.replace(
    `      for (const p of level.platforms) {\n        if (this.x + 12 > p.x && this.x - 12 < p.x + p.w) {`,
    `      for (const p of level.platforms) {\n        if (p.phasedOut) continue;\n        if (this.x + 12 > p.x && this.x - 12 < p.x + p.w) {`
  );
})) count++;

// -------------------------------------------------------------------------
// 3. js/input.js: Bind [X] key & #touch-dragon button for Dragon Strike
// -------------------------------------------------------------------------
if (patchFile('js/input.js', (src) => {
  let out = src;
  if (!out.includes("e.code === 'KeyX'")) {
    out = out.replace(
      `        if (e.code === 'KeyF' && callbacks.onCast) callbacks.onCast();`,
      `        if (e.code === 'KeyF' && callbacks.onCast) callbacks.onCast();\n        if (e.code === 'KeyX' && callbacks.onDragonStrike) callbacks.onDragonStrike();`
    );
  }
  if (!out.includes("'touch-dragon'")) {
    out = out.replace(
      `    bindTap('touch-cast', callbacks.onCast);`,
      `    bindTap('touch-cast', callbacks.onCast);\n    bindTap('touch-dragon', callbacks.onDragonStrike);`
    );
    out = out.replace(
      `      ['touch-cast',     !!this.keys.KeyF]`,
      `      ['touch-cast',     !!this.keys.KeyF],\n      ['touch-dragon',   !!this.keys.KeyX]`
    );
  }
  return out;
})) count++;

// -------------------------------------------------------------------------
// 4. js/game.js: Wire Chapter2Manager, potions, skies, phase platforms, map & victory
// -------------------------------------------------------------------------
if (patchFile('js/game.js', (src) => {
  let out = src;

  // Constructor
  if (!out.includes('this.ch2 = new Chapter2Manager(this)')) {
    out = out.replace(
      `    this.tutorial = new InteractiveTutorial(this);`,
      `    this.tutorial = new InteractiveTutorial(this);\n    this.ch2 = new Chapter2Manager(this);`
    );
  }

  // Save & restore Chapter 2 tutorial + auto-unlock Level 6 if Level 5 already cleared
  if (!out.includes('ch2TutStep:')) {
    out = out.replace(
      `        tutStep: this.tutorial ? this.tutorial.step : 12,`,
      `        tutStep: this.tutorial ? this.tutorial.step : 12,\n        ch2TutStep: this.ch2 ? this.ch2.tutStep : 0,\n        ch2TutDone: this.ch2 ? this.ch2.tutDone : false,`
    );
    out = out.replace(
      `      if (Array.isArray(data.clearedLevels)) this.clearedLevels = Array.from(new Set(data.clearedLevels));`,
      `      if (Array.isArray(data.clearedLevels)) this.clearedLevels = Array.from(new Set(data.clearedLevels));\n      if (this.clearedLevels.includes('level5') && !this.unlockedLevels.includes('level6')) this.unlockedLevels.push('level6');\n      if (this.ch2 && typeof data.ch2TutStep === 'number') {\n        this.ch2.tutStep = data.ch2TutStep;\n        this.ch2.tutDone = !!data.ch2TutDone;\n      }`
    );
  }

  // Drink effects for the 4 new Chapter 2 potions
  if (!out.includes("potionId === 'magmaBrew'")) {
    out = out.replace(
      `    else if (potionId === 'goldenElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 8; msg = 'Golden Elixir: Full Restore & Aura!'; }`,
      `    else if (potionId === 'goldenElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 8; msg = 'Golden Elixir: Full Restore & Aura!'; }\n    else if (potionId === 'magmaBrew') { this.player.buffs.firePower = 30; msg = 'Magma Brew: +Spell Power (30s)!'; }\n    else if (potionId === 'astralDraught') { this.player.mana = this.player.maxMana; this.player.buffs.speed = 25; msg = 'Astral Draught: Full Mana & Speed!'; }\n    else if (potionId === 'venomVial') { this.player.hp = Math.min(this.player.maxHp, this.player.hp + 3); this.player.shieldActive = true; msg = 'Venom Vial: +3 Hearts & Shield!'; }\n    else if (potionId === 'eclipseElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 12; msg = 'Eclipse Elixir: Full Restore & 12s Aura!'; }`
    );
  }

  // Dynamic Codex count & Map count
  out = out.replace(
    'Dragon Collection (${count}/6 Discovered)',
    'Dragon Collection (${count}/${Object.keys(DRAGON_TYPES).length} Discovered)'
  );
  out = out.replace(
    'Realms Unlocked: ${this.unlockedLevels.length}/5 • Cleared: ${this.clearedLevels.length}/5',
    'Realms Unlocked: ${this.unlockedLevels.length}/${LEVEL_ORDER.length} • Cleared: ${this.clearedLevels.length}/${LEVEL_ORDER.length}'
  );

  // Victory overlay dynamic stats + Chapter 2 launch button
  out = out.replace(
    `Realms Cleared<strong>\${this.clearedLevels.length} / 5</strong>`,
    `Realms Cleared<strong>\${this.clearedLevels.length} / \${LEVEL_ORDER.length}</strong>`
  );
  out = out.replace(
    `(\${Object.keys(this.discoveredDragons).length}/6 Species)`,
    `(\${Object.keys(this.discoveredDragons).length}/\${Object.keys(DRAGON_TYPES).length} Species)`
  );
  if (!out.includes("getElementById('btn-victory-ch2')")) {
    out = out.replace(
      `    document.getElementById('victory-overlay').classList.add('active');`,
      `    const ch2Btn = document.getElementById('btn-victory-ch2');\n    if (ch2Btn) ch2Btn.hidden = !this.unlockedLevels.includes('level6') || this.level.chapter === 2;\n    document.getElementById('victory-overlay').classList.add('active');`
    );
    out = out.replace(
      `    document.getElementById('btn-victory-continue').addEventListener('click', () => {`,
      `    const ch2BtnEv = document.getElementById('btn-victory-ch2');\n    if (ch2BtnEv) ch2BtnEv.addEventListener('click', () => this.travelToLevel('level6'));\n    document.getElementById('btn-victory-continue').addEventListener('click', () => {`
    );
  }

  // Update loop hook
  if (!out.includes('if (this.ch2) this.ch2.update(dtBase);')) {
    out = out.replace(
      `    if (this.tutorial) this.tutorial.update(dtBase);`,
      `    if (this.tutorial) this.tutorial.update(dtBase);\n    if (this.ch2) this.ch2.update(dtBase);`
    );
  }

  // Chapter 2 Sky Gradients
  if (!out.includes("zone === 'caldera'")) {
    out = out.replace(
      `    } else if (zone === 'spire') {`,
      `    } else if (zone === 'caldera') {\n      sky.addColorStop(0, '#12060c');\n      sky.addColorStop(0.55, '#2e1018');\n      sky.addColorStop(1, '#1a0c24');\n    } else if (zone === 'astral') {\n      sky.addColorStop(0, '#07051c');\n      sky.addColorStop(0.5, '#1d124a');\n      sky.addColorStop(1, '#0c233d');\n    } else if (zone === 'obsidian') {\n      sky.addColorStop(0, '#09040e');\n      sky.addColorStop(0.5, '#260c26');\n      sky.addColorStop(1, '#171029');\n    } else if (zone === 'spire') {`
    );
  }

  // Phase Platform rendering (translucent dashed when phased out, flickering when warning)
  if (!out.includes('p.phasedOut')) {
    out = out.replace(
      `    for (const p of this.level.platforms) {\n      const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);`,
      `    for (const p of this.level.platforms) {\n      ctx.save();\n      if (p.phasedOut) ctx.globalAlpha = 0.22;\n      else if (p.phaseWarn && Math.floor(t * 18) % 2 === 0) ctx.globalAlpha = 0.55;\n      const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);`
    );
    out = out.replace(
      `          ctx.quadraticCurveTo(vx + sw, p.y + p.h + 16, vx + sw * 0.5, p.y + p.h + 30); ctx.stroke();\n        }\n      }\n    }`,
      `          ctx.quadraticCurveTo(vx + sw, p.y + p.h + 16, vx + sw * 0.5, p.y + p.h + 30); ctx.stroke();\n        }\n      }\n      ctx.restore();\n    }`
    );
  }

  // Render Chapter 2 Geysers, Offensive Dragon Projectiles & Ch.2 Tutorial Beacons
  if (!out.includes('this.ch2.drawWorldObjects')) {
    out = out.replace(
      `    this.enemies.forEach(e => e.draw(ctx, t));`,
      `    if (this.ch2) this.ch2.drawWorldObjects(ctx, t);\n    this.enemies.forEach(e => e.draw(ctx, t));`
    );
    out = out.replace(
      `    for (const sp of this.spells) drawSoftGlowOrb(ctx, sp.x, sp.y, sp.id === 'fireBurst' ? 9 : 7, sp.color, t, 0, true);`,
      `    for (const sp of this.spells) drawSoftGlowOrb(ctx, sp.x, sp.y, sp.id === 'fireBurst' ? 9 : 7, sp.color, t, 0, true);\n    if (this.ch2) this.ch2.drawProjectiles(ctx, t);`
    );
    out = out.replace(
      `    if (this.tutorial) this.tutorial.drawWorld(ctx, camX, camY, w, h, t);`,
      `    if (this.tutorial) this.tutorial.drawWorld(ctx, camX, camY, w, h, t);\n    if (this.ch2) this.ch2.drawTutorialWorld(ctx, camX, camY, w, h, t);`
    );
  }

  // Wire onDragonStrike in input.bind() & Skip button for Ch.2 tutorial
  if (!out.includes('onDragonStrike:')) {
    out = out.replace(
      `      onCast: () => this.castActiveSpell(),`,
      `      onCast: () => this.castActiveSpell(),\n      onDragonStrike: () => { if (this.ch2) this.ch2.triggerDragonStrike(); },`
    );
  }
  out = out.replace(
    `if (skipTut) skipTut.addEventListener('click', () => { if (this.tutorial) this.tutorial.skip(); });`,
    `if (skipTut) skipTut.addEventListener('click', () => { if (this.tutorial) this.tutorial.skip(); if (this.ch2) this.ch2.skipTutorial(); });`
  );

  return out;
})) count++;

// -------------------------------------------------------------------------
// 5. css/styles.css: Style the Dragon Strike button
// -------------------------------------------------------------------------
if (patchFile('css/styles.css', (src) => {
  const MARKER = '/* ===== Chapter 2: Dragon Strike Button ===== */';
  if (src.includes(MARKER)) return src;
  return src + `
${MARKER}
.dragon-strike-btn {
  border-color: rgba(255, 107, 53, 0.85) !important;
  background: linear-gradient(145deg, rgba(255, 107, 53, 0.28), rgba(184, 74, 155, 0.30)) !important;
  box-shadow: 0 0 12px rgba(255, 107, 53, 0.45);
}

.dragon-strike-btn.on-cd {
  opacity: 0.45;
  filter: grayscale(0.5);
}
`;
})) count++;

console.log(`Chapter 2 wiring complete. ${count} file(s) ${DRY_RUN ? 'would be ' : ''}updated.`);