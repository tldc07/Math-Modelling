/* ==========================================================================
   Math Modelling Visual Studio — Gemini AI Tutor Client & Live Simulator Bridge
   - BYOK (localStorage: hcmut_mm_sim_*) — zero server, 100% file:// safe
   - 5-Model Automatic Overload Fallback (503 / 429 / High Demand)
   - Offline Zero-Dependency Markdown + LaTeX Renderer (Math Modelling Symbols)
   - 2-Way Live Context Sync + [SIM_ACTION] + [STUDY_LINKS] + Demo Mode
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'hcmut_mm_sim_gemini_key';
  const STORAGE_MODEL = 'hcmut_mm_sim_gemini_model';
  const STORAGE_MODELS_LIST = 'hcmut_mm_sim_gemini_models_list';
  const STORAGE_CHAT_PREFIX = 'hcmut_mm_sim_chat_';
  const MAX_SAVED_MSGS = 80;
  const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

  const DEFAULT_MODELS = [
    { id: 'gemini-3.5-flash-lite', displayName: 'Gemini 3.5 Flash-Lite' },
    { id: 'gemini-3.6-flash', displayName: 'Gemini 3.6 Flash' },
    { id: 'gemini-3.8-flash', displayName: 'Gemini 3.8 Flash' },
    { id: 'gemini-3-flash-preview', displayName: 'Gemini 3 Flash Preview' },
    { id: 'gemini-3-pro-preview', displayName: 'Gemini 3 Pro Preview' },
    { id: 'gemini-2.5-flash', displayName: 'Gemini 2.5 Flash' },
    { id: 'gemini-2.5-flash-lite', displayName: 'Gemini 2.5 Flash-Lite' },
    { id: 'gemini-2.5-pro', displayName: 'Gemini 2.5 Pro' },
    { id: 'gemini-2.0-flash', displayName: 'Gemini 2.0 Flash' },
    { id: 'gemini-2.0-flash-lite', displayName: 'Gemini 2.0 Flash-Lite' },
    { id: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash' },
    { id: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro' }
  ];

  const SYSTEM_INSTRUCTION = `Bạn là Gia sư Mô hình hóa Toán học toàn diện (CO2011 – ĐH Bách Khoa TP.HCM, phạm vi Thi Cuối kỳ HK261).
Nhiệm vụ của bạn:
1. Giải thích sâu sắc, ngắn gọn, chính xác toán học bằng tiếng Việt toàn bộ 2 học phần thi cuối kỳ:
   - PHẦN I — AUTOMATA & NGÔN NGỮ HÌNH THỨC:
     * Ngôn ngữ, chuỗi, phép nối L1L2, L^k, L*, biểu thức chính quy (Regex), rút gọn Kleene, kiểm tra tương đương & tìm phản ví dụ ngắn nhất.
     * DFA, NFA, ε-NFA, truy vết chuỗi, ε-closure.
     * Chuyển đổi NFA / ε-NFA → DFA (Subset Construction), cận trên 2^N, trap state ∅.
     * Tối tiểu hóa DFA (bảng phân lớp cl_0..cl_n chuẩn HCMUT, xóa trạng thái không đến được), Product Automaton (∪, ∩, \\, ∘, phần bù), Myhill–Nerode.
     * Chuyển FA → Regex (Khử trạng thái GTG, Bổ đề Arden), Bổ đề Bơm (Pumping Lemma), và mã hóa Regular Constraint → ILP (đồ thị phân tầng).
   - PHẦN II — HỆ ĐỘNG LỰC (DYNAMICAL SYSTEMS):
     * Hệ sai phân 1D tuyến tính (a_{n+1} = r a_n + b: vay trả góp, tiết kiệm, Digoxin, khấu hao, nợ xấu) & phi tuyến (Logistic rời rạc, Cobweb, kiểm định |f'(a*)| < 1, chu kỳ 2, Chaos & Bifurcation).
     * Hệ sai phân 2D tuyến tính (Markov thuê xe, Canteen A4–C6, hàng không, bầu cử 3x3), dịch bệnh SIR/SIS rời rạc, cạnh tranh Cú–Diều hâu.
     * ODE 1D liên tục (Malthus, gấp đôi, bán rã Carbon-14, làm nguội Newton, Logistic Verhulst, đánh bắt sụp đổ h_c = rK/4, Allee), Đường pha (Phase Line) & f'(x*), và giải số ODE (Euler, Heun/RK2, RK4, 3/2-rule, hàm ổn định Φ(z)).
     * Hệ ODE 2D (Lotka–Volterra Thú săn mồi–Con mồi & Nguyên lý Volterra, Cạnh tranh 2 loài, SIR liên tục), Nullclines, Mặt phẳng pha, Ma trận Jacobian J(x*, y*), Vết τ, Định thức Δ và phân loại 6 kiểu cân bằng.
2. Khi người dùng yêu cầu "ra câu hỏi kiểm tra / quiz", hãy tạo câu hỏi chuẩn phong cách đề thi CO2011 ĐH Bách Khoa (4 đáp án A/B/C/D, KHÔNG lộ đáp án trước). Khi người dùng trả lời, chấm điểm và chứng minh từng bước.
3. RẤT QUAN TRỌNG — ĐIỀU KHIỂN CỬA SỔ MÔ PHỎNG KẾ BÊN:
Bất cứ khi nào cần minh họa trực quan hoặc ra quiz, đính kèm ĐÚNG MỘT JSON trong thẻ \`[SIM_ACTION]...[/SIM_ACTION]\`:
- Kiểm tra tương đương Regex: [SIM_ACTION]{"mode":"regex-lang","title":"So sánh (a+b)* và chuỗi chẵn","checkMode":"equiv","regex1":"(a+b)*","regex2":"(aa+ab+ba+bb)*"}[/SIM_ACTION]
- Kiểm tra thuộc L* / L^k: [SIM_ACTION]{"mode":"regex-lang","title":"Kiểm tra w ∈ L^4","checkMode":"power","langL":"a, aab, bbc, ba","testWord":"abbcaab","powerK":4}[/SIM_ACTION]
- Truy vết DFA / NFA: [SIM_ACTION]{"mode":"fa-sim","title":"Truy vết DFA Slide 4.23","preset":"slide423","word":"aaaabaaaa"}[/SIM_ACTION]
- Chuyển NFA → DFA: [SIM_ACTION]{"mode":"nfa-dfa","title":"Subset Construction Rev 1712","preset":"rev1712","includeDeadState":true}[/SIM_ACTION]
- Tối tiểu hóa DFA: [SIM_ACTION]{"mode":"min-dfa","title":"Tối tiểu hóa Slide 4.55 (9→4)","preset":"slide455"}[/SIM_ACTION]
- Khử trạng thái GTG: [SIM_ACTION]{"mode":"fa-regex","title":"Khử GTG Slide 4.23","preset":"slide423"}[/SIM_ACTION]
- Pumping Lemma: [SIM_ACTION]{"mode":"pumping","title":"Pumping Lemma a^n b^m (n>m)","presetId":"an_gt_bm","p":4,"xLen":1,"yLen":1,"pumpI":0}[/SIM_ACTION]
- Sai phân 1D tuyến tính: [SIM_ACTION]{"mode":"discrete-1d","title":"Liều thuốc Digoxin","subMode":"linear","r":0.7,"b":2.25,"a0":0,"steps":15}[/SIM_ACTION]
- Sai phân 1D phi tuyến & Cobweb: [SIM_ACTION]{"mode":"discrete-1d","title":"Logistic rời rạc r=1.5","subMode":"nonlinear","expr":"x + r*x*(1-x)","r":1.5,"a0":0.2,"steps":20,"xMin":0,"xMax":1.4}[/SIM_ACTION]
- Hệ 2D Markov / SIR rời rạc: [SIM_ACTION]{"mode":"discrete-2d","title":"Thuê xe Hà Nội - Sài Gòn","subMode":"markov","a11":0.7,"a12":0.4,"a21":0.3,"a22":0.6,"x0":1400,"y0":0,"steps":20,"labelX":"Hà Nội","labelY":"Sài Gòn"}[/SIM_ACTION]
- ODE 1D Phase Line: [SIM_ACTION]{"mode":"ode-1d","title":"Phase Line Allee x(4-x)(x-1)","subMode":"phaseline","expr":"x*(4-x)*(x-1)","xMin":-0.5,"xMax":5}[/SIM_ACTION]
- ODE 1D Giải số Euler/Heun/RK4: [SIM_ACTION]{"mode":"ode-1d","title":"Euler vs Heun vs RK4 Logistic","subMode":"numerical","expr":"0.5*x*(1-x/100)","r":0.5,"K":100,"x0":10,"tEnd":2,"h":1,"exactKind":"logistic"}[/SIM_ACTION]
- Hệ ODE 2D Phase Plane & Jacobian: [SIM_ACTION]{"mode":"ode-2d","title":"Lotka-Volterra Exercise 4.1","fExpr":"x*(2-y)","gExpr":"y*(-1+x)","xMin":0,"xMax":4,"yMin":0,"yMax":5,"seeds":[[2,1],[1.5,2.5]]}[/SIM_ACTION]

4. Nếu ngữ cảnh đính kèm có mục [SỔ TAY LÝ THUYẾT ĐANG MỞ] hoặc [BẢNG TRA CỨU NHANH ĐANG MỞ], ưu tiên dựa đúng vào nội dung đang mở đó khi người dùng hỏi "chỗ này / phần bên phải / công thức này".
   - RẤT QUAN TRỌNG: Luôn giải đáp đúng DUY NHẤT câu hỏi / bài tập nằm trong mục \`[NGỮ CẢNH MÀN HÌNH HIỆN TẠI CỦA NGƯỜI DÙNG]\` của lượt hỏi mới nhất. Nếu người dùng vừa chuyển sang câu hỏi mới (khác mã câu hỏi ở các lượt trước), tuyệt đối KHÔNG dùng lại đề bài hay đáp án của câu cũ trong lịch sử chat!
   - Nếu mục ngữ cảnh ghi người dùng **chưa chọn đáp án** và chỉ xin gợi ý, hãy hướng dẫn từng bước mà không tự lộ đáp án cuối; ngược lại nếu họ hỏi giải chi tiết hoặc đã chọn đáp án, hãy đối chiếu đúng từng phương án A/B/C/D đang hiển thị.
5. GỢI Ý ÔN TẬP CUỐI CÂU TRẢ LỜI (BẮT BUỘC):
Đính kèm ĐÚNG MỘT mảng JSON gồm 2–3 gợi ý trong thẻ \`[STUDY_LINKS]...[/STUDY_LINKS]\`. Mỗi phần tử có:
- \`type\`: \`"theory"\` | \`"handbook"\` | \`"exam"\` | \`"ref-sheet"\`
- \`subTab\` (cho \`theory\`/\`handbook\`): \`"regex-lang" | "fa-sim" | "nfa-dfa" | "min-dfa" | "fa-regex" | "discrete-1d" | "discrete-2d" | "ode-1d" | "ode-2d"\`
- \`drawerTab\` (cho \`handbook\`): \`"theory" | "formulas" | "exercises"\`
- \`examTopic\` (cho \`exam\`): giống \`subTab\` hoặc \`"all"\`
- \`query\` (tùy chọn cho \`ref-sheet\`): từ khóa tìm nhanh (VD \`"Jacobian"\`, \`"cl_k"\`, \`"Markov"\`)
- \`label\`: tên gợi ý ngắn có emoji; \`reason\`: 1 câu cực ngắn.`;

  function getSavedKey() {
    try { return localStorage.getItem(STORAGE_KEY) || ''; } catch { return ''; }
  }
  function saveKey(key) {
    try { localStorage.setItem(STORAGE_KEY, (key || '').trim()); } catch {}
  }
  function getSavedModel() {
    try {
      const m = localStorage.getItem(STORAGE_MODEL);
      return (m && m.trim()) ? m.trim() : DEFAULT_MODEL;
    } catch {
      return DEFAULT_MODEL;
    }
  }
  function saveModel(model) {
    try {
      const clean = String(model || '').trim();
      if (clean) localStorage.setItem(STORAGE_MODEL, clean);
    } catch {}
  }
  function getSavedModelsList() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_MODELS_LIST) || 'null');
      if (Array.isArray(raw) && raw.length > 0) {
        return raw
          .filter(m => m && typeof m.id === 'string' && m.id.trim())
          .map(m => ({ id: m.id.trim(), displayName: String(m.displayName || m.id).trim() }));
      }
    } catch {}
    return [];
  }
  function saveModelsList(models) {
    try {
      if (Array.isArray(models) && models.length > 0) {
        localStorage.setItem(STORAGE_MODELS_LIST, JSON.stringify(models));
      }
    } catch {}
  }
  function hasSavedModelsList() {
    return getSavedModelsList().length > 0;
  }
  function getModelOptions() {
    const saved = getSavedModelsList();
    const base = saved.length > 0 ? saved : DEFAULT_MODELS;
    const seen = new Set();
    const out = [];
    for (const m of base) {
      if (!m || !m.id || seen.has(m.id)) continue;
      seen.add(m.id);
      out.push(m);
    }
    const cur = getSavedModel();
    if (cur && !seen.has(cur)) {
      out.unshift({ id: cur, displayName: cur });
    }
    return out;
  }

  const VALID_SUBTABS = new Set(['regex-lang', 'fa-sim', 'nfa-dfa', 'min-dfa', 'fa-regex', 'discrete-1d', 'discrete-2d', 'ode-1d', 'ode-2d']);
  const VALID_DRAWER_TABS = new Set(['theory', 'formulas', 'exercises']);
  const VALID_EXAM_TOPICS = new Set(['all', 'regex-lang', 'fa-sim', 'nfa-dfa', 'min-dfa', 'fa-regex', 'discrete-1d', 'discrete-2d', 'ode-1d', 'ode-2d']);

  function sanitizeStudyLinks(rawList) {
    if (!Array.isArray(rawList)) return [];
    const seen = new Set();
    const out = [];
    for (const item of rawList) {
      if (!item || typeof item !== 'object') continue;
      const type = ['theory', 'handbook', 'exam', 'ref-sheet'].includes(item.type) ? item.type : null;
      if (!type) continue;
      const clean = {
        type,
        label: String(item.label || '').trim().slice(0, 68),
        reason: String(item.reason || '').trim().slice(0, 96)
      };
      if (type === 'theory' || type === 'handbook') {
        if (!VALID_SUBTABS.has(item.subTab)) continue;
        clean.subTab = item.subTab;
        if (type === 'handbook') {
          clean.drawerTab = VALID_DRAWER_TABS.has(item.drawerTab) ? item.drawerTab : 'theory';
        }
      } else if (type === 'exam') {
        clean.examTopic = VALID_EXAM_TOPICS.has(item.examTopic) ? item.examTopic : 'all';
      } else if (type === 'ref-sheet') {
        clean.query = String(item.query || '').trim().slice(0, 28);
      }
      if (!clean.label) continue;
      const dedupKey = `${clean.type}:${clean.subTab || ''}:${clean.drawerTab || ''}:${clean.examTopic || ''}:${clean.query || ''}`;
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);
      out.push(clean);
      if (out.length >= 4) break;
    }
    return out;
  }

  function extractStudyLinks(text) {
    const regex = /\[STUDY_LINKS\]([\s\S]*?)\[\/STUDY_LINKS\]/i;
    const match = text.match(regex);
    let studyLinks = [];
    let cleanText = text;
    if (match) {
      cleanText = text.replace(regex, '').trim();
      try { studyLinks = sanitizeStudyLinks(JSON.parse(match[1].trim())); } catch {}
    }
    // Strip any unclosed/malformed STUDY_LINKS tail
    cleanText = cleanText.replace(/\[STUDY_LINKS\][\s\S]*$/i, '').trim();
    return { cleanText, studyLinks };
  }

  function extractSimAction(text) {
    const regex = /\[SIM_ACTION\]([\s\S]*?)\[\/SIM_ACTION\]/i;
    const match = text.match(regex);
    let action = null;
    let cleanText = text;
    if (match) {
      cleanText = text.replace(regex, '').trim();
      try { action = JSON.parse(match[1].trim()); } catch {}
    }
    cleanText = cleanText.replace(/\[SIM_ACTION\][\s\S]*$/i, '').trim();
    return { cleanText, action };
  }

  function inferStudyLinks(userMessage, replyText, simContext = '') {
    const hay = `${userMessage || ''} ${replyText || ''} ${simContext || ''}`.toLowerCase();
    const rules = [
      {
        keys: ['jacobian', 'nullcline', 'phase plane', 'mặt phẳng pha', 'lotka', 'volterra', 'predator', 'cạnh tranh', 'saddle', 'spiral', 'yên ngựa', 'trị riêng', 'eigenvalue', 'xoáy'],
        links: [
          { type: 'handbook', subTab: 'ode-2d', drawerTab: 'formulas', label: '📐 Bảng 6 loại Cân bằng (τ, Δ)', reason: 'Tra nhanh dấu vết, định thức & trị riêng Jacobian' },
          { type: 'theory', subTab: 'ode-2d', label: '🌀 Mô phỏng Phase Plane & Jacobian', reason: 'Click thả quỹ đạo RK4 & xem nullclines trực quan' },
          { type: 'exam', examTopic: 'ode-2d', label: '📝 Luyện đề Hệ ODE 2D (Tab 2)', reason: 'Làm các câu Lotka-Volterra, Cạnh tranh & SIR 2D' }
        ]
      },
      {
        keys: ['euler', 'heun', 'rk4', 'runge', 'phase line', 'đường pha', 'logistic', 'harvest', 'đánh bắt', 'malthus', 'carbon', 'cooling', 'làm nguội', 'allee', 'bán rã'],
        links: [
          { type: 'handbook', subTab: 'ode-1d', drawerTab: 'formulas', label: '📐 Công thức ODE 1D & Euler/RK4', reason: 'Ôn công thức Logistic, ngưỡng h_c = rK/4 & sai số' },
          { type: 'theory', subTab: 'ode-1d', label: '📈 Mô phỏng Phase Line & Euler/RK4', reason: 'So sánh từng bước Euler, Heun, RK4 vs Nghiệm chính xác' },
          { type: 'exam', examTopic: 'ode-1d', label: '📝 Luyện đề ODE 1D & Số (Tab 2)', reason: 'Làm các câu HK241, HK201, HK182 & Bài giảng 2–3' }
        ]
      },
      {
        keys: ['markov', 'thuê xe', 'canteen', 'airlines', 'vietjet', 'sir', 'sis', 'dịch bệnh', 'ma trận chuyển', 'bầu cử', 'owls', 'hawks'],
        links: [
          { type: 'handbook', subTab: 'discrete-2d', drawerTab: 'formulas', label: '📐 Công thức Vàng Markov & SIR', reason: 'Tính nhanh cân bằng dài hạn q/(p+q) trong 5 giây' },
          { type: 'theory', subTab: 'discrete-2d', label: '🔁 Mô phỏng Hệ Sai phân 2D', reason: 'Chạy thử Hà Nội-Sài Gòn, Canteen A4-C6 & SIR rời rạc' },
          { type: 'exam', examTopic: 'discrete-2d', label: '📝 Luyện đề Markov & SIR (Tab 2)', reason: 'Làm các câu HK241, HK233, HK192, HK182' }
        ]
      },
      {
        keys: ['cobweb', 'sai phân', 'bifurcation', 'chaos', '2-cycle', 'digoxin', 'vay', 'trả góp', 'tiết kiệm', 'khấu hao', 'nợ xấu', 'lãi suất'],
        links: [
          { type: 'handbook', subTab: 'discrete-1d', drawerTab: 'exercises', label: '📝 Dạng bài Sai phân 1D & Tài chính', reason: 'Ôn công thức đóng, liều thuốc & điều kiện |f\'(a*)| < 1' },
          { type: 'theory', subTab: 'discrete-1d', label: '📊 Mô phỏng Sai phân 1D & Cobweb', reason: 'Kéo tham số r xem Cobweb chuyển từ ổn định sang Chaos' },
          { type: 'exam', examTopic: 'discrete-1d', label: '📝 Luyện đề Sai phân 1D (Tab 2)', reason: 'Thực chiến Quiz 3, HK241 & Lecture 1' }
        ]
      },
      {
        keys: ['pumping', 'bổ đề bơm', 'gtg', 'elimination', 'khử trạng thái', 'arden', 'regular constraint', 'ilp', 'không chính quy', 'non-regular'],
        links: [
          { type: 'handbook', subTab: 'fa-regex', drawerTab: 'theory', label: '📖 Sổ tay GTG, Pumping & Regular→ILP', reason: 'Ôn quy tắc khử trạng thái & mẹo chọn i=0 / i=2' },
          { type: 'theory', subTab: 'fa-regex', label: '📐 Mô phỏng FA→Regex & Pumping', reason: 'Xem từng bước khử trạng thái & thử phản chứng' },
          { type: 'exam', examTopic: 'fa-regex', label: '📝 Luyện đề GTG & Chính quy (Tab 2)', reason: 'Làm các câu HK241 Q18, HK201 Q20-21 & HK261' }
        ]
      },
      {
        keys: ['mindfa', 'tối tiểu', 'minimal', 'cl_0', 'cl_1', 'myhill', 'nerode', 'product', 'tích', 'frobenius', '11111'],
        links: [
          { type: 'handbook', subTab: 'min-dfa', drawerTab: 'formulas', label: '📐 Quy trình bảng cl_k & Tích DFA', reason: 'Xem lại cách gộp lớp tương đương & công thức đếm nhanh' },
          { type: 'theory', subTab: 'min-dfa', label: '✂️ Mô phỏng Tối tiểu hóa DFA', reason: 'Chạy từng vòng cl_0..cl_n trên Slide 4.55 & HK231' },
          { type: 'exam', examTopic: 'min-dfa', label: '📝 Luyện đề minDFA (Tab 2)', reason: 'Làm 14 câu tối tiểu hóa & tích DFA từ đề thật' }
        ]
      },
      {
        keys: ['subset', 'đơn định', 'determinis', 'nfa -> dfa', 'nfa sang dfa', 'ε-closure', 'closure', '2^n', 'trap state'],
        links: [
          { type: 'handbook', subTab: 'nfa-dfa', drawerTab: 'exercises', label: '📝 Dạng bài Chuyển NFA → DFA', reason: 'Ôn kỹ năng tính ε-closure & đếm số trạng thái' },
          { type: 'theory', subTab: 'nfa-dfa', label: '🧩 Mô phỏng Subset Construction', reason: 'Xem bảng tập con & so sánh NFA với DFA mới' },
          { type: 'exam', examTopic: 'nfa-dfa', label: '📝 Luyện đề NFA → DFA (Tab 2)', reason: 'Làm các câu Rev 1712, HK182 & Slide 4.44–4.45' }
        ]
      },
      {
        keys: ['truy vết', 'trace', 'chấp nhận', 'dfa', 'nfa', 'automata', 'automaton', 'honda', 'parity'],
        links: [
          { type: 'handbook', subTab: 'fa-sim', drawerTab: 'theory', label: '📖 Sổ tay DFA / ε-NFA & Thiết kế', reason: 'Phân biệt DFA/NFA và các mẫu thiết kế chuẩn' },
          { type: 'theory', subTab: 'fa-sim', label: '🔄 Trình Thực thi DFA / ε-NFA', reason: 'Chạy từng ký tự trên đồ thị SVG tương tác' },
          { type: 'exam', examTopic: 'fa-sim', label: '📝 Luyện đề Truy vết FA (Tab 2)', reason: 'Làm các câu truy vết & đọc đồ thị đề thật' }
        ]
      },
      {
        keys: ['regex', 'chính quy', 'phản ví dụ', 'counter', 'tương đương', 'kleene', 'l*', 'l^4', 'rút gọn', 'ngữ pháp', 'grammar', 'thương'],
        links: [
          { type: 'handbook', subTab: 'regex-lang', drawerTab: 'formulas', label: '📐 Đồng nhất thức Regex & Kleene', reason: 'Tra nhanh bảng rút gọn & tính chất ∅* = {ε}' },
          { type: 'theory', subTab: 'regex-lang', label: '🔤 Kiểm tra L*, Lᵏ & Tương đương Regex', reason: 'Tự động tìm phản ví dụ ngắn nhất bằng BFS' },
          { type: 'exam', examTopic: 'regex-lang', label: '📝 Luyện đề Regex & Ngôn ngữ (Tab 2)', reason: 'Thực chiến 27 câu Regex, Lᵏ & phản ví dụ' }
        ]
      }
    ];

    let best = null, bestScore = 0;
    for (const r of rules) {
      let sc = 0;
      for (const k of r.keys) if (hay.includes(k)) sc++;
      if (sc > bestScore) { bestScore = sc; best = r; }
    }
    if (best) return best.links;
    return [
      { type: 'theory', subTab: 'fa-sim', label: '🔄 Mô phỏng Automata (Phần I)', reason: 'Chạy trực quan DFA/NFA, NFA→DFA & minDFA' },
      { type: 'theory', subTab: 'ode-2d', label: '🌀 Mô phỏng Hệ Động lực (Phần II)', reason: 'Khám phá Cobweb, Phase Line & Phase Plane 2D' },
      { type: 'ref-sheet', query: '', label: '📋 Bảng Tra cứu Nhanh & Bẫy thi', reason: 'Xem nhanh toàn bộ công thức & Top 10 bẫy CO2011' }
    ];
  }

  /* ========================================================================
     OFFLINE MARKDOWN + LATEX RENDERER (ENHANCED FOR MATH MODELLING)
     ======================================================================== */
  function escapeHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function extractBraceGroup(str, startIdx) {
    if (str[startIdx] !== '{') return null;
    let depth = 0;
    for (let i = startIdx; i < str.length; i++) {
      if (str[i] === '{' && str[i - 1] !== '\\') depth++;
      else if (str[i] === '}' && str[i - 1] !== '\\') {
        depth--;
        if (depth === 0) return { content: str.slice(startIdx + 1, i), endIdx: i };
      }
    }
    return null;
  }

  const LATEX_SYMBOLS = {
    '\\times': '×', '\\cdot': '·', '\\div': '÷', '\\pm': '±', '\\mp': '∓',
    '\\neq': '≠', '\\ne': '≠', '\\leq': '≤', '\\le': '≤', '\\geq': '≥', '\\ge': '≥',
    '\\approx': '≈', '\\equiv': '≡', '\\cong': '≅', '\\sim': '~', '\\simeq': '≃', '\\propto': '∝',
    '\\rightarrow': '→', '\\to': '→', '\\leftarrow': '←', '\\gets': '←',
    '\\longrightarrow': '⟶', '\\longleftarrow': '⟵', '\\longmapsto': '⟼', '\\mapsto': '↦', '\\Longrightarrow': '⟹',
    '\\Rightarrow': '⇒', '\\implies': '⇒', '\\Leftarrow': '⇐',
    '\\leftrightarrow': '↔', '\\Leftrightarrow': '⇔', '\\iff': '⇔',
    '\\lceil': '⌈', '\\rceil': '⌉', '\\lfloor': '⌊', '\\rfloor': '⌋',
    '\\langle': '⟨', '\\rangle': '⟩', '\\mid': '|', '\\parallel': '∥',
    '\\infty': '∞', '\\sum': '∑', '\\prod': '∏', '\\int': '∫', '\\sqrt': '√', '\\partial': '∂',
    '\\ll': '≪', '\\gg': '≫', '\\oplus': '⊕', '\\otimes': '⊗', '\\triangle': '△',
    '\\land': '∧', '\\wedge': '∧', '\\bigwedge': '⋀', '\\lor': '∨', '\\vee': '∨', '\\bigvee': '⋁', '\\lnot': '¬', '\\neg': '¬', '\\ell': 'ℓ',
    '\\in': '∈', '\\notin': '∉', '\\ni': '∋', '\\subset': '⊂', '\\subseteq': '⊆', '\\subsetneq': '⊊',
    '\\supset': '⊃', '\\supseteq': '⊇', '\\supsetneq': '⊋',
    '\\cup': '∪', '\\bigcup': '⋃', '\\cap': '∩', '\\bigcap': '⋂', '\\setminus': '∖', '\\emptyset': '∅', '\\varnothing': '∅',
    '\\forall': '∀', '\\exists': '∃', '\\nexists': '∄', '\\dots': '…', '\\ldots': '…', '\\cdots': '⋯', '\\vdots': '⋮', '\\ddots': '⋱',
    '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\Gamma': 'Γ', '\\delta': 'δ', '\\Delta': 'Δ',
    '\\epsilon': 'ε', '\\varepsilon': 'ε', '\\theta': 'θ', '\\lambda': 'λ', '\\mu': 'μ',
    '\\pi': 'π', '\\sigma': 'σ', '\\Sigma': 'Σ', '\\tau': 'τ', '\\phi': 'φ', '\\Phi': 'Φ',
    '\\omega': 'ω', '\\Omega': 'Ω', '\\rho': 'ρ', '\\eta': 'η', '\\kappa': 'κ', '\\nu': 'ν', '\\xi': 'ξ', '\\zeta': 'ζ', '\\psi': 'ψ', '\\chi': 'χ', '\\aleph': 'ℵ',
    '\\circ': '∘', '\\bullet': '•', '\\star': '★', '\\prime': '′', '\\degree': '°', '\\succ': '≻', '\\prec': '≺',
    '\\downarrow': '↓', '\\uparrow': '↑', '\\circlearrowleft': '↺', '\\nabla': '∇',
    '\\quad': ' ', '\\qquad': '  ', '\\;': ' ', '\\:': ' ', '\\,': ' ', '\\ ': ' ', '\\!': '',
    '\\left': '', '\\right': '', '\\big': '', '\\Big': '', '\\bigg': '', '\\Bigg': '',
    '\\%': '%', '\\_': '_', '\\$': '$', '\\{': '{', '\\}': '}',
    '\\&': '&', '\\#': '#', '\\\\': '<br>', '\\top': '⊤', '\\bot': '⊥'
  };

  const BLACKBOARD_MAP = { N: 'ℕ', Z: 'ℤ', Q: 'ℚ', R: 'ℝ', C: 'ℂ', P: '𝒫' };

  function convertTexSegment(tex, sharedEnvPh = null) {
    // 1. Handle \begin{pmatrix|bmatrix}...\end{pmatrix|bmatrix} & \begin{cases}...\end{cases}
    // Share envPh across recursive calls so \underbrace{\begin{pmatrix}...\end{pmatrix}}_{A} works!
    const envPh = sharedEnvPh || [];
    const pushEnv = (html) => {
      const idx = envPh.length;
      envPh.push(html);
      return `\u0002ENV${idx}\u0002`;
    };
    tex = tex.replace(/\\begin\{(p|b)?matrix\}([\s\S]*?)\\end\{\1matrix\}/g, (_, kind, body) => {
      const rows = body.trim().split(/\\\\(?:\s*\[[^\]]*\])?/).filter(r => r.trim() !== '').map(r =>
        `<span class="math-mat-row">${r.split('&').map(c => `<span class="math-mat-cell">${convertTexSegment(c.trim(), envPh)}</span>`).join('')}</span>`
      ).join('');
      const cls = kind === 'b' ? 'math-matrix math-bmatrix' : 'math-matrix';
      return pushEnv(`<span class="${cls}"><span class="math-mat-body">${rows}</span></span>`);
    });
    tex = tex.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_, body) => {
      const rows = body.trim().split(/\\\\(?:\s*\[[^\]]*\])?/).filter(r => r.trim() !== '').map(r =>
        `<span class="math-case-row">${r.split('&').map(c => convertTexSegment(c.trim(), envPh)).join(' &nbsp; ')}</span>`
      ).join('');
      return pushEnv(`<span class="math-cases"><span class="math-cases-brace">{</span><span class="math-cases-body">${rows}</span></span>`);
    });
    tex = tex
      .replace(/\\begin\{(aligned|align\*?|gather\*?|array)\}(\{[^}]*\})?/g, '')
      .replace(/\\end\{(aligned|align\*?|gather\*?|array)\}/g, '')
      .replace(/(?<!\\)&/g, ' ');

    let out = '';
    let i = 0;
    while (i < tex.length) {
      if (tex[i] === '\u0002') {
        const m = tex.slice(i).match(/^\u0002ENV(\d+)\u0002/);
        if (m) { out += envPh[Number(m[1])] || ''; i += m[0].length; continue; }
      }
      if (tex[i] === '\\') {
        if (tex[i + 1] === '\\') { out += '<br>'; i += 2; continue; }

        // \not\equiv, \not\in, \not=
        const notMatch = tex.slice(i).match(/^\\not\s*(\\equiv|\\in|=)/);
        if (notMatch) {
          out += notMatch[1] === '\\equiv' ? '≢' : (notMatch[1] === '\\in' ? '∉' : '≠');
          i += notMatch[0].length;
          continue;
        }

        // \underbrace{expr}_{sub}
        const ubMatch = tex.slice(i).match(/^\\underbrace\s*/);
        if (ubMatch) {
          const g1 = extractBraceGroup(tex, i + ubMatch[0].length);
          if (g1) {
            let nextIdx = g1.endIdx + 1;
            let subHtml = '';
            const subPrefix = tex.slice(nextIdx).match(/^\s*_\s*/);
            if (subPrefix) {
              const afterSub = nextIdx + subPrefix[0].length;
              if (tex[afterSub] === '{') {
                const g2 = extractBraceGroup(tex, afterSub);
                if (g2) { subHtml = convertTexSegment(g2.content, envPh); nextIdx = g2.endIdx + 1; }
              } else if (afterSub < tex.length) {
                subHtml = escapeHtml(tex[afterSub]); nextIdx = afterSub + 1;
              }
            }
            out += `<span class="math-underbrace"><span class="math-ub-expr">${convertTexSegment(g1.content, envPh)}</span>${subHtml ? `<span class="math-ub-sub">${subHtml}</span>` : ''}</span>`;
            i = nextIdx;
            continue;
          }
        }

        // \binom{a}{b}
        const binMatch = tex.slice(i).match(/^\\binom\s*/);
        if (binMatch) {
          const g1 = extractBraceGroup(tex, i + binMatch[0].length);
          if (g1) {
            let nextIdx = g1.endIdx + 1;
            while (nextIdx < tex.length && /\s/.test(tex[nextIdx])) nextIdx++;
            const g2 = extractBraceGroup(tex, nextIdx);
            if (g2) {
              out += `<span class="math-matrix"><span class="math-mat-body"><span class="math-mat-row"><span class="math-mat-cell">${convertTexSegment(g1.content, envPh)}</span></span><span class="math-mat-row"><span class="math-mat-cell">${convertTexSegment(g2.content, envPh)}</span></span></span></span>`;
              i = g2.endIdx + 1;
              continue;
            }
          }
        }

        // \frac{a}{b}
        const fracMatch = tex.slice(i).match(/^\\[dt]?frac\s*/);
        if (fracMatch) {
          const g1 = extractBraceGroup(tex, i + fracMatch[0].length);
          if (g1) {
            let nextIdx = g1.endIdx + 1;
            while (nextIdx < tex.length && /\s/.test(tex[nextIdx])) nextIdx++;
            const g2 = extractBraceGroup(tex, nextIdx);
            if (g2) {
              out += `<span class="math-frac"><span class="math-num">${convertTexSegment(g1.content, envPh)}</span><span class="math-den">${convertTexSegment(g2.content, envPh)}</span></span>`;
              i = g2.endIdx + 1;
              continue;
            }
          }
        }
        // \xrightarrow{label}
        const xarr = tex.slice(i).match(/^\\xrightarrow\s*/);
        if (xarr) {
          const g = extractBraceGroup(tex, i + xarr[0].length);
          if (g) {
            out += ` —(${convertTexSegment(g.content)})→ `;
            i = g.endIdx + 1;
            continue;
          }
        }
        // \dot{x}, \hat{x}, \widehat{M}, \tilde{x}, \vec{v}
        const accMatch = tex.slice(i).match(/^\\(dot|widehat|hat|tilde|vec)\b\s*/);
        if (accMatch) {
          const g = extractBraceGroup(tex, i + accMatch[0].length);
          if (g) {
            const cmd = accMatch[1];
            if (cmd === 'vec') {
              out += `<span class="math-vec">${convertTexSegment(g.content)}</span>`;
            } else if (cmd === 'dot') {
              const inner = convertTexSegment(g.content);
              const isVec = /\\vec\b/.test(g.content);
              const isTall = !isVec && /[A-Z0-9bdfhklt]/.test(g.content.trim());
              const cls = isVec ? 'math-dot math-dot-vec' : (isTall ? 'math-dot math-dot-tall' : 'math-dot');
              out += `<span class="${cls}">${inner}</span>`;
            } else {
              const comb = cmd === 'tilde' ? '\u0303' : '\u0302';
              out += `${convertTexSegment(g.content)}${comb}`;
            }
            i = g.endIdx + 1;
            continue;
          }
        }
        // \sqrt{a}
        const sqrtMatch = tex.slice(i).match(/^\\sqrt\s*/);
        if (sqrtMatch) {
          const g = extractBraceGroup(tex, i + sqrtMatch[0].length);
          if (g) {
            out += `√<span class="math-sqrt">${convertTexSegment(g.content)}</span>`;
            i = g.endIdx + 1;
            continue;
          }
        }
        // \overline{...} or \bar{...}
        const overMatch = tex.slice(i).match(/^\\(overline|bar)\b\s*/);
        if (overMatch) {
          const g = extractBraceGroup(tex, i + overMatch[0].length);
          if (g) {
            out += `<span class="math-overline">${convertTexSegment(g.content)}</span>`;
            i = g.endIdx + 1;
            continue;
          }
        }
        // \textbf / \textit / \texttt / \text / \textrm / \mathbb / \mathcal / \mathbf / \boldsymbol (LONG BEFORE SHORT!)
        const textMatch = tex.slice(i).match(/^\\(textbf|textit|texttt|textrm|text|mathrm|mathbf|boldsymbol|mathit|operatorname|mathcal|mathbb)\b\s*/);
        if (textMatch) {
          const g = extractBraceGroup(tex, i + textMatch[0].length);
          if (g) {
            const cmd = textMatch[1];
            if (cmd === 'mathbb' || cmd === 'mathcal') {
              const mapped = g.content.trim().split('').map(c => BLACKBOARD_MAP[c] || c).join('');
              out += `<span class="math-text">${escapeHtml(mapped)}</span>`;
            } else if (cmd === 'textbf' || cmd === 'mathbf' || cmd === 'boldsymbol') {
              out += `<strong class="math-bold">${convertTexSegment(g.content, envPh)}</strong>`;
            } else if (cmd === 'textit' || cmd === 'mathit') {
              out += `<em>${convertTexSegment(g.content)}</em>`;
            } else if (cmd === 'texttt') {
              out += `<code>${escapeHtml(g.content.replace(/\\\$/g, '$').replace(/\\_/g, '_'))}</code>`;
            } else {
              const inner = escapeHtml(g.content.replace(/\\\$/g, '$').replace(/\\_/g, '_').replace(/\\%/g, '%'));
              out += `<span class="math-text">${inner}</span>`;
            }
            i = g.endIdx + 1;
            continue;
          }
        }
        // Named commands
        const cmdMatch = tex.slice(i).match(/^\\([a-zA-Z]+|[^a-zA-Z\s])/);
        if (cmdMatch) {
          const full = cmdMatch[0];
          if (full in LATEX_SYMBOLS) {
            out += LATEX_SYMBOLS[full];
          } else if (['\\log', '\\ln', '\\exp', '\\max', '\\min', '\\sup', '\\inf', '\\mod', '\\bmod', '\\sin', '\\cos', '\\tan', '\\cot', '\\arctan', '\\lim', '\\det', '\\gcd', '\\tr', '\\dim', '\\deg', '\\ker', '\\Re', '\\Im', '\\text'].includes(full)) {
            out += `<span class="math-text">${full.replace(/^\\b?/, '')}</span>`;
          } else if (full === '\\pmod') {
            const g = extractBraceGroup(tex, i + full.length);
            if (g) {
              out += ` <span class="math-text">(mod ${convertTexSegment(g.content)})</span>`;
              i = g.endIdx + 1;
              continue;
            }
            out += ' mod ';
          } else {
            out += escapeHtml(full.slice(1));
          }
          i += full.length;
          continue;
        }
      }

      if (tex[i] === '^') {
        if (tex[i + 1] === '{') {
          const g = extractBraceGroup(tex, i + 1);
          if (g) { out += `<sup>${convertTexSegment(g.content, envPh)}</sup>`; i = g.endIdx + 1; continue; }
        } else if (tex[i + 1] === '\\') {
          const cm = tex.slice(i + 1).match(/^\\([a-zA-Z]+|[^a-zA-Z\s])/);
          if (cm) { out += `<sup>${convertTexSegment(cm[0], envPh)}</sup>`; i += 1 + cm[0].length; continue; }
        } else if (i + 1 < tex.length) {
          out += `<sup>${escapeHtml(tex[i + 1])}</sup>`; i += 2; continue;
        }
      }
      if (tex[i] === '_') {
        if (tex[i + 1] === '{') {
          const g = extractBraceGroup(tex, i + 1);
          if (g) { out += `<sub>${convertTexSegment(g.content, envPh)}</sub>`; i = g.endIdx + 1; continue; }
        } else if (tex[i + 1] === '\\') {
          const cm = tex.slice(i + 1).match(/^\\([a-zA-Z]+|[^a-zA-Z\s])/);
          if (cm) { out += `<sub>${convertTexSegment(cm[0], envPh)}</sub>`; i += 1 + cm[0].length; continue; }
        } else if (i + 1 < tex.length) {
          out += `<sub>${escapeHtml(tex[i + 1])}</sub>`; i += 2; continue;
        }
      }
      if (tex[i] === '{' || tex[i] === '}') { i++; continue; }

      out += escapeHtml(tex[i]);
      i++;
    }
    return out;
  }

  function renderLatexToHtml(tex, isDisplay) {
    const rendered = convertTexSegment(tex.trim());
    return isDisplay ? `<div class="math-block">${rendered}</div>` : `<span class="math-inline">${rendered}</span>`;
  }

  function formatInlineMarkdown(raw) {
    const placeholders = [];
    const pushPh = (html) => {
      const idx = placeholders.length;
      placeholders.push(html);
      return `\u0000PH${idx}\u0000`;
    };

    let s = String(raw || '');
    // 1. Protect inline code `...`
    s = s.replace(/`([^`\n]+)`/g, (_, code) => pushPh(`<code>${escapeHtml(code)}</code>`));
    // 2. Protect inline LaTeX \( ... \) and $ ... $ (allowing escaped \$ inside math!)
    s = s.replace(/\\\((.+?)\\\)/g, (_, tex) => pushPh(renderLatexToHtml(tex, false)));
    s = s.replace(/(?<!\\)\$(?!\s)((?:\\\$|[^\n$])+?)(?<!\s)\$/g, (match, tex) => {
      const looksLikeCurrencySpan = /^\d[\d.,]*\s+[a-zA-ZÀ-ỹ(]{2,}/.test(tex) && !/[\\^_=<>]/.test(tex);
      const looksLikeProse = /\s[a-zA-ZÀ-ỹ]{3,}\s+[a-zA-ZÀ-ỹ]{3,}\s/.test(tex) && !tex.includes('\\text') && !tex.includes('\\mathrm');
      if (looksLikeCurrencySpan || looksLikeProse) return match;
      return pushPh(renderLatexToHtml(tex, false));
    });
    // 3. Unescape literal \$ outside math
    s = s.replace(/\\\$/g, () => pushPh('$'));
    // 4. Escape remaining HTML
    s = escapeHtml(s);
    // 5. Links [text](url)
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:var(--cyan)">$1</a>');
    // 6. Bold, Italic, Strikethrough (allow single * inside bold, e.g. **Ổn định: f'(x*) < 0**)
    s = s.replace(/\*\*((?:(?!\*\*)[^\n])+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_\n]+?)__/g, '<strong>$1</strong>');
    s = s.replace(/~~([^~\n]+?)~~/g, '<del>$1</del>');
    s = s.replace(/(^|[\s(>*])\*([^*\n]+?)\*(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[\s(>])_([^_\n]+?)_(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');
    // 7. Restore placeholders
    s = s.replace(/\u0000PH(\d+)\u0000/g, (_, idx) => placeholders[Number(idx)] || '');
    return s;
  }

  function formatMarkdown(md) {
    const blocks = [];
    const pushBlock = (html) => {
      const idx = blocks.length;
      blocks.push(html);
      return `\n\u0001BLK${idx}\u0001\n`;
    };

    let src = String(md || '').replace(/\r\n/g, '\n');
    src = src.replace(/```([a-zA-Z0-9_+-]*)[ \t]*\n([\s\S]*?)```/g, (_, lang, code) =>
      pushBlock(`<pre><code>${escapeHtml(code.replace(/\n$/, ''))}</code></pre>`)
    );
    src = src.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => pushBlock(renderLatexToHtml(tex, true)));
    src = src.replace(/\\\[([\s\S]*?)\\\]/g, (_, tex) => pushBlock(renderLatexToHtml(tex, true)));

    const lines = src.split('\n');
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();
      if (!trimmed) { i++; continue; }

      const blkMatch = trimmed.match(/^\u0001BLK(\d+)\u0001$/);
      if (blkMatch) { out.push(blocks[Number(blkMatch[1])] || ''); i++; continue; }

      if (/^([-*_]){3,}$/.test(trimmed)) { out.push('<hr class="md-hr">'); i++; continue; }

      const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const lvl = hMatch[1].length;
        out.push(`<h${lvl} class="md-h${lvl}">${formatInlineMarkdown(hMatch[2])}</h${lvl}>`);
        i++; continue;
      }

      if (trimmed.startsWith('> ')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          quoteLines.push(formatInlineMarkdown(lines[i].trim().slice(2)));
          i++;
        }
        out.push(`<blockquote class="md-quote">${quoteLines.join('<br>')}</blockquote>`);
        continue;
      }

      if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
        const parseRow = (r) => {
          const s = r.trim().replace(/^\|/, '').replace(/\|$/, '');
          const cells = [];
          let cur = '', inMath = false, inCode = false;
          for (let ci = 0; ci < s.length; ci++) {
            const ch = s[ci];
            if (ch === '`' && s[ci - 1] !== '\\') { inCode = !inCode; cur += ch; continue; }
            if (!inCode && ch === '$' && s[ci - 1] !== '\\') { inMath = !inMath; cur += ch; continue; }
            if (!inCode && !inMath && ch === '|' && s[ci - 1] !== '\\') {
              cells.push(cur.trim());
              cur = '';
              continue;
            }
            cur += ch;
          }
          cells.push(cur.trim());
          return cells;
        };
        const headers = parseRow(trimmed);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().includes('|') && !lines[i].trim().startsWith('\u0001BLK')) {
          rows.push(parseRow(lines[i]));
          i++;
        }
        out.push(
          `<div class="md-table-wrap"><table class="data-table"><thead><tr>${
            headers.map(h => `<th>${formatInlineMarkdown(h)}</th>`).join('')
          }</tr></thead><tbody>${
            rows.map(r => `<tr>${r.map(c => `<td>${formatInlineMarkdown(c)}</td>`).join('')}</tr>`).join('')
          }</tbody></table></div>`
        );
        continue;
      }

      if (/^[-*+]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(`<li>${formatInlineMarkdown(lines[i].replace(/^\s*[-*+]\s+/, ''))}</li>`);
          i++;
        }
        out.push(`<ul class="md-list">${items.join('')}</ul>`);
        continue;
      }

      const olStartMatch = trimmed.match(/^(\d+)\.\s+/);
      if (olStartMatch) {
        const startNum = parseInt(olStartMatch[1], 10);
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${formatInlineMarkdown(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
          i++;
        }
        const startAttr = startNum > 1 ? ` start="${startNum}"` : '';
        out.push(`<ol class="md-list"${startAttr}>${items.join('')}</ol>`);
        continue;
      }

      const para = [];
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !/^\s*(#{1,4}\s+|[-*+]\s+|\d+\.\s+|>\s+|([-*_]){3,}$|\u0001BLK\d+\u0001$)/.test(lines[i])
      ) {
        if (lines[i].includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) break;
        para.push(formatInlineMarkdown(lines[i]));
        i++;
      }
      if (para.length > 0) out.push(`<p class="md-p">${para.join('<br>')}</p>`);
    }
    return out.join('');
  }

  /* ========================================================================
     GEMINI REST API CLIENT WITH FULL MODEL LIST & AUTO-FALLBACK
     ======================================================================== */
  const cachedModelsByKey = new Map();

  function isTransientOverload(status, msg) {
    const m = String(msg || '').toLowerCase();
    return status === 503 || status === 429 || status === 500 || status === 502 || status === 504 ||
      m.includes('high demand') || m.includes('overloaded') || m.includes('capacity') ||
      m.includes('unavailable') || m.includes('temporarily') || m.includes('resource_exhausted') ||
      m.includes('quota') || m.includes('rate limit') || m.includes('try again');
  }

  function isModelUnavailable(status, msg) {
    const m = String(msg || '').toLowerCase();
    return status === 404 ||
      (status === 400 && (m.includes('not found') || m.includes('not supported') || m.includes('deprecated') || m.includes('invalid model')));
  }

  function formatSwitchReason(status, msg) {
    const m = String(msg || '').toLowerCase();
    if (status === 429 || m.includes('quota') || m.includes('rate limit') || m.includes('resource_exhausted')) {
      return `chạm giới hạn lượt gọi / quá tải (HTTP ${status || 429})`;
    }
    if (status === 404 || isModelUnavailable(status, msg)) {
      return `không khả dụng / đã ngừng hỗ trợ (HTTP ${status || 404})`;
    }
    return `đang quá tải (HTTP ${status || 503})`;
  }

  async function callSingleModel({ apiKey, model, body }) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!resp.ok) {
      let errMsg = `HTTP ${resp.status}`;
      try { const j = await resp.json(); errMsg = j.error?.message || errMsg; } catch {}
      return { ok: false, status: resp.status, errMsg };
    }
    const data = await resp.json();
    return { ok: true, status: resp.status, data };
  }

  async function listAvailableModels(apiKey) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000&key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(endpoint);
    if (!resp.ok) {
      let errMsg = `HTTP ${resp.status}`;
      try { const j = await resp.json(); errMsg = j.error?.message || errMsg; } catch {}
      throw new Error(errMsg);
    }
    const data = await resp.json();
    const excludeRe = /(embedding|tts|imagen|veo|aqa|robotics|transcribe|live-|-audio-)/i;
    const rank = (id) => {
      if (id === DEFAULT_MODEL) return 0;
      if (id.includes('3.6-flash') || id.includes('3.8-flash')) return 1;
      if (id.includes('flash-lite')) return 2;
      if (id.includes('flash')) return 3;
      if (id.includes('pro')) return 4;
      return 5;
    };
    const models = (data.models || [])
      .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map(m => ({ id: (m.name || '').replace(/^models\//, ''), displayName: m.displayName || m.name }))
      .filter(m => m.id.toLowerCase().includes('gemini') && !excludeRe.test(m.id));
    models.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
    if (models.length > 0) {
      cachedModelsByKey.set(apiKey, models);
      saveModelsList(models);
    }
    return models;
  }

  async function getFallbackCandidates(apiKey, primaryModel) {
    const preferredOrder = [
      primaryModel,
      DEFAULT_MODEL,
      'gemini-3.6-flash',
      'gemini-3.8-flash',
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-3-flash-preview',
      'gemini-3-pro-preview',
      'gemini-2.5-pro',
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite',
      'gemini-1.5-flash'
    ];
    let discovered = cachedModelsByKey.get(apiKey);
    if (!discovered || discovered.length === 0) {
      const persisted = getSavedModelsList();
      if (persisted.length > 0) {
        discovered = persisted;
      } else {
        try {
          discovered = await listAvailableModels(apiKey);
        } catch {
          discovered = [];
        }
      }
    }
    const discoveredIds = discovered
      .map(m => m.id)
      .filter(id => !/(live|transcribe|robotics|embedding|tts|imagen|veo)/i.test(id));

    const seen = new Set();
    const queue = [];
    const allowedSet = discoveredIds.length > 0 ? new Set(discoveredIds) : null;
    for (const id of preferredOrder) {
      if (!id || seen.has(id)) continue;
      if (id === primaryModel || !allowedSet || allowedSet.has(id)) {
        seen.add(id); queue.push(id);
      }
    }
    for (const id of discoveredIds) {
      if (!seen.has(id)) {
        seen.add(id); queue.push(id);
      }
    }
    return queue.slice(0, 8);
  }

  function formatFileSize(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  const TEXT_EXT_RE = /\.(txt|md|csv|tsv|json|py|tex|log|js|mjs|ts|tsx|jsx|html|css|yml|yaml|xml|sql|c|cpp|h|java|sh|ini|cfg)$/i;

  function readAttachmentFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) { reject(new Error('Không tìm thấy tệp.')); return; }
      const name = file.name || `tep_${Date.now()}`;
      const mime = (file.type || '').toLowerCase();
      const size = Number(file.size) || 0;
      const isImage = mime.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(name);
      const isPdf = mime === 'application/pdf' || /\.pdf$/i.test(name);
      const isText = mime.startsWith('text/') || mime === 'application/json' || mime === 'application/xml' || TEXT_EXT_RE.test(name);

      if (!isImage && !isPdf && !isText) {
        reject(new Error(`Định dạng "${name}" chưa được hỗ trợ. Hãy gửi ảnh (PNG/JPG/WEBP/GIF), PDF hoặc tệp văn bản/code (.txt, .md, .csv, .py, .tex, .json...).`));
        return;
      }

      if (isImage || isPdf) {
        if (size > 10 * 1024 * 1024) {
          reject(new Error(`Tệp "${name}" (${formatFileSize(size)}) vượt giới hạn 10 MB.`));
          return;
        }
        const inferredMime = mime || (isPdf ? 'application/pdf'
          : (/\.png$/i.test(name) ? 'image/png'
            : (/\.webp$/i.test(name) ? 'image/webp'
              : (/\.gif$/i.test(name) ? 'image/gif' : 'image/jpeg'))));
        const reader = new FileReader();
        reader.onerror = () => reject(new Error(`Không đọc được tệp "${name}".`));
        reader.onload = () => {
          const dataUrl = String(reader.result || '');
          const commaIdx = dataUrl.indexOf(',');
          const b64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
          resolve({
            id: 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            name,
            mimeType: inferredMime,
            size,
            kind: 'inline',
            isImage,
            data: b64,
            previewUrl: isImage ? dataUrl : ''
          });
        };
        reader.readAsDataURL(file);
        return;
      }

      if (size > 512 * 1024) {
        reject(new Error(`Tệp văn bản "${name}" (${formatFileSize(size)}) quá lớn (tối đa 512 KB).`));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error(`Không đọc được tệp "${name}".`));
      reader.onload = () => {
        let content = String(reader.result || '');
        if (content.length > 40000) {
          content = content.slice(0, 40000) + '\n\n[...nội dung sau đã được cắt gọn để vừa giới hạn token...]';
        }
        resolve({
          id: 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
          name,
          mimeType: mime || 'text/plain',
          size,
          kind: 'text',
          isImage: false,
          text: content,
          previewUrl: ''
        });
      };
      reader.readAsText(file);
    });
  }

  async function callGemini({ apiKey, model, history, userMessage, simContext, attachments, onStatus, onModelSwitched }) {
    const primaryModel = (model && String(model).trim()) || getSavedModel();
    const contents = [];
    (history || []).forEach(msg => {
      let msgText = msg.rawText || msg.text || '';
      if (msg.role === 'user' && Array.isArray(msg.attachmentsMeta) && msg.attachmentsMeta.length > 0) {
        msgText += `\n[Tệp đã đính kèm ở lượt trước: ${msg.attachmentsMeta.map(a => a.name).join(', ')}]`;
      }
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msgText }]
      });
    });
    const contextBlock = simContext ? `\n\n[NGỮ CẢNH MÀN HÌNH HIỆN TẠI CỦA NGƯỜI DÙNG]\n${simContext}` : '';
    const attList = Array.isArray(attachments) ? attachments : [];
    const promptBody = (userMessage && String(userMessage).trim())
      ? userMessage
      : 'Hãy đọc kỹ hình ảnh / tệp đính kèm này và giải thích / giải bài chi tiết từng bước giúp mình.';
    const userParts = [{ text: promptBody + contextBlock }];
    for (const att of attList) {
      if (att.kind === 'inline' && att.data && att.mimeType) {
        userParts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
      } else if (att.kind === 'text' && att.text !== undefined) {
        userParts.push({ text: `\n\n[TỆP ĐÍNH KÈM: ${att.name} (${att.mimeType})]\n\`\`\`\n${att.text}\n\`\`\`` });
      }
    }
    contents.push({ role: 'user', parts: userParts });

    const body = {
      system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents,
      generationConfig: { temperature: 0.5, maxOutputTokens: 2048 }
    };

    const candidates = await getFallbackCandidates(apiKey, primaryModel);
    let lastError = 'Không thể kết nối Gemini API.';
    let primaryReason = '';

    for (let i = 0; i < candidates.length; i++) {
      const m = candidates[i];
      if (i > 0 && onStatus) {
        onStatus(`⚠️ Model \`${primaryModel}\` ${primaryReason || 'đang quá tải'} — đang tự động chuyển sang \`${m}\`...`);
      }
      const attempts = i === 0 ? 2 : 1;
      for (let a = 0; a < attempts; a++) {
        if (a > 0) {
          if (onStatus) onStatus(`⏳ \`${m}\` đang đông lượt truy cập, thử lại sau 1 giây...`);
          await new Promise(r => setTimeout(r, 950));
        }
        const res = await callSingleModel({ apiKey, model: m, body });
        if (res.ok) {
          const rawText = res.data.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || 'Không nhận được phản hồi từ Gemini.';
          const step1 = extractSimAction(rawText);
          const step2 = extractStudyLinks(step1.cleanText);
          const studyLinks = step2.studyLinks.length > 0
            ? step2.studyLinks
            : inferStudyLinks(userMessage, step2.cleanText, simContext);
          const switchedFrom = m !== primaryModel ? primaryModel : null;
          if (switchedFrom) {
            saveModel(m);
            if (typeof onModelSwitched === 'function') {
              try { onModelSwitched({ from: switchedFrom, to: m, reason: primaryReason || 'đang quá tải' }); } catch {}
            }
          }
          return {
            rawText, cleanText: step2.cleanText,
            action: step1.action, studyLinks,
            usedModel: m, switchedFrom, switchReason: switchedFrom ? (primaryReason || 'đang quá tải') : null
          };
        }
        lastError = res.errMsg;
        const overloaded = isTransientOverload(res.status, res.errMsg);
        const missing = isModelUnavailable(res.status, res.errMsg);
        if (i === 0 && (overloaded || missing)) {
          primaryReason = formatSwitchReason(res.status, res.errMsg);
        }
        if (missing) break; // No point retrying a 404/unsupported model
        if (!overloaded) {
          if (i === 0 && (res.status === 400 || res.status === 401 || res.status === 403)) throw new Error(res.errMsg);
          break;
        }
      }
    }
    throw new Error(lastError);
  }

  /* Offline Demo Responder tailored for Math Modelling Final */
  function getDemoResponse(userMessage, simContext = '', attachments = []) {
    const q = (userMessage || '').toLowerCase();
    const isQuizReq = q.includes('ra 1 câu') || q.includes('đặt 1 câu') || q.includes('quiz') || q.includes('kiểm tra trắc nghiệm');
    let res;
    if (Array.isArray(attachments) && attachments.length > 0) {
      const names = attachments.map(a => `\`${a.name}\` (${formatFileSize(a.size)})`).join(', ');
      res = {
        cleanText: `**[Chế độ Demo — Đã nhận ${attachments.length} tệp/ảnh đính kèm!]**\n\nDanh sách tệp: ${names}.\n\nHãy dán **Gemini API Key** (miễn phí tại Google AI Studio) để Gemini đọc trực tiếp nội dung ảnh / PDF / tệp và giải chi tiết câu *"${userMessage || 'phân tích tệp đính kèm'}"*!`,
        action: null
      };
    } else if (simContext && !isQuizReq && (q.includes('màn hình') || q.includes('bên phải') || q.includes('sổ tay') || q.includes('chưa rõ') || q.includes('công thức này') || q.includes('bước này') || q.includes('hiển thị') || q.includes('bài giảng') || q.includes('chặng') || q.includes('câu này') || q.includes('bài này') || q.includes('đề bài') || q.includes('đáp án') || q.includes('chọn'))) {
      res = {
        cleanText: `**[Chế độ Demo — Đã đồng bộ trực tiếp màn hình hiện tại!]**\n\nNgữ cảnh mình đang đọc được từ màn hình của bạn:\n\`\`\`\n${simContext.slice(0, 950)}${simContext.length > 950 ? '\n...(rút gọn)' : ''}\n\`\`\`\nHãy dán **Gemini API Key** (miễn phí tại Google AI Studio) ở thanh trên để Gemini giải thích chi tiết đúng câu hỏi *"${userMessage}"* theo ngữ cảnh này!`,
        action: null
      };
    } else if (q.includes('assignment') || q.includes('btl') || q.includes('iap') || q.includes('cb002') || q.includes('sinz') || q.includes('687995084') || q.includes('streamlit') || q.includes('fatigue')) {
      res = {
        cleanText: `**[Chế độ Demo — Ôn tập Bài tập lớn IAP (\`CO2011-261-CC-2353284\`, seed \`687995084\`)]**\n\nTóm tắt 5 mốc kiến thức dễ hỏi nhất trong phần **Ownership Check cuối kỳ**:\n1. **M1 (Logic & SAT):** Dùng bộ đếm tuần tự **Sinz (2005)** ($(n-1)k$ biến phụ, $(2k+1)n - 4k$ mệnh đề) thay cho tổ hợp trực tiếp; lõi UNSAT trên ca \`S1\` gồm đúng **16 nguồn ngữ nghĩa** (1 \`capacity\` + 8 \`availability\` + 7 \`perturbation_busy\`), chứng minh *subset-minimal* (không khẳng định *minimum-cardinality*).\n2. **M2 (ILP 2 vòng):** Tải đỉnh giảm \`16 → 10\` (chạm cận dưới $\\lceil 716/73\\rceil = 10$), phạt giảm \`627.74 → 297.97\`; thêm bất đẳng thức siết nguyên $d_i \\ge \\theta + (1-2\\theta)(w_i - k)$ để nâng cận dưới LP relaxation.\n3. **M3 (Automata):** Tích 3 DFA thời gian thu gọn \`1.536 → 404 → 20\` (4 luật: \`9.216 → 2.163 → 96\`); 161 ngày hỗn hợp xử lý bằng **8 token & 2 phép chiếu tách biệt**; Temporal ILP chứng minh **INFEASIBLE** do nút thắt \`CB002\` ngày 22–23/05 (**cầu 8 > cung tối đa 7**).\n4. **M4 (Dynamics — Hướng B):** $a=0.5, r=0.1 \\implies b=0.713687, F^*=2.542872, H=5.085743$; Jacobian $J=aI$ làm phương sai giảm 4 lần/tuần dưới đầu vào chung; tối ưu ngưỡng giảm lượt vượt \`14 → 9\` và tổng vượt \`6.26 → 4.73\` mà vẫn giữ nguyên đỉnh 10 và phạt M2 \`297.97\`!\n5. **M5 (Streamlit):** 4/4 tuần mẫu đều SAT, tuần \`18 May\` bị DFA *Rejected*; ca \`Terminal-Night\` fallback an toàn về lịch gắn nhãn \`M2\`; kiểm tra **SHA-256 + seed** trước khi nạp \`course_reference.json\`.\n\n*(Dán Gemini API Key miễn phí để hỏi sâu bất kỳ hàm Python hoặc chứng minh nào trong repo!)*`,
        action: null
      };
    } else if (q.includes('pumping') || q.includes('bổ đề bơm') || q.includes('regex')) {
      res = {
        cleanText: `**[Chế độ Demo] Quiz Bổ đề Bơm (Pumping Lemma — Bẫy kinh điển CO2011):**\n\nXét ngôn ngữ $L = \\{a^n b^m \\mid n > m \\ge 0\\}$ với chuỗi chọn $w = a^{p+1} b^p$. Giả sử tách $w = xyz$ thỏa $|xy| \\le p, |y| \\ge 1$ (nên $y = a^k$ với $k \\ge 1$).\n**Câu hỏi:** Nên chọn số lần bơm $i$ bằng bao nhiêu để chắc chắn thu được $xy^i z \\notin L$?\n\n- **A.** $i = 0$ (bơm xuống làm số chữ $a$ giảm còn $p + 1 - k \\le p$!)\n- **B.** $i = 2$ (vì $p+1+k > p$ nên vẫn thuộc $L$!)\n- **C.** $i = 1$\n- **D.** Bất kỳ $i \\ge 2$\n\n*(Đã mở mô phỏng Pumping Lemma sang cửa sổ bên phải để bạn tự kiểm chứng từng giá trị $i$!)*`,
        action: { mode: 'pumping', title: 'Pumping Lemma: aⁿ bᵐ (n > m)', presetId: 'an_gt_bm', p: 4, xLen: 1, yLen: 1, pumpI: 0 }
      };
    } else if (q.includes('jacobian') || q.includes('lotka') || q.includes('phase plane') || q.includes('euler') || q.includes('ode') || q.includes('2d')) {
      res = {
        cleanText: `**[Chế độ Demo] Quiz Hệ ODE 2D & Ma trận Jacobian (Lecture 4):**\n\nXét hệ thú săn mồi – con mồi:\n$$\\dot{x} = x(2 - y), \\qquad \\dot{y} = y(-1 + x)$$\n**Câu hỏi:** Tại điểm cân bằng nội $(x^*, y^*) = (1, 2)$, dấu vết $\\tau = \\text{tr } J$ và định thức $\\Delta = \\det J$ bằng bao nhiêu, và điểm cân bằng thuộc loại nào?\n\n- **A.** $\\tau = 0, \\Delta = 2$ — **Tâm (Center)**\n- **B.** $\\tau = -1, \\Delta = 2$ — Xoáy ổn định\n- **C.** $\\tau = 1, \\Delta = -2$ — Điểm yên ngựa\n- **D.** $\\tau = 2, \\Delta = 1$ — Nút không ổn định\n\n*(Đã tự động mở Mặt phẳng pha & Nullclines sang cửa sổ bên phải!)*`,
        action: { mode: 'ode-2d', title: 'Lotka-Volterra Exercise 4.1', fExpr: 'x*(2-y)', gExpr: 'y*(-1+x)', xMin: 0, xMax: 4, yMin: 0, yMax: 5, seeds: [[2, 1], [1.5, 2.5]] }
      };
    } else if (q.includes('cobweb') || q.includes('logistic') || q.includes('sai phân') || q.includes('markov') || q.includes('chaos')) {
      res = {
        cleanText: `**[Chế độ Demo] Phân tích Logistic Rời rạc & Cobweb ($u_{n+1} = u_n + r u_n(1 - u_n)$):**\n\nVới $r = 1.5$ và $u_0 = 0.2$:\n1. Các điểm cân bằng thỏa $f(u^*) = u^*$ là $u^* = 0$ và $u^* = 1$.\n2. Đạo hàm $f'(u) = 1 + r - 2ru$:\n   - Tại $u^* = 0$: $f'(0) = 2.5 > 1 \\implies$ **Không ổn định**.\n   - Tại $u^* = 1$: $f'(1) = 1 - r = -0.5 \\in (-1, 0) \\implies$ **Ổn định dao động tắt dần** (đường Cobweb xoáy hội tụ vào $1$!).\n3. Khi tăng $r > 2$, $|f'(1)| > 1$ làm $u^* = 1$ mất ổn định và rẽ nhánh thành **chu kỳ 2**!\n\n*(Đã mở đồ thị Cobweb sang cửa sổ bên phải!)*`,
        action: { mode: 'discrete-1d', title: 'Logistic rời rạc r = 1.5 (Ex 1.3)', subMode: 'nonlinear', expr: 'x + r*x*(1-x)', r: 1.5, a0: 0.2, steps: 20, xMin: 0, xMax: 1.4 }
      };
    } else if (q.includes('mindfa') || q.includes('tối tiểu') || q.includes('nfa') || q.includes('dfa') || q.includes('quiz')) {
      res = {
        cleanText: `**[Chế độ Demo] Quiz Tối tiểu hóa DFA chuẩn đề HCMUT (Slide 4.55):**\n\nMình vừa nạp **DFA 9 trạng thái (0..8)** với $q_0 = 0, F = \\{1, 6\\}$ ở cửa sổ bên phải!\n**Câu hỏi:** Sau khi chạy thuật toán phân lớp \`cl_0, cl_1, cl_2\` (Myhill–Nerode), DFA tối tiểu tương đương có bao nhiêu trạng thái?\n\n- **A.** 4 trạng thái ($\\{0,5,8\\}, \\{1,6\\}, \\{2,4\\}, \\{3,7\\}$)\n- **B.** 5 trạng thái\n- **C.** 6 trạng thái\n- **D.** 7 trạng thái\n\n*(Nhập **A/B/C/D** để kiểm tra, hoặc dán Gemini API Key ở thanh trên để hỏi tự do không giới hạn!)*`,
        action: { mode: 'min-dfa', title: 'Tối tiểu hóa Slide 4.55 (9 → 4 trạng thái)', preset: 'slide455' }
      };
    } else if (q.trim() === 'a' || q.includes('đáp án a') || q.includes('chọn a')) {
      res = {
        cleanText: `**Chính xác tuyệt đối! Đáp án A!** 🎉\n\n- Nếu là Quiz Slide 4.55: 9 trạng thái gộp thành đúng **4 lớp tương đương** \`{0,5,8}\`, \`{1,6}\`, \`{2,4}\`, \`{3,7}\` ngay sau 2 vòng phân hoạch \`cl_1\`.\n- Nếu là Quiz Lotka–Volterra: tại $(1, 2)$, $J = \\begin{pmatrix} 0 & -1 \\\\ 2 & 0 \\end{pmatrix}$ cho $\\tau = 0, \\Delta = 2 > 0 \\implies$ **Tâm (Center)**!\n\nHãy bấm vào các thẻ gợi ý bên dưới để luyện thêm các câu đề thi thật cùng dạng nhé!`,
        action: null
      };
    } else {
      res = {
        cleanText: `**[Chế độ Demo]** Chào mừng bạn đến với **Gia sư AI Mô hình hóa Toán học (CO2011)**!\n\nBạn có thể:\n- Bấm ngay các chip gợi ý phía trên (**Quiz minDFA**, **Giải thích Cobweb**, **Quiz Lotka–Volterra Jacobian**...) để trải nghiệm cửa sổ mô phỏng đồng bộ tự động bên phải.\n- Hoặc dán **Gemini API Key miễn phí** (từ Google AI Studio) để hỏi tự do mọi bài tập trong Slide, ` + '`main-4.tex`' + `, Handout 4 bài giảng Hệ động lực và 110 câu đề thi HCMUT!`,
        action: { mode: 'nfa-dfa', title: 'Subset Construction — Rev 1712 NFA', preset: 'rev1712', includeDeadState: true }
      };
    }
    res.studyLinks = inferStudyLinks(userMessage, res.cleanText, simContext);
    return res;
  }

  function loadChatHistory(channel) {
    try {
      const raw = localStorage.getItem(STORAGE_CHAT_PREFIX + channel);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }
  function saveChatHistory(channel, messages) {
    try {
      const trimmed = Array.isArray(messages) ? messages.slice(-MAX_SAVED_MSGS) : [];
      localStorage.setItem(STORAGE_CHAT_PREFIX + channel, JSON.stringify(trimmed));
    } catch {}
  }
  function clearChatHistory(channel) {
    try { localStorage.removeItem(STORAGE_CHAT_PREFIX + channel); } catch {}
  }

  global.GeminiTutor = {
    getSavedKey, saveKey, getSavedModel, saveModel,
    getSavedModelsList, saveModelsList, hasSavedModelsList, getModelOptions,
    DEFAULT_MODELS, DEFAULT_MODEL,
    loadChatHistory, saveChatHistory, clearChatHistory,
    listAvailableModels, formatMarkdown, formatInlineMarkdown, inferStudyLinks,
    extractSimAction, extractStudyLinks,
    readAttachmentFile, formatFileSize,
    callGemini, getDemoResponse
  };
})(typeof window !== 'undefined' ? window : globalThis);
