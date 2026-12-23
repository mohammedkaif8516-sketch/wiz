'use strict';

// =========================================================================
// GLOBAL ANTI-FREEZE & RUNAWAY-ARRAY GUARD
// Caps volatile gameplay arrays so no mirror refraction, boss nova,
// spell split, or particle burst can ever hang the main thread.
// =========================================================================

(function initGlobalFreezeGuard() {
  const CAPS = {
    spells: 40,
    dragonProjectiles: 56,
    enemyProjectiles: 64,
    particles: 140,
    floatingTexts: 32
  };

  function guardArray(arr, maxLen) {
    if (!Array.isArray(arr) || arr._mlgGuarded) return;
    const origPush = arr.push;
    Object.defineProperty(arr, '_mlgGuarded', { value: true, enumerable: false });
    Object.defineProperty(arr, 'push', {
      configurable: true,
      writable: true,
      enumerable: false,
      value: function () {
        if (this.length >= maxLen) return this.length;
        const room = maxLen - this.length;
        if (arguments.length <= room) return origPush.apply(this, arguments);
        for (let i = 0; i < room; i++) origPush.call(this, arguments[i]);
        return this.length;
      }
    });
  }

  function applyGuards(g) {
    if (!g) return;
    if (g.spells) guardArray(g.spells, CAPS.spells);
    if (g.particles) guardArray(g.particles, CAPS.particles);
    if (g.floatingTexts) guardArray(g.floatingTexts, CAPS.floatingTexts);
    if (g.enemyProjectiles) guardArray(g.enemyProjectiles, CAPS.enemyProjectiles);
    if (g.ch2) {
      if (g.ch2.dragonProjectiles) guardArray(g.ch2.dragonProjectiles, CAPS.dragonProjectiles);
      if (g.ch2.enemyProjectiles) guardArray(g.ch2.enemyProjectiles, CAPS.enemyProjectiles);
    }
  }

  if (typeof Game !== 'undefined' && Game.prototype) {
    const origUpdate = Game.prototype.update;
    if (typeof origUpdate === 'function') {
      Game.prototype.update = function () {
        applyGuards(this);
        return origUpdate.apply(this, arguments);
      };
    }

    const origCast = Game.prototype.castActiveSpell;
    if (typeof origCast === 'function') {
      Game.prototype.castActiveSpell = function () {
        applyGuards(this);
        return origCast.apply(this, arguments);
      };
    }

    const origLoad = Game.prototype.loadLevel;
    if (typeof origLoad === 'function') {
      Game.prototype.loadLevel = function () {
        const res = origLoad.apply(this, arguments);
        applyGuards(this);
        return res;
      };
    }
  }
})();
