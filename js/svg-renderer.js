/**
 * Crisp Vector Token & Pictorial Plate Renderer
 * Supports Klauer & Phye (1994, 2008) 3-stage representational progression:
 *   Stage 1: Concrete / Pictorial Objects (ladybugs, flowers, clocks, garments, dominoes)
 *   Stage 2: Everyday Concepts & Numerical Structures
 *   Stage 3: Pure Abstract Geometric & Symbolic Configurations
 */
(function (global) {
  'use strict';

  const PALETTE = {
    red:    { stroke: '#c81e1e', fill: '#ef4444', soft: '#fee2e2', label: '红' },
    blue:   { stroke: '#1d4ed8', fill: '#3b82f6', soft: '#dbeafe', label: '蓝' },
    green:  { stroke: '#047857', fill: '#10b981', soft: '#d1fae5', label: '绿' },
    amber:  { stroke: '#b45309', fill: '#f59e0b', soft: '#fef3c7', label: '黄' },
    purple: { stroke: '#6d28d9', fill: '#8b5cf6', soft: '#ede9fe', label: '紫' },
    slate:  { stroke: '#334155', fill: '#64748b', soft: '#f1f5f9', label: '灰' }
  };

  let patternSeq = 0;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* -------------------- 1. PICTORIAL CONCRETE OBJECTS -------------------- */

  function renderLadybug(spec, size) {
    const c = PALETTE[spec.color || 'red'] || PALETTE.red;
    const spots = Number(spec.spots ?? 4);
    const antenna = spec.antenna || 'curved'; // curved | straight
    // Symmetric spot coordinates for 1..8 spots
    const spotMap = {
      1: [[50, 56]],
      2: [[38, 56], [62, 56]],
      3: [[38, 48], [62, 48], [50, 68]],
      4: [[38, 46], [62, 46], [38, 68], [62, 68]],
      5: [[37, 44], [63, 44], [50, 57], [37, 70], [63, 70]],
      6: [[37, 43], [63, 43], [37, 57], [63, 57], [37, 71], [63, 71]],
      7: [[37, 42], [63, 42], [50, 52], [37, 61], [63, 61], [39, 73], [61, 73]],
      8: [[37, 41], [63, 41], [36, 52], [64, 52], [36, 63], [64, 63], [39, 74], [61, 74]]
    };
    const pts = spotMap[spots] || spotMap[4];
    const spotsSvg = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#1e293b"/>`).join('');
    const antSvg = antenna === 'straight'
      ? `<line x1="44" y1="22" x2="35" y2="10" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
         <line x1="56" y1="22" x2="65" y2="10" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>`
      : `<path d="M44,22 Q36,10 29,14" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
         <path d="M56,22 Q64,10 71,14" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>`;

    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="token-svg" aria-label="瓢虫 ${spots}点">
      ${antSvg}
      <!-- legs -->
      <line x1="28" y1="45" x2="16" y2="40" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="26" y1="58" x2="14" y2="58" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="28" y1="71" x2="16" y2="76" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="72" y1="45" x2="84" y2="40" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="74" y1="58" x2="86" y2="58" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="72" y1="71" x2="84" y2="76" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <!-- head -->
      <ellipse cx="50" cy="27" rx="13" ry="9" fill="#1e293b"/>
      <!-- shell -->
      <ellipse cx="50" cy="58" rx="25" ry="27" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2.5"/>
      <line x1="50" y1="31" x2="50" y2="85" stroke="#1e293b" stroke-width="2.2"/>
      ${spotsSvg}
    </svg>`;
  }

  function renderFlower(spec, size) {
    const c = PALETTE[spec.color || 'red'] || PALETTE.red;
    const petals = Number(spec.petals ?? 5);
    const potted = Boolean(spec.potted);
    const leaves = Number(spec.leaves ?? 1);
    const cx = 50, cy = potted ? 36 : 42, r = 13;
    let petalSvg = '';
    for (let i = 0; i < petals; i++) {
      const ang = (i * 360 / petals) - 90;
      const rad = ang * Math.PI / 180;
      const px = cx + Math.cos(rad) * r;
      const py = cy + Math.sin(rad) * r;
      petalSvg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8.2" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.8"/>`;
    }
    const stemBottom = potted ? 68 : 88;
    const leafLeft = leaves >= 1 ? `<ellipse cx="41" cy="57" rx="8" ry="4" transform="rotate(-25 41 57)" fill="#10b981" stroke="#047857" stroke-width="1.6"/>` : '';
    const leafRight = leaves >= 2 ? `<ellipse cx="59" cy="57" rx="8" ry="4" transform="rotate(25 59 57)" fill="#10b981" stroke="#047857" stroke-width="1.6"/>` : '';
    const potSvg = potted
      ? `<polygon points="34,68 66,68 61,89 39,89" fill="#d97706" stroke="#92400e" stroke-width="2.2"/>
         <rect x="31" y="64" width="38" height="6" rx="2" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/>`
      : '';

    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="token-svg" aria-label="花朵">
      <line x1="50" y1="${cy + 6}" x2="50" y2="${stemBottom}" stroke="#047857" stroke-width="3.2" stroke-linecap="round"/>
      ${leafLeft}${leafRight}
      ${potSvg}
      ${petalSvg}
      <circle cx="${cx}" cy="${cy}" r="7.5" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
    </svg>`;
  }

  function renderClock(spec, size) {
    const c = PALETTE[spec.color || 'blue'] || PALETTE.blue;
    const hour = Number(spec.hour ?? 3); // 0..11 or 1..12
    const minute = Number(spec.minute ?? 0); // 0, 15, 30, 45
    const frame = spec.frame || 'circle'; // circle | square
    const hAng = (((hour % 12) + minute / 60) * 30 - 90) * Math.PI / 180;
    const mAng = (minute * 6 - 90) * Math.PI / 180;
    const hx = 50 + Math.cos(hAng) * 18;
    const hy = 50 + Math.sin(hAng) * 18;
    const mx = 50 + Math.cos(mAng) * 27;
    const my = 50 + Math.sin(mAng) * 27;

    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 - 90) * Math.PI / 180;
      const x1 = 50 + Math.cos(a) * 33;
      const y1 = 50 + Math.sin(a) * 33;
      const x2 = 50 + Math.cos(a) * 37;
      const y2 = 50 + Math.sin(a) * 37;
      ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#475569" stroke-width="${i % 3 === 0 ? 2.4 : 1.3}"/>`;
    }

    const body = frame === 'square'
      ? `<rect x="12" y="12" width="76" height="76" rx="12" fill="${c.soft}" stroke="${c.stroke}" stroke-width="3.2"/>`
      : `<circle cx="50" cy="50" r="39" fill="${c.soft}" stroke="${c.stroke}" stroke-width="3.2"/>`;

    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="token-svg" aria-label="时钟">
      ${body}
      ${ticks}
      <line x1="50" y1="50" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="50" y1="50" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="${c.stroke}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="50" cy="50" r="3.5" fill="#1e293b"/>
    </svg>`;
  }

  function renderHouse(spec, size) {
    const c = PALETTE[spec.color || 'amber'] || PALETTE.amber;
    const roof = spec.roof || 'pointed'; // pointed | flat | dome
    const windows = Number(spec.windows ?? 2); // 1 | 2 | 3
    const chimney = Boolean(spec.chimney);

    const chimneySvg = chimney
      ? `<rect x="65" y="16" width="9" height="18" fill="#78350f" stroke="#451a03" stroke-width="1.8"/>`
      : '';
    let roofSvg = '';
    if (roof === 'pointed') {
      roofSvg = `<polygon points="16,44 50,16 84,44" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2.5"/>`;
    } else if (roof === 'dome') {
      roofSvg = `<path d="M18,44 A32,26 0 0,1 82,44 Z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2.5"/>`;
    } else {
      roofSvg = `<rect x="16" y="33" width="68" height="11" rx="2" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2.5"/>`;
    }

    const winPositions = windows === 1 ? [50] : windows === 2 ? [36, 64] : [30, 50, 70];
    const winSvg = winPositions.map(wx =>
      `<rect x="${wx - 6}" y="52" width="12" height="12" rx="2" fill="#bae6fd" stroke="#0369a1" stroke-width="1.8"/>`
    ).join('');

    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="token-svg" aria-label="房屋">
      ${chimneySvg}
      ${roofSvg}
      <rect x="22" y="44" width="56" height="42" fill="#f8fafc" stroke="#334155" stroke-width="2.4"/>
      ${winSvg}
      <rect x="44" y="70" width="12" height="16" fill="#94a3b8" stroke="#334155" stroke-width="1.8"/>
    </svg>`;
  }

  function renderDomino(spec, size) {
    const top = Number(spec.top ?? 2);
    const bottom = Number(spec.bottom ?? 4);
    const c = PALETTE[spec.color || 'slate'] || PALETTE.slate;
    const pipCoords = {
      0: [],
      1: [[50, 27]],
      2: [[36, 19], [64, 35]],
      3: [[35, 18], [50, 27], [65, 36]],
      4: [[36, 19], [64, 19], [36, 35], [64, 35]],
      5: [[35, 18], [65, 18], [50, 27], [35, 36], [65, 36]],
      6: [[35, 17], [65, 17], [35, 27], [65, 27], [35, 37], [65, 37]]
    };
    const drawPips = (n, offsetY) => (pipCoords[n] || []).map(([x, y]) =>
      `<circle cx="${x}" cy="${y + offsetY}" r="3.8" fill="${c.stroke}"/>`
    ).join('');

    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="token-svg" aria-label="骨牌 ${top}-${bottom}">
      <rect x="22" y="8" width="56" height="84" rx="8" fill="#ffffff" stroke="${c.stroke}" stroke-width="2.8"/>
      <line x1="26" y1="50" x2="74" y2="50" stroke="${c.stroke}" stroke-width="2.2"/>
      ${drawPips(top, 0)}
      ${drawPips(bottom, 44)}
    </svg>`;
  }

  /* -------------------- 2. ABSTRACT GEOMETRIC & SYMBOLIC TOKENS -------------------- */

  function shapePath(shape, cx, cy, r) {
    switch (shape) {
      case 'circle':
        return `<circle cx="${cx}" cy="${cy}" r="${r}"`;
      case 'square':
        return `<rect x="${(cx - r * 0.88).toFixed(1)}" y="${(cy - r * 0.88).toFixed(1)}" width="${(r * 1.76).toFixed(1)}" height="${(r * 1.76).toFixed(1)}" rx="3"`;
      case 'diamond': {
        const pts = [[cx, cy - r * 1.08], [cx + r * 1.02, cy], [cx, cy + r * 1.08], [cx - r * 1.02, cy]];
        return `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}"`;
      }
      case 'triangle': {
        const pts = [[cx, cy - r * 1.08], [cx + r * 1.04, cy + r * 0.82], [cx - r * 1.04, cy + r * 0.82]];
        return `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}"`;
      }
      case 'pentagon':
      case 'hexagon': {
        const sides = shape === 'pentagon' ? 5 : 6;
        const pts = [];
        for (let i = 0; i < sides; i++) {
          const a = (i * 360 / sides - 90) * Math.PI / 180;
          pts.push(`${(cx + Math.cos(a) * r * 1.04).toFixed(1)},${(cy + Math.sin(a) * r * 1.04).toFixed(1)}`);
        }
        return `<polygon points="${pts.join(' ')}"`;
      }
      default:
        return `<circle cx="${cx}" cy="${cy}" r="${r}"`;
    }
  }

  function renderInnerMarker(inner, cx, cy, strokeColor) {
    if (!inner || inner === 'none') return '';
    if (inner === 'dot') {
      return `<circle cx="${cx}" cy="${cy}" r="5.2" fill="#0f172a"/>`;
    }
    if (inner === 'ring') {
      return `<circle cx="${cx}" cy="${cy}" r="6.8" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>`;
    }
    if (inner === 'cross') {
      return `<line x1="${cx - 6}" y1="${cy}" x2="${cx + 6}" y2="${cy}" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
              <line x1="${cx}" y1="${cy - 6}" x2="${cx}" y2="${cy + 6}" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    if (inner === 'bar') {
      return `<line x1="${cx - 7}" y1="${cy}" x2="${cx + 7}" y2="${cy}" stroke="${strokeColor || '#0f172a'}" stroke-width="3" stroke-linecap="round"/>`;
    }
    if (inner === 'star') {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 === 0 ? 7.8 : 3.4;
        const a = (i * 36 - 90) * Math.PI / 180;
        pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(' ')}" fill="#0f172a"/>`;
    }
    return '';
  }

  function renderGeometric(spec, size) {
    const c = PALETTE[spec.color || 'blue'] || PALETTE.blue;
    const shape = spec.shape || 'circle';
    const fillMode = spec.fill || 'solid'; // solid | outline | striped | soft
    const count = Number(spec.count ?? 1);
    const scale = spec.size === 'small' ? 0.68 : spec.size === 'large' ? 1.15 : 0.92;
    const inner = spec.inner || 'none';
    const angle = spec.angle !== undefined ? Number(spec.angle) : null;

    let defs = '';
    let fillAttr = c.fill;
    if (fillMode === 'outline') {
      fillAttr = '#ffffff';
    } else if (fillMode === 'soft') {
      fillAttr = c.soft;
    } else if (fillMode === 'striped') {
      const pid = `pat_${++patternSeq}`;
      defs = `<defs>
        <pattern id="${pid}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill="#ffffff"/>
          <line x1="0" y1="0" x2="0" y2="7" stroke="${c.fill}" stroke-width="4"/>
        </pattern>
      </defs>`;
      fillAttr = `url(#${pid})`;
    }

    const centers = count === 1
      ? [[50, 50, 27 * scale]]
      : count === 2
        ? [[31, 50, 17 * scale], [69, 50, 17 * scale]]
        : [[50, 29, 15 * scale], [31, 67, 15 * scale], [69, 67, 15 * scale]];

    const itemsSvg = centers.map(([cx, cy, r]) => {
      const base = `${shapePath(shape, cx, cy, r)} fill="${fillAttr}" stroke="${c.stroke}" stroke-width="2.8"/>`;
      const mark = renderInnerMarker(inner, cx, cy, '#0f172a');
      return base + mark;
    }).join('');

    const arrowOverlay = angle !== null
      ? `<g transform="rotate(${angle} 50 50)">
           <line x1="50" y1="50" x2="50" y2="18" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>
           <polygon points="50,11 44,21 56,21" fill="#0f172a"/>
         </g>`
      : '';

    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="token-svg" aria-label="几何符号">
      ${defs}
      ${itemsSvg}
      ${arrowOverlay}
    </svg>`;
  }

  /* -------------------- 3. NUMERICAL & VERBAL/CONCEPT CARDS -------------------- */

  function renderToken(token, opts) {
    const options = opts || {};
    const size = options.size || 78;
    if (!token) return `<div class="token-empty">?</div>`;

    if (token.kind === 'ladybug') return renderLadybug(token, size);
    if (token.kind === 'flower') return renderFlower(token, size);
    if (token.kind === 'clock') return renderClock(token, size);
    if (token.kind === 'house') return renderHouse(token, size);
    if (token.kind === 'domino') return renderDomino(token, size);
    if (token.kind === 'geo') return renderGeometric(token, size);

    if (token.kind === 'number') {
      const sub = token.sub ? `<span class="num-sub">${escapeHtml(token.sub)}</span>` : '';
      return `<div class="token-number" style="min-width:${Math.max(58, size * 0.8)}px">
        <span class="num-main">${escapeHtml(token.value)}</span>
        ${sub}
      </div>`;
    }

    if (token.kind === 'pair') {
      return `<div class="token-pair">
        <span class="pair-left">${escapeHtml(token.left)}</span>
        <span class="pair-arrow">→</span>
        <span class="pair-right">${escapeHtml(token.right)}</span>
      </div>`;
    }

    if (token.kind === 'concept') {
      const icon = token.icon ? `<span class="concept-icon">${escapeHtml(token.icon)}</span>` : '';
      const meta = token.meta ? `<span class="concept-meta">${escapeHtml(token.meta)}</span>` : '';
      return `<div class="token-concept">
        ${icon}
        <span class="concept-title">${escapeHtml(token.label)}</span>
        ${meta}
      </div>`;
    }

    return `<div class="token-concept"><span class="concept-title">${escapeHtml(String(token))}</span></div>`;
  }

  global.KPRenderer = {
    PALETTE,
    escapeHtml,
    renderToken
  };
})(typeof window !== 'undefined' ? window : globalThis);
