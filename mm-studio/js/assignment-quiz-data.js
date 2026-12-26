/* ==========================================================================
   Math Modelling Visual Studio — CO2011 HK261 Assignment Ownership-Check Quiz
   30 deeply crafted MCQs spanning Pipeline/Overview + Modules 1..5 with
   full-sentence explanations, mathematical justifications, and repo citations.
   Zero-build, 100% file:// safe IIFE exposing window.AssignmentQuizData.
   ========================================================================== */
(function (global) {
  'use strict';

  const MODULE_LABELS = {
    all: 'Tất cả (30 câu)',
    overview: '🗺 Pipeline & Dữ liệu (4)',
    m1: '⚡ M1: Logic & SAT (6)',
    m2: '📊 M2: ILP (6)',
    m3: '🤖 M3: Automata (6)',
    m4: '📈 M4: Dynamics (5)',
    m5: '🖥️ M5: Web App (3)'
  };

  const QUESTIONS = [
    /* ==================== OVERVIEW & PIPELINE (4) ==================== */
    {
      id: 'asg-01',
      module: 'overview',
      difficulty: 'Cơ bản',
      source: 'm1_logic/data.py · DECISIONS.md (week-01)',
      question: 'Trong toàn bộ repo, một "ca thi" (Session) được định danh duy nhất bằng khóa nào, và tại sao nhóm lại chọn thiết kế đó thay vì chỉ dùng mã ca thi `MS Ca thi`?',
      options: [
        'Cặp `(MS Ca thi, Cơ sở)` vì cùng một mã ca thi có thể diễn ra đồng thời ở cả Cơ sở 1 lẫn Cơ sở 2 với nhu cầu nhân lực và địa điểm riêng biệt.',
        'Chỉ dùng `MS Ca thi` vì mọi phòng thi có cùng mã ca đều nằm ở một cơ sở duy nhất.',
        'Bộ ba `(Ngày, Giờ bắt đầu, Cán bộ coi thi)` để tách riêng từng lượt coi thi cá nhân.',
        'Chỉ dùng `(Ngày, Cơ sở)` bằng cách gộp tất cả các ca sáng, chiều, tối trong ngày lại thành một khối duy nhất.'
      ],
      correct: 0,
      explanation: 'Trong `m1_logic/data.py` (`_session_id`), mỗi ca thi có định danh dạng `shift_id|campus` (cặp `(MS Ca thi, Cơ sở)`). Lý do được nêu rõ trong `DECISIONS.md` tuần 1: cùng một mã ca `MS Ca thi` có thể đồng thời có hoạt động coi thi tại cả Cơ sở 1 và Cơ sở 2. Nhờ tách theo cặp này, toàn bộ 716 dòng CBCT sạch nhóm lại thành đúng 66 ca thi phân biệt và giữ nguyên thông tin địa điểm cho ràng buộc mềm ở Module 2.'
    },
    {
      id: 'asg-02',
      module: 'overview',
      difficulty: 'Cơ bản',
      source: 'm1_logic/data.py · load_and_clean_data()',
      question: 'Khi tiền xử lý tệp Excel dữ liệu gốc, trình tự xử lý đối với các dòng bị thiếu giá trị ở cột `Cơ sở` và các dòng nhiệm vụ không phải giám thị là gì?',
      options: [
        'Xóa bỏ toàn bộ các dòng thiếu `Cơ sở` để tránh sai lệch, đồng thời giữ lại cả thư ký và trưởng điểm thi.',
        'Kiểm chứng trên mọi dòng đã biết cơ sở rằng tiền tố `LTK_` luôn ứng với `Cơ sở 1` và `DiAn_` luôn ứng với `Cơ sở 2`, sau đó mới điền khuyết cơ sở, rồi chỉ giữ lại các dòng có nhiệm vụ kết thúc bằng `_CBCT` và khử trùng lặp.',
        'Gán ngẫu nhiên cơ sở bằng `random.Random(seed)` cho các dòng bị thiếu rồi giữ toàn bộ dòng.',
        'Điền mặc định mọi dòng thiếu thành `Cơ sở 1` mà không cần đối chiếu với cột `Nhiệm vụ`.'
      ],
      correct: 1,
      explanation: 'Hàm `load_and_clean_data()` thực hiện đúng quy trình phòng thủ: trước tiên đối chiếu mọi dòng *không bị thiếu* để khẳng định không có bất kỳ mâu thuẫn nào với ánh xạ `LTK_ → Cơ sở 1` và `DiAn_ → Cơ sở 2` (nếu có mâu thuẫn sẽ ném ngoại lệ `ValueError`); sau khi xác nhận nhất quán mới suy diễn các ô trống, tiếp theo chỉ lọc các dòng `*_CBCT` (vì thư ký/trưởng điểm thi không thuộc biến quyết định `Assign(i, j)`), và cuối cùng gọi `drop_duplicates()` để không làm đội khống sức chứa $C_j$.'
    },
    {
      id: 'asg-03',
      module: 'overview',
      difficulty: 'Trung bình',
      source: 'tools/make_seed.py · m2_ilp/data.py',
      question: 'Hạt giống `687995084` và ba trọng số phạt mềm `(1.81, 1.45, 1.03)` được sinh ra bằng cơ chế nào, và tại sao `m2_ilp/data.py` lại tạo hai đối tượng `Random(seed)` tách biệt?',
      options: [
        'Hạt giống là tổng các chữ số MSSV, còn trọng số được chọn tay sau khi thử nghiệm sao cho điểm phạt nhỏ nhất.',
        'Hạt giống tính từ `blake2b` 8 byte của mã nhóm `CO2011-261-CC-2353284` modulo $2^{31}-1$; `m2_ilp/data.py` khởi tạo một `Random(seed)` riêng để sinh 3 trọng số theo đúng thứ tự nhằm khớp từng chữ số với `tools/make_seed.py` mà không bị lệ thuộc vào luồng rút nguyện vọng cơ sở.',
        'Hạt giống là thời điểm chạy code (`timestamp`), còn hai đối tượng `Random` chỉ để chạy song song trên 2 luồng CPU.',
        'Trọng số được rút trước rồi băm ngược lại để tạo ra hạt giống `687995084`.'
      ],
      correct: 1,
      explanation: 'Trong `tools/make_seed.py`, hàm `seed_for()` băm chuỗi mã nhóm chuẩn bằng `hashlib.blake2b(..., digest_size=8)` rồi lấy dư cho $2^{31}-1$ ra đúng `687995084`, và `soft_weights()` gọi `random.Random(seed)` rút 3 số đều trong $[0.5, 2.0]$ làm tròn 2 chữ số (`1.81, 1.45, 1.03`). Nếu `m2_ilp/data.py` dùng chung một bộ sinh `rng` để rút 73 nguyện vọng cơ sở trước rồi mới rút 3 trọng số thì trạng thái `rng` đã thay đổi và làm sai lệch 3 trọng số chuẩn! Vì vậy repo khởi tạo một `Random(seed)` độc lập riêng cho `soft_weights`.'
    },
    {
      id: 'asg-04',
      module: 'overview',
      difficulty: 'Trung bình',
      source: 'm1_logic/data.py · build_full_instance()',
      question: 'Bản chất chính xác của giả định "Observed-Day Proxy" dùng để sinh ra 3.092 cặp `Busy(i, j)` trong toàn bộ repo là gì?',
      options: [
        'Cán bộ $i$ được đọc lịch bận trực tiếp từ cột "Lịch nghỉ phép" có sẵn trong tệp Excel của Trường.',
        'Cán bộ $i$ được coi là khả dụng vào các ngày lịch mà họ xuất hiện trong ít nhất một lượt phân công CBCT ở lịch gốc (baseline), và bị coi là bận (`Busy`) với mọi ca thi rơi vào các ngày khác — đây là giả định mô hình hóa chứ không phải lịch bận thực đo.',
        'Mọi cán bộ đều được xem là rảnh ở tất cả 23 ngày thi để mở rộng tối đa không gian nghiệm.',
        'Cán bộ $i$ bị coi là bận ở đúng những ca thi mà họ đã từng làm trong lịch gốc để ép lịch mới khác lịch cũ.'
      ],
      correct: 1,
      explanation: 'Tệp Excel ẩn danh không có trường khai báo lịch rảnh/bận thực tế của giảng viên. Do đó `build_full_instance()` định nghĩa rõ giả định `Observed-Day Proxy`: nếu ngày diễn ra ca $j$ không nằm trong tập ngày làm việc CBCT quan sát được của cán bộ $i$, ta thêm `(i, j)` vào tập `busy` (tạo 3.092 cặp). Nhờ giả định này, lịch gốc luôn khả thi, nhưng nhóm luôn ghi chú minh bạch đây chỉ là xấp xỉ mô hình — và chính giả định này là một phần nguyên nhân tạo nên xung đột 8-vs-7 ở Module 3.'
    },

    /* ==================== MODULE 1: LOGIC & SAT (6) ==================== */
    {
      id: 'asg-05',
      module: 'm1',
      difficulty: 'Cơ bản',
      source: 'm1_logic/rules.py · report Section 2.2',
      question: 'Trong công thức Logic bậc nhất (FOL) biểu diễn đúng sức chứa $C_j = m > 0$ cho ca thi $j$, tại sao ngoài $\\exists i_1 \\dots \\exists i_m (\\bigwedge_r \\operatorname{Assign}(i_r, j) \\land \\bigwedge_{r<s} i_r \\ne i_s)$ ta bắt buộc phải thêm vế $\\forall i (\\operatorname{Assign}(i, j) \\to \\bigvee_{r=1}^m i = i_r)$?',
      options: [
        'Để ép tất cả các cán bộ trong khoa đều phải được phân công ít nhất một lần.',
        'Hai vế đầu mới chỉ bảo đảm có ít nhất $m$ cán bộ phân biệt được phân công ($|A_j| \\ge m$); vế $\\forall i$ là điều kiện cần để chặn không cho có thêm người thứ $m+1$ nào khác được phân công ($|A_j| \\le m$), từ đó mới suy ra chính xác $|A_j| = m$.',
        'Vế $\\forall i$ chỉ dùng để chuyển sang ràng buộc không trùng giờ giữa hai ca.',
        'Vế $\\forall i$ chỉ có tác dụng khi $m = 0$, còn với $m > 0$ thì có thể bỏ đi mà không đổi nghĩa.'
      ],
      correct: 1,
      explanation: 'Theo chứng minh ở Phụ lục A.1 của báo cáo: đặt $A_j = \\{i \\in I : \\operatorname{Assign}(i, j)\\}$. Sự tồn tại của $m$ nhân chứng $i_1, \\dots, i_m$ thuộc $A_j$ và đôi một khác nhau chỉ khẳng định $|A_j| \\ge m$. Nếu thiếu mệnh đề phổ quát $\\forall i (\\operatorname{Assign}(i, j) \\to \\bigvee_{r=1}^m i = i_r)$, một lịch phân công $m + 2$ người vào ca $j$ vẫn thỏa mãn công thức! Vế $\\forall i$ ép mọi phần tử của $A_j$ phải trùng với một trong $m$ nhân chứng, khép kín $|A_j| \\le m \\implies |A_j| = m$.'
    },
    {
      id: 'asg-06',
      module: 'm1',
      difficulty: 'Cơ bản',
      source: 'm1_logic/data.py · _intervals_overlap()',
      question: 'Trong lát cắt dữ liệu thật với `seed = 687995084`, ca $S_2$ diễn ra ngày 13/06 từ `13:00–15:30` còn ca $S_3$ và $S_4$ cùng diễn ra ngày 13/06 từ `15:30–18:00`. Phát biểu nào sau đây về quan hệ `Overlap` là đúng?',
      options: [
        'Cả ba cặp $(S_2, S_3)$, $(S_2, S_4)$ và $(S_3, S_4)$ đều trùng giờ vì chúng cùng ngày 13/06 và chung mốc 15:30.',
        'Chỉ có duy nhất cặp $(S_3, S_4)$ trùng giờ; $S_2$ không trùng với $S_3$ hay $S_4$ vì hàm `_intervals_overlap()` kiểm tra bất đẳng thức chặt $\\text{start}_a < \\text{end}_b \\land \\text{start}_b < \\text{end}_a$ (hai khoảng chạm biên tại 15:30 không giao nhau).',
        'Không có cặp nào trùng giờ vì $S_3$ ở Cơ sở 1 còn $S_4$ ở Cơ sở 2.',
        'Chỉ cặp $(S_2, S_3)$ trùng giờ vì chúng cùng diễn ra tại Cơ sở 1.'
      ],
      correct: 1,
      explanation: 'Hàm `_intervals_overlap()` trong `m1_logic/data.py` kiểm tra giao của hai khoảng nửa mở: cùng ngày, khác ID và `a_start < b_end and b_start < a_end`. Với $S_2$ (`13:00–15:30`) và $S_3$ (`15:30–18:00`), điều kiện `15:30 < 15:30` là Sai nên hai ca chạm biên không bị tính là trùng giờ. Ngược lại, $S_3$ và $S_4$ cùng khung `15:30–18:00` (dù ở hai cơ sở khác nhau — càng không thể phân thân!) nên $(S_3, S_4)$ là cặp trùng duy nhất trong lát cắt.'
    },
    {
      id: 'asg-07',
      module: 'm1',
      difficulty: 'Trung bình',
      source: 'm1_logic/cnf.py · _add_at_most_sequential()',
      question: 'Với $n$ biến đầu vào và ngưỡng $0 < k < n$, bộ mã hóa Bộ đếm Tuần tự Sinz (2005) cho ràng buộc $\\sum_{i=1}^n z_i \\le k$ tạo ra bao nhiêu biến phụ và bao nhiêu mệnh đề CNF, và làm thế nào để mã hóa tiếp $\\sum_{i=1}^n z_i \\ge k$?',
      options: [
        'Tạo $0$ biến phụ và $\\binom{n}{k+1}$ mệnh đề; vế $\\ge k$ dùng $\\binom{n}{n-k+1}$ mệnh đề.',
        'Tạo $(n-1)k$ biến phụ $s_{i,r}$ và $(2k+1)n - 4k$ mệnh đề (kích thước đa thức); vế $\\sum z_i \\ge k$ được quy về chính `AtMost(n - k)` trên các literal đảo dấu $\\neg z_i$ (trừ $k=1$ chỉ dùng 1 mệnh đề tuyển) với tiền tố biến phụ tách riêng.',
        'Tạo $n^2$ biến phụ và $2^k$ mệnh đề; vế $\\ge k$ chỉ cần đổi dấu toàn bộ mệnh đề của vế $\\le k$.',
        'Tạo đúng $k$ biến phụ và $n$ mệnh đề cho cả hai chiều.'
      ],
      correct: 1,
      explanation: 'Theo `m1_logic/cnf.py` và Phụ lục A.3 của báo cáo: Sinz tạo ma trận biến phụ $s_{i,r}$ với $1 \\le i < n$ và $1 \\le r \\le k$, tức đúng $(n-1)k$ biến phụ, cùng 5 họ mệnh đề có tổng số $(n-1) + (n-2) + 2(n-2)(k-1) + (n-1) = (2k+1)n - 4k$ mệnh đề. Vì $\\sum z_i \\ge k \\iff \\sum (1 - z_i) \\le n - k$, hàm `_add_at_least_sequential` gọi lại `_add_at_most_sequential` trên `[-lit for lit in literals]` với cận $n-k$ (nhưng tách tiền tố `:atmost` và `:atleast` để biến phụ không trùng tên).'
    },
    {
      id: 'asg-08',
      module: 'm1',
      difficulty: 'Khó',
      source: 'm1_logic/solver.py · _build_semantic_guarded_cnf()',
      question: 'Để rút trích Semantic UNSAT Core trong `m1_logic/solver.py`, mỗi mệnh đề $C$ thuộc nguồn luật $g$ được bọc thành $(q_g \\lor C)$ với biến chọn $q_g$. Muốn **kích hoạt (bật)** luật $g$ khi gọi PySAT, ta truyền giả thiết (assumption) nào, và thuật toán xóa rút gọn chứng minh được tính chất gì?',
      options: [
        'Truyền assumption $+q_g$ để bật luật $g$; thuật toán xóa đảm bảo lõi có số mệnh đề nhỏ nhất toàn cục (minimum-cardinality).',
        'Truyền assumption $-q_g$ (ép $q_g = \\text{Sai}$ khiến $C$ bắt buộc phải Đúng); thuật toán xóa đảm bảo tính **tối tiểu theo tập con (subset-minimal)** — gỡ bất kỳ 1 nguồn nào ra cũng thành SAT — nhưng KHÔNG khẳng định số phần tử nhỏ nhất toàn cục.',
        'Truyền assumption $-q_g$ để tắt luật $g$; thuật toán chỉ chạy 1 lần gọi solver duy nhất nên không chứng minh được tính tối tiểu.',
        'Không cần biến chọn $q_g$, chỉ cần xóa trực tiếp từng biến quyết định $x_{ij}$ khỏi công thức.'
      ],
      correct: 1,
      explanation: 'Khi mệnh đề được bọc thành $(q_g \\lor C)$, truyền giả thiết $\\neg q_g$ (`-selector`) làm $q_g$ bằng Sai, buộc solver phải thỏa mãn chính mệnh đề gốc $C$. Ngược lại, nếu bỏ $\\neg q_g$ khỏi danh sách giả thiết, solver chỉ cần gán $q_g = \\text{Đúng}$ để tự động vô hiệu hóa toàn bộ nhóm mệnh đề của nguồn $g$. Vòng lặp deletion-based minimization chỉ giữ lại các nguồn mà việc bỏ đi làm bài toán chuyển sang SAT, do đó chứng minh được **subset-minimality** (được xác minh lại bằng `core_verified`), nhưng không so sánh mọi lõi có thể có nên không tuyên bố minimum-cardinality.'
    },
    {
      id: 'asg-09',
      module: 'm1',
      difficulty: 'Trung bình',
      source: 'm1_logic/solver.py · report Appendix C',
      question: 'Trong kịch bản chứng minh UNSAT của Module 1 (`seed = 687995084`), ca mục tiêu $S_1 = \\texttt{20260609\\_4|Cơ sở 2}$ có $C_1 = 1$ và ban đầu có $a = 7$ cán bộ rảnh trong tổng số 15 cán bộ lát cắt. Sau khi thêm bao nhiêu dữ kiện bận mới thì hệ vô nghiệm, và lõi UNSAT tối tiểu thu được chứa đúng bao nhiêu nguồn ngữ nghĩa?',
      options: [
        'Thêm 1 dữ kiện bận mới; lõi gồm 2 nguồn ngữ nghĩa.',
        'Thêm $a - C_1 + 1 = 7$ dữ kiện bận mới (ưu tiên chặn người baseline `CB063` trước); lõi tối tiểu gồm đúng **16 nguồn ngữ nghĩa** (1 luật `capacity[S1]` + 8 `availability` sẵn có + 7 `perturbation_busy` mới thêm, tổng 57 mệnh đề).',
        'Thêm 15 dữ kiện bận mới; lõi gồm toàn bộ 43 nguồn ngữ nghĩa của lát cắt.',
        'Thêm 6 dữ kiện bận mới để giảm số người rảnh từ 7 xuống 1; lõi gồm 15 nguồn.'
      ],
      correct: 1,
      explanation: 'Muốn số người rảnh giảm xuống nhỏ hơn hẳn sức chứa $C_1 = 1$ (tức về $0$), cần chặn ít nhất $a - C_1 + 1 = 7 - 1 + 1 = 7$ ứng viên rảnh (chặn 6 người thì vẫn còn 1 người vừa đủ $C_1 = 1$ nên vẫn SAT!). Khi cả 15/15 cán bộ trong lát cắt đều bị cấm coi $S_1$ (8 bận sẵn + 7 mới thêm) cùng với luật đòi 1 người `capacity[S1]`, 16 nguồn này tạo nên một lõi UNSAT hoàn chỉnh và tối tiểu theo tập con.'
    },
    {
      id: 'asg-10',
      module: 'm1',
      difficulty: 'Trung bình',
      source: 'm1_logic/rules.py · report Section 2.5',
      question: 'Trong cầu nối Logic → ILP, mệnh đề CNF tổng quát $\\bigvee_{p \\in P} x_p \\lor \\bigvee_{n \\in N} \\neg x_n$ được dịch thành bất đẳng thức tuyến tính nào, và điều kiện tiên quyết nào bắt buộc phải giữ để sự tương đương toán học còn hiệu lực?',
      options: [
        '$\\sum_{p \\in P} x_p - \\sum_{n \\in N} x_n \\ge 1$, đúng cho cả biến liên tục $x \\in [0, 1]$.',
        '$\\sum_{p \\in P} x_p + \\sum_{n \\in N} (1 - x_n) \\ge 1$, và **bắt buộc** mọi biến $x$ phải là biến nhị phân $x \\in \\{0, 1\\}$ (nới lỏng liên tục $x \\in [0, 1]$ KHÔNG bảo toàn tính khả thi Boolean!).',
        '$\\sum_{p \\in P} x_p + \\sum_{n \\in N} x_n \\le 1$, không phụ thuộc vào miền giá trị của biến.',
        '$\\prod_{p \\in P} x_p = 1$, chỉ dùng được cho bộ giải phi tuyến.'
      ],
      correct: 1,
      explanation: 'Với $x \\in \\{0, 1\\}$, giá trị chân lý của literal dương là $x_p$ và của literal âm là $1 - x_n$; mệnh đề tuyển đúng khi và chỉ khi có ít nhất một literal bằng 1, tức tổng $\\sum_{p \\in P} x_p + \\sum_{n \\in N} (1 - x_n) \\ge 1$. Nếu nới lỏng sang liên tục $x \\in [0, 1]$, một nghiệm phân số như $x_1 = 0.5, x_2 = 0.5$ vẫn thỏa $x_1 + x_2 \\ge 1$ nhưng không phải là phép gán Đúng/Sai hợp lệ.'
    },

    /* ==================== MODULE 2: ILP (6) ==================== */
    {
      id: 'asg-11',
      module: 'm2',
      difficulty: 'Cơ bản',
      source: 'm2_ilp/objective.py · DECISIONS.md (week-03)',
      question: 'Tại sao mục tiêu sơ cấp của Module 2 chọn cực tiểu hóa **tải đỉnh** ($\\min t$ với $w_i \\le t$, tức Min-Max) thay vì cực tiểu hóa trực tiếp **phương sai** $\\frac{1}{|I|} \\sum_i (w_i - \\bar{w})^2$, và tại sao biến $t$ khai báo liên tục vẫn cho giá trị nguyên?',
      options: [
        'Vì phương sai luôn bằng 0 ở mọi lịch hợp lệ; còn $t$ được làm tròn thủ công sau khi giải.',
        'Vì phương sai là hàm bậc hai phi tuyến (quadratic) không thuộc lớp ILP tuyến tính; Min-Max giữ toàn bộ bài toán tuyến tính và khống chế trực tiếp người làm nhiều nhất. Vì mọi $w_i$ đều nguyên và ta đang cực tiểu hóa $t \\ge w_i$, tại nghiệm tối ưu $t^*$ tự động bằng đúng số nguyên $\\max_i w_i$.',
        'Vì PuLP không hỗ trợ hàm tổng trong hàm mục tiêu.',
        'Vì Min-Max đảm bảo nghiệm tối ưu là duy nhất trên mọi bộ dữ liệu.'
      ],
      correct: 1,
      explanation: 'Trong `m2_ilp/objective.py` và Báo cáo Mục 3.2: phương sai chứa bình phương $(w_i - \\bar{w})^2$ (bài toán quy hoạch toàn phương nguyên — MIQP), trong khi $\\min t$ với $w_i \\le t$ hoàn toàn tuyến tính. Với $w_i \\in \\mathbb{Z}$ và ràng buộc $t \\ge w_i$, giá trị nhỏ nhất có thể của số thực $t$ chính là $\\max_i w_i \\in \\mathbb{Z}$. Tuy nhiên, Min-Max *không* đảm bảo nghiệm là duy nhất (thực tế phần tuning cho thấy có nhiều nghiệm tối ưu cùng đỉnh 10 và cùng phạt 297.97!).'
    },
    {
      id: 'asg-12',
      module: 'm2',
      difficulty: 'Cơ bản',
      source: 'm2_ilp/solver.py · report Section 3.4',
      question: 'Trên toàn bộ dữ liệu thực (716 lượt phân công, 73 cán bộ), làm thế nào để chứng minh nhanh bằng tay rằng tải đỉnh $t^* = 10$ do CBC tìm ra chắc chắn là tối ưu toàn cục ở Giai đoạn 1, và hệ quả đặc biệt nào xảy ra với biến phạt quá tải $f_i$ ở Giai đoạn 2?',
      options: [
        'Vì $716 / 73 \\approx 9.8082$, theo nguyên lý Dirichlet mọi lịch hợp lệ đều phải có tải đỉnh $t \\ge \\lceil 716/73 \\rceil = 10$; do đó đạt 10 là chạm cận dưới tuyệt đối. Và vì trần phạt quá tải $h = \\lceil \\bar{w} \\rceil = 10 = t^*$, mọi lịch tối ưu Giai đoạn 1 tự động có $f_i = \\max(0, w_i - 10) = 0$.',
        'Vì lịch gốc có đỉnh 16 nên giảm xuống 10 là đã đủ nhỏ; biến $f_i$ ở Giai đoạn 2 bằng 53.',
        'Vì 66 ca thi chia cho 73 người nhỏ hơn 1 nên đỉnh 10 chỉ là ước lượng gần đúng.',
        'Vì trọng số $1.45$ lớn hơn $1.03$ nên CBC ép $f_i = 0$ bằng cách tăng $t$ lên 11.'
      ],
      correct: 0,
      explanation: 'Tổng tải của 73 cán bộ luôn bằng $\\sum_i w_i = \\sum_j C_j = 716$, suy ra tải trung bình $\\bar{w} = 716 / 73 \\approx 9.808219$. Vì mỗi $w_i$ là số nguyên, không thể có chuyện mọi $w_i \\le 9$ (nếu vậy tổng tối đa chỉ là $73 \\times 9 = 657 < 716$), bắt buộc $\\max_i w_i \\ge \\lceil 9.808219 \\rceil = 10$. Hơn nữa, vì ngưỡng quá tải ở `m2_ilp/soft.py` đặt tại $h = \\lceil \\bar{w} \\rceil = 10$, khi Giai đoạn 2 khóa $t \\le 10$ thì $w_i - h \\le 0$ với mọi $i$, kéo theo $f_i = 0$ (giảm từ 53 ở lịch gốc xuống đúng 0!).'
    },
    {
      id: 'asg-13',
      module: 'm2',
      difficulty: 'Khó',
      source: 'm2_ilp/soft.py · report Section 3.2',
      question: 'Với tải trung bình $\\bar{w} = k + \\theta$ (trong đó $k = \\lfloor \\bar{w} \\rfloor = 9$ và phần lẻ $\\theta = \\bar{w} - k \\approx 0.808219$), tại sao `m2_ilp/soft.py` lại thêm bất đẳng thức $d_i \\ge \\theta + (1 - 2\\theta)(w_i - k)$ bên cạnh hai ràng buộc $d_i \\ge w_i - \\bar{w}$ và $d_i \\ge \\bar{w} - w_i$?',
      options: [
        'Để loại bỏ nghiệm $w_i = 10$ và ép mọi cán bộ làm đúng 9 ca.',
        'Để biến bài toán thành bài toán nới lỏng liên tục mà không cần dùng biến nguyên nữa.',
        'Đây là bất đẳng thức hợp lệ (valid cut) nối hai điểm nguyên kề nhau $(k, \\theta)$ và $(k+1, 1-\\theta)$: nó bảo toàn 100% mọi nghiệm nguyên $w_i \\in \\mathbb{Z}$ nhưng cắt bỏ phần lỏng lẻo trong nới lỏng LP tại $w_i = \\bar{w}$ (nơi 2 ràng buộc cũ cho $d_i = 0$ một cách phi thực tế).',
        'Để tính thêm chi phí di chuyển giữa hai cơ sở vào biến $d_i$.'
      ],
      correct: 2,
      explanation: 'Khi chỉ có $d_i \\ge w_i - \\bar{w}$ và $d_i \\ge \\bar{w} - w_i$, tại giá trị thực $w_i = \\bar{w} = 9.8082$, nới lỏng LP đạt $d_i = 0$. Nhưng ngoài thực tế $w_i$ phải là số nguyên nên không thể chạm $\\bar{w}$: tại $w_i = 9$ ta có $d_i = \\theta = 0.8082$, tại $w_i = 10$ ta có $d_i = 1 - \\theta = 0.1918$. Đường thẳng đi qua hai điểm $(9, \\theta)$ và $(10, 1 - \\theta)$ có hệ số góc $(1 - \\theta) - \\theta = 1 - 2\\theta$, cho bất đẳng thức $d_i \\ge \\theta + (1 - 2\\theta)(w_i - k)$ giúp nâng cận dưới nới lỏng LP tại đáy chữ V mà không cắt mất bất kỳ nghiệm nguyên nào.'
    },
    {
      id: 'asg-14',
      module: 'm2',
      difficulty: 'Trung bình',
      source: 'm2_ilp/solver.py · require_optimal()',
      question: 'Tại sao hàm `require_optimal()` trong `m2_ilp/solver.py` kiểm tra **đồng thời cả** `LpStatus[model.status] == "Optimal"` lẫn `model.sol_status == LpSolutionOptimal` (cùng `gapRel=0, gapAbs=0`)?',
      options: [
        'Để chạy nhanh hơn gấp đôi bằng cách bỏ qua bước kiểm tra ràng buộc.',
        'Vì khi bộ giải hết `timeLimit`, PuLP có thể vẫn trả về một nghiệm khả thi tốt nhất tạm thời (incumbent), nhưng nghiệm đó chưa được chứng minh tối ưu toàn cục; bắt buộc cả hai trạng thái cùng xác nhận giúp không bao giờ nhầm nghiệm dừng theo thời gian là nghiệm tối ưu đã chứng minh.',
        'Vì CBC không thể chạy ở chế độ 1 luồng nếu không kiểm tra `sol_status`.',
        'Để tự động nới lỏng các ràng buộc cứng khi bài toán vô nghiệm.'
      ],
      correct: 1,
      explanation: 'Một lỗi rất hay gặp khi dùng PuLP/CBC là chỉ thấy có giá trị biến trả về rồi vội kết luận tối ưu, trong khi thực chất CBC bị ngắt giữa chừng bởi `timeLimit` (trả về nghiệm incumbent chưa khép gap). Kiểm tra đồng thời `LpStatus == "Optimal"` và `sol_status == LpSolutionOptimal` với `gapRel=0, gapAbs=0` bảo đảm cả hai giai đoạn đều chứng minh được tính tối ưu tuyệt đối.'
    },
    {
      id: 'asg-15',
      module: 'm2',
      difficulty: 'Trung bình',
      source: 'm2_ilp/tuning.py · report Table 3.1',
      question: 'Khi chạy phân tích độ nhạy trong `m2_ilp/tuning.py` (nhân đôi riêng trọng số Location thành `3.62`, rồi nhân đôi riêng trọng số Deviation thành `2.06`), nhận định nào sau đây là CHÍNH XÁC nhất?',
      options: [
        'Cấu hình nhân đôi Location có tổng điểm `569.47 > 297.97` nên tệ hơn hẳn cấu hình gốc và đã làm tải đỉnh tăng lên 11.',
        'Cả ba cấu hình đều giữ nguyên tải đỉnh `10`, lệch cơ sở `150`, quá tải `0`, độ lệch L1 `25.698630` và cùng ghi `297.969589` khi quy về bộ trọng số gốc — dù có 19 và 10 cặp phân công thay đổi; không thể so sánh trực tiếp tổng điểm dưới các bộ trọng số khác nhau, và đổi trọng số mềm không bao giờ sửa được tính vô nghiệm của ràng buộc cứng.',
        'Nhân đôi trọng số Deviation làm giảm số ca lệch cơ sở từ 150 xuống 100.',
        'Nhóm đã thay thế trọng số gốc bằng cấu hình nhân đôi Location để nộp báo cáo cuối cùng.'
      ],
      correct: 1,
      explanation: 'Kết quả trong `tuning.json` và Bảng 3.1 của báo cáo khẳng định: cả 3 cấu hình đều đạt đúng cùng một bộ chỉ số thô `(peak=10, location=150, fatigue=0, deviation=25.698630)` nhưng trên các bản phân công khác nhau (chứng tỏ có đa nghiệm tối ưu). Tổng điểm `569.47` hay `324.44` lớn hơn chỉ đơn thuần vì hệ số nhân trong hàm mục tiêu đã bị nhân đôi — không được đem so sánh trực tiếp với `297.97`. Cuối cùng, nhóm giữ nguyên bộ trọng số chuẩn từ `seed` cho bản nộp chính thức.'
    },
    {
      id: 'asg-16',
      module: 'm2',
      difficulty: 'Cơ bản',
      source: 'm2_ilp/counterexample.py',
      question: 'Phản ví dụ mô hình sai (`overlap_counterexample`) trong Module 2 xây dựng kịch bản gì và chứng minh bài học mô hình hóa cốt lõi nào?',
      options: [
        'Bỏ ràng buộc sức chứa trên 73 cán bộ để chứng minh mọi biến $x_{ij}$ đều bằng 0.',
        'Dùng 1 cán bộ `CB1` và 2 ca thi trùng giờ `s1, s2` (cùng ngày 01/06, 07:00–09:30, $C=1$) nhưng bỏ bất đẳng thức không trùng ca $x_{\\text{CB1}, s_1} + x_{\\text{CB1}, s_2} \\le 1$; CBC báo `Optimal` với $x_{\\text{CB1}, s_1} = x_{\\text{CB1}, s_2} = 1$, chứng minh trạng thái `Optimal` của một mô hình thiếu luật KHÔNG đồng nghĩa với lịch hợp lệ.',
        'Đặt sai trọng số mềm thành số âm khiến hàm mục tiêu không bị chặn dưới (Unbounded).',
        'Đặt tải đỉnh $t = 9$ trên toàn bộ 66 ca để chứng minh mô hình bị Infeasible.'
      ],
      correct: 1,
      explanation: 'Hàm `overlap_counterexample()` chứng minh rất trực quan: khi bỏ bất đẳng thức không trùng ca, ràng buộc sức chứa ép $x_{s_1} = x_{s_2} = 1$, CBC vẫn báo `Optimal Solution Found` bình thường, nhưng hàm kiểm định độc lập `verify_assignment()` bắt ngay vi phạm `overlap`. Chỉ cần khôi phục $x_{\\text{CB1}, s_1} + x_{\\text{CB1}, s_2} \\le 1$, bài toán lập tức trở về đúng bản chất `Infeasible`.'
    },

    /* ==================== MODULE 3: AUTOMATA & REGULAR->ILP (6) ==================== */
    {
      id: 'asg-17',
      module: 'm3',
      difficulty: 'Trung bình',
      source: 'm3_automata/presence.py · encoding_model.md',
      question: 'Trong dữ liệu thực tế có 161 lượt người-ngày làm việc ở nhiều buổi khác nhau (ví dụ cả Sáng lẫn Chiều — token `MA`). Khi sử dụng mô hình mở rộng 8 token trong `m3_automata/presence.py`, ngày `MA` được chiếu sang **Phép chiếu Thời gian** và **Phép chiếu Cân bằng Sáng–Chiều** lần lượt thành hai ký tự nào?',
      options: [
        'Thời gian: `M` (nghĩa là ngày có làm việc không có ca tối); Cân bằng: `-` (nghĩa là hiệu số buổi $m_d - a_d = 1 - 1 = 0$, trung tính về độ lệch chứ KHÔNG phải ngày nghỉ!).',
        'Thời gian: `-` (nghỉ); Cân bằng: `M` (tăng hiệu lên +1).',
        'Cả hai phép chiếu đều dùng chung ký tự `M` để đơn giản hóa.',
        'Ngày `MA` bị cắt thành hai ngày nhân tạo liên tiếp gồm một ngày `M` và một ngày `A`.'
      ],
      correct: 0,
      explanation: 'Hàm `encode_periods()` trong `m3_automata/presence.py` tính tách biệt hai phép chiếu cho cùng một ngày lịch thật (không bao giờ tách thành 2 ngày nhân tạo vì sẽ làm hỏng cửa sổ 7 ngày và đếm sai ngày liên tiếp!): tập `{M, A}` khác rỗng và không chứa `N` nên phép chiếu thời gian là `M` (ngày làm không trực tối); còn độ lệch Sáng–Chiều là $1 - 1 = 0$ nên phép chiếu cân bằng là `-` (bước giữ nguyên bộ đếm).'
    },
    {
      id: 'asg-18',
      module: 'm3',
      difficulty: 'Cơ bản',
      source: 'm3_automata/rules.py · night_rest_dfa()',
      question: 'Xét DFA `night_rest` (3 trạng thái: `ready`, `rest`, `trap`, trạng thái đầu và trạng thái chấp nhận duy nhất là `ready`). Điều gì xảy ra nếu chuỗi lịch của một cán bộ kết thúc bằng ca tối (ví dụ `MM-N`)?',
      options: [
        'Được chấp nhận vì trong suốt khung lịch chưa có ngày làm việc nào ngay sau chữ `N`.',
        'Bị **từ chối** vì sau khi đọc ký tự `N` cuối cùng, máy dừng tại trạng thái `rest` không nằm trong tập trạng thái chấp nhận `("ready",)` (thiếu ngày nghỉ bù bắt buộc kế tiếp trong khung lịch).',
        'Máy rơi vào trạng thái `trap` ngay khi đọc chữ `N` đầu tiên.',
        'Chỉ bị từ chối nếu trước chữ `N` là hai chữ `M` liên tiếp.'
      ],
      correct: 1,
      explanation: 'Trong `m3_automata/rules.py`, `night_rest_dfa()` định nghĩa `accepting = ("ready",)`. Khi đọc `N`, máy chuyển từ `ready` sang `rest` (trạng thái "đang nợ một ngày nghỉ") và chỉ quay lại `ready` khi gặp `-`. Do đó một ca tối rơi vào ngày cuối cùng khiến máy kết thúc ở `rest` → bị từ chối! Chính hành vi này cũng được kiểm thử ở kịch bản `Terminal-Night Upload` trong Module 5.'
    },
    {
      id: 'asg-19',
      module: 'm3',
      difficulty: 'Trung bình',
      source: 'm3_automata/product.py · minimization.py',
      question: 'Khi giao 3 DFA quy tắc thời gian (`4`, `3`, và `128` trạng thái), và khi giao thêm DFA `bounded_balance` (`6` trạng thái), chuỗi thu gọn **(Tích Đề-các → Khả đạt BFS → Tối tiểu Moore)** nào sau đây khớp chính xác với kết quả repo, và cách repo chứng minh tính tối tiểu là gì?',
      options: [
        '3 luật: `1.536 → 404 → 20` trạng thái; 4 luật: `9.216 → 2.163 → 96` trạng thái. Tính tối tiểu được chứng minh theo Myhill–Nerode bằng cách xác nhận mọi trạng thái đều khả đạt và tìm được đúng 1 hậu tố phân biệt (distinguishing suffix) cho mọi cặp trạng thái phân biệt.',
        '3 luật: `128 → 64 → 12` trạng thái; 4 luật: `768 → 120 → 48` trạng thái. Tính tối tiểu chỉ kiểm tra bằng thử 100 chuỗi ngẫu nhiên.',
        '3 luật: `1.536 → 1.536 → 404` trạng thái; 4 luật: `9.216 → 9.216 → 2.163` trạng thái.',
        '3 luật: `404 → 20 → 6` trạng thái; 4 luật: `2.163 → 96 → 20` trạng thái.'
      ],
      correct: 0,
      explanation: 'Các con số trong Bảng 4.2 của báo cáo và `minimization.json`: tích 3 luật thời gian có kích thước Đề-các $4 \\times 3 \\times 128 = 1.536$, chỉ có **404** bộ khả đạt từ trạng thái đầu, và tinh chỉnh Moore thu gọn xuống còn **20** trạng thái tối tiểu (giảm hơn 76 lần!). Thêm `bounded_balance` (6 trạng thái) cho $1.536 \\times 6 = 9.216 \\to 2.163 \\to \\mathbf{96}$. Hàm `minimality_certificate()` dùng BFS ngược tạo chứng chỉ hậu tố phân biệt cho từng cặp trạng thái trong $\\binom{|Q|}{2}$ cặp.'
    },
    {
      id: 'asg-20',
      module: 'm3',
      difficulty: 'Khó',
      source: 'm3_automata/fairness_proof.md',
      question: 'Trong chứng minh ngôn ngữ cân bằng chính xác $L = \\{w \\in \\Sigma^* : \\#M(w) = \\#A(w)\\}$ không chính quy trên độ dài tùy ý, bước nào đóng vai trò then chốt, và sự khác biệt giữa độ dài tùy ý với khung lịch hữu hạn $D = 27$ là gì?',
      options: [
        'Lấy hợp $L \\cup M^*A^*$ rồi bơm $i = 1$; trên khung hữu hạn $D = 27$ ngôn ngữ này vẫn không chính quy và không thể viết được trong ILP.',
        'Giao $L$ với ngôn ngữ chính quy $R = M^*A^*$ thu được $K = \\{M^n A^n\\}$, chọn $s = M^p A^p$ và bơm xuống $i = 0$ để phá vỡ đẳng thức số chữ $M$ và $A$. Trên khung hữu hạn cố định $D = 27$, tập lịch hợp lệ là hữu hạn (nên về mặt hình thức vẫn chính quy) và trong ILP hữu hạn ta biểu diễn cân bằng chính xác gọn bằng phương trình $\\sum_d z_{id, M} = \\sum_d z_{id, A}$.',
        'Chọn chuỗi `MMMAAA` vì nó bị DFA `bounded_balance` từ chối, từ đó suy ra ngay $L$ không chính quy.',
        'Chỉ cần thử tất cả chuỗi có độ dài tối đa 10 bằng máy tính là đủ chứng minh $L$ không chính quy.'
      ],
      correct: 1,
      explanation: 'Theo `fairness_proof.md`: chứng minh chuẩn sử dụng tính đóng dưới phép giao của ngôn ngữ chính quy ($K = L \\cap M^*A^* = \\{M^n A^n\\}$), sau đó áp dụng Bổ đề Bơm với $s = M^p A^p$: mọi đoạn bơm $y$ trong $p$ ký tự đầu đều chỉ chứa $M$ ($y = M^r, r \\ge 1$), nên bơm $i=0$ ra $M^{p-r} A^p \\notin K$ (mâu thuẫn!). Điều tinh tế là định lý này áp dụng cho *độ dài tùy ý* với một DFA hữu hạn cố định; còn khi chân trời hữu hạn $D = 27$, ILP giải quyết cân bằng chính xác chỉ bằng một ràng buộc tuyến tính.'
    },
    {
      id: 'asg-21',
      module: 'm3',
      difficulty: 'Khó',
      source: 'm3_automata/regular.py · regular_constraint.md',
      question: 'Khi mã hóa ràng buộc Regular (DFA 20 trạng thái) thành bài toán luồng phân tầng trên đồ thị $D$ lớp trong ILP (`add_regular_constraint`), tại sao các biến luồng cung $f_{ie}$ chỉ cần khai báo là **biến liên tục** $f_{ie} \\in [0, 1]$ thay vì biến nhị phân?',
      options: [
        'Vì mọi bài toán ILP đều có thể đổi hết biến nhị phân sang biến liên tục mà không làm sai nghiệm.',
        'Vì các nhãn ký tự theo ngày $u_{id, s}$ đã là nhị phân (mỗi ngày chọn đúng 1 ký tự bằng 1) và DFA là **đơn định (deterministic)**: xuất phát từ 1 đơn vị luồng tại duy nhất nút $(0, q_0)$, tại mỗi tầng chỉ có đúng 1 cung mang ký tự được chọn đi ra, nên theo quy nạp toán học toàn bộ đơn vị luồng bị ép đi dọc một đường duy nhất với giá trị $0$ hoặc $1$.',
        'Vì hàm `layered_graph()` đã xóa hết các cung nên chỉ còn 1 cung duy nhất trên cả đồ thị.',
        'Vì CBC sẽ tự động làm tròn mọi biến liên tục về 0 hoặc 1 sau khi tối ưu.'
      ],
      correct: 1,
      explanation: 'Đây là tính chất toán học rất đẹp của mô hình luồng phân tầng cho DFA đơn định (trình bày kỹ trong `regular_constraint.md`): quy nạp theo từng ngày $d = 0, 1, \\dots, D$ cho thấy tại tầng $d$ luồng tập trung bằng 1 ở duy nhất một trạng thái $q_d$; do chỉ có đúng một nhãn $s^*$ thỏa $u_{id, s^*} = 1$ và từ $q_d$ có đúng một cung mang nhãn $s^*$ đi tới $\\delta(q_d, s^*)$, bảo toàn luồng ép cung đó nhận giá trị đúng 1 và mọi cung khác nhận 0! (Nhưng lưu ý: nếu $u_{id, s}$ bị nới lỏng thành phân số thì tính chất này không còn đúng.)'
    },
    {
      id: 'asg-22',
      module: 'm3',
      difficulty: 'Trung bình',
      source: 'm3_automata/diagnostics.py · report Section 4.3',
      question: 'Trên dữ liệu thực đầy đủ (`seed = 687995084`), bài toán Temporal ILP (M2 + 3 luật DFA thời gian) cho kết quả gì và chứng chỉ độc lập `capacity_certificate()` giải thích nguyên nhân ra sao?',
      options: [
        'Đạt `Optimal` với tải đỉnh 10 và phạt mềm tăng nhẹ từ 297.97 lên 312.50.',
        'Đạt `Optimal` nhưng tải đỉnh bắt buộc phải tăng từ 10 lên 12 ca.',
        '**`INFEASIBLE` (Vô nghiệm):** Trong hai ngày 22/05–23/05, ca tối 22/05 cần 2 người (chỉ 2 người rảnh, gồm `CB002`) và ca chiều 23/05 cần 6 người (chỉ 6 người rảnh, lại gồm `CB002`). Luật nghỉ sau ca tối `night_rest` cấm `CB002` làm cả hai ngày, khiến cung cực đại chỉ đạt **7 lượt < 8 lượt cầu** (thiếu 1 lượt).',
        '`INFEASIBLE` do lỗi hết thời gian 120 giây của CBC chứ chưa chứng minh được là vô nghiệm.'
      ],
      correct: 2,
      explanation: 'Nhóm không chỉ dựa vào thông báo `INFEASIBLE` của CBC mà còn viết thuật toán chứng minh độc lập trong `m3_automata/diagnostics.py` (`capacity_certificate()`): tính cực đại số ca mỗi cán bộ có thể đóng góp dọc theo mọi đường đi chấp nhận của DFA trong từng cửa sổ ngày liên tiếp, rồi cộng lại trên 73 người. Tại cửa sổ `2026-05-22` đến `2026-05-23`, tổng chặn trên toàn đội là **7** trong khi tổng nhu cầu là **8** ($2 + 6$), chứng minh tuyệt đối bài toán vô nghiệm dưới giả định Observed-Day Proxy + luật `night_rest`.'
    },

    /* ==================== MODULE 4: DYNAMICS (5) ==================== */
    {
      id: 'asg-23',
      module: 'm4',
      difficulty: 'Cơ bản',
      source: 'm4_dynamics/workload.py · threshold.py',
      question: 'Trong Module 4 (Direction B), giả sử trong một khối tuần 7 ngày, một cán bộ coi **2 ca trong cùng ngày thứ Hai**, 1 ca vào thứ Tư và không có ca nào vào 5 ngày còn lại. Giá trị tải tuần $L_{i,n}$ và số ngày nghỉ $R_{i,n}$ của cán bộ đó bằng bao nhiêu?',
      options: [
        '$L_{i,n} = 2$ và $R_{i,n} = 5$ (gộp 2 ca ngày thứ Hai thành 1).',
        '$L_{i,n} = 3$ và $R_{i,n} = 5$ (vì mỗi ca thi đều cộng 1 vào tải $L_{i,n}$, còn ngày nghỉ $R_{i,n}$ đếm số ngày lịch có 0 ca — 2 ca cùng ngày chỉ tiêu tốn 1 ngày làm việc!).',
        '$L_{i,n} = 3$ và $R_{i,n} = 4$ (vì $7 - 3 = 4$).',
        '$L_{i,n} = 2$ và $R_{i,n} = 4$.'
      ],
      correct: 1,
      explanation: 'Đây là quy ước rất quan trọng được nhắc lại ở cả `DECISIONS.md` tuần 12 lẫn `m4_dynamics/threshold.py`: làm hai ca trong cùng một ngày tăng tổng tải $L_{i,n}$ thêm **2**, nhưng chỉ chiếm **1 ngày làm việc** (nên biến nhị phân `worked_{i,j}` chỉ bằng 1 một lần cho ngày đó, và $R_{i,n} = d - \\sum \\text{worked} = 7 - 2 = 5$ ngày nghỉ!). Nếu nhầm $R = 7 - L$ sẽ làm sai hoàn toàn điểm mệt mỏi trên những ngày có nhiều ca.'
    },
    {
      id: 'asg-24',
      module: 'm4',
      difficulty: 'Trung bình',
      source: 'm4_dynamics/fatigue.py · report Section 5.1',
      question: 'Trong mô hình mệt mỏi $F_{i, n+1} = a F_{i,n} + b L_{i,n} - r R_{i,n}$, tại sao nhóm cố định $a = 0.5, r = 0.1$ rồi tính $b \\approx 0.713687$, và Khối 4 chỉ có $d = 6$ ngày lịch được cập nhật bằng công thức nào?',
      options: [
        'Hồi quy tuyến tính 3 tham số $(a, b, r)$ từ cột "Độ mệt mỏi" trong file Excel; Khối 4 vẫn nhân thẳng với $a = 0.5$ như tuần 7 ngày.',
        'Vì file Excel không có dữ liệu đo mệt mỏi nên không nhận dạng đồng thời được $(a, b, r)$: nhóm cố định $a = 0.5, r = 0.1$ và đặt điểm cân bằng chung bằng $\\bar{L} = 2.542872$ để giải ra $b = ((1-a)\\bar{L} + r\\bar{R})/\\bar{L} \\approx 0.713687$. Với khối thiếu $d$ ngày, dùng hệ số lưu giữ phân đoạn $q = a^{d/7}$ và quy đổi cường độ tuần: $F_{i,n+1} = q F_{i,n} + \\frac{7(1-q)}{d(1-a)}(bL_{i,n} - rR_{i,n})$.',
        'Đặt $b = 1$ mặc định rồi suy ngược ra $a = 0.5$; Khối 4 bị loại bỏ khỏi mô phỏng vì không đủ 7 ngày.',
        'Nhân thêm hệ số $7/6$ trực tiếp vào $a$ cho Khối 4.'
      ],
      correct: 1,
      explanation: 'Hàm `calibrate()` và `FatigueModel.step()` trong `m4_dynamics/fatigue.py` giải quyết cả hai vấn đề rất chặt chẽ: (1) minh bạch giả định $a=0.5, r=0.1$ và cố định thang đo điểm số bằng điều kiện $F^* = \\bar{L}$, cho $b \\approx 0.713687$; (2) với khối $d$ ngày, đặt $q = a^{d/7}$ và $F_{i,n+1} = q F_{i,n} + (1 - q) F^*_{\\text{khối}}$ (với tải/nghỉ quy đổi $7/d$), bảo đảm nếu chia nhỏ một khoảng tốc độ đều thành nhiều đoạn thì kết quả cuối vẫn đồng nhất 100%.'
    },
    {
      id: 'asg-25',
      module: 'm4',
      difficulty: 'Trung bình',
      source: 'm4_dynamics/equilibrium.py · experiments.py',
      question: 'Xét hệ vector mệt mỏi 73 chiều dưới đầu vào tuần chung $(\\bar{L}, \\bar{R})$ với $a = 0.5$. Ma trận Jacobian của hệ là gì, và sau **mỗi tuần mô phỏng**, biên độ (Spread) và phương sai quần thể (Variance) thay đổi theo quy luật nào?',
      options: [
        'Jacobian là $aI_{73}$ (bán kính phổ $\\rho = |a| = 0.5 < 1$, ổn định tiệm cận toàn cục); mỗi tuần **biên độ giảm còn $1/2$** (nhân $a$) và **phương sai quần thể giảm còn $1/4$** (nhân $a^2$).',
        'Jacobian là $bI_{73}$; mỗi tuần cả biên độ lẫn phương sai đều giảm một nửa.',
        'Jacobian là ma trận Markov có trị riêng lớn nhất bằng 1; phương sai không đổi theo thời gian.',
        'Jacobian là $(1-a)I_{73}$; mỗi tuần phương sai giảm đi 2 lần.'
      ],
      correct: 0,
      explanation: 'Từ $F_i(n) - F^* = a^n (F_i(0) - F^*)$, ma trận đạo hàm riêng $\\partial \\mathbf{F}_{n+1} / \\partial \\mathbf{F}_n = a I_{73}$. Khi tất cả cùng hướng về một điểm cân bằng $F^*$, khoảng cách giữa hai người bất kỳ $F_i(n) - F_j(n) = a^n (F_i(0) - F_j(0))$ co theo hệ số $a = 0.5$, còn phương sai chứa bình phương độ lệch nên co theo hệ số $a^2 = 0.25$ (tức giảm 4 lần mỗi tuần — điều này thậm chí được kiểm thử tự động trong cả `experiments.py` lẫn `app/check_app.py`!).'
    },
    {
      id: 'asg-26',
      module: 'm4',
      difficulty: 'Trung bình',
      source: 'm4_dynamics/experiments.py · report Section 5.2',
      question: 'Trong 3 kịch bản mô phỏng 40 tuần của Module 4, kết quả biên độ giới hạn (equilibrium spread) ở kịch bản **`equal_load_observed_rest`** (mọi cán bộ làm cùng số ca tuần $\\bar{L}$, nhưng giữ nguyên tốc độ ngày nghỉ riêng $R_i$) bằng `0.414815 > 0`. Điều này rút ra kết luận gì về tính công bằng?',
      options: [
        'Mô hình bị lỗi số học nên không hội tụ được ở kịch bản thứ 3.',
        'Chia đều tổng số ca coi thi ($\\bar{L}$ như nhau) **vẫn chưa đủ** để đạt cân bằng mệt mỏi giống nhau: nếu lịch nghỉ $R_i$ phân bố khác nhau (ví dụ người bị rải ca lắt nhắt nhiều ngày còn người gom ca vào ít ngày để có nhiều ngày nghỉ trọn vẹn), hệ vẫn duy trì một khoảng cách mệt mỏi dài hạn dương!',
        'Kịch bản thứ 3 có hệ số $a > 1$ nên phân kỳ.',
        'Ngày nghỉ không ảnh hưởng gì đến điểm cân bằng $F_i^*$.'
      ],
      correct: 1,
      explanation: 'Công thức điểm cân bằng cá nhân là $F_i^* = (b L_i - r R_i)/(1 - a)$. Ngay cả khi mọi người có cùng $L_i = \\bar{L}$, chỉ cần $R_i$ khác nhau giữa các cán bộ thì $F_i^*$ vẫn khác nhau! Chỉ khi cả tổng đầu vào ròng $c_i = b L_i - r R_i$ bằng nhau ở mọi người (như kịch bản `equal_inputs`), biên độ giới hạn mới hội tụ về đúng `0`.'
    },
    {
      id: 'asg-27',
      module: 'm4',
      difficulty: 'Khó',
      source: 'm4_dynamics/threshold.py · sensitivity.py',
      question: 'Khi bổ sung ràng buộc ngưỡng mệt mỏi mềm $H = 2 F^* \\approx 5.085743$ với trọng số `1.45` vào bài toán ILP đã khóa đỉnh M2 ($t \\le 10$), kết quả thu được trên 292 lượt người-tuần là gì, và nếu một người đang ở cân bằng bị thêm 1 ca vào ngày đã đi làm ở Tuần 1 (Duty Pulse) thì độ lệch mệt mỏi tiến triển ra sao?',
      options: [
        'Tải đỉnh phải tăng lên 11 để giảm tổng vượt về 0; độ lệch xung giữ nguyên mãi mãi bằng $b$.',
        'Tải đỉnh giữ nguyên **10** và phạt gốc M2 giữ nguyên **`297.969589`**, nhưng số lượt vượt ngưỡng $H$ giảm từ **14 xuống 9** và tổng phần vượt giảm từ **`6.260163` xuống `4.727946`** (so với `17.286353` ở lịch gốc). Ở thí nghiệm xung +1 ca, Tuần 1 tăng thêm $+b = 0.713687$ rồi giảm theo cấp số nhân $b a^{n-1}$ (`0.356844` ở Tuần 2, `0.178422` ở Tuần 3…).',
        'Phạt gốc M2 tăng lên 400 để đổi lấy việc giảm 1 lượt vượt ngưỡng; xung +1 ca giảm tuyến tính mỗi tuần trừ đi $r = 0.1$.',
        'Tổng phần vượt giảm từ 17.29 xuống 6.26 ở M2 và không thể giảm thêm ở M4.'
      ],
      correct: 1,
      explanation: 'Bảng so sánh Mục 5.3 của báo cáo cho thấy kết quả rất đẹp: Observed có 19 lượt vượt (tổng `17.286353`), M2 tham chiếu có 14 lượt vượt (tổng `6.260163`), còn M4 Threshold giữ nguyên hoàn toàn đỉnh 10 và phạt M2 `297.969589` nhưng giảm xuống còn **9 lượt vượt** (tổng **`4.727946`**) nhờ dịch chuyển thời điểm các ca trong tập đa nghiệm tối ưu của M2. Với xung +1 ca ở Tuần 1 trên ngày đã làm việc, $R$ không đổi nên sai lệch nhảy $+b$ và suy giảm đúng theo $b a^{n-1}$ (`duty_pulse()`).'
    },

    /* ==================== MODULE 5: STREAMLIT WEB APP (3) ==================== */
    {
      id: 'asg-28',
      module: 'm5',
      difficulty: 'Cơ bản',
      source: 'app/analysis_models.py · report Table 6.1',
      question: 'Khi chạy ứng dụng Streamlit trên 4 tuần của bộ dữ liệu gốc (`seed = 687995084`, mỗi tuần rút tối đa 4 ca mẫu), tại sao kết quả của **tuần bắt đầu 18 May** lại là minh họa tiêu biểu cho lý do giao diện phải hiển thị song song kết quả M2 và kết luận kiểm toán M3?',
      options: [
        'Vì tuần 18 May bị UNSAT ngay từ Module 1 nên không thể giải được M2.',
        'Vì cả 4 mẫu tuần đều vượt qua kiểm tra SAT của M1, riêng mẫu tuần 18 May đạt đỉnh tối ưu 3 ca (phạt `13.840000`) theo luật M2 nhưng lại bị kiểm toán DFA thời gian M3 đánh dấu **Rejected** (trong khi 3 tuần còn lại 25 May, 1 June, 8 June đều được DFA chấp nhận).',
        'Vì tuần 18 May có tới 301 ca thi nên vượt giới hạn 100 ca tương tác.',
        'Vì tuần 18 May không có ngày nghỉ nào.'
      ],
      correct: 1,
      explanation: 'Bảng 6.1 của báo cáo ghi rõ: cả 4 tuần đều SAT ở M1; ba tuần 25 May (đỉnh 3, phạt `19.503333`), 1 June (đỉnh 1, phạt `14.856364`), 8 June (đỉnh 2, phạt `7.020000`) đều `Accepted`, duy nhất tuần **18 May** (đỉnh 3, phạt `13.840000`) có lịch tối ưu M2 bị `Rejected` dưới kiểm toán 3 DFA thời gian — chứng minh trực quan rằng tối ưu M2 không tự động thỏa mãn các luật trình tự ngày của M3.'
    },
    {
      id: 'asg-29',
      module: 'm5',
      difficulty: 'Trung bình',
      source: 'app/analysis_models.py · app/check_app.py',
      question: 'Trong ứng dụng Streamlit, khi người dùng tải lên workbook kiểm thử `Terminal-Night` (có 1 ca tối bắt buộc vào đúng ngày cuối cùng của khung tuần) và bật tùy chọn **Temporal Enforcement (ép luật DFA)**, ứng dụng xử lý thế nào?',
      options: [
        'Tự động xóa bỏ ca tối ngày cuối cùng để tạo ra lịch khả thi.',
        'Treo ứng dụng và ném lỗi màn hình đỏ vì bài toán vô nghiệm.',
        'Bộ giải có ràng buộc DFA trả về `INFEASIBLE` (vì `night_rest` kết thúc ở trạng thái `rest`), và giao diện **giữ lại lịch tham chiếu gắn nhãn rõ là `M2`** cùng bảng báo lỗi kiểm toán DFA thay vì âm thầm nới lỏng luật hay xuất lịch trống.',
        'Chuyển ca tối thành ca chiều để đánh lừa DFA `night_rest`.'
      ],
      correct: 2,
      explanation: 'Trong `app/analysis_models.py` (dòng 88–99) và `DECISIONS.md` tuần 14: biến `result["schedule_label"]` khởi tạo là `"M2"`, và chỉ đổi thành `"M2 + M3"` và ghi đè `pairs` khi `constrained["status"] == "OPTIMAL"`. Khi Temporal Enforcement vô nghiệm hoặc quá giờ (như ca `terminal-night`), ứng dụng giữ nguyên lịch tham chiếu M2 được dán nhãn minh bạch kèm kết quả kiểm toán chỉ rõ vi phạm.'
    },
    {
      id: 'asg-30',
      module: 'm5',
      difficulty: 'Trung bình',
      source: 'app/fatigue_panel.py · app/course_reference.json · DECISIONS.md (week-14)',
      question: 'Để tránh người dùng hiểu nhầm hoặc đọc nhầm số liệu trong Tab `Fatigue and fairness` của ứng dụng Streamlit, hai cơ chế bảo vệ dữ liệu nào đã được cài đặt?',
      options: [
        'Gộp biểu đồ quan sát và 40 tuần phóng chiếu vào chung một trục ngang để nhìn cho dài, và luôn luôn hiện số liệu `course_reference.json` cho mọi file Excel người dùng tải lên.',
        '(1) **Tách riêng hai trục biểu đồ** giữa khối lịch quan sát thực tế và phóng chiếu 40 tuần giả lập đầu vào chung; và (2) **chỉ hiển thị hai quỹ đạo tối ưu toàn khóa** nạp từ `course_reference.json` khi mã băm **SHA-256 của tệp workbook** và **`seed`** trùng khớp chính xác với bản đã tiền tính toán.',
        'Chỉ cho phép dùng tệp Excel mặc định và khóa hoàn toàn chức năng tải file lên.',
        'Giải lại toàn bộ ILP ngưỡng mệt mỏi M4 trực tiếp mỗi khi người dùng di chuột trên biểu đồ.'
      ],
      correct: 1,
      explanation: 'Theo `DECISIONS.md` tuần 14 và `app/course_reference.json`: (1) việc tách hai trục giúp phân định rạch ròi giữa dữ liệu thực tế của kỳ thi và kịch bản lý thuyết 40 tuần đầu vào chung; (2) tệp `course_reference.json` lưu sẵn trường `"digest"` (SHA-256 của bảng Excel gốc) và `"seed": 687995084`, nhờ đó nếu người dùng upload một workbook khác, app lập tức ẩn quỹ đạo toàn khóa cũ để bảo vệ tuyệt đối tính nhất quán số liệu.'
    }
  ];

  global.AssignmentQuizData = {
    MODULE_LABELS,
    QUESTIONS
  };
})(typeof window !== 'undefined' ? window : globalThis);
