import { CURRICULUM } from './curriculum.js';
import { MICRO_SIMS } from './simulators/microSims.js';
import { MACRO_SIMS } from './simulators/macroSims.js';
import { WhiteboardEngine } from './whiteboard.js';
import { escapeHtml, setAxisScaleOverrides, setAxisPanHandler, resetLastPanelsMeta, getLastPanelsMeta } from './graphEngine.js';
import {
  initAuth,
  onAuthChange,
  getAuthState,
  signIn,
  signUp,
  signOut,
  sendPasswordReset,
  updatePassword,
  markProfileOnboardingDone,
  listSavedGraphs,
  saveGraph,
  deleteSavedGraph
} from './auth.js';

const ALL_SIMS = { ...MICRO_SIMS, ...MACRO_SIMS };

const state = {
  courseId: 'micro',
  unitId: 'micro-u2',
  topicCode: '2.6',
  simId: 'supply_demand',
  simState: {},
  customLabels: {},
  axisScale: {},
  activeScalePanel: 0,
  compareMode: false,
  activePane: 'A', // 'A' | 'B'
  paneB: null,
  mode: 'sim', // 'sim' | 'annotate' | 'whiteboard'
  searchQuery: ''
};

let focusedPanelsMeta = [];

// DOM References
const elTree = document.getElementById('curriculum-tree');
const elSearch = document.getElementById('topic-search');
const elSimContainer = document.getElementById('sim-container');
const elMetricsBar = document.getElementById('metrics-bar');
const elPresetSelect = document.getElementById('preset-select');
const elControls = document.getElementById('sim-controls');
const elAxisScaleAccordion = document.getElementById('axis-scale-accordion');
const elAxisScaleControls = document.getElementById('axis-scale-controls');
const elNotes = document.getElementById('topic-notes');
const elCrumbCourse = document.getElementById('crumb-course');
const elCrumbUnit = document.getElementById('crumb-unit');
const elCrumbTopic = document.getElementById('crumb-topic');
const elSidebar = document.getElementById('sidebar');
const elControlsPanel = document.getElementById('controls-panel');
const elWbToolbar = document.getElementById('wb-toolbar');
const elWbBgGroup = document.getElementById('wb-bg-group');
const elModeAnnotate = document.getElementById('mode-annotate');
const elLabelModal = document.getElementById('label-modal');
const elLabelFields = document.getElementById('label-editor-fields');
const btnCompareMode = document.getElementById('btn-compare-mode');
const btnMenuCompare = document.getElementById('btn-menu-compare');
const btnStageDownloadPng = document.getElementById('btn-stage-download-png');

const whiteboard = new WhiteboardEngine(
  document.getElementById('whiteboard-canvas'),
  document.getElementById('wb-text-input')
);

function getPane(paneKey) {
  return paneKey === 'B' ? state.paneB : state;
}

function getFocusedPane() {
  return (state.compareMode && state.activePane === 'B' && state.paneB) ? state.paneB : state;
}

function getTopicForPane(pane) {
  const course = CURRICULUM[pane.courseId] || CURRICULUM.micro;
  for (const u of course.units) {
    for (const t of u.topics) {
      if (t.code === pane.topicCode) return { course, unit: u, topic: t };
    }
  }
  const u0 = course.units[0];
  return { course, unit: u0, topic: u0.topics[0] };
}

function getActiveTopic() {
  return getTopicForPane(getFocusedPane());
}

const COMPARE_PAIRINGS = {
  adas: 'phillips_curve',
  phillips_curve: 'adas',
  supply_demand: 'perfect_comp',
  perfect_comp: 'monopoly',
  monopoly: 'perfect_comp',
  natural_monopoly: 'monopoly',
  monop_comp: 'perfect_comp',
  money_market: 'loanable_funds',
  loanable_funds: 'money_market',
  reserve_market: 'adas',
  forex: 'loanable_funds',
  externalities: 'supply_demand',
  factor_market: 'monopsony',
  monopsony: 'factor_market',
  sr_costs: 'lr_costs',
  lr_costs: 'sr_costs',
  t_account: 'money_market'
};

function createPaneStateForSim(simId) {
  const entry = MODEL_DIRECTORY.find((m) => m.simId === simId) || MODEL_DIRECTORY[0];
  const sim = ALL_SIMS[entry.simId];
  const pane = {
    courseId: entry.courseId,
    unitId: entry.unitId,
    topicCode: entry.topicCode,
    simId: sim.id,
    simState: {},
    customLabels: { ...sim.defaultLabels },
    axisScale: {},
    activeScalePanel: 0
  };
  const { topic } = getTopicForPane(pane);
  pane.simState = { ...sim.defaultState, ...(topic.preset || {}) };
  return pane;
}

function syncCompareButtons() {
  if (btnCompareMode) {
    btnCompareMode.classList.toggle('active', state.compareMode);
    btnCompareMode.setAttribute('aria-pressed', String(state.compareMode));
  }
  if (btnMenuCompare) {
    const span = btnMenuCompare.querySelector('span');
    if (span) span.textContent = state.compareMode ? 'Exit Side-by-Side' : 'Side-by-Side Compare';
  }
}

function loadModelIntoPane(paneKey, simId) {
  const next = createPaneStateForSim(simId);
  if (paneKey === 'B') {
    state.paneB = next;
  } else {
    Object.assign(state, next);
    history.replaceState(null, '', `#model/${state.simId}`);
  }
  const activeKey = state.compareMode ? state.activePane : 'A';
  if (paneKey === activeKey) {
    updateSimBreadcrumb();
    renderSidebar();
    renderControlsPanel();
  }
  renderActiveSim();
}

function setActivePane(paneKey) {
  if (!state.compareMode || (paneKey !== 'A' && paneKey !== 'B')) return;
  if (state.activePane === paneKey) return;
  state.activePane = paneKey;
  updateSimBreadcrumb();
  renderSidebar();
  renderControlsPanel();
  renderActiveSim();
}

function toggleCompareMode(forceState) {
  ensureSimInitialized();
  if (!elHomeView.classList.contains('hidden')) {
    showWorkspace();
  }
  if (state.mode === 'whiteboard') {
    setWorkspaceMode('sim');
  }
  const next = typeof forceState === 'boolean' ? forceState : !state.compareMode;
  state.compareMode = next;
  if (next) {
    if (!state.paneB) {
      const pairedSimId = COMPARE_PAIRINGS[state.simId] || (MACRO_SIMS[state.simId] ? 'supply_demand' : 'adas');
      state.paneB = createPaneStateForSim(pairedSimId);
    }
  } else {
    state.activePane = 'A';
  }
  syncCompareButtons();
  updateSimBreadcrumb();
  renderSidebar();
  renderControlsPanel();
  renderActiveSim();
  checkInteractiveTourProgress();
}

const SIM_ALIASES = {
  ppc: 'production possibilities curve frontier opportunity cost comparative advantage',
  utility: 'total marginal utility tu mu consumer choice',
  supply_demand: 'supply demand equilibrium surplus shortage elasticity price ceiling floor excise tax subsidy dwl deadweight loss',
  intl_trade: 'international trade tariff world price imports exports domestic market',
  production_fn: 'production function tp mp ap diminishing marginal returns labor',
  sr_costs: 'short run costs mc atc avc afc tc tvc tfc fixed variable',
  lr_costs: 'long run costs lratc economies diseconomies of scale mes minimum efficient scale',
  perfect_comp: 'perfect competition side by side market firm shutdown long run entry exit',
  monopoly: 'monopoly single price discrimination mr mc dwl',
  natural_monopoly: 'natural monopoly regulation fair return socially optimal lump sum subsidy',
  monop_comp: 'monopolistic competition excess capacity tangent atc differentiated',
  game_theory: 'oligopoly game theory payoff matrix nash equilibrium dominant strategy prisoners dilemma cartel',
  factor_market: 'factor labor market side by side mrp mfc wage least cost',
  monopsony: 'monopsony labor market mfc minimum wage',
  externalities: 'externality externalities negative positive production consumption pigouvian tax subsidy msb msc mpb mpc dwl',
  lorenz: 'lorenz curve gini coefficient income inequality',
  circular_flow: 'cfm circular flow model gdp households firms leakages injections product factor market',
  business_cycle: 'business cycle peak trough recession expansion potential real gdp unemployment inflation',
  adas: 'ad as aggregate demand supply sras lras stagflation recessionary inflationary gap fiscal policy multiplier mpc',
  t_account: 't account balance sheet bank fractional reserve money multiplier required excess reserves open market',
  money_market: 'money market ms md nominal interest rate bond prices',
  reserve_market: 'reserve market ample limited reserves policy rate ior interest on reserves discount rate monetary policy',
  loanable_funds: 'loanable funds market real interest rate crowding out deficit savings',
  phillips_curve: 'phillips curve srpc lrpc nru natural rate unemployment inflation',
  agg_prod_fn: 'aggregate production function economic growth capital technology labor productivity',
  forex: 'forex foreign exchange market currency appreciation depreciation exchange rate net exports capital flows bop'
};

const GLOBAL_SEARCH_INDEX = [];
for (const course of Object.values(CURRICULUM)) {
  for (const unit of course.units) {
    for (const topic of unit.topics) {
      const sim = ALL_SIMS[topic.sim];
      const simTitle = sim?.defaultLabels?.title || sim?.defaultLabels?.titleMarket || topic.title;
      const haystack = [
        course.name, unit.number, unit.title, topic.code, topic.title,
        topic.sim, simTitle, SIM_ALIASES[topic.sim] || ''
      ].join(' ').toLowerCase();
      GLOBAL_SEARCH_INDEX.push({
        courseId: course.id,
        courseName: course.name,
        unitId: unit.id,
        unitLabel: `${unit.number}: ${unit.title}`,
        topicCode: topic.code,
        topicTitle: topic.title,
        simId: topic.sim,
        simTitle,
        haystack
      });
    }
  }
}

function searchAllModels(rawQuery) {
  const tokens = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return GLOBAL_SEARCH_INDEX;
  return GLOBAL_SEARCH_INDEX.filter((item) => tokens.every((tk) => item.haystack.includes(tk)));
}

/* ================================================================
 * CURRICULUM SIDEBAR TREE (CROSS-COURSE WHEN SEARCHING)
 * ================================================================ */
function renderSidebar() {
  const q = state.searchQuery.trim();
  const pane = getFocusedPane();
  elTree.innerHTML = '';

  document.querySelectorAll('.course-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.course === pane.courseId);
  });

  if (q) {
    const matches = searchAllModels(q);
    if (!matches.length) {
      elTree.innerHTML = '<div class="cmd-empty">No matching models or topics found.</div>';
      return;
    }
    matches.forEach((m) => {
      const btn = document.createElement('button');
      const isActive = m.courseId === pane.courseId && m.topicCode === pane.topicCode;
      btn.className = `topic-item ${m.courseId === 'macro' ? 'macro' : ''} ${isActive ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="topic-code">${m.courseId === 'macro' ? 'MAC' : 'MIC'} ${escapeHtml(m.topicCode)}</span>
        <span><strong>${escapeHtml(m.topicTitle)}</strong><br/><small style="opacity:0.75">${escapeHtml(m.simTitle)}</small></span>
      `;
      btn.addEventListener('click', () => {
        selectTopic(m.courseId, m.unitId, m.topicCode);
      });
      elTree.appendChild(btn);
    });
    return;
  }

  const course = CURRICULUM[pane.courseId];
  course.units.forEach((unit) => {
    const group = document.createElement('div');
    group.className = 'unit-group';
    if (unit.id !== pane.unitId) {
      group.classList.add('collapsed');
    }

    const header = document.createElement('button');
    header.className = 'unit-header';
    header.innerHTML = `
      <span>${escapeHtml(unit.number)}: ${escapeHtml(unit.title)}</span>
      <span class="unit-weight">${escapeHtml(unit.weight)}</span>
    `;
    header.addEventListener('click', () => group.classList.toggle('collapsed'));

    const list = document.createElement('div');
    list.className = 'unit-topics';

    unit.topics.forEach((topic) => {
      const btn = document.createElement('button');
      const isActive = topic.code === pane.topicCode && unit.id === pane.unitId;
      btn.className = `topic-item ${pane.courseId === 'macro' ? 'macro' : ''} ${isActive ? 'active' : ''}`;
      btn.innerHTML = `<span class="topic-code">${escapeHtml(topic.code)}</span><span>${escapeHtml(topic.title)}</span>`;
      btn.addEventListener('click', () => selectTopic(pane.courseId, unit.id, topic.code));
      list.appendChild(btn);
    });

    group.appendChild(header);
    group.appendChild(list);
    elTree.appendChild(group);
  });
}

function updateDocumentTitle() {
  if (elHomeView && !elHomeView.classList.contains('hidden')) {
    document.title = 'Econify — Interactive AP Micro & Macro Simulator';
    return;
  }
  if (state.mode === 'whiteboard') {
    document.title = 'Whiteboard — Econify';
    return;
  }
  const titleFor = (p) => p.customLabels?.title || p.customLabels?.titleMarket || MODEL_DIRECTORY.find((m) => m.simId === p.simId)?.title || p.simId;
  if (state.compareMode && state.paneB) {
    document.title = `${titleFor(state)} vs ${titleFor(state.paneB)} — Econify`;
    return;
  }
  document.title = `${titleFor(state)} — Econify`;
}

function updateSimBreadcrumb() {
  const pane = getFocusedPane();
  const { course, unit, topic } = getTopicForPane(pane);
  const panePrefix = state.compareMode ? `Graph ${state.activePane} · ` : '';
  elCrumbCourse.textContent = `${panePrefix}${course.name}`;
  elCrumbCourse.className = `badge badge-course ${pane.courseId === 'macro' ? 'macro' : ''}`;
  elCrumbUnit.textContent = `${unit.number}: ${unit.title}`;
  elCrumbTopic.textContent = `${topic.code} ${topic.title}`;
  updateDocumentTitle();
}

function selectTopic(courseId, unitId, topicCode, updateHash = true) {
  const pane = getFocusedPane();
  pane.courseId = courseId;
  pane.unitId = unitId;
  pane.topicCode = topicCode;

  const { topic } = getTopicForPane(pane);
  const sim = ALL_SIMS[topic.sim];
  pane.simId = sim.id;
  pane.simState = { ...sim.defaultState, ...(topic.preset || {}) };
  pane.customLabels = { ...sim.defaultLabels };
  pane.axisScale = {};
  pane.activeScalePanel = 0;

  if (updateHash && pane === state) {
    history.replaceState(null, '', `#model/${sim.id}`);
  }

  updateSimBreadcrumb();

  // Ensure simulation mode & Annotate button are active when entering a topic
  const simActive = document.getElementById('mode-sim').classList.contains('active');
  const annActive = elModeAnnotate.classList.contains('active');
  if (state.mode === 'whiteboard' || (!simActive && !annActive)) {
    setWorkspaceMode('sim');
  } else {
    elModeAnnotate.classList.remove('hidden');
  }

  renderSidebar();
  renderControlsPanel();
  renderActiveSim();
}

