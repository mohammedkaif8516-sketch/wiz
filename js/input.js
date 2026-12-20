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
      if (!this.keys[e.code]) {
        if (e.code === 'Escape' && callbacks.onPause) callbacks.onPause();
        if (e.code === 'KeyE' && callbacks.onInteract) callbacks.onInteract();
        if (e.code === 'KeyM' && callbacks.onMap) callbacks.onMap();
        if (e.code === 'KeyJ' && callbacks.onQuests) callbacks.onQuests();
        if (e.code === 'KeyQ' && callbacks.onPotions) callbacks.onPotions();
        if (e.code === 'KeyH' && callbacks.onHatchery) callbacks.onHatchery();
        if (e.code === 'KeyF' && callbacks.onCast) callbacks.onCast();
        if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && callbacks.onJumpPress) callbacks.onJumpPress();
        if (e.code === 'Space' && callbacks.onSpaceTap) callbacks.onSpaceTap();
        if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code) && callbacks.onSelectSpell) {
          callbacks.onSelectSpell(parseInt(e.code.replace('Digit', ''), 10) - 1);
        }
      }
      this.keys[e.code] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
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
    bindHold('touch-jump', 'jump');
    const tjEl = document.getElementById('touch-jump');
    if (tjEl) tjEl.addEventListener('pointerdown', () => { if (callbacks.onJumpPress) callbacks.onJumpPress(); });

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
  }

  isLeft() { return !!(this.keys.ArrowLeft || this.keys.KeyA || this.touch.left); }
  isRight() { return !!(this.keys.ArrowRight || this.keys.KeyD || this.touch.right); }
  isUp() { return !!(this.keys.ArrowUp || this.keys.KeyW || this.touch.jump); }
  isDown() { return !!(this.keys.ArrowDown || this.keys.KeyS); }
  isJump() { return !!(this.keys.Space || this.keys.ArrowUp || this.keys.KeyW || this.touch.jump); }
}
