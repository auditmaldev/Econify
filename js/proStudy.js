/**
 * Econify Pro Study Hub — Full-Page AI Econ Tutor + Timed AP Exam (with Saveable History) + 100 Concept Flashcards
 * Pro-only study suite wired cleanly into Econify without modifying simulator internals.
 */
import { escapeHtml } from './graphEngine.js';
import { AP_EXAM_QUESTIONS, AP_FLASHCARDS } from './studyBank.js';
import { getTutorWorkerUrl } from './billingConfig.js';

const CARD_STORAGE_KEY = 'econify_pro_flashcards_v1';
const TUTOR_SESSIONS_KEY = 'econify_pro_tutor_sessions_v1';
const EXAM_HISTORY_KEY = 'econify_pro_exam_history_v1';
const MAX_SAVED_CHATS = 40;
const MAX_SAVED_EXAMS = 40;

function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, val) {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore private mode / quota errors
  }
}

function readMasteredCards() {
  const arr = readJsonStorage(CARD_STORAGE_KEY, []);
  return new Set(Array.isArray(arr) ? arr : []);
}

function saveMasteredCards(set) {
  writeJsonStorage(CARD_STORAGE_KEY, [...set]);
}

function formatShortDate(ts) {
  try {
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
      ' · ' +
      d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

function makeId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function formatTutorMarkdown(rawText) {
  const safe = escapeHtml(String(rawText || '').trim());
  const lines = safe.split('\n');
  let html = '';
  let inList = false;

  const formatInline = (str) => str
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      continue;
    }
    if (/^[-*•]\s+/.test(trimmed)) {
      if (!inList) {
        html += '<ul>';
        inList = true;
      }
      html += `<li>${formatInline(trimmed.replace(/^[-*•]\s+/, ''))}</li>`;
    } else if (/^\d+\.\s+/.test(trimmed)) {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      html += `<p class="tutor-step">${formatInline(trimmed)}</p>`;
    } else {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      html += `<p>${formatInline(trimmed)}</p>`;
    }
  }
  if (inList) html += '</ul>';
  return html || '<p></p>';
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function initProStudy({
  isProUser,
  requireProFeature,
  getAccessToken,
  getLiveSimContext,
  showToast
}) {
  const modal = document.getElementById('pro-study-modal');
  if (!modal) return { openStudyHub: () => {}, closeStudyHub: () => {} };

  const btnClose = document.getElementById('btn-close-pro-study');
  const btnExpand = document.getElementById('btn-expand-pro-study');
  const tabs = modal.querySelectorAll('.study-tab');
  const panels = modal.querySelectorAll('.study-panel');

  // Tutor DOM
  const elTutorSidebar = document.getElementById('tutor-history-sidebar');
  const elTutorHistoryList = document.getElementById('tutor-history-list');
  const btnTutorNewChat = document.getElementById('btn-tutor-new-chat');
  const btnTutorHistoryToggle = document.getElementById('btn-tutor-history-toggle');
  const elTutorContextPill = document.getElementById('tutor-context-pill');
  const cbTutorContext = document.getElementById('tutor-include-context');
  const elTutorMessages = document.getElementById('tutor-messages');
  const elTutorForm = document.getElementById('tutor-form');
  const elTutorInput = document.getElementById('tutor-input');
  const btnTutorSend = document.getElementById('btn-tutor-send');
  const btnTutorClear = document.getElementById('btn-tutor-clear');

  // Timed Exam DOM
  const elExamSidebar = document.getElementById('exam-history-sidebar');
  const elExamHistoryList = document.getElementById('exam-history-list');
  const btnExamNew = document.getElementById('btn-exam-new');
  const btnExamHistoryToggle = document.getElementById('btn-exam-history-toggle');
  const elExamSetup = document.getElementById('exam-setup-view');
  const elExamActive = document.getElementById('exam-active-view');
  const elExamResults = document.getElementById('exam-results-view');
  const selExamCourse = document.getElementById('exam-course-select');
  const selExamCount = document.getElementById('exam-count-select');
  const cbExamTimer = document.getElementById('exam-timer-toggle');
  const btnExamStart = document.getElementById('btn-exam-start');
  const elExamProgress = document.getElementById('exam-progress-text');
  const elExamTimer = document.getElementById('exam-timer-badge');
  const elExamUnitBadge = document.getElementById('exam-unit-badge');
  const elExamQNav = document.getElementById('exam-q-nav');
  const elExamQuestion = document.getElementById('exam-question-text');
  const elExamChoices = document.getElementById('exam-choices');
  const elExamExplain = document.getElementById('exam-explain-box');
  const btnExamAskTutor = document.getElementById('btn-exam-ask-tutor');
  const btnExamNext = document.getElementById('btn-exam-next');
  const btnExamQuit = document.getElementById('btn-exam-quit');
  const elExamScoreBig = document.getElementById('exam-score-big');
  const elExamScoreSub = document.getElementById('exam-score-sub');
  const elExamUnitBreakdown = document.getElementById('exam-unit-breakdown');
  const elExamReviewList = document.getElementById('exam-review-list');
  const btnExamRetry = document.getElementById('btn-exam-retry');

  // Flashcards DOM
  const selCardFilter = document.getElementById('flashcard-filter');
  const btnCardShuffle = document.getElementById('btn-card-shuffle');
  const elCardCounter = document.getElementById('flashcard-counter');
  const elCardMastery = document.getElementById('flashcard-mastery');
  const elFlashcard = document.getElementById('flashcard-card');
  const elCardUnit = document.getElementById('flashcard-unit');
  const elCardFront = document.getElementById('flashcard-front-text');
  const elCardBack = document.getElementById('flashcard-back-text');
  const elCardFormula = document.getElementById('flashcard-formula');
  const btnCardPrev = document.getElementById('btn-card-prev');
  const btnCardFlip = document.getElementById('btn-card-flip');
  const btnCardReview = document.getElementById('btn-card-review');
  const btnCardKnow = document.getElementById('btn-card-know');
  const btnCardNext = document.getElementById('btn-card-next');

  let activeTab = 'tutor';
  let isFullPage = true;

  function setFullPageMode(next) {
    isFullPage = Boolean(next);
    modal.classList.toggle('is-fullpage', isFullPage);
    if (btnExpand) {
      btnExpand.textContent = isFullPage ? 'Compact Modal' : 'Full Page ⤢';
      btnExpand.title = isFullPage ? 'Switch to compact modal view' : 'Expand to full-page workspace';
    }
  }

  btnExpand?.addEventListener('click', () => {
    setFullPageMode(!isFullPage);
  });

  // ---------------- TUTOR SAVEABLE HISTORY STATE ----------------
  let tutorSessions = readJsonStorage(TUTOR_SESSIONS_KEY, []);
  if (!Array.isArray(tutorSessions)) tutorSessions = [];
  let activeTutorSessionId = null;
  let tutorHistory = [];
  let tutorBusy = false;

  function persistTutorSessions() {
    writeJsonStorage(TUTOR_SESSIONS_KEY, tutorSessions.slice(0, MAX_SAVED_CHATS));
  }

  function syncActiveTutorSession() {
    if (!tutorHistory.length) return;
    const now = Date.now();
    const firstUserMsg = tutorHistory.find((m) => m.role === 'user')?.text || 'AI Tutor Chat';
    const cleanTitle = firstUserMsg.replace(/\s+/g, ' ').trim().slice(0, 48);
    const ctx = getLiveSimContext();
    const modelTag = ctx?.inWorkspace && ctx?.title ? ctx.title : 'AP Econ';

    let session = tutorSessions.find((s) => s.id === activeTutorSessionId);
    if (!session) {
      activeTutorSessionId = makeId('chat');
      session = {
        id: activeTutorSessionId,
        title: cleanTitle,
        modelTag,
        updatedAt: now,
        messages: [...tutorHistory]
      };
      tutorSessions.unshift(session);
    } else {
      session.updatedAt = now;
      session.messages = [...tutorHistory];
      if (!session.title) session.title = cleanTitle;
      tutorSessions = [session, ...tutorSessions.filter((s) => s.id !== session.id)];
    }
    if (tutorSessions.length > MAX_SAVED_CHATS) {
      tutorSessions = tutorSessions.slice(0, MAX_SAVED_CHATS);
    }
    persistTutorSessions();
    renderTutorHistorySidebar();
  }

  function renderTutorHistorySidebar() {
    if (!elTutorHistoryList) return;
    if (!tutorSessions.length) {
      elTutorHistoryList.innerHTML = '<div class="study-history-empty">No saved chats yet. Start asking questions and your conversations will save here automatically.</div>';
      return;
    }

    elTutorHistoryList.innerHTML = tutorSessions.map((s) => {
      const active = s.id === activeTutorSessionId;
      const msgCount = Array.isArray(s.messages) ? s.messages.length : 0;
      return `
        <div class="study-history-item ${active ? 'active' : ''}" data-tutor-session="${escapeHtml(s.id)}">
          <button type="button" class="study-history-pick" data-pick-tutor="${escapeHtml(s.id)}">
            <span class="study-history-item-title">${escapeHtml(s.title || 'AI Tutor Chat')}</span>
            <span class="study-history-item-meta">${escapeHtml(formatShortDate(s.updatedAt))} · ${msgCount} msg${msgCount === 1 ? '' : 's'}</span>
          </button>
          <button type="button" class="study-history-del" data-del-tutor="${escapeHtml(s.id)}" title="Delete chat" aria-label="Delete chat">✕</button>
        </div>
      `;
    }).join('');

    elTutorHistoryList.querySelectorAll('[data-pick-tutor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.pickTutor;
        const found = tutorSessions.find((s) => s.id === id);
        if (!found) return;
        activeTutorSessionId = found.id;
        tutorHistory = Array.isArray(found.messages) ? [...found.messages] : [];
        elTutorSidebar?.classList.remove('is-mobile-open');
        renderTutorHistorySidebar();
        renderTutorMessages();
      });
    });

    elTutorHistoryList.querySelectorAll('[data-del-tutor]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.delTutor;
        tutorSessions = tutorSessions.filter((s) => s.id !== id);
        persistTutorSessions();
        if (activeTutorSessionId === id) {
          activeTutorSessionId = null;
          tutorHistory = [];
          renderTutorMessages();
        }
        renderTutorHistorySidebar();
      });
    });
  }

  function startNewTutorChat() {
    activeTutorSessionId = null;
    tutorHistory = [];
    elTutorSidebar?.classList.remove('is-mobile-open');
    renderTutorHistorySidebar();
    renderTutorMessages();
    elTutorInput?.focus();
  }

  btnTutorNewChat?.addEventListener('click', startNewTutorChat);
  btnTutorClear?.addEventListener('click', startNewTutorChat);
  btnTutorHistoryToggle?.addEventListener('click', () => {
    const open = elTutorSidebar?.classList.toggle('is-mobile-open');
    btnTutorHistoryToggle.setAttribute('aria-expanded', String(Boolean(open)));
  });

  function updateTutorContextBadge() {
    if (!elTutorContextPill) return;
    const ctx = getLiveSimContext();
    if (ctx && ctx.inWorkspace && ctx.title) {
      elTutorContextPill.textContent = `Graph: ${ctx.title}`;
    } else {
      elTutorContextPill.textContent = 'General AP Micro & Macro';
    }
  }

  function renderTutorMessages() {
    if (!elTutorMessages) return;
    if (!tutorHistory.length) {
      elTutorMessages.innerHTML = `
        <div class="tutor-msg is-assistant">
          <div class="tutor-msg-role">Econify AI Tutor · Pro</div>
          <div class="tutor-msg-body">
            <p>Ready to drill AP Micro or Macro! Ask me to quiz you on any unit, grade an FRQ explanation, or walk through the graph you currently have open. Every conversation saves automatically to your sidebar.</p>
          </div>
        </div>
      `;
      return;
    }

    elTutorMessages.innerHTML = tutorHistory.map((msg) => `
      <div class="tutor-msg ${msg.role === 'user' ? 'is-user' : 'is-assistant'}${msg.isError ? ' is-error' : ''}">
        <div class="tutor-msg-role">${msg.role === 'user' ? 'You' : 'Econify AI Tutor'}</div>
        <div class="tutor-msg-body">${formatTutorMarkdown(msg.text)}</div>
      </div>
    `).join('');

    if (tutorBusy) {
      elTutorMessages.innerHTML += `
        <div class="tutor-msg is-assistant is-typing">
          <div class="tutor-msg-role">Econify AI Tutor</div>
          <div class="tutor-msg-body"><span class="tutor-dots">Thinking</span></div>
        </div>
      `;
    }
    elTutorMessages.scrollTop = elTutorMessages.scrollHeight;
  }

  async function sendTutorMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text || tutorBusy) return;

    const workerUrl = getTutorWorkerUrl();
    if (!workerUrl) {
      showToast('AI Tutor endpoint is not configured in js/billingConfig.js.');
      return;
    }

    tutorHistory.push({ role: 'user', text });
    syncActiveTutorSession();
    tutorBusy = true;
    if (elTutorInput) elTutorInput.value = '';
    if (btnTutorSend) btnTutorSend.disabled = true;
    renderTutorMessages();

    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error('Please sign in to your Econify Pro account to use the AI Tutor.');
      }
      const includeContext = cbTutorContext ? cbTutorContext.checked : true;
      const simContext = includeContext ? getLiveSimContext() : null;

      const payloadMessages = tutorHistory
        .filter((m) => !m.isError)
        .slice(-12)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch(workerUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          messages: payloadMessages,
          simContext
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Tutor request failed (${res.status})`);
      }
      const reply = String(data.reply || '').trim() || 'I did not receive a response. Try asking again.';
      tutorHistory.push({ role: 'assistant', text: reply });
      syncActiveTutorSession();
    } catch (err) {
      tutorHistory.push({
        role: 'assistant',
        isError: true,
        text: err.message || 'Could not reach the Econify AI Tutor right now.'
      });
    } finally {
      tutorBusy = false;
      if (btnTutorSend) btnTutorSend.disabled = false;
      renderTutorMessages();
      elTutorInput?.focus();
    }
  }

  elTutorForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    sendTutorMessage(elTutorInput?.value || '');
  });

  modal.querySelectorAll('[data-tutor-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompt = btn.dataset.tutorPrompt || '';
      sendTutorMessage(prompt);
    });
  });

  // ---------------- TIMED AP EXAM & SAVEABLE HISTORY STATE ----------------
  let examHistory = readJsonStorage(EXAM_HISTORY_KEY, []);
  if (!Array.isArray(examHistory)) examHistory = [];
  let activeExamRecordId = null;

  let examQuestions = [];
  let examIdx = 0;
  let examAnswers = [];
  let examCourseChoice = 'all';
  let examStartedAt = 0;
  let examTimerSec = 0;
  let examTimerId = null;

  function persistExamHistory() {
    writeJsonStorage(EXAM_HISTORY_KEY, examHistory.slice(0, MAX_SAVED_EXAMS));
  }

  function stopExamTimer() {
    if (examTimerId !== null) {
      clearInterval(examTimerId);
      examTimerId = null;
    }
  }

  function showExamView(view) {
    elExamSetup?.classList.toggle('hidden', view !== 'setup');
    elExamActive?.classList.toggle('hidden', view !== 'active');
    elExamResults?.classList.toggle('hidden', view !== 'results');
  }

  function renderExamHistorySidebar() {
    if (!elExamHistoryList) return;
    if (!examHistory.length) {
      elExamHistoryList.innerHTML = '<div class="study-history-empty">No completed exams yet. Finish a timed exam to save your score breakdown and review every question here.</div>';
      return;
    }

    elExamHistoryList.innerHTML = examHistory.map((rec) => {
      const active = rec.id === activeExamRecordId;
      const courseLabel = rec.course === 'micro' ? 'AP Micro' : rec.course === 'macro' ? 'AP Macro' : 'Micro + Macro';
      return `
        <div class="study-history-item ${active ? 'active' : ''}">
          <button type="button" class="study-history-pick" data-pick-exam="${escapeHtml(rec.id)}">
            <span class="study-history-item-title">${rec.correct}/${rec.total} (${rec.pct}%) · ${escapeHtml(courseLabel)}</span>
            <span class="study-history-item-meta">${escapeHtml(rec.apEstimate)} · ${escapeHtml(formatShortDate(rec.completedAt))}</span>
          </button>
          <button type="button" class="study-history-del" data-del-exam="${escapeHtml(rec.id)}" title="Delete exam attempt" aria-label="Delete exam attempt">✕</button>
        </div>
      `;
    }).join('');

    elExamHistoryList.querySelectorAll('[data-pick-exam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rec = examHistory.find((r) => r.id === btn.dataset.pickExam);
        if (!rec) return;
        stopExamTimer();
        activeExamRecordId = rec.id;
        elExamSidebar?.classList.remove('is-mobile-open');
        renderExamHistorySidebar();
        renderExamResultsRecord(rec);
      });
    });

    elExamHistoryList.querySelectorAll('[data-del-exam]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.delExam;
        examHistory = examHistory.filter((r) => r.id !== id);
        persistExamHistory();
        if (activeExamRecordId === id) {
          activeExamRecordId = null;
          showExamView('setup');
        }
        renderExamHistorySidebar();
      });
    });
  }

  function renderExamResultsRecord(rec) {
    if (elExamScoreBig) elExamScoreBig.textContent = `${rec.correct} / ${rec.total} (${rec.pct}%)`;
    const durationText = rec.durationSec ? ` · ${formatTimer(rec.durationSec)}` : '';
    if (elExamScoreSub) {
      elExamScoreSub.textContent = `${rec.apEstimate}${durationText} · ${formatShortDate(rec.completedAt)}`;
    }
    if (elExamUnitBreakdown) {
      elExamUnitBreakdown.innerHTML = (rec.byUnit || []).map((u) => {
        const uPct = u.total ? Math.round((u.right / u.total) * 100) : 0;
        return `
          <div class="exam-unit-row">
            <span class="exam-unit-name">${escapeHtml(u.unit)}</span>
            <div class="exam-unit-bar"><div class="exam-unit-fill" style="width:${uPct}%"></div></div>
            <span class="exam-unit-stat">${u.right}/${u.total}</span>
          </div>
        `;
      }).join('');
    }
    if (elExamReviewList) {
      const letters = ['A', 'B', 'C', 'D'];
      const items = rec.items || [];
      elExamReviewList.innerHTML = items.length
        ? `<h4 class="exam-review-heading">Question-by-Question Review</h4>` + items.map((it, idx) => {
          const ok = it.chosen === it.answer;
          const chosenText = typeof it.chosen === 'number' && it.choices?.[it.chosen]
            ? `${letters[it.chosen]}. ${it.choices[it.chosen]}`
            : 'Unanswered';
          const correctText = it.choices?.[it.answer]
            ? `${letters[it.answer]}. ${it.choices[it.answer]}`
            : '';
          return `
            <div class="exam-review-item ${ok ? 'is-pass' : 'is-fail'}">
              <div class="exam-review-top">
                <span class="exam-review-num">Q${idx + 1} · ${escapeHtml(it.unit)} · ${escapeHtml(it.topic)}</span>
                <span class="exam-review-status">${ok ? '✓ Correct' : '✕ Missed'}</span>
              </div>
              <div class="exam-review-q">${escapeHtml(it.question)}</div>
              <div class="exam-review-ans">
                <span><strong>Your answer:</strong> ${escapeHtml(chosenText)}</span>
                ${ok ? '' : `<span><strong>Correct answer:</strong> ${escapeHtml(correctText)}</span>`}
              </div>
              <p class="exam-review-exp">${escapeHtml(it.explanation || '')}</p>
              <button type="button" class="mini-btn exam-review-tutor-btn" data-review-ask="${idx}">Ask AI Tutor About Q${idx + 1}</button>
            </div>
          `;
        }).join('')
        : '';

      elExamReviewList.querySelectorAll('[data-review-ask]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const it = items[Number(btn.dataset.reviewAsk)];
          if (!it) return;
          switchTab('tutor');
          sendTutorMessage(`Explain this AP Economics question step-by-step and why the correct answer is "${it.choices[it.answer]}":\n\n"${it.question}"`);
        });
      });
    }
    showExamView('results');
  }

  function renderExamQuestion() {
    const q = examQuestions[examIdx];
    if (!q) return;
    const chosen = examAnswers[examIdx];
    const answered = typeof chosen === 'number';

    if (elExamProgress) elExamProgress.textContent = `Question ${examIdx + 1} of ${examQuestions.length}`;
    if (elExamUnitBadge) elExamUnitBadge.textContent = `${q.unit} · ${q.topic}`;
    if (elExamQuestion) elExamQuestion.textContent = q.question;

    if (elExamQNav) {
      elExamQNav.innerHTML = examQuestions.map((item, idx) => {
        const ans = examAnswers[idx];
        let cls = 'exam-q-pip';
        if (idx === examIdx) cls += ' is-current';
        if (typeof ans === 'number') {
          cls += ans === item.answer ? ' is-right' : ' is-wrong';
        }
        return `<button type="button" class="${cls}" data-jump-q="${idx}" title="Question ${idx + 1}">${idx + 1}</button>`;
      }).join('');
      elExamQNav.querySelectorAll('[data-jump-q]').forEach((btn) => {
        btn.addEventListener('click', () => {
          examIdx = Number(btn.dataset.jumpQ);
          renderExamQuestion();
        });
      });
    }

    if (elExamChoices) {
      const letters = ['A', 'B', 'C', 'D'];
      elExamChoices.innerHTML = q.choices.map((choice, idx) => {
        let cls = 'exam-choice-btn';
        if (answered) {
          if (idx === q.answer) cls += ' is-correct';
          else if (idx === chosen) cls += ' is-wrong';
        }
        return `
          <button type="button" class="${cls}" data-choice-idx="${idx}" ${answered ? 'disabled' : ''}>
            <span class="exam-choice-letter">${letters[idx]}</span>
            <span>${escapeHtml(choice)}</span>
          </button>
        `;
      }).join('');

      if (!answered) {
        elExamChoices.querySelectorAll('[data-choice-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            examAnswers[examIdx] = Number(btn.dataset.choiceIdx);
            renderExamQuestion();
          });
        });
      }
    }

    if (elExamExplain) {
      if (answered) {
        const isCorrect = chosen === q.answer;
        elExamExplain.className = `exam-explain-box ${isCorrect ? 'is-pass' : 'is-fail'}`;
        elExamExplain.innerHTML = `<strong>${isCorrect ? 'Correct!' : 'Not quite.'}</strong> ${escapeHtml(q.explanation)}`;
        elExamExplain.classList.remove('hidden');
      } else {
        elExamExplain.classList.add('hidden');
      }
    }

    btnExamAskTutor?.classList.toggle('hidden', !answered);
    if (btnExamNext) {
      btnExamNext.classList.toggle('hidden', !answered);
      btnExamNext.textContent = examIdx >= examQuestions.length - 1 ? 'Finish & Save Results →' : 'Next Question →';
    }
  }

  function finishExam() {
    stopExamTimer();
    let correct = 0;
    const byUnit = new Map();
    const items = examQuestions.map((q, idx) => {
      const chosen = typeof examAnswers[idx] === 'number' ? examAnswers[idx] : null;
      const ok = chosen === q.answer;
      if (ok) correct++;
      const entry = byUnit.get(q.unit) || { unit: q.unit, right: 0, total: 0 };
      entry.total++;
      if (ok) entry.right++;
      byUnit.set(q.unit, entry);
      return {
        id: q.id,
        unit: q.unit,
        topic: q.topic,
        question: q.question,
        choices: q.choices,
        answer: q.answer,
        chosen,
        explanation: q.explanation
      };
    });

    const total = examQuestions.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const apEstimate = pct >= 80 ? 'AP 5 Pace' : pct >= 65 ? 'AP 4 Pace' : pct >= 50 ? 'AP 3 Pace' : 'Keep Drilling';
    const durationSec = examStartedAt ? Math.max(1, Math.round((Date.now() - examStartedAt) / 1000)) : 0;

    const record = {
      id: makeId('exam'),
      completedAt: Date.now(),
      course: examCourseChoice,
      correct,
      total,
      pct,
      apEstimate,
      durationSec,
      byUnit: [...byUnit.values()],
      items
    };

    examHistory.unshift(record);
    if (examHistory.length > MAX_SAVED_EXAMS) examHistory = examHistory.slice(0, MAX_SAVED_EXAMS);
    activeExamRecordId = record.id;
    persistExamHistory();
    renderExamHistorySidebar();
    renderExamResultsRecord(record);
    showToast('Exam saved to your history!');
  }

  btnExamStart?.addEventListener('click', () => {
    examCourseChoice = selExamCourse?.value || 'all';
    const count = Number(selExamCount?.value) || 10;
    const pool = examCourseChoice === 'all'
      ? AP_EXAM_QUESTIONS
      : AP_EXAM_QUESTIONS.filter((q) => q.course === examCourseChoice);
    examQuestions = shuffleArray(pool).slice(0, Math.min(count, pool.length));
    examIdx = 0;
    examAnswers = [];
    examStartedAt = Date.now();
    activeExamRecordId = null;
    renderExamHistorySidebar();
    stopExamTimer();

    if (cbExamTimer?.checked) {
      examTimerSec = examQuestions.length * 70;
      if (elExamTimer) {
        elExamTimer.textContent = formatTimer(examTimerSec);
        elExamTimer.classList.remove('hidden');
      }
      examTimerId = setInterval(() => {
        examTimerSec--;
        if (elExamTimer) elExamTimer.textContent = formatTimer(examTimerSec);
        if (examTimerSec <= 0) {
          finishExam();
          showToast('Time is up! Your exam was saved to history.');
        }
      }, 1000);
    } else {
      elExamTimer?.classList.add('hidden');
    }

    showExamView('active');
    renderExamQuestion();
  });

  btnExamNext?.addEventListener('click', () => {
    if (examIdx + 1 < examQuestions.length) {
      examIdx++;
      renderExamQuestion();
    } else {
      finishExam();
    }
  });

  btnExamAskTutor?.addEventListener('click', () => {
    const q = examQuestions[examIdx];
    if (!q) return;
    switchTab('tutor');
    sendTutorMessage(`Explain this AP Economics question step-by-step and why the correct answer is "${q.choices[q.answer]}":\n\n"${q.question}"`);
  });

  const resetToExamSetup = () => {
    stopExamTimer();
    activeExamRecordId = null;
    elExamSidebar?.classList.remove('is-mobile-open');
    renderExamHistorySidebar();
    showExamView('setup');
  };

  btnExamQuit?.addEventListener('click', resetToExamSetup);
  btnExamRetry?.addEventListener('click', resetToExamSetup);
  btnExamNew?.addEventListener('click', resetToExamSetup);
  btnExamHistoryToggle?.addEventListener('click', () => {
    const open = elExamSidebar?.classList.toggle('is-mobile-open');
    btnExamHistoryToggle.setAttribute('aria-expanded', String(Boolean(open)));
  });

  // ---------------- FLASHCARDS STATE (100 CARDS) ----------------
  let masteredSet = readMasteredCards();
  let cardDeck = [...AP_FLASHCARDS];
  let cardIdx = 0;
  let cardFlipped = false;

  function rebuildCardDeck() {
    const mode = selCardFilter?.value || 'all';
    if (mode === 'micro') cardDeck = AP_FLASHCARDS.filter((c) => c.course === 'micro');
    else if (mode === 'macro') cardDeck = AP_FLASHCARDS.filter((c) => c.course === 'macro');
    else if (mode === 'review') cardDeck = AP_FLASHCARDS.filter((c) => !masteredSet.has(c.id));
    else cardDeck = [...AP_FLASHCARDS];

    if (!cardDeck.length) cardDeck = [...AP_FLASHCARDS];
    if (cardIdx >= cardDeck.length) cardIdx = 0;
    cardFlipped = false;
    renderFlashcard();
  }

  function renderFlashcard() {
    const card = cardDeck[cardIdx];
    if (!card) return;
    const isMastered = masteredSet.has(card.id);
    if (elCardCounter) elCardCounter.textContent = `Card ${cardIdx + 1} / ${cardDeck.length}`;
    if (elCardMastery) elCardMastery.textContent = `${masteredSet.size} / ${AP_FLASHCARDS.length} Mastered`;
    if (elCardUnit) elCardUnit.textContent = `${card.unit}${isMastered ? ' · Mastered ✓' : ''}`;
    if (elCardFront) elCardFront.textContent = card.front;
    if (elCardBack) elCardBack.textContent = card.back;
    if (elCardFormula) elCardFormula.textContent = card.formula || '';
    elFlashcard?.classList.toggle('is-flipped', cardFlipped);
    elFlashcard?.classList.toggle('is-mastered', isMastered);
  }

  selCardFilter?.addEventListener('change', () => {
    cardIdx = 0;
    rebuildCardDeck();
  });

  btnCardShuffle?.addEventListener('click', () => {
    cardDeck = shuffleArray(cardDeck);
    cardIdx = 0;
    cardFlipped = false;
    renderFlashcard();
    showToast(`Shuffled ${cardDeck.length} flashcards.`);
  });

  const flipCard = () => {
    cardFlipped = !cardFlipped;
    elFlashcard?.classList.toggle('is-flipped', cardFlipped);
  };

  elFlashcard?.addEventListener('click', flipCard);
  btnCardFlip?.addEventListener('click', flipCard);

  btnCardPrev?.addEventListener('click', () => {
    cardIdx = (cardIdx - 1 + cardDeck.length) % cardDeck.length;
    cardFlipped = false;
    renderFlashcard();
  });

  btnCardNext?.addEventListener('click', () => {
    cardIdx = (cardIdx + 1) % cardDeck.length;
    cardFlipped = false;
    renderFlashcard();
  });

  btnCardKnow?.addEventListener('click', () => {
    const card = cardDeck[cardIdx];
    if (!card) return;
    masteredSet.add(card.id);
    saveMasteredCards(masteredSet);
    if (selCardFilter?.value === 'review') {
      rebuildCardDeck();
    } else {
      cardIdx = (cardIdx + 1) % cardDeck.length;
      cardFlipped = false;
      renderFlashcard();
    }
  });

  btnCardReview?.addEventListener('click', () => {
    const card = cardDeck[cardIdx];
    if (!card) return;
    masteredSet.delete(card.id);
    saveMasteredCards(masteredSet);
    cardIdx = (cardIdx + 1) % cardDeck.length;
    cardFlipped = false;
    renderFlashcard();
  });

  // ---------------- TABS & FULL-PAGE / MODAL CONTROL ----------------
  function switchTab(tabName) {
    activeTab = tabName;
    tabs.forEach((t) => {
      const on = t.dataset.studyTab === tabName;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    panels.forEach((p) => {
      p.classList.toggle('hidden', p.dataset.studyPanel !== tabName);
    });
    // AI Econ Tutor and Timed AP Exam automatically expand to full-size pages
    if (tabName === 'tutor' || tabName === 'exam') {
      setFullPageMode(true);
    }
    if (tabName === 'tutor') {
      updateTutorContextBadge();
      renderTutorHistorySidebar();
      renderTutorMessages();
      setTimeout(() => elTutorInput?.focus(), 40);
    } else if (tabName === 'exam') {
      renderExamHistorySidebar();
    } else if (tabName === 'cards') {
      rebuildCardDeck();
    }
  }

  tabs.forEach((t) => {
    t.addEventListener('click', () => switchTab(t.dataset.studyTab || 'tutor'));
  });

  function openStudyHub(initialTab = 'tutor') {
    if (!requireProFeature('Pro Study Hub & AI Econ Tutor')) return;
    updateTutorContextBadge();
    setFullPageMode(initialTab === 'tutor' || initialTab === 'exam');
    switchTab(initialTab);
    modal.classList.remove('hidden');
  }

  function closeStudyHub() {
    stopExamTimer();
    modal.classList.add('hidden');
  }

  btnClose?.addEventListener('click', closeStudyHub);
  modal.addEventListener('click', (e) => {
    if (e.target === modal && !isFullPage) closeStudyHub();
  });

  // Keyboard shortcuts for Flashcards tab when modal is open
  window.addEventListener('keydown', (e) => {
    if (modal.classList.contains('hidden') || activeTab !== 'cards') return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.code === 'Space') {
      e.preventDefault();
      flipCard();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      btnCardNext?.click();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      btnCardPrev?.click();
    }
  });

  renderTutorHistorySidebar();
  renderTutorMessages();
  renderExamHistorySidebar();
  rebuildCardDeck();

  return { openStudyHub, closeStudyHub };
}