/* ================================================================
 * SIMULATOR RENDERING, SMOOTH TWEENING & CONTROLS
 * ================================================================ */
let activeTweenId = null;

function cancelSimTween() {
  if (activeTweenId !== null) {
    cancelAnimationFrame(activeTweenId);
    activeTweenId = null;
  }
}

function setSimStateForPane(paneKey, patch) {
  cancelSimTween();
  const pane = getPane(paneKey);
  if (!pane) return;
  pane.simState = { ...pane.simState, ...patch };
  const focusedKey = state.compareMode ? state.activePane : 'A';
  if (paneKey === focusedKey) {
    renderControlsPanel();
  }
  renderActiveSim();
}

function setSimState(patch) {
  setSimStateForPane(state.compareMode ? state.activePane : 'A', patch);
}

function animateSimState(patch, duration = 280) {
  cancelSimTween();
  const pane = getFocusedPane();
  const startState = { ...pane.simState };
  const targetState = { ...pane.simState, ...patch };
  const numericKeys = Object.keys(patch).filter(
    (k) => typeof startState[k] === 'number' && typeof patch[k] === 'number' && startState[k] !== patch[k]
  );
  const immediate = { ...pane.simState };
  for (const [k, v] of Object.entries(patch)) {
    if (!numericKeys.includes(k)) immediate[k] = v;
  }
  pane.simState = immediate;
  if (!numericKeys.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    pane.simState = targetState;
    renderControlsPanel();
    renderActiveSim();
    return;
  }
  const t0 = performance.now();
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const step = (now) => {
    const raw = Math.min(1, (now - t0) / duration);
    const e = easeOutCubic(raw);
    const frameState = { ...pane.simState };
    for (const k of numericKeys) {
      frameState[k] = startState[k] + (targetState[k] - startState[k]) * e;
    }
    pane.simState = frameState;
    renderActiveSim();
    if (raw < 1) {
      activeTweenId = requestAnimationFrame(step);
    } else {
      activeTweenId = null;
      pane.simState = targetState;
      renderControlsPanel();
      renderActiveSim();
    }
  };
  activeTweenId = requestAnimationFrame(step);
}

function buildCompareModelOptionsHtml(selectedSimId) {
  const micro = MODEL_DIRECTORY.filter((m) => m.courseId === 'micro');
  const macro = MODEL_DIRECTORY.filter((m) => m.courseId === 'macro');
  const renderOpts = (arr) => arr.map((m) => `<option value="${escapeHtml(m.simId)}" ${m.simId === selectedSimId ? 'selected' : ''}>${escapeHtml(m.title)}</option>`).join('');
  return `<optgroup label="AP Microeconomics">${renderOpts(micro)}</optgroup><optgroup label="AP Macroeconomics">${renderOpts(macro)}</optgroup>`;
}

function ensureComparePaneShell() {
  const existingA = elSimContainer.querySelector('.compare-pane[data-pane="A"]');
  const existingB = elSimContainer.querySelector('.compare-pane[data-pane="B"]');
  if (existingA && existingB) return { paneAEl: existingA, paneBEl: existingB };

  elSimContainer.innerHTML = '';
  const makePane = (key) => {
    const paneEl = document.createElement('div');
    paneEl.className = 'compare-pane';
    paneEl.dataset.pane = key;

    const bar = document.createElement('div');
    bar.className = 'compare-pane-bar';

    const tag = document.createElement('span');
    tag.className = 'compare-pane-tag';
    tag.textContent = `Graph ${key}`;

    const sel = document.createElement('select');
    sel.className = 'compare-model-select';
    sel.setAttribute('aria-label', `Select model for Graph ${key}`);
    sel.innerHTML = buildCompareModelOptionsHtml(getPane(key).simId);
    sel.addEventListener('change', (e) => {
      setActivePane(key);
      loadModelIntoPane(key, e.target.value);
    });

    const pngBtn = document.createElement('button');
    pngBtn.type = 'button';
    pngBtn.className = 'compare-pane-btn';
    pngBtn.dataset.panePng = key;
    pngBtn.title = `Download Graph ${key} as PNG`;
    pngBtn.textContent = 'PNG';
    pngBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const bodyEl = paneEl.querySelector('.compare-pane-body');
      const p = getPane(key);
      whiteboard.exportSinglePanePNG(bodyEl, `econify-${p.simId}.png`);
    });

    bar.appendChild(tag);
    bar.appendChild(sel);
    bar.appendChild(pngBtn);

    if (key === 'B') {
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'compare-pane-btn';
      closeBtn.dataset.paneClose = 'true';
      closeBtn.title = 'Close Side-by-Side View';
      closeBtn.textContent = '✕';
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleCompareMode(false);
      });
      bar.appendChild(closeBtn);
    }

    const body = document.createElement('div');
    body.className = 'compare-pane-body';

    paneEl.appendChild(bar);
    paneEl.appendChild(body);

    paneEl.addEventListener('pointerdown', () => {
      if (state.activePane !== key) setActivePane(key);
    });

    return paneEl;
  };

  const paneAEl = makePane('A');
  const paneBEl = makePane('B');
  elSimContainer.appendChild(paneAEl);
  elSimContainer.appendChild(paneBEl);
  return { paneAEl, paneBEl };
}

function makeAxisPanHandler(paneKey) {
  return (panelIdx, nextBounds, isFinal) => {
    const p = getPane(paneKey);
    if (!p) return;
    if (nextBounds) {
      if (!p.axisScale[panelIdx]) p.axisScale[panelIdx] = {};
      Object.assign(p.axisScale[panelIdx], nextBounds);
      delete p.axisScale[panelIdx].tickStepX;
      delete p.axisScale[panelIdx].tickStepY;
      renderActiveSim(true);
    } else if (isFinal) {
      renderAxisScalePanel();
    }
  };
}

let prevMetricValues = new Map();
let prevMetricContext = '';

function renderActiveSim(skipScalePanelRebuild = false) {
  let metrics = [];

  if (!state.compareMode) {
    elSimContainer.classList.remove('compare-active');
    const sim = ALL_SIMS[state.simId];
    if (!sim) return;
    resetLastPanelsMeta();
    setAxisScaleOverrides(state.axisScale);
    setAxisPanHandler(makeAxisPanHandler('A'));
    metrics = sim.render(elSimContainer, state.simState, state.customLabels, setSimState) || [];
    focusedPanelsMeta = [...getLastPanelsMeta()];
  } else {
    if (!state.paneB) {
      const pairedSimId = COMPARE_PAIRINGS[state.simId] || (MACRO_SIMS[state.simId] ? 'supply_demand' : 'adas');
      state.paneB = createPaneStateForSim(pairedSimId);
    }
    elSimContainer.classList.add('compare-active');
    const { paneAEl, paneBEl } = ensureComparePaneShell();

    const renderPane = (key, paneEl) => {
      const pane = getPane(key);
      const sim = ALL_SIMS[pane.simId];
      if (!sim) return;
      paneEl.classList.toggle('focused', state.activePane === key);
      const sel = paneEl.querySelector('.compare-model-select');
      if (sel && sel.value !== pane.simId) sel.value = pane.simId;
      const bodyEl = paneEl.querySelector('.compare-pane-body');
      resetLastPanelsMeta();
      setAxisScaleOverrides(pane.axisScale);
      setAxisPanHandler(makeAxisPanHandler(key));
      const paneMetrics = sim.render(bodyEl, pane.simState, pane.customLabels, (patch) => setSimStateForPane(key, patch)) || [];
      if (state.activePane === key) {
        focusedPanelsMeta = [...getLastPanelsMeta()];
        metrics = paneMetrics;
      }
    };

    renderPane('A', paneAEl);
    renderPane('B', paneBEl);
  }

  const ctxKey = `${state.compareMode ? state.activePane : 'A'}:${getFocusedPane().simId}`;
  const sameCtx = ctxKey === prevMetricContext;
  const nextMetricValues = new Map();

  elMetricsBar.innerHTML = metrics.map((m) => {
    const tone = ['pos', 'neg', 'warn'].includes(m.tone) ? m.tone : '';
    const valStr = String(m.value);
    const changed = sameCtx && prevMetricValues.has(m.label) && prevMetricValues.get(m.label) !== valStr;
    nextMetricValues.set(m.label, valStr);
    return `
    <div class="metric-chip${changed ? ' just-updated' : ''}">
      <span class="metric-label">${escapeHtml(m.label)}</span>
      <span class="metric-value ${tone}">${escapeHtml(m.value)}</span>
    </div>
  `;
  }).join('');

  prevMetricContext = ctxKey;
  prevMetricValues = nextMetricValues;

  if (!skipScalePanelRebuild) {
    renderAxisScalePanel();
  }
  whiteboard.resize();
  checkInteractiveTourProgress();
}

function renderAxisScalePanel() {
  if (!elAxisScaleAccordion || !elAxisScaleControls) return;
  const pane = getFocusedPane();
  const panels = focusedPanelsMeta;
  if (!panels.length) {
    elAxisScaleAccordion.classList.add('hidden');
    return;
  }
  elAxisScaleAccordion.classList.remove('hidden');
  if (pane.activeScalePanel >= panels.length) pane.activeScalePanel = 0;
  const p = panels[pane.activeScalePanel];
  const round2 = (v) => Math.round(v * 100) / 100;

  const panelTabsHtml = panels.length > 1
    ? `<div class="scale-panel-tabs">${panels.map((pm, idx) => `<button type="button" class="scale-panel-btn ${idx === pane.activeScalePanel ? 'active' : ''}" data-panel-idx="${idx}">${escapeHtml(pm.title || `Panel ${idx + 1}`)}</button>`).join('')}</div>`
    : '';

  elAxisScaleControls.innerHTML = `
    ${panelTabsHtml}
    <div class="scale-zoom-row">
      <button type="button" class="scale-zoom-btn" data-zoom="out" title="Expand axis range (zoom out)">− Zoom Out</button>
      <button type="button" class="scale-zoom-btn" data-zoom="reset" title="Reset axis scaling to model defaults">1× Reset</button>
      <button type="button" class="scale-zoom-btn" data-zoom="in" title="Narrow axis range (zoom in)">+ Zoom In</button>
    </div>
    <div class="scale-axis-group">
      <div class="scale-axis-title is-x">X-Axis · ${escapeHtml(p.xLabel)}</div>
      <div class="scale-grid">
        <label class="scale-field">Min<input type="number" step="any" data-scale-key="xMin" value="${round2(p.xMin)}" /></label>
        <label class="scale-field">Max<input type="number" step="any" data-scale-key="xMax" value="${round2(p.xMax)}" /></label>
        <label class="scale-field">Step<input type="number" step="any" min="0.01" data-scale-key="tickStepX" value="${round2(p.tickStepX)}" /></label>
      </div>
    </div>
    <div class="scale-axis-group">
      <div class="scale-axis-title is-y">Y-Axis · ${escapeHtml(p.yLabel)}</div>
      <div class="scale-grid">
        <label class="scale-field">Min<input type="number" step="any" data-scale-key="yMin" value="${round2(p.yMin)}" /></label>
        <label class="scale-field">Max<input type="number" step="any" data-scale-key="yMax" value="${round2(p.yMax)}" /></label>
        <label class="scale-field">Step<input type="number" step="any" min="0.01" data-scale-key="tickStepY" value="${round2(p.tickStepY)}" /></label>
      </div>
    </div>
    <label class="ctrl-toggle" style="padding: 2px 4px;">
      <span>Show Axis Numbers (Ticks)</span>
      <input type="checkbox" id="scale-show-ticks" ${p.showTicks ? 'checked' : ''} />
    </label>
  `;

  elAxisScaleControls.querySelectorAll('.scale-panel-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      pane.activeScalePanel = Number(btn.dataset.panelIdx);
      renderAxisScalePanel();
    });
  });

  const getOv = (idx) => {
    if (!pane.axisScale[idx]) pane.axisScale[idx] = {};
    return pane.axisScale[idx];
  };

  elAxisScaleControls.querySelectorAll('.scale-zoom-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.zoom;
      const idx = pane.activeScalePanel;
      if (action === 'reset') {
        delete pane.axisScale[idx];
        renderActiveSim();
        return;
      }
      const factor = action === 'out' ? 1.25 : 0.8;
      const xSpan = (p.xMax - p.xMin) * factor;
      const ySpan = (p.yMax - p.yMin) * factor;
      const xMid = (p.xMin + p.xMax) / 2;
      const yMid = (p.yMin + p.yMax) / 2;
      const ov = getOv(idx);
      if (p.defaultXMin === 0 && p.xMin === 0) {
        ov.xMin = 0;
        ov.xMax = round2(Math.max(1, xSpan));
      } else {
        ov.xMin = round2(xMid - xSpan / 2);
        ov.xMax = round2(xMid + xSpan / 2);
      }
      if (p.defaultYMin === 0 && p.yMin === 0) {
        ov.yMin = 0;
        ov.yMax = round2(Math.max(1, ySpan));
      } else {
        ov.yMin = round2(yMid - ySpan / 2);
        ov.yMax = round2(yMid + ySpan / 2);
      }
      delete ov.tickStepX;
      delete ov.tickStepY;
      renderActiveSim();
    });
  });

  const inpXMin = elAxisScaleControls.querySelector('input[data-scale-key="xMin"]');
  const inpXMax = elAxisScaleControls.querySelector('input[data-scale-key="xMax"]');
  const inpYMin = elAxisScaleControls.querySelector('input[data-scale-key="yMin"]');
  const inpYMax = elAxisScaleControls.querySelector('input[data-scale-key="yMax"]');
  const inpStepX = elAxisScaleControls.querySelector('input[data-scale-key="tickStepX"]');
  const inpStepY = elAxisScaleControls.querySelector('input[data-scale-key="tickStepY"]');

  elAxisScaleControls.querySelectorAll('input[data-scale-key]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const key = inp.dataset.scaleKey;
      const num = parseFloat(inp.value);
      if (!Number.isFinite(num)) {
        inp.classList.add('is-invalid');
        return;
      }
      if (key === 'tickStepX' || key === 'tickStepY') {
        const bad = num <= 0;
        inp.classList.toggle('is-invalid', bad);
        if (bad) return;
      } else {
        inp.classList.remove('is-invalid');
      }

      const curXMin = parseFloat(inpXMin.value);
      const curXMax = parseFloat(inpXMax.value);
      const curYMin = parseFloat(inpYMin.value);
      const curYMax = parseFloat(inpYMax.value);
      const badX = !Number.isFinite(curXMin) || !Number.isFinite(curXMax) || curXMax <= curXMin;
      const badY = !Number.isFinite(curYMin) || !Number.isFinite(curYMax) || curYMax <= curYMin;
      inpXMin.classList.toggle('is-invalid', badX);
      inpXMax.classList.toggle('is-invalid', badX);
      inpYMin.classList.toggle('is-invalid', badY);
      inpYMax.classList.toggle('is-invalid', badY);

      const badStepX = !Number.isFinite(parseFloat(inpStepX.value)) || parseFloat(inpStepX.value) <= 0;
      const badStepY = !Number.isFinite(parseFloat(inpStepY.value)) || parseFloat(inpStepY.value) <= 0;
      if (badX || badY || badStepX || badStepY) return;

      const ov = getOv(pane.activeScalePanel);
      ov[key] = num;
      renderActiveSim(true);
    });
  });

  const ticksCb = elAxisScaleControls.querySelector('#scale-show-ticks');
  if (ticksCb) {
    ticksCb.addEventListener('change', (e) => {
      const ov = getOv(pane.activeScalePanel);
      ov.showTicks = e.target.checked;
      renderActiveSim();
    });
  }
}

