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

const NPC_TUT_MODULE = `'use strict';

// =========================================================================
// INTERACTIVE & ANIMATED NPC TUTORIAL SYSTEM (CHAPTERS 2-15)
// Guides players step-by-step on where to go, what to shoot, and how to
// rescue or interact with every Chapter NPC (Cage, Tether, Prison, Conduit,
// Campfire & Camp Talk) with off-screen arrows, world reticles & spotlights.
// =========================================================================

(function initNPCTutorials() {
  const TUT_SAVE_KEY = 'hatchery_npc_tut_done_v1';

  function loadDoneMap() {
    try {
      const raw = localStorage.getItem(TUT_SAVE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveDoneMap(map) {
    try {
      localStorage.setItem(TUT_SAVE_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function isTouch() {
    return document.body && document.body.classList.contains('is-touch');
  }

  function getActiveBoss(g) {
    const b = g.miniBoss || g.boss || null;
    if (!b || b.dead || (typeof b.hp === 'number' && b.hp <= 0)) return null;
    return b;
  }

  function isMainTutVisible() {
    const hud = document.getElementById('tut-hud');
    return !!(hud && hud.classList.contains('visible'));
  }

  function injectStyles() {
    if (document.getElementById('npc-tut-styles')) return;
    const st = document.createElement('style');
    st.id = 'npc-tut-styles';
    st.textContent = [
      '#npc-tut-card {',
      '  position: absolute;',
      '  top: calc(54px + env(safe-area-inset-top, 0px));',
      '  left: 50%;',
      '  transform: translateX(-50%) translateY(-10px);',
      '  width: min(90vw, 430px);',
      '  padding: 8px 12px;',
      '  z-index: 39;',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 10px;',
      '  background: linear-gradient(145deg, rgba(13, 10, 42, 0.92), rgba(26, 16, 58, 0.88));',
      '  backdrop-filter: blur(8px);',
      '  -webkit-backdrop-filter: blur(8px);',
      '  border: 1.5px solid rgba(124, 247, 255, 0.65);',
      '  border-radius: 13px;',
      '  box-shadow: 0 6px 20px rgba(4, 3, 16, 0.65), inset 0 0 12px rgba(124, 247, 255, 0.08);',
      '  opacity: 0;',
      '  pointer-events: none;',
      '  transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1);',
      '  overflow: hidden;',
      '  font-family: var(--font-ui, "Trebuchet MS", sans-serif);',
      '}',
      '#npc-tut-card.visible {',
      '  opacity: 1;',
      '  pointer-events: auto;',
      '  transform: translateX(-50%) translateY(0);',
      '}',
      '#npc-tut-card.step-clear::after {',
      '  content: "";',
      '  position: absolute;',
      '  inset: 0;',
      '  background: linear-gradient(105deg, transparent 20%, rgba(125, 181, 86, 0.38) 50%, transparent 80%);',
      '  transform: translateX(-100%);',
      '  animation: npcTutSweep 0.6s ease-out;',
      '  pointer-events: none;',
      '}',
      '@keyframes npcTutSweep { to { transform: translateX(120%); } }',
      '.npc-tut-orb {',
      '  width: 26px;',
      '  height: 26px;',
      '  border-radius: 50%;',
      '  flex-shrink: 0;',
      '  border: 2px solid #ffffff;',
      '  box-shadow: 0 0 12px rgba(124, 247, 255, 0.65);',
      '  animation: npcOrbPulse 1.8s ease-in-out infinite;',
      '}',
      '@keyframes npcOrbPulse {',
      '  0%, 100% { transform: scale(1); }',
      '  50% { transform: scale(1.12); }',
      '}',
      '.npc-tut-body { flex: 1; min-width: 0; text-align: left; }',
      '.npc-tut-top { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }',
      '.npc-tut-badge {',
      '  font-size: 9.5px; font-weight: 800; letter-spacing: 0.06em;',
      '  padding: 2px 6px; border-radius: 999px;',
      '  background: rgba(124, 247, 255, 0.18); color: #7cf7ff; white-space: nowrap;',
      '}',
      '.npc-tut-title { font-size: 12px; font-weight: 800; color: #f6fbff; line-height: 1.25; }',
      '.npc-tut-sub { font-size: 10.5px; color: #ffd54a; margin-top: 2px; line-height: 1.25; }',
      '.npc-tut-pips { display: flex; gap: 4px; margin-top: 5px; }',
      '.npc-tut-pip {',
      '  flex: 1; height: 4px; border-radius: 999px;',
      '  background: rgba(120, 84, 184, 0.35); transition: background 0.25s ease;',
      '}',
      '.npc-tut-pip.done { background: #7db556; }',
      '.npc-tut-pip.active { background: #ffd54a; box-shadow: 0 0 6px rgba(255, 213, 74, 0.8); }',
      '.npc-tut-skip {',
      '  padding: 5px 9px; min-height: 28px; border-radius: 8px;',
      '  border: 1px solid rgba(124, 247, 255, 0.45);',
      '  background: rgba(13, 10, 42, 0.8); color: #e6f4ff;',
      '  font-size: 10px; font-weight: 800; letter-spacing: 0.06em;',
      '  cursor: pointer; flex-shrink: 0; touch-action: manipulation;',
      '}',
      '.npc-tut-skip:active { transform: scale(0.94); }',
      'body.is-touch #npc-tut-card {',
      '  top: calc(44px + env(safe-area-inset-top, 0px));',
      '  width: min(62vw, 330px);',
      '  padding: 5px 9px;',
      '  gap: 7px;',
      '}',
      'body.is-touch .npc-tut-orb { width: 18px; height: 18px; }',
      'body.is-touch .npc-tut-title { font-size: 10.5px; }',
      'body.is-touch .npc-tut-sub { font-size: 9px; }',
      'body.is-touch .npc-tut-skip { padding: 4px 7px; font-size: 9px; min-height: 24px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureCardDOM(onSkip) {
    let card = document.getElementById('npc-tut-card');
    if (card) return card;

    injectStyles();
    const host = document.getElementById('game-container') || document.body;
    card = document.createElement('div');
    card.id = 'npc-tut-card';
    card.innerHTML = [
      '<div class="npc-tut-orb" id="npc-tut-orb"></div>',
      '<div class="npc-tut-body">',
      '  <div class="npc-tut-top">',
      '    <span class="npc-tut-badge" id="npc-tut-badge">NPC 1/3</span>',
      '    <span class="npc-tut-title" id="npc-tut-title"></span>',
      '  </div>',
      '  <div class="npc-tut-sub" id="npc-tut-sub"></div>',
      '  <div class="npc-tut-pips" id="npc-tut-pips"></div>',
      '</div>',
      '<button type="button" class="npc-tut-skip" id="npc-tut-skip">SKIP</button>'
    ].join('');
    host.appendChild(card);

    const skipBtn = card.querySelector('#npc-tut-skip');
    if (skipBtn) {
      skipBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        onSkip();
      });
    }
    return card;
  }

  function clearSpotlights() {
    ['#touch-cast', '#touch-interact', '#touch-dragon'].forEach((sel) => {
      const el = document.querySelector(sel);
      if (el && el.dataset.npcSpot) {
        el.classList.remove('tut-spotlight');
        delete el.dataset.npcSpot;
      }
    });
  }

  function setSpotlight(selector) {
    clearSpotlights();
    if (!selector || !isTouch()) return;
    const el = document.querySelector(selector);
    if (el && el.offsetParent !== null) {
      el.classList.add('tut-spotlight');
      el.dataset.npcSpot = '1';
    }
  }

  // Build dynamic step list tailored to the NPC's exact mechanic
  function buildSteps(npc) {
    const def = npc.def;
    const name = def.name;
    const fireTxt = isTouch() ? 'Tap ✦' : 'Click / Press Space';
    const talkTxt = isTouch() ? 'Tap E' : 'Press E';

    if (npc.state === 'freed') {
      return [
        {
          id: 'find_camp',
          badge: 'ALLY',
          title: 'Find ' + name + ' ahead',
          sub: 'Follow the glowing compass arrow to their camp',
          target: 'npc',
          tag: name,
          spot: null
        },
        {
          id: 'talk_camp',
          badge: 'TALK',
          title: talkTxt + ' near ' + name,
          sub: 'Get a realm survival tip + free Full Mana refill!',
          target: 'npc',
          tag: 'TALK ' + (isTouch() ? '[E]' : '[E]'),
          spot: '#touch-interact'
        }
      ];
    }

    if (def.mechanic === 'tether') {
      return [
        {
          id: 'reach_arena',
          badge: 'SOS',
          title: name + ' is being drained!',
          sub: 'Follow the SOS arrow to the Boss Arena right away',
          target: 'npc',
          tag: 'SOS: ' + name,
          spot: null
        },
        {
          id: 'shoot_pylon',
          badge: 'PYLON',
          title: fireTxt + ' to smash the Drain Pylon!',
          sub: 'Stops HP drain, stuns the Boss, and heals ' + name + ' +20%',
          target: 'pylon',
          tag: 'SHOOT PYLON',
          spot: '#touch-cast'
        },
        {
          id: 'defeat_boss',
          badge: 'SAVE',
          title: 'Defeat the Boss while ' + name + ' stays >= 50% HP',
          sub: 'Keep their HP above half for +3 Bonus Diamonds!',
          target: 'boss',
          tag: 'DEFEAT BOSS',
          spot: '#touch-cast'
        },
        {
          id: 'talk_freed',
          badge: 'BONUS',
          title: 'Rescued! ' + talkTxt + ' by ' + name,
          sub: 'Hear their realm tip + grab a free Full Mana refill',
          target: 'npc',
          tag: 'TALK [E]',
          spot: '#touch-interact'
        }
      ];
    }

    if (def.mechanic === 'shield_battery') {
      return [
        {
          id: 'reach_arena',
          badge: 'SOS',
          title: name + ' is powering the Boss shield!',
          sub: 'Head to the Boss Arena to break their energy tether',
          target: 'npc',
          tag: 'CAPTIVE',
          spot: null
        },
        {
          id: 'break_conduit',
          badge: 'CONDUIT',
          title: fireTxt + ' at ' + name + '\'s glowing Conduit!',
          sub: 'Strips the Boss\'s 45% armor & triggers a combat assist',
          target: 'npc',
          tag: 'BREAK CONDUIT',
          spot: '#touch-cast'
        },
        {
          id: 'finish_boss',
          badge: 'ATTACK',
          title: 'Boss armor stripped — unleash everything!',
          sub: 'Use your spells & Dragon Strike to finish the Boss',
          target: 'boss',
          tag: 'FINISH BOSS',
          spot: '#touch-dragon'
        }
      ];
    }

    if (def.mechanic === 'prison') {
      const assistSub = def.campfire
        ? 'Stand near Kael\'s warm Campfire to heal +1 Heart!'
        : 'The Boss is stunned — unleash spells & Dragon Strike!';
      return [
        {
          id: 'reach_arena',
          badge: 'SOS',
          title: name + ' is trapped mid-arena!',
          sub: 'Follow the arrow to locate their prison',
          target: 'npc',
          tag: 'TRAPPED',
          spot: null
        },
        {
          id: 'break_prison',
          badge: 'FREE',
          title: fireTxt + ' to shatter ' + name + '\'s prison!',
          sub: 'Free them MID-FIGHT for immediate healing & Boss assist',
          target: 'npc',
          tag: 'SHOOT TO FREE',
          spot: '#touch-cast'
        },
        {
          id: 'use_assist',
          badge: 'ASSIST',
          title: name + ' is free and helping you!',
          sub: assistSub,
          target: def.campfire ? 'campfire' : 'boss',
          tag: def.campfire ? 'HEAL HERE' : 'BOSS STUNNED',
          spot: def.campfire ? null : '#touch-cast'
        }
      ];
    }

    // Default: Boss-Locked Cage
    return [
      {
        id: 'reach_arena',
        badge: 'CAGE',
        title: name + ' is trapped in a Boss Cage!',
        sub: 'Follow the arrow to the Boss Arena ahead',
        target: 'npc',
        tag: 'CAGED ALLY',
        spot: null
      },
      {
        id: 'defeat_boss',
        badge: 'UNLOCK',
        title: 'Defeat the Boss to shatter the cage!',
        sub: name + ' will drop safely & reward Gold, Diamonds & Hearts',
        target: 'boss',
        tag: 'DEFEAT BOSS',
        spot: '#touch-cast'
      },
      {
        id: 'talk_freed',
        badge: 'TALK',
        title: 'Cage broken! ' + talkTxt + ' near ' + name,
        sub: 'Chat for a realm tip + free Full Mana refill',
        target: 'npc',
        tag: 'TALK [E]',
        spot: '#touch-interact'
      }
    ];
  }

  const NPCTutorials = {
    doneMap: loadDoneMap(),
    levelId: null,
    active: false,
    tutKey: null,
    steps: [],
    stepIdx: 0,
    assistTimer: 0,
    pylonBrokenOnce: false,
    lastRenderedKey: '',

    resetForLevel(g) {
      this.levelId = g && g.level ? g.level.id : null;
      this.active = false;
      this.steps = [];
      this.stepIdx = 0;
      this.assistTimer = 0;
      this.pylonBrokenOnce = false;
      this.lastRenderedKey = '';
      this.hideCard();

      const mgr = window.ChapterNPCs;
      if (!mgr || !mgr.npc || !g || !g.level || (g.level.chapter || 1) < 2) return;

      const npc = mgr.npc;
      const key = npc.state === 'freed' ? 'camp_npc' : ('mech_' + npc.def.mechanic);
      this.tutKey = key;

      // Run full interactive walkthrough the first time player sees each mechanic
      if (!this.doneMap[key]) {
        this.steps = buildSteps(npc);
        this.stepIdx = 0;
        this.active = true;
      }
    },

    hideCard() {
      const card = document.getElementById('npc-tut-card');
      if (card) card.classList.remove('visible');
      clearSpotlights();
    },

    skipCurrent() {
      if (this.tutKey) {
        this.doneMap[this.tutKey] = true;
        saveDoneMap(this.doneMap);
      }
      this.active = false;
      this.hideCard();
    },

    advanceStep() {
      this.stepIdx++;
      const card = document.getElementById('npc-tut-card');
      if (card) {
        card.classList.remove('step-clear');
        void card.offsetWidth;
        card.classList.add('step-clear');
      }
      if (this.stepIdx >= this.steps.length) {
        if (this.tutKey) {
          this.doneMap[this.tutKey] = true;
          saveDoneMap(this.doneMap);
        }
        this.active = false;
        setTimeout(() => this.hideCard(), 650);
      }
    },

    getTargetPos(g, npc, targetType) {
      if (!npc) return null;
      if (targetType === 'pylon' && npc.pylon && npc.pylon.downTimer <= 0) {
        return { x: npc.pylon.x, y: npc.pylon.y, r: 28, color: '#ff5277' };
      }
      if (targetType === 'boss') {
        const b = getActiveBoss(g);
        if (b) return { x: b.x, y: b.y - 10, r: 44, color: '#ffd54a' };
      }
      if (targetType === 'campfire' && window.ChapterNPCs && window.ChapterNPCs.campfire) {
        const cf = window.ChapterNPCs.campfire;
        return { x: cf.x, y: cf.y - 12, r: 30, color: '#ffab40' };
      }
      return { x: npc.x, y: npc.y - 26, r: 34, color: npc.def.accent || '#7cf7ff' };
    },

    renderCard(npc, step) {
      const card = ensureCardDOM(() => this.skipCurrent());
      const renderKey = this.levelId + ':' + this.stepIdx + ':' + (isTouch() ? '1' : '0');
      if (this.lastRenderedKey !== renderKey) {
        this.lastRenderedKey = renderKey;
        const orb = card.querySelector('#npc-tut-orb');
        const badge = card.querySelector('#npc-tut-badge');
        const title = card.querySelector('#npc-tut-title');
        const sub = card.querySelector('#npc-tut-sub');
        const pips = card.querySelector('#npc-tut-pips');

        if (orb) orb.style.background = 'radial-gradient(circle at 35% 35%, #ffffff 10%, ' + (npc.def.color || '#7cf7ff') + ' 60%, #161036 100%)';
        if (badge) badge.textContent = step.badge + ' ' + (this.stepIdx + 1) + '/' + this.steps.length;
        if (title) title.textContent = step.title;
        if (sub) sub.textContent = step.sub;
        if (pips) {
          pips.innerHTML = this.steps.map((_, i) => {
            const cls = i < this.stepIdx ? 'done' : (i === this.stepIdx ? 'active' : '');
            return '<div class="npc-tut-pip ' + cls + '"></div>';
          }).join('');
        }
        setSpotlight(step.spot);
      }
      card.classList.add('visible');
    },

    update(g, dt) {
      if (!g || !g.level) return;
      const mgr = window.ChapterNPCs;
      if (!mgr) return;

      if (this.levelId !== g.level.id) {
        this.resetForLevel(g);
      }

      const npc = mgr.npc;
      if (!npc || g.mode !== 'playing' || isMainTutVisible()) {
        this.hideCard();
        return;
      }

      if (!this.active || !this.steps.length) return;

      const step = this.steps[this.stepIdx];
      if (!step) {
        this.active = false;
        this.hideCard();
        return;
      }

      const p = g.player;
      const boss = getActiveBoss(g);
      this.renderCard(npc, step);

      // Step completion checks
      if (step.id === 'find_camp') {
        if (p && Math.hypot(p.x - npc.x, p.y - npc.y) < 165) this.advanceStep();
      } else if (step.id === 'talk_camp' || step.id === 'talk_freed') {
        if (npc.talked) this.advanceStep();
      } else if (step.id === 'reach_arena') {
        if (p && Math.abs(p.x - npc.x) < 620) this.advanceStep();
      } else if (step.id === 'shoot_pylon') {
        if (!boss || npc.state === 'freed') {
          this.advanceStep();
        } else if (npc.pylon && npc.pylon.downTimer > 0) {
          this.pylonBrokenOnce = true;
          this.advanceStep();
        }
      } else if (step.id === 'break_conduit' || step.id === 'break_prison') {
        if (npc.state !== 'trapped' || !boss) {
          this.assistTimer = 0;
          this.advanceStep();
        }
      } else if (step.id === 'use_assist') {
        this.assistTimer += dt;
        const stoodByFire = mgr.campfire && p && Math.hypot(p.x - mgr.campfire.x, p.y - mgr.campfire.y) < 75;
        if (!boss || stoodByFire || this.assistTimer > 4.5) this.advanceStep();
      } else if (step.id === 'defeat_boss' || step.id === 'finish_boss') {
        if (!boss) this.advanceStep();
      }
    },

    drawWorld(g, ctx, camX, camY, w, h, t) {
      if (!g || g.mode !== 'playing' || isMainTutVisible()) return;
      const mgr = window.ChapterNPCs;
      if (!mgr || !mgr.npc) return;

      const npc = mgr.npc;
      const p = g.player;

      // Determine active target (works for full tutorial AND subtle compass on repeat encounters)
      let target = null;
      let label = '';
      if (this.active && this.steps[this.stepIdx]) {
        const st = this.steps[this.stepIdx];
        target = this.getTargetPos(g, npc, st.target);
        label = st.tag;
      } else if (npc.state === 'trapped' && getActiveBoss(g)) {
        // Always show a helpful non-intrusive compass/beacon for trapped NPCs even after first tutorial
        const tType = npc.def.mechanic === 'tether' ? 'pylon' : 'npc';
        target = this.getTargetPos(g, npc, tType);
        label = npc.def.mechanic === 'tether' ? 'PYLON' :
                npc.def.mechanic === 'shield_battery' ? 'CONDUIT' :
                npc.def.mechanic === 'prison' ? 'FREE ALLY' : 'CAGED ALLY';
      } else if (npc.state === 'freed' && !npc.talked && p && Math.abs(p.x - npc.x) > 120 && Math.abs(p.x - npc.x) < 1200) {
        target = this.getTargetPos(g, npc, 'npc');
        label = npc.def.name;
      }

      if (!target) return;

      const sx = target.x - camX;
      const sy = target.y - camY;
      const onScreen = sx > 28 && sx < w - 28 && sy > 28 && sy < h - 28;

      ctx.save();
      if (onScreen) {
        // 1. Expanding sonar ripple
        const wave = (t * 1.4) % 1;
        ctx.strokeStyle = target.color;
        ctx.globalAlpha = (1 - wave) * 0.65;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, target.r + wave * 28, 0, Math.PI * 2);
        ctx.stroke();

        // 2. Rotating dashed lock-on reticle
        ctx.globalAlpha = 0.92;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(t * 1.6);
        ctx.strokeStyle = '#ffd54a';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, target.r + Math.sin(t * 5) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 3. Bouncing pointer chevron + crisp uppercase tag
        const bob = Math.sin(t * 6.5) * 4.5;
        const topY = sy - target.r - 12 + bob;
        ctx.fillStyle = '#ffd54a';
        ctx.beginPath();
        ctx.moveTo(sx, topY);
        ctx.lineTo(sx - 7, topY - 11);
        ctx.lineTo(sx + 7, topY - 11);
        ctx.closePath();
        ctx.fill();

        if (label) {
          ctx.font = '800 10px "Trebuchet MS", sans-serif';
          const tw = ctx.measureText(label).width + 14;
          ctx.fillStyle = 'rgba(10, 8, 28, 0.85)';
          ctx.strokeStyle = target.color;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(sx - tw / 2, topY - 30, tw, 16, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fff6cc';
          ctx.textAlign = 'center';
          ctx.fillText(label, sx, topY - 18.5);
        }

        // 4. Dotted guide-arc from player to target during active tutorial
        if (this.active && p) {
          const px = p.x - camX;
          const py = (p.y - 26) - camY;
          const dist = Math.hypot(sx - px, sy - py);
          if (dist > 95 && dist < 560) {
            ctx.strokeStyle = target.color;
            ctx.globalAlpha = 0.45;
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 7]);
            ctx.lineDashOffset = -t * 40;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.quadraticCurveTo((px + sx) * 0.5, Math.min(py, sy) - 38, sx, sy);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      } else {
        // Off-screen directional edge compass pill with live meter distance
        const goRight = sx >= w - 28;
        const ex = goRight ? w - 72 : 72;
        const ey = Math.max(106, Math.min(h - 116, sy));
        const distM = Math.max(1, Math.round(Math.abs(sx - w * 0.5) / 10));
        const bob = Math.sin(t * 6) * 3.5;

        ctx.fillStyle = 'rgba(10, 8, 30, 0.88)';
        ctx.strokeStyle = target.color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(ex - 62, ey - 17, 124, 34, 17);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fff6cc';
        ctx.font = '800 10px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        const txt = goRight ? (label + ' →') : ('← ' + label);
        ctx.fillText(txt, ex + (goRight ? bob * 0.4 : -bob * 0.4), ey - 2);

        ctx.fillStyle = target.color;
        ctx.font = '700 9.5px "Trebuchet MS", sans-serif';
        ctx.fillText(distM + 'm', ex, ey + 11);
      }
      ctx.restore();
    }
  };

  window.NPCTutorials = NPCTutorials;

  // Hook Game.prototype.update safely
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.update === 'function') {
    const origUpdate = Game.prototype.update;
    Game.prototype.update = function (dt) {
      const res = origUpdate.apply(this, arguments);
      NPCTutorials.update(this, typeof dt === 'number' ? Math.min(dt, 0.05) : 0.016);
      return res;
    };
  }
})();
`;

