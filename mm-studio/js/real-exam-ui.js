/* ==========================================================================
   Math Modelling Visual Studio — Fullscreen CBT Real Exam Mode (CO2011)
   + Persistent Flag & Archive Store (window.ExamFlags)
   Simulates authentic HCMUT BKEL / CBT Final Exams:
   - Official HCMUT papers (HK241, HK201/192, HK233/231/213/191/182, Rev 30, Quiz 3–4, Slide)
   - 2 Gemini-authored HK261 Mock Finals (2 × 25 = 50 MCQ)
   - Strictly ZERO spoilers during exam (no title, no topic badge, no viz, no AI)
     while still rendering diagram figures (inlineFA) that belong to the problem statement!
   - Countdown timer, pause shield, question map, flag-for-review, auto-save,
     auto-submit at 00:00, /10 score, topic accuracy breakdown, full review & Archive!
   Zero-build, 100% file:// safe IIFE exposing window.ExamFlags & window.RealExamUI.
   ========================================================================== */
(function (global) {
  'use strict';

  const ACTIVE_KEY = 'hcmut_mm_real_exam_active_v1';
  const HISTORY_KEY = 'hcmut_mm_real_exam_history_v1';
  const FLAGS_KEY = 'hcmut_mm_flagged_archive_v1';
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  const TOPIC_LABELS = {
    'regex-lang': '1. Ngôn ngữ & Regex',
    'fa-sim': '2. Thực thi DFA / ε-NFA',
    'nfa-dfa': '3. NFA → DFA (Tập con)',
    'min-dfa': '4. MinDFA & Tích',
    'fa-regex': '5. GTG, Pumping & ILP',
    'discrete-1d': '6. Sai phân 1D & Cobweb',
    'discrete-2d': '7. Markov 2D & SIR',
    'ode-1d': '8. ODE 1D & Euler/RK4',
    'ode-2d': '9. ODE 2D & Jacobian'
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function fmtMd(s) {
    return (global.GeminiTutor && typeof global.GeminiTutor.formatMarkdown === 'function')
      ? global.GeminiTutor.formatMarkdown(s)
      : esc(s).replace(/\n/g, '<br>');
  }
  function fmtInline(s) {
    return (global.GeminiTutor && typeof global.GeminiTutor.formatInlineMarkdown === 'function')
      ? global.GeminiTutor.formatInlineMarkdown(s)
      : esc(s);
  }
  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) { return fallback; }
  }
  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }
  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function isGeminiQuestion(q) {
    return !!(q && (String(q.id || '').startsWith('mm1-') || String(q.id || '').startsWith('mm2-') || String(q.examSet || '').startsWith('mock_mm_')));
  }

  function renderInlineDiagram(q) {
    if (!q || !q.inlineFA || !global.AutomataRenderer) return '';
    const shared = (global.ExamBank && global.ExamBank.SHARED_FA) || {};
    const fa = typeof q.inlineFA === 'string' ? shared[q.inlineFA] : q.inlineFA;
    if (!fa) return '';
    return `<div class="exam-inline-svg">${global.AutomataRenderer.renderFA(fa, { height: 220 })}</div>`;
  }

  /* -------------------- SHARED PERSISTENT FLAG & ARCHIVE STORE -------------------- */
  const flagListeners = [];
  function readFlagsMap() {
    const obj = readJson(FLAGS_KEY, {});
    return (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
  }
  function writeFlagsMap(map) {
    writeJson(FLAGS_KEY, map);
    flagListeners.forEach(fn => { try { fn(map); } catch (_) {} });
  }
  const ExamFlags = {
    STORAGE_KEY: FLAGS_KEY,
    getAll: () => readFlagsMap(),
    get: (qid) => readFlagsMap()[qid] || null,
    has: (qid) => !!readFlagsMap()[qid],
    count: () => Object.keys(readFlagsMap()).length,
    toggle(q, origin = 'quiz') {
      if (!q || !q.id) return false;
      const map = readFlagsMap();
      let nowFlagged = false;
      if (map[q.id]) {
        delete map[q.id];
      } else {
        map[q.id] = {
          id: q.id,
          note: '',
          flaggedAt: new Date().toISOString(),
          origin,
          isGeminiMock: isGeminiQuestion(q)
        };
        nowFlagged = true;
      }
      writeFlagsMap(map);
      return nowFlagged;
    },
    addMany(questions, origin = 'exam') {
      const map = readFlagsMap();
      let added = 0;
      (questions || []).forEach(q => {
        if (!q || !q.id || map[q.id]) return;
        map[q.id] = {
          id: q.id,
          note: '',
          flaggedAt: new Date().toISOString(),
          origin,
          isGeminiMock: isGeminiQuestion(q)
        };
        added++;
      });
      if (added > 0) writeFlagsMap(map);
      return added;
    },
    setNote(qid, note) {
      const map = readFlagsMap();
      if (!map[qid]) return;
      map[qid].note = String(note ?? '');
      writeFlagsMap(map);
    },
    remove(qid) {
      const map = readFlagsMap();
      if (!map[qid]) return;
      delete map[qid];
      writeFlagsMap(map);
    },
    clear() {
      writeFlagsMap({});
    },
    onChanged(fn) {
      if (typeof fn === 'function') flagListeners.push(fn);
    }
  };
  global.ExamFlags = ExamFlags;

  /* -------------------- EXAM PAPER CATALOG (OFFICIAL + GEMINI MOCKS) -------------------- */
  function getCatalog() {
    const EB = global.ExamBank;
    const GM = global.GeminiMockExams;
    const allEB = (EB && Array.isArray(EB.QUESTIONS)) ? EB.QUESTIONS : [];

    const officialDefs = [
      {
        id: 'hk241_full',
        name: 'Đề Cuối kỳ HK241 Tổng hợp (Mã 4111 / 4101)',
        sets: ['hk241-auto', 'hk241-dyn'],
        durationMin: 60,
        desc: 'Đề Cuối kỳ gần nhất gồm trọn vẹn cả Phần I Automata & Phần II Hệ Động lực.'
      },
      {
        id: 'hk201_192_full',
        name: 'Đề Cuối kỳ HK201 (EN 2811) & HK192 (MT18 2571)',
        sets: ['hk201-auto', 'hk192-auto', 'hk201-192-dyn'],
        durationMin: 75,
        desc: 'Tổng hợp đầy đủ Automata + Euler/RK4 + SIR rời rạc & liên tục + Markov.'
      },
      {
        id: 'hk233_231_182_full',
        name: 'Tuyển tập CK HK233 · HK231 · HK213 · HK191 · HK182',
        sets: ['hk231-auto', 'hk213-auto', 'hk182-191-auto', 'hk233-182-dyn'],
        durationMin: 75,
        desc: 'Tổng hợp câu hỏi trọng tâm các học kỳ: MinDFA, GTG, Closure, ODE 1D/2D & Markov.'
      },
      {
        id: 'rev_mxt',
        name: 'Bộ Ôn tập Automata (Mai Xuân Toàn / Mã 1712–2212)',
        sets: ['rev-mxt'],
        durationMin: 45,
        desc: 'Bộ câu hỏi ôn tập kinh điển phần Automata & Ngôn ngữ Hình thức.'
      },
      {
        id: 'quiz_dyn',
        name: 'Quiz 3 & 4 Hệ Động lực (HK233 & HK241 Tuần 16)',
        sets: ['quiz-dyn'],
        durationMin: 30,
        desc: 'Bộ Quiz chính thức phần Hệ Động lực rời rạc & liên tục.'
      },
      {
        id: 'slides_full',
        name: 'Tổng hợp Bài tập Slide Ch4 & 4 Bài giảng Hệ Động lực',
        sets: ['slide-auto', 'slide-dyn'],
        durationMin: 75,
        desc: 'Toàn bộ bài tập cốt lõi trong Slide Automata, main-4.tex và Handout HK261.'
      }
    ];

    const papers = officialDefs.map(def => {
      const qs = allEB.filter(q => def.sets.includes(q.examSet));
      return { id: def.id, name: def.name, durationMin: def.durationMin, group: 'official', isGemini: false, desc: def.desc, questions: qs };
    }).filter(p => p.questions.length > 0);

    if (GM && Array.isArray(GM.MOCK_SETS)) {
      GM.MOCK_SETS.forEach(ms => {
        const qs = GM.getBySet(ms.id);
        if (qs.length) {
          papers.push({
            id: ms.id,
            name: ms.name,
            durationMin: ms.durationMin || 90,
            group: 'gemini',
            isGemini: true,
            desc: ms.description,
            questions: qs
          });
        }
      });
    }
    return papers;
  }

  function findQuestionMap() {
    const map = {};
    const EB = global.ExamBank;
    const GM = global.GeminiMockExams;
    if (EB && Array.isArray(EB.QUESTIONS)) EB.QUESTIONS.forEach(q => { map[q.id] = q; });
    if (GM && Array.isArray(GM.MOCK_QUESTIONS)) GM.MOCK_QUESTIONS.forEach(q => { map[q.id] = q; });
    return map;
  }

  function getHistory() {
    const h = readJson(HISTORY_KEY, []);
    return Array.isArray(h) ? h : [];
  }

  function getBestScoreOverall() {
    const hist = getHistory();
    if (!hist.length) return null;
    return Math.max(...hist.map(h => Number(h.score10) || 0));
  }

  function buildOverlayDOM() {
    if ($('real-exam-overlay')) return $('real-exam-overlay');
    const el = document.createElement('div');
    el.id = 'real-exam-overlay';
    el.className = 'rex-overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Chế độ Thi thật CO2011 (CBT)');
    el.innerHTML = `
      <div class="rex-topbar" id="rex-topbar"></div>
      <div class="rex-body" id="rex-body"></div>
      <div class="rex-modal-backdrop" id="rex-confirm-backdrop" hidden>
        <div class="rex-modal" role="alertdialog" aria-modal="true" aria-labelledby="rex-confirm-title">
          <h3 id="rex-confirm-title">Xác nhận nộp bài?</h3>
          <p id="rex-confirm-msg"></p>
          <div class="rex-modal-actions">
            <button type="button" class="btn btn-sm" id="rex-confirm-cancel">Quay lại làm tiếp</button>
            <button type="button" class="btn btn-emerald btn-sm" id="rex-confirm-ok">📤 Nộp bài &amp; Chấm điểm</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(el);
    return el;
  }

  function injectLaunchButtons(openFn, openArchiveFn) {
    // 1. Tab 2 toolbar buttons
    const scoreBadge = $('exam-score-badge');
    if (scoreBadge && scoreBadge.parentElement && !$('rex-open-tab2-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'rex-open-tab2-btn';
      btn.className = 'btn btn-sm btn-emerald rex-launch-btn';
      btn.textContent = '🎯 Chế độ Thi thật';
      btn.title = 'Mở phòng thi CBT toàn màn hình (ẩn gợi ý, đồng hồ đếm ngược, nộp bài chấm điểm)';
      btn.addEventListener('click', () => openFn());
      scoreBadge.parentElement.insertBefore(btn, scoreBadge);
    }
    if (scoreBadge && scoreBadge.parentElement && !$('rex-open-archive-tab2-btn')) {
      const abtn = document.createElement('button');
      abtn.type = 'button';
      abtn.id = 'rex-open-archive-tab2-btn';
      abtn.className = 'btn btn-sm rex-archive-launch-btn';
      abtn.textContent = `🗄 Lưu trữ (${ExamFlags.count()})`;
      abtn.title = 'Mở Kho lưu trữ các câu đã đánh dấu lưu ý (gồm cả Tab 2 & Kết quả Thi thật)';
      abtn.addEventListener('click', () => openArchiveFn());
      scoreBadge.parentElement.insertBefore(abtn, scoreBadge);
    }
    // 2. Global header shortcut
    const ptBtn = $('pt-header-btn') || $('lecture-open-header-btn');
    if (ptBtn && ptBtn.parentElement && !$('rex-open-header-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'rex-open-header-btn';
      btn.className = 'btn btn-sm rex-header-btn';
      btn.textContent = '🎯 Thi thật';
      btn.title = 'Vào Chế độ Thi thật CBT (đề chính thức HCMUT + 2 đề thi thử HK261)';
      btn.addEventListener('click', () => openFn());
      ptBtn.parentElement.insertBefore(btn, ptBtn.nextSibling);
    }
  }

  function init() {
    if (!global.ExamBank) return;
    const overlay = buildOverlayDOM();
    const topbar = $('rex-topbar');
    const body = $('rex-body');
    const confirmBackdrop = $('rex-confirm-backdrop');
    const confirmMsg = $('rex-confirm-msg');

    let isOpen = false;
    let view = 'lobby'; // 'lobby' | 'active' | 'review' | 'archive'
    let session = null;
    let reviewResult = null;
    let reviewFilter = 'all'; // 'all' | 'wrong' | 'blank' | 'flagged' | 'archived'
    let archiveSearch = '';
    let archiveTopic = 'all';
    let archiveSource = 'all'; // 'all' | 'official' | 'gemini'
    let archiveBackView = 'lobby';
    let selectedDuration = 0; // 0 = paper default
    let shuffleEnabled = false;
    let timerId = null;

    function syncArchiveCountButtons() {
      const cnt = ExamFlags.count();
      const t2 = $('rex-open-archive-tab2-btn');
      if (t2) t2.textContent = `🗄 Lưu trữ (${cnt})`;
      const lb = $('rex-lobby-archive-btn');
      if (lb) lb.textContent = `🗄 Kho lưu trữ (${cnt})`;
      const rv = $('rex-review-archive-btn');
      if (rv) rv.textContent = `🗄 Kho lưu trữ (${cnt})`;
    }

    function stopTimer() {
      if (timerId) { clearInterval(timerId); timerId = null; }
    }
    function persistActive() {
      if (session && view === 'active') writeJson(ACTIVE_KEY, session);
    }
    function clearActive() {
      try { localStorage.removeItem(ACTIVE_KEY); } catch (_) {}
    }

    function startTimer() {
      stopTimer();
      timerId = setInterval(() => {
        if (!isOpen || view !== 'active' || !session || session.paused) return;
        session.remainingSec = Math.max(0, session.remainingSec - 1);
        updateTimerBadge();
        if (session.remainingSec % 5 === 0) persistActive();
        if (session.remainingSec <= 0) {
          stopTimer();
          submitExam(true);
        }
      }, 1000);
    }

    function updateTimerBadge() {
      const el = $('rex-timer-badge');
      if (!el || !session) return;
      el.textContent = `⏱ ${fmtTime(session.remainingSec)}`;
      el.classList.toggle('is-warn', session.remainingSec <= 600 && session.remainingSec > 120);
      el.classList.toggle('is-danger', session.remainingSec <= 120);
    }

    function computeResult(sess) {
      const qMap = findQuestionMap();
      const qs = sess.qIds.map(id => qMap[id]).filter(Boolean);
      let correct = 0, wrong = 0, blank = 0;
      const byTopic = {};

      const items = qs.map((q, idx) => {
        const val = sess.answers[q.id];
        const answered = typeof val === 'number';
        const flagged = !!sess.flags[q.id];
        let status = 'blank';
        if (!answered) {
          blank++;
        } else if (val === q.answer) {
          correct++;
          status = 'correct';
        } else {
          wrong++;
          status = 'wrong';
        }
        const tp = q.topic || 'regex-lang';
        if (!byTopic[tp]) byTopic[tp] = { topic: tp, label: TOPIC_LABELS[tp] || tp, correct: 0, total: 0 };
        byTopic[tp].total++;
        if (status === 'correct') byTopic[tp].correct++;
        return { q, idx, val, answered, flagged, status };
      });

      const score10 = items.length > 0 ? Math.round(((correct / items.length) * 10) * 100) / 100 : 0;
      const usedSec = Math.max(0, sess.totalSec - sess.remainingSec);

      return {
        paperId: sess.paperId,
        paperName: sess.paperName,
        isGemini: !!sess.isGemini,
        total: items.length,
        correct,
        wrong,
        blank,
        score10,
        usedSec,
        totalSec: sess.totalSec,
        byTopic: Object.values(byTopic),
        items
      };
    }

    function saveHistory(res) {
      const hist = getHistory();
      const entry = {
        at: new Date().toISOString(),
        paperId: res.paperId,
        paperName: res.paperName,
        isGemini: res.isGemini,
        score10: res.score10,
        correct: res.correct,
        wrong: res.wrong,
        blank: res.blank,
        total: res.total,
        usedSec: res.usedSec
      };
      writeJson(HISTORY_KEY, [entry, ...hist].slice(0, 20));
      if (global.AppBridge && global.AppBridge.notifyProgressChanged) {
        global.AppBridge.notifyProgressChanged();
      }
    }

    function bestScoreFor(paperId) {
      let best = null;
      getHistory().forEach(h => {
        if (h.paperId === paperId && (best === null || h.score10 > best)) best = h.score10;
      });
      return best;
    }

    function renderPaperCard(p) {
      const best = bestScoreFor(p.id);
      return `
        <article class="rex-paper-card ${p.isGemini ? 'is-gemini' : 'is-official'}">
          <div class="rex-paper-head">
            <span class="badge ${p.isGemini ? 'badge-amber' : 'badge-cyan'}">${p.isGemini ? '✨ Do Gemini tạo' : '📜 Đề chính thức HCMUT'}</span>
            ${best !== null ? `<span class="badge badge-emerald mono">Cao nhất: ${best.toFixed(2)}/10</span>` : `<span class="badge" style="background:var(--bg-elevated);border:1px solid var(--border);color:var(--text-secondary)">Chưa thi</span>`}
          </div>
          <h4 class="rex-paper-title">${esc(p.name)}</h4>
          <p class="rex-paper-desc">${esc(p.desc || '')}</p>
          <div class="rex-paper-meta">
            <span>📝 ${p.questions.length} câu MCQ</span>
            <span>⏱ ${p.durationMin} phút</span>
          </div>
          <button type="button" class="btn btn-sm ${p.isGemini ? 'btn-amber' : 'btn-emerald'} rex-start-btn" data-rex-start="${esc(p.id)}">▶ Bắt đầu thi</button>
        </article>`;
    }

    function renderLobby() {
      stopTimer();
      view = 'lobby';
      const papers = getCatalog();
      const official = papers.filter(p => p.group === 'official');
      const gemini = papers.filter(p => p.group === 'gemini');
      const savedActive = readJson(ACTIVE_KEY, null);
      const hist = getHistory();

      topbar.innerHTML = `
        <div class="rex-top-left">
          <span class="rex-brand-pill">🎯 Chế độ Thi thật CO2011 (CBT)</span>
          <span class="text-sm text-muted">Ẩn tựa đề gợi ý · Ẩn chủ đề &amp; mô phỏng · Tự nộp khi hết giờ</span>
        </div>
        <div class="rex-top-right">
          <button type="button" class="btn btn-sm rex-archive-launch-btn" id="rex-lobby-archive-btn">🗄 Kho lưu trữ (${ExamFlags.count()})</button>
          <button type="button" class="btn btn-rose btn-sm" id="rex-close-btn">✕ Thoát</button>
        </div>`;

      const flagCnt = ExamFlags.count();
      const archiveBannerHtml = flagCnt > 0
        ? `<div class="rex-archive-banner">
            <div>
              <strong>🗄 Kho lưu trữ câu cần lưu ý: ${flagCnt} câu</strong>
              <div class="text-sm text-muted">Gồm tất cả câu bạn đã đánh dấu lưu ý ở Tab Đề thi lẫn màn hình Kết quả Thi thật.</div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm" id="rex-banner-open-archive">Mở Kho lưu trữ</button>
              <button type="button" class="btn btn-amber btn-sm" id="rex-banner-exam-archive">▶ Thi lại riêng ${flagCnt} câu đã lưu</button>
            </div>
          </div>`
        : '';

      const resumeHtml = savedActive && savedActive.paperId
        ? `<div class="rex-resume-banner">
            <div>
              <strong>⏸ Bạn đang có bài thi chưa nộp: ${esc(savedActive.paperName)}</strong>
              <div class="text-sm text-muted">Còn lại ${fmtTime(savedActive.remainingSec)} · Đã trả lời ${Object.keys(savedActive.answers || {}).length}/${(savedActive.qIds || []).length} câu</div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-emerald btn-sm" id="rex-resume-btn">▶ Tiếp tục làm bài</button>
              <button type="button" class="btn btn-rose btn-sm" id="rex-discard-btn">🗑 Hủy bài dở</button>
            </div>
          </div>`
        : '';

      const histHtml = hist.length
        ? `<section class="rex-section">
            <div class="rex-section-head">
              <h3>📊 Lịch sử các lần thi gần đây (${hist.length})</h3>
              <button type="button" class="btn btn-sm" id="rex-clear-hist-btn">Xóa lịch sử</button>
            </div>
            <div class="md-table-wrap">
              <table class="mm-table">
                <thead><tr><th>Bộ đề</th><th>Nguồn</th><th>Điểm / 10</th><th>Đúng / Sai / Trống</th><th>Thời gian</th></tr></thead>
                <tbody>
                  ${hist.slice(0, 10).map(h => `
                    <tr>
                      <td style="text-align:left">${esc(h.paperName)}</td>
                      <td>${h.isGemini ? '<span class="badge badge-amber">Gemini tạo</span>' : '<span class="badge badge-cyan">Chính thức</span>'}</td>
                      <td class="mono"><strong>${Number(h.score10).toFixed(2)}</strong></td>
                      <td class="mono">${h.correct} / ${h.wrong} / ${h.blank}</td>
                      <td class="mono">${fmtTime(h.usedSec)}</td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>
          </section>`
        : '';

      body.innerHTML = `
        <div class="rex-lobby-wrap">
          ${resumeHtml}
          ${archiveBannerHtml}
          <div class="rex-opts-bar">
            <div class="flex flex-wrap items-center gap-2">
              <strong class="text-sm">⏱ Thời gian làm bài:</strong>
              ${[0, 30, 45, 60, 90].map(m => `<button type="button" class="btn btn-sm ${selectedDuration === m ? 'btn-primary' : ''}" data-rex-dur="${m}">${m === 0 ? 'Theo đúng đề' : `${m} phút`}</button>`).join('')}
            </div>
            <label class="rex-shuffle-wrap">
              <input type="checkbox" id="rex-shuffle-chk" ${shuffleEnabled ? 'checked' : ''}>
              <span>🔀 Xáo trộn thứ tự câu hỏi</span>
            </label>
          </div>

          <section class="rex-section">
            <div class="rex-section-head">
              <h3>📜 Đề thi Chính thức &amp; Bộ Ôn tập HCMUT CO2011 (${official.length} bộ)</h3>
            </div>
            <div class="rex-paper-grid">${official.map(renderPaperCard).join('')}</div>
          </section>

          <section class="rex-section">
            <div class="rex-section-head">
              <h3>✨ Đề thi Thử Cuối kỳ HK261 — Do Gemini tạo (${gemini.length} bộ · 50 câu)</h3>
              <span class="badge badge-amber">Mô phỏng cấu trúc chuẩn — Không phải đề thi thật HCMUT</span>
            </div>
            <div class="rex-paper-grid">${gemini.map(renderPaperCard).join('')}</div>
          </section>

          ${histHtml}
        </div>`;

      $('rex-close-btn')?.addEventListener('click', close);
      $('rex-lobby-archive-btn')?.addEventListener('click', () => { archiveBackView = 'lobby'; renderArchive(); });
      $('rex-banner-open-archive')?.addEventListener('click', () => { archiveBackView = 'lobby'; renderArchive(); });
      $('rex-banner-exam-archive')?.addEventListener('click', startArchiveExam);
      $('rex-resume-btn')?.addEventListener('click', () => {
        session = savedActive;
        session.paused = false;
        renderActive();
        startTimer();
      });
      $('rex-discard-btn')?.addEventListener('click', () => { clearActive(); renderLobby(); });
      $('rex-clear-hist-btn')?.addEventListener('click', () => {
        writeJson(HISTORY_KEY, []);
        if (global.AppBridge && global.AppBridge.notifyProgressChanged) global.AppBridge.notifyProgressChanged();
        renderLobby();
      });
      body.querySelectorAll('[data-rex-dur]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedDuration = Number(btn.dataset.rexDur) || 0;
          renderLobby();
        });
      });
      $('rex-shuffle-chk')?.addEventListener('change', (e) => { shuffleEnabled = !!e.target.checked; });
      body.querySelectorAll('[data-rex-start]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = papers.find(x => x.id === btn.dataset.rexStart);
          if (p) startExam(p);
        });
      });
    }

    function startExam(paper) {
      const ids = paper.questions.map(q => q.id);
      const qIds = shuffleEnabled ? shuffleArr(ids) : ids;
      const durMin = selectedDuration > 0 ? selectedDuration : paper.durationMin;
      session = {
        paperId: paper.id,
        paperName: paper.name,
        isGemini: !!paper.isGemini,
        qIds,
        idx: 0,
        answers: {},
        flags: {},
        totalSec: durMin * 60,
        remainingSec: durMin * 60,
        paused: false,
        startedAt: Date.now()
      };
      reviewResult = null;
      persistActive();
      renderActive();
      startTimer();
    }

    function renderActive() {
      view = 'active';
      const qMap = findQuestionMap();
      const total = session.qIds.length;
      const curIdx = Math.max(0, Math.min(total - 1, session.idx));
      session.idx = curIdx;
      const q = qMap[session.qIds[curIdx]];
      if (!q) { renderLobby(); return; }

      const answeredCnt = session.qIds.filter(id => typeof session.answers[id] === 'number').length;
      const flaggedCnt = session.qIds.filter(id => !!session.flags[id]).length;
      const val = session.answers[q.id];
      const isFlagged = !!session.flags[q.id];

      topbar.innerHTML = `
        <div class="rex-top-left">
          <span class="rex-brand-pill">${session.isGemini ? '✨ Đề Gemini' : '📜 Đề HCMUT'}</span>
          <strong class="rex-top-paper">${esc(session.paperName)}</strong>
          <span class="badge badge-cyan mono">Đã làm: ${answeredCnt}/${total}</span>
        </div>
        <div class="rex-top-right">
          <span class="rex-timer-badge mono" id="rex-timer-badge">⏱ ${fmtTime(session.remainingSec)}</span>
          <button type="button" class="btn btn-sm" id="rex-pause-btn">${session.paused ? '▶ Tiếp tục' : '⏸ Tạm dừng'}</button>
          <button type="button" class="btn btn-emerald btn-sm" id="rex-submit-btn">📤 Nộp bài</button>
          <button type="button" class="btn btn-rose btn-sm" id="rex-exit-active-btn">✕ Thoát</button>
        </div>`;
      updateTimerBadge();

      if (session.paused) {
        body.innerHTML = `
          <div class="rex-pause-shield">
            <div class="rex-pause-card">
              <h2>⏸ Bài thi đang tạm dừng</h2>
              <p>Nội dung câu hỏi tạm ẩn để giữ tính công bằng khi luyện thi. Thời gian còn lại: <strong class="mono">${fmtTime(session.remainingSec)}</strong></p>
              <button type="button" class="btn btn-emerald" id="rex-resume-shield-btn">▶ Tiếp tục làm bài</button>
            </div>
          </div>`;
        $('rex-pause-btn')?.addEventListener('click', togglePause);
        $('rex-resume-shield-btn')?.addEventListener('click', togglePause);
        $('rex-submit-btn')?.addEventListener('click', openSubmitConfirm);
        $('rex-exit-active-btn')?.addEventListener('click', exitActiveToLobby);
        return;
      }

      const navGrid = session.qIds.map((id, i) => {
        const ans = typeof session.answers[id] === 'number';
        const flg = !!session.flags[id];
        const cls = ['rex-qdot', i === curIdx ? 'is-current' : '', ans ? 'is-answered' : '', flg ? 'is-flagged' : ''].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-rex-jump="${i}" title="Câu ${i + 1}${ans ? ' (đã làm)' : ' (chưa làm)'}${flg ? ' 🚩' : ''}">${i + 1}${flg ? '<span class="rex-flag-pip"></span>' : ''}</button>`;
      }).join('');

      body.innerHTML = `
        <div class="rex-active-grid">
          <div class="rex-q-pane">
            <div class="rex-q-head">
              <div class="flex flex-wrap items-center gap-2">
                <span class="rex-q-num mono">Câu ${curIdx + 1} / ${total}</span>
                <span class="badge" style="background:var(--bg-elevated);border:1px solid var(--border-strong);color:var(--text-secondary)">Trắc nghiệm</span>
                ${session.isGemini ? '<span class="badge badge-amber">✨ Do Gemini tạo</span>' : ''}
              </div>
              <button type="button" class="btn btn-sm ${isFlagged ? 'btn-amber' : ''}" id="rex-flag-btn">${isFlagged ? '🚩 Đã cắm cờ xem lại' : '⚐ Cắm cờ xem lại'}</button>
            </div>
            <div class="rex-q-prompt">${fmtMd(q.question)}</div>
            ${renderInlineDiagram(q)}
            <div class="rex-choices">
              ${(q.options || []).map((opt, ci) => {
                const sel = val === ci;
                return `
                  <button type="button" class="rex-choice-btn ${sel ? 'is-selected' : ''}" data-rex-choice="${ci}" aria-pressed="${sel ? 'true' : 'false'}">
                    <span class="rex-choice-letter">${LETTERS[ci] || ci + 1}</span>
                    <span class="rex-choice-text">${fmtInline(opt)}</span>
                  </button>`;
              }).join('')}
            </div>
            <div class="rex-q-footer">
              <div class="flex gap-2 flex-wrap">
                <button type="button" class="btn btn-sm" id="rex-prev-btn" ${curIdx === 0 ? 'disabled' : ''}>◀ Câu trước</button>
                <button type="button" class="btn btn-sm" id="rex-clear-ans-btn" ${typeof val === 'number' ? '' : 'disabled'}>Bỏ chọn</button>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="rex-next-btn" ${curIdx >= total - 1 ? 'disabled' : ''}>Câu sau ▶</button>
            </div>
            <div class="rex-kb-hint">Phím tắt: <kbd>A</kbd>–<kbd>D</kbd> chọn đáp án · <kbd>←</kbd>/<kbd>→</kbd> chuyển câu · <kbd>F</kbd> cắm cờ xem lại</div>
          </div>

          <aside class="rex-map-pane" aria-label="Bản đồ câu hỏi">
            <div class="rex-map-head">
              <strong>Danh sách câu hỏi</strong>
              <span class="text-sm mono">${answeredCnt}/${total}</span>
            </div>
            <div class="rex-qgrid">${navGrid}</div>
            <div class="rex-legend">
              <span><i class="dot is-answered"></i> Đã làm (${answeredCnt})</span>
              <span><i class="dot"></i> Chưa làm (${total - answeredCnt})</span>
              <span><i class="dot is-flagged"></i> Cắm cờ (${flaggedCnt})</span>
            </div>
            <button type="button" class="btn btn-emerald" style="width:100%;justify-content:center" id="rex-submit-side-btn">📤 Nộp bài &amp; Chấm điểm</button>
          </aside>
        </div>`;

      body.querySelectorAll('[data-rex-choice]').forEach(btn => {
        btn.addEventListener('click', () => {
          session.answers[q.id] = Number(btn.dataset.rexChoice);
          persistActive();
          renderActive();
        });
      });
      $('rex-flag-btn')?.addEventListener('click', () => {
        if (session.flags[q.id]) delete session.flags[q.id];
        else session.flags[q.id] = true;
        persistActive();
        renderActive();
      });
      $('rex-clear-ans-btn')?.addEventListener('click', () => {
        delete session.answers[q.id];
        persistActive();
        renderActive();
      });
      $('rex-prev-btn')?.addEventListener('click', () => {
        if (session.idx > 0) { session.idx--; persistActive(); renderActive(); }
      });
      $('rex-next-btn')?.addEventListener('click', () => {
        if (session.idx < total - 1) { session.idx++; persistActive(); renderActive(); }
      });
      body.querySelectorAll('[data-rex-jump]').forEach(btn => {
        btn.addEventListener('click', () => {
          session.idx = Number(btn.dataset.rexJump);
          persistActive();
          renderActive();
        });
      });
      $('rex-pause-btn')?.addEventListener('click', togglePause);
      $('rex-submit-btn')?.addEventListener('click', openSubmitConfirm);
      $('rex-submit-side-btn')?.addEventListener('click', openSubmitConfirm);
      $('rex-exit-active-btn')?.addEventListener('click', exitActiveToLobby);
    }

    function togglePause() {
      if (!session || view !== 'active') return;
      session.paused = !session.paused;
      persistActive();
      renderActive();
    }

    function exitActiveToLobby() {
      persistActive();
      stopTimer();
      renderLobby();
    }

    function openSubmitConfirm() {
      if (!session) return;
      const total = session.qIds.length;
      const answered = session.qIds.filter(id => typeof session.answers[id] === 'number').length;
      const blank = total - answered;
      const flagged = session.qIds.filter(id => !!session.flags[id]).length;
      confirmMsg.innerHTML = `Bạn đã làm <strong>${answered}/${total}</strong> câu.` +
        (blank > 0 ? `<br>• Còn <strong>${blank}</strong> câu chưa trả lời.` : '') +
        (flagged > 0 ? `<br>• Có <strong>${flagged}</strong> câu đang cắm cờ xem lại.` : '') +
        `<br><br>Sau khi nộp bài, hệ thống sẽ chấm điểm thang 10 và mở toàn bộ đáp án cùng lời giải chi tiết.`;
      confirmBackdrop.removeAttribute('hidden');
    }

    function closeSubmitConfirm() {
      confirmBackdrop.setAttribute('hidden', '');
    }

    function submitExam(autoTimeout = false) {
      closeSubmitConfirm();
      stopTimer();
      if (!session) return;
      session.paused = false;
      reviewResult = computeResult(session);
      reviewResult.autoTimeout = !!autoTimeout;
      saveHistory(reviewResult);
      clearActive();
      reviewFilter = 'all';
      renderReview();
    }

    function renderReview() {
      view = 'review';
      const r = reviewResult;
      if (!r) { renderLobby(); return; }

      topbar.innerHTML = `
        <div class="rex-top-left">
          <span class="rex-brand-pill">📊 Kết quả Thi thật CO2011</span>
          <strong class="rex-top-paper">${esc(r.paperName)}</strong>
          ${r.isGemini ? '<span class="badge badge-amber">✨ Do Gemini tạo</span>' : '<span class="badge badge-cyan">📜 Đề HCMUT</span>'}
        </div>
        <div class="rex-top-right">
          <button type="button" class="btn btn-sm rex-archive-launch-btn" id="rex-review-archive-btn">🗄 Kho lưu trữ (${ExamFlags.count()})</button>
          <button type="button" class="btn btn-sm" id="rex-back-lobby-btn">📋 Chọn đề khác</button>
          <button type="button" class="btn btn-emerald btn-sm" id="rex-retake-btn">🔁 Thi lại đề này</button>
          <button type="button" class="btn btn-rose btn-sm" id="rex-close-review-btn">✕ Thoát</button>
        </div>`;

      const pct = r.total > 0 ? Math.round((r.correct / r.total) * 100) : 0;
      const gradeLabel = r.score10 >= 8.5 ? 'Xuất sắc! Rất vững vàng cho kỳ thi Cuối kỳ!'
        : (r.score10 >= 7 ? 'Khá tốt — hãy xem kỹ lại các câu sai bên dưới nhé!'
          : (r.score10 >= 5 ? 'Đạt — cần củng cố thêm những chuyên đề còn yếu.'
            : 'Cần ôn lại bài giảng & luyện thêm mô phỏng từng bước!'));

      const topicBars = r.byTopic.slice().sort((a, b) => (a.correct / a.total) - (b.correct / b.total)).map(t => {
        const tp = t.total ? Math.round((t.correct / t.total) * 100) : 0;
        const col = tp >= 80 ? 'var(--emerald)' : (tp >= 50 ? 'var(--amber)' : 'var(--rose)');
        return `
          <div class="rex-tp-row">
            <span class="rex-tp-name">${esc(t.label)}</span>
            <div class="pt-bar-track"><div class="pt-bar-fill" style="width:${tp}%;background:${col}"></div></div>
            <span class="rex-tp-val mono">${t.correct}/${t.total} (${tp}%)</span>
          </div>`;
      }).join('');

      const archivedInRunCnt = r.items.filter(it => ExamFlags.has(it.q.id)).length;
      const flaggedDuringCnt = r.items.filter(it => it.flagged).length;
      const unsavedFlaggedDuring = r.items.filter(it => it.flagged && !ExamFlags.has(it.q.id));

      const filteredItems = r.items.filter(it => {
        if (reviewFilter === 'wrong') return it.status === 'wrong';
        if (reviewFilter === 'blank') return it.status === 'blank';
        if (reviewFilter === 'flagged') return it.flagged;
        if (reviewFilter === 'archived') return ExamFlags.has(it.q.id);
        return true;
      });

      const cardsHtml = filteredItems.length ? filteredItems.map(it => {
        const q = it.q;
        const flagEntry = ExamFlags.get(q.id);
        const isArchived = !!flagEntry;
        const stBadge = it.status === 'correct'
          ? '<span class="badge badge-emerald">✓ Đúng</span>'
          : (it.status === 'wrong'
            ? '<span class="badge badge-rose">✗ Sai</span>'
            : '<span class="badge" style="background:var(--bg-elevated);border:1px solid var(--border);color:var(--text-secondary)">Bỏ trống</span>');

        const canOpenViz = !isGeminiQuestion(q) && global.AppBridge && global.AppBridge.openExamQuestion;

        return `
          <article class="rex-rev-card is-${it.status}">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="mono fw-700">Câu ${it.idx + 1}</span>
                ${stBadge}
                ${it.flagged ? '<span class="badge badge-amber">🚩 Đã cắm cờ</span>' : ''}
                <span class="badge badge-violet">${esc(TOPIC_LABELS[q.topic] || q.topic)}</span>
                ${isGeminiQuestion(q) ? '<span class="badge badge-amber">✨ Gemini tạo</span>' : ''}
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" class="btn btn-sm exam-flag-btn ${isArchived ? 'is-flagged' : ''}" data-rex-archive-toggle="${esc(q.id)}">${isArchived ? '🚩 Đã lưu (Archive)' : '⚐ Lưu vào Lưu trữ'}</button>
                ${canOpenViz ? `<button type="button" class="btn btn-sm" data-rex-open-viz="${esc(q.id)}">🔬 Xem mô phỏng ở Tab 2</button>` : ''}
              </div>
            </div>
            ${isArchived ? `<div class="exam-flag-note-wrap"><input type="text" class="exam-flag-note-input" data-rex-archive-note="${esc(q.id)}" value="${esc(flagEntry.note || '')}" placeholder="📝 Ghi chú lưu ý cho câu này (tự lưu vào Kho lưu trữ)..."></div>` : ''}
            <h4 class="rex-rev-title">${fmtInline(q.title || '')}</h4>
            <div class="rex-q-prompt" style="margin-bottom:10px">${fmtMd(q.question)}</div>
            ${renderInlineDiagram(q)}
            <div class="rex-rev-choices">${(q.options || []).map((opt, ci) => {
              const isRight = ci === q.answer;
              const isMine = it.val === ci;
              const cls = isRight ? 'is-right' : (isMine && !isRight ? 'is-wrong' : '');
              return `<div class="rex-rev-choice ${cls}">
                <span class="rex-choice-letter">${LETTERS[ci] || ci + 1}</span>
                <span>${fmtInline(opt)}</span>
                ${isRight ? '<span class="rex-tag-ok">Đáp án đúng</span>' : (isMine ? '<span class="rex-tag-no">Bạn chọn</span>' : '')}
              </div>`;
            }).join('')}</div>
            <div class="callout callout-emerald mt-3">
              <strong>💡 Giải thích chi tiết:</strong>
              <div>${fmtMd(q.explanation || '')}</div>
            </div>
          </article>`;
      }).join('') : `<div class="callout">Không có câu hỏi nào khớp bộ lọc hiện tại.</div>`;

      body.innerHTML = `
        <div class="rex-review-wrap">
          ${r.autoTimeout ? `<div class="callout callout-amber mb-3"><strong>⏰ Đã hết thời gian làm bài!</strong> Hệ thống đã tự động nộp và chấm điểm toàn bộ câu bạn đã chọn.</div>` : ''}
          <div class="rex-score-hero">
            <div class="rex-score-circle">
              <span class="rex-score-num mono">${r.score10.toFixed(2)}</span>
              <span class="rex-score-den">/ 10</span>
            </div>
            <div class="rex-score-meta">
              <h2>${esc(gradeLabel)}</h2>
              <div class="rex-score-stats">
                <span class="badge badge-emerald">✓ Đúng: ${r.correct}</span>
                <span class="badge badge-rose">✗ Sai: ${r.wrong}</span>
                <span class="badge" style="background:var(--bg-elevated);border:1px solid var(--border);color:var(--text-secondary)">○ Bỏ trống: ${r.blank}</span>
                <span class="badge badge-cyan mono">⏱ ${fmtTime(r.usedSec)} / ${fmtTime(r.totalSec)}</span>
                <span class="badge badge-violet mono">Đạt ${pct}%</span>
              </div>
            </div>
          </div>

          <section class="rex-section">
            <h3>📈 Phân tích độ chính xác theo Chuyên đề (từ yếu nhất → mạnh nhất)</h3>
            <div class="rex-tp-list">${topicBars}</div>
          </section>

          <div class="rex-filter-bar">
            <button type="button" class="btn btn-sm ${reviewFilter === 'all' ? 'btn-primary' : ''}" data-rex-rfilt="all">Tất cả (${r.total})</button>
            <button type="button" class="btn btn-sm ${reviewFilter === 'wrong' ? 'btn-rose' : ''}" data-rex-rfilt="wrong">Chỉ câu sai (${r.wrong})</button>
            <button type="button" class="btn btn-sm ${reviewFilter === 'blank' ? 'btn-amber' : ''}" data-rex-rfilt="blank">Bỏ trống (${r.blank})</button>
            <button type="button" class="btn btn-sm ${reviewFilter === 'flagged' ? 'btn-amber' : ''}" data-rex-rfilt="flagged">Cắm cờ khi thi (${flaggedDuringCnt})</button>
            <button type="button" class="btn btn-sm ${reviewFilter === 'archived' ? 'btn-rose' : ''}" data-rex-rfilt="archived">🗄 Đã lưu lưu ý (${archivedInRunCnt})</button>
            ${unsavedFlaggedDuring.length > 0 ? `<button type="button" class="btn btn-sm btn-emerald" id="rex-bulk-archive-flagged-btn">📥 Lưu tất cả ${unsavedFlaggedDuring.length} câu cắm cờ vào Kho</button>` : ''}
          </div>

          <div class="rex-rev-list">${cardsHtml}</div>
        </div>`;

      $('rex-review-archive-btn')?.addEventListener('click', () => { archiveBackView = 'review'; renderArchive(); });
      $('rex-back-lobby-btn')?.addEventListener('click', renderLobby);
      $('rex-retake-btn')?.addEventListener('click', () => {
        const p = getCatalog().find(x => x.id === r.paperId);
        if (p) startExam(p);
      });
      $('rex-close-review-btn')?.addEventListener('click', close);
      $('rex-bulk-archive-flagged-btn')?.addEventListener('click', () => {
        ExamFlags.addMany(unsavedFlaggedDuring.map(it => it.q), 'exam');
        renderReview();
      });
      body.querySelectorAll('[data-rex-archive-toggle]').forEach(btn => {
        btn.addEventListener('click', () => {
          const qObj = r.items.find(it => it.q.id === btn.dataset.rexArchiveToggle)?.q;
          if (!qObj) return;
          const prevScroll = body.scrollTop;
          ExamFlags.toggle(qObj, 'exam');
          renderReview();
          body.scrollTop = prevScroll;
        });
      });
      body.querySelectorAll('[data-rex-archive-note]').forEach(inp => {
        inp.addEventListener('input', () => ExamFlags.setNote(inp.dataset.rexArchiveNote, inp.value));
      });
      body.querySelectorAll('[data-rex-rfilt]').forEach(btn => {
        btn.addEventListener('click', () => { reviewFilter = btn.dataset.rexRfilt; renderReview(); });
      });
      body.querySelectorAll('[data-rex-open-viz]').forEach(btn => {
        btn.addEventListener('click', () => {
          const qid = btn.dataset.rexOpenViz;
          close();
          if (global.AppBridge && global.AppBridge.openExamQuestion) global.AppBridge.openExamQuestion(qid);
        });
      });
    }

    function startArchiveExam() {
      const qMap = findQuestionMap();
      const qs = Object.values(ExamFlags.getAll())
        .sort((a, b) => (b.flaggedAt || '').localeCompare(a.flaggedAt || ''))
        .map(en => qMap[en.id])
        .filter(Boolean);
      if (!qs.length) return;
      const durMin = selectedDuration > 0 ? selectedDuration : Math.max(15, Math.min(90, qs.length * 2));
      startExam({
        id: 'archive_custom',
        name: `Ôn tập Kho lưu trữ (${qs.length} câu đã đánh dấu)`,
        isGemini: qs.some(isGeminiQuestion),
        durationMin: durMin,
        questions: qs
      });
    }

    function renderArchive() {
      stopTimer();
      view = 'archive';
      const qMap = findQuestionMap();
      const allEntries = Object.values(ExamFlags.getAll())
        .sort((a, b) => (b.flaggedAt || '').localeCompare(a.flaggedAt || ''))
        .map(en => ({ entry: en, q: qMap[en.id] }))
        .filter(x => !!x.q);

      const kw = archiveSearch.trim().toLowerCase();
      const filtered = allEntries.filter(({ entry, q }) => {
        if (archiveTopic !== 'all' && q.topic !== archiveTopic) return false;
        const isGem = isGeminiQuestion(q);
        if (archiveSource === 'official' && isGem) return false;
        if (archiveSource === 'gemini' && !isGem) return false;
        if (kw) {
          const hay = [q.title || '', q.question || '', q.source || '', entry.note || '', TOPIC_LABELS[q.topic] || ''].join(' ').toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      });

      const backLabel = archiveBackView === 'review' && reviewResult ? '◀ Quay lại Kết quả thi' : '◀ Về sảnh Thi thật';
      topbar.innerHTML = `
        <div class="rex-top-left">
          <span class="rex-brand-pill" style="border-color:var(--amber);background:var(--amber-dim);color:var(--amber)">🗄 Kho lưu trữ Câu cần lưu ý</span>
          <span class="badge badge-cyan mono">${allEntries.length} câu đã lưu</span>
        </div>
        <div class="rex-top-right">
          <button type="button" class="btn btn-sm" id="rex-arch-back-btn">${backLabel}</button>
          ${allEntries.length > 0 ? `<button type="button" class="btn btn-emerald btn-sm" id="rex-arch-exam-btn">🎯 Thi lại bộ Lưu trữ</button>` : ''}
          ${allEntries.length > 0 ? `<button type="button" class="btn btn-rose btn-sm" id="rex-arch-clear-btn">🗑 Xóa tất cả</button>` : ''}
          <button type="button" class="btn btn-rose btn-sm" id="rex-arch-close-btn">✕ Thoát</button>
        </div>`;

      const topicOpts = Object.keys(TOPIC_LABELS).map(k =>
        `<option value="${k}" ${archiveTopic === k ? 'selected' : ''}>${esc(TOPIC_LABELS[k])}</option>`
      ).join('');

      const listHtml = filtered.length
        ? filtered.map(({ entry, q }, i) => {
            const isGem = isGeminiQuestion(q);
            const dt = entry.flaggedAt ? new Date(entry.flaggedAt).toLocaleDateString('vi-VN') : '';
            const canOpenViz = !isGem && global.AppBridge && global.AppBridge.openExamQuestion;
            return `
              <article class="rex-arch-card">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="mono fw-700">#${i + 1}</span>
                    <span class="badge ${isGem ? 'badge-amber' : 'badge-cyan'}">${isGem ? '✨ Gemini tạo' : '📜 Đề chính thức'}</span>
                    <span class="badge badge-violet">${esc(TOPIC_LABELS[q.topic] || q.topic)}</span>
                    <span class="badge" style="background:var(--bg-elevated);border:1px solid var(--border);color:var(--text-secondary)">${entry.origin === 'exam' ? 'Lưu từ Kết quả thi' : 'Lưu từ Tab 2'}${dt ? ` · ${dt}` : ''}</span>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    ${canOpenViz ? `<button type="button" class="btn btn-sm" data-rex-arch-viz="${esc(q.id)}">🔬 Mở ở Tab 2</button>` : ''}
                    <button type="button" class="btn btn-rose btn-sm" data-rex-arch-remove="${esc(q.id)}">✕ Gỡ lưu ý</button>
                  </div>
                </div>
                <div class="rex-q-prompt" style="margin-bottom:10px">${fmtMd(q.question)}</div>
                ${renderInlineDiagram(q)}
                <div class="exam-flag-note-wrap" style="margin-bottom:10px">
                  <input type="text" class="exam-flag-note-input" data-rex-arch-note="${esc(q.id)}" value="${esc(entry.note || '')}" placeholder="📝 Ghi chú cá nhân (VD: nhớ kiểm tra ∅* = {ε}, đừng nhầm cột/hàng Markov...)...">
                </div>
                <details class="rex-arch-details">
                  <summary>👁 Hiện tựa đề, đáp án đúng &amp; giải thích chi tiết</summary>
                  <div class="rex-arch-ans-body">
                    ${q.title ? `<div class="fw-700 mb-2">${fmtInline(q.title)}</div>` : ''}
                    <div><strong>Đáp án đúng:</strong> <span class="badge badge-emerald">${LETTERS[q.answer] || q.answer + 1}</span> ${fmtInline((q.options || [])[q.answer] || '')}</div>
                    <div class="mt-2">${fmtMd(q.explanation || '')}</div>
                  </div>
                </details>
              </article>`;
          }).join('')
        : `<div class="rex-arch-empty">
            <div style="font-size:32px;margin-bottom:8px">🗄</div>
            <strong>${allEntries.length === 0 ? 'Kho lưu trữ hiện đang trống.' : 'Không có câu nào khớp bộ lọc hiện tại.'}</strong>
            <div class="text-sm text-muted mt-1">${allEntries.length === 0 ? 'Hãy bấm nút <strong>⚐ Đánh dấu lưu ý</strong> ở Tab 2 (Đề thi & Slide) hoặc ở màn hình <strong>Kết quả Thi thật</strong> để gom các câu dễ sai về đây ôn lại!' : 'Thử xóa từ khóa tìm kiếm hoặc chọn "Mọi chuyên đề".'}</div>
          </div>`;

      body.innerHTML = `
        <div class="rex-review-wrap">
          <div class="rex-opts-bar">
            <input type="text" id="rex-arch-search" class="rex-arch-search" value="${esc(archiveSearch)}" placeholder="🔍 Tìm trong kho lưu trữ (đề bài, ghi chú cá nhân, chủ đề)...">
            <div class="flex flex-wrap gap-2">
              <select id="rex-arch-topic"><option value="all">Mọi chuyên đề</option>${topicOpts}</select>
              <select id="rex-arch-source">
                <option value="all" ${archiveSource === 'all' ? 'selected' : ''}>Tất cả nguồn</option>
                <option value="official" ${archiveSource === 'official' ? 'selected' : ''}>📜 Đề chính thức HCMUT</option>
                <option value="gemini" ${archiveSource === 'gemini' ? 'selected' : ''}>✨ Do Gemini tạo</option>
              </select>
            </div>
          </div>
          <div class="rex-rev-list">${listHtml}</div>
        </div>`;

      $('rex-arch-back-btn')?.addEventListener('click', () => {
        if (archiveBackView === 'review' && reviewResult) renderReview();
        else renderLobby();
      });
      $('rex-arch-exam-btn')?.addEventListener('click', startArchiveExam);
      $('rex-arch-clear-btn')?.addEventListener('click', () => {
        if (!global.confirm || global.confirm(`Bạn có chắc muốn gỡ toàn bộ ${allEntries.length} câu khỏi Kho lưu trữ?`)) {
          ExamFlags.clear();
          renderArchive();
        }
      });
      $('rex-arch-close-btn')?.addEventListener('click', close);
      $('rex-arch-search')?.addEventListener('input', (e) => {
        archiveSearch = e.target.value || '';
        const pos = e.target.selectionStart;
        renderArchive();
        const s = $('rex-arch-search');
        if (s) { s.focus(); try { s.setSelectionRange(pos, pos); } catch (_) {} }
      });
      $('rex-arch-topic')?.addEventListener('change', (e) => { archiveTopic = e.target.value; renderArchive(); });
      $('rex-arch-source')?.addEventListener('change', (e) => { archiveSource = e.target.value; renderArchive(); });
      body.querySelectorAll('[data-rex-arch-note]').forEach(inp => {
        inp.addEventListener('input', () => ExamFlags.setNote(inp.dataset.rexArchNote, inp.value));
      });
      body.querySelectorAll('[data-rex-arch-remove]').forEach(btn => {
        btn.addEventListener('click', () => { ExamFlags.remove(btn.dataset.rexArchRemove); renderArchive(); });
      });
      body.querySelectorAll('[data-rex-arch-viz]').forEach(btn => {
        btn.addEventListener('click', () => {
          const qid = btn.dataset.rexArchViz;
          close();
          if (global.AppBridge && global.AppBridge.openExamQuestion) global.AppBridge.openExamQuestion(qid);
        });
      });
    }

    function closeOtherOverlays() {
      if (!global.AppBridge) return;
      if (global.AppBridge.closeAiDrawer) global.AppBridge.closeAiDrawer();
      if (global.AppBridge.closeTheoryDrawer) global.AppBridge.closeTheoryDrawer();
      if (global.AppBridge.closeRefSheetDrawer) global.AppBridge.closeRefSheetDrawer();
      if (global.AppBridge.closeProgressTree) global.AppBridge.closeProgressTree();
      if (global.AppBridge.closeLecture) global.AppBridge.closeLecture();
    }

    function openArchive() {
      closeOtherOverlays();
      isOpen = true;
      archiveBackView = 'lobby';
      overlay.classList.add('open');
      document.body.classList.add('rex-open');
      renderArchive();
    }

    function open(paperId) {
      closeOtherOverlays();
      isOpen = true;
      overlay.classList.add('open');
      document.body.classList.add('rex-open');
      if (paperId) {
        const p = getCatalog().find(x => x.id === paperId);
        if (p) { startExam(p); return; }
      }
      renderLobby();
    }

    function close() {
      if (view === 'active' && session) persistActive();
      stopTimer();
      closeSubmitConfirm();
      isOpen = false;
      overlay.classList.remove('open');
      document.body.classList.remove('rex-open');
    }

    $('rex-confirm-cancel')?.addEventListener('click', closeSubmitConfirm);
    $('rex-confirm-ok')?.addEventListener('click', () => submitExam(false));

    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (!confirmBackdrop.hasAttribute('hidden')) {
        if (e.key === 'Escape') closeSubmitConfirm();
        return;
      }
      if ((view === 'lobby' || view === 'archive') && e.key === 'Escape') { close(); return; }
      if (view !== 'active' || !session || session.paused) return;
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      const key = e.key.toLowerCase();
      const qMap = findQuestionMap();
      const q = qMap[session.qIds[session.idx]];
      if (!q) return;
      if (e.key === 'ArrowRight' && session.idx < session.qIds.length - 1) {
        session.idx++; persistActive(); renderActive();
      } else if (e.key === 'ArrowLeft' && session.idx > 0) {
        session.idx--; persistActive(); renderActive();
      } else if (key === 'f') {
        if (session.flags[q.id]) delete session.flags[q.id];
        else session.flags[q.id] = true;
        persistActive(); renderActive();
      } else if (['a', 'b', 'c', 'd'].includes(key)) {
        const ci = key.charCodeAt(0) - 97;
        if (ci < (q.options || []).length) {
          session.answers[q.id] = ci;
          persistActive(); renderActive();
        }
      }
    });

    injectLaunchButtons(open, openArchive);
    ExamFlags.onChanged(syncArchiveCountButtons);
    const bindBridge = () => {
      if (global.AppBridge) {
        global.AppBridge.openRealExam = open;
        global.AppBridge.openExamArchive = openArchive;
        global.AppBridge.closeRealExam = close;
      }
    };
    bindBridge();
    if (!global.AppBridge) setTimeout(bindBridge, 0);
  }

  global.RealExamUI = { init, getCatalog, getHistory, getBestScoreOverall };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
