/* ==========================================================================
   Main Application Controller — Math Modelling Visual Studio (CO2011 HK261)
   Powers:
   - Core Platform (AppBridge, Theme Studio, 3 Non-Blocking Drawers)
   - Part I Automata Labs 1–5 (Regex/Lang, FA Sim, NFA->DFA, MinDFA/Product, GTG/Pumping/ILP)
   - Part II Dynamical Systems Labs 6–9 (via window.DynamicsLabsUI)
   - Tab 2: 110-Question Exam & Slide Bank + Synchronized Side Visualizer
   - Tab 3: Gemini AI Tutor (BYOK + Demo) + Synchronized Side Visualizer
   ========================================================================== */

(function () {
  'use strict';

  const AE = window.AutomataEngine;
  const AR = window.AutomataRenderer;
  const EB = window.ExamBank;
  const GT = window.GeminiTutor;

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
  function escAttr(s) { return esc(s).replace(/"/g, '&quot;'); }

  const EXAM_ANS_STORAGE_KEY = 'hcmut_mm_exam_answers_v1';
  const PAGE_ID_KEY = (() => {
    try {
      const f = (window.location.pathname || '').split('/').pop() || 'index.html';
      return f.toLowerCase().replace(/[^a-z0-9._-]/g, '_') || 'index.html';
    } catch (_) { return 'index.html'; }
  })();
  const UI_STATE_STORAGE_KEY = PAGE_ID_KEY === 'index.html'
    ? 'hcmut_mm_ui_state_v1'
    : `hcmut_mm_ui_state_v1__${PAGE_ID_KEY}`;
  function loadUiState() {
    try {
      const o = JSON.parse(localStorage.getItem(UI_STATE_STORAGE_KEY) || '{}');
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (_) { return {}; }
  }
  function saveUiState(patch) {
    try {
      const cur = loadUiState();
      const next = { ...cur, ...patch };
      localStorage.setItem(UI_STATE_STORAGE_KEY, JSON.stringify(next));
      return next;
    } catch (_) { return {}; }
  }
  let uiBootDone = false;
  function loadSavedExamAnswers() {
    try {
      const o = JSON.parse(localStorage.getItem(EXAM_ANS_STORAGE_KEY) || '{}');
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (_) { return {}; }
  }
  function saveExamAnswers(obj) {
    try { localStorage.setItem(EXAM_ANS_STORAGE_KEY, JSON.stringify(obj || {})); } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     Shared App Bridge (Live Context Sync + Deep-Link Navigation + Walkthrough)
     ------------------------------------------------------------------------ */
  const appBridge = {
    activeMainTab: 'theory',
    activeSubTab: 'regex-lang',
    providers: {},
    onContextChanged: [],
    onKeyChanged: [],
    examAnswers: loadSavedExamAnswers(),
    onExamAnswersChanged: [],
    onProgressChanged: [],
    onProgressReset: [],
    loadUiState,
    saveUiState,
    notifyProgressChanged() {
      this.onProgressChanged.forEach(fn => { try { fn(); } catch (_) {} });
    },
    switchMainTab: null,
    switchSubTab: null,
    openExamQuestion: null,
    openExamTopic: null,
    closeAiDrawer: null,
    closeTheoryDrawer: null,
    closeRefSheetDrawer: null,
    openTheoryHandbook: null,
    openRefSheet: null,
    getTheoryDrawerState: null,
    getRefSheetDrawerState: null,
    tab3SideViz: null,
    navigateStudyLink(link) {
      if (!link || typeof link !== 'object') return;
      if (this.isLectureOpen && this.isLectureOpen() && this.closeLecture) this.closeLecture();
      if (this.closeRefSheetDrawer) this.closeRefSheetDrawer();
      if (link.type === 'ref-sheet') {
        if (this.openRefSheet) this.openRefSheet(link.query || '');
        return;
      }
      if (link.type === 'exam') {
        if (this.closeAiDrawer && window.innerWidth < 1280) this.closeAiDrawer();
        if (this.openExamTopic) this.openExamTopic(link.examTopic || 'all');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (link.type === 'handbook') {
        if (this.closeAiDrawer && window.innerWidth < 1500) this.closeAiDrawer();
        if (this.switchMainTab) this.switchMainTab('theory');
        if (link.subTab && this.switchSubTab) this.switchSubTab(link.subTab);
        if (this.openTheoryHandbook) this.openTheoryHandbook(link.drawerTab || 'theory');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (link.type === 'theory') {
        if (this.closeAiDrawer && window.innerWidth < 1280) this.closeAiDrawer();
        if (this.closeTheoryDrawer) this.closeTheoryDrawer();
        if (this.switchMainTab) this.switchMainTab('theory');
        if (link.subTab && this.switchSubTab) this.switchSubTab(link.subTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    buildStudyLinksElement(links) {
      if (!Array.isArray(links) || links.length === 0) return null;
      const card = document.createElement('div');
      card.className = 'study-links-card';
      card.innerHTML = `
        <div class="study-links-title">🧭 Gợi ý ôn tập thêm để nắm vững phần này:</div>
        <div class="study-links-list">
          ${links.map((lk, idx) => `
            <button type="button" class="study-link-btn" data-sl-idx="${idx}">
              <span class="study-link-main">
                <span class="study-link-label">${esc(lk.label)}</span>
                ${lk.reason ? `<span class="study-link-reason">${esc(lk.reason)}</span>` : ''}
              </span>
              <span class="study-link-arrow">→</span>
            </button>
          `).join('')}
        </div>
      `;
      card.querySelectorAll('[data-sl-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = links[Number(btn.dataset.slIdx)];
          if (item) this.navigateStudyLink(item);
        });
      });
      return card;
    },
    getOpenDrawersContext() {
      const badges = [];
      const blocks = [];
      if (this.getTheoryDrawerState) {
        const td = this.getTheoryDrawerState();
        if (td && td.isOpen) {
          badges.push(`📖 Sổ tay: ${td.shortLabel} (${td.tabLabel})`);
          blocks.push(`[SỔ TAY LÝ THUYẾT ĐANG MỞ (${td.side === 'right' ? 'bên phải' : 'bên trái'})]\nPhần: ${td.sectionTitle}\nTab đang mở: ${td.tabLabel}\nNội dung hiện tại:\n${td.excerpt}`);
        }
      }
      if (this.getRefSheetDrawerState) {
        const rs = this.getRefSheetDrawerState();
        if (rs && rs.isOpen) {
          badges.push(`📐 Công thức (${rs.tabLabel}${rs.query ? ': ' + rs.query : ''})`);
          blocks.push(`[BẢNG TRA CỨU NHANH ĐANG MỞ]\nTab: ${rs.tabLabel}, Nhóm: ${rs.catLabel}${rs.query ? `, Từ khóa: "${rs.query}"` : ''}${rs.topMatches ? `\nCác mục đang hiển thị: ${rs.topMatches}` : ''}`);
        }
      }
      return {
        badges,
        summary: blocks.length ? '\n\n' + blocks.join('\n\n') : ''
      };
    },
    getActiveContext() {
      if (this.isLectureOpen && this.isLectureOpen() && this.providers['lecture']) {
        const base = this.providers['lecture']();
        const drawers = this.getOpenDrawersContext();
        return {
          contextId: base.contextId || '',
          badge: drawers.badges.length ? `${drawers.badges.join(' + ')} · ${base.badge}` : base.badge,
          summary: base.summary + drawers.summary
        };
      }
      const key = this.activeMainTab === 'theory' ? this.activeSubTab : this.activeMainTab;
      const fn = this.providers[key];
      const base = fn
        ? fn()
        : { badge: 'Math Modelling Visual Studio', summary: 'Người dùng đang xem ứng dụng ôn thi CO2011.' };
      const drawers = this.getOpenDrawersContext();
      return {
        contextId: base.contextId || key,
        badge: drawers.badges.length ? `${drawers.badges.join(' + ')} · ${base.badge}` : base.badge,
        summary: base.summary + drawers.summary
      };
    },
    notifyContext() {
      this.onContextChanged.forEach(fn => fn(this.getActiveContext()));
    },
    notifyKeyChanged() {
      this.onKeyChanged.forEach(fn => fn());
    },
    notifyExamAnswers() {
      saveExamAnswers(this.examAnswers);
      this.onExamAnswersChanged.forEach(fn => fn());
    },
    renderWalkthroughBox(containerEl, { title, subtitle, steps }) {
      if (!containerEl) return;
      const wasExpanded = !!containerEl.querySelector('.sim-walkthrough-box.expanded');
      const prevScroll = containerEl.querySelector('.sim-walkthrough-scroll')?.scrollTop || 0;
      const items = (steps || []).map(st => {
        const cls = st.tone === 'active' ? ' wt-step-active' : (st.tone === 'warn' ? ' wt-step-warn' : (st.tone === 'ok' ? ' wt-step-ok' : ''));
        return `
          <div class="wt-step${cls}">
            <div class="wt-step-head">
              <span>${escSub(st.title)}</span>
              ${st.badge ? `<span class="badge ${st.badgeCls || 'badge-cyan'}">${esc(st.badge)}</span>` : ''}
            </div>
            <div class="wt-step-body">${GT.formatMarkdown(st.body)}</div>
          </div>`;
      }).join('');

      containerEl.innerHTML = `
        <div class="sim-walkthrough-box${wasExpanded ? ' expanded' : ''}">
          <div class="sim-walkthrough-header">
            <div class="sim-walkthrough-title">📖 ${esc(title)}</div>
            <div class="flex flex-wrap items-center gap-2">
              ${subtitle ? `<span class="badge badge-emerald">${esc(subtitle)}</span>` : ''}
              <button type="button" class="btn btn-sm" data-wt-toggle>${wasExpanded ? '⤡ Thu gọn' : '⤢ Mở rộng'}</button>
            </div>
          </div>
          <div class="sim-walkthrough-scroll">${items}</div>
        </div>`;

      const box = containerEl.querySelector('.sim-walkthrough-box');
      const scrollEl = containerEl.querySelector('.sim-walkthrough-scroll');
      if (scrollEl) scrollEl.scrollTop = prevScroll;
      containerEl.querySelector('[data-wt-toggle]')?.addEventListener('click', (e) => {
        const exp = box.classList.toggle('expanded');
        e.currentTarget.textContent = exp ? '⤡ Thu gọn' : '⤢ Mở rộng';
      });
    }
  };
  window.AppBridge = appBridge;

  /* ------------------------------------------------------------------------
     Shared Presets for Automata Labs 1–5
     ------------------------------------------------------------------------ */
  const SHARED_FA = (EB && EB.SHARED_FA) || {};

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
    prac27_enfa: {
      name: 'Practice 2.7 (ε-NFA có chu trình ε)',
      states: ['0', '1', '2'], alphabet: ['a', 'b', 'c'], start: '0', accept: ['1'],
      transitions: [
        { from: '0', symbol: 'ε', to: '1' }, { from: '0', symbol: 'a', to: '0' },
        { from: '1', symbol: 'b', to: '1' }, { from: '1', symbol: 'c', to: '2' },
        { from: '2', symbol: 'ε', to: '0' }
      ]
    },
    no_111_dfa: {
      name: 'Regular → ILP: Không gác 3 ca liên tiếp (tránh 111)',
      states: ['q0', 'q1', 'q2'], alphabet: ['0', '1'], start: 'q0', accept: ['q0', 'q1', 'q2'],
      transitions: [
        { from: 'q0', symbol: '0', to: 'q0' }, { from: 'q0', symbol: '1', to: 'q1' },
        { from: 'q1', symbol: '0', to: 'q0' }, { from: 'q1', symbol: '1', to: 'q2' },
        { from: 'q2', symbol: '0', to: 'q0' }
      ]
    },
    even_1s_dfa: {
      name: 'Regular → ILP: Số ca trực (1) là số chẵn',
      states: ['E', 'O'], alphabet: ['0', '1'], start: 'E', accept: ['E'],
      transitions: [
        { from: 'E', symbol: '0', to: 'E' }, { from: 'E', symbol: '1', to: 'O' },
        { from: 'O', symbol: '0', to: 'O' }, { from: 'O', symbol: '1', to: 'E' }
      ]
    }
  };

  function resolveFA(faOrKey, fallbackKey = 'slide423') {
    if (!faOrKey) return SHARED_FA[fallbackKey] || EXTRA_FA[fallbackKey] || Object.values(SHARED_FA)[0];
    if (typeof faOrKey === 'string') {
      return SHARED_FA[faOrKey] || EXTRA_FA[faOrKey] || SHARED_FA[fallbackKey];
    }
    return faOrKey;
  }

  function toSup(s) {
    const map = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻','n':'ⁿ','k':'ᵏ' };
    return String(s ?? '').split('').map(c => map[c] || c).join('');
  }
  const RL_EQUIV_PRESETS = [
    { name: '📖 Rev 1712 Q12: ((c+a)*(b+c))* vs (ab+cb+ac+c)*', r1: '((c+a)*(b+c))*', r2: '(ab+cb+ac+c)*' },
    { name: '📖 Slide 4.21: (a + b*)* vs (a + b)* (Tương đương!)', r1: '(a+b*)*', r2: '(a+b)*' },
    { name: '📝 Đề HK241 Q17: Sliding r(sr)* vs (rs)*r', r1: 'a(ba)*', r2: '(ab)*a' },
    { name: '📝 Rev 1712 Q11: (a+b)* vs chuỗi độ dài chẵn (aa+ab+ba+bb)*', r1: '(a+b)*', r2: '(aa+ab+ba+bb)*' },
    { name: '📝 Đề HK182 Q1: (0+1)*00(0+1)* vs (1*0)*00(0+1)*', r1: '(0+1)*00(0+1)*', r2: '(1*0)*00(0+1)*' },
    { name: '🚨 Bẫy ∅*: ∅a* + ∅* vs ε', r1: '∅a* + ∅*', r2: 'ε' },
    { name: '📝 Đề HK231 Q2: aⁿ bᵐ (n+m chẵn)', r1: '(aa)*(bb)* + a(aa)*b(bb)*', r2: '(aa)*(bb)* + a(aa)*(bb)*b' }
  ];

  const RL_LANG_PRESETS = [
    { name: '📖 Rev 1712 Q1 / HK192: L={a, aab, bbc, ba}, test abbcaab ∈ L⁴', l1: 'a, aab, bbc, ba', l2: 'e, a, ba', w: 'abbcaab', k: 4 },
    { name: '📖 Slide 4.14: L={a, ab, ba}, test abaaba ∈ L*', l1: 'a, ab, ba', l2: 'b, bb', w: 'abaaba', k: 3 },
    { name: '📝 Đề HK171 Q10: L={ab, aa, baa}, test baaabaa ∈ L*', l1: 'ab, aa, baa', l2: 'a, b', w: 'baaabaa', k: 3 },
    { name: '📝 Rev 1712 Q2: L={a, bba, cb}, test bbacbba ∈ L*', l1: 'a, bba, cb', l2: 'e, cb', w: 'bbacbba', k: 3 }
  ];

  const PROD_PRESETS = [
    { name: '📖 Slide 4.62 — Giao: kết thúc bằng a ∩ bắt đầu bằng b', r1: '(a+b)*a', r2: 'b(a+b)*', op: 'intersect' },
    { name: '📝 Đề HK201 Q23 — Hợp: số 0 chẵn ∪ số 1 lẻ', r1: '(1*01*01*)*', r2: '0*1(0*10*1)*0*', op: 'union' },
    { name: '📝 Đề HK241 Q10 — Hiệu: chứa 01 \\ kết thúc bằng 0', r1: '(0+1)*01(0+1)*', r2: '(0+1)*0', op: 'diff' },
    { name: '🔄 Phần bù: chuỗi KHÔNG chứa chuỗi con 11', r1: '(0+1)*11(0+1)*', r2: '', op: 'complement' },
    { name: '🔗 Phép nối: a*b ∘ b*a', r1: 'a*b', r2: 'b*a', op: 'concat' }
  ];

  function renderMinTableHTML(minRes) {
    if (!minRes || !minRes.iterations || !minRes.iterations.length) return '';
    const alpha = minRes.inputDFA.alphabet;
    const lastIter = minRes.iterations[minRes.iterations.length - 1];
    const headerCols = minRes.iterations.map((it, idx) => {
      const symCols = alpha.map(a => `<th>cl<sub>${idx}</sub>(s,${esc(a)})</th>`).join('');
      return `<th>cl<sub>${idx}</sub></th>${symCols}`;
    }).join('');
    const finalCol = `<th>cl<sub>${minRes.iterations.length}</sub> (Cuối)</th>`;

    const states = minRes.reachable;
    const rows = states.map(st => {
      const row0 = minRes.iterations[0].rows.find(r => r.state === st);
      const isAcc = row0?.isAccept;
      const isSt = row0?.isStart;
      const cells = minRes.iterations.map(it => {
        const rw = it.rows.find(r => r.state === st);
        const symCells = alpha.map(a => `<td class="mono">${rw?.destClasses[a]?.cl ?? '—'}</td>`).join('');
        return `<td class="mono fw-700" style="color:var(--cyan)">${rw?.clPrev ?? '—'}</td>${symCells}`;
      }).join('');
      const lastRow = lastIter.rows.find(r => r.state === st);
      return `<tr class="${isAcc ? 'row-accept' : ''}">
        <td class="mono fw-700">${isSt ? '→ ' : ''}${esc(st)}${isAcc ? ' *' : ''}</td>
        ${cells}
        <td class="mono fw-700" style="color:var(--emerald)">C${lastRow?.clNext ?? ''}</td>
      </tr>`;
    }).join('');

    return `
      <div class="md-table-wrap">
        <table class="mm-table">
          <thead><tr><th>Trạng thái</th>${headerCols}${finalCol}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  /* ========================================================================
     REUSABLE UNIVERSAL SIDE VISUALIZER (Used in Tab 2 Exam & Tab 3 Gemini!)
     Supports all 12 modes (8 Automata + 4 Dynamical Systems)!
     ======================================================================== */
  function createSideVisualizer(prefix) {
    const state = {
      mode: 'fa-sim',
      title: 'Cửa sổ Mô phỏng Trực quan',
      // Automata fields
      checkMode: 'equiv',
      regex1: '((c+a)*(b+c))*',
      regex2: '(ab+cb+ac+c)*',
      fa2: null,
      langL: 'a, aab, bbc, ba',
      testWord: 'abbcaab',
      powerK: 4,
      fa: SHARED_FA.slide423,
      word: 'aaaabaaaa',
      faStep: 0,
      includeDeadState: true,
      op: 'intersect',
      gtgStep: 0,
      presetId: 'an_gt_bm',
      p: 4, xLen: 1, yLen: 1, pumpI: 0,
      horizon: 4,
      // Dynamical Systems fields
      subMode: 'linear',
      r: 0.7, b: 2.25, a0: 0, steps: 15, expr: 'x + r*x*(1-x)', xMin: 0, xMax: 1.4, targetVal: null,
      a11: 0.7, a12: 0.4, a21: 0.3, a22: 0.6, x0: 1400, y0: 0, labelX: 'Hà Nội', labelY: 'Sài Gòn',
      S0: 499, I0: 1, R0: 0, a: 0.004,
      K: 100, h: 1, t0: 0, tEnd: 2, exactKind: 'logistic', k: 0.2, Tenv: 20,
      fExpr: 'x*(2 - y)', gExpr: 'y*(-1 + x)', yMin: 0, yMax: 5, seeds: [[2, 1], [1.5, 2.5]]
    };

    const root = $(prefix + '-viz-root');
    if (!root) return null;

    function render() {
      const titleEl = $(prefix + '-viz-title');
      if (titleEl) titleEl.textContent = state.title;

      // Highlight matching mode pill
      const modeAlias = (m) => (m === 'product-dfa' ? 'min-dfa' : (m === 'pumping' || m === 'regular-ilp' ? 'fa-regex' : m));
      root.querySelectorAll('.viz-mode-btn').forEach(btn => {
        btn.classList.toggle('btn-primary', btn.dataset.mode === modeAlias(state.mode));
      });

      const body = $(prefix + '-viz-body');
      if (!body) return;

      // Delegate Part II Dynamical Systems modes to DynamicsLabsUI
      if (window.DynamicsLabsUI && ['discrete-1d', 'discrete-2d', 'ode-1d', 'ode-2d'].includes(state.mode)) {
        window.DynamicsLabsUI.renderSideMode(prefix, state, body, render);
        appBridge.notifyContext();
        return;
      }

      if (state.mode === 'regex-lang') {
        if (state.checkMode === 'star' || state.checkMode === 'power') {
          const L = AE.parseWordList(state.langL || 'a, aab, bbc, ba');
          const res = state.checkMode === 'power'
            ? AE.checkWordInPower(L, state.powerK || 4, state.testWord || '')
            : AE.checkWordInStar(L, state.testWord || '');
          const isIn = state.checkMode === 'power' ? res.inPower : res.inStar;
          const label = state.checkMode === 'power' ? `L<sup>${state.powerK || 4}</sup>` : 'L*';
          body.innerHTML = `
            <div class="callout ${isIn ? 'callout-emerald' : 'callout-rose'}" style="padding:10px">
              <strong>${isIn ? `✅ Thuộc ${label}` : `❌ KHÔNG thuộc ${label}`}:</strong>
              <code class="mono">${esc(AE.formatWord(res.word))}</code>
              ${res.factors ? `<div class="mt-1">Cách tách: <strong class="mono">${esc(res.factors.length ? res.factors.map(AE.formatWord).join(' · ') : 'ε (0 mảnh)')}</strong> (${res.factors.length} từ)</div>` : `<div class="mt-1 text-sm">Không tồn tại cách ghép nào từ <code>L = {${esc(L.map(AE.formatWord).join(', '))}}</code> thỏa mãn!</div>`}
            </div>
            <div class="flex flex-wrap gap-2 mt-2 items-center">
              <input type="text" id="${prefix}-rl-w" value="${esc(state.testWord || '')}" style="flex:1 1 120px;min-width:0" class="mono" placeholder="Thử chuỗi khác...">
              <button class="btn btn-primary btn-sm" data-rl-retest>Kiểm tra</button>
            </div>`;
          body.querySelector('[data-rl-retest]')?.addEventListener('click', () => {
            state.testWord = $(prefix + '-rl-w').value.trim();
            render();
          });
        } else {
          try {
            const t1 = state.regex1 || '(a+b)*';
            const t2 = state.fa2 ? resolveFA(state.fa2) : (state.regex2 || '(a+b*)*');
            const eq = AE.checkEquivalence(t1, t2);
            const ceBox = eq.equivalent
              ? `<div class="callout callout-emerald" style="padding:9px"><strong>✅ TƯƠNG ĐƯƠNG HOÀN TOÀN!</strong> <em>L(E₁) = L(E₂)</em> trên Σ = {${esc(eq.sharedAlphabet.join(', '))}}.</div>`
              : `<div class="callout callout-rose" style="padding:9px"><strong>❌ KHÔNG TƯƠNG ĐƯƠNG!</strong><br>Phản ví dụ ngắn nhất: <code class="mono" style="font-size:14px">${esc(AE.formatWord(eq.counterExample))}</code> (${eq.counterExampleIn1 ? '∈ E₁, ∉ E₂' : '∉ E₁, ∈ E₂'})${eq.subset1In2 ? ' · <em>(L₁ ⊂ L₂)</em>' : (eq.subset2In1 ? ' · <em>(L₂ ⊂ L₁)</em>' : '')}</div>`;
            body.innerHTML = `
              <div class="text-sm mb-2"><strong>E₁:</strong> <code class="mono">${esc(t1)}</code><br><strong>E₂:</strong> <code class="mono">${esc(typeof t2 === 'string' ? t2 : (t2.name || 'FA'))}</code></div>
              ${ceBox}
              <div class="mm-svg-wrap mt-2">${AR.renderFA(eq.minDFA1, { height: 225 })}</div>
              <div class="text-sm text-muted mt-2">Chuỗi mẫu E₁: <code class="mono">${esc(AE.sampleAcceptedWords(eq.minDFA1, 6).map(AE.formatWord).join(', ') || '∅')}</code></div>`;
          } catch (err) {
            body.innerHTML = `<div class="callout callout-rose">Lỗi cú pháp Regex: ${esc(err.message)}</div>`;
          }
        }

      } else if (state.mode === 'fa-sim') {
        const fa = resolveFA(state.fa);
        const tr = AE.traceFA(fa, state.word || '');
        state.faStep = Math.max(0, Math.min(tr.steps.length - 1, state.faStep));
        const cur = tr.steps[state.faStep];
        body.innerHTML = `
          <div class="flex flex-wrap items-center gap-2 mb-2">
            <input type="text" id="${prefix}-fa-w" value="${esc(state.word || '')}" style="flex:1 1 110px;min-width:0" class="mono" placeholder="Chuỗi thử">
            <button class="btn btn-primary btn-sm" data-fa-go>Chạy</button>
            <button class="btn btn-sm" data-fa-prev ${state.faStep <= 0 ? 'disabled' : ''}>◀</button>
            <span class="badge badge-cyan">${state.faStep}/${tr.steps.length - 1}</span>
            <button class="btn btn-sm" data-fa-next ${state.faStep >= tr.steps.length - 1 ? 'disabled' : ''}>▶</button>
          </div>
          <div class="callout ${tr.accepted ? 'callout-emerald' : 'callout-rose'}" style="padding:7px 10px;margin-bottom:8px">
            <strong>${tr.accepted ? '✅ CHẤP NHẬN' : '❌ TỪ CHỐI'}</strong> <code>${esc(AE.formatWord(tr.word))}</code> ·
            Trạng thái bước ${cur.step}: <strong class="mono">{${esc(cur.activeStates.join(', ') || '∅')}}</strong>
          </div>
          <div class="mm-svg-wrap">${AR.renderFA(tr.fa, { height: 245, activeStates: cur.activeStates, firedEdges: cur.firedEdges })}</div>`;
        body.querySelector('[data-fa-go]')?.addEventListener('click', () => {
          state.word = $(prefix + '-fa-w').value.trim();
          state.faStep = 0; render();
        });
        body.querySelector('[data-fa-prev]')?.addEventListener('click', () => { state.faStep--; render(); });
        body.querySelector('[data-fa-next]')?.addEventListener('click', () => { state.faStep++; render(); });

      } else if (state.mode === 'nfa-dfa') {
        const fa = resolveFA(state.fa, 'rev1712');
        const res = AE.nfaToDFA(fa, { includeDeadState: state.includeDeadState !== false });
        body.innerHTML = `
          <div class="mm-kpi-grid">
            <div class="mm-kpi"><div class="mm-kpi-label">NFA gốc</div><div class="mm-kpi-val">${fa.states.length} trạng thái</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">DFA (có ∅)</div><div class="mm-kpi-val" style="color:var(--emerald)">${res.stateCountWithDead}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">DFA (bỏ ∅)</div><div class="mm-kpi-val" style="color:var(--amber)">${res.stateCountWithoutDead}</div></div>
          </div>
          <div class="mm-svg-wrap mb-2">${AR.renderFA(res.dfa, { height: 245 })}</div>
          <div class="md-table-wrap"><table class="mm-table"><thead><tr><th>Tập con DFA</th>${res.dfa.alphabet.map(a => `<th>${esc(a)}</th>`).join('')}</tr></thead><tbody>${res.steps.slice(0, 8).map(st => `<tr class="${st.isAccept ? 'row-accept' : ''}"><td class="mono fw-700">${st.isStart ? '→ ' : ''}${esc(st.state)}${st.isAccept ? ' *' : ''}</td>${res.dfa.alphabet.map(a => `<td class="mono">${esc(st.moves[a]?.label || '∅')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

      } else if (state.mode === 'min-dfa') {
        const fa = resolveFA(state.fa, 'slide455');
        const res = AE.minimizeDFA(fa);
        body.innerHTML = `
          <div class="mm-kpi-grid">
            <div class="mm-kpi"><div class="mm-kpi-label">DFA đầu vào</div><div class="mm-kpi-val">${fa.states.length}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">minDFA (đủ)</div><div class="mm-kpi-val" style="color:var(--emerald)">${res.stateCount}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Số vòng cl_k</div><div class="mm-kpi-val">${res.iterations.length}</div></div>
          </div>
          <div class="mm-svg-wrap mb-2">${AR.renderFA(res.minDFA, { height: 225 })}</div>
          ${renderMinTableHTML(res)}`;

      } else if (state.mode === 'product-dfa') {
        const op = state.op || 'intersect';
        const res = op === 'complement'
          ? (() => { const comp = AE.complementDFA(state.regex1 || '(a+b)*a'); return { minimized: comp.minimized, product: comp.dfa }; })()
          : (op === 'concat'
            ? { minimized: AE.minimizeDFA(AE.nfaToDFA(AE.concatAutomata(state.regex1 || 'a*b', state.regex2 || 'b*a')).dfa).minDFA }
            : AE.productDFA(state.regex1 || '(a+b)*a', state.regex2 || 'b(a+b)*', op));
        const dfa = res.minimized || res.product;
        body.innerHTML = `
          <div class="callout" style="padding:8px 10px;margin-bottom:8px">
            <strong>Phép toán:</strong> <code>${esc(op.toUpperCase())}</code> · Kết quả tối tiểu: <strong>${dfa.states.length} trạng thái</strong> (${dfa.accept.length} chấp nhận)
          </div>
          <div class="mm-svg-wrap mb-2">${AR.renderFA(dfa, { height: 235 })}</div>
          <div class="text-sm text-muted">Chuỗi mẫu: <code class="mono">${esc(AE.sampleAcceptedWords(dfa, 6).map(AE.formatWord).join(', ') || '∅')}</code></div>`;

      } else if (state.mode === 'fa-regex') {
        const fa = resolveFA(state.fa, 'slide423');
        const res = AE.faToRegexSteps(fa);
        state.gtgStep = Math.max(0, Math.min(res.steps.length - 1, state.gtgStep));
        const cur = res.steps[state.gtgStep];
        body.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="badge badge-violet">${esc(cur.title)}</span>
            <div class="flex gap-1">
              <button class="btn btn-sm" data-gtg-prev ${state.gtgStep <= 0 ? 'disabled' : ''}>◀</button>
              <span class="badge badge-cyan">${state.gtgStep + 1}/${res.steps.length}</span>
              <button class="btn btn-sm" data-gtg-next ${state.gtgStep >= res.steps.length - 1 ? 'disabled' : ''}>▶</button>
            </div>
          </div>
          <div class="mm-svg-wrap mb-2">${AR.renderFA(cur.gtg, { height: 225, highlightState: cur.eliminated })}</div>
          <div class="callout callout-emerald" style="padding:8px 10px;word-break:break-all"><strong>Regex cuối:</strong> <code class="mono">${esc(res.finalRegex)}</code></div>`;
        body.querySelector('[data-gtg-prev]')?.addEventListener('click', () => { state.gtgStep--; render(); });
        body.querySelector('[data-gtg-next]')?.addEventListener('click', () => { state.gtgStep++; render(); });

      } else if (state.mode === 'pumping') {
        const ev = AE.evaluatePumping(state.presetId || 'an_gt_bm', state.p || 4, state.xLen ?? 1, state.yLen || 1, state.pumpI ?? 0);
        body.innerHTML = `
          <div class="callout ${ev.contradiction ? 'callout-emerald' : 'callout-rose'}" style="padding:9px 11px;margin-bottom:8px">
            <strong>${esc(ev.preset.name)}</strong><br>
            w = <code>${esc(ev.word)}</code> = <code>x(${esc(ev.x || 'ε')}) · y(${esc(ev.y)}) · z(${esc(ev.z)})</code><br>
            Bơm <strong>i = ${ev.pumpI}</strong> ⇒ <code>xy<sup>${ev.pumpI}</sup>z = ${esc(ev.pumped || 'ε')}</code> →
            <strong>${ev.contradiction ? '✅ ∉ L (MÂU THUẪN!)' : '❌ Vẫn ∈ L (thử đổi i!)'}</strong>
          </div>
          <div class="flex flex-wrap gap-2 items-center">
            <span class="text-sm text-muted">Chọn i:</span>
            ${[0, 1, 2, 3].map(iv => `<button class="btn btn-sm ${ev.pumpI === iv ? 'btn-primary' : ''}" data-pmp-i="${iv}">i = ${iv}</button>`).join('')}
          </div>
          <div class="text-sm mt-2">${GT.formatMarkdown(ev.explanation)}</div>`;
        body.querySelectorAll('[data-pmp-i]').forEach(btn => btn.addEventListener('click', () => {
          state.pumpI = Number(btn.dataset.pmpI); render();
        }));

      } else if (state.mode === 'regular-ilp') {
        const fa = resolveFA(state.fa, 'no_111_dfa');
        const ilp = AE.regularToILP(fa, state.horizon || 4);
        body.innerHTML = `
          <div class="mm-kpi-grid">
            <div class="mm-kpi"><div class="mm-kpi-label">Số bước T</div><div class="mm-kpi-val">${ilp.horizon}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Biến luồng f</div><div class="mm-kpi-val">${ilp.numFlowVars}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Ràng buộc ILP</div><div class="mm-kpi-val">${ilp.constraints.length}</div></div>
          </div>
          <div class="mm-svg-wrap mb-2">${AR.renderLayeredDAG(ilp, { height: 225 })}</div>
          <div class="text-sm mono" style="max-height:115px;overflow-y:auto;background:var(--bg-input);padding:7px;border-radius:6px;border:1px solid var(--border)">
            ${ilp.constraints.slice(0, 8).map(c => `<div>• ${esc(c.expr)}</div>`).join('')}
          </div>`;
      }
      appBridge.notifyContext();
    }

    root.querySelectorAll('.viz-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.mode;
        render();
      });
    });

    function loadConfig(cfg) {
      if (!cfg) return;
      if (cfg.mode) state.mode = cfg.mode;
      if (cfg.title) state.title = cfg.title;
      if (cfg.preset) state.fa = resolveFA(cfg.preset);
      if (cfg.fa) state.fa = resolveFA(cfg.fa);
      const copyKeys = [
        'checkMode', 'regex1', 'regex2', 'fa2', 'langL', 'testWord', 'powerK', 'word',
        'includeDeadState', 'op', 'presetId', 'p', 'xLen', 'yLen', 'pumpI', 'horizon',
        'subMode', 'r', 'b', 'a0', 'steps', 'expr', 'xMin', 'xMax', 'targetVal',
        'a11', 'a12', 'a21', 'a22', 'x0', 'y0', 'labelX', 'labelY', 'S0', 'I0', 'R0', 'a',
        'K', 'h', 't0', 'tEnd', 'exactKind', 'k', 'Tenv', 'fExpr', 'gExpr', 'yMin', 'yMax', 'seeds'
      ];
      copyKeys.forEach(k => { if (cfg[k] !== undefined) state[k] = cfg[k]; });
      state.faStep = 0;
      state.gtgStep = 0;
      render();
    }

    function getContextInfo() {
      if (window.DynamicsLabsUI && ['discrete-1d', 'discrete-2d', 'ode-1d', 'ode-2d'].includes(state.mode)) {
        const d = window.DynamicsLabsUI.getSideModeSummary(state);
        if (d) return d;
      }
      return {
        badge: `${state.title} [${state.mode}]`,
        summary: `Cửa sổ mô phỏng bên phải đang mở chế độ ${state.mode} (${state.title}).`
      };
    }

    render();
    return { state, render, loadConfig, getContextInfo, getContextSummary: () => getContextInfo().summary };
  }

  /* ========================================================================
     LAB 1: REGEX & FORMAL LANGUAGES
     ======================================================================== */
  function initRegexLangLab() {
    if (!$('rl-visual-output')) return;
    const state = {
      mode: 'equiv',
      r1: RL_EQUIV_PRESETS[0].r1,
      r2: RL_EQUIV_PRESETS[0].r2,
      l1: RL_LANG_PRESETS[0].l1,
      l2: RL_LANG_PRESETS[0].l2,
      word: RL_LANG_PRESETS[0].w,
      k: RL_LANG_PRESETS[0].k
    };

    const eqSel = $('rl-equiv-preset');
    if (eqSel) {
      eqSel.innerHTML = RL_EQUIV_PRESETS.map((p, i) => `<option value="${i}">${esc(p.name)}</option>`).join('');
      eqSel.addEventListener('change', () => {
        const p = RL_EQUIV_PRESETS[Number(eqSel.value)];
        if (!p) return;
        $('rl-re1-input').value = p.r1; $('rl-re2-input').value = p.r2;
        state.r1 = p.r1; state.r2 = p.r2; render();
      });
    }

    const lgSel = $('rl-lang-preset');
    if (lgSel) {
      lgSel.innerHTML = RL_LANG_PRESETS.map((p, i) => `<option value="${i}">${esc(p.name)}</option>`).join('');
      lgSel.addEventListener('change', () => {
        const p = RL_LANG_PRESETS[Number(lgSel.value)];
        if (!p) return;
        $('rl-l1-input').value = p.l1; $('rl-l2-input').value = p.l2;
        $('rl-word-input').value = p.w; $('rl-k-input').value = p.k;
        state.l1 = p.l1; state.l2 = p.l2; state.word = p.w; state.k = p.k; render();
      });
    }

    function setMode(m) {
      state.mode = m;
      document.querySelectorAll('[data-rl-mode]').forEach(b => b.classList.toggle('btn-primary', b.dataset.rlMode === m));
      $('rl-panel-equiv').style.display = m === 'equiv' ? 'block' : 'none';
      $('rl-panel-lang').style.display = m === 'lang' ? 'block' : 'none';
      render();
    }

    document.querySelectorAll('[data-rl-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.rlMode)));
    $('rl-equiv-run')?.addEventListener('click', () => {
      state.r1 = $('rl-re1-input').value.trim();
      state.r2 = $('rl-re2-input').value.trim();
      render();
    });
    $('rl-swap-btn')?.addEventListener('click', () => {
      const tmp = $('rl-re1-input').value;
      $('rl-re1-input').value = $('rl-re2-input').value;
      $('rl-re2-input').value = tmp;
      state.r1 = $('rl-re1-input').value.trim();
      state.r2 = $('rl-re2-input').value.trim();
      render();
    });
    $('rl-lang-run')?.addEventListener('click', () => {
      state.l1 = $('rl-l1-input').value.trim();
      state.l2 = $('rl-l2-input').value.trim();
      state.word = $('rl-word-input').value.trim();
      state.k = Math.max(0, Math.min(8, parseInt($('rl-k-input').value, 10) || 0));
      render();
    });

    function render() {
      const vis = $('rl-visual-output');
      const wt = $('rl-walkthrough');

      if (state.mode === 'equiv') {
        $('rl-result-title').textContent = '⚖ So sánh Tương đương Regex (E₁ ≡ E₂), Phản ví dụ & minDFA';
        try {
          const eq = AE.checkEquivalence(state.r1, state.r2);
          const s1 = AE.sampleAcceptedWords(eq.minDFA1, 8).map(AE.formatWord);
          const s2 = AE.sampleAcceptedWords(eq.minDFA2, 8).map(AE.formatWord);
          const relLabel = eq.equivalent
            ? 'E₁ ≡ E₂ (Tương đương hoàn toàn!)'
            : (eq.subset1In2 ? 'L(E₁) ⊂ L(E₂) (Tập con thật sự)' : (eq.subset2In1 ? 'L(E₂) ⊂ L(E₁) (Tập con thật sự)' : 'Không bao hàm nhau'));

          vis.innerHTML = `
            <div class="callout ${eq.equivalent ? 'callout-emerald' : 'callout-rose'} mb-3">
              <strong>${eq.equivalent ? '✅ TƯƠNG ĐƯƠNG:' : '❌ KHÁC NHAU:'} ${esc(relLabel)}</strong>
              ${!eq.equivalent ? `<div class="mt-1">Phản ví dụ ngắn nhất: <code class="mono" style="font-size:14.5px;font-weight:800">${esc(AE.formatWord(eq.counterExample))}</code> — ${eq.counterExampleIn1 ? 'thuộc <strong>E₁</strong> nhưng <strong>KHÔNG</strong> thuộc E₂' : 'thuộc <strong>E₂</strong> nhưng <strong>KHÔNG</strong> thuộc E₁'}!</div>` : ''}
            </div>
            <div class="mm-dual-grid mb-3">
              <div>
                <div class="text-sm fw-700 mb-1">minDFA(E₁) — ${eq.minDFA1.states.length} trạng thái</div>
                <div class="mm-svg-wrap">${AR.renderFA(eq.minDFA1, { height: 220 })}</div>
                <div class="text-sm text-muted mt-1">Mẫu E₁: <code class="mono">${esc(s1.join(', ') || '∅')}</code></div>
              </div>
              <div>
                <div class="text-sm fw-700 mb-1">minDFA(E₂) — ${eq.minDFA2.states.length} trạng thái</div>
                <div class="mm-svg-wrap">${AR.renderFA(eq.minDFA2, { height: 220 })}</div>
                <div class="text-sm text-muted mt-1">Mẫu E₂: <code class="mono">${esc(s2.join(', ') || '∅')}</code></div>
              </div>
            </div>`;

          appBridge.renderWalkthroughBox(wt, {
            title: 'Chứng minh Tương đương / Tìm Phản ví dụ',
            subtitle: eq.equivalent ? 'E₁ ≡ E₂' : `w = ${AE.formatWord(eq.counterExample)}`,
            steps: [
              { title: 'Bước 1 — Đưa về minDFA trên bảng chữ cái chung Σ', badge: `Σ = {${eq.sharedAlphabet.join(',')}}`, tone: 'active', body: `• $E_1$: \`${state.r1}\` $\\implies$ minDFA gồm **${eq.minDFA1.states.length} trạng thái**.\n• $E_2$: \`${state.r2}\` $\\implies$ minDFA gồm **${eq.minDFA2.states.length} trạng thái**.` },
              { title: 'Bước 2 — Kiểm tra hiệu đối xứng (L₁ \\ L₂) ∪ (L₂ \\ L₁)', badge: eq.equivalent ? 'Rỗng (∅)' : 'Khác rỗng', tone: eq.equivalent ? 'ok' : 'warn', body: eq.equivalent ? `Không có bất kỳ chuỗi nào bị một máy chấp nhận mà máy kia từ chối $\\implies L(E_1) = L(E_2)$ (theo Định lý Myhill–Nerode, hai minDFA đẳng cấu với nhau!).` : `• $L(E_1) \\setminus L(E_2)$: ${eq.ce1Not2 !== null ? `chứa chuỗi ngắn nhất \`${AE.formatWord(eq.ce1Not2)}\`` : 'rỗng ($L(E_1) \\subseteq L(E_2)$)'}.\n• $L(E_2) \\setminus L(E_1)$: ${eq.ce2Not1 !== null ? `chứa chuỗi ngắn nhất \`${AE.formatWord(eq.ce2Not1)}\`` : 'rỗng ($L(E_2) \\subseteq L(E_1)$)'}.` },
              { title: 'Bước 3 — Mẹo thử nhanh khi thi trắc nghiệm', badge: 'Thủ thuật 10 giây', body: `1. Luôn thử **chuỗi rỗng $\\varepsilon$** trước.\n2. Thử các chuỗi độ dài 1 (\`a, b, c\`) và kiểm tra chẵn/lẻ độ dài.\n3. Nhớ các đồng nhất thức Kleene: $(r+s)^* = (r^*s^*)^*$, $r(sr)^* = (rs)^*r$, và $\\emptyset^* = \\varepsilon$.` }
            ]
          });
        } catch (err) {
          vis.innerHTML = `<div class="callout callout-rose"><strong>Lỗi phân tích Regex:</strong> ${esc(err.message)}</div>`;
        }
      } else {
        $('rl-result-title').textContent = '🔤 Phép toán Ngôn ngữ & Kiểm tra w ∈ L₁* / L₁ᵏ';
        const L1 = AE.parseWordList(state.l1);
        const L2 = AE.parseWordList(state.l2);
        const inStar = AE.checkWordInStar(L1, state.word);
        const inPow = AE.checkWordInPower(L1, state.k, state.word);
        const u = AE.langUnion(L1, L2);
        const inter = AE.langIntersect(L1, L2);
        const diff = AE.langDiff(L1, L2);
        const cat = AE.langConcat(L1, L2, 40);
        const pow = AE.langPower(L1, Math.min(state.k, 3), 36);
        const fmtSet = (arr) => `{ ${arr.map(AE.formatWord).join(', ')} }`;

        vis.innerHTML = `
          <div class="mm-dual-grid mb-3">
            <div class="callout ${inStar.inStar ? 'callout-emerald' : 'callout-rose'}" style="margin:0">
              <strong>w = <code>${esc(AE.formatWord(inStar.word))}</code> ∈ L₁* ?</strong><br>
              ${inStar.inStar ? `✅ <strong>CÓ!</strong> Ghép từ ${inStar.factors.length} mảnh: <code class="mono">${esc(inStar.factors.length ? inStar.factors.map(AE.formatWord).join(' · ') : 'ε (0 mảnh)')}</code>` : '❌ <strong>KHÔNG</strong> thể tách thành các từ trong L₁!'}
            </div>
            <div class="callout ${inPow.inPower ? 'callout-emerald' : 'callout-rose'}" style="margin:0">
              <strong>w = <code>${esc(AE.formatWord(inPow.word))}</code> ∈ L₁<sup>${state.k}</sup> ?</strong><br>
              ${inPow.inPower ? `✅ <strong>CÓ!</strong> Đúng ${state.k} từ: <code class="mono">${esc(inPow.factors.map(AE.formatWord).join(' · '))}</code>` : `❌ <strong>KHÔNG</strong> có cách tách nào dùng đúng ${state.k} từ trong L₁!`}
            </div>
          </div>
          <table class="mm-table" style="text-align:left">
            <thead><tr><th style="width:140px">Phép toán</th><th>Kết quả (|L| phần tử)</th></tr></thead>
            <tbody>
              <tr><td class="mono fw-700">L₁ ∪ L₂ (${u.length})</td><td class="mono text-sm" style="text-align:left">${esc(fmtSet(u))}</td></tr>
              <tr><td class="mono fw-700">L₁ ∩ L₂ (${inter.length})</td><td class="mono text-sm" style="text-align:left">${esc(fmtSet(inter))}</td></tr>
              <tr><td class="mono fw-700">L₁ \\ L₂ (${diff.length})</td><td class="mono text-sm" style="text-align:left">${esc(fmtSet(diff))}</td></tr>
              <tr><td class="mono fw-700">L₁ · L₂ (${cat.length})</td><td class="mono text-sm" style="text-align:left">${esc(fmtSet(cat.slice(0, 24)))}${cat.length > 24 ? ' ...' : ''}</td></tr>
              <tr><td class="mono fw-700">L₁<sup>${Math.min(state.k, 3)}</sup> (${pow.length})</td><td class="mono text-sm" style="text-align:left">${esc(fmtSet(pow.slice(0, 20)))}${pow.length > 20 ? ' ...' : ''}</td></tr>
            </tbody>
          </table>`;

        appBridge.renderWalkthroughBox(wt, {
          title: `Phân tích tách chuỗi w = ${AE.formatWord(inStar.word)}`,
          subtitle: `|L₁| = ${L1.length} • k = ${state.k}`,
          steps: [
            { title: 'Bước 1 — Kiểm tra bao đóng Kleene L₁*', badge: inStar.inStar ? '∈ L₁*' : '∉ L₁*', tone: inStar.inStar ? 'ok' : 'warn', body: inStar.inStar ? `Tách thành công chuỗi \`${AE.formatWord(inStar.word)}\` thành **${inStar.factors.length} mảnh** thuộc $L_1$: \`${inStar.factors.length ? inStar.factors.map(AE.formatWord).join(' · ') : 'ε (0 mảnh)'}\`.` : `Không tìm được dãy từ nào trong $L_1 = \\{${L1.map(AE.formatWord).join(', ')}\\}$ nối lại ra \`${AE.formatWord(inStar.word)}\`.` },
            { title: `Bước 2 — Kiểm tra chính xác lũy thừa L₁${toSup(state.k)}`, badge: inPow.inPower ? `∈ L₁${toSup(state.k)}` : `∉ L₁${toSup(state.k)}`, tone: inPow.inPower ? 'ok' : 'warn', body: inPow.inPower ? `Tồn tại cách tách dùng **đúng ${state.k} mảnh**: \`${inPow.factors.map(AE.formatWord).join(' · ')}\`.` : `Chuỗi này **không thể** ghép từ đúng **${state.k}** phần tử của $L_1$ (rất giống câu bẫy \`abbcaab\` chỉ tách được 3 mảnh trong đề Rev 1712 / HK192!).` }
          ]
        });
      }
      appBridge.notifyContext();
    }

    appBridge.providers['regex-lang'] = () => ({
      badge: state.mode === 'equiv' ? `Regex • ${state.r1} vs ${state.r2}` : `Ngôn ngữ • w=${state.word} ∈ L${toSup(state.k)}`,
      summary: state.mode === 'equiv'
        ? `Lab 1 (So sánh Regex): E1 = ${state.r1}, E2 = ${state.r2}.`
        : `Lab 1 (Ngôn ngữ): L1={${state.l1}}, kiểm tra w=${state.word} trong L1* và L1${toSup(state.k)}.`
    });

    render();
  }

  /* ========================================================================
     LAB 2: DFA / NFA / ε-NFA EXECUTION & TRACE
     ======================================================================== */
  function initFASimLab() {
    if (!$('fa-svg-container')) return;
    const allFAs = { ...SHARED_FA, ...EXTRA_FA };
    const keys = Object.keys(allFAs);

    const state = {
      fa: allFAs[keys[0]],
      word: 'aaaabaaaa',
      stepIdx: 0,
      playTimer: null
    };

    const sel = $('fa-preset-select');
    if (sel) {
      sel.innerHTML = keys.map(k => `<option value="${k}">${esc(allFAs[k].name || k)}</option>`).join('');
      sel.addEventListener('change', () => {
        const fa = allFAs[sel.value];
        if (!fa) return;
        state.fa = fa;
        $('fa-dsl-input').value = AE.faToDSL(fa);
        state.stepIdx = 0;
        render();
      });
    }
    $('fa-dsl-input').value = AE.faToDSL(state.fa);

    function parseAndRun() {
      try {
        state.fa = AE.parseFADSL($('fa-dsl-input').value, 'Custom FA');
        state.word = $('fa-word-input').value.trim();
        state.stepIdx = 0;
        render();
      } catch (err) {
        $('fa-banner').innerHTML = `<div class="callout callout-rose">Lỗi DSL: ${esc(err.message)}</div>`;
      }
    }

    $('fa-run-btn')?.addEventListener('click', parseAndRun);
    $('fa-prev-btn')?.addEventListener('click', () => { state.stepIdx--; render(); });
    $('fa-next-btn')?.addEventListener('click', () => { state.stepIdx++; render(); });
    $('fa-batch-btn')?.addEventListener('click', render);

    $('fa-play-btn')?.addEventListener('click', () => {
      if (state.playTimer) {
        clearInterval(state.playTimer); state.playTimer = null;
        $('fa-play-btn').textContent = '▶ Tự động';
        return;
      }
      $('fa-play-btn').textContent = '⏸ Dừng';
      state.stepIdx = 0; render();
      state.playTimer = setInterval(() => {
        const tr = AE.traceFA(state.fa, state.word);
        if (state.stepIdx < tr.steps.length - 1) {
          state.stepIdx++; render();
        } else {
          clearInterval(state.playTimer); state.playTimer = null;
          $('fa-play-btn').textContent = '▶ Tự động';
        }
      }, 950);
    });

    function inspectState(st) {
      const fa = AE.normalizeFA(state.fa);
      const out = fa.transitions.filter(t => t.from === st);
      const inc = fa.transitions.filter(t => t.to === st);
      const ecl = AE.epsClosure(fa, [st]);
      $('fa-state-inspector').innerHTML = `
        <strong>🔍 Trạng thái <code class="mono">${esc(st)}</code></strong>
        ${fa.start === st ? '<span class="badge badge-cyan">Start</span>' : ''}
        ${fa.accept.includes(st) ? '<span class="badge badge-emerald">Accept</span>' : ''}
        <div class="text-sm mt-1">
          • <strong>ε-closure:</strong> <code class="mono">{${esc(ecl.join(', '))}}</code><br>
          • <strong>Cung ra (${out.length}):</strong> ${out.map(t => `<code class="mono">${esc(t.symbol)}→${esc(t.to)}</code>`).join(', ') || 'không có'}<br>
          • <strong>Cung vào (${inc.length}):</strong> ${inc.map(t => `<code class="mono">${esc(t.from)}—${esc(t.symbol)}→</code>`).join(', ') || 'không có'}
        </div>`;
    }

    function render() {
      const info = AE.analyzeFA(state.fa);
      const tr = AE.traceFA(state.fa, state.word);
      state.stepIdx = Math.max(0, Math.min(tr.steps.length - 1, state.stepIdx));
      const cur = tr.steps[state.stepIdx];

      $('fa-kind-badge').textContent = `${info.kind} (${tr.fa.states.length} trạng thái)`;
      $('fa-step-badge').textContent = `Bước ${state.stepIdx} / ${tr.steps.length - 1}`;
      $('fa-prev-btn').disabled = state.stepIdx <= 0;
      $('fa-next-btn').disabled = state.stepIdx >= tr.steps.length - 1;

      $('fa-banner').innerHTML = `
        <div class="callout ${tr.accepted ? 'callout-emerald' : 'callout-rose'}" style="padding:8px 11px;margin:0">
          <strong>${tr.accepted ? '✅ CHẤP NHẬN' : '❌ TỪ CHỐI'}</strong> chuỗi <code class="mono">${esc(AE.formatWord(tr.word))}</code> ·
          Đang ở bước ${cur.step}: tập trạng thái hiện tại <strong class="mono">{${esc(cur.activeStates.join(', ') || '∅')}}</strong>
          ${cur.hasAccept ? ' <span class="badge badge-emerald">Có trạng thái kết thúc!</span>' : ''}
        </div>`;

      // Interactive Tape
      const chars = tr.word.split('');
      $('fa-tape').innerHTML = `
        <span class="text-sm text-muted">Băng vào:</span>
        <span class="tape-cell ${state.stepIdx === 0 ? 'current' : 'done'}" data-tape-idx="0" title="Khởi đầu ε-closure">START</span>
        ${chars.map((ch, idx) => `<span class="tape-cell ${state.stepIdx === idx + 1 ? 'current' : (state.stepIdx > idx + 1 ? 'done' : '')}" data-tape-idx="${idx + 1}">${esc(ch)}</span>`).join('')}`;
      $('fa-tape').querySelectorAll('[data-tape-idx]').forEach(el => {
        el.addEventListener('click', () => { state.stepIdx = Number(el.dataset.tapeIdx); render(); });
      });

      // Render SVG & wire node clicks
      const svgWrap = $('fa-svg-container');
      svgWrap.innerHTML = AR.renderFA(tr.fa, { activeStates: cur.activeStates, firedEdges: cur.firedEdges });
      svgWrap.querySelectorAll('[data-fa-state]').forEach(g => {
        g.addEventListener('click', () => inspectState(g.dataset.faState));
      });

      // Batch test
      const batchWords = ($('fa-batch-input')?.value || '').split(',').map(x => x.trim()).filter(Boolean);
      const batchRes = AE.batchTestFA(tr.fa, batchWords);
      $('fa-batch-output').innerHTML = batchRes.length ? `
        <div class="fw-700 text-sm mb-1">Kết quả kiểm tra hàng loạt chuỗi:</div>
        <div class="flex flex-wrap gap-2">${batchRes.map(b => `
          <span class="fa-state-pill ${b.accepted ? 'accept' : 'dead'}" style="cursor:pointer" data-batch-w="${esc(b.raw)}">
            ${b.accepted ? '✓' : '✕'} ${esc(AE.formatWord(b.word))}
          </span>`).join('')}</div>` : '';
      $('fa-batch-output').querySelectorAll('[data-batch-w]').forEach(el => {
        el.addEventListener('click', () => {
          state.word = el.dataset.batchW;
          $('fa-word-input').value = state.word;
          state.stepIdx = 0; render();
        });
      });

      // Walkthrough
      appBridge.renderWalkthroughBox($('fa-walkthrough'), {
        title: `Truy vết ${info.kind} với w = ${AE.formatWord(tr.word)}`,
        subtitle: tr.accepted ? 'Chấp nhận' : 'Từ chối',
        steps: [
          { title: 'Phân loại Automaton', badge: info.kind, body: `• Loại máy: **${info.kind}** (${info.isCompleteDFA ? 'Complete DFA đầy đủ' : (info.isNFA ? 'Không tất định: ' + info.nonDetReasons.slice(0, 2).join('; ') : 'Partial DFA thiếu ' + info.missingTransitions.length + ' cung')}).\n• Chuỗi mẫu được chấp nhận: \`${AE.sampleAcceptedWords(tr.fa, 7).map(AE.formatWord).join(', ') || '∅'}\`.` },
          ...tr.steps.map(st => ({
            title: st.step === 0 ? 'Bước 0 — Khởi tạo ε-closure(q₀)' : `Bước ${st.step} — Đọc ký tự '${st.symbol}' (tiền tố '${st.prefix}')`,
            badge: `{${st.activeStates.join(',') || '∅'}}`,
            tone: st.step === state.stepIdx ? 'active' : (st.dead ? 'warn' : (st.step === tr.steps.length - 1 && st.hasAccept ? 'ok' : '')),
            body: st.step === 0
              ? `Khởi đầu từ $q_0 = ${tr.fa.start} \\implies S_0 = \\varepsilon\\text{-cl}(\\{${tr.fa.start}\\}) = \\mathbf{\\{${st.activeStates.join(', ')}\\}}$.`
              : `Từ $\\{${st.fromStates.join(', ') || '∅'}\\}$ đọc \`${st.symbol}\` $\\to$ move $\\{${st.movedStates.join(', ') || '∅'}\\}$ $\\xrightarrow{\\varepsilon\\text{-cl}}$ **$\\{${st.activeStates.join(', ') || '∅'}\\}$**${st.hasAccept ? ' *(chứa trạng thái chấp nhận!)*' : (st.dead ? ' *(chết / rỗng ∅!)*' : '')}.`
          }))
        ]
      });
      appBridge.notifyContext();
    }

    appBridge.providers['fa-sim'] = () => {
      const tr = AE.traceFA(state.fa, state.word);
      const cur = tr.steps[state.stepIdx];
      return {
        badge: `FA Sim • ${state.fa.name || 'FA'} (${AE.formatWord(tr.word)}: ${tr.accepted ? 'ACCEPT' : 'REJECT'})`,
        summary: `Lab 2 (Thực thi FA): ${state.fa.name}, word="${tr.word}", kết quả=${tr.accepted ? 'CHẤP NHẬN' : 'TỪ CHỐI'}, đang ở bước ${cur.step} với trạng thái {${cur.activeStates.join(',') || '∅'}}.`
      };
    };

    render();
  }

  /* ========================================================================
     LAB 3: NFA / ε-NFA → DFA (SUBSET CONSTRUCTION)
     ======================================================================== */
  function initNFADFALab() {
    if (!$('nd-nfa-svg')) return;
    const presets = {
      rev1712: SHARED_FA.rev1712,
      slide444_enfa: EXTRA_FA.slide444_enfa,
      slide445: SHARED_FA.slide445,
      slide456: SHARED_FA.slide456,
      hk182_nfa: SHARED_FA.hk182_nfa,
      prac27_enfa: EXTRA_FA.prac27_enfa
    };
    const keys = Object.keys(presets).filter(k => presets[k]);
    const state = {
      nfa: presets[keys[0]],
      includeDeadState: true,
      stepIdx: 0
    };

    const sel = $('nd-preset-select');
    if (sel) {
      sel.innerHTML = keys.map(k => `<option value="${k}">${esc(presets[k].name || k)}</option>`).join('');
      sel.addEventListener('change', () => {
        state.nfa = presets[sel.value];
        $('nd-dsl-input').value = AE.faToDSL(state.nfa);
        state.stepIdx = 0; render();
      });
    }
    $('nd-dsl-input').value = AE.faToDSL(state.nfa);

    $('nd-run-btn')?.addEventListener('click', () => {
      try {
        state.nfa = AE.parseFADSL($('nd-dsl-input').value, 'Custom NFA');
        state.stepIdx = 0; render();
      } catch (err) {
        $('nd-table-wrap').innerHTML = `<div class="callout callout-rose">Lỗi DSL: ${esc(err.message)}</div>`;
      }
    });
    $('nd-dead-toggle')?.addEventListener('change', (e) => {
      state.includeDeadState = e.target.checked;
      state.stepIdx = 0; render();
    });
    $('nd-prev-btn')?.addEventListener('click', () => { state.stepIdx--; render(); });
    $('nd-next-btn')?.addEventListener('click', () => { state.stepIdx++; render(); });

    function render() {
      const res = AE.nfaToDFA(state.nfa, { includeDeadState: state.includeDeadState });
      const total = res.steps.length;
      state.stepIdx = Math.max(0, Math.min(Math.max(0, total - 1), state.stepIdx));
      const cur = res.steps[state.stepIdx];

      $('nd-step-badge').textContent = `Bước ${state.stepIdx + 1} / ${total}`;
      $('nd-prev-btn').disabled = state.stepIdx <= 0;
      $('nd-next-btn').disabled = state.stepIdx >= total - 1;

      $('nd-kpis').innerHTML = `
        <div class="mm-kpi"><div class="mm-kpi-label">NFA gốc (|Q<sub>N</sub>|)</div><div class="mm-kpi-val">${res.nfa.states.length} (cận 2<sup>N</sup> = ${Math.pow(2, res.nfa.states.length)})</div></div>
        <div class="mm-kpi"><div class="mm-kpi-label">DFA (Có nút chết ∅)</div><div class="mm-kpi-val" style="color:var(--emerald)">${res.stateCountWithDead} trạng thái</div></div>
        <div class="mm-kpi"><div class="mm-kpi-label">DFA (Bỏ nút chết ∅)</div><div class="mm-kpi-val" style="color:var(--amber)">${res.stateCountWithoutDead} trạng thái</div></div>
        <div class="mm-kpi"><div class="mm-kpi-label">Số trạng thái chấp nhận</div><div class="mm-kpi-val">${res.dfa.accept.length}</div></div>
      `;

      $('nd-nfa-svg').innerHTML = AR.renderFA(res.nfa, { height: 250, activeStates: cur ? cur.members : [] });
      $('nd-dfa-svg').innerHTML = AR.renderFA(res.dfa, { height: 250, activeStates: cur ? [cur.state] : [] });

      const alpha = res.dfa.alphabet;
      $('nd-table-wrap').innerHTML = `
        <table class="mm-table">
          <thead><tr><th>#</th><th>Trạng thái tập con DFA</th>${alpha.map(a => `<th>δ(S, ${esc(a)})</th>`).join('')}<th>Loại</th></tr></thead>
          <tbody>
            ${res.steps.map((st, idx) => `
              <tr class="${idx === state.stepIdx ? 'row-active' : (st.isAccept ? 'row-accept' : '')}" style="cursor:pointer" data-nd-row="${idx}">
                <td class="mono">${st.step}</td>
                <td class="mono fw-700">${st.isStart ? '→ ' : ''}${esc(st.state)}</td>
                ${alpha.map(a => `<td class="mono">${esc(st.moves[a]?.label || '∅')}</td>`).join('')}
                <td>${st.isAccept ? '<span class="badge badge-emerald">Accept</span>' : (st.isDead ? '<span class="badge badge-rose">Dead ∅</span>' : 'Thường')}</td>
              </tr>`).join('')}
          </tbody>
        </table>`;
      $('nd-table-wrap').querySelectorAll('[data-nd-row]').forEach(tr => {
        tr.addEventListener('click', () => { state.stepIdx = Number(tr.dataset.ndRow); render(); });
      });

      appBridge.renderWalkthroughBox($('nd-walkthrough'), {
        title: `Subset Construction: ${res.nfa.name || 'NFA'}`,
        subtitle: `${res.nfa.states.length} → ${res.dfa.states.length} trạng thái`,
        steps: [
          { title: 'Khởi tạo S₀ = ε-closure({q₀})', badge: res.dfa.start, body: `Trạng thái khởi đầu DFA là **\`${res.dfa.start}\`**${res.dfa.accept.includes(res.dfa.start) ? ' *(chứa trạng thái kết thúc của NFA nên là trạng thái chấp nhận!)*' : ''}.` },
          ...res.steps.map((st, idx) => ({
            title: `Bước ${st.step} — Khai triển tập con ${st.state}`,
            badge: st.isAccept ? 'Accept *' : (st.isDead ? 'Trap ∅' : 'Thường'),
            tone: idx === state.stepIdx ? 'active' : (st.isAccept ? 'ok' : ''),
            body: alpha.map(a => {
              const mv = st.moves[a];
              return `• Đọc \`${a}\`: $\\varepsilon\\text{-cl}(\\text{move}(${st.state}, ${a})) = \\mathbf{${mv?.label || '∅'}}$`;
            }).join('\n') + (st.newDiscovered.length ? `\n↳ *Phát hiện tập con mới:* \`${st.newDiscovered.join(', ')}\`` : '')
          }))
        ]
      });
      appBridge.notifyContext();
    }

    appBridge.providers['nfa-dfa'] = () => {
      const res = AE.nfaToDFA(state.nfa, { includeDeadState: state.includeDeadState });
      return {
        badge: `NFA→DFA • ${res.nfa.states.length}→${res.stateCountWithDead} (có ∅) / ${res.stateCountWithoutDead} (bỏ ∅)`,
        summary: `Lab 3 (NFA->DFA Subset Construction): ${res.nfa.name}, NFA có ${res.nfa.states.length} trạng thái, DFA có ${res.stateCountWithDead} trạng thái (có ∅) hoặc ${res.stateCountWithoutDead} (bỏ ∅).`
      };
    };

    render();
  }

  /* ========================================================================
     LAB 4: DFA MINIMIZATION (cl_k) & PRODUCT CONSTRUCTION
     ======================================================================== */
  function initMinDFALab() {
    if (!$('md-visual-output')) return;
    const minPresets = {
      slide455: SHARED_FA.slide455,
      hk231_q19: SHARED_FA.hk231_q19,
      hk192_q11: SHARED_FA.hk192_q11,
      hk192_q17: SHARED_FA.hk192_q17,
      rev1712_q13: SHARED_FA.rev1712_q13,
      hk182_q11: SHARED_FA.hk182_q11
    };
    const keys = Object.keys(minPresets).filter(k => minPresets[k]);
    const state = {
      mode: 'min',
      dfa: minPresets[keys[0]],
      pR1: PROD_PRESETS[0].r1,
      pR2: PROD_PRESETS[0].r2,
      pOp: PROD_PRESETS[0].op
    };

    const sel = $('md-preset-select');
    if (sel) {
      sel.innerHTML = keys.map(k => `<option value="${k}">${esc(minPresets[k].name || k)}</option>`).join('');
      sel.addEventListener('change', () => {
        state.dfa = minPresets[sel.value];
        $('md-dsl-input').value = AE.faToDSL(state.dfa);
        render();
      });
    }
    $('md-dsl-input').value = AE.faToDSL(state.dfa);

    const prodSel = $('md-prod-preset');
    if (prodSel) {
      prodSel.innerHTML = PROD_PRESETS.map((p, i) => `<option value="${i}">${esc(p.name)}</option>`).join('');
      prodSel.addEventListener('change', () => {
        const p = PROD_PRESETS[Number(prodSel.value)];
        if (!p) return;
        $('md-prod-r1').value = p.r1; $('md-prod-r2').value = p.r2; $('md-prod-op').value = p.op;
        state.pR1 = p.r1; state.pR2 = p.r2; state.pOp = p.op; render();
      });
    }

    function setMode(m) {
      state.mode = m;
      document.querySelectorAll('[data-md-mode]').forEach(b => b.classList.toggle('btn-primary', b.dataset.mdMode === m));
      $('md-panel-min').style.display = m === 'min' ? 'block' : 'none';
      $('md-panel-prod').style.display = m === 'prod' ? 'block' : 'none';
      render();
    }

    document.querySelectorAll('[data-md-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mdMode)));
    $('md-run-btn')?.addEventListener('click', () => {
      try { state.dfa = AE.parseFADSL($('md-dsl-input').value, 'Custom DFA'); render(); }
      catch (err) { $('md-visual-output').innerHTML = `<div class="callout callout-rose">Lỗi DSL: ${esc(err.message)}</div>`; }
    });
    $('md-from-regex-btn')?.addEventListener('click', () => {
      const rx = $('md-from-regex-input').value.trim();
      if (!rx) return;
      try {
        const dfa = AE.nfaToDFA(AE.regexToNFA(rx), { includeDeadState: true }).dfa;
        dfa.name = `DFA từ Regex: ${rx}`;
        state.dfa = dfa;
        $('md-dsl-input').value = AE.faToDSL(dfa);
        render();
      } catch (err) {
        $('md-visual-output').innerHTML = `<div class="callout callout-rose">Lỗi Regex: ${esc(err.message)}</div>`;
      }
    });
    $('md-prod-run')?.addEventListener('click', () => {
      state.pR1 = $('md-prod-r1').value.trim();
      state.pR2 = $('md-prod-r2').value.trim();
      state.pOp = $('md-prod-op').value;
      render();
    });

    function render() {
      const kpis = $('md-kpis');
      const vis = $('md-visual-output');
      const wt = $('md-walkthrough');

      if (state.mode === 'min') {
        $('md-result-title').innerHTML = '📉 Tối tiểu hóa DFA (Bảng phân lớp cl<sub>0</sub> → cl<sub>n</sub> chuẩn HCMUT)';
        const res = AE.minimizeDFA(state.dfa);
        kpis.innerHTML = `
          <div class="mm-kpi"><div class="mm-kpi-label">Đầu vào (đến được)</div><div class="mm-kpi-val">${res.inputDFA.states.length} (${res.reachable.length})</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">minDFA tối tiểu</div><div class="mm-kpi-val" style="color:var(--emerald)">${res.stateCount} trạng thái</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Không tính nút chết</div><div class="mm-kpi-val" style="color:var(--amber)">${res.stateCountNoDead} trạng thái</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Số vòng lặp cl_k</div><div class="mm-kpi-val">${res.iterations.length}</div></div>
        `;
        vis.innerHTML = `
          <div class="mm-dual-grid mb-3">
            <div><div class="text-sm fw-700 mb-1">1. DFA ban đầu (${res.inputDFA.states.length} trạng thái)</div><div class="mm-svg-wrap">${AR.renderFA(res.inputDFA, { height: 240 })}</div></div>
            <div><div class="text-sm fw-700 mb-1">2. minDFA sau khi gộp lớp (${res.stateCount} trạng thái)</div><div class="mm-svg-wrap">${AR.renderFA(res.minDFA, { height: 240 })}</div></div>
          </div>
          <div class="fw-700 text-sm mb-2">Bảng phân hoạch từng vòng cl₀ → cl_${res.iterations.length}</div>
          ${renderMinTableHTML(res)}`;

        appBridge.renderWalkthroughBox(wt, {
          title: `Chi tiết Tối tiểu hóa: ${state.dfa.name || 'DFA'}`,
          subtitle: `${res.reachable.length} → ${res.stateCount} trạng thái`,
          steps: [
            { title: 'Bước 0 — Kiểm tra Complete DFA & Trạng thái đến được', badge: `${res.unreachable.length} bị loại`, body: res.unreachable.length ? `Loại bỏ trạng thái **không đến được từ $q_0$**: \`${res.unreachable.join(', ')}\`. Còn lại ${res.reachable.length} trạng thái.` : `Tất cả **${res.reachable.length} trạng thái** đều đến được từ $q_0 = ${res.inputDFA.start}$.` },
            ...res.iterations.map((it, idx) => ({
              title: `Vòng ${idx}: cl_${idx} (${it.prevClassCount} lớp) → cl_${idx + 1} (${it.nextClassCount} lớp)`,
              badge: it.converged ? 'Hội tụ ✓' : `Tách → ${it.nextClassCount}`,
              tone: it.converged ? 'ok' : 'active',
              body: it.converged ? `Phân hoạch **không tách thêm** (${it.nextClassCount} lớp giữ nguyên) $\\implies$ **DỪNG THUẬT TOÁN!**` : `Tính chữ ký chuyển lớp cho từng ký tự và tách từ ${it.prevClassCount} lớp thành **${it.nextClassCount} lớp**.`
            })),
            { title: 'Các lớp tương đương cuối cùng (Trạng thái minDFA)', badge: `${res.stateCount} lớp`, tone: 'ok', body: res.classGroups.map(g => `• **C${g.id} = \`${g.name}\`**${g.isStart ? ' (Start)' : ''}${g.isAccept ? ' (Accept *)' : ''}${g.isDead ? ' (Trap ∅)' : ''}`).join('\n') }
          ]
        });
      } else {
        $('md-result-title').textContent = '✖ Phép toán Đóng & Tích Automaton (Product Construction)';
        try {
          let prodFA = null, minFA = null, desc = '';
          if (state.pOp === 'complement') {
            const comp = AE.complementDFA(state.pR1);
            prodFA = comp.dfa;
            minFA = comp.minimized;
            desc = `Đưa $L_1$ về Complete DFA rồi **đảo tập chấp nhận** $F' = Q \\setminus F$.`;
          } else if (state.pOp === 'concat') {
            const catNFA = AE.concatAutomata(state.pR1, state.pR2);
            prodFA = AE.nfaToDFA(catNFA).dfa;
            minFA = AE.minimizeDFA(prodFA).minDFA;
            desc = `Nối mọi trạng thái chấp nhận của $M_1$ sang trạng thái đầu của $M_2$ bằng cung $\\varepsilon$, rồi chuyển sang minDFA.`;
          } else {
            const pr = AE.productDFA(state.pR1, state.pR2, state.pOp);
            prodFA = pr.product;
            minFA = pr.minimized;
            const ruleMap = { union: 'p ∈ F₁ HOẶC q ∈ F₂', intersect: 'p ∈ F₁ VÀ q ∈ F₂', diff: 'p ∈ F₁ VÀ q ∉ F₂', symdiff: '(p ∈ F₁) ≠ (q ∈ F₂)' };
            desc = `Xây dựng DFA tích $Q_1 \\times Q_2$ với điều kiện chấp nhận: **${ruleMap[state.pOp]}**.`;
          }

          kpis.innerHTML = `
            <div class="mm-kpi"><div class="mm-kpi-label">Phép toán</div><div class="mm-kpi-val">${esc(state.pOp.toUpperCase())}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">DFA Tích (đến được)</div><div class="mm-kpi-val">${prodFA.states.length} trạng thái</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Sau Tối tiểu hóa</div><div class="mm-kpi-val" style="color:var(--emerald)">${minFA.states.length} trạng thái</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Trạng thái chấp nhận</div><div class="mm-kpi-val">${minFA.accept.length}</div></div>
          `;
          vis.innerHTML = `
            <div class="mm-svg-wrap mb-3">${AR.renderFA(minFA, { height: 260 })}</div>
            <div class="callout callout-emerald"><strong>Các chuỗi mẫu thuộc ngôn ngữ kết quả:</strong> <code class="mono">${esc(AE.sampleAcceptedWords(minFA, 10).map(AE.formatWord).join(', ') || '∅ (Ngôn ngữ rỗng!)')}</code></div>`;

          appBridge.renderWalkthroughBox(wt, {
            title: `Phép toán Đóng: ${state.pOp.toUpperCase()}`,
            subtitle: `minDFA = ${minFA.states.length} trạng thái`,
            steps: [
              { title: 'Bước 1 — Quy tắc tập trạng thái kết thúc', badge: state.pOp, tone: 'active', body: desc },
              { title: 'Bước 2 — Kết quả DFA tích & Rút gọn', badge: `${prodFA.states.length} → ${minFA.states.length}`, tone: 'ok', body: `• Số trạng thái đến được của máy tích: **${prodFA.states.length}**.\n• Sau khi tối tiểu hóa còn: **${minFA.states.length} trạng thái** (trong đó **${minFA.accept.length}** trạng thái chấp nhận).` }
            ]
          });
        } catch (err) {
          vis.innerHTML = `<div class="callout callout-rose">Lỗi: ${esc(err.message)}</div>`;
        }
      }
      appBridge.notifyContext();
    }

    appBridge.providers['min-dfa'] = () => ({
      badge: state.mode === 'min' ? `MinDFA • ${state.dfa.name || 'DFA'}` : `Product DFA • ${state.pOp}`,
      summary: state.mode === 'min'
        ? `Lab 4 (Tối tiểu hóa DFA): ${state.dfa.name}, ${state.dfa.states.length} trạng thái -> ${AE.minimizeDFA(state.dfa).stateCount} trạng thái tối tiểu.`
        : `Lab 4 (Product Automaton): phép ${state.pOp} trên L1=${state.pR1}, L2=${state.pR2}.`
    });

    render();
  }

  /* ========================================================================
     LAB 5: FA → REGEX (GTG + ARDEN), PUMPING LEMMA & REGULAR → ILP
     ======================================================================== */
  function initFARegexLab() {
    if (!$('fr-visual-output')) return;
    const gtgPresets = {
      slide423: SHARED_FA.slide423,
      hk241_q5: SHARED_FA.hk241_q5,
      hk241_q9: SHARED_FA.hk241_q9,
      rev1712_q13: SHARED_FA.rev1712_q13,
      hk192_q17: SHARED_FA.hk192_q17
    };
    const ilpPresets = {
      no_111_dfa: EXTRA_FA.no_111_dfa,
      even_1s_dfa: EXTRA_FA.even_1s_dfa,
      slide423: SHARED_FA.slide423
    };
    const gtgKeys = Object.keys(gtgPresets).filter(k => gtgPresets[k]);
    const ilpKeys = Object.keys(ilpPresets).filter(k => ilpPresets[k]);

    const state = {
      mode: 'gtg',
      fa: gtgPresets[gtgKeys[0]],
      gtgStep: 0,
      pumpId: AE.PUMPING_PRESETS[0].id,
      p: 4, xLen: 1, yLen: 1, pumpI: 0,
      ilpFA: ilpPresets[ilpKeys[0]],
      horizon: 4
    };

    const gSel = $('fr-gtg-preset');
    if (gSel) {
      gSel.innerHTML = gtgKeys.map(k => `<option value="${k}">${esc(gtgPresets[k].name || k)}</option>`).join('');
      gSel.addEventListener('change', () => {
        state.fa = gtgPresets[gSel.value];
        $('fr-gtg-dsl').value = AE.faToDSL(state.fa);
        state.gtgStep = 0; render();
      });
    }
    $('fr-gtg-dsl').value = AE.faToDSL(state.fa);

    const pSel = $('fr-pump-preset');
    if (pSel) {
      pSel.innerHTML = AE.PUMPING_PRESETS.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
      pSel.addEventListener('change', () => { state.pumpId = pSel.value; render(); });
    }

    const iSel = $('fr-ilp-preset');
    if (iSel) {
      iSel.innerHTML = ilpKeys.map(k => `<option value="${k}">${esc(ilpPresets[k].name || k)}</option>`).join('');
      iSel.addEventListener('change', () => {
        state.ilpFA = ilpPresets[iSel.value];
        $('fr-ilp-dsl').value = AE.faToDSL(state.ilpFA);
        render();
      });
    }
    $('fr-ilp-dsl').value = AE.faToDSL(state.ilpFA);

    function setMode(m) {
      state.mode = m;
      document.querySelectorAll('[data-fr-mode]').forEach(b => b.classList.toggle('btn-primary', b.dataset.frMode === m));
      ['gtg', 'pumping', 'ilp'].forEach(id => { $('fr-panel-' + id).style.display = id === m ? 'block' : 'none'; });
      render();
    }

    document.querySelectorAll('[data-fr-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.frMode)));
    $('fr-gtg-run')?.addEventListener('click', () => {
      try { state.fa = AE.parseFADSL($('fr-gtg-dsl').value, 'Custom GTG'); state.gtgStep = 0; render(); }
      catch (err) { $('fr-visual-output').innerHTML = `<div class="callout callout-rose">Lỗi DSL: ${esc(err.message)}</div>`; }
    });
    $('fr-gtg-prev')?.addEventListener('click', () => { state.gtgStep--; render(); });
    $('fr-gtg-next')?.addEventListener('click', () => { state.gtgStep++; render(); });

    function syncPumpSliders() {
      state.p = parseInt($('fr-pump-p').value, 10) || 4;
      const maxX = Math.max(0, state.p - 1);
      $('fr-pump-x').max = String(maxX);
      state.xLen = Math.min(maxX, parseInt($('fr-pump-x').value, 10) || 0);
      $('fr-pump-x').value = String(state.xLen);

      const maxY = Math.max(1, state.p - state.xLen);
      $('fr-pump-y').max = String(maxY);
      state.yLen = Math.max(1, Math.min(maxY, parseInt($('fr-pump-y').value, 10) || 1));
      $('fr-pump-y').value = String(state.yLen);

      state.pumpI = parseInt($('fr-pump-i').value, 10) || 0;
      $('fr-pump-p-val').textContent = String(state.p);
      $('fr-pump-x-val').textContent = String(state.xLen);
      $('fr-pump-y-val').textContent = String(state.yLen);
      $('fr-pump-i-val').textContent = String(state.pumpI);
      render();
    }
    ['fr-pump-p', 'fr-pump-x', 'fr-pump-y', 'fr-pump-i'].forEach(id => $(id)?.addEventListener('input', syncPumpSliders));

    $('fr-ilp-run')?.addEventListener('click', () => {
      try {
        state.ilpFA = AE.parseFADSL($('fr-ilp-dsl').value, 'Custom ILP DFA');
        state.horizon = Math.max(2, Math.min(7, parseInt($('fr-ilp-horizon').value, 10) || 4));
        render();
      } catch (err) {
        $('fr-visual-output').innerHTML = `<div class="callout callout-rose">Lỗi DSL: ${esc(err.message)}</div>`;
      }
    });

    function render() {
      const vis = $('fr-visual-output');
      const wt = $('fr-walkthrough');

      if (state.mode === 'gtg') {
        $('fr-result-title').textContent = '🔄 Khử Trạng thái GTG (FA → Regex) & Hệ Arden';
        const res = AE.faToRegexSteps(state.fa);
        state.gtgStep = Math.max(0, Math.min(res.steps.length - 1, state.gtgStep));
        const cur = res.steps[state.gtgStep];
        $('fr-gtg-badge').textContent = `Bước ${state.gtgStep + 1}/${res.steps.length}`;
        $('fr-gtg-prev').disabled = state.gtgStep <= 0;
        $('fr-gtg-next').disabled = state.gtgStep >= res.steps.length - 1;

        let verified = false;
        try { verified = AE.checkEquivalence(res.finalRegex, res.fa).equivalent; } catch {}

        vis.innerHTML = `
          <div class="callout mb-2" style="padding:8px 11px">
            <strong>${esc(cur.title)}</strong> — ${esc(cur.description)}
          </div>
          <div class="mm-svg-wrap mb-3">${AR.renderFA(cur.gtg, { height: 265, highlightState: cur.eliminated })}</div>
          <div class="callout ${verified ? 'callout-emerald' : 'callout-amber'}" style="word-break:break-all">
            <strong>Biểu thức Chính quy kết quả:</strong> <code class="mono">${esc(res.finalRegex)}</code>
            ${verified ? ' <span class="badge badge-emerald">✓ Đã kiểm chứng tương đương FA gốc!</span>' : ''}
          </div>
          <div class="mt-3">
            <div class="fw-700 text-sm mb-1">Hệ phương trình Bổ đề Arden tương ứng (${GT.formatInlineMarkdown('$X = AX + B \\implies X = A^*B$')}):</div>
            <div class="mono text-sm" style="background:var(--bg-input);padding:8px 10px;border-radius:8px;border:1px solid var(--border)">
              ${res.ardenEquations.map(eq => `<div>${esc(eq)}</div>`).join('')}
            </div>
          </div>`;

        appBridge.renderWalkthroughBox(wt, {
          title: 'Quy trình Khử Trạng thái GTG từng bước',
          subtitle: `${res.steps.length} bước`,
          steps: res.steps.map((st, idx) => ({
            title: st.title,
            badge: st.eliminated ? `Khử ${st.eliminated}` : (idx === 0 ? 'Chuẩn hóa' : 'Hoàn tất'),
            tone: idx === state.gtgStep ? 'active' : (idx === res.steps.length - 1 ? 'ok' : ''),
            body: st.description + (st.updates && st.updates.length ? '\n' + st.updates.slice(0, 5).map(u => `• \`${u}\``).join('\n') : '')
          }))
        });

      } else if (state.mode === 'pumping') {
        $('fr-result-title').textContent = '🎈 Trò chơi Phản chứng Bổ đề Bơm (Pumping Lemma)';
        const ev = AE.evaluatePumping(state.pumpId, state.p, state.xLen, state.yLen, state.pumpI);
        vis.innerHTML = `
          <div class="callout mb-3">
            <strong>Ngôn ngữ mục tiêu:</strong> <code class="mono" style="font-size:14px">${esc(ev.preset.formula)}</code><br>
            <strong>Chuỗi chọn <em>w</em> (${esc(ev.wordDesc)}):</strong> <code class="mono" style="font-size:15px">${esc(ev.word)}</code> (độ dài ${ev.word.length} ≥ p=${ev.p})
          </div>
          <div class="flex flex-wrap gap-2 mb-3">
            <span class="fa-state-pill">x = "${esc(ev.x || 'ε')}" (|x|=${ev.x.length})</span>
            <span class="fa-state-pill active">y = "${esc(ev.y)}" (|y|=${ev.y.length} ≥ 1)</span>
            <span class="fa-state-pill">z = "${esc(ev.z || 'ε')}" (|z|=${ev.z.length})</span>
            <span class="badge badge-cyan">|xy| = ${ev.x.length + ev.y.length} ≤ p = ${ev.p} ✓</span>
          </div>
          <div class="callout ${ev.contradiction ? 'callout-emerald' : 'callout-rose'}">
            <div style="font-size:15px;font-weight:800;margin-bottom:4px">
              ${ev.contradiction ? '✅ PHẢN CHỨNG THÀNH CÔNG: xyⁱz ∉ L!' : '❌ CHƯA MÂU THUẪN: xyⁱz vẫn ∈ L — hãy đổi số lần bơm i!'}
            </div>
            <div>Với <strong>i = ${ev.pumpI}</strong>: <code class="mono" style="font-size:14px">xy<sup>${ev.pumpI}</sup>z = ${esc(ev.pumped || 'ε')}</code></div>
            ${!ev.contradiction ? `<div class="mt-1 text-sm">💡 Gợi ý: thử kéo thanh trượt sang <strong>i = ${ev.recommendedI}</strong>!</div>` : ''}
          </div>`;

        appBridge.renderWalkthroughBox(wt, {
          title: `Chứng minh ${ev.preset.name} không chính quy`,
          subtitle: `p = ${ev.p}, i = ${ev.pumpI}`,
          steps: [
            { title: 'Bước 1 — Giả sử phản chứng L chính quy với độ dài bơm p', badge: `p = ${ev.p}`, body: `Chọn chuỗi $w = \\texttt{${ev.word}}$ (${ev.wordDesc}) thuộc $L$ có $|w| = ${ev.word.length} \\ge p$.` },
            { title: 'Bước 2 — Đối thủ tách w = xyz thỏa |xy| ≤ p và |y| ≥ 1', badge: `|y| = ${ev.y.length}`, tone: 'active', body: ev.explanation },
            { title: `Bước 3 — Bạn chọn i = ${ev.pumpI} để kiểm tra mâu thuẫn`, badge: ev.contradiction ? 'Mâu thuẫn ✓' : 'Thử i khác', tone: ev.contradiction ? 'ok' : 'warn', body: `Thu được $xy^{${ev.pumpI}}z = \\texttt{${ev.pumped || 'ε'}}$. ${ev.contradiction ? 'Chuỗi này **KHÔNG thuộc $L$** $\\implies$ mâu thuẫn $\\implies$ **$L$ KHÔNG chính quy (đpcm)!**' : `Chuỗi này vẫn thuộc $L$! Hãy thử **i = ${ev.recommendedI}** để phá vỡ điều kiện của $L$.`}` }
          ]
        });

      } else {
        $('fr-result-title').textContent = '📐 Mã hóa Ràng buộc Chính quy → Quy hoạch Nguyên (Regular → ILP)';
        const ilp = AE.regularToILP(state.ilpFA, state.horizon);
        vis.innerHTML = `
          <div class="mm-kpi-grid">
            <div class="mm-kpi"><div class="mm-kpi-label">Số bước thời gian T</div><div class="mm-kpi-val">${ilp.horizon}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Biến luồng f<sub>t,q,a,q'</sub></div><div class="mm-kpi-val">${ilp.numFlowVars}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Biến quyết định x<sub>t,a</sub></div><div class="mm-kpi-val">${ilp.numDecisionVars}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Khả thi?</div><div class="mm-kpi-val" style="color:${ilp.feasible?'var(--emerald)':'var(--rose)'}">${ilp.feasible ? '✓ Có nghiệm' : '✕ Vô nghiệm'}</div></div>
          </div>
          <div class="mm-svg-wrap mb-3">${AR.renderLayeredDAG(ilp, { height: 255 })}</div>
          <div class="fw-700 text-sm mb-1">Hệ Ràng buộc ILP sinh tự động (${ilp.constraints.length} phương trình):</div>
          <div class="mono text-sm" style="max-height:190px;overflow-y:auto;background:var(--bg-input);padding:8px 10px;border-radius:8px;border:1px solid var(--border)">
            ${ilp.constraints.map(c => `<div style="margin-bottom:3px"><span class="text-muted">[${esc(c.group)}]</span> <strong>${esc(c.expr)}</strong></div>`).join('')}
          </div>`;

        appBridge.renderWalkthroughBox(wt, {
          title: `Đồ thị Phân tầng T = ${ilp.horizon} bước → ILP`,
          subtitle: `${ilp.numFlowVars} biến luồng`,
          steps: [
            { title: 'Bước 1 — Trải DFA qua T + 1 tầng & Cắt tỉa', badge: `0..${ilp.horizon}`, tone: 'active', body: `Mỗi nút là cặp $(t, q)$ với $t \\in \\{0, \\dots, ${ilp.horizon}\\}$. Chỉ giữ lại các cung nằm trên đường đi hợp lệ từ $(0, ${ilp.dfa.start})$ tới tập trạng thái chấp nhận ở tầng $T = ${ilp.horizon}$.` },
            { title: 'Bước 2 — Bảo toàn luồng đơn vị (Unit Flow)', badge: '∑f = 1', body: `• Tầng nguồn $t = 0$: tổng luồng ra bằng $1$.\n• Mỗi nút trung gian $(t, q)$: tổng luồng vào = tổng luồng ra.\n• Tầng đích $t = ${ilp.horizon}$: tổng luồng vào các trạng thái chấp nhận bằng $1$.` },
            { title: 'Bước 3 — Liên kết biến quyết định x_{t,a}', badge: 'Linking', tone: 'ok', body: `Ở mỗi bước $t$, biến nhị phân chọn hành động $a$ bằng tổng luồng qua tất cả các cung mang nhãn $a$ ở tầng $t-1$: $x_{t,a} = \\sum_{(q,q')} f_{t-1, q, a, q'}$.` }
          ]
        });
      }
      appBridge.notifyContext();
    }

    appBridge.providers['fa-regex'] = () => ({
      badge: state.mode === 'gtg' ? `GTG FA→Regex • ${state.fa.name || 'FA'}` : (state.mode === 'pumping' ? `Pumping Lemma • ${state.pumpId}` : `Regular→ILP • T=${state.horizon}`),
      summary: `Lab 5 (${state.mode}): đang làm việc với ${state.mode === 'gtg' ? state.fa.name : (state.mode === 'pumping' ? state.pumpId : 'Regular->ILP T=' + state.horizon)}.`
    });

    render();
  }

  /* ========================================================================
     TAB 2: EXAM & SLIDE EXERCISE BANK + LIVE SIDE VISUALIZER
     ======================================================================== */
  function initExamTab() {
    if (!$('exam-list') || !EB || !Array.isArray(EB.QUESTIONS)) return;

    const sideViz = createSideVisualizer('exam');
    const savedExam = (loadUiState().exam && typeof loadUiState().exam === 'object') ? loadUiState().exam : {};
    const answers = appBridge.examAnswers;
    let currentSet = 'all';
    let currentTier = 'all'; // 'all' | 'basic' | 'advanced'
    let currentFilter = 'all';
    let searchQuery = '';
    let selectedId = EB.QUESTIONS[0]?.id || null;
    function persistExamState() {
      if (!uiBootDone) return;
      const listEl = $('exam-list');
      saveUiState({
        exam: {
          set: currentSet,
          tier: currentTier,
          filter: currentFilter,
          search: searchQuery,
          selectedId,
          listScrollTop: listEl ? Math.round(listEl.scrollTop) : 0
        }
      });
    }
    const HIDE_TITLES_KEY = 'hcmut_mm_hide_q_titles_v1';
    const REVEALED_TOPICS_KEY = 'hcmut_mm_revealed_title_topics_v1';
    const TOPIC_TITLE_LABELS = {
      'regex-lang': 'Regex & Ngôn ngữ',
      'fa-sim': 'FA & Truy vết',
      'nfa-dfa': 'NFA → DFA',
      'min-dfa': 'Tối tiểu hóa DFA',
      'fa-regex': 'FA → Regex / GTG',
      'discrete-1d': 'Sai phân 1D',
      'discrete-2d': 'Sai phân 2D / Markov',
      'ode-1d': 'ODE 1D',
      'ode-2d': 'Hệ ODE 2D',
      'advanced-all': 'Nâng cao'
    };
    function getTopicLabel(topicId) {
      if (!topicId) return '';
      if (TOPIC_TITLE_LABELS[topicId]) return TOPIC_TITLE_LABELS[topicId];
      const lesson = window.LectureCurriculum && Array.isArray(window.LectureCurriculum.LESSONS)
        ? window.LectureCurriculum.LESSONS.find(l => l.id === topicId)
        : null;
      return lesson ? (lesson.shortTitle || topicId) : topicId;
    }
    function loadRevealedTopics() {
      try {
        const arr = JSON.parse(localStorage.getItem(REVEALED_TOPICS_KEY) || '[]');
        return new Set(Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : []);
      } catch (_) { return new Set(); }
    }
    function saveRevealedTopics(set) {
      try { localStorage.setItem(REVEALED_TOPICS_KEY, JSON.stringify([...set])); } catch (_) {}
    }
    function isTitlesHidden() {
      try { return localStorage.getItem(HIDE_TITLES_KEY) !== '0'; } catch (_) { return true; }
    }
    function isQuestionTitleVisible(q) {
      if (!q) return !isTitlesHidden();
      if (!isTitlesHidden()) return true;
      return loadRevealedTopics().has(q.topic);
    }
    function setTitlesHidden(hide) {
      try { localStorage.setItem(HIDE_TITLES_KEY, hide ? '1' : '0'); } catch (_) {}
      if (hide) saveRevealedTopics(new Set());
      syncTitleToggleBtn();
      renderList();
      renderQuestion();
    }
    function getActiveTitleTopic() {
      if (currentFilter && currentFilter !== 'all' && currentFilter !== 'advanced-all') return currentFilter;
      const q = EB.QUESTIONS.find(x => x.id === selectedId);
      return q ? q.topic : '';
    }
    function isTopicRevealed(topicId) {
      if (!topicId) return !isTitlesHidden();
      return !isTitlesHidden() || loadRevealedTopics().has(topicId);
    }
    function toggleTopicTitles(topicId) {
      if (!topicId) return;
      if (topicId === 'advanced-all') {
        const advTopics = [...new Set(EB.QUESTIONS.filter(q => q.tier === 'advanced').map(q => q.topic).filter(Boolean))];
        const revealed = loadRevealedTopics();
        const allOpen = !isTitlesHidden() || advTopics.every(t => revealed.has(t));
        if (allOpen && isTitlesHidden()) {
          advTopics.forEach(t => revealed.delete(t));
          saveRevealedTopics(revealed);
        } else if (!isTitlesHidden()) {
          // Turn global hide on, keeping every topic EXCEPT advanced-all visible
          const keep = new Set(EB.QUESTIONS.map(q => q.topic).filter(t => t && !advTopics.includes(t)));
          try { localStorage.setItem(HIDE_TITLES_KEY, '1'); } catch (_) {}
          saveRevealedTopics(keep);
        } else {
          advTopics.forEach(t => revealed.add(t));
          saveRevealedTopics(revealed);
        }
      } else {
        const revealed = loadRevealedTopics();
        if (!isTitlesHidden()) {
          // Switch to per-topic mode with all OTHER topics still visible, hiding just this topic
          const keep = new Set(EB.QUESTIONS.map(q => q.topic).filter(t => t && t !== topicId));
          try { localStorage.setItem(HIDE_TITLES_KEY, '1'); } catch (_) {}
          saveRevealedTopics(keep);
        } else if (revealed.has(topicId)) {
          revealed.delete(topicId);
          saveRevealedTopics(revealed);
        } else {
          revealed.add(topicId);
          saveRevealedTopics(revealed);
        }
      }
      syncTitleToggleBtn();
      renderList();
      renderQuestion();
    }
    function syncTitleToggleBtn() {
      const btn = $('exam-hide-titles-btn');
      if (btn) {
        const hidden = isTitlesHidden();
        btn.classList.toggle('btn-amber', !hidden);
        btn.textContent = hidden ? '👁 Hiện tất cả tên' : '🙈 Ẩn tất cả tên';
        btn.title = hidden
          ? 'Hiện tên toàn bộ câu hỏi ở mọi chủ đề'
          : 'Che lại tên toàn bộ câu hỏi ở mọi chủ đề để tránh lộ định hướng giải';
      }
      const topicBtn = $('exam-topic-titles-btn');
      if (topicBtn) {
        const topicId = currentFilter === 'advanced-all' ? 'advanced-all' : getActiveTitleTopic();
        if (!topicId) {
          topicBtn.style.display = 'none';
        } else {
          topicBtn.style.display = '';
          const open = topicId === 'advanced-all'
            ? (!isTitlesHidden() || EB.QUESTIONS.filter(q => q.tier === 'advanced').every(q => loadRevealedTopics().has(q.topic)))
            : isTopicRevealed(topicId);
          const lbl = getTopicLabel(topicId);
          topicBtn.classList.toggle('btn-amber', open);
          topicBtn.textContent = open ? `🙈 Ẩn tên chủ đề: ${lbl}` : `👁 Mở tên chủ đề: ${lbl}`;
          topicBtn.title = open
            ? `Che lại tên của toàn bộ câu hỏi thuộc chủ đề ${lbl}`
            : `Mở tên cho toàn bộ câu hỏi thuộc cùng chủ đề ${lbl} chỉ bằng 1 lần bấm`;
          topicBtn.dataset.targetTopic = topicId;
        }
      }
    }
    const resetBtnEl = $('exam-reset-btn');
    if (resetBtnEl && resetBtnEl.parentElement && !$('exam-hide-titles-btn')) {
      const topicToggleBtn = document.createElement('button');
      topicToggleBtn.type = 'button';
      topicToggleBtn.id = 'exam-topic-titles-btn';
      topicToggleBtn.className = 'btn btn-sm';
      topicToggleBtn.addEventListener('click', () => {
        const t = topicToggleBtn.dataset.targetTopic || getActiveTitleTopic();
        if (t) toggleTopicTitles(t);
      });
      resetBtnEl.parentElement.insertBefore(topicToggleBtn, resetBtnEl);

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.id = 'exam-hide-titles-btn';
      toggleBtn.className = 'btn btn-sm';
      toggleBtn.addEventListener('click', () => setTitlesHidden(!isTitlesHidden()));
      resetBtnEl.parentElement.insertBefore(toggleBtn, resetBtnEl);
      syncTitleToggleBtn();
    }

    const basicCount = EB.QUESTIONS.filter(q => q.tier !== 'advanced').length;
    const advCount = EB.QUESTIONS.filter(q => q.tier === 'advanced').length;
    const allFilterBtn = document.querySelector('[data-exam-filter="all"]');
    if (allFilterBtn) allFilterBtn.textContent = `Tất cả (${EB.QUESTIONS.length} câu)`;
    const tierAllBtn = document.querySelector('[data-exam-tier="all"]');
    const tierBasicBtn = document.querySelector('[data-exam-tier="basic"]');
    const tierAdvBtn = document.querySelector('[data-exam-tier="advanced"]');
    if (tierAllBtn) tierAllBtn.textContent = `Tất cả (${EB.QUESTIONS.length})`;
    if (tierBasicBtn) tierBasicBtn.textContent = `📘 Cơ bản (${basicCount})`;
    if (tierAdvBtn) tierAdvBtn.textContent = `🌟 Nâng cao (${advCount})`;

    const setSel = $('exam-set-select');
    if (setSel && Array.isArray(EB.EXAM_SETS)) {
      setSel.innerHTML = EB.EXAM_SETS.map(s => {
        const cnt = s.id === 'all' ? EB.QUESTIONS.length : EB.QUESTIONS.filter(q => q.examSet === s.id).length;
        return `<option value="${s.id}">${esc(s.name)} (${cnt} câu)</option>`;
      }).join('');
      if (savedExam.set && EB.EXAM_SETS.some(s => s.id === savedExam.set)) {
        currentSet = savedExam.set;
        setSel.value = currentSet;
      }
      setSel.addEventListener('change', () => {
        currentSet = setSel.value;
        renderList(); renderQuestion();
        persistExamState();
      });
    }
    if (['all', 'basic', 'advanced'].includes(savedExam.tier)) {
      currentTier = savedExam.tier;
      document.querySelectorAll('[data-exam-tier]').forEach(b => b.classList.toggle('btn-primary', b.dataset.examTier === currentTier));
    }
    if (typeof savedExam.filter === 'string') {
      const fBtn = savedExam.filter === 'advanced-all'
        ? document.querySelector('[data-exam-filter="advanced-all"]')
        : document.querySelector(`[data-exam-filter="${savedExam.filter}"]`);
      if (fBtn) {
        currentFilter = savedExam.filter;
        document.querySelectorAll('[data-exam-filter]').forEach(b => b.classList.toggle('active', b === fBtn));
      }
    }
    if (typeof savedExam.search === 'string' && savedExam.search) {
      searchQuery = savedExam.search;
      const sInput = $('exam-search-input');
      if (sInput) sInput.value = searchQuery;
    }
    if (savedExam.selectedId && EB.QUESTIONS.some(q => q.id === savedExam.selectedId)) {
      selectedId = savedExam.selectedId;
    }

    $('exam-search-input')?.addEventListener('input', (e) => {
      searchQuery = (e.target.value || '').trim().toLowerCase();
      renderList(); renderQuestion();
      persistExamState();
    });

    $('exam-reset-btn')?.addEventListener('click', () => {
      Object.keys(answers).forEach(k => delete answers[k]);
      appBridge.notifyExamAnswers();
    });

    function getFiltered() {
      return EB.QUESTIONS.filter(q => {
        const isAdv = q.tier === 'advanced';
        if (currentTier === 'basic' && isAdv) return false;
        if (currentTier === 'advanced' && !isAdv) return false;
        if (currentSet !== 'all' && q.examSet !== currentSet) return false;
        if (currentFilter === 'advanced-all') {
          if (!isAdv) return false;
        } else if (currentFilter !== 'all' && q.topic !== currentFilter) {
          return false;
        }
        if (searchQuery) {
          const hay = `${q.id} ${q.source} ${q.title} ${q.question} ${(q.options || []).join(' ')}`.toLowerCase();
          if (!hay.includes(searchQuery)) return false;
        }
        return true;
      });
    }

    function updateScore() {
      const list = getFiltered();
      const done = Object.keys(answers).length;
      const right = EB.QUESTIONS.filter(q => answers[q.id] === q.answer).length;
      const el = $('exam-score-badge');
      if (el) el.textContent = `Điểm: ${right}/${done} · Đang lọc: ${list.length}/${EB.QUESTIONS.length} câu`;
    }

    function renderList() {
      const list = getFiltered();
      updateScore();
      if (list.length === 0) {
        $('exam-list').innerHTML = `<div class="text-muted" style="padding:18px;text-align:center">Không tìm thấy câu hỏi phù hợp bộ lọc hiện tại.</div>`;
        return;
      }
      if (!list.find(q => q.id === selectedId)) selectedId = list[0].id;

      $('exam-list').innerHTML = list.map((q, i) => {
        const chosen = answers[q.id];
        const stCls = chosen !== undefined ? (chosen === q.answer ? ' answered-correct' : ' answered-wrong') : '';
        const isFlagged = !!(window.ExamFlags && window.ExamFlags.has(q.id));
        const isAdv = q.tier === 'advanced';
        const cleanSrc = isAdv ? String(q.source || '').replace(/^🌟\s*Nâng cao\s*·\s*/i, '') : q.source;
        return `
          <div class="exam-list-item ${q.id === selectedId ? 'selected' : ''}${stCls}" data-qid="${q.id}">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <div class="flex flex-wrap items-center gap-1">
                ${isAdv ? '<span class="badge badge-amber">🌟 Nâng cao</span>' : ''}
                <span class="badge badge-cyan">${esc(cleanSrc)}</span>
              </div>
              <div class="flex items-center gap-1">
                ${isFlagged ? '<span class="badge badge-amber" title="Đã lưu vào Kho lưu trữ">🚩</span>' : ''}
                ${chosen !== undefined ? (chosen === q.answer ? '<span class="badge badge-emerald">✓ Đúng</span>' : '<span class="badge badge-rose">✕ Sai</span>') : ''}
              </div>
            </div>
            <div class="fw-700" style="font-size:13px">${isQuestionTitleVisible(q)
              ? `${i + 1}. ${GT.formatInlineMarkdown(q.title)}`
              : `Câu ${i + 1} <span class="text-muted" style="font-weight:500;font-size:11.5px">· đã ẩn tên</span>`}</div>
          </div>`;
      }).join('');

      $('exam-list').querySelectorAll('[data-qid]').forEach(el => {
        el.addEventListener('click', () => {
          selectedId = el.dataset.qid;
          renderList(); renderQuestion();
        });
      });
    }

    function renderQuestion() {
      const q = EB.QUESTIONS.find(x => x.id === selectedId);
      if (!q) return;
      const chosen = answers[q.id];
      const letters = ['A', 'B', 'C', 'D', 'E'];
      const inlineSvg = q.inlineFA ? `<div class="exam-inline-svg">${AR.renderFA(resolveFA(q.inlineFA), { height: 225 })}</div>` : '';

      const flagEntry = (window.ExamFlags && window.ExamFlags.get(q.id)) || null;
      const isArchived = !!flagEntry;
      const filtered = getFiltered();
      const curIdx = filtered.findIndex(x => x.id === q.id);
      const isAdv = q.tier === 'advanced';
      const cleanSrcCard = isAdv ? String(q.source || '').replace(/^🌟\s*Nâng cao\s*·\s*/i, '') : q.source;
      const advLessonObj = isAdv && window.LectureCurriculum && Array.isArray(window.LectureCurriculum.LESSONS)
        ? window.LectureCurriculum.LESSONS.find(l => l.id === q.topic)
        : null;

      const qTitleVisible = isQuestionTitleVisible(q);
      const qTopicLabel = getTopicLabel(q.topic);
      const qTopicCount = q.topic ? EB.QUESTIONS.filter(x => x.topic === q.topic).length : 0;

      $('exam-question-card').innerHTML = `
        <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
          <div class="flex flex-wrap items-center gap-2">
            ${isAdv ? '<span class="badge badge-amber">🌟 Nâng cao • Giáo trình</span>' : '<span class="badge badge-emerald">📘 Cơ bản • Trọng tâm thi</span>'}
            <span class="badge badge-violet">${esc(cleanSrcCard)}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${q.topic ? `<button type="button" class="btn btn-sm ${qTitleVisible ? 'btn-amber' : ''}" id="exam-toggle-topic-title-btn" title="${qTitleVisible ? `Ẩn tên cho toàn bộ ${qTopicCount} câu cùng chủ đề ${qTopicLabel}` : `Mở tên 1 lần cho toàn bộ ${qTopicCount} câu cùng chủ đề ${qTopicLabel}`}">${qTitleVisible ? `🙈 Ẩn tên chủ đề (${esc(qTopicLabel)})` : `👁 Mở tên chủ đề (${esc(qTopicLabel)} · ${qTopicCount} câu)`}</button>` : ''}
            <button type="button" class="btn btn-sm ${isTitlesHidden() ? '' : 'btn-amber'}" id="exam-toggle-title-btn" title="${isTitlesHidden() ? 'Hiện tên toàn bộ câu hỏi ở mọi chủ đề' : 'Che lại tên toàn bộ câu hỏi ở mọi chủ đề'}">${isTitlesHidden() ? '👁 Hiện tất cả' : '🙈 Ẩn tất cả'}</button>
            <button type="button" class="btn btn-sm exam-flag-btn ${isArchived ? 'is-flagged' : ''}" id="exam-flag-toggle-btn" title="${isArchived ? 'Gỡ khỏi Kho lưu trữ câu cần lưu ý' : 'Đánh dấu lưu ý & đưa vào Kho lưu trữ để ôn lại'}">${isArchived ? '🚩 Đã lưu (Archive)' : '⚐ Đánh dấu lưu ý'}</button>
            ${isAdv && q.topic ? `<button type="button" class="btn btn-sm btn-primary" id="exam-open-adv-lecture-btn">🎓 Mở Bài giảng ${esc(advLessonObj ? advLessonObj.shortTitle : 'Nâng cao')}</button>` : ''}
            ${q.vizConfig ? '<button class="btn btn-sm btn-emerald" id="exam-sync-viz-btn">🔄 Đồng bộ lại mô phỏng bên phải</button>' : ''}
          </div>
        </div>
        ${isArchived ? `<div class="exam-flag-note-wrap mb-2"><input type="text" class="exam-flag-note-input" id="exam-flag-note-input" value="${esc(flagEntry.note || '')}" placeholder="📝 Ghi chú cá nhân cho câu này (tự lưu vào Kho lưu trữ)..."></div>` : ''}
        ${qTitleVisible ? `<h3 style="font-size:15.5px;margin-bottom:10px">${GT.formatInlineMarkdown(q.title)}</h3>` : ''}
        <div style="margin-bottom:10px;line-height:1.65">${GT.formatMarkdown(q.question)}</div>
        ${inlineSvg}
        <div>
          ${(q.options || []).map((ch, idx) => {
            let cls = '';
            if (chosen !== undefined) {
              if (idx === q.answer) cls = 'correct';
              else if (idx === chosen) cls = 'wrong';
            }
            return `
              <button class="choice-btn ${cls}" data-choice="${idx}">
                <span class="choice-letter">${letters[idx] || idx}</span>
                <span>${GT.formatInlineMarkdown(ch)}</span>
              </button>`;
          }).join('')}
        </div>
        ${chosen !== undefined ? `
          <div class="explanation-box">
            <strong>${chosen === q.answer ? '✅ Chính xác!' : '❌ Chưa đúng — Đáp án đúng là ' + letters[q.answer]}</strong>
            <div class="mt-2">${GT.formatMarkdown(q.explanation)}</div>
          </div>
        ` : `<div class="text-muted text-sm mt-2">💡 Mẹo: Hãy xem cửa sổ mô phỏng trực quan ngay bên phải để tự kiểm chứng trước khi chọn đáp án!</div>`}
        ${filtered.length > 0 ? `
          <div class="flex flex-wrap items-center justify-between gap-2 mt-4" style="padding-top:12px;border-top:1px solid var(--border)">
            <button type="button" class="btn btn-sm" id="exam-prev-btn" ${curIdx <= 0 ? 'disabled' : ''}>← Câu trước</button>
            <span class="text-sm text-muted">Câu <strong>${curIdx + 1}</strong> / ${filtered.length}</span>
            <button type="button" class="btn btn-sm btn-primary" id="exam-next-btn" ${curIdx < 0 || curIdx >= filtered.length - 1 ? 'disabled' : ''}>Câu tiếp →</button>
          </div>` : ''}
      `;

      $('exam-question-card').querySelectorAll('[data-choice]').forEach(btn => {
        btn.addEventListener('click', () => {
          answers[q.id] = parseInt(btn.dataset.choice, 10);
          appBridge.notifyExamAnswers();
        });
      });

      const goExamOffset = (delta) => {
        const nextIdx = curIdx + delta;
        if (nextIdx < 0 || nextIdx >= filtered.length) return;
        selectedId = filtered[nextIdx].id;
        renderList();
        renderQuestion();
        $('exam-list')?.querySelector(`[data-qid="${selectedId}"]`)?.scrollIntoView({ block: 'nearest' });
        $('exam-question-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      $('exam-prev-btn')?.addEventListener('click', () => goExamOffset(-1));
      $('exam-next-btn')?.addEventListener('click', () => goExamOffset(1));
      $('exam-toggle-topic-title-btn')?.addEventListener('click', () => {
        if (q.topic) toggleTopicTitles(q.topic);
      });
      $('exam-toggle-title-btn')?.addEventListener('click', () => {
        setTitlesHidden(!isTitlesHidden());
      });
      $('exam-flag-toggle-btn')?.addEventListener('click', () => {
        if (!window.ExamFlags) return;
        window.ExamFlags.toggle(q, 'quiz');
        renderList(); renderQuestion();
      });
      $('exam-flag-note-input')?.addEventListener('input', (e) => {
        if (window.ExamFlags) window.ExamFlags.setNote(q.id, e.target.value);
      });
      $('exam-sync-viz-btn')?.addEventListener('click', () => {
        if (sideViz && q.vizConfig) sideViz.loadConfig({ ...q.vizConfig, title: 'Mô phỏng: ' + q.source });
      });
      $('exam-open-adv-lecture-btn')?.addEventListener('click', () => {
        if (appBridge.openLecture && q.topic) appBridge.openLecture(q.topic, 0, 'lesson');
      });

      if (sideViz && q.vizConfig) {
        sideViz.loadConfig({ ...q.vizConfig, title: 'Mô phỏng: ' + q.source });
      }
      syncTitleToggleBtn();
      persistExamState();
      appBridge.notifyContext();
    }

    appBridge.providers['exam'] = () => {
      const q = EB.QUESTIONS.find(x => x.id === selectedId);
      const chosen = q ? answers[q.id] : undefined;
      if (!q) return { contextId: 'exam:none', badge: 'Ngân hàng Đề CO2011', summary: 'Đang xem Tab 2.' };
      const letters = ['A', 'B', 'C', 'D', 'E'];
      const filtered = getFiltered();
      const idx = filtered.findIndex(x => x.id === q.id);
      const posTxt = idx >= 0 ? `Câu ${idx + 1}/${filtered.length}` : q.id;
      const cleanSrc = String(q.source || '').replace(/^🌟\s*Nâng cao\s*·\s*/i, '');
      const titleHidden = !isQuestionTitleVisible(q);
      const optsBlock = Array.isArray(q.options) && q.options.length
        ? `\nCác phương án:\n${q.options.map((o, i) => `${letters[i]}. ${o}`).join('\n')}`
        : '';
      const faObj = q.inlineFA ? resolveFA(q.inlineFA) : (q.vizConfig?.fa ? resolveFA(q.vizConfig.fa) : null);
      const faBlock = faObj && faObj.states
        ? `\nĐịnh nghĩa Automaton kèm câu hỏi (${faObj.name || 'FA'}): Q={${faObj.states.join(',')}}, Σ={${(faObj.alphabet || []).join(',')}}, q₀=${faObj.start}, F={${(faObj.accept || []).join(',')}}, δ=[${(faObj.transitions || []).map(t => `${t.from}-${t.symbol}→${t.to}`).join(', ')}]`
        : '';
      const ansState = chosen === undefined
        ? `Chưa chọn đáp án (chỉ gợi ý từng bước nếu người dùng xin gợi ý, đừng vội lộ đáp án!).`
        : `Đã chọn ${letters[chosen]} (${q.options?.[chosen] ?? ''}) — ${chosen === q.answer ? 'ĐÚNG' : 'SAI'}.\nĐáp án đúng: ${letters[q.answer]} (${q.options?.[q.answer] ?? ''}).\nLời giải tham khảo:\n${q.explanation || ''}`;
      return {
        contextId: `exam:${q.id}`,
        badge: `Đề thi (${posTxt}) • ${cleanSrc}`,
        summary: `[TAB 2 — ĐỀ THI & SLIDE ĐANG HIỂN THỊ]\nMã câu hỏi: ${q.id} (${posTxt}, Chủ đề: ${q.topic || ''}, Nhóm: ${q.tier === 'advanced' ? 'Nâng cao' : 'Cơ bản'})\nNguồn: ${cleanSrc}\nTiêu đề câu hỏi: ${q.title}${titleHidden ? ' [ĐANG ẨN TRÊN MÀN HÌNH để tránh lộ hướng giải — đừng nhắc tiêu đề trừ khi sinh viên hỏi!]' : ''}\nĐề bài: ${q.question}${optsBlock}${faBlock}\nTrạng thái người dùng: ${ansState}\nMô phỏng bên phải: ${sideViz ? sideViz.getContextSummary() : '(không có)'}`
      };
    };

    document.querySelectorAll('[data-exam-tier]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentTier = btn.dataset.examTier;
        document.querySelectorAll('[data-exam-tier]').forEach(b => b.classList.toggle('btn-primary', b === btn));
        renderList(); renderQuestion();
      });
    });

    document.querySelectorAll('[data-exam-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentFilter = btn.dataset.examFilter;
        document.querySelectorAll('[data-exam-filter]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderList(); renderQuestion();
      });
    });

    appBridge.onExamAnswersChanged.push(() => {
      updateScore(); renderList();
      if (appBridge.activeMainTab === 'exam') renderQuestion();
    });
    if (window.ExamFlags && window.ExamFlags.onChanged) {
      window.ExamFlags.onChanged(() => {
        renderList();
        if (appBridge.activeMainTab === 'exam') renderQuestion();
      });
    }

    appBridge.openExamQuestion = (qid) => {
      currentSet = 'all'; currentTier = 'all'; currentFilter = 'all'; searchQuery = '';
      if (setSel) setSel.value = 'all';
      if ($('exam-search-input')) $('exam-search-input').value = '';
      document.querySelectorAll('[data-exam-tier]').forEach(b => b.classList.toggle('btn-primary', b.dataset.examTier === 'all'));
      document.querySelectorAll('[data-exam-filter]').forEach(b => b.classList.toggle('active', b.dataset.examFilter === 'all'));
      selectedId = qid;
      if (appBridge.closeTheoryDrawer) appBridge.closeTheoryDrawer();
      if (appBridge.switchMainTab) appBridge.switchMainTab('exam');
      renderList(); renderQuestion();
      $('exam-list')?.querySelector(`[data-qid="${qid}"]`)?.scrollIntoView({ block: 'nearest' });
    };

    appBridge.openExamTopic = (topic) => {
      currentSet = 'all'; searchQuery = '';
      if (setSel) setSel.value = 'all';
      if ($('exam-search-input')) $('exam-search-input').value = '';
      const isAdvTopic = typeof topic === 'string' && (topic === 'advanced-all' || topic.startsWith('adv-'));
      if (isAdvTopic) {
        currentTier = 'advanced';
        currentFilter = topic;
        document.querySelectorAll('[data-exam-tier]').forEach(b => b.classList.toggle('btn-primary', b.dataset.examTier === 'advanced'));
        document.querySelectorAll('[data-exam-filter]').forEach(b => b.classList.toggle('active', b.dataset.examFilter === 'advanced-all'));
      } else {
        currentTier = 'all';
        document.querySelectorAll('[data-exam-tier]').forEach(b => b.classList.toggle('btn-primary', b.dataset.examTier === 'all'));
        const valid = document.querySelector(`[data-exam-filter="${topic}"]`) ? topic : 'all';
        currentFilter = valid;
        document.querySelectorAll('[data-exam-filter]').forEach(b => b.classList.toggle('active', b.dataset.examFilter === valid));
      }
      if (appBridge.closeTheoryDrawer) appBridge.closeTheoryDrawer();
      if (appBridge.switchMainTab) appBridge.switchMainTab('exam');
      renderList(); renderQuestion();
    };

    updateScore(); renderList(); renderQuestion();
    if (Number.isFinite(savedExam.listScrollTop) && savedExam.listScrollTop > 0) {
      requestAnimationFrame(() => {
        const listEl = $('exam-list');
        if (listEl) listEl.scrollTop = savedExam.listScrollTop;
      });
    }
    let examListScrollTimer = null;
    $('exam-list')?.addEventListener('scroll', () => {
      clearTimeout(examListScrollTimer);
      examListScrollTimer = setTimeout(persistExamState, 150);
    }, { passive: true });
    window.addEventListener('pagehide', persistExamState);
  }

  /* ========================================================================
     TAB 3: GEMINI AI TUTOR + LIVE SYNCHRONIZED SIDE VISUALIZER
     ======================================================================== */
  function initGeminiTab() {
    if (!$('ai-chat-messages')) return;

    const sideViz = createSideVisualizer('ai');
    appBridge.tab3SideViz = sideViz;
    const history = GT.loadChatHistory('tab3');
    let isBusy = false;

    appBridge.providers['gemini'] = () => {
      const info = sideViz ? sideViz.getContextInfo() : { badge: 'Gia sư Gemini AI', summary: 'Đang ở Tab 3.' };
      return {
        badge: info.badge,
        summary: `Tab 3 (Gia sư Gemini AI + Mô phỏng song song).\n[CỬA SỔ MÔ PHỎNG BÊN PHẢI]\n${info.summary}`
      };
    };

    const tab3CtxLabel = $('ai-tab3-ctx-label');
    function updateTab3ContextBar() {
      if (!tab3CtxLabel) return;
      const ctx = appBridge.getActiveContext();
      tab3CtxLabel.textContent = '📍 ' + ctx.badge;
      tab3CtxLabel.title = ctx.badge;
    }
    appBridge.onContextChanged.push(() => {
      if (appBridge.activeMainTab === 'gemini') updateTab3ContextBar();
    });

    const keyInput = $('gemini-api-key');
    const modelSel = $('gemini-model-select');
    if (keyInput) keyInput.value = GT.getSavedKey();

    function populateModelSelect() {
      if (!modelSel) return;
      const models = GT.getModelOptions ? GT.getModelOptions() : [];
      const cur = GT.getSavedModel();
      modelSel.innerHTML = models.map(m =>
        `<option value="${esc(m.id)}">${esc(m.id)}${m.id === (GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite') ? ' (Khuyên dùng)' : ''}</option>`
      ).join('');
      if (![...modelSel.options].some(o => o.value === cur)) {
        const opt = document.createElement('option');
        opt.value = cur; opt.textContent = cur;
        modelSel.prepend(opt);
      }
      modelSel.value = cur;
    }
    populateModelSelect();

    function setStatus(msg, color) {
      const el = $('gemini-status-msg');
      if (!el) return;
      el.textContent = msg;
      el.style.color = color === 'emerald' ? 'var(--emerald)' : (color === 'rose' ? 'var(--rose)' : (color === 'amber' ? 'var(--amber)' : 'var(--cyan)'));
    }

    async function refreshModelList(showFeedback = true) {
      const key = keyInput.value.trim() || GT.getSavedKey();
      if (!key) { if (showFeedback) setStatus('Vui lòng nhập Gemini API Key trước khi tải DS Model!', 'rose'); return; }
      try {
        const models = await GT.listAvailableModels(key);
        if (models.length > 0 && modelSel) {
          const prev = GT.getSavedModel();
          if (models.some(m => m.id === prev)) GT.saveModel(prev);
          else if (models.some(m => m.id === (GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite'))) GT.saveModel(GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite');
          else GT.saveModel(models[0].id);
          populateModelSelect();
          appBridge.notifyKeyChanged();
          if (showFeedback) setStatus(`✓ Đã tải ${models.length} model khả dụng (đồng bộ cả Tab 4 & Drawer; đang chọn: ${modelSel.value}).`, 'emerald');
        }
      } catch (err) {
        if (showFeedback) setStatus('✕ Không thể tải DS Model: ' + err.message, 'rose');
      }
    }

    $('gemini-fetch-models-btn')?.addEventListener('click', () => refreshModelList(true));
    $('gemini-save-key-btn')?.addEventListener('click', () => {
      GT.saveKey(keyInput.value); GT.saveModel(modelSel.value);
      appBridge.notifyKeyChanged();
      setStatus('Đã lưu API Key cục bộ trong localStorage trình duyệt.', 'emerald');
    });
    $('gemini-clear-key-btn')?.addEventListener('click', () => {
      keyInput.value = ''; GT.saveKey('');
      appBridge.notifyKeyChanged();
      setStatus('Đã xóa API Key khỏi trình duyệt.', 'amber');
    });
    modelSel?.addEventListener('change', () => { GT.saveModel(modelSel.value); appBridge.notifyKeyChanged(); });

    appBridge.onKeyChanged.push(() => {
      if (keyInput) keyInput.value = GT.getSavedKey();
      populateModelSelect();
    });

    $('gemini-test-btn')?.addEventListener('click', async () => {
      const key = keyInput.value.trim();
      if (!key) { setStatus('Vui lòng nhập Gemini API Key trước khi kiểm tra!', 'rose'); return; }
      GT.saveKey(key); GT.saveModel(modelSel.value);
      setStatus('Đang kiểm tra kết nối Gemini API...', 'cyan');
      try {
        const res = await GT.callGemini({
          apiKey: key, model: modelSel.value, history: [],
          userMessage: 'Chào bạn, hãy trả lời đúng 1 câu: "Kết nối Gia sư Math Modelling thành công!"',
          simContext: '',
          onStatus: (msg) => setStatus(msg.replace(/`/g, ''), 'amber'),
          onModelSwitched: ({ from, to, reason }) => {
            populateModelSelect();
            appBridge.notifyKeyChanged();
            setStatus(`⚠️ Model ${from} ${reason} — đã tự động chuyển sang ${to}!`, 'amber');
          }
        });
        setStatus(res.switchedFrom
          ? `⚠️ ${res.switchedFrom} ${res.switchReason || 'đang quá tải'} — đã tự động chuyển & lưu chọn sang ${res.usedModel}!`
          : `✓ Kết nối Gemini thành công với model ${res.usedModel}!`, res.switchedFrom ? 'amber' : 'emerald');
      } catch (err) {
        setStatus('✕ Lỗi kết nối: ' + err.message + ' — Thử bấm "🔄 DS Model".', 'rose');
      }
    });

    /* ----------------------------------------------------------------------
       Shared Multimodal Attachment Helper (Images, PDFs, Text/Code Files)
       ---------------------------------------------------------------------- */
    function renderAttachmentsHTML(attachments) {
      if (!Array.isArray(attachments) || attachments.length === 0) return '';
      return `<div class="ai-msg-attachments">${attachments.map(a => {
        if (a.previewUrl) {
          return `<img class="ai-msg-thumb" src="${a.previewUrl}" alt="${esc(a.name)}" title="${esc(a.name)}">`;
        }
        const icon = a.isImage || (a.mimeType || '').startsWith('image/') ? '🖼' : ((a.mimeType || '') === 'application/pdf' ? '📄' : '📎');
        const sz = (a.size && GT.formatFileSize) ? ` (${GT.formatFileSize(a.size)})` : '';
        return `<span class="ai-msg-file-pill">${icon} <span>${esc(a.name)}${esc(sz)}</span></span>`;
      }).join('')}</div>`;
    }

    function createAttachmentController({ previewEl, fileInputEl, attachBtnEl, dropZoneEl, pasteTargetEl, onError }) {
      const items = [];
      const MAX_FILES = 5;

      function renderPreview() {
        if (!previewEl) return;
        if (items.length === 0) {
          previewEl.style.display = 'none';
          previewEl.innerHTML = '';
          return;
        }
        previewEl.style.display = 'flex';
        previewEl.innerHTML = items.map(a => `
          <div class="ai-attach-chip" title="${esc(a.name)}">
            ${a.previewUrl ? `<img class="ai-attach-thumb" src="${a.previewUrl}" alt="">` : `<span>${a.mimeType === 'application/pdf' ? '📄' : '📝'}</span>`}
            <span class="ai-attach-name">${esc(a.name)}</span>
            <button type="button" class="ai-attach-remove" data-rm-att="${esc(a.id)}" title="Bỏ tệp">×</button>
          </div>
        `).join('');
        previewEl.querySelectorAll('[data-rm-att]').forEach(b => {
          b.addEventListener('click', () => {
            const idx = items.findIndex(x => x.id === b.dataset.rmAtt);
            if (idx >= 0) { items.splice(idx, 1); renderPreview(); }
          });
        });
      }

      async function addFiles(fileList) {
        if (!GT || !GT.readAttachmentFile) return;
        for (const f of Array.from(fileList || [])) {
          if (items.length >= MAX_FILES) {
            if (onError) onError(`Tối đa ${MAX_FILES} tệp mỗi lượt hỏi.`);
            break;
          }
          try {
            const att = await GT.readAttachmentFile(f);
            items.push(att);
          } catch (err) {
            if (onError) onError(err.message || 'Không đọc được tệp.');
          }
        }
        renderPreview();
      }

      attachBtnEl?.addEventListener('click', () => fileInputEl?.click());
      fileInputEl?.addEventListener('change', (e) => {
        const picked = Array.from(e.target.files || []);
        e.target.value = '';
        if (picked.length) addFiles(picked);
      });
      pasteTargetEl?.addEventListener('paste', (e) => {
        const clipItems = e.clipboardData?.items;
        if (!clipItems) return;
        const files = [];
        for (const ci of clipItems) {
          if (ci.kind === 'file') {
            const f = ci.getAsFile();
            if (f) {
              const ext = (f.type || '').split('/')[1] || 'png';
              const renamed = f.name ? f : new File([f], `anh_dan_${Date.now()}.${ext}`, { type: f.type || 'image/png' });
              files.push(renamed);
            }
          }
        }
        if (files.length > 0) {
          e.preventDefault();
          addFiles(files);
        }
      });
      if (dropZoneEl) {
        const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
        dropZoneEl.addEventListener('dragenter', (e) => { stop(e); dropZoneEl.classList.add('ai-drop-active'); });
        dropZoneEl.addEventListener('dragover', (e) => { stop(e); dropZoneEl.classList.add('ai-drop-active'); });
        dropZoneEl.addEventListener('dragleave', (e) => {
          if (!dropZoneEl.contains(e.relatedTarget)) dropZoneEl.classList.remove('ai-drop-active');
        });
        dropZoneEl.addEventListener('drop', (e) => {
          stop(e);
          dropZoneEl.classList.remove('ai-drop-active');
          if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
        });
      }

      return {
        getAll: () => [...items],
        take: () => { const copy = [...items]; items.length = 0; renderPreview(); return copy; },
        addFiles,
        hasItems: () => items.length > 0
      };
    }

    function appendMessage(role, text, action = null, autoLoadViz = true, studyLinks = null, attachments = null) {
      const box = $('ai-chat-messages');
      const div = document.createElement('div');
      div.className = 'msg ' + (role === 'user' ? 'msg-user' : 'msg-ai');
      div.innerHTML = (role === 'user' ? renderAttachmentsHTML(attachments) : '') +
        (role === 'user' ? esc(text).replace(/\n/g, '<br>') : GT.formatMarkdown(text));

      if (action && sideViz) {
        const card = document.createElement('div');
        card.className = 'sim-trigger-card';
        card.innerHTML = `
          <div><strong>⚡ Mô phỏng kèm theo:</strong> ${esc(action.title || action.mode)}</div>
          <button class="btn btn-sm btn-emerald">▶ Mở bên phải</button>
        `;
        card.querySelector('button').addEventListener('click', () => sideViz.loadConfig(action));
        div.appendChild(card);
        if (autoLoadViz) sideViz.loadConfig(action);
      }

      if (role !== 'user' && Array.isArray(studyLinks) && studyLinks.length > 0) {
        const slEl = appBridge.buildStudyLinksElement(studyLinks);
        if (slEl) div.appendChild(slEl);
      }

      box.appendChild(div);
      box.scrollTop = box.scrollHeight;
    }

    const TAB3_WELCOME =
      `Xin chào! Mình là **Gia sư Gemini Mô hình hóa Toán học (CO2011 — HK261)**.\n\n` +
      `• Bạn có thể **hỏi bất kỳ chủ đề nào** trong 2 học phần thi cuối kỳ: **Automata & Ngôn ngữ Hình thức** (Regex, DFA/NFA, MinDFA \`cl_k\`, GTG, Pumping Lemma, ILP) và **Hệ Động lực** (Sai phân 1D/Cobweb/Chaos, Markov/SIR, ODE 1D/Euler/RK4, ODE 2D/Jacobian).\n` +
      `• Bấm một nút gợi ý ở trên để mình **ra câu hỏi quiz chuẩn đề thi HCMUT** kèm tự động cập nhật mô phỏng ở cửa sổ bên phải!\n` +
      `• 💾 Lịch sử trò chuyện được **tự động lưu cục bộ**, tải lại trang vẫn giữ nguyên.\n\n` +
      `*(Dán **Gemini API Key** ở thanh trên để dùng Gemini thật, hoặc bấm ngay các nút gợi ý bằng Chế độ Demo!)*`;

    if (history.length > 0) {
      let lastAction = null;
      history.forEach(msg => {
        appendMessage(msg.role === 'user' ? 'user' : 'ai', msg.text, msg.action || null, false, msg.studyLinks || null, msg.attachmentsMeta || null);
        if (msg.action) lastAction = msg.action;
      });
      if (lastAction && sideViz) sideViz.loadConfig(lastAction);
    } else {
      appendMessage('ai', TAB3_WELCOME);
    }

    const tab3Att = createAttachmentController({
      previewEl: $('ai-attach-preview'),
      fileInputEl: $('ai-file-input'),
      attachBtnEl: $('ai-attach-btn'),
      dropZoneEl: $('tab-gemini')?.querySelector('.card'),
      pasteTargetEl: $('ai-user-input'),
      onError: (msg) => setStatus('⚠ ' + msg, 'amber')
    });

    async function sendPrompt(promptText) {
      const rawText = (promptText !== undefined ? promptText : $('ai-user-input').value).trim();
      const pendingAtts = promptText !== undefined ? [] : tab3Att.take();
      if ((!rawText && pendingAtts.length === 0) || isBusy) return;
      const text = rawText || 'Hãy đọc và giải thích chi tiết hình ảnh / tệp đính kèm này.';
      const attMeta = pendingAtts.map(a => ({ name: a.name, mimeType: a.mimeType, kind: a.kind, size: a.size, isImage: a.isImage }));

      if (promptText === undefined) $('ai-user-input').value = '';
      appendMessage('user', text, null, false, null, pendingAtts);

      const apiKey = keyInput?.value.trim() || GT.getSavedKey();
      const model = modelSel?.value || 'gemini-3.5-flash-lite';
      const simContext = appBridge.getActiveContext().summary;

      isBusy = true;
      $('ai-send-btn').disabled = true;
      const thinking = document.createElement('div');
      thinking.className = 'msg msg-ai';
      thinking.innerHTML = `<span class="text-muted">⏳ Gia sư Gemini đang phân tích${pendingAtts.length ? ' tệp/ảnh đính kèm' : ''} &amp; đồng bộ mô phỏng...</span>`;
      $('ai-chat-messages').appendChild(thinking);
      $('ai-chat-messages').scrollTop = $('ai-chat-messages').scrollHeight;

      try {
        let reply;
        if (!apiKey) {
          await new Promise(r => setTimeout(r, 380));
          reply = GT.getDemoResponse(text, simContext, pendingAtts);
          reply.rawText = reply.cleanText;
        } else {
          GT.saveKey(apiKey);
          reply = await GT.callGemini({
            apiKey, model, history: history.slice(-10), userMessage: text, simContext, attachments: pendingAtts,
            onStatus: (msg) => { thinking.innerHTML = `<span class="text-muted">${GT.formatMarkdown(msg)}</span>`; },
            onModelSwitched: ({ from, to, reason }) => {
              populateModelSelect();
              appBridge.notifyKeyChanged();
              setStatus(`⚠️ Model ${from} ${reason} — hệ thống đã tự động chuyển & chọn lại ${to}!`, 'amber');
            }
          });
          if (reply.switchedFrom) {
            reply.cleanText = `> ⚠️ **Thông báo chuyển model:** \`${reply.switchedFrom}\` ${reply.switchReason || 'đang quá tải'} — hệ thống đã tự động chọn lại **\`${reply.usedModel}\`** để trả lời và dùng cho các lượt tiếp theo.\n\n` + reply.cleanText;
          }
        }
        thinking.remove();
        history.push({ role: 'user', text, attachmentsMeta: attMeta });
        history.push({ role: 'model', text: reply.cleanText, rawText: reply.rawText, action: reply.action || null, studyLinks: reply.studyLinks || [] });
        GT.saveChatHistory('tab3', history);
        appendMessage('ai', reply.cleanText, reply.action, true, reply.studyLinks);
      } catch (err) {
        thinking.remove();
        appendMessage('ai', `**⚠ Lỗi gọi Gemini API:** \`${err.message}\`\n\nKiểm tra lại API Key, bấm **🔄 DS Model** để chọn model mới (\`gemini-3.5-flash-lite\`), hoặc kiểm tra mạng.`);
      } finally {
        isBusy = false;
        $('ai-send-btn').disabled = false;
      }
    }

    $('ai-send-btn')?.addEventListener('click', () => sendPrompt());
    $('ai-user-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendPrompt(); }
    });
    $('ai-clear-chat-btn')?.addEventListener('click', () => {
      history.length = 0; GT.clearChatHistory('tab3');
      $('ai-chat-messages').innerHTML = '';
      appendMessage('ai', 'Đã làm mới cuộc trò chuyện! Bạn muốn ôn tập Automata hay Hệ Động lực hôm nay?');
    });
    document.querySelectorAll('[data-ai-chip]').forEach(btn => {
      btn.addEventListener('click', () => sendPrompt(btn.dataset.aiChip));
    });
  }

  /* ========================================================================
     DRAWER 1: FLOATING GEMINI AI SLIDE-OVER DRAWER (Tab 1 & Tab 2)
     ======================================================================== */
  function initFloatingDrawer() {
    const fab = $('ai-drawer-fab');
    const drawer = $('ai-drawer');
    if (!fab || !drawer) return;

    const msgBox = $('drawer-chat-messages');
    const inputEl = $('drawer-user-input');
    const sendBtn = $('drawer-send-btn');
    const ctxLabel = $('drawer-context-label');
    const modelSel = $('drawer-model-select');
    const fetchModelsBtn = $('drawer-fetch-models-btn');
    const switchNotice = $('drawer-switch-notice');
    const keyStatus = $('drawer-key-status');
    const keyForm = $('drawer-key-form');
    const keyInput = $('drawer-api-key-input');

    const drawerHistory = GT.loadChatHistory('drawer');
    let isOpen = false;
    let isBusy = false;
    let autoFetchedOnce = false;

    function populateDrawerModels() {
      if (!modelSel) return;
      const models = GT.getModelOptions ? GT.getModelOptions() : [];
      const cur = GT.getSavedModel();
      modelSel.innerHTML = models.map(m =>
        `<option value="${esc(m.id)}">${esc(m.id)}${m.id === (GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite') ? ' (Khuyên dùng)' : ''}</option>`
      ).join('');
      if (![...modelSel.options].some(o => o.value === cur)) {
        const opt = document.createElement('option');
        opt.value = cur; opt.textContent = cur;
        modelSel.prepend(opt);
      }
      modelSel.value = cur;
      modelSel.title = `Model hiện tại: ${cur} (${models.length} model trong danh sách)`;
    }

    function showDrawerNotice(msg, tone = 'amber') {
      if (!switchNotice) return;
      switchNotice.className = `ai-model-notice is-${tone}`;
      switchNotice.innerHTML = `<span>${esc(msg)}</span><button type="button" class="ai-notice-close" aria-label="Đóng thông báo">×</button>`;
      switchNotice.style.display = 'flex';
      switchNotice.querySelector('.ai-notice-close')?.addEventListener('click', () => {
        switchNotice.style.display = 'none';
      });
    }

    async function refreshDrawerModels(showFeedback = true) {
      const k = keyInput?.value.trim() || GT.getSavedKey();
      if (!k) {
        if (showFeedback) showDrawerNotice('Hãy dán và lưu Gemini API Key trước khi tải danh sách model đầy đủ!', 'rose');
        return;
      }
      if (fetchModelsBtn) { fetchModelsBtn.disabled = true; fetchModelsBtn.textContent = '⏳...'; }
      try {
        const models = await GT.listAvailableModels(k);
        if (models.length > 0) {
          const prev = GT.getSavedModel();
          if (models.some(m => m.id === prev)) GT.saveModel(prev);
          else if (models.some(m => m.id === (GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite'))) GT.saveModel(GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite');
          else GT.saveModel(models[0].id);
          populateDrawerModels();
          appBridge.notifyKeyChanged();
          if (showFeedback) showDrawerNotice(`✓ Đã tải đủ ${models.length} model từ API Key (đang chọn: ${GT.getSavedModel()}).`, 'emerald');
        }
      } catch (err) {
        if (showFeedback) showDrawerNotice('✕ Không thể tải DS Model: ' + err.message, 'rose');
      } finally {
        if (fetchModelsBtn) { fetchModelsBtn.disabled = false; fetchModelsBtn.textContent = '🔄 Tải đủ'; }
      }
    }

    function syncKeyStatus() {
      const k = GT.getSavedKey();
      populateDrawerModels();
      if (keyInput) keyInput.value = k;
      if (keyStatus) {
        keyStatus.innerHTML = k
          ? `<span style="color:var(--emerald)">✓ API Key sẵn sàng</span>`
          : `<span style="color:var(--amber)">Chưa có API Key (đang dùng chế độ Demo)</span>`;
      }
    }

    function setOpen(open) {
      isOpen = open;
      if (isOpen && appBridge.closeRefSheetDrawer) appBridge.closeRefSheetDrawer();
      if (isOpen && window.innerWidth < 1500 && appBridge.closeTheoryDrawer) appBridge.closeTheoryDrawer();
      drawer.classList.toggle('open', isOpen);
      document.body.classList.toggle('drawer-open', isOpen);
      updateFabVisibility();
      if (isOpen) {
        syncKeyStatus();
        updateContextBadge(appBridge.getActiveContext());
        if (!autoFetchedOnce && GT.getSavedKey() && GT.hasSavedModelsList && !GT.hasSavedModelsList()) {
          autoFetchedOnce = true;
          refreshDrawerModels(false);
        }
        setTimeout(() => inputEl?.focus(), 200);
      }
    }
    appBridge.closeAiDrawer = () => { if (isOpen) setOpen(false); };
    appBridge.isAiDrawerOpen = () => isOpen;

    function updateFabVisibility() {
      const inLecture = !!(appBridge.isLectureOpen && appBridge.isLectureOpen());
      const hide = (!inLecture && appBridge.activeMainTab === 'gemini') || isOpen;
      fab.classList.toggle('hidden', hide);
      if (!inLecture && appBridge.activeMainTab === 'gemini' && isOpen) {
        isOpen = false;
        drawer.classList.remove('open');
        document.body.classList.remove('drawer-open');
      }
    }

    function updateContextBadge(ctx) {
      if (ctxLabel && ctx) {
        ctxLabel.textContent = '📍 ' + ctx.badge;
        ctxLabel.title = ctx.badge;
      }
    }

    appBridge.onContextChanged.push((ctx) => { updateContextBadge(ctx); updateFabVisibility(); });
    appBridge.onKeyChanged.push(syncKeyStatus);

    fab.addEventListener('click', () => setOpen(true));
    $('drawer-close-btn')?.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        setOpen(false);
        e.stopImmediatePropagation();
      }
    });
    $('drawer-goto-tab3-btn')?.addEventListener('click', () => {
      setOpen(false);
      if (appBridge.isLectureOpen && appBridge.isLectureOpen() && appBridge.closeLecture) appBridge.closeLecture();
      if (appBridge.switchMainTab) appBridge.switchMainTab('gemini');
    });
    $('drawer-toggle-key-btn')?.addEventListener('click', () => {
      if (keyForm) keyForm.style.display = keyForm.style.display === 'none' ? 'flex' : 'none';
    });
    $('drawer-save-key-btn')?.addEventListener('click', () => {
      GT.saveKey(keyInput.value);
      appBridge.notifyKeyChanged();
      if (keyForm) keyForm.style.display = 'none';
      if (keyInput.value.trim()) refreshDrawerModels(true);
    });
    modelSel?.addEventListener('change', () => {
      GT.saveModel(modelSel.value);
      appBridge.notifyKeyChanged();
      showDrawerNotice(`Đã chọn model: ${modelSel.value}`, 'emerald');
    });
    fetchModelsBtn?.addEventListener('click', () => refreshDrawerModels(true));

    function appendDrawerMsg(role, text, action = null, studyLinks = null, attachments = null) {
      const div = document.createElement('div');
      div.className = 'msg ' + (role === 'user' ? 'msg-user' : 'msg-ai');
      const attHtml = role === 'user' && Array.isArray(attachments) && attachments.length
        ? `<div class="ai-msg-attachments">${attachments.map(a => {
            if (a.previewUrl) return `<img class="ai-msg-thumb" src="${a.previewUrl}" alt="${esc(a.name)}" title="${esc(a.name)}">`;
            const icon = a.isImage || (a.mimeType || '').startsWith('image/') ? '🖼' : ((a.mimeType || '') === 'application/pdf' ? '📄' : '📎');
            const sz = (a.size && GT.formatFileSize) ? ` (${GT.formatFileSize(a.size)})` : '';
            return `<span class="ai-msg-file-pill">${icon} <span>${esc(a.name)}${esc(sz)}</span></span>`;
          }).join('')}</div>`
        : '';
      div.innerHTML = attHtml + (role === 'user' ? esc(text).replace(/\n/g, '<br>') : GT.formatMarkdown(text));

      if (action) {
        const card = document.createElement('div');
        card.className = 'sim-trigger-card';
        card.innerHTML = `<div><strong>⚡ Mô phỏng:</strong> ${esc(action.title || action.mode)}</div><button class="btn btn-sm btn-emerald">▶ Mở Tab 3</button>`;
        card.querySelector('button').addEventListener('click', () => {
          setOpen(false);
          if (appBridge.isLectureOpen && appBridge.isLectureOpen() && appBridge.closeLecture) appBridge.closeLecture();
          if (appBridge.switchMainTab) appBridge.switchMainTab('gemini');
          if (appBridge.tab3SideViz) appBridge.tab3SideViz.loadConfig(action);
        });
        div.appendChild(card);
      }

      if (role !== 'user' && Array.isArray(studyLinks) && studyLinks.length > 0) {
        const slEl = appBridge.buildStudyLinksElement(studyLinks);
        if (slEl) div.appendChild(slEl);
      }
      msgBox.appendChild(div);
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    const DRAWER_WELCOME = `Chào bạn! Mình đang **theo dõi trực tiếp bài mô phỏng / đề thi CO2011 bạn đang mở**.\n\nBạn cứ thao tác sơ đồ bên trái (chạy DFA, kéo thanh trượt Cobweb/Harvesting, click thả quỹ đạo Phase Plane...), rồi hỏi nhanh ở đây mà không cần chuyển tab!`;

    if (drawerHistory.length > 0) {
      drawerHistory.forEach(msg => appendDrawerMsg(msg.role === 'user' ? 'user' : 'ai', msg.text, msg.action || null, msg.studyLinks || null, msg.attachmentsMeta || null));
    } else {
      appendDrawerMsg('ai', DRAWER_WELCOME);
    }

    const drawerAttItems = [];
    const drawerPreviewEl = $('drawer-attach-preview');
    const drawerFileInputEl = $('drawer-file-input');
    const drawerAttachBtnEl = $('drawer-attach-btn');
    const renderDrawerAttPreview = () => {
      if (!drawerPreviewEl) return;
      if (drawerAttItems.length === 0) {
        drawerPreviewEl.style.display = 'none';
        drawerPreviewEl.innerHTML = '';
        return;
      }
      drawerPreviewEl.style.display = 'flex';
      drawerPreviewEl.innerHTML = drawerAttItems.map(a => `
        <div class="ai-attach-chip" title="${esc(a.name)}">
          ${a.previewUrl ? `<img class="ai-attach-thumb" src="${a.previewUrl}" alt="">` : `<span>${a.mimeType === 'application/pdf' ? '📄' : '📝'}</span>`}
          <span class="ai-attach-name">${esc(a.name)}</span>
          <button type="button" class="ai-attach-remove" data-dr-rm-att="${esc(a.id)}" title="Bỏ tệp">×</button>
        </div>
      `).join('');
      drawerPreviewEl.querySelectorAll('[data-dr-rm-att]').forEach(b => {
        b.addEventListener('click', () => {
          const idx = drawerAttItems.findIndex(x => x.id === b.dataset.drRmAtt);
          if (idx >= 0) { drawerAttItems.splice(idx, 1); renderDrawerAttPreview(); }
        });
      });
    };
    const addDrawerFiles = async (fileList) => {
      if (!GT || !GT.readAttachmentFile) return;
      for (const f of Array.from(fileList || [])) {
        if (drawerAttItems.length >= 5) { showDrawerNotice('Tối đa 5 tệp mỗi lượt hỏi.', 'amber'); break; }
        try { drawerAttItems.push(await GT.readAttachmentFile(f)); }
        catch (err) { showDrawerNotice(err.message || 'Không đọc được tệp.', 'rose'); }
      }
      renderDrawerAttPreview();
    };
    drawerAttachBtnEl?.addEventListener('click', () => drawerFileInputEl?.click());
    drawerFileInputEl?.addEventListener('change', (e) => {
      const picked = Array.from(e.target.files || []);
      e.target.value = '';
      if (picked.length) addDrawerFiles(picked);
    });
    inputEl?.addEventListener('paste', (e) => {
      const clipItems = e.clipboardData?.items;
      if (!clipItems) return;
      const files = [];
      for (const ci of clipItems) {
        if (ci.kind === 'file') {
          const f = ci.getAsFile();
          if (f) files.push(f.name ? f : new File([f], `anh_dan_${Date.now()}.${(f.type || 'image/png').split('/')[1] || 'png'}`, { type: f.type || 'image/png' }));
        }
      }
      if (files.length > 0) { e.preventDefault(); addDrawerFiles(files); }
    });
    if (drawer) {
      const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
      drawer.addEventListener('dragenter', (e) => { stop(e); drawer.classList.add('ai-drop-active'); });
      drawer.addEventListener('dragover', (e) => { stop(e); drawer.classList.add('ai-drop-active'); });
      drawer.addEventListener('dragleave', (e) => { if (!drawer.contains(e.relatedTarget)) drawer.classList.remove('ai-drop-active'); });
      drawer.addEventListener('drop', (e) => { stop(e); drawer.classList.remove('ai-drop-active'); if (e.dataTransfer?.files?.length) addDrawerFiles(e.dataTransfer.files); });
    }

    let lastDrawerCtxId = '';
    async function sendDrawerPrompt(promptText) {
      const rawText = (promptText !== undefined ? promptText : inputEl.value).trim();
      const pendingAtts = promptText !== undefined ? [] : drawerAttItems.splice(0, drawerAttItems.length);
      if (promptText === undefined) renderDrawerAttPreview();
      if ((!rawText && pendingAtts.length === 0) || isBusy) return;
      const text = rawText || 'Hãy đọc và giải thích chi tiết hình ảnh / tệp đính kèm này.';
      const attMeta = pendingAtts.map(a => ({ name: a.name, mimeType: a.mimeType, kind: a.kind, size: a.size, isImage: a.isImage }));
      if (promptText === undefined) inputEl.value = '';
      appendDrawerMsg('user', text, null, null, pendingAtts);

      const apiKey = GT.getSavedKey();
      const model = GT.getSavedModel();
      const ctx = appBridge.getActiveContext();
      const ctxSwitched = Boolean(lastDrawerCtxId && ctx.contextId && ctx.contextId !== lastDrawerCtxId);
      lastDrawerCtxId = ctx.contextId || lastDrawerCtxId;
      const liveSummary = (ctxSwitched ? '[LƯU Ý: Người dùng VỪA CHUYỂN sang câu hỏi/mục mới! Chỉ giải đúng câu đang hiển thị bên dưới, KHÔNG dùng lại câu cũ ở lượt chat trước.]\n' : '') + ctx.summary;

      isBusy = true;
      sendBtn.disabled = true;
      const thinking = document.createElement('div');
      thinking.className = 'msg msg-ai';
      thinking.innerHTML = `<span class="text-muted">⏳ Gemini đang đọc${pendingAtts.length ? ' tệp/ảnh đính kèm và' : ''} màn hình hiện tại...</span>`;
      msgBox.appendChild(thinking);
      msgBox.scrollTop = msgBox.scrollHeight;

      try {
        let reply;
        if (!apiKey) {
          await new Promise(r => setTimeout(r, 340));
          const demo = GT.getDemoResponse(text, liveSummary, pendingAtts);
          reply = {
            cleanText: `**[Chế độ Demo — Đang theo dõi: \`${ctx.badge}\`]**\n\n${demo.cleanText}`,
            rawText: '',
            action: demo.action,
            studyLinks: demo.studyLinks
          };
        } else {
          reply = await GT.callGemini({
            apiKey, model, history: drawerHistory.slice(-8), userMessage: text, simContext: liveSummary, attachments: pendingAtts,
            onStatus: (msg) => { thinking.innerHTML = `<span class="text-muted">${GT.formatMarkdown(msg)}</span>`; },
            onModelSwitched: ({ from, to, reason }) => {
              populateDrawerModels();
              appBridge.notifyKeyChanged();
              showDrawerNotice(`⚠️ Model ${from} ${reason} — hệ thống đã tự động chuyển & chọn lại ${to}!`, 'amber');
            }
          });
          if (reply.switchedFrom) {
            reply.cleanText = `> ⚠️ **Thông báo chuyển model:** \`${reply.switchedFrom}\` ${reply.switchReason || 'đang quá tải'} — hệ thống đã tự động chọn lại **\`${reply.usedModel}\`** để trả lời và dùng cho các lượt tiếp theo.\n\n` + reply.cleanText;
          }
        }
        thinking.remove();
        drawerHistory.push({ role: 'user', text, attachmentsMeta: attMeta });
        drawerHistory.push({ role: 'model', text: reply.cleanText, rawText: reply.rawText || reply.cleanText, action: reply.action || null, studyLinks: reply.studyLinks || [] });
        GT.saveChatHistory('drawer', drawerHistory);
        appendDrawerMsg('ai', reply.cleanText, reply.action, reply.studyLinks);
      } catch (err) {
        thinking.remove();
        appendDrawerMsg('ai', `**⚠ Lỗi Gemini API:** \`${err.message}\``);
      } finally {
        isBusy = false; sendBtn.disabled = false;
      }
    }

    sendBtn?.addEventListener('click', () => sendDrawerPrompt());
    inputEl?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendDrawerPrompt(); } });
    $('drawer-clear-btn')?.addEventListener('click', () => {
      drawerHistory.length = 0; GT.clearChatHistory('drawer');
      msgBox.innerHTML = '';
      appendDrawerMsg('ai', 'Đã làm mới cuộc trò chuyện nhanh! Hỏi bất cứ điều gì về màn hình bên trái nhé.');
    });
    drawer.querySelectorAll('[data-drawer-chip]').forEach(btn => btn.addEventListener('click', () => sendDrawerPrompt(btn.dataset.drawerChip)));

    syncKeyStatus();
    updateFabVisibility();
  }

  /* ========================================================================
     DRAWER 2: COLLAPSIBLE THEORY HANDBOOK DRAWER (Left in Tab 1, Right in Tab 3)
     ======================================================================== */
  function initTheoryDrawer() {
    const TN = window.TheoryNotesData;
    const fab = $('theory-drawer-fab');
    const drawer = $('theory-drawer');
    const bodyEl = $('theory-drawer-body');
    const titleEl = $('td-header-title');
    const selEl = $('td-section-select');
    const exCountEl = $('td-ex-count');
    const barTitleEl = $('theory-bar-title');
    const barStatsEl = $('theory-bar-stats');
    const footerInfoEl = $('td-footer-info');
    if (!TN || !TN.SECTIONS || !drawer || !bodyEl) return;

    const sectionKeys = Object.keys(TN.SECTIONS);
    let isOpen = false;
    let activeTab = 'theory';
    let renderedSection = null;
    let renderedTab = null;
    let renderedMode = null;

    if (selEl) {
      selEl.innerHTML = sectionKeys.map(k => `<option value="${k}">${esc(TN.SECTIONS[k].title)}</option>`).join('');
      selEl.addEventListener('change', () => {
        if (appBridge.switchSubTab && selEl.value !== appBridge.activeSubTab) {
          appBridge.switchSubTab(selEl.value);
        }
        if (appBridge.activeMainTab === 'gemini') {
          appBridge.activeSubTab = selEl.value;
          renderDrawerBody(true);
          appBridge.notifyContext();
        }
      });
    }

    function getCurrentSection() {
      const key = TN.SECTIONS[appBridge.activeSubTab] ? appBridge.activeSubTab : sectionKeys[0];
      return { key, sec: TN.SECTIONS[key] };
    }

    function getMatchingExamQuestions(sec) {
      if (!EB || !Array.isArray(EB.QUESTIONS) || !sec) return [];
      return EB.QUESTIONS.filter(q => q.topic === sec.examTopic);
    }

    function setOpen(open, targetTab) {
      if (targetTab) activeTab = targetTab;
      isOpen = open;
      const isRightMode = appBridge.activeMainTab === 'gemini';
      if (isOpen && isRightMode && appBridge.closeRefSheetDrawer) appBridge.closeRefSheetDrawer();
      if (isOpen && !isRightMode && window.innerWidth < 1500 && appBridge.closeAiDrawer) appBridge.closeAiDrawer();
      if (isOpen && !isRightMode && window.innerWidth < 1500 && appBridge.closeRefSheetDrawer) appBridge.closeRefSheetDrawer();

      drawer.classList.toggle('open', isOpen);
      drawer.classList.toggle('side-right', isRightMode);
      document.body.classList.toggle('theory-drawer-open', isOpen && !isRightMode);
      document.body.classList.toggle('theory-drawer-open-right', isOpen && isRightMode);
      updateVisibility();
      updateTabButtons();
      if (isOpen) renderDrawerBody(true);
      appBridge.notifyContext();
    }
    appBridge.closeTheoryDrawer = () => { if (isOpen) setOpen(false); };
    appBridge.openTheoryHandbook = (targetTab) => { setOpen(true, targetTab || 'theory'); };

    appBridge.getTheoryDrawerState = () => {
      const { key, sec } = getCurrentSection();
      const tabMap = { theory: 'Hệ thống Lý thuyết', formulas: 'Công thức', exercises: 'Dạng bài & Ví dụ' };
      let excerpt = '';
      if (isOpen && sec) {
        if (activeTab === 'theory') excerpt = (sec.theory || '').slice(0, 1600);
        else if (activeTab === 'formulas') excerpt = (sec.formulas || '').slice(0, 1600);
        else {
          excerpt = (sec.exerciseTypes || []).map((et, i) =>
            `${i + 1}. ${et.name}\n- Phương pháp: ${(et.method || '').slice(0, 220)}\n- Ví dụ: ${(et.example || '').slice(0, 180)}`
          ).join('\n').slice(0, 1800);
        }
      }
      return {
        isOpen,
        side: appBridge.activeMainTab === 'gemini' ? 'right' : 'left',
        sectionKey: key,
        sectionTitle: sec ? sec.title : '',
        shortLabel: sec ? sec.shortLabel : '',
        activeTab,
        tabLabel: tabMap[activeTab] || activeTab,
        excerpt
      };
    };

    function updateVisibility() {
      const canUse = appBridge.activeMainTab === 'theory' || appBridge.activeMainTab === 'gemini';
      const isRightMode = appBridge.activeMainTab === 'gemini';
      drawer.classList.toggle('side-right', isRightMode);
      if (fab) {
        fab.classList.toggle('side-right', isRightMode);
        fab.classList.toggle('hidden', !canUse || isOpen);
      }
      const aiOpenBtn = $('ai-open-theory-drawer-btn');
      if (aiOpenBtn) aiOpenBtn.classList.toggle('btn-primary', isOpen && isRightMode);
      if (!canUse && isOpen) { isOpen = false; drawer.classList.remove('open'); }
      document.body.classList.toggle('theory-drawer-open', isOpen && !isRightMode);
      document.body.classList.toggle('theory-drawer-open-right', isOpen && isRightMode);
    }

    function updateTabButtons() {
      drawer.querySelectorAll('[data-td-tab]').forEach(btn => btn.classList.toggle('active', btn.dataset.tdTab === activeTab));
    }

    function updateBannerAndHeader() {
      const { key, sec } = getCurrentSection();
      const matchedQs = getMatchingExamQuestions(sec);
      const typesCount = (sec.exerciseTypes || []).length;
      if (barTitleEl) barTitleEl.textContent = sec.shortLabel;
      if (barStatsEl) barStatsEl.textContent = `• ${typesCount} dạng bài tập & ví dụ • ${matchedQs.length} câu thực chiến ở Tab Đề thi`;
      if (titleEl) titleEl.textContent = '📖 ' + sec.shortLabel;
      if (selEl && selEl.value !== key) selEl.value = key;
      if (exCountEl) exCountEl.textContent = String(typesCount);
      if (footerInfoEl) footerInfoEl.textContent = `${typesCount} dạng bài trọng tâm • ${matchedQs.length} câu thực chiến ở Tab 2`;
    }

    function renderExerciseTypesHTML(sec) {
      const types = sec.exerciseTypes || [];
      if (types.length === 0) return `<div class="text-muted" style="padding:14px;text-align:center">Chưa có tổng hợp dạng bài cho phần này.</div>`;

      const quickPills = `<div class="ex-type-pills">${types.map((_, idx) => `<button class="ex-type-pill" data-td-scroll-type="td-type-${idx}">Dạng ${idx + 1}</button>`).join('')}</div>`;
      const cardsHTML = types.map((et, idx) => {
        const firstId = Array.isArray(et.relatedExamIds) && et.relatedExamIds.length ? et.relatedExamIds[0] : null;
        return `
          <article class="ex-type-card" id="td-type-${idx}">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <span class="badge badge-amber">${esc(et.frequency || 'Dạng bài trọng tâm')}</span>
              <span class="text-muted text-sm">Dạng ${idx + 1} / ${types.length}</span>
            </div>
            <div class="ex-type-title">${GT.formatMarkdown(et.name)}</div>
            <div class="ex-type-box ex-type-method">
              <div class="ex-type-box-label">🧭 Nhận biết &amp; Phương pháp giải</div>
              <div>${GT.formatMarkdown(et.method)}</div>
            </div>
            <div class="ex-type-box ex-type-example">
              <div class="ex-type-box-label">📌 Ví dụ điển hình</div>
              <div>${GT.formatMarkdown(et.example)}</div>
            </div>
            <details class="slide-ex-answer">
              <summary>✅ Xem lời giải chi tiết từng bước</summary>
              <div>${GT.formatMarkdown(et.solution)}</div>
            </details>
            ${firstId || appBridge.activeMainTab === 'gemini' ? `
              <div class="ex-type-footer" style="gap:6px;flex-wrap:wrap">
                ${appBridge.activeMainTab === 'gemini' ? `<button class="btn btn-sm btn-primary" data-td-ask-gemini="${esc(et.name)}">✨ Hỏi Gemini dạng này</button>` : ''}
                ${firstId ? `<button class="btn btn-sm btn-emerald" data-td-jump-exam="${esc(firstId)}">🔬 Luyện dạng này ở Tab Đề thi (${et.relatedExamIds.length} câu) →</button>` : ''}
              </div>
            ` : ''}
          </article>`;
      }).join('');

      return `
        <div class="td-section-heading">
          <span>🎯 Tổng hợp các Dạng bài tập sẽ gặp (${types.length} dạng)</span>
          <button class="btn btn-sm" id="td-toggle-all-slide-ans">👁 Mở/Đóng tất cả lời giải</button>
        </div>
        ${quickPills}${cardsHTML}`;
    }

    function wireExerciseEvents() {
      $('td-toggle-all-slide-ans')?.addEventListener('click', () => {
        const all = [...bodyEl.querySelectorAll('.slide-ex-answer')];
        const anyClosed = all.some(d => !d.open);
        all.forEach(d => { d.open = anyClosed; });
      });
      bodyEl.querySelectorAll('[data-td-scroll-type]').forEach(btn => {
        btn.addEventListener('click', () => $(btn.dataset.tdScrollType)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      });
      bodyEl.querySelectorAll('[data-td-jump-exam]').forEach(btn => {
        btn.addEventListener('click', () => { if (appBridge.openExamQuestion) appBridge.openExamQuestion(btn.dataset.tdJumpExam); });
      });
      bodyEl.querySelectorAll('[data-td-ask-gemini]').forEach(btn => {
        btn.addEventListener('click', () => askGeminiAboutTopic(btn.dataset.tdAskGemini));
      });
    }

    function askGeminiAboutTopic(subTopicTitle) {
      const { sec } = getCurrentSection();
      const inputEl = $('ai-user-input');
      if (!inputEl) return;
      const snippet = subTopicTitle
        ? `Mình đang dò mục "${subTopicTitle}" (${sec.shortLabel}) trong Sổ tay Lý thuyết. Giải thích kỹ giúp mình chỗ này về: `
        : `Mình đang xem phần "${sec.title}" trong Sổ tay Lý thuyết. Giải thích giúp mình về: `;
      inputEl.value = snippet;
      inputEl.focus();
      inputEl.setSelectionRange(snippet.length, snippet.length);
      inputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (window.innerWidth < 1020) setOpen(false);
    }

    function enhanceHeadingsForGeminiAsk() {
      if (appBridge.activeMainTab !== 'gemini') return;
      [...bodyEl.querySelectorAll('h3.md-h3')].forEach((h3, idx) => {
        if (h3.parentElement?.classList.contains('td-ask-heading-wrap')) return;
        const wrap = document.createElement('div');
        wrap.className = 'td-ask-heading-wrap' + (idx === 0 && !h3.previousElementSibling ? ' first-child' : '');
        h3.parentNode.insertBefore(wrap, h3);
        wrap.appendChild(h3);
        const askBtn = document.createElement('button');
        askBtn.type = 'button';
        askBtn.className = 'btn btn-sm btn-primary td-ask-mini-btn';
        askBtn.textContent = '✨ Hỏi Gemini';
        askBtn.addEventListener('click', () => askGeminiAboutTopic(h3.textContent.trim()));
        wrap.appendChild(askBtn);
      });
    }

    function renderDrawerBody(force = false, preserveScroll = false) {
      const { key, sec } = getCurrentSection();
      const curMode = appBridge.activeMainTab === 'gemini' ? 'right' : 'left';
      updateBannerAndHeader();
      if (!force && renderedSection === key && renderedTab === activeTab && renderedMode === curMode) return;

      const prevScroll = bodyEl.scrollTop;
      renderedSection = key; renderedTab = activeTab; renderedMode = curMode;

      if (activeTab === 'theory') {
        bodyEl.innerHTML = GT.formatMarkdown(sec.theory);
        enhanceHeadingsForGeminiAsk();
      } else if (activeTab === 'formulas') {
        bodyEl.innerHTML = GT.formatMarkdown(sec.formulas);
        enhanceHeadingsForGeminiAsk();
      } else {
        bodyEl.innerHTML = renderExerciseTypesHTML(sec);
        wireExerciseEvents();
      }
      bodyEl.scrollTop = preserveScroll ? prevScroll : 0;
    }

    document.querySelectorAll('[data-open-theory-drawer]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.openTheoryDrawer || 'theory';
        if (isOpen && activeTab === tab) setOpen(false);
        else setOpen(true, tab);
      });
    });
    $('ai-open-theory-drawer-btn')?.addEventListener('click', () => setOpen(!isOpen));
    $('td-ask-gemini-section-btn')?.addEventListener('click', () => askGeminiAboutTopic(''));
    fab?.addEventListener('click', () => setOpen(true));
    $('td-close-btn')?.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen) setOpen(false); });

    drawer.querySelectorAll('[data-td-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tdTab;
        updateTabButtons(); renderDrawerBody(true); appBridge.notifyContext();
      });
    });

    $('td-goto-exam-btn')?.addEventListener('click', () => {
      const { sec } = getCurrentSection();
      if (appBridge.openExamTopic) appBridge.openExamTopic(sec.examTopic || 'all');
    });

    appBridge.onContextChanged.push(() => {
      updateVisibility(); updateBannerAndHeader();
      if (isOpen) renderDrawerBody(false, true);
    });

    updateVisibility(); updateBannerAndHeader();
  }

  /* ========================================================================
     DRAWER 3: GLOBAL NON-BLOCKING REFERENCE SHEET DRAWER (From ANY Tab!)
     ======================================================================== */
  function initRefSheetDrawer() {
    const MR = window.MMReferenceData;
    const openBtn = $('ref-sheet-open-btn');
    const drawer = $('ref-sheet-drawer');
    const backdrop = $('ref-sheet-backdrop');
    const bodyEl = $('mr-body');
    const controlsEl = $('mr-controls');
    const searchEl = $('mr-search-input');
    const clearBtn = $('mr-clear-search-btn');
    const chipsEl = $('mr-category-chips');
    const matchBadge = $('mr-match-count');
    const totalBadge = $('mr-total-badge');
    if (!MR || !drawer || !bodyEl) return;

    const allCards = [...MR.AUTOMATA_ITEMS, ...MR.DYNAMICS_ITEMS];
    let isOpen = false;
    let activeTab = 'automata'; // 'automata' | 'dynamics' | 'tables'
    let activeCat = 'all';
    let query = '';

    if (totalBadge) totalBadge.textContent = `${allCards.length} công thức`;

    function setOpen(open) {
      isOpen = open;
      if (isOpen && appBridge.closeAiDrawer) appBridge.closeAiDrawer();
      if (isOpen && (appBridge.activeMainTab === 'gemini' || window.innerWidth < 1500) && appBridge.closeTheoryDrawer) {
        appBridge.closeTheoryDrawer();
      }
      drawer.classList.toggle('open', isOpen);
      document.body.classList.toggle('ref-sheet-open', isOpen);
      if (backdrop) backdrop.classList.remove('open');
      if (openBtn) openBtn.classList.toggle('btn-primary', isOpen);
      if (isOpen) {
        renderBody();
        if (activeTab !== 'tables') setTimeout(() => searchEl?.focus(), 180);
      }
      appBridge.notifyContext();
    }
    appBridge.closeRefSheetDrawer = () => { if (isOpen) setOpen(false); };
    appBridge.openRefSheet = (searchQuery = '') => {
      query = searchQuery || '';
      activeCat = 'all';
      // Auto-select dynamics tab if query matches dynamics keywords
      const ql = query.toLowerCase();
      if (/(jacobian|markov|euler|rk4|sir|ode|logistic|cobweb|allee|malthus)/i.test(ql)) activeTab = 'dynamics';
      else if (/(bẫy|phân loại|6 loại)/i.test(ql)) activeTab = 'tables';
      else activeTab = 'automata';
      drawer.querySelectorAll('[data-mr-tab]').forEach(b => b.classList.toggle('active', b.dataset.mrTab === activeTab));
      if (searchEl) searchEl.value = query;
      renderChips();
      setOpen(true);
    };

    appBridge.getRefSheetDrawerState = () => {
      const tabMap = { automata: 'Automata', dynamics: 'Hệ Động lực', tables: 'Bảng Phân loại & Bẫy' };
      const catObj = MR.CATEGORIES.find(c => c.id === activeCat);
      return {
        isOpen, activeTab,
        tabLabel: tabMap[activeTab] || activeTab,
        catLabel: catObj ? catObj.label : 'Tất cả',
        query: query.trim(),
        topMatches: ''
      };
    };

    function getCurrentList() {
      if (query.trim()) return allCards; // Cross-section search when user types!
      return activeTab === 'automata' ? MR.AUTOMATA_ITEMS : MR.DYNAMICS_ITEMS;
    }

    function renderChips() {
      if (!chipsEl) return;
      const source = getCurrentList();
      chipsEl.innerHTML = MR.CATEGORIES.map(c => {
        const cnt = c.id === 'all' ? source.length : source.filter(x => x.cat === c.id).length;
        if (c.id !== 'all' && cnt === 0) return '';
        return `<button class="mr-chip ${activeCat === c.id ? 'active' : ''}" data-mr-cat="${c.id}">${esc(c.label)} (${cnt})</button>`;
      }).join('');
      chipsEl.querySelectorAll('[data-mr-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.mrCat;
          renderChips(); renderBody();
        });
      });
    }

    function renderCards() {
      const source = getCurrentList();
      const q = query.trim().toLowerCase();
      const filtered = source.filter(item => {
        if (activeCat !== 'all' && item.cat !== activeCat) return false;
        if (q) {
          const hay = `${item.name} ${item.formula} ${item.desc} ${item.cat} ${item.keywords || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      if (matchBadge) matchBadge.textContent = `${filtered.length}/${source.length}`;

      if (filtered.length === 0) {
        bodyEl.innerHTML = `<div class="text-muted" style="padding:26px;text-align:center">Không tìm thấy mục nào khớp <strong>"${esc(query)}"</strong>. Thử từ khóa khác (VD: <code>Jacobian</code>, <code>cl_k</code>, <code>Pumping</code>, <code>Markov</code>, <code>RK4</code>).</div>`;
        return;
      }

      bodyEl.innerHTML = filtered.map(item => {
        const copyText = (item.copyFormula || item.formula).replace(/^\$\$|\$\$$/g, '').trim();
        return `
        <div class="mr-inst-card">
          <div class="mr-inst-top">
            <div class="mr-inst-left">
              <span class="mr-name" style="font-weight:700;color:var(--text-primary)">${GT.formatInlineMarkdown(item.name)}</span>
              <span class="badge badge-cyan">${esc(item.cat.toUpperCase())}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1">
              ${item.tryAction ? `<button class="btn btn-sm btn-emerald" data-mr-try="${escAttr(item.tryAction.subTab)}">▶ ${esc(item.tryAction.label)}</button>` : ''}
              <button class="btn btn-sm" data-mr-copy="${escAttr(copyText)}">📋 Copy</button>
            </div>
          </div>
          <div class="mr-formula-box">${GT.formatMarkdown(item.formula)}</div>
          <div class="mr-desc">${GT.formatInlineMarkdown(item.desc)}</div>
        </div>`;
      }).join('');

      bodyEl.querySelectorAll('[data-mr-try]').forEach(btn => {
        btn.addEventListener('click', () => {
          const st = btn.dataset.mrTry;
          if (window.innerWidth < 1180) setOpen(false);
          if (appBridge.switchMainTab) appBridge.switchMainTab('theory');
          if (appBridge.switchSubTab) appBridge.switchSubTab(st);
        });
      });
      bodyEl.querySelectorAll('[data-mr-copy]').forEach(btn => {
        btn.addEventListener('click', () => {
          const txt = btn.dataset.mrCopy;
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
          const orig = btn.textContent;
          btn.textContent = '✓ Đã copy';
          setTimeout(() => { btn.textContent = orig; }, 1000);
        });
      });
    }

    function renderTables() {
      bodyEl.innerHTML = MR.TRAPS_AND_TABLES.map(tbl => `
        <div class="mr-section-title">${GT.formatInlineMarkdown(tbl.title)}</div>
        <div>${GT.formatMarkdown(tbl.markdown)}</div>
      `).join('');
    }

    function renderBody() {
      if (controlsEl) controlsEl.style.display = activeTab === 'tables' ? 'none' : 'block';
      if (activeTab === 'tables') renderTables();
      else { renderChips(); renderCards(); }
    }

    openBtn?.addEventListener('click', () => setOpen(!isOpen));
    $('mr-close-btn')?.addEventListener('click', () => setOpen(false));
    backdrop?.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen) setOpen(false); });

    drawer.querySelectorAll('[data-mr-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.mrTab;
        activeCat = 'all';
        drawer.querySelectorAll('[data-mr-tab]').forEach(b => b.classList.toggle('active', b.dataset.mrTab === activeTab));
        renderBody(); bodyEl.scrollTop = 0; appBridge.notifyContext();
      });
    });

    searchEl?.addEventListener('input', (e) => { query = e.target.value || ''; renderBody(); appBridge.notifyContext(); });
    clearBtn?.addEventListener('click', () => {
      query = ''; activeCat = 'all';
      if (searchEl) searchEl.value = '';
      renderBody(); searchEl?.focus(); appBridge.notifyContext();
    });
    renderChips();
  }

  /* ========================================================================
     GLOBAL NAVIGATION & 4-AXIS APPEARANCE / THEME STUDIO
     ======================================================================== */
  function initNavigation() {
    const saved = loadUiState();
    const tabBtns = document.querySelectorAll('[data-main-tab]');
    const tabPanels = document.querySelectorAll('.tab-panel');
    function switchMainTab(tabId) {
      appBridge.activeMainTab = tabId;
      tabBtns.forEach(b => b.classList.toggle('active', b.dataset.mainTab === tabId));
      tabPanels.forEach(p => p.classList.toggle('active', p.id === 'tab-' + tabId));
      if (uiBootDone) saveUiState({ mainTab: tabId });
      appBridge.notifyContext();
    }
    appBridge.switchMainTab = switchMainTab;
    tabBtns.forEach(b => b.addEventListener('click', () => switchMainTab(b.dataset.mainTab)));

    const subBtns = document.querySelectorAll('[data-sub-tab]');
    const subPanels = document.querySelectorAll('.sub-panel');
    function switchSubTab(subId) {
      appBridge.activeSubTab = subId;
      subBtns.forEach(b => b.classList.toggle('active', b.dataset.subTab === subId));
      subPanels.forEach(p => p.classList.toggle('active', p.id === 'sub-' + subId));
      if (uiBootDone) saveUiState({ subTab: subId });
      appBridge.notifyContext();
    }
    appBridge.switchSubTab = switchSubTab;
    subBtns.forEach(b => b.addEventListener('click', () => switchSubTab(b.dataset.subTab)));

    const defaultMain = document.body.dataset.defaultTab;
    const defaultSub = document.body.dataset.defaultSubtab;
    const initialMain = (saved.mainTab && document.querySelector(`[data-main-tab="${saved.mainTab}"]`))
      ? saved.mainTab
      : defaultMain;
    const initialSub = (saved.subTab && document.querySelector(`[data-sub-tab="${saved.subTab}"]`))
      ? saved.subTab
      : defaultSub;
    if (initialMain) switchMainTab(initialMain);
    if (initialSub) switchSubTab(initialSub);
  }

  function initThemeStudio() {
    const STORAGE_KEY = 'mm_studio_appearance_v1';
    const btn = $('theme-studio-btn');
    const panel = $('theme-studio-panel');
    if (!btn || !panel) return;

    const STYLES = [
      { id: 'modern',     icon: '⚡', name: 'Hiện đại' },
      { id: 'cartoon',    icon: '🎨', name: 'Hoạt hình' },
      { id: 'minimal',    icon: '◻', name: 'Minimalism' },
      { id: 'sketch',     icon: '✏️', name: 'Tranh vẽ' },
      { id: 'technical',  icon: '📐', name: 'Technical' },
      { id: 'glass',      icon: '🫧', name: 'Thủy tinh' },
      { id: 'retro95',    icon: '💾', name: 'Retro 95' },
      { id: 'chalkboard', icon: '🖍️', name: 'Bảng phấn' },
      { id: 'origami',    icon: '🪁', name: 'Origami' },
      { id: 'storybook',  icon: '🧚', name: 'Cổ tích' }
    ];
    const PALETTES = [
      // Nhóm Lạ mắt / Ấm cúng / Nghệ thuật (12 theme mới!)
      { id: 'matcha',      group: 'art', name: '🍵 Matcha Kyoto',     light: true,  swatches: ['#eff3e6', '#4e802b', '#9c6626'] },
      { id: 'sakura',      group: 'art', name: '🌸 Hoa Anh Đào',      light: true,  swatches: ['#fff0f5', '#ec5a93', '#267c63'] },
      { id: 'ghibli',      group: 'art', name: '☁️ Bầu trời Ghibli',  light: true,  swatches: ['#e7f4f8', '#2188b8', '#2f8545'] },
      { id: 'terracotta',  group: 'art', name: '🏺 Gốm Đất Nung',     light: true,  swatches: ['#f5eae0', '#c85a32', '#215f8c'] },
      { id: 'lavender',    group: 'art', name: '🪻 Vườn Oải Hương',   light: true,  swatches: ['#f1ecfb', '#7c3aed', '#b83b72'] },
      { id: 'lemon',       group: 'art', name: '🍋 Chanh & Bạc Hà',   light: true,  swatches: ['#fcf8dc', '#0f766e', '#d99b1e'] },
      { id: 'synthwave',   group: 'art', name: '🌆 Synthwave 80s',    light: false, swatches: ['#16092b', '#ff3e9d', '#2bf0ff'] },
      { id: 'forest',      group: 'art', name: '🌲 Rừng Đom Đóm',     light: false, swatches: ['#0d1812', '#b7e34d', '#f4b252'] },
      { id: 'cocoa',       group: 'art', name: '☕ Cà Phê Đêm Ấm',    light: false, swatches: ['#1b1411', '#e8b06c', '#8ec191'] },
      { id: 'blackboard',  group: 'art', name: '🎓 Bảng Xanh Phấn',   light: false, swatches: ['#193228', '#ffe285', '#ffa9b8'] },
      { id: 'aurora',      group: 'art', name: '🌌 Cực Quang Aurora', light: false, swatches: ['#07171f', '#3af5c0', '#b694ff'] },
      { id: 'abyss-coral', group: 'art', name: '🪸 San Hô Đáy Biển',  light: false, swatches: ['#0c1a2e', '#ff7a6b', '#4de2c8'] },
      // Nhóm Kinh điển (8 theme cũ)
      { id: 'midnight',    group: 'classic', name: 'Midnight Tech',     light: false, swatches: ['#0a0f1d', '#38bdf8', '#6366f1'] },
      { id: 'blueprint',   group: 'classic', name: 'CAD Blueprint',     light: false, swatches: ['#07142b', '#5eead4', '#3466ad'] },
      { id: 'dracula',     group: 'classic', name: 'Cyber Violet',      light: false, swatches: ['#12101c', '#e879f9', '#50fa7b'] },
      { id: 'matrix',      group: 'classic', name: 'Terminal Hacker',   light: false, swatches: ['#050d0a', '#22c55e', '#facc15'] },
      { id: 'daylight',    group: 'classic', name: 'Daylight Clean',    light: true,  swatches: ['#f1f5f9', '#0284c7', '#0f172a'] },
      { id: 'parchment',   group: 'classic', name: 'Giấy Vintage',      light: true,  swatches: ['#f4ecdc', '#a8500c', '#2b2118'] },
      { id: 'pastel',      group: 'classic', name: 'Pastel Hoạt hình',  light: true,  swatches: ['#fff7ed', '#f97316', '#7c3aed'] },
      { id: 'nord-light',  group: 'classic', name: 'Nordic Minimal',    light: true,  swatches: ['#eef1f5', '#2563eb', '#1e293b'] }
    ];
    const FONTS = [
      { id: 'sans', title: 'Inter / Sans', sub: 'Hiện đại, sắc nét', preview: "'Inter', -apple-system, sans-serif" },
      { id: 'comic', title: 'Baloo 2 / Comic', sub: 'Tròn trịa, hoạt hình', preview: "'Baloo 2', 'Chalkboard SE', cursive" },
      { id: 'handwritten', title: 'Patrick Hand', sub: 'Nét viết tay sổ vở', preview: "'Patrick Hand', 'Bradley Hand', cursive" },
      { id: 'serif', title: 'Merriweather', sub: 'Sách giáo khoa cổ điển', preview: "'Merriweather', Georgia, serif" },
      { id: 'mono', title: 'JetBrains Mono', sub: 'Kỹ thuật / Toán học', preview: "'JetBrains Mono', monospace" },
      { id: 'geometric', title: 'Be Vietnam Pro', sub: 'Tối giản, thanh thoát', preview: "'Be Vietnam Pro', sans-serif" }
    ];
    const PRESETS = [
      { label: '🍵 Matcha Quán Quen',    style: 'origami',    palette: 'matcha',      font: 'geometric' },
      { label: '🌸 Anh Đào Mùa Xuân',    style: 'storybook',  palette: 'sakura',      font: 'comic' },
      { label: '☁️ Ngày Nắng Ghibli',    style: 'glass',      palette: 'ghibli',      font: 'handwritten' },
      { label: '🎓 Bảng Phấn Tuổi Thơ',  style: 'chalkboard', palette: 'blackboard',  font: 'handwritten' },
      { label: '☕ Đêm Cà Phê Ấm',       style: 'origami',    palette: 'cocoa',       font: 'serif' },
      { label: '🌆 Synthwave 80s',       style: 'glass',      palette: 'synthwave',   font: 'mono' },
      { label: '🌲 Rừng Đom Đóm',        style: 'storybook',  palette: 'forest',      font: 'serif' },
      { label: '💾 Windows 95 Hoài Cổ',  style: 'retro95',    palette: 'nord-light',  font: 'mono' },
      { label: '🏺 Gốm Đất Nung',        style: 'sketch',     palette: 'terracotta',  font: 'serif' },
      { label: '🪸 San Hô Đáy Biển',     style: 'glass',      palette: 'abyss-coral', font: 'geometric' },
      { label: '🌌 Cực Quang Aurora',    style: 'glass',      palette: 'aurora',      font: 'sans' },
      { label: '🎨 Hoạt hình Comic',     style: 'cartoon',    palette: 'pastel',      font: 'comic' },
      { label: '✏️ Sổ tay Vintage',      style: 'sketch',     palette: 'parchment',   font: 'handwritten' },
      { label: '⚡ Chuẩn Studio',        style: 'modern',     palette: 'midnight',    font: 'sans' }
    ];

    const DEFAULT_CFG = { style: 'modern', palette: 'midnight', font: 'sans', fontsize: 'md' };
    let cfg = { ...DEFAULT_CFG };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (STYLES.some(x => x.id === saved.style)) cfg.style = saved.style;
        if (PALETTES.some(x => x.id === saved.palette)) cfg.palette = saved.palette;
        if (FONTS.some(x => x.id === saved.font)) cfg.font = saved.font;
        if (['sm', 'md', 'lg'].includes(saved.fontsize)) cfg.fontsize = saved.fontsize;
      }
    } catch {}

    function saveCfg() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); } catch {} }

    function applyCfg() {
      const pal = PALETTES.find(p => p.id === cfg.palette) || PALETTES[0];
      const sty = STYLES.find(s => s.id === cfg.style) || STYLES[0];
      document.body.dataset.style = cfg.style;
      document.body.dataset.palette = cfg.palette;
      document.body.dataset.font = cfg.font;
      document.body.dataset.fontsize = cfg.fontsize;
      document.body.classList.toggle('light-theme', !!pal.light);

      btn.textContent = `${sty.icon} Giao diện`;
      if ($('ts-style-cur')) $('ts-style-cur').textContent = sty.name;
      if ($('ts-palette-cur')) $('ts-palette-cur').textContent = pal.name;
      panel.querySelectorAll('[data-ts-style]').forEach(el => el.classList.toggle('active', el.dataset.tsStyle === cfg.style));
      panel.querySelectorAll('[data-ts-palette]').forEach(el => el.classList.toggle('active', el.dataset.tsPalette === cfg.palette));
      panel.querySelectorAll('[data-ts-font]').forEach(el => el.classList.toggle('active', el.dataset.tsFont === cfg.font));
      panel.querySelectorAll('[data-ts-size]').forEach(el => el.classList.toggle('active', el.dataset.tsSize === cfg.fontsize));
      saveCfg();
    }

    // Wire Theme Studio 2-tab switcher (Theme & Font | Cute Decor)
    panel.querySelectorAll('[data-ts-tab]').forEach(tBtn => {
      tBtn.addEventListener('click', () => {
        const target = tBtn.dataset.tsTab;
        panel.querySelectorAll('[data-ts-tab]').forEach(b => b.classList.toggle('active', b.dataset.tsTab === target));
        panel.querySelectorAll('[data-ts-pane]').forEach(p => p.classList.toggle('active', p.dataset.tsPane === target));
      });
    });

    const presetsRow = $('ts-presets-row');
    if (presetsRow) {
      presetsRow.innerHTML = PRESETS.map((p, i) => `<button class="ts-preset-btn" data-ts-preset="${i}">${esc(p.label)}</button>`).join('');
      presetsRow.querySelectorAll('[data-ts-preset]').forEach(el => el.addEventListener('click', () => {
        const p = PRESETS[Number(el.dataset.tsPreset)];
        if (!p) return;
        cfg.style = p.style; cfg.palette = p.palette; cfg.font = p.font; applyCfg();
      }));
    }
    const stylesGrid = $('ts-styles-grid');
    if (stylesGrid) {
      stylesGrid.innerHTML = STYLES.map(s => `<button class="ts-style-card" data-ts-style="${s.id}"><span class="ts-style-icon">${s.icon}</span><span class="ts-style-name">${esc(s.name)}</span></button>`).join('');
      stylesGrid.querySelectorAll('[data-ts-style]').forEach(el => el.addEventListener('click', () => { cfg.style = el.dataset.tsStyle; applyCfg(); }));
    }
    const palWrap = $('ts-palettes-wrap');
    if (palWrap) {
      const renderPalBtn = (p) => `<button class="ts-pal-btn" data-ts-palette="${p.id}" title="${esc(p.name)}"><span class="ts-swatches">${p.swatches.map(c => `<span class="ts-dot" style="background:${c}"></span>`).join('')}</span><span>${esc(p.name)}</span></button>`;
      const art = PALETTES.filter(p => p.group === 'art');
      const classic = PALETTES.filter(p => p.group === 'classic');
      palWrap.innerHTML = `
        <div class="ts-pal-subhead">✨ Độc lạ · Ấm cúng · Nghệ thuật (12 mới)</div>
        <div class="ts-grid-palettes">${art.map(renderPalBtn).join('')}</div>
        <div class="ts-pal-subhead" style="margin-top:9px">⚡ Kinh điển (8)</div>
        <div class="ts-grid-palettes">${classic.map(renderPalBtn).join('')}</div>`;
      palWrap.querySelectorAll('[data-ts-palette]').forEach(el => el.addEventListener('click', () => { cfg.palette = el.dataset.tsPalette; applyCfg(); }));
    }
    const fontsGrid = $('ts-fonts-grid');
    if (fontsGrid) {
      fontsGrid.innerHTML = FONTS.map(f => `<button class="ts-font-btn" data-ts-font="${f.id}"><span class="ts-font-title" style="font-family:${f.preview}">${esc(f.title)}</span><span class="ts-font-sub">${esc(f.sub)}</span></button>`).join('');
      fontsGrid.querySelectorAll('[data-ts-font]').forEach(el => el.addEventListener('click', () => { cfg.font = el.dataset.tsFont; applyCfg(); }));
    }
    panel.querySelectorAll('[data-ts-size]').forEach(el => el.addEventListener('click', () => { cfg.fontsize = el.dataset.tsSize; applyCfg(); }));
    $('ts-reset-btn')?.addEventListener('click', () => { cfg = { ...DEFAULT_CFG }; applyCfg(); });

    function setOpen(open) { panel.classList.toggle('open', open); btn.classList.toggle('btn-primary', open); }
    btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!panel.classList.contains('open')); });
    $('ts-close-btn')?.addEventListener('click', () => setOpen(false));
    document.addEventListener('click', (e) => { if (panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('open')) setOpen(false); });

    applyCfg();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initThemeStudio();
    initRegexLangLab();
    initFASimLab();
    initNFADFALab();
    initMinDFALab();
    initFARegexLab();
    if (window.DynamicsLabsUI) window.DynamicsLabsUI.initAll();
    initExamTab();
    initGeminiTab();
    initTheoryDrawer();
    initRefSheetDrawer();
    initFloatingDrawer();
    if (window.LectureModeUI) window.LectureModeUI.init();
    uiBootDone = true;
    const savedUi = loadUiState();
    saveUiState({ mainTab: appBridge.activeMainTab, subTab: appBridge.activeSubTab });
    if (Number.isFinite(savedUi.scrollY) && savedUi.scrollY > 0 && !(appBridge.isLectureOpen && appBridge.isLectureOpen())) {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.scrollTo(0, savedUi.scrollY);
      }));
    }
    let scrollSaveTimer = null;
    const saveWindowScroll = () => {
      if (appBridge.isLectureOpen && appBridge.isLectureOpen()) return;
      saveUiState({ scrollY: Math.round(window.scrollY || document.documentElement.scrollTop || 0) });
    };
    window.addEventListener('scroll', () => {
      clearTimeout(scrollSaveTimer);
      scrollSaveTimer = setTimeout(saveWindowScroll, 150);
    }, { passive: true });
    window.addEventListener('pagehide', saveWindowScroll);
    window.addEventListener('beforeunload', saveWindowScroll);
    appBridge.notifyContext();
  });
})();
