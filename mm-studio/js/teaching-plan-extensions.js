/* ==========================================================================
   Math Modelling Visual Studio — Teaching Plan HK261 Reference Extensions
   Grounded in ALL verified Teaching Plan sources:
     • Official Assignment Brief v1.0 (Appendix A 8 Ownership-Check MCQs,
       Rubric 100%, Hanum-Romliyah-Bakhtiar 2015, M4 Directions A/B/C)
     • Dynamical-Systems Mind-Map (instructor diagram)
     • FLAT / TAFL MCQ PDF, Calculus §8.6 Logistic Exercises
     • Instructor Sample MCQ Outcome (40 advanced LP/ILP/Dynamics MCQs)
     • Textbooks: Linz Ch. 1–4, Rosen Ch. 13, Kandar 2016, Elaydi 2005,
       Giordano Ch. 1, 11, 12, Matousek & Gartner, Nemhauser & Wolsey
   Cleanly tags all beyond-slide textbook extensions with tier: 'advanced'
   so Basic and Advanced progress bars track independently.
   Zero-build, 100% file:// safe IIFE exposing window.TeachingPlanExtensions.
   ========================================================================== */
(function (global) {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ========================================================================
     1. ENRICH ASSIGNMENT DATA (Hanum 2015, Official Rubric, M4 Directions A/B/C)
     ======================================================================== */
  if (global.AssignmentData && global.AssignmentData.SECTIONS) {
    const AD = global.AssignmentData;
    AD.SECTIONS.overview.cards.push({
      id: 'ov-hanum-rubric',
      badge: '4. Nguồn bài báo gốc & Rubric Chấm điểm Chính thức (Teaching Plan)',
      title: 'So sánh với bài báo nền tảng Hanum, Romliyah & Bakhtiar (2015) và cơ chế tính hệ số sở hữu cá nhân $f \\in [0.5, 1.1]$',
      markdown: `### A. Bài báo tham khảo chính: Hanum, Romliyah & Bakhtiar (2015)
Trong *Teaching Plan HK261* (Sheet 3 — Resources & Links), tài liệu nền tảng của Bài tập lớn IAP là bài báo *"Exam Invigilators Assignment Problem: A Goal Programming Approach"* (*Applied Mathematical Sciences*, 2015). Bài báo gốc mô hình hóa bài toán phân công giám thị tại ĐH Nông nghiệp Bogor bằng **Quy hoạch Mục tiêu (Non-Preemptive Goal Programming)**:
- Phân chia giám thị thành 3 loại (cán bộ hành chính, trợ giảng, sinh viên năm cuối), quy định tối đa 25 thí sinh/giám thị ($P_i = \\lceil M_i / 25 \\rceil$), cấm trùng khung giờ (5 ca trong ngày), cấm 2 cán bộ xung khắc cùng trực, và cấm các ca cố định (sáng 08:00 hoặc thứ Bảy).
- Hai hàm mục tiêu mềm dùng cặp biến lệch dương/âm $(\\alpha_j^-, \\alpha_j^+)$ cho tổng số ca và $(\\beta_j^-, \\beta_j^+)$ cho số ca đầu giờ 08:00–10:00, rồi cực tiểu hóa tổng có trọng số $\\min \\sum_j (a_{1j}\\alpha_j^- + a_{2j}\\alpha_j^+ + b_{1j}\\beta_j^- + b_{2j}\\beta_j^+)$.
- **Điểm mở rộng của CO2011 HK261:** Thay vì dừng ở Goal Programming tĩnh, bài tập lớn mở rộng sang một đường ống liên hoàn **4 tầng mô hình** trên dữ liệu thực ĐHBK: đặc tả Logic/SAT (M1), ILP 2 giai đoạn từ điển Min-Max → Phạt mềm (M2), kiểm soát trình tự thời gian bằng DFA & Regular Constraint (M3), và động lực tích lũy mệt mỏi đa tuần (M4) kết hợp giao diện Streamlit (M5).

### B. Tỷ trọng Chấm điểm Chính thức (Rubric Appendix B) & Hệ số Sở hữu Cá nhân
Theo *Assignment Brief v1.0*, điểm cá nhân của mỗi sinh viên bằng **Điểm nhóm $\\times$ Hệ số sở hữu cá nhân $f \\in [0.5, 1.1]$** (hoặc $0.0$ nếu gian lận/không đóng góp). Hệ số $f$ được tổng hợp từ 3 tín hiệu: **40% lịch sử commit Git** (yêu cầu mỗi thành viên có ít nhất 1 commit thực chất ở *cả 4 module* M1–M4!), **35% đánh giá chéo ẩn danh trong nhóm**, và **25% phần bảo vệ/trả lời câu hỏi sở hữu cá nhân**.

| Hạng mục trong Rubric chính thức | Tỷ trọng | Trọng tâm đánh giá |
| --- | --- | --- |
| **Module 1 (Logic & SAT)** | 12% | Đặc tả FOL (4), SAT/UNSAT core (4), cầu nối Logic→LP (4) |
| **Module 2 (LP / ILP)** | **22%** | Mô hình đúng (6), Khả thi (6), Vượt baseline (6), Phản ví dụ sai (4) |
| **Module 3 (Automata)** | 16% | DFA qua hidden tests (5), Tích & tối tiểu (4), Regular→ILP (4), Pumping (3) |
| **Module 4 (Dynamical Systems)** | 14% | Hệ thức từ dữ liệu (5), Cân bằng (5), Ổn định & công bằng (4) |
| **Module 5 (Web App Streamlit)** | 6% | Khởi chạy app (3), Tích hợp đủ M1–M4 trên 1 giao diện (3) |
| **Report, Slides & Video 30 phút** | 12% | Báo cáo ≤ 20 trang thân chính (6), Video mỗi người sửa live app (6) |
| **Process & Ownership (14 tuần)** | **18%** | Commit có tag tuần 1..14 (5), Đóng góp đủ 4 module (4), \`MEETINGS.md\` (5), \`CONTRIBUTIONS.md\` + Peer Eval (4) |`
    });

    AD.SECTIONS.m4.cards.push({
      id: 'm4-directions-abc',
      badge: '4. Đối chiếu 3 Hướng M4 trong Assignment Brief & Bẫy Bộ tích lũy Tải',
      title: 'Tại sao Brief đưa ra 3 hướng (A, B, C), vì sao tích lũy $w_{n+1} = w_n + A_n x_n$ KHÔNG có điểm cân bằng không tầm thường?',
      markdown: `Trong *Assignment Brief v1.0* (Mục 2 — Module 4), giảng viên yêu cầu mỗi nhóm chọn **đúng 1 trong 3 hướng** để xây dựng hệ động lực thực sự có điểm cân bằng không tầm thường:
1. **Hướng A — Mệt mỏi vòng kín cuốn chiếu (Closed-Loop Rolling-Horizon Fatigue):** Mỗi tuần giải lại ILP nhưng trọng số phạt mệt mỏi $\\lambda_i(F_{i,n})$ tăng theo mức mệt mỏi hiện tại $F_{i,n}$, tạo ánh xạ phản hồi phi tuyến $F_{n+1} = a F_n + b \\cdot \\text{load}(g(F_n)) - r \\cdot \\text{rest}$. Khi đó tính ổn định của điểm cân bằng *không còn hiển nhiên* như hệ tuyến tính mà phụ thuộc vào độ mạnh của phản hồi.
2. **Hướng B — Vector Mệt mỏi & Công bằng (Direction B — hướng repo này chọn):** Xem toàn đội là vector $\\mathbf{F}_n \\in \\mathbb{R}^{73}$, phân tích định luật co rút biên độ ($\\times a$) và phương sai ($\\times a^2$) về điểm cân bằng chung $F^* = \\frac{b\\bar{L} - r\\bar{R}}{1-a}$ dưới đầu vào công bằng, rồi tích hợp ngưỡng mệt mỏi mềm $H = 2F^*$ vào ILP.
3. **Hướng C — Chuỗi Markov Khả dụng & Thời gian Trộn (Availability Markov Chain & Mixing Time):** Mô hình hóa trạng thái \`available / busy / on-leave\` của mỗi cán bộ thành xích Markov, kiểm chứng tính bất khả quy (*irreducible*) và phi tuần hoàn (*aperiodic*), sau đó dùng **trị riêng lớn thứ hai $|\\lambda_2|$** để ước lượng *mixing time* (số tuần cần thiết để phân phối xác suất chạm gần trạng thái dừng).

> **Bẫy cực hay hỏi thi (trích nguyên văn Phụ lục A — M4 Q2 của Brief):** Nếu một nhóm chỉ viết phương trình cộng dồn số ca $w_{n+1} = w_n + A_n x_n$, thì ma trận Jacobian của hệ là ma trận đơn vị **$J = I$** (mọi trị riêng đều bằng **$1$**). Vì $A_n x_n > 0$, $w_n$ tăng mãi ra vô cực và **không có điểm cân bằng không tầm thường nào** — chỉ có **biên độ tải chuẩn hóa (normalized workload spread)** mới hội tụ về $0$ dưới một chính sách chia lịch công bằng!`
    });
  }

  /* ========================================================================
     2. APPEND ALL 8 OFFICIAL APPENDIX-A OWNERSHIP-CHECK MCQS TO ASSIGNMENT QUIZ
     ======================================================================== */
  if (global.AssignmentQuizData) {
    const QD = global.AssignmentQuizData;
    QD.MODULE_LABELS.brief = '📜 Phụ lục A Brief (8 câu mẫu GV)';
    QD.MODULE_LABELS.all = 'Tất cả (38 câu)';

    const BRIEF_APPENDIX_A = [
      {
        id: 'brief-m1-q1',
        module: 'brief',
        difficulty: 'Trung bình',
        source: 'Assignment Brief Appendix A · M1 Q1 (Câu mẫu GV)',
        question: '[Phụ lục A — M1 Q1] Khi mã hóa ràng buộc "ca thi $s$ cần đúng 2 trong số $n$ cán bộ" sang CNF bằng cách vét cạn nhị thức (brute-force binomial), riêng phần **tối đa 2 người** (`at-most-two`) đóng góp bao nhiêu mệnh đề CNF cho ca thi đó, và vì sao cách này bất khả thi ở quy mô dữ liệu thật?',
        options: [
          '$\\binom{n}{3}$ mệnh đề (vì phải cấm mọi bộ 3 cán bộ cùng được gán Đúng; tăng theo $O(n^3)$ và tổng quát $\\binom{n}{k+1}$ bùng nổ hàm mũ theo $k$ ở dữ liệu thật).',
          '$\\binom{n}{2}$ mệnh đề.',
          '$n$ mệnh đề.',
          '$2^n$ mệnh đề.'
        ],
        correct: 0,
        explanation: 'Muốn có **tối đa $k = 2$** biến bằng Đúng trong $n$ biến, ta cấm mọi tập con kích thước $k + 1 = 3$ cùng đồng thời Đúng, tức với mỗi bộ 3 $(i_1, i_2, i_3)$ sinh một mệnh đề $(\\neg x_{i_1} \\lor \\neg x_{i_2} \\lor \\neg x_{i_3})$. Số tập con cỡ 3 là đúng $\\binom{n}{3}$. Ở dữ liệu thật với $n = 73$ và $k$ lên tới $32$, $\\binom{73}{33}$ vượt $10^{20}$ nên bắt buộc phải đổi sang bộ đếm tuần tự Sinz ($O(nk)$).'
      },
      {
        id: 'brief-m1-q2',
        module: 'brief',
        difficulty: 'Khó',
        source: 'Assignment Brief Appendix A · M1 Q2 (Câu mẫu GV)',
        question: '[Phụ lục A — M1 Q2] Kết quả SAT trên một lát cắt dữ liệu trả về **UNSAT** với lõi bất khả thỏa tối tiểu gồm `{1 ràng buộc availability, 1 ràng buộc capacity, 1 ràng buộc eligibility}`. Kết luận duy nhất nào sau đây được biện minh chặt chẽ?',
        options: [
          'Toàn bộ tập dữ liệu lớn chắc chắn vô nghiệm.',
          'Bài toán ILP tương ứng là không bị chặn (unbounded).',
          'Lát cắt đó vô nghiệm, và để khôi phục tính khả thi bắt buộc phải bỏ hoặc nới lỏng ít nhất một trong ba luật nằm trong lõi; không một hàm mục tiêu hay nới lỏng LP nào có thể cứu một tập luật cứng mâu thuẫn trên miền 0/1.',
          'Nới lỏng LP khả thi khi và chỉ khi ma trận ràng buộc là toàn đơn mô-đun (totally unimodular).'
        ],
        correct: 2,
        explanation: 'Lõi UNSAT chỉ khẳng định mâu thuẫn nằm ngay trong ba ràng buộc đó trên lát cắt đang xét (không vội suy ra về một lát cắt khác có cấu trúc khác, và chắc chắn không phải unbounded). Khi ràng buộc cứng đã mâu thuẫn, đổi hàm mục tiêu hay trọng số mềm đều vô tác dụng — muốn có nghiệm hợp lệ bắt buộc phải điều chỉnh/nới lỏng ít nhất một trong các luật thuộc lõi.'
      },
      {
        id: 'brief-m2-q1',
        module: 'brief',
        difficulty: 'Khó',
        source: 'Assignment Brief Appendix A · M2 Q1 (Câu mẫu GV)',
        question: '[Phụ lục A — M2 Q1] Xét bài toán nhỏ gồm **3 cán bộ, 4 ca thi** (mỗi ca cần 1 người, mỗi người tối đa 2 ca, tải trung bình $\\bar{w} = 4/3$). So sánh mục tiêu **Min-Max** ($\\min t$) với mục tiêu **độ lệch $L_1$** ($\\min \\sum_i |w_i - 4/3|$), phát biểu nào chính xác?',
        options: [
          'Mục tiêu Min-Max có nghiệm phân bổ tải duy nhất là $(2, 1, 1)$.',
          'Cả hai mục tiêu đều chỉ tối ưu duy nhất tại $(2, 1, 1)$.',
          'Mục tiêu Min-Max đạt tối ưu $t^* = 2$ tại **nhiều** phân bổ khác nhau (ví dụ cả $(2, 1, 1)$ lẫn $(2, 2, 0)$ đều có đỉnh 2!), trong khi mục tiêu $L_1$ chọn duy nhất $(2, 1, 1)$ ($L_1 = 4/3 < 8/3$ của $(2, 2, 0)$).',
          'Mục tiêu $L_1$ đạt tối ưu tại $(2, 2, 0)$.'
        ],
        correct: 2,
        explanation: 'Kiểm tra trực tiếp: Với $(2, 1, 1)$, đỉnh là $\\max = 2$ và $L_1 = |2 - 4/3| + |1 - 4/3| + |1 - 4/3| = 2/3 + 1/3 + 1/3 = 4/3$. Với $(2, 2, 0)$, đỉnh VẪN là $\\max = 2$ (nên cùng tối ưu theo Min-Max!), nhưng $L_1 = 2/3 + 2/3 + 4/3 = 8/3 > 4/3$. Đây chính là lý do repo của nhóm giải **tối ưu từ điển 2 vòng**: vòng 1 khóa đỉnh Min-Max, rồi vòng 2 dùng $L_1$ để phá hòa và dồn về lịch đồng đều nhất!'
      },
      {
        id: 'brief-m2-q2',
        module: 'brief',
        difficulty: 'Trung bình',
        source: 'Assignment Brief Appendix A · M2 Q2 (Câu mẫu GV)',
        question: '[Phụ lục A — M2 Q2] Gọi $Z_{\\text{LP}}$ là giá trị tối ưu của nới lỏng LP liên tục và $Z_{\\text{ILP}}$ là giá trị tối ưu nguyên của một bài toán **cực tiểu hóa (minimization)** ILP. Khẳng định nào luôn luôn đúng?',
        options: [
          '$Z_{\\text{ILP}} \\le Z_{\\text{LP}}$.',
          '$Z_{\\text{LP}} \\le Z_{\\text{ILP}}$, và nếu khoảng cách (gap) bằng $0$ tại nút gốc kèm nghiệm nới lỏng đã nguyên thì không cần phân nhánh thêm (hoặc mọi nút con đều không thể tốt hơn $Z_{\\text{LP}}$).',
          '$Z_{\\text{LP}} = Z_{\\text{ILP}}$ luôn luôn xảy ra.',
          'Khoảng cách tối ưu âm khi mọi biến đều là biến nhị phân.'
        ],
        correct: 1,
        explanation: 'Vì tập nghiệm nguyên là tập con của miền nới lỏng LP liên tục, khi **cực tiểu hóa** trên một miền rộng hơn thì giá trị nhỏ nhất chỉ có thể nhỏ hơn hoặc bằng: $Z_{\\text{LP}} \\le Z_{\\text{ILP}}$ (tức $Z_{\\text{LP}}$ là **cận dưới** của $Z_{\\text{ILP}}$). Khi cận dưới bằng đúng giá trị một nghiệm nguyên khả thi ($\\text{gap} = 0$) ngay tại nút gốc, tính tối ưu toàn cục đã được chứng minh lập tức mà không cần phân nhánh.'
      },
      {
        id: 'brief-m3-q1',
        module: 'brief',
        difficulty: 'Cơ bản',
        source: 'Assignment Brief Appendix A · M3 Q1 (Câu mẫu GV)',
        question: '[Phụ lục A — M3 Q1] Trên bảng chữ cái $\\Sigma = \\{W, -\\}$, DFA **đầy đủ tối tiểu (có trạng thái bẫy `trap`)** đoán nhận đúng các lịch có **không quá 2 ngày làm việc liên tiếp** có bao nhiêu trạng thái?',
        options: [
          '3 trạng thái.',
          '4 trạng thái (`q0` = 0 ngày liên tiếp, `q1` = 1 ngày, `q2` = 2 ngày, và `trap` = vi phạm $\\ge 3$ ngày liên tiếp).',
          '5 trạng thái.',
          'Vô hạn trạng thái.'
        ],
        correct: 1,
        explanation: 'Ba trạng thái sống `q0, q1, q2` ghi nhớ độ dài chuỗi ngày làm liên tiếp hiện tại (đều là trạng thái chấp nhận; đọc `-` quay về `q0`), cộng thêm 1 trạng thái chết hấp thụ `trap` khi đang ở `q2` mà gặp thêm `W`. Cả 4 trạng thái đều khả đạt và đôi một phân biệt theo Myhill–Nerode (hậu tố phân biệt: `ε`, `W`, `WW`), nên DFA đầy đủ tối tiểu có đúng **4 trạng thái**.'
      },
      {
        id: 'brief-m3-q2',
        module: 'brief',
        difficulty: 'Trung bình',
        source: 'Assignment Brief Appendix A · M3 Q2 (Câu mẫu GV)',
        question: '[Phụ lục A — M3 Q2] Đúng một quy tắc dưới đây **không chính quy** (trên độ dài tùy ý). Đó là quy tắc nào và ngôn ngữ giao nào được dùng để chứng minh bằng Bổ đề Bơm?',
        options: [
          '"Tối đa 3 ca trong mọi cửa sổ trượt 7 ngày", qua $\\{a^n b^n\\}$.',
          '"Số ca sáng bằng đúng số ca chiều trên toàn học kỳ", qua phép giao $L \\cap M^* A^* = \\{M^n A^n : n \\ge 0\\}$.',
          '"Không bao giờ trực 2 ca tối liên tiếp", qua $\\Sigma^* N N \\Sigma^*$.',
          'Không có quy tắc nào là không chính quy.'
        ],
        correct: 1,
        explanation: 'Cửa sổ trượt 7 ngày chỉ cần nhớ hữu hạn 6 ngày gần nhất (chính quy), và cấm `NN` là phần bù của $\\Sigma^* N N \\Sigma^*$ (chính quy). Duy nhất quy tắc cân bằng chính xác không bị chặn $\\#M(w) = \\#A(w)$ đòi hỏi bộ nhớ đếm không giới hạn — ta giao với $M^* A^*$ ra $\\{M^n A^n\\}$ rồi chứng minh không chính quy bằng Bổ đề Bơm (đúng như đã cài đặt trong `m3_automata/fairness_proof.md`!).'
      },
      {
        id: 'brief-m4-q1',
        module: 'brief',
        difficulty: 'Cơ bản',
        source: 'Assignment Brief Appendix A · M4 Q1 (Câu mẫu GV)',
        question: '[Phụ lục A — M4 Q1] Xét phương trình mệt mỏi $F_{n+1} = 0.75\\, F_n + 2\\cdot \\text{load} - 0.5\\cdot \\text{rest}$ với đầu vào cố định mỗi tuần $\\text{load} = 4$ và $\\text{rest} = 1$. Điểm cân bằng $F^*$ và tính ổn định của nó là gì?',
        options: [
          '$F^* = 30$, **ổn định** (vì $|0.75| < 1$).',
          '$F^* = 40$, ổn định.',
          '$F^* = 30$, không ổn định.',
          'Không tồn tại điểm cân bằng.'
        ],
        correct: 0,
        explanation: 'Đầu vào ròng hàng tuần là $c = 2(4) - 0.5(1) = 8 - 0.5 = 7.5$. Cho $F_{n+1} = F_n = F^*$ ta được $F^* = 0.75 F^* + 7.5 \\implies 0.25 F^* = 7.5 \\implies F^* = 7.5 / 0.25 = \\mathbf{30}$. Vì hệ số lưu giữ thỏa $|a| = |0.75| < 1$, sai số co theo $0.75^n \\to 0$ nên $F^* = 30$ là **ổn định tiệm cận toàn cục**.'
      },
      {
        id: 'brief-m4-q2',
        module: 'brief',
        difficulty: 'Trung bình',
        source: 'Assignment Brief Appendix A · M4 Q2 (Câu mẫu GV)',
        question: '[Phụ lục A — M4 Q2] Trong mô hình tích lũy tải $w_{n+1} = w_n + A_n x_n$, tại sao $w_n$ không có điểm cân bằng không tầm thường, và đại lượng nào mới thực sự hội tụ dưới chính sách phân công công bằng hàng tuần?',
        options: [
          'Ma trận Jacobian của nó là $I$ (mọi trị riêng bằng $1$), nên $w_n$ tăng không bị chặn ra vô cực trong khi **biên độ tải chuẩn hóa (normalized workload spread)** tiến về $0$.',
          'Trị riêng bằng $0$ nên $w_n \\to 0$.',
          '$w_n$ tự hội tụ về tải trung bình.',
          'Không có bất kỳ đại lượng nào hội tụ.'
        ],
        correct: 0,
        explanation: 'Đạo hàm của $w_{n+1} = I \\cdot w_n + A_n x_n$ theo $w_n$ là ma trận đơn vị $I$ có trị riêng $\\lambda = 1$ (không thỏa $|\\lambda| < 1$): vì mỗi tuần đều cộng thêm số ca dương $A_n x_n$, tổng tích lũy $w_n$ tăng mãi không có điểm cố định. Tuy nhiên, nếu chia cho số tuần $n$ hoặc xét độ chênh tải chuẩn hóa giữa các cán bộ, chính sách chia ca công bằng làm độ lệch tương đối tiến về $0$.'
      }
    ];

    BRIEF_APPENDIX_A.forEach(q => {
      if (!QD.QUESTIONS.some(x => x.id === q.id)) QD.QUESTIONS.push(q);
    });
  }

  /* ========================================================================
     3. NEW BASIC & ADVANCED EXAM QUESTIONS (FROM TEACHING PLAN SOURCES)
     ======================================================================== */
  if (global.ExamBank && Array.isArray(global.ExamBank.QUESTIONS)) {
    const EB = global.ExamBank;

    if (!EB.EXAM_SETS.some(s => s.id === 'tp-basic')) {
      EB.EXAM_SETS.push(
        { id: 'tp-basic', name: '📚 [Teaching Plan — Cơ bản] TAFL MCQ, Calculus §8.6 & Sample MCQ Động lực (10 câu)' },
        { id: 'tp-advanced', name: '🌟 [Nâng cao — Giáo trình] Linz, Rosen Ch.13, Kandar, Elaydi, Giordano & LP/ILP (18 câu)' }
      );
    }

    const TP_QUESTIONS = [
      /* ---------------- 10 NEW BASIC QUESTIONS (Teaching Plan Core) ---------------- */
      {
        id: 'tp-b-01', tier: 'basic', examSet: 'tp-basic', topic: 'regex-lang',
        source: 'TAFL MCQ Q10 (Teaching Plan)',
        title: 'Lực lượng của tập tất cả các ngôn ngữ trên một bảng chữ cái hữu hạn khác rỗng Σ',
        question: 'Cho bảng chữ cái hữu hạn khác rỗng $\\Sigma$ (ví dụ $\\Sigma = \\{a, b\\}$). Hỏi có tất cả bao nhiêu ngôn ngữ hình thức khác nhau trên $\\Sigma$?',
        options: [
          'Vô hạn đếm được (countably infinite).',
          'Hữu hạn đếm được (countably finite).',
          'Vô hạn không đếm được (uncountably infinite).',
          'Đúng bằng $|\\Sigma|!$ ngôn ngữ.'
        ],
        answer: 2,
        explanation: 'Tập tất cả chuỗi $\\Sigma^*$ là **vô hạn đếm được** ($|\\Sigma^*| = \\aleph_0$). Một ngôn ngữ $L$ là một tập con bất kỳ $L \\subseteq \\Sigma^*$, nên tập mọi ngôn ngữ là tập lũy thừa $\\mathcal{P}(\\Sigma^*)$ có lực lượng $2^{\\aleph_0}$ — **vô hạn không đếm được** (theo định lý Cantor)! Trong khi đó, tập mọi DFA hay mọi biểu thức chính quy chỉ là vô hạn đếm được, chứng tỏ **tồn tại vô số ngôn ngữ không chính quy**.',
        vizConfig: { mode: 'regex-lang', title: 'Ngôn ngữ trên Σ*' }
      },
      {
        id: 'tp-b-02', tier: 'basic', examSet: 'tp-basic', topic: 'fa-sim',
        source: 'TAFL MCQ Q11, Q14, Q30 (Teaching Plan)',
        title: 'Sức mạnh tính toán giữa DFA, NFA và ε-NFA khi khử dịch chuyển rỗng',
        question: 'Xét hai phát biểu sau về Automata hữu hạn:\n- **(1)** DFA, NFA và $\\varepsilon$-NFA có sức mạnh đoán nhận ngôn ngữ hoàn toàn tương đương nhau (đều đoán nhận đúng lớp ngôn ngữ chính quy).\n- **(2)** Ngôn ngữ đoán nhận bởi $\\varepsilon$-NFA được bảo toàn nguyên vẹn qua từng bước khử dịch chuyển $\\varepsilon$, và lớp ngôn ngữ này đóng dưới phép Hợp, Phần bù và Kleene Star.\n\nKết luận nào đúng?',
        options: [
          'Cả (1) và (2) đều ĐÚNG.',
          '(1) đúng nhưng (2) sai vì $\\varepsilon$-NFA không đóng dưới phép phần bù.',
          '(1) sai vì NFA mạnh hơn DFA.',
          'Cả (1) và (2) đều SAI.'
        ],
        answer: 0,
        explanation: 'Bởi vì mọi $\\varepsilon$-NFA đều chuyển tương đương được sang NFA rồi sang Complete DFA (Subset Construction), nên cả 3 mô hình đoán nhận đúng cùng một lớp ngôn ngữ chính quy. Lớp ngôn ngữ chính quy đóng dưới Hợp, Giao, Nối, Kleene Star, và Phần bù (lấy phần bù trên Complete DFA rồi coi như một trường hợp đặc biệt của $\\varepsilon$-NFA!).',
        vizConfig: { mode: 'nfa-dfa', title: 'Tương đương ε-NFA → NFA → DFA' }
      },
      {
        id: 'tp-b-03', tier: 'basic', examSet: 'tp-basic', topic: 'fa-sim',
        source: 'TAFL MCQ Q28 (Teaching Plan)',
        title: 'So sánh số cung chuyển trạng thái của DFA tối tiểu và NFA cho ngôn ngữ chứa chuỗi con "aba"',
        question: 'Xét ngôn ngữ $L = \\{x \\in \\{a, b\\}^* \\mid x \\text{ chứa chuỗi con } aba\\}$. So sánh NFA tự nhiên 4 trạng thái ($q_0$ tự lặp $a, b$, rồi $q_0 \\xrightarrow{a} q_1 \\xrightarrow{b} q_2 \\xrightarrow{a} q_3$ tự lặp $a, b$) với Complete DFA tối tiểu 4 trạng thái tương đương: chênh lệch số cung chuyển trạng thái giữa Complete DFA và NFA này bằng bao nhiêu?',
        options: [
          '1 cung.',
          '2 cung (Complete DFA có $4 \\times 2 = 8$ cung, trong khi NFA chuẩn chỉ cần $6$ cung).',
          '3 cung.',
          '4 cung.'
        ],
        answer: 1,
        explanation: 'Một Complete DFA 4 trạng thái trên bảng chữ cái 2 ký tự $\\{a, b\\}$ bắt buộc có đúng $4 \\times 2 = 8$ cung chuyển trạng thái (mỗi trạng thái 2 cung ra). NFA tự nhiên 4 trạng thái gồm 2 cung tự lặp tại $q_0$, 3 cung nối $q_0 \\xrightarrow{a} q_1 \\xrightarrow{b} q_2 \\xrightarrow{a} q_3$, và 2 cung tự lặp tại $q_3$ (hoặc 1 cung nhãn $a,b$ — tùy cách đếm; theo chuẩn từng ký tự của TAFL Q28 nếu tính $q_3$ tự lặp $a,b$ thì 7 cung, còn nếu tính theo cạnh nhóm $a,b$ trên $q_0, q_3$ thì 5 vs 7 → đều chênh **2**!). Điểm cốt lõi cần nhớ: NFA tiết kiệm cung hơn nhờ bỏ qua các nhánh trượt về trạng thái trước.',
        vizConfig: { mode: 'fa-sim', title: 'NFA / DFA chuỗi con aba' }
      },
      {
        id: 'tp-b-04', tier: 'basic', examSet: 'tp-basic', topic: 'fa-regex',
        source: 'TAFL MCQ Q5, Q6, Q8 (Teaching Plan)',
        title: 'Nhận diện các ngôn ngữ KHÔNG chính quy kinh điển (Palindrome, 0ⁿ1ⁿ, wwᴿ)',
        question: 'Trong các ngôn ngữ sau trên $\\Sigma = \\{0, 1\\}$, ngôn ngữ nào **CÓ THỂ** được đoán nhận bởi một DFA hữu hạn?',
        options: [
          '$L_1 = \\{w \\in \\{0, 1\\}^* \\mid w = w^R\\}$ (tập mọi chuỗi đối xứng palindrome độ dài tùy ý).',
          '$L_2 = \\{0^n 1^n \\mid n \\ge 1\\}$.',
          '$L_3 = \\{w \\in \\{0, 1\\}^* \\mid w \\text{ đối xứng và có độ dài tối đa } 100\\}$.',
          '$L_4 = \\{w w^R \\mid w \\in \\{0, 1\\}^*\\}$.'
        ],
        answer: 2,
        explanation: 'Cạm bẫy kinh điển! $L_1$, $L_2$, $L_4$ đều vô hạn và đòi hỏi bộ nhớ đếm/so khớp không bị chặn nên đều **không chính quy** (chứng minh bằng Bổ đề Bơm). Ngược lại, **$L_3$ là một tập hợp HỮU HẠN** (chỉ chứa chuỗi độ dài $\\le 100$), và **MỌI ngôn ngữ hữu hạn đều là ngôn ngữ chính quy** (luôn dựng được DFA dạng cây hữu hạn)!',
        vizConfig: { mode: 'pumping', title: 'Pumping Lemma: Chính quy vs Phi chính quy' }
      },
      {
        id: 'tp-b-05', tier: 'basic', examSet: 'tp-basic', topic: 'ode-1d',
        source: 'Calculus §8.6 Exercises (Teaching Plan)',
        title: 'Phân tích trường độ dốc và điểm uốn cho phương trình Logistic dP/dt = 6P − 4P²',
        question: 'Cho phương trình vi phân mô hình hóa quần thể $\\dfrac{dP}{dt} = 6P - 4P^2$ (với $P > 0$). Điểm cân bằng ổn định (sức chứa môi trường $K$) và quy mô quần thể tại đó **tốc độ tăng trưởng đạt cực đại** (điểm uốn của đường cong nghiệm) lần lượt là:',
        options: [
          'Cân bằng ổn định $K = 1.5$; tốc độ tăng trưởng cực đại tại $P = 0.75$ (và tốc độ cực đại bằng $2.25$).',
          'Cân bằng ổn định $K = 6$; tốc độ tăng trưởng cực đại tại $P = 3$.',
          'Cân bằng ổn định $K = 4$; tốc độ tăng trưởng cực đại tại $P = 2$.',
          'Cân bằng ổn định $K = 1.5$; tốc độ tăng trưởng cực đại tại $P = 1.5$.'
        ],
        answer: 0,
        explanation: 'Viết lại dưới dạng chuẩn Logistic: $\\dfrac{dP}{dt} = 6P\\left(1 - \\dfrac{P}{1.5}\\right)$, suy ra $r = 6$ và sức chứa ổn định $K = \\dfrac{6}{4} = \\mathbf{1.5}$ (với $f\'(1.5) = 6 - 8(1.5) = -6 < 0$). Vì $f(P) = 6P - 4P^2$ là parabol úp xuống, đỉnh cực đại đạt tại đúng $P = \\dfrac{K}{2} = \\mathbf{0.75}$, với tốc độ cực đại $f(0.75) = 6(0.75) - 4(0.75)^2 = 4.5 - 2.25 = 2.25 = \\dfrac{rK}{4}$. Đây cũng chính là **ngưỡng đánh bắt tới hạn $h_c = rK/4$**!',
        vizConfig: { mode: 'ode-1d', title: 'Logistic dP/dt = 6P - 4P²' }
      },
      {
        id: 'tp-b-06', tier: 'basic', examSet: 'tp-basic', topic: 'ode-1d',
        source: 'Sample MCQ Q35 (Teaching Plan Instructor Doc)',
        title: 'Tính thời gian đạt ngưỡng dân số bằng nghiệm giải tích Logistic',
        question: 'Quần thể cá trong hồ tuân theo phương trình Logistic liên tục $\\dfrac{dP}{dt} = 0.5\\,P\\left(1 - \\dfrac{P}{1000}\\right)$ với $t$ tính theo tháng và $P(0) = 100$. Sử dụng nghiệm giải tích $P(t) = \\dfrac{K}{1 + A e^{-rt}}$ (với $A = \\dfrac{K - P_0}{P_0}$), cần xấp xỉ bao nhiêu tháng để quần thể đạt $P(t) = 700$?',
        options: [
          'Khoảng 4.0 tháng.',
          'Khoảng 6.1 tháng (xấp xỉ **6 tháng**).',
          'Khoảng 8.5 tháng.',
          'Khoảng 10.2 tháng.'
        ],
        answer: 1,
        explanation: 'Ta có $K = 1000,\\; r = 0.5,\\; P_0 = 100 \\implies A = \\dfrac{1000 - 100}{100} = 9$. Thay $P(t) = 700$ vào nghiệm giải tích:\n$$700 = \\frac{1000}{1 + 9e^{-0.5t}} \\implies 1 + 9e^{-0.5t} = \\frac{10}{7} \\implies 9e^{-0.5t} = \\frac{3}{7} \\implies e^{-0.5t} = \\frac{1}{21}$$\nLấy logarit tự nhiên hai vế: $t = \\dfrac{\\ln(21)}{0.5} = 2 \\ln(21) \\approx 2 \\times 3.0445 = \\mathbf{6.09 \\approx 6\\text{ tháng}}$.',
        vizConfig: { mode: 'ode-1d', title: 'Logistic giải tích K=1000, r=0.5' }
      },
      {
        id: 'tp-b-07', tier: 'basic', examSet: 'tp-basic', topic: 'ode-1d',
        source: 'Sample MCQ Q31 (Teaching Plan Instructor Doc)',
        title: 'Nguyên nhân toán học gây mất ổn định số của phương pháp Forward Euler với bước nhảy h lớn',
        question: 'Khi giải số phương trình $\\dot{x} = \\lambda x$ (với $\\operatorname{Re}(\\lambda) < 0$, hệ liên tục ổn định) bằng phương pháp **Euler tường minh (Forward Euler)** $x_{n+1} = x_n + h \\lambda x_n = (1 + h\\lambda) x_n$, đâu là nguyên nhân chính xác gây bùng nổ mất ổn định số khi chọn bước nhảy $h$ quá lớn?',
        options: [
          'Sai số cắt cục bộ là $O(h^2)$ nên luôn phân kỳ với mọi $h > 0$.',
          'Forward Euler biến hệ liên tục thành ánh xạ rời rạc có hệ số nhân $(1 + h\\lambda)$; khi $h$ đủ lớn đẩy $|1 + h\\lambda| > 1$ (ra ngoài đĩa đơn vị trong mặt phẳng phức), quỹ đạo số sẽ dao động khuếch đại và phân kỳ.',
          'Ma trận Jacobian trở nên suy biến khi $h$ lớn.',
          'Phương pháp Euler chỉ dùng được cho phương trình phi tuyến.'
        ],
        answer: 1,
        explanation: 'Với hệ ổn định thực $\\dot{x} = \\lambda x$ ($\\lambda < 0$), điều kiện ổn định số của Forward Euler là $|1 + h\\lambda| < 1 \\iff h < \\dfrac{2}{|\\lambda|}$. Nếu chọn $h > 2/|\\lambda|$ thì $|1 + h\\lambda| > 1$, nghiệm số bật nhảy đổi dấu và bùng nổ ra vô cực dù nghiệm thật tắt dần về $0$! (Đây chính là lý do Euler/RK tường minh **không A-stable**.)',
        vizConfig: { mode: 'ode-1d', title: 'Ổn định số Forward Euler |1+hλ|<1' }
      },
      {
        id: 'tp-b-08', tier: 'basic', examSet: 'tp-basic', topic: 'discrete-1d',
        source: 'Sample MCQ Q28 & Q33 (Teaching Plan Instructor Doc)',
        title: 'Khác biệt định tính căn bản giữa Logistic liên tục 1D và Logistic rời rạc 1D',
        question: 'Hiện tượng động lực nào có thể xuất hiện ở **mô hình Logistic rời rạc 1D** ($x_{n+1} = r x_n (1 - x_n)$) khi tăng tham số $r$, nhưng **bất khả thi về mặt toán học** ở phương trình vi phân tự trị 1D liên tục ($\\dot{x} = f(x)$)?',
        options: [
          'Tiệm cận đơn điệu về sức chứa môi trường $K$.',
          'Tồn tại điểm cân bằng tầm thường tại gốc $x^* = 0$.',
          'Chuỗi phân nhánh nhân đôi chu kỳ (period-doubling bifurcations) dẫn tới dao động tuần hoàn và hỗn loạn tất định (deterministic chaos).',
          'Suy giảm về $0$ khi giá trị ban đầu dưới ngưỡng Allee.'
        ],
        answer: 2,
        explanation: 'Trên đường thẳng thực 1 chiều $\\mathbb{R}$, nghiệm của ODE tự trị liên tục $\\dot{x} = f(x)$ chỉ có thể tăng đơn điệu, giảm đơn điệu hoặc đứng yên tại điểm cân bằng (vì quỹ đạo liên tục không thể tự cắt hoặc nhảy qua điểm cân bằng!). Ngược lại, ánh xạ rời rạc có thể **nhảy vọt qua** điểm cân bằng ở mỗi bước, tạo ra dao động chu kỳ 2, 4, 8 và hỗn loạn tất định.',
        vizConfig: { mode: 'discrete-1d', title: 'Logistic rời rạc: Phân nhánh & Chaos' }
      },
      {
        id: 'tp-b-09', tier: 'basic', examSet: 'tp-basic', topic: 'ode-2d',
        source: 'Sample MCQ Q29, Q30, Q32 (Teaching Plan Instructor Doc)',
        title: 'Giao điểm Nullclines và tiêu chuẩn phân loại Xoáy (Spiral / Focus) qua (τ, Δ)',
        question: 'Trong mặt phẳng pha của hệ ODE 2D tự trị $\\dot{x} = f(x, y),\\; \\dot{y} = g(x, y)$, giao điểm của $x$-nullcline ($f=0$) và $y$-nullcline ($g=0$) biểu thị điều gì? Và nếu tại giao điểm đó ma trận Jacobian có $\\tau \\ne 0$ cùng $\\tau^2 - 4\\Delta < 0$, điểm cân bằng thuộc loại nào?',
        options: [
          'Chu trình giới hạn; và là Điểm yên ngựa (Saddle point).',
          'Điểm cân bằng (Fixed point); và là **Điểm xoáy (Spiral / Focus)** — ổn định nếu $\\tau < 0$, không ổn định nếu $\\tau > 0$.',
          'Vector riêng của Jacobian; và là Nút suy biến (Improper node).',
          'Điểm phân nhánh Hopf; và là Tâm (Center).'
        ],
        answer: 1,
        explanation: 'Tại giao điểm hai nullcline ta có đồng thời $\\dot{x} = 0$ và $\\dot{y} = 0$, đúng định nghĩa **điểm cân bằng**. Phương trình đặc trưng $\\lambda^2 - \\tau\\lambda + \\Delta = 0$ có biệt thức $\\tau^2 - 4\\Delta < 0$ sinh ra cặp trị riêng phức liên hợp $\\lambda = \\frac{\\tau}{2} \\pm i \\omega$ với phần thực $\\frac{\\tau}{2} \\ne 0$, nên quỹ đạo xoay vòng tròn kết hợp co/giãn tạo thành **Xoáy (Spiral / Focus)**.',
        vizConfig: { mode: 'ode-2d', title: 'Nullclines & Phân loại Xoáy (τ, Δ)' }
      },
      {
        id: 'tp-b-10', tier: 'basic', examSet: 'tp-basic', topic: 'discrete-2d',
        source: 'Sample MCQ Q38 (Teaching Plan Instructor Doc)',
        title: 'Tìm trạng thái dừng của chuỗi Markov 3 trạng thái (Energetica: Solara, Ventara, Hydroa)',
        question: 'Tại vùng đất Energetica, tổng năng lượng bảo toàn bằng $100$ đơn vị phân bổ giữa 3 nguồn $(S, V, H)^T$ theo ma trận chuyển theo cột:\n$$P = \\begin{pmatrix} 0.7 & 0.2 & 0.1 \\\\ 0.2 & 0.6 & 0.2 \\\\ 0.1 & 0.2 & 0.7 \\end{pmatrix}$$\nNhờ tính đối xứng cột 1 và cột 3 ($S^* = H^*$) và tổng $S^* + V^* + H^* = 100$, vector trạng thái cân bằng $(S^*, V^*, H^*)^T$ thỏa $P\\mathbf{x}^* = \\mathbf{x}^*$ là:',
        options: [
          '$(45,\\; 10,\\; 45)^T$.',
          '$(35,\\; 30,\\; 35)^T$.',
          '$(33.33,\\; 33.33,\\; 33.33)^T$ (chính xác là $(100/3,\\; 100/3,\\; 100/3)^T$).',
          '$(40,\\; 20,\\; 40)^T$.'
        ],
        answer: 2,
        explanation: 'Chú ý đây là ma trận **ngẫu nhiên kép (doubly stochastic)**: không chỉ tổng mỗi cột bằng $1$, mà **tổng mỗi hàng cũng bằng $1$** ($0.7+0.2+0.1=1$, $0.2+0.6+0.2=1$, $0.1+0.2+0.7=1$)! Một định lý cực đẹp của chuỗi Markov: mọi ma trận ngẫu nhiên kép chính quy luôn có phân phối dừng là **phân phối đều** $(1/3, 1/3, 1/3)^T$, nhân với tổng $100$ cho $(100/3, 100/3, 100/3)^T \\approx (33.33, 33.33, 33.33)^T$! *(Kiểm chứng trực tiếp: $0.2(S^*+H^*) = 0.4 V^*$ và $S^*+H^* = 100 - V^* \\implies 0.2(100 - V^*) = 0.4 V^* \\implies 20 = 0.6 V^* \\implies V^* = 100/3$.)*',
        vizConfig: { mode: 'discrete-2d', title: 'Trạng thái dừng Markov' }
      },

      /* ---------------- 18 NEW ADVANCED QUESTIONS (🌟 Nâng cao — Giáo trình) ---------------- */
      {
        id: 'tp-a-01', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-moore-mealy',
        source: '🌟 Nâng cao · TAFL Q53, Q74 & Rosen Ch.13',
        title: 'Độ dài chuỗi đầu ra của Máy Moore vs Máy Mealy (Finite Automata with Output)',
        question: '[🌟 Nâng cao — Rosen Ch.13 / Kandar / TAFL] Cho chuỗi đầu vào $w = \\texttt{101010}$ (độ dài $|w| = 6$). Nếu đưa $w$ vào một **Máy Moore** và một **Máy Mealy** tương đương, độ dài chuỗi đầu ra của hai máy lần lượt bằng bao nhiêu?',
        options: [
          'Máy Moore: $6$; Máy Mealy: $6$.',
          'Máy Moore: **$7$ ($|w| + 1$)** vì trạng thái khởi đầu $q_0$ phát ra ngay 1 ký tự đầu ra trước khi đọc ký tự đầu tiên; Máy Mealy: **$6$ ($|w|$)** vì đầu ra chỉ sinh trên mỗi cung chuyển.',
          'Máy Moore: $5$; Máy Mealy: $6$.',
          'Máy Moore: $6$; Máy Mealy: $7$.'
        ],
        answer: 1,
        explanation: 'Trong **Máy Moore**, hàm đầu ra $\\lambda: Q \\to \\Delta$ chỉ phụ thuộc vào **trạng thái hiện tại**, nên ngay tại $q_0$ (trước khi đọc ký tự đầu tiên — ứng với chuỗi rỗng $\\varepsilon$) máy đã phát 1 ký tự; đọc thêm $|w|$ ký tự đi qua $|w|$ trạng thái nữa → tổng cộng **$|w| + 1$** ký tự ra. Trong **Máy Mealy**, hàm đầu ra $\\lambda: Q \\times \\Sigma \\to \\Delta$ phụ thuộc vào **(trạng thái, ký tự vào)** nên mỗi ký tự vào sinh đúng 1 ký tự ra → tổng độ dài đúng bằng **$|w|$**.'
      },
      {
        id: 'tp-a-02', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-moore-mealy',
        source: '🌟 Nâng cao · TAFL Q54, Q63, Q75 & Kandar',
        title: 'Bản chất 6-tuple và khả năng chuyển đổi tương đương giữa Moore và Mealy',
        question: '[🌟 Nâng cao — Kandar / TAFL] Phát biểu nào sau đây **CHÍNH XÁC** về Máy Moore và Máy Mealy?',
        options: [
          'Cả Moore và Mealy đều là bộ biến đổi (*transducers*) định nghĩa bằng bộ **6 thành phần** $(Q, \\Sigma, \\Delta, \\delta, \\lambda, q_0)$, **không có tập trạng thái kết thúc $F$**, và **luôn chuyển đổi qua lại tương đương được** (bỏ qua ký tự đầu ra ứng với $\\varepsilon$ của Moore).',
          'Máy Moore có tập trạng thái kết thúc $F$, còn Máy Mealy thì không.',
          'Chỉ chuyển được từ Mealy sang Moore chứ không chuyển ngược lại được.',
          'Cả hai máy đều chỉ là bộ 5 thành phần giống DFA.'
        ],
        answer: 0,
        explanation: 'Khác với DFA (5-tuple làm nhiệm vụ chấp nhận/từ chối), Moore và Mealy là **máy dịch chuỗi (Transducers)** nên thay tập $F$ bằng bảng chữ cái đầu ra $\\Delta$ và hàm đầu ra $\\lambda$ (thành **6-tuple**). Hai mô hình hoàn toàn tương đương sức mạnh: đổi Moore → Mealy giữ nguyên số trạng thái $|Q|$, còn đổi Mealy → Moore tách mỗi trạng thái theo các nhãn đầu ra đi vào nên tốn tối đa $|Q|\\cdot |\\Delta|$ trạng thái.'
      },
      {
        id: 'tp-a-03', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-moore-mealy',
        source: '🌟 Nâng cao · Rosen §13.2 & Kandar',
        title: 'Chặn trên số trạng thái khi chuyển một Máy Mealy sang Máy Moore tương đương',
        question: '[🌟 Nâng cao — Rosen §13.2 / Kandar] Giả sử một Máy Mealy có $|Q| = 4$ trạng thái và bảng chữ cái đầu ra $|\\Delta| = 3$ ký tự. Khi chuyển sang Máy Moore tương đương bằng thuật toán tách trạng thái theo ký tự đầu ra đi vào, số trạng thái tối đa (trường hợp xấu nhất) của Máy Moore là:',
        options: [
          '$4$ trạng thái.',
          '$7$ trạng thái ($|Q| + |\\Delta|$).',
          '$12$ trạng thái ($|Q| \\cdot |\\Delta|$ — hoặc $13$ nếu cần thêm trạng thái khởi đầu mới).',
          '$3^4 = 81$ trạng thái.'
        ],
        answer: 2,
        explanation: 'Trong Máy Mealy, cùng một trạng thái $q$ có thể nhận nhiều cung đi vào mang các ký tự đầu ra khác nhau trong $\\Delta$. Để đưa đầu ra lên gắn cố định vào trạng thái (chuẩn Moore), ta phải tách $q$ thành tối đa $|\\Delta|$ bản sao $(q, y)$ cho từng ký tự ra $y \\in \\Delta$ → tối đa $|Q|\\cdot |\\Delta| = 4 \\times 3 = 12$ trạng thái (cộng tối đa 1 trạng thái đầu nếu $q_0$ không có bản sao nào khớp đầu ra ban đầu).'
      },
      {
        id: 'tp-a-04', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-grammars-chomsky',
        source: '🌟 Nâng cao · Linz §3.3 & Rosen §13.1',
        title: 'Văn phạm tuyến tính phải (Right-Linear) và bẫy trộn quy tắc phải + trái',
        question: '[🌟 Nâng cao — Linz §3.3] Văn phạm $G_1$ chỉ có luật dạng $A \\to xB$ hoặc $A \\to x$ (tuyến tính phải), còn văn phạm $G_2$ có các luật $S \\to aA \\mid \\varepsilon$ và $A \\to Sb$ (trộn cả tuyến tính phải lẫn tuyến tính trái). Ngôn ngữ $L(G_1)$ và $L(G_2)$ thuộc lớp nào?',
        options: [
          'Cả $L(G_1)$ và $L(G_2)$ đều chắc chắn là ngôn ngữ chính quy.',
          '$L(G_1)$ **chắc chắn là ngôn ngữ chính quy**, còn $L(G_2) = \\{a^n b^n : n \\ge 0\\}$ là **ngôn ngữ phi ngữ cảnh KHÔNG chính quy** (trộn luật tuyến tính phải và trái trong cùng một văn phạm có thể phá vỡ tính chính quy!).',
          'Cả hai đều không chính quy.',
          '$L(G_1)$ chỉ sinh được ngôn ngữ hữu hạn.'
        ],
        answer: 1,
        explanation: 'Định lý 3.3 & 3.4 trong Linz (2017): Văn phạm **thuần** tuyến tính phải (hoặc **thuần** tuyến tính trái) sinh đúng lớp ngôn ngữ chính quy. Tuy nhiên, một văn phạm **tuyến tính chung** trộn lẫn $S \\to aA$ (phải) và $A \\to Sb$ (trái) tạo thành phép suy dẫn $S \\Rightarrow aA \\Rightarrow aSb \\Rightarrow \\dots \\Rightarrow a^n b^n$, vượt ra ngoài lớp chính quy!'
      },
      {
        id: 'tp-a-05', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-grammars-chomsky',
        source: '🌟 Nâng cao · TAFL Q45, Q48, Q49, Q81 & Linz Ch.11',
        title: 'Hệ phân cấp Chomsky (Type 3, 2, 1, 0) và ngôn ngữ aᵐbᵐcᵐ',
        question: '[🌟 Nâng cao — Linz Ch.11 / TAFL] Trong Hệ phân cấp Chomsky, ngôn ngữ $L = \\{a^m b^m c^m \\mid m \\ge 1\\}$ nằm ở tầng thấp nhất nào, và loại Automaton nào đoán nhận đúng lớp **Ngôn ngữ Phi ngữ cảnh (Type 2)**?',
        options: [
          '$L$ là ngôn ngữ chính quy (Type 3); Type 2 do DFA đoán nhận.',
          '$L$ là ngôn ngữ phi ngữ cảnh (Type 2); Type 2 do Turing Machine đoán nhận.',
          '$L$ là **ngôn ngữ nhạy ngữ cảnh (Type 1 — không phải Type 2 và không phải Type 3)**; lớp Type 2 (Context-Free) do **Automaton đẩy xuống (Pushdown Automaton — PDA = ε-NFA + 1 ngăn xếp Stack)** đoán nhận.',
          '$L$ không thuộc hệ phân cấp Chomsky.'
        ],
        answer: 2,
        explanation: 'Một ngăn xếp (Stack) của PDA chỉ có thể đếm khớp một cặp số lượng (như $a^m b^m$), nhưng khi đẩy $a$ vào rồi bật ra để khớp $b$ thì ngăn xếp đã cạn sạch, không thể khớp tiếp $c^m$! Do đó $\\{a^m b^m c^m\\}$ **không phi ngữ cảnh** (chứng minh bằng Bổ đề Bơm cho CFL), mà thuộc tầng **Type 1 (Context-Sensitive / LBA)**. Thứ tự bao hàm chặt: $\\text{Type 3 (Regular / FA)} \\subsetneq \\text{Type 2 (CFL / PDA)} \\subsetneq \\text{Type 1 (CSL / LBA)} \\subsetneq \\text{Type 0 (RE / TM)}$.'
      },
      {
        id: 'tp-a-06', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-grammars-chomsky',
        source: '🌟 Nâng cao · TAFL Q19, Q26, Q69, Q90 & Linz Ch.6',
        title: 'Dạng chuẩn Chomsky (CNF), Greibach (GNF) và thuật toán phân tích CYK',
        question: '[🌟 Nâng cao — Linz Ch.6 / TAFL] Luật sản xuất dạng $A \\to a B$ (với $a \\in \\Sigma$, $B \\in V$) hay tổng quát $A \\to a\\alpha$ thuộc dạng chuẩn nào, còn dạng chuẩn **Chomsky (CNF)** chỉ cho phép các luật dạng nào (trừ $S \\to \\varepsilon$) để thuật toán quy hoạch động **CYK** phân tích chuỗi trong thời gian đa thức $O(n^3)$?',
        options: [
          '$A \\to aB$ thuộc **Greibach Normal Form (GNF)** (không có đệ quy trái); còn **Chomsky Normal Form (CNF)** chỉ cho phép đúng hai dạng $A \\to BC$ (2 biến) hoặc $A \\to a$ (1 ký tự kết thúc).',
          '$A \\to aB$ thuộc CNF; còn GNF chỉ cho phép $A \\to BC$.',
          'Cả hai dạng đều cho phép luật đơn vị $A \\to B$ và ký hiệu vô ích.',
          'CYK chỉ chạy được cho DFA chứ không chạy cho CFG.'
        ],
        answer: 0,
        explanation: 'Theo Linz §6.2: **CNF** ép mọi luật (ngoài $S \\to \\varepsilon$ nếu $\\varepsilon \\in L$) về $A \\to BC$ hoặc $A \\to a$ (không có luật vô ích, không luật đơn vị $A \\to B$, không $\\varepsilon$-production) nên mọi cây suy dẫn đều là cây nhị phân — cho phép thuật toán **CYK** kiểm tra $w \\in L(G)$ trong $O(n^3)$. **GNF** ép vế phải luôn bắt đầu bằng 1 ký tự kết thúc ($A \\to a\\alpha$), loại bỏ hoàn toàn đệ quy trái.'
      },
      {
        id: 'tp-a-07', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-closure-decidability',
        source: '🌟 Nâng cao · Linz §4.1 & Hopcroft Ch.4',
        title: 'Tính đóng của Ngôn ngữ Chính quy dưới Homomorphism, Inverse Homomorphism và Reversal',
        question: '[🌟 Nâng cao — Linz §4.1 / Hopcroft] Cho $L$ là một ngôn ngữ chính quy và $h: \\Sigma^* \\to \\Gamma^*$ là một đồng cấu chuỗi (homomorphism, thay mỗi ký tự $a$ bằng chuỗi $h(a)$). Phát biểu nào sau đây **ĐÚNG**?',
        options: [
          'Chỉ có $h(L)$ chính quy, còn nghịch đảo $h^{-1}(L)$ và đảo ngược $L^R$ có thể không chính quy.',
          'Cả **ảnh đồng cấu $h(L)$**, **nghịch ảnh đồng cấu $h^{-1}(L)$**, **ngôn ngữ đảo ngược $L^R$**, và **thương phải $L_1 / L_2$** đều **chắc chắn là ngôn ngữ chính quy**!',
          'Ngôn ngữ chính quy không đóng dưới phép thương $L_1 / L_2$ nếu $L_2$ không chính quy.',
          'Chỉ $L^R$ chính quy còn $h(L)$ không chính quy.'
        ],
        answer: 1,
        explanation: 'Lớp ngôn ngữ chính quy có tập tính đóng cực kỳ mạnh: (1) $h(L)$ chính quy bằng cách thay mỗi ký tự $a$ trong Regex của $L$ bởi $h(a)$; (2) $h^{-1}(L)$ chính quy bằng cách xây DFA mới có hàm chuyển $\\delta\'(q, a) = \\hat{\\delta}(q, h(a))$; (3) $L^R$ chính quy bằng cách đảo chiều toàn bộ cung của NFA và đổi vai trò đầu/đích; (4) thậm chí thương phải $L_1 / L_2 = \\{x : \\exists y \\in L_2,\\; xy \\in L_1\\}$ vẫn chính quy với **mọi** ngôn ngữ $L_2$ bất kỳ!'
      },
      {
        id: 'tp-a-08', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-closure-decidability',
        source: '🌟 Nâng cao · Linz §4.2 & TAFL Q72, Q100',
        title: 'So sánh Tính Quyết định được (Decidability) giữa Ngôn ngữ Chính quy (DFA) và CFG / Turing Machine',
        question: '[🌟 Nâng cao — Linz §4.2 / TAFL] Bài toán nào dưới đây là **QUYẾT ĐỊNH ĐƯỢC (Decidable)** cho Ngôn ngữ Chính quy (cho dưới dạng DFA), nhưng trở thành **KHÔNG QUYẾT ĐỊNH ĐƯỢC (Undecidable)** đối với Văn phạm Phi ngữ cảnh (CFG)?',
        options: [
          'Kiểm tra tính thành viên $w \\in L$.',
          'Kiểm tra tính rỗng $L = \\emptyset$.',
          'Kiểm tra **tính tương đương hai ngôn ngữ ($L_1 = L_2$)** và kiểm tra **tính phổ quát ($L = \\Sigma^*$)** (cũng như kiểm tra tính nhập nhằng của CFG).',
          'Cả $L_1 = L_2$ lẫn $w \\in L$ đều không quyết định được cho DFA.'
        ],
        answer: 2,
        explanation: 'Với DFA, ta quyết định được $L_1 = L_2$ bằng cách kiểm tra hiệu đối xứng $(L_1 \\cap \\overline{L_2}) \\cup (\\overline{L_1} \\cap L_2) = \\emptyset$ (chỉ cần BFS tìm trạng thái chấp nhận khả đạt!) hoặc so sánh 2 minDFA đẳng cấu. Với CFG, cả kiểm tra $L(G_1) = L(G_2)$, $L(G) = \\Sigma^*$ lẫn kiểm tra văn phạm có nhập nhằng hay không đều đã được chứng minh là **Undecidable** (quy về bài toán dừng Halting Problem / PCP)!'
      },
      {
        id: 'tp-a-09', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-closure-decidability',
        source: '🌟 Nâng cao · Linz §4.2',
        title: 'Thuật toán quyết định tính Vô hạn của ngôn ngữ DFA trong thời gian đa thức',
        question: '[🌟 Nâng cao — Linz §4.2] Cho một DFA $M$ có $n$ trạng thái. Theo định lý quyết định tính hữu hạn trong Linz §4.2, $L(M)$ là **vô hạn** khi và chỉ khi điều kiện nào sau đây thỏa mãn?',
        options: [
          'Đồ thị chuyển trạng thái của $M$ có ít nhất một chu trình bất kỳ.',
          '$M$ chấp nhận ít nhất một chuỗi $w$ có độ dài nằm trong khoảng **$n \\le |w| < 2n$** (tương đương trên đồ thị có ít nhất một chu trình vừa đi được tới từ $q_0$, vừa đi được tới một trạng thái chấp nhận $q_f \\in F$).',
          'Số trạng thái chấp nhận $|F| \\ge n/2$.',
          'Mọi trạng thái của $M$ đều là trạng thái chấp nhận.'
        ],
        answer: 1,
        explanation: 'Nếu chỉ có một chu trình chết (không dẫn tới $F$ hoặc không đến được từ $q_0$) thì không tạo ra chuỗi chấp nhận nào. $L(M)$ vô hạn $\\iff$ tồn tại đường đi từ $q_0$ qua một chu trình rồi tới $F$ $\\iff$ tồn tại chuỗi $w \\in L(M)$ thỏa $n \\le |w| < 2n$ (theo Bổ đề Bơm: mọi chuỗi dài $\\ge n$ có thể rút ngắn dần từng chu trình độ dài $\\le n$ cho tới khi rơi vào đoạn $[n, 2n-1]$!).'
      },
      {
        id: 'tp-a-10', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-diff2-markov',
        source: '🌟 Nâng cao · Elaydi Ch.2 (Teaching Plan)',
        title: 'Nghiệm tổng quát của Phương trình Sai phân Tuyến tính Cấp 2 khi có Nghiệm đặc trưng kép',
        question: '[🌟 Nâng cao — Elaydi Ch.2] Xét phương trình sai phân tuyến tính thuần nhất cấp 2: $x_{n+2} - 1.2 x_{n+1} + 0.36 x_n = 0$. Phương trình đặc trưng và dạng nghiệm tổng quát cùng tính ổn định của điểm cân bằng $0$ là:',
        options: [
          'Nghiệm kép $r = 0.6$; nghiệm tổng quát **$x_n = (C_1 + C_2 n)(0.6)^n$**, và vì $|r| = 0.6 < 1$ nên $x_n \\to 0$ (ổn định tiệm cận!).',
          'Nghiệm kép $r = 0.6$; nghiệm tổng quát $x_n = C_1 (0.6)^n + C_2 (-0.6)^n$.',
          'Nghiệm kép $r = 0.6$; vì có nhân tử $n$ nên $x_n \\to \\infty$ (không ổn định!).',
          'Nghiệm phức liên hợp nên dao động mãi không tắt.'
        ],
        answer: 0,
        explanation: 'Phương trình đặc trưng $r^2 - 1.2 r + 0.36 = (r - 0.6)^2 = 0$ có nghiệm kép $r = 0.6$. Khi có nghiệm kép, hai nghiệm cơ sở độc lập tuyến tính là $r^n$ và $n r^n$, nên $x_n = (C_1 + C_2 n)(0.6)^n$. Đừng mắc bẫy nhân tử $n$: hàm mũ $(0.6)^n$ suy giảm nhanh hơn đa thức $n$ rất nhiều ($\\lim_{n\\to\\infty} n\\cdot 0.6^n = 0$), nên cân bằng $0$ **ổn định tiệm cận** khi $|r| < 1$ (chỉ khi $|r| = 1$ mới phân kỳ tuyến tính như $n$!).'
      },
      {
        id: 'tp-a-11', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-diff2-markov',
        source: '🌟 Nâng cao · Elaydi Ch.2 & Giordano Ch.11',
        title: 'Nghiệm đặc trưng phức của Phương trình Sai phân Cấp 2 và Điều kiện Ổn định',
        question: '[🌟 Nâng cao — Elaydi Ch.2] Xét phương trình sai phân $x_{n+2} - x_{n+1} + 0.5 x_n = 0$. Hai nghiệm đặc trưng là $r_{1,2} = 0.5 \\pm 0.5 i$. Quỹ đạo $x_n$ có dáng điệu nào khi $n \\to \\infty$?',
        options: [
          'Hội tụ đơn điệu một chiều về $0$.',
          'Dao động tuần hoàn biên độ không đổi (vì mô-đun bằng $1$).',
          '**Dao động tắt dần về $0$** với biên độ co theo mô-đun $R = |r| = \\sqrt{0.5^2 + 0.5^2} = \\dfrac{\\sqrt{2}}{2} \\approx 0.707 < 1$ và tần số góc $\\theta = \\pi/4$.',
          'Dao động bùng nổ ra vô cực.'
        ],
        answer: 2,
        explanation: 'Với cặp nghiệm phức $r = R e^{\\pm i\\theta}$, nghiệm thực tổng quát có dạng $x_n = R^n (C_1 \\cos(n\\theta) + C_2 \\sin(n\\theta))$. Ở đây $R = \\sqrt{0.25 + 0.25} = \\sqrt{0.5} \\approx 0.7071 < 1$, nên $R^n \\to 0$: hệ dao động tắt dần về $0$ theo chu kỳ góc $\\theta = \\arctan(1) = \\pi/4$ (8 bước một vòng).'
      },
      {
        id: 'tp-a-12', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-diff2-markov',
        source: '🌟 Nâng cao · Assignment Brief M4 Dir. C & Elaydi',
        title: 'Tốc độ hội tụ (Mixing Time) của Chuỗi Markov và vai trò trị riêng thứ hai |λ₂|',
        question: '[🌟 Nâng cao — Elaydi / Assignment Brief Hướng C] Một chuỗi Markov bất khả quy và phi tuần hoàn (ergodic) có ma trận chuyển $P$ sở hữu trị riêng lớn nhất $\\lambda_1 = 1$ và trị riêng có mô-đun lớn thứ hai là $|\\lambda_2| < 1$. Đại lượng nào quyết định tốc độ hội tụ (mixing time) của $P^n \\mathbf{v}_0$ về phân phối dừng $\\boldsymbol{\\pi}$?',
        options: [
          'Chỉ phụ thuộc vào số trạng thái $k$, không phụ thuộc vào trị riêng.',
          'Sai số $||P^n \\mathbf{v}_0 - \\boldsymbol{\\pi}||$ suy giảm theo lũy thừa **$O(|\\lambda_2|^n)$**: $|\\lambda_2|$ càng nhỏ (gần $0$) thì chuỗi trộn càng nhanh; $|\\lambda_2|$ càng sát $1$ thì mixing time càng dài ($\\sim 1/(1 - |\\lambda_2|)$).',
          'Sai số suy giảm theo $O(\\lambda_1^n) = O(1)$.',
          'Chuỗi chỉ hội tụ khi $|\\lambda_2| > 1$.'
        ],
        answer: 1,
        explanation: 'Khai triển vector ban đầu theo cơ sở riêng: $P^n \\mathbf{v}_0 = \\boldsymbol{\\pi} + c_2 \\lambda_2^n \\mathbf{u}_2 + c_3 \\lambda_3^n \\mathbf{u}_3 + \\dots$. Khi $n$ lớn, số hạng chi phối tốc độ tắt của độ lệch chính là $|\\lambda_2|^n$. Hiệu $1 - |\\lambda_2|$ gọi là **khoảng cách phổ (spectral gap)**: spectral gap càng lớn, chuỗi Markov hội tụ về cân bằng càng nhanh!'
      },
      {
        id: 'tp-a-13', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-logistic-lyapunov',
        source: '🌟 Nâng cao · Giordano Ch.12 & Strogatz',
        title: 'Phương pháp Trực tiếp Lyapunov chứng minh ổn định khi Tuyến tính hóa (Jacobian) thất bại',
        question: '[🌟 Nâng cao — Giordano Ch.12] Xét hệ phi tuyến 2D $\\dot{x} = -y - x^3,\\; \\dot{y} = x - y^3$ tại gốc $(0, 0)$. Ma trận Jacobian tại gốc là $J(0,0) = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$ cho $\\tau = 0, \\Delta = 1$ (trường hợp biên Tâm, tuyến tính hóa không kết luận được!). Dùng hàm Lyapunov $V(x, y) = x^2 + y^2$, ta tính được đạo hàm quỹ đạo $\\dot{V}$ bằng bao nhiêu và kết luận gì?',
        options: [
          '$\\dot{V} = 0$, nên gốc $(0, 0)$ chắc chắn là Tâm.',
          '$\\dot{V} = 2x\\dot{x} + 2y\\dot{y} = -2(x^4 + y^4) < 0$ với mọi $(x, y) \\ne (0, 0)$, chứng tỏ $V$ giảm chặt dọc mọi quỹ đạo → gốc $(0, 0)$ thực chất là **ổn định tiệm cận toàn cục (xoáy hút phi tuyến)**!',
          '$\\dot{V} = +2(x^4 + y^4) > 0$, nên gốc không ổn định.',
          'Không thể dùng hàm Lyapunov vì hệ có bậc 3.'
        ],
        answer: 1,
        explanation: 'Một kết quả cực đẹp vượt ra ngoài tuyến tính hóa Jacobian! Khi Jacobian cho $\\tau = 0, \\Delta > 0$ (cặp trị riêng thuần ảo), các số hạng bậc cao (như $-x^3, -y^3$) có thể bẻ cong vòng tròn thành xoáy hút hoặc xoáy đẩy. Hàm Lyapunov $V(x, y) = x^2 + y^2 > 0$ có $\\dot{V} = 2x(-y - x^3) + 2y(x - y^3) = -2(x^4 + y^4) < 0$ ngoài gốc, chứng minh **ngay lập tức** mọi quỹ đạo đều mất năng lượng và xoáy chặt về $(0, 0)$!'
      },
      {
        id: 'tp-a-14', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-logistic-lyapunov',
        source: '🌟 Nâng cao · Giordano Ch.12 & Poincaré–Bendixson',
        title: 'Định lý Poincaré–Bendixson và ngưỡng số chiều tối thiểu để xuất hiện Hỗn loạn (Chaos) trong ODE liên tục',
        question: '[🌟 Nâng cao — Giordano Ch.12] So sánh hành vi định tính có thể xảy ra trong **hệ ODE tự trị liên tục** ở 1 chiều, 2 chiều và 3 chiều, khẳng định nào sau đây là ĐÚNG?',
        options: [
          'ODE tự trị liên tục 2D có thể sinh ra hỗn loạn tất định (Chaos) giống như Logistic rời rạc 1D.',
          'Trong ODE tự trị liên tục: **1D** chỉ có hội tụ đơn điệu/phân kỳ; **2D** có thêm dao động và **Chu trình giới hạn (Limit Cycle)** nhưng theo **Định lý Poincaré–Bendixson** vẫn **KHÔNG thể có Chaos** (vì quỹ đạo trên mặt phẳng không thể tự cắt nhau); Chaos trong hệ liên tục chỉ có thể xuất hiện từ **3 chiều trở lên** (như hệ Lorenz 3D).',
          'Chu trình giới hạn không thể tồn tại trong ODE 2D.',
          'Mọi hệ ODE 3D đều hỗn loạn.'
        ],
        answer: 1,
        explanation: 'Vì định lý tồn tại và duy nhất nghiệm cấm hai quỹ đạo ODE tự trị cắt nhau trong không gian pha, trên mặt phẳng 2D một quỹ đạo bị nhốt trong vùng kín chỉ có thể tiến về điểm cân bằng hoặc bám vào một **chu trình giới hạn khép kín (Limit Cycle)** (Định lý Poincaré–Bendixson). Muốn có chuyển động hỗn loạn không lặp lại trong miền bị chặn (strange attractor), không gian pha liên tục bắt buộc cần ít nhất **3 chiều**.'
      },
      {
        id: 'tp-a-15', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-logistic-lyapunov',
        source: '🌟 Nâng cao · Sample MCQ Q40 (Teaching Plan Instructor Doc)',
        title: 'Phân loại phương trình vi phân cân bằng năng lượng nhà kính (Greenhouse Microclimate)',
        question: '[🌟 Nâng cao — Sample MCQ Q40] Trong mô hình cân bằng năng lượng nhà kính, tốc độ biến thiên áp suất hơi nước $e$ được mô tả bởi $\\dfrac{de}{dt} = k(e)\\cdot (e_s - e) - \\gamma e$, trong đó hệ số truyền $k(e)$ là một **hàm bậc hai** theo chính $e$. Phương trình này thuộc loại nào?',
        options: [
          'Phương trình vi phân thường (ODE) tuyến tính cấp 1.',
          '**Phương trình vi phân thường (ODE) phi tuyến cấp 1** (vì chỉ có đạo hàm bậc nhất theo một biến độc lập $t$, nhưng vế phải chứa tích $k(e)\\cdot e$ bậc ba theo biến phụ thuộc $e$).',
          'Phương trình đạo hàm riêng (PDE) cấp 2.',
          'Phương trình sai phân ngẫu nhiên rời rạc.'
        ],
        answer: 1,
        explanation: 'Phân loại chính xác một phương trình vi phân dựa trên 3 tiêu chí: (1) chỉ có 1 biến độc lập $t$ → **ODE** (không phải PDE); (2) bậc đạo hàm cao nhất là $de/dt$ → **cấp 1**; (3) hệ số $k(e)$ phụ thuộc bậc hai vào chính ẩn hàm $e$ tạo ra số hạng $e^3$ → **phi tuyến**.'
      },
      {
        id: 'tp-a-16', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-lp-ilp-theory',
        source: '🌟 Nâng cao · Sample MCQ Q3, Q5, Q6 & Matoušek–Gärtner',
        title: 'Định lý Đối ngẫu Mạnh (Strong Duality) và Điều kiện Bù Lỏng lẻo (Complementary Slackness)',
        question: '[🌟 Nâng cao — Matoušek & Gärtner / Sample MCQ Q3, Q5, Q6] Trong Quy hoạch Tuyến tính (LP), hai hệ quả nền tảng nào sau đây của lý thuyết đối ngẫu là **ĐÚNG**?',
        options: [
          'Nếu bài toán gốc (Primal) không bị chặn (Unbounded) thì bài toán đối ngẫu (Dual) cũng không bị chặn.',
          '(1) Nếu Primal **không bị chặn (Unbounded)** thì Dual bắt buộc **vô nghiệm (Infeasible)**; và (2) theo **Complementary Slackness**, nếu một ràng buộc gốc đang **không chặt (strictly non-binding, còn dư tài nguyên)** tại nghiệm tối ưu thì **giá bóng (shadow price / biến đối ngẫu $y_i^*$)** tương ứng bắt buộc bằng **$0$**!',
          'Tăng vế phải của một ràng buộc đang còn dư tài nguyên luôn làm tăng giá trị tối ưu của hàm mục tiêu.',
          'Mọi biến gốc và biến đối ngẫu đều phải dương chặt tại đỉnh tối ưu.'
        ],
        answer: 1,
        explanation: 'Theo Đối ngẫu Yếu/Mạnh: mỗi nghiệm khả thi của Dual tạo ra một chặn trên/dưới cho Primal; nên nếu Primal không bị chặn thì Dual không thể có bất kỳ nghiệm khả thi nào (Infeasible). Theo Bù Lỏng lẻo ($y_i^*(b_i - (Ax^*)_i) = 0$), một tài nguyên đang dùng chưa hết (non-binding) có giá trị biên (shadow price) bằng $0$ — cho thêm tài nguyên đó cũng không làm hàm mục tiêu tốt thêm chút nào!'
      },
      {
        id: 'tp-a-17', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-lp-ilp-theory',
        source: '🌟 Nâng cao · Sample MCQ Q16, Q27 & Nemhauser–Wolsey',
        title: 'Ma trận Toàn đơn mô-đun (Total Unimodularity) và sự khác biệt giữa Assignment chuẩn vs IAP',
        question: '[🌟 Nâng cao — Nemhauser & Wolsey / Sample MCQ Q16, Q27] Một ma trận ràng buộc $A$ gọi là **Toàn đơn mô-đun (Totally Unimodular — TU)** nếu mọi định thức con vuông của nó chỉ nhận giá trị trong $\\{-1, 0, +1\\}$. Hệ quả quan trọng nhất của tính chất TU đối với ILP ($Ax \\le b, b \\in \\mathbb{Z}^m$) là gì?',
        options: [
          'Bài toán vẫn là NP-Hard và cần cây Branch-and-Bound hàm mũ.',
          '**Mọi nghiệm cơ sở khả thi (đỉnh) của nới lỏng LP liên tục đều tự động là vector nguyên**, nên giải bằng Simplex trên LP liên tục là ra ngay nghiệm nguyên tối ưu mà không cần Branch-and-Bound (như bài toán Phân công cổ điển 1–1; còn IAP có thêm ràng buộc trùng ca/cửa sổ thời gian nên mất tính TU!).',
          'Mọi ràng buộc đều bị dư thừa.',
          'Khoảng cách tích nguyên (Integrality Gap) luôn tiến ra vô cực.'
        ],
        answer: 1,
        explanation: 'Theo quy tắc Cramer, nghịch đảo của mọi ma trận cơ sở $B$ trích từ ma trận TU chỉ gồm các số nguyên (vì $\\det(B) = \\pm 1$), nên mọi đỉnh $x_B = B^{-1} b$ tự động nguyên khi $b$ nguyên! Bài toán Assignment cổ điển (đồ thị hai phía) có ma trận liên thuộc đỉnh–cạnh là TU, nên giải được trong thời gian đa thức. Khi thêm các ràng buộc phức tạp (trùng giờ, min-max, cân bằng nhiều tuần trong IAP), ma trận mất tính TU nên ta cần ILP/CBC thực sự.'
      },
      {
        id: 'tp-a-18', tier: 'advanced', examSet: 'tp-advanced', topic: 'adv-lp-ilp-theory',
        source: '🌟 Nâng cao · Sample MCQ Q15, Q19, Q23 & Nemhauser–Wolsey',
        title: 'Quy tắc Cắt tỉa (Fathoming) trong Nhánh-và-Cận & Bao hàm Hình học của Mặt cắt Hợp lệ (Valid Cut)',
        question: '[🌟 Nâng cao — Nemhauser & Wolsey / Sample MCQ Q15, Q19] Gọi $P_{\\text{LP}}$ là miền khả thi nới lỏng LP, $P_{\\text{I}}$ là bao lồi các điểm nguyên khả thi, và $P_{\\text{cut}}$ là miền sau khi thêm một mặt cắt hợp lệ (như bất đẳng thức siết nguyên của M2 hay mặt cắt Gomory). Quan hệ bao hàm nào luôn đúng, và trong bài toán **cực đại hóa** Branch-and-Bound, trường hợp nào **KHÔNG** được phép cắt tỉa (fathom) nút?',
        options: [
          '$P_{\\text{I}} \\subseteq P_{\\text{cut}} \\subseteq P_{\\text{LP}}$; và **KHÔNG** được cắt tỉa khi nghiệm nới lỏng LP của nút còn phân số nhưng giá trị mục tiêu của nó **lớn hơn chặt** nghiệm nguyên tốt nhất hiện có (incumbent $Z^*$).',
          '$P_{\\text{cut}} \\subseteq P_{\\text{I}} \\subseteq P_{\\text{LP}}$; cắt tỉa ngay khi nghiệm có biến phân số.',
          '$P_{\\text{LP}} \\subseteq P_{\\text{cut}} \\subseteq P_{\\text{I}}$; chỉ cắt tỉa khi nút vô nghiệm.',
          'Mặt cắt hợp lệ luôn loại bỏ một nửa số điểm nguyên khả thi.'
        ],
        answer: 0,
        explanation: 'Một mặt cắt hợp lệ (valid inequality / cutting plane) phải siết nhỏ miền liên tục ($P_{\\text{cut}} \\subseteq P_{\\text{LP}}$) nhưng **tuyệt đối không được cắt mất bất kỳ điểm nguyên khả thi nào** ($P_{\\text{I}} \\subseteq P_{\\text{cut}}$) — giống hệt bất đẳng thức siết $d_i \\ge \\theta + (1 - 2\\theta)(w_i - k)$ trong Module 2 của BTL! Trong Branch-and-Bound cực đại hóa, ta chỉ cắt tỉa nút khi: (1) vô nghiệm, (2) cận trên LP $\\le Z^*$, hoặc (3) nghiệm LP đã nguyên toàn bộ.'
      }
    ];

    TP_QUESTIONS.forEach(q => {
      if (!EB.QUESTIONS.some(x => x.id === q.id)) EB.QUESTIONS.push(q);
    });
  }

  /* ========================================================================
     4. 6 ADVANCED LECTURE MODULES (🌟 Nâng cao — Giáo trình & Tài liệu Tham khảo)
     ======================================================================== */
  const ADV_LESSONS = [
    {
      id: 'adv-moore-mealy',
      part: 'ADV',
      tier: 'advanced',
      number: 'NC-1',
      title: '🌟 Nâng cao 1: Máy Moore & Máy Mealy (Automata có Đầu ra — Rosen Ch.13 & Kandar)',
      shortTitle: 'NC-1. Moore & Mealy',
      tagline: 'Mở rộng từ giáo trình Rosen Ch. 13 & Kandar/TAFL (không có trong slide chính khóa): bộ dịch chuỗi 6-tuple và thuật toán chuyển đổi tương đương',
      conceptChain: 'Bộ nhận dạng (5-tuple) → Bộ dịch chuỗi Transducer (6-tuple) → Moore (đầu ra ở Trạng thái, |out|=|in|+1) ↔ Mealy (đầu ra ở Cung, |out|=|in|) → Tách trạng thái |Q|·|Δ|',
      prereq: 'Bài 2 (DFA cơ bản)',
      leadsTo: '🌟 Nâng cao 2: Văn phạm Chính quy & Hệ phân cấp Chomsky',
      beats: [
        {
          id: 'adv1-b1',
          phase: '🌟 Mở rộng Giáo trình',
          phaseTone: 'violet',
          title: 'Finite Automata có Đầu ra là gì? Định nghĩa 6-tuple của Máy Moore và Máy Mealy',
          narrative: `Trong các bài giảng chính khóa (Slide Ch4), ta mới học **Automaton chấp nhận ngôn ngữ (Accepter — DFA/NFA)**: đọc hết một chuỗi và chỉ trả lời đúng một bit **Chấp nhận (Accept)** hoặc **Từ chối (Reject)**. Tuy nhiên, trong thiết kế mạch số, bộ giải mã truyền thông hay bộ phát hiện mẫu luồng bit (được trình bày kỹ ở **Rosen Chương 13** và **Kandar / TAFL MCQ**), ta cần máy **phát ra một chuỗi ký tự đầu ra** tương ứng với mỗi tín hiệu đi vào — gọi là **Bộ biến đổi hữu hạn (Finite-State Transducer)**.

Vì không còn nhiệm vụ "chấp nhận/từ chối", cả **Máy Moore** lẫn **Máy Mealy** đều **không có tập trạng thái kết thúc $F$**, mà được định nghĩa bằng một **bộ 6 thành phần (6-tuple)** $(Q, \\Sigma, \\Delta, \\delta, \\lambda, q_0)$:
- $Q, \\Sigma, \\delta, q_0$: tập trạng thái hữu hạn, bảng chữ cái vào, hàm chuyển $\\delta: Q \\times \\Sigma \\to Q$ và trạng thái khởi đầu (giống hệt DFA).
- $\\Delta$: **bảng chữ cái đầu ra** hữu hạn (Output alphabet).
- $\\lambda$: **hàm đầu ra** — chính là điểm phân biệt cốt lõi giữa hai mô hình:
  1. **Máy Moore:** $\\lambda: Q \\to \\Delta$ — đầu ra **chỉ phụ thuộc vào trạng thái hiện tại**. Ngay khi khởi động ở $q_0$ (chưa đọc ký tự nào), máy đã phát ra ký tự $\\lambda(q_0)$, nên với chuỗi vào độ dài $n = |w|$, chuỗi đầu ra luôn có độ dài **$n + 1$**!
  2. **Máy Mealy:** $\\lambda: Q \\times \\Sigma \\to \\Delta$ — đầu ra phụ thuộc vào **cả trạng thái hiện tại lẫn ký tự đầu vào** (ghi nhãn \`in / out\` ngay trên mỗi cung). Đọc đúng $n$ ký tự thì đi qua $n$ cung → chuỗi đầu ra có độ dài đúng bằng **$n$**!`,
          theorem: {
            title: '📐 Định lý Tương đương Moore ↔ Mealy (Rosen §13.2 & Kandar)',
            body: `Hai mô hình Moore và Mealy có **sức mạnh biểu diễn hoàn toàn tương đương** (bỏ qua ký tự đầu tiên $\\lambda(q_0)$ ứng với chuỗi rỗng $\\varepsilon$ của Moore):\n- **Chuyển Moore $\\to$ Mealy:** Giữ nguyên tập trạng thái $Q$; với mỗi cung $q \\xrightarrow{a} p$, gán nhãn đầu ra trên cung bằng đúng đầu ra của trạng thái đích $\\lambda_{\\text{Mealy}}(q, a) = \\lambda_{\\text{Moore}}(p)$. Số trạng thái giữ nguyên $|Q|$.\n- **Chuyển Mealy $\\to$ Moore:** Nếu một trạng thái $p$ có các cung đi vào mang $k$ giá trị đầu ra khác nhau ($k \\le |\\Delta|$), ta tách $p$ thành $k$ bản sao $(p, y_1), \\dots, (p, y_k)$, mỗi bản sao giữ nguyên cung ra của $p$ nhưng gắn đầu ra cố định $y_i$. Số trạng thái tối đa là $|Q| \\cdot |\\Delta|$.`
          },
          lookFor: `Hãy nhập một chuỗi nhị phân bất kỳ (VD \`10110\`) vào **Bộ mô phỏng Moore vs Mealy phát hiện chuỗi con \`10\`** ở bên phải để so sánh trực tiếp độ dài chuỗi ra ($|w|+1$ vs $|w|$) và thời điểm phát tín hiệu \`1\` của hai máy!`,
          sim: {
            kind: 'adv-stage', stageId: 'moore-mealy',
            title: '🌟 Mô phỏng Sống: Máy Moore vs Máy Mealy (Phát hiện "10")',
            context: 'Bài toán thiết kế mạch **phát hiện mẫu bit `10`** trên luồng nhị phân $\\Sigma = \\{0, 1\\}$ với đầu ra $\\Delta = \\{0, 1\\}$ (`1` khi vừa thấy xong `10`, ngược lại `0`). So sánh song song **Máy Moore ($3$ trạng thái `q0, q1, q2`, phát theo nút)** và **Máy Mealy ($2$ trạng thái `s0, s1`, phát theo cung)**.',
            word: '10110'
          }
        },
        {
          id: 'adv1-b2',
          phase: '🧠 So sánh & Ứng dụng',
          phaseTone: 'amber',
          title: 'Khi nào dùng Moore, khi nào dùng Mealy? Cạm bẫy kinh điển trong đề TAFL / Kandar',
          narrative: `Trong thực tế kỹ thuật số và các câu hỏi trắc nghiệm giáo trình (TAFL Q52–Q63, Q74–Q76), hãy nhớ nhanh 4 điểm khác biệt thực dụng giữa hai máy:
1. **Độ trễ phản ứng:** Máy Mealy phản ứng ngay lập tức trên cung chuyển khi thấy ký tự vào (nhanh hơn 1 chu kỳ xung nhịp), nhưng đầu ra dễ bị nhiễu *glitch* nếu tín hiệu vào chưa ổn định. Máy Moore chỉ đổi đầu ra khi chốt sang trạng thái mới (an toàn, đồng bộ với xung nhịp *clock* nhưng thường tốn nhiều trạng thái hơn).
2. **Độ dài chuỗi ra:** Với chuỗi vào dài $n$, tỷ số độ dài $\\text{input} : \\text{output}$ của Mealy luôn là **$1:1$ ($n : n$)**, còn của Moore luôn là **$n : (n + 1)$** (chuỗi rỗng $\\varepsilon$ vẫn sinh ra 1 ký tự $\\lambda(q_0)$!).
3. **Không có trạng thái kết thúc:** Đừng bao giờ nhầm chọn đáp án "Mealy/Moore có trạng thái chấp nhận" — cả hai đều là *transducer* 6-tuple.`,
          check: {
            question: 'Một Máy Mealy có 5 trạng thái và bảng chữ cái đầu ra $\\Delta = \\{0, 1\\}$. Khi đọc chuỗi vào độ dài $8$, độ dài chuỗi ra của Mealy là bao nhiêu, và nếu đổi sang Máy Moore tương đương thì cần tối đa bao nhiêu trạng thái (không kể trạng thái khởi đầu bổ sung)?',
            options: [
              'Độ dài ra $= 8$; Moore cần tối đa $5 \\times 2 = 10$ trạng thái.',
              'Độ dài ra $= 9$; Moore cần tối đa $5$ trạng thái.',
              'Độ dài ra $= 8$; Moore cần tối đa $2^5 = 32$ trạng thái.',
              'Độ dài ra $= 7$; Moore cần tối đa $7$ trạng thái.'
            ],
            answer: 0,
            explanation: 'Máy Mealy phát 1 ký tự trên mỗi bước chuyển nên chuỗi ra dài đúng bằng $|w| = 8$. Khi tách trạng thái để chuyển sang Moore, mỗi trong 5 trạng thái tách tối đa theo $|\\Delta| = 2$ ký tự đầu ra đi vào → tối đa $5 \\times 2 = 10$ trạng thái.'
          },
          sim: {
            kind: 'adv-stage', stageId: 'moore-mealy',
            title: '🌟 Mô phỏng Sống: Máy Moore vs Máy Mealy (Phát hiện "10")',
            context: 'Vẫn là **bộ phát hiện mẫu `10`** chạy trên chuỗi lặp chồng `101010` (hoặc chuỗi bạn tự nhập). Hãy đối chiếu từng bước để thấy sự khác nhau về **số lượng trạng thái**, **độ dài chuỗi đầu ra** ($|w|+1$ so với $|w|$) và **thời điểm bật bit `1`** giữa hai máy.',
            word: '101010'
          }
        }
      ]
    },
    {
      id: 'adv-grammars-chomsky',
      part: 'ADV',
      tier: 'advanced',
      number: 'NC-2',
      title: '🌟 Nâng cao 2: Văn phạm Chính quy & Hệ phân cấp Chomsky (Linz §3.3, Ch.5–11 & Rosen §13.1)',
      shortTitle: 'NC-2. Văn phạm & Chomsky',
      tagline: 'Chuyển 2 chiều DFA ↔ Văn phạm tuyến tính phải, bẫy trộn phải–trái, và bức tranh 4 tầng Chomsky (FA → PDA → LBA → Turing)',
      conceptChain: 'Văn phạm G=(V,Σ,P,S) → Tuyến tính phải / trái ⇔ Regular → Bẫy trộn phải+trái (aⁿbⁿ) → Hệ phân cấp Chomsky (Type 3 ⊂ Type 2 ⊂ Type 1 ⊂ Type 0) & CNF/GNF/CYK',
      prereq: 'Bài 5 (FA ↔ Regex & Pumping Lemma)',
      leadsTo: '🌟 Nâng cao 3: Phép toán Đóng Nâng cao & Tính Quyết định được',
      beats: [
        {
          id: 'adv2-b1',
          phase: '🌟 Mở rộng Giáo trình',
          phaseTone: 'violet',
          title: 'Văn phạm Hình thức $G = (V, \\Sigma, P, S)$ và Tương đương DFA $\\leftrightarrow$ Văn phạm Tuyến tính Phải',
          narrative: `Nếu Automaton là cỗ máy **đoán nhận (recognize)** xem một chuỗi có thuộc ngôn ngữ hay không, thì **Văn phạm hình thức (Formal Grammar)** là hệ thống quy tắc **sinh (generate)** ra mọi chuỗi của ngôn ngữ đó. Một văn phạm là bộ 4 thành phần $G = (V, \\Sigma, P, S)$ gồm tập biến (non-terminals) $V$, tập ký tự kết thúc (terminals) $\\Sigma$, tập luật sản xuất $P$ và biến khởi đầu $S \\in V$.

Trong **Linz §3.3**, ta định nghĩa **Văn phạm Chính quy (Regular Grammar)** là văn phạm mà mọi luật đều thuộc **thuần một kiểu**:
- **Tuyến tính phải (Right-Linear):** Mọi luật có dạng $A \\to x B$ hoặc $A \\to x$ (với $A, B \\in V$ và $x \\in \\Sigma^*$).
- **Tuyến tính trái (Left-Linear):** Mọi luật có dạng $A \\to B x$ hoặc $A \\to x$.

**Quy tắc dịch 2 chiều cực dễ giữa DFA và Văn phạm tuyến tính phải:** Mỗi trạng thái $q_i$ của DFA chính là một biến $A_i \\in V$ (với $S = q_0$); mỗi cung chuyển $q_i \\xrightarrow{a} q_j$ trở thành luật sản xuất **$A_i \\to a A_j$**; và mỗi trạng thái chấp nhận $q_f \\in F$ có thêm luật kết thúc **$A_f \\to \\varepsilon$**!

> **Cạm bẫy kinh điển:** Nếu một văn phạm **trộn lẫn** cả luật tuyến tính phải ($S \\to aA$) lẫn luật tuyến tính trái ($A \\to Sb$) trong cùng một bộ luật, nó trở thành *văn phạm tuyến tính tổng quát* và có thể sinh ra $a^n b^n$ — **không còn là ngôn ngữ chính quy nữa!**`,
          theorem: {
            title: '📐 Hệ phân cấp Chomsky (Chomsky Hierarchy — 4 Tầng Ngôn ngữ & Máy tương ứng)',
            body: `| Tầng | Tên lớp Ngôn ngữ | Dạng luật Văn phạm | Cỗ máy đoán nhận | Ví dụ đặc trưng |\n| --- | --- | --- | --- | --- |\n| **Type 3** | Chính quy (Regular) | $A \\to aB \\mid a$ (thuần phải/trái) | **DFA / NFA / ε-NFA** | $(a+b)^* abb$, số 0 chẵn |\n| **Type 2** | Phi ngữ cảnh (Context-Free — CFL) | $A \\to \\alpha$ ($A \\in V$) | **Pushdown Automaton (PDA = ε-NFA + Stack)** | $\\{a^n b^n\\}$, palindrome $ww^R$ |\n| **Type 1** | Nhạy ngữ cảnh (Context-Sensitive — CSL) | $\\alpha A \\beta \\to \\alpha \\gamma \\beta$ ($|\\gamma| \\ge 1$) | **Linear Bounded Automaton (LBA)** | $\\{a^n b^n c^n\\}$, $\\{ww\\}$ |\n| **Type 0** | Đệ quy đếm được (RE) | $\\alpha \\to \\beta$ (tự do) | **Máy Turing (Turing Machine)** | Bài toán dừng (Halting) |`
          },
          lookFor: `Hãy bấm lần lượt vào **4 vòng tròn đồng tâm của Hệ phân cấp Chomsky** bên phải để soi chi tiết dạng luật, cỗ máy, ví dụ ranh giới và cách biến đổi DFA → Văn phạm tuyến tính phải!`,
          sim: {
            kind: 'adv-stage', stageId: 'chomsky',
            title: '🌟 Khám phá Hệ phân cấp Chomsky (Type 3 ⊂ 2 ⊂ 1 ⊂ 0)',
            context: 'Sơ đồ $4$ vòng lồng nhau biểu diễn **quan hệ bao hàm nghiêm ngặt của $4$ lớp ngôn ngữ Chomsky** từ hẹp nhất (Type 3 — Regular trong chương trình chính khóa) tới rộng nhất (Type 0 — Máy Turing). Nhấp vào từng tầng để xem dạng luật sinh, mô hình máy tương ứng và ngôn ngữ ranh giới.',
            selectedLevel: 3
          }
        },
        {
          id: 'adv2-b2',
          phase: '🧠 Dạng chuẩn CFG',
          phaseTone: 'amber',
          title: 'Rút gọn CFG, Dạng chuẩn Chomsky (CNF), Greibach (GNF) & Thuật toán CYK',
          narrative: `Bộ đề **TAFL MCQ** trong Teaching Plan hỏi khá nhiều về phần rút gọn Văn phạm Phi ngữ cảnh (Linz Ch. 6):
- **Ký hiệu hữu ích (Useful symbol):** Một biến $X$ gọi là hữu ích khi và chỉ khi nó vừa **khả đạt (reachable)** từ $S$ ($S \\Rightarrow^* \\alpha X \\beta$) vừa **sinh được chuỗi kết thúc (generating)** ($X \\Rightarrow^* w \\in \\Sigma^*$).
- **Luật vô ích / rỗng / đơn vị:** Trước khi đưa về dạng chuẩn, ta lần lượt khử: (1) luật rỗng $A \\to \\varepsilon$ (null production), (2) luật đơn vị $A \\to B$ (unit production), (3) ký hiệu vô ích (useless symbols).
- **Chomsky Normal Form (CNF):** Chỉ gồm luật dạng $A \\to BC$ hoặc $A \\to a$ → cây suy dẫn là cây nhị phân chuẩn, giúp thuật toán **CYK** phân tích cú pháp trong $O(n^3)$.
- **Greibach Normal Form (GNF):** Mọi luật có dạng $A \\to a\\alpha$ (bắt đầu bằng đúng 1 ký tự kết thúc) → loại sạch đệ quy trái (*left recursion*)!`,
          check: {
            question: 'Xét văn phạm $G$: $S \\to aS \\mid AB$, $A \\to \\varepsilon$, $B \\to \\varepsilon$, $D \\to b$. Đâu là ký hiệu vô ích (không đến được từ $S$), và loại bài toán nào nhận diện đúng ngôn ngữ $L = \\{a^n b^n c^n : n \\ge 1\\}$?',
            options: [
              '$D$ là ký hiệu không khả đạt (vô ích); $\\{a^n b^n c^n\\}$ là ngôn ngữ Type 1 (Context-Sensitive, đoán nhận bởi LBA — không phải CFL).',
              '$A$ là ký hiệu vô ích; $\\{a^n b^n c^n\\}$ là ngôn ngữ chính quy.',
              'Không có ký hiệu vô ích; $\\{a^n b^n c^n\\}$ do PDA đoán nhận.',
              '$S$ là ký hiệu vô ích; $\\{a^n b^n c^n\\}$ chỉ có Máy Turing đoán nhận.'
            ],
            answer: 0,
            explanation: 'Từ biến khởi đầu $S$, không có bất kỳ luật nào dẫn tới biến $D$, nên $D \\to b$ là luật vô ích cần loại bỏ. Ngôn ngữ $\\{a^n b^n c^n\\}$ cần so khớp 3 bộ đếm đồng thời (vượt quá sức chứa 1 ngăn xếp của PDA) nên thuộc tầng Type 1 (CSL / LBA).'
          },
          sim: {
            kind: 'adv-stage', stageId: 'chomsky',
            title: '🌟 Khám phá Hệ phân cấp Chomsky (Type 3 ⊂ 2 ⊂ 1 ⊂ 0)',
            context: 'Đang tập trung vào tầng **Type 2 (Context-Free Grammar / PDA)** — nơi xuất hiện khái niệm ký hiệu hữu ích, dạng chuẩn CNF/GNF và giới hạn 1 ngăn xếp. Nhấp so sánh với Type 3 (Regular) và Type 1 (`{aⁿbⁿcⁿ}`).',
            selectedLevel: 2
          }
        }
      ]
    },
    {
      id: 'adv-closure-decidability',
      part: 'ADV',
      tier: 'advanced',
      number: 'NC-3',
      title: '🌟 Nâng cao 3: Phép toán Đóng Nâng cao & Thuật toán Quyết định (Linz Ch.4 & Hopcroft)',
      shortTitle: 'NC-3. Đóng & Quyết định',
      tagline: 'Homomorphism, Inverse Homomorphism, Reversal, Thương phải và bảng đối chiếu tính Quyết định được (Decidable vs Undecidable)',
      conceptChain: 'Đồng cấu h(L) & Nghịch ảnh h⁻¹(L) → Đảo ngược Lᴿ & Thương L₁/L₂ → 4 Bài toán Quyết định trên DFA (w∈L, L=∅, |L|<∞, L₁=L₂) → Đối chiếu Undecidable ở CFG/TM',
      prereq: 'Bài 4 (Product & MinDFA)',
      leadsTo: '🌟 Nâng cao 4: Sai phân Cấp 2 & Mixing Time Chuỗi Markov',
      beats: [
        {
          id: 'adv3-b1',
          phase: '🌟 Mở rộng Giáo trình',
          phaseTone: 'violet',
          title: 'Bốn phép toán Đóng nâng cao của Ngôn ngữ Chính quy (Linz §4.1)',
          narrative: `Ngoài các phép toán cơ bản đã học trên lớp (Hợp, Giao, Nối, Kleene Star, Phần bù, Hiệu), **Linz §4.1** và **Hopcroft** mở rộng thêm 4 phép toán đóng cực mạnh — thường dùng làm "đòn bẩy" để chứng minh một ngôn ngữ phức tạp là không chính quy mà không phải bơm trực tiếp:
1. **Đảo ngược ($L^R = \\{w^R : w \\in L\\}$):** Lấy NFA của $L$, đảo ngược chiều toàn bộ mũi tên, biến trạng thái đầu cũ thành duy nhất trạng thái đích, và tạo một trạng thái đầu mới nối $\\varepsilon$ tới mọi trạng thái đích cũ → $L^R$ luôn chính quy!
2. **Đồng cấu chuỗi ($h(L)$):** Cho ánh xạ $h: \\Sigma \\to \\Gamma^*$ thay từng ký tự bằng một chuỗi. Chỉ cần thay mỗi ký tự $a$ trong Regex của $L$ bởi chuỗi $h(a)$ → $h(L)$ luôn chính quy!
3. **Nghịch ảnh đồng cấu ($h^{-1}(L) = \\{w : h(w) \\in L\\}$):** Từ DFA $M = (Q, \\Gamma, \\delta, q_0, F)$ của $L$, xây DFA mới trên $\\Sigma$ với hàm chuyển bước gộp $\\delta\'(q, a) = \\hat{\\delta}(q, h(a))$ → $h^{-1}(L)$ luôn chính quy!
4. **Thương phải ($L_1 / L_2 = \\{x : \\exists y \\in L_2,\\; xy \\in L_1\\}$):** Nếu $L_1$ chính quy thì $L_1 / L_2$ **luôn chính quy với MỌI tập $L_2$ bất kỳ** (kể cả khi $L_2$ không chính quy hay không quyết định được — vì ta chỉ cần thay tập chấp nhận $F$ của DFA $L_1$ thành tập các trạng thái $q$ từ đó đi được một chuỗi thuộc $L_2$ tới $F$!).`,
          theorem: {
            title: '📐 Bốn Bài toán Quyết định được (Decidable) trên DFA (Linz §4.2)',
            body: `Cho DFA $M_1, M_2$ ($|Q| = n$), mọi bài toán sau đều có **thuật toán dừng trong thời gian đa thức**:\n1. **Thành viên ($w \\in L(M_1)$):** Chạy DFA trên $w$ mất $O(|w|)$.\n2. **Tính rỗng ($L(M_1) = \\emptyset$):** Chạy BFS từ $q_0$; rỗng $\\iff$ không có trạng thái chấp nhận nào khả đạt.\n3. **Tính hữu hạn ($|L(M_1)| < \\infty$):** Vô hạn $\\iff$ tồn tại chu trình trên một đường đi từ $q_0$ tới $F$ $\\iff$ tồn tại $w \\in L(M_1)$ với $n \\le |w| < 2n$.\n4. **Tính tương đương ($L(M_1) = L(M_2)$):** Kiểm tra hiệu đối xứng $(L_1 \\setminus L_2) \\cup (L_2 \\setminus L_1) = \\emptyset$ bằng Product Automaton rồi chạy BFS tính rỗng!`
          },
          lookFor: `Quan sát **Ma trận Tính Đóng & Tính Quyết định được (Regular vs CFL)** ở bên phải — bấm lọc giữa hai chế độ để thấy chính xác ranh giới nơi mọi thứ còn quyết định được ở DFA nhưng "sụp đổ" thành Undecidable ở CFG!`,
          sim: {
            kind: 'adv-stage', stageId: 'decidability',
            title: '🌟 Ma trận Tính Đóng & Quyết định được: Regular vs CFG',
            context: 'Bảng đối chiếu $7$ bài toán kiểm chứng thuật toán (chế độ **Tính Quyết định được**) và các phép toán tập hợp (chế độ **Tính Đóng**) giữa hai lớp **Ngôn ngữ Chính quy (DFA)** và **Phi ngữ cảnh (CFG/PDA)**, giúp xác định ranh giới bài toán nào giải được bằng thuật toán.',
            tab: 'decide'
          }
        },
        {
          id: 'adv3-b2',
          phase: '🧠 So sánh Ranh giới',
          phaseTone: 'amber',
          title: 'Vì sao các bài toán Tương đương và Nhập nhằng sụp đổ ở CFG & Máy Turing?',
          narrative: `Một câu hỏi phân loại cao thủ trong TAFL Q72 & Q100: trong khi DFA giải được sạch sẽ tính rỗng, tính hữu hạn, tính tương đương và tính phổ quát ($L = \\Sigma^*$), thì chỉ cần bước lên một bậc sang **Văn phạm Phi ngữ cảnh (CFG)**:
- Tính thành viên ($w \\in L(G)$), tính rỗng ($L(G) = \\emptyset$) và tính hữu hạn vẫn **quyết định được** (CYK & đồ thị sinh).
- Nhưng **kiểm tra $L(G_1) = L(G_2)$**, **kiểm tra $L(G) = \\Sigma^*$**, **kiểm tra $L(G_1) \\cap L(G_2) = \\emptyset$**, và **kiểm tra $G$ có nhập nhằng (ambiguous) hay không** đều là **KHÔNG QUYẾT ĐỊNH ĐƯỢC (Undecidable)**!
- Bước lên Máy Turing (Type 0), ngay cả **Bài toán Dừng (Halting Problem)** cũng là *recursively enumerable* nhưng **undecidable** (không tồn tại thuật toán tổng quát nào giải được cho mọi chương trình).`,
          check: {
            question: 'Cho một DFA $M$ gồm $n = 6$ trạng thái. Để kiểm tra xem $L(M)$ có vô hạn hay không bằng cách thử chuỗi, theo định lý Linz §4.2 ta chỉ cần kiểm tra các chuỗi có độ dài thuộc đoạn nào?',
            options: [
              'Độ dài từ $1$ đến $5$.',
              'Độ dài từ **$6$ đến $11$** ($n \\le |w| < 2n$).',
              'Độ dài từ $12$ trở lên.',
              'Không có cận trên nào, bài toán không quyết định được.'
            ],
            answer: 1,
            explanation: 'Với $n = 6$, định lý Linz §4.2 khẳng định $L(M)$ vô hạn $\\iff$ tồn tại chuỗi chấp nhận $w$ có độ dài thỏa $n \\le |w| < 2n$, tức $6 \\le |w| \\le 11$.'
          },
          sim: {
            kind: 'adv-stage', stageId: 'decidability',
            title: '🌟 Ma trận Tính Đóng & Quyết định được: Regular vs CFG',
            context: 'Đang mở chế độ **Tính Đóng (Closure)** để đối chiếu các phép toán cơ bản và nâng cao (đảo ngược $L^R$, đồng cấu $h(L)$, nghịch ảnh $h^{-1}(L)$, thương phải $L_1/L_2$) giữa lớp Chính quy và Phi ngữ cảnh. Chuyển tab để so lại tính quyết định được.',
            tab: 'closure'
          }
        }
      ]
    },
    {
      id: 'adv-diff2-markov',
      part: 'ADV',
      tier: 'advanced',
      number: 'NC-4',
      title: '🌟 Nâng cao 4: Sai phân Tuyến tính Cấp 2 & Mixing Time Chuỗi Markov (Elaydi & Giordano Ch.11)',
      shortTitle: 'NC-4. Sai phân Cấp 2 & Mixing',
      tagline: 'Phương trình đặc trưng cấp 2 (3 dạng nghiệm thực/kép/phức), tiêu chuẩn ổn định Schur–Cohn và tốc độ hội tụ Markov theo |λ₂|',
      conceptChain: 'Sai phân cấp 2 xₙ₊₂+axₙ₊₁+bxₙ=0 → Phương trình đặc trưng r²+ar+b=0 → Nghiệm thực / Kép (n·rⁿ) / Phức (Rⁿcos nθ) → Ổn định |rᵢ|<1 → Mixing Time Markov O(|λ₂|ⁿ)',
      prereq: 'Bài 6 & Bài 7 (Sai phân 1D & Markov 2D)',
      leadsTo: '🌟 Nâng cao 5: Logistic Giải tích, Hàm Lyapunov & Poincaré–Bendixson',
      beats: [
        {
          id: 'adv4-b1',
          phase: '🌟 Mở rộng Giáo trình',
          phaseTone: 'violet',
          title: 'Giải Phương trình Sai phân Tuyến tính Cấp 2 bằng Phương trình Đặc trưng (Elaydi Ch.2)',
          narrative: `Ở Bài 6 chính khóa ta học phương trình sai phân cấp 1 ($x_{n+1} = f(x_n)$), trong đó tương lai chỉ phụ thuộc vào **1 bước trước**. Trong giáo trình **Elaydi (2005)** và **Giordano Ch. 11**, nhiều mô hình thực tế (như tăng trưởng thỏ Fibonacci, dao động kinh tế Samuelson, độ trễ sinh học 2 kỳ) phụ thuộc vào **hai bước gần nhất**:
$$x_{n+2} + a\\, x_{n+1} + b\\, x_n = 0 \\qquad (b \\ne 0).$$
Tìm nghiệm thử dạng lũy thừa $x_n = r^n$ ($r \\ne 0$), ta thu được **Phương trình đặc trưng bậc hai**: $r^2 + a r + b = 0$ với biệt thức $\\Delta = a^2 - 4b$. Dạng nghiệm tổng quát phụ thuộc hoàn toàn vào dấu của $\\Delta$:
1. **$\\Delta > 0$ (Hai nghiệm thực phân biệt $r_1 \\ne r_2$):** $x_n = C_1 r_1^n + C_2 r_2^n$.
2. **$\\Delta = 0$ (Nghiệm thực kép $r_1 = r_2 = r$):** $x_n = (C_1 + C_2 n)\\, r^n$.
3. **$\\Delta < 0$ (Cặp nghiệm phức liên hợp $r = \\alpha \\pm i\\beta = R e^{\\pm i\\theta}$ với $R = \\sqrt{b}$):** $x_n = R^n\\big(C_1 \\cos(n\\theta) + C_2 \\sin(n\\theta)\\big)$.`,
          theorem: {
            title: '📐 Tiêu chuẩn Ổn định Tiệm cận (Schur–Cohn) & Định lý Mixing Time Chuỗi Markov',
            body: `1. **Ổn định sai phân cấp 2:** Điểm cân bằng $x^* = 0$ ổn định tiệm cận toàn cục $\\iff$ **mọi nghiệm đặc trưng đều nằm chặt bên trong đường tròn đơn vị** ($|r_1| < 1$ và $|r_2| < 1$). Điều kiện đại số tương đương (Schur–Cohn): $|a| < 1 + b < 2$.\n2. **Chuỗi Markov bất khả quy & phi tuần hoàn (Hướng C của BTL):** Ma trận ngẫu nhiên $P$ luôn có $\\lambda_1 = 1$ (ứng với phân phối dừng $\\boldsymbol{\\pi}$) và mọi trị riêng khác thỏa $|\\lambda_k| < 1$. Độ lệch sau $n$ bước suy giảm theo **$O(|\\lambda_2|^n)$**, trong đó $|\\lambda_2|$ là mô-đun trị riêng lớn thứ hai — khoảng cách phổ $1 - |\\lambda_2|$ càng lớn thì chuỗi hội tụ về trạng thái dừng càng nhanh!`
          },
          lookFor: `Hãy thử kéo thanh trượt hệ số \`a, b\` (hoặc bấm các preset **Nghiệm kép ổn định**, **Dao động phức tắt dần**, **Fibonacci phân kỳ**) ở **Phòng thí nghiệm Sai phân Cấp 2** bên phải để thấy nghiệm đặc trưng và quỹ đạo đổi hình tức thì!`,
          sim: {
            kind: 'adv-stage', stageId: 'diff2',
            title: '🌟 Bộ giải Trực quan Sai phân Cấp 2: xₙ₊₂ + a·xₙ₊₁ + b·xₙ = 0',
            context: 'Cho phương trình sai phân tuyến tính thuần nhất cấp 2 $x_{n+2} + a x_{n+1} + b x_n = 0$ với điều kiện đầu cố định $x_0 = 1,\\; x_1 = 0.5$ trong $n = 0 \\dots 24$ bước. Điều chỉnh $a, b$ để xem nghiệm đặc trưng $r^2 + ar + b = 0$ quyết định dạng quỹ đạo thực/kép/phức và tính ổn định.',
            a: -1.0, b: 0.5
          }
        },
        {
          id: 'adv4-b2',
          phase: '🧠 Kiểm chứng Cấp 2',
          phaseTone: 'amber',
          title: 'Trường hợp biên $|r| = 1$ và liên hệ với ma trận đồng hành (Companion Matrix)',
          narrative: `Một điểm liên kết tuyệt đẹp giữa Bài 7 (Hệ 2D) và Sai phân Cấp 2: bất kỳ phương trình sai phân cấp 2 nào cũng viết lại được thành hệ sai phân 2D bậc 1 bằng cách đặt $y_n = x_{n+1}$:
$$\\begin{pmatrix} x_{n+1} \\\\ y_{n+1} \\end{pmatrix} = \\begin{pmatrix} 0 & 1 \\\\ -b & -a \\end{pmatrix} \\begin{pmatrix} x_n \\\\ y_n \\end{pmatrix}.$$
Trị riêng của **ma trận đồng hành** này chính là hai nghiệm $r_1, r_2$ của phương trình đặc trưng $r^2 + ar + b = 0$! Nhờ đó, tiêu chuẩn $|r_1|, |r_2| < 1$ thực chất là trường hợp riêng của tiêu chuẩn **bán kính phổ $\\rho(A) < 1$** cho hệ rời rạc nhiều chiều.`,
          check: {
            question: 'Cho phương trình sai phân $x_{n+2} - 2 x_{n+1} + x_n = 0$. Điểm cân bằng $0$ có ổn định không và nghiệm tổng quát có dạng gì?',
            options: [
              'Nghiệm kép $r = 1$; nghiệm tổng quát $x_n = C_1 + C_2 n$ → **KHÔNG ổn định** (phân kỳ tuyến tính khi $C_2 \\ne 0$).',
              'Nghiệm kép $r = 1$; nghiệm tổng quát $x_n = C_1$ → ổn định tiệm cận.',
              'Hai nghiệm phân biệt $1$ và $-1$ → dao động điều hòa.',
              'Nghiệm phức $|r| < 1$ → tắt dần về $0$.'
            ],
            answer: 0,
            explanation: 'Phương trình đặc trưng $(r - 1)^2 = 0$ có nghiệm kép $r = 1$, cho nghiệm tổng quát $x_n = (C_1 + C_2 n)1^n = C_1 + C_2 n$. Khi $C_2 \\ne 0$, $|x_n| \\to \\infty$ nên không ổn định!'
          },
          sim: {
            kind: 'adv-stage', stageId: 'diff2',
            title: '🌟 Bộ giải Trực quan Sai phân Cấp 2: xₙ₊₂ + a·xₙ₊₁ + b·xₙ = 0',
            context: 'Đang nạp cấu hình $a = -1.2,\\; b = 0.36$ ($x_0 = 1, x_1 = 0.5$) tương ứng trường hợp **nghiệm kép** $r = 0.6$ nằm trong đường tròn đơn vị. Thử đối chiếu với nút `Fibonacci` hoặc `Dao động chu kỳ 4` để thấy trường hợp biên $|r| \\ge 1$.',
            a: -1.2, b: 0.36
          }
        }
      ]
    },
    {
      id: 'adv-logistic-lyapunov',
      part: 'ADV',
      tier: 'advanced',
      number: 'NC-5',
      title: '🌟 Nâng cao 5: Logistic Giải tích, Hàm Lyapunov & Định lý Poincaré–Bendixson (Giordano Ch.12 & Calc §8.6)',
      shortTitle: 'NC-5. Lyapunov & Phân nhánh',
      tagline: 'Chứng minh nghiệm đóng Logistic, điểm uốn P = K/2, phương pháp năng lượng Lyapunov khi Jacobian thất bại và ranh giới Chaos theo số chiều',
      conceptChain: 'Logistic tách biến ⇒ P(t)=K/(1+Ae⁻ʳᵗ) → Điểm uốn P=K/2 → Khi Jacobian cho τ=0 ⇒ Hàm Lyapunov V(x,y) → Poincaré–Bendixson (2D không có Chaos, 3D mới có Chaos)',
      prereq: 'Bài 8 & Bài 9 (ODE 1D & ODE 2D Jacobian)',
      leadsTo: '🌟 Nâng cao 6: Lý thuyết Sâu LP/ILP (Đối ngẫu, Total Unimodularity & Gomory Cut)',
      beats: [
        {
          id: 'adv5-b1',
          phase: '🌟 Mở rộng Giáo trình',
          phaseTone: 'violet',
          title: 'Nghiệm Giải tích Logistic, Điểm uốn $K/2$ (Calculus §8.6) & Phương pháp Lyapunov',
          narrative: `Trong Bài 8 chính khóa, ta chủ yếu vẽ đường pha định tính cho ODE 1D Logistic $\\dfrac{dP}{dt} = r P\\left(1 - \\dfrac{P}{K}\\right)$. Trong **Calculus §8.6** (link trong Teaching Plan) và **Sample MCQ Q35**, ta còn cần nắm vững **nghiệm đóng giải tích** thu được bằng phân tích phân thức hữu tỷ:
$$P(t) = \\frac{K}{1 + A e^{-rt}}, \\qquad \\text{với } A = \\frac{K - P_0}{P_0}.$$
Từ nghiệm đóng này, ta giải chính xác thời gian đạt bất kỳ quy mô $P \\in (0, K)$ nào: $t = \\dfrac{1}{r} \\ln\\left(\\dfrac{A P}{K - P}\\right)$. Đặc biệt, khi $0 < P_0 < K/2$, đường cong hình chữ **S (sigmoid)** uốn từ lõm lên sang lõm xuống tại đúng **$P = K/2$** — thời điểm tốc độ tăng trưởng đạt cực đại $rK/4$!

### Khi Tuyến tính hóa Jacobian (Bài 9) bất lực: Phương pháp Trực tiếp Lyapunov
Ở Bài 9, khi ma trận Jacobian tại điểm cân bằng cho **$\\tau = 0, \\Delta > 0$** (trị riêng thuần ảo — trường hợp *không hyperbolic*), hệ tuyến tính hóa là Tâm (vòng tròn kín), nhưng **hệ phi tuyến gốc có thể là Tâm, Xoáy hút hoặc Xoáy đẩy**! Để phân xử mà không cần giải phương trình vi phân, **Aleksandr Lyapunov** đề xuất tìm một hàm "năng lượng" $V(x, y)$ thỏa $V(0,0) = 0$ và $V(x,y) > 0$ quanh gốc, rồi tính đạo hàm dọc quỹ đạo $\\dot{V} = \\frac{\\partial V}{\\partial x}\\dot{x} + \\frac{\\partial V}{\\partial y}\\dot{y}$:
- Nếu **$\\dot{V} \\le 0$** quanh gốc → điểm cân bằng **ổn định (Lyapunov stable)**.
- Nếu **$\\dot{V} < 0$** chặt ngoài gốc → năng lượng giảm liên tục về $0$, chứng minh **ổn định tiệm cận**!`,
          theorem: {
            title: '📐 Định lý Poincaré–Bendixson & Phân loại Phân nhánh (Bifurcations)',
            body: `1. **Ngưỡng chiều cho Hỗn loạn (Chaos) trong ODE tự trị liên tục:**\n   - **1D:** Chỉ có hội tụ/phân kỳ đơn điệu (không dao động, không Chaos).\n   - **2D:** Có dao động và **Chu trình giới hạn (Limit Cycle)**, nhưng theo **Poincaré–Bendixson** vẫn **KHÔNG thể có Chaos** (vì quỹ đạo liên tục trên mặt phẳng không thể cắt nhau!).\n   - **≥ 3D:** Mới có thể xuất hiện **Chaos** (như hệ khí quyển Lorenz 3D).\n2. **Ba kiểu phân nhánh kinh điển:** *Saddle-Node* (sinh/hủy cặp 2 điểm cân bằng như đánh bắt qua $h_c = rK/4$), *Transcritical* (2 điểm cân bằng đổi tính ổn định cho nhau như dịch bệnh qua $R_0 = 1$), và *Hopf Bifurcation* (điểm xoáy đổi dấu $\\tau$ sinh ra Chu trình giới hạn trong 2D).`
          },
          lookFor: `Hãy bấm chuyển đổi giữa hai bài mẫu có sẵn ở **Bộ giải Logistic Giải tích** bên phải (**Sample MCQ Q35** với $K=1000, r=0.5, P_0=100$ và **Calculus §8.6 $dP/dt = 6P - 4P^2$**) để quan sát đường cong chữ S, điểm uốn $K/2$ và thời gian đạt mục tiêu!`,
          sim: {
            kind: 'adv-stage', stageId: 'logistic-analytic',
            title: '🌟 Bộ giải Logistic Giải tích P(t) = K / (1 + Ae⁻ʳᵗ) & Điểm uốn K/2',
            context: 'Bài toán **dân số Logistic giải tích (Sample MCQ Q35)**: mô hình $\\dot{P} = rP(1 - P/K)$ với sức chứa $K = 1000$, tốc độ $r = 0.5$, xuất phát $P_0 = 100$ và mục tiêu cần đạt $P = 700$. Mô phỏng vẽ đường cong chữ S, đánh dấu điểm uốn $K/2$ và tính thời điểm đạt mục tiêu.',
            K: 1000, r: 0.5, P0: 100, targetP: 700
          }
        },
        {
          id: 'adv5-b2',
          phase: '🧠 Thực chiến Lyapunov',
          phaseTone: 'amber',
          title: 'Ví dụ trọn vẹn kiểm tra ổn định bằng Hàm Lyapunov $V(x, y) = x^2 + y^2$',
          narrative: `Xét hệ $\\dot{x} = -y - x^3,\\; \\dot{y} = x - y^3$ tại $(0, 0)$:
1. Ma trận Jacobian $J(0,0) = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$ có $\\tau = 0, \\Delta = 1 > 0$ → **Tuyến tính hóa không kết luận được!**
2. Chọn hàm Lyapunov $V(x, y) = x^2 + y^2 > 0$ (năng lượng khoảng cách bình phương tới gốc).
3. Tính đạo hàm dọc quỹ đạo:
$$\\dot{V} = 2x\\dot{x} + 2y\\dot{y} = 2x(-y - x^3) + 2y(x - y^3) = -2xy - 2x^4 + 2xy - 2y^4 = -2(x^4 + y^4) < 0 \\quad (\\forall (x,y) \\ne (0,0)).$$
Hai số hạng chéo $\\mp 2xy$ triệt tiêu hoàn hảo, để lại $\\dot{V} < 0$ chặt ở mọi điểm khác gốc → gốc $(0, 0)$ **ổn định tiệm cận toàn cục**!`,
          check: {
            question: 'Trong hệ ODE liên tục tự trị $\\dot{x} = f(x, y),\\; \\dot{y} = g(x, y)$ trên mặt phẳng 2D, hành vi dài hạn nào sau đây bị **Định lý Poincaré–Bendixson** cấm xảy ra trong một miền đóng bị chặn?',
            options: [
              'Hội tụ về một điểm cân bằng ổn định.',
              'Tiến về một Chu trình giới hạn khép kín (Limit Cycle).',
              'Chuyển động **hỗn loạn tất định (Strange Attractor / Chaos)** không bao giờ lặp lại.',
              'Chuyển động dọc theo đường nối yên ngựa.'
            ],
            answer: 2,
            explanation: 'Định lý Poincaré–Bendixson chứng minh quỹ đạo 2D liên tục bị chặn chỉ có thể tiến về điểm cân bằng, chu trình giới hạn hoặc đồ thị nối điểm yên ngựa — **tuyệt đối không thể hỗn loạn** (Chaos liên tục đòi hỏi ít nhất 3 chiều).'
          },
          sim: {
            kind: 'adv-stage', stageId: 'logistic-analytic',
            title: '🌟 Bộ giải Logistic Giải tích P(t) = K / (1 + Ae⁻ʳᵗ) & Điểm uốn K/2',
            context: 'Bài toán **Calculus §8.6** với phương trình $\\dot{P} = 6P - 4P^2 = 6P(1 - P/1.5)$ (sức chứa $K = 1.5$, tốc độ $r = 6$), xuất phát từ $P_0 = 0.2$ và mục tiêu $P = 1.0$. So sánh vị trí điểm uốn $K/2 = 0.75$ và thời gian đạt ngưỡng trên đồ thị.',
            K: 1.5, r: 6.0, P0: 0.2, targetP: 1.0
          }
        }
      ]
    },
    {
      id: 'adv-lp-ilp-theory',
      part: 'ADV',
      tier: 'advanced',
      number: 'NC-6',
      title: '🌟 Nâng cao 6: Lý thuyết Sâu LP/ILP — Đối ngẫu, Total Unimodularity & Mặt cắt Gomory (Sample MCQ & Matoušek)',
      shortTitle: 'NC-6. LP/ILP Nâng cao',
      tagline: 'Chuyên đề tổng hợp từ Sample MCQ Outcome (Q1–Q27), Matoušek & Gärtner và Nemhauser–Wolsey — nền tảng lý thuyết cho Module 2 BTL',
      conceptChain: 'Simplex & Reduced Cost → Strong Duality & Complementary Slackness → Total Unimodularity (Assignment chuẩn) → Integrality Gap & Cutting Planes (Gomory / Strengthening Cut M2)',
      prereq: 'Tab BTL Assignment — Module 2 (ILP)',
      leadsTo: 'Luyện 18 câu Trắc nghiệm 🌟 Nâng cao ở Tab 2!',
      beats: [
        {
          id: 'adv6-b1',
          phase: '🌟 Mở rộng Giáo trình',
          phaseTone: 'violet',
          title: 'Đối ngẫu Mạnh, Giá bóng (Shadow Price) & Chi phí Rút gọn (Reduced Cost)',
          narrative: `Tài liệu **Sample MCQ Outcome** trong Teaching Plan (Q1–Q14) đào sâu lý thuyết Quy hoạch Tuyến tính từ giáo trình **Matoušek & Gärtner** (nền tảng đứng sau CBC của Module 2 BTL). Năm nguyên lý cốt lõi cần nắm:
1. **Đa nghiệm tối ưu (Alternate Optima):** Trong bài toán cực đại hóa Simplex, điều kiện đảm bảo có nghiệm đỉnh tối ưu khác là mọi reduced cost đều $\\le 0$, có ít nhất 1 biến phi cơ sở đạt reduced cost **đúng bằng $0$** VÀ cột của nó có ít nhất 1 hệ số trao đổi **dương chặt** (để phép xoay *ratio test* chuyển được sang đỉnh mới!).
2. **Suy biến (Degeneracy):** Về hình học trong $\\mathbb{R}^n$, đỉnh suy biến xảy ra khi có **nhiều hơn $n$ siêu phẳng ràng buộc** cùng cắt nhau tại một đỉnh; về đại số có biến cơ sở bằng $0$ (có thể gây tỷ số pivot $= 0$ và không cải thiện mục tiêu).
3. **Không bị chặn (Unbounded):** Nếu biến vào có reduced cost cải thiện nhưng toàn bộ hệ số cột của nó đều $\\le 0$, không ràng buộc nào chặn được nó → bài toán Unbounded và bài toán **Đối ngẫu (Dual) chắc chắn Infeasible**!
4. **Chi phí rút gọn (Reduced Cost):** Với vector giá bóng tối ưu $y^*$ và một biến mới $x_j$ có lợi nhuận $c_j$, cột tiêu thụ $A_j$:
$$\\bar{c}_j = c_j - (y^*)^T A_j.$$
Chỉ nên sản xuất/đưa biến $x_j$ vào cơ sở (cực đại hóa) nếu $\\bar{c}_j > 0$ (lợi nhuận mang lại lớn hơn giá trị bóng của tài nguyên tiêu thụ!).
5. **Bù lỏng lẻo (Complementary Slackness):** Nếu một ràng buộc gốc đang **còn dư tài nguyên (non-binding)**, giá bóng $y_i^*$ bắt buộc bằng **$0$**, và tăng thêm nguồn lực đó không làm thay đổi giá trị tối ưu.`,
          theorem: {
            title: '📐 Ma trận Toàn đơn mô-đun (TU), Integrality Gap & Mặt cắt Hợp lệ (Valid Cut)',
            body: `- **Total Unimodularity (TU):** Nếu mọi định thức con vuông của $A$ thuộc $\\{-1, 0, +1\\}$ và $b$ nguyên, thì **mọi đỉnh LP đều tự động nguyên** (bài toán Assignment cổ điển là TU nên không cần Branch-and-Bound; ngược lại IAP có trùng ca & min-max nên mất TU!).\n- **Integrality Gap:** Khoảng chênh lệch (hoặc tỷ số) giữa giá trị tối ưu nguyên $Z_{\\text{ILP}}$ và nới lỏng liên tục $Z_{\\text{LP}}$.\n- **Mặt cắt hợp lệ (Valid Cut — như Gomory Cut & Bất đẳng thức siết M2):** Luôn giữ chặt bao hàm hình học **$P_{\\text{I}} \\subseteq P_{\\text{cut}} \\subseteq P_{\\text{LP}}$** — siết nhỏ nới lỏng LP mà không bao giờ cắt mất nghiệm nguyên nào!`
          },
          lookFor: `Sử dụng **Trình Tính Nhanh Reduced Cost (Sample MCQ Q13)** ở bên phải để kéo thanh trượt $c_{\\text{new}}, a_1, a_2$ và kiểm tra ngay khi nào biến sản phẩm mới đáng được đưa vào cơ sở Simplex tối ưu!`,
          sim: {
            kind: 'adv-stage', stageId: 'lp-ilp',
            title: '🌟 Trình Tính Nhanh Reduced Cost (Sample MCQ Q13)',
            context: 'Bài toán **định giá sản phẩm mới trong Quy hoạch Tuyến tính (Sample MCQ Q13)**: một nhà máy tối đa hóa lợi nhuận với $2$ tài nguyên đang có giá bóng tối ưu $(y_1, y_2) = (2, 3)$. Sản phẩm mới mang lại lợi nhuận $c_{\\text{new}}$ và tiêu tốn $(a_1, a_2)$ đơn vị tài nguyên. Kiểm tra dấu của chi phí rút gọn $\\bar{c}$.',
            cNew: 12, y1: 2, y2: 3, a1: 3, a2: 2
          }
        },
        {
          id: 'adv6-b2',
          phase: '🧠 Branch-and-Bound',
          phaseTone: 'amber',
          title: 'Quy tắc Cắt tỉa (Fathoming), Chiến lược Duyệt DFS vs Best-Bound & MTZ Subtour',
          narrative: `Từ **Sample MCQ Q15–Q27** (Nemhauser & Wolsey), bốn quy tắc thực chiến khi làm việc với bộ giải ILP như CBC:
1. **3 điều kiện Fathoming (cắt tỉa nút) cho cực đại hóa:** (i) Nới lỏng LP vô nghiệm; (ii) Cận trên LP $\\le Z^*$ (incumbent hiện có — và nếu hệ số mục tiêu đều nguyên thì có thể làm tròn xuống $\\lfloor Z_{\\text{LP}} \\rfloor \\le Z^*$!); (iii) Nghiệm LP đã hoàn toàn nguyên. Nếu nghiệm còn phân số nhưng cận trên $> Z^*$, **bắt buộc tiếp tục phân nhánh**.
2. **DFS vs Best-Bound First (BBF):** DFS tốn bộ nhớ tuyến tính $O(d)$ và nhanh tìm thấy 1 incumbent nguyên ban đầu; BBF mở ít nút nhất để chứng minh tối ưu nhưng phải giữ hàng đợi ưu tiên khổng lồ (bộ nhớ hàm mũ).
3. **Ràng buộc Chi phí cố định (Fixed-Charge / Big-M):** $0 \\le x \\le M y$ ($y \\in \\{0, 1\\}$) và chi phí tuyến tính $c x + F y$ (tuyệt đối không nhân $F\\cdot x\\cdot y$ vì sẽ phi tuyến!).
4. **Khử chu trình con MTZ trong TSP:** $u_i - u_j + n x_{ij} \\le n - 1$ ($i, j \\ge 2, i \\ne j$) — chỉ tốn $O(n^2)$ ràng buộc (đa thức!) thay vì $O(2^n)$ ràng buộc tập cắt.`,
          check: {
            question: 'Trong bài toán cực đại hóa ILP có mọi hệ số mục tiêu đều nguyên, nghiệm nguyên tốt nhất hiện có là $Z^* = 103$. Tại Nút 5, nới lỏng LP trả về nghiệm phân số với giá trị tối ưu $Z_{\\text{LP}} = 102.7$. Ta cần làm gì với Nút 5?',
            options: [
              'Tiếp tục phân nhánh vì vẫn còn biến phân số.',
              '**Cắt tỉa (Fathom by bound) ngay lập tức**: vì mục tiêu nguyên nên mọi nghiệm nguyên trong nhánh Nút 5 chỉ có thể đạt tối đa $\\lfloor 102.7 \\rfloor = 102 < 103 = Z^*$.',
              'Cập nhật ngay incumbent lên $102.7$.',
              'Báo bài toán vô nghiệm.'
            ],
            answer: 1,
            explanation: 'Cận trên nguyên của cả cây con Nút 5 là $\\lfloor 102.7 \\rfloor = 102$, nhỏ hơn hẳn incumbent $103$ đã tìm được, nên chắc chắn không có nghiệm nào tốt hơn bên trong Nút 5 — cắt tỉa ngay (Sample MCQ Q23)!'
          },
          sim: {
            kind: 'adv-stage', stageId: 'lp-ilp',
            title: '🌟 Trình Tính Nhanh Reduced Cost (Sample MCQ Q13)',
            context: 'Vẫn là **bài toán thêm biến mới vào bảng Simplex tối ưu** với giá bóng $(y_1, y_2) = (2, 3)$, lần này thử với lợi nhuận sản phẩm mới cao hơn $c_{\\text{new}} = 14$ và mức tiêu thụ $(a_1, a_2) = (3, 2)$. Kéo thanh trượt để quan sát lúc nào biến mới đáng được đưa vào cơ sở.',
            cNew: 14, y1: 2, y2: 3, a1: 3, a2: 2
          }
        }
      ]
    }
  ];

  if (global.LectureCurriculum && Array.isArray(global.LectureCurriculum.LESSONS)) {
    ADV_LESSONS.forEach(l => {
      if (!global.LectureCurriculum.LESSONS.some(x => x.id === l.id)) {
        global.LectureCurriculum.LESSONS.push(l);
      }
    });
  }

  /* ========================================================================
     5. 6 ADVANCED AUTO-GRADED MATH DRILLS (tier: 'advanced')
     ======================================================================== */
  if (global.MMMathDrills && Array.isArray(global.MMMathDrills.DRILLS)) {
    const ADV_DRILLS = [
      {
        id: 'adv-drill-1',
        lessonId: 'adv-moore-mealy',
        tier: 'advanced',
        difficulty: '🌟 Nâng cao',
        kind: 'number',
        title: '🌟 [Nâng cao] Độ dài đầu ra Máy Moore',
        prompt: 'Một Máy Moore đọc chuỗi nhị phân $w = \\texttt{101100101}$ (độ dài $9$). Hỏi chuỗi đầu ra mà Máy Moore phát ra có độ dài bằng bao nhiêu ký tự?',
        placeholder: 'Nhập 1 số nguyên...',
        expectedNumber: 10,
        tol: 0,
        sampleSolution: '10',
        hint: 'Nhớ quy ước Máy Moore: ngay tại trạng thái khởi đầu $q_0$ (trước khi đọc ký tự đầu tiên), máy đã phát ra 1 ký tự $\\lambda(q_0)$, nên độ dài ra luôn là $|w| + 1$.',
        explanation: 'Vì $|w| = 9$, Máy Moore đi qua $9 + 1 = 10$ trạng thái tính cả $q_0$, phát ra đúng **10** ký tự.'
      },
      {
        id: 'adv-drill-2',
        lessonId: 'adv-grammars-chomsky',
        tier: 'advanced',
        difficulty: '🌟 Nâng cao',
        kind: 'select',
        title: '🌟 [Nâng cao] Phân loại tầng Chomsky của ngôn ngữ',
        prompt: 'Ngôn ngữ $L = \\{a^n b^n c^n \\mid n \\ge 1\\}$ nằm ở tầng thấp nhất nào trong Hệ phân cấp Chomsky?',
        choices: [
          'Type 3 — Chính quy (DFA)',
          'Type 2 — Phi ngữ cảnh (PDA)',
          'Type 1 — Nhạy ngữ cảnh (LBA)',
          'Không nằm trong hệ phân cấp Chomsky'
        ],
        expectedChoice: 2,
        sampleSolution: 'Type 1 — Nhạy ngữ cảnh (LBA)',
        hint: 'Một ngăn xếp của PDA chỉ khớp được 2 khối liên tiếp ($a^n b^n$), không thể nhớ để khớp tiếp khối thứ ba $c^n$.',
        explanation: '$\\{a^n b^n c^n\\}$ không chính quy và cũng không phi ngữ cảnh; nó thuộc tầng **Type 1 (Context-Sensitive / LBA)**.'
      },
      {
        id: 'adv-drill-3',
        lessonId: 'adv-closure-decidability',
        tier: 'advanced',
        difficulty: '🌟 Nâng cao',
        kind: 'number',
        title: '🌟 [Nâng cao] Cận độ dài kiểm tra tính Vô hạn của DFA',
        prompt: 'Cho một DFA $M$ có $n = 8$ trạng thái. Theo định lý quyết định tính vô hạn trong Linz §4.2, $L(M)$ vô hạn $\\iff$ $M$ chấp nhận ít nhất 1 chuỗi thỏa $n \\le |w| < 2n$. Độ dài lớn nhất cần kiểm tra trong khoảng này bằng bao nhiêu?',
        placeholder: 'Nhập 1 số nguyên...',
        expectedNumber: 15,
        tol: 0,
        sampleSolution: '15',
        hint: 'Với $n = 8$, bất đẳng thức chặt $8 \\le |w| < 16$ ứng với độ dài nguyên lớn nhất là $2n - 1$.',
        explanation: '$2n - 1 = 2(8) - 1 = \\mathbf{15}$ (kiểm tra các chuỗi độ dài từ $8$ đến $15$).'
      },
      {
        id: 'adv-drill-4',
        lessonId: 'adv-diff2-markov',
        tier: 'advanced',
        difficulty: '🌟 Nâng cao',
        kind: 'number',
        title: '🌟 [Nâng cao] Mô-đun nghiệm đặc trưng Sai phân Cấp 2',
        prompt: 'Xét phương trình sai phân cấp 2 $x_{n+2} - 0.6 x_{n+1} + 0.25 x_n = 0$. Hai nghiệm đặc trưng là nghiệm phức liên hợp $r_{1,2} = 0.3 \\pm 0.4 i$. Tính mô-đun $R = |r|$ quyết định tốc độ tắt dần của biên độ dao động?',
        placeholder: 'Nhập số thập phân (VD: 0.5)...',
        expectedNumber: 0.5,
        tol: 0.01,
        sampleSolution: '0.5',
        hint: 'Với $r = \\alpha \\pm i\\beta$, mô-đun $R = \\sqrt{\\alpha^2 + \\beta^2} = \\sqrt{b}$.',
        explanation: '$R = \\sqrt{0.3^2 + 0.4^2} = \\sqrt{0.25} = \\mathbf{0.5} < 1$ (biên độ dao động giảm một nửa sau mỗi bước!).'
      },
      {
        id: 'adv-drill-5',
        lessonId: 'adv-logistic-lyapunov',
        tier: 'advanced',
        difficulty: '🌟 Nâng cao',
        kind: 'number',
        title: '🌟 [Nâng cao] Tốc độ tăng trưởng cực đại tại Điểm uốn Logistic',
        prompt: 'Cho mô hình Logistic liên tục $\\dfrac{dP}{dt} = 0.8\\,P\\left(1 - \\dfrac{P}{500}\\right)$. Tính tốc độ tăng trưởng cực đại $\\max\\left(\\dfrac{dP}{dt}\\right)$ (đạt tại điểm uốn $P = K/2$)?',
        placeholder: 'Nhập số (VD: 100)...',
        expectedNumber: 100,
        tol: 0.05,
        sampleSolution: '100',
        hint: 'Thay $P = K/2 = 250$ vào $r P(1 - P/K)$, thu được công thức tổng quát $\\dfrac{rK}{4}$.',
        explanation: '$\\max(dP/dt) = \\dfrac{rK}{4} = \\dfrac{0.8 \\times 500}{4} = \\mathbf{100}$ (đạt tại $P = 250$).'
      },
      {
        id: 'adv-drill-6',
        lessonId: 'adv-lp-ilp-theory',
        tier: 'advanced',
        difficulty: '🌟 Nâng cao',
        kind: 'number',
        title: '🌟 [Nâng cao] Tính Reduced Cost của sản phẩm mới',
        prompt: 'Trong bài toán LP cực đại hóa lợi nhuận, vector giá bóng tối ưu là $y^* = (2, 3, 1)^T$. Một sản phẩm mới có lợi nhuận $c_{\\text{new}} = 15$ và vector tiêu thụ tài nguyên $A_{\\text{new}} = (2, 3, 2)^T$. Tính chi phí rút gọn (reduced cost) $\\bar{c}_{\\text{new}} = c_{\\text{new}} - (y^*)^T A_{\\text{new}}$?',
        placeholder: 'Nhập số nguyên (có thể âm)...',
        expectedNumber: 0,
        tol: 0.01,
        sampleSolution: '0',
        hint: 'Tính tích vô hướng $(y^*)^T A_{\\text{new}} = 2\\cdot 2 + 3\\cdot 3 + 1\\cdot 2$, rồi lấy $c_{\\text{new}}$ trừ đi.',
        explanation: '$(y^*)^T A_{\\text{new}} = 4 + 9 + 2 = 15 \\implies \\bar{c}_{\\text{new}} = 15 - 15 = \\mathbf{0}$ (không mang lại lợi thế nghiêm ngặt so với cơ sở tối ưu hiện tại — đúng kiểu Sample MCQ Q13!).'
      }
    ];

    ADV_DRILLS.forEach(d => {
      if (!global.MMMathDrills.DRILLS.some(x => x.id === d.id)) {
        global.MMMathDrills.DRILLS.push(d);
      }
    });
  }

  /* ========================================================================
     6. VISUAL TIPS: +1 BASIC (INSTRUCTOR DYNAMICS MIND-MAP) & +6 ADVANCED SVGs
     ======================================================================== */
  if (global.MMVisualTips && Array.isArray(global.MMVisualTips.TIPS)) {
    const svgBox = (w, h, lbl, body) =>
      `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(lbl)}" style="max-width:100%;height:auto;display:block;margin:0 auto">${body}</svg>`;

    const NEW_TIPS = [
      /* 1 NEW BASIC TIP: Instructor's Dynamical Systems Mind-Map */
      {
        id: 'tip-d1-mindmap',
        lessonId: 'discrete-1d',
        tier: 'basic',
        title: 'Bản đồ Tư duy Tổng thể Hệ Động lực (Mind-Map chính thức trong Teaching Plan)',
        badge: 'Mind-Map Giảng viên',
        summary: 'Tái dựng trực quan sơ đồ tư duy chính thức trong Teaching Plan HK261: mọi bài toán Phần II đều bắt nguồn từ một nguyên lý duy nhất — future state = present state + change.',
        svg: () => svgBox(620, 268, 'Sơ đồ tư duy Hệ Động lực CO2011', `
          <rect x="140" y="6" width="340" height="28" rx="8" fill="#17253e" stroke="#fbbf24" stroke-width="1.6"/>
          <text x="310" y="24" text-anchor="middle" fill="#fbbf24" font-size="11.5" font-weight="800" font-family="var(--font-mono)">future state = present state + change</text>

          <line x1="250" y1="34" x2="150" y2="62" stroke="#fb7185" stroke-width="1.8"/>
          <line x1="370" y1="34" x2="470" y2="62" stroke="#34d399" stroke-width="1.8"/>
          <rect x="52" y="62" width="196" height="32" rx="14" fill="#2c1622" stroke="#fb7185" stroke-width="1.8"/>
          <text x="150" y="82" text-anchor="middle" fill="#fb7185" font-size="11.5" font-weight="800">Rời rạc: Phương trình Sai phân</text>
          <rect x="372" y="62" width="196" height="32" rx="14" fill="#0d2c24" stroke="#34d399" stroke-width="1.8"/>
          <text x="470" y="82" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="800">Liên tục: Phương trình Vi phân</text>

          <line x1="248" y1="78" x2="372" y2="78" stroke="#94a3b8" stroke-dasharray="4,3"/>
          <text x="310" y="73" text-anchor="middle" fill="#94a3b8" font-size="9.5">solving method</text>

          <line x1="150" y1="94" x2="150" y2="122" stroke="#38bdf8" stroke-width="1.5"/>
          <line x1="150" y1="94" x2="470" y2="122" stroke="#fb7185" stroke-width="1.2" opacity="0.6"/>
          <line x1="470" y1="94" x2="150" y2="122" stroke="#34d399" stroke-width="1.2" opacity="0.6"/>
          <line x1="470" y1="94" x2="470" y2="122" stroke="#a78bfa" stroke-width="1.5"/>

          <rect x="70" y="122" width="160" height="26" rx="12" fill="#13223b" stroke="#38bdf8" stroke-width="1.6"/>
          <text x="150" y="139" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="800">Tuyến tính (Linear)</text>
          <rect x="390" y="122" width="160" height="26" rx="12" fill="#23193b" stroke="#a78bfa" stroke-width="1.6"/>
          <text x="470" y="139" text-anchor="middle" fill="#a78bfa" font-size="11.5" font-weight="800">Phi tuyến (Nonlinear)</text>

          <rect x="12" y="162" width="136" height="36" rx="7" fill="#131f35" stroke="#334155"/>
          <text x="80" y="177" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">Tăng / Giảm mũ</text>
          <text x="80" y="191" text-anchor="middle" fill="#94a3b8" font-size="9.2">Tiết kiệm · Vay · Digoxin</text>

          <rect x="160" y="162" width="140" height="36" rx="7" fill="#131f35" stroke="#334155"/>
          <text x="230" y="177" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">Tăng trưởng Logistic</text>
          <text x="230" y="191" text-anchor="middle" fill="#94a3b8" font-size="9.2">Nấm men · Đánh bắt · Chaos</text>

          <rect x="312" y="162" width="144" height="36" rx="7" fill="#131f35" stroke="#334155"/>
          <text x="384" y="177" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">Hệ 2D Tuyến tính</text>
          <text x="384" y="191" text-anchor="middle" fill="#94a3b8" font-size="9.2">Markov Thuê xe · Canteen</text>

          <rect x="466" y="162" width="144" height="36" rx="7" fill="#131f35" stroke="#334155"/>
          <text x="538" y="177" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">Hệ 2D Phi tuyến</text>
          <text x="538" y="191" text-anchor="middle" fill="#94a3b8" font-size="8.6">Cạnh tranh · Lotka–V. · SIR</text>

          <rect x="160" y="212" width="300" height="24" rx="11" fill="#0d2842" stroke="#38bdf8" stroke-width="1.6"/>
          <text x="310" y="228" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="800">Điểm cân bằng (Fixed Point / Equilibrium)</text>
          <line x1="250" y1="236" x2="180" y2="246" stroke="#34d399" stroke-width="1.6"/>
          <line x1="370" y1="236" x2="440" y2="246" stroke="#fb7185" stroke-width="1.6"/>
          <rect x="100" y="244" width="160" height="22" rx="10" fill="#0d2c24" stroke="#34d399"/>
          <text x="180" y="259" text-anchor="middle" fill="#34d399" font-size="10" font-weight="800">Ổn định (Stable)</text>
          <rect x="360" y="244" width="160" height="22" rx="10" fill="#2c1622" stroke="#fb7185"/>
          <text x="440" y="259" text-anchor="middle" fill="#fb7185" font-size="10" font-weight="800">Không ổn định (Unstable)</text>
        `),
        rules: [
          'Mọi bài toán Phần II đều quy về 3 câu hỏi xương sống: **(1)** Lập phương trình biến thiên (rời rạc hay liên tục), **(2)** Giải tìm điểm cân bằng ($f(x^*)=x^*$ hoặc $\\dot{x}=0$), và **(3)** Phân loại ổn định ($|f\'(x^*)| < 1$ cho rời rạc, $f\'(x^*) < 0$ hoặc $\\tau < 0, \\Delta > 0$ cho liên tục).'
        ]
      },
      /* 6 ADVANCED SVG VISUAL TIPS */
      {
        id: 'tip-adv-1', lessonId: 'adv-moore-mealy', tier: 'advanced',
        title: '🌟 [Nâng cao] So sánh Nhanh Moore vs Mealy trong 5 giây',
        badge: '🌟 Nâng cao',
        summary: 'Bảng đối chiếu trực quan 6-tuple giữa Máy Moore (đầu ra gắn vào trạng thái) và Máy Mealy (đầu ra gắn lên cung chuyển).',
        svg: () => svgBox(600, 175, 'So sánh Moore và Mealy', `
          <rect x="14" y="14" width="276" height="146" rx="10" fill="#131f35" stroke="#38bdf8" stroke-width="1.6"/>
          <text x="152" y="36" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="800">MOORE MACHINE</text>
          <text x="152" y="60" text-anchor="middle" fill="#f8fafc" font-size="11" font-family="var(--font-mono)">λ : Q → Δ  (trên trạng thái)</text>
          <text x="152" y="84" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">Độ dài đầu ra = |w| + 1</text>
          <text x="152" y="108" text-anchor="middle" fill="#94a3b8" font-size="10.5">Chuỗi rỗng ε vẫn sinh λ(q₀)</text>
          <text x="152" y="132" text-anchor="middle" fill="#fbbf24" font-size="10.5">Không có tập F · Thường nhiều trạng thái hơn</text>

          <rect x="310" y="14" width="276" height="146" rx="10" fill="#131f35" stroke="#a78bfa" stroke-width="1.6"/>
          <text x="448" y="36" text-anchor="middle" fill="#a78bfa" font-size="12" font-weight="800">MEALY MACHINE</text>
          <text x="448" y="60" text-anchor="middle" fill="#f8fafc" font-size="11" font-family="var(--font-mono)">λ : Q × Σ → Δ  (trên cung in/out)</text>
          <text x="448" y="84" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">Độ dài đầu ra = |w| (tỷ lệ 1:1)</text>
          <text x="448" y="108" text-anchor="middle" fill="#94a3b8" font-size="10.5">Phản ứng tức thì trên cung chuyển</text>
          <text x="448" y="132" text-anchor="middle" fill="#fbbf24" font-size="10.5">Đổi sang Moore tốn tối đa |Q|·|Δ| trạng thái</text>
        `),
        rules: ['Cả hai đều là bộ 6 thành phần (*Transducer*) không có trạng thái chấp nhận và chuyển đổi tương đương hai chiều được.']
      },
      {
        id: 'tip-adv-2', lessonId: 'adv-grammars-chomsky', tier: 'advanced',
        title: '🌟 [Nâng cao] Bốn tầng Đồng tâm Hệ phân cấp Chomsky',
        badge: '🌟 Nâng cao',
        summary: 'Nhớ ngay thứ tự bao hàm chặt Type 3 ⊂ Type 2 ⊂ Type 1 ⊂ Type 0 cùng cỗ máy và ví dụ chuẩn phân tách mỗi tầng.',
        svg: () => svgBox(600, 195, 'Hệ phân cấp Chomsky 4 tầng', `
          <rect x="14" y="10" width="572" height="175" rx="14" fill="#1c1528" stroke="#fb7185" stroke-width="1.5"/>
          <text x="300" y="28" text-anchor="middle" fill="#fb7185" font-size="11" font-weight="800">Type 0: Recursively Enumerable (Máy Turing) — Halting Problem</text>
          <rect x="44" y="38" width="512" height="136" rx="12" fill="#231c15" stroke="#fbbf24" stroke-width="1.5"/>
          <text x="300" y="56" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="800">Type 1: Context-Sensitive (LBA) — {aⁿbⁿcⁿ}, {ww}</text>
          <rect x="82" y="68" width="436" height="96" rx="10" fill="#152338" stroke="#a78bfa" stroke-width="1.5"/>
          <text x="300" y="88" text-anchor="middle" fill="#a78bfa" font-size="11" font-weight="800">Type 2: Context-Free (PDA = ε-NFA + Stack) — {aⁿbⁿ}, {wwᴿ}</text>
          <rect x="132" y="102" width="336" height="50" rx="8" fill="#0d2c24" stroke="#34d399" stroke-width="1.8"/>
          <text x="300" y="123" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="800">Type 3: Regular (DFA/NFA/Regex)</text>
          <text x="300" y="141" text-anchor="middle" fill="#f8fafc" font-size="10.2">Văn phạm thuần phải (A→aB|a) hoặc thuần trái</text>
        `),
        rules: ['Trộn luật tuyến tính phải và trái trong cùng văn phạm có thể sinh ra $\\{a^n b^n\\}$ — nhảy từ Type 3 sang Type 2!']
      },
      {
        id: 'tip-adv-3', lessonId: 'adv-closure-decidability', tier: 'advanced',
        title: '🌟 [Nâng cao] Ranh giới Decidable (DFA) vs Undecidable (CFG)',
        badge: '🌟 Nâng cao',
        summary: 'Ghi nhớ những bài toán giải được bằng thuật toán ở DFA nhưng bất khả giải ở CFG.',
        svg: () => svgBox(600, 170, 'Decidable DFA vs CFG', `
          <rect x="14" y="12" width="572" height="146" rx="10" fill="#131f35" stroke="#334155"/>
          <text x="150" y="34" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="800">BÀI TOÁN QUYẾT ĐỊNH</text>
          <text x="355" y="34" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800">REGULAR (DFA)</text>
          <text x="505" y="34" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="800">CONTEXT-FREE (CFG)</text>
          <line x1="20" y1="44" x2="580" y2="44" stroke="#334155"/>
          <text x="32" y="68" fill="#f8fafc" font-size="11">1. Thành viên (w ∈ L) &amp; Tính rỗng (L = ∅)</text>
          <text x="355" y="68" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">✓ Decidable</text>
          <text x="505" y="68" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">✓ Decidable (CYK)</text>
          <text x="32" y="96" fill="#f8fafc" font-size="11">2. Tính hữu hạn (|L| &lt; ∞)</text>
          <text x="355" y="96" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">✓ Decidable (n≤|w|&lt;2n)</text>
          <text x="505" y="96" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">✓ Decidable</text>
          <text x="32" y="124" fill="#f8fafc" font-size="11">3. Tương đương (L₁ = L₂) &amp; Phổ quát (L = Σ*)</text>
          <text x="355" y="124" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">✓ Decidable (BFS)</text>
          <text x="505" y="124" text-anchor="middle" fill="#fb7185" font-size="11" font-weight="800">✕ UNDECIDABLE!</text>
          <text x="32" y="148" fill="#f8fafc" font-size="11">4. Tính nhập nhằng (Ambiguity) &amp; Giao rỗng</text>
          <text x="355" y="148" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">✓ Decidable</text>
          <text x="505" y="148" text-anchor="middle" fill="#fb7185" font-size="11" font-weight="800">✕ UNDECIDABLE!</text>
        `),
        rules: ['Bí quyết nhớ nhanh: Mọi bài toán quyết định cơ bản trên DFA đều **Decidable**; lên tới CFG thì **Tương đương, Phổ quát, Giao rỗng và Nhập nhằng** đều trở thành **Undecidable**!']
      },
      {
        id: 'tip-adv-4', lessonId: 'adv-diff2-markov', tier: 'advanced',
        title: '🌟 [Nâng cao] Tam giác Ổn định Schur–Cohn & Công thức Nghiệm Cấp 2',
        badge: '🌟 Nâng cao',
        summary: 'Mọi nghiệm đặc trưng cấp 2 r₁, r₂ nằm trong đĩa đơn vị |r| < 1 khi và chỉ khi |a| < 1 + b < 2.',
        svg: () => svgBox(600, 175, 'Ba dạng nghiệm Sai phân Cấp 2', `
          <rect x="12" y="14" width="184" height="146" rx="10" fill="#131f35" stroke="#38bdf8"/>
          <text x="104" y="38" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="800">Δ = a² − 4b &gt; 0</text>
          <text x="104" y="64" text-anchor="middle" fill="#f8fafc" font-size="11" font-family="var(--font-mono)">C₁r₁ⁿ + C₂r₂ⁿ</text>
          <text x="104" y="96" text-anchor="middle" fill="#94a3b8" font-size="10.2">2 nghiệm thực phân biệt</text>
          <text x="104" y="130" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">Ổn định ⇔ max|r<tspan dy="2.5" font-size="0.72em">i</tspan><tspan dy="-2.5">&#8203;</tspan>| &lt; 1</text>

          <rect x="208" y="14" width="184" height="146" rx="10" fill="#131f35" stroke="#fbbf24"/>
          <text x="300" y="38" text-anchor="middle" fill="#fbbf24" font-size="11.5" font-weight="800">Δ = a² − 4b = 0</text>
          <text x="300" y="64" text-anchor="middle" fill="#f8fafc" font-size="11" font-family="var(--font-mono)">(C₁ + C₂n)·rⁿ</text>
          <text x="300" y="96" text-anchor="middle" fill="#94a3b8" font-size="10.2">Nghiệm kép (nhân thêm n)</text>
          <text x="300" y="130" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">Ổn định ⇔ |r| &lt; 1 (r=1 nổ!)</text>

          <rect x="404" y="14" width="184" height="146" rx="10" fill="#131f35" stroke="#a78bfa"/>
          <text x="496" y="38" text-anchor="middle" fill="#a78bfa" font-size="11.5" font-weight="800">Δ = a² − 4b &lt; 0</text>
          <text x="496" y="64" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-family="var(--font-mono)">Rⁿ(C₁cos nθ + C₂sin nθ)</text>
          <text x="496" y="96" text-anchor="middle" fill="#94a3b8" font-size="10.2">Nghiệm phức · R = √b</text>
          <text x="496" y="130" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">Tắt dần ⇔ R = √b &lt; 1</text>
        `),
        rules: ['Trong chuỗi Markov ergodic, tốc độ hội tụ (mixing time) tỉ lệ nghịch với spectral gap $1 - |\\lambda_2|$.']
      },
      {
        id: 'tip-adv-5', lessonId: 'adv-logistic-lyapunov', tier: 'advanced',
        title: '🌟 [Nâng cao] Ranh giới Hành vi ODE Liên tục theo Số Chiều (1D / 2D / 3D)',
        badge: '🌟 Nâng cao',
        summary: 'Ghi nhớ nhanh tại sao ODE 1D không dao động, ODE 2D có Limit Cycle nhưng không Chaos, và từ 3D mới có Chaos.',
        svg: () => svgBox(600, 160, 'Hành vi ODE liên tục theo số chiều', `
          <rect x="12" y="16" width="180" height="128" rx="10" fill="#131f35" stroke="#38bdf8"/>
          <text x="102" y="40" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="800">ODE 1D (Đường thẳng)</text>
          <text x="102" y="70" text-anchor="middle" fill="#f8fafc" font-size="10.8">Chỉ hội tụ đơn điệu</text>
          <text x="102" y="92" text-anchor="middle" fill="#fb7185" font-size="10.5">✕ Không dao động</text>
          <text x="102" y="114" text-anchor="middle" fill="#fb7185" font-size="10.5">✕ Không có Chaos</text>

          <rect x="210" y="16" width="180" height="128" rx="10" fill="#131f35" stroke="#34d399"/>
          <text x="300" y="40" text-anchor="middle" fill="#34d399" font-size="12" font-weight="800">ODE 2D (Mặt phẳng)</text>
          <text x="300" y="70" text-anchor="middle" fill="#34d399" font-size="10.8">✓ Dao động &amp; Limit Cycle</text>
          <text x="300" y="92" text-anchor="middle" fill="#fbbf24" font-size="10.2">Poincaré–Bendixson:</text>
          <text x="300" y="114" text-anchor="middle" fill="#fb7185" font-size="10.5">✕ Vẫn KHÔNG có Chaos</text>

          <rect x="408" y="16" width="180" height="128" rx="10" fill="#131f35" stroke="#fb7185"/>
          <text x="498" y="40" text-anchor="middle" fill="#fb7185" font-size="12" font-weight="800">ODE ≥ 3D (Không gian)</text>
          <text x="498" y="70" text-anchor="middle" fill="#34d399" font-size="10.8">✓ Limit Cycle &amp; Torus</text>
          <text x="498" y="92" text-anchor="middle" fill="#fb7185" font-size="11" font-weight="800">✓ XUẤT HIỆN CHAOS!</text>
          <text x="498" y="114" text-anchor="middle" fill="#94a3b8" font-size="10.2">(VD: Hệ Lorenz 3D)</text>
        `),
        rules: ['Hàm Lyapunov $V(x,y) > 0$ có $\\dot{V} < 0$ là công cụ vàng chứng minh ổn định tiệm cận khi tuyến tính hóa Jacobian rơi vào trường hợp biên $\\tau = 0$.']
      },
      {
        id: 'tip-adv-6', lessonId: 'adv-lp-ilp-theory', tier: 'advanced',
        title: '🌟 [Nâng cao] Bản đồ Bốn Trụ cột LP/ILP: Đối ngẫu · TU · Cut · Fathoming',
        badge: '🌟 Nâng cao',
        summary: 'Tóm tắt trực quan các quy tắc lõi từ Sample MCQ Q1–Q27 & Matoušek–Gärtner.',
        svg: () => svgBox(600, 175, 'Bốn trụ cột LP/ILP nâng cao', `
          <rect x="12" y="12" width="282" height="72" rx="9" fill="#131f35" stroke="#38bdf8"/>
          <text x="24" y="34" fill="#38bdf8" font-size="11" font-weight="800">1. Strong Duality &amp; Complementary Slackness</text>
          <text x="24" y="54" fill="#f8fafc" font-size="10.2">Primal Unbounded ⇒ Dual Infeasible</text>
          <text x="24" y="72" fill="#94a3b8" font-size="10">Ràng buộc không chặt (dư) ⇒ Shadow price yᵢ* = 0</text>

          <rect x="306" y="12" width="282" height="72" rx="9" fill="#131f35" stroke="#34d399"/>
          <text x="318" y="34" fill="#34d399" font-size="11" font-weight="800">2. Total Unimodularity (det ∈ {-1, 0, +1})</text>
          <text x="318" y="54" fill="#f8fafc" font-size="10.2">Mọi đỉnh LP tự động nguyên (Assignment 1-1)</text>
          <text x="318" y="72" fill="#94a3b8" font-size="10">IAP có Overlap + Min-Max ⇒ Mất TU ⇒ Cần CBC!</text>

          <rect x="12" y="94" width="282" height="70" rx="9" fill="#131f35" stroke="#fbbf24"/>
          <text x="24" y="116" fill="#fbbf24" font-size="11" font-weight="800">3. Valid Cut (Gomory &amp; Siết nguyên M2)</text>
          <text x="24" y="136" fill="#f8fafc" font-size="11" font-family="var(--font-mono)">P_I  ⊆  P_cut  ⊆  P_LP</text>
          <text x="24" y="153" fill="#94a3b8" font-size="10">Cắt nghiệm phân số, bảo toàn 100% điểm nguyên</text>

          <rect x="306" y="94" width="282" height="70" rx="9" fill="#131f35" stroke="#a78bfa"/>
          <text x="318" y="116" fill="#a78bfa" font-size="11" font-weight="800">4. Fathoming (Cắt tỉa Branch-and-Bound)</text>
          <text x="318" y="136" fill="#f8fafc" font-size="10.2">Cắt nếu: Vô nghiệm | Đã nguyên | Bound ≤ Z* (max)</text>
          <text x="318" y="153" fill="#94a3b8" font-size="10">Phân số nhưng Bound &gt; Z* ⇒ PHẢI phân nhánh!</text>
        `),
        rules: ['Công thức kiểm tra biến mới vào cơ sở (cực đại hóa): $\\bar{c}_j = c_j - (y^*)^T A_j > 0$.']
      }
    ];

    NEW_TIPS.forEach(t => {
      if (!global.MMVisualTips.TIPS.some(x => x.id === t.id)) {
        global.MMVisualTips.TIPS.push(t);
      }
    });
  }

  /* ========================================================================
     7. INTERACTIVE STAGE RENDERER FOR ALL 6 ADVANCED LECTURES (adv-stage)
     ======================================================================== */
  function renderAdvContext(text, metaParts) {
    const pills = (metaParts || []).filter(Boolean);
    if (!text && !pills.length) return '';
    const fmt = (global.GeminiTutor && typeof global.GeminiTutor.formatMarkdown === 'function')
      ? global.GeminiTutor.formatMarkdown
      : esc;
    return `
      <div class="lt-sim-context">
        <div class="lt-sim-context-head">
          <span class="lt-sim-context-label">📋 Bối cảnh bài toán đang mô phỏng</span>
          ${pills.length ? `<div class="lt-sim-context-meta">${pills.map(m => `<span class="lt-sim-context-pill">${esc(m)}</span>`).join('')}</div>` : ''}
        </div>
        ${text ? `<div class="lt-sim-context-body">${fmt(text)}</div>` : ''}
      </div>`;
  }

  function renderAdvStage(simPane, s) {
    const title = s.title || '🌟 Sân khấu Mô phỏng Nâng cao';

    /* ---- ADV-1: MOORE VS MEALY LIVE BITSTREAM SIMULATOR ("10" Detector) ---- */
    if (s.stageId === 'moore-mealy') {
      const word = String(s.word || '10110').replace(/[^01]/g, '') || '10';
      // Moore detecting "10": q0(0) --1--> q1(0) --0--> q2(1); q0--0-->q0; q1--1-->q1; q2--0-->q0; q2--1-->q1
      let mSt = 'q0';
      const mooreTrace = [{ sym: 'ε', state: 'q0', out: '0' }];
      for (const ch of word) {
        if (mSt === 'q0') mSt = ch === '1' ? 'q1' : 'q0';
        else if (mSt === 'q1') mSt = ch === '0' ? 'q2' : 'q1';
        else mSt = ch === '1' ? 'q1' : 'q0';
        mooreTrace.push({ sym: ch, state: mSt, out: mSt === 'q2' ? '1' : '0' });
      }
      // Mealy detecting "10" (only 2 states: s0, s1!): s0--1/0-->s1, s0--0/0-->s0, s1--1/0-->s1, s1--0/1-->s0
      let ySt = 's0';
      const mealyTrace = [];
      for (const ch of word) {
        let out = '0';
        if (ySt === 's0') { ySt = ch === '1' ? 's1' : 's0'; out = '0'; }
        else {
          if (ch === '0') { ySt = 's0'; out = '1'; }
          else { ySt = 's1'; out = '0'; }
        }
        mealyTrace.push({ sym: ch, state: ySt, out });
      }
      const mooreOut = mooreTrace.map(r => r.out).join('');
      const mealyOut = mealyTrace.map(r => r.out).join('');

      simPane.innerHTML = `
        <div class="lt-sim-card">
          <div class="lt-sim-head"><strong>${esc(title)}</strong><span class="badge badge-violet">🌟 Nâng cao</span></div>
          ${renderAdvContext(s.context || 'So sánh song song Máy Moore (3 trạng thái, phát theo nút) và Máy Mealy (2 trạng thái, phát theo cung) cho bài toán phát hiện mẫu bit `10`.', ['Σ = {0, 1}', 'Δ = {0, 1}', 'Mẫu: "10"'])}
          <div class="flex flex-wrap gap-2 mb-2">
            <input type="text" id="adv-mm-word" class="mono" style="flex:1 1 140px" value="${esc(word)}" placeholder="Nhập chuỗi 0/1...">
            <button type="button" class="btn btn-primary btn-sm" id="adv-mm-run">▶ Chạy cả 2 máy</button>
            <button type="button" class="btn btn-sm" data-adv-mm="10110">10110</button>
            <button type="button" class="btn btn-sm" data-adv-mm="101010">101010</button>
            <button type="button" class="btn btn-sm" data-adv-mm="110010">110010</button>
          </div>
          <div class="callout mb-2">
            <strong>Chuỗi vào:</strong> <code>${esc(word)}</code> (độ dài <strong>${word.length}</strong>)<br>
            <strong>Máy Moore (3 trạng thái q0, q1, q2):</strong> đầu ra <code>${mooreOut}</code> (độ dài <strong>${mooreOut.length} = |w| + 1</strong>)<br>
            <strong>Máy Mealy (chỉ 2 trạng thái s0, s1):</strong> đầu ra <code>${mealyOut}</code> (độ dài <strong>${mealyOut.length} = |w|</strong>)
          </div>
          <div style="overflow-x:auto">
            <table class="data-table" style="font-size:12px">
              <thead><tr><th>Bước</th><th>Đọc</th><th>Moore Trạng thái</th><th>Moore Ra</th><th>Mealy Trạng thái</th><th>Mealy Ra</th></tr></thead>
              <tbody>
                <tr><td>0</td><td><code>ε</code></td><td><code>q0</code></td><td><strong>0</strong></td><td><code>s0</code></td><td><em>(chưa phát)</em></td></tr>
                ${word.split('').map((ch, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td><code>${ch}</code></td>
                    <td><code>${mooreTrace[i + 1].state}</code></td>
                    <td style="color:${mooreTrace[i + 1].out === '1' ? 'var(--emerald)' : 'inherit'};font-weight:700">${mooreTrace[i + 1].out}</td>
                    <td><code>${mealyTrace[i].state}</code></td>
                    <td style="color:${mealyTrace[i].out === '1' ? 'var(--emerald)' : 'inherit'};font-weight:700">${mealyTrace[i].out}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      $('adv-mm-run')?.addEventListener('click', () => { s.word = $('adv-mm-word').value; renderAdvStage(simPane, s); });
      simPane.querySelectorAll('[data-adv-mm]').forEach(b => b.addEventListener('click', () => { s.word = b.dataset.advMm; renderAdvStage(simPane, s); }));
      return;
    }

    /* ---- ADV-2: CHOMSKY HIERARCHY INTERACTIVE EXPLORER ---- */
    if (s.stageId === 'chomsky') {
      const lvls = {
        3: { name: 'Type 3 — Ngôn ngữ Chính quy (Regular)', color: '#34d399', grammar: 'A → aB hoặc A → a (thuần phải hoặc thuần trái)', machine: 'DFA / NFA / ε-NFA (bộ nhớ hữu hạn cố định)', ex: '(a+b)*abb, bội số 3, luật thời gian M3', note: 'Mọi bài toán quyết định cơ bản đều Decidable!' },
        2: { name: 'Type 2 — Ngôn ngữ Phi ngữ cảnh (Context-Free)', color: '#a78bfa', grammar: 'A → α (A ∈ V, α ∈ (V ∪ Σ)*)', machine: 'Pushdown Automaton (PDA = ε-NFA + 1 Stack)', ex: '{aⁿbⁿ}, palindrome {wwᴿ}, cú pháp ngôn ngữ lập trình', note: 'Tương đương L₁ = L₂ và nhập nhằng là UNDECIDABLE; có dạng chuẩn CNF/GNF.' },
        1: { name: 'Type 1 — Ngôn ngữ Nhạy ngữ cảnh (Context-Sensitive)', color: '#fbbf24', grammar: 'αAβ → αγβ (|γ| ≥ 1, không co ngắn chuỗi)', machine: 'Linear Bounded Automaton (LBA — băng nhớ tỷ lệ |w|)', ex: '{aⁿbⁿcⁿ}, {ww}, {aᵐ : m = 2ⁿ}', note: 'Đủ sức đếm 3 bộ đếm trở lên mà 1 ngăn xếp PDA không làm được.' },
        0: { name: 'Type 0 — Đệ quy Đếm được (Recursively Enumerable)', color: '#fb7185', grammar: 'α → β (tự do, α chứa ít nhất 1 biến)', machine: 'Máy Turing (Turing Machine — băng vô hạn)', ex: 'Bài toán dừng (Halting Problem), mọi hàm tính được', note: 'Máy Turing có thể chạy vô hạn không dừng trên chuỗi bị từ chối.' }
      };
      const cur = lvls[s.selectedLevel ?? 3];
      simPane.innerHTML = `
        <div class="lt-sim-card">
          <div class="lt-sim-head"><strong>${esc(title)}</strong><span class="badge badge-violet">Click từng vòng</span></div>
          ${renderAdvContext(s.context || 'Biểu đồ phân tầng Chomsky thể hiện bao hàm nghiêm ngặt giữa 4 lớp ngôn ngữ và cỗ máy đoán nhận tương ứng.', [`Đang chọn: Type ${s.selectedLevel ?? 3}`])}
          <svg viewBox="0 0 540 230" style="width:100%;height:auto;display:block;background:var(--bg-input);border-radius:10px;border:1px solid var(--border)">
            <rect data-ch-lvl="0" x="14" y="10" width="512" height="210" rx="16" fill="${s.selectedLevel === 0 ? 'rgba(251,113,133,0.22)' : 'rgba(251,113,133,0.07)'}" stroke="#fb7185" stroke-width="${s.selectedLevel === 0 ? 3 : 1.5}" style="cursor:pointer"/>
            <text x="270" y="30" text-anchor="middle" fill="#fb7185" font-size="11.5" font-weight="800" style="pointer-events:none">Type 0 · Recursively Enumerable (Turing Machine)</text>
            <rect data-ch-lvl="1" x="48" y="42" width="444" height="164" rx="14" fill="${s.selectedLevel === 1 ? 'rgba(251,191,36,0.22)' : 'rgba(251,191,36,0.07)'}" stroke="#fbbf24" stroke-width="${s.selectedLevel === 1 ? 3 : 1.5}" style="cursor:pointer"/>
            <text x="270" y="63" text-anchor="middle" fill="#fbbf24" font-size="11.5" font-weight="800" style="pointer-events:none">Type 1 · Context-Sensitive (LBA) — {aⁿbⁿcⁿ}</text>
            <rect data-ch-lvl="2" x="86" y="76" width="368" height="116" rx="12" fill="${s.selectedLevel === 2 ? 'rgba(167,139,250,0.22)' : 'rgba(167,139,250,0.08)'}" stroke="#a78bfa" stroke-width="${s.selectedLevel === 2 ? 3 : 1.5}" style="cursor:pointer"/>
            <text x="270" y="98" text-anchor="middle" fill="#a78bfa" font-size="11.5" font-weight="800" style="pointer-events:none">Type 2 · Context-Free (PDA) — {aⁿbⁿ}, {wwᴿ}</text>
            <rect data-ch-lvl="3" x="132" y="114" width="276" height="64" rx="10" fill="${s.selectedLevel === 3 ? 'rgba(52,211,153,0.25)' : 'rgba(52,211,153,0.1)'}" stroke="#34d399" stroke-width="${s.selectedLevel === 3 ? 3 : 1.5}" style="cursor:pointer"/>
            <text x="270" y="140" text-anchor="middle" fill="#34d399" font-size="12" font-weight="800" style="pointer-events:none">Type 3 · Regular (DFA / NFA)</text>
            <text x="270" y="160" text-anchor="middle" fill="var(--text-primary)" font-size="10.5" style="pointer-events:none">Phạm vi chính khóa CO2011</text>
          </svg>
          <div class="callout mt-2" style="border-left:4px solid ${cur.color}">
            <strong style="color:${cur.color}">${esc(cur.name)}</strong><br>
            <strong>• Dạng luật:</strong> <code>${esc(cur.grammar)}</code><br>
            <strong>• Cỗ máy tương ứng:</strong> ${esc(cur.machine)}<br>
            <strong>• Ví dụ tiêu biểu:</strong> <code>${esc(cur.ex)}</code><br>
            <strong>• Ghi chú thi cử:</strong> ${esc(cur.note)}
          </div>
        </div>
      `;
      simPane.querySelectorAll('[data-ch-lvl]').forEach(el => el.addEventListener('click', () => {
        s.selectedLevel = Number(el.dataset.chLvl);
        renderAdvStage(simPane, s);
      }));
      return;
    }

    /* ---- ADV-3: DECIDABILITY & CLOSURE MATRIX ---- */
    if (s.stageId === 'decidability') {
      const tab = s.tab || 'decide';
      const rowsDecide = [
        ['Thành viên (w ∈ L)', '✅ Decidable O(|w|)', '✅ Decidable (CYK O(n³))'],
        ['Tính rỗng (L = ∅)', '✅ Decidable (BFS)', '✅ Decidable (Ký hiệu sinh)'],
        ['Tính hữu hạn (|L| < ∞)', '✅ Decidable (n ≤ |w| < 2n)', '✅ Decidable'],
        ['Tính tương đương (L₁ = L₂)', '✅ Decidable (Hiệu đối xứng = ∅)', '❌ UNDECIDABLE'],
        ['Tính phổ quát (L = Σ*)', '✅ Decidable (L̄ = ∅)', '❌ UNDECIDABLE'],
        ['Giao rỗng (L₁ ∩ L₂ = ∅)', '✅ Decidable (Product + BFS)', '❌ UNDECIDABLE'],
        ['Tính nhập nhằng (Ambiguity)', '✅ (DFA luôn đơn trị)', '❌ UNDECIDABLE']
      ];
      const rowsClosure = [
        ['Hợp (∪), Nối (·), Kleene (*)', '✅ Đóng', '✅ Đóng'],
        ['Giao (∩) hai ngôn ngữ cùng lớp', '✅ Đóng (Product)', '❌ KHÔNG đóng ({aⁿbⁿc*}∩{a*bⁿcⁿ})'],
        ['Phần bù (L̄)', '✅ Đóng (Complete DFA)', '❌ KHÔNG đóng'],
        ['Giao với ngôn ngữ Chính quy (L ∩ R)', '✅ Đóng', '✅ Đóng!'],
        ['Đảo ngược (Lᴿ) & Đồng cấu h(L)', '✅ Đóng', '✅ Đóng'],
        ['Nghịch ảnh đồng cấu h⁻¹(L)', '✅ Đóng', '✅ Đóng'],
        ['Thương phải L₁ / L₂ (mọi L₂)', '✅ Đóng!', '❌ KHÔNG đóng']
      ];
      const rows = tab === 'decide' ? rowsDecide : rowsClosure;
      simPane.innerHTML = `
        <div class="lt-sim-card">
          <div class="lt-sim-head"><strong>${esc(title)}</strong></div>
          ${renderAdvContext(s.context || 'So sánh tính đóng và tính quyết định được giữa lớp Ngôn ngữ Chính quy (DFA) và Phi ngữ cảnh (CFG/PDA).', [tab === 'decide' ? 'Chế độ: Quyết định được' : 'Chế độ: Tính Đóng'])}
          <div class="flex gap-2 mb-2">
            <button type="button" class="btn btn-sm ${tab === 'decide' ? 'btn-primary' : ''}" data-dc-tab="decide">⚖ Tính Quyết định được</button>
            <button type="button" class="btn btn-sm ${tab === 'closure' ? 'btn-primary' : ''}" data-dc-tab="closure">🔒 Tính Đóng (Closure)</button>
          </div>
          <table class="data-table" style="font-size:12.5px">
            <thead><tr><th>Tính chất / Bài toán</th><th>Ngôn ngữ Chính quy (DFA)</th><th>Phi ngữ cảnh (CFG/PDA)</th></tr></thead>
            <tbody>${rows.map(r => `<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      `;
      simPane.querySelectorAll('[data-dc-tab]').forEach(b => b.addEventListener('click', () => { s.tab = b.dataset.dcTab; renderAdvStage(simPane, s); }));
      return;
    }

    /* ---- ADV-4: 2ND-ORDER LINEAR DIFFERENCE EQUATION LIVE SOLVER ---- */
    if (s.stageId === 'diff2') {
      const a = Number(s.a ?? -1.0);
      const b = Number(s.b ?? 0.5);
      const disc = a * a - 4 * b;
      let rootDesc = '', rMax = 0;
      if (disc > 1e-9) {
        const r1 = (-a + Math.sqrt(disc)) / 2, r2 = (-a - Math.sqrt(disc)) / 2;
        rMax = Math.max(Math.abs(r1), Math.abs(r2));
        rootDesc = `2 nghiệm thực: r₁ = ${r1.toFixed(3)}, r₂ = ${r2.toFixed(3)} (max|r| = ${rMax.toFixed(3)})`;
      } else if (Math.abs(disc) <= 1e-9) {
        const r = -a / 2;
        rMax = Math.abs(r);
        rootDesc = `Nghiệm kép: r = ${r.toFixed(3)} → (C₁ + C₂n)·rⁿ`;
      } else {
        const re = -a / 2, im = Math.sqrt(-disc) / 2;
        rMax = Math.sqrt(re * re + im * im);
        rootDesc = `Nghiệm phức: ${re.toFixed(3)} ± ${im.toFixed(3)}i (R = √b = ${rMax.toFixed(3)})`;
      }
      const stable = rMax < 1 - 1e-9;
      // Simulate x0 = 1, x1 = 0.5 for N=24
      const xs = [1, 0.5];
      for (let i = 2; i <= 24; i++) {
        const nxt = -a * xs[i - 1] - b * xs[i - 2];
        xs.push(Math.max(-50, Math.min(50, nxt)));
      }
      const W = 500, H = 190, padL = 42, padR = 16, padT = 16, padB = 26;
      const maxAbs = Math.max(1.2, ...xs.map(v => Math.abs(v)));
      const sx = i => padL + (i / 24) * (W - padL - padR);
      const sy = v => padT + ((maxAbs - v) / (2 * maxAbs)) * (H - padT - padB);
      const pts = xs.map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');

      simPane.innerHTML = `
        <div class="lt-sim-card">
          <div class="lt-sim-head"><strong>${esc(title)}</strong><span class="badge ${stable ? 'badge-emerald' : 'badge-rose'}">${stable ? 'Ổn định (|r|<1)' : 'Không ổn định'}</span></div>
          ${renderAdvContext(s.context || `Phương trình sai phân cấp 2 thuần nhất $x_{n+2} + a x_{n+1} + b x_n = 0$ với điều kiện đầu $x_0 = 1, x_1 = 0.5$.`, [`a = ${a.toFixed(2)}`, `b = ${b.toFixed(2)}`, 'x₀=1, x₁=0.5'])}
          <div class="flex flex-wrap gap-1 mb-2">
            <button type="button" class="btn btn-sm" data-d2="-1.0,0.5">Phức tắt dần</button>
            <button type="button" class="btn btn-sm" data-d2="-1.2,0.36">Kép ổn định (r=0.6)</button>
            <button type="button" class="btn btn-sm" data-d2="-1.0,-1.0">Fibonacci (nổ!)</button>
            <button type="button" class="btn btn-sm" data-d2="0.0,1.0">Dao động chu kỳ 4</button>
          </div>
          <div class="flex flex-wrap gap-3 mb-2 text-sm">
            <label style="flex:1">a = <strong>${a.toFixed(2)}</strong><input type="range" id="adv-d2-a" min="-2.2" max="2.2" step="0.05" value="${a.toFixed(2)}" style="width:100%"></label>
            <label style="flex:1">b = <strong>${b.toFixed(2)}</strong><input type="range" id="adv-d2-b" min="-1.2" max="1.4" step="0.04" value="${b.toFixed(2)}" style="width:100%"></label>
          </div>
          <div class="callout mb-2"><strong>Đặc trưng r² + (${a.toFixed(2)})r + (${b.toFixed(2)}) = 0:</strong> ${esc(rootDesc)}</div>
          <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;background:var(--bg-input);border-radius:10px;border:1px solid var(--border)">
            <line x1="${padL}" y1="${sy(0)}" x2="${W - padR}" y2="${sy(0)}" stroke="var(--border-strong)"/>
            <polyline points="${pts}" fill="none" stroke="${stable ? 'var(--emerald)' : 'var(--rose)'}" stroke-width="2.4"/>
            ${xs.map((v, i) => `<circle cx="${sx(i).toFixed(1)}" cy="${sy(v).toFixed(1)}" r="3.2" fill="${stable ? 'var(--cyan)' : 'var(--rose)'}"/>`).join('')}
            <text x="${padL - 6}" y="${sy(0) + 4}" text-anchor="end" fill="var(--text-muted)" font-size="10">0</text>
            <text x="${W - padR}" y="${H - 6}" text-anchor="end" fill="var(--text-muted)" font-size="10">Quỹ đạo xₙ (n = 0..24, x₀=1, x₁=0.5)</text>
          </svg>
        </div>
      `;
      $('adv-d2-a')?.addEventListener('input', e => { s.a = Number(e.target.value); renderAdvStage(simPane, s); });
      $('adv-d2-b')?.addEventListener('input', e => { s.b = Number(e.target.value); renderAdvStage(simPane, s); });
      simPane.querySelectorAll('[data-d2]').forEach(b => b.addEventListener('click', () => {
        const [na, nb] = b.dataset.d2.split(',').map(Number); s.a = na; s.b = nb; renderAdvStage(simPane, s);
      }));
      return;
    }

    /* ---- ADV-5: ANALYTICAL LOGISTIC SOLVER & INFLECTION POINT ---- */
    if (s.stageId === 'logistic-analytic') {
      const K = Number(s.K || 1000), r = Number(s.r || 0.5), P0 = Number(s.P0 || 100);
      const targetP = Math.min(K * 0.99, Math.max(P0 * 1.01, Number(s.targetP || K * 0.7)));
      const A = (K - P0) / P0;
      const tInf = A > 0 ? Math.log(A) / r : 0;
      const tTarget = (targetP < K && targetP > 0) ? Math.log((A * targetP) / (K - targetP)) / r : 0;
      const tMax = Math.max(10, tTarget * 1.6, tInf * 2.5);
      const W = 500, H = 200, padL = 48, padR = 18, padT = 18, padB = 28;
      const sx = t => padL + (t / tMax) * (W - padL - padR);
      const sy = p => H - padB - (p / (K * 1.08)) * (H - padT - padB);
      const pts = [];
      for (let i = 0; i <= 60; i++) {
        const t = (i / 60) * tMax;
        const p = K / (1 + A * Math.exp(-r * t));
        pts.push(`${sx(t).toFixed(1)},${sy(p).toFixed(1)}`);
      }
      const lgCtx = Math.abs(K - 1000) < 1e-6 && Math.abs(r - 0.5) < 1e-6
        ? 'Bài toán **dân số Logistic giải tích (Sample MCQ Q35)**: $\\dot{P} = 0.5P(1 - P/1000)$, xuất phát $P_0 = 100$, tìm thời điểm đạt mục tiêu $P = 700$ và đối chiếu điểm uốn $K/2 = 500$.'
        : (Math.abs(K - 1.5) < 1e-6 && Math.abs(r - 6) < 1e-6
          ? 'Bài toán **Calculus §8.6**: $\\dot{P} = 6P - 4P^2 = 6P(1 - P/1.5)$, xuất phát $P_0 = 0.2$, tìm thời điểm đạt $P = 1.0$ và quan sát điểm uốn $K/2 = 0.75$.'
          : (s.context || `Phương trình Logistic giải tích $\\dot{P} = rP(1 - P/K)$ với $K=${K}, r=${r}, P_0=${P0}$.`));
      simPane.innerHTML = `
        <div class="lt-sim-card">
          <div class="lt-sim-head"><strong>${esc(title)}</strong><span class="badge badge-emerald">max dP/dt = ${(r * K / 4).toFixed(2)}</span></div>
          ${renderAdvContext(lgCtx, [`K = ${K}`, `r = ${r}`, `P₀ = ${P0}`, `Mục tiêu = ${targetP}`])}
          <div class="flex flex-wrap gap-1 mb-2">
            <button type="button" class="btn btn-sm" data-lg="1000,0.5,100,700">Sample MCQ Q35 (K=1000)</button>
            <button type="button" class="btn btn-sm" data-lg="1.5,6.0,0.2,1.0">Calc §8.6 (6P − 4P²)</button>
          </div>
          <div class="callout mb-2">
            <strong>Hằng số <em>A</em> = (<em>K</em> − <em>P</em><sub>0</sub>) / <em>P</em><sub>0</sub> = ${A.toFixed(2)}</strong><br>
            • Điểm uốn (tốc độ cực đại): <strong>P = K/2 = ${(K / 2).toFixed(2)}</strong> tại <strong>t = ${Math.max(0, tInf).toFixed(2)}</strong><br>
            • Thời gian đạt mục tiêu <strong>P = ${targetP.toFixed(2)}</strong>: <strong>t = ${tTarget.toFixed(2)}</strong>
          </div>
          <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;background:var(--bg-input);border-radius:10px;border:1px solid var(--border)">
            <line x1="${padL}" y1="${sy(K)}" x2="${W - padR}" y2="${sy(K)}" stroke="var(--emerald)" stroke-dasharray="5,4"/>
            <line x1="${padL}" y1="${sy(K / 2)}" x2="${W - padR}" y2="${sy(K / 2)}" stroke="var(--amber)" stroke-dasharray="4,4"/>
            <polyline points="${pts.join(' ')}" fill="none" stroke="var(--cyan)" stroke-width="2.6"/>
            ${tInf > 0 ? `<circle cx="${sx(tInf).toFixed(1)}" cy="${sy(K / 2).toFixed(1)}" r="5" fill="var(--amber)"/><text x="${(sx(tInf) + 8).toFixed(1)}" y="${(sy(K / 2) + 14).toFixed(1)}" fill="var(--amber)" font-size="10.5" font-weight="700">Điểm uốn (t=${tInf.toFixed(2)}, K/2)</text>` : ''}
            <circle cx="${sx(tTarget).toFixed(1)}" cy="${sy(targetP).toFixed(1)}" r="5" fill="var(--emerald)"/>
            <text x="${W - padR - 4}" y="${sy(K) - 4}" text-anchor="end" fill="var(--emerald)" font-size="10">K = ${K}</text>
            <text x="${W - padR}" y="${H - 6}" text-anchor="end" fill="var(--text-muted)" font-size="10">Thời gian t (0 → ${tMax.toFixed(1)})</text>
          </svg>
        </div>
      `;
      simPane.querySelectorAll('[data-lg]').forEach(b => b.addEventListener('click', () => {
        const [nk, nr, np0, nt] = b.dataset.lg.split(',').map(Number);
        s.K = nk; s.r = nr; s.P0 = np0; s.targetP = nt; renderAdvStage(simPane, s);
      }));
      return;
    }

    /* ---- ADV-6: LP REDUCED COST & B&B FATHOMING LAB ---- */
    if (s.stageId === 'lp-ilp') {
      const cNew = Number(s.cNew ?? 12), y1 = Number(s.y1 ?? 2), y2 = Number(s.y2 ?? 3), a1 = Number(s.a1 ?? 3), a2 = Number(s.a2 ?? 2);
      const shadowCost = y1 * a1 + y2 * a2;
      const rc = cNew - shadowCost;
      const verdict = rc > 0 ? '✅ NÊN đưa vào cơ sở (tăng lợi nhuận +' + rc + '/đơn vị)!' : (rc === 0 ? '⚖ Trung hòa (đa nghiệm tối ưu, không tăng lợi nhuận)' : '❌ KHÔNG nên sản xuất (lỗ ' + Math.abs(rc) + ' giá trị bóng/đơn vị)');
      simPane.innerHTML = `
        <div class="lt-sim-card">
          <div class="lt-sim-head"><strong>${esc(title)}</strong><span class="badge badge-cyan">Sample MCQ Q13</span></div>
          ${renderAdvContext(s.context || 'Kiểm tra có nên đưa sản phẩm mới (lợi nhuận $c_{\\text{new}}$, tiêu thụ $a_1, a_2$ đơn vị tài nguyên) vào bảng Simplex tối ưu có giá bóng $(y_1, y_2)$ hay không.', [`y = (${y1}, ${y2})`, `c_new = ${cNew}`, `A_new = (${a1}, ${a2})`])}
          <div class="flex flex-wrap gap-3 mb-2 text-sm">
            <label style="flex:1">Lợi nhuận mới c_new = <strong>${cNew}</strong><input type="range" id="adv-lp-c" min="4" max="24" value="${cNew}" style="width:100%"></label>
            <label style="flex:1">Tiêu thụ tài nguyên 1 (y₁=${y1}): <strong>${a1}</strong><input type="range" id="adv-lp-a1" min="0" max="6" value="${a1}" style="width:100%"></label>
            <label style="flex:1">Tiêu thụ tài nguyên 2 (y₂=${y2}): <strong>${a2}</strong><input type="range" id="adv-lp-a2" min="0" max="6" value="${a2}" style="width:100%"></label>
          </div>
          <div class="callout" style="border-left:4px solid ${rc > 0 ? 'var(--emerald)' : (rc === 0 ? 'var(--amber)' : 'var(--rose)')}">
            <strong>Giá trị bóng tiêu thụ:</strong> yᵀ·A_new = (${y1}×${a1}) + (${y2}×${a2}) = <strong>${shadowCost}</strong><br>
            <strong>Reduced Cost:</strong> c̄ = ${cNew} − ${shadowCost} = <strong>${rc > 0 ? '+' + rc : rc}</strong><br>
            <strong>Kết luận Simplex:</strong> ${verdict}
          </div>
        </div>
      `;
      $('adv-lp-c')?.addEventListener('input', e => { s.cNew = Number(e.target.value); renderAdvStage(simPane, s); });
      $('adv-lp-a1')?.addEventListener('input', e => { s.a1 = Number(e.target.value); renderAdvStage(simPane, s); });
      $('adv-lp-a2')?.addEventListener('input', e => { s.a2 = Number(e.target.value); renderAdvStage(simPane, s); });
    }
  }

  global.TeachingPlanExtensions = {
    renderAdvStage,
    ADV_LESSON_IDS: ADV_LESSONS.map(l => l.id)
  };
})(typeof window !== 'undefined' ? window : globalThis);
