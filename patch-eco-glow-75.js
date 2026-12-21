'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');

function writeOrPatch(relPath, content, isNew = false) {
  const full = path.join(process.cwd(), relPath);
  if (DRY_RUN) {
    console.log(`[DRY-RUN] Would ${isNew ? 'create' : 'patch'} ${relPath}`);
    return true;
  }
  if (!isNew && fs.existsSync(full)) {
    fs.copyFileSync(full, `${full}.bak`);
  }
  fs.writeFileSync(full, content, 'utf8');
  console.log(`[${isNew ? 'CREATED' : 'PATCHED'}] ${relPath}${isNew ? '' : ` (backup: ${relPath}.bak)`}`);
  return true;
}

function patchFile(relPath, replacerFn) {
  const full = path.join(process.cwd(), relPath);
  if (!fs.existsSync(full)) {
    console.log(`[SKIP] ${relPath} not found`);
    return;
  }
  const before = fs.readFileSync(full, 'utf8');
  const after = replacerFn(before);
  if (after !== before) {
    writeOrPatch(relPath, after, false);
  } else {
    console.log(`[NOOP] ${relPath} already eco-tuned`);
  }
}

// Replace GPU-stalling ctx.filter = 'brightness(2.0)' with zero-cost alpha blink
function stripExpensiveHitFilter(src) {
  return src
    .replace(/if \(this\.hitFlash > 0\) ctx\.filter = 'brightness\(2\.0\)';/g, 'if (this.hitFlash > 0) ctx.globalAlpha = 0.62;')
    .replace(/ctx\.filter = 'none';/g, 'ctx.globalAlpha = 1;');
}