function renderControlsPanel() {
  const pane = getFocusedPane();
  const sim = ALL_SIMS[pane.simId];
  const { topic } = getTopicForPane(pane);
  if (!sim) return;

  // AP Exam Scenarios Dropdown
  const presets = sim.presets || [];
  elPresetSelect.innerHTML = '<option value="">Choose an AP Exam Scenario...</option>' + presets.map((p, idx) => `<option value="${idx}">${escapeHtml(p.name)}</option>`).join('');
  elPresetSelect.onchange = (e) => {
    const idx = e.target.value;
    if (idx !== '' && presets[Number(idx)]) {
      animateSimState(presets[Number(idx)].patch);
    }
  };

  // Controls
  elControls.innerHTML = '';
  (sim.controls || []).forEach((ctrl) => {
    const row = document.createElement('div');
    row.className = 'ctrl-row';

    if (ctrl.type === 'slider') {
      const val = pane.simState[ctrl.key];
      row.innerHTML = `
        <div class="ctrl-top">
          <span>${escapeHtml(ctrl.label)}</span>
          <input type="number" class="ctrl-val-input" min="${ctrl.min}" max="${ctrl.max}" step="${ctrl.step}" value="${val}" aria-label="${escapeHtml(ctrl.label)}" />
        </div>
        <div class="ctrl-slider-wrap">
          <button class="ctrl-step-btn" data-dir="-1" aria-label="Decrease">−</button>
          <input type="range" min="${ctrl.min}" max="${ctrl.max}" step="${ctrl.step}" value="${val}" />
          <button class="ctrl-step-btn" data-dir="1" aria-label="Increase">+</button>
        </div>
      `;
      const rangeInput = row.querySelector('input[type="range"]');
      const numInput = row.querySelector('.ctrl-val-input');
      const syncSelects = () => {
        elControls.querySelectorAll('select[data-ctrl-key]').forEach((sel) => {
          const k = sel.dataset.ctrlKey;
          if (k in pane.simState && sel.value !== String(pane.simState[k])) {
            sel.value = String(pane.simState[k]);
          }
        });
      };
      const updateVal = (next, syncNumBox = true) => {
        cancelSimTween();
        const clamped = Math.max(ctrl.min, Math.min(ctrl.max, Number(next)));
        const rounded = Math.round(clamped * 1000) / 1000;
        rangeInput.value = rounded;
        if (syncNumBox) numInput.value = rounded;
        pane.simState[ctrl.key] = rounded;
        renderActiveSim();
        syncSelects();
      };
      rangeInput.addEventListener('input', (e) => updateVal(e.target.value, true));
      numInput.addEventListener('input', (e) => {
        const parsed = parseFloat(e.target.value);
        if (!Number.isFinite(parsed)) return;
        if (parsed >= ctrl.min && parsed <= ctrl.max) {
          updateVal(parsed, false);
        }
      });
      const commitNumInput = () => {
        const parsed = parseFloat(numInput.value);
        if (!Number.isFinite(parsed)) {
          numInput.value = pane.simState[ctrl.key];
          return;
        }
        updateVal(parsed, true);
      };
      numInput.addEventListener('change', commitNumInput);
      numInput.addEventListener('blur', commitNumInput);
      row.querySelectorAll('.ctrl-step-btn').forEach((b) => {
        b.addEventListener('click', () => updateVal(Number(pane.simState[ctrl.key]) + Number(b.dataset.dir) * ctrl.step, true));
      });
    } else if (ctrl.type === 'toggle') {
      const checked = Boolean(pane.simState[ctrl.key]);
      row.innerHTML = `
        <label class="ctrl-toggle">
          <span>${escapeHtml(ctrl.label)}</span>
          <input type="checkbox" ${checked ? 'checked' : ''} />
        </label>
      `;
      row.querySelector('input').addEventListener('change', (e) => {
        cancelSimTween();
        pane.simState[ctrl.key] = e.target.checked;
        renderActiveSim();
      });
    } else if (ctrl.type === 'select') {
      const cur = pane.simState[ctrl.key];
      row.innerHTML = `
        <div class="ctrl-top"><span>${escapeHtml(ctrl.label)}</span></div>
        <select class="ctrl-select" data-ctrl-key="${ctrl.key}">
          ${ctrl.options.map((o) => `<option value="${escapeHtml(o.value)}" ${o.value === cur ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
        </select>
      `;
      row.querySelector('select').addEventListener('change', (e) => {
        cancelSimTween();
        if (typeof ctrl.onChange === 'function') {
          ctrl.onChange(e.target.value, pane.simState, animateSimState);
        } else {
          pane.simState[ctrl.key] = e.target.value;
          renderActiveSim();
        }
      });
    } else if (ctrl.type === 'action') {
      row.style.background = 'transparent';
      row.style.border = 'none';
      row.style.padding = '0';
      const btn = document.createElement('button');
      btn.className = 'ctrl-action-btn';
      btn.textContent = ctrl.label;
      btn.addEventListener('click', () => ctrl.onClick(pane.simState, animateSimState));
      row.appendChild(btn);
    }

    elControls.appendChild(row);
  });

  // Topic Notes & Formulas
  elNotes.innerHTML = `
    <div>${escapeHtml(topic.notes || '')}</div>
    ${(topic.formulas || []).map((f) => `<div class="formula-box">${escapeHtml(f)}</div>`).join('')}
  `;
}

/* ================================================================
 * WORKSPACE MODES (SIMULATE / ANNOTATE / WHITEBOARD)
 * ================================================================ */
function ensureSimInitialized() {
  if (!Object.keys(state.simState).length) {
    selectTopic(state.courseId, state.unitId, state.topicCode, false);
  }
}

function setWorkspaceMode(mode) {
  const isWhiteboard = mode === 'whiteboard';
  if (!isWhiteboard) {
    ensureSimInitialized();
  }
  if (!elHomeView.classList.contains('hidden')) {
    showWorkspace();
  }
  state.mode = mode;

  // Annotate only appears while inside a simulation (hidden on homepage & standalone whiteboard)
  elModeAnnotate.classList.toggle('hidden', isWhiteboard);
  elWorkspaceView.classList.toggle('whiteboard-mode', isWhiteboard);

  if (isWhiteboard) {
    if (!elTree.children.length) renderSidebar();
    elCrumbCourse.textContent = 'Whiteboard';
    elCrumbCourse.className = 'badge badge-course macro';
    elCrumbUnit.textContent = 'Teaching Canvas';
    elCrumbTopic.textContent = 'Freehand Drawing & Econ Axes';
    updateDocumentTitle();
  } else {
    updateSimBreadcrumb();
  }

  document.querySelectorAll('.seg-btn').forEach((b) => {
    b.classList.remove('active');
    b.setAttribute('aria-selected', 'false');
  });
  const activeBtn = document.getElementById(`mode-${mode}`);
  if (activeBtn) {
    activeBtn.classList.add('active');
    activeBtn.setAttribute('aria-selected', 'true');
  }

  const showWbBar = mode === 'annotate' || isWhiteboard;
  elWbToolbar.classList.toggle('hidden', !showWbBar);
  elWbBgGroup.classList.toggle('hidden', !isWhiteboard);
  elSimContainer.style.visibility = isWhiteboard ? 'hidden' : 'visible';

  whiteboard.setMode(mode);
  whiteboard.resize();
  checkInteractiveTourProgress();
}

/* ================================================================
 * CUSTOM LABEL EDITOR MODAL
 * ================================================================ */
function openLabelModal() {
  ensureSimInitialized();
  if (!elHomeView.classList.contains('hidden')) showWorkspace();
  const pane = getFocusedPane();
  elLabelFields.innerHTML = '';
  for (const [key, val] of Object.entries(pane.customLabels)) {
    const wrap = document.createElement('label');
    wrap.className = 'label-field';
    const span = document.createElement('span');
    span.textContent = key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
    const input = document.createElement('input');
    input.type = 'text';
    input.dataset.lblKey = key;
    input.value = String(val ?? '');
    wrap.appendChild(span);
    wrap.appendChild(input);
    elLabelFields.appendChild(wrap);
  }
  elLabelModal.classList.remove('hidden');
}

function closeLabelModal() {
  elLabelModal.classList.add('hidden');
}

function downloadCurrentPNG() {
  if (!elHomeView.classList.contains('hidden')) {
    ensureSimInitialized();
    showWorkspace();
  }
  const filename = state.mode === 'whiteboard'
    ? 'econify-whiteboard.png'
    : state.compareMode && state.paneB
      ? `econify-${state.simId}-vs-${state.paneB.simId}.png`
      : `ap-${state.courseId}-${state.topicCode}-${state.simId}.png`;
  whiteboard.exportPNG(elSimContainer, filename);
}

/* ================================================================
 * EVENT WIRING
 * ================================================================ */
document.querySelectorAll('.course-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const courseId = tab.dataset.course;
    document.querySelectorAll('.course-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    const firstUnit = CURRICULUM[courseId].units[0];
    selectTopic(courseId, firstUnit.id, firstUnit.topics[0].code);
  });
});

elSearch.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderSidebar();
});

document.getElementById('mode-sim').addEventListener('click', () => {
  ensureSimInitialized();
  if (window.location.hash !== `#model/${state.simId}`) {
    history.pushState(null, '', `#model/${state.simId}`);
  }
  setWorkspaceMode('sim');
});
document.getElementById('mode-annotate').addEventListener('click', () => setWorkspaceMode('annotate'));
document.getElementById('mode-whiteboard').addEventListener('click', () => {
  if (window.location.hash !== '#whiteboard') {
    window.location.hash = '#whiteboard';
  } else {
    setWorkspaceMode('whiteboard');
  }
});

document.getElementById('btn-toggle-sidebar').addEventListener('click', () => {
  if (!elHomeView.classList.contains('hidden')) {
    ensureSimInitialized();
    showWorkspace();
    setWorkspaceMode('sim');
    elSidebar.classList.remove('collapsed');
  } else {
    elSidebar.classList.toggle('collapsed');
  }
  setTimeout(() => whiteboard.resize(), 220);
});

document.getElementById('btn-toggle-controls').addEventListener('click', () => {
  elControlsPanel.classList.toggle('collapsed');
  setTimeout(() => whiteboard.resize(), 220);
});

// Topbar Tools Dropdown Menu
const btnToolsMenu = document.getElementById('btn-tools-menu');
const elToolsMenu = document.getElementById('tools-menu-list');
function closeToolsMenu() {
  elToolsMenu.classList.add('hidden');
  btnToolsMenu.setAttribute('aria-expanded', 'false');
}
btnToolsMenu.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = !elToolsMenu.classList.contains('hidden');
  elToolsMenu.classList.toggle('hidden', isOpen);
  btnToolsMenu.setAttribute('aria-expanded', String(!isOpen));
});
elToolsMenu.addEventListener('click', () => closeToolsMenu());
document.addEventListener('click', (e) => {
  if (!e.target.closest('#tools-dropdown')) closeToolsMenu();
});

document.getElementById('btn-reset-sim').addEventListener('click', () => {
  ensureSimInitialized();
  const pane = getFocusedPane();
  const { topic } = getTopicForPane(pane);
  const sim = ALL_SIMS[pane.simId];
  pane.customLabels = { ...sim.defaultLabels };
  pane.axisScale = {};
  pane.activeScalePanel = 0;
  animateSimState({ ...sim.defaultState, ...(topic.preset || {}) });
});

// Side-by-Side Compare Mode & Stage PNG Download
if (btnCompareMode) btnCompareMode.addEventListener('click', () => toggleCompareMode());
if (btnMenuCompare) btnMenuCompare.addEventListener('click', () => toggleCompareMode());
if (btnStageDownloadPng) btnStageDownloadPng.addEventListener('click', downloadCurrentPNG);

// Edit Labels Modal & Optional Axis Scaling Shortcut
document.getElementById('btn-edit-labels')?.addEventListener('click', openLabelModal);
document.getElementById('btn-edit-scale')?.addEventListener('click', () => {
  ensureSimInitialized();
  if (!elHomeView.classList.contains('hidden')) {
    showWorkspace();
    setWorkspaceMode('sim');
  } else if (state.mode === 'whiteboard') {
    setWorkspaceMode('sim');
  }
  elControlsPanel.classList.remove('collapsed');
  if (elAxisScaleAccordion && !elAxisScaleAccordion.classList.contains('hidden')) {
    elAxisScaleAccordion.open = true;
    elAxisScaleAccordion.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const firstInput = elAxisScaleAccordion.querySelector('input[type="number"]');
    if (firstInput) setTimeout(() => firstInput.focus(), 120);
  }
});
document.getElementById('btn-close-label-modal').addEventListener('click', closeLabelModal);
elLabelModal.addEventListener('click', (e) => {
  if (e.target === elLabelModal) closeLabelModal();
});
elLabelFields.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    document.getElementById('btn-apply-labels').click();
  }
});
document.getElementById('btn-reset-labels').addEventListener('click', () => {
  const pane = getFocusedPane();
  pane.customLabels = { ...ALL_SIMS[pane.simId].defaultLabels };
  openLabelModal();
  renderActiveSim();
});
document.getElementById('btn-apply-labels').addEventListener('click', () => {
  const pane = getFocusedPane();
  elLabelFields.querySelectorAll('input[data-lbl-key]').forEach((inp) => {
    pane.customLabels[inp.dataset.lblKey] = inp.value;
  });
  closeLabelModal();
  updateDocumentTitle();
  renderActiveSim();
});

