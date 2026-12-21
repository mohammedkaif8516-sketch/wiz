'use strict';

// =========================================================================
// CHAPTER 2-15 UNIQUE THEMED NPCS & BOSS-PERIL RESCUE SYSTEM
// Mechanics: Boss-Locked Cage, Life-Drain Tether, Breakable Mid-Fight Prison,
//            Shield-Battery Captive, Reactive Dialogue & Persistent Rescue Log
// =========================================================================

(function initChapterNPCs() {
  const SAVE_KEY = 'hatchery_rescued_npcs_v1';

  const NPC_DEFS = {
    2: {
      id: 'brim', name: 'Forgemaster Brim', role: 'Ember Smith',
      mechanic: 'cage', color: '#ff8a3d', robe: '#3d1c14', accent: '#ffd54a',
      gold: 45, diamonds: 2, heal: 1,
      cry: ['Break this magma cage!', 'Watch the heat, wizard!'],
      freedLine: 'Ha! Solid swings! Take this gold and let me patch up your shield.',
      talkLine: 'The magma ledges crack fast—keep moving and let your dragon do the heavy lifting!'
    },
    3: {
      id: 'nera', name: 'Coral Diver Nera', role: 'Abyssal Diver',
      mechanic: 'tether', color: '#5ce1e6', robe: '#14384a', accent: '#7cf7ff',
      gold: 50, diamonds: 2, heal: 2,
      cry: ['My oxygen is draining! Hit the Pylon!', 'Sever that tether!'],
      freedLine: 'Phew! Thought I was done for. Here—fresh hearts and full mana!',
      talkLine: 'When the deep current pushes, jump with it to clear the wide trenches.'
    },
    4: {
      id: 'unit7', name: 'Automaton Unit-7', role: 'Starforge Golem',
      mechanic: 'shield_battery', color: '#f5b041', robe: '#473620', accent: '#7cf7ff',
      gold: 55, diamonds: 2, heal: 0, resetDragonCd: true,
      cry: ['BZZT—SHIELD SIPHON DETECTED!', 'SHATTER CONDUIT TO REMOVE BOSS ARMOR!'],
      freedLine: 'SYSTEMS RESTORED. Boss armor offline. Dragon Strike recharged!',
      talkLine: 'BEEP: Moving platforms carry momentum. Timing beats haste in the Starforge.'
    },
    5: {
      id: 'sleepwalker', name: 'The Sleepwalker', role: 'Dream Weaver',
      mechanic: 'prison', prisonKind: 'orb', color: '#c77dff', robe: '#26174d', accent: '#ffe082',
      gold: 50, diamonds: 2, heal: 1, bossStun: 5.0,
      cry: ['Mmm... pop this nightmare bubble...', 'Five more minutes... or shatter it!'],
      freedLine: 'Ooh, much better! I slowed the boss with a lullaby—finish them!',
      talkLine: 'Check the upper sky warps... dreams always hide diamonds near the ceiling.'
    },
    6: {
      id: 'cartographer', name: 'Void Cartographer', role: 'Star Mapper',
      mechanic: 'cage', color: '#b388ff', robe: '#1a1238', accent: '#ff80ab',
      gold: 60, diamonds: 3, heal: 1,
      cry: ['Trapped in a gravity snare!', 'Defeat the warden to break the pull!'],
      freedLine: 'Remarkable! My charts are intact—take these Void Diamonds.',
      talkLine: 'The black hole bends trajectories. Watch for twin phantoms in the rift.'
    },
    7: {
      id: 'kael', name: 'Frost-Trapper Kael', role: 'Boreal Hunter',
      mechanic: 'prison', prisonKind: 'ice', color: '#80deea', robe: '#1b3b4b', accent: '#ffab40',
      gold: 55, diamonds: 2, heal: 1, campfire: true,
      cry: ['Frozen solid! Melt this ice block!', 'Blast the frost prison!'],
      freedLine: 'Brrr! Thanks, friend—stand by my campfire whenever you need warmth!',
      talkLine: 'Ice ledges build speed fast. Tap jump early before you slide off the edge.'
    },
    8: {
      id: 'mirage', name: 'Mirage Merchant', role: 'Dune Trader',
      mechanic: 'tether', color: '#ffca28', robe: '#5c2c16', accent: '#ff7043',
      gold: 70, diamonds: 2, heal: 1,
      cry: ['My wares—and my life—are being siphoned!', 'Smash the Drain Pylon!'],
      freedLine: 'You saved my carpet and my skin! Take this desert gold and full mana!',
      talkLine: 'Sandstone platforms crumble in under a second—never linger on cracked stone.'
    },
    9: {
      id: 'rodder', name: 'Lightning Rodder', role: 'Storm Mage',
      mechanic: 'shield_battery', color: '#fff176', robe: '#1d2747', accent: '#4fc3f7',
      gold: 65, diamonds: 2, heal: 0, lightningBlast: true,
      cry: ['Chained to the storm spire!', 'Break the conduit to fry the boss!'],
      freedLine: 'ZAP! Redirected the bolt straight into the boss—and your mana is topped off!',
      talkLine: 'Watch the gale indicator in the top-right. Fighting against wind drains momentum.'
    },
    10: {
      id: 'herald', name: 'Dawn Herald', role: 'Prism Guardian',
      mechanic: 'prison', prisonKind: 'prism', color: '#ffd54f', robe: '#4a3219', accent: '#ffffff',
      gold: 75, diamonds: 3, heal: 2, bossStun: 3.5,
      cry: ['Shatter this light prism!', 'Free the dawnlight!'],
      freedLine: 'The dawn breaks! My light staggers the boss and restores your hearts!',
      talkLine: 'Collect all 3 Seal Runes in mid-chapter realms to weaken bosses before the fight.'
    },
    11: {
      id: 'druid', name: 'Verdant Druid', role: 'Root Keeper',
      mechanic: 'tether', color: '#81c784', robe: '#163826', accent: '#dcedc8',
      gold: 75, diamonds: 3, heal: 2,
      cry: ['Corrupted vines are draining my life!', 'Sever the Drain Pylon!'],
      freedLine: 'The canopy breathes again! Accept the forest healing and diamonds.',
      talkLine: 'Awakened dragons slash cooldowns—feed your favorite companion with spare gold.'
    },
    12: {
      id: 'archivist', name: 'Astral Archivist', role: 'Lore Keeper',
      mechanic: 'shield_battery', color: '#90caf9', robe: '#1b1d4a', accent: '#ffd54a',
      gold: 80, diamonds: 3, heal: 1, resetDragonCd: true,
      cry: ['The boss is siphoning my astral wards!', 'Destroy the conduit!'],
      freedLine: 'Armor stripped and Dragon Strike reset! Show them what you learned.',
      talkLine: 'Every rescued ally strengthens your legend across all 15 realms.'
    },
    13: {
      id: 'apprentice', name: 'Clockwork Apprentice', role: 'Time Tinkerer',
      mechanic: 'prison', prisonKind: 'gear', color: '#ffb74d', robe: '#3b281c', accent: '#80deea',
      gold: 85, diamonds: 3, heal: 1, bossStun: 4.0,
      cry: ['Stuck in a gear-lock!', 'Shoot the golden cogs!'],
      freedLine: 'Time-lock reversed! I froze the boss in place—unleash everything!',
      talkLine: 'Clockwork lifts move on strict sine cycles—step on right as they peak.'
    },
    14: {
      id: 'caldera', name: 'Caldera Smith', role: 'Plasma Forger',
      mechanic: 'cage', color: '#ff5252', robe: '#331116', accent: '#ffab40',
      gold: 95, diamonds: 4, heal: 2,
      cry: ['Caged over the plasma vents!', 'Take down the boss to drop the lock!'],
      freedLine: 'Now THAT is forge-worthy combat! Take these gems and fresh hearts.',
      talkLine: 'Only one realm left after the Caldera—bring your strongest Awakened dragon!'
    },
    15: {
      id: 'seraph', name: 'Zenith Seraph', role: 'Celestial Warden',
      mechanic: 'shield_battery', color: '#fff59d', robe: '#2b2452', accent: '#7cf7ff',
      gold: 120, diamonds: 5, heal: 5, resetDragonCd: true, bossStun: 3.5,
      cry: ['Break the Zenith Seal to unleash Overdrive!', 'Shatter the conduit!'],
      freedLine: 'ZENITH OVERDRIVE! Full hearts, full mana, and Dragon Strike ready!',
      talkLine: 'You have carried light across fifteen worlds. The Hatchery will never fade.'
    }
  };

  function loadSavedRescues() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveRescues(map) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function getActiveBoss(g) {
    const b = g.miniBoss || g.boss || null;
    if (!b || b.dead || (typeof b.hp === 'number' && b.hp <= 0)) return null;
    return b;
  }

  function getAllPlayerProjectiles(g) {
    const out = [];
    const pools = [g.projectiles, g.spells, g.playerProjectiles];
    for (let c = 2; c <= 15; c++) {
      const mgr = g['ch' + c];
      if (mgr && Array.isArray(mgr.dragonProjectiles)) pools.push(mgr.dragonProjectiles);
    }
    for (const pool of pools) {
      if (!Array.isArray(pool)) continue;
      for (const proj of pool) {
        if (proj && (proj.life === undefined || proj.life > 0)) out.push(proj);
      }
    }
    return out;
  }

  function findGroundY(level, x, fallbackY) {
    let bestY = fallbackY;
    for (const p of (level.platforms || [])) {
      if (p.y > 2000) continue;
      if (x >= p.x + 12 && x <= p.x + p.w - 12 && p.y >= 180) {
        if (Math.abs(p.y - fallbackY) < Math.abs(bestY - fallbackY) || bestY === fallbackY) {
          bestY = p.y;
        }
      }
    }
    return bestY;
  }

  const ChapterNPCs = {
    levelId: null,
    npc: null,
    rescuedMap: loadSavedRescues(),
    dialogue: null,
    dialogueTimer: 0,
    bannerText: '',
    bannerTimer: 0,
    campfire: null,
    campfireHealCd: 0,

    onLevelLoaded(g) {
      this.levelId = g.level ? g.level.id : null;
      this.npc = null;
      this.dialogue = null;
      this.dialogueTimer = 0;
      this.campfire = null;
      this.campfireHealCd = 0;

      if (!g.level || (g.level.chapter || 1) < 2) return;
      const ch = g.level.chapter;
      const def = NPC_DEFS[ch];
      if (!def) return;

      const boss = getActiveBoss(g);
      const w = g.level.width || 3600;
      const alreadySaved = !!this.rescuedMap[g.level.id];

      if (boss && !alreadySaved) {
        const arenaMid = ((boss.minX || boss.x - 180) + (boss.maxX || boss.x + 180)) * 0.5;
        const groundY = findGroundY(g.level, arenaMid, (boss.y || 560) + 28);
        const npcX = Math.min(w - 180, Math.max(boss.x + 115, arenaMid + 110));
        const npcGroundY = findGroundY(g.level, npcX, groundY);
        const isHanging = def.mechanic === 'cage';

        this.npc = {
          def,
          x: npcX,
          y: isHanging ? Math.max(220, npcGroundY - 145) : npcGroundY,
          groundY: npcGroundY,
          state: 'trapped',
          hp: 100,
          maxHp: 100,
          prisonHp: def.mechanic === 'prison' ? 110 : (def.mechanic === 'shield_battery' ? 120 : 0),
          prisonMaxHp: def.mechanic === 'prison' ? 110 : (def.mechanic === 'shield_battery' ? 120 : 1),
          hitFlash: 0,
          pylon: def.mechanic === 'tether' ? {
            x: arenaMid - 95,
            y: Math.max(250, npcGroundY - 115),
            hp: 90,
            maxHp: 90,
            downTimer: 0,
            hitFlash: 0
          } : null,
          cryTimer: 2.2,
          cryText: '',
          shieldActive: def.mechanic === 'shield_battery',
          lastBossHp: boss.hp,
          rewardClaimed: false,
          talked: false
        };
      } else {
        const campX = Math.min(w - 420, 1180);
        const campY = findGroundY(g.level, campX, 580);
        this.npc = {
          def,
          x: campX,
          y: campY,
          groundY: campY,
          state: 'freed',
          hp: 100,
          maxHp: 100,
          prisonHp: 0,
          prisonMaxHp: 1,
          hitFlash: 0,
          pylon: null,
          cryTimer: 0,
          cryText: '',
          shieldActive: false,
          lastBossHp: null,
          rewardClaimed: true,
          talked: false
        };
      }
    },

    freeNPC(g) {
      const n = this.npc;
      if (!n || n.state === 'freed') return;

      n.state = n.y < n.groundY - 6 ? 'falling' : 'freed';
      n.shieldActive = false;
      n.cryText = '';
      if (n.pylon) n.pylon = null;

      if (g.level && g.level.id) {
        this.rescuedMap[g.level.id] = { ch: g.level.chapter, id: n.def.id };
        saveRescues(this.rescuedMap);
      }

      if (!n.rewardClaimed) {
        n.rewardClaimed = true;
        const p = g.player;
        const hpBonus = (n.def.mechanic === 'tether' && n.hp >= 50) ? 3 : 0;
        const totalDiamonds = (n.def.diamonds || 2) + hpBonus;
        const totalGold = n.def.gold || 50;

        g.gold = (g.gold || 0) + totalGold;
        g.diamonds = (g.diamonds || 0) + totalDiamonds;

        if (p) {
          if (n.def.heal) p.hp = Math.min(p.maxHp || 6, (p.hp || 1) + n.def.heal);
          p.mana = p.maxMana || 100;
        }

        const boss = getActiveBoss(g);
        if (boss) {
          if (n.def.bossStun) boss.stunTimer = Math.max(boss.stunTimer || 0, n.def.bossStun);
          if (n.def.lightningBlast) {
            const dmg = Math.round((boss.maxHp || 300) * 0.15);
            boss.hp = Math.max(1, boss.hp - dmg);
            boss.stunTimer = Math.max(boss.stunTimer || 0, 2.2);
            if (g.addFloatingText) g.addFloatingText(boss.x, boss.y - 54, 'REDIRECTED BOLT -' + dmg + '!', '#fff176');
          }
        }

        if (n.def.resetDragonCd) {
          for (let c = 2; c <= 15; c++) {
            const mgr = g['ch' + c];
            if (mgr && typeof mgr.dragonCd === 'number') mgr.dragonCd = 0;
          }
        }

        if (n.def.campfire) {
          this.campfire = { x: n.x - 34, y: n.groundY };
        }

        for (let k = 0; k < 16; k++) {
          if (g.spawnParticle) {
            const ang = (k / 16) * Math.PI * 2;
            g.spawnParticle({
              x: n.x, y: n.y - 24,
              vx: Math.cos(ang) * (75 + Math.random() * 65),
              vy: Math.sin(ang) * (75 + Math.random() * 65) - 35,
              r: 3.2, color: n.def.accent || '#ffd54a', life: 0.65
            });
          }
        }

        if (g.audio && g.audio.playQuestComplete) g.audio.playQuestComplete();
        const bonusTag = hpBonus ? ' (+' + hpBonus + '💎 HIGH-HP BONUS!)' : '';
        this.bannerText = '✦ ' + n.def.name.toUpperCase() + ' RESCUED! +' + totalGold + 'G +' + totalDiamonds + '💎' + bonusTag;
        this.bannerTimer = 4.2;
        this.showDialogue(n.def, n.def.freedLine, 5.2);

        if (g.ui && g.ui.syncHUD) {
          g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
        }
        if (typeof g.saveProgress === 'function') g.saveProgress();
      }
    },

    showDialogue(def, text, duration) {
      this.dialogue = { name: def.name, role: def.role, color: def.color, text: text };
      this.dialogueTimer = duration || 5.0;
    },

    tryInteract(g) {
      const n = this.npc;
      const p = g && g.player;
      if (!n || !p || g.mode !== 'playing') return false;
      if (Math.hypot(p.x - n.x, p.y - n.y) > 78) return false;

      if (n.state === 'freed') {
        if (!n.talked) {
          n.talked = true;
          p.mana = p.maxMana || 100;
          if (g.audio && g.audio.playPickup) g.audio.playPickup(false);
          if (g.addFloatingText) g.addFloatingText(n.x, n.y - 54, 'FULL MANA!', '#7cf7ff');
        }
        this.showDialogue(n.def, n.def.talkLine, 5.5);
        return true;
      }
      return false;
    },

    update(g, dt) {
      if (!g || !g.level) return;
      if (this.levelId !== g.level.id) this.onLevelLoaded(g);
      if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.dialogueTimer > 0) {
        this.dialogueTimer = Math.max(0, this.dialogueTimer - dt);
        if (this.dialogueTimer <= 0) this.dialogue = null;
      }
      if (g.mode !== 'playing') return;

      const n = this.npc;
      const p = g.player;
      if (!n) return;

      const boss = getActiveBoss(g);

      if (this.campfire && p) {
        if (this.campfireHealCd > 0) this.campfireHealCd -= dt;
        if (Math.hypot(p.x - this.campfire.x, p.y - this.campfire.y) < 70 && this.campfireHealCd <= 0) {
          if ((p.hp || 0) < (p.maxHp || 6)) {
            p.hp = Math.min(p.maxHp || 6, p.hp + 1);
            this.campfireHealCd = 2.6;
            if (g.addFloatingText) g.addFloatingText(p.x, p.y - 44, '+1 ♥ WARMTH', '#ffab40');
            if (g.ui && g.ui.syncHUD) g.ui.syncHUD(p, g.gold, g.diamonds, g.level.name, g.getActiveDragon && g.getActiveDragon());
          }
        }
      }

      if (n.state === 'falling') {
        n.y += 320 * dt;
        if (n.y >= n.groundY) {
          n.y = n.groundY;
          n.state = 'freed';
        }
        return;
      }

      if (n.state !== 'trapped') return;

      if (!boss) {
        this.freeNPC(g);
        return;
      }

      const inArena = p && Math.abs(p.x - n.x) < 780;
      if (!inArena) return;

      n.cryTimer -= dt;
      if (n.cryTimer <= 0) {
        n.cryTimer = 4.6;
        const lines = n.def.cry || ['Help!'];
        n.cryText = lines[Math.floor(Math.random() * lines.length)];
      }
      if (n.hitFlash > 0) n.hitFlash -= dt;

      if (n.def.mechanic === 'tether' && n.pylon) {
        const py = n.pylon;
        if (py.hitFlash > 0) py.hitFlash -= dt;
        if (py.downTimer > 0) {
          py.downTimer -= dt;
          if (py.downTimer <= 0) py.hp = py.maxHp;
        } else {
          n.hp = Math.max(10, n.hp - 3.2 * dt);
          if (boss.hp < boss.maxHp) {
            boss.hp = Math.min(boss.maxHp, boss.hp + boss.maxHp * 0.011 * dt);
          }

          const projs = getAllPlayerProjectiles(g);
          for (const proj of projs) {
            if (proj._npcHit) continue;
            if (Math.hypot(proj.x - py.x, proj.y - py.y) < 32) {
              proj._npcHit = true;
              py.hp -= (proj.dmg || proj.damage || 26);
              py.hitFlash = 0.14;
              if (!proj.pierce) proj.life = 0;
            }
          }

          if (py.hp <= 0) {
            py.downTimer = 8.5;
            boss.stunTimer = Math.max(boss.stunTimer || 0, 1.8);
            n.hp = Math.min(n.maxHp, n.hp + 20);
            if (g.audio && g.audio.playPickup) g.audio.playPickup(true);
            if (g.addFloatingText) g.addFloatingText(py.x, py.y - 30, 'TETHER SEVERED! +20 NPC HP', '#7cf7ff');
          }
        }
      }

      if (n.def.mechanic === 'prison' || n.def.mechanic === 'shield_battery') {
        if (n.shieldActive && n.lastBossHp !== null && boss.hp < n.lastBossHp) {
          const lost = n.lastBossHp - boss.hp;
          boss.hp = Math.min(boss.maxHp, boss.hp + lost * 0.45);
        }
        n.lastBossHp = boss.hp;

        const targetY = n.y - 26;
        const projs = getAllPlayerProjectiles(g);
        for (const proj of projs) {
          if (proj._npcHit) continue;
          if (Math.hypot(proj.x - n.x, proj.y - targetY) < 36) {
            proj._npcHit = true;
            n.prisonHp -= (proj.dmg || proj.damage || 26);
            n.hitFlash = 0.14;
            if (!proj.pierce) proj.life = 0;
          }
        }

        if (n.prisonHp <= 0) {
          this.freeNPC(g);
        }
      }
    },

    drawCharacter(ctx, def, t, isTrapped) {
      const bob = isTrapped ? Math.sin(t * 9) * 1.4 : Math.sin(t * 2.8) * 1.1;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = def.robe || '#231c4a';
      ctx.strokeStyle = def.accent || '#7cf7ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-12, -2);
      ctx.lineTo(-9, -27 + bob);
      ctx.lineTo(9, -27 + bob);
      ctx.lineTo(12, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = def.color || '#ffd54a';
      ctx.fillRect(-10, -14 + bob, 20, 3);

      ctx.fillStyle = def.id === 'unit7' ? '#d4a259' : '#f2c79d';
      ctx.beginPath();
      ctx.arc(0, -34 + bob, 8, 0, Math.PI * 2);
      ctx.fill();

      if (def.id === 'nera') {
        ctx.strokeStyle = '#7cf7ff';
        ctx.fillStyle = 'rgba(124, 247, 255, 0.22)';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, -34 + bob, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (def.id === 'brim' || def.id === 'caldera') {
        ctx.fillStyle = '#5d4037';
        ctx.beginPath(); ctx.arc(0, -38 + bob, 8.5, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#ff7043';
        ctx.beginPath(); ctx.moveTo(-6, -31 + bob); ctx.lineTo(0, -21 + bob); ctx.lineTo(6, -31 + bob); ctx.closePath(); ctx.fill();
      } else if (def.id === 'unit7') {
        ctx.fillStyle = '#7cf7ff';
        ctx.fillRect(-5, -36 + bob, 10, 3);
        ctx.strokeStyle = '#ffd54a';
        ctx.beginPath(); ctx.moveTo(0, -42 + bob); ctx.lineTo(0, -50 + bob); ctx.stroke();
        ctx.fillStyle = '#7cf7ff';
        ctx.beginPath(); ctx.arc(0, -51 + bob, 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (def.id === 'sleepwalker') {
        ctx.fillStyle = '#5e35b1';
        ctx.beginPath(); ctx.moveTo(-8, -39 + bob); ctx.lineTo(2, -54 + bob); ctx.lineTo(10, -40 + bob); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe082';
        ctx.beginPath(); ctx.arc(3, -54 + bob, 2.8, 0, Math.PI * 2); ctx.fill();
      } else if (def.id === 'druid') {
        ctx.strokeStyle = '#a5d6a7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-5, -40 + bob); ctx.lineTo(-10, -50 + bob);
        ctx.moveTo(5, -40 + bob); ctx.lineTo(10, -50 + bob);
        ctx.stroke();
      } else if (def.id === 'seraph' || def.id === 'herald') {
        ctx.fillStyle = 'rgba(255, 245, 157, 0.45)';
        ctx.beginPath();
        ctx.ellipse(-14, -22 + bob, 7, 13, -0.35, 0, Math.PI * 2);
        ctx.ellipse(14, -22 + bob, 7, 13, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffd54a';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, -47 + bob, 8, 2.6, 0, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = def.color || '#7cf7ff';
        ctx.beginPath(); ctx.arc(0, -39 + bob, 8.5, Math.PI, 0); ctx.fill();
      }

      if (def.id !== 'unit7') {
        ctx.fillStyle = '#1b1424';
        ctx.beginPath();
        ctx.arc(-2.8, -34 + bob, 1.3, 0, Math.PI * 2);
        ctx.arc(2.8, -34 + bob, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isTrapped) {
        const wave = Math.sin(t * 10) * 5;
        ctx.strokeStyle = def.accent || '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-9, -22 + bob); ctx.lineTo(-15, -34 + wave);
        ctx.moveTo(9, -22 + bob); ctx.lineTo(15, -34 - wave);
        ctx.stroke();
      }
    },

    drawWorld(g, ctx, t) {
      const n = this.npc;
      if (!n || !g || !g.level) return;
      const boss = getActiveBoss(g);

      if (this.campfire) {
        const cf = this.campfire;
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.fillStyle = '#5d4037';
        ctx.fillRect(-10, -4, 20, 4);
        const flick = Math.sin(t * 14) * 3;
        ctx.fillStyle = 'rgba(255, 138, 61, 0.85)';
        ctx.beginPath(); ctx.moveTo(-7, -4); ctx.lineTo(0, -20 + flick); ctx.lineTo(7, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffd54a';
        ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(0, -14 - flick * 0.5); ctx.lineTo(4, -4); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      if (n.state === 'trapped' && n.def.mechanic === 'tether' && n.pylon && boss) {
        const py = n.pylon;
        if (py.downTimer <= 0) {
          ctx.save();
          ctx.strokeStyle = '#ff5277';
          ctx.lineWidth = 3.2 + Math.sin(t * 14) * 1.2;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y - 24);
          ctx.lineTo(py.x, py.y);
          ctx.lineTo(boss.x, boss.y);
          ctx.stroke();

          ctx.translate(py.x, py.y);
          ctx.fillStyle = py.hitFlash > 0 ? '#ffffff' : '#ff5277';
          ctx.strokeStyle = '#ffd54a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -18); ctx.lineTo(12, 0); ctx.lineTo(0, 18); ctx.lineTo(-12, 0);
          ctx.closePath();
          ctx.fill(); ctx.stroke();

          ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
          ctx.fillRect(-20, -30, 40, 5);
          ctx.fillStyle = '#ff5277';
          ctx.fillRect(-20, -30, 40 * Math.max(0, py.hp / py.maxHp), 5);
          ctx.fillStyle = '#ffd54a';
          ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SHOOT PYLON', 0, -35);
          ctx.restore();
        }
      }

      if (n.state === 'trapped' && n.shieldActive && boss) {
        ctx.save();
        ctx.strokeStyle = 'rgba(124, 247, 255, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(n.x, n.y - 26);
        ctx.lineTo(boss.x, boss.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(boss.x, boss.y, 50 + Math.sin(t * 7) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(n.x, n.y);
      this.drawCharacter(ctx, n.def, t, n.state === 'trapped');

      if (n.state === 'trapped') {
        if (n.def.mechanic === 'cage') {
          ctx.strokeStyle = '#90a4ae';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(0, -140); ctx.stroke();
          ctx.strokeStyle = n.def.color;
          ctx.strokeRect(-22, -56, 44, 58);
          for (let bx = -12; bx <= 12; bx += 12) {
            ctx.beginPath(); ctx.moveTo(bx, -56); ctx.lineTo(bx, 2); ctx.stroke();
          }
        } else if (n.def.mechanic === 'prison' || n.def.mechanic === 'shield_battery') {
          ctx.fillStyle = n.hitFlash > 0 ? 'rgba(255,255,255,0.55)' :
            (n.def.prisonKind === 'ice' ? 'rgba(128, 222, 234, 0.36)' :
             n.def.prisonKind === 'orb' ? 'rgba(199, 125, 255, 0.32)' :
             'rgba(255, 213, 74, 0.28)');
          ctx.strokeStyle = n.def.accent || '#7cf7ff';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          if (n.def.prisonKind === 'orb') {
            ctx.arc(0, -26, 28, 0, Math.PI * 2);
          } else {
            ctx.roundRect(-24, -56, 48, 58, 6);
          }
          ctx.fill(); ctx.stroke();

          ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
          ctx.fillRect(-24, -68, 48, 5);
          ctx.fillStyle = n.def.accent || '#7cf7ff';
          ctx.fillRect(-24, -68, 48 * Math.max(0, n.prisonHp / n.prisonMaxHp), 5);
          ctx.fillStyle = '#fff6cc';
          ctx.font = '800 9px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(n.def.mechanic === 'shield_battery' ? 'BREAK CONDUIT' : 'SHOOT TO FREE', 0, -73);
        }

        if (n.def.mechanic === 'tether') {
          ctx.fillStyle = 'rgba(7, 5, 22, 0.85)';
          ctx.fillRect(-24, -64, 48, 6);
          ctx.fillStyle = n.hp >= 50 ? '#7db556' : '#ff5252';
          ctx.fillRect(-24, -64, 48 * (n.hp / n.maxHp), 6);
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 9px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('NPC HP ' + Math.round(n.hp) + '%', 0, -69);
        }

        if (n.cryText) {
          ctx.fillStyle = 'rgba(10, 8, 28, 0.86)';
          ctx.strokeStyle = n.def.color;
          ctx.lineWidth = 1.2;
          const tw = Math.max(110, n.cryText.length * 5.8 + 16);
          ctx.beginPath(); ctx.roundRect(-tw / 2, -100, tw, 20, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff6cc';
          ctx.font = '700 9.5px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(n.cryText, 0, -87);
        }
      } else if (n.state === 'freed') {
        ctx.fillStyle = '#fff6cc';
        ctx.font = '800 10px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(n.def.name, 0, -56);

        const p = g.player;
        if (p && Math.hypot(p.x - n.x, p.y - n.y) < 78) {
          const key = typeof g.promptKey === 'function' ? g.promptKey() : '[E]';
          if (typeof g.queueLabel === 'function') {
            g.queueLabel(ctx, key + ' Talk to ' + n.def.name, n.x, n.y - 72);
          }
        }
      }
      ctx.restore();
    },

    drawOverlay(g, ctx, w, h) {
      if (!g || g.mode !== 'playing') return;

      if (this.bannerTimer > 0 && this.bannerText) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, this.bannerTimer);
        const bw = Math.min(w - 28, 430);
        ctx.fillStyle = 'rgba(13, 10, 42, 0.90)';
        ctx.strokeStyle = '#ffd54a';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(w * 0.5 - bw / 2, 86, bw, 32, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff6cc';
        ctx.font = '800 12px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.bannerText, w * 0.5, 106);
        ctx.restore();
      }

      if (this.dialogue && this.dialogueTimer > 0) {
        ctx.save();
        const d = this.dialogue;
        const bw = Math.min(w - 32, 500);
        const bx = w * 0.5 - bw / 2;
        const by = h - 118;
        ctx.fillStyle = 'rgba(10, 8, 32, 0.92)';
        ctx.strokeStyle = d.color || '#7cf7ff';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, 56, 12); ctx.fill(); ctx.stroke();

        ctx.fillStyle = d.color || '#ffd54a';
        ctx.font = '800 11.5px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(d.name + '  •  ' + d.role.toUpperCase(), bx + 14, by + 20);

        ctx.fillStyle = '#eaf4fc';
        ctx.font = '600 11.5px "Trebuchet MS", sans-serif';
        ctx.fillText(d.text.slice(0, 78), bx + 14, by + 40);
        ctx.restore();
      }
    }
  };

  window.ChapterNPCs = ChapterNPCs;

  let liveGame = null;
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.update === 'function') {
    const origUpdate = Game.prototype.update;
    Game.prototype.update = function (dt) {
      liveGame = this;
      const res = origUpdate.apply(this, arguments);
      ChapterNPCs.update(this, typeof dt === 'number' ? Math.min(dt, 0.05) : 0.016);
      return res;
    };
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyE' && liveGame) ChapterNPCs.tryInteract(liveGame);
  });
  document.addEventListener('click', (e) => {
    if (liveGame && e.target && e.target.closest && e.target.closest('#touch-interact')) {
      ChapterNPCs.tryInteract(liveGame);
    }
  });
})();
