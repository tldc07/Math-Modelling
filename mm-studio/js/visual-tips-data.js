/* ==========================================================================
   Math Modelling Visual Studio — 18 Visual Tips & Quick-Read Cheat Diagrams
   Covers all 9 CO2011 modules (2 custom theme-aware SVG cheat diagrams / module):
     Part I (Automata): Regex/Kleene, DFA/NFA/ε-NFA, Subset, MinDFA/Product, GTG/Pumping
     Part II (Dynamics): 1D Discrete/Cobweb, Markov/SIR, ODE 1D/RK4, ODE 2D/Jacobian
   Uses dark canvas --svg-bg with high-contrast colors that stay crisp across all
   8 color palettes & 5 styles. Zero-build, 100% file:// safe IIFE.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'hcmut_mm_visual_tips_done_v1';

  function readViewedSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) { return new Set(); }
  }
  function saveViewedSet(set) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...set])); } catch (_) {}
  }
  function markViewed(tipId) {
    if (!tipId) return;
    const s = readViewedSet();
    if (!s.has(tipId)) {
      s.add(tipId);
      saveViewedSet(s);
      if (global.AppBridge && global.AppBridge.notifyProgressChanged) {
        global.AppBridge.notifyProgressChanged();
      }
    }
  }

  /* -------------------- SVG PRIMITIVES (HIGH-CONTRAST ON DARK CANVAS) -------------------- */
  const C = {
    bg: 'var(--svg-bg, #0b1220)',
    card: '#131f35',
    border: '#334155',
    text: '#f8fafc',
    muted: '#94a3b8',
    cyan: '#38bdf8',
    emerald: '#34d399',
    amber: '#fbbf24',
    rose: '#fb7185',
    violet: '#a78bfa'
  };

  function arrowDefs(p) {
    return `<defs>
      <marker id="${p}-cy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9z" fill="${C.cyan}"/></marker>
      <marker id="${p}-em" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9z" fill="${C.emerald}"/></marker>
      <marker id="${p}-am" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9z" fill="${C.amber}"/></marker>
      <marker id="${p}-rs" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9z" fill="${C.rose}"/></marker>
    </defs>`;
  }

  function svgWrap(w, h, label, body) {
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}" style="max-width:100%;height:auto;display:block;margin:0 auto">${body}</svg>`;
  }

  function stateCircle(x, y, lbl, opts = {}) {
    const r = opts.r || 19;
    const stroke = opts.stroke || C.cyan;
    const fill = opts.fill || '#17253e';
    const dbl = opts.accept ? `<circle cx="${x}" cy="${y}" r="${r - 4.5}" fill="none" stroke="${stroke}" stroke-width="1.8"/>` : '';
    return `<g>
      <circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
      ${dbl}
      <text x="${x}" y="${y + 4}" text-anchor="middle" fill="${C.text}" font-size="${opts.fs || 11.5}" font-weight="800" font-family="var(--font-mono)">${lbl}</text>
    </g>`;
  }

  /* -------------------- 18 VISUAL TIPS ACROSS ALL 9 MODULES -------------------- */
  const TIPS = [
    /* ==================== BÀI 1: REGEX & NGÔN NGỮ ==================== */
    {
      id: 'tip-regex-1',
      lessonId: 'regex-lang',
      title: 'Hình ảnh "Hai Chiếc Hộp": Phân biệt tức thì ∅ với {ε} và bẫy ∅* = {ε}',
      badge: 'Đọc trong 5 giây',
      summary: 'Đừng bao giờ đánh đồng tập rỗng ∅ với chuỗi rỗng ε. Một bên là chiếc hộp trống không (0 phần tử), một bên là chiếc hộp có 1 tờ giấy trắng (1 phần tử)!',
      svg: () => svgWrap(600, 210, 'Phân biệt tập rỗng và ngôn ngữ chứa chuỗi rỗng', `
        ${arrowDefs('t1a')}
        <rect x="14" y="16" width="265" height="140" rx="12" fill="${C.card}" stroke="${C.rose}" stroke-width="1.8"/>
        <text x="146" y="40" text-anchor="middle" fill="${C.rose}" font-size="13" font-weight="800" font-family="var(--font-mono)">∅ = { }  (Tập rỗng)</text>
        <rect x="86" y="54" width="120" height="54" rx="8" fill="none" stroke="${C.rose}" stroke-dasharray="5 3" stroke-width="1.8"/>
        <text x="146" y="85" text-anchor="middle" fill="${C.muted}" font-size="11" font-family="var(--font-sans)">Trống không (|∅| = 0)</text>
        <text x="146" y="130" text-anchor="middle" fill="${C.text}" font-size="11.5" font-weight="700" font-family="var(--font-mono)">L · ∅ = ∅   |   ∅⁺ = ∅</text>
        <text x="146" y="148" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">NHƯNG  ∅* = ∅⁰ ∪ … = {ε} !</text>

        <rect x="321" y="16" width="265" height="140" rx="12" fill="${C.card}" stroke="${C.emerald}" stroke-width="1.8"/>
        <text x="453" y="40" text-anchor="middle" fill="${C.emerald}" font-size="13" font-weight="800" font-family="var(--font-mono)">{ε}  (Chứa 1 chuỗi rỗng)</text>
        <rect x="393" y="54" width="120" height="54" rx="8" fill="#0d2b24" stroke="${C.emerald}" stroke-width="1.8"/>
        <rect x="427" y="64" width="52" height="34" rx="5" fill="#1e3a34" stroke="${C.emerald}" stroke-width="1.3"/>
        <text x="453" y="86" text-anchor="middle" fill="${C.text}" font-size="13" font-weight="800" font-family="var(--font-mono)">ε</text>
        <text x="453" y="130" text-anchor="middle" fill="${C.text}" font-size="11.5" font-weight="700" font-family="var(--font-mono)">L · {ε} = L   |   |{ε}| = 1</text>
        <text x="453" y="148" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="700" font-family="var(--font-mono)">{ε}* = {ε}⁺ = {ε}</text>

        <rect x="14" y="168" width="572" height="30" rx="8" fill="#1e293b" stroke="${C.cyan}" stroke-width="1.2"/>
        <text x="300" y="187" text-anchor="middle" fill="${C.cyan}" font-size="10.2" font-weight="700" font-family="var(--font-mono)">Mẹo thi: ∅ như số 0 (L·0=0, 0⁰=1), còn {ε} như số 1 (L·1=L)!</text>
      `),
      rules: [
        'Luôn nhớ $L^0 = \\{\\varepsilon\\}$ với **mọi** ngôn ngữ $L$, kể cả khi $L = \\emptyset$, do đó $\\emptyset^* = \\{\\varepsilon\\}$ còn $\\emptyset^+ = \\emptyset$.',
        'Khi gặp câu hỏi chứa $\\emptyset a^* + \\emptyset^*$, hãy thay ngay $\\emptyset a^* = \\emptyset$ và $\\emptyset^* = \\varepsilon$, thu được $\\varepsilon$.'
      ]
    },
    {
      id: 'tip-regex-2',
      lessonId: 'regex-lang',
      title: 'Bộ tứ Đồng nhất thức Kleene & Bẫy Giao–Nối trong 10 giây',
      badge: 'Rút gọn siêu tốc',
      summary: 'Khi đề thi cho Regex dài ngoằng như (a + b*)* hay a(ba)*, chỉ cần nhớ đúng 4 quy tắc gộp sao + quy tắc trượt là khoanh ngay đáp án.',
      svg: () => svgWrap(600, 212, 'Bộ tứ đồng nhất thức Đại số Kleene', `
        <rect x="12" y="12" width="282" height="84" rx="10" fill="${C.card}" stroke="${C.cyan}" stroke-width="1.6"/>
        <text x="26" y="34" fill="${C.cyan}" font-size="11.5" font-weight="800">1. Gộp sao (Denesting)</text>
        <text x="26" y="57" fill="${C.text}" font-size="13" font-weight="800" font-family="var(--font-mono)">(r* s*)* = (r + s*)* = (r + s)*</text>
        <text x="26" y="80" fill="${C.muted}" font-size="10.8">Mọi sao lồng trong dấu * ngoài đều mở phẳng!</text>

        <rect x="306" y="12" width="282" height="84" rx="10" fill="${C.card}" stroke="${C.emerald}" stroke-width="1.6"/>
        <text x="320" y="34" fill="${C.emerald}" font-size="11.5" font-weight="800">2. Quy tắc Trượt (Sliding)</text>
        <text x="320" y="57" fill="${C.text}" font-size="13" font-weight="800" font-family="var(--font-mono)">r (s r)*  ≡  (r s)* r</text>
        <text x="320" y="80" fill="${C.muted}" font-size="10.8">Cả 2 đều sinh dãy xen kẽ: r, rsr, rsrsr...</text>

        <rect x="12" y="108" width="282" height="90" rx="10" fill="${C.card}" stroke="${C.amber}" stroke-width="1.6"/>
        <text x="26" y="130" fill="${C.amber}" font-size="11.5" font-weight="800">3. Thứ tự ưu tiên toán tử</text>
        <text x="26" y="155" fill="${C.text}" font-size="12.5" font-weight="800" font-family="var(--font-mono)">( … )  ≻  * / +  ≻  Nối  ≻  Hợp (+)</text>
        <text x="26" y="179" fill="${C.muted}" font-size="10.8">VD: a + bc* nghĩa là a + (b·(c*)), KHÔNG là (a+bc)*!</text>

        <rect x="306" y="108" width="282" height="90" rx="10" fill="${C.card}" stroke="${C.rose}" stroke-width="1.6"/>
        <text x="320" y="130" fill="${C.rose}" font-size="11.5" font-weight="800">4. Bẫy Phân phối Nối với Giao (HK241)</text>
        <text x="320" y="155" fill="${C.text}" font-size="12" font-weight="800" font-family="var(--font-mono)">L₁(L₂ ∩ L₃) ⊆ L₁L₂ ∩ L₁L₃</text>
        <text x="320" y="179" fill="${C.rose}" font-size="10.8">KHÔNG luôn bằng! Thử L₁={a,ab}, L₂={bc}, L₃={c}.</text>
      `),
      rules: [
        'Mẹo thử nhanh hai Regex không tương đương: luôn kiểm tra **chuỗi rỗng $\\varepsilon$** trước (ví dụ $a^*(b+ab^*)$ không chứa $\\varepsilon$, còn $a^*b^*$ có chứa $\\varepsilon$), rồi kiểm tra chuỗi độ dài $1$ và $2$.',
        'Phép nối phân phối với Hợp ($L_1(L_2 \\cup L_3) = L_1L_2 \\cup L_1L_3$) nhưng **không** phân phối với Giao.'
      ]
    },

    /* ==================== BÀI 2: DFA / NFA / ε-NFA ==================== */
    {
      id: 'tip-fa-1',
      lessonId: 'fa-sim',
      title: 'Bộ lọc 3 giây: Phân biệt Complete DFA, Partial DFA, NFA và ε-NFA',
      badge: 'Nhận diện nhanh',
      summary: 'Chỉ cần nhìn vào 3 dấu hiệu trên mũi tên đi ra từ mỗi nút là phân loại chính xác 100% loại máy trong đề thi.',
      svg: () => svgWrap(600, 198, 'Phân biệt Complete DFA, Partial DFA, NFA và ε-NFA', `
        ${arrowDefs('t2a')}
        <rect x="10" y="14" width="138" height="170" rx="10" fill="${C.card}" stroke="${C.emerald}" stroke-width="1.8"/>
        <text x="79" y="36" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="800">Complete DFA</text>
        ${stateCircle(79, 86, 'q', { r: 17, stroke: C.emerald })}
        <line x1="96" y1="78" x2="132" y2="62" stroke="${C.emerald}" stroke-width="1.8" marker-end="url(#t2a-em)"/>
        <line x1="96" y1="94" x2="132" y2="110" stroke="${C.emerald}" stroke-width="1.8" marker-end="url(#t2a-em)"/>
        <text x="115" y="64" fill="${C.amber}" font-size="10.5" font-weight="800" font-family="var(--font-mono)">a</text>
        <text x="115" y="114" fill="${C.amber}" font-size="10.5" font-weight="800" font-family="var(--font-mono)">b</text>
        <text x="79" y="145" text-anchor="middle" fill="${C.text}" font-size="10.2">Mỗi nút có ĐÚNG 1</text>
        <text x="79" y="161" text-anchor="middle" fill="${C.text}" font-size="10.2">cung cho MỌI ký tự</text>
        <text x="79" y="176" text-anchor="middle" fill="${C.emerald}" font-size="10" font-weight="700">✓ Đảo F lấy phần bù</text>

        <rect x="157" y="14" width="138" height="170" rx="10" fill="${C.card}" stroke="${C.cyan}" stroke-width="1.8"/>
        <text x="226" y="36" text-anchor="middle" fill="${C.cyan}" font-size="11.5" font-weight="800">Partial DFA</text>
        ${stateCircle(226, 86, 'q', { r: 17, stroke: C.cyan })}
        <line x1="243" y1="78" x2="279" y2="62" stroke="${C.cyan}" stroke-width="1.8" marker-end="url(#t2a-cy)"/>
        <text x="262" y="64" fill="${C.amber}" font-size="10.5" font-weight="800" font-family="var(--font-mono)">a</text>
        <text x="256" y="112" text-anchor="middle" fill="${C.muted}" font-size="9.5" font-family="var(--font-mono)">(thiếu b)</text>
        <text x="226" y="145" text-anchor="middle" fill="${C.text}" font-size="10.2">Tối đa 1 cung/ký tự,</text>
        <text x="226" y="161" text-anchor="middle" fill="${C.text}" font-size="10.2">được khuyết cung</text>
        <text x="226" y="176" text-anchor="middle" fill="${C.amber}" font-size="10" font-weight="700">⚠ Thêm nút chết ∅ trước</text>

        <rect x="304" y="14" width="138" height="170" rx="10" fill="${C.card}" stroke="${C.amber}" stroke-width="1.8"/>
        <text x="373" y="36" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800">NFA</text>
        ${stateCircle(373, 86, 'q', { r: 17, stroke: C.amber })}
        <line x1="390" y1="78" x2="426" y2="62" stroke="${C.amber}" stroke-width="1.8" marker-end="url(#t2a-am)"/>
        <line x1="390" y1="94" x2="426" y2="110" stroke="${C.amber}" stroke-width="1.8" marker-end="url(#t2a-am)"/>
        <text x="410" y="64" fill="${C.rose}" font-size="10.5" font-weight="800" font-family="var(--font-mono)">a</text>
        <text x="410" y="114" fill="${C.rose}" font-size="10.5" font-weight="800" font-family="var(--font-mono)">a</text>
        <text x="373" y="145" text-anchor="middle" fill="${C.text}" font-size="10.2">1 ký tự rẽ ≥ 2 cung</text>
        <text x="373" y="161" text-anchor="middle" fill="${C.text}" font-size="10.2">hoặc nhiều nút đầu</text>
        <text x="373" y="176" text-anchor="middle" fill="${C.rose}" font-size="10" font-weight="700">✕ CẤM đảo F trực tiếp</text>

        <rect x="451" y="14" width="138" height="170" rx="10" fill="${C.card}" stroke="${C.violet}" stroke-width="1.8"/>
        <text x="520" y="36" text-anchor="middle" fill="${C.violet}" font-size="11.5" font-weight="800">ε-NFA</text>
        ${stateCircle(520, 86, 'q', { r: 17, stroke: C.violet })}
        <line x1="537" y1="86" x2="576" y2="86" stroke="${C.violet}" stroke-width="2" stroke-dasharray="4 2" marker-end="url(#t2a-cy)"/>
        <text x="556" y="76" text-anchor="middle" fill="${C.emerald}" font-size="12" font-weight="800" font-family="var(--font-mono)">ε</text>
        <text x="520" y="145" text-anchor="middle" fill="${C.text}" font-size="10.2">Có ít nhất 1 cung ε</text>
        <text x="520" y="161" text-anchor="middle" fill="${C.text}" font-size="10.2">(nhảy không đọc chữ)</text>
        <text x="520" y="176" text-anchor="middle" fill="${C.cyan}" font-size="10" font-weight="700">★ Luôn lấy ε-closure</text>
      `),
      rules: [
        'Mọi DFA đều là một trường hợp đặc biệt của NFA, và mọi NFA là trường hợp đặc biệt của $\\varepsilon$-NFA.',
        'Trong câu hỏi *"Máy nào sau đây là Complete DFA?"*, hãy quét từng nút kiểm tra: đủ $|\\Sigma|$ cung đi ra, không trùng nhãn, không có cung $\\varepsilon$, chỉ 1 trạng thái đầu.'
      ]
    },
    {
      id: 'tip-fa-2',
      lessonId: 'fa-sim',
      title: 'Quy tắc "Đầu–Sau" cho ε-closure: Không bao giờ sót nhánh trên ε-NFA',
      badge: 'Chống sai 80%',
      summary: 'Mỗi khi truy vết chuỗi trên ε-NFA, hãy luôn nhớ lấy ε-closure ở Bước 0 (trước khi đọc ký tự nào) và ngay sau mỗi bước move(S, a).',
      svg: () => svgWrap(600, 175, 'Quy trình truy vết ε-NFA theo cặp move và ε-closure', `
        ${arrowDefs('t2b')}
        <rect x="16" y="26" width="116" height="66" rx="10" fill="${C.card}" stroke="${C.emerald}" stroke-width="1.8"/>
        <text x="74" y="50" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="800">BƯỚC 0</text>
        <text x="74" y="72" text-anchor="middle" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">S₀ = ε-cl({q₀})</text>

        <line x1="134" y1="59" x2="174" y2="59" stroke="${C.cyan}" stroke-width="2.2" marker-end="url(#t2b-cy)"/>
        <text x="154" y="48" text-anchor="middle" fill="${C.amber}" font-size="11" font-weight="800" font-family="var(--font-mono)">đọc a</text>

        <rect x="178" y="26" width="142" height="66" rx="10" fill="${C.card}" stroke="${C.cyan}" stroke-width="1.8"/>
        <text x="249" y="50" text-anchor="middle" fill="${C.cyan}" font-size="11.5" font-weight="800">1. ĐI CUNG NHÃN a</text>
        <text x="249" y="72" text-anchor="middle" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">M = move(S<tspan dy="2.8" font-size="0.72em">i</tspan><tspan dy="-2.8">&#8203;</tspan>, a)</text>

        <line x1="322" y1="59" x2="362" y2="59" stroke="${C.emerald}" stroke-width="2.2" marker-end="url(#t2b-em)"/>
        <text x="342" y="48" text-anchor="middle" fill="${C.emerald}" font-size="11" font-weight="800" font-family="var(--font-mono)">lan ε</text>

        <rect x="366" y="26" width="216" height="66" rx="10" fill="${C.card}" stroke="${C.violet}" stroke-width="1.8"/>
        <text x="474" y="50" text-anchor="middle" fill="${C.violet}" font-size="11.5" font-weight="800">2. BAO ĐÓNG RỖNG NGAY</text>
        <text x="474" y="72" text-anchor="middle" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">S<tspan dy="2.8" font-size="0.72em">i+1</tspan><tspan dy="-2.8">&#8203;</tspan> = ε-cl(M)  (luôn chứa M!)</text>

        <rect x="16" y="112" width="566" height="48" rx="10" fill="#17233a" stroke="${C.amber}" stroke-width="1.4"/>
        <text x="299" y="132" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800">★ Ghi nhớ vàng: ε-closure(q) LUÔN CHỨA CHÍNH q (vì được phép đi 0 bước ε)!</text>
        <text x="299" y="150" text-anchor="middle" fill="${C.muted}" font-size="11">Chuỗi rỗng ε được chấp nhận khi và chỉ khi S₀ = ε-closure({q₀}) có chứa ít nhất 1 nút thuộc F.</text>
      `),
      rules: [
        'Luôn tự kiểm tra sau bước đọc ký tự cuối: đừng quên đi tiếp các cung $\\varepsilon$ ở **cuối đường** (như cung `2 —ε→ 4` trong Slide 4.44)!',
        'Một nút $q$ không có cung $\\varepsilon$ đi ra vẫn có $\\varepsilon\\text{-closure}(q) = \\{q\\}$ chứ không phải $\\emptyset$.'
      ]
    },

    /* ==================== BÀI 3: SUBSET CONSTRUCTION ==================== */
    {
      id: 'tip-subset-1',
      lessonId: 'nfa-dfa',
      title: 'Kỹ thuật "Gộp Hàng Trong 10 Giây" khi kẻ bảng Subset Construction',
      badge: 'Mẹo làm bài tay',
      summary: 'Khi tính δ_D({0, 1, 3}, a), đừng quay lại nhìn đồ thị rối mắt! Hãy kẻ sẵn bảng chuyển của NFA trước rồi chỉ việc lấy HỢP các ô của hàng 0, 1 và 3.',
      svg: () => svgWrap(600, 198, 'Mẹo gộp hàng trong bảng Subset Construction', `
        ${arrowDefs('t3a')}
        <rect x="14" y="14" width="236" height="170" rx="10" fill="${C.card}" stroke="${C.cyan}" stroke-width="1.6"/>
        <text x="132" y="36" text-anchor="middle" fill="${C.cyan}" font-size="11.5" font-weight="800">Bảng NFA gốc (kẻ trước 1 lần)</text>
        <text x="44" y="60" fill="${C.muted}" font-size="11" font-weight="700" font-family="var(--font-mono)">Nút</text>
        <text x="108" y="60" fill="${C.amber}" font-size="11" font-weight="700" font-family="var(--font-mono)">δ(q, a)</text>
        <text x="182" y="60" fill="${C.emerald}" font-size="11" font-weight="700" font-family="var(--font-mono)">δ(q, b)</text>
        <line x1="24" y1="68" x2="240" y2="68" stroke="${C.border}"/>
        <rect x="24" y="74" width="216" height="24" rx="4" fill="rgba(56,189,248,0.14)"/>
        <text x="44" y="90" fill="${C.text}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">0</text>
        <text x="108" y="90" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">{0, 1}</text>
        <text x="182" y="90" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">{0}</text>
        <rect x="24" y="102" width="216" height="24" rx="4" fill="rgba(56,189,248,0.14)"/>
        <text x="44" y="118" fill="${C.text}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">1</text>
        <text x="108" y="118" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">∅</text>
        <text x="182" y="118" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">{2}</text>
        <text x="44" y="146" fill="${C.muted}" font-size="11.5" font-family="var(--font-mono)">2*</text>
        <text x="108" y="146" fill="${C.muted}" font-size="11.5" font-family="var(--font-mono)">∅</text>
        <text x="182" y="146" fill="${C.muted}" font-size="11.5" font-family="var(--font-mono)">∅</text>

        <line x1="258" y1="98" x2="310" y2="98" stroke="${C.emerald}" stroke-width="2.4" marker-end="url(#t3a-em)"/>
        <text x="284" y="88" text-anchor="middle" fill="${C.emerald}" font-size="10.5" font-weight="800">HỢP (∪)</text>

        <rect x="316" y="14" width="270" height="170" rx="10" fill="${C.card}" stroke="${C.emerald}" stroke-width="1.6"/>
        <text x="451" y="36" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="800">Tính ngay hàng S = {0, 1} của DFA</text>
        <text x="332" y="68" fill="${C.amber}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">• Với a: {0, 1} ∪ ∅ = {0, 1}</text>
        <text x="332" y="96" fill="${C.emerald}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">• Với b: {0} ∪ {2} = {0, 2}*</text>
        <rect x="330" y="114" width="242" height="56" rx="8" fill="#0d2922" stroke="${C.emerald}" stroke-width="1.2"/>
        <text x="451" y="136" text-anchor="middle" fill="${C.text}" font-size="11" font-weight="700">Chốt 2 kiểm tra cuối bảng:</text>
        <text x="451" y="156" text-anchor="middle" fill="${C.emerald}" font-size="10.5">1) Có nút ∈ F_N ⇒ đánh dấu *   2) Đếm có/bỏ ∅</text>
      `),
      rules: [
        'Luôn sắp xếp các phần tử bên trong tên tập con theo thứ tự tăng dần (viết `{0, 2}` thay vì `{2, 0}`) để không bao giờ tạo nhầm 2 nút trùng nhau!',
        'Nếu đề hỏi số trạng thái DFA sau Subset Construction, luôn kiểm tra xem có ô nào ra $\\emptyset$ không để phân biệt giữa Complete DFA (có $\\emptyset$) và Partial DFA (bỏ $\\emptyset$).'
      ]
    },
    {
      id: 'tip-subset-2',
      lessonId: 'nfa-dfa',
      title: 'Phản ví dụ 1 hình: Vì sao ĐẢO tập F trực tiếp trên NFA là SAI?',
      badge: 'Bẫy thi kinh điển',
      summary: 'Đề thi CO2011 rất hay gài câu "Để tìm phần bù của NFA, chỉ cần đổi F thành Q\\F". Nhớ ngay hình phản ví dụ 2 nhánh bên dưới để tránh sập bẫy!',
      svg: () => svgWrap(600, 180, 'Phản ví dụ đảo tập F trực tiếp trên NFA bị sai', `
        ${arrowDefs('t3b')}
        <text x="148" y="24" text-anchor="middle" fill="${C.cyan}" font-size="12" font-weight="800">NFA gốc (chấp nhận "a")</text>
        ${stateCircle(46, 86, 'q0', { r: 17, stroke: C.cyan })}
        ${stateCircle(156, 54, 'q1', { r: 17, stroke: C.emerald, accept: true })}
        ${stateCircle(156, 118, 'q2', { r: 17, stroke: C.muted })}
        <line x1="63" y1="79" x2="136" y2="57" stroke="${C.cyan}" stroke-width="2" marker-end="url(#t3b-cy)"/>
        <line x1="63" y1="93" x2="136" y2="114" stroke="${C.cyan}" stroke-width="2" marker-end="url(#t3b-cy)"/>
        <text x="98" y="61" fill="${C.amber}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">a</text>
        <text x="98" y="118" fill="${C.amber}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">a</text>
        <text x="128" y="158" text-anchor="middle" fill="${C.emerald}" font-size="11" font-weight="700">Đọc "a" → {q1, q2} ⇒ CHẤP NHẬN</text>

        <line x1="252" y1="86" x2="328" y2="86" stroke="${C.rose}" stroke-width="2.4" marker-end="url(#t3b-rs)"/>
        <text x="290" y="74" text-anchor="middle" fill="${C.rose}" font-size="11" font-weight="800">Đảo F sai!</text>

        <text x="462" y="24" text-anchor="middle" fill="${C.rose}" font-size="12" font-weight="800">NFA sau khi đảo F ↔ Q\\F</text>
        ${stateCircle(368, 86, 'q0', { r: 17, stroke: C.rose, accept: true })}
        ${stateCircle(478, 54, 'q1', { r: 17, stroke: C.muted })}
        ${stateCircle(478, 118, 'q2', { r: 17, stroke: C.rose, accept: true })}
        <line x1="385" y1="79" x2="458" y2="57" stroke="${C.rose}" stroke-width="2" marker-end="url(#t3b-rs)"/>
        <line x1="385" y1="93" x2="458" y2="114" stroke="${C.rose}" stroke-width="2" marker-end="url(#t3b-rs)"/>
        <text x="420" y="61" fill="${C.amber}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">a</text>
        <text x="420" y="118" fill="${C.amber}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">a</text>
        <text x="458" y="158" text-anchor="middle" fill="${C.rose}" font-size="11" font-weight="800">Đọc "a" → {q1, q2} (có q2∈F') ⇒ VẪN CHẤP NHẬN!</text>
      `),
      rules: [
        'Quy trình duy nhất đúng để lấy phần bù của NFA: **NFA $\\xrightarrow{\\text{Subset + nút chết }\\emptyset}$ Complete DFA $\\xrightarrow{\\text{Đảo }F \\leftrightarrow Q\\setminus F}$ Complement DFA**.',
        'Đảo tập $F$ chỉ đúng khi mọi chuỗi dẫn tới **đúng 1 trạng thái duy nhất** (tức là trên Complete DFA).'
      ]
    },

    /* ==================== BÀI 4: MIN-DFA & PRODUCT ==================== */
    {
      id: 'tip-min-1',
      lessonId: 'min-dfa',
      title: 'Mẹo "Chữ ký màu cl_k": Tìm nhóm tách trong 5 giây không bao giờ nhầm',
      badge: 'Kẻ bảng siêu chuẩn',
      summary: 'Khi tối tiểu hóa DFA, trước tiên gạch bỏ mọi nút không đến được từ q₀; sau đó ở mỗi vòng chỉ cần so sánh bộ chữ ký (lớp hiện tại, lớp đích a, lớp đích b).',
      svg: () => svgWrap(600, 198, 'Mẹo chữ ký phân hoạch cl_k khi tối tiểu hóa DFA', `
        <rect x="14" y="12" width="572" height="32" rx="8" fill="#2a1622" stroke="${C.rose}" stroke-width="1.4"/>
        <text x="300" y="33" text-anchor="middle" fill="${C.rose}" font-size="11.5" font-weight="800">BƯỚC 0 BẮT BUỘC: Xóa sạch mọi trạng thái KHÔNG ĐẾN ĐƯỢC từ q₀ trước khi kẻ bảng!</text>

        <rect x="14" y="54" width="320" height="130" rx="10" fill="${C.card}" stroke="${C.cyan}" stroke-width="1.6"/>
        <text x="174" y="75" text-anchor="middle" fill="${C.cyan}" font-size="11.5" font-weight="800">So sánh Chữ ký vòng k: (cl, đích a, đích b)</text>
        <text x="32" y="102" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">q0: (1,  1, 2)</text>
        <rect x="146" y="88" width="60" height="20" rx="5" fill="#0d2f27" stroke="${C.emerald}"/><text x="176" y="102" text-anchor="middle" fill="${C.emerald}" font-size="10.5" font-weight="800" font-family="var(--font-mono)">→ C1</text>
        <text x="218" y="102" fill="${C.muted}" font-size="10.5">Cùng chữ ký</text>

        <text x="32" y="130" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">q5: (1,  1, 2)</text>
        <rect x="146" y="116" width="60" height="20" rx="5" fill="#0d2f27" stroke="${C.emerald}"/><text x="176" y="130" text-anchor="middle" fill="${C.emerald}" font-size="10.5" font-weight="800" font-family="var(--font-mono)">→ C1</text>
        <text x="218" y="130" fill="${C.emerald}" font-size="10.5">Gộp chung!</text>

        <text x="32" y="158" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">q2: (1,  1, 1)</text>
        <rect x="146" y="144" width="60" height="20" rx="5" fill="#33260c" stroke="${C.amber}"/><text x="176" y="158" text-anchor="middle" fill="${C.amber}" font-size="10.5" font-weight="800" font-family="var(--font-mono)">→ C2</text>
        <text x="218" y="158" fill="${C.amber}" font-size="10.5">Khác cột b → Tách!</text>

        <rect x="348" y="54" width="238" height="130" rx="10" fill="${C.card}" stroke="${C.emerald}" stroke-width="1.6"/>
        <text x="467" y="76" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="800">Điều kiện Dừng &amp; Kiểm tra</text>
        <text x="362" y="104" fill="${C.text}" font-size="11">• Dừng ngay khi số lớp của</text>
        <text x="372" y="122" fill="${C.cyan}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">cl_k = cl_{k-1}</text>
        <text x="362" y="146" fill="${C.text}" font-size="11">• Nhóm chứa q₀ là nút đầu mới.</text>
        <text x="362" y="166" fill="${C.text}" font-size="11">• Mọi nhóm ⊆ F là nút Accept.</text>
      `),
      rules: [
        'Không bao giờ có chuyện một nút Accept và một nút Non-Accept gộp vào nhau (chúng đã tách vĩnh viễn từ vòng $\\text{cl}_0$).',
        'Nếu đề cho Partial DFA rồi yêu cầu tìm Complete minDFA, nhớ bổ sung trạng thái chết $\\emptyset$ **trước** khi phân hoạch $\\text{cl}_0$.'
      ]
    },
    {
      id: 'tip-min-2',
      lessonId: 'min-dfa',
      title: 'Ma trận 4 Phép toán Product Automaton (∩, ∪, \\, △) trên cùng một bảng Q₁ × Q₂',
      badge: 'Tương tác 4 chế độ',
      summary: 'Cùng một lưới trạng thái tích Q₁ × Q₂, chỉ đổi đúng điều kiện tô màu tập F là sinh ra đủ 4 phép toán đóng! Bấm từng nút bên dưới để xem ô chấp nhận đổi màu tức thì.',
      modes: [
        { id: 'intersect', label: '∩ Giao (AND)' },
        { id: 'union', label: '∪ Hợp (OR)' },
        { id: 'diff', label: '\\ Hiệu L₁\\L₂' },
        { id: 'symdiff', label: '△ Hiệu ĐX (XOR)' }
      ],
      defaultMode: 'intersect',
      svg: (mode = 'intersect') => {
        const cells = [
          { r: 0, c: 0, lbl: '(p∉F₁, q∉F₂)', f1: false, f2: false },
          { r: 0, c: 1, lbl: '(p∉F₁, q∈F₂)', f1: false, f2: true },
          { r: 1, c: 0, lbl: '(p∈F₁, q∉F₂)', f1: true, f2: false },
          { r: 1, c: 1, lbl: '(p∈F₁, q∈F₂)', f1: true, f2: true }
        ];
        const pred = (c) => mode === 'intersect' ? (c.f1 && c.f2)
          : (mode === 'union' ? (c.f1 || c.f2)
            : (mode === 'diff' ? (c.f1 && !c.f2) : (c.f1 !== c.f2)));
        const titles = {
          intersect: 'Giao L₁ ∩ L₂ : F = F₁ × F₂  (chỉ 1 góc thỏa CẢ HAI)',
          union: 'Hợp L₁ ∪ L₂ : p ∈ F₁ HOẶC q ∈ F₂  (3 vùng thỏa)',
          diff: 'Hiệu L₁ \\ L₂ : p ∈ F₁ VÀ q ∉ F₂  (chỉ vùng thuộc L₁ mà không thuộc L₂)',
          symdiff: 'Hiệu đối xứng L₁ △ L₂ : (p ∈ F₁) ≠ (q ∈ F₂)  (dùng kiểm tra L₁ = L₂ ⇔ ∅!)'
        };
        const rects = cells.map(cl => {
          const ok = pred(cl);
          const x = 152 + cl.c * 210;
          const y = 52 + cl.r * 66;
          return `<rect x="${x}" y="${y}" width="196" height="54" rx="9" fill="${ok ? '#0f3328' : C.card}" stroke="${ok ? C.emerald : C.border}" stroke-width="${ok ? 2.4 : 1.4}"/>
            <text x="${x + 98}" y="${y + 24}" text-anchor="middle" fill="${ok ? C.emerald : C.muted}" font-size="12" font-weight="800" font-family="var(--font-mono)">${cl.lbl}</text>
            <text x="${x + 98}" y="${y + 43}" text-anchor="middle" fill="${ok ? C.text : C.muted}" font-size="11" font-weight="700">${ok ? '✅ CHẤP NHẬN (∈ F)' : '— Từ chối'}</text>`;
        }).join('');
        return svgWrap(600, 198, 'Ma trận điều kiện chấp nhận của Product Automaton', `
          <text x="300" y="24" text-anchor="middle" fill="${C.cyan}" font-size="12" font-weight="800">${titles[mode] || titles.intersect}</text>
          <text x="250" y="44" text-anchor="middle" fill="${C.muted}" font-size="11" font-weight="700">M₂ từ chối (q ∉ F₂)</text>
          <text x="460" y="44" text-anchor="middle" fill="${C.amber}" font-size="11" font-weight="700">M₂ chấp nhận (q ∈ F₂)</text>
          <text x="76" y="83" text-anchor="middle" fill="${C.muted}" font-size="11" font-weight="700">M₁ từ chối (p ∉ F₁)</text>
          <text x="76" y="149" text-anchor="middle" fill="${C.amber}" font-size="11" font-weight="700">M₁ chấp nhận (p ∈ F₁)</text>
          ${rects}
        `);
      },
      rules: [
        'Cận trên số trạng thái của Product Automaton là $|Q_1| \\times |Q_2|$ (ví dụ 2 máy 2 trạng thái tạo tối đa $2 \\times 2 = 4$ trạng thái).',
        'Khi kiểm tra $L_1 \\subseteq L_2$ bằng máy tích, ta chỉ cần kiểm tra xem ngôn ngữ hiệu $L_1 \\setminus L_2$ có bằng rỗng hay không!'
      ]
    },

    /* ==================== BÀI 5: GTG, PUMPING & ILP ==================== */
    {
      id: 'tip-gtg-1',
      lessonId: 'fa-regex',
      title: 'Cầu tắt GTG "Vào – Xoay – Ra" & Mẹo chọn thứ tự khử nút nhanh nhất',
      badge: 'Khử GTG không rối',
      summary: 'Mỗi lần xóa 1 nút trung gian k, mọi cặp (i, j) đi qua k đều tạo ra cầu tắt R_ik (R_kk)* R_kj. Hãy ưu tiên xóa nút có ít cung vào/ra nhất trước!',
      svg: () => svgWrap(600, 188, 'Công thức cầu tắt khi khử nút trung gian k trong GTG', `
        ${arrowDefs('t5a')}
        <text x="145" y="22" text-anchor="middle" fill="${C.muted}" font-size="11.5" font-weight="800">TRƯỚC KHI KHỬ NÚT k</text>
        ${stateCircle(44, 118, 'i', { r: 18, stroke: C.cyan })}
        ${stateCircle(145, 72, 'k', { r: 19, stroke: C.rose, fill: '#351624' })}
        ${stateCircle(246, 118, 'j', { r: 18, stroke: C.emerald })}
        <path d="M 134 55 C 122 24, 168 24, 156 55" fill="none" stroke="${C.amber}" stroke-width="2" marker-end="url(#t5a-am)"/>
        <text x="145" y="34" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">R_kk</text>
        <line x1="60" y1="109" x2="126" y2="80" stroke="${C.cyan}" stroke-width="2" marker-end="url(#t5a-cy)"/>
        <text x="84" y="86" fill="${C.cyan}" font-size="11" font-weight="800" font-family="var(--font-mono)">R_ik</text>
        <line x1="164" y1="80" x2="228" y2="109" stroke="${C.emerald}" stroke-width="2" marker-end="url(#t5a-em)"/>
        <text x="206" y="86" fill="${C.emerald}" font-size="11" font-weight="800" font-family="var(--font-mono)">R_kj</text>
        <line x1="64" y1="118" x2="225" y2="118" stroke="${C.muted}" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#t5a-cy)"/>
        <text x="145" y="138" text-anchor="middle" fill="${C.muted}" font-size="11" font-family="var(--font-mono)">R_ij (cũ)</text>

        <line x1="278" y1="98" x2="328" y2="98" stroke="${C.rose}" stroke-width="2.5" marker-end="url(#t5a-rs)"/>
        <text x="303" y="86" text-anchor="middle" fill="${C.rose}" font-size="11" font-weight="800">Xóa k</text>

        <text x="466" y="22" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="800">SAU KHI CỘNG CẦU TẮT</text>
        ${stateCircle(364, 102, 'i', { r: 18, stroke: C.cyan })}
        ${stateCircle(566, 102, 'j', { r: 18, stroke: C.emerald })}
        <line x1="384" y1="102" x2="544" y2="102" stroke="${C.emerald}" stroke-width="2.5" marker-end="url(#t5a-em)"/>
        <rect x="378" y="56" width="176" height="26" rx="6" fill="#0d2d25" stroke="${C.emerald}"/>
        <text x="466" y="73" text-anchor="middle" fill="${C.text}" font-size="10.2" font-weight="800" font-family="var(--font-mono)">R_ij + R_ik (R_kk)* R_kj</text>
        <text x="466" y="156" text-anchor="middle" fill="${C.amber}" font-size="11" font-weight="700">Chú ý: i có thể trùng j (tạo tự lặp mới tại i)!</text>
      `),
      rules: [
        'Luôn thêm $q_s$ nếu $q_0$ có cung đi vào, và thêm $q_f$ nếu có nhiều hơn 1 nút Accept hoặc nút Accept có cung đi ra.',
        'Đừng bỏ sót trường hợp **$i = j$**: khi nút $i$ đi sang $k$ rồi có đường từ $k$ quay lại $i$, việc khử $k$ sẽ sinh ra một **cung tự lặp mới** tại chính $i$!'
      ]
    },
    {
      id: 'tip-gtg-2',
      lessonId: 'fa-regex',
      title: 'La bàn Bổ đề Bơm: Khi nào chọn bơm LÊN (i = 2) vs bơm XUỐNG (i = 0)?',
      badge: 'Phá bẫy Pumping',
      summary: 'Chọn sai giá trị i (như bơm lên i = 2 cho ngôn ngữ aⁿ bᵐ với n > m) là lỗi sai kinh điển nhất! Hãy nhìn chiều bất đẳng thức để chọn i trong 3 giây.',
      svg: () => svgWrap(600, 196, 'La bàn chọn số lần bơm i trong Pumping Lemma', `
        <rect x="12" y="14" width="280" height="122" rx="10" fill="${C.card}" stroke="${C.cyan}" stroke-width="1.8"/>
        <text x="152" y="37" text-anchor="middle" fill="${C.cyan}" font-size="12" font-weight="800">CHỌN i = 2 (Bơm LÊN — thêm y)</text>
        <text x="26" y="62" fill="${C.text}" font-size="11.2" font-family="var(--font-mono)">• aⁿ bⁿ         (chọn w = aᵖ bᵖ)</text>
        <text x="26" y="84" fill="${C.text}" font-size="11.2" font-family="var(--font-mono)">• aⁿ bᵐ, n &lt; m  (chọn w = aᵖ bᵖ⁺¹)</text>
        <text x="26" y="106" fill="${C.text}" font-size="11.2" font-family="var(--font-mono)">• a<tspan font-size="8" dy="-3.5">n²</tspan><tspan dy="3.5">            (chọn w = a</tspan><tspan font-size="8" dy="-3.5">p²</tspan><tspan dy="3.5">)</tspan></text>
        <text x="26" y="126" fill="${C.emerald}" font-size="10.5" font-weight="700">Lý do: Thêm k chữ a phá vỡ n = m hoặc n &lt; m!</text>

        <rect x="308" y="14" width="280" height="122" rx="10" fill="${C.card}" stroke="${C.amber}" stroke-width="1.8"/>
        <text x="448" y="37" text-anchor="middle" fill="${C.amber}" font-size="12" font-weight="800">CHỌN i = 0 (Bơm XUỐNG — xóa y!)</text>
        <text x="322" y="62" fill="${C.text}" font-size="11.2" font-family="var(--font-mono)">• aⁿ bᵐ, n &gt; m  (chọn w = aᵖ⁺¹ bᵖ)</text>
        <text x="322" y="84" fill="${C.text}" font-size="11.2" font-family="var(--font-mono)">• aⁿ bᵐ, n ≥ m  (chọn w = aᵖ bᵖ)</text>
        <text x="322" y="106" fill="${C.rose}" font-size="11.2" font-weight="700">⚠ Nếu chọn i=2: p+1+k &gt; p (VẪN ∈ L!)</text>
        <text x="322" y="126" fill="${C.emerald}" font-size="10.5" font-weight="700">Lý do: Bỏ y làm số chữ a tụt còn p+1−k ≤ p!</text>

        <rect x="12" y="148" width="576" height="36" rx="8" fill="#1e293b" stroke="${C.rose}" stroke-width="1.3"/>
        <text x="300" y="170" text-anchor="middle" fill="${C.rose}" font-size="9.8" font-weight="800">Cảnh báo bẫy HK201: Ngôn ngữ HỮU HẠN (VD: số nguyên tố 3 chữ số) LUÔN CHÍNH QUY — đừng bơm!</text>
      `),
      rules: [
        'Vì $|xy| \\le p$, hãy chọn $w$ bắt đầu bằng ít nhất $p$ chữ `a` để ép chắc chắn đoạn lặp $y = a^k$ ($k \\ge 1$) chỉ chứa toàn chữ `a`.',
        'Khi thấy bất đẳng thức $n > m$ hoặc $n \\ge m$ (vế trái lớn hơn), chọn ngay **$i = 0$** (bơm xuống) để kéo số chữ `a` tụt xuống nhỏ hơn hoặc bằng số chữ `b`!'
      ]
    },

    /* ==================== BÀI 6: SAI PHÂN 1D & COBWEB ==================== */
    {
      id: 'tip-d1-1',
      lessonId: 'discrete-1d',
      title: 'Thước đo 5 vùng của đạo hàm f\'(x*) trong Hệ Sai phân 1D',
      badge: 'Nhìn dấu đoán dáng',
      summary: 'Không cần vẽ cả đồ thị Cobweb: chỉ cần tính đúng 1 con số λ = f\'(x*) rồi đặt lên trục số 5 vùng bên dưới là biết ngay hội tụ đơn điệu, xoáy tắt dần hay bùng nổ!',
      svg: () => svgWrap(600, 178, 'Trục số 5 vùng phân loại tính ổn định theo đạo hàm f\'(x*)', `
        <rect x="14" y="42" width="110" height="44" rx="6" fill="#3a1622" stroke="${C.rose}"/>
        <rect x="128" y="42" width="168" height="44" rx="6" fill="#113128" stroke="${C.emerald}"/>
        <rect x="300" y="42" width="168" height="44" rx="6" fill="#0f2b3c" stroke="${C.cyan}"/>
        <rect x="472" y="42" width="114" height="44" rx="6" fill="#3a1622" stroke="${C.rose}"/>

        <text x="69" y="61" text-anchor="middle" fill="${C.rose}" font-size="10.8" font-weight="800">KHÔNG ỔN ĐỊNH</text>
        <text x="69" y="77" text-anchor="middle" fill="${C.text}" font-size="10">Xoáy bung ra</text>

        <text x="212" y="61" text-anchor="middle" fill="${C.emerald}" font-size="10.8" font-weight="800">ỔN ĐỊNH DAO ĐỘNG</text>
        <text x="212" y="77" text-anchor="middle" fill="${C.text}" font-size="10">Cobweb xoắn ốc vào</text>

        <text x="384" y="61" text-anchor="middle" fill="${C.cyan}" font-size="10.8" font-weight="800">ỔN ĐỊNH ĐƠN ĐIỆU</text>
        <text x="384" y="77" text-anchor="middle" fill="${C.text}" font-size="10">Cobweb cầu thang vào</text>

        <text x="529" y="61" text-anchor="middle" fill="${C.rose}" font-size="10.8" font-weight="800">KHÔNG ỔN ĐỊNH</text>
        <text x="529" y="77" text-anchor="middle" fill="${C.text}" font-size="10">Phân kỳ 1 chiều</text>

        <line x1="14" y1="108" x2="586" y2="108" stroke="${C.text}" stroke-width="2"/>
        <circle cx="126" cy="108" r="5" fill="${C.amber}"/><text x="126" y="128" text-anchor="middle" fill="${C.amber}" font-size="12" font-weight="800" font-family="var(--font-mono)">-1</text>
        <circle cx="298" cy="108" r="5" fill="${C.text}"/><text x="298" y="128" text-anchor="middle" fill="${C.text}" font-size="12" font-weight="800" font-family="var(--font-mono)">0</text>
        <circle cx="470" cy="108" r="5" fill="${C.amber}"/><text x="470" y="128" text-anchor="middle" fill="${C.amber}" font-size="12" font-weight="800" font-family="var(--font-mono)">+1</text>

        <text x="300" y="24" text-anchor="middle" fill="${C.amber}" font-size="12" font-weight="800">MIỀN ỔN ĐỊNH RỜI RẠC:  |f'(x*)| &lt; 1  (giữa -1 và +1)</text>
        <text x="300" y="156" text-anchor="middle" fill="${C.muted}" font-size="11">Khác với ODE liên tục (chỉ cần f'(x*) &lt; 0): ở hệ rời rạc, nếu f'(x*) &lt; -1 thì mất ổn định ngay!</text>
      `),
      rules: [
        'Áp dụng cho cả hệ tuyến tính $a_{n+1} = r a_n + b$ (với $f\'(a^*) = r$) lẫn hệ phi tuyến $a_{n+1} = f(a_n)$!',
        'Tại hai mốc biên $f\'(x^*) = \\pm 1$: kiểm định bậc 1 chưa đủ kết luận — riêng Logistic khi $f\'(1) = -1$ ($r = 2$) chính là điểm **rẽ nhánh nhân đôi chu kỳ**.'
      ]
    },
    {
      id: 'tip-d1-2',
      lessonId: 'discrete-1d',
      title: 'Bản đồ 4 Mốc Tham số r của Mô hình Logistic Rời rạc $u_{n+1} = u_n + r u_n(1 - u_n)$',
      badge: 'Thuộc trong 5 giây',
      summary: 'Đề thi CO2011 rất hay cho một giá trị r cụ thể (như r = 0.8, 1.5, 2.2, 2.8) rồi hỏi hành vi của quần thể. Nhớ đúng 4 mốc 1 – 2 – 2.45 – 2.57!',
      svg: () => svgWrap(600, 174, 'Bốn mốc chế độ của ánh xạ Logistic rời rạc theo tham số r', `
        <rect x="14" y="34" width="112" height="62" rx="8" fill="#0f2b3c" stroke="${C.cyan}" stroke-width="1.6"/>
        <text x="70" y="57" text-anchor="middle" fill="${C.cyan}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">0 &lt; r &lt; 1</text>
        <text x="70" y="76" text-anchor="middle" fill="${C.text}" font-size="10.2">Hội tụ đơn điệu</text>
        <text x="70" y="90" text-anchor="middle" fill="${C.muted}" font-size="9.5">f'(1) ∈ (0, 1)</text>

        <rect x="132" y="34" width="116" height="62" rx="8" fill="#113128" stroke="${C.emerald}" stroke-width="1.6"/>
        <text x="190" y="57" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">1 &lt; r &lt; 2</text>
        <text x="190" y="76" text-anchor="middle" fill="${C.text}" font-size="10.2">Dao động tắt dần</text>
        <text x="190" y="90" text-anchor="middle" fill="${C.muted}" font-size="9.5">f'(1) ∈ (-1, 0)</text>

        <rect x="254" y="34" width="116" height="62" rx="8" fill="#33260c" stroke="${C.amber}" stroke-width="1.6"/>
        <text x="312" y="57" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">2 &lt; r &lt; 2.45</text>
        <text x="312" y="76" text-anchor="middle" fill="${C.text}" font-size="10.2">Chu kỳ 2 (Period-2)</text>
        <text x="312" y="90" text-anchor="middle" fill="${C.muted}" font-size="9.5">u*=1 mất ổn định</text>

        <rect x="376" y="34" width="96" height="62" rx="8" fill="#2c1d3d" stroke="${C.violet}" stroke-width="1.6"/>
        <text x="424" y="57" text-anchor="middle" fill="${C.violet}" font-size="11" font-weight="800" font-family="var(--font-mono)">2.45..2.57</text>
        <text x="424" y="76" text-anchor="middle" fill="${C.text}" font-size="10.2">Chu kỳ 4, 8, 16</text>
        <text x="424" y="90" text-anchor="middle" fill="${C.muted}" font-size="9.5">Nhân đôi chu kỳ</text>

        <rect x="478" y="34" width="108" height="62" rx="8" fill="#3a1622" stroke="${C.rose}" stroke-width="1.8"/>
        <text x="532" y="57" text-anchor="middle" fill="${C.rose}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">r &gt; 2.57</text>
        <text x="532" y="76" text-anchor="middle" fill="${C.text}" font-size="10.5" font-weight="800">🔥 CHAOS</text>
        <text x="532" y="90" text-anchor="middle" fill="${C.rose}" font-size="9.5">Nhạy điều kiện đầu</text>

        <rect x="14" y="112" width="572" height="48" rx="8" fill="${C.card}" stroke="${C.border}"/>
        <text x="300" y="133" text-anchor="middle" fill="${C.amber}" font-size="11.3" font-weight="800">⚠ CHÚ Ý DẠNG VIẾT ĐỀ THI: Nếu đề viết x_{n+1} = μ·x_n(1 − x_n) thì đổi r = μ − 1!</text>
        <text x="300" y="151" text-anchor="middle" fill="${C.muted}" font-size="10.8">(Khi đó các mốc r = 1, 2, 2.45, 2.57 ứng với μ = 2, 3, 3.45, 3.57!)</text>
      `),
      rules: [
        'Kiểm tra ngay dạng phương trình đề bài cho: **dạng cộng** $u_{n+1} = u_n + r u_n(1 - u_n)$ (chuẩn Handout HCMUT) có ngưỡng mất ổn định ở **$r = 2$**, còn **dạng nhân** $x_{n+1} = \\mu x_n(1 - x_n)$ có ngưỡng ở **$\\mu = 3$**.',
        'Trong dạng cộng chuẩn HCMUT, $f\'(1) = 1 - r$, nên chỉ cần thay $r$ vào $1 - r$ là nhớ ngay cả 2 mốc $r = 1$ và $r = 2$!'
      ]
    },

    /* ==================== BÀI 7: MARKOV 2D & SIR ==================== */
    {
      id: 'tip-d2-1',
      lessonId: 'discrete-2d',
      title: 'Mẹo "Đổi chéo tỷ lệ" tính Trạng thái dừng Markov 2×2 trong 5 giây',
      badge: 'Tính nhẩm tức thì',
      summary: 'Không cần giải hệ phương trình hay tìm vector riêng dài dòng! Chỉ cần nhìn 2 dòng chéo p (rời X) và q (vào X) rồi đổi chéo tỷ lệ là ra ngay x* và y*.',
      svg: () => svgWrap(600, 192, 'Mẹo đổi chéo tỷ lệ tính trạng thái dừng Markov 2x2', `
        ${arrowDefs('t7a')}
        ${stateCircle(92, 82, 'X', { r: 24, stroke: C.cyan, fs: 14 })}
        ${stateCircle(244, 82, 'Y', { r: 24, stroke: C.amber, fs: 14 })}
        <path d="M 114 68 Q 168 34 222 68" fill="none" stroke="${C.rose}" stroke-width="2.4" marker-end="url(#t7a-rs)"/>
        <text x="168" y="42" text-anchor="middle" fill="${C.rose}" font-size="12" font-weight="800" font-family="var(--font-mono)">rời X: p = 0.3</text>
        <path d="M 222 96 Q 168 130 114 96" fill="none" stroke="${C.emerald}" stroke-width="2.4" marker-end="url(#t7a-em)"/>
        <text x="168" y="132" text-anchor="middle" fill="${C.emerald}" font-size="12" font-weight="800" font-family="var(--font-mono)">vào X: q = 0.4</text>

        <rect x="294" y="18" width="292" height="156" rx="10" fill="${C.card}" stroke="${C.emerald}" stroke-width="1.8"/>
        <text x="440" y="42" text-anchor="middle" fill="${C.emerald}" font-size="12" font-weight="800">Cân bằng luồng: p·x* = q·y*</text>
        <text x="440" y="72" text-anchor="middle" fill="${C.text}" font-size="13.5" font-weight="800" font-family="var(--font-mono)">x* = q/(p+q) · N</text>
        <text x="440" y="98" text-anchor="middle" fill="${C.text}" font-size="13.5" font-weight="800" font-family="var(--font-mono)">y* = p/(p+q) · N</text>
        <line x1="312" y1="112" x2="568" y2="112" stroke="${C.border}"/>
        <text x="440" y="134" text-anchor="middle" fill="${C.cyan}" font-size="11.2" font-weight="700" font-family="var(--font-mono)">VD: p=0.3, q=0.4, N=1400</text>
        <text x="440" y="156" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">⇒ x* = 4/7·1400 = 800,  y* = 600!</text>
      `),
      rules: [
        'Luôn kiểm tra **tổng mỗi CỘT bằng 1** khi lập ma trận Markov chuẩn HCMUT (cột 1 ghi phân bổ từ trạng thái 1, cột 2 ghi phân bổ từ trạng thái 2).',
        'Trị riêng thứ hai tính nhẩm trong 1 giây bằng $\\lambda_2 = a_{11} + a_{22} - 1$: giá trị $|\\lambda_2|$ càng nhỏ thì hệ hội tụ về trạng thái dừng càng nhanh!'
      ]
    },
    {
      id: 'tip-d2-2',
      lessonId: 'discrete-2d',
      title: 'Bản đồ Đường cong SIR: Vị trí Đỉnh dịch I_max & Quy tắc Ngưỡng R₀ = aS₀/r',
      badge: 'Đọc đồ thị SIR',
      summary: 'Đỉnh dịch KHÔNG bao giờ xảy ra khi hết người khỏe (S = 0), mà xảy ra đúng khoảnh khắc đường S_n cắt ngang vạch ngưỡng miễn dịch r/a!',
      svg: () => svgWrap(600, 195, 'Quan hệ giữa ngưỡng miễn dịch r/a và đỉnh dịch I_max trong mô hình SIR', `
        ${arrowDefs('t7b')}
        <line x1="42" y1="160" x2="352" y2="160" stroke="${C.muted}" stroke-width="1.6"/>
        <line x1="42" y1="22" x2="42" y2="160" stroke="${C.muted}" stroke-width="1.6"/>
        <line x1="42" y1="92" x2="352" y2="92" stroke="${C.amber}" stroke-width="1.8" stroke-dasharray="5 3"/>
        <text x="356" y="96" fill="${C.amber}" font-size="11" font-weight="800" font-family="var(--font-mono)">S = r/a</text>

        <path d="M 46 34 C 110 38, 140 62, 174 92 C 216 126, 265 138, 344 142" fill="none" stroke="${C.cyan}" stroke-width="2.6"/>
        <path d="M 46 155 C 102 148, 140 72, 174 52 C 210 72, 248 142, 344 156" fill="none" stroke="${C.rose}" stroke-width="2.6"/>
        <path d="M 46 158 C 112 154, 152 122, 190 88 C 235 50, 282 40, 344 37" fill="none" stroke="${C.emerald}" stroke-width="2.2" stroke-dasharray="3 2"/>

        <line x1="174" y1="24" x2="174" y2="160" stroke="${C.rose}" stroke-width="1.4" stroke-dasharray="3 3"/>
        <circle cx="174" cy="52" r="5" fill="${C.rose}"/>
        <circle cx="174" cy="92" r="5" fill="${C.amber}"/>
        <text x="174" y="18" text-anchor="middle" fill="${C.rose}" font-size="10.8" font-weight="800">ĐỈNH DỊCH I_max</text>
        <text x="72" y="48" fill="${C.cyan}" font-size="11" font-weight="800">S (Khỏe)</text>
        <text x="275" y="54" fill="${C.emerald}" font-size="11" font-weight="800">R (Khỏi)</text>
        <text x="242" y="132" fill="${C.rose}" font-size="11" font-weight="800">I (Nhiễm)</text>

        <rect x="406" y="20" width="182" height="156" rx="10" fill="${C.card}" stroke="${C.cyan}" stroke-width="1.5"/>
        <text x="497" y="44" text-anchor="middle" fill="${C.cyan}" font-size="11.5" font-weight="800">3 Công thức bỏ túi</text>
        <text x="420" y="72" fill="${C.text}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">1. R₀ = a·S₀ / r</text>
        <text x="420" y="92" fill="${C.rose}" font-size="10.5">• R₀ &gt; 1 ⇒ Bùng phát</text>
        <text x="420" y="109" fill="${C.emerald}" font-size="10.5">• R₀ &lt; 1 ⇒ Tự tắt ngay</text>
        <text x="420" y="134" fill="${C.amber}" font-size="11" font-weight="800" font-family="var(--font-mono)">2. Đỉnh: S = r / a</text>
        <text x="420" y="158" fill="${C.text}" font-size="10.5" font-family="var(--font-mono)">3. S + I + R = N</text>
      `),
      rules: [
        'Cẩn thận đơn vị tham số hồi phục: nếu đề nói *"bệnh nhân khỏi sau trung bình 5 ngày"* thì **$r = 1/5 = 0.2$**, không phải $r = 5$!',
        'Dịch tắt vì thiếu người dễ nhiễm đạt dưới ngưỡng $r/a$ chứ không phải vì $100\\%$ dân số đều mắc bệnh ($S_\\infty > 0$).'
      ]
    },

    /* ==================== BÀI 8: ODE 1D & EULER / RK4 ==================== */
    {
      id: 'tip-o1-1',
      lessonId: 'ode-1d',
      title: 'Quy tắc "Đổi dấu đi xuống (+ → −)" trên Đường pha & Parabol Đánh bắt h_c = rK/4',
      badge: 'Hình học 3 giây',
      summary: 'Để phân loại điểm cân bằng ODE 1D không cần đạo hàm: cắt trục hoành đi XUỐNG (+ sang −) là ỔN ĐỊNH; đi LÊN (− sang +) là KHÔNG ỔN ĐỊNH; chỉ chạm tiếp xúc là BÁN ỔN ĐỊNH!',
      svg: () => svgWrap(600, 195, 'Quy tắc hình học phân loại cân bằng trên Đường pha và ngưỡng đánh bắt rK/4', `
        ${arrowDefs('t8a')}
        <rect x="12" y="14" width="276" height="168" rx="10" fill="${C.card}" stroke="${C.emerald}" stroke-width="1.6"/>
        <text x="150" y="36" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="800">Đọc ổn định trực tiếp từ đồ thị f(x)</text>
        <line x1="28" y1="106" x2="272" y2="106" stroke="${C.muted}" stroke-width="1.6"/>
        <path d="M 38 64 L 106 144" stroke="${C.emerald}" stroke-width="2.6"/>
        <circle cx="74" cy="106" r="6" fill="${C.emerald}"/>
        <line x1="34" y1="106" x2="62" y2="106" stroke="${C.emerald}" stroke-width="2.2" marker-end="url(#t8a-em)"/>
        <line x1="112" y1="106" x2="86" y2="106" stroke="${C.emerald}" stroke-width="2.2" marker-end="url(#t8a-em)"/>
        <text x="74" y="164" text-anchor="middle" fill="${C.emerald}" font-size="10.5" font-weight="800">+ → − : ỔN ĐỊNH</text>

        <path d="M 164 144 L 232 64" stroke="${C.rose}" stroke-width="2.6"/>
        <circle cx="198" cy="106" r="6" fill="${C.bg}" stroke="${C.rose}" stroke-width="2.4"/>
        <line x1="186" y1="106" x2="158" y2="106" stroke="${C.rose}" stroke-width="2.2" marker-end="url(#t8a-rs)"/>
        <line x1="210" y1="106" x2="238" y2="106" stroke="${C.rose}" stroke-width="2.2" marker-end="url(#t8a-rs)"/>
        <text x="198" y="164" text-anchor="middle" fill="${C.rose}" font-size="10.5" font-weight="800">− → + : ĐẨY RA</text>

        <rect x="302" y="14" width="286" height="168" rx="10" fill="${C.card}" stroke="${C.amber}" stroke-width="1.6"/>
        <text x="445" y="36" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800">Parabol Đánh bắt: h_c = rK/4 tại K/2</text>
        <line x1="322" y1="132" x2="568" y2="132" stroke="${C.muted}" stroke-width="1.5"/>
        <path d="M 340 132 Q 445 34 550 132" fill="none" stroke="${C.cyan}" stroke-width="2.2"/>
        <line x1="326" y1="83" x2="566" y2="83" stroke="${C.amber}" stroke-width="1.8" stroke-dasharray="5 3"/>
        <circle cx="445" cy="83" r="5" fill="${C.amber}"/>
        <text x="445" y="68" text-anchor="middle" fill="${C.amber}" font-size="11" font-weight="800" font-family="var(--font-mono)">Đỉnh h_c = rK/4</text>
        <text x="445" y="152" text-anchor="middle" fill="${C.text}" font-size="10.5">h &lt; h_c: 2 cân bằng  |  h = h_c: 1 bán ổn định</text>
        <text x="445" y="170" text-anchor="middle" fill="${C.rose}" font-size="10.5" font-weight="800">h &gt; h_c: 0 cân bằng ⇒ Sụp đổ tuyệt chủng!</text>
      `),
      rules: [
        'Mọi ODE 1D tự trị $\\dot{x} = f(x)$ **không bao giờ** có dao động tuần hoàn hay Chaos — quỹ đạo luôn đơn điệu trên từng khoảng giữa các điểm cân bằng.',
        'Đỉnh parabol đánh bắt luôn nằm ở **$P = K/2$** với giá trị tới hạn **$h_c = rK/4$**.'
      ]
    },
    {
      id: 'tip-o1-2',
      lessonId: 'ode-1d',
      title: 'Bảng so sánh 1 giây Euler vs Heun vs RK4: Giảm h đi k lần → Sai số giảm kᵖ lần!',
      badge: 'Ăn trọn câu Giải số',
      summary: 'Khi đề thi hỏi giảm bước nhảy h đi 2 hoặc 10 lần thì sai số đổi thế nào, hoặc hỏi phương pháp RK tường minh nào A-stable — nhìn ngay bảng này!',
      svg: () => svgWrap(600, 192, 'So sánh bậc sai số và tính A-stable của Euler, Heun và RK4', `
        <rect x="14" y="14" width="180" height="122" rx="10" fill="${C.card}" stroke="${C.rose}" stroke-width="1.8"/>
        <text x="104" y="38" text-anchor="middle" fill="${C.rose}" font-size="12.5" font-weight="800">Euler — O(h)</text>
        <text x="104" y="62" text-anchor="middle" fill="${C.text}" font-size="11" font-family="var(--font-mono)">1 lần gọi f / bước</text>
        <text x="104" y="86" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800">h giảm 2× → Err ÷ 2</text>
        <text x="104" y="108" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-family="var(--font-mono)">Φ(z) = 1 + z</text>
        <text x="104" y="126" text-anchor="middle" fill="${C.rose}" font-size="10">Ổn định: |1 + hλ| ≤ 1</text>

        <rect x="210" y="14" width="180" height="122" rx="10" fill="${C.card}" stroke="${C.amber}" stroke-width="1.8"/>
        <text x="300" y="38" text-anchor="middle" fill="${C.amber}" font-size="12.5" font-weight="800">Heun (RK2) — O(h²)</text>
        <text x="300" y="62" text-anchor="middle" fill="${C.text}" font-size="11" font-family="var(--font-mono)">2 lần gọi f / bước</text>
        <text x="300" y="86" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800">h giảm 2× → Err ÷ 4</text>
        <text x="300" y="108" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-family="var(--font-mono)">Φ(z) = 1 + z + z²/2</text>
        <text x="300" y="126" text-anchor="middle" fill="${C.amber}" font-size="10">Trung bình (k₁ + k₂)/2</text>

        <rect x="406" y="14" width="180" height="122" rx="10" fill="${C.card}" stroke="${C.emerald}" stroke-width="1.8"/>
        <text x="496" y="38" text-anchor="middle" fill="${C.emerald}" font-size="12.5" font-weight="800">RK4 — O(h⁴)</text>
        <text x="496" y="62" text-anchor="middle" fill="${C.text}" font-size="11" font-family="var(--font-mono)">4 lần gọi f / bước</text>
        <text x="496" y="86" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="800">h giảm 2× → Err ÷ 16!</text>
        <text x="496" y="108" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-family="var(--font-mono)">Φ(z) = Σ zᵏ/k! (k≤4)</text>
        <text x="496" y="126" text-anchor="middle" fill="${C.emerald}" font-size="10">Trọng số (1, 2, 2, 1)/6</text>

        <rect x="14" y="148" width="572" height="32" rx="8" fill="#2a1622" stroke="${C.rose}" stroke-width="1.3"/>
        <text x="300" y="169" text-anchor="middle" fill="${C.rose}" font-size="11.2" font-weight="800">Bẫy HK201: MỌI RK tường minh đều có Φ(z) là đa thức ⇒ KHÔNG BAO GIỜ A-stable!</text>
      `),
      rules: [
        'Phân biệt **sai số địa phương (local truncation error)** $O(h^{p+1})$ với **sai số toàn cục (global error)** $O(h^p)$: Euler toàn cục $O(h)$, Heun toàn cục $O(h^2)$, RK4 toàn cục $O(h^4)$.',
        'Điều kiện ổn định cho Euler tường minh trên $\\dot{x} = \\lambda x$ ($\\lambda < 0$ thực): $h \\le 2 / |\\lambda|$ (vì $-1 \\le 1 + h\\lambda \\le 1$).'
      ]
    },

    /* ==================== BÀI 9: ODE 2D & JACOBIAN ==================== */
    {
      id: 'tip-o2-1',
      lessonId: 'ode-2d',
      title: 'Bản đồ Parabol Poincaré (τ, Δ): Đọc 6 Loại Điểm cân bằng trong 3 giây!',
      badge: 'Vũ khí tối thượng',
      summary: 'Tính đúng 2 con số τ = tr J và Δ = det J rồi nhìn 3 bước: (1) Δ < 0? → Yên ngựa; (2) Dấu τ quyết định Ổn định hay Không; (3) Trên/Dưới parabol Δ = τ²/4 quyết định Xoáy hay Nút!',
      svg: () => svgWrap(600, 224, 'Bản đồ Parabol Poincaré (τ, Δ) phân loại 6 kiểu điểm cân bằng 2D', `
        ${arrowDefs('t9a')}
        <!-- Saddle lower half -->
        <rect x="26" y="140" width="548" height="68" rx="8" fill="rgba(251,113,133,0.12)" stroke="${C.rose}" stroke-dasharray="4 3"/>
        <text x="300" y="178" text-anchor="middle" fill="${C.rose}" font-size="13" font-weight="800">Δ &lt; 0 :  ĐIỂM YÊN NGỰA (Saddle — LUÔN KHÔNG ỔN ĐỊNH!)</text>

        <!-- Upper axes -->
        <line x1="26" y1="140" x2="574" y2="140" stroke="${C.text}" stroke-width="2" marker-end="url(#t9a-cy)"/>
        <line x1="300" y1="208" x2="300" y2="18" stroke="${C.text}" stroke-width="2" marker-end="url(#t9a-cy)"/>
        <text x="568" y="135" text-anchor="end" fill="${C.cyan}" font-size="11.2" font-weight="800" font-family="var(--font-mono)">τ = tr J</text>
        <text x="310" y="28" fill="${C.cyan}" font-size="11.5" font-weight="800" font-family="var(--font-mono)">Δ = det J</text>

        <!-- Parabola Δ = τ²/4 -->
        <path d="M 76 34 Q 300 246 524 34" fill="none" stroke="${C.amber}" stroke-width="2.5"/>
        <text x="518" y="28" text-anchor="end" fill="${C.amber}" font-size="11" font-weight="800" font-family="var(--font-mono)">Δ = τ² / 4</text>

        <!-- Left half (τ < 0 — Stable) -->
        <text x="206" y="60" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="800">XOÁY ỔN ĐỊNH</text>
        <text x="206" y="76" text-anchor="middle" fill="${C.muted}" font-size="10" font-family="var(--font-mono)">τ &lt; 0, τ² &lt; 4Δ</text>

        <text x="80" y="106" text-anchor="middle" fill="${C.cyan}" font-size="11" font-weight="800">NÚT ỔN ĐỊNH</text>
        <text x="80" y="121" text-anchor="middle" fill="${C.muted}" font-size="9.6" font-family="var(--font-mono)">τ &lt; 0, τ² ≥ 4Δ</text>

        <!-- Center axis τ = 0, Δ > 0 -->
        <line x1="300" y1="138" x2="300" y2="38" stroke="${C.violet}" stroke-width="4" opacity="0.65"/>
        <rect x="255" y="88" width="90" height="22" rx="6" fill="#2b1e4a" stroke="${C.violet}"/>
        <text x="300" y="103" text-anchor="middle" fill="${C.violet}" font-size="10.5" font-weight="800">TÂM (τ = 0)</text>

        <!-- Right half (τ > 0 — Unstable) -->
        <text x="394" y="60" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800">XOÁY KHÔNG ỔN ĐỊNH</text>
        <text x="394" y="76" text-anchor="middle" fill="${C.muted}" font-size="10" font-family="var(--font-mono)">τ &gt; 0, τ² &lt; 4Δ</text>

        <text x="518" y="106" text-anchor="middle" fill="${C.rose}" font-size="10.6" font-weight="800">NÚT KHÔNG ỔN ĐỊNH</text>
        <text x="518" y="121" text-anchor="middle" fill="${C.muted}" font-size="9.5" font-family="var(--font-mono)">τ &gt; 0, τ² ≥ 4Δ</text>
      `),
      rules: [
        'Trình tự xét 3 bước không bao giờ sai: **Bước 1** xem $\\Delta < 0$ (Yên ngựa ngay); **Bước 2** xem dấu $\\tau$ ($<0$ ổn định, $=0$ Tâm, $>0$ không ổn định); **Bước 3** so sánh $\\tau^2$ với $4\\Delta$ ($\\ge$ là Nút, $<$ là Xoáy).',
        'Khi tính Ma trận Jacobian $J$, chú ý hàng 1 là đạo hàm của $f = \\dot{x}$ theo $(x, y)$, hàng 2 là đạo hàm của $g = \\dot{y}$ theo $(x, y)$ — đừng đảo thứ tự $f$ và $g$!'
      ]
    },
    {
      id: 'tip-o2-2',
      lessonId: 'ode-2d',
      title: 'Tóm tắt 2 Mô hình Sinh thái 2D: Cạnh tranh (a₁a₂ vs b₁b₂) & Nguyên lý Volterra',
      badge: 'Khắc tinh đề thi',
      summary: 'Phân biệt nhanh 2 kịch bản đối lập trong Mô hình Cạnh tranh 2 loài chỉ bằng 1 bất đẳng thức tích chéo, cùng công thức nghịch lý đánh bắt Volterra.',
      svg: () => svgWrap(600, 198, 'So sánh 2 kịch bản Cạnh tranh 2 loài và Nguyên lý Volterra', `
        <rect x="12" y="14" width="280" height="114" rx="10" fill="${C.card}" stroke="${C.emerald}" stroke-width="1.6"/>
        <text x="152" y="36" text-anchor="middle" fill="${C.emerald}" font-size="11.5" font-weight="800">🌿 CÙNG TỒN TẠI (Coexistence)</text>
        <text x="152" y="60" text-anchor="middle" fill="${C.text}" font-size="12.5" font-weight="800" font-family="var(--font-mono)">a₁·a₂  &gt;  b₁·b₂</text>
        <text x="152" y="84" text-anchor="middle" fill="${C.muted}" font-size="10.8">Nội loài mạnh hơn chéo ⇒ det J &gt; 0</text>
        <text x="152" y="106" text-anchor="middle" fill="${C.emerald}" font-size="11" font-weight="700">Cân bằng nội = Nút ỔN ĐỊNH!</text>

        <rect x="308" y="14" width="280" height="114" rx="10" fill="${C.card}" stroke="${C.rose}" stroke-width="1.6"/>
        <text x="448" y="36" text-anchor="middle" fill="${C.rose}" font-size="11.5" font-weight="800">⚔ LƯỠNG ỔN (Loại trừ Cạnh tranh)</text>
        <text x="448" y="60" text-anchor="middle" fill="${C.text}" font-size="12.5" font-weight="800" font-family="var(--font-mono)">a₁·a₂  &lt;  b₁·b₂</text>
        <text x="448" y="84" text-anchor="middle" fill="${C.muted}" font-size="10.8">Cạnh tranh chéo mạnh hơn ⇒ det J &lt; 0</text>
        <text x="448" y="106" text-anchor="middle" fill="${C.rose}" font-size="11" font-weight="700">Cân bằng nội = YÊN NGỰA (1 loài thắng)!</text>

        <rect x="12" y="138" width="576" height="48" rx="10" fill="#17233a" stroke="${C.amber}" stroke-width="1.5"/>
        <text x="300" y="159" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800">🎣 Nguyên lý Volterra (Đánh bắt đều ε cả 2 loài trong Lotka–Volterra):</text>
        <text x="300" y="177" text-anchor="middle" fill="${C.text}" font-size="11.5" font-family="var(--font-mono)">x* = (c + ε)/d  (CON MỒI TĂNG!)   ·   y* = (a − ε)/b  (THÚ SĂN MỒI GIẢM!)</text>
      `),
      rules: [
        'Trong mô hình cạnh tranh $\\dot{x} = x(r_1 - a_1 x - b_1 y),\\; \\dot{y} = y(r_2 - b_2 x - a_2 y)$, định thức Jacobian tại điểm cân bằng nội luôn tỷ lệ thuận với $a_1 a_2 - b_1 b_2$!',
        'Trong Lotka–Volterra có đánh bắt đều $\\varepsilon$, nhớ nghịch lý: **đánh bắt làm LỢI cho con mồi $x^*$ và làm HẠI thú săn mồi $y^*$** (và ngừng đánh bắt sẽ cho tác dụng ngược lại).'
      ]
    }
  ];

  function getByLesson(lessonId) {
    return TIPS.filter(t => t.lessonId === lessonId);
  }
  function getById(id) {
    return TIPS.find(t => t.id === id) || null;
  }

  global.MMVisualTips = {
    STORAGE_KEY,
    TIPS,
    getByLesson,
    getById,
    getViewedSet: readViewedSet,
    markViewed
  };
})(typeof window !== 'undefined' ? window : globalThis);