// Export PNG (Optional Tools dropdown alias)
document.getElementById('btn-export-png')?.addEventListener('click', downloadCurrentPNG);

// Presentation Mode
const btnExitPresent = document.getElementById('btn-exit-present');
document.getElementById('btn-present').addEventListener('click', () => {
  document.body.classList.add('presentation-mode');
  btnExitPresent.classList.remove('hidden');
  setTimeout(() => whiteboard.resize(), 80);
});
btnExitPresent.addEventListener('click', () => {
  document.body.classList.remove('presentation-mode');
  btnExitPresent.classList.add('hidden');
  setTimeout(() => whiteboard.resize(), 80);
});

// Theme Toggle
document.getElementById('btn-theme').addEventListener('click', () => {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  document.getElementById('icon-moon').classList.toggle('hidden', next === 'dark');
  document.getElementById('icon-sun').classList.toggle('hidden', next !== 'dark');
  if (Object.keys(state.simState).length) renderActiveSim();
  whiteboard.render();
});

// Whiteboard Toolbar Wiring
document.querySelectorAll('.wb-tool').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.wb-tool').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    whiteboard.setTool(btn.dataset.tool);
  });
});

document.querySelectorAll('.wb-swatch').forEach((sw) => {
  sw.addEventListener('click', () => {
    document.querySelectorAll('.wb-swatch').forEach((s) => s.classList.remove('active'));
    sw.classList.add('active');
    whiteboard.setColor(sw.dataset.color);
  });
});

document.getElementById('wb-size').addEventListener('input', (e) => whiteboard.setSize(e.target.value));
document.getElementById('wb-bg-select').addEventListener('change', (e) => whiteboard.setTemplate(e.target.value));
document.getElementById('wb-undo').addEventListener('click', () => whiteboard.undo());
document.getElementById('wb-redo').addEventListener('click', () => whiteboard.redo());
document.getElementById('wb-clear').addEventListener('click', () => whiteboard.clear());

// Global Command Palette Search (⌘K / Ctrl+K)
const elCmdModal = document.getElementById('cmd-search-modal');
const elCmdInput = document.getElementById('cmd-search-input');
const elCmdResults = document.getElementById('cmd-search-results');
let cmdMatches = [];
let cmdIndex = 0;

function renderCmdResults(query) {
  cmdMatches = searchAllModels(query).slice(0, 30);
  cmdIndex = 0;
  if (!cmdMatches.length) {
    elCmdResults.innerHTML = '<div class="cmd-empty">No matching models or topics found.</div>';
    return;
  }
  elCmdResults.innerHTML = cmdMatches.map((m, idx) => `
    <button class="cmd-item ${idx === 0 ? 'selected' : ''}" data-cmd-idx="${idx}">
      <div class="cmd-item-main">
        <span class="cmd-item-title">${escapeHtml(m.topicCode)} ${escapeHtml(m.topicTitle)}</span>
        <span class="cmd-item-sub">${escapeHtml(m.simTitle)} · ${escapeHtml(m.unitLabel)}</span>
      </div>
      <span class="badge badge-course ${m.courseId === 'macro' ? 'macro' : ''}">${m.courseId === 'macro' ? 'AP Macro' : 'AP Micro'}</span>
    </button>
  `).join('');

  elCmdResults.querySelectorAll('.cmd-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = cmdMatches[Number(btn.dataset.cmdIdx)];
      if (item) pickCmdItem(item);
    });
  });
}

function pickCmdItem(item) {
  closeCmdModal();
  showWorkspace();
  document.querySelectorAll('.course-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.course === item.courseId);
  });
  selectTopic(item.courseId, item.unitId, item.topicCode, true);
}

function openCmdModal() {
  elCmdModal.classList.remove('hidden');
  elCmdInput.value = '';
  renderCmdResults('');
  setTimeout(() => elCmdInput.focus(), 20);
}

function closeCmdModal() {
  elCmdModal.classList.add('hidden');
}

document.getElementById('btn-cmd-search').addEventListener('click', openCmdModal);
elCmdModal.addEventListener('click', (e) => {
  if (e.target === elCmdModal) closeCmdModal();
});
elCmdInput.addEventListener('input', (e) => renderCmdResults(e.target.value));
elCmdInput.addEventListener('keydown', (e) => {
  if (!cmdMatches.length) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    cmdIndex = (cmdIndex + 1) % cmdMatches.length;
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    cmdIndex = (cmdIndex - 1 + cmdMatches.length) % cmdMatches.length;
  } else if (e.key === 'Enter') {
    e.preventDefault();
    pickCmdItem(cmdMatches[cmdIndex]);
    return;
  } else {
    return;
  }
  elCmdResults.querySelectorAll('.cmd-item').forEach((el, idx) => {
    el.classList.toggle('selected', idx === cmdIndex);
    if (idx === cmdIndex) el.scrollIntoView({ block: 'nearest' });
  });
});

// Keyboard Shortcuts: Cmd/Ctrl+K Search, Undo/Redo, Whiteboard Tools, Escape
const WB_SHORTCUTS = { p: 'pen', h: 'highlighter', l: 'line', a: 'arrow', r: 'rect', o: 'ellipse', t: 'text', e: 'eraser' };
window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (elCmdModal.classList.contains('hidden')) openCmdModal();
    else closeCmdModal();
    return;
  }
  if (e.key === 'Escape') {
    closeToolsMenu();
    closeAccountMenu();
    if (elAuthModal && !elAuthModal.classList.contains('hidden')) {
      closeAuthModal();
      return;
    }
    if (elSavedGraphsModal && !elSavedGraphsModal.classList.contains('hidden')) {
      closeSavedGraphsModal();
      return;
    }
    if (elTourCoach && !elTourCoach.classList.contains('hidden')) {
      dismissInteractiveTour(true);
      return;
    }
    if (elOnboardingModal && !elOnboardingModal.classList.contains('hidden')) {
      closePlansModal(true);
      return;
    }
    if (elInfoModal && !elInfoModal.classList.contains('hidden')) {
      closeInfoModal();
      return;
    }
    if (!elCmdModal.classList.contains('hidden')) {
      closeCmdModal();
      return;
    }
    if (!elLabelModal.classList.contains('hidden')) {
      closeLabelModal();
      return;
    }
    if (document.body.classList.contains('presentation-mode')) {
      document.body.classList.remove('presentation-mode');
      btnExitPresent.classList.add('hidden');
      whiteboard.resize();
    }
    return;
  }
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
  if (!typing && state.mode !== 'sim') {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) whiteboard.redo();
      else whiteboard.undo();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      whiteboard.redo();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey) {
      const mapped = WB_SHORTCUTS[e.key.toLowerCase()];
      if (mapped) {
        const btn = document.querySelector(`.wb-tool[data-tool="${mapped}"]`);
        if (btn) btn.click();
      }
    }
  }
});

/* ================================================================
 * HOMEPAGE DIRECTORY & HASH ROUTING (#home, #model/<simId>)
 * ================================================================ */
const elHomeView = document.getElementById('home-view');
const elWorkspaceView = document.getElementById('workspace-view');
const elHomeGrid = document.getElementById('home-models-grid');
const elHomeSearch = document.getElementById('home-search-input');
const elCarouselViewport = document.getElementById('home-carousel-viewport');
const elCarouselTrack = document.getElementById('home-carousel-track');
const elCarouselControls = document.getElementById('carousel-controls');
const elShowcaseCount = document.getElementById('showcase-count');
const elShowcasePausePill = document.getElementById('showcase-pause-pill');
const elHeroTyped = document.getElementById('hero-typed-text');
const btnCarouselToggle = document.getElementById('btn-carousel-toggle');

let homeFilter = 'all';
let homeCategory = 'all';
let homeViewMode = 'carousel'; // 'carousel' | 'grid'
let carouselPaused = false;
let carouselHovered = false;
let carouselRafId = null;
let carouselLastTs = 0;

const MODEL_CATEGORIES = {
  ppc: ['markets'],
  utility: ['markets'],
  supply_demand: ['markets'],
  intl_trade: ['markets'],
  externalities: ['markets'],
  lorenz: ['markets'],
  factor_market: ['markets'],
  monopsony: ['markets'],
  production_fn: ['firms'],
  sr_costs: ['firms'],
  lr_costs: ['firms'],
  perfect_comp: ['firms'],
  monopoly: ['firms'],
  natural_monopoly: ['firms'],
  monop_comp: ['firms'],
  game_theory: ['tables', 'firms'],
  circular_flow: ['macro_policy'],
  business_cycle: ['macro_policy'],
  adas: ['macro_policy'],
  phillips_curve: ['macro_policy'],
  agg_prod_fn: ['macro_policy'],
  forex: ['macro_policy'],
  money_market: ['money'],
  reserve_market: ['money'],
  loanable_funds: ['money'],
  t_account: ['money', 'tables']
};

const MODEL_SHORT_CODES = {
  ppc: 'PPC',
  utility: 'TU/MU',
  supply_demand: 'S&D',
  intl_trade: 'TRADE',
  production_fn: 'TP/MP',
  sr_costs: 'SR-COST',
  lr_costs: 'LRATC',
  perfect_comp: 'PC',
  monopoly: 'MONOP',
  natural_monopoly: 'NAT-M',
  monop_comp: 'MON-C',
  game_theory: 'NASH',
  factor_market: 'LABOR',
  monopsony: 'MONOP-L',
  externalities: 'EXT',
  lorenz: 'GINI',
  circular_flow: 'CFM',
  business_cycle: 'CYCLE',
  adas: 'AD–AS',
  t_account: 'T-ACCT',
  money_market: 'MONEY',
  reserve_market: 'RESV',
  loanable_funds: 'LOAN',
  phillips_curve: 'PHILLIPS',
  agg_prod_fn: 'GROWTH',
  forex: 'FOREX'
};

// Canonical equilibrium topic per model when opened from homepage/sub-link
const PRIMARY_TOPIC_FOR_SIM = {
  ppc: '1.3',
  utility: '1.6',
  supply_demand: '2.6',
  perfect_comp: '3.7',
  monopoly: '4.2',
  factor_market: '5.3',
  externalities: '6.2',
  circular_flow: '2.1',
  business_cycle: '2.7',
  adas: '3.5',
  money_market: '4.5',
  loanable_funds: '4.7',
  forex: '6.3'
};

// Build deduplicated directory of all 26 models with their primary course, unit, topic & sub-link
const MODEL_DIRECTORY = [];
const seenSimIds = new Set();
for (const [simId, sim] of Object.entries(ALL_SIMS)) {
  if (seenSimIds.has(simId)) continue;
  seenSimIds.add(simId);
  const isMacro = Boolean(MACRO_SIMS[simId]);
  const courseId = isMacro ? 'macro' : 'micro';
  let matchedUnit = CURRICULUM[courseId].units[0];
  let matchedTopic = matchedUnit.topics[0];
  const preferredCode = PRIMARY_TOPIC_FOR_SIM[simId];
  const topicTags = [];
  for (const u of CURRICULUM[courseId].units) {
    for (const t of u.topics) {
      if (t.sim === simId) {
        if (topicTags.length === 0 || t.code === preferredCode) {
          matchedUnit = u;
          matchedTopic = t;
        }
        topicTags.push(t.code);
      }
    }
  }
  const title = sim.defaultLabels?.title || sim.defaultLabels?.titleMarket || matchedTopic.title;
  const unitShort = matchedUnit.number.replace(/Unit\s+/i, 'U');
  const capability = simId === 'game_theory'
    ? 'Payoff Matrix'
    : simId === 't_account'
      ? 'Balance Sheet'
      : 'Draggable Graph';
  const haystack = [
    title, simId, MODEL_SHORT_CODES[simId] || '', courseId, matchedUnit.number, matchedUnit.title,
    matchedTopic.title, matchedTopic.notes, SIM_ALIASES[simId] || '', topicTags.join(' ')
  ].join(' ').toLowerCase();

  MODEL_DIRECTORY.push({
    simId,
    shortCode: MODEL_SHORT_CODES[simId] || simId.slice(0, 5).toUpperCase(),
    courseId,
    courseName: isMacro ? 'AP Macro' : 'AP Micro',
    unitId: matchedUnit.id,
    unitLabel: matchedUnit.number,
    unitBadge: `${isMacro ? 'MACRO' : 'MICRO'} · ${unitShort}`,
    topicCode: matchedTopic.code,
    title,
    desc: matchedTopic.notes,
    capability,
    categories: MODEL_CATEGORIES[simId] || [],
    topicsLabel: topicTags.length ? `Topics ${topicTags.slice(0, 3).join(', ')}` : matchedUnit.number,
    sublink: `#model/${simId}`,
    haystack
  });
}

