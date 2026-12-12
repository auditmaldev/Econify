/**
 * Econify Pro Study Bank — High-Yield AP Micro & AP Macro (Fall 2026 CED)
 * Curated MCQ Exam Questions & Spaced-Repetition Concept Flashcards.
 */

export const AP_EXAM_QUESTIONS = [
  // ================= AP MICROECONOMICS =================
  {
    id: 'mic-u1-1',
    course: 'micro',
    unit: 'Micro U1',
    topic: '1.3 PPC',
    question: 'A bowed-out (concave to the origin) Production Possibilities Curve illustrates which economic principle?',
    choices: [
      'Constant opportunity costs across all production levels',
      'Increasing opportunity costs because resources are not equally adaptable',
      'Decreasing marginal utility as more of a good is consumed',
      'Economies of scale in long-run production'
    ],
    answer: 1,
    explanation: 'A bowed-out PPC reflects the law of increasing opportunity cost: moving resources from one industry to another requires using increasingly less specialized inputs.'
  },
  {
    id: 'mic-u1-2',
    course: 'micro',
    unit: 'Micro U1',
    topic: '1.4 Comparative Advantage',
    question: 'Country A can produce 20 wheat or 10 cloth. Country B can produce 12 wheat or 12 cloth. Which trade terms are mutually beneficial?',
    choices: [
      '1 cloth for 0.5 wheat',
      '1 cloth for 1.5 wheat',
      '1 cloth for 2.5 wheat',
      'No mutually beneficial trade is possible'
    ],
    answer: 1,
    explanation: 'Country A’s opportunity cost of 1 cloth is 2 wheat; Country B’s is 1 wheat. Country B specializes in cloth and trades at any price strictly between 1 and 2 wheat per cloth (1.5 wheat).'
  },
  {
    id: 'mic-u1-3',
    course: 'micro',
    unit: 'Micro U1',
    topic: '1.6 Consumer Choice',
    question: 'A consumer spends all income on Goods X and Y. Currently MUx/Px = 8 and MUy/Py = 5. To maximize total utility, the consumer should:',
    choices: [
      'Buy more Y and less X',
      'Buy more X and less Y',
      'Buy more of both X and Y',
      'Keep purchases unchanged since MUx > MUy'
    ],
    answer: 1,
    explanation: 'Because marginal utility per dollar is higher for X (8 > 5), buying more X and less Y raises total utility until MUx/Px = MUy/Py.'
  },
  {
    id: 'mic-u2-1',
    course: 'micro',
    unit: 'Micro U2',
    topic: '2.3 Elasticity',
    question: 'If a 10% increase in the price of concert tickets reduces quantity demanded by 4%, total revenue will:',
    choices: [
      'Decrease because quantity demanded fell',
      'Increase because demand is price inelastic (|Ed| = 0.4)',
      'Remain unchanged because demand is unit elastic',
      'Increase because demand is price elastic (|Ed| = 2.5)'
    ],
    answer: 1,
    explanation: '|Ed| = 4% / 10% = 0.4 < 1 (inelastic). When demand is inelastic, the price effect outweighs the quantity effect, so a price hike raises total revenue.'
  },
  {
    id: 'mic-u2-2',
    course: 'micro',
    unit: 'Micro U2',
    topic: '2.7 Price Controls',
    question: 'An effective (binding) price ceiling set below market equilibrium will always create:',
    choices: [
      'A market surplus and higher producer surplus',
      'A market shortage and deadweight loss',
      'Higher equilibrium quantity and lower consumer surplus',
      'No change in quantity exchanged'
    ],
    answer: 1,
    explanation: 'A binding price ceiling holds price below Pe, so Qd > Qs (shortage). Because fewer units are exchanged than Qe, deadweight loss is created.'
  },
  {
    id: 'mic-u2-3',
    course: 'micro',
    unit: 'Micro U2',
    topic: '2.8 Excise Tax',
    question: 'When a per-unit excise tax is imposed on a market where demand is much more inelastic than supply, who bears the larger share of the tax burden?',
    choices: [
      'Producers bear most of the tax burden',
      'Consumers bear most of the tax burden',
      'Consumers and producers split the tax 50/50',
      'Neither group bears the burden if the tax is levied on sellers'
    ],
    answer: 1,
    explanation: 'Tax incidence depends on relative elasticity, not statutory placement. The more inelastic side of the market (here, consumers) bears the larger share of the tax.'
  },
  {
    id: 'mic-u2-4',
    course: 'micro',
    unit: 'Micro U2',
    topic: '2.9 International Trade',
    question: 'If a small importing nation imposes a tariff on a good, which of the following occurs in the domestic market?',
    choices: [
      'Domestic consumer surplus increases and imports rise',
      'Domestic price rises, domestic quantity supplied rises, and imports fall',
      'World price falls and deadweight loss disappears',
      'Domestic producer surplus falls while tariff revenue rises'
    ],
    answer: 1,
    explanation: 'A tariff raises domestic price from Pw to Pw + T, expanding domestic production, shrinking domestic consumption, reducing imports, and creating two DWL triangles.'
  },
  {
    id: 'mic-u3-1',
    course: 'micro',
    unit: 'Micro U3',
    topic: '3.2 Short-Run Costs',
    question: 'When marginal cost (MC) is below average total cost (ATC), what must be true about ATC as output increases?',
    choices: [
      'ATC is rising',
      'ATC is falling',
      'ATC is at its minimum',
      'ATC is equal to AVC'
    ],
    answer: 1,
    explanation: 'Whenever the marginal addition (MC) is less than the average (ATC), it pulls the average down. MC intersects ATC and AVC at their respective minimums.'
  },
  {
    id: 'mic-u3-2',
    course: 'micro',
    unit: 'Micro U3',
    topic: '3.5 Shutdown Rule',
    question: 'In the short run, a perfectly competitive firm should continue operating at a loss as long as:',
    choices: [
      'Price is greater than minimum ATC',
      'Total revenue exceeds total fixed cost',
      'Price is greater than or equal to minimum AVC',
      'Marginal revenue is positive'
    ],
    answer: 2,
    explanation: 'If P ≥ min AVC, the firm covers all variable costs and contributes toward fixed costs, losing less than it would by shutting down (where loss = TFC).'
  },
  {
    id: 'mic-u3-3',
    course: 'micro',
    unit: 'Micro U3',
    topic: '3.7 Perfect Competition LR',
    question: 'A constant-cost perfectly competitive industry is in long-run equilibrium when market demand increases. In the new long-run equilibrium:',
    choices: [
      'Market price is permanently higher and firms earn positive economic profit',
      'Market price returns to minimum ATC, market quantity is higher, and firms earn zero economic profit',
      'Market price is lower and fewer firms remain in the industry',
      'Each firm produces permanently more output than before'
    ],
    answer: 1,
    explanation: 'Short-run profits attract new firms, shifting market supply right until price returns to min ATC, restoring zero economic profit at a larger industry quantity.'
  },
  {
    id: 'mic-u4-1',
    course: 'micro',
    unit: 'Micro U4',
    topic: '4.2 Monopoly',
    question: 'A profit-maximizing single-price monopolist always produces in which region of its linear demand curve?',
    choices: [
      'The inelastic region where MR < 0',
      'The elastic region where MR > 0',
      'At the midpoint where demand is unit elastic',
      'Where price equals marginal cost'
    ],
    answer: 1,
    explanation: 'Because MC > 0 and profit maximization requires MR = MC, MR must be positive. On a linear demand curve, MR > 0 only in the price-elastic range.'
  },
  {
    id: 'mic-u4-2',
    course: 'micro',
    unit: 'Micro U4',
    topic: '4.2 Natural Monopoly',
    question: 'If regulators force a natural monopoly to charge the socially optimal price (P = MC) while ATC is still falling:',
    choices: [
      'The firm earns positive economic profit',
      'The firm breaks even with zero economic profit',
      'The firm incurs an economic loss and requires a lump-sum subsidy to stay open',
      'Deadweight loss increases'
    ],
    answer: 2,
    explanation: 'Where ATC is falling, MC < ATC. Setting P = MC eliminates DWL but leaves P < ATC, so the firm loses money unless subsidized.'
  },
  {
    id: 'mic-u4-3',
    course: 'micro',
    unit: 'Micro U4',
    topic: '4.4 Monopolistic Competition',
    question: 'In long-run equilibrium, a monopolistically competitive firm exhibits excess capacity because:',
    choices: [
      'It produces where P = MC',
      'It produces to the left of minimum ATC where its demand curve is tangent to ATC',
      'It earns positive economic profit indefinitely',
      'Its MR curve lies above its demand curve'
    ],
    answer: 1,
    explanation: 'Free entry shifts firm demand left until D is tangent to the downward-sloping portion of ATC (P = ATC, zero profit), so Q is less than the minimum-ATC output.'
  },
  {
    id: 'mic-u4-4',
    course: 'micro',
    unit: 'Micro U4',
    topic: '4.5 Game Theory',
    question: 'In a 2×2 payoff matrix, a Nash equilibrium occurs when:',
    choices: [
      'Both players maximize their combined joint payoff',
      'Neither player can improve their payoff by unilaterally changing strategy',
      'Both players have a dominant strategy',
      'Players collude to restrict output'
    ],
    answer: 1,
    explanation: 'A Nash equilibrium is a pair of mutual best responses—no player has an incentive to deviate unilaterally given the other player’s choice.'
  },
  {
    id: 'mic-u5-1',
    course: 'micro',
    unit: 'Micro U5',
    topic: '5.3 Competitive Labor Market',
    question: 'A competitive firm hires labor up to the point where:',
    choices: [
      'Marginal Product of Labor equals Product Price',
      'Marginal Revenue Product (MRP) equals Marginal Factor Cost (MFC / Wage)',
      'Average Product of Labor is maximized',
      'Wage equals Total Revenue'
    ],
    answer: 1,
    explanation: 'Profit-maximizing hiring requires MRP = MFC. In a perfectly competitive labor market, the firm is a wage taker, so MFC = Wage.'
  },
  {
    id: 'mic-u5-2',
    course: 'micro',
    unit: 'Micro U5',
    topic: '5.4 Monopsony',
    question: 'Why does a monopsonist’s Marginal Factor Cost (MFC) curve lie above the market labor supply curve?',
    choices: [
      'Workers become less productive as more are hired',
      'To hire an additional worker, the firm must raise the wage for all previously hired workers as well',
      'Government minimum wage laws raise MFC',
      'The firm faces a downward-sloping product demand curve'
    ],
    answer: 1,
    explanation: 'Because the monopsonist faces an upward-sloping labor supply curve, raising the wage to attract one more worker raises the wage paid to all infra-marginal workers, so MFC > W.'
  },
  {
    id: 'mic-u6-1',
    course: 'micro',
    unit: 'Micro U6',
    topic: '6.2 Externalities',
    question: 'In a market with a negative production externality (pollution), the unregulated market equilibrium produces:',
    choices: [
      'Less than the socially optimal quantity because MSC < MPC',
      'More than the socially optimal quantity because MSC > MPC',
      'The socially optimal quantity, but at too high a price',
      'Zero deadweight loss if demand is inelastic'
    ],
    answer: 1,
    explanation: 'Negative production externalities mean MSC = MPC + MEC > MPC. The market ignores external costs, overproducing relative to Q_opt (where MSB = MSC).'
  },
  {
    id: 'mic-u6-2',
    course: 'micro',
    unit: 'Micro U6',
    topic: '6.3 Public Goods',
    question: 'Which two characteristics define a pure public good such as national defense?',
    choices: [
      'Rival and excludable',
      'Non-rival and non-excludable',
      'Rival and non-excludable',
      'Non-rival and excludable'
    ],
    answer: 1,
    explanation: 'Pure public goods are non-rival (one person’s use doesn’t reduce another’s) and non-excludable (non-payers cannot be barred), creating the free-rider problem.'
  },

  // ================= AP MACROECONOMICS =================
  {
    id: 'mac-u2-1',
    course: 'macro',
    unit: 'Macro U2',
    topic: '2.1 GDP',
    question: 'Which of the following transactions is included in this year’s U.S. Gross Domestic Product (GDP)?',
    choices: [
      'A family purchases a 10-year-old house',
      'A student buys 50 shares of tech stock',
      'A bakery buys a newly manufactured commercial oven',
      'A retiree receives a monthly Social Security payment'
    ],
    answer: 2,
    explanation: 'A newly manufactured commercial oven counts as business investment (I). Used goods, financial assets, and government transfer payments are excluded from GDP.'
  },
  {
    id: 'mac-u2-2',
    course: 'macro',
    unit: 'Macro U2',
    topic: '2.3 Unemployment',
    question: 'If discouraged workers stop looking for work and leave the labor force, what happens to the official unemployment rate?',
    choices: [
      'It increases',
      'It decreases',
      'It remains unchanged',
      'It becomes equal to the natural rate of unemployment'
    ],
    answer: 1,
    explanation: 'Discouraged workers drop out of both the numerator (unemployed) and denominator (labor force) by the same amount, which lowers the reported unemployment rate.'
  },
  {
    id: 'mac-u2-3',
    course: 'macro',
    unit: 'Macro U2',
    topic: '2.4 Inflation',
    question: 'Who is most clearly hurt by unexpected inflation?',
    choices: [
      'Borrowers with fixed-rate mortgages',
      'Lenders who issued fixed-interest-rate loans',
      'Workers with automatic cost-of-living adjustments (COLAs)',
      'Governments paying off fixed-rate nominal debt'
    ],
    answer: 1,
    explanation: 'Unexpected inflation lowers the real value of fixed repayments, benefiting fixed-rate borrowers and hurting fixed-rate lenders and fixed-income savers.'
  },
  {
    id: 'mac-u3-1',
    course: 'macro',
    unit: 'Macro U3',
    topic: '3.2 Multipliers',
    question: 'If the Marginal Propensity to Consume (MPC) is 0.8, a $20 billion increase in government spending can increase real GDP by a maximum of:',
    choices: [
      '$80 billion',
      '$100 billion',
      '$25 billion',
      '$16 billion'
    ],
    answer: 1,
    explanation: 'Spending multiplier = 1 / (1 − MPC) = 1 / 0.2 = 5. Thus ΔY = 5 × $20B = $100B.'
  },
  {
    id: 'mac-u3-2',
    course: 'macro',
    unit: 'Macro U3',
    topic: '3.6 AD-AS Self-Correction',
    question: 'An economy is in a recessionary gap (Y < Yf). With no government policy intervention, how does the economy self-correct in the long run?',
    choices: [
      'Nominal wages rise, shifting SRAS left',
      'Nominal wages fall, shifting SRAS right until Y = Yf at a lower price level',
      'AD shifts right automatically due to higher taxes',
      'LRAS shifts left to match current output'
    ],
    answer: 1,
    explanation: 'High unemployment puts downward pressure on nominal wages and input prices, shifting SRAS right until output returns to Yf at a lower price level.'
  },
  {
    id: 'mac-u3-3',
    course: 'macro',
    unit: 'Macro U3',
    topic: '3.6 Stagflation',
    question: 'A sudden spike in global oil prices causes a negative supply shock. In the short run on the AD–AS model:',
    choices: [
      'SRAS shifts left, raising the price level and lowering real GDP (stagflation)',
      'AD shifts left, lowering both the price level and real GDP',
      'SRAS shifts right, lowering the price level and raising real GDP',
      'LRAS shifts right while SRAS stays fixed'
    ],
    answer: 0,
    explanation: 'Higher energy input costs shift SRAS left, producing stagflation: higher inflation (PL↑) alongside falling real GDP (Y↓) and rising unemployment.'
  },
  {
    id: 'mac-u4-1',
    course: 'macro',
    unit: 'Macro U4',
    topic: '4.4 Money Multiplier',
    question: 'If the required reserve ratio is 10% and a bank receives a new $1,000 cash deposit (holding zero excess reserves), what is the maximum total increase in the money supply?',
    choices: [
      '$10,000',
      '$9,000',
      '$1,000',
      '$900'
    ],
    answer: 1,
    explanation: 'The bank must hold $100 in required reserves and lends $900 in excess reserves. Initial M1 doesn’t change when cash is deposited, so max ΔM1 = $900 × (1/0.10) = $9,000.'
  },
  {
    id: 'mac-u4-2',
    course: 'macro',
    unit: 'Macro U4',
    topic: '4.5 Money Market',
    question: 'In a limited-reserves banking system, if the central bank buys government bonds on the open market:',
    choices: [
      'Money supply decreases, nominal interest rates rise, and bond prices fall',
      'Money supply increases, nominal interest rates fall, and AD shifts right',
      'Money demand shifts right and nominal interest rates rise',
      'Required reserves rise and bank lending contracts'
    ],
    answer: 1,
    explanation: 'Buying bonds injects reserves into banks, shifting MS right, lowering the nominal interest rate, boosting interest-sensitive I & C, and shifting AD right.'
  },
  {
    id: 'mac-u4-3',
    course: 'macro',
    unit: 'Macro U4',
    topic: '4.6 Reserve Market (Ample Reserves)',
    question: 'In an ample-reserves regime, how does the central bank raise the policy interest rate to fight inflation?',
    choices: [
      'By conducting small open-market bond sales to shift the vertical supply of reserves left',
      'By raising administered rates—specifically Interest on Reserves (IOR) and the Discount Rate',
      'By lowering the required reserve ratio',
      'By printing currency to lower bond prices'
    ],
    answer: 1,
    explanation: 'When reserves are ample (flat lower section of DR), open market operations do not move the policy rate. Instead, the central bank raises administered rates (IOR & Discount Rate).'
  },
  {
    id: 'mac-u4-4',
    course: 'macro',
    unit: 'Macro U4',
    topic: '4.7 Loanable Funds',
    question: 'When the government increases deficit spending to finance a stimulus, what happens in the Loanable Funds Market?',
    choices: [
      'Demand for loanable funds shifts right, raising the real interest rate and crowding out private investment',
      'Supply of loanable funds shifts right, lowering the real interest rate',
      'Demand for loanable funds shifts left, lowering the real interest rate',
      'Real interest rates remain unchanged because savings rise one-for-one'
    ],
    answer: 0,
    explanation: 'Government borrowing raises demand for loanable funds (or lowers national saving), pushing up the real interest rate (r↑) and crowding out private investment (I↓).'
  },
  {
    id: 'mac-u5-1',
    course: 'macro',
    unit: 'Macro U5',
    topic: '5.2 Phillips Curve',
    question: 'An increase in Aggregate Demand (AD shifts right) corresponds to what movement on the Phillips Curve?',
    choices: [
      'A rightward shift of the SRPC',
      'A movement up and to the left along the existing SRPC (higher inflation, lower unemployment)',
      'A leftward shift of the LRPC',
      'A movement down and to the right along the SRPC'
    ],
    answer: 1,
    explanation: 'AD shifts cause movements ALONG the SRPC. AD shifting right raises PL and lowers unemployment, moving up and left along the SRPC. SRAS shifts move the entire SRPC.'
  },
  {
    id: 'mac-u5-2',
    course: 'macro',
    unit: 'Macro U5',
    topic: '5.2 Phillips Curve',
    question: 'A negative supply shock (SRAS shifts left) shifts the Short-Run Phillips Curve (SRPC):',
    choices: [
      'To the left (downward)',
      'To the right (upward), creating higher inflation at every unemployment rate',
      'Not at all; it is a movement along SRPC',
      'Into a vertical line'
    ],
    answer: 1,
    explanation: 'SRAS shifting left (stagflation) raises both inflation and unemployment, shifting the SRPC outward (right/up).'
  },
  {
    id: 'mac-u5-3',
    course: 'macro',
    unit: 'Macro U5',
    topic: '5.6 Economic Growth',
    question: 'Which policy most directly promotes long-run economic growth (shifting LRAS and PPC outward)?',
    choices: [
      'Increasing transfer payments during a boom',
      'Investment tax credits that increase physical capital per worker and R&D',
      'Raising the nominal money supply without changing productivity',
      'Imposing price ceilings on consumer goods'
    ],
    answer: 1,
    explanation: 'Long-run growth requires more or better resources—physical capital, human capital, or technology—shifting LRAS and the PPC rightward.'
  },
  {
    id: 'mac-u6-1',
    course: 'macro',
    unit: 'Macro U6',
    topic: '6.3 Foreign Exchange',
    question: 'If real interest rates in the United States rise relative to Europe, what happens to the U.S. dollar in the Foreign Exchange Market?',
    choices: [
      'Demand for USD increases, causing the dollar to appreciate and U.S. net exports to fall',
      'Supply of USD increases, causing the dollar to depreciate and U.S. net exports to rise',
      'Demand for USD falls, causing the dollar to depreciate',
      'The exchange rate stays unchanged'
    ],
    answer: 0,
    explanation: 'Higher U.S. real interest rates attract foreign financial capital inflows, increasing demand for USD (appreciation). A stronger dollar makes U.S. exports pricier and imports cheaper, reducing NX.'
  },
  {
    id: 'mac-u6-2',
    course: 'macro',
    unit: 'Macro U6',
    topic: '6.1 Balance of Payments',
    question: 'If a country has a Current Account (CA) deficit of -$150 billion under a floating exchange rate, its Capital & Financial Account (CFA) must be:',
    choices: [
      'A deficit of -$150 billion',
      'A surplus of +$150 billion (net capital inflow)',
      'Zero',
      'Impossible to determine without GDP'
    ],
    answer: 1,
    explanation: 'Under floating exchange rates, CA + CFA = 0. A Current Account deficit must be matched by an equal Capital & Financial Account surplus (net financial capital inflow).'
  }
];

