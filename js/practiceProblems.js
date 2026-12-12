// Econify — Interactive AP Exam Practice Problems (36 problems: 3 per unit across all 12 units)
// Every problem loads a live simulator in a clean initial state and grades the student's
// actual graph/curve/point/policy manipulation deterministically.

export const PRACTICE_BY_UNIT = {
  // ═══════════════════════════════════════════════════════════════════
  // AP MICROECONOMICS — UNITS 1–6
  // ═══════════════════════════════════════════════════════════════════
  'micro-u1': [
    {
      id: 'm1-1',
      topicCode: '1.3',
      title: 'Inefficient Production & Unemployment',
      difficulty: 'AP Core',
      simId: 'ppc',
      prompt: 'An economy experiences widespread cyclical unemployment. Keep the PPC bowed-out (concave) and move the production point to represent an attainable but inefficient combination (strictly inside the curve).',
      hint: 'Drag the green point (or lower X and Y) so it sits clearly inside the blue frontier without shifting the PPC itself.',
      initialState: { shape: 'concave', shiftX: 0, shiftY: 0, pointX: 49, pointY: 49, showBaseline: true },
      check(st) {
        const mx = 70 + (st.shiftX || 0);
        const my = 70 + (st.shiftY || 0);
        const nx = st.pointX / mx;
        const ny = st.pointY / my;
        const r = nx * nx + ny * ny;
        if (st.shape !== 'concave') return { ok: false, feedback: 'Keep the PPC concave (bowed-out) for increasing opportunity cost.' };
        if (Math.abs(st.shiftX) > 3 || Math.abs(st.shiftY) > 3) return { ok: false, feedback: 'Unemployment moves the point inside the PPC—do not shift the frontier itself.' };
        if (r >= 0.88) return { ok: false, feedback: 'Your point is still on or outside the frontier. Move it clearly inside the curve.' };
        return { ok: true, feedback: 'Correct! Unemployment leaves resources idle, placing production strictly inside the PPC (attainable, inefficient).' };
      }
    },
    {
      id: 'm1-2',
      topicCode: '1.3',
      title: 'Asymmetric Tech Gain (Capital Goods)',
      difficulty: 'AP FRQ',
      simId: 'ppc',
      prompt: 'A breakthrough in industrial robotics increases maximum production of Good X only, leaving maximum production of Good Y unchanged. Shift the PPC to show this asymmetric economic growth.',
      hint: 'Increase the X-axis shift while keeping the Y-axis shift at 0.',
      initialState: { shape: 'concave', shiftX: 0, shiftY: 0, pointX: 48, pointY: 48, showBaseline: true },
      check(st) {
        if (st.shiftX < 8) return { ok: false, feedback: 'Shift the X-intercept outward (+8 or more) to show higher capacity for Good X.' };
        if (Math.abs(st.shiftY) > 2) return { ok: false, feedback: 'Keep the Y-intercept unchanged (within ±2) since the innovation only affects Good X.' };
        return { ok: true, feedback: 'Correct! The PPC pivots outward along the X-axis while remaining anchored on the Y-axis.' };
      }
    },
    {
      id: 'm1-3',
      topicCode: '1.6',
      title: 'Maximizing Total Utility',
      difficulty: 'AP Core',
      simId: 'utility',
      prompt: 'With initial MU = 24 and diminishing rate = 4 per unit, adjust the quantity consumed to the exact unit where Total Utility reaches its maximum (where Marginal Utility hits 0).',
      hint: 'Set Quantity Q where MU = 24 − 4·Q = 0, which is Q = 6.',
      initialState: { initMU: 24, diminishRate: 4, qty: 2 },
      check(st) {
        const peakQ = st.initMU / st.diminishRate;
        if (Math.abs(st.qty - peakQ) < 0.25) {
          return { ok: true, feedback: `Correct! At Q = ${st.qty}, Marginal Utility reaches 0 and Total Utility is maximized.` };
        }
        if (st.qty < peakQ) return { ok: false, feedback: `At Q = ${st.qty}, MU is still positive—consuming more raises Total Utility.` };
        return { ok: false, feedback: `At Q = ${st.qty}, MU is negative—Total Utility is falling. Reduce Q.` };
      }
    }
  ],

  'micro-u2': [
    {
      id: 'm2-1',
      topicCode: '2.6',
      title: 'Input Cost Shock (Supply Left)',
      difficulty: 'AP Core',
      simId: 'supply_demand',
      prompt: 'A sharp rise in wages for coffee-roasting workers increases production costs. Shift the appropriate curve to show the new equilibrium (higher P*, lower Q*).',
      hint: 'Higher input costs decrease Supply—drag the Supply curve left (negative Supply Shift) while leaving Demand unchanged.',
      initialState: { dShift: 0, sShift: 0, dSlope: 1, sSlope: 1, policy: 'none', policyVal: 50, taxAmt: 14 },
      check(st) {
        if (st.policy !== 'none') return { ok: false, feedback: 'Keep government policy set to None for a pure market shift.' };
        if (Math.abs(st.dShift) > 3) return { ok: false, feedback: 'Input costs shift Supply, not Demand. Reset Demand shift to 0.' };
        if (st.sShift > -8) return { ok: false, feedback: 'Shift Supply further left (decrease Supply by at least 8 units) to show higher costs.' };
        return { ok: true, feedback: 'Correct! Supply shifts left, raising equilibrium price (P*) and lowering equilibrium quantity (Q*).' };
      }
    },
    {
      id: 'm2-2',
      topicCode: '2.8',
      title: 'Binding Price Ceiling & Shortage',
      difficulty: 'AP FRQ',
      simId: 'supply_demand',
      prompt: 'Equilibrium rent is currently P* = $50. Enact a binding price ceiling that creates a shortage in this market.',
      hint: 'Select "Price Ceiling" under Policy and set the policy price strictly below equilibrium ($50).',
      initialState: { dShift: 0, sShift: 0, dSlope: 1, sSlope: 1, policy: 'none', policyVal: 55, taxAmt: 14 },
      check(st) {
        const eqP = 50 + 0.5 * (st.dShift - st.sShift);
        if (st.policy !== 'ceiling') return { ok: false, feedback: 'Select "Price Ceiling" in the Policy control.' };
        if (st.policyVal >= eqP - 4) return { ok: false, feedback: `A ceiling at $${Math.round(st.policyVal)} is non-binding (equilibrium is $${Math.round(eqP)}). Set it clearly below equilibrium.` };
        return { ok: true, feedback: `Correct! A binding price ceiling at $${Math.round(st.policyVal)} (< $${Math.round(eqP)}) causes Qd > Qs, creating a persistent shortage and deadweight loss.` };
      }
    },
    {
      id: 'm2-3',
      topicCode: '2.9',
      title: 'Protective Tariff on Imports',
      difficulty: 'AP FRQ',
      simId: 'intl_trade',
      prompt: 'The country is currently an importer (World Price Pw = $28 < Autarky P = $50). Impose a per-unit tariff that raises the domestic price while still allowing some imports to enter.',
      hint: 'Keep World Price below $50 and raise the Tariff slider so Pw + tariff stays below the autarky price of $50.',
      initialState: { worldPrice: 28, tariff: 0, showShading: true },
      check(st) {
        if (st.worldPrice >= 46) return { ok: false, feedback: 'Keep World Price below domestic equilibrium ($50) so the country is an importer.' };
        if (st.tariff < 5) return { ok: false, feedback: 'Increase the per-unit tariff (at least $5) to restrict imports and generate tariff revenue.' };
        if (st.worldPrice + st.tariff >= 49) return { ok: false, feedback: 'Your tariff is prohibitive (Pw + t ≥ $50), eliminating all imports. Lower the tariff slightly.' };
        return { ok: true, feedback: 'Correct! The tariff raises domestic price to Pw + t, shrinks imports, creates tariff revenue, and introduces two DWL triangles.' };
      }
    }
  ],

  'micro-u3': [
    {
      id: 'm3-1',
      topicCode: '3.1',
      title: 'Diminishing Marginal Returns Stage',
      difficulty: 'AP Core',
      simId: 'production_fn',
      prompt: 'Set the number of workers so the firm is operating in the stage of Diminishing (but still positive) Marginal Returns—where MP is falling yet Total Product is still rising.',
      hint: 'Increasing marginal returns end after 3 workers; negative returns begin after 8 workers. Choose between 4 and 8 workers.',
      initialState: { workers: 2, productivity: 1.0 },
      check(st) {
        if (st.workers < 4) return { ok: false, feedback: `At ${st.workers} workers, Marginal Product is still rising (increasing returns). Add more workers.` };
        if (st.workers > 8) return { ok: false, feedback: `At ${st.workers} workers, Marginal Product is negative and Total Product is falling. Reduce workers.` };
        return { ok: true, feedback: `Correct! At ${st.workers} workers, MP > 0 but falling, so Total Product rises at a decreasing rate.` };
      }
    },
    {
      id: 'm3-2',
      topicCode: '3.3',
      title: 'Diseconomies of Scale (LRATC)',
      difficulty: 'AP Core',
      simId: 'lr_costs',
      prompt: 'Move the firm’s long-run output level Q into the region of Diseconomies of Scale, where expanding plant size causes Long-Run Average Total Cost to rise.',
      hint: 'Minimum efficient scale ends around Q = 60. Drag Q above 65 into the upward-sloping portion of LRATC.',
      initialState: { qty: 25, showSRATCs: true },
      check(st) {
        if (st.qty <= 62) return { ok: false, feedback: 'Your output is still in Economies of Scale or Constant Returns. Increase Q above 62.' };
        return { ok: true, feedback: `Correct! At Q = ${Math.round(st.qty)}, LRATC is upward-sloping due to coordination and bureaucratic diseconomies.` };
      }
    },
    {
      id: 'm3-3',
      topicCode: '3.6',
      title: 'Long-Run Entry Back to Zero Profit',
      difficulty: 'AP FRQ',
      simId: 'perfect_comp',
      prompt: 'Market demand has surged (Demand Shift = +20), giving typical perfectly competitive firms positive economic profit in the short run. Shift Market Supply to show the long-run adjustment that restores zero economic profit.',
      hint: 'Positive profit attracts new firms—shift Market Supply right until Supply Shift matches Demand Shift (+20) and P = min ATC.',
      initialState: { dShift: 20, sShift: 0, showProfit: true },
      check(st) {
        if (st.dShift < 12) return { ok: false, feedback: 'Keep the Demand increase (+20) intact—adjust Market Supply to model firm entry.' };
        const diff = Math.abs(st.sShift - st.dShift);
        if (st.sShift < 8) return { ok: false, feedback: 'Firms enter the industry when profits are positive, shifting Market Supply right.' };
        if (diff > 4) return { ok: false, feedback: 'Almost there! Match Market Supply shift closely to Demand shift so P returns to minimum ATC (zero economic profit).' };
        return { ok: true, feedback: 'Correct! Entry shifts Market Supply right until price falls back to minimum ATC, restoring long-run zero economic profit.' };
      }
    }
  ],

  'micro-u4': [
    {
      id: 'm4-1',
      topicCode: '4.2',
      title: 'Perfect Price Discrimination',
      difficulty: 'AP FRQ',
      simId: 'monopoly',
      prompt: 'Convert this single-price monopoly into a perfectly price-discriminating monopolist (charging every buyer their exact reservation price) to eliminate deadweight loss.',
      hint: 'Enable the "Perfect Price Discrimination" toggle so D = MR and output expands to where P = MC.',
      initialState: { dShift: 0, costShift: 0, priceDiscrim: false, showShading: true },
      check(st) {
        if (!st.priceDiscrim) return { ok: false, feedback: 'Enable Perfect Price Discrimination in the controls to convert Consumer Surplus into Profit and eliminate DWL.' };
        return { ok: true, feedback: 'Correct! Under perfect price discrimination, MR = D, Q expands to the allocatively efficient level (P = MC), DWL = 0, and CS = 0.' };
      }
    },
    {
      id: 'm4-2',
      topicCode: '4.2',
      title: 'Monopoly Operating at a Short-Run Loss',
      difficulty: 'AP FRQ',
      simId: 'monopoly',
      prompt: 'Keep single-price monopoly active and shift Demand down (or Costs up) so the profit-maximizing monopolist earns a negative economic profit (P < ATC at Qm).',
      hint: 'Disable price discrimination and lower Demand Shift (or raise Cost Shift) until price sits below ATC.',
      initialState: { dShift: 6, costShift: 0, priceDiscrim: false, showShading: true },
      check(st) {
        if (st.priceDiscrim) return { ok: false, feedback: 'Turn off Perfect Price Discrimination for a standard single-price monopoly.' };
        // Loss occurs when costShift - dShift is sufficiently positive (~ >= 10)
        if ((st.costShift - st.dShift) < 10) return { ok: false, feedback: 'The firm is still earning positive or near-zero profit. Lower Demand further or raise Costs until P < ATC.' };
        return { ok: true, feedback: 'Correct! Even a monopolist can suffer short-run economic losses when ATC lies above the demand curve at Qm.' };
      }
    },
    {
      id: 'm4-3',
      topicCode: '4.4',
      title: 'Monopolistic Competition: Long-Run Tangency',
      difficulty: 'AP FRQ',
      simId: 'monop_comp',
      prompt: 'This monopolistically competitive firm is currently earning short-run economic profit (Demand Shift = +14). Shift the firm’s demand curve to depict Long-Run Equilibrium with zero economic profit and excess capacity.',
      hint: 'Entry of close substitutes shifts the firm’s demand curve left until Demand Shift ≈ 0, where Demand is tangent to ATC.',
      initialState: { dShift: 14, showExcessCap: true },
      check(st) {
        if (Math.abs(st.dShift) > 2.5) {
          return st.dShift > 0
            ? { ok: false, feedback: 'Firm is still earning positive profit. Shift Demand left (closer to 0) as rivals enter.' }
            : { ok: false, feedback: 'Demand shifted too far left (firm is now taking a loss). Bring Demand Shift back near 0.' };
        }
        return { ok: true, feedback: 'Correct! In long-run equilibrium, Demand is tangent to ATC (P = ATC, zero profit) to the left of minimum ATC, leaving excess capacity.' };
      }
    }
  ],

  'micro-u5': [
    {
      id: 'm5-1',
      topicCode: '5.3',
      title: 'Derived Demand Shock (Product Price Rises)',
      difficulty: 'AP Core',
      simId: 'factor_market',
      prompt: 'The market price of the final good rises sharply, raising the Marginal Revenue Product of labor (MRP = MP × P). Shift Labor Demand in the market to show the new equilibrium wage and employment.',
      hint: 'Shift Market Labor Demand right (positive Demand Shift) while keeping Labor Supply unchanged.',
      initialState: { dShift: 0, sShift: 0, mrpShift: 0 },
      check(st) {
        if (Math.abs(st.sShift) > 3) return { ok: false, feedback: 'Keep Market Labor Supply unchanged (within ±3); a higher product price shifts Labor Demand.' };
        if (st.dShift < 8) return { ok: false, feedback: 'Shift Market Labor Demand further right (+8 or more) to reflect higher MRP.' };
        return { ok: true, feedback: 'Correct! Higher product prices increase MRP, shifting Market Labor Demand right and raising both equilibrium wage and employment.' };
      }
    },
    {
      id: 'm5-2',
      topicCode: '5.3',
      title: 'Immigration / Labor Supply Expansion',
      difficulty: 'AP Core',
      simId: 'factor_market',
      prompt: 'A wave of skilled workers enters the industry. Shift the appropriate curve in the competitive labor market so the equilibrium wage falls and total employment rises.',
      hint: 'Shift Market Labor Supply right (positive Supply Shift) while leaving Market Labor Demand at 0.',
      initialState: { dShift: 0, sShift: 0, mrpShift: 0 },
      check(st) {
        if (Math.abs(st.dShift) > 3) return { ok: false, feedback: 'Do not shift Labor Demand—more workers entering the market shifts Labor Supply.' };
        if (st.sShift < 8) return { ok: false, feedback: 'Shift Market Labor Supply right (+8 or more) to show the influx of workers.' };
        return { ok: true, feedback: 'Correct! Labor Supply shifts right, lowering the market wage (and the firm’s horizontal MRC) and increasing quantity of labor hired.' };
      }
    },
    {
      id: 'm5-3',
      topicCode: '5.4',
      title: 'Monopsony Minimum Wage (Boosts Employment)',
      difficulty: 'AP FRQ',
      simId: 'monopsony',
      prompt: 'This monopsonist currently pays an unregulated wage of $36.7 (below the competitive wage of $50). Set a binding Minimum Wage that raises BOTH the wage paid and the quantity of workers hired above the monopsony level.',
      hint: 'Set Minimum Wage above the monopsony wage ($37) and at or near the competitive wage ($42–$56) so MRC becomes flat below MRP.',
      initialState: { mrpShift: 0, minWage: 0 },
      check(st) {
        if (st.minWage < 40) return { ok: false, feedback: 'Minimum wage must be above the unregulated monopsony wage (~$37) to bind and increase hiring.' };
        if (st.minWage > 58) return { ok: false, feedback: 'That minimum wage is set too high (above competitive equilibrium), reducing employment below the monopsony level. Lower it between $40 and $56.' };
        return { ok: true, feedback: `Correct! A minimum wage of $${Math.round(st.minWage)} flattens MRC up to the supply curve, simultaneously raising both wages and employment in a monopsony.` };
      }
    }
  ],

  'micro-u6': [
    {
      id: 'm6-1',
      topicCode: '6.2',
      title: 'Negative Production Externality (Pollution)',
      difficulty: 'AP Core',
      simId: 'externalities',
      prompt: 'A steel mill emits air pollution, creating external costs so MSC > MPC. Configure the graph to display a Negative Production Externality with a substantial externality gap (≥ 18) and DWL shaded.',
      hint: 'Select "Negative Production" externality type, set Externality Size to at least 18, and keep DWL shading enabled.',
      initialState: { extType: 'pos_cons', extSize: 12, showDWL: true },
      check(st) {
        if (st.extType !== 'neg_prod') return { ok: false, feedback: 'Switch the externality type to Negative Production (MSC > MPC).' };
        if (st.extSize < 18) return { ok: false, feedback: 'Increase Externality Size to at least 18 to clearly depict the per-unit external cost.' };
        return { ok: true, feedback: 'Correct! With MSC > MPC, the free market overproduces (Qmarket > Qopt), creating a deadweight loss triangle pointing toward Qopt.' };
      }
    },
    {
      id: 'm6-2',
      topicCode: '6.4',
      title: 'Natural Monopoly: Fair-Return Regulation',
      difficulty: 'AP FRQ',
      simId: 'natural_monopoly',
      prompt: 'Regulators want this natural monopoly to produce as much output as possible without requiring a government lump-sum subsidy to stay in business. Apply the appropriate regulatory regime.',
      hint: 'Fair-Return Regulation sets P = ATC, giving zero economic profit with no subsidy required.',
      initialState: { regMode: 'unregulated', mcLevel: 18 },
      check(st) {
        if (st.regMode === 'unregulated') return { ok: false, feedback: 'The firm is still unregulated (MR = MC). Select a regulatory regime.' };
        if (st.regMode === 'socially_optimal') return { ok: false, feedback: 'Socially Optimal (P = MC) sets price below ATC, forcing a loss that requires a government subsidy. Use Fair-Return instead.' };
        return { ok: true, feedback: 'Correct! Fair-Return Regulation sets P = ATC, expanding output while allowing the firm to break even without a subsidy.' };
      }
    },
    {
      id: 'm6-3',
      topicCode: '6.5',
      title: 'Rising Income Inequality (Lorenz Curve)',
      difficulty: 'AP Core',
      simId: 'lorenz',
      prompt: 'Country A starts with moderate inequality (exponent 2.2, Gini ≈ 0.38). Shift Country B’s Lorenz curve to represent a significantly MORE unequal income distribution (Gini > 0.55).',
      hint: 'Increase Country B’s inequality exponent above 3.5 so Curve B bows further away from the 45° line of equality.',
      initialState: { curveA: 2.2, curveB: 2.2 },
      check(st) {
        const giniB = (st.curveB - 1) / (st.curveB + 1);
        if (giniB <= 0.55) return { ok: false, feedback: `Country B’s Gini is currently ${giniB.toFixed(2)}. Bow Curve B further outward (exponent > 3.5) so Gini exceeds 0.55.` };
        return { ok: true, feedback: `Correct! Country B’s Lorenz curve bows further from the line of equality, raising its Gini coefficient to ${giniB.toFixed(2)}.` };
      }
    }
  ],

  // ═══════════════════════════════════════════════════════════════════
  // AP MACROECONOMICS — UNITS 1–6
  // ═══════════════════════════════════════════════════════════════════
  'macro-u1': [
    {
      id: 'M1-1',
      topicCode: '1.2',
      title: 'Balanced Long-Run Economic Growth',
      difficulty: 'AP Core',
      simId: 'ppc',
      prompt: 'Widespread investment in physical capital and worker education expands productive capacity across the entire economy. Shift the PPC outward along BOTH axes.',
      hint: 'Increase both X-axis Shift and Y-axis Shift by at least +8.',
      initialState: { shape: 'concave', shiftX: 0, shiftY: 0, pointX: 48, pointY: 48, showBaseline: true },
      check(st) {
        if (st.shiftX < 8 || st.shiftY < 8) return { ok: false, feedback: 'Shift BOTH the X and Y intercepts outward (+8 or more each) to represent economy-wide growth.' };
        return { ok: true, feedback: 'Correct! Broad increases in capital and human capital shift the entire PPC outward, equivalent to a rightward shift of LRAS.' };
      }
    },
    {
      id: 'M1-2',
      topicCode: '1.2',
      title: 'Constant Opportunity Cost Frontier',
      difficulty: 'AP Core',
      simId: 'ppc',
      prompt: 'Two goods use identical, perfectly adaptable resources, resulting in constant opportunity cost. Change the PPC shape to reflect constant opportunity cost.',
      hint: 'Switch the PPC Shape selector to Linear (straight line).',
      initialState: { shape: 'concave', shiftX: 0, shiftY: 0, pointX: 45, pointY: 45, showBaseline: true },
      check(st) {
        if (st.shape !== 'linear') return { ok: false, feedback: 'Constant opportunity cost requires a straight-line (Linear) PPC.' };
        return { ok: true, feedback: 'Correct! A linear PPC has a constant slope, meaning the opportunity cost of each additional unit stays the same.' };
      }
    },
    {
      id: 'M1-3',
      topicCode: '1.6',
      title: 'Demand Surge (Higher P* and Q*)',
      difficulty: 'AP Core',
      simId: 'supply_demand',
      prompt: 'Rising household incomes increase demand for a normal good. Shift the appropriate curve so both equilibrium price and equilibrium quantity rise.',
      hint: 'Drag the Demand curve right (positive Demand Shift) while keeping Supply unchanged.',
      initialState: { dShift: 0, sShift: 0, dSlope: 1, sSlope: 1, policy: 'none', policyVal: 50, taxAmt: 14 },
      check(st) {
        if (st.policy !== 'none') return { ok: false, feedback: 'Keep Policy set to None.' };
        if (Math.abs(st.sShift) > 3) return { ok: false, feedback: 'Rising income shifts Demand, not Supply. Keep Supply Shift near 0.' };
        if (st.dShift < 8) return { ok: false, feedback: 'Shift Demand further right (+8 or more) to show higher demand.' };
        return { ok: true, feedback: 'Correct! Higher demand shifts D right, raising both equilibrium price and quantity.' };
      }
    }
  ],

  'macro-u2': [
    {
      id: 'M2-1',
      topicCode: '2.1',
      title: 'Trade Surplus in Expenditure GDP',
      difficulty: 'AP Core',
      simId: 'circular_flow',
      prompt: 'Adjust Exports (X) and Imports (M) so the economy runs a Net Exports trade surplus of at least +$150B while keeping Consumption, Investment, and Government Spending unchanged.',
      hint: 'Raise Exports (X) and/or lower Imports (M) so X − M ≥ 150.',
      initialState: { C: 1400, I: 400, G: 450, X: 250, M: 300, T: 420, S: 380, showLeakages: true },
      check(st) {
        const nx = st.X - st.M;
        if (nx < 150) return { ok: false, feedback: `Net Exports (X − M) is currently ${nx >= 0 ? '+' : ''}$${nx}B. Raise X or lower M until NX ≥ +$150B.` };
        return { ok: true, feedback: `Correct! Net Exports is +$${nx}B (X > M), adding directly to Expenditure GDP = C + I + G + (X − M).` };
      }
    },
    {
      id: 'M2-2',
      topicCode: '2.7',
      title: 'Pinpoint a Contraction / Recession Phase',
      difficulty: 'AP Core',
      simId: 'business_cycle',
      prompt: 'Move the economy’s position marker along the business cycle into the Contraction (Recession) phase—where real GDP is actively falling from a peak toward a trough.',
      hint: 'Drag the Time Position marker onto the downward-sloping segment between the peak (~25) and trough (~75), around 38–62.',
      initialState: { timePos: 15, amplitude: 16, growthSlope: 0.3 },
      check(st) {
        if (st.timePos < 34 || st.timePos > 66) {
          return { ok: false, feedback: 'Your marker is not on the downward-sloping contraction segment. Place Time Position between 34 and 66.' };
        }
        return { ok: true, feedback: 'Correct! During a contraction, real GDP falls and cyclical unemployment rises.' };
      }
    },
    {
      id: 'M2-3',
      topicCode: '2.7',
      title: 'Locate the Business Cycle Trough',
      difficulty: 'AP Core',
      simId: 'business_cycle',
      prompt: 'Position the economy marker at the Trough of the business cycle—the lowest point of real GDP where cyclical unemployment peaks before recovery begins.',
      hint: 'Move Time Position right around 75 (the bottom of the wave).',
      initialState: { timePos: 25, amplitude: 16, growthSlope: 0.3 },
      check(st) {
        if (Math.abs(st.timePos - 75) > 7) {
          return { ok: false, feedback: 'Move the marker closer to the bottom turning point of the wave (Time Position ≈ 75).' };
        }
        return { ok: true, feedback: 'Correct! The trough marks the cyclical floor of output and the peak of cyclical unemployment.' };
      }
    }
  ],

  'macro-u3': [
    {
      id: 'M3-1',
      topicCode: '3.6',
      title: 'Stagflation (Negative Supply Shock)',
      difficulty: 'AP FRQ',
      simId: 'adas',
      prompt: 'A sudden spike in global energy prices causes stagflation—simultaneously raising the price level and lowering real GDP below full employment. Shift the appropriate curve.',
      hint: 'Drag SRAS left (negative SRAS Shift) while keeping AD and LRAS unchanged.',
      initialState: { adShift: 0, srasShift: 0, lrasPos: 50, mpc: 0.75, showGap: true, showBaseline: true },
      check(st) {
        if (Math.abs(st.adShift) > 3) return { ok: false, feedback: 'Keep AD unchanged—an energy price shock shifts Short-Run Aggregate Supply (SRAS).' };
        if (st.srasShift > -8) return { ok: false, feedback: 'Shift SRAS further left (at least −8) to create higher prices and lower output.' };
        return { ok: true, feedback: 'Correct! A leftward shift of SRAS causes cost-push inflation alongside a recessionary output gap (stagflation).' };
      }
    },
    {
      id: 'M3-2',
      topicCode: '3.8',
      title: 'Expansionary Fiscal Policy to Close Recession',
      difficulty: 'AP FRQ',
      simId: 'adas',
      prompt: 'The economy is stuck in a recessionary gap (AD Shift = −18, Y < Yf). Use expansionary fiscal policy (higher G or lower taxes) to restore full-employment equilibrium at LRAS.',
      hint: 'Shift AD right back to 0 so short-run equilibrium Y1 equals LRAS (Yf = 50).',
      initialState: { adShift: -18, srasShift: 0, lrasPos: 50, mpc: 0.75, showGap: true, showBaseline: true },
      check(st) {
        if (Math.abs(st.srasShift) > 3) return { ok: false, feedback: 'Fiscal policy works through Aggregate Demand (AD)—keep SRAS at 0.' };
        const y1 = 50 + 0.5 * (st.adShift + st.srasShift);
        if (Math.abs(y1 - st.lrasPos) > 2.5) {
          return y1 < st.lrasPos
            ? { ok: false, feedback: 'Output is still below full employment (recessionary gap). Shift AD further right.' }
            : { ok: false, feedback: 'You overshot full employment into an inflationary gap! Pull AD back so Y1 = LRAS.' };
        }
        return { ok: true, feedback: 'Correct! Expansionary fiscal policy shifts AD right, closing the recessionary gap and raising the price level.' };
      }
    },
    {
      id: 'M3-3',
      topicCode: '3.7',
      title: 'Long-Run Self-Adjustment from Inflationary Gap',
      difficulty: 'AP FRQ',
      simId: 'adas',
      prompt: 'An AD boom (AD Shift = +18) has created an inflationary gap (Y > Yf). Assuming NO government policy action, show how rising nominal wages self-correct the economy back to LRAS in the long run.',
      hint: 'Keep AD at +18 and shift SRAS left (to −18) until real output Y1 returns to LRAS (50).',
      initialState: { adShift: 18, srasShift: 0, lrasPos: 50, mpc: 0.75, showGap: true, showBaseline: true },
      check(st) {
        if (st.adShift < 12) return { ok: false, feedback: 'Do not use policy to shift AD back—keep the AD boom (+18) and adjust SRAS for rising nominal wages.' };
        const y1 = 50 + 0.5 * (st.adShift + st.srasShift);
        if (st.srasShift > -8) return { ok: false, feedback: 'Rising nominal wages increase production costs, shifting SRAS left.' };
        if (Math.abs(y1 - st.lrasPos) > 3) return { ok: false, feedback: 'Keep shifting SRAS left until equilibrium output Y1 aligns with LRAS (full employment).' };
        return { ok: true, feedback: 'Correct! Higher nominal wages shift SRAS left until Y returns to Yf at a permanently higher price level.' };
      }
    }
  ],

  'macro-u4': [
    {
      id: 'M4-1',
      topicCode: '4.5',
      title: 'Expansionary Monetary Policy (Money Market)',
      difficulty: 'AP Core',
      simId: 'money_market',
      prompt: 'In a limited-reserves system, the central bank buys bonds to lower the nominal interest rate and stimulate investment. Shift the appropriate curve in the Money Market.',
      hint: 'Buying bonds increases the Money Supply—drag MS right (MS Position > 60) while keeping Money Demand unchanged.',
      initialState: { msPos: 50, mdShift: 0, showBaseline: true },
      check(st) {
        if (Math.abs(st.mdShift) > 3) return { ok: false, feedback: 'Open market operations shift Money Supply (MS), not Money Demand.' };
        if (st.msPos < 60) return { ok: false, feedback: 'Shift Money Supply further right (above 60) to lower the nominal interest rate.' };
        return { ok: true, feedback: 'Correct! Increasing MS shifts the vertical supply curve right, lowering the nominal interest rate.' };
      }
    },
    {
      id: 'M4-2',
      topicCode: '4.6',
      title: 'Ample Reserves: Raise Policy Rate via IOR',
      difficulty: 'AP FRQ',
      simId: 'reserve_market',
      prompt: 'The Fed operates in an Ample Reserves regime (flat portion of Demand) and wants to fight inflation by raising the policy rate to at least 5.0%. Adjust the appropriate administered rate.',
      hint: 'In an ample-reserves regime, shifting Reserve Supply has no effect—raise Interest on Reserves (IOR) to ≥ 5.0% while staying in the Ample regime.',
      initialState: { regime: 'ample', srPos: 74, discountRate: 6.5, iorRate: 3.5 },
      check(st) {
        if (st.regime !== 'ample' || st.srPos < 52) return { ok: false, feedback: 'Keep the Reserve Market in the Ample Reserves regime (flat portion of Demand).' };
        if (st.iorRate < 4.9) return { ok: false, feedback: `Policy rate is currently ${st.iorRate.toFixed(1)}%. Raise Interest on Reserves (IOR) to at least 5.0%.` };
        return { ok: true, feedback: `Correct! With ample reserves, raising IOR to ${st.iorRate.toFixed(1)}% directly lifts the federal funds policy rate without shrinking reserve supply.` };
      }
    },
    {
      id: 'M4-3',
      topicCode: '4.7',
      title: 'Deficit Spending & Crowding Out (Loanable Funds)',
      difficulty: 'AP FRQ',
      simId: 'loanable_funds',
      prompt: 'The federal government finances a large budget deficit by borrowing in the Loanable Funds market. Show the effect on the real interest rate by shifting the Demand for Loanable Funds.',
      hint: 'Government borrowing increases Demand for Loanable Funds—shift DLF right (+8 or more) while leaving Supply unchanged.',
      initialState: { dShift: 0, sShift: 0, showBaseline: true },
      check(st) {
        if (Math.abs(st.sShift) > 3) return { ok: false, feedback: 'Keep Supply of Loanable Funds fixed and show government borrowing as a rightward shift of Demand.' };
        if (st.dShift < 8) return { ok: false, feedback: 'Shift Demand for Loanable Funds right (+8 or more) to raise the real interest rate.' };
        return { ok: true, feedback: 'Correct! Deficit borrowing shifts DLF right, driving up the real interest rate and crowding out private investment.' };
      }
    }
  ],

  'macro-u5': [
    {
      id: 'M5-1',
      topicCode: '5.2',
      title: 'Recession Along the Short-Run Phillips Curve',
      difficulty: 'AP Core',
      simId: 'phillips_curve',
      prompt: 'A fall in Aggregate Demand pushes the economy into a recession. Move the economy’s operating point along the SRPC (do not shift SRPC) to show higher unemployment and lower inflation.',
      hint: 'Increase Unemployment Position (uPos) above the natural rate (5.0%) to ≥ 6.5% while keeping SRPC Shift at 0.',
      initialState: { nru: 5.0, uPos: 5.0, srpcShift: 0, showBaseline: true },
      check(st) {
        if (Math.abs(st.srpcShift) > 0.3) return { ok: false, feedback: 'An AD shock causes a movement ALONG the SRPC—do not shift SRPC.' };
        if (st.uPos < st.nru + 1.2) return { ok: false, feedback: 'Move the operating point further right (higher unemployment, lower inflation) along the SRPC.' };
        return { ok: true, feedback: 'Correct! Lower AD moves the economy down and right along the SRPC: higher unemployment, lower inflation.' };
      }
    },
    {
      id: 'M5-2',
      topicCode: '5.2',
      title: 'Stagflation / Higher Inflation Expectations (SRPC Shift)',
      difficulty: 'AP FRQ',
      simId: 'phillips_curve',
      prompt: 'A negative supply shock (or rising expected inflation) worsens the inflation–unemployment trade-off at every unemployment rate. Shift the Short-Run Phillips Curve accordingly.',
      hint: 'Shift SRPC upward/right (positive SRPC Shift ≥ +1.2) while keeping the Natural Rate (LRPC) at 5.0%.',
      initialState: { nru: 5.0, uPos: 5.0, srpcShift: 0, showBaseline: true },
      check(st) {
        if (Math.abs(st.nru - 5.0) > 0.3) return { ok: false, feedback: 'Keep the Natural Rate of Unemployment (LRPC) unchanged at 5.0%.' };
        if (st.srpcShift < 1.2) return { ok: false, feedback: 'Shift SRPC upward (+1.2 or more) to show higher inflation at every unemployment rate.' };
        return { ok: true, feedback: 'Correct! Higher expected inflation or a negative SRAS shock shifts the SRPC upward/right.' };
      }
    },
    {
      id: 'M5-3',
      topicCode: '5.6',
      title: 'Technological Progress (Aggregate Production Function)',
      difficulty: 'AP Core',
      simId: 'agg_prod_fn',
      prompt: 'AI and automation raise Total Factor Productivity across firms. Shift the Aggregate Production Function upward to show higher real GDP per worker at the current level of employment.',
      hint: 'Raise the Capital / Technology multiplier above 1.20 so the entire production curve shifts upward.',
      initialState: { capitalTech: 1.0, employment: 55 },
      check(st) {
        if (st.capitalTech < 1.2) return { ok: false, feedback: 'Increase the Capital & Technology factor (≥ 1.20) to shift the production function upward.' };
        return { ok: true, feedback: 'Correct! Higher productivity shifts the Aggregate Production Function upward, raising real GDP per worker and driving long-run growth.' };
      }
    }
  ],

  'macro-u6': [
    {
      id: 'M6-1',
      topicCode: '6.3',
      title: 'Foreign Tourists & Currency Appreciation',
      difficulty: 'AP Core',
      simId: 'forex',
      prompt: 'European demand for U.S. goods and travel surges. Shift the appropriate curve in the Market for U.S. Dollars so the dollar appreciates against the euro.',
      hint: 'Foreigners need dollars to buy U.S. goods—shift Demand for USD right (+8 or more) while leaving Supply unchanged.',
      initialState: { dShift: 0, sShift: 0, showBaseline: true },
      check(st) {
        if (Math.abs(st.sShift) > 3) return { ok: false, feedback: 'Keep Supply of USD unchanged—higher European purchases of U.S. goods shift Demand for USD.' };
        if (st.dShift < 8) return { ok: false, feedback: 'Shift Demand for USD further right (+8 or more) to appreciate the dollar.' };
        return { ok: true, feedback: 'Correct! Higher Demand for USD shifts D right, appreciating the dollar (€ per $ rises) and increasing equilibrium quantity traded.' };
      }
    },
    {
      id: 'M6-2',
      topicCode: '6.4',
      title: 'Capital Outflow & Currency Depreciation',
      difficulty: 'AP FRQ',
      simId: 'forex',
      prompt: 'Real interest rates rise sharply in Europe relative to the U.S., prompting U.S. investors to sell dollars to buy higher-yielding European bonds. Shift Supply of USD to show the exchange rate effect.',
      hint: 'U.S. investors supply more dollars to acquire euros—shift Supply of USD right (+8 or more) so the dollar depreciates.',
      initialState: { dShift: 0, sShift: 0, showBaseline: true },
      check(st) {
        if (Math.abs(st.dShift) > 3) return { ok: false, feedback: 'Focus on U.S. capital outflow shifting Supply of USD right (keep Demand Shift near 0).' };
        if (st.sShift < 8) return { ok: false, feedback: 'Shift Supply of USD further right (+8 or more) to depict dollar depreciation.' };
        return { ok: true, feedback: 'Correct! Capital outflow increases Supply of USD, depreciating the dollar (lowering €/USD) and eventually boosting U.S. net exports.' };
      }
    },
    {
      id: 'M6-3',
      topicCode: '6.6',
      title: 'Higher U.S. Interest Rates (Capital Inflow)',
      difficulty: 'AP FRQ',
      simId: 'forex',
      prompt: 'Contractionary U.S. monetary policy raises U.S. real interest rates above European rates. Show the combined Forex impact: European investors buy more dollars (Demand right) AND U.S. investors keep funds home (Supply left).',
      hint: 'Shift Demand for USD right (≥ +6) and Supply of USD left (≤ −6) for a strong dollar appreciation.',
      initialState: { dShift: 0, sShift: 0, showBaseline: true },
      check(st) {
        if (st.dShift < 6) return { ok: false, feedback: 'Higher U.S. rates attract foreign capital, shifting Demand for USD right (at least +6).' };
        if (st.sShift > -6) return { ok: false, feedback: 'U.S. investors also send fewer dollars abroad, shifting Supply of USD left (at least −6).' };
        return { ok: true, feedback: 'Correct! Both capital inflow (D right) and reduced outflow (S left) strongly appreciate the U.S. dollar.' };
      }
    }
  ]
};

export function getUnitPracticeProblems(unitId) {
  return PRACTICE_BY_UNIT[unitId] || [];
}

export function getAllPracticeCount() {
  return Object.values(PRACTICE_BY_UNIT).reduce((acc, arr) => acc + arr.length, 0);
}