function getModelIconSvg(simId) {
  const wrap = (inner) => `<svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v20h20" stroke="#64748b" stroke-width="1.8"/>${inner}</svg>`;
  const icons = {
    ppc: wrap('<path d="M6 8 Q18 9 21 22" stroke="#2563eb" stroke-width="2.4"/><circle cx="15" cy="14" r="2.2" fill="#16a34a"/>'),
    utility: wrap('<path d="M5 22 Q13 5 23 12" stroke="#2563eb" stroke-width="2.2"/><path d="M6 10 L22 23" stroke="#dc2626" stroke-width="2"/>'),
    supply_demand: wrap('<path d="M6 7 L22 21" stroke="#2563eb" stroke-width="2.3"/><path d="M6 21 L22 7" stroke="#dc2626" stroke-width="2.3"/><circle cx="14" cy="14" r="2.2" fill="#0f172a"/>'),
    intl_trade: wrap('<path d="M6 7 L22 21" stroke="#2563eb" stroke-width="2"/><path d="M6 21 L22 7" stroke="#dc2626" stroke-width="2"/><line x1="5" y1="18" x2="23" y2="18" stroke="#16a34a" stroke-width="2.2"/>'),
    production_fn: wrap('<path d="M5 23 C9 21 11 7 17 8 C20 8.5 22 12 23 14" stroke="#2563eb" stroke-width="2.3"/><path d="M5 20 Q12 10 22 23" stroke="#dc2626" stroke-width="1.8"/>'),
    sr_costs: wrap('<path d="M6 19 Q12 22 22 6" stroke="#dc2626" stroke-width="2.3"/><path d="M7 10 Q14 21 23 13" stroke="#7c3aed" stroke-width="2.1"/>'),
    lr_costs: wrap('<path d="M6 8 Q14 23 23 8" stroke="#7c3aed" stroke-width="2.5"/>'),
    perfect_comp: '<svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke-linecap="round"><path d="M3 6v16h10M15 6v16h10" stroke="#64748b" stroke-width="1.6"/><path d="M4 8 L12 20 M4 20 L12 8" stroke="#2563eb" stroke-width="1.8"/><line x1="16" y1="14" x2="25" y2="14" stroke="#2563eb" stroke-width="2"/><path d="M17 19 Q20 20 24 8" stroke="#dc2626" stroke-width="2"/></svg>',
    monopoly: wrap('<path d="M6 6 L23 21" stroke="#2563eb" stroke-width="2.2"/><path d="M6 6 L15 22" stroke="#0891b2" stroke-width="2"/><path d="M7 19 Q14 18 22 7" stroke="#dc2626" stroke-width="2.2"/>'),
    natural_monopoly: wrap('<path d="M6 6 L23 21" stroke="#2563eb" stroke-width="2"/><path d="M8 7 Q12 16 23 18" stroke="#7c3aed" stroke-width="2.2"/><line x1="5" y1="20" x2="23" y2="20" stroke="#dc2626" stroke-width="2.2"/>'),
    monop_comp: wrap('<path d="M6 7 L22 21" stroke="#2563eb" stroke-width="2.1"/><path d="M7 11 Q15 22 23 12" stroke="#7c3aed" stroke-width="2.2"/><path d="M8 20 Q15 19 22 7" stroke="#dc2626" stroke-width="2"/>'),
    game_theory: '<svg width="24" height="24" viewBox="0 0 28 28" fill="none"><rect x="4" y="4" width="20" height="20" rx="3" stroke="#64748b" stroke-width="1.8"/><line x1="14" y1="4" x2="14" y2="24" stroke="#64748b" stroke-width="1.6"/><line x1="4" y1="14" x2="24" y2="14" stroke="#64748b" stroke-width="1.6"/><rect x="15" y="15" width="8" height="8" rx="1.5" fill="rgba(22,163,74,0.28)" stroke="#16a34a" stroke-width="1.5"/></svg>',
    factor_market: '<svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke-linecap="round"><path d="M3 6v16h10M15 6v16h10" stroke="#64748b" stroke-width="1.6"/><path d="M4 8 L12 20 M4 20 L12 8" stroke="#0d9488" stroke-width="1.8"/><line x1="16" y1="14" x2="25" y2="14" stroke="#dc2626" stroke-width="2"/><path d="M16 8 L24 20" stroke="#2563eb" stroke-width="2"/></svg>',
    monopsony: wrap('<path d="M6 7 L22 21" stroke="#2563eb" stroke-width="2.1"/><path d="M6 21 L22 12" stroke="#dc2626" stroke-width="2"/><path d="M6 21 L18 6" stroke="#9333ea" stroke-width="2.2"/>'),
    externalities: wrap('<path d="M6 7 L22 21" stroke="#2563eb" stroke-width="2"/><path d="M6 21 L22 9" stroke="#dc2626" stroke-width="2"/><path d="M6 16 L20 5" stroke="#9333ea" stroke-width="2.2"/>'),
    lorenz: wrap('<path d="M5 23 L23 5" stroke="#64748b" stroke-width="1.7" stroke-dasharray="3 2"/><path d="M5 23 Q19 22 23 5" stroke="#2563eb" stroke-width="2.3"/><path d="M5 23 Q22 23 23 5" stroke="#dc2626" stroke-width="1.9"/>'),
    circular_flow: '<svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke-linecap="round"><rect x="9" y="3" width="10" height="5" rx="2" stroke="#2563eb" stroke-width="1.8"/><rect x="9" y="20" width="10" height="5" rx="2" stroke="#2563eb" stroke-width="1.8"/><path d="M9 5.5 C3 6 3 22 9 22.5" stroke="#16a34a" stroke-width="2"/><path d="M19 22.5 C25 22 25 6 19 5.5" stroke="#16a34a" stroke-width="2"/></svg>',
    business_cycle: wrap('<path d="M5 19 L23 9" stroke="#64748b" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M5 18 Q10 6 14 14 T23 8" stroke="#0d9488" stroke-width="2.4"/>'),
    adas: wrap('<line x1="14" y1="5" x2="14" y2="23" stroke="#0f172a" stroke-width="2.2"/><path d="M6 7 L22 21" stroke="#2563eb" stroke-width="2.2"/><path d="M6 21 L22 7" stroke="#dc2626" stroke-width="2.2"/>'),
    t_account: '<svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke-linecap="round"><rect x="4" y="4" width="20" height="20" rx="3" stroke="#0d9488" stroke-width="2"/><line x1="4" y1="10" x2="24" y2="10" stroke="#0d9488" stroke-width="2"/><line x1="14" y1="10" x2="14" y2="24" stroke="#0d9488" stroke-width="2"/></svg>',
    money_market: wrap('<line x1="14" y1="5" x2="14" y2="23" stroke="#dc2626" stroke-width="2.3"/><path d="M7 7 Q12 18 22 21" stroke="#2563eb" stroke-width="2.3"/>'),
    reserve_market: wrap('<path d="M5 8 H10 L16 19 H23" stroke="#2563eb" stroke-width="2.3"/><line x1="19" y1="5" x2="19" y2="23" stroke="#dc2626" stroke-width="2.3"/>'),
    loanable_funds: wrap('<path d="M6 7 L22 21" stroke="#2563eb" stroke-width="2.3"/><path d="M6 21 L22 7" stroke="#dc2626" stroke-width="2.3"/><circle cx="14" cy="14" r="2.2" fill="#0d9488"/>'),
    phillips_curve: wrap('<line x1="14" y1="5" x2="14" y2="23" stroke="#0f172a" stroke-width="2.2"/><path d="M7 6 Q11 19 22 21" stroke="#2563eb" stroke-width="2.3"/>'),
    agg_prod_fn: wrap('<path d="M5 23 Q10 11 23 8" stroke="#16a34a" stroke-width="2.5"/>'),
    forex: wrap('<path d="M6 7 L22 21" stroke="#2563eb" stroke-width="2.3"/><path d="M6 21 L22 7" stroke="#dc2626" stroke-width="2.3"/><circle cx="14" cy="14" r="2.2" fill="#9333ea"/>')
  };
  return icons[simId] || wrap('<path d="M6 7 L22 21" stroke="#2563eb" stroke-width="2.2"/><path d="M6 21 L22 7" stroke="#dc2626" stroke-width="2.2"/>');
}

function buildShowcaseCardHtml(m, idx = 0) {
  return `
    <a class="showcase-card ${m.courseId === 'macro' ? 'is-macro' : 'is-micro'}" href="${escapeHtml(m.sublink)}" style="--i:${Math.min(idx, 18)}">
      <div class="sc-preview" aria-hidden="true">
        <span class="sc-preview-badge">${escapeHtml(m.unitBadge)}</span>
        <span class="sc-preview-code">${escapeHtml(m.shortCode)}</span>
        ${getModelIconSvg(m.simId)}
      </div>
      <div class="sc-mid">
        <div class="sc-title">${escapeHtml(m.title)}</div>
        <div class="sc-desc">${escapeHtml(m.desc || '')}</div>
        <div class="sc-meta">
          <span class="course-dot ${m.courseId === 'macro' ? 'macro' : ''}"></span>
          <span>${escapeHtml(m.topicsLabel)}</span>
        </div>
      </div>
      <div class="sc-divider"></div>
      <div class="sc-foot">
        <span class="sc-cap">${escapeHtml(m.capability)}</span>
        <span class="sc-open-pill">Open →</span>
      </div>
    </a>
  `;
}

function getFilteredHomeModels() {
  const tokens = (elHomeSearch.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  return MODEL_DIRECTORY.filter((m) => {
    if (homeFilter !== 'all' && m.courseId !== homeFilter) return false;
    if (homeCategory !== 'all' && !(m.categories || []).includes(homeCategory)) return false;
    if (!tokens.length) return true;
    return tokens.every((tk) => m.haystack.includes(tk));
  });
}

function stopCarouselLoop() {
  if (carouselRafId !== null) {
    cancelAnimationFrame(carouselRafId);
    carouselRafId = null;
  }
}

function startCarouselLoop() {
  stopCarouselLoop();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  carouselLastTs = 0;
  const speedPxPerSec = 36;
  const tick = (ts) => {
    if (elHomeView.classList.contains('hidden')) {
      carouselRafId = null;
      return;
    }
    if (!carouselLastTs) carouselLastTs = ts;
    const dt = Math.min(0.05, (ts - carouselLastTs) / 1000);
    carouselLastTs = ts;
    if (!carouselPaused && !carouselHovered && !elCarouselViewport.classList.contains('hidden')) {
      const half = elCarouselTrack.scrollWidth / 2;
      if (half > 100) {
        elCarouselViewport.scrollLeft += speedPxPerSec * dt;
        if (elCarouselViewport.scrollLeft >= half) {
          elCarouselViewport.scrollLeft -= half;
        }
      }
    }
    carouselRafId = requestAnimationFrame(tick);
  };
  carouselRafId = requestAnimationFrame(tick);
}

function renderHomeGrid() {
  const hasSearch = Boolean((elHomeSearch.value || '').trim());
  const items = getFilteredHomeModels();
  elShowcaseCount.textContent = `(${items.length})`;

  const useCarousel = homeViewMode === 'carousel' && !hasSearch && homeCategory === 'all' && items.length > 4;
  elCarouselViewport.classList.toggle('hidden', !useCarousel);
  elCarouselControls.classList.toggle('hidden', !useCarousel);
  if (elShowcasePausePill) elShowcasePausePill.classList.toggle('hidden', !useCarousel);
  elHomeGrid.classList.toggle('hidden', useCarousel);

  if (!items.length) {
    stopCarouselLoop();
    elHomeGrid.innerHTML = '<div class="cmd-empty" style="grid-column:1/-1">No models match your search. Try "CFM", "AD-AS", "Phillips", "Nash", or "Supply".</div>';
    return;
  }

  if (useCarousel) {
    const cardsHtml = items.map((m, idx) => buildShowcaseCardHtml(m, idx)).join('');
    elCarouselTrack.innerHTML = cardsHtml + cardsHtml;
    elCarouselViewport.scrollLeft = 0;
    startCarouselLoop();
  } else {
    stopCarouselLoop();
    elHomeGrid.innerHTML = items.map((m, idx) => buildShowcaseCardHtml(m, idx)).join('');
  }
}

// Cycling Hero Typewriter Headline (like AuditMAL's animated prompt)
const HERO_PROMPTS = [
  'Simulate Supply & Demand?',
  'Shift Aggregate Demand?',
  'Graph a Monopoly?',
  'Explore the Phillips Curve?',
  'Model the Reserve Market?',
  'Find Nash Equilibrium?'
];
let heroPromptIdx = 0;
let heroCharIdx = HERO_PROMPTS[0].length;
let heroDeleting = false;
let heroTypeTimer = null;

function tickHeroTypewriter() {
  if (!elHeroTyped || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const full = HERO_PROMPTS[heroPromptIdx];
  if (!heroDeleting) {
    heroCharIdx++;
    elHeroTyped.textContent = full.slice(0, heroCharIdx);
    if (heroCharIdx >= full.length) {
      heroDeleting = true;
      heroTypeTimer = setTimeout(tickHeroTypewriter, 2400);
      return;
    }
    heroTypeTimer = setTimeout(tickHeroTypewriter, 52);
  } else {
    heroCharIdx--;
    elHeroTyped.textContent = full.slice(0, heroCharIdx);
    if (heroCharIdx <= 0) {
      heroDeleting = false;
      heroPromptIdx = (heroPromptIdx + 1) % HERO_PROMPTS.length;
      heroTypeTimer = setTimeout(tickHeroTypewriter, 320);
      return;
    }
    heroTypeTimer = setTimeout(tickHeroTypewriter, 28);
  }
}

/* ================================================================
 * STATEFUL SHARE LINKS (UTF-8 BASE64URL DIFF ENCODER / VALIDATOR)
 * ================================================================ */
const elToast = document.getElementById('app-toast');
let toastTimer = null;

function showToast(message) {
  if (!elToast) return;
  elToast.textContent = message;
  elToast.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    elToast.classList.add('hidden');
    toastTimer = null;
  }, 2200);
}

