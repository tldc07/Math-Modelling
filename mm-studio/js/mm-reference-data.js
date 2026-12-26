/* ==========================================================================
   Math Modelling Visual Studio — Global Non-Blocking Reference Sheet Data
   3 Searchable Tabs (Automata Rules, Dynamical Systems Formulas, Exam Traps)
   With quick Copy & "▶ Thử mô phỏng" deep-link actions!
   ========================================================================== */

(function (global) {
  'use strict';

  const CATEGORIES = [
    { id: 'all',      label: 'Tất cả' },
    { id: 'regex',    label: 'Regex & Ngôn ngữ' },
    { id: 'fa',       label: 'DFA / NFA / MinDFA' },
    { id: 'gtg',      label: 'GTG, Pumping & ILP' },
    { id: 'disc',     label: 'Sai phân 1D & 2D' },
    { id: 'ode',      label: 'ODE 1D & Số' },
    { id: 'ode2d',    label: 'ODE 2D & Jacobian' }
  ];

  const AUTOMATA_ITEMS = [
    {
      id: 'ref-a1', cat: 'regex', name: 'Ngôn ngữ rỗng $\\emptyset$ vs $\\{\\varepsilon\\}$',
      keywords: '∅* ∅ ε rong empty epsilon kleene',
      formula: '$$\\emptyset^* = \\{\\varepsilon\\}, \\qquad \\emptyset \\cdot L = L \\cdot \\emptyset = \\emptyset, \\qquad \\{\\varepsilon\\} \\cdot L = L$$',
      desc: 'Bẫy thi số 1: $\\emptyset$ không có chuỗi nào ($|\\emptyset| = 0$), còn $\\{\\varepsilon\\}$ có 1 chuỗi rỗng ($|\\{\\varepsilon\\}| = 1$). Bao đóng Kleene của $\\emptyset$ luôn là $\\{\\varepsilon\\}$!',
      tryAction: { subTab: 'regex-lang', label: 'Thử ∅a* + ∅*' }
    },
    {
      id: 'ref-a2', cat: 'regex', name: 'Đồng nhất thức Denesting (Gộp sao)',
      keywords: '(r+s)* denesting gop sao kleene',
      formula: '$$(r + s)^* = (r^* s^*)^* = (r^* + s^*)^* = r^*(sr^*)^*$$',
      desc: 'Dùng để rút gọn tức thì các câu như $(a + b^*)^* = (a + b)^*$ hoặc $\\varepsilon + 1^*(011)^*(1^*(011)^*)^* = (1 + 011)^*$.',
      tryAction: { subTab: 'regex-lang', label: 'So sánh (a+b*)*' }
    },
    {
      id: 'ref-a3', cat: 'regex', name: 'Quy tắc trượt (Sliding Rule)',
      keywords: 'r(sr)* (rs)*r sliding rule quy tac truot',
      formula: '$$r(sr)^* = (rs)^* r$$',
      desc: 'Hữu ích khi đối chiếu 2 biểu thức chính quy khác nhau về thứ tự nhân tử (Đề HK241 Câu 17).',
      tryAction: { subTab: 'regex-lang', label: 'Kiểm chứng' }
    },
    {
      id: 'ref-a4', cat: 'regex', name: 'Khai triển Kleene Star & Plus',
      keywords: 'r* r+ kleene star plus epsilon',
      formula: '$$r^* = \\varepsilon + r + r^2 r^* = \\varepsilon + r^+, \\qquad r^+ = r r^* = r^* r$$',
      desc: 'Chú ý: $r^*$ luôn chứa $\\varepsilon$, còn $r^+$ chỉ chứa $\\varepsilon$ khi bản thân $r$ đã chứa $\\varepsilon$.',
      tryAction: { subTab: 'regex-lang', label: 'Thử rút gọn' }
    },
    {
      id: 'ref-a5', cat: 'regex', name: 'Tính bao hàm nối & giao ngôn ngữ',
      keywords: 'L1 L2 L3 bao ham giao noi subset',
      formula: '$$L_1(L_2 \\cap L_3) \\subseteq L_1 L_2 \\cap L_1 L_3 \\\\ L_1^* L_2^* \\subseteq (L_1 \\cup L_2)^*$$',
      desc: 'Cả hai chiều ngược lại đều KHÔNG luôn đúng! (Đề HK241 Q2 & HK231 Q8).',
      tryAction: { subTab: 'regex-lang', label: 'Mở Lab Ngôn ngữ' }
    },
    {
      id: 'ref-a6', cat: 'regex', name: 'Tính chất đóng của Ngôn ngữ Chính quy',
      keywords: 'closure dong hop giao bu dao quotient',
      formula: '$$\\text{Đóng dưới: } \\cup,\\; \\cap,\\; \\setminus,\\; \\overline{L},\\; \\circ,\\; *,\\; +,\\; L^R,\\; L_1 / L_2$$',
      desc: 'Mọi ngôn ngữ hữu hạn đều chính quy. Cẩn thận: tập con của ngôn ngữ chính quy KHÔNG chắc chính quy (VD: $a^n b^n \\subset a^* b^*$).',
      tryAction: { subTab: 'min-dfa', label: 'Mở Phép toán DFA' }
    },
    {
      id: 'ref-a7', cat: 'fa', name: 'NFA $\\to$ DFA (Subset Construction)',
      keywords: 'S0 ε-cl move subset construction don dinh hoa',
      formula: '$$S_0 = \\varepsilon\\text{-cl}(Q_0), \\qquad \\delta_D(S, a) = \\varepsilon\\text{-cl}(\\text{move}(S, a)) \\\\ |Q_D| \\le 2^{|Q_N|}$$',
      desc: 'Trạng thái chấp nhận của DFA là mọi tập con $S$ có giao khác rỗng với $F_N$ ($S \\cap F_N \\neq \\emptyset$).',
      tryAction: { subTab: 'nfa-dfa', label: 'Chạy NFA → DFA' }
    },
    {
      id: 'ref-a8', cat: 'fa', name: 'Bẫy lấy phần bù của NFA',
      keywords: 'complement phan bu trap state complete dfa',
      formula: '$$\\text{NFA} \\xrightarrow{\\text{Subset + Trap } \\emptyset} \\text{Complete DFA} \\\\ \\xrightarrow{F \\leftrightarrow Q \\setminus F} \\text{Complement DFA}$$',
      desc: 'KHÔNG BAO GIỜ đảo trực tiếp $F$ trên NFA hoặc Partial DFA! Phải chuyển thành Complete DFA trước.',
      tryAction: { subTab: 'nfa-dfa', label: 'Thử trên Lab 3' }
    },
    {
      id: 'ref-a9', cat: 'fa', name: 'Tối tiểu hóa DFA (Bảng $\\text{cl}_k$ HCMUT)',
      keywords: 'cl_k cl_0 partition refinement toi tieu hoa',
      formula: '$$\\text{cl}_0:\\; \\text{Non-Accept} = 1,\\; \\text{Accept} = 2 \\\\ \\text{cl}_k(s) = \\operatorname{sig}\\!\\big(\\text{cl}_{k-1}(s),\\; \\text{cl}_{k-1}(\\delta(s, a)),\\; \\dots\\big)$$',
      desc: 'Bắt buộc: (1) Complete DFA, (2) Xóa trạng thái không đến được từ $q_0$ trước khi chia lớp! Dừng khi số lớp không đổi.',
      tryAction: { subTab: 'min-dfa', label: 'Chạy bảng cl_k' }
    },
    {
      id: 'ref-a10', cat: 'fa', name: 'Định lý Myhill–Nerode & Tương đương 2 FA',
      keywords: 'myhill nerode tuong duong minDFA symmetric difference',
      formula: '$$L(M_1) = L(M_2) \\iff \\operatorname{minDFA}(M_1) \\cong \\operatorname{minDFA}(M_2) \\iff L_1 \\triangle L_2 = \\emptyset$$',
      desc: 'DFA tối tiểu là duy nhất sai khác đổi tên trạng thái. Đảo $F$ của minDFA đầy đủ vẫn cho minDFA của phần bù $\\overline{L}$.',
      tryAction: { subTab: 'min-dfa', label: 'Kiểm tra tương đương' }
    },
    {
      id: 'ref-a11', cat: 'fa', name: 'Số trạng thái tối thiểu kinh điển',
      keywords: 'frobenius ab-a-b+2 gcd n+1 a^(nk) n(01)=n(10)',
      formula: '$$a^{nk}\\,(k \\ge 1):\\; n + 1 \\qquad (1^a + 1^b)^*\\,(\\gcd=1):\\; ab - a - b + 2 \\\\ \\{w \\in \\{0,1\\}^* : n(01) = n(10)\\}:\\; 5 \\text{ trạng thái}$$',
      desc: 'Ba công thức đếm nhanh từng ra thẳng đề thi HK213, HK192, HK231! (VD: $(111 + 11111)^* \\implies 3\\cdot 5 - 3 - 5 + 2 = 9$).',
      tryAction: { subTab: 'min-dfa', label: 'Kiểm chứng (111+11111)*' }
    },
    {
      id: 'ref-a12', cat: 'gtg', name: 'Khử trạng thái GTG (FA $\\to$ Regex)',
      keywords: 'R_ij R_ik R_kk R_kj gtg state elimination khu trang thai',
      formula: '$$R\'_{ij} = R_{ij} + R_{ik} \\cdot (R_{kk})^* \\cdot R_{kj}$$',
      desc: 'Rule 1: không có cung vào ở $q_s$. Rule 2: đúng 1 $q_f$ và không có cung ra ở $q_f$.',
      tryAction: { subTab: 'fa-regex', label: 'Chạy Khử GTG' }
    },
    {
      id: 'ref-a13', cat: 'gtg', name: 'Công thức GTG 2 nút đầy đủ (Practice 2.9)',
      keywords: 'gtg 2 nut r1 r2 r3 r4 practice 2.9',
      formula: '$$R = r_1^*\\, r_2\\, (r_3 r_1^* r_2 + r_4)^*$$',
      desc: 'Với $q_i$ (đầu) tự lặp $r_1$, sang $q_j$ (kết thúc) qua $r_2$; $q_j$ về $q_i$ qua $r_3$, tự lặp $r_4$.',
      tryAction: { subTab: 'fa-regex', label: 'Mở Lab GTG' }
    },
    {
      id: 'ref-a14', cat: 'gtg', name: 'Bổ đề Arden (Arden\'s Lemma)',
      keywords: 'arden lemma X = Q + XP he phuong trinh ngon ngu',
      formula: '$$X = Q + XP \\quad (\\varepsilon \\notin P) \\quad \\Longrightarrow \\quad X = Q P^* \\text{ (duy nhất)}$$',
      desc: 'Dùng giải hệ phương trình ngôn ngữ biểu diễn từng trạng thái của FA.',
      tryAction: { subTab: 'fa-regex', label: 'Xem hệ Arden' }
    },
    {
      id: 'ref-a15', cat: 'gtg', name: 'Bổ đề Bơm (Pumping Lemma)',
      keywords: 'pumping lemma bo de bom xyz khong chinh quy',
      formula: '$$\\exists p \\ge 1,\\; \\forall w \\in L\\,(|w| \\ge p),\\; \\exists xyz = w: \\\\ |xy| \\le p,\\; |y| \\ge 1,\\; \\forall i \\ge 0:\\; xy^i z \\in L$$',
      desc: 'Chỉ dùng chứng minh KHÔNG chính quy bằng phản chứng. Bẫy: với $a^n b^m\\,(n > m)$, chọn $w = a^{p+1} b^p$ và BƠM XUỐNG $i = 0$!',
      tryAction: { subTab: 'fa-regex', label: 'Thử Pumping Lemma' }
    },
    {
      id: 'ref-a16', cat: 'gtg', name: 'Regular Constraint $\\to$ ILP (Layered DAG)',
      keywords: 'ilp regular constraint layered dag tuan 10 hk261 f_src f_sink',
      formula: '$$\\sum f_{\\text{src}} = 1, \\qquad \\sum f_{\\text{in}} = \\sum f_{\\text{out}}, \\qquad \\sum f_{\\text{sink}} = 1 \\\\ x_{t,a} = \\sum f_{t-1, q, a, q\'}$$',
      desc: 'HK261 Tuần 10: Trải DFA qua $T + 1$ tầng để mã hóa ràng buộc lịch chính quy thành ràng buộc tuyến tính nhị phân.',
      tryAction: { subTab: 'fa-regex', label: 'Xem đồ thị tầng ILP' }
    }
  ];

  const DYNAMICS_ITEMS = [
    {
      id: 'ref-d1', cat: 'disc', name: 'Sai phân tuyến tính 1D & Nghiệm đóng',
      keywords: 'sai phan 1d a_{n+1} r a_n b nghiem dong on dinh',
      formula: '$$a_{n+1} = r a_n + b \\;\\Longrightarrow\\; a^* = \\frac{b}{1 - r}, \\quad a_n = a^* + (a_0 - a^*) r^n$$',
      desc: 'Ổn định $\\iff |r| < 1$ ($0 < r < 1$: đơn điệu; $-1 < r < 0$: dao động tắt dần). Không ổn định $\\iff |r| > 1$.',
      tryAction: { subTab: 'discrete-1d', label: 'Mở Sai phân 1D' }
    },
    {
      id: 'ref-d2', cat: 'disc', name: 'Vay trả góp & Tiết kiệm định kỳ',
      keywords: 'vay tra gop tiet kiem lai suat p a_N loan savings',
      formula: '$$p = \\frac{a_0 \\cdot i \\cdot (1+i)^N}{(1+i)^N - 1}, \\qquad a_N = d \\cdot \\frac{(1+i)^N - 1}{i}$$',
      desc: 'Nhớ đổi lãi suất theo đúng kỳ ghép lãi (tháng: $i = r_{\\text{năm}}/12$, quý: $r_{\\text{năm}}/4$, nửa năm: $r_{\\text{năm}}/2$). Kỳ trả cuối lẻ: $a_k(1 + i)$. **Bẫy HK1911:** câu chữ "lãi kép 6% mỗi nửa năm" đôi khi thực chất là 6%/năm ghép nửa năm ($3\\%/$kỳ)!',
      tryAction: { subTab: 'discrete-1d', label: 'Thử bài toán Vay' }
    },
    {
      id: 'ref-d3', cat: 'disc', name: 'Nồng độ thuốc trong máu (Digoxin)',
      keywords: 'digoxin thuoc nong do dinh day dose',
      formula: '$$a_{n+1} = r a_n + d \\;\\Longrightarrow\\; a^*_{\\text{đỉnh}} = \\frac{d}{1 - r}, \\qquad a_{\\text{đáy}} = r a^*$$',
      desc: 'Muốn thuốc luôn nằm trong $[L_{\\min}, L_{\\max}]$: giải đồng thời $r a^* \\ge L_{\\min}$ và $a^* \\le L_{\\max}$.',
      tryAction: { subTab: 'discrete-1d', label: 'Thử bài Digoxin' }
    },
    {
      id: 'ref-d4', cat: 'disc', name: 'Kiểm định ổn định Sai phân Phi tuyến & Logistic rời rạc',
      keywords: 'logistic roi rac cobweb chaos re nhanh f\'(a*)',
      formula: '$$a_{n+1} = f(a_n): \\quad |f\'(a^*)| < 1 \\text{ (Ổn định)}, \\quad |f\'(a^*)| > 1 \\text{ (KÔĐ)}$$',
      desc: 'Với $u_{n+1} = u_n + r u_n(1 - u_n)$: $f\'(1) = 1 - r \\implies$ ổn định khi $0 < r < 2$; $r > 2$ rẽ nhánh chu kỳ 2; $r > 2.57$ Chaos!',
      tryAction: { subTab: 'discrete-1d', label: 'Xem Cobweb & Chaos' }
    },
    {
      id: 'ref-d5', cat: 'disc', name: 'Xích Markov 2 trạng thái (Thuê xe / Canteen / Hàng không)',
      keywords: 'markov 2 trang thai p q can bang dai han',
      formula: '$$p = P(X \\to Y),\\; q = P(Y \\to X) \\\\ X^* = \\frac{q}{p + q} N, \\qquad Y^* = \\frac{p}{p + q} N$$',
      desc: 'Tổng mỗi cột ma trận chuyển bằng $1$. Phân bố cân bằng dài hạn không phụ thuộc trạng thái ban đầu!',
      tryAction: { subTab: 'discrete-2d', label: 'Mở Lab Markov 2D' }
    },
    {
      id: 'ref-d6', cat: 'disc', name: 'Mô hình Dịch bệnh SIR / SIS Rời rạc',
      keywords: 'sir sis dich benh roi rac S_{n+1} I_{n+1} R_{n+1}',
      formula: '$$S_{n+1} = S_n - a S_n I_n, \\qquad R_{n+1} = R_n + r I_n \\\\ I_{n+1} = I_n + a S_n I_n - r I_n$$',
      desc: 'Nếu người khỏi mắc lại (SIS): $S_{n+1} = S_n - a S_n I_n + r I_n$. Thời gian mang bệnh trung bình `mtf` $= T \\implies r = 1/T$ (VD: `mtf = 5/2` tuần $\\implies r = 0.4$).',
      tryAction: { subTab: 'discrete-2d', label: 'Mô phỏng SIR rời rạc' }
    },
    {
      id: 'ref-d7', cat: 'ode', name: 'Malthus, Gấp đôi, Bán rã & Làm nguội Newton',
      keywords: 'malthus gap doi ban ra newton carbon 14 lam nguoi',
      formula: '$$x(t) = x_0 e^{rt}, \\qquad T_2 = \\frac{\\ln 2}{r} \\\\ T(t) = T_{\\text{env}} + (T_0 - T_{\\text{env}}) e^{-kt}$$',
      desc: 'Carbon-14: $T_{1/2} = 5730$ năm. Gấp $3$ sau $20$ năm $\\implies T_2 = 20\\frac{\\ln 2}{\\ln 3} \\approx 12.62$ năm.',
      tryAction: { subTab: 'ode-1d', label: 'Mở Lab ODE 1D' }
    },
    {
      id: 'ref-d8', cat: 'ode', name: 'Logistic Liên tục & Ngưỡng đánh bắt sụp đổ',
      keywords: 'logistic lien tuc danh bat harvesting h_c x_uon K/2 rK/4',
      formula: '$$x(t) = \\frac{K x_0}{x_0 + (K - x_0) e^{-rt}} \\\\ x_{\\text{uốn}} = \\frac{K}{2}, \\qquad h_c = \\frac{rK}{4}$$',
      desc: 'Cẩn thận dạng $P(2 - P/5000) = 2P(1 - P/10000) \\implies K = 10000$! Đánh bắt $h > \\frac{rK}{4}$ làm tuyệt chủng.',
      tryAction: { subTab: 'ode-1d', label: 'Xem Phase Line' }
    },
    {
      id: 'ref-d9', cat: 'ode', name: 'Ổn định ODE 1D tự trị $\\dot{x} = f(x)$ (Phase Line)',
      keywords: 'ode 1d phase line sink source on dinh lien tuc',
      formula: '$$\\dot{x} = f(x),\\; f(x^*) = 0: \\quad f\'(x^*) < 0 \\text{ (Sink)}, \\quad f\'(x^*) > 0 \\text{ (Source)}$$',
      desc: 'Bẫy thi: Liên tục so sánh $f\'(x^*)$ với $0$, còn Rời rạc so sánh $|f\'(a^*)|$ với $1$!',
      tryAction: { subTab: 'ode-1d', label: 'Thử Phase Line' }
    },
    {
      id: 'ref-d10', cat: 'ode', name: 'Giải số ODE: Euler, Heun (RK2) & RK4',
      keywords: 'euler heun rk2 rk4 runge kutta giai so lte',
      formula: '$$\\text{Euler: } x_{n+1} = x_n + h f(t_n, x_n) \\\\ \\text{Heun: } x_{n+1} = x_n + \\frac{h}{2}(k_1 + k_2) \\\\ \\text{RK4: } x_{n+1} = x_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$$',
      desc: 'Sai số toàn cục: Euler $O(h)$, Heun $O(h^2)$, RK4 $O(h^4)$. Sai số địa phương LTE hơn $1$ bậc (Euler $O(h^2)$).',
      tryAction: { subTab: 'ode-1d', label: 'So sánh Euler/Heun/RK4' }
    },
    {
      id: 'ref-d11', cat: 'ode2d', name: 'Ma trận Jacobian 2D & Trị riêng qua $(\\tau, \\Delta)$',
      keywords: 'jacobian tr det tau delta tri rieng eigenvalue poincare',
      formula: '$$J = \\begin{pmatrix} f_x & f_y \\\\ g_x & g_y \\end{pmatrix}, \\quad \\tau = f_x + g_y, \\quad \\Delta = \\det(J) \\\\ \\lambda_{1,2} = \\frac{\\tau \\pm \\sqrt{\\tau^2 - 4\\Delta}}{2}$$',
      desc: '$\\Delta < 0$: Yên ngựa; $\\Delta > 0, \\tau = 0$: Tâm; $\\Delta > 0, \\tau < 0$: Nút/Xoáy ổn định; $\\Delta > 0, \\tau > 0$: Nút/Xoáy KÔĐ.',
      tryAction: { subTab: 'ode-2d', label: 'Mở Phase Plane 2D' }
    },
    {
      id: 'ref-d12', cat: 'ode2d', name: 'Lotka–Volterra Thú săn mồi – Con mồi & Nguyên lý Volterra',
      keywords: 'lotka volterra san moi con moi nullcline saddle center',
      formula: '$$\\dot{x} = ax - bxy, \\qquad \\dot{y} = -cy + dxy \\\\ (0,0):\\; \\text{Saddle}, \\qquad \\left(\\frac{c}{d},\\, \\frac{a}{b}\\right):\\; \\text{Center}$$',
      desc: 'Nullclines: $x = 0, y = a/b$ và $y = 0, x = c/d$. Tăng đánh bắt $\\varepsilon \\implies$ con mồi $(c+\\varepsilon)/d$ TĂNG, thú săn mồi $(a-\\varepsilon)/b$ GIẢM!',
      tryAction: { subTab: 'ode-2d', label: 'Mô phỏng Lotka-Volterra' }
    },
    {
      id: 'ref-d13', cat: 'ode2d', name: 'SIR Liên tục: Tuyến tính hóa, $R_0$ & Bất biến',
      keywords: 'sir lien tuc R_0 R0 bat bien invariant tuyen tinh hoa',
      formula: '$$\\dot{I} \\approx (\\beta N - \\gamma) I, \\qquad R_0 = \\frac{\\beta N}{\\gamma} > 1 \\\\ R(t) = R(0) + \\frac{\\gamma}{\\beta} \\ln\\frac{S(0)}{S(t)}$$',
      desc: 'Hệ SIR liên tục đạt trạng thái cân bằng khi và chỉ khi $I = 0$ (không còn ca nhiễm).',
      tryAction: { subTab: 'ode-2d', label: 'Mô phỏng SIR 2D' }
    },
    {
      id: 'ref-d14', cat: 'disc', name: 'Hiện giá (PV), NPV & Tài khoản nghỉ hưu rút đều',
      keywords: 'pv npv hien gia chiet khau dong tien nghi huu a0 r',
      formula: '$$PV = \\sum_{k=1}^{N} \\frac{C_k}{(1+i)^k} = C \\cdot \\frac{1 - (1+i)^{-N}}{i} \\\\ \\text{NPV} = PV - I_0, \\qquad a_0 = p \\cdot \\frac{1 - (1+i)^{-N}}{i}$$',
      desc: '$\\text{NPV} > 0 \\implies$ nên đầu tư (sinh lời hơn lãi suất chiết khấu $i$). Bài rút đều $a_{n+1} = (1+i)a_n - p$ về $0$ sau $N$ kỳ có vốn gốc $a_0$ chính bằng $PV$!',
      tryAction: { subTab: 'discrete-1d', label: 'Mở Sai phân 1D' }
    },
    {
      id: 'ref-d15', cat: 'ode', name: 'Bể tháo nước Torricelli & Đạo hàm dây chuyền Cobb–Douglas',
      keywords: 'torricelli be nuoc hinh tru cobb douglas day chuyen dao ham',
      formula: '$$A(h)\\,\\dot{h} = -k\\sqrt{h} \\;\\Longrightarrow\\; t_{\\text{cạn}} = \\frac{2 A \\sqrt{h_0}}{k} \\text{ (bể trụ)} \\\\ Q = A(t)K^{\\alpha}L^{\\beta} \\;\\Longrightarrow\\; \\dot{Q} = \\frac{\\partial Q}{\\partial K}\\dot{K} + \\frac{\\partial Q}{\\partial L}\\dot{L} + \\frac{\\partial Q}{\\partial A}\\dot{A}$$',
      desc: 'Với bể trụ bán kính $r$, tiết diện $A = \\pi r^2$ không đổi. Với Cobb–Douglas: $\\frac{\\partial Q}{\\partial K} = \\alpha A K^{\\alpha-1}L^{\\beta}$, $\\frac{\\partial Q}{\\partial L} = \\beta A K^{\\alpha}L^{\\beta-1}$.',
      tryAction: { subTab: 'ode-1d', label: 'Mở Lab ODE 1D' }
    },
    {
      id: 'ref-d16', cat: 'ode', name: 'Logistic khớp 2 điểm & Thời điểm đạt nửa sức chứa $M/2$',
      keywords: 'logistic 2 diem ti so nua suc chua t* M/2 K/2',
      formula: '$$\\frac{P(t)}{K - P(t)} = \\frac{P_0}{K - P_0} e^{rt}, \\qquad t^* = t_0 - \\frac{1}{r}\\ln\\frac{P_0}{K - P_0}$$',
      desc: 'Biết $(t_0, P_0)$ và $(t_1, P_1)$: suy thẳng $r = \\frac{1}{t_1 - t_0}\\ln\\frac{P_1(K-P_0)}{P_0(K-P_1)}$. Dạng $P\' = k P(M - P)$ có $r = kM$ nên $t^* = t_0 - \\frac{1}{kM}\\ln\\frac{P_0}{M-P_0}$!',
      tryAction: { subTab: 'ode-1d', label: 'Mô phỏng Logistic' }
    },
    {
      id: 'ref-d17', cat: 'ode2d', name: 'Hệ ODE Tuyến tính 2D & Mô hình Romeo–Juliet',
      keywords: 'romeo juliet he tuyen tinh 2d cauchy tri rieng vector rieng',
      formula: '$$\\dot{\\mathbf{x}} = A\\mathbf{x} \\;\\Longrightarrow\\; \\mathbf{x}(t) = c_1 e^{\\lambda_1 t}\\mathbf{v}_1 + c_2 e^{\\lambda_2 t}\\mathbf{v}_2 \\\\ \\begin{pmatrix}0 & 1 \\\\ -1 & 0\\end{pmatrix}: \\text{Tâm tròn}, \\quad \\begin{pmatrix}-2 & 1 \\\\ 1 & -2\\end{pmatrix}: \\text{Nút ÔĐ}$$',
      desc: 'Đường chéo dương: tự khuếch đại (nhiệt tình quá mức); âm: tự kìm nén (thận trọng). Ngoài chéo cùng dương: lặp lại cảm xúc; trái dấu: dao động yêu–ghét; cùng âm: yên ngựa!',
      tryAction: { subTab: 'ode-2d', label: 'Mở Phase Plane 2D' }
    }
  ];

  const TRAPS_AND_TABLES = [
    {
      title: '⚔️ Đối chiếu Sống còn: Ổn định Rời rạc vs Liên tục (Bẫy #1)',
      markdown: `| Tiêu chí | Rời rạc $a_{n+1} = f(a_n)$ | Liên tục $\\dot{x} = f(x)$ |
|---|---|---|
| Phương trình cân bằng | $f(a^*) = a^*$ (giao với $y = x$) | $f(x^*) = 0$ (nghiệm của $f$) |
| **Điều kiện Ổn định** | **$|f'(a^*)| < 1$** ($-1 < f'(a^*) < 1$) | **$f'(x^*) < 0$** |
| **Điều kiện Không ổn định** | **$|f'(a^*)| > 1$** | **$f'(x^*) > 0$** |
| **Dao động tắt dần** | $-1 < f'(a^*) < 0$ (Cobweb xoáy vào) | Không có ở 1D (chỉ có ở hệ $\\ge 2$D!) |
| **Hỗn loạn (Chaos)** | Xuất hiện ngay ở 1D (Logistic $r > 2.57$) | Chỉ xuất hiện từ hệ $\\ge 3$D (Lorenz)! |`
    },
    {
      title: '🌀 Bảng Tra nhanh 6 Loại Điểm Cân bằng 2D theo $\\tau = \\text{tr } J$, $\\Delta = \\det J$',
      markdown: `| $\\Delta = \\det J$ | $\\tau = \\text{tr } J$ | $D = \\tau^2 - 4\\Delta$ | Loại điểm cân bằng | Ổn định? |
|---|---|---|---|---|
| $\\Delta < 0$ | Bất kỳ | $> 0$ | **Yên ngựa (Saddle)** | ❌ Không ổn định |
| $\\Delta > 0$ | $\\tau < 0$ | $D \\ge 0$ | **Nút ổn định (Stable Node)** | ✅ Ổn định tiệm cận |
| $\\Delta > 0$ | $\\tau < 0$ | $D < 0$ | **Xoáy ổn định (Stable Spiral)** | ✅ Ổn định tiệm cận |
| $\\Delta > 0$ | $\\tau = 0$ | $D < 0$ | **Tâm (Center)** | 🟡 Ổn định trung tính |
| $\\Delta > 0$ | $\\tau > 0$ | $D < 0$ | **Xoáy không ổn định (Unstable Spiral)** | ❌ Không ổn định |
| $\\Delta > 0$ | $\\tau > 0$ | $D \\ge 0$ | **Nút không ổn định (Unstable Node)** | ❌ Không ổn định |`
    },
    {
      title: '🚨 Top 10 Bẫy Trắc nghiệm Kinh điển trong Đề thi CO2011 HCMUT',
      markdown: `1. **$\\emptyset^* = \\{\\varepsilon\\}$**, KHÔNG phải $\\emptyset$! ($\\emptyset \\cdot a^* \\cup \\emptyset^* = \\{\\varepsilon\\}$).
2. **Đảo $F$ trên NFA KHÔNG ra ngôn ngữ bù** — bắt buộc NFA $\\to$ Complete DFA rồi mới đảo $F$.
3. **Trap state (nút chết) trong DFA vẫn là DFA hợp lệ** (HK241 Q5).
4. **Đếm số trạng thái minDFA:** kiểm tra kỹ đề hỏi $k \\ge 0$ (có $\\varepsilon$: $n$ trạng thái) hay $k > 0$ (không $\\varepsilon$: $n+1$ trạng thái)!
5. **Tập con hữu hạn của ngôn ngữ không chính quy LUÔN chính quy** (như số nguyên tố 3 chữ số trong HK201 Q21!).
6. **Pumping Lemma cho $a^n b^m (n > m)$:** phải bơm xuống $i = 0$ (bơm $i = 2$ vẫn thuộc $L$!).
7. **Logistic dạng chưa chuẩn:** $\\dot{P} = P(2 - P/5000) \\implies K = 10000$, KHÔNG phải $5000$!
8. **Đổi đơn vị thời gian:** lãi 24%/năm ghép tháng là 2%/tháng; tốc độ \`pa/s\` tính sau 10 phút phải nhân 600 giây!
9. **Ma trận Markov theo CỘT:** tổng mỗi cột bằng 1; tỉ lệ rời $X \\to Y$ là $p = 1 - a_{11}$, rời $Y \\to X$ là $q = 1 - a_{22}$.
10. **Mọi phương pháp Runge–Kutta tường minh** (Forward Euler, Midpoint, 3/2-rule, RK4) đều **KHÔNG A-stable**!`
    }
  ];

  global.MMReferenceData = {
    CATEGORIES,
    AUTOMATA_ITEMS,
    DYNAMICS_ITEMS,
    TRAPS_AND_TABLES
  };
})(typeof window !== 'undefined' ? window : globalThis);
