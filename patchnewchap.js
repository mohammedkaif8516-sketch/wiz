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
// 1. index.html: Load chapter3_data.js & chapter3_systems.js + Ch.3 Victory button
// -------------------------------------------------------------------------
if (patchFile('index.html', (src) => {
  let out = src;
  if (!out.includes('js/chapter3_data.js')) {
    out = out.replace(
      `<script src="js/chapter2_data.js"></script>`,
      `<script src="js/chapter2_data.js"></script>\n<script src="js/chapter3_data.js"></script>`
    );
  }
  if (!out.includes('js/chapter3_systems.js')) {
    out = out.replace(
      `<script src="js/chapter2_systems.js"></script>`,
      `<script src="js/chapter2_systems.js"></script>\n<script src="js/chapter3_systems.js"></script>`
    );
  }
  if (!out.includes('id="btn-victory-ch3"')) {
    out = out.replace(
      `<button class="neon-btn small magenta" id="btn-victory-ch2" hidden>Enter Chapter 2!</button>`,
      `<button class="neon-btn small magenta" id="btn-victory-ch2" hidden>Enter Chapter 2!</button>\n        <button class="neon-btn small gold" id="btn-victory-ch3" hidden>Enter Chapter 3!</button>`
    );
  }
  return out;
})) count++;

