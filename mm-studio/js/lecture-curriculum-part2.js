/* ==========================================================================
   Math Modelling Visual Studio — Full-Screen Interactive Lecture Curriculum
   PART II: DISCRETE & CONTINUOUS DYNAMICAL SYSTEMS (Modules 6–9)
   Appends Lectures 6–9 to window.LectureCurriculum.LESSONS.
   ========================================================================== */

(function (global) {
  'use strict';

  const PART2_LESSONS = [
    /* ======================================================================
       BÀI 6: HỆ ĐỘNG LỰC RỜI RẠC 1D, CÂN BẰNG, COBWEB & CHAOS
       ====================================================================== */
    {
      id: 'discrete-1d',
      part: 'II',
      number: 6,
      title: 'Bài 6: Hệ Sai phân 1D — Từ Tuyến tính, Đồ thị Cobweb đến Hỗn loạn (Chaos)',
      shortTitle: '6. Sai phân 1D & Cobweb',
      tagline: 'Định nghĩa hệ động lực rời rạc, chứng minh nghiệm đóng tuyến tính, tiêu chuẩn ổn định |f\'(x*)| < 1 và cơ chế sinh ra hỗn loạn',
      conceptChain: 'Hệ Động lực & Sai phân Δaₙ → Tuyến tính aₙ₊₁=r·aₙ+b → Nghiệm đóng & Cân bằng → Phi tuyến & Cobweb → Taylor ⇒ |f\'(x*)|<1 → Phân nhánh & Chaos (r>2.57)',
      prereq: 'Khởi đầu Học phần II (Hệ Động lực)',
      leadsTo: 'Bài 7: Hệ Sai phân 2D (Ma trận Markov & Dịch bệnh SIR)',
      beats: [
        {
          id: 'l6-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Hệ Động lực Rời rạc là gì? Phương trình Sai phân 1D & Nghiệm đóng Tuyến tính',
          narrative: `Một **Hệ Động lực (Dynamical System)** là mô hình toán học mô tả quy luật biến đổi theo thời gian của một hay nhiều đại lượng (gọi là **biến trạng thái**). Khi thời gian được đo theo từng mốc rời rạc $n = 0, 1, 2, \\dots$ — chẳng hạn số dư tài khoản tiết kiệm sau mỗi tháng, lượng thuốc tồn dư trong máu sau mỗi ngày uống thuốc, hay quy mô một quần thể sinh vật qua từng mùa sinh sản — ta gọi đó là **Hệ Động lực Rời rạc**.

Thay vì cố gắng đoán ngay công thức tổng quát của $a_n$ theo $n$ (điều thường rất khó), người mô hình hóa chỉ cần viết **quy luật biến đổi giữa hai bước thời gian kề nhau**:
$$\\Delta a_n = a_{n+1} - a_n = (\\text{lượng tăng thêm}) - (\\text{lượng giảm đi}) \\iff a_{n+1} = f(a_n)$$
Phương trình liên hệ giá trị ở bước sau $a_{n+1}$ với bước hiện tại $a_n$ như trên được gọi là **Phương trình Sai phân (Difference Equation) cấp 1**.

Trước khi giải bất kỳ bài toán nào, ta cần nắm 4 khái niệm nền tảng của mọi hệ động lực rời rạc:
- **Điều kiện ban đầu ($a_0$):** Giá trị của đại lượng tại thời điểm xuất phát $n = 0$.
- **Quỹ đạo (Orbit):** Dãy các giá trị $(a_0, a_1, a_2, \\dots)$ sinh ra khi áp dụng lặp đi lặp lại quy luật $a_{n+1} = f(a_n)$.
- **Điểm cân bằng (Equilibrium / Fixed Point $a^*$):** Giá trị mà tại đó hệ đứng yên mãi mãi, tức là $a_{n+1} = a_n = a^*$, hay nói cách khác $a^*$ là nghiệm của phương trình $f(a^*) = a^*$.
- **Tính ổn định:** Điểm cân bằng $a^*$ được gọi là **ổn định (hút)** nếu khi xuất phát gần $a^*$, quỹ đạo sẽ dần hội tụ về $a^*$; ngược lại, nếu quỹ đạo bị đẩy ngày càng xa $a^*$, ta gọi nó là **không ổn định (đẩy)**.

Hãy xem ví dụ kinh điển **Bài toán Liều thuốc Digoxin (Lecture 1 — Ex 1.2)**: mỗi ngày thận đào thải 30% lượng thuốc cũ (nên còn lại 70%, ứng với hệ số nhân $r = 0.7$), và bệnh nhân uống bổ sung thêm một viên liều $b = 2.25\\text{ mg}$. Khi đó lượng thuốc sau ngày thứ $n$ tuân theo phương trình sai phân **tuyến tính** (bậc nhất theo $a_n$):
$$a_{n+1} = 0.7\\, a_n + 2.25, \\qquad a_0 = 0$$
Câu hỏi thực tế quan trọng nhất là: *Về dài hạn ($n \\to \\infty$), lượng thuốc trong máu sẽ ổn định ở một ngưỡng an toàn hay tăng vọt gây ngộ độc?*`,
          theorem: {
            title: '📐 Chứng minh Nghiệm đóng cho Hệ Tuyến tính aₙ₊₁ = r·aₙ + b (với r ≠ 1)',
            body: `**Bước 1 — Tìm điểm cân bằng $a^*$:** Cho $a_{n+1} = a_n = a^*$, ta giải được:\n$$a^* = r a^* + b \\implies a^* = \\frac{b}{1 - r}$$\n**Bước 2 — Chuyển sang biến độ lệch $d_n = a_n - a^*$:** Lấy hai phương trình trừ cho nhau:\n$$d_{n+1} = a_{n+1} - a^* = (r a_n + b) - (r a^* + b) = r(a_n - a^*) = r\\, d_n$$\nNhờ vậy, độ lệch $d_n$ trở thành một **cấp số nhân** có công bội $r$, nên $d_n = r^n d_0$. Thay trở lại $a_n = a^* + d_n$, ta thu được công thức nghiệm đóng tổng quát:\n$$a_n = a^* + r^n(a_0 - a^*) = \\frac{b}{1-r} + r^n\\left(a_0 - \\frac{b}{1-r}\\right)$$\n**Kết luận về tính ổn định dài hạn:** Vì $r^n \\to 0$ khi và chỉ khi $|r| < 1$, ta rút ra hai trường hợp rõ ràng:\n- Khi **$|r| < 1$**, quỹ đạo luôn hội tụ về điểm cân bằng $a^*$ (hội tụ đơn điệu một chiều nếu $0 < r < 1$, và dao động đổi dấu tắt dần quanh $a^*$ nếu $-1 < r < 0$).\n- Khi **$|r| > 1$**, độ lệch phình to theo lũy thừa nên quỹ đạo phân kỳ ra xa $a^*$ (như bài toán vay nợ có lãi suất $r = 1.05 > 1$).`
          },
          lookFor: `Khung bên phải mô phỏng trực tiếp phương trình $a_{n+1} = r a_n + b$. Bạn hãy bấm lần lượt các kịch bản **Digoxin ($r=0.7$)**, **Dao động tắt dần ($r=-0.7$)** và **Vay nhà ($r=1.05$)**, sau đó thử kéo thanh trượt \`r\` băng qua mốc \`1.0\` để chứng kiến quỹ đạo chuyển từ hội tụ sang phân kỳ.`,
          sim: {
            kind: 'linear-1d',
            title: 'Phòng thí nghiệm Sai phân 1D Tuyến tính: aₙ₊₁ = r·aₙ + b',
            context: 'Bài toán **Liều thuốc Digoxin (Ex 1.2)**: gọi $a_n$ (mg) là lượng thuốc tồn dư trong máu sau ngày thứ $n$ ($a_0 = 0$). Mỗi ngày thận đào thải $30\\%$ lượng cũ (còn lại $r = 0.7$) và bệnh nhân uống thêm $b = 2.25\\text{ mg}$. Ta mô phỏng dãy $a_n$ theo thời gian để xem lượng thuốc hội tụ về ngưỡng nào hay tăng vọt.',
            r: 0.7,
            b: 2.25,
            a0: 0,
            steps: 15
          }
        },
        {
          id: 'l6-b2',
          phase: '🔬 Cơ chế',
          phaseTone: 'cyan',
          title: 'Hệ Phi tuyến, Mô hình Logistic Rời rạc & Đồ thị Mạng nhện (Cobweb)',
          narrative: `Phương trình $a_{n+1} = r a_n + b$ ở chặng trước được gọi là **tuyến tính** vì hàm $f(x) = rx + b$ có đồ thị là một đường thẳng. Tuy nhiên, tự nhiên hiếm khi tuyến tính mãi: nếu một quần thể sinh vật tăng trưởng theo tỷ lệ không đổi $a_{n+1} = (1+r)a_n$, chỉ sau ít thế hệ số lượng cá thể sẽ vượt quá sức chứa của Trái Đất.

Trong thực tế, môi trường có một **sức chứa tối đa $K$** (lượng thức ăn và không gian hữu hạn). Khi quần thể $a_n$ tiến gần tới $K$, tốc độ tăng trưởng bị kìm hãm dần. Nếu ta chuẩn hóa quy mô quần thể theo tỷ lệ phần trăm sức chứa $u_n = a_n / K$ (sao cho $u_n = 0$ là tuyệt chủng và $u_n = 1$ là đạt 100% sức chứa $K$), ta thu được **Mô hình Logistic Rời rạc**:
$$u_{n+1} = f(u_n) = u_n + r\\, u_n(1 - u_n)$$

Do xuất hiện số hạng bậc hai $-r u_n^2$, hàm $f(u)$ có đồ thị là một **đường cong parabol** — ta gọi đây là một **phương trình sai phân phi tuyến**. Khác với hệ tuyến tính, hệ phi tuyến thường **không có công thức nghiệm đóng đơn giản** để tính thẳng $u_n$ theo $n$.

Vậy làm sao ta dự đoán được dáng điệu dài hạn của $u_n$? Ta sử dụng công cụ hình học mang tên **Đồ thị Mạng nhện (Cobweb Diagram)** với 3 bước rất trực quan:
1. Vẽ trên cùng một hệ trục hai đồ thị: đường cong **$y = f(x)$** và đường chéo phụ **$y = x$**.
2. **Giao điểm** của hai đường chính là các **điểm cân bằng $x^*$** (vì tại giao điểm ta có $f(x^*) = x^*$). Với mô hình Logistic, hai giao điểm là $u^* = 0$ (tuyệt chủng) và $u^* = 1$ (đạt sức chứa môi trường).
3. Xuất phát từ hoành độ ban đầu $u_0$ trên trục hoành, ta lặp lại nhịp hai nét vẽ:
   - Kẻ **thẳng đứng** chạm vào đường cong $y = f(x)$ để đọc giá trị bước kế tiếp $u_1 = f(u_0)$ tại điểm $(u_0, u_1)$.
   - Kẻ **nằm ngang** sang đường chéo $y = x$ để chạm điểm $(u_1, u_1)$ — thao tác này có tác dụng biến tung độ $u_1$ trở thành hoành độ xuất phát cho bước tiếp theo.
   - Tiếp tục lặp lại quy tắc **dọc lên đường cong, rồi ngang sang đường chéo**: đường gấp khúc sẽ tạo thành hình **bậc thang** nếu hệ tiến đơn điệu, hoặc hình **mạng nhện xoắn ốc** nếu hệ dao động quanh điểm cân bằng.`,
          lookFor: `Bạn hãy quan sát đồ thị **Cobweb** bên phải tại $r = 1.5$ (Ex 1.3): đường nét đứt đi dọc lên đường cong $y = f(x)$ rồi ngang sang đường chéo $y = x$, xoắn ốc co dần vào điểm cân bằng $u^* = 1$. Hãy thử bấm sang nút **$r = 0.8$** để so sánh với dạng bậc thang hội tụ đơn điệu.`,
          sim: {
            kind: 'cobweb-chaos',
            title: 'Đồ thị Mạng nhện (Cobweb) & Biểu đồ Phân nhánh Logistic',
            context: 'Mô hình **quần thể Logistic rời rạc đã chuẩn hóa**: gọi $u_n = a_n / K$ là tỷ lệ kích thước quần thể so với sức chứa môi trường $K$ ($u_0 = 0.2$, tốc độ tăng trưởng $r$). Quy luật qua từng thế hệ là $u_{n+1} = u_n + r u_n(1 - u_n)$. Đồ thị bên phải giúp theo dõi quỹ đạo dài hạn quanh $u^* = 1$ bằng phương pháp hình học Cobweb.',
            expr: 'x + r*x*(1-x)',
            r: 1.5,
            a0: 0.2,
            steps: 22
          }
        },
        {
          id: 'l6-b3',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'amber',
          title: 'Tiêu chuẩn Ổn định |f\'(x*)| < 1, Hiện tượng Phân nhánh & Hỗn loạn (Chaos)',
          narrative: `Qua đồ thị Cobweb, ta thấy một hiện tượng kỳ thú: với cùng một phương trình Logistic, khi $r = 0.8$ quỹ đạo đi theo bậc thang vào $1$, khi $r = 1.5$ nó xoáy tắt dần vào $1$, nhưng khi $r = 2.2$ nó lại bung ra khỏi $1$! Cơ chế toán học nào quyết định điều này?

**1. Chứng minh tiêu chuẩn ổn định cục bộ bằng Khai triển Taylor:**
Nếu ta soi kính lúp vào vùng rất gần điểm cân bằng $x^*$, đường cong trơn $y = f(x)$ gần như trùng khít với tiếp tuyến của nó có độ dốc là đạo hàm $f'(x^*)$. Đặt sai lệch nhỏ $\\varepsilon_n = x_n - x^*$ rồi khai triển Taylor bậc nhất quanh $x^*$:
$$x_{n+1} = f(x^* + \\varepsilon_n) \\approx \\underbrace{f(x^*)}_{=\\,x^*} + f'(x^*)\\,\\varepsilon_n \\implies \\varepsilon_{n+1} \\approx f'(x^*)\\,\\varepsilon_n$$
Sai lệch nhỏ $\\varepsilon_n$ hành xử **giống hệt hệ tuyến tính ở Chặng 1**, với hệ số nhân chính là đạo hàm $f'(x^*)$. Do đó ta thu được tiêu chuẩn vàng cho mọi phương trình sai phân 1D:
- Nếu **$|f'(x^*)| < 1$**, sai lệch co dần về $0$ nên $x^*$ là điểm cân bằng **ổn định (hút)**. Cụ thể hơn, $0 < f'(x^*) < 1$ tạo hội tụ đơn điệu (hình bậc thang), còn $-1 < f'(x^*) < 0$ tạo dao động tắt dần (hình xoắn ốc).
- Nếu **$|f'(x^*)| > 1$**, sai lệch nhỏ bị khuếch đại qua từng bước nên $x^*$ là điểm cân bằng **không ổn định (đẩy)**.

Áp dụng cho Logistic $f(u) = u + ru(1-u)$, ta có đạo hàm $f'(u) = 1 + r - 2ru$:
- Tại $u^* = 0$: $f'(0) = 1 + r > 1$ (với mọi $r > 0$), nên $u^* = 0$ luôn không ổn định.
- Tại $u^* = 1$: $f'(1) = 1 - r$. Do đó $u^* = 1$ ổn định khi và chỉ khi $|1 - r| < 1$, tức là **$0 < r < 2$**.

**2. Ba khái niệm mới khi tăng tham số $r$ vượt ngưỡng $2$:**
- **Phân nhánh (Bifurcation):** Là hiện tượng khi ta thay đổi một tham số (như $r$) vượt qua một giá trị tới hạn, dáng điệu định tính của hệ thay đổi đột ngột (ví dụ một điểm cân bằng ổn định trở nên mất ổn định và tách ra hành vi mới).
- **Chu kỳ 2 (Period-2 Cycle):** Khi $r$ vượt qua $2$, đạo hàm $f'(1) = 1 - r < -1$ khiến $u^* = 1$ mất ổn định. Thay vì tiến về một giá trị duy nhất, quỹ đạo chuyển sang nhảy luân phiên mãi mãi giữa **hai giá trị ổn định** $p_1 \\to p_2 \\to p_1 \\to p_2 \\dots$ Tăng tiếp $r > 2.449$, mỗi nhánh lại tách đôi thành **Chu kỳ 4**, rồi **8, 16, 32...** (gọi là *thác nhân đôi chu kỳ Feigenbaum*).
- **Hỗn loạn (Chaos):** Khi **$r > 2.57$**, dù công thức $u_{n+1} = u_n + r u_n(1 - u_n)$ hoàn toàn tất định (không hề chứa yếu tố ngẫu nhiên), quỹ đạo không bao giờ hội tụ hay lặp lại theo chu kỳ. Đặc trưng nổi tiếng nhất của Chaos là **độ nhạy cực cao với điều kiện ban đầu** (Hiệu ứng cánh bướm): chỉ cần sai lệch $0.001$ ở $u_0$, sau khoảng 15 bước hai quỹ đạo đã tách nhau hoàn toàn!`,
          lookFor: `Bạn hãy kéo từ từ thanh trượt **$r$** bên phải từ \`0.8 → 1.5 → 2.2 → 2.5 → 2.8\` (hoặc bấm các nút chế độ nhanh phía trên) để quan sát vạch đỏ trượt ngang qua **Biểu đồ Phân nhánh (Bifurcation)** và xem hai quỹ đạo $u_0 = 0.200$ và $u_0 = 0.201$ rẽ xa nhau hoàn toàn trong chế độ Chaos.`,
          sim: {
            kind: 'cobweb-chaos',
            title: 'Kéo tham số r để Chứng kiến Nhân đôi Chu kỳ & Hiệu ứng Cánh bướm Chaos',
            context: 'Vẫn xét **mô hình Logistic rời rạc** $u_{n+1} = u_n + r u_n(1 - u_n)$, nhưng lần này ta cho chạy đồng thời **hai điều kiện ban đầu rất sát nhau** là $u_0 = 0.200$ và $u_0 = 0.201$ (chỉ lệch $0.001$). Khi thay đổi tham số $r$, ta quan sát sự chuyển pha từ hội tụ → chu kỳ $2, 4$ → hỗn loạn (Chaos) và xem hai quỹ đạo tách nhau ra sao.',
            expr: 'x + r*x*(1-x)',
            r: 2.8,
            a0: 0.2,
            steps: 32,
            showSensitivity: true
          },
          check: {
            question: 'Với ánh xạ Logistic rời rạc $u_{n+1} = u_n + r u_n(1 - u_n)$, tại tham số $r = 1.8$ thì điểm cân bằng $u^* = 1$ có tính chất ổn định như thế nào?',
            options: [
              'Ổn định đơn điệu (tiến thẳng về 1 không dao động)',
              'Ổn định dao động tắt dần (vì $f\'(1) = 1 - 1.8 = -0.8 \\in (-1, 0)$)',
              'Mất ổn định và rơi vào Chu kỳ 2'
            ],
            answer: 1,
            explanation: 'Ta tính đạo hàm tại cân bằng: $f\'(1) = 1 - r = 1 - 1.8 = -0.8$. Vì $|-0.8| < 1$ nên điểm $u^* = 1$ ổn định, và vì đạo hàm mang dấu âm ($-0.8 < 0$) nên quỹ đạo sẽ **dao động tắt dần** quanh $1$.'
          },
          bridge: `**🔗 Kết nối sang Bài 7:** Chúng ta vừa làm chủ hệ sai phân 1 chiều chỉ có một đại lượng biến thiên. Trong thực tế, nhiều đại lượng luôn tương tác chéo với nhau theo từng bước thời gian — như lượng xe di chuyển qua lại giữa hai thành phố, hay người khỏe bị lây bệnh từ người nhiễm. Điều đó đưa ta đến **Hệ Sai phân 2D & Ma trận Markov** ở Bài 7.`
        }
      ]
    },

    /* ======================================================================
       BÀI 7: HỆ SAI PHÂN 2D (MA TRẬN MARKOV & DỊCH BỆNH SIR RỜI RẠC)
       ====================================================================== */
    {
      id: 'discrete-2d',
      part: 'II',
      number: 7,
      title: 'Bài 7: Hệ Sai phân 2D — Ma trận Markov, Trị riêng & Dịch bệnh SIR',
      shortTitle: '7. Markov 2D & SIR',
      tagline: 'Từ hệ sai phân hai biến tuyến tính đến Ma trận Markov theo cột, trị riêng λ₁ = 1 và ngưỡng bùng phát dịch bệnh R₀',
      conceptChain: 'Hệ sai phân 2D xₙ₊₁ = A xₙ → Ma trận Markov theo CỘT → Trị riêng λ₁ = 1 & Trạng thái dừng → Tốc độ hội tụ λ₂ → Mô hình dịch bệnh SIR → Ngưỡng bùng phát R₀ = aS₀/r',
      prereq: 'Bài 6: Hệ sai phân 1D, điểm cân bằng và sự hội tụ',
      leadsTo: 'Bài 8: Chuyển bước thời gian Δt → 0 sang Phương trình Vi phân Liên tục (ODE 1D)',
      beats: [
        {
          id: 'l7-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Hệ Sai phân 2D Tuyến tính, Ma trận Markov theo Cột & Trạng thái Dừng',
          narrative: `Khi có **hai đại lượng $x_n$ và $y_n$ cùng thay đổi và tác động qua lại** sau mỗi bước thời gian, quy luật tuyến tính của chúng được viết gọn dưới dạng phương trình vector–ma trận:
$$\\vec{x}_{n+1} = A\\,\\vec{x}_n, \\qquad \\text{với } \\vec{x}_n = \\begin{pmatrix} x_n \\\\ y_n \\end{pmatrix}$$
Nếu tồn tại một phân bố không đổi $\\vec{x}^*$ sao cho $\\vec{x}_{n+1} = \\vec{x}_n = \\vec{x}^*$ (tức $A\\vec{x}^* = \\vec{x}^*$), ta gọi $\\vec{x}^*$ là **trạng thái dừng (Steady State)** của hệ.

Hãy xét ví dụ kinh điển của Lecture 1: một hãng cho thuê xe có tổng cộng $N = 1400$ chiếc xe phân bố tại hai chi nhánh **Hà Nội ($h_n$)** và **Sài Gòn ($s_n$)**. Sau mỗi tháng:
- Trong số xe đang ở **Hà Nội**, có **70% ở lại Hà Nội** và **30% được khách chạy vào Sài Gòn**.
- Trong số xe đang ở **Sài Gòn**, có **60% ở lại Sài Gòn** và **40% được khách chạy ra Hà Nội**.

Viết tường minh số xe ở tháng sau $n+1$ theo tháng hiện tại $n$, ta có ngay hệ phương trình sai phân 2D:
$$\\begin{cases} h_{n+1} = 0.7\\, h_n + 0.4\\, s_n \\\\ s_{n+1} = 0.3\\, h_n + 0.6\\, s_n \\end{cases} \\iff \\begin{pmatrix} h_{n+1} \\\\ s_{n+1} \\end{pmatrix} = \\underbrace{\\begin{pmatrix} 0.7 & 0.4 \\\\ 0.3 & 0.6 \\end{pmatrix}}_{A} \\begin{pmatrix} h_n \\\\ s_n \\end{pmatrix}$$

**Định nghĩa Ma trận Markov (Stochastic Matrix) theo quy ước CỘT:**
Một ma trận chuyển $A$ được gọi là **ma trận Markov theo cột** nếu mọi phần tử đều không âm và **tổng các phần tử trên mỗi cột luôn bằng $1$**:
- **Cột 1** $\\binom{0.7}{0.3}$ mô tả sự phân bổ của 100% số xe xuất phát từ Hà Nội, nên tổng cột 1 bằng $0.7 + 0.3 = 1$.
- **Cột 2** $\\binom{0.4}{0.6}$ mô tả sự phân bổ của 100% số xe xuất phát từ Sài Gòn, nên tổng cột 2 bằng $0.4 + 0.6 = 1$.
- Hệ quả trực tiếp của quy tắc tổng cột bằng 1 là **tổng số xe được bảo toàn tuyệt đối** qua mọi tháng: $h_{n+1} + s_{n+1} = h_n + s_n = N$.`,
          theorem: {
            title: '📐 Công thức Trạng thái dừng & Giải thích Tính Độc lập Điều kiện Đầu bằng Trị riêng',
            body: `**1. Công thức tính nhanh trạng thái dừng $(x^*, y^*)$:** Ở trạng thái dừng, lượng xe rời khỏi $X$ sang $Y$ phải cân bằng đúng với lượng xe đi từ $Y$ về $X$. Đặt $p = 1 - a_{11}$ là tỷ lệ rời khỏi $X$ và $q = a_{12}$ là tỷ lệ đi từ $Y$ vào $X$, ta có:\n$$p\\, x^* = q\\, y^* \\quad \\text{và} \\quad x^* + y^* = N \\implies x^* = \\frac{q}{p+q} N, \\qquad y^* = \\frac{p}{p+q} N$$\n**2. Tại sao dù ban đầu dồn hết 1400 xe ở Hà Nội hay Sài Gòn, hệ vẫn hội tụ về đúng $(800, 600)$?**\nNhắc lại rằng một số $\\lambda$ và vector khác không $\\vec{v}$ được gọi là **trị riêng** và **vector riêng** của ma trận $A$ nếu $A\\vec{v} = \\lambda \\vec{v}$ (khi nhân với $A$, vector $\\vec{v}$ chỉ co giãn theo hệ số $\\lambda$). Với mọi ma trận Markov $2\\times 2$ theo cột:\n- Do tổng mỗi cột bằng $1$, ma trận $A$ **luôn có trị riêng thứ nhất $\\lambda_1 = 1$** — vector riêng ứng với $\\lambda_1 = 1$ thỏa $A\\vec{v}^* = \\vec{v}^*$, chính là **phân bố trạng thái dừng**!\n- Tổng hai trị riêng luôn bằng **vết của ma trận** $\\text{tr } A = a_{11} + a_{22}$ (tổng đường chéo chính), nên trị riêng thứ hai là **$\\lambda_2 = a_{11} + a_{22} - 1$**. Với các phần tử chuyển dương, ta có $|\\lambda_2| < 1$ (ở ví dụ này $\\lambda_2 = 0.7 + 0.6 - 1 = 0.3$). Vì thành phần sai lệch so với $\\vec{v}^*$ giảm theo $\\lambda_2^n \\to 0$, nên mọi điều kiện ban đầu đều hội tụ về cùng một đích duy nhất!`
          },
          lookFor: `Khung bên phải mô phỏng bài toán thuê xe Hà Nội – Sài Gòn. Bạn hãy bấm thử lần lượt cả **3 nút điều kiện đầu khác nhau** — \`(1400, 0)\`, \`(0, 1400)\` và \`(700, 700)\` — để tận mắt thấy mọi đường cong đều đổ dồn về cùng một trạng thái dừng **$(800, 600)$** với tốc độ hội tụ do $\\lambda_2 = 0.3$ quyết định.`,
          sim: {
            kind: 'markov-2d',
            title: 'Độc lập Điều kiện Đầu của Chuỗi Markov 2×2 (Hà Nội ↔ Sài Gòn)',
            context: 'Bài toán **hãng cho thuê xe $N = 1400$ chiếc** luân chuyển mỗi tháng giữa hai chi nhánh **Hà Nội ($h_n$)** và **Sài Gòn ($s_n$)**. Hằng tháng, $70\\%$ xe Hà Nội ở lại ($30\\%$ vào Sài Gòn) và $60\\%$ xe Sài Gòn ở lại ($40\\%$ ra Hà Nội). Mục tiêu là kiểm tra phân bố xe dài hạn khi thay đổi cách xếp xe ban đầu $(h_0, s_0)$.',
            a11: 0.7, a12: 0.4, a21: 0.3, a22: 0.6,
            x0: 1400, y0: 0, steps: 18,
            labelX: 'Hà Nội', labelY: 'Sài Gòn'
          }
        },
        {
          id: 'l7-b2',
          phase: '🔬 Cơ chế',
          phaseTone: 'rose',
          title: 'Mô hình Dịch bệnh SIR Rời rạc: Tính Phi tuyến a·Sₙ·Iₙ & Ngưỡng Bùng phát R₀',
          narrative: `Không phải hệ nhiều biến nào cũng tuyến tính như chuỗi Markov. Một ví dụ phi tuyến cực kỳ nổi tiếng trong dịch tễ học là **Mô hình SIR** (viết tắt của ba nhóm dân số trong một cộng đồng có tổng dân số không đổi $N$):
- **$S_n$ (Susceptible — Nhóm dễ nhiễm):** Số người còn khỏe mạnh nhưng chưa có miễn dịch và có nguy cơ bị lây bệnh ở ngày thứ $n$.
- **$I_n$ (Infected — Nhóm đang nhiễm):** Số người đang mắc bệnh và có khả năng truyền bệnh cho người khác ở ngày thứ $n$.
- **$R_n$ (Recovered — Nhóm đã hồi phục):** Số người đã khỏi bệnh và có miễn dịch (không bị lây lại nữa), luôn thỏa mãn bảo toàn tổng dân số $S_n + I_n + R_n = N$.

**Cách xây dựng hệ phương trình SIR rời rạc:**
- *Quá trình lây nhiễm ($S \\to I$):* Theo **Định luật Tác dụng Khối lượng (Law of Mass Action)**, mỗi người trong số $I_n$ người bệnh có thể tiếp xúc với bất kỳ ai trong số $S_n$ người khỏe, nên số cặp tiếp xúc tiềm năng tỷ lệ với tích **$S_n \\cdot I_n$**. Gọi $a > 0$ là hệ số lây truyền, số ca nhiễm mới ở bước thứ $n$ là $a\\, S_n I_n$.
- *Quá trình hồi phục ($I \\to R$):* Nếu thời gian khỏi bệnh trung bình là $T_{\\text{rec}}$ ngày, thì mỗi ngày có một tỷ lệ $r = 1 / T_{\\text{rec}}$ số người bệnh hồi phục, tức là $r\\, I_n$ người chuyển từ nhóm $I$ sang nhóm $R$.

Ghép hai luồng chuyển này lại, ta thu được hệ phương trình sai phân phi tuyến SIR:
$$\\begin{cases} S_{n+1} = S_n - a\\, S_n I_n \\\\ I_{n+1} = I_n + a\\, S_n I_n - r\\, I_n \\\\ R_{n+1} = R_n + r\\, I_n \\end{cases}$$

**Phân tích hai câu hỏi sống còn của Y tế Công cộng:**
Từ phương trình biến thiên số ca nhiễm $\\Delta I_n = I_{n+1} - I_n = (a S_n - r) I_n$, ta thấy ngay dấu của $\\Delta I_n$ chỉ phụ thuộc vào đại lượng $(a S_n - r)$:
1. **Điều kiện dịch bùng phát ngay từ bước đầu ($I_1 > I_0$):** Xảy ra khi và chỉ khi $a S_0 - r > 0$. Ta định nghĩa **Hệ số lây nhiễm cơ bản $R_0 = \\frac{a S_0}{r}$** (biểu thị số người khỏe trung bình bị lây bởi 1 người bệnh ban đầu trước khi họ kịp khỏi). Dịch bùng phát khi và chỉ khi **$R_0 > 1$**; ngược lại, nếu $R_0 < 1$ thì dịch tự suy giảm và tắt dần.
2. **Thời điểm đạt đỉnh dịch và ngưỡng miễn dịch cộng đồng:** Trong quá trình dịch lan rộng, số người khỏe $S_n$ giảm dần. Khi $S_n$ tụt xuống ngang mức **ngưỡng miễn dịch cộng đồng $S = r / a$**, ta có $a S_n = r$ nên số ca nhiễm đạt đỉnh. Sau mốc này, $a S_n < r$ khiến $\\Delta I_n < 0$ và dịch tự thoái trào — **ngay cả khi vẫn còn nhiều người khỏe chưa từng mắc bệnh ($S_\\infty > 0$)!**`,
          lookFor: `Khung bên phải là **Mô hình SIR trong Đề HK192** ($N=500, S_0=499, I_0=1, a=0.004, r=0.2$). Bạn hãy kéo hai thanh trượt **hệ số lây nhiễm \`a\`** và **tỷ lệ hồi phục \`r\`** để quan sát trực tiếp điều xảy ra khi hệ số **$R_0 = aS_0/r$** băng qua ngưỡng \`1.0\`, đồng thời đối chiếu thời điểm đường màu đỏ $I_n$ đạt đỉnh với lúc đường xanh $S_n$ cắt vạch ngưỡng vàng $S = r/a$.`,
          sim: {
            kind: 'sir-2d',
            title: 'Phòng thí nghiệm Dịch bệnh SIR — Khám phá Ngưỡng R₀ = 1',
            context: 'Bài toán **mô hình dịch bệnh SIR trong đề HK192** trên một cộng đồng kín có $N = 500$ người: ban đầu có $S_0 = 499$ người khỏe dễ nhiễm, $I_0 = 1$ ca nhiễm đầu tiên và $R_0^{\\text{ban đầu}} = 0$ người khỏi bệnh. Điều chỉnh hệ số lây $a$ và tỷ lệ hồi phục $r$ để khảo sát khi nào dịch bùng phát và thời điểm đạt đỉnh ca nhiễm.',
            S0: 499, I0: 1, R0: 0,
            a: 0.004, r: 0.2, steps: 22
          },
          check: {
            question: 'Trong mô hình SIR rời rạc với $S_0 = 500$, hệ số lây truyền $a = 0.001$ và thời gian hồi phục trung bình là $5$ ngày ($r = 1/5 = 0.2$). Dịch có bùng phát hay không và $R_0$ bằng bao nhiêu?',
            options: [
              'Có bùng phát, vì $R_0 = 0.001 \\times 500 / 0.2 = 2.5 > 1$',
              'Không bùng phát, vì $R_0 = 0.5 < 1$',
              'Chỉ bùng phát nếu số ca nhiễm ban đầu $I_0 > 50$'
            ],
            answer: 0,
            explanation: 'Ta tính trực tiếp hệ số lây cơ bản: $R_0 = \\frac{a S_0}{r} = \\frac{0.001 \\times 500}{0.2} = 2.5 > 1$. Vì $R_0 > 1$, số ca nhiễm sẽ tăng ngay từ ngày đầu tiên mà không phụ thuộc vào việc $I_0 > 0$ ban đầu lớn hay nhỏ.'
          },
          bridge: `**🔗 Kết nối sang Bài 8:** Trong Bài 6 và Bài 7, thời gian luôn nhảy theo từng bước rời rạc $n = 0, 1, 2, \\dots$ Điều gì sẽ xảy ra khi ta thu nhỏ khoảng bước thời gian $\\Delta t \\to 0$ để mô tả những quá trình diễn ra **liên tục ở mọi khoảnh khắc** (như nhiệt độ nguội dần, chất phóng xạ phân rã, hay đàn cá sinh trưởng liên tục)? Tỷ số sai phân $\\frac{\\Delta x}{\\Delta t}$ sẽ trở thành **đạo hàm $\\frac{dx}{dt}$**, mở ra thế giới **Phương trình Vi phân (ODE)** ở Bài 8.`
        }
      ]
    },

    /* ======================================================================
       BÀI 8: PHƯƠNG TRÌNH VI PHÂN 1D, ĐƯỜNG PHA (PHASE LINE) & EULER / RK4
       ====================================================================== */
    {
      id: 'ode-1d',
      part: 'II',
      number: 8,
      title: 'Bài 8: ODE 1D Liên tục, Đường pha, Sụp đổ Đánh bắt & Giải số Euler / RK4',
      shortTitle: '8. ODE 1D & Euler/RK4',
      tagline: 'Từ giới hạn Δt → 0 đến phương trình vi phân tự trị, lý do ODE 1D không thể Chaos, ngưỡng h_c = rK/4 và phương pháp giải số',
      conceptChain: 'Giới hạn Δx/Δt → dx/dt = f(x) → Đường pha (Phase Line) & f\'(x*) < 0 → Logistic & Đánh bắt h_c = rK/4 → Bài toán IVP: Euler / Heun / RK4 & A-stability',
      prereq: 'Bài 6–7: Hệ rời rạc 1D & 2D, khái niệm điểm cân bằng và ổn định',
      leadsTo: 'Bài 9: Hệ ODE 2D, Mặt phẳng pha, Nullclines & Ma trận Jacobian',
      beats: [
        {
          id: 'l8-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Phương trình Vi phân 1D Tự trị là gì? Ý nghĩa Hình học của Đường pha (Phase Line)',
          narrative: `Khi thời gian trôi qua một cách liên tục thay vì nhảy cóc từng bước, tỷ số thay đổi trung bình $\\frac{\\Delta x}{\\Delta t}$ tiến tới **tốc độ biến thiên tức thời** $\\frac{dx}{dt}$ (thường viết gọn là $\\dot{x}$). Một phương trình liên hệ đạo hàm $\\dot{x}$ với trạng thái $x$ được gọi là **Phương trình Vi phân Thường (Ordinary Differential Equation — viết tắt là ODE)**.

Trong bài này, ta bắt đầu với **ODE 1D tự trị (autonomous)**:
$$\\frac{dx}{dt} = \\dot{x} = f(x)$$
Từ **"tự trị"** có nghĩa là vế phải $f(x)$ **chỉ phụ thuộc vào trạng thái hiện tại $x$**, không phụ thuộc tường minh vào biến thời gian $t$ (nói cách khác, quy luật vật lý/sinh học giữ nguyên bất kể ta bắt đầu đo lúc mấy giờ).

Đừng để ký hiệu đạo hàm làm bạn e ngại — hãy đọc phương trình $\\dot{x} = f(x)$ bằng trực giác vật lý rất giản dị:
> *"Hãy tưởng tượng một hạt nhỏ chuyển động trên trục số $Ox$. Tại mỗi vị trí $x$, vận tốc tức thời của hạt chính là giá trị $f(x)$."*

Từ đó ta dựng được **Đường pha (Phase Line)** — chính là trục số $Ox$ có đánh dấu các điểm cân bằng và vẽ mũi tên chỉ chiều chuyển động của trạng thái $x(t)$ trên từng khoảng:
- Trên khoảng có **$f(x) > 0$**, vận tốc dương nên $x(t)$ tăng dần — ta vẽ mũi tên hướng **sang phải**.
- Trên khoảng có **$f(x) < 0$**, vận tốc âm nên $x(t)$ giảm dần — ta vẽ mũi tên hướng **sang trái**.
- Tại các nghiệm **$f(x^*) = 0$**, vận tốc bằng $0$ nên hạt đứng yên mãi mãi — đó chính là các **điểm cân bằng $x^*$**.

**Hai khác biệt căn bản giữa ODE 1D (liên tục) và Sai phân 1D (rời rạc ở Bài 6):**
1. **Không bao giờ dao động hay hỗn loạn:** Trên đường thẳng 1 chiều liên tục, quỹ đạo $x(t)$ không thể nhảy cóc vượt qua một điểm cân bằng $x^*$ (bởi vì càng lại gần $x^*$, vận tốc càng tiến về $0$). Do đó mọi nghiệm $x(t)$ của ODE 1D tự trị **chỉ có thể tăng đơn điệu, giảm đơn điệu hoặc đứng yên** — không bao giờ tạo ra dao động tuần hoàn hay Chaos! *(Để có dao động cần ít nhất 2 chiều ở Bài 9, và để có Chaos liên tục cần ít nhất 3 chiều.)*
2. **Tiêu chuẩn ổn định đổi thành $f'(x^*) < 0$:** Nếu đạo hàm $f'(x^*) < 0$, đồ thị $f(x)$ đi từ dương sang âm khi băng qua $x^*$: bên trái $x^*$ có $f(x) > 0$ (mũi tên đẩy sang phải), bên phải $x^*$ có $f(x) < 0$ (mũi tên đẩy sang trái). Hai phía cùng kẹp chặt hạt vào $x^*$ nên $x^*$ **ổn định (hút)**. Ngược lại, nếu $f'(x^*) > 0$ thì mũi tên đẩy ra hai phía nên $x^*$ **không ổn định (đẩy)**.`,
          lookFor: `Khung bên phải là **Bài tập 3.1 minh họa Hiệu ứng Allee**: $\\dot{x} = x(4-x)(x-1)$ (Hiệu ứng Allee là hiện tượng sinh học xảy ra khi mật độ quần thể giảm xuống dưới một ngưỡng tối thiểu thì sinh vật khó ghép đôi hoặc tự vệ, dẫn tới tuyệt chủng). Bạn hãy nhìn trục Đường pha bên dưới đồ thị: mũi tên kẹp chặt vào **\`0\`** (tuyệt chủng) và **\`4\`** (sức chứa ổn định), còn **\`1\`** bị mũi tên đẩy ra hai phía (chính là ngưỡng sống còn Allee).`,
          sim: {
            kind: 'phase-line',
            title: 'Đồ thị f(x) & Đường pha (Phase Line) — Hiệu ứng Allee Ex 3.1',
            context: 'Bài toán **Hiệu ứng Allee (Ex 3.1)**: xét một quần thể sinh vật có kích thước $x(t)$ biến thiên liên tục theo phương trình $\\dot{x} = f(x) = x(4 - x)(x - 1)$. Điểm đặc trưng là khi mật độ quá thấp (dưới ngưỡng $x = 1$), quần thể khó sinh sản và bị suy giảm. Đường pha bên phải thể hiện dấu của tốc độ $\\dot{x}$ trên từng khoảng.',
            expr: 'x*(4-x)*(x-1)',
            r: 1, K: 4, h: 0,
            xMin: -0.5, xMax: 5,
            showHarvestSlider: false
          }
        },
        {
          id: 'l8-b2',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'amber',
          title: 'Mô hình Đánh bắt Logistic & Hiện tượng Rẽ nhánh tại $h_c = rK/4$',
          narrative: `Để mô tả một quần thể cá $P(t)$ sinh trưởng liên tục trong môi trường có tài nguyên hữu hạn, ta sử dụng **Mô hình Logistic Liên tục**:
$$\\frac{dP}{dt} = r\\, P\\left(1 - \\frac{P}{K}\\right)$$
trong đó **$r > 0$** là tốc độ tăng trưởng tự nhiên nội tại khi quần thể còn nhỏ, còn **$K > 0$** là sức chứa tối đa của môi trường.

Bây giờ, giả sử con người tiến hành đánh bắt đàn cá với một **sản lượng không đổi $h$ tấn/năm** (với $h > 0$). Lượng cá biến thiên mỗi năm sẽ bằng lượng sinh sản tự nhiên trừ đi lượng bị đánh bắt:
$$\\frac{dP}{dt} = f(P) = r\\, P\\left(1 - \\frac{P}{K}\\right) - h$$

Câu hỏi quản lý tài nguyên cực kỳ quan trọng là: *Mức đánh bắt tối đa $h$ bằng bao nhiêu để đàn cá vẫn duy trì bền vững mà không bị tận diệt?* Ta chứng minh ngay bằng hình học đồ thị parabol:
- Xét hàm tăng trưởng tự nhiên $g(P) = rP(1 - P/K)$. Đồ thị của $g(P)$ là một **parabol úp ngược** cắt trục hoành tại $P = 0$ và $P = K$, đạt đỉnh cao nhất ngay tại trung điểm $P = K/2$ với chiều cao cực đại là:
  $$h_c = g\\left(\\frac{K}{2}\\right) = r\\frac{K}{2}\\left(1 - \\frac{1}{2}\\right) = \\mathbf{\\frac{rK}{4}}$$
- Khi trừ đi hằng số $h$ để tạo thành $f(P) = g(P) - h$, về mặt hình học ta đang **tịnh tiến toàn bộ đường parabol tụt xuống dưới một đoạn bằng $h$**. Từ đó xuất hiện đúng 3 chế độ hành vi:
  1. **Khi $0 < h < h_c$ (Đánh bắt trong ngưỡng an toàn):** Parabol vẫn cắt trục hoành tại **2 điểm cân bằng** $0 < P_1 < P_2$. Trong đó $P_2$ ổn định (mức dân số bền vững mà đàn cá sẽ duy trì) còn $P_1$ không ổn định (ngưỡng tối thiểu: nếu đàn cá tụt xuống dưới $P_1$ sẽ tuyệt chủng).
  2. **Khi $h = h_c = rK/4$ (Đạt ngưỡng tới hạn):** Đỉnh parabol vừa chạm tiếp xúc trục hoành, khiến hai điểm cân bằng $P_1$ và $P_2$ chập lại thành **một điểm cân bằng bán ổn định (semi-stable)** duy nhất tại $P^* = K/2$. Điểm bán ổn định có mũi tên một phía hút vào (từ bên phải) nhưng phía còn lại đẩy ra (sang bên trái về 0), nên cực kỳ mong manh trước mọi nhiễu động nhỏ!
  3. **Khi $h > h_c$ (Đánh bắt quá mức — Thảm họa sụp đổ):** Toàn bộ đường parabol chìm hẳn xuống dưới trục hoành, tức $f(P) < 0$ với mọi $P$. Hệ **không còn điểm cân bằng nào nữa**, và đàn cá chắc chắn sụp đổ về $0$ (tuyệt chủng) bất kể ban đầu nhiều cá đến đâu. Hiện tượng hai điểm cân bằng tiến lại gần nhau, va chạm rồi cùng biến mất khi tham số $h$ vượt ngưỡng $h_c$ được gọi là **Rẽ nhánh Yên ngựa – Nút (Saddle-Node Bifurcation)**.`,
          lookFor: `Bạn hãy kéo thanh trượt **tốc độ đánh bắt \`h\`** bên phải qua các mốc \`0 → 80 → 100 → 120\` (với $r = 0.4, K = 1000$ nên ngưỡng tới hạn là $h_c = 100$): hãy quan sát hai điểm cân bằng trượt lại gần nhau, hợp nhất tại \`P = 500\` đúng lúc \`h = 100\`, rồi **biến mất hoàn toàn** ngay khi \`h > 100\`.`,
          sim: {
            kind: 'phase-line',
            title: 'Thí nghiệm Rẽ nhánh Đánh bắt: Kéo h vượt ngưỡng h_c = rK/4 = 100',
            context: 'Bài toán **quản lý đánh bắt cá**: đàn cá $x(t)$ tăng trưởng theo Logistic với tốc độ nội tại $r = 0.4$ và sức chứa hồ $K = 1000$, đồng thời bị đánh bắt đều đặn $h$ đơn vị/năm: $\\dot{x} = 0.4x(1 - x/1000) - h$. Hãy khảo sát số lượng và tính ổn định của các điểm cân bằng khi thay đổi sản lượng đánh bắt $h$.',
            expr: 'r*x*(1-x/K) - h',
            r: 0.4, K: 1000, h: 80,
            xMin: -50, xMax: 1200,
            showHarvestSlider: true
          }
        },
        {
          id: 'l8-b3',
          phase: '🔬 Cơ chế',
          phaseTone: 'violet',
          title: 'Giải số Phương trình Vi phân: Từ Euler, Heun (RK2) đến RK4 & Tính A-stable',
          narrative: `Xét **Bài toán Giá trị Ban đầu (Initial Value Problem — viết tắt là IVP)** tổng quát: tìm hàm số $x(t)$ thỏa mãn phương trình vi phân $\\dot{x} = f(t, x)$ kèm điều kiện xuất phát $x(t_0) = x_0$.

Trong thực tế khoa học và kỹ thuật, phần lớn các ODE (ví dụ phương trình biến đổi khí hậu $\\dot{x} = 0.004(2t+1) + 0.002x$ hay hệ phi tuyến phức tạp) không có công thức nghiệm giải tích đơn giản. Lúc này ta dùng **phương pháp giải số (Numerical Method)**: chia trục thời gian thành các mốc cách đều $t_n = t_0 + n h$ (trong đó $h > 0$ gọi là **bước nhảy thời gian**), rồi tính xấp xỉ nối tiếp các giá trị $x_1, x_2, \\dots$ gần đúng với nghiệm thật $x(t_n)$.

Độ chính xác của một phương pháp được đo bằng **bậc sai số toàn cục $O(h^p)$**: nếu bậc $p$ càng cao, việc thu nhỏ bước nhảy $h$ sẽ làm sai số giảm đi càng nhanh theo lũy thừa $h^p$. Dưới đây là ba phương pháp **tường minh (Explicit)** kinh điển — gọi là *tường minh* vì ta tính thẳng được $x_{n+1}$ từ thông tin đã biết ở bước $n$ mà không phải giải phương trình ẩn:

1. **Phương pháp Euler (Bậc 1 — Sai số toàn cục $O(h)$):**
   Ta giả định độ dốc giữ nguyên không đổi trên toàn đoạn $[t_n, t_n + h]$ bằng đúng độ dốc tại đầu đoạn $k_1 = f(t_n, x_n)$:
   $$x_{n+1} = x_n + h\\, f(t_n, x_n)$$
   Vì đi thẳng theo tiếp tuyến đầu đoạn, nếu đường cong nghiệm uốn cong mạnh thì kết quả sẽ lệch khá nhanh; giảm $h$ đi 2 lần chỉ làm sai số giảm 2 lần.

2. **Phương pháp Heun / Cải tiến Euler (RK2 — Sai số toàn cục $O(h^2)$):**
   Áp dụng ý tưởng **Dự đoán – Hiệu chỉnh**: tính độ dốc đầu đoạn $k_1 = f(t_n, x_n)$, đi thử một bước Euler tới điểm dự đoán $\\tilde{x} = x_n + h k_1$, đo độ dốc tại cuối đoạn $k_2 = f(t_n + h, \\tilde{x})$, rồi lấy **trung bình cộng hai độ dốc**:
   $$x_{n+1} = x_n + \\frac{h}{2}(k_1 + k_2)$$

3. **Phương pháp Runge–Kutta Bậc 4 (RK4 — Sai số toàn cục $O(h^4)$):**
   Đo độ dốc tại **4 vị trí** dọc theo đoạn $[t_n, t_n + h]$ (đầu đoạn $k_1$, hai lần ước lượng tại giữa đoạn $k_2, k_3$, và cuối đoạn $k_4$):
   $$k_1 = f(t_n, x_n), \\qquad k_2 = f\\left(t_n + \\frac{h}{2},\\; x_n + \\frac{h}{2}k_1\\right)$$
   $$k_3 = f\\left(t_n + \\frac{h}{2},\\; x_n + \\frac{h}{2}k_2\\right), \\qquad k_4 = f(t_n + h,\\; x_n + h k_3)$$
   Sau đó lấy trung bình có trọng số (giống quy tắc Simpson):
   $$x_{n+1} = x_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$$
   Nhờ bậc sai số $O(h^4)$, chỉ cần giảm $h$ đi 10 lần thì sai số của RK4 giảm mạnh tới **$10^4 = 10.000$ lần**!`,
          theorem: {
            title: '📐 Định nghĩa A-stable & Chứng minh mọi RK Tường minh đều KHÔNG A-stable (Đề HK201)',
            body: `**Định nghĩa bài toán thử và tính ổn định A-stable:** Xét phương trình thử chuẩn $\\dot{x} = \\lambda x$ với hằng số phức $\\lambda$ có phần thực âm ($\\text{Re}(\\lambda) < 0$). Nghiệm đúng $x(t) = x_0 e^{\\lambda t}$ luôn tắt dần về $0$ khi $t \\to \\infty$. Đặt $z = \\lambda h$; khi áp dụng một phương pháp số một bước vào phương trình thử này, ta luôn thu được dạng $x_{n+1} = \\Phi(z)\\, x_n$, trong đó $\\Phi(z)$ gọi là **hàm ổn định**. Một phương pháp được gọi là **A-stable (ổn định chữ A)** nếu nghiệm số của nó cũng luôn hội tụ về $0$ (tức $|\\Phi(z)| \\le 1$) với **mọi** bước nhảy $h > 0$ miễn là $\\text{Re}(\\lambda) < 0$ (nghĩa là miền ổn định phủ kín toàn bộ nửa mặt phẳng trái $\\text{Re}(z) < 0$).\n\n**Chứng minh:** Với mọi phương pháp **Runge–Kutta tường minh** $s$ bậc (như Euler: $\\Phi(z) = 1 + z$, Heun: $\\Phi(z) = 1 + z + z^2/2$, hay RK4), hàm ổn định $\\Phi(z)$ luôn là một **đa thức khác hằng** theo $z$. Vì mọi đa thức khác hằng đều thỏa $|\\Phi(z)| \\to \\infty$ khi $|z| \\to \\infty$, nên miền $|\\Phi(z)| \\le 1$ luôn là một miền bị chặn, không thể bao phủ toàn bộ nửa mặt phẳng trái vô hạn $\\text{Re}(z) < 0$. Do đó, **không có phương pháp RK tường minh nào đạt tính chất A-stable**!`
          },
          lookFor: `Khung bên phải là **Bài tập 3.3 (Lecture 3)**: phương trình Logistic $\\dot{x} = 0.5x(1 - x/100)$ với $x_0 = 10$. Bạn hãy bấm lần lượt các nút bước nhảy **$h = 1.0 \\to 0.5 \\to 0.25$** để thấy ngay ở bước nhảy khá thô $h = 1$, RK4 (\`23.1939\`) đã sát gần như tuyệt đối với nghiệm chính xác (\`23.1969\`), trong khi Euler (\`20.6988\`) sai lệch hơn 2.5 đơn vị.`,
          sim: {
            kind: 'num-ode',
            title: 'So sánh trực quan Euler vs Heun (RK2) vs RK4 vs Nghiệm chính xác',
            context: 'Bài toán giá trị ban đầu **IVP Logistic (Ex 3.3)**: tìm $x(t)$ trên đoạn $t \\in [0, 2]$ thỏa mãn $\\dot{x} = 0.5x(1 - x/100)$ và $x(0) = 10$. Vì bài này biết trước nghiệm giải tích chính xác, ta dùng nó làm thước đo để so sánh trực tiếp sai số của Euler, Heun (RK2) và RK4 khi thay đổi bước nhảy $h$.',
            expr: '0.5*x*(1-x/100)',
            x0: 10, t0: 0, tEnd: 2, h: 1,
            exactKind: 'logistic', r: 0.5, K: 100
          },
          check: {
            question: 'Khi giải số một bài toán ODE bằng phương pháp RK4 với bước nhảy $h = 0.2$, ta thu được sai số toàn cục khoảng $0.0016$. Nếu giảm bước nhảy xuống một nửa ($h = 0.1$), sai số toàn cục ước lượng sẽ giảm còn khoảng bao nhiêu?',
            options: [
              'Khoảng $0.0008$ (giảm 2 lần)',
              'Khoảng $0.0004$ (giảm 4 lần)',
              'Khoảng $0.0001$ (giảm $2^4 = 16$ lần)'
            ],
            answer: 2,
            explanation: 'Phương pháp RK4 có bậc sai số toàn cục là $O(h^4)$. Khi giảm bước nhảy $h$ đi 2 lần, sai số giảm theo hệ số $2^4 = 16$ lần, tức là $0.0016 / 16 = 0.0001$.'
          },
          bridge: `**🔗 Kết nối sang Bài 9:** Ta đã thấy một ODE 1D tự trị bị giới hạn trên một trục thẳng nên không thể dao động tuần hoàn. Khi mở rộng lên **2 chiều** với hai đại lượng $(x(t), y(t))$ cùng tương tác liên tục — chẳng hạn Thỏ và Cáo trong cùng một hệ sinh thái — ta bước vào không gian hình học phong phú của **Mặt phẳng Pha 2D, Nullclines và Ma trận Jacobian** ở Bài 9.`
        }
      ]
    },

    /* ======================================================================
       BÀI 9: HỆ ODE 2D, MẶT PHẲNG PHA, NULLCLINES & MA TRẬN JACOBIAN
       ====================================================================== */
    {
      id: 'ode-2d',
      part: 'II',
      number: 9,
      title: 'Bài 9: Hệ ODE 2D — Mặt phẳng Pha, Nullclines, Jacobian & 6 Loại Cân bằng',
      shortTitle: '9. ODE 2D & Jacobian',
      tagline: 'Từ trường vector và đường đẳng độ dốc đến Tuyến tính hóa bằng Ma trận Jacobian, Parabol Poincaré (τ, Δ) và các mô hình sinh thái',
      conceptChain: 'Hệ ODE 2D (ẋ=f, ẏ=g) → Mặt phẳng Pha & Trường vector → Nullclines f=0, g=0 → Tuyến tính hóa Jacobian J(x*,y*) → λ² − τλ + Δ = 0 → 6 loại cân bằng Poincaré → Volterra & Cạnh tranh',
      prereq: 'Bài 8: ODE 1D, đạo hàm & tiêu chuẩn f\'(x*) < 0',
      leadsTo: '🎉 Hoàn thành toàn bộ giáo trình CO2011! Chuyển sang Tab 2 luyện 110 câu đề thi!',
      beats: [
        {
          id: 'l9-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Hệ ODE 2D, Mặt phẳng Pha (Phase Plane) & Đường Nullclines',
          narrative: `Khi hai đại lượng $x(t)$ và $y(t)$ cùng biến thiên liên tục và ảnh hưởng lẫn nhau theo thời gian (ví dụ số lượng con mồi $x$ và số lượng thú săn mồi $y$ trong cùng một khu rừng), mô hình toán học của chúng là một **Hệ Phương trình Vi phân 2D tự trị**:
$$\\frac{dx}{dt} = f(x, y), \\qquad \\frac{dy}{dt} = g(x, y)$$

Phần lớn các hệ ODE 2D phi tuyến không thể giải ra công thức tường minh cho $x(t)$ và $y(t)$. Thay vì vẽ hai đồ thị riêng biệt theo thời gian $t$, ta loại bỏ trục thời gian ra khỏi hình vẽ và theo dõi trực tiếp vị trí cặp trạng thái $(x(t), y(t))$ trên mặt phẳng tọa độ $Oxy$ — gọi là **Mặt phẳng Pha (Phase Plane)**.

Trên mặt phẳng pha, ta có hai công cụ trực quan giúp đọc toàn bộ dáng điệu dòng chảy mà không cần giải nghiệm:

1. **Trường vector / Trường hướng (Vector Field):** Tại mỗi điểm $(x, y)$, cặp vận tốc $\\big(f(x, y),\\; g(x, y)\\big)$ tạo thành một mũi tên chỉ hướng và độ lớn vận tốc tức thời của hệ. Khi thả một hạt tại điểm xuất phát $(x_0, y_0)$, hạt sẽ trôi xuôi theo các mũi tên đó để vẽ nên một **quỹ đạo pha**.
2. **Đường Nullclines (Đường đẳng độ dốc):** Tên gọi *nullcline* xuất phát từ *null* (bằng 0) và *cline* (độ dốc) — đây là các đường cong mà trên đó một trong hai thành phần vận tốc bị triệt tiêu:
   - **$x$-nullcline** là tập các điểm thỏa **$f(x, y) = 0$** (vẽ bằng nét đứt màu xanh dương). Vì $\\dot{x} = 0$, quỹ đạo không di chuyển sang ngang nên mọi mũi tên dòng chảy đi qua đường này đều **thẳng đứng** (hướng lên hoặc xuống).
   - **$y$-nullcline** là tập các điểm thỏa **$g(x, y) = 0$** (vẽ bằng nét đứt màu vàng cam). Vì $\\dot{y} = 0$, quỹ đạo không di chuyển lên xuống nên mọi mũi tên dòng chảy đi qua đường này đều **nằm ngang** (hướng sang trái hoặc phải).
   - **Điểm cân bằng (Critical Point / Equilibrium):** Chính là mọi **giao điểm giữa một $x$-nullcline và một $y$-nullcline**, nơi cả $f(x^*, y^*) = 0$ và $g(x^*, y^*) = 0$ đồng thời xảy ra.`,
          lookFor: `Khung bên phải là **Mô hình Thú săn mồi – Con mồi Lotka–Volterra (Ex 4.1)**: $\\dot{x} = x(2 - y)$ (con mồi $x$ tự sinh trưởng theo hệ số $2$ và bị săn bắt tỷ lệ với $xy$) và $\\dot{y} = y(-1 + x)$ (thú săn mồi $y$ giảm đi khi thiếu thức ăn và sinh trưởng nhờ ăn con mồi). Hãy quan sát hai đường nullcline cắt nhau tại $(0, 0)$ và $(1, 2)$, rồi **nhấp vào bất kỳ vị trí nào trên mặt phẳng pha** để thả thêm quỹ đạo và xem chúng xoay vòng tròn kín quanh $(1, 2)$.`,
          sim: {
            kind: 'phase-plane',
            title: 'Mặt phẳng Pha Lotka–Volterra (Click bất kỳ để thả quỹ đạo!)',
            context: 'Mô hình **Thú săn mồi – Con mồi Lotka–Volterra (Ex 4.1)**: gọi $x(t) \\ge 0$ là số lượng con mồi (VD: thỏ) và $y(t) \\ge 0$ là số lượng thú săn mồi (VD: cáo), tuân theo hệ $\\dot{x} = x(2 - y)$, $\\dot{y} = y(-1 + x)$. Mô phỏng vẽ trường hướng, hai đường nullcline ($\\dot{x}=0, \\dot{y}=0$) và quỹ đạo từ các trạng thái ban đầu trên mặt phẳng $(x, y)$.',
            fExpr: 'x*(2 - y)',
            gExpr: 'y*(-1 + x)',
            xMin: 0, xMax: 4, yMin: 0, yMax: 5,
            seeds: [[2, 1], [1.5, 2.5]]
          }
        },
        {
          id: 'l9-b2',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'amber',
          title: 'Tuyến tính hóa bằng Ma trận Jacobian & Nguồn gốc 6 Loại Điểm cân bằng (τ, Δ)',
          narrative: `Ở Bài 8 (hệ 1D), để xét tính ổn định gần điểm cân bằng $x^*$, ta dùng đạo hàm $f'(x^*)$ nhằm xấp xỉ hàm phi tuyến bằng đường tiếp tuyến. Trong hệ 2D, ta áp dụng chính ý tưởng đó: đặt độ lệch nhỏ $u = x - x^*$ và $v = y - y^*$ quanh điểm cân bằng $(x^*, y^*)$, rồi khai triển Taylor bậc nhất theo hai biến (bỏ qua các số hạng bậc hai rất nhỏ). Quá trình này gọi là **Tuyến tính hóa (Linearization)**, đưa hệ phi tuyến về hệ tuyến tính $\\dot{\\vec{u}} = J(x^*, y^*)\\,\\vec{u}$, trong đó **Ma trận Jacobian** $2\\times 2$ đóng vai trò đạo hàm tổng quát của hệ:
$$J(x^*, y^*) = \\begin{pmatrix} \\frac{\\partial f}{\\partial x} & \\frac{\\partial f}{\\partial y} \\\\[4pt] \\frac{\\partial g}{\\partial x} & \\frac{\\partial g}{\\partial y} \\end{pmatrix}_{(x^*, y^*)}$$

Để biết quỹ đạo gần $(x^*, y^*)$ hút vào, đẩy ra hay xoay vòng, ta tìm các **trị riêng $\\lambda$** của ma trận $J$. Đặt **Vết** $\\tau = \\text{tr } J = J_{11} + J_{22}$ và **Định thức** $\\Delta = \\det J = J_{11}J_{22} - J_{12}J_{21}$, phương trình đặc trưng có dạng vô cùng gọn:
$$\\det(J - \\lambda I) = \\lambda^2 - \\tau\\lambda + \\Delta = 0 \\implies \\lambda_{1,2} = \\frac{\\tau \\pm \\sqrt{\\tau^2 - 4\\Delta}}{2}$$

**Cách hiểu 6 loại điểm cân bằng trên Biểu đồ Poincaré $(\\tau, \\Delta)$ mà không cần học vẹt:**
Nhớ rằng nghiệm của hệ tuyến tính là tổ hợp của $e^{\\lambda_1 t}$ và $e^{\\lambda_2 t}$. Đặc biệt, khi nghiệm là số phức liên hợp $\\lambda = \\alpha \\pm i\\beta$ (với $\\alpha = \\tau/2$), theo công thức Euler ta có $e^{(\\alpha \\pm i\\beta)t} = e^{\\alpha t}(\\cos\\beta t \\pm i\\sin\\beta t)$: phần ảo $\\beta$ tạo ra **chuyển động xoay vòng**, còn dấu của phần thực $\\alpha = \\tau/2$ quyết định bán kính vòng xoay co vào ($\\tau < 0$), phình ra ($\\tau > 0$) hay giữ nguyên ($\\tau = 0$). Từ đó cả 6 vùng hiện ra hoàn toàn logic:
1. **Khi $\\Delta = \\lambda_1\\lambda_2 < 0$:** Hai trị riêng thực **trái dấu** (một hướng hút vào theo $\\lambda_1 < 0$, một hướng đẩy ra theo $\\lambda_2 > 0$). Điểm cân bằng là **Điểm Yên ngựa (Saddle)** và luôn **không ổn định**.
2. **Khi $\\Delta > 0$:** Hai trị riêng có cùng dấu phần thực, được quyết định trọn vẹn bởi dấu của $\\tau = \\lambda_1 + \\lambda_2$:
   - Nếu **$\\tau < 0$** (phần thực âm $\\implies$ **ổn định tiệm cận**): khi $\\tau^2 \\ge 4\\Delta$ (hai nghiệm thực âm) ta có **Nút ổn định (Stable Node)**; khi $\\tau^2 < 4\\Delta$ (nghiệm phức) ta có **Xoáy ổn định (Stable Spiral)**.
   - Nếu **$\\tau = 0$** (nghiệm thuần ảo $\\pm i\\sqrt{\\Delta}$): ta có **Tâm (Center — ổn định trung tính)**, quỹ đạo xoay theo các đường cong kín.
   - Nếu **$\\tau > 0$** (phần thực dương $\\implies$ **không ổn định**): khi $\\tau^2 < 4\\Delta$ là **Xoáy không ổn định (Unstable Spiral)**, còn khi $\\tau^2 \\ge 4\\Delta$ là **Nút không ổn định (Unstable Node)**.`,
          theorem: {
            title: '📐 Định lý Tuyến tính hóa (Hartman–Grobman)',
            body: `Một điểm cân bằng $(x^*, y^*)$ được gọi là **hyperbolic** nếu mọi trị riêng của ma trận Jacobian $J(x^*, y^*)$ đều có phần thực khác $0$ ($\\text{Re}(\\lambda) \\neq 0$). Định lý Hartman–Grobman khẳng định rằng quanh mọi điểm cân bằng hyperbolic, cấu trúc quỹ đạo của hệ phi tuyến giống hệt cấu trúc của hệ tuyến tính hóa $\\dot{\\vec{u}} = J(x^*, y^*)\\vec{u}$. *(Riêng trường hợp biên không hyperbolic như **Tâm $\\tau = 0$**, các số hạng bậc cao có thể biến tâm thành xoáy rất chậm, nên cần kiểm tra thêm đại lượng bảo toàn như trong Lotka–Volterra.)*`
          },
          lookFor: `Khung bên phải hiển thị **Biểu đồ Poincaré $(\\tau, \\Delta)$** cùng parabol ranh giới $\\Delta = \\tau^2 / 4$. Bạn hãy bấm lần lượt từng điểm cân bằng **E1(0,0)** và **E2(1,2)**, hoặc đổi sang hai hệ mẫu **Xoáy ổn định** và **Yên ngựa** để quan sát chấm đỏ dịch chuyển chính xác vào từng miền phân loại.`,
          sim: {
            kind: 'phase-plane',
            title: 'Soi Ma trận Jacobian J(x*, y*) & Biểu đồ Poincaré 6 Loại (τ, Δ)',
            context: 'Cho một hệ ODE 2D tự trị $\\dot{x} = f(x, y),\\; \\dot{y} = g(x, y)$ (chọn trong $3$ hệ mẫu phía dưới). Vấn đề cần khảo sát là tuyến tính hóa hệ tại từng điểm cân bằng $(x^*, y^*)$ bằng ma trận Jacobian $J$, rồi đặt cặp $(\\tau, \\Delta)$ lên parabol Poincaré để phân loại dáng điệu quỹ đạo lân cận.',
            fExpr: 'x*(2 - y)',
            gExpr: 'y*(-1 + x)',
            xMin: 0, xMax: 4, yMin: 0, yMax: 5,
            seeds: [[2, 1], [1.5, 2.5]],
            showPoincare: true,
            presets: [
              { label: 'Lotka–Volterra (Saddle + Center)', fExpr: 'x*(2 - y)', gExpr: 'y*(-1 + x)', xMin: 0, xMax: 4, yMin: 0, yMax: 5, seeds: [[2, 1], [1.5, 2.5]] },
              { label: 'Xoáy ổn định (τ<0, Δ>τ²/4)', fExpr: '-0.5*x - 2*y', gExpr: '2*x - 0.5*y', xMin: -4, xMax: 4, yMin: -4, yMax: 4, seeds: [[3, 0], [-3, 1]] },
              { label: 'Yên ngựa (Δ < 0)', fExpr: 'x', gExpr: '-y', xMin: -3, xMax: 3, yMin: -3, yMax: 3, seeds: [[0.3, 2.5], [-0.3, 2.5], [0.3, -2.5]] }
            ]
          }
        },
        {
          id: 'l9-b3',
          phase: '🔗 Kết nối',
          phaseTone: 'emerald',
          title: 'Ứng dụng Đỉnh cao: Nguyên lý Đánh bắt Volterra & Mô hình Cạnh tranh 2 Loài',
          narrative: `Nhờ công cụ Nullclines và Ma trận Jacobian vừa xây dựng, Toán học giúp ta lý giải trọn vẹn hai hiện tượng sinh thái học nổi tiếng trong Lecture 4:

**1. Nghịch lý Nguyên lý Volterra (Đánh bắt trong hệ Thú săn mồi – Con mồi):**
Trong Thế chiến thứ nhất, ngư dân biển Adriatic phải tạm ngừng đánh bắt cá — nhưng nghịch lý thay, tỷ lệ **cá mập săn mồi ($y$)** lại tăng vọt trong khi **cá mồi ($x$)** giảm xuống! Để giải thích hiện tượng này, Vito Volterra đưa hoạt động đánh bắt đồng đều với cường độ $\\varepsilon > 0$ vào mô hình Lotka–Volterra (mỗi đơn vị thời gian, cùng một tỷ lệ $\\varepsilon$ của cả hai loài bị lưới đánh bắt bắt đi, tương ứng thêm số hạng $-\\varepsilon x$ và $-\\varepsilon y$):
$$\\dot{x} = x(a - by - \\varepsilon), \\qquad \\dot{y} = y(-c + dx - \\varepsilon)$$
Giải hệ $f = 0, g = 0$ để tìm điểm cân bằng nội mới (cũng chính là mức trung bình dài hạn của hai quần thể):
$$x^* = \\frac{c + \\varepsilon}{d} \\quad (\\text{TĂNG so với } c/d), \\qquad y^* = \\frac{a - \\varepsilon}{b} \\quad (\\text{GIẢM so với } a/b)$$
Kết luận bất ngờ: việc đánh bắt đồng đều cả hai loài lại **làm tăng số lượng trung bình của con mồi $x^*$ và làm giảm số lượng thú săn mồi $y^*$**! Nguyên lý này cũng giải thích vì sao việc phun thuốc trừ sâu diệt cả sâu hại lẫn thiên địch đôi khi lại khiến sâu hại bùng phát dữ dội hơn.

**2. Mô hình Cạnh tranh 2 Loài (Competing Species — Lecture 4):**
Khi hai loài $x$ và $y$ cùng tranh giành chung một nguồn thức ăn hoặc lãnh thổ, tốc độ tăng trưởng của mỗi loài đều bị cản trở bởi cả **cạnh tranh nội loài** (cùng loài giành tài nguyên với nhau, hệ số $a_1, a_2$) lẫn **cạnh tranh chéo** (do loài kia gây ra, hệ số $b_1, b_2$):
$$\\dot{x} = x(r_1 - a_1 x - b_1 y), \\qquad \\dot{y} = y(r_2 - b_2 x - a_2 y)$$
Tùy theo tương quan giữa cạnh tranh nội loài và cạnh tranh chéo, hai đường nullcline tuyến tính cắt nhau tạo nên **hai kịch bản sinh thái đối lập**:
- **Cùng tồn tại ổn định (Coexistence — $a_1 a_2 > b_1 b_2$):** Cạnh tranh nội loài mạnh hơn cạnh tranh chéo. Phân tích Jacobian cho thấy điểm cân bằng nội là **Nút ổn định (Stable Node)**, nên cả hai loài có thể chung sống bền vững lâu dài.
- **Lưỡng ổn / Loại trừ cạnh tranh (Bistability — $a_1 a_2 < b_1 b_2$):** Cạnh tranh chéo quá gay gắt. Điểm cân bằng nội biến thành **Điểm Yên ngựa (Saddle)** không ổn định, còn hai điểm cân bằng trên hai trục lại ổn định. Khi đó hai loài không thể cùng tồn tại — loài nào có lợi thế ban đầu sẽ loại trừ hoàn toàn loài kia khỏi hệ sinh thái!`,
          lookFor: `Bạn hãy bấm chuyển đổi lần lượt giữa 3 kịch bản sinh thái bên phải: **Cạnh tranh Lưỡng ổn (Saddle nội)**, **Cạnh tranh Cùng tồn tại (Stable Node)** và **Nguyên lý Volterra ($\\varepsilon = 0.4$)**. Đặc biệt trong kịch bản Lưỡng ổn, hãy thử nhấp thả quỹ đạo ở hai phía khác nhau của đường chéo $y = x$ để thấy loài nào nhỉnh hơn lúc đầu sẽ đẩy loài kia về tuyệt chủng!`,
          sim: {
            kind: 'phase-plane',
            title: 'So sánh 3 Kịch bản Sinh thái: Volterra Fishing, Cùng tồn tại & Lưỡng ổn',
            context: 'Cho hai quần thể sinh học $x(t)$ và $y(t)$ cùng tương tác liên tục trong một môi trường (cạnh tranh tài nguyên hoặc săn mồi – con mồi có đánh bắt). Ta dùng mặt phẳng pha, nullclines và Jacobian để xác định xem dài hạn hai loài **chung sống ổn định**, **loại trừ lẫn nhau** hay **dịch chuyển mức trung bình**.',
            fExpr: 'x*(3 - x - 2*y)',
            gExpr: 'y*(3 - 2*x - y)',
            xMin: 0, xMax: 4, yMin: 0, yMax: 4,
            seeds: [[0.6, 0.4], [0.4, 0.6], [2.5, 2.1], [2.1, 2.5]],
            showPoincare: true,
            presets: [
              { label: '⚔ Cạnh tranh Lưỡng ổn (Saddle nội)', fExpr: 'x*(3 - x - 2*y)', gExpr: 'y*(3 - 2*x - y)', xMin: 0, xMax: 4, yMin: 0, yMax: 4, seeds: [[0.6, 0.4], [0.4, 0.6], [2.5, 2.1], [2.1, 2.5]] },
              { label: '🌿 Cạnh tranh Cùng tồn tại (Stable Node)', fExpr: 'x*(3 - x - y)', gExpr: 'y*(2 - 0.5*x - y)', xMin: 0, xMax: 4, yMin: 0, yMax: 3.5, seeds: [[0.5, 0.4], [3.2, 0.5], [0.4, 2.8]] },
              { label: '🎣 Nguyên lý Volterra (ε = 0.4)', fExpr: 'x*(2 - y - 0.4)', gExpr: 'y*(-1 + x - 0.4)', xMin: 0, xMax: 4.5, yMin: 0, yMax: 4.5, seeds: [[2.2, 1.0], [1.2, 2.4]] }
            ]
          },
          check: {
            question: 'Tại một điểm cân bằng $(x^*, y^*)$ của hệ ODE 2D, ma trận Jacobian có vết $\\tau = \\text{tr } J = -4$ và định thức $\\Delta = \\det J = 5$. Điểm cân bằng này thuộc loại nào?',
            options: [
              'Nút ổn định (Stable Node)',
              'Xoáy ổn định (Stable Spiral — vì $\\Delta > 0, \\tau < 0$ và $\\tau^2 - 4\\Delta = 16 - 20 = -4 < 0$)',
              'Điểm Yên ngựa (Saddle)'
            ],
            answer: 1,
            explanation: 'Kiểm tra tuần tự theo 3 bước: ta có $\\Delta = 5 > 0$ (nên không phải Yên ngựa), $\\tau = -4 < 0$ (nên hệ ổn định tiệm cận), và biệt thức $\\tau^2 - 4\\Delta = (-4)^2 - 4(5) = -4 < 0$ cho hai trị riêng phức liên hợp $-2 \\pm i$. Do đó điểm cân bằng là **Xoáy ổn định (Stable Spiral)**.'
          },
          bridge: `**🏆 Chúc mừng bạn đã hoàn thành trọn vẹn lộ trình 9 Bài giảng Từ Gốc đến Ngọn của môn Mô hình hóa Toán học (CO2011)!**\nBây giờ bạn đã nắm vững bức tranh thống nhất của cả hai học phần: từ các hệ thống **trạng thái rời rạc hữu hạn (Automata)** đến các **hệ động lực rời rạc 1D/2D** và **hệ vi phân liên tục 1D/2D**. Bạn hãy bấm **📝 Luyện đề chương này** hoặc **🧪 Mở Lab** để thực hành ngay trên 110 câu đề thi thật của HCMUT!`
        }
      ]
    }
  ];

  if (!global.LectureCurriculum) {
    global.LectureCurriculum = { LESSONS: [] };
  }
  global.LectureCurriculum.LESSONS.push(...PART2_LESSONS);
})(typeof window !== 'undefined' ? window : globalThis);
