/* ==========================================================================
   Math Modelling Visual Studio — Full-Screen Interactive Lecture Curriculum
   PART I: AUTOMATA & FORMAL LANGUAGES (Modules 1–5)
   Deep, first-principles teaching from problem introduction & clear definitions
   -> intuition -> formalism -> live step-by-step simulation -> theorems & proofs
   -> concept checks -> inter-chapter bridges.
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
      tagline: 'Từ bảng chữ cái Σ và chuỗi rỗng ε đến các phép toán ngôn ngữ, Biểu thức Chính quy và bài toán kiểm tra tương đương',
      conceptChain: 'Bảng chữ cái Σ → Chuỗi & Độ dài → Ngôn ngữ L, ∅ vs {ε} → Lᵏ & Bao đóng L* → Regex & Đại số Kleene → Câu hỏi: Máy nào nhận diện L(E)?',
      prereq: 'Khởi đầu Học phần I (Automata & Ngôn ngữ Hình thức)',
      leadsTo: 'Bài 2: Thực thi DFA / NFA / ε-NFA — Chuyển mô tả tĩnh thành máy tính xử lý từng ký tự',
      beats: [
        {
          id: 'l1-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Ngôn ngữ Hình thức là gì và tại sao Khoa học Máy tính cần đến nó?',
          narrative: `Mỗi ngày, máy tính phải giải quyết hàng tỷ bài toán kiểm tra định dạng văn bản: trình biên dịch kiểm tra xem tên biến \`count_1\` có đúng quy tắc hay không, trình duyệt xác nhận chuỗi \`user@hcmut.edu.vn\` có phải địa chỉ email hợp lệ hay không, hay tường lửa dò tìm một mẫu chữ ký mã độc trong gói tin mạng.

Điểm chung của tất cả các bài toán này là chúng đều xoay quanh một **tập hợp các chuỗi ký tự hợp lệ** và đặt ra cùng một câu hỏi cốt lõi:
> *"Cho trước một chuỗi ký tự $w$, liệu $w$ có thuộc vào tập hợp hợp lệ $L$ hay không?"*

Để nghiên cứu câu hỏi này một cách chặt chẽ bằng toán học mà không phụ thuộc vào bất kỳ ngôn ngữ lập trình cụ thể nào, ta xây dựng khái niệm **Ngôn ngữ Hình thức (Formal Language)**. Mọi dữ liệu đầu vào đều được trừu tượng hóa thành các **chuỗi ký tự** ghép từ một bảng chữ cái cố định.

Từ đó, ta có thể kết hợp hai ngôn ngữ $L_1$ và $L_2$ bằng các phép toán cơ bản:
- **Phép hợp ($L_1 \\cup L_2$):** Tập hợp các chuỗi thuộc $L_1$ *hoặc* thuộc $L_2$.
- **Phép giao ($L_1 \\cap L_2$):** Tập hợp các chuỗi đồng thời thuộc cả $L_1$ *và* $L_2$.
- **Phép nối ($L_1 \\cdot L_2$, thường viết gọn là $L_1 L_2$):** Tập hợp tất cả các chuỗi tạo thành bằng cách lấy một chuỗi $u \\in L_1$ rồi viết nối tiếp ngay sau nó một chuỗi $v \\in L_2$, tức là $L_1 L_2 = \\{uv \\mid u \\in L_1, v \\in L_2\\}$.`,
          theorem: {
            title: '🧱 Định nghĩa 4 khái niệm nguyên thủy của Lý thuyết Ngôn ngữ',
            body: `1. **Bảng chữ cái ($\\Sigma$)** là một tập hợp **hữu hạn và khác rỗng** gồm các ký hiệu cơ sở (ví dụ $\\Sigma = \\{0, 1\\}$ cho dữ liệu nhị phân, hoặc $\\Sigma = \\{a, b, c\\}$).\n2. **Chuỗi (String / Word)** trên $\\Sigma$ là một dãy hữu hạn các ký hiệu lấy từ $\\Sigma$ xếp liên tiếp nhau. Độ dài của chuỗi $w$, ký hiệu là $|w|$, là số lượng ký hiệu trong $w$. Chuỗi đặc biệt không chứa ký hiệu nào được gọi là **chuỗi rỗng**, ký hiệu là $\\varepsilon$ (có độ dài $|\\varepsilon| = 0$).\n3. **Tập vũ trụ ($\\Sigma^*$)** là tập hợp chứa **tất cả** các chuỗi hữu hạn có thể ghép được từ $\\Sigma$, bao gồm cả chuỗi rỗng $\\varepsilon$. Vì $\\Sigma$ khác rỗng nên $\\Sigma^*$ luôn là một tập vô hạn đếm được.\n4. **Ngôn ngữ hình thức ($L$)** trên bảng chữ cái $\\Sigma$ đơn giản là bất kỳ một tập con nào của $\\Sigma^*$, tức là $L \\subseteq \\Sigma^*$.`
          },
          lookFor: `Ở khung mô phỏng bên phải, bạn hãy đối chiếu kích thước của **ngôn ngữ rỗng $\\emptyset$** (có 0 phần tử) với **ngôn ngữ $\\{\\varepsilon\\}$** (có 1 phần tử là chuỗi rỗng), đồng thời quan sát kết quả của ba phép toán $L_1 \\cup L_2$, $L_1 \\cap L_2$ và $L_1 \\cdot L_2$ ở bảng phía dưới.`,
          sim: {
            kind: 'lang-ops',
            title: 'Phòng thí nghiệm Nền tảng: Chuỗi, Tập hợp & Phép nối Ngôn ngữ',
            context: 'Cho bảng chữ cái $\\Sigma = \\{a, b\\}$ cùng hai ngôn ngữ hữu hạn $L_1 = \\{\\varepsilon, a, ab\\}$ và $L_2 = \\{b, ba\\}$. Mô phỏng giúp bạn quan sát cách ghép chuỗi từ $L_1, L_2$ qua các phép hợp, giao, nối, đồng thời thử xem một chuỗi đầu vào $w$ bất kỳ có tạo thành được từ bao đóng $L_1^*$ hoặc lũy thừa $L_1^3$ hay không.',
            l1: 'e, a, ab',
            l2: 'b, ba',
            word: 'aab',
            k: 3,
            sampleWords: ['e', 'a', 'ab', 'aab', 'aabba']
          }
        },
        {
          id: 'l1-b2',
          phase: '🧱 Nền tảng',
          phaseTone: 'cyan',
          title: 'Phân biệt ∅ với {ε}, Lũy thừa Lᵏ và Bao đóng Kleene L*',
          narrative: `Trước khi bước vào các định lý lớn, có một cặp khái niệm dễ gây nhầm lẫn nhất trong toàn bộ học phần Automata là **ngôn ngữ rỗng $\\emptyset$** và **ngôn ngữ chứa chuỗi rỗng $\\{\\varepsilon\\}$**.

Hãy hình dung mỗi ngôn ngữ giống như một **chiếc hộp đựng các tờ giấy**, trong đó mỗi tờ giấy ghi một chuỗi ký tự:
- **Ngôn ngữ rỗng $\\emptyset = \\{\\}$** là một chiếc hộp hoàn toàn **trống không**, bên trong không có tờ giấy nào nên số phần tử là $|\\emptyset| = 0$.
- **Ngôn ngữ $\\{\\varepsilon\\}$** là một chiếc hộp chứa **đúng một tờ giấy trắng** (đại diện cho chuỗi rỗng $\\varepsilon$ dài 0 ký tự), nên số phần tử của nó là $|\\{\\varepsilon\\}| = 1$.

Nhờ hình ảnh này, ta hiểu ngay cách hai ngôn ngữ hành xử trong phép nối:
- Khi nối một ngôn ngữ $L$ với hộp trống $\\emptyset$, ta không thể chọn được tờ giấy nào từ $\\emptyset$ để ghép vào, nên kết quả luôn là tập rỗng: $L \\cdot \\emptyset = \\emptyset \\cdot L = \\emptyset$. (Nói cách khác, $\\emptyset$ đóng vai trò giống số $0$ trong phép nhân.)
- Khi nối $L$ với tờ giấy trắng $\\varepsilon$, mọi chuỗi của $L$ đều giữ nguyên nội dung, nên $L \\cdot \\{\\varepsilon\\} = \\{\\varepsilon\\} \\cdot L = L$. (Nói cách khác, $\\{\\varepsilon\\}$ đóng vai trò giống số $1$ trong phép nhân.)

Tiếp theo, để mô tả việc ghép lặp đi lặp lại các chuỗi lấy từ cùng một ngôn ngữ $L$, ta định nghĩa hai phép toán quan trọng sau:
1. **Lũy thừa bậc $k$ của ngôn ngữ ($L^k$):** Là tập hợp tất cả các chuỗi thu được bằng cách nối liên tiếp **đúng $k$ chuỗi** lấy từ $L$ (các chuỗi chọn ra được phép trùng nhau). Ta định nghĩa quy nạp như sau:
   $$L^0 = \\{\\varepsilon\\}, \\qquad L^1 = L, \\qquad L^k = L^{k-1} \\cdot L \\quad (k \\ge 1)$$
   Quy ước $L^0 = \\{\\varepsilon\\}$ mang ý nghĩa rất tự nhiên: khi ta chọn $0$ chuỗi để ghép lại, không có ký tự nào được viết ra, nên kết quả duy nhất thu được là chuỗi rỗng $\\varepsilon$.
2. **Bao đóng Kleene ($L^*$) và Bao đóng dương ($L^+$):** Bao đóng Kleene $L^*$ là tập hợp mọi chuỗi ghép từ $0, 1, 2, \\dots$ chuỗi bất kỳ của $L$; còn bao đóng dương $L^+$ yêu cầu phải ghép **ít nhất $1$ chuỗi** từ $L$:
   $$L^* = \\bigcup_{k=0}^{\\infty} L^k = \\{\\varepsilon\\} \\cup L \\cup L^2 \\cup \\dots, \\qquad L^+ = \\bigcup_{k=1}^{\\infty} L^k = L \\cdot L^*$$`,
          theorem: {
            title: '💡 Hệ quả cốt lõi: Tại sao ∅* = {ε} trong khi ∅⁺ = ∅?',
            body: `Khi áp dụng trực tiếp định nghĩa bao đóng Kleene cho ngôn ngữ rỗng $L = \\emptyset$, ta thu được:\n$$\\emptyset^* = \\emptyset^0 \\cup \\emptyset^1 \\cup \\emptyset^2 \\cup \\dots = \\{\\varepsilon\\} \\cup \\emptyset \\cup \\emptyset \\cup \\dots = \\{\\varepsilon\\}$$\nNgược lại, bao đóng dương không có số hạng bậc $0$, nên $\\emptyset^+ = \\emptyset^1 \\cup \\emptyset^2 \\cup \\dots = \\emptyset$. Đây là chi tiết rất hay xuất hiện trong các câu hỏi bẫy trắc nghiệm của đề thi HCMUT.`
          },
          lookFor: `Khung bên phải đang nạp ngôn ngữ kinh điển $L = \\{a, aab, bbc, ba\\}$ với bậc lũy thừa $k = 4$. Bạn hãy bấm lần lượt các chuỗi mẫu (\`aababbc\`, \`baaaaab\`, \`abbcaab\`) để thấy chuỗi \`abbcaab\` có thể tách thành 3 mảnh thuộc $L$ (nên thuộc $L^*$), nhưng không tồn tại cách tách nào gồm đúng 4 mảnh (nên **không** thuộc $L^4$).`,
          sim: {
            kind: 'lang-ops',
            title: 'Tách chuỗi kiểm tra w ∈ L* và w ∈ L⁴ (Bài Rev 1712 / HK192)',
            context: 'Cho trước ngôn ngữ $L_1 = \\{a, aab, bbc, ba\\}$ (các "viên gạch" cơ sở) và ngôn ngữ phụ $L_2 = \\{\\varepsilon, a, ba\\}$ trên bảng chữ cái $\\Sigma = \\{a, b, c\\}$, với bậc lũy thừa $k = 4$. Vấn đề đặt ra là kiểm tra một chuỗi đầu vào $w$ có thể tách thành một dãy các mảnh lấy từ $L_1$ hay không ($w \\in L_1^*$), và có tồn tại cách tách dùng **đúng $4$ mảnh** ($w \\in L_1^4$) hay không.',
            l1: 'a, aab, bbc, ba',
            l2: 'e, a, ba',
            word: 'abbcaab',
            k: 4,
            sampleWords: ['aababbc', 'baaaaab', 'abaaabba', 'abbcaab', 'e']
          },
          check: {
            question: 'Cho ngôn ngữ $L = \\emptyset$ (rỗng) và $M = \\{a\\}$. Kết quả của biểu thức $(L \\cdot M^*) \\cup L^*$ bằng tập hợp nào sau đây?',
            options: [
              '$\\emptyset$ (tập rỗng)',
              '$\\{\\varepsilon\\}$ (tập chứa đúng chuỗi rỗng)',
              '$\\{a\\}^*$'
            ],
            answer: 1,
            explanation: 'Vì $L = \\emptyset$, phép nối $L \\cdot M^* = \\emptyset \\cdot \\{a\\}^*$ cho kết quả là $\\emptyset$, còn bao đóng Kleene $L^* = \\emptyset^*$ bằng $\\{\\varepsilon\\}$. Hợp hai kết quả này ta được $\\emptyset \\cup \\{\\varepsilon\\} = \\{\\varepsilon\\}$.'
          }
        },
        {
          id: 'l1-b3',
          phase: '🔬 Cơ chế',
          phaseTone: 'violet',
          title: 'Biểu thức Chính quy (Regular Expression): Cách mô tả ngôn ngữ vô hạn bằng một công thức ngắn',
          narrative: `Nếu một ngôn ngữ chỉ có vài chuỗi hữu hạn như $\\{a, ab, ba\\}$, ta có thể liệt kê trực tiếp từng phần tử. Tuy nhiên, làm thế nào để mô tả chính xác và gọn gàng một ngôn ngữ **vô hạn**, chẳng hạn *"tập tất cả các chuỗi trên $\\{a, b\\}$ kết thúc bằng \`ab\`"*?

Năm 1951, nhà toán học Stephen Kleene đã giới thiệu **Biểu thức Chính quy (Regular Expression — viết tắt là Regex)**. Một biểu thức chính quy $E$ là một công thức đại số dùng để mô tả một ngôn ngữ (ký hiệu là $L(E)$), được xây dựng đệ quy từ hai thành phần:

**1. Các biểu thức cơ sở (nguyên tử):**
- Ký hiệu $\\emptyset$ biểu diễn ngôn ngữ rỗng: $L(\\emptyset) = \\emptyset$.
- Ký hiệu $\\varepsilon$ biểu diễn ngôn ngữ chỉ gồm chuỗi rỗng: $L(\\varepsilon) = \\{\\varepsilon\\}$.
- Mỗi ký tự $a \\in \\Sigma$ biểu diễn ngôn ngữ gồm đúng một chuỗi độ dài 1: $L(a) = \\{a\\}$.

**2. Ba phép toán ghép nối:** Nếu $r$ và $s$ đã là các biểu thức chính quy, ta có thể tạo ra biểu thức mới bằng cách:
- **Phép hợp (Union, ký hiệu \`+\` hoặc \`|\`):** Chọn chuỗi do $r$ sinh ra *hoặc* do $s$ sinh ra, tức là $L(r + s) = L(r) \\cup L(s)$. Ví dụ, \`a + b\` sinh ra $\\{a, b\\}$.
- **Phép nối (Concatenation, viết liền kề):** Ghép một chuỗi của $r$ với một chuỗi của $s$, tức là $L(rs) = L(r) \\cdot L(s)$. Ví dụ, \`a(b+c)\` sinh ra $\\{ab, ac\\}$.
- **Phép lặp Kleene (Star, ký hiệu \`*\`):** Lặp biểu thức $r$ từ $0$ lần trở lên, tức là $L(r^*) = (L(r))^*$. Ví dụ, \`a*\` sinh ra $\\{\\varepsilon, a, aa, aaa, \\dots\\}$.

**Thứ tự ưu tiên toán tử** (khi không có dấu ngoặc phân tách):
$$\\text{Dấu ngoặc } (\\dots) \\;\\succ\\; \\text{Phép lặp } (*, ^+) \\;\\succ\\; \\text{Phép nối } (\\cdot) \\;\\succ\\; \\text{Phép hợp } (+)$$
Vì vậy, biểu thức \`a + bc*\` được hiểu là $a + (b \\cdot (c^*))$, hoàn toàn khác với $(a + bc)^*$.

**Bài toán So sánh hai Regex:** Hai biểu thức chính quy $E_1$ và $E_2$ được gọi là **tương đương** với nhau (viết $E_1 \\equiv E_2$) nếu chúng sinh ra cùng một ngôn ngữ, tức là $L(E_1) = L(E_2)$. Ngược lại, chỉ cần tồn tại một chuỗi $w$ thuộc ngôn ngữ này nhưng không thuộc ngôn ngữ kia, ta gọi $w$ là một **phản ví dụ** chứng tỏ hai biểu thức không tương đương.`,
          lookFor: `Khung bên phải đang so sánh hai biểu thức trong đề **Rev 1712 Q12**: $E_1 = ((c+a)^*(b+c))^*$ và $E_2 = (ab+cb+ac+c)^*$. Công cụ tự động chuyển mỗi biểu thức thành máy tối giản (cơ chế này ta sẽ học kỹ ở Bài 4) và tìm ra ngay **phản ví dụ ngắn nhất** để chứng minh $L(E_2) \\subsetneq L(E_1)$ (nghĩa là $E_2$ chỉ là tập con thực sự của $E_1$).`,
          sim: {
            kind: 'regex-equiv',
            title: 'So sánh Regex & Tìm Phản ví dụ ngắn nhất',
            context: 'Cho hai biểu thức chính quy $E_1$ và $E_2$ (mặc định là cặp biểu thức trong đề **Rev 1712 Q12** trên $\\Sigma = \\{a, b, c\\}$). Vấn đề cần kiểm tra là hai biểu thức này có sinh ra cùng một tập hợp chuỗi ($L(E_1) = L(E_2)$) hay không; nếu khác nhau, hệ thống sẽ dựng hai máy tối giản để chỉ ra phản ví dụ ngắn nhất.',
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
          narrative: `Cùng một ngôn ngữ có thể được viết bằng rất nhiều biểu thức chính quy khác nhau. Giống như trong đại số sơ cấp ta dùng hằng đẳng thức để biến đổi đa thức, trong **Đại số Biểu thức Chính quy (Đại số Kleene)** ta có các **đồng nhất thức** — tức là những quy tắc biến đổi luôn bảo toàn ngôn ngữ $L(E)$ với mọi biểu thức $r, s$ bất kỳ.

Dưới đây là chứng minh trực quan cho hai quy tắc mạnh và thường dùng nhất khi rút gọn biểu thức:

1. **Quy tắc Gộp dấu sao (Denesting): $(r^* s^*)^* = (r + s)^*$**
   - *Chứng minh chiều $(r + s)^* \\subseteq (r^* s^*)^*$:* Mọi chuỗi thuộc $r$ đều nằm trong $r^* s^*$ (bằng cách lặp $r$ đúng 1 lần và lặp $s$ đúng 0 lần); tương tự, mọi chuỗi thuộc $s$ cũng nằm trong $r^* s^*$. Do đó khi ghép lặp tùy ý các chuỗi của $r$ và $s$, kết quả chắc chắn nằm trong $(r^* s^*)^*$.
   - *Chứng minh chiều $(r^* s^*)^* \\subseteq (r + s)^*$:* Mọi khối dạng $r^* s^*$ chỉ gồm các mảnh lấy từ $r$ hoặc $s$ ghép lại với nhau, nên dù lặp khối này bao nhiêu lần thì kết quả vẫn nằm trong $(r + s)^*$.
   - *Hệ quả tức thì:* Từ đây ta suy ra ngay $(a + b^*)^* = (a + b)^*$ (bài kinh điển Slide 4.21).

2. **Quy tắc Trượt (Sliding Rule): $r(sr)^* = (rs)^* r$**
   - Ta khai triển lần lượt hai vế theo định nghĩa phép lặp sao:
     - Vế trái: $r(\\varepsilon + sr + srsr + \\dots) = r + rsr + rsrsr + \\dots$
     - Vế phải: $(\\varepsilon + rs + rsrs + \\dots)r = r + rsr + rsrsr + \\dots$
   - Cả hai vế đều sinh ra cùng một tập hợp gồm các chuỗi xen kẽ bắt đầu bằng $r$ và kết thúc cũng bằng $r$.

3. **Lưu ý quan trọng về tính phân phối của phép nối đối với phép hợp và phép giao:**
   - Phép nối **có tính phân phối với phép hợp**: $L_1(L_2 \\cup L_3) = L_1 L_2 \\cup L_1 L_3$.
   - Ngược lại, phép nối **KHÔNG phân phối với phép giao**. Ta chỉ luôn có chiều bao hàm $L_1(L_2 \\cap L_3) \\subseteq L_1 L_2 \\cap L_1 L_3$, còn chiều ngược lại có thể sai (bẫy quen thuộc của đề HK241 Q2 và HK231 Q8).
   - *Phản ví dụ minh họa:* Chọn $L_1 = \\{a, ab\\}$, $L_2 = \\{bc\\}$ và $L_3 = \\{c\\}$. Vì $L_2 \\cap L_3 = \\emptyset$, vế trái $L_1(L_2 \\cap L_3)$ bằng $\\emptyset$. Thế nhưng ở vế phải, chuỗi \`abc\` thuộc $L_1 L_2$ (vì $abc = a \\cdot bc$) và cũng thuộc $L_1 L_3$ (vì $abc = ab \\cdot c$), nên vế phải chứa \`abc\` và khác rỗng!`,
          theorem: {
            title: '📐 Bảng Tóm tắt Các Đồng nhất thức Đại số Kleene',
            body: `- Phần tử đơn vị và phần tử hấp thụ: $r + \\emptyset = r$, $\\;r\\varepsilon = \\varepsilon r = r$, $\\;r\\emptyset = \\emptyset r = \\emptyset$, $\\;\\emptyset^* = \\varepsilon$.\n- Quan hệ của phép lặp sao: $r^* = \\varepsilon + r r^* = \\varepsilon + r^+$, $\\;(r^*)^* = r^*$.\n- Các dạng gộp sao tương đương: $(r + s)^* = (r^* s^*)^* = (r^* + s^*)^* = r^*(sr^*)^*$.\n- Quy tắc trượt: $r(sr)^* = (rs)^* r$.`
          },
          lookFor: `Bạn hãy bấm chọn các nút **Denesting**, **Sliding** và **Bẫy ∅*** ở cửa sổ bên phải để kiểm chứng trực tiếp từng đồng nhất thức, sau đó thử nhập hai biểu thức bất kỳ của riêng mình để kiểm tra xem chúng có tương đương hay không.`,
          sim: {
            kind: 'regex-equiv',
            title: 'Kiểm chứng Trực tiếp Các Đồng nhất thức Đại số Kleene',
            context: 'Cho hai biểu thức chính quy $E_1$ và $E_2$ ứng với một đồng nhất thức trong Đại số Kleene (hoặc hai biểu thức bạn tự nhập). Mô phỏng chuyển từng biểu thức thành minDFA để kiểm chứng xem chúng có mô tả cùng một ngôn ngữ $L(E_1) = L(E_2)$ với mọi chuỗi đầu vào hay không.',
            regex1: '(a+b*)*',
            regex2: '(a+b)*',
            presets: [
              { label: 'Denesting: (a+b*)* ≡ (a+b)*', r1: '(a+b*)*', r2: '(a+b)*' },
              { label: 'Sliding: a(ba)* ≡ (ab)*a', r1: 'a(ba)*', r2: '(ab)*a' },
              { label: 'Khai triển: ε + a + aa* ≡ a*', r1: 'ε + a + aa*', r2: 'a*' },
              { label: 'Bẫy ∅*: ∅a* + ∅* ≡ ε', r1: '∅a* + ∅*', r2: 'ε' }
            ]
          },
          bridge: `**🔗 Kết nối sang Bài 2:** Biểu thức chính quy giúp chúng ta *mô tả* một ngôn ngữ vô hạn một cách ngắn gọn, nhưng nó vẫn chỉ là một công thức tĩnh trên giấy. Làm thế nào để thiết kế **một chiếc máy tính thực thụ** đọc từng ký tự của chuỗi đầu vào từ trái sang phải, chỉ dùng bộ nhớ hữu hạn, rồi quyết định *Chấp nhận* hay *Từ chối*? Câu trả lời chính là mô hình **Automaton Hữu hạn (DFA & NFA)** ở Bài 2.`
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
      tagline: 'Mô hình tính toán với bộ nhớ hữu hạn: cách máy "nhớ" thông tin bằng trạng thái và cơ chế hoạt động của tính không tất định',
      conceptChain: 'Bộ nhớ hữu hạn → DFA 5-bộ (Q,Σ,δ,q₀,F) → Hàm chuyển mở rộng δ* → Complete DFA & Trap State → NFA (phân thân song song) → ε-NFA & ε-closure',
      prereq: 'Bài 1: Bảng chữ cái Σ, chuỗi w, ngôn ngữ L',
      leadsTo: 'Bài 3: Chuyển đổi NFA / ε-NFA → DFA (Subset Construction)',
      beats: [
        {
          id: 'l2-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Automaton Hữu hạn là gì? Trạng thái chính là "bản tóm tắt của quá khứ"',
          narrative: `Hãy hình dung một chiếc máy bán nước tự động chỉ nhận tờ 5k và 10k, cần đủ 15k để nhả lon nước. Chiếc máy này không cần ghi nhớ toàn bộ lịch sử chi tiết như *"khách bỏ 5k lúc 8:01 rồi bỏ tiếp 10k lúc 8:02"*. Thông tin duy nhất mà nó cần lưu lại là tổng số tiền hiện có: \`0k\`, \`5k\`, \`10k\`, hoặc \`đã đủ ≥15k\`.

Đó chính là ý tưởng cốt lõi của **Automaton Hữu hạn (Finite Automaton — viết tắt là FA)**:
> **Mỗi trạng thái $q \\in Q$ đại diện cho một phần thông tin tóm tắt mà chiếc máy cần ghi nhớ sau khi đã đọc qua tiền tố của chuỗi đầu vào.**

**Cách đọc sơ đồ trạng thái và cơ chế chạy của một DFA (Automaton hữu hạn tất định):**
- Mỗi vòng tròn biểu diễn một **trạng thái**; vòng tròn có mũi tên trỏ từ bên ngoài vào là **trạng thái khởi đầu $q_0$**; vòng tròn có **hai nét viền đồng tâm** là **trạng thái chấp nhận** (thuộc tập $F$).
- Các mũi tên nối giữa những vòng tròn gọi là **cung chuyển trạng thái**, mang nhãn là ký tự đầu vào.
- Khi nhận một chuỗi $w$, máy luôn xuất phát tại $q_0$ rồi đọc lần lượt từng ký tự từ trái sang phải. Tại mỗi ký tự, máy đi theo đúng một mũi tên mang nhãn tương ứng để chuyển sang trạng thái kế tiếp. Sau khi đọc hết ký tự cuối cùng của $w$, nếu máy dừng ở một trạng thái thuộc $F$ thì chuỗi được **Chấp nhận**, ngược lại chuỗi bị **Từ chối**.

Vì số lượng trạng thái $|Q|$ là **hữu hạn**, một DFA chỉ có thể lưu trữ lượng thông tin cố định (như số dư khi chia cho 3, hai ký tự vừa đọc gần nhất, hay việc đã từng gặp chuỗi con \`001\` hay chưa). Nó không thể đếm tới vô cùng — giới hạn này sẽ được ta chứng minh chặt chẽ ở Bài 5.`,
          theorem: {
            title: '🧱 Định nghĩa Hình thức của DFA (Deterministic Finite Automaton)',
            body: `Một **Automaton hữu hạn tất định (DFA)** được định nghĩa bởi một bộ 5 thành phần $M = (Q, \\Sigma, \\delta, q_0, F)$, trong đó:\n- $Q$ là tập hợp **hữu hạn và khác rỗng** các trạng thái.\n- $\\Sigma$ là bảng chữ cái đầu vào.\n- $\\delta: Q \\times \\Sigma \\to Q$ là **hàm chuyển trạng thái tất định**: từ một trạng thái $q$ và một ký tự $a \\in \\Sigma$, máy xác định **duy nhất một** trạng thái kế tiếp (hoặc tối đa một trạng thái nếu cho phép khuyết cung).\n- $q_0 \\in Q$ là **trạng thái khởi đầu duy nhất**.\n- $F \\subseteq Q$ là tập hợp các **trạng thái chấp nhận** (còn gọi là trạng thái kết thúc).`
          },
          lookFor: `Khung bên phải là **DFA Slide 4.23** gồm 3 trạng thái $q_0, q_1, q_2$. Bạn hãy bấm **Bước sau ▶** hoặc nhấp trực tiếp vào từng ô trên băng chữ \`aaaabaaaa\` để xem máy nhảy qua đúng một trạng thái ở mỗi bước, đồng thời có thể nhấp vào từng vòng tròn $q_0, q_1, q_2$ trên đồ thị để xem các cung đi ra từ nút đó.`,
          sim: {
            kind: 'fa-trace',
            title: 'Mô phỏng DFA Slide 4.23 — Truy vết từng ký tự',
            context: 'Đối tượng mô phỏng là **DFA Slide 4.23** gồm $3$ trạng thái $Q = \\{q_0, q_1, q_2\\}$ trên bảng chữ cái $\\Sigma = \\{a, b\\}$, bắt đầu tại $q_0$ và chỉ chấp nhận tại $F = \\{q_1\\}$. Trong máy này, đọc $b$ dịch tiến về phía $q_2$ (giữ nguyên ở $q_2$), đọc $a$ lùi về phía $q_0$ (giữ nguyên ở $q_0$). Mục tiêu là truy vết từng ký tự của chuỗi $w$ để xem máy dừng ở đâu và có chấp nhận $w$ hay không.',
            preset: 'slide423',
            word: 'aaaabaaaa',
            sampleWords: ['b', 'aaaabaaaa', 'abb', 'bb', 'baab', 'e']
          }
        },
        {
          id: 'l2-b2',
          phase: '🔬 Cơ chế',
          phaseTone: 'cyan',
          title: 'Hàm chuyển mở rộng δ*, DFA Đầy đủ (Complete DFA) & Trạng thái Chết',
          narrative: `Hàm chuyển $\\delta(q, a)$ ở chặng trước mới chỉ mô tả kết quả sau khi máy đọc **một ký tự đơn lẻ**. Để phát biểu bằng ngôn ngữ toán học xem máy dừng ở đâu sau khi đọc **cả một chuỗi $w$**, ta định nghĩa **hàm chuyển mở rộng $\\delta^*: Q \\times \\Sigma^* \\to Q$** bằng quy nạp theo độ dài chuỗi:
$$\\delta^*(q, \\varepsilon) = q, \\qquad \\delta^*(q, wa) = \\delta\\big(\\delta^*(q, w),\\; a\\big)$$
Công thức này có nghĩa rất rõ ràng: nếu không đọc ký tự nào ($\\varepsilon$) thì máy đứng yên tại $q$; còn để đọc chuỗi $wa$, máy đọc hết phần đầu $w$ trước rồi mới đọc tiếp ký tự cuối $a$. Nhờ đó, **ngôn ngữ do DFA $M$ nhận diện** được định nghĩa chặt chẽ là:
$$L(M) = \\{w \\in \\Sigma^* \\mid \\delta^*(q_0, w) \\in F\\}$$

**Phân biệt Complete DFA, Partial DFA và khái niệm Trạng thái Chết (Trap / Dead State):**
- Một DFA được gọi là **Complete DFA (DFA đầy đủ)** nếu tại *mọi* trạng thái $q \\in Q$ và với *mọi* ký tự $a \\in \\Sigma$, luôn có **đúng một** cung đi ra mang nhãn $a$. Ngược lại, nếu một vài cặp $(q, a)$ bị bỏ trống (không vẽ cung), ta gọi đó là **Partial DFA** — khi gặp cung bị thiếu, máy coi như từ chối chuỗi ngay lập tức.
- Để biến một Partial DFA thành Complete DFA mà không làm thay đổi ngôn ngữ $L(M)$, ta thêm một trạng thái đặc biệt gọi là **trạng thái chết (Trap / Dead State)**. Đó là một trạng thái **không chấp nhận** ($q_{\\text{dead}} \\notin F$) có mọi cung đầu vào tự quay lại chính nó ($\\delta(q_{\\text{dead}}, a) = q_{\\text{dead}}$ với mọi $a \\in \\Sigma$). Một khi máy đã rơi vào trạng thái chết, nó không bao giờ có thể thoát ra để đi tới tập chấp nhận $F$.
- **Tại sao trạng thái chết lại quan trọng?** Giả sử ta muốn xây dựng máy nhận diện **ngôn ngữ phần bù** $\\overline{L} = \\Sigma^* \\setminus L$ (tức là tập hợp mọi chuỗi bị máy gốc từ chối). Khi sử dụng Complete DFA có giữ trạng thái chết, mọi chuỗi bị từ chối đều dừng tại một trạng thái cụ thể ngoài $F$, nên ta chỉ cần đổi vai trò của $F$ và $Q \\setminus F$ là thu được ngay máy nhận diện $\\overline{L}$.`,
          lookFor: `Khung bên phải là DFA của **Đề HK241 Câu 5**. Bạn hãy bấm thử lần lượt hai chuỗi \`0000\` (chạy thuận lợi tới trạng thái chấp nhận \`q5\`) và \`1000\` (rơi ngay vào trạng thái chết \`q2\` ở bước đầu tiên rồi mắc kẹt vĩnh viễn tại đó) để quan sát trực quan cơ chế trạng thái chết.`,
          sim: {
            kind: 'fa-trace',
            title: 'Trạng thái chết (Trap State q2) trong Đề HK241 Câu 5',
            context: 'Đối tượng mô phỏng là **DFA đầy đủ (Complete DFA) trong Đề HK241 Câu 5** trên $\\Sigma = \\{0, 1\\}$, gồm $6$ trạng thái $q_0 \\dots q_5$ với $F = \\{q_5\\}$. Máy nhận diện các chuỗi nhị phân có dạng $0 w_1 00 w_2 0$ (bắt đầu bằng `0`, chứa cặp `00` và kết thúc bằng `0`). Riêng trạng thái $q_2$ là **trạng thái chết** giữ mọi chuỗi bắt đầu sai bằng `1`.',
            preset: 'hk241_q5',
            word: '1000',
            sampleWords: ['0000', '010010', '1000', '001']
          }
        },
        {
          id: 'l2-b3',
          phase: '🔬 Cơ chế',
          phaseTone: 'violet',
          title: 'NFA (Automaton Không tất định): Khi máy được phép "phân thân" chạy song song',
          narrative: `Khi thiết kế trực tiếp một DFA, đôi lúc ta gặp rất nhiều khó khăn vì tại mỗi trạng thái phải xử lý rạch ròi mọi tình huống có thể xảy ra. Chẳng hạn, hãy thử thiết kế máy nhận diện *"tất cả chuỗi trên $\\{a, b\\}$ có ký tự thứ 3 tính từ cuối là chữ \`a\`"*. Lúc đang đọc tới một chữ \`a\` giữa chừng, máy chưa thể biết đó có phải vị trí thứ 3 từ cuối hay không!

Để việc mô hình hóa trở nên tự nhiên hơn, ta mở rộng DFA thành **Automaton Hữu hạn Không tất định (Nondeterministic Finite Automaton — viết tắt là NFA)**. Điểm khác biệt cốt lõi là từ một trạng thái $q$, khi đọc một ký tự $a$, máy không bị ép phải đi tới duy nhất một đích nữa: nó có thể **rẽ đồng thời sang nhiều trạng thái khác nhau**, hoặc **không có cung đi ra nào** (nhánh tính toán đó tự chấm dứt).

Cách trực quan nhất để hiểu NFA là hình dung cơ chế **"phân thân song song"**: ở mỗi bước đọc ký tự, NFA nhân bản chính mình để thử đồng thời mọi cung hợp lệ. Nhánh nào gặp đường cụt sẽ tự biến mất, còn lại một **tập hợp các trạng thái đang hoạt động** $S_i \\subseteq Q$. Cuối chuỗi, chỉ cần **ít nhất một nhánh** sống sót và dừng trong $F$ thì chuỗi được chấp nhận!`,
          theorem: {
            title: '🧱 Định nghĩa Hình thức của NFA',
            body: `Một **NFA** cũng là bộ 5 thành phần $N = (Q, \\Sigma, \\delta, q_0, F)$, giống DFA ở $Q, \\Sigma, q_0, F$, nhưng **hàm chuyển trạng thái** được mở rộng thành:\n$$\\delta: Q \\times \\Sigma \\to \\mathcal{P}(Q)$$\ntrong đó $\\mathcal{P}(Q)$ ký hiệu **tập lũy thừa** gồm tất cả các tập con của $Q$ (kể cả tập rỗng $\\emptyset$). Như vậy $\\delta(q, a)$ trả về một **tập hợp** các trạng thái kế tiếp.\n- **Quy tắc chấp nhận:** Chuỗi $w$ thuộc ngôn ngữ $L(N)$ khi và chỉ khi tồn tại **ít nhất một** đường đi hợp lệ từ $q_0$ theo chuỗi $w$ kết thúc tại một trạng thái trong $F$, tức là $\\delta^*(q_0, w) \\cap F \\neq \\emptyset$.`
          },
          lookFor: `Khung bên phải là **NFA Rev 1712** với $q_0 = 0$ và $F = \\{1, 2\\}$. Hãy chú ý tại trạng thái \`3\`, ký tự \`a\` có hai mũi tên rẽ cùng lúc sang cả \`0\` và \`1\`. Bạn hãy bấm từng bước trên chuỗi \`aabbaa\` để theo dõi tập trạng thái đang hoạt động rẽ nhánh ra sao và kết thúc tại \`{0, 1}\` (vì chứa \`1 ∈ F\` nên chuỗi được chấp nhận; ngược lại chuỗi \`aabba\` dừng tại \`{3}\` nên bị từ chối).`,
          sim: {
            kind: 'fa-trace',
            title: 'NFA Phân thân Song song — Đề Rev 1712 (Practice 2.10)',
            context: 'Đối tượng mô phỏng là **NFA không tất định trong Đề Rev 1712** gồm $4$ trạng thái $Q = \\{0, 1, 2, 3\\}$, $\\Sigma = \\{a, b\\}$, khởi đầu tại $0$ và chấp nhận tại $F = \\{1, 2\\}$. Điểm không tất định nằm ở trạng thái $3$: khi đọc `a`, máy rẽ song song sang cả `0` lẫn `1`. Ta truy vết toàn bộ tập trạng thái hoạt động qua từng ký tự của $w$.',
            preset: 'rev1712',
            word: 'aabbaa',
            sampleWords: ['b', 'aabb', 'aabba', 'aabbaa', 'bba', 'aaa']
          }
        },
        {
          id: 'l2-b4',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'amber',
          title: 'ε-NFA & Khái niệm ε-closure: Bước nhảy miễn phí không cần đọc ký tự',
          narrative: `Ta tiếp tục mở rộng NFA thêm một bậc linh hoạt nữa để thu được **$\\varepsilon$-NFA**: ngoài các cung mang ký tự thuộc bảng chữ cái $\\Sigma$, máy còn được phép có những **cung chuyển rỗng mang nhãn $\\varepsilon$**. Khi gặp cung $\\varepsilon$, máy có thể tự động chuyển sang trạng thái đích mà **không cần tiêu thụ bất kỳ ký tự nào** của chuỗi đầu vào.

Tại sao cung $\\varepsilon$ lại hữu ích đến vậy? Bởi vì nó giống như những "đầu nối dây điện" giúp ta dễ dàng lắp ghép các automaton nhỏ (chẳng hạn máy của $r$ và máy của $s$) thành automaton lớn (như máy của $r + s$, $rs$, hay $r^*$ trong thuật toán xây dựng $\\varepsilon$-NFA từ Regex của Thompson).

Để theo dõi chính xác toàn bộ các trạng thái mà $\\varepsilon$-NFA có thể đạt tới mà không bỏ sót bất kỳ bước nhảy miễn phí nào, ta định nghĩa hai phép toán bổ trợ là **$\\text{move}(S, a)$** và **$\\varepsilon\\text{-closure}$**:`,
          theorem: {
            title: '📐 Định nghĩa move(S, a), ε-closure và Quy tắc Truy vết ε-NFA',
            body: `- **Phép chuyển trực tiếp $\\text{move}(S, a)$:** Với một tập trạng thái $S \\subseteq Q$ và ký tự $a \\in \\Sigma$, $\\text{move}(S, a) = \\bigcup_{q \\in S} \\delta(q, a)$ là tập hợp tất cả các trạng thái có thể đi tới trực tiếp từ một trạng thái nào đó trong $S$ bằng đúng một cung mang nhãn $a$.\n- **Bao đóng rỗng $\\varepsilon\\text{-closure}(q)$:** Là tập hợp tất cả các trạng thái có thể đi tới từ $q$ bằng cách đi qua **0, 1 hoặc nhiều cung $\\varepsilon$ liên tiếp**. Vì được phép đi $0$ bước, nên $\\varepsilon\\text{-closure}(q)$ **luôn chứa chính $q$**. Mở rộng cho một tập $S$: $\\varepsilon\\text{-closure}(S) = \\bigcup_{q \\in S} \\varepsilon\\text{-closure}(q)$.\n- **Bước khởi đầu (Bước 0):** Trước khi đọc ký tự đầu tiên, máy lập tức lan truyền theo mọi cung $\\varepsilon$ từ $q_0$, nên tập trạng thái ban đầu là $S_0 = \\varepsilon\\text{-closure}(\\{q_0\\})$.\n- **Mỗi bước đọc ký tự $a$:** Ta thực hiện đi theo cung $a$ rồi lập tức lấy bao đóng rỗng lần nữa: $S_{i+1} = \\varepsilon\\text{-closure}\\big(\\text{move}(S_i, a)\\big)$.`
          },
          lookFor: `Hãy quan sát **$\\varepsilon$-NFA Slide 4.44** bên phải: ngay ở **Bước 0** (khi chưa đọc ký tự nào), máy đã tự lan từ trạng thái \`0\` sang tập \`{0, 1, 3}\` thông qua hai cung $\\varepsilon$. Với chuỗi \`a\`, máy đi \`0 —ε→ 1 —a→ 2 —ε→ 4\` nên kết thúc tại \`{2, 4}\` (**Chấp nhận**). Sau đó hãy bấm sang \`ab\` để thấy cung \`2 —b→ 1\` đưa máy quay lại \`{1}\` (**Từ chối**).`,
          sim: {
            kind: 'fa-trace',
            title: 'ε-NFA Slide 4.44 — Lan truyền tự động qua ε-closure',
            context: 'Đối tượng mô phỏng là **$\\varepsilon$-NFA Slide 4.44** gồm $5$ trạng thái $\\{0, 1, 2, 3, 4\\}$ trên $\\Sigma = \\{a, b\\}$, khởi đầu tại $0$, chấp nhận tại $F = \\{4\\}$. Máy có ba cung rỗng `0 → 1`, `0 → 3`, `2 → 4` cho phép nhảy miễn phí không cần đọc ký tự. Mô phỏng minh họa phép tính $\\varepsilon\\text{-closure}(\\text{move}(S, a))$ ở mỗi bước đọc chuỗi $w$.',
            preset: 'slide444_enfa',
            word: 'a',
            sampleWords: ['b', 'a', 'ab', 'aba', 'e']
          },
          check: {
            question: 'Trong ε-NFA Slide 4.44 (có các cung `0 —ε→ 1`, `0 —ε→ 3`, `1 —a→ 2`, `2 —ε→ 4` với $F = \\{4\\}$), vì sao chuỗi chỉ gồm một ký tự `a` lại được chấp nhận?',
            options: [
              'Vì trạng thái 2 là trạng thái chấp nhận',
              'Vì máy nhảy tự do `0 —ε→ 1`, đọc ký tự `a` sang `2`, rồi nhảy tiếp `2 —ε→ 4 ∈ F`',
              'Vì máy bỏ qua ký tự `a` và đi thẳng từ `0` sang `4`'
            ],
            answer: 1,
            explanation: 'Hoàn toàn chính xác! Ở bước khởi tạo ta có $S_0 = \\varepsilon\\text{-cl}(\\{0\\}) = \\{0, 1, 3\\}$. Khi đọc ký tự `a`, ta tính $\\text{move}(S_0, a) = \\{2\\}$, sau đó lấy bao đóng rỗng $\\varepsilon\\text{-cl}(\\{2\\}) = \\{2, 4\\}$. Vì $4 \\in F$ nên chuỗi `a` được chấp nhận.'
          },
          bridge: `**🔗 Kết nối sang Bài 3:** Nhìn bề ngoài, NFA và $\\varepsilon$-NFA có vẻ mạnh hơn DFA rất nhiều vì chúng có thể phân thân song song và nhảy tự do qua cung $\\varepsilon$. Thế nhưng liệu NFA có thực sự nhận diện được nhiều ngôn ngữ hơn DFA không? Ở Bài 3, ta sẽ chứng minh một kết quả gây bất ngờ: **sức mạnh của NFA và DFA là hoàn toàn ngang nhau**, nhờ vào **Thuật toán Tập con (Subset Construction)**.`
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
      tagline: 'Chứng minh tính không tất định không làm tăng sức mạnh biểu diễn, hiểu cận trên 2ᴺ và cách lấy phần bù đúng chuẩn',
      conceptChain: 'Bài toán tương đương L(D)=L(N) → Biến mỗi tập con S ⊆ Qₙ thành 1 trạng thái DFA → Công thức δ(S,a) = ε-cl(move(S,a)) → Cận trên 2ᵐ (m = |Qₙ|) → Quy trình lấy phần bù NFA',
      prereq: 'Bài 2: Tập trạng thái hoạt động của NFA & phép toán ε-closure',
      leadsTo: 'Bài 4: Tối tiểu hóa DFA (Myhill–Nerode clₖ) & Phép toán Tích',
      beats: [
        {
          id: 'l3-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Bài toán Tương đương & Ý tưởng của Rabin–Scott: Biến "Tập trạng thái" thành "Một trạng thái"',
          narrative: `Ta gọi hai automaton là **tương đương nhau** nếu chúng nhận diện cùng một ngôn ngữ, tức là chấp nhận cùng một tập hợp chuỗi đầu vào ($L(D) = L(N)$). Câu hỏi đặt ra sau Bài 2 là: *Liệu với mọi NFA (kể cả $\\varepsilon$-NFA), ta có luôn xây dựng được một Complete DFA tương đương với nó hay không?*

Hãy quan sát lại cách hoạt động của NFA ở Bài 2: dù NFA có rẽ thành bao nhiêu nhánh song song đi nữa, tại mỗi bước đọc ký tự, toàn bộ các trạng thái đang hoạt động của nó cũng chỉ tạo thành **một tập con $S \\subseteq Q_N$**.

Giả sử NFA có $N = |Q_N|$ trạng thái. Khi đó, tổng số tập con khác nhau có thể tạo ra từ $Q_N$ là một con số **hữu hạn**: tối đa đúng **$2^N$ tập con** (tính cả tập rỗng $\\emptyset$).

Từ nhận xét giản dị đó, hai nhà khoa học Michael Rabin và Dana Scott (1959 — giải thưởng Turing năm 1976) đã đề xuất **Thuật toán Xây dựng Tập con (Subset Construction)**:
> *"Thay vì để máy phân thân, ta tạo ra một chiếc DFA mà **mỗi trạng thái của DFA đại diện cho nguyên một tập con $S \\subseteq Q_N$**. Khi đang đứng tại nút $S$ và đọc ký tự $a$, DFA chỉ việc chuyển **tất định** sang đúng một nút duy nhất mang tên là tập hợp đích đến $S' = \\varepsilon\\text{-closure}(\\text{move}(S, a))$."*

Trong thực hành, ta không cần liệt kê cả $2^N$ tập con ngay từ đầu. Ta chỉ bắt đầu từ tập khởi đầu $S_0$, rồi duyệt mở rộng dần từng tập con mới xuất hiện (theo kiểu duyệt theo chiều rộng — BFS) cho mọi ký tự $a \\in \\Sigma$ cho đến khi không sinh thêm tập con mới nào nữa.`,
          theorem: {
            title: '📐 Định lý Tương đương Rabin–Scott (Subset Construction)',
            body: `Với mọi $\\varepsilon$-NFA $N = (Q_N, \\Sigma, \\delta_N, q_0, F_N)$, luôn tồn tại một Complete DFA $D = (Q_D, \\Sigma, \\delta_D, S_0, F_D)$ sao cho **$L(D) = L(N)$**, được xây dựng như sau:\n- **Tập trạng thái $Q_D$:** Gồm các tập con của $Q_N$ có thể đi tới được từ $S_0$, do đó luôn thỏa mãn cận trên $|Q_D| \\le 2^{|Q_N|}$.\n- **Trạng thái khởi đầu:** $S_0 = \\varepsilon\\text{-closure}(\\{q_0\\})$.\n- **Hàm chuyển tất định:** Với mỗi tập con $S \\in Q_D$ và ký tự $a \\in \\Sigma$, ta đặt $\\delta_D(S, a) = \\varepsilon\\text{-closure}\\big(\\text{move}(S, a)\\big)$.\n- **Tập trạng thái chấp nhận:** Một nút tập con $S$ thuộc $F_D$ khi và chỉ khi $S$ chứa **ít nhất một** trạng thái chấp nhận của NFA gốc, tức là $S \\cap F_N \\neq \\emptyset$.`
          },
          lookFor: `Bạn hãy bấm **Bước sau ▶** ở khung mô phỏng bên phải để theo dõi từng tập con của **NFA Slide 4.45** được sinh ra theo từng bước duyệt. Ở mỗi bước, các trạng thái thành phần sẽ phát sáng đồng thời trên NFA gốc và trên nút tập con tương ứng của DFA kết quả.`,
          sim: {
            kind: 'subset-step',
            title: 'Chạy từng bước Subset Construction — Slide 4.45',
            context: 'Cho **NFA Slide 4.45** gồm $4$ trạng thái $\\{0, 1, 2, 3\\}$ trên $\\Sigma = \\{a, b, c\\}$, bắt đầu tại $0$ và chấp nhận tại $F = \\{2\\}$ (có nhánh rẽ không tất định `0 —b→ {0, 3}`). Bài toán là chuyển NFA này thành một DFA tương đương bằng **Thuật toán Tập con**, trong đó mỗi trạng thái mới là một tập con $S \\subseteq \\{0, 1, 2, 3\\}$.',
            preset: 'slide445',
            includeDeadState: true
          }
        },
        {
          id: 'l3-b2',
          phase: '🔬 Cơ chế',
          phaseTone: 'cyan',
          title: 'Thực hành Chuyển đổi ε-NFA & Quy ước Trạng thái Rỗng ∅',
          narrative: `Khi thực hiện thuật toán Subset Construction bằng tay trong phòng thi, hai điểm dễ gây mất điểm nhất là **xử lý cung $\\varepsilon$** và **quy ước đếm trạng thái tập rỗng $\\emptyset$**.

**1. Nguyên tắc bất di bất dịch với $\\varepsilon$-NFA:**
- **Tại bước khởi tạo:** Trạng thái bắt đầu của DFA luôn là $S_0 = \\varepsilon\\text{-closure}(\\{q_0\\})$, tuyệt đối không lấy riêng $\\{q_0\\}$ nếu từ $q_0$ có cung $\\varepsilon$ đi ra. Nếu $S_0$ đã chứa sẵn một trạng thái thuộc $F_N$, thì $S_0$ là trạng thái chấp nhận (đồng nghĩa máy chấp nhận chuỗi rỗng $\\varepsilon$).
- **Tại mỗi ô trong bảng chuyển:** Với tập con $S$ và ký tự $a$, ta luôn tính hai bước theo đúng thứ tự: trước tiên tìm $\\text{move}(S, a)$ (đi đúng một bước mang nhãn $a$), sau đó **lập tức lấy $\\varepsilon$-closure** của tập vừa tìm được để thu ra tên trạng thái đích $S'$.

**2. Khi nào trạng thái tập rỗng $\\emptyset$ xuất hiện trong DFA kết quả?**
Nếu từ tất cả các trạng thái thuộc $S$ đều không có cung nào đi ra mang nhãn $a$, thì $\\text{move}(S, a) = \\emptyset$. Khi đó ta có hai quy ước biểu diễn:
- **Complete DFA (giữ trạng thái chết $\\emptyset$):** Ta coi $\\emptyset$ là một trạng thái bình thường của DFA với các cung tự lặp $\\delta_D(\\emptyset, a) = \\emptyset$ cho mọi $a \\in \\Sigma$.
- **Partial DFA (bỏ qua trạng thái chết $\\emptyset$):** Ta để trống ô chuyển đó và không đưa $\\emptyset$ vào đồ thị; khi ấy số trạng thái của DFA giảm đi đúng **1 trạng thái** so với Complete DFA.`,
          lookFor: `Khung bên phải đang mở **Rev 1712 NFA** (4 trạng thái). Bạn hãy thử bật và tắt ô **"Bao gồm nút chết ∅"**: vì trong Rev 1712 mọi tập con đạt được đều có cung đi ra cho cả \`a\` và \`b\`, nên trạng thái $\\emptyset$ không bao giờ xuất hiện và cả hai quy ước đều cho đúng **7 trạng thái DFA**. Sau đó, hãy chuyển sang **Slide 4.44 ε-NFA** và **Slide 4.56** để quan sát trực tiếp vai trò của $\\varepsilon$-closure và nút chết $\\emptyset$.`,
          sim: {
            kind: 'subset-step',
            title: 'Khám phá quy ước nút chết ∅ & ε-closure',
            context: 'Cho một NFA hoặc $\\varepsilon$-NFA (chọn qua các nút đề bên dưới). Vấn đề cần khảo sát là chạy thuật toán Tập con từ $S_0 = \\varepsilon\\text{-cl}(\\{q_0\\})$ và so sánh số trạng thái DFA thu được giữa quy ước **Complete DFA** (có giữ nút chết $\\emptyset$) với **Partial DFA** (bỏ nút $\\emptyset$).',
            preset: 'rev1712',
            includeDeadState: true,
            altPresets: [
              { key: 'rev1712', label: 'Rev 1712 (4 → 7)' },
              { key: 'slide444_enfa', label: 'Slide 4.44 ε-NFA' },
              { key: 'slide456', label: 'Slide 4.56 (3 → 5 / 6 gồm ∅)' },
              { key: 'hk182_nfa', label: 'HK182 NFA' }
            ]
          }
        },
        {
          id: 'l3-b3',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'amber',
          title: 'Bài toán Phần bù Ngôn ngữ: Tại sao KHÔNG ĐƯỢC đảo tập F trực tiếp trên NFA?',
          narrative: `Cho một ngôn ngữ $L \\subseteq \\Sigma^*$, **ngôn ngữ phần bù** của nó là $\\overline{L} = \\Sigma^* \\setminus L$, bao gồm tất cả những chuỗi **không** thuộc $L$. Để xây dựng máy nhận diện $\\overline{L}$ từ máy nhận diện $L$, ta cần máy mới chấp nhận mọi chuỗi mà máy cũ từ chối, và từ chối mọi chuỗi mà máy cũ chấp nhận.

Trên một **Complete DFA**, phép làm này cực kỳ đơn giản: vì mỗi chuỗi $w$ chỉ dẫn đến **duy nhất một** trạng thái $q = \\delta^*(q_0, w)$, ta có quan hệ tương đương chính xác:
$$w \\notin L(M) \\iff q \\notin F \\iff q \\in Q \\setminus F$$
Do đó, chỉ cần đảo tập trạng thái chấp nhận từ $F$ sang $Q \\setminus F$ là ta lập tức thu được Complete DFA nhận diện $\\overline{L(M)}$.

Tuy nhiên, nếu áp dụng máy móc cách đảo $F \\leftrightarrow Q \\setminus F$ **trực tiếp lên một NFA**, kết quả sẽ **sai hoàn toàn** vì hai lý do sau:
1. **Nhánh song song gây mâu thuẫn:** Khi đọc một chuỗi $w$, NFA có thể phân thân đi tới hai trạng thái cùng lúc, chẳng hạn $\\{q_1, q_2\\}$ với $q_1 \\in F$ và $q_2 \\notin F$. Ở NFA gốc, vì $q_1 \\in F$ nên chuỗi $w$ được chấp nhận. Nếu ta đảo $F$ thành $Q \\setminus F$, lúc này $q_2$ lại trở thành trạng thái chấp nhận mới, khiến nhánh đi tới $q_2$ **vẫn chấp nhận** chuỗi $w$! Kết quả là chuỗi $w$ vừa thuộc $L$, vừa thuộc máy "đảo $F$".
2. **Nhánh bị chết giữa chừng:** Nếu một chuỗi $w$ không có đường đi hợp lệ nào trên NFA ($\\delta^*(q_0, w) = \\emptyset$), chuỗi này vốn bị từ chối nên đáng lẽ phải thuộc $\\overline{L}$. Thế nhưng dù ta đảo $F$ kiểu gì đi nữa, tập đích vẫn là $\\emptyset$, nên máy mới vẫn từ chối $w$.

**Quy trình duy nhất đúng toán học để lấy phần bù của một NFA:**
$$\\text{NFA} \\;\\xrightarrow{\\text{Subset Construction (giữ nút chết } \\emptyset\\text{)}}\\; \\text{Complete DFA} \\;\\xrightarrow{\\text{Đảo } F \\leftrightarrow Q \\setminus F}\\; \\text{DFA nhận diện } \\overline{L}$$`,
          lookFor: `Hãy quan sát **Slide 4.56 NFA** bên phải khi bật tùy chọn **"Bao gồm nút chết ∅"**: trạng thái chết \`∅\` xuất hiện rõ ràng trong bảng chuyển của Complete DFA. Khi ta đảo tập chấp nhận để lấy phần bù, chính nút \`∅\` này sẽ trở thành một trạng thái **chấp nhận**, đón nhận toàn bộ những chuỗi trước đây bị chết nhánh trên NFA!`,
          sim: {
            kind: 'subset-step',
            title: 'Slide 4.56: Vai trò sống còn của nút chết ∅ khi lấy Phần bù',
            context: 'Cho **NFA Slide 4.56** gồm $3$ trạng thái $\\{0, 1, 2\\}$ trên $\\Sigma = \\{a, b\\}$, bắt đầu tại $0$ và chấp nhận tại $F = \\{0, 2\\}$ (thiếu cung `a` từ `0` và cung `b` từ `1`). Bài toán là xây dựng Complete DFA tương đương để thấy vì sao phải **giữ lại nút chết $\\emptyset$** trước khi đảo $F \\leftrightarrow Q \\setminus F$ để lấy ngôn ngữ phần bù $\\overline{L}$.',
            preset: 'slide456',
            includeDeadState: true
          },
          check: {
            question: 'Nếu một NFA có 5 trạng thái, số trạng thái tối đa (cận trên lý thuyết) của Complete DFA tương đương sau khi chạy Subset Construction là bao nhiêu?',
            options: [
              '5 trạng thái',
              '25 trạng thái ($5^2$)',
              '32 trạng thái ($2^5$)'
            ],
            answer: 2,
            explanation: 'Mỗi trạng thái của DFA kết quả tương ứng với một tập con của tập 5 trạng thái NFA. Một tập có $N$ phần tử có tổng cộng $2^N$ tập con (tính cả tập rỗng $\\emptyset$), nên cận trên là $2^5 = 32$. Trong thực tế, nhiều tập con không thể đi tới được từ $S_0$ nên số trạng thái thực tế thường ít hơn $32$.'
          },
          bridge: `**🔗 Kết nối sang Bài 4:** Thuật toán Tập con đảm bảo mọi NFA đều chuyển được sang DFA, nhưng nhược điểm là DFA thu được thường khá cồng kềnh và chứa nhiều trạng thái dư thừa (ví dụ Rev 1712 sinh ra 7 trạng thái dù thực chất chỉ cần 5). Làm thế nào để nén một DFA bất kỳ xuống kích thước nhỏ nhất có thể, và liệu chiếc DFA nhỏ nhất ấy có duy nhất không? Bài 4 sẽ giải đáp trọn vẹn câu hỏi này bằng **Định lý Myhill–Nerode**.`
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
      tagline: 'Khi nào hai trạng thái là dư thừa và gộp được làm một? Thuật toán phân hoạch clₖ, tính duy nhất của minDFA và Product Automaton',
      conceptChain: 'Bài toán tối tiểu hóa → Xóa trạng thái không đến được → Quan hệ tương đương p ≡ q → Phân hoạch cl₀→cl₁→...→clₙ → Định lý Myhill–Nerode → Tính chất Đóng & Tích Q₁×Q₂',
      prereq: 'Bài 3: Complete DFA & tính tương đương NFA ≡ DFA',
      leadsTo: 'Bài 5: Chuyển ngược FA → Regex (GTG/Arden), Pumping Lemma & ILP',
      beats: [
        {
          id: 'l4-b1',
          phase: '🌱 Khởi nguồn',
          phaseTone: 'emerald',
          title: 'Bài toán Tối tiểu hóa DFA: Khi nào hai trạng thái có thể "gộp làm một"?',
          narrative: `Một ngôn ngữ chính quy có thể được nhận diện bởi rất nhiều DFA khác nhau — chiếc thì gọn nhẹ, chiếc lại cồng kềnh dư thừa do sinh ra từ Subset Construction. **Bài toán Tối tiểu hóa DFA (DFA Minimization)** đặt mục tiêu: *Cho trước một Complete DFA $M$, hãy tìm một Complete DFA tương đương với $M$ nhưng có **số lượng trạng thái ít nhất có thể** (gọi là **minDFA**).*

Để rút gọn một DFA, ta cần loại bỏ hai nguồn dư thừa:

**1. Các trạng thái không đến được (Unreachable States):**
Nếu không tồn tại bất kỳ chuỗi đầu vào nào đưa máy đi từ trạng thái khởi đầu $q_0$ tới trạng thái $q$, thì $q$ hoàn toàn vô dụng trong quá trình tính toán. Bước dọn dẹp bắt buộc đầu tiên là tìm tất cả trạng thái đến được từ $q_0$ và xóa sạch các trạng thái còn lại.

**2. Các trạng thái tương đương (Indistinguishable States):**
Hãy tưởng tượng bạn đứng ở trạng thái $p$ còn người bạn của mình đứng ở trạng thái $q$. Sau đó ta thử đưa **mọi chuỗi hậu tố $w \\in \\Sigma^*$** có thể nghĩ ra cho cả hai cùng đọc tiếp:
- Nếu với **mọi** chuỗi $w \\in \\Sigma^*$, việc xuất phát từ $p$ chấp nhận $w$ **khi và chỉ khi** việc xuất phát từ $q$ cũng chấp nhận $w$:
  $$p \\equiv q \\iff \\forall w \\in \\Sigma^*:\\; \\delta^*(p, w) \\in F \\iff \\delta^*(q, w) \\in F$$
  thì nhìn từ bên ngoài, không có phép thử nào phân biệt được $p$ với $q$. Ta nói $p$ và $q$ **tương đương nhau** và có thể gộp chúng thành một trạng thái duy nhất.
- Ngược lại, chỉ cần tồn tại **một chuỗi phân biệt $w$** khiến một bên dẫn tới trạng thái chấp nhận còn bên kia dẫn tới trạng thái từ chối, thì $p \\not\\equiv q$ và ta bắt buộc phải giữ chúng tách rời.`,
          theorem: {
            title: '📐 Định lý Myhill–Nerode & Tính Duy nhất của minDFA',
            body: `1. **Chia lớp tương đương:** Quan hệ $\\equiv$ phân chia tập trạng thái đến được $Q_{\\text{reach}}$ thành các nhóm rời nhau gọi là các **lớp tương đương**, sao cho hai trạng thái nằm chung một lớp khi và chỉ khi chúng có hành vi giống hệt nhau với mọi chuỗi tương lai.\n2. **Xây dựng minDFA (DFA thương):** Khi ta gộp mỗi lớp tương đương thành đúng một nút đại diện và giữ nguyên các cung chuyển giữa các lớp, ta thu được **minDFA** có số trạng thái nhỏ nhất có thể.\n3. **Tính duy nhất (đến sai khác cách đặt tên):** Mọi ngôn ngữ chính quy $L$ đều có **DUY NHẤT một Complete minDFA** — hai Complete minDFA bất kỳ của $L$ luôn có cấu trúc đỉnh và cung giống hệt nhau (gọi là **đẳng cấu**, ký hiệu $\\cong$), chỉ có thể khác nhau ở cách đặt nhãn tên nút. Hệ quả thực tiễn cực mạnh: để kiểm tra $L(M_1) = L(M_2)$, ta chỉ cần tối tiểu hóa cả hai máy rồi đối chiếu xem hai minDFA có đẳng cấu hay không.`
          },
          lookFor: `Khung bên phải là **DFA 9 trạng thái kinh điển Slide 4.55** ($q_0 = 0, F = \\{1, 6\\}$). Bạn hãy bấm lần lượt **cl₀ → Vòng 1 → Vòng 2** để quan sát 9 trạng thái tự động gom lại thành đúng **4 lớp tương đương** là \`{0,5,8}\`, \`{1,6}\`, \`{2,4}\` và \`{3,7}\`.`,
          sim: {
            kind: 'min-dfa-step',
            title: 'Tối tiểu hóa từng vòng cl₀ → cl₂ (Slide 4.55: 9 → 4)',
            context: 'Cho **Complete DFA Slide 4.55** gồm $9$ trạng thái $\\{0, 1, \\dots, 8\\}$ trên $\\Sigma = \\{a, b\\}$, khởi đầu tại $0$ và chấp nhận tại $F = \\{1, 6\\}$. Vấn đề cần giải là tìm các nhóm trạng thái tương đương (không phân biệt được bởi mọi chuỗi hậu tố) để gộp lại thành Complete minDFA nhỏ nhất có cùng ngôn ngữ.',
            preset: 'slide455'
          }
        },
        {
          id: 'l4-b2',
          phase: '🔬 Cơ chế',
          phaseTone: 'cyan',
          title: 'Thuật toán Bảng phân hoạch clₖ (Partition Refinement): Cách làm tay & Tính dừng',
          narrative: `Định nghĩa $p \\equiv q$ đòi hỏi kiểm tra với *mọi* chuỗi $w \\in \\Sigma^*$, mà ta rõ ràng không thể thử hết vô hạn chuỗi bằng tay. Thay vào đó, **thuật toán phân hoạch tinh dần (Partition Refinement)** phân loại các trạng thái theo **độ dài tối đa $k$ của chuỗi phân biệt**.

Ta ký hiệu **$\\text{cl}_k(s)$** là số thứ tự của lớp (nhóm) chứa trạng thái $s$ ở vòng thứ $k$. Hai trạng thái được xếp chung một lớp ở vòng $k$ nếu chưa tồn tại chuỗi nào có độ dài $\\le k$ phân biệt được chúng. Quy trình gồm các bước rất rõ ràng:

- **Vòng 0 (Khởi tạo $\\text{cl}_0$ — xét chuỗi độ dài $0$, tức chuỗi rỗng $\\varepsilon$):**
  Chuỗi rỗng $\\varepsilon$ lập tức phân tách trạng thái chấp nhận khỏi trạng thái không chấp nhận. Vì vậy ta xếp toàn bộ các trạng thái không chấp nhận ($Q \\setminus F$) vào **Lớp 1**, và toàn bộ các trạng thái chấp nhận ($F$) vào **Lớp 2**.
- **Vòng $k$ (Tính $\\text{cl}_k$ từ $\\text{cl}_{k-1}$, với $k = 1, 2, \\dots$):**
  Hai trạng thái $p$ và $q$ vẫn ở chung một lớp tại vòng $k$ khi và chỉ khi chúng thỏa mãn đồng thời hai điều kiện:
  1. Chúng đã ở chung một lớp từ vòng trước: $\\text{cl}_{k-1}(p) = \\text{cl}_{k-1}(q)$.
  2. Với mọi ký tự $a \\in \\Sigma$, các trạng thái đích của chúng cũng nằm chung một lớp ở vòng trước: $\\text{cl}_{k-1}(\\delta(p, a)) = \\text{cl}_{k-1}(\\delta(q, a))$.
  
  Khi kẻ bảng làm bài, với mỗi trạng thái $s$, ta chỉ cần đọc bộ chữ ký gồm mã lớp hiện tại và mã lớp của các nút đích: $\\big(\\text{cl}_{k-1}(s),\\; \\text{cl}_{k-1}(\\delta(s, a)),\\; \\text{cl}_{k-1}(\\delta(s, b)), \\dots\\big)$. Những trạng thái có **bộ chữ ký hoàn toàn giống nhau** sẽ được gán chung một mã lớp mới trong cột $\\text{cl}_k$; ngược lại, khác chữ ký thì tách sang lớp mới.

**Tại sao thuật toán chắc chắn dừng sau tối đa $|Q| - 1$ vòng?**
Mỗi vòng lặp mà thuật toán chưa dừng phải tách ít nhất một lớp cũ thành hai lớp nhỏ hơn, làm tổng số lớp tăng thêm tối thiểu $1$. Vì tổng số lớp không bao giờ vượt quá tổng số trạng thái $|Q|$, đến một vòng nào đó sẽ không còn lớp nào bị tách thêm nữa (số lớp ở vòng $k$ bằng đúng số lớp ở vòng $k-1$). Khi ấy thuật toán dừng lại và trả về phân hoạch tối tiểu chính xác.`,
          lookFor: `Bạn hãy chuyển lần lượt qua các đề thi thật ở thanh nút bên phải (**HK231 Q19: 7→5**, **HK192 Q11: 5→4**, **Rev 1712 Q13**) và bấm qua từng vòng $\\text{cl}_k$ để đối chiếu cột chữ ký chuyển trạng thái với quy tắc kẻ bảng đi thi.`,
          sim: {
            kind: 'min-dfa-step',
            title: 'Luyện Bảng phân hoạch clₖ trên các Đề thi thật HCMUT',
            context: 'Cho một Complete DFA trích từ các đề thi thật (chọn bằng hàng nút phía dưới). Bài toán là lập bảng phân hoạch tinh dần $\\text{cl}_0, \\text{cl}_1, \\dots$ dựa trên chữ ký chuyển trạng thái cho đến khi số lớp không tăng nữa, nhằm xác định số trạng thái tối thiểu của minDFA.',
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
          title: 'Tính chất Đóng & Product Automaton (Q₁ × Q₂)',
          narrative: `Trong lý thuyết ngôn ngữ hình thức, một lớp ngôn ngữ được gọi là **đóng (closed)** dưới một phép toán (như hợp, giao, hiệu hay phần bù) nếu khi ta áp dụng phép toán đó lên các ngôn ngữ thuộc lớp này, kết quả thu được vẫn nằm trong chính lớp ngôn ngữ đó.

Ta đặt câu hỏi: *Nếu $L_1$ và $L_2$ đều là ngôn ngữ chính quy (được nhận diện bởi hai Complete DFA là $M_1 = (Q_1, \\Sigma, \\delta_1, q_{01}, F_1)$ và $M_2 = (Q_2, \\Sigma, \\delta_2, q_{02}, F_2)$), thì các ngôn ngữ $L_1 \\cap L_2$, $L_1 \\cup L_2$, $L_1 \\setminus L_2$ có chắc chắn vẫn là ngôn ngữ chính quy hay không?*

Câu trả lời là **CÓ**, và cách chứng minh mang tên **Automaton Tích (Product Automaton)** có ý tưởng vô cùng đẹp: **ta cho hai chiếc máy $M_1$ và $M_2$ chạy song song cùng một lúc trên cùng một chuỗi đầu vào!**

Cụ thể, ta xây dựng một Complete DFA mới có tập trạng thái là **tích Đề-các** $Q_1 \\times Q_2 = \\{(p, q) \\mid p \\in Q_1, q \\in Q_2\\}$ (mỗi trạng thái là một cặp có thứ tự ghi nhớ vị trí hiện tại của cả hai máy):
- **Trạng thái khởi đầu:** Cặp $(q_{01}, q_{02})$.
- **Hàm chuyển đồng bộ:** Khi đọc ký tự $a$, cả hai máy cùng bước đi một nhịp độc lập với nhau:
  $$\\delta\\big((p, q), a\\big) = \\big(\\delta_1(p, a),\\; \\delta_2(q, a)\\big)$$
- **Chọn tập chấp nhận $F$ theo phép toán mong muốn:** Trên *cùng một đồ thị tích* $Q_1 \\times Q_2$ đó, chỉ cần thay đổi điều kiện chấp nhận của cặp $(p, q)$, ta lập tức thu được 4 phép toán tập hợp khác nhau:
  - **Phép giao ($L_1 \\cap L_2$):** Chấp nhận khi cả hai máy cùng chấp nhận, tức $F = \\{(p, q) \\mid p \\in F_1 \\land q \\in F_2\\}$.
  - **Phép hợp ($L_1 \\cup L_2$):** Chấp nhận khi ít nhất một trong hai máy chấp nhận, tức $F = \\{(p, q) \\mid p \\in F_1 \\lor q \\in F_2\\}$.
  - **Phép hiệu ($L_1 \\setminus L_2$):** Chấp nhận khi $M_1$ chấp nhận nhưng $M_2$ từ chối, tức $F = \\{(p, q) \\mid p \\in F_1 \\land q \\notin F_2\\}$.
  - **Phép hiệu đối xứng ($L_1 \\triangle L_2$):** Là tập hợp các chuỗi chỉ thuộc *đúng một* trong hai ngôn ngữ (tức $F = \\{(p, q) \\mid (p \\in F_1) \\neq (q \\in F_2)\\}$). Phép toán này cực kỳ hữu ích để kiểm tra tương đương: hai ngôn ngữ bằng nhau $L_1 = L_2$ khi và chỉ khi $L_1 \\triangle L_2 = \\emptyset$ (không có chuỗi nào phân biệt được chúng).`,
          lookFor: `Ở khung bên phải (ví dụ **Slide 4.62**: $L_1$ gồm các chuỗi kết thúc bằng \`a\`, còn $L_2$ gồm các chuỗi bắt đầu bằng \`b\`), bạn hãy bấm lần lượt từng nút **Giao (∩)**, **Hợp (∪)**, **Hiệu (\\)**, **Hiệu ĐX (△)** và **Phần bù** để quan sát cùng một cấu trúc tích tạo ra đủ 5 ngôn ngữ khác nhau.`,
          sim: {
            kind: 'product-op',
            title: 'Khám phá 5 Phép toán Đóng trên Product Automaton',
            context: 'Trên bảng chữ cái $\\Sigma = \\{a, b\\}$, cho hai ngôn ngữ chính quy: $L_1$ gồm mọi chuỗi **kết thúc bằng `a`** (biểu diễn bởi `(a+b)*a`) và $L_2$ gồm mọi chuỗi **bắt đầu bằng `b`** (biểu diễn bởi `b(a+b)*`). Mô phỏng dựng máy tích $Q_1 \\times Q_2$ chạy song song hai máy rồi rút gọn về minDFA cho từng phép toán tập hợp bạn chọn.',
            regex1: '(a+b)*a',
            regex2: 'b(a+b)*',
            op: 'intersect'
          },
          check: {
            question: 'Cho $L_1$ có minDFA 2 trạng thái (nhận diện chuỗi có số bit `0` chẵn, $F_1 = \\{\\text{E0}\\}$) và $L_2$ có minDFA 2 trạng thái (nhận diện chuỗi có số bit `1` lẻ, $F_2 = \\{\\text{O1}\\}$ — Đề HK201 Q23). Automaton tích nhận diện phép HỢP $L_1 \\cup L_2$ có bao nhiêu trạng thái chấp nhận?',
            options: [
              '1 trạng thái (chỉ cặp `(E0, O1)`)',
              '2 trạng thái',
              '3 trạng thái (`(E0, E1)`, `(E0, O1)` và `(O0, O1)`)'
            ],
            answer: 2,
            explanation: 'Tích Đề-các tạo ra 4 cặp trạng thái là `(E0, E1)`, `(E0, O1)`, `(O0, E1)` và `(O0, O1)`. Với phép hợp, một cặp được chấp nhận khi $p \\in F_1$ HOẶC $q \\in F_2$. Chỉ có duy nhất cặp `(O0, E1)` vi phạm cả hai điều kiện, do đó máy có đúng **3 trạng thái chấp nhận**.'
          },
          bridge: `**🔗 Kết nối sang Bài 5:** Cho đến lúc này, ta đã đi qua chiều xuôi của lý thuyết ngôn ngữ chính quy: từ Regex chuyển sang $\\varepsilon$-NFA, sang DFA rồi rút gọn về minDFA. Ở Bài 5, ta sẽ **khép kín vòng tròn Định lý Kleene** bằng cách đi theo chiều ngược lại **FA → Regex**, đồng thời chứng minh **giới hạn thật sự của bộ nhớ hữu hạn** qua Bổ đề Bơm và ứng dụng DFA vào bài toán lập lịch ILP.`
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
      tagline: 'Khép kín sự tương đương FA ↔ Regex, chứng minh giới hạn của bộ nhớ hữu hạn và mã hóa ràng buộc lịch trình vào ILP',
      conceptChain: 'Ngôn ngữ Chính quy → Khử trạng thái GTG & Bổ đề Arden → Khép kín Định lý Kleene → Nguyên lý Dirichlet & Bổ đề Bơm → Ràng buộc Chính quy → Đồ thị phân tầng ILP',
      prereq: 'Bài 1–4: Regex, DFA/NFA, Subset Construction & MinDFA',
      leadsTo: 'Chuyển sang Học phần II — Bài 6: Hệ Động lực Rời rạc 1D',
      beats: [
        {
          id: 'l5-b1',
          phase: '🔬 Cơ chế',
          phaseTone: 'cyan',
          title: 'Khử trạng thái GTG & Bổ đề Arden: Chuyển ngược Automaton → Biểu thức Chính quy',
          narrative: `Ta gọi một ngôn ngữ là **Ngôn ngữ Chính quy (Regular Language)** nếu nó có thể được mô tả bằng một Biểu thức Chính quy. Ở các bài trước, ta biết mọi Regex đều có thể chuyển thành một $\\varepsilon$-NFA (và từ đó sang DFA). Bây giờ ta giải quyết chiều ngược lại: *Cho trước một DFA hoặc NFA bất kỳ $M$, làm thế nào để tìm ra một Biểu thức Chính quy $E$ sao cho $L(E) = L(M)$?*

Có hai phương pháp chuẩn để làm việc này: phương pháp đồ thị (**Khử trạng thái GTG**) và phương pháp đại số (**Bổ đề Arden**).

**1. Phương pháp Khử trạng thái trên GTG (State Elimination — Slide 4.48–4.52):**
Ta định nghĩa **Đồ thị Chuyển Tổng quát (Generalized Transition Graph — GTG)** là một đồ thị có hướng giống automaton, nhưng nhãn trên mỗi cung không chỉ là một ký tự đơn mà có thể là **cả một Biểu thức Chính quy** (nếu giữa hai nút không có cung nối trực tiếp, ta coi nhãn cung đó bằng $\\emptyset$). Thuật toán gồm 3 bước:
- **Bước 1 (Chuẩn hóa hai đầu):** Thêm một nút nguồn mới $q_s$ có cung $q_s \\xrightarrow{\\varepsilon} q_0$ (đảm bảo $q_s$ không có cung đi vào), và thêm một nút đích mới $q_f$ nhận cung $q \\xrightarrow{\\varepsilon} q_f$ từ mọi trạng thái chấp nhận $q \\in F$ (đảm bảo $q_f$ là trạng thái kết thúc duy nhất và không có cung đi ra).
- **Bước 2 (Khử lần lượt từng nút trung gian $k \\notin \\{q_s, q_f\\}$):** Trước khi xóa nút $k$, với mọi cặp nút $(i, j)$ có đường đi xuyên qua $k$, ta thay toàn bộ các đường đi từ $i$ vào $k$ (nhãn $R_{ik}$), tự lặp tùy ý tại $k$ (nhãn $R_{kk}^*$) rồi đi từ $k$ ra $j$ (nhãn $R_{kj}$) bằng cách cộng dồn vào cung tắt trực tiếp giữa $i$ và $j$:
  $$R'_{ij} = R_{ij} + R_{ik}\\,(R_{kk})^*\\,R_{kj}$$
- **Bước 3 (Đọc kết quả):** Lặp lại cho đến khi đồ thị chỉ còn đúng hai nút $q_s \\xrightarrow{R} q_f$. Khi đó, nhãn $R$ trên cung duy nhất còn lại chính là Biểu thức Chính quy tương đương hoàn toàn với automaton gốc.

**2. Phương pháp đại số song song — Hệ phương trình Ngôn ngữ & Bổ đề Arden:**
Thay vì vẽ lại đồ thị sau mỗi bước khử, ta đặt mỗi trạng thái $q_i$ tương ứng với một ẩn ngôn ngữ $X_i$ — đại diện cho **tập hợp tất cả các chuỗi đưa máy đi từ trạng thái $q_i$ tới được tập chấp nhận $F$** (cần tìm $X_{q_0}$). Nhìn các cung đi ra từ $q_i$, ta lập được một hệ phương trình ngôn ngữ tuyến tính (cộng thêm $\\varepsilon$ vào vế phải nếu $q_i \\in F$).

Để giải hệ phương trình này, ta sử dụng **Bổ đề Arden**: xét phương trình một ẩn có dạng $X = A X + B$, trong đó $A$ và $B$ là các ngôn ngữ đã biết. Nếu **$\\varepsilon \\notin A$** (tức là $A$ không chứa chuỗi rỗng), thì phương trình có **nghiệm duy nhất là $X = A^* B$**. *(Lưu ý: điều kiện $\\varepsilon \\notin A$ là bắt buộc, bởi vì nếu $\\varepsilon \\in A$ thì với mọi ngôn ngữ $C$ bất kỳ, biểu thức $A^*(B \\cup C)$ cũng thỏa mãn phương trình nên nghiệm sẽ không còn duy nhất.)* Tương tự, với dạng nhân bên phải $X = X A + B$ (và $\\varepsilon \\notin A$), nghiệm duy nhất là $X = B A^*$.`,
          theorem: {
            title: '📐 Định lý Kleene (Khép kín 2 chiều)',
            body: `Một ngôn ngữ $L \\subseteq \\Sigma^*$ là **Ngôn ngữ Chính quy** khi và chỉ khi cả bốn mô hình biểu diễn sau đều có sức mạnh tương đương nhau:\n$$\\exists\\text{ Regex } E \\iff \\exists\\;\\varepsilon\\text{-NFA} \\iff \\exists\\text{ NFA} \\iff \\exists\\text{ Complete minDFA duy nhất}$$`
          },
          lookFor: `Khung bên phải trình bày quá trình khử nút GTG cho **DFA Slide 4.23** kèm hệ phương trình Arden tương ứng. Bạn hãy bấm **Bước sau ▶** từng bước một để theo dõi nút nguồn \`qs\` và đích \`qf\` được thêm vào, từng nút trung gian được khử bằng công thức $R_{ij} + R_{ik} R_{kk}^* R_{kj}$, và xem hệ thống tự kiểm chứng Regex cuối tương đương 100% với FA gốc.`,
          sim: {
            kind: 'gtg-step',
            title: 'Khử trạng thái GTG từng bước + Hệ phương trình Arden',
            context: 'Đầu vào là **DFA Slide 4.23** gồm $3$ trạng thái $\\{q_0, q_1, q_2\\}$ trên $\\Sigma = \\{a, b\\}$, bắt đầu tại $q_0$ và chấp nhận tại $F = \\{q_1\\}$. Bài toán là đi theo chiều ngược lại của Định lý Kleene: thêm nguồn $q_s$ và đích $q_f$, rồi khử dần các nút trung gian để thu được một biểu thức chính quy $E$ tương đương với $L(M)$.',
            preset: 'slide423'
          }
        },
        {
          id: 'l5-b2',
          phase: '📐 Định lý & Chứng minh',
          phaseTone: 'amber',
          title: 'Giới hạn của Bộ nhớ Hữu hạn: Nguyên lý Dirichlet sinh ra Bổ đề Bơm (Pumping Lemma)',
          narrative: `Sau khi thấy sức mạnh của Định lý Kleene, một câu hỏi lớn đặt ra là: *Liệu mọi ngôn ngữ đều là ngôn ngữ chính quy, hay tồn tại những ngôn ngữ mà không một DFA hay Regex nào nhận diện nổi?*

Hãy xét ngôn ngữ rất quen thuộc $L = \\{a^n b^n \\mid n \\ge 0\\}$ (tập các chuỗi gồm một dãy chữ \`a\` theo sau bởi **đúng bấy nhiêu** chữ \`b\`). Trực giác mách bảo ta rằng để kiểm tra một chuỗi như thế, chiếc máy phải đếm được số lượng chữ \`a\` tùy ý lớn — điều vượt quá khả năng của một bộ nhớ hữu hạn.

Để biến trực giác đó thành một chứng minh toán học chặt chẽ, ta sử dụng **Nguyên lý Chuồng bồ câu (Nguyên lý Dirichlet)**:
1. Giả sử phản chứng rằng ngôn ngữ $L$ là chính quy. Khi đó, tồn tại một DFA nhận diện $L$ có hữu hạn trạng thái; ta gọi số lượng trạng thái của DFA đó là **$p$** (đây chính là nguồn gốc của **hằng số bơm $p$**).
2. Ta chọn một chuỗi $w \\in L$ đủ dài sao cho $|w| \\ge p$ rồi đưa vào DFA này.
3. Trong quá trình đọc $p$ ký tự đầu tiên của $w$, máy phải bước qua tổng cộng **$p + 1$ trạng thái** (tính cả trạng thái khởi đầu $q_0$). Vì toàn bộ DFA chỉ có đúng $p$ trạng thái, nên theo nguyên lý Dirichlet, chắc chắn phải có ít nhất một trạng thái bị đi qua **từ 2 lần trở lên**.
4. Đoạn chuỗi con $y$ nằm giữa hai lần đi qua cùng một trạng thái đó tạo thành một **vòng lặp khác rỗng** ($|y| \\ge 1$) nằm gọn trong $p$ ký tự đầu tiên ($|xy| \\le p$).
5. Vì đọc đoạn $y$ chỉ đưa máy quay trở về đúng trạng thái cũ, nên nếu ta **xóa bỏ vòng lặp ($i = 0$)** hoặc **lặp vòng lặp đó nhiều lần ($i = 2, 3, \\dots$)**, chiếc DFA vẫn kết thúc tại cùng một trạng thái chấp nhận! Nói cách khác, chuỗi bơm $xy^i z$ bắt buộc phải thuộc $L$ với mọi $i \\ge 0$.

**Lưu ý cốt tử về mục đích sử dụng:** Bổ đề Bơm chỉ là một **điều kiện cần** của ngôn ngữ chính quy (nếu chính quy thì phải bơm được). Vì vậy, ta **chỉ dùng Bổ đề Bơm để chứng minh một ngôn ngữ KHÔNG chính quy bằng phương pháp phản chứng** (chỉ ra nó vi phạm tính chất bơm), chứ không bao giờ dùng nó để khẳng định một ngôn ngữ là chính quy.`,
          theorem: {
            title: '🎈 Phát biểu Bổ đề Bơm (Pumping Lemma) & Chiến thuật Phản chứng',
            body: `Nếu $L$ là một ngôn ngữ chính quy, thì tồn tại một số nguyên dương $p \\ge 1$ (gọi là hằng số bơm) sao cho với **mọi** chuỗi $w \\in L$ có độ dài $|w| \\ge p$, ta đều có thể tách $w = xyz$ thỏa mãn đồng thời 3 điều kiện:\n1. $|xy| \\le p$ (phần tiền tố và vòng lặp nằm gọn trong $p$ ký tự đầu tiên).\n2. $|y| \\ge 1$ (phần vòng lặp không được rỗng).\n3. Với mọi số nguyên $i \\ge 0$, chuỗi $xy^i z$ vẫn thuộc $L$.\n\n**Chiến thuật phản chứng (Trò chơi Đối thủ):** Giả sử $L$ chính quy với hằng số $p$ bất kỳ do đối thủ chọn. Ta tự chọn một chuỗi mẫu $w \\in L$ phụ thuộc vào $p$ (ví dụ $w = a^p b^p$). Đối thủ được quyền chọn *mọi* cách tách $w = xyz$ hợp lệ thỏa $|xy| \\le p, |y| \\ge 1$. Nhiệm vụ của ta là chỉ ra ít nhất **một giá trị $i$** (thường là $i = 2$ hoặc **$i = 0$**) khiến $xy^i z \\notin L$. Điều mâu thuẫn này chứng tỏ $L$ **không phải ngôn ngữ chính quy**.`
          },
          lookFor: `Hãy chơi trực tiếp **Trò chơi Phản chứng** bên phải với ngôn ngữ bẫy nổi tiếng $L = \\{a^n b^m \\mid n > m\\}$ (chuỗi chọn là $w = a^{p+1} b^p$): khi bấm **$i = 2$**, số chữ \`a\` tăng thêm nên chuỗi vẫn thỏa $n > m$ và chưa tạo ra mâu thuẫn; nhưng khi bấm **$i = 0$** (bơm xuống để xóa bớt chữ \`a\`), số chữ \`a\` tụt xuống $\\le p$, lập tức phá vỡ điều kiện $n > m$!`,
          sim: {
            kind: 'pumping-lab',
            title: 'Trò chơi Phản chứng Pumping Lemma — Bẫy bơm xuống i = 0',
            context: 'Đây là **trò chơi phản chứng** để chứng minh một ngôn ngữ $L$ **không chính quy**: đối thủ chọn hằng số bơm $p$ và cách tách $w = xyz$ thỏa $|xy| \\le p, |y| \\ge 1$ trên chuỗi mẫu $w \\in L$; nhiệm vụ của bạn là chọn số lần bơm $i$ sao cho chuỗi mới $xy^i z$ bị văng ra khỏi $L$.',
            presetId: 'an_gt_bm',
            p: 4,
            xLen: 1,
            yLen: 1,
            pumpI: 2
          },
          check: {
            question: 'Tập hợp tất cả các **số nguyên tố có đúng 3 chữ số** viết ở hệ thập phân (Đề HK201 Q21) có phải là ngôn ngữ chính quy không?',
            options: [
              'KHÔNG — vì quy luật phân bố số nguyên tố không tuần hoàn nên không chính quy',
              'CÓ — vì chỉ có hữu hạn số nguyên tố 3 chữ số (143 số), mà mọi ngôn ngữ hữu hạn đều là ngôn ngữ chính quy',
              'Không thể kết luận được bằng Bổ đề Bơm'
            ],
            answer: 1,
            explanation: 'Đây là bẫy kinh điển của Đề HK201! Tập tất cả các số nguyên tố (vô hạn) thì không chính quy, nhưng tập các số nguyên tố **có đúng 3 chữ số** là một tập **hữu hạn**. Mọi ngôn ngữ hữu hạn đều viết được dưới dạng phép hợp hữu hạn $101 + 103 + \\dots + 997$, nên chắc chắn là ngôn ngữ chính quy.'
          }
        },
        {
          id: 'l5-b3',
          phase: '🔗 Kết nối',
          phaseTone: 'emerald',
          title: 'Ứng dụng sang Tối ưu hóa: Mã hóa Ràng buộc Chính quy vào Quy hoạch Nguyên (ILP)',
          narrative: `Trong các bài toán tối ưu hóa thực tế như xếp ca trực bệnh viện hay lập lịch nhân sự, ta thường mô hình hóa bằng **Quy hoạch Tuyến tính Nguyên (Integer Linear Programming — viết tắt là ILP)**, tức là bài toán tối ưu hàm mục tiêu tuyến tính dưới các phương trình/bất phương trình tuyến tính với biến nguyên.

Tuy nhiên, có những quy tắc nghiệp vụ rất khó viết trực tiếp bằng bất đẳng thức tuyến tính, chẳng hạn: *"Nhân viên không được trực 3 ca liên tiếp"* hoặc *"Mỗi đợt trực phải kéo dài tối thiểu 2 ngày và tối đa 4 ngày"*.

Hãy nhìn lịch làm việc của một nhân viên qua $T$ ca liên tiếp như một **chuỗi độ dài $T$** lấy từ bảng chữ cái hành động $\\Sigma$ (ví dụ $\\Sigma = \\{0, 1\\}$, với \`0\` nghĩa là nghỉ và \`1\` nghĩa là đi trực). Yêu cầu chuỗi hành động $(x_1, x_2, \\dots, x_T)$ phải thuộc một ngôn ngữ chính quy $L(M)$ được gọi là **Ràng buộc Chính quy (Regular Constraint)**.

Slide 4.65–4.72 chỉ ra một phương pháp rất đẹp để chuyển mọi Ràng buộc Chính quy thành hệ ràng buộc tuyến tính của ILP thông qua 3 bước:
1. **Dựng DFA cho quy tắc:** Biểu diễn quy tắc hợp lệ thành một DFA tối giản (ví dụ để tránh \`111\`, ta dùng 3 trạng thái \`q0, q1, q2\` ghi nhớ số ca trực \`1\` liên tiếp hiện tại, và không cho phép cung \`1\` đi ra từ \`q2\`).
2. **Trải DFA theo thời gian thành Đồ thị Phân tầng (Layered DAG):** Ta sao chép các trạng thái của DFA thành $T + 1$ tầng ứng với các mốc thời gian $t = 0, 1, \\dots, T$. Mỗi đỉnh $(t, q)$ mang ý nghĩa *"sau ca thứ $t$, hệ thống đang ở trạng thái $q$"*. Mỗi cung chuyển từ $(t-1, q)$ sang $(t, q')$ mang nhãn $a$ biểu diễn việc chọn hành động $a$ ở ca $t$. Sau đó ta cắt bỏ mọi cung và đỉnh không thể dẫn tới tập chấp nhận $F$ ở tầng cuối $T$.
3. **Viết 3 nhóm ràng buộc tuyến tính theo luồng:** Ta đặt biến nhị phân luồng $f_{t-1, q, a, q'} \\in \\{0, 1\\}$ bằng $1$ nếu đường đi hợp lệ sử dụng cung từ $(t-1, q)$ sang $(t, q')$ với hành động $a$ (ngược lại bằng $0$), và đặt biến quyết định $x_{t, a} \\in \\{0, 1\\}$ bằng $1$ nếu nhân viên chọn hành động $a$ ở ca $t$. Khi đó, lịch làm việc hợp lệ tương ứng chính xác với một đường đi đơn vị từ nguồn $(0, q_0)$ đến tầng đích $T$:
   - **Ràng buộc nguồn ($t = 0$):** Tổng luồng rời khỏi nút khởi đầu $(0, q_0)$ phải bằng đúng $1$.
   - **Ràng buộc bảo toàn luồng ($1 \\le t \\le T-1$):** Tại mỗi nút trung gian $(t, q)$, tổng luồng đi vào nút phải bằng đúng tổng luồng đi ra khỏi nút.
   - **Ràng buộc liên kết biến quyết định:** $x_{t, a} = \\sum_{(q, q')} f_{t-1, q, a, q'}$, đảm bảo hành động $a$ được chọn ở ca $t$ khi và chỉ khi luồng đi qua đúng một cung mang nhãn $a$ ở tầng tương ứng.`,
          lookFor: `Khung bên phải mô phỏng Đồ thị Phân tầng cho quy tắc **"Không trực 3 ca liên tiếp (tránh 111)"**. Bạn hãy bấm thay đổi số ca trực **$T = 2, 3, 4, 5, 6$** để quan sát cách các tầng đỉnh được trải rộng và hệ ràng buộc tuyến tính ILP tự động sinh ra bên dưới.`,
          sim: {
            kind: 'regular-ilp',
            title: 'Trải DFA thành Đồ thị Phân tầng & Sinh Ràng buộc ILP',
            context: 'Bài toán lập lịch một nhân viên làm việc qua $T$ ca liên tiếp, với biến hành động mỗi ca lấy từ $\\Sigma = \\{0, 1\\}$ (`0` = nghỉ, `1` = trực) kèm quy tắc **"không được trực $3$ ca liên tiếp"** (tránh chuỗi con `111`). Mô phỏng trải DFA 3 trạng thái thành Đồ thị Phân tầng $T + 1$ lớp để mã hóa quy tắc thành các ràng buộc tuyến tính ILP.',
            preset: 'no_111_dfa',
            horizon: 4
          },
          bridge: `**🎉 Chúc mừng bạn đã hoàn thành Học phần I (Automata & Ngôn ngữ Hình thức)!** Từ các ký hiệu rời rạc ban đầu, ta đã đi trọn vòng tròn $\\text{Regex} \\leftrightarrow \\text{FA} \\to \\text{minDFA} \\to \\text{Pumping Lemma} \\to \\text{ILP}$.\n\n**🔗 Bước sang Học phần II (Hệ Động lực — Bài 6):** Nếu Automata mô hình hóa các hệ thống chuyển đổi giữa **hữu hạn trạng thái rời rạc**, thì **Hệ Động lực (Dynamical Systems)** mô hình hóa các đại lượng **số thực biến thiên liên tục hoặc rời rạc theo thời gian** — bắt đầu bằng **Hệ Sai phân 1D** ở Bài 6.`
        }
      ]
    }
  ];

  global.LectureCurriculum = {
    LESSONS: PART1_LESSONS
  };
})(typeof window !== 'undefined' ? window : globalThis);
