#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const ROOT = process.cwd();
const JS_DIR = path.join(ROOT, 'js');

function backupFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const bakPath = filePath + '.freeze.bak';
  if (!fs.existsSync(bakPath)) {
    fs.copyFileSync(filePath, bakPath);
    console.log('  [backup] Created ' + path.relative(ROOT, bakPath));
  }
}

function patchFile(relPath, marker, replacer) {
  const absPath = path.join(ROOT, relPath);
  if (!fs.existsSync(absPath)) {
    console.log('  [skip] ' + relPath + ' not found.');
    return;
  }
  const src = fs.readFileSync(absPath, 'utf8');
  if (src.includes(marker)) {
    console.log('  [skip] ' + relPath + ' already patched.');
    return;
  }
  const next = replacer(src);
  if (next === src) {
    console.log('  [warn] Could not match expected anchor in ' + relPath + '.');
    return;
  }
  if (DRY_RUN) {
    console.log('  [dry-run] Would patch ' + relPath);
  } else {
    backupFile(absPath);
    fs.writeFileSync(absPath, next, 'utf8');
    console.log('  [patch] Fixed ' + relPath);
  }
}

function run() {
  console.log('=== Patch: Fix Potions Tab Freeze (MutationObserver Loop) ===');
  console.log('Mode: ' + (DRY_RUN ? 'DRY RUN (no files modified)' : 'APPLY'));

  if (!fs.existsSync(JS_DIR)) {
    console.error('ERROR: js/ directory not found in ' + ROOT + '. Run from your game root directory.');
    process.exit(1);
  }

  // 1. Fix primary infinite loop in js/potion_bowl_mix.js
  patchFile('js/potion_bowl_mix.js', '/* freeze-fix-v1 */', function (src) {
    let out = src;

    // A. Only write textContent when label actually changes
    const oldTextLine = "btn.textContent = isChecked ? '✅ Added' : '☐ Mix';";
    const newTextLine = "const nextTxt = isChecked ? '✅ Added' : '☐ Mix';\n      if (btn.textContent !== nextTxt) btn.textContent = nextTxt; /* freeze-fix-v1 */";
    if (out.includes(oldTextLine)) {
      out = out.replace(oldTextLine, newTextLine);
    }

    // B. Coalesce MutationObserver callbacks via rAF and flush self-mutations
    const oldObs = [
      '    new MutationObserver(function () {',
      '      decorateSatchelCards();',
      '    }).observe(body, { childList: true, subtree: true });',
      '',
      '    new MutationObserver(function () {',
      '      if (!overlay.classList.contains(\'active\') && state.selected.length > 0) {',
      '        resetBowl(true);',
      '      } else if (overlay.classList.contains(\'active\')) {',
      '        decorateSatchelCards();',
      '      }',
      '    }).observe(overlay, { attributes: true, attributeFilter: [\'class\'] });'
    ].join('\n');

    const newObs = [
      '    let decRaf = 0;',
      '    let bodyObs = null;',
      '    function scheduleDecorate() {',
      '      if (decRaf) return;',
      '      decRaf = requestAnimationFrame(function () {',
      '        decRaf = 0;',
      '        if (bodyObs) bodyObs.disconnect();',
      '        decorateSatchelCards();',
      '        if (bodyObs) bodyObs.observe(body, { childList: true, subtree: true });',
      '      });',
      '    }',
      '    bodyObs = new MutationObserver(scheduleDecorate);',
      '    bodyObs.observe(body, { childList: true, subtree: true });',
      '',
      '    new MutationObserver(function () {',
      '      if (!overlay.classList.contains(\'active\') && state.selected.length > 0) {',
      '        resetBowl(true);',
      '      } else if (overlay.classList.contains(\'active\')) {',
      '        scheduleDecorate();',
      '      }',
      '    }).observe(overlay, { attributes: true, attributeFilter: [\'class\'] });'
    ].join('\n');

    if (out.includes(oldObs)) {
      out = out.replace(oldObs, newObs);
    }
    return out;
  });

  // 2. Harden js/potion_flask_visuals.js observers with rAF + disconnect while decorating
  patchFile('js/potion_flask_visuals.js', '/* freeze-fix-v1 */', function (src) {
    const oldBlock = [
      '    if (pBody && !pBody.dataset.pfObs) {',
      '      pBody.dataset.pfObs = \'1\';',
      '      new MutationObserver(decoratePotionModal).observe(pBody, { childList: true, subtree: true });',
      '    }',
      '    if (pOver && !pOver.dataset.pfObs) {',
      '      pOver.dataset.pfObs = \'1\';',
      '      new MutationObserver(decoratePotionModal).observe(pOver, { attributes: true, attributeFilter: [\'class\'] });',
      '    }',
      '',
      '    const hBody = document.getElementById(\'hatchery-modal-body\');',
      '    const hOver = document.getElementById(\'hatchery-overlay\');',
      '    if (hBody && !hBody.dataset.pfObs) {',
      '      hBody.dataset.pfObs = \'1\';',
      '      new MutationObserver(decorateHatcheryModal).observe(hBody, { childList: true, subtree: true });',
      '    }',
      '    if (hOver && !hOver.dataset.pfObs) {',
      '      hOver.dataset.pfObs = \'1\';',
      '      new MutationObserver(decorateHatcheryModal).observe(hOver, { attributes: true, attributeFilter: [\'class\'] });',
      '    }'
    ].join('\n');

    const newBlock = [
      '    /* freeze-fix-v1 */',
      '    let pRaf = 0, pObs = null;',
      '    function schedPotion() {',
      '      if (pRaf) return;',
      '      pRaf = requestAnimationFrame(function () {',
      '        pRaf = 0;',
      '        if (pObs) pObs.disconnect();',
      '        decoratePotionModal();',
      '        if (pObs && pBody) pObs.observe(pBody, { childList: true, subtree: true });',
      '      });',
      '    }',
      '    if (pBody && !pBody.dataset.pfObs) {',
      '      pBody.dataset.pfObs = \'1\';',
      '      pObs = new MutationObserver(schedPotion);',
      '      pObs.observe(pBody, { childList: true, subtree: true });',
      '    }',
      '    if (pOver && !pOver.dataset.pfObs) {',
      '      pOver.dataset.pfObs = \'1\';',
      '      new MutationObserver(schedPotion).observe(pOver, { attributes: true, attributeFilter: [\'class\'] });',
      '    }',
      '',
      '    const hBody = document.getElementById(\'hatchery-modal-body\');',
      '    const hOver = document.getElementById(\'hatchery-overlay\');',
      '    let hRaf = 0, hObs = null;',
      '    function schedHatch() {',
      '      if (hRaf) return;',
      '      hRaf = requestAnimationFrame(function () {',
      '        hRaf = 0;',
      '        if (hObs) hObs.disconnect();',
      '        decorateHatcheryModal();',
      '        if (hObs && hBody) hObs.observe(hBody, { childList: true, subtree: true });',
      '      });',
      '    }',
      '    if (hBody && !hBody.dataset.pfObs) {',
      '      hBody.dataset.pfObs = \'1\';',
      '      hObs = new MutationObserver(schedHatch);',
      '      hObs.observe(hBody, { childList: true, subtree: true });',
      '    }',
      '    if (hOver && !hOver.dataset.pfObs) {',
      '      hOver.dataset.pfObs = \'1\';',
      '      new MutationObserver(schedHatch).observe(hOver, { attributes: true, attributeFilter: [\'class\'] });',
      '    }'
    ].join('\n');

    return src.includes(oldBlock) ? src.replace(oldBlock, newBlock) : src;
  });

  // 3. Harden js/herb_visuals.js observer with rAF + disconnect while decorating
  patchFile('js/herb_visuals.js', '/* freeze-fix-v1 */', function (src) {
    const oldBlock = [
      '    if (pBody && !pBody.dataset.hvObs) {',
      '      pBody.dataset.hvObs = \'1\';',
      '      new MutationObserver(decorateHerbUI).observe(pBody, { childList: true, subtree: true });',
      '    }',
      '    if (pOver && !pOver.dataset.hvObs) {',
      '      pOver.dataset.hvObs = \'1\';',
      '      new MutationObserver(decorateHerbUI).observe(pOver, { attributes: true, attributeFilter: [\'class\'] });',
      '    }'
    ].join('\n');

    const newBlock = [
      '    /* freeze-fix-v1 */',
      '    let hRaf = 0, hObs = null;',
      '    function schedHerb() {',
      '      if (hRaf) return;',
      '      hRaf = requestAnimationFrame(function () {',
      '        hRaf = 0;',
      '        if (hObs) hObs.disconnect();',
      '        decorateHerbUI();',
      '        if (hObs && pBody) hObs.observe(pBody, { childList: true, subtree: true });',
      '      });',
      '    }',
      '    if (pBody && !pBody.dataset.hvObs) {',
      '      pBody.dataset.hvObs = \'1\';',
      '      hObs = new MutationObserver(schedHerb);',
      '      hObs.observe(pBody, { childList: true, subtree: true });',
      '    }',
      '    if (pOver && !pOver.dataset.hvObs) {',
      '      pOver.dataset.hvObs = \'1\';',
      '      new MutationObserver(schedHerb).observe(pOver, { attributes: true, attributeFilter: [\'class\'] });',
      '    }'
    ].join('\n');

    return src.includes(oldBlock) ? src.replace(oldBlock, newBlock) : src;
  });

  console.log('\nDone!' + (DRY_RUN ? ' Re-run without --dry-run to apply.' : ' Hard-refresh the page and open the Potions tab to verify!'));
}

run();