// 1. Create js/eco_glow_75.js (global 75% glow cut + CSS blur/animation removal + DPR cap)
const ECO_RUNTIME = "'use strict';\n\n// =========================================================================\n// ECO GLOW & BATTERY SAVER (-75% GLOW / SHINE, PRESERVES CHAPTER ESSENCE)\n// - Cuts global core glows & soft orb halos by 75% (zero shadowBlur stalls)\n// - Replaces expensive CSS backdrop-filter blurs & continuous DOM repaints\n// - Caps mobile canvas DPR to 1.25 (cuts pixel fill-rate by ~60%)\n// - Throttles ambient glow trails while keeping silhouettes & colors crisp\n// =========================================================================\n\n(function initEcoGlow75() {\n  // 1. Scale GLOW_SETTINGS down by 75% (keep 25% subtle storybook essence)\n  if (typeof GLOW_SETTINGS !== 'undefined' && GLOW_SETTINGS) {\n    GLOW_SETTINGS.global = 0.075;\n    GLOW_SETTINGS.shadowBlurScale = 0.0;\n    GLOW_SETTINGS.haloRadiusScale = 0.25;\n    GLOW_SETTINGS.haloAlphaScale = 0.075;\n    GLOW_SETTINGS.godRayAlpha = 0.007;\n    GLOW_SETTINGS.waterfallAlpha = 0.009;\n    GLOW_SETTINGS.fogAlpha = 0.012;\n    GLOW_SETTINGS.starAlpha = 0.22;\n    GLOW_SETTINGS.moonAlpha = 0.55;\n    GLOW_SETTINGS.fireflyAlpha = 0.14;\n    GLOW_SETTINGS.maxParticles = 48;\n    GLOW_SETTINGS.fireflyCount = 6;\n  }\n\n  // 2. Replace heavy radial-gradient glows with ultra-light 25%-strength halos\n  //    (zero createRadialGradient per frame, zero shadowBlur!)\n  if (typeof window.drawSubtleCoreGlow === 'function') {\n    window.drawSubtleCoreGlow = function ecoSubtleCoreGlow(ctx, x, y, radius, color, time, phase, intensity) {\n      const r = Math.max(4, (radius || 16) * 0.62);\n      const mult = typeof intensity === 'number' ? intensity : 1.0;\n      const alpha = Math.min(0.14, 0.055 * mult);\n      ctx.save();\n      ctx.fillStyle = color || '#4ab8c4';\n      ctx.globalAlpha = alpha;\n      ctx.beginPath();\n      ctx.arc(x, y, r, 0, Math.PI * 2);\n      ctx.fill();\n      ctx.restore();\n    };\n  }\n\n  if (typeof window.drawSoftGlowOrb === 'function') {\n    window.drawSoftGlowOrb = function ecoSoftGlowOrb(ctx, x, y, radius, color, time, phase, bright) {\n      const r = Math.max(2.5, radius || 6);\n      ctx.save();\n      // Subtle 25% outer aura (flat circle, zero radial gradient)\n      ctx.fillStyle = color || '#4ab8c4';\n      ctx.globalAlpha = bright ? 0.18 : 0.12;\n      ctx.beginPath();\n      ctx.arc(x, y, r * 1.65, 0, Math.PI * 2);\n      ctx.fill();\n      // Crisp colored orb body\n      ctx.globalAlpha = 0.92;\n      ctx.beginPath();\n      ctx.arc(x, y, r, 0, Math.PI * 2);\n      ctx.fill();\n      // Tiny bright center dot so spells & shots stay super readable\n      ctx.fillStyle = '#ffffff';\n      ctx.globalAlpha = 0.65;\n      ctx.beginPath();\n      ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);\n      ctx.fill();\n      ctx.restore();\n    };\n  }\n\n  // 3. Inject Battery-Saving CSS Overrides\n  //    Removes GPU-heavy backdrop-filter blurs, glowing shadows & idle 60fps DOM animations\n  function injectEcoCSS() {\n    if (document.getElementById('eco-glow-75-css')) return;\n    const st = document.createElement('style');\n    st.id = 'eco-glow-75-css';\n    st.textContent = [\n      '.glass-panel, .touch-btn, #npc-tut-card, #wing-buff-pill {',\n      '  backdrop-filter: none !important;',\n      '  -webkit-backdrop-filter: none !important;',\n      '}',\n      '.glass-panel {',\n      '  background: linear-gradient(145deg, rgba(11, 8, 34, 0.93), rgba(20, 14, 46, 0.90)) !important;',\n      '  box-shadow: 0 2px 8px rgba(4, 3, 14, 0.45) !important;',\n      '}',\n      '.touch-btn {',\n      '  background: rgba(13, 10, 42, 0.72) !important;',\n      '  box-shadow: 0 2px 6px rgba(4, 3, 14, 0.4) !important;',\n      '}',\n      '.soft-heading { text-shadow: none !important; }',\n      '.game-title { filter: none !important; animation: none !important; }',\n      '.heart-icon { filter: none !important; }',\n      '.hud-coin { box-shadow: none !important; animation: none !important; }',\n      '.hud-diamond { box-shadow: none !important; }',\n      '.mana-fill { animation: none !important; }',\n      '.mana-shimmer { display: none !important; }',\n      '.neon-btn { box-shadow: 0 1px 4px rgba(4, 3, 14, 0.35) !important; }',\n      '.neon-btn.has-badge::after { box-shadow: none !important; }',\n      '.tut-lumi-orb, .npc-tut-orb { animation: none !important; box-shadow: 0 0 3px rgba(124, 247, 255, 0.25) !important; }',\n      '#tut-pointer { filter: none !important; text-shadow: 0 1px 3px #070516 !important; }',\n      '.tut-ptr-ripple { display: none !important; }',\n      '.tut-spotlight { animation: none !important; box-shadow: 0 0 0 2px rgba(255, 213, 74, 0.55) !important; }',\n      '.dragon-strike-btn { box-shadow: 0 0 4px rgba(255, 107, 53, 0.2) !important; }',\n      '.touch-btn.is-ready { box-shadow: 0 0 4px rgba(255, 213, 74, 0.25) !important; }'\n    ].join('\\n');\n    document.head.appendChild(st);\n  }\n  injectEcoCSS();\n\n  // 4. Cap DPR for big battery savings & trim ambient particle pools on Game\n  if (typeof Game !== 'undefined' && Game.prototype) {\n    const origResize = Game.prototype.resize;\n    if (typeof origResize === 'function') {\n      Game.prototype.resize = function () {\n        origResize.apply(this, arguments);\n        const isTouch = document.body && document.body.classList.contains('is-touch');\n        const cap = isTouch ? 1.25 : 1.5;\n        if (this.dpr > cap && this.canvas) {\n          this.dpr = cap;\n          this.canvas.width = Math.round(this.viewW * this.dpr);\n          this.canvas.height = Math.round(this.viewH * this.dpr);\n        }\n      };\n    }\n\n    const origStart = Game.prototype.start;\n    if (typeof origStart === 'function') {\n      Game.prototype.start = function () {\n        if (Array.isArray(this.stars) && this.stars.length > 24) this.stars.length = 24;\n        if (Array.isArray(this.fireflies) && this.fireflies.length > 6) this.fireflies.length = 6;\n        return origStart.apply(this, arguments);\n      };\n    }\n  }\n})();\n";
writeOrPatch('js/eco_glow_75.js', ECO_RUNTIME, true);

