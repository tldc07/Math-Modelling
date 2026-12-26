/* ==========================================================================
   Math Modelling Visual Studio — 2 Full Gemini-Authored HK261 Mock Final Exams
   (2 × 25 = 50 MCQ covering Part I Automata & Part II Dynamical Systems)
   Explicitly labeled as Gemini-generated practice papers (NOT official HCMUT exams).
   Zero-build, 100% file:// safe IIFE exposing window.GeminiMockExams.
   ========================================================================== */
(function (global) {
  'use strict';

  const MOCK_SETS = [
    {
      id: 'mock_mm_1',
      name: 'Đề thi thử Cuối kỳ HK261 #1 — Chuẩn cấu trúc (Gemini tạo)',
      badge: '✨ Do Gemini tạo',
      durationMin: 90,
      description: '25 câu trắc nghiệm mô phỏng đúng cấu trúc đề Cuối kỳ CO2011 (13 câu Automata + 12 câu Hệ Động lực), phủ đủ cả 9 chuyên đề từ Regex, Subset, MinDFA, GTG/Pumping đến Cobweb, Markov, SIR, Euler/RK4 và Jacobian.'
    },
    {
      id: 'mock_mm_2',
      name: 'Đề thi thử Cuối kỳ HK261 #2 — Nâng cao & Bẫy thi (Gemini tạo)',
      badge: '✨ Do Gemini tạo',
      durationMin: 90,
      description: '25 câu trắc nghiệm tập trung vào các bẫy kinh điển CO2011: ∅*, đảo F trên NFA, trạng thái không đến được, Pumping bơm xuống i=0, Regular→ILP, dạng Logistic nhân vs cộng, A-stable, Cạnh tranh 2 loài & Nguyên lý Volterra.'
    }
  ];

  const SRC1 = '✨ Đề thi thử do Gemini tạo — HK261 Mock #1 (không phải đề thi thật HCMUT)';
  const SRC2 = '✨ Đề thi thử do Gemini tạo — HK261 Mock #2 (không phải đề thi thật HCMUT)';

  const MOCK_QUESTIONS = [
    /* ======================================================================
       MOCK #1 — 25 CÂU CHUẨN CẤU TRÚC CUỐI KỲ CO2011 (13 Automata + 12 Dynamics)
       ====================================================================== */
    {
      id: 'mm1-q01', examSet: 'mock_mm_1', topic: 'regex-lang', source: SRC1,
      title: 'Phép nối và bao đóng với tập rỗng ∅',
      question: 'Cho ngôn ngữ $L = \\{a, ab\\}$ và ngôn ngữ rỗng $\\emptyset$. Tập hợp nào sau đây bằng kết quả của biểu thức $(L \\cdot \\emptyset) \\cup (\\emptyset^* \\cdot L)$?',
      options: ['$\\emptyset$', '$\\{\\varepsilon\\}$', '$\\{a, ab\\}$', '$\\{\\varepsilon, a, ab\\}$'],
      answer: 2,
      explanation: 'Ta có $L \\cdot \\emptyset = \\emptyset$ và $\\emptyset^* = \\{\\varepsilon\\}$, suy ra $\\emptyset^* \\cdot L = \\{\\varepsilon\\} \\cdot L = L = \\{a, ab\\}$. Hợp với $\\emptyset$ vẫn thu được $\\{a, ab\\}$.'
    },
    {
      id: 'mm1-q02', examSet: 'mock_mm_1', topic: 'regex-lang', source: SRC1,
      title: 'Tách chuỗi kiểm tra w ∈ L³',
      question: 'Cho ngôn ngữ $L = \\{a, ba, bb\\}$. Chuỗi nào sau đây thuộc lũy thừa **$L^3$** (ghép từ đúng 3 chuỗi của $L$)?',
      options: ['`babb`', '`ababa`', '`bbba`', '`abbb`'],
      answer: 1,
      explanation: 'Kiểm tra cách tách đúng 3 mảnh thuộc $L = \\{a, ba, bb\\}$:\n- `ababa` $= a \\cdot ba \\cdot ba$ (đúng 3 mảnh $\\in L^3$ ✓).\n- `babb` $= ba \\cdot bb$ (chỉ 2 mảnh, không tách được thành 3 mảnh).\n- `bbba` $= bb \\cdot ba$ (chỉ 2 mảnh).\n- `abbb` $= a \\cdot b \\cdot bb$ (không hợp lệ vì `b` $\\notin L$).'
    },
    {
      id: 'mm1-q03', examSet: 'mock_mm_1', topic: 'regex-lang', source: SRC1,
      title: 'Rút gọn biểu thức chính quy bằng Đại số Kleene',
      question: 'Biểu thức chính quy $E = (a^* + b^*)^* + \\emptyset b^*$ tương đương với biểu thức nào dưới đây?',
      options: ['$a^* b^*$', '$(a + b)^*$', '$(a + b)^+$', '$a^* + b^*$'],
      answer: 1,
      explanation: 'Vì $\\emptyset b^* = \\emptyset$, ta có $E = (a^* + b^*)^*$. Áp dụng quy tắc gộp sao (Denesting), $(a^* + b^*)^* = (a + b)^*$.'
    },
    {
      id: 'mm1-q04', examSet: 'mock_mm_1', topic: 'fa-sim', source: SRC1,
      title: 'Truy vết DFA đếm số bit 1 chia hết cho 3',
      question: 'Xét Complete DFA trên $\\Sigma = \\{0, 1\\}$ với $Q = \\{q_0, q_1, q_2\\}$, khởi đầu $q_0$, chấp nhận $F = \\{q_0\\}$, quy tắc: đọc `0` giữ nguyên trạng thái, đọc `1` chuyển vòng $q_0 \\to q_1 \\to q_2 \\to q_0$. Chuỗi nào sau đây được **CHẤP NHẬN**?',
      options: ['`1010`', '`01101`', '`110011`', '`00101`'],
      answer: 1,
      explanation: 'DFA chấp nhận các chuỗi có **số chữ số `1` chia hết cho 3**. Đếm số bit `1`: `1010` có 2; `01101` có **3** (chia hết cho 3 ✓); `110011` có 4; `00101` có 2.'
    },
    {
      id: 'mm1-q05', examSet: 'mock_mm_1', topic: 'fa-sim', source: SRC1,
      title: 'Tính ε-closure trong ε-NFA',
      question: 'Cho $\\varepsilon$-NFA có các cung rỗng: `q0 —ε→ q1`, `q1 —ε→ q2`, `q0 —ε→ q3` và cung ký tự `q2 —a→ q4`, `q4 —ε→ q5`. Tập trạng thái khởi đầu $S_0 = \\varepsilon\\text{-closure}(\\{q_0\\})$ là:',
      options: ['$\\{q_1, q_2, q_3\\}$', '$\\{q_0, q_1, q_3\\}$', '$\\{q_0, q_1, q_2, q_3\\}$', '$\\{q_0, q_1, q_2, q_3, q_5\\}$'],
      answer: 2,
      explanation: 'Đi từ $q_0$ qua $0, 1$ hoặc nhiều cung $\\varepsilon$: ta có $q_0$ (0 bước), $q_1$ và $q_3$ (1 bước), và từ $q_1$ đi tiếp sang $q_2$ (2 bước). Không thể đi qua cung nhãn `a`, nên $S_0 = \\{q_0, q_1, q_2, q_3\\}$.'
    },
    {
      id: 'mm1-q06', examSet: 'mock_mm_1', topic: 'nfa-dfa', source: SRC1,
      title: 'Cận trên số trạng thái DFA sau Subset Construction',
      question: 'Cho một NFA có $N = 4$ trạng thái trên bảng chữ cái $\\Sigma = \\{a, b\\}$. Theo Định lý Rabin–Scott, số trạng thái **tối đa** của Complete DFA tương đương (tính cả trạng thái tập rỗng $\\emptyset$) là:',
      options: ['$8$', '$12$', '$16$', '$24$'],
      answer: 2,
      explanation: 'Mỗi trạng thái của DFA là một tập con của tập 4 trạng thái NFA, nên số trạng thái tối đa là $2^4 = \\mathbf{16}$ (tính cả tập rỗng $\\emptyset$).'
    },
    {
      id: 'mm1-q07', examSet: 'mock_mm_1', topic: 'nfa-dfa', source: SRC1,
      title: 'Đếm số trạng thái DFA chuyển đổi từ NFA kết thúc bằng "ab"',
      question: 'Xét NFA 3 trạng thái trên $\\Sigma = \\{a, b\\}$ nhận diện chuỗi kết thúc bằng `ab`: $q_0 \\xrightarrow{a,b} q_0$, $q_0 \\xrightarrow{a} q_1$, $q_1 \\xrightarrow{b} q_2$ ($F = \\{q_2\\}$). Khi áp dụng Subset Construction bắt đầu từ $S_0 = \\{q_0\\}$, DFA thu được có đúng bao nhiêu trạng thái?',
      options: ['$2$ trạng thái', '$3$ trạng thái', '$4$ trạng thái', '$5$ trạng thái'],
      answer: 1,
      explanation: 'Chạy từng bước BFS:\n- $S_0 = \\{q_0\\}$: đọc `a` $\\to \\{q_0, q_1\\}$; đọc `b` $\\to \\{q_0\\}$.\n- $S_1 = \\{q_0, q_1\\}$: đọc `a` $\\to \\{q_0, q_1\\}$; đọc `b` $\\to \\{q_0, q_2\\}$ (Accept).\n- $S_2 = \\{q_0, q_2\\}$: đọc `a` $\\to \\{q_0, q_1\\}$; đọc `b` $\\to \\{q_0\\}$.\nKhông sinh thêm tập con nào mới $\\implies$ có đúng **3 trạng thái**.'
    },
    {
      id: 'mm1-q08', examSet: 'mock_mm_1', topic: 'min-dfa', source: SRC1,
      title: 'Số trạng thái Complete minDFA cho chuỗi chứa ít nhất 2 chữ a',
      question: 'Trên $\\Sigma = \\{a, b\\}$, ngôn ngữ $L$ gồm tất cả các chuỗi chứa **ít nhất 2 chữ `a`** có Complete minDFA gồm đúng bao nhiêu trạng thái?',
      options: ['$2$ trạng thái', '$3$ trạng thái', '$4$ trạng thái', '$5$ trạng thái'],
      answer: 1,
      explanation: 'Máy cần nhớ đúng 3 tình trạng: đã thấy **0 chữ `a`** ($q_0$), đã thấy **1 chữ `a`** ($q_1$), và đã thấy **$\\ge 2$ chữ `a`** ($q_2 \\in F$, tự lặp với cả `a, b`). Vậy minDFA có đúng **3 trạng thái**.'
    },
    {
      id: 'mm1-q09', examSet: 'mock_mm_1', topic: 'min-dfa', source: SRC1,
      title: 'Tập trạng thái chấp nhận của Product Automaton cho phép Hiệu',
      question: 'Cho hai Complete DFA $M_1 = (Q_1, \\Sigma, \\delta_1, q_{01}, F_1)$ và $M_2 = (Q_2, \\Sigma, \\delta_2, q_{02}, F_2)$. Để Product Automaton trên $Q_1 \\times Q_2$ nhận diện **phép hiệu $L(M_1) \\setminus L(M_2)$**, tập trạng thái chấp nhận $F$ phải được chọn là:',
      options: [
        '$\\{(p, q) \\mid p \\in F_1 \\land q \\in F_2\\}$',
        '$\\{(p, q) \\mid p \\in F_1 \\lor q \\in F_2\\}$',
        '$\\{(p, q) \\mid p \\in F_1 \\land q \\notin F_2\\}$',
        '$\\{(p, q) \\mid p \\notin F_1 \\land q \\in F_2\\}$'
      ],
      answer: 2,
      explanation: 'Chuỗi $w \\in L(M_1) \\setminus L(M_2)$ khi và chỉ khi $M_1$ chấp nhận ($p \\in F_1$) **và** $M_2$ từ chối ($q \\notin F_2$).'
    },
    {
      id: 'mm1-q10', examSet: 'mock_mm_1', topic: 'fa-regex', source: SRC1,
      title: 'Áp dụng Bổ đề Arden tìm Regex từ phương trình ngôn ngữ',
      question: 'Cho hệ phương trình ngôn ngữ của một DFA 2 trạng thái ($q_0$ bắt đầu, $q_1$ chấp nhận):\n$$X_0 = a X_0 + b X_1, \\qquad X_1 = b X_1 + \\varepsilon$$\nNghiệm $X_0$ (ngôn ngữ của máy) bằng biểu thức chính quy nào?',
      options: ['$a^* b^*$', '$a^* b b^*$', '$(a + b)^* b$', '$a^+ b^*$'],
      answer: 1,
      explanation: 'Giải từ phương trình thứ hai bằng Bổ đề Arden ($\\varepsilon \\notin \\{b\\}$): $X_1 = b^* \\varepsilon = b^*$. Thay vào phương trình đầu: $X_0 = a X_0 + b b^* \\implies X_0 = a^* b b^* = a^* b^+$.'
    },
    {
      id: 'mm1-q11', examSet: 'mock_mm_1', topic: 'fa-regex', source: SRC1,
      title: 'Khử trạng thái trung gian trong GTG',
      question: 'Trong đồ thị GTG, trạng thái trung gian $k$ có cung vào $i \\xrightarrow{a} k$, cung tự lặp $k \\xrightarrow{b} k$ và cung ra $k \\xrightarrow{c} j$, đồng thời giữa $i$ và $j$ đã có sẵn cung trực tiếp $i \\xrightarrow{d} j$. Sau khi khử nút $k$, nhãn mới trên cung từ $i$ tới $j$ là:',
      options: ['$d + abc$', '$d + a b^* c$', '$(d + a) b^* c$', '$d (a b^* c)^*$'],
      answer: 1,
      explanation: 'Áp dụng công thức khử nút GTG: $R\'_{ij} = R_{ij} + R_{ik}(R_{kk})^* R_{kj} = d + a b^* c$.'
    },
    {
      id: 'mm1-q12', examSet: 'mock_mm_1', topic: 'fa-regex', source: SRC1,
      title: 'Phân loại ngôn ngữ Chính quy vs Không chính quy',
      question: 'Ngôn ngữ nào sau đây **KHÔNG** phải là ngôn ngữ chính quy?',
      options: [
        '$L_1 = \\{a^n b^m \\mid n, m \\ge 0\\}$',
        '$L_2 = \\{w \\in \\{0, 1\\}^* \\mid |w| \\le 100\\}$',
        '$L_3 = \\{a^n b^{2n} \\mid n \\ge 0\\}$',
        '$L_4 = \\{w \\in \\{a, b\\}^* \\mid w \\text{ chứa đúng 3 chữ } a\\}$'
      ],
      answer: 2,
      explanation: '$L_1 = a^* b^*$ chính quy; $L_2$ là ngôn ngữ hữu hạn nên luôn chính quy; $L_4 = b^*ab^*ab^*ab^*$ chính quy. Chỉ có $L_3 = \\{a^n b^{2n}\\}$ đòi hỏi đếm $n$ không giới hạn nên **không chính quy** (chứng minh bằng Pumping Lemma với $w = a^p b^{2p}, i = 2$).'
    },
    {
      id: 'mm1-q13', examSet: 'mock_mm_1', topic: 'fa-regex', source: SRC1,
      title: 'Ràng buộc nguồn trong mô hình Regular Constraint → ILP',
      question: 'Khi trải một DFA thành Đồ thị Phân tầng (Layered DAG) qua $T$ bước thời gian $t = 0, 1, \\dots, T$ để viết ràng buộc ILP với biến luồng nhị phân $f_{t, q, a, q\'} \\in \\{0, 1\\}$, tổng tất cả các luồng đi ra khỏi đỉnh khởi đầu $(0, q_0)$ phải bằng bao nhiêu?',
      options: ['$0$', '$1$', '$T$', '$|Q|$'],
      answer: 1,
      explanation: 'Mỗi lịch làm việc hợp lệ tương ứng với đúng **1 đường đi đơn vị** xuất phát từ nút nguồn $(0, q_0)$ đến tầng chấp nhận $T$, nên ràng buộc nguồn là $\\sum_{a, q\'} f_{0, q_0, a, q\'} = 1$.'
    },
    {
      id: 'mm1-q14', examSet: 'mock_mm_1', topic: 'discrete-1d', source: SRC1,
      title: 'Nghiệm đóng và điểm cân bằng của Sai phân 1D Tuyến tính',
      question: 'Cho phương trình sai phân tuyến tính $a_{n+1} = 0.8\\, a_n + 10$ với điều kiện ban đầu $a_0 = 20$. Điểm cân bằng $a^*$ và hành vi dài hạn khi $n \\to \\infty$ là:',
      options: [
        '$a^* = 50$, dãy hội tụ đơn điệu về $50$',
        '$a^* = 50$, dãy dao động tắt dần quanh $50$',
        '$a^* = 12.5$, dãy hội tụ về $12.5$',
        '$a^* = 50$, dãy phân kỳ ra $+\\infty$'
      ],
      answer: 0,
      explanation: 'Ta tính $a^* = \\frac{b}{1 - r} = \\frac{10}{1 - 0.8} = 50$. Vì $0 < r = 0.8 < 1$, dãy $a_n = 50 - 30(0.8)^n$ **hội tụ đơn điệu** tăng dần về $50$.'
    },
    {
      id: 'mm1-q15', examSet: 'mock_mm_1', topic: 'discrete-1d', source: SRC1,
      title: 'Tính chất điểm cân bằng u* = 1 của Logistic Rời rạc',
      question: 'Xét mô hình Logistic rời rạc $u_{n+1} = u_n + r\\, u_n(1 - u_n)$ với **$r = 1.4$**. Tại điểm cân bằng $u^* = 1$, hệ có hành vi như thế nào?',
      options: [
        'Hội tụ đơn điệu về $1$',
        'Ổn định dao động tắt dần về $1$',
        'Dao động bền vững theo Chu kỳ 2',
        'Rơi vào trạng thái Hỗn loạn (Chaos)'
      ],
      answer: 1,
      explanation: 'Đạo hàm tại $u^* = 1$ là $f\'(1) = 1 - r = 1 - 1.4 = -0.4$. Vì $-1 < -0.4 < 0$, điểm cân bằng $u^* = 1$ là **ổn định dao động tắt dần**.'
    },
    {
      id: 'mm1-q16', examSet: 'mock_mm_1', topic: 'discrete-1d', source: SRC1,
      title: 'Ngưỡng rẽ nhánh Chu kỳ 2 và Hỗn loạn của Logistic Rời rạc',
      question: 'Với ánh xạ Logistic rời rạc dạng $u_{n+1} = u_n + r\\, u_n(1 - u_n)$, giá trị $r = 2.2$ nằm trong chế độ động lực nào?',
      options: [
        'Hội tụ đơn điệu về $u^* = 1$',
        'Dao động tắt dần về $u^* = 1$',
        'Chu kỳ 2 (Period-2 cycle)',
        'Hỗn loạn hoàn toàn (Chaos)'
      ],
      answer: 2,
      explanation: 'Khi $r$ vượt qua $2$ ($2 < r < 2.449$), $f\'(1) = 1 - r < -1$ làm $u^* = 1$ mất ổn định và rẽ nhánh thành **Chu kỳ 2**.'
    },
    {
      id: 'mm1-q17', examSet: 'mock_mm_1', topic: 'discrete-2d', source: SRC1,
      title: 'Trạng thái dừng của Chuỗi Markov 2×2 (Canteen A4–C6)',
      question: 'Hằng ngày có $N = 1000$ sinh viên ăn tại 2 canteen X và Y. Mỗi ngày 20% khách ở X chuyển sang Y, còn 30% khách ở Y chuyển sang X. Ma trận chuyển theo cột là $A = \\begin{pmatrix} 0.8 & 0.3 \\\\ 0.2 & 0.7 \\end{pmatrix}$. Số khách dài hạn ở trạng thái dừng $(x^*, y^*)$ là:',
      options: ['$(400, 600)$', '$(500, 500)$', '$(600, 400)$', '$(700, 300)$'],
      answer: 2,
      explanation: 'Đặt $p = 0.2$ (rời X) và $q = 0.3$ (vào X). Áp dụng công thức đổi chéo: $x^* = \\frac{q}{p+q} N = \\frac{0.3}{0.5} \\times 1000 = \\mathbf{600}$, $y^* = \\frac{0.2}{0.5} \\times 1000 = \\mathbf{400}$.'
    },
    {
      id: 'mm1-q18', examSet: 'mock_mm_1', topic: 'discrete-2d', source: SRC1,
      title: 'Trị riêng thứ hai λ₂ quyết định tốc độ hội tụ Markov 2×2',
      question: 'Với ma trận Markov $A = \\begin{pmatrix} 0.8 & 0.3 \\\\ 0.2 & 0.7 \\end{pmatrix}$ ở câu trên, hai trị riêng $\\lambda_1, \\lambda_2$ của $A$ là:',
      options: ['$\\lambda_1 = 1,\\; \\lambda_2 = 0.5$', '$\\lambda_1 = 1,\\; \\lambda_2 = 0.1$', '$\\lambda_1 = 0.8,\\; \\lambda_2 = 0.7$', '$\\lambda_1 = 1,\\; \\lambda_2 = -0.5$'],
      answer: 0,
      explanation: 'Vì tổng mỗi cột bằng 1 nên luôn có $\\lambda_1 = 1$. Trị riêng thứ hai là $\\lambda_2 = \\text{tr } A - 1 = 0.8 + 0.7 - 1 = \\mathbf{0.5}$.'
    },
    {
      id: 'mm1-q19', examSet: 'mock_mm_1', topic: 'discrete-2d', source: SRC1,
      title: 'Ngưỡng bùng phát dịch bệnh R₀ trong mô hình SIR rời rạc',
      question: 'Trong mô hình SIR rời rạc với $S_0 = 800$, hệ số lây nhiễm $a = 0.0005$ và tỷ lệ hồi phục $r = 0.25$ mỗi ngày. Hệ số lây nhiễm cơ bản $R_0$ bằng bao nhiêu và dịch có bùng phát không?',
      options: [
        '$R_0 = 1.6 > 1$ — Dịch bùng phát',
        '$R_0 = 0.8 < 1$ — Dịch tự tắt',
        '$R_0 = 2.0 > 1$ — Dịch bùng phát',
        '$R_0 = 0.16 < 1$ — Dịch tự tắt'
      ],
      answer: 0,
      explanation: 'Ta tính $R_0 = \\frac{a S_0}{r} = \\frac{0.0005 \\times 800}{0.25} = \\frac{0.4}{0.25} = \\mathbf{1.6} > 1$, nên số ca nhiễm tăng ngay từ ngày đầu (dịch bùng phát).'
    },
    {
      id: 'mm1-q20', examSet: 'mock_mm_1', topic: 'ode-1d', source: SRC1,
      title: 'Phân loại cân bằng trên Đường pha (Phase Line)',
      question: 'Cho ODE 1D tự trị $\\dot{x} = f(x) = x(2 - x)(x - 5)$ có 3 điểm cân bằng $x^* = 0, 2, 5$. Điểm cân bằng nào là **ỔN ĐỊNH (Hút)**?',
      options: ['Chỉ $x^* = 0$ và $x^* = 5$', 'Chỉ $x^* = 2$', 'Cả $x^* = 0, 2, 5$', 'Không có điểm cân bằng ổn định nào'],
      answer: 0,
      explanation: 'Xét dấu của $f(x) = x(2 - x)(x - 5)$ trên từng khoảng:\n- $x < 0$: $f(-1) = (-1)(3)(-6) = +18 > 0$ (mũi tên sang phải).\n- $0 < x < 2$: $f(1) = (1)(1)(-4) = -4 < 0$ (mũi tên sang trái) $\\implies$ hai phía kẹp chặt vào **$x^* = 0$ (Ổn định)**.\n- $2 < x < 5$: $f(3) = (3)(-1)(-2) = +6 > 0$ (mũi tên sang phải) $\\implies$ **$x^* = 2$ đẩy ra 2 phía (Không ổn định)**.\n- $x > 5$: $f(6) = (6)(-4)(1) = -24 < 0$ (mũi tên sang trái) $\\implies$ hai phía kẹp chặt vào **$x^* = 5$ (Ổn định)**.\nVậy hai điểm cân bằng ổn định là **$x^* = 0$ và $x^* = 5$**.'
    },
    {
      id: 'mm1-q21', examSet: 'mock_mm_1', topic: 'ode-1d', source: SRC1,
      title: 'Ngưỡng đánh bắt sụp đổ h_c = rK/4',
      question: 'Quần thể cá tuân theo phương trình đánh bắt $\\dot{P} = 0.8\\, P(1 - P/500) - h$. Nếu tốc độ đánh bắt là **$h = 110$** tấn/năm thì điều gì xảy ra với đàn cá về dài hạn?',
      options: [
        'Ổn định ở mức trên $250$ tấn',
        'Ổn định tại đúng điểm bán ổn định $P^* = 250$ tấn',
        'Sụp đổ tuyệt chủng về $0$ bất kể lượng cá ban đầu',
        'Dao động tuần hoàn quanh $250$ tấn'
      ],
      answer: 2,
      explanation: 'Ngưỡng đánh bắt tối đa là $h_c = \\frac{rK}{4} = \\frac{0.8 \\times 500}{4} = \\mathbf{100}$ tấn/năm. Vì $h = 110 > h_c = 100$, parabol chìm hẳn xuống dưới trục hoành ($\\dot{P} < 0$ mọi nơi) nên đàn cá **tuyệt chủng về 0**.'
    },
    {
      id: 'mm1-q22', examSet: 'mock_mm_1', topic: 'ode-1d', source: SRC1,
      title: 'Tính 1 bước phương pháp Heun (RK2)',
      question: 'Giải bài toán $\\dot{x} = x + t$ với $x(0) = 1$ bằng **phương pháp Heun (RK2)** với bước nhảy $h = 0.5$. Giá trị xấp xỉ $x_1 \\approx x(0.5)$ bằng bao nhiêu?',
      options: ['$1.500$', '$1.750$', '$1.875$', '$2.000$'],
      answer: 1,
      explanation: 'Tính từng bước Heun tại $t_0 = 0, x_0 = 1, h = 0.5$:\n1. $k_1 = f(0, 1) = 1 + 0 = 1$.\n2. Dự đoán Euler: $\\tilde{x} = 1 + 0.5(1) = 1.5$.\n3. $k_2 = f(0.5, 1.5) = 1.5 + 0.5 = 2.0$.\n4. Hiệu chỉnh: $x_1 = 1 + \\frac{0.5}{2}(1 + 2.0) = 1 + 0.75 = \\mathbf{1.750}$.'
    },
    {
      id: 'mm1-q23', examSet: 'mock_mm_1', topic: 'ode-2d', source: SRC1,
      title: 'Tìm điểm cân bằng nội của hệ ODE 2D từ Nullclines',
      question: 'Cho hệ ODE 2D: $\\dot{x} = x(6 - 2x - y)$ và $\\dot{y} = y(4 - x - y)$. Tọa độ điểm cân bằng nội $(x^*, y^*)$ (với $x^* > 0, y^* > 0$) là:',
      options: ['$(1, 3)$', '$(2, 2)$', '$(3, 1)$', '$(2, 3)$'],
      answer: 1,
      explanation: 'Với $x, y > 0$, giải hệ nullclines: $2x + y = 6$ và $x + y = 4$. Trừ hai phương trình được $x^* = 2$, suy ra $y^* = 4 - 2 = 2$. Vậy điểm cân bằng nội là **$(2, 2)$**.'
    },
    {
      id: 'mm1-q24', examSet: 'mock_mm_1', topic: 'ode-2d', source: SRC1,
      title: 'Phân loại điểm cân bằng theo Vết τ và Định thức Δ',
      question: 'Tại một điểm cân bằng $(x^*, y^*)$, ma trận Jacobian là $J = \\begin{pmatrix} 1 & 2 \\\\ 3 & -1 \\end{pmatrix}$. Điểm cân bằng này thuộc loại nào trên Biểu đồ Poincaré?',
      options: [
        'Tâm (Center)',
        'Xoáy ổn định (Stable Spiral)',
        'Điểm Yên ngựa (Saddle)',
        'Nút không ổn định (Unstable Node)'
      ],
      answer: 2,
      explanation: 'Ta có $\\tau = 1 + (-1) = 0$ nhưng định thức $\\Delta = (1)(-1) - (2)(3) = -1 - 6 = \\mathbf{-7} < 0$. Bất kỳ khi nào $\\Delta < 0$, hai trị riêng thực trái dấu ($\\pm \\sqrt{7}$) nên đây chắc chắn là **Điểm Yên ngựa (Saddle)** — đừng nhìn thấy $\\tau = 0$ mà nhầm thành Tâm!'
    },
    {
      id: 'mm1-q25', examSet: 'mock_mm_1', topic: 'ode-2d', source: SRC1,
      title: 'Phân loại Xoáy ổn định vs Nút ổn định bằng Parabol Δ = τ²/4',
      question: 'Tại điểm cân bằng của một hệ ODE 2D, ma trận Jacobian có $\\tau = -6$ và $\\Delta = 8$. Điểm cân bằng thuộc loại nào?',
      options: [
        'Nút ổn định (Stable Node)',
        'Xoáy ổn định (Stable Spiral)',
        'Nút không ổn định (Unstable Node)',
        'Điểm Yên ngựa (Saddle)'
      ],
      answer: 0,
      explanation: 'Kiểm tra 3 bước: $\\Delta = 8 > 0$, $\\tau = -6 < 0$ (ổn định tiệm cận), và biệt thức $\\tau^2 - 4\\Delta = 36 - 32 = 4 > 0$ (hai trị riêng thực âm $\\lambda_1 = -2, \\lambda_2 = -4$). Do đó đây là **Nút ổn định (Stable Node)**.'
    },

    /* ======================================================================
       MOCK #2 — 25 CÂU NÂNG CAO & BẪY THI CO2011 (13 Automata + 12 Dynamics)
       ====================================================================== */
    {
      id: 'mm2-q01', examSet: 'mock_mm_2', topic: 'regex-lang', source: SRC2,
      title: 'Bẫy tính phân phối giữa Phép nối và Phép giao',
      question: 'Phát biểu nào sau đây là **SAI** với mọi ngôn ngữ $L_1, L_2, L_3 \\subseteq \\Sigma^*$ bất kỳ?',
      options: [
        '$L_1(L_2 \\cup L_3) = L_1 L_2 \\cup L_1 L_3$',
        '$L_1(L_2 \\cap L_3) \\subseteq L_1 L_2 \\cap L_1 L_3$',
        '$L_1(L_2 \\cap L_3) = L_1 L_2 \\cap L_1 L_3$',
        '$(L_1^*)^* = L_1^*$'
      ],
      answer: 2,
      explanation: 'Phép nối **KHÔNG** phân phối theo dấu bằng với phép giao! Phản ví dụ: $L_1 = \\{a, ab\\}, L_2 = \\{bc\\}, L_3 = \\{c\\} \\implies L_1(L_2 \\cap L_3) = \\emptyset$ nhưng `abc` $\\in L_1 L_2 \\cap L_1 L_3$.'
    },
    {
      id: 'mm2-q02', examSet: 'mock_mm_2', topic: 'regex-lang', source: SRC2,
      title: 'Phân biệt Regex chứa chuỗi rỗng ε',
      question: 'Cặp Biểu thức Chính quy nào sau đây **KHÔNG tương đương** với nhau?',
      options: [
        '$a(ba)^*$ và $(ab)^* a$',
        '$(a + b^*)^*$ và $(a + b)^*$',
        '$a^*(b + ab^*)$ và $a^* b^*$',
        '$\\varepsilon + a + aa^*$ và $a^*$'
      ],
      answer: 2,
      explanation: 'Chuỗi rỗng $\\varepsilon$ thuộc $a^* b^*$, nhưng **không** thuộc $a^*(b + ab^*)$ (vì vế phải luôn phải chọn ít nhất một `b` hoặc một `a`). Do đó phản ví dụ ngắn nhất là $\\varepsilon$!'
    },
    {
      id: 'mm2-q03', examSet: 'mock_mm_2', topic: 'regex-lang', source: SRC2,
      title: 'Độ dài chuỗi nhỏ nhất và phép bao đóng dương L⁺',
      question: 'Cho $L = \\{aa, bbb\\}$. Chuỗi nào sau đây có mặt trong **$L^+$** nhưng **KHÔNG** thuộc $L^2$?',
      options: ['$\\varepsilon$', '`aabbb`', '`aaaa`', '`aa`'],
      answer: 3,
      explanation: '$L^+ = L^1 \\cup L^2 \\cup L^3 \\cup \\dots$ nên chứa `aa` $\\in L^1$ (và không chứa $\\varepsilon$). Trong khi đó $L^2 = \\{aaaa, aabbb, bbbaa, bbbbbb\\}$ chỉ gồm chuỗi ghép đúng 2 từ, không chứa `aa`!'
    },
    {
      id: 'mm2-q04', examSet: 'mock_mm_2', topic: 'fa-sim', source: SRC2,
      title: 'Vai trò của Trạng thái chết (Trap State) khi lấy Phần bù',
      question: 'Cho một Partial DFA (khuyết một vài cung chuyển) nhận diện ngôn ngữ $L$. Nếu ta đảo trực tiếp $F$ thành $Q \\setminus F$ mà **không** bổ sung trạng thái chết trước, điều gì xảy ra?',
      options: [
        'Vẫn thu được máy nhận diện chính xác $\\overline{L}$',
        'Sai — các chuỗi từng bị dừng ở cung khuyết vẫn bị từ chối thay vì được chấp nhận trong $\\overline{L}$',
        'Máy biến thành $\\varepsilon$-NFA tương đương $\\overline{L}$',
        'Máy chấp nhận toàn bộ $\\Sigma^*$'
      ],
      answer: 1,
      explanation: 'Khi một chuỗi đi tới cung khuyết, máy dừng/từ chối mà không tới bất kỳ nút nào trong $Q \\setminus F$. Vì vậy bắt buộc phải hoàn chỉnh thành **Complete DFA** (thêm nút chết $\\emptyset$) trước khi đảo $F \\leftrightarrow Q \\setminus F$!'
    },
    {
      id: 'mm2-q05', examSet: 'mock_mm_2', topic: 'fa-sim', source: SRC2,
      title: 'Quy tắc chấp nhận của NFA',
      question: 'Khi chạy một chuỗi $w$ trên một NFA $N = (Q, \\Sigma, \\delta, q_0, F)$, giả sử sau khi đọc hết $w$, tập các trạng thái đang hoạt động là $S = \\{q_1, q_2, q_3\\}$ trong đó chỉ duy nhất $q_2 \\in F$ còn $q_1, q_3 \\notin F$. Kết luận nào đúng?',
      options: [
        'Từ chối $w$, vì đa số trạng thái nằm ngoài $F$',
        'Từ chối $w$, vì chỉ chấp nhận khi $S \\subseteq F$',
        'Chấp nhận $w$, vì $S \\cap F \\neq \\emptyset$ (tồn tại ít nhất 1 nhánh kết thúc trong $F$)',
        'Không xác định được cho tới khi chuyển sang DFA'
      ],
      answer: 2,
      explanation: 'NFA áp dụng quy tắc chấp nhận tồn tại: chỉ cần **ít nhất một** nhánh chạy dừng ở trạng thái thuộc $F$ ($S \\cap F \\neq \\emptyset$) thì chuỗi $w$ được chấp nhận.'
    },
    {
      id: 'mm2-q06', examSet: 'mock_mm_2', topic: 'nfa-dfa', source: SRC2,
      title: 'Đếm số trạng thái DFA có nút chết vs bỏ nút chết',
      question: 'Cho NFA 2 trạng thái $\\{0, 1\\}$ trên $\\Sigma = \\{a, b\\}$ với $q_0 = 0, F = \\{1\\}$ và chỉ có 2 cung: `0 —a→ 1` và `1 —b→ 1`. Khi chuyển sang DFA bằng Subset Construction, số trạng thái của **Complete DFA (giữ $\\emptyset$)** và **Partial DFA (bỏ $\\emptyset$)** lần lượt là:',
      options: ['$2$ và $2$', '$3$ và $2$', '$4$ và $3$', '$4$ và $2$'],
      answer: 1,
      explanation: 'Tập khởi đầu $\\{0\\}$: đọc `a` $\\to \\{1\\}$, đọc `b` $\\to \\emptyset$. Tập $\\{1\\}$: đọc `a` $\\to \\emptyset$, đọc `b` $\\to \\{1\\}$. Tập $\\emptyset$: tự lặp `a, b`. Vậy giữ $\\emptyset$ có **3 trạng thái** ($\\{0\\}, \\{1\\}, \\emptyset$), bỏ $\\emptyset$ còn **2 trạng thái** ($\\{0\\}, \\{1\\}$).'
    },
    {
      id: 'mm2-q07', examSet: 'mock_mm_2', topic: 'nfa-dfa', source: SRC2,
      title: 'Khẳng định sai về việc lấy Phần bù trên NFA',
      question: 'Để xây dựng máy nhận diện phần bù $\\overline{L(N)}$ của một $\\varepsilon$-NFA $N$, quy trình nào sau đây là **CHÍNH XÁC**?',
      options: [
        'Đổi $F_N$ thành $Q_N \\setminus F_N$ trực tiếp trên $N$',
        'Xóa hết các cung $\\varepsilon$ rồi đổi $F_N$ thành $Q_N \\setminus F_N$',
        'Chuyển $N$ sang Complete DFA (giữ nút chết $\\emptyset$) bằng Subset Construction, sau đó đổi $F_D$ thành $Q_D \\setminus F_D$',
        'Đảo ngược chiều tất cả các mũi tên trên $N$'
      ],
      answer: 2,
      explanation: 'Đảo $F$ trực tiếp trên NFA hay $\\varepsilon$-NFA đều sai do phân thân nhánh và nhánh chết. Phải chuyển sang **Complete DFA** trước rồi mới đảo $F_D \\leftrightarrow Q_D \\setminus F_D$.'
    },
    {
      id: 'mm2-q08', examSet: 'mock_mm_2', topic: 'min-dfa', source: SRC2,
      title: 'Bẫy trạng thái không đến được khi tối tiểu hóa DFA',
      question: 'Một Complete DFA có 6 trạng thái, trong đó có 2 trạng thái không thể đi tới từ $q_0$ (unreachable). Bốn trạng thái đến được còn lại tạo thành 2 lớp tương đương theo Myhill–Nerode. Complete minDFA của ngôn ngữ này có đúng bao nhiêu trạng thái?',
      options: ['$2$ trạng thái', '$3$ trạng thái', '$4$ trạng thái', '$6$ trạng thái'],
      answer: 0,
      explanation: 'Bước 0 bắt buộc là **xóa sạch** 2 trạng thái không đến được từ $q_0$. Trên 4 trạng thái còn lại có 2 lớp tương đương nên minDFA có đúng **2 trạng thái**.'
    },
    {
      id: 'mm2-q09', examSet: 'mock_mm_2', topic: 'min-dfa', source: SRC2,
      title: 'Kiểm tra bao hàm ngôn ngữ L₁ ⊆ L₂ bằng Product Automaton',
      question: 'Để kiểm tra hai ngôn ngữ chính quy có thỏa mãn quan hệ bao hàm **$L_1 \\subseteq L_2$** hay không bằng thuật toán trên DFA, điều kiện tương đương nào sau đây đúng?',
      options: [
        '$L_1 \\cap L_2 = \\emptyset$',
        '$L_1 \\setminus L_2 = \\emptyset$',
        '$L_2 \\setminus L_1 = \\emptyset$',
        '$L_1 \\cup L_2 = \\Sigma^*$'
      ],
      answer: 1,
      explanation: '$L_1 \\subseteq L_2$ có nghĩa là không tồn tại chuỗi nào thuộc $L_1$ mà lại không thuộc $L_2$, tức là tập hiệu **$L_1 \\setminus L_2 = \\emptyset$**.'
    },
    {
      id: 'mm2-q10', examSet: 'mock_mm_2', topic: 'fa-regex', source: SRC2,
      title: 'Điều kiện bắt buộc của Bổ đề Arden',
      question: 'Trong Bổ đề Arden cho phương trình ngôn ngữ $X = A X + B$, điều kiện nào đảm bảo phương trình có **nghiệm duy nhất** $X = A^* B$?',
      options: [
        '$B \\neq \\emptyset$',
        '$\\varepsilon \\notin A$',
        '$\\varepsilon \\in A$',
        '$A$ là ngôn ngữ hữu hạn'
      ],
      answer: 1,
      explanation: 'Điều kiện cần và đủ để nghiệm duy nhất là **$\\varepsilon \\notin A$**. Nếu $\\varepsilon \\in A$ thì với mọi ngôn ngữ $C$ tùy ý, $X = A^*(B \\cup C)$ đều là nghiệm nên không duy nhất.'
    },
    {
      id: 'mm2-q11', examSet: 'mock_mm_2', topic: 'fa-regex', source: SRC2,
      title: 'Bẫy Pumping Lemma trên ngôn ngữ hữu hạn (Kiểu đề HK201)',
      question: 'Xét ngôn ngữ $L = \\{a^n b^n \\mid 0 \\le n \\le 10^6\\}$. Phát biểu nào sau đây **ĐÚNG**?',
      options: [
        '$L$ không chính quy vì có dạng $a^n b^n$',
        '$L$ chính quy vì $L$ là một ngôn ngữ hữu hạn',
        '$L$ chỉ nhận diện được bởi NFA chứ không có DFA',
        'Không xác định được vì $10^6$ quá lớn'
      ],
      answer: 1,
      explanation: 'Dù $10^6$ lớn nhưng số lượng chuỗi trong $L$ vẫn là **hữu hạn** ($10^6 + 1$ chuỗi). Mọi ngôn ngữ hữu hạn đều viết được dưới dạng hợp hữu hạn các chuỗi nên **luôn là ngôn ngữ chính quy**!'
    },
    {
      id: 'mm2-q12', examSet: 'mock_mm_2', topic: 'fa-regex', source: SRC2,
      title: 'Bẫy chọn số lần bơm i trong Pumping Lemma',
      question: 'Khi dùng Bổ đề Bơm chứng minh $L = \\{0^n 1^m \\mid n \\ge m \\ge 0\\}$ không chính quy với chuỗi chọn $w = 0^p 1^p$ (và mọi cách tách $w = xyz$ có $|xy| \\le p, |y| \\ge 1$), giá trị $i$ nào chắc chắn tạo ra mâu thuẫn $xy^i z \\notin L$?',
      options: [
        'Chỉ $i = 2$',
        'Chỉ $i = 0$',
        'Cả $i = 0$ và $i = 2$',
        'Không có giá trị $i$ nào'
      ],
      answer: 1,
      explanation: 'Vì $|xy| \\le p$, đoạn $y = 0^k$ ($k \\ge 1$). Nếu bơm lên $i = 2$ ta được $0^{p+k} 1^p$, vẫn thỏa $p + k \\ge p$ ($\\in L$). Phải chọn **$i = 0$** (bơm xuống) để được $0^{p-k} 1^p$ có $p - k < p \\implies \\notin L$!'
    },
    {
      id: 'mm2-q13', examSet: 'mock_mm_2', topic: 'fa-regex', source: SRC2,
      title: 'Quy mô Đồ thị Phân tầng Regular Constraint → ILP',
      question: 'Cho một DFA tránh mẫu `111` gồm 3 trạng thái $\\{q_0, q_1, q_2\\}$ trên $\\Sigma = \\{0, 1\\}$. Khi trải DFA này để lập lịch trong $T = 5$ ngày làm việc, Đồ thị Phân tầng (Layered DAG) có bao nhiêu tầng thời gian (tính từ $t = 0$ đến $t = T$)?',
      options: ['$3$ tầng', '$5$ tầng', '$6$ tầng', '$15$ tầng'],
      answer: 2,
      explanation: 'Lịch trình dài $T$ bước tương ứng với $T$ bước chuyển giữa **$T + 1 = 6$ tầng thời gian** ($t = 0, 1, 2, 3, 4, 5$).'
    },
    {
      id: 'mm2-q14', examSet: 'mock_mm_2', topic: 'discrete-1d', source: SRC2,
      title: 'Bẫy đổi dạng Logistic nhân $x_{n+1} = \\mu x_n(1 - x_n)$ vs dạng cộng',
      question: 'Xét ánh xạ Logistic viết theo **dạng nhân** kinh điển: $x_{n+1} = \\mu\\, x_n(1 - x_n)$ (với $\\mu > 1$). Điểm cân bằng dương $x^* = 1 - 1/\\mu$ bắt đầu mất ổn định và rẽ nhánh sang Chu kỳ 2 khi $\\mu$ vượt qua mốc nào?',
      options: ['$\\mu = 1$', '$\\mu = 2$', '$\\mu = 3$', '$\\mu = 4$'],
      answer: 2,
      explanation: 'Đạo hàm $f\'(x) = \\mu(1 - 2x)$. Tại $x^* = 1 - 1/\\mu$, ta có $f\'(x^*) = \\mu(1 - 2 + 2/\\mu) = 2 - \\mu$. Điều kiện ổn định $|2 - \\mu| < 1 \\iff 1 < \\mu < 3$. Vậy điểm cân bằng mất ổn định khi $\\mu > \\mathbf{3}$ (tương ứng $r = \\mu - 1 > 2$ ở dạng cộng!).'
    },
    {
      id: 'mm2-q15', examSet: 'mock_mm_2', topic: 'discrete-1d', source: SRC2,
      title: 'Dao động tắt dần khi r âm trong Sai phân Tuyến tính',
      question: 'Với phương trình sai phân tuyến tính $a_{n+1} = -0.6\\, a_n + 16$ ($a_0 = 0$), điểm cân bằng $a^*$ và dáng điệu của dãy $(a_n)$ là:',
      options: [
        '$a^* = 10$, hội tụ đơn điệu về $10$',
        '$a^* = 10$, dao động luân phiên trên–dưới và tắt dần về $10$',
        '$a^* = 40$, dao động tắt dần về $40$',
        '$a^* = 10$, dao động bung ra vô cùng'
      ],
      answer: 1,
      explanation: 'Điểm cân bằng là $a^* = \\frac{16}{1 - (-0.6)} = \\frac{16}{1.6} = \\mathbf{10}$. Vì $-1 < r = -0.6 < 0$, độ lệch $(-0.6)^n$ đổi dấu qua mỗi bước và co về $0 \\implies$ **dao động tắt dần về 10**.'
    },
    {
      id: 'mm2-q16', examSet: 'mock_mm_2', topic: 'discrete-1d', source: SRC2,
      title: 'Bẫy điều kiện ổn định ở Hệ Sai phân vs Hệ ODE Liên tục',
      question: 'Tại điểm cân bằng $x^*$ của một **hệ sai phân 1D** $x_{n+1} = f(x_n)$, ta tính được $f\'(x^*) = -1.5$. Kết luận nào đúng?',
      options: [
        'Ổn định, vì $f\'(x^*) < 0$',
        'Ổn định dao động tắt dần',
        'Không ổn định (dao động bung ra), vì $|f\'(x^*)| = 1.5 > 1$',
        'Bán ổn định'
      ],
      answer: 2,
      explanation: 'Đây là bẫy nhầm giữa liên tục ($f\' < 0$) và rời rạc ($|f\'| < 1$)! Ở hệ sai phân 1D, vì $|-1.5| = 1.5 > 1$ nên nhiễu đổi dấu và phình to gấp $1.5$ lần mỗi bước $\\implies$ **không ổn định**.'
    },
    {
      id: 'mm2-q17', examSet: 'mock_mm_2', topic: 'discrete-2d', source: SRC2,
      title: 'Quy ước Ma trận Markov theo CỘT chuẩn HCMUT',
      question: 'Giữa hai trạng thái A và B, mỗi bước có **25% từ A chuyển sang B** (75% ở lại A) và **15% từ B chuyển sang A** (85% ở lại B). Ma trận chuyển Markov $M$ viết theo quy ước **CỘT** (cho $\\vec{x}_{n+1} = M\\vec{x}_n$) là:',
      options: [
        '$\\begin{pmatrix} 0.75 & 0.25 \\\\ 0.15 & 0.85 \\end{pmatrix}$',
        '$\\begin{pmatrix} 0.75 & 0.15 \\\\ 0.25 & 0.85 \\end{pmatrix}$',
        '$\\begin{pmatrix} 0.25 & 0.85 \\\\ 0.75 & 0.15 \\end{pmatrix}$',
        '$\\begin{pmatrix} 0.85 & 0.25 \\\\ 0.15 & 0.75 \\end{pmatrix}$'
      ],
      answer: 1,
      explanation: 'Theo quy ước CỘT: Cột 1 mô tả 100% xuất phát từ A ($0.75$ ở A, $0.25$ sang B), Cột 2 mô tả 100% xuất phát từ B ($0.15$ sang A, $0.85$ ở B). Kiểm tra tổng mỗi cột đều bằng $1$!'
    },
    {
      id: 'mm2-q18', examSet: 'mock_mm_2', topic: 'discrete-2d', source: SRC2,
      title: 'Thời điểm đạt đỉnh dịch I_max trong Mô hình SIR',
      question: 'Trong mô hình SIR ($a = 0.002$, thời gian hồi phục trung bình $T_{\\text{rec}} = 5$ ngày, $N = 1000$), dịch đạt **đỉnh số ca nhiễm $I_{\\max}$** khi số người dễ nhiễm $S_n$ giảm xuống ngang ngưỡng nào?',
      options: ['$S = 0$ người', '$S = 100$ người', '$S = 250$ người', '$S = 500$ người'],
      answer: 1,
      explanation: 'Tỷ lệ hồi phục mỗi ngày là $r = 1/5 = 0.2$. Đỉnh dịch đạt được khi $\\Delta I = (aS - r)I = 0 \\iff S = \\frac{r}{a} = \\frac{0.2}{0.002} = \\mathbf{100}$ người.'
    },
    {
      id: 'mm2-q19', examSet: 'mock_mm_2', topic: 'ode-1d', source: SRC2,
      title: 'Tính chất hình học của ODE 1D tự trị',
      question: 'Phát biểu nào sau đây **ĐÚNG** về mọi phương trình vi phân 1D tự trị $\\dot{x} = f(x)$ (với $f$ liên tục khả vi)?',
      options: [
        'Có thể sinh ra dao động tuần hoàn nếu $f$ là hàm bậc 3',
        'Có thể sinh ra Hỗn loạn (Chaos) nếu tham số đủ lớn',
        'Không bao giờ có dao động tuần hoàn hay Hỗn loạn — mọi nghiệm đều đơn điệu hoặc đứng yên',
        'Điểm cân bằng ổn định khi và chỉ khi $|f\'(x^*)| < 1$'
      ],
      answer: 2,
      explanation: 'Trên đường thẳng 1D liên tục, nghiệm không thể vượt qua điểm cân bằng nên chỉ có thể tăng đơn điệu, giảm đơn điệu hoặc đứng yên — **không bao giờ dao động hay Chaos**!'
    },
    {
      id: 'mm2-q20', examSet: 'mock_mm_2', topic: 'ode-1d', source: SRC2,
      title: 'Độ nhạy sai số toàn cục khi giảm bước nhảy RK4',
      question: 'Dùng phương pháp **RK4** với bước nhảy $h = 0.4$ cho sai số toàn cục là $0.0032$. Nếu giảm bước nhảy xuống còn $h = 0.2$ (giảm 2 lần), sai số toàn cục ước lượng giảm còn khoảng:',
      options: ['$0.0016$', '$0.0008$', '$0.0004$', '$0.0002$'],
      answer: 3,
      explanation: 'RK4 có sai số toàn cục bậc 4 ($O(h^4)$): khi $h$ giảm 2 lần thì sai số giảm $2^4 = 16$ lần $\\implies 0.0032 / 16 = \\mathbf{0.0002}$.'
    },
    {
      id: 'mm2-q21', examSet: 'mock_mm_2', topic: 'ode-1d', source: SRC2,
      title: 'Điều kiện ổn định của Euler tường minh & Tính A-stable (Kiểu đề HK201)',
      question: 'Khi áp dụng phương pháp **Euler tường minh** $x_{n+1} = x_n + h f(x_n)$ cho bài toán thử $\\dot{x} = -4x$, điều kiện của bước nhảy $h > 0$ để nghiệm số ổn định (không dao động nổ tung) là:',
      options: ['$h \\le 0.25$', '$h \\le 0.5$', '$h \\le 1.0$', 'Ổn định với mọi $h > 0$ (A-stable)'],
      answer: 1,
      explanation: 'Hàm ổn định của Euler là $\\Phi(h\\lambda) = 1 - 4h$. Điều kiện $|1 - 4h| \\le 1 \\iff -1 \\le 1 - 4h \\le 1 \\iff 0 < h \\le \\frac{2}{4} = \\mathbf{0.5}$. (Mọi RK tường minh đều không A-stable!)'
    },
    {
      id: 'mm2-q22', examSet: 'mock_mm_2', topic: 'ode-1d', source: SRC2,
      title: 'Điểm cân bằng bán ổn định (Semi-stable) trên Đường pha',
      question: 'Xét ODE 1D: $\\dot{x} = -(x - 3)^2$. Điểm cân bằng duy nhất $x^* = 3$ có tính chất ổn định nào?',
      options: [
        'Ổn định tiệm cận (hút từ hai phía)',
        'Không ổn định (đẩy ra hai phía)',
        'Bán ổn định (hút từ bên phải $x > 3$, đẩy ra ở bên trái $x < 3$)',
        'Tâm (Center)'
      ],
      answer: 2,
      explanation: 'Vì $-(x - 3)^2 < 0$ ở **cả hai phía** của $x = 3$, mũi tên đều hướng sang trái: bên phải ($x > 3$) trôi về $3$ (hút), còn bên trái ($x < 3$) trôi xa khỏi $3$ (đẩy) $\\implies$ **Bán ổn định (Semi-stable)**.'
    },
    {
      id: 'mm2-q23', examSet: 'mock_mm_2', topic: 'ode-2d', source: SRC2,
      title: 'Bẫy cạnh tranh 2 loài: Cùng tồn tại vs Lưỡng ổn',
      question: 'Xét mô hình cạnh tranh 2 loài: $\\dot{x} = x(3 - x - 2y)$ và $\\dot{y} = y(3 - 2x - y)$ có điểm cân bằng nội $(1, 1)$. Điểm cân bằng nội $(1, 1)$ thuộc loại nào và ý nghĩa sinh thái là gì?',
      options: [
        'Nút ổn định — hai loài cùng tồn tại lâu dài',
        'Điểm Yên ngựa — hai loài không thể chung sống, loài có lợi thế ban đầu sẽ loại trừ loài kia',
        'Tâm — hai loài dao động tuần hoàn mãi mãi',
        'Xoáy ổn định — hai loài dao động tắt dần về $(1, 1)$'
      ],
      answer: 1,
      explanation: 'Ta có hệ số nội loài $a_1 = 1, a_2 = 1$ và cạnh tranh chéo $b_1 = 2, b_2 = 2 \\implies a_1 a_2 = 1 < b_1 b_2 = 4$ (tính trực tiếp $J(1, 1) = \\begin{pmatrix} -1 & -2 \\\\ -2 & -1 \\end{pmatrix}$ cho $\\Delta = 1 - 4 = -3 < 0$). Điểm cân bằng nội là **Yên ngựa (Lưỡng ổn / Loại trừ cạnh tranh)**!'
    },
    {
      id: 'mm2-q24', examSet: 'mock_mm_2', topic: 'ode-2d', source: SRC2,
      title: 'Nghịch lý Nguyên lý Đánh bắt Volterra',
      question: 'Trong hệ Thú săn mồi – Con mồi Lotka–Volterra $\\dot{x} = x(2 - y)$, $\\dot{y} = y(-1 + x)$, nếu ta tiến hành đánh bắt đồng đều cả hai loài với cường độ $\\varepsilon = 0.5$ (thành $\\dot{x} = x(1.5 - y)$, $\\dot{y} = y(-1.5 + x)$), điểm cân bằng nội $(x^*, y^*)$ thay đổi như thế nào?',
      options: [
        'Cả con mồi $x^*$ và thú săn mồi $y^*$ đều giảm',
        'Con mồi $x^*$ tăng từ $1 \\to 1.5$, thú săn mồi $y^*$ giảm từ $2 \\to 1.5$',
        'Con mồi $x^*$ giảm từ $1 \\to 0.5$, thú săn mồi $y^*$ tăng từ $2 \\to 2.5$',
        'Điểm cân bằng nội không thay đổi'
      ],
      answer: 1,
      explanation: 'Trước đánh bắt: $(x^*, y^*) = (1, 2)$. Sau đánh bắt $\\varepsilon = 0.5$: $x^* = 1.5$ (**TĂNG!**) và $y^* = 1.5$ (**GIẢM!**). Đây chính là **Nguyên lý Volterra**: đánh bắt đều cả hai loài lại làm lợi cho con mồi!'
    },
    {
      id: 'mm2-q25', examSet: 'mock_mm_2', topic: 'ode-2d', source: SRC2,
      title: 'Phân loại điểm cân bằng không ổn định qua Ma trận Jacobian',
      question: 'Tại điểm cân bằng của một hệ ODE 2D, ma trận Jacobian là $J = \\begin{pmatrix} 1 & -3 \\\\ 3 & 1 \\end{pmatrix}$. Điểm cân bằng này thuộc loại nào?',
      options: [
        'Xoáy ổn định (Stable Spiral)',
        'Xoáy không ổn định (Unstable Spiral)',
        'Nút không ổn định (Unstable Node)',
        'Tâm (Center)'
      ],
      answer: 1,
      explanation: 'Ta tính $\\tau = 1 + 1 = 2 > 0$, $\\Delta = 1 - (-9) = 10 > 0$ và $\\tau^2 - 4\\Delta = 4 - 40 = -36 < 0$ (trị riêng phức $1 \\pm 3i$ có phần thực dương). Vậy đây là **Xoáy không ổn định (Unstable Spiral)**.'
    }
  ];

  function getBySet(setId) {
    return MOCK_QUESTIONS.filter(q => q.examSet === setId);
  }

  global.GeminiMockExams = {
    MOCK_SETS,
    MOCK_QUESTIONS,
    getBySet
  };
})(typeof window !== 'undefined' ? window : globalThis);
