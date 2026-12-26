/* ==========================================================================
   Math Modelling Visual Studio — Exam & Slide Exercise Bank (Part II: Dynamical Systems)
   Appends ALL Dynamical Systems questions across:
   - Handout HK261 Lectures 1–4 Exercises & Solutions + MM5 Problems 5.1–5.4
   - HK241 Final Exam (Code 4111 / 4101)
   - Quiz 3 Dynamical Systems (HK233) & Quiz 3–4 Week 16 (HK241)
   - HK233 Final (2331), HK191 Midterm (1911), HK182 Final (1811)
   - HK201 Final (EN 2811 Numerical ODE), HK192 Final (MT18 2571 SIR), HK171 Sample (Markov 3x3)
   ========================================================================== */

(function (global) {
  'use strict';

  const DYN_QUESTIONS = [
    /* ======================================================================
       SET 9: BÀI TẬP 4 BÀI GIẢNG HỆ ĐỘNG LỰC (HANDOUT HK261 & MM5)
       ====================================================================== */
    {
      id: 'sl-dyn-1', examSet: 'slide-dyn', topic: 'discrete-1d', source: 'Handout HK261 Lecture 1 — Exercise 1.1 (Savings)',
      title: 'Bài toán Tiết kiệm định kỳ (Exercise 1.1)',
      question: 'Bạn gửi 2 triệu VND vào cuối mỗi tháng vào tài khoản có lãi suất 0,5%/tháng ($a_0 = 0$). Hệ động lực rời rạc $a_{n+1} = 1.005 a_n + 2$ có số dư sau 24 tháng ($a_{24}$) và điểm cân bằng $a^*$ lần lượt là:',
      options: [
        '$a_{24} \\approx 50.86$ triệu; $a^* = -400$ (không ổn định vì $r = 1.005 > 1$)',
        '$a_{24} \\approx 48.00$ triệu; $a^* = +400$ (ổn định)',
        '$a_{24} \\approx 54.12$ triệu; $a^* = -200$ (ổn định)',
        '$a_{24} \\approx 50.86$ triệu; không có điểm cân bằng'
      ],
      answer: 0,
      explanation: 'Với $a_{n+1} = 1.005 a_n + 2$ ($r = 1.005, b = 2, a_0 = 0$):\n1. Điểm cân bằng: $a^* = \\frac{b}{1 - r} = \\frac{2}{1 - 1.005} = -400$ (không ổn định vì $|r| = 1.005 > 1$).\n2. Công thức đóng: $a_n = a^* + (a_0 - a^*) r^n = 400(1.005^n - 1)$.\n3. Sau 24 tháng: $a_{24} = 400(1.005^{24} - 1) \\approx \\mathbf{50.86}$ triệu VND.',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.005, b: 2, a0: 0, steps: 24 }
    },
    {
      id: 'sl-dyn-2', examSet: 'slide-dyn', topic: 'discrete-1d', source: 'Handout HK261 Lecture 1 — Exercise 1.2 (Drug Dosage)',
      title: 'Liều thuốc hàng ngày duy trì vùng an toàn [5, 8] mg (Exercise 1.2)',
      question: 'Một loại thuốc bị cơ thể đào thải 30% mỗi ngày, liều uống hàng ngày là $d$ mg ($a_{n+1} = 0.7 a_n + d$ ngay sau khi uống). Để nồng độ thuốc ở trạng thái ổn định luôn nằm trong khoảng an toàn $[5, 8]$ mg ở **mọi thời điểm** (cả trước và sau khi uống), khoảng giá trị của $d$ là:',
      options: [
        '$1.50 \\le d \\le 2.40$ mg',
        '$2.14 \\le d \\le 2.40$ mg',
        '$2.50 \\le d \\le 4.00$ mg',
        '$5.00 \\le d \\le 8.00$ mg'
      ],
      answer: 1,
      explanation: 'Điểm cân bằng ổn định (ngay **sau** liều uống): $a^* = \\frac{d}{1 - 0.7} = \\frac{d}{0.3}$.\nNgay **trước** liều uống tiếp theo, lượng thuốc tụt xuống đáy là $0.7 a^*$.\nĐiều kiện ở mọi thời điểm: $0.7 a^* \\ge 5$ và $a^* \\le 8 \\implies 7.143 \\le a^* \\le 8 \\implies d = 0.3 a^* \\in [\\mathbf{2.14, \\, 2.40}]$ mg!',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 0.7, b: 2.25, a0: 0, steps: 15 }
    },
    {
      id: 'sl-dyn-3', examSet: 'slide-dyn', topic: 'discrete-1d', source: 'Handout HK261 Lecture 1 — Exercise 1.3 (Discrete Logistic)',
      title: 'Phân tích ổn định & Cobweb phương trình Logistic rời rạc (Exercise 1.3)',
      question: 'Xét phương trình logistic rời rạc $u_{n+1} = f(u_n) = u_n + r u_n(1 - u_n)$ với $r = 1.5, u_0 = 0.2$. Đạo hàm $f\'(1)$ và hành vi quỹ đạo quanh $u^* = 1$ là gì?',
      options: [
        '$f\'(1) = -0.5$ — Ổn định dao động tắt dần (xoáy cobweb hội tụ về 1)',
        '$f\'(1) = +0.5$ — Ổn định đơn điệu (bậc thang hội tụ về 1)',
        '$f\'(1) = -1.5$ — Không ổn định (xuất hiện chu kỳ 2)',
        '$f\'(1) = 2.5$ — Phân kỳ đơn điệu'
      ],
      answer: 0,
      explanation: 'Ta có $f(u) = (1+r)u - r u^2 \\implies f\'(u) = 1 + r - 2ru$.\n- Tại $u^* = 0$: $f\'(0) = 1 + r = 2.5 > 1$ (không ổn định).\n- Tại $u^* = 1$: $f\'(1) = 1 - r = 1 - 1.5 = \\mathbf{-0.5}$. Vì $-1 < f\'(1) < 0$ nên $u^* = 1$ **ổn định dao động tắt dần** ($u_1=0.44, u_2=0.8096, u_3=1.0408, u_4=0.9771, u_5=1.0107$).',
      vizConfig: { mode: 'discrete-1d', subMode: 'nonlinear', expr: 'x + r*x*(1-x)', r: 1.5, a0: 0.2, steps: 18, xMin: 0, xMax: 1.4 }
    },
    {
      id: 'sl-dyn-4', examSet: 'slide-dyn', topic: 'discrete-1d', source: 'Handout HK261 Lecture 1 — Bifurcation (p. 25–28)',
      title: 'Ngưỡng nhân đôi chu kỳ (Period-Doubling) của bản đồ Logistic rời rạc',
      question: 'Trong phương trình logistic rời rạc chuẩn hóa $u_{n+1} = u_n + r u_n(1 - u_n)$ ($r > 0$), khi $r$ vượt qua ngưỡng nào thì điểm cân bằng $u^* = 1$ mất ổn định và rẽ nhánh thành **chu kỳ 2 (2-cycle)**?',
      options: ['$r > 1$', '$r > 2$', '$r > 2.57$', '$r > 3$'],
      answer: 1,
      explanation: 'Tại $u^* = 1$, $f\'(1) = 1 - r$. Điểm cân bằng ổn định khi $|1 - r| < 1 \\iff 0 < r < 2$.\n- $0 < r < 1$: hội tụ đơn điệu.\n- $1 < r < 2$: hội tụ dao động tắt dần.\n- **$r > 2$** ($f\'(1) < -1$): $u^* = 1$ mất ổn định và xuất hiện **chu kỳ 2** (đến $r \\approx 2.45$ thành chu kỳ 4, và $r \\approx 2.57$ bước vào Hỗn loạn — Chaos!). Thử kéo thanh trượt $r$ trên biểu đồ Cobweb & Bifurcation bên phải!',
      vizConfig: { mode: 'discrete-1d', subMode: 'nonlinear', expr: 'x + r*x*(1-x)', r: 2.2, a0: 0.2, steps: 25, xMin: 0, xMax: 1.4 }
    },
    {
      id: 'sl-dyn-5', examSet: 'slide-dyn', topic: 'discrete-2d', source: 'MM5 Problem 5.1 & Lecture 1 (Car Rental Hanoi–Saigon)',
      title: 'Hệ sai phân tuyến tính 2D: Công ty cho thuê xe Hà Nội – Sài Gòn',
      question: 'Mỗi ngày, 70% xe thuê ở Hà Nội trả lại Hà Nội (30% trả Sài Gòn); 60% xe thuê ở Sài Gòn trả lại Sài Gòn (40% trả Hà Nội). Công ty có tổng cộng 1400 xe. Về lâu dài, số xe cân bằng tại $(H^*, S^*)$ là:',
      options: ['$(600, 800)$', '$(800, 600)$', '$(700, 700)$', '$(900, 500)$'],
      answer: 1,
      explanation: 'Hệ phương trình: $H_{n+1} = 0.7 H_n + 0.4 S_n$ và $S_{n+1} = 0.3 H_n + 0.6 S_n$.\nTại cân bằng: $H = 0.7H + 0.4S \\implies 0.3H = 0.4S \\implies \\frac{H}{S} = \\frac{4}{3}$.\nKết hợp $H + S = 1400 \\implies H^* = \\frac{4}{7} \\times 1400 = \\mathbf{800}$, $S^* = \\mathbf{600}$.',
      vizConfig: { mode: 'discrete-2d', subMode: 'markov', a11: 0.7, a12: 0.4, a21: 0.3, a22: 0.6, x0: 1400, y0: 0, steps: 20, labelX: 'Hà Nội', labelY: 'Sài Gòn' }
    },
    {
      id: 'sl-dyn-6', examSet: 'slide-dyn', topic: 'ode-1d', source: 'Handout HK261 Lecture 2 — Exercise 2.2 (Carbon-14) & 2.3 (Rumour)',
      title: 'Tốc độ lan truyền cực đại của tin đồn theo mô hình Logistic (Exercise 2.3)',
      question: 'Trong một trường có $K = 1000$ sinh viên, một tin đồn lan truyền theo mô hình logistic $\\dot{x} = 0.8 x(1 - x/1000)$ với $x(0) = 10$. Tin đồn lan truyền **nhanh nhất** vào ngày thứ mấy và với tốc độ cực đại bao nhiêu sinh viên/ngày?',
      options: [
        'Ngày thứ $5.7$; tốc độ cực đại $200$ sv/ngày',
        'Ngày thứ $5.7$; tốc độ cực đại $400$ sv/ngày',
        'Ngày thứ $10.0$; tốc độ cực đại $200$ sv/ngày',
        'Ngày thứ $2.9$; tốc độ cực đại $250$ sv/ngày'
      ],
      answer: 0,
      explanation: 'Hàm tốc độ $f(x) = rx(1 - x/K)$ đạt cực đại tại **điểm uốn $x = K/2 = 500$** với tốc độ cực đại:\n$$\\dot{x}_{\\max} = \\frac{rK}{4} = \\frac{0.8 \\times 1000}{4} = \\mathbf{200} \\text{ sv/ngày}.$$\nThời điểm đạt $x = K/2$: $t = \\frac{1}{r} \\ln\\frac{K - x_0}{x_0} = \\frac{\\ln 99}{0.8} \\approx \\mathbf{5.74}$ ngày!',
      vizConfig: { mode: 'ode-1d', subMode: 'phaseline', expr: 'r*x*(1 - x/K) - h', r: 0.8, K: 1000, h: 0, xMin: -50, xMax: 1150 }
    },
    {
      id: 'sl-dyn-7', examSet: 'slide-dyn', topic: 'ode-1d', source: 'Handout HK261 Lecture 2–3 (Harvesting Collapse p. 52 & 70)',
      title: 'Ngưỡng sụp đổ quần thể cá khi đánh bắt hằng số $h$',
      question: 'Quần thể cá tuân theo phương trình logistic có đánh bắt hằng số: $\\dot{x} = r x (1 - x/K) - h$ với $r = 0.4$ /năm và $K = 1000$ tấn. Mức đánh bắt tối đa bền vững (ngưỡng sụp đổ $h_c$) là bao nhiêu tấn/năm?',
      options: ['$h_c = 50$ tấn/năm', '$h_c = 100$ tấn/năm', '$h_c = 200$ tấn/năm', '$h_c = 400$ tấn/năm'],
      answer: 1,
      explanation: 'Điểm cân bằng thỏa $r x(1 - x/K) = h$. Vế trái là parabol có đỉnh bằng $\\frac{rK}{4} = \\frac{0.4 \\times 1000}{4} = \\mathbf{100}$ tấn/năm tại $x = K/2 = 500$.\n- Nếu $h < 100$: có 2 điểm cân bằng (lớn ổn định, nhỏ không ổn định).\n- Nếu $h = 100$: 1 điểm cân bằng nửa ổn định (điểm gập).\n- Nếu $h > 100$: $\\dot{x} < 0$ với mọi $x \\implies$ **quần thể tuyệt chủng hoàn toàn**!',
      vizConfig: { mode: 'ode-1d', subMode: 'phaseline', expr: 'r*x*(1 - x/K) - h', r: 0.4, K: 1000, h: 100, xMin: -50, xMax: 1150 }
    },
    {
      id: 'sl-dyn-8', examSet: 'slide-dyn', topic: 'ode-1d', source: 'Handout HK261 Lecture 3 — Exercise 3.1 (Phase Line)',
      title: 'Đường pha (Phase Line) và ổn định của $\\dot{x} = x(4 - x)(x - 1)$',
      question: 'Xét phương trình $\\dot{x} = f(x) = x(4 - x)(x - 1)$. Phân loại 3 điểm cân bằng $x^* = 0, 1, 4$ và cho biết nghiệm xuất phát từ $x_0 = 0.5$ và $x_0 = 1.5$ sẽ tiến về đâu?',
      options: [
        '0 ổn định, 1 không ổn định, 4 ổn định; $x_0=0.5 \\to 0$, $x_0=1.5 \\to 4$',
        '0 không ổn định, 1 ổn định, 4 không ổn định; $x_0=0.5 \\to 1$, $x_0=1.5 \\to 1$',
        '0 ổn định, 1 ổn định, 4 không ổn định; $x_0=0.5 \\to 0$, $x_0=1.5 \\to 1$',
        'Cả 3 điểm đều không ổn định'
      ],
      answer: 0,
      explanation: 'Khai triển $f(x) = -x^3 + 5x^2 - 4x \\implies f\'(x) = -3x^2 + 10x - 4$:\n- $f\'(0) = -4 < 0 \\implies x^* = 0$ **ổn định**.\n- $f\'(1) = +3 > 0 \\implies x^* = 1$ **không ổn định** (ngưỡng Allee).\n- $f\'(4) = -12 < 0 \\implies x^* = 4$ **ổn định**.\nTrên khoảng $(0, 1)$, $f(x) < 0$ nên $x_0 = 0.5 \\to 0$; trên $(1, 4)$, $f(x) > 0$ nên $x_0 = 1.5 \\to 4$!',
      vizConfig: { mode: 'ode-1d', subMode: 'phaseline', expr: 'x*(4 - x)*(x - 1)', xMin: -0.5, xMax: 5 }
    },
    {
      id: 'sl-dyn-9', examSet: 'slide-dyn', topic: 'ode-1d', source: 'Handout HK261 Lecture 3 — Exercise 3.3 (Euler / Heun / RK4)',
      title: 'Giải số phương trình Logistic bằng Euler ($h = 1$) so với nghiệm chính xác',
      question: 'Cho $\\dot{x} = 0.5 x(1 - x/100)$ với $x(0) = 10$. Dùng phương pháp Euler với bước $h = 1$ tính xấp xỉ $x(2)$ (so với nghiệm chính xác $x(2) \\approx 23.20$):',
      options: ['$x_{\\text{Euler}}(2) \\approx 20.70$', '$x_{\\text{Euler}}(2) \\approx 23.19$', '$x_{\\text{Euler}}(2) \\approx 18.50$', '$x_{\\text{Euler}}(2) \\approx 25.00$'],
      answer: 0,
      explanation: 'Tính từng bước Euler với $h = 1$:\n- Bước 1 ($t = 0 \\to 1$): $f(10) = 0.5(10)(0.9) = 4.5 \\implies x_1 = 10 + 1 \\cdot 4.5 = 14.5$.\n- Bước 2 ($t = 1 \\to 2$): $f(14.5) = 0.5(14.5)(0.855) = 6.19875 \\implies x_2 = 14.5 + 6.19875 \\approx \\mathbf{20.70}$.\n(Trong khi Heun cho $22.87$ và RK4 cho $23.1939$, sát nghiệm chính xác $23.1969$!).',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '0.5*x*(1 - x/100)', r: 0.5, K: 100, x0: 10, tEnd: 2, h: 1, exactKind: 'logistic' }
    },
    {
      id: 'sl-dyn-10', examSet: 'slide-dyn', topic: 'ode-2d', source: 'Handout HK261 Lecture 4 — Exercise 4.1 (Predator–Prey Jacobian)',
      title: 'Phân loại điểm cân bằng hệ Lotka–Volterra $\\dot{x}=x(2-y), \\dot{y}=y(-1+x)$',
      question: 'Xét hệ thú săn mồi – con mồi $\\dot{x} = x(2 - y)$, $\\dot{y} = y(-1 + x)$. Hai điểm cân bằng $(0, 0)$ và $(1, 2)$ lần lượt thuộc loại nào theo ma trận Jacobian?',
      options: [
        '$(0,0)$ là Điểm yên ngựa (Saddle); $(1,2)$ là Tâm (Center)',
        '$(0,0)$ là Nút ổn định; $(1,2)$ là Xoáy ổn định',
        '$(0,0)$ là Nút không ổn định; $(1,2)$ là Yên ngựa',
        'Cả hai đều là Tâm (Center)'
      ],
      answer: 0,
      explanation: 'Ma trận Jacobian $J(x, y) = \\begin{pmatrix} 2 - y & -x \\\\ y & -1 + x \\end{pmatrix}$:\n- Tại $(0, 0)$: $J = \\begin{pmatrix} 2 & 0 \\\\ 0 & -1 \\end{pmatrix} \\implies \\det J = -2 < 0 \\implies$ **Yên ngựa (Saddle)**.\n- Tại $(1, 2)$: $J = \\begin{pmatrix} 0 & -1 \\\\ 2 & 0 \\end{pmatrix} \\implies \\text{tr } J = 0, \\det J = 2 > 0, \\lambda = \\pm i\\sqrt{2} \\implies$ **Tâm (Center)** (quỹ đạo tuần hoàn kín!).',
      vizConfig: { mode: 'ode-2d', fExpr: 'x*(2 - y)', gExpr: 'y*(-1 + x)', xMin: 0, xMax: 4, yMin: 0, yMax: 5, seeds: [[2, 1], [1.5, 2.5]] }
    },
    {
      id: 'sl-dyn-11', examSet: 'slide-dyn', topic: 'ode-2d', source: 'Handout HK261 Lecture 4 — Competing Species (p. 102–106)',
      title: 'Điều kiện cùng tồn tại (Coexistence) trong hệ Lotka–Volterra cạnh tranh',
      question: 'Trong hệ cạnh tranh 2 loài (Lecture 4), khi nào hai loài có thể **cùng tồn tại ổn định (Stable Coexistence)** tại điểm cân bằng nội $(x^*, y^*) > 0$?',
      options: [
        'Khi cạnh tranh nội loài (intraspecific) mạnh hơn cạnh tranh khác loài (interspecific), tức $\\det J(x^*, y^*) > 0$ và $\\text{tr } J < 0$.',
        'Khi cạnh tranh khác loài mạnh hơn cạnh tranh nội loài ($\\det J < 0$).',
        'Khi $\\text{tr } J > 0$ và $\\det J > 0$.',
        'Hai loài cạnh tranh không bao giờ cùng tồn tại được.'
      ],
      answer: 0,
      explanation: 'Tại cân bằng nội của hệ cạnh tranh, dấu của $\\det J(x^*, y^*)$ quyết định:\n- **Cùng tồn tại ổn định (Coexistence — Stable Node)**: mỗi loài tự kìm hãm mình mạnh hơn kìm hãm loài kia ($\\det J > 0, \\text{tr } J < 0$).\n- **Bistability (Saddle)**: cạnh tranh khác loài mạnh hơn ($\\det J < 0$), loài nào thắng phụ thuộc điều kiện ban đầu.\n- **Loại trừ cạnh tranh (Competitive Exclusion)**: không có giao điểm nội trong góc phần tư I.',
      vizConfig: { mode: 'ode-2d', fExpr: 'x*(3 - x - y)', gExpr: 'y*(2 - 0.5*x - y)', xMin: 0, xMax: 4, yMin: 0, yMax: 3.5, seeds: [[0.5, 0.5], [3, 0.5], [0.5, 2.5]] }
    },
    {
      id: 'sl-dyn-12', examSet: 'slide-dyn', topic: 'ode-2d', source: 'Handout HK261 Lecture 4 — Trace-Determinant Classification (p. 97–98)',
      title: 'Phân loại điểm cân bằng 2D qua $\\tau = \\text{tr } J$ và $\\Delta = \\det J$',
      question: 'Cho một điểm cân bằng của hệ ODE 2D có ma trận Jacobian với $\\tau = \\text{tr } J = -2$ và $\\Delta = \\det J = 5$. Điểm cân bằng này thuộc loại nào?',
      options: [
        'Nút ổn định (Stable Node)',
        'Xoáy ổn định (Stable Spiral)',
        'Điểm yên ngựa (Saddle)',
        'Xoáy không ổn định (Unstable Spiral)'
      ],
      answer: 1,
      explanation: 'Tính biệt thức $\\tau^2 - 4\\Delta = (-2)^2 - 4(5) = 4 - 20 = -16 < 0 \\implies$ trị riêng phức $\\lambda = -1 \\pm 2i$.\nVì $\\Delta = 5 > 0$, $\\tau^2 - 4\\Delta < 0$ và phần thực $\\tau/2 = -1 < 0 \\implies$ **Xoáy ổn định (Stable Spiral)**!',
      vizConfig: { mode: 'ode-2d', fExpr: '-x - 2*y', gExpr: '2*x - y', xMin: -4, xMax: 4, yMin: -4, yMax: 4, seeds: [[3, 1], [-2, 3]] }
    },

    /* ======================================================================
       SET 10: ĐỀ CUỐI KỲ HK241 (MÃ 4111 / 4101) — HỆ ĐỘNG LỰC
       ====================================================================== */
    {
      id: 'hk241-d3', examSet: 'hk241-dyn', topic: 'discrete-1d', source: 'Đề Cuối kỳ HK241 (Mã 4111) — Câu 3',
      title: 'So sánh lãi kép hàng quý + gửi thêm vs lãi kép hàng tháng (An & Chí)',
      question: 'An và Chí đều gửi ban đầu $\\$1000$ với lãi suất danh nghĩa 55%/năm. Tài khoản An cộng gộp **hàng quý** và gửi thêm $\\$80$ cuối mỗi năm; tài khoản Chí cộng gộp **hàng tháng** (không gửi thêm). Ở cuối năm thứ mấy thì tổng tiền lãi của Chí vượt tổng tiền lãi của An lần đầu tiên?',
      options: ['Năm thứ 2', 'Năm thứ 3', 'Năm thứ 4', 'Đáp án khác'],
      answer: 3,
      explanation: 'Tính hệ số nhân mỗi năm:\n- **An** (55%/năm, ghép hàng quý, gửi thêm $\\$80$ cuối mỗi năm): $r_A = (1 + 0.55/4)^4 \\approx 1.674193$, $A_{n+1} = r_A A_n + 80$, tổng vốn gốc sau $n$ năm là $1000 + 80n$.\n- **Chí** (55%/năm, ghép hàng tháng, không gửi thêm): $r_C = (1 + 0.55/12)^{12} \\approx 1.712181$, $C_n = 1000 \\cdot r_C^n$, tổng vốn gốc luôn là $1000$.\n\nSo sánh từng năm (**Tổng lãi = Số dư − Tổng vốn gốc**):\n| Năm $n$ | Số dư An $A_n$ | **Lãi An** | Số dư Chí $C_n$ | **Lãi Chí** |\n|---|---|---|---|---|\n| $1$ | $\\$1754.19$ | $\\$674.19$ | $\\$1712.18$ | **$\\$712.18$** |\n| $2$ | $\\$3016.86$ | $\\$1856.86$ | $\\$2931.56$ | **$\\$1931.56$** |\n| $3$ | $\\$5130.81$ | $\\$3890.81$ | $\\$5019.37$ | **$\\$4019.37$** |\n| $4$ | $\\$8669.96$ | $\\$7349.96$ | $\\$8594.07$ | **$\\$7594.07$** |\n| $5$ | $\\$14595.19$ | $\\$13195.19$ | **$\\$14714.61$** | **$\\$13714.61$** |\n\n- **Về tổng tiền lãi:** Ngay **cuối năm thứ 1**, lãi của Chí ($\\$712.18$) đã vượt lãi của An ($\\$674.19$) vì khoản $\\$80$ gửi thêm vào *cuối* năm 1 chưa kịp sinh lãi. Vì không có đáp án "Năm thứ 1", chọn **D (Đáp án khác)** (khớp `Solution 4111: D`).\n- *Phân biệt tránh nhầm:* Nếu đề hỏi **tổng số dư** (gồm cả vốn gốc đã nạp), thì đến cuối **năm thứ 5** Chí ($\\$14714.61$) mới vượt An ($\\$14595.19$).',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.6743, b: 80, a0: 1000, steps: 6 }
    },
    {
      id: 'hk241-d4', examSet: 'hk241-dyn', topic: 'discrete-1d', source: 'Đề Cuối kỳ HK241 (Mã 4111) — Câu 4',
      title: 'So sánh hai quần thể vi khuẩn tăng gấp 3 và gấp 2 mỗi 6 giờ',
      question: 'TS. Sáng Tạo có 1000 vi khuẩn tăng gấp 3 mỗi 6 giờ ($P_1(t) = 1000 \\cdot 3^{t/6}$). TS. Tiến Bộ có 3375 vi khuẩn tăng gấp 2 mỗi 6 giờ ($P_2(t) = 3375 \\cdot 2^{t/6}$). Phát biểu nào sau đây **ĐÚNG**?',
      options: [
        'Sau 30 giờ, cả hai quần thể vượt 200.000 vi khuẩn.',
        'Sau 18 giờ, $P_1 = 27000$ và $P_2 = 100000$.',
        'Quần thể của TS. Tiến Bộ vẫn lớn hơn quần thể của TS. Sáng Tạo sau 15 giờ.',
        'Sau 18 giờ hai quần thể bằng nhau ở mức 27000, sau 24 giờ $P_2 = 81000$.'
      ],
      answer: 2,
      explanation: 'Giải $P_1(t) = P_2(t) \\iff (3/2)^{t/6} = 3.375 = (3/2)^3 \\iff t/6 = 3 \\iff t = 18$ giờ (khi đó cả hai đều bằng $27000$).\n- Trước 18 giờ (tức tại $t = 15$ giờ): $P_2(15) > P_1(15)$ (**C ĐÚNG**!).\n- Tại $t = 24$ giờ: $P_2(24) = 3375 \\times 16 = 54000 \\neq 81000$ (D sai).\n- Tại $t = 30$ giờ: $P_2(30) = 3375 \\times 32 = 108000 < 200000$ (A sai).',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 3, b: 0, a0: 1000, steps: 5 }
    },
    {
      id: 'hk241-d5', examSet: 'hk241-dyn', topic: 'discrete-1d', source: 'Đề Cuối kỳ HK241 (Mã 4111) — Câu 5',
      title: 'Chọn mô hình tăng trưởng khớp dữ liệu Hoa Lumina (tổng sai số tuyệt đối nhỏ nhất)',
      question: 'Số lượng Hoa Lumina đo vào cuối các năm $t = 1, 2, 3, 4, 5$ lần lượt là `125, 150, 180, 220, 260`. Mô hình nào có **tổng sai số tuyệt đối (SAE)** nhỏ nhất so với dữ liệu?',
      options: [
        '$P(t) = 100(1 + 0.22)^t$',
        '$P(t) = 100(1 + 0.21)^t$',
        '$P(t) = 100 e^{0.21t}$',
        '$P(t) = 100 e^{0.20t}$'
      ],
      answer: 1,
      explanation: 'Tính tổng sai số $\\sum_{t=1}^5 |P(t) - y_t|$:\n- $100(1.21)^t$: `[121, 146.41, 177.16, 214.36, 259.37]` $\\implies$ SAE $= 4 + 3.59 + 2.84 + 5.64 + 0.63 = \\mathbf{16.70}$ (nhỏ nhất!).\n- $100(1.22)^t$: `[122, 148.84, 181.58, 221.53, 270.27]` $\\implies$ SAE $= \\mathbf{17.55}$.\n- $100 e^{0.20t} \\approx 100(1.2214)^t$: `[122.14, 149.18, 182.21, 222.55, 271.83]` $\\implies$ SAE $= \\mathbf{20.27}$.\n- $100 e^{0.21t}$: `[123.37, 152.20, 187.76, 231.64, 285.77]` $\\implies$ SAE $= \\mathbf{48.99}$.\nVậy đáp án chuẩn (khớp Solution 4111: B) là **$P(t) = 100(1 + 0.21)^t$**!',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.21, b: 0, a0: 100, steps: 5 }
    },
    {
      id: 'hk241-d10', examSet: 'hk241-dyn', topic: 'discrete-1d', source: 'Đề Cuối kỳ HK241 (Mã 4111) — Câu 10',
      title: 'Duy trì quần thể thỏ 200 con với tăng trưởng 25%/năm và săn bắn',
      question: 'Một khu bảo tồn có 200 con thỏ ban đầu, tăng trưởng tự nhiên 25%/năm ($a_{n+1} = 1.25 a_n - h$). Thợ săn được phép săn bao nhiêu con mỗi năm để giữ số thỏ duy trì **đúng ở mức cân bằng 200 con** (gần 200 nhất sau 3 năm)?',
      options: ['40', '50', '60', '70'],
      answer: 1,
      explanation: 'Để 200 là điểm cân bằng ($a^* = 200$): $200 = 1.25(200) - h \\implies h = 0.25 \\times 200 = \\mathbf{50}$ con/năm! (Khi $h=50$, $a_1 = a_2 = a_3 = 200$ chính xác tuyệt đối; lưu ý đáp án in Mã 4111 là 50, kiểm chứng trực tiếp trên bộ mô phỏng 1D bên phải!).',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.25, b: -50, a0: 200, steps: 5 }
    },
    {
      id: 'hk241-d15', examSet: 'hk241-dyn', topic: 'discrete-2d', source: 'Đề Cuối kỳ HK241 (Mã 4111) — Câu 15, 16, 17',
      title: 'Chuỗi 3 câu hệ dịch bệnh SIS rời rạc ($H_n, I_n, P_n$)',
      question: 'Mỗi tháng, 25% người nhiễm bệnh ($I_n$) hồi phục thành khỏe mạnh ($H_n$), và 20% người khỏe mạnh trở thành nhiễm bệnh (tổng dân số không đổi). Đặt $P_n = \\frac{I_n}{H_n + I_n}$. Hệ phương trình cho $P_{n+1}$ và tỉ lệ nhiễm bệnh dài hạn $\\lim_{n\\to\\infty} P_n$ lần lượt là:',
      options: [
        '$P_{n+1} = 0.2 + 0.55 P_n$; dài hạn $44.44\\%$',
        '$P_{n+1} = 0.25 + 0.75 P_n$; dài hạn $55.55\\%$',
        '$P_{n+1} = 0.2 + 0.75 P_n$; dài hạn $66.66\\%$',
        '$P_{n+1} = 0.55 + 0.2 P_n$; dài hạn $33.33\\%$'
      ],
      answer: 0,
      explanation: '1. Hệ 2D (Câu 15): $I_{n+1} = 0.75 I_n + 0.2 H_n$ và $H_{n+1} = 0.25 I_n + 0.8 H_n$.\n2. Chia cho tổng dân số $N = H_n + I_n$ (Câu 16): vì $H_n/N = 1 - P_n$, nên:\n$$P_{n+1} = 0.75 P_n + 0.2(1 - P_n) = \\mathbf{0.2 + 0.55 P_n}.$$\n3. Cân bằng dài hạn (Câu 17): $P^* = \\frac{0.2}{1 - 0.55} = \\frac{0.2}{0.45} = \\frac{4}{9} \\approx \\mathbf{44.44\\%}$!',
      vizConfig: { mode: 'discrete-2d', subMode: 'markov', a11: 0.75, a12: 0.2, a21: 0.25, a22: 0.8, x0: 10, y0: 90, steps: 15, labelX: 'Nhiễm I_n (%)', labelY: 'Khỏe H_n (%)' }
    },
    {
      id: 'hk241-d19', examSet: 'hk241-dyn', topic: 'ode-1d', source: 'Đề Cuối kỳ HK241 (Mã 4111) — Câu 19 & 20',
      title: 'Tăng trưởng Logistic với $K = 25000, P(0) = 1500, P(5) = 5000$',
      question: 'Một quần thể tăng trưởng theo mô hình logistic với sức chứa $K = 25000$. Ban đầu $P(0) = 1500$, sau 5 năm đạt $P(5) = 5000$. Tốc độ tăng trưởng $r$ và thời điểm đạt $20000$ cá thể lần lượt là:',
      options: [
        '$r \\approx 0.25$; $t \\approx 16$ năm',
        '$r \\approx 0.27$; $t \\approx 15.2$ năm',
        '$r \\approx 0.30$; $t \\approx 15.5$ năm',
        '$r \\approx 0.20$; $t \\approx 15.0$ năm'
      ],
      answer: 1,
      explanation: 'Từ nghiệm logistic $\\frac{P(t)}{K - P(t)} = \\frac{P_0}{K - P_0} e^{rt}$:\n- Tại $t = 5$: $\\frac{5000}{20000} = \\frac{1500}{23500} e^{5r} \\implies e^{5r} = \\frac{23500}{6000} = 3.9167 \\implies r = \\frac{\\ln(3.9167)}{5} \\approx \\mathbf{0.273}$ (Câu 20: C = 0.27).\n- Đạt $P(t) = 20000$: $\\frac{20000}{5000} = \\frac{1500}{23500} e^{rt} \\implies e^{rt} = 62.667 \\implies t = \\frac{\\ln(62.667)}{0.27305} \\approx \\mathbf{15.15 \\approx 15.2}$ năm (Câu 19: C = 15.2)!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '0.273*x*(1 - x/25000)', r: 0.273, K: 25000, x0: 1500, tEnd: 20, h: 1, exactKind: 'logistic' }
    },
    {
      id: 'hk241-d25', examSet: 'hk241-dyn', topic: 'ode-1d', source: 'Đề Cuối kỳ HK241 (Mã 4111) — Câu 25',
      title: 'Điểm cân bằng quần thể hươu đốm có di cư (Everwood)',
      question: 'Quần thể hươu đốm tuân theo $\\frac{dP}{dt} = 0.5 P\\left(1 - \\frac{P}{100}\\right) - 0.1 P$ với hiện tại $P(0) = 50$. Điểm cân bằng dương gần nhất với đáp án nào sau đây?',
      options: ['75 (chính xác $P^* = 80$)', '50', '150', '100'],
      answer: 0,
      explanation: 'Giải $\\frac{dP}{dt} = 0$: $P\\left(0.5 - 0.005 P - 0.1\\right) = 0 \\implies P(0.4 - 0.005 P) = 0 \\implies P^* = 0$ (không ổn định) và $P^* = \\frac{0.4}{0.005} = \\mathbf{80}$ (ổn định).\nTrong 4 đáp án `75, 50, 150, 100`, giá trị gần 80 nhất (sai số nhỏ nhất $|75 - 80| = 5$) là **75** (Solution 4111: A = 75)!',
      vizConfig: { mode: 'ode-1d', subMode: 'phaseline', expr: '0.5*x*(1 - x/100) - 0.1*x', xMin: -10, xMax: 120 }
    },

    /* ======================================================================
       SET 11: QUIZ 3 & 4 HỆ ĐỘNG LỰC (HK233 & HK241 TUẦN 16)
       ====================================================================== */
    {
      id: 'qz-dyn-1', examSet: 'quiz-dyn', topic: 'discrete-1d', source: 'Quiz 3 Dynamical System (HK233) — Q7',
      title: 'Khoản vay \\$1000 (24%/năm ghép tháng, trả \\$50/tháng) — kỳ thanh toán cuối',
      question: 'Một người vay $\\$1000$ với lãi suất 24%/năm (ghép hàng tháng, tức 2%/tháng). Mỗi tháng trả $\\$50$. Tháng cuối cùng người này cần trả bao nhiêu để dứt nợ?',
      options: ['$\\$28.06$', '$\\$41.33$', '$\\$39.09$', 'Phương án khác'],
      answer: 2,
      explanation: 'Phương trình dư nợ: $a_{n+1} = 1.02 a_n - 50$, $a_0 = 1000$.\nĐiểm cân bằng: $a^* = \\frac{-50}{1 - 1.02} = 2500 \\implies a_n = 2500 - 1500(1.02)^n$.\nGiải $a_n = 0 \\implies 1.02^n = 5/3 \\implies n = \\frac{\\ln(5/3)}{\\ln 1.02} \\approx 25.796$ tháng.\nCuối tháng thứ 25, dư nợ còn:\n$$a_{25} = 2500 - 1500(1.02)^{25} \\approx \\mathbf{39.091\\text{ USD}}.$$\n- Nếu cộng thêm $2\\%$ lãi ở tháng thứ 26, số tiền trả dứt nợ đúng theo mô hình là $39.091 \\times 1.02 \\approx \\mathbf{\\$39.87}$.\n- *Lưu ý đáp án gốc BK-LMS (Quiz 3 Q7):* Hệ thống gốc chấm **`$39.09`** (chính là dư nợ $a_{25}$ chưa nhân thêm $1.02$ ở tháng 26). Mình giữ key **C** để khớp đề Quiz gốc, nhưng nhớ kiểm tra kỹ đề thi cuối kỳ xem có tính thêm lãi kỳ cuối hay không!',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.02, b: -50, a0: 1000, steps: 26, targetVal: 0 }
    },
    {
      id: 'qz-dyn-2', examSet: 'quiz-dyn', topic: 'discrete-1d', source: 'Quiz 3 Dynamical System (HK233) — Q8',
      title: 'Khấu hao ô tô 20%/năm sau năm thứ 2',
      question: 'Một chiếc ô tô mất giá 40% năm đầu, 30% năm thứ hai, và **20%/năm từ năm thứ 3 trở đi**. Tôi mua chiếc xe giá $\\$14700$ khi nó đã 2 năm tuổi. Sau bao nhiêu năm kể từ lúc mua, giá trị xe giảm xuống dưới 25% số tiền tôi đã trả?',
      options: ['7 năm', '6 năm', '8 năm', '5 năm'],
      answer: 0,
      explanation: 'Kể từ lúc mua (xe đã 2 năm tuổi), mỗi năm xe giữ lại 80% giá trị: $V_n = 14700 \\cdot (0.8)^n$.\nCần $(0.8)^n < 0.25 \\iff n > \\frac{\\ln 0.25}{\\ln 0.8} \\approx 6.213 \\implies$ **7 năm**! (Thử kiểm chứng: $0.8^6 = 0.2621 > 0.25$, $0.8^7 = 0.2097 < 0.25$).',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 0.8, b: 0, a0: 14700, steps: 10, targetVal: 3675 }
    },
    {
      id: 'qz-dyn-3', examSet: 'quiz-dyn', topic: 'discrete-1d', source: 'Quiz 3 Dynamical System (HK233) — Q9',
      title: 'Tính khoản trả góp hàng tháng cố định cho khoản vay \\$500 trong 18 tháng',
      question: 'Tìm khoản hoàn trả hàng tháng cố định $p$ cho khoản vay $\\$500$ với lãi suất 24%/năm (ghép hàng tháng = 2%/tháng) để trả hết nợ sau đúng 18 tháng.',
      options: ['$\\$35.32$', 'Phương án khác', '$\\$33.35$', '$\\$42.30$'],
      answer: 2,
      explanation: 'Ta có $a_{18} = 0 \\implies 500(1.02)^{18} - p\\frac{1.02^{18} - 1}{0.02} = 0 \\implies p = \\frac{500 \\times 0.02 \\times 1.02^{18}}{1.02^{18} - 1} \\approx \\mathbf{\\$33.35}$!',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.02, b: -33.35, a0: 500, steps: 18, targetVal: 0 }
    },
    {
      id: 'qz-dyn-4', examSet: 'quiz-dyn', topic: 'discrete-1d', source: 'Quiz 3 Dynamical System (HK233) — Q4 & Q10',
      title: 'Tốc độ tăng sản lượng lương thực để tự cung tự cấp sau 10 năm',
      question: 'Dân số hiện tại 56 triệu, tăng 3,7%/năm; mỗi người cần 65 đơn vị lương thực/năm. Hiện sản xuất 2500 triệu đơn vị/năm. Cần tăng sản lượng lương thực với tỉ lệ cố định bao nhiêu %/năm để tự cung tự cấp sau đúng 10 năm?',
      options: ['$7.67\\%$', '$6.32\\%$', '$5.53\\%$', 'Phương án khác'],
      answer: 0,
      explanation: 'Sau 10 năm, nhu cầu lương thực là: $D_{10} = 56 \\times (1.037)^{10} \\times 65 \\approx 5234.67$ triệu đơn vị.\nCần $2500(1 + g)^{10} = 5234.67 \\implies 1 + g = (2.09387)^{1/10} \\approx 1.07670 \\implies g \\approx \\mathbf{7.67\\%}$/năm!',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.0767, b: 0, a0: 2500, steps: 10 }
    },
    {
      id: 'qz-dyn-5', examSet: 'quiz-dyn', topic: 'discrete-1d', source: 'Quiz 3–4 Week 16 (HK241) — Q8',
      title: 'Ngân hàng xử lý nợ xấu giảm 18%/năm (CITI Bank)',
      question: 'Nợ xấu ban đầu là 600 triệu USD/năm ($a_0 = 600$) và giảm 18% mỗi năm. Ngân hàng được xem là xử lý hiệu quả khi nợ xấu giảm xuống dưới 100 triệu USD/năm. Công thức sai phân và năm $n$ đầu tiên đạt hiệu quả là:',
      options: [
        '$a_n = 0.82 a_{n-1}, \\, a_0 = 600$, và $n = 10$',
        '$a_n = 0.80 a_{n-1}, \\, a_0 = 640$, và $n = 10$',
        '$a_n = 0.82 a_{n+1}, \\, a_0 = 640$, và $n = 9$',
        '$a_n = 0.18 a_{n-1}, \\, a_0 = 600$, và $n = 11$'
      ],
      answer: 0,
      explanation: 'Giảm 18%/năm nghĩa là giữ lại 82%: $a_n = 0.82 a_{n-1} = 600 (0.82)^n$.\nGiải $600(0.82)^n < 100 \\iff n > \\frac{\\ln(1/6)}{\\ln 0.82} \\approx 9.029 \\implies \\mathbf{n = 10}$ (tại $n=9$ còn $100.57 > 100$, tại $n=10$ còn $82.47 < 100$).',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 0.82, b: 0, a0: 600, steps: 12, targetVal: 100 }
    },
    {
      id: 'qz-dyn-6', examSet: 'quiz-dyn', topic: 'discrete-2d', source: 'Quiz 3–4 Week 16 (HK241) — Q10',
      title: 'Hệ thuê xe 2 thành phố Sydney – Canberra (1300 xe)',
      question: '30% xe thuê ở Sydney trả lại Sydney (70% sang Canberra); 40% xe thuê ở Canberra trả lại Canberra (60% về Sydney). Tổng số xe là 1300. Cặp giá trị cân bằng dài hạn $(S^*, C^*)$ là:',
      options: ['$(700, 600)$', '$(600, 700)$', '$(800, 500)$', '$(650, 650)$'],
      answer: 1,
      explanation: 'Hệ phương trình: $S_{n+1} = 0.3 S_n + 0.6 C_n$ và $C_{n+1} = 0.7 S_n + 0.4 C_n$.\nTại cân bằng: $0.7 S = 0.6 C \\implies \\frac{S}{C} = \\frac{6}{7}$.\nVới $S + C = 1300 \\implies S^* = \\mathbf{600}, \\, C^* = \\mathbf{700}$!',
      vizConfig: { mode: 'discrete-2d', subMode: 'markov', a11: 0.3, a12: 0.6, a21: 0.7, a22: 0.4, x0: 1300, y0: 0, steps: 16, labelX: 'Sydney', labelY: 'Canberra' }
    },
    {
      id: 'qz-dyn-7', examSet: 'quiz-dyn', topic: 'ode-2d', source: 'Quiz 3–4 Week 16 (HK241) — Q11',
      title: 'Đường đẳng tà (Nullclines) và điểm cân bằng của hệ Lotka–Volterra',
      question: 'Với hệ Lotka–Volterra $\\dot{x} = ax - bxy$, $\\dot{y} = -cy + dxy$ ($a, b, c, d > 0$), tập hợp các đường nullcline và các điểm cân bằng trong mặt phẳng pha $(x, y)$ là:',
      options: [
        'Hai đường thẳng $y = 0, x = c/d$ và một điểm cân bằng $(c/d, a/b)$.',
        'Ba đường thẳng $x = 0, y = 0, y = a/b$ và một điểm cân bằng $(c/d, a/b)$.',
        'Bốn đường thẳng $x = 0, y = a/b, y = 0, x = c/d$ và hai điểm cân bằng $(0, 0)$ cùng $(c/d, a/b)$.',
        'Ba đường thẳng và điểm cân bằng $(a/b, c/d)$.'
      ],
      answer: 2,
      explanation: '- $x$-nullcline ($\\dot{x} = 0$): $x(a - by) = 0 \\implies$ hai đường thẳng $x = 0$ và $y = a/b$.\n- $y$-nullcline ($\\dot{y} = 0$): $y(-c + dx) = 0 \\implies$ hai đường thẳng $y = 0$ và $x = c/d$.\n- Giao của $x$-nullcline với $y$-nullcline cho đúng 2 điểm cân bằng: $(0, 0)$ (Yên ngựa) và $(c/d, a/b)$ (Tâm)!',
      vizConfig: { mode: 'ode-2d', fExpr: 'x*(1 - 0.5*y)', gExpr: 'y*(-0.75 + 0.25*x)', xMin: 0, xMax: 8, yMin: 0, yMax: 5, seeds: [[6, 2], [4, 2.5]] }
    },
    {
      id: 'qz-dyn-8', examSet: 'quiz-dyn', topic: 'ode-1d', source: 'Quiz 3–4 Week 16 (HK241) — Q12 & Q13 & MM5 Problem 5.4',
      title: 'Khuếch tán thông tin theo Logistic ($N = 5000, t^* = 3$, tính $X(12)$)',
      question: 'Một cộng đồng có $N = 5000$ người, ghi nhận số người biết tin $X(t)$ tại $t = 2, 3, 6, 10$ ngày cho $\\ln\\frac{X}{N - X} = -0.5, 0, 1.5, 3.5$ (tuyến tính theo $t$ với $t^* = 3$). Công thức tường minh $X(t)$ và giá trị dự báo $X(12)$ là:',
      options: [
        '$X(t) = \\frac{5000}{1 + e^{-0.5(t-3)}}$ và $X(12) \\approx 4853$',
        '$X(t) = \\frac{5000}{1 + e^{0.5(t-3)}}$ và $X(12) \\approx 4945$',
        '$X(t) = \\frac{5000}{1 + e^{-0.5(t-3)}}$ và $X(12) \\approx 4945$',
        'Không phải hàm logistic'
      ],
      answer: 2,
      explanation: 'Vì $\\ln\\frac{X}{5000 - X} = 0.5(t - 3)$ là hàm tuyến tính theo $t$, nên $X(t)$ chính xác là đường cong logistic:\n$$X(t) = \\frac{5000}{1 + e^{-0.5(t - 3)}}.$$\nTại $t = 12$: $X(12) = \\frac{5000}{1 + e^{-4.5}} = \\frac{5000}{1 + 0.011109} \\approx \\mathbf{4945}$ người!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '0.5*x*(1 - x/5000)', r: 0.5, K: 5000, x0: 2500, tEnd: 12, h: 1, exactKind: 'logistic' }
    },

    /* ======================================================================
       SET 12: ĐỀ CUỐI KỲ HK233, HK191 & HK182 — HỆ ĐỘNG LỰC
       ====================================================================== */
    {
      id: 'hk233-d15', examSet: 'hk233-182-dyn', topic: 'ode-1d', source: 'Đề Cuối kỳ HK233 (Mã 2331) — Câu 15',
      title: 'Tích phân phương trình vốn chứng khoán $dK/dt = 3\\sqrt{t} + 2$',
      question: 'Vốn chứng khoán $K(t)$ biến động theo phương trình $\\frac{dK}{dt} = 3\\sqrt{t} + 2$ với $K(1) = 25$. Tính $K(4)$.',
      options: ['30', '40', '45', '25'],
      answer: 2,
      explanation: 'Lấy nguyên hàm hai vế: $K(t) = \\int (3 t^{1/2} + 2)\\,dt = 2 t^{3/2} + 2t + C$.\nTừ $K(1) = 2(1) + 2(1) + C = 25 \\implies C = 21$.\nVậy $K(4) = 2(4^{3/2}) + 2(4) + 21 = 16 + 8 + 21 = \\mathbf{45}$!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '3*sqrt(t) + 2', x0: 25, t0: 1, tEnd: 4, h: 0.5 }
    },
    {
      id: 'hk233-d17', examSet: 'hk233-182-dyn', topic: 'ode-1d', source: 'Đề Cuối kỳ HK233 (Mã 2331) — Câu 17 & 21',
      title: 'Phân rã phóng xạ $y = y_0 e^{-0.03t}$ còn 40% khối lượng',
      question: 'Chất phóng xạ phân rã theo $y = y_0 e^{-0.03 t}$ ($t$ tính bằng ngày). Mất bao lâu để lượng chất chỉ còn lại 40% khối lượng ban đầu?',
      options: ['30,5 ngày', '52,8 ngày', '13,3 ngày', 'Phương án khác'],
      answer: 0,
      explanation: 'Giải $e^{-0.03 t} = 0.4 \\implies t = \\frac{-\\ln(0.4)}{0.03} = \\frac{0.91629}{0.03} \\approx \\mathbf{30.54}$ ngày!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '-0.03*x', r: -0.03, x0: 100, tEnd: 35, h: 5, exactKind: 'exp' }
    },
    {
      id: 'hk233-d22', examSet: 'hk233-182-dyn', topic: 'discrete-2d', source: 'Đề Cuối kỳ HK233 (Mã 2331) — Câu 22',
      title: 'Cân bằng thị phần Vietnam Airlines và VietJet Air (Markov 2D)',
      question: 'Hàng tuần, 90% khách đi Vietnam Airlines tiếp tục đi VNA (10% sang VietJet); 70% khách đi VietJet tiếp tục đi VietJet (30% sang VNA). Về lâu dài, tỉ lệ hành khách của VNA và VietJet lần lượt là:',
      options: ['60% và 40%', '75% và 25%', '66,67% và 33,33%', 'Phương án khác'],
      answer: 1,
      explanation: 'Tại trạng thái cân bằng: $0.10 V = 0.30 J \\implies V = 3J$.\nVới $V + J = 100\\% \\implies V^* = \\mathbf{75\\%}, \\, J^* = \\mathbf{25\\%}$!',
      vizConfig: { mode: 'discrete-2d', subMode: 'markov', a11: 0.9, a12: 0.3, a21: 0.1, a22: 0.7, x0: 50, y0: 50, steps: 18, labelX: 'Vietnam Airlines (%)', labelY: 'VietJet Air (%)' }
    },
    {
      id: 'hk182-d4', examSet: 'hk233-182-dyn', topic: 'ode-1d', source: 'Đề Cuối kỳ HK182 (Mã 1811) — Câu 4 & Quiz 3 Q2',
      title: 'Từ thời gian tăng gấp ba (20 năm) tính thời gian tăng gấp đôi',
      question: 'Một quần thể tăng trưởng mũ liên tục sao cho số lượng **tăng gấp ba cứ sau 20 năm**. Hỏi mất bao lâu để số lượng **tăng gấp đôi**?',
      options: ['13,3 năm', '12,6 năm', '11,6 năm', '12,2 năm'],
      answer: 1,
      explanation: 'Từ $e^{20r} = 3 \\implies r = \\frac{\\ln 3}{20} \\approx 0.05493$.\nThời gian tăng gấp đôi: $T_2 = \\frac{\\ln 2}{r} = 20 \\cdot \\frac{\\ln 2}{\\ln 3} \\approx \\mathbf{12.62}$ năm!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '0.05493*x', r: 0.05493, x0: 100, tEnd: 20, h: 2, exactKind: 'exp' }
    },
    {
      id: 'hk182-d5', examSet: 'hk233-182-dyn', topic: 'ode-1d', source: 'Đề Cuối kỳ HK182 (Mã 1811) — Câu 5, 6, 7',
      title: 'Đàn cá mắc bệnh chết với tỉ lệ tử vong $\\delta \\propto 1/\\sqrt{P}$ (3 câu liên tiếp)',
      question: 'Quần thể cá $P(t)$ ngừng sinh sản ($\\beta = 0$) và tỉ lệ cá chết mỗi tuần (tức $\\delta = -\\frac{1}{P}\\frac{dP}{dt}$) tỉ lệ với $1/\\sqrt{P}$, dẫn đến $\\frac{dP}{dt} = -k\\sqrt{P}$ ($k > 0$). Nếu ban đầu có 900 con và sau 6 tuần còn 441 con, mất bao lâu để **toàn bộ cá chết hết**?',
      options: ['$t = 20$ tuần', '$t = 16$ tuần', '$t = 18$ tuần', '$t = 25$ tuần'],
      answer: 0,
      explanation: 'Tách biến: $\\frac{dP}{\\sqrt{P}} = -k\\,dt \\implies 2\\sqrt{P(t)} = 2\\sqrt{P_0} - kt \\implies \\sqrt{P(t)} = \\sqrt{P_0} - \\frac{k}{2}t$.\n- Thời điểm giảm một nửa ($P = P_0/2$, Câu 6): $t_{1/2} = \\frac{(2 - \\sqrt{2})\\sqrt{P_0}}{k}$.\n- Thay $P_0 = 900 (\\sqrt{P_0} = 30)$ và $P(6) = 441 (\\sqrt{P(6)} = 21)$: $21 = 30 - 3k \\implies k = 3$.\n- Cá chết hết ($P(t) = 0$): $30 - 1.5 t = 0 \\implies t = \\mathbf{20}$ tuần!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '-3*sqrt(max(0, x))', x0: 900, tEnd: 20, h: 2 }
    },
    {
      id: 'hk182-d20', examSet: 'hk233-182-dyn', topic: 'ode-1d', source: 'Đề Cuối kỳ HK182 (Mã 1811) — Câu 20 & HK191 Q4',
      title: 'Tìm giới hạn $\\lim_{t\\to+\\infty} P(t)$ của phương trình Logistic',
      question: 'Cho quần thể $P(t)$ tuân theo $\\frac{dP}{dt} = P\\left(2 - \\frac{P}{5000}\\right)$ với $P(0) = 3000$. Giá trị giới hạn $\\lim_{t \\to +\\infty} P(t)$ bằng:',
      options: ['5000', '10000', '2500', '$+\\infty$'],
      answer: 1,
      explanation: 'Viết lại dạng chuẩn Logistic: $\\frac{dP}{dt} = 2 P \\left(1 - \\frac{P}{10000}\\right)$.\nSức chứa môi trường $K = \\mathbf{10000}$ là điểm cân bằng ổn định duy nhất với $P(0) > 0$. (Cẩn thận bẫy nhìn số 5000 dưới mẫu mà quên hệ số 2!).',
      vizConfig: { mode: 'ode-1d', subMode: 'phaseline', expr: 'x*(2 - x/5000)', xMin: -500, xMax: 12000 }
    },
    {
      id: 'hk182-d23', examSet: 'hk233-182-dyn', topic: 'discrete-2d', source: 'Đề Cuối kỳ HK182 (Mã 1811) — Câu 23 & HK191 Q2',
      title: 'Canteen A4 và C6 (ĐHBK Cơ sở 1) — Tỉ lệ sinh viên dài hạn',
      question: '25% sinh viên ăn tại Canteen A4 sẽ quay lại A4 hôm sau (75% sang C6); 93% sinh viên ăn tại C6 sẽ quay lại C6 (7% sang A4). Về dài hạn, tỉ lệ sinh viên tại A4 và C6 lần lượt là:',
      options: ['8% và 92%', '8,5% và 91,5%', '9,5% và 90,5%', '10% và 90%'],
      answer: 1,
      explanation: 'Tại cân bằng: $0.75 A = 0.07 C \\implies \\frac{A}{A + C} = \\frac{0.07}{0.75 + 0.07} = \\frac{7}{82} \\approx \\mathbf{8.537\\% \\approx 8.5\\%}$, còn C6 là **91,5%**!',
      vizConfig: { mode: 'discrete-2d', subMode: 'markov', a11: 0.25, a12: 0.07, a21: 0.75, a22: 0.93, x0: 50, y0: 50, steps: 12, labelX: 'Canteen A4 (%)', labelY: 'Canteen C6 (%)' }
    },
    {
      id: 'hk191-d5', examSet: 'hk233-182-dyn', topic: 'ode-1d', source: 'Đề HK191 (Mã 1911) — Câu 5, 6 & HK182 Q8',
      title: 'Lãi gộp liên tục 11,8%/năm & Lãi kép 6%/nửa năm',
      question: 'Sau 2 năm với lãi gộp **liên tục** 11,8%/năm, số tiền trong tài khoản ông Minh là $\\$11800$. Số tiền gốc ban đầu gần nhất là bao nhiêu?',
      options: ['$\\$10000$', '$\\$9319.41$', '$\\$9500.36$', '$\\$9000$'],
      answer: 1,
      explanation: 'Lãi gộp liên tục: $A(t) = A_0 e^{rt} \\implies A_0 = 11800 \\cdot e^{-0.118 \\times 2} = 11800 \\cdot e^{-0.236} \\approx \\mathbf{\\$9319.41}$!\n(Còn với câu lãi kép 6% mỗi nửa năm — Câu 6 HK191: $(1.06)^{2t} = 2 \\implies t = \\frac{\\ln 2}{2 \\ln 1.06} \\approx 5.95$ năm, hay nếu đề 6%/năm ghép nửa năm là $11.7$ năm!).',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '0.118*x', r: 0.118, x0: 9319.41, tEnd: 2, h: 0.5, exactKind: 'exp' }
    },

    /* ======================================================================
       SET 13: ĐỀ HK201 (EULER/RK), HK192 (SIR) & HK171 (MARKOV 3×3)
       ====================================================================== */
    {
      id: 'hk201-d4', examSet: 'hk201-192-dyn', topic: 'ode-1d', source: 'Đề Cuối kỳ HK201 (EN 2811) — Q3, Q4 & Q5',
      title: 'Bài toán áp suất hơi nhà kính — Forward Euler 2 bước & Midpoint 1/2-rule',
      question: 'Cho mô hình áp suất hơi nhà kính $\\dot{x} = \\frac{U\\phi}{Ah} + \\frac{k(x)(C - x)}{h}$ với $C=2986, h=1.94, A=100, U=0.85, \\phi=1.39$ và $k(x) = (8x^2 - 47713x + 79259056)^{-1}$. Biết $x_0 = 2500\\text{ pa}$ và $f(2500) \\approx 0.00611\\text{ pa/s}$. Xấp xỉ $x$ sau **10 phút (600 s)** bằng Forward Euler với **2 bước thời gian** ($\\Delta t = 300\\text{ s}$) là:',
      options: ['$2503.67\\text{ pa}$', '$2503.22\\text{ pa}$', '$2503.10\\text{ pa}$', '$2503.91\\text{ pa}$'],
      answer: 0,
      explanation: 'Với $\\Delta t = 300\\text{ s}$:\n- $f(2500) = \\frac{0.85\\times 1.39}{194} + \\frac{486 / (8\\cdot 2500^2 - 47713\\cdot 2500 + 79259056)}{1.94} \\approx 0.0060902 + 0.0000251 = 0.0061153\\text{ pa/s}$.\n- $x_1 = 2500 + 300(0.0061153) = 2501.8346$.\n- $x_2 = 2501.8346 + 300 f(2501.8346) \\approx \\mathbf{2503.67}\\text{ pa}$!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '(0.85*1.39)/(100*1.94) + (2986 - x)/(1.94*(8*x*x - 47713*x + 79259056))', x0: 2500, tEnd: 600, h: 300 }
    },
    {
      id: 'hk201-d7', examSet: 'hk201-192-dyn', topic: 'ode-1d', source: 'Đề Cuối kỳ HK201 (EN 2811) — Q6, Q7, Q8 & Q10',
      title: 'Hàm ổn định $\\Phi(z)$, A-stability của 3/2-rule & Sai số cắt cụt Backward Euler',
      question: 'Cho phương pháp 3/2-rule: $x_{n+3/2} = x_n + \\frac{3}{2} f(x_n)\\Delta t$ và $x_{n+1} = x_n + \\left[\\frac{2}{3}f(x_n) + \\frac{1}{3}f(x_{n+3/2})\\right]\\Delta t$. Khi áp dụng lên bài toán thử $\\dot{x} = \\lambda x$ ($z = \\lambda \\Delta t$), hàm ổn định $\\Phi(z)$ và tính chất A-stable là gì?',
      options: [
        '$\\Phi(z) = 1 + z + \\frac{z^2}{2}$ và **KHÔNG** A-stable (vì mọi phương pháp RK tường minh đều không A-stable!)',
        '$\\Phi(z) = \\frac{1}{1 - z}$ và A-stable',
        '$\\Phi(z) = 1 + z^3$ và A-stable',
        '$\\Phi(z) = \\frac{2 - z}{2 + z}$ và A-stable'
      ],
      answer: 0,
      explanation: 'Thay $f(x) = \\lambda x$ và $z = \\lambda \\Delta t$:\n- $x_{n+3/2} = (1 + \\frac{3}{2}z) x_n$.\n- $x_{n+1} = x_n + \\left[\\frac{2}{3}z + \\frac{1}{3}z(1 + \\frac{3}{2}z)\\right] x_n = \\left(\\mathbf{1 + z + \\frac{z^2}{2}}\\right) x_n$.\nVì $|\\Phi(z)| \\to \\infty$ khi $\\text{Re}(z) \\to -\\infty$, phương pháp tường minh (explicit) này **không** A-stable! (Ngoài ra Câu 10: sai số cắt cụt địa phương LTE của Backward/Forward Euler là $O(\\Delta t^2)$, còn sai số toàn cục là $O(\\Delta t)$).',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '-3*x + 2', x0: 1, tEnd: 0.6, h: 0.15 }
    },
    {
      id: 'hk192-d23', examSet: 'hk201-192-dyn', topic: 'discrete-2d', source: 'Đề Cuối kỳ HK192 (MT18 2571) — Câu 1, 16, 23 (Discrete SIR)',
      title: 'Mô phỏng dịch bệnh SIR rời rạc sau 3 tuần (HK192)',
      question: 'Xét mô hình SIR rời rạc với dân số $N = 500$, ban đầu $I_0 = 10, R_0 = 0, S_0 = 490$. Tỉ lệ hồi phục $\\gamma = 60\\% = 0.6$ và tỉ lệ lây lan $\\beta = 0.3\\% = 0.003$. Số người nhiễm bệnh sau 3 tuần ($I_3$) là:',
      options: ['$34.14$', '$59.61$', '$54.95$', '$34.33$'],
      answer: 1,
      explanation: 'Tính từng tuần theo $S_{n+1} = S_n - 0.003 S_n I_n$, $I_{n+1} = I_n + 0.003 S_n I_n - 0.6 I_n$:\n- Tuần 0: $S_0 = 490, I_0 = 10$.\n- Tuần 1: ca mới $= 0.003(490)(10) = 14.7$, khỏi $= 6 \\implies S_1 = 475.3, I_1 = 18.70$.\n- Tuần 2: ca mới $= 0.003(475.3)(18.7) = 26.664$, khỏi $= 11.22 \\implies S_2 = 448.64, I_2 = 34.14$.\n- Tuần 3: ca mới $= 0.003(448.64)(34.14) = 45.95$, khỏi $= 20.49 \\implies I_3 \\approx \\mathbf{59.61}$!',
      vizConfig: { mode: 'discrete-2d', subMode: 'sir', S0: 490, I0: 10, R0: 0, a: 0.003, r: 0.6, steps: 10 }
    },
    {
      id: 'hk192-d21', examSet: 'hk201-192-dyn', topic: 'ode-2d', source: 'Đề Cuối kỳ HK192 (MT18 2571) — Câu 14, 19, 21, 22, 25 (Continuous SIR)',
      title: 'Tuyến tính hóa SIR liên tục quanh $(N, 0)$, hệ số $R_0$ và bất biến $R(t)$',
      question: 'Xét hệ SIR liên tục $\\dot{S} = -\\beta SI, \\, \\dot{I} = \\beta SI - \\gamma I, \\, \\dot{R} = \\gamma I$ quanh điểm cân bằng không bệnh $(S, I) = (N, 0)$. Phương trình tuyến tính hóa của $I$ và điều kiện bùng phát dịch (tăng hàm mũ) là:',
      options: [
        '$\\frac{dI}{dt} = (\\beta N - \\gamma)I$, bùng phát khi $R_0 = \\frac{\\beta N}{\\gamma} > 1$',
        '$\\frac{dI}{dt} = (\\beta N + \\gamma)I$, bùng phát khi $R_0 = \\frac{\\beta}{\\gamma} > 1$',
        '$\\frac{dI}{dt} = \\beta N I - \\gamma S$, bùng phát khi $R_0 = \\frac{\\beta N}{\\gamma} < 1$',
        'Hệ SIR không có trạng thái cân bằng'
      ],
      answer: 0,
      explanation: '- Đạo hàm riêng $g(S, I) = \\beta SI - \\gamma I$ tại $(N, 0)$: $g_S = \\beta I = 0$, $g_I = \\beta N - \\gamma \\implies \\frac{dI}{dt} = (\\beta N - \\gamma)I \\implies I(t) = I(0)e^{(\\beta N - \\gamma)t}$.\n- Dịch tăng hàm mũ khi $\\beta N - \\gamma > 0 \\iff R_0 = \\frac{\\beta N}{\\gamma} > 1$.\n- Câu 22 (bất biến): $\\frac{dR}{dS} = -\\frac{\\gamma}{\\beta S} \\implies R(t) = R(0) + \\frac{\\gamma}{\\beta}\\ln\\frac{S(0)}{S(t)}$.\n- Câu 25: Trạng thái cân bằng đạt được **khi $I = 0$ (không còn người mắc bệnh)**!',
      vizConfig: { mode: 'ode-2d', fExpr: '-0.002*x*y', gExpr: '0.002*x*y - 0.3*y', xMin: 0, xMax: 500, yMin: 0, yMax: 300, seeds: [[490, 10], [350, 20]] }
    },
    {
      id: 'hk171-d1', examSet: 'hk201-192-dyn', topic: 'discrete-2d', source: 'Đề Mẫu HK171 (Mã 1611) — Câu 1 & 2 (Markov 3 trạng thái)',
      title: 'Ma trận chuyển trạng thái Markov 3×3 (Bầu cử R, D, I)',
      question: 'Trong khảo sát bầu cử 3 ứng viên R, D, I: từ R (75% giữ R, 5% sang D, 20% sang I); từ D (20% sang R, 60% giữ D, 20% sang I); từ I (40% sang R, 20% sang D, 40% giữ I). Hệ cân bằng $(A - I)\\mathbf{x} = \\mathbf{0}$ có hàng thứ nhất là:',
      options: [
        '$-0.25 R + 0.20 D + 0.40 I = 0$',
        '$-0.25 R + 0.05 D + 0.20 I = 0$',
        '$0.75 R + 0.20 D + 0.40 I = 0$',
        '$-0.25 R + 0.40 D + 0.20 I = 0$'
      ],
      answer: 0,
      explanation: 'Mỗi **cột** của ma trận chuyển $A$ tương ứng với xác suất rời khỏi 1 trạng thái (tổng mỗi cột = 1!):\n- Cột R: $(0.75, 0.05, 0.20)^T$; Cột D: $(0.20, 0.60, 0.20)^T$; Cột I: $(0.40, 0.20, 0.40)^T$.\nDo đó $R_{n+1} = 0.75 R_n + 0.20 D_n + 0.40 I_n$. Tại cân bằng $R_{n+1} = R_n \\iff \\mathbf{-0.25 R + 0.20 D + 0.40 I = 0}$!',
      vizConfig: { mode: 'discrete-2d', subMode: 'markov', a11: 0.75, a12: 0.25, a21: 0.25, a22: 0.75, x0: 50, y0: 50, steps: 12, labelX: 'Nhóm R (%)', labelY: 'Nhóm D+I (%)' }
    },
    /* --- Bổ sung các câu trọng điểm từ Slide/Handout/Exo/Exam để bao phủ 100% --- */
    {
      id: 'sl-auto-13', examSet: 'slide-auto', topic: 'nfa-dfa', source: 'Slide 4.44 (NFA 1 có ε-transition — main-4.tex)',
      title: 'Khử ε-transition & chuyển đổi ε-NFA Slide 4.44 sang DFA',
      question: 'Xét $\\varepsilon$-NFA 2 trạng thái trên $\\Sigma = \\{a, b, c\\}$ ở Slide 4.44 (NFA 1): $0$ (đầu) `--b,c--> 0`, `0 --a,ε--> 1` (chấp nhận), `1 --b,c--> 1`, `1 --a--> 0`. Tập trạng thái khởi đầu của DFA sau khi tính $\\varepsilon\\text{-closure}(\\{0\\})$ là gì và DFA chấp nhận ngôn ngữ nào?',
      options: [
        '$S_0 = \\{0, 1\\}$ — chấp nhận mọi chuỗi trên $\\{a, b, c\\}$ ($\\Sigma^*$)!',
        '$S_0 = \\{0\\}$ — chỉ chấp nhận chuỗi có số chẵn chữ `a`.',
        '$S_0 = \\{0, 1\\}$ — chỉ chấp nhận chuỗi kết thúc bằng `a`.',
        '$S_0 = \\{1\\}$ — ngôn ngữ rỗng.'
      ],
      answer: 0,
      explanation: 'Tính $\\varepsilon\\text{-closure}(\\{0\\}) = \\{0, 1\\}$ (chứa trạng thái kết thúc `1` nên $S_0$ là trạng thái chấp nhận!).\nTừ $\\{0, 1\\}$:\n- Đọc `a`: `move({0,1}, a) = {1, 0}` $\\implies \\varepsilon\\text{-closure} = \\{0, 1\\}$.\n- Đọc `b, c`: `move({0,1}, b/c) = {0, 1}` $\\implies \\varepsilon\\text{-closure} = \\{0, 1\\}$.\nVậy DFA chỉ có **1 trạng thái duy nhất** `{0, 1}` chấp nhận toàn bộ $\\Sigma^*$!',
      vizConfig: { mode: 'nfa-dfa', fa: { name: 'Slide 4.44 NFA 1 (ε-NFA)', states: ['0', '1'], alphabet: ['a', 'b', 'c'], start: '0', accept: ['1'], transitions: [{ from: '0', symbol: 'b', to: '0' }, { from: '0', symbol: 'c', to: '0' }, { from: '0', symbol: 'a', to: '1' }, { from: '0', symbol: 'ε', to: '1' }, { from: '1', symbol: 'b', to: '1' }, { from: '1', symbol: 'c', to: '1' }, { from: '1', symbol: 'a', to: '0' }] }, includeDeadState: true }
    },
    {
      id: 'sl-auto-14', examSet: 'slide-auto', topic: 'min-dfa', source: 'Slide 4.61 (Equivalent Automatons — main-4.tex)',
      title: 'Kiểm tra tương đương 2 DFA 3 trạng thái và 4 trạng thái (Slide 4.61)',
      question: 'Xét hai DFA $M_1$ ($q_0$ [đầu, kết thúc], $q_1, q_2$: `q0--b-->q1, q1--b-->q0, q0--a-->q2, q1--a-->q2, q2--a-->q1, q2--b-->q2`) và $M_2$ ($p_0$ [đầu, kết thúc], $p_1, p_2, p_3$: `p0--b-->p1, p1--b-->p0, p0--a-->p2, p1--a-->p2, p2--b-->p2, p2--a-->p3, p3--a-->p2, p3--b-->p0`) ở Slide 4.61. Chúng có tương đương không?',
      options: [
        'Tương đương nhau ($M_2$ tối tiểu hóa gộp $\\{p_1, p_3\\}$ thành đúng 3 trạng thái đẳng cấu với $M_1$).',
        'Không tương đương — phản ví dụ ngắn nhất là `aab`.',
        'Không tương đương — phản ví dụ là `b`.',
        'Không tương đương — phản ví dụ là `a`.'
      ],
      answer: 0,
      explanation: 'Áp dụng tối tiểu hóa `cl_k` trên $M_2$: cả $p_1$ và $p_3$ đều không phải trạng thái kết thúc, cùng đi `a → p2` và cùng đi `b → p0` nên **$p_1 \\equiv p_3$**!\nSau khi gộp `{p1, p3}`, $M_2$ còn đúng 3 trạng thái `{p0}, {p1,p3}, {p2}` **đẳng cấu 100% với $M_1$** ($q_0, q_1, q_2$) $\\implies$ **Hai DFA tương đương nhau**!',
      vizConfig: { mode: 'min-dfa', fa: { name: 'Slide 4.61 Right DFA (M2)', states: ['p0', 'p1', 'p2', 'p3'], alphabet: ['a', 'b'], start: 'p0', accept: ['p0'], transitions: [{ from: 'p0', symbol: 'b', to: 'p1' }, { from: 'p1', symbol: 'b', to: 'p0' }, { from: 'p0', symbol: 'a', to: 'p2' }, { from: 'p1', symbol: 'a', to: 'p2' }, { from: 'p2', symbol: 'b', to: 'p2' }, { from: 'p2', symbol: 'a', to: 'p3' }, { from: 'p3', symbol: 'a', to: 'p2' }, { from: 'p3', symbol: 'b', to: 'p0' }] } }
    },
    {
      id: 'hk201-a15', examSet: 'hk201-auto', topic: 'fa-sim', source: 'Đề Cuối kỳ HK201 (EN 2811) — Q15 & Rev MXT Q23',
      title: 'DFA 6 trạng thái đếm số bit 1 chia hết cho 3 và bit 0 chia hết cho 2',
      question: 'Một DFA lưới $2 \\times 3 = 6$ trạng thái có 2 hàng (đổi hàng khi đọc `0`) và 3 cột (quay vòng cột $0 \\to 1 \\to 2 \\to 0$ khi đọc `1`), trạng thái khởi đầu và kết thúc đều ở góc $(0, 0)$. DFA này chấp nhận các chuỗi nhị phân có số bit `1` và số bit `0` lần lượt là:',
      options: [
        'Chia hết cho 3 và chia hết cho 2',
        'Lẻ và chẵn',
        'Chẵn và lẻ',
        'Chia hết cho 2 và chia hết cho 3'
      ],
      answer: 0,
      explanation: 'Đọc mỗi bit `1` đi vòng qua chu trình 3 cột $\\implies n_1(w) \\equiv 0 \\pmod 3$.\nĐọc mỗi bit `0` nhảy qua lại giữa 2 hàng $\\implies n_0(w) \\equiv 0 \\pmod 2$.\nQuay về góc $(0, 0) \\iff$ số bit `1` **chia hết cho 3** và số bit `0` **chia hết cho 2**!',
      vizConfig: { mode: 'fa-sim', fa: { name: '1s mod 3 & 0s mod 2 DFA', states: ['00', '01', '02', '10', '11', '12'], alphabet: ['0', '1'], start: '00', accept: ['00'], transitions: [{ from: '00', symbol: '1', to: '01' }, { from: '01', symbol: '1', to: '02' }, { from: '02', symbol: '1', to: '00' }, { from: '10', symbol: '1', to: '11' }, { from: '11', symbol: '1', to: '12' }, { from: '12', symbol: '1', to: '10' }, { from: '00', symbol: '0', to: '10' }, { from: '10', symbol: '0', to: '00' }, { from: '01', symbol: '0', to: '11' }, { from: '11', symbol: '0', to: '01' }, { from: '02', symbol: '0', to: '12' }, { from: '12', symbol: '0', to: '02' }] }, word: '10101' }
    },
    {
      id: 'hk192-a6', examSet: 'hk192-auto', topic: 'fa-regex', source: 'Đề Cuối kỳ HK192 (MT18 2571) — Câu 6',
      title: 'Tìm Regex cho NFA 4 trạng thái q0..q3 (HK192 Câu 6)',
      question: 'Xét NFA trên $\\{a, b\\}$: $q_0$ (đầu) `--b--> q0`, `q0 --a--> q1` (chấp nhận), `q1 --b--> q1`, `q1 --a--> q2` (chấp nhận), `q1 --a--> q3`, `q2 --b--> q2`, `q2 --a--> q1`, `q3 --b--> q2`. Biểu thức chính quy tương đương là:',
      options: ['$b^* a (a + b)^*$', '$b^* a b^* a b^* a b^*$', '$(a + b)^*$', '$b^* a b^* a b^*$'],
      answer: 0,
      explanation: 'Từ $q_0$ cần đọc `b*a` để vào $q_1 \\in F$. Khi đã vào vùng $\\{q_1, q_2\\}$ (cả hai đều chấp nhận!), đọc `b` ở lại, đọc `a` luân chuyển giữa $q_1$ và $q_2$ (vẫn ở trong tập chấp nhận!). Vậy mọi chuỗi có **ít nhất một chữ `a`** đều được chấp nhận: **$b^* a (a + b)^*$**!',
      vizConfig: { mode: 'fa-regex', fa: { name: 'HK192 Q6 NFA', states: ['q0', 'q1', 'q2', 'q3'], alphabet: ['a', 'b'], start: 'q0', accept: ['q1', 'q2'], transitions: [{ from: 'q0', symbol: 'b', to: 'q0' }, { from: 'q0', symbol: 'a', to: 'q1' }, { from: 'q1', symbol: 'b', to: 'q1' }, { from: 'q1', symbol: 'a', to: 'q2' }, { from: 'q1', symbol: 'a', to: 'q3' }, { from: 'q2', symbol: 'b', to: 'q2' }, { from: 'q2', symbol: 'a', to: 'q1' }, { from: 'q3', symbol: 'b', to: 'q2' }] } }
    },
    {
      id: 'sl-dyn-13', examSet: 'slide-dyn', topic: 'discrete-1d', source: 'Handout HK261 Lecture 1 — Mortgage Home Loan (p. 12–13)',
      title: 'Tính khoản trả góp vay mua nhà 500 triệu trong 10 năm (Lecture 1)',
      question: 'Một gia đình vay 500 triệu VND với lãi suất 0,8%/tháng ($a_{n+1} = 1.008 a_n - p, \\, a_0 = 500$). Số tiền trả cố định hàng tháng $p$ để trả hết nợ đúng sau 10 năm ($n = 120$ tháng, $a_{120} = 0$) xấp xỉ là:',
      options: ['$p \\approx 6.50$ triệu/tháng', '$p \\approx 5.20$ triệu/tháng', '$p \\approx 8.10$ triệu/tháng', '$p \\approx 4.17$ triệu/tháng'],
      answer: 0,
      explanation: 'Điểm cân bằng: $a^* = \\frac{-p}{1 - 1.008} = 125 p \\implies a_n = 125 p + (500 - 125 p)(1.008)^n$.\nĐặt $a_{120} = 0$: $125 p (1.008^{120} - 1) = 500 \\cdot 1.008^{120} \\implies p = \\frac{4 \\cdot 1.008^{120}}{1.008^{120} - 1} = \\frac{4 \\times 2.60174}{1.60174} \\approx \\mathbf{6.50}$ triệu VND/tháng!',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.008, b: -6.497, a0: 500, steps: 120, targetVal: 0 }
    },
    {
      id: 'sl-dyn-14', examSet: 'slide-dyn', topic: 'ode-1d', source: 'Handout HK261 Lecture 2 — Exercise 2.2 (Carbon-14) & Cooling (p. 44)',
      title: 'Định tuổi đồng vị Carbon-14 (chu kỳ bán rã 5730 năm, còn 35%)',
      question: 'Đồng vị phóng xạ Carbon-14 có chu kỳ bán rã $T_{1/2} = 5730$ năm. Một mẫu gỗ cổ chỉ còn lại 35% lượng Carbon-14 so với gỗ sống. Tuổi của mẫu gỗ xấp xỉ là:',
      options: ['5730 năm', '8680 năm', '11460 năm', '6920 năm'],
      answer: 1,
      explanation: 'Hệ số phân rã: $m = \\frac{\\ln 2}{5730} \\approx 1.2097 \\times 10^{-4}$ /năm.\nGiải $e^{-mt} = 0.35 \\implies t = \\frac{\\ln(1/0.35)}{m} = 5730 \\cdot \\frac{\\ln(1/0.35)}{\\ln 2} \\approx \\mathbf{8680}$ năm!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '-0.00012097*x', r: -0.00012097, x0: 100, tEnd: 10000, h: 1000, exactKind: 'exp' }
    },
    {
      id: 'sl-dyn-15', examSet: 'slide-dyn', topic: 'ode-1d', source: 'Handout HK261 Lecture 3 — Exercise 3.2 (Newton Cooling)',
      title: 'Định luật làm nguội Newton $\\dot{T} = -0.0334(T - 25)$',
      question: 'Nhiệt độ tách cà phê tuân theo $\\dot{T} = -0.0334(T - 25)$ ($t$ tính bằng phút). Trạng thái cân bằng $T^* = 25^\\circ\\text{C}$ ổn định hay không, và mất bao lâu để độ lệch $10^\\circ$ giảm xuống còn $1^\\circ$?',
      options: [
        'Ổn định ($f\'(25) = -0.0334 < 0$); mất $\\frac{\\ln 10}{0.0334} \\approx 68.9$ phút',
        'Không ổn định; mất $30$ phút',
        'Ổn định; mất $\\frac{\\ln 2}{0.0334} \\approx 20.8$ phút',
        'Nửa ổn định; mất $100$ phút'
      ],
      answer: 0,
      explanation: 'Vì $f\'(25) = -0.0334 < 0$, điểm cân bằng $T^* = 25$ **ổn định tiệm cận**.\nĐộ lệch $u(t) = T(t) - 25 = u_0 e^{-0.0334 t}$. Để $u(t)/u_0 = 1/10$: $e^{-0.0334 t} = 0.1 \\implies t = \\frac{\\ln 10}{0.0334} \\approx \\mathbf{68.9}$ phút!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '-0.0334*(x - 25)', k: 0.0334, Tenv: 25, x0: 90, tEnd: 70, h: 10, exactKind: 'cooling' }
    },
    {
      id: 'sl-dyn-16', examSet: 'slide-dyn', topic: 'ode-2d', source: 'Handout HK261 Lecture 4 — Volterra Principle (p. 100–101)',
      title: 'Nguyên lý Volterra (D\'Ancona\'s Puzzle): Vì sao giảm đánh bắt làm tăng tỉ lệ cá mập?',
      question: 'Trong mô hình Lotka–Volterra có đánh bắt đều tỉ lệ $\\varepsilon$ lên cả con mồi $x$ và thú săn mồi $y$: $\\dot{x} = (a - \\varepsilon)x - bxy$, $\\dot{y} = -(c + \\varepsilon)y + dxy$. Khi **TĂNG** mức đánh bắt $\\varepsilon$, giá trị trung bình (tâm cân bằng) của con mồi $x^*$ và thú săn mồi $y^*$ thay đổi thế nào?',
      options: [
        'Con mồi $x^* = \\frac{c + \\varepsilon}{d}$ **TĂNG**, thú săn mồi $y^* = \\frac{a - \\varepsilon}{b}$ **GIẢM** (Nguyên lý Volterra!)',
        'Cả con mồi $x^*$ và thú săn mồi $y^*$ đều giảm.',
        'Con mồi $x^*$ giảm, thú săn mồi $y^*$ tăng.',
        'Cả hai không đổi.'
      ],
      answer: 0,
      explanation: '**Nguyên lý Volterra (1926)** giải thích câu đố D\'Ancona thời Thế chiến I: khi đánh bắt $\\varepsilon$ tăng, con mồi $x^* = (c+\\varepsilon)/d$ **tăng** còn thú săn mồi $y^* = (a-\\varepsilon)/b$ **giảm**. Ngược lại, trong chiến tranh khi ngừng đánh bắt ($\\varepsilon \\downarrow$), tỉ lệ cá ăn thịt (cá mập) tăng vọt!',
      vizConfig: { mode: 'ode-2d', fExpr: 'x*(0.8 - 0.5*y)', gExpr: 'y*(-0.95 + 0.25*x)', xMin: 0, xMax: 8, yMin: 0, yMax: 5, seeds: [[5, 2], [3.5, 1]] }
    },

    /* ======================================================================
       SET 14: BỔ SUNG TỪ ĐỀ GIỮA KÌ & ĐỀ CHÉO CÁC NĂM (PHẠM VI CK HK261)
       Nguồn: HK1911 (GK), HK1728/1722 (CK/GK), Final 213 (2681),
              Final 231 DT (3132), Final 233 (2331), Final 1913, Sample HK171
       ====================================================================== */
    /* --- Automata từ Final 1913 (Old exam paper) --- */
    {
      id: 'mc-1913-23', examSet: 'midterm-cross', topic: 'regex-lang', source: 'Đề HK191 (Mã 1913 — Old exam paper) — Câu 23',
      title: 'So sánh bao hàm giữa $E_1 = ((c+b)^*(a+c))^*$ và $E_2 = (ba+bc+ca+c)^*$',
      question: 'Xét hai biểu thức chính quy trên $\\Sigma = \\{a, b, c\\}$: $E_1 = ((c + b)^*(a + c))^*$ và $E_2 = (ba + bc + ca + c)^*$. Mối quan hệ chính xác giữa $L(E_1)$ và $L(E_2)$ là gì?',
      options: [
        '$L(E_1) = L(E_2)$ (tương đương hoàn toàn)',
        'Không có quan hệ bao hàm nào',
        '$L(E_2) \\subseteq L(E_1)$ (bao hàm chặt, vì `a` $\\in L(E_1) \\setminus L(E_2)$)',
        '$L(E_1) \\subseteq L(E_2)$ (bao hàm chặt)'
      ],
      answer: 2,
      explanation: 'Xét từng hạng tử trong $E_2 = (ba + bc + ca + c)^*$ so với lõi $(c + b)^*(a + c)$ của $E_1$:\n- $ba = b \\cdot a \\in (c+b)^*(a+c)$\n- $bc = b \\cdot c \\in (c+b)^*(a+c)$\n- $ca = c \\cdot a \\in (c+b)^*(a+c)$\n- $c = \\varepsilon \\cdot c \\in (c+b)^*(a+c)$\nDo đó mọi từ của $E_2$ đều ghép được trong $E_1 \\implies \\mathbf{L(E_2) \\subseteq L(E_1)}$.\nNgược lại, chuỗi `a` $\\in L(E_1)$ (chọn $\\varepsilon \\cdot a$), nhưng `a` $\\notin L(E_2)$ vì mọi hạng tử chứa `a` trong $E_2$ đều có độ dài $2$ $\\implies L(E_2) \\subsetneq L(E_1)$!'
    },
    {
      id: 'mc-1913-24', examSet: 'midterm-cross', topic: 'regex-lang', source: 'Đề HK191 (Mã 1913 — Old exam paper) — Câu 24',
      title: 'Tìm chuỗi KHÔNG thuộc lũy thừa $L^5$ với $L = \\{a, ab, bc, ba\\}$',
      question: 'Xét $\\Sigma = \\{a, b, c\\}$ và $L = \\{a, ab, bc, ba\\}$. Chuỗi nào dưới đây **KHÔNG** thuộc vào $L^5$?',
      options: [
        '`aabcabba`',
        '`bcbaaaa`',
        '`aaaaa`',
        '`abaababca`'
      ],
      answer: 3,
      explanation: 'Kiểm tra cách tách thành **đúng $5$ từ** thuộc $L = \\{a, ab, bc, ba\\}$:\n- `aabcabba` = `a` + `ab` + `ca`? Không, tách đúng là `a` + `a` + `bc` + `ab` + `ba` $\\in L^5$ ✅\n- `bcbaaaa` = `bc` + `ba` + `a` + `a` + `a` $\\in L^5$ ✅\n- `aaaaa` = `a` + `a` + `a` + `a` + `a` $\\in L^5$ ✅\n- `abaababca`: mọi ký tự `c` trong $L$ chỉ xuất hiện ở cuối từ `bc`, nên cụm `...bc...` bắt buộc phải lấy `bc`, phần trước `abaaba` ($6$ ký tự) chỉ ghép được từ $\\{a, ab, ba\\}$ tối thiểu $3$ từ (VD `ab + a + ab + a` = $4$ từ, hoặc `a + ba + ab + a` = $4$ từ, hoặc `ab + a + a + ba` = $4$ từ), cộng `bc` và `a` thành **ít nhất $6$ từ** ($\\notin L^5$)! ❌'
    },

    /* --- Hệ Động lực Rời rạc 1D & Tài chính (HK1911, HK1728, HK231 DT, HK233) --- */
    {
      id: 'mc-191-6', examSet: 'midterm-cross', topic: 'discrete-1d', source: 'Đề Giữa kỳ HK191 (Mã 1911) — Câu 6 (Bẫy câu chữ!)',
      title: 'Bẫy đọc đề lãi kép: "6% mỗi nửa năm" vs "6%/năm ghép nửa năm"',
      question: 'Ông Minh đầu tư $\\$5000$ với lãi suất kép **6%/năm, ghép lãi mỗi nửa năm** (lưu ý: bản gốc đề HK1911 ghi tắt *"lãi suất (kép) 6% mỗi nửa năm"* nhưng đáp án gốc là phương án A!). Khoản đầu tư của ông Minh sẽ tăng gấp đôi sau xấp xỉ bao nhiêu năm?',
      options: [
        '$11.7$ năm',
        '$3.6$ năm',
        '$1.4$ năm',
        '$6.99$ năm'
      ],
      answer: 0,
      explanation: 'Với lãi danh nghĩa $6\\%/$năm **ghép nửa năm** ($2$ kỳ/năm), lãi mỗi kỳ là $i = 6\\% / 2 = 3\\%$. Sau $t$ năm có $2t$ kỳ:\n$$5000(1.03)^{2t} = 10000 \\iff 2t\\ln(1.03) = \\ln 2 \\iff t = \\frac{\\ln 2}{2\\ln(1.03)} \\approx \\mathbf{11.72\\text{ năm}}.$$\n> **Cảnh báo bẫy câu chữ HK1911:** Nếu hiểu nguyên văn $6\\%$ cho *từng* nửa năm (tức $12\\%/$năm ghép nửa năm), kết quả sẽ là $t = \\frac{\\ln 2}{2\\ln(1.06)} \\approx 5.95$ năm — không hề có trong 4 đáp án gốc! Đi thi thấy lệch gần gấp đôi thì kiểm tra ngay cách chia kỳ lãi suất.',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.03, b: 0, a0: 5000, steps: 26, targetVal: 10000 }
    },
    {
      id: 'mc-172-30', examSet: 'midterm-cross', topic: 'discrete-1d', source: 'Đề HK172 (Mã 1728 / Mẫu GK 1722) — Câu 30 (NPV)',
      title: 'Hiện giá dòng tiền (PV) và Giá trị hiện tại ròng (NPV)',
      question: 'Một công ty đề nghị bạn góp vốn $\\$3500$ vào đầu năm và sẽ trả lại bạn $\\$750$ vào cuối mỗi năm, liên tục trong $7$ năm. Biết lãi suất ngân hàng cố định là $9\\%/$năm trong suốt $7$ năm. Giá trị hiện tại ròng ($\\text{NPV}$) của dự án và kết luận đầu tư là:',
      options: [
        '$\\text{NPV} = 112.32 > 0$, nên đầu tư',
        '$\\text{NPV} = 274.71 > 0$, nên đầu tư',
        '$\\text{NPV} = -74.14 < 0$, không nên đầu tư',
        '$\\text{NPV} \\approx 0$, không nên đầu tư'
      ],
      answer: 1,
      explanation: 'Quy đổi toàn bộ $7$ khoản thu $C = 750$ ở cuối các năm $k = 1, \\dots, 7$ về thời điểm gốc $t = 0$ theo lãi suất chiết khấu $i = 0.09$:\n$$PV = \\sum_{k=1}^{7} \\frac{750}{(1.09)^k} = 750 \\cdot \\frac{1 - (1.09)^{-7}}{0.09} \\approx 750 \\times 5.032953 \\approx 3774.715\\text{ USD}.$$\nTrừ vốn đầu tư ban đầu $I_0 = 3500$:\n$$\\text{NPV} = PV - I_0 = 3774.715 - 3500 \\approx \\mathbf{+274.715 > 0}.$$\nVì $\\text{NPV} > 0$ (lợi hơn gửi ngân hàng 9%/năm), **có thể đầu tư** dự án này! (Đáp án gốc mã 1728 ghi $274.714$ do làm tròn trung gian.)',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.09, b: -750, a0: 3500, steps: 7, targetVal: 0 }
    },
    {
      id: 'mc-231dt-14', examSet: 'midterm-cross', topic: 'discrete-1d', source: 'Đề Cuối kỳ HK231 DT (Mã 3132) — Câu 14',
      title: 'Lợi nhuận ròng tăng trưởng ghép nhiều thành phần (Xe điện 2020–2025)',
      question: 'Một công ty xe điện có doanh thu $400$M và chi phí sản xuất $500$M trong năm $2020$. Trong $500$M chi phí đó, $40\\%$ là nhiên liệu đầu vào ($200$M) và $60\\%$ là lương nhân viên ($300$M). Biết mỗi năm giá bán xe tăng $30\\%$ (sản lượng không đổi), chi phí nhiên liệu tăng $20\\%$, lương tăng $10\\%$. Lợi nhuận ròng khi kết thúc năm $2025$ là:',
      options: [
        '$288.49$M',
        '$801.745$M',
        '$504.355$M',
        '$1485.17$M'
      ],
      answer: 2,
      explanation: 'Từ năm $2020$ đến hết năm $2025$ có $n = 2025 - 2020 = 5$ chu kỳ tăng trưởng:\n- Doanh thu: $R_5 = 400(1.3)^5 = 400 \\times 3.71293 = 1485.172$M.\n- Chi phí nhiên liệu: $F_5 = 200(1.2)^5 = 200 \\times 2.48832 = 497.664$M.\n- Chi phí lương: $S_5 = 300(1.1)^5 = 300 \\times 1.61051 = 483.153$M.\nLợi nhuận ròng năm $2025$:\n$$\\Pi_5 = R_5 - F_5 - S_5 = 1485.172 - 497.664 - 483.153 = \\mathbf{504.355\\text{M}}.$$'
    },
    {
      id: 'mc-233-7', examSet: 'midterm-cross', topic: 'discrete-1d', source: 'Đề Cuối kỳ HK233 (Mã 2331) — Câu 7',
      title: 'Tài khoản nghỉ hưu: Tìm số vốn gốc $a_0$ để rút đều 20 năm về 0',
      question: 'Một người lập tài khoản nghỉ hưu với lãi suất cố định $1\\%/$tháng, mỗi tháng rút $\\$1000$: $a_{n+1} = 1.01 a_n - 1000$. Hỏi số tiền ban đầu $a_0$ cần có để sau đúng $20$ năm ($n = 240$ tháng) tài khoản vừa cạn ($a_{240} = 0$) xấp xỉ là:',
      options: [
        '$\\$86372$',
        '$\\$123036$',
        '$\\$90819$',
        '$\\$104327$'
      ],
      answer: 2,
      explanation: 'Điểm cân bằng: $a^* = \\frac{-1000}{1 - 1.01} = 100000$.\nCông thức nghiệm đóng: $a_n = 100000 + (a_0 - 100000)(1.01)^n$.\nĐặt $a_{240} = 0$:\n$$a_0 = 100000\\left(1 - 1.01^{-240}\\right) = 1000 \\cdot \\frac{1 - 1.01^{-240}}{0.01} \\approx \\mathbf{90819.42\\text{ USD}}.$$\n*(Mẹo: $a_0$ chính là Hiện giá $PV$ của dòng tiền rút đều $\\$1000$/tháng trong $240$ tháng ở lãi $1\\%$!)*',
      vizConfig: { mode: 'discrete-1d', subMode: 'linear', r: 1.01, b: -1000, a0: 90819, steps: 240, targetVal: 0 }
    },
    {
      id: 'mc-233-25', examSet: 'midterm-cross', topic: 'discrete-1d', source: 'Đề Cuối kỳ HK233 (Mã 2331) — Câu 25 (Hệ sai phân theo bậc)',
      title: 'Tài khoản tiết kiệm nâng bậc lãi suất (6% / 7% / 8%) trong 25 năm',
      question: 'Ngân hàng áp dụng 3 mức lãi gộp hàng năm theo số dư: $< \\$5000$ hưởng $6\\%$; từ $\\$5000$ trở lên hưởng $7\\%$; từ $\\$20000$ trở lên hưởng $8\\%$. Một người gửi $\\$4000$ vào **đầu mỗi năm** trong $25$ năm (tài khoản tự nâng hạng ngay khi đủ điều kiện). Tổng số tiền cuối năm thứ $25$ xấp xỉ là:',
      options: [
        '$\\$513374$',
        '$\\$218326$',
        '$\\$313238$',
        '$\\$335654$'
      ],
      answer: 2,
      explanation: 'Mỗi năm: cộng thêm $\\$4000$ ở đầu năm, xác định bậc lãi suất, rồi nhân $(1 + i)$ ở cuối năm:\n- Năm 1: $4000 \\times 1.06 = 4240.00$ ($< 5000$).\n- Năm 2: $(4240 + 4000) \\times 1.07 = 8816.80$ (nâng lên $7\\%$).\n- Năm 3: $(8816.80 + 4000) \\times 1.07 = 13713.98$.\n- Năm 4: $(13713.98 + 4000) \\times 1.07 = 18953.95$.\n- Năm 5: $(18953.95 + 4000) \\times 1.08 = 24790.27$ (nâng lên $8\\%$).\nTừ năm $6$ đến năm $25$ ($20$ năm nữa ở bậc $8\\%$ cố định, gửi đầu mỗi năm):\n$$a_{25} = 24790.27(1.08)^{20} + 4000(1.08)\\frac{1.08^{20} - 1}{0.08} \\approx 115546.39 + 197691.69 \\approx \\mathbf{313238.07\\text{ USD}}.$$'
    },

    /* --- Hệ Động lực Rời rạc 2D (HK231 DT) --- */
    {
      id: 'mc-231dt-11', examSet: 'midterm-cross', topic: 'discrete-2d', source: 'Đề Cuối kỳ HK231 DT (Mã 3132) — Câu 11',
      title: 'Lập hệ sai phân SIR rời rạc từ thời gian nhiễm bệnh trung bình `mtf`',
      question: 'Trong mô hình dịch bệnh SIR rời rạc theo tuần với số ca nhiễm mới $K_a(n) = a S(n) I(n)$, giả sử thời gian mang bệnh trung bình là $\\text{mtf} = 5/2$ tuần và tỉ lệ hồi phục/loại bỏ mỗi tuần được định nghĩa bởi $r = \\frac{1}{\\text{mtf}}$. Hệ phương trình sai phân đúng là:',
      options: [
        '$R(n+1) = R(n) - 0.4 I(n),\\; I(n+1) = I(n) - 0.4 I(n) + K_a(n),\\; S(n+1) = S(n) - K_a(n)$',
        '$R(n+1) = R(n) + 0.4 I(n),\\; I(n+1) = I(n) - 0.4 I(n) + K_a(n),\\; S(n+1) = S(n) - K_a(n)$',
        '$R(n+1) = R(n) + 0.4 I(n),\\; I(n+1) = I(n) + 0.4 I(n) + K_a(n),\\; S(n+1) = S(n) - K_a(n)$',
        '$R(n+1) = R(n) + 0.6 I(n),\\; I(n+1) = I(n) + 0.6 I(n) + K_a(n),\\; S(n+1) = S(n) + K_a(n)$'
      ],
      answer: 1,
      explanation: 'Tỉ lệ loại bỏ (khỏi bệnh/miễn dịch) mỗi tuần là $r = \\frac{1}{5/2} = \\frac{2}{5} = \\mathbf{0.4}$.\nMỗi tuần có luồng $K_a(n)$ rời nhóm $S$ sang $I$, và luồng $0.4 I(n)$ rời nhóm $I$ sang $R$:\n- $S(n+1) = S(n) - K_a(n)$\n- $I(n+1) = I(n) + K_a(n) - 0.4 I(n)$\n- $R(n+1) = R(n) + 0.4 I(n)$\nKiểm tra bảo toàn tổng dân số: $S(n+1)+I(n+1)+R(n+1) = S(n)+I(n)+R(n)$ ✅.',
      vizConfig: { mode: 'discrete-2d', subMode: 'sir', S0: 490, I0: 10, R0: 0, a: 0.002, r: 0.4, steps: 20 }
    },

    /* --- ODE 1D: HK1911, HK1728 (Torricelli, Logistic 2 điểm, Cobb-Douglas), HK231 DT, HK233, HK171 --- */
    {
      id: 'mc-191-1', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề Giữa kỳ HK191 (Mã 1911) — Câu 1 & CK HK182 — Câu 9',
      title: 'Tìm hằng số tăng trưởng $k$ khi dân số gấp đôi mỗi 10 năm',
      question: 'Số lượng $y(x)$ của một quần thể tăng theo $\\frac{dy}{dx} = k y(x)$ ($x$ tính bằng năm). Nếu dân số tăng gấp đôi cứ sau mỗi $10$ năm thì giá trị của $k$ xấp xỉ là:',
      options: ['$0.235$', '$0.069$', '$0.301$', '$3.322$'],
      answer: 1,
      explanation: 'Nghiệm $y(x) = y_0 e^{kx}$. Với $T_2 = 10$: $e^{10k} = 2 \\implies k = \\frac{\\ln 2}{10} \\approx \\mathbf{0.0693} \\approx 0.069$.\n*(Bẫy: phương án $0.301 = \\log_{10}(2)$ do bấm nhầm $\\log$ cơ số $10$ thay vì $\\ln$!)*',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '0.0693*x', r: 0.0693, x0: 100, tEnd: 20, h: 2, exactKind: 'exp' }
    },
    {
      id: 'mc-191-3', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề Giữa kỳ HK191 (Mã 1911) — Câu 3 & CK HK182 — Câu 10',
      title: 'Dự đoán số ca nhiễm liên tục sau 12 ngày từ mốc 0 và 7 ngày',
      question: 'Trong một đợt dịch bệnh tăng trưởng mũ liên tục, có $1000$ người nhiễm lúc mới phát hiện ($t = 0$) và $1200$ người nhiễm sau $7$ ngày ($t = 7$). Hỏi có khoảng bao nhiêu người nhiễm sau $12$ ngày?',
      options: ['$1343$ người', '$1367$ người', '$1400$ người', '$2057$ người'],
      answer: 1,
      explanation: 'Ta có $I(t) = 1000 e^{rt}$. Từ $I(7) = 1200$: $e^{7r} = 1.2 \\implies e^r = (1.2)^{1/7}$.\nSuy ra tại $t = 12$:\n$$I(12) = 1000 (1.2)^{12/7} \\approx 1000 \\times 1.36691 \\approx \\mathbf{1367\\text{ người}}.$$',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '0.026046*x', r: 0.026046, x0: 1000, tEnd: 12, h: 2, exactKind: 'exp' }
    },
    {
      id: 'mc-191-18', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề Giữa kỳ HK191 (Mã 1911) — Câu 18',
      title: 'Thời gian tăng từ \\$9000 lên \\$45000 với lãi gộp liên tục 8%/năm',
      question: 'Phải mất bao lâu để khoản tiết kiệm $\\$9000$ tăng lên $\\$45000$ với lãi suất gộp liên tục $8\\%/$năm?',
      options: ['$20.7$ năm', '$20.1$ năm', '$12.6$ năm', '$20.3$ năm'],
      answer: 1,
      explanation: 'Giải phương trình lãi gộp liên tục $9000 e^{0.08 t} = 45000 \\iff e^{0.08 t} = 5$:\n$$t = \\frac{\\ln 5}{0.08} \\approx \\frac{1.60944}{0.08} \\approx \\mathbf{20.12\\text{ năm}}.$$',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '0.08*x', r: 0.08, x0: 9000, tEnd: 22, h: 2, exactKind: 'exp' }
    },
    {
      id: 'mc-191-19', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề Giữa kỳ HK191 (Mã 1911) — Câu 19 & CK HK182 — Câu 21',
      title: 'Truy ngược số lượng vi khuẩn ban đầu $P_0$ từ hai mốc cách đều',
      question: 'Một đàn vi khuẩn tăng trưởng theo hàm mũ: sau $2$ giờ có $4800$ con, sau $4$ giờ có $19200$ con. Hỏi ban đầu ($t = 0$) có bao nhiêu vi khuẩn?',
      options: ['$2000$', '$1200$', '$1000$', '$2500$'],
      answer: 1,
      explanation: 'Vì hai khoảng thời gian $0 \\to 2$ và $2 \\to 4$ bằng nhau ($\\Delta t = 2$ giờ), tỉ số tăng trưởng không đổi:\n$$\\frac{P(4)}{P(2)} = \\frac{19200}{4800} = 4 \\implies P_0 = \\frac{P(2)}{4} = \\frac{4800}{4} = \\mathbf{1200}.$$'
    },
    {
      id: 'mc-191-20', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề Giữa kỳ HK191 (Mã 1911) — Câu 20 & CK HK182 — Câu 24',
      title: 'Phân rã phóng xạ $y = y_0 e^{-0.044t}$ còn lại 65% khối lượng gốc',
      question: 'Một chất phóng xạ phân rã theo $y(t) = y_0 e^{-0.044 t}$ ($t$ tính bằng ngày). Mất khoảng bao lâu để lượng chất chỉ còn $65\\%$ khối lượng gốc?',
      options: ['$9.8$ ngày', '$52.8$ ngày', '$94.9$ ngày', '$4.3$ ngày'],
      answer: 0,
      explanation: 'Giải $e^{-0.044 t} = 0.65$:\n$$t = -\\frac{\\ln(0.65)}{0.044} \\approx \\frac{0.43078}{0.044} \\approx \\mathbf{9.79\\text{ ngày}}.$$',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '-0.044*x', r: -0.044, x0: 100, tEnd: 12, h: 2, exactKind: 'exp' }
    },
    {
      id: 'mc-172-10', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề HK172 (Mã 1728 / Mẫu GK 1722) — Câu 10 (Torricelli)',
      title: 'Thời gian tháo cạn bể nước hình trụ theo định luật Torricelli',
      question: 'Một bể nước hình trụ có bán kính đáy $r = 5\\text{ m}$ và chiều cao ban đầu $h_0 = 20\\text{ m}$ đang được tháo nước ở đáy. Tốc độ thoát nước là $\\frac{dV}{dt} = -0.5\\sqrt{h}\\; (\\text{m}^3/\\text{phút})$ với $h(t)$ là mực nước. Sau bao lâu bể nước cạn hoàn toàn?',
      options: [
        '$\\approx 400.862$ phút',
        '$\\approx 620$ phút',
        '$\\approx 1404.962$ phút',
        '$\\approx 20$ giờ'
      ],
      answer: 2,
      explanation: 'Thể tích bể trụ là $V(t) = A h(t) = \\pi r^2 h(t) = 25\\pi h(t)$, suy ra $\\frac{dV}{dt} = 25\\pi \\frac{dh}{dt}$.\nCân bằng tốc độ thoát nước:\n$$25\\pi \\frac{dh}{dt} = -0.5\\sqrt{h} \\implies \\frac{dh}{\\sqrt{h}} = -\\frac{0.5}{25\\pi}\\,dt = -\\frac{1}{50\\pi}\\,dt.$$\nLấy tích phân từ $h = 20$ đến $h = 0$:\n$$\\left[2\\sqrt{h}\\right]_{20}^{0} = -\\frac{t}{50\\pi} \\implies t = 100\\pi\\sqrt{20} \\approx \\mathbf{1404.963\\text{ phút}}.$$\n*(Công thức nhanh bể trụ: $t_{\\text{cạn}} = \\frac{2 A \\sqrt{h_0}}{k}$.)*'
    },
    {
      id: 'mc-172-13', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề HK172 (Mã 1728 / Mẫu GK 1722) — Câu 13 (Logistic 2 điểm)',
      title: 'Khớp mô hình Logistic từ 2 mốc dữ liệu ($K=1000, P(0)=100, P(2)=300$)',
      question: 'Một ao cá có sức chứa tối đa $K = 1000$ con. Ban đầu thả $P(0) = 100$ con, sau $2$ năm có $P(2) = 300$ con. Theo mô hình tăng trưởng Logistic liên tục, số cá sau $5$ năm ($P(5)$) xấp xỉ là:',
      options: ['$\\approx 755$', '$\\approx 665$', '$\\approx 645$', '$\\approx 765$'],
      answer: 3,
      explanation: 'Dùng dạng tỉ số của nghiệm Logistic: $\\frac{P(t)}{K - P(t)} = \\frac{P_0}{K - P_0} e^{rt}$.\n- Tại $t = 0$: $\\frac{P_0}{K - P_0} = \\frac{100}{900} = \\frac{1}{9}$.\n- Tại $t = 2$: $\\frac{300}{700} = \\frac{3}{7} = \\frac{1}{9} e^{2r} \\implies e^{2r} = \\frac{27}{7} \\implies r = \\frac{1}{2}\\ln\\frac{27}{7} \\approx 0.6750$.\n- Tại $t = 5$: $\\frac{P(5)}{1000 - P(5)} = \\frac{1}{9}\\left(\\frac{27}{7}\\right)^{5/2} \\approx 3.2465 \\implies P(5) = \\frac{1000 \\times 3.2465}{4.2465} \\approx \\mathbf{764.51 \\approx 765}$ con!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: '0.67496*x*(1 - x/1000)', r: 0.67496, K: 1000, x0: 100, tEnd: 6, h: 0.5, exactKind: 'logistic' }
    },
    {
      id: 'mc-172-29', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề HK172 (Mã 1728 / Mẫu GK 1722) — Câu 29 (Cobb–Douglas)',
      title: 'Tốc độ biến thiên hàm sản xuất Cobb–Douglas $Q = A(t) K^\\alpha L^\\beta$',
      question: 'Cho hàm sản xuất Cobb–Douglas $Q = A(t) K^{\\alpha} L^{\\beta}$ ($0 < \\alpha, \\beta < 1$) với vốn $K(t) = K_0 + at$ ($K_0, a > 0$), lao động $L(t) = L_0 + bt$ ($L_0, b > 0$), và hàm năng suất $A(t) > 0$ **đồng biến** theo $t$ ($A\'(t) > 0$). Với mọi $t \\ge 0$, tốc độ biến thiên $\\frac{dQ}{dt}$ là:',
      options: [
        '$\\dfrac{dQ}{dt} = \\alpha A(t) K^{\\alpha-1} L^{\\beta} a + \\beta A(t) K^{\\alpha} L^{\\beta-1} b \\ge 0$',
        '$\\dfrac{dQ}{dt} = \\alpha A(t) K^{\\alpha-1} L^{\\beta} a + \\beta A(t) K^{\\alpha} L^{\\beta-1} b + K^{\\alpha} L^{\\beta} A\'(t)$',
        '$\\dfrac{dQ}{dt} = \\alpha A(t) K^{\\alpha-1} L^{\\beta} a + \\beta A(t) K^{\\alpha} L^{\\beta-1} b + K^{\\alpha} L^{\\beta} A\'(t) > 0$',
        '$\\dfrac{dQ}{dt} = \\alpha A(t) K^{\\alpha-1} L^{\\beta} a + \\beta A(t) K^{\\alpha} L^{\\beta-1} b < 0$'
      ],
      answer: 2,
      explanation: 'Áp dụng quy tắc đạo hàm dây chuyền đa biến (với $\\dot{K} = a$, $\\dot{L} = b$):\n$$\\frac{dQ}{dt} = \\frac{\\partial Q}{\\partial K}\\dot{K} + \\frac{\\partial Q}{\\partial L}\\dot{L} + \\frac{\\partial Q}{\\partial A}\\dot{A} = \\alpha A(t) K^{\\alpha-1} L^{\\beta} a + \\beta A(t) K^{\\alpha} L^{\\beta-1} b + K^{\\alpha} L^{\\beta} A\'(t).$$\nVì mọi thừa số $\\alpha, \\beta, A(t), K, L, a, b$ đều dương ngặt và $A\'(t) \\ge 0$ (đồng biến), tổng **dương ngặt ($> 0$)** với mọi $t \\ge 0$! (Chọn C đầy đủ hơn B vì khẳng định thêm dấu $> 0$.)'
    },
    {
      id: 'mc-231dt-7', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề Cuối kỳ HK231 DT (Mã 3132) — Câu 7',
      title: 'Thời gian xóa sổ dân số 10 triệu người với chu kỳ bán rã 20 phút',
      question: 'Dân số một thành phố $10$ triệu người bị suy giảm liên tục theo hàm mũ sao cho sau $20$ phút chỉ còn một nửa. Pháp sư S là người cuối cùng còn sót lại ($P(t) = 1$). Hỏi S có khoảng bao nhiêu phút (lấy số nguyên làm tròn lên) để ngăn chặn quá trình?',
      options: ['$496$', '$466$', '$436$', 'Đáp án khác'],
      answer: 1,
      explanation: 'Mô hình phân rã với chu kỳ bán rã $T_{1/2} = 20$ phút: $P(t) = 10^7 \\cdot 2^{-t/20}$.\nĐặt $P(t) = 1$:\n$$2^{t/20} = 10^7 \\iff t = 20 \\log_2(10^7) = 140 \\log_2(10) \\approx 140 \\times 3.32193 \\approx 465.07\\text{ phút} \\approx \\mathbf{466\\text{ phút}}.$$'
    },
    {
      id: 'mc-231dt-10', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề Cuối kỳ HK231 DT (Mã 3132) — Câu 10',
      title: 'Logistic $\\dot{N} = N(1 - N/1000)$: Bao lâu vượt 800 cá thể?',
      question: 'Quần thể $N(t)$ tăng trưởng theo $\\frac{dN}{dt} = N\\left(1 - \\frac{N}{1000}\\right)$ ($t$ tính bằng tháng) với $N(0) = 200$. Sau khoảng bao nhiêu tháng thì quần thể vượt quá $800$ cá thể?',
      options: ['$6$', '$3$', '$4$', '$5$'],
      answer: 1,
      explanation: 'Với $r = 1, K = 1000, N_0 = 200$, dùng dạng tỉ số Logistic:\n$$e^{t} = \\frac{800 / (1000 - 800)}{200 / (1000 - 200)} = \\frac{4}{1/4} = 16 \\implies t = \\ln(16) \\approx 2.773\\text{ tháng}.$$\nVậy đến tháng thứ **3** quần thể đạt hơn $800$ cá thể!',
      vizConfig: { mode: 'ode-1d', subMode: 'numerical', expr: 'x*(1 - x/1000)', r: 1, K: 1000, x0: 200, tEnd: 5, h: 0.5, exactKind: 'logistic' }
    },
    {
      id: 'mc-233-24', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề Cuối kỳ HK233 (Mã 2331) — Câu 24',
      title: 'Ao cá tăng mũ từ 1000 lên 2500 sau 1 năm: Khi nào đạt 10000?',
      question: 'Một cái ao ban đầu thả $1000$ con cá, tăng trưởng theo hàm mũ. Sau $1$ năm có $2500$ con. Người chủ chỉ cho phép câu cá khi đàn cá đạt $10000$ con. Khi nào bạn bè được phép câu cá?',
      options: ['$2$ năm sau', '$29$ tháng sau', '$31$ tháng sau', 'Phương án khác'],
      answer: 2,
      explanation: 'Ta có $P(t) = 1000 \\cdot (2.5)^t$ ($t$ tính bằng năm). Giải $P(t) = 10000$:\n$$2.5^t = 10 \\implies t = \\frac{\\ln 10}{\\ln 2.5} \\approx 2.5129\\text{ năm} \\approx 30.16\\text{ tháng}.$$\nKiểm tra biên: sau $30$ tháng mới có $1000 \\cdot 2.5^{30/12} \\approx 9882 < 10000$ con; sang tháng thứ **31** đạt $\\approx 10666 \\ge 10000$ con $\\implies$ **31 tháng sau**!'
    },
    {
      id: 'mc-171-3', examSet: 'midterm-cross', topic: 'ode-1d', source: 'Đề Mẫu HK171 (Mã 1611) — Câu 3 (Logistic dịch bệnh)',
      title: 'Tìm hệ số $k$ của mô hình Logistic $P\' = k P(M - P)$ từ vận tốc đầu $P\'(0)$',
      question: 'Tại $t = 0$, một nửa trong số $M = 100000$ cư dân đã nhiễm virus và số ca nhiễm đang tăng với tốc độ $P\'(0) = 1000$ người/ngày theo mô hình Logistic $P\'(t) = k P(M - P)$. Hệ số $k$ và nghiệm đúng $P(t)$ lần lượt là:',
      options: [
        '$k = 10^{-2}$ và $P(t) = \\dfrac{10^5 e^{t/25}}{1 + e^{t/25}}$',
        '$k = 4 \\times 10^{-7}$ và $P(t) = \\dfrac{10^5 e^{t/25}}{1 + e^{t/25}}$',
        '$k = 4 \\times 10^{-7}$ và $P(t) = \\dfrac{10^5 e^{-t/25}}{1 + e^{-t/25}}$',
        '$k = 10^{-2}$ và $P(t) = \\dfrac{10^5}{1 + e^{-10^{-2} t}}$'
      ],
      answer: 1,
      explanation: 'Vì $P(0) = M/2 = 50000$, thay vào $P\'(0) = k P(0)(M - P(0))$:\n$$1000 = k \\cdot 50000 \\cdot 50000 = 2.5 \\times 10^9 k \\implies k = \\mathbf{4 \\times 10^{-7}}.$$\nHệ số mũ hiệu dụng: $kM = 4 \\times 10^{-7} \\times 10^5 = 0.04 = \\frac{1}{25}$.\nNghiệm chính xác với $P(0) = \\frac{M}{2}$:\n$$P(t) = \\frac{M}{1 + e^{-kMt}} = \\frac{10^5}{1 + e^{-t/25}} = \\frac{10^5 e^{t/25}}{1 + e^{t/25}}.$$\n> *Lưu ý đề gốc HK171:* Bản in cũ có lỗi đánh máy ở tử số ($5 \\times 10^5$ thay vì $10^5$, khiến $P(0) = 250000$ vô lý!); đáp án ở đây đã sửa đúng về $10^5$ để khớp $P(0) = 50000$.'
    },

    /* --- Hệ ODE 2D: Hệ tuyến tính & Romeo–Juliet (Final 213 — 2681) --- */
    {
      id: 'mc-213-3', examSet: 'midterm-cross', topic: 'ode-2d', source: 'Đề Cuối kỳ HK213 (Mã 2681) — Câu 3, 13 & 16 (Romeo & Juliet)',
      title: 'Hệ ODE 2D dao động điều hòa và hình dạng quỹ đạo pha tròn',
      question: 'Gọi $\\begin{pmatrix}R(t) \\\\ J(t)\\end{pmatrix}$ là nghiệm của hệ $\\begin{pmatrix}R\'(t) \\\\ J\'(t)\\end{pmatrix} = \\begin{pmatrix}0 & 1 \\\\ -1 & 0\\end{pmatrix}\\begin{pmatrix}R(t) \\\\ J(t)\\end{pmatrix}$ với $(R(0), J(0)) = (R_0, J_0)$. Nghiệm và hình dạng quỹ đạo trong mặt phẳng pha $(R, J)$ là:',
      options: [
        '$R = R_0\\cos t - J_0\\sin t,\\; J = J_0\\cos t + R_0\\sin t$; quỹ đạo elip không tròn',
        '$R = R_0\\cos t + J_0\\sin t,\\; J = J_0\\cos t - R_0\\sin t$; quỹ đạo **đường tròn** quanh $(0,0)$',
        '$R = R_0\\cos t + J_0\\sin t,\\; J = J_0\\cos t + R_0\\sin t$; xoắn ốc hội tụ về $(0,0)$',
        '$R = R_0\\cos t - J_0\\sin t,\\; J = J_0\\cos t - R_0\\sin t$; nhánh hyperbol'
      ],
      answer: 1,
      explanation: 'Ta có $R\' = J$ và $J\' = -R \\implies R\'\' + R = 0$, nên $R(t) = c_1 \\cos t + c_2 \\sin t$.\nThay $t = 0$: $c_1 = R_0$ và $R\'(0) = J_0 = c_2 \\implies R(t) = R_0\\cos t + J_0\\sin t$.\nDo đó $J(t) = R\'(t) = -R_0\\sin t + J_0\\cos t$.\nNhân chéo kiểm tra bảo toàn năng lượng: $R(t)^2 + J(t)^2 = R_0^2 + J_0^2 = \\text{const}$ $\\implies$ quỹ đạo là các **đường tròn** đồng tâm (Tâm / Center vì $\\tau = 0, \\Delta = 1 > 0$)!',
      vizConfig: { mode: 'ode-2d', fExpr: 'y', gExpr: '-x', xMin: -4, xMax: 4, yMin: -4, yMax: 4, seeds: [[1, 0], [2, 1], [3, 0]] }
    },
    {
      id: 'mc-213-5', examSet: 'midterm-cross', topic: 'ode-2d', source: 'Đề Cuối kỳ HK213 (Mã 2681) — Câu 5 & 19 (Romeo & Juliet)',
      title: 'Phân loại mô hình Romeo & Juliet: "Lặp lại cảm xúc của nhau" vs "Cấm cửa"',
      question: 'Hệ phương trình nào dưới đây mô tả tình huống Romeo & Juliet *"lặp lại cảm xúc của nhau: khi một người yêu (ghét) người kia thì tình cảm của người kia cũng tăng (giảm) theo; nếu ban đầu cùng yêu (hoặc cùng ghét) ở góc phần tư I (hoặc III) thì cả hai cùng bùng nổ vô hạn"*?',
      options: [
        '$\\begin{pmatrix}R\' \\\\ J\'\\end{pmatrix} = \\begin{pmatrix}3 & 1 \\\\ 1 & 3\\end{pmatrix}\\begin{pmatrix}R \\\\ J\\end{pmatrix}$ (Nút không ổn định: $\\lambda = 2, 4$)',
        '$\\begin{pmatrix}R\' \\\\ J\'\\end{pmatrix} = \\begin{pmatrix}0 & 1 \\\\ -1 & 0\\end{pmatrix}\\begin{pmatrix}R \\\\ J\\end{pmatrix}$ (Tâm: dao động điều hòa)',
        '$\\begin{pmatrix}R\' \\\\ J\'\\end{pmatrix} = \\begin{pmatrix}0 & -1 \\\\ -1 & 0\\end{pmatrix}\\begin{pmatrix}R \\\\ J\\end{pmatrix}$ (Yên ngựa: $\\lambda = \\pm 1$)',
        '$\\begin{pmatrix}R\' \\\\ J\'\\end{pmatrix} = \\begin{pmatrix}-2 & 1 \\\\ 1 & -2\\end{pmatrix}\\begin{pmatrix}R \\\\ J\\end{pmatrix}$ (Nút ổn định: $\\lambda = -1, -3$)'
      ],
      answer: 0,
      explanation: 'Với ma trận $A = \\begin{pmatrix}3 & 1 \\\\ 1 & 3\\end{pmatrix}$: hai phần tử **ngoài chéo cùng dương ($+1$)** nghĩa là ai yêu/ghét sẽ kéo người kia tăng/giảm cùng chiều; hai phần tử **trên đường chéo dương ($+3$)** làm cảm xúc tự khuếch đại!\nTrị riêng: $\\tau = 6, \\Delta = 8 \\implies \\lambda_1 = 4, \\lambda_2 = 2$ (đều dương $\\implies$ **Nút không ổn định**).\n- *(Mở rộng Câu 19 đề 2681: Ma trận $\\begin{pmatrix}0 & -1 \\\\ -1 & 0\\end{pmatrix}$ có $\\Delta = -1 < 0$ là **Yên ngựa** — "một người ngày càng từ chối, người kia càng tuyệt vọng theo"!)*',
      vizConfig: { mode: 'ode-2d', fExpr: '3*x + y', gExpr: 'x + 3*y', xMin: -4, xMax: 4, yMin: -4, yMax: 4, seeds: [[0.2, 0.2], [-0.2, -0.2], [0.5, -0.3], [-0.3, 0.5]] }
    },
    {
      id: 'mc-213-9', examSet: 'midterm-cross', topic: 'ode-2d', source: 'Đề Cuối kỳ HK213 (Mã 2681) — Câu 9 (Hệ tuyến tính 2D)',
      title: 'Giải bài toán Cauchy 2D với ma trận có 2 trị riêng thực phân biệt',
      question: 'Nghiệm chính xác của bài toán Cauchy $\\begin{pmatrix}R\'(t) \\\\ J\'(t)\\end{pmatrix} = \\begin{pmatrix}1 & -1 \\\\ 2 & 4\\end{pmatrix}\\begin{pmatrix}R(t) \\\\ J(t)\\end{pmatrix}$ với $\\begin{pmatrix}R(0) \\\\ J(0)\\end{pmatrix} = \\begin{pmatrix}-4 \\\\ 1\\end{pmatrix}$ là:',
      options: [
        '$\\begin{pmatrix}7e^{2t} - 3e^{3t} \\\\ -7e^{2t} + 6e^{3t}\\end{pmatrix}$',
        '$\\begin{pmatrix}-7e^{2t} + 3e^{3t} \\\\ 7e^{2t} - 6e^{3t}\\end{pmatrix}$',
        '$\\begin{pmatrix}-7e^{2t} + 6e^{3t} \\\\ 7e^{2t} - e^{3t}\\end{pmatrix}$',
        '$\\begin{pmatrix}7e^{2t} - 6e^{3t} \\\\ -7e^{2t} + 3e^{3t}\\end{pmatrix}$'
      ],
      answer: 1,
      explanation: '1. Tìm trị riêng từ $\\tau = 1 + 4 = 5$, $\\Delta = 4 - (-2) = 6$: $\\lambda^2 - 5\\lambda + 6 = 0 \\implies \\lambda_1 = 2,\\; \\lambda_2 = 3$.\n2. Tìm vector riêng:\n   - $\\lambda_1 = 2$: $(A - 2I)\\mathbf{v}_1 = 0 \\implies -x - y = 0 \\implies \\mathbf{v}_1 = (1, -1)^\\top$.\n   - $\\lambda_2 = 3$: $(A - 3I)\\mathbf{v}_2 = 0 \\implies -2x - y = 0 \\implies \\mathbf{v}_2 = (1, -2)^\\top$.\n3. Giải điều kiện đầu $c_1 + c_2 = -4$ và $-c_1 - 2c_2 = 1$: cộng hai phương trình được $-c_2 = -3 \\implies c_2 = 3,\\; c_1 = -7$.\n4. Vậy $R(t) = \\mathbf{-7e^{2t} + 3e^{3t}}$, $J(t) = \\mathbf{7e^{2t} - 6e^{3t}}$. *(Lưu ý: bản in gốc mã 2681 thiếu dấu trừ trước $7e^{2t}$ ở phương án B!)*',
      vizConfig: { mode: 'ode-2d', fExpr: 'x - y', gExpr: '2*x + 4*y', xMin: -5, xMax: 5, yMin: -5, yMax: 5, seeds: [[-0.4, 0.1], [0.2, -0.2], [0.3, 0.3], [-0.3, -0.3]] }
    },
    {
      id: 'mc-213-10', examSet: 'midterm-cross', topic: 'ode-2d', source: 'Đề Cuối kỳ HK213 (Mã 2681) — Câu 10 (Romeo & Juliet)',
      title: 'Phân loại Romeo & Juliet: "Thận trọng quá mức dẫn đến lãnh cảm"',
      question: 'Hệ phương trình nào mô tả hai người *"quá thận trọng đến mức dù ban đầu có thích nhau thì mọi tình cảm cũng nguội dần về $(0, 0)$ (thờ ơ lẫn nhau)"*?',
      options: [
        '$\\begin{pmatrix}R\' \\\\ J\'\\end{pmatrix} = \\begin{pmatrix}3 & 1 \\\\ 1 & 3\\end{pmatrix}\\begin{pmatrix}R \\\\ J\\end{pmatrix}$',
        '$\\begin{pmatrix}R\' \\\\ J\'\\end{pmatrix} = \\begin{pmatrix}0 & 1 \\\\ -1 & 0\\end{pmatrix}\\begin{pmatrix}R \\\\ J\\end{pmatrix}$',
        '$\\begin{pmatrix}R\' \\\\ J\'\\end{pmatrix} = \\begin{pmatrix}0 & -1 \\\\ -1 & 0\\end{pmatrix}\\begin{pmatrix}R \\\\ J\\end{pmatrix}$',
        '$\\begin{pmatrix}R\' \\\\ J\'\\end{pmatrix} = \\begin{pmatrix}-2 & 1 \\\\ 1 & -2\\end{pmatrix}\\begin{pmatrix}R \\\\ J\\end{pmatrix}$'
      ],
      answer: 3,
      explanation: 'Với $A = \\begin{pmatrix}-2 & 1 \\\\ 1 & -2\\end{pmatrix}$: phần tử trên đường chéo **âm mạnh ($-2$)** biểu diễn sự thận trọng kìm nén cảm xúc, lớn hơn mức đáp lại ngoài chéo ($+1$).\nKiểm tra nhanh qua $(\\tau, \\Delta)$: $\\tau = -4 < 0$, $\\Delta = 4 - 1 = 3 > 0$, $\\tau^2 - 4\\Delta = 4 > 0 \\implies$ trị riêng $\\lambda_1 = -1, \\lambda_2 = -3$ đều âm! Do đó $(0, 0)$ là **Nút ổn định tiệm cận** — mọi điều kiện đầu $(R_0, J_0)$ đều hội tụ về sự thờ ơ $(0, 0)$!',
      vizConfig: { mode: 'ode-2d', fExpr: '-2*x + y', gExpr: 'x - 2*y', xMin: -4, xMax: 4, yMin: -4, yMax: 4, seeds: [[3, 3], [-3, -3], [3, -2], [-2, 3]] }
    }
  ];

  if (global.ExamBank && Array.isArray(global.ExamBank.QUESTIONS)) {
    global.ExamBank.QUESTIONS.push(...DYN_QUESTIONS);
  }
})(typeof window !== 'undefined' ? window : globalThis);
