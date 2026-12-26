# Math Modelling Visual Studio & Course Materials (CO2011 — HK261 Final)

> **Phòng thí nghiệm mô phỏng trực quan tương tác + Ngân hàng 138 câu Đề thi & Teaching Plan (120 Cơ bản + 18 🌟 Nâng cao) + Tab Ôn thi BTL IAP (38 câu) + 2 Thanh Tiến độ Tách biệt (Cơ bản & Nâng cao) + Gia sư Gemini AI** cho bài thi **Cuối kỳ môn Mô hình hóa Toán học (Mathematical Modelling — ĐH Bách Khoa TP.HCM / HCMUT CO2011 • HK261)**.

- **Zero-Build & Zero-Backend:** 100% HTML5 / CSS3 / JavaScript thuần — mở trực tiếp trên trình duyệt qua `file://` hoặc GitHub Pages, không cần cài Node.js, thư viện hay chạy server.
- **Bao phủ 100% phạm vi Thi Cuối kỳ HK261 & Toàn bộ Tài liệu Tham khảo trong Teaching Plan:** **9 phòng thí nghiệm mô phỏng SVG tương tác**, **15 bài giảng toàn màn hình (9 Cơ bản + 6 🌟 Nâng cao giáo trình)**, **138 câu hỏi đề thi & giáo trình (15 bộ đề — tách rõ Cơ bản vs Nâng cao)**, **38 câu Kiểm tra Sở hữu BTL IAP (gồm 8 câu mẫu Phụ lục A Brief)**, **24 bài thực hành tính nhanh**, **25 mẹo trực quan SVG (gồm Mind-Map Động lực chính thức)**, và **Gia sư Gemini AI đồng bộ 2 chiều**.

---

## 🚀 Cách mở và sử dụng nhanh

Mở trực tiếp một trong các tệp sau bằng trình duyệt (Chrome, Edge, Safari, Firefox):

| Điểm vào | Mô tả |
|---|---|
| **[`Math_Modelling_Studio.html`](Math_Modelling_Studio.html)** | Trang khởi động nhanh ở thư mục gốc (chứa liên kết trực tiếp tới mọi phân hệ) |
| **[`mm-studio/index.html`](mm-studio/index.html)** | Ứng dụng tổng hợp đầy đủ (4 Tab chính: Lý thuyết, Đề thi, BTL Assignment IAP, Gia sư AI + Phòng Giảng dạy + 3 Ngăn kéo + Theme Studio) |
| **[`mm-studio/assignment.html`](mm-studio/assignment.html)** | Mở thẳng **📦 Tab 3: Ôn thi Bài tập lớn IAP (`CO2011-261-CC-2353284`)** — Luồng repo, Hanum (2015), Rubric, M1–M5, 6 mô phỏng & 38 câu Kiểm tra Sở hữu (gồm 8 câu Phụ lục A Brief) |
| **[`mm-studio/lecture-mode.html`](mm-studio/lecture-mode.html)** | Mở thẳng **🎓 Phòng Giảng dạy Toàn màn hình (Từ Gốc đến Ngọn)** — 9 Bài Cơ bản + 6 Chuyên đề 🌟 Nâng cao giáo trình |
| [`mm-studio/regex-lang.html`](mm-studio/regex-lang.html) | Mở thẳng **Lab 1:** Ngôn ngữ Hình thức, Biểu thức Chính quy & Kiểm tra Tương đương |
| [`mm-studio/fa-sim.html`](mm-studio/fa-sim.html) | Mở thẳng **Lab 2:** Thực thi DFA / NFA / ε-NFA & Truy vết từng bước |
| [`mm-studio/nfa-dfa.html`](mm-studio/nfa-dfa.html) | Mở thẳng **Lab 3:** Chuyển đổi NFA / ε-NFA → DFA (Subset Construction) |
| [`mm-studio/min-dfa.html`](mm-studio/min-dfa.html) | Mở thẳng **Lab 4:** Tối tiểu hóa DFA (Bảng `cl_k`) & Phép toán Tích (`∪, ∩, \, ∘, Bù`) |
| [`mm-studio/fa-regex.html`](mm-studio/fa-regex.html) | Mở thẳng **Lab 5:** FA → Regex (Khử GTG + Arden), Bổ đề Bơm & Regular → ILP |
| [`mm-studio/discrete-1d.html`](mm-studio/discrete-1d.html) | Mở thẳng **Lab 6:** Hệ Sai phân 1D Tuyến tính, Phi tuyến Cobweb, Chaos & Phân nhánh |
| [`mm-studio/discrete-2d.html`](mm-studio/discrete-2d.html) | Mở thẳng **Lab 7:** Hệ Sai phân 2D (Markov Thuê xe/Canteen, SIR rời rạc, Cú–Diều hâu) |
| [`mm-studio/ode-1d.html`](mm-studio/ode-1d.html) | Mở thẳng **Lab 8:** ODE 1D, Đường pha (Phase Line / Đánh bắt) & Giải số Euler / Heun / RK4 |
| [`mm-studio/ode-2d.html`](mm-studio/ode-2d.html) | Mở thẳng **Lab 9:** Hệ ODE 2D, Mặt phẳng pha (Click thả quỹ đạo), Nullclines & Jacobian |
| [`mm-studio/exam-practice.html`](mm-studio/exam-practice.html) | Mở thẳng **Tab 2:** Ngân hàng 138 câu đề thi & Teaching Plan (lọc 📘 Cơ bản 120 / 🌟 Nâng cao 18) kèm trực quan song song |
| [`mm-studio/gemini-tutor.html`](mm-studio/gemini-tutor.html) | Mở thẳng **Tab 3:** Gia sư Gemini AI đồng bộ 2 chiều + Sổ tay Lý thuyết bên phải |

