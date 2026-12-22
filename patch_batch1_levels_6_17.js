#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const DRY_RUN = process.argv.includes('--dry-run');
const ROOT = process.cwd();
const INDEX_PATH = path.join(ROOT, 'index.html');
const JS_DIR = path.join(ROOT, 'js');

const FILES = {};

// =========================================================================
// FILE 1: js/level_identity_core.js
// =========================================================================
FILES['js/level_identity_core.js'] = `'use strict';

// =========================================================================
// LEVEL IDENTITY CORE RUNTIME (LEVELS 6-57)
// Modular Buffs, Hazards, Boss Twists, Micro-Encounters & Layout Twists
// Strict Eco/Battery Safe: Viewport-culled, flat fills, zero DOM thrash
// =========================================================================

(function initLevelIdentityCore() {
  const INTRO_LEVELS = new Set([
    'level6', 'level9', 'level12', 'level15', 'level18', 'level21',
    'level24', 'level27', 'level30', 'level33', 'level38', 'level43',
    'level48', 'level53'
  ]);

  const REGISTRY = {};

  function getActiveBoss(g) {
    const b = g && (g.miniBoss || g.boss);
    if (!b || b.dead || b.defeated || (typeof b.hp === 'number' && b.hp <= 0)) return null;
    return b;
  }

  function getAllPlayerProjectiles(g) {
    const out = [];
    const pools = [g.spells, g.projectiles, g.playerProjectiles];
    if (g.ch2 && Array.isArray(g.ch2.dragonProjectiles)) pools.push(g.ch2.dragonProjectiles);
    for (let p = 0; p < pools.length; p++) {
      const pool = pools[p];
      if (!Array.isArray(pool)) continue;
      for (let i = 0; i < pool.length; i++) {
        const proj = pool[i];
        if (proj && (proj.life === undefined || proj.life > 0)) out.push(proj);
      }
    }
    return out;
  }

  function burstParticles(g, x, y, color, count) {
    if (!g || !g.spawnParticle) return;
    const n = g.graphicsLow ? Math.min(3, count || 4) : Math.min(6, count || 5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      g.spawnParticle({
        x: x, y: y,
        vx: Math.cos(a) * 85,
        vy: Math.sin(a) * 85 - 20,
        r: 2.4,
        color: color || '#ffd54a',
        life: 0.42
      });
    }
  }

  function syncBossBar(boss) {
    const fill = document.getElementById('boss-fill');
    if (fill && boss && boss.maxHp > 0) {
      fill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
    }
  }

  function damageBossSafe(g, boss, dmg, label, color) {
    if (!boss || boss.defeated || boss.dead) return;
    const dealt = Math.max(1, Math.round(dmg));
    // Leave at least 1 HP so core boss-defeat/save flow in game.js runs cleanly
    boss.hp = Math.max(1, boss.hp - dealt);
    boss.hitFlash = 0.16;
    syncBossBar(boss);
    if (label && g.addFloatingText) g.addFloatingText(boss.x, boss.y - 58, label, color || '#ffd54a');
  }

  // -----------------------------------------------------------------------
  // NON-BLOCKING CHOICE CARD (Barter / Riddle / Risk-Reward Altar)
  // Zero backdrop-filter, cached DOM, mobile-friendly
  // -----------------------------------------------------------------------
  let choiceEl = null;
  let choiceTitleEl = null;
  let choiceDescEl = null;
  let choiceBtnA = null;
  let choiceBtnB = null;
  let choiceCloseBtn = null;
  let activeChoice = null;

  function ensureChoiceUI() {
    if (choiceEl) return choiceEl;
    if (!document.getElementById('li-choice-style')) {
      const st = document.createElement('style');
      st.id = 'li-choice-style';
      st.textContent = [
        '#li-choice-card {',
        '  position: absolute;',
        '  left: 50%;',
        '  bottom: calc(84px + env(safe-area-inset-bottom, 0px));',
        '  transform: translateX(-50%);',
        '  width: min(88vw, 410px);',
        '  padding: 9px 12px;',
        '  z-index: 44;',
        '  background: rgba(11, 9, 36, 0.96);',
        '  border: 1.5px solid #ffd54a;',
        '  border-radius: 12px;',
        '  color: #f4f9ff;',
        '  font-family: var(--font-ui, "Trebuchet MS", sans-serif);',
        '  display: none;',
        '  pointer-events: auto;',
        '}',
        '#li-choice-card.visible { display: block; }',
        '.li-ch-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 4px; }',
        '.li-ch-title { font-size: 12px; font-weight: 800; color: #ffd54a; }',
        '.li-ch-x { background: rgba(255,255,255,0.08); color: #dceeff; border: 1px solid rgba(124,247,255,0.35); border-radius: 7px; padding: 2px 8px; font-size: 10px; font-weight: 800; cursor: pointer; }',
        '.li-ch-desc { font-size: 11px; color: #d6e8f8; line-height: 1.3; margin-bottom: 8px; }',
        '.li-ch-row { display: flex; gap: 8px; }',
        '.li-ch-btn { flex: 1; padding: 7px 8px; min-height: 34px; border-radius: 9px; border: 1.4px solid #7cf7ff; background: rgba(24, 28, 66, 0.92); color: #ffffff; font-size: 11px; font-weight: 800; cursor: pointer; touch-action: manipulation; }',
        '.li-ch-btn.alt { border-color: #ffd54a; background: rgba(54, 34, 22, 0.92); color: #fff6cc; }',
        'body.is-touch #li-choice-card { bottom: calc(96px + env(safe-area-inset-bottom, 0px)); width: min(76vw, 350px); padding: 7px 10px; }'
      ].join('\\n');
      document.head.appendChild(st);
    }

    const host = document.getElementById('game-container') || document.body;
    choiceEl = document.createElement('div');
    choiceEl.id = 'li-choice-card';
    choiceEl.innerHTML = [
      '<div class="li-ch-head">',
      '  <span class="li-ch-title" id="li-ch-title"></span>',
      '  <button type="button" class="li-ch-x" id="li-ch-x">Close</button>',
      '</div>',
      '<div class="li-ch-desc" id="li-ch-desc"></div>',
      '<div class="li-ch-row">',
      '  <button type="button" class="li-ch-btn" id="li-ch-a"></button>',
      '  <button type="button" class="li-ch-btn alt" id="li-ch-b"></button>',
      '</div>'
    ].join('');
    host.appendChild(choiceEl);
    choiceTitleEl = choiceEl.querySelector('#li-ch-title');
    choiceDescEl = choiceEl.querySelector('#li-ch-desc');
    choiceBtnA = choiceEl.querySelector('#li-ch-a');
    choiceBtnB = choiceEl.querySelector('#li-ch-b');
    choiceCloseBtn = choiceEl.querySelector('#li-ch-x');

    choiceBtnA.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (activeChoice && activeChoice.onA) activeChoice.onA();
      closeChoiceUI();
    });
    choiceBtnB.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (activeChoice && activeChoice.onB) activeChoice.onB();
      closeChoiceUI();
    });
    choiceCloseBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      closeChoiceUI();
    });
    return choiceEl;
  }

  function openChoiceUI(cfg) {
    ensureChoiceUI();
    activeChoice = cfg;
    choiceTitleEl.textContent = cfg.title || 'Encounter';
    choiceDescEl.textContent = cfg.desc || '';
    choiceBtnA.textContent = cfg.labelA || 'Option 1';
    choiceBtnB.textContent = cfg.labelB || 'Option 2';
    choiceEl.style.borderColor = cfg.color || '#ffd54a';
    choiceEl.classList.add('visible');
  }

  function closeChoiceUI() {
    activeChoice = null;
    if (choiceEl) choiceEl.classList.remove('visible');
  }

  // -----------------------------------------------------------------------
  // CORE RUNTIME OBJECT
  // -----------------------------------------------------------------------
  const LevelIdentity = {
    registry: REGISTRY,
    introLevels: INTRO_LEVELS,
    levelId: null,
    spec: null,
    state: null,

    register(levelId, spec) {
      REGISTRY[levelId] = spec;
    },

    getSpec(levelId) {
      return REGISTRY[levelId] || null;
    },

    enhanceLevelData(level) {
      if (!level || !level.id || level._liEnhanced) return;
      const spec = REGISTRY[level.id];
      if (!spec) return;
      level._liEnhanced = true;
      const isIntro = INTRO_LEVELS.has(level.id);

      if (Array.isArray(spec.extraPlatforms)) {
        const style = (level.platforms && level.platforms[0] && level.platforms[0].style) || 'stone';
        for (let i = 0; i < spec.extraPlatforms.length; i++) {
          const ep = spec.extraPlatforms[i];
          if (isIntro && ep.x < 920) continue;
          level.platforms.push(Object.assign({ style: style }, ep));
        }
      }
      if (Array.isArray(spec.extraJellyPads)) {
        level.jellyPads = level.jellyPads || [];
        for (let i = 0; i < spec.extraJellyPads.length; i++) {
          const jp = spec.extraJellyPads[i];
          if (isIntro && jp.x < 920) continue;
          level.jellyPads.push(Object.assign({}, jp));
        }
      }
      if (Array.isArray(spec.extraCollectibles) && Array.isArray(level.collectibles)) {
        for (let i = 0; i < spec.extraCollectibles.length; i++) {
          const c = spec.extraCollectibles[i];
          if (isIntro && c.x < 920) continue;
          level.collectibles.push(Object.assign({}, c));
        }
      }
    },

    onLevelLoaded(g) {
      closeChoiceUI();
      this.levelId = g && g.level ? g.level.id : null;
      this.spec = this.levelId ? (REGISTRY[this.levelId] || null) : null;
      if (!this.spec) {
        this.state = null;
        return;
      }

      const cloneList = function (arr) {
        return Array.isArray(arr) ? arr.map(function (o) { return Object.assign({}, o); }) : [];
      };

      this.state = {
        // Active player modifiers
        buffLabel: '',
        buffColor: '#7cf7ff',
        buffTimer: 0,
        spellSpeedMult: 1,
        spellDmgBonus: 0,
        twinBolts: false,
        pierceBolts: false,
        burnBolts: false,
        sleepBolts: false,
        zeroManaTimer: 0,
        halfStrikeCd: false,
        speedMult: 1,
        jumpMult: 1,
        lowGTimer: 0,
        wardHits: 0,
        lavaGrace: false,
        tideMode: null, // 'ebb' | 'flow'
        tideToggledEbb: false,
        tideToggledFlow: false,
        tideCacheClaimed: false,
        leviathanPact: false,
        prismMode: null, // 'gold' | 'cyan'
        fogImmune: false,
        coolingAsh: false,
        safeBeacons: false,
        timeFreezeTimer: 0,

        // Cloned interactive level entities
        interactives: cloneList(this.spec.interactives),
        leyZones: cloneList(this.spec.leyZones),
        hazards: cloneList(this.spec.hazards),
        relays: cloneList(this.spec.relays),
        relayDone: false,
        overhangs: cloneList(this.spec.overhangs),
        bossObjects: cloneList(this.spec.bossObjects),

        // Runtime pools
        shots: [],
        rings: [],
        drones: [],
        allyDrone: null,
        trial: null,
        flareTimer: this.spec.solarFlare ? 5.5 : 0,
        flareWarn: 0,
        pressureTimer: this.spec.pressurePulse ? 5.0 : 0,
        pressurePulseVisual: 0,
        bossTimer: 3.5,
        bossFloodTimer: 0,
        bossFloodWarn: 0,
        bossGhost: null,
        bossSpores: [],
        sporePopped: 0,
        beaconSeen: { buff: false, threat: false, npc: false }
      };

      // Init default HP / timers on hazards & boss objects
      for (let i = 0; i < this.state.hazards.length; i++) {
        const hz = this.state.hazards[i];
        hz._t = hz.offset || (i * 1.1);
        hz._hp = hz.hp || 4;
        hz._cd = 0;
        hz._popped = false;
      }
      for (let i = 0; i < this.state.bossObjects.length; i++) {
        const bo = this.state.bossObjects[i];
        bo._lit = false;
        bo._cd = 0;
      }

      if (window.LevelMicroTutorials) {
        window.LevelMicroTutorials.onLevelLoaded(g, this.spec, this.state);
      }
    },

    isPlayerUnderOverhang(p, st) {
      if (!p || !st || !st.overhangs.length) return false;
      for (let i = 0; i < st.overhangs.length; i++) {
        const oh = st.overhangs[i];
        if (p.x >= oh.x && p.x <= oh.x + oh.w && p.y >= oh.y && p.y <= oh.y + 115) return true;
      }
      return false;
    },

    grantBuff(g, cfg) {
      const st = this.state;
      if (!st) return;
      st.buffLabel = cfg.label || 'BLESSING';
      st.buffColor = cfg.color || '#7cf7ff';
      st.buffTimer = Math.max(st.buffTimer, cfg.duration || 14);
      if (cfg.spellSpeedMult) st.spellSpeedMult = cfg.spellSpeedMult;
      if (cfg.spellDmgBonus) st.spellDmgBonus = cfg.spellDmgBonus;
      if (cfg.twinBolts) st.twinBolts = true;
      if (cfg.pierceBolts) st.pierceBolts = true;
      if (cfg.burnBolts) st.burnBolts = true;
      if (cfg.sleepBolts) st.sleepBolts = true;
      if (cfg.zeroMana) st.zeroManaTimer = Math.max(st.zeroManaTimer, cfg.duration || 10);
      if (cfg.halfStrikeCd) st.halfStrikeCd = true;
      if (cfg.speedMult) st.speedMult = cfg.speedMult;
      if (cfg.jumpMult) st.jumpMult = cfg.jumpMult;
      if (cfg.lavaGrace) st.lavaGrace = true;
      if (cfg.fogImmune) st.fogImmune = true;
      if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
      if (g.addFloatingText && g.player) {
        g.addFloatingText(g.player.x, g.player.y - 54, cfg.toast || st.buffLabel, st.buffColor);
      }
    },

    hasNearbyInteract(g) {
      const st = this.state;
      const p = g && g.player;
      if (!st || !p || g.mode !== 'playing') return false;
      for (let i = 0; i < st.interactives.length; i++) {
        const it = st.interactives[i];
        if (it._used && !it.repeatable) continue;
        if (Math.hypot(p.x - it.x, p.y - it.y) < (it.range || 72)) return true;
      }
      return false;
    },

    tryInteract(g) {
      const st = this.state;
      const p = g && g.player;
      if (!st || !p || g.mode !== 'playing') return false;

      for (let i = 0; i < st.interactives.length; i++) {
        const it = st.interactives[i];
        if (it._used && !it.repeatable) continue;
        if (Math.hypot(p.x - it.x, p.y - it.y) > (it.range || 72)) continue;

        if (it.kind === 'anvil') {
          if (p.mana < 15) {
            if (g.showLumiHint) g.showLumiHint('Need 15 Mana to ignite the Forge-Heat Anvil!');
            return true;
          }
          p.mana -= 15;
          if (g.ui && g.ui.updateManaOnly) g.ui.updateManaOnly(p);
          this.grantBuff(g, {
            label: 'MOLTEN OVERCHARGE', color: '#ff8a3d', duration: 14,
            spellSpeedMult: 1.35, spellDmgBonus: 1, burnBolts: true, lavaGrace: true,
            toast: 'MOLTEN OVERCHARGE! (+Speed, Burn, Lava Grace)'
          });
          burstParticles(g, it.x, it.y - 20, '#ff8a3d', 5);
          return true;
        }

        if (it.kind === 'quench') {
          this.grantBuff(g, {
            label: 'PIERCING PLASMA', color: '#ffae42', duration: 18,
            pierceBolts: true, spellDmgBonus: 1,
            toast: 'PIERCING PLASMA! Shots pierce foes & pull gold'
          });
          burstParticles(g, it.x, it.y - 18, '#ffae42', 5);
          return true;
        }

        if (it.kind === 'lucid_bell') {
          this.grantBuff(g, {
            label: 'LUCID CLARITY', color: '#b388ff', duration: 15,
            speedMult: 1.28, sleepBolts: true, fogImmune: true,
            toast: 'LUCID CLARITY! Fog cleared & Mirage Ledges solid'
          });
          burstParticles(g, it.x, it.y - 24, '#b388ff', 5);
          return true;
        }

        if (it.kind === 'nexus_conduit') {
          this.grantBuff(g, {
            label: 'NEXUS BLOOM', color: '#7dff9b', duration: 12,
            twinBolts: true, halfStrikeCd: true,
            toast: 'NEXUS BLOOM! Twin Spells & +1 Heart'
          });
          p.hp = Math.min(p.maxHp, p.hp + 1);
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          burstParticles(g, it.x, it.y - 24, '#7dff9b', 5);
          return true;
        }

        if (it.kind === 'tide_switch') {
          st.tideMode = st.tideMode === 'ebb' ? 'flow' : 'ebb';
          if (st.tideMode === 'ebb') {
            st.tideToggledEbb = true;
            st.speedMult = 1.28;
            st.jumpMult = 1.0;
            st.buffLabel = 'EBB TIDE (SPEED + MANA)';
            st.buffColor = '#38e8ff';
            st.buffTimer = 999;
          } else {
            st.tideToggledFlow = true;
            st.speedMult = 1.0;
            st.jumpMult = 1.22;
            st.buffLabel = 'FLOW TIDE (HIGH JUMP + GUARD)';
            st.buffColor = '#7dff9b';
            st.buffTimer = 999;
          }
          if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
          if (g.addFloatingText) g.addFloatingText(it.x, it.y - 44, st.buffLabel, st.buffColor);
          if (st.tideToggledEbb && st.tideToggledFlow && !st.tideCacheClaimed) {
            st.tideCacheClaimed = true;
            g.gold = (g.gold || 0) + 40;
            g.diamonds = (g.diamonds || 0) + 2;
            if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
            if (g.addFloatingText) g.addFloatingText(p.x, p.y - 68, 'REEF SEAL UNLOCKED! +40G +2D', '#ffd54a');
            if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          }
          burstParticles(g, it.x, it.y - 18, st.buffColor, 5);
          return true;
        }

        if (it.kind === 'leviathan_spirit') {
          it._used = true;
          st.leviathanPact = true;
          p.mana = p.maxMana;
          if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
          if (g.addFloatingText) g.addFloatingText(it.x, it.y - 52, 'TIDAL ECHO PACT! Strikes heal +1 Heart', '#38e8ff');
          burstParticles(g, it.x, it.y - 24, '#38e8ff', 6);
          return true;
        }

        if (it.kind === 'tinker_drone') {
          if (g.gold < 10) {
            if (g.showLumiHint) g.showLumiHint('Shoot Tinker-Drone MK-IV with a spell (or bring 10G) to reboot it!');
            return true;
          }
          g.gold -= 10;
          this.activateAllyDrone(g, it);
          return true;
        }

        if (it.kind === 'trial') {
          it._used = true;
          this.startTrial(g, it);
          return true;
        }

        if (it.kind === 'choice') {
          const self = this;
          openChoiceUI({
            title: it.name,
            desc: it.desc,
            color: it.color,
            labelA: it.optA.label,
            labelB: it.optB.label,
            anchorX: it.x,
            anchorY: it.y,
            onA: function () {
              if (it.optA.costGold && (g.gold || 0) < it.optA.costGold) {
                if (g.showLumiHint) g.showLumiHint('Need ' + it.optA.costGold + ' Gold for that option!');
                return;
              }
              if (it.optA.costHp && p.hp <= 1) {
                if (g.showLumiHint) g.showLumiHint('Too low on Hearts for the Sovereign Pact!');
                return;
              }
              it._used = true;
              self.applyChoiceOutcome(g, it, it.optA);
            },
            onB: function () {
              it._used = true;
              self.applyChoiceOutcome(g, it, it.optB);
            }
          });
          return true;
        }
      }
      return false;
    },

    applyChoiceOutcome(g, it, opt) {
      const p = g.player;
      const st = this.state;
      if (opt.costGold) g.gold = Math.max(0, (g.gold || 0) - opt.costGold);
      if (opt.costHp) p.hp = Math.max(1, p.hp - opt.costHp);
      if (opt.giveGold) g.gold = (g.gold || 0) + opt.giveGold;
      if (opt.giveDiamonds) g.diamonds = (g.diamonds || 0) + opt.giveDiamonds;
      if (opt.giveItem && g.ingredients) g.ingredients[opt.giveItem] = (g.ingredients[opt.giveItem] || 0) + 1;
      if (opt.heal) p.hp = Math.min(p.maxHp, p.hp + opt.heal);
      if (opt.fullMana) p.mana = p.maxMana;
      if (opt.shield) p.shieldActive = true;
      if (opt.coolingAsh) st.coolingAsh = true;
      if (opt.safeBeacons) st.safeBeacons = true;
      if (opt.fogImmune) st.fogImmune = true;
      if (opt.buff) this.grantBuff(g, opt.buff);
      if (opt.spawnPiñata && Array.isArray(g.lootDrops)) {
        g.lootDrops.push({ x: it.x - 24, y: it.y - 36, vx: -60, vy: -190, amount: 8 });
        g.lootDrops.push({ x: it.x + 24, y: it.y - 36, vx: 60, vy: -190, amount: 8 });
      }
      if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
      if (g.addFloatingText && opt.toast) g.addFloatingText(it.x, it.y - 54, opt.toast, it.color || '#ffd54a');
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      if (typeof g.saveProgress === 'function') g.saveProgress();
      burstParticles(g, it.x, it.y - 24, it.color || '#ffd54a', 5);
    },

    activateAllyDrone(g, it) {
      const st = this.state;
      it._used = true;
      st.allyDrone = { x: it.x, y: it.y - 38, timer: 35, fireCd: 0.9, goldCd: 9 };
      if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
      if (g.addFloatingText) g.addFloatingText(it.x, it.y - 52, 'TINKER-DRONE ONLINE! (35s)', '#ffae42');
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      burstParticles(g, it.x, it.y - 24, '#ffae42', 5);
    },

    startTrial(g, it) {
      const st = this.state;
      const mode = it.trialMode;
      st.trial = {
        mode: mode,
        name: it.name,
        timer: it.duration || 14,
        maxTimer: it.duration || 14,
        color: it.color || '#ffd54a',
        rewardGold: it.rewardGold || 35,
        rewardDiamonds: it.rewardDiamonds || 2,
        rewardWard: it.rewardWard || 0,
        originX: it.x,
        originY: it.y,
        rings: Array.isArray(it.rings) ? it.rings.map(function (r) { return Object.assign({ got: false }, r); }) : [],
        spawnCd: 1.0,
        wavesLeft: mode === 'arena' ? 2 : 0,
        kills: 0,
        targetKills: 4,
        failed: false
      };
      if (mode === 'arena') {
        this.spawnTrialDrones(g, it.x, it.y, 2);
        st.trial.wavesLeft = 1;
      }
      if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
      if (g.addFloatingText) g.addFloatingText(it.x, it.y - 52, it.startToast || 'TRIAL STARTED!', it.color || '#ffd54a');
    },

    spawnTrialDrones(g, cx, cy, count) {
      const st = this.state;
      for (let i = 0; i < count; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        st.drones.push({
          x: cx + dir * (110 + i * 45),
          y: cy - 75 - (i % 2) * 35,
          hp: 4, maxHp: 4,
          vx: -dir * 75,
          phase: i * 1.4,
          hitFlash: 0
        });
      }
    },

    completeTrial(g) {
      const st = this.state;
      const tr = st.trial;
      if (!tr) return;
      g.gold = (g.gold || 0) + (tr.rewardGold || 0);
      g.diamonds = (g.diamonds || 0) + (tr.rewardDiamonds || 0);
      if (tr.rewardWard) st.wardHits = Math.max(st.wardHits, tr.rewardWard);
      if (g.player) g.player.mana = g.player.maxMana;
      if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
      const wardTxt = tr.rewardWard ? ' + ' + tr.rewardWard + '-Hit Ward' : '';
      if (g.addFloatingText && g.player) {
        g.addFloatingText(g.player.x, g.player.y - 62, 'TRIAL CLEAR! +' + tr.rewardGold + 'G +' + tr.rewardDiamonds + 'D' + wardTxt, '#ffd54a');
      }
      if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      if (typeof g.saveProgress === 'function') g.saveProgress();
      st.trial = null;
      st.rings = [];
      st.drones = [];
    },

    // ---------------------------------------------------------------------
    // MAIN UPDATE
    // ---------------------------------------------------------------------
    update(g, dt) {
      if (!g || !g.level) return;
      if (this.levelId !== g.level.id) this.onLevelLoaded(g);
      const st = this.state;
      const spec = this.spec;
      if (!st || !spec) return;

      if (activeChoice && g.player) {
        if (g.mode !== 'playing' || Math.hypot(g.player.x - activeChoice.anchorX, g.player.y - activeChoice.anchorY) > 140) {
          closeChoiceUI();
        }
      }

      if (g.mode !== 'playing') return;
      const p = g.player;
      const t = g.time || 0;
      const projs = getAllPlayerProjectiles(g);

      // 1. Decay timed buffs
      if (st.buffTimer > 0 && st.buffTimer < 900) {
        st.buffTimer -= dt;
        if (st.buffTimer <= 0) {
          st.buffTimer = 0;
          st.buffLabel = '';
          st.spellSpeedMult = 1;
          st.spellDmgBonus = 0;
          st.twinBolts = false;
          st.pierceBolts = false;
          st.burnBolts = false;
          st.sleepBolts = false;
          st.halfStrikeCd = false;
          if (!st.tideMode) { st.speedMult = 1; st.jumpMult = 1; }
          st.lavaGrace = false;
          st.fogImmune = false;
        }
      }
      if (st.zeroManaTimer > 0) st.zeroManaTimer = Math.max(0, st.zeroManaTimer - dt);
      if (st.lowGTimer > 0) st.lowGTimer = Math.max(0, st.lowGTimer - dt);
      if (st.timeFreezeTimer > 0) {
        st.timeFreezeTimer = Math.max(0, st.timeFreezeTimer - dt);
        for (let i = 0; i < (g.enemyProjectiles || []).length; i++) {
          const ep = g.enemyProjectiles[i];
          if (!ep._liFrozen) { ep.vx *= 0.12; ep.vy *= 0.12; ep._liFrozen = true; }
        }
        for (let i = 0; i < (g.enemies || []).length; i++) {
          const en = g.enemies[i];
          if (!en.dead) en.slowTimer = Math.max(en.slowTimer || 0, 0.25);
        }
      }

      // Apply passive movement / jump / strike CD / coin magnet effects
      if (p) {
        if (st.speedMult > 1.01 && Math.abs(p.vx) > 20 && Math.abs(p.vx) < 420) {
          p.vx *= 1 + Math.min(0.06, (st.speedMult - 1) * dt * 2.2);
        }
        if (st.tideMode === 'ebb') {
          p.mana = Math.min(p.maxMana, p.mana + 8 * dt);
        }
        if (st.halfStrikeCd && g.ch2 && g.ch2.strikeCooldown > 0) {
          g.ch2.strikeCooldown = Math.max(0, g.ch2.strikeCooldown - dt);
        }
        if (st.lowGTimer > 0 && !p.onGround) {
          p.vy -= 520 * dt;
          if (p.vy > 155) p.vy = 155;
        }
        if (st.pierceBolts && Array.isArray(g.collectibles)) {
          for (let i = 0; i < g.collectibles.length; i++) {
            const c = g.collectibles[i];
            if (!c.collected && c.kind === 'gold' && Math.hypot(p.x - c.x, (p.y - 20) - c.y) < 160) {
              c.x += (p.x - c.x) * 0.12;
              c.y += ((p.y - 20) - c.y) * 0.12;
            }
          }
        }
      }

      // 2. Ley-Lines / Shrines / Obelisks / Prism Turntables / Hourglasses / Drone spell triggers
      for (let i = 0; i < st.leyZones.length; i++) {
        const lz = st.leyZones[i];
        if (lz.kind === 'phase_ley') {
          if (p && Math.abs(p.x - lz.x) < (lz.w || 70) * 0.5 && Math.abs((p.y - 24) - lz.y) < 130) {
            lz._grace = 2.6;
            st.twinBolts = true;
            st.buffLabel = 'REFRACTING LEY-LINE';
            st.buffColor = '#b49aff';
            st.buffTimer = Math.max(st.buffTimer, 1.5);
          }
          if (lz._grace > 0) {
            lz._grace -= dt;
            for (let k = 0; k < (g.level.platforms || []).length; k++) {
              const pl = g.level.platforms[k];
              if (pl.phase && Math.abs((pl.x + pl.w * 0.5) - lz.x) < 380) {
                pl.phasedOut = false;
                pl.phaseWarn = false;
              }
            }
          }
        } else if (lz.kind === 'air_pocket') {
          if (p && Math.hypot(p.x - lz.x, (p.y - 22) - lz.y) < 52) {
            if (!lz._cd || lz._cd <= 0) {
              lz._cd = 3.0;
              this.grantBuff(g, {
                label: 'TIDAL SURGE', color: '#38e8ff', duration: 15,
                speedMult: 1.24, jumpMult: 1.15,
                toast: 'TIDAL SURGE! Buoyant Air Control'
              });
              st.lowGTimer = Math.max(st.lowGTimer, 4.0);
            }
          }
          if (lz._cd > 0) lz._cd -= dt;
        } else if (lz.kind === 'zero_g') {
          if (p && Math.hypot(p.x - lz.x, (p.y - 24) - lz.y) < (lz.r || 115)) {
            st.lowGTimer = Math.max(st.lowGTimer, 0.35);
            st.buffLabel = 'ZERO-G STAR-ARC';
            st.buffColor = '#6ef2ff';
            st.buffTimer = Math.max(st.buffTimer, 0.4);
          }
        } else if (lz.kind === 'obelisk') {
          if (lz._cd > 0) {
            lz._cd -= dt;
          } else if (p && Math.hypot(p.x - lz.x, p.y - lz.y) < 64) {
            lz._charge = (lz._charge || 0) + dt;
            if (lz._charge >= 1.5) {
              lz._charge = 0;
              lz._cd = 12.0;
              this.grantBuff(g, {
                label: 'STARFORGE OVERDRIVE', color: '#ffe570', duration: 10,
                zeroMana: true, halfStrikeCd: true, spellDmgBonus: 1,
                toast: 'STARFORGE OVERDRIVE! 0 Mana & 2x Strike CD'
              });
              const boss = getActiveBoss(g);
              if (boss && Math.abs(boss.x - lz.x) < 420) {
                boss.stunTimer = Math.max(boss.stunTimer || 0, 3.0);
                damageBossSafe(g, boss, boss.maxHp * 0.12, 'OBELISK SHATTER!', '#ffe570');
              }
              burstParticles(g, lz.x, lz.y - 30, '#ffe570', 6);
            }
          } else if (lz._charge > 0) {
            lz._charge = Math.max(0, lz._charge - dt * 0.8);
          }
        } else if (lz.kind === 'hourglass') {
          if (lz._cd > 0) {
            lz._cd -= dt;
          } else {
            for (let j = 0; j < projs.length; j++) {
              const pr = projs[j];
              if (pr._liHitHg) continue;
              if (Math.hypot(pr.x - lz.x, pr.y - lz.y) < 32) {
                pr._liHitHg = true;
                lz._cd = 9.0;
                st.timeFreezeTimer = 5.5;
                st.buffLabel = 'TIME-FREEZE BUBBLE';
                st.buffColor = '#ffe07d';
                st.buffTimer = Math.max(st.buffTimer, 5.5);
                if (g.audio && g.audio.playTimeFreeze) g.audio.playTimeFreeze();
                if (g.addFloatingText) g.addFloatingText(lz.x, lz.y - 32, 'TIME FROZEN (5.5s)!', '#ffe07d');
                burstParticles(g, lz.x, lz.y, '#ffe07d', 5);
                break;
              }
            }
          }
        } else if (lz.kind === 'prism_turntable') {
          if (lz._cd > 0) lz._cd -= dt;
          else {
            for (let j = 0; j < projs.length; j++) {
              const pr = projs[j];
              if (pr._liHitPr) continue;
              if (Math.hypot(pr.x - lz.x, pr.y - (lz.y - 24)) < 32) {
                pr._liHitPr = true;
                lz._cd = 1.2;
                st.prismMode = st.prismMode === 'gold' ? 'cyan' : 'gold';
                if (st.prismMode === 'gold') {
                  this.grantBuff(g, {
                    label: 'GOLD PRISM (+DMG)', color: '#ffd54a', duration: 16,
                    spellDmgBonus: 2, toast: 'GOLD PRISM: +2 Spell Damage!'
                  });
                } else {
                  p.mana = p.maxMana;
                  p.shieldActive = true;
                  this.grantBuff(g, {
                    label: 'CYAN PRISM (SHIELD)', color: '#7cf7ff', duration: 16,
                    spellSpeedMult: 1.25, toast: 'CYAN PRISM: Frost Shield & Full Mana!'
                  });
                }
                burstParticles(g, lz.x, lz.y - 24, st.buffColor, 5);
                break;
              }
            }
          }
        }
      }

      // Allow shooting Tinker-Drone or Lucid Bell to activate
      for (let i = 0; i < st.interactives.length; i++) {
        const it = st.interactives[i];
        if (it._used && !it.repeatable) continue;
        if (it.kind === 'tinker_drone' || it.kind === 'lucid_bell') {
          for (let j = 0; j < projs.length; j++) {
            const pr = projs[j];
            if (pr._liHitIt) continue;
            if (Math.hypot(pr.x - it.x, pr.y - (it.y - 24)) < 30) {
              pr._liHitIt = true;
              if (it.kind === 'tinker_drone') this.activateAllyDrone(g, it);
              else {
                this.grantBuff(g, {
                  label: 'LUCID CLARITY', color: '#b388ff', duration: 15,
                  speedMult: 1.28, sleepBolts: true, fogImmune: true,
                  toast: 'LUCID BELL RUNG! Fog cleared'
                });
              }
              break;
            }
          }
        }
      }

      // 3. Relays (Level 7 split-route switches)
      if (st.relays.length && !st.relayDone && p) {
        let got = 0;
        for (let i = 0; i < st.relays.length; i++) {
          const rl = st.relays[i];
          if (!rl._hit && Math.hypot(p.x - rl.x, (p.y - 22) - rl.y) < 34) {
            rl._hit = true;
            if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
            if (g.addFloatingText) g.addFloatingText(rl.x, rl.y - 24, 'RELAY ACTIVE!', '#b49aff');
          }
          if (rl._hit) got++;
        }
        if (got === st.relays.length) {
          st.relayDone = true;
          g.gold = (g.gold || 0) + 35;
          g.diamonds = (g.diamonds || 0) + 2;
          if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
          if (g.addFloatingText) g.addFloatingText(p.x, p.y - 56, 'PHASE VAULT OPENED! +35G +2D', '#ffd54a');
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        }
      }

      // 4. Hazards
      const frozenScale = st.timeFreezeTimer > 0 ? 0.15 : 1;
      for (let i = 0; i < st.hazards.length; i++) {
        const hz = st.hazards[i];
        hz._t += dt * frozenScale;

        if (hz.kind === 'mortar') {
          const cyc = hz._t % 4.6;
          hz._state = cyc < 2.6 ? 'idle' : cyc < 3.7 ? 'warn' : 'impact';
          if (hz._state === 'impact' && !hz._didHit) {
            hz._didHit = true;
            burstParticles(g, hz.x, hz.y - 8, '#ff6b35', 5);
            if (p && Math.abs(p.x - hz.x) < 34 && Math.abs(p.y - hz.y) < 34) {
              g.hurtPlayer(p.x < hz.x ? -1 : 1);
            }
          }
          if (hz._state === 'idle') hz._didHit = false;
        } else if (hz.kind === 'scan_beam') {
          const cyc = hz._t % 5.2;
          hz._state = cyc < 3.0 ? 'idle' : cyc < 4.2 ? 'warn' : 'fire';
          if (hz._state === 'fire' && p && p.x >= hz.x1 && p.x <= hz.x2 && Math.abs((p.y - 22) - hz.y) < 20) {
            g.hurtPlayer(p.facing ? -p.facing : -1);
          }
        } else if (hz.kind === 'spike') {
          const cyc = hz._t % 3.6;
          hz._state = cyc < 1.9 ? 'idle' : cyc < 2.7 ? 'warn' : 'up';
          if (hz._state === 'up' && p && Math.abs(p.x - hz.x) < 22 && p.y > hz.y - 44 && p.y <= hz.y + 8) {
            g.hurtPlayer(p.x < hz.x ? -1 : 1);
          }
        } else if (hz.kind === 'urchin') {
          if (hz._popped) {
            hz._cd -= dt;
            if (hz._cd <= 0) { hz._popped = false; hz._hp = 3; }
          } else {
            hz._r = 15 + Math.max(0, Math.sin(hz._t * 2.1)) * 14;
            if (p && Math.hypot(p.x - hz.x, (p.y - 22) - hz.y) < hz._r + 12) {
              g.hurtPlayer(p.x < hz.x ? -1 : 1);
            }
            for (let j = 0; j < projs.length; j++) {
              const pr = projs[j];
              if (pr._liHitU) continue;
              if (Math.hypot(pr.x - hz.x, pr.y - hz.y) < hz._r + 10) {
                pr._liHitU = true;
                hz._popped = true;
                hz._cd = 8.0;
                p.mana = Math.min(p.maxMana, p.mana + 20);
                if (g.ui && g.ui.updateManaOnly) g.ui.updateManaOnly(p);
                if (g.addFloatingText) g.addFloatingText(hz.x, hz.y - 24, '+20 Mana', '#38e8ff');
                burstParticles(g, hz.x, hz.y, '#38e8ff', 4);
                break;
              }
            }
          }
        } else if (hz.kind === 'turret') {
          if (hz._t >= 3.2) {
            hz._t = 0;
            if (p && Math.abs(p.x - hz.x) < 520) {
              const dir = p.x >= hz.x ? 1 : -1;
              st.shots.push({
                x: hz.x, y: hz.y - 14, vx: dir * 240, vy: 0,
                age: 0, maxAge: 2.8, boomerang: true, color: '#ffe07d'
              });
            }
          }
        } else if (hz.kind === 'vortex') {
          if (p) {
            const d = Math.hypot(p.x - hz.x, (p.y - 24) - hz.y);
            if (d > 24 && d < 165) {
              const pull = st.tideMode === 'flow' ? 28 : 95;
              p.vx += ((hz.x - p.x) / d) * pull * dt;
            }
          }
        } else if (hz.kind === 'press') {
          const cyc = hz._t % 3.8;
          hz._state = cyc < 1.8 ? 'up' : cyc < 2.7 ? 'warn' : 'slam';
          hz._currY = hz._state === 'slam' ? hz.yBot : hz.yTop;
          if (hz._state === 'slam' && p && Math.abs(p.x - hz.x) < 28 && p.y > hz.yTop && p.y <= hz.yBot + 6) {
            g.hurtPlayer(p.x < hz.x ? -1 : 1);
          }
        } else if (hz.kind === 'tracksaw') {
          const span = (hz.x2 - hz.x1) * 0.5;
          const mid = (hz.x1 + hz.x2) * 0.5;
          hz._cx = mid + Math.sin(hz._t * (hz.spd || 1.7)) * span;
          if (p && Math.hypot(p.x - hz._cx, (p.y - 18) - hz.y) < 24) {
            g.hurtPlayer(p.x < hz._cx ? -1 : 1);
          }
        } else if (hz.kind === 'fog') {
          if (p && !st.fogImmune && p.x >= hz.x && p.x <= hz.x + hz.w && Math.abs(p.y - hz.y) < 90) {
            p.vx *= 1 - Math.min(0.35, dt * 4.5);
          }
        } else if (hz.kind === 'laser_sweep') {
          hz._ang = Math.sin(hz._t * 1.15) * 0.85 + Math.PI * 0.5;
          const cyc = hz._t % 4.5;
          hz._active = cyc >= 2.2;
          if (hz._active && p) {
            const len = hz.len || 185;
            const ex = hz.x + Math.cos(hz._ang) * len;
            const ey = hz.y + Math.sin(hz._ang) * len;
            // Distance from player center to laser segment
            const px = p.x, py = p.y - 22;
            const dx = ex - hz.x, dy = ey - hz.y;
            const l2 = dx * dx + dy * dy || 1;
            const u = Math.max(0, Math.min(1, ((px - hz.x) * dx + (py - hz.y) * dy) / l2));
            const dist = Math.hypot(px - (hz.x + u * dx), py - (hz.y + u * dy));
            if (dist < 18) g.hurtPlayer(p.x < hz.x ? -1 : 1);
          }
        }
      }

      // 5. Global level environmental pulses (Pressure Pulse L9 / Solar Flare L14)
      if (spec.pressurePulse && p && p.x >= 960) {
        st.pressureTimer -= dt;
        if (st.pressureTimer <= 0) {
          st.pressureTimer = 6.5;
          st.pressurePulseVisual = 0.7;
          if (st.buffLabel !== 'TIDAL SURGE' && !p.onGround) {
            p.vy += 260;
          }
        }
        if (st.pressurePulseVisual > 0) st.pressurePulseVisual = Math.max(0, st.pressurePulseVisual - dt);
      }

      if (spec.solarFlare && p) {
        st.flareTimer -= dt;
        if (st.flareTimer <= 1.4 && st.flareTimer > 0) {
          st.flareWarn = st.flareTimer;
        } else if (st.flareTimer <= 0) {
          st.flareWarn = 0;
          st.flareTimer = 9.0;
          if (!this.isPlayerUnderOverhang(p, st) && !p.shieldActive) {
            g.hurtPlayer(-1);
          } else if (g.addFloatingText) {
            g.addFloatingText(p.x, p.y - 48, 'FLARE DODGED!', '#ffe570');
          }
        }
      }

      // 6. Custom Hazard Projectiles (Boomerang orbs, Boss Waves)
      for (let i = st.shots.length - 1; i >= 0; i--) {
        const s = st.shots[i];
        s.age += dt * frozenScale;
        if (s.boomerang && !s._rev && s.age >= 1.3) {
          s._rev = true;
          s.vx = -s.vx;
        }
        s.x += s.vx * dt * frozenScale;
        s.y += s.vy * dt * frozenScale;
        if (p && Math.hypot(p.x - s.x, (p.y - 20) - s.y) < 20) {
          g.hurtPlayer(p.x < s.x ? -1 : 1);
          st.shots.splice(i, 1);
        } else if (s.age >= s.maxAge) {
          st.shots.splice(i, 1);
        }
      }

      // 7. Ally Tinker-Drone (Level 12)
      if (st.allyDrone && p) {
        const ad = st.allyDrone;
        ad.timer -= dt;
        ad.x += ((p.x - p.facing * 48) - ad.x) * Math.min(1, dt * 5);
        ad.y += ((p.y - 58 + Math.sin(t * 4) * 6) - ad.y) * Math.min(1, dt * 5);
        ad.fireCd -= dt;
        ad.goldCd -= dt;
        if (ad.goldCd <= 0) {
          ad.goldCd = 9.5;
          g.gold = (g.gold || 0) + 5;
          if (g.addFloatingText) g.addFloatingText(ad.x, ad.y - 18, '+5G Drone', '#ffd54a');
          if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        }
        if (ad.fireCd <= 0) {
          let tgt = null;
          let bestD = 360;
          for (let i = 0; i < (g.enemies || []).length; i++) {
            const en = g.enemies[i];
            if (!en.dead) {
              const d = Math.hypot(en.x - ad.x, en.y - ad.y);
              if (d < bestD) { bestD = d; tgt = en; }
            }
          }
          const boss = getActiveBoss(g);
          if (!tgt && boss && Math.hypot(boss.x - ad.x, boss.y - ad.y) < 380) tgt = boss;
          if (tgt) {
            ad.fireCd = 1.3;
            const ang = Math.atan2(tgt.y - ad.y, tgt.x - ad.x);
            g.spells.push({
              id: 'lightBolt', x: ad.x, y: ad.y,
              vx: Math.cos(ang) * 480, vy: Math.sin(ang) * 480,
              dmg: 2, color: '#ffae42', life: 0.9
            });
          } else {
            ad.fireCd = 0.4;
          }
        }
        if (ad.timer <= 0) st.allyDrone = null;
      }

      // 8. Active Micro-Trials (Survival Rings / Chrono Relay / Mini-Arena)
      if (st.trial && p) {
        const tr = st.trial;
        tr.timer -= dt;
        if (tr.mode === 'rings') {
          tr.spawnCd -= dt;
          if (tr.spawnCd <= 0) {
            tr.spawnCd = 2.6;
            st.rings.push({ x: tr.originX + (Math.random() - 0.5) * 260, y: tr.originY - 220, vy: 115, r: 22 });
          }
          for (let i = st.rings.length - 1; i >= 0; i--) {
            const rg = st.rings[i];
            rg.y += rg.vy * dt;
            if (Math.hypot(p.x - rg.x, (p.y - 22) - rg.y) < rg.r + 12) {
              g.hurtPlayer(p.x < rg.x ? -1 : 1);
              st.rings.splice(i, 1);
            } else if (rg.y > tr.originY + 30) {
              st.rings.splice(i, 1);
            }
          }
          if (tr.timer <= 0) this.completeTrial(g);
        } else if (tr.mode === 'relay') {
          let got = 0;
          for (let i = 0; i < tr.rings.length; i++) {
            const rg = tr.rings[i];
            if (!rg.got && Math.hypot(p.x - rg.x, (p.y - 22) - rg.y) < 38) {
              rg.got = true;
              if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
              if (g.addFloatingText) g.addFloatingText(rg.x, rg.y - 26, 'GATE ' + (got + 1) + '/' + tr.rings.length, tr.color);
            }
            if (rg.got) got++;
          }
          if (got === tr.rings.length) this.completeTrial(g);
          else if (tr.timer <= 0) {
            if (g.addFloatingText) g.addFloatingText(p.x, p.y - 52, 'Relay Expired!', '#ff5277');
            st.trial = null;
          }
        } else if (tr.mode === 'arena') {
          for (let i = st.drones.length - 1; i >= 0; i--) {
            const dr = st.drones[i];
            dr.x += dr.vx * dt;
            if (Math.abs(dr.x - tr.originX) > 210) dr.vx = -dr.vx;
            dr.y += Math.sin(t * 4 + dr.phase) * 28 * dt;
            if (dr.hitFlash > 0) dr.hitFlash -= dt;
            if (Math.hypot(p.x - dr.x, (p.y - 22) - dr.y) < 26) g.hurtPlayer(p.x < dr.x ? -1 : 1);
            for (let j = 0; j < projs.length; j++) {
              const pr = projs[j];
              if (pr._liHitDr) continue;
              if (Math.hypot(pr.x - dr.x, pr.y - dr.y) < 26) {
                pr._liHitDr = true;
                dr.hp -= (pr.dmg || 2);
                dr.hitFlash = 0.14;
                if (!pr.pierce) pr.life = 0;
              }
            }
            if (dr.hp <= 0) {
              burstParticles(g, dr.x, dr.y, '#ffe570', 5);
              st.drones.splice(i, 1);
              tr.kills++;
            }
          }
          if (st.drones.length === 0 && tr.wavesLeft > 0) {
            tr.wavesLeft--;
            this.spawnTrialDrones(g, tr.originX, tr.originY, 2);
          }
          if (tr.kills >= tr.targetKills) this.completeTrial(g);
          else if (tr.timer <= 0) {
            st.drones = [];
            st.trial = null;
            if (g.addFloatingText) g.addFloatingText(p.x, p.y - 52, 'Mini-Arena Ended', '#ff5277');
          }
        }
      }

      // 9. Boss Arena Twists
      const boss = getActiveBoss(g);
      if (boss && p && Math.abs(p.x - boss.x) < 720) {
        this.updateBossTwist(g, boss, p, st, spec, projs, dt, t);
      }

      // 10. Update Micro-Tutorial engine
      if (window.LevelMicroTutorials) {
        window.LevelMicroTutorials.update(g, dt, spec, st);
      }
    },

    updateBossTwist(g, boss, p, st, spec, projs, dt, t) {
      const twist = spec.bossTwist;
      if (!twist) return;

      st.bossTimer -= dt;

      if (twist === 'lava_wave' && st.bossTimer <= 0) {
        st.bossTimer = 5.2;
        const dir = p.x < boss.x ? -1 : 1;
        st.shots.push({ x: boss.x, y: boss.y + 20, vx: dir * 240, vy: 0, age: 0, maxAge: 2.6, wave: true, color: '#ff6b35' });
      } else if (twist === 'low_g_pulse' && st.bossTimer <= 0) {
        st.bossTimer = 7.0;
        st.lowGTimer = Math.max(st.lowGTimer, 3.0);
        if (g.addFloatingText) g.addFloatingText(boss.x, boss.y - 54, 'RIFT GRAVITY SHIFT!', '#b49aff');
      } else if (twist === 'ignite_pillars') {
        let litCount = 0;
        for (let i = 0; i < st.bossObjects.length; i++) {
          const bo = st.bossObjects[i];
          if (bo._cd > 0) bo._cd -= dt;
          if (!bo._lit && bo._cd <= 0) {
            for (let j = 0; j < projs.length; j++) {
              const pr = projs[j];
              if (pr._liHitBo) continue;
              if (Math.hypot(pr.x - bo.x, pr.y - (bo.y - 28)) < 32) {
                pr._liHitBo = true;
                bo._lit = true;
                burstParticles(g, bo.x, bo.y - 28, '#ffd54a', 5);
                if (g.addFloatingText) g.addFloatingText(bo.x, bo.y - 54, 'PILLAR LIT!', '#ffd54a');
                break;
              }
            }
          }
          if (bo._lit) litCount++;
        }
        if (st.bossObjects.length && litCount === st.bossObjects.length) {
          for (let i = 0; i < st.bossObjects.length; i++) {
            st.bossObjects[i]._lit = false;
            st.bossObjects[i]._cd = 10.0;
          }
          boss.stunTimer = Math.max(boss.stunTimer || 0, 3.5);
          damageBossSafe(g, boss, boss.maxHp * 0.14, 'IGNITE STAGGER!', '#ffd54a');
        }
      } else if (twist === 'chrono_rewind') {
        if (!st.bossGhost) st.bossGhost = { x: boss.x, y: boss.y };
        if (st.bossTimer <= 0) {
          st.bossTimer = 8.5;
          const gx = st.bossGhost.x;
          st.bossGhost = { x: boss.x, y: boss.y };
          boss.x = gx;
          if (g.addFloatingText) g.addFloatingText(boss.x, boss.y - 52, 'CHRONO REWIND!', '#ffe07d');
        }
      } else if (twist === 'tidal_flood') {
        if (st.bossFloodTimer > 0) {
          st.bossFloodTimer -= dt;
          if (p.y > 578) g.hurtPlayer(p.x < boss.x ? -1 : 1);
        } else if (st.bossFloodWarn > 0) {
          st.bossFloodWarn -= dt;
          if (st.bossFloodWarn <= 0) st.bossFloodTimer = 3.0;
        } else if (st.bossTimer <= 0) {
          st.bossTimer = 9.5;
          st.bossFloodWarn = 2.0;
          if (g.addFloatingText) g.addFloatingText(p.x, p.y - 62, 'TIDAL FLOOD INCOMING — TAKE HIGH REEF!', '#38e8ff');
        }
      } else if (twist === 'anvil_drop' && st.bossTimer <= 0) {
        st.bossTimer = 5.4;
        st.rings.push({ x: p.x, y: 240, vy: 210, r: 24, anvil: true });
      } else if (twist === 'star_rail_sweep' && st.bossTimer <= 0) {
        st.bossTimer = 6.2;
        st.shots.push({ x: boss.maxX, y: 590, vx: -275, vy: 0, age: 0, maxAge: 2.6, wave: true, color: '#e07bff' });
      } else if (twist === 'nightmare_ring' && st.bossTimer <= 0) {
        st.bossTimer = 5.8;
        [-1, 1].forEach(function (d) {
          st.shots.push({ x: boss.x, y: boss.y + 8, vx: d * 235, vy: 0, age: 0, maxAge: 2.5, wave: true, color: '#b388ff' });
        });
      } else if (twist === 'prism_mirrors') {
        for (let i = 0; i < st.bossObjects.length; i++) {
          const bo = st.bossObjects[i];
          if (bo._cd > 0) { bo._cd -= dt; continue; }
          for (let j = 0; j < projs.length; j++) {
            const pr = projs[j];
            if (pr._liHitBo) continue;
            if (Math.hypot(pr.x - bo.x, pr.y - (bo.y - 28)) < 32) {
              pr._liHitBo = true;
              bo._cd = 4.5;
              damageBossSafe(g, boss, 6, 'PRISM RICOCHET!', '#7cf7ff');
              burstParticles(g, bo.x, bo.y - 28, '#7cf7ff', 5);
              break;
            }
          }
        }
      } else if (twist === 'blight_spores') {
        if (st.bossTimer <= 0 && st.bossSpores.length < 3) {
          st.bossTimer = 3.4;
          st.bossSpores.push({ x: boss.x + (Math.random() - 0.5) * 260, y: 470 + Math.random() * 60 });
        }
        for (let i = st.bossSpores.length - 1; i >= 0; i--) {
          const sp = st.bossSpores[i];
          sp.y += Math.sin(t * 4 + i) * 18 * dt;
          for (let j = 0; j < projs.length; j++) {
            const pr = projs[j];
            if (pr._liHitSp) continue;
            if (Math.hypot(pr.x - sp.x, pr.y - sp.y) < 26) {
              pr._liHitSp = true;
              st.bossSpores.splice(i, 1);
              st.sporePopped++;
              burstParticles(g, sp.x, sp.y, '#7dff9b', 4);
              if (st.sporePopped >= 3) {
                st.sporePopped = 0;
                boss.stunTimer = Math.max(boss.stunTimer || 0, 3.0);
                damageBossSafe(g, boss, boss.maxHp * 0.12, 'WORLD-TREE SURGE!', '#7dff9b');
              }
              break;
            }
          }
        }
      }

      // Falling Anvil handling (Level 12 boss twist)
      if (twist === 'anvil_drop') {
        for (let i = st.rings.length - 1; i >= 0; i--) {
          const rg = st.rings[i];
          if (!rg.anvil) continue;
          rg.y += rg.vy * dt;
          if (Math.hypot(boss.x - rg.x, boss.y - rg.y) < 46) {
            boss.stunTimer = Math.max(boss.stunTimer || 0, 2.2);
            damageBossSafe(g, boss, 7, 'ANVIL BAIT HIT!', '#ffae42');
            st.rings.splice(i, 1);
            continue;
          }
          if (Math.hypot(p.x - rg.x, (p.y - 22) - rg.y) < 26) {
            g.hurtPlayer(p.x < rg.x ? -1 : 1);
            st.rings.splice(i, 1);
            continue;
          }
          if (rg.y > 620) st.rings.splice(i, 1);
        }
      }
    },

    // ---------------------------------------------------------------------
    // WORLD-SPACE RENDERING (Strict Viewport Culling, Eco-Safe Flat Draws)
    // ---------------------------------------------------------------------
    drawWorld(g, ctx, t) {
      const st = this.state;
      if (!st || !g || !g.level) return;
      const camX = g.camera ? g.camera.x : 0;
      const viewL = camX - 160;
      const viewR = camX + (g.viewW || 1280) + 160;
      const p = g.player;
      const key = typeof g.promptKey === 'function' ? g.promptKey() : '[E]';

      ctx.save();

      // 1. Shaded Overhangs (Solar Flare cover L14)
      for (let i = 0; i < st.overhangs.length; i++) {
        const oh = st.overhangs[i];
        if (oh.x + oh.w < viewL || oh.x > viewR) continue;
        ctx.fillStyle = 'rgba(20, 14, 48, 0.88)';
        ctx.fillRect(oh.x, oh.y, oh.w, 12);
        ctx.strokeStyle = '#ffe570';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(oh.x, oh.y, oh.w, 12);
        ctx.fillStyle = 'rgba(110, 242, 255, 0.08)';
        ctx.fillRect(oh.x + 4, oh.y + 12, oh.w - 8, 92);
      }

      // 2. Ley-Lines / Shrines / Obelisks / Hourglasses / Prism Turntables
      for (let i = 0; i < st.leyZones.length; i++) {
        const lz = st.leyZones[i];
        if (lz.x < viewL || lz.x > viewR) continue;
        if (lz.kind === 'phase_ley') {
          ctx.fillStyle = lz._grace > 0 ? 'rgba(180, 154, 255, 0.24)' : 'rgba(157, 123, 255, 0.12)';
          ctx.fillRect(lz.x - 32, lz.y - 120, 64, 140);
          ctx.strokeStyle = '#b49aff';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(lz.x - 32, lz.y - 120, 64, 140);
        } else if (lz.kind === 'air_pocket') {
          ctx.fillStyle = 'rgba(56, 232, 255, 0.16)';
          ctx.strokeStyle = '#38e8ff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(lz.x, lz.y, 34 + Math.sin(t * 3.5) * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (lz.kind === 'zero_g') {
          ctx.strokeStyle = 'rgba(110, 242, 255, 0.45)';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.arc(lz.x, lz.y, lz.r || 110, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#6ef2ff';
          ctx.beginPath();
          ctx.arc(lz.x, lz.y, 10, 0, Math.PI * 2);
          ctx.fill();
        } else if (lz.kind === 'obelisk') {
          ctx.fillStyle = '#241a42';
          ctx.strokeStyle = lz._cd > 0 ? '#777799' : '#ffe570';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(lz.x - 14, lz.y);
          ctx.lineTo(lz.x - 8, lz.y - 46);
          ctx.lineTo(lz.x, lz.y - 60);
          ctx.lineTo(lz.x + 8, lz.y - 46);
          ctx.lineTo(lz.x + 14, lz.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (lz._charge > 0) {
            ctx.fillStyle = '#ffe570';
            ctx.fillRect(lz.x - 18, lz.y - 70, 36 * Math.min(1, lz._charge / 1.5), 5);
          }
        } else if (lz.kind === 'hourglass') {
          const col = lz._cd > 0 ? 'rgba(255,224,125,0.35)' : '#ffe07d';
          ctx.strokeStyle = col;
          ctx.fillStyle = 'rgba(30, 22, 54, 0.85)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(lz.x - 12, lz.y - 16);
          ctx.lineTo(lz.x + 12, lz.y - 16);
          ctx.lineTo(lz.x - 12, lz.y + 16);
          ctx.lineTo(lz.x + 12, lz.y + 16);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (lz.kind === 'prism_turntable') {
          const col = st.prismMode === 'gold' ? '#ffd54a' : '#7cf7ff';
          ctx.fillStyle = col;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(lz.x, lz.y - 44);
          ctx.lineTo(lz.x + 14, lz.y - 24);
          ctx.lineTo(lz.x, lz.y - 4);
          ctx.lineTo(lz.x - 14, lz.y - 24);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // 3. Relays
      for (let i = 0; i < st.relays.length; i++) {
        const rl = st.relays[i];
        if (rl.x < viewL || rl.x > viewR) continue;
        ctx.fillStyle = rl._hit ? '#7db556' : '#b49aff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(rl.x, rl.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 4. Interactives (Anvils, Altars, NPCs, Trials, Switches)
      for (let i = 0; i < st.interactives.length; i++) {
        const it = st.interactives[i];
        if (it.x < viewL || it.x > viewR) continue;
        const done = it._used && !it.repeatable;
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.globalAlpha = done ? 0.45 : 1;
        const col = it.color || '#ffd54a';

        if (it.visual === 'npc') {
          // Crisp unique NPC silhouette
          ctx.fillStyle = it.robe || '#231a42';
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-12, 0); ctx.lineTo(-9, -28); ctx.lineTo(9, -28); ctx.lineTo(12, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#f3ccaa';
          ctx.beginPath();
          ctx.arc(0, -35, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(-10, -40); ctx.lineTo(0, -54); ctx.lineTo(10, -40);
          ctx.closePath();
          ctx.fill();
        } else {
          // Pedestal / Shrine / Anvil / Bell / Switch
          ctx.fillStyle = '#1b1636';
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-16, -28, 32, 28, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(0, -36 + Math.sin(t * 4) * 3, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        if (!done && p && Math.hypot(p.x - it.x, p.y - it.y) < (it.range || 72) && typeof g.queueLabel === 'function') {
          ctx.fillStyle = '#fff6cc';
          ctx.font = '800 11px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          g.queueLabel(ctx, key + ' ' + it.name, it.x, it.y - 64);
        }
      }

      // 5. Hazards
      for (let i = 0; i < st.hazards.length; i++) {
        const hz = st.hazards[i];
        const hx = hz._cx || hz.x || hz.x1 || 0;
        if (hx < viewL - 120 || hx > viewR + 120) continue;

        if (hz.kind === 'mortar') {
          if (hz._state === 'warn') {
            ctx.strokeStyle = '#ff6b35';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(hz.x, hz.y - 4, 28, 8, 0, 0, Math.PI * 2);
            ctx.stroke();
            const frac = (hz._t % 4.6 - 2.6) / 1.1;
            const sy = hz.y - 240 * (1 - Math.max(0, Math.min(1, frac)));
            ctx.fillStyle = '#ff8a3d';
            ctx.beginPath();
            ctx.arc(hz.x, sy, 9, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (hz.kind === 'scan_beam') {
          if (hz._state === 'warn') {
            ctx.strokeStyle = '#ffd54a';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([8, 6]);
            ctx.beginPath(); ctx.moveTo(hz.x1, hz.y); ctx.lineTo(hz.x2, hz.y); ctx.stroke();
            ctx.setLineDash([]);
          } else if (hz._state === 'fire') {
            ctx.strokeStyle = '#ff5277';
            ctx.lineWidth = 7;
            ctx.beginPath(); ctx.moveTo(hz.x1, hz.y); ctx.lineTo(hz.x2, hz.y); ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(hz.x1, hz.y); ctx.lineTo(hz.x2, hz.y); ctx.stroke();
          }
        } else if (hz.kind === 'spike') {
          ctx.fillStyle = hz._state === 'up' ? '#ff5277' : (hz._state === 'warn' ? '#ffd54a' : '#4a2b4d');
          const sh = hz._state === 'up' ? 38 : (hz._state === 'warn' ? 12 : 5);
          ctx.beginPath();
          ctx.moveTo(hz.x - 14, hz.y); ctx.lineTo(hz.x, hz.y - sh); ctx.lineTo(hz.x + 14, hz.y);
          ctx.closePath();
          ctx.fill();
        } else if (hz.kind === 'urchin' && !hz._popped) {
          ctx.fillStyle = '#2d184a';
          ctx.strokeStyle = '#ff78d4';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(hz.x, hz.y, hz._r || 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (hz.kind === 'turret') {
          ctx.fillStyle = '#36284a';
          ctx.strokeStyle = '#ffe07d';
          ctx.lineWidth = 2;
          ctx.fillRect(hz.x - 12, hz.y - 26, 24, 26);
          ctx.strokeRect(hz.x - 12, hz.y - 26, 24, 26);
        } else if (hz.kind === 'vortex') {
          ctx.save();
          ctx.translate(hz.x, hz.y);
          ctx.rotate(t * 2.5);
          ctx.strokeStyle = 'rgba(56, 232, 255, 0.55)';
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 8]);
          ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        } else if (hz.kind === 'press') {
          ctx.fillStyle = hz._state === 'warn' ? '#ffd54a' : '#4d2a24';
          ctx.strokeStyle = '#ffae42';
          ctx.lineWidth = 2;
          const py = hz._currY || hz.yTop;
          ctx.fillRect(hz.x - 24, py - 34, 48, 34);
          ctx.strokeRect(hz.x - 24, py - 34, 48, 34);
        } else if (hz.kind === 'tracksaw') {
          ctx.strokeStyle = 'rgba(224, 123, 255, 0.5)';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(hz.x1, hz.y); ctx.lineTo(hz.x2, hz.y); ctx.stroke();
          const sx = hz._cx || hz.x1;
          ctx.fillStyle = '#ff5277';
          ctx.strokeStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(sx, hz.y, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (hz.kind === 'fog') {
          ctx.fillStyle = st.fogImmune ? 'rgba(179, 136, 255, 0.08)' : 'rgba(120, 62, 180, 0.24)';
          ctx.fillRect(hz.x, hz.y - 68, hz.w, 68);
        } else if (hz.kind === 'laser_sweep') {
          const len = hz.len || 185;
          const ex = hz.x + Math.cos(hz._ang || 1.57) * len;
          const ey = hz.y + Math.sin(hz._ang || 1.57) * len;
          ctx.strokeStyle = hz._active ? '#7cf7ff' : 'rgba(255, 213, 74, 0.55)';
          ctx.lineWidth = hz._active ? 5 : 1.5;
          if (!hz._active) ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.moveTo(hz.x, hz.y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // 6. Boss Arena Objects (Ignite Pillars, Prism Mirrors, Spores, Tidal Flood, Chrono Ghost)
      for (let i = 0; i < st.bossObjects.length; i++) {
        const bo = st.bossObjects[i];
        if (bo.x < viewL || bo.x > viewR) continue;
        ctx.fillStyle = bo._lit ? '#ffd54a' : '#251a48';
        ctx.strokeStyle = bo.color || '#7cf7ff';
        ctx.lineWidth = 2;
        ctx.fillRect(bo.x - 10, bo.y - 46, 20, 46);
        ctx.strokeRect(bo.x - 10, bo.y - 46, 20, 46);
      }
      if (st.bossGhost && st.bossGhost.x >= viewL && st.bossGhost.x <= viewR) {
        ctx.strokeStyle = 'rgba(255, 224, 125, 0.6)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(st.bossGhost.x, st.bossGhost.y, 26, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      if (st.bossFloodWarn > 0 || st.bossFloodTimer > 0) {
        ctx.fillStyle = st.bossFloodTimer > 0 ? 'rgba(56, 232, 255, 0.42)' : 'rgba(255, 213, 74, 0.22)';
        ctx.fillRect(2230, 578, 920, 40);
      }
      for (let i = 0; i < st.bossSpores.length; i++) {
        const sp = st.bossSpores[i];
        ctx.fillStyle = '#7dff9b';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // 7. Custom Projectiles, Trial Rings, Arena Drones & Ally Drone
      for (let i = 0; i < st.shots.length; i++) {
        const s = st.shots[i];
        if (s.x < viewL || s.x > viewR) continue;
        ctx.fillStyle = s.color || '#ff6b35';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.wave ? 11 : 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      for (let i = 0; i < st.rings.length; i++) {
        const rg = st.rings[i];
        ctx.strokeStyle = rg.anvil ? '#ffae42' : '#ff5277';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (st.trial && st.trial.mode === 'relay') {
        for (let i = 0; i < st.trial.rings.length; i++) {
          const rg = st.trial.rings[i];
          if (rg.got) continue;
          ctx.strokeStyle = st.trial.color;
          ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(rg.x, rg.y, 20, 0, Math.PI * 2); ctx.stroke();
        }
      }
      for (let i = 0; i < st.drones.length; i++) {
        const dr = st.drones[i];
        ctx.fillStyle = dr.hitFlash > 0 ? '#ffffff' : '#ff5277';
        ctx.strokeStyle = '#ffe570';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(dr.x, dr.y, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (st.allyDrone) {
        const ad = st.allyDrone;
        ctx.fillStyle = '#ffae42';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(ad.x, ad.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      ctx.restore();
    },

    // ---------------------------------------------------------------------
    // SCREEN-SPACE OVERLAY (Active Buff / Trial Pill + Flare Warning)
    // ---------------------------------------------------------------------
    drawOverlay(g, ctx, w, h, t) {
      const st = this.state;
      if (!st || !g || g.mode !== 'playing') return;

      ctx.save();
      // Solar Flare amber edge warning
      if (st.flareWarn > 0) {
        ctx.strokeStyle = '#ffe570';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);
        ctx.fillStyle = 'rgba(20, 10, 8, 0.86)';
        ctx.beginPath(); ctx.roundRect(w * 0.5 - 115, h - 140, 230, 26, 12); ctx.fill();
        ctx.fillStyle = '#ffe570';
        ctx.font = '800 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SOLAR FLARE! DUCK UNDER COVER!', w * 0.5, h - 123);
      }

      // Active Realm Buff / Ward / Trial compact pill (bottom-left above touch controls)
      const tags = [];
      if (st.buffLabel && st.buffTimer > 0) {
        tags.push(st.buffTimer > 500 ? st.buffLabel : st.buffLabel + ' ' + Math.ceil(st.buffTimer) + 's');
      }
      if (st.wardHits > 0) tags.push('WARD x' + st.wardHits);
      if (st.trial) tags.push(st.trial.name + ' ' + Math.ceil(st.trial.timer) + 's');

      if (tags.length) {
        const txt = tags.join('  •  ');
        ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
        const tw = Math.min(w - 28, ctx.measureText(txt).width + 22);
        const bx = 12;
        const by = 84;
        ctx.fillStyle = 'rgba(10, 8, 30, 0.84)';
        ctx.strokeStyle = st.buffColor || '#ffd54a';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(bx, by, tw, 22, 11); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff6cc';
        ctx.textAlign = 'left';
        ctx.fillText(txt, bx + 11, by + 14.5);
      }
      ctx.restore();

      if (window.LevelMicroTutorials) {
        window.LevelMicroTutorials.drawWorld(g, ctx, g.camera ? g.camera.x : 0, g.camera ? g.camera.y : 0, w, h, t);
      }
    }
  };

  window.LevelIdentity = LevelIdentity;

  // -----------------------------------------------------------------------
  // SAFE ENGINE HOOKS (Zero edits to js/game.js)
  // -----------------------------------------------------------------------
  if (typeof Game !== 'undefined' && Game.prototype) {
    const origLoad = Game.prototype.loadLevel;
    if (typeof origLoad === 'function') {
      Game.prototype.loadLevel = function (id) {
        if (typeof LEVELS !== 'undefined' && LEVELS[id]) {
          LevelIdentity.enhanceLevelData(LEVELS[id]);
        }
        const res = origLoad.apply(this, arguments);
        LevelIdentity.onLevelLoaded(this);
        return res;
      };
    }

    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function (dt) {
        const res = origUpdate.apply(this, arguments);
        LevelIdentity.update(this, typeof dt === 'number' ? Math.min(dt, 0.05) : 0.016);
        return res;
      };
    }

    const origInteract = Game.prototype.handleInteract;
    if (typeof origInteract === 'function') {
      Game.prototype.handleInteract = function () {
        if (LevelIdentity.tryInteract(this)) return;
        return origInteract.apply(this, arguments);
      };
    }

    const origHasNear = Game.prototype.hasNearbyInteract;
    if (typeof origHasNear === 'function') {
      Game.prototype.hasNearbyInteract = function () {
        if (LevelIdentity.hasNearbyInteract(this)) return true;
        return origHasNear.apply(this, arguments);
      };
    }

    const origCast = Game.prototype.castActiveSpell;
    if (typeof origCast === 'function') {
      Game.prototype.castActiveSpell = function () {
        const st = LevelIdentity.state;
        const preMana = this.player ? this.player.mana : 0;
        const preLen = this.spells ? this.spells.length : 0;
        const res = origCast.apply(this, arguments);
        if (st && this.player && this.spells) {
          if (st.zeroManaTimer > 0) {
            this.player.mana = preMana;
            if (this.ui && this.ui.updateManaOnly) this.ui.updateManaOnly(this.player);
          }
          for (let i = preLen; i < this.spells.length; i++) {
            const sp = this.spells[i];
            if (st.spellSpeedMult > 1) sp.vx *= st.spellSpeedMult;
            if (st.spellDmgBonus > 0) sp.dmg += st.spellDmgBonus;
            if (st.pierceBolts) sp.pierce = true;
            if (st.twinBolts) {
              this.spells.push(Object.assign({}, sp, { y: sp.y - 14, vy: -35 }));
            }
          }
        }
        return res;
      };
    }

    const origHurt = Game.prototype.hurtPlayer;
    if (typeof origHurt === 'function') {
      Game.prototype.hurtPlayer = function (knockDir) {
        const st = LevelIdentity.state;
        if (st && this.player && this.player.invuln <= 0) {
          if (st.wardHits > 0) {
            st.wardHits--;
            this.player.invuln = 1.1;
            if (this.audio && this.audio.playImpact) this.audio.playImpact(false);
            if (this.addFloatingText) this.addFloatingText(this.player.x, this.player.y - 54, 'WARD ABSORBED!', '#ffd54a');
            return;
          }
          if (st.lavaGrace && this.player.y > 615) {
            st.lavaGrace = false;
            this.player.vy = -560;
            this.player.invuln = 1.0;
            if (this.addFloatingText) this.addFloatingText(this.player.x, this.player.y - 54, 'LAVA GRACE!', '#ff8a3d');
            return;
          }
        }
        return origHurt.apply(this, arguments);
      };
    }
  }

  // Chain into BiomeVariety world & overlay render passes (zero edits to game.js)
  if (window.BiomeVariety) {
    const origDrawWorld = window.BiomeVariety.drawWorld;
    window.BiomeVariety.drawWorld = function (g, ctx, t) {
      if (origDrawWorld) origDrawWorld.call(this, g, ctx, t);
      LevelIdentity.drawWorld(g, ctx, t);
    };
    const origDrawOverlay = window.BiomeVariety.drawOverlay;
    window.BiomeVariety.drawOverlay = function (g, ctx, w, h, t) {
      if (origDrawOverlay) origDrawOverlay.call(this, g, ctx, w, h, t);
      LevelIdentity.drawOverlay(g, ctx, w, h, t);
    };
  }

  // Hook Leviathan Echo Pact onto Dragon Strike
  if (typeof Chapter2Manager !== 'undefined' && Chapter2Manager.prototype && Chapter2Manager.prototype.triggerDragonStrike) {
    const origStrike = Chapter2Manager.prototype.triggerDragonStrike;
    Chapter2Manager.prototype.triggerDragonStrike = function () {
      const prevCd = this.strikeCooldown;
      const res = origStrike.apply(this, arguments);
      const st = LevelIdentity.state;
      if (st && st.leviathanPact && this.strikeCooldown > prevCd && this.game && this.game.player) {
        const g = this.game;
        g.player.hp = Math.min(g.player.maxHp, g.player.hp + 1);
        if (g.addFloatingText) g.addFloatingText(g.player.x, g.player.y - 60, 'TIDAL ECHO +1 HEART!', '#38e8ff');
        if (g.ui && g.ui.syncHUD) g.ui.syncHUD(g.player, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
      }
      return res;
    };
  }
})();
`;

