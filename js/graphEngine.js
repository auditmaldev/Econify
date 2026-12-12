/**
 * AP Econ Studio — Reusable SVG Graphing Engine
 * Supports single & side-by-side AP Economics graphs, smooth curves,
 * shaded regions (CS, PS, DWL, Profit/Loss), dashed axis projections,
 * shift arrows, and custom label overrides.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

let axisScaleOverrides = {};
let axisPanHandler = null;
let lastPanelsMeta = [];

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function setAxisScaleOverrides(overrides) {
  axisScaleOverrides = overrides || {};
}

export function setAxisPanHandler(handler) {
  axisPanHandler = typeof handler === 'function' ? handler : null;
}

export function resetLastPanelsMeta() {
  lastPanelsMeta = [];
}

export function getLastPanelsMeta() {
  return lastPanelsMeta;
}

function niceStep(rawStep) {
  if (!Number.isFinite(rawStep) || rawStep <= 0) return 10;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  let nice = 1;
  if (norm <= 1.5) nice = 1;
  else if (norm <= 3) nice = 2;
  else if (norm <= 7) nice = 5;
  else nice = 10;
  return Number((nice * mag).toFixed(6));
}

export function svgEl(tag, attrs = {}, text = null) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) el.setAttribute(k, String(v));
  }
  if (text !== null) el.textContent = text;
  return el;
}

export function getThemeColors() {
  const theme = document.documentElement.getAttribute('data-theme') || 'light';
  const isGold = theme === 'gold';
  const dark = theme === 'dark' || isGold;
  if (isGold) {
    return {
      bg: '#0a0b0e',
      paperMinor: 'rgba(212, 175, 55, 0.065)',
      paperMajor: 'rgba(212, 175, 55, 0.14)',
      grid: '#1d1911',
      axis: '#f5e6c4',
      axisY: '#f5c84c',
      axisYSoft: 'rgba(245, 200, 76, 0.15)',
      axisX: '#34d399',
      axisXSoft: 'rgba(52, 211, 153, 0.14)',
      text: '#fbf5e6',
      muted: '#b8a98a',
      demand: '#60a5fa',
      supply: '#f87171',
      sras: '#f87171',
      lras: '#f5c84c',
      mr: '#22d3ee',
      mc: '#f87171',
      atc: '#c084fc',
      avc: '#fbbf24',
      afc: '#9ca3af',
      green: '#4ade80',
      purple: '#c084fc',
      amber: '#fbbf24',
      teal: '#2dd4bf',
      ghost: '#6b6048',
      csFill: 'rgba(96, 165, 250, 0.18)',
      psFill: 'rgba(248, 113, 113, 0.16)',
      dwlFill: 'rgba(245, 200, 76, 0.28)',
      profitFill: 'rgba(74, 222, 128, 0.22)',
      lossFill: 'rgba(248, 113, 113, 0.22)',
      taxFill: 'rgba(192, 132, 252, 0.22)',
      gapFill: 'rgba(245, 200, 76, 0.22)'
    };
  }
  return {
    bg: dark ? '#0f172a' : '#fbfdff',
    paperMinor: dark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(59, 130, 246, 0.08)',
    paperMajor: dark ? 'rgba(148, 163, 184, 0.17)' : 'rgba(59, 130, 246, 0.17)',
    grid: dark ? '#1e293b' : '#dbeafe',
    axis: dark ? '#e2e8f0' : '#0f172a',
    axisY: dark ? '#60a5fa' : '#1d4ed8',
    axisYSoft: dark ? 'rgba(96, 165, 250, 0.16)' : 'rgba(37, 99, 235, 0.10)',
    axisX: dark ? '#2dd4bf' : '#0f766e',
    axisXSoft: dark ? 'rgba(45, 212, 191, 0.16)' : 'rgba(13, 148, 136, 0.10)',
    text: dark ? '#f8fafc' : '#0f172a',
    muted: dark ? '#94a3b8' : '#475569',
    demand: '#2563eb',
    supply: '#dc2626',
    sras: '#dc2626',
    lras: dark ? '#f8fafc' : '#0f172a',
    mr: '#0891b2',
    mc: '#dc2626',
    atc: '#7c3aed',
    avc: '#d97706',
    afc: '#64748b',
    green: '#16a34a',
    purple: '#9333ea',
    amber: '#d97706',
    teal: '#0d9488',
    ghost: dark ? '#475569' : '#94a3b8',
    csFill: 'rgba(37, 99, 235, 0.18)',
    psFill: 'rgba(220, 38, 38, 0.16)',
    dwlFill: 'rgba(217, 119, 6, 0.28)',
    profitFill: 'rgba(22, 163, 74, 0.22)',
    lossFill: 'rgba(220, 38, 38, 0.22)',
    taxFill: 'rgba(147, 51, 234, 0.22)',
    gapFill: 'rgba(234, 179, 8, 0.20)'
  };
}

/**
 * Numerical root finder for f1(x) = f2(x) on [xMin, xMax]
 */
