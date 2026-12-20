'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');

const CHAPTER_TRACKER_JS = `'use strict';

// =========================================================================
// CHAPTER-AWARE QUEST TRACKER (KEEPS "VILLAGE RESTORED!" IN CHAPTER 1 ONLY)
// =========================================================================
(function initChapterTracker() {
  if (typeof Game === 'undefined') return;

  const CHAPTER_META = {
    2:  { title: 'CHAPTER 2: EMBERS OF THE RIFT',      clear: 'Ashen Rift Sealed! Advance to Chapter 3.' },
    3:  { title: 'CHAPTER 3: CHRONO-ABYSS',            clear: 'Primordial Rift Restored! Advance to Chapter 4.' },
    4:  { title: 'CHAPTER 4: CELESTIAL FORGE',         clear: 'Zenith Crowned! Advance to Chapter 5.' },
    5:  { title: 'CHAPTER 5: THE DREAMING VEIL',       clear: 'World Heart Awakened! Advance to Chapter 6.' },
    6:  { title: 'CHAPTER 6: ASTRAL SINGULARITY',      clear: 'Singularity Transcended! Advance to Chapter 7.' },
    7:  { title: 'CHAPTER 7: THE BOREAL CITADEL',      clear: 'Boreal Crown Awakened! Advance to Chapter 8.' },
    8:  { title: 'CHAPTER 8: THE GILDED DUNES',        clear: 'Gilded Crown Claimed! Advance to Chapter 9.' },
    9:  { title: 'CHAPTER 9: TEMPEST ARCHIPELAGO',     clear: 'Tempest Calmed! Advance to Final Chapter 10.' },
    10: { title: 'CHAPTER 10: THE FIRST DAWN',         clear: 'Saga Complete! The First Dawn shines eternal.' }
  };

  function applyChapterBanner(game) {
    const ch = (game.level && game.level.chapter) || 1;
    if (ch <= 1) return; // Chapter 1 keeps its normal village quests / "Village Restored!"

    const box = document.getElementById('quest-tracker') || document.querySelector('.quest-tracker');
    if (!box) return;

    const meta = CHAPTER_META[ch] || { title: \`CHAPTER \${ch}\`, clear: 'Chapter Complete! Step into the Portal.' };
    const boss = game.miniBoss;
    const bossAlive = !!(boss && !boss.defeated);

    let msg;
    if (bossAlive) {
      msg = \`Defeat \${boss.name} to unseal the portal.\`;
    } else if (boss && boss.isFinalBoss) {
      msg = meta.clear;
    } else {
      msg = \`Realm Cleared! Enter the Portal [E] to continue.\`;
    }

    const titleEl = box.querySelector('#quest-tracker-title, .qt-title, .quest-title, strong, h4') || box.firstElementChild;
    const descEl  = box.querySelector('#quest-tracker-desc, .qt-desc, .quest-desc, p, span') || box.lastElementChild;

    if (titleEl && descEl && titleEl !== descEl) {
      titleEl.textContent = meta.title;
      descEl.textContent = msg;
    } else {
      box.innerHTML = \`<div style="font-weight:800;font-size:10.5px;letter-spacing:0.6px;color:#ffd54a;">\${meta.title}</div><div style="font-size:11.5px;margin-top:2px;">\${msg}</div>\`;
    }
  }

  // Wrap updateQuestTracker if it exists on Game
  if (typeof Game.prototype.updateQuestTracker === 'function') {
    const origUpdate = Game.prototype.updateQuestTracker;
    Game.prototype.updateQuestTracker = function () {
      const res = origUpdate.apply(this, arguments);
      applyChapterBanner(this);
      return res;
    };
  }

  // Wrap loadLevel so the tracker updates immediately when entering any chapter/level
  if (typeof Game.prototype.loadLevel === 'function') {
    const origLoad = Game.prototype.loadLevel;
    Game.prototype.loadLevel = function () {
      const res = origLoad.apply(this, arguments);
      applyChapterBanner(this);
      return res;
    };
  }

  // Keep tracker in sync right after boss defeat
  if (typeof Game.prototype.saveProgress === 'function') {
    const origSave = Game.prototype.saveProgress;
    Game.prototype.saveProgress = function () {
      applyChapterBanner(this);
      return origSave.apply(this, arguments);
    };
  }
})();
`;

const jsDir = path.join(process.cwd(), 'js');
const targetJs = path.join(jsDir, 'chapter_tracker.js');
const indexPath = path.join(process.cwd(), 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('[ERROR] index.html not found in current directory.');
  process.exit(1);
}

if (DRY_RUN) {
  console.log('[DRY-RUN] Would create js/chapter_tracker.js');
} else {
  if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });
  fs.writeFileSync(targetJs, CHAPTER_TRACKER_JS, 'utf8');
  console.log('[CREATED] js/chapter_tracker.js');
}

const htmlBefore = fs.readFileSync(indexPath, 'utf8');
if (htmlBefore.includes('js/chapter_tracker.js')) {
  console.log('[NOOP] index.html already loads js/chapter_tracker.js');
} else {
  const htmlAfter = htmlBefore.replace(
    `<script src="js/game.js"></script>`,
    `<script src="js/game.js"></script>\n<script src="js/chapter_tracker.js"></script>`
  );
  if (DRY_RUN) {
    console.log('[DRY-RUN] Would inject js/chapter_tracker.js into index.html');
  } else {
    fs.copyFileSync(indexPath, `${indexPath}.bak`);
    fs.writeFileSync(indexPath, htmlAfter, 'utf8');
    console.log('[PATCHED] index.html (backup: index.html.bak)');
  }
}

console.log('Done.');