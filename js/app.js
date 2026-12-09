import { CURRICULUM } from './curriculum.js';
import { MICRO_SIMS } from './simulators/microSims.js';
import { MACRO_SIMS } from './simulators/macroSims.js';
import { WhiteboardEngine } from './whiteboard.js';

const ALL_SIMS = { ...MICRO_SIMS, ...MACRO_SIMS };

const state = {
  courseId: 'micro',
  unitId: 'micro-u2',
  topicCode: '2.6',
  simId: 'supply_demand',
  simState: {},
  customLabels: {},
  mode: 'sim', // 'sim' | 'annotate' | 'whiteboard'
  searchQuery: ''
};

// DOM References
const elTree = document.getElementById('curriculum-tree');
const elSearch = document.getElementById('topic-search');
const elSimContainer = document.getElementById('sim-container');
const elMetricsBar = document.getElementById('metrics-bar');
const elPresets = document.getElementById('preset-buttons');
const elControls = document.getElementById('sim-controls');
const elNotes = document.getElementById('topic-notes');
const elCrumbCourse = document.getElementById('crumb-course');
const elCrumbUnit = document.getElementById('crumb-unit');
const elCrumbTopic = document.getElementById('crumb-topic');
const elSidebar = document.getElementById('sidebar');
const elControlsPanel = document.getElementById('controls-panel');
const elWbToolbar = document.getElementById('wb-toolbar');
const elWbBgGroup = document.getElementById('wb-bg-group');
const elLabelModal = document.getElementById('label-modal');
const elLabelFields = document.getElementById('label-editor-fields');

const whiteboard = new WhiteboardEngine(
  document.getElementById('whiteboard-canvas'),
  document.getElementById('wb-text-input')
);

function getActiveTopic() {
  const course = CURRICULUM[state.courseId];
  for (const u of course.units) {
    for (const t of u.topics) {
      if (t.code === state.topicCode) return { course, unit: u, topic: t };
    }
  }
  const u0 = course.units[0];
  return { course, unit: u0, topic: u0.topics[0] };
}

/* ================================================================
 * CURRICULUM SIDEBAR TREE
 * ================================================================ */
function renderSidebar() {
  const course = CURRICULUM[state.courseId];
  const q = state.searchQuery.trim().toLowerCase();
  elTree.innerHTML = '';

  course.units.forEach((unit) => {
    const filteredTopics = q
      ? unit.topics.filter((t) =>
          t.title.toLowerCase().includes(q) ||
          t.code.toLowerCase().includes(q) ||
          unit.title.toLowerCase().includes(q) ||
          t.sim.toLowerCase().includes(q)
        )
      : unit.topics;

    if (q && filteredTopics.length === 0) return;

    const group = document.createElement('div');
    group.className = 'unit-group';
    if (!q && unit.id !== state.unitId) {
      // Keep active unit expanded; others expanded by default only if searching, else collapsed for clean scan
      group.classList.add('collapsed');
    }

    const header = document.createElement('button');
    header.className = 'unit-header';
    header.innerHTML = `
      <span>${unit.number}: ${unit.title}</span>
      <span class="unit-weight">${unit.weight}</span>
    `;
    header.addEventListener('click', () => group.classList.toggle('collapsed'));

    const list = document.createElement('div');
    list.className = 'unit-topics';

    filteredTopics.forEach((topic) => {
      const btn = document.createElement('button');
      const isActive = topic.code === state.topicCode && unit.id === state.unitId;
      btn.className = `topic-item ${state.courseId === 'macro' ? 'macro' : ''} ${isActive ? 'active' : ''}`;
      btn.innerHTML = `<span class="topic-code">${topic.code}</span><span>${topic.title}</span>`;
      btn.addEventListener('click', () => selectTopic(state.courseId, unit.id, topic.code));
      list.appendChild(btn);
    });

    group.appendChild(header);
    group.appendChild(list);
    elTree.appendChild(group);
  });
}