---

## ✨ Chi tiết Toàn bộ Chức năng của Hệ thống

### 0. 🎓 Phòng Giảng dạy Tương tác Toàn màn hình — Từ Gốc đến Ngọn (`#lecture-overlay`)

Khác với **Sổ tay Lý thuyết** (rút gọn công thức & dạng bài trọng tâm đi thi), **Phòng Giảng dạy Toàn màn hình** (mở qua nút `🎓 Giảng bài chi tiết (Toàn màn hình)` trên thanh Sổ tay của từng Lab, hoặc mở thẳng [`mm-studio/lecture-mode.html`](mm-studio/lecture-mode.html)) trình chiếu toàn màn hình một giáo trình hệ thống gồm **9 Bài giảng liên kết chặt chẽ từ Bài 1 → Bài 9**:
- **Mạch sư phạm 5 bước chuẩn mực cho từng chương:** `🌱 Khởi nguồn (Trực giác)` → `🧱 Nền tảng (Hình thức hóa)` → `🔬 Cơ chế (Mô phỏng từng bước)` → `📐 Định lý & Chứng minh` → `🔗 Kết nối (Cầu nối liên chương + Câu hỏi tự kiểm chứng Micro-Check)`.
- **Trình chiếu chia đôi toàn màn hình:** Cột trái là bài giảng sâu sắc kèm khung Định lý/Chứng minh và Micro-Check; cột phải là **16 sân khấu mô phỏng sống tương tác trực tiếp** (chạy băng truy vết DFA/ε-NFA từng ký tự, Subset Construction từng bước BFS, bảng phân lớp `cl_0 → cl_n` từng vòng, khử GTG từng nút, trò chơi Pumping Lemma, kéo thanh trượt `r` chứng kiến Logistic rẽ nhánh sang Chaos & Hiệu ứng cánh bướm, đổi điều kiện đầu Markov chứng kiến tính độc lập, kéo `h` vượt ngưỡng sụp đổ `h_c = rK/4`, giảm bước nhảy `h` so sánh sai số Euler/Heun/RK4, và click thả quỹ đạo trên Mặt phẳng pha 2D + Biểu đồ Poincaré).
- **🗺 Bản đồ Kiến thức Liên kết & 🌳 2 Thanh Tiến độ Tách biệt (`📘 Cơ bản` & `🌟 Nâng cao`) trong `#progress-tree-drawer`:** Mở qua nút `🌳 CB X% · NC Y%` trên thanh tiêu đề hoặc trong Phòng Giảng dạy — tách bạch hoàn toàn hai thanh theo dõi độc lập (`localStorage`):
  - **📘 Thanh 1 — Tiến độ Cơ bản (Trọng tâm Thi cuối kỳ):** `35%` 9 Bài giảng Cơ bản (28 chặng) · `20%` 18 Thực hành tính · `25%` 120 câu Đề cơ bản · `15%` 38 câu BTL IAP · `5%` 19 Mẹo SVG (gồm Mind-Map Động lực chính thức).
  - **🌟 Thanh 2 — Tiến độ Nâng cao (Giáo trình Teaching Plan không bắt buộc trong slide):** `45%` 6 Bài giảng Nâng cao `NC-1..NC-6` (12 chặng: Moore/Mealy, Văn phạm & Chomsky, Tính đóng/Decidability, Sai phân cấp 2 & Mixing Time, Logistic giải tích/Lyapunov/Poincaré–Bendixson, Lý thuyết sâu LP/ILP) · `20%` 6 Thực hành NC · `25%` 18 câu Đề NC · `10%` 6 Mẹo SVG NC.
