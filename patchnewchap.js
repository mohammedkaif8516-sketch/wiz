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
// 1. index.html: Load chapter10_data.js & chapter10_systems.js + Ch.10 Victory button
// -------------------------------------------------------------------------
if (patchFile('index.html', (src) => {
  let out = src;
  if (!out.includes('js/chapter10_data.js')) {
    out = out.replace(
      `<script src="js/chapter9_data.js"></script>`,
      `<script src="js/chapter9_data.js"></script>\n<script src="js/chapter10_data.js"></script>`
    );
  }
  if (!out.includes('js/chapter10_systems.js')) {
    out = out.replace(
      `<script src="js/chapter9_systems.js"></script>`,
      `<script src="js/chapter9_systems.js"></script>\n<script src="js/chapter10_systems.js"></script>`
    );
  }
  if (!out.includes('id="btn-victory-ch10"')) {
    out = out.replace(
      `<button class="neon-btn small" id="btn-victory-ch9" hidden>Enter Chapter 9!</button>`,
      `<button class="neon-btn small" id="btn-victory-ch9" hidden>Enter Chapter 9!</button>\n        <button class="neon-btn small gold" id="btn-victory-ch10" hidden>Enter Final Chapter 10!</button>`
    );
  }
  return out;
})) count++;

// -------------------------------------------------------------------------
// 2. js/game.js: Wire Chapter10Manager, potions, skies, victory & skip button
// -------------------------------------------------------------------------
if (patchFile('js/game.js', (src) => {
  let out = src;

  // Constructor
  if (!out.includes('this.ch10 = new Chapter10Manager(this)')) {
    out = out.replace(
      `    this.ch9 = new Chapter9Manager(this);`,
      `    this.ch9 = new Chapter9Manager(this);\n    this.ch10 = new Chapter10Manager(this);`
    );
  }

  // Save & restore Chapter 10 tutorial + auto-unlock Level 30 if Level 29 cleared
  if (!out.includes('ch10TutStep:')) {
    out = out.replace(
      `        ch9TutDone: this.ch9 ? this.ch9.tutDone : false,`,
      `        ch9TutDone: this.ch9 ? this.ch9.tutDone : false,\n        ch10TutStep: this.ch10 ? this.ch10.tutStep : 0,\n        ch10TutDone: this.ch10 ? this.ch10.tutDone : false,`
    );
    out = out.replace(
      `      if (this.clearedLevels.includes('level26') && !this.unlockedLevels.includes('level27')) this.unlockedLevels.push('level27');`,
      `      if (this.clearedLevels.includes('level26') && !this.unlockedLevels.includes('level27')) this.unlockedLevels.push('level27');\n      if (this.clearedLevels.includes('level29') && !this.unlockedLevels.includes('level30')) this.unlockedLevels.push('level30');\n      if (this.ch10 && typeof data.ch10TutStep === 'number') {\n        this.ch10.tutStep = data.ch10TutStep;\n        this.ch10.tutDone = !!data.ch10TutDone;\n      }`
    );
  }

  // Drink effects for the 4 new Chapter 10 potions
  if (!out.includes("potionId === 'dawnBrew'")) {
    out = out.replace(
      `    else if (potionId === 'sovereignElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 24; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Sovereign Elixir: Full Restore & Strike Ready!'; }`,
      `    else if (potionId === 'sovereignElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 24; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Sovereign Elixir: Full Restore & Strike Ready!'; }\n    else if (potionId === 'dawnBrew') { this.player.hp = this.player.maxHp; this.player.buffs.firePower = 55; msg = 'Dawn Brew: Full HP & +Spell Power (55s)!'; }\n    else if (potionId === 'tapestryTonic') { this.player.mana = this.player.maxMana; this.player.buffs.speed = 50; this.player.buffs.featherfall = 50; msg = 'Tapestry Tonic: Full Mana, Speed & Glide!'; }\n    else if (potionId === 'radianceDraft') { this.player.shieldActive = true; if (this.ch3) this.ch3.timeDilation = 15; msg = 'Radiance Draft: Frost Shield & 15s Time Slow!'; }\n    else if (potionId === 'genesisElixir') { this.player.hp = this.player.maxHp; this.player.mana = this.player.maxMana; this.player.invuln = 30; if (this.ch2) this.ch2.strikeCooldown = 0; msg = 'Genesis Elixir: Full Restore & Strike Ready!'; }`
    );
  }

  // Victory overlay Chapter 10 button
  if (!out.includes("getElementById('btn-victory-ch10')")) {
    out = out.replace(
      `    const ch9Btn = document.getElementById('btn-victory-ch9');\n    if (ch9Btn) ch9Btn.hidden = !this.unlockedLevels.includes('level27') || this.level.chapter === 9;`,
      `    const ch9Btn = document.getElementById('btn-victory-ch9');\n    if (ch9Btn) ch9Btn.hidden = !this.unlockedLevels.includes('level27') || this.level.chapter >= 9;\n    const ch10Btn = document.getElementById('btn-victory-ch10');\n    if (ch10Btn) ch10Btn.hidden = !this.unlockedLevels.includes('level30') || this.level.chapter === 10;`
    );
    out = out.replace(
      `    const ch9BtnEv = document.getElementById('btn-victory-ch9');\n    if (ch9BtnEv) ch9BtnEv.addEventListener('click', () => this.travelToLevel('level27'));`,
      `    const ch9BtnEv = document.getElementById('btn-victory-ch9');\n    if (ch9BtnEv) ch9BtnEv.addEventListener('click', () => this.travelToLevel('level27'));\n    const ch10BtnEv = document.getElementById('btn-victory-ch10');\n    if (ch10BtnEv) ch10BtnEv.addEventListener('click', () => this.travelToLevel('level30'));`
    );
  }

  // Update loop hook
  if (!out.includes('if (this.ch10) this.ch10.update(dtBase);')) {
    out = out.replace(
      `    if (this.ch9) this.ch9.update(dtBase);`,
      `    if (this.ch9) this.ch9.update(dtBase);\n    if (this.ch10) this.ch10.update(dtBase);`
    );
  }

  // Chapter 10 Sky Gradients
  if (!out.includes("zone === 'cradle'")) {
    out = out.replace(
      `    } else if (zone === 'shoals') {`,
      `    } else if (zone === 'cradle') {\n      sky.addColorStop(0, '#12081c');\n      sky.addColorStop(0.55, '#3b1936');\n      sky.addColorStop(1, '#2b2442');\n    } else if (zone === 'tapestry') {\n      sky.addColorStop(0, '#0a0821');\n      sky.addColorStop(0.5, '#261c52');\n      sky.addColorStop(1, '#362736');\n    } else if (zone === 'crown') {\n      sky.addColorStop(0, '#0b0a24');\n      sky.addColorStop(0.5, '#242954');\n      sky.addColorStop(1, '#3b2438');\n    } else if (zone === 'shoals') {`
    );
  }

  // Render Chapter 10 World Objects & Tutorial Beacons
  if (!out.includes('this.ch10.drawWorldObjects')) {
    out = out.replace(
      `    if (this.ch9) this.ch9.drawWorldObjects(ctx, t);`,
      `    if (this.ch9) this.ch9.drawWorldObjects(ctx, t);\n    if (this.ch10) this.ch10.drawWorldObjects(ctx, t);`
    );
    out = out.replace(
      `    if (this.ch9) this.ch9.drawTutorialWorld(ctx, camX, camY, w, h, t);`,
      `    if (this.ch9) this.ch9.drawTutorialWorld(ctx, camX, camY, w, h, t);\n    if (this.ch10) this.ch10.drawTutorialWorld(ctx, camX, camY, w, h, t);`
    );
  }

  // Wire Skip button for Chapter 10 tutorial
  out = out.replace(
    `if (this.ch9) this.ch9.skipTutorial();`,
    `if (this.ch9) this.ch9.skipTutorial(); if (this.ch10) this.ch10.skipTutorial();`
  );

  return out;
})) count++;

console.log(`Chapter 10 wiring complete. ${count} file(s) ${DRY_RUN ? 'would be ' : ''}updated.`);