// =========================================================================
// FILE 2: js/level_micro_tutorials.js
// =========================================================================
FILES['js/level_micro_tutorials.js'] = `'use strict';

// =========================================================================
// FIRST-TIME LEVEL MICRO-TUTORIALS (LEVELS 6-57)
// - Triggers ONCE per level on first encounter with Buff/Threat/NPC
// - Persisted in localStorage (never auto-triggers on retries/reloads)
// - One-tap Skip button on card; Replay Level Tutorial button in Pause menu
// - Queues cleanly behind #tut-hud.visible and #npc-tut-card.visible
// - Zero backdrop-filter, zero DOM thrashing in update()
// =========================================================================

(function initLevelMicroTutorials() {
  const STORAGE_KEY = 'hatchery_lvl_tut_v1';

  function loadMap() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveMap(m) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(m));
    } catch (_) {}
  }

  let cardEl = null;
  let badgeEl = null;
  let titleEl = null;
  let subEl = null;
  let skipBtnEl = null;
  let tutHudEl = null;
  let npcCardEl = null;
  let bossBarEl = null;
  let pauseReplayBtn = null;
  let liveGame = null;

  function ensureStyles() {
    if (document.getElementById('lvl-tut-style')) return;
    const st = document.createElement('style');
    st.id = 'lvl-tut-style';
    st.textContent = [
      '#lvl-tut-card {',
      '  position: absolute;',
      '  top: calc(52px + env(safe-area-inset-top, 0px));',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  width: min(86vw, 355px);',
      '  padding: 7px 10px;',
      '  z-index: 38;',
      '  display: none;',
      '  align-items: center;',
      '  gap: 8px;',
      '  background: rgba(11, 9, 34, 0.94);',
      '  border: 1.5px solid #ffd54a;',
      '  border-radius: 11px;',
      '  color: #f4f9ff;',
      '  font-family: var(--font-ui, "Trebuchet MS", sans-serif);',
      '  pointer-events: auto;',
      '}',
      '#lvl-tut-card.visible { display: flex; }',
      '#lvl-tut-card.shift-boss { top: calc(96px + env(safe-area-inset-top, 0px)); }',
      '.lvl-tut-body { flex: 1; min-width: 0; text-align: left; }',
      '.lvl-tut-top { display: flex; align-items: center; gap: 6px; }',
      '.lvl-tut-badge { font-size: 9px; font-weight: 800; padding: 1px 6px; border-radius: 999px; background: rgba(255, 213, 74, 0.2); color: #ffd54a; white-space: nowrap; }',
      '.lvl-tut-title { font-size: 11.5px; font-weight: 800; color: #ffffff; line-height: 1.2; }',
      '.lvl-tut-sub { font-size: 10px; color: #b9e8ff; margin-top: 2px; line-height: 1.22; }',
      '.lvl-tut-skip { padding: 5px 10px; min-height: 28px; border-radius: 8px; border: 1.2px solid rgba(255, 213, 74, 0.65); background: rgba(28, 22, 58, 0.95); color: #fff6cc; font-size: 10px; font-weight: 800; cursor: pointer; flex-shrink: 0; touch-action: manipulation; }',
      'body.is-touch #lvl-tut-card { top: calc(44px + env(safe-area-inset-top, 0px)); width: min(64vw, 315px); padding: 5px 8px; }',
      'body.is-touch #lvl-tut-card.shift-boss { top: calc(86px + env(safe-area-inset-top, 0px)); }',
      'body.is-touch .lvl-tut-title { font-size: 10.5px; }',
      'body.is-touch .lvl-tut-sub { font-size: 9.2px; }'
    ].join('\\n');
    document.head.appendChild(st);
  }

  function ensureCard(onSkip) {
    if (cardEl) return cardEl;
    ensureStyles();
    const host = document.getElementById('game-container') || document.body;
    cardEl = document.createElement('div');
    cardEl.id = 'lvl-tut-card';
    cardEl.innerHTML = [
      '<div class="lvl-tut-body">',
      '  <div class="lvl-tut-top">',
      '    <span class="lvl-tut-badge" id="lvl-tut-badge">REALM 1/3</span>',
      '    <span class="lvl-tut-title" id="lvl-tut-title"></span>',
      '  </div>',
      '  <div class="lvl-tut-sub" id="lvl-tut-sub"></div>',
      '</div>',
      '<button type="button" class="lvl-tut-skip" id="lvl-tut-skip">Skip</button>'
    ].join('');
    host.appendChild(cardEl);
    badgeEl = cardEl.querySelector('#lvl-tut-badge');
    titleEl = cardEl.querySelector('#lvl-tut-title');
    subEl = cardEl.querySelector('#lvl-tut-sub');
    skipBtnEl = cardEl.querySelector('#lvl-tut-skip');
    tutHudEl = document.getElementById('tut-hud');
    npcCardEl = document.getElementById('npc-tut-card');
    bossBarEl = document.getElementById('boss-bar');

    skipBtnEl.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      onSkip();
    });
    return cardEl;
  }

  function ensurePauseReplayButton() {
    if (pauseReplayBtn && pauseReplayBtn.isConnected) return pauseReplayBtn;
    const refBtn = document.getElementById('btn-replay-tut');
    if (!refBtn || !refBtn.parentNode) return null;
    pauseReplayBtn = document.createElement('button');
    pauseReplayBtn.id = 'btn-replay-lvl-tut';
    pauseReplayBtn.className = 'neon-btn small gold';
    pauseReplayBtn.textContent = 'Replay Level Tutorial';
    pauseReplayBtn.hidden = true;
    refBtn.parentNode.insertBefore(pauseReplayBtn, refBtn.nextSibling);

    pauseReplayBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const g = liveGame || window.game;
      if (!g || !g.level) return;
      LevelMicroTutorials.replayCurrentLevel(g);
      const po = document.getElementById('pause-overlay');
      if (po) po.classList.remove('active');
      g.mode = 'playing';
    });
    return pauseReplayBtn;
  }

  const LevelMicroTutorials = {
    doneMap: loadMap(),
    levelId: null,
    steps: [],
    stepIdx: 0,
    active: false,
    stepTimer: 0,
    lastKey: '',

    syncPauseButton(g) {
      const btn = ensurePauseReplayButton();
      if (!btn || !g || !g.level) return;
      const num = parseInt(String(g.level.id).replace(/\\D+/g, ''), 10) || 1;
      const hasSpec = !!(window.LevelIdentity && window.LevelIdentity.getSpec(g.level.id));
      btn.hidden = !(num >= 6 && hasSpec);
    },

    onLevelLoaded(g, spec) {
      liveGame = g;
      this.levelId = g && g.level ? g.level.id : null;
      this.steps = (spec && Array.isArray(spec.tutorials)) ? spec.tutorials : [];
      this.stepIdx = 0;
      this.stepTimer = 0;
      this.lastKey = '';
      this.active = !!(this.levelId && this.steps.length && !this.doneMap[this.levelId]);
      this.hideCard();
      this.syncPauseButton(g);
    },

    replayCurrentLevel(g) {
      liveGame = g;
      if (!g || !g.level) return;
      const spec = window.LevelIdentity ? window.LevelIdentity.getSpec(g.level.id) : null;
      if (!spec || !Array.isArray(spec.tutorials) || !spec.tutorials.length) return;
      delete this.doneMap[g.level.id];
      saveMap(this.doneMap);
      this.levelId = g.level.id;
      this.steps = spec.tutorials;
      this.stepIdx = 0;
      this.stepTimer = 0;
      this.lastKey = '';
      this.active = true;
    },

    skipLevel() {
      if (this.levelId) {
        this.doneMap[this.levelId] = true;
        saveMap(this.doneMap);
      }
      this.active = false;
      this.hideCard();
    },

    hideCard() {
      if (cardEl && cardEl.classList.contains('visible')) {
        cardEl.classList.remove('visible');
      }
      this.lastKey = '';
    },

    isBlockedByOtherTut(g) {
      if (!tutHudEl) tutHudEl = document.getElementById('tut-hud');
      if (!npcCardEl) npcCardEl = document.getElementById('npc-tut-card');
      if (tutHudEl && tutHudEl.classList.contains('visible')) return true;
      if (npcCardEl && npcCardEl.classList.contains('visible')) return true;
      if (g && g.level && window.LevelIdentity && window.LevelIdentity.introLevels.has(g.level.id)) {
        if (g.player && g.player.x < 920) return true;
      }
      return false;
    },

    update(g, dt, spec) {
      liveGame = g;
      if (!this.active || !this.steps.length || !g || g.mode !== 'playing') {
        this.hideCard();
        return;
      }
      if (this.isBlockedByOtherTut(g)) {
        this.hideCard();
        return;
      }

      const step = this.steps[this.stepIdx];
      if (!step) {
        this.skipLevel();
        return;
      }

      const p = g.player;
      if (!p) return;

      // Trigger proximity check: wait until player approaches step trigger X
      if (typeof step.triggerX === 'number' && p.x < step.triggerX && this.stepTimer <= 0) {
        this.hideCard();
        return;
      }

      this.stepTimer += dt;
      const bossVis = !!(bossBarEl && bossBarEl.classList.contains('visible'));
      const renderKey = this.levelId + ':' + this.stepIdx + ':' + (bossVis ? '1' : '0');
      if (this.lastKey !== renderKey) {
        const card = ensureCard(this.skipLevel.bind(this));
        this.lastKey = renderKey;
        badgeEl.textContent = (step.tag || 'REALM') + ' ' + (this.stepIdx + 1) + '/' + this.steps.length;
        titleEl.textContent = step.title || '';
        subEl.textContent = step.sub || '';
        card.style.borderColor = step.color || '#ffd54a';
        card.classList.toggle('shift-boss', bossVis);
        card.classList.add('visible');
      }

      // Auto-advance once player passes target or after readable dwell time (7s)
      const passedTarget = typeof step.x === 'number' && p.x > step.x + 220 && this.stepTimer > 2.2;
      if (passedTarget || this.stepTimer >= 7.0) {
        this.stepIdx++;
        this.stepTimer = 0;
        if (this.stepIdx >= this.steps.length) {
          this.skipLevel();
        }
      }
    },

    drawWorld(g, ctx, camX, camY, w, h, t) {
      if (!this.active || !this.steps.length || !g || g.mode !== 'playing') return;
      if (this.isBlockedByOtherTut(g)) return;
      const step = this.steps[this.stepIdx];
      if (!step || typeof step.x !== 'number' || typeof step.y !== 'number') return;
      if (typeof step.triggerX === 'number' && g.player && g.player.x < step.triggerX && this.stepTimer <= 0) return;

      const sx = step.x - camX;
      const sy = step.y - camY;
      if (sx < -40 || sx > w + 40) return;

      ctx.save();
      const col = step.color || '#ffd54a';
      const r = 22 + Math.sin(t * 5) * 3;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const bob = Math.sin(t * 6) * 3.5;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r - 4 + bob);
      ctx.lineTo(sx - 6, sy - r - 14 + bob);
      ctx.lineTo(sx + 6, sy - r - 14 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  };

  window.LevelMicroTutorials = LevelMicroTutorials;

  // Sync Pause button whenever Pause is opened
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('#btn-pause')) {
      setTimeout(function () {
        if (liveGame) LevelMicroTutorials.syncPauseButton(liveGame);
      }, 0);
    }
  });
})();
`;

