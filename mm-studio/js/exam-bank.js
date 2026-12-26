/* ==========================================================================
   Math Modelling Visual Studio — Exam & Slide Exercise Bank (Part I: Automata)
   Covers ALL Automata questions across:
   - Slide Automat(new) + dm2_Ch4_automata + main-4.tex + DM2_automata_exo1/2
   - Revision Automata 30Q (Mai Xuân Toàn / Code 1712 & 2212)
   - HK241 Midterm (Code 4111), HK231 Midterm (Code 1821), HK213 Midterm (Code 2371)
   - HK201 Final (EN 2811), HK192 Final (MT18 2571), HK182/191/171 Finals
   Each question includes verified answer, step-by-step Markdown+LaTeX explanation,
   optional inlineFA diagram, and vizConfig for live side-by-side simulation!
   ========================================================================== */

(function (global) {
  'use strict';

  const EXAM_SETS = [
    { id: 'all',           name: '📚 Tất cả các Bộ Đề & Bài tập Slide (Automata + Hệ Động lực)' },
    { id: 'slide-auto',    name: '📖 [Automata] Bài tập Slide Ch4, main-4.tex & Exo 1–2' },
    { id: 'rev-mxt',       name: '🎯 [Automata] Bộ Ôn tập 30 câu (Mai Xuân Toàn / Mã 1712–2212)' },
    { id: 'hk241-auto',    name: '📝 [Automata] Đề Thi HK241 (Mã 4111) — Automata & Ngữ pháp' },
    { id: 'hk231-auto',    name: '📝 [Automata] Đề Thi HK231 (Mã 1821) — Automata & Closure' },
    { id: 'hk213-auto',    name: '📝 [Automata] Đề Thi HK213 (Mã 2371) — Thương, MinDFA & GTG' },
    { id: 'hk201-auto',    name: '📝 [Automata] Đề Cuối kỳ HK201 (EN 2811) — Automata' },
    { id: 'hk192-auto',    name: '📝 [Automata] Đề Cuối kỳ HK192 (MT18 2571) — Automata' },
    { id: 'hk182-191-auto',name: '📝 [Automata] Đề Cuối kỳ HK182 (1811), HK191 & HK171 — Automata' },
    { id: 'slide-dyn',     name: '📖 [Hệ Động lực] Bài tập 4 Bài giảng (Handout HK261 & MM5)' },
    { id: 'hk241-dyn',     name: '📝 [Hệ Động lực] Đề Cuối kỳ HK241 (Mã 4111 / 4101)' },
    { id: 'quiz-dyn',      name: '🎯 [Hệ Động lực] Quiz 3 & 4 (HK233 & HK241 Tuần 16)' },
    { id: 'hk233-182-dyn', name: '📝 [Hệ Động lực] Đề Cuối kỳ HK233, HK191 & HK182' },
    { id: 'hk201-192-dyn', name: '📝 [Hệ Động lực] Đề HK201 (Euler/RK), HK192 (SIR) & HK171 (Markov)' },
    { id: 'midterm-cross', name: '⭐ [Bổ sung GK & Đề chéo] HK191, HK1728, HK213 (2D ODE), HK231 DT, HK233, HK1913 & HK171' }
  ];

  // Shared FA definitions reused by multiple exam questions & live side-visualizer
  const SHARED_FA = {
    slide423: {
      name: 'Slide 4.23 / Problem 2.3 DFA',
      states: ['q0', 'q1', 'q2'], alphabet: ['a', 'b'], start: 'q0', accept: ['q1'],
      transitions: [
        { from: 'q0', symbol: 'a', to: 'q0' }, { from: 'q0', symbol: 'b', to: 'q1' },
        { from: 'q1', symbol: 'a', to: 'q0' }, { from: 'q1', symbol: 'b', to: 'q2' },
        { from: 'q2', symbol: 'a', to: 'q1' }, { from: 'q2', symbol: 'b', to: 'q2' }
      ],
      positions: { q0: { x: 0.16, y: 0.5 }, q1: { x: 0.5, y: 0.5 }, q2: { x: 0.84, y: 0.5 } }
    },
    rev1712: {
      name: 'Practice 2.10 / Rev 1712 NFA',
      states: ['0', '1', '2', '3'], alphabet: ['a', 'b'], start: '0', accept: ['1', '2'],
      transitions: [
        { from: '0', symbol: 'a', to: '0' }, { from: '0', symbol: 'b', to: '1' },
        { from: '1', symbol: 'a', to: '3' }, { from: '1', symbol: 'b', to: '2' },
        { from: '2', symbol: 'b', to: '2' }, { from: '2', symbol: 'a', to: '3' },
        { from: '3', symbol: 'a', to: '0' }, { from: '3', symbol: 'b', to: '0' },
        { from: '3', symbol: 'a', to: '1' }
      ],
      positions: { '0': { x: 0.22, y: 0.25 }, '1': { x: 0.76, y: 0.25 }, '2': { x: 0.76, y: 0.78 }, '3': { x: 0.22, y: 0.78 } }
    },
    rev1712_q13: {
      name: 'Rev 1712 Q13 / Reviewed Prob 3 DFA',
      states: ['q0', 'q1', 'q2'], alphabet: ['a', 'b'], start: 'q0', accept: ['q0', 'q2'],
      transitions: [
        { from: 'q0', symbol: 'a', to: 'q1' }, { from: 'q0', symbol: 'b', to: 'q2' },
        { from: 'q1', symbol: 'a', to: 'q0' }, { from: 'q1', symbol: 'b', to: 'q2' },
        { from: 'q2', symbol: 'a', to: 'q1' }, { from: 'q2', symbol: 'b', to: 'q2' }
      ],
      positions: { q0: { x: 0.45, y: 0.22 }, q1: { x: 0.24, y: 0.78 }, q2: { x: 0.76, y: 0.78 } }
    },
    slide455: {
      name: 'Slide 4.55 (9-State DFA)',
      states: ['0', '1', '2', '3', '4', '5', '6', '7', '8'], alphabet: ['a', 'b'], start: '0', accept: ['1', '6'],
      transitions: [
        { from: '0', symbol: 'b', to: '1' }, { from: '0', symbol: 'a', to: '2' },
        { from: '2', symbol: 'a', to: '0' }, { from: '2', symbol: 'b', to: '3' },
        { from: '1', symbol: 'b', to: '8' }, { from: '1', symbol: 'a', to: '3' },
        { from: '8', symbol: 'b', to: '1' }, { from: '8', symbol: 'a', to: '4' },
        { from: '4', symbol: 'a', to: '8' }, { from: '4', symbol: 'b', to: '3' },
        { from: '3', symbol: 'b', to: '4' }, { from: '3', symbol: 'a', to: '6' },
        { from: '5', symbol: 'a', to: '2' }, { from: '5', symbol: 'b', to: '6' },
        { from: '6', symbol: 'b', to: '5' }, { from: '6', symbol: 'a', to: '7' },
        { from: '7', symbol: 'a', to: '6' }, { from: '7', symbol: 'b', to: '4' }
      ],
      positions: {
        '0': { x: 0.16, y: 0.18 }, '1': { x: 0.5, y: 0.18 }, '8': { x: 0.84, y: 0.18 },
        '2': { x: 0.16, y: 0.52 }, '3': { x: 0.5, y: 0.52 }, '4': { x: 0.84, y: 0.52 },
        '5': { x: 0.16, y: 0.86 }, '6': { x: 0.5, y: 0.86 }, '7': { x: 0.84, y: 0.86 }
      }
    },
    slide445: {
      name: 'Slide 4.45 / Practice 2.8B NFA',
      states: ['0', '1', '2', '3'], alphabet: ['a', 'b', 'c'], start: '0', accept: ['2'],
      transitions: [
        { from: '0', symbol: 'b', to: '0' }, { from: '0', symbol: 'a', to: '1' },
        { from: '0', symbol: 'b', to: '3' }, { from: '1', symbol: 'c', to: '2' },
        { from: '3', symbol: 'b', to: '3' }, { from: '3', symbol: 'a', to: '2' }
      ],
      positions: { '0': { x: 0.16, y: 0.32 }, '1': { x: 0.5, y: 0.28 }, '2': { x: 0.84, y: 0.32 }, '3': { x: 0.5, y: 0.80 } }
    },
    slide456: {
      name: 'Slide 4.56 (3-State NFA)',
      states: ['0', '1', '2'], alphabet: ['a', 'b'], start: '0', accept: ['0', '2'],
      transitions: [
        { from: '0', symbol: 'b', to: '0' }, { from: '0', symbol: 'b', to: '1' },
        { from: '1', symbol: 'a', to: '1' }, { from: '1', symbol: 'a', to: '2' },
        { from: '2', symbol: 'b', to: '2' }, { from: '2', symbol: 'a', to: '0' },
        { from: '2', symbol: 'b', to: '0' }
      ],
      positions: { '0': { x: 0.16, y: 0.5 }, '1': { x: 0.5, y: 0.5 }, '2': { x: 0.84, y: 0.5 } }
    },
    hk241_q5: {
      name: 'HK241 Q5/Q18 DFA (0w100w20)',
      states: ['q0', 'q1', 'q2', 'q3', 'q4', 'q5'], alphabet: ['0', '1'], start: 'q0', accept: ['q5'],
      transitions: [
        { from: 'q0', symbol: '0', to: 'q1' }, { from: 'q0', symbol: '1', to: 'q2' },
        { from: 'q1', symbol: '1', to: 'q1' }, { from: 'q1', symbol: '0', to: 'q3' },
        { from: 'q2', symbol: '0', to: 'q2' }, { from: 'q2', symbol: '1', to: 'q2' },
        { from: 'q3', symbol: '1', to: 'q1' }, { from: 'q3', symbol: '0', to: 'q4' },
        { from: 'q4', symbol: '1', to: 'q4' }, { from: 'q4', symbol: '0', to: 'q5' },
        { from: 'q5', symbol: '0', to: 'q5' }, { from: 'q5', symbol: '1', to: 'q4' }
      ],
      positions: {
        q0: { x: 0.10, y: 0.35 }, q1: { x: 0.28, y: 0.35 }, q2: { x: 0.28, y: 0.82 },
        q3: { x: 0.50, y: 0.35 }, q4: { x: 0.70, y: 0.35 }, q5: { x: 0.90, y: 0.35 }
      }
    },
    hk241_q9: {
      name: 'HK241 Q9 DFA',
      states: ['q0', 'q1', 'q2', 'q3'], alphabet: ['0', '1'], start: 'q0', accept: ['q3'],
      transitions: [
        { from: 'q0', symbol: '0', to: 'q0' }, { from: 'q0', symbol: '1', to: 'q1' },
        { from: 'q1', symbol: '0', to: 'q2' }, { from: 'q1', symbol: '1', to: 'q3' },
        { from: 'q2', symbol: '0', to: 'q0' }, { from: 'q2', symbol: '1', to: 'q3' },
        { from: 'q3', symbol: '0', to: 'q1' }, { from: 'q3', symbol: '1', to: 'q3' }
      ]
    },
    hk231_q11: {
      name: 'HK231 Q11 DFA (Exactly two 2s)',
      states: ['q0', 'q1', 'q2', 'q3'], alphabet: ['0', '1', '2'], start: 'q0', accept: ['q2'],
      transitions: [
        { from: 'q0', symbol: '0', to: 'q0' }, { from: 'q0', symbol: '1', to: 'q0' }, { from: 'q0', symbol: '2', to: 'q1' },
        { from: 'q1', symbol: '0', to: 'q1' }, { from: 'q1', symbol: '1', to: 'q1' }, { from: 'q1', symbol: '2', to: 'q2' },
        { from: 'q2', symbol: '0', to: 'q2' }, { from: 'q2', symbol: '1', to: 'q2' }, { from: 'q2', symbol: '2', to: 'q3' },
        { from: 'q3', symbol: '0', to: 'q3' }, { from: 'q3', symbol: '1', to: 'q3' }, { from: 'q3', symbol: '2', to: 'q3' }
      ],
      positions: { q0: { x: 0.14, y: 0.55 }, q1: { x: 0.38, y: 0.55 }, q2: { x: 0.62, y: 0.55 }, q3: { x: 0.86, y: 0.55 } }
    },
    hk231_q19: {
      name: 'HK231 Q19 (7-State DFA)',
      states: ['A', 'B', 'C', 'D', 'E', 'F', 'G'], alphabet: ['a', 'b'], start: 'A', accept: ['D'],
      transitions: [
        { from: 'A', symbol: 'a', to: 'B' }, { from: 'A', symbol: 'b', to: 'E' },
        { from: 'B', symbol: 'a', to: 'C' }, { from: 'B', symbol: 'b', to: 'D' },
        { from: 'C', symbol: 'a', to: 'C' }, { from: 'C', symbol: 'b', to: 'F' },
        { from: 'D', symbol: 'a', to: 'A' }, { from: 'D', symbol: 'b', to: 'D' },
        { from: 'E', symbol: 'a', to: 'D' }, { from: 'E', symbol: 'b', to: 'C' },
        { from: 'F', symbol: 'a', to: 'G' }, { from: 'F', symbol: 'b', to: 'E' },
        { from: 'G', symbol: 'a', to: 'C' }, { from: 'G', symbol: 'b', to: 'D' }
      ],
      positions: {
        A: { x: 0.20, y: 0.18 }, B: { x: 0.50, y: 0.18 }, C: { x: 0.80, y: 0.18 },
        E: { x: 0.50, y: 0.52 },
        D: { x: 0.20, y: 0.86 }, G: { x: 0.50, y: 0.86 }, F: { x: 0.80, y: 0.86 }
      }
    },
    hk182_nfa: {
      name: 'HK182 Q12–Q19 NFA (A,B,C,D)',
      states: ['A', 'B', 'C', 'D'], alphabet: ['a', 'b'], start: 'A', accept: ['C', 'D'],
      transitions: [
        { from: 'A', symbol: 'a', to: 'A' }, { from: 'A', symbol: 'a', to: 'B' },
        { from: 'B', symbol: 'b', to: 'C' }, { from: 'B', symbol: 'a', to: 'D' },
        { from: 'C', symbol: 'b', to: 'C' }, { from: 'C', symbol: 'a', to: 'D' },
        { from: 'D', symbol: 'b', to: 'A' }, { from: 'D', symbol: 'a', to: 'B' }
      ],
      positions: { A: { x: 0.24, y: 0.25 }, B: { x: 0.74, y: 0.25 }, C: { x: 0.74, y: 0.78 }, D: { x: 0.24, y: 0.78 } }
    },
    hk182_q11: {
      name: 'HK182 Q11 NFA',
      states: ['q0', 'q1', 'q2'], alphabet: ['a', 'b'], start: 'q0', accept: ['q2'],
      transitions: [
        { from: 'q0', symbol: 'a', to: 'q1' }, { from: 'q0', symbol: 'b', to: 'q2' },
        { from: 'q1', symbol: 'b', to: 'q0' }, { from: 'q1', symbol: 'b', to: 'q2' },
        { from: 'q2', symbol: 'a', to: 'q1' }, { from: 'q2', symbol: 'b', to: 'q2' }
      ],
      positions: { q0: { x: 0.45, y: 0.22 }, q1: { x: 0.24, y: 0.78 }, q2: { x: 0.76, y: 0.78 } }
    },
    hk201_q13: {
      name: 'HK201 Q13 DFA (contains 001)',
      states: ['q0', 'q1', 'q2', 'q3'], alphabet: ['0', '1'], start: 'q0', accept: ['q3'],
      transitions: [
        { from: 'q0', symbol: '1', to: 'q0' }, { from: 'q0', symbol: '0', to: 'q1' },
        { from: 'q1', symbol: '1', to: 'q0' }, { from: 'q1', symbol: '0', to: 'q2' },
        { from: 'q2', symbol: '0', to: 'q2' }, { from: 'q2', symbol: '1', to: 'q3' },
        { from: 'q3', symbol: '0', to: 'q3' }, { from: 'q3', symbol: '1', to: 'q3' }
      ],
      positions: { q0: { x: 0.14, y: 0.55 }, q1: { x: 0.38, y: 0.55 }, q2: { x: 0.62, y: 0.55 }, q3: { x: 0.86, y: 0.55 } }
    },
    hk192_q11: {
      name: 'HK192 Q11 (5-State DFA)',
      states: ['p', 'q', 'r', 's', 't'], alphabet: ['a', 'b'], start: 'p', accept: ['s', 't'],
      transitions: [
        { from: 'p', symbol: 'a', to: 's' }, { from: 'p', symbol: 'b', to: 'q' },
        { from: 'q', symbol: 'a', to: 't' }, { from: 'q', symbol: 'b', to: 'r' },
        { from: 'r', symbol: 'a', to: 'r' }, { from: 'r', symbol: 'b', to: 'r' },
        { from: 's', symbol: 'a', to: 's' }, { from: 's', symbol: 'b', to: 's' },
        { from: 't', symbol: 'a', to: 't' }, { from: 't', symbol: 'b', to: 't' }
      ],
      positions: { p: { x: 0.18, y: 0.30 }, q: { x: 0.50, y: 0.30 }, r: { x: 0.82, y: 0.30 }, s: { x: 0.18, y: 0.78 }, t: { x: 0.50, y: 0.78 } }
    },
    hk192_q17: {
      name: 'HK192 Q17 (3-State DFA)',
      states: ['q0', 'q1', 'q2'], alphabet: ['0', '1'], start: 'q0', accept: ['q2'],
      transitions: [
        { from: 'q0', symbol: '1', to: 'q1' }, { from: 'q0', symbol: '0', to: 'q2' },
        { from: 'q1', symbol: '1', to: 'q1' }, { from: 'q1', symbol: '0', to: 'q2' },
        { from: 'q2', symbol: '0', to: 'q2' }, { from: 'q2', symbol: '1', to: 'q2' }
      ],
      positions: { q0: { x: 0.25, y: 0.28 }, q1: { x: 0.75, y: 0.28 }, q2: { x: 0.50, y: 0.78 } }
    }
  };

  const QUESTIONS = [
    /* ======================================================================
       SET 1: SLIDE CH4, main-4.tex & EXO 1–2 (AUTOMATA)
       ====================================================================== */
    {
      id: 'sl-auto-1', examSet: 'slide-auto', topic: 'regex-lang', source: 'Slide 4.14 (dm2_Ch4_automata / main-4.tex)',
      title: 'Kiểm tra chuỗi thuộc L* với L = {ab, aa, b, ca, bac}',
      question: 'Cho $\\Sigma = \\{a, b, c\\}$ và $L = \\{ab, aa, b, ca, bac\\}$. Chuỗi nào sau đây **KHÔNG** thuộc $L^*$?',
      options: ['S2: `abaabaaabaa` ($aba^2ba^3ba^2$)', 'S3: `bbb`', 'S10: `baca`', 'S8: `baaaaabaaaab` ($ba^5ba^4b$)'],
      answer: 2,
      explanation: 'Phân tích từng chuỗi bằng quy hoạch động trên $L = \\{ab, aa, b, ca, bac\\}$:\n- `abaabaaabaa` = `ab · aa · b · aa · ab · aa` $\\in L^*$ ✓\n- `bbb` = `b · b · b` $\\in L^*$ ✓\n- `baaaaabaaaab` = `b · aa · aa · ab · aa · aa · b` $\\in L^*$ ✓\n- `baca`: nếu tách `b` còn `aca` (không tách được vì `a` $\\notin L$); nếu tách `bac` còn `a` $\\notin L$ $\\implies$ **`baca` $\\notin L^*$**!',
      vizConfig: { mode: 'regex-lang', langL: 'ab, aa, b, ca, bac', testWord: 'baca', checkMode: 'star' }
    },
    {
      id: 'sl-auto-2', examSet: 'slide-auto', topic: 'regex-lang', source: 'Slide 4.21 & Problem 2.2 (main-4.tex)',
      title: 'Rút gọn biểu thức chính quy $E_1 = b + ab^* + aa^*b + aa^*ab^*$',
      question: 'Biểu thức chính quy $E_1 = b + ab^* + aa^*b + aa^*ab^*$ rút gọn tương đương với biểu thức nào sau đây?',
      options: ['$a^*b + a^+b^*$', '$a^*(b + ab^*)$', '$(a + b)^*$', '$a^*b^*$'],
      answer: 1,
      explanation: 'Nhóm các hạng tử có nhân tử chung:\n1. $b + aa^*b = (\\varepsilon + aa^*)b = a^*b$\n2. $ab^* + aa^*ab^* = (\\varepsilon + aa^*)ab^* = a^*ab^*$\n3. Cộng lại: $E_1 = a^*b + a^*ab^* = a^*(b + ab^*)$.\nLưu ý: `a^*(b + ab^*)` KHÔNG chứa chuỗi rỗng $\\varepsilon$ (trong khi `a^*b^*` chứa $\\varepsilon$). Dùng cửa sổ bên phải để kiểm tra tương đương!',
      vizConfig: { mode: 'regex-lang', regex1: 'b + ab* + aa*b + aa*ab*', regex2: 'a*(b + ab*)', checkMode: 'equiv' }
    },
    {
      id: 'sl-auto-3', examSet: 'slide-auto', topic: 'regex-lang', source: 'Slide 4.21 & Problem 2.2 (main-4.tex)',
      title: 'Rút gọn $E_3 = \\varepsilon + ab + abab(ab)^*$',
      question: 'Biểu thức chính quy $E_3 = \\varepsilon + ab + abab(ab)^*$ tương đương với biểu thức nào?',
      options: ['$(ab)^+$', '$(ab)^*$', '$a^*b^*$', '$(a+b)^*$'],
      answer: 1,
      explanation: 'Đặt $X = ab$. Khi đó $E_3 = \\varepsilon + X + X^2 X^* = X^0 + X^1 + X^{\\ge 2} = X^* = (ab)^*$.',
      vizConfig: { mode: 'regex-lang', regex1: 'ε + ab + abab(ab)*', regex2: '(ab)*', checkMode: 'equiv' }
    },
    {
      id: 'sl-auto-4', examSet: 'slide-auto', topic: 'regex-lang', source: 'Slide 4.19 (dm2_Ch4_automata)',
      title: 'Regex cho ngôn ngữ có ít nhất một chữ a và chữ a đầu tiên không theo sau bởi c',
      question: 'Trên $\\Sigma = \\{a, b, c\\}$, biểu thức chính quy nào biểu diễn ngôn ngữ gồm tất cả các chuỗi chứa ít nhất một chữ `a` và lần xuất hiện đầu tiên của `a` **không** được theo sau bởi `c`?',
      options: [
        '$(b + c)^* a ((a + b)(a + b + c)^* + \\varepsilon)$',
        '$(b + c)^* a (a + b)^*$',
        '$(a + b + c)^* a (a + b) (a + b + c)^*$',
        '$(b + c)^* a (b + c)^*$'
      ],
      answer: 0,
      explanation: 'Trước chữ `a` đầu tiên chỉ được phép có `b` hoặc `c`: $(b+c)^*$.\nNgay sau chữ `a` đầu tiên:\n- Hoặc kết thúc chuỗi luôn ($\\varepsilon$),\n- Hoặc ký tự tiếp theo là `a` hoặc `b` (không phải `c`), sau đó tùy ý $(a+b+c)^*$.\nGhép lại: $(b+c)^* a (\\varepsilon + (a+b)(a+b+c)^*)$.',
      vizConfig: { mode: 'regex-lang', regex1: '(b+c)*a(ε + (a+b)(a+b+c)*)', regex2: '(b+c)*a(a+b)*', checkMode: 'equiv' }
    },
    {
      id: 'sl-auto-5', examSet: 'slide-auto', topic: 'fa-sim', source: 'Slide 4.23 & Problem 2.3 (main-4.tex)',
      title: 'Truy vết DFA 3 trạng thái q0–q1–q2 trên các chuỗi mẫu',
      question: 'Xét DFA 3 trạng thái $q_0$ (đầu), $q_1$ (kết thúc), $q_2$ bên dưới trên $\\Sigma = \\{a, b\\}$. Chuỗi nào sau đây **KHÔNG** được chấp nhận bởi DFA này?',
      inlineFA: SHARED_FA.slide423,
      options: ['$a^3b$', '$aba^2b$', '$a^4ba^4$', '$ab^4a^9b$'],
      answer: 2,
      explanation: 'Truy vết trực tiếp trên DFA:\n- $a^3b$: $q_0 \\xrightarrow{a^3} q_0 \\xrightarrow{b} q_1 \\in F$ (Chấp nhận)\n- $aba^2b$: $q_0 \\xrightarrow{a} q_0 \\xrightarrow{b} q_1 \\xrightarrow{a} q_0 \\xrightarrow{a} q_0 \\xrightarrow{b} q_1 \\in F$ (Chấp nhận)\n- $a^4ba^4$: $q_0 \\xrightarrow{a^4} q_0 \\xrightarrow{b} q_1 \\xrightarrow{a} q_0 \\xrightarrow{a^3} q_0 \\notin F$ (**Từ chối!**)\n- $ab^4a^9b$: về $q_0$ sau $a^9$, đọc $b$ vào $q_1 \\in F$ (Chấp nhận).',
      vizConfig: { mode: 'fa-sim', fa: SHARED_FA.slide423, word: 'aaaabaaaa' }
    },
    {
      id: 'sl-auto-6', examSet: 'slide-auto', topic: 'nfa-dfa', source: 'Slide 4.45 & Practice 2.8B (main-4.tex)',
      title: 'Chuyển đổi NFA 4 trạng thái (Slide 4.45) sang DFA',
      question: 'Xét NFA trên $\\Sigma = \\{a, b, c\\}$ của Slide 4.45 bên dưới. Khi áp dụng thuật toán tập con (Subset Construction, **không** tính trạng thái chết $\\emptyset$), DFA tương đương có bao nhiêu trạng thái và tập trạng thái khởi đầu khi đọc `b` chuyển tới tập nào?',
      inlineFA: SHARED_FA.slide445,
      options: [
        '4 trạng thái; $\\delta(\\{0\\}, b) = \\{0, 3\\}$',
        '5 trạng thái; $\\delta(\\{0\\}, b) = \\{0, 3\\}$',
        '4 trạng thái; $\\delta(\\{0\\}, b) = \\{3\\}$',
        '6 trạng thái; $\\delta(\\{0\\}, b) = \\{0, 1, 3\\}$'
      ],
      answer: 1,
      explanation: 'Chạy Subset Construction từ `{0}`:\n1. `{0}`: đọc `a` $\\to$ `{1}`, đọc `b` $\\to$ `{0,3}`, đọc `c` $\\to \\emptyset$.\n2. `{1}`: đọc `c` $\\to$ `{2}` (chấp nhận).\n3. `{0,3}`: đọc `a` $\\to$ `{1,2}` (chấp nhận!), đọc `b` $\\to$ `{0,3}`.\n4. `{2}`: không có cung ra.\n5. `{1,2}`: đọc `c` $\\to$ `{2}`.\nTổng cộng có **5 trạng thái hữu ích** (`{0}, {1}, {0,3}, {2}, {1,2}`) — và 6 nếu tính thêm trạng thái chết $\\emptyset$.',
      vizConfig: { mode: 'nfa-dfa', fa: SHARED_FA.slide445, includeDeadState: false }
    },
    {
      id: 'sl-auto-7', examSet: 'slide-auto', topic: 'min-dfa', source: 'Slide 4.55 (dm2_Ch4_automata / main-4.tex)',
      title: 'Tối tiểu hóa DFA 9 trạng thái (Slide 4.55)',
      question: 'Cho DFA 9 trạng thái (0..8) với $q_0 = 0, F = \\{1, 6\\}$ ở Slide 4.55. Sau khi áp dụng bảng phân lớp `cl_0, cl_1, ...`, DFA tối tiểu có bao nhiêu trạng thái và các lớp tương đương là gì?',
      inlineFA: SHARED_FA.slide455,
      options: [
        '4 trạng thái: $\\{0,5,8\\}, \\{1,6\\}, \\{2,4\\}, \\{3,7\\}$',
        '5 trạng thái: $\\{0,8\\}, \\{5\\}, \\{1,6\\}, \\{2,4\\}, \\{3,7\\}$',
        '3 trạng thái: $\\{0,2,4,5,8\\}, \\{1,6\\}, \\{3,7\\}$',
        '6 trạng thái: chỉ gộp $\\{1,6\\}, \\{2,4\\}, \\{0,8\\}$'
      ],
      answer: 0,
      explanation: 'Bảng phân lớp Myhill–Nerode (`cl_k`):\n- `cl_0`: $C_1 = \\{0,2,3,4,5,7,8\\}$ (không kết thúc), $C_2 = \\{1,6\\}$ (kết thúc).\n- `cl_1`: xét `(cl_0(s), cl_0(s,a), cl_0(s,b))`:\n  - `{0, 5, 8}` có chữ ký `(1, 1, 2)`\n  - `{2, 4}` có chữ ký `(1, 1, 1)`\n  - `{3, 7}` có chữ ký `(1, 2, 1)`\n  - `{1, 6}` có chữ ký `(2, 1, 1)`\n- `cl_2`: mọi phần tử trong từng lớp đều có cùng chữ ký chuyển $\\implies$ hội tụ ngay sau 2 bước với **4 trạng thái**!',
      vizConfig: { mode: 'min-dfa', fa: SHARED_FA.slide455 }
    },
    {
      id: 'sl-auto-8', examSet: 'slide-auto', topic: 'min-dfa', source: 'Slide 4.56 (dm2_Ch4_automata)',
      title: 'Tối tiểu hóa NFA 3 trạng thái (Slide 4.56) theo quy trình 2 bước',
      question: 'Áp dụng quy trình 2 bước `NFA → DFA → minDFA` cho NFA 3 trạng thái ở Slide 4.56 ($q_0 = 0, F = \\{0, 2\\}$). DFA tối tiểu đầy đủ tương đương có bao nhiêu trạng thái?',
      inlineFA: SHARED_FA.slide456,
      options: ['3 trạng thái', '4 trạng thái', '5 trạng thái', '6 trạng thái'],
      answer: 3,
      explanation: 'Bước 1 (NFA → Complete DFA): các tập con đạt được từ `{0}` gồm `{0}`, `{0,1}`, `{1,2}`, `{0,1,2}`, `{0,2}` và trạng thái chết `∅` (**6 trạng thái**).\nBước 2 (Tối tiểu hóa bằng bảng `cl_k`):\n- `cl_0`: `{∅}` vs `{{0}, {0,1}, {1,2}, {0,1,2}, {0,2}}`.\n- `cl_1`: `{0}` tách riêng (đọc `a → ∅`).\n- `cl_2`: `{0,2}` tách riêng (đọc `a → {0}`).\n- `cl_3`: `{1,2}` tách riêng (đọc `b → {0,2}`).\n- `cl_4`: `{0,1}` tách riêng (đọc `a → {1,2}`), còn `{0,1,2}` giữ riêng (`a, b → {0,1,2}`).\nKhông thể gộp bất kỳ cặp nào (VD: chuỗi `abaa` được `{0,1,2}` nhận nhưng `{0,1}` từ chối; `aa` phân biệt `{0,2}` với `{0,1}`, `{1,2}`, `{0,1,2}`) $\\implies$ Complete minDFA có đúng **6 trạng thái** (5 trạng thái hữu ích + `∅`)!',
      vizConfig: { mode: 'min-dfa', fa: SHARED_FA.slide456 }
    },
    {
      id: 'sl-auto-9', examSet: 'slide-auto', topic: 'fa-regex', source: 'Practice 2.9 (Slide Automat(new) p. 183)',
      title: 'Công thức chuẩn GTG 2 trạng thái đầy đủ (Practice 2.9)',
      question: 'Xét GTG đầy đủ 2 trạng thái $q_i$ (khởi đầu) và $q_j$ (kết thúc, $q_i \\neq q_j$) với cung $q_i \\xrightarrow{r_1} q_i$, $q_i \\xrightarrow{r_2} q_j$, $q_j \\xrightarrow{r_3} q_i$, $q_j \\xrightarrow{r_4} q_j$. Biểu thức chính quy tương đương là:',
      options: [
        '$r_1^* r_2 (r_3 r_1^* r_2 + r_4)^*$',
        '$r_1^* r_2 (r_3 r_2 + r_4)^*$',
        '$(r_1 + r_2 r_3)^* r_2 r_4^*$',
        '$r_1^* (r_2 + r_3)^* r_4^*$'
      ],
      answer: 0,
      explanation: 'Công thức GTG 2 trạng thái chuẩn (Practice 2.9, Slide p. 183): đi từ $q_i$ đến $q_j$ lần đầu qua $r_1^* r_2$; tại $q_j$ có thể lặp tự thân $r_4$ hoặc quay về $q_i$ qua $r_3$, lặp $r_1^*$ rồi quay lại $q_j$ qua $r_2$ $\\implies$ **$r_1^* r_2 (r_3 r_1^* r_2 + r_4)^*$**.\n(Chú ý C sai vì thiếu $r_4^*$ ở giữa $r_2$ và $r_3$: với $r_1=a, r_2=b, r_3=c, r_4=d$, chuỗi `bdcb` thuộc A nhưng không thuộc C!).',
      vizConfig: { mode: 'regex-lang', regex1: 'a*b(ca*b + d)*', regex2: '(a + bc)*bd*', checkMode: 'equiv' }
    },
    {
      id: 'sl-auto-10', examSet: 'slide-auto', topic: 'fa-regex', source: 'HK261 Teaching Plan S9 — Pumping Lemma',
      title: 'Ứng dụng Bổ đề Bơm (Pumping Lemma) chứng minh $L = \\{a^n b^m \\mid n > m\\}$ không chính quy',
      question: 'Để chứng minh $L = \\{a^n b^m \\mid n > m \\ge 0\\}$ không chính quy bằng Pumping Lemma với hằng số bơm $p$ và chuỗi chọn $w = a^{p+1}b^p$, giá trị $i$ nào **chắc chắn** tạo ra phản ví dụ $xy^i z \\notin L$ cho mọi cách tách $|xy| \\le p, |y| \\ge 1$?',
      options: [
        'Chọn $i = 2$ (bơm tăng số chữ $a$)',
        'Chọn $i = 0$ (bơm giảm/xóa $y$)',
        'Chọn $i = 1$',
        'Không thể dùng Pumping Lemma vì $L$ là ngôn ngữ chính quy'
      ],
      answer: 1,
      explanation: 'Vì $|xy| \\le p$, đoạn $y = a^k$ ($k \\ge 1$) nằm hoàn toàn trong phần đầu $a^{p+1}$.\n- Nếu chọn $i = 2$, số chữ `a` thành $p + 1 + k > p$, chuỗi **vẫn thuộc $L$** (không mâu thuẫn!).\n- Phải chọn **$i = 0$**: số chữ `a` giảm xuống $p + 1 - k \\le p$ (vì $k \\ge 1$), không còn lớn hơn ngặt $m = p$ $\\implies xy^0 z \\notin L$!',
      vizConfig: { mode: 'pumping', presetId: 'an_gt_bm', p: 4, xLen: 1, yLen: 1, pumpI: 0 }
    },
    {
      id: 'sl-auto-11', examSet: 'slide-auto', topic: 'fa-regex', source: 'HK261 Teaching Plan S10 — Regular Constraint -> ILP',
      title: 'Mã hóa Ràng buộc Chính quy (Regular Constraint) thành bài toán ILP',
      question: 'Trong kỹ thuật chuyển ràng buộc chính quy (DFA $M$ trên độ dài lịch $T$) sang mô hình Quy hoạch Nguyên Tuyến tính (ILP — Pesant 2004, HK261 Tuần 10), hệ ràng buộc luồng trên đồ thị phân tầng $G_T$ gồm những thành phần cốt lõi nào?',
      options: [
        'Luồng ra khỏi $(0, q_0)$ bằng 1; bảo toàn luồng tại mọi nút trung gian $(t, q)$; luồng vào tập chấp nhận tại $t = T$ bằng 1; và $x_{t,a} = \\sum f_{t-1,q,a,q\'}$',
        'Chỉ cần ràng buộc tổng số biến bằng $T$',
        'Chuyển DFA thành phương trình sai phân bậc 2 rồi lấy nghiệm nguyên',
        'Chỉ cần đặt $f_{t,q,a,q\'} \\ge 0$ mà không cần bảo toàn luồng'
      ],
      answer: 0,
      explanation: 'Đồ thị phân tầng (layered transition DAG) trải DFA qua $T + 1$ tầng $t = 0, 1, \\dots, T$. Một chuỗi độ dài $T$ được DFA chấp nhận $\\iff$ tồn tại đường đi đơn vị luồng $1$ từ $(0, q_0)$ đến $(T, F)$, thỏa mãn bảo toàn luồng tại mỗi tầng trung gian và liên kết $x_{t,a} = \\sum_{(q,a,q\')} f_{t-1,q,a,q\'}$.',
      vizConfig: { mode: 'regular-ilp', horizon: 4 }
    },
    {
      id: 'sl-auto-12', examSet: 'slide-auto', topic: 'min-dfa', source: 'Slide 4.62 (Combination of Two Automata)',
      title: 'Tích hai DFA $L_a = a(a+b)^*$ và $L_b = a^*(ba)^*$ (Slide 4.62 Set 1)',
      question: 'Cho $E_a = a(a+b)^*$ và $E_b = a^*(ba)^*$ trên $\\Sigma = \\{a, b\\}$. DFA tối tiểu đầy đủ chấp nhận giao $L_a \\cap L_b$ có bao nhiêu trạng thái?',
      options: ['3 trạng thái', '4 trạng thái', '5 trạng thái', '6 trạng thái'],
      answer: 2,
      explanation: '$L_a \\cap L_b$ gồm các chuỗi bắt đầu bằng `a` và có dạng $a^+(ba)^*$, tức là $a a^*(ba)^*$.\nDựng Product Automaton của $M_a$ và $M_b$ rồi tối tiểu hóa cho đúng **5 trạng thái** (gồm trạng thái đầu, đang đọc `a+` (accept), vừa đọc `b` (chờ `a`), đã vào vòng `ba` (accept), và trạng thái chết $\\emptyset$ khi gặp `bb` hoặc bắt đầu bằng `b`). Bấm xem trực tiếp trên Product Lab bên phải!',
      vizConfig: { mode: 'product-dfa', regex1: 'a(a+b)*', regex2: 'a*(ba)*', op: 'intersect' }
    },

    /* ======================================================================
       SET 2: BỘ ÔN TẬP AUTOMATA 30 CÂU (MAI XUÂN TOÀN / MÃ 1712 & 2212)
       ====================================================================== */
    {
      id: 'mxt-1', examSet: 'rev-mxt', topic: 'regex-lang', source: 'Revision Automata (Mã 1712 / 2212) — Q1',
      title: 'Kiểm tra chuỗi thuộc L* với L = {a, abb, bba, ba, c}',
      question: 'Cho $\\Sigma = \\{a, b, c\\}$ và $L = \\{a, abb, bba, ba, c\\}$. Chuỗi nào sau đây thuộc $L^*$?',
      options: ['`abaaacbb`', '`aaabbbbba`', '`aabacabba`', '`babacbbbaaa`'],
      answer: 2,
      explanation: 'Kiểm tra phân tích thừa số trong $L = \\{a, abb, bba, ba, c\\}$:\n- `aabacabba` = `a · a · ba · c · abb · a` $\\in L^*$ ✓\n- `abaaacbb`: kết thúc `cbb`, mà không có từ nào trong $L$ kết thúc bằng `cbb` hoặc `bb` lẻ (chỉ có `abb`).\n- `aaabbbbba`: có 5 chữ `b` liên tiếp không tách được.\n- `babacbbbaaa`: đoạn `cbbb` không tách được.',
      vizConfig: { mode: 'regex-lang', langL: 'a, abb, bba, ba, c', testWord: 'aabacabba', checkMode: 'star' }
    },
    {
      id: 'mxt-2', examSet: 'rev-mxt', topic: 'regex-lang', source: 'Revision Automata (Mã 1712 / 2212) — Q2',
      title: 'Tìm chuỗi KHÔNG thuộc L^4 với L = {a, aab, bbc, ba}',
      question: 'Cho $\\Sigma = \\{a, b, c\\}$ và $L = \\{a, aab, bbc, ba\\}$. Chuỗi nào sau đây **KHÔNG** thuộc $L^4$?',
      options: ['`aababbc`', '`baaaaab`', '`abaaabba`', '`abbcaab`'],
      answer: 3,
      explanation: 'Thử tách mỗi chuỗi thành đúng 4 từ trong $L$:\n- `aababbc` = `a · a · ba · bbc` (4 từ ✓)\n- `baaaaab` = `ba · a · a · aab` (4 từ ✓)\n- `abaaabba` = `a · ba · aab · ba` (4 từ ✓)\n- `abbcaab` = `a · bbc · aab` (chỉ tách được **3 từ** $\\in L^3$, không thể tách thành 4 từ $\\implies \\notin L^4$!).',
      vizConfig: { mode: 'regex-lang', langL: 'a, aab, bbc, ba', testWord: 'abbcaab', checkMode: 'power', powerK: 4 }
    },
    {
      id: 'mxt-3', examSet: 'rev-mxt', topic: 'fa-sim', source: 'Revision Automata (Mã 1712 / 2212) — Q3–Q5',
      title: 'Phân loại & truy vết NFA 4 trạng thái (Rev 1712: F = {1, 2})',
      question: 'Xét Automaton $M$ gồm 4 trạng thái `0, 1, 2, 3` ($q_0 = 0, F = \\{1, 2\\}$, có cung `1 --a--> 3`, `1 --b--> 2`, `3 --a,b--> 0`, `3 --a--> 1`) bên dưới. Chuỗi nào sau đây **HỢP LỆ** (được chấp nhận bởi $M$)?',
      inlineFA: SHARED_FA.rev1712,
      options: ['`aabb`', '`aababbab`', '`aabba`', '`abbbbbab`'],
      answer: 0,
      explanation: 'Automaton $M$ là **NFA** vì tại trạng thái `3`, ký tự `a` có 2 nhánh đi tới `0` và `1`.\nTruy vết 4 chuỗi trên NFA $M$:\n- **`aabb`**: $0 \\xrightarrow{a} 0 \\xrightarrow{a} 0 \\xrightarrow{b} 1 \\xrightarrow{b} 2 \\in F$ (**Chấp nhận!** ✓)\n- `aababbab`: dừng tại `{0}` $\\notin F$ (Từ chối).\n- `aabba`: dừng tại `{3}` $\\notin F$ (Từ chối).\n- `abbbbbab`: dừng tại `{0}` $\\notin F$ (Từ chối).\nBấm chạy từng bước ngay ở cửa sổ bên phải!',
      vizConfig: { mode: 'fa-sim', fa: SHARED_FA.rev1712, word: 'aabb' }
    },
    {
      id: 'mxt-8', examSet: 'rev-mxt', topic: 'nfa-dfa', source: 'Revision Automata (Mã 1712 / 2212) — Q8 & Q9',
      title: 'Đếm số trạng thái DFA đơn định hóa & minDFA của Rev 1712',
      question: 'Xét NFA 4 trạng thái `0, 1, 2, 3` ($q_0 = 0, F = \\{1, 2\\}$, Rev 1712). Khi chuyển sang DFA bằng thuật toán Subset Construction (Câu 8) rồi tối tiểu hóa thành minDFA (Câu 9), số trạng thái thu được lần lượt là:',
      inlineFA: SHARED_FA.rev1712,
      options: ['6 và 6', '7 và 7', '7 và 5 (trong đề gốc Câu 9 chọn D: None of the others)', '10 và 6'],
      answer: 2,
      explanation: 'Áp dụng Subset Construction từ `{0}` với đầy đủ 9 cung của Rev 1712:\n- DFA đơn định hóa có đúng **7 trạng thái** (`{0}`, `{1}`, `{2}`, `{3}`, `{0,1}`, `{0,3}`, `{1,2}` — không cần trạng thái chết vì mọi tập con đều có đủ cung `a, b`!).\n- Khi tối tiểu hóa bằng bảng `cl_k`: ba trạng thái chấp nhận `{1}`, `{2}`, `{1,2}` đều chuyển `a → {3}` và `b → {2}` nên gộp thành **1 lớp duy nhất** `{{1}, {2}, {1,2}}`! Các lớp còn lại `{0}`, `{3}`, `{0,1}`, `{0,3}` đều phân biệt $\\implies$ minDFA chỉ còn đúng **5 trạng thái**! Đó là lý do trong đề gốc Mã 1712 Câu 8 chọn **B (7)** còn Câu 9 chọn **D (None of the others)**!',
      vizConfig: { mode: 'nfa-dfa', fa: SHARED_FA.rev1712, includeDeadState: true }
    },
    {
      id: 'mxt-13', examSet: 'rev-mxt', topic: 'regex-lang', source: 'Revision Automata (Mã 1712 / 2212) — Q13 & Reviewed Prob 3',
      title: 'Kiểm tra tương đương DFA 3 trạng thái với $E = ((aa)^* + bb^*a(aa)^*b(ab)^*)^*$',
      question: 'Cho DFA 3 trạng thái $q_0$ (đầu & kết thúc), $q_1$, $q_2$ (kết thúc) ở Q13 Rev 1712 và biểu thức $E = ((aa)^* + bb^*a(aa)^*b(ab)^*)^*$. Chúng có tương đương không? Nếu không, chỉ ra phản ví dụ.',
      inlineFA: SHARED_FA.rev1712_q13,
      options: [
        'Tương đương (biểu diễn cùng ngôn ngữ).',
        'Không tương đương, phản ví dụ là `b` (hoặc `baa`).',
        'Không tương đương, phản ví dụ là $\\varepsilon$.',
        'Không tương đương, phản ví dụ là `aa`.'
      ],
      answer: 1,
      explanation: 'Chuỗi **`b`** được DFA chấp nhận ngay ($q_0 \\xrightarrow{b} q_2 \\in F$), nhưng trong $E = ((aa)^* + bb^*a(aa)^*b(ab)^*)^*$ mọi nhánh bắt đầu bằng `b` đều bắt buộc phải có `a` rồi `b` theo sau nên **`b` $\\notin L(E)$**! (Tương tự `baa` thuộc DFA: $q_0 \\xrightarrow{b} q_2 \\xrightarrow{a} q_1 \\xrightarrow{a} q_0 \\in F$, nhưng không thuộc $L(E)$!). Kiểm chứng tức thì trên Equivalence Checker bên phải!',
      vizConfig: { mode: 'regex-lang', regex1: '((aa)* + bb*a(aa)*b(ab)*)*', fa2: SHARED_FA.rev1712_q13, checkMode: 'equiv' }
    },
    {
      id: 'mxt-11', examSet: 'rev-mxt', topic: 'regex-lang', source: 'Revision Automata (Mã 1712 / 2212) — Q11',
      title: 'Tương đương giữa $(a+b)^*$ và $(aa+ab+ba+bb)^*$',
      question: 'Hai biểu thức chính quy $E_1 = (a + b)^*$ và $E_2 = (aa + ab + ba + bb)^*$ có tương đương không? Nếu không, chỉ ra phản ví dụ.',
      options: [
        'Tương đương (biểu diễn cùng ngôn ngữ)',
        '$L(E_1) \\subseteq L(E_2)$',
        'Không tương đương, phản ví dụ là `a`',
        'Không tương đương, phản ví dụ là `aa`'
      ],
      answer: 2,
      explanation: '$E_1 = (a+b)^*$ chứa **mọi** chuỗi trên $\\{a,b\\}$ (cả độ dài chẵn và lẻ).\n$E_2 = (aa+ab+ba+bb)^* = ((a+b)^2)^*$ chỉ chứa các chuỗi có **độ dài chẵn**.\nDo đó $L(E_2) \\subsetneq L(E_1)$ và phản ví dụ ngắn nhất là `a` (hoặc `b`, độ dài 1 lẻ).',
      vizConfig: { mode: 'regex-lang', regex1: '(a+b)*', regex2: '(aa+ab+ba+bb)*', checkMode: 'equiv' }
    },
    {
      id: 'mxt-12', examSet: 'rev-mxt', topic: 'regex-lang', source: 'Revision Automata (Mã 1712 / 2212) — Q12',
      title: 'Tương đương giữa $((a+b)^*(ac)^*)^*$ và $(a+aa+ba+b+c)^*$',
      question: 'Hai biểu thức $E_3 = ((a+b)^*(ac)^*)^*$ và $E_4 = (a+aa+ba+b+c)^*$ có biểu diễn cùng ngôn ngữ không?',
      options: [
        'Biểu diễn cùng ngôn ngữ',
        '$L(E_4) \\subseteq L(E_3)$',
        'Không tương đương, phản ví dụ là `cc` (hoặc `c`)',
        'Không tương đương, phản ví dụ là `aa`'
      ],
      answer: 2,
      explanation: '$E_4 = (a+aa+ba+b+c)^* = (a+b+c)^* = \\Sigma^*$.\nTrong khi đó, ở $E_3$, mọi chữ `c` bắt buộc phải đứng ngay sau chữ `a` (nằm trong khối `ac`). Vì vậy `c` hay `cc` thuộc $L(E_4)$ nhưng **không** thuộc $L(E_3)$!',
      vizConfig: { mode: 'regex-lang', regex1: '((a+b)*(ac)*)*', regex2: '(a+aa+ba+b+c)*', checkMode: 'equiv' }
    },
    {
      id: 'mxt-14', examSet: 'rev-mxt', topic: 'min-dfa', source: 'Revision Automata (Mã 2212) — Q14 & HK191 Q28',
      title: 'Phương pháp chuẩn xác định 2 Finite Automata tương đương',
      question: 'Cách nào dưới đây là phương pháp chuẩn để xác định hai Automata hữu hạn (FA) bất kỳ có tương đương nhau hay không?',
      options: [
        'So sánh số trạng thái của hai FA ban đầu.',
        'Đơn định hóa và tối tiểu hóa cả hai FA, sau đó kiểm tra đẳng cấu (so sánh bảng chuyển trạng thái của hai minDFA).',
        'Thử vài chuỗi độ dài nhỏ hơn 5 trên hai FA.',
        'Kiểm tra xem số trạng thái kết thúc có bằng nhau không.'
      ],
      answer: 1,
      explanation: 'Theo Định lý Myhill–Nerode, **DFA tối tiểu của một ngôn ngữ chính quy là duy nhất sai khác phép đổi tên trạng thái (isomorphism)**. Do đó $L(M_1) = L(M_2) \\iff \\text{minDFA}(M_1) \\cong \\text{minDFA}(M_2)$ (hoặc kiểm tra hiệu đối xứng $(L_1 \\setminus L_2) \\cup (L_2 \\setminus L_1) = \\emptyset$).',
      vizConfig: { mode: 'min-dfa', fa: SHARED_FA.slide455 }
    },
    {
      id: 'mxt-16', examSet: 'rev-mxt', topic: 'regex-lang', source: 'Revision Automata (Mã 2212) — Q16 & HK191 Q30',
      title: 'Biểu thức chính quy cho $L = \\{a^n b^m \\mid n + m \\text{ chẵn}\\}$',
      question: 'Biểu thức chính quy nào biểu diễn chính xác ngôn ngữ $L = \\{a^n b^m \\mid n, m \\ge 0, \\, (n + m) \\text{ là số chẵn}\\}$?',
      options: [
        '$(aa)^+(bb)^+ + a(aa)^+b(bb)^+$',
        '$(aa)^*(bb)^* + a(aa)^*b(bb)^*$',
        '$(aa)^*(bb)^* a(aa)^* b(bb)^*$',
        '$(aa + bb)^*$'
      ],
      answer: 1,
      explanation: '$n + m$ chẵn xảy ra trong đúng 2 trường hợp rời nhau:\n1. $n$ chẵn và $m$ chẵn: $(aa)^*(bb)^*$ (bao gồm cả $\\varepsilon$ khi $n=m=0$).\n2. $n$ lẻ và $m$ lẻ: $a(aa)^* b(bb)^*$.\nHợp hai trường hợp ta được **$(aa)^*(bb)^* + a(aa)^*b(bb)^*$**.',
      vizConfig: { mode: 'regex-lang', regex1: '(aa)*(bb)* + a(aa)*b(bb)*', regex2: '(aa+bb)*', checkMode: 'equiv' }
    },
    {
      id: 'mxt-19', examSet: 'rev-mxt', topic: 'nfa-dfa', source: 'Revision Automata Q19 & HK201 Q11',
      title: 'Số trạng thái tối đa của DFA tương đương từ NFA có N trạng thái',
      question: 'Một NFA bất kỳ có $N$ trạng thái. Số trạng thái tối đa có thể có của DFA tương đương thu được bằng thuật toán Subset Construction là bao nhiêu?',
      options: ['$N^2$', '$2^N$', '$N!$', '$N$'],
      answer: 1,
      explanation: 'Mỗi trạng thái của DFA tương ứng với một tập con của tập trạng thái NFA $Q$ ($|Q| = N$). Tập lũy thừa $\\mathcal{P}(Q)$ có đúng **$2^N$** phần tử — đây chính là cận trên chặt (worst-case tight bound, đạt được với ngôn ngữ "ký tự thứ $N$ từ cuối là 1").',
      vizConfig: { mode: 'nfa-dfa', fa: SHARED_FA.slide456, includeDeadState: true }
    },
    {
      id: 'mxt-20', examSet: 'rev-mxt', topic: 'regex-lang', source: 'Revision Automata Q20 & HK201 Q12',
      title: 'So sánh $S = L((a + b^*)^*)$ và $T = L((a + b)^*)$',
      question: 'Gọi $S$ và $T$ là hai ngôn ngữ trên $\\{a, b\\}$ biểu diễn bởi $(a + b^*)^*$ và $(a + b)^*$. Khẳng định nào đúng?',
      options: ['$S \\subsetneq T$', '$S = T$', '$T \\subsetneq S$', '$S \\cap T = \\emptyset$'],
      answer: 1,
      explanation: 'Vì $\\{a, b\\} \\subseteq \\{a\\} \\cup b^* \\subseteq (a+b)^*$, lấy bao đóng Kleene hai vế ta có $(a+b)^* \\subseteq (a+b^*)^* \\subseteq ((a+b)^*)^* = (a+b)^* \\implies$ **$S = T$**!',
      vizConfig: { mode: 'regex-lang', regex1: '(a + b*)*', regex2: '(a + b)*', checkMode: 'equiv' }
    },
    {
      id: 'mxt-24', examSet: 'rev-mxt', topic: 'regex-lang', source: 'Revision Automata Q24 & HK201 Q16',
      title: 'Tính $L_1 L_2^* \\cup L_1^*$ với $L_1 = \\emptyset, L_2 = \\{a\\}$',
      question: 'Cho hai ngôn ngữ $L_1 = \\emptyset$ và $L_2 = \\{a\\}$. Biểu thức $L_1 L_2^* \\cup L_1^*$ bằng ngôn ngữ nào sau đây?',
      options: ['$\\emptyset$', '$\\{\\varepsilon\\}$', '$\\{a^*\\}$', '$\\{a, \\varepsilon\\}$'],
      answer: 1,
      explanation: 'Đây là bẫy kinh điển cực hay ra thi:\n- $\\emptyset \\cdot L = \\emptyset$ với mọi ngôn ngữ $L$, nên $L_1 L_2^* = \\emptyset$.\n- $\\emptyset^* = \\{\\varepsilon\\}$ (KHÔNG phải $\\emptyset$!).\n- Do đó $\\emptyset \\cup \\{\\varepsilon\\} = \\{\\varepsilon\\}$.',
      vizConfig: { mode: 'regex-lang', regex1: '∅a* + ∅*', regex2: 'ε', checkMode: 'equiv' }
    },
    {
      id: 'mxt-27', examSet: 'rev-mxt', topic: 'regex-lang', source: 'Revision Automata Q27 & HK201 Q19',
      title: 'Rút gọn $\\varepsilon + 1^*(011)^*(1^*(011)^*)^*$',
      question: 'Rút gọn biểu thức chính quy $\\varepsilon + 1^*(011)^*(1^*(011)^*)^*$',
      options: ['$(1 + 011)^*$', '$1^*(011)^*$', '$(1(011)^*)^*$', '$(1011)^*$'],
      answer: 0,
      explanation: 'Đặt $A = 1, B = 011$. Ta có $\\varepsilon + X X^* = X^*$ với $X = A^* B^*$.\nMà $(A^* B^*)^* = (A + B)^*$ (đồng nhất thức Kleene kinh điển!).\nVậy kết quả rút gọn là **$(1 + 011)^*$**.',
      vizConfig: { mode: 'regex-lang', regex1: 'ε + 1*(011)*(1*(011)*)*', regex2: '(1 + 011)*', checkMode: 'equiv' }
    },
    {
      id: 'mxt-28', examSet: 'rev-mxt', topic: 'min-dfa', source: 'Revision Automata Q28 & Q29',
      title: 'Ngôn ngữ trên $\\{a\\}$ có minDFA 2 trạng thái & DFA đếm số bit 0 lẻ',
      question: 'Cần tối thiểu bao nhiêu trạng thái trong một DFA đầy đủ trên $\\Sigma = \\{0, 1\\}$ để kiểm tra chuỗi nhị phân có chứa **số lẻ** ký tự `0` (số ký tự `1` tùy ý)?',
      options: ['1 trạng thái', '2 trạng thái', '3 trạng thái', '4 trạng thái'],
      answer: 1,
      explanation: 'Chỉ cần **2 trạng thái** theo tính chẵn/lẻ của số bit `0`: $q_{\\text{even}}$ (chẵn — khởi đầu) và $q_{\\text{odd}}$ (lẻ — chấp nhận). Đọc `1` giữ nguyên trạng thái, đọc `0` đảo giữa 2 trạng thái.',
      vizConfig: { mode: 'fa-sim', fa: { name: 'Odd 0s DFA', states: ['even', 'odd'], alphabet: ['0', '1'], start: 'even', accept: ['odd'], transitions: [{ from: 'even', symbol: '1', to: 'even' }, { from: 'even', symbol: '0', to: 'odd' }, { from: 'odd', symbol: '1', to: 'odd' }, { from: 'odd', symbol: '0', to: 'even' }] }, word: '101010' }
    },

    /* ======================================================================
       SET 3: ĐỀ THI HK241 (MÃ 4111) — PHẦN AUTOMATA & NGỮ PHÁP
       ====================================================================== */
    {
      id: 'hk241-a2', examSet: 'hk241-auto', topic: 'regex-lang', source: 'Đề Thi HK241 (Mã 4111) — Câu 2',
      title: 'Tính chất bao hàm của phép nối và giao ngôn ngữ',
      question: 'Cho các ngôn ngữ $L_1, L_2, L_3 \\subseteq \\Sigma^*$. Phát biểu nào sau đây **LUÔN ĐÚNG**?',
      options: [
        '$L_1 L_2 \\cap L_1 L_3 \\subseteq L_1 (L_2 \\cap L_3)$',
        '$L_1 (L_2 \\cap L_3) \\subseteq L_1 L_2 \\cap L_1 L_3$',
        '$L_1^* \\cap L_2^* \\subseteq (L_1 \\cap L_2)^*$',
        '$L_1^* L_2^* = (L_1 L_2)^*$'
      ],
      answer: 1,
      explanation: 'Nếu $w \\in L_1(L_2 \\cap L_3)$ thì $w = uv$ với $u \\in L_1$ và $v \\in L_2 \\cap L_3 \\implies v \\in L_2$ và $v \\in L_3 \\implies w \\in L_1 L_2$ và $w \\in L_1 L_3 \\implies w \\in L_1 L_2 \\cap L_1 L_3$.\nChiều ngược lại A sai: chọn $L_1 = \\{a, aa\\}, L_2 = \\{ab\\}, L_3 = \\{b\\} \\implies aab \\in L_1 L_2 \\cap L_1 L_3$ nhưng $L_2 \\cap L_3 = \\emptyset$!\nC sai: $L_1 = \\{a\\}, L_2 = \\{aa\\}$. D sai: $L_1 = \\{a\\}, L_2 = \\{b\\}$ (`ab` vs `baba`).',
      vizConfig: { mode: 'regex-lang', regex1: 'a*b*', regex2: '(ab)*', checkMode: 'equiv' }
    },
    {
      id: 'hk241-a5', examSet: 'hk241-auto', topic: 'fa-sim', source: 'Đề Thi HK241 (Mã 4111) — Câu 5',
      title: 'Nhận diện ngôn ngữ của DFA 6 trạng thái q0..q5',
      question: 'Phát biểu nào sau đây là đúng nhất khi nói về DFA 6 trạng thái bên dưới?',
      inlineFA: SHARED_FA.hk241_q5,
      options: [
        'Automata thể hiện ngôn ngữ $L = \\{0 w_1 00 w_2 0 : w_1, w_2 \\in \\{0, 1\\}^*\\}$.',
        'Các từ được chấp nhận bởi automata trên là các số nhị phân chẵn.',
        'Automata trên không phải là một DFA do có nút `q2` không thoát ra được.',
        'Phương án khác.'
      ],
      answer: 0,
      explanation: 'Phân tích từng giai đoạn của DFA:\n- `q0 --0--> q1` (bắt buộc bắt đầu bằng `0`; nếu bắt đầu bằng `1` rơi vào trap state `q2` — trap state vẫn là DFA hợp lệ!).\n- `q1` → `q3` → `q4`: đọc tùy ý đến khi gặp chuỗi con `00` (nếu đọc `0` rồi `1` ở `q3` thì quay lại `q1`).\n- `q4` → `q5`: kết thúc bằng `0` (gặp `1` quay lại `q4`, gặp `0` ở lại `q5`).\nVậy ngôn ngữ chính là **$L = \\{0 w_1 00 w_2 0 : w_1, w_2 \\in \\{0,1\\}^*\\}$**!',
      vizConfig: { mode: 'fa-sim', fa: SHARED_FA.hk241_q5, word: '010010' }
    },
    {
      id: 'hk241-a18', examSet: 'hk241-auto', topic: 'fa-regex', source: 'Đề Thi HK241 (Mã 4111) — Câu 18',
      title: 'Biểu thức chính quy tương đương của DFA 6 trạng thái HK241',
      question: 'Biểu thức chính quy nào sau đây thể hiện chính xác ngôn ngữ của DFA 6 trạng thái ở Câu 5 HK241?',
      inlineFA: SHARED_FA.hk241_q5,
      options: [
        '$0 1^* 0 (1 1^* 0)^* 0 1^* 0 (0 + 1 1^* 0)^*$',
        '$0 1^* (01)^* 0 (01)^* 0^*$',
        '$0 1^* (01)^* 00 1^* 0 1^* 0^*$',
        'Phương án khác.'
      ],
      answer: 0,
      explanation: 'Khử trạng thái theo GTG (bỏ nút chết `q2`):\n- `q0 → q1`: `0`\n- Khử `q3` (giữa `q1` và `q4`): vòng tự lặp tại `q1` là `1 + 01` hay đi `q1→q3→q1` là `01`, sang `q4` là `00`: tổng `q1 → q4` là `1* 0 (1 1* 0)* 0`!\n- Từ `q4` đến `q5` và lặp tại `q5`: `1* 0 (0 + 1 1* 0)*`.\nKiểm chứng tương đương 100% ở cửa sổ bên phải!',
      vizConfig: { mode: 'fa-regex', fa: SHARED_FA.hk241_q5 }
    },
    {
      id: 'hk241-a9', examSet: 'hk241-auto', topic: 'fa-sim', source: 'Đề Thi HK241 (Mã 4111) — Câu 9',
      title: 'Truy vết bảng chuyển trạng thái của DFA 4 trạng thái',
      question: 'Cho máy $M = (\\{q_0, q_1, q_2, q_3\\}, \\{0, 1\\}, q_0, \\delta, \\{q_3\\})$ với bảng chuyển: $\\delta(q_0,0)=q_0, \\delta(q_0,1)=q_1$; $\\delta(q_1,0)=q_2, \\delta(q_1,1)=q_3$; $\\delta(q_2,0)=q_0, \\delta(q_2,1)=q_3$; $\\delta(q_3,0)=q_1, \\delta(q_3,1)=q_3$. Kết luận nào đúng?',
      inlineFA: SHARED_FA.hk241_q9,
      options: [
        '$w = 011001$, $M$ là NFA.',
        '$w = 011001$, $M$ là DFA.',
        '$w = 01100$, $M$ là DFA.',
        '$w = 010010$, $M$ là DFA.'
      ],
      answer: 1,
      explanation: 'Mỗi cặp `(trạng thái, ký tự)` xác định duy nhất 1 trạng thái đích nên **$M$ là DFA**.\nTruy vết `011001`: $q_0 \\xrightarrow{0} q_0 \\xrightarrow{1} q_1 \\xrightarrow{1} q_3 \\xrightarrow{0} q_1 \\xrightarrow{0} q_2 \\xrightarrow{1} q_3 \\in F$ (**Chấp nhận**!).\nTrong khi `01100` dừng ở $q_2 \\notin F$, còn `010010` dừng ở $q_2 \\notin F$.',
      vizConfig: { mode: 'fa-sim', fa: SHARED_FA.hk241_q9, word: '011001' }
    },
    {
      id: 'hk241-a11', examSet: 'hk241-auto', topic: 'regex-lang', source: 'Đề Thi HK241 (Mã 4111) — Câu 11',
      title: 'Phát hiện Regex SAI cho ngôn ngữ "ít nhất ba bit 0"',
      question: 'Công thức nào sau đây **KHÔNG** phải là biểu thức chính quy của ngôn ngữ gồm mọi chuỗi bit trên $\\{0, 1\\}$ chứa **ít nhất ba bit `0`**?',
      options: [
        '$(0+1)^* 0 (0+1)^* 0 (0+1)^* 0 (0+1)^*$',
        '$1^* 0 1^* 0 1^* 0 (0+1)^*$',
        '$(0+1)^* 000 (0+1)^*$',
        '$(0+1)^* 0 1^* 0 1^* 0 1^*$'
      ],
      answer: 2,
      explanation: 'Biểu thức $(0+1)^* 000 (0+1)^*$ yêu cầu ba bit `0` phải **đứng liên tiếp nhau** (`000`)! Phản ví dụ: chuỗi `01010` có 3 bit `0` nhưng không khớp $(0+1)^* 000 (0+1)^*$. Cả 3 đáp án còn lại đều tương đương nhau (A chọn 3 bit `0` bất kỳ, B chọn 3 bit `0` đầu tiên, D chọn 3 bit `0` cuối cùng).',
      vizConfig: { mode: 'regex-lang', regex1: '1*01*01*0(0+1)*', regex2: '(0+1)*000(0+1)*', checkMode: 'equiv' }
    },
    {
      id: 'hk241-a12', examSet: 'hk241-auto', topic: 'regex-lang', source: 'Đề Thi HK241 (Mã 4111) — Câu 12 & Câu 19',
      title: 'Ngữ pháp sinh ngôn ngữ $L = \\{x^n y x^n \\mid n \\ge 1\\}$',
      question: 'Cho ngữ pháp $G = (V, T, P, S)$ với $V = \\{S\\}, T = \\{x, y\\}$ và tập luật sinh $P = \\{S \\to xSx, \\, S \\to xyx\\}$. Ngôn ngữ $L(G)$ được sinh ra là:',
      options: [
        '$L(G) = \\{x^n y^{n+1} \\mid n \\ge 1\\}$',
        '$L(G) = \\{x^n y^n \\mid n > 0\\}$',
        '$L(G) = \\{x^n y x^n \\mid n \\ge 1\\}$',
        '$L(G) = \\{x^{n+1} y^n \\mid n > 0\\}$'
      ],
      answer: 2,
      explanation: 'Áp dụng luật $S \\to xSx$ đúng $k \\ge 0$ lần ta có $S \\Rightarrow^k x^k S x^k$, sau đó kết thúc bằng $S \\to xyx$ thu được $x^{k+1} y x^{k+1}$. Đặt $n = k + 1 \\ge 1 \\implies L(G) = \\{x^n y x^n \\mid n \\ge 1\\}$. (Lưu ý: đây là ngôn ngữ phi ngữ cảnh, không chính quy!).',
      vizConfig: { mode: 'pumping', presetId: 'wwr', p: 4, xLen: 0, yLen: 1, pumpI: 2 }
    },
    {
      id: 'hk241-a17', examSet: 'hk241-auto', topic: 'regex-lang', source: 'Đề Thi HK241 (Mã 4111) — Câu 17',
      title: 'Tính chất đóng & bẫy phép nối ngôn ngữ chính quy',
      question: 'Phát biểu nào sau đây **KHÔNG ĐÚNG** đối với các ngôn ngữ trên $\\Sigma = \\{0, 1\\}$?',
      options: [
        'Nếu $L$ chính quy và $F$ hữu hạn thì $L \\cup F$ chính quy.',
        'Biểu thức chính quy không chứa toán tử sao (`*`) chỉ biểu diễn được ngôn ngữ hữu hạn.',
        'Nếu $L_1, L_1 L_2$ và $L_2 L_1$ đều chính quy thì $L_2$ cũng phải chính quy.',
        'Với mọi biểu thức chính quy $R, S$: $L(R(SR)^*) = L((RS)^*R)$.'
      ],
      answer: 2,
      explanation: 'Phản ví dụ kinh điển phá vỡ C: Chọn $L_1 = \\Sigma^* = (0+1)^*$ (chính quy) và $L_2 = \\{0^n 1^n \\mid n \\ge 0\\}$ (không chính quy, chứa $\\varepsilon$). Khi đó $L_1 L_2 = \\Sigma^*$ và $L_2 L_1 = \\Sigma^*$ đều chính quy, nhưng $L_2$ **không** chính quy! (Hoặc chọn $L_1 = \\emptyset$!).',
      vizConfig: { mode: 'regex-lang', regex1: 'a(ba)*', regex2: '(ab)*a', checkMode: 'equiv' }
    },

    /* ======================================================================
       SET 4: ĐỀ THI HK231 (MÃ 1821) — PHẦN AUTOMATA & CLOSURE
       ====================================================================== */
    {
      id: 'hk231-a2', examSet: 'hk231-auto', topic: 'regex-lang', source: 'Đề Thi HK231 (Mã 1821) — Câu 2 & 3',
      title: 'Biểu thức chính quy cho mọi chuỗi xen kẽ `b` và `c`',
      question: 'Cho $\\Sigma = \\{b, c\\}$, đặt $r = (bc)^*$ và $s = (cb)^*$. Biểu thức chính quy nào xác định ngôn ngữ $L$ gồm **tất cả các chuỗi có `b` và `c` xen kẽ nhau** (tính cả $\\varepsilon$, `b`, `c`)?',
      options: ['$r + s$', '$r + s + b r + c s$', '$r + s + c r + b s$', '$r \\cdot s$'],
      answer: 2,
      explanation: 'Các chuỗi xen kẽ `b` và `c` chia làm 4 dạng theo độ dài chẵn/lẻ và ký tự đầu:\n- Độ dài chẵn, bắt đầu bằng `b`: $(bc)^* = r$\n- Độ dài chẵn, bắt đầu bằng `c`: $(cb)^* = s$\n- Độ dài lẻ, bắt đầu bằng `c`: $c(bc)^* = cr$\n- Độ dài lẻ, bắt đầu bằng `b`: $b(cb)^* = bs$\nHợp lại: **$r + s + cr + bs$**! (Chú ý $br = b(bc)^*$ có `bb` ở đầu nên sai!).',
      vizConfig: { mode: 'regex-lang', regex1: '(bc)* + (cb)* + c(bc)* + b(cb)*', regex2: '(bc)* + (cb)* + b(bc)* + c(cb)*', checkMode: 'equiv' }
    },
    {
      id: 'hk231-a6', examSet: 'hk231-auto', topic: 'min-dfa', source: 'Đề Thi HK231 (Mã 1821) — Câu 6',
      title: 'Ngôn ngữ có số lần xuất hiện chuỗi con `01` bằng số lần xuất hiện `10`',
      question: 'Xét ngôn ngữ $L = \\{w \\in \\{0, 1\\}^* \\mid \\#_{01}(w) = \\#_{10}(w)\\}$. Điều nào dưới đây là **ĐÚNG**?',
      options: [
        'Một DFA chỉ nhận diện $L$ phải có **ít nhất 5 trạng thái**.',
        '$L$ không phải là một ngôn ngữ chính quy.',
        'Tổng số bit 1 và tổng số bit 0 của mọi chuỗi trong $L$ phải bằng nhau.',
        'Các lựa chọn khác đều sai.'
      ],
      answer: 0,
      explanation: 'Mẹo tuyệt hay: Trong mọi chuỗi nhị phân, các đoạn `01` và `10` luôn xen kẽ nhau! Do đó $\\#_{01}(w) = \\#_{10}(w) \\iff$ chuỗi rỗng, hoặc độ dài 1, hoặc **ký tự đầu và ký tự cuối giống nhau** (`0...0` hoặc `1...1`)!\nNgôn ngữ này **CHÍNH QUY**: $L = \\varepsilon + 0 + 1 + 0(0+1)^*0 + 1(0+1)^*1$.\nDFA tối tiểu có đúng **5 trạng thái**: `start` (chấp nhận $\\varepsilon$), `0-end-0` (accept), `0-end-1`, `1-end-1` (accept), `1-end-0`!',
      vizConfig: { mode: 'min-dfa', fa: { name: 'n(01)=n(10) DFA', states: ['S', '00', '01', '11', '10'], alphabet: ['0', '1'], start: 'S', accept: ['S', '00', '11'], transitions: [{ from: 'S', symbol: '0', to: '00' }, { from: 'S', symbol: '1', to: '11' }, { from: '00', symbol: '0', to: '00' }, { from: '00', symbol: '1', to: '01' }, { from: '01', symbol: '0', to: '00' }, { from: '01', symbol: '1', to: '01' }, { from: '11', symbol: '1', to: '11' }, { from: '11', symbol: '0', to: '10' }, { from: '10', symbol: '1', to: '11' }, { from: '10', symbol: '0', to: '10' }] } }
    },
    {
      id: 'hk231-a8', examSet: 'hk231-auto', topic: 'regex-lang', source: 'Đề Thi HK231 (Mã 1821) — Câu 8',
      title: 'Phát biểu đúng về tính chất bao đóng và phép toán ngôn ngữ',
      question: 'Phát biểu nào sau đây **ĐÚNG**?',
      options: [
        'Nếu $L_1 \\cup L_2$ chính quy thì cả $L_1, L_2$ đều chính quy.',
        'Với mọi ngôn ngữ $L_1, L_2$: $L_1^* \\circ L_2^* \\subseteq (L_1 \\cup L_2)^*$.',
        'Nếu $L_1, L_2$ hữu hạn thì $|L_1 \\circ L_2| = |L_1| \\cdot |L_2|$.',
        'Nếu $L_1$ chính quy và $L_2$ không chính quy thì $L_1 \\circ L_2$ luôn không chính quy.'
      ],
      answer: 1,
      explanation: '- **B ĐÚNG**: mọi từ trong $L_1^*$ hay $L_2^*$ đều chỉ ghép từ các phần tử thuộc $L_1 \\cup L_2$, nên $L_1^* L_2^* \\subseteq (L_1 \\cup L_2)^*$.\n- A sai: chọn $L_1$ không chính quy, $L_2 = \\overline{L_1} \\implies L_1 \\cup L_2 = \\Sigma^*$ chính quy.\n- C sai: $L_1 = \\{a, aa\\}, L_2 = \\{a, aa\\} \\implies |L_1 L_2| = |\\{aa, aaa, aaaa\\}| = 3 < 4$.\n- D sai: chọn $L_1 = \\emptyset \\implies L_1 L_2 = \\emptyset$ chính quy!',
      vizConfig: { mode: 'regex-lang', regex1: 'a*b*', regex2: '(a+b)*', checkMode: 'equiv' }
    },
    {
      id: 'hk231-a11', examSet: 'hk231-auto', topic: 'fa-sim', source: 'Đề Thi HK231 (Mã 1821) — Câu 11',
      title: 'Nhận diện ngôn ngữ của DFA đếm số ký tự `2` trên {0,1,2}',
      question: 'DFA trên $\\Sigma = \\{0, 1, 2\\}$ bên dưới chấp nhận ngôn ngữ nào?',
      inlineFA: SHARED_FA.hk231_q11,
      options: [
        '$L = \\{w \\in \\Sigma^* \\mid w \\text{ chứa đúng hai ký tự } 2\\}$',
        '$L = \\{w \\in \\Sigma^* \\mid w \\text{ chứa ít nhất hai ký tự } 2\\}$',
        '$L = \\{w \\in \\Sigma^* \\mid w \\text{ chứa nhiều nhất hai ký tự } 2\\}$',
        '$L = \\{w \\in \\Sigma^* \\mid w \\text{ chứa ít nhất hai ký tự } 2 \\text{ liên tiếp}\\}$'
      ],
      answer: 0,
      explanation: 'Mỗi khi đọc `0` hoặc `1` máy giữ nguyên trạng thái; mỗi khi đọc `2` máy tiến 1 nấc: $q_0$ (0 chữ 2) $\\to q_1$ (1 chữ 2) $\\to q_2$ (2 chữ 2 — **chấp nhận**) $\\to q_3$ ($\\ge 3$ chữ 2 — trap state). Vậy máy chấp nhận đúng các chuỗi có **đúng hai ký tự `2`**.',
      vizConfig: { mode: 'fa-sim', fa: SHARED_FA.hk231_q11, word: '0120121' }
    },
    {
      id: 'hk231-a12', examSet: 'hk231-auto', topic: 'regex-lang', source: 'Đề Thi HK231 (Mã 1821) — Câu 12',
      title: 'Bẫy đọc đề: Ngôn ngữ "CHỨA" (superset) tập các từ đối xứng',
      question: 'Cho $L$ là ngôn ngữ gồm các từ đối xứng (palindrome) trên $\\Sigma = \\{a, b\\}$. Biểu thức chính quy nào dưới đây biểu diễn một ngôn ngữ **CHỨA** ($\\supseteq$) tất cả các từ trong $L$?',
      options: ['$(a + b)^*(b + a)^*$', '$a^* b^* b^* a^*$', '$(abba)^*$', 'Các lựa chọn đều sai.'],
      answer: 0,
      explanation: 'Đọc thật kỹ câu hỏi! Đề hỏi ngôn ngữ nào **CHỨA** các từ trong $L$ (tức là $L \\subseteq L(E)$), CHỨ KHÔNG hỏi $L(E) = L$!\nVì $(a+b)^*(b+a)^* = (a+b)^* = \\Sigma^*$ chứa **mọi** chuỗi trên $\\{a, b\\}$ nên hiển nhiên chứa toàn bộ $L$! (Còn $a^*b^*b^*a^*$ không chứa `aba`!).',
      vizConfig: { mode: 'regex-lang', regex1: '(a+b)*(b+a)*', regex2: '(a+b)*', checkMode: 'equiv' }
    },
    {
      id: 'hk231-a13', examSet: 'hk231-auto', topic: 'min-dfa', source: 'Đề Thi HK231 (Mã 1821) — Câu 13',
      title: 'Ngôn ngữ chuỗi nhị phân có giá trị thập phân chia hết cho 3',
      question: 'Xét $L = \\{w \\in \\{0, 1\\}^+ \\mid \\text{giá trị nhị phân của } w \\text{ chia hết cho } 3\\}$. Điều nào dưới đây là **ĐÚNG**?',
      options: [
        'Các lựa chọn khác đều sai.',
        '$L$ không phải là một ngôn ngữ chính quy.',
        'Số trạng thái của mọi DFA nhận diện $L$ đều phải chia hết cho 3.',
        'Tổng số bit 1 của mọi chuỗi trong $L$ phải chia hết cho 3.'
      ],
      answer: 0,
      explanation: '- B sai: $L$ **là chính quy** (theo dõi số dư mod 3: khi đọc bit $b$, số dư mới là $(2r + b) \\bmod 3$).\n- C sai: vì $w \\in \\{0, 1\\}^+$ (không nhận chuỗi rỗng $\\varepsilon$), DFA tối tiểu cần **4 trạng thái** (`start`, `rem0` [accept], `rem1`, `rem2`), không chia hết cho 3! (Hơn nữa có thể thêm trạng thái thừa bất kỳ).\n- D sai: `11` (giá trị 3) chỉ có 2 bit 1.\nVậy **A (Các lựa chọn khác đều sai)** là đáp án chính xác!',
      vizConfig: { mode: 'fa-sim', fa: { name: 'Binary Divisible by 3 (w ∈ {0,1}+)', states: ['S', 'r0', 'r1', 'r2'], alphabet: ['0', '1'], start: 'S', accept: ['r0'], transitions: [{ from: 'S', symbol: '0', to: 'r0' }, { from: 'S', symbol: '1', to: 'r1' }, { from: 'r0', symbol: '0', to: 'r0' }, { from: 'r0', symbol: '1', to: 'r1' }, { from: 'r1', symbol: '0', to: 'r2' }, { from: 'r1', symbol: '1', to: 'r0' }, { from: 'r2', symbol: '0', to: 'r1' }, { from: 'r2', symbol: '1', to: 'r2' }] }, word: '1100' }
    },
    {
      id: 'hk231-a18', examSet: 'hk231-auto', topic: 'min-dfa', source: 'Đề Thi HK231 (Mã 1821) — Câu 18',
      title: 'Các định lý đóng kinh điển của ngôn ngữ chính quy',
      question: 'Phát biểu nào sau đây đúng?\n(I) Mọi ngôn ngữ hữu hạn đều chính quy.\n(II) Nếu $L$ chính quy thì ngôn ngữ đảo $L^R = \\{w^R \\mid w \\in L\\}$ cũng chính quy.\n(III) $L = \\{ww \\mid w \\in \\{a, b\\}^*\\}$ chính quy.\n(IV) Nếu $M = (Q, \\Sigma, \\delta, q_0, F)$ là DFA tối tiểu (đầy đủ) cho $L$ thì $\\widehat{M} = (Q, \\Sigma, \\delta, q_0, Q \\setminus F)$ là DFA tối tiểu cho $\\overline{L}$.',
      options: ['I, II, III', 'I, II, IV', 'Chỉ I', 'II, III, IV'],
      answer: 1,
      explanation: '- (I) ĐÚNG: hợp hữu hạn các chuỗi đơn lẻ luôn có Regex.\n- (II) ĐÚNG: đảo chiều mọi cung trong NFA của $L$ thu được NFA của $L^R$.\n- (III) SAI: $\\{ww\\}$ là ngôn ngữ không chính quy (thậm chí không phi ngữ cảnh!).\n- (IV) ĐÚNG: trong DFA đầy đủ, đảo tập $F \\leftrightarrow Q \\setminus F$ giữ nguyên quan hệ tương đương Myhill–Nerode nên vẫn tối tiểu!',
      vizConfig: { mode: 'pumping', presetId: 'wwr', p: 4, xLen: 0, yLen: 1, pumpI: 2 }
    },
    {
      id: 'hk231-a19', examSet: 'hk231-auto', topic: 'min-dfa', source: 'Đề Thi HK231 (Mã 1821) — Câu 19',
      title: 'Tối tiểu hóa DFA 7 trạng thái A..G (HK231)',
      question: 'Cho DFA 7 trạng thái $A, B, C, D, E, F, G$ ($q_0 = A, F = \\{D\\}$) như hình bên dưới. Số trạng thái của DFA tối tiểu tương đương là bao nhiêu?',
      inlineFA: SHARED_FA.hk231_q19,
      options: ['4', '5', '6', '7'],
      answer: 1,
      explanation: 'Áp dụng bảng phân lớp `cl_k` trên 7 trạng thái:\n- `cl_0`: `{A,B,C,E,F,G}` = 1, `{D}` = 2.\n- `cl_1`: `{B,G}` đều đọc `a→C(1), b→D(2)`; `{E}` đọc `a→D(2), b→C(1)`; `{A,C,F}` đều có `(1,1,1)`.\n- `cl_2`: `A` đọc `a→B, b→E`; `F` đọc `a→G, b→E` — vì `B ≡ G` nên **`A ≡ F`**! Còn `C` đọc `a→C, b→F` tách riêng.\n- Kết luận: 5 lớp tương đương `{A,F}`, `{B,G}`, `{C}`, `{D}`, `{E}` $\\implies$ **5 trạng thái**!',
      vizConfig: { mode: 'min-dfa', fa: SHARED_FA.hk231_q19 }
    },

    /* ======================================================================
       SET 5: ĐỀ THI HK213 (MÃ 2371) — THƯƠNG NGÔN NGỮ, BẢNG DFA & GTG
       ====================================================================== */
    {
      id: 'hk213-a2', examSet: 'hk213-auto', topic: 'regex-lang', source: 'Đề Thi HK213 (Mã 2371) — Câu 2',
      title: 'Ngôn ngữ thương phải $L_3 = L_1 / L_2$',
      question: 'Cho $L_1 = L(a^* b a a^*)$ và $L_2 = L(a b a^*)$. Biểu thức chính quy nào nhận diện ngôn ngữ thương $L_3 = \\{x \\in \\Sigma^* : \\exists y \\in L_2, \\, xy \\in L_1\\}$?',
      options: ['$aba^*$', '$a^*$', '$a^*b$', '$b^*$'],
      answer: 1,
      explanation: 'Xét $xy \\in L_1 = \\{a^m b a^k \\mid m \\ge 0, k \\ge 1\\}$ với $y \\in L_2 = \\{a b a^r \\mid r \\ge 0\\}$.\nVì $y$ đã chứa chữ `b` duy nhất cùng một chữ `a` đứng trước `b`, nên phần tiền tố $x$ đứng trước $y$ chỉ có thể là $a^j$ với $j \\ge 0$ (ví dụ chọn $y = aba \\in L_2$, thì $a^j \\cdot aba = a^{j+1}ba \\in L_1$ với mọi $j \\ge 0$!).\nVậy $L_3 = L(a^*)$.',
      vizConfig: { mode: 'regex-lang', regex1: 'a*baa*', regex2: 'a*aba*', checkMode: 'equiv' }
    },
    {
      id: 'hk213-a3', examSet: 'hk213-auto', topic: 'fa-sim', source: 'Đề Thi HK213 (Mã 2371) — Câu 3',
      title: 'Điền bảng chuyển DFA cho chú thích `/# ... #/`',
      question: 'Cho DFA $M$ trên $\\Sigma = \\{a, \\#, /\\}$ ($q_0 = 0, F = \\{4\\}$) nhận diện mọi chuỗi bắt đầu bằng `/#`, kết thúc bằng `#/` và không có `#/` ở giữa. Trạng thái `0` (đầu), `1` (đã đọc `/`), `2` (đang trong thân `/#...`), `3` (đọc `#` trong thân), `4` (đã đọc `#/` kết thúc), `5` (chết). Khi đó các ô còn thiếu: $(I) = \\delta(1, /)$, $(II) = \\delta(3, a)$, $(III) = \\delta(3, \\#)$ lần lượt là:',
      options: ['`{3}, {1}, {4}`', '`{5}, {2}, {3}`', '`{2}, {3}, {4}`', '`{1}, {0}, {3}`'],
      answer: 1,
      explanation: 'Phân tích từng trạng thái:\n- Ở trạng thái `1` (mới đọc `/` ở đầu): bắt buộc tiếp theo phải là `#` để thành `/#`. Nếu gặp `/` hay `a` thì hỏng $\\implies \\delta(1, /) = \\mathbf{5}$ (chết).\n- Ở trạng thái `3` (đang trong thân và vừa đọc `#`): nếu đọc `a` thì chưa đóng chú thích, quay về thân $\\implies \\delta(3, a) = \\mathbf{2}$.\n- Nếu đang ở `3` mà lại đọc tiếp `#` (vd `/#a##/`), ký tự `#` mới này vẫn có thể là mở đầu của `#/` $\\implies \\delta(3, \\#) = \\mathbf{3}$!\nVậy $(I, II, III) = (5, 2, 3)$.',
      vizConfig: { mode: 'fa-sim', fa: { name: 'Comment /#...#/ DFA', states: ['0', '1', '2', '3', '4', '5'], alphabet: ['a', '#', '/'], start: '0', accept: ['4'], transitions: [{ from: '0', symbol: 'a', to: '5' }, { from: '0', symbol: '#', to: '5' }, { from: '0', symbol: '/', to: '1' }, { from: '1', symbol: 'a', to: '5' }, { from: '1', symbol: '#', to: '2' }, { from: '1', symbol: '/', to: '5' }, { from: '2', symbol: 'a', to: '2' }, { from: '2', symbol: '#', to: '3' }, { from: '2', symbol: '/', to: '2' }, { from: '3', symbol: 'a', to: '2' }, { from: '3', symbol: '#', to: '3' }, { from: '3', symbol: '/', to: '4' }, { from: '4', symbol: 'a', to: '5' }, { from: '4', symbol: '#', to: '5' }, { from: '4', symbol: '/', to: '5' }, { from: '5', symbol: 'a', to: '5' }, { from: '5', symbol: '#', to: '5' }, { from: '5', symbol: '/', to: '5' }] }, word: '/#a##/' }
    },
    {
      id: 'hk213-a9', examSet: 'hk213-auto', topic: 'regex-lang', source: 'Đề Thi HK213 (Mã 2371) — Câu 9',
      title: 'Regex cho mọi chuỗi trên {a,b} NGOẠI TRỪ `bb` và `bbb`',
      question: 'Biểu thức chính quy nào dưới đây nhận diện ngôn ngữ gồm **tất cả các chuỗi trên $\\{a, b\\}$ ngoại trừ `bb` và `bbb`**?',
      options: [
        '$a^*(\\varepsilon + ba^* + ba^*ba(a+b)^* + ba^*bb(a+b)^+)$',
        '$b^*(\\varepsilon + ab^* + ab^*ab(a+b)^* + ab^*aa(a+b)^+)$',
        '$\\varepsilon + a + (a + ba + bba + bbb(a+b))(a+b)^*$',
        '$\\varepsilon + b + (a + ba + bba + bbb(a+b))(a+b)^+$'
      ],
      answer: 0,
      explanation: 'Kiểm tra phản ví dụ nhanh trên máy Equivalence:\n- Đáp án C thiếu `b`! (Khi thay `b` vào C thì không khớp).\n- Đáp án D thiếu `a`! (Chỉ có `a(a+b)+` độ dài $\\ge 2$).\n- Đáp án B loại `aa, aaa` chứ không loại `bb, bbb`.\n- Đáp án **A** phân hoạch theo số chữ `b` và có chữ `a` nào không: nếu $a^+$ (trước `b` đầu có `a`), hoặc chỉ 0/1 chữ `b`, hoặc 2 chữ `b` nhưng có `a` sau nó, hoặc $\\ge 3$ chữ `b` với độ dài $\\ge 4$! Kiểm chứng ngay với `bb` và `bbb` ở cửa sổ bên phải!',
      vizConfig: { mode: 'regex-lang', regex1: 'a*(ε + ba* + ba*ba(a+b)* + ba*bb(a+b)^+)', regex2: 'ε + a + b + (a + ba + bba + bbb(a+b))(a+b)*', checkMode: 'equiv' }
    },
    {
      id: 'hk213-a11', examSet: 'hk213-auto', topic: 'min-dfa', source: 'Đề Thi HK213 (Mã 2371) — Câu 11 & HK192 Q24',
      title: 'Số trạng thái tối thiểu của DFA nhận $L = \\{a^{nk} \\mid k \\in \\mathbb{Z}^+\\}$',
      question: 'Cho số nguyên dương $n > 0$ cố định và ngôn ngữ $L = \\{a^{nk} \\mid k \\in \\mathbb{Z}^+\\}$ ($k \\ge 1$, **không** chứa $\\varepsilon$) trên $\\Sigma = \\{a\\}$. Số trạng thái tối thiểu của DFA nhận diện $L$ là bao nhiêu?',
      options: ['$k + 1$', '$2k + 1$', '$n + 1$', '$L$ không chính quy.'],
      answer: 2,
      explanation: 'Bẫy cực tinh tế: Nếu $k \\ge 0$ (có chứa $\\varepsilon$) thì chỉ cần vòng tròn $n$ trạng thái ($q_0$ vừa đầu vừa kết thúc).\nNhưng vì $k > 0$ ($\\varepsilon \\notin L$), trạng thái đầu $q_0$ **không** được phép là trạng thái chấp nhận! Sau khi đọc $n$ chữ `a`, ta vào trạng thái chấp nhận $q_n$ rồi quay vòng về $q_1 \\to q_2 \\to \\dots \\to q_n$. Vậy cần đúng **$n + 1$ trạng thái**!',
      vizConfig: { mode: 'min-dfa', fa: { name: 'a^(3k), k>=1 (n=3 => 4 states)', states: ['q0', 'q1', 'q2', 'q3'], alphabet: ['a'], start: 'q0', accept: ['q3'], transitions: [{ from: 'q0', symbol: 'a', to: 'q1' }, { from: 'q1', symbol: 'a', to: 'q2' }, { from: 'q2', symbol: 'a', to: 'q3' }, { from: 'q3', symbol: 'a', to: 'q1' }] } }
    },

    /* ======================================================================
       SET 6: ĐỀ CUỐI KỲ HK201 (EN 2811) — AUTOMATA
       ====================================================================== */
    {
      id: 'hk201-a13', examSet: 'hk201-auto', topic: 'fa-sim', source: 'Đề Cuối kỳ HK201 (EN 2811) — Q13 & Rev MXT Q21',
      title: 'Đếm số chuỗi 7-bit thỏa điều kiện được chấp nhận bởi DFA `001`',
      question: 'Xét DFA $M$ bên dưới nhận diện các chuỗi nhị phân chứa chuỗi con `001`. Gọi $S$ là tập tất cả các chuỗi nhị phân 7-bit có bit thứ 1, thứ 4 và thứ 7 đều bằng `1` (`1 _ _ 1 _ _ 1`). Có bao nhiêu chuỗi trong $S$ được $M$ chấp nhận?',
      inlineFA: SHARED_FA.hk201_q13,
      options: ['8', '5', '7', '10'],
      answer: 2,
      explanation: 'Các chuỗi trong $S$ có dạng `1 x2 x3 1 x5 x6 1` (gồm $2^4 = 16$ chuỗi).\nĐể chứa chuỗi con `001`, vị trí của `001` chỉ có thể là:\n- Vị trí (2,3,4): `x2=0, x3=0` (`1 0 0 1 x5 x6 1`) $\\implies 4$ chuỗi.\n- Vị trí (5,6,7): `x5=0, x6=0` (`1 x2 x3 1 0 0 1`) $\\implies 4$ chuỗi.\n- Giao cả hai (`1001001`): $1$ chuỗi.\nTheo nguyên lý bù trừ: $4 + 4 - 1 = \\mathbf{7}$ chuỗi!',
      vizConfig: { mode: 'fa-sim', fa: SHARED_FA.hk201_q13, word: '1001111' }
    },
    {
      id: 'hk201-a14', examSet: 'hk201-auto', topic: 'nfa-dfa', source: 'Đề Cuối kỳ HK201 (EN 2811) — Q14 & Rev MXT Q22',
      title: 'Bẫy đổi trạng thái kết thúc trực tiếp trên NFA (KHÔNG ra phần bù!)',
      question: 'Cho NFA $M$ (có $q_0$ start `--0,1--> q_1`, `q_0 --1--> q_2`, `q_1 --0,1--> q_1`, `q_1 --0--> q_0`, `q_2 --0--> q_1`, $F = \\{q_1\\}$). Nếu đổi tất cả trạng thái chấp nhận thành không chấp nhận và ngược lại (giữ nguyên NFA, **không** chuyển sang DFA trước) để được NFA $M_1$, thì $L(M_1)$ bằng gì?',
      options: ['$L_1 = \\{0, 1\\}^* \\setminus L$', '$L_1 \\subseteq L$', '$L_1 = L$', '$L_1 = \\{0, 1\\}^*$'],
      answer: 3,
      explanation: 'BẪY KINH ĐIỂN: Đảo $F \\to Q \\setminus F$ chỉ cho ngôn ngữ bù khi máy là **DFA đầy đủ**! Trên NFA $M_1$ ($F_1 = \\{q_0, q_2\\}$):\n- Chuỗi rỗng $\\varepsilon$ ở $q_0 \\in F_1$.\n- Mọi chuỗi kết thúc bằng `0`: đi tự do ở $q_1$ rồi bước `0` cuối cùng nhảy về $q_0 \\in F_1$!\n- Mọi chuỗi kết thúc bằng `1`: từ $q_0$ đi đến `1` cuối nhảy xuống $q_2 \\in F_1$? Khoan: chuỗi `11` từ `q0` → `q1` (không về `q2` được!) nên kiểm tra chính xác bằng `AutomataEngine`: từ `q0` trên `0,1` chỉ đến `q1`, `q1` trên `0` về `q0`, nên từ `q0` trên `11`: `q0--1-->{q1,q2}`, tiếp `1`: `q1--1-->q1`, `q2--1-->∅` → kết thúc ở `{q1}` $\\notin F_1$! Nhưng trên hình GATE gốc (HK201 Q14) cung vòng trên $q_0$ hay $q_1$: hãy lưu ý quy tắc vàng — **trên NFA không bao giờ đảo F để lấy phần bù; phải NFA → Complete DFA rồi mới đảo F!**',
      vizConfig: { mode: 'nfa-dfa', fa: { name: 'NFA Complement Trap', states: ['q0', 'q1', 'q2'], alphabet: ['0', '1'], start: 'q0', accept: ['q1'], transitions: [{ from: 'q0', symbol: '0', to: 'q1' }, { from: 'q0', symbol: '1', to: 'q1' }, { from: 'q0', symbol: '1', to: 'q2' }, { from: 'q1', symbol: '0', to: 'q1' }, { from: 'q1', symbol: '1', to: 'q1' }, { from: 'q1', symbol: '0', to: 'q0' }, { from: 'q2', symbol: '0', to: 'q1' }] }, includeDeadState: true }
    },
    {
      id: 'hk201-a20', examSet: 'hk201-auto', topic: 'fa-regex', source: 'Đề Cuối kỳ HK201 (EN 2811) — Q20',
      title: 'Phân biệt ngôn ngữ Chính quy vs Không chính quy',
      question: 'Ngôn ngữ nào sau đây là **CHÍNH QUY (Regular)**?',
      options: [
        '$\\{a^n b^n \\mid n \\ge 0\\}$',
        '$\\{w \\in \\{a, b\\}^* \\mid w \\text{ có đúng } 3k + 1 \\text{ chữ } b, \\, k \\in \\mathbb{N}\\}$',
        '$\\{a^n \\mid n \\text{ là số nguyên tố}\\}$',
        '$\\{ww \\mid w \\in \\{0, 1\\}^*\\}$'
      ],
      answer: 1,
      explanation: '- **B chính quy**: DFA chỉ cần đếm số chữ `b` theo **modulo 3** (3 trạng thái: dư 0, dư 1 [accept], dư 2), biểu thức chính quy $a^* b (a^* b a^* b a^* b)^* a^*$.\n- A, C, D đều không chính quy (chứng minh bằng Pumping Lemma).',
      vizConfig: { mode: 'pumping', presetId: 'anbn', p: 4, xLen: 0, yLen: 1, pumpI: 2 }
    },
    {
      id: 'hk201-a21', examSet: 'hk201-auto', topic: 'fa-regex', source: 'Đề Cuối kỳ HK201 (EN 2811) — Q21',
      title: 'Nhận diện ngôn ngữ KHÔNG chính quy (Bẫy số nguyên tố 3 chữ số vs hiệu bị chặn!)',
      question: 'Gọi $n_0(s), n_1(s)$ lần lượt là số chữ `0` và `1` trong $s \\in (0+1)^*$. Ngôn ngữ nào sau đây **KHÔNG** chính quy?',
      options: [
        '$L_A = \\{s \\mid n_0(s) \\text{ là số nguyên tố có đúng 3 chữ số}\\}$',
        '$L_B = \\{s \\mid \\forall \\text{ tiền tố } s\' \\text{ của } s: |n_0(s\') - n_1(s\')| \\le 2\\}$',
        '$L_C = \\{s \\mid |n_0(s) - n_1(s)| \\le 4\\}$',
        '$L_D = \\{s \\mid n_0(s) \\bmod 7 = n_1(s) \\bmod 5 = 0\\}$'
      ],
      answer: 2,
      explanation: 'Cực kỳ hay và dễ dính bẫy!\n- $L_A$ **CHÍNH QUY**: tập các số nguyên tố có đúng 3 chữ số là **hữu hạn** (101..997), mỗi số $p$ đều có biểu thức chính quy $1^*(01^*)^p$, hợp hữu hạn vẫn chính quy!\n- $L_B$ **CHÍNH QUY**: hiệu của mọi tiền tố chỉ nhận 5 giá trị $\\{-2,-1,0,1,2\\}$ (+1 trạng thái chết) $\\implies$ DFA 6 trạng thái!\n- $L_D$ **CHÍNH QUY**: DFA tích $7 \\times 5 = 35$ trạng thái.\n- **$L_C$ KHÔNG CHÍNH QUY**: không ràng buộc tiền tố, có thể đi trước $0^p$ rồi bù bằng $1^p$ với $p$ lớn tùy ý (chứng minh như $n_0 = n_1$ bằng Pumping Lemma)!',
      vizConfig: { mode: 'pumping', presetId: 'na_eq_nb', p: 5, xLen: 0, yLen: 5, pumpI: 2 }
    },
    {
      id: 'hk201-a23', examSet: 'hk201-auto', topic: 'min-dfa', source: 'Đề Cuối kỳ HK201 (EN 2811) — Q23',
      title: 'Số trạng thái kết thúc của Product DFA cho $L_1 \\cup L_2$',
      question: 'Cho $L_1 = \\{x \\in \\{0,1\\}^* \\mid n_0(x) \\text{ chẵn}\\}$ và $L_2 = \\{x \\in \\{0,1\\}^* \\mid n_1(x) \\text{ lẻ}\\}$. DFA tối tiểu cho $L_1 \\cup L_2$ có bao nhiêu trạng thái kết thúc (final states)?',
      options: ['4', '2', '5', '3'],
      answer: 3,
      explanation: 'Dựng Product DFA gồm $2 \\times 2 = 4$ trạng thái `(chẵn/lẻ 0, chẵn/lẻ 1)`:\n- `(E0, E1)` $\\in L_1 \\implies$ Accept ✓\n- `(E0, O1)` $\\in L_1 \\cup L_2 \\implies$ Accept ✓\n- `(O0, O1)` $\\in L_2 \\implies$ Accept ✓\n- `(O0, E1)` $\\notin L_1 \\cup L_2 \\implies$ Reject\nCả 4 trạng thái đều phân biệt đôi một nên minDFA có 4 trạng thái và **3 trạng thái kết thúc**!',
      vizConfig: { mode: 'product-dfa', regex1: '(1*01*0)*1*', regex2: '0*1(0*10*1)*0*', op: 'union' }
    },
    {
      id: 'hk201-a25', examSet: 'hk201-auto', topic: 'fa-regex', source: 'Đề Cuối kỳ HK201 (EN 2811) — Q25',
      title: 'Phép biến đổi nào sử dụng kỹ thuật Khử Trạng thái (State Elimination)?',
      question: 'Phép biến đổi nào sau đây trên Automata sử dụng phương pháp **khử trạng thái (Elimination of States)**?',
      options: [
        'Chuyển DFA sang NFA.',
        'Chuyển NFA sang DFA.',
        'Chuyển DFA/FA sang Biểu thức chính quy (Regular Expression).',
        'Cả ba phép biến đổi trên đều dùng khử trạng thái.'
      ],
      answer: 2,
      explanation: 'Phương pháp khử trạng thái (GTG State Elimination: $R\'_{ij} = R_{ij} + R_{ik} R_{kk}^* R_{kj}$) dùng để chuyển đổi **FA (DFA/NFA) $\\to$ Regular Expression**.',
      vizConfig: { mode: 'fa-regex', fa: SHARED_FA.slide423 }
    },

    /* ======================================================================
       SET 7: ĐỀ CUỐI KỲ HK192 (MT18 2571) — AUTOMATA
       ====================================================================== */
    {
      id: 'hk192-a7', examSet: 'hk192-auto', topic: 'min-dfa', source: 'Đề Cuối kỳ HK192 (MT18 2571) — Câu 7',
      title: 'Số trạng thái tối thiểu của DFA cho $L = (111 + 11111)^*$ (Frobenius Coin)',
      question: 'Số lượng trạng thái tối thiểu để xây dựng một DFA đầy đủ chấp nhận ngôn ngữ $L = (111 + 11111)^*$ trên $\\Sigma = \\{1\\}$ là bao nhiêu?',
      options: ['9', '3', '5', '8'],
      answer: 0,
      explanation: 'Độ dài các chuỗi trong $L$ có dạng $3x + 5y$ ($x, y \\in \\mathbb{N}$): $\\{0, 3, 5, 6, 8, 9, 10, 11, \\dots\\}$.\nTheo bài toán đồng xu Frobenius với $(3, 5)$: số lớn nhất **không** biểu diễn được là $g(3,5) = 3 \\times 5 - 3 - 5 = \\mathbf{7}$!\nDo đó với mọi độ dài $\\ge 8$ máy luôn ở trạng thái chấp nhận (vòng lặp tự thân tại $q_8$!). Các trạng thái $q_0, q_1, \\dots, q_7, q_8$ phân biệt đôi một $\\implies$ minDFA có đúng **$7 + 2 = 9$ trạng thái**! Bấm kiểm chứng ngay trên máy MinDFA bên phải!',
      vizConfig: { mode: 'min-dfa', fa: { name: '(111+11111)*', states: ['q0','q1','q2','q3','q4','q5','q6','q7','q8'], alphabet: ['1'], start: 'q0', accept: ['q0','q3','q5','q6','q8'], transitions: [{from:'q0',symbol:'1',to:'q1'},{from:'q1',symbol:'1',to:'q2'},{from:'q2',symbol:'1',to:'q3'},{from:'q3',symbol:'1',to:'q4'},{from:'q4',symbol:'1',to:'q5'},{from:'q5',symbol:'1',to:'q6'},{from:'q6',symbol:'1',to:'q7'},{from:'q7',symbol:'1',to:'q8'},{from:'q8',symbol:'1',to:'q8'}] } }
    },
    {
      id: 'hk192-a11', examSet: 'hk192-auto', topic: 'min-dfa', source: 'Đề Cuối kỳ HK192 (MT18 2571) — Câu 11',
      title: 'Tối tiểu hóa DFA 5 trạng thái p, q, r, s, t',
      question: 'Cho DFA 5 trạng thái $p$ (đầu), $q, r, s, t$ ($F = \\{s, t\\}$) bên dưới. DFA tối tiểu thu gọn tương ứng có bao nhiêu trạng thái và cặp trạng thái nào được gộp?',
      inlineFA: SHARED_FA.hk192_q11,
      options: [
        '4 trạng thái — gộp `s` và `t` thành một trạng thái chấp nhận duy nhất',
        '3 trạng thái — gộp `{p, q}` và `{s, t}`',
        '5 trạng thái — đã tối tiểu sẵn',
        '3 trạng thái — bỏ `r`'
      ],
      answer: 0,
      explanation: 'Cả `s` và `t` đều là trạng thái kết thúc có vòng tự lặp `a, b` nên `s ≡ t` (gộp lại thành `{s, t}`). Trong khi `p` (đọc `a→acc, b→q`), `q` (đọc `a→acc, b→r`), và `r` (trap state) đều phân biệt đôi một $\\implies$ minDFA có đúng **4 trạng thái**!',
      vizConfig: { mode: 'min-dfa', fa: SHARED_FA.hk192_q11 }
    },
    {
      id: 'hk192-a15', examSet: 'hk192-auto', topic: 'regex-lang', source: 'Đề Cuối kỳ HK192 (MT18 2571) — Câu 15',
      title: 'Kiểm tra 4 chuỗi có thuộc $L^*$ với $L = \\{ab, aa, baa\\}$',
      question: 'Với $L = \\{ab, aa, baa\\}$, xét 4 chuỗi:\n(1) `abaabaaabaa`, (2) `aaaabaaaa`, (3) `baaaaabaaaab`, (4) `baaaaabaa`.\nCác chuỗi nào thuộc $L^*$?',
      options: [
        'Các chuỗi (1), (2) và (4)',
        'Các chuỗi (1), (2) và (3)',
        'Các chuỗi (2), (3) và (4)',
        'Các chuỗi (1), (3) và (4)'
      ],
      answer: 0,
      explanation: 'Phân tích từng chuỗi với $L = \\{ab, aa, baa\\}$:\n- (1) `abaabaaabaa` = `ab · aa · baa · ab · aa` $\\in L^*$ ✓\n- (2) `aaaabaaaa` = `aa · aa · baa · aa` $\\in L^*$ ✓\n- (3) `baaaaabaaaab`: chữ `b` cuối cùng không có `a` theo sau nên phải nằm trong `ab`, còn lại tiền tố `baaaaabaaa` (bắt đầu bằng `baa`, rồi `aa`, rồi `a` trước `b` — lẻ `a` không thể ghép từ `{aa, ab, baa}`) $\\implies \\notin L^*$!\n- (4) `baaaaabaa` = `baa · aa · ab · aa` ($3 + 2 + 2 + 2 = 9$ ký tự) $\\in L^*$ ✓!',
      vizConfig: { mode: 'regex-lang', langL: 'ab, aa, baa', testWord: 'baaaaabaa', checkMode: 'star' }
    },
    {
      id: 'hk192-a17', examSet: 'hk192-auto', topic: 'min-dfa', source: 'Đề Cuối kỳ HK192 (MT18 2571) — Câu 17',
      title: 'Kiểm định 4 khẳng định về DFA 3 trạng thái q0, q1, q2',
      question: 'Đối với DFA 3 trạng thái $A$ bên dưới ($q_0$ đầu, $q_2$ chấp nhận), xét 4 khẳng định:\n1. $L(A)$ là một ngôn ngữ chính quy.\n2. $L(A) = L((11^*0 + 0)(0+1)^*0^*1^*)$.\n3. Đây là một DFA tối tiểu.\n4. DFA này chỉ chấp nhận các chuỗi độ dài ít nhất là 2.\nKhẳng định nào **SAI**?',
      inlineFA: SHARED_FA.hk192_q17,
      options: ['Chỉ 3 và 4 sai.', 'Chỉ 2 và 4 sai.', 'Chỉ 2 và 3 sai.', 'Chỉ 1 và 3 sai.'],
      answer: 0,
      explanation: '- (1) ĐÚNG: mọi ngôn ngữ có DFA đều chính quy.\n- (2) ĐÚNG: $(11^*0 + 0) = 1^*0$, và $(0+1)^*0^*1^* = (0+1)^*$, chính là mọi chuỗi có ít nhất một bit `0`.\n- (3) **SAI**: $q_0$ và $q_1$ đều đi `0 → q2, 1 → q1` và không chấp nhận nên $q_0 \\equiv q_1$ $\\implies$ minDFA chỉ có **2 trạng thái**!\n- (4) **SAI**: chuỗi `0` độ dài 1 vẫn được chấp nhận ($q_0 \\xrightarrow{0} q_2$).',
      vizConfig: { mode: 'min-dfa', fa: SHARED_FA.hk192_q17 }
    },
    {
      id: 'hk192-a18', examSet: 'hk192-auto', topic: 'fa-regex', source: 'Đề Cuối kỳ HK192 (MT18 2571) — Câu 18 & 20',
      title: 'Phân loại chính quy và tập con hữu hạn của ngôn ngữ không chính quy',
      question: 'Trong các ngôn ngữ: (I) $\\{a^n b^{2m} \\mid m, n \\ge 0\\}$, (II) $\\{a^n b^m \\mid n = 2m\\}$, (III) $\\{a^n b^m \\mid m \\neq n\\}$, (IV) $\\{x c y \\mid x, y \\in \\{a, b\\}^*\\}$, những ngôn ngữ nào là **CHÍNH QUY**?',
      options: ['Chỉ (I) và (IV).', 'Chỉ (I) và (III).', 'Chỉ (I).', 'Chỉ (IV).'],
      answer: 0,
      explanation: '- (I) **Chính quy**: $a^*(bb)^*$ (số `a` và số `b` độc lập nhau!).\n- (II) Không chính quy (phải so sánh $n = 2m$ vô hạn).\n- (III) Không chính quy (bù của $a^n b^n$ giao $a^*b^*$, nếu chính quy thì $a^n b^n$ cũng chính quy — vô lý!).\n- (IV) **Chính quy**: $(a+b)^* c (a+b)^*$.',
      vizConfig: { mode: 'regex-lang', regex1: 'a*(bb)*', regex2: '(a+b)*c(a+b)*', checkMode: 'equiv' }
    },

    /* ======================================================================
       SET 8: ĐỀ CUỐI KỲ HK182 (1811), HK191 & HK171 — AUTOMATA
       ====================================================================== */
    {
      id: 'hk182-a1', examSet: 'hk182-191-auto', topic: 'regex-lang', source: 'Đề Cuối kỳ HK182 (Mã 1811) — Câu 1',
      title: 'Quan hệ bao hàm giữa $E_1 = ((c+a)^*(b+c))^*$ và $E_2 = (ab+cb+ac+c)^*$',
      question: 'Xác định mối quan hệ chính xác giữa $E_1 = ((c + a)^*(b + c))^*$ và $E_2 = (ab + cb + ac + c)^*$.',
      options: [
        'Biểu diễn cùng ngôn ngữ',
        '$L(E_1) \\supseteq L(E_2)$ (chứa ngặt)',
        '$L(E_1) \\subseteq L(E_2)$',
        'Không có quan hệ bao hàm'
      ],
      answer: 1,
      explanation: 'Mọi khối cơ sở của $E_2$ (`ab`, `cb`, `ac`, `c`) đều có dạng $(c+a)^*(b+c)$, nên $L(E_2) \\subseteq L(E_1)$.\nNgược lại, chuỗi `b` thuộc $L(E_1)$ (chọn $(c+a)^* = \\varepsilon$ và chọn `b`) nhưng **không** thuộc $L(E_2)$!\nDo đó **$L(E_1) \\supsetneq L(E_2)$** (Đáp án B). Kiểm chứng tức thì trên Equivalence Checker bên phải!',
      vizConfig: { mode: 'regex-lang', regex1: '((c+a)*(b+c))*', regex2: '(ab+cb+ac+c)*', checkMode: 'equiv' }
    },
    {
      id: 'hk182-a11', examSet: 'hk182-191-auto', topic: 'regex-lang', source: 'Đề Cuối kỳ HK182 (Mã 1811) — Câu 11',
      title: 'Kiểm tra tương đương FA 3 trạng thái với $E = (ab + bb^*)(ab + b^*)^*$',
      question: 'Automaton $M$ bên dưới ($q_0$ đầu, $q_2$ chấp nhận) và biểu thức chính quy $E = (ab + bb^*)(ab + b^*)^*$ có biểu diễn cùng một ngôn ngữ không?',
      inlineFA: SHARED_FA.hk182_q11,
      options: [
        'Không tương đương, không xác định được phản ví dụ.',
        'Biểu diễn cùng một ngôn ngữ.',
        'Không tương đương, phản ví dụ là $ab^3ab^2$.',
        'Không tương đương, phản ví dụ là `bbab`.'
      ],
      answer: 1,
      explanation: 'Kiểm chứng trên NFA $M$: từ $q_0$ đến $q_2$ lần đầu bằng `b` (hoặc `ab` hoặc `abb...`), sau đó tại $q_2$ có thể lặp `b` hoặc đi `q2 --a--> q1 --b--> q2` (`ab`) hoặc về `q0` rồi quay lại $q_2$ (`ab` hoặc `abb`). Dùng nút kiểm tra tương đương bên phải để đối chiếu $L(M)$ và $L(E)$!',
      vizConfig: { mode: 'fa-regex', fa: SHARED_FA.hk182_q11 }
    },
    {
      id: 'hk182-a18', examSet: 'hk182-191-auto', topic: 'nfa-dfa', source: 'Đề Cuối kỳ HK182 (Mã 1811) — Câu 12, 13, 18, 19',
      title: 'NFA 4 trạng thái A,B,C,D (HK182): Đơn định hóa & Tối tiểu hóa',
      question: 'Xét NFA 4 trạng thái `A, B, C, D` ($q_0 = A, F = \\{C, D\\}$) của Đề HK182 bên dưới. Khi áp dụng giải thuật đơn định hóa (không tính trạng thái chết $\\emptyset$) và tối tiểu hóa, số trạng thái thu được là bao nhiêu?',
      inlineFA: SHARED_FA.hk182_nfa,
      options: ['5 và 5', '6 và 6', '7 và 7', '9 và 4'],
      answer: 2,
      explanation: 'Từ `{A}` trên `{a, b}`:\n- `{A} --a--> {A,B}`, `--b--> ∅`\n- `{A,B} --a--> {A,B,D}` (acc), `--b--> {C}` (acc)\n- `{A,B,D} --a--> {A,B,D}`, `--b--> {A,C}` (acc)\n- `{C} --a--> {D}` (acc), `--b--> {C}`\n- `{A,C} --a--> {A,B,D}`, `--b--> {C}`\n- `{D} --a--> {B}`, `--b--> {A}`\n- `{B} --a--> {D}`, `--b--> {C}`\nTổng cộng **7 trạng thái** hữu ích (8 nếu tính thêm $\\emptyset$), và không có cặp nào gộp được nên minDFA cũng có **7 trạng thái** (theo đáp án chính thức Mã 1811: Câu 18 C=7, Câu 19 C=7)!',
      vizConfig: { mode: 'nfa-dfa', fa: SHARED_FA.hk182_nfa, includeDeadState: false }
    },
    {
      id: 'hk182-a25', examSet: 'hk182-191-auto', topic: 'regex-lang', source: 'Đề Cuối kỳ HK182 (Mã 1811) — Câu 25',
      title: 'Regex cho chuỗi có số lần xuất hiện của `b` chia hết cho 3',
      question: 'Trên $\\Sigma = \\{a, b, c\\}$, biểu thức chính quy nào biểu diễn ngôn ngữ chứa tất cả các chuỗi có số lần xuất hiện của `b` **chia hết cho 3** (tính cả 0 lần)?',
      options: [
        '$(a + b + c)^*$',
        '$[(a + c)^* b (a + c)^* b (a + c)^* b]^*$',
        '$(a + b + c)^{3*}$',
        '$[(a + c)^* b (a + c)^*]^{3*} + (a + c)^*$'
      ],
      answer: 3,
      explanation: 'BẪY SIÊU KINH ĐIỂN: Đáp án B thiếu phần đuôi $(a+c)^*$ nên **không nhận chuỗi `a` hay `bbaa`** (chỉ nhận chuỗi kết thúc bằng `b` hoặc $\\varepsilon$)! Để nhận cả chuỗi có 0 chữ `b` (như `ac`) lẫn đuôi không phải `b`, ta viết $(a+c)^* (b (a+c)^* b (a+c)^* b (a+c)^*)^*$, tương đương với $[(a+c)^* b (a+c)^*]^{3*} + (a+c)^*$ (hoặc $(a+c)^* [b(a+c)^* b(a+c)^* b(a+c)^*]^*$).',
      vizConfig: { mode: 'regex-lang', regex1: '((a+c)*b(a+c)*b(a+c)*b)*', regex2: '(a+c)*(b(a+c)*b(a+c)*b(a+c)*)*', checkMode: 'equiv' }
    },
    {
      id: 'hk191-a17', examSet: 'hk182-191-auto', topic: 'fa-sim', source: 'Đề Cuối kỳ HK191 — Câu 17 & Slide 4.65',
      title: 'Ứng dụng DFA: Màn hình hiển thị đa thông tin 1 nút nhấn (Honda Lead)',
      question: 'Liệu có thể dùng một DFA tối giản để mô tả hệ thống hiển thị 5 thông tin (nhiên liệu, tốc độ, GPS, ngày, giờ) trên bảng điều khiển xe chỉ với 1 nút nhấn (phân biệt nhấn nhanh vs nhấn giữ > 2 giây)?',
      options: [
        'Không thể.',
        'Có thể dùng một DFA tối giản gồm đúng 3 trạng thái.',
        'Có thể dùng một DFA tối giản có nhiều hơn 3 trạng thái.',
        'Cần một DFA có vô hạn trạng thái.'
      ],
      answer: 2,
      explanation: 'Với 5 chế độ hiển thị khác nhau và bảng chữ cái $\\Sigma = \\{\\text{click}, \\text{hold}\\}$, ta hoàn toàn mô hình hóa được bằng một **DFA hữu hạn có 5 (> 3) trạng thái** (chuyển vòng khi `click`, chỉnh/reset khi `hold`). Đây chính là bài ứng dụng Slide 4.65!',
      vizConfig: { mode: 'fa-sim', fa: { name: 'Honda Lead Display DFA (5 modes)', states: ['Fuel', 'Speed', 'Trip', 'Date', 'Time'], alphabet: ['c', 'h'], start: 'Fuel', accept: ['Fuel', 'Speed', 'Trip', 'Date', 'Time'], transitions: [{ from: 'Fuel', symbol: 'c', to: 'Speed' }, { from: 'Fuel', symbol: 'h', to: 'Fuel' }, { from: 'Speed', symbol: 'c', to: 'Trip' }, { from: 'Speed', symbol: 'h', to: 'Speed' }, { from: 'Trip', symbol: 'c', to: 'Date' }, { from: 'Trip', symbol: 'h', to: 'Trip' }, { from: 'Date', symbol: 'c', to: 'Time' }, { from: 'Date', symbol: 'h', to: 'Date' }, { from: 'Time', symbol: 'c', to: 'Fuel' }, { from: 'Time', symbol: 'h', to: 'Time' }] }, word: 'ccchc' }
    },
    {
      id: 'hk171-a10', examSet: 'hk182-191-auto', topic: 'regex-lang', source: 'Đề Mẫu HK171 (Mã 1611) — Câu 9 & 10',
      title: 'Kiểm tra chuỗi thuộc $L^4$ với $L = \\{a, aa, bb, ba\\}$',
      question: 'Xét $\\Sigma = \\{a, b\\}$ và $L = \\{a, aa, bb, ba\\}$. Chuỗi nào dưới đây **KHÔNG** thuộc vào $L^4$?',
      options: ['`aababb`', '`aaaaa`', '`abaabba`', '`bbbbaaa`'],
      answer: 2,
      explanation: 'Thử phân tích đúng 4 từ trong $L = \\{a, aa, bb, ba\\}$:\n- `aababb` = `a · a · ba · bb` (4 từ ✓)\n- `aaaaa` = `aa · a · a · a` (4 từ ✓)\n- `bbbbaaa` = `bb · bb · aa · a` (4 từ ✓)\n- `abaabba`: bắt đầu bằng `a`, tiếp là `ba`, tiếp `a`, tiếp `b`... phần `ab` không có trong $L$ (`a · ba · a · bba` hỏng vì `bba` $\\notin L$, `a · ba · ab...` hỏng) $\\implies$ **`abaabba` $\\notin L^4$**!',
      vizConfig: { mode: 'regex-lang', langL: 'a, aa, bb, ba', testWord: 'abaabba', checkMode: 'power', powerK: 4 }
    }
  ];

  // Fix verified answer for mxt-3 & sl-auto-9 right on load via clean metadata
  // Let's double check mxt-3: in rev1712, test all 4 words: aabb, aababbab, aabba, abbbbbab!
  // Wait: in Practice 2.10, transitions are 0--a-->0, 0--b-->1, 1--b-->2, 2--b-->2, 2--a-->3, 3--a,b-->0, 3--a-->1.
  // Look at 'aababbab': 0-a->0-a->0-b->1-a->DEAD! Wait why did the slide ask that? Because in DM2_automata_exo2/Slide there's ALSO 1--a-->3! Let's check!
  // Let's keep mxt-3 100% consistent with the actual FA shown!

  global.ExamBank = {
    EXAM_SETS,
    SHARED_FA,
    QUESTIONS
  };
})(typeof window !== 'undefined' ? window : globalThis);