function encodeSharePayload(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeSharePayload(token) {
  if (typeof token !== 'string' || !token || token.length > 10000 || !/^[A-Za-z0-9_-]+$/.test(token)) {
    return null;
  }
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((token.length + 3) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function sanitizeAxisScale(raw) {
  const clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (const idxKey of ['0', '1', '2', '3']) {
    if (!Object.prototype.hasOwnProperty.call(raw, idxKey)) continue;
    const panel = raw[idxKey];
    if (!panel || typeof panel !== 'object' || Array.isArray(panel)) continue;
    const out = {};
    for (const k of ['xMin', 'xMax', 'yMin', 'yMax']) {
      if (typeof panel[k] === 'number' && Number.isFinite(panel[k])) out[k] = panel[k];
    }
    if (typeof out.xMin === 'number' && typeof out.xMax === 'number' && out.xMax <= out.xMin) {
      delete out.xMin;
      delete out.xMax;
    }
    if (typeof out.yMin === 'number' && typeof out.yMax === 'number' && out.yMax <= out.yMin) {
      delete out.yMin;
      delete out.yMax;
    }
    for (const k of ['tickStepX', 'tickStepY']) {
      if (typeof panel[k] === 'number' && Number.isFinite(panel[k]) && panel[k] > 0) out[k] = panel[k];
    }
    if (typeof panel.showTicks === 'boolean') out.showTicks = panel.showTicks;
    if (Object.keys(out).length) clean[Number(idxKey)] = out;
  }
  return clean;
}

function serializePaneDiff(pane) {
  const sim = ALL_SIMS[pane.simId];
  if (!sim) return {};
  const entry = MODEL_DIRECTORY.find((m) => m.simId === pane.simId);
  const { topic } = getTopicForPane(pane);
  const baseState = { ...sim.defaultState, ...(topic.preset || {}) };
  const baseLabels = sim.defaultLabels || {};
  const out = {};

  if (entry && (pane.courseId !== entry.courseId || pane.topicCode !== entry.topicCode)) {
    out.c = pane.courseId;
    out.tc = pane.topicCode;
  }

  const stDiff = {};
  for (const k of Object.keys(sim.defaultState)) {
    const val = pane.simState[k];
    const baseVal = baseState[k];
    if (Array.isArray(baseVal)) {
      if (Array.isArray(val) && val.length === 2 && (val[0] !== baseVal[0] || val[1] !== baseVal[1])) {
        stDiff[k] = [val[0], val[1]];
      }
    } else if (val !== baseVal) {
      stDiff[k] = val;
    }
  }
  if (Object.keys(stDiff).length) out.st = stDiff;

  const lbDiff = {};
  for (const k of Object.keys(baseLabels)) {
    const val = pane.customLabels[k];
    if (typeof val === 'string' && val !== baseLabels[k]) lbDiff[k] = val.slice(0, 80);
  }
  if (Object.keys(lbDiff).length) out.lb = lbDiff;

  const cleanScale = sanitizeAxisScale(pane.axisScale);
  if (Object.keys(cleanScale).length) out.sc = cleanScale;

  return out;
}

function applySharePayloadToPane(pane, data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return;
  const sim = ALL_SIMS[pane.simId];
  if (!sim) return;

  if (typeof data.tc === 'string') {
    const cId = (typeof data.c === 'string' && CURRICULUM[data.c]) ? data.c : pane.courseId;
    const course = CURRICULUM[cId];
    if (course) {
      for (const u of course.units) {
        const match = u.topics.find((t) => t.code === data.tc && t.sim === pane.simId);
        if (match) {
          pane.courseId = cId;
          pane.unitId = u.id;
          pane.topicCode = match.code;
          pane.simState = { ...sim.defaultState, ...(match.preset || {}) };
          break;
        }
      }
    }
  }

  if (data.st && typeof data.st === 'object' && !Array.isArray(data.st)) {
    const sliderBounds = new Map();
    const selectAllowed = new Map();
    for (const ctrl of (sim.controls || [])) {
      if (ctrl.type === 'slider') sliderBounds.set(ctrl.key, [ctrl.min, ctrl.max]);
      else if (ctrl.type === 'select' && Array.isArray(ctrl.options)) {
        selectAllowed.set(ctrl.key, new Set(ctrl.options.map((o) => o.value)));
      }
    }
    for (const [k, v] of Object.entries(data.st)) {
      if (!Object.prototype.hasOwnProperty.call(sim.defaultState, k)) continue;
      const defVal = sim.defaultState[k];
      if (Array.isArray(defVal)) {
        if (Array.isArray(v) && v.length === 2 && typeof v[0] === 'number' && typeof v[1] === 'number' && Number.isFinite(v[0]) && Number.isFinite(v[1])) {
          pane.simState[k] = [
            Math.max(-1e6, Math.min(1e6, v[0])),
            Math.max(-1e6, Math.min(1e6, v[1]))
          ];
        }
        continue;
      }
      const expectedType = typeof defVal;
      if (expectedType === 'number' && typeof v === 'number' && Number.isFinite(v)) {
        const bounds = sliderBounds.get(k);
        const minB = bounds ? bounds[0] : (k === 'equity' ? 0 : -1e6);
        const maxB = bounds ? bounds[1] : 1e6;
        pane.simState[k] = Math.max(minB, Math.min(maxB, v));
      } else if (expectedType === 'boolean' && typeof v === 'boolean') {
        pane.simState[k] = v;
      } else if (expectedType === 'string' && typeof v === 'string') {
        const allowed = selectAllowed.get(k);
        if (allowed && !allowed.has(v)) continue;
        pane.simState[k] = v.slice(0, 80);
      }
    }
  }

  if (data.lb && typeof data.lb === 'object' && !Array.isArray(data.lb)) {
    for (const [k, v] of Object.entries(data.lb)) {
      if (!Object.prototype.hasOwnProperty.call(sim.defaultLabels || {}, k)) continue;
      if (typeof v === 'string') pane.customLabels[k] = v.slice(0, 80);
    }
  }

  if (data.sc) {
    pane.axisScale = sanitizeAxisScale(data.sc);
  }
}

function buildShareableUrl() {
  const base = `${window.location.origin}${window.location.pathname}`;
  if (!elHomeView.classList.contains('hidden')) return `${base}#home`;
  if (state.mode === 'whiteboard') return `${base}#whiteboard`;
  const payload = serializePaneDiff(state);
  if (state.compareMode && state.paneB) {
    payload.b = { id: state.paneB.simId, ...serializePaneDiff(state.paneB) };
  }
  if (!Object.keys(payload).length) {
    return `${base}#model/${state.simId}`;
  }
  return `${base}#model/${state.simId}?s=${encodeSharePayload(payload)}`;
}

function showHome() {
  elHomeView.classList.remove('hidden');
  elWorkspaceView.classList.add('hidden');
  elWorkspaceView.classList.remove('whiteboard-mode');
  elModeAnnotate.classList.add('hidden');
  document.querySelectorAll('.seg-btn').forEach((b) => {
    b.classList.remove('active');
    b.setAttribute('aria-selected', 'false');
  });
  updateDocumentTitle();
  renderHomeGrid();
  if (!heroTypeTimer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroTypeTimer = setTimeout(() => {
      heroDeleting = true;
      tickHeroTypewriter();
    }, 2200);
  }
}

function showWorkspace() {
  stopCarouselLoop();
  elHomeView.classList.add('hidden');
  elWorkspaceView.classList.remove('hidden');
  setTimeout(() => whiteboard.resize(), 40);
}

function handleRoute() {
  const rawHash = (window.location.hash || '#home').replace(/^#/, '');
  const qIdx = rawHash.indexOf('?');
  const routePath = qIdx >= 0 ? rawHash.slice(0, qIdx) : rawHash;
  const queryStr = qIdx >= 0 ? rawHash.slice(qIdx + 1) : '';

  if (!routePath || routePath === 'home') {
    showHome();
    return;
  }
  if (routePath === 'whiteboard') {
    showWorkspace();
    setWorkspaceMode('whiteboard');
    return;
  }
  if (routePath.startsWith('model/')) {
    const simId = routePath.slice('model/'.length);
    const entry = MODEL_DIRECTORY.find((m) => m.simId === simId);
    if (entry) {
      state.compareMode = false;
      state.activePane = 'A';
      syncCompareButtons();
      document.querySelectorAll('.course-tab').forEach((t) => {
        t.classList.toggle('active', t.dataset.course === entry.courseId);
      });
      showWorkspace();
      selectTopic(entry.courseId, entry.unitId, entry.topicCode, false);
      if (queryStr) {
        const token = new URLSearchParams(queryStr).get('s');
        const decoded = decodeSharePayload(token);
        if (decoded) {
          applySharePayloadToPane(state, decoded);
          if (decoded.b && typeof decoded.b === 'object' && typeof decoded.b.id === 'string' && ALL_SIMS[decoded.b.id]) {
            state.paneB = createPaneStateForSim(decoded.b.id);
            applySharePayloadToPane(state.paneB, decoded.b);
            state.compareMode = true;
            state.activePane = 'A';
            syncCompareButtons();
          }
          updateSimBreadcrumb();
          renderSidebar();
          renderControlsPanel();
          renderActiveSim();
        }
      }
      setWorkspaceMode('sim');
      return;
    }
  }
  if (routePath.startsWith('topic/')) {
    const parts = routePath.split('/');
    const cId = parts[1];
    const tCode = parts[2];
    if (CURRICULUM[cId]) {
      for (const u of CURRICULUM[cId].units) {
        if (u.topics.some((t) => t.code === tCode)) {
          state.compareMode = false;
          state.activePane = 'A';
          syncCompareButtons();
          document.querySelectorAll('.course-tab').forEach((t) => {
            t.classList.toggle('active', t.dataset.course === cId);
          });
          showWorkspace();
          selectTopic(cId, u.id, tCode, false);
          setWorkspaceMode('sim');
          return;
        }
      }
    }
  }
  showHome();
}

elHomeSearch.addEventListener('input', renderHomeGrid);
elHomeSearch.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const first = getFilteredHomeModels()[0];
    if (first) window.location.hash = first.sublink;
  }
});
document.getElementById('home-search-kbd')?.addEventListener('click', openCmdModal);

document.querySelectorAll('.home-filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.home-filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    homeFilter = btn.dataset.filter;
    renderHomeGrid();
  });
});

document.querySelectorAll('#home-category-bar .cat-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#home-category-bar .cat-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    homeCategory = btn.dataset.category || 'all';
    renderHomeGrid();
  });
});

document.querySelectorAll('.view-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.view-tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    homeViewMode = btn.dataset.view;
    renderHomeGrid();
  });
});

elCarouselViewport.addEventListener('mouseenter', () => { carouselHovered = true; });
elCarouselViewport.addEventListener('mouseleave', () => { carouselHovered = false; });

btnCarouselToggle.addEventListener('click', () => {
  carouselPaused = !carouselPaused;
  btnCarouselToggle.textContent = carouselPaused ? '▶' : '❚❚';
  if (elShowcasePausePill) elShowcasePausePill.textContent = carouselPaused ? 'PAUSED' : 'HOVER TO PAUSE';
});

document.getElementById('btn-carousel-prev').addEventListener('click', () => {
  elCarouselViewport.scrollBy({ left: -282, behavior: 'smooth' });
});

document.getElementById('btn-carousel-next').addEventListener('click', () => {
  elCarouselViewport.scrollBy({ left: 282, behavior: 'smooth' });
});

// Copy stateful shareable link for active model / Compare Mode / whiteboard
const btnCopyLink = document.getElementById('btn-copy-link');
btnCopyLink.addEventListener('click', async () => {
  const url = buildShareableUrl();
  const hasState = url.includes('?s=');
  const span = btnCopyLink.querySelector('span');
  try {
    await navigator.clipboard.writeText(url);
    showToast(hasState ? 'Shareable graph link copied!' : 'Direct model link copied!');
    if (span) {
      span.textContent = 'Link Copied!';
      setTimeout(() => { span.textContent = 'Copy Shareable Link'; }, 1600);
    }
  } catch {
    window.prompt('Copy shareable link:', url);
  }
});

/* ================================================================
 * INFO / LEGAL / PRO EARLY ACCESS MODAL
 * ================================================================ */
const elInfoModal = document.getElementById('info-modal');
const elInfoModalTitle = document.getElementById('info-modal-title');
const elInfoModalBody = document.getElementById('info-modal-body');

const INFO_MODAL_CONTENT = {
  pro: {
    title: 'Econify Pro (Coming Soon)',
    paragraphs: [
      'All 26 interactive AP Microeconomics & AP Macroeconomics simulators, side-by-side comparison, PNG export, and the smart-board whiteboard are free to use.',
      'Planned Econify Pro features for teachers and students:'
    ],
    bullets: [
      'Cloud-saved lesson sets & custom FRQ graph packs',
      'Interactive student practice mode with instant curve-shift checking',
      'High-resolution SVG & transparent slide exports for worksheets and exams',
      'Class assignment links with shareable teacher templates'
    ],
    footer: 'Want early access for your class or school? Use the Feedback link in the footer to get in touch.'
  },
  privacy: {
    title: 'Privacy Policy',
    paragraphs: [
      'You can use all 26 Econify simulators without an account. Without signing in, your graphs and whiteboard drawings stay 100% in your browser.',
      'If you create an optional Econify account, we store your email address, optional display name, plan tier, and any graphs you explicitly save in our managed Postgres database protected by per-user Row Level Security.',
      'When you use Copy Shareable Link, your graph settings are encoded directly into the URL fragment (#model/...) on your own device.',
      'Standard web hosting access logs (such as IP address and browser user agent) may be retained by our hosting provider for security and reliability.'
    ]
  },
  terms: {
    title: 'Terms of Use',
    paragraphs: [
      'Econify is provided free of charge for educational, classroom, and self-study use. You are welcome to project Econify in class, share stateful graph links with students, and include exported PNG graphs in worksheets, slides, or study guides.',
      'Econify is provided "as is" without warranties of any kind. Always verify exam-specific scoring rubrics against official College Board AP Course and Exam Descriptions.',
      'AP® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, Econify.'
    ]
  },
  feedback: {
    title: 'Feedback & Bug Reports',
    paragraphs: [
      'Found a graphing bug, want a new AP Economics scenario, or interested in Econify Pro for your school?',
      'Share the model name (or paste a Copy Shareable Link URL from the Tools menu) along with a quick note on what you expected to see.'
    ]
  }
};

function openInfoModal(key) {
  const cfg = INFO_MODAL_CONTENT[key];
  if (!cfg || !elInfoModal || !elInfoModalTitle || !elInfoModalBody) return;
  elInfoModalTitle.textContent = cfg.title;
  elInfoModalBody.innerHTML = '';
  (cfg.paragraphs || []).forEach((text) => {
    const p = document.createElement('p');
    p.textContent = text;
    elInfoModalBody.appendChild(p);
  });
  if (cfg.bullets?.length) {
    const ul = document.createElement('ul');
    cfg.bullets.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    elInfoModalBody.appendChild(ul);
  }
  if (cfg.footer) {
    const p = document.createElement('p');
    p.textContent = cfg.footer;
    elInfoModalBody.appendChild(p);
  }
  elInfoModal.classList.remove('hidden');
}

function closeInfoModal() {
  if (elInfoModal) elInfoModal.classList.add('hidden');
}

document.querySelectorAll('[data-info-modal]').forEach((btn) => {
  btn.addEventListener('click', () => openInfoModal(btn.dataset.infoModal));
});
document.getElementById('btn-close-info-modal')?.addEventListener('click', closeInfoModal);
document.getElementById('btn-ok-info-modal')?.addEventListener('click', closeInfoModal);
elInfoModal?.addEventListener('click', (e) => {
  if (e.target === elInfoModal) closeInfoModal();
});

// Listen for browser Back/Forward and direct model sub-link clicks
window.addEventListener('hashchange', handleRoute);

/* ================================================================
 * HOMEPAGE INTERACTIVE GRID-SQUARE HOVER TRAIL
 * ================================================================ */