- **🧮 Thực hành Tính nhanh & Chấm tự động (`math-drills-data.js` — 18 bài × 9 chương):** Tích hợp trực tiếp thành tab trong từng Bài giảng; hỗ trợ chấm tương đương ngôn ngữ Regex thật bằng `AutomataEngine.checkEquivalence` (trả về phản ví dụ ngắn nhất & xem trước minDFA!), chấm tập hợp trạng thái, giá trị số/phân số, cặp tọa độ $(x^*, y^*)$ và phân loại điểm cân bằng.
- **💡 18 Mẹo Đọc nhanh & Sơ đồ SVG Trực quan (`visual-tips-data.js` — 2 mẹo / chương):** Tích hợp ngay trong từng Bài giảng (Hình ảnh hộp `∅ vs {ε}`, Bộ tứ Kleene, Bộ lọc 3 giây DFA/NFA/ε-NFA, Gộp hàng Subset, Phản ví dụ đảo `F`, Ma trận tương tác 4 phép toán Product `∩/∪/\/△`, Cầu tắt GTG, La bàn Pumping `i=0 vs i=2`, Thước 5 vùng `f'(x*)`, 4 mốc Logistic, Đổi chéo Markov, Đường cong SIR, Đường pha & `h_c=rK/4`, Euler/Heun/RK4 & A-stable, Parabol Poincaré 6 loại & Volterra).
- **✨ Ngăn kéo Hỏi Gemini AI ngay trong Phòng Giảng dạy:** Nút nổi ở góc dưới bên phải cho phép đóng/mở khung chat Gemini song song không che bài giảng, tự động đồng bộ ngữ cảnh trực tiếp cho cả 3 chế độ (**Bài giảng · Thực hành tính · Mẹo trực quan**).

### 1. Tab 1 — Lý thuyết & 9 Phòng thí nghiệm Mô phỏng Trực quan

Mỗi phân hệ đều có **preset trích trực tiếp từ Slide, Handout HK261, `main-4.tex` và Đề thi thật HCMUT**, trực quan hóa SVG thuần sắc nét và **Khối Giải thích Từng bước Có Thanh Cuộn đặt song song ngay bên phải khung mô phỏng (ghim sticky)** có nút `⤢ Mở rộng` / `⤡ Thu gọn`.

#### Phần I — Automata & Ngôn ngữ Hình thức (Labs 1–5)
1. **🔤 Lab 1 — Ngôn ngữ Hình thức, Regex & Kiểm tra Tương đương:**
   - **So sánh Regex (`E₁ ≡ E₂`):** Tự động chuyển 2 biểu thức về minDFA chung bảng chữ cái, kiểm chứng tương đương theo định lý Myhill–Nerode, hoặc chỉ ra **phản ví dụ ngắn nhất** (VD: `((c+a)*(b+c))*` vs `(ab+cb+ac+c)*`, bẫy `∅a* + ∅* = ε`, luật trượt `r(sr)* = (rs)*r`).
   - **Phép toán Ngôn ngữ:** Tính `L₁ ∪ L₂`, `L₁ ∩ L₂`, `L₁ \ L₂`, `L₁·L₂`, `L₁ᵏ` và kiểm tra tách chuỗi `w ∈ L₁*`, `w ∈ L₁ᵏ` (như bài bẫy `abbcaab ∉ L⁴` trong Rev 1712 & HK192).
2. **⚙ Lab 2 — Thực thi DFA / NFA / ε-NFA & Truy vết Chuỗi:**
   - Chứa sẵn toàn bộ 15+ Automaton từ Slide Ch4 (`4.23`, `4.44`, `4.45`, `4.55`, `4.56`) và Đề thi (`Rev 1712`, `HK241`, `HK231`, `HK192`, `HK182`), hỗ trợ chỉnh sửa tự do bằng DSL.
   - Băng truy vết tương tác (click từng ký tự hoặc chạy tự động), **click trực tiếp vào bất kỳ trạng thái nào trên SVG** để xem `ε-closure`, cung vào/ra, kèm kiểm tra hàng loạt chuỗi (`Batch Test`).
3. **🔀 Lab 3 — Chuyển đổi NFA / ε-NFA → DFA (Subset Construction):**
   - Bật/tắt tùy chọn **Bao gồm trạng thái chết `∅` (Complete DFA)**, đồng thời luôn hiển thị **cả 2 số đếm** (có & không có `∅`) để tránh nhầm quy ước đề thi HCMUT.
   - Hiển thị song song 2 đồ thị SVG (NFA gốc & DFA tập con), click từng dòng bảng tập con để soi tức thì các trạng thái NFA tương ứng.