// 1. Write js/npc_tutorials.js
writeOrPatch('js/npc_tutorials.js', NPC_TUT_MODULE, true);

// 2. Wire script tag into index.html (right after js/chapter_npcs.js or before </body>)
const indexPath = path.join(process.cwd(), 'index.html');
if (fs.existsSync(indexPath)) {
  const before = fs.readFileSync(indexPath, 'utf8');
  if (!before.includes('js/npc_tutorials.js')) {
    let after = before;
    if (before.includes('<script src="js/chapter_npcs.js"></script>')) {
      after = before.replace(
        '<script src="js/chapter_npcs.js"></script>',
        '<script src="js/chapter_npcs.js"></script>\n<script src="js/npc_tutorials.js"></script>'
      );
    } else if (before.includes('</body>')) {
      after = before.replace('</body>', '<script src="js/npc_tutorials.js"></script>\n</body>');
    } else {
      after = before + '\n<script src="js/npc_tutorials.js"></script>\n';
    }
    writeOrPatch('index.html', after, false);
  } else {
    console.log('[NOOP] index.html already loads js/npc_tutorials.js');
  }
}

// 3. Wire NPCTutorials.drawWorld into js/game.js (screen-space overlay layer)
const gamePath = path.join(process.cwd(), 'js/game.js');
if (fs.existsSync(gamePath)) {
  let src = fs.readFileSync(gamePath, 'utf8');
  const before = src;

  if (!src.includes('NPCTutorials.drawWorld')) {
    const callLine = 'if (window.NPCTutorials) window.NPCTutorials.drawWorld(this, ctx, camX, camY, w, h, t);';
    if (src.includes('ChapterNPCs.drawOverlay')) {
      src = src.replace(
        'if (window.ChapterNPCs) window.ChapterNPCs.drawOverlay(this, ctx, w, h);',
        `if (window.ChapterNPCs) window.ChapterNPCs.drawOverlay(this, ctx, w, h);\n    ${callLine}`
      );
    } else if (src.includes('BiomeVariety.drawOverlay')) {
      src = src.replace(
        'if (window.BiomeVariety) window.BiomeVariety.drawOverlay(this, ctx, w, h, t);',
        `if (window.BiomeVariety) window.BiomeVariety.drawOverlay(this, ctx, w, h, t);\n    ${callLine}`
      );
    } else {
      const matches = [...src.matchAll(/if \(this\.ch\d+\) this\.ch\d+\.drawTutorialWorld\(ctx, camX, camY, w, h, t\);/g)];
      if (matches.length) {
        const last = matches[matches.length - 1][0];
        src = src.replace(last, `${last}\n    ${callLine}`);
      }
    }
  }

  if (src !== before) {
    writeOrPatch('js/game.js', src, false);
  } else {
    console.log('[NOOP] js/game.js already patched (or anchor not found)');
  }
}

console.log('Interactive & Animated NPC Tutorials installed!');