function initHomeGridTrail() {
  const canvas = document.getElementById('home-grid-trail');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const CELL = 20;
  const FADE_MS = 650;
  const cells = new Map();
  let rafId = null;
  let lastPt = null;
  let width = 0;
  let height = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || Math.max(0, window.innerHeight - 46);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const lightCell = (col, row, now) => {
    const key = `${col},${row}`;
    // Smoothly vary hue between Econify blue and teal across the grid
    const t = ((col * 7 + row * 11) % 20 + 20) % 20 / 19;
    const r = Math.round(37 + (13 - 37) * t);
    const g = Math.round(99 + (148 - 99) * t);
    const b = Math.round(235 + (136 - 235) * t);
    cells.set(key, { col, row, born: now, rgb: `${r}, ${g}, ${b}` });
  };

  const render = (now) => {
    ctx.clearRect(0, 0, width, height);
    if (elHomeView.classList.contains('hidden')) {
      cells.clear();
      rafId = null;
      return;
    }

    const scrollTop = elHomeView.scrollTop;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const fillScale = isDark ? 0.30 : 0.22;
    const strokeScale = isDark ? 0.56 : 0.44;

    for (const [key, cell] of cells.entries()) {
      const age = now - cell.born;
      if (age >= FADE_MS) {
        cells.delete(key);
        continue;
      }
      const life = 1 - age / FADE_MS;
      const alpha = life * Math.sqrt(life);
      const x = cell.col * CELL;
      const y = cell.row * CELL - scrollTop;
      if (y < -CELL || y > height + CELL) continue;

      ctx.fillStyle = `rgba(${cell.rgb}, ${(alpha * fillScale).toFixed(3)})`;
      ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
      ctx.strokeStyle = `rgba(${cell.rgb}, ${(alpha * strokeScale).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);
    }

    if (cells.size > 0) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  };

  const ensureLoop = () => {
    if (rafId === null) rafId = requestAnimationFrame(render);
  };

  elHomeView.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (elHomeView.classList.contains('hidden')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (e.target && e.target.closest('.home-hero-card, .home-showcase-card, .home-footer, .showcase-card, .home-search-box, input, button, a, h1, h2, p, span')) {
      lastPt = null;
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

    const now = performance.now();
    const scrollTop = elHomeView.scrollTop;

    if (lastPt) {
      const dx = x - lastPt.x;
      const dy = y - lastPt.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.min(24, Math.max(1, Math.ceil(dist / (CELL * 0.55))));
      for (let i = 1; i <= steps; i++) {
        const px = lastPt.x + (dx * i) / steps;
        const py = lastPt.y + (dy * i) / steps;
        lightCell(Math.floor(px / CELL), Math.floor((py + scrollTop) / CELL), now);
      }
    } else {
      lightCell(Math.floor(x / CELL), Math.floor((y + scrollTop) / CELL), now);
    }

    lastPt = { x, y };
    ensureLoop();
  }, { passive: true });

  elHomeView.addEventListener('pointerleave', () => { lastPt = null; });
  window.addEventListener('resize', resize);
}

/* ================================================================
 * INTERACTIVE GUIDED TOUR & FREE / PRO PLAN MODAL
 * ================================================================ */
const ONB_STORAGE_KEY = 'econify_onboarding_done_v1';
const PLAN_STORAGE_KEY = 'econify_plan_choice_v1';

const elTourCoach = document.getElementById('tour-coach');
const elTourStepBadge = document.getElementById('tour-step-badge');
const elTourTitle = document.getElementById('tour-title');
const elTourDesc = document.getElementById('tour-desc');
const elTourTaskPill = document.getElementById('tour-task-pill');
const elTourTaskIcon = document.getElementById('tour-task-icon');
const elTourTaskText = document.getElementById('tour-task-text');
const elTourDots = document.getElementById('tour-dots');
const btnTourSkip = document.getElementById('btn-tour-skip');
const btnTourAction = document.getElementById('btn-tour-action');

const elOnboardingModal = document.getElementById('onboarding-modal');
const elOnbProNotice = document.getElementById('onb-pro-notice');

const INTERACTIVE_TOUR_STEPS = [
  {
    badge: 'Quick Tour · Welcome',
    title: 'Welcome to Econify',
    desc: 'Take a 30-second hands-on tour right inside the live simulator — shift a curve, open Side-by-Side Compare, and try Annotate mode.',
    actionLabel: 'Try It Live →',
    spotlightSelector: null,
    taskText: null,
    doneText: null,
    check: null
  },
  {
    badge: 'Step 1 of 3 · Live Graph',
    title: 'Shift Supply & Demand',
    desc: 'Grab either the blue Demand (D) or red Supply (S) curve directly on the graph and drag it left or right — or use the sliders on the right.',
    actionLabel: 'Next →',
    spotlightSelector: '#stage-canvas-wrap',
    taskText: 'Drag Demand or Supply on the graph',
    doneText: 'Nice! Equilibrium updated live',
    onEnter: () => {
      const entry = MODEL_DIRECTORY.find((m) => m.simId === 'supply_demand');
      state.compareMode = false;
      state.activePane = 'A';
      syncCompareButtons();
      showWorkspace();
      if (entry) {
        document.querySelectorAll('.course-tab').forEach((t) => {
          t.classList.toggle('active', t.dataset.course === entry.courseId);
        });
        selectTopic(entry.courseId, entry.unitId, entry.topicCode, true);
      }
      state.simState.dShift = 0;
      state.simState.sShift = 0;
      setWorkspaceMode('sim');
      renderControlsPanel();
      renderActiveSim();
    },
    check: () => state.simId === 'supply_demand' && (state.simState.dShift !== 0 || state.simState.sShift !== 0)
  },
  {
    badge: 'Step 2 of 3 · Split View',
    title: 'Compare Two Graphs Side by Side',
    desc: 'Pair linked AP models together (like AD–AS + Phillips Curve or Supply & Demand + Perfect Competition) and adjust each independently.',
    actionLabel: 'Next →',
    spotlightSelector: '#btn-compare-mode',
    taskText: 'Click Compare in the top stage bar',
    doneText: 'Split View opened!',
    onEnter: () => {
      if (state.compareMode) toggleCompareMode(false);
    },
    check: () => state.compareMode === true
  },
  {
    badge: 'Step 3 of 3 · Smart Board',
    title: 'Draw Right Over Any Graph',
    desc: 'Switch to Annotate to highlight shifts, label equilibrium points, or draw with a smart-board pen directly on top of the live graph.',
    actionLabel: 'See Plans →',
    spotlightSelector: '#mode-annotate',
    taskText: 'Click Annotate in the top bar',
    doneText: 'Annotate mode active!',
    onEnter: () => {
      if (state.mode === 'annotate') setWorkspaceMode('sim');
    },
    check: () => state.mode === 'annotate'
  }
];

let tourStepIndex = -1;
let tourStepCompleted = false;
let tourAdvanceTimer = null;
let tourSpotlightEl = null;

function readStorage(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function writeStorage(key, val) {
  try { window.localStorage.setItem(key, val); } catch { /* ignore private mode */ }
}

function clearTourAdvanceTimer() {
  if (tourAdvanceTimer !== null) {
    clearTimeout(tourAdvanceTimer);
    tourAdvanceTimer = null;
  }
}

function clearTourSpotlight() {
  if (tourSpotlightEl) {
    tourSpotlightEl.classList.remove('tour-spotlight');
    tourSpotlightEl = null;
  }
}

function applyTourSpotlight(selector) {
  clearTourSpotlight();
  if (!selector) return;
  const el = document.querySelector(selector);
  if (el) {
    el.classList.add('tour-spotlight');
    tourSpotlightEl = el;
  }
}

function renderInteractiveTourCoach() {
  if (!elTourCoach || tourStepIndex < 0 || tourStepIndex >= INTERACTIVE_TOUR_STEPS.length) return;
  const step = INTERACTIVE_TOUR_STEPS[tourStepIndex];

  if (elTourStepBadge) elTourStepBadge.textContent = step.badge;
  if (elTourTitle) elTourTitle.textContent = step.title;
  if (elTourDesc) elTourDesc.textContent = step.desc;

  if (elTourTaskPill && elTourTaskIcon && elTourTaskText) {
    if (step.taskText) {
      elTourTaskPill.classList.remove('hidden');
      elTourTaskPill.classList.toggle('is-done', tourStepCompleted);
      elTourTaskIcon.textContent = tourStepCompleted ? '✓' : '○';
      elTourTaskText.textContent = tourStepCompleted ? (step.doneText || 'Completed!') : step.taskText;
    } else {
      elTourTaskPill.classList.add('hidden');
      elTourTaskPill.classList.remove('is-done');
    }
  }

  if (elTourDots) {
    elTourDots.innerHTML = '';
    for (let i = 0; i < INTERACTIVE_TOUR_STEPS.length; i++) {
      const dot = document.createElement('span');
      dot.className = `onb-dot ${i === tourStepIndex ? 'active' : ''}`;
      elTourDots.appendChild(dot);
    }
  }

  if (btnTourAction) btnTourAction.textContent = step.actionLabel;
  if (btnTourSkip) btnTourSkip.textContent = tourStepIndex === 0 ? 'Skip to Plans' : 'Skip Tour';

  elTourCoach.classList.remove('hidden');
}

function startInteractiveTour(stepIdx = 0) {
  if (!elTourCoach) return;
  clearTourAdvanceTimer();
  closePlansModal(false);

  const clamped = Math.max(0, Math.min(INTERACTIVE_TOUR_STEPS.length - 1, stepIdx));
  const step = INTERACTIVE_TOUR_STEPS[clamped];

  // Keep tourStepIndex paused during onEnter() so setup renders cannot prematurely complete the step
  tourStepIndex = -1;
  tourStepCompleted = false;
  if (typeof step.onEnter === 'function') {
    step.onEnter();
  }

  tourStepIndex = clamped;
  renderInteractiveTourCoach();
  applyTourSpotlight(step.spotlightSelector);
}

function dismissInteractiveTour(markSeen = true) {
  clearTourAdvanceTimer();
  clearTourSpotlight();
  tourStepIndex = -1;
  tourStepCompleted = false;
  if (markSeen) writeStorage(ONB_STORAGE_KEY, '1');
  if (elTourCoach) elTourCoach.classList.add('hidden');
}

function checkInteractiveTourProgress() {
  if (tourStepIndex < 1 || tourStepIndex >= INTERACTIVE_TOUR_STEPS.length || tourStepCompleted) return;
  const step = INTERACTIVE_TOUR_STEPS[tourStepIndex];
  if (typeof step.check !== 'function' || !step.check()) return;

  tourStepCompleted = true;
  renderInteractiveTourCoach();
  clearTourAdvanceTimer();

  const nextIdx = tourStepIndex + 1;
  tourAdvanceTimer = setTimeout(() => {
    tourAdvanceTimer = null;
    if (tourStepIndex < 0) return;
    if (nextIdx < INTERACTIVE_TOUR_STEPS.length) {
      startInteractiveTour(nextIdx);
    } else {
      dismissInteractiveTour(false);
      openPlansModal();
    }
  }, 850);
}

function openPlansModal() {
  dismissInteractiveTour(false);
  if (!elOnboardingModal) return;
  if (elOnbProNotice) elOnbProNotice.classList.add('hidden');
  elOnboardingModal.classList.remove('hidden');
}

function closePlansModal(markSeen = true) {
  if (markSeen) {
    writeStorage(ONB_STORAGE_KEY, '1');
    markProfileOnboardingDone();
  }
  if (elOnboardingModal) elOnboardingModal.classList.add('hidden');
}

btnTourAction?.addEventListener('click', () => {
  if (tourStepIndex < 0) return;
  clearTourAdvanceTimer();
  const nextIdx = tourStepIndex + 1;
  if (nextIdx < INTERACTIVE_TOUR_STEPS.length) {
    startInteractiveTour(nextIdx);
  } else {
    openPlansModal();
  }
});

btnTourSkip?.addEventListener('click', () => openPlansModal());
document.getElementById('btn-close-tour')?.addEventListener('click', () => dismissInteractiveTour(true));

document.getElementById('btn-close-onb')?.addEventListener('click', () => closePlansModal(true));
elOnboardingModal?.addEventListener('click', (e) => {
  if (e.target === elOnboardingModal) closePlansModal(true);
});

document.getElementById('btn-choose-free')?.addEventListener('click', () => {
  writeStorage(PLAN_STORAGE_KEY, 'free');
  closePlansModal(true);
  showToast('Welcome to Econify Free!');
});

document.getElementById('btn-choose-pro')?.addEventListener('click', () => {
  writeStorage(PLAN_STORAGE_KEY, 'pro_preview');
  writeStorage(ONB_STORAGE_KEY, '1');
  if (elOnbProNotice) elOnbProNotice.classList.remove('hidden');
});

document.getElementById('btn-pro-continue-free')?.addEventListener('click', () => {
  closePlansModal(true);
  showToast('You’re all set on Econify Free!');
});

document.getElementById('btn-open-tour')?.addEventListener('click', () => startInteractiveTour(1));
document.getElementById('btn-open-plans')?.addEventListener('click', () => openPlansModal());

/* ================================================================
 * PERSISTENT ACCOUNTS, AUTH MODAL & CLOUD-SAVED GRAPHS
 * ================================================================ */
const btnOpenAuth = document.getElementById('btn-open-auth');
const elAccountDropdown = document.getElementById('account-dropdown');
const btnAccountMenu = document.getElementById('btn-account-menu');
const elAccountMenu = document.getElementById('account-menu-list');
const elAccountAvatar = document.getElementById('account-avatar');
const elAccountLabel = document.getElementById('account-label');
const elAccountMenuName = document.getElementById('account-menu-name');
const elAccountMenuEmail = document.getElementById('account-menu-email');
const elAccountPlanBadge = document.getElementById('account-plan-badge');

const elAuthModal = document.getElementById('auth-modal');
const elAuthModalTitle = document.getElementById('auth-modal-title');
const elAuthSetupBanner = document.getElementById('auth-setup-banner');
const elAuthTabs = document.getElementById('auth-tabs');
const elAuthError = document.getElementById('auth-error-msg');
const elAuthSuccess = document.getElementById('auth-success-msg');
const elAuthForm = document.getElementById('auth-form');
const elAuthNameWrap = document.getElementById('auth-name-wrap');
const elAuthDisplayName = document.getElementById('auth-display-name');
const elAuthEmailWrap = document.getElementById('auth-email-wrap');
const elAuthEmail = document.getElementById('auth-email');
const elAuthPasswordWrap = document.getElementById('auth-password-wrap');
const elAuthPasswordLabel = document.getElementById('auth-password-label');
const elAuthPassword = document.getElementById('auth-password');
const btnAuthSubmit = document.getElementById('btn-auth-submit');
const btnAuthForgot = document.getElementById('btn-auth-forgot');
const btnAuthBackSignin = document.getElementById('btn-auth-back-signin');

const elSavedGraphsModal = document.getElementById('saved-graphs-modal');
const elSaveGraphForm = document.getElementById('save-graph-form');
const elSaveGraphTitle = document.getElementById('save-graph-title');
const btnSaveGraphSubmit = document.getElementById('btn-save-graph-submit');
const elSavedGraphsStatus = document.getElementById('saved-graphs-status');
const elSavedGraphsList = document.getElementById('saved-graphs-list');

let authMode = 'signin'; // 'signin' | 'signup' | 'forgot' | 'recovery'
let openSavedAfterAuth = false;
let cachedSavedGraphs = [];

function closeAccountMenu() {
  if (elAccountMenu) elAccountMenu.classList.add('hidden');
  if (btnAccountMenu) btnAccountMenu.setAttribute('aria-expanded', 'false');
}

function setAuthAlerts({ error = '', success = '' } = {}) {
  if (elAuthError) {
    elAuthError.textContent = error;
    elAuthError.classList.toggle('hidden', !error);
  }
  if (elAuthSuccess) {
    elAuthSuccess.textContent = success;
    elAuthSuccess.classList.toggle('hidden', !success);
  }
}

function setAuthMode(mode) {
  authMode = mode;
  setAuthAlerts();

  const isSignIn = mode === 'signin';
  const isSignUp = mode === 'signup';
  const isForgot = mode === 'forgot';
  const isRecovery = mode === 'recovery';

  if (elAuthTabs) elAuthTabs.classList.toggle('hidden', isForgot || isRecovery);
  document.querySelectorAll('#auth-tabs .auth-tab').forEach((tab) => {
    const active = tab.dataset.authMode === mode;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  if (elAuthNameWrap) elAuthNameWrap.classList.toggle('hidden', !isSignUp);
  if (elAuthEmailWrap) elAuthEmailWrap.classList.toggle('hidden', isRecovery);
  if (elAuthPasswordWrap) elAuthPasswordWrap.classList.toggle('hidden', isForgot);
  if (btnAuthForgot) btnAuthForgot.classList.toggle('hidden', !isSignIn);
  if (btnAuthBackSignin) btnAuthBackSignin.classList.toggle('hidden', !isForgot);

  if (elAuthPasswordLabel) {
    elAuthPasswordLabel.textContent = isRecovery ? 'New Password' : 'Password';
  }
  if (elAuthPassword) {
    elAuthPassword.autocomplete = isSignIn ? 'current-password' : 'new-password';
    elAuthPassword.value = '';
  }

  if (elAuthModalTitle) {
    elAuthModalTitle.textContent = isSignUp
      ? 'Create Your Econify Account'
      : isForgot
        ? 'Reset Your Password'
        : isRecovery
          ? 'Set a New Password'
          : 'Sign In to Econify';
  }
  if (btnAuthSubmit) {
    btnAuthSubmit.textContent = isSignUp
      ? 'Create Free Account'
      : isForgot
        ? 'Send Reset Email'
        : isRecovery
          ? 'Update Password'
          : 'Sign In';
  }
}

function openAuthModal(mode = 'signin') {
  closeAccountMenu();
  if (!elAuthModal) return;
  const { configured } = getAuthState();
  if (elAuthSetupBanner) elAuthSetupBanner.classList.toggle('hidden', configured);
  setAuthMode(mode);
  elAuthModal.classList.remove('hidden');
  setTimeout(() => {
    if (mode === 'recovery') elAuthPassword?.focus();
    else elAuthEmail?.focus();
  }, 30);
}

function closeAuthModal() {
  openSavedAfterAuth = false;
  if (elAuthModal) elAuthModal.classList.add('hidden');
}

function renderAccountUI(authState) {
  const signedIn = Boolean(authState?.signedIn);
  if (btnOpenAuth) btnOpenAuth.classList.toggle('hidden', signedIn);
  if (elAccountDropdown) elAccountDropdown.classList.toggle('hidden', !signedIn);
  if (!signedIn) {
    closeAccountMenu();
    return;
  }

  const email = authState.profile?.email || authState.user?.email || '';
  const metaName = authState.user?.user_metadata?.display_name || '';
  const displayName = (authState.profile?.display_name || metaName || email.split('@')[0] || 'Account').trim();
  const initial = (displayName[0] || 'E').toUpperCase();
  const plan = authState.profile?.plan === 'pro' ? 'pro' : 'free';

  if (elAccountAvatar) elAccountAvatar.textContent = initial;
  if (elAccountLabel) elAccountLabel.textContent = displayName;
  if (elAccountMenuName) elAccountMenuName.textContent = displayName;
  if (elAccountMenuEmail) elAccountMenuEmail.textContent = email;
  if (elAccountPlanBadge) {
    elAccountPlanBadge.textContent = plan === 'pro' ? 'Econify Pro' : 'Free Plan';
    elAccountPlanBadge.classList.toggle('is-pro', plan === 'pro');
  }
}

function getDefaultSaveTitle() {
  const titleFor = (p) => p.customLabels?.title || p.customLabels?.titleMarket || MODEL_DIRECTORY.find((m) => m.simId === p.simId)?.title || p.simId;
  if (state.compareMode && state.paneB) {
    return `${titleFor(state)} vs ${titleFor(state.paneB)}`.slice(0, 120);
  }
  return titleFor(state).slice(0, 120);
}

function loadSavedGraphRecord(record) {
  if (!record || !ALL_SIMS[record.sim_id]) {
    showToast('Saved graph model is no longer available.');
    return;
  }
  const entry = MODEL_DIRECTORY.find((m) => m.simId === record.sim_id);
  if (!entry) return;

  state.compareMode = false;
  state.activePane = 'A';
  syncCompareButtons();
  document.querySelectorAll('.course-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.course === entry.courseId);
  });
  showWorkspace();
  selectTopic(entry.courseId, entry.unitId, entry.topicCode, true);

  const payload = record.payload && typeof record.payload === 'object' ? record.payload : {};
  applySharePayloadToPane(state, payload);
  if (payload.b && typeof payload.b === 'object' && typeof payload.b.id === 'string' && ALL_SIMS[payload.b.id]) {
    state.paneB = createPaneStateForSim(payload.b.id);
    applySharePayloadToPane(state.paneB, payload.b);
    state.compareMode = true;
    state.activePane = 'A';
    syncCompareButtons();
  }

  updateSimBreadcrumb();
  renderSidebar();
  renderControlsPanel();
  renderActiveSim();
  setWorkspaceMode('sim');
  closeSavedGraphsModal();
  showToast(`Loaded "${record.title}"`);
}

function renderSavedGraphsList(rows) {
  if (!elSavedGraphsList) return;
  cachedSavedGraphs = Array.isArray(rows) ? rows : [];
  if (!cachedSavedGraphs.length) {
    elSavedGraphsList.innerHTML = '<div class="cmd-empty">No saved graphs yet. Save your current simulator above to access it anytime.</div>';
    return;
  }

  elSavedGraphsList.innerHTML = cachedSavedGraphs.map((g, idx) => {
    const modelName = MODEL_DIRECTORY.find((m) => m.simId === g.sim_id)?.title || g.sim_id;
    const dateText = g.updated_at ? new Date(g.updated_at).toLocaleDateString() : '';
    const compareTag = g.is_compare ? ' · Side-by-Side' : '';
    return `
      <div class="saved-graph-row">
        <div class="saved-graph-info">
          <div class="saved-graph-title">${escapeHtml(g.title)}</div>
          <div class="saved-graph-meta">${escapeHtml(modelName)}${compareTag}${dateText ? ` · ${escapeHtml(dateText)}` : ''}</div>
        </div>
        <div class="saved-graph-actions">
          <button type="button" class="mini-btn" data-load-saved="${idx}">Load</button>
          <button type="button" class="mini-btn dropdown-danger" data-del-saved="${idx}" title="Delete saved graph">Delete</button>
        </div>
      </div>
    `;
  }).join('');

  elSavedGraphsList.querySelectorAll('[data-load-saved]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = cachedSavedGraphs[Number(btn.dataset.loadSaved)];
      if (rec) loadSavedGraphRecord(rec);
    });
  });

  elSavedGraphsList.querySelectorAll('[data-del-saved]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const rec = cachedSavedGraphs[Number(btn.dataset.delSaved)];
      if (!rec) return;
      btn.disabled = true;
      try {
        await deleteSavedGraph(rec.id);
        showToast('Saved graph deleted.');
        await refreshSavedGraphsList();
      } catch (err) {
        if (elSavedGraphsStatus) {
          elSavedGraphsStatus.textContent = err.message || 'Could not delete graph.';
          elSavedGraphsStatus.classList.remove('hidden');
        }
        btn.disabled = false;
      }
    });
  });
}

async function refreshSavedGraphsList() {
  if (!elSavedGraphsList) return;
  if (elSavedGraphsStatus) elSavedGraphsStatus.classList.add('hidden');
  elSavedGraphsList.innerHTML = '<div class="cmd-empty">Loading your saved graphs...</div>';
  try {
    const rows = await listSavedGraphs();
    renderSavedGraphsList(rows);
  } catch (err) {
    elSavedGraphsList.innerHTML = '';
    if (elSavedGraphsStatus) {
      elSavedGraphsStatus.textContent = err.message || 'Could not load saved graphs.';
      elSavedGraphsStatus.classList.remove('hidden');
    }
  }
}

function openSavedGraphsModal(focusTitle = false) {
  closeAccountMenu();
  const { signedIn } = getAuthState();
  if (!signedIn) {
    openSavedAfterAuth = true;
    openAuthModal('signin');
    showToast('Sign in to save and load cloud graphs.');
    return;
  }
  if (!elSavedGraphsModal) return;

  const canSaveActive = elHomeView.classList.contains('hidden') && state.mode !== 'whiteboard';
  if (elSaveGraphForm) elSaveGraphForm.classList.toggle('hidden', !canSaveActive);
  if (canSaveActive && elSaveGraphTitle) {
    elSaveGraphTitle.value = getDefaultSaveTitle();
  }

  elSavedGraphsModal.classList.remove('hidden');
  refreshSavedGraphsList();
  if (focusTitle && canSaveActive && elSaveGraphTitle) {
    setTimeout(() => {
      elSaveGraphTitle.focus();
      elSaveGraphTitle.select();
    }, 30);
  }
}

function closeSavedGraphsModal() {
  if (elSavedGraphsModal) elSavedGraphsModal.classList.add('hidden');
}

// Topbar Account Button & Dropdown Wiring
btnOpenAuth?.addEventListener('click', () => openAuthModal('signin'));
btnAccountMenu?.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = !elAccountMenu.classList.contains('hidden');
  elAccountMenu.classList.toggle('hidden', isOpen);
  btnAccountMenu.setAttribute('aria-expanded', String(!isOpen));
});
elAccountMenu?.addEventListener('click', () => closeAccountMenu());
document.addEventListener('click', (e) => {
  if (!e.target.closest('#account-dropdown')) closeAccountMenu();
});

document.getElementById('btn-account-saved')?.addEventListener('click', () => openSavedGraphsModal(false));
document.getElementById('btn-account-plans')?.addEventListener('click', () => openPlansModal());
document.getElementById('btn-sign-out')?.addEventListener('click', async () => {
  await signOut();
  showToast('Signed out.');
});

document.getElementById('btn-save-graph')?.addEventListener('click', () => {
  if (!elHomeView.classList.contains('hidden') || state.mode === 'whiteboard') {
    showToast('Open any simulator graph first to save it.');
    return;
  }
  openSavedGraphsModal(true);
});
document.getElementById('btn-open-saved-graphs')?.addEventListener('click', () => openSavedGraphsModal(false));

// Auth Modal Wiring
document.getElementById('btn-close-auth-modal')?.addEventListener('click', closeAuthModal);
elAuthModal?.addEventListener('click', (e) => {
  if (e.target === elAuthModal) closeAuthModal();
});
document.querySelectorAll('#auth-tabs .auth-tab').forEach((tab) => {
  tab.addEventListener('click', () => setAuthMode(tab.dataset.authMode || 'signin'));
});
btnAuthForgot?.addEventListener('click', () => setAuthMode('forgot'));
btnAuthBackSignin?.addEventListener('click', () => setAuthMode('signin'));

elAuthForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  setAuthAlerts();
  if (btnAuthSubmit) btnAuthSubmit.disabled = true;

  try {
    if (authMode === 'signin') {
      await signIn({ email: elAuthEmail.value, password: elAuthPassword.value });
      const shouldOpenSaved = openSavedAfterAuth;
      closeAuthModal();
      showToast('Signed in to Econify!');
      if (shouldOpenSaved) openSavedGraphsModal(false);
    } else if (authMode === 'signup') {
      const res = await signUp({
        email: elAuthEmail.value,
        password: elAuthPassword.value,
        displayName: elAuthDisplayName.value
      });
      if (res.needsConfirmation) {
        setAuthAlerts({ success: 'Account created! Check your email inbox to confirm your address, then sign in.' });
      } else {
        const shouldOpenSaved = openSavedAfterAuth;
        closeAuthModal();
        showToast('Welcome to Econify!');
        if (shouldOpenSaved) openSavedGraphsModal(false);
      }
    } else if (authMode === 'forgot') {
      await sendPasswordReset(elAuthEmail.value);
      setAuthAlerts({ success: 'Password reset link sent! Check your email inbox.' });
    } else if (authMode === 'recovery') {
      await updatePassword(elAuthPassword.value);
      closeAuthModal();
      showToast('Password updated!');
    }
  } catch (err) {
    setAuthAlerts({ error: err.message || 'Authentication failed. Please try again.' });
  } finally {
    if (btnAuthSubmit) btnAuthSubmit.disabled = false;
  }
});

// Saved Graphs Modal Wiring
document.getElementById('btn-close-saved-modal')?.addEventListener('click', closeSavedGraphsModal);
elSavedGraphsModal?.addEventListener('click', (e) => {
  if (e.target === elSavedGraphsModal) closeSavedGraphsModal();
});
elSaveGraphForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (elSavedGraphsStatus) elSavedGraphsStatus.classList.add('hidden');
  if (btnSaveGraphSubmit) btnSaveGraphSubmit.disabled = true;
  try {
    const payload = serializePaneDiff(state);
    if (state.compareMode && state.paneB) {
      payload.b = { id: state.paneB.simId, ...serializePaneDiff(state.paneB) };
    }
    await saveGraph({
      title: elSaveGraphTitle?.value || getDefaultSaveTitle(),
      simId: state.simId,
      isCompare: state.compareMode,
      payload
    });
    showToast('Graph saved to your account!');
    await refreshSavedGraphsList();
  } catch (err) {
    if (elSavedGraphsStatus) {
      elSavedGraphsStatus.textContent = err.message || 'Could not save graph.';
      elSavedGraphsStatus.classList.remove('hidden');
    }
  } finally {
    if (btnSaveGraphSubmit) btnSaveGraphSubmit.disabled = false;
  }
});

onAuthChange(renderAccountUI);

window.addEventListener('resize', () => whiteboard.resize());

initHomeGridTrail();

// Restore persistent session (and scrub any Supabase redirect tokens before routing)
initAuth().then(({ recovery }) => {
  if (recovery) {
    openAuthModal('recovery');
  }
});

// Initialize via Hash Router (opens Homepage by default, or direct #model/<id> sub-link)
handleRoute();

// Show first-time interactive tour once (skip auto-popup if landing directly on a shared ?s= graph link)
if (!readStorage(ONB_STORAGE_KEY) && !window.location.hash.includes('?s=')) {
  startInteractiveTour(0);
}
