/* ==========================================================================
   Math Modelling Visual Studio — Dynamical Systems UI Controllers (Labs 6–9)
   + Side Visualizer Modes for Tab 2 (Exam) & Tab 3 (Gemini AI)
   Covers:
   - Lab 6: discrete-1d (Linear 1D, Nonlinear Cobweb, Logistic Chaos & Bifurcation)
   - Lab 7: discrete-2d (Markov 2x2, Discrete SIR, Owls-Hawks Competing)
   - Lab 8: ode-1d      (Autonomous Phase Line + Harvesting, Euler/Heun/RK4)
   - Lab 9: ode-2d      (Phase Plane, Nullclines, Click-to-Seed RK4, Jacobian & Poincare)
   ========================================================================== */

(function (global) {
  'use strict';

  const DE = global.DynamicsEngine;
  const DR = global.DynamicsRenderer;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function numVal(id, fallback) {
    const el = $(id);
    if (!el) return fallback;
    const v = parseFloat(el.value);
    return Number.isFinite(v) ? v : fallback;
  }

  /* ========================================================================
     SHARED PRESETS FROM HCMUT LECTURES 1–4, QUIZZES & PAST EXAMS
     ======================================================================== */
  const D1_LINEAR_PRESETS = {
    digoxin:    { name: '📖 Ex 1.2 (Lecture 1) — Liều thuốc Digoxin (r=0.7, b=2.25)', r: 0.7, b: 2.25, a0: 0, steps: 15, target: '' },
    savings:    { name: '📖 Ex 1.1 (Lecture 1) — Tiết kiệm 50tr, 1.5%/tháng, rút 0.6tr', r: 1.015, b: -0.6, a0: 50, steps: 12, target: '' },
    mortgage:   { name: '📖 Vay mua nhà 500tr (0.5%/tháng, trả 5tr/tháng)', r: 1.005, b: -5, a0: 500, steps: 24, target: 0 },
    quiz3_loan: { name: '🎯 Quiz 3 HK233 — Vay $1000, lãi 2%/tháng, trả $25/tháng', r: 1.02, b: -25, a0: 1000, steps: 15, target: '' },
    deprec:     { name: '📝 Đề HK241 — Khấu hao xe giảm 15%/năm (a₀=500tr)', r: 0.85, b: 0, a0: 500, steps: 12, target: 250 },
    citi_debt:  { name: '🎯 Quiz 3 — Nợ xấu CITI: a(n+1) = 0.8 a(n) + 12 (a₀=100)', r: 0.8, b: 12, a0: 100, steps: 15, target: '' },
    rabbits:    { name: '📖 Bài toán Thỏ — tăng 20%/kỳ, săn 30 con (a₀=200)', r: 1.2, b: -30, a0: 200, steps: 12, target: '' }
  };

  const D1_NONLINEAR_PRESETS = {
    ex13_osc:   { name: '📖 Ex 1.3 (Lecture 1) — Logistic r=1.5 (Dao động hội tụ về 1)', expr: 'x + r*x*(1-x)', r: 1.5, a0: 0.2, steps: 20, xMin: 0, xMax: 1.4 },
    mono:       { name: '📈 Logistic r=0.8 (Hội tụ đơn điệu, 0 < f\'(1) < 1)', expr: 'x + r*x*(1-x)', r: 0.8, a0: 0.15, steps: 18, xMin: 0, xMax: 1.35 },
    cycle2:     { name: '🔁 Logistic r=2.2 (Chu kỳ 2 — Mất ổn định vì f\'(1) = -1.2)', expr: 'x + r*x*(1-x)', r: 2.2, a0: 0.2, steps: 26, xMin: 0, xMax: 1.4 },
    cycle4:     { name: '🔀 Logistic r=2.5 (Chu kỳ 4 — Nhân đôi chu kỳ)', expr: 'x + r*x*(1-x)', r: 2.5, a0: 0.2, steps: 30, xMin: 0, xMax: 1.45 },
    chaos:      { name: '🔥 Logistic r=2.8 (Hỗn loạn / Chaos — r > 2.57!)', expr: 'x + r*x*(1-x)', r: 2.8, a0: 0.2, steps: 36, xMin: 0, xMax: 1.45 },
    mm5_quad:   { name: '📝 MM5 / HK233 — Ánh xạ x(n+1) = r·x(1-x) với r=3.2', expr: 'r*x*(1-x)', r: 3.2, a0: 0.25, steps: 24, xMin: 0, xMax: 1.05 }
  };

  const D2_MARKOV_PRESETS = {
    hanoi_sg:   { name: '📖 Lecture 1 — Thuê xe Hà Nội ↔ Sài Gòn (0.7/0.4, 1400 xe)', a11: 0.7, a12: 0.4, a21: 0.3, a22: 0.6, x0: 1400, y0: 0, steps: 20, labelX: 'Hà Nội', labelY: 'Sài Gòn' },
    dn_hoian:   { name: '📝 Đề HK241 — Thuê xe Đà Nẵng ↔ Hội An (0.85/0.1, 1000 xe)', a11: 0.85, a12: 0.1, a21: 0.15, a22: 0.9, x0: 600, y0: 400, steps: 25, labelX: 'Đà Nẵng', labelY: 'Hội An' },
    syd_can:    { name: '📖 Handout — Thuê xe Sydney ↔ Canberra (0.6/0.3, 1000 xe)', a11: 0.6, a12: 0.3, a21: 0.4, a22: 0.7, x0: 500, y0: 500, steps: 18, labelX: 'Sydney', labelY: 'Canberra' },
    canteen:    { name: '📝 Đề HK171 — Canteen A4 ↔ C6 (0.75/0.15, 200 SV)', a11: 0.75, a12: 0.15, a21: 0.25, a22: 0.85, x0: 120, y0: 80, steps: 20, labelX: 'Canteen A4', labelY: 'Canteen C6' },
    airlines:   { name: '📖 Lecture 1 — Thị phần VNA (0.9) vs VietJet (0.7)', a11: 0.9, a12: 0.3, a21: 0.1, a22: 0.7, x0: 50, y0: 50, steps: 20, labelX: 'VNA (%)', labelY: 'VietJet (%)' },
    hk241_sis:  { name: '📝 Đề HK241 — Mô hình SIS Khỏe Hₙ ↔ Nhiễm Iₙ (0.95/0.2)', a11: 0.95, a12: 0.2, a21: 0.05, a22: 0.8, x0: 900, y0: 100, steps: 25, labelX: 'Khỏe (H)', labelY: 'Nhiễm (I)' }
  };

  const D2_SIR_PRESETS = {
    hk192:      { name: '📝 Đề HK192 — Dịch cúm N=500 (S₀=499, I₀=1, a=0.004, r=0.2)', S0: 499, I0: 1, R0: 0, a: 0.004, r: 0.2, steps: 20 },
    outbreak:   { name: '📖 Lecture 1 — Dịch bùng phát (S₀=990, I₀=10, a=0.0005, r=0.2)', S0: 990, I0: 10, R0: 0, a: 0.0005, r: 0.2, steps: 40 },
    contained:  { name: '✅ Không bùng phát (R₀ < 1: S₀=500, I₀=20, a=0.0003, r=0.25)', S0: 500, I0: 20, R0: 0, a: 0.0003, r: 0.25, steps: 25 }
  };

  const O1_PHASELINE_PRESETS = {
    ex31_allee: { name: '📖 Ex 3.1 (Lecture 3) — Hiệu ứng Allee ẋ = x(4−x)(x−1)', expr: 'x*(4-x)*(x-1)', r: 1, K: 4, h: 0, xMin: -0.5, xMax: 5 },
    harvest_0:  { name: '🎣 Logistic Đánh bắt h=0 (r=0.4, K=1000, h_c=100)', expr: 'r*x*(1-x/K) - h', r: 0.4, K: 1000, h: 0, xMin: -50, xMax: 1200 },
    harvest_80: { name: '🎣 Logistic Đánh bắt h=80 < h_c=100 (2 cân bằng)', expr: 'r*x*(1-x/K) - h', r: 0.4, K: 1000, h: 80, xMin: -50, xMax: 1200 },
    harvest_c:  { name: '⚠ Ngưỡng tới hạn h = h_c = 100 (Bán ổn định tại K/2=500)', expr: 'r*x*(1-x/K) - h', r: 0.4, K: 1000, h: 100, xMin: -50, xMax: 1200 },
    harvest_120:{ name: '💀 Sụp đổ quần thể h=120 > h_c=100 (Tuyệt chủng!)', expr: 'r*x*(1-x/K) - h', r: 0.4, K: 1000, h: 120, xMin: -50, xMax: 1200 },
    hk182_log:  { name: '📝 Đề HK182 — Logistic Ṗ = P(2 − P/5000) (K = 10000!)', expr: 'x*(2 - x/5000)', r: 2, K: 10000, h: 0, xMin: -500, xMax: 12000 },
    deer:       { name: '🎯 Quiz 4 — Hươu Everwood Ṗ = 0.25P(1−P/2000) − 80', expr: '0.25*x*(1-x/2000) - 80', r: 0.25, K: 2000, h: 80, xMin: -100, xMax: 2300 },
    cooling:    { name: '☕ Làm nguội Newton Ṫ = −0.1(T − 25)', expr: '-0.1*(x - 25)', r: 0.1, K: 25, h: 0, xMin: 0, xMax: 100 }
  };

  const O1_NUM_PRESETS = {
    ex33_log:   { name: '📖 Ex 3.3 (Lecture 3) — Logistic 0.5x(1−x/100), x₀=10, h=1', expr: '0.5*x*(1-x/100)', x0: 10, t0: 0, tEnd: 2, h: 1, exactKind: 'logistic', r: 0.5, K: 100 },
    ex33_fine:  { name: '📖 Ex 3.3 bước nhỏ h=0.25 (so sánh sai số O(h) vs O(h⁴))', expr: '0.5*x*(1-x/100)', x0: 10, t0: 0, tEnd: 4, h: 0.25, exactKind: 'logistic', r: 0.5, K: 100 },
    exp_growth: { name: '📈 Hàm mũ ẋ = x, x₀=1, t∈[0, 2], h=0.5', expr: 'x', x0: 1, t0: 0, tEnd: 2, h: 0.5, exactKind: 'exp', r: 1, K: 100 },
    hk201_gh:   { name: '📝 Đề HK201 — Hiệu ứng Nhà kính (Euler h=0.5, x₀=2500)', expr: '0.004*(2*t + 1) + 0.002*x', x0: 2500, t0: 0, tEnd: 1.5, h: 0.5, exactKind: 'none', r: 0.002, K: 100 },
    hk182_fish: { name: '📝 Đề HK182 — Hồ cá ẋ = −3√x, x₀=25, h=0.5', expr: '-3*sqrt(max(0,x))', x0: 25, t0: 0, tEnd: 2, h: 0.5, exactKind: 'none', r: 1, K: 100 },
    cooling:    { name: '☕ Làm nguội Newton Ṫ = −0.2(T − 20), T₀=90, h=1', expr: '-0.2*(x - 20)', x0: 90, t0: 0, tEnd: 6, h: 1, exactKind: 'cooling', r: 0.2, K: 20 }
  };

  const O2_PRESETS = {
    lv_ex41:    { name: '📖 Ex 4.1 (Lecture 4) — Lotka–Volterra ẋ=x(2−y), ẏ=y(−1+x)', fExpr: 'x*(2 - y)', gExpr: 'y*(-1 + x)', xMin: 0, xMax: 4, yMin: 0, yMax: 5, seeds: [[2, 1], [1.5, 2.5], [0.5, 0.8]] },
    volterra_f: { name: '🎣 Nguyên lý Volterra (Đánh bắt ε=0.4 làm tăng con mồi x*!)', fExpr: 'x*(2 - y - 0.4)', gExpr: 'y*(-1 + x - 0.4)', xMin: 0, xMax: 4.5, yMin: 0, yMax: 4.5, seeds: [[2.2, 1.0], [1.2, 2.4]] },
    comp_coex:  { name: '🌿 Cạnh tranh 2 loài — Cùng tồn tại ổn định (Stable Node)', fExpr: 'x*(3 - x - y)', gExpr: 'y*(2 - 0.5*x - y)', xMin: 0, xMax: 4, yMin: 0, yMax: 3.5, seeds: [[0.5, 0.4], [3.2, 0.5], [0.4, 2.8], [3.5, 2.8]] },
    comp_bistab:{ name: '⚔ Cạnh tranh 2 loài — Lưỡng ổn (Saddle nội, loại trừ nhau)', fExpr: 'x*(3 - x - 2*y)', gExpr: 'y*(3 - 2*x - y)', xMin: 0, xMax: 4, yMin: 0, yMax: 4, seeds: [[0.6, 0.4], [0.4, 0.6], [2.5, 2.1], [2.1, 2.5]] },
    sir_cont:   { name: '🦠 SIR Liên tục (β=0.002, γ=0.4: Ṡ=−βSI, İ=βSI−γI)', fExpr: '-0.002*x*y', gExpr: '0.002*x*y - 0.4*y', xMin: 0, xMax: 520, yMin: 0, yMax: 260, seeds: [[490, 10], [400, 20], [300, 15]] },
    lin_spiral: { name: '🌀 Hệ tuyến tính Xoáy ổn định (τ = −1, Δ = 4.25)', fExpr: '-0.5*x - 2*y', gExpr: '2*x - 0.5*y', xMin: -4, xMax: 4, yMin: -4, yMax: 4, seeds: [[3, 0], [-3, 1], [0, -3]] },
    lin_saddle: { name: '🔀 Hệ tuyến tính Yên ngựa (Saddle: τ = 0, Δ = −1)', fExpr: 'x', gExpr: '-y', xMin: -3, xMax: 3, yMin: -3, yMax: 3, seeds: [[0.2, 2.5], [-0.2, 2.5], [0.2, -2.5], [-0.2, -2.5]] }
  };

  /* Helper: Attach click-to-spawn-trajectory handler on a Phase Plane SVG container */
  function wirePhasePlaneClick(containerEl, onPick) {
    if (!containerEl) return;
    const svg = containerEl.querySelector('svg[data-pp-xmin]');
    if (!svg) return;
    svg.addEventListener('click', (e) => {
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const W = parseFloat(svg.dataset.ppW);
      const H = parseFloat(svg.dataset.ppH);
      const padL = parseFloat(svg.dataset.ppPadl);
      const padR = parseFloat(svg.dataset.ppPadr);
      const padT = parseFloat(svg.dataset.ppPadt);
      const padB = parseFloat(svg.dataset.ppPadb);
      const xMin = parseFloat(svg.dataset.ppXmin);
      const xMax = parseFloat(svg.dataset.ppXmax);
      const yMin = parseFloat(svg.dataset.ppYmin);
      const yMax = parseFloat(svg.dataset.ppYmax);

      const svgX = ((e.clientX - rect.left) / rect.width) * W;
      const svgY = ((e.clientY - rect.top) / rect.height) * H;
      const mx = xMin + ((svgX - padL) / (W - padL - padR)) * (xMax - xMin);
      const my = yMin + ((H - padB - svgY) / (H - padT - padB)) * (yMax - yMin);
      if (mx >= xMin && mx <= xMax && my >= yMin && my <= yMax) {
        onPick(Number(mx.toFixed(3)), Number(my.toFixed(3)));
      }
    });
  }

  /* Helper: Render Jacobian details card */
  function renderJacobianCardHTML(eq, idx) {
    if (!eq) {
      return `<div class="callout">Không tìm thấy điểm cân bằng trong miền đang hiển thị. Hãy mở rộng <code>[x_min, x_max] × [y_min, y_max]</code>!</div>`;
    }
    const badgeCls = eq.tone === 'ok' ? 'badge-emerald' : (eq.tone === 'warn' ? 'badge-rose' : 'badge-amber');
    return `
      <div class="callout" style="margin:0;height:100%">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <strong>E${idx + 1} = (${DE.fmt(eq.x, 3)}, ${DE.fmt(eq.y, 3)})</strong>
          <span class="badge ${badgeCls}">${esc(eq.viType)}</span>
        </div>
        <div class="mono text-sm mb-2" style="background:var(--bg-surface);padding:7px 9px;border-radius:6px;border:1px solid var(--border)">
          J = [ ${DE.fmt(eq.J[0][0], 3)} , ${DE.fmt(eq.J[0][1], 3)} ]<br>
          &nbsp;&nbsp;&nbsp;&nbsp;[ ${DE.fmt(eq.J[1][0], 3)} , ${DE.fmt(eq.J[1][1], 3)} ]
        </div>
        <div class="text-sm">
          • Vết <strong>τ = tr J</strong> = <strong class="mono">${DE.fmt(eq.trace, 3)}</strong><br>
          • Định thức <strong>Δ = det J</strong> = <strong class="mono">${DE.fmt(eq.det, 3)}</strong><br>
          • Biệt thức <strong>τ² − 4Δ</strong> = <strong class="mono">${DE.fmt(eq.disc, 3)}</strong><br>
          • Trị riêng: <strong class="mono">${esc(eq.eigStr)}</strong><br>
          • Kết luận: <strong>${esc(eq.stability)}</strong>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     LAB 6: DISCRETE 1D (LINEAR + NONLINEAR COBWEB + LOGISTIC BIFURCATION)
     ======================================================================== */
  let cachedBifurcation = null;
  function getBifurcationData() {
    if (!cachedBifurcation) {
      cachedBifurcation = DE.computeLogisticBifurcation({ rMin: 0.2, rMax: 2.95, rSteps: 190 });
    }
    return cachedBifurcation;
  }

  function initDiscrete1DLab() {
    if (!$('d1-visual-output')) return;
    const AB = global.AppBridge;

    const state = {
      mode: 'linear',
      r: 0.7, b: 2.25, a0: 0, steps: 15, targetVal: null,
      expr: 'x + r*x*(1-x)', nlR: 1.5, nlA0: 0.2, nlSteps: 20, xMin: 0, xMax: 1.4
    };

    const linSel = $('d1-lin-preset');
    if (linSel) {
      linSel.innerHTML = Object.entries(D1_LINEAR_PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('');
      linSel.addEventListener('change', () => {
        const p = D1_LINEAR_PRESETS[linSel.value];
        if (!p) return;
        $('d1-r').value = p.r; $('d1-b').value = p.b; $('d1-a0').value = p.a0;
        $('d1-steps').value = p.steps; $('d1-target').value = p.target === '' ? '' : p.target;
        readLinearInputs(); render();
      });
    }

    const nlSel = $('d1-nl-preset');
    if (nlSel) {
      nlSel.innerHTML = Object.entries(D1_NONLINEAR_PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('');
      nlSel.addEventListener('change', () => {
        const p = D1_NONLINEAR_PRESETS[nlSel.value];
        if (!p) return;
        $('d1-nl-expr').value = p.expr;
        $('d1-nl-r').value = p.r; $('d1-nl-r-slider').value = Math.min(2.95, Math.max(0.2, p.r));
        $('d1-nl-r-label').textContent = Number(p.r).toFixed(2);
        $('d1-nl-a0').value = p.a0; $('d1-nl-steps').value = p.steps;
        $('d1-nl-xmin').value = p.xMin; $('d1-nl-xmax').value = p.xMax;
        readNonlinearInputs(); render();
      });
    }

    function setMode(m) {
      state.mode = m;
      document.querySelectorAll('[data-d1-mode]').forEach(b => b.classList.toggle('btn-primary', b.dataset.d1Mode === m));
      if ($('d1-panel-linear')) $('d1-panel-linear').style.display = m === 'linear' ? 'block' : 'none';
      if ($('d1-panel-nonlinear')) $('d1-panel-nonlinear').style.display = m === 'nonlinear' ? 'block' : 'none';
      render();
    }

    function readLinearInputs() {
      state.r = numVal('d1-r', 0.7);
      state.b = numVal('d1-b', 2.25);
      state.a0 = numVal('d1-a0', 0);
      state.steps = Math.max(2, Math.min(80, Math.round(numVal('d1-steps', 15))));
      const tRaw = $('d1-target')?.value?.trim();
      state.targetVal = tRaw !== '' && tRaw !== undefined ? parseFloat(tRaw) : null;
      if (!Number.isFinite(state.targetVal)) state.targetVal = null;
    }

    function readNonlinearInputs() {
      state.expr = $('d1-nl-expr')?.value?.trim() || 'x + r*x*(1-x)';
      state.nlR = numVal('d1-nl-r', 1.5);
      state.nlA0 = numVal('d1-nl-a0', 0.2);
      state.nlSteps = Math.max(4, Math.min(60, Math.round(numVal('d1-nl-steps', 20))));
      state.xMin = numVal('d1-nl-xmin', 0);
      state.xMax = numVal('d1-nl-xmax', 1.4);
    }

    document.querySelectorAll('[data-d1-mode]').forEach(btn => btn.addEventListener('click', () => setMode(btn.dataset.d1Mode)));
    $('d1-lin-run')?.addEventListener('click', () => { readLinearInputs(); render(); });
    $('d1-nl-run')?.addEventListener('click', () => { readNonlinearInputs(); render(); });
    $('d1-nl-r-slider')?.addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      $('d1-nl-r').value = v;
      $('d1-nl-r-label').textContent = v.toFixed(2);
      readNonlinearInputs(); render();
    });
    $('d1-nl-r')?.addEventListener('change', () => {
      const v = numVal('d1-nl-r', 1.5);
      $('d1-nl-r-label').textContent = v.toFixed(2);
      if ($('d1-nl-r-slider')) $('d1-nl-r-slider').value = Math.min(2.95, Math.max(0.2, v));
      readNonlinearInputs(); render();
    });

    function render() {
      const kpiEl = $('d1-kpis');
      const visEl = $('d1-visual-output');
      const wtEl = $('d1-walkthrough');

      if (state.mode === 'linear') {
        if ($('d1-result-title')) $('d1-result-title').innerHTML = '📈 Hệ Sai phân 1D Tuyến tính: a<sub>n+1</sub> = r·a<sub>n</sub> + b';
        const res = DE.solveLinear1D({ r: state.r, b: state.b, a0: state.a0, steps: state.steps, targetVal: state.targetVal });
        const last = res.orbit[res.orbit.length - 1];
        const eqStr = res.equilibrium !== null ? DE.fmt(res.equilibrium, 4) : 'Không tồn tại (r=1)';

        kpiEl.innerHTML = `
          <div class="mm-kpi"><div class="mm-kpi-label">Điểm cân bằng a*</div><div class="mm-kpi-val">${eqStr}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Tính ổn định (|r| = ${DE.fmt(Math.abs(res.r), 3)})</div><div class="mm-kpi-val" style="color:${res.stabilityTone==='ok'?'var(--emerald)':(res.stabilityTone==='warn'?'var(--rose)':'var(--amber)')}">${esc(res.stability)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Giá trị a_${res.steps}</div><div class="mm-kpi-val">${DE.fmt(last, 4)}</div></div>
          ${res.exactN !== null ? `<div class="mm-kpi"><div class="mm-kpi-label">Bước đạt đích (${state.targetVal})</div><div class="mm-kpi-val" style="color:var(--emerald)">n ≈ ${DE.fmt(res.exactN, 2)}</div></div>` : (res.drugPreDose !== null ? `<div class="mm-kpi"><div class="mm-kpi-label">Trước liều (r·a*)</div><div class="mm-kpi-val" style="color:var(--amber)">${DE.fmt(res.drugPreDose, 4)}</div></div>` : '')}
        `;

        const refLines = res.equilibrium !== null ? [{ y: res.equilibrium, label: `a* = ${DE.fmt(res.equilibrium, 2)}`, color: 'var(--emerald)' }] : [];
        const orbitSvg = DR.renderOrbitSVG([{ name: 'aₙ', color: '#38bdf8', points: res.orbit.map((v, n) => ({ t: n, v })) }], { xLabel: 'Bước n', yLabel: 'aₙ', refLines });
        const tableRows = res.orbit.slice(0, 16).map((v, n) => `<tr><td class="mono">${n}</td><td class="mono fw-700">${DE.fmt(v, 4)}</td><td class="mono text-muted">${n > 0 ? DE.fmt(v - res.orbit[n - 1], 4) : '—'}</td></tr>`).join('');

        visEl.innerHTML = `
          <div class="mm-svg-wrap mb-3">${orbitSvg}</div>
          <div class="md-table-wrap">
            <table class="mm-table">
              <thead><tr><th>Bước n</th><th>Giá trị a<sub>n</sub></th><th>Độ biến thiên Δa<sub>n</sub></th></tr></thead>
              <tbody>${tableRows}</tbody>
            </table>
          </div>
        `;

        AB.renderWalkthroughBox(wtEl, {
          title: `Giải chi tiết Sai phân 1D: aₙ₊₁ = ${res.r}·aₙ + (${res.b})`,
          subtitle: `a₀ = ${res.a0}`,
          steps: [
            {
              title: 'Bước 1 — Tìm Điểm cân bằng a* = r·a* + b',
              badge: `a* = ${eqStr}`,
              tone: 'active',
              body: res.equilibrium !== null
                ? `Giải phương trình $a^* = ${res.r} a^* + (${res.b}) \\implies (1 - ${res.r}) a^* = ${res.b} \\implies a^* = \\frac{${res.b}}{${DE.fmt(1 - res.r, 4)}} = \\mathbf{${eqStr}}$.`
                : `Vì $r = 1$ nên phương trình trở thành cấp số cộng $a_{n+1} = a_n + ${res.b}$, không có điểm cân bằng hữu hạn khi $b \\neq 0$.`
            },
            {
              title: 'Bước 2 — Công thức Nghiệm đóng (Closed-Form)',
              badge: 'Nghiệm tổng quát',
              body: `$$${res.closedForm}$$\nVới $n = ${res.steps}$: $a_{${res.steps}} = \\mathbf{${DE.fmt(last, 4)}}$.`
            },
            {
              title: 'Bước 3 — Xét Ổn định theo |r|',
              badge: res.stability,
              tone: res.stabilityTone === 'ok' ? 'ok' : 'warn',
              body: `Ta có $f'(a^*) = r = ${res.r} \\implies |r| = ${DE.fmt(Math.abs(res.r), 4)}$.\n• $|r| < 1$: hội tụ về $a^*$ (${res.r < 0 ? 'dao động tắt dần' : 'đơn điệu'}).\n• $|r| > 1$: phân kỳ xa $a^*$ (${res.a0 > (res.equilibrium ?? 0) ? 'tăng nhanh' : 'giảm nhanh'}).${res.exactN !== null ? `\n• **Thời điểm đạt đích ${state.targetVal}:** Giải $a_n = ${state.targetVal}$ bằng logarit thu được $n \\approx \\mathbf{${DE.fmt(res.exactN, 3)}}$.` : ''}`
            }
          ]
        });
      } else {
        if ($('d1-result-title')) $('d1-result-title').textContent = '🕸 Hệ Sai phân 1D Phi tuyến: Cobweb, Ổn định & Phân nhánh Chaos';
        const sim = DE.simulateNonlinear1D({ expr: state.expr, params: { r: state.nlR }, r: state.nlR, a0: state.nlA0, steps: state.nlSteps, xMin: state.xMin, xMax: state.xMax });
        const last = sim.orbit[sim.orbit.length - 1];
        const eqSummary = sim.equilibria.map(e => `x*=${DE.fmt(e.x, 3)} (${e.status})`).join(' · ') || 'Không có trong miền';

        kpiEl.innerHTML = `
          <div class="mm-kpi"><div class="mm-kpi-label">Chế độ Động lực</div><div class="mm-kpi-val" style="color:var(--amber)">${esc(sim.regime)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Tham số r</div><div class="mm-kpi-val">${DE.fmt(state.nlR, 3)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Số điểm cân bằng</div><div class="mm-kpi-val">${sim.equilibria.length}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">x_${sim.orbit.length - 1} cuối</div><div class="mm-kpi-val">${DE.fmt(last, 4)}</div></div>
        `;

        const cobSvg = DR.renderCobwebSVG(sim);
        const orbSvg = DR.renderOrbitSVG([{ name: 'xₙ', color: '#f59e0b', points: sim.orbit.map((v, n) => ({ t: n, v })) }], { height: 195, xLabel: 'Bước n', yLabel: 'xₙ' });
        const isLogLike = /x\s*\+\s*r\*x\*\(1-x\)/i.test(state.expr.replace(/\s+/g, ''));
        const bifHtml = isLogLike ? `<div class="mt-3"><div class="text-sm fw-700 mb-1">Biểu đồ Phân nhánh Logistic (Bifurcation r ∈ [0.2, 2.95])</div><div class="mm-svg-wrap">${DR.renderBifurcationSVG(getBifurcationData(), state.nlR)}</div></div>` : '';

        visEl.innerHTML = `
          <div class="mm-dual-grid">
            <div><div class="text-sm fw-700 mb-1">1. Đồ thị Mạng nhện (Cobweb)</div><div class="mm-svg-wrap">${cobSvg}</div></div>
            <div><div class="text-sm fw-700 mb-1">2. Quỹ đạo theo thời gian x<sub>n</sub></div><div class="mm-svg-wrap">${orbSvg}</div></div>
          </div>
          ${bifHtml}
        `;

        const eqSteps = sim.equilibria.map(e => `- **$x^* = ${DE.fmt(e.x, 4)}$:** $f'(x^*) \\approx ${DE.fmt(e.derivative, 4)}$ ($|f'(x^*)| = ${DE.fmt(Math.abs(e.derivative), 4)}$) $\\implies$ **${e.status}**`).join('\n') || 'Không tìm thấy điểm bất động trong đoạn đang xét.';
        const first6 = sim.orbit.slice(0, 7).map((v, n) => `$x_{${n}} = ${DE.fmt(v, 4)}$`).join(', ');

        AB.renderWalkthroughBox(wtEl, {
          title: `Phân tích Phi tuyến: xₙ₊₁ = ${state.expr}`,
          subtitle: `r = ${DE.fmt(state.nlR, 2)} • x₀ = ${state.nlA0}`,
          steps: [
            { title: 'Bước 1 — Các điểm cân bằng f(x*) = x* & Kiểm định đạo hàm |f\'(x*)|', badge: `${sim.equilibria.length} cân bằng`, tone: 'active', body: eqSteps },
            { title: 'Bước 2 — Diễn biến Cobweb & 7 giá trị đầu', badge: sim.regime, tone: sim.diverged ? 'warn' : 'ok', body: `• Cách đọc Cobweb: từ $(x_n, x_n)$ gióng **dọc** lên đường $y = f(x)$, rồi gióng **ngang** sang đường chéo $y = x$ để tìm $x_{n+1}$.\n• Các bước đầu: ${first6}.` },
            { title: 'Bước 3 — Phân loại theo ngưỡng r (Logistic rời rạc)', badge: 'Chaos > 2.57', body: `• $0 < r < 1$: hội tụ đơn điệu về $1$.\n• $1 < r < 2$: dao động tắt dần về $1$ (vì $-1 < f'(1) = 1-r < 0$).\n• $2 < r < 2.449$: **Chu kỳ 2** (nhân đôi chu kỳ).\n• $r > 2.57$: **Hỗn loạn (Chaos)** — quỹ đạo không bao giờ lặp lại và cực nhạy với $x_0$!` }
          ]
        });
      }
      AB.notifyContext();
    }

    AB.providers['discrete-1d'] = () => {
      if (state.mode === 'linear') {
        const res = DE.solveLinear1D({ r: state.r, b: state.b, a0: state.a0, steps: state.steps });
        return {
          badge: `Sai phân 1D Tuyến tính • r=${state.r}, b=${state.b}, a*=${res.equilibrium !== null ? DE.fmt(res.equilibrium, 3) : 'N/A'}`,
          summary: `Lab 6 (Sai phân 1D Tuyến tính): a_{n+1} = ${state.r}*a_n + (${state.b}), a_0 = ${state.a0}, steps = ${state.steps}. Điểm cân bằng a* = ${res.equilibrium}, ổn định: ${res.stability}. a_${state.steps} = ${DE.fmt(res.orbit[res.orbit.length - 1], 4)}.`
        };
      }
      const sim = DE.simulateNonlinear1D({ expr: state.expr, params: { r: state.nlR }, r: state.nlR, a0: state.nlA0, steps: state.nlSteps, xMin: state.xMin, xMax: state.xMax });
      return {
        badge: `Cobweb 1D • f(x)=${state.expr} (r=${state.nlR})`,
        summary: `Lab 6 (Sai phân 1D Phi tuyến & Cobweb): f(x) = ${state.expr}, r = ${state.nlR}, x_0 = ${state.nlA0}. Chế độ: ${sim.regime}. Điểm cân bằng: ${sim.equilibria.map(e => `x*=${DE.fmt(e.x, 3)} (f'=${DE.fmt(e.derivative, 3)}, ${e.status})`).join('; ')}.`
      };
    };

    render();
  }

  /* ========================================================================
     LAB 7: DISCRETE 2D (MARKOV 2x2, DISCRETE SIR, OWLS & HAWKS)
     ======================================================================== */
  function initDiscrete2DLab() {
    if (!$('d2-visual-output')) return;
    const AB = global.AppBridge;

    const state = {
      mode: 'markov',
      a11: 0.7, a12: 0.4, a21: 0.3, a22: 0.6, x0: 1400, y0: 0, steps: 20, labelX: 'Hà Nội', labelY: 'Sài Gòn',
      S0: 499, I0: 1, R0: 0, a: 0.004, r: 0.2, sirSteps: 20,
      cx0: 155, cy0: 195, crx: 0.2, cry: 0.3, ccx: 0.001, ccy: 0.002, cmpSteps: 15
    };

    const mkSel = $('d2-mk-preset');
    if (mkSel) {
      mkSel.innerHTML = Object.entries(D2_MARKOV_PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('');
      mkSel.addEventListener('change', () => {
        const p = D2_MARKOV_PRESETS[mkSel.value];
        if (!p) return;
        $('d2-a11').value = p.a11; $('d2-a12').value = p.a12; $('d2-a21').value = p.a21; $('d2-a22').value = p.a22;
        $('d2-x0').value = p.x0; $('d2-y0').value = p.y0; $('d2-steps').value = p.steps;
        $('d2-lx').value = p.labelX; $('d2-ly').value = p.labelY;
        readMarkov(); render();
      });
    }

    const sirSel = $('d2-sir-preset');
    if (sirSel) {
      sirSel.innerHTML = Object.entries(D2_SIR_PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('');
      sirSel.addEventListener('change', () => {
        const p = D2_SIR_PRESETS[sirSel.value];
        if (!p) return;
        $('d2-sir-s0').value = p.S0; $('d2-sir-i0').value = p.I0; $('d2-sir-r0').value = p.R0;
        $('d2-sir-a').value = p.a; $('d2-sir-r').value = p.r; $('d2-sir-steps').value = p.steps;
        readSIR(); render();
      });
    }

    function setMode(m) {
      state.mode = m;
      document.querySelectorAll('[data-d2-mode]').forEach(b => b.classList.toggle('btn-primary', b.dataset.d2Mode === m));
      ['markov', 'sir', 'compete'].forEach(id => {
        if ($('d2-panel-' + id)) $('d2-panel-' + id).style.display = id === m ? 'block' : 'none';
      });
      render();
    }

    function readMarkov() {
      state.a11 = numVal('d2-a11', 0.7); state.a12 = numVal('d2-a12', 0.4);
      state.a21 = numVal('d2-a21', 0.3); state.a22 = numVal('d2-a22', 0.6);
      state.x0 = numVal('d2-x0', 1400); state.y0 = numVal('d2-y0', 0);
      state.steps = Math.max(3, Math.min(80, Math.round(numVal('d2-steps', 20))));
      state.labelX = $('d2-lx')?.value?.trim() || 'X';
      state.labelY = $('d2-ly')?.value?.trim() || 'Y';
    }
    function readSIR() {
      state.S0 = numVal('d2-sir-s0', 499); state.I0 = numVal('d2-sir-i0', 1); state.R0 = numVal('d2-sir-r0', 0);
      state.a = numVal('d2-sir-a', 0.004); state.r = numVal('d2-sir-r', 0.2);
      state.sirSteps = Math.max(3, Math.min(100, Math.round(numVal('d2-sir-steps', 20))));
    }
    function readCompete() {
      state.cx0 = numVal('d2-cmp-x0', 155); state.cy0 = numVal('d2-cmp-y0', 195);
      state.crx = numVal('d2-cmp-rx', 0.2); state.cry = numVal('d2-cmp-ry', 0.3);
      state.ccx = numVal('d2-cmp-cx', 0.001); state.ccy = numVal('d2-cmp-cy', 0.002);
      state.cmpSteps = Math.max(3, Math.min(50, Math.round(numVal('d2-cmp-steps', 15))));
    }

    document.querySelectorAll('[data-d2-mode]').forEach(btn => btn.addEventListener('click', () => setMode(btn.dataset.d2Mode)));
    $('d2-mk-run')?.addEventListener('click', () => { readMarkov(); render(); });
    $('d2-sir-run')?.addEventListener('click', () => { readSIR(); render(); });
    $('d2-cmp-run')?.addEventListener('click', () => { readCompete(); render(); });

    function render() {
      const kpiEl = $('d2-kpis');
      const visEl = $('d2-visual-output');
      const wtEl = $('d2-walkthrough');

      if (state.mode === 'markov') {
        if ($('d2-result-title')) $('d2-result-title').textContent = `🚗 Hệ Markov 2×2: ${state.labelX} ↔ ${state.labelY}`;
        const res = DE.simulateLinear2D({ a11: state.a11, a12: state.a12, a21: state.a21, a22: state.a22, x0: state.x0, y0: state.y0, steps: state.steps, labelX: state.labelX, labelY: state.labelY });
        const last = res.series[res.series.length - 1];
        const ss = res.steadyState;

        kpiEl.innerHTML = `
          <div class="mm-kpi"><div class="mm-kpi-label">Ma trận Markov?</div><div class="mm-kpi-val" style="color:${res.isMarkov?'var(--emerald)':'var(--amber)'}">${res.isMarkov ? '✓ Hợp lệ (Tổng cột=1)' : 'Tổng quát 2×2'}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">${esc(state.labelX)} dừng (x*)</div><div class="mm-kpi-val">${ss ? `${DE.fmt(ss.x, 2)} (${DE.fmt(ss.pctX, 1)}%)` : DE.fmt(last.x, 2)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">${esc(state.labelY)} dừng (y*)</div><div class="mm-kpi-val">${ss ? `${DE.fmt(ss.y, 2)} (${DE.fmt(ss.pctY, 1)}%)` : DE.fmt(last.y, 2)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Trị riêng λ₁, λ₂</div><div class="mm-kpi-val" style="font-size:12.5px">${esc(res.eigenvalues.map(v => typeof v === 'number' ? DE.fmt(v, 3) : v).join(', '))}</div></div>
        `;

        const refLines = ss ? [
          { y: ss.x, label: `${state.labelX}*=${DE.fmt(ss.x, 1)}`, color: '#38bdf8' },
          { y: ss.y, label: `${state.labelY}*=${DE.fmt(ss.y, 1)}`, color: '#f59e0b' }
        ] : [];
        const svg = DR.renderOrbitSVG([
          { name: state.labelX, color: '#38bdf8', points: res.series.map(s => ({ t: s.n, v: s.x })) },
          { name: state.labelY, color: '#f59e0b', points: res.series.map(s => ({ t: s.n, v: s.y })) }
        ], { xLabel: 'Bước n', yLabel: 'Số lượng', refLines });

        const rows = res.series.slice(0, 12).map(s => `<tr><td class="mono">${s.n}</td><td class="mono fw-700">${DE.fmt(s.x, 2)}</td><td class="mono fw-700">${DE.fmt(s.y, 2)}</td><td class="mono text-muted">${DE.fmt(s.total, 2)}</td></tr>`).join('');
        visEl.innerHTML = `
          <div class="mm-svg-wrap mb-3">${svg}</div>
          <div class="md-table-wrap"><table class="mm-table"><thead><tr><th>n</th><th>${esc(state.labelX)} (xₙ)</th><th>${esc(state.labelY)} (yₙ)</th><th>Tổng</th></tr></thead><tbody>${rows}</tbody></table></div>
        `;

        const pOut = DE.fmt(1 - state.a11, 3), qIn = DE.fmt(state.a12, 3);
        AB.renderWalkthroughBox(wtEl, {
          title: `Phân tích Hệ 2×2: ${state.labelX} ↔ ${state.labelY}`,
          subtitle: `Tổng N = ${DE.fmt(state.x0 + state.y0, 1)}`,
          steps: [
            { title: 'Bước 1 — Ma trận chuyển theo CỘT', badge: res.isMarkov ? 'Markov' : '2×2', tone: 'active', body: `$$A = \\begin{pmatrix} ${state.a11} & ${state.a12} \\\\ ${state.a21} & ${state.a22} \\end{pmatrix}, \\quad \\vec{v}_0 = \\begin{pmatrix} ${state.x0} \\\\ ${state.y0} \\end{pmatrix}$$\n• Cột 1 cộng lại = \`${DE.fmt(state.a11 + state.a21, 3)}\`, Cột 2 cộng lại = \`${DE.fmt(state.a12 + state.a22, 3)}\`.` },
            { title: 'Bước 2 — Công thức Trạng thái dừng (Steady State)', badge: ss ? `${DE.fmt(ss.pctX, 1)}% / ${DE.fmt(ss.pctY, 1)}%` : 'Bán kính phổ', tone: 'ok', body: ss ? `Cân bằng luồng rời = luồng vào: $p x^* = q y^*$ với $p = 1 - a_{11} = ${pOut}$, $q = a_{12} = ${qIn}$:\n$$x^* = \\frac{q}{p+q} N = \\mathbf{${DE.fmt(ss.x, 2)}}\\; (${DE.fmt(ss.pctX, 2)}\\%), \\quad y^* = \\frac{p}{p+q} N = \\mathbf{${DE.fmt(ss.y, 2)}}\\; (${DE.fmt(ss.pctY, 2)}\\%)$$` : `Bán kính phổ $\\rho(A) = ${DE.fmt(res.spectralRadius, 4)}$. Tại $n = ${state.steps}$: $(x, y) = (${DE.fmt(last.x, 2)}, ${DE.fmt(last.y, 2)})$.` },
            { title: 'Bước 3 — Trị riêng & Tốc độ hội tụ', badge: `ρ = ${DE.fmt(res.spectralRadius, 3)}`, body: `• Vết $\\tau = ${DE.fmt(res.trace, 3)}$, Định thức $\\Delta = ${DE.fmt(res.det, 3)}$.\n• Các trị riêng: **\`${res.eigenvalues.map(v => typeof v === 'number' ? DE.fmt(v, 4) : v).join(', ')}\`**.\n• Với Markov 2×2, $\\lambda_1 = 1$ (ứng với phân bố dừng) và $\\lambda_2 = a_{11} + a_{22} - 1 = ${DE.fmt(state.a11 + state.a22 - 1, 3)}$ quyết định tốc độ hội tụ (không phụ thuộc điều kiện ban đầu!).` }
          ]
        });

      } else if (state.mode === 'sir') {
        if ($('d2-result-title')) $('d2-result-title').innerHTML = '🦠 Dịch bệnh SIR Rời rạc (S<sub>n</sub>, I<sub>n</sub>, R<sub>n</sub>)';
        const res = DE.simulateDiscreteSIR({ S0: state.S0, I0: state.I0, R0: state.R0, a: state.a, r: state.r, steps: state.sirSteps });

        kpiEl.innerHTML = `
          <div class="mm-kpi"><div class="mm-kpi-label">Hệ số lây cơ bản R₀ = aS₀/r</div><div class="mm-kpi-val" style="color:${res.outbreak?'var(--rose)':'var(--emerald)'}">${DE.fmt(res.r0Number, 3)} ${res.outbreak ? '(Bùng phát!)' : '(Tắt dần)'}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Đỉnh dịch I_max</div><div class="mm-kpi-val" style="color:var(--rose)">${DE.fmt(res.peakI, 2)} (n=${res.peakDay})</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Còn khỏe cuối S_end</div><div class="mm-kpi-val">${DE.fmt(res.finalS, 2)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Đã hồi phục R_end</div><div class="mm-kpi-val" style="color:var(--emerald)">${DE.fmt(res.finalR, 2)}</div></div>
        `;

        const svg = DR.renderOrbitSVG([
          { name: 'S (Khỏe)', color: '#38bdf8', points: res.series.map(s => ({ t: s.n, v: s.S })) },
          { name: 'I (Nhiễm)', color: '#f43f5e', points: res.series.map(s => ({ t: s.n, v: s.I })) },
          { name: 'R (Khỏi)', color: '#10b981', points: res.series.map(s => ({ t: s.n, v: s.R })) }
        ], { xLabel: 'Ngày / Tuần n', yLabel: 'Số người' });

        const rows = res.series.slice(0, 12).map(s => `<tr class="${s.n === res.peakDay ? 'row-warn' : ''}"><td class="mono">${s.n}</td><td class="mono">${DE.fmt(s.S, 2)}</td><td class="mono fw-700" style="color:var(--rose)">${DE.fmt(s.I, 2)}</td><td class="mono" style="color:var(--emerald)">${DE.fmt(s.R, 2)}</td></tr>`).join('');
        visEl.innerHTML = `
          <div class="mm-svg-wrap mb-3">${svg}</div>
          <div class="md-table-wrap"><table class="mm-table"><thead><tr><th>n</th><th>Sₙ (Khỏe)</th><th>Iₙ (Nhiễm)</th><th>Rₙ (Khỏi)</th></tr></thead><tbody>${rows}</tbody></table></div>
        `;

        AB.renderWalkthroughBox(wtEl, {
          title: 'Giải chi tiết Mô hình Dịch bệnh SIR Rời rạc',
          subtitle: `N = ${res.totalPop} • R₀ = ${DE.fmt(res.r0Number, 2)}`,
          steps: [
            { title: 'Bước 1 — Hệ phương trình sai phân SIR', badge: '3 biến', tone: 'active', body: `$$S_{n+1} = S_n - ${state.a}\\, S_n I_n, \\quad I_{n+1} = I_n + ${state.a}\\, S_n I_n - ${state.r}\\, I_n, \\quad R_{n+1} = R_n + ${state.r}\\, I_n$$\nTổng dân số bảo toàn: $S_n + I_n + R_n = ${res.totalPop}$.` },
            { title: 'Bước 2 — Ngưỡng Bùng phát Dịch R₀', badge: res.outbreak ? 'R₀ > 1' : 'R₀ ≤ 1', tone: res.outbreak ? 'warn' : 'ok', body: `Dịch tăng ($I_1 > I_0$) khi và chỉ khi $a S_0 > r \\iff R_0 = \\frac{a S_0}{r} = \\frac{${state.a} \\times ${state.S0}}{${state.r}} = \\mathbf{${DE.fmt(res.r0Number, 3)}}$.\n• Đỉnh dịch đạt tại $n = ${res.peakDay}$ với $I_{\\max} \\approx \\mathbf{${DE.fmt(res.peakI, 2)}}$ (khi $S_n$ giảm xuống dưới ngưỡng $r/a = ${DE.fmt(state.r / Math.max(1e-9, state.a), 1)}$).` },
            { title: 'Bước 3 — 4 bước đầu (Kiểm tra nhanh kiểu Đề HK192)', badge: 'Bước 0..3', body: res.series.slice(0, 4).map(s => `• **n=${s.n}:** $S=${DE.fmt(s.S, 2)},\\; I=\\mathbf{${DE.fmt(s.I, 2)}},\\; R=${DE.fmt(s.R, 2)}$`).join('\n') }
          ]
        });

      } else {
        if ($('d2-result-title')) $('d2-result-title').textContent = '🦉 Cạnh tranh Rời rạc 2 loài (Cú & Diều hâu — Lecture 1)';
        const res = DE.simulateDiscreteCompete({ x0: state.cx0, y0: state.cy0, rx: state.crx, ry: state.cry, cx: state.ccx, cy: state.ccy, steps: state.cmpSteps });
        const last = res.series[res.series.length - 1];
        kpiEl.innerHTML = `
          <div class="mm-kpi"><div class="mm-kpi-label">Cân bằng nội O* = r_H/c_H</div><div class="mm-kpi-val">${DE.fmt(res.interiorEq.x, 2)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Cân bằng nội H* = r_O/c_O</div><div class="mm-kpi-val">${DE.fmt(res.interiorEq.y, 2)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Cú cuối O_${state.cmpSteps}</div><div class="mm-kpi-val">${DE.fmt(last.x, 1)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Diều hâu cuối H_${state.cmpSteps}</div><div class="mm-kpi-val">${DE.fmt(last.y, 1)}</div></div>
        `;
        const svg = DR.renderOrbitSVG([
          { name: 'Cú (O)', color: '#38bdf8', points: res.series.map(s => ({ t: s.n, v: s.x })) },
          { name: 'Diều hâu (H)', color: '#f59e0b', points: res.series.map(s => ({ t: s.n, v: s.y })) }
        ], { xLabel: 'Năm n', yLabel: 'Quần thể' });
        visEl.innerHTML = `<div class="mm-svg-wrap">${svg}</div>`;
        AB.renderWalkthroughBox(wtEl, {
          title: 'Phân tích Cạnh tranh Cú (O) & Diều hâu (H)',
          subtitle: `Eq (${DE.fmt(res.interiorEq.x, 1)}, ${DE.fmt(res.interiorEq.y, 1)})`,
          steps: [
            { title: 'Bước 1 — Điểm cân bằng nội (O*, H*)', badge: 'Không ổn định (Saddle)', tone: 'warn', body: `Đặt $O_{n+1}=O_n$ và $H_{n+1}=H_n$:\n$$H^* = \\frac{r_O}{c_O} = \\frac{${state.crx}}{${state.ccx}} = \\mathbf{${DE.fmt(res.interiorEq.y, 2)}}, \\qquad O^* = \\frac{r_H}{c_H} = \\frac{${state.cry}}{${state.ccy}} = \\mathbf{${DE.fmt(res.interiorEq.x, 2)}}$$` },
            { title: 'Bước 2 — Quy luật Loại trừ Cạnh tranh', badge: 'Nhạy với (O₀, H₀)', body: `Chỉ cần lệch nhẹ khỏi $(O^*, H^*) = (${DE.fmt(res.interiorEq.x, 1)}, ${DE.fmt(res.interiorEq.y, 1)})$, một trong hai loài sẽ áp đảo hoàn toàn và loài kia giảm về 0!` }
          ]
        });
      }
      AB.notifyContext();
    }

    AB.providers['discrete-2d'] = () => {
      if (state.mode === 'markov') {
        const res = DE.simulateLinear2D({ a11: state.a11, a12: state.a12, a21: state.a21, a22: state.a22, x0: state.x0, y0: state.y0, steps: state.steps });
        return {
          badge: `Markov 2×2 • ${state.labelX}/${state.labelY}`,
          summary: `Lab 7 (Markov 2×2): A=[[${state.a11},${state.a12}],[${state.a21},${state.a22}]], (x0,y0)=(${state.x0},${state.y0}). Trạng thái dừng: ${res.steadyState ? `${state.labelX}*=${DE.fmt(res.steadyState.x, 2)}, ${state.labelY}*=${DE.fmt(res.steadyState.y, 2)}` : 'không chuẩn Markov'}.`
        };
      }
      if (state.mode === 'sir') {
        const res = DE.simulateDiscreteSIR({ S0: state.S0, I0: state.I0, R0: state.R0, a: state.a, r: state.r, steps: state.sirSteps });
        return {
          badge: `SIR Rời rạc • R₀=${DE.fmt(res.r0Number, 2)}, Đỉnh I=${DE.fmt(res.peakI, 1)}`,
          summary: `Lab 7 (SIR Rời rạc): S0=${state.S0}, I0=${state.I0}, a=${state.a}, r=${state.r}, R0=${DE.fmt(res.r0Number, 3)}, Peak I=${DE.fmt(res.peakI, 2)} tại ngày ${res.peakDay}.`
        };
      }
      return { badge: 'Cạnh tranh Cú & Diều hâu', summary: `Lab 7 (Cạnh tranh 2D rời rạc): O0=${state.cx0}, H0=${state.cy0}, rO=${state.crx}, rH=${state.cry}.` };
    };

    render();
  }

  /* ========================================================================
     LAB 8: CONTINUOUS ODE 1D (PHASE LINE + HARVESTING & EULER / HEUN / RK4)
     ======================================================================== */
  function initODE1DLab() {
    if (!$('o1-visual-output')) return;
    const AB = global.AppBridge;

    const state = {
      mode: 'phaseline',
      expr: 'x*(4-x)*(x-1)', r: 0.4, K: 1000, h: 0, xMin: -0.5, xMax: 5,
      numExpr: '0.5*x*(1-x/100)', x0: 10, t0: 0, tEnd: 2, numH: 1, exactKind: 'logistic', numR: 0.5, numK: 100
    };

    const plSel = $('o1-pl-preset');
    if (plSel) {
      plSel.innerHTML = Object.entries(O1_PHASELINE_PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('');
      plSel.addEventListener('change', () => {
        const p = O1_PHASELINE_PRESETS[plSel.value];
        if (!p) return;
        $('o1-pl-expr').value = p.expr; $('o1-pl-r').value = p.r; $('o1-pl-K').value = p.K;
        $('o1-pl-h').value = p.h; $('o1-h-slider').value = Math.min(150, Math.max(0, p.h));
        $('o1-h-label').textContent = String(p.h);
        $('o1-pl-xmin').value = p.xMin; $('o1-pl-xmax').value = p.xMax;
        readPL(); render();
      });
    }

    const numSel = $('o1-num-preset');
    if (numSel) {
      numSel.innerHTML = Object.entries(O1_NUM_PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('');
      numSel.addEventListener('change', () => {
        const p = O1_NUM_PRESETS[numSel.value];
        if (!p) return;
        $('o1-num-expr').value = p.expr; $('o1-num-x0').value = p.x0; $('o1-num-t0').value = p.t0;
        $('o1-num-tend').value = p.tEnd; $('o1-num-h').value = p.h;
        $('o1-num-exact').value = p.exactKind; $('o1-num-r').value = p.r; $('o1-num-K').value = p.K;
        readNum(); render();
      });
    }

    function setMode(m) {
      state.mode = m;
      document.querySelectorAll('[data-o1-mode]').forEach(b => b.classList.toggle('btn-primary', b.dataset.o1Mode === m));
      if ($('o1-panel-phaseline')) $('o1-panel-phaseline').style.display = m === 'phaseline' ? 'block' : 'none';
      if ($('o1-panel-numerical')) $('o1-panel-numerical').style.display = m === 'numerical' ? 'block' : 'none';
      render();
    }

    function readPL() {
      state.expr = $('o1-pl-expr')?.value?.trim() || 'x*(4-x)*(x-1)';
      state.r = numVal('o1-pl-r', 0.4); state.K = numVal('o1-pl-K', 1000); state.h = numVal('o1-pl-h', 0);
      state.xMin = numVal('o1-pl-xmin', -0.5); state.xMax = numVal('o1-pl-xmax', 5);
    }
    function readNum() {
      state.numExpr = $('o1-num-expr')?.value?.trim() || '0.5*x*(1-x/100)';
      state.x0 = numVal('o1-num-x0', 10); state.t0 = numVal('o1-num-t0', 0);
      state.tEnd = numVal('o1-num-tend', 2); state.numH = Math.max(0.02, numVal('o1-num-h', 1));
      state.exactKind = $('o1-num-exact')?.value || 'none';
      state.numR = numVal('o1-num-r', 0.5); state.numK = numVal('o1-num-K', 100);
    }

    document.querySelectorAll('[data-o1-mode]').forEach(btn => btn.addEventListener('click', () => setMode(btn.dataset.o1Mode)));
    $('o1-pl-run')?.addEventListener('click', () => { readPL(); render(); });
    $('o1-num-run')?.addEventListener('click', () => { readNum(); render(); });
    $('o1-h-slider')?.addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      $('o1-pl-h').value = v;
      $('o1-h-label').textContent = String(v);
      if (!$('o1-pl-expr').value.includes('h')) {
        $('o1-pl-expr').value = 'r*x*(1-x/K) - h';
        $('o1-pl-xmin').value = -50; $('o1-pl-xmax').value = 1200;
      }
      readPL(); render();
    });

    function render() {
      const kpiEl = $('o1-kpis');
      const visEl = $('o1-visual-output');
      const wtEl = $('o1-walkthrough');

      if (state.mode === 'phaseline') {
        if ($('o1-result-title')) $('o1-result-title').textContent = `🧭 Đường pha (Phase Line) cho ẋ = ${state.expr}`;
        const res = DE.analyzeODE1D({ expr: state.expr, params: { r: state.r, K: state.K, h: state.h }, xMin: state.xMin, xMax: state.xMax });
        const stableCnt = res.equilibria.filter(e => e.tone === 'ok').length;
        const unstableCnt = res.equilibria.filter(e => e.tone === 'warn').length;
        const hc = (state.r * state.K) / 4;

        kpiEl.innerHTML = `
          <div class="mm-kpi"><div class="mm-kpi-label">Số điểm cân bằng</div><div class="mm-kpi-val">${res.equilibria.length}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Ổn định (Hút)</div><div class="mm-kpi-val" style="color:var(--emerald)">${stableCnt}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Không ổn định (Đẩy)</div><div class="mm-kpi-val" style="color:var(--rose)">${unstableCnt}</div></div>
          ${state.expr.includes('h') ? `<div class="mm-kpi"><div class="mm-kpi-label">Ngưỡng tới hạn h_c = rK/4</div><div class="mm-kpi-val" style="color:var(--amber)">${DE.fmt(hc, 2)}</div></div>` : ''}
        `;

        const svg = DR.renderPhaseLineSVG(res);
        const eqRows = res.equilibria.map((e, i) => `
          <tr class="${e.tone === 'ok' ? 'row-accept' : (e.tone === 'warn' ? 'row-warn' : '')}">
            <td class="mono">x*_${i + 1}</td>
            <td class="mono fw-700">${DE.fmt(e.x, 4)}</td>
            <td class="mono">${DE.fmt(e.derivative, 4)}</td>
            <td><strong>${esc(e.status)}</strong></td>
          </tr>`).join('') || `<tr><td colspan="4" class="text-muted">Không có nghiệm thực f(x)=0 trong [${state.xMin}, ${state.xMax}] (quần thể suy giảm/tăng đơn điệu!)</td></tr>`;

        visEl.innerHTML = `
          <div class="mm-svg-wrap mb-3">${svg}</div>
          <div class="md-table-wrap"><table class="mm-table"><thead><tr><th>Điểm</th><th>Giá trị x*</th><th>Đạo hàm f'(x*)</th><th>Phân loại ổn định</th></tr></thead><tbody>${eqRows}</tbody></table></div>
        `;

        AB.renderWalkthroughBox(wtEl, {
          title: `Phân tích Đường pha cho dx/dt = ${state.expr}`,
          subtitle: `${res.equilibria.length} điểm cân bằng`,
          steps: [
            { title: 'Bước 1 — Giải phương trình cân bằng f(x*) = 0', badge: `${res.equilibria.length} nghiệm`, tone: 'active', body: res.equilibria.length ? res.equilibria.map(e => `• $x^* = \\mathbf{${DE.fmt(e.x, 4)}}$: $f'(x^*) \\approx ${DE.fmt(e.derivative, 4)}$ $\\implies$ **${e.status}**`).join('\n') : `Không tồn tại cân bằng trong $[${state.xMin}, ${state.xMax}]$! (Với bài đánh bắt, $h = ${state.h} > h_c = rK/4 = ${DE.fmt(hc, 2)}$ khiến $f(x) < 0$ với mọi $x \\implies$ **sụp đổ quần thể**!)` },
            { title: 'Bước 2 — Dấu của f(x) & Chiều mũi tên trên Đường pha', badge: 'Phase Line', body: res.intervals.map(iv => `• Khoảng $(${DE.fmt(iv.from, 2)},\\, ${DE.fmt(iv.to, 2)})$: $f(x) ${iv.sign > 0 ? '> 0 \\implies$ mũi tên sang **PHẢI** ($x$ tăng)' : '< 0 \\implies$ mũi tên sang **TRÁI** ($x$ giảm)'}`).join('\n') },
            { title: 'Bước 3 — Quy tắc nhận diện nhanh trong đề thi', badge: 'Mẹo thi', tone: 'ok', body: `• **Ổn định (Hút — Chấm đặc ●):** $f'(x^*) < 0$ (mũi tên 2 bên hướng vào $x^*$: $\\to \\bullet \\leftarrow$).\n• **Không ổn định (Đẩy — Chấm rỗng ○):** $f'(x^*) > 0$ (mũi tên 2 bên đi ra: $\\leftarrow \\circ \\to$).\n• **Bán ổn định (Semi-stable):** $f'(x^*) = 0$ và $f(x)$ không đổi dấu (như tại ngưỡng đánh bắt $h = h_c = rK/4$).` }
          ]
        });

      } else {
        if ($('o1-result-title')) $('o1-result-title').textContent = `🧮 So sánh Giải số ODE 1D: Euler vs Heun (RK2) vs RK4`;
        const res = DE.solveNumericalODE1D({
          expr: state.numExpr, x0: state.x0, t0: state.t0, tEnd: state.tEnd, h: state.numH,
          exactKind: state.exactKind, r: state.numR, K: state.numK, k: state.numR, Tenv: state.numK
        });
        const last = res.rows[res.rows.length - 1];
        const errEu = res.hasExact && last.exact !== null ? Math.abs(last.euler - last.exact) : null;
        const errRk4 = res.hasExact && last.exact !== null ? Math.abs(last.rk4 - last.exact) : null;

        kpiEl.innerHTML = `
          <div class="mm-kpi"><div class="mm-kpi-label">Euler tại t=${DE.fmt(last.t, 2)}</div><div class="mm-kpi-val" style="color:var(--rose)">${DE.fmt(last.euler, 4)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">Heun (RK2)</div><div class="mm-kpi-val" style="color:var(--amber)">${DE.fmt(last.heun, 4)}</div></div>
          <div class="mm-kpi"><div class="mm-kpi-label">RK4</div><div class="mm-kpi-val" style="color:var(--cyan)">${DE.fmt(last.rk4, 4)}</div></div>
          ${res.hasExact ? `<div class="mm-kpi"><div class="mm-kpi-label">Nghiệm chính xác</div><div class="mm-kpi-val" style="color:var(--emerald)">${DE.fmt(last.exact, 4)}</div></div>` : `<div class="mm-kpi"><div class="mm-kpi-label">Số bước N</div><div class="mm-kpi-val">${res.nSteps}</div></div>`}
        `;

        const svg = DR.renderNumericalODESVG(res);
        const rowsHtml = res.rows.slice(0, 14).map(rw => `
          <tr>
            <td class="mono">${rw.n}</td>
            <td class="mono">${DE.fmt(rw.t, 3)}</td>
            <td class="mono" style="color:var(--rose)">${DE.fmt(rw.euler, 4)}</td>
            <td class="mono" style="color:var(--amber)">${DE.fmt(rw.heun, 4)}</td>
            <td class="mono fw-700" style="color:var(--cyan)">${DE.fmt(rw.rk4, 4)}</td>
            ${res.hasExact ? `<td class="mono fw-700" style="color:var(--emerald)">${DE.fmt(rw.exact, 4)}</td>` : ''}
          </tr>`).join('');

        visEl.innerHTML = `
          <div class="mm-svg-wrap mb-3">${svg}</div>
          <div class="md-table-wrap"><table class="mm-table"><thead><tr><th>n</th><th>t<sub>n</sub></th><th>Euler O(h)</th><th>Heun O(h²)</th><th>RK4 O(h⁴)</th>${res.hasExact ? '<th>Chính xác</th>' : ''}</tr></thead><tbody>${rowsHtml}</tbody></table></div>
        `;

        const step1 = res.rows[1];
        const step1Detail = step1
          ? `• **Euler:** $x_1 = ${DE.fmt(state.x0, 4)} + ${state.numH} \\times (${DE.fmt(step1.euSlope, 4)}) = \\mathbf{${DE.fmt(step1.euler, 4)}}$.\n• **Heun (RK2):** $k_1 = ${DE.fmt(step1.heunK1, 4)},\\; k_2 = ${DE.fmt(step1.heunK2, 4)} \\implies x_1 = \\mathbf{${DE.fmt(step1.heun, 4)}}$.\n• **RK4:** $k_1=${DE.fmt(step1.rkK1, 4)},\\; k_2=${DE.fmt(step1.rkK2, 4)},\\; k_3=${DE.fmt(step1.rkK3, 4)},\\; k_4=${DE.fmt(step1.rkK4, 4)} \\implies x_1 = \\mathbf{${DE.fmt(step1.rk4, 4)}}$.`
          : 'Không có bước lặp.';

        AB.renderWalkthroughBox(wtEl, {
          title: `Chi tiết Giải số ODE: ẋ = ${state.numExpr} (h = ${state.numH})`,
          subtitle: `t ∈ [${state.t0}, ${state.tEnd}]`,
          steps: [
            { title: 'Bước 1 — Công thức Euler, Heun (RK2) & RK4', badge: `h = ${state.numH}`, tone: 'active', body: `• **Euler:** $x_{n+1} = x_n + h f(t_n, x_n)$ (sai số toàn cục $O(h)$).\n• **Heun:** $x_{n+1} = x_n + \\frac{h}{2}(k_1 + k_2)$ (sai số $O(h^2)$).\n• **RK4:** $x_{n+1} = x_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$ (sai số $O(h^4)$).` },
            { title: `Bước 2 — Kiểm tra tay Bước đầu tiên (n = 0 → 1, t₁ = ${step1 ? DE.fmt(step1.t, 3) : ''})`, badge: 'Chi tiết k₁..k₄', body: step1Detail },
            { title: `Bước 3 — So sánh Sai số tại t = ${DE.fmt(last.t, 3)}`, badge: res.hasExact ? `RK4 err: ${DE.fmt(errRk4, 5)}` : 'Hoàn tất', tone: 'ok', body: res.hasExact ? `• Sai số tuyệt đối **Euler:** \`|${DE.fmt(last.euler, 4)} − ${DE.fmt(last.exact, 4)}| = ${DE.fmt(errEu, 4)}\`.\n• Sai số tuyệt đối **RK4:** \`|${DE.fmt(last.rk4, 4)} − ${DE.fmt(last.exact, 4)}| = ${DE.fmt(errRk4, 5)}\` (chính xác hơn vượt trội!).\n• ⚠ Nhớ bẫy Đề HK201: **mọi RK tường minh đều KHÔNG A-stable**!` : `Tại $t = ${DE.fmt(last.t, 3)}$: Euler = **${DE.fmt(last.euler, 4)}**, Heun = **${DE.fmt(last.heun, 4)}**, RK4 = **${DE.fmt(last.rk4, 4)}**.` }
          ]
        });
      }
      AB.notifyContext();
    }

    AB.providers['ode-1d'] = () => {
      if (state.mode === 'phaseline') {
        const res = DE.analyzeODE1D({ expr: state.expr, params: { r: state.r, K: state.K, h: state.h }, xMin: state.xMin, xMax: state.xMax });
        return {
          badge: `ODE 1D Phase Line • ${state.expr}`,
          summary: `Lab 8 (ODE 1D Phase Line): dx/dt = ${state.expr} (r=${state.r}, K=${state.K}, h=${state.h}). Các điểm cân bằng: ${res.equilibria.map(e => `x*=${DE.fmt(e.x, 3)} (${e.status})`).join(', ') || 'không có'}.`
        };
      }
      const res = DE.solveNumericalODE1D({ expr: state.numExpr, x0: state.x0, t0: state.t0, tEnd: state.tEnd, h: state.numH, exactKind: state.exactKind, r: state.numR, K: state.numK });
      const last = res.rows[res.rows.length - 1];
      return {
        badge: `Giải số ODE • h=${state.numH}, Euler=${DE.fmt(last.euler, 3)}, RK4=${DE.fmt(last.rk4, 3)}`,
        summary: `Lab 8 (Giải số ODE 1D): dx/dt = ${state.numExpr}, x0=${state.x0}, t∈[${state.t0},${state.tEnd}], h=${state.numH}. Tại t=${last.t}: Euler=${DE.fmt(last.euler, 4)}, Heun=${DE.fmt(last.heun, 4)}, RK4=${DE.fmt(last.rk4, 4)}${res.hasExact ? `, Exact=${DE.fmt(last.exact, 4)}` : ''}.`
      };
    };

    render();
  }

  /* ========================================================================
     LAB 9: 2D ODE SYSTEMS (PHASE PLANE, NULLCLINES, JACOBIAN & POINCARE)
     ======================================================================== */
  function initODE2DLab() {
    if (!$('o2-phase-svg')) return;
    const AB = global.AppBridge;

    const state = {
      fExpr: 'x*(2 - y)',
      gExpr: 'y*(-1 + x)',
      xMin: 0, xMax: 4, yMin: 0, yMax: 5,
      defaultSeeds: [[2, 1], [1.5, 2.5], [0.5, 0.8]],
      seeds: [[2, 1], [1.5, 2.5], [0.5, 0.8]],
      selectedEqIdx: 0
    };

    const sel = $('o2-preset-select');
    if (sel) {
      sel.innerHTML = Object.entries(O2_PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('');
      sel.addEventListener('change', () => {
        const p = O2_PRESETS[sel.value];
        if (!p) return;
        $('o2-f-input').value = p.fExpr; $('o2-g-input').value = p.gExpr;
        $('o2-xmin').value = p.xMin; $('o2-xmax').value = p.xMax;
        $('o2-ymin').value = p.yMin; $('o2-ymax').value = p.yMax;
        state.defaultSeeds = p.seeds.map(s => [...s]);
        state.seeds = p.seeds.map(s => [...s]);
        state.selectedEqIdx = 0;
        readInputs(); render();
      });
    }

    function readInputs() {
      state.fExpr = $('o2-f-input')?.value?.trim() || 'x*(2 - y)';
      state.gExpr = $('o2-g-input')?.value?.trim() || 'y*(-1 + x)';
      state.xMin = numVal('o2-xmin', 0); state.xMax = numVal('o2-xmax', 4);
      state.yMin = numVal('o2-ymin', 0); state.yMax = numVal('o2-ymax', 5);
    }

    $('o2-run-btn')?.addEventListener('click', () => { readInputs(); render(); });
    $('o2-clear-seeds-btn')?.addEventListener('click', () => {
      state.seeds = state.defaultSeeds.map(s => [...s]);
      render();
    });

    function render() {
      const res = DE.analyzeODE2D({
        fExpr: state.fExpr, gExpr: state.gExpr,
        xMin: state.xMin, xMax: state.xMax, yMin: state.yMin, yMax: state.yMax,
        seeds: state.seeds
      });

      if (res.equilibria.length === 0) state.selectedEqIdx = 0;
      else if (state.selectedEqIdx >= res.equilibria.length) state.selectedEqIdx = res.equilibria.length - 1;
      const curEq = res.equilibria[state.selectedEqIdx] || null;

      $('o2-kpis').innerHTML = `
        <div class="mm-kpi"><div class="mm-kpi-label">Số điểm cân bằng</div><div class="mm-kpi-val">${res.equilibria.length}</div></div>
        <div class="mm-kpi"><div class="mm-kpi-label">Đang soi</div><div class="mm-kpi-val">${curEq ? `(${DE.fmt(curEq.x, 2)}, ${DE.fmt(curEq.y, 2)})` : '—'}</div></div>
        <div class="mm-kpi"><div class="mm-kpi-label">Vết τ / Định thức Δ</div><div class="mm-kpi-val">${curEq ? `${DE.fmt(curEq.trace, 2)} / ${DE.fmt(curEq.det, 2)}` : '—'}</div></div>
        <div class="mm-kpi"><div class="mm-kpi-label">Phân loại 6 kiểu</div><div class="mm-kpi-val" style="color:${curEq?.tone==='ok'?'var(--emerald)':(curEq?.tone==='warn'?'var(--rose)':'var(--amber)')}">${curEq ? esc(curEq.viType) : '—'}</div></div>
      `;

      // Equilibrium selector buttons
      const eqBtns = $('o2-eq-buttons');
      if (eqBtns) {
        eqBtns.innerHTML = res.equilibria.length
          ? res.equilibria.map((eq, i) => `
              <button class="btn btn-sm ${i === state.selectedEqIdx ? 'btn-primary' : ''}" data-o2-eq="${i}">
                E${i + 1}(${DE.fmt(eq.x, 2)}, ${DE.fmt(eq.y, 2)}) · ${esc(eq.viType)}
              </button>`).join('')
          : `<span class="text-sm text-muted">Không có điểm cân bằng trong miền này.</span>`;
        eqBtns.querySelectorAll('[data-o2-eq]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.selectedEqIdx = Number(btn.dataset.o2Eq);
            render();
          });
        });
      }

      const phaseWrap = $('o2-phase-svg');
      phaseWrap.innerHTML = DR.renderPhasePlaneSVG(res, { selectedEqIdx: state.selectedEqIdx });
      wirePhasePlaneClick(phaseWrap, (mx, my) => {
        state.seeds.push([mx, my]);
        if (state.seeds.length > 9) state.seeds.shift();
        render();
      });

      $('o2-poincare-svg').innerHTML = DR.renderPoincareSVG(res.equilibria, state.selectedEqIdx);
      const jCard = $('o2-jacobian-card');
      if (jCard) jCard.innerHTML = renderJacobianCardHTML(curEq, state.selectedEqIdx);

      AB.renderWalkthroughBox($('o2-walkthrough'), {
        title: 'Phân tích Hệ ODE 2D & Ma trận Jacobian',
        subtitle: `${res.equilibria.length} điểm cân bằng`,
        steps: [
          { title: 'Bước 1 — Nullclines (Đường đẳng độ dốc)', badge: 'f=0 & g=0', tone: 'active', body: `• **x-nullcline** (nét đứt xanh dương): $f(x,y) = ${state.fExpr} = 0$ (mũi tên thẳng đứng).\n• **y-nullcline** (nét đứt vàng cam): $g(x,y) = ${state.gExpr} = 0$ (mũi tên nằm ngang).\n• **Giao điểm** của 2 nullclines chính là các **điểm cân bằng $(x^*, y^*)$**.` },
          { title: 'Bước 2 — Tổng hợp tất cả Điểm cân bằng & Jacobian', badge: `${res.equilibria.length} điểm`, body: res.equilibria.length ? res.equilibria.map((eq, i) => `• **E${i + 1}(${DE.fmt(eq.x, 3)}, ${DE.fmt(eq.y, 3)}):** $\\tau = ${DE.fmt(eq.trace, 3)},\\; \\Delta = ${DE.fmt(eq.det, 3)},\\; \\lambda = ${eq.eigStr}$ $\\implies$ **${eq.viType}** (${eq.stability})`).join('\n') : 'Không tìm thấy điểm cân bằng trong khung hình.' },
          { title: 'Bước 3 — Nhớ nhanh Bảng 6 loại điểm cân bằng (τ, Δ)', badge: 'Trọng tâm thi', tone: 'ok', body: `• $\\Delta < 0 \\implies$ **Yên ngựa (Saddle — Không ổn định)**.\n• $\\Delta > 0, \\tau < 0$: $\\tau^2 \\ge 4\\Delta \\implies$ **Nút ổn định**; $\\tau^2 < 4\\Delta \\implies$ **Xoáy ổn định**.\n• $\\Delta > 0, \\tau = 0 \\implies$ **Tâm (Center — Ổn định trung tính)**.\n• $\\Delta > 0, \\tau > 0$: **Xoáy / Nút không ổn định**.` }
        ]
      });
      AB.notifyContext();
    }

    AB.providers['ode-2d'] = () => {
      const res = DE.analyzeODE2D({ fExpr: state.fExpr, gExpr: state.gExpr, xMin: state.xMin, xMax: state.xMax, yMin: state.yMin, yMax: state.yMax, seeds: state.seeds });
      const curEq = res.equilibria[state.selectedEqIdx];
      return {
        badge: `ODE 2D • ${curEq ? `E(${DE.fmt(curEq.x, 2)},${DE.fmt(curEq.y, 2)}) ${curEq.viType}` : state.fExpr}`,
        summary: `Lab 9 (ODE 2D Phase Plane & Jacobian): dx/dt = ${state.fExpr}, dy/dt = ${state.gExpr}. Các điểm cân bằng: ${res.equilibria.map(e => `(${DE.fmt(e.x, 2)},${DE.fmt(e.y, 2)}): τ=${DE.fmt(e.trace, 2)}, Δ=${DE.fmt(e.det, 2)}, ${e.viType}`).join('; ')}.`
      };
    };

    render();
  }

  /* ========================================================================
     SIDE VISUALIZER RENDERER FOR TAB 2 (EXAM) & TAB 3 (GEMINI AI)
     ======================================================================== */
  function renderSideMode(prefix, state, body, rerender) {
    if (state.mode === 'discrete-1d') {
      const sub = state.subMode || 'linear';
      if (sub === 'linear') {
        const res = DE.solveLinear1D({
          r: state.r ?? 0.7, b: state.b ?? 2.25, a0: state.a0 ?? 0,
          steps: state.steps ?? 15, targetVal: state.targetVal ?? null
        });
        const last = res.orbit[res.orbit.length - 1];
        const eqStr = res.equilibrium !== null ? DE.fmt(res.equilibrium, 4) : 'Không có';
        const refLines = res.equilibrium !== null ? [{ y: res.equilibrium, label: `a*=${DE.fmt(res.equilibrium, 2)}`, color: 'var(--emerald)' }] : [];
        body.innerHTML = `
          <div class="mm-kpi-grid">
            <div class="mm-kpi"><div class="mm-kpi-label">Cân bằng a*</div><div class="mm-kpi-val">${eqStr}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Ổn định (r=${res.r})</div><div class="mm-kpi-val" style="font-size:12px">${esc(res.stability)}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">a_${res.steps}</div><div class="mm-kpi-val">${DE.fmt(last, 4)}</div></div>
          </div>
          <div class="mm-svg-wrap mb-2">${DR.renderOrbitSVG([{ name: 'aₙ', color: '#38bdf8', points: res.orbit.map((v, n) => ({ t: n, v })) }], { height: 215, xLabel: 'n', yLabel: 'aₙ', refLines })}</div>
          <div class="callout" style="padding:7px 10px;font-size:12.5px">
            <strong>Công thức:</strong> <code>a<sub>n+1</sub> = ${res.r}·a<sub>n</sub> + (${res.b})</code>, <code>a<sub>0</sub> = ${res.a0}</code>
            ${res.exactN !== null ? ` · <strong>Đạt đích (${state.targetVal}) tại n ≈ ${DE.fmt(res.exactN, 2)}</strong>` : ''}
          </div>`;
      } else {
        const sim = DE.simulateNonlinear1D({
          expr: state.expr || 'x + r*x*(1-x)', params: { r: state.r ?? 1.5 }, r: state.r ?? 1.5, a0: state.a0 ?? 0.2,
          steps: state.steps ?? 20, xMin: state.xMin ?? 0, xMax: state.xMax ?? 1.4
        });
        body.innerHTML = `
          <div class="mm-kpi-grid">
            <div class="mm-kpi"><div class="mm-kpi-label">Chế độ (r=${DE.fmt(state.r ?? 1.5, 2)})</div><div class="mm-kpi-val" style="font-size:12px;color:var(--amber)">${esc(sim.regime)}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">x_${sim.orbit.length - 1}</div><div class="mm-kpi-val">${DE.fmt(sim.orbit[sim.orbit.length - 1], 4)}</div></div>
          </div>
          <div class="mm-svg-wrap mb-2">${DR.renderCobwebSVG(sim, { height: 235 })}</div>
          <div class="text-sm text-muted">Cân bằng: ${sim.equilibria.map(e => `<strong>x*=${DE.fmt(e.x, 3)}</strong> (f'=${DE.fmt(e.derivative, 2)}, ${esc(e.status)})`).join(' · ') || '—'}</div>`;
      }
      return true;
    }

    if (state.mode === 'discrete-2d') {
      const sub = state.subMode || 'markov';
      if (sub === 'sir') {
        const res = DE.simulateDiscreteSIR({
          S0: state.S0 ?? 499, I0: state.I0 ?? 1, R0: state.R0 ?? 0,
          a: state.a ?? 0.004, r: state.r ?? 0.2, steps: state.steps ?? 15
        });
        body.innerHTML = `
          <div class="mm-kpi-grid">
            <div class="mm-kpi"><div class="mm-kpi-label">R₀ = aS₀/r</div><div class="mm-kpi-val" style="color:${res.outbreak?'var(--rose)':'var(--emerald)'}">${DE.fmt(res.r0Number, 2)}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Đỉnh I_max</div><div class="mm-kpi-val">${DE.fmt(res.peakI, 2)} (n=${res.peakDay})</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">I₃ (ngày 3)</div><div class="mm-kpi-val">${res.series[3] ? DE.fmt(res.series[3].I, 2) : '—'}</div></div>
          </div>
          <div class="mm-svg-wrap">${DR.renderOrbitSVG([
            { name: 'S', color: '#38bdf8', points: res.series.map(s => ({ t: s.n, v: s.S })) },
            { name: 'I', color: '#f43f5e', points: res.series.map(s => ({ t: s.n, v: s.I })) },
            { name: 'R', color: '#10b981', points: res.series.map(s => ({ t: s.n, v: s.R })) }
          ], { height: 220, xLabel: 'n', yLabel: 'Người' })}</div>`;
      } else {
        const res = DE.simulateLinear2D({
          a11: state.a11 ?? 0.7, a12: state.a12 ?? 0.4, a21: state.a21 ?? 0.3, a22: state.a22 ?? 0.6,
          x0: state.x0 ?? 1400, y0: state.y0 ?? 0, steps: state.steps ?? 20,
          labelX: state.labelX || 'X', labelY: state.labelY || 'Y'
        });
        const ss = res.steadyState;
        body.innerHTML = `
          <div class="mm-kpi-grid">
            <div class="mm-kpi"><div class="mm-kpi-label">${esc(res.labelX)}*</div><div class="mm-kpi-val">${ss ? `${DE.fmt(ss.x, 2)} (${DE.fmt(ss.pctX, 1)}%)` : DE.fmt(res.series[res.series.length - 1].x, 2)}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">${esc(res.labelY)}*</div><div class="mm-kpi-val">${ss ? `${DE.fmt(ss.y, 2)} (${DE.fmt(ss.pctY, 1)}%)` : DE.fmt(res.series[res.series.length - 1].y, 2)}</div></div>
          </div>
          <div class="mm-svg-wrap">${DR.renderOrbitSVG([
            { name: res.labelX, color: '#38bdf8', points: res.series.map(s => ({ t: s.n, v: s.x })) },
            { name: res.labelY, color: '#f59e0b', points: res.series.map(s => ({ t: s.n, v: s.y })) }
          ], { height: 220, xLabel: 'n', yLabel: 'Số lượng' })}</div>`;
      }
      return true;
    }

    if (state.mode === 'ode-1d') {
      const sub = state.subMode || 'phaseline';
      if (sub === 'numerical') {
        const res = DE.solveNumericalODE1D({
          expr: state.expr || '0.5*x*(1-x/100)', x0: state.x0 ?? 10, t0: state.t0 ?? 0,
          tEnd: state.tEnd ?? 2, h: state.h ?? 1, exactKind: state.exactKind || 'logistic',
          r: state.r ?? 0.5, K: state.K ?? 100, k: state.k ?? state.r ?? 0.2, Tenv: state.Tenv ?? 20
        });
        const last = res.rows[res.rows.length - 1];
        body.innerHTML = `
          <div class="mm-kpi-grid">
            <div class="mm-kpi"><div class="mm-kpi-label">Euler (t=${DE.fmt(last.t, 2)})</div><div class="mm-kpi-val" style="color:var(--rose)">${DE.fmt(last.euler, 4)}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">Heun</div><div class="mm-kpi-val" style="color:var(--amber)">${DE.fmt(last.heun, 4)}</div></div>
            <div class="mm-kpi"><div class="mm-kpi-label">RK4</div><div class="mm-kpi-val" style="color:var(--cyan)">${DE.fmt(last.rk4, 4)}</div></div>
            ${res.hasExact ? `<div class="mm-kpi"><div class="mm-kpi-label">Chính xác</div><div class="mm-kpi-val" style="color:var(--emerald)">${DE.fmt(last.exact, 4)}</div></div>` : ''}
          </div>
          <div class="mm-svg-wrap mb-2">${DR.renderNumericalODESVG(res, { height: 215 })}</div>
          <div class="md-table-wrap"><table class="mm-table"><thead><tr><th>n</th><th>t</th><th>Euler</th><th>Heun</th><th>RK4</th>${res.hasExact ? '<th>Exact</th>' : ''}</tr></thead><tbody>${res.rows.slice(0, 6).map(r => `<tr><td class="mono">${r.n}</td><td class="mono">${DE.fmt(r.t, 2)}</td><td class="mono">${DE.fmt(r.euler, 4)}</td><td class="mono">${DE.fmt(r.heun, 4)}</td><td class="mono fw-700">${DE.fmt(r.rk4, 4)}</td>${res.hasExact ? `<td class="mono">${DE.fmt(r.exact, 4)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
      } else {
        const res = DE.analyzeODE1D({
          expr: state.expr || 'x*(4-x)*(x-1)', params: { r: state.r ?? 0.4, K: state.K ?? 1000, h: state.h ?? 0 },
          xMin: state.xMin ?? -0.5, xMax: state.xMax ?? 5
        });
        body.innerHTML = `
          <div class="mm-svg-wrap mb-2">${DR.renderPhaseLineSVG(res, { height: 225 })}</div>
          <div class="callout" style="padding:8px 10px;font-size:12.5px">
            <strong>Điểm cân bằng:</strong> ${res.equilibria.map(e => `<code>x*=${DE.fmt(e.x, 3)}</code> (${esc(e.status)})`).join(' · ') || 'Không có trong miền — xu hướng đơn điệu!'}
          </div>`;
      }
      return true;
    }

    if (state.mode === 'ode-2d') {
      const seeds = Array.isArray(state.seeds) && state.seeds.length ? state.seeds : [[2, 1], [1.5, 2.5]];
      const res = DE.analyzeODE2D({
        fExpr: state.fExpr || 'x*(2 - y)', gExpr: state.gExpr || 'y*(-1 + x)',
        xMin: state.xMin ?? 0, xMax: state.xMax ?? 4, yMin: state.yMin ?? 0, yMax: state.yMax ?? 5,
        seeds
      });
      body.innerHTML = `
        <div class="mm-svg-wrap mb-2" id="${prefix}-o2-side-svg">${DR.renderPhasePlaneSVG(res, { height: 265 })}</div>
        <div class="md-table-wrap"><table class="mm-table"><thead><tr><th>Điểm cân bằng</th><th>τ</th><th>Δ</th><th>Phân loại 6 kiểu</th></tr></thead><tbody>${res.equilibria.map(e => `<tr><td class="mono fw-700">(${DE.fmt(e.x, 2)}, ${DE.fmt(e.y, 2)})</td><td class="mono">${DE.fmt(e.trace, 2)}</td><td class="mono">${DE.fmt(e.det, 2)}</td><td><strong>${esc(e.viType)}</strong></td></tr>`).join('') || '<tr><td colspan="4" class="text-muted">Không tìm thấy cân bằng</td></tr>'}</tbody></table></div>`;
      wirePhasePlaneClick($(prefix + '-o2-side-svg'), (mx, my) => {
        state.seeds = [...seeds, [mx, my]].slice(-7);
        rerender();
      });
      return true;
    }

    return false;
  }

  function getSideModeSummary(state) {
    if (state.mode === 'discrete-1d') {
      return {
        badge: `Sai phân 1D (${state.subMode || 'linear'}) • r=${state.r ?? 0.7}`,
        summary: `Cửa sổ bên phải đang mô phỏng Sai phân 1D (${state.subMode || 'linear'}): r=${state.r}, b=${state.b}, a0=${state.a0}, expr=${state.expr || 'linear'}.`
      };
    }
    if (state.mode === 'discrete-2d') {
      return {
        badge: `Hệ 2D (${state.subMode || 'markov'})`,
        summary: `Cửa sổ bên phải đang mô phỏng Hệ rời rạc 2D (${state.subMode || 'markov'}): a11=${state.a11}, a12=${state.a12}, S0=${state.S0}, I0=${state.I0}.`
      };
    }
    if (state.mode === 'ode-1d') {
      return {
        badge: `ODE 1D (${state.subMode || 'phaseline'})`,
        summary: `Cửa sổ bên phải đang mô phỏng ODE 1D (${state.subMode || 'phaseline'}): expr=${state.expr}, h=${state.h}, x0=${state.x0}.`
      };
    }
    if (state.mode === 'ode-2d') {
      return {
        badge: `ODE 2D • ${state.fExpr || 'Lotka-Volterra'}`,
        summary: `Cửa sổ bên phải đang mô phỏng Hệ ODE 2D: dx/dt = ${state.fExpr}, dy/dt = ${state.gExpr}.`
      };
    }
    return null;
  }

  global.DynamicsLabsUI = {
    initAll() {
      initDiscrete1DLab();
      initDiscrete2DLab();
      initODE1DLab();
      initODE2DLab();
    },
    renderSideMode,
    getSideModeSummary
  };
})(typeof window !== 'undefined' ? window : globalThis);
