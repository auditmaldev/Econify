import { EconGraph, findIntersection, svgEl, getThemeColors, escapeHtml } from '../graphEngine.js';

const r1 = (n) => (Number.isFinite(n) ? Number(n).toFixed(1) : '—');
const r2 = (n) => (Number.isFinite(n) ? Number(n).toFixed(2) : '—');
const fmtMoney = (n) => `CA$${Math.round(n).toLocaleString()}`;

export const MACRO_SIMS = {
  /* ================================================================
   * 1. CIRCULAR FLOW MODEL (CFM) & GDP EXPENDITURE CALCULATOR
   * ================================================================ */
  circular_flow: {
    id: 'circular_flow',
    defaultLabels: {
      title: 'The Circular Flow Model (CFM)'
    },
    defaultState: {
      C: 1400,
      I: 400,
      G: 450,
      X: 250,
      M: 300,
      T: 420,
      S: 380,
      showLeakages: true
    },
    presets: [
      { name: 'Balanced Open Economy', patch: { C: 1400, I: 400, G: 450, X: 250, M: 300, T: 420, S: 380, showLeakages: true } },
      { name: 'Simple 2-Sector Model', patch: { C: 1500, I: 0, G: 0, X: 0, M: 0, T: 0, S: 0, showLeakages: false } },
      { name: 'Expansionary Stimulus (G ↑)', patch: { C: 1550, I: 420, G: 650, X: 250, M: 310, T: 400, S: 360, showLeakages: true } },
      { name: 'Trade Surplus (X > M)', patch: { C: 1400, I: 400, G: 450, X: 420, M: 240, T: 420, S: 380, showLeakages: true } }
    ],
    controls: [
      { type: 'slider', key: 'C', label: 'Consumption (C) (CA$B)', min: 600, max: 2200, step: 50 },
      { type: 'slider', key: 'I', label: 'Investment (I) (CA$B)', min: 0, max: 900, step: 25 },
      { type: 'slider', key: 'G', label: 'Gov. Purchases (G) (CA$B)', min: 0, max: 900, step: 25 },
      { type: 'slider', key: 'X', label: 'Exports (X) (CA$B)', min: 0, max: 600, step: 20 },
      { type: 'slider', key: 'M', label: 'Imports (M) (CA$B)', min: 0, max: 600, step: 20 },
      { type: 'toggle', key: 'showLeakages', label: 'Show Leakages & Injections (Gov/Fin/Foreign)' }
    ],
    render(container, st, lbl) {
      const c = getThemeColors();
      const uid = `cfm${Math.random().toString(36).slice(2, 7)}`;
      const svg = svgEl('svg', { viewBox: '0 0 840 490', xmlns: 'http://www.w3.org/2000/svg' });

      const defs = svgEl('defs');
      const patMinor = svgEl('pattern', { id: `${uid}-minor`, width: 16, height: 16, patternUnits: 'userSpaceOnUse' });
      patMinor.appendChild(svgEl('path', { d: 'M 16 0 L 0 0 0 16', fill: 'none', stroke: c.paperMinor, 'stroke-width': 1 }));
      defs.appendChild(patMinor);
      const patMajor = svgEl('pattern', { id: `${uid}-major`, width: 80, height: 80, patternUnits: 'userSpaceOnUse' });
      patMajor.appendChild(svgEl('rect', { width: 80, height: 80, fill: `url(#${uid}-minor)` }));
      patMajor.appendChild(svgEl('path', { d: 'M 80 0 L 0 0 0 80', fill: 'none', stroke: c.paperMajor, 'stroke-width': 1.25 }));
      defs.appendChild(patMajor);

      const mkArrow = (id, color) => {
        const m = svgEl('marker', { id: `${uid}-${id}`, viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto' });
        m.appendChild(svgEl('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: color }));
        defs.appendChild(m);
      };
      mkArrow('cf-money', '#16a34a');
      mkArrow('cf-real', '#2563eb');
      mkArrow('cf-inj', '#9333ea');
      svg.appendChild(defs);

      svg.appendChild(svgEl('rect', { x: 0, y: 0, width: 840, height: 490, fill: c.bg }));
      svg.appendChild(svgEl('rect', { x: 0, y: 0, width: 840, height: 490, fill: `url(#${uid}-major)` }));

      const haloText = (attrs, txt) => {
        svg.appendChild(svgEl('text', {
          'paint-order': 'stroke',
          stroke: c.bg,
          'stroke-width': 5,
          'stroke-linejoin': 'round',
          ...attrs
        }, txt));
      };

      // Title
      haloText({ x: 420, y: 28, fill: c.text, 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle' }, lbl.title);

      // Legend
      svg.appendChild(svgEl('line', { x1: 235, y1: 45, x2: 265, y2: 45, stroke: '#16a34a', 'stroke-width': 3 }));
      haloText({ x: 272, y: 49, fill: c.muted, 'font-size': 11.5, 'font-weight': 700 }, 'Money Flow (CA$)');
      svg.appendChild(svgEl('line', { x1: 400, y1: 45, x2: 430, y2: 45, stroke: '#2563eb', 'stroke-width': 3, 'stroke-dasharray': '6,4' }));
      haloText({ x: 437, y: 49, fill: c.muted, 'font-size': 11.5, 'font-weight': 700 }, 'Real Flow (Goods & Factors)');

      const box = (x, y, w, h, title, sub, fill, stroke) => {
        const g = svgEl('g');
        g.appendChild(svgEl('rect', { x, y, width: w, height: h, rx: 10, fill: c.bg }));
        g.appendChild(svgEl('rect', { x, y, width: w, height: h, rx: 10, fill, stroke, 'stroke-width': 2.2 }));
        g.appendChild(svgEl('text', { x: x + w / 2, y: y + (sub ? h / 2 - 4 : h / 2 + 5), fill: c.text, 'font-size': 13.5, 'font-weight': 800, 'text-anchor': 'middle' }, title));
        if (sub) {
          g.appendChild(svgEl('text', { x: x + w / 2, y: y + h / 2 + 13, fill: c.muted, 'font-size': 11, 'font-weight': 600, 'text-anchor': 'middle' }, sub));
        }
        svg.appendChild(g);
      };

      const softBlue = 'rgba(37,99,235,0.12)';
      const softGreen = 'rgba(22,163,74,0.12)';
      const softPurple = 'rgba(147,51,234,0.12)';

      // 4 Core Nodes
      box(315, 68, 210, 56, 'Product Market', 'Goods & Services', softBlue, '#2563eb');
      box(315, 396, 210, 56, 'Factor Market', 'Land, Labor, Capital', softBlue, '#2563eb');
      box(46, 224, 178, 66, 'Households', 'Own Resources & Consume', softGreen, '#16a34a');
      box(616, 224, 178, 66, 'Firms', 'Produce & Pay Income', softGreen, '#16a34a');

      // Outer Money Flow (Clockwise)
      const path = (d, color, dashed = false, marker = `url(#${uid}-cf-money)`) => {
        svg.appendChild(svgEl('path', {
          d, fill: 'none', stroke: color, 'stroke-width': 2.8,
          'stroke-dasharray': dashed ? '7,5' : null,
          'marker-end': marker
        }));
      };
      // Households -> Product Market (Consumption C)
      path('M 106 224 Q 106 94 310 94', '#16a34a');
      haloText({ x: 146, y: 84, fill: '#16a34a', 'font-size': 12, 'font-weight': 800, 'text-anchor': 'middle' }, `Consumption (CA$${st.C}B)`);
      // Product Market -> Firms (Revenue)
      path('M 525 94 Q 734 94 734 220', '#16a34a');
      haloText({ x: 690, y: 84, fill: '#16a34a', 'font-size': 12, 'font-weight': 800, 'text-anchor': 'middle' }, 'Firm Revenue');
      // Firms -> Factor Market (Costs / Wages)
      path('M 734 290 Q 734 424 529 424', '#16a34a');
      haloText({ x: 696, y: 444, fill: '#16a34a', 'font-size': 12, 'font-weight': 800, 'text-anchor': 'middle' }, 'Factor Payments');
      // Factor Market -> Households (Income)
      path('M 315 424 Q 106 424 106 294', '#16a34a');
      haloText({ x: 158, y: 444, fill: '#16a34a', 'font-size': 12, 'font-weight': 800, 'text-anchor': 'middle' }, 'Wages, Rent, Interest, Profit');

      // Inner Real Flow (Counter-Clockwise)
      path('M 315 114 Q 182 136 182 220', '#2563eb', true, `url(#${uid}-cf-real)`);
      haloText({ x: 238, y: 162, fill: '#2563eb', 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' }, 'Goods & Services');
      path('M 658 224 Q 658 136 529 114', '#2563eb', true, `url(#${uid}-cf-real)`);
      path('M 182 290 Q 182 380 311 404', '#2563eb', true, `url(#${uid}-cf-real)`);
      haloText({ x: 232, y: 358, fill: '#2563eb', 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' }, 'Factors of Prod.');
      path('M 525 404 Q 658 380 658 294', '#2563eb', true, `url(#${uid}-cf-real)`);

      // Center Leakages & Injections Box (clean top header + divider + 3 spaced rows)
      if (st.showLeakages) {
        const gLeak = svgEl('g');
        gLeak.appendChild(svgEl('rect', { x: 288, y: 194, width: 264, height: 122, rx: 12, fill: c.bg }));
        gLeak.appendChild(svgEl('rect', { x: 288, y: 194, width: 264, height: 122, rx: 12, fill: softPurple, stroke: '#9333ea', 'stroke-width': 2.2 }));
        gLeak.appendChild(svgEl('text', { x: 420, y: 217, fill: '#7e22ce', 'font-size': 13, 'font-weight': 800, 'text-anchor': 'middle' }, 'Leakages ↔ Injections'));
        gLeak.appendChild(svgEl('line', { x1: 306, y1: 227, x2: 534, y2: 227, stroke: 'rgba(147,51,234,0.28)', 'stroke-width': 1.2 }));
        const lines = [
          `Gov: Taxes (CA$${st.T}B) ↔ G (CA$${st.G}B)`,
          `Financial: Savings (CA$${st.S}B) ↔ I (CA$${st.I}B)`,
          `Foreign: Imports (CA$${st.M}B) ↔ X (CA$${st.X}B)`
        ];
        lines.forEach((txt, idx) => {
          gLeak.appendChild(svgEl('text', {
            x: 420, y: 249 + idx * 22, fill: c.text, 'font-size': 11.5, 'font-weight': 700, 'text-anchor': 'middle'
          }, txt));
        });
        svg.appendChild(gLeak);

        path('M 420 194 L 420 128', '#9333ea', false, `url(#${uid}-cf-inj)`);
        haloText({ x: 432, y: 164, fill: '#9333ea', 'font-size': 11.5, 'font-weight': 800 }, 'G + I + X');
      }

      const nx = st.X - st.M;
      const gdp = st.C + st.I + st.G + nx;
      const leakages = st.showLeakages ? st.T + st.S + st.M : 0;
      const injections = st.showLeakages ? st.G + st.I + st.X : 0;

      container.innerHTML = '';
      container.appendChild(svg);
      return [
        { label: 'GDP = C + I + G + NX', value: `CA$${gdp.toLocaleString()}B`, tone: 'pos' },
        { label: 'Net Exports (X − M)', value: `${nx >= 0 ? '+' : '−'}CA$${Math.abs(nx)}B`, tone: nx >= 0 ? 'pos' : 'neg' },
        { label: 'Total Injections (I+G+X)', value: `CA$${injections}B` },
        { label: 'Total Leakages (S+T+M)', value: `CA$${leakages}B` }
      ];
    }
  },

  /* ================================================================
   * 2. BUSINESS CYCLE GRAPH
   * ================================================================ */
  business_cycle: {
    id: 'business_cycle',
    defaultLabels: {
      title: 'The Business Cycle',
      xLabel: 'Time',
      yLabel: 'Real GDP'
    },
    defaultState: {
      timePos: 32,
      amplitude: 16,
      growthSlope: 0.35
    },
    presets: [
      { name: 'Peak (Inflationary Gap)', patch: { timePos: 25, amplitude: 16, growthSlope: 0.35 } },
      { name: 'Contraction / Recession', patch: { timePos: 50, amplitude: 16, growthSlope: 0.35 } },
      { name: 'Trough (Recessionary Gap)', patch: { timePos: 75, amplitude: 16, growthSlope: 0.35 } },
      { name: 'Expansion / Recovery', patch: { timePos: 90, amplitude: 16, growthSlope: 0.35 } }
    ],
    controls: [
      { type: 'slider', key: 'timePos', label: 'Inspect Economy at Time (T)', min: 5, max: 95, step: 1 },
      { type: 'slider', key: 'amplitude', label: 'Cycle Volatility (Amplitude)', min: 6, max: 26, step: 1 },
      { type: 'slider', key: 'growthSlope', label: 'Long-Run Growth Trend', min: 0.15, max: 0.55, step: 0.05 }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: false
      });
      const trend = (t) => 30 + st.growthSlope * t;
      const actual = (t) => trend(t) + st.amplitude * Math.sin((t / 100) * Math.PI * 2);

      p.drawFunction(trend, { color: p.c.lras, width: 2.2, dashed: true, label: 'Potential Real GDP', labelPos: [64, trend(64) - 8] });
      p.drawFunction(actual, { color: p.c.demand, width: 3.2, label: 'Actual Real GDP', labelPos: [76, actual(76) + 10] });

      p.drawLabel(25, actual(25) + 7, 'Peak', { color: p.c.green, size: 12 });
      p.drawLabel(50, actual(50) + 9, 'Recession', { color: p.c.supply, size: 11.5 });
      p.drawLabel(75, actual(75) - 9, 'Trough', { color: p.c.supply, size: 12 });

      const yAct = actual(st.timePos);
      const yPot = trend(st.timePos);
      const gap = yAct - yPot;
      const deriv = st.growthSlope + st.amplitude * (Math.PI * 2 / 100) * Math.cos((st.timePos / 100) * Math.PI * 2);
      const phase = Math.abs(Math.cos((st.timePos / 100) * Math.PI * 2)) < 0.2
        ? (gap > 0 ? 'Peak' : 'Trough')
        : (deriv > st.growthSlope ? 'Expansion' : 'Contraction / Recession');

      p.drawPoint(st.timePos, yAct, {
        color: gap >= 0 ? p.c.green : p.c.supply, xLabel: 'T*', yLabel: 'Y',
        draggable: true, onDrag: (nx) => setState({ timePos: Math.round(Math.max(5, Math.min(95, nx))) })
      });
      p.drawPoint(st.timePos, yPot, { color: p.c.lras, r: 4, dropX: false, dropY: true, yLabel: 'Yf' });

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Business Cycle Phase', value: phase, tone: gap >= 0 ? 'pos' : 'neg' },
        { label: 'Output Gap (Y − Yf)', value: `${gap >= 0 ? '+' : ''}${r1(gap)}`, tone: gap > 2 ? 'warn' : gap < -2 ? 'neg' : 'pos' },
        { label: 'Cyclical Unemployment', value: gap < -2 ? 'Positive (u > NRU)' : gap > 2 ? 'Negative (u < NRU)' : 'Zero (u = NRU)' }
      ];
    }
  },

  /* ================================================================
   * 3. AD-AS MODEL + FISCAL MULTIPLIER & LONG-RUN SELF-ADJUSTMENT
   * ================================================================ */
  adas: {
    id: 'adas',
    defaultLabels: {
      title: 'Aggregate Demand – Aggregate Supply (AD–AS)',
      xLabel: 'Real GDP (Y)',
      yLabel: 'Price Level (PL)',
      ad: 'AD',
      sras: 'SRAS',
      lras: 'LRAS'
    },
    defaultState: {
      adShift: 0,
      srasShift: 0,
      lrasPos: 50,
      mpc: 0.75,
      showGap: true,
      showBaseline: true
    },
    presets: [
      { name: 'Long-Run Equilibrium', patch: { adShift: 0, srasShift: 0, lrasPos: 50 } },
      { name: 'Recessionary Gap (AD ↓)', patch: { adShift: -18, srasShift: 0, lrasPos: 50 } },
      { name: 'Inflationary Gap (AD ↑)', patch: { adShift: 18, srasShift: 0, lrasPos: 50 } },
      { name: 'Stagflation (SRAS ↓)', patch: { adShift: 0, srasShift: -18, lrasPos: 50 } },
      { name: 'Long-Run Economic Growth', patch: { adShift: 14, srasShift: 14, lrasPos: 64 } }
    ],
    controls: [
      { type: 'slider', key: 'adShift', label: 'Shift Aggregate Demand (AD)', min: -28, max: 28, step: 2 },
      { type: 'slider', key: 'srasShift', label: 'Shift Short-Run AS (SRAS)', min: -28, max: 28, step: 2 },
      { type: 'slider', key: 'lrasPos', label: 'Full-Employment Output (LRAS / Yf)', min: 34, max: 72, step: 2 },
      { type: 'slider', key: 'mpc', label: 'MPC (for Fiscal Multipliers)', min: 0.5, max: 0.9, step: 0.05 },
      { type: 'toggle', key: 'showGap', label: 'Shade Output Gap' },
      { type: 'toggle', key: 'showBaseline', label: 'Show Original Baseline Curves' },
      { type: 'action', label: 'Simulate Long-Run Self-Adjustment →', onClick: (st, setState) => {
        // SRAS shifts until intersection with AD lies at x = lrasPos
        // AD(x) = 100 - x + adShift; SRAS(x) = x - srasShift
        // At x = lrasPos: lrasPos - srasShift = 100 - lrasPos + adShift => srasShift = 2*lrasPos - 100 - adShift
        const target = Math.max(-28, Math.min(28, 2 * st.lrasPos - 100 - st.adShift));
        setState({ srasShift: target });
      }}
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: false
      });

      const baseAD = (y) => 100 - y;
      const baseSRAS = (y) => y;
      const curAD = (y) => 100 - y + st.adShift;
      const curSRAS = (y) => y - st.srasShift;

      const eq = findIntersection(curAD, curSRAS, 5, 95) || { x: 50, y: 50 };
      const y1 = eq.x;
      const pl1 = eq.y;
      const yf = st.lrasPos;
      const gap = y1 - yf;

      if (st.showGap && Math.abs(gap) > 1.5) {
        p.shadePolygon([[yf, 0], [y1, 0], [y1, pl1], [yf, pl1]], gap < 0 ? p.c.lossFill : p.c.gapFill, gap < 0 ? 'Recessionary Gap' : 'Inflationary Gap', gap < 0 ? p.c.supply : p.c.amber);
      }

      if (st.showBaseline && st.adShift !== 0) {
        p.drawFunction(baseAD, { color: p.c.ghost, width: 2, dashed: true, label: `${lbl.ad}₁` });
      }
      if (st.showBaseline && st.srasShift !== 0) {
        p.drawFunction(baseSRAS, { color: p.c.ghost, width: 2, dashed: true, label: `${lbl.sras}₁` });
      }

      p.drawVertical(yf, { color: p.c.lras, width: 3, label: lbl.lras, axisLabel: 'Yf', draggable: true, onDrag: (nx) => setState({ lrasPos: Math.max(34, Math.min(72, Math.round(nx))) }) });
      p.drawFunction(curAD, { color: p.c.demand, label: st.adShift ? `${lbl.ad}₂` : lbl.ad, draggable: true, onDrag: (dx) => setState({ adShift: Math.max(-28, Math.min(28, Math.round(st.adShift + dx))) }) });
      p.drawFunction(curSRAS, { color: p.c.sras, label: st.srasShift ? `${lbl.sras}₂` : lbl.sras, draggable: true, onDrag: (dx) => setState({ srasShift: Math.max(-28, Math.min(28, Math.round(st.srasShift + dx))) }) });
      p.drawPoint(y1, pl1, {
        color: p.c.text, xLabel: Math.abs(gap) < 1.5 ? '' : 'Y₁', yLabel: 'PL₁',
        draggable: true, onDrag: (nx, ny) => {
          const newAd = Math.max(-28, Math.min(28, Math.round(nx + ny - 100)));
          const newSras = Math.max(-28, Math.min(28, Math.round(nx - ny)));
          setState({ adShift: newAd, srasShift: newSras });
        }
      });

      const spendMult = 1 / (1 - st.mpc);
      const taxMult = -st.mpc / (1 - st.mpc);
      const status = gap < -1.5 ? 'Recessionary Gap (Y < Yf)' : gap > 1.5 ? 'Inflationary Gap (Y > Yf)' : 'Long-Run Equilibrium (Y = Yf)';

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Macro State', value: status, tone: Math.abs(gap) < 1.5 ? 'pos' : gap < 0 ? 'neg' : 'warn' },
        { label: 'Price Level (PL₁)', value: r1(pl1) },
        { label: 'Real GDP (Y₁ vs Yf)', value: `${r1(y1)} / ${yf}` },
        { label: 'Spending Multiplier', value: `${r2(spendMult)}×` },
        { label: 'Tax Multiplier', value: `${r2(taxMult)}×` }
      ];
    }
  },

  /* ================================================================
   * 4. BANK BALANCE SHEET (T-ACCOUNT) & MONEY MULTIPLIER
   * ================================================================ */
  t_account: {
    id: 't_account',
    defaultLabels: {
      title: 'Bank A — Balance Sheet (T-Account)'
    },
    defaultState: {
      deposits: 100000,
      rrPct: 10,
      extraER: 5000,
      equity: 0,
      shockType: 'none', // 'none' | 'deposit' | 'omp_buy'
      shockAmt: 10000
    },
    presets: [
      { name: 'AP CED Bank A Baseline', patch: { deposits: 100000, rrPct: 10, extraER: 5000, equity: 0, shockType: 'none', shockAmt: 10000 } },
      { name: 'New Cash Deposit (+CA$10k)', patch: { deposits: 100000, rrPct: 10, extraER: 5000, equity: 0, shockType: 'deposit', shockAmt: 10000 } },
      { name: 'Fed Open Market Purchase (+CA$10k)', patch: { deposits: 100000, rrPct: 10, extraER: 5000, equity: 0, shockType: 'omp_buy', shockAmt: 10000 } },
      { name: 'Higher Reserve Req. (20%)', patch: { deposits: 100000, rrPct: 20, extraER: 0, equity: 0, shockType: 'none', shockAmt: 10000 } }
    ],
    controls: [
      { type: 'slider', key: 'deposits', label: 'Initial Demand Deposits (CA$)', min: 20000, max: 200000, step: 10000 },
      { type: 'slider', key: 'rrPct', label: 'Reserve Requirement (%)', min: 5, max: 25, step: 5 },
      { type: 'slider', key: 'extraER', label: 'Initial Excess Reserves (CA$)', min: 0, max: 25000, step: 1000 },
      { type: 'select', key: 'shockType', label: 'Banking Shock', options: [
        { value: 'none', label: 'No Shock (Baseline)' },
        { value: 'deposit', label: 'Customer Cash Deposit (+DD)' },
        { value: 'omp_buy', label: 'Fed Buys Bonds from Bank (+ER)' }
      ]},
      { type: 'slider', key: 'shockAmt', label: 'Shock Amount (CA$)', min: 2000, max: 40000, step: 2000 }
    ],
    render(container, st, lbl, setState) {
      const rrRate = Math.max(0.01, st.rrPct / 100);
      const mult = 1 / rrRate;

      let dd = st.deposits;
      let rr = dd * rrRate;
      let er = st.extraER;
      let loans = Math.max(0, dd + st.equity - rr - er);
      let bonds = 0;

      let maxNewLoans = er * mult;
      let maxMSChange = er * mult;

      if (st.shockType === 'deposit') {
        dd += st.shockAmt;
        rr = dd * rrRate;
        const addedER = st.shockAmt * (1 - rrRate);
        er += addedER;
        maxNewLoans = addedER * mult;
        maxMSChange = addedER * mult; // Cash deposit doesn't change M1 immediately; loans expand M1
      } else if (st.shockType === 'omp_buy') {
        // Bank sells bonds to Fed -> ER rises by full shockAmt (no DD change at Bank A)
        er += st.shockAmt;
        maxNewLoans = st.shockAmt * mult;
        maxMSChange = st.shockAmt * mult;
      }

      const totalAssets = rr + er + loans + bonds;
      const totalLiab = dd + st.equity;
      const isBaseline = st.shockType === 'none';

      container.innerHTML = `
        <div class="interactive-card-grid">
          <div class="t-account-box">
            <div class="t-account-title">${escapeHtml(lbl.title)}</div>
            <div class="t-account-cols">
              <div class="t-account-col">
                <h4>Assets</h4>
                <div class="t-row"><span>Required Reserves (<input class="t-inline-input is-pct" type="number" data-t-field="rrPct" min="1" max="50" step="1" value="${st.rrPct}" aria-label="Reserve requirement percent" />%)</span><strong>${fmtMoney(rr)}</strong></div>
                <div class="t-row"><span>Excess Reserves</span><span class="t-inline-wrap">${isBaseline ? `CA$<input class="t-inline-input is-pos" type="number" data-t-field="extraER" min="0" max="200000" step="500" value="${st.extraER}" aria-label="Excess reserves" />` : `<strong style="color:#16a34a">${fmtMoney(er)}</strong>`}</span></div>
                <div class="t-row"><span>Loans</span><strong>${fmtMoney(loans)}</strong></div>
                <div class="t-row total"><span>Total Assets</span><span>${fmtMoney(totalAssets)}</span></div>
              </div>
              <div class="t-account-col">
                <h4>Liabilities &amp; Equity</h4>
                <div class="t-row"><span>Demand Deposits</span><span class="t-inline-wrap">${isBaseline ? `CA$<input class="t-inline-input" type="number" data-t-field="deposits" min="1000" max="1000000" step="1000" value="${st.deposits}" aria-label="Demand deposits" />` : `<strong>${fmtMoney(dd)}</strong>`}</span></div>
                <div class="t-row"><span>Owner’s Equity</span><span class="t-inline-wrap">CA$<input class="t-inline-input" type="number" data-t-field="equity" min="0" max="500000" step="1000" value="${st.equity}" aria-label="Owner's equity" /></span></div>
                <div class="t-row" style="opacity:0"><span>—</span><span>—</span></div>
                <div class="t-row total"><span>Total Liab. &amp; Equity</span><span>${fmtMoney(totalLiab)}</span></div>
              </div>
            </div>
          </div>
          <div style="font-size:13px;color:var(--text-muted);text-align:center">
            Edit boxed values directly · Money Multiplier = <strong>1 / ${rrRate.toFixed(2)} = ${r1(mult)}</strong> · Immediate Loanable Excess Reserves = <strong>${fmtMoney(er)}</strong>
          </div>
        </div>
      `;

      container.querySelectorAll('input[data-t-field]').forEach((inp) => {
        inp.addEventListener('change', (e) => {
          const key = e.target.dataset.tField;
          const raw = Number(e.target.value);
          if (!Number.isFinite(raw)) { e.target.value = st[key]; return; }
          if (key === 'rrPct') setState({ rrPct: Math.max(1, Math.min(50, raw)) });
          else if (key === 'deposits') setState({ deposits: Math.max(1000, raw) });
          else setState({ [key]: Math.max(0, raw) });
        });
      });

      return [
        { label: 'Money Multiplier (1/rr)', value: `${r1(mult)}×` },
        { label: 'Excess Reserves (ER)', value: fmtMoney(er), tone: 'pos' },
        { label: 'Max New Loans (System)', value: fmtMoney(maxNewLoans), tone: 'pos' },
        { label: 'Max Money Supply Δ', value: `+${fmtMoney(maxMSChange)}`, tone: 'pos' }
      ];
    }
  },

  /* ================================================================
   * 5. THE MONEY MARKET (MS & MD)
   * ================================================================ */
  money_market: {
    id: 'money_market',
    defaultLabels: {
      title: 'The Money Market',
      xLabel: 'Quantity of Money',
      yLabel: 'Nominal Interest Rate (i %)',
      ms: 'MS',
      md: 'MD'
    },
    defaultState: {
      msPos: 50,
      mdShift: 0,
      showBaseline: true
    },
    presets: [
      { name: 'Money Market Equilibrium', patch: { msPos: 50, mdShift: 0 } },
      { name: 'Expansionary Monetary Policy (MS ↑)', patch: { msPos: 68, mdShift: 0 } },
      { name: 'Contractionary Monetary Policy (MS ↓)', patch: { msPos: 34, mdShift: 0 } },
      { name: 'Higher Price Level / GDP (MD ↑)', patch: { msPos: 50, mdShift: 18 } }
    ],
    controls: [
      { type: 'slider', key: 'msPos', label: 'Money Supply (MS)', min: 22, max: 82, step: 2 },
      { type: 'slider', key: 'mdShift', label: 'Shift Money Demand (MD)', min: -22, max: 22, step: 2 },
      { type: 'toggle', key: 'showBaseline', label: 'Show Original Baseline Curves' }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 12, showTicks: true, tickStepX: 20, tickStepY: 2,
        yFormat: (v) => `${v}%`
      });
      const baseMD = (q) => 220 / (q + 8) + 1.2;
      const curMD = (q) => 220 / Math.max(6, q - st.mdShift + 8) + 1.2;

      if (st.showBaseline && st.msPos !== 50) {
        p.drawVertical(50, { color: p.c.ghost, width: 2, dashed: true, label: `${lbl.ms}₁`, axisLabel: 'Q₁' });
      }
      if (st.showBaseline && st.mdShift !== 0) {
        p.drawFunction(baseMD, { from: 12, to: 96, color: p.c.ghost, width: 2, dashed: true, label: `${lbl.md}₁` });
      }

      p.drawVertical(st.msPos, { color: p.c.supply, width: 3, label: st.msPos !== 50 ? `${lbl.ms}₂` : lbl.ms, axisLabel: st.msPos !== 50 ? 'Q₂' : 'Q₁', draggable: true, onDrag: (nx) => setState({ msPos: Math.max(22, Math.min(82, Math.round(nx))) }) });
      p.drawFunction(curMD, { from: Math.max(8, 12 + st.mdShift), to: 96, color: p.c.demand, width: 3, label: st.mdShift ? `${lbl.md}₂` : lbl.md, draggable: true, onDrag: (dx) => setState({ mdShift: Math.max(-22, Math.min(22, Math.round(st.mdShift + dx))) }) });

      const iRate = curMD(st.msPos);
      p.drawPoint(st.msPos, iRate, {
        color: p.c.text, dropX: false, dropY: true, yLabel: `i=${r1(iRate)}%`,
        draggable: true, onDrag: (nx) => setState({ msPos: Math.round(Math.max(22, Math.min(82, nx))) })
      });

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Nominal Interest Rate (i)', value: `${r2(iRate)}%` },
        { label: 'Quantity of Money', value: String(st.msPos) },
        { label: 'Bond Prices Effect', value: iRate < 5 ? 'Bond Prices ↑' : iRate > 5.2 ? 'Bond Prices ↓' : 'Baseline' }
      ];
    }
  },

  /* ================================================================
   * 6. THE RESERVE MARKET (AMPLE VS. LIMITED RESERVES — FALL 2026 CED)
   * ================================================================ */
  reserve_market: {
    id: 'reserve_market',
    defaultLabels: {
      title: 'The Reserve Market',
      xLabel: 'Quantity of Reserves',
      yLabel: 'Policy Rate (%)',
      sr: 'SR',
      dr: 'DR'
    },
    defaultState: {
      regime: 'ample', // 'ample' | 'limited'
      srPos: 74,
      discountRate: 6.5,
      iorRate: 3.5
    },
    presets: [
      { name: 'Ample Reserves (Administered Rates)', patch: { regime: 'ample', srPos: 74, discountRate: 6.5, iorRate: 3.5 } },
      { name: 'Ample: Raise IOR (Contractionary)', patch: { regime: 'ample', srPos: 74, discountRate: 7.5, iorRate: 5.0 } },
      { name: 'Ample: Lower IOR (Expansionary)', patch: { regime: 'ample', srPos: 74, discountRate: 5.0, iorRate: 2.0 } },
      { name: 'Limited Reserves (OMP Shift SR)', patch: { regime: 'limited', srPos: 34, discountRate: 6.5, iorRate: 2.0 } }
    ],
    controls: [
      { type: 'select', key: 'regime', label: 'Banking Reserve Regime', options: [
        { value: 'ample', label: 'Ample Reserves (Flat Floor)' },
        { value: 'limited', label: 'Limited Reserves (Downward-Sloping)' }
      ], onChange: (val, st, setState) => {
        if (val === 'ample' && st.srPos < 52) setState({ regime: 'ample', srPos: 74 });
        else if (val === 'limited' && st.srPos >= 52) setState({ regime: 'limited', srPos: 34 });
        else setState({ regime: val });
      }},
      { type: 'slider', key: 'srPos', label: 'Supply of Reserves (SR)', min: 20, max: 90, step: 2 },
      { type: 'slider', key: 'iorRate', label: 'Interest on Reserves (IOR %)', min: 0.5, max: 6.5, step: 0.25 },
      { type: 'slider', key: 'discountRate', label: 'Discount Rate (Upper Bound %)', min: 3.0, max: 9.0, step: 0.25 }
    ],
    render(container, st, lbl, setState) {
      st.regime = st.srPos >= 52 ? 'ample' : 'limited';
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 10, showTicks: true, tickStepX: 20, tickStepY: 2,
        yFormat: (v) => `${v}%`
      });

      const disc = Math.max(st.iorRate + 1.0, st.discountRate);
      const ior = st.iorRate;

      // Stepped Demand for Reserves (DR): flat at Discount Rate [0..18], downward slope [18..52], flat floor at IOR [52..95]
      const drPts = [[0, disc], [18, disc], [52, ior], [95, ior]];
      const drFn = (q) => {
        if (q <= 18) return disc;
        if (q >= 52) return ior;
        return disc - ((q - 18) / (52 - 18)) * (disc - ior);
      };

      p.drawPolyline(drPts, { color: p.c.demand, width: 3.2, label: lbl.dr });
      p.drawVertical(st.srPos, { color: p.c.supply, width: 3, label: lbl.sr, axisLabel: 'QR', draggable: true, onDrag: (nx) => {
        const newSr = Math.max(20, Math.min(90, Math.round(nx)));
        setState({ srPos: newSr, regime: newSr >= 52 ? 'ample' : 'limited' });
      } });

      const pr = drFn(st.srPos);
      p.drawPoint(st.srPos, pr, {
        color: p.c.text, dropX: false, dropY: true, yLabel: `PR=${r2(pr)}%`,
        draggable: true, onDrag: (nx, ny) => {
          const newSr = Math.round(Math.max(20, Math.min(90, nx)));
          if (newSr >= 52) {
            const newIor = Math.round(Math.max(0.5, Math.min(6.5, ny)) * 4) / 4;
            setState({ srPos: newSr, iorRate: newIor, regime: 'ample' });
          } else {
            setState({ srPos: newSr, regime: 'limited' });
          }
        }
      });

      p.drawLabel(8, disc + 0.45, 'Discount Rate', { color: p.c.muted, size: 11, anchor: 'start' });
      p.drawLabel(72, ior - 0.55, 'Interest on Reserves (IOR)', { color: p.c.demand, size: 11 });

      const actualRegime = st.srPos >= 52 ? 'Ample Reserves' : 'Limited Reserves';
      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Policy Rate (PR)', value: `${r2(pr)}%`, tone: 'pos' },
        { label: 'Active Reserve Region', value: actualRegime },
        { label: 'Primary Monetary Tool', value: actualRegime === 'Ample Reserves' ? 'Administered Rates (IOR)' : 'Open Market Operations (SR)' },
        { label: 'Discount Rate Ceiling', value: `${r2(disc)}%` }
      ];
    }
  },

  /* ================================================================
   * 7. THE LOANABLE FUNDS MARKET & CROWDING OUT
   * ================================================================ */
  loanable_funds: {
    id: 'loanable_funds',
    defaultLabels: {
      title: 'The Loanable Funds Market',
      xLabel: 'Quantity of Loanable Funds',
      yLabel: 'Real Interest Rate (r %)',
      slf: 'SLF',
      dlf: 'DLF'
    },
    defaultState: {
      dShift: 0,
      sShift: 0,
      showBaseline: true
    },
    presets: [
      { name: 'Loanable Funds Equilibrium', patch: { dShift: 0, sShift: 0 } },
      { name: 'Gov. Deficit / Crowding Out (DLF ↑)', patch: { dShift: 20, sShift: 0 } },
      { name: 'Higher Private Savings (SLF ↑)', patch: { dShift: 0, sShift: 20 } },
      { name: 'Capital Inflow from Abroad (SLF ↑)', patch: { dShift: 0, sShift: 18 } }
    ],
    controls: [
      { type: 'slider', key: 'dShift', label: 'Shift Demand for LF (DLF)', min: -26, max: 26, step: 2 },
      { type: 'slider', key: 'sShift', label: 'Shift Supply of LF (SLF)', min: -26, max: 26, step: 2 },
      { type: 'toggle', key: 'showBaseline', label: 'Show Original Baseline Curves' }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 10, showTicks: true, tickStepX: 20, tickStepY: 2,
        yFormat: (v) => `${v}%`
      });
      const baseD = (q) => 9.5 - 0.09 * q;
      const baseS = (q) => 0.5 + 0.09 * q;
      const curD = (q) => baseD(q - st.dShift);
      const curS = (q) => baseS(q - st.sShift);

      if (st.showBaseline && st.dShift !== 0) p.drawFunction(baseD, { color: p.c.ghost, width: 2, dashed: true, label: `${lbl.dlf}₁` });
      if (st.showBaseline && st.sShift !== 0) p.drawFunction(baseS, { color: p.c.ghost, width: 2, dashed: true, label: `${lbl.slf}₁` });

      p.drawFunction(curD, { color: p.c.demand, label: st.dShift ? `${lbl.dlf}₂` : lbl.dlf, draggable: true, onDrag: (dx) => setState({ dShift: Math.max(-26, Math.min(26, Math.round(st.dShift + dx))) }) });
      p.drawFunction(curS, { color: p.c.supply, label: st.sShift ? `${lbl.slf}₂` : lbl.slf, draggable: true, onDrag: (dx) => setState({ sShift: Math.max(-26, Math.min(26, Math.round(st.sShift + dx))) }) });

      const eq = findIntersection(curD, curS, 0, 100) || { x: 50, y: 5 };
      p.drawPoint(eq.x, eq.y, {
        color: p.c.text, xLabel: 'Q₁', yLabel: `r=${r1(eq.y)}%`,
        draggable: true, onDrag: (nx, ny) => {
          const newD = Math.max(-26, Math.min(26, Math.round(nx - (9.5 - ny) / 0.09)));
          const newS = Math.max(-26, Math.min(26, Math.round(nx - (ny - 0.5) / 0.09)));
          setState({ dShift: newD, sShift: newS });
        }
      });

      const crowdMsg = eq.y > 5.3 ? 'Higher r → Crowds Out Private Investment' : eq.y < 4.7 ? 'Lower r → Stimulates Private Investment' : 'Neutral Real Interest Rate';
      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Real Interest Rate (r)', value: `${r2(eq.y)}%` },
        { label: 'Quantity of Loanable Funds', value: r1(eq.x) },
        { label: 'Investment Impact', value: crowdMsg, tone: eq.y > 5.3 ? 'neg' : eq.y < 4.7 ? 'pos' : 'warn' }
      ];
    }
  },

  /* ================================================================
   * 8. THE PHILLIPS CURVE (SRPC & LRPC)
   * ================================================================ */
  phillips_curve: {
    id: 'phillips_curve',
    defaultLabels: {
      title: 'The Phillips Curve Model',
      xLabel: 'Unemployment Rate (%)',
      yLabel: 'Inflation Rate (%)',
      srpc: 'SRPC',
      lrpc: 'LRPC'
    },
    defaultState: {
      nru: 5.0,
      uPos: 5.0,
      srpcShift: 0,
      showBaseline: true
    },
    presets: [
      { name: 'Long-Run Equilibrium (u = NRU)', patch: { nru: 5.0, uPos: 5.0, srpcShift: 0 } },
      { name: 'AD ↑ (Move Up-Left Along SRPC)', patch: { nru: 5.0, uPos: 3.2, srpcShift: 0 } },
      { name: 'AD ↓ / Recession (Move Down-Right)', patch: { nru: 5.0, uPos: 7.4, srpcShift: 0 } },
      { name: 'Stagflation / SRAS ↓ (SRPC Shifts Right)', patch: { nru: 5.0, uPos: 6.2, srpcShift: 2.5 } }
    ],
    controls: [
      { type: 'slider', key: 'uPos', label: 'Actual Unemployment (AD Shock)', min: 2.0, max: 9.0, step: 0.2 },
      { type: 'slider', key: 'srpcShift', label: 'Shift SRPC (Expected Inflation / SRAS)', min: -3.0, max: 3.5, step: 0.25 },
      { type: 'slider', key: 'nru', label: 'Natural Rate of Unemployment (LRPC)', min: 3.5, max: 7.0, step: 0.25 },
      { type: 'toggle', key: 'showBaseline', label: 'Show Original SRPC₁' }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 10, yMin: -2, yMax: 10, showTicks: true, tickStepX: 2, tickStepY: 2,
        xFormat: (v) => `${v}%`, yFormat: (v) => `${v}%`
      });

      const baseSRPC = (u) => 18 / (u + 0.5) - 0.8;
      const curSRPC = (u) => baseSRPC(u) + st.srpcShift;

      if (st.showBaseline && st.srpcShift !== 0) {
        p.drawFunction(baseSRPC, { from: 1.4, to: 9.4, color: p.c.ghost, width: 2, dashed: true, label: `${lbl.srpc}₁` });
      }
      p.drawVertical(st.nru, { color: p.c.lras, width: 3, label: lbl.lrpc, axisLabel: 'UN', draggable: true, onDrag: (nx) => setState({ nru: Math.round(Math.max(3.5, Math.min(7.0, nx)) * 4) / 4 }) });
      p.drawFunction(curSRPC, { from: 1.4, to: 9.4, color: p.c.demand, width: 3, label: st.srpcShift ? `${lbl.srpc}₂` : lbl.srpc, draggable: true, onDrag: (_, dy) => setState({ srpcShift: Math.round(Math.max(-3.0, Math.min(3.5, st.srpcShift + dy)) * 4) / 4 }) });

      const inf = curSRPC(st.uPos);
      p.drawPoint(st.uPos, inf, {
        color: p.c.supply, xLabel: `u=${r1(st.uPos)}%`, yLabel: `π=${r1(inf)}%`, tag: 'A',
        draggable: true, onDrag: (nx, ny) => {
          const newU = Math.round(Math.max(2.0, Math.min(9.0, nx)) * 5) / 5;
          const newShift = Math.round(Math.max(-3.0, Math.min(3.5, ny - baseSRPC(newU))) * 4) / 4;
          setState({ uPos: newU, srpcShift: newShift });
        }
      });

      const gap = st.uPos > st.nru + 0.15 ? 'Recessionary Gap (u > UN)' : st.uPos < st.nru - 0.15 ? 'Inflationary Gap (u < UN)' : 'Full Employment (u = UN)';
      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Inflation Rate (π)', value: `${r2(inf)}%` },
        { label: 'Unemployment Rate (u)', value: `${r1(st.uPos)}%` },
        { label: 'Natural Rate (UN)', value: `${r1(st.nru)}%` },
        { label: 'AD–AS Correspondence', value: gap, tone: Math.abs(st.uPos - st.nru) <= 0.15 ? 'pos' : 'warn' }
      ];
    }
  },

  /* ================================================================
   * 9. AGGREGATE PRODUCTION FUNCTION
   * ================================================================ */
  agg_prod_fn: {
    id: 'agg_prod_fn',
    defaultLabels: {
      title: 'The Aggregate Production Function',
      xLabel: 'Employment (Labor Hours)',
      yLabel: 'Real GDP (Y)'
    },
    defaultState: {
      capitalTech: 1.0,
      employment: 55
    },
    presets: [
      { name: 'Baseline Economy', patch: { capitalTech: 1.0, employment: 55 } },
      { name: 'Physical Capital / Tech ↑ (Upward Shift)', patch: { capitalTech: 1.3, employment: 55 } },
      { name: 'Higher Employment (Move Along)', patch: { capitalTech: 1.0, employment: 80 } }
    ],
    controls: [
      { type: 'slider', key: 'capitalTech', label: 'Physical Capital / Human Capital / Tech', min: 0.7, max: 1.45, step: 0.05 },
      { type: 'slider', key: 'employment', label: 'Employment Level (L)', min: 10, max: 95, step: 5 }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20
      });
      const baseFn = (L) => 7.2 * Math.sqrt(L);
      const curFn = (L) => st.capitalTech * 7.2 * Math.sqrt(L);

      if (Math.abs(st.capitalTech - 1.0) > 0.01) {
        p.drawFunction(baseFn, { color: p.c.ghost, width: 2, dashed: true, label: 'Y₁' });
      }
      p.drawFunction(curFn, { color: p.c.green, width: 3.2, label: Math.abs(st.capitalTech - 1.0) > 0.01 ? 'Y₂' : 'Y₁', draggable: true, onDrag: (_, dy) => setState({ capitalTech: Math.round(Math.max(0.7, Math.min(1.45, st.capitalTech + dy / 50)) * 20) / 20 }) });

      const gdp = curFn(st.employment);
      const prodPerWorker = gdp / st.employment;
      p.drawPoint(st.employment, gdp, {
        color: p.c.text, xLabel: `L=${st.employment}`, yLabel: `Y=${r1(gdp)}`,
        draggable: true, onDrag: (nx) => setState({ employment: Math.round(Math.max(10, Math.min(95, nx))) })
      });

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Real GDP (Y)', value: r1(gdp) },
        { label: 'Employment (L)', value: String(st.employment) },
        { label: 'Labor Productivity (Y/L)', value: r2(prodPerWorker), tone: 'pos' }
      ];
    }
  },

  /* ================================================================
   * 10. FOREIGN EXCHANGE MARKET (FOREX) & EXCHANGE RATES
   * ================================================================ */
  forex: {
    id: 'forex',
    defaultLabels: {
      title: 'Foreign Exchange Market (Market for Euros)',
      xLabel: 'Quantity of Euros (€)',
      yLabel: 'Exchange Rate (CAD per Euro)',
      d: 'D€',
      s: 'S€'
    },
    defaultState: {
      dShift: 0,
      sShift: 0,
      showBaseline: true
    },
    presets: [
      { name: 'Forex Equilibrium', patch: { dShift: 0, sShift: 0 } },
      { name: 'EU Real Interest Rate ↑ (Euro Appreciates)', patch: { dShift: 18, sShift: -12 } },
      { name: 'Canadian Demand for EU Goods ↑ (D€ ↑)', patch: { dShift: 22, sShift: 0 } },
      { name: 'EU Inflation ↑ (Euro Depreciates)', patch: { dShift: -14, sShift: 16 } }
    ],
    controls: [
      { type: 'slider', key: 'dShift', label: 'Shift Demand for Currency (D)', min: -28, max: 28, step: 2 },
      { type: 'slider', key: 'sShift', label: 'Shift Supply of Currency (S)', min: -28, max: 28, step: 2 },
      { type: 'toggle', key: 'showBaseline', label: 'Show Original Baseline Curves' }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        x: 88, w: 632,
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0.5, yMax: 1.7, showTicks: true, tickStepX: 20, tickStepY: 0.2,
        yFormat: (v) => `CA$${v.toFixed(1)}`
      });
      const baseD = (q) => 1.6 - 0.01 * q;
      const baseS = (q) => 0.6 + 0.01 * q;
      const curD = (q) => baseD(q - st.dShift);
      const curS = (q) => baseS(q - st.sShift);

      if (st.showBaseline && st.dShift !== 0) p.drawFunction(baseD, { color: p.c.ghost, width: 2, dashed: true, label: `${lbl.d}₁` });
      if (st.showBaseline && st.sShift !== 0) p.drawFunction(baseS, { color: p.c.ghost, width: 2, dashed: true, label: `${lbl.s}₁` });

      p.drawFunction(curD, { color: p.c.demand, label: st.dShift ? `${lbl.d}₂` : lbl.d, draggable: true, onDrag: (dx) => setState({ dShift: Math.max(-28, Math.min(28, Math.round(st.dShift + dx))) }) });
      p.drawFunction(curS, { color: p.c.supply, label: st.sShift ? `${lbl.s}₂` : lbl.s, draggable: true, onDrag: (dx) => setState({ sShift: Math.max(-28, Math.min(28, Math.round(st.sShift + dx))) }) });

      const eq = findIntersection(curD, curS, 0, 100) || { x: 50, y: 1.1 };
      p.drawPoint(eq.x, eq.y, {
        color: p.c.text, xLabel: 'Q₁', yLabel: `e=CA$${r2(eq.y)}`,
        draggable: true, onDrag: (nx, ny) => {
          const newD = Math.max(-28, Math.min(28, Math.round(nx - (1.6 - ny) / 0.01)));
          const newS = Math.max(-28, Math.min(28, Math.round(nx - (ny - 0.6) / 0.01)));
          setState({ dShift: newD, sShift: newS });
        }
      });

      const diff = eq.y - 1.1;
      const fxStatus = diff > 0.02 ? 'Euro Appreciates (CAD Depreciates)' : diff < -0.02 ? 'Euro Depreciates (CAD Appreciates)' : 'Baseline Exchange Rate';
      const nxEffect = diff > 0.02 ? 'EU Exports ↓, Canadian Exports ↑' : diff < -0.02 ? 'EU Exports ↑, Canadian Exports ↓' : 'Neutral Net Exports';

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Exchange Rate (e)', value: `CA$${r2(eq.y)} / €` },
        { label: 'Currency Movement', value: fxStatus, tone: diff > 0.02 ? 'pos' : diff < -0.02 ? 'neg' : 'warn' },
        { label: 'Net Exports Effect', value: nxEffect }
      ];
    }
  }
};
