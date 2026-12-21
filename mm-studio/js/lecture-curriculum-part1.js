/* ==========================================================================
   Math Modelling Visual Studio — Full-Screen Interactive Lecture Curriculum
   PART I: AUTOMATA & FORMAL LANGUAGES (Modules 1–5)
   Deep, first-principles teaching from intuition -> formalism -> live step-by-step
   simulation -> theorems & proofs -> concept checks -> inter-chapter bridges.
   ========================================================================== */

(function (global) {
  'use strict';

  const PART1_LESSONS = [
    /* ======================================================================
       BÀI 1: NGÔN NGỮ HÌNH THỨC, BIỂU THỨC CHÍNH QUY & ĐẠI SỐ KLEENE
       ====================================================================== */
    {
      id: 'regex-lang',
      part: 'I',
      number: 1,
      title: 'Bài 1: Ngôn ngữ Hình thức, Biểu thức Chính quy & Đại số Kleene',
      shortTitle: '1. Ngôn ngữ & Regex',
      tagline: 'Từ bảng chữ cái Σ và chuỗi rỗng ε đến phép toán ngôn ngữ, Biểu thức Chính quy và bài toán tương đương',
      conceptChain: 'Bảng chữ cái Σ → Chuỗi & Độ dài → Ngôn ngữ L, ∅ vs {ε} → L^k & Bao đóng L* → Regex & Đại số Kleene → Câu hỏi: Máy nào nhận diện L(E)?',
      prereq: 'Khởi đầu Học phần I (Automata & Ngôn ngữ Hình thức)',
      leadsTo: 'Bài 2: Thực thi DFA / NFA / ε-NFA — Chuyển mô tả tĩnh thành máy tính bước-từng-bước',
      beats: [
        {
          id: 'l1-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Tại sao Khoa học Máy tính cần khái niệm "Ngôn ngữ Hình thức"?',
          narrative: `Hãy nghĩ về những công việc máy tính làm hàng tỷ lần mỗi ngày: trình biên dịch kiểm tra tên biến \`count_1\` có hợp lệ hay không, trình duyệt kiểm tra chuỗi \`user@hcmut.edu.vn\` có đúng định dạng email không, hay bộ lọc gói tin tìm chữ ký mã độc.

Điểm chung của mọi bài toán trên là gì? Ta luôn có một **tập hợp các chuỗi ký tự hợp lệ** và muốn đặt câu hỏi duy nhất:
> *"Cho trước một chuỗi ký tự $w$, liệu $w$ có thuộc tập hợp hợp lệ $L$ hay không?"*

Để trả lời câu hỏi đó một cách chặt chẽ bằng toán học (không phụ thuộc ngôn ngữ lập trình C++, Python hay Java), ta trừu tượng hóa mọi dữ liệu thành **chuỗi (string)** ghép từ một **bảng chữ cái hữu hạn $\\Sigma$**.`,
          theorem: {
            title: '🧱 Bộ ba khái niệm nguyên thủy: Bảng chữ cái, Chuỗi, Ngôn ngữ',
            body: `1. **Bảng chữ cái ($\\Sigma$):** Tập **hữu hạn, khác rỗng** các ký hiệu (VD: $\\Sigma = \\{0, 1\\}$ cho máy tính nhị phân, hoặc $\\Sigma = \\{a, b, c\\}$).\n2. **Chuỗi (String / Word):** Dãy hữu hạn các ký hiệu lấy từ $\\Sigma$. Độ dài chuỗi $w$ ký hiệu là $|w|$. Chuỗi đặc biệt có độ dài $0$ (không có ký tự nào) gọi là **chuỗi rỗng $\\varepsilon$** ($|\\varepsilon| = 0$).\n3. **Tập vũ trụ $\\Sigma^*$:** Tập hợp **tất cả** các chuỗi hữu hạn có thể ghép từ $\\Sigma$ (luôn là tập vô hạn đếm được, và luôn chứa $\\varepsilon$).\n4. **Ngôn ngữ hình thức $L$:** Bất kỳ tập con nào $L \\subseteq \\Sigma^*$.`
          },
          lookFor: `Hãy quan sát khung bên phải: thử phân biệt **ngôn ngữ rỗng $\\emptyset$** (0 phần tử) với **ngôn ngữ $\\{\\varepsilon\\}$** (1 phần tử là chuỗi rỗng) và bấm xem các phép toán $L_1 \\cup L_2$, $L_1 \\cap L_2$, $L_1 \\cdot L_2$.`,
          sim: {
            kind: 'lang-ops',
            title: 'Phòng thí nghiệm Nền tảng: Chuỗi, Tập hợp & Phép nối Ngôn ngữ',
            l1: 'e, a, ab',
            l2: 'b, ba',
            word: 'aabba',
            k: 3,
            sampleWords: ['e', 'a', 'ab', 'aabba', 'bba']
          }
        },
        {
          id: 'l1-b2',
          phase: '🧱 Nền tảng',
          phaseTone: 'cyan',
          title: 'Phân biệt cốt tử: ∅ vs {ε}, Lũy thừa Lᵏ và Bao đóng Kleene L*',
          narrative: `Trước khi xây dựng bất kỳ định lý nào, có **một cặp khái niệm gây nhầm lẫn nhiều nhất** trong toàn bộ học phần Automata: **$\\emptyset$** và **$\\{\\varepsilon\\}$**.

- Hãy tưởng tượng một ngôn ngữ như **một chiếc hộp chứa các tờ giấy** (mỗi tờ giấy ghi một chuỗi):
  - **$\\emptyset = \\{\\}$** là chiếc hộp **trống không** (không có tờ giấy nào bên trong, $|\\emptyset| = 0$).
  - **$\\{\\varepsilon\\}$** là chiếc hộp chứa **đúng 1 tờ giấy trắng** (chuỗi rỗng $\\varepsilon$ dài 0 ký tự, $|\\{\\varepsilon\\}| = 1$).

Từ phép nối hai ngôn ngữ $L_1 L_2 = \\{uv \\mid u \\in L_1, v \\in L_2\\}$, ta thấy ngay vì sao hai hộp này hành xử khác hẳn nhau:
- Lấy 1 tờ từ $L$ ghép với 1 tờ từ hộp trống $\\emptyset$: **không chọn được tờ nào từ $\\emptyset$** $\\implies L \\cdot \\emptyset = \\emptyset \\cdot L = \\emptyset$.
- Lấy 1 tờ từ $L$ ghép với tờ giấy trắng $\\varepsilon$: giữ nguyên tờ đó $\\implies L \\cdot \\{\\varepsilon\\} = \\{\\varepsilon\\} \\cdot L = L$.

Tiếp theo, lặp phép nối $k$ lần sinh ra **lũy thừa $L^k$**:
$$L^0 = \\{\\varepsilon\\}, \\qquad L^1 = L, \\qquad L^k = L^{k-1} \\cdot L$$
Hợp tất cả lũy thừa từ $0$ đến $\\infty$ sinh ra **Bao đóng Kleene $L^*$**, còn từ $1$ đến $\\infty$ sinh ra **Bao đóng dương $L^+$**:
$$L^* = \\bigcup_{k=0}^{\\infty} L^k = \\{\\varepsilon\\} \\cup L \\cup L^2 \\cup \\dots, \\qquad L^+ = \\bigcup_{k=1}^{\\infty} L^k = L \\cdot L^*$$`,
          theorem: {
            title: '💡 Hệ quả vàng: Tại sao ∅* = {ε} mà ∅⁺ = ∅?',
            body: `Áp dụng đúng định nghĩa:\n$$\\emptyset^* = \\emptyset^0 \\cup \\emptyset^1 \\cup \\emptyset^2 \\cup \\dots = \\{\\varepsilon\\} \\cup \\emptyset \\cup \\emptyset \\cup \\dots = \\{\\varepsilon\\}$$\nTrong khi đó $\\emptyset^+ = \\emptyset^1 \\cup \\emptyset^2 \\cup \\dots = \\emptyset$. Quy ước $L^0 = \\{\\varepsilon\\}$ giống hệt $0^0 = 1$ trong đại số tổ hợp: có đúng **1 cách chọn 0 chuỗi** để ghép thành chuỗi rỗng!`
          },
          lookFor: `Bên phải đang nạp bài kinh điển $L = \\{a, aab, bbc, ba\\}$ với $k = 4$. Hãy bấm thử từng nút chuỗi mẫu (\`aababbc\`, \`baaaaab\`, \`abbcaab\`) để thấy tại sao \`abbcaab\` thuộc $L^*$ (tách thành 3 mảnh) nhưng **KHÔNG** thuộc $L^4$!`,
          sim: {
            kind: 'lang-ops',
            title: 'Tách chuỗi kiểm tra w ∈ L* và w ∈ L⁴ (Bài Rev 1712 / HK192)',
            l1: 'a, aab, bbc, ba',
            l2: 'e, a, ba',
            word: 'abbcaab',
            k: 4,
            sampleWords: ['aababbc', 'baaaaab', 'abaaabba', 'abbcaab', 'e']
          },
          check: {
            question: 'Cho ngôn ngữ $L = \\emptyset$ (rỗng) và $M = \\{a\\}$. Kết quả của $(L \\cdot M^*) \\cup L^*$ bằng tập nào?',
            options: [
              '$\\emptyset$ (tập rỗng)',
              '$\\{\\varepsilon\\}$ (chứa đúng chuỗi rỗng)',
              '$\\{a\\}^*$'
            ],
            answer: 1,
            explanation: 'Vì $L = \\emptyset$, ta có $L \\cdot M^* = \\emptyset \\cdot \\{a\\}^* = \\emptyset$, còn $L^* = \\emptyset^* = \\{\\varepsilon\\}$. Do đó $\\emptyset \\cup \\{\\varepsilon\\} = \\{\\varepsilon\\}$!'
          }
        },
        {
          id: 'l1-b3',
          phase: '🔬 Cơ chế',
          phaseTone: 'violet',
          title: 'Biểu thức Chính quy (Regular Expression): Cách nén tập vô hạn thành một dòng công thức',
          narrative: `Nếu một ngôn ngữ hữu hạn như $\\{a, ab, ba\\}$, ta có thể liệt kê hết phần tử. Nhưng làm sao mô tả chính xác một tập **vô hạn** như *"tất cả chuỗi nhị phân có số bit 0 chia hết cho 2"* hay *"tất cả chuỗi trên $\\{a, b\\}$ kết thúc bằng \`ab\`"*?

Nhà toán học Stephen Kleene (1951) đề xuất **Biểu thức Chính quy (Regular Expression — Regex)**: chỉ cần **3 phép toán cơ bản** trên các nguyên tử $\\emptyset, \\varepsilon, a \\in \\Sigma$:
1. **Hợp (Union: \`+\` hoặc \`|\`):** chọn nhánh trái *hoặc* nhánh phải: $L(r + s) = L(r) \\cup L(s)$.
2. **Nối (Concatenation: viết liền):** nối chuỗi của $r$ với chuỗi của $s$: $L(rs) = L(r) \\cdot L(s)$.
3. **Lặp Kleene (Star: \`*\`):** lặp $0, 1, 2, \\dots$ lần: $L(r^*) = (L(r))^*$.

**Thứ tự ưu tiên toán tử** (giống đại số số học):
$$\\text{Ngoặc } (\\dots) \\;\\succ\\; \\text{Lặp } (*, ^+) \\;\\succ\\; \\text{Nối } (\\cdot) \\;\\succ\\; \\text{Hợp } (+)$$
Ví dụ: \`a + bc*\` có nghĩa là $a + (b \\cdot (c^*))$, **không phải** $(a + bc)^*$!`,
          lookFor: `Bên phải đang đối chiếu cặp Regex nổi tiếng của **Rev 1712 Q12**: $E_1 = ((c+a)^*(b+c))^*$ và $E_2 = (ab+cb+ac+c)^*$. Hãy xem máy tự dựng 2 minDFA và tìm **phản ví dụ ngắn nhất** chỉ ra vì sao $L(E_2) \\subsetneq L(E_1)$!`,
          sim: {
            kind: 'regex-equiv',
            title: 'So sánh Regex & Tìm Phản ví dụ ngắn nhất',
            regex1: '((c+a)*(b+c))*',
            regex2: '(ab+cb+ac+c)*',
            presets: [
              { label: 'Rev 1712 Q12 (Bao hàm thật sự)', r1: '((c+a)*(b+c))*', r2: '(ab+cb+ac+c)*' },
              { label: 'Slide 4.21: (a+b*)* vs (a+b)*', r1: '(a+b*)*', r2: '(a+b)*' },
              { label: 'HK241 Q17: a(ba)* vs (ab)*a', r1: 'a(ba)*', r2: '(ab)*a' },
              { label: 'Độ dài chẵn vs Mọi chuỗi', r1: '(a+b)*', r2: '(aa+ab+ba+bb)*' }
            ]
          }
        },
        {
          id: 'l1-b4',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'amber',
          title: 'Đại số Biểu thức Chính quy & Những Đồng nhất thức Cốt lõi',
          narrative: `Giống như trong số học ta có $(x+y)^2 = x^2 + 2xy + y^2$, trong Đại số Kleene ta có những **đồng nhất thức bất biến** giúp rút gọn những biểu thức rất rối mắt về dạng tối giản chỉ trong 2 dòng.

Hãy cùng chứng minh trực quan **2 quy tắc mạnh nhất**:

1. **Quy tắc Gộp sao (Denesting): $(r^* s^*)^* = (r + s)^*$**
   - *Chiều $\\supseteq$:* Mọi từ trong $r + s$ đều thuộc $r^* s^*$ (lấy $r = r^1 s^0$, $s = r^0 s^1$), nên lặp tùy ý chúng sẽ nằm trong $(r^* s^*)^*$.
   - *Chiều $\\subseteq$:* Mọi khối $r^* s^*$ chỉ là ghép của nhiều ký tự từ $r$ và $s$, nên chắc chắn nằm trong $(r + s)^*$.
   - *Hệ quả tức thì:* $(a + b^*)^* = (a + b)^*$ (Slide 4.21)!

2. **Quy tắc Trượt (Sliding Rule): $r(sr)^* = (rs)^* r$**
   - Hãy khai triển hai vế:
     - Vế trái: $r(\\varepsilon + sr + srsr + \\dots) = r + rsr + rsrsr + \\dots$
     - Vế phải: $(\\varepsilon + rs + rsrs + \\dots)r = r + rsr + rsrsr + \\dots$
   - Cả hai đều sinh ra dãy xen kẽ bắt đầu và kết thúc bằng $r$!

3. **Cảnh giác với Giao và Nối (Đề HK241 Q2 & HK231 Q8):**
   - Phép nối **phân phối với Hợp**: $L_1(L_2 \\cup L_3) = L_1 L_2 \\cup L_1 L_3$.
   - Nhưng phép nối **KHÔNG phân phối với Giao**! Ta chỉ luôn có $L_1(L_2 \\cap L_3) \\subseteq L_1 L_2 \\cap L_1 L_3$.
   - *Phản ví dụ 3 giây:* Chọn $L_1 = \\{a, ab\\}$, $L_2 = \\{bc\\}$, $L_3 = \\{c\\}$. Khi đó $L_2 \\cap L_3 = \\emptyset \\implies L_1(L_2 \\cap L_3) = \\emptyset$, nhưng \`abc\` $= a \\cdot bc \\in L_1 L_2$ đồng thời \`abc\` $= ab \\cdot c \\in L_1 L_3$!`,
          theorem: {
            title: '📐 Bảng Tóm tắt Đồng nhất thức Đại số Kleene',
            body: `- $r + \\emptyset = r$, $\\;r\\varepsilon = \\varepsilon r = r$, $\\;r\\emptyset = \\emptyset r = \\emptyset$, $\\;\\emptyset^* = \\varepsilon$\n- $r^* = \\varepsilon + r r^* = \\varepsilon + r^+$, $\\;(r^*)^* = r^*$\n- $(r + s)^* = (r^* s^*)^* = (r^* + s^*)^* = r^*(sr^*)^*$\n- $r(sr)^* = (rs)^* r$`
          },
          lookFor: `Hãy bấm nút **Slide 4.21** và **HK241 Q17** ở cửa sổ bên phải để kiểm chứng hai định lý vừa chứng minh bằng máy minDFA tự động, rồi thử tự gõ một cặp Regex bất kỳ của riêng bạn!`,
          sim: {
            kind: 'regex-equiv',
            title: 'Kiểm chứng Trực tiếp Các Đồng nhất thức Đại số Kleene',
            regex1: '(a+b*)*',
            regex2: '(a+b)*',
            presets: [
              { label: 'Denesting: (a+b*)* ≡ (a+b)*', r1: '(a+b*)*', r2: '(a+b)*' },
              { label: 'Sliding: a(ba)* ≡ (ab)*a', r1: 'a(ba)*', r2: '(ab)*a' },
              { label: 'Khai triển: ε + a + aab* vs ?', r1: 'ε + a + aa*', r2: 'a*' },
              { label: 'Bẫy ∅*: ∅a* + ∅* ≡ ε', r1: '∅a* + ∅*', r2: 'ε' }
            ]
          },
          bridge: `**🔗 Kết nối sang Bài 2:** Biểu thức chính quy giúp ta *mô tả* một ngôn ngữ vô hạn rất gọn, nhưng làm sao **một chiếc máy tính thực thụ** đọc chuỗi ký tự từ trái sang phải với bộ nhớ hữu hạn để quyết định *Chấp nhận* hay *Từ chối*? Đó chính là lý do ra đời của **Automaton Hữu hạn (DFA & NFA)** ở Bài 2!`
        }
      ]
    },

    /* ======================================================================
       BÀI 2: MÁY TRẠNG THÁI HỮU HẠN (DFA, NFA & ε-NFA)
       ====================================================================== */
    {
      id: 'fa-sim',
      part: 'I',
      number: 2,
      title: 'Bài 2: Máy Trạng thái Hữu hạn — DFA, NFA & ε-NFA',
      shortTitle: '2. Thực thi DFA / ε-NFA',
      tagline: 'Mô hình tính toán với bộ nhớ hữu hạn: cách máy "nhớ" thông tin bằng trạng thái và sức mạnh của tính không tất định',
      conceptChain: 'Bộ nhớ hữu hạn → DFA 5-bộ (Q,Σ,δ,q₀,F) → Hàm chuyển mở rộng δ* → Bẫy Trap State → NFA (rẽ nhánh song song) → ε-NFA & ε-closure',
      prereq: 'Bài 1: Bảng chữ cái Σ, chuỗi w, ngôn ngữ L',
      leadsTo: 'Bài 3: Chuyển đổi NFA / ε-NFA → DFA (Subset Construction)',
      beats: [
        {
          id: 'l2-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Bộ nhớ Hữu hạn: Trạng thái chính là "Tóm tắt Quá khứ"',
          narrative: `Hãy tưởng tượng một máy bán nước tự động nhận xu 5k và 10k, cần đủ 15k để nhả lon nước. Máy không cần lưu lại cả lịch sử *"khách bỏ 5k lúc 8:01 rồi 10k lúc 8:02"*. Thứ duy nhất nó cần **nhớ** là tổng tiền hiện tại: \`0k\`, \`5k\`, \`10k\`, hay \`≥15k\`.

Đó chính là triết lý sâu xa nhất của **Automaton Hữu hạn (Finite Automaton — FA)**:
> **Mỗi trạng thái $q \\in Q$ đại diện cho một "lớp lịch sử" mà máy cần ghi nhớ sau khi đọc tiền tố của chuỗi.**

Vì số trạng thái $|Q|$ là **hữu hạn**, một DFA chỉ có thể lưu được một lượng thông tin hữu hạn (ví dụ: *số dư khi chia cho 3*, *2 ký tự cuối vừa đọc*, *đã thấy chuỗi con \`001\` hay chưa*). Nó **không thể** đếm tới vô cùng (như đếm chính xác $n$ chữ \`a\` để so với $n$ chữ \`b\` — điều ta sẽ chứng minh chặt chẽ ở Bài 5 bằng Bổ đề Bơm!).`,
          theorem: {
            title: '🧱 Định nghĩa Hình thức của DFA (Deterministic Finite Automaton)',
            body: `Một **DFA** là một bộ 5 thành phần $M = (Q, \\Sigma, \\delta, q_0, F)$:\n- $Q$: tập **hữu hạn** các trạng thái.\n- $\\Sigma$: bảng chữ cái đầu vào.\n- $\\delta: Q \\times \\Sigma \\to Q$: hàm chuyển trạng thái **tất định** — ở mỗi trạng thái $q$, với mỗi ký tự $a \\in \\Sigma$, có **đúng 1** (với Complete DFA) hoặc **tối đa 1** (với Partial DFA) trạng thái kế tiếp.\n- $q_0 \\in Q$: **duy nhất 1** trạng thái khởi đầu (mũi tên trỏ từ ngoài vào).\n- $F \\subseteq Q$: tập trạng thái chấp nhận / kết thúc (vòng tròn đôi).`
          },
          lookFor: `Bên phải là **DFA Slide 4.23** ($q_0, q_1, q_2$). Hãy bấm **Bước sau ▶** hoặc click thẳng vào từng ô trên băng chữ \`aaaabaaaa\` để thấy máy chạy qua đúng 1 trạng thái duy nhất ở mỗi bước, và click vào các nút $q_0, q_1, q_2$ trên đồ thị để soi cung vào/ra!`,
          sim: {
            kind: 'fa-trace',
            title: 'Mô phỏng DFA Slide 4.23 — Truy vết từng ký tự',
            preset: 'slide423',
            word: 'aaaabaaaa',
            sampleWords: ['b', 'aaaabaaaa', 'abb', 'bb', 'baab', 'e']
          }
        },
        {
          id: 'l2-b2',
          phase: '🔬 Cơ chế',
          phaseTone: 'cyan',
          title: 'Hàm chuyển mở rộng δ* và Vai trò của Trạng thái Chết (Trap / Dead State)',
          narrative: `Để định nghĩa toán học chuỗi nào được DFA chấp nhận, ta mở rộng hàm $\\delta$ từ 1 ký tự sang **cả chuỗi $w$** bằng đệ quy:
$$\\delta^*(q, \\varepsilon) = q, \\qquad \\delta^*(q, wa) = \\delta(\\delta^*(q, w), a)$$
Một chuỗi $w \\in \\Sigma^*$ được DFA $M$ chấp nhận khi và chỉ khi $\\delta^*(q_0, w) \\in F$. Ngôn ngữ của máy là $L(M) = \\{w \\in \\Sigma^* \\mid \\delta^*(q_0, w) \\in F\\}$.

**Bẫy kinh điển cần hiểu rõ — Trạng thái chết (Trap / Dead State):**
Xét DFA 6 trạng thái của **Đề HK241 Câu 5** bên phải: nếu ký tự đầu tiên là \`1\`, máy rơi ngay vào trạng thái \`q2\`. Từ \`q2\`, dù đọc \`0\` hay \`1\` nó vẫn tự lặp mãi tại \`q2\` và **không bao giờ thoát ra để đến trạng thái kết thúc \`q5\`**!
- Trạng thái \`q2\` như vậy gọi là **Trap state (nút chết / trạng thái bẫy)**.
- **Lưu ý quan trọng:** Một DFA có trap state **vẫn là một Complete DFA hoàn toàn hợp lệ** (thậm chí *bắt buộc* phải giữ trap state khi bạn muốn lấy phần bù $\\overline{L}$!).`,
          lookFor: `Bên phải là DFA của **Đề HK241 Câu 5**. Hãy bấm lần lượt 2 chuỗi \`0000\` (được chấp nhận) và \`1000\` (rơi ngay vào nút chết \`q2\` ở bước 1!) để quan sát trực quan cơ chế bẫy trạng thái.`,
          sim: {
            kind: 'fa-trace',
            title: 'Trạng thái chết (Trap State q2) trong Đề HK241 Câu 5',
            preset: 'hk241_q5',
            word: '1000',
            sampleWords: ['0000', '010010', '1000', '001']
          }
        },
        {
          id: 'l2-b3',
          phase: '🔬 Cơ chế',
          phaseTone: 'violet',
          title: 'NFA (Không tất định): Khi máy được phép "phân thân" chạy song song',
          narrative: `Thiết kế DFA trực tiếp đôi khi rất vất vả vì ở mọi trạng thái bạn phải xét hết mọi tình huống. Giả sử ta cần nhận diện *"chuỗi kết thúc bằng \`01\`"* hoặc *"chữ cái thứ 3 từ cuối là \`a\`"* — khi đọc đến một chữ \`a\`, ta **chưa biết** đó có phải chữ thứ 3 từ cuối hay không!

**NFA (Nondeterministic Finite Automaton)** giải phóng ta khỏi ràng buộc cứng nhắc của DFA bằng 3 tự do:
1. Từ một trạng thái $q$, cùng một ký tự $a$ có thể có **nhiều cung đi tới nhiều trạng thái** (hoặc **không có cung nào** — nhánh đó tự chết!).
2. Hàm chuyển có dạng $\\delta: Q \\times \\Sigma \\to \\mathcal{P}(Q)$ (trả về **tập con** các trạng thái).
3. **Quy tắc chấp nhận lạc quan (Existential acceptance):** Máy chấp nhận chuỗi $w$ nếu **tồn tại ít nhất MỘT nhánh chạy** kết thúc tại một trạng thái trong $F$ (tức $\\delta^*(q_0, w) \\cap F \\neq \\emptyset$).

Cách hình dung chính xác nhất: ở mỗi bước, NFA **nhân bản chính mình** để thử đồng thời mọi nhánh hợp lệ; nếu nhánh nào tắc đường thì nhánh đó biến mất, còn lại tập trạng thái đang sống $S_i \\subseteq Q$.`,
          lookFor: `Bên phải là **NFA Rev 1712** ($q_0=0, F=\\{1,2\\}$). Chú ý tại trạng thái \`3\`, ký tự \`a\` rẽ cùng lúc sang **cả \`0\` lẫn \`1\`**! Hãy bấm từng bước trên chuỗi \`aabba\` để xem tập trạng thái sống \`{0} → ... → {0, 1}\` phân thân và kết thúc tại \`{0, 1}\` (chứa \`1 ∈ F\` ⇒ CHẤP NHẬN!).`,
          sim: {
            kind: 'fa-trace',
            title: 'NFA Phân thân Song song — Đề Rev 1712 (Practice 2.10)',
            preset: 'rev1712',
            word: 'aabba',
            sampleWords: ['b', 'aabb', 'aabba', 'bba', 'aaa']
          }
        },
        {
          id: 'l2-b4',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'amber',
          title: 'ε-NFA & Khái niệm ε-closure: Bước nhảy miễn phí không cần đọc ký tự',
          narrative: `Ta mở rộng NFA thêm một bước nữa: cho phép cung mang nhãn **$\\varepsilon$** — máy có thể **tự nhảy sang trạng thái khác mà không tiêu thụ ký tự đầu vào nào**. Vì sao cung $\\varepsilon$ lại cực kỳ hữu ích? Vì nó cho phép ta **dán ghép** các automaton nhỏ thành automaton lớn một cách tự động (thuật toán Thompson chuyển Regex $\\to$ $\\varepsilon$-NFA dùng chính các cung $\\varepsilon$ này!).

Để theo dõi tập trạng thái của $\\varepsilon$-NFA một cách không sót nhánh, ta định nghĩa phép toán nền tảng **$\\varepsilon$-closure**:`,
          theorem: {
            title: '📐 Định nghĩa ε-closure và Quy tắc Truy vết ε-NFA',
            body: `- **$\\varepsilon\\text{-closure}(q)$:** Tập tất cả các trạng thái có thể đi tới từ $q$ bằng **0, 1 hoặc nhiều bước $\\varepsilon$** (luôn chứa chính $q$!).\n- Mở rộng cho tập trạng thái $S$: $\\varepsilon\\text{-closure}(S) = \\bigcup_{q \\in S} \\varepsilon\\text{-closure}(q)$.\n- **Khởi đầu:** $S_0 = \\varepsilon\\text{-closure}(\\{q_0\\})$ (chú ý: ngay trước khi đọc ký tự nào, máy đã lan theo mọi cung $\\varepsilon$!).\n- **Mỗi bước đọc ký tự $a$:** $S_{i+1} = \\varepsilon\\text{-closure}\\big(\\text{move}(S_i, a)\\big)$.`
          },
          lookFor: `Quan sát **$\\varepsilon$-NFA Slide 4.44** bên phải: ở **Bước 0** (chưa đọc ký tự nào!), máy đã tự lan từ \`0\` sang \`{0, 1, 3}\` nhờ 2 cung $\\varepsilon$! Hãy bấm từng bước trên chuỗi \`ab\` và \`b\` để thấy cung $\\varepsilon$ tự kích hoạt ở cả đầu lẫn cuối (\`2 —ε→ 4\`)!`,
          sim: {
            kind: 'fa-trace',
            title: 'ε-NFA Slide 4.44 — Lan truyền tự động qua ε-closure',
            preset: 'slide444_enfa',
            word: 'ab',
            sampleWords: ['b', 'a', 'ab', 'aba', 'e']
          },
          check: {
            question: 'Trong ε-NFA Slide 4.44 (có cung 0—ε→1, 0—ε→3, 1—a→2, 2—ε→4), tại sao chuỗi chỉ gồm 1 chữ `a` lại được CHẤP NHẬN?',
            options: [
              'Vì trạng thái 2 là trạng thái chấp nhận',
              'Vì từ 0 nhảy ε→1, đọc `a` sang 2, rồi nhảy tiếp ε→4 ∈ F!',
              'Vì máy bỏ qua chữ `a`'
            ],
            answer: 1,
            explanation: 'Chính xác! S₀ = ε-cl({0}) = {0, 1, 3}. Đọc `a` cho move = {2}, lấy ε-cl({2}) = {2, 4}. Vì 4 ∈ F nên chuỗi `a` được chấp nhận!'
          },
          bridge: `**🔗 Kết nối sang Bài 3:** NFA và $\\varepsilon$-NFA cho phép phân thân và nhảy $\\varepsilon$ rất linh hoạt — vậy liệu NFA có **mạnh hơn** DFA không (tức nhận diện được nhiều ngôn ngữ hơn)? Câu trả lời gây bất ngờ ở Bài 3 là **KHÔNG**! Ta sẽ chứng minh định lý kinh điển bằng thuật toán **Subset Construction**.`
        }
      ]
    },

    /* ======================================================================
       BÀI 3: CHUYỂN ĐỔI NFA / ε-NFA → DFA (SUBSET CONSTRUCTION)
       ====================================================================== */
    {
      id: 'nfa-dfa',
      part: 'I',
      number: 3,
      title: 'Bài 3: Định lý Tương đương NFA ≡ DFA & Thuật toán Tập con',
      shortTitle: '3. NFA → DFA (Tập con)',
      tagline: 'Chứng minh tính không tất định không làm tăng sức mạnh biểu diễn, hiểu cận trên 2^N và bẫy phần bù trên NFA',
      conceptChain: 'Tập trạng thái đang sống S ⊆ Q_N → Biến mỗi tập con thành 1 trạng thái DFA → Công thức δ_D(S,a) = ε-cl(move(S,a)) → Định lý |Q_D| ≤ 2^|Q_N| → Bẫy lấy phần bù NFA',
      prereq: 'Bài 2: Tập trạng thái sống của NFA & phép toán ε-closure',
      leadsTo: 'Bài 4: Tối tiểu hóa DFA (Myhill–Nerode cl_k) & Phép toán Tích',
      beats: [
        {
          id: 'l3-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Ý tưởng Thiên tài của Rabin & Scott (1959): Biến "Tập trạng thái" thành "Một trạng thái"',
          narrative: `Ở Bài 2, bạn đã thấy một bí mật rất đẹp: dù NFA có phân thân thành bao nhiêu nhánh song song đi nữa, tại mỗi thời điểm tập tất cả các trạng thái đang sống của nó cũng chỉ là **một tập con $S \\subseteq Q_N$**.

Nếu NFA có $N = |Q_N|$ trạng thái, có tối đa bao nhiêu tập con khác nhau của $Q_N$?
Câu trả lời từ toán rời rạc: **hữu hạn — tối đa đúng $2^N$ tập con** (kể cả tập rỗng $\\emptyset$)!

Rabin và Scott nhận ra một ý tưởng làm thay đổi cả ngành Khoa học Máy tính (giải thưởng Turing 1976):
> *"Thay vì để máy phân thân, ta xây một chiếc DFA mà **mỗi nút của DFA mang tên của nguyên một tập con $S \\subseteq Q_N$**. Khi đọc ký tự $a$, DFA chỉ cần chuyển **tất định** từ nút $S$ sang đúng 1 nút duy nhất là tập hợp tất cả đích đến $S' = \\varepsilon\\text{-cl}(\\text{move}(S, a))$!"*`,
          theorem: {
            title: '📐 Định lý Tương đương Rabin–Scott (Subset Construction)',
            body: `Với mọi $\\varepsilon$-NFA $N = (Q_N, \\Sigma, \\delta_N, q_0, F_N)$, tồn tại Complete DFA $D = (Q_D, \\Sigma, \\delta_D, S_0, F_D)$ sao cho **$L(D) = L(N)$**:\n- $Q_D \\subseteq \\mathcal{P}(Q_N)$ (chỉ sinh các tập con đến được từ $S_0$ bằng BFS, nên $|Q_D| \\le 2^{|Q_N|}$).\n- $S_0 = \\varepsilon\\text{-closure}(\\{q_0\\})$.\n- $\\delta_D(S, a) = \\varepsilon\\text{-closure}\\Big(\\bigcup_{q \\in S} \\delta_N(q, a)\\Big)$.\n- $F_D = \\{S \\in Q_D \\mid S \\cap F_N \\neq \\emptyset\\}$ (chỉ cần chứa **ít nhất 1** trạng thái kết thúc của NFA!).`
          },
          lookFor: `Hãy bấm nút **Bước sau ▶** ở khung mô phỏng bên phải để theo dõi từng tập con của **NFA Slide 4.45** được sinh ra theo BFS: mỗi bước bạn sẽ thấy tập trạng thái tương ứng phát sáng đồng thời trên NFA gốc và DFA kết quả!`,
          sim: {
            kind: 'subset-step',
            title: 'Chạy từng bước Subset Construction — Slide 4.45',
            preset: 'slide445',
            includeDeadState: true
          }
        },
        {
          id: 'l3-b2',
          phase: '🔬 Cơ chế',
          phaseTone: 'cyan',
          title: 'Thực hành Chuyên sâu: ε-NFA có cung ε (Slide 4.44) & Bài Rev 1712',
          narrative: `Khi chuyển đổi **$\\varepsilon$-NFA** sang DFA bằng tay trong phòng thi, lỗi sai chiếm 80% số lần mất điểm là **quên lấy $\\varepsilon$-closure** ở một trong hai chỗ:
1. **Ngay ở trạng thái bắt đầu $S_0$:** Phải lấy $S_0 = \\varepsilon\\text{-closure}(\\{q_0\\})$, tuyệt đối không lấy mỗi $\\{q_0\\}$! Nếu $S_0$ đã chứa trạng thái chấp nhận thì $S_0 \\in F_D$ (tức máy chấp nhận chuỗi rỗng $\\varepsilon$).
2. **Sau mỗi bước đọc ký tự $a$:** Luôn tính $\\text{move}(S, a)$ trước, rồi **lập tức lấy $\\varepsilon$-closure của tập vừa tìm được**.

Một điểm tinh tế thứ hai trong đề thi HCMUT là **quy ước đếm trạng thái chết $\\emptyset$**:
- Nếu ta chuyển $\\text{move}(S, a) = \\emptyset$ sang trạng thái đặc biệt $\\emptyset$ (có tự lặp cho mọi ký tự), ta thu được **Complete DFA**.
- Nếu bỏ qua cung đi tới $\\emptyset$, ta thu được **Partial DFA** ít hơn đúng **1 trạng thái**.`,
          lookFor: `Bên phải đang mở **Rev 1712 NFA** (4 trạng thái). Hãy thử **bật/tắt ô "Bao gồm trạng thái chết ∅"** để xem trực tiếp: với Rev 1712 không có cung nào đi về $\\emptyset$, nên cả 2 quy ước đều ra đúng **7 trạng thái DFA** (và nếu tối tiểu hóa sẽ còn **5 trạng thái**)! Sau đó bấm chuyển sang **Slide 4.44 (ε-NFA)** để xem hiệu ứng $\\varepsilon$-closure.`,
          sim: {
            kind: 'subset-step',
            title: 'Khám phá quy ước nút chết ∅ & ε-closure',
            preset: 'rev1712',
            includeDeadState: true,
            altPresets: [
              { key: 'rev1712', label: 'Rev 1712 (4 → 7)' },
              { key: 'slide444_enfa', label: 'Slide 4.44 ε-NFA' },
              { key: 'slide456', label: 'Slide 4.56 (3 → 5)' },
              { key: 'hk182_nfa', label: 'HK182 NFA' }
            ]
          }
        },
        {
          id: 'l3-b3',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'amber',
          title: 'Tại sao KHÔNG ĐƯỢC đảo tập F trực tiếp trên NFA để lấy phần bù?',
          narrative: `Một sinh viên nhìn vào DFA thấy: *"Đảo $F$ thành $Q \\setminus F$ là ra ngôn ngữ bù $\\overline{L}$ ngay!"* — rồi làm y hệt trên NFA. **Đó là một sai lầm chết người!** Hãy chứng minh tại sao bằng chính định nghĩa:

- Với **Complete DFA**, mỗi chuỗi $w$ đi tới **đúng 1** trạng thái $q$. Vì thế:
  $$w \\notin L(M) \\iff q \\notin F \\iff q \\in Q \\setminus F$$
  Nên đảo $F \\leftrightarrow Q \\setminus F$ trên Complete DFA cho **chính xác** $\\overline{L(M)}$.
- Với **NFA**, một chuỗi $w$ có thể đi tới **2 trạng thái cùng lúc**, ví dụ $\\{q_1, q_2\\}$ với $q_1 \\in F$ và $q_2 \\notin F$:
  - Ở NFA gốc: vì $q_1 \\in F$ nên $w$ **ĐƯỢC CHẤP NHẬN** ($w \\in L$).
  - Nếu đảo $F$ trực tiếp: lúc này $q_2 \\in F'$, nên nhánh đi tới $q_2$ **VẪN CHẤP NHẬN** $w$! Kết quả $w$ thuộc cả máy gốc lẫn máy "đảo $F$" — hoàn toàn sai!
  - Thậm chí tệ hơn: nếu một chuỗi $w$ bị **chết giữa chừng** ($\\delta^*(q_0, w) = \\emptyset$), thì dù đảo $F$ thế nào máy vẫn trả về $\\emptyset$ nên vẫn từ chối $w$ (dù đáng ra $w \\in \\overline{L}$ phải được chấp nhận!).

**Quy trình duy nhất đúng toán học để lấy phần bù của NFA:**
$$\\text{NFA} \\;\\xrightarrow{\\text{Subset Construction + Trap } \\emptyset}\\; \\text{Complete DFA} \\;\\xrightarrow{F \\leftrightarrow Q \\setminus F}\\; \\text{Complement DFA}$$`,
          lookFor: `Hãy xem **Slide 4.56 NFA** bên phải với tùy chọn **Bao gồm nút chết ∅**: bạn sẽ thấy nút chết \`∅\` xuất hiện rõ ràng trong bảng tập con — khi lấy phần bù, chính nút \`∅\` này trở thành trạng thái CHẤP NHẬN!`,
          sim: {
            kind: 'subset-step',
            title: 'Slide 4.56: Vai trò sống còn của nút chết ∅ khi lấy Phần bù',
            preset: 'slide456',
            includeDeadState: true
          },
          check: {
            question: 'Nếu một NFA có 5 trạng thái, số trạng thái tối đa (cận trên chặt lý thuyết) của Complete DFA tương đương sau Subset Construction là bao nhiêu?',
            options: [
              '5 trạng thái',
              '25 trạng thái ($5^2$)',
              '32 trạng thái ($2^5$)'
            ],
            answer: 2,
            explanation: 'Mỗi trạng thái của DFA là một tập con của tập 5 trạng thái NFA. Số tập con tối đa của tập $N$ phần tử là $2^N = 2^5 = 32$ (kể cả $\\emptyset$). Trong thực tế nhiều tập con không đến được từ $S_0$ nên số trạng thái thực tế thường nhỏ hơn $2^N$.'
          },
          bridge: `**🔗 Kết nối sang Bài 4:** Subset Construction biến mọi NFA thành DFA, nhưng cái giá phải trả là DFA kết quả thường **cồng kềnh dư thừa** (ví dụ Rev 1712 sinh ra 7 trạng thái trong khi thực chất chỉ cần 5!). Làm thế nào nén một DFA bất kỳ xuống **kích thước nhỏ nhất có thể**, và liệu máy tối tiểu có **duy nhất** không? Bài 4 sẽ giải đáp trọn vẹn bằng **Định lý Myhill–Nerode**!`
        }
      ]
    },

    /* ======================================================================
       BÀI 4: TỐI TIỂU HÓA DFA (MYHILL-NERODE cl_k) & PHÉP TOÁN TÍCH
       ====================================================================== */
    {
      id: 'min-dfa',
      part: 'I',
      number: 4,
      title: 'Bài 4: Tối tiểu hóa DFA (Định lý Myhill–Nerode) & Phép toán Đóng',
      shortTitle: '4. Tối tiểu hóa & Tích',
      tagline: 'Khi nào 2 trạng thái "như nhau"? Thuật toán phân hoạch cl_k, tính duy nhất của minDFA và Product Automaton',
      conceptChain: 'Trạng thái không đến được → Quan hệ tương đương hậu tố (p ≡ q) → Phân hoạch tinh dần cl₀→cl₁→...→clₙ → Định lý Myhill–Nerode (minDFA duy nhất) → Tích Q₁×Q₂ (∪, ∩, \\, △)',
      prereq: 'Bài 3: Complete DFA & tính tương đương NFA ≡ DFA',
      leadsTo: 'Bài 5: Chuyển ngược FA → Regex (GTG/Arden), Pumping Lemma & ILP',
      beats: [
        {
          id: 'l4-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Khi nào hai trạng thái của DFA có thể "gộp làm một"?',
          narrative: `Giả sử bạn và người bạn của mình đang đứng ở hai trạng thái khác nhau $p$ và $q$ trong cùng một DFA. Sau đó ta thử đưa **mọi chuỗi tương lai $w \\in \\Sigma^*$ có thể tưởng tượng được** cho cả hai cùng đọc:
- Nếu với **mọi** $w \\in \\Sigma^*$, việc xuất phát từ $p$ chấp nhận $w$ **khi và chỉ khi** xuất phát từ $q$ cũng chấp nhận $w$:
  $$p \\equiv q \\iff \\forall w \\in \\Sigma^*:\\; \\delta^*(p, w) \\in F \\iff \\delta^*(q, w) \\in F$$
thì đứng ở góc nhìn bên ngoài, **không có bất kỳ phép thử nào phân biệt nổi $p$ và $q$!** Ta gọi $p$ và $q$ là hai trạng thái **tương đương (indistinguishable)** và hoàn toàn có thể **gộp chúng thành một trạng thái duy nhất**.

Ngược lại, chỉ cần tồn tại **1 chuỗi phân biệt $w$** mà từ $p$ dẫn tới Accept còn từ $q$ dẫn tới Reject, thì $p \\not\\equiv q$ (phải tách rời nhau).

**Bước dọn dẹp bắt buộc trước tiên:** Mọi trạng thái **không đến được từ $q_0$** (unreachable) không bao giờ tham gia xử lý chuỗi nào, nên phải **xóa sạch trước khi gộp**!`,
          theorem: {
            title: '📐 Định lý Myhill–Nerode & Tính Duy nhất của minDFA',
            body: `1. Quan hệ $\\equiv$ là một quan hệ tương đương chia tập trạng thái đến được $Q_{\\text{reach}}$ thành các **lớp tương đương** rời nhau.\n2. Nếu xây dựng DFA thương bằng cách lấy **mỗi lớp tương đương làm 1 trạng thái**, ta thu được **DFA tối tiểu (minDFA)** có ít trạng thái nhất có thể.\n3. **Tính duy nhất:** Mọi ngôn ngữ chính quy $L$ đều có **DUY NHẤT một Complete minDFA** (sai khác chỉ ở cách đặt tên nút). Hệ quả: $L(M_1) = L(M_2) \\iff \\text{minDFA}(M_1) \\cong \\text{minDFA}(M_2)$!`
          },
          lookFor: `Bên phải là **DFA 9 trạng thái kinh điển Slide 4.55** ($q_0 = 0, F = \\{1, 6\\}$). Hãy bấm từng vòng **Vòng 0 → Vòng 1 → Vòng 2** để chứng kiến 9 trạng thái tự động gom lại thành đúng **4 lớp tương đương** \`{0,5,8}, {1,6}, {2,4}, {3,7}\`!`,
          sim: {
            kind: 'min-dfa-step',
            title: 'Tối tiểu hóa từng vòng cl₀ → cl₂ (Slide 4.55: 9 → 4)',
            preset: 'slide455'
          }
        },
        {
          id: 'l4-b2',
          phase: '🔬 Cơ chế',
          phaseTone: 'cyan',
          title: 'Thuật toán Bảng phân hoạch clₖ (Partition Refinement): Tại sao luôn dừng?',
          narrative: `Ta không thể thử hết vô hạn chuỗi $w \\in \\Sigma^*$ bằng tay. Thay vào đó, ta phân biệt trạng thái theo **độ dài chuỗi phân biệt tăng dần**:

- **Vòng 0 ($\\text{cl}_0$ — phân biệt bằng chuỗi rỗng $\\varepsilon$, độ dài 0):**
  - Mọi trạng thái không kết thúc ($Q \\setminus F$) vào **Lớp 1**.
  - Mọi trạng thái kết thúc ($F$) vào **Lớp 2**.
- **Vòng $k$ ($\\text{cl}_k$ — phân biệt bằng chuỗi độ dài $\\le k$):**
  - Hai trạng thái $p, q$ nằm cùng lớp ở vòng $k$ khi và chỉ khi:
    1. Chúng đã cùng lớp ở vòng $k-1$: $\\text{cl}_{k-1}(p) = \\text{cl}_{k-1}(q)$, **VÀ**
    2. Với mọi ký tự $a \\in \\Sigma$, đích đến của chúng cũng cùng lớp ở vòng $k-1$: $\\text{cl}_{k-1}(\\delta(p, a)) = \\text{cl}_{k-1}(\\delta(q, a))$.
  - Do đó ta chỉ cần viết **bộ chữ ký** $(\\text{cl}_{k-1}(s),\\; \\text{cl}_{k-1}(\\delta(s, a)),\\; \\text{cl}_{k-1}(\\delta(s, b)), \\dots)$: giống chữ ký $\\implies$ cùng số lớp mới!

**Tại sao thuật toán chắc chắn dừng sau tối đa $|Q| - 1$ bước?**
Mỗi vòng không dừng phải tách ít nhất 1 lớp thành 2 lớp, tức số lớp tăng lên tối thiểu $+1$. Vì tổng số lớp không bao giờ vượt quá $|Q|$, thuật toán **bắt buộc phải chạm điểm bất động** ($\\text{số lớp cl}_k = \\text{số lớp cl}_{k-1}$) và dừng lại với phân hoạch tối tiểu chính xác!`,
          lookFor: `Hãy chuyển qua các đề thi thật ngay ở thanh nút bên phải (**HK231 Q19: 7→5**, **HK192 Q11: 5→4**, **Rev 1712 Q13**) và bước qua từng vòng \`cl_k\` để rèn thuần thục kỹ năng kẻ bảng đi thi!`,
          sim: {
            kind: 'min-dfa-step',
            title: 'Luyện Bảng phân hoạch clₖ trên các Đề thi thật HCMUT',
            preset: 'hk231_q19',
            altPresets: [
              { key: 'hk231_q19', label: 'HK231 Q19 (7→5)' },
              { key: 'slide455', label: 'Slide 4.55 (9→4)' },
              { key: 'hk192_q11', label: 'HK192 Q11 (5→4)' },
              { key: 'rev1712_q13', label: 'Rev 1712 Q13' }
            ]
          }
        },
        {
          id: 'l4-b3',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'violet',
          title: 'Product Automaton (Q₁ × Q₂): Chứng minh Ngôn ngữ Chính quy ĐÓNG dưới mọi Phép toán Tập hợp',
          narrative: `Giả sử $L_1$ và $L_2$ đều là ngôn ngữ chính quy, nhận diện bởi hai Complete DFA $M_1 = (Q_1, \\Sigma, \\delta_1, q_{01}, F_1)$ và $M_2 = (Q_2, \\Sigma, \\delta_2, q_{02}, F_2)$. Làm sao chứng minh $L_1 \\cap L_2$, $L_1 \\cup L_2$, $L_1 \\setminus L_2$ cũng là ngôn ngữ chính quy?

Ý tưởng đẹp đến ngỡ ngàng: **chạy song song cả hai máy $M_1$ và $M_2$ trên cùng một chuỗi vào!**
Ta tạo ra **Automaton Tích (Product Automaton)** có tập trạng thái là tích Đề-các $Q_1 \\times Q_2$:
- Khởi đầu tại cặp $(q_{01}, q_{02})$.
- Khi đọc ký tự $a$, cả hai thành phần cùng bước một nhịp:
  $$\\delta\\big((p, q), a\\big) = \\big(\\delta_1(p, a),\\; \\delta_2(q, a)\\big)$$
- Điều kỳ diệu là **cùng một đồ thị $Q_1 \\times Q_2$ đó**, chỉ cần đổi **điều kiện tập chấp nhận $F$**, ta thu được NGAY 4 phép toán khác nhau:
  - **Giao ($L_1 \\cap L_2$):** $F = \\{(p, q) \\mid p \\in F_1 \\land q \\in F_2\\}$
  - **Hợp ($L_1 \\cup L_2$):** $F = \\{(p, q) \\mid p \\in F_1 \\lor q \\in F_2\\}$
  - **Hiệu ($L_1 \\setminus L_2$):** $F = \\{(p, q) \\mid p \\in F_1 \\land q \\notin F_2\\}$
  - **Hiệu đối xứng ($L_1 \\triangle L_2$):** $F = \\{(p, q) \\mid (p \\in F_1) \\neq (q \\in F_2)\\}$ — dùng để **kiểm tra tương đương $L_1 = L_2 \\iff L_1 \\triangle L_2 = \\emptyset$**!`,
          lookFor: `Ở khung bên phải (ví dụ **Slide 4.62**: $L_1 =$ kết thúc bằng \`a\`, $L_2 =$ bắt đầu bằng \`b\`), hãy bấm lần lượt các nút **Giao (∩)**, **Hợp (∪)**, **Hiệu (\\)**, **Hiệu đối xứng (△)** và **Phần bù** để thấy cùng một bộ máy tích biến hóa ra đủ 5 ngôn ngữ khác nhau!`,
          sim: {
            kind: 'product-op',
            title: 'Khám phá 5 Phép toán Đóng trên Product Automaton',
            regex1: '(a+b)*a',
            regex2: 'b(a+b)*',
            op: 'intersect'
          },
          check: {
            question: 'Cho $L_1$ có minDFA 2 trạng thái (số bit `0` chẵn) và $L_2$ có minDFA 2 trạng thái (số bit `1` lẻ — Đề HK201 Q23). Automaton tích cho $L_1 \\cup L_2$ có bao nhiêu trạng thái chấp nhận?',
            options: [
              '1 trạng thái (chỉ cặp `(E0, O1)`)',
              '2 trạng thái',
              '3 trạng thái (`(E0, E1)`, `(E0, O1)`, `(O0, O1)`)'
            ],
            answer: 2,
            explanation: '4 cặp trạng thái là `(E0, E1)`, `(E0, O1)`, `(O0, E1)`, `(O0, O1)`. Với phép HỢP ($p \\in F_1$ HOẶC $q \\in F_2$), chỉ duy nhất `(O0, E1)` không thỏa cả 2 điều kiện ⇒ còn đúng **3 trạng thái chấp nhận**!'
          },
          bridge: `**🔗 Kết nối sang Bài 5:** Ta đã đi được một nửa vòng tròn Định lý Kleene: $\\text{Regex} \\to \\varepsilon\\text{-NFA} \\to \\text{DFA} \\to \\text{minDFA}$. Ở Bài 5, ta sẽ **khép kín vòng tròn** bằng cách chuyển ngược **FA → Regex** (Khử trạng thái GTG & Bổ đề Arden), tìm **ranh giới của ngôn ngữ chính quy** (Bổ đề Bơm), và ứng dụng DFA vào **Tối ưu hóa ILP**!`
        }
      ]
    },

    /* ======================================================================
       BÀI 5: FA → REGEX (GTG & ARDEN), PUMPING LEMMA & REGULAR → ILP
       ====================================================================== */
    {
      id: 'fa-regex',
      part: 'I',
      number: 5,
      title: 'Bài 5: Định lý Kleene (FA → Regex), Bổ đề Bơm & Regular → ILP',
      shortTitle: '5. GTG, Pumping & ILP',
      tagline: 'Khép kín tương đương FA ↔ Regex, chứng minh giới hạn của bộ nhớ hữu hạn và mã hóa ràng buộc lịch trình vào ILP',
      conceptChain: 'Khử trạng thái GTG & Bổ đề Arden → Khép kín Định lý Kleene → Nguyên lý Dirichlet → Bổ đề Bơm (Pumping Lemma) → Ràng buộc Chính quy → Đồ thị phân tầng ILP',
      prereq: 'Bài 1–4: Regex, DFA/NFA, Subset Construction & MinDFA',
      leadsTo: 'Chuyển sang Học phần II — Bài 6: Hệ Động lực Rời rạc 1D',
      beats: [
        {
          id: 'l5-b1',
          phase: '🔬 Cơ chế',
          phaseTone: 'cyan',
          title: 'Khử trạng thái GTG & Bổ đề Arden: Chuyển ngược Automaton → Biểu thức Chính quy',
          narrative: `Ta đã biết mọi Regex đều chuyển được sang $\\varepsilon$-NFA (thuật toán Thompson). Vậy chiều ngược lại: cho một DFA/NFA bất kỳ, làm sao tìm lại **Biểu thức Chính quy $E$ sao cho $L(E) = L(M)$**?

Ta dùng **Đồ thị Chuyển Tổng quát (Generalized Transition Graph — GTG)**: giống FA nhưng nhãn trên mỗi cung được phép là **cả một Regex**!

**Thuật toán Khử từng nút (State Elimination — Slide 4.48–4.52):**
1. **Chuẩn hóa 2 đầu:**
   - Thêm nút nguồn mới $q_s$ có cung $q_s \\xrightarrow{\\varepsilon} q_0$ (để $q_s$ **không có cung đi vào**).
   - Thêm nút đích mới $q_f$ có cung $q \\xrightarrow{\\varepsilon} q_f$ từ mọi $q \\in F$ (để $q_f$ là nút chấp nhận **duy nhất** và **không có cung đi ra**).
2. **Khử lần lượt từng nút trung gian $k \\notin \\{q_s, q_f\\}$:** Với mọi cặp $(i, j)$ có đường đi qua $k$, ta thay đường $i \\to k \\circlearrowleft \\to j$ bằng một cung tắt trực tiếp:
   $$R'_{ij} = R_{ij} + R_{ik}\\,(R_{kk})^*\\,R_{kj}$$
3. Khi chỉ còn đúng 2 nút $q_s \\xrightarrow{R} q_f$, nhãn $R$ chính là **Regex tương đương hoàn toàn với FA gốc**!

**Cách giải đại số song song — Bổ đề Arden:** Nếu hệ phương trình ngôn ngữ có dạng $X = A X + B$ (với $\\varepsilon \\notin A$), thì nghiệm duy nhất là **$X = A^* B$** (tương tự dạng phải $X = X A + B \\implies X = B A^*$).`,
          theorem: {
            title: '📐 Định lý Kleene (Trọn vẹn 2 chiều)',
            body: `Một ngôn ngữ $L \\subseteq \\Sigma^*$ là **Ngôn ngữ Chính quy** khi và chỉ khi 4 mệnh đề sau đồng thời đúng:\n$$\\exists\\text{ Regex } E \\iff \\exists\\;\\varepsilon\\text{-NFA} \\iff \\exists\\text{ NFA} \\iff \\exists\\text{ Complete minDFA duy nhất}$$`
          },
          lookFor: `Bên phải là quá trình khử nút GTG cho **DFA Slide 4.23**. Hãy bấm **Bước sau ▶** từng nhịp một để xem nút nguồn \`qs\`, đích \`qf\` được gắn vào, từng nút trung gian được tô đỏ và rút gọn bằng công thức $R_{ij} + R_{ik} R_{kk}^* R_{kj}$, đồng thời máy **tự xác minh Regex cuối tương đương 100% FA gốc**!`,
          sim: {
            kind: 'gtg-step',
            title: 'Khử trạng thái GTG từng bước + Hệ phương trình Arden',
            preset: 'slide423'
          }
        },
        {
          id: 'l5-b2',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'amber',
          title: 'Giới hạn của Bộ nhớ Hữu hạn: Nguyên lý Dirichlet sinh ra Bổ đề Bơm (Pumping Lemma)',
          narrative: `Vậy có ngôn ngữ nào mà **KHÔNG một DFA hay Regex nào** nhận diện được không? Hãy thử ngôn ngữ cực đơn giản: $L = \\{a^n b^n \\mid n \\ge 0\\}$ (số chữ \`a\` bằng đúng số chữ \`b\`).

Hãy suy nghĩ bằng **Nguyên lý Chuồng bồ câu (Dirichlet)**:
- Giả sử tồn tại một DFA có **$p$ trạng thái** nhận diện $L$.
- Ta cho nó đọc một chuỗi rất dài $w \\in L$ có độ dài $|w| \\ge p$.
- Trong $p$ bước đọc $p$ ký tự đầu tiên, máy đi qua **$p + 1$ trạng thái** (tính cả $q_0$). Vì chỉ có $p$ trạng thái, theo nguyên lý Dirichlet **chắc chắn có 1 trạng thái bị đi qua ít nhất 2 lần**!
- Giữa 2 lần lặp lại trạng thái đó chính là một **vòng lặp $y$** khác rỗng ($|y| \\ge 1$) nằm gọn trong $p$ ký tự đầu ($|xy| \\le p$).
- Vì $y$ là một chu trình quay lại đúng trạng thái cũ, nếu ta **bỏ hẳn vòng lặp ($i = 0$)** hoặc **quay vòng lặp $i = 2, 3, \\dots$ lần**, máy vẫn phải đi đến đúng trạng thái chấp nhận cuối cùng! Tức $xy^i z \\in L$ với **mọi** $i \\ge 0$!`,
          theorem: {
            title: '🎈 Bổ đề Bơm (Pumping Lemma — Công cụ Phản chứng)',
            body: `Nếu $L$ là ngôn ngữ chính quy, thì $\\exists p \\ge 1$ sao cho mọi $w \\in L$ với $|w| \\ge p$ đều tách được thành $w = xyz$ thỏa mãn **đồng thời 3 điều kiện**:\n1. $|xy| \\le p$ (vòng lặp nằm trong $p$ ký tự đầu)\n2. $|y| \\ge 1$ (vòng lặp không rỗng)\n3. $\\forall i \\ge 0:\\; xy^i z \\in L$\n\n**Chiến thuật phản chứng (Trò chơi Đối thủ):** Ta chọn 1 chuỗi $w \\in L$ phụ thuộc $p$ (VD $a^p b^p$), đối thủ được quyền chọn *mọi* cách tách $xyz$ hợp lệ, ta chỉ cần tìm **1 giá trị $i$** (thường $i = 2$ hoặc **$i = 0$**) khiến $xy^i z \\notin L \\implies$ **Mâu thuẫn $\\implies L$ KHÔNG chính quy!**`
          },
          lookFor: `Hãy chơi trực tiếp **Trò chơi Phản chứng** bên phải với ngôn ngữ bẫy nổi tiếng **$L = \\{a^n b^m \\mid n > m\\}$** ($w = a^{p+1} b^p$): thử chọn **$i = 2$** bạn sẽ thấy chuỗi VẪN thuộc $L$ (vì tăng thêm chữ \`a\` càng thỏa $n > m$!), nhưng bấm **$i = 0$** (bơm xuống) thì số chữ \`a\` tụt xuống $\\le p$, **phá vỡ $n > m$ ngay lập tức**!`,
          sim: {
            kind: 'pumping-lab',
            title: 'Trò chơi Phản chứng Pumping Lemma — Bẫy bơm xuống i = 0',
            presetId: 'an_gt_bm',
            p: 4,
            xLen: 1,
            yLen: 1,
            pumpI: 2
          },
          check: {
            question: 'Tập hợp tất cả các **số nguyên tố có đúng 3 chữ số** viết ở hệ thập phân (Đề HK201 Q21) có phải ngôn ngữ chính quy không?',
            options: [
              'KHÔNG — vì số nguyên tố không tuần hoàn nên không chính quy',
              'CÓ — vì chỉ có hữu hạn số nguyên tố 3 chữ số (143 số), mà MỌI ngôn ngữ hữu hạn đều chính quy!',
              'Không thể xác định bằng Pumping Lemma'
            ],
            answer: 1,
            explanation: 'Cú lừa kinh điển của Đề HK201! Tập tất cả số nguyên tố vô hạn thì KHÔNG chính quy, nhưng tập con gồm các số nguyên tố **đúng 3 chữ số** là tập **HỮU HẠN** $\\implies$ luôn viết được bằng phép hợp hữu hạn $101 + 103 + \\dots + 997 \\implies$ **CHẮC CHẮN CHÍNH QUY!**'
          }
        },
        {
          id: 'l5-b3',
          phase: '🔗 Kết nối',
          phaseTone: 'emerald',
          title: 'Cầu nối sang Tối ưu hóa: Mã hóa Ràng buộc Chính quy (Regular Constraint) vào ILP',
          narrative: `Bạn từng học Quy hoạch Nguyên (ILP) ở giữa kỳ — nhưng làm sao viết ràng buộc tuyến tính cho yêu cầu lập lịch phức tạp như: *"Nhân viên không được trực 3 ca liên tiếp (\`tránh 111\`)"* hay *"Mỗi đợt trực tối thiểu 2 ngày, tối đa 4 ngày"*?

Slide 4.65–4.72 đưa ra một cầu nối cực kỳ thanh lịch giữa **Automata** và **ILP**:
1. Biểu diễn quy tắc hợp lệ thành một **DFA tối tiểu** (VD: 3 trạng thái \`q0, q1, q2\` đếm số ca \`1\` liên tiếp hiện tại; gặp \`1\` ở \`q2\` thì loại bỏ!).
2. **Trải (Unfold) DFA theo thời gian** qua $T + 1$ tầng $t = 0, 1, \\dots, T$ để tạo **Đồ thị Phân tầng có hướng không chu trình (Layered DAG)**, đồng thời cắt bỏ mọi cung không đi tới được trạng thái chấp nhận ở tầng $T$.
3. Gán biến nhị phân luồng $f_{t, q, a, q'} \\in \\{0, 1\\}$ cho mỗi cung và viết **3 nhóm ràng buộc tuyến tính**:
   - **Nguồn ($t = 0$):** Tổng luồng rời $(0, q_0)$ bằng $1$.
   - **Bảo toàn luồng ($1 \\le t \\le T-1$):** Tại mọi nút $(t, q)$, $\\sum \\text{luồng vào} = \\sum \\text{luồng ra}$.
   - **Liên kết biến quyết định:** $x_{t, a} = \\sum_{(q, q')} f_{t-1, q, a, q'}$ (nhân viên chọn hành động $a$ ở ca $t$ khi và chỉ khi luồng đi qua một cung mang nhãn $a$ ở bước $t$).`,
          lookFor: `Bên phải là Đồ thị Phân tầng cho quy tắc **"Không gác 3 ca liên tiếp (tránh 111)"**. Hãy thay đổi số ca trực **$T = 3, 4, 5$** để thấy đồ thị DAG và toàn bộ hệ ràng buộc ILP tự động sinh ra tương ứng!`,
          sim: {
            kind: 'regular-ilp',
            title: 'Trải DFA thành Đồ thị Phân tầng & Sinh Ràng buộc ILP',
            preset: 'no_111_dfa',
            horizon: 4
          },
          bridge: `**🎉 Hoàn thành Học phần I (Automata & Ngôn ngữ Hình thức)!** Từ chuỗi ký tự rời rạc ta đã đi trọn vòng tròn $\\text{Regex} \\leftrightarrow \\text{FA} \\to \\text{minDFA} \\to \\text{Pumping} \\to \\text{ILP}$.\n\n**🔗 Bước sang Học phần II (Hệ Động lực — Bài 6):** Nếu Automata mô hình hóa các hệ thống **trạng thái rời rạc hữu hạn**, thì **Hệ Động lực (Dynamical Systems)** mô hình hóa các đại lượng **số thực biến thiên theo thời gian** — bắt đầu từ **Hệ Sai phân 1D** ở Bài 6!`
        }
      ]
    }
  ];

  global.LectureCurriculum = {
    LESSONS: PART1_LESSONS
  };
})(typeof window !== 'undefined' ? window : globalThis);
