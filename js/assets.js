'use strict';

// =========================================================================
// 3. ASSETS, EGG/DRAGON RENDERERS & OFFSCREEN SPRITE CACHE (SOFT GLOW)
// =========================================================================
function createOffscreen(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawSubtleCoreGlow(ctx, x, y, radius, color, time = 0, phase = 0, brightnessBoost = 1) {
  const pulse = 1 + Math.sin(time * GLOW_SETTINGS.pulseSpeed + phase) * GLOW_SETTINGS.pulseAmp;
  const r = Math.max(4, radius * (0.9 + GLOW_SETTINGS.haloRadiusScale * 1.1) * pulse);
  const alpha = Math.min(0.55, 0.46 * GLOW_SETTINGS.haloAlphaScale * brightnessBoost);

  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexToRgba(color, alpha * 1.6));
  g.addColorStop(0.55, hexToRgba(color, alpha * 0.55));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawSoftGlowOrb(ctx, x, y, radius, color, time = 0, phase = 0, useAdditive = false) {
  const pulse = 1 + Math.sin(time * GLOW_SETTINGS.pulseSpeed + phase) * GLOW_SETTINGS.pulseAmp;
  const rHalo = Math.max(6, radius * (1.2 + GLOW_SETTINGS.haloRadiusScale * 2.2) * pulse);
  const baseAlpha = 0.42 * GLOW_SETTINGS.haloAlphaScale;

  ctx.save();
  if (useAdditive) ctx.globalCompositeOperation = 'lighter';

  const g = ctx.createRadialGradient(x, y, 0, x, y, rHalo);
  g.addColorStop(0, hexToRgba(color, baseAlpha * 2.1));
  g.addColorStop(0.5, hexToRgba(color, baseAlpha * 0.7));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, rHalo, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hexToRgba('#ffffff', 0.85);
  ctx.beginPath();
  ctx.arc(x, y, Math.max(1.6, radius * 0.34), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Unique Dragon Egg Renderer (spots, swirls, facets, zigzags, moons, filigree; no outer halo)
function drawDragonEgg(ctx, x, y, typeId, scale = 1, time = 0, wobble = 0, crackLevel = 0) {
  const dt = DRAGON_TYPES[typeId] || DRAGON_TYPES.forest;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(wobble);
  ctx.scale(scale, scale);

  drawSubtleCoreGlow(ctx, 0, 0, 15, dt.color, time, 0.5, typeId === 'golden' ? 1.45 : 1.05);

  // Egg shell silhouette (flat fill in Low Graphics)
  if (window._lowGfxActive) {
    ctx.fillStyle = dt.color;
  } else {
    const eg = ctx.createRadialGradient(-4, -5, 2, 0, 0, 16);
    eg.addColorStop(0, dt.belly);
    eg.addColorStop(0.55, dt.color);
    eg.addColorStop(1, '#1a1233');
    ctx.fillStyle = eg;
  }
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.bezierCurveTo(11, -13, 13, 3, 9, 11);
  ctx.quadraticCurveTo(0, 16, -9, 11);
  ctx.bezierCurveTo(-13, 3, -11, -13, 0, -15);
  ctx.closePath();
  ctx.fill();

  // Unique shell pattern per type
  ctx.strokeStyle = hexToRgba('#ffffff', 0.45);
  ctx.fillStyle = hexToRgba('#ffffff', 0.35);
  ctx.lineWidth = 1.2;
  if (dt.pattern === 'spots') {
    [[-4, -3, 2.5], [4, 2, 3], [-2, 6, 2]].forEach(([px, py, pr]) => {
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    });
  } else if (dt.pattern === 'facets') {
    ctx.beginPath();
    ctx.moveTo(0, -11); ctx.lineTo(6, -2); ctx.lineTo(0, 8); ctx.lineTo(-6, -2); ctx.closePath();
    ctx.stroke();
  } else if (dt.pattern === 'zigzags') {
    ctx.beginPath();
    ctx.moveTo(-7, -2); ctx.lineTo(-2, -6); ctx.lineTo(2, 2); ctx.lineTo(7, -3);
    ctx.stroke();
  } else if (dt.pattern === 'moons') {
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0.4, Math.PI * 1.65);
    ctx.stroke();
  } else if (dt.pattern === 'filigree') {
    ctx.strokeStyle = '#fff5c2';
    ctx.beginPath();
    ctx.moveTo(-8, 1); ctx.quadraticCurveTo(0, -6, 8, 1);
    ctx.moveTo(-6, 6); ctx.quadraticCurveTo(0, 0, 6, 6);
    ctx.stroke();
  } else {
    // swirls (forest)
    ctx.beginPath();
    ctx.arc(-2, 0, 4.5, 0, Math.PI * 1.4);
    ctx.stroke();
  }

  // Cracks when hatching
  if (crackLevel > 0) {
    ctx.strokeStyle = '#fff9de';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6, -2); ctx.lineTo(-1, 2); ctx.lineTo(3, -3); ctx.lineTo(7, 1);
    if (crackLevel > 1) { ctx.moveTo(-1, 2); ctx.lineTo(-3, 8); }
    ctx.stroke();
  }

  ctx.restore();
}

// Layered Dragon Renderer (Hatchling chibi -> Juvenile -> Adult -> Elder)
function drawDragonSprite(ctx, x, y, typeId, stageIdx, time, facing = 1, yawning = false) {
  const dt = DRAGON_TYPES[typeId] || DRAGON_TYPES.forest;
  const st = LIFE_STAGES[EASING.clamp(stageIdx, 0, 3)];
  const isChibi = stageIdx === 0;
  const flap = Math.sin(time * (isChibi ? 11 : 7.5)) * (isChibi ? 5 : 10);
  const breath = 1 + Math.sin(time * 2.4) * 0.04;
  const tailWag = Math.sin(time * 5.2) * 5;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * st.scale, st.scale);

  // Subtle elemental aura for Adult/Elder
  if (stageIdx >= 2) {
    drawSubtleCoreGlow(ctx, 0, -2, 22, dt.color, time, 0, typeId === 'golden' ? 1.3 : 0.9);
  }

  // Back Wing
  ctx.fillStyle = hexToRgba(dt.color, 0.52);
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.quadraticCurveTo(-18, -22 + flap, -24, -8 + flap * 0.8);
  ctx.lineTo(-6, 2);
  ctx.closePath();
  ctx.fill();

  // Wagging Tail
  ctx.strokeStyle = dt.color;
  ctx.lineWidth = isChibi ? 3.5 : 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 4);
  ctx.quadraticCurveTo(-20, 8 + tailWag * 0.5, -26, 2 + tailWag);
  ctx.stroke();

  // Body + Glowing Belly Scales
  ctx.fillStyle = dt.color;
  ctx.beginPath();
  ctx.ellipse(0, 2, (isChibi ? 12 : 16) * breath, (isChibi ? 9 : 11) * breath, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dt.belly;
  ctx.beginPath();
  ctx.ellipse(2, 5, isChibi ? 7 : 10, isChibi ? 4.5 : 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Front Wing
  ctx.fillStyle = hexToRgba(dt.belly, 0.65);
  ctx.strokeStyle = hexToRgba(dt.color, 0.85);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-1, -2);
  ctx.quadraticCurveTo(-12, -24 + flap, -20, -4 + flap * 0.9);
  ctx.lineTo(-3, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head (Chibi Hatchlings have big adorable heads & eyes)
  const hx = isChibi ? 10 : 15;
  const hy = isChibi ? -8 : -10;
  const hr = isChibi ? 10.5 : 9.5;
  ctx.fillStyle = dt.color;
  ctx.beginPath();
  ctx.arc(hx, hy, hr, 0, Math.PI * 2);
  ctx.fill();
  // Snout
  ctx.beginPath();
  ctx.ellipse(hx + hr * 0.72, hy + 2, 5.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Distinct Horn Shape per Dragon Type
  ctx.strokeStyle = dt.belly;
  ctx.lineWidth = stageIdx >= 2 ? 2.2 : 1.6;
  ctx.beginPath();
  if (dt.horn === 'antler') {
    ctx.moveTo(hx - 2, hy - hr + 2); ctx.lineTo(hx - 6, hy - hr - 8);
    ctx.moveTo(hx - 4, hy - hr - 4); ctx.lineTo(hx - 1, hy - hr - 7);
  } else if (dt.horn === 'curved') {
    ctx.moveTo(hx - 2, hy - hr + 2); ctx.quadraticCurveTo(hx - 10, hy - hr - 6, hx - 13, hy - hr + 2);
  } else if (dt.horn === 'crystal') {
    ctx.moveTo(hx - 2, hy - hr + 2); ctx.lineTo(hx - 5, hy - hr - 10); ctx.lineTo(hx + 1, hy - hr + 1);
  } else if (dt.horn === 'bolt') {
    ctx.moveTo(hx - 2, hy - hr + 2); ctx.lineTo(hx - 7, hy - hr - 4); ctx.lineTo(hx - 2, hy - hr - 6); ctx.lineTo(hx - 6, hy - hr - 11);
  } else if (dt.horn === 'crescent') {
    ctx.arc(hx - 3, hy - hr - 3, 5, 0.3, Math.PI * 1.4);
  } else {
    // crown (golden)
    ctx.moveTo(hx - 6, hy - hr + 2); ctx.lineTo(hx - 5, hy - hr - 7); ctx.lineTo(hx - 1, hy - hr - 3);
    ctx.lineTo(hx + 2, hy - hr - 8); ctx.lineTo(hx + 5, hy - hr + 1);
  }
  ctx.stroke();

  // Blinking Eyes & Cute Yawn
  const blink = Math.sin(time * 1.55) > 0.96;
  ctx.fillStyle = '#0e0824';
  if (blink) {
    ctx.fillRect(hx + 1.5, hy - 2, 4.2, 1.4);
  } else {
    ctx.beginPath();
    ctx.arc(hx + 3.5, hy - 2, isChibi ? 2.8 : 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(hx + 4.3, hy - 2.8, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  if (yawning) {
    ctx.fillStyle = '#5e2348';
    ctx.beginPath();
    ctx.ellipse(hx + hr * 0.8, hy + 4.2, 3.2, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Elder Star Crest
  if (stageIdx === 3) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(hx + 2, hy - hr - 8, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// Layered Villager / NPC Renderer (World + Dialogue Portrait)
function drawNPCSprite(ctx, x, y, npcId, time, facing = 1, scale = 1) {
  const npc = NPC_DEFS[npcId] || NPC_DEFS.oakhart;
  const bob = Math.sin(time * 2.2 + x * 0.02) * 1.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  // Cloak / Robe
  ctx.fillStyle = npc.robe;
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(-8, -30 + bob);
  ctx.lineTo(8, -30 + bob);
  ctx.lineTo(11, 0);
  ctx.closePath();
  ctx.fill();

  // Accent trim
  ctx.strokeStyle = hexToRgba(npc.accent, 0.65);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-5, -28 + bob);
  ctx.lineTo(-5, -2);
  ctx.moveTo(5, -28 + bob);
  ctx.lineTo(5, -2);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#efd2be';
  ctx.beginPath();
  ctx.arc(0, -36 + bob, 8, 0, Math.PI * 2);
  ctx.fill();

  // Elder beard for Oakhart / Zephyr
  if (npcId === 'oakhart' || npcId === 'zephyr') {
    ctx.fillStyle = npcId === 'zephyr' ? '#d8e6f2' : '#c7d4c0';
    ctx.beginPath();
    ctx.moveTo(-5, -33 + bob);
    ctx.quadraticCurveTo(0, -22 + bob, 5, -33 + bob);
    ctx.closePath();
    ctx.fill();
  }

  // Blinking Eye
  const blink = Math.sin(time * 1.4 + (npcId.length * 1.3)) > 0.96;
  ctx.fillStyle = '#150d2b';
  if (blink) {
    ctx.fillRect(2, -37 + bob, 4, 1.4);
  } else {
    ctx.beginPath();
    ctx.arc(3.8, -37 + bob, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distinct Hat / Headgear
  if (npc.hat === 'witch' || npc.hat === 'wizard') {
    ctx.fillStyle = npc.hat === 'witch' ? '#1c0f38' : '#1b295e';
    ctx.beginPath();
    ctx.ellipse(0, -42 + bob, 15, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, -42 + bob);
    ctx.lineTo(npc.hat === 'witch' ? -4 : 4, -64 + bob);
    ctx.lineTo(9, -42 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexToRgba(npc.accent, 0.78);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-8, -43 + bob);
    ctx.lineTo(8, -43 + bob);
    ctx.stroke();
    if (npc.hat === 'wizard') {
      // Glowing staff for Archmage Zephyr
      ctx.strokeStyle = '#6f5c96';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(12, -2);
      ctx.lineTo(14, -40 + bob);
      ctx.stroke();
      drawSoftGlowOrb(ctx, 14, -44 + bob, 5.5, PALETTE.cyan, time, 0.8, false);
    }
  } else if (npc.hat === 'hood') {
    ctx.fillStyle = '#1d3b30';
    ctx.beginPath();
    ctx.arc(0, -37 + bob, 9.5, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    // Oak staff
    ctx.strokeStyle = '#6e4c36';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(13, -36 + bob);
    ctx.stroke();
    drawSubtleCoreGlow(ctx, 13, -38 + bob, 8, PALETTE.lime, time, 0.2, 1.1);
  } else {
    // Pip's cozy leaf cap
    ctx.fillStyle = '#3b6b3e';
    ctx.beginPath();
    ctx.arc(0, -39 + bob, 8.2, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.ellipse(-6, -44 + bob, 5, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// Living Growable Village Tree Renderer (Stages 0..3)
function drawLivingTree(ctx, plot, time) {
  const x = plot.x;
  const y = plot.y;
  const sway = Math.sin(time * 1.4 + x * 0.03) * 3;
  ctx.save();

  // Starlight Soil Mound
  ctx.fillStyle = '#261a36';
  ctx.beginPath();
  ctx.ellipse(x, y - 2, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(PALETTE.lime, plot.stage === 0 ? 0.45 : 0.3);
  ctx.lineWidth = GLOW_SETTINGS.outlineWidth;
  ctx.stroke();

  if (plot.stage === 0) {
    drawSubtleCoreGlow(ctx, x, y - 6, 12, PALETTE.lime, time, x * 0.1, 0.9);
  } else if (plot.stage === 1) {
    // Stage 1: Glowing Sprout
    ctx.strokeStyle = PALETTE.lime;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.quadraticCurveTo(x + sway * 0.4, y - 16, x + sway * 0.5, y - 24);
    ctx.stroke();
    ctx.fillStyle = PALETTE.lime;
    ctx.beginPath();
    ctx.ellipse(x - 6 + sway * 0.4, y - 20, 6, 3, -0.45, 0, Math.PI * 2);
    ctx.ellipse(x + 6 + sway * 0.4, y - 22, 6, 3, 0.45, 0, Math.PI * 2);
    ctx.fill();
  } else if (plot.stage === 2) {
    // Stage 2: Swaying Sapling
    ctx.strokeStyle = '#3d2a52';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.quadraticCurveTo(x + sway * 0.4, y - 34, x + sway * 0.8, y - 58);
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(PALETTE.cyan, 0.45);
    ctx.lineWidth = 1;
    ctx.stroke();
    [[x - 14 + sway * 0.8, y - 52, 16], [x + 14 + sway * 0.8, y - 54, 15], [x + sway * 0.8, y - 68, 20]].forEach(([cx, cy, cr]) => {
      ctx.fillStyle = '#143c32';
      ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = hexToRgba(PALETTE.lime, 0.35);
      ctx.lineWidth = 1; ctx.stroke();
    });
  } else {
    // Stage 3: Radiant World Tree (bears harvestable Starfruit/Dew!)
    ctx.fillStyle = '#251a3d';
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 2);
    ctx.quadraticCurveTo(x - 8, y - 48, x - 9 + sway * 0.6, y - 92);
    ctx.lineTo(x + 9 + sway * 0.6, y - 92);
    ctx.quadraticCurveTo(x + 8, y - 48, x + 14, y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexToRgba(PALETTE.cyan, 0.48);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 2, y - 8);
    ctx.quadraticCurveTo(x + 4, y - 48, x + sway * 0.6, y - 86);
    ctx.stroke();

    const canopy = [
      [x - 28 + sway, y - 96, 28],
      [x + 28 + sway, y - 94, 27],
      [x + sway, y - 116, 36],
      [x + sway * 0.8, y - 88, 30]
    ];
    canopy.forEach(([cx, cy, cr]) => {
      if (window._lowGfxActive) {
        ctx.fillStyle = '#134234';
        ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
      } else {
        const g = ctx.createRadialGradient(cx - 5, cy - 6, 3, cx, cy, cr);
        g.addColorStop(0, hexToRgba(PALETTE.lime, 0.36));
        g.addColorStop(0.6, '#134234');
        g.addColorStop(1, '#0b1929');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Glowing harvestable starfruits when ready!
    if (plot.harvestCooldown <= 0) {
      [[-18, -82], [16, -86], [0, -102]].forEach(([ox, oy], idx) => {
        const fx = x + ox + sway;
        const fy = y + oy + Math.sin(time * 2.2 + idx) * 2;
        drawSubtleCoreGlow(ctx, fx, fy, 9, PALETTE.gold, time, idx, 1.35);
        ctx.fillStyle = PALETTE.gold;
        ctx.beginPath(); ctx.arc(fx, fy, 4.2, 0, Math.PI * 2); ctx.fill();
      });
    }
  }
  ctx.restore();
}

const SpriteCache = {
  sprites: {},
  build(lowPerf = false) {
    const blurScale = lowPerf ? 0 : GLOW_SETTINGS.shadowBlurScale;

    // Twisted World Tree
    const tree = createOffscreen(200, 290);
    const tctx = tree.getContext('2d');
    tctx.save();
    tctx.fillStyle = '#120c26';
    tctx.beginPath();
    tctx.moveTo(64, 285);
    tctx.quadraticCurveTo(82, 210, 78, 125);
    tctx.quadraticCurveTo(60, 82, 38, 66);
    tctx.lineTo(50, 56);
    tctx.quadraticCurveTo(80, 76, 98, 102);
    tctx.quadraticCurveTo(116, 72, 148, 56);
    tctx.lineTo(158, 68);
    tctx.quadraticCurveTo(126, 92, 118, 134);
    tctx.quadraticCurveTo(120, 210, 144, 285);
    tctx.closePath();
    tctx.fill();

    tctx.strokeStyle = hexToRgba(PALETTE.cyan, 0.36);
    tctx.lineWidth = GLOW_SETTINGS.outlineWidth;
    tctx.beginPath();
    tctx.moveTo(92, 268);
    tctx.bezierCurveTo(86, 205, 106, 168, 96, 116);
    tctx.moveTo(104, 244);
    tctx.bezierCurveTo(114, 195, 98, 155, 128, 92);
    tctx.stroke();

    [[56, 78, 42], [102, 54, 50], [146, 80, 40], [100, 96, 44]].forEach(([px, py, pr]) => {
      const g = tctx.createRadialGradient(px - 8, py - 10, 4, px, py, pr);
      g.addColorStop(0, hexToRgba(PALETTE.lime, 0.16));
      g.addColorStop(0.55, '#0e332d');
      g.addColorStop(1, '#09071a');
      tctx.fillStyle = g;
      tctx.beginPath();
      tctx.arc(px, py, pr, 0, Math.PI * 2);
      tctx.fill();
    });
    tctx.restore();
    this.sprites.tree = tree;

    // Witch's Potion Hut
    const hut = createOffscreen(230, 195);
    const hctx = hut.getContext('2d');
    hctx.save();
    hctx.fillStyle = '#241c3d';
    hctx.fillRect(156, 28, 22, 56);
    hctx.fillStyle = '#312652';
    hctx.fillRect(152, 24, 30, 7);

    const wg = hctx.createLinearGradient(42, 85, 42, 192);
    wg.addColorStop(0, '#2a1d47');
    wg.addColorStop(1, '#160f2b');
    hctx.fillStyle = wg;
    hctx.beginPath();
    hctx.moveTo(42, 192); hctx.lineTo(36, 98); hctx.lineTo(186, 98); hctx.lineTo(178, 192);
    hctx.closePath();
    hctx.fill();
    hctx.strokeStyle = hexToRgba(PALETTE.purple, 0.42);
    hctx.lineWidth = GLOW_SETTINGS.outlineWidth;
    hctx.stroke();

    const rg = hctx.createLinearGradient(110, 14, 110, 108);
    rg.addColorStop(0, '#3a2263');
    rg.addColorStop(1, '#1b1138');
    hctx.fillStyle = rg;
    hctx.beginPath();
    hctx.moveTo(18, 106);
    hctx.quadraticCurveTo(70, 62, 92, 14);
    hctx.quadraticCurveTo(132, 34, 148, 56);
    hctx.quadraticCurveTo(182, 74, 206, 106);
    hctx.closePath();
    hctx.fill();
    hctx.strokeStyle = hexToRgba(PALETTE.magenta, 0.45);
    hctx.lineWidth = GLOW_SETTINGS.outlineWidth;
    hctx.stroke();

    hctx.fillStyle = '#38223d';
    hctx.beginPath();
    hctx.roundRect(62, 134, 36, 58, [18, 18, 0, 0]);
    hctx.fill();
    hctx.strokeStyle = hexToRgba(PALETTE.gold, 0.45);
    hctx.stroke();
    hctx.fillStyle = PALETTE.gold;
    hctx.beginPath();
    hctx.arc(90, 164, 2.5, 0, Math.PI * 2);
    hctx.fill();

    hctx.shadowColor = PALETTE.gold;
    hctx.shadowBlur = 12 * blurScale;
    hctx.fillStyle = '#e5be63';
    hctx.beginPath();
    hctx.arc(138, 142, 17, 0, Math.PI * 2);
    hctx.fill();
    hctx.shadowBlur = 0;
    hctx.strokeStyle = '#2b1d45';
    hctx.lineWidth = 2.2;
    hctx.beginPath();
    hctx.moveTo(138, 125); hctx.lineTo(138, 159);
    hctx.moveTo(121, 142); hctx.lineTo(155, 142);
    hctx.stroke();

    [48, 114, 168].forEach((hx, idx) => {
      hctx.fillStyle = idx === 0 ? PALETTE.lime : idx === 1 ? PALETTE.magenta : PALETTE.cyan;
      hctx.globalAlpha = 0.72;
      hctx.beginPath();
      hctx.moveTo(hx, 104); hctx.lineTo(hx - 6, 120); hctx.lineTo(hx + 6, 120);
      hctx.closePath();
      hctx.fill();
    });
    hctx.restore();
    this.sprites.witchHut = hut;

    // Starlight Hatchery Nest Arch (Cozy sanctuary stone & moss nest)
    const nest = createOffscreen(130, 115);
    const nctx = nest.getContext('2d');
    nctx.save();
    nctx.strokeStyle = '#2e2452';
    nctx.lineWidth = 10;
    nctx.beginPath();
    nctx.arc(65, 92, 46, Math.PI, Math.PI * 2);
    nctx.stroke();
    nctx.strokeStyle = hexToRgba(PALETTE.cyan, 0.42);
    nctx.lineWidth = GLOW_SETTINGS.outlineWidth;
    nctx.beginPath();
    nctx.arc(65, 92, 46, Math.PI, Math.PI * 2);
    nctx.stroke();
    // Woven moss nest bed
    nctx.fillStyle = '#2b2136';
    nctx.beginPath();
    nctx.ellipse(65, 104, 38, 10, 0, 0, Math.PI * 2);
    nctx.fill();
    nctx.fillStyle = '#234232';
    nctx.beginPath();
    nctx.ellipse(65, 101, 30, 6, 0, 0, Math.PI * 2);
    nctx.fill();
    nctx.restore();
    this.sprites.hatcheryArch = nest;

    // Cozy Home Village Cottage (soft glow, no heavy blur)
    const cot = createOffscreen(180, 155);
    const cctx = cot.getContext('2d');
    cctx.save();
    // Timber walls
    const cwg = cctx.createLinearGradient(30, 68, 30, 152);
    cwg.addColorStop(0, '#2a2245');
    cwg.addColorStop(1, '#16112b');
    cctx.fillStyle = cwg;
    cctx.beginPath();
    cctx.roundRect(30, 72, 120, 80, [4, 4, 0, 0]);
    cctx.fill();
    cctx.strokeStyle = hexToRgba(PALETTE.cyan, 0.32);
    cctx.lineWidth = GLOW_SETTINGS.outlineWidth;
    cctx.stroke();

    // Leafy sloped cottage roof
    const crg = cctx.createLinearGradient(90, 16, 90, 80);
    crg.addColorStop(0, '#1e4a3d');
    crg.addColorStop(1, '#102926');
    cctx.fillStyle = crg;
    cctx.beginPath();
    cctx.moveTo(14, 78);
    cctx.quadraticCurveTo(90, 8, 166, 78);
    cctx.closePath();
    cctx.fill();
    cctx.strokeStyle = hexToRgba(PALETTE.lime, 0.42);
    cctx.lineWidth = GLOW_SETTINGS.outlineWidth;
    cctx.stroke();

    // Arched oak door
    cctx.fillStyle = '#382538';
    cctx.beginPath();
    cctx.roundRect(50, 102, 30, 50, [14, 14, 0, 0]);
    cctx.fill();
    cctx.strokeStyle = hexToRgba(PALETTE.gold, 0.4);
    cctx.stroke();

    // Warm lantern-lit window
    cctx.shadowColor = PALETTE.gold;
    cctx.shadowBlur = 10 * blurScale;
    cctx.fillStyle = '#e8c468';
    cctx.beginPath();
    cctx.roundRect(102, 98, 28, 24, 6);
    cctx.fill();
    cctx.shadowBlur = 0;
    cctx.strokeStyle = '#251c3d';
    cctx.lineWidth = 2;
    cctx.beginPath();
    cctx.moveTo(116, 98); cctx.lineTo(116, 122);
    cctx.moveTo(102, 110); cctx.lineTo(130, 110);
    cctx.stroke();
    cctx.restore();
    this.sprites.villageCottage = cot;

    // Mushrooms
    [PALETTE.cyan, PALETTE.lime, PALETTE.magenta].forEach((col, i) => {
      const m = createOffscreen(96, 108);
      const mctx = m.getContext('2d');
      mctx.save();
      const sg = mctx.createLinearGradient(36, 44, 60, 104);
      sg.addColorStop(0, '#a3bec9');
      sg.addColorStop(1, '#231c42');
      mctx.fillStyle = sg;
      mctx.beginPath();
      mctx.moveTo(41, 46); mctx.quadraticCurveTo(36, 78, 34, 104);
      mctx.lineTo(62, 104); mctx.quadraticCurveTo(60, 76, 55, 46);
      mctx.closePath();
      mctx.fill();

      mctx.shadowColor = col;
      mctx.shadowBlur = 14 * blurScale;
      const cg = mctx.createRadialGradient(48, 34, 3, 48, 44, 38);
      cg.addColorStop(0, hexToRgba('#ffffff', 0.65));
      cg.addColorStop(0.35, hexToRgba(col, 0.8));
      cg.addColorStop(1, '#1a1138');
      mctx.fillStyle = cg;
      mctx.beginPath();
      mctx.ellipse(48, 46, 36, 21, 0, Math.PI, Math.PI * 2);
      mctx.quadraticCurveTo(48, 55, 12, 46);
      mctx.fill();

      mctx.shadowBlur = 0;
      mctx.fillStyle = 'rgba(235, 245, 255, 0.65)';
      [[30, 35, 3.5], [48, 29, 4.2], [64, 37, 3], [40, 41, 2.2]].forEach(([sx, sy, sr]) => {
        mctx.beginPath(); mctx.arc(sx, sy, sr, 0, Math.PI * 2); mctx.fill();
      });
      mctx.restore();
      this.sprites[`mushroom_${i}`] = m;
    });

    // Rune Stone
    const rune = createOffscreen(54, 74);
    const rctx = rune.getContext('2d');
    rctx.fillStyle = '#20193d';
    rctx.beginPath();
    rctx.moveTo(10, 72); rctx.lineTo(15, 18); rctx.lineTo(27, 6); rctx.lineTo(39, 18); rctx.lineTo(44, 72);
    rctx.closePath();
    rctx.fill();
    rctx.strokeStyle = hexToRgba(PALETTE.cyan, 0.72);
    rctx.lineWidth = 1.4;
    rctx.shadowColor = PALETTE.cyan;
    rctx.shadowBlur = 10 * blurScale;
    rctx.beginPath();
    rctx.moveTo(27, 20); rctx.lineTo(27, 56);
    rctx.moveTo(19, 30); rctx.lineTo(27, 22); rctx.lineTo(35, 30);
    rctx.moveTo(20, 44); rctx.lineTo(34, 38);
    rctx.stroke();
    this.sprites.rune = rune;

    // Lantern Post
    const lantern = createOffscreen(48, 78);
    const lctx = lantern.getContext('2d');
    lctx.strokeStyle = '#5c4d8a';
    lctx.lineWidth = 2.6;
    lctx.beginPath();
    lctx.moveTo(20, 76); lctx.lineTo(20, 16); lctx.quadraticCurveTo(20, 8, 34, 12);
    lctx.stroke();
    lctx.shadowColor = PALETTE.gold;
    lctx.shadowBlur = 12 * blurScale;
    lctx.fillStyle = '#e8c45a';
    lctx.beginPath();
    lctx.roundRect(28, 16, 12, 18, 4);
    lctx.fill();
    this.sprites.lantern = lantern;

    // Signpost
    const sign = createOffscreen(56, 62);
    const sctx = sign.getContext('2d');
    sctx.fillStyle = '#36234f';
    sctx.fillRect(25, 22, 6, 38);
    sctx.fillStyle = '#432c61';
    sctx.strokeStyle = hexToRgba(PALETTE.lime, GLOW_SETTINGS.outlineAlpha);
    sctx.lineWidth = GLOW_SETTINGS.outlineWidth;
    sctx.beginPath();
    sctx.roundRect(6, 10, 44, 20, 5);
    sctx.fill();
    sctx.stroke();
    this.sprites.signpost = sign;
  }
};
