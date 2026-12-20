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

if (before.includes('/* sage-page-turn */')) {
  console.log('[NOOP] Page-turning animation already applied to js/recipe_sage.js');
  process.exit(0);
}

const ANCHOR = '    // Hands gripping the book edges';
if (!before.includes(ANCHOR)) {
  console.error('[ERROR] Could not find book rendering block in js/recipe_sage.js. Run patch-sage-look.js first.');
  process.exit(1);
}

const PAGE_TURN_BLOCK = `    /* sage-page-turn */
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

${ANCHOR}`;

const after = before.replace(ANCHOR, PAGE_TURN_BLOCK);

if (DRY_RUN) {
  console.log('[DRY-RUN] Would add page-turning animation to js/recipe_sage.js');
} else {
  fs.copyFileSync(sagePath, `${sagePath}.bak`);
  fs.writeFileSync(sagePath, after, 'utf8');
  console.log('[PATCHED] js/recipe_sage.js (backup: js/recipe_sage.js.bak)');
}