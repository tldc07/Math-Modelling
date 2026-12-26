/* ==========================================================================
   Math Modelling Visual Studio — Theory Handbook, Formulas & 36 Exercise Types
   Covers ALL 9 Modules for CO2011 HK261 Final Exam:
   Part I (Automata & Formal Languages):
     1. regex-lang  2. fa-sim  3. nfa-dfa  4. min-dfa  5. fa-regex
   Part II (Discrete & Continuous Dynamical Systems):
     6. discrete-1d 7. discrete-2d 8. ode-1d 9. ode-2d
   ========================================================================== */

(function (global) {
  'use strict';

  const SECTIONS = {
    /* ======================================================================
       1. NGÔN NGỮ, REGEX & TƯƠNG ĐƯƠNG
       ====================================================================== */
    'regex-lang': {
      title: '1. Ngôn ngữ Hình thức, Biểu thức Chính quy & Tương đương',
      shortLabel: 'Ngôn ngữ & Regex',
      examTopic: 'regex-lang',
      theory: `### 1.1. Bảng chữ cái, Chuỗi và Ngôn ngữ
- **Bảng chữ cái ($\\Sigma$):** Tập hữu hạn, khác rỗng các ký hiệu (VD: $\\Sigma = \\{0, 1\\}$ hoặc $\\{a, b, c\\}$).
- **Chuỗi (String / Word):** Dãy hữu hạn các ký hiệu lấy từ $\\Sigma$. Chuỗi rỗng ký hiệu là $\\varepsilon$ (hoặc $\\lambda$), có độ dài $|\\varepsilon| = 0$.
- **Phép nối chuỗi:** $|u \\cdot v| = |u| + |v|$; phần tử đơn vị là $\\varepsilon$ ($u\\varepsilon = \\varepsilon u = u$).
- **Ngôn ngữ $L$:** Mọi tập con $L \\subseteq \\Sigma^*$. Phân biệt cực kỹ 2 ngôn ngữ rỗng:
  - $\\emptyset = \\{\\}$: **không chứa chuỗi nào** ($|\\emptyset| = 0$).
  - $\\{\\varepsilon\\}$: **chứa đúng 1 chuỗi là chuỗi rỗng** ($|\\{\\varepsilon\\}| = 1$).

### 1.2. Các Phép toán trên Ngôn ngữ
- **Hợp / Giao / Hiệu:** $L_1 \\cup L_2$, $L_1 \\cap L_2$, $L_1 \\setminus L_2$.
- **Phép nối:** $L_1 L_2 = \\{uv \\mid u \\in L_1, v \\in L_2\\}$. (Không giao hoán: $L_1 L_2 \\neq L_2 L_1$, và $L \\cdot \\emptyset = \\emptyset$).
- **Lũy thừa:** $L^0 = \\{\\varepsilon\\}$, $L^n = L^{n-1} L$.
- **Bao đóng Kleene:** $L^* = \\bigcup_{n=0}^{\\infty} L^n$ (luôn chứa $\\varepsilon$, kể cả $\\emptyset^* = \\{\\varepsilon\\}$!).
- **Bao đóng dương:** $L^+ = \\bigcup_{n=1}^{\\infty} L^n = L L^*$.
- **Ngôn ngữ thương phải:** $L_1 / L_2 = \\{x \\in \\Sigma^* \\mid \\exists y \\in L_2: xy \\in L_1\\}$.

### 1.3. Biểu thức Chính quy (Regular Expression) & Định lý Kleene
- **Thứ tự ưu tiên toán tử:** Ngoặc \`(...)\` $\\to$ Sao \`*\` / Cộng \`^+\` $\\to$ Nối (\`.\`) $\\to$ Hợp (\`+\` hoặc \`|\`).
- **Định lý Kleene:** Một ngôn ngữ $L$ là chính quy $\\iff$ tồn tại biểu thức chính quy $r$ sao cho $L = L(r)$ $\\iff$ tồn tại DFA/NFA nhận diện $L$.
- **Tính chất bao hàm quan trọng (Đề HK241 & HK231):**
  - $L_1(L_2 \\cap L_3) \\subseteq L_1 L_2 \\cap L_1 L_3$ (chiều ngược lại **KHÔNG** luôn đúng!).
  - $L_1^* L_2^* \\subseteq (L_1 \\cup L_2)^*$ (dấu bằng không đúng trừ trường hợp đặc biệt).`,
      formulas: `### Bảng Đồng nhất thức Đại số Biểu thức Chính quy
| Quy tắc | Công thức | Lưu ý / Bẫy thi |
|---|---|---|
| Phần tử đơn vị & triệt tiêu | $r + \\emptyset = r$; $r\\varepsilon = \\varepsilon r = r$; $r\\emptyset = \\emptyset r = \\emptyset$ | $\\emptyset^* = \\varepsilon$ (CỰC HAY RA THI!) |
| Tính lũy đẳng & hấp thụ | $r + r = r$; $(r^*)^* = r^*$; $r^* r^* = r^*$ | $\\varepsilon + r^+ = r^*$ |
| Khai triển sao | $r^* = \\varepsilon + r r^* = \\varepsilon + r + r^2 r^*$ | Dùng rút gọn $E_3$ Slide 4.21 |
| Dịch chuyển (Sliding) | $r(sr)^* = (rs)^* r$ | Dùng trong Đề HK241 Câu 17 |
| Hợp trong sao (Denesting) | $(r + s)^* = (r^* s^*)^* = (r^* + s^*)^* = r^*(sr^*)^*$ | Rút gọn $(a + b^*)^* = (a + b)^*$ |
| Luật phân phối | $r(s + t) = rs + rt$; $(s + t)r = sr + tr$ | Không phân phối với giao! |

### Quy tắc kiểm tra tương đương $E_1 \\equiv E_2$
1. Đưa $E_1, E_2$ về hai minDFA đầy đủ $M_1, M_2$ trên cùng bảng chữ cái $\\Sigma$.
2. Xét hiệu đối xứng $(L_1 \\setminus L_2) \\cup (L_2 \\setminus L_1)$:
   - Rỗng $\\implies E_1 \\equiv E_2$.
   - Khác rỗng $\\implies$ tìm bằng BFS chuỗi ngắn nhất $w$ thuộc một ngôn ngữ nhưng không thuộc ngôn ngữ kia (**phản ví dụ**).`,
      exerciseTypes: [
        {
          id: 'rl-t1', name: 'Dạng 1: Kiểm tra chuỗi có thuộc L* hoặc L^k hay không',
          frequency: 'Rất hay ra thi (100% các đề)',
          method: '1. Với $w \\in L^*$: tách $w$ từ trái sang phải (hoặc phải sang trái theo ký tự hiếm như `c`) bằng các từ trong $L$. Lưu ý kiểm tra các nhánh quay lui nếu từ này là tiền tố của từ kia.\n2. Với $w \\in L^k$: đếm **chính xác $k$ mảnh** ghép thành $w$ (không ít hơn, không nhiều hơn $k$!).',
          example: 'Cho $L = \\{a, aab, bbc, ba\\}$. Chuỗi nào sau đây không thuộc $L^4$: `aababbc`, `baaaaab`, `abaaabba`, `abbcaab`?',
          solution: '- `aababbc` = `a · a · ba · bbc` (4 từ ✓)\n- `baaaaab` = `ba · a · a · aab` (4 từ ✓)\n- `abaaabba` = `a · ba · aab · ba` (4 từ ✓)\n- **`abbcaab`**: chỉ tách được duy nhất thành `a · bbc · aab` (3 từ $\\in L^3$, không thể tách thành 4 từ) $\\implies \\notin L^4$!',
          relatedExamIds: ['sl-auto-1', 'mxt-1', 'mxt-2', 'hk192-a15', 'hk171-a10']
        },
        {
          id: 'rl-t2', name: 'Dạng 2: Rút gọn & chứng minh tương đương Regex / Tìm phản ví dụ',
          frequency: 'Rất hay ra thi',
          method: '1. Kiểm tra **chuỗi rỗng $\\varepsilon$** trước (bẫy hay gặp nhất!).\n2. Kiểm tra chuỗi độ dài 1 (`a, b, c`) và tính chẵn/lẻ độ dài.\n3. Kiểm tra ràng buộc thứ tự ký tự (vd chữ `c` có bắt buộc đi sau `a` không?).\n4. Áp dụng bảng đồng nhất thức Kleene: $(r^*s^*)^* = (r+s)^*$, $r(sr)^* = (rs)^*r$.',
          example: 'So sánh $E_1 = ((c+a)^*(b+c))^*$ và $E_2 = (ab+cb+ac+c)^*$.',
          solution: 'Mọi thành phần của $E_2$ đều nằm trong $(c+a)^*(b+c)$ nên $L(E_2) \\subseteq L(E_1)$. Tuy nhiên chuỗi `b` thuộc $L(E_1)$ (lấy $(c+a)^* = \\varepsilon$) nhưng không thuộc $L(E_2) \\implies L(E_1) \\supsetneq L(E_2)$.',
          relatedExamIds: ['sl-auto-2', 'sl-auto-3', 'mxt-11', 'mxt-12', 'mxt-20', 'mxt-27', 'hk182-a1']
        },
        {
          id: 'rl-t3', name: 'Dạng 3: Viết Regex từ mô tả ngôn ngữ (chia hết, chứa/tránh chuỗi con)',
          frequency: 'Hay ra thi',
          method: '- **Số lần ký tự `b` chia hết cho 3** trên $\\{a,b,c\\}$: đừng quên phần đệm $(a+c)^*$ ở cả đầu và cuối $\\implies (a+c)^* (b (a+c)^* b (a+c)^* b (a+c)^*)^*$.\n- **Ít nhất $k$ bit `0`**: $(0+1)^* 0 (0+1)^* \\dots 0 (0+1)^*$ (cẩn thận bẫy `000` liên tiếp!).\n- **Ngoại trừ chuỗi cố định** (như `bb, bbb`): phân hoạch theo độ dài hoặc theo vị trí xuất hiện ký tự `a` đầu tiên.',
          example: 'Viết Regex cho $L = \\{a^n b^m \\mid n + m \\text{ chẵn}\\}$.',
          solution: 'Chia 2 trường hợp cùng chẵn hoặc cùng lẻ: $(aa)^*(bb)^* + a(aa)^*b(bb)^*$.',
          relatedExamIds: ['sl-auto-4', 'mxt-16', 'hk241-a11', 'hk231-a2', 'hk213-a9', 'hk182-a25']
        },
        {
          id: 'rl-t4', name: 'Dạng 4: Ngữ pháp phi ngữ cảnh $G = (V, T, P, S)$ & Ngôn ngữ thương',
          frequency: 'Xuất hiện HK241, HK213',
          method: '- Với ngữ pháp $G$: chạy dẫn xuất $S \\Rightarrow \\dots \\Rightarrow w$ cho 3–4 bước đầu để nhìn ra quy luật đối xứng hoặc quan hệ số mũ.\n- Với ngôn ngữ thương $L_1 / L_2$: viết dạng tổng quát của $xy \\in L_1$ và $y \\in L_2$, rút ra điều kiện của tiền tố $x$.',
          example: 'Cho $P = \\{S \\to xSx, S \\to xyx\\}$. Tìm $L(G)$.',
          solution: 'Áp dụng $S \\to xSx$ $k$ lần rồi kết thúc bằng $xyx$ ta được $x^{k+1} y x^{k+1}$ ($k \\ge 0$) $\\implies L(G) = \\{x^n y x^n \\mid n \\ge 1\\}$.',
          relatedExamIds: ['hk241-a12', 'hk213-a2', 'mxt-24']
        }
      ]
    },

    /* ======================================================================
       2. THỰC THI DFA / ε-NFA & THIẾT KẾ
       ====================================================================== */
    'fa-sim': {
      title: '2. Thực thi DFA / ε-NFA, Truy vết Chuỗi & Thiết kế FA',
      shortLabel: 'Thực thi DFA / ε-NFA',
      examTopic: 'fa-sim',
      theory: `### 2.1. Định nghĩa Hình thức (5-bộ)
- **DFA (Deterministic Finite Automaton):** $M = (Q, \\Sigma, \\delta, q_0, F)$ với hàm chuyển đơn trị $\\delta: Q \\times \\Sigma \\to Q$ (mỗi cặp trạng thái + ký tự đi tới **đúng 1** trạng thái nếu là Complete DFA, hoặc tối đa 1 nếu Partial DFA).
- **NFA / $\\varepsilon$-NFA:** $M = (Q, \\Sigma, \\delta, q_0, F)$ với $\\delta: Q \\times (\\Sigma \\cup \\{\\varepsilon\\}) \\to \\mathcal{P}(Q)$ (có thể có 0, 1 hoặc nhiều đích, có thể có cung rỗng $\\varepsilon$, hoặc nhiều trạng thái khởi đầu).

### 2.2. Cách nhận biết NFA vs DFA trong đề thi HCMUT
Một máy là **NFA** ngay khi có ÍT NHẤT MỘT dấu hiệu sau:
1. Có cung chuyển rỗng ($\\varepsilon$ hoặc $\\lambda$).
2. Tại 1 trạng thái và 1 ký tự có **$\\ge 2$ cung ra** khác đích.
3. Có **$> 1$ trạng thái khởi đầu**.
*(Lưu ý bẫy HK241 Câu 5: Một DFA có nút chết/trap state không thoát ra được **VẪN LÀ DFA hoàn toàn hợp lệ**!)*

### 2.3. Chấp nhận chuỗi & Mở rộng hàm chuyển $\\hat{\\delta}$
- Với DFA: $w \\in L(M) \\iff \\hat{\\delta}(q_0, w) \\in F$.
- Với $\\varepsilon$-NFA: khởi đầu từ $S_0 = \\varepsilon\\text{-closure}(\\{q_0\\})$; mỗi bước đọc ký tự $a$: $S_{i+1} = \\varepsilon\\text{-closure}(\\text{move}(S_i, a))$. Chấp nhận $\\iff S_{|w|} \\cap F \\neq \\emptyset$.`,
      formulas: `### Công thức Truy vết $\\varepsilon$-NFA
$$S_0 = \\varepsilon\\text{-closure}(Q_0), \\qquad S_{k+1} = \\varepsilon\\text{-closure}\\!\\left(\\bigcup_{q \\in S_k} \\delta(q, w_{k+1})\\right)$$
$$w \\in L(M) \\iff S_{|w|} \\cap F \\neq \\emptyset$$

### Thiết kế DFA nhanh theo Mẫu chuẩn
| Yêu cầu ngôn ngữ | Trạng thái cần ghi nhớ | Số trạng thái min |
|---|---|---|
| Chứa chuỗi con độ dài $k$ (KMP) | Độ dài tiền tố dài nhất đang khớp ($0..k$) | $k + 1$ |
| Số lần ký tự $a$ chia hết cho $m$ | Số dư $n_a \\bmod m \\in \\{0..m-1\\}$ | $m$ |
| Số lần ký tự $a$ bằng đúng $k$ | Đếm $0, 1, \\dots, k$ + 1 nút chết ($>k$) | $k + 2$ |
| Số nhị phân chia hết cho $m$ (có $\\varepsilon$) | Số dư $r \\in \\{0..m-1\\}$, $\\delta(r,b)=(2r+b)\\bmod m$ | $m$ ($m+1$ nếu $w \\in \\{0,1\\}^+$) |`,
      exerciseTypes: [
        {
          id: 'fs-t1', name: 'Dạng 1: Truy vết chuỗi hợp lệ / không hợp lệ trên DFA và NFA',
          frequency: 'Rất hay ra thi',
          method: '1. Nếu là DFA: đi theo 1 đường duy nhất từ $q_0$.\n2. Nếu là NFA: **phải theo dõi TẬP các trạng thái đang hoạt động** $S_k$ sau mỗi ký tự — chỉ cần có ít nhất 1 nhánh kết thúc trong $F$ là chuỗi được chấp nhận!',
          example: 'Truy vết `aabb` và `aabba` trên NFA Rev 1712 ($q_0=0, F=\\{1,2\\}$).',
          solution: '- `aabb`: `{0} --a--> {0} --a--> {0} --b--> {1} --b--> {2}` $\\cap F = \\{2\\} \\neq \\emptyset \\implies$ **Hợp lệ**.\n- `aabba`: tiếp từ `{2}` đọc `a` sang `{3}` $\\notin F \\implies$ **Không hợp lệ**.',
          relatedExamIds: ['sl-auto-5', 'mxt-3', 'hk241-a9']
        },
        {
          id: 'fs-t2', name: 'Dạng 2: Đọc hình DFA/NFA suy ra mô tả ngôn ngữ $L(M)$',
          frequency: 'Rất hay ra thi',
          method: '1. Xác định ý nghĩa bất biến của từng trạng thái (VD: `q0` = 0 chữ 2, `q1` = 1 chữ 2, `q2` = 2 chữ 2, `q3` = $\\ge 3$ chữ 2).\n2. Kiểm tra riêng các chuỗi biên: $\\varepsilon$, chuỗi độ dài 1, chuỗi dẫn vào trap state.',
          example: 'Đọc DFA 6 trạng thái của HK241 Câu 5 (`q0--0-->q1`, `q1--0-->q3--0-->q4--0-->q5`).',
          solution: 'Bắt đầu bằng `0` (tránh trap `q2`), sau đó phải vượt qua cặp `00` (`q1→q3→q4`), và kết thúc bằng `0` (`q4→q5`) $\\implies L = \\{0 w_1 00 w_2 0\\}$.',
          relatedExamIds: ['hk241-a5', 'hk231-a11', 'hk201-a15']
        },
        {
          id: 'fs-t3', name: 'Dạng 3: Điền ô trống bảng chuyển DFA & Đếm chuỗi thỏa DFA',
          frequency: 'Hay ra thi (HK213, HK201)',
          method: '1. Điền bảng chuyển: xác định rõ hậu tố/tiền tố mỗi trạng thái đại diện (như KMP).\n2. Đếm chuỗi độ dài cố định: dùng nguyên lý bù trừ hoặc quy hoạch động theo số trạng thái.',
          example: 'Đếm số chuỗi 7-bit dạng `1 _ _ 1 _ _ 1` chứa chuỗi con `001` (HK201 Q13).',
          solution: '`001` ở vị trí 2-4 có 4 chuỗi, ở vị trí 5-7 có 4 chuỗi, giao nhau `1001001` có 1 chuỗi $\\implies 4 + 4 - 1 = 7$.',
          relatedExamIds: ['hk213-a3', 'hk201-a13', 'hk191-a17']
        },
        {
          id: 'fs-t4', name: 'Dạng 4: Mô hình hóa hệ thống thực tế (Parity, TCP/IP, Honda Lead)',
          frequency: 'Slide 4.63–4.65 & HK191',
          method: 'Liệt kê hữu hạn các chế độ (states) và tập sự kiện điều khiển ($\\Sigma$), sau đó vẽ cung chuyển cho từng cặp `(mode, event)`.',
          example: 'Mô hình hóa bảng điều khiển 1 nút nhấn với 5 thông số hiển thị.',
          solution: 'Dùng DFA 5 trạng thái (`Fuel, Speed, Trip, Date, Time`) với $\\Sigma = \\{\\text{click}, \\text{hold}\\}$.',
          relatedExamIds: ['hk191-a17']
        }
      ]
    },

    /* ======================================================================
       3. CHUYỂN ĐỔI NFA -> DFA (SUBSET CONSTRUCTION)
       ====================================================================== */
    'nfa-dfa': {
      title: '3. Chuyển đổi NFA / ε-NFA sang DFA (Thuật toán Tập con)',
      shortLabel: 'NFA → DFA (Determinisation)',
      examTopic: 'nfa-dfa',
      theory: `### 3.1. Thuật toán Đơn định hóa (Subset Construction / Algorithm 2.1)
Mọi $\\varepsilon$-NFA $N = (Q_N, \\Sigma, \\delta_N, Q_0, F_N)$ đều có một DFA tương đương $D = (Q_D, \\Sigma, \\delta_D, S_0, F_D)$:
1. **Bước khởi tạo:** Tính trạng thái đầu $S_0 = \\varepsilon\\text{-closure}(Q_0)$ và đưa $S_0$ vào hàng đợi chưa duyệt.
2. **Vòng lặp mở rộng:** Lấy tập $S$ từ hàng đợi. Với mỗi ký tự $a \\in \\Sigma$:
   - Tính $\\text{move}(S, a) = \\bigcup_{q \\in S} \\delta_N(q, a)$.
   - Tính $T = \\varepsilon\\text{-closure}(\\text{move}(S, a))$.
   - Ghi cung $\\delta_D(S, a) = T$. Nếu $T$ chưa có trong $Q_D$, thêm $T$ vào hàng đợi.
3. **Tập trạng thái kết thúc:** $F_D = \\{S \\in Q_D \\mid S \\cap F_N \\neq \\emptyset\\}$.

### 3.2. Hai Lưu ý Sống còn Khi Đi Thi HCMUT
- **Cận trên số trạng thái:** NFA có $N$ trạng thái $\\implies$ DFA tương đương có tối đa **$2^N$** trạng thái (không phải $N^2$, không phải $N!$).
- **Trạng thái chết $\\emptyset$ (Complete vs Partial DFA):**
  - Nếu có cặp $(S, a)$ có $\\text{move}(S, a) = \\emptyset$, bảng đầy đủ sẽ sinh thêm 1 trạng thái chết $\\emptyset$ tự lặp trên mọi $a \\in \\Sigma$.
  - Khi đếm số trạng thái trong bài trắc nghiệm, luôn kiểm tra cả 2 số: có tính $\\emptyset$ và không tính $\\emptyset$!
- **Bẫy phần bù NFA:** Muốn lấy ngôn ngữ bù $\\overline{L(N)}$ của NFA $N$, **BẮT BUỘC phải chuyển $N \\to$ Complete DFA trước**, rồi mới đảo $F_D \\to Q_D \\setminus F_D$!`,
      formulas: `### Công thức Chuyển đổi Tập con
$$S_0 = \\varepsilon\\text{-closure}(Q_0)$$
$$\\delta_D(S, a) = \\varepsilon\\text{-closure}\\!\\left(\\bigcup_{q \\in S} \\delta_N(q, a)\\right)$$
$$F_D = \\{S \\in Q_D \\mid S \\cap F_N \\neq \\emptyset\\}, \\qquad |Q_D| \\le 2^{|Q_N|}$$`,
      exerciseTypes: [
        {
          id: 'nd-t1', name: 'Dạng 1: Lập bảng Subset Construction cho NFA không có ε',
          frequency: 'Cực kỳ hay ra thi',
          method: '1. Kẻ bảng gồm cột `State DFA` và các cột ký tự $a, b, c \\in \\Sigma$.\n2. Hàng đầu tiên là `{q0}`.\n3. Mỗi khi xuất hiện tập con mới chưa có ở cột trái, chép nó xuống hàng dưới để duyệt tiếp đến khi đóng kín.',
          example: 'Chuyển NFA Slide 4.45 ($0 \\xrightarrow{b} 0,3; 0 \\xrightarrow{a} 1; 1 \\xrightarrow{c} 2; 3 \\xrightarrow{b} 3; 3 \\xrightarrow{a} 2$) sang DFA.',
          solution: 'Các tập con hữu ích: `{0}`, `{1}`, `{0,3}`, `{2}` (acc), `{1,2}` (acc) $\\implies$ 5 trạng thái (6 nếu thêm $\\emptyset$).',
          relatedExamIds: ['sl-auto-6', 'mxt-8', 'hk182-a18']
        },
        {
          id: 'nd-t2', name: 'Dạng 2: Chuyển ε-NFA (có cung rỗng ε / λ) sang DFA',
          frequency: 'Hay ra thi (Slide 4.44, Practice 2.8A)',
          method: '1. Tính trước bảng $\\varepsilon\\text{-closure}(q)$ cho từng trạng thái đơn lẻ $q \\in Q_N$.\n2. KHÔNG BAO GIỜ quên lấy $\\varepsilon$-closure ngay ở trạng thái khởi đầu $S_0 = \\varepsilon\\text{-closure}(q_0)$ và sau MỖI phép `move`!',
          example: 'Slide 4.44 NFA 1: `0 --a,ε--> 1`, `0 --b,c--> 0`, `1 --b,c--> 1`, `1 --a--> 0`.',
          solution: '$\\varepsilon\\text{-closure}(0) = \\{0, 1\\}$ (chứa trạng thái chấp nhận 1!). Mọi ký tự `a, b, c` từ `{0, 1}` đều quay lại `{0, 1}` $\\implies$ DFA chỉ có 1 trạng thái chấp nhận $\\Sigma^*$.',
          relatedExamIds: ['sl-auto-13']
        },
        {
          id: 'nd-t3', name: 'Dạng 3: Đếm số trạng thái DFA đơn định hóa (bài 8 câu liên tiếp)',
          frequency: 'Rất hay ra thi (Rev 1712, HK182, HK191)',
          method: 'Chạy từng tập con cẩn thận, đánh dấu `*` cho các tập chứa trạng thái kết thúc, ghi rõ cả số trạng thái có $\\emptyset$ và không có $\\emptyset$.',
          example: 'Đề HK182 Câu 18: NFA 4 trạng thái A,B,C,D có bao nhiêu trạng thái DFA?',
          solution: 'Sinh được 7 tập con khác rỗng (`{A}, {A,B}, {A,B,D}, {C}, {A,C}, {D}, {B}`) và 1 tập rỗng $\\emptyset$ (đáp án đề 1811: 7).',
          relatedExamIds: ['mxt-8', 'hk182-a18', 'mxt-19']
        },
        {
          id: 'nd-t4', name: 'Dạng 4: Tính phần bù của NFA (Tránh bẫy đảo trực tiếp $F$)',
          frequency: 'Hay ra thi (HK201 Q14, Rev MXT Q22/25)',
          method: 'Bắt buộc qua 3 bước: (1) NFA $\\to$ DFA; (2) Hoàn thiện DFA bằng trap state $\\emptyset$ nếu thiếu cung; (3) Đảo trạng thái chấp nhận $F_D \\to Q_D \\setminus F_D$.',
          example: 'Giải thích vì sao đảo trực tiếp $F$ trên NFA không cho ra $\\Sigma^* \\setminus L$.',
          solution: 'Vì một chuỗi có thể đồng thời có nhánh kết thúc ở trạng thái thuộc $F$ VÀ nhánh kết thúc ở trạng thái thuộc $Q \\setminus F$ nên chuỗi đó được CẢ hai NFA chấp nhận!',
          relatedExamIds: ['hk201-a14']
        }
      ]
    },

    /* ======================================================================
       4. TỐI TIỂU HÓA DFA & PHÉP TOÁN (minDFA & PRODUCT)
       ====================================================================== */
    'min-dfa': {
      title: '4. Tối tiểu hóa DFA (Bảng cl_k) & Phép toán Tích Automaton',
      shortLabel: 'Tối tiểu hóa DFA & Tích',
      examTopic: 'min-dfa',
      theory: `### 4.1. Thuật toán Tối tiểu hóa DFA Chuẩn HCMUT (Partition Refinement \`cl_k\`)
Trước khi tối tiểu hóa, **BẮT BUỘC** đảm bảo 2 điều kiện tiền đề:
1. Automaton phải là **DFA đầy đủ (Complete DFA)** (nếu là NFA phải đơn định hóa trước; nếu thiếu cung phải thêm trap state $\\emptyset$).
2. **Loại bỏ mọi trạng thái không đến được (Unreachable States)** tính từ $q_0$ bằng BFS/DFS!

**Các bước lập bảng \`cl_k\` (chuẩn \`mhh-exam-notes.docx\` & Slide 4.55):**
- **Vòng 0 (\`cl_0\`):** Gán số lớp \`1\` cho mọi trạng thái không kết thúc ($Q \\setminus F$) và \`2\` cho mọi trạng thái kết thúc ($F$).
- **Vòng $k$:** Với mỗi trạng thái $s$, ghi bộ chữ ký $(cl_{k-1}(s), \\, cl_{k-1}(\\delta(s, a)), \\, cl_{k-1}(\\delta(s, b)), \\dots)$.
  - Hai trạng thái có bộ chữ ký **giống hệt nhau** $\\implies$ đánh cùng số lớp mới trong \`cl_k\`.
  - Khác nhau $\\implies$ đánh số lớp mới khác nhau.
- **Điều kiện dừng:** Dừng ngay khi số lớp của \`cl_k\` bằng số lớp của \`cl_{k-1}\` (phân hoạch không tách thêm). Mỗi lớp tương đương trở thành **1 trạng thái** của minDFA!

### 4.2. Phép toán Đóng & Tích Automaton (Product Construction)
Cho hai Complete DFA $M_1 = (Q_1, \\Sigma, \\delta_1, q_{01}, F_1)$ và $M_2 = (Q_2, \\Sigma, \\delta_2, q_{02}, F_2)$.
Xây dựng DFA tích trên $Q_1 \\times Q_2$ với $\\delta((p, q), a) = (\\delta_1(p, a), \\delta_2(q, a))$:
- **Giao ($L_1 \\cap L_2$):** $F = F_1 \\times F_2$ (cả hai cùng chấp nhận).
- **Hợp ($L_1 \\cup L_2$):** $F = (F_1 \\times Q_2) \\cup (Q_1 \\times F_2)$ (ít nhất một máy chấp nhận).
- **Hiệu ($L_1 \\setminus L_2$):** $F = F_1 \\times (Q_2 \\setminus F_2)$ (máy 1 nhận, máy 2 từ chối).
- **Hiệu đối xứng ($L_1 \\triangle L_2$):** $F = \\{(p,q) \\mid (p \\in F_1) \\neq (q \\in F_2)\\}$ — dùng để kiểm tra **$L_1 = L_2 \\iff L_1 \\triangle L_2 = \\emptyset$**!`,
      formulas: `### Bảng Phân lớp Myhill–Nerode
$$p \\equiv_0 q \\iff (p \\in F \\iff q \\in F)$$
$$p \\equiv_{k} q \\iff p \\equiv_{k-1} q \\;\\land\\; \\forall a \\in \\Sigma,\\; \\delta(p, a) \\equiv_{k-1} \\delta(q, a)$$

### Định lý Tính duy nhất & Các công thức đếm nhanh
- **Myhill–Nerode:** Số trạng thái của minDFA bằng đúng số lớp tương đương của quan hệ bất biến phải $\\equiv_L$.
- **Bù của minDFA:** Nếu $M$ là minDFA đầy đủ của $L$, đảo $F \\to Q \\setminus F$ vẫn là **minDFA** của $\\overline{L}$.
- **Frobenius Coin $(a, b)$ cho $(1^a + 1^b)^*$ ($\\gcd(a,b)=1$):** Độ dài lớn nhất không ghép được là $g = ab - a - b \\implies$ minDFA có $g + 2 = ab - a - b + 2$ trạng thái! (VD: $(111+11111)^* \\implies 3\\cdot 5 - 3 - 5 + 2 = \\mathbf{9}$ trạng thái!).`,
      exerciseTypes: [
        {
          id: 'md-t1', name: 'Dạng 1: Tối tiểu hóa DFA nhiều trạng thái (6–10 trạng thái) bằng bảng cl_k',
          frequency: 'Cực kỳ hay ra thi (Slide 4.55, HK241, HK231, HK192)',
          method: '1. Kiểm tra tính đến được từ $q_0$.\n2. Lập bảng `cl_0`, tính cột `cl_0(s,a)`, `cl_0(s,b)`.\n3. Gán mã lớp `cl_1`, lặp lại cho đến khi `cl_k = cl_{k-1}`.',
          example: 'Tối tiểu hóa DFA 9 trạng thái Slide 4.55 ($F = \\{1, 6\\}$).',
          solution: 'Sau 2 vòng phân hoạch, 9 trạng thái gộp về đúng **4 lớp**: `{0,5,8}`, `{1,6}`, `{2,4}`, `{3,7}`.',
          relatedExamIds: ['sl-auto-7', 'hk231-a19', 'hk192-a11', 'hk192-a17']
        },
        {
          id: 'md-t2', name: 'Dạng 2: Đếm số trạng thái minDFA từ mô tả ngôn ngữ (Frobenius, mod, chuỗi con)',
          frequency: 'Rất hay ra thi (HK231, HK213, HK192)',
          method: 'Dùng Định lý Myhill–Nerode: tìm tập lớn nhất các chuỗi tiền tố $w_1, \\dots, w_k$ sao cho mọi cặp $(w_i, w_j)$ đều có hậu tố phân biệt $z$ ($w_i z \\in L$ còn $w_j z \\notin L$).',
          example: 'Tìm số trạng thái tối thiểu cho $L = \\{a^{nk} \\mid k \\in \\mathbb{Z}^+\\}$ và $L = (111 + 11111)^*$.',
          solution: '- $\\{a^{nk} \\mid k \\ge 1\\}$: cần **$n + 1$** trạng thái (vì $\\varepsilon \\notin L$ nên tách riêng $q_0$).\n- $(111 + 11111)^*$: $g(3,5) = 7 \\implies 7 + 2 = \\mathbf{9}$ trạng thái.',
          relatedExamIds: ['hk213-a11', 'hk192-a7', 'hk231-a6', 'hk231-a13', 'mxt-28']
        },
        {
          id: 'md-t3', name: 'Dạng 3: Dựng Product Automaton ($L_1 \\cup L_2, L_1 \\cap L_2, L_1 \\setminus L_2$)',
          frequency: 'Hay ra thi (Slide 4.62, HK241, HK201)',
          method: '1. Chuyển $L_1, L_2$ về 2 Complete DFA $M_1, M_2$.\n2. BFS từ cặp $(q_{01}, q_{02})$ theo từng ký tự $a \\in \\Sigma$.\n3. Đánh dấu tập chấp nhận theo đúng phép toán ($\\cup, \\cap, \\setminus$), rồi tối tiểu hóa.',
          example: 'HK201 Q23: $L_1$ = số bit `0` chẵn, $L_2$ = số bit `1` lẻ. Số trạng thái kết thúc của $L_1 \\cup L_2$?',
          solution: '4 cặp `(E0,E1), (E0,O1), (O0,O1), (O0,E1)` trong đó 3 cặp đầu thỏa $L_1 \\cup L_2$ và cả 4 trạng thái đều không gộp được $\\implies$ **3 trạng thái kết thúc**.',
          relatedExamIds: ['sl-auto-12', 'hk201-a23']
        },
        {
          id: 'md-t4', name: 'Dạng 4: Kiểm tra 2 DFA tương đương nhau (Slide 4.60, 4.61)',
          frequency: 'Hay ra thi',
          method: 'Cách nhanh nhất khi làm trắc nghiệm: (1) Tối tiểu hóa cả hai DFA rồi đối chiếu đẳng cấu; hoặc (2) Thử nhanh các chuỗi ngắn độ dài 0, 1, 2, 3 để săn phản ví dụ.',
          example: 'So sánh 2 DFA Slide 4.61 ($M_1$ 3 trạng thái và $M_2$ 4 trạng thái).',
          solution: 'Trong $M_2$, `p1` và `p3` đều không chấp nhận và cùng chuyển `a→p2, b→p0` nên `p1 ≡ p3`. Gộp lại ra đúng $M_1 \\implies$ **Tương đương**!',
          relatedExamIds: ['sl-auto-14', 'mxt-14', 'hk231-a18']
        }
      ]
    },

    /* ======================================================================
       5. FA -> REGEX (GTG), PUMPING LEMMA & REGULAR -> ILP
       ====================================================================== */
    'fa-regex': {
      title: '5. FA → Regex (Khử Trạng thái GTG), Pumping Lemma & Regular → ILP',
      shortLabel: 'FA→Regex, Pumping & ILP',
      examTopic: 'fa-regex',
      theory: `### 5.1. Phương pháp Khử Trạng thái (State Elimination / GTG)
Để tìm biểu thức chính quy từ một FA bất kỳ:
1. **Quy tắc 1 (Chuẩn hóa trạng thái đầu):** Nếu trạng thái đầu $q_0$ có **cung đi vào** (hoặc có nhiều trạng thái đầu), thêm trạng thái đầu mới $q_s$ và nối $q_s \\xrightarrow{\\varepsilon} q_0$.
2. **Quy tắc 2 (Chuẩn hóa trạng thái kết thúc):** Nếu có **$> 1$ trạng thái kết thúc** hoặc trạng thái kết thúc có **cung đi ra**, thêm trạng thái kết thúc duy nhất $q_f$ và nối mọi $q \\in F \\xrightarrow{\\varepsilon} q_f$.
3. **Khử lần lượt từng trạng thái trung gian $k \\notin \\{q_s, q_f\\}$:** Với mọi cặp $(i, j)$ có cung $i \\to k$ và $k \\to j$, cập nhật cạnh $i \\to j$:
   $$R'_{ij} = R_{ij} + R_{ik} \\cdot (R_{kk})^* \\cdot R_{kj}$$
4. Khi chỉ còn đúng 2 nút $q_s$ và $q_f$, nhãn trên cung $q_s \\to q_f$ chính là **biểu thức chính quy cần tìm**!

### 5.2. Bổ đề Arden (Arden's Lemma)
Nếu $\\varepsilon \\notin L(P)$, phương trình ngôn ngữ $X = Q + X P$ (hoặc $X = P X + Q$) có nghiệm **duy nhất**:
$$X = Q P^* \\quad (\\text{hoặc } X = P^* Q)$$

### 5.3. Bổ đề Bơm (Pumping Lemma — HK261 Tuần 9)
Nếu $L$ là ngôn ngữ **chính quy**, tồn tại hằng số bơm $p \\ge 1$ sao cho mọi chuỗi $w \\in L$ có $|w| \\ge p$ đều phân tích được thành $w = xyz$ thỏa mãn đồng thời 3 điều kiện:
1. $|xy| \\le p$,
2. $|y| \\ge 1$ ($y \\neq \\varepsilon$),
3. $\\forall i \\ge 0: x y^i z \\in L$.

**Quy trình chứng minh $L$ KHÔNG chính quy (Phản chứng — Trò chơi Đối kháng):**
- Giả sử $L$ chính quy $\\implies$ đối thủ chọn một hằng số $p \\ge 1$ bất kỳ.
- Ta chọn một chuỗi $w \\in L$ phụ thuộc $p$ sao cho $|w| \\ge p$ (VD: $w = a^p b^p$).
- Đối thủ tách $w = xyz$ thỏa $|xy| \\le p, |y| \\ge 1$.
- Ta chỉ ra **một giá trị $i \\in \\{0, 2, \\dots\\}$** khiến $xy^i z \\notin L$ $\\implies$ Mâu thuẫn!

### 5.4. Chuyển Ràng buộc Chính quy sang ILP (HK261 Tuần 10)
Cho DFA $M = (Q, \\Sigma, \\delta, q_0, F)$ và độ dài lịch $T$ (VD: lịch phân công giám thị):
- Trải DFA thành đồ thị phân tầng (Layered DAG) gồm $T + 1$ tầng $(t, q)$ với $t = 0..T$.
- Biến luồng cung nhị phân $f_{t, q, a, q'} \\in \\{0, 1\\}$ biểu thị ở bước $t$ máy đi từ $q$ sang $q'$ bằng ký tự $a$.
- Ràng buộc bảo toàn luồng (flow conservation) + liên kết biến quyết định $x_{t, a} = \\sum_{(q, q')} f_{t-1, q, a, q'}$ đảm bảo chuỗi nghiệm $(x_1, \\dots, x_T)$ thuộc $L(M)$!`,
      formulas: `### Công thức Khử Trạng thái & GTG 2 Nút
$$R'_{ij} = R_{ij} + R_{ik}(R_{kk})^* R_{kj}$$
- **GTG 2 nút đầy đủ** ($q_i \\xrightarrow{r_1} q_i, q_i \\xrightarrow{r_2} q_j, q_j \\xrightarrow{r_3} q_i, q_j \\xrightarrow{r_4} q_j$):
  $$R = r_1^* r_2 (r_3 r_1^* r_2 + r_4)^*$$

### Các Ngôn ngữ KHÔNG chính quy Kinh điển
| Ngôn ngữ | Chuỗi chọn $w$ | Giá trị bơm $i$ phá vỡ |
|---|---|---|
| $\\{a^n b^n \\mid n \\ge 0\\}$ | $w = a^p b^p$ | $i = 0$ hoặc $i = 2$ |
| $\\{a^n b^m \\mid n > m\\}$ | $w = a^{p+1} b^p$ | **BẮT BUỘC $i = 0$** ($i = 2$ vẫn thuộc $L$!) |
| $\\{w w^R \\mid w \\in \\{a,b\\}^*\\}$ | $w = a^p b b a^p$ | $i = 0$ hoặc $i = 2$ |
| $\\{a^{n^2} \\mid n \\ge 1\\}$ | $w = a^{p^2}$ | $i = 2$ ($p^2 < |xy^2z| < (p+1)^2$) |
| $\\{a^n \\mid n \\text{ nguyên tố}\\}$ | $w = a^q$ ($q \\ge p$ ng.tố) | $i = q + 1$ ($|xy^{q+1}z| = q(1 + |y|)$ hợp số!) |`,
      exerciseTypes: [
        {
          id: 'fr-t1', name: 'Dạng 1: Chuyển FA (DFA/NFA) sang Regex bằng Khử Trạng thái GTG',
          frequency: 'Cực kỳ hay ra thi (Slide 4.25–4.26, HK241 Q18, HK213 Q10)',
          method: '1. Kiểm tra Rule 1 (cung vào ở $q_0$?) và Rule 2 (cung ra ở $F$ hoặc $|F|>1$?).\n2. Ưu tiên khử trạng thái có ít cung vào/ra nhất trước để biểu thức gọn.\n3. Kiểm chứng đáp án bằng thử 2–3 chuỗi ngắn.',
          example: 'Tìm biểu thức chính quy cho DFA 6 trạng thái HK241 Câu 18.',
          solution: 'Bỏ nút chết `q2`, khử `q3` và `q4`, thu được $01^*0(11^*0)^* 01^*0(0+11^*0)^*$.',
          relatedExamIds: ['sl-auto-9', 'hk241-a18', 'hk192-a6', 'hk201-a25']
        },
        {
          id: 'fr-t2', name: 'Dạng 2: Nhận diện nhanh Ngôn ngữ Chính quy vs Không chính quy',
          frequency: 'Rất hay ra thi (HK201 Q20–21, HK192 Q18)',
          method: '- **Chính quy** nếu chỉ cần **bộ nhớ hữu hạn**: đếm modulo $m$, so sánh số lượng $\\le$ hằng số cố định $C$, mọi tập hữu hạn, chuỗi con cố định.\n- **KHÔNG chính quy** nếu cần đếm/so sánh **vô hạn không bị chặn**: $a^n b^n$, $n_a = n_b$, $ww$, $ww^R$, $n$ nguyên tố, $n^2$.',
          example: 'HK201 Q21: Tại sao $\\{s \\mid n_0(s) \\text{ là số nguyên tố 3 chữ số}\\}$ lại CHÍNH QUY?',
          solution: 'Vì số nguyên tố có đúng 3 chữ số chỉ có **hữu hạn** số (từ 101 đến 997), mỗi số tương ứng một biểu thức chính quy, mà hợp hữu hạn ngôn ngữ chính quy luôn chính quy!',
          relatedExamIds: ['hk201-a20', 'hk201-a21', 'hk192-a18']
        },
        {
          id: 'fr-t3', name: 'Dạng 3: Chứng minh không chính quy bằng Pumping Lemma',
          frequency: 'Trọng tâm HK261 (Tuần 9)',
          method: 'Ghi nhớ 3 bẫy hay mất điểm: (1) Không được tự chọn giá trị cụ thể của $p$; (2) Không được chọn cách tách $xyz$ (đối thủ chọn!); (3) Với $a^n b^m (n > m)$ phải chọn $i = 0$ chứ không phải $i = 2$.',
          example: 'Chứng minh $L = \\{a^n b^m \\mid n > m\\}$ không chính quy.',
          solution: 'Chọn $w = a^{p+1}b^p \\in L$. Do $|xy| \\le p, |y| \\ge 1$, $y = a^k$ ($k \\ge 1$). Bơm xuống $i = 0$ được $xy^0z = a^{p+1-k}b^p$ có $p+1-k \\le p \\implies \\notin L$.',
          relatedExamIds: ['sl-auto-10']
        },
        {
          id: 'fr-t4', name: 'Dạng 4: Mã hóa ràng buộc chính quy (DFA) thành mô hình ILP',
          frequency: 'Trọng tâm HK261 (Tuần 10 & Assignment M3)',
          method: 'Trải DFA qua $T$ bước thời gian, cắt tỉa các nút không đến được $F$ ở tầng $T$, viết ràng buộc nguồn $= 1$, bảo toàn luồng tại tầng trung gian, đích $= 1$, và $x_{t,a} = \\sum f_{t-1, q, a, q\'}$.',
          example: 'Mã hóa ràng buộc "không gác thi 3 ca liên tiếp" (`0` = nghỉ, `1` = gác, tránh `111`) trong $T = 4$ ca.',
          solution: 'DFA tối tiểu có 3 trạng thái sống (`q0, q1, q2` = số ca `1` liên tiếp hiện tại), trải 5 tầng $t = 0..4$, mỗi tầng chỉ giữ cung tránh vào `q3` (cấm `111`).',
          relatedExamIds: ['sl-auto-11']
        }
      ]
    },

    /* ======================================================================
       6. SAI PHÂN 1D, CÂN BẰNG & COBWEB
       ====================================================================== */
    'discrete-1d': {
      title: '6. Hệ Động lực Rời rạc 1D: Phương trình Sai phân, Cân bằng & Cobweb',
      shortLabel: 'Sai phân 1D & Cobweb',
      examTopic: 'discrete-1d',
      theory: `### 6.1. Phương trình Sai phân Tuyến tính Bậc 1: $a_{n+1} = r a_n + b$
- **Điểm cân bằng (Equilibrium / Fixed point):** Giá trị $a^*$ sao cho $a^* = r a^* + b$.
  - Khi $r \\neq 1$: $a^* = \\frac{b}{1 - r}$ (duy nhất).
  - Công thức nghiệm đóng: $a_n = a^* + (a_0 - a^*) r^n = r^n a_0 + b \\frac{1 - r^n}{1 - r}$.
- **Tiêu chuẩn ổn định tuyến tính:**
  - $|r| < 1$: **Ổn định** ($a_n \\to a^*$ với mọi $a_0$). Trong đó $0 < r < 1$: đơn điệu; $-1 < r < 0$: dao động tắt dần.
  - $|r| > 1$: **Không ổn định** (phân kỳ nếu $a_0 \\neq a^*$).
  - $r = -1$: dao động tuần hoàn chu kỳ 2.

### 6.2. Phương trình Phi tuyến $a_{n+1} = f(a_n)$ & Kiểm định Tuyến tính hóa
- **Điểm cân bằng:** Nghiệm của $f(a^*) = a^*$ (giao của đường cong $y = f(x)$ và đường chéo $y = x$).
- **Kiểm định ổn định bằng đạo hàm $f'(a^*)$ (CỰC QUAN TRỌNG — KHÁC HẲN ODE!):**
  - $|f'(a^*)| < 1$: **Ổn định cục bộ** ($0 < f' < 1$: bậc thang Cobweb; $-1 < f' < 0$: xoáy ốc Cobweb).
  - $|f'(a^*)| > 1$: **Không ổn định**.
  - $|f'(a^*)| = 1$: Không kết luận được (điểm rẽ nhánh / bifurcation).

### 6.3. Phương trình Logistic Rời rạc & Hỗn loạn (Chaos)
Dạng chuẩn hóa trong bài giảng HK261: $u_{n+1} = u_n + r u_n(1 - u_n)$ với $u^* = 0$ ($f'(0) = 1+r > 1$, không ổn định) và $u^* = 1$ ($f'(1) = 1 - r$):
- $0 < r < 1$: hội tụ đơn điệu về $1$.
- $1 < r < 2$: hội tụ dao động tắt dần về $1$.
- $2 < r < \\sqrt{6} \\approx 2.449$: xuất hiện **chu kỳ 2 (2-cycle)**.
- $r > 2.57$: bước vào vùng **Hỗn loạn (Chaos)** — nhạy cảm cực độ với điều kiện ban đầu!`,
      formulas: `### Công thức Giải nhanh Bài toán Tài chính & Y sinh
| Bài toán | Phương trình | Công thức giải nhanh |
|---|---|---|
| Trả góp vay vốn ($a_0, r=1+i, -p$) | $a_{n+1} = (1+i)a_n - p$ | $p = \\frac{a_0 \\cdot i \\cdot (1+i)^N}{(1+i)^N - 1}$ (hết nợ sau $N$ kỳ) |
| Tiết kiệm định kỳ ($a_0 = 0, +d$) | $a_{n+1} = (1+i)a_n + d$ | $a_N = d \\cdot \\frac{(1+i)^N - 1}{i}$ |
| Dùng thuốc (đào thải $1-r$, liều $d$) | $a_{n+1} = r a_n + d$ | Đỉnh sau uống: $a^* = \\frac{d}{1-r}$; Đáy trước uống: $r a^*$ |
| Khấu hao / nợ xấu giảm $p\\%$ | $a_n = a_0 (1 - p)^n$ | Đạt ngưỡng $M$: $n = \\frac{\\ln(M/a_0)}{\\ln(1-p)}$ |
| Hiện giá & NPV dòng tiền đều | $PV = C \\frac{1 - (1+i)^{-N}}{i}$ | $\\text{NPV} = PV - I_0 > 0 \\implies$ nên đầu tư (HK1728 Q30) |
| Nghỉ hưu rút đều về $0$ sau $N$ kỳ | $a_{n+1} = (1+i)a_n - p$ | Vốn gốc $a_0 = p \\frac{1 - (1+i)^{-N}}{i}$ (chính là $PV$!) |
| Logistic rời rạc $u + r u(1-u)$ | $f'(u) = 1 + r - 2ru$ | Ổn định tại $u^*=1 \\iff |1-r| < 1 \\iff 0 < r < 2$ |`,
      exerciseTypes: [
        {
          id: 'd1-t1', name: 'Dạng 1: Bài toán Vay mua nhà, Trả góp, Tiết kiệm & Kỳ thanh toán cuối',
          frequency: 'Cực kỳ hay ra thi (Lecture 1, Quiz 3, HK241)',
          method: '1. Xác định lãi suất theo đúng **đơn vị kỳ** (VD: 24%/năm ghép tháng $\\implies i = 2\\%/$tháng $\\implies r = 1.02$).\n2. Viết $a_{n+1} = r a_n + b$, tính $a^* = b/(1-r)$ và $a_n = a^* + (a_0 - a^*)r^n$.\n3. Với kỳ trả cuối lẻ: tính dư nợ cuối tháng $k = \\lfloor n \\rfloor$, rồi nhân thêm $(1 + i)$ để ra số tiền trả dứt nợ ở tháng $k + 1$!',
          example: 'Vay $\\$1000$, lãi 24%/năm ghép tháng, mỗi tháng trả $\\$50$. Tính tiền trả tháng cuối (Quiz 3 Q7).',
          solution: '$a_n = 2500 - 1500(1.02)^n = 0 \\implies n = 25.796$. Cuối tháng 25 dư nợ còn $a_{25} = \\mathbf{39.091}$. Nếu cộng 2% lãi tháng 26 thì số tiền trả dứt nợ chính xác là $39.091 \\times 1.02 = \\mathbf{\\$39.87}$ *(lưu ý key gốc Quiz 3 Q7 BK-LMS chọn $\\$39.09$, tức dừng tại $a_{25}$ chưa nhân thêm $1.02$)*.',
          relatedExamIds: ['sl-dyn-1', 'sl-dyn-13', 'qz-dyn-1', 'qz-dyn-3', 'hk241-d3']
        },
        {
          id: 'd1-t2', name: 'Dạng 2: Liều thuốc trong máu (Digoxin) — Vùng an toàn $[L_{\\min}, L_{\\max}]$',
          frequency: 'Hay ra thi (Lecture 1 Ex 1.2)',
          method: 'Đỉnh nồng độ ngay sau khi uống đạt $a^* = \\frac{d}{1 - r}$. Đáy nồng độ ngay trước liều tiếp theo là $r a^*$. Giải hệ $r a^* \\ge L_{\\min}$ và $a^* \\le L_{\\max}$ để tìm khoảng liều $d$.',
          example: 'Đào thải 30%/ngày ($r = 0.7$), cần giữ nồng độ trong $[5, 8]$ mg mọi lúc.',
          solution: '$0.7 a^* \\ge 5 \\implies a^* \\ge 7.143$ và $a^* \\le 8 \\implies d = 0.3 a^* \\in [2.14, 2.40]$ mg.',
          relatedExamIds: ['sl-dyn-2']
        },
        {
          id: 'd1-t3', name: 'Dạng 3: Khấu hao, Nợ xấu, Khớp dữ liệu & Săn bắn cân bằng',
          frequency: 'Rất hay ra thi (HK241 Q4/5/10, Quiz 3/4)',
          method: 'Viết quy luật $a_{n+1} = r a_n + b$, chú ý đơn vị thời gian (như năm tuổi thứ 2 của xe ô tô!) và tính tổng sai số tuyệt đối $\\sum |P(t) - y_t|$ khi so khớp mô hình.',
          example: 'Nợ xấu 600M giảm 18%/năm. Bao nhiêu năm xuống dưới 100M?',
          solution: '$600(0.82)^n < 100 \\implies n > \\ln(1/6)/\\ln(0.82) = 9.026 \\implies n = 10$ năm.',
          relatedExamIds: ['qz-dyn-2', 'qz-dyn-4', 'qz-dyn-5', 'hk241-d4', 'hk241-d5', 'hk241-d10']
        },
        {
          id: 'd1-t4', name: 'Dạng 4: Vẽ Cobweb, Xét ổn định phi tuyến $|f\'(a^*)|$ & Bifurcation',
          frequency: 'Trọng tâm HK261 (Lecture 1 Ex 1.3)',
          method: '1. Giải $f(a^*) = a^*$.\n2. Tính $f\'(a^*)$: nhớ điều kiện ổn định rời rạc là **$|f\'(a^*)| < 1$** (KHÔNG phải $f\' < 0$!).\n3. Vẽ Cobweb: từ $(a_n, a_n)$ đi thẳng đứng lên đường cong $(a_n, f(a_n))$, rồi đi ngang sang đường chéo $(a_{n+1}, a_{n+1})$.',
          example: 'Xét $u_{n+1} = u_n + 1.5 u_n(1 - u_n)$ quanh $u^* = 1$.',
          solution: '$f\'(1) = 1 - 1.5 = -0.5 \\in (-1, 0) \\implies$ ổn định dao động tắt dần (Cobweb xoáy vào trong).',
          relatedExamIds: ['sl-dyn-3', 'sl-dyn-4']
        }
      ]
    },

    /* ======================================================================
       7. HỆ SAI PHÂN 2D (MARKOV & SIR RỜI RẠC)
       ====================================================================== */
    'discrete-2d': {
      title: '7. Hệ Sai phân 2D: Xích Markov (Thuê xe, Canteen) & SIR Rời rạc',
      shortLabel: 'Hệ Sai phân 2D (Markov/SIR)',
      examTopic: 'discrete-2d',
      theory: `### 7.1. Hệ Tuyến tính 2D & Xích Markov: $\\mathbf{x}_{n+1} = A \\mathbf{x}_n$
Trong các bài toán chuyển dịch trạng thái bảo toàn tổng (thuê xe Hà Nội–Sài Gòn, Đà Nẵng–Hội An, Sydney–Canberra, Canteen A4–C6, Vietnam Airlines–VietJet, dịch bệnh SIS 2 trạng thái):
$$\\begin{pmatrix} x_{n+1} \\\\ y_{n+1} \\end{pmatrix} = \\begin{pmatrix} 1 - p & q \\\\ p & 1 - q \\end{pmatrix} \\begin{pmatrix} x_n \\\\ y_n \\end{pmatrix}$$
- **Mỗi cột của ma trận $A$ có tổng bằng 1** ($p$ = tỉ lệ rời khỏi $x$ sang $y$; $q$ = tỉ lệ rời khỏi $y$ sang $x$).
- **Trạng thái cân bằng dài hạn (không phụ thuộc phân bố ban đầu!):**
  $$p x^* = q y^* \\quad \\text{và} \\quad x^* + y^* = N \\implies x^* = \\frac{q}{p + q} N, \\quad y^* = \\frac{p}{p + q} N$$
- Với hệ 3 trạng thái (Bầu cử R, D, I — Đề HK171): lập ma trận $A$ theo từng cột rồi giải $(A - I)\\mathbf{x}^* = \\mathbf{0}$ cùng $R + D + I = 1$.

### 7.2. Mô hình Dịch bệnh SIR Rời rạc
Chia dân số cố định $N = S_n + I_n + R_n$ thành 3 nhóm (Susceptible, Infected, Recovered):
$$\\begin{cases} S_{n+1} = S_n - a S_n I_n \\\\ I_{n+1} = I_n + a S_n I_n - r I_n \\\\ R_{n+1} = R_n + r I_n \\end{cases}$$
- $a$ (hoặc $\\beta$): hệ số lây nhiễm (transmission rate); $r$ (hoặc $\\gamma$): tỉ lệ hồi phục mỗi bước thời gian.
- **Nếu chuyển sang mô hình SIS** (người khỏi bệnh quay lại nhóm $S$): bỏ $R$, thay $S_{n+1} = S_n - a S_n I_n + r I_n$!
- **Thời gian hồi phục $T_{\\text{rec}}$:** Tỉ lệ hồi phục mỗi tuần $\\gamma = 1 / T_{\\text{rec}}$ (tính theo tuần). VD: 2 tuần 6 ngày $= 20/7$ tuần $\\implies \\gamma = 7/20 = 35\\%$/tuần!`,
      formulas: `### Công thức Vàng Markov 2 Trạng thái (Bấm máy 5 giây!)
Nếu tỉ lệ **rời khỏi** $X \\to Y$ là $p$ và tỉ lệ **rời khỏi** $Y \\to X$ là $q$:
$$\\text{Tỉ lệ dài hạn của } X = \\frac{q}{p + q}, \\qquad \\text{Tỉ lệ dài hạn của } Y = \\frac{p}{p + q}$$
*(Mẹo nhớ cực nhanh: Ai có tỉ lệ "hút về" $q$ lớn hơn và "rơi ra" $p$ nhỏ hơn thì thị phần dài hạn lớn hơn!)*

### Hệ 2D Phi tuyến Cạnh tranh (Cú & Diều hâu — Lecture 1)
$$O_{n+1} = (1 + r_O) O_n - c_O O_n H_n, \\qquad H_{n+1} = (1 + r_H) H_n - c_H O_n H_n$$
Cân bằng nội: $O^* = \\frac{r_H}{c_H}$, $H^* = \\frac{r_O}{c_O}$.`,
      exerciseTypes: [
        {
          id: 'd2-t1', name: 'Dạng 1: Cân bằng dài hạn Markov 2 trạng thái (Thuê xe, Canteen, Hàng không)',
          frequency: '100% các kỳ đều có!',
          method: 'Đọc thật kỹ đề cho tỉ lệ **ở lại** hay tỉ lệ **chuyển sang**:\n- $p = 1 - (\\text{tỉ lệ ở lại } X)$ là tỉ lệ rời $X \\to Y$.\n- $q = 1 - (\\text{tỉ lệ ở lại } Y)$ là tỉ lệ rời $Y \\to X$.\n- Áp dụng $X^* = \\frac{q}{p+q} N$, $Y^* = \\frac{p}{p+q} N$.',
          example: 'Canteen A4 giữ lại 25% ($p=0.75$), C6 giữ lại 93% ($q=0.07$). Tính tỉ lệ dài hạn.',
          solution: '$A4^* = \\frac{0.07}{0.75 + 0.07} = \\frac{7}{82} \\approx 8.5\\%$, $C6^* = 91.5\\%$.',
          relatedExamIds: ['sl-dyn-5', 'qz-dyn-6', 'hk233-d22', 'hk182-d23']
        },
        {
          id: 'd2-t2', name: 'Dạng 2: Quy hệ 2D bảo toàn tổng về 1D cho tỉ lệ $P_n$ (HK241 Q15–17)',
          frequency: 'Rất hay ra thi (HK241)',
          method: 'Từ $I_{n+1} = (1-\\gamma)I_n + \\alpha H_n$ và $H_n = N - I_n$, chia hai vế cho $N$: $P_{n+1} = \\alpha + (1 - \\gamma - \\alpha)P_n \\implies P^* = \\frac{\\alpha}{\\alpha + \\gamma}$.',
          example: 'HK241 Q15–17: 25% nhiễm hồi phục, 20% khỏe bị nhiễm.',
          solution: '$P_{n+1} = 0.2 + 0.55 P_n$, dài hạn $P^* = 0.2/0.45 = 44.44\\%$.',
          relatedExamIds: ['hk241-d15']
        },
        {
          id: 'd2-t3', name: 'Dạng 3: Mô phỏng từng bước SIR / SIS rời rạc & Tính ngược $\\beta, \\gamma$',
          frequency: 'Hay ra thi (HK192, MM5)',
          method: 'Tính tuần tự $n = 0 \\to 1 \\to 2 \\to 3$: mỗi bước tính trước $\\text{NewInf} = \\beta S_n I_n$ và $\\text{NewRec} = \\gamma I_n$, sau đó cập nhật $S_{n+1}, I_{n+1}, R_{n+1}$ (chú ý phân biệt SIR hay SIS! Nếu đề cho thời gian mang bệnh trung bình `mtf` $= T$ thì tỉ lệ khỏi $r = 1/T$).',
          example: 'HK192 Q23: $N=500, S_0=490, I_0=10, \\beta=0.003, \\gamma=0.6$. Tính $I_3$.',
          solution: '$I_1 = 18.70 \\to I_2 = 34.14 \\to I_3 = 59.61$.',
          relatedExamIds: ['hk192-d23']
        },
        {
          id: 'd2-t4', name: 'Dạng 4: Lập ma trận chuyển Markov 3×3 (HK171 Bầu cử R, D, I)',
          frequency: 'Hay ra thi',
          method: 'Quy tắc vàng: **cột $j$** chứa xác suất chuyển **TỪ trạng thái $j$** sang các trạng thái $1, 2, 3$ (tổng mỗi cột phải bằng 1!). Không nhầm với chuyển vị theo hàng!',
          example: 'Từ R: 75% R, 5% D, 20% I; từ D: 20% R, 60% D, 20% I; từ I: 40% R, 20% D, 40% I.',
          solution: 'Hàng 1 của $A$ là $(0.75, 0.20, 0.40) \\implies$ hàng 1 của $(A-I)\\mathbf{x}=0$ là $-0.25R + 0.20D + 0.40I = 0$.',
          relatedExamIds: ['hk171-d1']
        }
      ]
    },

    /* ======================================================================
       8. ODE 1D, PHASE LINE & PHƯƠNG PHÁP SỐ (EULER / HEUN / RK4)
       ====================================================================== */
    'ode-1d': {
      title: '8. ODE 1D Liên tục: Malthus, Logistic, Phase Line & Euler / Heun / RK4',
      shortLabel: 'ODE 1D, Phase Line & Số',
      examTopic: 'ode-1d',
      theory: `### 8.1. Các Mô hình ODE 1D Cốt lõi
1. **Tăng trưởng / Phân rã Malthus:** $\\dot{x} = rx \\implies x(t) = x_0 e^{rt}$.
   - Thời gian gấp đôi: $T_2 = \\frac{\\ln 2}{r}$ (Quy tắc 70: $70 / r\\%$). Chu kỳ bán rã ($r = -m$): $T_{1/2} = \\frac{\\ln 2}{m}$.
2. **Định luật làm nguội Newton:** $\\dot{T} = -k(T - T_{\\text{env}}) \\implies T(t) = T_{\\text{env}} + (T_0 - T_{\\text{env}})e^{-kt}$.
3. **Mô hình Logistic Verhulst:** $\\dot{x} = r x\\left(1 - \\frac{x}{K}\\right)$:
   - Nghiệm tường minh: $x(t) = \\frac{K x_0}{x_0 + (K - x_0)e^{-rt}} = \\frac{K}{1 + e^{-r(t - t^*)}}$.
   - Tốc độ tăng cực đại tại **điểm uốn $x = K/2$**: $\\dot{x}_{\\max} = \\frac{rK}{4}$.
4. **Logistic có đánh bắt hằng số:** $\\dot{x} = rx(1 - x/K) - h$. Ngưỡng sụp đổ $h_c = \\frac{rK}{4}$: nếu $h > h_c$ quần thể tuyệt chủng!

### 8.2. Đường Pha (Phase Line) & Ổn định bằng Tuyến tính hóa
Cho ODE tự trị $\\dot{x} = f(x)$:
- **Điểm tới hạn (cân bằng):** Nghiệm của $f(x^*) = 0$.
- **Xét ổn định theo dấu đạo hàm $f'(x^*)$ (CHÚ Ý KHÁC RỜI RẠC!):**
  - $f'(x^*) < 0$: **Ổn định (Stable / Sink)** — mũi tên hai bên chĩa VÀO $x^*$.
  - $f'(x^*) > 0$: **Không ổn định (Unstable / Source)** — mũi tên hai bên chĩa RA khỏi $x^*$.
  - $f'(x^*) = 0$: Kiểm tra dấu $f(x)$ hai bên (cùng dấu $\\implies$ **Nửa ổn định**).

### 8.3. Phương pháp Số Giải ODE (Euler, Heun/RK2, RK4)
Khi không giải tách biến được bằng tay, tính gần đúng với bước thời gian $h = \\Delta t$:
- **Forward Euler (Bậc 1, sai số toàn cục $O(h)$, địa phương $O(h^2)$):** $x_{n+1} = x_n + h f(t_n, x_n)$.
- **Heun / RK2 (Bậc 2, sai số $O(h^2)$):** $k_1 = f(t_n, x_n)$, $k_2 = f(t_n + h, x_n + h k_1)$, $x_{n+1} = x_n + \\frac{h}{2}(k_1 + k_2)$.
- **RK4 (Bậc 4, sai số $O(h^4)$):** $x_{n+1} = x_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$.
- **Hàm ổn định $\\Phi(z)$ & A-stability (Đề HK201):** Thay $\\dot{x} = \\lambda x$ ($z = \\lambda h$) ra $x_{n+1} = \\Phi(z) x_n$. Mọi phương pháp Runge–Kutta **tường minh** (Euler, Midpoint, 3/2-rule, RK4) đều **KHÔNG A-stable**!`,
      formulas: `### Bảng Tổng hợp Công thức ODE 1D & Giải số
| Công thức | Biểu thức | Ghi chú |
|---|---|---|
| Tăng trưởng mũ / Lãi liên tục | $x(t) = x_0 e^{rt}$ | $T_k = \\frac{\\ln k}{r}$; gấp 3 sau 20 năm $\\implies T_2 = 20\\frac{\\ln 2}{\\ln 3}$ |
| Logistic nghiệm tường minh | $x(t) = \\frac{K x_0}{x_0 + (K - x_0)e^{-rt}}$ | Tỉ số: $\\frac{x(t)}{K-x(t)} = \\frac{x_0}{K-x_0}e^{rt}$; đạt $K/2$ tại $t^* = t_0 - \\frac{1}{r}\\ln\\frac{x_0}{K-x_0}$ |
| Bể tháo nước Torricelli (trụ) | $A\\dot{h} = -k\\sqrt{h}$ ($A = \\pi r^2$) | Cạn sau $t_{\\text{cạn}} = \\frac{2 A \\sqrt{h_0}}{k}$ (HK1728 Q10) |
| Cobb–Douglas dây chuyền | $Q = A(t)K^{\\alpha}L^{\\beta}$ | $\\dot{Q} = Q_K \\dot{K} + Q_L \\dot{L} + Q_A \\dot{A}$ (HK1728 Q29) |
| Logistic đánh bắt ngưỡng sụp đổ | $h_c = \\frac{rK}{4}$ | Đạt tại $x = K/2$ |
| Ổn định liên tục $\\dot{x} = f(x)$ | $f'(x^*) < 0$ ổn định; $f'(x^*) > 0$ KÔĐ | Trái với rời rạc ($|f'(a^*)| < 1$)! |
| Heun (RK2) | $x_{n+1} = x_n + \\frac{h}{2}(k_1 + k_2)$ | Giảm $h$ đi 10 lần $\\implies$ sai số giảm 100 lần |
| RK4 | $x_{n+1} = x_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$ | Giảm $h$ đi 10 lần $\\implies$ sai số giảm 10.000 lần |`,
      exerciseTypes: [
        {
          id: 'o1-t1', name: 'Dạng 1: Bài toán Malthus, Gấp đôi, Carbon-14, Lãi liên tục & Làm nguội Newton',
          frequency: '100% các đề thi đều có!',
          method: 'Dùng trực tiếp $x(t) = x_0 e^{rt}$ hoặc $\\frac{x(t_2)}{x(t_1)} = e^{r(t_2 - t_1)}$. Rút $r$ từ mốc thời gian đã biết rồi thế vào mốc cần tìm.',
          example: 'Gấp 3 sau 20 năm. Mất bao lâu để gấp đôi? (HK182 Q4 / Quiz 3 Q2)',
          solution: '$T_2 = 20 \\cdot \\frac{\\ln 2}{\\ln 3} \\approx \\mathbf{12.62}$ năm.',
          relatedExamIds: ['sl-dyn-14', 'sl-dyn-15', 'hk233-d17', 'hk182-d4', 'hk191-d5']
        },
        {
          id: 'o1-t2', name: 'Dạng 2: Bài toán Logistic liên tục (tìm $K, r, t$, điểm uốn, di cư/đánh bắt)',
          frequency: 'Cực kỳ hay ra thi (HK241 Q19/20/25, HK182 Q20, Quiz 4)',
          method: '1. Luôn đưa về dạng chuẩn $\\dot{x} = rx(1 - x/K)$ để đọc đúng $K$ (tránh bẫy $\\dot{P} = P(2 - P/5000) \\implies K = 10000$!).\n2. Dùng công thức tỉ số $\\frac{x(t)}{K - x(t)} = \\frac{x_0}{K - x_0} e^{rt}$ để giải $r$ và $t$ siêu nhanh!',
          example: 'HK241 Q19–20: $K = 25000, P(0)=1500, P(5)=5000$. Tìm $r$ và $t$ khi $P = 20000$.',
          solution: '$r = \\frac{1}{5}\\ln\\frac{5000/20000}{1500/23500} \\approx 0.273$; $t = \\frac{1}{r}\\ln\\frac{20000/5000}{1500/23500} \\approx 15.2$ năm.',
          relatedExamIds: ['sl-dyn-6', 'sl-dyn-7', 'hk241-d19', 'hk241-d25', 'qz-dyn-8', 'hk182-d20']
        },
        {
          id: 'o1-t3', name: 'Dạng 3: Tách biến ODE phi tuyến, Đường pha (Phase Line) & Hiệu ứng Allee',
          frequency: 'Hay ra thi (Lecture 3 Ex 3.1, HK182 Q5–7, HK233 Q15)',
          method: '1. Vẽ Phase Line: tìm nghiệm $f(x^*)=0$, xét dấu $f(x)$ trên từng khoảng (dương $\\to$ phải, âm $\\to$ trái).\n2. Tách biến: đưa $g(x)\\,dx = h(t)\\,dt$ rồi lấy tích phân hai vế.',
          example: 'HK182 Q5–7: $\\dot{P} = -k\\sqrt{P}$, $P(0)=900, P(6)=441$. Bao lâu cá chết hết?',
          solution: '$\\sqrt{P(t)} = 30 - \\frac{k}{2}t$. Tại $t=6$: $21 = 30 - 3k \\implies k = 3$. Chết hết khi $30 - 1.5t = 0 \\implies t = 20$ tuần.',
          relatedExamIds: ['sl-dyn-8', 'hk233-d15', 'hk182-d5']
        },
        {
          id: 'o1-t4', name: 'Dạng 4: Giải số Euler, Heun, Midpoint, 3/2-rule & Hàm ổn định $\\Phi(z)$',
          frequency: 'Trọng tâm HK261 (Lecture 3 Ex 3.3 & Đề HK201 Q3–10)',
          method: '1. Chú ý đổi đơn vị thời gian cho khớp (VD: 10 phút = 600 giây với tốc độ `pa/s`!).\n2. Lập bảng từng bước $t_n, x_n, k_1, k_2, \\dots$.\n3. Tìm $\\Phi(z)$: thay $f(x) = \\lambda x$ và đặt $z = \\lambda \\Delta t$.',
          example: 'HK201 Q7: Tìm hàm ổn định $\\Phi(z)$ của 3/2-rule.',
          solution: '$x_{n+3/2} = (1 + \\frac{3}{2}z)x_n \\implies x_{n+1} = \\left(1 + \\frac{2}{3}z + \\frac{1}{3}z(1 + \\frac{3}{2}z)\\right)x_n = (1 + z + \\frac{1}{2}z^2)x_n$.',
          relatedExamIds: ['sl-dyn-9', 'hk201-d4', 'hk201-d7']
        }
      ]
    },

    /* ======================================================================
       9. HỆ ODE 2D, PHASE PLANE & JACOBIAN
       ====================================================================== */
    'ode-2d': {
      title: '9. Hệ ODE 2D: Mặt phẳng Pha, Nullclines, Jacobian & 6 Loại Cân bằng',
      shortLabel: 'Hệ ODE 2D & Jacobian',
      examTopic: 'ode-2d',
      theory: `### 9.1. Quy trình 4 Bước Phân tích Hệ 2D: $\\dot{x} = f(x, y), \\; \\dot{y} = g(x, y)$
1. **Tìm các đường đẳng tà (Nullclines):**
   - $x$-nullcline: $f(x, y) = 0$ (vận tốc theo phương $x$ bằng 0 $\\implies$ mũi tên **thẳng đứng**).
   - $y$-nullcline: $g(x, y) = 0$ (vận tốc theo phương $y$ bằng 0 $\\implies$ mũi tên **nằm ngang**).
2. **Tìm mọi điểm cân bằng (Critical points):** Giao điểm của $x$-nullcline và $y$-nullcline ($f = 0$ đồng thời $g = 0$).
3. **Tính Ma trận Jacobian tại từng điểm cân bằng $(x^*, y^*)$:**
   $$J(x^*, y^*) = \\begin{pmatrix} \\frac{\\partial f}{\\partial x} & \\frac{\\partial f}{\\partial y} \\\\ \\frac{\\partial g}{\\partial x} & \\frac{\\partial g}{\\partial y} \\end{pmatrix}_{(x^*, y^*)}$$
4. **Phân loại 6 kiểu cân bằng qua Vết $\\tau = \\text{tr } J$ và Định thức $\\Delta = \\det J$:**
   - Phương trình đặc trưng: $\\lambda^2 - \\tau\\lambda + \\Delta = 0 \\implies \\lambda_{1,2} = \\frac{\\tau \\pm \\sqrt{\\tau^2 - 4\\Delta}}{2}$.

### 9.2. Ba Hệ Sinh học / Dịch tễ Kinh điển
1. **Lotka–Volterra Thú săn mồi – Con mồi:** $\\dot{x} = ax - bxy, \\; \\dot{y} = -cy + dxy$.
   - Hai điểm cân bằng: $(0, 0)$ là **Yên ngựa (Saddle)**; $(c/d, a/b)$ là **Tâm (Center — dao động tuần hoàn kín)**!
   - **Nguyên lý Volterra:** Đánh bắt chung $\\varepsilon$ làm con mồi $x^* = (c+\\varepsilon)/d$ **TĂNG** và thú săn mồi $y^* = (a-\\varepsilon)/b$ **GIẢM**!
2. **Lotka–Volterra Cạnh tranh 2 loài:** $\\dot{x} = r_1 x(1 - x/K_1 - \\alpha_{12}y/K_1)$, $\\dot{y} = r_2 y(1 - y/K_2 - \\alpha_{21}x/K_2)$.
   - 4 kịch bản: Loài 1 thắng, Loài 2 thắng, **Cùng tồn tại ổn định (Coexistence — $\\det J > 0$)**, hoặc **Lưỡng ổn định (Bistability — Saddle $\\det J < 0$)**.
3. **SIR Liên tục:** $\\dot{S} = -\\beta SI, \\; \\dot{I} = \\beta SI - \\gamma I, \\; \\dot{R} = \\gamma I$.
   - Tuyến tính hóa quanh $(N, 0)$: $\\dot{I} = (\\beta N - \\gamma)I \\implies$ dịch bùng phát khi $R_0 = \\frac{\\beta N}{\\gamma} > 1$.`,
      formulas: `### Bảng Phân loại 6 Kiểu Điểm Cân bằng 2D (Poincaré Diagram)
| Điều kiện $(\\tau = \\text{tr } J, \\, \\Delta = \\det J)$ | Trị riêng $\\lambda_{1,2}$ | Loại điểm cân bằng | Tính ổn định |
|---|---|---|---|
| $\\Delta < 0$ | Thực trái dấu ($\\lambda_1 > 0 > \\lambda_2$) | **Yên ngựa (Saddle)** | Không ổn định |
| $\\Delta > 0, \\, \\tau^2 - 4\\Delta \\ge 0, \\, \\tau < 0$ | Thực, cùng âm | **Nút ổn định (Stable Node)** | Ổn định tiệm cận |
| $\\Delta > 0, \\, \\tau^2 - 4\\Delta \\ge 0, \\, \\tau > 0$ | Thực, cùng dương | **Nút không ổn định (Unstable Node)** | Không ổn định |
| $\\Delta > 0, \\, \\tau^2 - 4\\Delta < 0, \\, \\tau < 0$ | Phức, phần thực âm | **Xoáy ổn định (Stable Spiral)** | Ổn định tiệm cận |
| $\\Delta > 0, \\, \\tau^2 - 4\\Delta < 0, \\, \\tau > 0$ | Phức, phần thực dương | **Xoáy không ổn định (Unstable Spiral)** | Không ổn định |
| $\\Delta > 0, \\, \\tau = 0$ | Thuần ảo ($\\pm i\\sqrt{\\Delta}$) | **Tâm (Center)** | Ổn định trung tính |

### Nghiệm đóng Hệ tuyến tính 2D & Romeo–Juliet (Đề HK213 Mã 2681)
- Với $\\dot{\\mathbf{x}} = A\\mathbf{x}$ có $2$ trị riêng thực phân biệt $\\lambda_1 \\neq \\lambda_2$: $\\mathbf{x}(t) = c_1 e^{\\lambda_1 t}\\mathbf{v}_1 + c_2 e^{\\lambda_2 t}\\mathbf{v}_2$ ($c_1, c_2$ tìm từ $\\mathbf{x}(0)$).
- Ý nghĩa dấu trong $A$: chéo **dương** = tự khuếch đại, **âm** = thận trọng/tự kìm; ngoài chéo **cùng dương** = lặp lại cảm xúc (Nút KÔĐ nếu chéo dương lớn), **trái dấu** = dao động điều hòa tròn (Tâm $\\begin{pmatrix}0&1\\\\-1&0\\end{pmatrix}$), **cùng âm** = Yên ngựa ($\\begin{pmatrix}0&-1\\\\-1&0\\end{pmatrix}$).`,
      exerciseTypes: [
        {
          id: 'o2-t1', name: 'Dạng 1: Tìm Nullclines & mọi điểm cân bằng của hệ 2D',
          frequency: 'Cực kỳ hay ra thi (Quiz 4 Q11, Lecture 4)',
          method: 'Phân tích $f(x, y)$ và $g(x, y)$ thành nhân tử, rồi ghép **mọi nhân tử của $f=0$ với mọi nhân tử của $g=0$** để không bao giờ sót điểm cân bằng biên!',
          example: 'Tìm nullclines và điểm cân bằng của $\\dot{x} = x(2 - y), \\; \\dot{y} = y(-1 + x)$.',
          solution: '$x$-nullclines: $x=0$ và $y=2$. $y$-nullclines: $y=0$ và $x=1$. Giao nhau cho $(0, 0)$ và $(1, 2)$.',
          relatedExamIds: ['qz-dyn-7', 'sl-dyn-10']
        },
        {
          id: 'o2-t2', name: 'Dạng 2: Tính ma trận Jacobian $J(x^*, y^*)$, $(\\tau, \\Delta)$ và phân loại 6 kiểu',
          frequency: 'Trọng tâm HK261 (Lecture 4 Ex 4.1)',
          method: '1. Tính 4 đạo hàm riêng $f_x, f_y, g_x, g_y$.\n2. Thế tọa độ $(x^*, y^*)$ vào $J$.\n3. Tính nhanh $\\tau = a + d$, $\\Delta = ad - bc$, $D = \\tau^2 - 4\\Delta$ và tra bảng 6 kiểu (không cần giải đầy đủ trị riêng nếu chỉ cần phân loại!).',
          example: 'Phân loại điểm cân bằng có $\\tau = -2, \\Delta = 5$.',
          solution: '$\\Delta = 5 > 0$, $\\tau^2 - 4\\Delta = -16 < 0$, $\\tau = -2 < 0 \\implies$ **Xoáy ổn định (Stable Spiral)**.',
          relatedExamIds: ['sl-dyn-10', 'sl-dyn-12']
        },
        {
          id: 'o2-t3', name: 'Dạng 3: Phân tích hệ Cạnh tranh 2 loài & Nguyên lý Volterra',
          frequency: 'Trọng tâm HK261 (Lecture 4 p. 100–106)',
          method: '- Hệ cạnh tranh: kiểm tra giao điểm 2 đường nullcline thẳng trong góc phần tư I và dấu của $\\det J(x^*, y^*)$.\n- Volterra: nhớ công thức $x^* = (c+\\varepsilon)/d$, $y^* = (a-\\varepsilon)/b$.',
          example: 'Trong hệ $\\dot{x} = x(3 - x - y), \\dot{y} = y(2 - 0.5x - y)$, hai loài có cùng tồn tại không?',
          solution: 'Giải $3-x-y=0$ và $2-0.5x-y=0 \\implies (x^*, y^*) = (2, 1) > 0$. Tại $(2,1)$, $J = \\begin{pmatrix}-2 & -2\\\\-0.5 & -1\\end{pmatrix}$, $\\tau = -3 < 0, \\Delta = 1 > 0 \\implies$ **Nút ổn định (Cùng tồn tại!)**.',
          relatedExamIds: ['sl-dyn-11', 'sl-dyn-16']
        },
        {
          id: 'o2-t4', name: 'Dạng 4: Tuyến tính hóa SIR liên tục, Ngưỡng $R_0$ & Bất biến $R(t)$',
          frequency: 'Hay ra thi (HK192 Q10, 12, 14, 19, 21, 22, 25)',
          method: '1. Cân bằng không bệnh $(N, 0) \\implies \\dot{I} \\approx (\\beta N - \\gamma)I \\implies R_0 = \\frac{\\beta N}{\\gamma}$.\n2. Chia $\\dot{R}/\\dot{S} = -\\frac{\\gamma}{\\beta S}$ rồi lấy tích phân để suy ra $R(t) = R(0) + \\frac{\\gamma}{\\beta}\\ln\\frac{S(0)}{S(t)}$.',
          example: 'Điều kiện nào để dịch bùng phát theo hàm mũ trong SIR liên tục?',
          solution: 'Khi trị riêng dương: $\\beta N - \\gamma > 0 \\iff R_0 = \\frac{\\beta N}{\\gamma} > 1$.',
          relatedExamIds: ['hk192-d21']
        }
      ]
    }
  };

  global.TheoryNotesData = { SECTIONS };
})(typeof window !== 'undefined' ? window : globalThis);
