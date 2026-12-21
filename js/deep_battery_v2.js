'use strict';

// =========================================================================
// DEEP BATTERY OPTIMIZER V2
// 1. Stops continuous Web Audio ambient pad & auto-sleeps AudioContext after
//    4s of silence in Graphics: Low (with explicit node disconnect onended)
// 2. Eliminates 60fps tutorial DOM thrashing (querySelectorAll / innerHTML /
//    getBoundingClientRect reflows) across Ch.1-15
// 3. Syncs window._lowGfxActive flag for zero-gradient flat renders in assets.js
// 4. Disables inline backdrop-filter blur on Sage dialogue in Eco/Low mode
// =========================================================================

(function initDeepBatteryV2() {
  let liveGame = null;
  let audioIdleTimer = 0;

  function isTouchDevice() {
    return window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window);
  }

  // -----------------------------------------------------------------------
  // 1. AUDIO DEEP SLEEP & NODE CLEANUP (js/audio.js)
  // -----------------------------------------------------------------------
  if (typeof AudioEngine !== 'undefined' && AudioEngine.prototype) {
    AudioEngine.prototype.stopAmbientPad = function () {
      if (!this.padNodes || !this.padNodes.length) return;
      for (const n of this.padNodes) {
        try { n.osc.stop(); } catch (_) {}
        try { n.osc.disconnect(); } catch (_) {}
        try { n.g.disconnect(); } catch (_) {}
      }
      this.padNodes = [];
    };

    AudioEngine.prototype.setEcoAudio = function (isLow) {
      this._ecoAudio = !!isLow;
      if (isLow) {
        this.stopAmbientPad();
      } else if (this.ctx && !this.muted && !isTouchDevice() && (!this.padNodes || !this.padNodes.length)) {
        if (typeof this.startAmbientPad === 'function') this.startAmbientPad();
        if (liveGame && liveGame.level && typeof this.setZoneMood === 'function') {
          this.setZoneMood(liveGame.level.zone);
        }
      }
    };

    // Wrap playTone: wake idle AudioContext if needed & disconnect ended nodes immediately
    const origPlayTone = AudioEngine.prototype.playTone;
    if (typeof origPlayTone === 'function') {
      AudioEngine.prototype.playTone = function (freq, dur, type, vol, slideTo, delay, lowpassHz) {
        if (!this.ctx || this.muted) return;
        this._lastSfxAt = performance.now();

        if (this.ctx.state === 'suspended' && !document.hidden && (!liveGame || liveGame.mode !== 'paused')) {
          this.ctx.resume().catch(() => {});
        }
        if (this.ctx.state !== 'running') return;

        const d = typeof dur === 'number' ? dur : 0.2;
        const start = this.ctx.currentTime + Math.max(0, delay || 0);
        const safeFreq = Math.max(20, freq);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        let lp = null;

        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(safeFreq, start);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + d);

        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(typeof vol === 'number' ? vol : 0.14, start + Math.min(0.018, d * 0.25));
        g.gain.exponentialRampToValueAtTime(0.0001, start + d);

        if (lowpassHz || osc.type === 'sawtooth') {
          lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(lowpassHz || 820, start);
          lp.Q.value = 0.8;
          osc.connect(lp);
          lp.connect(g);
        } else {
          osc.connect(g);
        }

        g.connect(this.master);
        osc.onended = () => {
          try { osc.disconnect(); } catch (_) {}
          try { if (lp) lp.disconnect(); } catch (_) {}
          try { g.disconnect(); } catch (_) {}
        };
        osc.start(start);
        osc.stop(start + d + 0.02);
      };
    }

    // Skip tiny footstep clicks in Low Graphics so audio hardware stays asleep while walking
    const origPlayStep = AudioEngine.prototype.playStep;
    if (typeof origPlayStep === 'function') {
      AudioEngine.prototype.playStep = function () {
        if (this._ecoAudio) return;
        return origPlayStep.apply(this, arguments);
      };
    }
  }

  // -----------------------------------------------------------------------
  // 2. ELIMINATE 60FPS TUTORIAL DOM THRASHING & REFLOWS (Ch.1 & Ch.2-15)
  // -----------------------------------------------------------------------
  if (typeof InteractiveTutorial !== 'undefined' && InteractiveTutorial.prototype) {
    const origHideUI = InteractiveTutorial.prototype.hideUI;
    InteractiveTutorial.prototype.hideUI = function () {
      if (this._uiHidden) return;
      this._uiHidden = true;
      this._lastTutSig = '';
      return origHideUI.apply(this, arguments);
    };

    const origReset = InteractiveTutorial.prototype.reset;
    if (typeof origReset === 'function') {
      InteractiveTutorial.prototype.reset = function () {
        this._uiHidden = false;
        this._lastTutSig = '';
        return origReset.apply(this, arguments);
      };
    }

    const origTutUpdate = InteractiveTutorial.prototype.update;
    if (typeof origTutUpdate === 'function') {
      InteractiveTutorial.prototype.update = function (dt) {
        const g = this.game;
        if (this.done || g.mode === 'title' || g.mode === 'paused' || g.mode === 'gameover' || g.mode === 'victory') {
          this.hideUI();
          return;
        }
        this._uiHidden = false;

        // Run live step-completion checks every frame, but throttle heavy DOM/rect work
        const prevStep = this.step;
        const now = performance.now();
        const cfg = typeof this.getStepConfig === 'function' ? this.getStepConfig() : null;
        const sig = cfg ? (this.step + '|' + g.mode + '|' + cfg.action + '|' + cfg.selector) : '';

        if (this._lastTutSig === sig && this._lastDomAt && (now - this._lastDomAt) < 280) {
          // Still run lightweight completion checks without touching DOM
          this.ensureStepResources();
          if (this.step === 0 && Math.abs(g.player.vx) > 65) this.advance(1);
          else if (this.step === 1 && !g.player.onGround && g.player.vy < -120) this.advance(2);
          else if (this.step === 2 && g.player.castCharge > 0) this.advance(3);
          else if (this.step === 3 && g.mode === 'dialogue' && g.dialogue.npcId === 'oakhart') this.advance(4);
          else if (this.step === 4 && (g.quests.active.includes('q_trees') || g.quests.completed.includes('q_trees'))) this.advance(5);
          else if (this.step === 5 && g.livingTrees.some(t => t.stage >= 1)) this.advance(6);
          else if (this.step === 6 && g.mode === 'hatchery') this.advance(7);
          else if (this.step === 7 && g.dragons.length > 0 && !g.hatchAnim.active) this.advance(8);
          else if (this.step === 8) {
            if (g.mode === 'hatchery' && g.hatcheryTab === 'dragons') this.viewedDragonsTab = true;
            if (this.viewedDragonsTab && g.mode === 'playing') this.advance(9);
          }
          else if (this.step === 9 && g.player.climbing) this.advance(10);
          else if (this.step === 10 && g.mode === 'potion' && g.potionModalTab === 'cauldron') this.advance(11);
          else if (this.step === 11 && this.brewedOnce) this.advance(12);
          if (this.step !== prevStep) this._lastTutSig = '';
          return;
        }

        this._lastTutSig = sig;
        this._lastDomAt = now;
        return origTutUpdate.apply(this, arguments);
      };
    }
  }

  // Throttle Chapter 2-15 updateTutorial (stops per-frame querySelectorAll + getBoundingClientRect)
  const CH_INTRO_ID = {
    2: 'level6', 3: 'level9', 4: 'level12', 5: 'level15', 6: 'level18',
    7: 'level21', 8: 'level24', 9: 'level27', 10: 'level30',
    11: 'level33', 12: 'level38', 13: 'level43', 14: 'level48', 15: 'level53'
  };

  for (let ch = 2; ch <= 15; ch++) {
    const Cls = window['Chapter' + ch + 'Manager'];
    if (!Cls || !Cls.prototype || typeof Cls.prototype.updateTutorial !== 'function') continue;
    const origChTut = Cls.prototype.updateTutorial;
    Cls.prototype.updateTutorial = function () {
      const g = this.game;
      if (!g || !g.level) return;

      // Fast O(1) exit when not on this chapter's intro level or tutorial is already done
      const onIntro = g.level.id === CH_INTRO_ID[ch];
      const inactiveMode = g.mode === 'paused' || g.mode === 'title' || g.mode === 'gameover' || g.mode === 'victory';
      if (this.tutDone || !onIntro || inactiveMode) {
        if (!this._chUiCleared && g.level.chapter === ch) {
          this._chUiCleared = true;
          return origChTut.apply(this, arguments);
        }
        return;
      }

      this._chUiCleared = false;
      const now = performance.now();
      const quickSig = this.tutStep + '|' + g.mode + '|' + (g.dragons ? g.dragons.length : 0) + '|' + (g.eggs ? g.eggs.length : 0) + '|' + (g.activeDragonId || '');
      if (this._lastChSig === quickSig && this._lastChDomAt && (now - this._lastChDomAt) < 220) {
        return;
      }
      this._lastChSig = quickSig;
      this._lastChDomAt = now;
      return origChTut.apply(this, arguments);
    };
  }

  // -----------------------------------------------------------------------
  // 3. HOOK GAME FOR _lowGfxActive FLAG, IDLE AUDIO SLEEP & SAGE BLUR CLEANUP
  // -----------------------------------------------------------------------
  function syncEcoState(g) {
    if (!g) return;
    window._lowGfxActive = !!g.graphicsLow;
    if (g.audio && typeof g.audio.setEcoAudio === 'function') {
      g.audio.setEcoAudio(!!g.graphicsLow);
    }
    const sageBox = document.getElementById('sage-dialogue-box');
    if (sageBox) {
      const noBlur = !!g.graphicsLow || (window.EcoGlow && window.EcoGlow.isEco);
      sageBox.style.backdropFilter = noBlur ? 'none' : 'blur(6px)';
      sageBox.style.webkitBackdropFilter = noBlur ? 'none' : 'blur(6px)';
    }
  }

  if (typeof Game !== 'undefined' && Game.prototype) {
    const origSetLow = Game.prototype.setGraphicsLow;
    if (typeof origSetLow === 'function') {
      Game.prototype.setGraphicsLow = function () {
        liveGame = this;
        const res = origSetLow.apply(this, arguments);
        syncEcoState(this);
        return res;
      };
    }

    const origStart = Game.prototype.start;
    if (typeof origStart === 'function') {
      Game.prototype.start = function () {
        liveGame = this;
        syncEcoState(this);
        return origStart.apply(this, arguments);
      };
    }

    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function (rawDt) {
        liveGame = this;
        const res = origUpdate.apply(this, arguments);

        // Auto-sleep Web Audio hardware after 4s of silence in Graphics: Low
        if (this.graphicsLow && this.audio && this.audio.ctx && this.audio.ctx.state === 'running') {
          audioIdleTimer += Math.min(typeof rawDt === 'number' ? rawDt : 0.016, 0.05);
          if (audioIdleTimer >= 1.0) {
            audioIdleTimer = 0;
            const lastAt = this.audio._lastSfxAt || 0;
            if (performance.now() - lastAt > 4000) {
              try { this.audio.ctx.suspend().catch(() => {}); } catch (_) {}
            }
          }
        }
        return res;
      };
    }
  }

  // Also strip backdrop-filter from Recipe Sage dialogue box when created
  if (typeof RecipeSageManager !== 'undefined' && RecipeSageManager.prototype && typeof RecipeSageManager.prototype.openConversation === 'function') {
    const origSageOpen = RecipeSageManager.prototype.openConversation;
    RecipeSageManager.prototype.openConversation = function () {
      const res = origSageOpen.apply(this, arguments);
      if (liveGame) syncEcoState(liveGame);
      return res;
    };
  }
})();