export function findIntersection(f1, f2, xMin = 0.01, xMax = 100, steps = 200) {
  const diff = (x) => f1(x) - f2(x);
  const dx = (xMax - xMin) / steps;
  let prevX = xMin;
  let prevY = diff(prevX);
  for (let i = 1; i <= steps; i++) {
    const x = xMin + i * dx;
    const y = diff(x);
    if (Number.isFinite(prevY) && Number.isFinite(y) && (prevY === 0 || (prevY < 0 && y > 0) || (prevY > 0 && y < 0))) {
      let lo = prevX;
      let hi = x;
      let fLo = prevY;
      for (let k = 0; k < 28; k++) {
        const mid = (lo + hi) / 2;
        const fMid = diff(mid);
        if (Math.abs(fMid) < 1e-6) return { x: mid, y: f1(mid) };
        if ((fLo < 0 && fMid < 0) || (fLo > 0 && fMid > 0)) {
          lo = mid;
          fLo = fMid;
        } else {
          hi = mid;
        }
      }
      const rx = (lo + hi) / 2;
      return { x: rx, y: f1(rx) };
    }
    prevX = x;
    prevY = y;
  }
  return null;
}

let graphInstanceSeq = 0;

export class EconGraph {
  constructor(width = 760, height = 490) {
    this.width = width;
    this.height = height;
    this.colors = getThemeColors();
    this._panelIndex = 0;
    this._uid = `eg${++graphInstanceSeq}`;
    this.svg = svgEl('svg', {
      viewBox: `0 0 ${width} ${height}`,
      xmlns: SVG_NS,
      role: 'img',
      style: 'touch-action: none;'
    });

    // Defs for graph paper pattern & color-coded arrowheads (scoped per SVG instance)
    const uid = this._uid;
    const defs = svgEl('defs');
    const patMinor = svgEl('pattern', { id: `${uid}-gp-minor`, width: 16, height: 16, patternUnits: 'userSpaceOnUse' });
    patMinor.appendChild(svgEl('path', { d: 'M 16 0 L 0 0 0 16', fill: 'none', stroke: this.colors.paperMinor, 'stroke-width': 1 }));
    defs.appendChild(patMinor);

    const patMajor = svgEl('pattern', { id: `${uid}-gp-major`, width: 80, height: 80, patternUnits: 'userSpaceOnUse' });
    patMajor.appendChild(svgEl('rect', { width: 80, height: 80, fill: `url(#${uid}-gp-minor)` }));
    patMajor.appendChild(svgEl('path', { d: 'M 80 0 L 0 0 0 80', fill: 'none', stroke: this.colors.paperMajor, 'stroke-width': 1.25 }));
    defs.appendChild(patMajor);

    const addMarker = (id, color) => {
      const m = svgEl('marker', {
        id: `${uid}-${id}`,
        viewBox: '0 0 10 10',
        refX: '8',
        refY: '5',
        markerWidth: '6.5',
        markerHeight: '6.5',
        orient: 'auto-start-reverse'
      });
      m.appendChild(svgEl('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: color }));
      defs.appendChild(m);
    };
    addMarker('arrow-axis', this.colors.axis);
    addMarker('arrow-y', this.colors.axisY);
    addMarker('arrow-x', this.colors.axisX);
    addMarker('arrow-accent', this.colors.purple);
    addMarker('arrow-green', this.colors.green);
    addMarker('arrow-red', this.colors.supply);
    addMarker('arrow-blue', this.colors.demand);
    this.svg.appendChild(defs);

    // Graph-paper background rect for clean screen & PNG exports
    this.svg.appendChild(svgEl('rect', {
      x: 0, y: 0, width, height, fill: this.colors.bg
    }));
    this.svg.appendChild(svgEl('rect', {
      x: 0, y: 0, width, height, fill: `url(#${uid}-gp-major)`
    }));
  }

  /**
   * Create a coordinate panel inside the SVG
   */
  addPanel({
    x = null,
    y = 42,
    w = null,
    h = this.height - 94,
    xMin = 0,
    xMax = 100,
    yMin = 0,
    yMax = 100,
    title = '',
    xLabel = 'Quantity',
    yLabel = 'Price',
    showGrid = true,
    showTicks = false,
    tickStepX = 20,
    tickStepY = 20,
    yFormat = (v) => String(v),
    xFormat = (v) => String(v)
  }) {
    const panelIdx = this._panelIndex++;
    const defaultXMin = xMin;
    const defaultXMax = xMax;
    const defaultYMin = yMin;
    const defaultYMax = yMax;
    const defaultTickStepX = tickStepX;
    const defaultTickStepY = tickStepY;
    const defaultShowTicks = showTicks;

    const ov = axisScaleOverrides[panelIdx];
    if (ov) {
      const nextXMin = Number.isFinite(ov.xMin) ? ov.xMin : xMin;
      const nextXMax = Number.isFinite(ov.xMax) ? ov.xMax : xMax;
      if (nextXMax > nextXMin) {
        xMin = nextXMin;
        xMax = nextXMax;
      }
      const nextYMin = Number.isFinite(ov.yMin) ? ov.yMin : yMin;
      const nextYMax = Number.isFinite(ov.yMax) ? ov.yMax : yMax;
      if (nextYMax > nextYMin) {
        yMin = nextYMin;
        yMax = nextYMax;
      }
      if (typeof ov.showTicks === 'boolean') {
        showTicks = ov.showTicks;
      }
      if (Number.isFinite(ov.tickStepX) && ov.tickStepX > 0) {
        tickStepX = Math.max(ov.tickStepX, (xMax - xMin) / 40);
      } else if (xMin !== defaultXMin || xMax !== defaultXMax) {
        tickStepX = niceStep((xMax - xMin) / 5);
      }
      if (Number.isFinite(ov.tickStepY) && ov.tickStepY > 0) {
        tickStepY = Math.max(ov.tickStepY, (yMax - yMin) / 40);
      } else if (yMin !== defaultYMin || yMax !== defaultYMax) {
        tickStepY = niceStep((yMax - yMin) / 5);
      }
    }

    lastPanelsMeta.push({
      index: panelIdx,
      title,
      xLabel,
      yLabel,
      xMin, xMax, yMin, yMax,
      tickStepX, tickStepY, showTicks,
      defaultXMin, defaultXMax, defaultYMin, defaultYMax,
      defaultTickStepX, defaultTickStepY, defaultShowTicks
    });

    const leftPad = x !== null ? x : (showTicks ? 76 : 66);
    const panelW = w !== null ? w : (this.width - leftPad - 40);
    x = leftPad;
    w = panelW;
    const c = this.colors;
    const clipId = `clip-${Math.random().toString(36).slice(2, 8)}`;
    const defs = this.svg.querySelector('defs');
    const clip = svgEl('clipPath', { id: clipId });
    clip.appendChild(svgEl('rect', { x, y, width: w, height: h }));
    defs.appendChild(clip);

    const sx = (vx) => x + ((vx - xMin) / (xMax - xMin)) * w;
    const sy = (vy) => y + h - ((vy - yMin) / (yMax - yMin)) * h;

    const gRoot = svgEl('g');
    const gShade = svgEl('g', { 'clip-path': `url(#${clipId})` });
    const gCurves = svgEl('g', { 'clip-path': `url(#${clipId})` });
    const gOverlay = svgEl('g');

    const safeStepX = Math.max(tickStepX, (xMax - xMin) / 45);
    const safeStepY = Math.max(tickStepY, (yMax - yMin) / 45);
    const cleanNum = (v) => Number(v.toFixed(4));

    // Gridlines
    if (showGrid) {
      const startGx = Math.ceil((xMin + 1e-9) / safeStepX) * safeStepX;
      for (let gx = startGx, guard = 0; gx < xMax - 1e-9 && guard < 50; gx += safeStepX, guard++) {
        gRoot.appendChild(svgEl('line', {
          x1: sx(gx), y1: y, x2: sx(gx), y2: y + h,
          stroke: c.grid, 'stroke-width': 1
        }));
      }
      const startGy = Math.ceil((yMin + 1e-9) / safeStepY) * safeStepY;
      for (let gy = startGy, guard = 0; gy < yMax - 1e-9 && guard < 50; gy += safeStepY, guard++) {
        gRoot.appendChild(svgEl('line', {
          x1: x, y1: sy(gy), x2: x + w, y2: sy(gy),
          stroke: c.grid, 'stroke-width': 1
        }));
      }
    }

    // Ticks (color-coded to match X and Y axes)
    if (showTicks) {
      const startTx = Math.ceil((xMin - 1e-9) / safeStepX) * safeStepX;
      for (let gx = startTx, guard = 0; gx <= xMax + 1e-9 && guard < 50; gx += safeStepX, guard++) {
        const v = cleanNum(gx);
        gRoot.appendChild(svgEl('line', {
          x1: sx(v), y1: y + h, x2: sx(v), y2: y + h + 4,
          stroke: c.axisX, 'stroke-width': 1.4
        }));
        gRoot.appendChild(svgEl('text', {
          x: sx(v), y: y + h + 16,
          fill: c.axisX, 'font-size': 10.5, 'font-weight': 600, 'text-anchor': 'middle', opacity: 0.85
        }, xFormat(v)));
      }
      const startTy = Math.ceil((yMin - 1e-9) / safeStepY) * safeStepY;
      for (let gy = startTy, guard = 0; gy <= yMax + 1e-9 && guard < 50; gy += safeStepY, guard++) {
        const v = cleanNum(gy);
        gRoot.appendChild(svgEl('line', {
          x1: x - 4, y1: sy(v), x2: x, y2: sy(v),
          stroke: c.axisY, 'stroke-width': 1.4
        }));
        gRoot.appendChild(svgEl('text', {
          x: x - 8, y: sy(v) + 4,
          fill: c.axisY, 'font-size': 10.5, 'font-weight': 600, 'text-anchor': 'end', opacity: 0.85
        }, yFormat(v)));
      }
    }

    // Color-Coded Axes (Y-Axis Indigo/Blue, X-Axis Teal/Emerald)
    const yAxisX = xMin < 0 && xMax > 0 ? sx(0) : x;
    const xAxisY = yMin < 0 && yMax > 0 ? sy(0) : y + h;

    const uid = this._uid;
    gRoot.appendChild(svgEl('line', {
      x1: yAxisX, y1: y + h, x2: yAxisX, y2: y - 10,
      stroke: c.axisY, 'stroke-width': 2.6, 'marker-end': `url(#${uid}-arrow-y)`
    }));
    gRoot.appendChild(svgEl('line', {
      x1: x, y1: xAxisY, x2: x + w + 12, y2: xAxisY,
      stroke: c.axisX, 'stroke-width': 2.6, 'marker-end': `url(#${uid}-arrow-x)`
    }));

    // Origin label
    if (xMin === 0 && yMin === 0) {
      gRoot.appendChild(svgEl('text', {
        x: x - 12, y: y + h + 15,
        fill: c.muted, 'font-size': 11.5, 'font-weight': 700, 'text-anchor': 'middle'
      }, '0'));
    }

    // Title (generous spacing above top vertical curve labels)
    if (title) {
      gRoot.appendChild(svgEl('text', {
        x: x + w / 2, y: y - 22,
        fill: c.text, 'font-size': 15.5, 'font-weight': 800, 'text-anchor': 'middle'
      }, title));
    }

    // X-Axis Color-Coded Pill Label
    const xLblY = y + h + (showTicks ? 39 : 35);
    const xPillW = Math.max(96, xLabel.length * 7.6 + 22);
    gRoot.appendChild(svgEl('rect', {
      x: x + w / 2 - xPillW / 2, y: xLblY - 14, width: xPillW, height: 20, rx: 6,
      fill: c.axisXSoft, stroke: c.axisX, 'stroke-width': 1
    }));
    gRoot.appendChild(svgEl('text', {
      x: x + w / 2, y: xLblY,
      fill: c.axisX, 'font-size': 12.5, 'font-weight': 800, 'text-anchor': 'middle'
    }, xLabel));

    // Y-Axis Color-Coded Pill Label (rotated)
    const sampleTickLen = showTicks ? Math.max(String(yFormat(yMin)).length, String(yFormat(yMax)).length) : 0;
    const yLblX = Math.max(14, x - (showTicks ? Math.min(x - 14, 34 + sampleTickLen * 5.2) : 44));
    const yLblY = y + h / 2;
    const yPillW = Math.max(88, yLabel.length * 7.6 + 22);
    const yLblGroup = svgEl('g', { transform: `rotate(-90, ${yLblX}, ${yLblY})` });
    yLblGroup.appendChild(svgEl('rect', {
      x: yLblX - yPillW / 2, y: yLblY - 14, width: yPillW, height: 20, rx: 6,
      fill: c.axisYSoft, stroke: c.axisY, 'stroke-width': 1
    }));
    yLblGroup.appendChild(svgEl('text', {
      x: yLblX, y: yLblY,
      fill: c.axisY, 'font-size': 12.5, 'font-weight': 800, 'text-anchor': 'middle'
    }, yLabel));
    gRoot.appendChild(yLblGroup);

    // Direct pan layer behind curves/points so smart board pens & fingers can drag/pan the graph
    const panRect = svgEl('rect', {
      x, y, width: w, height: h,
      fill: 'transparent',
      class: 'graph-pan-area',
      style: 'cursor: grab; touch-action: none;'
    });
    gRoot.appendChild(gShade);
    gRoot.appendChild(panRect);
    gRoot.appendChild(gCurves);
    gRoot.appendChild(gOverlay);
    this.svg.appendChild(gRoot);

    const crispText = (parent, attrs, text) => {
      parent.appendChild(svgEl('text', {
        'paint-order': 'stroke',
        stroke: c.bg,
        'stroke-width': 5,
        'stroke-linejoin': 'round',
        ...attrs
      }, text));
    };

    // Automatic collision avoidance & right-edge clamping for curve & line labels
    const placedLabels = [];
    const graphWidth = this.width;
    const placeCurveLabel = (lx, ly, text, color, size = 13, anchor = 'start') => {
      let cy = Math.max(y + 15, Math.min(y + h - 8, ly));
      let cx = Math.max(x + 4, Math.min(x + w + 20, lx));
      let finalAnchor = anchor;
      const estW = text.length * (size * 0.62);
      const maxRight = Math.min(graphWidth - 8, x + w + 32);
      if (finalAnchor === 'start' && cx + estW > maxRight) {
        finalAnchor = 'end';
        cx = Math.min(x + w - 6, maxRight);
        if (cy > y + 26) cy -= 7;
      }
      for (let attempt = 0; attempt < 6; attempt++) {
        const hit = placedLabels.find((p) => Math.abs(p.x - cx) < 52 && Math.abs(p.y - cy) < 15);
        if (!hit) break;
        cy = attempt % 2 === 0 ? hit.y - 16 : hit.y + 16;
        cy = Math.max(y + 15, Math.min(y + h - 8, cy));
      }
      placedLabels.push({ x: cx, y: cy });
      crispText(gOverlay, {
        x: cx, y: cy,
        fill: color, 'font-size': size, 'font-weight': 800, 'text-anchor': finalAnchor
      }, text);
    };

    const svgNode = this.svg;
    const invX = (px) => xMin + ((px - x) / w) * (xMax - xMin);
    const invY = (py) => yMin + ((y + h - py) / h) * (yMax - yMin);
    const panCb = axisPanHandler;

    const bindDrag = (el, cursorStyle, onMove, onEnd = null) => {
      const startDrag = (ev) => {
        // Support mouse (primary button), smart board pens (pointerType === 'pen'), and touch
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        ev.preventDefault();
        ev.stopPropagation();
        const activePointerId = ev.pointerId;
        try { el.setPointerCapture(activePointerId); } catch (_) {}
        // Capture CTM inverse once at drag start so re-renders detaching svgNode never freeze dragging
        const ctm = svgNode.getScreenCTM();
        if (!ctm) return;
        const ctmInv = ctm.inverse();
        const coordsFromEvent = (e) => {
          const pt = svgNode.createSVGPoint();
          pt.x = e.clientX;
          pt.y = e.clientY;
          const local = pt.matrixTransform(ctmInv);
          const rawX = invX(local.x);
          const rawY = invY(local.y);
          return {
            vx: Math.max(xMin, Math.min(xMax, rawX)),
            vy: Math.max(yMin, Math.min(yMax, rawY)),
            rawVx: rawX,
            rawVy: rawY
          };
        };
        const start = coordsFromEvent(ev);
        document.body.style.cursor = cursorStyle;
        document.body.style.userSelect = 'none';
        const move = (mEv) => {
          if (mEv.pointerId !== activePointerId) return;
          mEv.preventDefault();
          const cur = coordsFromEvent(mEv);
          onMove(cur, start);
        };
        const end = (eEv) => {
          if (eEv && eEv.pointerId !== activePointerId) return;
          document.body.style.cursor = '';
          document.body.style.userSelect = '';
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', end);
          window.removeEventListener('pointercancel', end);
          if (typeof onEnd === 'function') onEnd();
        };
        window.addEventListener('pointermove', move, { passive: false });
        window.addEventListener('pointerup', end);
        window.addEventListener('pointercancel', end);
      };
      el.addEventListener('pointerdown', startDrag);
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    };

    if (panCb) {
      const startXMin = xMin;
      const startXMax = xMax;
      const startYMin = yMin;
      const startYMax = yMax;
      const round2 = (v) => Math.round(v * 100) / 100;
      bindDrag(panRect, 'grabbing', (cur, start) => {
        const dx = cur.rawVx - start.rawVx;
        const dy = cur.rawVy - start.rawVy;
        if (Math.abs(dx) < 1e-4 && Math.abs(dy) < 1e-4) return;
        panCb(panelIdx, {
          xMin: round2(startXMin - dx),
          xMax: round2(startXMax - dx),
          yMin: round2(startYMin - dy),
          yMax: round2(startYMax - dy)
        }, false);
      }, () => {
        panCb(panelIdx, null, true);
      });
    }

    const panel = {
      x, y, w, h, xMin, xMax, yMin, yMax, sx, sy, c,

      shadePolygon(pts, fill, label = '', labelColor = null) {
        if (!pts || pts.length < 3) return;
        const screenPts = pts.map(([px, py]) => [sx(px), sy(py)]);
        const pointsStr = screenPts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
        gShade.appendChild(svgEl('polygon', { points: pointsStr, fill }));
        if (label) {
          const xs = screenPts.map((p) => p[0]);
          const ys = screenPts.map((p) => p[1]);
          const boxW = Math.max(...xs) - Math.min(...xs);
          const boxH = Math.max(...ys) - Math.min(...ys);
          if (boxW >= 26 && boxH >= 18) {
            const cx = xs.reduce((a, v) => a + v, 0) / xs.length;
            const cy = ys.reduce((a, v) => a + v, 0) / ys.length;
            crispText(gOverlay, {
              x: cx, y: cy + 4,
              fill: labelColor || c.text,
              'font-size': 11.5, 'font-weight': 800, 'text-anchor': 'middle'
            }, label);
          }
        }
      },

      drawFunction(fn, {
        from = xMin,
        to = xMax,
        steps = 120,
        color = c.demand,
        width = 2.8,
        dashed = false,
        label = '',
        labelPos = 'end', // 'end', 'start', or [lx, ly]
        labelDx = 6,
        labelDy = 4,
        draggable = false,
        onDrag = null
      } = {}) {
        const pts = [];
        let lastVisible = null;
        let firstVisible = null;
        for (let i = 0; i <= steps; i++) {
          const vx = from + (i / steps) * (to - from);
          const vy = fn(vx);
          if (!Number.isFinite(vy)) continue;
          pts.push([vx, vy]);
          if (vx >= xMin && vx <= xMax && vy >= yMin && vy <= yMax) {
            if (!firstVisible) firstVisible = [vx, vy];
            lastVisible = [vx, vy];
          }
        }
        if (pts.length < 2) return;
        const d = pts.map(([px, py], idx) => `${idx === 0 ? 'M' : 'L'} ${sx(px).toFixed(1)} ${sy(py).toFixed(1)}`).join(' ');
        const isDrag = Boolean(draggable && typeof onDrag === 'function');
        const curveGroup = svgEl('g', isDrag ? { class: 'draggable-curve', style: 'cursor: grab; touch-action: none;' } : {});
        curveGroup.appendChild(svgEl('path', {
          d,
          fill: 'none',
          stroke: color,
          'stroke-width': width,
          'stroke-dasharray': dashed ? '7,5' : null,
          'stroke-linecap': 'round'
        }));
        if (isDrag) {
          curveGroup.appendChild(svgEl('path', {
            d,
            fill: 'none',
            stroke: 'transparent',
            'stroke-width': 28,
            'stroke-linecap': 'round',
            'pointer-events': 'stroke'
          }));
          bindDrag(curveGroup, 'grabbing', (cur, start) => {
            onDrag(cur.rawVx - start.rawVx, cur.rawVy - start.rawVy, cur.vx, cur.vy);
          });
        }
        gCurves.appendChild(curveGroup);

        if (label) {
          let lx, ly;
          if (Array.isArray(labelPos)) {
            lx = sx(labelPos[0]);
            ly = sy(labelPos[1]);
          } else if (labelPos === 'start' && firstVisible) {
            lx = sx(firstVisible[0]) + labelDx;
            ly = sy(firstVisible[1]) + labelDy;
          } else if (lastVisible) {
            lx = Math.min(x + w - 2, sx(lastVisible[0]) + labelDx);
            ly = Math.max(y + 16, Math.min(y + h - 10, sy(lastVisible[1]) + labelDy));
          }
          if (lx !== undefined) {
            placeCurveLabel(lx, ly, label, color, 13, 'start');
          }
        }
      },

      drawPolyline(pts, { color = c.demand, width = 2.8, dashed = false, label = '', labelDx = 6, labelDy = 4 } = {}) {
        if (!pts || pts.length < 2) return;
        const d = pts.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${sx(px).toFixed(1)} ${sy(py).toFixed(1)}`).join(' ');
        gCurves.appendChild(svgEl('path', {
          d, fill: 'none', stroke: color, 'stroke-width': width,
          'stroke-dasharray': dashed ? '7,5' : null,
          'stroke-linejoin': 'round', 'stroke-linecap': 'round'
        }));
        if (label) {
          const last = pts[pts.length - 1];
          placeCurveLabel(sx(last[0]) + labelDx, sy(last[1]) + labelDy, label, color, 13, 'start');
        }
      },

      drawVertical(vx, { color = c.lras, width = 2.8, dashed = false, label = '', axisLabel = '', draggable = false, onDrag = null } = {}) {
        const px = sx(vx);
        const isDrag = Boolean(draggable && typeof onDrag === 'function');
        const vGroup = svgEl('g', isDrag ? { class: 'draggable-curve', style: 'cursor: ew-resize; touch-action: none;' } : {});
        vGroup.appendChild(svgEl('line', {
          x1: px, y1: y + 4, x2: px, y2: y + h,
          stroke: color, 'stroke-width': width,
          'stroke-dasharray': dashed ? '6,5' : null
        }));
        if (isDrag) {
          vGroup.appendChild(svgEl('line', {
            x1: px, y1: y + 4, x2: px, y2: y + h,
            stroke: 'transparent', 'stroke-width': 28, 'pointer-events': 'stroke'
          }));
          bindDrag(vGroup, 'ew-resize', (cur) => onDrag(cur.vx));
        }
        gCurves.appendChild(vGroup);
        if (label) {
          crispText(gOverlay, {
            x: px, y: y - 5,
            fill: color, 'font-size': 12.5, 'font-weight': 800, 'text-anchor': 'middle'
          }, label);
        }
        if (axisLabel) {
          crispText(gOverlay, {
            x: px, y: y + h + 16,
            fill: c.axisX, 'font-size': 12, 'font-weight': 800, 'text-anchor': 'middle', 'stroke-width': 6.5
          }, axisLabel);
        }
      },

      drawHorizontal(vy, { color = c.demand, width = 2.6, dashed = false, label = '', axisLabel = '', fromX = xMin, toX = xMax, draggable = false, onDrag = null } = {}) {
        const py = sy(vy);
        const isDrag = Boolean(draggable && typeof onDrag === 'function');
        const hGroup = svgEl('g', isDrag ? { class: 'draggable-curve', style: 'cursor: ns-resize; touch-action: none;' } : {});
        hGroup.appendChild(svgEl('line', {
          x1: sx(fromX), y1: py, x2: sx(toX), y2: py,
          stroke: color, 'stroke-width': width,
          'stroke-dasharray': dashed ? '6,5' : null
        }));
        if (isDrag) {
          hGroup.appendChild(svgEl('line', {
            x1: sx(fromX), y1: py, x2: sx(toX), y2: py,
            stroke: 'transparent', 'stroke-width': 28, 'pointer-events': 'stroke'
          }));
          bindDrag(hGroup, 'ns-resize', (cur) => onDrag(cur.vy));
        }
        gCurves.appendChild(hGroup);
        if (label) {
          placeCurveLabel(sx(toX) + 6, py + 4, label, color, 12.5, 'start');
        }
        if (axisLabel) {
          crispText(gOverlay, {
            x: x - 7, y: py + 4,
            fill: c.axisY, 'font-size': 12, 'font-weight': 800, 'text-anchor': 'end', 'stroke-width': 6.5
          }, axisLabel);
        }
      },

      drawPoint(vx, vy, {
        color = c.text,
        r = 5.5,
        dropX = true,
        dropY = true,
        xLabel = '',
        yLabel = '',
        tag = '',
        tagDx = 10,
        tagDy = -10,
        draggable = false,
        onDrag = null
      } = {}) {
        if (vx < xMin || vx > xMax || vy < yMin || vy > yMax) return;
        const px = sx(vx);
        const py = sy(vy);
        if (dropX) {
          gOverlay.appendChild(svgEl('line', {
            x1: px, y1: py, x2: px, y2: y + h,
            stroke: c.axisX, 'stroke-width': 1.4, 'stroke-dasharray': '5,4', opacity: 0.78
          }));
        }
        if (dropY) {
          gOverlay.appendChild(svgEl('line', {
            x1: x, y1: py, x2: px, y2: py,
            stroke: c.axisY, 'stroke-width': 1.4, 'stroke-dasharray': '5,4', opacity: 0.78
          }));
        }

        const isDrag = Boolean(draggable && typeof onDrag === 'function');
        const ptGroup = svgEl('g', isDrag ? { class: 'draggable-point', style: 'cursor: grab; touch-action: none;' } : {});

        if (isDrag) {
          ptGroup.appendChild(svgEl('circle', {
            cx: px, cy: py, r: r + 6,
            fill: color, 'fill-opacity': 0.16, stroke: color, 'stroke-width': 1.2, 'stroke-dasharray': '3,2'
          }));
          ptGroup.appendChild(svgEl('circle', {
            cx: px, cy: py, r: 22, fill: 'transparent', 'pointer-events': 'all'
          }));
        }

        ptGroup.appendChild(svgEl('circle', {
          cx: px, cy: py, r: isDrag ? Math.max(6, r) : r,
          fill: color, stroke: c.bg, 'stroke-width': 2.2
        }));
        gOverlay.appendChild(ptGroup);

        if (isDrag) {
          bindDrag(ptGroup, 'grabbing', (cur) => onDrag(cur.vx, cur.vy));
        }

        if (xLabel) {
          crispText(gOverlay, {
            x: px, y: y + h + 16,
            fill: c.axisX, 'font-size': 12, 'font-weight': 800, 'text-anchor': 'middle', 'stroke-width': 6.5
          }, xLabel);
        }
        if (yLabel) {
          crispText(gOverlay, {
            x: x - 7, y: py + 4,
            fill: c.axisY, 'font-size': 12, 'font-weight': 800, 'text-anchor': 'end', 'stroke-width': 6.5
          }, yLabel);
        }
        if (tag) {
          crispText(gOverlay, {
            x: px + tagDx, y: py + tagDy,
            fill: color, 'font-size': 13, 'font-weight': 800
          }, tag);
        }
      },

      drawShiftArrow(x1, y1, x2, y2, color = c.purple) {
        const marker = color === c.green ? `url(#${uid}-arrow-green)`
          : color === c.supply ? `url(#${uid}-arrow-red)`
          : color === c.demand ? `url(#${uid}-arrow-blue)`
          : `url(#${uid}-arrow-accent)`;
        gOverlay.appendChild(svgEl('line', {
          x1: sx(x1), y1: sy(y1), x2: sx(x2), y2: sy(y2),
          stroke: color, 'stroke-width': 2.2, 'marker-end': marker
        }));
      },

      drawLabel(vx, vy, text, { color = c.text, size = 12, weight = 700, anchor = 'middle' } = {}) {
        crispText(gOverlay, {
          x: sx(vx), y: sy(vy),
          fill: color, 'font-size': size, 'font-weight': weight, 'text-anchor': anchor
        }, text);
      }
    };

    return panel;
  }
}