4. **🧩 Lab 4 — Tối tiểu hóa DFA (Bảng `cl_k`) & Phép toán Tích:**
   - **Tối tiểu hóa DFA:** Tự động loại bỏ trạng thái không đến được từ `q0`, xuất nguyên bảng phân lớp **`cl_0 → cl_n`** chuẩn `mhh-exam-notes.docx` (VD: Slide 4.55 từ 9 → 4 trạng thái, HK231 Q19 từ 7 → 5), kèm công cụ **sinh thẳng minDFA từ Regex** (VD: `(111+11111)*` → 9 trạng thái).
   - **Phép toán Đóng & Tích:** Hỗ trợ đầy đủ Hợp (`∪`), Giao (`∩`), Hiệu (`\`), Hiệu đối xứng (`△`), Nối (`∘`) và Phần bù (`L̄` qua Complete DFA).
5. **🔄 Lab 5 — FA → Regex (GTG + Arden), Pumping Lemma & Regular → ILP:**
   - **Khử trạng thái GTG:** Chuẩn hóa nguồn/đích rồi duyệt từng bước khử nút theo `R'_ij = R_ij + R_ik (R_kk)* R_kj`, kèm hệ phương trình **Bổ đề Arden** và tự động xác minh Regex cuối tương đương FA gốc.
   - **Trò chơi Bổ đề Bơm (Pumping Lemma):** 5 ngôn ngữ kinh điển (`a^n b^n`, `ww^R`, `n_a = n_b`, `a^n b^m (n > m)` — bẫy bơm xuống `i = 0`, `a^(n²)`) với thanh trượt `p, |x|, |y|, i`.
   - **Regular Constraint → ILP (Slide 4.65–4.72):** Vẽ đồ thị phân tầng DAG cắt tỉa theo horizon `T` và sinh trọn bộ phương trình bảo toàn luồng & liên kết biến `x_{t,a}`.

#### Phần II — Hệ Động lực Rời rạc & Liên tục (Labs 6–9)
6. **📊 Lab 6 — Hệ Sai phân 1D, Cân bằng, Cobweb & Chaos (Lecture 1):**
   - **Tuyến tính (`a_{n+1} = r a_n + b`):** Đủ bộ bài tập tiết kiệm (Ex 1.1), vay trả góp, liều thuốc Digoxin (Ex 1.2), Quiz 3, khấu hao HK241, nợ xấu CITI; tính nghiệm đóng, điểm cân bằng `a*` và số bước `n` đạt mục tiêu.
   - **Phi tuyến & Cobweb:** Kéo thanh trượt `r` trực tiếp để quan sát quá trình chuyển pha Logistic rời rạc (`0<r<2` ổn định → `r>2` chu kỳ 2 → `r>2.57` Chaos) trên cả **Cobweb SVG**, **Quỹ đạo `x_n`** và **Biểu đồ Phân nhánh (Bifurcation)**.
7. **🔁 Lab 7 — Hệ Sai phân 2D (Markov, Dịch bệnh SIR & Cạnh tranh):**
   - **Ma trận Markov 2×2:** Thuê xe Hà Nội–Sài Gòn, Đà Nẵng–Hội An (HK241), Sydney–Canberra, Canteen A4–C6 (HK171), VNA–VietJet, SIS HK241 — tính tự động trạng thái dừng & trị riêng `λ₁, λ₂`.
   - **Dịch bệnh SIR rời rạc:** Tính hệ số lây cơ bản `R₀ = aS₀/r`, ngày đỉnh dịch & kiểm chứng chính xác từng bước (khớp Đề HK192 `I₃ = 59.61`).
   - **Cạnh tranh Cú–Diều hâu (Lecture 1):** Minh họa điểm cân bằng nội không ổn định và quy luật loại trừ cạnh tranh.
8. **📈 Lab 8 — ODE 1D, Đường pha (Phase Line) & Giải số Euler / Heun / RK4 (Lectures 2–3):**
   - **Đường pha (Phase Line):** Hiệu ứng Allee `x(4-x)(x-1)` (Ex 3.1), Logistic Đánh bắt với thanh trượt `h` vượt ngưỡng sụp đổ `h_c = rK/4`, Hươu Everwood, HK182 `K = 10000`, Làm nguội Newton.
   - **Giải số ODE:** So sánh trực quan **Euler `O(h)` vs Heun/RK2 `O(h²)` vs RK4 `O(h⁴)` vs Nghiệm chính xác** kèm bảng chi tiết từng hệ số `k₁..k₄` (khớp Ex 3.3, HK201 Hiệu ứng nhà kính, HK182 Hồ cá).
9. **🌀 Lab 9 — Hệ ODE 2D, Mặt phẳng pha, Nullclines & Ma trận Jacobian (Lecture 4):**
   - Vẽ **trường hướng (Vector Field)**, **x-nullcline (`f=0`)**, **y-nullcline (`g=0`)**, và quỹ đạo tích phân RK4 cho Lotka–Volterra (Ex 4.1), Nguyên lý đánh bắt Volterra, Cạnh tranh 2 loài (Cùng tồn tại / Lưỡng ổn), SIR liên tục và hệ tuyến tính.
   - **Click trực tiếp vào bất kỳ điểm `(x₀, y₀)` nào trên Mặt phẳng pha** để thả thêm quỹ đạo RK4 tức thì!
   - Chọn từng điểm cân bằng để soi **Ma trận Jacobian `J(x*, y*)`**, Vết `τ`, Định thức `Δ`, trị riêng `λ₁, λ₂`, phân loại **6 kiểu cân bằng** và vị trí chấm đỏ trên **Biểu đồ Poincaré `(τ, Δ)`**.

---

### 2. Tab 2 — Ngân hàng 110 Câu hỏi Đề thi, Quiz & Slide + Trực quan Song song

- Bao quát trọn bộ **110 câu hỏi (0 trùng lặp)** chia thành **13 bộ đề** lấy từ tài liệu thật trong repo:
  - **Automata (66 câu):** Slide Ch4 + `main-4.tex` + Exo 1–2, Bộ Ôn tập 30 câu (Mai Xuân Toàn / Mã 1712–2212), HK241 (4111), HK231 (1821), HK213 (2371), HK201 (2811), HK192 (2571), HK182 (1811) / HK191 / HK171.
  - **Hệ Động lực (44 câu):** Handout HK261 4 Bài giảng + MM5, Cuối kỳ HK241 (4111/4101), Quiz 3 & Quiz 4 (HK233 & HK241), Cuối kỳ HK233 / HK191 / HK182, HK201 (Euler/RK), HK192 (SIR) & HK171 (Markov).
- Tự động vẽ sơ đồ Automaton ngay trong đề bài (`inlineFA`), **tự lưu bền vững đáp án vào `localStorage`**, hỗ trợ nút **`⚐ Đánh dấu lưu ý`** kèm ghi chú cá nhân đồng bộ 2 chiều với Kho Lưu trữ, và đồng bộ tức thì mô hình câu hỏi sang **Cửa sổ Trực quan hóa bên phải** (hỗ trợ cả 12 chế độ mô phỏng).
- **🎯 Chế độ Thi thật Toàn màn hình CBT (`#real-exam-overlay`) + 2 Đề thi thử HK261 (50 câu do Gemini tạo) + 🗄 Kho Lưu trữ (`ExamFlags`):**
  - Mở từ nút `🎯 Thi thật` trên thanh tiêu đề hoặc `🎯 Chế độ Thi thật` / `🗄 Lưu trữ (N)` ở Tab 2: gồm **6 bộ đề chính thức HCMUT** và **2 bộ Đề thi thử Cuối kỳ HK261 (`2 × 25 = 50 câu MCQ`)** gắn nhãn rõ `✨ Do Gemini tạo`.
  - Khi đang thi **ẩn hoàn toàn** tựa đề gợi ý, chủ đề, giải thích, mô phỏng và AI (vẫn hiển thị hình vẽ đề bài `inlineFA` nếu có), đi kèm đồng hồ đếm ngược, nút Tạm dừng che đề (`Pause Shield`), bản đồ câu hỏi, cắm cờ xem lại, phím tắt (`A–D`, `←/→`, `F`), tự lưu bài dở, tự nộp khi hết giờ, chấm thang `/10`, phân tích độ chính xác từng chuyên đề từ yếu → mạnh, lịch sử 20 lần thi, và **Kho Lưu trữ Câu cần lưu ý** hỗ trợ tìm kiếm/lọc/ghi chú và **thi lại riêng bộ câu đã lưu**!

---

### 3. 📦 Tab 3 — Ôn thi Bài tập lớn Assignment IAP (`CO2011-261-CC-2353284`, `seed = 687995084`)

Thiết kế chuyên sâu bám sát phạm vi **kiểm tra cá nhân & Ownership Check Cuối kỳ HK261** cho bài toán *Invigilator Assignment Problem (IAP)* với 7 phân mục tích hợp 6 mô phỏng sống:
- **🗺 Tổng quan & Luồng Repo:** Giải thích đầy đủ bối cảnh IAP, quy trình làm sạch Excel (`*_CBCT`, kiểm chứng `LTK_/DiAn_`, cặp `(MS Ca thi, Cơ sở)`, `Observed-Day Proxy`), cơ chế băm `blake2b` sinh `seed = 687995084` và 3 trọng số `(1.81, 1.45, 1.03)`, kèm **Sơ đồ Pipeline SVG tương tác (`run_all.py` → M1 → M2 → M3 → M4 → M5)**.
- **⚡ Module 1 (Logic & SAT):** Đặc tả 5 vị từ & 3 luật cứng FOL, so sánh **Direct Tổ hợp vs Bộ đếm tuần tự Sinz (2005)** có thanh trượt trực quan, **Trình kiểm chứng sống Lõi UNSAT tối tiểu 16 nguồn trên ca `S1`** (bấm gỡ bất kỳ 1 nguồn nào → lập tức chuyển `UNSAT → SAT` kèm nghiệm!) và cầu nối Logic → ILP nhị phân.
- **📊 Module 2 (Quy hoạch Nguyên ILP):** Mô hình toàn khóa 5.038 biến (73×66), tối ưu từ điển 2 vòng (giảm đỉnh `16 → 10`, phạt `627.74 → 297.97`), **Đồ thị SVG minh họa bất đẳng thức siết nguyên $d_i \ge \theta + (1 - 2\theta)(w_i - k)$**, so sánh độ nhạy trọng số và phản ví dụ bỏ luật trùng ca.
- **🤖 Module 3 (Automata & Regular → ILP):** Nút thắt 161 ngày hỗn hợp & mở rộng 8 token với 2 phép chiếu tách biệt, **Trình kiểm toán sống 4 DFA + đồ thị hiệu tiền tố $\Delta_d$**, thu gọn `1.536 → 404 → 20` & `9.216 → 2.163 → 96`, chứng minh Pumping Lemma, giải thích biến luồng liên tục $f_{ie} \in [0, 1]$ và **Sơ đồ chứng chỉ vô nghiệm `CB002` (22–23/05: cầu 8 > cung tối đa 7)**.
- **📈 Module 4 (Hệ Động lực Mệt mỏi — Hướng B):** Công thức truy hồi tuần đủ & tuần thiếu 6 ngày ($q = a^{d/7}$), phân tích Jacobian $J = aI$, 3 kịch bản 40 tuần, tối ưu ngưỡng mềm $H = 2F^*$ (`14 → 9` lượt vượt, `6.26 → 4.73`), kèm **Bộ mô phỏng chính xác trên đủ 73 cán bộ thực tế** với thanh trượt $(a, r)$ tái tạo đúng tuần hội tụ (`16 / 30 / 69`) và đáp ứng xung `+1 ca`.
- **🖥️ Module 5 (Ứng dụng Web Streamlit):** Luồng tương tác mẫu tuần 4 bước, kết quả 4 tuần thực tế (tuần `18 May` tối ưu M2 nhưng bị DFA *Rejected*), **Trình mô phỏng bật/tắt Temporal Enforcement**, cơ chế fallback an toàn ca `Terminal-Night` và kiểm tra mã băm SHA-256 cho `course_reference.json`.
- **🎯 Ngân hàng 30 Câu Kiểm tra Sở hữu (Ownership-Check MCQs) & Chế độ Thi thử:** Lọc theo từng module, giải thích chi tiết trích đúng tệp nguồn `.py`, lưu bền vững tiến độ vào `localStorage` + đồng bộ với **🌳 Cây Tiến độ** và **✨ Gia sư Gemini AI**.

---

### 4. Tab 4 & 3 Ngăn kéo Tiện ích Song song (Không làm mờ màn hình)

1. **📖 Sổ tay Lý thuyết, Công thức & 36 Dạng bài (`#theory-drawer`):**
   - 9 chương tương ứng 9 Lab, mỗi chương gồm 3 tab: **Hệ thống Lý thuyết**, **Tổng hợp Công thức**, và **4 Dạng bài tập** (Phương pháp + Ví dụ + Lời giải đóng/mở + nút nhảy thẳng sang câu đề thi mẫu ở Tab 2).
   - Tự chuyển sang **bên phải** ở Tab 3 kèm nút **`✨ Hỏi Gemini`** ngay cạnh mỗi mục đề và mỗi dạng bài.
2. **📐 Bảng Tra cứu Công thức & Top 10 Bẫy thi (`#ref-sheet-drawer`):**
   - Mở được từ **mọi tab** qua nút `📐 Công thức & Bẫy`, hiển thị **song song không chặn click / không làm mờ màn hình chính**.
   - Gồm **16 thẻ Automata**, **13 thẻ Hệ Động lực**, **3 bảng tra nhanh** (So sánh Rời rạc vs Liên tục, Bảng 6 loại Cân bằng Jacobian, Top 10 Bẫy trắc nghiệm kinh điển CO2011), tìm kiếm tức thì, nút `📋 Copy` và `▶ Thử mô phỏng`.
3. **✨ Gia sư Gemini AI (Tab 3 + Drawer AI nổi `#ai-drawer`):**
   - **BYOK an toàn 100% cục bộ (`localStorage`):** mặc định `gemini-3.5-flash-lite` + nút `🔄 DS Model` + tự động retry & fallback qua 5 model khi gặp quá tải `503/429`.
   - **Chế độ Demo tích hợp:** chưa cần API Key vẫn bấm được các chip gợi ý để thử nghiệm quiz & đồng bộ cửa sổ mô phỏng bên phải.
   - **Đồng bộ 2 chiều:** AI tự đọc trạng thái mô phỏng / đề thi / Sổ tay đang mở, điều khiển cửa sổ mô phỏng bằng `[SIM_ACTION]`, và gắn 2–3 thẻ ôn tập sâu `[STUDY_LINKS]` ở cuối mỗi câu trả lời.
4. **🎨 Studio Giao diện 4 Trục (`10 Phong cách × 20 Bảng màu`) & 🐾 Góc Trang trí Dễ thương Kéo thả (`cozy-decor.js`):**
   - **10 Phong cách hiển thị rõ nét, không "công nghiệp":** `Hiện đại`, `Hoạt hình`, `Minimalism`, `Tranh vẽ`, `Technical`, **`Thủy tinh mờ (Glassmorphism)`**, **`Retro Win95`**, **`Bảng phấn Lớp học`**, **`Giấy gấp Origami`** và **`Truyện cổ tích (Storybook)`**.
   - **20 Bảng màu (12 mới độc lạ + 8 kinh điển) & 14 Combo 1 chạm:** `🍵 Matcha Kyoto`, `🌸 Hoa Anh Đào`, `☁️ Bầu trời Ghibli`, `🏺 Gốm Đất Nung`, `🪻 Vườn Oải Hương`, `🍋 Chanh & Bạc Hà`, `🌆 Synthwave 80s`, `🌲 Rừng Đom Đóm`, `☕ Cà Phê Đêm Ấm`, `🎓 Bảng Xanh Phấn`, `🌌 Cực Quang Aurora`, `🪸 San Hô Đáy Biển` cùng 8 theme cổ điển.
   - **7 Widget trang trí dễ thương tắt/mở & kéo thả tự do (lưu vị trí `localStorage`, tự ẩn trong CBT Thi thật):** **🐱 Bé Mèo uống sữa** (click vuốt ve thả tim), **🪴 Chậu cây tưới nước** (click nở hoa 3 giai đoạn), **💌 Quote động lực** (20 câu tiếng Việt), **🧋 Ly Matcha/Trà sữa/Cà phê ấm bốc khói**, **🐰 Thỏ con trên mây**, **⏰ Pomodoro Mini (`25p / 5p / 15p`)**, và **📝 Ghi chú tạm gác (Quick Note / Parking Lot)** gồm danh sách nhắc việc/vướng bận/ý tưởng + tab nháp tự do, thu gọn thành thanh nhỏ, tự lưu `localStorage`, kèm **5 hiệu ứng nền động dịu nhẹ** (`Anh đào`, `Đom đóm`, `Tuyết rơi`, `Lá thu`, `Bong bóng`).

---

## 🔑 Cài đặt Gemini API Key (BYOK — Miễn phí & An toàn)

1. Tạo API Key miễn phí tại **[Google AI Studio](https://aistudio.google.com/app/apikey)**.
2. Mở **Tab 3 (`✨ Gia sư Gemini AI`)** hoặc nút **`🔑 Cài Key`** trong Drawer AI nổi, dán key → bấm **`💾 Lưu Key`** → **`🔌 Kiểm tra kết nối`**.
3. API Key và lịch sử hội thoại chỉ lưu trong `localStorage` của trình duyệt trên máy bạn (`hcmut_mm_sim_*`), **không qua server trung gian và không bao giờ lưu trong mã nguồn**.

---

## 📁 Cấu trúc Thư mục Dự án

```text
.
├── Math_Modelling_Studio.html          # Trang khởi động nhanh tại thư mục gốc
├── README.md                           # Tài liệu giới thiệu & hướng dẫn sử dụng
├── mm-studio/                          # Toàn bộ mã nguồn ứng dụng web tĩnh (Zero-Build)
│   ├── index.html                      # Ứng dụng tổng hợp + 11 trang chuyên đề (*.html)
│   ├── css/
│   │   ├── style.css                   # Core Layout, 4 Tab, 3 Drawer song song, Anti-Overflow
│   │   ├── themes.css                  # Theme Studio 4 trục (10 Styles × 20 Palettes × 6 Fonts)
│   │   ├── cozy-decor.css              # Widget trang trí dễ thương kéo thả & 5 nền động
│   │   └── assignment.css              # Giao diện Tab 3 BTL Assignment IAP & 6 mô phỏng tương tác
│   └── js/
│       ├── automata-engine.js          # Bộ máy thuần Automata (Regex, NFA→DFA, cl_k, GTG, Pumping, ILP)
│       ├── automata-renderer.js        # Bộ vẽ SVG Automaton & Đồ thị phân tầng DAG
│       ├── dynamics-engine.js          # Bộ máy thuần Hệ Động lực (1D/2D rời rạc, ODE 1D/2D, RK4, Jacobian)
│       ├── dynamics-renderer.js        # Bộ vẽ SVG Cobweb, Orbit, Bifurcation, Phase Line, Phase Plane, Poincaré
│       ├── exam-bank.js                # Khung Ngân hàng Đề + 66 câu Automata (Slide, Rev 1712, HK171–241)
│       ├── full-exams-data.js          # 44 câu Hệ Động lực (Lectures 1–4, Quiz 3–4, HK171–241)
│       ├── theory-notes-data.js        # Sổ tay Lý thuyết, Công thức & 36 Dạng bài tập (9 chương)
│       ├── mm-reference-data.js        # Bảng tra cứu 29 công thức & 3 bảng phân loại / Top 10 bẫy thi
│       ├── gemini-tutor.js             # Gemini BYOK Client, 5-Model Fallback, Offline Markdown+LaTeX
│       ├── dynamics-labs-ui.js         # UI Controller & SideViz cho 4 Lab Hệ Động lực (Labs 6–9)
│       ├── lecture-curriculum-part1.js # Giáo trình Từ gốc đến ngọn Phần I: Automata (Bài 1–5)
│       ├── lecture-curriculum-part2.js # Giáo trình Từ gốc đến ngọn Phần II: Hệ Động lực (Bài 6–9)
│       ├── visual-tips-data.js         # 18+1 Mẹo Đọc nhanh & Sơ đồ SVG Trực quan (gồm Mind-Map Động lực)
│       ├── math-drills-data.js         # 18+6 Bài Thực hành Tính nhanh & Bộ chấm tự động (Regex/Số/Tập hợp)
│       ├── gemini-mock-exams-data.js   # 2 Đề thi thử Cuối kỳ HK261 do Gemini tạo (50 câu MCQ)
│       ├── assignment-data.js          # Dữ liệu chuyên sâu BTL IAP (M1–M5, Hanum 2015, Rubric, 73 CBCT)
│       ├── assignment-quiz-data.js     # Ngân hàng 30+8 câu Kiểm tra Sở hữu BTL IAP (gồm Phụ lục A Brief)
│       ├── teaching-plan-extensions.js # Mở rộng Teaching Plan HK261 (+10 Cơ bản, +18 Nâng cao, 6 Bài giảng NC & Sân khấu)
│       ├── lecture-mode-ui.js          # Phòng Giảng dạy Toàn màn hình (9 Cơ bản + 6 🌟 Nâng cao)
│       ├── assignment-ui.js            # UI Controller & 6 mô phỏng tương tác cho Tab 3 BTL IAP
│       ├── progress-tree-ui.js         # 2 Thanh Tiến độ Tách biệt (📘 Cơ bản & 🌟 Nâng cao) + Cây SVG
│       ├── real-exam-ui.js             # Chế độ Thi thật CBT Toàn màn hình + Kho Lưu trữ ExamFlags
│       ├── cozy-decor.js               # 6 Widget dễ thương kéo thả (Mèo, Cây, Quote, Trà sữa, Thỏ, Pomodoro)
│       └── app.js                      # Controller trung tâm, AppBridge, 5 Lab Automata, Tab 2/4 & Drawers
├── Automata/                           # Slide gốc, main-4.tex, bài tập & đề ôn Automata
├── Dynamical System/                   # Handout HK261 4 bài giảng & slide MM5 Hệ Động lực
├── De thi cac nam/                     # Tập hợp đề thi & lời giải các học kỳ HCMUT
└── CO2011-SEM261_Teaching-Plan_HK261_v1.0.xlsx
```