// =========================================================================
// FILE 3: js/levels_overhaul_ch2_5.js (Levels 6-17)
// =========================================================================
FILES['js/levels_overhaul_ch2_5.js'] = `'use strict';

// =========================================================================
// CHAPTERS 2-5 LEVEL OVERHAUL PACK (LEVELS 6-17)
// Every level has a distinct Buff, Threat, Boss Twist, NPC/Encounter,
// Layout Twist, and First-Time Micro-Tutorial.
// Intro levels (6, 9, 12, 15) strictly keep x < 920 untouched.
// =========================================================================

(function registerChapters2To5() {
  if (!window.LevelIdentity) return;
  const reg = window.LevelIdentity.register.bind(window.LevelIdentity);

  // =======================================================================
  // CHAPTER 2: LEVELS 6-8
  // =======================================================================
  reg('level6', {
    extraPlatforms: [
      { x: 1090, y: 560, w: 110, h: 20, style: 'caldera' },
      { x: 1965, y: 575, w: 85, h: 20, style: 'caldera' }
    ],
    extraCollectibles: [
      { kind: 'gold', x: 1145, y: 525 },
      { kind: 'gold', x: 2005, y: 540 }
    ],
    interactives: [
      {
        kind: 'anvil', name: 'Forge-Heat Anvil (15 Mana)', x: 1475, y: 610, color: '#ff8a3d', repeatable: true
      },
      {
        kind: 'choice', visual: 'npc', name: 'Cinder Peddler Tarn', x: 1855, y: 610,
        color: '#ff8a3d', robe: '#3d1912',
        desc: 'Volcanic trader! Trade 15G for +1 Ember Core & +2 Hearts, or take free Cooling Ash.',
        optA: { label: '15G: Core + 2 Hearts', costGold: 15, giveItem: 'emberCore', heal: 2, toast: '+1 Ember Core & +2 Hearts!' },
        optB: { label: 'Free Cooling Ash', fullMana: true, coolingAsh: true, toast: 'Cooling Ash: Full Mana & Heat Focus!' }
      }
    ],
    hazards: [
      { kind: 'mortar', x: 1620, y: 610, offset: 0.4 },
      { kind: 'mortar', x: 2135, y: 515, offset: 2.1 }
    ],
    bossTwist: 'lava_wave',
    tutorials: [
      { triggerX: 960, x: 1475, y: 585, tag: 'BUFF', color: '#ff8a3d', title: 'Forge-Heat Anvil Ahead', sub: 'Use [E] (15 Mana) for Molten Overcharge: +35% spell speed & Lava Grace.' },
      { triggerX: 1480, x: 1620, y: 590, tag: 'THREAT', color: '#ff5277', title: 'Watch for Slag Mortars', sub: 'Step clear of glowing impact rings—and jump Pyroclast Lava Waves!' },
      { triggerX: 1700, x: 1855, y: 580, tag: 'TRADER', color: '#ffd54a', title: 'Meet Cinder Peddler Tarn', sub: 'Tap [E] to barter 15G for an Ember Core + Heal, or grab free Mana.' }
    ]
  });

  reg('level7', {
    leyZones: [
      { kind: 'phase_ley', x: 470, y: 575 },
      { kind: 'phase_ley', x: 1210, y: 505 },
      { kind: 'phase_ley', x: 1910, y: 425 }
    ],
    relays: [
      { x: 680, y: 485 },
      { x: 1365, y: 305 },
      { x: 1775, y: 425 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Masked Astral Oracle', x: 1320, y: 540,
        color: '#b49aff', robe: '#1d123d',
        desc: 'Mirror Riddle: "I copy every spell you cast, yet vanish in total darkness. What am I?"',
        optA: { label: 'A Reflection', giveDiamonds: 2, giveGold: 25, toast: 'Correct! +2 Diamonds & +25G' },
        optB: { label: 'A Shadow', spawnPiñata: true, toast: 'Trick answer! Grab the spilled Gold!' }
      }
    ],
    hazards: [
      { kind: 'scan_beam', x1: 780, x2: 2180, y: 455, offset: 0.6 }
    ],
    bossTwist: 'low_g_pulse',
    tutorials: [
      { triggerX: 280, x: 470, y: 540, tag: 'LEY-LINE', color: '#b49aff', title: 'Prism Phase Ley-Lines', sub: 'Standing in violet bands freezes nearby Phase Platforms solid & fires Twin Bolts!' },
      { triggerX: 650, x: 1050, y: 455, tag: 'THREAT', color: '#ff5277', title: 'Astral Scan Beam & Relays', sub: 'Duck below yellow warning lines; touch all 3 purple Relays to unlock +2 Diamonds.' },
      { triggerX: 1120, x: 1320, y: 510, tag: 'RIDDLE', color: '#ffd54a', title: 'Masked Astral Oracle', sub: 'Tap [E] to solve the Mirror Riddle for instant Diamonds.' }
    ]
  });

  reg('level8', {
    extraPlatforms: [
      { x: 1150, y: 465, w: 95, h: 20, style: 'obsidian' },
      { x: 1270, y: 385, w: 95, h: 20, style: 'obsidian' },
      { x: 1655, y: 335, w: 110, h: 20, style: 'obsidian' }
    ],
    interactives: [
      {
        kind: 'choice', name: 'Crownblood Altar', x: 1380, y: 580, color: '#ff5277',
        desc: 'Risk-Reward Altar: Trade 1 Heart for 45s Sovereign Pact (+2 Dmg & Speed), or take free Ashen Blessing.',
        optA: {
          label: '-1 Heart: Sovereign Pact', costHp: 1,
          buff: { label: 'SOVEREIGN PACT', color: '#ff5277', duration: 45, spellDmgBonus: 2, speedMult: 1.2, toast: 'SOVEREIGN PACT! +2 Dmg & Speed' }
        },
        optB: { label: 'Free Ashen Blessing', shield: true, fullMana: true, toast: 'Ashen Blessing: Frost Shield & Full Mana!' }
      },
      {
        kind: 'trial', visual: 'npc', trialMode: 'rings', name: 'Oathbreaker Serrik', x: 1655, y: 580,
        color: '#ffd54a', robe: '#2b1224', duration: 11, rewardGold: 40, rewardDiamonds: 1, rewardWard: 2,
        startToast: 'Dodge falling Ember Rings for 11s!'
      }
    ],
    hazards: [
      { kind: 'spike', x: 940, y: 440, offset: 0.2 },
      { kind: 'spike', x: 1470, y: 580, offset: 1.4 },
      { kind: 'spike', x: 1910, y: 475, offset: 2.3 }
    ],
    bossObjects: [
      { x: 2420, y: 610, color: '#ffd54a' },
      { x: 2850, y: 610, color: '#ffd54a' }
    ],
    bossTwist: 'ignite_pillars',
    tutorials: [
      { triggerX: 1050, x: 1380, y: 550, tag: 'ALTAR', color: '#ff5277', title: 'Crownblood Risk-Reward Altar', sub: 'Tap [E] to trade 1 Heart for massive power, or claim a free Frost Shield.' },
      { triggerX: 1460, x: 1655, y: 550, tag: 'TRIAL', color: '#ffd54a', title: 'Serrik Survival Trial', sub: 'Tap [E] to dodge falling rings for 11s and earn a 2-Hit Crown Ward!' },
      { triggerX: 2150, x: 2420, y: 575, tag: 'BOSS TWIST', color: '#ffd54a', title: 'Vaelor Ignite Pillars', sub: 'Shoot both golden arena pillars to stagger Vaelor for 3.5s!' }
    ]
  });

  // =======================================================================
  // CHAPTER 3: LEVELS 9-11
  // =======================================================================
  reg('level9', {
    extraPlatforms: [
      { x: 1810, y: 430, w: 115, h: 20, style: 'abyss' }
    ],
    extraJellyPads: [
      { x: 1295, y: 565, boost: -700 }
    ],
    leyZones: [
      { kind: 'air_pocket', x: 1145, y: 380 },
      { kind: 'air_pocket', x: 1640, y: 565 },
      { kind: 'air_pocket', x: 2125, y: 460 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Scavenger Plink', x: 1850, y: 610,
        color: '#38e8ff', robe: '#113347',
        desc: 'Hermit trader! Crack a Sunken Clam for 10G (+1 Pearl & +2 Hearts), or sip free Kelp Tonic.',
        optA: { label: '10G: Crack Sunken Clam', costGold: 10, giveItem: 'abyssPearl', heal: 2, toast: 'Clam Reward: +1 Abyssal Pearl & +2 Hearts!' },
        optB: { label: 'Free Kelp Tonic', fullMana: true, shield: true, toast: 'Kelp Tonic: Full Mana & Frost Shield!' }
      }
    ],
    hazards: [
      { kind: 'urchin', x: 1290, y: 465, offset: 0 },
      { kind: 'urchin', x: 1790, y: 505, offset: 1.3 },
      { kind: 'urchin', x: 2270, y: 465, offset: 2.1 }
    ],
    pressurePulse: true,
    tutorials: [
      { triggerX: 960, x: 1145, y: 380, tag: 'SHRINE', color: '#38e8ff', title: 'Biolume Air-Pockets', sub: 'Pass through cyan domes for Tidal Surge: buoyant jumps & pressure immunity.' },
      { triggerX: 1160, x: 1290, y: 465, tag: 'THREAT', color: '#ff78d4', title: 'Spore-Urchin Mines', sub: 'Shoot expanding urchin mines to pop them for +20 Mana!' },
      { triggerX: 1650, x: 1850, y: 580, tag: 'TRADER', color: '#ffd54a', title: 'Scavenger Plink', sub: 'Tap [E] to crack a Sunken Clam (10G) or take a free Kelp Shield.' }
    ]
  });

  reg('level10', {
    extraPlatforms: [
      { x: 1710, y: 365, w: 125, h: 20, style: 'chrono' }
    ],
    leyZones: [
      { kind: 'hourglass', x: 800, y: 465 },
      { kind: 'hourglass', x: 1470, y: 520 },
      { kind: 'hourglass', x: 2060, y: 415 }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Echo-Scribe Vex', x: 1020, y: 430,
        color: '#ffe07d', robe: '#2e204d', duration: 15, rewardGold: 35, rewardDiamonds: 2,
        rings: [{ x: 1240, y: 430 }, { x: 1540, y: 265 }, { x: 1860, y: 450 }],
        startToast: 'Touch all 3 Golden Chrono Gates in 15s!'
      }
    ],
    hazards: [
      { kind: 'turret', x: 1155, y: 430, offset: 0.4 },
      { kind: 'turret', x: 1780, y: 580, offset: 1.6 },
      { kind: 'turret', x: 2490, y: 610, offset: 2.2 }
    ],
    bossTwist: 'chrono_rewind',
    tutorials: [
      { triggerX: 520, x: 800, y: 465, tag: 'CONDUIT', color: '#ffe07d', title: 'Shoot Hourglass Conduits', sub: 'Hit floating brass hourglasses with spells to freeze enemy shots for 5.5s!' },
      { triggerX: 880, x: 1020, y: 400, tag: 'RELAY', color: '#ffd54a', title: 'Echo-Scribe Vex Relay', sub: 'Tap [E] to start a 15s 3-Gate Chrono Relay for +2 Diamonds & 35G.' },
      { triggerX: 1080, x: 1155, y: 410, tag: 'THREAT', color: '#ff5277', title: 'Boomerang Turrets', sub: 'Turret orbs reverse direction mid-air—watch your back!' }
    ]
  });

  reg('level11', {
    extraPlatforms: [
      { x: 2450, y: 485, w: 130, h: 20, style: 'primordial' },
      { x: 2780, y: 485, w: 130, h: 20, style: 'primordial' }
    ],
    interactives: [
      { kind: 'tide_switch', name: 'Ebb / Flow Switch', x: 420, y: 610, color: '#38e8ff', repeatable: true },
      { kind: 'tide_switch', name: 'Ebb / Flow Switch', x: 1410, y: 580, color: '#7dff9b', repeatable: true },
      { kind: 'tide_switch', name: 'Ebb / Flow Switch', x: 2340, y: 610, color: '#38e8ff', repeatable: true },
      { kind: 'leviathan_spirit', visual: 'npc', name: 'Leviathan Spirit', x: 1500, y: 295, color: '#a8f9ff', robe: '#10324a' }
    ],
    hazards: [
      { kind: 'vortex', x: 790, y: 430 },
      { kind: 'vortex', x: 1860, y: 440 }
    ],
    bossTwist: 'tidal_flood',
    tutorials: [
      { triggerX: 260, x: 420, y: 585, tag: 'SWITCH', color: '#38e8ff', title: 'Ebb & Flow Tidal Switches', sub: 'Tap [E] to toggle Ebb (Speed+Mana) or Flow (High Jump+Vortex Resist). Try both for a Seal Bonus!' },
      { triggerX: 1260, x: 1500, y: 270, tag: 'ALLY', color: '#a8f9ff', title: 'Ancient Leviathan Spirit', sub: 'Reach the upper deck & tap [E] so every Dragon Strike heals +1 Heart.' },
      { triggerX: 2220, x: 2490, y: 485, tag: 'BOSS TWIST', color: '#38e8ff', title: 'Reef Perches vs Tidal Flood', sub: 'When the floor flashes yellow, leap onto the elevated Reef Perches!' }
    ]
  });

  // =======================================================================
  // CHAPTER 4: LEVELS 12-14
  // =======================================================================
  reg('level12', {
    extraPlatforms: [
      { x: 1820, y: 445, w: 120, h: 20, style: 'forge' }
    ],
    interactives: [
      { kind: 'quench', name: 'Quench-Coil Vat', x: 1210, y: 400, color: '#ffae42', repeatable: true },
      { kind: 'quench', name: 'Quench-Coil Vat', x: 1740, y: 610, color: '#ffae42', repeatable: true },
      { kind: 'tinker_drone', name: 'Tinker-Drone MK-IV (Spell or 10G)', x: 1875, y: 610, color: '#ffae42' }
    ],
    hazards: [
      { kind: 'press', x: 1580, yTop: 470, yBot: 610, offset: 0.4 },
      { kind: 'press', x: 2150, yTop: 355, yBot: 485, offset: 1.9 }
    ],
    bossTwist: 'anvil_drop',
    tutorials: [
      { triggerX: 960, x: 1210, y: 375, tag: 'BUFF', color: '#ffae42', title: 'Quench-Coil Vats', sub: 'Tap [E] for 18s Piercing Plasma Bolts + Gold Magnet!' },
      { triggerX: 1410, x: 1580, y: 540, tag: 'THREAT', color: '#ff5277', title: 'Molten Smelter Presses', sub: 'Yellow glow warns before the slam—and bait Boss falling anvils onto Ignis-Prime!' },
      { triggerX: 1720, x: 1875, y: 585, tag: 'ALLY', color: '#ffd54a', title: 'Reboot Tinker-Drone MK-IV', sub: 'Shoot the drone with 1 spell (or [E] 10G) for a 35s auto-zapping buddy!' }
    ]
  });

  reg('level13', {
    extraPlatforms: [
      { x: 1090, y: 265, w: 135, h: 20, style: 'nebula' },
      { x: 1760, y: 265, w: 145, h: 20, style: 'nebula' }
    ],
    extraCollectibles: [
      { kind: 'gold', x: 1155, y: 230 },
      { kind: 'diamond', x: 1830, y: 228 }
    ],
    leyZones: [
      { kind: 'zero_g', x: 740, y: 455, r: 120 },
      { kind: 'zero_g', x: 1600, y: 515, r: 130 },
      { kind: 'zero_g', x: 2060, y: 400, r: 120 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Nebula Smuggler Kora', x: 1485, y: 290,
        color: '#e07bff', robe: '#281347',
        desc: 'Upper-rail smuggler! Buy a Mystery Star-Crate (15G) or take a free Safe-Pad Shield.',
        optA: { label: '15G: Star-Crate', costGold: 15, giveItem: 'nebulaPollen', fullMana: true, heal: 2, toast: 'Star-Crate: +1 Nebula Pollen, +2 Hearts & Mana!' },
        optB: { label: 'Free Safe-Pad Shield', shield: true, fullMana: true, safeBeacons: true, toast: 'Frost Shield & Full Mana!' }
      }
    ],
    hazards: [
      { kind: 'tracksaw', x1: 980, x2: 1180, y: 396, spd: 1.8 },
      { kind: 'tracksaw', x1: 1460, x2: 1810, y: 566, spd: 1.5 }
    ],
    bossTwist: 'star_rail_sweep',
    tutorials: [
      { triggerX: 500, x: 740, y: 455, tag: 'ZONE', color: '#6ef2ff', title: 'Zero-G Starlight Beacons', sub: 'Dotted cyan rings grant floaty air hangtime for long rail leaps.' },
      { triggerX: 860, x: 1080, y: 396, tag: 'THREAT', color: '#ff5277', title: 'Track-Saw Drones', sub: 'Hop over lit plasma rails or take the Upper Rail Express for bonus loot!' },
      { triggerX: 1300, x: 1485, y: 265, tag: 'SMUGGLER', color: '#e07bff', title: 'Nebula Smuggler Kora', sub: 'Climb the upper deck & tap [E] for a Star-Crate or free Shield.' }
    ]
  });

  reg('level14', {
    overhangs: [
      { x: 990, y: 290, w: 125 },
      { x: 1500, y: 485, w: 145 },
      { x: 2380, y: 520, w: 135 }
    ],
    leyZones: [
      { kind: 'obelisk', x: 965, y: 380 },
      { kind: 'obelisk', x: 1740, y: 580 },
      { kind: 'obelisk', x: 2540, y: 610 }
    ],
    interactives: [
      {
        kind: 'trial', visual: 'npc', trialMode: 'arena', name: 'Forged Sentinel Echo', x: 1410, y: 580,
        color: '#ffe570', robe: '#332512', duration: 20, rewardGold: 45, rewardDiamonds: 3, rewardWard: 2,
        startToast: 'MINI-ARENA: Defeat 4 Sentinel Drones in 20s!'
      }
    ],
    solarFlare: true,
    tutorials: [
      { triggerX: 760, x: 965, y: 350, tag: 'OBELISK', color: '#ffe570', title: 'Star-Core Obelisks', sub: 'Stand beside an Obelisk for 1.5s to trigger 10s Zero-Mana Overdrive & 2x Strike CD!' },
      { triggerX: 960, x: 1050, y: 300, tag: 'HAZARD', color: '#ffae42', title: 'Solar Flare Sweeps', sub: 'When the screen border glows amber, duck under a golden Overhang or pop Shield!' },
      { triggerX: 1240, x: 1410, y: 550, tag: 'ARENA', color: '#ffd54a', title: 'Sentinel 2-Wave Mini-Arena', sub: 'Tap [E] for an optional 4-drone challenge awarding +3 Diamonds & 2-Hit Aegis!' }
    ]
  });

  // =======================================================================
  // CHAPTER 5: LEVELS 15-17
  // =======================================================================
  reg('level15', {
    extraPlatforms: [
      { x: 1300, y: 480, w: 100, h: 20, style: 'veil' },
      { x: 1890, y: 390, w: 115, h: 20, style: 'veil' }
    ],
    interactives: [
      { kind: 'lucid_bell', name: 'Lucid Dream Bell (Spell or [E])', x: 1150, y: 410, color: '#b388ff', repeatable: true },
      { kind: 'lucid_bell', name: 'Lucid Dream Bell (Spell or [E])', x: 1840, y: 610, color: '#b388ff', repeatable: true },
      {
        kind: 'choice', visual: 'npc', name: 'Dream-Catcher Lyris', x: 1660, y: 330,
        color: '#b388ff', robe: '#26144a',
        desc: 'Dream weaver! Trade 12G for a Lucid Charm (+1 Petal & +2 Hearts), or take a free Wakeful Spark.',
        optA: { label: '12G: Lucid Charm', costGold: 12, giveItem: 'dreamPetal', heal: 2, toast: 'Lucid Charm: +1 Dream Petal & +2 Hearts!' },
        optB: { label: 'Free Wakeful Spark', fullMana: true, fogImmune: true, toast: 'Wakeful Spark: Full Mana & Fog Immunity!' }
      }
    ],
    hazards: [
      { kind: 'fog', x: 1560, y: 610, w: 200 },
      { kind: 'fog', x: 2100, y: 490, w: 200 }
    ],
    bossTwist: 'nightmare_ring',
    tutorials: [
      { triggerX: 960, x: 1150, y: 385, tag: 'BUFF', color: '#b388ff', title: 'Ring Lucid Dream Bells', sub: 'Hit or tap [E] on Bells for Lucid Clarity: +28% speed & Slumber Fog immunity.' },
      { triggerX: 1420, x: 1650, y: 580, tag: 'HAZARD', color: '#b388ff', title: 'Slumber Fog Wells', sub: 'Violet mist slows your stride—ring a Bell or take the upper mirage deck!' },
      { triggerX: 1520, x: 1660, y: 305, tag: 'NPC', color: '#ffd54a', title: 'Dream-Catcher Lyris', sub: 'Tap [E] on the upper ledge for a Lucid Charm or free Wakeful Spark.' }
    ]
  });

  reg('level16', {
    extraPlatforms: [
      { x: 1190, y: 275, w: 130, h: 20, style: 'prism' },
      { x: 1810, y: 325, w: 130, h: 20, style: 'prism' }
    ],
    leyZones: [
      { kind: 'prism_turntable', x: 1090, y: 400 },
      { kind: 'prism_turntable', x: 1700, y: 580 }
    ],
    interactives: [
      {
        kind: 'choice', visual: 'npc', name: 'Glass-Maker Orin', x: 1520, y: 580,
        color: '#7cf7ff', robe: '#162845',
        desc: 'Spectrum Riddle: "Split white starlight through a crystal—which hue carries the highest energy?"',
        optA: { label: 'Violet', giveDiamonds: 2, giveGold: 30, toast: 'Spot-on! +2 Diamonds & +30G!' },
        optB: { label: 'Red', shield: true, fullMana: true, toast: 'Warm guess! Take a Frost Shield & Mana.' }
      }
    ],
    hazards: [
      { kind: 'laser_sweep', x: 890, y: 325, len: 180, offset: 0.3 },
      { kind: 'laser_sweep', x: 1930, y: 335, len: 185, offset: 1.8 }
    ],
    bossObjects: [
      { x: 2520, y: 610, color: '#7cf7ff' },
      { x: 2940, y: 610, color: '#7cf7ff' }
    ],
    bossTwist: 'prism_mirrors',
    tutorials: [
      { triggerX: 720, x: 890, y: 350, tag: 'THREAT', color: '#ff5277', title: 'Refracted Laser Sweeps', sub: 'Time your jump during the dotted yellow recharge phase.' },
      { triggerX: 940, x: 1090, y: 375, tag: 'PRISM', color: '#7cf7ff', title: 'Chromatic Prism Turntables', sub: 'Shoot rotating Prisms to swap between Gold (+2 Dmg) and Cyan (Shield + Mana)!' },
      { triggerX: 2350, x: 2520, y: 575, tag: 'BOSS TWIST', color: '#7cf7ff', title: 'Lumina Ricochet Mirrors', sub: 'Shoot the arena crystal pillars to ricochet bonus damage into Lumina!' }
    ]
  });

  reg('level17', {
    extraPlatforms: [
      { x: 1180, y: 300, w: 120, h: 20, style: 'nexus' },
      { x: 1780, y: 340, w: 130, h: 20, style: 'nexus' }
    ],
    interactives: [
      { kind: 'nexus_conduit', name: 'World-Root Conduit', x: 1015, y: 380, color: '#7dff9b', repeatable: true },
      { kind: 'nexus_conduit', name: 'World-Root Conduit', x: 1730, y: 580, color: '#7dff9b', repeatable: true },
      { kind: 'nexus_conduit', name: 'World-Root Conduit', x: 2560, y: 610, color: '#7dff9b', repeatable: true },
      {
        kind: 'trial', visual: 'npc', trialMode: 'relay', name: 'Elder Sap-Warden', x: 1480, y: 270,
        color: '#7dff9b', robe: '#143826', duration: 15, rewardGold: 45, rewardDiamonds: 3, rewardWard: 2,
        rings: [{ x: 1640, y: 245 }, { x: 1840, y: 300 }, { x: 2060, y: 415 }],
        startToast: 'Gather 3 Heart-Lights in 15s for World-Heart Ward!'
      }
    ],
    hazards: [
      { kind: 'spike', x: 1460, y: 580, offset: 0.3 },
      { kind: 'spike', x: 1640, y: 580, offset: 1.6 },
      { kind: 'spike', x: 2060, y: 460, offset: 2.2 }
    ],
    bossTwist: 'blight_spores',
    tutorials: [
      { triggerX: 820, x: 1015, y: 355, tag: 'CONDUIT', color: '#7dff9b', title: 'World-Root Heart Conduits', sub: 'Tap [E] for Nexus Bloom: Twin Spells, +1 Heart & faster Dragon Strike!' },
      { triggerX: 1300, x: 1480, y: 245, tag: 'TRIAL', color: '#ffd54a', title: 'Elder Sap-Warden Trial', sub: 'Tap [E] on the upper bough to chase 3 Heart-Lights for +3 Diamonds & 2-Hit Ward!' },
      { triggerX: 2300, x: 2700, y: 500, tag: 'BOSS TWIST', color: '#7dff9b', title: 'Pop Eternia Blight Spores', sub: 'Shoot 3 floating green Spores in the arena to unleash a World-Tree Stun!' }
    ]
  });
})();
`;

