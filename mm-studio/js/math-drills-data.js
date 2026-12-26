/* ==========================================================================
   Math Modelling Visual Studio — 18 Interactive Math Drills & Auto-Grader
   Covers all 9 CO2011 modules (2 hands-on drills / module):
     • Real semantic Regex grading via AutomataEngine.checkEquivalence (returns
       shortest counterexample on mismatch!)
     • Set grading (order-independent state sets like {0, 1, 3})
     • Numeric & Fraction grading (accepts 800, 4/7, 0.571 within tolerance)
     • Coordinate pair grading ((800, 600), (-4, 5))
     • Classification select grading
   Persists PASS status & drafts in localStorage; syncs live with Progress Tree
   & Gemini AI Drawer. Zero-build, 100% file:// safe IIFE.
   ========================================================================== */
(function (global) {
  'use strict';

  const SOLVED_KEY = 'hcmut_mm_drills_solved_v1';
  const DRAFT_KEY = 'hcmut_mm_drills_drafts_v1';

  function readSet(key) {
    try {
      const a = JSON.parse(localStorage.getItem(key) || '[]');
      return new Set(Array.isArray(a) ? a : []);
    } catch (_) { return new Set(); }
  }
  function readObj(key) {
    try {
      const o = JSON.parse(localStorage.getItem(key) || '{}');
      return (o && typeof o === 'object') ? o : {};
    } catch (_) { return {}; }
  }
  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function getSolvedSet() { return readSet(SOLVED_KEY); }
  function markSolved(id) {
    const s = readSet(SOLVED_KEY);
    if (!s.has(id)) {
      s.add(id);
      writeJson(SOLVED_KEY, [...s]);
      if (global.AppBridge && global.AppBridge.notifyProgressChanged) {
        global.AppBridge.notifyProgressChanged();
      }
    }
  }
  function getDraft(id) {
    return readObj(DRAFT_KEY)[id] ?? '';
  }
  function saveDraft(id, val) {
    const obj = readObj(DRAFT_KEY);
    obj[id] = String(val ?? '');
    writeJson(DRAFT_KEY, obj);
  }

  /* Parse plain decimal or simple fraction like "4/7" or "-5/2" */
  function parseNumberExpr(raw) {
    const s = String(raw ?? '').trim().replace(/,/g, '.').replace(/\s+/g, '');
    if (!s) return NaN;
    const frac = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
    if (frac) {
      const den = parseFloat(frac[2]);
      return Math.abs(den) < 1e-12 ? NaN : parseFloat(frac[1]) / den;
    }
    if (!/^[+-]?\d+(?:\.\d+)?$/.test(s)) return NaN;
    return parseFloat(s);
  }

  function parsePairExpr(raw) {
    const cleaned = String(raw ?? '').trim().replace(/^[\(\[\{]+|[\)\]\}]+$/g, '');
    const parts = cleaned.split(/[,;\s]+/).filter(Boolean);
    if (parts.length !== 2) return null;
    const a = parseNumberExpr(parts[0]);
    const b = parseNumberExpr(parts[1]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    return [a, b];
  }

  function normalizeStateSet(raw) {
    const cleaned = String(raw ?? '').trim().replace(/[\{\}\[\]\(\)]/g, '');
    if (!cleaned || cleaned === '∅' || cleaned.toLowerCase() === 'empty') return [];
    const tokens = cleaned.split(/[,;\s]+/).map(t => t.trim()).filter(Boolean);
    return [...new Set(tokens)].sort();
  }

  /* -------------------- 18 CO2011 DRILLS (2 PER MODULE) -------------------- */
  const DRILLS = [
    /* ==================== BÀI 1: REGEX & NGÔN NGỮ ==================== */
    {
      id: 'drill-regex-1',
      lessonId: 'regex-lang',
      title: 'Viết Regex nhận diện chuỗi trên {a, b} kết thúc bằng "ab"',
      difficulty: 'Cơ bản',
      kind: 'regex',
      prompt: 'Trên bảng chữ cái $\\Sigma = \\{a, b\\}$, hãy nhập một **Biểu thức Chính quy** $E$ biểu diễn tập hợp tất cả các chuỗi **kết thúc bằng chuỗi con `ab`** (ví dụ: `ab`, `aab`, `bab`, `bbab` thuộc $L(E)$; còn `a`, `ba`, `aba` không thuộc).',
      placeholder: 'Nhập Regex (dùng + cho hợp, * cho Kleene star, ghép liền cho nối)...',
      expectedRegex: '(a+b)*ab',
      sampleSolution: '(a+b)*ab',
      hint: 'Phần tiền tố trước `ab` có thể là bất kỳ chuỗi nào trên $\\{a, b\\}$ (kể cả chuỗi rỗng $\\varepsilon$), sau đó nối trực tiếp với `ab`.',
      explanation: 'Mọi chuỗi tùy ý trên $\\{a, b\\}$ được biểu diễn bởi $(a + b)^*$. Khi nối thêm hậu tố cố định `ab`, ta thu được **$(a+b)^*ab$** (mọi cách viết tương đương như $(a^*b^*)^*ab$ cũng được máy chấm đúng!).'
    },
    {
      id: 'drill-regex-2',
      lessonId: 'regex-lang',
      title: 'Rút gọn biểu thức chính quy b + ab* + aa*b + aa*ab* (Slide 4.21)',
      difficulty: 'Trung bình',
      kind: 'regex',
      prompt: 'Hãy viết dạng **rút gọn** (hoặc bất kỳ biểu thức chính quy nào tương đương) của biểu thức:\n$$E = b + ab^* + aa^*b + aa^*ab^*$$\n*(Gợi ý: hãy nhóm các số hạng có cùng phần đuôi `b` và cùng phần đuôi `ab*`!)*',
      placeholder: 'Nhập Regex (dùng + cho hợp, * cho Kleene star, ghép liền cho nối)...',
      expectedRegex: 'a*(b+ab*)',
      sampleSolution: 'a*(b+ab*)',
      hint: 'Dùng đồng nhất thức $\\varepsilon + aa^* = a^*$ cho từng cặp: $b + aa^*b = a^*b$ và $ab^* + aa^*ab^* = a^*ab^*$.',
      explanation: 'Ta nhóm: $E = (\\varepsilon + aa^*)b + (\\varepsilon + aa^*)ab^* = a^*b + a^*ab^* = a^*(b + ab^*)$. Lưu ý biểu thức này **không chứa $\\varepsilon$**, nên không tương đương với $a^*b^*$!'
    },

    /* ==================== BÀI 2: DFA / NFA / ε-NFA ==================== */
    {
      id: 'drill-fa-1',
      lessonId: 'fa-sim',
      title: 'Tính tập bao đóng rỗng ε-closure({0}) của ε-NFA Slide 4.44',
      difficulty: 'Cơ bản',
      kind: 'set',
      prompt: 'Xét $\\varepsilon$-NFA Slide 4.44 gồm các trạng thái $\\{0, 1, 2, 3, 4\\}$ với các cung rỗng: `0 —ε→ 1`, `0 —ε→ 3`, `2 —ε→ 4` (và các cung ký tự `1 —a→ 2`, `2 —b→ 1`, `3 —b→ 4`). Hãy nhập tập trạng thái **$S_0 = \\varepsilon\\text{-closure}(\\{0\\})$**.',
      placeholder: 'Nhập các nhãn trạng thái cách nhau bởi dấu phẩy (có thể bọc { })...',
      expectedSet: ['0', '1', '3'],
      sampleSolution: '{0, 1, 3}',
      hint: 'Nhớ rằng $\\varepsilon\\text{-closure}(0)$ luôn chứa chính trạng thái `0` cùng tất cả các nút đi tới được từ `0` chỉ bằng cung $\\varepsilon$.',
      explanation: 'Từ trạng thái `0`, đi 0 bước ta có `0`; đi theo hai cung `0 —ε→ 1` và `0 —ε→ 3` ta có thêm `1` và `3`. Không còn cung $\\varepsilon$ nào đi ra từ `1` hay `3`, nên $S_0 = \\{0, 1, 3\\}$.'
    },
    {
      id: 'drill-fa-2',
      lessonId: 'fa-sim',
      title: 'Truy vết ε-NFA Slide 4.44 sau khi đọc 1 ký tự "a"',
      difficulty: 'Trung bình',
      kind: 'set',
      prompt: 'Tiếp tục với $\\varepsilon$-NFA Slide 4.44 ở bài trên ($S_0 = \\{0, 1, 3\\}$, cung `1 —a→ 2` và cung `2 —ε→ 4`). Sau khi đọc đúng một ký tự **`a`**, tập trạng thái đang hoạt động **$S_1 = \\varepsilon\\text{-closure}(\\text{move}(S_0, a))$** bằng bao nhiêu?',
      placeholder: 'Nhập các nhãn trạng thái cách nhau bởi dấu phẩy (có thể bọc { })...',
      expectedSet: ['2', '4'],
      sampleSolution: '{2, 4}',
      hint: 'Bước 1 tìm $\\text{move}(\\{0, 1, 3\\}, a)$ trước; Bước 2 đừng quên lan tiếp cung $\\varepsilon$ đi ra từ nút đích!',
      explanation: 'Trong $\\{0, 1, 3\\}$, chỉ có nút `1` có cung nhãn `a` đi tới `2`, nên $\\text{move}(S_0, a) = \\{2\\}$. Sau đó lấy bao đóng rỗng: từ `2` có cung `2 —ε→ 4`, do đó $S_1 = \\varepsilon\\text{-closure}(\\{2\\}) = \\{2, 4\\}$.'
    },

    /* ==================== BÀI 3: SUBSET CONSTRUCTION ==================== */
    {
      id: 'drill-subset-1',
      lessonId: 'nfa-dfa',
      title: 'Tính cận trên số trạng thái Complete DFA từ NFA có 6 trạng thái',
      difficulty: 'Cơ bản',
      kind: 'number',
      prompt: 'Theo Định lý tương đương Rabin–Scott (Subset Construction), nếu một NFA có đúng **$N = 6$ trạng thái**, thì Complete DFA tương đương sau khi chuyển đổi có **tối đa bao nhiêu trạng thái** (tính cả trạng thái tập rỗng $\\emptyset$)?',
      placeholder: 'Nhập 1 số nguyên...',
      expectedNumber: 64,
      tol: 0,
      sampleSolution: '64',
      hint: 'Mỗi trạng thái của DFA là một tập con của tập trạng thái NFA. Một tập có $N$ phần tử có tổng cộng $2^N$ tập con.',
      explanation: 'Cận trên lý thuyết số trạng thái của Complete DFA tương đương là $|\\mathcal{P}(Q_N)| = 2^{|Q_N|} = 2^6 = \\mathbf{64}$ trạng thái.'
    },
    {
      id: 'drill-subset-2',
      lessonId: 'nfa-dfa',
      title: 'Tính một bước Subset Construction trên NFA Slide 4.45',
      difficulty: 'Trung bình',
      kind: 'set',
      prompt: 'Cho NFA có bảng chuyển: `0 —a→ {0, 1}`, `0 —b→ {0}`, `1 —b→ {2}`, `2` không có cung đi ra. Khi đang ở trạng thái tập con **$S = \\{0, 1\\}$** của DFA, hãy tính trạng thái kế tiếp **$\\delta_D(\\{0, 1\\}, b)$**.',
      placeholder: 'Nhập các nhãn trạng thái cách nhau bởi dấu phẩy (có thể bọc { })...',
      expectedSet: ['0', '2'],
      sampleSolution: '{0, 2}',
      hint: 'Áp dụng mẹo gộp hàng: $\\delta_D(\\{0, 1\\}, b) = \\delta_N(0, b) \\cup \\delta_N(1, b)$.',
      explanation: 'Lấy hợp hai ô ở cột `b`: $\\delta_N(0, b) \\cup \\delta_N(1, b) = \\{0\\} \\cup \\{2\\} = \\mathbf{\\{0, 2\\}}$.'
    },

    /* ==================== BÀI 4: MIN-DFA & PRODUCT ==================== */
    {
      id: 'drill-min-1',
      lessonId: 'min-dfa',
      title: 'Đếm số trạng thái minDFA tối tiểu cho ngôn ngữ có độ dài chia hết cho 3',
      difficulty: 'Cơ bản',
      kind: 'number',
      prompt: 'Trên bảng chữ cái $\\Sigma = \\{a, b\\}$, xét ngôn ngữ $L = \\{w \\in \\Sigma^* \\mid |w| \\equiv 0 \\pmod{3}\\}$ (gồm các chuỗi có độ dài chia hết cho 3). **Complete minDFA** nhận diện $L$ có đúng bao nhiêu trạng thái?',
      placeholder: 'Nhập 1 số nguyên...',
      expectedNumber: 3,
      tol: 0,
      sampleSolution: '3',
      hint: 'Máy chỉ cần ghi nhớ số dư của độ dài chuỗi khi chia cho 3: có đúng mấy số dư khả dĩ?',
      explanation: 'Ta cần đúng **3 trạng thái** tương ứng với 3 số dư độ dài khi chia cho 3 là $0, 1, 2$ (với $q_0$ là trạng thái khởi đầu đồng thời là trạng thái chấp nhận duy nhất). Không thể gộp bất kỳ cặp nào vì chúng cần số ký tự khác nhau để chia hết cho 3.'
    },
    {
      id: 'drill-min-2',
      lessonId: 'min-dfa',
      title: 'Đếm số trạng thái chấp nhận của Product Automaton (Phép Hợp)',
      difficulty: 'Trung bình',
      kind: 'number',
      prompt: 'Cho Complete DFA $M_1$ có $3$ trạng thái (trong đó $|F_1| = 1$) và Complete DFA $M_2$ có $4$ trạng thái (trong đó $|F_2| = 2$). Trong đồ thị tích đầy đủ $Q_1 \\times Q_2$ (gồm $12$ cặp trạng thái) xây dựng cho **phép Hợp $L(M_1) \\cup L(M_2)$**, có tổng cộng **bao nhiêu cặp trạng thái chấp nhận**?',
      placeholder: 'Nhập 1 số nguyên...',
      expectedNumber: 8,
      tol: 0,
      sampleSolution: '8',
      hint: 'Dùng nguyên lý bù trừ hoặc đếm số cặp KHÔNG được chấp nhận ($p \\notin F_1$ VÀ $q \\notin F_2$) rồi lấy $12$ trừ đi!',
      explanation: 'Số cặp bị từ chối đồng thời bởi cả hai máy là $|Q_1 \\setminus F_1| \\times |Q_2 \\setminus F_2| = (3 - 1) \\times (4 - 2) = 2 \\times 2 = 4$ cặp. Vậy số cặp chấp nhận cho phép Hợp là $12 - 4 = \\mathbf{8}$ cặp (hoặc tính trực tiếp $1\\cdot 4 + 3\\cdot 2 - 1\\cdot 2 = 8$).'
    },

    /* ==================== BÀI 5: GTG, PUMPING & ILP ==================== */
    {
      id: 'drill-gtg-1',
      lessonId: 'fa-regex',
      title: 'Giải phương trình ngôn ngữ bằng Bổ đề Arden',
      difficulty: 'Cơ bản',
      kind: 'regex',
      prompt: 'Áp dụng **Bổ đề Arden**, hãy tìm nghiệm duy nhất $X$ của phương trình ngôn ngữ:\n$$X = (a + b)X + ab$$\n*(Nhập nghiệm dưới dạng Biểu thức Chính quy — hệ thống sẽ kiểm tra tương đương tự động!)*',
      placeholder: 'Nhập Regex (dùng + cho hợp, * cho Kleene star, ghép liền cho nối)...',
      expectedRegex: '(a+b)*ab',
      sampleSolution: '(a+b)*ab',
      hint: 'Đối chiếu với dạng chuẩn $X = A X + B$ (với $A = a + b$ không chứa $\\varepsilon$, và $B = ab$). Nghiệm duy nhất là $X = A^* B$.',
      explanation: 'Vì $A = a + b$ không chứa chuỗi rỗng $\\varepsilon$, theo Bổ đề Arden phương trình $X = AX + B$ có nghiệm duy nhất là **$X = A^* B = (a + b)^* ab$**.'
    },
    {
      id: 'drill-gtg-2',
      lessonId: 'fa-regex',
      title: 'Chọn giá trị i phá vỡ ngôn ngữ L = {aⁿ bᵐ | n > m} bằng Pumping Lemma',
      difficulty: 'Trung bình',
      kind: 'select',
      prompt: 'Để chứng minh $L = \\{a^n b^m \\mid n > m \\ge 0\\}$ không chính quy, ta chọn chuỗi $w = a^{p+1} b^p \\in L$. Với mọi cách tách $w = xyz$ thỏa $|xy| \\le p$ và $|y| = k \\ge 1$ (nên $y = a^k$), ta **bắt buộc phải chọn giá trị $i$ nào** để chắc chắn thu được $xy^i z \\notin L$?',
      choices: [
        'Chọn i = 0 (bơm xuống để giảm số chữ a còn p + 1 − k ≤ p)',
        'Chọn i = 1 (giữ nguyên chuỗi gốc)',
        'Chọn i = 2 (bơm lên để tăng số chữ a thành p + 1 + k)',
        'Chọn i = 3 (bơm lên 3 lần)'
      ],
      expectedChoice: 0,
      sampleSolution: 'i = 0',
      hint: 'Nếu bạn bơm lên ($i \\ge 2$), số chữ `a` tăng thêm thành $p + 1 + (i-1)k > p$, vẫn thỏa điều kiện $n > m$ nên chưa gây mâu thuẫn!',
      explanation: 'Vì $y = a^k$ ($k \\ge 1$), chỉ khi chọn **$i = 0$** ta mới thu được $xy^0 z = a^{p+1-k} b^p$. Do $k \\ge 1$, số chữ `a` giảm còn $p + 1 - k \\le p$, vi phạm nghiêm ngặt điều kiện $n > m$!'
    },

    /* ==================== BÀI 6: SAI PHÂN 1D & COBWEB ==================== */
    {
      id: 'drill-d1-1',
      lessonId: 'discrete-1d',
      title: 'Tính liều tồn dư cân bằng a* của bài toán thuốc Digoxin (Ex 1.2)',
      difficulty: 'Cơ bản',
      kind: 'number',
      prompt: 'Lượng thuốc Digoxin trong máu tuân theo phương trình sai phân tuyến tính:\n$$a_{n+1} = 0.7\\, a_n + 2.25, \\qquad a_0 = 0$$\nHãy tính **giá trị cân bằng dài hạn $a^* = \\lim_{n \\to \\infty} a_n$** (đơn vị mg).',
      placeholder: 'Nhập giá trị số hoặc phân số (dạng a/b)...',
      expectedNumber: 7.5,
      tol: 0.02,
      sampleSolution: '7.5',
      hint: 'Vì $|r| = 0.7 < 1$, hệ hội tụ về điểm cân bằng duy nhất $a^* = \\frac{b}{1 - r}$.',
      explanation: 'Thay $r = 0.7$ và $b = 2.25$ vào công thức $a^* = \\frac{b}{1 - r} = \\frac{2.25}{1 - 0.7} = \\frac{2.25}{0.3} = \\mathbf{7.5\\text{ mg}}$.'
    },
    {
      id: 'drill-d1-2',
      lessonId: 'discrete-1d',
      title: 'Tính đạo hàm f\'(1) của Logistic Rời rạc tại r = 1.6 và xét ổn định',
      difficulty: 'Trung bình',
      kind: 'number',
      prompt: 'Xét mô hình Logistic rời rạc $u_{n+1} = f(u_n) = u_n + r\\, u_n(1 - u_n)$ với **$r = 1.6$**. Hãy tính chính xác giá trị đạo hàm **$f\'(1)$** tại điểm cân bằng $u^* = 1$.',
      placeholder: 'Nhập giá trị số hoặc phân số (dạng a/b)...',
      expectedNumber: -0.6,
      tol: 0.01,
      sampleSolution: '-0.6',
      hint: 'Tính đạo hàm $f\'(u) = 1 + r - 2ru$, rồi thay $u = 1$ và $r = 1.6$.',
      explanation: 'Ta có $f\'(u) = 1 + r - 2ru \\implies f\'(1) = 1 - r = 1 - 1.6 = \\mathbf{-0.6}$. Vì $-1 < -0.6 < 0$, điểm cân bằng $u^* = 1$ là **ổn định dao động tắt dần**.'
    },

    /* ==================== BÀI 7: MARKOV 2D & SIR ==================== */
    {
      id: 'drill-d2-1',
      lessonId: 'discrete-2d',
      title: 'Tính nhẩm Trạng thái dừng (x*, y*) của bài toán Thuê xe Markov 2×2',
      difficulty: 'Cơ bản',
      kind: 'pair',
      prompt: 'Một hãng thuê xe có $N = 1400$ xe ở Hà Nội ($x_n$) và Sài Gòn ($y_n$) với ma trận chuyển theo cột:\n$$A = \\begin{pmatrix} 0.7 & 0.4 \\\\ 0.3 & 0.6 \\end{pmatrix}$$\nHãy nhập cặp tọa độ **trạng thái dừng $(x^*, y^*)$** dài hạn của hai thành phố.',
      placeholder: 'Nhập cặp x*, y* cách nhau bởi dấu phẩy (có thể bọc ngoặc đơn)...',
      expectedPair: [800, 600],
      tol: 0.5,
      sampleSolution: '(800, 600)',
      hint: 'Dùng mẹo đổi chéo tỷ lệ: $p = 1 - 0.7 = 0.3$, $q = 0.4 \\implies x^* = \\frac{q}{p+q} N$, $y^* = \\frac{p}{p+q} N$.',
      explanation: 'Ta có $p = 0.3, q = 0.4 \\implies p + q = 0.7$. Suy ra $x^* = \\frac{0.4}{0.7} \\times 1400 = \\mathbf{800}$ và $y^* = \\frac{0.3}{0.7} \\times 1400 = \\mathbf{600}$.'
    },
    {
      id: 'drill-d2-2',
      lessonId: 'discrete-2d',
      title: 'Tính hệ số lây nhiễm cơ bản R₀ trong Mô hình dịch bệnh SIR',
      difficulty: 'Trung bình',
      kind: 'number',
      prompt: 'Trong mô hình SIR rời rạc có $S_0 = 500$ người dễ nhiễm, hệ số lây truyền $a = 0.0012$ và thời gian hồi phục trung bình là **$4$ ngày** (tức $r = 1/4 = 0.25$). Hãy tính **hệ số lây nhiễm cơ bản $R_0 = \\frac{a S_0}{r}$**.',
      placeholder: 'Nhập giá trị số hoặc phân số (dạng a/b)...',
      expectedNumber: 2.4,
      tol: 0.02,
      sampleSolution: '2.4',
      hint: 'Thay trực tiếp $a = 0.0012$, $S_0 = 500$ và $r = 0.25$ vào công thức $R_0 = a S_0 / r$.',
      explanation: 'Ta tính $R_0 = \\frac{0.0012 \\times 500}{0.25} = \\frac{0.6}{0.25} = \\mathbf{2.4} > 1$, suy ra dịch sẽ bùng phát ngay từ bước đầu và đạt đỉnh khi $S_n$ giảm xuống ngang ngưỡng $r/a \\approx 208.3$ người.'
    },

    /* ==================== BÀI 8: ODE 1D & EULER / RK4 ==================== */
    {
      id: 'drill-o1-1',
      lessonId: 'ode-1d',
      title: 'Tìm ngưỡng đánh bắt tới hạn h_c trong Mô hình Đánh bắt Logistic',
      difficulty: 'Cơ bản',
      kind: 'number',
      prompt: 'Một quần thể cá tuân theo phương trình đánh bắt Logistic:\n$$\\frac{dP}{dt} = 0.6\\, P\\left(1 - \\frac{P}{2000}\\right) - h$$\nHãy tính **sản lượng đánh bắt tới hạn $h_c$** (tấn/năm) — nếu đánh bắt vượt quá ngưỡng này đàn cá sẽ tuyệt chủng.',
      placeholder: 'Nhập giá trị số hoặc phân số (dạng a/b)...',
      expectedNumber: 300,
      tol: 0.1,
      sampleSolution: '300',
      hint: 'Đỉnh parabol đạt tại $P = K/2$ với giá trị cực đại $h_c = \\frac{r K}{4}$.',
      explanation: 'Với $r = 0.6$ và $K = 2000$, ngưỡng tới hạn là $h_c = \\frac{r K}{4} = \\frac{0.6 \\times 2000}{4} = \\mathbf{300}$ tấn/năm (đạt tại mật độ $P^* = K/2 = 1000$).'
    },
    {
      id: 'drill-o1-2',
      lessonId: 'ode-1d',
      title: 'Tính 1 bước Phương pháp Euler tường minh cho Logistic ODE',
      difficulty: 'Trung bình',
      kind: 'number',
      prompt: 'Cho bài toán giá trị ban đầu $\\dot{x} = f(x) = 0.5\\, x(1 - x/100)$ với $x(0) = 10$ (Bài tập 3.3 Lecture 3). Sử dụng **phương pháp Euler** với bước nhảy **$h = 1$**, hãy tính giá trị xấp xỉ **$x_1 \\approx x(1)$**.',
      placeholder: 'Nhập giá trị số hoặc phân số (dạng a/b)...',
      expectedNumber: 14.5,
      tol: 0.02,
      sampleSolution: '14.5',
      hint: 'Áp dụng công thức Euler: $x_1 = x_0 + h \\cdot f(x_0)$, trong đó $f(10) = 0.5 \\times 10 \\times (1 - 10/100)$.',
      explanation: 'Ta tính độ dốc tại $t_0 = 0$: $f(10) = 5 \\times 0.9 = 4.5$. Suy ra $x_1 = 10 + 1 \\times 4.5 = \\mathbf{14.5}$.'
    },

    /* ==================== BÀI 9: ODE 2D & JACOBIAN ==================== */
    {
      id: 'drill-o2-1',
      lessonId: 'ode-2d',
      title: 'Tính cặp (τ, Δ) của Ma trận Jacobian tại cân bằng nội Lotka–Volterra',
      difficulty: 'Cơ bản',
      kind: 'pair',
      prompt: 'Cho hệ Lotka–Volterra $\\dot{x} = x(2 - y)$, $\\dot{y} = y(-1 + x)$ với điểm cân bằng nội $(x^*, y^*) = (1, 2)$. Hãy tính **Vết $\\tau = \\text{tr } J(1, 2)$** và **Định thức $\\Delta = \\det J(1, 2)$**, nhập dưới dạng cặp `τ, Δ`.',
      placeholder: 'Nhập cặp τ, Δ cách nhau bởi dấu phẩy (có thể bọc ngoặc đơn)...',
      expectedPair: [0, 2],
      tol: 0.01,
      sampleSolution: '(0, 2)',
      hint: 'Lập ma trận $J(x, y) = \\begin{pmatrix} 2 - y & -x \\\\ y & -1 + x \\end{pmatrix}$, thay $(1, 2)$ vào rồi tính $\\tau = J_{11}+J_{22}$ và $\\Delta = J_{11}J_{22} - J_{12}J_{21}$.',
      explanation: 'Thay $(1, 2)$ vào Jacobian ta có $J(1, 2) = \\begin{pmatrix} 0 & -1 \\\\ 2 & 0 \\end{pmatrix}$. Suy ra $\\tau = 0 + 0 = \\mathbf{0}$ và $\\Delta = 0\\cdot 0 - (-1)(2) = \\mathbf{2}$ (nên $(1, 2)$ là **Tâm — Center**).'
    },
    {
      id: 'drill-o2-2',
      lessonId: 'ode-2d',
      title: 'Phân loại điểm cân bằng 2D qua Biểu đồ Poincaré (τ, Δ)',
      difficulty: 'Trung bình',
      kind: 'select',
      prompt: 'Tại một điểm cân bằng $(x^*, y^*)$ của hệ ODE 2D, ta tính được ma trận Jacobian $J(x^*, y^*) = \\begin{pmatrix} -1 & -2 \\\\ 3 & -1 \\end{pmatrix}$. Hãy xác định **chính xác loại điểm cân bằng** này!',
      choices: [
        'Nút ổn định (Stable Node)',
        'Xoáy ổn định (Stable Spiral)',
        'Điểm Yên ngựa (Saddle)',
        'Xoáy không ổn định (Unstable Spiral)'
      ],
      expectedChoice: 1,
      sampleSolution: 'Xoáy ổn định (Stable Spiral)',
      hint: 'Tính $\\tau = (-1) + (-1)$, $\\Delta = (-1)(-1) - (-2)(3)$, rồi kiểm tra dấu của $\\Delta$, dấu của $\\tau$ và dấu biệt thức $\\tau^2 - 4\\Delta$.',
      explanation: 'Ta có $\\tau = -2 < 0$, $\\Delta = 1 - (-6) = 7 > 0$ và $\\tau^2 - 4\\Delta = 4 - 28 = -24 < 0$ (trị riêng phức liên hợp $-1 \\pm i\\sqrt{6}$ có phần thực âm). Theo Biểu đồ Poincaré, đây là **Xoáy ổn định (Stable Spiral)**!'
    }
  ];

  /* -------------------- REAL SEMANTIC AUTO-GRADER -------------------- */
  function evaluateDrill(drill, userInput) {
    if (!drill) return { ok: false, message: 'Không tìm thấy bài tập.' };

    if (drill.kind === 'regex') {
      const raw = String(userInput ?? '').trim();
      if (!raw) return { ok: false, message: 'Hãy nhập một Biểu thức Chính quy trước khi kiểm tra!' };
      const AE = global.AutomataEngine;
      if (!AE || !AE.checkEquivalence) {
        return { ok: false, message: 'Thiếu AutomataEngine để kiểm tra tương đương Regex.' };
      }
      try {
        const res = AE.checkEquivalence(raw, drill.expectedRegex);
        if (res.equivalent) {
          markSolved(drill.id);
          return {
            ok: true,
            message: `Chính xác tuyệt đối! Biểu thức \`${raw}\` tương đương 100% ngôn ngữ với đáp án chuẩn \`${drill.sampleSolution}\` (đã kiểm chứng bằng minDFA đẳng cấu).`
          };
        }
        const ce = AE.formatWord ? AE.formatWord(res.counterExample) : (res.counterExample || 'ε');
        const side = res.counterExampleIn1
          ? `chuỗi \`${ce}\` thuộc biểu thức bạn nhập nhưng KHÔNG thuộc ngôn ngữ yêu cầu`
          : `chuỗi \`${ce}\` thuộc ngôn ngữ yêu cầu nhưng biểu thức bạn nhập lại KHÔNG nhận diện được`;
        return {
          ok: false,
          message: `Chưa tương đương! **Phản ví dụ ngắn nhất:** ${side}.`
        };
      } catch (err) {
        return { ok: false, message: `Lỗi cú pháp Regex: ${err.message}. (Hãy dùng \`+\` cho hợp và \`*\` cho lặp Kleene.)` };
      }
    }

    if (drill.kind === 'set') {
      const got = normalizeStateSet(userInput);
      const exp = [...drill.expectedSet].sort();
      const same = got.length === exp.length && got.every((v, i) => v === exp[i]);
      if (same) {
        markSolved(drill.id);
        return { ok: true, message: `Chính xác! Tập trạng thái là \`{${exp.join(', ')}}\`.` };
      }
      return {
        ok: false,
        message: `Chưa khớp! Bạn đang nhập \`{${got.join(', ') || '∅'}}\` (hãy kiểm tra lại xem có sót nút nào trong $\\varepsilon$-closure hoặc phép hợp không).`
      };
    }

    if (drill.kind === 'number') {
      const val = parseNumberExpr(userInput);
      if (!Number.isFinite(val)) {
        return { ok: false, message: 'Hãy nhập một con số hợp lệ (hỗ trợ số nguyên, số thập phân dùng dấu chấm `.` hoặc phân số dạng `a/b`).' };
      }
      const tol = drill.tol ?? 0.01;
      if (Math.abs(val - drill.expectedNumber) <= tol + 1e-9) {
        markSolved(drill.id);
        return { ok: true, message: `Chính xác tuyệt đối! Kết quả bằng **${drill.sampleSolution}**.` };
      }
      return {
        ok: false,
        message: `Chưa đúng (bạn vừa nhập \`${val}\`). Hãy kiểm tra lại công thức hoặc bấm **💡 Gợi ý** bên dưới!`
      };
    }

    if (drill.kind === 'pair') {
      const pair = parsePairExpr(userInput);
      if (!pair) {
        return { ok: false, message: 'Hãy nhập đúng định dạng 2 giá trị số cách nhau bởi dấu phẩy (có thể viết `(a, b)` hoặc `a, b`).' };
      }
      const tol = drill.tol ?? 0.05;
      const ok = Math.abs(pair[0] - drill.expectedPair[0]) <= tol + 1e-9 &&
                 Math.abs(pair[1] - drill.expectedPair[1]) <= tol + 1e-9;
      if (ok) {
        markSolved(drill.id);
        return { ok: true, message: `Chính xác tuyệt đối! Cặp giá trị là **${drill.sampleSolution}**.` };
      }
      return {
        ok: false,
        message: `Chưa khớp (bạn nhập \`(${pair[0]}, ${pair[1]})\`). Chú ý đúng thứ tự hai thành phần và dấu của kết quả!`
      };
    }

    if (drill.kind === 'select') {
      const idx = Number(userInput);
      if (!Number.isInteger(idx) || idx < 0) {
        return { ok: false, message: 'Hãy chọn một phương án trước khi kiểm tra!' };
      }
      if (idx === drill.expectedChoice) {
        markSolved(drill.id);
        return { ok: true, message: `Chính xác tuyệt đối! Đáp án là **${drill.sampleSolution}**.` };
      }
      return { ok: false, message: 'Chưa chính xác! Hãy bấm **💡 Gợi ý** để kiểm tra lại lập luận rồi chọn lại nhé.' };
    }

    return { ok: false, message: 'Loại bài không hỗ trợ.' };
  }

  function getByLesson(lessonId) {
    return DRILLS.filter(d => d.lessonId === lessonId);
  }
  function getById(id) {
    return DRILLS.find(d => d.id === id) || null;
  }

  global.MMMathDrills = {
    SOLVED_KEY,
    DRAFT_KEY,
    DRILLS,
    getByLesson,
    getById,
    getSolvedSet,
    markSolved,
    getDraft,
    saveDraft,
    evaluateDrill
  };
})(typeof window !== 'undefined' ? window : globalThis);
