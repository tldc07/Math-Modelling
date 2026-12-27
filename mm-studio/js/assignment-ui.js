/* ==========================================================================
   Math Modelling Visual Studio — CO2011 Assignment (IAP) Interactive UI
   Renders 7 sub-tabs (Overview + M1..M5 + 30-Q Ownership-Check Quiz),
   6 interactive visualizers/simulators, timed Ownership Mock Exam,
   localStorage persistence, and live Gemini AI context synchronization.
   Zero-build, 100% file:// safe IIFE exposing window.AssignmentUI.
   ========================================================================== */
(function (global) {
  'use strict';

  const QUIZ_STORAGE_KEY = 'hcmut_mm_assignment_quiz_v1';
  const SUBTABS = [
    { id: 'overview', label: '🗺 Tổng quan & Luồng Repo' },
    { id: 'm1',       label: '⚡ M1: Logic & SAT' },
    { id: 'm2',       label: '📊 M2: Quy hoạch ILP' },
    { id: 'm3',       label: '🤖 M3: Automata & ILP' },
    { id: 'm4',       label: '📈 M4: Hệ Động lực' },
    { id: 'm5',       label: '🖥️ M5: Web Streamlit' },
    { id: 'quiz',     label: '🎯 Kiểm tra Sở hữu' }
  ];

  const MEAN_L = (7 * 716) / (73 * 27);   // 2.5428716387620494
  const MEAN_R = (7 * 1530) / (73 * 27);  // 5.433790055758498

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function md(text) {
    if (global.GeminiTutor && typeof global.GeminiTutor.formatMarkdown === 'function') {
      return global.GeminiTutor.formatMarkdown(text);
    }
    return `<p>${esc(text)}</p>`;
  }
  function mdInline(text) {
    if (global.GeminiTutor && typeof global.GeminiTutor.formatInlineMarkdown === 'function') {
      return global.GeminiTutor.formatInlineMarkdown(text);
    }
    return esc(text);
  }
  function nCk(n, k) {
    if (k < 0 || k > n) return 0;
    if (k === 0 || k === n) return 1;
    k = Math.min(k, n - k);
    let res = 1;
    for (let i = 1; i <= k; i++) res = (res * (n - k + i)) / i;
    return Math.round(res);
  }

  function loadQuizAnswers() {
    try {
      const o = JSON.parse(localStorage.getItem(QUIZ_STORAGE_KEY) || '{}');
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (_) { return {}; }
  }
  function saveQuizAnswers(obj) {
    try { localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(obj || {})); } catch (_) {}
  }

  function getQuizStats() {
    const QD = global.AssignmentQuizData;
    const qs = (QD && Array.isArray(QD.QUESTIONS)) ? QD.QUESTIONS : [];
    const ans = loadQuizAnswers();
    let answered = 0, correct = 0;
    qs.forEach(q => {
      if (ans[q.id] !== undefined) {
        answered++;
        if (ans[q.id] === q.correct) correct++;
      }
    });
    return { total: qs.length, answered, correct };
  }

  /* ========================================================================
     MAIN INITIALIZER
     ======================================================================== */
  function init() {
    const root = $('assignment-studio-root');
    const AD = global.AssignmentData;
    const QD = global.AssignmentQuizData;
    if (!root || !AD || !QD) return;

    const savedAsgTab = (global.AppBridge && global.AppBridge.loadUiState)
      ? global.AppBridge.loadUiState().assignmentSubtab
      : null;
    let isBootingAsg = true;
    const state = {
      subtab: (savedAsgTab && SUBTABS.some(t => t.id === savedAsgTab)) ? savedAsgTab : 'overview',
      pipelineStage: 'data',
      // M1 state
      m1N: 15,
      m1K: 6,
      m1DisabledSources: new Set(),
      // M2 state
      m2Mean: 716 / 73,
      m2Profile: 'seeded',
      // M3 state
      m3Tokens: 'MA, MN, -, M, A, -, M, A, -',
      // M4 state
      m4A: 0.5,
      m4R: 0.1,
      m4View: 'steady',
      // M5 state
      m5WeekId: '2026-05-18',
      m5Enforce: false,
      // Quiz state
      quizFilter: 'all',
      quizSearch: '',
      quizAnswers: loadQuizAnswers(),
      mockActive: false,
      mockSubmitted: false,
      mockItems: [],
      mockAnswers: {},
      mockSize: 15
    };

    function notifyBridge() {
      if (global.AppBridge) {
        if (typeof global.AppBridge.notifyContext === 'function') global.AppBridge.notifyContext();
        if (typeof global.AppBridge.notifyProgressChanged === 'function') global.AppBridge.notifyProgressChanged();
      }
    }

    function renderAll() {
      const qStats = getQuizStats();
      root.innerHTML = `
        <div class="asg-hero card mb-3">
          <div class="asg-hero-top">
            <div>
              <div class="asg-eyebrow">📦 BÀI TẬP LỚN CO2011 HK261 • INVIGILATOR ASSIGNMENT PROBLEM (IAP)</div>
              <h2 class="asg-hero-title">Phòng Ôn tập Chuyên sâu Repo <code class="asg-repo-code">${esc(AD.META.repoName)}</code></h2>
              <p class="asg-hero-sub">Giải thích trọn vẹn luồng hoạt động từ gốc tới ngọn (<strong>M1 Logic/SAT → M2 ILP → M3 Automata → M4 Động lực → M5 Streamlit</strong>), minh họa tương tác từng mô hình với đúng số liệu <code>seed = ${AD.META.seed}</code>, nguồn Hanum (2015), Rubric chính thức và bộ <strong>${qStats.total} câu Kiểm tra Sở hữu (Ownership Check — gồm 8 câu mẫu Phụ lục A Brief)</strong>.</p>
            </div>
            <div class="asg-hero-badges">
              <div class="asg-kpi"><span>Seed nhóm</span><strong>${AD.META.seed}</strong></div>
              <div class="asg-kpi"><span>Trọng số mềm</span><strong>(${AD.META.softWeights.join(', ')})</strong></div>
              <div class="asg-kpi"><span>Quy mô dữ liệu</span><strong>73 CB · 66 Ca · 716 Lượt</strong></div>
              <div class="asg-kpi asg-kpi-accent"><span>Tiến độ Quiz BTL</span><strong>${qStats.correct}/${qStats.total} đúng</strong></div>
            </div>
          </div>
          <div class="asg-subnav" role="tablist" aria-label="Phân mục Bài tập lớn IAP">
            ${SUBTABS.map(t => `
              <button type="button" class="sub-tab-btn ${state.subtab === t.id ? 'active' : ''}" data-asg-subtab="${t.id}" role="tab" aria-selected="${state.subtab === t.id}">
                ${t.label}${t.id === 'quiz' ? ` <span class="asg-pill-count">${qStats.correct}/${qStats.total}</span>` : ''}
              </button>
            `).join('')}
          </div>
        </div>
        <div id="asg-content-host"></div>
      `;

      root.querySelectorAll('[data-asg-subtab]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.subtab = btn.dataset.asgSubtab;
          renderAll();
          notifyBridge();
        });
      });

      const host = $('asg-content-host');
      if (state.subtab === 'quiz') {
        renderQuizView(host);
      } else {
        renderModuleView(host, state.subtab);
      }
      if (!isBootingAsg && global.AppBridge && global.AppBridge.saveUiState) {
        global.AppBridge.saveUiState({ assignmentSubtab: state.subtab });
      }
    }

    function renderModuleView(host, tabId) {
      const sec = AD.SECTIONS[tabId];
      if (!sec) return;
      const cardsHtml = sec.cards.map(c => `
        <article class="card asg-prose-card">
          <div class="asg-card-kicker">${esc(c.badge)}</div>
          <h3 class="asg-card-title">${mdInline(c.title)}</h3>
          <div class="asg-markdown">${md(c.markdown)}</div>
        </article>
      `).join('');

      host.innerHTML = `
        <div class="asg-sec-head card mb-3">
          <div class="asg-sec-eyebrow">${esc(sec.eyebrow)}</div>
          <h2 class="asg-sec-title">${mdInline(sec.title)}</h2>
          <p class="asg-sec-subtitle">${mdInline(sec.subtitle)}</p>
        </div>
        <div id="asg-interactive-stage" class="mb-3"></div>
        <div class="asg-prose-stack">${cardsHtml}</div>
        <div class="asg-footer-nav card mt-3">
          <div class="text-sm text-muted">💡 Mẹo ôn thi: Sau khi đọc kỹ phần giải thích và bấm thử mô phỏng ở trên, hãy chuyển sang phần <strong>🎯 Kiểm tra Sở hữu</strong> hoặc mở <strong>Gia sư Gemini AI</strong> để tự kiểm tra lại!</div>
          <div class="flex flex-wrap gap-2">
            ${getPrevNextButtons(tabId)}
          </div>
        </div>
      `;

      host.querySelectorAll('[data-asg-jump]').forEach(b => {
        b.addEventListener('click', () => {
          state.subtab = b.dataset.asgJump;
          renderAll();
          notifyBridge();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      const stage = $('asg-interactive-stage');
      if (tabId === 'overview') renderPipelineExplorer(stage);
      else if (tabId === 'm1') renderM1Lab(stage);
      else if (tabId === 'm2') renderM2Lab(stage);
      else if (tabId === 'm3') renderM3Lab(stage);
      else if (tabId === 'm4') renderM4Lab(stage);
      else if (tabId === 'm5') renderM5Lab(stage);
    }

    function getPrevNextButtons(tabId) {
      const idx = SUBTABS.findIndex(t => t.id === tabId);
      const parts = [];
      if (idx > 0) {
        parts.push(`<button type="button" class="btn btn-sm" data-asg-jump="${SUBTABS[idx - 1].id}">◀ ${SUBTABS[idx - 1].label}</button>`);
      }
      if (idx >= 0 && idx < SUBTABS.length - 1) {
        parts.push(`<button type="button" class="btn btn-primary btn-sm" data-asg-jump="${SUBTABS[idx + 1].id}">${SUBTABS[idx + 1].label} ▶</button>`);
      }
      return parts.join('');
    }

    /* ======================================================================
       VISUALIZER 0: INTERACTIVE PIPELINE SVG DIAGRAM (OVERVIEW)
       ====================================================================== */
    function renderPipelineExplorer(container) {
      const stages = AD.PIPELINE_STAGES;
      const cur = stages.find(s => s.id === state.pipelineStage) || stages[0];

      const boxW = 148, boxH = 74, gap = 28, startX = 16, y = 26;
      const svgW = startX * 2 + stages.length * boxW + (stages.length - 1) * gap;
      const clipsSvg = stages.map((st, idx) => {
        const x = startX + idx * (boxW + gap);
        return `<clipPath id="asg-pipe-clip-${idx}"><rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="12"/></clipPath>`;
      }).join('');
      const nodesSvg = stages.map((st, idx) => {
        const x = startX + idx * (boxW + gap);
        const active = st.id === cur.id;
        const arrow = idx < stages.length - 1
          ? `<line x1="${x + boxW + 3}" y1="${y + boxH / 2}" x2="${x + boxW + gap - 5}" y2="${y + boxH / 2}" stroke="var(--text-muted)" stroke-width="2" marker-end="url(#asg-arr)"/>`
          : '';
        return `
          <g class="asg-pipe-node ${active ? 'active' : ''}" data-pipe-stage="${st.id}" style="cursor:pointer">
            <rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="12"
              fill="${active ? 'var(--bg-elevated)' : 'var(--bg-input)'}" stroke="none" />
            <rect x="${x}" y="${y}" width="${boxW}" height="6"
              fill="${st.color}" opacity="${active ? 1 : 0.78}" clip-path="url(#asg-pipe-clip-${idx})" />
            <rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="12"
              fill="none" stroke="${active ? st.color : 'var(--border-strong)'}"
              stroke-width="${active ? 2.4 : 1.4}" />
            <text x="${x + boxW / 2}" y="${y + 32}" text-anchor="middle" fill="var(--text-primary)" font-size="12.5" font-weight="700">${esc(st.short)}</text>
            <text x="${x + boxW / 2}" y="${y + 53}" text-anchor="middle" fill="${st.color}" font-size="10.5" font-weight="600">${esc(st.badge)}</text>
          </g>
          ${arrow}
        `;
      }).join('');

      container.innerHTML = `
        <div class="card asg-viz-card">
          <div class="card-header">
            <div class="card-title">🔄 Minh họa Tương tác: Luồng Xử lý Toàn Repo (<code>run_all.py --seed 687995084</code>)</div>
            <span class="badge badge-cyan">Bấm vào từng khối để soi chi tiết</span>
          </div>
          <div class="asg-svg-scroll">
            <svg viewBox="0 0 ${svgW} 126" class="asg-pipe-svg" role="img" aria-label="Sơ đồ luồng pipeline repo CO2011">
              <defs>
                <marker id="asg-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-muted)"/>
                </marker>
                ${clipsSvg}
              </defs>
              ${nodesSvg}
            </svg>
          </div>
          <div class="asg-pipe-detail" style="--asg-accent:${cur.color}">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <strong style="font-size:15px;color:${cur.color}">${esc(cur.short)} — ${esc(cur.badge)}</strong>
              ${cur.targetSubtab !== 'overview' ? `<button type="button" class="btn btn-primary btn-sm" id="asg-pipe-goto">Đi tới phân tích sâu ${esc(cur.short)} ▶</button>` : ''}
            </div>
            <div class="asg-pipe-grid">
              <div><div class="asg-dl-label">📥 Đầu vào (Inputs)</div><div class="asg-dl-val">${mdInline(cur.inputs)}</div></div>
              <div><div class="asg-dl-label">⚙ Cơ chế xử lý &amp; Thuật toán</div><div class="asg-dl-val">${mdInline(cur.mechanism)}</div></div>
              <div><div class="asg-dl-label">📦 Tệp kết quả sinh ra</div><div class="asg-dl-val">${mdInline(cur.outputs)}</div></div>
              <div><div class="asg-dl-label">🏆 Kết quả định lượng (seed 687995084)</div><div class="asg-dl-val">${mdInline(cur.keyResult)}</div></div>
            </div>
            <div class="asg-file-chips mt-2">
              <span class="text-xs text-muted" style="font-weight:700">Tệp nguồn:</span>
              ${cur.files.map(f => `<code class="asg-file-chip">${esc(f)}</code>`).join('')}
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-pipe-stage]').forEach(g => {
        g.addEventListener('click', () => {
          state.pipelineStage = g.dataset.pipeStage;
          renderPipelineExplorer(container);
          notifyBridge();
        });
      });
      const goBtn = $('asg-pipe-goto');
      if (goBtn) {
        goBtn.addEventListener('click', () => {
          state.subtab = cur.targetSubtab;
          renderAll();
          notifyBridge();
        });
      }
    }

    /* ======================================================================
       VISUALIZER 1: M1 SINZ VS DIRECT + INTERACTIVE UNSAT CORE DEBUGGER
       ====================================================================== */
    function calcExactCardinalityStats(n, k) {
      const directAtMost = (k < n) ? nCk(n, k + 1) : 0;
      const directAtLeast = (k > 0) ? nCk(n, n - k + 1) : 0;
      const directTotal = directAtMost + directAtLeast;

      const sinzAtMostAux = (k > 0 && k < n) ? (n - 1) * k : 0;
      const sinzAtMostCl = k === 0 ? n : (k >= n ? 0 : (2 * k + 1) * n - 4 * k);

      let sinzAtLeastAux = 0, sinzAtLeastCl = 0;
      if (k === 1) { sinzAtLeastCl = 1; }
      else if (k === n) { sinzAtLeastCl = n; }
      else if (k > 1 && k < n) {
        const nk = n - k;
        sinzAtLeastAux = (n - 1) * nk;
        sinzAtLeastCl = (2 * nk + 1) * n - 4 * nk;
      }
      return {
        directAtMost, directAtLeast, directTotal,
        sinzAtMostAux, sinzAtMostCl, sinzAtLeastAux, sinzAtLeastCl,
        sinzAuxTotal: sinzAtMostAux + sinzAtLeastAux,
        sinzClTotal: sinzAtMostCl + sinzAtLeastCl
      };
    }

    function renderM1Lab(container) {
      if (state.m1K > state.m1N) state.m1K = state.m1N;
      const st = calcExactCardinalityStats(state.m1N, state.m1K);
      const maxBar = Math.max(10, Math.log10(Math.max(10, st.directTotal)), Math.log10(Math.max(10, st.sinzClTotal)));
      const directPct = st.directTotal > 0 ? Math.min(100, (Math.log10(st.directTotal + 1) / maxBar) * 100) : 2;
      const sinzPct = st.sinzClTotal > 0 ? Math.min(100, (Math.log10(st.sinzClTotal + 1) / maxBar) * 100) : 2;

      const slice = AD.M1_UNSAT_SLICE;
      const capActive = !state.m1DisabledSources.has('capacity');
      const freeStaff = slice.staff.filter(s => state.m1DisabledSources.has(s.id));
      const isUnsat = capActive && freeStaff.length < slice.capacity;
      const activeCount = (capActive ? 1 : 0) + (slice.staff.length - freeStaff.length);

      let witnessHtml = '';
      if (isUnsat) {
        witnessHtml = `<div class="asg-status-box asg-status-rose">
          <strong>🔴 TRẠNG THÁI: UNSAT (${activeCount}/16 nguồn đang bật)</strong><br>
          Luật <code>capacity[S1] = 1</code> đòi ít nhất 1 giám thị, nhưng toàn bộ 15/15 cán bộ trong lát cắt đều đang bị chặn (8 <code>availability</code> sẵn có + 7 <code>perturbation_busy</code> mới thêm) → 0 ứng viên rảnh! Hãy thử <strong>bấm gỡ bỏ bất kỳ 1 nguồn duy nhất nào</strong> bên dưới để tự chứng kiến tính chất <em>Subset-Minimal</em>.
        </div>`;
      } else if (!capActive) {
        witnessHtml = `<div class="asg-status-box asg-status-emerald">
          <strong>🟢 TRẠNG THÁI: SAT — Đã gỡ <code>capacity[S1]</code> (${activeCount}/16 nguồn còn bật)</strong><br>
          <strong>Nghiệm thỏa mãn tức thì:</strong> Gán toàn bộ ${mdInline('$x_{i, S_1} = 0$')} cho cả 15 cán bộ! Mọi mệnh đề đơn vị <code>availability</code> và <code>perturbation_busy</code> còn lại đều thỏa mãn ngay lập tức.
        </div>`;
      } else {
        const chosen = freeStaff[0];
        witnessHtml = `<div class="asg-status-box asg-status-emerald">
          <strong>🟢 TRẠNG THÁI: SAT — Đã gỡ nguồn bận của ${freeStaff.map(x => `<code>${x.id}</code>`).join(', ')} (${activeCount}/16 nguồn còn bật)</strong><br>
          <strong>Nghiệm thỏa mãn tức thì:</strong> Gán <code>Assign(${chosen.id}, S1) = 1</code> và <code>0</code> cho 14 người còn lại → thỏa mãn chính xác sức chứa ${mdInline('$C_1 = 1$')} lẫn mọi ràng buộc bận còn lại!
        </div>`;
      }

      container.innerHTML = `
        <div class="asg-two-col">
          <!-- Lab 1A: Sinz vs Direct Cardinality -->
          <div class="card asg-viz-card">
            <div class="card-header">
              <div class="card-title">🔬 Lab 1A: So sánh Direct CNF vs Bộ đếm Sinz (2005)</div>
              <span class="badge badge-violet">Exact-k: ∑xᵢ = k</span>
            </div>
            <p class="text-sm text-muted mb-2">Kéo thanh trượt để thử quy mô một ca thi (mặc định đang đặt đúng ca <strong>S₄</strong> trong lát cắt thật: <code>n = 15, C₄ = 6</code>):</p>
            <div class="asg-slider-row">
              <label><span>Số cán bộ <em>n</em> = <strong id="m1-n-val">${state.m1N}</strong></span>
                <input type="range" id="m1-n-slider" min="2" max="20" value="${state.m1N}">
              </label>
              <label><span>Sức chứa <em>k</em> = <em>C<sub>j</sub></em> = <strong id="m1-k-val">${state.m1K}</strong></span>
                <input type="range" id="m1-k-slider" min="0" max="${state.m1N}" value="${state.m1K}">
              </label>
            </div>
            <div class="asg-preset-strip mb-2">
              <button type="button" class="btn btn-sm" data-m1-nk="2,1">Toy (n=2, k=1)</button>
              <button type="button" class="btn btn-sm" data-m1-nk="15,1">Ca S₁ (15, 1)</button>
              <button type="button" class="btn btn-sm" data-m1-nk="15,4">Ca S₂/S₃ (15, 4)</button>
              <button type="button" class="btn btn-sm" data-m1-nk="15,6">Ca S₄ (15, 6)</button>
              <button type="button" class="btn btn-sm" data-m1-nk="20,10">Bùng nổ (20, 10)</button>
            </div>
            <div class="asg-compare-bars">
              <div class="asg-bar-item">
                <div class="asg-bar-meta"><span>Direct Tổ hợp (0 biến phụ)</span><strong style="color:var(--rose)">${st.directTotal.toLocaleString('vi-VN')} mệnh đề</strong></div>
                <div class="asg-bar-track"><div class="asg-bar-fill" style="width:${directPct}%;background:var(--rose)"></div></div>
                <div class="text-xs text-muted">AtMost: C(${state.m1N},${state.m1K + 1}) = ${st.directAtMost.toLocaleString('vi-VN')} • AtLeast: C(${state.m1N},${state.m1N - state.m1K + 1}) = ${st.directAtLeast.toLocaleString('vi-VN')}</div>
              </div>
              <div class="asg-bar-item">
                <div class="asg-bar-meta"><span>Sinz Sequential (${st.sinzAuxTotal} biến phụ)</span><strong style="color:var(--emerald)">${st.sinzClTotal.toLocaleString('vi-VN')} mệnh đề</strong></div>
                <div class="asg-bar-track"><div class="asg-bar-fill" style="width:${sinzPct}%;background:var(--emerald)"></div></div>
                <div class="text-xs text-muted">AtMost: ${st.sinzAtMostCl} mệnh đề (${st.sinzAtMostAux} aux) • AtLeast: ${st.sinzAtLeastCl} mệnh đề (${st.sinzAtLeastAux} aux)</div>
              </div>
            </div>
            <div class="callout mt-2">
              <strong>Nhận xét nhanh:</strong> ${st.directTotal > st.sinzClTotal
                ? `Bộ đếm Sinz giảm tới <strong>${(st.directTotal / Math.max(1, st.sinzClTotal)).toFixed(1)}×</strong> số mệnh đề (tăng đa thức ${mdInline('$O(nk)$')} thay vì hàm mũ)!`
                : `Với ${mdInline('$n$')} rất nhỏ (như bài Toy ${mdInline('$n=2, k=1$')}), Direct tổ hợp rất gọn gàng nên nhóm dùng Direct cho bài Toy và chuyển sang Sinz cho lát cắt dữ liệu thật.`}
            </div>
          </div>

          <!-- Lab 1B: Interactive UNSAT Core Debugger -->
          <div class="card asg-viz-card">
            <div class="card-header">
              <div class="card-title">🧩 Lab 1B: Kiểm chứng Sống Lõi UNSAT Tối tiểu (Ca <code>S1</code>)</div>
              <button type="button" class="btn btn-sm" id="m1-unsat-reset">↺ Bật lại 16/16 nguồn</button>
            </div>
            <p class="text-sm text-muted mb-2">Ca <code>${esc(slice.sessionId)}</code> (${slice.date}, ${slice.time}, ${mdInline('$C_1 = 1$')}). <strong>Click vào bất kỳ thẻ nguồn nào</strong> để tắt giả thiết ${mdInline('$\\neg q_g$')} của nguồn đó và quan sát trạng thái SAT/UNSAT:</p>
            ${witnessHtml}
            <div class="asg-unsat-grid mt-2">
              <button type="button" class="asg-src-chip ${capActive ? 'src-cap' : 'src-off'}" data-m1-src="capacity">
                <span>${capActive ? '🔒' : '🔓'} capacity[S1] = 1</span>
                <small>42 mệnh đề Sinz</small>
              </button>
              ${slice.staff.map(s => {
                const on = !state.m1DisabledSources.has(s.id);
                const cls = !on ? 'src-off' : (s.sourceType === 'perturbation_busy' ? 'src-pert' : 'src-avail');
                return `
                  <button type="button" class="asg-src-chip ${cls}" data-m1-src="${s.id}">
                    <span>${on ? '⛔' : '✅'} ${s.id}${s.baseline ? ' ★' : ''}</span>
                    <small>${s.sourceType === 'perturbation_busy' ? 'perturbation (mới)' : 'availability (gốc)'}</small>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="text-xs text-muted mt-2">★ <code>CB063</code> là cán bộ baseline gốc của <code>S1</code> (được hàm <code>choose_unsat_perturbation</code> ưu tiên chặn đầu tiên).</div>
          </div>
        </div>
      `;

      const nSlider = $('m1-n-slider');
      const kSlider = $('m1-k-slider');
      if (nSlider) nSlider.addEventListener('input', e => {
        state.m1N = Number(e.target.value);
        if (state.m1K > state.m1N) state.m1K = state.m1N;
        renderM1Lab(container);
      });
      if (kSlider) kSlider.addEventListener('input', e => {
        state.m1K = Number(e.target.value);
        renderM1Lab(container);
      });
      container.querySelectorAll('[data-m1-nk]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [n, k] = btn.dataset.m1Nk.split(',').map(Number);
          state.m1N = n; state.m1K = k;
          renderM1Lab(container);
        });
      });
      container.querySelectorAll('[data-m1-src]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.m1Src;
          if (state.m1DisabledSources.has(id)) state.m1DisabledSources.delete(id);
          else state.m1DisabledSources.add(id);
          renderM1Lab(container);
        });
      });
      const resetBtn = $('m1-unsat-reset');
      if (resetBtn) resetBtn.addEventListener('click', () => {
        state.m1DisabledSources.clear();
        renderM1Lab(container);
      });
    }

    /* ======================================================================
       VISUALIZER 2: M2 DEVIATION STRENGTHENING CUT & SENSITIVITY BENCHMARK
       ====================================================================== */
    function renderM2Lab(container) {
      const wbar = state.m2Mean;
      const k = Math.floor(wbar);
      const theta = wbar - k;
      const cutAtMean = theta + (1 - 2 * theta) * (wbar - k); // = 2*theta*(1-theta)

      // Build crisp SVG graph of |w - wbar| and the secant cut for w in [8, 11]
      const W = 470, H = 246, padL = 46, padR = 38, padT = 26, padB = 34;
      const xMin = 8.0, xMax = 11.0, yMin = 0, yMax = 2.2;
      const sx = x => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
      const sy = y => H - padB - ((y - yMin) / (yMax - yMin)) * (H - padT - padB);

      const pLeft = [xMin, Math.abs(xMin - wbar)];
      const pMean = [wbar, 0];
      const pRight = [xMax, Math.abs(xMax - wbar)];
      const pK = [k, theta];
      const pK1 = [k + 1, 1 - theta];
      const cutY = x => theta + (1 - 2 * theta) * (x - k);

      const intPts = [8, 9, 10, 11].map(wi => {
        const yi = Math.abs(wi - wbar);
        let dx = 0, dy = -10, anchor = 'middle';
        if (wi === 8) { dx = 6; anchor = 'start'; }
        else if (wi === 10 && Math.abs(wbar - 10) < 0.35) { dx = 10; dy = 14; anchor = 'start'; }
        else if (wi === 9 && Math.abs(wbar - 9) < 0.35) { dx = -8; dy = 14; anchor = 'end'; }
        else if (wi === 11) { dx = -4; anchor = 'end'; }
        return `
          <circle cx="${sx(wi).toFixed(1)}" cy="${sy(yi).toFixed(1)}" r="5" fill="var(--emerald)" stroke="var(--bg-card)" stroke-width="1.5"/>
          <text x="${(sx(wi) + dx).toFixed(1)}" y="${(sy(yi) + dy).toFixed(1)}" text-anchor="${anchor}" fill="var(--emerald)" font-size="10.5" font-weight="700">(${wi}, ${yi.toFixed(2)})</text>
        `;
      }).join('');

      const profiles = {
        seeded: {
          title: 'Seeded chuẩn (1.81, 1.45, 1.03) — BẢN NỘP CHÍNH THỨC',
          peak: 10, loc: 150, fat: 0, dev: 25.698630, weighted: 297.969589, origWeighted: 297.969589, changed: 0,
          note: 'Đỉnh tải giảm 37.5% (16 → 10), chạm cận dưới ⌈716/73⌉ = 10; tổng phạt giảm 52.5% (627.74 → 297.97) và phương sai giảm hơn 8 lần (5.47 → 0.68).'
        },
        loc2: {
          title: 'Location ×2 (3.62, 1.45, 1.03) — Kiểm tra độ nhạy',
          peak: 10, loc: 150, fat: 0, dev: 25.698630, weighted: 569.469589, origWeighted: 297.969589, changed: 19,
          note: 'Tổng điểm 569.47 lớn hơn chỉ vì trọng số vị trí đã nhân đôi — KHÔNG được so trực tiếp với 297.97! Quy về trọng số gốc vẫn bằng đúng 297.969589 nhưng có 19 cặp phân công thay đổi (đa nghiệm tối ưu!).'
        },
        dev2: {
          title: 'Deviation ×2 (1.81, 1.45, 2.06) — Kiểm tra độ nhạy',
          peak: 10, loc: 150, fat: 0, dev: 25.698630, weighted: 324.439178, origWeighted: 297.969589, changed: 10,
          note: 'Giữ nguyên toàn bộ chỉ số đỉnh 10, 150 lệch cơ sở, 0 quá tải và 25.70 độ lệch L1; quy về trọng số gốc vẫn đúng 297.969589 với 10 cặp phân công thay đổi.'
        },
        wrong: {
          title: '⚠ Phản ví dụ Mô hình Sai (Bỏ luật không trùng ca)',
          peak: 2, loc: 0, fat: 0, dev: 0, weighted: 0, origWeighted: 0, changed: 0,
          note: '1 cán bộ CB1, 2 ca s1 & s2 cùng 01/06 07:00–09:30 (C=1). Bỏ ràng buộc x_s1 + x_s2 ≤ 1 → CBC báo "Optimal" với x_s1 = 1, x_s2 = 1 (phân thân!). Bộ kiểm tra độc lập lập tức bắt lỗi overlap; khôi phục ràng buộc → bài toán trở về đúng bản chất Infeasible.'
        }
      };
      const pr = profiles[state.m2Profile] || profiles.seeded;

      container.innerHTML = `
        <div class="asg-two-col">
          <!-- Lab 2A: Strengthening Cut -->
          <div class="card asg-viz-card">
            <div class="card-header">
              <div class="card-title">✂️ Lab 2A: Minh họa Bất đẳng thức Siết Nguyên cho ${mdInline('$d_i = |w_i - \\bar{w}|$')}</div>
              <span class="badge badge-emerald">m2_ilp/soft.py</span>
            </div>
            <div class="asg-slider-row mb-2">
              <label><span>Tải trung bình ${mdInline('$\\bar{w} =$')} <strong>${wbar.toFixed(4)}</strong> (${mdInline(`$k = ${k},\\; \\theta = ${theta.toFixed(4)}$`)})</span>
                <input type="range" id="m2-mean-slider" min="9.05" max="9.95" step="0.01" value="${wbar.toFixed(2)}">
              </label>
              <button type="button" class="btn btn-sm" id="m2-mean-reset">↺ Đúng 716/73</button>
            </div>
            <svg viewBox="0 0 ${W} ${H}" class="asg-chart-svg" role="img" aria-label="Đồ thị bất đẳng thức siết nguyên độ lệch tuyệt đối">
              <!-- Axes & grid -->
              ${[0, 0.5, 1.0, 1.5, 2.0].map(yv => `
                <line x1="${padL}" y1="${sy(yv)}" x2="${W - padR}" y2="${sy(yv)}" stroke="var(--border)" stroke-dasharray="3,3"/>
                <text x="${padL - 8}" y="${sy(yv) + 4}" text-anchor="end" fill="var(--text-muted)" font-size="10">${yv.toFixed(1)}</text>
              `).join('')}
              ${[8, 9, 10, 11].map(xv => `
                <line x1="${sx(xv)}" y1="${padT}" x2="${sx(xv)}" y2="${H - padB}" stroke="var(--border)" stroke-dasharray="3,3"/>
                <text x="${sx(xv)}" y="${H - padB + 16}" text-anchor="middle" fill="var(--text-secondary)" font-size="11" font-weight="600">${xv}</text>
              `).join('')}
              <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--text-muted)" stroke-width="1.4"/>
              <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="var(--text-muted)" stroke-width="1.4"/>
              <!-- Shaded triangle cut away from LP relaxation -->
              <polygon points="${sx(pK[0])},${sy(pK[1])} ${sx(pMean[0])},${sy(pMean[1])} ${sx(pK1[0])},${sy(pK1[1])}"
                fill="rgba(244,63,94,0.26)" stroke="var(--rose)" stroke-width="1.2" stroke-dasharray="4,3"/>
              <!-- Original V-curve |w - wbar| -->
              <polyline points="${sx(pLeft[0])},${sy(pLeft[1])} ${sx(pMean[0])},${sy(pMean[1])} ${sx(pRight[0])},${sy(pRight[1])}"
                fill="none" stroke="var(--cyan)" stroke-width="2.4"/>
              <!-- Strengthening cut line -->
              <line x1="${sx(8.2)}" y1="${sy(Math.max(0, cutY(8.2)))}" x2="${sx(10.8)}" y2="${sy(Math.max(0, cutY(10.8)))}"
                stroke="var(--rose)" stroke-width="2.4"/>
              <!-- Mean vertical reference -->
              <line x1="${sx(wbar)}" y1="${sy(0)}" x2="${sx(wbar)}" y2="${sy(cutAtMean)}" stroke="var(--amber)" stroke-width="2.5"/>
              <circle cx="${sx(wbar)}" cy="${sy(cutAtMean)}" r="4.5" fill="var(--amber)"/>
              <text x="${sx(wbar)}" y="${sy(cutAtMean) - 10}" text-anchor="middle" fill="var(--amber)" font-size="10.5" font-weight="700">+${cutAtMean.toFixed(3)}</text>
              ${intPts}
              <text x="${W - padR}" y="${H - 6}" text-anchor="end" fill="var(--text-muted)" font-size="10.5">Khối lượng w<tspan dy="2.5" font-size="0.72em">i</tspan><tspan dy="-2.5">&#8203;</tspan></text>
              <text x="${padL + 6}" y="${padT + 10}" fill="var(--text-muted)" font-size="10.5">Độ lệch d<tspan dy="2.5" font-size="0.72em">i</tspan><tspan dy="-2.5">&#8203;</tspan></text>
            </svg>
            <div class="callout mt-2">
              <strong>Vùng tô hồng</strong> chính là phần nghiệm phân số phi thực tế bị bất đẳng thức siết cắt bỏ: tại ${mdInline(`$w_i = \\bar{w} = ${wbar.toFixed(3)}$`)}, cận dưới nới lỏng LP được nâng vọt từ <strong>0.000</strong> lên <strong>${cutAtMean.toFixed(4)}</strong> (${mdInline('$2\\theta(1-\\theta)$')}), trong khi mọi chấm xanh nguyên (${mdInline('$w_i = 8, 9, 10, 11$')}) đều nằm nguyên trên hoặc phía trên đường đỏ!
            </div>
          </div>

          <!-- Lab 2B: Baseline vs Optimized & Sensitivity -->
          <div class="card asg-viz-card">
            <div class="card-header">
              <div class="card-title">📊 Lab 2B: So sánh Baseline vs M2 &amp; Kiểm tra Độ nhạy</div>
              <span class="badge badge-cyan">CBC 0.896s</span>
            </div>
            <div class="asg-preset-strip mb-2">
              <button type="button" class="btn btn-sm ${state.m2Profile === 'seeded' ? 'btn-primary' : ''}" data-m2-prof="seeded">Seeded chuẩn</button>
              <button type="button" class="btn btn-sm ${state.m2Profile === 'loc2' ? 'btn-primary' : ''}" data-m2-prof="loc2">Location ×2</button>
              <button type="button" class="btn btn-sm ${state.m2Profile === 'dev2' ? 'btn-primary' : ''}" data-m2-prof="dev2">Deviation ×2</button>
              <button type="button" class="btn btn-sm ${state.m2Profile === 'wrong' ? 'btn-rose' : ''}" data-m2-prof="wrong">⚠ Phản ví dụ sai</button>
            </div>
            <div class="asg-status-box ${state.m2Profile === 'wrong' ? 'asg-status-rose' : 'asg-status-emerald'} mb-2">
              <strong>${esc(pr.title)}</strong><br>${esc(pr.note)}
            </div>
            ${state.m2Profile !== 'wrong' ? `
              <div class="asg-compare-bars">
                ${[
                  { label: 'Tải đỉnh (Max Load)', base: 16, opt: pr.peak, unit: ' ca' },
                  { label: 'Lệch cơ sở (Location)', base: 234, opt: pr.loc, unit: ' lượt' },
                  { label: 'Quá tải trên trần 10 (Fatigue)', base: 53, opt: pr.fat, unit: ' ca' },
                  { label: 'Tổng độ lệch L1', base: 123.64, opt: pr.dev, unit: '' },
                  { label: 'Phương sai quần thể', base: 5.47, opt: 0.68, unit: '' }
                ].map(m => `
                  <div class="asg-bar-item">
                    <div class="asg-bar-meta">
                      <span>${m.label}</span>
                      <span>Gốc: <strong style="color:var(--text-secondary)">${m.base}${m.unit}</strong> → M2: <strong style="color:var(--emerald)">${m.opt}${m.unit}</strong></span>
                    </div>
                    <div class="asg-dual-track">
                      <div class="asg-bar-fill" style="width:100%;background:rgba(148,163,184,0.38)"></div>
                      <div class="asg-bar-fill asg-bar-overlay" style="width:${Math.max(2, (m.opt / m.base) * 100)}%;background:var(--emerald)"></div>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div class="asg-mini-metrics mt-2">
                <div><span>Điểm dưới bộ trọng số đang chọn</span><strong>${pr.weighted.toFixed(6)}</strong></div>
                <div><span>Quy về trọng số gốc</span><strong style="color:var(--emerald)">${pr.origWeighted.toFixed(6)}</strong></div>
                <div><span>Số cặp phân công đổi vị trí</span><strong>${pr.changed} / 716</strong></div>
              </div>
            ` : `
              <div class="asg-counter-diagram">
                <div class="asg-ce-node"><strong>CB1</strong><small>1 cán bộ duy nhất</small></div>
                <div class="asg-ce-arrows">
                  <div class="asg-ce-edge">x(CB1, s1) = 1 ➔ <span>s1: 01/06 · 07:00–09:30 (C=1)</span></div>
                  <div class="asg-ce-edge">x(CB1, s2) = 1 ➔ <span>s2: 01/06 · 07:00–09:30 (C=1)</span></div>
                </div>
              </div>
            `}
          </div>
        </div>
      `;

      const slider = $('m2-mean-slider');
      if (slider) slider.addEventListener('input', e => {
        state.m2Mean = Number(e.target.value);
        renderM2Lab(container);
      });
      const reset = $('m2-mean-reset');
      if (reset) reset.addEventListener('click', () => {
        state.m2Mean = 716 / 73;
        renderM2Lab(container);
      });
      container.querySelectorAll('[data-m2-prof]').forEach(b => {
        b.addEventListener('click', () => {
          state.m2Profile = b.dataset.m2Prof;
          renderM2Lab(container);
        });
      });
    }

    /* ======================================================================
       VISUALIZER 3: M3 MULTI-PERIOD DFA AUDITOR & CB002 8-VS-7 CERTIFICATE
       ====================================================================== */
    function auditPeriodTokens(rawStr) {
      const VALID = new Set(['-', 'M', 'A', 'N', 'MA', 'MN', 'AN', 'MAN']);
      const tokens = rawStr.split(/[\s,;]+/).map(t => t.trim().toUpperCase()).filter(Boolean);
      const clean = [];
      for (const t of tokens) {
        if (VALID.has(t)) clean.push(t);
        else {
          // Allow typing compact string like MMMAAA
          for (const ch of t) if (VALID.has(ch)) clean.push(ch);
        }
      }
      if (!clean.length) clean.push('-');

      const trackM = [], trackA = [], trackN = [], tempProj = [], balProj = [];
      for (const tok of clean) {
        const hasM = tok.includes('M'), hasA = tok.includes('A'), hasN = tok.includes('N');
        trackM.push(hasM ? 'M' : '-');
        trackA.push(hasA ? 'A' : '-');
        trackN.push(hasN ? 'N' : '-');
        tempProj.push(hasN ? 'N' : ((hasM || hasA) ? 'M' : '-'));
        const diff = (hasM ? 1 : 0) - (hasA ? 1 : 0);
        balProj.push(diff === 1 ? 'M' : (diff === -1 ? 'A' : '-'));
      }

      // Run 4 DFAs faithfully matching m3_automata/rules.py & fairness.py
      let cState = 'q0', cFailDay = -1;
      let nState = 'ready', nFailDay = -1;
      let rBits = '', rTrap = false, rFailDay = -1;
      let bDiff = 0, bTrap = false, bFailDay = -1;
      const prefixDiffs = [0];

      for (let d = 0; d < clean.length; d++) {
        const ts = tempProj[d];
        const bs = balProj[d];
        // 1. max_consecutive_work (<= 2)
        if (cState !== 'trap') {
          if (ts === '-') cState = 'q0';
          else if (cState === 'q0') cState = 'q1';
          else if (cState === 'q1') cState = 'q2';
          else { cState = 'trap'; cFailDay = d + 1; }
        }
        // 2. night_rest
        if (nState !== 'trap') {
          if (nState === 'ready') nState = (ts === 'N') ? 'rest' : 'ready';
          else if (nState === 'rest') {
            if (ts === '-') nState = 'ready';
            else { nState = 'trap'; nFailDay = d + 1; }
          }
        }
        // 3. rolling_work_days (<= 4 in every complete 7-day window)
        if (!rTrap) {
          const bits = rBits + (ts === '-' ? '0' : '1');
          if (bits.length === 7 && (bits.match(/1/g) || []).length > 4) {
            rTrap = true; rFailDay = d + 1;
          } else {
            rBits = bits.slice(-6);
          }
        }
        // 4. bounded_balance (|diff| <= 2)
        const stepDelta = bs === 'M' ? 1 : (bs === 'A' ? -1 : 0);
        bDiff += stepDelta;
        prefixDiffs.push(bDiff);
        if (!bTrap && Math.abs(bDiff) > 2) {
          bTrap = true; bFailDay = d + 1;
        }
      }

      const res = {
        tokens: clean, trackM, trackA, trackN, tempProj, balProj, prefixDiffs,
        consecOk: cState !== 'trap', consecState: cState, consecFailDay: cFailDay,
        nightOk: nState === 'ready', nightState: nState, nightFailDay: nFailDay,
        rollingOk: !rTrap, rollingFailDay: rFailDay,
        boundedOk: !bTrap, boundedFailDay: bFailDay,
        exactFinalOk: bDiff === 0, finalDiff: bDiff
      };
      return res;
    }

    function renderM3Lab(container) {
      const a = auditPeriodTokens(state.m3Tokens);
      // Prefix balance SVG chart
      const W = 450, H = 148, padL = 36, padR = 16, padT = 16, padB = 26;
      const nDays = a.tokens.length;
      const maxAbs = Math.max(3, ...a.prefixDiffs.map(v => Math.abs(v)));
      const sx = idx => padL + (idx / Math.max(1, nDays)) * (W - padL - padR);
      const sy = v => padT + ((maxAbs - v) / (2 * maxAbs)) * (H - padT - padB);
      const pts = a.prefixDiffs.map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');

      container.innerHTML = `
        <div class="asg-two-col">
          <!-- Lab 3A: Daily Period-Set & 4-DFA Live Auditor -->
          <div class="card asg-viz-card">
            <div class="card-header">
              <div class="card-title">🤖 Lab 3A: Trình Kiểm toán Tập buổi Ngày &amp; 4 DFA (<code>presence.py</code>)</div>
              <span class="badge badge-amber">8 token: -,M,A,N,MA,MN,AN,MAN</span>
            </div>
            <div class="asg-preset-strip mb-2">
              <button type="button" class="btn btn-sm" data-m3-seq="MA, MN, -, M, A, -, M, A, -">Ngày hỗn hợp (MA, MN)</button>
              <button type="button" class="btn btn-sm" data-m3-seq="M, M, M, A, A, A">Bẫy MMMAAA</button>
              <button type="button" class="btn btn-sm" data-m3-seq="M, A, -, N">Ca tối ngày cuối</button>
              <button type="button" class="btn btn-sm" data-m3-seq="M, M, -, M, M, -, M">Vượt 4/7 ngày</button>
              <button type="button" class="btn btn-sm" data-m3-seq="M, A, -, N, -, A, M">Đạt cả 4 DFA</button>
            </div>
            <div class="flex gap-2 mb-2">
              <input type="text" id="m3-tokens-input" class="mono w-full" value="${esc(state.m3Tokens)}" placeholder="VD: MA, MN, -, M, A, -">
              <button type="button" class="btn btn-primary btn-sm" id="m3-run-btn" style="flex-shrink:0">▶ Kiểm toán</button>
            </div>
            <div class="asg-tracks-table">
              <div class="asg-track-row"><span>Token ngày</span>${a.tokens.map(t => `<code class="${t.length > 1 ? 'tok-mix' : ''}">${t}</code>`).join('')}</div>
              <div class="asg-track-row"><span>Track M / A / N</span>${a.tokens.map((_, i) => `<code>${a.trackM[i]}${a.trackA[i]}${a.trackN[i]}</code>`).join('')}</div>
              <div class="asg-track-row"><span>Chiếu Thời gian</span>${a.tempProj.map(t => `<code class="tok-temp">${t}</code>`).join('')}</div>
              <div class="asg-track-row"><span>Chiếu Cân bằng</span>${a.balProj.map(t => `<code class="tok-bal">${t}</code>`).join('')}</div>
            </div>
            <div class="asg-dfa-verdicts mt-2">
              <div class="asg-verdict ${a.consecOk ? 'v-ok' : 'v-fail'}"><strong>1. Tối đa 2 ngày liên tiếp</strong><span>${a.consecOk ? `✅ Chấp nhận (${a.consecState})` : `❌ Rơi vào trap ở Ngày ${a.consecFailDay}`}</span></div>
              <div class="asg-verdict ${a.nightOk ? 'v-ok' : 'v-fail'}"><strong>2. Nghỉ sau ca tối</strong><span>${a.nightOk ? '✅ Chấp nhận (ready)' : (a.nightState === 'rest' ? '❌ Từ chối: kết thúc ở trạng thái rest (thiếu ngày nghỉ sau ca tối cuối!)' : `❌ Rơi vào trap ở Ngày ${a.nightFailDay}`)}</span></div>
              <div class="asg-verdict ${a.rollingOk ? 'v-ok' : 'v-fail'}"><strong>3. Tối đa 4 ngày / cửa sổ 7 ngày</strong><span>${a.rollingOk ? '✅ Chấp nhận' : `❌ Quá 4 ngày làm tại cửa sổ kết thúc Ngày ${a.rollingFailDay}`}</span></div>
              <div class="asg-verdict ${a.boundedOk ? 'v-ok' : 'v-fail'}"><strong>4. Cân bằng Sáng–Chiều (|Δ| ≤ 2)</strong><span>${a.boundedOk ? `✅ Chấp nhận (cuối: Δ=${a.finalDiff})` : `❌ Vượt biên ±2 ở Ngày ${a.boundedFailDay}`} • Tổng cuối bằng nhau: ${a.exactFinalOk ? 'Có (Δ=0)' : `Không (Δ=${a.finalDiff})`}</span></div>
            </div>
            <svg viewBox="0 0 ${W} ${H}" class="asg-chart-svg mt-2" role="img" aria-label="Biểu đồ hiệu tiền tố Sáng trừ Chiều">
              <rect x="${padL}" y="${sy(2)}" width="${W - padL - padR}" height="${sy(-2) - sy(2)}" fill="rgba(16,185,129,0.09)"/>
              <line x1="${padL}" y1="${sy(2)}" x2="${W - padR}" y2="${sy(2)}" stroke="var(--rose)" stroke-dasharray="4,3"/>
              <line x1="${padL}" y1="${sy(-2)}" x2="${W - padR}" y2="${sy(-2)}" stroke="var(--rose)" stroke-dasharray="4,3"/>
              <line x1="${padL}" y1="${sy(0)}" x2="${W - padR}" y2="${sy(0)}" stroke="var(--border-strong)"/>
              <text x="${padL - 6}" y="${sy(2) + 4}" text-anchor="end" fill="var(--rose)" font-size="10">+2</text>
              <text x="${padL - 6}" y="${sy(0) + 4}" text-anchor="end" fill="var(--text-muted)" font-size="10">0</text>
              <text x="${padL - 6}" y="${sy(-2) + 4}" text-anchor="end" fill="var(--rose)" font-size="10">-2</text>
              <polyline points="${pts}" fill="none" stroke="var(--cyan)" stroke-width="2.4"/>
              ${a.prefixDiffs.map((v, i) => `<circle cx="${sx(i).toFixed(1)}" cy="${sy(v).toFixed(1)}" r="3.8" fill="${Math.abs(v) > 2 ? 'var(--rose)' : 'var(--emerald)'}"/>`).join('')}
              <text x="${W - padR}" y="${H - 6}" text-anchor="end" fill="var(--text-muted)" font-size="10">Đường hiệu tiền tố Δ_d = #M - #A (vùng xanh: [-2, +2])</text>
            </svg>
          </div>

          <!-- Lab 3B: Minimization Funnel + CB002 8-vs-7 Infeasibility Certificate -->
          <div class="card asg-viz-card">
            <div class="card-header">
              <div class="card-title">🚫 Lab 3B: Thu gọn Trạng thái &amp; Chứng chỉ Vô nghiệm <code>CB002</code></div>
              <span class="badge badge-rose">8 cầu &gt; 7 cung</span>
            </div>
            <div class="asg-funnel mb-3">
              <div class="asg-funnel-row">
                <span class="asg-funnel-lbl">3 luật thời gian (4×3×128)</span>
                <div class="asg-funnel-steps">
                  <span class="f-step f-cart">1.536 Đề-các</span> → <span class="f-step f-reach">404 Khả đạt</span> → <span class="f-step f-min">20 Tối tiểu</span>
                </div>
              </div>
              <div class="asg-funnel-row">
                <span class="asg-funnel-lbl">4 luật (+ Cân bằng c=2)</span>
                <div class="asg-funnel-steps">
                  <span class="f-step f-cart">9.216 Đề-các</span> → <span class="f-step f-reach">2.163 Khả đạt</span> → <span class="f-step f-min">96 Tối tiểu</span>
                </div>
              </div>
            </div>
            <svg viewBox="0 0 460 228" class="asg-chart-svg" role="img" aria-label="Chứng chỉ vô nghiệm CB002 ngày 22-23 tháng 5">
              <!-- Day 1 Box -->
              <rect x="14" y="18" width="186" height="106" rx="12" fill="var(--bg-input)" stroke="var(--amber)" stroke-width="1.8"/>
              <text x="107" y="40" text-anchor="middle" fill="var(--amber)" font-size="12.5" font-weight="700">22/05/2026 — Ca Tối (N)</text>
              <text x="107" y="61" text-anchor="middle" fill="var(--text-primary)" font-size="11.5">Nhu cầu bắt buộc: 2 giám thị</text>
              <text x="107" y="80" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Khả dụng theo Proxy: chỉ 2 người</text>
              <rect x="44" y="90" width="126" height="24" rx="6" fill="var(--amber-dim)" stroke="var(--amber)"/>
              <text x="107" y="106" text-anchor="middle" fill="var(--amber)" font-size="11" font-weight="700">Bắt buộc: CB002 + 1</text>

              <!-- Day 2 Box -->
              <rect x="260" y="18" width="186" height="106" rx="12" fill="var(--bg-input)" stroke="var(--cyan)" stroke-width="1.8"/>
              <text x="353" y="40" text-anchor="middle" fill="var(--cyan)" font-size="12.5" font-weight="700">23/05/2026 — Ca Chiều (A)</text>
              <text x="353" y="61" text-anchor="middle" fill="var(--text-primary)" font-size="11.5">Nhu cầu bắt buộc: 6 giám thị</text>
              <text x="353" y="80" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Khả dụng theo Proxy: chỉ 6 người</text>
              <rect x="290" y="90" width="126" height="24" rx="6" fill="var(--cyan-dim)" stroke="var(--cyan)"/>
              <text x="353" y="106" text-anchor="middle" fill="var(--cyan)" font-size="11" font-weight="700">Bắt buộc: CB002 + 5</text>

              <!-- Conflict Arrow -->
              <line x1="202" y1="102" x2="256" y2="102" stroke="var(--rose)" stroke-width="2.5" stroke-dasharray="4,3"/>
              <text x="230" y="92" text-anchor="middle" fill="var(--rose)" font-size="10.5" font-weight="800">CẤM!</text>
              <text x="230" y="118" text-anchor="middle" fill="var(--rose)" font-size="9.5">night_rest</text>

              <!-- Bottom Certificate Box -->
              <rect x="14" y="142" width="432" height="74" rx="12" fill="var(--rose-dim)" stroke="var(--rose)" stroke-width="1.6"/>
              <text x="230" y="164" text-anchor="middle" fill="var(--rose)" font-size="12.5" font-weight="800">CHỨNG CHỈ VÔ NGHIỆM ĐỘC LẬP (diagnostics.py)</text>
              <text x="230" y="185" text-anchor="middle" fill="var(--text-primary)" font-size="10">Tổng cầu 2 ngày = 2 + 6 = 8 lượt • Cung tối đa toàn đội = 1 + 5 + 1(CB002) = 7 lượt</text>
              <text x="230" y="204" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Thiếu hụt tối thiểu (shortfall) = 1 lượt ⇒ Temporal ILP chắc chắn INFEASIBLE!</text>
            </svg>
            <div class="callout mt-2">
              <strong>Lưu ý về 46/73 vs 37/73 trên lịch gốc:</strong> Trong dữ liệu thực tế trước tối ưu, có <strong>46/73</strong> người đạt 3 luật thời gian, <strong>58/73</strong> đạt cân bằng bị chặn, <strong>37/73</strong> đạt cả hai và <strong>27/73</strong> cân bằng tổng cuối cùng.
            </div>
          </div>
        </div>
      `;

      const runAudit = () => {
        const inp = $('m3-tokens-input');
        if (inp) state.m3Tokens = inp.value;
        renderM3Lab(container);
      };
      const runBtn = $('m3-run-btn');
      if (runBtn) runBtn.addEventListener('click', runAudit);
      const inp = $('m3-tokens-input');
      if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') runAudit(); });
      container.querySelectorAll('[data-m3-seq]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.m3Tokens = btn.dataset.m3Seq;
          renderM3Lab(container);
        });
      });
    }

    /* ======================================================================
       VISUALIZER 4: M4 INTERACTIVE FATIGUE, SENSITIVITY & DUTY PULSE LAB
       ====================================================================== */
    function renderM4Lab(container) {
      const a = state.m4A;
      const r = state.m4R;
      const b = ((1 - a) * MEAN_L + r * MEAN_R) / MEAN_L;
      const Fstar = MEAN_L; // 2.542872 preserved by calibration
      const H = 2 * Fstar;  // 5.085743

      // Exact 73-staff 4-block simulation matching m4_dynamics/fatigue.py & sensitivity.py
      const obs = AD.M4_OBSERVED_BLOCKS;
      const finals = obs.staffLR.map(sRow => {
        let f = 0;
        for (let idx = 0; idx < sRow.length; idx++) {
          const [L, R] = sRow[idx];
          const days = obs.blockDays[idx];
          const target = (b * (L * 7 / days) - r * (R * 7 / days)) / (1 - a);
          const q = Math.pow(a, days / 7);
          f = q * f + (1 - q) * target;
        }
        return f;
      });
      const fHi0 = Math.max(...finals);
      const fLo0 = Math.min(...finals);
      const err0 = Math.max(...finals.map(v => Math.abs(v - Fstar)));
      let convWeek = err0 <= 1e-8 ? 0 : Math.ceil((Math.log(1e-8) - Math.log(err0)) / Math.log(a));
      while (Math.pow(a, convWeek) * err0 > 1e-8) convWeek++;
      while (convWeek > 0 && Math.pow(a, convWeek - 1) * err0 <= 1e-8) convWeek--;

      let chartHtml = '';
      if (state.m4View === 'steady') {
        const W = 880, Hsvg = 250, padL = 50, padR = 24, padT = 18, padB = 34;
        const weeks = 16;
        const yMin = Math.min(0, Math.floor(fLo0) - 0.5);
        const yMax = Math.max(12.5, Math.ceil(fHi0) + 0.5);
        const sx = w => padL + (w / weeks) * (W - padL - padR);
        const sy = y => Hsvg - padB - ((y - yMin) / (yMax - yMin)) * (Hsvg - padT - padB);
        const hiPts = [], loPts = [];
        for (let w = 0; w <= weeks; w++) {
          hiPts.push(`${sx(w).toFixed(1)},${sy(Fstar + Math.pow(a, w) * (fHi0 - Fstar)).toFixed(1)}`);
          loPts.push(`${sx(w).toFixed(1)},${sy(Fstar + Math.pow(a, w) * (fLo0 - Fstar)).toFixed(1)}`);
        }
        const yStep = yMax > 14 ? 4 : 2;
        const yTicks = [];
        for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax; v += yStep) yTicks.push(v);
        chartHtml = `
          <svg viewBox="0 0 ${W} ${Hsvg}" class="asg-chart-svg asg-chart-wide" role="img" aria-label="Quỹ đạo hội tụ mệt mỏi dưới đầu vào chung">
            ${yTicks.map(yv => `
              <line x1="${padL}" y1="${sy(yv)}" x2="${W - padR}" y2="${sy(yv)}" stroke="var(--border)" stroke-dasharray="3,3"/>
              <text x="${padL - 8}" y="${sy(yv) + 4}" text-anchor="end" fill="var(--text-muted)" font-size="11">${yv}</text>
            `).join('')}
            ${[0, 2, 4, 6, 8, 10, 12, 14, 16].map(wv => `
              <text x="${sx(wv)}" y="${Hsvg - padB + 17}" text-anchor="middle" fill="var(--text-secondary)" font-size="11">${wv}</text>
            `).join('')}
            <line x1="${padL}" y1="${Hsvg - padB}" x2="${W - padR}" y2="${Hsvg - padB}" stroke="var(--text-muted)"/>
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${Hsvg - padB}" stroke="var(--text-muted)"/>
            <!-- Planning threshold H = 2F* -->
            <line x1="${padL}" y1="${sy(H)}" x2="${W - padR}" y2="${sy(H)}" stroke="var(--amber)" stroke-width="1.5" stroke-dasharray="6,4"/>
            <text x="${W - padR - 6}" y="${sy(H) - 6}" text-anchor="end" fill="var(--amber)" font-size="11" font-weight="700">Ngưỡng quy hoạch H = 2F* = ${H.toFixed(2)}</text>
            <!-- Equilibrium F* -->
            <line x1="${padL}" y1="${sy(Fstar)}" x2="${W - padR}" y2="${sy(Fstar)}" stroke="var(--emerald)" stroke-width="1.7" stroke-dasharray="6,4"/>
            <text x="${W - padR - 6}" y="${sy(Fstar) - 6}" text-anchor="end" fill="var(--emerald)" font-size="11" font-weight="700">Cân bằng chung F* = ${Fstar.toFixed(3)}</text>
            <!-- Trajectories -->
            <polyline points="${hiPts.join(' ')}" fill="none" stroke="var(--rose)" stroke-width="2.8"/>
            <polyline points="${loPts.join(' ')}" fill="none" stroke="var(--cyan)" stroke-width="2.8"/>
            <text x="${sx(0) + 10}" y="${sy(fHi0) + 14}" fill="var(--rose)" font-size="11.5" font-weight="700">Cao nhất: ${fHi0.toFixed(3)}</text>
            <text x="${sx(0) + 10}" y="${sy(fLo0) - 6}" fill="var(--cyan)" font-size="11.5" font-weight="700">Thấp nhất: ${fLo0.toFixed(3)}</text>
            <text x="${W - padR}" y="${Hsvg - 4}" text-anchor="end" fill="var(--text-muted)" font-size="10.5">Tuần mô phỏng n (đầu vào chung trên 73 CBCT)</text>
          </svg>
        `;
      } else if (state.m4View === 'pulse') {
        const W = 880, Hsvg = 240, padL = 52, padR = 24, padT = 24, padB = 34;
        const weeks = 10;
        const maxD = Math.max(0.8, b * 1.18);
        const bw = (W - padL - padR) / weeks;
        const sy = y => Hsvg - padB - (y / maxD) * (Hsvg - padT - padB);
        const bars = [];
        for (let w = 1; w <= weeks; w++) {
          const val = b * Math.pow(a, w - 1);
          const x = padL + (w - 1) * bw + 12;
          const h = (Hsvg - padB) - sy(val);
          bars.push(`
            <rect x="${x.toFixed(1)}" y="${sy(val).toFixed(1)}" width="${(bw - 24).toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="6" fill="var(--violet)" opacity="${Math.max(0.38, 1 - (w - 1) * 0.065)}"/>
            <text x="${(x + (bw - 24) / 2).toFixed(1)}" y="${(sy(val) - 6).toFixed(1)}" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="700">${val.toFixed(3)}</text>
            <text x="${(x + (bw - 24) / 2).toFixed(1)}" y="${Hsvg - padB + 16}" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Tuần ${w}</text>
          `);
        }
        chartHtml = `
          <svg viewBox="0 0 ${W} ${Hsvg}" class="asg-chart-svg asg-chart-wide" role="img" aria-label="Đáp ứng xung thêm 1 ca thi ở Tuần 1">
            <line x1="${padL}" y1="${Hsvg - padB}" x2="${W - padR}" y2="${Hsvg - padB}" stroke="var(--text-muted)"/>
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${Hsvg - padB}" stroke="var(--text-muted)"/>
            ${bars.join('')}
            <text x="${W - padR}" y="${Hsvg - 4}" text-anchor="end" fill="var(--text-muted)" font-size="10.5">Độ lệch trên cân bằng ΔF<tspan font-size="7.5" dy="2.5">n</tspan><tspan dy="-2.5"> = b·a</tspan><tspan font-size="7.5" dy="-3.5">n−1</tspan><tspan dy="3.5"> sau xung +1 ca vào ngày đã làm việc ở Tuần 1</tspan></text>
          </svg>
        `;
      } else {
        chartHtml = `
          <div class="asg-compare-bars">
            ${[
              { label: 'Lịch gốc (Observed) — Đỉnh 16 · 19 lượt vượt ngưỡng H', val: 17.286353, max: 18, color: 'var(--rose)' },
              { label: 'Lịch tham chiếu M2 — Đỉnh 10 · 14 lượt vượt ngưỡng H', val: 6.260163, max: 18, color: 'var(--amber)' },
              { label: 'Lịch tối ưu Ngưỡng M4 — Đỉnh 10 · 9 lượt vượt ngưỡng H', val: 4.727946, max: 18, color: 'var(--emerald)' }
            ].map(row => `
              <div class="asg-bar-item">
                <div class="asg-bar-meta"><span>${row.label}</span><strong style="color:${row.color}">${row.val.toFixed(6)}</strong></div>
                <div class="asg-bar-track"><div class="asg-bar-fill" style="width:${(row.val / row.max) * 100}%;background:${row.color}"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="callout mt-2">
            <strong>Điểm nổi bật:</strong> Cả lịch M2 tham chiếu lẫn lịch tối ưu M4 đều giữ nguyên tải đỉnh <strong>10 ca</strong> và phạt gốc M2 <strong>297.969589</strong>, nhưng sắp xếp lại thời điểm coi thi đã giảm tổng phần vượt ngưỡng ${mdInline('$H = 5.085743$')} từ <strong>6.260163</strong> xuống còn <strong>4.727946</strong> (tổng mục tiêu giảm từ 307.046826 xuống 304.825110).
          </div>
        `;
      }

      container.innerHTML = `
        <div class="card asg-viz-card">
          <div class="card-header">
            <div class="card-title">📈 Lab 4: Bộ mô phỏng Hệ Động lực Mệt mỏi, Độ nhạy &amp; Xung +1 Ca (<code>fatigue.py</code>)</div>
            <div class="flex flex-wrap gap-1">
              <button type="button" class="btn btn-sm ${state.m4View === 'steady' ? 'btn-primary' : ''}" data-m4-view="steady">📉 Hội tụ đầu vào chung</button>
              <button type="button" class="btn btn-sm ${state.m4View === 'pulse' ? 'btn-primary' : ''}" data-m4-view="pulse">⚡ Đáp ứng xung +1 ca</button>
              <button type="button" class="btn btn-sm ${state.m4View === 'compare' ? 'btn-primary' : ''}" data-m4-view="compare">🏆 So sánh Ngưỡng M4</button>
            </div>
          </div>
          <div class="asg-slider-row mb-2">
            <label><span>Hệ số lưu giữ <em>a</em> = <strong>${a.toFixed(2)}</strong></span>
              <input type="range" id="m4-a-slider" min="0.15" max="0.90" step="0.05" value="${a.toFixed(2)}">
            </label>
            <label><span>Hồi phục ngày nghỉ <em>r</em> = <strong>${r.toFixed(2)}</strong></span>
              <input type="range" id="m4-r-slider" min="0.02" max="0.25" step="0.01" value="${r.toFixed(2)}">
            </label>
            <div class="asg-preset-strip">
              <button type="button" class="btn btn-sm" data-m4-ar="0.25,0.10">a=0.25</button>
              <button type="button" class="btn btn-sm btn-emerald" data-m4-ar="0.50,0.10">Chuẩn (0.5, 0.1)</button>
              <button type="button" class="btn btn-sm" data-m4-ar="0.75,0.10">a=0.75</button>
            </div>
          </div>
          <div class="asg-mini-metrics mb-2">
            <div><span>Hệ số tải hiệu chuẩn ${mdInline('$b$')}</span><strong style="color:var(--cyan)">${b.toFixed(6)}</strong></div>
            <div><span>Ổn định Jacobian ${mdInline('$J = aI$')}</span><strong style="color:var(--emerald)">Ổn định tiệm cận (${mdInline(`$\\rho=${a.toFixed(2)}$`)})</strong></div>
            <div><span>Hệ số co Phương sai / tuần</span><strong style="color:var(--violet)">${mdInline(`$a^2 = ${(a * a).toFixed(4)}$`)}</strong></div>
            <div><span>Số tuần đạt sai số ${mdInline('$10^{-8}$')}</span><strong style="color:var(--amber)">Tuần ${convWeek}</strong></div>
          </div>
          ${chartHtml}
        </div>
      `;

      const aSl = $('m4-a-slider'), rSl = $('m4-r-slider');
      if (aSl) aSl.addEventListener('input', e => { state.m4A = Number(e.target.value); renderM4Lab(container); });
      if (rSl) rSl.addEventListener('input', e => { state.m4R = Number(e.target.value); renderM4Lab(container); });
      container.querySelectorAll('[data-m4-ar]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [na, nr] = btn.dataset.m4Ar.split(',').map(Number);
          state.m4A = na; state.m4R = nr;
          renderM4Lab(container);
        });
      });
      container.querySelectorAll('[data-m4-view]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.m4View = btn.dataset.m4View;
          renderM4Lab(container);
        });
      });
    }

    /* ======================================================================
       VISUALIZER 5: M5 STREAMLIT WEEKLY PIPELINE INSPECTOR
       ====================================================================== */
    function renderM5Lab(container) {
      const wk = AD.M5_WEEKS.find(w => w.id === state.m5WeekId) || AD.M5_WEEKS[0];
      const enforce = state.m5Enforce;
      const isFallback = enforce && wk.isTerminalNightDemo;
      const shownLabel = !enforce ? 'M2' : (isFallback ? 'M2 (Fallback an toàn)' : wk.enforcedLabel);
      const shaMatch = !wk.isTerminalNightDemo;

      container.innerHTML = `
        <div class="card asg-viz-card">
          <div class="card-header">
            <div class="card-title">🖥️ Lab 5: Mô phỏng Luồng Xử lý Tương tác của Ứng dụng Streamlit (<code>app/analysis_models.py</code>)</div>
            <span class="badge badge-violet">5/5 kiểm thử check_app.py</span>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div class="asg-preset-strip">
              ${AD.M5_WEEKS.map(w => `
                <button type="button" class="btn btn-sm ${state.m5WeekId === w.id ? (w.isTerminalNightDemo ? 'btn-rose' : 'btn-primary') : ''}" data-m5-wk="${w.id}">${esc(w.label)}</button>
              `).join('')}
            </div>
            <label class="asg-toggle-pill">
              <input type="checkbox" id="m5-enforce-toggle" ${enforce ? 'checked' : ''}>
              <span>🔒 Bật Temporal Enforcement (Ép DFA 20 trạng thái)</span>
            </label>
          </div>
          <div class="asg-m5-flow">
            <div class="asg-m5-step step-ok">
              <div class="asg-m5-head">Bước 1 · M1 SAT</div>
              <strong>✅ ${wk.sat}</strong>
              <p>Rút mẫu ${wk.sessions} ca từ tuần đã chọn bằng <code>make_seeded_slice</code> và kiểm chứng PySAT.</p>
            </div>
            <div class="asg-m5-step step-ok">
              <div class="asg-m5-head">Bước 2 · M2 ILP (10s/vòng)</div>
              <strong>Peak: ${wk.m2Peak} · Phạt: ${wk.m2Penalty.toFixed(4)}</strong>
              <p>Tối ưu 2 giai đoạn với nguyện vọng đồng bộ từ toàn bộ workbook.</p>
            </div>
            <div class="asg-m5-step ${isFallback ? 'step-warn' : (enforce || wk.m2DfaAccepted ? 'step-ok' : 'step-warn')}">
              <div class="asg-m5-head">Bước 3 · M3 ${enforce ? 'Enforce + Audit' : 'Chỉ Audit'}</div>
              <strong>Nhãn hiển thị: ${esc(shownLabel)}</strong>
              <p>${esc(enforce ? wk.enforcedNote : wk.m2AuditNote)}</p>
            </div>
            <div class="asg-m5-step ${shaMatch ? 'step-ok' : 'step-warn'}">
              <div class="asg-m5-head">Bước 4 · M4 Fatigue &amp; SHA-256</div>
              <strong>${shaMatch ? '🔐 SHA-256 Khớp (Nạp toàn khóa)' : '⚠ SHA-256 Khác (Ẩn toàn khóa)'}</strong>
              <p>${shaMatch
                ? 'Workbook và seed khớp với <code>course_reference.json</code> → hiển thị song song M2 Reference (6.26) & M4 Threshold (4.73) trên trục riêng biệt.'
                : 'Đây là workbook tải lên khác với dữ liệu gốc → chỉ vẽ mệt mỏi của file mới và ẩn quỹ đạo toàn khóa cũ để tránh nhầm số liệu!'}</p>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-m5-wk]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.m5WeekId = btn.dataset.m5Wk;
          renderM5Lab(container);
        });
      });
      const tog = $('m5-enforce-toggle');
      if (tog) tog.addEventListener('change', e => {
        state.m5Enforce = !!e.target.checked;
        renderM5Lab(container);
      });
    }

    /* ======================================================================
       QUIZ & OWNERSHIP-CHECK MOCK EXAM ENGINE (30 QUESTIONS)
       ====================================================================== */
    function renderQuizView(host) {
      if (state.mockActive) {
        renderMockExamView(host);
        return;
      }

      const qs = QD.QUESTIONS;
      const stats = getQuizStats();
      const qTerm = state.quizSearch.trim().toLowerCase();
      const filtered = qs.filter(q => {
        if (state.quizFilter !== 'all' && q.module !== state.quizFilter) return false;
        if (qTerm && !(q.question + ' ' + q.source + ' ' + q.explanation).toLowerCase().includes(qTerm)) return false;
        return true;
      });

      const cardsHtml = filtered.map((q, idx) => {
        const chosen = state.quizAnswers[q.id];
        const answered = chosen !== undefined;
        const isCorrect = answered && chosen === q.correct;
        const letters = ['A', 'B', 'C', 'D'];
        return `
          <div class="card asg-q-card ${answered ? (isCorrect ? 'q-right' : 'q-wrong') : ''}">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="badge badge-cyan">Câu ${qs.indexOf(q) + 1}/${qs.length}</span>
                <span class="badge badge-violet">${esc(QD.MODULE_LABELS[q.module] || q.module)}</span>
                <span class="badge ${q.difficulty === 'Khó' ? 'badge-rose' : (q.difficulty === 'Trung bình' ? 'badge-amber' : 'badge-emerald')}">${esc(q.difficulty)}</span>
              </div>
              <code class="text-xs text-muted">${esc(q.source)}</code>
            </div>
            <div class="asg-q-text">${mdInline(q.question)}</div>
            <div class="asg-q-options">
              ${q.options.map((opt, oi) => {
                let cls = 'asg-opt-btn';
                if (answered) {
                  if (oi === q.correct) cls += ' opt-correct';
                  else if (oi === chosen) cls += ' opt-wrong';
                }
                return `
                  <button type="button" class="${cls}" data-q-id="${q.id}" data-opt-idx="${oi}">
                    <span class="asg-opt-letter">${letters[oi]}</span>
                    <span class="asg-opt-body">${mdInline(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>
            ${answered ? `
              <div class="asg-q-explain ${isCorrect ? 'exp-ok' : 'exp-bad'}">
                <strong>${isCorrect ? '✅ Chính xác!' : `❌ Chưa đúng — Đáp án chuẩn là ${letters[q.correct]}.`}</strong>
                <div class="mt-1">${mdInline(q.explanation)}</div>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      host.innerHTML = `
        <div class="card mb-3">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <h3 style="font-size:16px">🎯 Ngân hàng ${qs.length} Câu Kiểm tra Sở hữu (Ownership-Check MCQs)</h3>
              <p class="text-sm text-muted">Bao phủ toàn bộ công thức, quyết định thiết kế, bẫy lý thuyết, kết quả thực nghiệm của repo <code>${esc(AD.META.repoName)}</code> và toàn bộ <strong>8 câu mẫu chính thức từ Phụ lục A của Assignment Brief v1.0</strong>.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="badge badge-emerald" style="padding:6px 12px;font-size:12.5px">Đã đúng: ${stats.correct} / ${stats.total} (Đã làm: ${stats.answered})</span>
              <button type="button" class="btn btn-primary btn-sm" id="asg-start-mock-15">🔥 Thi thử Ownership (15 câu)</button>
              <button type="button" class="btn btn-amber btn-sm" id="asg-start-mock-30">🏆 Thi toàn bộ ${qs.length} câu</button>
              <button type="button" class="btn btn-rose btn-sm" id="asg-quiz-reset">↺ Xóa đáp án</button>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 mb-2">
            <input type="text" id="asg-quiz-search" value="${esc(state.quizSearch)}" placeholder="🔍 Tìm câu hỏi (VD: Sinz, CB002, SHA-256, Jacobian, 161, overlap, 5.085...)" style="flex:1 1 240px;min-width:0">
          </div>
          <div class="asg-preset-strip">
            ${Object.entries(QD.MODULE_LABELS).map(([key, lbl]) => `
              <button type="button" class="btn btn-sm ${state.quizFilter === key ? 'btn-primary' : ''}" data-q-filter="${key}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <div class="asg-q-list">${cardsHtml || '<div class="card text-muted">Không có câu hỏi nào khớp từ khóa tìm kiếm.</div>'}</div>
      `;

      const searchEl = $('asg-quiz-search');
      if (searchEl) searchEl.addEventListener('input', e => {
        state.quizSearch = e.target.value;
        renderQuizView(host);
        const refocus = $('asg-quiz-search');
        if (refocus) { refocus.focus(); refocus.setSelectionRange(refocus.value.length, refocus.value.length); }
      });
      host.querySelectorAll('[data-q-filter]').forEach(b => {
        b.addEventListener('click', () => {
          state.quizFilter = b.dataset.qFilter;
          renderQuizView(host);
        });
      });
      host.querySelectorAll('[data-q-id]').forEach(b => {
        b.addEventListener('click', () => {
          const qid = b.dataset.qId;
          const oi = Number(b.dataset.optIdx);
          state.lastQuizId = qid;
          state.quizAnswers[qid] = oi;
          saveQuizAnswers(state.quizAnswers);
          renderAll();
          notifyBridge();
        });
      });
      const resetBtn = $('asg-quiz-reset');
      if (resetBtn) resetBtn.addEventListener('click', () => {
        state.quizAnswers = {};
        saveQuizAnswers({});
        renderAll();
        notifyBridge();
      });
      const startMock = (count) => {
        const pool = [...QD.QUESTIONS];
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        state.mockItems = pool.slice(0, Math.min(count, pool.length));
        state.mockAnswers = {};
        state.mockSubmitted = false;
        state.mockActive = true;
        state.mockSize = state.mockItems.length;
        renderQuizView(host);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      const m15 = $('asg-start-mock-15');
      if (m15) m15.addEventListener('click', () => startMock(15));
      const m30 = $('asg-start-mock-30');
      if (m30) m30.addEventListener('click', () => startMock(QD.QUESTIONS.length));
    }

    function renderMockExamView(host) {
      const items = state.mockItems;
      const letters = ['A', 'B', 'C', 'D'];
      const answeredCount = Object.keys(state.mockAnswers).length;

      let summaryHtml = '';
      if (state.mockSubmitted) {
        let correct = 0;
        const byMod = {};
        items.forEach(q => {
          byMod[q.module] = byMod[q.module] || { ok: 0, total: 0 };
          byMod[q.module].total++;
          if (state.mockAnswers[q.id] === q.correct) {
            correct++;
            byMod[q.module].ok++;
          }
        });
        const score10 = ((correct / items.length) * 10).toFixed(2);
        const modRows = Object.entries(byMod)
          .sort((a, b) => (a[1].ok / a[1].total) - (b[1].ok / b[1].total))
          .map(([m, v]) => {
            const pct = Math.round((v.ok / v.total) * 100);
            return `<div class="asg-bar-item">
              <div class="asg-bar-meta"><span>${esc(QD.MODULE_LABELS[m] || m)}</span><strong>${v.ok}/${v.total} (${pct}%)</strong></div>
              <div class="asg-bar-track"><div class="asg-bar-fill" style="width:${pct}%;background:${pct >= 80 ? 'var(--emerald)' : (pct >= 50 ? 'var(--amber)' : 'var(--rose)')}"></div></div>
            </div>`;
          }).join('');
        summaryHtml = `
          <div class="card mb-3 asg-status-emerald">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 style="font-size:18px">🏁 Kết quả Thi thử Ownership Check: <strong>${score10} / 10</strong> (${correct}/${items.length} câu đúng)</h3>
              <div class="flex gap-2">
                <button type="button" class="btn btn-primary btn-sm" id="asg-mock-retry">🔄 Làm đề mới</button>
                <button type="button" class="btn btn-sm" id="asg-mock-exit">← Quay lại Ngân hàng ${QD.QUESTIONS.length} câu</button>
              </div>
            </div>
            <div class="text-sm mb-2"><strong>Phân tích độ chính xác theo từng module (từ yếu nhất → mạnh nhất):</strong></div>
            <div class="asg-compare-bars">${modRows}</div>
          </div>
        `;
      }

      host.innerHTML = `
        <div class="card mb-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 style="font-size:16px">🔥 Chế độ Thi thử Ownership Check (${items.length} câu — Ẩn đáp án đến khi nộp bài)</h3>
              <div class="text-sm text-muted">Tiến độ đã chọn: <strong>${answeredCount}/${items.length}</strong> câu.</div>
            </div>
            <div class="flex flex-wrap gap-2">
              ${!state.mockSubmitted ? `<button type="button" class="btn btn-emerald" id="asg-mock-submit">✅ Nộp bài &amp; Chấm điểm</button>` : ''}
              <button type="button" class="btn btn-sm btn-rose" id="asg-mock-exit-top">✕ Thoát chế độ thi</button>
            </div>
          </div>
        </div>
        ${summaryHtml}
        <div class="asg-q-list">
          ${items.map((q, i) => {
            const chosen = state.mockAnswers[q.id];
            const isCorrect = state.mockSubmitted && chosen === q.correct;
            return `
              <div class="card asg-q-card ${state.mockSubmitted ? (isCorrect ? 'q-right' : 'q-wrong') : ''}">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span class="badge badge-cyan">Câu ${i + 1}/${items.length}</span>
                  <span class="badge badge-violet">${esc(QD.MODULE_LABELS[q.module] || q.module)}</span>
                </div>
                <div class="asg-q-text">${mdInline(q.question)}</div>
                <div class="asg-q-options">
                  ${q.options.map((opt, oi) => {
                    let cls = 'asg-opt-btn';
                    if (!state.mockSubmitted && chosen === oi) cls += ' opt-selected';
                    if (state.mockSubmitted) {
                      if (oi === q.correct) cls += ' opt-correct';
                      else if (oi === chosen) cls += ' opt-wrong';
                    }
                    return `
                      <button type="button" class="${cls}" data-mock-qid="${q.id}" data-mock-oi="${oi}" ${state.mockSubmitted ? 'disabled' : ''}>
                        <span class="asg-opt-letter">${letters[oi]}</span>
                        <span class="asg-opt-body">${mdInline(opt)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
                ${state.mockSubmitted ? `
                  <div class="asg-q-explain ${isCorrect ? 'exp-ok' : 'exp-bad'}">
                    <strong>${isCorrect ? '✅ Chính xác!' : `❌ Đáp án đúng: ${letters[q.correct]}.`}</strong>
                    <div class="mt-1">${mdInline(q.explanation)}</div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;

      host.querySelectorAll('[data-mock-qid]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.lastQuizId = btn.dataset.mockQid;
          state.mockAnswers[btn.dataset.mockQid] = Number(btn.dataset.mockOi);
          renderMockExamView(host);
          notifyBridge();
        });
      });
      const submitBtn = $('asg-mock-submit');
      if (submitBtn) submitBtn.addEventListener('click', () => {
        state.mockSubmitted = true;
        // Also persist into quiz progress
        items.forEach(q => {
          if (state.mockAnswers[q.id] !== undefined) state.quizAnswers[q.id] = state.mockAnswers[q.id];
        });
        saveQuizAnswers(state.quizAnswers);
        notifyBridge();
        renderMockExamView(host);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      const exitFn = () => { state.mockActive = false; renderAll(); };
      const ex1 = $('asg-mock-exit'), ex2 = $('asg-mock-exit-top');
      if (ex1) ex1.addEventListener('click', exitFn);
      if (ex2) ex2.addEventListener('click', exitFn);
      const retryBtn = $('asg-mock-retry');
      if (retryBtn) retryBtn.addEventListener('click', () => {
        state.mockActive = false;
        renderQuizView(host);
        const btn = $(state.mockSize > 15 ? 'asg-start-mock-30' : 'asg-start-mock-15');
        if (btn) btn.click();
      });
    }

    /* Register Live Context Provider for Gemini AI Drawer & Tab 3 */
    function registerBridge() {
      if (!global.AppBridge) return;
      global.AppBridge.onProgressReset = global.AppBridge.onProgressReset || [];
      global.AppBridge.onProgressReset.push(() => {
        state.quizAnswers = {};
        state.mockActive = false;
        renderAll();
      });
      global.AppBridge.providers['assignment'] = () => {
        const curTab = SUBTABS.find(t => t.id === state.subtab);
        const stats = getQuizStats();
        let activeQBlock = '';
        let ctxId = `assignment:${state.subtab}`;
        let badgeTxt = `BTL IAP • ${curTab ? curTab.label : state.subtab}`;
        if (state.subtab === 'quiz' && QD && Array.isArray(QD.QUESTIONS)) {
          const pool = state.mockActive ? (state.mockItems || []) : QD.QUESTIONS;
          const qObj = pool.find(x => x.id === state.lastQuizId) || pool.find(x => (state.mockActive ? state.mockAnswers[x.id] : state.quizAnswers[x.id]) === undefined) || pool[0];
          if (qObj) {
            const letters = ['A', 'B', 'C', 'D'];
            const ch = state.mockActive ? state.mockAnswers[qObj.id] : state.quizAnswers[qObj.id];
            const showAns = state.mockActive ? !!state.mockSubmitted : (ch !== undefined);
            ctxId = `assignment:quiz:${qObj.id}`;
            badgeTxt = `BTL Quiz • ${qObj.id}`;
            activeQBlock = [
              `\n[CÂU HỎI QUIZ BTL ĐANG TƯƠNG TÁC — ${qObj.id}]`,
              `Đề bài: ${qObj.question}`,
              `Các phương án:\n${qObj.options.map((o, i) => `${letters[i]}. ${o}`).join('\n')}`,
              ch === undefined
                ? `Trạng thái: Người dùng chưa chọn đáp án (chỉ gợi ý nếu được hỏi, đừng vội lộ đáp án!).`
                : (showAns
                  ? `Người dùng đã chọn ${letters[ch]} (${ch === qObj.correct ? 'ĐÚNG' : 'SAI — đáp án đúng là ' + letters[qObj.correct]}). Giải thích chuẩn: ${qObj.explanation || ''}`
                  : `Người dùng đã chọn ${letters[ch]} (đang trong bài thi thử chưa nộp — đừng lộ đáp án!).`)
            ].join('\n');
          }
        }
        return {
          contextId: ctxId,
          badge: badgeTxt,
          summary: [
            `Người dùng đang ở Tab BTL Assignment (Repo ${AD.META.repoName}, seed ${AD.META.seed}, trọng số mềm (1.81, 1.45, 1.03)).`,
            `Phân mục đang mở: ${curTab ? curTab.label : state.subtab}.`,
            `Số liệu chuẩn repo: 73 CBCT, 66 ca thi, 716 lượt phân công, 23 ngày thi / 27 ngày lịch (18/05–13/06/2026), 12 cặp trùng, 3.092 cặp Busy (Observed-Day Proxy).`,
            `M1: Toy SAT (2 biến, 3 mệnh đề), Real Slice SAT (704 biến, 1.334 mệnh đề, Sinz), UNSAT Core 16 nguồn trên ca S1.`,
            `M2: ILP 2 giai đoạn giảm đỉnh 16→10 (cận dưới ⌈716/73⌉=10), phạt 627.74→297.97, bất đẳng thức siết d_i ≥ θ + (1-2θ)(w_i - k).`,
            `M3: 3 DFA thời gian 1536→404→20; 4 luật 9216→2163→96; 161 ngày hỗn hợp mở rộng 8 token; Temporal ILP INFEASIBLE do nút thắt CB002 ngày 22–23/05 (cầu 8 > cung 7).`,
            `M4: Direction B a=0.5, r=0.1, b=0.713687, F*=2.542872, H=5.085743; tối ưu ngưỡng giảm lượt vượt 14→9 và tổng vượt 6.26→4.73 giữ nguyên đỉnh 10 và phạt 297.97.`,
            `M5: Streamlit app 4 tuần (18 May bị DFA Rejected, 3 tuần kia Accepted), kiểm thử Terminal-Night fallback về M2, kiểm tra SHA-256 trước khi nạp toàn khóa.`,
            `Tiến độ Quiz BTL của người dùng: ${stats.correct}/${stats.total} câu đúng.${activeQBlock}`
          ].join('\n')
        };
      };
    }

    registerBridge();
    renderAll();
    isBootingAsg = false;

    global.AssignmentUI = {
      openSubtab(subId) {
        if (SUBTABS.some(t => t.id === subId)) {
          state.subtab = subId;
          renderAll();
          notifyBridge();
        }
      },
      getQuizStats
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
