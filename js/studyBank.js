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
  { id: 'fc-mic-17', course: 'micro', unit: 'Micro U1', front: 'Scarcity vs. Shortage', back: 'Scarcity is permanent (unlimited wants, limited resources). A shortage is temporary when quantity demanded exceeds quantity supplied at a price below equilibrium.', formula: 'Shortage: Qd > Qs (P < Pe)' },
  { id: 'fc-mic-18', course: 'micro', unit: 'Micro U1', front: 'Absolute Advantage vs. Comparative Advantage', back: 'Absolute advantage: producing more output with the same inputs (or using fewer inputs). Comparative advantage: producing at the LOWER opportunity cost—this determines specialization and trade.', formula: 'Output: OOO (Other Goes Over) · Input: IOU (Other Goes Under)' },
  { id: 'fc-mic-19', course: 'micro', unit: 'Micro U1', front: 'Explicit vs. Implicit Costs & Economic Profit', back: 'Explicit costs are direct monetary outlays. Implicit costs are opportunity costs of owner-supplied resources (foregone salary/interest). Zero economic profit = normal profit.', formula: 'Economic Profit = TR − Explicit − Implicit' },
  { id: 'fc-mic-20', course: 'micro', unit: 'Micro U1', front: 'Marginal Analysis Decision Rule', back: 'Continue any activity as long as Marginal Benefit ≥ Marginal Cost. Optimal quantity occurs where MB = MC (or the last unit where MB > MC).', formula: 'Optimal Q: MB = MC' },
  { id: 'fc-mic-21', course: 'micro', unit: 'Micro U1', front: 'Straight-Line vs. Bowed-Out PPC', back: 'Straight-line PPC means constant opportunity cost (perfectly adaptable resources). Bowed-out (concave) PPC means increasing opportunity cost (specialized resources).', formula: 'Slope of PPC = −(ΔY / ΔX)' },
  { id: 'fc-mic-22', course: 'micro', unit: 'Micro U2', front: 'Determinants That Shift Demand (TRIBE)', back: 'Tastes/preferences, Related goods (substitutes & complements), Income (normal vs. inferior), Buyers (number of consumers), Expectations of future price.', formula: 'Price changes Qd (movement), NOT Demand (shift)' },
  { id: 'fc-mic-23', course: 'micro', unit: 'Micro U2', front: 'Determinants That Shift Supply (ROTTEN)', back: 'Resource/input prices, Other goods’ prices (joint/substitute production), Technology, Taxes & subsidies, Expectations, Number of sellers.', formula: 'Per-unit tax shifts S LEFT; subsidy shifts S RIGHT' },
  { id: 'fc-mic-24', course: 'micro', unit: 'Micro U2', front: 'Double Shift Rule (Supply & Demand)', back: 'When both Supply and Demand shift simultaneously, either equilibrium Price OR equilibrium Quantity will be indeterminate (ambiguous) unless shift magnitudes are given.', formula: 'Always draw both shifts and check which variable conflicts' },
  { id: 'fc-mic-25', course: 'micro', unit: 'Micro U2', front: 'Consumer Surplus & Producer Surplus', back: 'Consumer Surplus = area below Demand and above Market Price. Producer Surplus = area above Supply and below Market Price. Total Surplus = CS + PS is maximized at equilibrium.', formula: 'Triangle Area = ½ × Base × Height' },
  { id: 'fc-mic-26', course: 'micro', unit: 'Micro U2', front: 'Price Elasticity of Demand Along a Linear Curve', back: 'Upper half of a linear demand curve is elastic (|Ed| > 1, MR > 0); midpoint is unit elastic (|Ed| = 1, MR = 0, TR max); lower half is inelastic (|Ed| < 1, MR < 0).', formula: 'Midpoint: [(Q2−Q1)/Avg Q] ÷ [(P2−P1)/Avg P]' },
  { id: 'fc-mic-27', course: 'micro', unit: 'Micro U2', front: 'Perfectly Inelastic vs. Perfectly Elastic Curves', back: 'Perfectly inelastic (Ed = 0): vertical line (life-saving insulin). Perfectly elastic (Ed = ∞): horizontal line (perfectly competitive firm’s demand curve).', formula: 'Vertical = 0 · Horizontal = ∞' },
  { id: 'fc-mic-28', course: 'micro', unit: 'Micro U2', front: 'Binding Price Ceiling vs. Binding Price Floor', back: 'Binding Ceiling: set BELOW Pe → persistent shortage (Qd > Qs). Binding Floor: set ABOVE Pe → persistent surplus (Qs > Qd). Both reduce Q exchanged and create DWL.', formula: 'Non-binding controls have zero market effect' },
  { id: 'fc-mic-29', course: 'micro', unit: 'Micro U2', front: 'Tariff Effects on Domestic Market', back: 'A tariff raises price from Pw to Pw + T: Domestic Qs rises, Qd falls, imports shrink, CS falls, PS rises, government gains Tariff Revenue (T × Imports), and 2 DWL triangles form.', formula: 'Tariff Revenue = Tariff × (Qd_t − Qs_t)' },
  { id: 'fc-mic-30', course: 'micro', unit: 'Micro U2', front: 'Income Effect vs. Substitution Effect', back: 'When price falls: Substitution effect makes the good relatively cheaper (buy more). Income effect increases real purchasing power (buy more if normal, less if inferior).', formula: 'Law of Demand = Sub Effect + Income Effect' },
  { id: 'fc-mic-31', course: 'micro', unit: 'Micro U3', front: 'Total, Marginal, and Average Product Relationships', back: 'TP peaks when MP = 0. When MP > AP, AP rises; when MP < AP, AP falls. MP intersects AP at AP’s maximum.', formula: 'AP = TP / L · MP = ΔTP / ΔL' },
  { id: 'fc-mic-32', course: 'micro', unit: 'Micro U3', front: 'Fixed Costs vs. Variable Costs in the Short Run', back: 'Fixed costs (TFC) do not change with output (rent, lump-sum tax) and do NOT affect MC. Variable costs (TVC) change with output (labor, materials, per-unit tax) and shift MC.', formula: 'TC = TFC + TVC · MC = ΔTC / ΔQ = ΔTVC / ΔQ' },
  { id: 'fc-mic-33', course: 'micro', unit: 'Micro U3', front: 'Lump-Sum Tax vs. Per-Unit Tax on a Firm', back: 'Lump-sum tax increases TFC and shifts ATC UP, but does NOT shift MC, AVC, or profit-max output Q. Per-unit tax shifts MC, AVC, and ATC UP, reducing output Q.', formula: 'Lump-sum: ΔMC = 0 · Per-unit: ΔMC = +Tax' },
  { id: 'fc-mic-34', course: 'micro', unit: 'Micro U3', front: 'Economies of Scale vs. Diseconomies of Scale', back: 'Economies of scale: LRATC falls as output rises (specialization, bulk buying). Constant returns: flat LRATC. Diseconomies of scale: LRATC rises (coordination/management bottlenecks).', formula: 'Minimum Efficient Scale (MES) = lowest Q at min LRATC' },
  { id: 'fc-mic-35', course: 'micro', unit: 'Micro U3', front: 'Perfectly Competitive Firm’s Short-Run Supply Curve', back: 'The firm’s short-run supply curve is the portion of its Marginal Cost (MC) curve that lies at or above minimum Average Variable Cost (AVC).', formula: 'SR Supply = MC where P ≥ min AVC' },
  { id: 'fc-mic-36', course: 'micro', unit: 'Micro U3', front: 'Constant-Cost vs. Increasing-Cost Industries', back: 'Constant-cost: long-run industry supply is horizontal (input prices unchanged as firms enter). Increasing-cost: long-run supply slopes upward (entry bids up input prices).', formula: 'LR Equilibrium always has P = min ATC (π = 0)' },
  { id: 'fc-mic-37', course: 'micro', unit: 'Micro U4', front: 'Why MR Lies Below Demand for Imperfect Competitors', back: 'To sell one additional unit, a single-price monopolist (or monopolistic competitor) must lower the price on ALL prior units as well, so MR < P for every unit after the first.', formula: 'Linear D: P = a − bQ → MR = a − 2bQ' },
  { id: 'fc-mic-38', course: 'micro', unit: 'Micro U4', front: 'Perfect (First-Degree) Price Discrimination', back: 'Firm charges every buyer their exact maximum willingness to pay: P = D = MR. Output expands to P = MC (allocatively efficient, ZERO DWL), CS = $0, and profit is maximized.', formula: '1st-Degree PD: DWL = 0, CS = 0' },
  { id: 'fc-mic-39', course: 'micro', unit: 'Micro U4', front: 'Monopoly Revenue Maximization vs. Profit Maximization', back: 'Profit maximization occurs where MR = MC. Total Revenue maximization occurs where MR = 0 (the unit-elastic midpoint of the demand curve).', formula: 'Max Profit: MR = MC · Max TR: MR = 0' },
  { id: 'fc-mic-40', course: 'micro', unit: 'Micro U4', front: 'Characteristics of Monopolistic Competition', back: 'Many sellers, differentiated products, low barriers to entry/exit, some price-making power (downward-sloping D), non-price competition (advertising), and zero long-run economic profit.', formula: 'SR: profit or loss · LR: π = 0 with Excess Capacity' },
  { id: 'fc-mic-41', course: 'micro', unit: 'Micro U4', front: 'Oligopoly, Cartels & Prisoner’s Dilemma', back: 'Few interdependent firms with high barriers to entry. Cartels try to collude for monopoly profit, but each firm has a dominant incentive to cheat and expand output, landing at a lower-payoff Nash equilibrium.', formula: 'High HHI / 4-Firm Concentration Ratio' },
  { id: 'fc-mic-42', course: 'micro', unit: 'Micro U5', front: 'Derived Demand for Factors of Production', back: 'Demand for labor (MRP) is derived from demand for the final product. Labor demand shifts right if product price rises, worker productivity (MP) rises, or price of a complementary input falls.', formula: 'MRP = MP × MR (in PC product market: MP × P)' },
  { id: 'fc-mic-43', course: 'micro', unit: 'Micro U5', front: 'Profit-Maximizing vs. Cost-Minimizing Input Rules', back: 'Cost-minimization: equalize MP per dollar across inputs (MPL/PL = MPK/PK). Profit-maximization: hire each input until MRP/P = 1 (i.e., MRPL = PL and MRPK = PK).', formula: 'Cost-Min: MPL/W = MPK/R · Profit-Max: MRP = MFC' },
  { id: 'fc-mic-44', course: 'micro', unit: 'Micro U5', front: 'Minimum Wage in Competitive vs. Monopsony Labor Markets', back: 'In a competitive labor market, a binding minimum wage creates a labor surplus (unemployment). In a monopsony, a carefully set minimum wage can INCREASE both wage AND employment.', formula: 'Monopsony min wage flattens MFC up to S' },
  { id: 'fc-mic-45', course: 'micro', unit: 'Micro U6', front: 'Positive Consumption Externality (Vaccines / Education)', back: 'Social benefit exceeds private benefit (MSB = MPB + MEB > MPB). The unregulated market underproduces. Fix with a per-unit Pigouvian subsidy equal to MEB.', formula: 'Q_mkt < Q_opt · Fix: Subsidy = MEB' },
  { id: 'fc-mic-46', course: 'micro', unit: 'Micro U6', front: 'Coase Theorem (Private Bargaining)', back: 'If property rights are clearly defined and transaction costs are low, private parties can bargain to the socially optimal outcome (MSB = MSC) without government intervention.', formula: 'Low transaction costs + clear property rights → Efficient' },
  { id: 'fc-mic-47', course: 'micro', unit: 'Micro U6', front: 'Four Types of Goods (Rivalry & Excludability)', back: 'Private: rival & excludable (pizza). Public: non-rival & non-excludable (defense). Common Resources: rival & non-excludable (fisheries → Tragedy of the Commons). Club Goods: non-rival & excludable (Netflix).', formula: 'Tragedy of the Commons = overused common resource' },
  { id: 'fc-mic-48', course: 'micro', unit: 'Micro U6', front: 'Lorenz Curve & Gini Coefficient', back: 'Lorenz curve plots cumulative % of income vs. cumulative % of households. Further bowed from the 45° line = greater inequality. Gini = A / (A + B), from 0 (perfect equality) to 1.', formula: 'Gini = A / (A + B) ∈ [0, 1]' },
  { id: 'fc-mic-49', course: 'micro', unit: 'Micro U6', front: 'Progressive, Proportional, and Regressive Taxes', back: 'Progressive: average tax rate RISES with income (income tax). Proportional: constant % rate (flat tax). Regressive: average tax rate FALLS as income rises (sales/excise taxes).', formula: 'Avg Tax Rate = Total Tax Paid / Total Income' },
  { id: 'fc-mic-50', course: 'micro', unit: 'Micro U6', front: 'Antitrust Policy & Per-Unit Subsidies in Monopoly', back: 'To correct monopoly underproduction, regulators can enforce antitrust laws, set a price ceiling at P = MC, or grant a per-unit subsidy to shift MC right so MR = MC occurs at Q_opt.', formula: 'Ceiling at P = MC removes monopoly DWL' },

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
  { id: 'fc-mac-16', course: 'macro', unit: 'Macro U6', front: 'Balance of Payments Identity', back: 'Under floating exchange rates, Current Account (trade in goods/services, investment income, transfers) + Capital & Financial Account (stocks, bonds, FDI) = 0.', formula: 'CA + CFA = 0' },
  { id: 'fc-mac-17', course: 'macro', unit: 'Macro U1', front: 'Macroeconomic Goals & Circular Flow Leakages/Injections', back: 'Core goals: economic growth, low unemployment, stable prices. Leakages: Savings (S), Taxes (T), Imports (M). Injections: Investment (I), Gov Spending (G), Exports (X).', formula: 'Equilibrium: S + T + M = I + G + X' },
  { id: 'fc-mac-18', course: 'macro', unit: 'Macro U2', front: 'Unemployment Rate & Labor Force Participation Rate', back: 'Labor Force = Employed + Unemployed (actively seeking work). Discouraged workers are NOT in the labor force, which makes the official unemployment rate understate joblessness.', formula: 'u = (Unemployed / Labor Force) × 100' },
  { id: 'fc-mac-19', course: 'macro', unit: 'Macro U2', front: 'Three Types of Unemployment', back: 'Frictional (temporarily between jobs/new grads), Structural (skills mismatch/automation), Cyclical (caused by economic recessions when Y < Yf).', formula: 'Actual u = NRU + Cyclical u' },
  { id: 'fc-mac-20', course: 'macro', unit: 'Macro U2', front: 'Consumer Price Index (CPI) & Inflation Rate', back: 'CPI tracks the cost of a fixed market basket of consumer goods relative to a base year (base year CPI = 100). CPI can overstate inflation due to substitution bias and quality improvements.', formula: 'CPI = (Basket_t / Basket_base) × 100' },
  { id: 'fc-mac-21', course: 'macro', unit: 'Macro U2', front: 'GDP Deflator vs. CPI', back: 'GDP Deflator includes ALL domestically produced final goods (including capital goods, excluding imports). CPI includes consumer goods only (including imported consumer goods).', formula: 'Inflation % = [(CPI2 − CPI1) / CPI1] × 100' },
  { id: 'fc-mac-22', course: 'macro', unit: 'Macro U2', front: 'Business Cycle Phases & Output Gaps', back: 'Peak → Contraction/Recession → Trough → Expansion. Above trend line = inflationary gap (Y > Yf, u < NRU). Below trend line = recessionary gap (Y < Yf, u > NRU).', formula: 'Output Gap = Actual Real GDP − Potential GDP' },
  { id: 'fc-mac-23', course: 'macro', unit: 'Macro U2', front: 'Inflation vs. Disinflation vs. Deflation', back: 'Inflation: rising price level (π > 0). Disinflation: falling inflation RATE (prices still rise, just slower). Deflation: falling price level (π < 0), which hurts borrowers.', formula: 'Real Income %Δ ≈ Nominal %Δ − Inflation %' },
  { id: 'fc-mac-24', course: 'macro', unit: 'Macro U3', front: 'Why Aggregate Demand (AD) Slopes Downward', back: 'Three effects: (1) Wealth Effect (PL↓ → real wealth↑ → C↑), (2) Interest Rate Effect (PL↓ → MD↓ → i↓ → I↑), (3) Exchange Rate / Net Export Effect (PL↓ → exports cheaper → Xn↑).', formula: 'AD = C + I + G + Xn' },
  { id: 'fc-mac-25', course: 'macro', unit: 'Macro U3', front: 'Why SRAS Slopes Upward (Sticky Wages & Prices)', back: 'In the short run, nominal wages and input prices are sticky (fixed by contracts). When the price level rises, firms’ revenues rise faster than costs, boosting profit and output.', formula: 'SRAS shifts with Input Prices, Productivity, Regs, π^e' },
  { id: 'fc-mac-26', course: 'macro', unit: 'Macro U3', front: 'MPC, MPS & Autonomous Spending', back: 'Every extra dollar of disposable income is either consumed or saved, so MPC + MPS = 1. Higher MPC produces a larger spending multiplier.', formula: 'MPC = ΔC / ΔDI · MPS = ΔS / ΔDI · MPC + MPS = 1' },
  { id: 'fc-mac-27', course: 'macro', unit: 'Macro U3', front: 'Closing a Recessionary or Inflationary Gap with Fiscal Policy', back: 'Divide the GDP gap by the appropriate multiplier (k_G for spending, k_T for taxes/transfers) to find the exact required initial policy change.', formula: 'Required ΔG = Gap / k_G · Required ΔT = Gap / k_T' },
  { id: 'fc-mac-28', course: 'macro', unit: 'Macro U3', front: 'Automatic Stabilizers vs. Discretionary Fiscal Policy', back: 'Automatic stabilizers (progressive income taxes, unemployment benefits) dampen recessions and booms automatically without new legislation. Discretionary policy requires Congress to act (lags).', formula: 'Recession → Taxes↓ & Transfers↑ automatically' },
  { id: 'fc-mac-29', course: 'macro', unit: 'Macro U3', front: 'Stagflation Policy Dilemma', back: 'During stagflation (SRAS←, PL↑ & Y↓), expansionary AD policy reduces unemployment but worsens inflation; contractionary AD policy fights inflation but deepens the recession.', formula: 'Supply-side incentives shift SRAS right instead' },
  { id: 'fc-mac-30', course: 'macro', unit: 'Macro U4', front: 'Three Functions of Money', back: '(1) Medium of exchange (eliminates double coincidence of wants), (2) Unit of account (common measure of value), (3) Store of value (holds purchasing power over time).', formula: 'Fiat money has value by government decree, not commodity backing' },
  { id: 'fc-mac-31', course: 'macro', unit: 'Macro U4', front: 'M1 vs. M2 Money Supply (Fall 2026 CED)', back: 'M1 = currency in circulation + checkable (demand) deposits + savings deposits (most liquid). M2 = M1 + small time deposits (CDs) + retail money market funds.', formula: 'Liquidity: Cash & M1 > M2 > Bonds/Stocks' },
  { id: 'fc-mac-32', course: 'macro', unit: 'Macro U4', front: 'Cash Deposit vs. Central Bank Bond Purchase in M1', back: 'Depositing cash into a checking account does NOT change initial M1 (max ΔM1 = Excess Reserves × 1/rr). Central bank buying bonds injects brand-new reserves (max ΔM1 = Purchase × 1/rr).', formula: 'Cash deposit: ΔM1 = ER × MM · Fed buy: ΔM1 = ΔR × MM' },
  { id: 'fc-mac-33', course: 'macro', unit: 'Macro U4', front: 'Why Money Demand (MD) Shifts', back: 'MD shifts right when Price Level rises, Real GDP rises (more transactions), or technology makes cash/checking more needed. Nominal interest rate changes cause a MOVEMENT along MD.', formula: 'MD shifts: PL, Real GDP, Payment Tech' },
  { id: 'fc-mac-34', course: 'macro', unit: 'Macro U4', front: 'Reserve Market: Discount Rate Ceiling & IOR Floor', back: 'In the Reserve Market, the Discount Rate caps the policy rate (upper flat section of DR) and Interest on Reserves (IOR) sets the floor (lower flat section of DR in ample reserves).', formula: 'Floor = IOR · Ceiling = Discount Rate' },
  { id: 'fc-mac-35', course: 'macro', unit: 'Macro U4', front: 'Limited Reserves Central Bank Tools', back: 'Expansionary: Buy bonds (OMO), lower discount rate, lower reserve requirement. Contractionary: Sell bonds, raise discount rate, raise reserve requirement.', formula: 'Buy = Big (MS↑) · Sell = Small (MS↓)' },
  { id: 'fc-mac-36', course: 'macro', unit: 'Macro U4', front: 'Shifters of Supply & Demand for Loanable Funds', back: 'SLF shifts with private saving, capital inflows/outflows, and government budget surpluses/deficits. DLF shifts with business investment expectations, investment tax credits, and gov borrowing.', formula: 'Y-axis = Real Interest Rate (r)' },
  { id: 'fc-mac-37', course: 'macro', unit: 'Macro U4', front: 'Bank Balance Sheet (T-Account) Accounting Identity', back: 'Assets (Required Reserves + Excess Reserves + Loans + Bonds) MUST always equal Liabilities (Demand Deposits + Borrowings) + Owner’s Equity.', formula: 'Assets = Liabilities + Equity' },
  { id: 'fc-mac-38', course: 'macro', unit: 'Macro U5', front: 'Long-Run Phillips Curve (LRPC)', back: 'Vertical at the Natural Rate of Unemployment (NRU), showing NO long-run trade-off between inflation and unemployment. Shifts left if NRU falls (better job matching/education).', formula: 'LRPC = Vertical at NRU' },
  { id: 'fc-mac-39', course: 'macro', unit: 'Macro U5', front: 'Phillips Curve Self-Correction from Inflationary Gap', back: 'If u < NRU (high inflation), expected inflation rises → SRAS shifts left AND SRPC shifts RIGHT/UP until u returns to NRU at a permanently higher inflation rate.', formula: 'Expected π↑ → SRPC shifts UP/RIGHT' },
  { id: 'fc-mac-40', course: 'macro', unit: 'Macro U5', front: 'Budget Deficit vs. National Debt', back: 'Budget deficit is a FLOW: annual shortfall when G > Tax Revenue in one fiscal year. National debt is a STOCK: cumulative total of all past deficits minus surpluses.', formula: 'Annual Deficit = G − T (when G > T)' },
  { id: 'fc-mac-41', course: 'macro', unit: 'Macro U5', front: 'Monetary Neutrality in the Long Run', back: 'Changes in the money supply affect ONLY nominal variables (price level, nominal wages, nominal GDP) in the long run—they do NOT change real GDP (Yf) or NRU.', formula: 'LR: %ΔM → %ΔP (Real Y unchanged)' },
  { id: 'fc-mac-42', course: 'macro', unit: 'Macro U5', front: 'Coordinating Fiscal & Monetary Policy', back: 'If expansionary fiscal policy causes crowding out (r↑), the central bank can accommodate with expansionary monetary policy (i↓) to keep interest rates low—at the risk of higher inflation.', formula: 'Fiscal G↑ + Monetary MS↑ → Strong AD↑, PL↑↑' },
  { id: 'fc-mac-43', course: 'macro', unit: 'Macro U5', front: 'Aggregate Production Function & Diminishing Returns to Capital', back: 'Plots Real GDP per worker (Y/L) against Physical Capital per worker (K/L). Curve rises at a decreasing rate (diminishing returns to K/L). Technology/Human Capital shifts the whole curve UP.', formula: 'Movement along: Δ(K/L) · Upward shift: ΔTech or ΔH/L' },
  { id: 'fc-mac-44', course: 'macro', unit: 'Macro U5', front: 'Supply-Side Fiscal Policies', back: 'Policies that incentivize work, saving, and investment (lower marginal tax rates, R&D credits, infrastructure, education) shift BOTH AD and SRAS/LRAS rightward, boosting growth without high inflation.', formula: 'LRAS→ raises Yf and lowers long-run PL' },
  { id: 'fc-mac-45', course: 'macro', unit: 'Macro U6', front: 'Current Account (CA) Components', back: 'Records: (1) Net exports of goods & services (trade balance), (2) Net investment income (dividends/interest), and (3) Net unilateral transfers (remittances, foreign aid).', formula: 'CA = Xn + Net Income + Net Transfers' },
  { id: 'fc-mac-46', course: 'macro', unit: 'Macro U6', front: 'Capital & Financial Account (CFA) Components', back: 'Records cross-border purchases of financial & real assets: foreign direct investment (factories), stocks, bonds, and real estate. Inflow = credit (+); outflow = debit (−).', formula: 'Capital Inflow → CFA Surplus (+)' },
  { id: 'fc-mac-47', course: 'macro', unit: 'Macro U6', front: 'Four Major Shifters of Foreign Exchange (TIPSY)', back: 'Tastes for foreign goods, Income (higher domestic income → more imports → supply of home currency rises → depreciates), Price levels (inflation → depreciates), Speculation, Yields (real interest rates ↑ → appreciates).', formula: 'If USD appreciates vs EUR, EUR depreciates vs USD' },
  { id: 'fc-mac-48', course: 'macro', unit: 'Macro U6', front: 'How Exchange Rate Appreciation Affects AD–AS', back: 'Currency appreciation makes domestic exports more expensive for foreigners (X↓) and imports cheaper for locals (M↑) → Net Exports (Xn) fall → AD shifts LEFT.', formula: 'Appreciation → Xn↓ → AD←' },
  { id: 'fc-mac-49', course: 'macro', unit: 'Macro U6', front: 'Fiscal Policy Crowding Out in an Open Economy', back: 'Expansionary fiscal policy → r↑ → foreign capital inflows↑ → currency APPRECIATES → Net Exports (Xn) fall—partially offsetting the expansionary shift in AD (net export effect).', formula: 'G↑ → r↑ → Capital Inflow → Currency↑ → Xn↓' },
  { id: 'fc-mac-50', course: 'macro', unit: 'Macro U6', front: 'Monetary Policy in an Open Economy', back: 'Expansionary monetary policy → i↓ / r↓ → financial capital outflows → currency DEPRECIATES → Net Exports (Xn) RISE—reinforcing the rightward shift in AD!', formula: 'MS↑ → r↓ → Capital Outflow → Currency↓ → Xn↑ → AD→' }
];
