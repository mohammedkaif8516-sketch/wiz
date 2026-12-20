'use strict';

const fs = require('fs');
const path = require('path');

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
  fs.copyFileSync(full, `${full}.bak`);
  fs.writeFileSync(full, after, 'utf8');
  console.log(`[FIXED] ${relPath} (backup: ${relPath}.bak)`);
  return true;
}

// 1. Fix the broken regex in js/chapter_tutorials_upgrade.js
patchFile('js/chapter_tutorials_upgrade.js', (src) => {
  return src.replace(
    /\.replace\(\/Press <span class="tut-kbd">X<\/span>\/i,/g,
    `.replace(new RegExp('Press <span class="tut-kbd">X</span>', 'i'),`
  );
});

// 2. Fix js/recipe_sage.js so E key + mobile E button always trigger when near a Sage
//    and add Sages for Chapters 11-13
patchFile('js/recipe_sage.js', (src) => {
  let out = src;

  // Add Chapter 11-13 Sages if missing
  if (!out.includes('level33:')) {
    out = out.replace(
      `  level30: { name: 'Dawn Keeper',       x: 255, y: 610, color: '#ff9eb5', chapter: 10 }`,
      `  level30: { name: 'Dawn Keeper',       x: 255, y: 610, color: '#ff9eb5', chapter: 10 },\n  level33: { name: 'Eclipse Scribe',    x: 255, y: 610, color: '#b388ff', chapter: 11 },\n  level38: { name: 'Verdant Herbalist', x: 255, y: 610, color: '#4dff88', chapter: 12 },\n  level43: { name: 'Clockwork Savant',  x: 255, y: 610, color: '#f5b041', chapter: 13 }`
    );
  }

  // Bind direct KeyE + mobile #touch-interact listeners inside constructor
  if (!out.includes('/* direct-sage-input */')) {
    out = out.replace(
      `    this.cooldownMax = 50;\n  }`,
      `    this.cooldownMax = 50;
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
  }`
    );
  }

  return out;
});

console.log('All fixes applied. Hard-refresh the browser to test.');