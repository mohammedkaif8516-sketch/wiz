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

if (before.includes('/* sage-wizard-look */')) {
  console.log('[NOOP] Wizard look already applied to js/recipe_sage.js');
  process.exit(0);
}

const WIZARD_PATCH = `
/* sage-wizard-look */
(function upgradeRecipeSageToWizard() {
  if (typeof RecipeSageManager === 'undefined') return;

  RecipeSageManager.prototype.draw = function (ctx, t) {
    const g = this.game;
    const sage = this.getCurrentSage();
    if (!sage) return;

    const accent = sage.color || '#7cf7ff';
    const breathe = Math.sin(t * 2.4) * 0.8;

    ctx.save();
    ctx.translate(sage.x, sage.y);

    // Grounded shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wizard staff resting behind his right shoulder
    ctx.save();
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(18, -52 + breathe * 0.5);
    ctx.stroke();

    // Staff crystal orb + gentle pulse
    const orbY = -56 + breathe * 0.5;
    const orbPulse = 0.75 + Math.sin(t * 3.5) * 0.25;
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.22 * orbPulse;
    ctx.beginPath();
    ctx.arc(18, orbY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = accent;
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(18, orbY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Boots
    ctx.fillStyle = '#241814';
    ctx.beginPath();
    ctx.roundRect(-9, -4, 7, 5, 2);
    ctx.roundRect(2, -4, 7, 5, 2);
    ctx.fill();

    // Deep midnight-indigo wizard robe with flared hem
    ctx.fillStyle = '#1b173d';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-15, -2);
    ctx.lineTo(-10, -30 + breathe);
    ctx.lineTo(10, -30 + breathe);
    ctx.lineTo(15, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mystic gold belt & subtle starry trim on robe hem
    ctx.fillStyle = '#e0ad42';
    ctx.fillRect(-11, -15 + breathe, 22, 3);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(-12, -5.5, 24, 1.5);
    ctx.globalAlpha = 1;

    // Wide wizard sleeves
    ctx.fillStyle = '#241e52';
    ctx.beginPath();
    ctx.moveTo(-10, -28 + breathe);
    ctx.lineTo(-16, -16 + breathe);
    ctx.lineTo(-9, -15 + breathe);
    ctx.closePath();
    ctx.moveTo(10, -28 + breathe);
    ctx.lineTo(16, -16 + breathe);
    ctx.lineTo(9, -15 + breathe);
    ctx.closePath();
    ctx.fill();

    // Warm visible face
    ctx.fillStyle = '#f2c79d';
    ctx.beginPath();
    ctx.arc(0, -36 + breathe, 8.2, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & bushy wizard eyebrows
    ctx.fillStyle = '#1b1424';
    ctx.beginPath();
    ctx.arc(-3, -37 + breathe, 1.35, 0, Math.PI * 2);
    ctx.arc(3, -37 + breathe, 1.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#e8e4f0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-5.5, -39.5 + breathe);
    ctx.lineTo(-1.5, -39 + breathe);
    ctx.moveTo(1.5, -39 + breathe);
    ctx.lineTo(5.5, -39.5 + breathe);
    ctx.stroke();

    // Long flowing silver-white wizard beard
    ctx.fillStyle = '#ece9f5';
    ctx.beginPath();
    ctx.moveTo(-6.5, -33 + breathe);
    ctx.quadraticCurveTo(-7, -23 + breathe, 0, -17 + breathe);
    ctx.quadraticCurveTo(7, -23 + breathe, 6.5, -33 + breathe);
    ctx.closePath();
    ctx.fill();

    // Tall, slightly crooked pointed wizard hat
    ctx.fillStyle = '#191438';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;

    // Wide brim
    ctx.beginPath();
    ctx.ellipse(0, -42.5 + breathe, 16, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointed cone with classic wizard bend
    ctx.beginPath();
    ctx.moveTo(-9, -43 + breathe);
    ctx.quadraticCurveTo(-5, -58 + breathe, -1, -67 + breathe);
    ctx.quadraticCurveTo(5, -62 + breathe, 8.5, -55 + breathe);
    ctx.lineTo(9, -43 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold hatband & star emblem
    ctx.fillStyle = '#e0ad42';
    ctx.fillRect(-8.5, -45.5 + breathe, 17, 2.8);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, -51 + breathe, 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Open leather grimoire held in both hands
    const bookY = -19 + breathe;
    ctx.fillStyle = '#6b3e26';
    ctx.strokeStyle = '#e0ad42';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-10, bookY - 5, 20, 11, 2);
    ctx.fill();
    ctx.stroke();

    // Open cream pages with ink lines
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(-8.5, bookY - 4, 8, 8.5);
    ctx.fillRect(0.5, bookY - 4, 8, 8.5);
    ctx.fillStyle = '#8a7965';
    ctx.fillRect(-7, bookY - 2, 5, 1);
    ctx.fillRect(-7, bookY + 0.5, 4.5, 1);
    ctx.fillRect(2, bookY - 2, 5, 1);
    ctx.fillRect(2, bookY + 0.5, 4, 1);

    // Subtle page-turning animation while talking
    if (this._dlgActive) {
      const cycle = (t * 1.45) % 1.35;
      if (cycle < 0.85) {
        const u = cycle / 0.85;
        const eased = 0.5 - 0.5 * Math.cos(u * Math.PI);
        const edgeX = Math.cos(eased * Math.PI) * 8;
        const liftY = Math.sin(eased * Math.PI) * 3.4;

        ctx.fillStyle = 'rgba(70, 50, 30, 0.18)';
        ctx.fillRect(Math.min(0, edgeX), bookY - 3.5, Math.abs(edgeX), 8);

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

    // Hands gripping the book edges
    ctx.fillStyle = '#f2c79d';
    ctx.beginPath();
    ctx.arc(-9.5, bookY + 1, 2.5, 0, Math.PI * 2);
    ctx.arc(9.5, bookY + 1, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Cooldown badge above hat when recharging
    if (this.cooldown > 0) {
      const secs = Math.ceil(this.cooldown);
      ctx.fillStyle = 'rgba(10, 8, 28, 0.85)';
      ctx.beginPath();
      ctx.roundRect(-20, -86, 40, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd54a';
      ctx.font = '800 10px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(\`\${secs}s\`, 0, -74);
    }

    // Interact prompt when player approaches
    if (this.isPlayerNear()) {
      const label = this.cooldown > 0
        ? \`\${g.promptKey()} \${sage.name} (\${Math.ceil(this.cooldown)}s)\`
        : \`\${g.promptKey()} \${sage.name}: Free Recipe\`;
      g.queueLabel(ctx, label, sage.x, sage.y - (this.cooldown > 0 ? 96 : 76));
    }

    ctx.restore();
  };
})();
`;

if (DRY_RUN) {
  console.log('[DRY-RUN] Would update Recipe Sage to wizard look in js/recipe_sage.js');
} else {
  fs.copyFileSync(sagePath, `${sagePath}.bak`);
  fs.writeFileSync(sagePath, before + WIZARD_PATCH, 'utf8');
  console.log('[PATCHED] js/recipe_sage.js (backup: js/recipe_sage.js.bak)');
}