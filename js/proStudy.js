/**
 * Econify Pro Study Hub — AI Econ Tutor Chatbot + Timed AP Exam + Concept Flashcards
 * Pro-only study suite wired cleanly into Econify without modifying simulator internals.
 */
import { escapeHtml } from './graphEngine.js';
import { AP_EXAM_QUESTIONS, AP_FLASHCARDS } from './studyBank.js';
import { getTutorWorkerUrl } from './billingConfig.js';

const CARD_STORAGE_KEY = 'econify_pro_flashcards_v1';

function readMasteredCards() {
  try {
    const raw = window.localStorage.getItem(CARD_STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveMasteredCards(set) {
  try {
    window.localStorage.setItem(CARD_STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // ignore private mode
  }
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
  const tabs = modal.querySelectorAll('.study-tab');
  const panels = modal.querySelectorAll('.study-panel');

  // Tutor DOM
  const elTutorContextPill = document.getElementById('tutor-context-pill');
  const cbTutorContext = document.getElementById('tutor-include-context');
  const elTutorMessages = document.getElementById('tutor-messages');
  const elTutorForm = document.getElementById('tutor-form');
  const elTutorInput = document.getElementById('tutor-input');
  const btnTutorSend = document.getElementById('btn-tutor-send');
  const btnTutorClear = document.getElementById('btn-tutor-clear');

  // Timed Exam DOM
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
  const elExamQuestion = document.getElementById('exam-question-text');
  const elExamChoices = document.getElementById('exam-choices');
  const elExamExplain = document.getElementById('exam-explain-box');
  const btnExamAskTutor = document.getElementById('btn-exam-ask-tutor');
  const btnExamNext = document.getElementById('btn-exam-next');
  const btnExamQuit = document.getElementById('btn-exam-quit');
  const elExamScoreBig = document.getElementById('exam-score-big');
  const elExamScoreSub = document.getElementById('exam-score-sub');
  const elExamUnitBreakdown = document.getElementById('exam-unit-breakdown');
  const btnExamRetry = document.getElementById('btn-exam-retry');

  // Flashcards DOM
  const selCardFilter = document.getElementById('flashcard-filter');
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

  // ---------------- TUTOR STATE ----------------
  let tutorHistory = [];
  let tutorBusy = false;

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
            <p>Ready to drill AP Micro or Macro! Ask me to quiz you on any unit, grade an FRQ explanation, or walk through the graph you currently have open.</p>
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

  btnTutorClear?.addEventListener('click', () => {
    tutorHistory = [];
    renderTutorMessages();
  });

  modal.querySelectorAll('[data-tutor-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompt = btn.dataset.tutorPrompt || '';
      sendTutorMessage(prompt);
    });
  });

  // ---------------- TIMED AP EXAM STATE ----------------
  let examQuestions = [];
  let examIdx = 0;
  let examAnswers = [];
  let examTimerSec = 0;
  let examTimerId = null;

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

  function renderExamQuestion() {
    const q = examQuestions[examIdx];
    if (!q) return;
    const chosen = examAnswers[examIdx];
    const answered = typeof chosen === 'number';

    if (elExamProgress) elExamProgress.textContent = `Question ${examIdx + 1} of ${examQuestions.length}`;
    if (elExamUnitBadge) elExamUnitBadge.textContent = `${q.unit} · ${q.topic}`;
    if (elExamQuestion) elExamQuestion.textContent = q.question;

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
      btnExamNext.textContent = examIdx >= examQuestions.length - 1 ? 'See Results →' : 'Next Question →';
    }
  }

  function finishExam() {
    stopExamTimer();
    let correct = 0;
    const byUnit = new Map();
    examQuestions.forEach((q, idx) => {
      const ok = examAnswers[idx] === q.answer;
      if (ok) correct++;
      const entry = byUnit.get(q.unit) || { unit: q.unit, right: 0, total: 0 };
      entry.total++;
      if (ok) entry.right++;
      byUnit.set(q.unit, entry);
    });

    const pct = examQuestions.length ? Math.round((correct / examQuestions.length) * 100) : 0;
    const apEstimate = pct >= 80 ? 'AP 5 Pace' : pct >= 65 ? 'AP 4 Pace' : pct >= 50 ? 'AP 3 Pace' : 'Keep Drilling';

    if (elExamScoreBig) elExamScoreBig.textContent = `${correct} / ${examQuestions.length} (${pct}%)`;
    if (elExamScoreSub) elExamScoreSub.textContent = `${apEstimate} · Breakdown by College Board CED Unit`;
    if (elExamUnitBreakdown) {
      elExamUnitBreakdown.innerHTML = [...byUnit.values()].map((u) => {
        const uPct = Math.round((u.right / u.total) * 100);
        return `
          <div class="exam-unit-row">
            <span class="exam-unit-name">${escapeHtml(u.unit)}</span>
            <div class="exam-unit-bar"><div class="exam-unit-fill" style="width:${uPct}%"></div></div>
            <span class="exam-unit-stat">${u.right}/${u.total}</span>
          </div>
        `;
      }).join('');
    }
    showExamView('results');
  }

  btnExamStart?.addEventListener('click', () => {
    const course = selExamCourse?.value || 'all';
    const count = Number(selExamCount?.value) || 10;
    const pool = course === 'all'
      ? AP_EXAM_QUESTIONS
      : AP_EXAM_QUESTIONS.filter((q) => q.course === course);
    examQuestions = shuffleArray(pool).slice(0, Math.min(count, pool.length));
    examIdx = 0;
    examAnswers = [];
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
          showToast('Time is up! Here is your AP score breakdown.');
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

  btnExamQuit?.addEventListener('click', () => {
    stopExamTimer();
    showExamView('setup');
  });

  btnExamRetry?.addEventListener('click', () => {
    stopExamTimer();
    showExamView('setup');
  });

  // ---------------- FLASHCARDS STATE ----------------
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

  // ---------------- TABS & MODAL CONTROL ----------------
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
    if (tabName === 'tutor') {
      updateTutorContextBadge();
      renderTutorMessages();
      setTimeout(() => elTutorInput?.focus(), 40);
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
    switchTab(initialTab);
    modal.classList.remove('hidden');
  }

  function closeStudyHub() {
    stopExamTimer();
    modal.classList.add('hidden');
  }

  btnClose?.addEventListener('click', closeStudyHub);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeStudyHub();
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

  renderTutorMessages();
  rebuildCardDeck();

  return { openStudyHub, closeStudyHub };
}
