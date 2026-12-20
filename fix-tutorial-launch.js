'use strict';

const fs = require('fs');
const path = require('path');

function patchFile(relPath, fn) {
  const full = path.join(process.cwd(), relPath);
  if (!fs.existsSync(full)) { console.warn('[SKIP] Missing', relPath); return; }
  const before = fs.readFileSync(full, 'utf8');
  const after = fn(before);
  if (after !== before) {
    fs.copyFileSync(full, `${full}.bak`);
    fs.writeFileSync(full, after, 'utf8');
    console.log(`[PATCHED] ${relPath} (backup: ${relPath}.bak)`);
  } else {
    console.log(`[NOOP] ${relPath}`);
  }
}

// 1. index.html: Remove leftover #interactive-tut banner (duplicate #btn-skip-tut)
patchFile('index.html', (src) => {
  return src.replace(
    /\s*<!-- Visual Interactive Tutorial Banner -->[\s\S]*?<div class="glass-panel" id="interactive-tut">[\s\S]*?<\/div>\s*\n/,
    '\n'
  );
});

// 2. js/game.js: Put tutorial.update(dtBase) in update(), remove bad dtBase calls, fix Skip/Replay
patchFile('js/game.js', (src) => {
  let out = src;

  // Remove misplaced call inside restoreProgress()
  out = out.replace(
    `      this.syncUxBadges();\n    if (this.tutorial) this.tutorial.update(dtBase);`,
    `      this.syncUxBadges();`
  );

  // Add tutorial.update(dtBase) into update(rawDt) so it runs every frame
  out = out.replace(
    `    const dtBase = Math.min(rawDt, 0.045);\n    this.time += dtBase;\n    this.ui.update(dtBase);`,
    `    const dtBase = Math.min(rawDt, 0.045);\n    this.time += dtBase;\n    this.ui.update(dtBase);\n    if (this.tutorial) this.tutorial.update(dtBase);`
  );

  // Fix Skip & Replay Tutorial button listeners
  out = out.replace(
    /    const skipTut = document\.getElementById\('btn-skip-tut'\);[\s\S]*?    \}\);/,
    `    const skipTut = document.getElementById('btn-skip-tut');
    if (skipTut) skipTut.addEventListener('click', () => {
      if (this.tutorial) this.tutorial.skip();
    });
    const replayTut = document.getElementById('btn-replay-tut');
    if (replayTut) replayTut.addEventListener('click', () => {
      if (this.tutorial) this.tutorial.reset();
      this.togglePause();
    });`
  );

  return out;
});

console.log('Done! Reload the game (or click Pause -> Replay Tutorial).');