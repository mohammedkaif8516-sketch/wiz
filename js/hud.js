'use strict';

// =========================================================================
// 8. HUD & UI MANAGER
// =========================================================================
class UIManager {
  constructor() {
    this.heartsEl = document.getElementById('hud-hearts');
    this.manaFillEl = document.getElementById('hud-mana-fill');
    this.goldEl = document.getElementById('hud-gold');
    this.diamondsEl = document.getElementById('hud-diamonds');
    this.levelEl = document.getElementById('hud-level');
    this.spellBarEl = document.getElementById('spell-bar');
    this.buffsEl = document.getElementById('buffs-bar');
    this.toastEl = document.getElementById('lumi-toast');
    this.toastTimer = 0;

    this.toastEl.addEventListener('click', () => {
      this.toastTimer = 0;
      this.toastEl.classList.remove('visible');
    });
  }

  syncHUD(player, gold, diamonds, levelName, activeDragon = null) {
    this.heartsEl.innerHTML = '';
    for (let i = 0; i < player.maxHp; i++) {
      const full = i < player.hp;
      this.heartsEl.innerHTML += `<svg class="heart-icon ${full ? '' : 'empty'}" viewBox="0 0 24 24">
        <path fill="${full ? '#c45ca8' : '#4f4273'}" stroke="${full ? '#e8bede' : '#6c5d91'}" stroke-width="1.3"
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
      </svg>`;
    }
    this.updateManaOnly(player);
    this.updateBuffs(player.buffs, activeDragon);
    this.goldEl.textContent = gold;
    this.diamondsEl.textContent = diamonds;
    this.levelEl.textContent = levelName;
  }

  updateManaOnly(player) {
    this.manaFillEl.style.width = `${EASING.clamp((player.mana / player.maxMana) * 100, 0, 100)}%`;
    if (this.spellBarEl) {
      const slots = this.spellBarEl.querySelectorAll('.spell-slot');
      slots.forEach((btn, i) => {
        const sp = SPELLS[i];
        if (sp) btn.classList.toggle('low-mana', player.mana < sp.mana);
      });
    }
  }

  updateActionBadges({ questReady = false, hatcheryReady = false, potionReady = false } = {}) {
    const qBtn = document.getElementById('btn-quests');
    const hBtn = document.getElementById('btn-hatchery');
    const pBtn = document.getElementById('btn-potions');
    if (qBtn) qBtn.classList.toggle('has-badge', questReady);
    if (hBtn) hBtn.classList.toggle('has-badge', hatcheryReady);
    if (pBtn) pBtn.classList.toggle('has-badge', potionReady);
  }

  updateBuffs(buffs, activeDragon = null) {
    let html = '';
    if (activeDragon) {
      const dt = DRAGON_TYPES[activeDragon.type];
      const st = LIFE_STAGES[activeDragon.stage];
      html += `<div class="buff-pill" style="border-color:${hexToRgba(dt.color, 0.55)};color:${dt.color};">${dt.name} (${st.name}): ${dt.abilityName}</div>`;
    }
    const labels = [
      ['speed', 'Speed', PALETTE.cyan],
      ['featherfall', 'Featherfall', '#9ed4e0'],
      ['shrink', 'Shrink', PALETTE.purple],
      ['glow', 'Glow Aura', PALETTE.lime],
      ['firePower', 'Fire +1 Dmg', PALETTE.fire],
      ['stormJump', 'Storm Jump', PALETTE.storm]
    ];
    for (const [k, label, col] of labels) {
      if (buffs[k] > 0) {
        html += `<div class="buff-pill" style="border-color:${hexToRgba(col, 0.55)};color:${col};">${label} ${Math.ceil(buffs[k])}s</div>`;
      }
    }
    this.buffsEl.innerHTML = html;
  }

  renderSpellBar(selectedIdx, onSelect) {
    const meta = {
      lightBolt:   { icon: '✦', short: 'Bolt' },
      vineGrab:    { icon: '🌿', short: 'Vine' },
      frostShield: { icon: '❄', short: 'Shield' },
      fireBurst:   { icon: '🔥', short: 'Burst' }
    };
    this.spellBarEl.innerHTML = '';
    SPELLS.forEach((sp, i) => {
      const m = meta[sp.id] || { icon: '✦', short: sp.name };
      const btn = document.createElement('button');
      btn.className = 'spell-slot' + (i === selectedIdx ? ' selected' : '');
      btn.innerHTML = `<span class="spell-key" style="color:${sp.color}">[${sp.key}]</span> <span class="spell-ico" style="color:${sp.color}">${m.icon}</span> ${m.short} <span class="spell-cost">${sp.mana}</span>`;
      btn.title = `${sp.name} (${sp.mana} Mana): ${sp.desc}`;
      btn.addEventListener('click', () => onSelect(i));
      this.spellBarEl.appendChild(btn);
    });
  }

  showHint(msg) {
    this.toastEl.textContent = 'Lumi: ' + msg;
    this.toastEl.classList.add('visible');
    this.toastTimer = 4.6;
  }

  update(dt) {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastEl.classList.remove('visible');
    }
  }
}
