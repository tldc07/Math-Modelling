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
      id: 'ref-a1', cat: 'regex', name: 'Ngôn ngữ rỗng ∅ vs {ε}',
      formula: '∅* = {ε},  ∅ · L = L · ∅ = ∅,  {ε} · L = L',
      desc: 'Bẫy thi số 1: ∅ không có chuỗi nào (|∅|=0), còn {ε} có 1 chuỗi rỗng (|{ε}|=1). Bao đóng Kleene của ∅ luôn là {ε}!',
      tryAction: { subTab: 'regex-lang', label: 'Thử ∅a* + ∅*' }
    },
    {
      id: 'ref-a2', cat: 'regex', name: 'Đồng nhất thức Denesting (Gộp sao)',
      formula: '(r + s)* = (r* s*)* = (r* + s*)* = r*(s r*)*',
      desc: 'Dùng để rút gọn tức thì các câu như (a + b*)* = (a + b)* hoặc ε + 1*(011)*(1*(011)*)* = (1 + 011)*.',
      tryAction: { subTab: 'regex-lang', label: 'So sánh (a+b*)*' }
    },
    {
      id: 'ref-a3', cat: 'regex', name: 'Quy tắc trượt (Sliding Rule)',
      formula: 'r (s r)* = (r s)* r',
      desc: 'Hữu ích khi đối chiếu 2 biểu thức chính quy khác nhau về thứ tự nhân tử (Đề HK241 Câu 17).',
      tryAction: { subTab: 'regex-lang', label: 'Kiểm chứng' }
    },
    {
      id: 'ref-a4', cat: 'regex', name: 'Khai triển Kleene Star & Plus',
      formula: 'r* = ε + r + r²r* = ε + r⁺,   r⁺ = r r* = r* r',
      desc: 'Chú ý: r* chứa ε, còn r⁺ chỉ chứa ε khi bản thân r đã chứa ε.',
      tryAction: { subTab: 'regex-lang', label: 'Thử rút gọn' }
    },
    {
      id: 'ref-a5', cat: 'regex', name: 'Tính bao hàm nối & giao ngôn ngữ',
      formula: 'L1(L2 ∩ L3) ⊆ L1L2 ∩ L1L3  |  L1* L2* ⊆ (L1 ∪ L2)*',
      desc: 'Cả hai chiều ngược lại đều KHÔNG luôn đúng! (Đề HK241 Q2 & HK231 Q8).',
      tryAction: { subTab: 'regex-lang', label: 'Mở Lab Ngôn ngữ' }
    },
    {
      id: 'ref-a6', cat: 'regex', name: 'Tính chất đóng của Ngôn ngữ Chính quy',
      formula: 'Đóng dưới: ∪, ∩, \\, ¯L, ◦, *, +, L^R, thương L1/L2',
      desc: 'Mọi ngôn ngữ hữu hạn đều chính quy. Cẩn thận: tập con của ngôn ngữ chính quy KHÔNG chắc chính quy (VD: a^n b^n ⊂ a*b*)!',
      tryAction: { subTab: 'min-dfa', label: 'Mở Phép toán DFA' }
    },
    {
      id: 'ref-a7', cat: 'fa', name: 'NFA → DFA (Subset Construction)',
      formula: 'S0 = ε-cl(Q0);  δD(S,a) = ε-cl(move(S,a));  |QD| ≤ 2^|QN|',
      desc: 'Trạng thái chấp nhận của DFA là mọi tập con S có giao khác rỗng với F_N (S ∩ F_N ≠ ∅).',
      tryAction: { subTab: 'nfa-dfa', label: 'Chạy NFA → DFA' }
    },
    {
      id: 'ref-a8', cat: 'fa', name: 'Bẫy lấy phần bù của NFA',
      formula: 'NFA ──(Subset + Trap ∅)──▶ Complete DFA ──(F ↔ Q\\F)──▶ Complement DFA',
      desc: 'KHÔNG BAO GIỜ đảo trực tiếp F trên NFA hoặc Partial DFA! Phải chuyển thành Complete DFA trước.',
      tryAction: { subTab: 'nfa-dfa', label: 'Thử trên Lab 3' }
    },
    {
      id: 'ref-a9', cat: 'fa', name: 'Tối tiểu hóa DFA (Bảng cl_k HCMUT)',
      formula: 'cl_0: Non-Accept=1, Accept=2 | lặp cl_k(s) = sig(cl_{k-1}(s), cl_{k-1}(δ(s,a))...)',
      desc: 'Bắt buộc: (1) Complete DFA, (2) Xóa trạng thái không đến được từ q0 trước khi chia lớp! Dừng khi số lớp không đổi.',
      tryAction: { subTab: 'min-dfa', label: 'Chạy bảng cl_k' }
    },
    {
      id: 'ref-a10', cat: 'fa', name: 'Định lý Myhill–Nerode & Tương đương 2 FA',
      formula: 'L(M1) = L(M2) ⇔ minDFA(M1) ≅ minDFA(M2) ⇔ (L1 △ L2) = ∅',
      desc: 'DFA tối tiểu là duy nhất sai khác đổi tên trạng thái. Đảo F của minDFA đầy đủ vẫn cho minDFA của phần bù!',
      tryAction: { subTab: 'min-dfa', label: 'Kiểm tra tương đương' }
    },
    {
      id: 'ref-a11', cat: 'fa', name: 'Số trạng thái tối thiểu kinh điển',
      formula: 'a^(nk) (k≥1): n+1 | (1^a+1^b)* (gcd=1): ab-a-b+2 | n(01)=n(10): 5',
      desc: 'Ba công thức đếm nhanh từng ra thẳng đề thi HK213, HK192, HK231!',
      tryAction: { subTab: 'min-dfa', label: 'Kiểm chứng (111+11111)*' }
    },
    {
      id: 'ref-a12', cat: 'gtg', name: 'Khử trạng thái GTG (FA → Regex)',
      formula: 'R\'_ij = R_ij + R_ik · (R_kk)* · R_kj',
      desc: 'Rule 1: không có cung vào ở q_s. Rule 2: đúng 1 q_f và không có cung ra ở q_f.',
      tryAction: { subTab: 'fa-regex', label: 'Chạy Khử GTG' }
    },
    {
      id: 'ref-a13', cat: 'gtg', name: 'Công thức GTG 2 nút đầy đủ (Practice 2.9)',
      formula: 'R = r1* r2 (r3 r1* r2 + r4)*',
      desc: 'Với q_i (đầu) tự lặp r1, sang q_j (kết thúc) qua r2; q_j về q_i qua r3, tự lặp r4.',
      tryAction: { subTab: 'fa-regex', label: 'Mở Lab GTG' }
    },
    {
      id: 'ref-a14', cat: 'gtg', name: 'Bổ đề Arden (Arden\'s Lemma)',
      formula: 'X = Q + X P  (ε ∉ P)  ⟹  X = Q P*   (duy nhất)',
      desc: 'Dùng giải hệ phương trình ngôn ngữ biểu diễn từng trạng thái của FA.',
      tryAction: { subTab: 'fa-regex', label: 'Xem hệ Arden' }
    },
    {
      id: 'ref-a15', cat: 'gtg', name: 'Bổ đề Bơm (Pumping Lemma)',
      formula: '∃p≥1, ∀w∈L (|w|≥p), ∃xyz=w: |xy|≤p, |y|≥1, ∀i≥0: xy^i z ∈ L',
      desc: 'Chỉ dùng chứng minh KHÔNG chính quy bằng phản chứng. Bẫy: với a^n b^m (n>m) chọn w=a^(p+1)b^p và BƠM XUỐNG i=0!',
      tryAction: { subTab: 'fa-regex', label: 'Thử Pumping Lemma' }
    },
    {
      id: 'ref-a16', cat: 'gtg', name: 'Regular Constraint → ILP (Layered DAG)',
      formula: '∑f_src = 1;  ∑f_in = ∑f_out;  ∑f_sink = 1;  x_{t,a} = ∑f_{t-1,q,a,q\'}',
      desc: 'HK261 Tuần 10: Trải DFA qua T+1 tầng để mã hóa ràng buộc lịch chính quy thành ràng buộc tuyến tính nhị phân.',
      tryAction: { subTab: 'fa-regex', label: 'Xem đồ thị tầng ILP' }
    }
  ];

  const DYNAMICS_ITEMS = [
    {
      id: 'ref-d1', cat: 'disc', name: 'Sai phân tuyến tính 1D & Nghiệm đóng',
      formula: 'a_{n+1} = r a_n + b  ⟹  a* = b/(1-r),  a_n = a* + (a_0 - a*)r^n',
      desc: 'Ổn định ⇔ |r| < 1 (0<r<1 đơn điệu; -1<r<0 dao động tắt dần). Không ổn định ⇔ |r| > 1.',
      tryAction: { subTab: 'discrete-1d', label: 'Mở Sai phân 1D' }
    },
    {
      id: 'ref-d2', cat: 'disc', name: 'Vay trả góp & Tiết kiệm định kỳ',
      formula: 'p = a_0 · i · (1+i)^N / ((1+i)^N - 1)  |  a_N = d((1+i)^N - 1)/i',
      desc: 'Nhớ đổi lãi suất theo đúng kỳ ghép lãi (tháng: i = r_năm/12, quý: r_năm/4). Kỳ trả cuối lẻ = a_k · (1 + i).',
      tryAction: { subTab: 'discrete-1d', label: 'Thử bài toán Vay' }
    },
    {
      id: 'ref-d3', cat: 'disc', name: 'Nồng độ thuốc trong máu (Digoxin)',
      formula: 'a_{n+1} = r a_n + d  ⟹  Đỉnh sau uống a* = d/(1-r), Đáy trước uống = r a*',
      desc: 'Muốn thuốc luôn nằm trong [L_min, L_max]: giải đồng thời r a* ≥ L_min và a* ≤ L_max.',
      tryAction: { subTab: 'discrete-1d', label: 'Thử bài Digoxin' }
    },
    {
      id: 'ref-d4', cat: 'disc', name: 'Kiểm định ổn định Sai phân Phi tuyến & Logistic rời rạc',
      formula: 'a_{n+1} = f(a_n):  |f\'(a*)| < 1 Ổn định;  |f\'(a*)| > 1 Không ổn định',
      desc: 'Với u_{n+1} = u_n + r u_n(1-u_n): f\'(1) = 1 - r ⇒ ổn định khi 0<r<2; r>2 rẽ nhánh chu kỳ 2; r>2.57 Chaos!',
      tryAction: { subTab: 'discrete-1d', label: 'Xem Cobweb & Chaos' }
    },
    {
      id: 'ref-d5', cat: 'disc', name: 'Xích Markov 2 trạng thái (Thuê xe / Canteen / Hàng không)',
      formula: 'p = rời X→Y, q = rời Y→X  ⟹  X* = q/(p+q)·N,  Y* = p/(p+q)·N',
      desc: 'Tổng mỗi cột ma trận chuyển bằng 1. Cân bằng dài hạn không phụ thuộc phân bố ban đầu!',
      tryAction: { subTab: 'discrete-2d', label: 'Mở Lab Markov 2D' }
    },
    {
      id: 'ref-d6', cat: 'disc', name: 'Mô hình Dịch bệnh SIR / SIS Rời rạc',
      formula: 'S_{n+1} = S_n - a S_n I_n;  I_{n+1} = I_n + a S_n I_n - r I_n;  R_{n+1} = R_n + r I_n',
      desc: 'Nếu người khỏi mắc lại (SIS): S_{n+1} = S_n - a S_n I_n + r I_n. Thời gian khỏi T ⇒ r = 1/T.',
      tryAction: { subTab: 'discrete-2d', label: 'Mô phỏng SIR rời rạc' }
    },
    {
      id: 'ref-d7', cat: 'ode', name: 'Malthus, Gấp đôi, Bán rã & Làm nguội Newton',
      formula: 'x(t) = x_0 e^{rt};  T_2 = ln(2)/r;  T(t) = T_env + (T_0 - T_env)e^{-kt}',
      desc: 'Carbon-14: T_{1/2} = 5730 năm. Gấp 3 sau 20 năm ⇒ T_2 = 20·ln(2)/ln(3) ≈ 12.62 năm.',
      tryAction: { subTab: 'ode-1d', label: 'Mở Lab ODE 1D' }
    },
    {
      id: 'ref-d8', cat: 'ode', name: 'Logistic Liên tục & Ngưỡng đánh bắt sụp đổ',
      formula: 'x(t) = K x_0 / (x_0 + (K-x_0)e^{-rt});  x_uốn = K/2;  h_c = rK/4',
      desc: 'Cẩn thận dạng P(2 - P/5000) = 2P(1 - P/10000) ⇒ K = 10000! Đánh bắt h > rK/4 làm tuyệt chủng.',
      tryAction: { subTab: 'ode-1d', label: 'Xem Phase Line' }
    },
    {
      id: 'ref-d9', cat: 'ode', name: 'Ổn định ODE 1D tự trị ẋ = f(x) (Phase Line)',
      formula: 'f(x*) = 0:  f\'(x*) < 0 Ổn định (Sink);  f\'(x*) > 0 KÔĐ (Source)',
      desc: 'Bẫy thi: Liên tục so sánh f\'(x*) với 0, còn Rời rạc so sánh |f\'(a*)| với 1!',
      tryAction: { subTab: 'ode-1d', label: 'Thử Phase Line' }
    },
    {
      id: 'ref-d10', cat: 'ode', name: 'Giải số ODE: Euler, Heun (RK2) & RK4',
      formula: 'Euler: x+hf | Heun: x + (h/2)(k1+k2) | RK4: x + (h/6)(k1+2k2+2k3+k4)',
      desc: 'Sai số toàn cục: Euler O(h), Heun O(h²), RK4 O(h⁴). Sai số địa phương LTE hơn 1 bậc (Euler O(h²)).',
      tryAction: { subTab: 'ode-1d', label: 'So sánh Euler/Heun/RK4' }
    },
    {
      id: 'ref-d11', cat: 'ode2d', name: 'Ma trận Jacobian 2D & Trị riêng qua (τ, Δ)',
      formula: 'τ = tr(J) = f_x + g_y;  Δ = det(J) = f_x g_y - f_y g_x;  λ = (τ ± √(τ²-4Δ))/2',
      desc: 'Δ<0: Yên ngựa; Δ>0 & τ=0: Tâm; Δ>0 & τ<0: Nút/Xoáy ổn định; Δ>0 & τ>0: Nút/Xoáy KÔĐ.',
      tryAction: { subTab: 'ode-2d', label: 'Mở Phase Plane 2D' }
    },
    {
      id: 'ref-d12', cat: 'ode2d', name: 'Lotka–Volterra Thú săn mồi – Con mồi & Nguyên lý Volterra',
      formula: 'ẋ = ax - bxy,  ẏ = -cy + dxy  ⟹  (0,0) Saddle,  (c/d, a/b) Center',
      desc: 'Nullclines: x=0, y=a/b và y=0, x=c/d. Tăng đánh bắt ε ⇒ con mồi (c+ε)/d TĂNG, thú săn mồi (a-ε)/b GIẢM!',
      tryAction: { subTab: 'ode-2d', label: 'Mô phỏng Lotka-Volterra' }
    },
    {
      id: 'ref-d13', cat: 'ode2d', name: 'SIR Liên tục: Tuyến tính hóa, R_0 & Bất biến',
      formula: 'İ ≈ (βN - γ)I;  R_0 = βN/γ > 1 (bùng phát);  R(t) = R(0) + (γ/β)ln(S(0)/S(t))',
      desc: 'Hệ SIR liên tục đạt trạng thái cân bằng khi và chỉ khi I = 0 (không còn ca nhiễm).',
      tryAction: { subTab: 'ode-2d', label: 'Mô phỏng SIR 2D' }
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
