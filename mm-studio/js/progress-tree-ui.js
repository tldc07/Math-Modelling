/* ==========================================================================
   Math Modelling Visual Studio — Learning Progress Tracking Tree (CO2011)
   Tracks 4 persistent localStorage learning streams across all 9 modules:
     1. Lecture beats visited : hcmut_mm_lecture_progress_v1  (28 beats, 40%)
     2. Math drills passed    : hcmut_mm_drills_solved_v1     (18 drills, 25%)
     3. Exam / Slide answers  : hcmut_mm_exam_answers_v1      (110 questions, 25%)
     4. Visual tips viewed    : hcmut_mm_visual_tips_done_v1  (18 SVG tips, 10%)
   + Live summary card for CBT Real Exam best score & Flagged Archive count.
   Zero-build, 100% file:// safe IIFE exposing window.ProgressTreeUI.
   ========================================================================== */
(function (global) {
  'use strict';

  const KEYS = {
    lecture: 'hcmut_mm_lecture_progress_v1',
    drills: 'hcmut_mm_drills_solved_v1',
    drillDrafts: 'hcmut_mm_drills_drafts_v1',
    tips: 'hcmut_mm_visual_tips_done_v1',
    exam: 'hcmut_mm_exam_answers_v1'
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function readSet(key) {
    try {
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) { return new Set(); }
  }
  function readObj(key) {
    try {
      const o = JSON.parse(localStorage.getItem(key) || '{}');
      return (o && typeof o === 'object') ? o : {};
    } catch (_) { return {}; }
  }
  function readLectureCompletedSet() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEYS.lecture) || 'null');
      if (raw && Array.isArray(raw.completed)) return new Set(raw.completed);
    } catch (_) {}
    return new Set();
  }

  /* 2-Branch Skill-Tree DAG Layout tailored to CO2011:
     Left Branch  : Part I Automata & Formal Languages (Modules 1 -> 5)
     Right Branch : Part II Discrete & Continuous Dynamical Systems (Modules 6 -> 9) */
  const TREE_LAYOUT = [
    { id: 'regex-lang',  short: '1. Regex',    x: 132, y: 98  },
    { id: 'fa-sim',      short: '2. DFA/NFA',  x: 132, y: 168 },
    { id: 'nfa-dfa',     short: '3. Subset',   x: 72,  y: 238 },
    { id: 'min-dfa',     short: '4. MinDFA',   x: 192, y: 238 },
    { id: 'fa-regex',    short: '5. GTG/Pump', x: 132, y: 310 },
    { id: 'discrete-1d', short: '6. 1D/Chaos', x: 368, y: 98  },
    { id: 'discrete-2d', short: '7. Markov',   x: 368, y: 168 },
    { id: 'ode-1d',      short: '8. ODE/RK4',  x: 368, y: 238 },
    { id: 'ode-2d',      short: '9. Jacobian', x: 368, y: 310 }
  ];

  const TREE_EDGES = [
    ['root', 'regex-lang'],
    ['regex-lang', 'fa-sim'],
    ['fa-sim', 'nfa-dfa'],
    ['fa-sim', 'min-dfa'],
    ['nfa-dfa', 'min-dfa'],
    ['nfa-dfa', 'fa-regex'],
    ['min-dfa', 'fa-regex'],
    ['root', 'discrete-1d'],
    ['discrete-1d', 'discrete-2d'],
    ['discrete-2d', 'ode-1d'],
    ['ode-1d', 'ode-2d']
  ];

  function computeProgressSnapshot() {
    const LC = global.LectureCurriculum;
    const MD = global.MMMathDrills;
    const VT = global.MMVisualTips;
    const EB = global.ExamBank;

    const lessonsDone = readLectureCompletedSet();
    const drillsDone = MD ? MD.getSolvedSet() : readSet(KEYS.drills);
    const tipsDone = VT ? VT.getViewedSet() : readSet(KEYS.tips);
    const examAns = (global.AppBridge && global.AppBridge.examAnswers && Object.keys(global.AppBridge.examAnswers).length)
      ? global.AppBridge.examAnswers
      : readObj(KEYS.exam);

    const lessons = (LC && Array.isArray(LC.LESSONS)) ? LC.LESSONS : [];
    const questions = (EB && Array.isArray(EB.QUESTIONS)) ? EB.QUESTIONS : [];

    let totalBeats = 0, doneBeats = 0;
    let totalDrills = 0, doneDrills = 0;
    let totalTips = 0, doneTips = 0;

    const perModule = lessons.map(l => {
      const beats = l.beats || [];
      const bDone = beats.filter(b => lessonsDone.has(b.id)).length;
      const bTot = beats.length;

      const mDrills = MD ? MD.getByLesson(l.id) : [];
      const dDone = mDrills.filter(d => drillsDone.has(d.id)).length;
      const dTot = mDrills.length;

      const mTips = VT ? VT.getByLesson(l.id) : [];
      const tDone = mTips.filter(t => tipsDone.has(t.id)).length;
      const tTot = mTips.length;

      const mQs = questions.filter(q => q.topic === l.id);
      let eDone = 0, eCorrect = 0;
      for (const q of mQs) {
        if (Object.prototype.hasOwnProperty.call(examAns, q.id)) {
          eDone++;
          if (examAns[q.id] === q.answer) eCorrect++;
        }
      }
      const eTot = mQs.length;

      totalBeats += bTot; doneBeats += bDone;
      totalDrills += dTot; doneDrills += dDone;
      totalTips += tTot; doneTips += tDone;

      // Weighted mastery: 40% Lecture + 25% Math Drills + 25% Exam Bank + 10% Visual Tips
      let wSum = 0, wTot = 0;
      if (bTot > 0) { wSum += (bDone / bTot) * 40; wTot += 40; }
      if (dTot > 0) { wSum += (dDone / dTot) * 25; wTot += 25; }
      if (eTot > 0) { wSum += (eDone / eTot) * 25; wTot += 25; }
      if (tTot > 0) { wSum += (tDone / tTot) * 10; wTot += 10; }
      const pct = wTot > 0 ? Math.round((wSum / wTot) * 100) : 0;

      return {
        id: l.id,
        part: l.part,
        number: l.number,
        title: l.title,
        shortTitle: l.shortTitle,
        pct,
        beats: { done: bDone, total: bTot },
        drills: { done: dDone, total: dTot },
        tips: { done: tDone, total: tTot },
        exam: { done: eDone, correct: eCorrect, total: eTot }
      };
    });

    let examAnsweredAll = 0, examCorrectAll = 0;
    for (const q of questions) {
      if (Object.prototype.hasOwnProperty.call(examAns, q.id)) {
        examAnsweredAll++;
        if (examAns[q.id] === q.answer) examCorrectAll++;
      }
    }

    const overallPct = perModule.length
      ? Math.round(perModule.reduce((s, m) => s + m.pct, 0) / perModule.length)
      : 0;
    const part1Mods = perModule.filter(m => m.part === 'I');
    const part2Mods = perModule.filter(m => m.part === 'II');
    const part1Pct = part1Mods.length ? Math.round(part1Mods.reduce((s, m) => s + m.pct, 0) / part1Mods.length) : 0;
    const part2Pct = part2Mods.length ? Math.round(part2Mods.reduce((s, m) => s + m.pct, 0) / part2Mods.length) : 0;

    return {
      overallPct,
      part1Pct,
      part2Pct,
      perModule,
      totals: {
        beats: { done: doneBeats, total: totalBeats },
        drills: { done: doneDrills, total: totalDrills },
        tips: { done: doneTips, total: totalTips },
        exam: { done: examAnsweredAll, correct: examCorrectAll, total: questions.length }
      }
    };
  }

  function renderSkillTreeSVG(snap, selectedModId) {
    const byId = {};
    snap.perModule.forEach(m => { byId[m.id] = m; });

    const pos = { root: { x: 250, y: 34, pct: snap.overallPct, short: 'CO2011' } };
    TREE_LAYOUT.forEach(n => {
      pos[n.id] = { x: n.x, y: n.y, pct: byId[n.id] ? byId[n.id].pct : 0, short: n.short, id: n.id };
    });

    const W = 500, H = 356, r = 21;
    const edgeSvg = TREE_EDGES.map(([a, b]) => {
      const p1 = pos[a], p2 = pos[b];
      if (!p1 || !p2) return '';
      const active = p2.pct >= 100 || (p1.pct >= 50 && p2.pct > 0);
      const partial = !active && (p1.pct > 0 || p2.pct > 0);
      const stroke = active ? '#34d399' : (partial ? '#fbbf24' : '#475569');
      const sw = active ? 2.6 : (partial ? 2.1 : 1.5);
      const dash = active ? '' : 'stroke-dasharray="4 3"';
      return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${sw}" ${dash}/>`;
    }).join('');

    const nodeEntries = [
      { key: 'root', x: 250, y: 34, r: 23, label: 'CO2011', sub: `${snap.overallPct}%`, pct: snap.overallPct, clickable: false },
      ...TREE_LAYOUT.map(n => {
        const pct = byId[n.id] ? byId[n.id].pct : 0;
        return { key: n.id, x: n.x, y: n.y, r, label: n.short, sub: pct >= 100 ? '✓100%' : `${pct}%`, pct, clickable: true };
      })
    ];

    const nodesSvg = nodeEntries.map(nd => {
      const isSel = selectedModId && nd.key === selectedModId;
      const isDone = nd.pct >= 100;
      const isProg = nd.pct > 0 && nd.pct < 100;
      const fill = isDone ? '#0e362b' : (isProg ? '#34250c' : '#16243d');
      const stroke = isDone ? '#34d399' : (isProg ? '#fbbf24' : '#38bdf8');
      const ringR = nd.r + 4;
      const ringC = 2 * Math.PI * ringR;
      const offset = ringC * (1 - Math.max(0, Math.min(100, nd.pct)) / 100);
      const ringColor = isDone ? '#34d399' : '#fbbf24';
      const badgeW = Math.max(66, nd.label.length * 6.5 + 12);
      return `
        <g class="pt-tree-node ${nd.clickable ? 'is-clickable' : ''} ${isSel ? 'is-selected' : ''}" ${nd.clickable ? `data-pt-node="${esc(nd.key)}" tabindex="0" role="button" aria-label="Xem tiến độ ${esc(nd.label)}: ${nd.pct}%"` : ''}>
          ${isSel ? `<circle cx="${nd.x}" cy="${nd.y}" r="${ringR + 4}" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="3 2"/>` : ''}
          <circle cx="${nd.x}" cy="${nd.y}" r="${ringR}" fill="none" stroke="#475569" stroke-width="3" opacity="0.4"/>
          ${nd.pct > 0 ? `<circle cx="${nd.x}" cy="${nd.y}" r="${ringR}" fill="none" stroke="${ringColor}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${ringC.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 ${nd.x} ${nd.y})"/>` : ''}
          <circle cx="${nd.x}" cy="${nd.y}" r="${nd.r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <text x="${nd.x}" y="${nd.y}" text-anchor="middle" dominant-baseline="central" fill="#f8fafc" font-size="${nd.key === 'root' ? 10.5 : 10.5}" font-weight="800" font-family="var(--font-mono)">${esc(nd.sub)}</text>
          ${nd.key !== 'root' ? `
            <rect x="${nd.x - badgeW / 2}" y="${nd.y + nd.r + 5}" width="${badgeW}" height="15" rx="4" fill="#0b1220" fill-opacity="0.92"/>
            <text x="${nd.x}" y="${nd.y + nd.r + 12.5}" text-anchor="middle" dominant-baseline="central" fill="${isDone ? '#34d399' : (isProg ? '#fbbf24' : '#38bdf8')}" font-size="9.5" font-weight="800" font-family="var(--font-mono)">${esc(nd.label)}</text>` : ''}
        </g>`;
    }).join('');

    const branchLabels = `
      <text x="78" y="44" text-anchor="middle" fill="#a78bfa" font-size="9.6" font-weight="800" font-family="var(--font-mono)">PHẦN I: AUTOMATA (${snap.part1Pct}%)</text>
      <text x="422" y="44" text-anchor="middle" fill="#34d399" font-size="9.6" font-weight="800" font-family="var(--font-mono)">PHẦN II: ĐỘNG LỰC (${snap.part2Pct}%)</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Cây Tiến độ Học tập CO2011" style="max-width:100%;height:auto;display:block;margin:0 auto">${branchLabels}${edgeSvg}${nodesSvg}</svg>`;
  }

  function miniBarRow(icon, label, done, total, colorVar, extraText, btnLabel, btnAttr) {
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return `
      <div class="pt-mini-row">
        <span class="pt-mini-label">${icon} ${esc(label)}</span>
        <div class="pt-bar-track"><div class="pt-bar-fill" style="width:${pct}%;background:${colorVar}"></div></div>
        <span class="pt-mini-val mono">${done}/${total}${extraText ? ` <span class="text-muted">${esc(extraText)}</span>` : ''}</span>
        <button type="button" class="btn btn-sm pt-jump-btn" ${btnAttr}>${esc(btnLabel)}</button>
      </div>`;
  }

  function init() {
    const drawer = $('progress-tree-drawer');
    const bodyEl = $('pt-body');
    const headerBtn = $('pt-header-btn');
    const lectureBtn = $('lt-progress-tree-btn');
    const totalBadge = $('pt-total-badge');
    const closeBtn = $('pt-close-btn');
    const resetBtn = $('pt-reset-btn');
    if (!drawer || !bodyEl) return;

    let isOpen = false;
    let selectedModId = null;

    function updateBadges(snap) {
      const s = snap || computeProgressSnapshot();
      if (headerBtn) headerBtn.textContent = `🌳 Tiến độ (${s.overallPct}%)`;
      if (lectureBtn) lectureBtn.textContent = `🌳 ${s.overallPct}%`;
      if (totalBadge) totalBadge.textContent = `${s.overallPct}%`;
      return s;
    }

    function render() {
      const snap = updateBadges();
      const t = snap.totals;
      const examAcc = t.exam.done > 0 ? Math.round((t.exam.correct / t.exam.done) * 100) : 0;
      const cbtHist = (global.RealExamUI && global.RealExamUI.getHistory) ? global.RealExamUI.getHistory() : [];
      const cbtBest = (global.RealExamUI && global.RealExamUI.getBestScoreOverall) ? global.RealExamUI.getBestScoreOverall() : null;
      const flagCnt = (global.ExamFlags && global.ExamFlags.count) ? global.ExamFlags.count() : 0;

      const cardsHtml = snap.perModule.map(m => {
        const isSel = selectedModId === m.id;
        const isDone = m.pct >= 100;
        const partTag = m.part === 'I' ? 'Phần I' : 'Phần II';
        return `
          <div class="pt-module-card ${isSel ? 'is-selected' : ''} ${isDone ? 'is-done' : ''}" id="pt-card-${esc(m.id)}">
            <div class="pt-mod-head">
              <strong class="pt-mod-title">${m.part === 'I' ? '🔤' : '📈'} ${esc(m.shortTitle)}</strong>
              <div class="flex items-center gap-1" style="flex-shrink:0">
                <span class="badge badge-violet">${partTag}</span>
                <span class="badge ${isDone ? 'badge-emerald' : 'badge-cyan'} mono">${m.pct}%</span>
              </div>
            </div>
            <div class="pt-bar-track pt-mod-track"><div class="pt-bar-fill" style="width:${m.pct}%;background:${isDone ? 'var(--emerald)' : 'var(--cyan)'}"></div></div>
            <div class="pt-mini-list">
              ${miniBarRow('📖', 'Bài giảng', m.beats.done, m.beats.total, 'var(--cyan)', '', 'Học', `data-pt-go="lesson" data-pt-mod="${esc(m.id)}"`)}
              ${miniBarRow('🧮', 'Thực hành tính', m.drills.done, m.drills.total, 'var(--emerald)', '', 'Làm', `data-pt-go="drills" data-pt-mod="${esc(m.id)}"`)}
              ${miniBarRow('📝', 'Đề thi & Slide', m.exam.done, m.exam.total, 'var(--violet)', `(${m.exam.correct}✓)`, 'Đề', `data-pt-go="exam" data-pt-mod="${esc(m.id)}"`)}
              ${miniBarRow('💡', 'Mẹo trực quan', m.tips.done, m.tips.total, 'var(--amber)', '', 'Mẹo', `data-pt-go="tips" data-pt-mod="${esc(m.id)}"`)}
            </div>
          </div>`;
      }).join('');

      bodyEl.innerHTML = `
        <div class="pt-dual-bars">
          <div class="pt-dual-bar-card is-basic">
            <div class="pt-dual-bar-head">
              <strong>📘 Tổng tiến độ ôn thi CO2011 (HK261)</strong>
              <span class="badge badge-cyan mono">${snap.overallPct}%</span>
            </div>
            <div class="pt-bar-track pt-dual-track"><div class="pt-bar-fill" style="width:${snap.overallPct}%;background:var(--cyan)"></div></div>
            <div class="pt-dual-meta">40% Bài giảng (28 chặng) · 25% Thực hành (18 bài) · 25% Đề thi (110 câu) · 10% Mẹo SVG (18 mẹo)</div>
          </div>
          <div class="pt-dual-bar-card">
            <div class="pt-dual-bar-head">
              <strong>🎯 Chế độ Thi thật CBT &amp; 🗄 Kho Lưu trữ</strong>
              <span class="badge badge-emerald mono">${cbtBest !== null ? `Cao nhất: ${cbtBest.toFixed(2)}/10` : 'Chưa thi thử'}</span>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 mt-2">
              <span class="text-sm text-muted">Đã thi <strong>${cbtHist.length}</strong> lượt · Đã lưu <strong>${flagCnt}</strong> câu cần lưu ý</span>
              <div class="flex flex-wrap gap-2">
                <button type="button" class="btn btn-sm btn-emerald" id="pt-open-cbt-btn">🎯 Vào Thi thật</button>
                <button type="button" class="btn btn-sm" id="pt-open-archive-btn">🗄 Lưu trữ (${flagCnt})</button>
              </div>
            </div>
          </div>
        </div>

        <div class="pt-kpi-grid">
          <div class="pt-kpi-card">
            <div class="pt-kpi-val" style="color:var(--cyan)">${t.beats.done}/${t.beats.total}</div>
            <div class="pt-kpi-lbl">📖 Chặng giảng</div>
          </div>
          <div class="pt-kpi-card">
            <div class="pt-kpi-val" style="color:var(--emerald)">${t.drills.done}/${t.drills.total}</div>
            <div class="pt-kpi-lbl">🧮 Thực hành</div>
          </div>
          <div class="pt-kpi-card">
            <div class="pt-kpi-val" style="color:var(--violet)">${t.exam.done}/${t.exam.total}</div>
            <div class="pt-kpi-lbl">📝 Câu đề (${examAcc}%✓)</div>
          </div>
          <div class="pt-kpi-card">
            <div class="pt-kpi-val" style="color:var(--amber)">${t.tips.done}/${t.tips.total}</div>
            <div class="pt-kpi-lbl">💡 Mẹo SVG</div>
          </div>
        </div>

        <div class="pt-svg-wrap">
          <div class="pt-svg-head">
            <span>🌳 Cây Tri thức &amp; Tiến độ CO2011 (Click nút để xem chi tiết)</span>
          </div>
          <div class="mm-svg-wrap" id="pt-tree-svg">${renderSkillTreeSVG(snap, selectedModId)}</div>
        </div>

        <div class="pt-section-label">📚 Chi tiết 9 Chuyên đề (Phần I Automata &amp; Phần II Hệ Động lực)</div>
        <div class="pt-cards-list">${cardsHtml}</div>
      `;

      $('pt-open-cbt-btn')?.addEventListener('click', () => {
        setOpen(false);
        if (global.AppBridge && global.AppBridge.openRealExam) global.AppBridge.openRealExam();
      });
      $('pt-open-archive-btn')?.addEventListener('click', () => {
        setOpen(false);
        if (global.AppBridge && global.AppBridge.openExamArchive) global.AppBridge.openExamArchive();
      });

      bodyEl.querySelectorAll('[data-pt-node]').forEach(el => {
        const activate = () => {
          selectedModId = el.dataset.ptNode;
          render();
          const card = $(`pt-card-${selectedModId}`);
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
        el.addEventListener('click', activate);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
        });
      });

      bodyEl.querySelectorAll('[data-pt-go]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.ptGo;
          const modId = btn.dataset.ptMod;
          setOpen(false);
          if (target === 'exam') {
            if (global.AppBridge && global.AppBridge.closeLecture) global.AppBridge.closeLecture();
            if (global.AppBridge && global.AppBridge.openExamTopic) global.AppBridge.openExamTopic(modId || 'all');
          } else if (global.AppBridge && global.AppBridge.openLecture) {
            global.AppBridge.openLecture(modId, 0, target);
          }
        });
      });
    }

    function setOpen(flag) {
      isOpen = !!flag;
      drawer.classList.toggle('open', isOpen);
      document.body.classList.toggle('pt-drawer-open', isOpen);
      if (isOpen) {
        if (global.AppBridge && global.AppBridge.closeRefSheetDrawer) global.AppBridge.closeRefSheetDrawer();
        if (global.AppBridge && global.AppBridge.closeAiDrawer) global.AppBridge.closeAiDrawer();
        render();
      }
    }

    headerBtn?.addEventListener('click', () => setOpen(!isOpen));
    lectureBtn?.addEventListener('click', () => setOpen(!isOpen));
    closeBtn?.addEventListener('click', () => setOpen(false));
    resetBtn?.addEventListener('click', () => {
      if (!global.confirm || global.confirm('Bạn có chắc muốn đặt lại TOÀN BỘ tiến độ học (bài giảng, bài thực hành, mẹo đã xem và đáp án Tab 2)?')) {
        try { Object.values(KEYS).forEach(k => localStorage.removeItem(k)); } catch (_) {}
        if (global.AppBridge) {
          Object.keys(global.AppBridge.examAnswers || {}).forEach(k => delete global.AppBridge.examAnswers[k]);
          if (Array.isArray(global.AppBridge.onProgressReset)) {
            global.AppBridge.onProgressReset.forEach(fn => fn());
          }
          global.AppBridge.notifyExamAnswers();
          if (global.AppBridge.notifyProgressChanged) global.AppBridge.notifyProgressChanged();
        }
        selectedModId = null;
        render();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        e.stopImmediatePropagation();
        setOpen(false);
      }
    }, true);

    const bindBridge = () => {
      if (!global.AppBridge) return;
      global.AppBridge.onExamAnswersChanged.push(() => { if (isOpen) render(); else updateBadges(); });
      global.AppBridge.onProgressChanged = global.AppBridge.onProgressChanged || [];
      global.AppBridge.onProgressChanged.push(() => { if (isOpen) render(); else updateBadges(); });
      global.AppBridge.notifyProgressChanged = () => {
        (global.AppBridge.onProgressChanged || []).forEach(fn => { try { fn(); } catch (_) {} });
      };
      global.AppBridge.openProgressTree = () => setOpen(true);
      global.AppBridge.closeProgressTree = () => setOpen(false);
      global.AppBridge.isProgressTreeOpen = () => isOpen;
      global.AppBridge.refreshProgressBadges = () => updateBadges();
    };
    bindBridge();
    if (!global.AppBridge) setTimeout(bindBridge, 0);
    if (global.ExamFlags && global.ExamFlags.onChanged) {
      global.ExamFlags.onChanged(() => { if (isOpen) render(); });
    }

    updateBadges();
  }

  global.ProgressTreeUI = { init, computeProgressSnapshot, renderSkillTreeSVG, KEYS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
