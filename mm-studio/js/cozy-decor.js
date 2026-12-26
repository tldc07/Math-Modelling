/* ==========================================================================
   Math Modelling Visual Studio — Cute Draggable Cozy Widgets & Ambient FX
   7 independent toggleable & draggable widgets:
     1. cat-milk       : Bé Mèo uống sữa (animated SVG, click to pet!)
     2. watering-plant : Chậu cây đang được tưới nước (3 growth stages!)
     3. quote-card     : Quote động lực (20 curated Vietnamese quotes)
     4. boba-steam     : Ly nước ấm bốc khói (Matcha / Trà sữa / Cà phê)
     5. sleepy-bunny   : Thỏ con trên mây (Đọc sách / Ngủ mơ điểm 10)
     6. focus-timer    : Đồng hồ Pomodoro Mini (25 / 5 / 15 phút)
     7. quick-note     : Ghi chú tạm gác / Quick Note (Parking Lot + Nháp tự do)
   + 5 Ambient Particle Layers (sakura, fireflies, snow, leaves, bubbles)
   Persists all toggles, positions, scale, opacity, notes & ambient in localStorage.
   Zero-build, 100% file:// safe IIFE exposing window.CozyDecorUI.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'hcmut_mm_cozy_decor_v1';
  const NOTES_STORAGE_KEY = 'hcmut_mm_quick_notes_v1';

  const QUOTES = [
    { text: 'Mỗi bài toán khó chỉ là vài định nghĩa dễ đứng cạnh nhau thôi.', author: 'Từ gốc tới ngọn' },
    { text: 'Đừng vội học thuộc công thức — hiểu một lần là nhớ cả đời.', author: 'CO2011 Studio' },
    { text: 'Sai một câu hôm nay là né được một cái bẫy trong phòng thi!', author: 'Nhắc nhẹ' },
    { text: 'Từng bước một như DFA đọc chuỗi: cứ đi đều rồi sẽ tới trạng thái Accept.', author: 'Châm ngôn Automata' },
    { text: 'Giống như chuỗi Markov, dù hôm nay bạn bắt đầu ở đâu, kiên trì sẽ đưa bạn về đúng đích.', author: 'Châm ngôn Markov' },
    { text: 'Uống ngụm nước đi nào, mắt bạn xứng đáng được nghỉ 20 giây!', author: 'Miu nhắc nhở' },
    { text: 'Bạn không cần giỏi ngay từ đầu, chỉ cần ngày mai hiểu rõ hơn hôm nay một chút.', author: 'Góc học nhỏ' },
    { text: 'Kiên nhẫn giống như bước nhảy RK4: chậm hơn một nhịp nhưng chính xác gấp bội.', author: 'Châm ngôn ODE' },
    { text: 'Đỉnh dịch rồi cũng qua, bài khó rồi cũng thông!', author: 'Châm ngôn SIR' },
    { text: 'Cây xanh cần tưới nước mỗi ngày, trí nhớ cũng cần ôn lại nhẹ nhàng.', author: 'Chậu cây nhỏ' },
    { text: 'Tối tiểu hóa áp lực như MinDFA: giữ lại điều cốt lõi, bỏ bớt lo âu thừa.', author: 'Myhill–Nerode' },
    { text: 'Mệt thì hít sâu một hơi, vai thả lỏng rồi làm tiếp nhé!', author: 'Gửi bạn' },
    { text: 'Mỗi lần tự kiểm chứng trên mô phỏng là một lần kiến thức cắm rễ sâu hơn.', author: 'Bách Khoa Cozy' },
    { text: 'Đừng quên: ∅* = {ε}, và nỗ lực nhỏ mỗi ngày không bao giờ bằng rỗng.', author: 'Bẫy ngọt ngào' },
    { text: 'Bạn đang làm tốt hơn bạn nghĩ rất nhiều đó!', author: 'Cố lên nha' },
    { text: 'Chỉ cần R₀ > 1 cho cảm hứng học tập là động lực sẽ tự lan tỏa.', author: 'Hệ động lực' },
    { text: 'Điểm cân bằng của sự học nằm ở: vừa tập trung vừa biết yêu thương bản thân.', author: 'Phase Plane' },
    { text: 'Một buổi tối ôn 3 chặng gọn gàng hơn thức trắng lo lắng cả đêm.', author: 'Ngủ đủ nhé' },
    { text: 'Hôm nay giải được một bài Jacobian, mai tự tin bước vào phòng thi!', author: 'HK261 Final' },
    { text: 'Chậm mà chắc — như đường Cobweb xoắn ốc nhẹ nhàng về đích.', author: 'Động lực học' }
  ];

  const WIDGET_META = [
    { id: 'cat-milk',       icon: '🐱', name: 'Mèo uống sữa' },
    { id: 'watering-plant', icon: '🪴', name: 'Cây tưới nước' },
    { id: 'quote-card',     icon: '💌', name: 'Quote động lực' },
    { id: 'boba-steam',     icon: '🧋', name: 'Trà sữa ấm' },
    { id: 'sleepy-bunny',   icon: '🐰', name: 'Thỏ đọc sách' },
    { id: 'focus-timer',    icon: '⏰', name: 'Pomodoro mini' },
    { id: 'quick-note',     icon: '📝', name: 'Ghi chú tạm gác' }
  ];

  const NOTE_TAGS = [
    { id: 'worry',  icon: '💭', label: 'Vướng bận', short: 'Vướng bận' },
    { id: 'remind', icon: '⏳', label: 'Nhắc việc', short: 'Nhắc việc' },
    { id: 'idea',   icon: '💡', label: 'Hỏi / Ý tưởng', short: 'Ý tưởng' }
  ];

  const PARK_MESSAGES = [
    'Đã cất gọn rồi! Yên tâm học tiếp nha 🌿',
    'Tạm gác khỏi đầu, tập trung 100% nhé ✨',
    'Ghi lại an toàn rồi, xong buổi học xử lý sau 💛',
    'Đầu nhẹ hẳn đi đúng không? Tiếp tục nào!'
  ];

  const DONE_MESSAGES = [
    'Gỡ xong 1 vướng bận — nhẹ đầu quá! 🎉',
    'Giỏi lắm, thêm 1 việc hoàn tất ⭐',
    'Xử lý gọn gàng luôn nè ✨'
  ];

  const AMBIENT_META = [
    { id: 'none',      label: 'Tắt' },
    { id: 'sakura',    label: '🌸 Anh đào' },
    { id: 'fireflies', label: '✨ Đom đóm' },
    { id: 'snow',      label: '❄️ Tuyết rơi' },
    { id: 'leaves',    label: '🍁 Lá thu' },
    { id: 'bubbles',   label: '🫧 Bong bóng' }
  ];

  const CAT_LINES = [
    'Miu đang uống sữa...',
    'Meow~ Giỏi lắm nè!',
    'Rừ rừ... ấm áp quá ♥',
    'Nghỉ mắt 20 giây nha!',
    'Cố thêm chút nữa thôi!'
  ];

  const PLANT_STAGES = [
    { label: 'Mầm nhỏ 🌱', msg: 'Bắt đầu nảy mầm rồi nè!' },
    { label: 'Xum xuê 🌿', msg: 'Cây lớn cùng kiến thức đó!' },
    { label: 'Nở hoa 🌼', msg: 'Chà, nở hoa vàng luôn rồi!' }
  ];

  const DRINKS = [
    { label: 'Matcha latte ấm', cup: '#c8e6c9', fill: '#6da367', foam: '#f1f8e9', msg: 'Matcha thơm dịu tỉnh táo!' },
    { label: 'Trà sữa trân châu', cup: '#f5e1c8', fill: '#b87a4b', foam: '#fff3e0', msg: 'Nạp chút ngọt ngào nào!' },
    { label: 'Cà phê sữa Sài Gòn', cup: '#e8d5c4', fill: '#7f4f2c', foam: '#f8ebe0', msg: 'Cà phê sáng suốt cả buổi!' }
  ];

  function defaultPositions() {
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    return {
      'cat-milk':       { x: 18, y: Math.max(82, vh - 198) },
      'watering-plant': { x: 164, y: Math.max(82, vh - 198) },
      'quote-card':     { x: Math.max(16, vw - 238), y: 84 },
      'boba-steam':     { x: 18, y: Math.min(Math.max(82, vh - 332), 312) },
      'sleepy-bunny':   { x: 18, y: 158 },
      'focus-timer':    { x: Math.max(16, vw - 198), y: 218 },
      'quick-note':     { x: Math.max(16, vw - 272), y: Math.max(82, vh - 446) }
    };
  }

  function defaultState() {
    const wide = (window.innerWidth || 1280) >= 960;
    return {
      enabled: {
        'cat-milk': wide,
        'watering-plant': wide,
        'quote-card': wide,
        'boba-steam': false,
        'sleepy-bunny': false,
        'focus-timer': false,
        'quick-note': wide
      },
      positions: defaultPositions(),
      ambient: 'none',
      scale: 'md', // sm (0.85) | md (1) | lg (1.15)
      opacity: 0.96,
      quoteIdx: 0,
      plantStage: 1,
      drinkIdx: 0,
      bunnySleep: false,
      noteCollapsed: false,
      noteMode: 'list', // 'list' | 'pad'
      noteTag: 'worry',
      noteFilter: 'active' // 'all' | 'active' | 'done'
    };
  }

  function loadNotes() {
    try {
      const raw = JSON.parse(localStorage.getItem(NOTES_STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        const items = Array.isArray(raw.items)
          ? raw.items.filter(x => x && typeof x.text === 'string' && x.text.trim()).map(x => ({
              id: String(x.id || ('n_' + Math.random().toString(36).slice(2, 9))),
              text: String(x.text).slice(0, 240),
              tag: NOTE_TAGS.some(t => t.id === x.tag) ? x.tag : 'worry',
              done: !!x.done,
              time: String(x.time || '')
            }))
          : [];
        return {
          items,
          scratchpad: typeof raw.scratchpad === 'string' ? raw.scratchpad : ''
        };
      }
    } catch (_) {}
    return { items: [], scratchpad: '' };
  }

  function saveNotes(data) {
    try { localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(data)); } catch (_) {}
  }

  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatNowHHMM() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function loadState() {
    const base = defaultState();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (saved.enabled && typeof saved.enabled === 'object') {
          Object.keys(base.enabled).forEach(k => {
            if (typeof saved.enabled[k] === 'boolean') base.enabled[k] = saved.enabled[k];
          });
        }
        if (saved.positions && typeof saved.positions === 'object') {
          Object.keys(base.positions).forEach(k => {
            const p = saved.positions[k];
            if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
              base.positions[k] = { x: p.x, y: p.y };
            }
          });
        }
        if (AMBIENT_META.some(a => a.id === saved.ambient)) base.ambient = saved.ambient;
        if (['sm', 'md', 'lg'].includes(saved.scale)) base.scale = saved.scale;
        if (Number.isFinite(saved.opacity)) base.opacity = Math.max(0.55, Math.min(1, saved.opacity));
        if (Number.isInteger(saved.quoteIdx)) base.quoteIdx = ((saved.quoteIdx % QUOTES.length) + QUOTES.length) % QUOTES.length;
        if (Number.isInteger(saved.plantStage)) base.plantStage = Math.max(0, Math.min(2, saved.plantStage));
        if (Number.isInteger(saved.drinkIdx)) base.drinkIdx = Math.max(0, Math.min(DRINKS.length - 1, saved.drinkIdx));
        if (typeof saved.bunnySleep === 'boolean') base.bunnySleep = saved.bunnySleep;
        if (typeof saved.noteCollapsed === 'boolean') base.noteCollapsed = saved.noteCollapsed;
        if (['list', 'pad'].includes(saved.noteMode)) base.noteMode = saved.noteMode;
        if (NOTE_TAGS.some(t => t.id === saved.noteTag)) base.noteTag = saved.noteTag;
        if (['all', 'active', 'done'].includes(saved.noteFilter)) base.noteFilter = saved.noteFilter;
      }
    } catch (_) {}
    return base;
  }

  function saveState(st) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (_) {}
  }

  function scaleFactor(sz) {
    return sz === 'sm' ? 0.84 : (sz === 'lg' ? 1.14 : 1);
  }

  /* -------------------- HAND-CRAFTED CUTE SVG ARTWORK -------------------- */
  function svgCatMilk() {
    return `<svg viewBox="0 0 120 92" width="112" height="86" aria-label="Bé mèo đang uống sữa">
      <!-- Soft pastel cushion -->
      <ellipse cx="62" cy="80" rx="52" ry="9" fill="rgba(251, 191, 36, 0.22)"/>
      <!-- Wagging Tail -->
      <path class="cozy-cat-tail" d="M94 68 C109 66, 113 46, 102 42 C97 40, 96 47, 101 50" fill="none" stroke="#f4a261" stroke-width="7.5" stroke-linecap="round"/>
      <!-- Chubby Body -->
      <ellipse cx="78" cy="64" rx="22" ry="16" fill="#fff7ed" stroke="#8d5524" stroke-width="2"/>
      <!-- Orange calico patches -->
      <path d="M74 49 C85 48, 93 53, 91 61 C84 58, 76 60, 74 49 Z" fill="#f4a261"/>
      <ellipse cx="86" cy="68" rx="6" ry="4" fill="#d97742" opacity="0.55"/>
      <!-- Paws -->
      <ellipse cx="62" cy="76" rx="6" ry="4" fill="#fff7ed" stroke="#8d5524" stroke-width="1.7"/>
      <ellipse cx="84" cy="77" rx="6" ry="4" fill="#fff7ed" stroke="#8d5524" stroke-width="1.7"/>
      <!-- Milk Bowl -->
      <path d="M12 75 Q14 86 34 86 Q54 86 56 75 Z" fill="#7dd3fc" stroke="#0369a1" stroke-width="1.8"/>
      <ellipse cx="34" cy="75" rx="22" ry="5.5" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.5"/>
      <ellipse cx="34" cy="76" rx="18" ry="3.8" fill="#ffffff"/>
      <ellipse class="cozy-milk-ripple" cx="34" cy="76" rx="11" ry="2.2" fill="none" stroke="#bae6fd" stroke-width="1.3"/>
      <!-- Heart decal on bowl -->
      <path d="M34 83.2 C30 80.2, 29 77.6, 31.6 77.4 C33 77.3, 33.7 78.3, 34 79 C34.3 78.3, 35 77.3, 36.4 77.4 C39 77.6, 38 80.2, 34 83.2 Z" fill="#fb7185"/>
      <!-- Animated Cat Head dipping down -->
      <g class="cozy-cat-head">
        <!-- Ears -->
        <g class="cozy-cat-ear-l">
          <path d="M47 41 L43 23 L57 34 Z" fill="#fff7ed" stroke="#8d5524" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M47 37 L45.5 28 L53 34 Z" fill="#fda4af"/>
        </g>
        <path d="M67 34 L77 21 L77 41 Z" fill="#f4a261" stroke="#8d5524" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M69.5 34 L74.5 26.5 L74.5 37 Z" fill="#fda4af"/>
        <!-- Face -->
        <ellipse cx="60" cy="49" rx="18" ry="15" fill="#fff7ed" stroke="#8d5524" stroke-width="2"/>
        <!-- Forehead patch -->
        <path d="M59 34.5 Q69 34.5 74 42 Q66 43 61 40 Z" fill="#f4a261"/>
        <!-- Blinking Eyes -->
        <g class="cozy-cat-eye"><circle cx="52" cy="48" r="2.4" fill="#3b2214"/></g>
        <g class="cozy-cat-eye"><circle cx="65" cy="49" r="2.4" fill="#3b2214"/></g>
        <!-- Rosy cheeks -->
        <ellipse cx="47" cy="53" rx="3.5" ry="2" fill="#fda4af" opacity="0.7"/>
        <ellipse cx="69" cy="54" rx="3.5" ry="2" fill="#fda4af" opacity="0.7"/>
        <!-- Cute Nose & Lapping Tongue -->
        <path d="M55 52 L59 52 L57 54.5 Z" fill="#fb7185"/>
        <path d="M53 55 Q55.5 58 57 54.5 Q58.5 58 61 55" fill="none" stroke="#8d5524" stroke-width="1.4" stroke-linecap="round"/>
        <!-- Whiskers -->
        <line x1="41" y1="50" x2="34" y2="48.5" stroke="#8d5524" stroke-width="1.2" stroke-linecap="round"/>
        <line x1="41" y1="53" x2="34" y2="54" stroke="#8d5524" stroke-width="1.2" stroke-linecap="round"/>
        <line x1="73" y1="51" x2="80" y2="49.5" stroke="#8d5524" stroke-width="1.2" stroke-linecap="round"/>
        <line x1="73" y1="54" x2="80" y2="55" stroke="#8d5524" stroke-width="1.2" stroke-linecap="round"/>
        <!-- Lapping Pink Tongue -->
        <path class="cozy-cat-tongue" d="M51 58 Q46 66 44 72 Q49 74 52 67 Z" fill="#fb7185"/>
      </g>
    </svg>`;
  }

  function svgWateringPlant(stage) {
    const stemH = stage === 0 ? 48 : (stage === 1 ? 38 : 30);
    const leaves = stage === 0
      ? `<path d="M50 56 C38 50, 34 40, 44 39 C49 39, 50 48, 50 56 Z" fill="#4ade80" stroke="#15803d" stroke-width="1.6"/>
         <path d="M50 56 C62 50, 66 40, 56 39 C51 39, 50 48, 50 56 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.6"/>`
      : `<path d="M50 58 C34 54, 28 40, 40 38 C46 37, 50 48, 50 58 Z" fill="#4ade80" stroke="#15803d" stroke-width="1.6"/>
         <path d="M50 58 C66 54, 72 40, 60 38 C54 37, 50 48, 50 58 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.6"/>
         <path d="M50 46 C38 40, 34 29, 44 29 C48 29, 50 38, 50 46 Z" fill="#86efac" stroke="#15803d" stroke-width="1.5"/>
         <path d="M50 46 C62 40, 66 29, 56 29 C52 29, 50 38, 50 46 Z" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/>`;
    const flower = stage === 2
      ? `<g transform="translate(50, 26)">
          <circle cx="0" cy="-7" r="4.8" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
          <circle cx="6.8" cy="-2" r="4.8" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
          <circle cx="4.2" cy="6" r="4.8" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
          <circle cx="-4.2" cy="6" r="4.8" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
          <circle cx="-6.8" cy="-2" r="4.8" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
          <circle cx="0" cy="0" r="4.5" fill="#fb923c" stroke="#c2410c" stroke-width="1"/>
        </g>`
      : '';

    return `<svg viewBox="0 0 112 96" width="104" height="88" aria-label="Chậu cây xanh đang được tưới nước">
      <ellipse cx="50" cy="87" rx="30" ry="5.5" fill="rgba(16, 185, 129, 0.2)"/>
      <!-- Swaying Plant -->
      <g class="cozy-plant-leaves">
        <path d="M50 64 Q49 ${stemH + 10} 50 ${stemH}" fill="none" stroke="#15803d" stroke-width="3.2" stroke-linecap="round"/>
        ${leaves}
        ${flower}
      </g>
      <!-- Watering Can -->
      <g class="cozy-water-can">
        <path d="M98 16 C108 16, 108 30, 98 30" fill="none" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="78" y="14" width="22" height="17" rx="5" fill="#7dd3fc" stroke="#0369a1" stroke-width="1.8"/>
        <path d="M78 22 L66 15 L64 20 L78 26 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="1.6" stroke-linejoin="round"/>
        <ellipse cx="64" cy="17.5" rx="2.5" ry="4" fill="#bae6fd" stroke="#0369a1" stroke-width="1.2"/>
      </g>
      <!-- Animated Water Droplets -->
      <path class="cozy-drop d1" d="M62 28 Q59 33 62 36 Q65 33 62 28 Z" fill="#38bdf8"/>
      <path class="cozy-drop d2" d="M55 31 Q52 36 55 39 Q58 36 55 31 Z" fill="#7dd3fc"/>
      <path class="cozy-drop d3" d="M49 28 Q46 33 49 36 Q52 33 49 28 Z" fill="#38bdf8"/>
      <!-- Terracotta Smiling Pot -->
      <rect x="29" y="58" width="42" height="7" rx="3" fill="#e07a5f" stroke="#7c2d12" stroke-width="1.7"/>
      <path d="M32 65 L68 65 L63 85 L37 85 Z" fill="#d66c4f" stroke="#7c2d12" stroke-width="1.7" stroke-linejoin="round"/>
      <!-- Soil -->
      <ellipse cx="50" cy="60" rx="18" ry="2.6" fill="#5c3d2e"/>
      <!-- Cute Face on Pot -->
      <circle cx="44" cy="73" r="1.9" fill="#3b1d12"/>
      <circle cx="56" cy="73" r="1.9" fill="#3b1d12"/>
      <ellipse cx="40.5" cy="75.5" rx="2.6" ry="1.4" fill="#fda4af" opacity="0.8"/>
      <ellipse cx="59.5" cy="75.5" rx="2.6" ry="1.4" fill="#fda4af" opacity="0.8"/>
      <path d="M46.5 76 Q50 79.5 53.5 76" fill="none" stroke="#3b1d12" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`;
  }

  function svgBobaDrink(drinkIdx) {
    const d = DRINKS[drinkIdx] || DRINKS[0];
    return `<svg viewBox="0 0 96 96" width="88" height="88" aria-label="${d.label}">
      <!-- Steam wisps -->
      <path class="cozy-steam s1" d="M34 24 Q30 16 36 10" fill="none" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
      <path class="cozy-steam s2" d="M48 22 Q53 14 47 7" fill="none" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
      <path class="cozy-steam s3" d="M62 24 Q58 17 64 11" fill="none" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>
      <!-- Striped straw -->
      <rect x="44" y="13" width="8" height="26" rx="3" fill="#fb7185" stroke="#881337" stroke-width="1.4"/>
      <line x1="44" y1="20" x2="52" y2="17" stroke="#fff" stroke-width="2"/>
      <line x1="44" y1="27" x2="52" y2="24" stroke="#fff" stroke-width="2"/>
      <!-- Cup body -->
      <path d="M24 34 L72 34 L66 84 Q48 88 30 84 Z" fill="${d.cup}" stroke="#574133" stroke-width="2" stroke-linejoin="round"/>
      <path d="M26 42 L70 42 L65 82 Q48 85 31 82 Z" fill="${d.fill}"/>
      <!-- Foam top -->
      <ellipse cx="48" cy="36" rx="24" ry="5.5" fill="${d.foam}" stroke="#574133" stroke-width="1.8"/>
      <!-- Boba pearls -->
      <circle class="cozy-pearl p1" cx="38" cy="77" r="3.4" fill="#2e1d15"/>
      <circle class="cozy-pearl p2" cx="46" cy="79" r="3.6" fill="#3b261c"/>
      <circle class="cozy-pearl p1" cx="55" cy="77" r="3.3" fill="#2e1d15"/>
      <circle class="cozy-pearl p2" cx="61" cy="74" r="2.9" fill="#3b261c"/>
      <!-- Kawaii face -->
      <circle cx="40" cy="57" r="2.4" fill="#2b1b12"/>
      <circle cx="56" cy="57" r="2.4" fill="#2b1b12"/>
      <ellipse cx="35" cy="60.5" rx="3" ry="1.7" fill="#fda4af" opacity="0.85"/>
      <ellipse cx="61" cy="60.5" rx="3" ry="1.7" fill="#fda4af" opacity="0.85"/>
      <path d="M44 61 Q48 65 52 61" fill="none" stroke="#2b1b12" stroke-width="1.7" stroke-linecap="round"/>
    </svg>`;
  }

  function svgBunnyCloud(sleeping) {
    const eyes = sleeping
      ? `<path d="M42 46 Q45 48.5 48 46" fill="none" stroke="#5b3e31" stroke-width="1.7" stroke-linecap="round"/>
         <path d="M56 46 Q59 48.5 62 46" fill="none" stroke="#5b3e31" stroke-width="1.7" stroke-linecap="round"/>`
      : `<circle cx="45" cy="45.5" r="2.3" fill="#5b3e31"/>
         <circle cx="59" cy="45.5" r="2.3" fill="#5b3e31"/>`;
    const zzz = sleeping
      ? `<text class="cozy-zzz" x="72" y="34" fill="#93c5fd" font-size="12" font-weight="800" font-family="var(--font-mono)">Z</text>
         <text class="cozy-zzz z2" x="82" y="25" fill="#c4b5fd" font-size="9.5" font-weight="800" font-family="var(--font-mono)">z</text>`
      : '';
    return `<svg viewBox="0 0 112 94" width="104" height="86" aria-label="Thỏ con trên đám mây">
      <g class="cozy-bunny-float">
        <!-- Fluffy Cloud -->
        <path d="M22 76 C12 76, 12 61, 24 61 C27 50, 44 48, 52 56 C61 48, 79 51, 82 62 C95 62, 95 76, 83 76 Z" fill="#f0f9ff" stroke="#7dd3fc" stroke-width="1.8"/>
        <!-- Ears -->
        <ellipse cx="43" cy="24" rx="5.5" ry="14" transform="rotate(-12 43 24)" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
        <ellipse cx="43" cy="24" rx="2.7" ry="9" transform="rotate(-12 43 24)" fill="#fbcfe8"/>
        <ellipse cx="61" cy="24" rx="5.5" ry="14" transform="rotate(14 61 24)" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
        <ellipse cx="61" cy="24" rx="2.7" ry="9" transform="rotate(14 61 24)" fill="#fbcfe8"/>
        <!-- Head -->
        <ellipse cx="52" cy="46" rx="17" ry="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
        ${eyes}
        <ellipse cx="39" cy="49.5" rx="3.2" ry="1.8" fill="#fda4af" opacity="0.75"/>
        <ellipse cx="65" cy="49.5" rx="3.2" ry="1.8" fill="#fda4af" opacity="0.75"/>
        <path d="M50 49 L54 49 L52 51 Z" fill="#fb7185"/>
        <!-- Tiny Math Book -->
        <rect x="38" y="56" width="28" height="17" rx="3" fill="#a78bfa" stroke="#4c1d95" stroke-width="1.5"/>
        <line x1="52" y1="56" x2="52" y2="73" stroke="#ede9fe" stroke-width="1.4"/>
        <text x="45" y="68" text-anchor="middle" fill="#fff" font-size="9" font-weight="800" font-family="var(--font-mono)">Σ</text>
        <text x="59" y="68" text-anchor="middle" fill="#fff" font-size="9" font-weight="800" font-family="var(--font-mono)">∫</text>
        ${zzz}
      </g>
    </svg>`;
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function init() {
    if (document.getElementById('cozy-ambient-layer')) return;
    const state = loadState();
    const els = {};
    let timerRunning = false;
    let timerMode = 25; // minutes
    let timerSec = 25 * 60;
    let timerId = null;

    // 1. Ambient particle layer
    const ambientLayer = document.createElement('div');
    ambientLayer.id = 'cozy-ambient-layer';
    ambientLayer.className = 'cozy-ambient-layer';
    ambientLayer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ambientLayer);

    function renderAmbient() {
      ambientLayer.innerHTML = '';
      if (state.ambient === 'none') {
        ambientLayer.classList.remove('active');
        return;
      }
      ambientLayer.classList.add('active');
      const count = state.ambient === 'snow' ? 28 : (state.ambient === 'fireflies' ? 18 : 16);
      for (let i = 0; i < count; i++) {
        const p = document.createElement('span');
        p.className = `cozy-particle kind-${state.ambient}`;
        const left = ((i * 6.7 + (i % 3) * 11.3) % 98) + 1;
        const dur = 8 + (i % 6) * 2.1;
        const delay = -(i * 1.17);
        p.style.left = `${left}%`;
        p.style.animationDuration = `${dur}s`;
        p.style.animationDelay = `${delay}s`;
        if (state.ambient === 'fireflies') {
          p.style.top = `${10 + ((i * 17) % 78)}%`;
        } else if (state.ambient === 'bubbles') {
          const sz = 10 + (i % 4) * 7;
          p.style.width = `${sz}px`;
          p.style.height = `${sz}px`;
        } else if (state.ambient === 'sakura' || state.ambient === 'leaves') {
          const s = 0.78 + (i % 4) * 0.16;
          p.style.transform = `scale(${s})`;
        }
        ambientLayer.appendChild(p);
      }
    }

    // 2. Clamp helper so dragged widgets never get lost off-screen
    function clampWidget(id) {
      const el = els[id];
      const pos = state.positions[id];
      if (!el || !pos) return;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const sc = scaleFactor(state.scale);
      const rect = el.getBoundingClientRect();
      const w = Math.max(80, (rect.width || 120 * sc));
      const h = Math.max(60, (rect.height || 110 * sc));
      pos.x = Math.max(6, Math.min(vw - w - 6, pos.x));
      pos.y = Math.max(6, Math.min(vh - h - 6, pos.y));
      el.style.left = `${Math.round(pos.x)}px`;
      el.style.top = `${Math.round(pos.y)}px`;
    }

    function showBubble(el, text) {
      const b = el.querySelector('.cozy-speech-bubble');
      if (!b) return;
      b.textContent = text;
      b.classList.add('show');
      clearTimeout(el._bubbleTimer);
      el._bubbleTimer = setTimeout(() => b.classList.remove('show'), 2100);
    }

    function burstEmoji(el, symbols) {
      symbols.forEach((sym, i) => {
        const sp = document.createElement('span');
        sp.className = 'cozy-pop-burst';
        sp.textContent = sym;
        sp.style.setProperty('--dx', `${(i - 1) * 18}px`);
        el.appendChild(sp);
        setTimeout(() => sp.remove(), 1000);
      });
    }

    function makeWidget(id, innerHtml, onClickAction) {
      const el = document.createElement('div');
      el.id = `cozy-widget-${id}`;
      el.className = 'cozy-widget';
      el.dataset.widgetId = id;
      el.innerHTML = `<div class="cozy-speech-bubble" aria-live="polite"></div>${innerHtml}`;
      document.body.appendChild(el);
      els[id] = el;

      // Wire close button
      el.addEventListener('click', (e) => {
        const closeBtn = e.target.closest('.cozy-close-btn');
        if (closeBtn) {
          e.stopPropagation();
          state.enabled[id] = false;
          saveState(state);
          applyAll();
          syncStudioUI();
        }
      });

      // Pointer drag (mouse + touch) distinguishing click vs drag cleanly!
      let dragging = false;
      let moved = false;
      let startX = 0, startY = 0, origX = 0, origY = 0;

      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, input, textarea, select, label, [data-no-drag]')) return;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        origX = state.positions[id].x;
        origY = state.positions[id].y;
        el.classList.add('is-dragging');
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      });

      el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 5) moved = true;
        state.positions[id].x = origX + dx;
        state.positions[id].y = origY + dy;
        clampWidget(id);
      });

      const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        el.classList.remove('is-dragging');
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}
        if (moved) {
          saveState(state);
        } else if (!e.target.closest('button') && onClickAction) {
          onClickAction(el);
        }
      };
      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);
      return el;
    }

    // 3. Build all 7 cute widgets!
    // Widget 1: Cat drinking milk
    makeWidget('cat-milk', `
      <div class="cozy-widget-inner">
        <button type="button" class="cozy-close-btn" title="Ẩn bé mèo (bật lại trong Giao diện)">×</button>
        ${svgCatMilk()}
        <div class="cozy-widget-caption" data-cat-cap>Miu đang uống sữa...</div>
      </div>`, (el) => {
      const msg = CAT_LINES[Math.floor(Math.random() * CAT_LINES.length)];
      el.classList.add('is-excited');
      setTimeout(() => el.classList.remove('is-excited'), 1500);
      showBubble(el, msg);
      burstEmoji(el, ['♥', '♪', '✦']);
      const cap = el.querySelector('[data-cat-cap]');
      if (cap) cap.textContent = msg;
    });

    // Widget 2: Plant being watered
    makeWidget('watering-plant', `
      <div class="cozy-widget-inner">
        <button type="button" class="cozy-close-btn" title="Ẩn chậu cây">×</button>
        <div data-plant-svg>${svgWateringPlant(state.plantStage)}</div>
        <div class="cozy-widget-caption" data-plant-cap>${PLANT_STAGES[state.plantStage].label}</div>
      </div>`, (el) => {
      state.plantStage = (state.plantStage + 1) % PLANT_STAGES.length;
      saveState(state);
      el.querySelector('[data-plant-svg]').innerHTML = svgWateringPlant(state.plantStage);
      el.querySelector('[data-plant-cap]').textContent = PLANT_STAGES[state.plantStage].label;
      el.classList.add('is-excited');
      setTimeout(() => el.classList.remove('is-excited'), 1400);
      showBubble(el, PLANT_STAGES[state.plantStage].msg);
      burstEmoji(el, ['💧', '🌱', '✨']);
    });

    // Widget 3: Motivational quote sticky note
    const renderQuoteInner = () => {
      const q = QUOTES[state.quoteIdx % QUOTES.length];
      return `
        <div class="cozy-quote-card" data-quote-card>
          <button type="button" class="cozy-close-btn" title="Ẩn thẻ quote">×</button>
          <div class="cozy-quote-text">“${q.text}”</div>
          <div class="cozy-quote-foot">
            <span>— ${q.author}</span>
            <button type="button" class="cozy-quote-next-btn" data-quote-next title="Xem câu động viên khác">↻ Đổi câu</button>
          </div>
        </div>`;
    };
    const nextQuote = (el) => {
      state.quoteIdx = (state.quoteIdx + 1) % QUOTES.length;
      saveState(state);
      const q = QUOTES[state.quoteIdx];
      el.querySelector('.cozy-quote-text').textContent = `“${q.text}”`;
      el.querySelector('.cozy-quote-foot span').textContent = `— ${q.author}`;
      const card = el.querySelector('[data-quote-card]');
      if (card) { card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); }
    };
    const quoteEl = makeWidget('quote-card', renderQuoteInner(), nextQuote);
    quoteEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-quote-next]')) {
        e.stopPropagation();
        nextQuote(quoteEl);
      }
    });

    // Widget 4: Steaming Boba / Matcha / Coffee
    makeWidget('boba-steam', `
      <div class="cozy-widget-inner">
        <button type="button" class="cozy-close-btn" title="Ẩn ly nước">×</button>
        <div data-drink-svg>${svgBobaDrink(state.drinkIdx)}</div>
        <div class="cozy-widget-caption" data-drink-cap>${DRINKS[state.drinkIdx].label}</div>
      </div>`, (el) => {
      state.drinkIdx = (state.drinkIdx + 1) % DRINKS.length;
      saveState(state);
      const d = DRINKS[state.drinkIdx];
      el.querySelector('[data-drink-svg]').innerHTML = svgBobaDrink(state.drinkIdx);
      el.querySelector('[data-drink-cap]').textContent = d.label;
      showBubble(el, d.msg);
      burstEmoji(el, ['☕', '✨', '♥']);
    });

    // Widget 5: Bunny on Cloud
    makeWidget('sleepy-bunny', `
      <div class="cozy-widget-inner">
        <button type="button" class="cozy-close-btn" title="Ẩn bé thỏ">×</button>
        <div data-bunny-svg>${svgBunnyCloud(state.bunnySleep)}</div>
        <div class="cozy-widget-caption" data-bunny-cap>${state.bunnySleep ? 'Thỏ ngủ mơ điểm 10' : 'Thỏ ôn Toán chăm chỉ'}</div>
      </div>`, (el) => {
      state.bunnySleep = !state.bunnySleep;
      saveState(state);
      el.querySelector('[data-bunny-svg]').innerHTML = svgBunnyCloud(state.bunnySleep);
      el.querySelector('[data-bunny-cap]').textContent = state.bunnySleep ? 'Thỏ ngủ mơ điểm 10' : 'Thỏ ôn Toán chăm chỉ';
      showBubble(el, state.bunnySleep ? 'Zzz... nghỉ chút nha!' : 'Đọc thêm 1 định lý nhé!');
      burstEmoji(el, state.bunnySleep ? ['💤', '🌙', '✦'] : ['📖', '✨', '♥']);
    });

    // Widget 6: Mini Pomodoro Study Timer
    const timerEl = makeWidget('focus-timer', `
      <div class="cozy-widget-inner cozy-timer-card">
        <button type="button" class="cozy-close-btn" title="Ẩn đồng hồ Pomodoro">×</button>
        <div class="cozy-timer-top">
          <span data-tm-label>🎯 Tập trung</span>
          <span data-tm-state>${timerRunning ? 'Đang chạy' : 'Tạm dừng'}</span>
        </div>
        <div class="cozy-timer-clock" data-tm-clock>${formatMMSS(timerSec)}</div>
        <div class="cozy-timer-row">
          <button type="button" class="cozy-timer-btn active" data-tm-mode="25">25p</button>
          <button type="button" class="cozy-timer-btn" data-tm-mode="5">5p</button>
          <button type="button" class="cozy-timer-btn" data-tm-mode="15">15p</button>
        </div>
        <div class="cozy-timer-row">
          <button type="button" class="cozy-timer-btn" data-tm-toggle>▶ Bắt đầu</button>
          <button type="button" class="cozy-timer-btn" data-tm-reset>↺ Đặt lại</button>
        </div>
      </div>`, null);

    function syncTimerUI() {
      const clk = timerEl.querySelector('[data-tm-clock]');
      const lbl = timerEl.querySelector('[data-tm-label]');
      const stt = timerEl.querySelector('[data-tm-state]');
      const tog = timerEl.querySelector('[data-tm-toggle]');
      if (clk) {
        clk.textContent = formatMMSS(timerSec);
        clk.classList.toggle('is-break', timerMode !== 25);
      }
      if (lbl) lbl.textContent = timerMode === 25 ? '🎯 Tập trung' : (timerMode === 5 ? '🍵 Nghỉ ngắn' : '🌿 Nghỉ dài');
      if (stt) stt.textContent = timerRunning ? 'Đang chạy' : 'Tạm dừng';
      if (tog) tog.textContent = timerRunning ? '⏸ Dừng' : '▶ Bắt đầu';
      timerEl.querySelectorAll('[data-tm-mode]').forEach(b => b.classList.toggle('active', Number(b.dataset.tmMode) === timerMode));
    }

    timerEl.addEventListener('click', (e) => {
      const mBtn = e.target.closest('[data-tm-mode]');
      if (mBtn) {
        e.stopPropagation();
        timerMode = Number(mBtn.dataset.tmMode);
        timerRunning = false;
        clearInterval(timerId);
        timerSec = timerMode * 60;
        syncTimerUI();
        return;
      }
      if (e.target.closest('[data-tm-toggle]')) {
        e.stopPropagation();
        timerRunning = !timerRunning;
        clearInterval(timerId);
        if (timerRunning) {
          timerId = setInterval(() => {
            timerSec = Math.max(0, timerSec - 1);
            if (timerSec === 0) {
              timerRunning = false;
              clearInterval(timerId);
              showBubble(timerEl, timerMode === 25 ? '🎉 Hết phiên học! Nghỉ chút nha!' : '✨ Hết giờ nghỉ! Quay lại thôi!');
              burstEmoji(timerEl, ['🎉', '⭐', '♥']);
            }
            syncTimerUI();
          }, 1000);
        }
        syncTimerUI();
        return;
      }
      if (e.target.closest('[data-tm-reset]')) {
        e.stopPropagation();
        timerRunning = false;
        clearInterval(timerId);
        timerSec = timerMode * 60;
        syncTimerUI();
      }
    });

    // Widget 7: Quick Note / Parking Lot ("Ghi chú tạm gác để tập trung học")
    const notesData = loadNotes();
    const noteEl = makeWidget('quick-note', `<div class="cozy-note-host" data-note-host></div>`, () => {
      // Only fires on true click (not after dragging!)
      if (state.noteCollapsed) {
        state.noteCollapsed = false;
        saveState(state);
        renderQuickNote();
        requestAnimationFrame(() => clampWidget('quick-note'));
      }
    });
    noteEl.classList.add('cozy-widget-note');

    // Prevent typing inside Quick Note from triggering global shortcuts (e.g. Lecture arrows/Esc)
    noteEl.addEventListener('keydown', (e) => {
      if (e.target.closest('input, textarea')) {
        e.stopPropagation();
        if (e.key === 'Escape') {
          e.target.blur();
        }
      }
    });

    function tagMeta(id) {
      return NOTE_TAGS.find(t => t.id === id) || NOTE_TAGS[0];
    }

    function renderQuickNote() {
      const host = noteEl.querySelector('[data-note-host]');
      if (!host) return;
      const activeCount = notesData.items.filter(x => !x.done).length;
      const doneCount = notesData.items.length - activeCount;

      if (state.noteCollapsed) {
        host.innerHTML = `
          <div class="cozy-note-pill" data-note-expand-bar title="Click để mở • Giữ chuột để kéo">
            <span class="cozy-note-pill-title">📝 Tạm gác</span>
            <span class="cozy-note-badge ${activeCount > 0 ? 'has-items' : ''}">${activeCount}</span>
            <button type="button" class="cozy-note-icon-btn" data-note-toggle-collapse title="Mở rộng ghi chú tạm gác">▾</button>
            <button type="button" class="cozy-close-btn" title="Ẩn ghi chú tạm gác (bật lại trong Giao diện)">×</button>
          </div>`;
        noteEl.classList.add('is-collapsed');
        return;
      }
      noteEl.classList.remove('is-collapsed');

      const filteredItems = notesData.items.filter(item => {
        if (state.noteFilter === 'active') return !item.done;
        if (state.noteFilter === 'done') return item.done;
        return true;
      });

      const listBody = state.noteMode === 'list'
        ? `
          <form class="cozy-note-form" data-note-form data-no-drag>
            <input type="text" class="cozy-note-input" data-note-input maxlength="240"
              placeholder="Ghi điều vướng bận rồi gác qua học tiếp..." aria-label="Ghi chú tạm gác">
            <button type="submit" class="cozy-note-add-btn" title="Cất vào danh sách tạm gác (Enter)">Gác</button>
          </form>
          <div class="cozy-note-tags" data-no-drag>
            ${NOTE_TAGS.map(t => `
              <button type="button" class="cozy-note-tag-btn ${state.noteTag === t.id ? 'active' : ''}" data-note-tag="${t.id}" title="Gắn nhãn ${t.label}">
                ${t.icon} ${t.short}
              </button>`).join('')}
          </div>
          <div class="cozy-note-filter-row" data-no-drag>
            <button type="button" class="cozy-note-filter-btn ${state.noteFilter === 'active' ? 'active' : ''}" data-note-filter="active">Đang gác (${activeCount})</button>
            <button type="button" class="cozy-note-filter-btn ${state.noteFilter === 'done' ? 'active' : ''}" data-note-filter="done">Đã xong (${doneCount})</button>
            <button type="button" class="cozy-note-filter-btn ${state.noteFilter === 'all' ? 'active' : ''}" data-note-filter="all">Tất cả</button>
          </div>
          <div class="cozy-note-list" data-no-drag>
            ${filteredItems.length
              ? filteredItems.map(item => {
                  const tm = tagMeta(item.tag);
                  return `
                    <div class="cozy-note-item tag-${item.tag} ${item.done ? 'is-done' : ''}" data-note-id="${escHtml(item.id)}">
                      <button type="button" class="cozy-note-check" data-note-check="${escHtml(item.id)}" aria-label="${item.done ? 'Đánh dấu chưa xong' : 'Đánh dấu đã xử lý'}" title="${item.done ? 'Chuyển về đang gác' : 'Đã giải quyết xong!'}">${item.done ? '✓' : ''}</button>
                      <div class="cozy-note-body">
                        <div class="cozy-note-text">${escHtml(item.text)}</div>
                        <div class="cozy-note-meta">${tm.icon} ${tm.short}${item.time ? ` · ${escHtml(item.time)}` : ''}</div>
                      </div>
                      <button type="button" class="cozy-note-del" data-note-del="${escHtml(item.id)}" title="Xóa ghi chú này" aria-label="Xóa">×</button>
                    </div>`;
                }).join('')
              : `<div class="cozy-note-empty">${
                  state.noteFilter === 'done'
                    ? 'Chưa có mục nào đánh dấu xong.'
                    : (notesData.items.length === 0
                      ? 'Đầu óc thông thoáng rồi! Có điều gì đang vướng bận hay nhắc việc, cứ gác tạm vào đây rồi học tiếp nhé 🌿'
                      : 'Tất cả điều vướng bận đã xử lý xong! Giỏi quá 🎉')
                }</div>`}
          </div>
          <div class="cozy-note-foot" data-no-drag>
            <span>💾 Tự lưu cục bộ</span>
            ${doneCount > 0 ? `<button type="button" class="cozy-note-clear-btn" data-note-clear-done>Dọn đã xong (${doneCount})</button>` : '<span>Giữ đầu thanh thản</span>'}
          </div>`
        : `
          <div class="cozy-note-pad-wrap" data-no-drag>
            <textarea class="cozy-note-textarea" data-note-pad rows="6" placeholder="Viết nhanh mọi suy nghĩ, nhắc nhở, link cần xem sau hoặc câu muốn hỏi thầy...&#10;Gõ đến đâu tự lưu đến đó!">${escHtml(notesData.scratchpad)}</textarea>
            <div class="cozy-note-foot">
              <span data-note-pad-count>${notesData.scratchpad.length} ký tự · Tự lưu</span>
              ${notesData.scratchpad ? `<button type="button" class="cozy-note-clear-btn" data-note-pad-clear>Xóa nháp</button>` : ''}
            </div>
          </div>`;

      host.innerHTML = `
        <div class="cozy-note-card">
          <div class="cozy-note-header">
            <div class="cozy-note-title-wrap">
              <span class="cozy-note-title">📝 Ghi chú tạm gác</span>
              <span class="cozy-note-badge ${activeCount > 0 ? 'has-items' : ''}" data-note-count>${activeCount}</span>
            </div>
            <div class="cozy-note-head-actions">
              <button type="button" class="cozy-note-icon-btn" data-note-toggle-collapse title="Thu gọn thành thanh nhỏ">—</button>
              <button type="button" class="cozy-note-icon-btn cozy-note-hide-btn" data-note-hide title="Ẩn ghi chú tạm gác (bật lại trong Giao diện)">×</button>
            </div>
          </div>
          <div class="cozy-note-tabs" data-no-drag>
            <button type="button" class="cozy-note-tab ${state.noteMode === 'list' ? 'active' : ''}" data-note-mode="list">📌 Nhắc việc (${activeCount})</button>
            <button type="button" class="cozy-note-tab ${state.noteMode === 'pad' ? 'active' : ''}" data-note-mode="pad">🗒 Nháp tự do</button>
          </div>
          ${listBody}
        </div>`;

      const form = host.querySelector('[data-note-form]');
      if (form) {
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const inp = host.querySelector('[data-note-input]');
          const text = (inp ? inp.value : '').trim();
          if (!text) return;
          notesData.items.unshift({
            id: 'n_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
            text,
            tag: state.noteTag,
            done: false,
            time: formatNowHHMM()
          });
          if (state.noteFilter === 'done') state.noteFilter = 'active';
          saveNotes(notesData);
          saveState(state);
          renderQuickNote();
          requestAnimationFrame(() => {
            clampWidget('quick-note');
            host.querySelector('[data-note-input]')?.focus();
          });
          showBubble(noteEl, PARK_MESSAGES[Math.floor(Math.random() * PARK_MESSAGES.length)]);
          burstEmoji(noteEl, ['📌', '🌿', '✨']);
        });
      }

      const pad = host.querySelector('[data-note-pad]');
      if (pad) {
        pad.addEventListener('input', () => {
          notesData.scratchpad = pad.value;
          saveNotes(notesData);
          const cnt = host.querySelector('[data-note-pad-count]');
          if (cnt) cnt.textContent = `${notesData.scratchpad.length} ký tự · Tự lưu`;
          const hadClear = !!host.querySelector('[data-note-pad-clear]');
          if (Boolean(notesData.scratchpad) !== hadClear) {
            const foot = host.querySelector('.cozy-note-pad-wrap .cozy-note-foot');
            if (foot) {
              foot.innerHTML = `<span data-note-pad-count>${notesData.scratchpad.length} ký tự · Tự lưu</span>${notesData.scratchpad ? `<button type="button" class="cozy-note-clear-btn" data-note-pad-clear>Xóa nháp</button>` : ''}`;
            }
          }
        });
      }
    }

    noteEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-note-hide]')) {
        e.stopPropagation();
        state.enabled['quick-note'] = false;
        saveState(state);
        applyAll();
        syncStudioUI();
        return;
      }
      if (e.target.closest('[data-note-toggle-collapse]')) {
        e.stopPropagation();
        state.noteCollapsed = !state.noteCollapsed;
        saveState(state);
        renderQuickNote();
        requestAnimationFrame(() => clampWidget('quick-note'));
        return;
      }
      const modeBtn = e.target.closest('[data-note-mode]');
      if (modeBtn) {
        e.stopPropagation();
        state.noteMode = modeBtn.dataset.noteMode;
        saveState(state);
        renderQuickNote();
        requestAnimationFrame(() => clampWidget('quick-note'));
        return;
      }
      const tagBtn = e.target.closest('[data-note-tag]');
      if (tagBtn) {
        e.stopPropagation();
        state.noteTag = tagBtn.dataset.noteTag;
        saveState(state);
        const inp = noteEl.querySelector('[data-note-input]');
        const keepVal = inp ? inp.value : '';
        renderQuickNote();
        const nextInp = noteEl.querySelector('[data-note-input]');
        if (nextInp) { nextInp.value = keepVal; nextInp.focus(); }
        return;
      }
      const filterBtn = e.target.closest('[data-note-filter]');
      if (filterBtn) {
        e.stopPropagation();
        state.noteFilter = filterBtn.dataset.noteFilter;
        saveState(state);
        renderQuickNote();
        requestAnimationFrame(() => clampWidget('quick-note'));
        return;
      }
      const checkBtn = e.target.closest('[data-note-check]');
      if (checkBtn) {
        e.stopPropagation();
        const target = notesData.items.find(x => x.id === checkBtn.dataset.noteCheck);
        if (target) {
          target.done = !target.done;
          saveNotes(notesData);
          renderQuickNote();
          requestAnimationFrame(() => clampWidget('quick-note'));
          if (target.done) {
            showBubble(noteEl, DONE_MESSAGES[Math.floor(Math.random() * DONE_MESSAGES.length)]);
            burstEmoji(noteEl, ['✓', '⭐', '✨']);
          }
        }
        return;
      }
      const delBtn = e.target.closest('[data-note-del]');
      if (delBtn) {
        e.stopPropagation();
        notesData.items = notesData.items.filter(x => x.id !== delBtn.dataset.noteDel);
        saveNotes(notesData);
        renderQuickNote();
        requestAnimationFrame(() => clampWidget('quick-note'));
        return;
      }
      if (e.target.closest('[data-note-clear-done]')) {
        e.stopPropagation();
        notesData.items = notesData.items.filter(x => !x.done);
        saveNotes(notesData);
        renderQuickNote();
        requestAnimationFrame(() => clampWidget('quick-note'));
        showBubble(noteEl, 'Đã dọn sạch việc xong rồi 🧹✨');
        return;
      }
      if (e.target.closest('[data-note-pad-clear]')) {
        e.stopPropagation();
        notesData.scratchpad = '';
        saveNotes(notesData);
        renderQuickNote();
        showBubble(noteEl, 'Trang nháp mới tinh! 🗒');
      }
    });

    renderQuickNote();

    function applyAll() {
      const sc = scaleFactor(state.scale);
      Object.keys(els).forEach(id => {
        const el = els[id];
        const on = !!state.enabled[id];
        el.style.display = on ? 'block' : 'none';
        el.style.opacity = String(state.opacity);
        el.style.transform = `scale(${sc})`;
        if (on) requestAnimationFrame(() => clampWidget(id));
      });
      renderAmbient();
    }

    window.addEventListener('resize', () => {
      Object.keys(els).forEach(id => {
        if (state.enabled[id]) clampWidget(id);
      });
    });

    // 4. Populate Decor Tab inside #theme-studio-panel
    const studioContainer = document.getElementById('ts-decor-controls');
    function syncStudioUI() {
      if (!studioContainer) return;
      studioContainer.querySelectorAll('[data-decor-toggle]').forEach(btn => {
        const on = !!state.enabled[btn.dataset.decorToggle];
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      studioContainer.querySelectorAll('[data-decor-ambient]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.decorAmbient === state.ambient);
      });
      studioContainer.querySelectorAll('[data-decor-scale]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.decorScale === state.scale);
      });
      const opSlider = document.getElementById('ts-decor-opacity');
      const opVal = document.getElementById('ts-decor-opacity-val');
      if (opSlider) opSlider.value = String(Math.round(state.opacity * 100));
      if (opVal) opVal.textContent = `${Math.round(state.opacity * 100)}%`;
    }

    if (studioContainer) {
      studioContainer.innerHTML = `
        <div class="ts-group">
          <div class="ts-label">
            <span>🐾 Góc Trang trí (Kéo thả!)</span>
            <span style="color:var(--emerald);white-space:nowrap">Click tương tác</span>
          </div>
          <div class="ts-decor-grid">
            ${WIDGET_META.map(w => `
              <button type="button" class="ts-decor-card" data-decor-toggle="${w.id}" aria-pressed="false">
                <span class="ts-decor-info">
                  <span class="ts-decor-icon">${w.icon}</span>
                  <span class="ts-decor-name">${w.name}</span>
                </span>
                <span class="ts-decor-switch" aria-hidden="true"></span>
              </button>`).join('')}
          </div>
          <div class="flex flex-wrap gap-2 mt-2">
            <button type="button" class="btn btn-sm btn-emerald" id="ts-decor-preset-cozy">✨ Bật combo 3 món</button>
            <button type="button" class="btn btn-sm" id="ts-decor-all-on">🌟 Bật tất cả</button>
            <button type="button" class="btn btn-sm btn-rose" id="ts-decor-all-off">✕ Tắt hết</button>
            <button type="button" class="btn btn-sm" id="ts-decor-reset-pos">↺ Đặt lại vị trí</button>
          </div>
        </div>

        <div class="ts-group">
          <div class="ts-label"><span>🌸 Hiệu ứng Nền động Dịu nhẹ</span></div>
          <div class="ts-ambient-row">
            ${AMBIENT_META.map(a => `<button type="button" class="ts-ambient-btn" data-decor-ambient="${a.id}">${a.label}</button>`).join('')}
          </div>
        </div>

        <div class="ts-group">
          <div class="ts-label"><span>🔎 Kích thước Widget</span></div>
          <div class="ts-size-row">
            <button type="button" class="ts-size-btn" data-decor-scale="sm">Nhỏ</button>
            <button type="button" class="ts-size-btn" data-decor-scale="md">Vừa</button>
            <button type="button" class="ts-size-btn" data-decor-scale="lg">Lớn</button>
          </div>
        </div>

        <div class="ts-group">
          <div class="ts-label"><span>💧 Độ mờ nhẹ nhàng</span><span id="ts-decor-opacity-val" class="mono">96%</span></div>
          <input type="range" id="ts-decor-opacity" min="55" max="100" step="5" value="96" class="w-full">
        </div>

        <div class="text-sm text-muted" style="padding:8px 10px;border-radius:8px;background:var(--bg-input);border:1px solid var(--border)">
          💡 <strong>Mẹo nhỏ:</strong> Giữ chuột (hoặc ngón tay) kéo bất kỳ món nào tới góc bạn thích. Có điều gì đang vướng bận hay nhắc việc, cứ ghi vào <strong>📝 Ghi chú tạm gác</strong> (tự lưu cục bộ, thu gọn được thành thanh nhỏ) rồi yên tâm tập trung học! Khi vào <em>Chế độ Thi thật CBT</em>, mọi widget tự ẩn để bạn tập trung 100%.
        </div>`;

      studioContainer.querySelectorAll('[data-decor-toggle]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.decorToggle;
          state.enabled[id] = !state.enabled[id];
          saveState(state);
          applyAll();
          syncStudioUI();
        });
      });
      studioContainer.querySelectorAll('[data-decor-ambient]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.ambient = btn.dataset.decorAmbient;
          saveState(state);
          renderAmbient();
          syncStudioUI();
        });
      });
      studioContainer.querySelectorAll('[data-decor-scale]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.scale = btn.dataset.decorScale;
          saveState(state);
          applyAll();
          syncStudioUI();
        });
      });
      document.getElementById('ts-decor-opacity')?.addEventListener('input', (e) => {
        state.opacity = Math.max(0.55, Math.min(1, Number(e.target.value) / 100));
        saveState(state);
        applyAll();
        syncStudioUI();
      });
      document.getElementById('ts-decor-preset-cozy')?.addEventListener('click', () => {
        state.enabled = { 'cat-milk': true, 'watering-plant': true, 'quote-card': true, 'boba-steam': false, 'sleepy-bunny': false, 'focus-timer': false, 'quick-note': true };
        state.ambient = 'sakura';
        saveState(state);
        applyAll();
        syncStudioUI();
      });
      document.getElementById('ts-decor-all-on')?.addEventListener('click', () => {
        Object.keys(state.enabled).forEach(k => { state.enabled[k] = true; });
        saveState(state);
        applyAll();
        syncStudioUI();
      });
      document.getElementById('ts-decor-all-off')?.addEventListener('click', () => {
        Object.keys(state.enabled).forEach(k => { state.enabled[k] = false; });
        state.ambient = 'none';
        saveState(state);
        applyAll();
        syncStudioUI();
      });
      document.getElementById('ts-decor-reset-pos')?.addEventListener('click', () => {
        state.positions = defaultPositions();
        saveState(state);
        applyAll();
      });
    }

    syncStudioUI();
    applyAll();

    global.CozyDecorUI = {
      getState: () => state,
      setEnabled: (id, flag) => {
        if (id in state.enabled) {
          state.enabled[id] = !!flag;
          saveState(state);
          applyAll();
          syncStudioUI();
        }
      },
      setAmbient: (amb) => {
        if (AMBIENT_META.some(a => a.id === amb)) {
          state.ambient = amb;
          saveState(state);
          renderAmbient();
          syncStudioUI();
        }
      },
      resetPositions: () => {
        state.positions = defaultPositions();
        saveState(state);
        applyAll();
      },
      getNotes: () => notesData,
      WIDGET_META,
      AMBIENT_META,
      NOTES_STORAGE_KEY
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