// =========================================================================
// PATCH APPLIER (Idempotent, --dry-run, automatic .bak backups)
// =========================================================================
const SCRIPT_TAGS = [
  '<script src="js/level_identity_core.js"></script>',
  '<script src="js/level_micro_tutorials.js"></script>',
  '<script src="js/levels_overhaul_ch2_5.js"></script>'
];

function backupFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const bakPath = filePath + '.bak';
  if (!fs.existsSync(bakPath)) {
    fs.copyFileSync(filePath, bakPath);
    console.log('  [backup] Created ' + path.relative(ROOT, bakPath));
  }
}

function run() {
  console.log('=== Batch 1 Patch: Level Identity Core + Micro-Tutorials + Ch. 2-5 (Levels 6-17) ===');
  console.log('Mode: ' + (DRY_RUN ? 'DRY RUN (no files modified)' : 'APPLY'));

  if (!fs.existsSync(INDEX_PATH)) {
    console.error('ERROR: index.html not found in ' + ROOT + '. Run this script from your game root directory.');
    process.exit(1);
  }
  if (!fs.existsSync(JS_DIR)) {
    console.error('ERROR: js/ directory not found in ' + ROOT);
    process.exit(1);
  }

  // 1. Write modular JS files
  for (const relPath of Object.keys(FILES)) {
    const absPath = path.join(ROOT, relPath);
    const exists = fs.existsSync(absPath);
    if (DRY_RUN) {
      console.log('  [dry-run] Would ' + (exists ? 'overwrite' : 'create') + ' ' + relPath + ' (' + FILES[relPath].length + ' bytes)');
    } else {
      if (exists) backupFile(absPath);
      fs.writeFileSync(absPath, FILES[relPath], 'utf8');
      console.log('  [write] ' + relPath + ' (' + FILES[relPath].length + ' bytes)');
    }
  }

  // 2. Wire script tags into index.html before </body>
  let html = fs.readFileSync(INDEX_PATH, 'utf8');
  const missingTags = SCRIPT_TAGS.filter(function (tag) { return !html.includes(tag); });

  if (missingTags.length === 0) {
    console.log('  [skip] index.html already has all Batch 1 <script> tags.');
  } else {
    const bodyCloseIdx = html.lastIndexOf('</body>');
    if (bodyCloseIdx === -1) {
      console.error('ERROR: Could not find </body> in index.html');
      process.exit(1);
    }
    const insertion = missingTags.join('\n') + '\n';
    const nextHtml = html.slice(0, bodyCloseIdx) + insertion + html.slice(bodyCloseIdx);

    if (DRY_RUN) {
      console.log('  [dry-run] Would insert into index.html before </body>:');
      missingTags.forEach(function (t) { console.log('    + ' + t); });
    } else {
      backupFile(INDEX_PATH);
      fs.writeFileSync(INDEX_PATH, nextHtml, 'utf8');
      console.log('  [patch] Added ' + missingTags.length + ' <script> tags to index.html');
    }
  }

  console.log('\nDone!' + (DRY_RUN ? ' Re-run without --dry-run to apply.' : ' Test Levels 6-17 and verify Pause -> Replay Level Tutorial.'));
}

run();