// 2. Patch js/constants.js (cut GLOW_SETTINGS by 75%)
patchFile('js/constants.js', (src) => {
  return src
    .replace(/const GLOW = 0\.3;/, 'const GLOW = 0.075;')
    .replace(/haloAlphaScale: 0\.3,/, 'haloAlphaScale: 0.075,')
    .replace(/godRayAlpha: 0\.028,/, 'godRayAlpha: 0.007,')
    .replace(/waterfallAlpha: 0\.036,/, 'waterfallAlpha: 0.009,')
    .replace(/fogAlpha: 0\.035,/, 'fogAlpha: 0.012,')
    .replace(/starAlpha: 0\.45,/, 'starAlpha: 0.22,')
    .replace(/fireflyAlpha: 0\.36,/, 'fireflyAlpha: 0.14,')
    .replace(/maxParticles: 150,/, 'maxParticles: 48,')
    .replace(/fireflyCount: 18/, 'fireflyCount: 6');
});

// 3. Patch js/enemies.js (remove GPU-stalling ctx.filter brightness pass)
patchFile('js/enemies.js', stripExpensiveHitFilter);

// 4. Patch js/game.js (cut spell trail & hut smoke particle spam + reduce flash glare)
patchFile('js/game.js', (src) => {
  return src
    .replace(/if \(Math\.random\(\) < 0\.5\) \{\s*\n\s*this\.spawnParticle\(\{ x: sp\.x/, 'if (Math.random() < 0.15) {\n        this.spawnParticle({ x: sp.x')
    .replace(/if \(this\.level\.witchHut && Math\.random\(\) < 0\.09\)/, 'if (this.level.witchHut && Math.random() < 0.03)')
    .replace(/this\.diamondFlash \* 0\.22/g, 'this.diamondFlash * 0.06')
    .replace(/Array\.from\(\{ length: 50 \}/, 'Array.from({ length: 24 }');
});

// 5. Patch js/biome_variety_upgrade.js (-75% Ch.2/14 magma falls, embers, aurora, lightning, black hole, sunburst)
patchFile('js/biome_variety_upgrade.js', (src) => {
  return src
    // Weather pool 42 -> 14 particles
    .replace(/for \(let i = 0; i < 42; i\+\+\)/, 'for (let i = 0; i < 14; i++)')
    // Distant volcanic magma falls (Ch.2 & Ch.14): 4 -> 2 subtle falls, -75% opacity
    .replace(/for \(let i = 0; i < 4; i\+\+\) \{\s*\n\s*const fx = \(\(i \* 380/, 'for (let i = 0; i < 2; i++) {\n          const fx = ((i * 680')
    .replace(/rgba\(255, 110, 40, 0\.55\)/g, 'rgba(255, 110, 40, 0.14)')
    .replace(/rgba\(255, 60, 80, 0\.08\)/g, 'rgba(255, 60, 80, 0.02)')
    // Abyss caustics & jellyfish
    .replace(/rgba\(110, 235, 255, 0\.06\)/g, 'rgba(110, 235, 255, 0.02)')
    .replace(/rgba\(130, 240, 255, 0\.16\)/g, 'rgba(130, 240, 255, 0.07)')
    // Black hole accretion glow
    .replace(/rgba\(213, 128, 255, 0\.45\)/g, 'rgba(213, 128, 255, 0.14)')
    .replace(/rgba\(255, 160, 80, 0\.18\)/g, 'rgba(255, 160, 80, 0.05)')
    // Boreal aurora curtains
    .replace(/rgba\(90, 255, 180, 0\.18\)/g, 'rgba(90, 255, 180, 0.05)')
    .replace(/rgba\(110, 220, 255, 0\.16\)/g, 'rgba(110, 220, 255, 0.045)')
    .replace(/rgba\(180, 130, 255, 0\.14\)/g, 'rgba(180, 130, 255, 0.04)')
    // Stormglass lightning flash -75%
    .replace(/this\.lightningAlpha = 0\.42;/g, 'this.lightningAlpha = 0.12;')
    .replace(/this\.lightningAlpha \* 0\.45/g, 'this.lightningAlpha * 0.25')
    // Dawn/Zenith sunburst rays -75%
    .replace(/rgba\(255, 210, 120, 0\.07\)/g, 'rgba(255, 210, 120, 0.02)')
    .replace(/rgba\(124, 247, 255, 0\.06\)/g, 'rgba(124, 247, 255, 0.018)')
    // Weather particle opacities (-65% to -75%)
    .replace(/rgba\(255, 130, 60, 0\.65\)/g, 'rgba(255, 130, 60, 0.20)')
    .replace(/rgba\(160, 245, 255, 0\.42\)/g, 'rgba(160, 245, 255, 0.15)')
    .replace(/rgba\(235, 250, 255, 0\.72\)/g, 'rgba(235, 250, 255, 0.24)')
    .replace(/rgba\(255, 180, 235, 0\.55\)/g, 'rgba(255, 180, 235, 0.18)')
    .replace(/rgba\(255, 235, 160, 0\.45\)/g, 'rgba(255, 235, 160, 0.15)');
});

// 6. Patch ALL Chapter 2-15 systems files (strip ctx.filter, tone down fire flares & bright fills, cut particle bursts)
for (let ch = 2; ch <= 15; ch++) {
  patchFile(`js/chapter${ch}_systems.js`, (src) => {
    let out = stripExpensiveHitFilter(src);

    // Trim particle burst counts on world triggers (10-14 -> 4-5)
    out = out
      .replace(/for \(let i = 0; i < 14; i\+\+\) \{\s*\n(\s*)const a = \(i \/ 14\)/g, 'for (let i = 0; i < 5; i++) {\n$1const a = (i / 5)')
      .replace(/for \(let i = 0; i < 12; i\+\+\) \{\s*\n(\s*)const a = \(i \/ 12\)/g, 'for (let i = 0; i < 4; i++) {\n$1const a = (i / 4)')
      .replace(/for \(let i = 0; i < 10; i\+\+\) \{\s*\n(\s*)const a = \(i \/ 10\)/g, 'for (let i = 0; i < 4; i++) {\n$1const a = (i / 4)');

    // Chapter-specific bright fills/flares toned down ~70-75% while keeping readable silhouettes
    if (ch === 2) {
      // Thermal Geyser erupting fire flare: muted ember plume + crisp thin outline
      out = out
        .replace(/rgba\(255, 107, 53, 0\.92\)/g, 'rgba(255, 107, 53, 0.30)')
        .replace(/rgba\(255, 213, 74, 0\.72\)/g, 'rgba(255, 195, 74, 0.22)');
    } else if (ch === 3) {
      out = out
        .replace(/rgba\(255, 224, 125, 0\.14\)/g, 'rgba(255, 224, 125, 0.045)')
        .replace(/rgba\(255, 224, 125, 0\.42\)/g, 'rgba(255, 224, 125, 0.24)');
    } else if (ch === 4) {
      out = out
        .replace(/rgba\(224, 123, 255, 0\.16\)/g, 'rgba(224, 123, 255, 0.05)')
        .replace(/rgba\(110, 242, 255, 0\.09\)/g, 'rgba(110, 242, 255, 0.03)')
        .replace(/Math\.sin\(frac \* Math\.PI\) \* 0\.48/g, 'Math.sin(frac * Math.PI) * 0.16');
    } else if (ch === 5) {
      out = out
        .replace(/rgba\(179, 136, 255, 0\.55\)/g, 'rgba(179, 136, 255, 0.20)');
    } else if (ch === 7) {
      out = out
        .replace(/rgba\(125, 255, 179, 0\.20\)/g, 'rgba(125, 255, 179, 0.06)')
        .replace(/rgba\(100, 255, 218, 0\.55\)/g, 'rgba(100, 255, 218, 0.20)');
    } else if (ch === 8) {
      out = out
        .replace(/0\.72 - i \* 0\.12/g, '0.28 - i * 0.05');
    } else if (ch === 10) {
      out = out
        .replace(/rgba\(255, 158, 181, 0\.35\)/g, 'rgba(255, 158, 181, 0.14)');
    } else if (ch === 14) {
      // Plasma Vent rising plume
      out = out
        .replace(/rgba\(213, 128, 255, 0\.65\)/g, 'rgba(213, 128, 255, 0.20)');
    }
    return out;
  });
}

// 7. Patch js/wing_potions.js & js/potions_overhaul.js (tone down wing aura & trail spawn rates)
patchFile('js/wing_potions.js', (src) => {
  return src
    .replace(/ctx\.globalAlpha = 0\.22;/g, 'ctx.globalAlpha = 0.06;')
    .replace(/Math\.random\(\) < \(airborne \? 0\.35 : 0\.12\)/g, 'Math.random() < (airborne ? 0.10 : 0.03)');
});

patchFile('js/potions_overhaul.js', (src) => {
  return src
    .replace(/rgba\(255, 229, 127, 0\.32\)/g, 'rgba(255, 229, 127, 0.09)')
    .replace(/rgba\(255, 213, 74, 0\.22\)/g, 'rgba(255, 213, 74, 0.07)')
    .replace(/this\.buffs\.phantomMist > 0 && Math\.random\(\) < 0\.32/g, 'this.buffs.phantomMist > 0 && Math.random() < 0.10');
});

// 8. Wire js/eco_glow_75.js at the very bottom of index.html (wraps everything cleanly)
patchFile('index.html', (before) => {
  if (before.includes('js/eco_glow_75.js')) return before;
  return before.includes('</body>')
    ? before.replace('</body>', '<script src="js/eco_glow_75.js"></script>\n</body>')
    : before + '\n<script src="js/eco_glow_75.js"></script>\n';
});

console.log('Eco-Glow (-75% glow/shine & battery saver) applied across all 15 chapters!');
