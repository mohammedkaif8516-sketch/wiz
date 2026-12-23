#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const ROOT = process.cwd();
const JS_DIR = path.join(ROOT, 'js');

function backupFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const bakPath = filePath + '.audit.bak';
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
    console.log('  [warn] Could not match expected anchors in ' + relPath + '.');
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
  console.log('=== Patch: Modal & 74-Dragon / 67-Level Performance Audit Fixes ===');
  console.log('Mode: ' + (DRY_RUN ? 'DRY RUN (no files modified)' : 'APPLY'));

  if (!fs.existsSync(JS_DIR)) {
    console.error('ERROR: js/ directory not found in ' + ROOT + '. Run from your game root directory.');
    process.exit(1);
  }

  // 1. js/secrets_mastery_moons.js: Fix Lantern .visible class bug + zero-churn Moon HUD pill
  patchFile('js/secrets_mastery_moons.js', '/* audit-fix-v1 */', function (src) {
    let out = src;

    // A. Fix Realm Guide Lantern class check (.visible vs .active)
    const oldLanternChk = "if (!modal || !modal.classList.contains('active') || !body || !SM.activeMoon) return;";
    const newLanternChk = "if (!modal || (!modal.classList.contains('visible') && !modal.classList.contains('active')) || !body || !SM.activeMoon) return; /* audit-fix-v1 */";
    if (out.includes(oldLanternChk)) {
      out = out.replace(oldLanternChk, newLanternChk);
    }

    // B. Eliminate per-frame DOM delete/recreate in injectMoonPill
    const oldMoonPill = [
      '  function injectMoonPill(g) {',
      '    ensureStyles();',
      '    const bar = document.getElementById(\'buffs-bar\');',
      '    if (!bar) return;',
      '    bar.querySelectorAll(\'.sm-moon-pill\').forEach(function (el) { el.remove(); });',
      '    if (!SM.activeMoon) return;',
      '    const sp = document.createElement(\'span\');',
      '    sp.className = \'sm-moon-pill\';',
      '    sp.style.borderColor = SM.activeMoon.color;',
      '    sp.style.color = SM.activeMoon.color;',
      '    sp.title = SM.activeMoon.desc;',
      '    sp.textContent = SM.activeMoon.icon + \' \' + SM.activeMoon.name;',
      '    bar.appendChild(sp);',
      '  }'
    ].join('\n');

    const newMoonPill = [
      '  let cachedMoonPill = null;',
      '  let lastMoonPillKey = \'\';',
      '  function injectMoonPill(g) {',
      '    const bar = document.getElementById(\'buffs-bar\');',
      '    if (!bar) return;',
      '    const m = SM.activeMoon;',
      '    const nextKey = m ? m.id : \'\';',
      '    if (nextKey === lastMoonPillKey && ((nextKey && cachedMoonPill && cachedMoonPill.parentNode === bar) || (!nextKey && (!cachedMoonPill || !cachedMoonPill.parentNode)))) return;',
      '    lastMoonPillKey = nextKey;',
      '    ensureStyles();',
      '    if (!m) {',
      '      if (cachedMoonPill && cachedMoonPill.parentNode) cachedMoonPill.remove();',
      '      return;',
      '    }',
      '    if (!cachedMoonPill) {',
      '      cachedMoonPill = document.createElement(\'span\');',
      '      cachedMoonPill.className = \'sm-moon-pill\';',
      '    }',
      '    cachedMoonPill.style.borderColor = m.color;',
      '    cachedMoonPill.style.color = m.color;',
      '    cachedMoonPill.title = m.desc;',
      '    cachedMoonPill.textContent = m.icon + \' \' + m.name;',
      '    if (cachedMoonPill.parentNode !== bar) bar.appendChild(cachedMoonPill);',
      '  }'
    ].join('\n');

    if (out.includes(oldMoonPill)) {
      out = out.replace(oldMoonPill, newMoonPill);
    }

    return out;
  });

  // 2. js/dragon_builds_personality.js: Cache species profiles, O(N) Hatchery lookup & zero-churn HUD pills
  patchFile('js/dragon_builds_personality.js', '/* audit-fix-v1 */', function (src) {
    let out = src;

    // A. Memoize getSpeciesProfile (eliminates 74 x 75 recipe scans per Hatchery open)
    const oldProfHead = '  function getSpeciesProfile(typeId) {';
    const newProfHead = '  const PROFILE_CACHE = new Map(); /* audit-fix-v1 */\n  function getSpeciesProfile(typeId) {\n    if (PROFILE_CACHE.has(typeId)) return PROFILE_CACHE.get(typeId);';
    if (out.includes(oldProfHead)) {
      out = out.replace(oldProfHead, newProfHead);
    }
    const oldProfRet = '    return { mood: mood, charm: charm, favHerb: favHerb, family: getFamily(typeId) };';
    const newProfRet = '    const prof = { mood: mood, charm: charm, favHerb: favHerb, family: getFamily(typeId) };\n    PROFILE_CACHE.set(typeId, prof);\n    return prof;';
    if (out.includes(oldProfRet)) {
      out = out.replace(oldProfRet, newProfRet);
    }

    // B. Eliminate per-frame DOM delete/recreate in injectHudPills
    const oldHudPills = [
      '  function injectHudPills(g) {',
      '    ensureStyles();',
      '    const bar = document.getElementById(\'buffs-bar\');',
      '    if (!bar || !g) return;',
      '',
      '    // Remove previous db pills before inserting fresh ones',
      '    bar.querySelectorAll(\'.db-hud-pill\').forEach(function (el) { el.remove(); });',
      '',
      '    const active = g.getActiveDragon ? g.getActiveDragon() : null;',
      '    const wing = DB.getWingman(g);',
      '    const syn = resolveSynergy(active, wing);',
      '    DB.activeSynergy = syn;',
      '',
      '    if (syn) {',
      '      const sp = document.createElement(\'span\');',
      '      sp.className = \'db-hud-pill\';',
      '      sp.style.borderColor = syn.color;',
      '      sp.style.color = syn.color;',
      '      sp.title = syn.desc;',
      '      sp.textContent = \'✦ \' + syn.name;',
      '      bar.appendChild(sp);',
      '    }',
      '',
      '    const elder = DB.getBestElderDragon(g);',
      '    if (elder) {',
      '      const ep = document.createElement(\'span\');',
      '      ep.className = \'db-hud-pill\' + (DB.catchUsed ? \' spent\' : \'\');',
      '      ep.title = DB.catchUsed ? \'Elder Dragon Catch recharges at next checkpoint\' : \'Elder Dragon Catch armed for pit or 3s water trap\';',
      '      ep.textContent = DB.catchUsed ? \'🐉○ Catch Used\' : \'🐉✓ Elder Catch\';',
      '      bar.appendChild(ep);',
      '    }',
      '  }'
    ].join('\n');

    const newHudPills = [
      '  let cachedSynPill = null;',
      '  let cachedElderPill = null;',
      '  let lastDbHudKey = \'\';',
      '  function injectHudPills(g) {',
      '    const bar = document.getElementById(\'buffs-bar\');',
      '    if (!bar || !g) return;',
      '    const active = g.getActiveDragon ? g.getActiveDragon() : null;',
      '    const wing = DB.getWingman(g);',
      '    const syn = resolveSynergy(active, wing);',
      '    DB.activeSynergy = syn;',
      '    const elder = DB.getBestElderDragon(g);',
      '    const nextKey = (syn ? syn.id : \'\') + \'|\' + (elder ? (DB.catchUsed ? \'U\' : \'R\') : \'\');',
      '    const synOk = syn ? (cachedSynPill && cachedSynPill.parentNode === bar) : (!cachedSynPill || !cachedSynPill.parentNode);',
      '    const eldOk = elder ? (cachedElderPill && cachedElderPill.parentNode === bar) : (!cachedElderPill || !cachedElderPill.parentNode);',
      '    if (nextKey === lastDbHudKey && synOk && eldOk) return;',
      '    lastDbHudKey = nextKey;',
      '    ensureStyles();',
      '    if (syn) {',
      '      if (!cachedSynPill) {',
      '        cachedSynPill = document.createElement(\'span\');',
      '        cachedSynPill.className = \'db-hud-pill\';',
      '      }',
      '      cachedSynPill.style.borderColor = syn.color;',
      '      cachedSynPill.style.color = syn.color;',
      '      cachedSynPill.title = syn.desc;',
      '      cachedSynPill.textContent = \'✦ \' + syn.name;',
      '      if (cachedSynPill.parentNode !== bar) bar.appendChild(cachedSynPill);',
      '    } else if (cachedSynPill && cachedSynPill.parentNode) {',
      '      cachedSynPill.remove();',
      '    }',
      '    if (elder) {',
      '      if (!cachedElderPill) cachedElderPill = document.createElement(\'span\');',
      '      cachedElderPill.className = \'db-hud-pill\' + (DB.catchUsed ? \' spent\' : \'\');',
      '      cachedElderPill.title = DB.catchUsed ? \'Elder Dragon Catch recharges at next checkpoint\' : \'Elder Dragon Catch armed for pit or 3s water trap\';',
      '      cachedElderPill.textContent = DB.catchUsed ? \'🐉○ Catch Used\' : \'🐉✓ Elder Catch\';',
      '      if (cachedElderPill.parentNode !== bar) bar.appendChild(cachedElderPill);',
      '    } else if (cachedElderPill && cachedElderPill.parentNode) {',
      '      cachedElderPill.remove();',
      '    }',
      '  }'
    ].join('\n');

    if (out.includes(oldHudPills)) {
      out = out.replace(oldHudPills, newHudPills);
    }

    // C. O(1) dragon lookup map in decorateMyDragons instead of O(N^2) .find() across 74 cards
    const oldLoopStart = '      // Enhance each Dragon card\n      const cards = body.querySelectorAll(\'.grid-cards > .item-card\');';
    const newLoopStart = '      // Enhance each Dragon card (O(1) ID map for 74+ dragons)\n      const dragonById = new Map();\n      (g.dragons || []).forEach(function (dr) { dragonById.set(dr.id, dr); });\n      const cards = body.querySelectorAll(\'.grid-cards > .item-card\');';
    if (out.includes(oldLoopStart)) {
      out = out.replace(oldLoopStart, newLoopStart);
    }
    const oldFind = '        const d = dId\n          ? (g.dragons || []).find(function (x) { return x.id === dId; })\n          : (g.dragons && g.dragons[idx]);';
    const newFind = '        const d = dId ? dragonById.get(dId) : (g.dragons && g.dragons[idx]);';
    if (out.includes(oldFind)) {
      out = out.replace(oldFind, newFind);
    }

    return out;
  });

  // 3. js/potion_flask_visuals.js: Skip Codex DOM scan on My Dragons / Nests tabs & mark scanned cards
  patchFile('js/potion_flask_visuals.js', '/* audit-fix-v1 */', function (src) {
    const oldCodex = [
      '      // Collection codex cards ("Hatch Potion: X")',
      '      body.querySelectorAll(\'.item-card\').forEach(function (card) {',
      '        if (card.dataset.pfCodexDone) return;'
    ].join('\n');

    const newCodex = [
      '      // Collection codex cards ("Hatch Potion: X") — only scan when Collection tab is active /* audit-fix-v1 */',
      '      const colTab = document.getElementById(\'htab-collection\');',
      '      if (!colTab || colTab.classList.contains(\'active\')) body.querySelectorAll(\'.item-card\').forEach(function (card) {',
      '        if (card.dataset.pfCodexDone) return;',
      '        card.dataset.pfCodexDone = \'1\';'
    ].join('\n');

    return src.includes(oldCodex) ? src.replace(oldCodex, newCodex) : src;
  });

  // 4. js/living_village.js: Cache ally rescue lookups & throttle HUD/74-dragon flock scans to 0.5s
  patchFile('js/living_village.js', '/* audit-fix-v1 */', function (src) {
    let out = src;

    // A. Cache findAllyRescueInfo by rescuedMap size so we allocate 0 objects/frame
    const oldRescueFn = '  // Returns { rescued: bool, levelId, levelName, bossName } for a Ch.2-15 ally\n  function findAllyRescueInfo(ally) {\n    const map = getRescuedMap();';
    const newRescueFn = [
      '  /* audit-fix-v1 */',
      '  let rescueInfoCache = new Map();',
      '  let rescueInfoCacheSize = -1;',
      '  // Returns { rescued: bool, levelId, levelName, bossName } for a Ch.2-15 ally',
      '  function findAllyRescueInfo(ally) {',
      '    if (!ally) return { rescued: false, levelId: null, levelName: \'\', bossName: \'\' };',
      '    const map = getRescuedMap();',
      '    const mapSize = Object.keys(map).length;',
      '    if (mapSize !== rescueInfoCacheSize) {',
      '      rescueInfoCache.clear();',
      '      rescueInfoCacheSize = mapSize;',
      '    }',
      '    if (rescueInfoCache.has(ally.id)) return rescueInfoCache.get(ally.id);'
    ].join('\n');

    if (out.includes(oldRescueFn)) {
      out = out.replace(oldRescueFn, newRescueFn);
      // Store computed results in rescueInfoCache
      out = out.replace(
        "        return {\n          rescued: true,\n          levelId: lvlId,\n          levelName: (lv && lv.name) || lvlId,\n          bossName: (lv && lv.miniBoss && lv.miniBoss.name) || 'Realm Guardian'\n        };",
        "        const resObj = {\n          rescued: true,\n          levelId: lvlId,\n          levelName: (lv && lv.name) || lvlId,\n          bossName: (lv && lv.miniBoss && lv.miniBoss.name) || 'Realm Guardian'\n        };\n        rescueInfoCache.set(ally.id, resObj);\n        return resObj;"
      );
      out = out.replace(
        "    return {\n      rescued: false,\n      levelId: introId,\n      levelName: (introLv && introLv.name) || ('Chapter ' + ally.ch),\n      bossName: (introLv && introLv.miniBoss && introLv.miniBoss.name) || ('Chapter ' + ally.ch + ' Boss')\n    };",
        "    const missObj = {\n      rescued: false,\n      levelId: introId,\n      levelName: (introLv && introLv.name) || ('Chapter ' + ally.ch),\n      bossName: (introLv && introLv.miniBoss && introLv.miniBoss.name) || ('Chapter ' + ally.ch + ' Boss')\n    };\n    rescueInfoCache.set(ally.id, missObj);\n    return missObj;"
      );
    }

    // B. Throttle ensureHudButton & syncDragonFlock to 0.5s intervals (instead of 60Hz)
    const oldUpdateHead = [
      '  function updateLivingVillage(g, dt) {',
      '    ensureHudButton(g);',
      '    if (!g || !g.level || g.level.id !== \'level1\') return;',
      '    expandLevel1(g.level);',
      '    syncDragonFlock(g);'
    ].join('\n');

    const newUpdateHead = [
      '  let hudPollCd = 0;',
      '  let flockPollCd = 0;',
      '  function updateLivingVillage(g, dt) {',
      '    hudPollCd -= dt;',
      '    if (hudPollCd <= 0) {',
      '      hudPollCd = 0.5;',
      '      ensureHudButton(g);',
      '    }',
      '    if (!g || !g.level || g.level.id !== \'level1\') return;',
      '    expandLevel1(g.level);',
      '    flockPollCd -= dt;',
      '    if (flockPollCd <= 0) {',
      '      flockPollCd = 0.5;',
      '      syncDragonFlock(g);',
      '    }'
    ].join('\n');

    if (out.includes(oldUpdateHead)) {
      out = out.replace(oldUpdateHead, newUpdateHead);
    }

    return out;
  });

  console.log('\nDone!' + (DRY_RUN ? ' Re-run without --dry-run to apply.' : ' Hard-refresh and verify Hatchery, Map, Realm Guide Lantern & Level 1!'));
}

run();