function selectTopic(courseId, unitId, topicCode) {
  state.courseId = courseId;
  state.unitId = unitId;
  state.topicCode = topicCode;

  const { course, unit, topic } = getActiveTopic();
  const sim = ALL_SIMS[topic.sim];
  state.simId = sim.id;
  state.simState = { ...sim.defaultState, ...(topic.preset || {}) };
  state.customLabels = { ...sim.defaultLabels };

  // Update breadcrumbs
  elCrumbCourse.textContent = course.name;
  elCrumbCourse.className = `badge badge-course ${courseId === 'macro' ? 'macro' : ''}`;
  elCrumbUnit.textContent = `${unit.number}: ${unit.title}`;
  elCrumbTopic.textContent = `${topic.code} ${topic.title}`;

  // If in standalone whiteboard mode, switch back to simulate so user sees selected topic
  if (state.mode === 'whiteboard') setWorkspaceMode('sim');

  renderSidebar();
  renderControlsPanel();
  renderActiveSim();
}

/* ================================================================
 * SIMULATOR RENDERING & CONTROLS
 * ================================================================ */
function setSimState(patch) {
  state.simState = { ...state.simState, ...patch };
  renderControlsPanel();
  renderActiveSim();
}

function renderActiveSim() {
  const sim = ALL_SIMS[state.simId];
  if (!sim) return;
  const metrics = sim.render(elSimContainer, state.simState, state.customLabels, setSimState) || [];

  elMetricsBar.innerHTML = metrics.map((m) => `
    <div class="metric-chip">
      <span class="metric-label">${m.label}</span>
      <span class="metric-value ${m.tone || ''}">${m.value}</span>
    </div>
  `).join('');

  whiteboard.resize();
}

function renderControlsPanel() {
  const sim = ALL_SIMS[state.simId];
  const { topic } = getActiveTopic();
  if (!sim) return;

  // Presets
  elPresets.innerHTML = '';
  (sim.presets || []).forEach((preset) => {
    const btn = document.createElement('button');
    btn.className = 'preset-btn';
    btn.textContent = preset.name;
    btn.addEventListener('click', () => setSimState(preset.patch));
    elPresets.appendChild(btn);
  });

  // Controls
  elControls.innerHTML = '';
  (sim.controls || []).forEach((ctrl) => {
    const row = document.createElement('div');
    row.className = 'ctrl-row';

    if (ctrl.type === 'slider') {
      const val = state.simState[ctrl.key];
      row.innerHTML = `
        <div class="ctrl-top">
          <span>${ctrl.label}</span>
          <span class="ctrl-val">${val}</span>
        </div>
        <div class="ctrl-slider-wrap">
          <button class="ctrl-step-btn" data-dir="-1" aria-label="Decrease">−</button>
          <input type="range" min="${ctrl.min}" max="${ctrl.max}" step="${ctrl.step}" value="${val}" />
          <button class="ctrl-step-btn" data-dir="1" aria-label="Increase">+</button>
        </div>
      `;
      const input = row.querySelector('input');
      const valSpan = row.querySelector('.ctrl-val');
      const updateVal = (next) => {
        const clamped = Math.max(ctrl.min, Math.min(ctrl.max, Number(next)));
        const rounded = Math.round(clamped * 1000) / 1000;
        input.value = rounded;
        valSpan.textContent = rounded;
        state.simState[ctrl.key] = rounded;
        renderActiveSim();
      };
      input.addEventListener('input', (e) => updateVal(e.target.value));
      row.querySelectorAll('.ctrl-step-btn').forEach((b) => {
        b.addEventListener('click', () => updateVal(Number(state.simState[ctrl.key]) + Number(b.dataset.dir) * ctrl.step));
      });
    } else if (ctrl.type === 'toggle') {
      const checked = Boolean(state.simState[ctrl.key]);
      row.innerHTML = `
        <label class="ctrl-toggle">
          <span>${ctrl.label}</span>
          <input type="checkbox" ${checked ? 'checked' : ''} />
        </label>
      `;
      row.querySelector('input').addEventListener('change', (e) => {
        state.simState[ctrl.key] = e.target.checked;
        renderActiveSim();
      });
    } else if (ctrl.type === 'select') {
      const cur = state.simState[ctrl.key];
      row.innerHTML = `
        <div class="ctrl-top"><span>${ctrl.label}</span></div>
        <select class="ctrl-select">
          ${ctrl.options.map((o) => `<option value="${o.value}" ${o.value === cur ? 'selected' : ''}>${o.label}</option>`).join('')}
        </select>
      `;
      row.querySelector('select').addEventListener('change', (e) => {
        state.simState[ctrl.key] = e.target.value;
        renderActiveSim();
      });
    } else if (ctrl.type === 'action') {
      row.style.background = 'transparent';
      row.style.border = 'none';
      row.style.padding = '0';
      const btn = document.createElement('button');
      btn.className = 'ctrl-action-btn';
      btn.textContent = ctrl.label;
      btn.addEventListener('click', () => ctrl.onClick(state.simState, setSimState));
      row.appendChild(btn);
    }

    elControls.appendChild(row);
  });

  // Topic Notes & Formulas
  elNotes.innerHTML = `
    <div>${topic.notes}</div>
    ${(topic.formulas || []).map((f) => `<div class="formula-box">${f}</div>`).join('')}
  `;
}

