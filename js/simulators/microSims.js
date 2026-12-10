import { EconGraph, findIntersection, escapeHtml } from '../graphEngine.js';

const r1 = (n) => (Number.isFinite(n) ? Number(n).toFixed(1) : '—');
const r2 = (n) => (Number.isFinite(n) ? Number(n).toFixed(2) : '—');

export const MICRO_SIMS = {
  /* ================================================================
   * 1. PRODUCTION POSSIBILITIES CURVE (PPC) & COMPARATIVE ADVANTAGE
   * ================================================================ */
  ppc: {
    id: 'ppc',
    defaultLabels: {
      title: 'Production Possibilities Curve (PPC)',
      xLabel: 'Units of Good X',
      yLabel: 'Units of Good Y',
      curve1: 'PPC₁',
      curve2: 'PPC₂'
    },
    defaultState: {
      shape: 'concave', // 'concave' | 'linear' | 'convex'
      maxX: 70,
      maxY: 70,
      shiftX: 0,
      shiftY: 0,
      pointX: 38,
      pointY: 42,
      showBaseline: true
    },
    presets: [
      { name: 'Increasing Opp. Cost', patch: { shape: 'concave', maxX: 70, maxY: 70, shiftX: 0, shiftY: 0, pointX: 38, pointY: 42 } },
      { name: 'Constant Opp. Cost', patch: { shape: 'linear', maxX: 70, maxY: 70, shiftX: 0, shiftY: 0, pointX: 35, pointY: 35 } },
      { name: 'Economic Growth', patch: { shape: 'concave', maxX: 70, maxY: 70, shiftX: 20, shiftY: 20, pointX: 55, pointY: 55 } },
      { name: 'Tech Gain in Good X Only', patch: { shape: 'concave', maxX: 70, maxY: 70, shiftX: 24, shiftY: 0, pointX: 52, pointY: 45 } },
      { name: 'Recession (Inefficient)', patch: { shape: 'concave', maxX: 70, maxY: 70, shiftX: 0, shiftY: 0, pointX: 25, pointY: 25 } }
    ],
    controls: [
      { type: 'select', key: 'shape', label: 'Curve Shape (Opportunity Cost)', options: [
        { value: 'concave', label: 'Bowed Out (Increasing Opp. Cost)' },
        { value: 'linear', label: 'Straight Line (Constant Opp. Cost)' },
        { value: 'convex', label: 'Bowed In (Decreasing Opp. Cost)' }
      ]},
      { type: 'slider', key: 'shiftX', label: 'Shift Good X Capacity', min: -25, max: 25, step: 1 },
      { type: 'slider', key: 'shiftY', label: 'Shift Good Y Capacity', min: -25, max: 25, step: 1 },
      { type: 'slider', key: 'pointX', label: 'Inspect Point A — Good X', min: 5, max: 92, step: 1 },
      { type: 'slider', key: 'pointY', label: 'Inspect Point A — Good Y', min: 5, max: 92, step: 1 },
      { type: 'toggle', key: 'showBaseline', label: 'Show Original PPC₁' }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20
      });
      const exp = st.shape === 'concave' ? 2 : st.shape === 'linear' ? 1 : 0.65;
      const ppcFn = (mx, my) => (x) => {
        if (x < 0 || x > mx) return NaN;
        const t = Math.max(0, 1 - Math.pow(x / mx, exp));
        return my * Math.pow(t, 1 / exp);
      };

      const baseFn = ppcFn(st.maxX, st.maxY);
      const curMx = Math.max(15, st.maxX + st.shiftX);
      const curMy = Math.max(15, st.maxY + st.shiftY);
      const curFn = ppcFn(curMx, curMy);
      const shifted = st.shiftX !== 0 || st.shiftY !== 0;

      if (shifted && st.showBaseline) {
        p.drawFunction(baseFn, { from: 0, to: st.maxX, color: p.c.ghost, width: 2.2, dashed: true, label: lbl.curve1, labelPos: [st.maxX * 0.72, baseFn(st.maxX * 0.72) + 4] });
        p.drawShiftArrow(st.maxX * 0.55, baseFn(st.maxX * 0.55), curMx * 0.55, curFn(curMx * 0.55), p.c.green);
      }

      p.drawFunction(curFn, {
        from: 0, to: curMx, color: p.c.demand, width: 3.2,
        label: shifted ? lbl.curve2 : lbl.curve1,
        labelPos: [curMx * 0.75, curFn(curMx * 0.75) + 5],
        draggable: true,
        onDrag: (dx, dy) => setState({
          shiftX: Math.max(-25, Math.min(25, Math.round(st.shiftX + dx))),
          shiftY: Math.max(-25, Math.min(25, Math.round(st.shiftY + dy)))
        })
      });

      // Evaluate Point A status relative to active PPC
      const yOnCurve = st.pointX <= curMx ? curFn(st.pointX) : -1;
      const diff = st.pointY - yOnCurve;
      let status = 'Efficient (On PPC)';
      let ptColor = p.c.green;
      if (st.pointX > curMx || diff > 2.2) {
        status = 'Unattainable (Outside)';
        ptColor = p.c.supply;
      } else if (diff < -2.2) {
        status = 'Inefficient / Unemployment';
        ptColor = p.c.amber;
      }

      p.drawPoint(st.pointX, st.pointY, {
        color: ptColor, r: 6.5, xLabel: `X=${st.pointX}`, yLabel: `Y=${st.pointY}`, tag: 'A (Drag)',
        draggable: true, onDrag: (nx, ny) => setState({
          pointX: Math.round(Math.max(5, Math.min(92, nx))),
          pointY: Math.round(Math.max(5, Math.min(92, ny)))
        })
      });

      const oppCostX = curMy / curMx;
      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Point A Status', value: status, tone: ptColor === p.c.green ? 'pos' : ptColor === p.c.supply ? 'neg' : 'warn' },
        { label: 'Max Good X', value: r1(curMx) },
        { label: 'Max Good Y', value: r1(curMy) },
        { label: 'Avg Opp. Cost of 1 X', value: `${r2(oppCostX)} Y` },
        { label: 'Avg Opp. Cost of 1 Y', value: `${r2(1 / oppCostX)} X` }
      ];
    }
  },

  /* ================================================================
   * 2. UTILITY (TOTAL UTILITY & MARGINAL UTILITY)
   * ================================================================ */
  utility: {
    id: 'utility',
    defaultLabels: {
      title: 'Total Utility & Marginal Utility',
      xLabel: 'Quantity Consumed',
      yLabel: 'Utility (Utils)',
      tu: 'TU',
      mu: 'MU'
    },
    defaultState: {
      initMU: 24,
      diminishRate: 4,
      qty: 4
    },
    presets: [
      { name: 'Standard Diminishing MU', patch: { initMU: 24, diminishRate: 4, qty: 4 } },
      { name: 'Satiation Point (MU = 0)', patch: { initMU: 24, diminishRate: 4, qty: 6 } },
      { name: 'Negative Marginal Utility', patch: { initMU: 24, diminishRate: 4, qty: 8 } }
    ],
    controls: [
      { type: 'slider', key: 'initMU', label: 'Initial Marginal Utility', min: 10, max: 35, step: 1 },
      { type: 'slider', key: 'diminishRate', label: 'Diminishing Rate', min: 2, max: 7, step: 0.5 },
      { type: 'slider', key: 'qty', label: 'Quantity Consumed (Q)', min: 1, max: 10, step: 1 }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const muFn = (q) => st.initMU - st.diminishRate * q;
      const tuFn = (q) => st.initMU * q - 0.5 * st.diminishRate * q * q;
      const qMaxTU = st.initMU / st.diminishRate;
      const maxTU = tuFn(qMaxTU);
      const yTop = Math.max(80, Math.ceil((maxTU + 15) / 20) * 20);

      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 10, yMin: -20, yMax: yTop, showTicks: true, tickStepX: 2, tickStepY: 20
      });

      p.drawFunction(tuFn, { from: 0, to: 10, color: p.c.demand, width: 3, label: lbl.tu, labelPos: [Math.min(9, qMaxTU + 0.5), tuFn(Math.min(9, qMaxTU + 0.5)) + 6] });
      p.drawFunction(muFn, { from: 0, to: 10, color: p.c.supply, width: 2.8, label: lbl.mu, labelPos: [8.8, muFn(8.8) + 6] });

      const curTU = tuFn(st.qty);
      const curMU = muFn(st.qty);
      p.drawPoint(st.qty, curTU, {
        color: p.c.demand, dropX: true, dropY: true, xLabel: `Q=${st.qty}`, yLabel: `TU=${r1(curTU)}`,
        draggable: true, onDrag: (nx) => setState({ qty: Math.round(Math.max(1, Math.min(10, nx))) })
      });
      p.drawPoint(st.qty, curMU, { color: p.c.supply, dropX: false, dropY: true, yLabel: `MU=${r1(curMU)}` });

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Quantity (Q)', value: String(st.qty) },
        { label: 'Total Utility (TU)', value: `${r1(curTU)} utils` },
        { label: 'Marginal Utility (MU)', value: `${r1(curMU)} utils`, tone: curMU > 0 ? 'pos' : curMU < 0 ? 'neg' : 'warn' },
        { label: 'TU Peaks At', value: `Q = ${r1(qMaxTU)} (MU = 0)` }
      ];
    }
  },

  /* ================================================================
   * 3. SUPPLY & DEMAND (EQUILIBRIUM, SURPLUS, CONTROLS, TAX/SUBSIDY)
   * ================================================================ */
  supply_demand: {
    id: 'supply_demand',
    defaultLabels: {
      title: 'Supply & Demand Market',
      xLabel: 'Quantity',
      yLabel: 'Price (CA$)',
      demand: 'D',
      supply: 'S'
    },
    defaultState: {
      dShift: 0,
      sShift: 0,
      dSlope: 1,
      sSlope: 1,
      policy: 'none', // 'none' | 'ceiling' | 'floor' | 'tax' | 'subsidy'
      policyVal: 35,
      taxAmt: 16,
      showSurplus: true,
      showBaseline: true
    },
    presets: [
      { name: 'Market Equilibrium', patch: { dShift: 0, sShift: 0, dSlope: 1, sSlope: 1, policy: 'none', showSurplus: true } },
      { name: 'Demand Increase', patch: { dShift: 18, sShift: 0, policy: 'none', showSurplus: true } },
      { name: 'Supply Decrease', patch: { dShift: 0, sShift: -18, policy: 'none', showSurplus: true } },
      { name: 'Binding Price Ceiling', patch: { dShift: 0, sShift: 0, policy: 'ceiling', policyVal: 35, showSurplus: true } },
      { name: 'Binding Price Floor', patch: { dShift: 0, sShift: 0, policy: 'floor', policyVal: 65, showSurplus: true } },
      { name: 'Per-Unit Excise Tax', patch: { dShift: 0, sShift: 0, policy: 'tax', taxAmt: 18, showSurplus: true } },
      { name: 'Per-Unit Subsidy', patch: { dShift: 0, sShift: 0, policy: 'subsidy', taxAmt: 16, showSurplus: true } },
      { name: 'Inelastic Demand + Tax', patch: { dShift: 0, sShift: 0, dSlope: 2.2, sSlope: 0.7, policy: 'tax', taxAmt: 18, showSurplus: true } }
    ],
    controls: [
      { type: 'slider', key: 'dShift', label: 'Shift Demand (Left / Right)', min: -30, max: 30, step: 2 },
      { type: 'slider', key: 'sShift', label: 'Shift Supply (Left / Right)', min: -30, max: 30, step: 2 },
      { type: 'slider', key: 'dSlope', label: 'Demand Steepness (Inelastic ↑)', min: 0.4, max: 2.5, step: 0.1 },
      { type: 'slider', key: 'sSlope', label: 'Supply Steepness (Inelastic ↑)', min: 0.4, max: 2.5, step: 0.1 },
      { type: 'select', key: 'policy', label: 'Government Intervention', options: [
        { value: 'none', label: 'None (Free Market)' },
        { value: 'ceiling', label: 'Price Ceiling' },
        { value: 'floor', label: 'Price Floor' },
        { value: 'tax', label: 'Per-Unit Excise Tax' },
        { value: 'subsidy', label: 'Per-Unit Subsidy' }
      ]},
      { type: 'slider', key: 'policyVal', label: 'Price Ceiling / Floor Level', min: 15, max: 85, step: 1 },
      { type: 'slider', key: 'taxAmt', label: 'Per-Unit Tax / Subsidy (CA$)', min: 4, max: 32, step: 2 },
      { type: 'toggle', key: 'showSurplus', label: 'Shade CS, PS, Tax & DWL' },
      { type: 'toggle', key: 'showBaseline', label: 'Show Original Baseline Curves' }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20
      });

      const baseD = (q) => 50 - st.dSlope * (q - 50);
      const baseS = (q) => 50 + st.sSlope * (q - 50);
      const curD = (q) => baseD(q - st.dShift);
      const curS = (q) => baseS(q - st.sShift);

      const eq = findIntersection(curD, curS, 0, 100) || { x: 50, y: 50 };
      const qe = eq.x, pe = eq.y;

      const d0 = curD(0), s0 = curS(0);
      const qOfD = (price) => 50 + st.dShift + (50 - price) / st.dSlope;
      const qOfS = (price) => 50 + st.sShift + (price - 50) / st.sSlope;

      // Baseline dashed curves if shifted
      if (st.showBaseline && st.dShift !== 0) {
        p.drawFunction(baseD, { color: p.c.ghost, width: 2, dashed: true, label: `${lbl.demand}₁` });
      }
      if (st.showBaseline && st.sShift !== 0) {
        p.drawFunction(baseS, { color: p.c.ghost, width: 2, dashed: true, label: `${lbl.supply}₁` });
      }

      let metrics = [];

      if (st.policy === 'none') {
        if (st.showSurplus) {
          p.shadePolygon([[0, pe], [qe, pe], [0, Math.min(100, d0)]], p.c.csFill, 'CS', p.c.demand);
          p.shadePolygon([[0, pe], [qe, pe], [0, Math.max(0, s0)]], p.c.psFill, 'PS', p.c.supply);
        }
        p.drawFunction(curD, { color: p.c.demand, label: st.dShift ? `${lbl.demand}₂` : lbl.demand, draggable: true, onDrag: (dx) => setState({ dShift: Math.max(-30, Math.min(30, Math.round(st.dShift + dx))) }) });
        p.drawFunction(curS, { color: p.c.supply, label: st.sShift ? `${lbl.supply}₂` : lbl.supply, draggable: true, onDrag: (dx) => setState({ sShift: Math.max(-30, Math.min(30, Math.round(st.sShift + dx))) }) });
        p.drawPoint(qe, pe, {
          color: p.c.text, xLabel: 'Qe', yLabel: 'Pe',
          draggable: true, onDrag: (nx, ny) => {
            const newD = Math.max(-30, Math.min(30, Math.round(nx - 50 + (ny - 50) / st.dSlope)));
            const newS = Math.max(-30, Math.min(30, Math.round(nx - 50 - (ny - 50) / st.sSlope)));
            setState({ dShift: newD, sShift: newS });
          }
        });

        const cs = 0.5 * qe * Math.max(0, d0 - pe);
        const ps = 0.5 * qe * Math.max(0, pe - s0);
        const ped = (pe / Math.max(0.1, qe)) / st.dSlope;
        metrics = [
          { label: 'Equilibrium Price (Pe)', value: `CA$${r1(pe)}` },
          { label: 'Equilibrium Qty (Qe)', value: r1(qe) },
          { label: 'Consumer Surplus', value: `CA$${r1(cs)}`, tone: 'pos' },
          { label: 'Producer Surplus', value: `CA$${r1(ps)}` },
          { label: '|PED| at Eq.', value: `${r2(ped)} (${ped > 1 ? 'Elastic' : ped < 1 ? 'Inelastic' : 'Unit'})` }
        ];
      } else if (st.policy === 'ceiling' || st.policy === 'floor') {
        const pc = st.policyVal;
        const isCeiling = st.policy === 'ceiling';
        const binding = isCeiling ? pc < pe : pc > pe;
        const qd = Math.max(0, Math.min(100, qOfD(pc)));
        const qs = Math.max(0, Math.min(100, qOfS(pc)));
        const qTrans = binding ? Math.min(qd, qs) : qe;

        if (st.showSurplus && binding) {
          const pHigh = curD(qTrans);
          const pLow = curS(qTrans);
          p.shadePolygon([[0, pc], [qTrans, pc], [qTrans, pHigh], [0, Math.min(100, d0)]], p.c.csFill, 'CS', p.c.demand);
          p.shadePolygon([[0, pc], [qTrans, pc], [qTrans, pLow], [0, Math.max(0, s0)]], p.c.psFill, 'PS', p.c.supply);
          p.shadePolygon([[qTrans, pLow], [qTrans, pHigh], [qe, pe]], p.c.dwlFill, 'DWL', p.c.amber);
        }
        p.drawFunction(curD, { color: p.c.demand, label: lbl.demand, draggable: true, onDrag: (dx) => setState({ dShift: Math.max(-30, Math.min(30, Math.round(st.dShift + dx))) }) });
        p.drawFunction(curS, { color: p.c.supply, label: lbl.supply, draggable: true, onDrag: (dx) => setState({ sShift: Math.max(-30, Math.min(30, Math.round(st.sShift + dx))) }) });
        p.drawHorizontal(pc, { color: p.c.purple, dashed: false, label: isCeiling ? 'Price Ceiling' : 'Price Floor', axisLabel: isCeiling ? 'Pc' : 'Pf', draggable: true, onDrag: (ny) => setState({ policyVal: Math.max(15, Math.min(85, Math.round(ny))) }) });
        p.drawPoint(qe, pe, { color: p.c.ghost, r: 4, dropX: false, dropY: false });
        if (binding) {
          p.drawPoint(qs, pc, { color: p.c.supply, r: 4.5, dropY: false, xLabel: 'Qs' });
          p.drawPoint(qd, pc, { color: p.c.demand, r: 4.5, dropY: false, xLabel: 'Qd' });
        }
        const dwl = binding ? 0.5 * (qe - qTrans) * Math.abs(curD(qTrans) - curS(qTrans)) : 0;
        const gap = Math.abs(qd - qs);
        metrics = [
          { label: isCeiling ? 'Price Ceiling' : 'Price Floor', value: `CA$${pc} (${binding ? 'Binding' : 'Non-Binding'})`, tone: binding ? 'warn' : 'pos' },
          { label: isCeiling ? 'Shortage (Qd − Qs)' : 'Surplus (Qs − Qd)', value: binding ? r1(gap) : '0', tone: binding ? 'neg' : 'pos' },
          { label: 'Qty Transacted', value: r1(qTrans) },
          { label: 'Deadweight Loss', value: `CA$${r1(dwl)}`, tone: dwl > 0 ? 'neg' : 'pos' }
        ];
      } else if (st.policy === 'tax') {
        const sTax = (q) => curS(q) + st.taxAmt;
        const eqT = findIntersection(curD, sTax, 0, 100) || { x: qe, y: pe };
        const qt = eqT.x;
        const pb = eqT.y;
        const psell = curS(qt);

        if (st.showSurplus) {
          p.shadePolygon([[0, pb], [qt, pb], [0, Math.min(100, d0)]], p.c.csFill, 'CS', p.c.demand);
          p.shadePolygon([[0, psell], [qt, psell], [0, Math.max(0, s0)]], p.c.psFill, 'PS', p.c.supply);
          p.shadePolygon([[0, psell], [qt, psell], [qt, pb], [0, pb]], p.c.taxFill, 'Tax Rev', p.c.purple);
          p.shadePolygon([[qt, psell], [qt, pb], [qe, pe]], p.c.dwlFill, 'DWL', p.c.amber);
        }
        p.drawFunction(curD, { color: p.c.demand, label: lbl.demand, draggable: true, onDrag: (dx) => setState({ dShift: Math.max(-30, Math.min(30, Math.round(st.dShift + dx))) }) });
        p.drawFunction(curS, { color: p.c.supply, label: lbl.supply, draggable: true, onDrag: (dx) => setState({ sShift: Math.max(-30, Math.min(30, Math.round(st.sShift + dx))) }) });
        p.drawFunction(sTax, { color: p.c.purple, label: `${lbl.supply} + Tax` });
        p.drawPoint(qt, pb, { color: p.c.purple, xLabel: 'Qt', yLabel: 'Pb' });
        p.drawPoint(qt, psell, { color: p.c.supply, dropX: false, yLabel: 'Ps' });
        p.drawPoint(qe, pe, { color: p.c.ghost, r: 4, dropX: true, dropY: false, xLabel: 'Qe' });

        const taxRev = st.taxAmt * qt;
        const dwl = 0.5 * (qe - qt) * st.taxAmt;
        const buyerShare = ((pb - pe) / st.taxAmt) * 100;
        metrics = [
          { label: 'Buyer Price (Pb)', value: `CA$${r1(pb)}` },
          { label: 'Seller Price (Ps)', value: `CA$${r1(psell)}` },
          { label: 'Tax Revenue', value: `CA$${r1(taxRev)}` },
          { label: 'Buyer / Seller Burden', value: `${r1(buyerShare)}% / ${r1(100 - buyerShare)}%` },
          { label: 'Deadweight Loss', value: `CA$${r1(dwl)}`, tone: 'neg' }
        ];
      } else if (st.policy === 'subsidy') {
        const sSub = (q) => curS(q) - st.taxAmt;
        const eqSub = findIntersection(curD, sSub, 0, 100) || { x: qe, y: pe };
        const qsub = eqSub.x;
        const pb = eqSub.y;
        const psell = curS(qsub);

        if (st.showSurplus) {
          p.shadePolygon([[qe, pe], [qsub, pb], [qsub, psell]], p.c.dwlFill, 'DWL', p.c.amber);
        }
        p.drawFunction(curD, { color: p.c.demand, label: lbl.demand, draggable: true, onDrag: (dx) => setState({ dShift: Math.max(-30, Math.min(30, Math.round(st.dShift + dx))) }) });
        p.drawFunction(curS, { color: p.c.supply, label: lbl.supply, draggable: true, onDrag: (dx) => setState({ sShift: Math.max(-30, Math.min(30, Math.round(st.sShift + dx))) }) });
        p.drawFunction(sSub, { color: p.c.green, label: `${lbl.supply} − Sub` });
        p.drawPoint(qsub, pb, { color: p.c.green, xLabel: 'Qsub', yLabel: 'Pb' });
        p.drawPoint(qsub, psell, { color: p.c.supply, dropX: false, yLabel: 'Ps' });
        p.drawPoint(qe, pe, { color: p.c.ghost, r: 4, dropX: true, dropY: false, xLabel: 'Qe' });

        const govCost = st.taxAmt * qsub;
        const dwl = 0.5 * (qsub - qe) * st.taxAmt;
        metrics = [
          { label: 'Buyer Price (Pb)', value: `CA$${r1(pb)}`, tone: 'pos' },
          { label: 'Seller Receives (Ps)', value: `CA$${r1(psell)}`, tone: 'pos' },
          { label: 'Gov. Subsidy Cost', value: `CA$${r1(govCost)}`, tone: 'warn' },
          { label: 'Deadweight Loss', value: `CA$${r1(dwl)}`, tone: 'neg' }
        ];
      }

      container.innerHTML = '';
      container.appendChild(g.svg);
      return metrics;
    }
  },

  /* ================================================================
   * 4. INTERNATIONAL TRADE & TARIFFS (DOMESTIC MARKET)
   * ================================================================ */
  intl_trade: {
    id: 'intl_trade',
    defaultLabels: {
      title: 'Domestic Market & International Trade',
      xLabel: 'Quantity',
      yLabel: 'Price (CA$)',
      demand: 'D (Domestic)',
      supply: 'S (Domestic)'
    },
    defaultState: {
      worldPrice: 30,
      tariff: 12,
      showShading: true
    },
    presets: [
      { name: 'Free Trade (Imports)', patch: { worldPrice: 30, tariff: 0, showShading: true } },
      { name: 'Import Tariff (Pw + t)', patch: { worldPrice: 28, tariff: 12, showShading: true } },
      { name: 'Exporting Country (Pw > Pe)', patch: { worldPrice: 70, tariff: 0, showShading: true } }
    ],
    controls: [
      { type: 'slider', key: 'worldPrice', label: 'World Price (Pw)', min: 15, max: 80, step: 1 },
      { type: 'slider', key: 'tariff', label: 'Per-Unit Tariff (t)', min: 0, max: 25, step: 1 },
      { type: 'toggle', key: 'showShading', label: 'Shade CS, PS, Tariff Rev & DWL' }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20
      });
      const D = (q) => 95 - 0.9 * q;
      const S = (q) => 5 + 0.9 * q;
      const qOfD = (pr) => (95 - pr) / 0.9;
      const qOfS = (pr) => (pr - 5) / 0.9;
      const pe = 50, qe = 50;

      const pw = st.worldPrice;
      const isImporter = pw < pe;
      const pt = isImporter ? Math.min(pe, pw + st.tariff) : pw;

      const qsW = Math.max(0, qOfS(pw));
      const qdW = Math.max(0, qOfD(pw));
      const qsT = Math.max(0, qOfS(pt));
      const qdT = Math.max(0, qOfD(pt));

      if (st.showShading && isImporter) {
        p.shadePolygon([[0, pt], [qdT, pt], [0, 95]], p.c.csFill, 'CS', p.c.demand);
        p.shadePolygon([[0, pt], [qsT, pt], [0, 5]], p.c.psFill, 'PS', p.c.supply);
        if (pt > pw) {
          p.shadePolygon([[qsT, pw], [qdT, pw], [qdT, pt], [qsT, pt]], p.c.taxFill, 'Tariff Rev', p.c.purple);
          p.shadePolygon([[qsW, pw], [qsT, pw], [qsT, pt]], p.c.dwlFill, 'DWL', p.c.amber);
          p.shadePolygon([[qdT, pw], [qdW, pw], [qdT, pt]], p.c.dwlFill, 'DWL', p.c.amber);
        }
      } else if (st.showShading && !isImporter) {
        p.shadePolygon([[0, pw], [qdW, pw], [0, 95]], p.c.csFill, 'CS', p.c.demand);
        p.shadePolygon([[0, pw], [qsW, pw], [0, 5]], p.c.psFill, 'PS', p.c.supply);
      }

      p.drawFunction(D, { color: p.c.demand, label: lbl.demand });
      p.drawFunction(S, { color: p.c.supply, label: lbl.supply });
      p.drawHorizontal(pw, { color: p.c.green, label: 'Pw', axisLabel: 'Pw', draggable: true, onDrag: (ny) => setState({ worldPrice: Math.max(15, Math.min(80, Math.round(ny))) }) });
      if (isImporter && st.tariff > 0) {
        p.drawHorizontal(pt, { color: p.c.purple, label: 'Pw + t', axisLabel: 'Pt' });
      }
      p.drawPoint(qsT, pt, { color: p.c.supply, dropY: false, xLabel: 'Qs' });
      p.drawPoint(qdT, pt, {
        color: p.c.demand, dropY: false, xLabel: 'Qd',
        draggable: true, onDrag: (_, ny) => setState({ worldPrice: Math.round(Math.max(15, Math.min(80, ny - (isImporter ? st.tariff : 0)))) })
      });

      const imports = isImporter ? Math.max(0, qdT - qsT) : 0;
      const exports = !isImporter ? Math.max(0, qsW - qdW) : 0;
      const tariffRev = isImporter ? (pt - pw) * imports : 0;
      const dwl = isImporter && pt > pw ? 0.5 * (qsT - qsW) * (pt - pw) + 0.5 * (qdW - qdT) * (pt - pw) : 0;

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Trade Status', value: isImporter ? 'Net Importer' : 'Net Exporter' },
        { label: isImporter ? 'Imports (Qd − Qs)' : 'Exports (Qs − Qd)', value: r1(isImporter ? imports : exports) },
        { label: 'Tariff Revenue', value: `CA$${r1(tariffRev)}` },
        { label: 'Deadweight Loss', value: `CA$${r1(dwl)}`, tone: dwl > 0 ? 'neg' : 'pos' }
      ];
    }
  },

  /* ================================================================
   * 5. PRODUCTION FUNCTION (TP, MP, AP)
   * ================================================================ */
  production_fn: {
    id: 'production_fn',
    defaultLabels: {
      title: 'Short-Run Production Function (TP, MP, AP)',
      xLabel: 'Quantity of Labor (Workers)',
      yLabel: 'Output (Units)',
      tp: 'TP',
      mp: 'MP',
      ap: 'AP'
    },
    defaultState: {
      workers: 5,
      productivity: 1.0
    },
    presets: [
      { name: 'Increasing Marginal Returns', patch: { workers: 2, productivity: 1.0 } },
      { name: 'Diminishing Marginal Returns', patch: { workers: 5, productivity: 1.0 } },
      { name: 'Negative Marginal Returns', patch: { workers: 9, productivity: 1.0 } }
    ],
    controls: [
      { type: 'slider', key: 'workers', label: 'Workers Hired (L)', min: 1, max: 10, step: 0.5 },
      { type: 'slider', key: 'productivity', label: 'Technology / Capital Multiplier', min: 0.7, max: 1.4, step: 0.1 }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const k = st.productivity;
      const tp = (L) => k * (6 * L * L - 0.5 * L * L * L);
      const mp = (L) => k * (12 * L - 1.5 * L * L);
      const ap = (L) => (L <= 0 ? 0 : k * (6 * L - 0.5 * L * L));

      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 10, yMin: -30, yMax: 200, showTicks: true, tickStepX: 2, tickStepY: 40
      });

      p.drawFunction(tp, { from: 0, to: 10, color: p.c.demand, width: 3, label: lbl.tp, labelPos: [7.6, tp(7.6) + 10] });
      p.drawFunction(mp, { from: 0, to: 10, color: p.c.supply, width: 2.6, label: lbl.mp, labelPos: [8.8, mp(8.8) - 8] });
      p.drawFunction(ap, { from: 0, to: 10, color: p.c.green, width: 2.6, label: lbl.ap, labelPos: [8.8, ap(8.8) + 8] });

      const curTP = tp(st.workers);
      const curMP = mp(st.workers);
      const curAP = ap(st.workers);
      p.drawPoint(st.workers, curTP, {
        color: p.c.demand, dropX: true, dropY: false, xLabel: `L=${st.workers}`,
        draggable: true, onDrag: (nx) => setState({ workers: Math.round(Math.max(1, Math.min(10, nx)) * 2) / 2 })
      });
      p.drawPoint(st.workers, curMP, { color: p.c.supply, dropX: false, dropY: false });
      p.drawPoint(st.workers, curAP, { color: p.c.green, dropX: false, dropY: false });

      const stage = st.workers < 4 ? 'Increasing Marginal Returns' : st.workers <= 8 ? 'Diminishing Marginal Returns' : 'Negative Marginal Returns';
      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Production Stage', value: stage, tone: curMP < 0 ? 'neg' : st.workers < 4 ? 'pos' : 'warn' },
        { label: 'Total Product (TP)', value: r1(curTP) },
        { label: 'Marginal Product (MP)', value: r1(curMP), tone: curMP < 0 ? 'neg' : 'pos' },
        { label: 'Average Product (AP)', value: r1(curAP) }
      ];
    }
  },

  /* ================================================================
   * 6. SHORT-RUN COSTS (PER-UNIT & TOTAL COSTS)
   * ================================================================ */
  sr_costs: {
    id: 'sr_costs',
    defaultLabels: {
      title: 'Short-Run Production Costs',
      xLabel: 'Quantity of Output (Q)',
      yLabel: 'Cost (CA$)',
      mc: 'MC',
      atc: 'ATC',
      avc: 'AVC',
      afc: 'AFC'
    },
    defaultState: {
      viewMode: 'per_unit', // 'per_unit' | 'total'
      fixedCost: 120,
      wageFactor: 1.0,
      qty: 6
    },
    presets: [
      { name: 'Per-Unit Cost Curves', patch: { viewMode: 'per_unit', fixedCost: 120, wageFactor: 1.0, qty: 6 } },
      { name: 'Higher Fixed Cost (Rent ↑)', patch: { viewMode: 'per_unit', fixedCost: 200, wageFactor: 1.0, qty: 6 } },
      { name: 'Higher Variable Cost (Wage ↑)', patch: { viewMode: 'per_unit', fixedCost: 120, wageFactor: 1.4, qty: 6 } },
      { name: 'Total Cost Curves (TC/TVC/TFC)', patch: { viewMode: 'total', fixedCost: 120, wageFactor: 1.0, qty: 6 } }
    ],
    controls: [
      { type: 'select', key: 'viewMode', label: 'Graph Type', options: [
        { value: 'per_unit', label: 'Per-Unit Costs (MC, ATC, AVC, AFC)' },
        { value: 'total', label: 'Total Costs (TC, TVC, TFC)' }
      ]},
      { type: 'slider', key: 'fixedCost', label: 'Total Fixed Cost (TFC CA$)', min: 40, max: 240, step: 10 },
      { type: 'slider', key: 'wageFactor', label: 'Variable Input Cost Factor', min: 0.6, max: 1.6, step: 0.1 },
      { type: 'slider', key: 'qty', label: 'Inspect Output (Q)', min: 1, max: 10, step: 0.5 }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const k = st.wageFactor;
      const tfc = st.fixedCost;
      const tvc = (q) => k * (0.8 * q * q * q - 7 * q * q + 30 * q);
      const tc = (q) => tfc + tvc(q);
      const mc = (q) => k * (2.4 * q * q - 14 * q + 30);
      const avc = (q) => k * (0.8 * q * q - 7 * q + 30);
      const afc = (q) => tfc / q;
      const atc = (q) => afc(q) + avc(q);
      const dragQ = (nx) => setState({ qty: Math.round(Math.max(1, Math.min(10, nx)) * 2) / 2 });

      if (st.viewMode === 'per_unit') {
        const p = g.addPanel({
          title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
          xMin: 0, xMax: 10, yMin: 0, yMax: 120, showTicks: true, tickStepX: 2, tickStepY: 20
        });
        p.drawFunction(mc, { from: 0.3, to: 10, color: p.c.mc, width: 3, label: lbl.mc });
        p.drawFunction(atc, { from: 1.1, to: 10, color: p.c.atc, width: 2.8, label: lbl.atc });
        p.drawFunction(avc, { from: 0.3, to: 10, color: p.c.avc, width: 2.6, label: lbl.avc });
        p.drawFunction(afc, { from: 1.1, to: 10, color: p.c.afc, width: 2, dashed: true, label: lbl.afc });

        p.drawPoint(st.qty, mc(st.qty), { color: p.c.mc, dropX: true, dropY: false, xLabel: `Q=${st.qty}`, draggable: true, onDrag: dragQ });
        p.drawPoint(st.qty, atc(st.qty), { color: p.c.atc, dropX: false, dropY: false });
        p.drawPoint(st.qty, avc(st.qty), { color: p.c.avc, dropX: false, dropY: false });
      } else {
        const p = g.addPanel({
          title: 'Total Costs in the Short Run', xLabel: lbl.xLabel, yLabel: 'Total Cost (CA$)',
          xMin: 0, xMax: 10, yMin: 0, yMax: 700, showTicks: true, tickStepX: 2, tickStepY: 100
        });
        p.drawFunction(tc, { from: 0, to: 10, color: p.c.atc, width: 3, label: 'TC' });
        p.drawFunction(tvc, { from: 0, to: 10, color: p.c.avc, width: 2.8, label: 'TVC' });
        p.drawHorizontal(tfc, { color: p.c.afc, dashed: true, label: 'TFC' });
        p.drawPoint(st.qty, tc(st.qty), { color: p.c.atc, dropX: true, dropY: true, xLabel: `Q=${st.qty}`, yLabel: `CA$${r1(tc(st.qty))}`, draggable: true, onDrag: dragQ });
      }

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'MC at Q', value: `CA$${r1(mc(st.qty))}` },
        { label: 'ATC at Q', value: `CA$${r1(atc(st.qty))}` },
        { label: 'AVC at Q', value: `CA$${r1(avc(st.qty))}` },
        { label: 'AFC (ATC − AVC)', value: `CA$${r1(afc(st.qty))}` },
        { label: 'Total Cost (TC)', value: `CA$${r1(tc(st.qty))}` }
      ];
    }
  },

  /* ================================================================
   * 7. LONG-RUN COSTS (LRATC & ECONOMIES OF SCALE)
   * ================================================================ */
  lr_costs: {
    id: 'lr_costs',
    defaultLabels: {
      title: 'Long-Run Average Total Cost (LRATC)',
      xLabel: 'Quantity of Output',
      yLabel: 'Average Cost (CA$)',
      lratc: 'LRATC'
    },
    defaultState: {
      qty: 30,
      showSRATCs: true
    },
    presets: [
      { name: 'Economies of Scale', patch: { qty: 22, showSRATCs: true } },
      { name: 'Constant Returns / MES', patch: { qty: 50, showSRATCs: true } },
      { name: 'Diseconomies of Scale', patch: { qty: 80, showSRATCs: true } }
    ],
    controls: [
      { type: 'slider', key: 'qty', label: 'Firm Scale / Output (Q)', min: 10, max: 90, step: 2 },
      { type: 'toggle', key: 'showSRATCs', label: 'Show Short-Run ATC Envelope' }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20
      });
      const lratc = (q) => {
        if (q < 40) return 30 + 0.035 * Math.pow(40 - q, 2);
        if (q <= 60) return 30;
        return 30 + 0.035 * Math.pow(q - 60, 2);
      };

      if (st.showSRATCs) {
        [22, 50, 78].forEach((c0, idx) => {
          const sr = (q) => lratc(c0) + 0.08 * Math.pow(q - c0, 2);
          p.drawFunction(sr, { from: Math.max(5, c0 - 18), to: Math.min(95, c0 + 18), color: p.c.ghost, width: 1.8, dashed: true, label: `SRATC${idx + 1}`, labelPos: [c0, lratc(c0) - 7] });
        });
      }

      p.drawFunction(lratc, { from: 8, to: 92, color: p.c.atc, width: 3.4, label: lbl.lratc });
      p.drawVertical(40, { color: p.c.green, width: 1.5, dashed: true, axisLabel: 'MES' });
      p.drawVertical(60, { color: p.c.amber, width: 1.5, dashed: true });
      p.drawLabel(22, 86, 'Economies of Scale', { color: p.c.green, size: 11.5 });
      p.drawLabel(50, 86, 'Constant Returns', { color: p.c.muted, size: 11.5 });
      p.drawLabel(80, 86, 'Diseconomies', { color: p.c.supply, size: 11.5 });

      const curC = lratc(st.qty);
      p.drawPoint(st.qty, curC, {
        color: p.c.atc, xLabel: `Q=${st.qty}`, yLabel: `CA$${r1(curC)}`,
        draggable: true, onDrag: (nx) => setState({ qty: Math.round(Math.max(10, Math.min(90, nx))) })
      });

      const zone = st.qty < 40 ? 'Economies of Scale' : st.qty <= 60 ? 'Constant Returns to Scale' : 'Diseconomies of Scale';
      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Scale Region', value: zone, tone: st.qty < 40 ? 'pos' : st.qty > 60 ? 'neg' : 'warn' },
        { label: 'Output (Q)', value: String(st.qty) },
        { label: 'LRATC', value: `CA$${r1(curC)}` },
        { label: 'Min. Efficient Scale (MES)', value: 'Q = 40' }
      ];
    }
  },

  /* ================================================================
   * 8. PERFECT COMPETITION (SIDE-BY-SIDE MARKET & FIRM)
   * ================================================================ */
  perfect_comp: {
    id: 'perfect_comp',
    defaultLabels: {
      titleMarket: 'Market (Industry)',
      titleFirm: 'Representative Firm',
      xLabel: 'Quantity',
      yLabel: 'Price / Cost (CA$)'
    },
    defaultState: {
      dShift: 0,
      sShift: 0,
      showProfit: true
    },
    presets: [
      { name: 'Long-Run Equilibrium (Zero Profit)', patch: { dShift: 0, sShift: 0, showProfit: true } },
      { name: 'Short-Run Economic Profit', patch: { dShift: 24, sShift: 0, showProfit: true } },
      { name: 'Short-Run Loss (Produce)', patch: { dShift: -16, sShift: 0, showProfit: true } },
      { name: 'Shutdown Point (P < AVC)', patch: { dShift: -34, sShift: 0, showProfit: true } }
    ],
    controls: [
      { type: 'slider', key: 'dShift', label: 'Shift Market Demand', min: -36, max: 32, step: 2 },
      { type: 'slider', key: 'sShift', label: 'Shift Market Supply (Entry/Exit)', min: -30, max: 30, step: 2 },
      { type: 'toggle', key: 'showProfit', label: 'Shade Economic Profit / Loss' },
      { type: 'action', label: 'Simulate Long-Run Adjustment →', onClick: (st, setState) => {
        // Long-run equilibrium occurs when market price equals min ATC (~46.7)
        // Market P = 46.7 + 0.5*(dShift - sShift), so sShift = dShift restores P = 46.7
        setState({ sShift: st.dShift });
      }}
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph(920, 470);
      const pm = g.addPanel({
        x: 66, y: 52, w: 354, h: 350,
        title: lbl.titleMarket, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100
      });
      const pf = g.addPanel({
        x: 518, y: 52, w: 354, h: 350,
        title: lbl.titleFirm, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 12, yMin: 0, yMax: 100
      });

      const mc = (q) => 2.4 * q * q - 14 * q + 36;
      const avc = (q) => 0.8 * q * q - 7 * q + 36;
      const atc = (q) => 96 / q + avc(q);
      const lrPrice = 38.8;

      const mD = (q) => lrPrice - (q - 50 - st.dShift);
      const mS = (q) => lrPrice + (q - 50 - st.sShift);
      const eq = findIntersection(mD, mS, 0, 100) || { x: 50, y: lrPrice };
      const price = Math.max(8, Math.min(92, eq.y));

      pm.drawFunction(mD, { color: pm.c.demand, label: 'D', draggable: true, onDrag: (dx) => setState({ dShift: Math.max(-36, Math.min(32, Math.round(st.dShift + dx))) }) });
      pm.drawFunction(mS, { color: pm.c.supply, label: 'S', draggable: true, onDrag: (dx) => setState({ sShift: Math.max(-30, Math.min(30, Math.round(st.sShift + dx))) }) });
      pm.drawPoint(eq.x, price, {
        color: pm.c.text, xLabel: 'Qm', yLabel: 'Pm',
        draggable: true, onDrag: (nx, ny) => {
          const newD = Math.max(-36, Math.min(32, Math.round(nx - 50 + (ny - lrPrice))));
          const newS = Math.max(-30, Math.min(30, Math.round(nx - 50 - (ny - lrPrice))));
          setState({ dShift: newD, sShift: newS });
        }
      });

      // Find firm profit-maximizing q where MC(q) = price (on rising branch q >= 3)
      const qOptObj = findIntersection(mc, () => price, 3.0, 11.5);
      const qf = qOptObj ? qOptObj.x : 0;
      const minAVC = avc(4.375); // ~20.7
      const shutdown = price < minAVC;
      const qProd = shutdown ? 0 : qf;
      const atcAtQ = qProd > 0 ? atc(qProd) : 0;
      const profit = qProd > 0 ? (price - atcAtQ) * qProd : -96;

      if (st.showProfit && qProd > 0 && Math.abs(price - atcAtQ) > 0.8) {
        const isPos = price > atcAtQ;
        pf.shadePolygon(
          [[0, atcAtQ], [qProd, atcAtQ], [qProd, price], [0, price]],
          isPos ? pf.c.profitFill : pf.c.lossFill,
          isPos ? 'Profit' : 'Loss',
          isPos ? pf.c.green : pf.c.supply
        );
      }

      pf.drawFunction(mc, { from: 0.4, to: 11, color: pf.c.mc, width: 3, label: 'MC' });
      pf.drawFunction(atc, { from: 1.5, to: 11, color: pf.c.atc, width: 2.8, label: 'ATC' });
      pf.drawFunction(avc, { from: 0.4, to: 11, color: pf.c.avc, width: 2.4, label: 'AVC' });
      pf.drawHorizontal(price, { color: pf.c.demand, width: 2.8, label: 'D=MR=AR=P', axisLabel: 'Pf' });

      if (!shutdown && qProd > 0) {
        pf.drawPoint(qProd, price, { color: pf.c.text, xLabel: 'Qf', dropY: false });
        pf.drawPoint(qProd, atcAtQ, { color: pf.c.atc, r: 4, dropX: false, yLabel: 'ATC' });
      }

      const status = shutdown ? 'Shut Down (P < AVC)' : profit > 4 ? 'Economic Profit (Firms Enter LR)' : profit < -4 ? 'Economic Loss (Firms Exit LR)' : 'Long-Run Equilibrium (Normal Profit)';
      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Market Price (Pm = Pf)', value: `CA$${r1(price)}` },
        { label: 'Firm Output (Qf)', value: shutdown ? '0 (Shutdown)' : r2(qProd) },
        { label: 'ATC at Qf', value: shutdown ? '—' : `CA$${r1(atcAtQ)}` },
        { label: 'Economic Profit', value: `CA$${r1(profit)}`, tone: profit > 4 ? 'pos' : profit < -4 ? 'neg' : 'warn' },
        { label: 'Firm Decision', value: status }
      ];
    }
  },

  /* ================================================================
   * 9. MONOPOLY & PRICE DISCRIMINATION
   * ================================================================ */
  monopoly: {
    id: 'monopoly',
    defaultLabels: {
      title: 'Single-Price Monopoly',
      xLabel: 'Quantity',
      yLabel: 'Price / Cost (CA$)',
      d: 'D',
      mr: 'MR',
      mc: 'MC',
      atc: 'ATC'
    },
    defaultState: {
      dShift: 0,
      costShift: 0,
      priceDiscrim: false,
      showShading: true
    },
    presets: [
      { name: 'Profit-Making Monopoly', patch: { dShift: 0, costShift: 0, priceDiscrim: false, showShading: true } },
      { name: 'Loss-Making Monopoly', patch: { dShift: -12, costShift: 18, priceDiscrim: false, showShading: true } },
      { name: 'Perfect Price Discrimination', patch: { dShift: 0, costShift: 0, priceDiscrim: true, showShading: true } }
    ],
    controls: [
      { type: 'slider', key: 'dShift', label: 'Shift Demand (Market Size)', min: -20, max: 20, step: 2 },
      { type: 'slider', key: 'costShift', label: 'Shift Cost Curves (ATC & MC)', min: -12, max: 22, step: 2 },
      { type: 'toggle', key: 'priceDiscrim', label: 'Perfect Price Discrimination (P = MC)' },
      { type: 'toggle', key: 'showShading', label: 'Shade Profit/Loss, CS & DWL' }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: st.priceDiscrim ? 'Perfectly Price-Discriminating Monopoly' : lbl.title,
        xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20
      });

      const a = 92 + st.dShift;
      const D = (q) => a - 1.0 * q;
      const MR = (q) => a - 2.0 * q;
      const MC = (q) => 16 + st.costShift + 0.014 * q * q;
      const ATC = (q) => 14 + st.costShift + 480 / q + 0.008 * q * q;

      const eqM = findIntersection(MR, MC, 2, 90) || { x: 30, y: 30 };
      const eqSoc = findIntersection(D, MC, 2, 95) || { x: 45, y: 45 };
      const qm = eqM.x;
      const pm = D(qm);
      const atcm = ATC(qm);
      const qSoc = eqSoc.x;
      const pSoc = eqSoc.y;

      if (st.showShading) {
        if (st.priceDiscrim) {
          const poly = [[0, MC(0.5)]];
          for (let q = 0; q <= qSoc; q += 4) poly.push([q, D(q)]);
          poly.push([qSoc, pSoc]);
          p.shadePolygon(poly, p.c.profitFill, 'Producer Surplus (No CS, No DWL)', p.c.green);
        } else {
          p.shadePolygon([[0, pm], [qm, pm], [0, Math.min(100, a)]], p.c.csFill, 'CS', p.c.demand);
          const isProfit = pm >= atcm;
          p.shadePolygon([[0, atcm], [qm, atcm], [qm, pm], [0, pm]], isProfit ? p.c.profitFill : p.c.lossFill, isProfit ? 'Profit' : 'Loss', isProfit ? p.c.green : p.c.supply);
          p.shadePolygon([[qm, eqM.y], [qm, pm], [qSoc, pSoc]], p.c.dwlFill, 'DWL', p.c.amber);
        }
      }

      p.drawFunction(D, { from: 0, to: 95, color: p.c.demand, label: lbl.d, draggable: true, onDrag: (_, dy) => setState({ dShift: Math.max(-20, Math.min(20, Math.round(st.dShift + dy))) }) });
      if (!st.priceDiscrim) {
        p.drawFunction(MR, { from: 0, to: a / 2, color: p.c.mr, label: lbl.mr });
      }
      p.drawFunction(MC, { from: 2, to: 90, color: p.c.mc, width: 3, label: lbl.mc, draggable: true, onDrag: (_, dy) => setState({ costShift: Math.max(-12, Math.min(22, Math.round(st.costShift + dy))) }) });
      p.drawFunction(ATC, { from: 8, to: 90, color: p.c.atc, width: 2.6, label: lbl.atc });

      const dragDemand = (_, ny) => setState({ dShift: Math.max(-20, Math.min(20, Math.round(ny + (st.priceDiscrim ? qSoc : qm) - 92))) });
      if (st.priceDiscrim) {
        p.drawPoint(qSoc, pSoc, { color: p.c.green, xLabel: 'Qso', yLabel: 'P=MC', draggable: true, onDrag: dragDemand });
      } else {
        p.drawPoint(qm, eqM.y, { color: p.c.mc, r: 4, dropX: true, dropY: false, xLabel: 'Qm' });
        p.drawPoint(qm, pm, { color: p.c.demand, dropX: false, dropY: true, yLabel: 'Pm', draggable: true, onDrag: dragDemand });
        p.drawPoint(qm, atcm, { color: p.c.atc, r: 4, dropX: false, dropY: true, yLabel: 'ATC' });
        p.drawPoint(qSoc, pSoc, { color: p.c.green, r: 4.5, dropX: true, dropY: false, xLabel: 'Qso' });
      }

      const profit = (pm - atcm) * qm;
      const dwl = st.priceDiscrim ? 0 : 0.5 * (qSoc - qm) * (pm - eqM.y);

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: st.priceDiscrim ? 'Output (Qso)' : 'Monopoly Output (Qm)', value: r1(st.priceDiscrim ? qSoc : qm) },
        { label: st.priceDiscrim ? 'Marginal Price' : 'Monopoly Price (Pm)', value: `CA$${r1(st.priceDiscrim ? pSoc : pm)}` },
        { label: 'Economic Profit', value: st.priceDiscrim ? 'Maximized (Captures CS)' : `CA$${r1(profit)}`, tone: profit >= 0 ? 'pos' : 'neg' },
        { label: 'Deadweight Loss', value: `CA$${r1(dwl)}`, tone: dwl > 0 ? 'neg' : 'pos' },
        { label: 'Allocative Efficiency', value: st.priceDiscrim ? 'Yes (P = MC)' : 'No (P > MC)', tone: st.priceDiscrim ? 'pos' : 'warn' }
      ];
    }
  },

  /* ================================================================
   * 10. NATURAL MONOPOLY & PRICE REGULATION
   * ================================================================ */
  natural_monopoly: {
    id: 'natural_monopoly',
    defaultLabels: {
      title: 'Natural Monopoly & Price Regulation',
      xLabel: 'Quantity',
      yLabel: 'Price / Cost (CA$)'
    },
    defaultState: {
      regMode: 'unregulated', // 'unregulated' | 'fair_return' | 'socially_optimal'
      mcLevel: 20
    },
    presets: [
      { name: 'Unregulated (MR = MC)', patch: { regMode: 'unregulated', mcLevel: 20 } },
      { name: 'Fair-Return (P = ATC)', patch: { regMode: 'fair_return', mcLevel: 20 } },
      { name: 'Socially Optimal (P = MC)', patch: { regMode: 'socially_optimal', mcLevel: 20 } }
    ],
    controls: [
      { type: 'select', key: 'regMode', label: 'Regulation Policy', options: [
        { value: 'unregulated', label: 'Unregulated Monopoly (MR = MC)' },
        { value: 'fair_return', label: 'Fair-Return Regulation (P = ATC)' },
        { value: 'socially_optimal', label: 'Socially Optimal (P = MC + Subsidy)' }
      ]},
      { type: 'slider', key: 'mcLevel', label: 'Constant Marginal Cost (MC)', min: 10, max: 35, step: 1 }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20
      });
      const D = (q) => 95 - 0.9 * q;
      const MR = (q) => 95 - 1.8 * q;
      const MC = () => st.mcLevel;
      const ATC = (q) => st.mcLevel + 950 / q;

      const qm = (95 - st.mcLevel) / 1.8;
      const pm = D(qm);
      const qSoc = (95 - st.mcLevel) / 0.9;
      const fr = findIntersection(D, ATC, 12, 95) || { x: 55, y: 45 };

      if (st.regMode === 'unregulated') {
        const atcM = ATC(qm);
        p.shadePolygon([[0, atcM], [qm, atcM], [qm, pm], [0, pm]], p.c.profitFill, 'Profit', p.c.green);
        p.shadePolygon([[qm, st.mcLevel], [qm, pm], [qSoc, st.mcLevel]], p.c.dwlFill, 'DWL', p.c.amber);
      } else if (st.regMode === 'socially_optimal') {
        const atcS = ATC(qSoc);
        p.shadePolygon([[0, st.mcLevel], [qSoc, st.mcLevel], [qSoc, atcS], [0, atcS]], p.c.lossFill, 'Lump-Sum Subsidy Needed', p.c.supply);
      }

      p.drawFunction(D, { from: 0, to: 100, color: p.c.demand, label: 'D' });
      p.drawFunction(MR, { from: 0, to: 52.7, color: p.c.mr, label: 'MR' });
      p.drawHorizontal(st.mcLevel, { color: p.c.mc, width: 3, label: 'MC', draggable: true, onDrag: (ny) => setState({ mcLevel: Math.max(10, Math.min(35, Math.round(ny))) }) });
      p.drawFunction(ATC, { from: 12, to: 100, color: p.c.atc, width: 2.8, label: 'ATC' });

      if (st.regMode === 'unregulated') {
        p.drawPoint(qm, pm, { color: p.c.demand, xLabel: 'Qm', yLabel: 'Pm' });
      } else if (st.regMode === 'fair_return') {
        p.drawPoint(fr.x, fr.y, { color: p.c.purple, xLabel: 'Qfr', yLabel: 'Pfr' });
      } else {
        p.drawPoint(qSoc, st.mcLevel, { color: p.c.green, xLabel: 'Qso', yLabel: 'Pso' });
        p.drawPoint(qSoc, ATC(qSoc), { color: p.c.atc, dropX: false, yLabel: 'ATC' });
      }

      const activeQ = st.regMode === 'unregulated' ? qm : st.regMode === 'fair_return' ? fr.x : qSoc;
      const activeP = D(activeQ);
      const profit = (activeP - ATC(activeQ)) * activeQ;

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Active Output (Q)', value: r1(activeQ) },
        { label: 'Active Price (P)', value: `CA$${r1(activeP)}` },
        { label: 'Firm Profit / Loss', value: `CA$${r1(profit)}`, tone: profit > 2 ? 'pos' : profit < -2 ? 'neg' : 'warn' },
        { label: 'Subsidy Required?', value: st.regMode === 'socially_optimal' ? 'Yes (Lump-Sum)' : 'No' }
      ];
    }
  },

  /* ================================================================
   * 11. MONOPOLISTIC COMPETITION (SR & LR + EXCESS CAPACITY)
   * ================================================================ */
  monop_comp: {
    id: 'monop_comp',
    defaultLabels: {
      title: 'Monopolistic Competition',
      xLabel: 'Quantity',
      yLabel: 'Price / Cost (CA$)'
    },
    defaultState: {
      dShift: 0,
      showExcessCap: true
    },
    presets: [
      { name: 'Long-Run Equilibrium (Tangent ATC)', patch: { dShift: 0, showExcessCap: true } },
      { name: 'Short-Run Economic Profit', patch: { dShift: 14, showExcessCap: true } },
      { name: 'Short-Run Economic Loss', patch: { dShift: -12, showExcessCap: true } }
    ],
    controls: [
      { type: 'slider', key: 'dShift', label: 'Demand Shift (Entry ↓ / Exit ↑)', min: -16, max: 18, step: 1 },
      { type: 'toggle', key: 'showExcessCap', label: 'Highlight Excess Capacity' },
      { type: 'action', label: 'Restore Long-Run Equilibrium →', onClick: (_, setState) => setState({ dShift: 0 }) }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20
      });

      const ATC = (q) => 44 + 0.025 * Math.pow(q - 52, 2);
      const MC = (q) => 44 + 0.025 * Math.pow(q - 52, 2) + q * 0.05 * (q - 52);
      const D = (q) => 86 + st.dShift - 1.0 * q;
      const MR = (q) => 86 + st.dShift - 2.0 * q;

      const eq = findIntersection(MR, MC, 8, 70) || { x: 32, y: 22 };
      const qm = eq.x;
      const pm = D(qm);
      const atcm = ATC(qm);
      const qMinATC = 52;

      if (Math.abs(pm - atcm) > 0.8) {
        const isPos = pm > atcm;
        p.shadePolygon([[0, atcm], [qm, atcm], [qm, pm], [0, pm]], isPos ? p.c.profitFill : p.c.lossFill, isPos ? 'Profit' : 'Loss', isPos ? p.c.green : p.c.supply);
      }

      p.drawFunction(D, { from: 0, to: 90, color: p.c.demand, label: 'D', draggable: true, onDrag: (_, dy) => setState({ dShift: Math.max(-16, Math.min(18, Math.round(st.dShift + dy))) }) });
      p.drawFunction(MR, { from: 0, to: 52, color: p.c.mr, label: 'MR' });
      p.drawFunction(MC, { from: 15, to: 72, color: p.c.mc, width: 3, label: 'MC' });
      p.drawFunction(ATC, { from: 12, to: 88, color: p.c.atc, width: 2.8, label: 'ATC' });

      p.drawPoint(qm, pm, {
        color: p.c.demand, xLabel: 'Qm', yLabel: 'Pm',
        draggable: true, onDrag: (_, ny) => setState({ dShift: Math.max(-16, Math.min(18, Math.round(ny + qm - 86))) })
      });
      p.drawPoint(qMinATC, ATC(qMinATC), { color: p.c.green, r: 4.5, dropX: true, dropY: false, xLabel: 'QminATC' });

      if (st.showExcessCap && qMinATC > qm) {
        p.drawShiftArrow(qm, 10, qMinATC, 10, p.c.amber);
        p.drawLabel((qm + qMinATC) / 2, 14, 'Excess Capacity', { color: p.c.amber, size: 11.5 });
      }

      const profit = (pm - atcm) * qm;
      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Profit-Max Output (Qm)', value: r1(qm) },
        { label: 'Price (Pm)', value: `CA$${r1(pm)}` },
        { label: 'Economic Profit', value: `CA$${r1(profit)}`, tone: profit > 4 ? 'pos' : profit < -4 ? 'neg' : 'warn' },
        { label: 'Excess Capacity (QminATC − Qm)', value: r1(Math.max(0, qMinATC - qm)) }
      ];
    }
  },

  /* ================================================================
   * 12. OLIGOPOLY & GAME THEORY (INTERACTIVE 2x2 PAYOFF MATRIX)
   * ================================================================ */
  game_theory: {
    id: 'game_theory',
    defaultLabels: {
      title: '2×2 Game Theory Payoff Matrix',
      p1: 'Firm A (Row)',
      p2: 'Firm B (Column)'
    },
    defaultState: {
      r1: 'High Price', r2: 'Low Price',
      c1: 'High Price', c2: 'Low Price',
      // [rowPayoff, colPayoff]
      m00: [50, 50], m01: [15, 70],
      m10: [70, 15], m11: [30, 30]
    },
    presets: [
      { name: "Prisoner's Dilemma (Cartel)", patch: { r1: 'High Price', r2: 'Low Price', c1: 'High Price', c2: 'Low Price', m00: [50, 50], m01: [15, 70], m10: [70, 15], m11: [30, 30] } },
      { name: 'Advertising Arms Race', patch: { r1: 'Advertise', r2: "Don't Ad", c1: 'Advertise', c2: "Don't Ad", m00: [40, 40], m01: [80, 10], m10: [10, 80], m11: [60, 60] } },
      { name: 'Coordination Game (2 Nash Eq.)', patch: { r1: 'Tech A', r2: 'Tech B', c1: 'Tech A', c2: 'Tech B', m00: [60, 60], m01: [10, 10], m10: [10, 10], m11: [50, 50] } },
      { name: 'No Dominant Strategy (1 Nash)', patch: { r1: 'Early', r2: 'Late', c1: 'Early', c2: 'Late', m00: [20, 40], m01: [50, 30], m10: [35, 10], m11: [25, 45] } }
    ],
    controls: [
      { type: 'action', label: 'Reset to Prisoner’s Dilemma', onClick: (_, setState) => setState({ r1: 'High Price', r2: 'Low Price', c1: 'High Price', c2: 'Low Price', m00: [50, 50], m01: [15, 70], m10: [70, 15], m11: [30, 30] }) }
    ],
    render(container, st, lbl, setState) {
      const M = [[st.m00, st.m01], [st.m10, st.m11]];

      // Best responses for Row (Player 1) given Col j
      const rBR = [0, 1].map((j) => {
        if (M[0][j][0] > M[1][j][0]) return [0];
        if (M[1][j][0] > M[0][j][0]) return [1];
        return [0, 1];
      });
      // Best responses for Col (Player 2) given Row i
      const cBR = [0, 1].map((i) => {
        if (M[i][0][1] > M[i][1][1]) return [0];
        if (M[i][1][1] > M[i][0][1]) return [1];
        return [0, 1];
      });

      const p1Dom = (M[0][0][0] > M[1][0][0] && M[0][1][0] > M[1][1][0]) ? st.r1
        : (M[1][0][0] > M[0][0][0] && M[1][1][0] > M[0][1][0]) ? st.r2 : 'None';
      const p2Dom = (M[0][0][1] > M[0][1][1] && M[1][0][1] > M[1][1][1]) ? st.c1
        : (M[0][1][1] > M[0][0][1] && M[1][1][1] > M[1][0][1]) ? st.c2 : 'None';

      const nashCells = [];
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          if (rBR[j].includes(i) && cBR[i].includes(j)) nashCells.push(`${i}${j}`);
        }
      }

      const cellHtml = (key, i, j) => {
        const isNash = nashCells.includes(`${i}${j}`);
        const [v1, v2] = st[key];
        return `
          <td class="payoff-cell ${isNash ? 'nash' : ''}">
            <div class="payoff-inputs">
              <input class="payoff-p1" type="number" data-cell="${key}" data-idx="0" value="${v1}" aria-label="Row player payoff" />
              <span>,</span>
              <input class="payoff-p2" type="number" data-cell="${key}" data-idx="1" value="${v2}" aria-label="Column player payoff" />
            </div>
            ${isNash ? '<div class="nash-badge">★ Nash Equilibrium</div>' : ''}
          </td>
        `;
      };

      container.innerHTML = `
        <div class="interactive-card-grid">
          <div style="text-align:center">
            <h2 style="font-size:18px;margin-bottom:4px">${escapeHtml(lbl.title)}</h2>
            <p style="font-size:12.5px;color:var(--text-muted)">Edit any payoff or strategy name directly — <strong style="color:#2563eb">${escapeHtml(lbl.p1)}</strong> (left, blue) vs. <strong style="color:#dc2626">${escapeHtml(lbl.p2)}</strong> (right, red)</p>
          </div>
          <table class="econ-table">
            <thead>
              <tr>
                <th rowspan="2" style="width:150px">${escapeHtml(lbl.p1)} \\ ${escapeHtml(lbl.p2)}</th>
                <th colspan="2" style="color:#dc2626">${escapeHtml(lbl.p2)}</th>
              </tr>
              <tr>
                <th><input class="matrix-label-input is-p2" type="text" data-strat="c1" value="${escapeHtml(st.c1)}" aria-label="Column strategy 1" /></th>
                <th><input class="matrix-label-input is-p2" type="text" data-strat="c2" value="${escapeHtml(st.c2)}" aria-label="Column strategy 2" /></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th><input class="matrix-label-input is-p1" type="text" data-strat="r1" value="${escapeHtml(st.r1)}" aria-label="Row strategy 1" /></th>
                ${cellHtml('m00', 0, 0)}
                ${cellHtml('m01', 0, 1)}
              </tr>
              <tr>
                <th><input class="matrix-label-input is-p1" type="text" data-strat="r2" value="${escapeHtml(st.r2)}" aria-label="Row strategy 2" /></th>
                ${cellHtml('m10', 1, 0)}
                ${cellHtml('m11', 1, 1)}
              </tr>
            </tbody>
          </table>
        </div>
      `;

      container.querySelectorAll('input[data-cell]').forEach((inp) => {
        inp.addEventListener('change', (e) => {
          const cell = e.target.dataset.cell;
          const idx = Number(e.target.dataset.idx);
          const next = [...st[cell]];
          next[idx] = Number(e.target.value) || 0;
          setState({ [cell]: next });
        });
      });

      container.querySelectorAll('input[data-strat]').forEach((inp) => {
        inp.addEventListener('change', (e) => {
          const key = e.target.dataset.strat;
          const val = e.target.value.trim();
          if (val) setState({ [key]: val });
          else e.target.value = st[key];
        });
      });

      const nashText = nashCells.length
        ? nashCells.map((c) => `(${c[0] === '0' ? st.r1 : st.r2}, ${c[1] === '0' ? st.c1 : st.c2})`).join(' & ')
        : 'None (No Pure Strategy NE)';

      return [
        { label: `${lbl.p1} Dominant`, value: p1Dom },
        { label: `${lbl.p2} Dominant`, value: p2Dom },
        { label: 'Nash Equilibrium', value: nashText, tone: nashCells.length ? 'pos' : 'warn' }
      ];
    }
  },

  /* ================================================================
   * 13. PERFECTLY COMPETITIVE FACTOR MARKET (SIDE-BY-SIDE)
   * ================================================================ */
  factor_market: {
    id: 'factor_market',
    defaultLabels: {
      titleMarket: 'Labor Market',
      titleFirm: 'Individual Firm (Wage Taker)',
      xLabel: 'Quantity of Labor (Q)',
      yLabel: 'Wage (CA$)'
    },
    defaultState: {
      dShift: 0,
      sShift: 0,
      mrpShift: 0
    },
    presets: [
      { name: 'Competitive Labor Equilibrium', patch: { dShift: 0, sShift: 0, mrpShift: 0 } },
      { name: 'Product Price ↑ (MRP ↑)', patch: { dShift: 18, sShift: 0, mrpShift: 15 } },
      { name: 'Immigration / Labor Supply ↑', patch: { dShift: 0, sShift: 22, mrpShift: 0 } }
    ],
    controls: [
      { type: 'slider', key: 'dShift', label: 'Shift Market Labor Demand', min: -25, max: 25, step: 2 },
      { type: 'slider', key: 'sShift', label: 'Shift Market Labor Supply', min: -25, max: 25, step: 2 },
      { type: 'slider', key: 'mrpShift', label: 'Shift Firm MRP (MP × MR)', min: -20, max: 25, step: 2 }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph(920, 470);
      const pm = g.addPanel({
        x: 66, y: 52, w: 354, h: 350,
        title: lbl.titleMarket, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100
      });
      const pf = g.addPanel({
        x: 518, y: 52, w: 354, h: 350,
        title: lbl.titleFirm, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100
      });

      const mD = (q) => 95 + st.dShift - 0.9 * q;
      const mS = (q) => 5 - st.sShift + 0.9 * q;
      const eq = findIntersection(mD, mS, 0, 100) || { x: 50, y: 50 };
      const wage = Math.max(10, Math.min(90, eq.y));

      pm.drawFunction(mD, { color: pm.c.demand, label: 'DL', draggable: true, onDrag: (_, dy) => setState({ dShift: Math.max(-25, Math.min(25, Math.round(st.dShift + dy))) }) });
      pm.drawFunction(mS, { color: pm.c.supply, label: 'SL', draggable: true, onDrag: (_, dy) => setState({ sShift: Math.max(-25, Math.min(25, Math.round(st.sShift - dy))) }) });
      pm.drawPoint(eq.x, wage, {
        color: pm.c.text, xLabel: 'Qm', yLabel: 'Wm',
        draggable: true, onDrag: (nx, ny) => {
          const newD = Math.max(-25, Math.min(25, Math.round(ny + 0.9 * nx - 95)));
          const newS = Math.max(-25, Math.min(25, Math.round(5 + 0.9 * nx - ny)));
          setState({ dShift: newD, sShift: newS });
        }
      });

      const mrp = (q) => 90 + st.mrpShift - 0.95 * q;
      const qf = Math.max(0, Math.min(95, (90 + st.mrpShift - wage) / 0.95));

      pf.drawFunction(mrp, { color: pf.c.demand, label: 'MRP = DL', draggable: true, onDrag: (_, dy) => setState({ mrpShift: Math.max(-20, Math.min(25, Math.round(st.mrpShift + dy))) }) });
      pf.drawHorizontal(wage, { color: pf.c.supply, width: 2.8, label: 'S = MFC', axisLabel: 'Wf' });
      pf.drawPoint(qf, wage, { color: pf.c.text, xLabel: 'Qf', dropY: false });

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Market Wage (Wm = Wf)', value: `CA$${r1(wage)}/hr` },
        { label: 'Market Employment (Qm)', value: r1(eq.x) },
        { label: 'Firm Workers Hired (Qf)', value: r1(qf) },
        { label: 'Hiring Rule', value: 'MRP = MFC = W' }
      ];
    }
  },

  /* ================================================================
   * 14. MONOPSONY LABOR MARKET
   * ================================================================ */
  monopsony: {
    id: 'monopsony',
    defaultLabels: {
      title: 'Monopsony Labor Market',
      xLabel: 'Quantity of Labor',
      yLabel: 'Wage (CA$)'
    },
    defaultState: {
      mrpShift: 0,
      minWage: 0
    },
    presets: [
      { name: 'Unregulated Monopsony', patch: { mrpShift: 0, minWage: 0 } },
      { name: 'Optimal Minimum Wage (W = Wc)', patch: { mrpShift: 0, minWage: 50 } }
    ],
    controls: [
      { type: 'slider', key: 'mrpShift', label: 'Shift MRP (Labor Demand)', min: -20, max: 20, step: 2 },
      { type: 'slider', key: 'minWage', label: 'Minimum Wage Floor (0 = Off)', min: 0, max: 75, step: 2 }
    ],
    render(container, st, lbl, setState) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20
      });
      const S = (q) => 10 + 0.8 * q;
      const MFC = (q) => 10 + 1.6 * q;
      const MRP = (q) => 90 + st.mrpShift - 0.8 * q;

      const eqComp = findIntersection(MRP, S, 0, 100) || { x: 50, y: 50 };
      const eqMon = findIntersection(MRP, MFC, 0, 100) || { x: 33, y: 63 };
      const qm = eqMon.x;
      const wm = S(qm);

      p.drawFunction(S, { color: p.c.supply, label: 'S (Labor)' });
      p.drawFunction(MFC, { color: p.c.purple, label: 'MFC' });
      p.drawFunction(MRP, { color: p.c.demand, label: 'MRP (D)', draggable: true, onDrag: (_, dy) => setState({ mrpShift: Math.max(-20, Math.min(20, Math.round(st.mrpShift + dy))) }) });

      p.drawPoint(eqComp.x, eqComp.y, { color: p.c.green, r: 4.5, xLabel: 'Qc', yLabel: 'Wc' });
      p.drawPoint(qm, eqMon.y, { color: p.c.purple, r: 4, dropX: true, dropY: false, xLabel: 'Qm' });
      p.drawPoint(qm, wm, { color: p.c.supply, dropX: false, dropY: true, yLabel: 'Wm' });

      if (st.minWage > 0) {
        p.drawHorizontal(st.minWage, { color: p.c.green, dashed: true, label: 'Min Wage', axisLabel: 'Wmin', draggable: true, onDrag: (ny) => setState({ minWage: Math.max(0, Math.min(75, Math.round(ny))) }) });
      }

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Monopsony Wage (Wm)', value: `CA$${r1(wm)}`, tone: 'neg' },
        { label: 'Monopsony Qty (Qm)', value: r1(qm), tone: 'neg' },
        { label: 'Competitive Wage (Wc)', value: `CA$${r1(eqComp.y)}`, tone: 'pos' },
        { label: 'Competitive Qty (Qc)', value: r1(eqComp.x), tone: 'pos' }
      ];
    }
  },

  /* ================================================================
   * 15. EXTERNALITIES (ALL 4 TYPES + PIGOUVIAN TAX/SUBSIDY)
   * ================================================================ */
  externalities: {
    id: 'externalities',
    defaultLabels: {
      title: 'Market Externalities',
      xLabel: 'Quantity',
      yLabel: 'Price / Cost / Benefit (CA$)'
    },
    defaultState: {
      extType: 'neg_prod', // 'neg_prod' | 'pos_cons' | 'neg_cons' | 'pos_prod'
      extSize: 22,
      showDWL: true
    },
    presets: [
      { name: 'Negative Production (Pollution)', patch: { extType: 'neg_prod', extSize: 22, showDWL: true } },
      { name: 'Positive Consumption (Vaccines/Ed)', patch: { extType: 'pos_cons', extSize: 22, showDWL: true } },
      { name: 'Negative Consumption (Smoking)', patch: { extType: 'neg_cons', extSize: 22, showDWL: true } },
      { name: 'Positive Production (R&D)', patch: { extType: 'pos_prod', extSize: 22, showDWL: true } }
    ],
    controls: [
      { type: 'select', key: 'extType', label: 'Externality Type', options: [
        { value: 'neg_prod', label: 'Negative Production (MSC > MPC)' },
        { value: 'pos_cons', label: 'Positive Consumption (MSB > MPB)' },
        { value: 'neg_cons', label: 'Negative Consumption (MPB > MSB)' },
        { value: 'pos_prod', label: 'Positive Production (MPC > MSC)' }
      ]},
      { type: 'slider', key: 'extSize', label: 'External Cost / Benefit Magnitude (CA$)', min: 8, max: 34, step: 2 },
      { type: 'toggle', key: 'showDWL', label: 'Shade Deadweight Loss (DWL)' }
    ],
    render(container, st, lbl) {
      const g = new EconGraph();
      const titles = {
        neg_prod: 'Negative Production Externality (MSC > MPC)',
        pos_cons: 'Positive Consumption Externality (MSB > MPB)',
        neg_cons: 'Negative Consumption Externality (MPB > MSB)',
        pos_prod: 'Positive Production Externality (MPC > MSC)'
      };
      const p = g.addPanel({
        title: titles[st.extType] || lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20
      });

      const baseD = (q) => 92 - 0.85 * q;
      const baseS = (q) => 8 + 0.85 * q;

      let mpb = baseD, msb = baseD, mpc = baseS, msc = baseS;
      let policyText = '';

      if (st.extType === 'neg_prod') {
        msc = (q) => baseS(q) + st.extSize;
        policyText = `Per-unit Pigouvian Tax = CA$${st.extSize}`;
      } else if (st.extType === 'pos_cons') {
        msb = (q) => baseD(q) + st.extSize;
        policyText = `Per-unit Pigouvian Subsidy = CA$${st.extSize}`;
      } else if (st.extType === 'neg_cons') {
        msb = (q) => baseD(q) - st.extSize;
        policyText = `Per-unit Pigouvian Tax = CA$${st.extSize}`;
      } else {
        msc = (q) => baseS(q) - st.extSize;
        policyText = `Per-unit Pigouvian Subsidy = CA$${st.extSize}`;
      }

      const eqM = findIntersection(mpb, mpc, 0, 100) || { x: 50, y: 50 };
      const eqS = findIntersection(msb, msc, 0, 100) || { x: 40, y: 60 };

      if (st.showDWL) {
        // DWL triangle points toward social optimum eqS
        const p3y = (st.extType === 'neg_prod' || st.extType === 'pos_prod') ? msc(eqM.x) : msb(eqM.x);
        p.shadePolygon([[eqM.x, eqM.y], [eqM.x, p3y], [eqS.x, eqS.y]], p.c.dwlFill, 'DWL', p.c.amber);
      }

      if (st.extType === 'neg_prod' || st.extType === 'pos_prod') {
        p.drawFunction(mpb, { color: p.c.demand, label: 'MPB = MSB' });
        p.drawFunction(mpc, { color: p.c.supply, label: 'MPC (S)' });
        p.drawFunction(msc, { color: p.c.purple, label: 'MSC' });
      } else {
        p.drawFunction(mpc, { color: p.c.supply, label: 'MPC = MSC' });
        p.drawFunction(mpb, { color: p.c.demand, label: 'MPB (D)' });
        p.drawFunction(msb, { color: p.c.green, label: 'MSB' });
      }

      p.drawPoint(eqM.x, eqM.y, { color: p.c.text, xLabel: 'Qm', yLabel: 'Pm' });
      p.drawPoint(eqS.x, eqS.y, { color: p.c.green, xLabel: 'Qs', yLabel: 'Ps' });

      const dwl = 0.5 * Math.abs(eqM.x - eqS.x) * st.extSize;
      const failure = eqM.x > eqS.x ? 'Overproduction (Qm > Qs)' : 'Underproduction (Qm < Qs)';

      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Market Failure', value: failure, tone: 'neg' },
        { label: 'Market Qty (Qm)', value: r1(eqM.x) },
        { label: 'Socially Optimal (Qs)', value: r1(eqS.x), tone: 'pos' },
        { label: 'Deadweight Loss', value: `CA$${r1(dwl)}`, tone: 'warn' },
        { label: 'Corrective Policy', value: policyText }
      ];
    }
  },

  /* ================================================================
   * 16. LORENZ CURVE & INCOME INEQUALITY
   * ================================================================ */
  lorenz: {
    id: 'lorenz',
    defaultLabels: {
      title: 'Lorenz Curve (Income Inequality)',
      xLabel: 'Cumulative % of Households',
      yLabel: 'Cumulative % of Income'
    },
    defaultState: {
      curveA: 2.2,
      curveB: 4.0
    },
    presets: [
      { name: 'Compare Two Countries', patch: { curveA: 2.2, curveB: 4.0 } },
      { name: 'Progressive Tax Transfer', patch: { curveA: 1.6, curveB: 3.2 } }
    ],
    controls: [
      { type: 'slider', key: 'curveA', label: 'Country X Inequality (Exponent)', min: 1.0, max: 6.0, step: 0.2 },
      { type: 'slider', key: 'curveB', label: 'Country Z Inequality (Exponent)', min: 1.0, max: 6.0, step: 0.2 }
    ],
    render(container, st, lbl) {
      const g = new EconGraph();
      const p = g.addPanel({
        title: lbl.title, xLabel: lbl.xLabel, yLabel: lbl.yLabel,
        xMin: 0, xMax: 100, yMin: 0, yMax: 100, showTicks: true, tickStepX: 20, tickStepY: 20,
        xFormat: (v) => `${v}%`, yFormat: (v) => `${v}%`
      });
      const eqLine = (x) => x;
      const lorenz = (exp) => (x) => 100 * Math.pow(x / 100, exp);
      const gini = (exp) => (exp - 1) / (exp + 1);

      p.drawFunction(eqLine, { color: p.c.lras, width: 2.2, dashed: true, label: 'Perfect Equality', labelPos: [45, 52] });
      p.drawFunction(lorenz(st.curveA), { color: p.c.demand, width: 3, label: 'Country X', labelPos: [62, lorenz(st.curveA)(62) + 6] });
      p.drawFunction(lorenz(st.curveB), { color: p.c.supply, width: 3, label: 'Country Z', labelPos: [66, lorenz(st.curveB)(66) - 8] });

      const gA = gini(st.curveA);
      const gB = gini(st.curveB);
      container.innerHTML = '';
      container.appendChild(g.svg);
      return [
        { label: 'Country X Gini', value: r2(gA) },
        { label: 'Country Z Gini', value: r2(gB) },
        { label: 'More Equal Distribution', value: gA < gB ? 'Country X' : gB < gA ? 'Country Z' : 'Identical', tone: 'pos' },
        { label: 'Bottom 60% Share (X)', value: `${r1(lorenz(st.curveA)(60))}%` }
      ];
    }
  }
};
