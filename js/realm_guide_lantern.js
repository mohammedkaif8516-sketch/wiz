'use strict';

// =========================================================================
// FLOATING REALM GUIDE LANTERN (ALL LEVELS 1-67)
// Floats gently in the safe spawn zone of every level.
// Tap directly on the lantern (or press [E] underneath) to view what is
// new in this level: Buffs, Threats, Boss Twist, NPCs & Hidden Eggs.
// Strict Eco/Battery Safe: Viewport-culled, flat fills, zero backdrop-filter
// =========================================================================

(function initRealmGuideLantern() {
  const CH1_SUMMARIES = {
    level1: {
      buffs: ['Plant & infuse Living Trees in Rootbound Village for Gold, Mana & herbs.', 'Brew potions at Witch Morwenna Cauldron and hatch dragons at Starlight Hatchery.'],
      threats: ['Thorn creepers and Cursed Wisps patrol the eastern woods.', 'Mini-Boss: Elder Bramble Guardian guards the realm portal.'],
      npcs: ['Elder Oakhart, Witch Morwenna, Archmage Zephyr (unlocks Double Jump), and Pip the Forager.']
    },
    level2: {
      buffs: ['Drink a Glow Potion to expand Lumi light radius from 195px to 310px in the dark roots.'],
      threats: ['Dim underground root caverns with Thorn creepers and Wisps.', 'Keep near glowing cave crystals and checkpoints for extra visibility.'],
      npcs: ['Explore crystal alcoves for hidden Mana, ingredients, and Dragon Eggs.']
    },
    level3: {
      buffs: ['Ride rising Wind Updraft ribbons to soar between high fairy canopy boughs.'],
      threats: ['Wide sky gaps and patrolling aerial Wisps across upper boughs.'],
      npcs: ['Watch high ledges for rare herbs, Diamonds, and Dragon Eggs.']
    },
    level4: {
      buffs: ['Frost Shield [3] and Featherfall / Storm Jump potions make crossing toxic bog waters effortless.'],
      threats: ['Deep bog pools and denser Thorn + Wisp ambushes guarding narrow planks.'],
      npcs: ['Search upper vine routes for bonus Dragon Scales and treasure.']
    },
    level5: {
      buffs: ['Combine Wind Updrafts, Double Jump, and Fire Burst [2] to climb the Wizard Spire.'],
      threats: ['Storm-lit spire ascent culminating in Chapter 1 Finale Boss Malakor.'],
      npcs: ['Clearing Level 5 unlocks Chapter 2 and Offensive Dragons!']
    }
  };

  const MECH_HINTS = [
    ['geysers',       'Thermal Geysers erupt on a beat (Frost Shield turns eruptions into a super-jump).'],
    ['jellyPads',     'Abyssal Jelly-Pads bounce you skyward and restore +15 Mana.'],
    ['chronoFields',  'Chrono-Distortion Fields slow enemy shots and speed up Dragon Strike recharge.'],
    ['warpPads',      'Linked Warp Pads [E] teleport you cleanly between upper and lower vaults.'],
    ['gravityWells',  'Violet Gravity Wells cut gravity so you can float to high ledges.'],
    ['dreamMirrors',  'Dream Mirrors launch you in a fast Starlight Dash across wide chasms.'],
    ['slingshots',    'Singularity Slingshots catapult you across cosmic gaps and restore +20 Mana.'],
    ['auroraStreams', 'Aurora Streams carry you effortlessly and grant a Frost Shield.'],
    ['duneSpirals',   'Golden Dune Spirals launch you skyward with a 4s Speed Boost.'],
    ['conduits',      'Lightning Conduits arc you upward and restore +25 Mana.'],
    ['dawnPrisms',    'Dawn Prisms launch you skyward, heal +1 Heart & restore +30 Mana.'],
    ['obelisks',      'Eclipse Obelisks launch you skyward and award +15 Gold on first trigger.'],
    ['sporePods',     'Spore Pods bounce you high, heal +1 Heart & award +20 Gold.'],
    ['chronoGears',   'Chrono Gears launch you skyward with 3s Time Slow & +25 Gold.'],
    ['plasmaVents',   'Plasma Vents launch you skyward with 4s Cloak & +30 Gold.'],
    ['zenithGates',   'Zenith Gates launch you skyward with +2 Hearts, +40 Mana & +35 Gold.'],
    ['skyLanterns',   'Sky-Lanterns float you gently skyward with +1 Heart, +20 Mana & +30 Gold.'],
    ['relicPedestals','Relic Pedestals [E] let you trade Gold for powerful combat buffs before the boss.']
  ];

  const THREAT_TAGS = new Set([
    'THREAT', 'HAZARD', 'BOSS TWIST', 'HEAT', 'CHILL', 'METEORS', 'TRAPS',
    'MINES', 'JETS', 'BLADES', 'BOMBS', 'PLUMES', 'LANCES', 'FINALE', 'GRAND FINALE', 'DUET', 'SYMPHONY'
  ]);
  const NPC_TAGS = new Set([
    'TRADER', 'RIDDLE', 'TRIAL', 'RELAY', 'ALLY', 'SMUGGLER', 'ARENA', 'NPC',
    'CRAFTER', 'SLALOM', 'NOMAD', 'ANGLER', 'BROKER', 'HERBALIST', 'SMITH',
    'FORGER', 'PILOT', 'DUEL', 'FINAL TRIAL', 'ARTIST', 'KOI', 'HOST', 'POET',
    'GLIDE', 'KITES', 'SHRINE', 'TOUR', 'HARPIST', 'REUNION'
  ]);

  let liveGame = null;
  let lanternPos = { x: 174, y: 488, groundY: 610, levelId: null };
  let modalEl = null;
  let titleEl = null;
  let subEl = null;
  let bodyEl = null;
  let replayBtnEl = null;
  let openLevelId = null;

  function computeLanternPos(g) {
    if (!g || !g.level) return lanternPos;
    if (lanternPos.levelId === g.level.id) return lanternPos;

    const spawn = g.level.spawn || { x: 120, y: 540 };
    const lx = Math.max(150, Math.round(spawn.x + 54));
    let groundY = 610;
    const plats = g.level.platforms || [];
    for (let i = 0; i < plats.length; i++) {
      const pl = plats[i];
      if (pl && pl.y < 2000 && lx >= pl.x && lx <= pl.x + pl.w && pl.y >= 420) {
        groundY = pl.y;
        break;
      }
    }
    lanternPos = {
      x: lx,
      y: Math.max(220, groundY - 122),
      groundY: groundY,
      levelId: g.level.id
    };
    return lanternPos;
  }

  function buildLevelBrief(g) {
    const lv = g && g.level;
    if (!lv) return null;
    const id = lv.id;
    const ch = lv.chapter || 1;
    const spec = window.LevelIdentity ? window.LevelIdentity.getSpec(id) : null;

    const buffs = [];
    const threats = [];
    const npcs = [];
    const extras = [];

    if (CH1_SUMMARIES[id]) {
      CH1_SUMMARIES[id].buffs.forEach(function (s) { buffs.push(s); });
      CH1_SUMMARIES[id].threats.forEach(function (s) { threats.push(s); });
      CH1_SUMMARIES[id].npcs.forEach(function (s) { npcs.push(s); });
    }

    // Pull curated Buff / Threat / NPC items from LevelIdentity spec tutorials
    if (spec && Array.isArray(spec.tutorials)) {
      for (let i = 0; i < spec.tutorials.length; i++) {
        const tut = spec.tutorials[i];
        const tag = String(tut.tag || '').toUpperCase();
        const line = (tut.title ? tut.title + ': ' : '') + (tut.sub || '');
        if (THREAT_TAGS.has(tag)) threats.push(line);
        else if (NPC_TAGS.has(tag)) npcs.push(line);
        else buffs.push(line);
      }
    }

    // Add active chapter traversal mechanics present on this level
    for (let i = 0; i < MECH_HINTS.length; i++) {
      const key = MECH_HINTS[i][0];
      if (Array.isArray(lv[key]) && lv[key].length > 0) {
        extras.push(MECH_HINTS[i][1]);
      }
    }

    // Hidden Dragon Eggs in this level
    if (Array.isArray(lv.collectibles) && typeof DRAGON_TYPES !== 'undefined') {
      const eggs = [];
      for (let i = 0; i < lv.collectibles.length; i++) {
        const col = lv.collectibles[i];
        if (col && col.kind === 'egg' && DRAGON_TYPES[col.dragonType]) {
          const dt = DRAGON_TYPES[col.dragonType];
          eggs.push(dt.name + ' (' + dt.title + ')');
        }
      }
      if (eggs.length) extras.push('Hidden Dragon Egg' + (eggs.length > 1 ? 's' : '') + ': ' + eggs.join(', ') + '.');
    }

    // Boss info
    if (lv.miniBoss && lv.miniBoss.name) {
      const bossPrefix = ch === 16 ? 'Harmonious Guardian: ' : 'Realm Boss: ';
      threats.push(bossPrefix + lv.miniBoss.name + '.');
    }

    // Chapter rescue NPC if present on this level
    if (window.ChapterNPCs && window.ChapterNPCs.npc && window.ChapterNPCs.npc.def) {
      const nd = window.ChapterNPCs.npc.def;
      const saved = window.ChapterNPCs.npc.state === 'freed';
      npcs.push(nd.name + ' (' + nd.role + ') — ' + (saved ? 'Resting at camp (talk for tip + Full Mana).' : 'Trapped in the boss arena! Rescue for Gold, Diamonds & combat aid.'));
    }

    return {
      title: lv.name || id,
      chapter: ch,
      desc: lv.desc || 'Explore this realm, collect treasures, and reach the portal.',
      buffs: buffs,
      threats: threats,
      npcs: npcs,
      extras: extras,
      hasMicroTut: !!(spec && Array.isArray(spec.tutorials) && spec.tutorials.length)
    };
  }

  function ensureStyles() {
    if (document.getElementById('realm-lantern-style')) return;
    const st = document.createElement('style');
    st.id = 'realm-lantern-style';
    st.textContent = [
      '#realm-lantern-modal {',
      '  position: absolute;',
      '  inset: 0;',
      '  z-index: 52;',
      '  display: none;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 12px;',
      '  background: rgba(6, 4, 18, 0.72);',
      '  font-family: var(--font-ui, "Trebuchet MS", sans-serif);',
      '}',
      '#realm-lantern-modal.visible { display: flex; }',
      '.rl-card {',
      '  width: min(92vw, 470px);',
      '  max-height: min(84vh, 460px);',
      '  display: flex;',
      '  flex-direction: column;',
      '  background: #100c29;',
      '  border: 1.8px solid #ffd07a;',
      '  border-radius: 14px;',
      '  color: #f4f9ff;',
      '  overflow: hidden;',
      '}',
      '.rl-head {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  padding: 10px 13px 8px;',
      '  border-bottom: 1px solid rgba(255, 208, 122, 0.25);',
      '  background: rgba(34, 22, 66, 0.75);',
      '}',
      '.rl-title { font-size: 14px; font-weight: 800; color: #fff3d6; line-height: 1.2; }',
      '.rl-sub { font-size: 10.5px; color: #b9d9f2; margin-top: 2px; line-height: 1.25; }',
      '.rl-close {',
      '  padding: 5px 11px; min-height: 30px; border-radius: 8px;',
      '  border: 1.4px solid #ffd07a; background: #261b47; color: #fff3d6;',
      '  font-size: 11px; font-weight: 800; cursor: pointer; flex-shrink: 0; touch-action: manipulation;',
      '}',
      '.rl-body {',
      '  padding: 9px 13px;',
      '  overflow-y: auto;',
      '  -webkit-overflow-scrolling: touch;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 8px;',
      '}',
      '.rl-sec { background: rgba(24, 18, 52, 0.85); border: 1px solid rgba(155, 130, 220, 0.28); border-radius: 10px; padding: 7px 10px; }',
      '.rl-sec-h { font-size: 10px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 4px; }',
      '.rl-sec-h.buff { color: #7cf7ff; }',
      '.rl-sec-h.threat { color: #ff8aa8; }',
      '.rl-sec-h.npc { color: #ffd07a; }',
      '.rl-sec-h.extra { color: #a7ffeb; }',
      '.rl-list { margin: 0; padding-left: 15px; font-size: 11.5px; color: #e8f2fc; line-height: 1.35; }',
      '.rl-list li { margin-bottom: 3px; }',
      '.rl-foot {',
      '  display: flex; gap: 8px; justify-content: flex-end;',
      '  padding: 8px 13px 10px;',
      '  border-top: 1px solid rgba(255, 208, 122, 0.2);',
      '}',
      '.rl-btn {',
      '  padding: 6px 12px; min-height: 32px; border-radius: 9px;',
      '  border: 1.4px solid #7cf7ff; background: #19244a; color: #ffffff;',
      '  font-size: 11px; font-weight: 800; cursor: pointer; touch-action: manipulation;',
      '}',
      '.rl-btn.gold { border-color: #ffd07a; background: #3b2618; color: #fff3d6; }',
      'body.is-touch .rl-card { width: min(86vw, 440px); max-height: 82vh; }',
      'body.is-touch .rl-title { font-size: 13px; }',
      'body.is-touch .rl-list { font-size: 11px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    ensureStyles();
    const host = document.getElementById('game-container') || document.body;
    modalEl = document.createElement('div');
    modalEl.id = 'realm-lantern-modal';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-label', 'Realm Guide Lantern');
    modalEl.innerHTML = [
      '<div class="rl-card" id="rl-card">',
      '  <div class="rl-head">',
      '    <div>',
      '      <div class="rl-title" id="rl-title"></div>',
      '      <div class="rl-sub" id="rl-sub"></div>',
      '    </div>',
      '    <button type="button" class="rl-close" id="rl-close">Close</button>',
      '  </div>',
      '  <div class="rl-body" id="rl-body"></div>',
      '  <div class="rl-foot">',
      '    <button type="button" class="rl-btn" id="rl-replay" hidden>Replay Level Tutorial</button>',
      '    <button type="button" class="rl-btn gold" id="rl-ok">Got It!</button>',
      '  </div>',
      '</div>'
    ].join('');
    host.appendChild(modalEl);

    titleEl = modalEl.querySelector('#rl-title');
    subEl = modalEl.querySelector('#rl-sub');
    bodyEl = modalEl.querySelector('#rl-body');
    replayBtnEl = modalEl.querySelector('#rl-replay');

    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl) closeBrief();
    });
    modalEl.querySelector('#rl-close').addEventListener('click', function (e) {
      e.stopPropagation();
      closeBrief();
    });
    modalEl.querySelector('#rl-ok').addEventListener('click', function (e) {
      e.stopPropagation();
      closeBrief();
    });
    replayBtnEl.addEventListener('click', function (e) {
      e.stopPropagation();
      closeBrief();
      if (liveGame && window.LevelMicroTutorials) {
        window.LevelMicroTutorials.replayCurrentLevel(liveGame);
      }
    });
    return modalEl;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderSection(cls, heading, items) {
    if (!items || !items.length) return '';
    return '<div class="rl-sec"><div class="rl-sec-h ' + cls + '">' + heading + '</div><ul class="rl-list">' +
      items.map(function (s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('') +
      '</ul></div>';
  }

  function openBrief(g) {
    const info = buildLevelBrief(g);
    if (!info) return;
    ensureModal();
    openLevelId = g.level.id;

    titleEl.textContent = '✦ ' + info.title + ' (Ch. ' + info.chapter + ')';
    subEl.textContent = info.desc;
    bodyEl.innerHTML =
      renderSection('buff', 'What Is New & Realm Buffs', info.buffs) +
      renderSection('threat', 'Threats & Boss Twist', info.threats) +
      renderSection('npc', 'NPCs & Micro-Encounters', info.npcs) +
      renderSection('extra', 'Realm Mechanics & Hidden Eggs', info.extras);
    bodyEl.scrollTop = 0;

    if (replayBtnEl) replayBtnEl.hidden = !info.hasMicroTut;
    modalEl.classList.add('visible');

    if (g.audio) {
      if (typeof g.audio.playChimeNote === 'function') g.audio.playChimeNote(587.33);
      else if (typeof g.audio.playPickup === 'function') g.audio.playPickup(false);
    }
  }

  function closeBrief() {
    openLevelId = null;
    if (modalEl) modalEl.classList.remove('visible');
  }

  function isOpen() {
    return !!(modalEl && modalEl.classList.contains('visible'));
  }

  // -----------------------------------------------------------------------
  // CANVAS DIRECT TAP / CLICK DETECTION ON THE FLOATING LANTERN
  // -----------------------------------------------------------------------
  function bindCanvasTap(g) {
    if (!g || !g.canvas || g.canvas.dataset.realmLanternBound) return;
    g.canvas.dataset.realmLanternBound = '1';

    g.canvas.addEventListener('pointerdown', function (e) {
      if (!liveGame || liveGame.mode !== 'playing' || isOpen()) return;
      const pos = computeLanternPos(liveGame);
      const rect = liveGame.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const camX = liveGame.camera ? liveGame.camera.x : 0;
      const camY = liveGame.camera ? liveGame.camera.y : 0;
      const wx = sx + camX;
      const wy = sy + camY;

      // Generous 48px tap radius so mobile tapping feels effortless
      if (Math.hypot(wx - pos.x, wy - pos.y) <= 48) {
        e.preventDefault();
        e.stopPropagation();
        openBrief(liveGame);
      }
    });
  }

  // Close with Escape
  window.addEventListener('keydown', function (e) {
    if (e.code === 'Escape' && isOpen()) {
      e.preventDefault();
      e.stopPropagation();
      closeBrief();
    }
  }, true);

  // -----------------------------------------------------------------------
  // DRAW FLOATING GLOWING GUIDE LANTERN (Eco-Safe, Viewport-Culled)
  // -----------------------------------------------------------------------
  function drawFloatingLantern(g, ctx, t) {
    if (!g || !g.level || g.mode === 'title') return;
    const pos = computeLanternPos(g);
    const camX = g.camera ? g.camera.x : 0;
    const viewL = camX - 140;
    const viewR = camX + (g.viewW || 1280) + 140;
    if (pos.x < viewL || pos.x > viewR) return;

    const bob = Math.sin(t * 2.4) * 6;
    const lx = pos.x;
    const ly = pos.y + bob;
    const pulse = 24 + Math.sin(t * 3.6) * 3;

    ctx.save();
    ctx.translate(lx, ly);

    // Subtle floating outer glow ring (Eco flat fill, zero shadowBlur/gradients)
    ctx.fillStyle = g.graphicsLow ? 'rgba(255, 208, 122, 0.14)' : 'rgba(255, 208, 122, 0.20)';
    ctx.beginPath();
    ctx.arc(0, 0, pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 229, 150, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, pulse + 4, 0, Math.PI * 2);
    ctx.stroke();

    // Hanging silk tassel beneath floating lantern (makes floating look intentional)
    const sway = Math.sin(t * 3.2) * 3;
    ctx.strokeStyle = '#ffd07a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.quadraticCurveTo(sway, 27, sway * 1.4, 34);
    ctx.stroke();
    ctx.fillStyle = '#ffa6d5';
    ctx.beginPath();
    ctx.arc(sway * 1.4, 35, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Lantern cap & base
    ctx.fillStyle = '#241845';
    ctx.strokeStyle = '#ffd07a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-10, -17); ctx.lineTo(0, -24); ctx.lineTo(10, -17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing lantern body
    ctx.fillStyle = '#3d2224';
    ctx.beginPath();
    ctx.roundRect(-13, -17, 26, 34, 9);
    ctx.fill();
    ctx.stroke();

    // Inner warm luminous pane
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.roundRect(-8, -11, 16, 22, 5);
    ctx.fill();

    // Crisp "?" starlight icon inside lantern
    ctx.fillStyle = '#4a2414';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 0.5);

    // Compact floating tag above lantern
    const isTouch = document.body && document.body.classList.contains('is-touch');
    const p = g.player;
    const near = p && Math.abs(p.x - pos.x) < 62;
    const tagTxt = near ? (isTouch ? 'TAP LANTERN / E' : 'CLICK / [E] GUIDE') : 'REALM INFO';
    ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(tagTxt).width + 14;
    ctx.fillStyle = 'rgba(13, 10, 38, 0.88)';
    ctx.strokeStyle = '#ffd07a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-tw * 0.5, -44, tw, 16, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(tagTxt, 0, -35.5);

    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // SAFE ENGINE HOOKS (Zero edits to js/game.js)
  // -----------------------------------------------------------------------
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origUpdate = Game.prototype.update;
    Game.prototype.update = function () {
      liveGame = this;
      bindCanvasTap(this);
      if (isOpen() && (this.mode !== 'playing' || (this.level && this.level.id !== openLevelId))) {
        closeBrief();
      }
      return origUpdate.apply(this, arguments);
    };

    const origHasNear = Game.prototype.hasNearbyInteract;
    if (typeof origHasNear === 'function') {
      Game.prototype.hasNearbyInteract = function () {
        if (this.mode === 'playing' && this.player && this.level) {
          const pos = computeLanternPos(this);
          if (Math.abs(this.player.x - pos.x) < 42) return true;
        }
        return origHasNear.apply(this, arguments);
      };
    }

    const origInteract = Game.prototype.handleInteract;
    if (typeof origInteract === 'function') {
      Game.prototype.handleInteract = function () {
        if (isOpen()) {
          closeBrief();
          return;
        }
        if (this.mode === 'playing' && this.player && this.level) {
          const pos = computeLanternPos(this);
          // Open on [E] when standing directly beneath the floating lantern
          if (Math.abs(this.player.x - pos.x) < 38) {
            openBrief(this);
            return;
          }
        }
        return origInteract.apply(this, arguments);
      };
    }
  }

  if (window.BiomeVariety) {
    const origDrawWorld = window.BiomeVariety.drawWorld;
    window.BiomeVariety.drawWorld = function (g, ctx, t) {
      if (origDrawWorld) origDrawWorld.call(this, g, ctx, t);
      drawFloatingLantern(g, ctx, t);
    };
  }

  window.RealmGuideLantern = {
    open: function () { if (liveGame) openBrief(liveGame); },
    close: closeBrief,
    getPos: function () { return lanternPos; }
  };
})();