// -------------------------------------------------------------------------
// 2. js/game.js: Wire Chapter3Manager, potions, skies, warp pads, interact & victory
// -------------------------------------------------------------------------
if (patchFile('js/game.js', (src) => {
  let out = src;

  // Constructor
  if (!out.includes('this.ch3 = new Chapter3Manager(this)')) {
    out = out.replace(
      `    this.ch2 = new Chapter2Manager(this);`,
      `    this.ch2 = new Chapter2Manager(this);\n    this.ch3 = new Chapter3Manager(this);`
    );
  }

  // Save & restore Chapter 3 tutorial + auto-unlock Level 9 if Level 8 already cleared
  if (!out.includes('ch3TutStep:')) {
    out = out.replace(
      `        ch2TutDone: this.ch2 ? this.ch2.tutDone : false,`,
      `        ch2TutDone: this.ch2 ? this.ch2.tutDone : false,\n        ch3TutStep: this.ch3 ? this.ch3.tutStep : 0,\n        ch3TutDone: this.ch3 ? this.ch3.tutDone : false,`
    );
    out = out.replace(
      `      if (this.clearedLevels.includes('level5') && !this.unlockedLevels.includes('level6')) this.unlockedLevels.push('level6');`,
      `      if (this.clearedLevels.includes('level5') && !this.unlockedLevels.includes('level6')) this.unlockedLevels.push('level6');\n      if (this.clearedLevels.includes('level8') && !this.unlockedLevels.includes('level9')) this.unlockedLevels.push('level9');\n      if (this.ch3 && typeof data.ch3TutStep === 'number') {\n        this.ch3.tutStep = data.ch3TutStep;\n        this.ch3.tutDone = !!data.ch3TutDone;\n      }`
    );
  }

  // Drink effects for the 4 new Chapter 3 potions
  if (!out.includes("potionId === 'tidalElixir'")) {
    out = out.replace(
      `    else if (potionId === 'eclipseElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 12; msg = 'Eclipse Elixir: Full Restore & 12s Aura!'; }`,
      `    else if (potionId === 'eclipseElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 12; msg = 'Eclipse Elixir: Full Restore & 12s Aura!'; }\n    else if (potionId === 'tidalElixir') { this.player.hp = Math.min(this.player.maxHp, this.player.hp + 4); this.player.mana = this.player.maxMana; msg = 'Tidal Elixir: +4 Hearts & Full Mana!'; }\n    else if (potionId === 'chronoTonic') { if (this.ch3) this.ch3.timeDilation = 12; msg = 'Chrono Tonic: Time Slowed (12s)!'; }\n    else if (potionId === 'mirageDraught') { this.player.invuln = 8; this.player.buffs.speed = 25; msg = 'Mirage Draught: Phase Cloak & Speed!'; }\n    else if (potionId === 'primordialNectar') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 15; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Primordial Nectar: Full Restore & Strike Ready!'; }`
    );
  }

  // Safe awakened description fallback for Chapter 2 & Chapter 3 dragons
  out = out.replace(
    '${d.awakened ? awakenedDescs[d.type] : dt.abilityDesc}',
    '${d.awakened ? (awakenedDescs[d.type] || (dt.abilityDesc + " (Awakened!)")) : dt.abilityDesc}'
  );

  // Victory overlay Chapter 3 button
  if (!out.includes("getElementById('btn-victory-ch3')")) {
    out = out.replace(
      `    const ch2Btn = document.getElementById('btn-victory-ch2');\n    if (ch2Btn) ch2Btn.hidden = !this.unlockedLevels.includes('level6') || this.level.chapter === 2;`,
      `    const ch2Btn = document.getElementById('btn-victory-ch2');\n    if (ch2Btn) ch2Btn.hidden = !this.unlockedLevels.includes('level6') || this.level.chapter >= 2;\n    const ch3Btn = document.getElementById('btn-victory-ch3');\n    if (ch3Btn) ch3Btn.hidden = !this.unlockedLevels.includes('level9') || this.level.chapter === 3;`
    );
    out = out.replace(
      `    const ch2BtnEv = document.getElementById('btn-victory-ch2');\n    if (ch2BtnEv) ch2BtnEv.addEventListener('click', () => this.travelToLevel('level6'));`,
      `    const ch2BtnEv = document.getElementById('btn-victory-ch2');\n    if (ch2BtnEv) ch2BtnEv.addEventListener('click', () => this.travelToLevel('level6'));\n    const ch3BtnEv = document.getElementById('btn-victory-ch3');\n    if (ch3BtnEv) ch3BtnEv.addEventListener('click', () => this.travelToLevel('level9'));`
    );
  }

  // Handle Warp Pads on [E] Interact & highlight mobile E button when near a Warp Pad
  if (!out.includes('this.ch3.tryWarpInteract()')) {
    out = out.replace(
      `    if (this.mode !== 'playing') return;\n    if (this.level.id === 'level1') {`,
      `    if (this.mode !== 'playing') return;\n    if (this.ch3 && this.ch3.tryWarpInteract()) return;\n    if (this.level.id === 'level1') {`
    );
    out = out.replace(
      `    const pt = this.level.portal;\n    return !!(pt && Math.hypot(this.player.x - pt.x, this.player.y - pt.y) < 88);`,
      `    if (this.level.warpPads && this.level.warpPads.some(wp => Math.hypot(this.player.x - wp.x, this.player.y - wp.y) < 58)) return true;\n    const pt = this.level.portal;\n    return !!(pt && Math.hypot(this.player.x - pt.x, this.player.y - pt.y) < 88);`
    );
  }

  // Update loop hook
  if (!out.includes('if (this.ch3) this.ch3.update(dtBase);')) {
    out = out.replace(
      `    if (this.ch2) this.ch2.update(dtBase);`,
      `    if (this.ch2) this.ch2.update(dtBase);\n    if (this.ch3) this.ch3.update(dtBase);`
    );
  }

  // Chapter 3 Sky Gradients
  if (!out.includes("zone === 'abyss'")) {
    out = out.replace(
      `    } else if (zone === 'obsidian') {`,
      `    } else if (zone === 'abyss') {\n      sky.addColorStop(0, '#030817');\n      sky.addColorStop(0.55, '#08223d');\n      sky.addColorStop(1, '#09384a');\n    } else if (zone === 'chrono') {\n      sky.addColorStop(0, '#120d26');\n      sky.addColorStop(0.55, '#2b204d');\n      sky.addColorStop(1, '#3d2c3b');\n    } else if (zone === 'primordial') {\n      sky.addColorStop(0, '#06051c');\n      sky.addColorStop(0.5, '#19144f');\n      sky.addColorStop(1, '#0d364d');\n    } else if (zone === 'obsidian') {`
    );
  }

  // Render Chapter 3 World Objects & Tutorial Beacons
  if (!out.includes('this.ch3.drawWorldObjects')) {
    out = out.replace(
      `    if (this.ch2) this.ch2.drawWorldObjects(ctx, t);`,
      `    if (this.ch2) this.ch2.drawWorldObjects(ctx, t);\n    if (this.ch3) this.ch3.drawWorldObjects(ctx, t);`
    );
    out = out.replace(
      `    if (this.ch2) this.ch2.drawTutorialWorld(ctx, camX, camY, w, h, t);`,
      `    if (this.ch2) this.ch2.drawTutorialWorld(ctx, camX, camY, w, h, t);\n    if (this.ch3) this.ch3.drawTutorialWorld(ctx, camX, camY, w, h, t);`
    );
  }

  // Wire Skip button for Chapter 3 tutorial
  out = out.replace(
    `if (this.ch2) this.ch2.skipTutorial();`,
    `if (this.ch2) this.ch2.skipTutorial(); if (this.ch3) this.ch3.skipTutorial();`
  );

  return out;
})) count++;

console.log(`Chapter 3 wiring complete. ${count} file(s) ${DRY_RUN ? 'would be ' : ''}updated.`);