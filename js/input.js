'use strict';

// =========================================================================
// 4. INPUT MANAGER (KEYBOARD + MULTI-TOUCH POINTER TRACKING)
// =========================================================================
class InputManager {
  constructor() {
    this.keys = {};
    this.touch = { left: false, right: false, jump: false };
    this.activePointers = { left: new Set(), right: new Set(), jump: new Set() };
  }

  bind(callbacks) {
    const unlockAudio = () => {
      if (callbacks.onFirstGesture) callbacks.onFirstGesture();
    };

    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', (e) => {
      unlockAudio();
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;
      if (!this.keys[e.code]) {
        if (e.code === 'Escape' && callbacks.onPause) callbacks.onPause();
        if (e.code === 'KeyE' && callbacks.onInteract) callbacks.onInteract();
        if (e.code === 'KeyM' && callbacks.onMap) callbacks.onMap();
        if (e.code === 'KeyJ' && callbacks.onQuests) callbacks.onQuests();
        if (e.code === 'KeyQ' && callbacks.onPotions) callbacks.onPotions();
        if (e.code === 'KeyH' && callbacks.onHatchery) callbacks.onHatchery();
        if (e.code === 'KeyF' && callbacks.onCast) callbacks.onCast();
        if (e.code === 'KeyX' && callbacks.onDragonStrike) callbacks.onDragonStrike();
        if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && callbacks.onJumpPress) callbacks.onJumpPress();
        if (e.code === 'Space' && callbacks.onSpaceTap) callbacks.onSpaceTap();
        if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code) && callbacks.onSelectSpell) {
          callbacks.onSelectSpell(parseInt(e.code.replace('Digit', ''), 10) - 1);
        }
      }
      this.keys[e.code] = true;
      this.syncKeyVisuals();
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      this.syncKeyVisuals();
    });

    const bindHold = (id, field) => {
      const el = document.getElementById(id);
      if (!el) return;
      const setSet = this.activePointers[field];
      const updateField = () => {
        this.touch[field] = setSet.size > 0;
        el.classList.toggle('pressed', this.touch[field]);
      };
      const down = (e) => {
        e.preventDefault();
        unlockAudio();
        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        }
        setSet.add(e.pointerId);
        updateField();
      };
      const up = (e) => {
        e.preventDefault();
        setSet.delete(e.pointerId);
        updateField();
      };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('lostpointercapture', up);
    };

    bindHold('touch-left', 'left');
    bindHold('touch-right', 'right');
    const tjEl = document.getElementById('touch-jump');
    if (tjEl) {
      const jumpSet = this.activePointers.jump;
      const syncJump = () => {
        this.touch.jump = jumpSet.size > 0;
        tjEl.classList.toggle('pressed', this.touch.jump);
      };
      tjEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        unlockAudio();
        if (tjEl.setPointerCapture) {
          try { tjEl.setPointerCapture(e.pointerId); } catch (_) {}
        }
        const wasHeld = jumpSet.size > 0;
        jumpSet.add(e.pointerId);
        syncJump();
        if (!wasHeld && callbacks.onJumpPress) callbacks.onJumpPress();
      });
      const releaseJump = (e) => {
        e.preventDefault();
        jumpSet.delete(e.pointerId);
        syncJump();
      };
      tjEl.addEventListener('pointerup', releaseJump);
      tjEl.addEventListener('pointercancel', releaseJump);
      tjEl.addEventListener('lostpointercapture', releaseJump);
    }

    const bindTap = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        unlockAudio();
        el.classList.add('pressed');
        if (fn) fn();
      });
      const release = () => el.classList.remove('pressed');
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('pointerleave', release);
    };
    bindTap('touch-interact', callbacks.onInteract);
    bindTap('touch-cast', callbacks.onCast);
    bindTap('touch-dragon', callbacks.onDragonStrike);
  }

  syncKeyVisuals() {
    if (!this._keyEls) {
      this._keyEls = {
        left: document.getElementById('touch-left'),
        right: document.getElementById('touch-right'),
        jump: document.getElementById('touch-jump'),
        interact: document.getElementById('touch-interact'),
        cast: document.getElementById('touch-cast'),
        dragon: document.getElementById('touch-dragon')
      };
    }
    const els = this._keyEls;
    if (els.left) els.left.classList.toggle('pressed', this.isLeft());
    if (els.right) els.right.classList.toggle('pressed', this.isRight());
    if (els.jump) els.jump.classList.toggle('pressed', this.isJump());
    if (els.interact) els.interact.classList.toggle('pressed', !!this.keys.KeyE);
    if (els.cast) els.cast.classList.toggle('pressed', !!this.keys.KeyF);
    if (els.dragon) els.dragon.classList.toggle('pressed', !!this.keys.KeyX);
  }

  isLeft() { return !!(this.keys.ArrowLeft || this.keys.KeyA || this.touch.left); }
  isRight() { return !!(this.keys.ArrowRight || this.keys.KeyD || this.touch.right); }
  isUp() { return !!(this.keys.ArrowUp || this.keys.KeyW || this.touch.jump); }
  isDown() { return !!(this.keys.ArrowDown || this.keys.KeyS); }
  isJump() { return !!(this.keys.Space || this.keys.ArrowUp || this.keys.KeyW || this.touch.jump); }
}
