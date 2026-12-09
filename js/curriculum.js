/**
 * AP Econ Studio — Complete Fall 2026 College Board CED Curriculum Map
 * Organizes every AP Microeconomics & AP Macroeconomics unit and topic
 * with linked interactive simulators, preset configurations, and AP formulas.
 */

export const CURRICULUM = {
  micro: {
    id: 'micro',
    name: 'AP Microeconomics',
    units: [
      {
        id: 'micro-u1',
        number: 'Unit 1',
        title: 'Basic Economic Concepts',
        weight: '12–15%',
        topics: [
          {
            code: '1.1', title: 'Scarcity', sim: 'ppc',
            notes: 'Scarcity forces trade-offs between unlimited wants and limited productive resources (land, labor, capital, entrepreneurship).',
            formulas: ['Opportunity Cost = Forgone Good / Gained Good']
          },
          {
            code: '1.2', title: 'Resource Allocation and Economic Systems', sim: 'ppc',
            notes: 'Command, market, and mixed economies answer what to produce, how to produce, and for whom to produce.',
            formulas: ['Allocative Efficiency: MB = MC']
          },
          {
            code: '1.3', title: 'Production Possibilities Curve', sim: 'ppc',
            preset: { shape: 'concave', shiftX: 0, shiftY: 0, pointX: 38, pointY: 42 },
            notes: 'Points on the PPC are productively efficient; inside are inefficient/unemployed; outside are unattainable without growth or trade.',
            formulas: ['Concave PPC → Increasing Opp. Cost', 'Linear PPC → Constant Opp. Cost']
          },
          {
            code: '1.4', title: 'Comparative Advantage and Trade', sim: 'ppc',
            preset: { shape: 'linear', shiftX: 0, shiftY: 0, pointX: 35, pointY: 35 },
            notes: 'Specialize in the good with the lower opportunity cost. Mutually beneficial terms of trade lie strictly between the two countries’ opportunity costs.',
            formulas: ['Output Method: Opp. Cost of X = Y / X', 'Input Method: Opp. Cost of X = Input_X / Input_Y']
          },
          {
            code: '1.5', title: 'Cost-Benefit Analysis', sim: 'utility',
            notes: 'Rational decision makers take an action when Marginal Benefit ≥ Marginal Cost (MB ≥ MC).',
            formulas: ['Net Benefit Maximized where MB = MC']
          },
          {
            code: '1.6', title: 'Marginal Analysis and Consumer Choice', sim: 'utility',
            preset: { initMU: 24, diminishRate: 4, qty: 4 },
            notes: 'Total utility peaks where Marginal Utility = 0. Consumers maximize utility per dollar by equating MU/P across goods.',
            formulas: ['Utility-Maximizing Rule: MU_x / P_x = MU_y / P_y']
          }
        ]
      },
      {
        id: 'micro-u2',
        number: 'Unit 2',
        title: 'Supply and Demand',
        weight: '20–25%',
        topics: [
          {
            code: '2.1', title: 'Demand', sim: 'supply_demand',
            preset: { dShift: 18, sShift: 0, policy: 'none', showSurplus: false },
            notes: 'Law of Demand: inverse relationship between price and quantity demanded (income, substitution, and diminishing MU effects).',
            formulas: ['Demand Shifters: Tastes, Income, Related Goods, Expectations, Buyers']
          },
          {
            code: '2.2', title: 'Supply', sim: 'supply_demand',
            preset: { dShift: 0, sShift: -18, policy: 'none', showSurplus: false },
            notes: 'Law of Supply: direct relationship between price and quantity supplied due to rising marginal costs.',
            formulas: ['Supply Shifters: Input Prices, Tech, Taxes/Subsidies, Expectations, Sellers']
          },
          {
            code: '2.3', title: 'Price Elasticity of Demand', sim: 'supply_demand',
            preset: { dShift: 0, sShift: 0, dSlope: 2.2, sSlope: 0.7, policy: 'none', showSurplus: true },
            notes: 'Measures responsiveness of Qd to price changes. Total Revenue rises with price when demand is inelastic (|PED| < 1).',
            formulas: ['PED = %ΔQd / %ΔP', 'TR = P × Q (Elastic: P↑ → TR↓; Inelastic: P↑ → TR↑)']
          },
          {
            code: '2.4', title: 'Price Elasticity of Supply', sim: 'supply_demand',
            preset: { dShift: 16, sShift: 0, dSlope: 1, sSlope: 2.2, policy: 'none', showSurplus: false },
            notes: 'Measures responsiveness of Qs to price changes. Supply is more elastic in the long run than in the short run.',
            formulas: ['PES = %ΔQs / %ΔP']
          },
          {
            code: '2.5', title: 'Other Elasticities (Income & Cross-Price)', sim: 'supply_demand',
            notes: 'Income elasticity classifies normal (>0) vs. inferior (<0) goods; cross-price elasticity classifies substitutes (>0) vs. complements (<0).',
            formulas: ['YED = %ΔQ / %ΔIncome', 'XED = %ΔQ_A / %ΔP_B']
          },
          {
            code: '2.6', title: 'Market Equilibrium and Consumer & Producer Surplus', sim: 'supply_demand',
            preset: { dShift: 0, sShift: 0, dSlope: 1, sSlope: 1, policy: 'none', showSurplus: true },
            notes: 'At competitive equilibrium (Pe, Qe), total economic surplus (CS + PS) is maximized with zero deadweight loss.',
            formulas: ['CS = ½ × base × (P_max − Pe)', 'PS = ½ × base × (Pe − P_min)']
          },
          {
            code: '2.7', title: 'Market Disequilibrium and Changes in Equilibrium', sim: 'supply_demand',
            preset: { dShift: 16, sShift: -12, policy: 'none', showSurplus: true },
            notes: 'When both supply and demand shift simultaneously, either equilibrium price or quantity is indeterminate without knowing shift magnitudes.',
            formulas: ['Shortage: Qd > Qs (P < Pe)', 'Surplus: Qs > Qd (P > Pe)']
          },
          {
            code: '2.8', title: 'Effects of Government Intervention in Markets', sim: 'supply_demand',
            preset: { dShift: 0, sShift: 0, policy: 'tax', taxAmt: 18, showSurplus: true },
            notes: 'Binding ceilings create shortages, binding floors create surpluses, and per-unit taxes/subsidies create DWL. The more inelastic side bears more tax incidence.',
            formulas: ['Tax Revenue = t × Qt', 'DWL = ½ × (Qe − Qt) × t']
          },
          {
            code: '2.9', title: 'International Trade and Public Policy', sim: 'intl_trade',
            preset: { worldPrice: 28, tariff: 12, showShading: true },
            notes: 'When Pw < Pe, the country imports (Qd − Qs). A per-unit tariff raises domestic price to Pw + t, generates tariff revenue, and creates two DWL triangles.',
            formulas: ['Imports = Qd(P) − Qs(P)', 'Tariff Revenue = t × Imports']
          }
        ]
      },
      {
        id: 'micro-u3',
        number: 'Unit 3',
        title: 'Production, Cost, and Perfect Competition',
        weight: '22–25%',
        topics: [
          {
            code: '3.1', title: 'The Production Function', sim: 'production_fn',
            preset: { workers: 5, productivity: 1.0 },
            notes: 'Law of Diminishing Marginal Returns: adding variable inputs to fixed inputs eventually causes Marginal Product (MP) to fall.',
            formulas: ['MP = ΔTP / ΔL', 'AP = TP / L (MP intersects AP at max AP)']
          },
          {
            code: '3.2', title: 'Short-Run Production Costs', sim: 'sr_costs',
            preset: { viewMode: 'per_unit', fixedCost: 120, wageFactor: 1.0, qty: 6 },
            notes: 'MC intersects both AVC and ATC at their minimum points. Fixed cost shifts ATC and AFC, never MC or AVC.',
            formulas: ['TC = TFC + TVC', 'ATC = AFC + AVC', 'MC = ΔTC / ΔQ']
          },
          {
            code: '3.3', title: 'Long-Run Production Costs', sim: 'lr_costs',
            preset: { qty: 30, showSRATCs: true },
            notes: 'In the long run all inputs are variable. Falling LRATC = Economies of Scale; flat = Constant Returns (MES); rising = Diseconomies of Scale.',
            formulas: ['LRATC = Long-Run TC / Q']
          },
          {
            code: '3.4', title: 'Types of Profit', sim: 'perfect_comp',
            preset: { dShift: 20, sShift: 0, showProfit: true },
            notes: 'Economic profit subtracts both explicit and implicit (opportunity) costs. Zero economic profit is normal profit.',
            formulas: ['Accounting Profit = TR − Explicit Costs', 'Economic Profit = TR − Explicit − Implicit Costs']
          },
          {
            code: '3.5', title: 'Profit Maximization', sim: 'perfect_comp',
            preset: { dShift: 24, sShift: 0, showProfit: true },
            notes: 'All firms maximize profit (or minimize loss) by producing where MR = MC (on the upward-sloping portion of MC).',
            formulas: ['Profit-Max Rule: MR = MC', 'Profit = (P − ATC) × Q']
          },
          {
            code: '3.6', title: 'Short-Run Production & Long-Run Entry/Exit Decisions', sim: 'perfect_comp',
            preset: { dShift: -34, sShift: 0, showProfit: true },
            notes: 'In the short run, shut down if P < min AVC (since loss would exceed TFC). In the long run, exit if P < min ATC.',
            formulas: ['Shutdown Rule: P < AVC', 'Long-Run Equilibrium: P = min ATC']
          },
          {
            code: '3.7', title: 'Perfect Competition', sim: 'perfect_comp',
            preset: { dShift: 0, sShift: 0, showProfit: true },
            notes: 'Price-taking firms face horizontal D = MR = AR = P. Long-run equilibrium achieves both allocative (P = MC) and productive (P = min ATC) efficiency.',
            formulas: ['Allocative: P = MC', 'Productive: P = min ATC']
          }
        ]
      },
      {
        id: 'micro-u4',
        number: 'Unit 4',
        title: 'Imperfect Competition',
        weight: '15–22%',
        topics: [
          {
            code: '4.1', title: 'Introduction to Imperfectly Competitive Markets', sim: 'monopoly',
            notes: 'Firms with market power face downward-sloping demand curves, so MR lies strictly below Demand (MR < P).',
            formulas: ['MR = ΔTR / ΔQ < P']
          },
          {
            code: '4.2', title: 'Monopoly', sim: 'monopoly',
            preset: { dShift: 0, costShift: 0, priceDiscrim: false, showShading: true },
            notes: 'Single-price monopolists produce where MR = MC and charge Pm on Demand. Compared to perfect competition: higher P, lower Q, and DWL.',
            formulas: ['Profit-Max: MR = MC, P > MC', 'Natural Monopoly: ATC falling across relevant D']
          },
          {
            code: '4.3', title: 'Price Discrimination', sim: 'monopoly',
            preset: { dShift: 0, costShift: 0, priceDiscrim: true, showShading: true },
            notes: 'Perfect price discrimination charges every buyer their exact willingness to pay: P = MC, output rises to Qso, CS = 0, and DWL = 0.',
            formulas: ['Perfect Price Discrim.: D = MR → Output at P = MC']
          },
          {
            code: '4.4', title: 'Monopolistic Competition', sim: 'monop_comp',
            preset: { dShift: 0, showExcessCap: true },
            notes: 'Differentiated products + low barriers to entry. In long-run equilibrium, D is tangent to ATC (zero economic profit), with excess capacity (Qm < QminATC).',
            formulas: ['Long-Run: P = ATC, P > MC', 'Excess Capacity = Q_minATC − Qm']
          },
          {
            code: '4.5', title: 'Oligopoly and Game Theory', sim: 'game_theory',
            notes: 'Strategic interdependence modeled with a 2×2 payoff matrix. A dominant strategy is best regardless of the rival’s choice; Nash equilibrium has no incentive to deviate.',
            formulas: ['Nash Eq.: Both players play best responses simultaneously']
          }
        ]
      },
      {
        id: 'micro-u5',
        number: 'Unit 5',
        title: 'Factor Markets',
        weight: '10–13%',
        topics: [
          {
            code: '5.1', title: 'Introduction to Factor Markets', sim: 'factor_market',
            notes: 'Factor demand is derived demand from the goods/services the input helps produce.',
            formulas: ['MRP = MP × MR (or MP × P in perfect competition)']
          },
          {
            code: '5.2', title: 'Changes in Factor Demand and Factor Supply', sim: 'factor_market',
            preset: { dShift: 18, sShift: 0, mrpShift: 15 },
            notes: 'Factor demand shifts with product price, productivity (MP), or prices of substitute/complementary inputs.',
            formulas: ['MRP ↑ → Labor Demand shifts right → W ↑, Q ↑']
          },
          {
            code: '5.3', title: 'Profit-Maximizing Behavior in Competitive Factor Markets', sim: 'factor_market',
            preset: { dShift: 0, sShift: 0, mrpShift: 0 },
            notes: 'Wage-taking firms face horizontal S = MFC = W and hire until MRP = MFC. Cost-minimizing input mix equates MP/P across inputs.',
            formulas: ['Hiring Rule: MRP_L = MFC_L = W', 'Least-Cost Rule: MP_L / P_L = MP_K / P_K']
          },
          {
            code: '5.4', title: 'Monopsonistic Markets', sim: 'monopsony',
            preset: { mrpShift: 0, minWage: 0 },
            notes: 'A single buyer of labor must raise wages for all workers to hire more, so MFC > S. Hires fewer workers at a lower wage than competitive equilibrium.',
            formulas: ['Monopsony: Hire where MRP = MFC, pay W on Supply curve']
          }
        ]
      },
      {
        id: 'micro-u6',
        number: 'Unit 6',
        title: 'Market Failure and the Role of Government',
        weight: '8–13%',
        topics: [
          {
            code: '6.1', title: 'Socially Efficient and Inefficient Market Outcomes', sim: 'externalities',
            preset: { extType: 'neg_prod', extSize: 22, showDWL: true },
            notes: 'Social efficiency requires Marginal Social Benefit = Marginal Social Cost (MSB = MSC).',
            formulas: ['Socially Optimal Output (Qs): MSB = MSC']
          },
          {
            code: '6.2', title: 'Externalities', sim: 'externalities',
            preset: { extType: 'pos_cons', extSize: 22, showDWL: true },
            notes: 'Negative externalities cause overproduction (Qm > Qs; fix with Pigouvian tax). Positive externalities cause underproduction (Qm < Qs; fix with Pigouvian subsidy).',
            formulas: ['Negative Prod.: MSC = MPC + MEC', 'Positive Cons.: MSB = MPB + MEB']
          },
          {
            code: '6.3', title: 'Public and Private Goods', sim: 'externalities',
            notes: 'Public goods are non-rival and non-excludable, leading to the free-rider problem. Common resources are rival and non-excludable (tragedy of the commons).',
            formulas: ['Private: Rival & Excludable', 'Public: Non-Rival & Non-Excludable']
          },
          {
            code: '6.4', title: 'Government Intervention in Different Market Structures', sim: 'natural_monopoly',
            preset: { regMode: 'socially_optimal', mcLevel: 20 },
            notes: 'Regulating a natural monopoly at socially optimal P = MC requires a lump-sum subsidy to cover losses; fair-return P = ATC yields normal profit.',
            formulas: ['Socially Optimal: P = MC', 'Fair-Return: P = ATC']
          },
          {
            code: '6.5', title: 'Inequality', sim: 'lorenz',
            preset: { curveA: 2.2, curveB: 4.0 },
            notes: 'The Lorenz curve plots cumulative % of income against cumulative % of households. Greater bow away from the 45° line means higher Gini and more inequality.',
            formulas: ['Gini = Area A / (Area A + Area B) ∈ [0, 1]']
          }
        ]
      }
    ]
  },

  macro: {
    id: 'macro',
    name: 'AP Macroeconomics',
    units: [
      {
        id: 'macro-u1',
        number: 'Unit 1',
        title: 'Basic Economic Concepts',
        weight: '5–10%',
        topics: [
          {
            code: '1.1', title: 'Scarcity', sim: 'ppc',
            notes: 'Macroeconomic scarcity reflects limited land, labor, capital, and entrepreneurship constraining aggregate output.',
            formulas: ['Opportunity Cost = What You Give Up / What You Gain']
          },
          {
            code: '1.2', title: 'Opportunity Cost and the PPC', sim: 'ppc',
            preset: { shape: 'concave', shiftX: 0, shiftY: 0, pointX: 38, pointY: 42 },
            notes: 'Outward shifts of the PPC correspond to long-run economic growth (rightward shift of LRAS).',
            formulas: ['Capital Goods Investment ↑ → Future PPC Shifts Out']
          },
          {
            code: '1.3', title: 'Comparative Advantage and Gains from Trade', sim: 'ppc',
            preset: { shape: 'linear', shiftX: 0, shiftY: 0, pointX: 35, pointY: 35 },
            notes: 'Trade allows nations to consume outside their domestic PPC by specializing according to comparative advantage.',
            formulas: ['Terms of Trade: Between both countries’ opportunity costs']
          },
          {
            code: '1.4', title: 'Demand', sim: 'supply_demand',
            preset: { dShift: 16, sShift: 0, policy: 'none', showSurplus: false },
            notes: 'Movement along demand is caused by price; shifts are caused by non-price determinants.',
            formulas: ['Inverse P–Qd Relationship']
          },
          {
            code: '1.5', title: 'Supply', sim: 'supply_demand',
            preset: { dShift: 0, sShift: 16, policy: 'none', showSurplus: false },
            notes: 'Supply shifts right when input costs fall or productivity improves.',
            formulas: ['Direct P–Qs Relationship']
          },
          {
            code: '1.6', title: 'Market Equilibrium, Disequilibrium, and Changes', sim: 'supply_demand',
            preset: { dShift: 0, sShift: 0, policy: 'none', showSurplus: true },
            notes: 'Prices adjust to eliminate surpluses and shortages in competitive markets.',
            formulas: ['Equilibrium: Qd = Qs']
          }
        ]
      },
      {
        id: 'macro-u2',
        number: 'Unit 2',
        title: 'Economic Indicators and the Business Cycle',
        weight: '12–17%',
        topics: [
          {
            code: '2.1', title: 'The Circular Flow and GDP', sim: 'circular_flow',
            preset: { C: 1400, I: 400, G: 450, X: 250, M: 300, showLeakages: true },
            notes: 'GDP measures the total market value of all final goods and services produced within a country’s borders in a given period.',
            formulas: ['GDP = C + I + G + (X − M)']
          },
          {
            code: '2.2', title: 'Limitations of GDP', sim: 'circular_flow',
            notes: 'GDP excludes non-market transactions, underground economy, intermediate goods, used goods, financial transfers, and leisure/environmental quality.',
            formulas: ['Real GDP per Capita = Real GDP / Population']
          },
          {
            code: '2.3', title: 'Unemployment', sim: 'business_cycle',
            preset: { timePos: 75, amplitude: 16, growthSlope: 0.35 },
            notes: 'Natural Rate of Unemployment (NRU) = Frictional + Structural. Cyclical unemployment occurs during recessions.',
            formulas: ['u = (Unemployed / Labor Force) × 100', 'LFPR = (Labor Force / Working-Age Pop.) × 100']
          },
          {
            code: '2.4', title: 'Price Indices and Inflation', sim: 'business_cycle',
            notes: 'CPI tracks the cost of a fixed market basket of consumer goods relative to a base year.',
            formulas: ['CPI = (Basket Cost_t / Basket Cost_base) × 100', 'Inflation % = ((CPI_2 − CPI_1) / CPI_1) × 100']
          },
          {
            code: '2.5', title: 'Costs of Inflation', sim: 'business_cycle',
            notes: 'Unexpected inflation hurts lenders, savers, and fixed-income earners while helping borrowers paying fixed nominal interest rates.',
            formulas: ['Real Wage %Δ ≈ Nominal Wage %Δ − Inflation %']
          },
          {
            code: '2.6', title: 'Real v. Nominal GDP', sim: 'circular_flow',
            notes: 'Real GDP holds prices constant at base-year levels to isolate actual output growth from inflation.',
            formulas: ['GDP Deflator = (Nominal GDP / Real GDP) × 100']
          },
          {
            code: '2.7', title: 'Business Cycles', sim: 'business_cycle',
            preset: { timePos: 32, amplitude: 16, growthSlope: 0.35 },
            notes: 'Short-run fluctuations of Actual Real GDP around the long-run Potential Real GDP trend: Peak, Contraction/Recession, Trough, Expansion.',
            formulas: ['Output Gap = Actual Real GDP − Potential Real GDP']
          }
        ]
      },
      {
        id: 'macro-u3',
        number: 'Unit 3',
        title: 'National Income and Price Determination',
        weight: '17–27%',
        topics: [
          {
            code: '3.1', title: 'Aggregate Demand (AD)', sim: 'adas',
            preset: { adShift: 18, srasShift: 0, lrasPos: 50 },
            notes: 'AD slopes downward due to the Wealth Effect, Interest Rate Effect, and Exchange Rate Effect.',
            formulas: ['AD = C + I + G + (X − M)']
          },
          {
            code: '3.2', title: 'Multipliers', sim: 'adas',
            preset: { adShift: 16, srasShift: 0, lrasPos: 50, mpc: 0.8 },
            notes: 'An initial change in autonomous spending triggers a larger total shift in AD via the spending multiplier.',
            formulas: ['Spending Multiplier = 1 / (1 − MPC) = 1 / MPS', 'Tax Multiplier = −MPC / MPS']
          },
          {
            code: '3.3', title: 'Short-Run Aggregate Supply (SRAS)', sim: 'adas',
            preset: { adShift: 0, srasShift: -18, lrasPos: 50 },
            notes: 'SRAS slopes upward because nominal wages and input prices are sticky in the short run.',
            formulas: ['SRAS Shifters: Nominal Wages, Commodity Prices, Productivity, Business Taxes']
          },
          {
            code: '3.4', title: 'Long-Run Aggregate Supply (LRAS)', sim: 'adas',
            preset: { adShift: 14, srasShift: 14, lrasPos: 64 },
            notes: 'LRAS is vertical at full-employment output (Yf) because all wages and prices are flexible in the long run.',
            formulas: ['LRAS = Potential Real GDP (Yf)']
          },
          {
            code: '3.5', title: 'Equilibrium in the AD–AS Model', sim: 'adas',
            preset: { adShift: 0, srasShift: 0, lrasPos: 50 },
            notes: 'Short-run equilibrium occurs where AD = SRAS. Long-run equilibrium occurs where AD = SRAS = LRAS.',
            formulas: ['Long-Run Eq.: Y₁ = Yf and u = NRU']
          },
          {
            code: '3.6', title: 'Changes in the AD–AS Model in the Short Run', sim: 'adas',
            preset: { adShift: -18, srasShift: 0, lrasPos: 50 },
            notes: 'Negative AD shocks create recessionary gaps; positive AD shocks create inflationary gaps; negative SRAS shocks cause stagflation (PL ↑, Y ↓).',
            formulas: ['Stagflation: SRAS shifts left → PL ↑, Real GDP ↓, u ↑']
          },
          {
            code: '3.7', title: 'Long-Run Self-Adjustment', sim: 'adas',
            preset: { adShift: -18, srasShift: 0, lrasPos: 50 },
            notes: 'Without policy, nominal wages eventually fall in a recessionary gap (SRAS shifts right) or rise in an inflationary gap (SRAS shifts left) to restore Yf.',
            formulas: ['Click "Simulate Long-Run Self-Adjustment" in Controls →']
          },
          {
            code: '3.8', title: 'Fiscal Policy', sim: 'adas',
            preset: { adShift: -18, srasShift: 0, lrasPos: 50, mpc: 0.75 },
            notes: 'Expansionary fiscal policy (G ↑ or Taxes ↓) shifts AD right to close a recessionary gap; contractionary (G ↓ or Taxes ↑) shifts AD left.',
            formulas: ['ΔY = ΔG × (1 / MPS)', 'ΔY = ΔT × (−MPC / MPS)']
          },
          {
            code: '3.9', title: 'Automatic Stabilizers', sim: 'adas',
            notes: 'Progressive income taxes and unemployment insurance automatically cushion business cycle swings without new legislation.',
            formulas: ['Recession → Tax Rev ↓ & Transfers ↑ automatically']
          }
        ]
      },
      {
        id: 'macro-u4',
        number: 'Unit 4',
        title: 'Financial Sector',
        weight: '18–23%',
        topics: [
          {
            code: '4.1', title: 'Financial Assets', sim: 'money_market',
            notes: 'Bond prices and nominal interest rates move inversely. Money is the most liquid asset with zero nominal return.',
            formulas: ['Interest Rate ↑ ⇔ Existing Bond Prices ↓']
          },
          {
            code: '4.2', title: 'Nominal v. Real Interest Rates', sim: 'loanable_funds',
            notes: 'The Fisher Equation links nominal interest rates, real interest rates, and expected inflation.',
            formulas: ['Fisher Equation: r ≈ i − π_expected']
          },
          {
            code: '4.3', title: 'Definition, Measurement, and Functions of Money', sim: 'money_market',
            notes: 'Functions: medium of exchange, unit of account, store of value. M1 includes currency, checkable deposits, and savings deposits.',
            formulas: ['M0 (Monetary Base) = Currency + Bank Reserves']
          },
          {
            code: '4.4', title: 'Banking and the Expansion of the Money Supply', sim: 't_account',
            preset: { deposits: 100000, rrPct: 10, extraER: 5000, shockType: 'none' },
            notes: 'Fractional reserve banking allows banks to lend excess reserves, expanding the money supply via the money multiplier.',
            formulas: ['Money Multiplier = 1 / rr', 'Max ΔMS = Initial Excess Reserves × (1 / rr)']
          },
          {
            code: '4.5', title: 'The Money Market', sim: 'money_market',
            preset: { msPos: 50, mdShift: 0 },
            notes: 'Nominal interest rate is determined by the vertical Money Supply (set by central bank) and downward-sloping Money Demand.',
            formulas: ['MD Shifters: Price Level, Real GDP, Financial Tech']
          },
          {
            code: '4.6', title: 'Monetary Policy (Ample vs. Limited Reserves)', sim: 'reserve_market',
            preset: { regime: 'ample', srPos: 74, discountRate: 6.5, iorRate: 3.5 },
            notes: 'In an ample reserves regime, the central bank adjusts administered rates (Interest on Reserves) to change the policy rate. In limited reserves, open market operations shift SR.',
            formulas: ['Ample Reserves: Raise IOR → PR ↑ → I ↓ → AD ↓']
          },
          {
            code: '4.7', title: 'The Loanable Funds Market', sim: 'loanable_funds',
            preset: { dShift: 0, sShift: 0 },
            notes: 'Equilibrium of national saving (SLF) and investment/borrowing demand (DLF) determines the real interest rate (r).',
            formulas: ['National Saving = Private Saving + Public Saving']
          }
        ]
      },
      {
        id: 'macro-u5',
        number: 'Unit 5',
        title: 'Long-Run Consequences of Stabilization Policies',
        weight: '20–30%',
        topics: [
          {
            code: '5.1', title: 'Fiscal and Monetary Policy Actions in the Short Run', sim: 'adas',
            preset: { adShift: 18, srasShift: 0, lrasPos: 50 },
            notes: 'Both fiscal and monetary policy shift AD in the short run, impacting Price Level, Real GDP, and unemployment.',
            formulas: ['Expansionary Policy → AD ↑ → PL ↑, Y ↑, u ↓']
          },
          {
            code: '5.2', title: 'The Phillips Curve', sim: 'phillips_curve',
            preset: { nru: 5.0, uPos: 5.0, srpcShift: 0 },
            notes: 'AD shocks cause movement along SRPC. SRAS shocks or changes in expected inflation shift SRPC. LRPC is vertical at the Natural Rate of Unemployment (UN).',
            formulas: ['AD ↑ → Move Up-Left along SRPC', 'SRAS ↓ → SRPC Shifts Right']
          },
          {
            code: '5.3', title: 'Money Growth and Inflation', sim: 'money_market',
            preset: { msPos: 68, mdShift: 0 },
            notes: 'In the long run, money is neutral: persistent growth in the money supply faster than Real GDP growth causes proportional inflation.',
            formulas: ['Quantity Theory of Money: M × V = P × Y']
          },
          {
            code: '5.4', title: 'Government Deficits and the National Debt', sim: 'loanable_funds',
            preset: { dShift: 20, sShift: 0 },
            notes: 'A budget deficit occurs when annual G > T; the national debt is the cumulative stock of past deficits minus surpluses.',
            formulas: ['Budget Balance = Tax Revenue − Government Spending']
          },
          {
            code: '5.5', title: 'Crowding Out', sim: 'loanable_funds',
            preset: { dShift: 20, sShift: 0 },
            notes: 'Deficit-financed expansionary fiscal policy raises demand for loanable funds (or reduces SLF), driving up real interest rates and crowding out private investment.',
            formulas: ['Deficit ↑ → DLF ↑ → r ↑ → Private I ↓ → Long-Run Growth ↓']
          },
          {
            code: '5.6', title: 'Economic Growth', sim: 'agg_prod_fn',
            preset: { capitalTech: 1.3, employment: 55 },
            notes: 'Long-run economic growth is driven by physical capital, human capital, and technological progress — shifting the Aggregate Production Function up and LRAS/PPC outward.',
            formulas: ['Labor Productivity = Real GDP / Employment (Y / L)']
          },
          {
            code: '5.7', title: 'Public Policy and Economic Growth', sim: 'agg_prod_fn',
            notes: 'Supply-side policies (investment tax credits, R&D subsidies, education/infrastructure) boost capital accumulation and shift LRAS right.',
            formulas: ['Investment ↑ → Capital Stock ↑ → LRAS & PPC Shift Right']
          }
        ]
      },
      {
        id: 'macro-u6',
        number: 'Unit 6',
        title: 'Open Economy—International Trade and Finance',
        weight: '10–13%',
        topics: [
          {
            code: '6.1', title: 'Balance of Payments Accounts', sim: 'forex',
            notes: 'Current Account (NX, net investment income, net transfers) + Capital & Financial Account (net capital inflows) = 0.',
            formulas: ['CA + CFA = 0']
          },
          {
            code: '6.2', title: 'Exchange Rates', sim: 'forex',
            notes: 'Exchange rate is the price of one currency in terms of another. If Currency A appreciates, Currency B simultaneously depreciates.',
            formulas: ['e(CAD/EUR) = 1 / e(EUR/CAD)']
          },
          {
            code: '6.3', title: 'The Foreign Exchange Market', sim: 'forex',
            preset: { dShift: 0, sShift: 0 },
            notes: 'Flexible exchange rates adjust to clear the market for a currency where Demand = Supply.',
            formulas: ['Demand for € comes from foreign buyers of EU goods/assets']
          },
          {
            code: '6.4', title: 'Changes in Policies & Conditions in Forex', sim: 'forex',
            preset: { dShift: 22, sShift: 0 },
            notes: 'Shifts in tastes, relative income, relative inflation, or relative real interest rates shift currency demand and supply.',
            formulas: ['Relative Inflation ↑ → Currency Depreciates']
          },
          {
            code: '6.5', title: 'Exchange Rates and Net Exports', sim: 'forex',
            preset: { dShift: -14, sShift: 16 },
            notes: 'Currency depreciation makes domestic exports cheaper for foreigners and imports more expensive, increasing Net Exports (NX ↑) and shifting AD right.',
            formulas: ['Currency Depreciates → Exports ↑, Imports ↓ → NX ↑ → AD ↑']
          },
          {
            code: '6.6', title: 'Real Interest Rates and International Capital Flows', sim: 'forex',
            preset: { dShift: 18, sShift: -12 },
            notes: 'Higher relative real interest rates attract financial capital inflows, increasing demand for the domestic currency and causing it to appreciate.',
            formulas: ['r_domestic ↑ → Financial Capital Inflow ↑ → D_currency ↑ → Appreciation']
          }
        ]
      }
    ]
  }
};
