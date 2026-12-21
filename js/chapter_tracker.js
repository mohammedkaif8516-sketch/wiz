'use strict';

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

    const meta = CHAPTER_META[ch] || { title: `CHAPTER ${ch}`, clear: 'Chapter Complete! Step into the Portal.' };
    const boss = game.miniBoss;
    const bossAlive = !!(boss && !boss.defeated);

    let msg;
    if (bossAlive) {
      msg = `Defeat ${boss.name} to unseal the portal.`;
    } else if (boss && boss.isFinalBoss) {
      msg = meta.clear;
    } else {
      msg = `Realm Cleared! Enter the Portal [E] to continue.`;
    }

    const _sig = meta.title + "|" + msg;
    if (box.dataset.lastBanner === _sig) return;
    box.dataset.lastBanner = _sig;

    const titleEl = box.querySelector('#quest-tracker-title, .qt-title, .quest-title, strong, h4') || box.firstElementChild;
    const descEl  = box.querySelector('#quest-tracker-desc, .qt-desc, .quest-desc, p, span') || box.lastElementChild;

    if (titleEl && descEl && titleEl !== descEl) {
      titleEl.textContent = meta.title;
      descEl.textContent = msg;
    } else {
      box.innerHTML = `<div style="font-weight:800;font-size:10.5px;letter-spacing:0.6px;color:#ffd54a;">${meta.title}</div><div style="font-size:11.5px;margin-top:2px;">${msg}</div>`;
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
