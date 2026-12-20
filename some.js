'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const filePath = path.join(process.cwd(), 'js/game.js');

if (!fs.existsSync(filePath)) {
  console.error('[ERR] js/game.js not found.');
  process.exit(1);
}

let src = fs.readFileSync(filePath, 'utf8');
let patched = 0;

const replacements = [
  [
    `this.visualTutStep = 0; // 0:Move, 1:Jump, 2:Cast, 3:Talk Oakhart, 4:Hatch Egg, 5:Done`,
    `this.visualTutStep = 0; // 0:Move, 1:Jump, 2:Cast, 3:Talk Oakhart, 4:Hatch Egg, 5:Climb Vine, 6:Brew Potion, 7:Done\n    this._tutBrewed = false;`
  ],
  [
    `else if (this.dragons.length > 0 || this.quests.completed.length > 0) this.visualTutStep = 5;`,
    `else if (this.dragons.length > 0 || this.quests.completed.length > 0) this.visualTutStep = 7;`
  ],
  [
    `      const qty = isMasterwork ? 2 : 1;\n      this.potions[rec.id] = (this.potions[rec.id] || 0) + qty;`,
    `      const qty = isMasterwork ? 2 : 1;\n      this.potions[rec.id] = (this.potions[rec.id] || 0) + qty;\n      this._tutBrewed = true;`
  ],
  [
    `    if (this.mode !== 'playing' || this.visualTutStep >= 5) {
      bar.classList.remove('visible');
      this.clearTutSpotlights();
      return;
    }

    // Advance steps based on live player actions
    if (this.visualTutStep === 0 && Math.abs(this.player.vx) > 60) {
      this.visualTutStep = 1;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 1 && !this.player.onGround && this.player.vy < -120) {
      this.visualTutStep = 2;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 2 && this.player.castCharge > 0) {
      this.visualTutStep = 3;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 3 && (this.quests.active.length > 0 || this.quests.completed.length > 0)) {
      this.visualTutStep = 4;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 4 && this.dragons.length > 0) {
      this.visualTutStep = 5;
      this.audio.playQuestComplete();
      this.addFloatingText(this.player.x, this.player.y - 68, 'Tutorial Complete!', PALETTE.gold);
      this.saveProgress();
      bar.classList.remove('visible');
      this.clearTutSpotlights();
      return;
    }

    const isTouch = document.body.classList.contains('is-touch');
    const steps = [
      { text: isTouch ? 'Tap & hold ← / → to move' : 'Press [A] / [D] to move left & right', ids: ['touch-left', 'touch-right'] },
      { text: isTouch ? 'Tap ↑ to jump over ledges' : 'Press [SPACE] to jump', ids: ['touch-jump'] },
      { text: isTouch ? 'Tap ✦ to cast Light Bolt' : 'Press [F] to cast your selected spell', ids: ['touch-cast'] },
      { text: isTouch ? 'Walk to Elder Oakhart & tap E' : 'Walk to Elder Oakhart & press [E] to talk', ids: ['touch-interact'] },
      { text: 'Open Hatchery & pour Glow Potion to hatch your Forest Egg!', ids: ['btn-hatchery'] }
    ];

    const cur = steps[this.visualTutStep];
    bar.classList.add('visible');
    document.getElementById('itut-step').textContent = \`Step \${this.visualTutStep + 1}/5\`;`,
    `    if (this.mode !== 'playing' || this.visualTutStep >= 7) {
      bar.classList.remove('visible');
      this.clearTutSpotlights();
      return;
    }

    // Advance steps based on live player actions
    if (this.visualTutStep === 0 && Math.abs(this.player.vx) > 60) {
      this.visualTutStep = 1;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 1 && !this.player.onGround && this.player.vy < -120) {
      this.visualTutStep = 2;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 2 && this.player.castCharge > 0) {
      this.visualTutStep = 3;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 3 && (this.quests.active.length > 0 || this.quests.completed.length > 0)) {
      this.visualTutStep = 4;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 4 && this.dragons.length > 0) {
      this.visualTutStep = 5;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 5 && this.player.climbing) {
      this.visualTutStep = 6;
      this.audio.playPickup(false);
    } else if (this.visualTutStep === 6 && this._tutBrewed) {
      this.visualTutStep = 7;
      this.audio.playQuestComplete();
      this.addFloatingText(this.player.x, this.player.y - 68, 'Tutorial Complete!', PALETTE.gold);
      this.saveProgress();
      bar.classList.remove('visible');
      this.clearTutSpotlights();
      return;
    }

    const isTouch = document.body.classList.contains('is-touch');
    const steps = [
      { text: isTouch ? 'Tap & hold ← / → to move' : 'Press [A] / [D] to move left & right', ids: ['touch-left', 'touch-right'] },
      { text: isTouch ? 'Tap ↑ to jump over ledges' : 'Press [SPACE] to jump', ids: ['touch-jump'] },
      { text: isTouch ? 'Tap ✦ to cast Light Bolt' : 'Press [F] to cast your selected spell', ids: ['touch-cast'] },
      { text: isTouch ? 'Walk to Elder Oakhart & tap E' : 'Walk to Elder Oakhart & press [E] to talk', ids: ['touch-interact'] },
      { text: 'Open Hatchery & pour Glow Potion to hatch your Forest Egg!', ids: ['btn-hatchery'] },
      { text: isTouch ? 'Walk to the glowing vine & hold ↑ to climb' : 'Walk to the glowing vine & hold [W]/[↑] to climb', ids: ['touch-jump'] },
      { text: isTouch ? 'Stand by Witch Morwenna\\'s Cauldron, tap E & brew a potion!' : 'Stand by Witch Morwenna\\'s Cauldron, press [E] & brew a potion!', ids: ['touch-interact'] }
    ];

    const cur = steps[this.visualTutStep];
    bar.classList.add('visible');
    document.getElementById('itut-step').textContent = \`Step \${this.visualTutStep + 1}/7\`;`
  ],
  [
    `    if (this.mode === 'playing' && this.level.id === 'level1' && this.visualTutStep === 3) {
      const ox = NPC_DEFS.oakhart.x, oy = NPC_DEFS.oakhart.y - 26;
      const pulse = 26 + Math.sin(t * 5) * 6;
      ctx.save();
      ctx.strokeStyle = hexToRgba(PALETTE.gold, 0.88);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ox, oy, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }`,
    `    if (this.mode === 'playing' && this.level.id === 'level1') {
      let bx = null, by = null;
      if (this.visualTutStep === 3) {
        bx = NPC_DEFS.oakhart.x; by = NPC_DEFS.oakhart.y - 26;
      } else if (this.visualTutStep === 5 && this.level.climbables && this.level.climbables[0]) {
        const cl = this.level.climbables[0];
        bx = cl.x + cl.w / 2; by = cl.y + cl.h - 42;
      } else if (this.visualTutStep === 6 && this.level.witchHut) {
        bx = this.level.witchHut.cauldronX; by = this.level.witchHut.cauldronY - 18;
      }
      if (bx !== null) {
        const pulse = 26 + Math.sin(t * 5) * 6;
        ctx.save();
        ctx.strokeStyle = hexToRgba(PALETTE.gold, 0.88);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(bx, by, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }`
  ],
  [
    `    if (skipTut) skipTut.addEventListener('click', () => {\n      this.visualTutStep = 5;`,
    `    if (skipTut) skipTut.addEventListener('click', () => {\n      this.visualTutStep = 7;`
  ],
  [
    `    if (replayTut) replayTut.addEventListener('click', () => {\n      this.visualTutStep = 0;`,
    `    if (replayTut) replayTut.addEventListener('click', () => {\n      this.visualTutStep = 0;\n      this._tutBrewed = false;`
  ]
];

for (const [needle, rep] of replacements) {
  if (!src.includes(needle)) {
    console.warn(`[MISS] ${needle.split('\n')[0]}...`);
    continue;
  }
  src = src.replace(needle, rep);
  patched++;
}

if (patched > 0) {
  if (DRY_RUN) {
    console.log(`[DRY-RUN] Would apply ${patched}/${replacements.length} blocks to js/game.js`);
  } else {
    fs.copyFileSync(filePath, `${filePath}.bak`);
    fs.writeFileSync(filePath, src, 'utf8');
    console.log(`[PATCHED] js/game.js (${patched}/${replacements.length} blocks, backup: js/game.js.bak)`);
  }
} else {
  console.log('[NOOP] Nothing changed.');
}