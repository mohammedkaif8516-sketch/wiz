'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const cssPath = path.join(process.cwd(), 'css/styles.css');

if (!fs.existsSync(cssPath)) {
  console.error('[ERROR] css/styles.css not found.');
  process.exit(1);
}

const MARKER = '/* ===== Mobile HUD Fix: 2x2 Action Cluster ===== */';
const before = fs.readFileSync(cssPath, 'utf8');

if (before.includes(MARKER)) {
  console.log('[NOOP] Mobile HUD fix already applied to css/styles.css');
  process.exit(0);
}

const FIX_CSS = `
${MARKER}
@media (max-width: 960px), (pointer: coarse) {
  /* Wrap the right-side action buttons (E, Dragon, Cast, Jump) into a compact 2x2 cluster */
  :has(> #touch-cast) {
    display: flex !important;
    flex-wrap: wrap !important;
    justify-content: flex-end !important;
    align-items: flex-end !important;
    max-width: 148px !important;
    gap: 8px !important;
  }

  /* Keep buttons slightly more compact on short mobile landscape screens */
  @media (max-height: 460px) {
    :has(> #touch-cast) {
      max-width: 132px !important;
      gap: 6px !important;
    }
    :has(> #touch-cast) .touch-btn {
      width: 52px !important;
      height: 52px !important;
    }
  }
}
`;

if (DRY_RUN) {
  console.log('[DRY-RUN] Would append mobile 2x2 action cluster fix to css/styles.css');
} else {
  fs.copyFileSync(cssPath, `${cssPath}.bak`);
  fs.writeFileSync(cssPath, before + FIX_CSS, 'utf8');
  console.log('[PATCHED] css/styles.css (backup: css/styles.css.bak)');
}