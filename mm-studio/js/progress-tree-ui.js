/* ==========================================================================
   Math Modelling Visual Studio — Dual Learning Progress Tracking Tree (CO2011)
   Tracks TWO SEPARATE persistent progress bars:
     1. 📘 Tiến độ Cơ bản (Core Final Exam Scope):
          • 9 Basic Lectures (28 beats, 35%)
          • 18 Basic Math Drills (20%)
          • 120 Basic Exam & Teaching-Plan Questions (25%)
          • 19 Basic Visual Tips incl. Instructor Mind-Map (5%)
          • 38 Assignment IAP Ownership Questions incl. 8 Appendix A (15%)
     2. 🌟 Tiến độ Nâng cao (Textbook & Teaching-Plan Extensions):
          • 6 Advanced Lectures NC-1..NC-6 (12 beats, 45%)
          • 6 Advanced Math Drills (20%)
          • 18 Advanced Exam Questions (25%)
          • 6 Advanced Visual Tips (10%)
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
    exam: 'hcmut_mm_exam_answers_v1',
    assignment: 'hcmut_mm_assignment_quiz_v1'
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

  /* 2-Branch Skill-Tree DAG Layout tailored to Core CO2011 (9 Basic Modules):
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

  function computeAssignmentStats() {
    if (global.AssignmentUI && typeof global.AssignmentUI.getQuizStats === 'function') {
      return global.AssignmentUI.getQuizStats();
    }
    const QD = global.AssignmentQuizData;
    const qs = (QD && Array.isArray(QD.QUESTIONS)) ? QD.QUESTIONS : [];
    const ans = readObj(KEYS.assignment);
    let answered = 0, correct = 0;
    qs.forEach(q => {
      if (ans[q.id] !== undefined) {
        answered++;
        if (ans[q.id] === q.correct) correct++;
      }
    });
    return { total: qs.length, answered, correct };
  }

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

    const allLessons = (LC && Array.isArray(LC.LESSONS)) ? LC.LESSONS : [];
    const allQuestions = (EB && Array.isArray(EB.QUESTIONS)) ? EB.QUESTIONS : [];
    const allDrills = (MD && Array.isArray(MD.DRILLS)) ? MD.DRILLS : [];
    const allTips = (VT && Array.isArray(VT.TIPS)) ? VT.TIPS : [];

    const basicLessons = allLessons.filter(l => l.tier !== 'advanced');
    const advLessons = allLessons.filter(l => l.tier === 'advanced');
    const basicQuestions = allQuestions.filter(q => q.tier !== 'advanced');
    const advQuestions = allQuestions.filter(q => q.tier === 'advanced');
    const basicDrills = allDrills.filter(d => d.tier !== 'advanced');
    const advDrills = allDrills.filter(d => d.tier === 'advanced');
    const basicTips = allTips.filter(t => t.tier !== 'advanced');
    const advTips = allTips.filter(t => t.tier === 'advanced');

    const mapModule = (l, qsPool, wBeats, wDrills, wExam, wTips) => {
      const beats = l.beats || [];
      const bDone = beats.filter(b => lessonsDone.has(b.id)).length;
      const bTot = beats.length;

      const mDrills = MD ? MD.getByLesson(l.id) : [];
      const dDone = mDrills.filter(d => drillsDone.has(d.id)).length;
      const dTot = mDrills.length;

      const mTips = VT ? VT.getByLesson(l.id) : [];
      const tDone = mTips.filter(t => tipsDone.has(t.id)).length;
      const tTot = mTips.length;

      const mQs = qsPool.filter(q => q.topic === l.id);
      let eDone = 0, eCorrect = 0;
      for (const q of mQs) {
        if (Object.prototype.hasOwnProperty.call(examAns, q.id)) {
          eDone++;
          if (examAns[q.id] === q.answer) eCorrect++;
        }
      }
      const eTot = mQs.length;

      let wSum = 0, wTot = 0;
      if (bTot > 0) { wSum += (bDone / bTot) * wBeats; wTot += wBeats; }
      if (dTot > 0) { wSum += (dDone / dTot) * wDrills; wTot += wDrills; }
      if (eTot > 0) { wSum += (eDone / eTot) * wExam; wTot += wExam; }
      if (tTot > 0) { wSum += (tDone / tTot) * wTips; wTot += wTips; }
      const pct = wTot > 0 ? Math.round((wSum / wTot) * 100) : 0;

      return {
        id: l.id,
        part: l.part,
        tier: l.tier === 'advanced' ? 'advanced' : 'basic',
        number: l.number,
        title: l.title,
        shortTitle: l.shortTitle,
        pct,
        beats: { done: bDone, total: bTot },
        drills: { done: dDone, total: dTot },
        tips: { done: tDone, total: tTot },
        exam: { done: eDone, correct: eCorrect, total: eTot }
      };
    };

    const perModule = basicLessons.map(l => mapModule(l, basicQuestions, 40, 25, 25, 10));
    const advModules = advLessons.map(l => mapModule(l, advQuestions, 45, 20, 25, 10));

    // Basic totals (completely independent from Advanced items!)
    const bBeatsTot = basicLessons.reduce((s, l) => s + (l.beats ? l.beats.length : 0), 0);
    const bBeatsDone = basicLessons.reduce((s, l) => s + (l.beats || []).filter(b => lessonsDone.has(b.id)).length, 0);
    const bDrillsTot = basicDrills.length;
    const bDrillsDone = basicDrills.filter(d => drillsDone.has(d.id)).length;
    const bTipsTot = basicTips.length;
    const bTipsDone = basicTips.filter(t => tipsDone.has(t.id)).length;
    let bExamDone = 0, bExamCorrect = 0;
    for (const q of basicQuestions) {
      if (Object.prototype.hasOwnProperty.call(examAns, q.id)) {
        bExamDone++;
        if (examAns[q.id] === q.answer) bExamCorrect++;
      }
    }
    const asgStats = computeAssignmentStats();

    let bWSum = 0, bWTot = 0;
    if (bBeatsTot > 0) { bWSum += (bBeatsDone / bBeatsTot) * 35; bWTot += 35; }
    if (bDrillsTot > 0) { bWSum += (bDrillsDone / bDrillsTot) * 20; bWTot += 20; }
    if (basicQuestions.length > 0) { bWSum += (bExamDone / basicQuestions.length) * 25; bWTot += 25; }
    if (bTipsTot > 0) { bWSum += (bTipsDone / bTipsTot) * 5; bWTot += 5; }
    if (asgStats.total > 0) { bWSum += (asgStats.answered / asgStats.total) * 15; bWTot += 15; }
    const basicPct = bWTot > 0 ? Math.round((bWSum / bWTot) * 100) : 0;

    // Advanced totals (completely independent from Basic items!)
    const aBeatsTot = advLessons.reduce((s, l) => s + (l.beats ? l.beats.length : 0), 0);
    const aBeatsDone = advLessons.reduce((s, l) => s + (l.beats || []).filter(b => lessonsDone.has(b.id)).length, 0);
    const aDrillsTot = advDrills.length;
    const aDrillsDone = advDrills.filter(d => drillsDone.has(d.id)).length;
    const aTipsTot = advTips.length;
    const aTipsDone = advTips.filter(t => tipsDone.has(t.id)).length;
    let aExamDone = 0, aExamCorrect = 0;
    for (const q of advQuestions) {
      if (Object.prototype.hasOwnProperty.call(examAns, q.id)) {
        aExamDone++;
        if (examAns[q.id] === q.answer) aExamCorrect++;
      }
    }

    let aWSum = 0, aWTot = 0;
    if (aBeatsTot > 0) { aWSum += (aBeatsDone / aBeatsTot) * 45; aWTot += 45; }
    if (aDrillsTot > 0) { aWSum += (aDrillsDone / aDrillsTot) * 20; aWTot += 20; }
    if (advQuestions.length > 0) { aWSum += (aExamDone / advQuestions.length) * 25; aWTot += 25; }
    if (aTipsTot > 0) { aWSum += (aTipsDone / aTipsTot) * 10; aWTot += 10; }
    const advPct = aWTot > 0 ? Math.round((aWSum / aWTot) * 100) : 0;

    const part1Mods = perModule.filter(m => m.part === 'I');
    const part2Mods = perModule.filter(m => m.part === 'II');
    const part1Pct = part1Mods.length ? Math.round(part1Mods.reduce((s, m) => s + m.pct, 0) / part1Mods.length) : 0;
    const part2Pct = part2Mods.length ? Math.round(part2Mods.reduce((s, m) => s + m.pct, 0) / part2Mods.length) : 0;

    const basicTotals = {
      beats: { done: bBeatsDone, total: bBeatsTot },
      drills: { done: bDrillsDone, total: bDrillsTot },
      tips: { done: bTipsDone, total: bTipsTot },
      exam: { done: bExamDone, correct: bExamCorrect, total: basicQuestions.length },
      assignment: asgStats
    };
    const advTotals = {
      beats: { done: aBeatsDone, total: aBeatsTot },
      drills: { done: aDrillsDone, total: aDrillsTot },
      tips: { done: aTipsDone, total: aTipsTot },
      exam: { done: aExamDone, correct: aExamCorrect, total: advQuestions.length }
    };

    return {
      overallPct: basicPct,
      basicPct,
      advPct,
      part1Pct,
      part2Pct,
      perModule,
      advModules,
      totals: basicTotals,
      basic: { pct: basicPct, modules: perModule, totals: basicTotals },
      advanced: { pct: advPct, modules: advModules, totals: advTotals },
      asgStats
    };
  }

  function renderSkillTreeSVG(snap, selectedModId) {
    const byId = {};
    snap.perModule.forEach(m => { byId[m.id] = m; });

    const pos = { root: { x: 250, y: 34, pct: snap.basicPct, short: 'CO2011' } };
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
      { key: 'root', x: 250, y: 34, r: 23, label: 'CO2011', sub: `${snap.basicPct}%`, pct: snap.basicPct, clickable: false },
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
          ${nd.clickable ? `<title>${esc(nd.label)}: ${nd.pct}% — Click để xem thẻ tiến độ · Double-click để mở Lab</title>` : ''}
          <circle cx="${nd.x}" cy="${nd.y}" r="${ringR}" fill="none" stroke="#475569" stroke-width="3" opacity="0.4"/>
          ${nd.pct > 0 ? `<circle cx="${nd.x}" cy="${nd.y}" r="${ringR}" fill="none" stroke="${ringColor}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${ringC.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 ${nd.x} ${nd.y})"/>` : ''}
          <circle cx="${nd.x}" cy="${nd.y}" r="${nd.r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <text x="${nd.x}" y="${nd.y}" text-anchor="middle" dominant-baseline="central" fill="#f8fafc" font-size="10.5" font-weight="800" font-family="var(--font-mono)">${esc(nd.sub)}</text>
          ${nd.key !== 'root' ? `
            <rect x="${nd.x - badgeW / 2}" y="${nd.y + nd.r + 5}" width="${badgeW}" height="15" rx="4" fill="#0b1220" fill-opacity="0.92"/>
            <text x="${nd.x}" y="${nd.y + nd.r + 12.5}" text-anchor="middle" dominant-baseline="central" fill="${isDone ? '#34d399' : (isProg ? '#fbbf24' : '#38bdf8')}" font-size="9.5" font-weight="800" font-family="var(--font-mono)">${esc(nd.label)}</text>` : ''}
        </g>`;
    }).join('');

    const branchLabels = `
      <text x="78" y="44" text-anchor="middle" fill="#a78bfa" font-size="9.6" font-weight="800" font-family="var(--font-mono)">PHẦN I: AUTOMATA (${snap.part1Pct}%)</text>
      <text x="422" y="44" text-anchor="middle" fill="#34d399" font-size="9.6" font-weight="800" font-family="var(--font-mono)">PHẦN II: ĐỘNG LỰC (${snap.part2Pct}%)</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Cây Tiến độ Học tập Cơ bản CO2011" style="max-width:100%;height:auto;display:block;margin:0 auto">${branchLabels}${edgeSvg}${nodesSvg}</svg>`;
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
      if (headerBtn) headerBtn.textContent = `🌳 CB ${s.basicPct}% · NC ${s.advPct}%`;
      if (lectureBtn) lectureBtn.textContent = `🌳 CB ${s.basicPct}% · NC ${s.advPct}%`;
      if (totalBadge) totalBadge.textContent = `CB ${s.basicPct}% · NC ${s.advPct}%`;
      return s;
    }

    function renderModuleCards(mods, isAdv) {
      return mods.map(m => {
        const isSel = selectedModId === m.id;
        const isDone = m.pct >= 100;
        const partTag = isAdv ? '🌟 Nâng cao' : (m.part === 'I' ? 'Phần I' : 'Phần II');
        const icon = isAdv ? '🌟' : (m.part === 'I' ? '🔤' : '📈');
        const accentColor = isDone ? 'var(--emerald)' : (isAdv ? 'var(--amber)' : 'var(--cyan)');
        return `
          <div class="pt-module-card ${isAdv ? 'is-advanced' : ''} ${isSel ? 'is-selected' : ''} ${isDone ? 'is-done' : ''}" id="pt-card-${esc(m.id)}">
            <div class="pt-mod-head">
              <button type="button" class="pt-mod-title-btn" data-pt-go="${isAdv ? 'lesson' : 'lab'}" data-pt-mod="${esc(m.id)}" title="${isAdv ? 'Mở bài giảng nâng cao' : 'Mở thẳng tab Lab của bài này'}">${icon} ${esc(m.shortTitle)} <span class="pt-open-arrow">↗</span></button>
              <div class="flex items-center gap-1" style="flex-shrink:0">
                <span class="badge ${isAdv ? 'badge-amber' : 'badge-violet'}">${partTag}</span>
                <span class="badge ${isDone ? 'badge-emerald' : (isAdv ? 'badge-amber' : 'badge-cyan')} mono">${m.pct}%</span>
              </div>
            </div>
            <div class="pt-bar-track pt-mod-track"><div class="pt-bar-fill" style="width:${m.pct}%;background:${accentColor}"></div></div>
            <div class="pt-mini-list">
              ${isAdv ? '' : `<div class="pt-mini-row pt-lab-shortcut">
                <span class="pt-mini-label">🧪 Tab Lab</span>
                <span class="text-sm text-muted" style="flex:1">Mở tab thực hành tương tác</span>
                <button type="button" class="btn btn-sm btn-primary pt-jump-btn" data-pt-go="lab" data-pt-mod="${esc(m.id)}">Mở tab</button>
              </div>`}
              ${miniBarRow('📖', 'Bài giảng', m.beats.done, m.beats.total, isAdv ? 'var(--amber)' : 'var(--cyan)', '', 'Học', `data-pt-go="lesson" data-pt-mod="${esc(m.id)}"`)}
              ${miniBarRow('🧮', 'Thực hành tính', m.drills.done, m.drills.total, 'var(--emerald)', '', 'Làm', `data-pt-go="drills" data-pt-mod="${esc(m.id)}"`)}
              ${miniBarRow('📝', isAdv ? 'Trắc nghiệm NC' : 'Đề thi & Slide', m.exam.done, m.exam.total, 'var(--violet)', `(${m.exam.correct}✓)`, 'Đề', `data-pt-go="exam" data-pt-mod="${esc(m.id)}"`)}
              ${miniBarRow('💡', 'Mẹo trực quan', m.tips.done, m.tips.total, 'var(--amber)', '', 'Mẹo', `data-pt-go="tips" data-pt-mod="${esc(m.id)}"`)}
            </div>
          </div>`;
      }).join('');
    }

    function render() {
      const snap = updateBadges();
      const bt = snap.basic.totals;
      const at = snap.advanced.totals;
      const basicExamAcc = bt.exam.done > 0 ? Math.round((bt.exam.correct / bt.exam.done) * 100) : 0;
      const advExamAcc = at.exam.done > 0 ? Math.round((at.exam.correct / at.exam.done) * 100) : 0;
      const cbtHist = (global.RealExamUI && global.RealExamUI.getHistory) ? global.RealExamUI.getHistory() : [];
      const cbtBest = (global.RealExamUI && global.RealExamUI.getBestScoreOverall) ? global.RealExamUI.getBestScoreOverall() : null;
      const flagCnt = (global.ExamFlags && global.ExamFlags.count) ? global.ExamFlags.count() : 0;
      const asgStats = snap.asgStats;
      const asgPct = asgStats.total > 0 ? Math.round((asgStats.answered / asgStats.total) * 100) : 0;

      const basicCardsHtml = renderModuleCards(snap.perModule, false);
      const advCardsHtml = renderModuleCards(snap.advModules, true);

      bodyEl.innerHTML = `
        <!-- ==================== TWO SEPARATE PROGRESS TRACKING BARS ==================== -->
        <div class="pt-dual-bars">
          <!-- BAR 1: BASIC (CORE FINAL EXAM SCOPE) -->
          <div class="pt-dual-bar-card is-basic" id="pt-bar-basic">
            <div class="pt-dual-bar-head">
              <strong>📘 Thanh 1 — Tiến độ Cơ bản (Trọng tâm Thi cuối kỳ)</strong>
              <span class="badge badge-cyan mono" id="pt-basic-pct-badge">${snap.basicPct}%</span>
            </div>
            <div class="pt-bar-track pt-dual-track"><div class="pt-bar-fill" style="width:${snap.basicPct}%;background:linear-gradient(90deg,var(--cyan),var(--emerald))"></div></div>
            <div class="pt-dual-meta">
              35% Bài giảng (${bt.beats.done}/${bt.beats.total}) · 20% Thực hành (${bt.drills.done}/${bt.drills.total}) · 25% Đề cơ bản (${bt.exam.done}/${bt.exam.total}) · 15% BTL IAP (${asgStats.answered}/${asgStats.total}) · 5% Mẹo (${bt.tips.done}/${bt.tips.total})
            </div>
          </div>

          <!-- BAR 2: ADVANCED (TEXTBOOKS & TEACHING-PLAN EXTENSIONS) -->
          <div class="pt-dual-bar-card is-advanced" id="pt-bar-advanced">
            <div class="pt-dual-bar-head">
              <strong>🌟 Thanh 2 — Tiến độ Nâng cao (Giáo trình &amp; Mở rộng)</strong>
              <span class="badge badge-amber mono" id="pt-adv-pct-badge">${snap.advPct}%</span>
            </div>
            <div class="pt-bar-track pt-dual-track"><div class="pt-bar-fill" style="width:${snap.advPct}%;background:linear-gradient(90deg,var(--amber),var(--violet))"></div></div>
            <div class="pt-dual-meta">
              45% Bài giảng NC (${at.beats.done}/${at.beats.total}) · 20% Thực hành NC (${at.drills.done}/${at.drills.total}) · 25% Đề NC (${at.exam.done}/${at.exam.total}) · 10% Mẹo NC (${at.tips.done}/${at.tips.total})
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 mt-2">
              <span class="text-sm text-muted">Linz · Rosen Ch.13 · Kandar · Elaydi · Giordano · LP/ILP</span>
              <div class="flex flex-wrap gap-2">
                <button type="button" class="btn btn-sm btn-amber" id="pt-open-adv-lec-btn">🎓 Học NC-1</button>
                <button type="button" class="btn btn-sm" id="pt-open-adv-exam-btn">📝 18 câu Nâng cao</button>
              </div>
            </div>
          </div>

          <!-- CBT & FLAGGED ARCHIVE -->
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

          <!-- ASSIGNMENT IAP (PART OF BASIC TRACK) -->
          <div class="pt-dual-bar-card">
            <div class="pt-dual-bar-head">
              <strong>📦 Ôn tập Bài tập lớn IAP (CO2011-261-CC-2353284)</strong>
              <span class="badge badge-violet mono">${asgStats.answered}/${asgStats.total} (${asgStats.correct}✓)</span>
            </div>
            <div class="pt-bar-track pt-dual-track" style="margin:6px 0"><div class="pt-bar-fill" style="width:${asgPct}%;background:var(--violet)"></div></div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-sm text-muted">M1–M5 · Hanum 2015 · Rubric · 8 câu mẫu Phụ lục A Brief</span>
              <div class="flex flex-wrap gap-2">
                <button type="button" class="btn btn-sm btn-primary" id="pt-open-asg-btn">📦 Học BTL</button>
                <button type="button" class="btn btn-sm" id="pt-open-asg-quiz-btn">🎯 ${asgStats.total} câu Sở hữu</button>
              </div>
            </div>
          </div>
        </div>

        <!-- ==================== BASIC TRACK DETAILS ==================== -->
        <div class="pt-section-label">📘 Chi tiết Tiến độ Cơ bản (9 Chương Chính khóa CO2011)</div>
        <div class="pt-kpi-grid">
          <div class="pt-kpi-card">
            <div class="pt-kpi-val" style="color:var(--cyan)">${bt.beats.done}/${bt.beats.total}</div>
            <div class="pt-kpi-lbl">📖 Chặng giảng</div>
          </div>
          <div class="pt-kpi-card">
            <div class="pt-kpi-val" style="color:var(--emerald)">${bt.drills.done}/${bt.drills.total}</div>
            <div class="pt-kpi-lbl">🧮 Thực hành</div>
          </div>
          <div class="pt-kpi-card">
            <div class="pt-kpi-val" style="color:var(--violet)">${bt.exam.done}/${bt.exam.total}</div>
            <div class="pt-kpi-lbl">📝 Câu đề (${basicExamAcc}%✓)</div>
          </div>
          <div class="pt-kpi-card">
            <div class="pt-kpi-val" style="color:var(--amber)">${bt.tips.done}/${bt.tips.total}</div>
            <div class="pt-kpi-lbl">💡 Mẹo SVG</div>
          </div>
        </div>

        <div class="pt-svg-wrap">
          <div class="pt-svg-head">
            <span>🌳 Cây Tri thức Cơ bản CO2011 (Click xem thẻ · Double-click mở Lab)</span>
          </div>
          <div class="mm-svg-wrap" id="pt-tree-svg">${renderSkillTreeSVG(snap, selectedModId)}</div>
        </div>

        <div class="pt-cards-list">${basicCardsHtml}</div>

        <!-- ==================== ADVANCED TRACK DETAILS ==================== -->
        ${snap.advModules.length ? `
          <div class="pt-section-label" style="color:var(--amber);margin-top:6px">🌟 Chi tiết Tiến độ Nâng cao — 6 Chuyên đề Mở rộng Giáo trình (Không bắt buộc trong slide)</div>
          <div class="pt-kpi-grid">
            <div class="pt-kpi-card">
              <div class="pt-kpi-val" style="color:var(--amber)">${at.beats.done}/${at.beats.total}</div>
              <div class="pt-kpi-lbl">📖 Chặng NC</div>
            </div>
            <div class="pt-kpi-card">
              <div class="pt-kpi-val" style="color:var(--emerald)">${at.drills.done}/${at.drills.total}</div>
              <div class="pt-kpi-lbl">🧮 Thực hành NC</div>
            </div>
            <div class="pt-kpi-card">
              <div class="pt-kpi-val" style="color:var(--violet)">${at.exam.done}/${at.exam.total}</div>
              <div class="pt-kpi-lbl">📝 Câu NC (${advExamAcc}%✓)</div>
            </div>
            <div class="pt-kpi-card">
              <div class="pt-kpi-val" style="color:var(--cyan)">${at.tips.done}/${at.tips.total}</div>
              <div class="pt-kpi-lbl">💡 Mẹo NC</div>
            </div>
          </div>
          <div class="pt-cards-list">${advCardsHtml}</div>
        ` : ''}
      `;

      $('pt-open-adv-lec-btn')?.addEventListener('click', () => {
        setOpen(false);
        if (global.AppBridge && global.AppBridge.openLecture) global.AppBridge.openLecture('adv-moore-mealy', 0, 'lesson');
      });
      $('pt-open-adv-exam-btn')?.addEventListener('click', () => {
        setOpen(false);
        if (global.AppBridge && global.AppBridge.closeLecture) global.AppBridge.closeLecture();
        if (global.AppBridge && global.AppBridge.openExamTopic) global.AppBridge.openExamTopic('advanced-all');
      });
      $('pt-open-cbt-btn')?.addEventListener('click', () => {
        setOpen(false);
        if (global.AppBridge && global.AppBridge.openRealExam) global.AppBridge.openRealExam();
      });
      $('pt-open-archive-btn')?.addEventListener('click', () => {
        setOpen(false);
        if (global.AppBridge && global.AppBridge.openExamArchive) global.AppBridge.openExamArchive();
      });
      $('pt-open-asg-btn')?.addEventListener('click', () => {
        setOpen(false);
        if (global.AppBridge && global.AppBridge.switchMainTab) global.AppBridge.switchMainTab('assignment');
        if (global.AssignmentUI) global.AssignmentUI.openSubtab('overview');
      });
      $('pt-open-asg-quiz-btn')?.addEventListener('click', () => {
        setOpen(false);
        if (global.AppBridge && global.AppBridge.switchMainTab) global.AppBridge.switchMainTab('assignment');
        if (global.AssignmentUI) global.AssignmentUI.openSubtab('quiz');
      });

      bodyEl.querySelectorAll('[data-pt-node]').forEach(el => {
        const activate = () => {
          selectedModId = el.dataset.ptNode;
          render();
          const card = $(`pt-card-${selectedModId}`);
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
        el.addEventListener('click', activate);
        el.addEventListener('dblclick', () => {
          const modId = el.dataset.ptNode;
          setOpen(false);
          openModuleTarget('lab', modId);
        });
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
        });
      });

      function openModuleTarget(target, modId) {
        if (!global.AppBridge) return;
        if (target === 'lab') {
          if (global.AppBridge.closeLecture) global.AppBridge.closeLecture();
          if (global.AppBridge.switchMainTab) global.AppBridge.switchMainTab('theory');
          if (modId && global.AppBridge.switchSubTab) global.AppBridge.switchSubTab(modId);
        } else if (target === 'exam') {
          if (global.AppBridge.closeLecture) global.AppBridge.closeLecture();
          if (global.AppBridge.openExamTopic) global.AppBridge.openExamTopic(modId || 'all');
        } else if (global.AppBridge.openLecture) {
          global.AppBridge.openLecture(modId, 0, target);
        }
      }

      bodyEl.querySelectorAll('[data-pt-go]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.ptGo;
          const modId = btn.dataset.ptMod;
          setOpen(false);
          openModuleTarget(target, modId);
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
      if (!global.confirm || global.confirm('Bạn có chắc muốn đặt lại TOÀN BỘ tiến độ học (cả Cơ bản lẫn Nâng cao: bài giảng, thực hành, mẹo, Tab 2 và Quiz BTL)?')) {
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