export const AP_FLASHCARDS = [
  // AP Micro
  { id: 'fc-mic-1', course: 'micro', unit: 'Micro U1', front: 'What shifts the PPC outward vs. moving along it?', back: 'Outward shift: more/better resources, physical/human capital, or technology. Movement along PPC: reallocating existing resources (opportunity cost).', formula: 'Opportunity Cost = Give Up / Gain' },
  { id: 'fc-mic-2', course: 'micro', unit: 'Micro U1', front: 'Consumer Utility Maximization Rule', back: 'Spend your budget so the marginal utility per dollar is equal across all goods.', formula: 'MUx / Px = MUy / Py' },
  { id: 'fc-mic-3', course: 'micro', unit: 'Micro U2', front: 'Total Revenue Test for Price Elasticity of Demand', back: 'Inelastic (|Ed| < 1): P and TR move SAME direction. Elastic (|Ed| > 1): P and TR move OPPOSITE directions. Unit elastic (|Ed| = 1): TR is maximized.', formula: 'Ed = %ΔQd / %ΔP' },
  { id: 'fc-mic-4', course: 'micro', unit: 'Micro U2', front: 'Cross-Price & Income Elasticity Signs', back: 'Cross-Price (Exy): > 0 Substitutes, < 0 Complements. Income (Ei): > 0 Normal good, < 0 Inferior good.', formula: 'Exy = %ΔQx / %ΔPy · Ei = %ΔQ / %ΔI' },
  { id: 'fc-mic-5', course: 'micro', unit: 'Micro U2', front: 'Who pays more of an excise tax?', back: 'The more INELASTIC side of the market bears the larger tax burden, regardless of whether the tax is placed on buyers or sellers.', formula: 'Tax Rev = Tax × Qt · DWL = ½ × Tax × (Qe − Qt)' },
  { id: 'fc-mic-6', course: 'micro', unit: 'Micro U3', front: 'Law of Diminishing Marginal Returns', back: 'In the short run, adding variable inputs (labor) to fixed inputs (capital) eventually causes Marginal Product (MP) to decline—causing MC to rise.', formula: 'MP = ΔTP / ΔL' },
  { id: 'fc-mic-7', course: 'micro', unit: 'Micro U3', front: 'Key Short-Run Cost Curve Relationships', back: 'MC crosses both AVC and ATC at their minimums. The vertical gap between ATC and AVC equals AFC, which shrinks as Q rises.', formula: 'ATC = AVC + AFC = TC / Q' },
  { id: 'fc-mic-8', course: 'micro', unit: 'Micro U3', front: 'Perfect Competition: Shutdown vs. Break-Even', back: 'Short-run Shutdown: P < min AVC. Break-Even (zero economic profit): P = min ATC. Profit-max rule: MR = MC (where P = D = AR = MR).', formula: 'Profit = (P − ATC) × Q' },
  { id: 'fc-mic-9', course: 'micro', unit: 'Micro U3', front: 'Allocative vs. Productive Efficiency', back: 'Allocative Efficiency: P = MC (MSB = MSC, zero DWL). Productive Efficiency: P = min ATC. Perfect competition achieves BOTH in the long run.', formula: 'P = MC = min ATC (LR PC)' },
  { id: 'fc-mic-10', course: 'micro', unit: 'Micro U4', front: 'Monopoly Profit Maximization & DWL', back: 'Find Qm where MR = MC, then go UP to Demand for Pm. Because Pm > MC, monopoly underproduces and creates DWL (always in the elastic range of D).', formula: 'MR = MC, then P from D(Qm)' },
  { id: 'fc-mic-11', course: 'micro', unit: 'Micro U4', front: 'Natural Monopoly Regulation: Socially Optimal vs. Fair Return', back: 'Socially Optimal: P = MC (zero DWL, needs lump-sum subsidy since P < ATC). Fair Return: P = ATC (zero economic profit, small DWL).', formula: 'Socially Optimal: P = MC · Fair Return: P = ATC' },
  { id: 'fc-mic-12', course: 'micro', unit: 'Micro U4', front: 'Monopolistic Competition Long-Run Equilibrium', back: 'Free entry/exit drives economic profit to zero: D is tangent to ATC (P = ATC > MC). Firms have excess capacity (Q < Q at min ATC).', formula: 'P = ATC, MR = MC, Q < Q_minATC' },
  { id: 'fc-mic-13', course: 'micro', unit: 'Micro U4', front: 'Dominant Strategy vs. Nash Equilibrium', back: 'Dominant strategy: best choice regardless of what the rival does. Nash equilibrium: mutual best responses where neither player gains by deviating unilaterally.', formula: 'Check row best responses & col best responses' },
  { id: 'fc-mic-14', course: 'micro', unit: 'Micro U5', front: 'Competitive Labor Market & Least-Cost Input Rule', back: 'Hire labor until MRP = MFC (Wage). Minimize cost of any output when marginal product per dollar is equal for labor and capital.', formula: 'MRP = MP × MR · MPL / PL = MPK / PK' },
  { id: 'fc-mic-15', course: 'micro', unit: 'Micro U5', front: 'Monopsony Labor Market Outcome', back: 'MFC lies above labor Supply (S). Hire Qm where MRP = MFC, then read wage Wm DOWN on the Supply curve. Monopsony hires fewer workers at a lower wage than competition.', formula: 'MRP = MFC, Wage from S(Qm)' },
  { id: 'fc-mic-16', course: 'micro', unit: 'Micro U6', front: 'Correcting Negative vs. Positive Externalities', back: 'Negative externality (MSC > MPC): overproduction → per-unit Pigouvian TAX = MEC. Positive externality (MSB > MPB): underproduction → per-unit SUBSIDY = MEB.', formula: 'Social Optimum: MSB = MSC' },

  // AP Macro
  { id: 'fc-mac-1', course: 'macro', unit: 'Macro U2', front: 'Expenditure Approach to GDP & Exclusions', back: 'GDP = C + I + G + (X − M). Excludes intermediate goods, used goods, financial transactions (stocks/bonds), transfer payments, and non-market work.', formula: 'GDP = C + I + G + Xn' },
  { id: 'fc-mac-2', course: 'macro', unit: 'Macro U2', front: 'GDP Deflator & Real vs. Nominal GDP', back: 'GDP Deflator measures overall price level of domestically produced goods. Real GDP removes inflation to isolate physical output changes.', formula: 'GDP Deflator = (Nominal / Real) × 100' },
  { id: 'fc-mac-3', course: 'macro', unit: 'Macro U2', front: 'Natural Rate of Unemployment (NRU)', back: 'NRU = Frictional + Structural unemployment (zero cyclical unemployment). At NRU, the economy is at full employment (Y = Yf on LRAS).', formula: 'NRU = Frictional + Structural' },
  { id: 'fc-mac-4', course: 'macro', unit: 'Macro U2', front: 'Fisher Equation (Nominal vs. Real Interest Rate)', back: 'Real interest rate equals nominal interest rate minus expected inflation. Unexpected inflation transfers purchasing power from lenders to borrowers.', formula: 'r = i − π^e' },
  { id: 'fc-mac-5', course: 'macro', unit: 'Macro U3', front: 'Spending Multiplier vs. Tax Multiplier', back: 'Spending multiplier is always 1 larger in magnitude than the tax multiplier because part of a tax cut is saved on the first round.', formula: 'k_G = 1 / MPS · k_T = −MPC / MPS' },
  { id: 'fc-mac-6', course: 'macro', unit: 'Macro U3', front: 'AD–AS Long-Run Self-Correction', back: 'Recessionary gap (Y < Yf): nominal wages fall → SRAS shifts RIGHT → PL↓, Y returns to Yf. Inflationary gap (Y > Yf): nominal wages rise → SRAS shifts LEFT → PL↑, Y returns to Yf.', formula: 'Long-run equilibrium: AD = SRAS = LRAS' },
  { id: 'fc-mac-7', course: 'macro', unit: 'Macro U3', front: 'Fiscal Policy: Expansionary vs. Contractionary', back: 'Fight Recession: G↑ or Taxes↓ → AD shifts RIGHT (Y↑, PL↑, u↓). Fight Inflation: G↓ or Taxes↑ → AD shifts LEFT (Y↓, PL↓, u↑).', formula: 'Balanced Budget Multiplier = 1' },
  { id: 'fc-mac-8', course: 'macro', unit: 'Macro U4', front: 'Money Multiplier & Bank T-Accounts', back: 'Required Reserves = rr × Demand Deposits. Excess Reserves = Total Reserves − Required Reserves. Maximum new money created = Excess Reserves × (1/rr).', formula: 'MM = 1 / rr' },
  { id: 'fc-mac-9', course: 'macro', unit: 'Macro U4', front: 'Money Market & Bond Prices', back: 'Bond prices and nominal interest rates move INVERSELY. Central bank bond purchases (MS→) lower nominal interest rates and raise bond prices.', formula: 'MS↑ → i↓ → I↑ → AD↑' },
  { id: 'fc-mac-10', course: 'macro', unit: 'Macro U4', front: 'Ample Reserves vs. Limited Reserves Monetary Policy', back: 'Limited reserves: open-market operations shift MS/SR. Ample reserves (Fed today): central bank changes administered rates (IOR & Discount Rate) to move the policy rate.', formula: 'Ample: IOR↑ → Policy Rate↑ → AD↓' },
  { id: 'fc-mac-11', course: 'macro', unit: 'Macro U4', front: 'Crowding Out in the Loanable Funds Market', back: 'Deficit spending increases government borrowing (DLF→ or SLF←), raising the real interest rate (r↑), which reduces private investment (I↓) and slows long-run growth.', formula: 'Deficit↑ → DLF→ → r↑ → I↓' },
  { id: 'fc-mac-12', course: 'macro', unit: 'Macro U5', front: 'Phillips Curve: Movement Along vs. Shift', back: 'AD shift = movement ALONG SRPC (opposite direction). SRAS shift or change in expected inflation = SHIFT of SRPC (opposite direction of SRAS).', formula: 'SRAS← (stagflation) → SRPC→' },
  { id: 'fc-mac-13', course: 'macro', unit: 'Macro U5', front: 'Quantity Theory of Money', back: 'In the long run, velocity (V) and real output (Y) are relatively stable, so money supply growth directly causes proportionate inflation (P↑).', formula: 'M × V = P × Y' },
  { id: 'fc-mac-14', course: 'macro', unit: 'Macro U5', front: 'Sources of Long-Run Economic Growth', back: 'Physical capital (K/L), human capital (education/skills), technological innovation, and natural resources—shifting LRAS, PPC, and the Aggregate Production Function up/right.', formula: 'Y/L = f(K/L, H/L, A)' },
  { id: 'fc-mac-15', course: 'macro', unit: 'Macro U6', front: 'Interest Rates, Forex & Net Exports Chain', back: 'Domestic r↑ → foreign capital inflows↑ → Demand for currency→ → Currency APPRECIATES → exports pricier, imports cheaper → Net Exports (Xn)↓.', formula: 'r↑ → D_curr→ → Appreciates → Xn↓' },
  { id: 'fc-mac-16', course: 'macro', unit: 'Macro U6', front: 'Balance of Payments Identity', back: 'Under floating exchange rates, Current Account (trade in goods/services, investment income, transfers) + Capital & Financial Account (stocks, bonds, FDI) = 0.', formula: 'CA + CFA = 0' }
];
