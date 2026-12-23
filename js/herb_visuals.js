'use strict';

// =========================================================================
// BOTANICAL HERB VISUALS FOR ALL INGREDIENTS (UI SVGs + WORLD CANVAS)
// - Assigns every ingredient in INGREDIENTS a unique colour & one of 12
//   distinct botanical herb silhouettes (sprig, blossom, lotus, fern, root,
//   clover, mushroom, berry, pod, crystal_leaf, bellflower, vine_scale)
// - Replaces plain dots in Satchel, Cauldron, Herb Shop & Recipe Hints
// - Renders each herb's true botanical shape in the world canvas
// Strict Eco/Battery Safe: Cached SVGs, flat fills, strict viewport culling
// =========================================================================

(function initHerbVisuals() {
  const SPEC_CACHE = new Map();
  const SVG_CACHE = new Map();
  const USED_BUCKETS = new Set();

  const SHAPES = [
    'sprig', 'blossom', 'lotus', 'fern', 'root', 'clover',
    'mushroom', 'berry', 'pod', 'crystal_leaf', 'bellflower', 'vine_scale'
  ];

  const STEM_PALETTE = [
    '#3da85c', '#52b86d', '#2e997a', '#6ca844', '#7a63a8',
    '#4d9666', '#8a7346', '#3d998a', '#668f48'
  ];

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
    const clean = String(hex || '#7dff9b').replace('#', '');
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    if (isNaN(n)) return [125, 255, 155];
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
    s = Math.max(28, Math.min(96, s)) / 100;
    l = Math.max(36, Math.min(78, l)) / 100;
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
    const rgb = hexToRgb(baseHex || '#7dff9b');
    const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    if (hsl[1] < 16 || hsl[2] > 88) {
      const h = hashStr(id);
      hsl[0] = (h * 53) % 360;
      hsl[1] = 66 + (h % 24);
      hsl[2] = 64 + (h % 10);
    }
    let candidate = hslToHex(hsl[0], hsl[1], hsl[2]);
    let step = 0;
    while (USED_BUCKETS.has(bucketKey(candidate)) && step < 26) {
      step++;
      const dir = step % 2 === 0 ? 1 : -1;
      candidate = hslToHex(hsl[0] + dir * (10 + step * 7), hsl[1] + (step % 2 ? 8 : -8), hsl[2] + ((step % 3) - 1) * 8);
    }
    USED_BUCKETS.add(bucketKey(candidate));
    return candidate;
  }

  function pickShape(id, name, h) {
    const s = (id + ' ' + name).toLowerCase();
    if (/lotus|bloom/.test(s)) return 'lotus';
    if (/blossom|petal/.test(s) && !/frost/.test(s)) return 'blossom';
    if (/moss|sap/.test(s)) return 'sprig';
    if (/fern|feather|pollen|aurora/.test(s)) return 'fern';
    if (/root|venom|sand/.test(s)) return 'root';
    if (/dew|velvet|frostpetal/.test(s) && !/reverie|aether/.test(s)) return 'clover';
    if (/ash|dust|spore|fung/.test(s) && !/crown/.test(s)) return 'mushroom';
    if (/ember|ruby|plasma|berry/.test(s)) return 'berry';
    if (/seed|honey|amber|crown/.test(s)) return 'pod';
    if (/shard|crystal|glass|metal|gear/.test(s)) return 'crystal_leaf';
    if (/pearl|tear|essence|spring|reverie|aether/.test(s)) return 'bellflower';
    if (/scale|thread|vine/.test(s)) return 'vine_scale';
    return SHAPES[h % SHAPES.length];
  }

  function getIngredient(id) {
    return (typeof INGREDIENTS !== 'undefined' && INGREDIENTS[id]) ? INGREDIENTS[id] : null;
  }

  function buildSpec(ingId) {
    if (SPEC_CACHE.has(ingId)) return SPEC_CACHE.get(ingId);
    const ing = getIngredient(ingId);
    const h = hashStr(ingId);
    const name = (ing && ing.name) || ingId;

    const primary = allocateUniqueColor(ing && ing.color, ingId);
    if (ing) ing.color = primary;

    const rgb = hexToRgb(primary);
    const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    const light = hslToHex(hsl[0] + 10, Math.min(96, hsl[1] + 8), Math.min(84, hsl[2] + 16));
    const dark = hslToHex(hsl[0] - 8, Math.min(92, hsl[1] + 6), Math.max(26, hsl[2] - 18));
    const accent = hslToHex(hsl[0] + (h % 2 === 0 ? 48 : -48), 88, 72);
    const stem = STEM_PALETTE[h % STEM_PALETTE.length];
    const shape = pickShape(ingId, name, h);
    const flip = (h >> 4) % 2 === 1;
    const hasDew = (h >> 2) % 3 === 0;

    const spec = {
      id: ingId,
      primary: primary,
      light: light,
      dark: dark,
      accent: accent,
      stem: stem,
      shape: shape,
      flip: flip,
      hasDew: hasDew,
      seed: h
    };
    SPEC_CACHE.set(ingId, spec);
    return spec;
  }

  function initAllSpecs() {
    if (typeof INGREDIENTS === 'undefined') return;
    const keys = Object.keys(INGREDIENTS);
    for (let i = 0; i < keys.length; i++) buildSpec(keys[i]);
  }

  // -----------------------------------------------------------------------
  // 1. CACHED BOTANICAL HERB SVG GENERATOR (viewBox 0 0 40 40)
  // -----------------------------------------------------------------------
  function createHerbSVG(ingId, size) {
    const px = size || 26;
    const key = ingId + ':' + px;
    if (SVG_CACHE.has(key)) return SVG_CACHE.get(key);

    const sp = buildSpec(ingId);
    const c = sp.primary;
    const lt = sp.light;
    const dk = sp.dark;
    const ac = sp.accent;
    const st = sp.stem;
    let body = '';

    if (sp.shape === 'sprig') {
      body = [
        '<path d="M18 35 Q19 22 22 7" fill="none" stroke="' + st + '" stroke-width="2.4" stroke-linecap="round"/>',
        '<ellipse cx="13" cy="27" rx="7" ry="3.8" transform="rotate(-28 13 27)" fill="' + c + '" stroke="' + dk + '" stroke-width="1"/>',
        '<ellipse cx="26" cy="24" rx="7" ry="3.8" transform="rotate(26 26 24)" fill="' + lt + '" stroke="' + dk + '" stroke-width="1"/>',
        '<ellipse cx="14" cy="17" rx="6.5" ry="3.4" transform="rotate(-32 14 17)" fill="' + lt + '" stroke="' + dk + '" stroke-width="1"/>',
        '<ellipse cx="26" cy="14" rx="6.5" ry="3.4" transform="rotate(28 26 14)" fill="' + c + '" stroke="' + dk + '" stroke-width="1"/>',
        '<ellipse cx="22" cy="7" rx="4.2" ry="6" transform="rotate(10 22 7)" fill="' + lt + '" stroke="' + dk + '" stroke-width="1"/>',
        '<circle cx="17" cy="21" r="1.8" fill="' + ac + '"/><circle cx="24" cy="11" r="1.6" fill="#ffffff"/>'
      ].join('');
    } else if (sp.shape === 'blossom') {
      body = [
        '<path d="M20 36 Q20 28 20 20" fill="none" stroke="' + st + '" stroke-width="2.4" stroke-linecap="round"/>',
        '<ellipse cx="13" cy="30" rx="6.5" ry="3" transform="rotate(-24 13 30)" fill="' + st + '"/>',
        '<ellipse cx="27" cy="30" rx="6.5" ry="3" transform="rotate(24 27 30)" fill="' + st + '"/>',
        '<ellipse cx="20" cy="10" rx="4.5" ry="7.2" fill="' + c + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<ellipse cx="28" cy="15" rx="4.5" ry="7.2" transform="rotate(72 28 15)" fill="' + lt + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<ellipse cx="25" cy="23" rx="4.5" ry="7.2" transform="rotate(144 25 23)" fill="' + c + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<ellipse cx="15" cy="23" rx="4.5" ry="7.2" transform="rotate(-144 15 23)" fill="' + lt + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<ellipse cx="12" cy="15" rx="4.5" ry="7.2" transform="rotate(-72 12 15)" fill="' + c + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<circle cx="20" cy="17.5" r="4.2" fill="' + ac + '" stroke="#ffffff" stroke-width="0.9"/>'
      ].join('');
    } else if (sp.shape === 'lotus') {
      body = [
        '<ellipse cx="20" cy="31" rx="14" ry="4.5" fill="' + st + '" stroke="' + dk + '" stroke-width="1"/>',
        '<path d="M20 29 Q7 24 8 15 Q16 17 20 29 Z" fill="' + dk + '"/>',
        '<path d="M20 29 Q33 24 32 15 Q24 17 20 29 Z" fill="' + dk + '"/>',
        '<path d="M20 29 Q10 19 13 10 Q19 14 20 29 Z" fill="' + c + '" stroke="' + lt + '" stroke-width="0.8"/>',
        '<path d="M20 29 Q30 19 27 10 Q21 14 20 29 Z" fill="' + c + '" stroke="' + lt + '" stroke-width="0.8"/>',
        '<path d="M20 29 Q14 16 20 6 Q26 16 20 29 Z" fill="' + lt + '" stroke="#ffffff" stroke-width="0.9"/>',
        '<circle cx="20" cy="21" r="2.6" fill="' + ac + '"/>'
      ].join('');
    } else if (sp.shape === 'fern') {
      body = [
        '<path d="M13 35 Q15 20 23 11 Q28 7 29 12 Q30 16 25 16" fill="none" stroke="' + st + '" stroke-width="2.4" stroke-linecap="round"/>',
        '<ellipse cx="10" cy="28" rx="5.5" ry="2.4" transform="rotate(-22 10 28)" fill="' + c + '"/>',
        '<ellipse cx="20" cy="27" rx="6" ry="2.5" transform="rotate(18 20 27)" fill="' + lt + '"/>',
        '<ellipse cx="11" cy="21" rx="5.8" ry="2.4" transform="rotate(-26 11 21)" fill="' + lt + '"/>',
        '<ellipse cx="22" cy="21" rx="6" ry="2.4" transform="rotate(14 22 21)" fill="' + c + '"/>',
        '<ellipse cx="15" cy="14" rx="5" ry="2.2" transform="rotate(-32 15 14)" fill="' + c + '"/>',
        '<circle cx="26" cy="13" r="3.4" fill="' + lt + '" stroke="' + dk + '" stroke-width="1"/>',
        '<circle cx="26" cy="13" r="1.4" fill="' + ac + '"/>'
      ].join('');
    } else if (sp.shape === 'root') {
      body = [
        '<path d="M18 14 C13 18 14 27 11 35 M22 14 C27 19 25 27 29 35 M20 16 L20 33" fill="none" stroke="' + c + '" stroke-width="3.2" stroke-linecap="round"/>',
        '<ellipse cx="20" cy="21" rx="6.5" ry="8" fill="' + c + '" stroke="' + dk + '" stroke-width="1.2"/>',
        '<path d="M17 19 L23 20 M16 23 L22 24" stroke="' + dk + '" stroke-width="1.1"/>',
        '<ellipse cx="15" cy="11" rx="5.5" ry="2.8" transform="rotate(-34 15 11)" fill="' + st + '" stroke="' + lt + '" stroke-width="0.8"/>',
        '<ellipse cx="25" cy="11" rx="5.5" ry="2.8" transform="rotate(34 25 11)" fill="' + st + '" stroke="' + lt + '" stroke-width="0.8"/>',
        '<circle cx="20" cy="10" r="2.5" fill="' + ac + '"/>'
      ].join('');
    } else if (sp.shape === 'clover') {
      body = [
        '<path d="M20 36 Q21 28 20 21" fill="none" stroke="' + st + '" stroke-width="2.4" stroke-linecap="round"/>',
        '<circle cx="15" cy="15" r="6.2" fill="' + c + '" stroke="' + dk + '" stroke-width="1"/>',
        '<circle cx="25" cy="15" r="6.2" fill="' + lt + '" stroke="' + dk + '" stroke-width="1"/>',
        '<circle cx="15" cy="23" r="6.2" fill="' + lt + '" stroke="' + dk + '" stroke-width="1"/>',
        '<circle cx="25" cy="23" r="6.2" fill="' + c + '" stroke="' + dk + '" stroke-width="1"/>',
        '<circle cx="20" cy="19" r="3" fill="' + ac + '" stroke="#ffffff" stroke-width="0.8"/>',
        '<circle cx="13" cy="13" r="1.4" fill="#ffffff" opacity="0.85"/>'
      ].join('');
    } else if (sp.shape === 'mushroom') {
      body = [
        '<ellipse cx="20" cy="34" rx="12" ry="3.2" fill="' + st + '"/>',
        '<rect x="16.5" y="20" width="7" height="14" rx="3" fill="#f2e9dc" stroke="' + dk + '" stroke-width="1"/>',
        '<path d="M7 22 C7 10 33 10 33 22 Z" fill="' + c + '" stroke="' + dk + '" stroke-width="1.2"/>',
        '<circle cx="14" cy="16" r="2.4" fill="' + lt + '"/><circle cx="22" cy="13.5" r="2.8" fill="' + ac + '"/><circle cx="27" cy="18" r="2" fill="#ffffff" opacity="0.85"/>',
        '<rect x="27" y="27" width="4" height="7" rx="1.8" fill="#f2e9dc"/>',
        '<path d="M24 28 C24 23 34 23 34 28 Z" fill="' + lt + '" stroke="' + dk + '" stroke-width="0.9"/>'
      ].join('');
    } else if (sp.shape === 'berry') {
      body = [
        '<path d="M10 12 Q20 10 31 15" fill="none" stroke="' + st + '" stroke-width="2.2" stroke-linecap="round"/>',
        '<ellipse cx="14" cy="13" rx="6.5" ry="3.4" transform="rotate(-18 14 13)" fill="' + st + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<ellipse cx="27" cy="14" rx="6.5" ry="3.4" transform="rotate(20 27 14)" fill="' + st + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<circle cx="14" cy="24" r="5.5" fill="' + c + '" stroke="' + dk + '" stroke-width="1.1"/>',
        '<circle cx="26" cy="24" r="5.5" fill="' + lt + '" stroke="' + dk + '" stroke-width="1.1"/>',
        '<circle cx="20" cy="29" r="5.8" fill="' + c + '" stroke="' + dk + '" stroke-width="1.1"/>',
        '<circle cx="12.5" cy="22.2" r="1.6" fill="#ffffff" opacity="0.85"/>',
        '<circle cx="24.5" cy="22.2" r="1.6" fill="#ffffff" opacity="0.85"/>',
        '<circle cx="18.5" cy="27.2" r="1.7" fill="' + ac + '"/>'
      ].join('');
    } else if (sp.shape === 'pod') {
      body = [
        '<path d="M20 36 L20 7" fill="none" stroke="' + st + '" stroke-width="2.4" stroke-linecap="round"/>',
        '<ellipse cx="13" cy="31" rx="6" ry="2.8" transform="rotate(-24 13 31)" fill="' + st + '"/>',
        '<ellipse cx="27" cy="31" rx="6" ry="2.8" transform="rotate(24 27 31)" fill="' + st + '"/>',
        '<ellipse cx="15.5" cy="23" rx="4.2" ry="3" transform="rotate(-20 15.5 23)" fill="' + c + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<ellipse cx="24.5" cy="23" rx="4.2" ry="3" transform="rotate(20 24.5 23)" fill="' + c + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<ellipse cx="16" cy="16" rx="4" ry="2.8" transform="rotate(-20 16 16)" fill="' + lt + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<ellipse cx="24" cy="16" rx="4" ry="2.8" transform="rotate(20 24 16)" fill="' + lt + '" stroke="' + dk + '" stroke-width="0.9"/>',
        '<ellipse cx="20" cy="9.5" rx="3.8" ry="4.5" fill="' + ac + '" stroke="#ffffff" stroke-width="0.8"/>'
      ].join('');
    } else if (sp.shape === 'crystal_leaf') {
      body = [
        '<path d="M20 36 L20 26" stroke="' + st + '" stroke-width="2.4" stroke-linecap="round"/>',
        '<ellipse cx="13" cy="30" rx="6.2" ry="3" transform="rotate(-22 13 30)" fill="' + st + '"/>',
        '<ellipse cx="27" cy="30" rx="6.2" ry="3" transform="rotate(22 27 30)" fill="' + st + '"/>',
        '<polygon points="20,5 28,17 20,29 12,17" fill="' + c + '" stroke="#ffffff" stroke-width="1.1"/>',
        '<polygon points="20,5 28,17 20,29" fill="' + lt + '" opacity="0.65"/>',
        '<polygon points="10,27 14,16 17,27" fill="' + ac + '" stroke="' + dk + '" stroke-width="0.8"/>',
        '<polygon points="30,27 26,16 23,27" fill="' + ac + '" stroke="' + dk + '" stroke-width="0.8"/>'
      ].join('');
    } else if (sp.shape === 'bellflower') {
      body = [
        '<path d="M13 35 Q12 12 24 11 Q28 11 27 16" fill="none" stroke="' + st + '" stroke-width="2.4" stroke-linecap="round"/>',
        '<ellipse cx="16" cy="29" rx="6" ry="3" transform="rotate(24 16 29)" fill="' + st + '"/>',
        '<path d="M21 17 C21 12 31 12 31 17 L34 27 Q26 24 18 27 Z" fill="' + c + '" stroke="' + dk + '" stroke-width="1.1"/>',
        '<path d="M23 16 L26 25" stroke="' + lt + '" stroke-width="1.6" stroke-linecap="round"/>',
        '<circle cx="26" cy="28" r="2.6" fill="' + ac + '" stroke="#ffffff" stroke-width="0.8"/>'
      ].join('');
    } else {
      // vine_scale
      body = [
        '<path d="M11 33 C12 20 26 22 29 9" fill="none" stroke="' + st + '" stroke-width="2.4" stroke-linecap="round"/>',
        '<path d="M20 7 Q31 15 26 28 Q14 27 12 15 Q16 11 20 7 Z" fill="' + c + '" stroke="' + lt + '" stroke-width="1.1"/>',
        '<path d="M16 25 Q21 18 23 11" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.75"/>',
        '<circle cx="24" cy="16" r="2.2" fill="' + ac + '"/>'
      ].join('');
    }

    const dew = sp.hasDew
      ? '<circle cx="31" cy="10" r="2" fill="#ffffff" opacity="0.82"/>'
      : '';
    const flipWrap = sp.flip
      ? '<g transform="translate(40,0) scale(-1,1)">' + body + '</g>'
      : body;

    const svg = '<svg class="hv-herb-svg" viewBox="0 0 40 40" width="' + px + '" height="' + px + '" aria-hidden="true">' + flipWrap + dew + '</svg>';
    SVG_CACHE.set(key, svg);
    return svg;
  }

  // -----------------------------------------------------------------------
  // 2. CANVAS WORLD BOTANICAL HERB RENDERER (Strict Eco Flat Draws)
  // -----------------------------------------------------------------------
  function drawWorldHerb(ctx, x, y, ingId, t, phase, isLow) {
    const sp = buildSpec(ingId);
    const sway = Math.sin(t * 2.4 + (phase || 0)) * 0.1;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    if (sp.flip) ctx.scale(-1, 1);

    // Subtle Eco-friendly soft halo ring behind herb
    ctx.fillStyle = sp.primary;
    ctx.globalAlpha = isLow ? 0.14 : 0.20;
    ctx.beginPath();
    ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    const c = sp.primary;
    const lt = sp.light;
    const dk = sp.dark;
    const ac = sp.accent;
    const st = sp.stem;

    if (sp.shape === 'sprig') {
      ctx.strokeStyle = st; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-2, 12); ctx.quadraticCurveTo(0, 0, 2, -11); ctx.stroke();
      ctx.fillStyle = c; ctx.strokeStyle = dk; ctx.lineWidth = 1;
      [[-6, 5, -0.5], [6, 3, 0.5], [-5, -3, -0.55], [5, -5, 0.5]].forEach(function (lf) {
        ctx.beginPath(); ctx.ellipse(lf[0], lf[1], 5.5, 2.8, lf[2], 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = lt;
      ctx.beginPath(); ctx.ellipse(2, -10, 3.2, 4.8, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.arc(0, 1, 1.8, 0, Math.PI * 2); ctx.fill();
    } else if (sp.shape === 'blossom') {
      ctx.strokeStyle = st; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 0); ctx.stroke();
      ctx.fillStyle = st;
      ctx.beginPath(); ctx.ellipse(-5, 8, 5, 2.2, -0.4, 0, Math.PI * 2); ctx.ellipse(5, 8, 5, 2.2, 0.4, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI * 0.5;
        ctx.fillStyle = i % 2 === 0 ? c : lt;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 6, -2 + Math.sin(a) * 6, 4.8, 3, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.arc(0, -2, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (sp.shape === 'lotus') {
      ctx.fillStyle = st;
      ctx.beginPath(); ctx.ellipse(0, 9, 11, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dk;
      ctx.beginPath(); ctx.ellipse(-7, 2, 6, 3.2, -0.6, 0, Math.PI * 2); ctx.ellipse(7, 2, 6, 3.2, 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(-4, -1, 5.5, 3, -1.0, 0, Math.PI * 2); ctx.ellipse(4, -1, 5.5, 3, 1.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = lt;
      ctx.beginPath(); ctx.ellipse(0, -3, 3.6, 7.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.arc(0, 2, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (sp.shape === 'fern') {
      ctx.strokeStyle = st; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-5, 11); ctx.quadraticCurveTo(-2, -4, 6, -9); ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(-6, 4, 4.5, 2, -0.4, 0, Math.PI * 2); ctx.ellipse(2, 4, 4.5, 2, 0.3, 0, Math.PI * 2);
      ctx.ellipse(-5, -2, 4.5, 2, -0.5, 0, Math.PI * 2); ctx.ellipse(3, -2, 4.5, 2, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = lt; ctx.strokeStyle = dk; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(6, -7, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (sp.shape === 'root') {
      ctx.strokeStyle = c; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-7, 11); ctx.moveTo(2, 0); ctx.lineTo(7, 11); ctx.moveTo(0, 2); ctx.lineTo(0, 10); ctx.stroke();
      ctx.fillStyle = c; ctx.strokeStyle = dk; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 6.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = st;
      ctx.beginPath(); ctx.ellipse(-4, -8, 4.8, 2.2, -0.6, 0, Math.PI * 2); ctx.ellipse(4, -8, 4.8, 2.2, 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.arc(0, -8, 2, 0, Math.PI * 2); ctx.fill();
    } else if (sp.shape === 'clover') {
      ctx.strokeStyle = st; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 0); ctx.stroke();
      [[-4, -4, c], [4, -4, lt], [-4, 3, lt], [4, 3, c]].forEach(function (lf) {
        ctx.fillStyle = lf[2];
        ctx.beginPath(); ctx.arc(lf[0], lf[1], 4.8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.arc(0, -0.5, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (sp.shape === 'mushroom') {
      ctx.fillStyle = '#f2e9dc';
      ctx.fillRect(-3, 0, 6, 10);
      ctx.fillStyle = c; ctx.strokeStyle = dk; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(0, 1, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.arc(-4, -3, 1.8, 0, Math.PI * 2); ctx.arc(3, -5, 2.1, 0, Math.PI * 2); ctx.fill();
    } else if (sp.shape === 'berry') {
      ctx.fillStyle = st;
      ctx.beginPath(); ctx.ellipse(-5, -6, 5.5, 2.5, -0.35, 0, Math.PI * 2); ctx.ellipse(5, -6, 5.5, 2.5, 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c; ctx.strokeStyle = dk; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(-4.5, 2, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lt;
      ctx.beginPath(); ctx.arc(4.5, 2, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, 6.5, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-5.5, 0.5, 1.2, 0, Math.PI * 2); ctx.arc(3.5, 0.5, 1.2, 0, Math.PI * 2); ctx.fill();
    } else if (sp.shape === 'pod') {
      ctx.strokeStyle = st; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -10); ctx.stroke();
      ctx.fillStyle = st;
      ctx.beginPath(); ctx.ellipse(-5, 8, 4.8, 2, -0.4, 0, Math.PI * 2); ctx.ellipse(5, 8, 4.8, 2, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(-3.5, 2, 3.2, 2.2, -0.3, 0, Math.PI * 2); ctx.ellipse(3.5, 2, 3.2, 2.2, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = lt;
      ctx.beginPath(); ctx.ellipse(-3, -3.5, 3, 2, -0.3, 0, Math.PI * 2); ctx.ellipse(3, -3.5, 3, 2, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.ellipse(0, -9, 3, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (sp.shape === 'crystal_leaf') {
      ctx.fillStyle = st;
      ctx.beginPath(); ctx.ellipse(-5, 8, 5, 2.2, -0.35, 0, Math.PI * 2); ctx.ellipse(5, 8, 5, 2.2, 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(7, -1); ctx.lineTo(0, 9); ctx.lineTo(-7, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.moveTo(-8, 7); ctx.lineTo(-4, -2); ctx.lineTo(-2, 7); ctx.closePath(); ctx.fill();
    } else if (sp.shape === 'bellflower') {
      ctx.strokeStyle = st; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, 11); ctx.quadraticCurveTo(-6, -10, 4, -8); ctx.stroke();
      ctx.fillStyle = c; ctx.strokeStyle = dk; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(1, -5); ctx.lineTo(9, -5); ctx.lineTo(11, 5); ctx.lineTo(-1, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.arc(5, 6, 2.2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = st; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-7, 10); ctx.quadraticCurveTo(0, 0, 7, -10); ctx.stroke();
      ctx.fillStyle = c; ctx.strokeStyle = lt; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 9.5, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.arc(2, -2, 2, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // 3. UI DECORATORS (Satchel Herbs, Cauldron Buttons/Slots, Herb Shop, Hints)
  // -----------------------------------------------------------------------
  function ensureStyles() {
    if (document.getElementById('herb-visuals-style')) return;
    const st = document.createElement('style');
    st.id = 'herb-visuals-style';
    st.textContent = [
      '.hv-herb-svg { display: inline-block; vertical-align: middle; flex-shrink: 0; }',
      '.hv-pill-wrap { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }',
      '.hv-shop-slot {',
      '  width: 34px; height: 34px; border-radius: 9px;',
      '  display: inline-flex; align-items: center; justify-content: center;',
      '  background: rgba(11, 8, 30, 0.72); border: 1px solid rgba(160, 235, 190, 0.25);',
      '  flex-shrink: 0;',
      '}',
      '.hv-hint-herbs { display: inline-flex; align-items: center; gap: 3px; vertical-align: middle; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function findIngByName(text) {
    if (typeof INGREDIENTS === 'undefined' || !text) return null;
    const keys = Object.keys(INGREDIENTS);
    // Match longest ingredient name first to avoid substring collisions
    let best = null;
    for (let i = 0; i < keys.length; i++) {
      const ing = INGREDIENTS[keys[i]];
      if (ing && ing.name && text.includes(ing.name)) {
        if (!best || ing.name.length > best.name.length) best = ing;
      }
    }
    return best;
  }

  let isDecorating = false;

  function decorateHerbUI() {
    if (isDecorating) return;
    const overlay = document.getElementById('potion-overlay');
    const body = document.getElementById('potion-modal-body');
    if (!overlay || !overlay.classList.contains('active') || !body) return;

    ensureStyles();
    initAllSpecs();
    isDecorating = true;

    try {
      // A. Cauldron "Tap Ingredients to Add" buttons
      body.querySelectorAll('[data-add-ing]').forEach(function (btn) {
        if (btn.dataset.hvDone) return;
        const id = btn.getAttribute('data-add-ing');
        if (!getIngredient(id)) return;
        btn.dataset.hvDone = '1';
        const dot = btn.querySelector('.dot-swatch');
        if (dot) {
          dot.outerHTML = createHerbSVG(id, 22);
        } else if (btn.firstElementChild) {
          btn.firstElementChild.insertAdjacentHTML('afterbegin', createHerbSVG(id, 22) + ' ');
        }
      });

      // B. Cauldron Filled Slots
      body.querySelectorAll('.brew-slot.filled').forEach(function (slot) {
        if (slot.dataset.hvDone) return;
        const ing = findIngByName(slot.textContent || '');
        if (!ing) return;
        slot.dataset.hvDone = '1';
        const dot = slot.querySelector('.dot-swatch');
        if (dot) dot.outerHTML = createHerbSVG(ing.id, 22);
      });

      // C. Witch Morwenna's Herb Shop cards
      body.querySelectorAll('[data-buy-ing]').forEach(function (btn) {
        const card = btn.closest('.item-card');
        if (!card || card.dataset.hvDone) return;
        const id = btn.getAttribute('data-buy-ing');
        if (!getIngredient(id)) return;
        card.dataset.hvDone = '1';
        const dot = card.querySelector('.dot-swatch');
        if (dot) dot.style.display = 'none';
        const first = card.firstElementChild;
        if (first) {
          const slot = document.createElement('div');
          slot.className = 'hv-shop-slot';
          slot.innerHTML = createHerbSVG(id, 28);
          card.insertBefore(slot, first);
        }
      });

      // D. Satchel "Gathered Ingredients" grid cards
      body.querySelectorAll('.ing-grid .item-card').forEach(function (card) {
        if (card.dataset.hvDone) return;
        const ing = findIngByName(card.textContent || '');
        if (!ing) return;
        card.dataset.hvDone = '1';
        const dot = card.querySelector('.dot-swatch');
        if (dot) {
          dot.outerHTML = createHerbSVG(ing.id, 24);
        } else if (card.firstElementChild) {
          card.firstElementChild.insertAdjacentHTML('afterbegin', createHerbSVG(ing.id, 24) + ' ');
        }
      });

      // E. Locked Recipe Hints ("Hint: [dot] + [dot] (2 herbs)")
      body.querySelectorAll('[data-learn-rec]').forEach(function (btn) {
        const card = btn.closest('.item-card');
        if (!card || card.dataset.hvHintDone) return;
        const recId = btn.getAttribute('data-learn-rec');
        if (typeof POTION_RECIPES === 'undefined') return;
        const rec = POTION_RECIPES.find(function (r) { return r.id === recId; });
        if (!rec || !Array.isArray(rec.ingredients)) return;
        const dots = card.querySelectorAll('.dot-swatch');
        // Replace hint dots (skip any hidden title dot)
        const visibleDots = Array.from(dots).filter(function (d) { return d.style.display !== 'none'; });
        if (visibleDots.length >= rec.ingredients.length) {
          card.dataset.hvHintDone = '1';
          const offset = visibleDots.length - rec.ingredients.length;
          for (let i = 0; i < rec.ingredients.length; i++) {
            const ingId = rec.ingredients[i];
            if (getIngredient(ingId)) {
              visibleDots[offset + i].outerHTML = createHerbSVG(ingId, 18);
            }
          }
        }
      });
    } finally {
      isDecorating = false;
    }
  }

  function bindObservers() {
    initAllSpecs();
    if (typeof MutationObserver === 'undefined') return;
    const pBody = document.getElementById('potion-modal-body');
    const pOver = document.getElementById('potion-overlay');
    /* freeze-fix-v1 */
    let hRaf = 0, hObs = null;
    function schedHerb() {
      if (hRaf) return;
      hRaf = requestAnimationFrame(function () {
        hRaf = 0;
        if (hObs) hObs.disconnect();
        decorateHerbUI();
        if (hObs && pBody) hObs.observe(pBody, { childList: true, subtree: true });
      });
    }
    if (pBody && !pBody.dataset.hvObs) {
      pBody.dataset.hvObs = '1';
      hObs = new MutationObserver(schedHerb);
      hObs.observe(pBody, { childList: true, subtree: true });
    }
    if (pOver && !pOver.dataset.hvObs) {
      pOver.dataset.hvObs = '1';
      new MutationObserver(schedHerb).observe(pOver, { attributes: true, attributeFilter: ['class'] });
    }
  }

  // -----------------------------------------------------------------------
  // 4. REPLACE FALLBACK WORLD DIAMONDS WITH BOTANICAL HERBS (Zero game.js edit)
  // -----------------------------------------------------------------------
  if (typeof Game !== 'undefined' && Game.prototype && typeof Game.prototype.render === 'function') {
    const origRender = Game.prototype.render;
    Game.prototype.render = function () {
      const hiddenHerbs = [];
      if (Array.isArray(this.collectibles)) {
        for (let i = 0; i < this.collectibles.length; i++) {
          const c = this.collectibles[i];
          if (c && !c.collected && c.kind === 'ingredient') {
            c.collected = true;
            hiddenHerbs.push(c);
          }
        }
      }
      this._hvWorldHerbs = hiddenHerbs;
      try {
        return origRender.apply(this, arguments);
      } finally {
        for (let i = 0; i < hiddenHerbs.length; i++) hiddenHerbs[i].collected = false;
        this._hvWorldHerbs = null;
      }
    };
  }

  if (window.BiomeVariety) {
    const origDrawWorld = window.BiomeVariety.drawWorld;
    window.BiomeVariety.drawWorld = function (g, ctx, t) {
      if (g && Array.isArray(g._hvWorldHerbs) && g._hvWorldHerbs.length) {
        const camX = g.camera ? g.camera.x : 0;
        const viewL = camX - 160;
        const viewR = camX + (g.viewW || 1280) + 160;
        const isLow = !!g.graphicsLow;
        for (let i = 0; i < g._hvWorldHerbs.length; i++) {
          const c = g._hvWorldHerbs[i];
          if (c.x < viewL || c.x > viewR) continue;
          const cy = c.y + Math.sin(t * 2.2 + (c.phase || 0)) * 4;
          drawWorldHerb(ctx, c.x, cy, c.item, t, c.phase || 0, isLow);
        }
      }
      if (origDrawWorld) origDrawWorld.call(this, g, ctx, t);
    };
  }

  window.HerbVisuals = {
    getSpec: buildSpec,
    createHerbSVG: createHerbSVG,
    drawWorldHerb: drawWorldHerb,
    initAll: initAllSpecs,
    decorate: decorateHerbUI
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindObservers);
  } else {
    bindObservers();
  }
  window.addEventListener('load', function () {
    initAllSpecs();
    bindObservers();
  });
})();
