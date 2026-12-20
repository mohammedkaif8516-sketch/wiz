'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const cssPath = path.join(process.cwd(), 'css/styles.css');

if (!fs.existsSync(cssPath)) {
  console.error('[ERROR] css/styles.css not found.');
  process.exit(1);
}

const MARKER = '/* ===== Mobile HUD Fix v2: True 2x2 Grid ===== */';
const before = fs.readFileSync(cssPath, 'utf8');

if (before.includes(MARKER)) {
  console.log('[NOOP] Mobile HUD Fix v2 already applied to css/styles.css');
  process.exit(0);
}

const FIX_CSS = `
${MARKER}
@media (max-width: 960px), (pointer: coarse) {
  :has(> #touch-cast) {
    display: grid !important;
    grid-template-columns: repeat(2, auto) !important;
    justify-items: center !important;
    align-items: end !important;
    max-width: none !important;
    width: auto !important;
    gap: 8px !important;
  }

  @media (max-height: 460px) {
    :has(> #touch-cast) {
      gap: 6px !important;
    }
    :has(> #touch-cast) > button {
      width: 50px !important;
      height: 50px !important;
      font-size: 16px !important;
    }
    #touch-jump {
      width: 62px !important;
      height: 62px !important;
      font-size: 20px !important;
    }
  }
}
`;

if (DRY_RUN) {
  console.log('[DRY-RUN] Would append Mobile HUD Fix v2 (2x2 Grid) to css/styles.css');
} else {
  fs.copyFileSync(cssPath, `${cssPath}.bak`);
  fs.writeFileSync(cssPath, before + FIX_CSS, 'utf8');
  console.log('[PATCHED] css/styles.css (backup: css/styles.css.bak)');
}