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
      tagline: 'Mô tả quy luật thay đổi theo từng bước thời gian, chứng minh nghiệm đóng, kiểm định |f\'(x*)| < 1 và cơ chế sinh ra Chaos',
      conceptChain: 'Quy luật đổi Δa_n → Tuyến tính a_{n+1}=r·a_n+b → Dịch biến tìm nghiệm đóng → Phi tuyến & Cobweb → Khai triển Taylor ⇒ |f\'(x*)|<1 → Nhân đôi chu kỳ & Chaos (r>2.57)',
      prereq: 'Khởi đầu Học phần II (Hệ Động lực)',
      leadsTo: 'Bài 7: Hệ Sai phân 2D (Ma trận Markov & Dịch bệnh SIR)',
      beats: [
        {
          id: 'l6-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Ngôn ngữ của Sự Thay đổi: Phương trình Sai phân aₙ₊₁ = f(aₙ)',
          narrative: `Nhiều hiện tượng thực tế thay đổi theo **từng nhịp thời gian rời rạc**: số dư sổ tiết kiệm sau mỗi tháng, nồng độ thuốc Digoxin trong máu sau mỗi ngày uống thuốc, hay số lượng cá thể sinh vật qua từng mùa sinh sản.

Thay vì cố đoán công thức $a_n$ theo $n$ ngay từ đầu (thường rất khó), nhà mô hình hóa luôn viết **luật biến thiên giữa 2 bước kề nhau**:
$$\\Delta a_n = a_{n+1} - a_n = \\text{(lượng tăng)} - \\text{(lượng giảm)} \\iff a_{n+1} = f(a_n)$$

Ví dụ kinh điển **Bài toán Liều thuốc Digoxin (Lecture 1 — Ex 1.2)**: mỗi ngày thận đào thải 30% lượng thuốc cũ (còn lại 70%, tức nhân $r = 0.7$), và bệnh nhân uống thêm một viên liều $b = 2.25\\text{ mg}$. Ngay lập tức ta có phương trình:
$$a_{n+1} = 0.7\\, a_n + 2.25, \\qquad a_0 = 0$$
Câu hỏi quan trọng nhất của Hệ Động lực là: **Dài hạn ($n \\to \\infty$), hệ sẽ hội tụ về một mức an toàn hay bùng nổ quá liều?**`,
          theorem: {
            title: '📐 Chứng minh Nghiệm đóng Tuyến tính aₙ₊₁ = r·aₙ + b (r ≠ 1)',
            body: `**Bước 1 — Tìm Điểm cân bằng $a^*$** (nơi hệ đứng yên $a_{n+1} = a_n = a^*$):\n$$a^* = r a^* + b \\implies a^* = \\frac{b}{1 - r}$$\n**Bước 2 — Đặt độ lệch so với cân bằng $d_n = a_n - a^*$:**\n$$d_{n+1} = a_{n+1} - a^* = (r a_n + b) - (r a^* + b) = r(a_n - a^*) = r\\, d_n$$\nĐộ lệch $d_n$ là một **cấp số nhân thuần túy** nên $d_n = r^n d_0$! Suy ra công thức nghiệm đóng tuyệt đẹp:\n$$a_n = a^* + r^n(a_0 - a^*) = \\frac{b}{1-r} + r^n\\left(a_0 - \\frac{b}{1-r}\\right)$$\n**Hệ quả Ổn định tức thì:** Vì $r^n \\to 0 \\iff |r| < 1$, ta có:\n- $|r| < 1$: hội tụ về $a^*$ (đơn điệu nếu $0 < r < 1$; dao động tắt dần nếu $-1 < r < 0$).\n- $|r| > 1$: phân kỳ xa $a^*$ (như bài toán vay nợ lãi suất $r = 1.015 > 1$!).`
          },
          lookFor: `Bên phải là mô phỏng trực tiếp $a_{n+1} = r a_n + b$. Hãy bấm thử các kịch bản **Digoxin ($r=0.7$)**, **Dao động tắt dần ($r=-0.7$)** và **Vay mua nhà ($r=1.005$)** rồi kéo thanh trượt \`r\` qua mốc \`1.0\` để chứng kiến quỹ đạo đổi từ hội tụ sang phân kỳ!`,
          sim: {
            kind: 'linear-1d',
            title: 'Phòng thí nghiệm Sai phân 1D Tuyến tính: aₙ₊₁ = r·aₙ + b',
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
          title: 'Thế giới Phi tuyến & Đồ thị Mạng nhện (Cobweb Diagram)',
          narrative: `Nếu dân số tăng không giới hạn ($a_{n+1} = (1+r)a_n$), chẳng mấy chốc sinh vật sẽ phủ kín Trái Đất! Trong thực tế, nguồn tài nguyên có giới hạn (sức chứa $K$), nên tốc độ tăng giảm dần khi quần thể tiến gần $K$ — sinh ra **Mô hình Logistic Rời rạc** (sau khi chuẩn hóa $u_n = a_n / K$):
$$u_{n+1} = f(u_n) = u_n + r\\, u_n(1 - u_n)$$

Phương trình phi tuyến này **không còn công thức nghiệm đóng đơn giản** nữa! Làm sao ta nhìn thấy toàn bộ tương lai của $u_n$?
Ta dùng một kỹ thuật hình học cực kỳ trực quan gọi là **Đồ thị Cobweb (Mạng nhện)**:
1. Vẽ đồng thời hai đường: đường cong **$y = f(x)$** và đường chéo **$y = x$**.
2. **Giao điểm** của hai đường chính là các **điểm cân bằng $x^*$** (vì $f(x^*) = x^*$). Với Logistic, ta có 2 giao điểm: $u^* = 0$ (tuyệt chủng) và $u^* = 1$ (đạt sức chứa $K$).
3. Bắt đầu từ $(u_0, 0)$:
   - Gióng **THẲNG ĐỨNG** lên đường cong $y = f(x)$ $\\implies$ chạm điểm $(u_0, u_1)$.
   - Gióng **NẰM NGANG** sang đường chéo $y = x$ $\\implies$ chạm điểm $(u_1, u_1)$ (chuyển tung độ $u_1$ thành hoành độ mới!).
   - Lặp lại: **Dọc lên đường cong $\\to$ Ngang sang đường chéo** tạo thành hình cầu thang (đơn điệu) hoặc hình mạng nhện xoắn ốc (dao động)!`,
          lookFor: `Hãy quan sát đồ thị **Cobweb** bên phải ở $r = 1.5$ (Ex 1.3): đường nét đứt đi **dọc lên $y=f(x)$ rồi ngang sang $y=x$**, xoáy vào trong hội tụ về điểm cân bằng $u^* = 1$. Bấm nút **$r = 0.8$** để thấy hình bậc thang hội tụ đơn điệu!`,
          sim: {
            kind: 'cobweb-chaos',
            title: 'Đồ thị Mạng nhện (Cobweb) & Biểu đồ Phân nhánh Logistic',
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
          title: 'Tiêu chuẩn Ổn định |f\'(x*)| < 1 (Bằng Taylor) & Con đường đến Hỗn loạn (Chaos)',
          narrative: `Tại sao ở $r = 0.8$ mạng nhện hội tụ dạng cầu thang, ở $r = 1.5$ xoáy vào, còn ở $r = 2.2$ lại bung ra dao động mãi giữa 2 giá trị?

Hãy **chứng minh bằng Khai triển Taylor bậc 1** xung quanh điểm cân bằng $x^*$ (đặt nhiễu nhỏ $\\varepsilon_n = x_n - x^*$):
$$x_{n+1} = f(x^* + \\varepsilon_n) \\approx \\underbrace{f(x^*)}_{=\\,x^*} + f'(x^*)\\,\\varepsilon_n \\implies \\varepsilon_{n+1} \\approx f'(x^*)\\,\\varepsilon_n$$
Nhiễu nhỏ $\\varepsilon_n$ tuân theo **chính xác hệ tuyến tính ở Bước 1** với hệ số nhân là độ dốc $f'(x^*)$! Vì vậy:
- **$|f'(x^*)| < 1$:** Nhiễu co về $0 \\implies x^*$ **Ổn định (Hút)**. Cụ thể: $0 < f'(x^*) < 1$ hội tụ đơn điệu; $-1 < f'(x^*) < 0$ xoáy tắt dần!
- **$|f'(x^*)| > 1$:** Nhiễu phình to $\\implies x^*$ **Không ổn định (Đẩy)**.

Áp dụng ngay cho Logistic $f(u) = u + ru(1-u) \\implies f'(u) = 1 + r - 2ru$:
- Tại $u^* = 0$: $f'(0) = 1 + r > 1$ (với mọi $r > 0$) $\\implies$ luôn **Không ổn định**.
- Tại $u^* = 1$: $f'(1) = 1 - r$. Điểm $u^* = 1$ ổn định $\\iff |1 - r| < 1 \\iff \\mathbf{0 < r < 2}$!
- **Kỳ quan khi tăng $r$ vượt qua $2$:**
  - $r > 2$: $f'(1) < -1$, $u^* = 1$ mất ổn định và rẽ nhánh thành **Chu kỳ 2 (Period-2 cycle)**!
  - $r > 2.449$: nhân đôi tiếp thành **Chu kỳ 4**, rồi **8, 16, 32...** (Thác nhân đôi chu kỳ Feigenbaum).
  - **$r > 2.57$:** bước vào **Hỗn loạn (Chaos)** — một phương trình hoàn toàn tất định nhưng quỹ đạo không bao giờ lặp lại và **cực nhạy với điều kiện ban đầu** (chỉ sai $0.001$ ở $u_0$ mà sau 15 bước hai quỹ đạo khác hẳn nhau)!`,
          lookFor: `Hãy **kéo từ từ thanh trượt $r$** bên phải từ \`0.8 → 1.5 → 2.2 → 2.5 → 2.8\` (hoặc bấm các nút chế độ nhanh) và quan sát vạch đỏ trượt trên **Biểu đồ Phân nhánh (Bifurcation)** cùng **so sánh 2 quỹ đạo $u_0 = 0.200$ vs $u_0 = 0.201$** trong chế độ Chaos!`,
          sim: {
            kind: 'cobweb-chaos',
            title: 'Kéo tham số r để Chứng kiến Nhân đôi Chu kỳ & Hiệu ứng Cánh bướm Chaos',
            expr: 'x + r*x*(1-x)',
            r: 2.8,
            a0: 0.2,
            steps: 32,
            showSensitivity: true
          },
          check: {
            question: 'Với ánh xạ Logistic $u_{n+1} = u_n + r u_n(1 - u_n)$, tại giá trị $r = 1.8$ thì điểm cân bằng $u^* = 1$ có tính chất gì?',
            options: [
              'Ổn định đơn điệu (tiến thẳng vào 1 không dao động)',
              'Ổn định dao động tắt dần (vì $f\'(1) = 1 - 1.8 = -0.8 \\in (-1, 0)$)',
              'Mất ổn định và rơi vào Chu kỳ 2'
            ],
            answer: 1,
            explanation: 'Ta tính $f\'(1) = 1 - r = 1 - 1.8 = -0.8$. Vì $|-0.8| < 1$ nên ổn định, và vì dấu âm ($-0.8 < 0$) nên quỹ đạo **dao động tắt dần** quanh $1$!'
          },
          bridge: `**🔗 Kết nối sang Bài 7:** Ta vừa làm chủ hệ rời rạc 1 biến số. Khi có **2 hay nhiều đại lượng tương tác lẫn nhau** (xe di chuyển qua lại giữa Hà Nội & Sài Gòn, người khỏe $S$ lây sang người nhiễm $I$ và hồi phục $R$), phương trình vô hướng nâng cấp thành **Hệ Sai phân 2D & Ma trận Markov** ở Bài 7!`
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
      tagline: 'Từ chuyển dịch giữa 2 thành phố đến quy luật tổng cột bằng 1, phân bố dừng độc lập với điều kiện đầu và ngưỡng bùng phát R₀',
      conceptChain: 'Hai trạng thái tương tác → Ma trận Markov theo CỘT → Vector riêng λ₁ = 1 & Steady State → Tốc độ hội tụ λ₂ → Dịch bệnh SIR phi tuyến → Ngưỡng bùng phát R₀ = aS₀/r',
      prereq: 'Bài 6: Hệ sai phân 1D, điểm cân bằng và sự hội tụ',
      leadsTo: 'Bài 8: Chuyển bước thời gian Δt → 0 sang Phương trình Vi phân Liên tục (ODE 1D)',
      beats: [
        {
          id: 'l7-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Mô hình Thuê xe & Quy ước Ma trận Markov theo CỘT',
          narrative: `Xét bài toán kinh điển của Lecture 1: một hãng cho thuê xe có 2 chi nhánh **Hà Nội ($h_n$)** và **Sài Gòn ($s_n$)** với tổng 1400 xe:
- Trong số xe ở **Hà Nội**, cuối tháng có **70% ở lại Hà Nội** và **30% chạy vào Sài Gòn**.
- Trong số xe ở **Sài Gòn**, cuối tháng có **60% ở lại Sài Gòn** và **40% chạy ra Hà Nội**.

Viết tường minh số xe tháng sau $n+1$ theo tháng hiện tại $n$:
$$\\begin{cases} h_{n+1} = 0.7\\, h_n + 0.4\\, s_n \\\\ s_{n+1} = 0.3\\, h_n + 0.6\\, s_n \\end{cases} \\iff \\begin{pmatrix} h_{n+1} \\\\ s_{n+1} \\end{pmatrix} = \\underbrace{\\begin{pmatrix} 0.7 & 0.4 \\\\ 0.3 & 0.6 \\end{pmatrix}}_{A} \\begin{pmatrix} h_n \\\\ s_n \\end{pmatrix}$$

**Bản chất của Ma trận Markov (Stochastic Matrix) theo CỘT:**
- **Cột 1** $\\binom{0.7}{0.3}$ mô tả *số phận của 100% xe xuất phát từ Hà Nội* $\\implies$ tổng cột 1 = $0.7 + 0.3 = 1$.
- **Cột 2** $\\binom{0.4}{0.6}$ mô tả *số phận của 100% xe xuất phát từ Sài Gòn* $\\implies$ tổng cột 2 = $0.4 + 0.6 = 1$.
- Hệ quả tức thì: **tổng số xe được bảo toàn tuyệt đối** qua mọi tháng ($h_{n+1} + s_{n+1} = h_n + s_n = N$)!`,
          theorem: {
            title: '📐 Chứng minh Công thức Trạng thái dừng & Độc lập Điều kiện Đầu',
            body: `Tại trạng thái dừng $(x^*, y^*)$, luồng xe rời $X \\to Y$ phải **bằng đúng** luồng xe chảy về $Y \\to X$. Đặt $p = 1 - a_{11}$ (tỉ lệ rời $X$) và $q = a_{12}$ (tỉ lệ từ $Y$ vào $X$):\n$$p\\, x^* = q\\, y^* \\quad \\text{và} \\quad x^* + y^* = N \\implies x^* = \\frac{q}{p+q} N, \\qquad y^* = \\frac{p}{p+q} N$$\n**Tại sao dù ban đầu dồn hết 1400 xe ở Hà Nội hay Sài Gòn đều hội tụ về CÙNG MỘT ĐÍCH $(800, 600)$?**\nTính trị riêng của $A$: vì tổng mỗi cột bằng $1$, luôn có **$\\lambda_1 = 1$** (ứng với vector riêng phân bố dừng $\\vec{v}^*$) và **$\\lambda_2 = \\text{tr } A - 1 = a_{11} + a_{22} - 1$**. Với $A$ dương, $|\\lambda_2| < 1$ nên mọi sai lệch so với $\\vec{v}^*$ đều tắt theo $\\lambda_2^n \\to 0$!`
          },
          lookFor: `Bên phải là mô phỏng thuê xe Hà Nội – Sài Gòn. Hãy bấm thử cả **3 nút điều kiện đầu khác nhau** — \`(1400, 0)\`, \`(0, 1400)\`, \`(700, 700)\` — để tận mắt chứng kiến **mọi đường cong đều đổ dồn về đúng $(800, 600)$** với $\\lambda_2 = 0.3$!`,
          sim: {
            kind: 'markov-2d',
            title: 'Độc lập Điều kiện Đầu của Chuỗi Markov 2×2 (Hà Nội ↔ Sài Gòn)',
            a11: 0.7, a12: 0.4, a21: 0.3, a22: 0.6,
            x0: 1400, y0: 0, steps: 18,
            labelX: 'Hà Nội', labelY: 'Sài Gòn'
          }
        },
        {
          id: 'l7-b2',
          phase: '🔬 Cơ chế',
          phaseTone: 'rose',
          title: 'Dịch bệnh SIR Rời rạc: Tính Phi tuyến a·Sₙ·Iₙ & Ngưỡng Bùng phát R₀',
          narrative: `Không phải hệ 2D/3D nào cũng tuyến tính như Markov! Trong dịch tễ học, số ca lây nhiễm mới phụ thuộc vào **số lần tiếp xúc giữa người khỏe ($S_n$) và người đang bệnh ($I_n$)** — theo *Định luật Tác dụng Khối lượng (Law of Mass Action)*, số tiếp xúc tỉ lệ với tích **$S_n \\cdot I_n$**:
$$\\begin{cases} S_{n+1} = S_n - a\\, S_n I_n \\\\ I_{n+1} = I_n + a\\, S_n I_n - r\\, I_n \\\\ R_{n+1} = R_n + r\\, I_n \\end{cases}$$
trong đó $a$ là hệ số lây truyền và $r = 1/T_{\\text{rec}}$ là tỉ lệ hồi phục mỗi bước thời gian.

**Câu hỏi sống còn của Y tế Công cộng: Khi nào dịch bùng phát, và khi nào dịch đạt đỉnh rồi tắt?**
Nhìn thẳng vào phương trình biến thiên số ca nhiễm $\\Delta I_n = I_{n+1} - I_n = (a S_n - r) I_n$:
1. **Dịch bùng phát ngay từ bước đầu** ($I_1 > I_0$) $\\iff a S_0 - r > 0 \\iff$ **Hệ số lây cơ bản**
   $$R_0 = \\frac{a S_0}{r} > 1$$
2. **Đỉnh dịch đạt được** khi $S_n$ giảm xuống chạm **ngưỡng miễn dịch cộng đồng** $S_n = r / a$. Sau đó $a S_n < r$ khiến $\\Delta I_n < 0$ và dịch tự thoái trào **ngay cả khi vẫn còn rất nhiều người chưa từng mắc bệnh ($S_\\infty > 0$)!**`,
          lookFor: `Bên phải là **Mô hình SIR Đề HK192** ($N=500, S_0=499, I_0=1, a=0.004, r=0.2$). Hãy kéo thanh trượt **hệ số lây \`a\`** hoặc **tỉ lệ hồi phục \`r\`** để quan sát trực tiếp điều xảy ra khi **$R_0 = aS_0/r$ vượt qua ngưỡng \`1.0\`**!`,
          sim: {
            kind: 'sir-2d',
            title: 'Phòng thí nghiệm Dịch bệnh SIR — Khám phá Ngưỡng R₀ = 1',
            S0: 499, I0: 1, R0: 0,
            a: 0.004, r: 0.2, steps: 22
          },
          check: {
            question: 'Trong mô hình SIR rời rạc với $S_0 = 500$, $a = 0.001$ và thời gian hồi phục trung bình là $5$ ngày ($r = 1/5 = 0.2$). Dịch có bùng phát không và $R_0$ bằng bao nhiêu?',
            options: [
              'Có bùng phát, vì $R_0 = 0.001 \\times 500 / 0.2 = 2.5 > 1$',
              'Không bùng phát, vì $R_0 = 0.5 < 1$',
              'Chỉ bùng phát nếu $I_0 > 50$'
            ],
            answer: 0,
            explanation: 'Ta tính $R_0 = \\frac{a S_0}{r} = \\frac{0.001 \\times 500}{0.2} = 2.5 > 1$ ⇒ số ca nhiễm tăng ngay từ ngày đầu (không phụ thuộc $I_0 > 0$ lớn hay nhỏ)!'
          },
          bridge: `**🔗 Kết nối sang Bài 8:** Cho đến giờ, thời gian vẫn nhảy cóc từng bước $n = 0, 1, 2, \\dots$ Chuyện gì xảy ra nếu ta cho bước thời gian $\\Delta t \\to 0$ để mô tả các quá trình diễn ra **liên tục từng khoảnh khắc** (nhiệt độ nguội dần, phóng xạ phân rã, cá sinh trưởng liên tục)? Phép sai phân biến thành **Đạo hàm $\\dot{x} = dx/dt$** — mở ra thế giới **Phương trình Vi phân (ODE)** ở Bài 8!`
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
      tagline: 'Từ Δt → 0 đến phương trình tự trị, hiểu vì sao ODE 1D không bao giờ Chaos, ngưỡng h_c = rK/4 và sai số O(h) vs O(h⁴)',
      conceptChain: 'Δx/Δt → dx/dt = f(x) → Malthus / Newton / Logistic → Đường pha (Phase Line) & f\'(x*) < 0 → Rẽ nhánh Đánh bắt h_c = rK/4 → Giải số Euler / Heun / RK4 & A-stability',
      prereq: 'Bài 6–7: Hệ rời rạc 1D & 2D, khái niệm ổn định',
      leadsTo: 'Bài 9: Hệ ODE 2D, Mặt phẳng pha, Nullclines & Ma trận Jacobian',
      beats: [
        {
          id: 'l8-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Bước nhảy sang Thời gian Liên tục: Ý nghĩa hình học của Đường pha (Phase Line)',
          narrative: `Khi thời gian trôi liên tục, luật biến thiên viết dưới dạng **Phương trình Vi phân Thường (ODE) 1D tự trị**:
$$\\frac{dx}{dt} = \\dot{x} = f(x)$$
Đừng bị đạo hàm làm choáng ngợp! Hãy đọc $\\dot{x} = f(x)$ bằng trực giác vật lý thuần túy:
> *"Hãy tưởng tượng một hạt chuyển động trên trục số $Ox$. Tại vị trí $x$, vận tốc tức thời của hạt chính là $f(x)$!"*
- Nơi nào **$f(x) > 0$**: vận tốc dương $\\implies$ hạt trôi **sang PHẢI** ($x$ tăng).
- Nơi nào **$f(x) < 0$**: vận tốc âm $\\implies$ hạt trôi **sang TRÁI** ($x$ giảm).
- Nơi nào **$f(x^*) = 0$**: vận tốc bằng $0 \\implies$ **Điểm cân bằng** (hạt đứng yên mãi mãi!).

**Khác biệt ĐỘNG TRỜI giữa ODE 1D (Liên tục) và Sai phân 1D (Bài 6):**
Trên một đường thẳng 1 chiều liên tục, vì quỹ đạo $x(t)$ liên tục không thể nhảy cóc vượt qua một điểm cân bằng $x^*$, nên **$x(t)$ chỉ có thể tăng đơn điệu, giảm đơn điệu, hoặc đứng yên**!
- **HỆ QUẢ SỐC:** Một ODE 1D tự trị **KHÔNG BAO GIỜ có thể dao động tuần hoàn hay hỗn loạn (Chaos)**! (Để có dao động cần ít nhất 2D ở Bài 9; để có Chaos liên tục cần ít nhất **3D** như hệ Lorenz!)
- **Tiêu chuẩn ổn định cũng đổi hẳn:** Ở rời rạc ta cần $|f'(x^*)| < 1$, còn ở liên tục ta chỉ cần **$f'(x^*) < 0$** (bên trái $f>0$ đẩy sang phải, bên phải $f<0$ đẩy sang trái $\\implies$ kẹp chặt hạt vào $x^*$!).`,
          lookFor: `Bên phải là **Bài tập 3.1 (Hiệu ứng Allee): $\\dot{x} = x(4-x)(x-1)$** có 3 cân bằng \`0, 1, 4\`. Hãy nhìn trục Đường pha bên dưới đồ thị: mũi tên kẹp chặt vào **\`0\`** (ổn định — tuyệt chủng nếu quần thể dưới ngưỡng \`1\`!) và **\`4\`** (ổn định — sức chứa), còn **\`1\`** bị mũi tên đẩy ra 2 phía (không ổn định — ngưỡng sống còn Allee)!`,
          sim: {
            kind: 'phase-line',
            title: 'Đồ thị f(x) & Đường pha (Phase Line) — Hiệu ứng Allee Ex 3.1',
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
          title: 'Mô hình Đánh bắt Logistic & Thảm họa Rẽ nhánh tại h_c = rK/4',
          narrative: `Xét một đàn cá sinh trưởng theo Logistic nhưng bị con người đánh bắt với tốc độ không đổi $h$ tấn/năm:
$$\\frac{dP}{dt} = f(P) = r P\\left(1 - \\frac{P}{K}\\right) - h$$

Hãy dùng hình học đồ thị parabol để **chứng minh ngưỡng sụp đổ kinh điển**:
- Đồ thị $g(P) = rP(1 - P/K)$ là một **parabol úp ngược** đi qua $0$ và $K$, đạt đỉnh cao nhất tại đúng trung điểm **$P = K/2$** với chiều cao cực đại:
  $$h_c = g\\left(\\frac{K}{2}\\right) = r\\frac{K}{2}\\left(1 - \\frac{1}{2}\\right) = \\mathbf{\\frac{rK}{4}}$$
- Khi trừ đi hằng số $h$, ta đang **kéo cả đồ thị parabol tụt xuống một đoạn $h$**:
  1. **$0 < h < h_c$:** Parabol vẫn cắt trục hoành tại **2 điểm cân bằng** $P_1 < P_2$: $P_2$ ổn định (cá sống bền vững), $P_1$ không ổn định (ngưỡng tối thiểu).
  2. **$h = h_c = rK/4$:** Hai điểm cân bằng chập lại thành **1 điểm bán ổn định (semi-stable)** tại $P^* = K/2$ (hiện tượng *Saddle-Node Bifurcation*!).
  3. **$h > h_c$:** Cả parabol chìm hẳn xuống dưới trục hoành ($f(P) < 0$ với mọi $P$) $\\implies$ **không còn điểm cân bằng nào**, đàn cá sụp đổ về $0$ (tuyệt chủng bất kể ban đầu nhiều cá đến đâu)!`,
          lookFor: `Hãy **kéo thanh trượt đánh bắt \`h\`** bên phải từ \`0 → 80 → 100 → 120\` (với $r=0.4, K=1000 \\implies h_c = 100$): bạn sẽ tận mắt nhìn 2 chấm cân bằng trượt lại gần nhau, hợp nhất tại \`P = 500\` đúng lúc \`h = 100\`, rồi **biến mất hoàn toàn** khi \`h > 100\`!`,
          sim: {
            kind: 'phase-line',
            title: 'Thí nghiệm Rẽ nhánh Đánh bắt: Kéo h vượt ngưỡng h_c = rK/4 = 100',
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
          title: 'Khi không thể tích phân bằng tay: Tư duy Hình học của Euler, Heun (RK2) & RK4',
          narrative: `Nhiều phương trình vi phân thực tế (như hiệu ứng nhà kính $\\dot{x} = 0.004(2t+1) + 0.002x$) không dễ giải tích hoặc cần mô phỏng bằng máy tính. Ta chia thời gian thành bước nhỏ $h$ và xấp xỉ $x_{n+1}$ từ $x_n$:

1. **Phương pháp Euler (Bậc 1 — Sai số toàn cục $O(h)$):**
   Giả sử độ dốc giữ nguyên suốt cả đoạn $[t_n, t_n+h]$ bằng độ dốc ngay đầu đoạn $k_1 = f(t_n, x_n)$:
   $$x_{n+1} = x_n + h\\, f(t_n, x_n)$$
   *Nhược điểm:* Đường cong càng cong, bước nhảy theo tiếp tuyến càng trượt lệch nhanh! Giảm $h$ đi 2 lần chỉ giảm sai số đi 2 lần.

2. **Phương pháp Heun / Cải tiến Euler (RK2 — Sai số $O(h^2)$):**
   Ý tưởng **Dự đoán – Hiệu chỉnh**: tính độ dốc đầu đoạn $k_1 = f(t_n, x_n)$, đi thử 1 bước Euler tới điểm dự đoán $\\tilde{x} = x_n + h k_1$, đo độ dốc cuối đoạn $k_2 = f(t_n + h, \\tilde{x})$, rồi lấy **trung bình cộng 2 độ dốc**:
   $$x_{n+1} = x_n + \\frac{h}{2}(k_1 + k_2)$$

3. **Phương pháp Runge–Kutta Bậc 4 (RK4 — Sai số $O(h^4)$):**
   Đo độ dốc tại **4 điểm** (đầu đoạn $k_1$, hai lần tại giữa đoạn $k_2, k_3$, cuối đoạn $k_4$) rồi lấy trung bình trọng số Simpson:
   $$x_{n+1} = x_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$$
   *Sức mạnh đáng kinh ngạc:* Giảm $h$ đi 10 lần $\\implies$ sai số RK4 giảm **$10^4 = 10.000$ lần**!`,
          theorem: {
            title: '📐 Hàm ổn định Φ(z) & Lý do RK tường minh KHÔNG A-stable (Đề HK201)',
            body: `Thay bài toán thử chuẩn $\\dot{x} = \\lambda x$ (đặt $z = \\lambda h$) vào mọi phương pháp Runge–Kutta tường minh bậc $s$, ta luôn thu được $x_{n+1} = \\Phi(z)\\, x_n$ trong đó **$\\Phi(z)$ là một ĐA THỨC theo $z$** (VD Euler: $\\Phi(z) = 1+z$; Heun: $1+z+z^2/2$).\nVì mọi đa thức khác hằng đều có $|\\Phi(z)| \\to \\infty$ khi $|z| \\to \\infty$, miền ổn định $|\\Phi(z)| \\le 1$ luôn bị chặn, **không thể phủ trọn nửa mặt phẳng trái $\\text{Re}(z) < 0$** $\\implies$ **MỌI RK TƯỜNG MINH ĐỀU KHÔNG A-STABLE!**`
          },
          lookFor: `Bên phải là **Bài tập 3.3 (Lecture 3): Logistic $\\dot{x} = 0.5x(1-x/100), x_0=10$**. Hãy bấm lần lượt các nút bước nhảy **$h = 1.0 \\to 0.5 \\to 0.25$** để thấy tại sao ngay ở bước thô $h=1$, RK4 (\`23.1939\`) đã bám gần khít nghiệm chính xác (\`23.1969\`) trong khi Euler (\`20.6988\`) lệch hơn 2.5 đơn vị!`,
          sim: {
            kind: 'num-ode',
            title: 'So sánh trực quan Euler vs Heun (RK2) vs RK4 vs Nghiệm chính xác',
            expr: '0.5*x*(1-x/100)',
            x0: 10, t0: 0, tEnd: 2, h: 1,
            exactKind: 'logistic', r: 0.5, K: 100
          },
          check: {
            question: 'Khi chạy phương pháp RK4 với bước nhảy $h = 0.2$ cho sai số khoảng $0.0016$, nếu giảm bước nhảy xuống một nửa ($h = 0.1$) thì sai số toàn cục ước lượng giảm còn bao nhiêu?',
            options: [
              'Khoảng $0.0008$ (giảm 2 lần)',
              'Khoảng $0.0004$ (giảm 4 lần)',
              'Khoảng $0.0001$ (giảm $2^4 = 16$ lần!)'
            ],
            answer: 2,
            explanation: 'RK4 có bậc chính xác toàn cục $O(h^4)$: giảm $h$ đi 2 lần sẽ giảm sai số theo hệ số $2^4 = 16$ lần ($0.0016 / 16 = 0.0001$)!'
          },
          bridge: `**🔗 Kết nối sang Bài 9:** Ta đã thấy ODE 1D không bao giờ dao động được vì bị giam trên đường thẳng 1 chiều. Khi mở rộng lên **2 chiều $(x(t), y(t))$** — như Thỏ và Cáo cùng sống trong một khu rừng — mặt phẳng pha 2D mở ra cả một vũ trụ hình học mới: **Nullclines, Chu trình kín, Xoáy ổn định, Yên ngựa và Ma trận Jacobian** ở Bài 9!`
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
      tagline: 'Từ trường hướng và đường đẳng độ dốc đến Định lý Tuyến tính hóa Jacobian, Parabol Poincaré (τ, Δ) và Nguyên lý Volterra',
      conceptChain: 'Hệ 2D (ẋ=f, ẏ=g) → Nullclines f=0, g=0 → Giao điểm là Cân bằng → Tuyến tính hóa Jacobian J(x*,y*) → λ² − τλ + Δ = 0 → Parabol Poincaré 6 kiểu → Lotka–Volterra & Cạnh tranh',
      prereq: 'Bài 8: ODE 1D, đạo hàm & tiêu chuẩn f\'(x*) < 0',
      leadsTo: '🎉 Hoàn thành toàn bộ giáo trình CO2011! Chuyển sang Tab 2 luyện 110 câu đề thi!',
      beats: [
        {
          id: 'l9-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Mặt phẳng Pha & Nullclines: Đọc bản đồ dòng chảy mà không cần giải nghiệm',
          narrative: `Xét một hệ 2 phương trình vi phân tự trị tương tác với nhau:
$$\\frac{dx}{dt} = f(x, y), \\qquad \\frac{dy}{dt} = g(x, y)$$
Thay vì vẽ 2 đồ thị riêng lẻ $x(t)$ và $y(t)$ theo thời gian, ta vẽ trực tiếp **quỹ đạo điểm $(x(t), y(t))$ trên Mặt phẳng Pha (Phase Plane) $Oxy$**: tại mỗi điểm $(x, y)$, vector $(f(x,y),\\; g(x,y))$ chính là **mũi tên dòng chảy** cho biết hệ đang trôi về hướng nào!

**Vũ khí phân tích hình học tối thượng — Nullclines (Đường đẳng độ dốc):**
1. **$x$-nullcline ($f(x, y) = 0$ — nét đứt xanh dương):** Trên đường này $\\dot{x} = 0$, nên mọi mũi tên dòng chảy đều **THẲNG ĐỨNG** (chỉ lên hoặc xuống).
2. **$y$-nullcline ($g(x, y) = 0$ — nét đứt vàng cam):** Trên đường này $\\dot{y} = 0$, nên mọi mũi tên dòng chảy đều **NẰM NGANG** (chỉ sang trái hoặc phải).
3. **Giao điểm của $x$-nullcline và $y$-nullcline** thỏa đồng thời $f = 0$ và $g = 0$ $\\implies$ chính là tất cả các **Điểm cân bằng (Critical Points) $(x^*, y^*)$**!`,
          lookFor: `Bên phải là **Mô hình Thú săn mồi – Con mồi Lotka–Volterra (Ex 4.1)**: $\\dot{x} = x(2-y),\\; \\dot{y} = y(-1+x)$. Hãy nhìn 2 đường nullcline cắt nhau tại $(0,0)$ và $(1,2)$, rồi **CLICK vào bất kỳ điểm nào trên đồ thị** để thả thêm quỹ đạo mới và xem chúng xoay vòng tròn kín quanh $(1, 2)$!`,
          sim: {
            kind: 'phase-plane',
            title: 'Mặt phẳng Pha Lotka–Volterra (Click bất kỳ để thả quỹ đạo!)',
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
          narrative: `Giống như ở 1D ta dùng đạo hàm $f'(x^*)$ để soi kính lúp gần điểm cân bằng, ở 2D ta dùng **khai triển Taylor bậc 1 hai biến** gần $(x^*, y^*)$ — đạo hàm của một hệ 2 phương trình 2 biến chính là **Ma trận Jacobian $2\\times 2$**:
$$J(x^*, y^*) = \\begin{pmatrix} \\frac{\\partial f}{\\partial x} & \\frac{\\partial f}{\\partial y} \\\\[4pt] \\frac{\\partial g}{\\partial x} & \\frac{\\partial g}{\\partial y} \\end{pmatrix}_{(x^*, y^*)}$$

Đặt **Vết** $\\tau = \\text{tr } J = J_{11} + J_{22}$ và **Định thức** $\\Delta = \\det J = J_{11}J_{22} - J_{12}J_{21}$. Phương trình đặc trưng tìm trị riêng $\\lambda$ có dạng siêu gọn:
$$\\det(J - \\lambda I) = \\lambda^2 - \\tau\\lambda + \\Delta = 0 \\implies \\lambda_{1,2} = \\frac{\\tau \\pm \\sqrt{\\tau^2 - 4\\Delta}}{2}$$

**Nhìn vào công thức nghiệm bậc 2 trên, cả Biểu đồ Poincaré (6 loại cân bằng) hiện ra tự nhiên không cần học vẹt:**
1. **$\\Delta = \\lambda_1\\lambda_2 < 0$:** Hai trị riêng thực **trái dấu** (1 hướng hút vào, 1 hướng đẩy ra) $\\implies$ **Điểm Yên ngựa (Saddle — luôn Không ổn định!)**.
2. **$\\Delta > 0$** (hai trị riêng cùng dấu phần thực, quyết định bởi dấu của $\\tau = \\lambda_1 + \\lambda_2$):
   - **$\\tau < 0$** (phần thực âm $\\implies$ **Ổn định tiệm cận**): nếu $\\tau^2 \\ge 4\\Delta$ (nghiệm thực) là **Nút ổn định**; nếu $\\tau^2 < 4\\Delta$ (nghiệm phức) là **Xoáy ổn định**!
   - **$\\tau = 0$** (nghiệm thuần ảo $\\pm i\\sqrt{\\Delta}$): **Tâm (Center — Ổn định trung tính**, quỹ đạo xoay vòng kín!).
   - **$\\tau > 0$** (phần thực dương $\\implies$ **Không ổn định**): **Xoáy không ổn định** ($\\tau^2 < 4\\Delta$) hoặc **Nút không ổn định** ($\\tau^2 \\ge 4\\Delta$).`,
          theorem: {
            title: '📐 Định lý Tuyến tính hóa (Hartman–Grobman)',
            body: `Gần một điểm cân bằng hyperbolic ($\\text{Re}(\\lambda) \\neq 0$), dáng điệu quỹ đạo của hệ phi tuyến giống hệt hệ tuyến tính $\\dot{\\vec{u}} = J(x^*, y^*)\\vec{u}$. (Riêng trường hợp biên **Tâm $\\tau = 0$** cần kiểm tra thêm đại lượng bảo toàn như trong Lotka–Volterra!)`
          },
          lookFor: `Bên phải đang hiển thị **Biểu đồ Poincaré $(\\tau, \\Delta)$** kèm parabol $\\Delta = \\tau^2/4$. Hãy bấm lần lượt các nút **E1(0,0)** và **E2(1,2)** (hoặc chuyển sang **Hệ Xoáy ổn định**, **Hệ Yên ngựa**) để xem chấm đỏ nhảy đúng sang từng vùng trên mặt phẳng $(\\tau, \\Delta)$!`,
          sim: {
            kind: 'phase-plane',
            title: 'Soi Ma trận Jacobian J(x*, y*) & Biểu đồ Poincaré 6 Loại (τ, Δ)',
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
          title: 'Ứng dụng Đỉnh cao: Nguyên lý Đánh bắt Volterra & Cạnh tranh 2 Loài',
          narrative: `Chính từ phân tích điểm cân bằng Jacobian 2D, Toán học giải mã được những nghịch lý sinh thái nổi tiếng từng gây chấn động giới khoa học:

1. **Nghịch lý Nguyên lý Volterra (Đánh bắt trong hệ Thú săn mồi – Con mồi):**
   Trong Thế chiến I, ngư dân biển Adriatic ngừng đánh bắt cá — kỳ lạ thay tỉ lệ **cá mập săn mồi ($y$)** lại *tăng vọt* còn **cá mồi ($x$)** giảm! Khi đánh bắt trở lại với cường độ $\\varepsilon > 0$:
   $$\\dot{x} = x(a - by - \\varepsilon), \\qquad \\dot{y} = y(-c + dx - \\varepsilon)$$
   Giải điểm cân bằng nội mới:
   $$x^* = \\frac{c + \\varepsilon}{d} \\;(\\text{TĂNG!}), \\qquad y^* = \\frac{a - \\varepsilon}{b} \\;(\\text{GIẢM!})$$
   Đánh bắt đồng đều cả hai loài **làm LỢI cho con mồi $x^*$ và làm HẠI thú săn mồi $y^*$** (giải thích vì sao phun thuốc trừ sâu diệt cả sâu lẫn thiên địch đôi khi làm sâu bùng phát mạnh hơn!).

2. **Mô hình Cạnh tranh 2 Loài (Competing Species — Lecture 4):**
   Tùy thuộc cường độ cạnh tranh giữa 2 loài so với cạnh tranh nội loài, 2 đường nullcline cắt nhau tạo ra **2 kịch bản đối lập**:
   - **Cùng tồn tại ổn định (Coexistence — Stable Node nội):** mỗi loài tự cản trở chính mình mạnh hơn cản trở loài kia $\\implies$ mọi quỹ đạo hội tụ về điểm cân bằng nội!
   - **Lưỡng ổn / Loại trừ cạnh tranh (Bistability — Saddle nội):** cạnh tranh chéo quá mạnh $\\implies$ điểm cân bằng nội là **Yên ngựa (Saddle)**, hai loài không thể sống chung — loài nào có lợi thế ban đầu sẽ đẩy loài kia tới tuyệt chủng!`,
          lookFor: `Hãy bấm chuyển đổi giữa 3 kịch bản sinh thái kinh điển bên phải: **Nguyên lý Volterra ($\\varepsilon=0.4$)**, **Cạnh tranh Cùng tồn tại**, và **Cạnh tranh Lưỡng ổn (Saddle nội)** — rồi click thả quỹ đạo ở hai bên đường phân cách trong mô hình Lưỡng ổn để thấy 2 loài triệt tiêu nhau!`,
          sim: {
            kind: 'phase-plane',
            title: 'So sánh 3 Kịch bản Sinh thái: Volterra Fishing, Cùng tồn tại & Lưỡng ổn',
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
            question: 'Tại một điểm cân bằng $(x^*, y^*)$ của hệ ODE 2D, ma trận Jacobian có $\\tau = \\text{tr } J = -4$ và $\\Delta = \\det J = 5$. Điểm cân bằng này thuộc loại nào?',
            options: [
              'Nút ổn định (Stable Node)',
              'Xoáy ổn định (Stable Spiral — vì $\\Delta > 0, \\tau < 0$ và $\\tau^2 - 4\\Delta = 16 - 20 = -4 < 0$)',
              'Điểm Yên ngựa (Saddle)'
            ],
            answer: 1,
            explanation: 'Kiểm tra theo 3 bước: $\\Delta = 5 > 0$ (không phải Saddle), $\\tau = -4 < 0$ (ổn định tiệm cận), biệt thức $\\tau^2 - 4\\Delta = (-4)^2 - 4(5) = -4 < 0$ (trị riêng phức liên hợp $-2 \\pm i$) $\\implies$ **Xoáy ổn định (Stable Spiral)**!'
          },
          bridge: `**🏆 Chúc mừng bạn đã hoàn thành trọn vẹn lộ trình 9 Bài giảng Từ Gốc đến Ngọn của CO2011!**\nBây giờ bạn đã thấy bức tranh thống nhất toàn môn học: từ **trạng thái rời rạc hữu hạn (Automata)** sang **hệ động lực rời rạc 1D/2D** và **hệ vi phân liên tục 1D/2D**. Hãy bấm **📝 Luyện đề phần này (Tab 2)** hoặc **🧪 Thực hành tại Lab** ở thanh dưới để chinh phục 110 câu đề thi thật HCMUT!`
        }
      ]
    }
  ];

  if (!global.LectureCurriculum) {
    global.LectureCurriculum = { LESSONS: [] };
  }
  global.LectureCurriculum.LESSONS.push(...PART2_LESSONS);
})(typeof window !== 'undefined' ? window : globalThis);
