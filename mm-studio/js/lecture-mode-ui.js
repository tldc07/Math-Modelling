/* ==========================================================================
   Math Modelling Visual Studio — Full-Screen Interactive Lecture Theatre UI
   Provides immersive, step-by-step guided teaching ("Từ Gốc đến Ngọn")
   paired with 16 live interactive simulation stages + Concept Roadmap +
   Micro-Check quizzes + persistent learning progress.
   ========================================================================== */

(function (global) {
  'use strict';

  const AE = global.AutomataEngine;
  const AR = global.AutomataRenderer;
  const DE = global.DynamicsEngine;
  const DR = global.DynamicsRenderer;
  const GT = global.GeminiTutor;
  const EB = global.ExamBank;

  const STORAGE_PROGRESS = 'hcmut_mm_lecture_progress_v1';

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  const UNI_SUB_MAP = {
    '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9',
    '₊':'+','₋':'-','ₐ':'a','ₑ':'e','ₒ':'o','ₓ':'x','ₕ':'h','ₖ':'k','ₗ':'l','ₘ':'m',
    'ₙ':'n','ₚ':'p','ₛ':'s','ₜ':'t','ᵢ':'i','ⱼ':'j'
  };
  function escSub(s) {
    return esc(s).replace(/([₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₒₓₕₖₗₘₙₚₛₜᵢⱼ]+)/g, run =>
      `<sub>${[...run].map(c => UNI_SUB_MAP[c] || c).join('')}</sub>`
    );
  }

  const EXTRA_FA = {
    slide444_enfa: {
      name: 'Slide 4.44 (ε-NFA 5 trạng thái)',
      states: ['0', '1', '2', '3', '4'], alphabet: ['a', 'b'], start: '0', accept: ['4'],
      transitions: [
        { from: '0', symbol: 'ε', to: '1' }, { from: '0', symbol: 'ε', to: '3' },
        { from: '1', symbol: 'a', to: '2' }, { from: '2', symbol: 'b', to: '1' },
        { from: '2', symbol: 'ε', to: '4' }, { from: '3', symbol: 'b', to: '4' }
      ]
    },
    no_111_dfa: {
      name: 'Không gác 3 ca liên tiếp (tránh 111)',
      states: ['q0', 'q1', 'q2'], alphabet: ['0', '1'], start: 'q0', accept: ['q0', 'q1', 'q2'],
      transitions: [
        { from: 'q0', symbol: '0', to: 'q0' }, { from: 'q0', symbol: '1', to: 'q1' },
        { from: 'q1', symbol: '0', to: 'q0' }, { from: 'q1', symbol: '1', to: 'q2' },
        { from: 'q2', symbol: '0', to: 'q0' }
      ]
    }
  };

  function resolveFA(keyOrObj) {
    const shared = (EB && EB.SHARED_FA) || {};
    if (!keyOrObj) return shared.slide423 || EXTRA_FA.slide444_enfa;
    if (typeof keyOrObj === 'string') return shared[keyOrObj] || EXTRA_FA[keyOrObj] || shared.slide423;
    return keyOrObj;
  }

  let cachedBif = null;
  function getBif() {
    if (!cachedBif) cachedBif = DE.computeLogisticBifurcation({ rMin: 0.2, rMax: 2.95, rSteps: 185 });
    return cachedBif;
  }

  function loadProgress() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_PROGRESS) || 'null');
      if (raw && typeof raw === 'object') {
        return {
          completed: new Set(Array.isArray(raw.completed) ? raw.completed : []),
          lastLesson: raw.lastLesson || 'regex-lang',
          lastBeat: Number.isFinite(raw.lastBeat) ? raw.lastBeat : 0
        };
      }
    } catch {}
    return { completed: new Set(), lastLesson: 'regex-lang', lastBeat: 0 };
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem(STORAGE_PROGRESS, JSON.stringify({
        completed: [...prog.completed],
        lastLesson: prog.lastLesson,
        lastBeat: prog.lastBeat
      }));
    } catch {}
  }

  function initLectureMode() {
    const overlay = $('lecture-overlay');
    const LC = global.LectureCurriculum;
    if (!overlay || !LC || !Array.isArray(LC.LESSONS) || LC.LESSONS.length === 0) return;

    const lessons = LC.LESSONS;
    const progress = loadProgress();
    const checkAnswers = {}; // beatId -> selected index

    let isOpen = false;
    let curLessonIdx = 0;
    let curBeatIdx = 0;
    let curMode = 'lesson'; // 'lesson' | 'drills' | 'tips'
    let curDrillIdx = 0;
    let curTipIdx = 0;
    const tipModes = {};
    const drillResults = {};
    const drillAiResults = {};
    const drillAiWork = {};
    const drillAiBusy = {};
    const drillHintsOpen = {};
    const drillSolOpen = {};
    let stageState = {};
    let autoPlayTimer = null;

    const lessonSel = $('lt-lesson-select');
    const roadmapPanel = $('lt-roadmap-panel');
    const progressRail = $('lt-progress-rail');
    const modeBarEl = $('lt-mode-bar');
    const narrativePane = $('lt-narrative-pane');
    const simPane = $('lt-sim-pane');
    const beatPillsEl = $('lt-beat-pills');

    function stopAutoPlay() {
      if (autoPlayTimer) { clearInterval(autoPlayTimer); autoPlayTimer = null; }
    }

    // Populate lesson dropdown grouped by Part I, Part II & Advanced Extensions
    if (lessonSel) {
      const p1 = lessons.filter(l => l.part === 'I');
      const p2 = lessons.filter(l => l.part === 'II');
      const adv = lessons.filter(l => l.part === 'ADV');
      lessonSel.innerHTML = `
        <optgroup label="📘 Phần I — Automata &amp; Ngôn ngữ Hình thức (Cơ bản)">
          ${p1.map(l => `<option value="${l.id}">${esc(l.title)}</option>`).join('')}
        </optgroup>
        <optgroup label="📘 Phần II — Hệ Động lực Rời rạc &amp; Liên tục (Cơ bản)">
          ${p2.map(l => `<option value="${l.id}">${esc(l.title)}</option>`).join('')}
        </optgroup>
        ${adv.length ? `<optgroup label="🌟 Phần Nâng cao — Mở rộng Giáo trình &amp; Tài liệu Tham khảo (${adv.length} Chuyên đề)">
          ${adv.map(l => `<option value="${l.id}">${esc(l.title)}</option>`).join('')}
        </optgroup>` : ''}`;
      lessonSel.addEventListener('change', () => {
        const idx = lessons.findIndex(l => l.id === lessonSel.value);
        if (idx >= 0) goTo(idx, 0);
      });
    }

    function getCurLesson() { return lessons[curLessonIdx]; }
    function getCurBeat() { return getCurLesson().beats[curBeatIdx]; }

    function initBeatStageState(beat) {
      stopAutoPlay();
      const s = beat.sim || {};
      stageState = {
        ...s,
        stepIdx: 0,
        minRound: 0,
        gtgStep: 0,
        includeDeadState: s.includeDeadState !== false,
        selectedEqIdx: 0,
        seeds: Array.isArray(s.seeds) ? s.seeds.map(pt => [...pt]) : [[2, 1], [1.5, 2.5]],
        inspectedState: null
      };
    }

    function renderRoadmap() {
      if (!roadmapPanel) return;
      const basicLessons = lessons.filter(l => l.tier !== 'advanced');
      const advLessons = lessons.filter(l => l.tier === 'advanced');
      const basicTotal = basicLessons.reduce((acc, l) => acc + l.beats.length, 0);
      const basicDone = basicLessons.reduce((acc, l) => acc + l.beats.filter(b => progress.completed.has(b.id)).length, 0);
      const advTotal = advLessons.reduce((acc, l) => acc + l.beats.length, 0);
      const advDone = advLessons.reduce((acc, l) => acc + l.beats.filter(b => progress.completed.has(b.id)).length, 0);
      const renderPart = (part, heading, headingColor) => {
        const list = lessons.filter(l => l.part === part);
        if (!list.length) return '';
        return `
          <div class="fw-700 text-sm mt-2 mb-1" style="color:${headingColor || 'var(--cyan)'}">${heading}</div>
          <div class="lt-roadmap-grid">
            ${list.map(l => {
              const lIdx = lessons.indexOf(l);
              const doneCnt = l.beats.filter(b => progress.completed.has(b.id)).length;
              const isDone = doneCnt === l.beats.length;
              const isCur = lIdx === curLessonIdx;
              const isAdv = l.tier === 'advanced';
              const numLabel = isAdv ? l.number : `Bài ${l.number}`;
              return `
                <button type="button" class="lt-roadmap-card ${isCur ? 'active' : ''} ${isDone ? 'completed' : ''}" data-rm-lesson="${lIdx}">
                  <div class="flex items-center justify-between gap-2">
                    <span class="badge ${isDone ? 'badge-emerald' : (isCur ? 'badge-cyan' : (isAdv ? 'badge-amber' : 'badge-violet'))}">${esc(numLabel)} · ${doneCnt}/${l.beats.length}</span>
                    ${isDone ? '<span style="color:var(--emerald);font-weight:800">✓ Đã học</span>' : (isAdv ? '<span class="badge badge-amber">🌟 Nâng cao</span>' : '')}
                  </div>
                  <div class="fw-700" style="font-size:13.5px">${esc(l.shortTitle)}</div>
                  <div class="lt-roadmap-chain">${escSub(l.conceptChain)}</div>
                </button>`;
            }).join('')}
          </div>`;
      };

      roadmapPanel.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div>
            <strong style="font-size:15px">🗺 Bản đồ Kiến thức Liên kết Toàn khóa CO2011 (Từ Gốc đến Ngọn)</strong>
            <span class="badge badge-cyan" style="margin-left:8px">📘 Cơ bản: ${basicDone}/${basicTotal}</span>
            ${advTotal ? `<span class="badge badge-amber" style="margin-left:6px">🌟 Nâng cao: ${advDone}/${advTotal}</span>` : ''}
          </div>
          <button type="button" class="btn btn-sm btn-rose" id="lt-roadmap-close-btn">✕ Đóng bản đồ</button>
        </div>
        <div class="text-sm text-muted mb-2">Mỗi bài giảng đi theo mạch <strong>Khởi nguồn → Nền tảng → Cơ chế mô phỏng → Định lý &amp; Chứng minh → Kết nối</strong>. Các chuyên đề gắn nhãn <strong>🌟 Nâng cao</strong> là phần mở rộng từ giáo trình trong Teaching Plan (không bắt buộc trong slide chính khóa).</div>
        ${renderPart('I', '📘 PHẦN I — AUTOMATA & NGÔN NGỮ HÌNH THỨC (Cơ bản: Bài 1 → Bài 5)', 'var(--cyan)')}
        ${renderPart('II', '📘 PHẦN II — HỆ ĐỘNG LỰC RỜI RẠC & LIÊN TỤC (Cơ bản: Bài 6 → Bài 9)', 'var(--emerald)')}
        ${renderPart('ADV', '🌟 PHẦN NÂNG CAO — GIÁO TRÌNH & TÀI LIỆU THAM KHẢO TEACHING PLAN (NC-1 → NC-6)', 'var(--amber)')}`;

      $('lt-roadmap-close-btn')?.addEventListener('click', () => roadmapPanel.classList.remove('open'));
      roadmapPanel.querySelectorAll('[data-rm-lesson]').forEach(btn => {
        btn.addEventListener('click', () => {
          roadmapPanel.classList.remove('open');
          goTo(Number(btn.dataset.rmLesson), 0);
        });
      });
    }

    function renderNarrative(lesson, beat) {
      const toneMap = { emerald: 'badge-emerald', cyan: 'badge-cyan', violet: 'badge-violet', amber: 'badge-amber', rose: 'badge-rose' };
      const phaseCls = toneMap[beat.phaseTone] || 'badge-cyan';
      const chosen = checkAnswers[beat.id];

      const theoremHtml = beat.theorem ? `
        <div class="lt-theorem-box">
          <div class="lt-theorem-label">${escSub(beat.theorem.title)}</div>
          <div>${GT.formatMarkdown(beat.theorem.body)}</div>
        </div>` : '';

      const lookHtml = beat.lookFor ? `
        <div class="lt-look-callout">
          <strong>👀 Quan sát &amp; Thao tác trên Mô phỏng bên phải:</strong><br>
          ${GT.formatMarkdown(beat.lookFor)}
        </div>` : '';

      const checkHtml = beat.check ? `
        <div class="lt-check-card">
          <div class="lt-check-title">🧠 Tự kiểm chứng Hiểu bản chất (Micro-Check)</div>
          <div>${GT.formatMarkdown(beat.check.question)}</div>
          <div class="lt-check-opts">
            ${beat.check.options.map((opt, idx) => {
              let cls = '';
              if (chosen !== undefined) {
                if (idx === beat.check.answer) cls = 'correct';
                else if (idx === chosen) cls = 'wrong';
              }
              const letter = ['A', 'B', 'C', 'D'][idx] || String(idx + 1);
              return `<button type="button" class="lt-check-btn ${cls}" data-lt-check="${idx}">
                <span class="badge ${cls === 'correct' ? 'badge-emerald' : (cls === 'wrong' ? 'badge-rose' : 'badge-cyan')}" style="flex-shrink:0">${letter}</span>
                <span>${GT.formatInlineMarkdown(opt)}</span>
              </button>`;
            }).join('')}
          </div>
          ${chosen !== undefined ? `
            <div class="lt-check-feedback">
              <strong>${chosen === beat.check.answer ? '✅ Chính xác tuyệt đối!' : '💡 Cùng xem lại bản chất nhé:'}</strong>
              <div class="mt-1">${GT.formatMarkdown(beat.check.explanation)}</div>
            </div>` : ''}
        </div>` : '';

      const bridgeHtml = beat.bridge ? `
        <div class="lt-bridge-card">${GT.formatMarkdown(beat.bridge)}</div>` : '';

      const isAdv = lesson.tier === 'advanced';
      const numLabel = isAdv ? lesson.number : `Bài ${lesson.number}`;
      narrativePane.innerHTML = `
        <div class="lt-phase-row">
          <span class="badge ${phaseCls}">${esc(beat.phase)}</span>
          ${isAdv ? '<span class="badge badge-amber">🌟 Nâng cao • Giáo trình</span>' : '<span class="badge badge-emerald">📘 Cơ bản</span>'}
          <span class="badge badge-cyan">${esc(numLabel)} · Chặng ${curBeatIdx + 1}/${lesson.beats.length}</span>
          <span class="text-sm text-muted">${esc(lesson.shortTitle)}</span>
        </div>
        <h2 class="lt-beat-title">${GT.formatInlineMarkdown(beat.title)}</h2>
        ${curBeatIdx === 0 ? `<div class="text-sm text-muted mb-3" style="padding:7px 10px;background:var(--bg-input);border-radius:8px;border:1px solid var(--border)"><strong>🧭 Mạch kiến thức bài này:</strong> ${escSub(lesson.conceptChain)}</div>` : ''}
        <div class="lt-narrative-content">${GT.formatMarkdown(beat.narrative)}</div>
        ${theoremHtml}
        ${lookHtml}
        ${checkHtml}
        ${bridgeHtml}`;

      narrativePane.querySelectorAll('[data-lt-check]').forEach(btn => {
        btn.addEventListener('click', () => {
          checkAnswers[beat.id] = Number(btn.dataset.ltCheck);
          renderNarrative(lesson, beat);
          notifyLectureCtx();
        });
      });
    }

    /* ----------------------------------------------------------------------
       LIVE INTERACTIVE SIMULATION STAGE RENDERER (16 TAILORED STAGE KINDS)
       ---------------------------------------------------------------------- */
    const FA_CONTEXT_MAP = {
      slide423: 'Đối tượng mô phỏng là **DFA Slide 4.23** trên $\\Sigma = \\{a, b\\}$ ($q_0 \\to$ khởi đầu, $F = \\{q_1\\}$). Mũi tên `b` tiến dần `q0→q1→q2` (giữ ở `q2`), mũi tên `a` lùi dần `q2→q1→q0` (giữ ở `q0`).',
      hk241_q5: 'Đối tượng mô phỏng là **Complete DFA Đề HK241 Câu 5** trên $\\Sigma = \\{0, 1\\}$ ($6$ trạng thái, $F = \\{q_5\\}$), nhận diện chuỗi dạng $0 w_1 00 w_2 0$. Trạng thái `q2` là **trạng thái chết** đón mọi chuỗi bắt đầu bằng `1`.',
      rev1712: 'Đối tượng mô phỏng là **NFA Đề Rev 1712** trên $\\Sigma = \\{a, b\\}$ ($Q = \\{0, 1, 2, 3\\}, q_0 = 0, F = \\{1, 2\\}$). Từ trạng thái `3`, đọc `a` rẽ song song sang cả `0` và `1`.',
      slide444_enfa: 'Đối tượng mô phỏng là **$\\varepsilon$-NFA Slide 4.44** trên $\\Sigma = \\{a, b\\}$ ($Q = \\{0..4\\}, q_0 = 0, F = \\{4\\}$), có ba cung rỗng `0→1`, `0→3` và `2→4` nhảy tự do không tốn ký tự.',
      slide445: 'Đối tượng mô phỏng là **NFA Slide 4.45** trên $\\Sigma = \\{a, b, c\\}$ ($Q = \\{0..3\\}, q_0 = 0, F = \\{2\\}$), có nhánh `0 —b→ {0, 3}` và không có cung ra từ `2`.',
      slide456: 'Đối tượng mô phỏng là **NFA Slide 4.56** trên $\\Sigma = \\{a, b\\}$ ($Q = \\{0, 1, 2\\}, q_0 = 0, F = \\{0, 2\\}$), thiếu cung `a` từ `0` và cung `b` từ `1` nên sinh thêm nút chết $\\emptyset$ khi hoàn tất thành Complete DFA.',
      hk182_nfa: 'Đối tượng mô phỏng là **NFA Đề HK182 (Q12–Q19)** trên $\\Sigma = \\{a, b\\}$ ($Q = \\{A, B, C, D\\}, q_0 = A, F = \\{C, D\\}$), phân nhánh `A —a→ {A, B}` và thiếu cung `b` từ `A`.',
      slide455: 'Đối tượng mô phỏng là **Complete DFA Slide 4.55** gồm $9$ trạng thái $\\{0..8\\}$ trên $\\Sigma = \\{a, b\\}$, bắt đầu tại $0$ và chấp nhận tại $F = \\{1, 6\\}$.',
      hk231_q19: 'Đối tượng mô phỏng là **Complete DFA Đề HK231 Q19** gồm $7$ trạng thái $\\{A..G\\}$ trên $\\Sigma = \\{a, b\\}$, bắt đầu tại $A$ và chấp nhận tại $F = \\{D\\}$.',
      hk192_q11: 'Đối tượng mô phỏng là **Complete DFA Đề HK192 Q11** gồm $5$ trạng thái $\\{p, q, r, s, t\\}$ trên $\\Sigma = \\{a, b\\}$, bắt đầu tại $p$, chấp nhận tại $F = \\{s, t\\}$ (`r` là trạng thái bẫy từ chối; `s, t` đều tự lặp chấp nhận).',
      rev1712_q13: 'Đối tượng mô phỏng là **Complete DFA Đề Rev 1712 Q13** gồm $3$ trạng thái $\\{q_0, q_1, q_2\\}$ trên $\\Sigma = \\{a, b\\}$, bắt đầu tại $q_0$ và chấp nhận tại $F = \\{q_0, q_2\\}$.',
      no_111_dfa: 'Đối tượng mô phỏng là **Partial DFA quy tắc lịch trực** trên $\\Sigma = \\{0, 1\\}$ (`0` = nghỉ, `1` = trực), cấm $3$ ca trực liên tiếp (`111`). Trạng thái $q_k$ ghi nhớ số ca trực liên tiếp hiện có ($k = 0, 1, 2$).'
    };

    const PUMPING_CONTEXT_MAP = {
      anbn: 'Ngôn ngữ đang xét: $L = \\{a^n b^n \\mid n \\ge 0\\}$ (số chữ `a` đứng trước phải **bằng đúng** số chữ `b` đứng sau). Chuỗi mẫu $w = a^p b^p$. Hãy tách $w = xyz$ thỏa $|xy| \\le p, |y| \\ge 1$ rồi chọn $i$ để phá vỡ thế cân bằng.',
      wwr: 'Ngôn ngữ đang xét: $L = \\{w w^R \\mid w \\in \\{a, b\\}^*\\}$ (chuỗi đối xứng độ dài chẵn). Chuỗi mẫu $w = a^p b b a^p$. Hãy thử chọn số lần bơm $i$ để phá tính đối xứng.',
      na_eq_nb: 'Ngôn ngữ đang xét: $L = \\{w \\in \\{a, b\\}^* \\mid n_a(w) = n_b(w)\\}$ (tổng số `a` bằng tổng số `b` ở mọi thứ tự). Chuỗi mẫu $w = a^p b^p$. Chọn $i$ để làm lệch số lượng `a` và `b`.',
      an_gt_bm: 'Ngôn ngữ đang xét: $L = \\{a^n b^m \\mid n > m \\ge 0\\}$ (số chữ `a` đứng trước phải **lớn hơn hẳn** số chữ `b`). Chuỗi mẫu $w = a^{p+1} b^p$. Hãy thử cả bơm lên lẫn bơm xuống để tìm $i$ phá điều kiện $n > m$.',
      a_square: 'Ngôn ngữ đang xét: $L = \\{a^{n^2} \\mid n \\ge 1\\}$ (chuỗi chỉ gồm `a` có độ dài là **số chính phương** $1, 4, 9, \\dots$). Chuỗi mẫu $w = a^{p^2}$. Khi bơm $y$ độ dài $1 \\le |y| \\le p$, hãy kiểm tra xem độ dài mới có còn là số chính phương không.'
    };

    function faMetaPills(fa, kindLabel) {
      if (!fa) return [];
      const qPill = fa.states.length <= 6 ? `Q = {${fa.states.join(', ')}}` : `|Q| = ${fa.states.length}`;
      return [
        kindLabel || null,
        qPill,
        `Σ = {${fa.alphabet.join(', ')}}`,
        `q₀ = ${fa.start}`,
        `F = {${fa.accept.join(', ')}}`
      ].filter(Boolean);
    }

    function renderSimContext(text, metaParts) {
      const pills = (metaParts || []).filter(Boolean);
      if (!text && !pills.length) return '';
      return `
        <div class="lt-sim-context">
          <div class="lt-sim-context-head">
            <span class="lt-sim-context-label">📋 Bối cảnh đề bài đang mô phỏng</span>
            ${pills.length ? `<div class="lt-sim-context-meta">${pills.map(m => `<span class="lt-sim-context-pill">${escSub(m)}</span>`).join('')}</div>` : ''}
          </div>
          ${text ? `<div class="lt-sim-context-body">${GT.formatMarkdown(text)}</div>` : ''}
        </div>`;
    }

    function renderSimStage() {
      const s = stageState;
      const title = s.title || 'Mô phỏng Trực quan Từng bước';
      notifyLectureCtx();

      // 0. TEACHING PLAN ADVANCED INTERACTIVE STAGES
      if (s.kind === 'adv-stage' && global.TeachingPlanExtensions && typeof global.TeachingPlanExtensions.renderAdvStage === 'function') {
        global.TeachingPlanExtensions.renderAdvStage(simPane, s);
        return;
      }

      // 1. LANGUAGE OPS & WORD SPLITTER
      if (s.kind === 'lang-ops') {
        const L1 = AE.parseWordList(s.l1 || 'a, aab, bbc, ba');
        const L2 = AE.parseWordList(s.l2 || 'e, a, ba');
        const inStar = AE.checkWordInStar(L1, s.word || '');
        const inPow = AE.checkWordInPower(L1, s.k || 3, s.word || '');
        const u = AE.langUnion(L1, L2), inter = AE.langIntersect(L1, L2), cat = AE.langConcat(L1, L2, 24);
        const fmtSet = (arr) => `{ ${arr.map(AE.formatWord).join(', ')} }`;

        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">🔬 ${esc(title)}</div><span class="badge badge-cyan">Tương tác trực tiếp</span></div>
            ${renderSimContext(s.context || `Cho hai ngôn ngữ $L_1 = ${fmtSet(L1)}$ và $L_2 = ${fmtSet(L2)}$ cùng bậc lũy thừa $k = ${s.k || 3}$. Thử chọn một chuỗi $w$ để kiểm tra khả năng tách mảnh thuộc $L_1^*$ và $L_1^{${s.k || 3}}$.`, [`L₁ = ${fmtSet(L1)}`, `L₂ = ${fmtSet(L2)}`, `k = ${s.k || 3}`])}
            <div class="lt-sim-toolbar">
              <span class="text-sm text-muted">Bấm chọn chuỗi thử w:</span>
              ${(s.sampleWords || ['e', 'a', 'abbcaab']).map(w => `<button type="button" class="btn btn-sm ${s.word === w ? 'btn-primary' : ''}" data-lt-word="${esc(w)}">${esc(w === 'e' ? 'ε (rỗng)' : w)}</button>`).join('')}
              <input type="text" id="lt-lang-word-in" value="${esc(s.word || '')}" style="flex:1 1 95px;min-width:0" class="mono" placeholder="Gõ w...">
              <button type="button" class="btn btn-emerald btn-sm" id="lt-lang-go">Kiểm tra</button>
            </div>
            <div class="mm-kpi-grid">
              <div class="mm-kpi"><div class="mm-kpi-label">|∅| (Tập rỗng)</div><div class="mm-kpi-val" style="color:var(--rose)">0 chuỗi</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">|{ε}| (Chuỗi rỗng)</div><div class="mm-kpi-val" style="color:var(--emerald)">1 chuỗi</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">w ∈ L<sub>1</sub>* ?</div><div class="mm-kpi-val" style="color:${inStar.inStar ? 'var(--emerald)' : 'var(--rose)'}">${inStar.inStar ? '✓ CÓ' : '✕ KHÔNG'}</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">w ∈ L<sub>1</sub><sup>${s.k}</sup> ?</div><div class="mm-kpi-val" style="color:${inPow.inPower ? 'var(--emerald)' : 'var(--rose)'}">${inPow.inPower ? '✓ CÓ' : '✕ KHÔNG'}</div></div>
            </div>
            <div class="callout ${inPow.inPower ? 'callout-emerald' : (inStar.inStar ? 'callout-amber' : 'callout-rose')} mb-3">
              <strong>Phân tích chuỗi <code>${esc(AE.formatWord(inStar.word))}</code> trên L₁ = <code>${esc(fmtSet(L1))}</code>:</strong><br>
              • Trong <strong>L₁*</strong>: ${inStar.inStar ? `✅ Tách được thành <strong>${inStar.factors.length} mảnh</strong>: <code class="mono">${esc(inStar.factors.length ? inStar.factors.map(AE.formatWord).join(' · ') : 'ε (0 mảnh)')}</code>` : '❌ Không thể ghép từ các từ của L₁!'}<br>
              • Trong <strong>L₁<sup>${s.k}</sup></strong>: ${inPow.inPower ? `✅ Ghép đúng <strong>${s.k} từ</strong>: <code class="mono">${esc(inPow.factors.map(AE.formatWord).join(' · '))}</code>` : `❌ Không tồn tại cách tách dùng đúng ${s.k} từ!`}
            </div>
            <div class="md-table-wrap">
              <table class="mm-table" style="text-align:left">
                <thead><tr><th style="width:125px">Phép toán</th><th>Kết quả</th></tr></thead>
                <tbody>
                  <tr><td class="mono fw-700">L₁ ∪ L₂</td><td class="mono text-sm" style="text-align:left">${esc(fmtSet(u))}</td></tr>
                  <tr><td class="mono fw-700">L₁ ∩ L₂</td><td class="mono text-sm" style="text-align:left">${esc(fmtSet(inter))}</td></tr>
                  <tr><td class="mono fw-700">L₁ · L₂</td><td class="mono text-sm" style="text-align:left">${esc(fmtSet(cat.slice(0, 18)))}${cat.length > 18 ? ' ...' : ''}</td></tr>
                </tbody>
              </table>
            </div>
          </div>`;
        simPane.querySelectorAll('[data-lt-word]').forEach(b => b.addEventListener('click', () => { s.word = b.dataset.ltWord; renderSimStage(); }));
        $('lt-lang-go')?.addEventListener('click', () => { s.word = $('lt-lang-word-in').value.trim(); renderSimStage(); });
        return;
      }

      // 2. REGEX EQUIVALENCE & COUNTER-EXAMPLE
      if (s.kind === 'regex-equiv') {
        let content = '';
        try {
          const eq = AE.checkEquivalence(s.regex1 || '(a+b)*', s.regex2 || '(a+b*)*');
          const rel = eq.equivalent ? '✅ TƯƠNG ĐƯƠNG HOÀN TOÀN (L(E₁) = L(E₂))'
            : (eq.subset1In2 ? '❌ KHÔNG TƯƠNG ĐƯƠNG (L(E₁) ⊂ L(E₂))'
              : (eq.subset2In1 ? '❌ KHÔNG TƯƠNG ĐƯƠNG (L(E₂) ⊂ L(E₁))' : '❌ KHÔNG TƯƠNG ĐƯƠNG (Không bao hàm nhau)'));
          content = `
            <div class="callout ${eq.equivalent ? 'callout-emerald' : 'callout-rose'} mb-3">
              <strong>${esc(rel)}</strong>
              ${!eq.equivalent ? `<div class="mt-1">Phản ví dụ ngắn nhất: <code class="mono" style="font-size:14.5px;font-weight:800">${esc(AE.formatWord(eq.counterExample))}</code> (${eq.counterExampleIn1 ? '∈ E₁ nhưng ∉ E₂' : '∉ E₁ nhưng ∈ E₂'})</div>` : '<div class="mt-1 text-sm">Mọi chuỗi trên Σ đều cho cùng kết quả trên hai minDFA đẳng cấu bên dưới!</div>'}
            </div>
            <div class="mm-dual-grid">
              <div>
                <div class="text-sm fw-700 mb-1">minDFA(E₁) — ${eq.minDFA1.states.length} trạng thái</div>
                <div class="mm-svg-wrap">${AR.renderFA(eq.minDFA1, { height: 205 })}</div>
                <div class="text-sm text-muted mt-1">Mẫu: <code class="mono">${esc(AE.sampleAcceptedWords(eq.minDFA1, 6).map(AE.formatWord).join(', ') || '∅')}</code></div>
              </div>
              <div>
                <div class="text-sm fw-700 mb-1">minDFA(E₂) — ${eq.minDFA2.states.length} trạng thái</div>
                <div class="mm-svg-wrap">${AR.renderFA(eq.minDFA2, { height: 205 })}</div>
                <div class="text-sm text-muted mt-1">Mẫu: <code class="mono">${esc(AE.sampleAcceptedWords(eq.minDFA2, 6).map(AE.formatWord).join(', ') || '∅')}</code></div>
              </div>
            </div>`;
        } catch (err) {
          content = `<div class="callout callout-rose">Lỗi cú pháp Regex: ${esc(err.message)}</div>`;
        }

        const curRxPreset = Array.isArray(s.presets) ? s.presets.find(p => p.r1 === s.regex1 && p.r2 === s.regex2) : null;
        const rxCtx = curRxPreset
          ? `Đang so sánh cặp biểu thức **${curRxPreset.label}**: $E_1 = ${s.regex1}$ và $E_2 = ${s.regex2}$. Bài toán là kiểm tra xem $L(E_1) = L(E_2)$ hay tồn tại một chuỗi phản ví dụ phân biệt hai ngôn ngữ.`
          : (s.context || `Đang so sánh hai biểu thức chính quy $E_1 = ${s.regex1}$ và $E_2 = ${s.regex2}$ xem chúng có sinh ra cùng một ngôn ngữ hay không.`);
        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">⚖ ${esc(title)}</div></div>
            ${renderSimContext(rxCtx, [`E₁ = ${s.regex1 || '∅'}`, `E₂ = ${s.regex2 || '∅'}`])}
            ${Array.isArray(s.presets) ? `<div class="flex flex-wrap gap-2 mb-2">${s.presets.map((p, i) => `<button type="button" class="btn btn-sm ${s.regex1 === p.r1 && s.regex2 === p.r2 ? 'btn-primary' : ''}" data-lt-rxp="${i}">${esc(p.label)}</button>`).join('')}</div>` : ''}
            <div class="lt-sim-toolbar">
              <input type="text" id="lt-rx1" value="${esc(s.regex1 || '')}" style="flex:1 1 120px;min-width:0" class="mono" placeholder="E1">
              <span class="fw-700">vs</span>
              <input type="text" id="lt-rx2" value="${esc(s.regex2 || '')}" style="flex:1 1 120px;min-width:0" class="mono" placeholder="E2">
              <button type="button" class="btn btn-primary btn-sm" id="lt-rx-go">So sánh</button>
            </div>
            ${content}
          </div>`;
        simPane.querySelectorAll('[data-lt-rxp]').forEach(b => b.addEventListener('click', () => {
          const p = s.presets[Number(b.dataset.ltRxp)];
          if (p) { s.regex1 = p.r1; s.regex2 = p.r2; renderSimStage(); }
        }));
        $('lt-rx-go')?.addEventListener('click', () => {
          s.regex1 = $('lt-rx1').value.trim(); s.regex2 = $('lt-rx2').value.trim(); renderSimStage();
        });
        return;
      }

      // 3. STEP-BY-STEP FA / NFA / ε-NFA TRACE
      if (s.kind === 'fa-trace') {
        const fa = resolveFA(s.preset);
        const info = AE.analyzeFA(fa);
        const tr = AE.traceFA(fa, s.word || '');
        s.stepIdx = Math.max(0, Math.min(tr.steps.length - 1, s.stepIdx || 0));
        const cur = tr.steps[s.stepIdx];
        const chars = tr.word.split('');

        let inspHtml = '';
        if (s.inspectedState) {
          const nfa = AE.normalizeFA(fa);
          const out = nfa.transitions.filter(t => t.from === s.inspectedState);
          const ecl = AE.epsClosure(nfa, [s.inspectedState]);
          inspHtml = `<div class="callout mt-2" style="padding:8px 10px"><strong>🔍 Trạng thái <code>${esc(s.inspectedState)}</code>:</strong> ε-closure = <code class="mono">{${esc(ecl.join(', '))}}</code> · Cung ra: ${out.map(t => `<code class="mono">${esc(t.symbol)}→${esc(t.to)}</code>`).join(', ') || 'không có'}</div>`;
        }

        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head">
              <div class="lt-sim-title">⚙ ${esc(title)}</div>
              <span class="badge badge-violet">${esc(info.kind)} · ${tr.fa.states.length} trạng thái</span>
            </div>
            ${renderSimContext(s.context || FA_CONTEXT_MAP[s.preset] || `Đang truy vết máy **${tr.fa.name || info.kind}** trên chuỗi đầu vào $w$ từng ký tự một để kiểm tra $w \\in L(M)$.`, faMetaPills(tr.fa, info.kind))}
            <div class="lt-sim-toolbar">
              ${(s.sampleWords || []).map(w => `<button type="button" class="btn btn-sm ${s.word === w ? 'btn-primary' : ''}" data-lt-faw="${esc(w)}">${esc(w === 'e' ? 'ε' : w)}</button>`).join('')}
              <input type="text" id="lt-fa-in" value="${esc(s.word || '')}" style="flex:1 1 90px;min-width:0" class="mono">
              <button type="button" class="btn btn-emerald btn-sm" id="lt-fa-go">Chạy</button>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" class="btn btn-sm" id="lt-fa-prev" ${s.stepIdx <= 0 ? 'disabled' : ''}>◀ Bước trước</button>
                <span class="badge badge-cyan">Bước ${s.stepIdx} / ${tr.steps.length - 1}</span>
                <button type="button" class="btn btn-sm" id="lt-fa-next" ${s.stepIdx >= tr.steps.length - 1 ? 'disabled' : ''}>Bước sau ▶</button>
                <button type="button" class="btn btn-emerald btn-sm" id="lt-fa-play">${autoPlayTimer ? '⏸ Dừng' : '▶ Tự động'}</button>
              </div>
              <span class="badge ${tr.accepted ? 'badge-emerald' : 'badge-rose'}">${tr.accepted ? '✅ CHẤP NHẬN' : '❌ TỪ CHỐI'}</span>
            </div>
            <div class="trace-tape">
              <span class="tape-cell ${s.stepIdx === 0 ? 'current' : 'done'}" data-lt-tape="0">START</span>
              ${chars.map((ch, idx) => `<span class="tape-cell ${s.stepIdx === idx + 1 ? 'current' : (s.stepIdx > idx + 1 ? 'done' : '')}" data-lt-tape="${idx + 1}">${esc(ch)}</span>`).join('')}
            </div>
            <div class="mm-svg-wrap" id="lt-fa-svg">${AR.renderFA(tr.fa, { height: 280, activeStates: cur.activeStates, firedEdges: cur.firedEdges })}</div>
            ${inspHtml}
          </div>
          <div class="lt-sim-caption">${GT.formatMarkdown(
            cur.step === 0
              ? `**Bước 0 (Khởi tạo):** Bắt đầu từ trạng thái \`${tr.fa.start}\` và lan theo các cung rỗng, ta có $\\varepsilon\\text{-closure}(\\{${tr.fa.start}\\}) = \\{${cur.activeStates.join(', ')}\\}$.`
              : `**Bước ${cur.step} — Đọc ký tự \`${cur.symbol}\`:** Từ tập đang hoạt động \`{${cur.fromStates.join(', ') || '∅'}}\`, đi theo cung \`${cur.symbol}\` thu được \`{${cur.movedStates.join(', ') || '∅'}}\`, rồi lấy bao đóng rỗng để nhận tập trạng thái mới **\`{${cur.activeStates.join(', ') || '∅'}}\`**${cur.hasAccept ? ' *(tập này đang chứa trạng thái chấp nhận)*' : (cur.dead ? ' *(tất cả các nhánh đã đi vào ngõ cụt ∅)*' : '')}.`
          )}</div>`;

        simPane.querySelectorAll('[data-lt-faw]').forEach(b => b.addEventListener('click', () => { stopAutoPlay(); s.word = b.dataset.ltFaw; s.stepIdx = 0; renderSimStage(); }));
        $('lt-fa-go')?.addEventListener('click', () => { stopAutoPlay(); s.word = $('lt-fa-in').value.trim(); s.stepIdx = 0; renderSimStage(); });
        $('lt-fa-prev')?.addEventListener('click', () => { stopAutoPlay(); s.stepIdx--; renderSimStage(); });
        $('lt-fa-next')?.addEventListener('click', () => { stopAutoPlay(); s.stepIdx++; renderSimStage(); });
        $('lt-fa-play')?.addEventListener('click', () => {
          if (autoPlayTimer) { stopAutoPlay(); renderSimStage(); return; }
          s.stepIdx = 0; renderSimStage();
          autoPlayTimer = setInterval(() => {
            if (s.stepIdx < tr.steps.length - 1) { s.stepIdx++; renderSimStage(); }
            else { stopAutoPlay(); renderSimStage(); }
          }, 900);
        });
        simPane.querySelectorAll('[data-lt-tape]').forEach(el => el.addEventListener('click', () => { stopAutoPlay(); s.stepIdx = Number(el.dataset.ltTape); renderSimStage(); }));
        $('lt-fa-svg')?.querySelectorAll('[data-fa-state]').forEach(g => g.addEventListener('click', () => { s.inspectedState = g.dataset.faState; renderSimStage(); }));
        return;
      }

      // 4. SUBSET CONSTRUCTION STEPPER
      if (s.kind === 'subset-step') {
        const fa = resolveFA(s.preset);
        const res = AE.nfaToDFA(fa, { includeDeadState: !!s.includeDeadState });
        s.stepIdx = Math.max(0, Math.min(res.steps.length - 1, s.stepIdx || 0));
        const cur = res.steps[s.stepIdx];
        const alpha = res.dfa.alphabet;

        const subCtx = (Array.isArray(s.altPresets) && FA_CONTEXT_MAP[s.preset])
          ? `${FA_CONTEXT_MAP[s.preset]} Bài toán là chạy từng bước **Subset Construction** (bắt đầu từ $\\varepsilon\\text{-cl}(\\{q_0\\})$) để chuyển máy này thành DFA tương đương và so sánh trường hợp giữ/bỏ nút chết $\\emptyset$.`
          : (s.context || FA_CONTEXT_MAP[s.preset]);
        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head">
              <div class="lt-sim-title">🔀 ${esc(title)}</div>
              <label class="flex items-center gap-2 text-sm" style="cursor:pointer"><input type="checkbox" id="lt-nd-dead" ${s.includeDeadState ? 'checked' : ''}> Bao gồm nút chết ∅</label>
            </div>
            ${renderSimContext(subCtx, faMetaPills(res.nfa, 'NFA gốc'))}
            ${Array.isArray(s.altPresets) ? `<div class="flex flex-wrap gap-2 mb-2">${s.altPresets.map(p => `<button type="button" class="btn btn-sm ${s.preset === p.key ? 'btn-primary' : ''}" data-lt-ndp="${p.key}">${esc(p.label)}</button>`).join('')}</div>` : ''}
            <div class="lt-sim-toolbar">
              <button type="button" class="btn btn-sm" id="lt-nd-prev" ${s.stepIdx <= 0 ? 'disabled' : ''}>◀ Bước trước</button>
              <span class="badge badge-emerald">Bước BFS ${s.stepIdx + 1} / ${res.steps.length}</span>
              <button type="button" class="btn btn-sm" id="lt-nd-next" ${s.stepIdx >= res.steps.length - 1 ? 'disabled' : ''}>Bước sau ▶</button>
              <span class="badge badge-cyan">DFA có ∅: ${res.stateCountWithDead}</span>
              <span class="badge badge-amber">DFA bỏ ∅: ${res.stateCountWithoutDead}</span>
            </div>
            <div class="mm-dual-grid mb-2">
              <div>
                <div class="text-sm fw-700 mb-1">NFA gốc (đang chọn: {${esc(cur.members.join(', ') || '∅')}})</div>
                <div class="mm-svg-wrap">${AR.renderFA(res.nfa, { height: 215, activeStates: cur.members })}</div>
              </div>
              <div>
                <div class="text-sm fw-700 mb-1">DFA Tập con (đang khai triển: ${esc(cur.state)})</div>
                <div class="mm-svg-wrap">${AR.renderFA(res.dfa, { height: 215, activeStates: [cur.state] })}</div>
              </div>
            </div>
            <div class="md-table-wrap">
              <table class="mm-table">
                <thead><tr><th>#</th><th>Tập con S</th>${alpha.map(a => `<th>δ(S, ${esc(a)})</th>`).join('')}<th>Trạng thái</th></tr></thead>
                <tbody>
                  ${res.steps.slice(0, s.stepIdx + 1).map((st, idx) => `
                    <tr class="${idx === s.stepIdx ? 'row-active' : (st.isAccept ? 'row-accept' : '')}" style="cursor:pointer" data-lt-ndrow="${idx}">
                      <td class="mono">${st.step}</td>
                      <td class="mono fw-700">${st.isStart ? '→ ' : ''}${esc(st.state)}</td>
                      ${alpha.map(a => `<td class="mono">${esc(st.moves[a]?.label || '∅')}</td>`).join('')}
                      <td>${st.isAccept ? '<span class="badge badge-emerald">Accept *</span>' : (st.isDead ? '<span class="badge badge-rose">Dead ∅</span>' : 'Thường')}</td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>`;

        $('lt-nd-dead')?.addEventListener('change', (e) => { s.includeDeadState = e.target.checked; s.stepIdx = 0; renderSimStage(); });
        $('lt-nd-prev')?.addEventListener('click', () => { s.stepIdx--; renderSimStage(); });
        $('lt-nd-next')?.addEventListener('click', () => { s.stepIdx++; renderSimStage(); });
        simPane.querySelectorAll('[data-lt-ndrow]').forEach(r => r.addEventListener('click', () => { s.stepIdx = Number(r.dataset.ltNdrow); renderSimStage(); }));
        simPane.querySelectorAll('[data-lt-ndp]').forEach(b => b.addEventListener('click', () => { s.preset = b.dataset.ltNdp; s.stepIdx = 0; renderSimStage(); }));
        return;
      }

      // 5. MIN-DFA PARTITION REFINEMENT STEPPER
      if (s.kind === 'min-dfa-step') {
        const fa = resolveFA(s.preset);
        const res = AE.minimizeDFA(fa);
        const maxRound = res.iterations.length;
        s.minRound = Math.max(0, Math.min(maxRound, s.minRound || 0));
        const shownIters = res.iterations.slice(0, Math.max(1, s.minRound));
        const curIter = res.iterations[Math.min(res.iterations.length - 1, s.minRound)];
        const alpha = res.inputDFA.alphabet;

        const headerCols = shownIters.map((it, idx) =>
          `<th>cl<sub>${idx}</sub></th>` + alpha.map(a => `<th>cl<sub>${idx}</sub>(s,${esc(a)})</th>`).join('')
        ).join('');
        const rows = res.reachable.map(st => {
          const r0 = res.iterations[0].rows.find(r => r.state === st);
          const cells = shownIters.map(it => {
            const rw = it.rows.find(r => r.state === st);
            return `<td class="mono fw-700" style="color:var(--cyan)">${rw?.clPrev ?? '—'}</td>` + alpha.map(a => `<td class="mono">${rw?.destClasses[a]?.cl ?? '—'}</td>`).join('');
          }).join('');
          const lastRw = shownIters[shownIters.length - 1].rows.find(r => r.state === st);
          return `<tr class="${r0?.isAccept ? 'row-accept' : ''}">
            <td class="mono fw-700">${r0?.isStart ? '→ ' : ''}${esc(st)}${r0?.isAccept ? ' *' : ''}</td>
            ${cells}
            ${s.minRound > 0 ? `<td class="mono fw-700" style="color:var(--emerald)">C${lastRw?.clNext ?? ''}</td>` : ''}
          </tr>`;
        }).join('');

        const minCtx = (Array.isArray(s.altPresets) && FA_CONTEXT_MAP[s.preset])
          ? `${FA_CONTEXT_MAP[s.preset]} Bài toán là phân hoạch tinh dần $\\text{cl}_0, \\text{cl}_1, \\dots$ để gộp các trạng thái tương đương thành Complete minDFA duy nhất.`
          : (s.context || FA_CONTEXT_MAP[s.preset]);
        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head">
              <div class="lt-sim-title">🧩 ${esc(title)}</div>
              <span class="badge badge-emerald">${res.reachable.length} → ${res.stateCount} trạng thái</span>
            </div>
            ${renderSimContext(minCtx, faMetaPills(res.inputDFA, 'DFA gốc'))}
            ${Array.isArray(s.altPresets) ? `<div class="flex flex-wrap gap-2 mb-2">${s.altPresets.map(p => `<button type="button" class="btn btn-sm ${s.preset === p.key ? 'btn-primary' : ''}" data-lt-mdp="${p.key}">${esc(p.label)}</button>`).join('')}</div>` : ''}
            <div class="lt-sim-toolbar">
              <button type="button" class="btn btn-sm" id="lt-md-prev" ${s.minRound <= 0 ? 'disabled' : ''}>◀ Vòng trước</button>
              ${Array.from({ length: maxRound + 1 }, (_, i) => `<button type="button" class="btn btn-sm ${s.minRound === i ? 'btn-primary' : ''}" data-lt-mdr="${i}">${i === 0 ? 'cl₀ (Khởi tạo)' : `Vòng ${i}`}</button>`).join('')}
              <button type="button" class="btn btn-sm" id="lt-md-next" ${s.minRound >= maxRound ? 'disabled' : ''}>Vòng sau ▶</button>
            </div>
            <div class="mm-dual-grid mb-2">
              <div><div class="text-sm fw-700 mb-1">DFA đầu vào (${res.inputDFA.states.length} trạng thái)</div><div class="mm-svg-wrap">${AR.renderFA(res.inputDFA, { height: 210 })}</div></div>
              <div><div class="text-sm fw-700 mb-1">minDFA kết quả (${res.stateCount} lớp tương đương)</div><div class="mm-svg-wrap">${AR.renderFA(res.minDFA, { height: 210 })}</div></div>
            </div>
            <div class="md-table-wrap"><table class="mm-table"><thead><tr><th>Trạng thái</th>${headerCols}${s.minRound > 0 ? `<th>cl<sub>${shownIters.length}</sub></th>` : ''}</tr></thead><tbody>${rows}</tbody></table></div>
          </div>
          <div class="lt-sim-caption">
            ${s.minRound === 0
              ? `<strong>Khởi tạo phân hoạch cl₀:</strong> Ta chia sơ bộ các trạng thái thành <strong>2 lớp</strong> là nhóm không chấp nhận (Lớp 1) và nhóm chấp nhận (Lớp 2). Bấm <strong>Vòng 1</strong> để xem các trạng thái có chữ ký chuyển khác nhau tự động tách lớp.`
              : (s.minRound >= maxRound
                ? `<strong>✅ Đã hội tụ tại Vòng ${maxRound}:</strong> Không còn lớp nào bị tách thêm nữa (${res.stateCount} lớp cuối cùng là <code>${esc(res.classGroups.map(g => g.name).join(', '))}</code>). Đây chính là Complete minDFA <strong>duy nhất</strong> theo Định lý Myhill–Nerode.`
                : `<strong>Vòng ${s.minRound}:</strong> Số lượng lớp tăng từ ${curIter?.prevClassCount || 2} lớp lên <strong>${curIter?.nextClassCount || res.stateCount} lớp</strong> sau khi đối chiếu cột chữ ký chuyển trạng thái.`)}
          </div>`;

        $('lt-md-prev')?.addEventListener('click', () => { s.minRound--; renderSimStage(); });
        $('lt-md-next')?.addEventListener('click', () => { s.minRound++; renderSimStage(); });
        simPane.querySelectorAll('[data-lt-mdr]').forEach(b => b.addEventListener('click', () => { s.minRound = Number(b.dataset.ltMdr); renderSimStage(); }));
        simPane.querySelectorAll('[data-lt-mdp]').forEach(b => b.addEventListener('click', () => { s.preset = b.dataset.ltMdp; s.minRound = 0; renderSimStage(); }));
        return;
      }

      // 6. PRODUCT AUTOMATON CLOSURE EXPLORER
      if (s.kind === 'product-op') {
        const op = s.op || 'intersect';
        const ops = [
          { id: 'intersect', label: '∩ Giao', rule: 'F = {(p,q) | p ∈ F₁ VÀ q ∈ F₂}' },
          { id: 'union', label: '∪ Hợp', rule: 'F = {(p,q) | p ∈ F₁ HOẶC q ∈ F₂}' },
          { id: 'diff', label: '\\ Hiệu L₁\\L₂', rule: 'F = {(p,q) | p ∈ F₁ VÀ q ∉ F₂}' },
          { id: 'symdiff', label: '△ Hiệu ĐX', rule: 'F = {(p,q) | (p ∈ F₁) ≠ (q ∈ F₂)}' },
          { id: 'complement', label: 'L̄₁ Phần bù', rule: 'F\' = Q₁ \\ F₁ (trên Complete DFA)' }
        ];
        const curOpObj = ops.find(o => o.id === op) || ops[0];
        const dfa = op === 'complement'
          ? AE.complementDFA(s.regex1).minimized
          : AE.productDFA(s.regex1, s.regex2, op).minimized;

        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">✖ ${esc(title)}</div><span class="badge badge-emerald">${dfa.states.length} trạng thái · ${dfa.accept.length} Accept</span></div>
            ${renderSimContext(s.context || `Cho hai ngôn ngữ chính quy $L_1 = L(${s.regex1})$ và $L_2 = L(${s.regex2})$. Dựng Product Automaton $Q_1 \\times Q_2$ và đổi quy tắc tập chấp nhận $F$ để nhận diện phép toán **${curOpObj.label}**.`, [`L₁: ${s.regex1}`, `L₂: ${s.regex2}`, `Phép toán: ${curOpObj.label}`])}
            <div class="lt-sim-toolbar">
              ${ops.map(o => `<button type="button" class="btn btn-sm ${op === o.id ? 'btn-primary' : ''}" data-lt-pop="${o.id}">${esc(o.label)}</button>`).join('')}
            </div>
            <div class="callout mb-2" style="padding:8px 11px">
              <strong>L₁:</strong> <code class="mono">${esc(s.regex1)}</code> · <strong>L₂:</strong> <code class="mono">${esc(s.regex2)}</code><br>
              <strong>Quy tắc tập chấp nhận:</strong> <code class="mono">${esc(curOpObj.rule)}</code>
            </div>
            <div class="mm-svg-wrap mb-2">${AR.renderFA(dfa, { height: 245 })}</div>
            <div class="text-sm text-muted">Chuỗi mẫu thuộc kết quả: <code class="mono">${esc(AE.sampleAcceptedWords(dfa, 8).map(AE.formatWord).join(', ') || '∅')}</code></div>
          </div>`;
        simPane.querySelectorAll('[data-lt-pop]').forEach(b => b.addEventListener('click', () => { s.op = b.dataset.ltPop; renderSimStage(); }));
        return;
      }

      // 7. GTG STATE ELIMINATION STEPPER
      if (s.kind === 'gtg-step') {
        const fa = resolveFA(s.preset);
        const res = AE.faToRegexSteps(fa);
        s.gtgStep = Math.max(0, Math.min(res.steps.length - 1, s.gtgStep || 0));
        const cur = res.steps[s.gtgStep];
        let verified = false;
        try { verified = AE.checkEquivalence(res.finalRegex, res.fa).equivalent; } catch {}

        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">🔄 ${escSub(title)}</div><span class="badge badge-violet">${esc(cur.title)}</span></div>
            ${renderSimContext(s.context || FA_CONTEXT_MAP[s.preset], faMetaPills(res.fa, 'FA đầu vào'))}
            <div class="lt-sim-toolbar">
              <button type="button" class="btn btn-sm" id="lt-gtg-prev" ${s.gtgStep <= 0 ? 'disabled' : ''}>◀ Bước trước</button>
              <span class="badge badge-cyan">Bước ${s.gtgStep + 1} / ${res.steps.length}</span>
              <button type="button" class="btn btn-sm" id="lt-gtg-next" ${s.gtgStep >= res.steps.length - 1 ? 'disabled' : ''}>Bước sau ▶</button>
              ${verified ? '<span class="badge badge-emerald">✓ Đã kiểm chứng tương đương FA gốc</span>' : ''}
            </div>
            <div class="mm-svg-wrap mb-2">${AR.renderFA(cur.gtg, { height: 250, highlightState: cur.eliminated })}</div>
            <div class="callout callout-emerald mb-2" style="padding:8px 10px;word-break:break-all">
              <strong>Regex thu được:</strong> <code class="mono">${esc(res.finalRegex)}</code>
            </div>
            <div class="mono text-sm" style="background:var(--bg-input);padding:8px 10px;border-radius:8px;border:1px solid var(--border)">
              <div class="fw-700 mb-1" style="color:var(--cyan)">Hệ Phương trình Arden:</div>
              ${res.ardenEquations.map(e => `<div>${esc(e)}</div>`).join('')}
            </div>
          </div>
          <div class="lt-sim-caption"><strong>${esc(cur.title)}:</strong> ${GT.formatInlineMarkdown(cur.description)}${cur.updates?.length ? '<br>' + cur.updates.slice(0, 3).map(u => `• <code>${esc(u)}</code>`).join('<br>') : ''}</div>`;
        $('lt-gtg-prev')?.addEventListener('click', () => { s.gtgStep--; renderSimStage(); });
        $('lt-gtg-next')?.addEventListener('click', () => { s.gtgStep++; renderSimStage(); });
        return;
      }

      // 8. PUMPING LEMMA ADVERSARY LAB
      if (s.kind === 'pumping-lab') {
        const p = Math.max(2, Math.min(7, s.p || 4));
        const xLen = Math.max(0, Math.min(p - 1, s.xLen ?? 1));
        const yLen = Math.max(1, Math.min(p - xLen, s.yLen || 1));
        const pumpI = s.pumpI ?? 0;
        const ev = AE.evaluatePumping(s.presetId || 'an_gt_bm', p, xLen, yLen, pumpI);

        const pmpCtx = PUMPING_CONTEXT_MAP[ev.preset.id] || s.context || 'Trò chơi phản chứng Pumping Lemma: đối thủ chọn $p$ và cách tách $w = xyz$ thỏa $|xy| \\le p, |y| \\ge 1$; hãy chọn $i$ sao cho $xy^i z \\notin L$.';
        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">🎈 ${esc(title)}</div></div>
            ${renderSimContext(pmpCtx, [`p = ${p}`, `|x| = ${xLen}`, `|y| = ${yLen}`, `|xy| = ${xLen + yLen} ≤ p`])}
            <div class="mb-2">
              <select id="lt-pmp-sel" class="w-full">${AE.PUMPING_PRESETS.map(pr => `<option value="${pr.id}" ${pr.id === ev.preset.id ? 'selected' : ''}>${esc(pr.name)}</option>`).join('')}</select>
            </div>
            <div class="mm-form-grid mb-2">
              <div><label class="text-sm text-muted">p = <strong>${p}</strong></label><input type="range" id="lt-pmp-p" min="2" max="7" value="${p}" class="w-full"></div>
              <div><label class="text-sm text-muted">|x| = <strong>${xLen}</strong></label><input type="range" id="lt-pmp-x" min="0" max="${p - 1}" value="${xLen}" class="w-full"></div>
              <div><label class="text-sm text-muted">|y| = <strong>${yLen}</strong></label><input type="range" id="lt-pmp-y" min="1" max="${Math.max(1, p - xLen)}" value="${yLen}" class="w-full"></div>
            </div>
            <div class="lt-sim-toolbar">
              <span class="text-sm fw-700">Chọn số lần bơm i:</span>
              ${[0, 1, 2, 3].map(iv => `<button type="button" class="btn btn-sm ${pumpI === iv ? 'btn-primary' : ''}" data-lt-pmpi="${iv}">i = ${iv}</button>`).join('')}
            </div>
            <div class="flex flex-wrap gap-2 mb-3">
              <span class="fa-state-pill">w = "${esc(ev.word)}"</span>
              <span class="fa-state-pill">x = "${esc(ev.x || 'ε')}"</span>
              <span class="fa-state-pill active">y = "${esc(ev.y)}"</span>
              <span class="fa-state-pill">z = "${esc(ev.z || 'ε')}"</span>
            </div>
            <div class="callout ${ev.contradiction ? 'callout-emerald' : 'callout-rose'}">
              <strong style="font-size:15px">${ev.contradiction ? '✅ PHẢN CHỨNG THÀNH CÔNG: xyⁱz ∉ L!' : '❌ CHƯA MÂU THUẪN: xyⁱz vẫn ∈ L!'}</strong><br>
              Với <strong>i = ${pumpI}</strong>: <code class="mono" style="font-size:14.5px">xy<sup>${pumpI}</sup>z = ${esc(ev.pumped || 'ε')}</code>
              ${!ev.contradiction ? `<div class="mt-1 text-sm">💡 Thử bấm nút <strong>i = ${ev.recommendedI}</strong> để đánh bại đối thủ!</div>` : ''}
            </div>
          </div>
          <div class="lt-sim-caption">${GT.formatMarkdown(ev.explanation)}</div>`;

        $('lt-pmp-sel')?.addEventListener('change', (e) => { s.presetId = e.target.value; renderSimStage(); });
        $('lt-pmp-p')?.addEventListener('input', (e) => { s.p = Number(e.target.value); renderSimStage(); });
        $('lt-pmp-x')?.addEventListener('input', (e) => { s.xLen = Number(e.target.value); renderSimStage(); });
        $('lt-pmp-y')?.addEventListener('input', (e) => { s.yLen = Number(e.target.value); renderSimStage(); });
        simPane.querySelectorAll('[data-lt-pmpi]').forEach(b => b.addEventListener('click', () => { s.pumpI = Number(b.dataset.ltPmpi); renderSimStage(); }));
        return;
      }

      // 9. REGULAR CONSTRAINT -> ILP LAYERED DAG
      if (s.kind === 'regular-ilp') {
        const fa = resolveFA(s.preset || 'no_111_dfa');
        const h = Math.max(2, Math.min(6, s.horizon || 4));
        const ilp = AE.regularToILP(fa, h);
        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">📐 ${esc(title)}</div></div>
            ${renderSimContext(s.context || FA_CONTEXT_MAP[s.preset || 'no_111_dfa'], faMetaPills(fa, `T = ${h} ca`))}
            <div class="lt-sim-toolbar">
              <span class="text-sm fw-700">Số ca trực T (Horizon):</span>
              ${[2, 3, 4, 5, 6].map(t => `<button type="button" class="btn btn-sm ${h === t ? 'btn-primary' : ''}" data-lt-ilpt="${t}">T = ${t}</button>`).join('')}
            </div>
            <div class="mm-kpi-grid">
              <div class="mm-kpi"><div class="mm-kpi-label">Biến luồng f</div><div class="mm-kpi-val">${ilp.numFlowVars}</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">Biến quyết định x</div><div class="mm-kpi-val">${ilp.numDecisionVars}</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">Tổng ràng buộc</div><div class="mm-kpi-val" style="color:var(--emerald)">${ilp.constraints.length}</div></div>
            </div>
            <div class="mm-svg-wrap mb-2">${AR.renderLayeredDAG(ilp, { height: 240 })}</div>
            <div class="mono text-sm" style="max-height:150px;overflow-y:auto;background:var(--bg-input);padding:8px 10px;border-radius:8px;border:1px solid var(--border)">
              ${ilp.constraints.map(c => `<div><span class="text-muted">[${esc(c.group)}]</span> ${esc(c.expr)}</div>`).join('')}
            </div>
          </div>`;
        simPane.querySelectorAll('[data-lt-ilpt]').forEach(b => b.addEventListener('click', () => { s.horizon = Number(b.dataset.ltIlpt); renderSimStage(); }));
        return;
      }

      // 10. DISCRETE 1D LINEAR DIFFERENCE EQUATION
      if (s.kind === 'linear-1d') {
        const res = DE.solveLinear1D({ r: s.r ?? 0.7, b: s.b ?? 2.25, a0: s.a0 ?? 0, steps: s.steps ?? 15 });
        const refLines = res.equilibrium !== null ? [{ y: res.equilibrium, label: `a*=${DE.fmt(res.equilibrium, 2)}`, color: 'var(--emerald)' }] : [];
        const scenarios = [
          { label: 'Digoxin (r=0.7)', r: 0.7, b: 2.25, a0: 0, ctx: 'Bài toán **Liều thuốc Digoxin (Ex 1.2)**: gọi $a_n$ (mg) là lượng thuốc trong máu sau ngày thứ $n$ ($a_0 = 0$). Mỗi ngày thận đào thải $30\\%$ (còn lại $r = 0.7$) và bệnh nhân uống thêm $b = 2.25\\text{ mg}$. Quan sát quỹ đạo dài hạn.' },
          { label: 'Dao động tắt dần (r=-0.7)', r: -0.7, b: 10, a0: 0, ctx: 'Mô hình **sai phân tuyến tính hệ số âm**: $a_{n+1} = -0.7\\,a_n + 10$ với $a_0 = 0$. Do $-1 < r < 0$, ta quan sát cách quỹ đạo đổi dấu liên tiếp và hội tụ dao động về điểm cân bằng $a^*$.' },
          { label: 'Vay nhà (r=1.05, b=-5)', r: 1.05, b: -5, a0: 120, ctx: 'Bài toán **vay mua nhà**: nợ gốc ban đầu $a_0 = 120$, mỗi năm phát sinh lãi $5\\%$ ($r = 1.05$) và trả góp cố định $5$ đơn vị cuối năm ($b = -5$). Kiểm tra xem khoản trả góp có đủ để dư nợ giảm về $0$ hay không.' },
          { label: 'Khấu hao (r=0.85, b=0)', r: 0.85, b: 0, a0: 500, ctx: 'Bài toán **khấu hao tài sản**: thiết bị ban đầu trị giá $a_0 = 500$, mỗi năm giữ lại $85\\%$ giá trị năm trước ($r = 0.85$, mất $15\\%$/năm, $b = 0$). Quan sát tốc độ suy giảm về $0$.' }
        ];
        const curSc = scenarios.find(sc => Math.abs(s.r - sc.r) < 1e-6 && s.b === sc.b);
        const l1Ctx = curSc ? curSc.ctx : `Đang mô phỏng phương trình sai phân tuyến tính $a_{n+1} = ${DE.fmt(s.r, 2)}\\,a_n + (${DE.fmt(s.b, 2)})$ với điều kiện đầu $a_0 = ${DE.fmt(s.a0, 2)}$ qua $n = 0 \\dots ${s.steps ?? 15}$ bước để khảo sát hội tụ hay phân kỳ.`;
        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">📊 ${escSub(title)}</div><span class="badge ${res.stabilityTone === 'ok' ? 'badge-emerald' : 'badge-rose'}">${esc(res.stability)}</span></div>
            ${renderSimContext(l1Ctx, [`aₙ₊₁ = ${DE.fmt(s.r, 2)}·aₙ + (${DE.fmt(s.b, 2)})`, `a₀ = ${DE.fmt(s.a0, 2)}`, `${res.steps} bước`])}
            <div class="flex flex-wrap gap-2 mb-2">
              ${scenarios.map((sc, i) => `<button type="button" class="btn btn-sm ${Math.abs(s.r - sc.r) < 1e-6 && s.b === sc.b ? 'btn-primary' : ''}" data-lt-l1s="${i}">${esc(sc.label)}</button>`).join('')}
            </div>
            <div class="lt-sim-toolbar">
              <label class="text-sm" style="flex:1 1 200px">Kéo hệ số nhân <strong>r = ${DE.fmt(s.r, 2)}</strong> (|r| &lt; 1 hội tụ, |r| &gt; 1 phân kỳ):
                <input type="range" id="lt-l1-r" min="-1.15" max="1.25" step="0.05" value="${s.r}" class="w-full">
              </label>
            </div>
            <div class="mm-kpi-grid">
              <div class="mm-kpi"><div class="mm-kpi-label">Cân bằng a* = b/(1−r)</div><div class="mm-kpi-val">${res.equilibrium !== null ? DE.fmt(res.equilibrium, 3) : 'Không có'}</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">Giá trị cuối a<sub>${res.steps}</sub></div><div class="mm-kpi-val">${DE.fmt(res.orbit[res.orbit.length - 1], 3)}</div></div>
            </div>
            <div class="mm-svg-wrap">${DR.renderOrbitSVG([{ name: 'aₙ', color: '#38bdf8', points: res.orbit.map((v, n) => ({ t: n, v })) }], { height: 235, xLabel: 'n', yLabel: 'aₙ', refLines })}</div>
          </div>
          <div class="lt-sim-caption">${GT.formatMarkdown(`**Nghiệm đóng hiện tại:** $$${res.closedForm}$$`)}</div>`;

        $('lt-l1-r')?.addEventListener('input', (e) => { s.r = parseFloat(e.target.value); renderSimStage(); });
        simPane.querySelectorAll('[data-lt-l1s]').forEach(b => b.addEventListener('click', () => {
          const sc = scenarios[Number(b.dataset.ltL1s)];
          if (sc) { s.r = sc.r; s.b = sc.b; s.a0 = sc.a0; renderSimStage(); }
        }));
        return;
      }

      // 11. DISCRETE 1D NONLINEAR COBWEB + BIFURCATION + BUTTERFLY EFFECT
      if (s.kind === 'cobweb-chaos') {
        const rVal = s.r ?? 1.5;
        const sim = DE.simulateNonlinear1D({ expr: s.expr || 'x + r*x*(1-x)', params: { r: rVal }, r: rVal, a0: s.a0 ?? 0.2, steps: s.steps ?? 24, xMin: 0, xMax: 1.45 });
        const regimes = [
          { label: 'r=0.8 Đơn điệu', r: 0.8 },
          { label: 'r=1.5 Tắt dần', r: 1.5 },
          { label: 'r=2.2 Chu kỳ 2', r: 2.2 },
          { label: 'r=2.5 Chu kỳ 4', r: 2.5 },
          { label: 'r=2.8 🔥 Chaos', r: 2.8 }
        ];
        const series = [{ name: `x₀=${s.a0 ?? 0.2}`, color: '#f59e0b', points: sim.orbit.map((v, n) => ({ t: n, v })) }];
        if (s.showSensitivity) {
          const sim2 = DE.simulateNonlinear1D({ expr: s.expr || 'x + r*x*(1-x)', params: { r: rVal }, r: rVal, a0: (s.a0 ?? 0.2) + 0.001, steps: s.steps ?? 24, xMin: 0, xMax: 1.45 });
          series.push({ name: `x₀=${((s.a0 ?? 0.2) + 0.001).toFixed(3)} (+0.001)`, color: '#38bdf8', dashed: true, points: sim2.orbit.map((v, n) => ({ t: n, v })) });
        }
        const fPrime1 = 1 - rVal;

        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">🕸 ${esc(title)}</div><span class="badge badge-amber">${esc(sim.regime)}</span></div>
            ${renderSimContext(s.context || `Mô hình **Logistic rời rạc chuẩn hóa** $u_{n+1} = u_n + r u_n(1 - u_n)$ với $u_0 = ${s.a0 ?? 0.2}$ và tham số tăng trưởng $r = ${rVal.toFixed(2)}$. Khảo sát quỹ đạo và điểm cân bằng $u^* = 1$ bằng Cobweb và biểu đồ phân nhánh.`, [`uₙ₊₁ = uₙ + r·uₙ(1−uₙ)`, `r = ${rVal.toFixed(2)}`, `u₀ = ${s.a0 ?? 0.2}`])}
            <div class="flex flex-wrap gap-2 mb-2">
              ${regimes.map(rg => `<button type="button" class="btn btn-sm ${Math.abs(rVal - rg.r) < 0.02 ? 'btn-primary' : ''}" data-lt-cbr="${rg.r}">${esc(rg.label)}</button>`).join('')}
            </div>
            <div class="lt-sim-toolbar">
              <label class="text-sm" style="flex:1 1 220px">Tham số <strong>r = ${rVal.toFixed(2)}</strong> · Đạo hàm tại u*=1: <strong>f'(1) = 1 − r = ${fPrime1.toFixed(2)}</strong> (${Math.abs(fPrime1) < 1 ? '✅ |f\'|<1 Ổn định' : '⚠ |f\'|>1 Mất ổn định!'}):
                <input type="range" id="lt-cb-slider" min="0.3" max="2.92" step="0.02" value="${rVal}" class="w-full">
              </label>
            </div>
            <div class="mm-dual-grid mb-2">
              <div><div class="text-sm fw-700 mb-1">1. Đồ thị Cobweb</div><div class="mm-svg-wrap">${DR.renderCobwebSVG(sim, { height: 210 })}</div></div>
              <div><div class="text-sm fw-700 mb-1">2. Quỹ đạo ${s.showSensitivity ? '(Nhạy điều kiện đầu!)' : 'theo thời gian'}</div><div class="mm-svg-wrap">${DR.renderOrbitSVG(series, { height: 210, xLabel: 'n', yLabel: 'uₙ' })}</div></div>
            </div>
            <div class="mm-svg-wrap">${DR.renderBifurcationSVG(getBif(), rVal, { height: 155 })}</div>
          </div>`;
        $('lt-cb-slider')?.addEventListener('input', (e) => { s.r = parseFloat(e.target.value); renderSimStage(); });
        simPane.querySelectorAll('[data-lt-cbr]').forEach(b => b.addEventListener('click', () => { s.r = parseFloat(b.dataset.ltCbr); renderSimStage(); }));
        return;
      }

      // 12. DISCRETE 2D MARKOV
      if (s.kind === 'markov-2d') {
        const res = DE.simulateLinear2D({ a11: s.a11, a12: s.a12, a21: 1 - s.a11, a22: 1 - s.a12, x0: s.x0, y0: s.y0, steps: s.steps || 18, labelX: s.labelX || 'Hà Nội', labelY: s.labelY || 'Sài Gòn' });
        const ss = res.steadyState;
        const initChoices = [
          { label: 'Đầu: (1400, 0)', x0: 1400, y0: 0 },
          { label: 'Đầu: (0, 1400)', x0: 0, y0: 1400 },
          { label: 'Đầu: (700, 700)', x0: 700, y0: 700 }
        ];
        const refLines = ss ? [{ y: ss.x, label: `${res.labelX}*=${DE.fmt(ss.x, 0)}`, color: '#38bdf8' }, { y: ss.y, label: `${res.labelY}*=${DE.fmt(ss.y, 0)}`, color: '#f59e0b' }] : [];

        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">🚗 ${esc(title)}</div><span class="badge badge-emerald">λ₁ = 1 · λ₂ = ${DE.fmt(s.a11 + (1 - s.a12) - 1, 2)}</span></div>
            ${renderSimContext(s.context || `Chuỗi Markov 2 trạng thái (**${res.labelX}** ↔ **${res.labelY}**) với tổng cố định $N = ${s.x0 + s.y0}$, khởi tạo tại $(${s.x0}, ${s.y0})$. Quan sát phân bố theo từng tháng $n$.`, [`N = ${s.x0 + s.y0}`, `A = [[${s.a11}, ${s.a12}], [${DE.fmt(1 - s.a11, 2)}, ${DE.fmt(1 - s.a12, 2)}]]`, `Đầu: (${s.x0}, ${s.y0})`])}
            <div class="lt-sim-toolbar">
              <span class="text-sm fw-700">Thử đổi điều kiện đầu:</span>
              ${initChoices.map((ic, i) => `<button type="button" class="btn btn-sm ${s.x0 === ic.x0 && s.y0 === ic.y0 ? 'btn-primary' : ''}" data-lt-mk0="${i}">${esc(ic.label)}</button>`).join('')}
            </div>
            <div class="mm-kpi-grid">
              <div class="mm-kpi"><div class="mm-kpi-label">${esc(res.labelX)} dừng (x*)</div><div class="mm-kpi-val">${ss ? `${DE.fmt(ss.x, 1)} (${DE.fmt(ss.pctX, 1)}%)` : '—'}</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">${esc(res.labelY)} dừng (y*)</div><div class="mm-kpi-val">${ss ? `${DE.fmt(ss.y, 1)} (${DE.fmt(ss.pctY, 1)}%)` : '—'}</div></div>
            </div>
            <div class="mm-svg-wrap">${DR.renderOrbitSVG([
              { name: res.labelX, color: '#38bdf8', points: res.series.map(p => ({ t: p.n, v: p.x })) },
              { name: res.labelY, color: '#f59e0b', points: res.series.map(p => ({ t: p.n, v: p.y })) }
            ], { height: 240, xLabel: 'Tháng n', yLabel: 'Số xe', refLines })}</div>
          </div>
          <div class="lt-sim-caption">${GT.formatMarkdown(`Dù bạn bấm chọn bất kỳ trạng thái ban đầu nào — dồn hết 1400 xe ở Hà Nội hay Sài Gòn — cả hai đường cong đều hội tụ về đúng **(${DE.fmt(ss.x, 0)}, ${DE.fmt(ss.y, 0)})** vì $|\\lambda_2| = ${DE.fmt(Math.abs(s.a11 - s.a12), 2)} < 1$!`)}</div>`;

        simPane.querySelectorAll('[data-lt-mk0]').forEach(b => b.addEventListener('click', () => {
          const ic = initChoices[Number(b.dataset.ltMk0)];
          if (ic) { s.x0 = ic.x0; s.y0 = ic.y0; renderSimStage(); }
        }));
        return;
      }

      // 13. DISCRETE SIR EPIDEMIC
      if (s.kind === 'sir-2d') {
        const res = DE.simulateDiscreteSIR({ S0: s.S0, I0: s.I0, R0: s.R0, a: s.a, r: s.r, steps: s.steps || 22 });
        const herdThresh = s.r / Math.max(1e-9, s.a);
        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">🦠 ${escSub(title)}</div><span class="badge ${res.outbreak ? 'badge-rose' : 'badge-emerald'}">R₀ = ${DE.fmt(res.r0Number, 2)} ${res.outbreak ? '(BÙNG PHÁT!)' : '(Tự tắt)'}</span></div>
            ${renderSimContext(s.context || `Mô hình dịch bệnh SIR rời rạc trong cộng đồng kín $N = ${s.S0 + s.I0 + s.R0}$ người ($S_0 = ${s.S0}, I_0 = ${s.I0}, R_0 = ${s.R0}$). Theo dõi số ca nhiễm khi thay đổi $a$ và $r$.`, [`N = ${s.S0 + s.I0 + s.R0}`, `S₀=${s.S0}, I₀=${s.I0}`, `a=${s.a.toFixed(4)}`, `r=${s.r.toFixed(2)}`])}
            <div class="mm-form-grid mb-2">
              <div><label class="text-sm text-muted">Lây nhiễm a = <strong>${s.a.toFixed(4)}</strong></label><input type="range" id="lt-sir-a" min="0.0001" max="0.006" step="0.0001" value="${s.a}" class="w-full"></div>
              <div><label class="text-sm text-muted">Hồi phục r = <strong>${s.r.toFixed(2)}</strong></label><input type="range" id="lt-sir-r" min="0.05" max="0.6" step="0.05" value="${s.r}" class="w-full"></div>
            </div>
            <div class="mm-kpi-grid">
              <div class="mm-kpi"><div class="mm-kpi-label">R₀ = aS₀/r</div><div class="mm-kpi-val" style="color:${res.outbreak ? 'var(--rose)' : 'var(--emerald)'}">${DE.fmt(res.r0Number, 2)}</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">Ngưỡng miễn dịch r/a</div><div class="mm-kpi-val">${DE.fmt(herdThresh, 1)} người</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">Đỉnh dịch I<sub>max</sub></div><div class="mm-kpi-val" style="color:var(--rose)">${DE.fmt(res.peakI, 1)} (n=${res.peakDay})</div></div>
            </div>
            <div class="mm-svg-wrap">${DR.renderOrbitSVG([
              { name: 'S (Khỏe)', color: '#38bdf8', points: res.series.map(p => ({ t: p.n, v: p.S })) },
              { name: 'I (Nhiễm)', color: '#f43f5e', points: res.series.map(p => ({ t: p.n, v: p.I })) },
              { name: 'R (Khỏi)', color: '#10b981', points: res.series.map(p => ({ t: p.n, v: p.R })) }
            ], { height: 245, xLabel: 'Ngày n', yLabel: 'Số người', refLines: herdThresh < res.totalPop ? [{ y: herdThresh, label: `S=r/a=${DE.fmt(herdThresh, 0)}`, color: 'var(--amber)' }] : [] })}</div>
          </div>`;
        $('lt-sir-a')?.addEventListener('input', (e) => { s.a = parseFloat(e.target.value); renderSimStage(); });
        $('lt-sir-r')?.addEventListener('input', (e) => { s.r = parseFloat(e.target.value); renderSimStage(); });
        return;
      }

      // 14. ODE 1D PHASE LINE & HARVESTING BIFURCATION
      if (s.kind === 'phase-line') {
        const res = DE.analyzeODE1D({ expr: s.expr, params: { r: s.r ?? 0.4, K: s.K ?? 1000, h: s.h ?? 0 }, xMin: s.xMin ?? -0.5, xMax: s.xMax ?? 5 });
        const hc = ((s.r ?? 0.4) * (s.K ?? 1000)) / 4;
        const ode1Label = s.showHarvestSlider ? `ẋ = ${s.r}·x(1 − x/${s.K}) − ${s.h}` : `ẋ = ${s.expr}`;
        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">🧭 ${escSub(title).replace(/\bh_c\b/g, 'h<sub>c</sub>')}</div><span class="badge badge-cyan">${res.equilibria.length} điểm cân bằng</span></div>
            ${renderSimContext(s.context || `Xét ODE 1D tự trị $\\dot{x} = f(x)$. Ta phân tích dấu của $f(x)$ trên trục số để xác định các điểm cân bằng và tính hút/đẩy.`, [ode1Label, `x ∈ [${s.xMin}, ${s.xMax}]`])}
            ${s.showHarvestSlider ? `
              <div class="flex flex-wrap gap-2 mb-2">
                ${[{ l: 'h=0', v: 0 }, { l: 'h=80 (&lt; h<sub>c</sub>)', v: 80 }, { l: 'h=100 (= h<sub>c</sub>!)', v: 100 }, { l: 'h=120 (💀 Sụp đổ)', v: 120 }].map(b => `<button type="button" class="btn btn-sm ${Math.abs((s.h || 0) - b.v) < 1 ? 'btn-primary' : ''}" data-lt-hv="${b.v}">${b.l}</button>`).join('')}
              </div>
              <div class="lt-sim-toolbar">
                <label class="text-sm" style="flex:1 1 220px">Tốc độ đánh bắt <strong>h = ${s.h}</strong> (Ngưỡng sụp đổ <strong>h<sub>c</sub> = rK/4 = ${DE.fmt(hc, 0)}</strong>):
                  <input type="range" id="lt-hv-slider" min="0" max="140" step="2" value="${s.h}" class="w-full">
                </label>
              </div>` : ''}
            <div class="mm-svg-wrap mb-2">${DR.renderPhaseLineSVG(res, { height: 250 })}</div>
            <div class="md-table-wrap">
              <table class="mm-table">
                <thead><tr><th>Điểm cân bằng x*</th><th>Đạo hàm f'(x*)</th><th>Phân loại</th></tr></thead>
                <tbody>${res.equilibria.map(e => `<tr class="${e.tone === 'ok' ? 'row-accept' : (e.tone === 'warn' ? 'row-warn' : '')}"><td class="mono fw-700">${DE.fmt(e.x, 3)}</td><td class="mono">${DE.fmt(e.derivative, 3)}</td><td><strong>${esc(e.status)}</strong></td></tr>`).join('') || '<tr><td colspan="3" style="color:var(--rose);font-weight:700">💀 Không còn điểm cân bằng nào vì f(x) &lt; 0 trên toàn trục — quần thể suy giảm về 0 (TUYỆT CHỦNG).</td></tr>'}</tbody>
              </table>
            </div>
          </div>`;
        $('lt-hv-slider')?.addEventListener('input', (e) => { s.h = parseFloat(e.target.value); renderSimStage(); });
        simPane.querySelectorAll('[data-lt-hv]').forEach(b => b.addEventListener('click', () => { s.h = parseFloat(b.dataset.ltHv); renderSimStage(); }));
        return;
      }

      // 15. NUMERICAL ODE (EULER vs HEUN vs RK4)
      if (s.kind === 'num-ode') {
        const res = DE.solveNumericalODE1D({ expr: s.expr, x0: s.x0, t0: s.t0, tEnd: s.tEnd, h: s.h, exactKind: s.exactKind, r: s.r, K: s.K });
        const last = res.rows[res.rows.length - 1];
        const errEu = res.hasExact ? Math.abs(last.euler - last.exact) : null;
        const errHe = res.hasExact ? Math.abs(last.heun - last.exact) : null;
        const errRk = res.hasExact ? Math.abs(last.rk4 - last.exact) : null;

        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">🧮 ${esc(title)}</div><span class="badge badge-cyan">h = ${s.h} (${res.nSteps} bước)</span></div>
            ${renderSimContext(s.context || `Giải số bài toán IVP $\\dot{x} = ${s.expr}$ với $x(${s.t0}) = ${s.x0}$ trên đoạn $[${s.t0}, ${s.tEnd}]$ bằng bước nhảy $h = ${s.h}$.`, [`ẋ = ${s.expr}`, `x(${s.t0}) = ${s.x0}`, `t ∈ [${s.t0}, ${s.tEnd}]`, `h = ${s.h}`])}
            <div class="lt-sim-toolbar">
              <span class="text-sm fw-700">Thử giảm bước nhảy h:</span>
              ${[1, 0.5, 0.25].map(hv => `<button type="button" class="btn btn-sm ${Math.abs(s.h - hv) < 1e-6 ? 'btn-primary' : ''}" data-lt-numh="${hv}">h = ${hv}</button>`).join('')}
            </div>
            <div class="mm-kpi-grid">
              <div class="mm-kpi"><div class="mm-kpi-label">Sai số Euler O(h)</div><div class="mm-kpi-val" style="color:var(--rose)">${errEu !== null ? DE.fmt(errEu, 4) : '—'}</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">Sai số Heun O(h²)</div><div class="mm-kpi-val" style="color:var(--amber)">${errHe !== null ? DE.fmt(errHe, 4) : '—'}</div></div>
              <div class="mm-kpi"><div class="mm-kpi-label">Sai số RK4 O(h⁴)</div><div class="mm-kpi-val" style="color:var(--emerald)">${errRk !== null ? DE.fmt(errRk, 5) : '—'}</div></div>
            </div>
            <div class="mm-svg-wrap mb-2">${DR.renderNumericalODESVG(res, { height: 225 })}</div>
            <div class="md-table-wrap">
              <table class="mm-table">
                <thead><tr><th>n</th><th>t</th><th>Euler</th><th>Heun</th><th>RK4</th>${res.hasExact ? '<th>Chính xác</th>' : ''}</tr></thead>
                <tbody>${res.rows.slice(0, 9).map(r => `<tr><td class="mono">${r.n}</td><td class="mono">${DE.fmt(r.t, 2)}</td><td class="mono" style="color:var(--rose)">${DE.fmt(r.euler, 4)}</td><td class="mono" style="color:var(--amber)">${DE.fmt(r.heun, 4)}</td><td class="mono fw-700" style="color:var(--cyan)">${DE.fmt(r.rk4, 4)}</td>${res.hasExact ? `<td class="mono fw-700" style="color:var(--emerald)">${DE.fmt(r.exact, 4)}</td>` : ''}</tr>`).join('')}</tbody>
              </table>
            </div>
          </div>`;
        simPane.querySelectorAll('[data-lt-numh]').forEach(b => b.addEventListener('click', () => { s.h = parseFloat(b.dataset.ltNumh); renderSimStage(); }));
        return;
      }

      // 16. 2D ODE PHASE PLANE + CLICK-TO-SEED + JACOBIAN & POINCARE
      if (s.kind === 'phase-plane') {
        const res = DE.analyzeODE2D({ fExpr: s.fExpr, gExpr: s.gExpr, xMin: s.xMin, xMax: s.xMax, yMin: s.yMin, yMax: s.yMax, seeds: s.seeds });
        if (s.selectedEqIdx >= res.equilibria.length) s.selectedEqIdx = 0;
        const eq = res.equilibria[s.selectedEqIdx] || null;

        const PP_CONTEXT_MAP = {
          'x*(2 - y)|y*(-1 + x)': 'Mô hình **Thú săn mồi – Con mồi Lotka–Volterra**: $x(t)$ là con mồi tự sinh trưởng theo hệ số $2$ và bị săn tỷ lệ với $xy$; $y(t)$ là thú săn mồi giảm tự nhiên theo hệ số $1$ và tăng nhờ săn $x$. Nhấp vào đồ thị để thả thêm quỹ đạo mới.',
          '-0.5*x - 2*y|2*x - 0.5*y': 'Hệ **ODE 2D tuyến tính dao động có cản**: $\\dot{x} = -0.5x - 2y,\\; \\dot{y} = 2x - 0.5y$ quanh điểm cân bằng duy nhất $(0, 0)$. Quan sát dấu của $\\tau, \\Delta$ và hình dáng quỹ đạo.',
          'x|-y': 'Hệ **ODE 2D tuyến tính tách biến**: $\\dot{x} = x,\\; \\dot{y} = -y$ quanh $(0, 0)$ (một trục đẩy ra, một trục hút vào). Quan sát các nhánh quỹ đạo hyperbol quanh gốc tọa độ.',
          'x*(3 - x - 2*y)|y*(3 - 2*x - y)': 'Mô hình **Cạnh tranh 2 loài (kịch bản Lưỡng ổn)**: cả hai loài $x(t), y(t)$ đều có cạnh tranh chéo mạnh ($b_1 = b_2 = 2$) hơn cạnh tranh nội loài ($a_1 = a_2 = 1$). Thử thả quỹ đạo ở hai phía đường chéo $y = x$ để xem loài nào chiếm ưu thế.',
          'x*(3 - x - y)|y*(2 - 0.5*x - y)': 'Mô hình **Cạnh tranh 2 loài (kịch bản Cùng tồn tại)**: cạnh tranh nội loài mạnh hơn cạnh tranh chéo ($a_1 a_2 = 1 > b_1 b_2 = 0.5$). Thả quỹ đạo ở nhiều góc để kiểm tra số phận dài hạn của cả hai loài.',
          'x*(2 - y - 0.4)|y*(-1 + x - 0.4)': 'Mô hình **Lotka–Volterra có đánh bắt đều (Nguyên lý Volterra)**: cả hai loài cùng bị khai thác với cường độ $\\varepsilon = 0.4$ (`-0.4x` và `-0.4y`). Đối chiếu vị trí điểm cân bằng nội với hệ gốc không đánh bắt $(1, 2)$.'
        };
        const ppCtx = (Array.isArray(s.presets) && PP_CONTEXT_MAP[`${s.fExpr}|${s.gExpr}`])
          ? PP_CONTEXT_MAP[`${s.fExpr}|${s.gExpr}`]
          : (s.context || PP_CONTEXT_MAP[`${s.fExpr}|${s.gExpr}`] || `Hệ ODE 2D tự trị $\\dot{x} = f(x, y),\\; \\dot{y} = g(x, y)$ trên miền $[${s.xMin}, ${s.xMax}] \\times [${s.yMin}, ${s.yMax}]$.`);
        simPane.innerHTML = `
          <div class="lt-sim-card">
            <div class="lt-sim-head"><div class="lt-sim-title">🌀 ${esc(title)}</div><span class="badge badge-emerald">Click SVG thả quỹ đạo!</span></div>
            ${renderSimContext(ppCtx, [`ẋ = ${s.fExpr}`, `ẏ = ${s.gExpr}`])}
            ${Array.isArray(s.presets) ? `<div class="flex flex-wrap gap-2 mb-2">${s.presets.map((p, i) => `<button type="button" class="btn btn-sm ${s.fExpr === p.fExpr && s.gExpr === p.gExpr ? 'btn-primary' : ''}" data-lt-o2p="${i}">${esc(p.label)}</button>`).join('')}</div>` : ''}
            <div class="flex flex-wrap gap-2 mb-2">
              ${res.equilibria.map((e, i) => `<button type="button" class="btn btn-sm ${i === s.selectedEqIdx ? 'btn-primary' : ''}" data-lt-o2e="${i}">E${i + 1}(${DE.fmt(e.x, 2)}, ${DE.fmt(e.y, 2)}) · ${esc(e.viType)}</button>`).join('')}
            </div>
            <div class="mm-svg-wrap mb-2" id="lt-o2-svg">${DR.renderPhasePlaneSVG(res, { height: 270, selectedEqIdx: s.selectedEqIdx })}</div>
            ${s.showPoincare ? `
              <div class="mm-dual-grid">
                <div class="mm-svg-wrap">${DR.renderPoincareSVG(res.equilibria, s.selectedEqIdx, { height: 175 })}</div>
                <div class="callout" style="margin:0;font-size:12.5px">
                  ${eq ? `<strong>E${s.selectedEqIdx + 1}(${DE.fmt(eq.x, 2)}, ${DE.fmt(eq.y, 2)}) — ${esc(eq.viType)}</strong><br>
                    <code>J = [[${DE.fmt(eq.J[0][0], 2)}, ${DE.fmt(eq.J[0][1], 2)}], [${DE.fmt(eq.J[1][0], 2)}, ${DE.fmt(eq.J[1][1], 2)}]]</code><br>
                    τ = <strong>${DE.fmt(eq.trace, 2)}</strong> · Δ = <strong>${DE.fmt(eq.det, 2)}</strong><br>
                    λ = <code>${esc(eq.eigStr)}</code><br>
                    ⇒ <strong>${esc(eq.stability)}</strong>` : 'Chọn 1 điểm cân bằng để soi Jacobian.'}
                </div>
              </div>` : ''}
          </div>`;

        // Wire click-to-drop trajectory
        const svg = $('lt-o2-svg')?.querySelector('svg[data-pp-xmin]');
        if (svg) {
          svg.addEventListener('click', (e) => {
            const rect = svg.getBoundingClientRect();
            const W = parseFloat(svg.dataset.ppW), H = parseFloat(svg.dataset.ppH);
            const padL = parseFloat(svg.dataset.ppPadl), padR = parseFloat(svg.dataset.ppPadr);
            const padT = parseFloat(svg.dataset.ppPadt), padB = parseFloat(svg.dataset.ppPadb);
            const xMin = parseFloat(svg.dataset.ppXmin), xMax = parseFloat(svg.dataset.ppXmax);
            const yMin = parseFloat(svg.dataset.ppYmin), yMax = parseFloat(svg.dataset.ppYmax);
            const sx = ((e.clientX - rect.left) / rect.width) * W;
            const sy = ((e.clientY - rect.top) / rect.height) * H;
            const mx = xMin + ((sx - padL) / (W - padL - padR)) * (xMax - xMin);
            const my = yMin + ((H - padB - sy) / (H - padT - padB)) * (yMax - yMin);
            if (mx >= xMin && mx <= xMax && my >= yMin && my <= yMax) {
              s.seeds = [...(s.seeds || []), [Number(mx.toFixed(2)), Number(my.toFixed(2))]].slice(-8);
              renderSimStage();
            }
          });
        }
        simPane.querySelectorAll('[data-lt-o2e]').forEach(b => b.addEventListener('click', () => { s.selectedEqIdx = Number(b.dataset.ltO2e); renderSimStage(); }));
        simPane.querySelectorAll('[data-lt-o2p]').forEach(b => b.addEventListener('click', () => {
          const p = s.presets[Number(b.dataset.ltO2p)];
          if (p) { Object.assign(s, p); s.seeds = p.seeds.map(pt => [...pt]); s.selectedEqIdx = 0; renderSimStage(); }
        }));
      }
    }

    function renderModeBar(lesson) {
      if (!modeBarEl) return;
      const MD = global.MMMathDrills;
      const VT = global.MMVisualTips;
      const drills = MD ? MD.getByLesson(lesson.id) : [];
      const solvedSet = MD ? MD.getSolvedSet() : new Set();
      const dDone = drills.filter(d => solvedSet.has(d.id)).length;
      const tips = VT ? VT.getByLesson(lesson.id) : [];
      const viewedSet = VT ? VT.getViewedSet() : new Set();
      const tDone = tips.filter(t => viewedSet.has(t.id)).length;
      const bDone = lesson.beats.filter(b => progress.completed.has(b.id)).length;

      modeBarEl.innerHTML = `
        <button type="button" class="lt-mode-btn ${curMode === 'lesson' ? 'active' : ''}" data-lt-mode="lesson" role="tab" aria-selected="${curMode === 'lesson'}">
          📖 Bài giảng <span class="badge ${bDone === lesson.beats.length ? 'badge-emerald' : 'badge-cyan'}">${bDone}/${lesson.beats.length}</span>
        </button>
        <button type="button" class="lt-mode-btn ${curMode === 'tips' ? 'active' : ''}" data-lt-mode="tips" role="tab" aria-selected="${curMode === 'tips'}">
          💡 Mẹo trực quan <span class="badge ${tDone === tips.length && tips.length > 0 ? 'badge-emerald' : 'badge-amber'}">${tDone}/${tips.length}</span>
        </button>
        <button type="button" class="lt-mode-btn ${curMode === 'drills' ? 'active' : ''}" data-lt-mode="drills" role="tab" aria-selected="${curMode === 'drills'}">
          🧮 Thực hành tính <span class="badge ${dDone === drills.length && drills.length > 0 ? 'badge-emerald' : 'badge-violet'}">${dDone}/${drills.length}</span>
        </button>`;
      modeBarEl.querySelectorAll('[data-lt-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          curMode = btn.dataset.ltMode;
          renderCurrentView();
        });
      });
    }

    function renderDrillsMode(lesson) {
      stopAutoPlay();
      const MD = global.MMMathDrills;
      const drills = MD ? MD.getByLesson(lesson.id) : [];
      if (!drills.length) {
        narrativePane.innerHTML = '<div class="callout">Chương này chưa có bài thực hành.</div>';
        simPane.innerHTML = '';
        return;
      }
      curDrillIdx = Math.max(0, Math.min(drills.length - 1, curDrillIdx));
      const d = drills[curDrillIdx];
      const solvedSet = MD.getSolvedSet();
      const isSolved = solvedSet.has(d.id);
      const draft = MD.getDraft(d.id);
      const lastRes = drillResults[d.id] || null;
      const hintOpen = !!drillHintsOpen[d.id];
      const solOpen = !!drillSolOpen[d.id];

      let inputHtml = '';
      if (d.kind === 'select') {
        const chosenIdx = draft !== '' ? Number(draft) : -1;
        inputHtml = `
          <div class="lt-check-opts mt-2" id="lt-drill-select-opts">
            ${(d.choices || []).map((c, idx) => `
              <button type="button" class="lt-check-btn ${chosenIdx === idx ? 'selected' : ''}" data-drill-choice="${idx}">
                <span class="badge ${chosenIdx === idx ? 'badge-emerald' : 'badge-cyan'}" style="flex-shrink:0">${['A', 'B', 'C', 'D'][idx] || idx + 1}</span>
                <span>${GT.formatInlineMarkdown(c)}</span>
              </button>`).join('')}
          </div>`;
      } else {
        inputHtml = `
          <div class="mt-3">
            <label for="lt-drill-input" class="text-sm fw-700" style="display:block;margin-bottom:6px">Nhập đáp án của bạn (${d.kind === 'regex' ? 'Biểu thức Chính quy — chấm tương đương thật bằng minDFA' : (d.kind === 'set' ? 'Tập hợp trạng thái' : (d.kind === 'pair' ? 'Cặp 2 giá trị cách nhau bởi dấu phẩy' : 'Giá trị số / phân số'))}):</label>
            <input type="text" id="lt-drill-input" class="w-full mono lt-drill-input" value="${esc(draft)}" placeholder="${esc(d.placeholder || '')}">
          </div>`;
      }

      const HIDE_TITLES_KEY = 'hcmut_mm_hide_q_titles_v1';
      const REVEALED_TOPICS_KEY = 'hcmut_mm_revealed_title_topics_v1';
      let globalTitlesHidden = true;
      let revealedTopics = new Set();
      try { globalTitlesHidden = localStorage.getItem(HIDE_TITLES_KEY) !== '0'; } catch (_) {}
      try {
        const arr = JSON.parse(localStorage.getItem(REVEALED_TOPICS_KEY) || '[]');
        revealedTopics = new Set(Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : []);
      } catch (_) {}
      const hideDrillTitles = globalTitlesHidden && !revealedTopics.has(lesson.id);

      const canAiGrade = Boolean(GT);
      const aiRes = drillAiResults[d.id] || null;
      const aiBusy = !!drillAiBusy[d.id];
      const aiModels = (canAiGrade && GT.getModelOptions) ? GT.getModelOptions() : [];
      const aiCurModel = (canAiGrade && GT.getSavedModel) ? GT.getSavedModel() : 'gemini-3.5-flash-lite';
      const aiModelOpts = aiModels.length ? [...aiModels] : [{ id: aiCurModel }];
      if (canAiGrade && !aiModelOpts.some(m => m.id === aiCurModel)) {
        aiModelOpts.unshift({ id: aiCurModel });
      }
      const aiGradePanelHtml = canAiGrade ? `
        <div class="lt-ai-grade-bar mt-3">
          <div class="lt-ai-grade-head">
            <span class="fw-700 text-sm" style="color:var(--cyan)">✨ Chấm bằng Gemini</span>
            <select id="lt-drill-ai-model" class="lt-ai-model-select" title="Chọn model Gemini dùng để chấm bài thực hành">
              ${aiModelOpts.map(m => `<option value="${esc(m.id)}" ${m.id === aiCurModel ? 'selected' : ''}>${esc(m.id)}${m.id === (GT?.DEFAULT_MODEL || 'gemini-3.5-flash-lite') ? ' (Khuyên dùng)' : ''}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-sm" id="lt-drill-ai-fetch" title="Tải toàn bộ danh sách model khả dụng từ Gemini API Key">🔄 Tải đủ</button>
          </div>
          <div class="flex flex-wrap items-center gap-2 mt-2">
            <input type="text" id="lt-drill-ai-work" class="w-full" style="flex:1 1 220px;min-width:0;font-size:12.5px" value="${esc(drillAiWork[d.id] || '')}" placeholder="Cách làm / giải thích / bước biến đổi (tùy chọn — để Gemini chấm từng bước)...">
            <button type="button" class="btn btn-sm btn-primary" id="lt-drill-ai-grade-btn" ${aiBusy ? 'disabled' : ''}>${aiBusy ? '⏳ Đang chấm...' : '✨ Chấm bằng Gemini'}</button>
          </div>
          <div class="text-sm text-muted mt-1" style="font-size:11.5px">Mẹo: nhấn <code>Enter</code> tại ô cách làm (hoặc <code>Ctrl/⌘+Enter</code> / <code>Shift+Enter</code> tại ô đáp án) để chấm bằng Gemini ngay.</div>
          ${aiRes ? `
            <div class="callout ${aiRes.tone === 'emerald' ? 'callout-emerald' : (aiRes.tone === 'amber' ? 'callout-amber' : (aiRes.tone === 'rose' ? 'callout-rose' : ''))} mt-2" style="padding:9px 12px">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <strong>${esc(aiRes.heading)}</strong>
                ${aiRes.model ? `<span class="badge badge-cyan mono">${esc(aiRes.model)}</span>` : ''}
              </div>
              ${aiRes.notice ? `<div class="text-sm mt-1" style="color:var(--amber)">${esc(aiRes.notice)}</div>` : ''}
              <div class="mt-1">${GT.formatMarkdown(aiRes.body)}</div>
            </div>` : ''}
        </div>` : '';

      narrativePane.innerHTML = `
        <div class="lt-phase-row">
          <span class="badge badge-emerald">🧮 Thực hành Tính nhanh · Bài ${curDrillIdx + 1}/${drills.length}</span>
          <span class="badge badge-violet">${esc(d.difficulty)}</span>
          ${isSolved ? '<span class="badge badge-emerald">✓ ĐÃ ĐẠT</span>' : ''}
          <button type="button" class="btn btn-sm ${hideDrillTitles ? '' : 'btn-amber'}" id="lt-drill-title-toggle" style="margin-left:auto" title="${hideDrillTitles ? 'Mở tên cho toàn bộ bài tập cùng chủ đề này' : 'Ẩn tên bài tập của chủ đề này để tránh lộ định hướng giải'}">${hideDrillTitles ? '👁 Mở tên cả chủ đề' : '🙈 Ẩn tên chủ đề'}</button>
        </div>
        <h2 class="lt-beat-title">${hideDrillTitles ? `Bài ${curDrillIdx + 1}` : GT.formatInlineMarkdown(d.title)}</h2>
        <div class="lt-narrative-content">${GT.formatMarkdown(d.prompt)}</div>
        ${inputHtml}
        <div class="flex flex-wrap items-center gap-2 mt-3">
          <button type="button" class="btn btn-emerald" id="lt-drill-check-btn">▶ Kiểm tra đáp án</button>
          <button type="button" class="btn btn-sm" id="lt-drill-hint-btn">${hintOpen ? '🙈 Ẩn gợi ý' : '💡 Xem gợi ý'}</button>
          <button type="button" class="btn btn-sm" id="lt-drill-sol-btn">${solOpen ? '🙈 Ẩn lời giải' : '👁 Lời giải mẫu'}</button>
          <span class="text-sm text-muted">Nhấn <code>Enter</code> để chấm nhanh</span>
        </div>
        ${aiGradePanelHtml}
        ${lastRes ? `
          <div class="callout ${lastRes.ok ? 'callout-emerald' : 'callout-rose'} mt-3">
            <strong>${lastRes.ok ? '✅ PASS — Chính xác!' : '❌ Chưa khớp — Thử lại nhé!'}</strong>
            <div class="mt-1">${GT.formatMarkdown(lastRes.message)}</div>
          </div>` : ''}
        ${hintOpen ? `
          <div class="callout callout-amber mt-3">
            <strong>💡 Gợi ý tư duy:</strong>
            <div class="mt-1">${GT.formatMarkdown(d.hint)}</div>
          </div>` : ''}
        ${solOpen ? `
          <div class="lt-theorem-box mt-3">
            <div class="lt-theorem-label">✅ Đáp án chuẩn: ${esc(d.sampleSolution)}</div>
            <div>${GT.formatMarkdown(d.explanation)}</div>
          </div>` : ''}
        <div class="flex flex-wrap items-center justify-between gap-2 mt-4" style="padding-top:12px;border-top:1px solid var(--border)">
          <button type="button" class="btn btn-sm" id="lt-drill-prev-btn" ${curDrillIdx === 0 ? 'disabled' : ''}>← Câu trước</button>
          <span class="text-sm text-muted">Câu <strong>${curDrillIdx + 1}</strong> / ${drills.length}</span>
          <button type="button" class="btn btn-sm btn-primary" id="lt-drill-next-btn" ${curDrillIdx >= drills.length - 1 ? 'disabled' : ''}>Câu tiếp →</button>
        </div>`;

      // Right pane: Drill checklist + live regex minDFA preview + navigation
      let previewHtml = '';
      if (d.kind === 'regex' && draft.trim() && AE && AE.checkEquivalence) {
        try {
          const dfa = AE.checkEquivalence(draft.trim(), d.expectedRegex).minDFA1;
          previewHtml = `
            <div class="lt-sim-card mt-3">
              <div class="lt-sim-head"><div class="lt-sim-title">🔬 Xem trước minDFA từ Regex bạn nhập</div><span class="badge badge-cyan">${dfa.states.length} trạng thái</span></div>
              <div class="mm-svg-wrap">${AR.renderFA(dfa, { height: 210 })}</div>
              <div class="text-sm text-muted mt-1">Chuỗi mẫu máy bạn nhận diện: <code class="mono">${esc(AE.sampleAcceptedWords(dfa, 6).map(AE.formatWord).join(', ') || '∅')}</code></div>
            </div>`;
        } catch (_) {}
      }

      simPane.innerHTML = `
        <div class="lt-sim-card">
          <div class="lt-sim-head">
            <div class="lt-sim-title">📋 Danh sách Thực hành — ${esc(lesson.shortTitle)}</div>
            <span class="badge badge-emerald">${drills.filter(x => solvedSet.has(x.id)).length}/${drills.length} đạt</span>
          </div>
          <div class="lt-drill-list">
            ${drills.map((item, i) => {
              const ok = solvedSet.has(item.id);
              return `
                <button type="button" class="lt-drill-item ${i === curDrillIdx ? 'active' : ''} ${ok ? 'is-done' : ''}" data-lt-drill-idx="${i}">
                  <div class="flex items-center justify-between gap-2">
                    <span class="fw-700">${hideDrillTitles ? `Bài ${i + 1}` : `Bài ${i + 1}: ${GT.formatInlineMarkdown(item.title)}`}</span>
                    <span class="badge ${ok ? 'badge-emerald' : 'badge-cyan'}">${ok ? '✓ PASS' : esc(item.difficulty)}</span>
                  </div>
                </button>`;
            }).join('')}
          </div>
          <div class="flex flex-wrap gap-2 mt-3">
            <button type="button" class="btn btn-sm" id="lt-drill-to-lesson">📖 Quay lại Bài giảng</button>
            <button type="button" class="btn btn-sm btn-amber" id="lt-drill-to-tips">💡 Xem Mẹo trực quan chương này</button>
          </div>
        </div>
        ${previewHtml}`;

      const runCheck = () => {
        const val = d.kind === 'select' ? MD.getDraft(d.id) : ($('lt-drill-input')?.value ?? '');
        MD.saveDraft(d.id, val);
        drillResults[d.id] = MD.evaluateDrill(d, val);
        renderModeBar(lesson);
        renderDrillsMode(lesson);
        notifyLectureCtx();
      };

      let runAiGrade = null;

      $('lt-drill-input')?.addEventListener('input', (e) => {
        MD.saveDraft(d.id, e.target.value);
        notifyLectureCtx();
      });
      $('lt-drill-input')?.addEventListener('keydown', (e) => {
        if (e.isComposing || e.key !== 'Enter') return;
        e.preventDefault();
        if (e.ctrlKey || e.metaKey || e.shiftKey) {
          if (runAiGrade) runAiGrade();
        } else {
          runCheck();
        }
      });
      narrativePane.querySelectorAll('[data-drill-choice]').forEach(btn => {
        btn.addEventListener('click', () => {
          MD.saveDraft(d.id, btn.dataset.drillChoice);
          renderDrillsMode(lesson);
          notifyLectureCtx();
        });
      });
      $('lt-drill-title-toggle')?.addEventListener('click', () => {
        try {
          if (!globalTitlesHidden) {
            const allTopicIds = new Set([
              ...lessons.map(l => l.id),
              ...((EB && Array.isArray(EB.QUESTIONS)) ? EB.QUESTIONS.map(q => q.topic) : [])
            ].filter(id => id && id !== lesson.id));
            localStorage.setItem(HIDE_TITLES_KEY, '1');
            localStorage.setItem(REVEALED_TOPICS_KEY, JSON.stringify([...allTopicIds]));
          } else if (revealedTopics.has(lesson.id)) {
            revealedTopics.delete(lesson.id);
            localStorage.setItem(REVEALED_TOPICS_KEY, JSON.stringify([...revealedTopics]));
          } else {
            revealedTopics.add(lesson.id);
            localStorage.setItem(REVEALED_TOPICS_KEY, JSON.stringify([...revealedTopics]));
          }
        } catch (_) {}
        renderDrillsMode(lesson);
      });
      $('lt-drill-prev-btn')?.addEventListener('click', () => {
        if (curDrillIdx > 0) { curDrillIdx--; renderDrillsMode(lesson); notifyLectureCtx(); }
      });
      $('lt-drill-next-btn')?.addEventListener('click', () => {
        if (curDrillIdx < drills.length - 1) { curDrillIdx++; renderDrillsMode(lesson); notifyLectureCtx(); }
      });
      $('lt-drill-check-btn')?.addEventListener('click', runCheck);
      if (canAiGrade) {
        const modelSel = $('lt-drill-ai-model');
        const fetchBtn = $('lt-drill-ai-fetch');
        const workInp = $('lt-drill-ai-work');
        const aiBtn = $('lt-drill-ai-grade-btn');

        modelSel?.addEventListener('change', () => {
          GT.saveModel(modelSel.value);
          if (global.AppBridge && global.AppBridge.notifyKeyChanged) global.AppBridge.notifyKeyChanged();
        });
        workInp?.addEventListener('input', (e) => {
          drillAiWork[d.id] = e.target.value;
          notifyLectureCtx();
        });
        fetchBtn?.addEventListener('click', async () => {
          const apiKey = GT.getSavedKey();
          if (!apiKey) {
            drillAiResults[d.id] = {
              tone: 'amber',
              heading: '⚠️ Chưa có Gemini API Key',
              model: '',
              notice: '',
              body: 'Hãy dán và lưu Gemini API Key ở **Tab 4 (Gia sư AI)** hoặc mở nút **Hỏi Gemini** góc dưới bên phải rồi bấm `🔄 Tải đủ`.'
            };
            renderDrillsMode(lesson);
            return;
          }
          fetchBtn.disabled = true;
          fetchBtn.textContent = '⏳...';
          try {
            const models = await GT.listAvailableModels(apiKey);
            if (models.length > 0) {
              const prev = GT.getSavedModel();
              if (!models.some(m => m.id === prev)) {
                GT.saveModel(models.some(m => m.id === GT.DEFAULT_MODEL) ? GT.DEFAULT_MODEL : models[0].id);
              }
              if (global.AppBridge && global.AppBridge.notifyKeyChanged) global.AppBridge.notifyKeyChanged();
              drillAiResults[d.id] = {
                tone: 'emerald',
                heading: `✓ Đã tải đủ ${models.length} model khả dụng`,
                model: GT.getSavedModel(),
                notice: '',
                body: `Đã cập nhật danh sách model chấm bài và đồng bộ với toàn hệ thống.`
              };
            }
          } catch (err) {
            drillAiResults[d.id] = {
              tone: 'rose',
              heading: '✕ Không thể tải danh sách model',
              model: GT.getSavedModel(),
              notice: '',
              body: `Lỗi: \`${err.message}\``
            };
          } finally {
            renderDrillsMode(lesson);
          }
        });
        runAiGrade = async () => {
          if (drillAiBusy[d.id]) return;
          const rawDraft = d.kind === 'select' ? String(MD.getDraft(d.id) ?? '').trim() : ($('lt-drill-input')?.value ?? '').trim();
          const work = (drillAiWork[d.id] || $('lt-drill-ai-work')?.value || '').trim();
          MD.saveDraft(d.id, rawDraft);
          drillAiWork[d.id] = work;
          const choiceIdx = d.kind === 'select' && rawDraft !== '' ? Number(rawDraft) : -1;
          const studentAnsDisplay = d.kind === 'select'
            ? (Number.isInteger(choiceIdx) && choiceIdx >= 0 && Array.isArray(d.choices) && d.choices[choiceIdx]
              ? `Phương án ${String.fromCharCode(65 + choiceIdx)}: ${d.choices[choiceIdx]}`
              : '')
            : rawDraft;
          if (!studentAnsDisplay && !work) {
            drillAiResults[d.id] = {
              tone: 'amber',
              heading: '⚠️ Hãy nhập đáp án hoặc cách làm trước khi chấm',
              model: modelSel?.value || GT.getSavedModel(),
              notice: '',
              body: d.kind === 'select'
                ? 'Hãy chọn một phương án (hoặc nhập lập luận của bạn) rồi bấm **✨ Chấm bằng Gemini**.'
                : 'Hãy nhập câu trả lời của bạn (hoặc ghi bước giải) rồi bấm **✨ Chấm bằng Gemini**.'
            };
            renderDrillsMode(lesson);
            return;
          }
          const apiKey = GT.getSavedKey();
          const chosenModel = modelSel?.value || GT.getSavedModel();
          if (chosenModel) GT.saveModel(chosenModel);
          if (!apiKey) {
            drillAiResults[d.id] = {
              tone: 'amber',
              heading: '⚠️ Chưa có Gemini API Key',
              model: chosenModel,
              notice: '',
              body: 'Tính năng chấm bằng Gemini cần API Key của bạn. Hãy dán Key ở **Tab 4 (Gia sư AI)** hoặc ngăn kéo **Hỏi Gemini** góc dưới bên phải (nếu chưa có Key, bạn vẫn có thể bấm **▶ Kiểm tra đáp án** để chấm tự động offline!).'
            };
            renderDrillsMode(lesson);
            return;
          }
          drillAiBusy[d.id] = true;
          let switchNotice = '';
          drillAiResults[d.id] = {
            tone: 'cyan',
            heading: '⏳ Gemini đang chấm bài...',
            model: chosenModel,
            notice: '',
            body: `Đang gửi bài làm của bạn tới model \`${chosenModel}\`...`
          };
          renderDrillsMode(lesson);

          let expectedStr = '';
          let kindLabel = 'câu trả lời';
          let equivRule = '- Chấp nhận mọi cách viết tương đương về mặt toán học.';
          if (d.kind === 'pair') {
            expectedStr = `Cặp số chuẩn: (${(d.expectedPair || []).join(', ')}), sai số cho phép ±${d.tol ?? 0.05}`;
            kindLabel = 'bài điền cặp số';
            equivRule = '- Chấp nhận mọi biểu thức tương đương về mặt toán học (phân số, căn thức, logarit, hoặc làm tròn hợp lý trong sai số).';
          } else if (d.kind === 'number') {
            expectedStr = `Giá trị số chuẩn: ${d.expectedNumber}, sai số cho phép ±${d.tol ?? 0.01}`;
            kindLabel = 'bài điền số';
            equivRule = '- Chấp nhận mọi biểu thức tương đương về mặt toán học (phân số, căn thức, logarit, hoặc làm tròn hợp lý trong sai số).';
          } else if (d.kind === 'regex') {
            expectedStr = `Biểu thức chính quy chuẩn: \`${d.expectedRegex}\``;
            kindLabel = 'bài viết Biểu thức Chính quy (Regex)';
            equivRule = '- Chấp nhận mọi biểu thức chính quy tương đương về ngôn ngữ (cùng nhận diện đúng tập chuỗi trên bảng chữ cái); nếu sai, nêu rõ 1 chuỗi phản ví dụ ngắn nhất!';
          } else if (d.kind === 'set') {
            expectedStr = `Tập hợp trạng thái chuẩn: {${(d.expectedSet || []).join(', ')}}`;
            kindLabel = 'bài xác định tập hợp trạng thái';
            equivRule = '- Không phân biệt thứ tự liệt kê hay cách ghi dấu ngoặc/dấu phẩy; nếu sai, nêu rõ phần tử thiếu hoặc thừa.';
          } else if (d.kind === 'select') {
            const correctText = Array.isArray(d.choices) && d.choices[d.expectedChoice] ? d.choices[d.expectedChoice] : d.sampleSolution;
            expectedStr = `Phương án đúng (${String.fromCharCode(65 + (d.expectedChoice ?? 0))}): ${correctText}`;
            kindLabel = 'bài trắc nghiệm';
            equivRule = '- Chấm đúng theo phương án chọn và lập luận sinh viên ghi kèm (nếu có).';
          }
          const gradePrompt =
            `Bạn là giám khảo môn Mô hình hóa Toán học (CO2011 HCMUT). Hãy chấm ${kindLabel} của sinh viên.\n\n` +
            `**Đề bài:**\n${d.prompt}\n\n` +
            `**Đáp án tham chiếu:** ${d.sampleSolution} (${expectedStr})\n` +
            `**Lời giải tham chiếu:** ${d.explanation}\n\n` +
            `**Đáp án sinh viên nhập / chọn:** ${studentAnsDisplay ? `\`${studentAnsDisplay}\`` : '(để trống)'}\n` +
            `**Cách làm / giải thích sinh viên ghi kèm:** ${work ? work : '(không ghi)'}\n\n` +
            `Yêu cầu phản hồi bằng tiếng Việt, ngắn gọn và rõ ràng:\n` +
            `- Dòng đầu tiên BẮT BUỘC ghi đúng một trong hai: **KẾT LUẬN: ĐẠT** hoặc **KẾT LUẬN: CHƯA ĐẠT**.\n` +
            `${equivRule}\n` +
            `- Nếu chưa đạt, chỉ ra đúng chỗ sai và gợi ý ngắn cách sửa.`;

          try {
            const reply = await GT.callGemini({
              apiKey,
              model: chosenModel,
              history: [],
              userMessage: gradePrompt,
              simContext: `[CHẤM BÀI THỰC HÀNH — ${d.id} (${d.kind})]\nĐề bài: ${d.prompt}` +
                (d.formatHint ? `\nĐịnh dạng mong đợi: ${d.formatHint}` : '') +
                (d.kind === 'select' && Array.isArray(d.choices)
                  ? `\nCác phương án:\n${d.choices.map((c, idx) => `${String.fromCharCode(65 + idx)}. ${c}`).join('\n')}`
                  : ''),
              onStatus: (msg) => {
                if (drillAiResults[d.id]) {
                  drillAiResults[d.id].body = msg;
                  if (curMode === 'drills' && drills[curDrillIdx]?.id === d.id) renderDrillsMode(lesson);
                }
              },
              onModelSwitched: ({ from, to, reason }) => {
                switchNotice = `Model ${from} ${reason} — hệ thống đã tự động chuyển sang ${to}!`;
                if (global.AppBridge && global.AppBridge.notifyKeyChanged) global.AppBridge.notifyKeyChanged();
              }
            });
            const text = String(reply.cleanText || '').trim();
            const isPass = /KẾT\s*LUẬN\s*:\s*ĐẠT\b/i.test(text) && !/KẾT\s*LUẬN\s*:\s*CHƯA\s*ĐẠT\b/i.test(text);
            if (isPass) {
              MD.markSolved(d.id);
              if (global.AppBridge && global.AppBridge.notifyProgressChanged) global.AppBridge.notifyProgressChanged();
            }
            drillAiResults[d.id] = {
              tone: isPass ? 'emerald' : 'rose',
              heading: isPass ? '✅ Gemini chấm: ĐẠT' : '❌ Gemini chấm: CHƯA ĐẠT',
              model: reply.usedModel || chosenModel,
              notice: reply.switchedFrom
                ? `⚠️ ${reply.switchedFrom} ${reply.switchReason || 'đang quá tải'} — đã tự động chuyển & chọn lại ${reply.usedModel}!`
                : switchNotice,
              body: text
            };
          } catch (err) {
            drillAiResults[d.id] = {
              tone: 'rose',
              heading: '✕ Lỗi gọi Gemini API',
              model: chosenModel,
              notice: switchNotice,
              body: `\`${err.message}\` — hãy thử đổi sang model khác ở ô chọn phía trên hoặc bấm \`🔄 Tải đủ\`.`
            };
          } finally {
            drillAiBusy[d.id] = false;
            if (curMode === 'drills') {
              renderModeBar(lesson);
              renderDrillsMode(lesson);
              notifyLectureCtx();
            }
          }
        };
        aiBtn?.addEventListener('click', runAiGrade);
        workInp?.addEventListener('keydown', (e) => {
          if (e.isComposing || e.key !== 'Enter' || e.shiftKey) return;
          e.preventDefault();
          runAiGrade();
        });
        modelSel?.addEventListener('keydown', (e) => {
          if (e.isComposing || e.key !== 'Enter') return;
          e.preventDefault();
          runAiGrade();
        });
      }
      $('lt-drill-hint-btn')?.addEventListener('click', () => { drillHintsOpen[d.id] = !drillHintsOpen[d.id]; renderDrillsMode(lesson); });
      $('lt-drill-sol-btn')?.addEventListener('click', () => { drillSolOpen[d.id] = !drillSolOpen[d.id]; renderDrillsMode(lesson); });
      simPane.querySelectorAll('[data-lt-drill-idx]').forEach(btn => {
        btn.addEventListener('click', () => { curDrillIdx = Number(btn.dataset.ltDrillIdx); renderDrillsMode(lesson); notifyLectureCtx(); });
      });
      $('lt-drill-to-lesson')?.addEventListener('click', () => { curMode = 'lesson'; renderCurrentView(); });
      $('lt-drill-to-tips')?.addEventListener('click', () => { curMode = 'tips'; renderCurrentView(); });
    }

    function renderTipsMode(lesson) {
      stopAutoPlay();
      const VT = global.MMVisualTips;
      const tips = VT ? VT.getByLesson(lesson.id) : [];
      if (!tips.length) {
        narrativePane.innerHTML = '<div class="callout">Chương này chưa có mẹo trực quan.</div>';
        simPane.innerHTML = '';
        return;
      }
      curTipIdx = Math.max(0, Math.min(tips.length - 1, curTipIdx));
      const tip = tips[curTipIdx];
      VT.markViewed(tip.id);
      renderModeBar(lesson);
      const viewedSet = VT.getViewedSet();
      const activeSubMode = tipModes[tip.id] || tip.defaultMode || null;

      narrativePane.innerHTML = `
        <div class="lt-phase-row">
          <span class="badge badge-amber">💡 Mẹo Trực quan · ${curTipIdx + 1}/${tips.length}</span>
          <span class="badge badge-emerald">${esc(tip.badge)}</span>
        </div>
        <h2 class="lt-beat-title">${GT.formatInlineMarkdown(tip.title)}</h2>
        <div class="lt-narrative-content"><p>${esc(tip.summary)}</p></div>
        ${Array.isArray(tip.modes) ? `
          <div class="flex flex-wrap gap-2 mb-3">
            ${tip.modes.map(m => `<button type="button" class="btn btn-sm ${activeSubMode === m.id ? 'btn-primary' : ''}" data-lt-tipmode="${esc(m.id)}">${esc(m.label)}</button>`).join('')}
          </div>` : ''}
        <div class="mm-svg-wrap mb-3">${tip.svg(activeSubMode)}</div>
        <div class="lt-theorem-box">
          <div class="lt-theorem-label">⚡ Quy tắc Vàng áp dụng ngay trong phòng thi</div>
          <div>${GT.formatMarkdown((tip.rules || []).map(r => `- ${r}`).join('\n'))}</div>
        </div>`;

      simPane.innerHTML = `
        <div class="lt-sim-card">
          <div class="lt-sim-head">
            <div class="lt-sim-title">💡 Bộ Mẹo Đọc nhanh — ${esc(lesson.shortTitle)}</div>
            <span class="badge badge-emerald">${tips.filter(t => viewedSet.has(t.id)).length}/${tips.length} đã xem</span>
          </div>
          <div class="lt-drill-list">
            ${tips.map((t, i) => `
              <button type="button" class="lt-drill-item ${i === curTipIdx ? 'active' : ''} ${viewedSet.has(t.id) ? 'is-done' : ''}" data-lt-tip-idx="${i}">
                <div class="flex items-center justify-between gap-2">
                  <span class="fw-700">${i + 1}. ${esc(t.title)}</span>
                  <span class="badge ${viewedSet.has(t.id) ? 'badge-emerald' : 'badge-amber'}">${viewedSet.has(t.id) ? '✓ Đã xem' : esc(t.badge)}</span>
                </div>
              </button>`).join('')}
          </div>
          <div class="callout mt-3" style="margin-bottom:0">
            <strong>🧭 Bước tiếp theo gợi ý:</strong> Sau khi nắm mẹo đọc nhanh, hãy thử sức ngay với 2 bài tự kiểm chứng tính tay hoặc quay lại mô phỏng trực quan!
            <div class="flex flex-wrap gap-2 mt-2">
              <button type="button" class="btn btn-sm btn-emerald" id="lt-tip-to-drills">🧮 Sang Thực hành tính</button>
              <button type="button" class="btn btn-sm" id="lt-tip-to-lesson">📖 Quay lại Bài giảng</button>
            </div>
          </div>
        </div>`;

      narrativePane.querySelectorAll('[data-lt-tipmode]').forEach(btn => {
        btn.addEventListener('click', () => {
          tipModes[tip.id] = btn.dataset.ltTipmode;
          renderTipsMode(lesson);
        });
      });
      simPane.querySelectorAll('[data-lt-tip-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          curTipIdx = Number(btn.dataset.ltTipIdx);
          renderTipsMode(lesson);
          notifyLectureCtx();
        });
      });
      $('lt-tip-to-drills')?.addEventListener('click', () => { curMode = 'drills'; renderCurrentView(); });
      $('lt-tip-to-lesson')?.addEventListener('click', () => { curMode = 'lesson'; renderCurrentView(); });
    }

    function renderChrome() {
      const lesson = getCurLesson();
      const beat = getCurBeat();

      // Mark current beat as visited/completed when in lesson mode
      if (curMode === 'lesson') {
        progress.completed.add(beat.id);
        progress.lastLesson = lesson.id;
        progress.lastBeat = curBeatIdx;
        saveProgress(progress);
        if (global.AppBridge && global.AppBridge.notifyProgressChanged) {
          global.AppBridge.notifyProgressChanged();
        }
      }

      if (lessonSel) lessonSel.value = lesson.id;
      renderModeBar(lesson);

      // Progress rail segments
      if (progressRail) {
        progressRail.innerHTML = lesson.beats.map((b, idx) => `
          <button type="button" class="lt-progress-seg ${curMode === 'lesson' && idx === curBeatIdx ? 'current' : (progress.completed.has(b.id) ? 'done' : '')}" data-lt-seg="${idx}" title="Chặng ${idx + 1}: ${esc(b.title)}"></button>
        `).join('');
        progressRail.querySelectorAll('[data-lt-seg]').forEach(seg => {
          seg.addEventListener('click', () => { curMode = 'lesson'; goTo(curLessonIdx, Number(seg.dataset.ltSeg)); });
        });
      }

      // Bottom beat pills
      if (beatPillsEl) {
        beatPillsEl.innerHTML = lesson.beats.map((b, idx) => `
          <button type="button" class="lt-beat-pill ${curMode === 'lesson' && idx === curBeatIdx ? 'active' : (progress.completed.has(b.id) ? 'done' : '')}" data-lt-pill="${idx}">${idx + 1}. ${esc(b.phase.replace(/^[^\s]+\s*/, ''))}</button>
        `).join('');
        beatPillsEl.querySelectorAll('[data-lt-pill]').forEach(p => {
          p.addEventListener('click', () => { curMode = 'lesson'; goTo(curLessonIdx, Number(p.dataset.ltPill)); });
        });
      }

      const prevBtn = $('lt-prev-btn');
      const nextBtn = $('lt-next-btn');
      const labBtn = $('lt-open-lab-btn');
      if (labBtn) {
        if (lesson.tier === 'advanced') {
          labBtn.style.display = lesson.id === 'adv-lp-ilp-theory' ? '' : 'none';
          if (lesson.id === 'adv-lp-ilp-theory') labBtn.textContent = '📦 BTL M2';
        } else {
          labBtn.style.display = '';
          labBtn.textContent = '🧪 Lab';
        }
      }
      const fmtLessonNum = (l) => (l.tier === 'advanced' ? l.number : `Bài ${l.number}`);
      if (prevBtn) {
        prevBtn.disabled = curLessonIdx === 0 && curBeatIdx === 0 && curMode === 'lesson';
        prevBtn.textContent = curMode !== 'lesson' ? '◀ Về Bài giảng' : (curBeatIdx > 0 ? '◀ Chặng trước' : (curLessonIdx > 0 ? `◀ ${fmtLessonNum(lessons[curLessonIdx - 1])}` : '◀ Chặng trước'));
      }
      if (nextBtn) {
        const isLastBeat = curBeatIdx >= lesson.beats.length - 1;
        const hasNextLesson = curLessonIdx < lessons.length - 1;
        nextBtn.disabled = curMode === 'lesson' && isLastBeat && !hasNextLesson;
        if (curMode !== 'lesson') nextBtn.textContent = hasNextLesson ? `Sang ${fmtLessonNum(lessons[curLessonIdx + 1])} →` : '📖 Về Bài giảng';
        else if (!isLastBeat) nextBtn.textContent = 'Chặng tiếp theo ▶';
        else if (hasNextLesson) nextBtn.textContent = `Sang ${fmtLessonNum(lessons[curLessonIdx + 1])}: ${lessons[curLessonIdx + 1].shortTitle} →`;
        else nextBtn.textContent = `🏆 Đã hoàn tất ${lessons.length} Bài giảng!`;
      }

      renderRoadmap();
    }

    let isBootingLecture = true;
    function readSavedLecture() {
      return (global.AppBridge && global.AppBridge.loadUiState)
        ? (global.AppBridge.loadUiState().lecture || null)
        : null;
    }
    function persistLectureState() {
      if (isBootingLecture || !global.AppBridge || !global.AppBridge.saveUiState) return;
      const curL = getCurLesson();
      global.AppBridge.saveUiState({
        lecture: {
          isOpen,
          lessonId: curL ? curL.id : 'regex-lang',
          beatIdx: curBeatIdx,
          mode: curMode,
          drillIdx: curDrillIdx,
          tipIdx: curTipIdx,
          narrativeScrollTop: narrativePane ? Math.round(narrativePane.scrollTop) : 0,
          simScrollTop: simPane ? Math.round(simPane.scrollTop) : 0
        }
      });
    }

    function notifyLectureCtx() {
      persistLectureState();
      if (global.AppBridge && global.AppBridge.notifyContext) {
        global.AppBridge.notifyContext();
      }
    }

    function renderCurrentView(preserveScroll = false) {
      const lesson = getCurLesson();
      const beat = getCurBeat();
      renderChrome();
      if (curMode === 'drills') {
        renderDrillsMode(lesson);
      } else if (curMode === 'tips') {
        renderTipsMode(lesson);
      } else {
        renderNarrative(lesson, beat);
        renderSimStage();
      }
      if (!preserveScroll) {
        if (narrativePane) narrativePane.scrollTop = 0;
        if (simPane) simPane.scrollTop = 0;
      }
      notifyLectureCtx();
    }

    function goTo(lessonIdx, beatIdx, mode, opts = {}) {
      curLessonIdx = Math.max(0, Math.min(lessons.length - 1, lessonIdx));
      const lesson = getCurLesson();
      curBeatIdx = Math.max(0, Math.min(lesson.beats.length - 1, beatIdx));
      curDrillIdx = Number.isInteger(opts.drillIdx) ? Math.max(0, opts.drillIdx) : 0;
      curTipIdx = Number.isInteger(opts.tipIdx) ? Math.max(0, opts.tipIdx) : 0;
      if (mode) curMode = mode;
      else curMode = 'lesson';
      const beat = getCurBeat();
      initBeatStageState(beat);
      renderCurrentView(Boolean(opts.preserveScroll));
    }

    function openLecture(lessonId, beatIdx = 0, mode = 'lesson', opts = {}) {
      const targetId = lessonId || (global.AppBridge && global.AppBridge.activeSubTab) || progress.lastLesson;
      const idx = lessons.findIndex(l => l.id === targetId);
      isOpen = true;
      overlay.classList.add('open');
      document.body.classList.add('lecture-open');
      if (global.AppBridge) {
        if (global.AppBridge.closeTheoryDrawer) global.AppBridge.closeTheoryDrawer();
        if (global.AppBridge.closeRefSheetDrawer) global.AppBridge.closeRefSheetDrawer();
        if (global.AppBridge.closeAiDrawer) global.AppBridge.closeAiDrawer();
        if (global.AppBridge.closeProgressTree) global.AppBridge.closeProgressTree();
      }
      goTo(idx >= 0 ? idx : 0, beatIdx, mode, opts);
    }

    function closeLecture() {
      stopAutoPlay();
      isOpen = false;
      overlay.classList.remove('open');
      document.body.classList.remove('lecture-open');
      roadmapPanel?.classList.remove('open');
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      notifyLectureCtx();
    }

    // Wire top & bottom buttons
    $('lt-close-btn')?.addEventListener('click', closeLecture);
    $('lt-roadmap-btn')?.addEventListener('click', () => {
      renderRoadmap();
      roadmapPanel?.classList.toggle('open');
    });
    $('lt-fullscreen-btn')?.addEventListener('click', () => {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });
    $('lt-theme-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      $('theme-studio-btn')?.click();
    });
    $('lt-open-lab-btn')?.addEventListener('click', () => {
      const lesson = getCurLesson();
      closeLecture();
      if (lesson.id === 'adv-lp-ilp-theory') {
        if (global.AppBridge?.switchMainTab) global.AppBridge.switchMainTab('assignment');
        if (global.AssignmentUI?.openSubtab) global.AssignmentUI.openSubtab('m2');
        return;
      }
      if (global.AppBridge?.switchMainTab) global.AppBridge.switchMainTab('theory');
      if (global.AppBridge?.switchSubTab) global.AppBridge.switchSubTab(lesson.id);
    });
    $('lt-goto-exam-btn')?.addEventListener('click', () => {
      const id = getCurLesson().id;
      closeLecture();
      if (global.AppBridge?.openExamTopic) global.AppBridge.openExamTopic(id);
    });
    $('lt-prev-btn')?.addEventListener('click', () => {
      if (curMode !== 'lesson') { curMode = 'lesson'; renderCurrentView(); return; }
      if (curBeatIdx > 0) goTo(curLessonIdx, curBeatIdx - 1);
      else if (curLessonIdx > 0) goTo(curLessonIdx - 1, lessons[curLessonIdx - 1].beats.length - 1);
    });
    $('lt-next-btn')?.addEventListener('click', () => {
      const lesson = getCurLesson();
      if (curMode !== 'lesson') {
        if (curLessonIdx < lessons.length - 1) goTo(curLessonIdx + 1, 0, 'lesson');
        else { curMode = 'lesson'; renderCurrentView(); }
        return;
      }
      if (curBeatIdx < lesson.beats.length - 1) goTo(curLessonIdx, curBeatIdx + 1);
      else if (curLessonIdx < lessons.length - 1) goTo(curLessonIdx + 1, 0);
    });

    // External Launcher (Tab 1 Handbook Bar button)
    $('lecture-open-bar-btn')?.addEventListener('click', () => openLecture(global.AppBridge?.activeSubTab));

    // Keyboard shortcuts inside Full-Screen Lecture Theatre
    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'Escape') {
        if (global.AppBridge && global.AppBridge.isAiDrawerOpen && global.AppBridge.isAiDrawerOpen()) return;
        if (global.AppBridge && global.AppBridge.isProgressTreeOpen && global.AppBridge.isProgressTreeOpen()) return;
        if (roadmapPanel?.classList.contains('open')) roadmapPanel.classList.remove('open');
        else closeLecture();
      } else if (e.key === 'ArrowRight' && curMode === 'lesson') {
        $('lt-next-btn')?.click();
      } else if (e.key === 'ArrowLeft' && curMode === 'lesson') {
        $('lt-prev-btn')?.click();
      }
    });

    // Expose on AppBridge & Global + Live Lecture Context Provider for Gemini AI Drawer!
    if (global.AppBridge) {
      global.AppBridge.openLecture = openLecture;
      global.AppBridge.closeLecture = closeLecture;
      global.AppBridge.isLectureOpen = () => isOpen;
      global.AppBridge.onProgressReset = global.AppBridge.onProgressReset || [];
      global.AppBridge.onKeyChanged = global.AppBridge.onKeyChanged || [];
      global.AppBridge.onKeyChanged.push(() => {
        if (isOpen && curMode === 'drills') renderDrillsMode(lessons[curLessonIdx]);
      });
      global.AppBridge.onProgressReset.push(() => {
        progress.completed = new Set();
        Object.keys(drillResults).forEach(k => delete drillResults[k]);
        Object.keys(drillAiResults).forEach(k => delete drillAiResults[k]);
        Object.keys(drillAiWork).forEach(k => delete drillAiWork[k]);
        if (isOpen) renderCurrentView();
      });
      global.AppBridge.providers['lecture'] = () => {
        const l = getCurLesson();
        if (curMode === 'drills' && global.MMMathDrills) {
          const drills = global.MMMathDrills.getByLesson(l.id);
          const d = drills[curDrillIdx];
          if (d) {
            const rawDraft = String(global.MMMathDrills.getDraft(d.id) ?? '').trim();
            const res = drillResults[d.id];
            const aiRes = drillAiResults[d.id];
            const work = (drillAiWork[d.id] || '').trim();
            let hideDrillTitles = true;
            try {
              const gHide = localStorage.getItem('hcmut_mm_hide_q_titles_v1') !== '0';
              const rev = JSON.parse(localStorage.getItem('hcmut_mm_revealed_title_topics_v1') || '[]');
              hideDrillTitles = gHide && !(Array.isArray(rev) && rev.includes(l.id));
            } catch (_) {}
            let ansDisplay = rawDraft || '(chưa nhập)';
            let choicesBlock = '';
            if (d.kind === 'select' && Array.isArray(d.choices)) {
              choicesBlock = `\nCác phương án:\n${d.choices.map((c, i) => `${String.fromCharCode(65 + i)}. ${c}`).join('\n')}`;
              const ci = rawDraft !== '' ? Number(rawDraft) : -1;
              if (Number.isInteger(ci) && ci >= 0 && d.choices[ci]) {
                ansDisplay = `${String.fromCharCode(65 + ci)}. ${d.choices[ci]}`;
              } else {
                ansDisplay = '(chưa chọn phương án)';
              }
            }
            const refHint = res ? `\nLời giải chuẩn tham chiếu:\n${d.explanation || ''}` : '';
            return {
              contextId: `lecture:${l.id}:drill:${d.id}`,
              badge: hideDrillTitles
                ? `🧮 Thực hành Bài ${l.number} (${curDrillIdx + 1}/${drills.length})`
                : `🧮 Thực hành Bài ${l.number} • ${d.title.slice(0, 38)}`,
              summary: `[PHÒNG GIẢNG DẠY — THỰC HÀNH TÍNH NHANH]\nMã bài tập: ${d.id} (Loại: ${d.kind}, Độ khó: ${d.difficulty})\nBài giảng: ${l.title}\nTên bài tập: ${d.title}${hideDrillTitles ? ' [ĐANG ẨN TRÊN MÀN HÌNH — đừng lộ tên nếu không cần!]' : ''}\nĐề bài: ${d.prompt}${choicesBlock}${d.formatHint ? `\nĐịnh dạng nhập: ${d.formatHint}` : ''}\nBài làm người dùng đang nhập/chọn: ${ansDisplay}${work ? `\nCách làm/giải thích người dùng ghi thêm: ${work}` : ''}\nKết quả chấm tự động: ${res ? (res.ok ? 'ĐÃ ĐẠT (PASS)' : 'CHƯA ĐÚNG — ' + res.message) : 'Chưa bấm kiểm tra (chỉ gợi ý từng bước nếu được hỏi, đừng vội lộ đáp án!).'}${aiRes ? `\nNhận xét Gemini gần nhất: ${aiRes.heading} — ${(aiRes.body || '').slice(0, 300)}` : ''}${refHint}`
            };
          }
        }
        if (curMode === 'tips' && global.MMVisualTips) {
          const tips = global.MMVisualTips.getByLesson(l.id);
          const tip = tips[curTipIdx];
          if (tip) {
            return {
              contextId: `lecture:${l.id}:tip:${tip.id}`,
              badge: `💡 Mẹo Bài ${l.number} • ${tip.title.slice(0, 40)}`,
              summary: `[PHÒNG GIẢNG DẠY — MẸO TRỰC QUAN]\nBài giảng: ${l.title}\nMẹo đang xem: ${tip.title}\nTóm tắt: ${tip.summary}\nQuy tắc vàng:\n${(tip.rules || []).join('\n')}`
            };
          }
        }
        const b = getCurBeat();
        const s = stageState || {};
        const simBrief = [
          s.kind ? `kind=${s.kind}` : '',
          s.preset ? `preset=${s.preset}` : '',
          s.word !== undefined ? `word="${s.word}"` : '',
          s.regex1 ? `E1="${s.regex1}", E2="${s.regex2 || ''}"` : '',
          s.r !== undefined ? `r=${s.r}` : '',
          s.h !== undefined ? `h=${s.h}` : '',
          s.fExpr ? `dx/dt=${s.fExpr}, dy/dt=${s.gExpr}` : ''
        ].filter(Boolean).join(', ');
        const checkBlock = b.check ? (() => {
          const ckIdx = checkAnswers[b.id];
          const optsTxt = (b.check.options || []).map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join('\n');
          const status = ckIdx === undefined
            ? 'Người dùng CHƯA chọn đáp án — chỉ gợi ý nếu được hỏi, đừng vội lộ đáp án!'
            : `Người dùng đã chọn ${String.fromCharCode(65 + ckIdx)} (${ckIdx === b.check.answer ? 'ĐÚNG' : 'SAI — đáp án đúng là ' + String.fromCharCode(65 + b.check.answer)}). Giải thích chuẩn: ${b.check.explanation || ''}`;
          return `\nCâu Micro-Check trong chặng:\n${b.check.question}\nCác phương án:\n${optsTxt}\nTrạng thái: ${status}`;
        })() : '';
        return {
          contextId: `lecture:${l.id}:beat:${b.id}`,
          badge: `🎓 Bài ${l.number} (${curBeatIdx + 1}/${l.beats.length}) • ${b.title.slice(0, 42)}`,
          summary: `[PHÒNG GIẢNG DẠY TOÀN MÀN HÌNH — TỪ GỐC ĐẾN NGỌN]\nBài giảng: ${l.title}\nChặng ${curBeatIdx + 1}/${l.beats.length} (${b.phase}): ${b.title}\nNội dung đang giảng:\n${(b.narrative || '').slice(0, 900)}${b.theorem ? `\nĐịnh lý/Chứng minh (${b.theorem.title}):\n${b.theorem.body.slice(0, 450)}` : ''}\nMô phỏng trực quan bên phải: ${s.title || s.kind || ''} (${simBrief})${s.context ? `\nBối cảnh mô phỏng: ${s.context}` : ''}${checkBlock}`
        };
      };
    }

    // Auto-open on dedicated lecture page OR restore exact open lecture position across reloads
    let ltScrollTimer = null;
    const onLtScroll = () => {
      if (!isOpen) return;
      clearTimeout(ltScrollTimer);
      ltScrollTimer = setTimeout(persistLectureState, 150);
    };
    narrativePane?.addEventListener('scroll', onLtScroll, { passive: true });
    simPane?.addEventListener('scroll', onLtScroll, { passive: true });
    window.addEventListener('pagehide', persistLectureState);
    window.addEventListener('beforeunload', persistLectureState);

    const savedLecture = readSavedLecture();
    isBootingLecture = false;
    if (savedLecture && (savedLecture.isOpen || document.body.dataset.defaultLecture === 'true')) {
      const validMode = ['lesson', 'tips', 'drills'].includes(savedLecture.mode) ? savedLecture.mode : 'lesson';
      const targetLesson = savedLecture.lessonId || document.body.dataset.defaultSubtab || 'regex-lang';
      const targetBeat = Number.isInteger(savedLecture.beatIdx) ? savedLecture.beatIdx : 0;
      openLecture(targetLesson, targetBeat, validMode, {
        drillIdx: savedLecture.drillIdx,
        tipIdx: savedLecture.tipIdx,
        preserveScroll: true
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (narrativePane && Number.isFinite(savedLecture.narrativeScrollTop)) {
          narrativePane.scrollTop = savedLecture.narrativeScrollTop;
        }
        if (simPane && Number.isFinite(savedLecture.simScrollTop)) {
          simPane.scrollTop = savedLecture.simScrollTop;
        }
      }));
    } else if (document.body.dataset.defaultLecture === 'true') {
      openLecture(document.body.dataset.defaultSubtab || 'regex-lang', 0);
    }
  }

  global.LectureModeUI = {
    init: initLectureMode
  };
})(typeof window !== 'undefined' ? window : globalThis);
