# AP Econ Studio — AP Microeconomics & AP Macroeconomics Simulator

Interactive, classroom-ready economics graphing simulator and teaching whiteboard aligned to the **College Board AP Microeconomics & AP Macroeconomics Course and Exam Descriptions (Effective Fall 2026)**.

Built with zero-dependency static HTML, CSS, and ES Modules for instant, reliable deployment on **GitHub + Render**.

## Features

- **Organized by Course → Unit → Topic**: Complete Fall 2026 CED navigation across all 6 units of AP Microeconomics and all 6 units of AP Macroeconomics, with instant search/filter and AP exam weightings.
- **26+ Interactive Models & Graphs**:
  - **AP Microeconomics**: PPC (Concave/Linear/Convex), Utility (TU & MU), Supply & Demand (Shifts, Elasticity, CS/PS, Price Ceilings/Floors, Per-Unit Taxes & Subsidies, Tax Incidence, DWL), International Trade & Tariffs, Production Function (TP/MP/AP), Short-Run Per-Unit & Total Costs, Long-Run Costs (LRATC & MES), Side-by-Side Perfect Competition (with Long-Run Adjustment), Monopoly & Perfect Price Discrimination, Natural Monopoly & Regulation, Monopolistic Competition (Excess Capacity), Interactive 2×2 Game Theory Matrix (live Dominant Strategy & Nash Equilibrium solver), Side-by-Side Competitive Factor Markets, Monopsony, All 4 Externalities + Pigouvian Policies, and Lorenz Curve.
  - **AP Macroeconomics**: Circular Flow Model (CFM) with Leakages/Injections & GDP Calculator, Business Cycle, AD–AS Model (with Fiscal Multipliers & Long-Run Self-Adjustment), Bank Balance Sheet (T-Account) & Money Multiplier, Money Market, Reserve Market (Ample vs. Limited Reserves with Discount Rate & IOR), Loanable Funds & Crowding Out, Phillips Curve (SRPC/LRPC), Aggregate Production Function, and Foreign Exchange (Forex) Market.
- **Built-In Teaching Whiteboard**:
  - **Annotate Graph**: Draw directly on top of any live economics graph without losing annotations when switching back to Simulate mode.
  - **Standalone Whiteboard**: Blank, Grid, Dot Grid, 1st-Quadrant Econ Axes, or Side-by-Side Market/Firm Axes templates.
  - Tools: Freehand Pen, Highlighter, Straight Line, Shift Arrow, Rectangle, Ellipse, Text Tool, Eraser, Color Palette, Stroke Width, Undo/Redo, and **Composite PNG Export** (graph + annotations).
- **Classroom Ready**: Custom Label Editor (rename titles, axes, and curves for FRQs), Classroom Presentation Mode, and Light/Dark Mode.

## Local Preview

Because ES Modules require an HTTP server (rather than opening `file://` directly), run:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## Deploy to Render via GitHub

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: AP Econ Studio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Deploy on Render**:
   - **Option A (Blueprint — Recommended)**: In the [Render Dashboard](https://dashboard.render.com/), click **New + → Blueprint**, connect your GitHub repository, and Render will automatically detect `render.yaml` and publish the Static Site with zero build step.
   - **Option B (Manual Static Site)**: Click **New + → Static Site**, select your GitHub repo, leave **Build Command** blank, set **Publish Directory** to `.`, and click **Create Static Site**.
