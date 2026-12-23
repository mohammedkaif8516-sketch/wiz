'use strict';

// =========================================================================
// CHEMISTRY LAB ROUND-BOTTOM FLASK VISUALS FOR ALL POTIONS
// - Assigns every potion a unique primary/secondary solution colour &
//   distinct lab round-bottom flask silhouette, stopper & solution texture
// - Renders cached flat-vector SVG flasks across Satchel, Recipes, Cauldron,
//   Mixing Bowl chips, and Hatchery, plus canvas tilted pouring flasks
// Strict Eco/Battery Safe: Cached SVGs, zero blur filters, zero shadowBlur
// =========================================================================

(function initPotionFlaskVisuals() {
  const SPEC_CACHE = new Map();
  const SVG_CACHE = new Map();
  const USED_BUCKETS = new Set();

  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#7cf7ff').replace('#', '');
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    if (isNaN(n)) return [124, 247, 255];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHex(r, g, b) {
    const to2 = function (v) {
      return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    };
    return '#' + to2(r) + to2(g) + to2(b);
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) * 0.5;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h * 360, s * 100, l * 100];
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = Math.max(22, Math.min(96, s)) / 100;
    l = Math.max(32, Math.min(78, l)) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c * 0.5;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  }

  function bucketKey(hex) {
    const rgb = hexToRgb(hex);
    return Math.round(rgb[0] / 14) + ':' + Math.round(rgb[1] / 14) + ':' + Math.round(rgb[2] / 14);
  }

  function allocateUniqueColor(baseHex, id) {
    const rgb = hexToRgb(baseHex || '#7cf7ff');
    const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    // Pure white/grey potions get a tinted pearlescent hue from their ID hash
    if (hsl[1] < 14 || hsl[2] > 88) {
      const h = hashStr(id);
      hsl[0] = (h * 47) % 360;
      hsl[1] = 62 + (h % 26);
      hsl[2] = 66 + (h % 10);
    }

    let candidate = hslToHex(hsl[0], hsl[1], hsl[2]);
    let step = 0;
    while (USED_BUCKETS.has(bucketKey(candidate)) && step < 24) {
      step++;
      const dir = step % 2 === 0 ? 1 : -1;
      const dh = dir * (9 + step * 7);
      const dl = ((step % 3) - 1) * 9;
      const ds = ((step % 2) ? 8 : -10);
      candidate = hslToHex(hsl[0] + dh, hsl[1] + ds, hsl[2] + dl);
    }
    USED_BUCKETS.add(bucketKey(candidate));
    return candidate;
  }

  function deriveSecondaryColor(rec, primaryHex, hash) {
    if (rec && Array.isArray(rec.ingredients) && typeof INGREDIENTS !== 'undefined') {
      for (let i = rec.ingredients.length - 1; i >= 0; i--) {
        const ing = INGREDIENTS[rec.ingredients[i]];
        if (ing && ing.color && bucketKey(ing.color) !== bucketKey(primaryHex)) {
          return ing.color;
        }
      }
    }
    const rgb = hexToRgb(primaryHex);
    const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    const shift = (hash % 2 === 0 ? 34 : -34);
    return hslToHex(hsl[0] + shift, Math.min(95, hsl[1] + 10), Math.max(36, Math.min(76, hsl[2] + 12)));
  }

  function getRecipe(id) {
    if (typeof POTION_RECIPES === 'undefined') return null;
    for (let i = 0; i < POTION_RECIPES.length; i++) {
      if (POTION_RECIPES[i].id === id) return POTION_RECIPES[i];
    }
    return null;
  }

  function buildSpec(potionId) {
    if (SPEC_CACHE.has(potionId)) return SPEC_CACHE.get(potionId);
    const rec = getRecipe(potionId);
    const h = hashStr(potionId);
    const rawName = ((rec && rec.name) || potionId || '').toLowerCase();
    const ingCount = (rec && Array.isArray(rec.ingredients)) ? rec.ingredients.length : 2;

    const primary = allocateUniqueColor(rec && rec.color, potionId);
    if (rec) rec.color = primary; // Keep recipe color synchronized everywhere
    const secondary = deriveSecondaryColor(rec, primary, h);

    // Light highlight & deeper shade for crisp meniscus & bottom depth
    const pRgb = hexToRgb(primary);
    const pHsl = rgbToHsl(pRgb[0], pRgb[1], pRgb[2]);
    const meniscus = hslToHex(pHsl[0], Math.min(96, pHsl[1] + 8), Math.min(82, pHsl[2] + 16));
    const deep = hslToHex(pHsl[0], Math.min(92, pHsl[1] + 6), Math.max(24, pHsl[2] - 18));

    // Semantic chemistry flask shape
    let shape = ['florence', 'distill', 'twoneck', 'kjeldahl', 'reagent'][h % 5];
    if (ingCount >= 3 || /elixir|ambrosia|nectar|sovereign|genesis|apex|infinity/.test(rawName)) {
      shape = (h % 2 === 0) ? 'twoneck' : 'distill';
    } else if (/wing|gale|storm|cyclone|aether|feather|speed/.test(rawName)) {
      shape = 'distill';
    } else if (/venom|bile|poison|miasma|plague|ichor|blight|acid/.test(rawName)) {
      shape = (h % 2 === 0) ? 'florence' : 'twoneck';
    } else if (/tea|brew|healing|glow|lullaby/.test(rawName)) {
      shape = (h % 2 === 0) ? 'florence' : 'reagent';
    }

    // Semantic solution appearance inside bulb
    let texture = ['bubbles', 'layered', 'swirl', 'crystals', 'fumes'][h % 5];
    if (/venom|bile|poison|miasma|plague|ichor|blight|acid|magma|caldera|obsidian/.test(rawName)) {
      texture = 'fumes';
    } else if (/prism|crystal|frost|boreal|rime|star|astral|zenith|lock/.test(rawName)) {
      texture = 'crystals';
    } else if (ingCount >= 3 || /elixir|ambrosia|nectar|eclipse|horizon/.test(rawName)) {
      texture = 'layered';
    } else if (/wing|storm|cyclone|chrono|dream|mirage|void|nebula/.test(rawName)) {
      texture = 'swirl';
    } else if (/tea|brew|healing|tonic|draft|draught/.test(rawName)) {
      texture = 'bubbles';
    }

    // Stopper / top finish
    let stopper = ['cork', 'glass', 'wax', 'open', 'clamp'][(h >> 3) % 5];
    if (texture === 'fumes') stopper = 'open';
    else if (shape === 'twoneck') stopper = 'glass';
    else if (/tea|healing|brew/.test(rawName)) stopper = 'cork';

    const fill = 0.56 + ((h % 5) * 0.06); // 56% to 80% full
    const hasTicks = shape === 'distill' || shape === 'reagent' || (h % 3 === 0);

    const spec = {
      id: potionId,
      primary: primary,
      secondary: secondary,
      meniscus: meniscus,
      deep: deep,
      shape: shape,
      texture: texture,
      stopper: stopper,
      fill: fill,
      hasTicks: hasTicks,
      seed: h
    };
    SPEC_CACHE.set(potionId, spec);
    return spec;
  }

  function initAllRecipeSpecs() {
    if (typeof POTION_RECIPES === 'undefined') return;
    for (let i = 0; i < POTION_RECIPES.length; i++) {
      buildSpec(POTION_RECIPES[i].id);
    }
  }

  // -----------------------------------------------------------------------
  // 1. CACHED INLINE SVG ROUND-BOTTOM CHEMISTRY FLASK GENERATOR
  // -----------------------------------------------------------------------
  function createFlaskSVG(potionId, size, locked) {
    const px = size || 38;
    const cacheKey = potionId + ':' + px + ':' + (locked ? 'L' : 'O');
    if (SVG_CACHE.has(cacheKey)) return SVG_CACHE.get(cacheKey);

    const sp = buildSpec(potionId);
    const uid = 'pf_' + (sp.seed.toString(36)) + '_' + px + (locked ? 'l' : 'o');

    const colMain = locked ? '#3c345e' : sp.primary;
    const colSec = locked ? '#594e85' : sp.secondary;
    const colMen = locked ? '#6b6199' : sp.meniscus;
    const colDeep = locked ? '#251e42' : sp.deep;

    // Bulb geometry per chemistry flask silhouette (viewBox 0 0 48 56)
    const cx = 24;
    const cy = sp.shape === 'kjeldahl' ? 37 : 36;
    const rx = sp.shape === 'reagent' ? 16.5 : sp.shape === 'kjeldahl' ? 14.5 : 15.5;
    const ry = sp.shape === 'kjeldahl' ? 15.5 : 15;
    const neckTop = sp.shape === 'distill' ? 7 : 10;
    const neckHalfW = sp.shape === 'reagent' ? 5.8 : sp.shape === 'distill' ? 3.8 : 4.5;
    const neckJoinY = cy - ry + 2.5;

    // Liquid surface Y based on fill level
    const liqY = (cy + ry) - (ry * 2 * sp.fill);
    const liqH = (cy + ry + 2) - liqY;

    // Build interior solution details (flat vector shapes, Eco-safe)
    let interior = '';
    // Base solution fill
    interior += '<rect x="4" y="' + liqY.toFixed(1) + '" width="40" height="' + liqH.toFixed(1) + '" fill="' + colMain + '"/>';
    // Subtle lower depth band
    interior += '<rect x="4" y="' + (cy + ry * 0.42).toFixed(1) + '" width="40" height="14" fill="' + colDeep + '" opacity="0.52"/>';

    if (sp.texture === 'layered') {
      const splitY = liqY + liqH * 0.45;
      interior += '<rect x="4" y="' + splitY.toFixed(1) + '" width="40" height="' + (liqH * 0.6).toFixed(1) + '" fill="' + colSec + '" opacity="0.88"/>';
      interior += '<ellipse cx="' + cx + '" cy="' + splitY.toFixed(1) + '" rx="' + (rx - 1) + '" ry="2.2" fill="#ffffff" opacity="0.35"/>';
    } else if (sp.texture === 'swirl') {
      interior += '<path d="M8 ' + (liqY + 7).toFixed(1) + ' Q24 ' + (liqY + 14).toFixed(1) + ' 40 ' + (liqY + 4).toFixed(1) + ' L40 ' + (liqY + 11).toFixed(1) + ' Q24 ' + (liqY + 21).toFixed(1) + ' 8 ' + (liqY + 13).toFixed(1) + ' Z" fill="' + colSec + '" opacity="0.72"/>';
      interior += '<circle cx="19" cy="' + (cy + 4) + '" r="1.8" fill="#ffffff" opacity="0.75"/>';
      interior += '<circle cx="30" cy="' + (cy + 1) + '" r="1.4" fill="#ffffff" opacity="0.65"/>';
    } else if (sp.texture === 'crystals') {
      interior += '<polygon points="15,49 18,41 21,49" fill="' + colSec + '" stroke="#ffffff" stroke-width="0.7"/>';
      interior += '<polygon points="22,50 26,39 30,50" fill="' + colMen + '" stroke="#ffffff" stroke-width="0.8"/>';
      interior += '<polygon points="29,49 32,43 35,49" fill="' + colSec + '" stroke="#ffffff" stroke-width="0.7"/>';
    } else if (sp.texture === 'bubbles' || sp.texture === 'fumes') {
      interior += '<circle cx="18" cy="' + (cy + 5) + '" r="2.3" fill="' + colSec + '" stroke="#ffffff" stroke-width="0.7"/>';
      interior += '<circle cx="27" cy="' + (cy + 8) + '" r="1.8" fill="' + colMen + '" stroke="#ffffff" stroke-width="0.6"/>';
      interior += '<circle cx="29" cy="' + (liqY + 5).toFixed(1) + '" r="2.1" fill="#ffffff" opacity="0.72"/>';
      interior += '<circle cx="21" cy="' + (liqY + 7).toFixed(1) + '" r="1.3" fill="#ffffff" opacity="0.8"/>';
    }

    // Bright curved liquid meniscus at surface
    interior += '<ellipse cx="' + cx + '" cy="' + liqY.toFixed(1) + '" rx="' + (rx - 0.5) + '" ry="2.6" fill="' + colMen + '"/>';
    interior += '<ellipse cx="' + (cx - 2) + '" cy="' + (liqY - 0.4).toFixed(1) + '" rx="' + (rx * 0.55).toFixed(1) + '" ry="1.1" fill="#ffffff" opacity="0.55"/>';

    // Optional side neck for two-neck boiling flask
    let extraGlass = '';
    if (sp.shape === 'twoneck') {
      extraGlass += '<path d="M33 25 L39 17 L43 20 L37 29 Z" fill="rgba(215, 240, 255, 0.16)" stroke="#d8f0ff" stroke-width="1.4" stroke-linejoin="round"/>';
      extraGlass += '<line x1="38.5" y1="16.5" x2="43.5" y2="20.2" stroke="#ffd54a" stroke-width="2" stroke-linecap="round"/>';
    }

    // Stopper or rising chemistry fumes at top of neck
    let topPiece = '';
    if (sp.stopper === 'cork') {
      topPiece = '<rect x="' + (cx - neckHalfW + 0.8) + '" y="' + (neckTop - 4.5) + '" width="' + (neckHalfW * 2 - 1.6) + '" height="5.5" rx="1.5" fill="#b87c4b" stroke="#6b4222" stroke-width="1"/>';
    } else if (sp.stopper === 'glass') {
      topPiece = '<polygon points="' + cx + ',' + (neckTop - 6.5) + ' ' + (cx + 4.5) + ',' + (neckTop - 2.5) + ' ' + cx + ',' + (neckTop + 0.5) + ' ' + (cx - 4.5) + ',' + (neckTop - 2.5) + '" fill="#d8f4ff" stroke="#ffffff" stroke-width="1"/>';
    } else if (sp.stopper === 'wax') {
      topPiece = '<rect x="' + (cx - neckHalfW) + '" y="' + (neckTop - 3.5) + '" width="' + (neckHalfW * 2) + '" height="5" rx="1.5" fill="' + colSec + '" stroke="#fff3d6" stroke-width="0.9"/>';
    } else if (sp.stopper === 'clamp') {
      topPiece = '<rect x="' + (cx - neckHalfW - 2) + '" y="' + (neckTop + 4) + '" width="' + (neckHalfW * 2 + 4) + '" height="3" rx="1.2" fill="#ffd54a" stroke="#5c3e12" stroke-width="0.8"/>';
    } else if (!locked) {
      // Rising fumes from open boiling/venom neck
      topPiece = '<circle cx="' + (cx - 2) + '" cy="' + (neckTop - 3) + '" r="2.2" fill="' + colSec + '" opacity="0.72"/>'
        + '<circle cx="' + (cx + 3) + '" cy="' + (neckTop - 6) + '" r="2.8" fill="' + colMen + '" opacity="0.58"/>'
        + '<circle cx="' + (cx - 1) + '" cy="' + (neckTop - 8.5) + '" r="1.7" fill="#ffffff" opacity="0.5"/>';
    }

    // Graduated chemistry volume markings on glass
    const ticks = sp.hasTicks
      ? '<line x1="' + (cx + 5) + '" y1="' + (cy - 4) + '" x2="' + (cx + 10) + '" y2="' + (cy - 4) + '" stroke="#ffffff" stroke-width="1" opacity="0.55"/>'
        + '<line x1="' + (cx + 6) + '" y1="' + (cy + 1) + '" x2="' + (cx + 11) + '" y2="' + (cy + 1) + '" stroke="#ffffff" stroke-width="1" opacity="0.55"/>'
        + '<line x1="' + (cx + 5) + '" y1="' + (cy + 6) + '" x2="' + (cx + 9.5) + '" y2="' + (cy + 6) + '" stroke="#ffffff" stroke-width="1" opacity="0.55"/>'
      : '';

    const lockMark = locked
      ? '<text x="24" y="40" text-anchor="middle" font-size="13" font-weight="900" fill="#d8d2ff" font-family="Trebuchet MS,sans-serif">?</text>'
      : '';

    const hPx = Math.round(px * (56 / 48));
    const svg = [
      '<svg class="pf-flask-svg" viewBox="0 0 48 56" width="' + px + '" height="' + hPx + '" aria-hidden="true">',
      '<defs><clipPath id="' + uid + '"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx - 1.2) + '" ry="' + (ry - 1.2) + '"/></clipPath></defs>',
      topPiece,
      extraGlass,
      // Empty glass interior tint
      '<rect x="' + (cx - neckHalfW) + '" y="' + neckTop + '" width="' + (neckHalfW * 2) + '" height="' + (neckJoinY - neckTop + 3).toFixed(1) + '" fill="rgba(210, 238, 255, 0.14)"/>',
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="rgba(18, 16, 46, 0.72)"/>',
      // Clipped chemistry solution inside round-bottom bulb
      '<g clip-path="url(#' + uid + ')">' + interior + '</g>',
      // Glass outline (neck + round bulb)
      '<path d="M' + (cx - neckHalfW) + ' ' + neckTop + ' L' + (cx - neckHalfW) + ' ' + neckJoinY.toFixed(1)
        + ' A' + rx + ' ' + ry + ' 0 1 0 ' + (cx + neckHalfW) + ' ' + neckJoinY.toFixed(1)
        + ' L' + (cx + neckHalfW) + ' ' + neckTop + '" fill="none" stroke="#d8f2ff" stroke-width="1.8" stroke-linejoin="round"/>',
      // Flared glass lab rim lip
      '<rect x="' + (cx - neckHalfW - 2) + '" y="' + (neckTop - 1) + '" width="' + (neckHalfW * 2 + 4) + '" height="3.2" rx="1.6" fill="#e6f7ff" stroke="#7fb4d4" stroke-width="0.7"/>',
      // Crisp curved glass specular reflection on left of bulb
      '<path d="M' + (cx - rx + 4) + ' ' + (cy - 4) + ' Q' + (cx - rx + 3) + ' ' + (cy + 5) + ' ' + (cx - rx + 8.5) + ' ' + (cy + 9) + '" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>',
      '<line x1="' + (cx - neckHalfW + 1.8) + '" y1="' + (neckTop + 4) + '" x2="' + (cx - neckHalfW + 1.8) + '" y2="' + (neckJoinY - 2).toFixed(1) + '" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/>',
      ticks,
      lockMark,
      '</svg>'
    ].join('');

    SVG_CACHE.set(cacheKey, svg);
    return svg;
  }

  // -----------------------------------------------------------------------
  // 2. CANVAS ROUND-BOTTOM FLASK RENDERER (Used for Tilted Bowl Pouring)
  // -----------------------------------------------------------------------
  function drawCanvasFlask(ctx, x, y, scale, tiltRad, potionId, fillFrac, t) {
    const sp = buildSpec(potionId);
    const sc = scale || 1;
    const fill = typeof fillFrac === 'number' ? Math.max(0.15, Math.min(0.9, fillFrac)) : sp.fill;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tiltRad || 0);
    ctx.scale(sc, sc);

    // Bulb background
    ctx.fillStyle = 'rgba(18, 16, 46, 0.78)';
    ctx.beginPath();
    ctx.arc(0, 6, 13, 0, Math.PI * 2);
    ctx.fill();

    // Clipped solution inside bulb
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 6, 11.6, 0, Math.PI * 2);
    ctx.clip();
    const topY = 18 - fill * 24;
    ctx.fillStyle = sp.primary;
    ctx.fillRect(-14, topY, 28, 26);
    if (sp.texture === 'layered' || sp.texture === 'swirl') {
      ctx.fillStyle = sp.secondary;
      ctx.fillRect(-14, topY + 7, 28, 16);
    }
    ctx.fillStyle = sp.meniscus;
    ctx.fillRect(-14, topY, 28, 2.5);
    // Tiny bubble inside pouring flask
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-3, topY + 6 + Math.sin((t || 0) * 6) * 1.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Glass neck + bulb outline
    ctx.strokeStyle = '#dff5ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, -18);
    ctx.lineTo(-4, -6);
    ctx.arc(0, 6, 13, -Math.PI * 0.62, Math.PI * 1.62, true);
    ctx.lineTo(4, -18);
    ctx.stroke();

    // Rim lip
    ctx.fillStyle = '#e8f8ff';
    ctx.fillRect(-6, -19.5, 12, 2.8);

    // Specular glass highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 6, 9.5, Math.PI * 0.78, Math.PI * 1.24);
    ctx.stroke();

    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // 3. DOM DECORATORS (Satchel, Recipes, Cauldron Preview, Hatchery)
  // -----------------------------------------------------------------------
  function ensureStyles() {
    if (document.getElementById('potion-flask-style')) return;
    const st = document.createElement('style');
    st.id = 'potion-flask-style';
    st.textContent = [
      '.pf-flask-svg { display: inline-block; vertical-align: middle; flex-shrink: 0; }',
      '.pf-card-head { display: flex; align-items: center; gap: 9px; }',
      '.pf-card-head-body { flex: 1; min-width: 0; }',
      '.pf-flask-slot {',
      '  width: 44px; height: 50px; border-radius: 10px;',
      '  display: flex; align-items: center; justify-content: center;',
      '  background: rgba(11, 8, 30, 0.72); border: 1px solid rgba(216, 242, 255, 0.22);',
      '  flex-shrink: 0;',
      '}',
      '.pf-cauldron-preview {',
      '  display: inline-flex; align-items: center; gap: 6px; margin-bottom: 6px;',
      '  padding: 3px 9px; border-radius: 999px; background: rgba(18, 14, 44, 0.9);',
      '  border: 1px solid rgba(255, 213, 74, 0.45); font-size: 11px; font-weight: 800; color: #fff6cc;',
      '}',
      '.pf-inline-wrap { display: inline-flex; align-items: center; gap: 4px; vertical-align: middle; }',
      'body.is-touch .pf-flask-slot { width: 38px; height: 44px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  let isDecorating = false;

  function findRecipeByNameInText(txt) {
    if (typeof POTION_RECIPES === 'undefined' || !txt) return null;
    for (let i = 0; i < POTION_RECIPES.length; i++) {
      if (txt.includes(POTION_RECIPES[i].name)) return POTION_RECIPES[i];
    }
    return null;
  }

  function decoratePotionModal() {
    if (isDecorating) return;
    const overlay = document.getElementById('potion-overlay');
    const body = document.getElementById('potion-modal-body');
    if (!overlay || !overlay.classList.contains('active') || !body) return;

    ensureStyles();
    initAllRecipeSpecs();
    isDecorating = true;
    try {
      // A. Satchel & Recipe cards
      const cards = body.querySelectorAll('.item-card, .po-card, .potion-card');
      cards.forEach(function (card) {
        if (card.dataset.pfFlaskDone) return;

        // Identify potion ID via buttons first, fallback to recipe name match
        const drinkBtn = card.querySelector('[data-drink], [data-drink-potion]');
        const recBtn = card.querySelector('[data-load-rec], [data-learn-rec]');
        let pid = null;
        let locked = false;

        if (drinkBtn) {
          pid = drinkBtn.getAttribute('data-drink') || drinkBtn.getAttribute('data-drink-potion');
        } else if (recBtn) {
          pid = recBtn.getAttribute('data-load-rec') || recBtn.getAttribute('data-learn-rec');
          locked = recBtn.hasAttribute('data-learn-rec');
        } else {
          // Match by title text for locked/known recipe cards without action buttons
          const titleEl = card.querySelector('.item-title, .po-name, strong');
          if (titleEl) {
            const matched = findRecipeByNameInText(titleEl.textContent || '');
            if (matched) {
              pid = matched.id;
              locked = /locked/i.test(card.textContent || '');
            }
          }
        }

        if (!pid || !getRecipe(pid)) return;
        card.dataset.pfFlaskDone = '1';

        // Remove plain dot swatch inside the title so the lab flask is the hero icon
        const titleEl = card.querySelector('.item-title, .po-head, .po-name');
        if (titleEl) {
          const dot = titleEl.querySelector('.dot-swatch');
          if (dot) dot.style.display = 'none';
        }

        const firstBlock = card.firstElementChild;
        if (firstBlock && !firstBlock.classList.contains('pf-card-head')) {
          const wrap = document.createElement('div');
          wrap.className = 'pf-card-head';
          const slot = document.createElement('div');
          slot.className = 'pf-flask-slot';
          slot.innerHTML = createFlaskSVG(pid, 34, locked);
          const holder = document.createElement('div');
          holder.className = 'pf-card-head-body';

          card.insertBefore(wrap, firstBlock);
          holder.appendChild(firstBlock);
          wrap.appendChild(slot);
          wrap.appendChild(holder);
        }
      });

      // B. Cauldron tab: show flask preview when a known recipe is loaded or brewed
      const brewMsg = body.querySelector('#brew-status-msg');
      if (brewMsg && !body.querySelector('.pf-cauldron-preview')) {
        const matched = findRecipeByNameInText(brewMsg.textContent || '');
        if (matched) {
          const prev = document.createElement('div');
          prev.className = 'pf-cauldron-preview';
          prev.innerHTML = createFlaskSVG(matched.id, 22, false) + '<span>' + matched.name + '</span>';
          brewMsg.parentNode.insertBefore(prev, brewMsg);
        }
      }
    } finally {
      isDecorating = false;
    }
  }

  function decorateHatcheryModal() {
    if (isDecorating) return;
    const overlay = document.getElementById('hatchery-overlay');
    const body = document.getElementById('hatchery-modal-body');
    if (!overlay || !overlay.classList.contains('active') || !body) return;

    ensureStyles();
    initAllRecipeSpecs();
    isDecorating = true;
    try {
      // Hatch button & stage description in Nests tab
      const hatchBtn = body.querySelector('#btn-hatch-egg');
      if (hatchBtn && !hatchBtn.dataset.pfFlaskDone) {
        const matched = findRecipeByNameInText(hatchBtn.textContent || '');
        if (matched) {
          hatchBtn.dataset.pfFlaskDone = '1';
          hatchBtn.innerHTML = '<span class="pf-inline-wrap">' + createFlaskSVG(matched.id, 20, false) + '<span>' + hatchBtn.textContent + '</span></span>';
        }
      }

      // Collection codex cards ("Hatch Potion: X") — only scan when Collection tab is active /* audit-fix-v1 */
      const colTab = document.getElementById('htab-collection');
      if (!colTab || colTab.classList.contains('active')) body.querySelectorAll('.item-card').forEach(function (card) {
        if (card.dataset.pfCodexDone) return;
        card.dataset.pfCodexDone = '1';
        const rows = card.querySelectorAll('div');
        for (let i = 0; i < rows.length; i++) {
          const el = rows[i];
          if (/Hatch Potion:/i.test(el.textContent || '') && el.childElementCount === 0) {
            const matched = findRecipeByNameInText(el.textContent || '');
            if (matched) {
              card.dataset.pfCodexDone = '1';
              el.innerHTML = '<span class="pf-inline-wrap">' + createFlaskSVG(matched.id, 18, false) + '<span>' + el.textContent + '</span></span>';
            }
            break;
          }
        }
      });
    } finally {
      isDecorating = false;
    }
  }

  function bindObservers() {
    initAllRecipeSpecs();
    if (typeof MutationObserver === 'undefined') return;

    const pBody = document.getElementById('potion-modal-body');
    const pOver = document.getElementById('potion-overlay');
    /* freeze-fix-v1 */
    let pRaf = 0, pObs = null;
    function schedPotion() {
      if (pRaf) return;
      pRaf = requestAnimationFrame(function () {
        pRaf = 0;
        if (pObs) pObs.disconnect();
        decoratePotionModal();
        if (pObs && pBody) pObs.observe(pBody, { childList: true, subtree: true });
      });
    }
    if (pBody && !pBody.dataset.pfObs) {
      pBody.dataset.pfObs = '1';
      pObs = new MutationObserver(schedPotion);
      pObs.observe(pBody, { childList: true, subtree: true });
    }
    if (pOver && !pOver.dataset.pfObs) {
      pOver.dataset.pfObs = '1';
      new MutationObserver(schedPotion).observe(pOver, { attributes: true, attributeFilter: ['class'] });
    }

    const hBody = document.getElementById('hatchery-modal-body');
    const hOver = document.getElementById('hatchery-overlay');
    let hRaf = 0, hObs = null;
    function schedHatch() {
      if (hRaf) return;
      hRaf = requestAnimationFrame(function () {
        hRaf = 0;
        if (hObs) hObs.disconnect();
        decorateHatcheryModal();
        if (hObs && hBody) hObs.observe(hBody, { childList: true, subtree: true });
      });
    }
    if (hBody && !hBody.dataset.pfObs) {
      hBody.dataset.pfObs = '1';
      hObs = new MutationObserver(schedHatch);
      hObs.observe(hBody, { childList: true, subtree: true });
    }
    if (hOver && !hOver.dataset.pfObs) {
      hOver.dataset.pfObs = '1';
      new MutationObserver(schedHatch).observe(hOver, { attributes: true, attributeFilter: ['class'] });
    }
  }

  window.PotionFlasks = {
    getSpec: buildSpec,
    createFlaskSVG: createFlaskSVG,
    drawCanvasFlask: drawCanvasFlask,
    initAll: initAllRecipeSpecs,
    decorateAll: function () {
      decoratePotionModal();
      decorateHatcheryModal();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindObservers);
  } else {
    bindObservers();
  }
  window.addEventListener('load', function () {
    initAllRecipeSpecs();
    bindObservers();
  });
})();
