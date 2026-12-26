/* ==========================================================================
   Math Modelling Visual Studio — CO2011 HK261 Assignment (IAP) Study Data
   Repository: gkhanh-727/CO2011-261-CC-2353284 (Team Seed: 687995084)
   Complete, full-prose Vietnamese study guide covering end-to-end pipeline,
   Modules 1..5, mathematical formulations, design decisions, and worked examples.
   Zero-build, 100% file:// safe IIFE exposing window.AssignmentData.
   ========================================================================== */
(function (global) {
  'use strict';

  const META = {
    repoName: 'CO2011-261-CC-2353284',
    repoUrl: 'https://github.com/gkhanh-727/CO2011-261-CC-2353284',
    seed: 687995084,
    softWeights: [1.81, 1.45, 1.03],
    reproCmd: 'python -X utf8 run_all.py --seed 687995084',
    appCmd: 'python -m streamlit run app/app.py',
    stats: {
      cbctRows: 716,
      invigilators: 73,
      sessions: 66,
      examDates: 23,
      calendarDays: 27,
      horizonStart: '2026-05-18',
      horizonEnd: '2026-06-13',
      campuses: 2,
      durationMin: 150,
      capMin: 1,
      capMax: 32,
      overlapPairs: 12,
      busyPairs: 3092,
      mixedPersonDays: 161,
      restPersonDays: 1530
    }
  };

  /* Interactive Pipeline Stage Metadata (for Overview SVG Diagram) */
  const PIPELINE_STAGES = [
    {
      id: 'data',
      short: '0. Dữ liệu & Seed',
      badge: 'Đầu vào Tái lập',
      color: '#38bdf8',
      targetSubtab: 'overview',
      files: ['data/Dataset_Anonymized_Invigilator_Assignment_Problem.xlsx', 'data/seed.txt', 'tools/make_seed.py', 'run_all.py'],
      inputs: 'Bảng Excel lịch coi thi đã ẩn danh của Trường và chuỗi định danh nhóm chuẩn `CO2011-261-CC-2353284`.',
      mechanism: 'Hàm băm mật mã `blake2b(digest_size=8)` tính hạt giống cố định `687995084` và bộ 3 trọng số phạt mềm `(1.81, 1.45, 1.03)`. Khâu tiền xử lý lọc riêng dòng `*_CBCT`, kiểm chứng ánh xạ cơ sở `LTK_/DiAn_`, loại dòng trùng và nhóm theo cặp `(MS Ca thi, Cơ sở)`.',
      outputs: '716 lượt phân công chuẩn, 73 cán bộ, 66 ca thi (150 phút/ca), 23 ngày thi trên khung 27 ngày lịch, 12 cặp trùng giờ và 3.092 cặp bận (Observed-Day Proxy).',
      keyResult: 'Tái lập chính xác từng byte cho toàn bộ 4 module chỉ với một lệnh `run_all.py`.'
    },
    {
      id: 'm1',
      short: '1. M1: Logic & SAT',
      badge: 'Tính Khả thi & UNSAT Core',
      color: '#a78bfa',
      targetSubtab: 'm1',
      files: ['m1_logic/data.py', 'm1_logic/rules.py', 'm1_logic/cnf.py', 'm1_logic/solver.py', 'm1_logic/main.py'],
      inputs: 'Dữ liệu đã làm sạch và lát cắt 4 ca thi rút ngẫu nhiên có kiểm soát từ `random.Random(687995084)` (15 cán bộ, tổng nhu cầu 15).',
      mechanism: 'Biểu diễn 3 luật cứng (sức chứa đúng $C_j$, không trùng ca, khả dụng `Busy`) bằng Logic bậc nhất (FOL), chuyển sang CNF nhờ bộ đếm tuần tự Sinz (2005), giải bằng PySAT Glucose3 (`g3`), rồi gây nhiễu chặn thêm 7 người ở ca `S1` để rút trích lõi UNSAT ngữ nghĩa tối tiểu theo tập con.',
      outputs: '`toy.cnf`, `real_slice.cnf`, `real_slice_unsat.cnf`, `minimal_unsat_core.txt`, `logic_to_lp.txt`, `results.json`.',
      keyResult: 'Toy SAT (2 biến, 3 mệnh đề); Real slice SAT (704 biến, 1.334 mệnh đề); Added-Busy UNSAT với lõi tối tiểu đúng 16 nguồn ngữ nghĩa (57 mệnh đề).'
    },
    {
      id: 'm2',
      short: '2. M2: ILP (CBC)',
      badge: 'Tối ưu Từ điển 2 Vòng',
      color: '#10b981',
      targetSubtab: 'm2',
      files: ['m2_ilp/data.py', 'm2_ilp/variables.py', 'm2_ilp/constraints.py', 'm2_ilp/objective.py', 'm2_ilp/soft.py', 'm2_ilp/solver.py', 'm2_ilp/tuning.py', 'm2_ilp/counterexample.py'],
      inputs: 'Toàn bộ 73 cán bộ × 66 ca thi, kế thừa 100% luật cứng từ M1, cộng nguyện vọng cơ sở tổng hợp (22 CS1, 26 CS2, 25 balanced) và trọng số `(1.81, 1.45, 1.03)`.',
      mechanism: 'Vòng 1 cực tiểu hóa tải đỉnh $t$ (`Min-Max`). Vòng 2 khóa cứng $t \\le t^* = 10$ rồi cực tiểu hóa tổng phạt mềm (lệch cơ sở + quá tải + độ lệch L1 kèm bất đẳng thức siết nguyên) bằng solver CBC (`threads=1, gap=0`). Kiểm tra độ nhạy trọng số và phản ví dụ bỏ luật trùng ca.',
      outputs: '`hard_model.lp`, `model.lp`, `optimized_assignment.json`, `tuning.json`, `performance.json`, `wrong_model_counterexample.json`.',
      keyResult: 'Đỉnh tải giảm `16 → 10` (chạm cận dưới $\\lceil 716/73\\rceil = 10$, giảm 37.5%), tổng phạt giảm `627.74 → 297.97`, phương sai giảm `5.47 → 0.68` trong ~0.90s.'
    },
    {
      id: 'm3',
      short: '3. M3: Automata',
      badge: 'Luật Chuỗi & Regular→ILP',
      color: '#f59e0b',
      targetSubtab: 'm3',
      files: ['m3_automata/data.py', 'm3_automata/rules.py', 'm3_automata/product.py', 'm3_automata/minimization.py', 'm3_automata/fairness.py', 'm3_automata/regular.py', 'm3_automata/presence.py', 'm3_automata/balance_ilp.py', 'm3_automata/diagnostics.py'],
      inputs: 'Lịch 27 ngày lịch (18/05–13/06/2026) gồm 161 lượt người-ngày có nhiều buổi hỗn hợp, cùng bộ tham số M2.',
      mechanism: 'Xây 3 DFA thời gian (tối đa 2 ngày liên tiếp, nghỉ sau ca tối, tối đa 4 ngày/cửa sổ 7 ngày) + DFA cân bằng Sáng–Chiều bị chặn ($c=2$). Tích khả đạt & tối tiểu hóa Moore + chứng chỉ Myhill–Nerode. Mở rộng 8 token tập buổi để không mất mát. Trải DFA 20 trạng thái thành luồng phân tầng liên tục trong ILP.',
      outputs: '8 bảng DFA JSON, `minimization.json`, `minimality_certificates.json`, `presence_evaluation.json`, `integration.json`, `fairness_proof.txt`.',
      keyResult: 'Thu gọn `1.536 → 404 → 20` (3 luật) và `9.216 → 2.163 → 96` (4 luật). Temporal ILP chứng minh VÔ NGHIỆM do nút thắt `CB002` ngày 22–23/05 (cầu 8 > cung tối đa 7).'
    },
    {
      id: 'm4',
      short: '4. M4: Dynamics',
      badge: 'Mệt mỏi & Ngưỡng Mềm',
      color: '#f43f5e',
      targetSubtab: 'm4',
      files: ['m4_dynamics/workload.py', 'm4_dynamics/participation.py', 'm4_dynamics/fatigue.py', 'm4_dynamics/equilibrium.py', 'm4_dynamics/experiments.py', 'm4_dynamics/threshold.py', 'm4_dynamics/sensitivity.py'],
      inputs: '4 khối tuần thực tế (7, 7, 7, 6 ngày; tổng 716 ca & 1.530 người-ngày nghỉ) cùng lịch tham chiếu M2 đỉnh 10.',
      mechanism: 'Xây hệ sai phân mệt mỏi tuyến tính Hướng B: $F_{i,n+1} = a F_{i,n} + b L_{i,n} - r R_{i,n}$ với $a=0.5, r=0.1$, hiệu chuẩn $b=0.713687$ sao cho $F^* = \\bar{L} = 2.542872$. Xử lý tuần thiếu $d$ ngày qua $q=a^{d/7}$. Phân tích ổn định Jacobian $aI$, mô phỏng 40 tuần, và tối ưu ILP thêm phạt vượt ngưỡng $H = 2F^* = 5.085743$.',
      outputs: '`trajectory.json`, `steady_experiments.json`, `threshold_schedule.json`, `parameter_study.json`, `duty_pulse.json`, biểu đồ PNG.',
      keyResult: 'Giữ nguyên đỉnh 10 và phạt M2 `297.97`, nhưng giảm lượt người-tuần vượt ngưỡng từ `19 → 14 → 9` và tổng vượt từ `17.29 → 6.26 → 4.73`.'
    },
    {
      id: 'm5',
      short: '5. M5: Web App',
      badge: 'Streamlit Tích hợp',
      color: '#ec4899',
      targetSubtab: 'm5',
      files: ['app/app.py', 'app/schedule_data.py', 'app/analysis_models.py', 'app/analysis_panel.py', 'app/fatigue_data.py', 'app/fatigue_panel.py', 'app/prepare_reference.py', 'app/course_reference.json', 'app/check_app.py'],
      inputs: 'Workbook mặc định hoặc file `.xlsx` người dùng tải lên (≤ 10 MB), tuần phân tích được chọn, tùy chọn bật/tắt ràng buộc DFA và tệp tham chiếu `course_reference.json`.',
      mechanism: 'Chạy trọn vòng lặp tương tác trên mẫu tuần (tối đa 4 ca): M1 SAT → M2 ILP (giới hạn 10s/vòng) → tùy chọn M3 Temporal Enforcement (tự lùi về M2 có gắn nhãn nếu vô nghiệm) → kiểm toán vi phạm DFA & biểu đồ mệt mỏi M4 (tách trục quan sát và trục 40 tuần, xác thực SHA-256 trước khi nạp toàn khóa).',
      outputs: 'Giao diện 3 tab (`Weekly checks`, `Fatigue and fairness`, `Observed sessions`) và 5 kịch bản kiểm thử tự động trong `check_app.py`.',
      keyResult: '4/4 tuần mẫu đều SAT; tuần 18 May bị DFA từ chối khi chỉ giải M2, 3 tuần còn lại đạt; ca `terminal-night` minh họa fallback an toàn.'
    }
  ];

  /* Deep Full-Prose Content for Every Section (NO abbreviations / clipped fragments) */
  const SECTIONS = {
    overview: {
      id: 'overview',
      tabTitle: '🗺 Tổng quan & Luồng Repo',
      eyebrow: 'BỐI CẢNH TỔNG THỂ & KIẾN TRÚC PIPELINE TÁI LẬP',
      title: 'Tổng quan Bài toán Phân công Cán bộ Coi thi (IAP) & Toàn bộ Luồng Hoạt động Repo',
      subtitle: 'Hiểu trọn vẹn vì sao 4 nhánh Toán học (Logic, ILP, Automata, Hệ Động lực) và ứng dụng Streamlit được xâu chuỗi trên cùng một bộ dữ liệu thực tế tại ĐHBK — đúng trọng tâm kiểm tra sở hữu (Ownership Check) ở kỳ thi Cuối kỳ CO2011.',
      cards: [
        {
          id: 'ov-context',
          badge: '1. Đặt vấn đề & Bối cảnh môn học',
          title: 'Bài toán Phân công Cán bộ Coi thi (Invigilator Assignment Problem — IAP) là gì và tại sao không thể xếp lịch thủ công?',
          markdown: `Trong mỗi đợt thi tập trung của một Khoa hoặc Trường đại học, bộ phận giáo vụ phải phân công hàng chục cán bộ coi thi (CBCT) vào hàng chục ca thi diễn ra tại nhiều cơ sở khác nhau trong suốt nhiều tuần lễ. Thoạt nhìn, công việc này giống như việc điền tên vào một bảng phân công sao cho mỗi phòng thi có đủ giám thị. Tuy nhiên, khi đi sâu vào thực tế vận hành — được đặt nền móng trong tài liệu tham khảo chính của môn học (*Hanum, Romliyah & Bakhtiar, 2015*) — đây thực chất là một **bài toán thỏa mãn ràng buộc và tối ưu hóa đa tiêu chí** rất phức tạp:

1. **Tính hợp lệ tuyệt đối (Hard Feasibility):** Mỗi ca thi có yêu cầu chính xác một số lượng giám thị nhất định; một cán bộ không thể "phân thân" để coi hai ca có khung giờ giao nhau; và một cán bộ đang bận không được phép bị xếp lịch. Chỉ cần vi phạm một điều kiện duy nhất trong nhóm này, bản lịch phân công lập tức trở nên bất khả thi ngoài thực tế.
2. **Sự công bằng về khối lượng công việc và nguyện vọng cá nhân (Fairness & Preferences):** Trong số vô vàn phương án phân công hợp lệ, có những phương án dồn tới 16 ca cho một người trong khi người khác chỉ làm 2 ca, hoặc liên tục điều động cán bộ đi ngược cơ sở mong muốn. Ta cần công cụ toán học để tìm phương án **tối ưu** chứ không chỉ là phương án "chấp nhận được".
3. **Tính hợp lý theo trình tự thời gian (Temporal Sequencing):** Một lịch có tổng số ca rất đồng đều vẫn có thể phản khoa học nếu ép một người coi thi 4–5 ngày liên tiếp không nghỉ, hoặc vừa coi ca tối xong thì sáng hôm sau phải có mặt tiếp, hay làm lệch hẳn về buổi sáng/buổi chiều.
4. **Động lực tích lũy mệt mỏi qua nhiều tuần (Long-Term Fatigue Dynamics):** Ngay cả khi tổng số ca cả kỳ là ngang nhau, việc dồn toàn bộ ca vào tuần cao điểm cuối kỳ sẽ tạo ra mức mệt mỏi tức thời cao hơn rất nhiều so với việc rải đều ca xen kẽ các ngày nghỉ.

Chính vì bốn tầng yêu cầu nối tiếp nhau đó, bài tập lớn môn **Mô hình hóa Toán học (CO2011 — HK261)** được thiết kế thành **một đường ống mô hình hóa liên tục gồm 5 module** chạy trên cùng một tệp dữ liệu thực tế: **Module 1 (Logic & SAT)** kiểm chứng luật cứng và giải thích mâu thuẫn; **Module 2 (Quy hoạch Nguyên ILP)** tối ưu hóa tải đỉnh và phạt mềm trên toàn kỳ thi; **Module 3 (Automata & Ngôn ngữ hình thức)** kiểm tra và ép các quy tắc theo chuỗi ngày liên tiếp; **Module 4 (Hệ Động lực Rời rạc)** mô phỏng và giảm thiểu sự tích lũy mệt mỏi theo tuần; và **Module 5 (Ứng dụng Web Streamlit)** hợp nhất tất cả thành một công cụ hỗ trợ ra quyết định tương tác. Theo *Teaching Plan HK261*, đề thi Cuối kỳ sẽ đánh giá cá nhân cả lý thuyết Automata, Hệ Động lực lẫn **toàn bộ 4 module của bài tập lớn này** để xác minh từng sinh viên thực sự nắm vững bản chất mô hình và mã nguồn của nhóm.`
        },
        {
          id: 'ov-data-seed',
          badge: '2. Tiền xử lý Dữ liệu & Cơ chế Hạt giống Tái lập',
          title: 'Dữ liệu đầu vào được làm sạch như thế nào và hạt giống `687995084` quyết định những gì?',
          markdown: `Một yêu cầu sống còn của repo là **tính tái lập hoàn toàn (Full Reproducibility)**: chỉ với một dòng lệnh duy nhất \`python -X utf8 run_all.py --seed 687995084\` từ một bản clone sạch, hệ thống phải tái tạo chính xác mọi bảng số liệu trong báo cáo mà không cần bất kỳ thao tác thủ công nào. Để đạt được điều đó, toàn bộ repo xoay quanh hai trụ cột nền tảng sau đây:

### A. Cơ chế sinh hạt giống và trọng số từ mã nhóm (\`tools/make_seed.py\`)
Hạt giống của nhóm không được chọn tùy ý mà được tính **tất định (deterministic)** từ chuỗi mã nhóm chuẩn \`CO2011-261-CC-2353284\` bằng thuật toán băm mật mã \`blake2b\` với kích thước 8 byte, sau đó lấy số dư theo số nguyên tố Mersenne $2^{31} - 1$:
$$\\text{seed} = \\text{int}(\\text{blake2b}(\\text{"CO2011-261-CC-2353284"}, 8), 16) \\bmod (2^{31} - 1) = 687995084.$$
Từ đúng số nguyên \`687995084\` lưu trong tệp \`data/seed.txt\`, một bộ sinh số ngẫu nhiên \`random.Random(seed)\` độc lập rút ra **đúng 3 trọng số phạt mềm** nằm trong đoạn $[0.5, 2.0]$ và làm tròn đến 2 chữ số thập phân theo thứ tự cố định:
- **Trọng số 1 (Lệch cơ sở — Location):** \`1.81\`
- **Trọng số 2 (Quá tải / Vượt ngưỡng mệt mỏi — Fatigue):** \`1.45\`
- **Trọng số 3 (Độ lệch khối lượng — Deviation):** \`1.03\`

Lưu ý quan trọng: ở Module 2 và Module 4, repo khởi tạo **hai đối tượng \`Random(seed)\` riêng biệt** — một bộ để rút nguyện vọng cơ sở cho 73 cán bộ và một bộ khác để rút 3 trọng số \`(1.81, 1.45, 1.03)\` — nhằm bảo đảm 3 trọng số luôn khớp từng chữ số với kết quả của \`tools/make_seed.py\`.

### B. Quy chuẩn làm sạch bảng Excel (\`m1_logic/data.py\`)
Tệp \`data/Dataset_Anonymized_Invigilator_Assignment_Problem.xlsx\` chứa dữ liệu phân công thi thực tế đã ẩn danh với 7 cột bắt buộc (\`MS Ca thi\`, \`Ngày\`, \`GIỜ\`, \`Nhiệm vụ\`, \`MS của CÁN BỘ COI THI\`, \`Thời gian\`, \`Cơ sở\`). Hàm \`load_and_clean_data()\` thực hiện bốn quyết định làm sạch rất chặt chẽ (được ghi lại rõ trong \`DECISIONS.md\`):
1. **Kiểm chứng trước khi điền khuyết cơ sở:** Một số dòng bị thiếu cột \`Cơ sở\`. Thay vì suy đoán mù quáng, code kiểm tra trước trên toàn bộ các dòng *không bị thiếu* để xác nhận 100% quy tắc tiền tố \`LTK_ → Cơ sở 1\` và \`DiAn_ → Cơ sở 2\` không có ngoại lệ nào; chỉ sau khi xác nhận nhất quán hoàn toàn, hàm mới điền các giá trị cơ sở bị thiếu.
2. **Chỉ giữ nhiệm vụ coi thi (\`*_CBCT\`):** Các vai trò thư ký hay trưởng điểm thi không phải là biến quyết định \`Assign(i, j)\` của bài toán phân công giám thị nên được lọc bỏ.
3. **Loại bỏ dòng trùng lặp:** Dùng \`drop_duplicates\` trên tổ hợp \`(MS Ca thi, Cơ sở, Cán bộ, Ngày, Giờ, Nhiệm vụ)\` để bảo đảm lỗi nhập trùng trong file gốc không làm đội khống sức chứa ca thi.
4. **Định nghĩa một "Ca thi" (Session) là cặp \`(MS Ca thi, Cơ sở)\`:** Lý do là cùng một mã ca thi \`MS Ca thi\` có thể đồng thời tổ chức thi ở cả Cơ sở 1 lẫn Cơ sở 2. Tách thành cặp \`shift_id|campus\` giúp mỗi địa điểm giữ nguyên yêu cầu nhân lực và khung giờ riêng biệt.

| Đại lượng tổng hợp sau làm sạch | Giá trị thực tế trong repo | Ý nghĩa mô hình hóa |
| --- | --- | --- |
| Số lượt phân công CBCT sạch | **716** | Tổng nhu cầu giám thị $\\sum_{j \\in J} C_j = 716$ trên toàn đợt thi |
| Số cán bộ coi thi ($|I|$) | **73** | Danh sách cán bộ duy nhất (\`CB001\` … \`CB073\`) |
| Số ca thi ($|J|$) | **66** | Mỗi ca là một cặp \`(MS Ca thi, Cơ sở)\` có thời lượng đồng nhất **150 phút** |
| Số ngày thi / Khung lịch | **23 ngày thi / 27 ngày lịch** | Trải dài từ **18/05/2026** đến **13/06/2026** (có 4 ngày không tổ chức thi ở giữa) |
| Phạm vi sức chứa $C_j$ | **1 đến 32** cán bộ/ca | Được tính bằng số lượng CBCT khác nhau đã phân công ở lịch gốc (baseline) |
| Số cặp ca thi trùng giờ ($|O|$) | **12 cặp** | Xác định bằng giao khoảng thời gian nửa mở trên cùng một ngày |
| Số cặp bận ($|B|$) theo Proxy | **3.092 cặp** | Rút ra từ giả định **Observed-Day Proxy** (sẽ phân tích kỹ ở Module 1) |`
        },
        {
          id: 'ov-repo-map',
          badge: '3. Bản đồ Thư mục & Chuỗi Lệnh Thực thi',
          title: 'Cấu trúc toàn bộ mã nguồn repo và vai trò của từng tập tin khi `run_all.py` chạy',
          markdown: `Điểm khởi chạy trung tâm của toàn bộ dự án là tệp \`run_all.py\`. Khi bạn truyền tham số \`--seed 687995084\` và \`--stage all\` (mặc định), chương trình lần lượt gọi \`m1_logic.run(seed)\`, \`m2_ilp.run(seed)\`, \`m3_automata.run(seed)\` và \`m4_dynamics.run(seed)\`. Mỗi module tự đọc lại bảng Excel gốc thông qua lớp tiền xử lý dùng chung ở \`m1_logic/data.py\` để bảo đảm các định nghĩa về ca thi, sức chứa, trùng giờ và lịch bận **khớp nhau tuyệt đối giữa mọi module**, đồng thời xuất toàn bộ kết quả dưới dạng JSON/LP/TXT vào thư mục \`output/\` của riêng mình để các bảng số liệu trong báo cáo LaTeX (\`report/report_content.tex\`) đọc trực tiếp mà không bao giờ gõ tay.

| Thư mục / Tệp | Vai trò cốt lõi trong dự án | Lệnh chạy & kiểm chứng độc lập |
| --- | --- | --- |
| \`run_all.py\` | Điểm vào duy nhất điều phối theo thứ tự \`m1 → m2 → m3 → m4\`; giữ CLI cố định phục vụ chấm tự động. | \`python -X utf8 run_all.py --seed 687995084\` |
| \`m1_logic/\` | Tiền xử lý dữ liệu, đặc tả vị từ FOL, mã hóa CNF (Direct cho Toy & Sinz cho Real Slice), PySAT Glucose3, lõi UNSAT ngữ nghĩa và cầu nối Logic→ILP. | \`python run_all.py --seed 687995084 --stage m1\` |
| \`m2_ilp/\` | Xây mô hình ILP toàn khóa (73×66), tối ưu từ điển 2 giai đoạn bằng CBC, kiểm tra độ nhạy trọng số, đo hiệu năng và phản ví dụ bỏ luật trùng ca. | \`python -m m2_ilp.check\` (18 kiểm thử) |
| \`m3_automata/\` | 3 DFA thời gian + 1 DFA cân bằng, tích khả đạt, tối tiểu hóa Moore, chứng chỉ Myhill–Nerode, chứng minh Pumping Lemma, mở rộng tập buổi ngày, luồng phân tầng ILP & chứng chỉ vô nghiệm 8-vs-7. | \`python -m m3_automata.check\` (83 kiểm thử) |
| \`m4_dynamics/\` | Thống kê tải/nghỉ 4 khối tuần, chuyển trạng thái tham gia, mô hình mệt mỏi Hướng B, ổn định Jacobian, mô phỏng 40 tuần, ILP ngưỡng mệt mỏi mềm, độ nhạy & xung +1 ca. | \`python -m m4_dynamics.check\` |
| \`app/\` | Ứng dụng web Streamlit tích hợp M1–M4 theo mẫu tuần, hỗ trợ upload Excel, bật/tắt ràng buộc DFA và nạp tham chiếu toàn khóa có kiểm tra SHA-256. | \`python -X utf8 app/check_app.py\` (5 kiểm thử) |
| \`DECISIONS.md\`, \`CHECKPOINTS.md\` | Nhật ký thiết kế lý giải *tại sao chọn và từ chối* từng phương án qua 14 tuần (\`week-01\` đến \`week-14\`), phân công từng thành viên. | Tài liệu đối chiếu trực tiếp cho câu hỏi Ownership Check |`
        }
      ]
    },

    m1: {
      id: 'm1',
      tabTitle: '⚡ M1: Logic & SAT',
      eyebrow: 'MODULE 1 — ĐẶC TẢ LOGIC BẬC NHẤT, MÃ HÓA CNF & GIẢI SAT / UNSAT CORE',
      title: 'Module 1: Từ Luật nghiệp vụ đến Logic Bậc nhất, Bộ đếm Tuần tự Sinz & Lõi Mâu thuẫn Tối tiểu',
      subtitle: 'Hiểu trọn vẹn cách mô hình hóa 3 quy tắc cứng của bài toán IAP bằng logic toán học, lý do chọn Sinz Sequential Counter thay cho tổ hợp trực tiếp, cách giải thích mâu thuẫn bằng Semantic UNSAT Core và cầu nối chuyển sang ILP.',
      cards: [
        {
          id: 'm1-fol',
          badge: '1. Bài toán & Đặc tả Vị từ Bậc nhất (FOL)',
          title: 'Định nghĩa 5 vị từ, 3 luật cứng và giả định "Observed-Day Proxy" cho tập bận `Busy(i,j)`',
          markdown: `Trước khi nghĩ đến việc tối ưu hóa lịch coi thi đẹp hay xấu, câu hỏi đầu tiên mà người làm mô hình toán học phải trả lời là: **các điều kiện bắt buộc của bài toán được phát biểu chính xác là gì, và có tồn tại ít nhất một bản phân công thỏa mãn đồng thời mọi điều kiện đó hay không?** Trong \`m1_logic/rules.py\`, bài toán được hình thức hóa trên hai tập hữu hạn: tập cán bộ $I$ và tập ca thi $J$, thông qua **5 vị từ chuẩn**:

| Vị từ | Ý nghĩa chính xác | Vai trò trong mô hình |
| --- | --- | --- |
| $\\operatorname{Assign}(i, j)$ | Cán bộ $i$ được phân công coi ca thi $j$ | **Biến quyết định** (mà bộ giải cần tìm chân trị Đúng/Sai) |
| $\\operatorname{Busy}(i, j)$ | Cán bộ $i$ không khả dụng (bận) vào ca thi $j$ | **Dữ kiện cứng đầu vào** |
| $\\operatorname{Overlap}(j, k)$ | Hai ca thi phân biệt $j$ và $k$ có khung giờ giao nhau | **Dữ kiện cứng đầu vào** |
| $\\operatorname{AtCampus}(j, c)$ | Ca thi $j$ diễn ra tại cơ sở $c$ | **Thông tin vị trí** (phục vụ Module 2) |
| $\\operatorname{Prefer}(i, c)$ | Cán bộ $i$ có nguyện vọng coi thi tại cơ sở $c$ | **Bảo lưu cho ràng buộc mềm** (chưa áp cứng ở Module 1!) |

> **Chú ý cực hay hỏi thi:** Vị từ $\\operatorname{Prefer}(i, c)$ nằm trong bộ từ vựng bắt buộc của Module 1, nhưng **tuyệt đối không** được đưa vào làm ràng buộc cứng khi kiểm tra SAT. Nếu ép nguyện vọng thành luật cứng, bài toán có thể trở nên vô nghiệm một cách phi thực tế.

### Ba quy tắc cứng bằng Logic bậc nhất (First-Order Logic)
1. **Đúng sức chứa ca thi (Exact Capacity):** Với một ca thi cụ thể $j$ cần đúng $C_j = m$ giám thị ($m > 0$), công thức FOL không thể chỉ nói "tồn tại $m$ người được phân công" (vì như vậy có thể chọn trùng cùng một người, hoặc chọn thừa người thứ $m+1$!). Công thức đầy đủ phải gồm **ba vế nối bởi phép hội ($\\land$)**:
$$\\exists i_1 \\dots \\exists i_m \\Big( \\bigwedge_{r=1}^{m} \\operatorname{Assign}(i_r, j) \\;\\land\\; \\bigwedge_{1 \\le r < s \\le m} (i_r \\ne i_s) \\;\\land\\; \\forall i \\big(\\operatorname{Assign}(i, j) \\to \\bigvee_{r=1}^{m} (i = i_r)\\big) \\Big).$$
Trong đó, vế thứ nhất và thứ hai bảo đảm có **ít nhất** $m$ cán bộ đôi một khác nhau được phân công ($|A_j| \\ge m$), còn vế thứ ba với lượng từ $\\forall i$ khẳng định mọi người được phân công đều phải là một trong $m$ người đó ($|A_j| \\le m$). Trường hợp đặc biệt $m = 0$ được viết là $\\forall i\\, \\neg \\operatorname{Assign}(i, j)$.
2. **Không trùng ca (No Double-Booking):** Một cán bộ không thể coi hai ca thi giao thời gian nhau:
$$\\forall i, j, k \\;\\big((j \\ne k \\land \\operatorname{Overlap}(j, k) \\land \\operatorname{Assign}(i, j)) \\to \\neg \\operatorname{Assign}(i, k)\\big).$$
Trong \`m1_logic/data.py\`, hai ca $j, k$ bị coi là trùng nhau khi và chỉ khi diễn ra **cùng một ngày** và hai khoảng thời gian nửa mở giao nhau chặt: $\\text{start}_j < \\text{end}_k \\land \\text{start}_k < \\text{end}_j$. Do đó, hai ca **chạm biên nhau** — chẳng hạn ca \`13:00–15:30\` và ca \`15:30–18:00\` — có $\\text{start}_k = \\text{end}_j = 15:30$ nên **không** được tính là trùng giờ!
3. **Tôn trọng lịch bận (Availability):**
$$\\forall i, j \\;\\big(\\operatorname{Busy}(i, j) \\to \\neg \\operatorname{Assign}(i, j)\\big).$$
**Giả định mô hình hóa quan trọng (Observed-Day Proxy):** Tệp Excel của trường **không hề có cột báo bận hay lịch rảnh** của giảng viên. Để xây dựng mô hình nhất quán mà không tự bịa số liệu, nhóm đặt ra giả định *Observed-Day Proxy*: một cán bộ $i$ được coi là **khả dụng** vào một ngày $d$ nếu trong lịch gốc (baseline) họ có tham gia ít nhất một ca CBCT vào ngày $d$, và được coi là **bận** ($\\operatorname{Busy}(i, j)$ đúng) với mọi ca thi rơi vào những ngày họ không xuất hiện trong lịch gốc. Giả định này sinh ra đúng **3.092 cặp bận** trên toàn bộ dữ liệu (và đảm bảo lịch gốc luôn là một nghiệm hợp lệ), nhưng nhóm luôn tuyên bố minh bạch đây là *giả định xấp xỉ*, không phải lịch bận thực đo.`
        },
        {
          id: 'm1-cnf',
          badge: '2. Mã hóa Sang Dạng Chuẩn Hội (CNF) & Bộ đếm Sinz',
          title: 'Tại sao bài mẫu (Toy) dùng tổ hợp trực tiếp nhưng lát cắt dữ liệu thật phải dùng Bộ đếm Tuần tự Sinz (2005)?',
          markdown: `Bộ giải SAT (như **PySAT Glucose3 — \`g3\`** được dùng trong \`m1_logic/solver.py\`) chỉ nhận đầu vào là công thức mệnh đề ở **Dạng chuẩn Hội (Conjunctive Normal Form — CNF)**, tức là phép hội ($\\land$) của nhiều mệnh đề, mỗi mệnh đề là phép tuyển ($\\lor$) các biến hoặc phủ định biến.

Với mỗi cặp $(i, j)$, ta tạo một biến Boolean $x_{ij}$ biểu diễn $\\operatorname{Assign}(i, j)$:
- Luật khả dụng $\\operatorname{Busy}(i, j) \\to \\neg x_{ij}$ trở thành **mệnh đề đơn vị (unit clause)**: $(\\neg x_{ij})$.
- Luật không trùng ca với mỗi cặp trùng $(j, k) \\in O$ và mỗi cán bộ $i$ trở thành **mệnh đề 2 biến**: $(\\neg x_{ij} \\lor \\neg x_{ik})$.
- Riêng luật **đúng sức chứa** $\\sum_{i=1}^{n} x_{ij} = k$ (với $n = |I|$ và $k = C_j$) là ràng buộc lực lượng (*cardinality constraint*), được tách thành hai vế: **Tối đa $k$** ($\\text{AtMost}_k$) hội với **Tối thiểu $k$** ($\\text{AtLeast}_k$).

### So sánh hai cách mã hóa lực lượng trong \`m1_logic/cnf.py\`
1. **Cách 1 — Mã hóa tổ hợp trực tiếp (Tuần 1, dùng cho \`encode_toy_instance\`):**
   - Để ép tối đa $k$ biến đúng, ta cấm mọi tập con kích thước $k+1$ cùng đúng: với mọi tập $T \\subseteq \\{1,\\dots,n\\}$ cỡ $k+1$, sinh mệnh đề $\\bigvee_{r \\in T} \\neg z_r$. Số mệnh đề là $\\binom{n}{k+1}$.
   - Để ép tối thiểu $k$ biến đúng, ta cấm có tới $n-k+1$ biến sai: với mọi tập $T$ cỡ $n-k+1$, sinh mệnh đề $\\bigvee_{r \\in T} z_r$. Số mệnh đề là $\\binom{n}{n-k+1}$.
   - **Ưu điểm:** Không cần biến phụ, đọc hiểu ngay trên ví dụ nhỏ. **Nhược điểm chí tử:** Bùng nổ tổ hợp theo hàm mũ! Chỉ với $n = 15, k = 6$, riêng $\\binom{15}{7} = 6.435$ mệnh đề cho một ca duy nhất, và với $n = 73, k = 32$ thì $\\binom{73}{33}$ lớn hơn $10^{20}$ — tràn sạch bộ nhớ!
   - **Ví dụ Toy (2 cán bộ \`CB1, CB2\`, 1 ca \`s\`, $C_s = 1$, \`Busy(CB1, s)\`):** Ta đặt $a_1 = x_{\\text{CB1}, s}, a_2 = x_{\\text{CB2}, s}$. CNF hoàn chỉnh chỉ có đúng 2 biến và 3 mệnh đề:
     $$(\\neg a_1) \\;\\land\\; (a_1 \\lor a_2) \\;\\land\\; (\\neg a_1 \\lor \\neg a_2).$$
     Glucose3 giải lập tức ra nghiệm duy nhất $a_1 = 0, a_2 = 1$ (phân công \`CB2\` coi ca \`s\`).

2. **Cách 2 — Bộ đếm Tuần tự Sinz 2005 (Tuần 2, dùng cho \`encode_instance\` trên dữ liệu thật):**
   Để mã hóa $\\sum_{i=1}^{n} z_i \\le k$ với kích thước **đa thức**, Sinz tạo bảng biến phụ $s_{i, r}$ ($1 \\le i < n,\\; 1 \\le r \\le k$) mang ý nghĩa trực quan: *"$s_{i,r} = 1$ được kích hoạt nếu trong $i$ biến đầu tiên $z_1, \\dots, z_i$ có ít nhất $r$ biến mang giá trị Đúng"*. Bộ đếm này chỉ gồm đúng 5 họ mệnh đề đơn giản:
   - Khởi tạo ngưỡng 1: $\\neg z_i \\lor s_{i,1}$ (nếu $z_i$ đúng thì tiền tố tới $i$ có ít nhất 1 biến đúng).
   - Lan truyền ngưỡng 1: $\\neg s_{i-1,1} \\lor s_{i,1}$ (đã đạt ngưỡng 1 ở bước $i-1$ thì giữ sang bước $i$).
   - Tăng ngưỡng lên $r$ ($r \\ge 2$): $\\neg z_i \\lor \\neg s_{i-1, r-1} \\lor s_{i, r}$ (trước đó đã đủ $r-1$ và nay $z_i$ đúng thì đạt $r$).
   - Lan truyền ngưỡng $r$: $\\neg s_{i-1, r} \\lor s_{i, r}$.
   - **Chặn tràn (Overflow Guard):** $\\neg z_i \\lor \\neg s_{i-1, k}$ với $2 \\le i \\le n$ (nếu $i-1$ biến đầu đã gom đủ $k$ biến đúng thì $z_i$ bắt buộc phải Sai!).

   Nhờ cấu trúc quy hoạch động trên mạch logic này, một lệnh \`AtMost(n, k)\` chỉ tốn đúng **$(n - 1)k$ biến phụ** và **$(2k + 1)n - 4k$ mệnh đề**! Còn ràng buộc **tối thiểu $k$** được quy gọn về chính \`AtMost\` trên các biến đảo dấu:
   $$\\sum_{i=1}^{n} z_i \\ge k \\;\\iff\\; \\sum_{i=1}^{n} (1 - z_i) \\le n - k$$
   (riêng $k = 1$ tối ưu hóa thành duy nhất 1 mệnh đề tuyển $z_1 \\lor \\dots \\lor z_n$, không cần biến phụ!). Hai bộ đếm \`atmost\` và \`atleast\` dùng hai tiền tố tên biến phụ tách rời nhau để mở rộng nghiệm không bao giờ đụng độ. Nhóm đã kiểm thử vét cạn tất cả **768 tổ hợp** ($\\sum_{n=1}^{6} (n+1)2^n = 768$) để xác nhận độ đúng đắn tuyệt đối của bộ mã hóa.

### Kết quả thực tế trên lát cắt \`seed = 687995084\`
Hàm \`make_seeded_slice()\` rút tất định **4 ca thi nguyên vẹn** (ưu tiên chọn 1 cặp trùng giờ và thêm ít nhất 1 ca ở ngày khác để cả luật \`Overlap\` lẫn \`Busy\` đều xuất hiện), giữ lại toàn bộ người baseline và bổ sung tối đa 3 ứng viên rảnh mỗi ngày:
- **$S_1$** (\`20260609_4|Cơ sở 2\`, 09/06, 15:30–18:00, $C_1 = 1$), **$S_2$** (\`20260613_3|Cơ sở 1\`, 13/06, 13:00–15:30, $C_2 = 4$), **$S_3$** (\`20260613_4|Cơ sở 1\`, 13/06, 15:30–18:00, $C_3 = 4$), **$S_4$** (\`20260613_4|Cơ sở 2\`, 13/06, 15:30–18:00, $C_4 = 6$). Cặp trùng duy nhất là **$(S_3, S_4)$** (còn $S_2$ kết thúc lúc 15:30, chạm biên nên **không** trùng!).
- Lát cắt có **15 cán bộ**, **60 biến quyết định**, **644 biến phụ Sinz** (tổng **704 biến**), **1.334 mệnh đề** (1.302 sức chứa + 17 bận + 15 trùng ca), gom thành **36 nguồn ngữ nghĩa** → PySAT trả **SAT** và vượt qua kiểm tra độc lập.`
        },
        {
          id: 'm1-unsat-bridge',
          badge: '3. Lõi UNSAT Ngữ nghĩa Tối tiểu & Cầu nối Logic → ILP',
          title: 'Biến chọn ngữ nghĩa (Semantic Selectors), thuật toán xóa rút gọn và cầu nối chuyển sang Quy hoạch Nguyên',
          markdown: `### A. Tại sao cần Semantic UNSAT Core và phân biệt Subset-Minimal với Minimum-Cardinality?
Khi một bộ lịch bị vô nghiệm (**UNSAT**), việc in ra hàng chục mệnh đề CNF thô chứa đầy biến phụ \`s[7,3]\` hoàn toàn vô nghĩa với người xếp lịch. Vì vậy, \`m1_logic/solver.py\` áp dụng kỹ thuật **Biến chọn Ngữ nghĩa (Semantic Selector Guarding)**:
1. Mọi mệnh đề CNF sinh ra từ cùng một luật gốc $g$ (ví dụ cả 42 mệnh đề Sinz của \`capacity[S1]\`) được gom chung một nhãn nguồn $g$ và gán một biến chọn mới $q_g$.
2. Mỗi mệnh đề $C \\in F_g$ được bọc lại thành $(q_g \\lor C)$. Khi ta truyền **giả thiết (assumption) $\\neg q_g$** vào bộ giải, $q_g$ bị ép bằng Sai nên mệnh đề $C$ gốc phải được thỏa mãn (luật $g$ được *bật*). Ngược lại, nếu không truyền $\\neg q_g$, solver có thể gán $q_g = \\text{Đúng}$ để tự động vô hiệu hóa toàn bộ nhóm luật $g$!
3. Sau khi Glucose3 trả về lõi thô \`raw_core\`, thuật toán **xóa rút gọn (Deletion-Based Minimization)** duyệt lần lượt từng nguồn $g$ trong lõi: nếu bỏ $g$ đi mà tập còn lại vẫn UNSAT thì xóa vĩnh viễn $g$; ngược lại giữ $g$. Khi vòng lặp dừng, ta đạt được tính chất **Tối tiểu theo tập con (Subset-Minimal)**: bản thân lõi là UNSAT, nhưng **chỉ cần gỡ bỏ bất kỳ 1 nguồn duy nhất nào ra khỏi lõi, hệ lập tức trở thành SAT**!

> **Cạm bẫy học thuật cực quan trọng:** Thuật toán xóa rút gọn chứng minh được tính **Subset-Minimal** (không thể bỏ bớt phần tử nào trong tập này), chứ **không** khẳng định đây là lõi có kích thước nhỏ nhất toàn cục (**Minimum-Cardinality**), vì một công thức có thể tồn tại nhiều lõi UNSAT tối tiểu khác nhau với số phần tử khác nhau.

### B. Minh chứng thực tế trên ca \`S1 = 20260609_4|Cơ sở 2\`
Vì lát cắt gốc lấy từ dữ liệu thực nên vốn dĩ SAT, hàm \`choose_unsat_perturbation()\` tạo một ca kiểm thử UNSAT có kiểm soát: với một ca có $a$ người rảnh và nhu cầu $C_j$, để làm ca đó thiếu người cần chặn tối thiểu $a - C_j + 1$ ứng viên. Hàm chọn ca có độ dư $a - C_j$ nhỏ nhất — đó chính là **$S_1$** ($a = 7, C_1 = 1$, độ dư $6$), rồi thêm đúng **7 dữ kiện bận mới** (ưu tiên chặn người baseline \`CB063\` trước, tiếp theo là \`CB017, CB018, CB033, CB034, CB038, CB065\`), đẩy số người rảnh về 0.
- Tổng số mệnh đề tăng từ 1.334 lên **1.341** (43 nguồn ngữ nghĩa), số biến vẫn giữ nguyên **704**.
- Bộ rút trích trả về đúng **16 nguồn ngữ nghĩa** (tổng 57 mệnh đề): **1 nguồn** \`capacity[S1]\` (42 mệnh đề) + **8 nguồn** \`availability[i, S1]\` có sẵn + **7 nguồn** \`perturbation_busy[i, S1]\` vừa thêm. Cả 15 cán bộ đều bị cấm làm $S_1$ trong khi $S_1$ đòi 1 người; gỡ nguồn sức chứa thì gán mọi $x=0$ là SAT, còn gỡ nguồn bận của bất kỳ cán bộ $i$ nào thì gán $x_{i, S_1}=1$ là SAT!

### C. Cầu nối Logic → Ràng buộc Tuyến tính Nhị phân (\`logic_to_lp.txt\`)
Để chuyển mượt mà toàn bộ luật cứng sang Module 2 (ILP), ta đặt biến nhị phân $x \\in \\{0, 1\\}$ với $x = 1$ ứng với Đúng và $1 - x$ ứng với phủ định $\\neg x$. Một mệnh đề tuyển CNF bất kỳ tương đương chính xác với một bất đẳng thức tuyến tính:
$$\\bigvee_{p \\in P} x_p \\;\\lor\\; \\bigvee_{n \\in N} \\neg x_n \\quad\\Longleftrightarrow\\quad \\sum_{p \\in P} x_p + \\sum_{n \\in N} (1 - x_n) \\ge 1.$$
Từ đó, ba luật cứng chuyển cực kỳ gọn gàng sang Module 2 (không còn cần hàng trăm biến phụ Sinz nữa!):
- **Sức chứa:** $\\sum_{i \\in I} x_{ij} = C_j$ (chỉ 1 phương trình cho mỗi ca!).
- **Không trùng ca:** $\\neg x_{ij} \\lor \\neg x_{ik} \\iff (1 - x_{ij}) + (1 - x_{ik}) \\ge 1 \\iff x_{ij} + x_{ik} \\le 1$.
- **Khả dụng:** $x_{ij} \\le 1 - b_{ij}$ (với $b_{ij} \\in \\{0, 1\\}$ là hằng số đầu vào cố định).

> **Lưu ý nền tảng:** Sự tương đương này **chỉ đúng trên miền nhị phân $x \\in \\{0, 1\\}$**. Nếu nới lỏng sang LP liên tục $x \\in [0, 1]$, phép gán $x_{ij} = 0.5, x_{ik} = 0.5$ vẫn thỏa $x_{ij} + x_{ik} \\le 1$ nhưng hoàn toàn không mang ý nghĩa chân trị Boolean!`
        }
      ]
    },

    m2: {
      id: 'm2',
      tabTitle: '📊 M2: Quy hoạch Nguyên ILP',
      eyebrow: 'MODULE 2 — QUY HOẠCH TUYẾN TÍNH NGUYÊN, TỐI ƯU TỪ ĐIỂN 2 VÒNG & SIẾT NỚI LỎNG',
      title: 'Module 2: Tối ưu Hóa Toàn bộ Kỳ thi bằng ILP Hai Giai đoạn (Min-Max → Phạt mềm)',
      subtitle: 'Hiểu rõ mô hình 5.038 biến trên toàn bộ 73 cán bộ × 66 ca thi, lý do chọn Min-Max tuyến tính, bất đẳng thức cắt siết độ lệch nguyên, cấu hình CBC tái lập, kiểm tra độ nhạy trọng số và phản ví dụ mô hình sai.',
      cards: [
        {
          id: 'm2-formulation',
          badge: '1. Mô hình Toàn khóa & Các nhóm Biến quyết định',
          title: 'Từ 4 ca mẫu của M1 sang toàn bộ 66 ca thi thực tế: tham số, biến và kích thước chính xác của mô hình',
          markdown: `Khác với Module 1 chỉ kiểm tra tính khả thi trên một lát cắt nhỏ, **Module 2 (\`m2_ilp/\`)** giải bài toán tối ưu trên **toàn bộ 66 ca thi thực tế và 73 cán bộ** (kế thừa y nguyên 100% tập ca thi, sức chứa $C_j$, 12 cặp trùng giờ $O$ và 3.092 cặp bận $B$ từ Module 1 để bảo đảm tính nhất quán tuyệt đối). Vì mọi ca thi trong tập dữ liệu đều kéo dài đúng **150 phút**, khối lượng công việc của mỗi cán bộ $i$ được đo trực tiếp bằng **số ca thi được phân công** $w_i$.

### Nguyện vọng tổng hợp và 3 trọng số từ \`seed = 687995084\`
Do bảng Excel gốc không lưu địa chỉ nhà hay nguyện vọng cơ sở của cán bộ, hàm \`m2_ilp/data.py\` dùng \`random.Random(687995084)\` rút ngẫu nhiên đồng đều một trong ba nhãn \`Cơ sở 1\`, \`Cơ sở 2\`, hoặc \`balanced\` theo thứ tự bảng chữ cái của 73 cán bộ — thu được đúng **22 người chọn Cơ sở 1**, **26 người chọn Cơ sở 2**, và **25 người ở trạng thái \`balanced\`** (không thiên vị cơ sở nào, do đó chịu phạt lệch vị trí bằng 0 ở cả hai cơ sở). Nhóm ghi rõ đây là **dữ liệu tổng hợp (synthetic preference)**, không phải dữ liệu khảo sát thật. Một bộ sinh \`Random(687995084)\` tách biệt tiếp tục sinh ra 3 trọng số phạt mềm $(1.81,\\; 1.45,\\; 1.03)$ khớp hoàn toàn với \`tools/make_seed.py\`.

### Năm nhóm biến quyết định (tổng cộng 5.038 biến)
| Biến | Miền giá trị | Số lượng | Ý nghĩa và vai trò thiết kế |
| --- | --- | --- | --- |
| $x_{ij}$ | Nhị phân $\\{0, 1\\}$ | **4.818** ($73 \\times 66$) | Bằng 1 nếu cán bộ $i$ coi ca $j$, bằng 0 nếu không. |
| $w_i$ | Nguyên $\\{0,\\dots,66\\}$ | **73** | Tổng số ca coi thi của cán bộ $i$: $w_i = \\sum_{j \\in J} x_{ij}$. |
| $t$ | Liên tục $[0, 66]$ | **1** | Chặn trên chung cho mọi khối lượng: $w_i \\le t$ với mọi $i \\in I$. Vì mọi $w_i$ đều nguyên và ta đang cực tiểu hóa $t$, tại nghiệm tối ưu $t^*$ **tự động nhận đúng giá trị nguyên** bằng $\\max_i w_i$ mà không cần khai báo nguyên cho $t$! |
| $f_i$ | Liên tục $\\ge 0$ | **73** | Số ca vượt trần quá tải $h = \\lceil \\bar{w} \\rceil = 10$ (chỉ nạp ở Giai đoạn 2). |
| $d_i$ | Liên tục $\\ge 0$ | **73** | Độ lệch tuyệt đối $|w_i - \\bar{w}|$ so với tải trung bình $\\bar{w} = 716/73 \\approx 9.808219$ (chỉ nạp ở Giai đoạn 2). |

Về số lượng ràng buộc: **Giai đoạn 1** có đúng **4.180 ràng buộc** (66 sức chứa + 3.092 khả dụng chỉ lập cho cặp $(i, j) \\in B$ + 876 không trùng ca từ $73 \\times 12$ + 73 định nghĩa $w_i$ + 73 chặn đỉnh $w_i \\le t$). **Giai đoạn 2** thêm 73 dòng quá tải $f_i$, 219 dòng độ lệch $d_i$ ($3 \\times 73$) và 1 dòng khóa đỉnh $t \\le 10$, nâng tổng lên **4.473 ràng buộc**.`
        },
        {
          id: 'm2-lexico-cut',
          badge: '2. Tối ưu Từ điển 2 Vòng & Bất đẳng thức Siết Nới lỏng LP',
          title: 'Vì sao dùng tối ưu từ điển (Lexicographic), tại sao chọn Min-Max thay vì phương sai, và ý nghĩa hình học của ràng buộc siết $d_i$?',
          markdown: `### A. Tối ưu Từ điển 2 Giai đoạn (Two-Stage Lexicographic Optimization)
Thay vì cộng gộp tải đỉnh với phạt mềm thành một tổng duy nhất (dễ làm hỏng công bằng đỉnh nếu trọng số cơ sở lớn), repo giải tuần tự hai bài toán rõ ràng trong \`m2_ilp/solver.py\`:

1. **Giai đoạn 1 — Cực tiểu hóa tải đỉnh (Min-Max Fairness):**
   $$\\min\\; t \\qquad \\text{với} \\quad w_i = \\sum_{j \\in J} x_{ij}, \\quad w_i \\le t \\;(\\forall i \\in I) \\quad \\text{và các luật cứng M1.}$$
   - **Tại sao chọn Min-Max thay vì tối thiểu hóa phương sai?** Vì phương sai $\\frac{1}{|I|}\\sum_i (w_i - \\bar{w})^2$ là hàm **bậc hai (quadratic)**, làm bài toán thoát khỏi lớp Quy hoạch Tuyến tính Nguyên (ILP) mà CBC giải trực tiếp. Ngược lại, Min-Max hoàn toàn **tuyến tính**, kiểm soát trực tiếp trường hợp xấu nhất (người phải coi nhiều ca nhất), còn phương sai chỉ được tính sau như một chỉ số mô tả mức độ phân tán.
   - **Chứng minh toán học của cận dưới tải đỉnh:** Vì tổng số ca cần phân công là $\\sum_{j} C_j = 716$ chia cho $73$ cán bộ, theo nguyên lý Dirichlet (Pigeonhole Principle), bắt buộc phải có ít nhất một cán bộ nhận không ít hơn:
     $$t \\ge \\left\\lceil \\frac{716}{73} \\right\\rceil = \\lceil 9.808219\\dots \\rceil = 10.$$
     Khi CBC tìm ra lịch khả thi đạt đúng $t^* = 10$, ta **chứng minh chắc chắn 100%** rằng không một thuật toán nào có thể giảm tải đỉnh xuống 9 được nữa!

2. **Giai đoạn 2 — Khóa đỉnh $t \\le 10$ và cực tiểu hóa tổng phạt mềm:**
   Sau khi chứng minh $t^* = 10$, hệ thống thêm ràng buộc khóa \`optimal_max_load\`: $t \\le 10$, rồi đổi hàm mục tiêu sang cực tiểu hóa tổng phạt mềm có trọng số:
   $$\\min\\; P = 1.81 \\sum_{i, j} l_{ij} x_{ij} + 1.45 \\sum_{i \\in I} f_i + 1.03 \\sum_{i \\in I} d_i,$$
   trong đó $l_{ij} = 1$ nếu cán bộ $i$ không chọn \`balanced\` và cơ sở của ca $j$ khác với nguyện vọng của $i$ (ngược lại $l_{ij} = 0$). Nhờ thứ tự từ điển, việc chiều theo nguyện vọng cơ sở **tuyệt đối không bao giờ được phép đẩy tải đỉnh vượt quá 10**.
   - **Hệ quả thú vị cần nhớ khi đi thi:** Ngưỡng phạt quá tải $h = \\lceil \\bar{w} \\rceil = \\lceil 9.808219 \\rceil = 10$ tình cờ bằng đúng tải đỉnh tối ưu $t^* = 10$. Vì mọi $w_i \\le t \\le 10$, biến $f_i \\ge w_i - 10$ luôn có vế phải $\\le 0$, kết hợp với $f_i \\ge 0$ và trọng số dương $1.45$ làm cho **mọi lịch tối ưu Giai đoạn 1 đều có phạt quá tải $f_i = 0$**! (Lưu ý: khái niệm "fatigue" ở M2 chỉ là số ca vượt trần $h=10$ trên tổng cả kỳ, khác hoàn toàn với trạng thái mệt mỏi theo chuỗi tuần ở M4!).

### B. Tuyến tính hóa $|w_i - \\bar{w}|$ và Bất đẳng thức Siết Nguyên (Strengthening Cut)
Với giá trị tuyệt đối $d_i = |w_i - \\bar{w}|$, hai ràng buộc kinh điển $d_i \\ge w_i - \\bar{w}$ và $d_i \\ge \\bar{w} - w_i$ cùng hệ số dương $1.03$ bảo đảm tại cực tiểu $d_i = |w_i - \\bar{w}|$. Tuy nhiên, khi giải **nới lỏng LP** (cho phép $w_i$ nhận số thực), tại điểm $w_i = \\bar{w} = 9.808219$, nới lỏng cho phép $d_i = 0$! Điều đó quá lỏng lẻo vì $w_i$ là **số nguyên**: dù chọn số nguyên gần $\\bar{w}$ nhất là $9$ hay $10$, độ lệch thực tế ít nhất cũng phải bằng $1 - \\theta \\approx 0.1918$ (tại $w_i = 10$) hoặc $\\theta \\approx 0.8082$ (tại $w_i = 9$).

Vì thế, trong \`m2_ilp/soft.py\`, với $k = \\lfloor \\bar{w} \\rfloor = 9$ và phần lẻ $\\theta = \\bar{w} - k \\approx 0.808219 > 0$, nhóm bổ sung đường thẳng nối thẳng hai điểm nguyên kề nhau $(k, \\theta)$ và $(k+1, 1 - \\theta)$:
$$d_i \\ge \\theta + (1 - 2\\theta)(w_i - k).$$
Bạn hãy kiểm tra ngay: khi $w_i = k = 9$, vế phải bằng $\\theta = |9 - \\bar{w}|$; khi $w_i = k + 1 = 10$, vế phải bằng $1 - \\theta = |10 - \\bar{w}|$; và với mọi số nguyên khác ($w_i \\le 8$ hoặc $w_i \\ge 11$), đường thẳng này nằm *dưới* đồ thị chữ V $|w_i - \\bar{w}|$ (vì $|1 - 2\\theta| < 1$). Do đó nó là một **bất đẳng thức hợp lệ (valid inequality)**: không loại bỏ bất kỳ nghiệm nguyên nào nhưng **cắt sạch vùng tam giác ảo ở đáy chữ V trong nới lỏng LP**, giúp cây Nhánh-và-Cận (Branch-and-Bound) hội tụ nhanh hơn rất nhiều!`
        },
        {
          id: 'm2-results-counter',
          badge: '3. Solver CBC, So sánh Baseline, Độ nhạy & Phản ví dụ Mô hình Sai',
          title: 'Tiêu chuẩn chứng minh tối ưu, bảng kết quả toàn khóa và bài học từ mô hình thiếu luật trùng ca',
          markdown: `### A. Chính sách nghiêm ngặt với Solver CBC (\`m2_ilp/solver.py\`)
Repo sử dụng bộ giải **CBC 2.10.3** (đi kèm PuLP 2.8.0) với cấu hình tái lập chặt chẽ: **1 luồng (\`threads=1\`)**, **sai số tương đối và tuyệt đối bằng 0 (\`gapRel=0, gapAbs=0\`)**, truyền hạt giống \`randomSeed\` và \`randomCbcSeed\` bằng \`687995084\`, và giới hạn 120 giây mỗi giai đoạn. Đặc biệt, hàm \`require_optimal()\` bắt buộc **đồng thời cả hai cờ**: trạng thái mô hình \`LpStatus == "Optimal"\` **và** trạng thái nghiệm \`sol_status == LpSolutionOptimal\`. Nhờ vậy, một nghiệm khả thi tốt nhất tìm thấy khi hết giờ (*time-limited incumbent*) sẽ bị bác bỏ chứ tuyệt đối không được báo cáo nhầm là "nghiệm tối ưu đã chứng minh".

### B. Kết quả so sánh Lịch gốc (Baseline) vs Lịch tối ưu M2 (\`seed = 687995084\`)
| Chỉ số đánh giá | Lịch gốc (Baseline) | Lịch tối ưu M2 | Nhận xét & Ý nghĩa |
| --- | --- | --- | --- |
| Tải đỉnh (Max workload) | **16** ca | **10** ca | Giảm **37.5%** ($6/16$), chạm cận dưới lý thuyết $\\lceil 716/73 \\rceil = 10$ |
| Tải nhỏ nhất (Min workload) | 2 ca | 4 ca | Nâng sàn tải lên gấp đôi |
| Biên độ tải (Max − Min) | 14 ca | 6 ca | Thu hẹp hơn một nửa |
| Số ca lệch cơ sở (Location) | 234 | **150** | Giảm 84 lượt di chuyển trái nguyện vọng |
| Quá tải trên trần 10 (Fatigue) | 53 | **0** | Triệt tiêu hoàn toàn vì $t^* = 10 = h$ |
| Tổng độ lệch tuyệt đối ($L_1$) | 123.643836 | **25.698630** | Giảm gần 5 lần |
| **Tổng phạt mềm có trọng số** | **627.743151** | **297.969589** | Giảm hơn **52.5%** |
| Phương sai quần thể (Variance) | 5.470069 | **0.675549** | Giảm hơn **8 lần** (chỉ số mô tả độc lập) |
| Thời gian giải CBC (V1 + V2) | — | **0.896 giây** | Vòng 1: 0.563s; Vòng 2: 0.334s (toàn pipeline trước xuất file: 4.20s) |

### C. Phân tích độ nhạy trọng số (\`m2_ilp/tuning.py\`) và chính sách khi vô nghiệm
Nhóm chạy thêm hai kịch bản nhạy cảm: nhân đôi trọng số cơ sở \`(3.62, 1.45, 1.03)\` và nhân đôi trọng số độ lệch \`(1.81, 1.45, 2.06)\`. Kết quả rất đáng chú ý: cả ba cấu hình đều đạt đúng **tải đỉnh 10**, **150 lệch cơ sở**, **0 quá tải** và **độ lệch L1 = 25.698630**, và khi đánh giá lại theo bộ trọng số gốc thì cả ba đều ghi đúng **297.969589** — mặc dù có tới **19 cặp** (khi nhân đôi Location) và **10 cặp** (khi nhân đôi Deviation) đổi vị trí phân công! Điều này minh họa hai nguyên lý lớn:
1. Tồn tại **nhiều nghiệm tối ưu tương đương** (*multiple optimal solutions*) và **không được so sánh trực tiếp tổng điểm phạt** giữa hai bộ trọng số khác nhau (ví dụ \`569.47\` không hề "tệ hơn" \`297.97\` vì trọng số đã nhân đôi!).
2. **Đổi trọng số mềm không bao giờ cứu được một mô hình bị vô nghiệm do ràng buộc cứng.** Khi vô nghiệm, phải kiểm tra lại sức chứa, lịch bận hoặc trùng ca chứ không phải chỉnh trọng số.

### D. Phản ví dụ Mô hình Sai (\`m2_ilp/counterexample.py\`)
Để chứng minh rằng *kết quả "Optimal" từ solver không đồng nghĩa với một lịch hợp lệ ngoài đời*, nhóm xây dựng một ví dụ tổng hợp chỉ gồm **1 cán bộ \`CB1\`** và **2 ca thi $s_1, s_2$** cùng diễn ra vào \`01/06/2026\` từ \`07:00–09:30\` (sức chứa mỗi ca là 1), nhưng cố tình **xóa bỏ ràng buộc không trùng ca**. CBC vui vẻ trả về \`Optimal\` với nghiệm $x_{\\text{CB1}, s_1} = 1$ và $x_{\\text{CB1}, s_2} = 1$ (ép \`CB1\` phân thân coi 2 phòng cùng lúc!). Khi chạy bộ kiểm tra độc lập \`verify_assignment()\`, lỗi \`overlap\` lập tức bị phanh phui; và khi khôi phục bất đẳng thức $x_{\\text{CB1}, s_1} + x_{\\text{CB1}, s_2} \\le 1$, bài toán lập tức trở về đúng bản chất **Infeasible**.`
        }
      ]
    },

    m3: {
      id: 'm3',
      tabTitle: '🤖 M3: Automata & Regular→ILP',
      eyebrow: 'MODULE 3 — AUTOMATA HỮU HẠN, TỐI TIỂU HÓA MOORE, PUMPING LEMMA & LUỒNG PHÂN TẦNG ILP',
      title: 'Module 3: Kiểm toán & Áp đặt Quy tắc Trình tự Thời gian bằng DFA và Luồng Phân tầng',
      subtitle: 'Hiểu sâu nút thắt 161 ngày làm việc hỗn hợp buổi, thiết kế 4 DFA + tối tiểu hóa 1.536 → 404 → 20 trạng thái, chứng minh Pumping Lemma, lý do biến luồng liên tục vẫn cho nghiệm nguyên, và chứng chỉ vô nghiệm 8-vs-7 của CB002.',
      cards: [
        {
          id: 'm3-encoding',
          badge: '1. Bài toán Chuỗi Lịch & Nút thắt 161 Ngày Hỗn hợp Buổi',
          title: 'Tại sao bảng chữ cái 4 ký tự $\\Sigma = \\{M, A, N, -\\}$ không đủ để mã hóa nguyên vẹn dữ liệu thực, và giải pháp mở rộng không mất mát của repo',
          markdown: `Lịch tối ưu từ Module 2 đã hạ tải đỉnh xuống 10 ca, nhưng mô hình ILP thuần túy không hề "nhìn thấy" thứ tự ngày tháng. Một cán bộ vẫn có thể phải đi coi thi liên tục nhiều ngày liền hoặc vừa coi ca tối xong thì hôm sau phải đi làm ngay. **Module 3 (\`m3_automata/\`)** giải quyết bài toán này bằng cách xem lịch làm việc của từng cán bộ trong **27 ngày lịch liên tiếp (18/05–13/06/2026, giữ đầy đủ cả 4 ngày nghỉ ở giữa)** như một **chuỗi ký tự (word)** và dùng **Automaton hữu hạn đơn định (DFA)** để kiểm định.

### Quy ước phân buổi và phát hiện thực nghiệm sắc sảo
Đề bài định nghĩa bảng chữ cái $\\Sigma = \\{M, A, N, -\\}$ với quy ước giờ bắt đầu (nêu rõ là giả định mô hình hóa):
- **\`M\` (Morning — Sáng):** bắt đầu trước \`12:00\`.
- **\`A\` (Afternoon — Chiều):** bắt đầu từ \`12:00\` đến trước \`18:00\`.
- **\`N\` (Night — Tối):** bắt đầu từ \`18:00\` trở đi.
- **\`-\` (Off — Nghỉ):** không có ca coi thi nào trong ngày lịch đó.

Tuy nhiên, khi kiểm toán trực tiếp 716 lượt phân công thực tế (\`m3_automata/data.py\`), nhóm phát hiện một **mâu thuẫn biểu diễn căn bản (representation mismatch)**: có tới **161 lượt người-ngày** mà cùng một cán bộ được phân công làm từ **2 buổi khác nhau trong cùng một ngày** (ví dụ vừa coi ca Sáng vừa coi ca Chiều — tập buổi \`{M, A}\`). Trong toàn bộ 73 cán bộ, **chỉ duy nhất 1 người** có chuỗi lịch thuần túy mỗi ngày tối đa một buổi! Hơn nữa, nhóm cũng đã **bác bỏ** giải pháp "cấm làm quá 1 ca/ngày" vì dữ liệu cho thấy có tới **11 ngày** tổng nhu cầu ca thi lớn hơn tổng số cán bộ rảnh theo proxy!

### Giải pháp: Mở rộng Tập buổi theo ngày (\`m3_automata/presence.py\`) và Hai phép chiếu Tách biệt
Để vừa tuân thủ tuyệt đối bảng DFA 4 chữ cái theo định dạng chấm bài, vừa không đánh mất bất kỳ một trong 716 ca thi thật nào, repo giữ **tập buổi chính xác mỗi ngày** $S_{i, d} \\subseteq \\{M, A, N\\}$ — biểu diễn bằng **8 token** (\`-\`, \`M\`, \`A\`, \`N\`, \`MA\`, \`MN\`, \`AN\`, \`MAN\`) tương đương **3 track nhị phân đồng bộ** cho \`M\`, \`A\`, \`N\` (khôi phục khứ hồi không mất mát \`roundtrip_verified = True\`) — và định nghĩa **hai phép chiếu hoàn toàn riêng biệt** (tuyệt đối không dùng lẫn!):

1. **Phép chiếu Thời gian (Temporal Projection — dùng cho 3 luật nghỉ/liên tiếp):**
   $$S_{i,d} = \\emptyset \\mapsto \\text{"-"}, \\qquad N \\in S_{i,d} \\mapsto \\text{"N"}, \\qquad \\text{các tập khác rỗng không chứa } N \\mapsto \\text{"M"}.$$
   Ở đây ký tự \`M\` chỉ mang nghĩa trừu tượng là *"ngày có làm việc nhưng không trực ca tối"*. Phép chiếu này bảo toàn **chính xác 100%** ngày làm việc, chuỗi ngày liên tiếp và nghĩa vụ nghỉ sau ca tối, nhưng **tuyệt đối không được dùng để đếm cân bằng Sáng/Chiều**!
2. **Phép chiếu Cân bằng Sáng–Chiều (Balance Projection — dùng cho DFA cân bằng):**
   Với chỉ thị nhị phân $m_d = \\mathbf{1}[M \\in S_{i,d}]$ và $a_d = \\mathbf{1}[A \\in S_{i,d}]$, hiệu số ngày là $\\Delta_{\\text{ngày}} = m_d - a_d \\in \\{+1, -1, 0\\}$, ánh xạ lần lượt thành \`M\`, \`A\`, và \`-\`.
   > **Điểm cực tinh tế:** Trong phép chiếu cân bằng, một ngày làm cả Sáng lẫn Chiều (\`MA\`) có $m_d - a_d = 1 - 1 = 0$, nên ánh xạ về ký tự trung tính \`-\` với nghĩa **"độ lệch không đổi"** (chứ KHÔNG có nghĩa là người đó nghỉ làm!).

Ngoài ra, repo thể hiện tính trung thực khoa học rất cao bằng cách tách 3 cờ trạng thái: \`implementation_complete\` (cài đặt đã xác minh dưới mô hình mở rộng), \`strict_single_word_encoding_complete\` (liệu dữ liệu có viết gọn thành đúng 1 chuỗi 4 chữ cái duy nhất hay không — mang giá trị \`False\` do 161 ngày hỗn hợp), và \`module_complete\` đòi hỏi cả hai.`
        },
        {
          id: 'm3-dfas-min',
          badge: '2. Bốn DFA Quy tắc, Tích Khả đạt, Tối tiểu hóa Moore & Pumping Lemma',
          title: 'Cấu trúc từng DFA, thu gọn 1.536 → 404 → 20 trạng thái, chứng chỉ Myhill–Nerode và chứng minh không chính quy',
          markdown: `### A. Thiết kế chi tiết 4 DFA cơ sở trên bảng chữ cái $\\Sigma = \\{M, A, N, -\\}$
Tất cả 4 DFA đều có trạng thái bẫy hấp thụ (\`trap\`, tự lặp trên mọi chữ cái) và được lưu chuẩn 5 trường JSON (\`states, alphabet, start, accepting, transitions\`):
1. **\`max_consecutive_work\` (4 trạng thái: \`q0, q1, q2, trap\`):** Tối đa 2 ngày làm việc liên tiếp. Khởi đầu ở \`q0\`; gặp ngày làm ($M, A, N$) tăng \`q0 → q1 → q2 → trap\`; gặp ngày nghỉ (\`-\`) đặt lại về \`q0\`. Mọi trạng thái sống đều chấp nhận. Ví dụ: \`MM-\` hợp lệ, \`MMM\` bị từ chối.
2. **\`night_rest\` (3 trạng thái: \`ready, rest, trap\`):** Sau mỗi ngày trực tối phải nghỉ ngày lịch kế tiếp. Khởi đầu và **chỉ chấp nhận duy nhất tại \`ready\`**. Từ \`ready\`, gặp \`N\` chuyển sang \`rest\`, các chữ cái khác giữ nguyên \`ready\`. Từ \`rest\`, gặp \`-\` quay về \`ready\`, còn gặp bất kỳ ngày làm việc nào ($M, A, N$) rơi vào \`trap\`.
   - **Bẫy cực hay hỏi thi:** Nếu ca tối rơi vào **ngày cuối cùng** của lịch (ví dụ chuỗi kết thúc bằng \`N\`), máy dừng tại trạng thái \`rest\` **không thuộc tập chấp nhận** nên chuỗi bị **TỪ CHỐI** (vì ngày nghỉ bù kế tiếp không tồn tại trong khung lịch!).
3. **\`rolling_work_days\` (128 trạng thái = 127 lịch sử bit + 1 \`trap\`):** Tối đa 4 ngày làm việc trong mỗi cửa sổ trượt 7 ngày lịch liên tiếp. Trạng thái lưu lịch sử nhị phân (\`0\` = nghỉ, \`1\` = làm) có độ dài từ 0 đến 6 ngày gần nhất ($\\sum_{k=0}^{6} 2^k = 127$ trạng thái sống). Khi đọc ngày mới, nếu nối bit tạo thành cửa sổ đủ 7 ngày có tổng bit \`1\` lớn hơn 4 thì vào \`trap\`, ngược lại giữ lại 6 bit cuối cùng. Nếu cả chuỗi ngắn hơn 7 ngày thì chưa có cửa sổ đầy đủ nào nên luôn chấp nhận.
4. **\`bounded_balance\` ($c = 2$, 6 trạng thái: \`b-2, b-1, b0, b1, b2, trap\`):** Sau **mọi tiền tố**, độ lệch giữa số ngày Sáng và số ngày Chiều phải thỏa $|\\#M - \\#A| \\le 2$. Khởi đầu ở \`b0\`; đọc \`M\` cộng 1, đọc \`A\` trừ 1, đọc \`N\` hoặc \`-\` giữ nguyên; vượt quá $[-2, 2]$ rơi vào \`trap\`. Tất cả $2c+1 = 5$ trạng thái sống đều chấp nhận.

### B. Tích Đề-các Khả đạt, Tối tiểu hóa Moore & Chứng chỉ Tối tiểu Myhill–Nerode
Để ép đồng thời nhiều quy tắc, \`m3_automata/product.py\` dùng tìm kiếm theo chiều rộng (BFS) chỉ sinh các bộ trạng thái **khả đạt từ trạng thái đầu** (tránh tạo đồ thị tích Đề-các khổng lồ vô ích). Một bộ chấp nhận khi và chỉ khi **mọi thành phần đều chấp nhận**. Sau đó, \`m3_automata/minimization.py\` chạy thuật toán **phân hoạch tinh chỉnh Moore** (độ phức tạp $O(|\\Sigma|\\cdot |Q_{\\text{reach}}|^2)$) và kiểm tra 2 chứng chỉ độc lập:
- **Chứng chỉ tương đương ngôn ngữ (\`equivalence_witness\`):** BFS trên cặp trạng thái giữa DFA tích và DFA tối tiểu bảo đảm không tồn tại bất kỳ chuỗi phân biệt nào.
- **Chứng chỉ tối tiểu theo định lý Myhill–Nerode (\`minimality_certificate\`):** Dùng BFS đi ngược từ các cặp \`(accepting, non-accepting)\` để xuất ra đúng **1 hậu tố phân biệt (distinguishing suffix)** cho **từng cặp trạng thái** trong tổng số $\\binom{|Q_{\\min}|}{2}$ cặp (190 cặp cho DFA 20 trạng thái!), chứng tỏ tuyệt đối không thể gộp thêm dù chỉ 2 trạng thái nữa!

| Tích Automaton | Kích thước Đề-các | Khả đạt (BFS) | Tối tiểu (Moore) | Nhận xét |
| --- | --- | --- | --- | --- |
| **3 luật thời gian** trên $\\Sigma$ | $4 \\times 3 \\times 128 = \\mathbf{1.536}$ | **404** | **20** | Dùng trực tiếp để trải luồng ILP |
| **3 luật + Cân bằng bị chặn** trên $\\Sigma$ | $1.536 \\times 6 = \\mathbf{9.216}$ | **2.163** | **96** | Giảm hơn 96 lần so với tích Đề-các! |
| **Tích đồng bộ mở rộng 8-token** | $20 \\times 6 = 120$ | **120** | (bổ sung) | Đọc trực tiếp 8 tập buổi ngày, chiếu riêng 2 nhánh |

### C. Chứng minh Cân bằng Chính xác Không Chính quy (Pumping Lemma) & Ý nghĩa Mô hình hóa
Xét ngôn ngữ cân bằng chính xác trên độ dài tùy ý: $L = \\{w \\in \\Sigma^* : \\#M(w) = \\#A(w)\\}$.
- **Chứng minh bằng phản chứng (\`fairness_proof.md\`):** Giả sử $L$ là ngôn ngữ chính quy. Vì $R = M^* A^*$ là ngôn ngữ chính quy và lớp ngôn ngữ chính quy **đóng dưới phép giao**, nên giao $K = L \\cap R = \\{M^n A^n : n \\ge 0\\}$ cũng phải chính quy. Gọi $p$ là độ dài bơm (pumping length) của $K$, và chọn chuỗi $s = M^p A^p \\in K$. Với mọi cách phân tích $s = xyz$ thỏa $|xy| \\le p$ và $|y| \\ge 1$, do $p$ ký tự đầu toàn là chữ $M$, nên bắt buộc $y = M^r$ với $1 \\le r \\le p$. Chọn số lần bơm $i = 0$ thu được $xz = M^{p-r} A^p$, có số chữ $M$ ít hơn số chữ $A$ nên $xz \\notin K$ — mâu thuẫn với Bổ đề Bơm! Vậy $K$ và do đó $L$ **không chính quy**.
- **Phân biệt tinh tế giữa hai khái niệm (rất dễ bị hỏi bẫy!):**
  1. **Cân bằng tiền tố bị chặn ($|\\#M - \\#A| \\le 2$) KHÁC với cân bằng tổng cuối cùng ($\#M = \#A$):** Chuỗi \`MMMAAA\` cân bằng tổng cuối cùng nhưng chạm ngưỡng $+3$ ở giữa nên bị DFA bị chặn từ chối; ngược lại chuỗi \`M\` được DFA bị chặn chấp nhận nhưng không cân bằng cuối cùng.
  2. **Độ dài tùy ý vs Khung lịch hữu hạn $D = 27$:** Định lý phi chính quy khẳng định *không tồn tại một DFA cố định duy nhất* giải được bài toán cho mọi độ dài lịch bất kỳ. Khi khung lịch cố định ở $D = 27$ ngày, tập lịch hợp lệ là hữu hạn (do đó về mặt lý thuyết vẫn chính quy nhưng tốn rất nhiều trạng thái), còn trong **ILP hữu hạn** ta viết cân bằng chính xác cực kỳ nhẹ nhàng bằng đúng một phương trình: $\\sum_{d} z_{id, M} = \\sum_{d} z_{id, A}$!`
        },
        {
          id: 'm3-flow-infeasible',
          badge: '3. Chuyển DFA → Luồng Phân tầng ILP & Chứng chỉ Vô nghiệm 8-vs-7',
          title: 'Tại sao biến luồng cung $f_{ie}$ chỉ cần liên tục $[0, 1]$ và nguyên nhân thực sự khiến Temporal ILP vô nghiệm trên dữ liệu thật?',
          markdown: `### A. Mã hóa Regular Constraint bằng Đồ thị Luồng Phân tầng (\`m3_automata/regular.py\`)
Để ép mỗi cán bộ $i$ đi theo đúng một chuỗi ngày được DFA thời gian tối tiểu (20 trạng thái) chấp nhận ngay trong bài toán ILP của Module 2, ta thực hiện hai bước liên kết chặt chẽ:

1. **Bước 1 — Nối biến ca thi $x_{ij}$ sang nhãn chiếu ngày nhị phân $u_{id, s}$:**
   Với tập ca $J_d$ trong ngày $d$ và tập con ca tối $J_d^N$, tạo hai biến nhị phân $w_{id}$ (có làm ít nhất 1 ca ngày $d$) và $n_{id}$ (có làm ít nhất 1 ca tối ngày $d$):
   $$w_{id} \\le \\sum_{j \\in J_d} x_{ij} \\le |J_d| w_{id}, \\qquad n_{id} \\le \\sum_{j \\in J_d^N} x_{ij} \\le |J_d^N| n_{id}, \\qquad n_{id} \\le w_{id}.$$
   Từ đó xác định duy nhất một ký tự chiếu ngày bằng 1 (các ký tự còn lại bằng 0):
   $$u_{id, -} = 1 - w_{id}, \\qquad u_{id, M} = w_{id} - n_{id}, \\qquad u_{id, A} = 0, \\qquad u_{id, N} = n_{id}.$$
   Tương tự trong \`balance_ilp.py\`, để hỗ trợ cân bằng Sáng–Chiều (chế độ \`bounded\` hoặc \`exact\`), ta thêm biến nhị phân hiện diện buổi $z_{id, M}, z_{id, A}$ nối với các ca Sáng và Chiều của ngày $d$.

2. **Bước 2 — Trải DFA thành Đồ thị Phân tầng (Layered Graph) có cắt tỉa 2 chiều và bảo toàn luồng:**
   Trải DFA 20 trạng thái qua các tầng $0, 1, \\dots, D$ ($D = 27$). Mỗi cung $e = (d, q, s, \\delta(q, s))$ nối trạng thái $q$ ở tầng $d$ tới $\\delta(q, s)$ ở tầng $d+1$. Hàm \`layered_graph()\` thực hiện **cắt tỉa xuôi (Forward)** từ $(0, q_0)$ theo các ký tự khả dụng ngày đó, rồi **cắt tỉa ngược (Backward)** từ các trạng thái chấp nhận ở tầng $D$ để loại bỏ toàn bộ nút chết và cung cụt (không làm đổi tập đường đi hợp lệ). Trên đồ thị đã cắt tỉa, gán biến **liên tục** $f_{ie} \\in [0, 1]$ thỏa mãn:
   - **Nguồn:** $\\sum_{e \\in \\text{out}(0, q_0)} f_{ie} = 1$ (đẩy đúng 1 đơn vị luồng từ trạng thái đầu).
   - **Bảo toàn tại mọi nút trung gian:** $\\sum_{e \\in \\text{in}(v)} f_{ie} = \\sum_{e \\in \\text{out}(v)} f_{ie}$.
   - **Đích chấp nhận:** $\\sum_{v \\in V_F} \\sum_{e \\in \\text{in}(v)} f_{ie} = 1$ (toàn bộ 1 đơn vị luồng phải cập bến tập trạng thái chấp nhận ở ngày $D$).
   - **Khớp ký tự mỗi ngày:** $\\sum_{e \\in E_d,\\; s(e)=s} f_{ie} = u_{id, s}$ với mọi ngày $d$ và chữ cái $s \\in \\Sigma$.

> **Câu hỏi lý thuyết kinh điển:** *Tại sao các biến luồng cung $f_{ie}$ chỉ cần khai báo **liên tục** $f_{ie} \\in [0, 1]$ mà không cần tốn tài nguyên khai báo nhị phân?*
> **Giải thích chặt chẽ bằng quy nạp:** Tại tầng $0$, toàn bộ đơn vị luồng \`1\` tập trung tại duy nhất một nút $(0, q_0)$. Vì các nhãn ngày $u_{id, s}$ đều là **nhị phân** và có đúng 1 ký tự $s^*$ nhận giá trị \`1\`, cộng thêm tính chất **đơn định (deterministic)** của DFA (từ một trạng thái $q$ chỉ có **duy nhất một cung ra** mang nhãn $s^*$), toàn bộ 1 đơn vị luồng bị ép chảy trọn vẹn qua đúng cung đó đến một trạng thái duy nhất ở tầng kế tiếp! Bằng quy nạp tới ngày $D$, mọi $f_{ie}$ tự động nhận giá trị $0$ hoặc $1$. *(Lưu ý: Nếu $u_{id, s}$ bị nới lỏng thành phân số thì luồng có thể tách nhánh và tính chất này bị phá vỡ!)*

### B. Kết quả Kiểm toán Gốc & Chứng chỉ Vô nghiệm Độc lập \`8 vs 7\` (\`diagnostics.py\`)
- **Kiểm toán trên dữ liệu gốc (73 CB):** Chỉ **46/73** cán bộ đạt đồng thời cả 3 luật thời gian, **58/73** đạt cân bằng Sáng–Chiều bị chặn ($c=2$), **37/73** đạt cả hai, và **27/73** có tổng số ngày Sáng bằng đúng tổng số ngày Chiều.
- **Tái giải ILP kèm ràng buộc DFA (seed 687995084):** Trong khi M2 tham chiếu giải lại đạt \`Optimal\` (đỉnh 10, phạt \`297.969589\`, 0.923s), thì **cả Temporal ILP (1.305s) lẫn Temporal ILP + Bounded Balance (2.367s) đều trả về \`INFEASIBLE\`** ngay từ Giai đoạn 1!
- **Chứng minh độc lập nguyên nhân vô nghiệm (8 lượt cầu > 7 lượt cung tối đa):** Thay vì âm thầm tắt luật để lấy số đẹp, \`m3_automata/diagnostics.py\` chạy quy hoạch động trên mọi cửa sổ ngày liên tiếp và tìm ra **bằng chứng toán học không thể chối cãi** ngay tại hai ngày **22/05 – 23/05/2026**:
  1. **Ngày 22/05 (Ca tối):** Yêu cầu **2** giám thị; theo Observed-Day Proxy chỉ có đúng **2** cán bộ khả dụng, trong đó bắt buộc có **\`CB002\`**.
  2. **Ngày 23/05 (Ca chiều):** Yêu cầu **6** giám thị; theo Proxy cũng chỉ có đúng **6** cán bộ khả dụng, và một lần nữa có mặt **\`CB002\`**!
  3. **Mâu thuẫn tất yếu:** Luật \`night_rest\` cấm \`CB002\` làm ngày 23/05 sau khi đã trực tối 22/05. Do đó, trong cửa sổ 2 ngày này, tổng công suất cực đại của toàn thể 73 cán bộ chỉ tối đa là **7 lượt**, vĩnh viễn thiếu 1 lượt so với tổng cầu **8 lượt** ($2 + 6 = 8$). Thêm cân bằng Sáng–Chiều cũng không thể cứu một bài toán đã vô nghiệm; cách duy nhất ngoài thực tế là xác minh lại lịch rảnh thật của nhân sự thay vì dựa vào Observed-Day Proxy.`
        }
      ]
    },

    m4: {
      id: 'm4',
      tabTitle: '📈 M4: Hệ Động lực Mệt mỏi',
      eyebrow: 'MODULE 4 — HỆ SAI PHÂN TUYẾN TÍNH, ỔN ĐỊNH JACOBIAN & TỐI ƯU NGƯỠNG MỆT MỎI MỀM',
      title: 'Module 4: Mô hình Hóa Động lực Tích lũy Mệt mỏi (Hướng B) và Tối ưu Hóa Lịch theo Chuỗi Tuần',
      subtitle: 'Hiểu sâu công thức truy hồi tuần đủ & tuần thiếu 6 ngày, cách hiệu chuẩn b = 0.713687, phân tích phổ Jacobian aI, 3 kịch bản hội tụ 40 tuần, và cách ILP giữ nguyên đỉnh 10 nhưng giảm mạnh sự dồn ca mệt mỏi.',
      cards: [
        {
          id: 'm4-model',
          badge: '1. Lựa chọn Hướng B & Công thức Truy hồi Tuần Đủ / Tuần Thiếu',
          title: 'Xây dựng phương trình trạng thái mệt mỏi có dấu, hiệu chuẩn tham số và xử lý chính xác khối tuần cuối chỉ có 6 ngày',
          markdown: `Một hạn chế lớn của Module 2 là chỉ nhìn thấy **tổng số ca trên cả kỳ thi**. Hai cán bộ cùng coi 10 ca có thể trải qua hai mức áp lực hoàn toàn khác nhau: người A làm đều đặn 2–3 ca mỗi tuần, còn người B dồn 5–6 ca vào ngay tuần thi cao điểm cuối cùng. **Module 4 (\`m4_dynamics/\`)** chọn **Direction B (Vector Fatigue and Fairness)** vì tệp Excel gốc cung cấp đầy đủ ngày và ca để theo dõi chính xác sự tích lũy tải và hồi phục theo từng tuần lịch.

### Thống kê 4 khối tuần thực tế (18/05 – 13/06/2026)
Dọc theo 27 ngày lịch được chia thành 4 khối bắt đầu từ thứ Hai (\`m4_dynamics/workload.py\`):
- **Khối 1 (7 ngày, 18/05–24/05):** 15 lượt ca thi.
- **Khối 2 (7 ngày, 25/05–31/05):** 87 lượt ca thi.
- **Khối 3 (7 ngày, 01/06–07/06):** 313 lượt ca thi (tuần cao điểm 1).
- **Khối 4 (chỉ có 6 ngày, 08/06–13/06):** 301 lượt ca thi (tuần cao điểm 2 — **tuần thiếu!**).
- **Quy tắc đếm cực quan trọng:** Mọi ca thi đều được cộng vào tải $L_{i,n}$; còn ngày nghỉ $R_{i,n}$ là số ngày lịch trong khối mà cán bộ có **0 ca**. Do đó, nếu một người coi **2 ca trong cùng 1 ngày**, tải $L_{i,n}$ tăng thêm **2**, nhưng chỉ tiêu tốn **1 ngày làm việc** (tức $R_{i,n}$ chỉ giảm 1!). Tổng toàn kỳ là **716 ca** và **1.530 lượt người-ngày nghỉ**.

### Phương trình sai phân tuần đủ và cách hiệu chuẩn minh bạch (\`m4_dynamics/fatigue.py\`)
Gọi $F_{i,n} \\in \\mathbb{R}$ là **điểm mệt mỏi có dấu** của cán bộ $i$ sau khối tuần $n$, xuất phát từ $F_{i,0} = 0$ (giá trị âm mang ý nghĩa *phục hồi tốt hơn trạng thái ban đầu*). Với một tuần đủ 7 ngày có tải $L_{i,n}$ và $R_{i,n}$ ngày nghỉ, phương trình truy hồi tuyến tính là:
$$F_{i, n+1} = a F_{i,n} + b L_{i,n} - r R_{i,n},$$
trong đó $a \\in (0, 1)$ là **hệ số lưu giữ mệt mỏi** (retention), $b \\ge 0$ là **hệ số tăng tải mỗi ca** (load gain), và $r \\ge 0$ là **hệ số hồi phục mỗi ngày nghỉ** (rest recovery).

Vì bảng Excel không có dữ liệu đo lường sinh lý mệt mỏi thực tế, ta **không thể nhận dạng đồng thời cả 3 tham số $(a, b, r)$ từ dữ liệu**. Do đó nhóm công bố rõ hai giả định: cố định **$a = 0.5$** (mỗi tuần quên đi một nửa mệt mỏi cũ) và **$r = 0.1$** điểm/ngày nghỉ. Tiếp theo, chuẩn hóa tải và nghỉ trung bình của 73 cán bộ trên 27 ngày về tốc độ 7 ngày/tuần:
$$\\bar{L} = \\frac{7 \\times 716}{73 \\times 27} \\approx 2.542872\\text{ ca/tuần}, \\qquad \\bar{R} = \\frac{7 \\times 1530}{73 \\times 27} \\approx 5.433790\\text{ ngày nghỉ/tuần}.$$
Để cố định thang đo điểm mệt mỏi sao cho dễ diễn giải, nhóm ấn định điểm cân bằng tham chiếu bằng đúng tải trung bình tuần ($F^* = \\bar{L} = 2.542872$), từ đó giải ra duy nhất hệ số tăng tải:
$$F^* = \\frac{b\\bar{L} - r\\bar{R}}{1 - a} = \\bar{L} \\implies b = \\frac{(1 - a)\\bar{L} + r\\bar{R}}{\\bar{L}} \\approx 0.713687\\text{ điểm/ca}.$$

### Xử lý toán học nhất quán cho khối tuần thiếu $d$ ngày ($d = 6$ ở Khối 4)
Nếu đem nguyên công thức 7 ngày áp lên Khối 4 chỉ có 6 ngày sẽ làm méo tốc độ suy giảm mệt mỏi. Thay vào đó, nhóm đặt $q = a^{d/7}$ và quy đổi cường độ trong $d$ ngày về tốc độ tuần $(7/d)$, cho công thức bước chuẩn xác:
$$F_{i, n+1} = q F_{i,n} + \\frac{7(1 - q)}{d(1 - a)}\\big(b L_{i,n} - r R_{i,n}\\big) = q F_{i,n} + (1 - q) F^*_{\\text{khối}}.$$
Tính chất rất đẹp của công thức này là **tính nhất quán khi chia nhỏ thời gian**: nếu bạn chia 1 tuần tốc độ không đổi thành 2 nửa (3 ngày + 4 ngày) rồi chạy 2 bước liên tiếp, kết quả nhận được **trùng khít 100%** với việc chạy 1 bước 7 ngày!

Song song đó, \`m4_dynamics/participation.py\` cũng tính thêm ma trận tần suất chuyển trạng thái \`assigned ↔ unassigned\` giữa các ngày thi kề nhau nhằm mô tả thực nghiệm lịch sử tham gia, nhưng nhấn mạnh rõ trạng thái \`unassigned\` **không** đủ căn cứ để suy diễn là nghỉ phép hay bận.`
        },
        {
          id: 'm4-stability',
          badge: '2. Điểm cân bằng, Phân tích Ổn định Jacobian & 3 Kịch bản 40 Tuần',
          title: 'Ma trận Jacobian $J = aI$, luật co rút phương sai $a^2 = 1/4$ và bài học công bằng từ kịch bản cùng tải nhưng khác ngày nghỉ',
          markdown: `### A. Điểm cân bằng, Nghiệm đóng và Phân loại Ổn định (\`m4_dynamics/equilibrium.py\`)
Giữ cố định đầu vào tuần $(L_i, R_i)$ với tổng kích thích $c_i = b L_i - r R_i$. Với mọi $a \\ne 1$, phương trình có điểm cân bằng duy nhất $F_i^* = \\dfrac{c_i}{1 - a}$. Lấy phương trình cập nhật trừ đi phương trình điểm cân bằng, ta thu được **nghiệm đóng chính xác cho sai số sau $n$ tuần**:
$$F_i(n) - F_i^* = a^n \\big(F_i(0) - F_i^*\\big).$$
Vì cả 73 cán bộ tiến hóa độc lập trong cùng vector trạng thái $\\mathbf{F}_{n+1} = a I \\mathbf{F}_n + \\mathbf{c}$, ma trận Jacobian của hệ là ma trận đường chéo **$J = a I_{73}$**, có mọi trị riêng đều bằng $a$ và bán kính phổ $\\rho(J) = |a|$:
- **$|a| < 1$ (Ổn định tiệm cận toàn cục — \`asymptotically stable\`):** Mọi vector khởi đầu đều hội tụ theo cấp số nhân về điểm cân bằng $\\mathbf{F}^*$. Số bước cần để sai số cực đại $E_0$ rơi xuống ngưỡng $\\varepsilon$ là $n \\ge \\left\\lceil \\dfrac{\\ln(\\varepsilon / E_0)}{\\ln |a|} \\right\\rceil$.
- **$|a| = 1$ (Trung tính — \`neutral\`):** Tại $a = -1$, sai số đổi dấu dao động mãi mãi không tắt; tại $a = 1$, điểm cân bằng chỉ tồn tại khi $c_i = 0$ và khi đó mọi trạng thái đều đứng yên.
- **$|a| > 1$ (Không ổn định — \`unstable\`):** Mọi sai lệch nhỏ nhất đều khuếch đại phân kỳ ra vô cực.

**Định luật co rút dưới đầu vào chung ($a = 0.5$):** Khi mọi cán bộ cùng nhận tải $\\bar{L}$ và ngày nghỉ $\\bar{R}$, tất cả cùng hội tụ về chung một mốc $F^* = 2.542872$. Mỗi tuần trôi qua:
- **Biên độ chênh lệch (Spread = Max − Min)** giảm đúng một nửa: $\\text{Spread}(n) = a^n \\cdot \\text{Spread}(0) = 0.5^n \\cdot \\text{Spread}(0)$.
- **Phương sai quần thể (Variance)** giảm đi **4 lần** sau mỗi tuần: $\\text{Var}(n) = a^{2n} \\cdot \\text{Var}(0) = 0.25^n \\cdot \\text{Var}(0)$!

### B. Kết quả 3 Kịch bản Mô phỏng 40 Tuần (\`m4_dynamics/experiments.py\`)
Xuất phát từ vector mệt mỏi cuối Khối 4 quan sát được (cao nhất \`11.259208\`, thấp nhất \`0.128879\`), nhóm chạy 3 kịch bản đầu vào không đổi trong 40 tuần với sai số hội tụ $10^{-8}$:

| Kịch bản mô phỏng 40 tuần | Đầu vào tuần $(L_i, R_i)$ | Tuần đạt sai số $\\le 10^{-8}$ | Biên độ giới hạn (Equilibrium Spread) | Bài học rút ra |
| --- | --- | --- | --- | --- |
| **1. \`equal_inputs\`** | Chung $\\bar{L}$ và chung $\\bar{R}$ | Tuần **30** | **\`0.000000\`** | Xóa sạch mọi chênh lệch ban đầu, mọi người cùng về $2.542872$ |
| **2. \`observed_rates\`** | Giữ tốc độ $(L_i, R_i)$ riêng từng người | Tuần **30** | **\`5.440099\`** | Chênh lệch tải thực tế duy trì khoảng cách mệt mỏi vĩnh viễn |
| **3. \`equal_load_observed_rest\`** | **Cùng số ca** $\\bar{L}$, nhưng giữ ngày nghỉ riêng $R_i$ | Tuần **30** | **\`0.414815\`** | **Phát hiện đắt giá:** Chia đều số ca vẫn chưa đủ công bằng nếu số ngày nghỉ khác nhau! |`
        },
        {
          id: 'm4-threshold-sens',
          badge: '3. Tối ưu Ngưỡng Mệt mỏi Mềm trong ILP, Độ nhạy & Đáp ứng Xung +1 Ca',
          title: 'Giữ nguyên tải đỉnh 10 và phạt M2 nhưng cắt giảm từ 14 xuống còn 9 lượt người-tuần vượt ngưỡng mệt mỏi',
          markdown: `### A. Nhúng hệ động lực vào ILP qua Ngưỡng Mệt mỏi Mềm (\`m4_dynamics/threshold.py\`)
Để kiểm tra xem việc **sắp xếp lại thời điểm coi thi** có giúp giảm sốc mệt mỏi hay không mà không làm hỏng các thành quả của M2, nhóm đặt **ngưỡng quy hoạch mệt mỏi** bằng đúng hai lần điểm cân bằng tham chiếu:
$$H = 2 F^* = 2 \\times 2.542872 \\approx \\mathbf{5.085743}.$$
Trong bài toán ILP đã khóa sẵn tải đỉnh $t \\le 10$ của M2, nhóm thêm trực tiếp các phương trình truy hồi mệt mỏi $F_{i,n}$ cho cả 4 khối tuần ($73 \\times 4 = 292$ lượt người-tuần): số ca $L_{i,n}$ là tổng các biến $x_{ij}$ trong khối $n$, số ngày làm việc đếm qua biến nhị phân \`worked_{i,j}\` để đếm chính xác ngày nghỉ $R_{i,n} = d_n - \\sum \\text{worked}$, và tạo biến chênh lệch liên tục $e_{i,n} \\ge 0$ thỏa $e_{i,n} \\ge F_{i,n} - H$. Hàm mục tiêu mới giữ nguyên toàn bộ phạt mềm M2 và cộng thêm chi phí vượt ngưỡng với đúng trọng số mệt mỏi \`1.45\` của nhóm:
$$\\min\\; P_{\\text{M2}} + 1.45 \\sum_{i \\in I} \\sum_{n=1}^{4} e_{i,n}.$$

| Lịch phân công | Tải đỉnh | Phạt gốc M2 | Số lượt người-tuần vượt $H$ | Tổng phần vượt $\\sum e_{i,n}$ | Tổng mục tiêu ($P_{\\text{M2}} + 1.45\\sum e$) |
| --- | --- | --- | --- | --- | --- |
| **Lịch gốc (Observed)** | 16 | 627.743151 | **19** / 292 | **17.286353** | — |
| **Lịch tham chiếu M2** | **10** | **297.969589** | **14** / 292 | **6.260163** | 307.046826 |
| **Lịch tối ưu Ngưỡng M4** | **10** | **297.969589** | **9** / 292 | **4.727946** | **304.825110** |

**Điểm xuất sắc của kết quả này:** Không đánh đổi bất kỳ một ca tải đỉnh nào (vẫn 10) và cũng **không hề làm tăng phạt cơ sở hay độ lệch của M2** (vẫn đúng \`297.969589\`), solver CBC đã tận dụng các nghiệm đồng tối ưu của M2 để dàn trải thời điểm phân công hợp lý hơn, cắt giảm số lượt người-tuần vượt ngưỡng từ **14 xuống còn 9** và giảm tổng phần vượt từ **6.26 xuống 4.73**! Sau khi giải, bộ kiểm chứng độc lập chạy mô phỏng lại (replay) toàn bộ 292 điểm mệt mỏi và khớp chính xác đến $10^{-5}$.

### B. Phân tích Độ nhạy Tham số & Đáp ứng Xung +1 Ca (\`m4_dynamics/sensitivity.py\`)
1. **Độ nhạy theo hệ số lưu giữ $a$ (\`parameter_study\`):** Giữ $r = 0.1$ và hiệu chuẩn lại $b$ mỗi khi đổi $a$ để bảo toàn mốc $F^* = 2.542872$. Với $a = 0.25,\\; 0.50,\\; 0.75$, thời gian để toàn đội hội tụ về ngưỡng $10^{-8}$ tăng vọt từ **16 tuần → 30 tuần → 69 tuần**. Ý nghĩa thực tế: khi tính chất công việc khiến mệt mỏi khó tan ($a$ cao), các chênh lệch tích lũy trong mùa thi sẽ đeo bám giảng viên lâu hơn gấp nhiều lần!
2. **Đáp ứng xung 1 ca thêm (\`duty_pulse\`):** Giả sử một cán bộ đang ở trạng thái cân bằng $F^*$ bị giao thêm đúng **1 ca thi** vào một ngày vốn đã đi làm ở Tuần 1 (nên $L$ tăng 1 nhưng $R$ không đổi). Điểm mệt mỏi Tuần 1 tăng vọt thêm đúng **$+b = 0.713687$**. Khi các tuần sau quay lại lịch chuẩn, phần dư mệt mỏi tan rã theo quy luật cấp số nhân $b \\cdot a^{n-1}$: Tuần 2 còn **\`0.356844\`** (một nửa), Tuần 3 còn **\`0.178422\`** (một phần tư), Tuần 4 còn **\`0.089211\`**…`
        }
      ]
    },

    m5: {
      id: 'm5',
      tabTitle: '🖥️ M5: Ứng dụng Web Streamlit',
      eyebrow: 'MODULE 5 — KIẾN TRÚC ỨNG DỤNG HỖ TRỢ RA QUYẾT ĐỊNH STREAMLIT & XÁC THỰC DỮ LIỆU',
      title: 'Module 5: Hợp nhất M1–M4 vào Ứng dụng Web Tương tác Streamlit (`app/`)',
      subtitle: 'Hiểu trọn luồng xử lý từ upload file Excel đến mẫu tuần M1→M2→M3→M4, kết quả thực tế 4 tuần thi, cơ chế fallback an toàn khi ràng buộc DFA vô nghiệm và cách xác thực SHA-256 cho quỹ đạo toàn khóa.',
      cards: [
        {
          id: 'm5-arch',
          badge: '1. Kiến trúc Ứng dụng & Luồng Xử lý Mẫu Tuần',
          title: 'Cách ứng dụng Streamlit kết nối trực tiếp lõi tính toán M1–M4 mà vẫn bảo đảm tốc độ phản hồi tương tác',
          markdown: `Mục tiêu của **Module 5 (\`app/\`)** là biến toàn bộ 4 module toán học phía sau thành một **ứng dụng hỗ trợ ra quyết định (Decision-Support App)** chạy bằng lệnh \`python -m streamlit run app/app.py\`, cho phép người quản lý giáo vụ xem lịch gốc, tải lên tệp Excel mới (tối đa 10 MB), chọn từng tuần thi để kiểm tra/tối ưu hóa lịch và quan sát diễn biến mệt mỏi.

### Cấu trúc 3 Tab Giao diện trong \`app/app.py\`
1. **\`Weekly checks\` (\`analysis_panel.py\` + \`analysis_models.py\`):** Chạy trực tiếp chuỗi M1 → M2 → M3 (tùy chọn bật/tắt ràng buộc DFA) trên một mẫu tối đa 4 ca thi của tuần đang chọn, so sánh lịch gốc vs lịch tối ưu từng ca và hiển thị danh sách vi phạm quy tắc thời gian (rõ tên cán bộ, tên luật và ngày vi phạm).
2. **\`Fatigue and fairness\` (\`fatigue_panel.py\` + \`fatigue_data.py\`):** Vẽ biểu đồ điểm mệt mỏi (Thấp nhất, Trung bình, Cao nhất và Phương sai) cho cả mẫu tuần vừa giải lẫn toàn bộ workbook, đồng thời cung cấp phần phóng chiếu 40 tuần đầu vào chung và so sánh với hai lịch tối ưu toàn khóa nạp từ \`course_reference.json\`.
3. **\`Observed sessions\` (\`schedule_data.py\`):** Lọc và tra cứu trực tiếp toàn bộ 66 ca thi gốc theo khoảng ngày và cơ sở (lưu ý: bảng này hiển thị đầy đủ tất cả các ca trong khoảng ngày chọn, nên có thể chứa nhiều ca hơn mẫu 4 ca của bảng tối ưu!).

### Chi tiết luồng xử lý \`analyze(rows, week, seed, enforce)\` (\`app/analysis_models.py\`)
Để phản hồi nhanh trong môi trường web tương tác, ứng dụng đặt giới hạn bảo vệ (≤ 100 ca & ≤ 200 cán bộ mỗi tuần; mẫu rút gọn ≤ 50 cán bộ) và thực hiện tuần tự 4 bước:
1. **Rút mẫu tuần nhất quán (\`week_instance\`):** Lọc các ca trong tuần 7 ngày đang chọn, gọi \`make_seeded_slice(..., seed, n_sessions=4)\` của M1 để chọn tối đa 4 ca. Điểm rất tinh tế: nguyện vọng cơ sở được rút từ \`Random(seed)\` trên **toàn bộ danh sách cán bộ đã sắp xếp của workbook** rồi mới lọc xuống tập cán bộ của mẫu tuần, nhằm bảo đảm nguyện vọng của mỗi người không bị đổi khi chuyển tuần!
2. **Kiểm tra khả thi M1 (\`check_week_feasibility\`):** Mã hóa CNF và giải bằng PySAT Glucose3. Nếu mẫu tuần bị UNSAT, dừng ngay và trả về lõi UNSAT đã xác minh; nếu SAT mới chuyển sang bước tối ưu.
3. **Tối ưu M2 & Tùy chọn ép luật M3 (\`enforce=True/False\`):** Chạy \`solve_model\` 2 giai đoạn của M2 với giới hạn **10 giây/giai đoạn** (nhanh hơn mức 120s ngoại tuyến). Nếu người dùng bật **Temporal Enforcement**, ứng dụng nạp đúng tệp \`m3_automata/temporal_minimized.json\` (20 trạng thái) và chạy \`solve_schedule(..., time_limit=10)\`.
   - **Cơ chế Fallback an toàn (rất hay hỏi thi!):** Nếu lời giải có ràng buộc DFA trả về \`INFEASIBLE\` hoặc không chứng minh kịp tối ưu trong 10 giây, ứng dụng **tuyệt đối không xuất lịch rỗng hay âm thầm bỏ luật**, mà giữ lại lịch tham chiếu M2 được gắn nhãn rõ ràng là \`M2\` (thay vì \`M2 + M3\`) kèm bảng kiểm toán chỉ rõ những vi phạm DFA!
4. **Kiểm toán M3 & Mô phỏng Mệt mỏi M4:** Gọi \`temporal_audit()\` liệt kê mọi vi phạm của lịch đang hiển thị và \`schedule_fatigue()\` hiệu chuẩn mô hình Hướng B trực tiếp trên mẫu tuần đó. Khi người dùng đổi sang tuần khác trong \`st.selectbox\`, bộ nhớ đệm hiển thị cũ được xóa sạch để không bao giờ hiển thị nhầm kết quả của tuần trước.`
        },
        {
          id: 'm5-results-integrity',
          badge: '2. Kết quả 4 Tuần Thực tế, Ca Kiểm thử Terminal-Night & Tính Toàn vẹn SHA-256',
          title: 'Phân tích số liệu 4 tuần mẫu (`seed = 687995084`) và 3 cơ chế bảo vệ chống hiểu nhầm dữ liệu',
          markdown: `### A. Kết quả kiểm tra 4 tuần của bộ dữ liệu khóa học (\`seed = 687995084\`)
| Tuần bắt đầu (2026) | Số ca mẫu | Kiểm tra SAT (M1) | Tải đỉnh M2 | Phạt mềm M2 | Kiểm toán DFA (trước khi ép M3) |
| --- | --- | --- | --- | --- | --- |
| **18 May** | 4 ca | **SAT** | 3 ca | 13.840000 | **Rejected** (Vi phạm luật thời gian!) |
| **25 May** | 4 ca | **SAT** | 3 ca | 19.503333 | **Accepted** (Vẫn đạt khi bật Enforce!) |
| **1 June** | 4 ca | **SAT** | 1 ca | 14.856364 | **Accepted** |
| **8 June** | 4 ca | **SAT** | 2 ca | 7.020000 | **Accepted** |

- **Ý nghĩa sư phạm của Tuần 18 May:** Đây là minh chứng trực quan rõ nhất cho việc vì sao giao diện phải hiển thị song song cả chỉ số tối ưu M2 lẫn kết luận kiểm toán M3: lịch tuần 18 May đã đạt tải đỉnh tối ưu 3 ca theo luật M2, nhưng vẫn vi phạm quy tắc chuỗi thời gian của M3!
- **Ca kiểm thử đặc biệt \`Terminal-Night Upload\` (\`app/check_app.py\`):** Trong bộ 5 kiểm thử tự động của app, nhóm tạo một workbook thử nghiệm có **1 ca thi buổi tối bắt buộc rơi vào đúng ngày cuối cùng** của khung tuần. Khi bật Temporal Enforcement, DFA \`night_rest\` kết thúc tại trạng thái \`rest\` (chưa có ngày nghỉ bù tiếp theo) nên lời giải ép DFA chắc chắn **\`INFEASIBLE\`**, kiểm chứng rằng giao diện fallback an toàn về lịch \`M2\` cùng thông báo vi phạm rõ ràng.

### B. Ba quyết định kỹ thuật bảo vệ tính trung thực số liệu (\`DECISIONS.md\` tuần 13–14)
1. **Tách biệt hoàn toàn hai trục thời gian trong Tab Mệt mỏi:** Biểu đồ theo **khối ngày lịch thực tế** (Observed calendar blocks) và biểu đồ **phóng chiếu 40 tuần giả lập đầu vào chung** (Simulated week 0 → 40) được vẽ ở hai trục riêng biệt. Quỹ đạo quan sát mô tả những gì thực sự diễn ra trong đợt thi, còn phóng chiếu 40 tuần chỉ trả lời câu hỏi giả định *"chênh lệch mệt mỏi sẽ tan nhanh cỡ nào nếu tương lai chia đều việc?"* — gộp chung một trục sẽ gây ngộ nhận nghiêm trọng.
2. **Xác thực bằng mã băm SHA-256 và Seed (\`app/course_reference.json\`):** Hai quỹ đạo tối ưu toàn khóa (M2 Reference có tổng vượt \`6.260163\` và M4 Threshold có tổng vượt \`4.727946\`) rất nặng để giải lại trực tiếp trên web, nên được tiền tính toán bằng lệnh \`python -X utf8 app/prepare_reference.py\` và lưu kèm mã băm **SHA-256** của tệp Excel gốc (\`6f9db8d0...\`) cùng \`seed = 687995084\`. Ứng dụng **chỉ cho phép hiển thị** hai đường tham chiếu toàn khóa này khi workbook đang nạp có đúng mã băm SHA-256 và seed trùng khớp; nếu người dùng upload một file Excel khác, đường tham chiếu cũ sẽ bị ẩn đi ngay để tránh sai lệch!
3. **Kiểm chứng toán học tự động trong \`check_app.py\`:** Cả 5 bài kiểm thử không chỉ kiểm tra UI mà còn kiểm chứng trực tiếp rằng bước mô phỏng đầu tiên dưới đầu vào chung chia phương sai quần thể đi đúng **4 lần** ($a^2 = 0.5^2 = 0.25$) và tổng phần vượt khớp tuyệt đối với kết quả Module 4.`
        }
      ]
    }
  };

  /* Data for M1 Interactive UNSAT Core Debugger (15 staff of seed=687995084 slice on S1 = 20260609_4|Campus 2) */
  const M1_UNSAT_SLICE = {
    sessionId: '20260609_4|Cơ sở 2',
    alias: 'S1',
    date: '2026-06-09',
    time: '15:30–18:00',
    capacity: 1,
    capacityClauses: 42,
    staff: [
      { id: 'CB001', sourceType: 'availability', baseline: false },
      { id: 'CB002', sourceType: 'availability', baseline: false },
      { id: 'CB003', sourceType: 'availability', baseline: false },
      { id: 'CB005', sourceType: 'availability', baseline: false },
      { id: 'CB017', sourceType: 'perturbation_busy', baseline: false },
      { id: 'CB018', sourceType: 'perturbation_busy', baseline: false },
      { id: 'CB020', sourceType: 'availability', baseline: false },
      { id: 'CB033', sourceType: 'perturbation_busy', baseline: false },
      { id: 'CB034', sourceType: 'perturbation_busy', baseline: false },
      { id: 'CB038', sourceType: 'perturbation_busy', baseline: false },
      { id: 'CB063', sourceType: 'perturbation_busy', baseline: true },
      { id: 'CB064', sourceType: 'availability', baseline: false },
      { id: 'CB065', sourceType: 'perturbation_busy', baseline: false },
      { id: 'CB066', sourceType: 'availability', baseline: false },
      { id: 'CB073', sourceType: 'availability', baseline: false }
    ]
  };

  /* Data for M5 Interactive Weekly Inspector */
  const M5_WEEKS = [
    {
      id: '2026-05-18',
      label: 'Tuần 18 May (18–24 May 2026)',
      sat: 'SAT',
      sessions: 4,
      m2Peak: 3,
      m2Penalty: 13.840000,
      m2DfaAccepted: false,
      m2AuditNote: 'Lịch tối ưu M2 đạt đỉnh 3 ca và phạt mềm 13.840000, nhưng vi phạm quy tắc chuỗi thời gian M3 khi kiểm toán trên khung tuần này.',
      enforcedStatus: 'OPTIMAL (Hoặc xử lý lại theo DFA)',
      enforcedLabel: 'M2 + M3',
      enforcedNote: 'Khi bật Temporal Enforcement, solver bổ sung đồ thị luồng 20 trạng thái từ temporal_minimized.json vào bài toán mẫu tuần để ép các lịch hợp lệ về thời gian (hoặc lùi về M2 có gắn nhãn nếu mẫu không có nghiệm chấp nhận).',
      isTerminalNightDemo: false
    },
    {
      id: '2026-05-25',
      label: 'Tuần 25 May (25–31 May 2026)',
      sat: 'SAT',
      sessions: 4,
      m2Peak: 3,
      m2Penalty: 19.503333,
      m2DfaAccepted: true,
      m2AuditNote: 'Lịch M2 đạt đỉnh 3 ca, phạt mềm 19.503333 và ĐẠT hoàn toàn cả 3 quy tắc DFA thời gian (0 vi phạm).',
      enforcedStatus: 'OPTIMAL',
      enforcedLabel: 'M2 + M3',
      enforcedNote: 'Khi bật Temporal Enforcement, mẫu tuần 25 May tiếp tục tìm ra lịch tối ưu được chứng minh thỏa mãn đồng thời cả M2 lẫn cả 3 luật DFA (đã kiểm chứng trong check_app.py!).',
      isTerminalNightDemo: false
    },
    {
      id: '2026-06-01',
      label: 'Tuần 1 June (01–07 Jun 2026)',
      sat: 'SAT',
      sessions: 4,
      m2Peak: 1,
      m2Penalty: 14.856364,
      m2DfaAccepted: true,
      m2AuditNote: 'Lịch M2 đạt đỉnh chỉ 1 ca/người trong mẫu 4 ca, phạt mềm 14.856364 và ĐẠT toàn bộ 3 luật DFA.',
      enforcedStatus: 'OPTIMAL',
      enforcedLabel: 'M2 + M3',
      enforcedNote: 'Bật Temporal Enforcement giữ nguyên nghiệm đạt chuẩn M2 + M3 với 0 vi phạm.',
      isTerminalNightDemo: false
    },
    {
      id: '2026-06-08',
      label: 'Tuần 8 June (08–13 Jun 2026)',
      sat: 'SAT',
      sessions: 4,
      m2Peak: 2,
      m2Penalty: 7.020000,
      m2DfaAccepted: true,
      m2AuditNote: 'Lịch M2 đạt đỉnh 2 ca, phạt mềm thấp nhất (7.020000) và ĐẠT toàn bộ 3 luật DFA.',
      enforcedStatus: 'OPTIMAL',
      enforcedLabel: 'M2 + M3',
      enforcedNote: 'Bật Temporal Enforcement xác nhận nghiệm hợp lệ hoàn toàn theo cả 3 quy tắc thời gian.',
      isTerminalNightDemo: false
    },
    {
      id: 'terminal-night',
      label: '🧪 Ca kiểm thử: Terminal-Night Upload',
      sat: 'SAT',
      sessions: 1,
      m2Peak: 1,
      m2Penalty: 0.0,
      m2DfaAccepted: false,
      m2AuditNote: 'Workbook thử nghiệm chứa 1 ca thi buổi tối bắt buộc vào đúng NGÀY CUỐI CÙNG của khung lịch. M1 SAT và M2 đều giải bình thường, nhưng DFA night_rest dừng ở trạng thái rest (không chấp nhận!) → Rejected.',
      enforcedStatus: 'INFEASIBLE',
      enforcedLabel: 'M2 (Fallback an toàn)',
      enforcedNote: 'Vì ca tối nằm ở ngày cuối nên không có ngày nghỉ bù kế tiếp → Temporal Enforcement chứng minh INFEASIBLE! Ứng dụng KHÔNG xuất lịch trống mà giữ lại lịch tham chiếu gắn nhãn "M2" kèm bảng báo lỗi night_rest rõ ràng, đồng thời ẩn tham chiếu toàn khóa vì SHA-256 workbook không khớp!',
      isTerminalNightDemo: true
    }
  ];

  /* Exact 73-staff 4-block [L, R] observed workload table ([7,7,7,6] days) */
  const M4_OBSERVED_BLOCKS = {"blockDays":[7,7,7,6],"staffLR":[[[1,6],[5,4],[0,7],[4,5]],[[3,4],[4,4],[0,7],[4,4]],[[2,5],[4,3],[1,6],[4,4]],[[3,4],[5,3],[0,7],[0,6]],[[3,4],[2,5],[2,5],[3,5]],[[1,6],[2,6],[2,6],[9,2]],[[1,6],[1,6],[2,5],[6,3]],[[1,6],[1,6],[5,4],[5,4]],[[0,7],[1,6],[0,7],[7,2]],[[0,7],[2,5],[1,6],[3,5]],[[0,7],[1,6],[3,4],[4,4]],[[0,7],[2,5],[6,4],[3,4]],[[0,7],[1,6],[5,4],[4,4]],[[0,7],[2,5],[5,4],[5,3]],[[0,7],[1,6],[6,4],[2,5]],[[0,7],[1,6],[7,3],[3,3]],[[0,7],[1,6],[6,4],[3,3]],[[0,7],[1,6],[8,3],[4,4]],[[0,7],[1,6],[7,3],[3,3]],[[0,7],[2,5],[4,4],[5,3]],[[0,7],[1,6],[5,4],[3,4]],[[0,7],[2,5],[5,5],[5,3]],[[0,7],[1,6],[6,4],[3,4]],[[0,7],[1,6],[5,4],[2,5]],[[0,7],[0,7],[5,5],[3,3]],[[0,7],[0,7],[7,4],[2,5]],[[0,7],[0,7],[0,7],[2,5]],[[0,7],[1,6],[2,6],[4,4]],[[0,7],[1,6],[1,6],[3,5]],[[0,7],[1,6],[7,4],[2,4]],[[0,7],[1,6],[7,3],[3,5]],[[0,7],[1,6],[3,5],[6,3]],[[0,7],[1,6],[6,4],[5,3]],[[0,7],[1,6],[7,4],[5,3]],[[0,7],[1,6],[7,4],[2,5]],[[0,7],[1,6],[6,4],[3,5]],[[0,7],[1,6],[4,5],[4,3]],[[0,7],[1,6],[6,4],[5,3]],[[0,7],[2,5],[3,5],[5,3]],[[0,7],[0,7],[6,4],[3,4]],[[0,7],[1,6],[7,3],[2,4]],[[0,7],[1,6],[0,7],[6,2]],[[0,7],[1,6],[5,4],[3,4]],[[0,7],[1,6],[6,3],[4,3]],[[0,7],[1,6],[6,4],[5,3]],[[0,7],[1,6],[5,4],[4,4]],[[0,7],[1,6],[5,4],[4,3]],[[0,7],[1,6],[5,4],[3,4]],[[0,7],[1,6],[3,5],[5,2]],[[0,7],[1,6],[5,4],[6,3]],[[0,7],[1,6],[7,3],[3,4]],[[0,7],[1,6],[5,4],[4,4]],[[0,7],[1,6],[5,4],[4,4]],[[0,7],[1,6],[4,5],[6,2]],[[0,7],[1,6],[5,4],[5,3]],[[0,7],[1,6],[5,4],[6,2]],[[0,7],[1,6],[5,4],[4,3]],[[0,7],[1,6],[5,4],[6,3]],[[0,7],[1,6],[6,4],[6,2]],[[0,7],[1,6],[7,3],[1,5]],[[0,7],[1,6],[7,4],[0,6]],[[0,7],[1,6],[6,4],[4,3]],[[0,7],[0,7],[0,7],[16,0]],[[0,7],[1,6],[0,7],[2,4]],[[0,7],[2,6],[4,5],[6,3]],[[0,7],[4,5],[0,7],[4,5]],[[0,7],[0,7],[6,3],[3,5]],[[0,7],[0,7],[5,4],[3,4]],[[0,7],[0,7],[5,5],[7,2]],[[0,7],[0,7],[6,4],[3,5]],[[0,7],[0,7],[5,4],[5,3]],[[0,7],[0,7],[0,7],[6,2]],[[0,7],[0,7],[0,7],[4,4]]]};

  global.AssignmentData = {
    META,
    PIPELINE_STAGES,
    SECTIONS,
    M1_UNSAT_SLICE,
    M5_WEEKS,
    M4_OBSERVED_BLOCKS
  };
})(typeof window !== 'undefined' ? window : globalThis);