/* ================================================================
 * WORKSPACE MODES (SIMULATE / ANNOTATE / WHITEBOARD)
 * ================================================================ */
function setWorkspaceMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
  const activeBtn = document.getElementById(`mode-${mode}`);
  if (activeBtn) activeBtn.classList.add('active');

  const showWbBar = mode === 'annotate' || mode === 'whiteboard';
  elWbToolbar.classList.toggle('hidden', !showWbBar);
  elWbBgGroup.classList.toggle('hidden', mode !== 'whiteboard');
  elSimContainer.style.visibility = mode === 'whiteboard' ? 'hidden' : 'visible';

  whiteboard.setMode(mode);
  whiteboard.resize();
}

/* ================================================================
 * CUSTOM LABEL EDITOR MODAL
 * ================================================================ */
function openLabelModal() {
  elLabelFields.innerHTML = '';
  for (const [key, val] of Object.entries(state.customLabels)) {
    const wrap = document.createElement('label');
    wrap.className = 'label-field';
    wrap.innerHTML = `
      <span>${key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}</span>
      <input type="text" data-lbl-key="${key}" value="${val}" />
    `;
    elLabelFields.appendChild(wrap);
  }
  elLabelModal.classList.remove('hidden');
}

function closeLabelModal() {
  elLabelModal.classList.add('hidden');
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

document.getElementById('mode-sim').addEventListener('click', () => setWorkspaceMode('sim'));
document.getElementById('mode-annotate').addEventListener('click', () => setWorkspaceMode('annotate'));
document.getElementById('mode-whiteboard').addEventListener('click', () => setWorkspaceMode('whiteboard'));

document.getElementById('btn-toggle-sidebar').addEventListener('click', () => {
  elSidebar.classList.toggle('collapsed');
  setTimeout(() => whiteboard.resize(), 220);
});

document.getElementById('btn-toggle-controls').addEventListener('click', () => {
  elControlsPanel.classList.toggle('collapsed');
  setTimeout(() => whiteboard.resize(), 220);
});

document.getElementById('btn-reset-sim').addEventListener('click', () => {
  const { topic } = getActiveTopic();
  const sim = ALL_SIMS[state.simId];
  state.simState = { ...sim.defaultState, ...(topic.preset || {}) };
  state.customLabels = { ...sim.defaultLabels };
  renderControlsPanel();
  renderActiveSim();
});

// Edit Labels Modal
document.getElementById('btn-edit-labels').addEventListener('click', openLabelModal);
document.getElementById('btn-close-label-modal').addEventListener('click', closeLabelModal);
document.getElementById('btn-reset-labels').addEventListener('click', () => {
  state.customLabels = { ...ALL_SIMS[state.simId].defaultLabels };
  openLabelModal();
  renderActiveSim();
});
document.getElementById('btn-apply-labels').addEventListener('click', () => {
  elLabelFields.querySelectorAll('input[data-lbl-key]').forEach((inp) => {
    state.customLabels[inp.dataset.lblKey] = inp.value;
  });
  closeLabelModal();
  renderActiveSim();
});

// Export PNG
document.getElementById('btn-export-png').addEventListener('click', () => {
  const filename = `ap-${state.courseId}-${state.topicCode}-${state.simId}.png`;
  whiteboard.exportPNG(elSimContainer, filename);
});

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
  renderActiveSim();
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

// Keyboard Shortcuts for Whiteboard Undo/Redo & Presentation Exit
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('presentation-mode')) {
    document.body.classList.remove('presentation-mode');
    btnExitPresent.classList.add('hidden');
    whiteboard.resize();
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && state.mode !== 'sim') {
    e.preventDefault();
    if (e.shiftKey) whiteboard.redo();
    else whiteboard.undo();
  }
});

window.addEventListener('resize', () => whiteboard.resize());

// Initialize App on AP Micro 2.6 (Market Equilibrium & Surplus)
selectTopic('micro', 'micro-u2', '2.6');
