/* Alpha Atlas — single-file app. Content comes from data/content.js (window.ATLAS), built by scripts/build.mjs. */
(() => {
  'use strict';
  const A = window.ATLAS;
  // KaTeX warns for every Vietnamese letter inside \text{}; the glyphs still render with the fallback font.
  const warn = console.warn.bind(console);
  console.warn = (...args) => { if (typeof args[0] === 'string' && args[0].startsWith('No character metrics')) return; warn(...args); };
  const main = document.getElementById('main');
  if (!A) { main.textContent = 'data/content.js is missing. Run: npm run build'; return; }

  // ---------- small utilities ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const nfc = (s) => String(s || '').normalize('NFC').toLowerCase();
  const foldChar = (c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()[0] || c;
  const fold = (s) => [...String(s || '')].map(foldChar).join('');
  const now = () => Date.now();
  const DAY = 864e5;
  const debounce = (fn, ms) => { let tm; return (...a) => { clearTimeout(tm); tm = setTimeout(() => fn(...a), ms); }; };
  const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked: keep in memory */ } };

  // ---------- UI strings ----------
  const T = {
    vi: {
      nav_home: 'Lộ trình', nav_glossary: 'Từ điển', nav_review: 'Ôn tập', nav_journal: 'Sổ bài học', nav_library: 'Thư viện', nav_labs: 'Phòng lab', nav_about: 'Giới thiệu',
      search: 'Tìm kiếm', search_ph: 'Tìm bài học, thuật ngữ, công thức… (gõ không dấu cũng được)', search_none: 'Không tìm thấy. Thử từ khác hoặc tiếng Anh.',
      search_keys: '↑↓ chọn · Enter mở · Esc đóng', k_lesson: 'Bài học', k_term: 'Thuật ngữ',
      progress: 'Tiến độ', lessons_done: '{n}/{m} bài', module: 'Giai đoạn', minutes: '{n} phút', lesson: 'Bài',
      on_page: 'Trong bài này', terms_here: 'Thuật ngữ trong bài', hint_title: 'Mẹo',
      hint_body: '<b>Chuột phải</b> vào từ hoặc công thức để xem giải thích. Bôi đen một cụm từ rồi bấm <b>Giải thích</b>. <b>Shift + chuột phải</b> để mở menu gốc của trình duyệt.',
      mark_done: 'Đánh dấu đã học', marked_done: 'Đã học xong', unmark: 'Bỏ đánh dấu', prev: 'Bài trước', next: 'Bài tiếp',
      added_cards: 'Đã thêm {n} thẻ ôn tập.', done_toast: 'Đã đánh dấu hoàn thành.',
      explain: 'Giải thích', explain_q: 'Giải thích “{q}”', explain_formula: 'Giải thích công thức', copy_tex: 'Sao chép LaTeX',
      search_course: 'Tìm “{q}” trong khoá học', wiki_vi: 'Wikipedia tiếng Việt', wiki_en: 'Wikipedia tiếng Anh', scholar: 'Google Scholar', google: 'Tìm trên Google',
      copy_prompt: 'Sao chép câu hỏi để hỏi trợ lý AI', add_card: 'Thêm vào thẻ ôn tập', ctx_foot: 'Shift + chuột phải: menu trình duyệt',
      copied: 'Đã sao chép.', copy_fail: 'Không sao chép được. Hãy chọn văn bản và sao chép thủ công.', copy: 'Sao chép',
      card_added: 'Đã thêm vào thẻ ôn tập.', card_exists: 'Thẻ này đã có trong bộ ôn tập.',
      term_kicker: 'Thuật ngữ', formula_kicker: 'Công thức', unknown_kicker: 'Chưa có trong từ điển',
      related: 'Liên quan', in_lessons: 'Xuất hiện trong bài', read_more: 'Đọc thêm', symbols: 'Từng ký hiệu', formula_entry: 'Giải thích công thức',
      not_found_title: '“{q}” chưa có trong từ điển', not_found_body: 'Bạn vẫn có thể tra nhanh ở các nguồn dưới đây, hoặc sao chép câu hỏi để hỏi trợ lý AI trong chat bài học hằng ngày.',
      course_hits: 'Trong khoá học', open_glossary: 'Mở trong Từ điển', no_symbols: 'Không nhận diện được ký hiệu nào.',
      prompt: 'Hãy giải thích chi tiết "{q}" cho người đang học để trở thành BRAIN Research Consultant của WorldQuant: (1) định nghĩa và bản chất, (2) trực giác kèm ví dụ số, (3) công thức, giải thích từng ký hiệu, (4) code Python ngắn, (5) ứng dụng khi viết và đánh giá alpha trên BRAIN, (6) lỗi hay gặp.',
      prompt_ctx: 'Ngữ cảnh tôi đang đọc: "{c}"',
      callout_tip: 'Mẹo', callout_warn: 'Cần kiểm chứng', callout_brain: 'Trên BRAIN', callout_note: 'Ghi chú', callout_source: 'Nguồn',
      quiz_score: 'Đúng {a}/{b}', quiz_retry: 'Làm lại', quiz_best: 'Tốt nhất: {a}/{b}', right: 'Chính xác.', wrong: 'Chưa đúng.',
      home_eyebrow: 'WorldQuant BRAIN · Python · Toán · ML', home_title: 'Học máy và nghiên cứu alpha, từng bước một',
      home_lead: 'Tám giai đoạn đi từ Python và thống kê đến viết, đánh giá và kết hợp alpha. Mỗi bài theo cùng một khung: bản chất, trực giác, toán, Python, kết nối BRAIN, bẫy thường gặp, quiz.',
      continue: 'Học tiếp', start: 'Bắt đầu học', review_today: 'Ôn tập hôm nay', cards_due: 'thẻ đến hạn', review_now: 'Ôn ngay', no_due: 'Không có thẻ đến hạn',
      journal_latest: 'Sổ bài học', journal_empty_cta: 'Dán bài hôm nay', open: 'Mở',
      roadmap: 'Lộ trình 8 giai đoạn', roadmap_lead: 'Khớp với lộ trình trong chat bài học hằng ngày. Mỗi thanh là một bài: xanh là đã học, đỏ là bài tiếp theo.',
      show_lessons: 'Xem {n} bài', how_title: 'Dùng site cùng bài học hằng ngày',
      how1: '<b>Nhận bài mới</b>Mỗi ngày nhắn “Bài học hôm nay” trong chat bài học hằng ngày.',
      how2: '<b>Dán vào Sổ bài học</b>Site tự nhận diện thuật ngữ và gợi ý bài học liên quan trong khoá.',
      how3: '<b>Chỗ nào chưa hiểu</b>Chuột phải vào từ hoặc công thức, hoặc bôi đen rồi bấm Giải thích.',
      how4: '<b>Ôn 10 phút mỗi ngày</b>Học xong một bài, thẻ thuật ngữ tự vào bộ ôn tập giãn cách.',
      stats_title: 'Số liệu học tập', st_lessons: 'Bài đã học', st_quiz: 'Điểm quiz TB', st_cards: 'Thẻ đã thuộc', st_days: 'Ngày học (30 ngày)',
      glossary_title: 'Từ điển thuật ngữ', glossary_lead: 'Mọi khái niệm, công thức và toán tử dùng trong khoá. Bấm vào một mục để xem giải thích đầy đủ.',
      filter_ph: 'Lọc thuật ngữ…', all: 'Tất cả', n_terms: '{n} mục',
      cat_python: 'Python', cat_math: 'Toán', cat_stats: 'Thống kê', cat_ml: 'Machine Learning', cat_ts: 'Chuỗi thời gian', cat_fin: 'Tài chính & dữ liệu', cat_brain: 'BRAIN', cat_eval: 'Đánh giá & danh mục', cat_formula: 'Công thức',
      review_title: 'Ôn tập giãn cách', review_lead: 'Lặp lại theo khoảng tăng dần (1, 2, 4, 8, 16… ngày). Nhớ lại trước khi lật thẻ, rồi tự chấm.',
      show_answer: 'Lật thẻ', g0: 'Quên', g1: 'Khó', g2: 'Nhớ', g3: 'Dễ', g0s: '10 phút', g1s: 'lặp sớm', g2s: 'giãn ra', g3s: 'giãn nhiều',
      review_done: 'Xong phần ôn hôm nay.', review_next: 'Thẻ đến hạn tiếp theo: {d}.', review_empty: 'Bộ thẻ đang trống.',
      review_empty_body: 'Thẻ được thêm khi bạn đánh dấu học xong một bài, hoặc chọn “Thêm vào thẻ ôn tập” trong menu chuột phải.',
      seed_cards: 'Thêm 12 thuật ngữ nền tảng', deck: 'Bộ thẻ ({n})', due_in: 'đến hạn {d}', due_now: 'đến hạn', remove: 'Xoá', left: 'còn {n} thẻ',
      full_explain: 'Giải thích đầy đủ',
      journal_title: 'Sổ bài học hằng ngày', journal_lead: 'Dán nội dung bài học mỗi ngày vào đây. Công thức, code và thuật ngữ được hiển thị như trong khoá học, chuột phải vẫn dùng được.',
      new_entry: 'Bài mới', paste_ph: 'Dán bài học hôm nay (Markdown, công thức dạng $…$, \\(…\\) hoặc \\[…\\] đều được)…', date: 'Ngày', day_no: 'Bài số', save: 'Lưu', cancel: 'Huỷ',
      edit: 'Sửa', del: 'Xoá', confirm_del: 'Xoá bài này khỏi sổ?', yes_del: 'Xoá', saved: 'Đã lưu.', detected_terms: 'Thuật ngữ phát hiện', related_lessons: 'Bài học liên quan trong khoá',
      example: 'Ví dụ', example_note: 'Đây là bài mẫu để bạn thấy cách sổ hoạt động. Bài bạn dán sẽ thay thế nó trong danh sách.',
      chat_link: 'Link chat bài học hằng ngày', chat_link_ph: 'https://… (tuỳ chọn)', open_chat: 'Mở chat bài học', export: 'Xuất dữ liệu', import: 'Nhập dữ liệu',
      library_title: 'Thư viện nguồn', library_lead: 'Sách, khoá học, tài liệu và bài báo được dùng để soạn khoá. Mọi link đã được kiểm tra ngày 22/12/2026.',
      checked: 'đã kiểm tra 22/12/2026', all_modules: 'Mọi giai đoạn', lang_any: 'Mọi ngôn ngữ',
      kind_book: 'Sách', kind_course: 'Khoá học', kind_docs: 'Tài liệu', kind_code: 'Mã nguồn', kind_paper: 'Bài báo', kind_article: 'Bài viết', kind_official: 'Chính thức', kind_wiki: 'Wiki',
      labs_title: 'Phòng lab tương tác', labs_lead: 'Kéo thanh trượt để thấy khái niệm hoạt động. Dữ liệu là mô phỏng, không phải dữ liệu thị trường.',
      used_in: 'Dùng trong bài', rerun: 'Tạo mẫu mới',
      about_title: 'Giới thiệu & dữ liệu',
      sync_cloud: 'Đang đồng bộ với tài khoản (mọi thiết bị)', sync_syncing: 'Đang đồng bộ…', sync_local: 'Dữ liệu lưu trên trình duyệt này', sync_offline: 'Chưa kết nối được nơi lưu trữ, đang lưu tạm trên máy', sync_error: 'Không lưu được lên tài khoản',
      data_title: 'Dữ liệu học tập', export_hint: 'Sao chép đoạn JSON này để sao lưu hoặc chuyển sang máy khác.', import_hint: 'Dán JSON đã xuất rồi bấm Nhập. Dữ liệu được gộp, không ghi đè cái mới hơn.',
      imported: 'Đã nhập dữ liệu.', import_bad: 'JSON không hợp lệ.', reset: 'Xoá toàn bộ tiến độ', confirm_reset: 'Xoá hết tiến độ, quiz, thẻ và sổ bài học trên thiết bị này?', reset_done: 'Đã xoá.',
      theme_system: 'Giao diện: theo hệ thống', theme_light: 'Giao diện: sáng', theme_dark: 'Giao diện: tối',
      never: 'chưa có', today: 'hôm nay', in_days: 'sau {n} ngày', in_hours: 'sau {n} giờ', in_min: 'sau {n} phút',
    },
    en: {
      nav_home: 'Roadmap', nav_glossary: 'Glossary', nav_review: 'Review', nav_journal: 'Journal', nav_library: 'Library', nav_labs: 'Labs', nav_about: 'About',
      search: 'Search', search_ph: 'Search lessons, terms, formulas…', search_none: 'No results. Try another word or Vietnamese.',
      search_keys: '↑↓ select · Enter open · Esc close', k_lesson: 'Lesson', k_term: 'Term',
      progress: 'Progress', lessons_done: '{n}/{m} lessons', module: 'Phase', minutes: '{n} min', lesson: 'Lesson',
      on_page: 'On this page', terms_here: 'Terms in this lesson', hint_title: 'Tip',
      hint_body: '<b>Right-click</b> a word or formula to see an explanation. Select a phrase and press <b>Explain</b>. <b>Shift + right-click</b> opens the browser menu.',
      mark_done: 'Mark as learned', marked_done: 'Learned', unmark: 'Unmark', prev: 'Previous', next: 'Next',
      added_cards: 'Added {n} review cards.', done_toast: 'Marked as learned.',
      explain: 'Explain', explain_q: 'Explain “{q}”', explain_formula: 'Explain formula', copy_tex: 'Copy LaTeX',
      search_course: 'Search “{q}” in the course', wiki_vi: 'Vietnamese Wikipedia', wiki_en: 'English Wikipedia', scholar: 'Google Scholar', google: 'Search Google',
      copy_prompt: 'Copy a question for an AI assistant', add_card: 'Add to review cards', ctx_foot: 'Shift + right-click: browser menu',
      copied: 'Copied.', copy_fail: 'Could not copy. Select the text and copy it manually.', copy: 'Copy',
      card_added: 'Added to review cards.', card_exists: 'This card is already in your deck.',
      term_kicker: 'Term', formula_kicker: 'Formula', unknown_kicker: 'Not in the glossary yet',
      related: 'Related', in_lessons: 'Appears in', read_more: 'Further reading', symbols: 'Symbol by symbol', formula_entry: 'Formula explained',
      not_found_title: '“{q}” is not in the glossary yet', not_found_body: 'You can still look it up below, or copy a question to ask an AI assistant in your daily-lesson chat.',
      course_hits: 'In the course', open_glossary: 'Open in Glossary', no_symbols: 'No known symbols found.',
      prompt: 'Explain "{q}" in detail for someone training to become a WorldQuant BRAIN Research Consultant: (1) definition and core idea, (2) intuition with a numeric example, (3) the formula with every symbol explained, (4) short Python code, (5) how it is used when writing and evaluating alphas on BRAIN, (6) common mistakes.',
      prompt_ctx: 'Context I am reading: "{c}"',
      callout_tip: 'Tip', callout_warn: 'Verify', callout_brain: 'On BRAIN', callout_note: 'Note', callout_source: 'Source',
      quiz_score: '{a}/{b} correct', quiz_retry: 'Try again', quiz_best: 'Best: {a}/{b}', right: 'Correct.', wrong: 'Not quite.',
      home_eyebrow: 'WorldQuant BRAIN · Python · Math · ML', home_title: 'Machine learning and alpha research, one step at a time',
      home_lead: 'Eight phases from Python and statistics to writing, evaluating and combining alphas. Every lesson follows one frame: core idea, intuition, math, Python, BRAIN connection, pitfalls, quiz.',
      continue: 'Continue', start: 'Start learning', review_today: 'Review today', cards_due: 'cards due', review_now: 'Review now', no_due: 'Nothing due',
      journal_latest: 'Journal', journal_empty_cta: 'Paste today\'s lesson', open: 'Open',
      roadmap: 'The 8-phase roadmap', roadmap_lead: 'Matches the roadmap in your daily-lesson chat. Each bar is a lesson: teal is learned, red is up next.',
      show_lessons: 'Show {n} lessons', how_title: 'Using the site with the daily lessons',
      how1: '<b>Get the new lesson</b>Send “Bài học hôm nay” in the daily-lesson chat each day.',
      how2: '<b>Paste it into the Journal</b>The site detects terms and suggests related course lessons.',
      how3: '<b>Stuck on something?</b>Right-click a word or formula, or select it and press Explain.',
      how4: '<b>Review 10 minutes a day</b>Finishing a lesson adds its terms to the spaced-review deck.',
      stats_title: 'Your numbers', st_lessons: 'Lessons learned', st_quiz: 'Avg quiz score', st_cards: 'Cards mastered', st_days: 'Study days (30d)',
      glossary_title: 'Glossary', glossary_lead: 'Every concept, formula and operator used in the course. Open an entry for the full explanation.',
      filter_ph: 'Filter terms…', all: 'All', n_terms: '{n} entries',
      cat_python: 'Python', cat_math: 'Math', cat_stats: 'Statistics', cat_ml: 'Machine learning', cat_ts: 'Time series', cat_fin: 'Finance & data', cat_brain: 'BRAIN', cat_eval: 'Evaluation & portfolio', cat_formula: 'Formulas',
      review_title: 'Spaced review', review_lead: 'Repeat at growing intervals (1, 2, 4, 8, 16… days). Recall before you flip, then grade yourself.',
      show_answer: 'Flip card', g0: 'Forgot', g1: 'Hard', g2: 'Good', g3: 'Easy', g0s: '10 min', g1s: 'sooner', g2s: 'spaced', g3s: 'spaced more',
      review_done: 'Done for today.', review_next: 'Next card due: {d}.', review_empty: 'Your deck is empty.',
      review_empty_body: 'Cards are added when you mark a lesson as learned, or choose “Add to review cards” from the right-click menu.',
      seed_cards: 'Add 12 foundation terms', deck: 'Deck ({n})', due_in: 'due {d}', due_now: 'due', remove: 'Remove', left: '{n} left',
      full_explain: 'Full explanation',
      journal_title: 'Daily lesson journal', journal_lead: 'Paste each day\'s lesson here. Formulas, code and terms render as in the course, and right-click works.',
      new_entry: 'New entry', paste_ph: 'Paste today\'s lesson (Markdown; $…$, \\(…\\) and \\[…\\] math all work)…', date: 'Date', day_no: 'Day #', save: 'Save', cancel: 'Cancel',
      edit: 'Edit', del: 'Delete', confirm_del: 'Delete this entry?', yes_del: 'Delete', saved: 'Saved.', detected_terms: 'Detected terms', related_lessons: 'Related course lessons',
      example: 'Example', example_note: 'A sample entry showing how the journal works. Your first pasted lesson replaces it in the list.',
      chat_link: 'Daily-lesson chat link', chat_link_ph: 'https://… (optional)', open_chat: 'Open the lesson chat', export: 'Export data', import: 'Import data',
      library_title: 'Source library', library_lead: 'Books, courses, docs and papers the course draws on. Every link was checked on 22 Dec 2026.',
      checked: 'checked 2026-12-22', all_modules: 'All phases', lang_any: 'Any language',
      kind_book: 'Book', kind_course: 'Course', kind_docs: 'Docs', kind_code: 'Code', kind_paper: 'Paper', kind_article: 'Article', kind_official: 'Official', kind_wiki: 'Wiki',
      labs_title: 'Interactive labs', labs_lead: 'Drag the sliders to watch each idea work. Data is simulated, not market data.',
      used_in: 'Used in', rerun: 'New sample',
      about_title: 'About & data',
      sync_cloud: 'Syncing with your account (all devices)', sync_syncing: 'Syncing…', sync_local: 'Saved in this browser', sync_offline: 'Storage not reachable yet; saving on this device', sync_error: 'Could not save to your account',
      data_title: 'Your study data', export_hint: 'Copy this JSON to back up or move to another device.', import_hint: 'Paste exported JSON and press Import. Data is merged; newer entries win.',
      imported: 'Data imported.', import_bad: 'That JSON is not valid.', reset: 'Erase all progress', confirm_reset: 'Erase progress, quizzes, cards and journal on this device?', reset_done: 'Erased.',
      theme_system: 'Theme: system', theme_light: 'Theme: light', theme_dark: 'Theme: dark',
      never: 'never', today: 'today', in_days: 'in {n} days', in_hours: 'in {n} h', in_min: 'in {n} min',
    },
  };

  // ---------- state & storage ----------
  const LS_STATE = 'alpha-atlas:state:v1';
  const LS_JOURNAL = 'alpha-atlas:journal:v1';
  const blankState = () => ({ v: 1, updatedAt: 0, prefs: { lang: null, theme: 'system', chatUrl: '' }, prefsT: 0, progress: {}, quiz: {}, srs: {}, cards: {}, days: {}, last: null });
  const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };
  let S = { ...blankState(), ...(parse(lsGet(LS_STATE)) || {}) };
  let J = parse(lsGet(LS_JOURNAL)) || {};
  let lang = S.prefs.lang || 'vi';
  const t = (k, vars) => {
    let s = T[lang][k] ?? T.vi[k] ?? k;
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.split(`{${a}}`).join(b);
    return s;
  };

  function mergeMap(a = {}, b = {}) {
    const out = { ...a };
    for (const [k, v] of Object.entries(b)) if (!out[k] || (v && (v.t || 0) > (out[k].t || 0))) out[k] = v;
    return out;
  }
  function mergeState(local, remote) {
    const m = { ...blankState(), ...local };
    for (const key of ['progress', 'quiz', 'srs', 'cards', 'days']) m[key] = mergeMap(local[key], remote[key]);
    if ((remote.prefsT || 0) > (local.prefsT || 0)) { m.prefs = { ...local.prefs, ...remote.prefs }; m.prefsT = remote.prefsT; }
    if (remote.last && (!local.last || remote.last.t > local.last.t)) m.last = remote.last;
    m.updatedAt = Math.max(local.updatedAt || 0, remote.updatedAt || 0);
    return m;
  }
  function persist() {
    S.updatedAt = now();
    lsSet(LS_STATE, JSON.stringify(S));
    Sync.queueState();
  }
  function persistJournal(entry) {
    J[entry.id] = entry;
    lsSet(LS_JOURNAL, JSON.stringify(J));
    Sync.pushJournal(entry);
  }
  function markDay() { const d = localDay(); S.days[d] = { n: ((S.days[d] && S.days[d].n) || 0) + 1, t: now() }; }

  // Optional cloud sync: when a host adapter (window.AtlasHost) provides per-user storage refs, state and journal
  // are mirrored there. Without one, everything stays in localStorage.
  const Sync = {
    state: 'local', ref: null, jcol: null, ready: false, pending: false, chain: Promise.resolve(), jchain: {},
    set(st) { this.state = st; const d = $('#syncDot'); if (d) { d.dataset.state = st; d.title = t(`sync_${st}`); d.setAttribute('aria-label', t(`sync_${st}`)); } },
    async init() {
      this.set('local');
      const host = window.AtlasHost;
      if (!host || typeof host.connect !== 'function') return;
      let refs = null;
      try { refs = await host.connect(); } catch { return; }
      if (!refs || !refs.state || !refs.journal) return;
      this.set('syncing');
      const timer = setTimeout(() => { if (!this.ready) this.set('offline'); }, 10000);
      try {
        this.ref = refs.state;
        this.jcol = refs.journal;
        const snap = await this.ref.get();
        const before = JSON.stringify(S);
        if (snap.exists) S = mergeState(S, snap.data());
        const js = await this.jcol.get();
        let jChanged = false;
        for (const d of js.docs) {
          const e = d.data();
          if (e && (!J[d.id] || (e.t || 0) > (J[d.id].t || 0))) { J[d.id] = e; jChanged = true; }
        }
        clearTimeout(timer);
        this.ready = true;
        this.set('cloud');
        lsSet(LS_STATE, JSON.stringify(S));
        lsSet(LS_JOURNAL, JSON.stringify(J));
        const remoteTime = snap.exists ? (snap.data().updatedAt || 0) : 0;
        if (!snap.metadata.fromCache && (this.pending || (S.updatedAt || 0) > remoteTime)) this.pushState();
        if (!js.metadata.fromCache) {
          const remoteIds = new Set(js.docs.map((d) => d.id));
          for (const e of Object.values(J)) if (!remoteIds.has(e.id)) this.pushJournal(e);
        }
        if (before !== JSON.stringify(S) || jChanged) { lang = S.prefs.lang || lang; applyTheme(); renderChrome(); route(true); }
      } catch (e) {
        clearTimeout(timer);
        this.set(e && e.code === 'quota_exceeded' ? 'error' : 'offline');
      }
    },
    queueState: debounce(() => Sync.pushState(), 1500),
    pushState() {
      if (!this.ref) return;
      if (!this.ready) { this.pending = true; return; }
      this.pending = false;
      const body = JSON.parse(JSON.stringify(S));
      this.chain = this.chain.then(() => this.ref.set(body)).then(() => this.set('cloud')).catch((e) => this.set(e && e.code === 'quota_exceeded' ? 'error' : 'offline'));
    },
    pushJournal(entry) {
      if (!this.jcol || !this.ready) return;
      const prev = this.jchain[entry.id] || Promise.resolve();
      this.jchain[entry.id] = prev.then(() => this.jcol.doc(entry.id).set(JSON.parse(JSON.stringify(entry)))).catch(() => this.set('offline'));
    },
  };

  // ---------- content indexes ----------
  const G = A.glossary;
  const LESSONS = A.lessons;
  const MODS = A.modules;
  const lessonById = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
  const modById = Object.fromEntries(MODS.map((m) => [m.id, m]));
  const lessonsOf = (mid) => LESSONS.filter((l) => l.module === mid);
  const lessonNo = (l) => `${modById[l.module].num}.${l.order}`;
  const L = (o) => (o && (o[lang] || o.vi)) || {};

  const aliasMap = new Map();
  const foldMap = new Map();
  for (const g of Object.values(G)) {
    if (g.cat === 'formula') continue;
    const names = [g.id.replace(/-/g, ' '), g.vi.title, g.en.title, ...g.aliases];
    for (const raw of names) {
      const a = nfc(raw).trim();
      if (a.length < 2) continue;
      if (!aliasMap.has(a)) aliasMap.set(a, g.id);
      const f = fold(a);
      if (!foldMap.has(f)) foldMap.set(f, g.id);
    }
  }
  const codeMap = new Map();
  for (const g of Object.values(G)) for (const c of g.codes || []) if (!codeMap.has(c.toLowerCase())) codeMap.set(c.toLowerCase(), g.id);
  const aliasRe = new RegExp(`(?<![\\p{L}\\p{N}_])(${[...aliasMap.keys()].sort((a, b) => b.length - a.length).map(escRe).join('|')})(?![\\p{L}\\p{N}_])`, 'giu');
  const matchTerms = (text) => [...String(text).normalize('NFC').matchAll(aliasRe)].map((m) => ({ id: aliasMap.get(m[1].toLowerCase()), index: m.index, text: m[0] })).filter((x) => x.id);

  function lookup(text) {
    let k = nfc(text).replace(/\s+/g, ' ').trim().replace(/^[^\p{L}\p{N}_]+|[^\p{L}\p{N}_]+$/gu, '');
    if (!k) return null;
    if (aliasMap.has(k)) return G[aliasMap.get(k)];
    if (codeMap.has(k)) return G[codeMap.get(k)];
    const f = fold(k);
    if (foldMap.has(f)) return G[foldMap.get(f)];
    if (k.endsWith('s') && aliasMap.has(k.slice(0, -1))) return G[aliasMap.get(k.slice(0, -1))];
    const hits = matchTerms(k).sort((a, b) => b.text.length - a.text.length);
    return hits.length ? G[hits[0].id] : null;
  }

  // ---------- markdown + math rendering ----------
  const MACROS = A.config.macros || {};
  function tex2html(tex, display) {
    try { return katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: 'ignore', macros: { ...MACROS } }); } catch { return `<code class="tex-error">${esc(tex)}</code>`; }
  }
  function mathHtml(raw, display) {
    let tex = raw;
    let fid = '';
    const m = /^\s*\[\[(f-[a-z0-9-]+)\]\]/.exec(tex);
    if (m) { fid = m[1]; tex = tex.slice(m[0].length); }
    tex = tex.trim();
    const tag = display ? 'div' : 'span';
    return `<${tag} class="math ${display ? 'math-block' : 'math-inline'}" data-tex="${esc(tex)}"${fid ? ` data-fid="${fid}"` : ''}>${tex2html(tex, display)}</${tag}>`;
  }
  function inlineDollar(src) {
    if (src[0] !== '$' || src[1] === '$' || !src[1] || /\s/.test(src[1])) return null;
    let j = 1;
    while (j < src.length) {
      const c = src[j];
      if (c === '\\') { j += 2; continue; }
      if (c === '\n' && src[j + 1] === '\n') return null;
      if (c === '$') {
        if (/\s/.test(src[j - 1]) || /\d/.test(src[j + 1] || '')) return null;
        return { raw: src.slice(0, j + 1), tex: src.slice(1, j) };
      }
      j++;
    }
    return null;
  }
  const mathBlockExt = {
    name: 'mathBlock', level: 'block',
    start(src) { const m = /(^|\n)[ \t]*(\$\$|\\\[)/.exec(src); return m ? m.index + m[1].length : undefined; },
    tokenizer(src) {
      const m = /^[ \t]*\$\$([\s\S]+?)\$\$[ \t]*(?:\n|$)/.exec(src) || /^[ \t]*\\\[([\s\S]+?)\\\][ \t]*(?:\n|$)/.exec(src);
      if (m) return { type: 'mathBlock', raw: m[0], text: m[1] };
      return undefined;
    },
    renderer(tok) { return mathHtml(tok.text, true); },
  };
  const mathInlineExt = {
    name: 'mathInline', level: 'inline',
    start(src) { const i = src.search(/\$|\\\(|\\\[/); return i < 0 ? undefined : i; },
    tokenizer(src) {
      let m = /^\$\$([\s\S]+?)\$\$/.exec(src);
      if (m) return { type: 'mathInline', raw: m[0], text: m[1], display: true };
      m = /^\\\(([\s\S]+?)\\\)/.exec(src);
      if (m) return { type: 'mathInline', raw: m[0], text: m[1], display: false };
      m = /^\\\[([\s\S]+?)\\\]/.exec(src);
      if (m) return { type: 'mathInline', raw: m[0], text: m[1], display: true };
      const r = inlineDollar(src);
      if (r) return { type: 'mathInline', raw: r.raw, text: r.tex, display: false };
      return undefined;
    },
    renderer(tok) { return mathHtml(tok.text, tok.display); },
  };

  // BRAIN fast-expression highlighter (operators, data fields, numbers).
  function hlBrain(code) {
    const out = [];
    const re = /(#[^\n]*|\/\/[^\n]*)|(\d+\.?\d*(?:e[-+]?\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([\s\S])/g;
    let m;
    while ((m = re.exec(code))) {
      if (m[1]) out.push(`<span class="b-com">${esc(m[1])}</span>`);
      else if (m[2]) out.push(`<span class="b-num">${esc(m[2])}</span>`);
      else if (m[3]) {
        const isFn = /^\s*\(/.test(code.slice(re.lastIndex));
        out.push(`<span class="${isFn ? 'b-fn' : 'b-field'}">${esc(m[3])}</span>`);
      } else if (m[4]) out.push(m[4]);
      else out.push(/[+\-*/<>=!?:^&|]/.test(m[5]) ? `<span class="b-op">${esc(m[5])}</span>` : esc(m[5]));
    }
    return out.join('');
  }
  const LANG_LABEL = { python: 'Python', brain: 'BRAIN · Fast Expression', bash: 'Terminal', text: 'Text', sql: 'SQL', json: 'JSON' };

  function makeMarked(trusted) {
    const md = new marked.Marked({ gfm: true, breaks: false });
    let seen = new Map();
    const slug = (s) => {
      const base = fold(s).replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'section';
      const n = (seen.get(base) || 0) + 1;
      seen.set(base, n);
      return `h-${base}${n > 1 ? `-${n}` : ''}`;
    };
    const quiz = (src) => {
      const qs = src.split(/\n\s*\n/).map((q) => q.trim()).filter(Boolean);
      const body = qs.map((q, qi) => {
        let text = '';
        const opts = [];
        const exp = [];
        for (const line of q.split('\n')) {
          if (line.startsWith('? ')) text = line.slice(2);
          else if (line.startsWith('+ ')) opts.push({ ok: true, md: line.slice(2) });
          else if (line.startsWith('- ')) opts.push({ ok: false, md: line.slice(2) });
          else if (line.startsWith('> ')) exp.push(line.slice(2));
          else if (!opts.length) text += ` ${line}`;
        }
        shuffle(opts);
        return `<div class="q" data-q="${qi}"><p class="q-text"><span class="q-num">${qi + 1}/${qs.length}</span>${md.parseInline(text)}</p><div class="opts">${
          opts.map((o, oi) => `<button type="button" class="opt" data-ok="${o.ok ? 1 : 0}"><span class="key">${'ABCDEF'[oi]}</span><span>${md.parseInline(o.md)}</span></button>`).join('')
        }</div><div class="q-exp" hidden>${md.parseInline(exp.join(' '))}</div></div>`;
      }).join('');
      return `<div class="quiz" data-total="${qs.length}">${body}<div class="quiz-foot"><span class="quiz-score" aria-live="polite"></span><button type="button" class="btn small quiz-retry" hidden>${esc(t('quiz_retry'))}</button></div></div>`;
    };
    md.use({
      extensions: [mathBlockExt, mathInlineExt],
      renderer: {
        code(tok) {
          const lng = String(tok.lang || '').trim().split(/\s+/)[0].toLowerCase();
          const text = tok.text || '';
          if (lng === 'quiz') return quiz(text);
          if (lng === 'lab') return `<div class="lab" data-lab="${esc(text.trim())}"></div>`;
          let body;
          if (lng === 'brain') body = hlBrain(text);
          else if (lng && window.hljs && hljs.getLanguage(lng)) body = hljs.highlight(text, { language: lng, ignoreIllegals: true }).value;
          else body = esc(text);
          return `<figure class="code" data-lang="${esc(lng || 'text')}"><figcaption><span>${esc(LANG_LABEL[lng] || lng || 'text')}</span><button type="button" class="copy" data-copy>${esc(t('copy'))}</button></figcaption><pre><code>${body}</code></pre></figure>\n`;
        },
        blockquote(tok) {
          const body = this.parser.parse(tok.tokens);
          const m = /^<p>\[!(tip|warn|brain|note|source)\][ \t]*\n?/.exec(body);
          if (m) return `<aside class="callout callout-${m[1]}"><div class="callout-label">${esc(t(`callout_${m[1]}`))}</div>${body.replace(m[0], '<p>').replace(/<p><\/p>/, '')}</aside>\n`;
          return `<blockquote>${body}</blockquote>\n`;
        },
        link(tok) {
          const text = this.parser.parseInline(tok.tokens);
          const href = String(tok.href || '');
          if (href.startsWith('#term-')) return `<a href="${esc(href)}" class="term-link" data-term="${esc(href.slice(6))}">${text}</a>`;
          if (href.startsWith('#')) return `<a href="${esc(href)}">${text}</a>`;
          if (/^https?:\/\//i.test(href)) return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${text}<span aria-hidden="true"> ↗</span></a>`;
          return text;
        },
        heading(tok) {
          const text = this.parser.parseInline(tok.tokens);
          return `<h${tok.depth} id="${slug(tok.text)}">${text}</h${tok.depth}>\n`;
        },
        html(tok) { return trusted ? tok.text : esc(tok.text); },
        image(tok) { return trusted ? false : esc(tok.text || ''); },
      },
    });
    return {
      render(src) {
        seen = new Map();
        return md.parse(String(src || '')).replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>');
      },
      inline: (src) => md.parseInline(String(src || '')),
    };
  }
  const MD = makeMarked(true);
  const MDU = makeMarked(false);

  // Highlight glossary terms inside rendered prose (first occurrence of each term).
  const SKIP_TAGS = new Set(['A', 'CODE', 'PRE', 'H1', 'H2', 'H3', 'H4', 'BUTTON', 'TEXTAREA', 'INPUT', 'LABEL', 'FIGCAPTION', 'KBD', 'SCRIPT', 'STYLE']);
  function autolink(root, linked = new Set()) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        for (let p = n.parentElement; p && p !== root; p = p.parentElement) {
          if (SKIP_TAGS.has(p.tagName) || p.classList.contains('math') || p.classList.contains('term') || p.classList.contains('lab') || p.classList.contains('no-link')) return NodeFilter.FILTER_REJECT;
        }
        return n.data.trim().length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const hits = matchTerms(node.data).filter((h) => !linked.has(h.id));
      if (!hits.length) continue;
      const frag = document.createDocumentFragment();
      let pos = 0;
      for (const h of hits) {
        if (linked.has(h.id) || h.index < pos) continue;
        linked.add(h.id);
        frag.append(node.data.slice(pos, h.index));
        const span = document.createElement('span');
        span.className = 'term';
        span.dataset.term = h.id;
        span.textContent = node.data.slice(h.index, h.index + h.text.length);
        frag.append(span);
        pos = h.index + h.text.length;
      }
      frag.append(node.data.slice(pos));
      node.replaceWith(frag);
    }
    return linked;
  }

  function hydrate(root, ctx = {}) {
    for (const quiz of $$('.quiz', root)) bindQuiz(quiz, ctx.lessonId);
    for (const el of $$('.lab', root)) mountLab(el);
    autolink(root);
  }

  function bindQuiz(quiz, lessonId) {
    const total = Number(quiz.dataset.total);
    let correct = 0;
    let answered = 0;
    const score = $('.quiz-score', quiz);
    const retry = $('.quiz-retry', quiz);
    const best = lessonId && S.quiz[lessonId];
    if (best) score.textContent = t('quiz_best', { a: best.best, b: best.total });
    quiz.addEventListener('click', (e) => {
      const opt = e.target.closest('.opt');
      if (opt && !opt.disabled) {
        const q = opt.closest('.q');
        const ok = opt.dataset.ok === '1';
        for (const o of $$('.opt', q)) { o.disabled = true; if (o.dataset.ok === '1') o.classList.add('right'); }
        if (!ok) opt.classList.add('wrong');
        const exp = $('.q-exp', q);
        exp.hidden = false;
        exp.classList.toggle('bad', !ok);
        exp.insertAdjacentHTML('afterbegin', `<b>${esc(ok ? t('right') : t('wrong'))}</b> `);
        answered += 1;
        if (ok) correct += 1;
        if (answered === total) {
          score.textContent = t('quiz_score', { a: correct, b: total });
          retry.hidden = false;
          if (lessonId) {
            const prev = S.quiz[lessonId];
            S.quiz[lessonId] = { last: correct, best: Math.max(correct, (prev && prev.best) || 0), total, t: now() };
            markDay();
            persist();
          }
        }
      }
      if (e.target.closest('.quiz-retry')) {
        for (const q of $$('.q', quiz)) {
          const opts = $('.opts', q);
          for (const o of shuffle($$('.opt', q))) { o.disabled = false; o.classList.remove('right', 'wrong'); opts.append(o); }
          $$('.opt .key', q).forEach((k, i) => { k.textContent = 'ABCDEF'[i]; });
          const exp = $('.q-exp', q);
          exp.hidden = true;
          const b = exp.querySelector('b');
          if (b) { b.nextSibling && b.nextSibling.nodeType === 3 && (b.nextSibling.data = b.nextSibling.data.replace(/^ /, '')); b.remove(); }
        }
        correct = 0; answered = 0; retry.hidden = true; score.textContent = '';
      }
    });
  }

  // ---------- chrome: nav, sidebar ----------
  const NAV = ['home', 'glossary', 'review', 'journal', 'labs', 'library', 'about'];
  let currentRoute = 'home';
  function dueCount() { return Object.entries(S.srs).filter(([id, c]) => !c.deleted && c.due <= now() && cardExists(id)).length; }
  function navLinks() {
    const due = dueCount();
    return NAV.map((r) => `<a href="#${r}"${currentRoute === r ? ' aria-current="page"' : ''}>${esc(t(`nav_${r}`))}${r === 'review' && due ? `<span class="badge">${due}</span>` : ''}</a>`).join('');
  }
  function renderChrome() {
    document.documentElement.lang = lang;
    $('#topnav').innerHTML = navLinks();
    $('#searchLabel').textContent = t('search');
    $('#searchInput').placeholder = t('search_ph');
    $('#langVi').setAttribute('aria-pressed', String(lang === 'vi'));
    $('#langEn').setAttribute('aria-pressed', String(lang === 'en'));
    renderSidebar();
    Sync.set(Sync.state);
    renderThemeBtn();
  }
  function renderSidebar() {
    const done = LESSONS.filter((l) => S.progress[l.id] && S.progress[l.id].done).length;
    const curLesson = lessonById[currentRoute];
    const openMod = curLesson ? curLesson.module : (nextLesson() || LESSONS[0]).module;
    const mods = MODS.map((m) => {
      const ls = lessonsOf(m.id);
      const d = ls.filter((l) => S.progress[l.id] && S.progress[l.id].done).length;
      const items = ls.map((l) => `<li><a href="#${l.id}"${currentRoute === l.id ? ' aria-current="page"' : ''}><span class="tick${S.progress[l.id] && S.progress[l.id].done ? ' done' : ''}"></span><span class="lnum">${lessonNo(l)}</span><span>${esc(L(l).title)}</span></a></li>`).join('');
      const isOpen = m.id === openMod;
      return `<div class="mod"><button type="button" class="mod-head" aria-expanded="${isOpen}" data-mod="${m.id}"><span class="mod-num">${String(m.num).padStart(2, '0')}</span><span class="mod-title">${esc(L(m).title)}</span><span class="mod-count">${d}/${ls.length}</span></button><ol${isOpen ? '' : ' hidden'}>${items}</ol></div>`;
    }).join('');
    $('#sidebar').innerHTML = `<nav class="side-nav" aria-label="Main">${navLinks()}</nav><div class="side-progress"><div class="label">${esc(t('progress'))} · ${esc(t('lessons_done', { n: done, m: LESSONS.length }))}</div><div class="meter"><span style="width:${(100 * done) / LESSONS.length}%"></span></div></div>${mods}`;
  }
  $('#sidebar').addEventListener('click', (e) => {
    const head = e.target.closest('.mod-head');
    if (head) {
      const ol = head.nextElementSibling;
      ol.hidden = !ol.hidden;
      head.setAttribute('aria-expanded', String(!ol.hidden));
    }
    if (e.target.closest('a')) closeSidebar();
  });
  function closeSidebar() { document.body.classList.remove('side-open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); syncScrim(); }
  $('#menuBtn').addEventListener('click', () => {
    const open = !document.body.classList.contains('side-open');
    document.body.classList.toggle('side-open', open);
    $('#menuBtn').setAttribute('aria-expanded', String(open));
    syncScrim();
  });

  // ---------- theme & language ----------
  const hostTheme = document.documentElement.getAttribute('data-theme');
  const THEME_ICON = {
    system: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/></svg>',
  };
  function applyTheme() {
    const p = S.prefs.theme || 'system';
    if (p === 'system') { if (hostTheme) document.documentElement.setAttribute('data-theme', hostTheme); else document.documentElement.removeAttribute('data-theme'); }
    else document.documentElement.setAttribute('data-theme', p);
    redrawLabs();
  }
  function renderThemeBtn() {
    const p = S.prefs.theme || 'system';
    const b = $('#themeBtn');
    b.innerHTML = THEME_ICON[p];
    b.title = t(`theme_${p}`);
    b.setAttribute('aria-label', t(`theme_${p}`));
  }
  $('#themeBtn').addEventListener('click', () => {
    const order = ['system', 'light', 'dark'];
    S.prefs.theme = order[(order.indexOf(S.prefs.theme || 'system') + 1) % 3];
    S.prefsT = now();
    persist(); applyTheme(); renderThemeBtn();
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => redrawLabs());
  for (const b of $$('.lang-toggle button')) {
    b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return;
      const ratio = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      lang = b.dataset.lang;
      S.prefs.lang = lang; S.prefsT = now();
      persist(); searchIndex = null; renderChrome(); route(true);
      requestAnimationFrame(() => window.scrollTo(0, ratio * (document.documentElement.scrollHeight - window.innerHeight)));
    });
  }

  // ---------- router ----------
  function route(keepScroll) {
    const id = decodeURIComponent(location.hash.slice(1)) || 'home';
    closeMenu(); hidePill(); hideTip();
    const lesson = lessonById[id];
    const prevRoute = currentRoute;
    if (lesson) { currentRoute = id; renderLesson(lesson); }
    else if (id.startsWith('term-') && G[id.slice(5)]) { currentRoute = 'glossary'; renderGlossary(); openDrawer({ type: 'term', id: id.slice(5) }, true); }
    else {
      currentRoute = NAV.includes(id) ? id : 'home';
      ({ home: renderHome, glossary: renderGlossary, review: renderReview, journal: renderJournal, labs: renderLabs, library: renderLibrary, about: renderAbout })[currentRoute]();
    }
    $('#topnav').innerHTML = navLinks();
    renderSidebar();
    if (!keepScroll && prevRoute !== currentRoute) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', () => route(false));
  const setRail = (html) => { $('#rail').innerHTML = html; };
  const hintBox = () => `<div class="rail-block"><div class="label">${esc(t('hint_title'))}</div><p class="hint-box">${t('hint_body')}</p></div>`;
  function nextLesson() { return LESSONS.find((l) => !(S.progress[l.id] && S.progress[l.id].done)) || null; }

  // ---------- lesson view ----------
  let tocObserver = null;
  function renderLesson(l) {
    const m = modById[l.module];
    const lx = L(l);
    const other = lang === 'vi' ? l.en : l.vi;
    const idx = LESSONS.indexOf(l);
    const prev = LESSONS[idx - 1];
    const next = LESSONS[idx + 1];
    const done = S.progress[l.id] && S.progress[l.id].done;
    main.innerHTML = `<article class="sheet lesson">
      <div class="lesson-head"><a class="chip" href="#home">${esc(t('module'))} ${String(m.num).padStart(2, '0')} · ${esc(L(m).title)}</a><span>${esc(t('lesson'))} ${lessonNo(l)}</span><span>${esc(t('minutes', { n: l.minutes }))}</span></div>
      <h1>${MD.inline(lx.title)}</h1>
      <p class="lead">${MD.inline(lx.summary)}</p>
      <p class="alt-title"><b>${lang === 'vi' ? 'EN' : 'VI'}</b>${esc(other.title)}</p>
      <div class="prose" id="prose">${MD.render(lx.md)}</div>
      <footer class="lesson-foot">
        <div class="done-row"><button type="button" class="btn ${done ? '' : 'primary'}" id="doneBtn">${done ? `✓ ${esc(t('marked_done'))} · ${esc(t('unmark'))}` : esc(t('mark_done'))}</button><span class="muted" id="quizBest"></span></div>
        <nav class="pager">${prev ? `<a class="prev" href="#${prev.id}"><small>← ${esc(t('prev'))} · ${lessonNo(prev)}</small>${esc(L(prev).title)}</a>` : '<span></span>'}${next ? `<a class="next" href="#${next.id}"><small>${esc(t('next'))} · ${lessonNo(next)} →</small>${esc(L(next).title)}</a>` : ''}</nav>
      </footer></article>`;
    const prose = $('#prose');
    hydrate(prose, { lessonId: l.id });
    const q = S.quiz[l.id];
    if (q) $('#quizBest').textContent = t('quiz_best', { a: q.best, b: q.total });
    $('#doneBtn').addEventListener('click', () => toggleDone(l));
    S.last = { id: l.id, t: now() };
    lsSet(LS_STATE, JSON.stringify(S));
    const heads = $$('h2', prose);
    const terms = l.terms.filter((id) => G[id]);
    setRail(`${heads.length ? `<div class="rail-block"><h4 class="label">${esc(t('on_page'))}</h4><ul class="toc">${heads.map((h) => `<li><a href="#${l.id}" data-target="${h.id}">${esc(h.textContent)}</a></li>`).join('')}</ul></div>` : ''}
      ${terms.length ? `<div class="rail-block"><h4 class="label">${esc(t('terms_here'))}</h4><div class="chips">${terms.map((id) => `<button type="button" class="chip" data-term="${id}">${esc(L(G[id]).title)}</button>`).join('')}</div></div>` : ''}${hintBox()}`);
    if (tocObserver) tocObserver.disconnect();
    if ('IntersectionObserver' in window && heads.length) {
      tocObserver = new IntersectionObserver((entries) => {
        for (const en of entries) if (en.isIntersecting) for (const a of $$('.toc a')) a.classList.toggle('active', a.dataset.target === en.target.id);
      }, { rootMargin: '-20% 0px -70% 0px' });
      heads.forEach((h) => tocObserver.observe(h));
    }
  }
  $('#rail').addEventListener('click', (e) => {
    const a = e.target.closest('.toc a');
    if (a) { e.preventDefault(); const el = document.getElementById(a.dataset.target); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  function toggleDone(l) {
    const done = S.progress[l.id] && S.progress[l.id].done;
    if (done) { S.progress[l.id] = { done: 0, t: now() }; }
    else {
      S.progress[l.id] = { done: now(), t: now() };
      let n = 0;
      for (const id of l.terms) if (G[id] && addCard(id)) n += 1;
      markDay();
      toast(n ? t('added_cards', { n }) : t('done_toast'));
    }
    persist();
    route(true);
  }

  // ---------- home ----------
  function renderHome() {
    const nl = nextLesson();
    const last = S.last && lessonById[S.last.id];
    const cont = last && !(S.progress[last.id] && S.progress[last.id].done) ? last : nl;
    const due = dueCount();
    const entries = journalList();
    const latest = entries[0];
    const done = LESSONS.filter((l) => S.progress[l.id] && S.progress[l.id].done).length;
    const quizzes = Object.values(S.quiz).filter((q) => q.total);
    const avg = quizzes.length ? Math.round((100 * quizzes.reduce((s, q) => s + q.best / q.total, 0)) / quizzes.length) : null;
    const mastered = Object.entries(S.srs).filter(([id, c]) => !c.deleted && c.box >= 4 && cardExists(id)).length;
    const since = localDay(new Date(now() - 29 * DAY));
    const days = Object.keys(S.days).filter((d) => d >= since).length;
    const modCards = MODS.map((m) => {
      const ls = lessonsOf(m.id);
      const d = ls.filter((l) => S.progress[l.id] && S.progress[l.id].done).length;
      return `<article class="modcard"><div class="phase">${esc(t('module'))} ${String(m.num).padStart(2, '0')} · ${d}/${ls.length}</div><h3>${esc(L(m).title)}</h3><p>${esc(L(m).summary)}</p>
        <div class="wbars" aria-hidden="true">${ls.map((l) => `<i class="${S.progress[l.id] && S.progress[l.id].done ? 'done' : (nl && nl.id === l.id ? 'next' : '')}"></i>`).join('')}</div>
        <details><summary>${esc(t('show_lessons', { n: ls.length }))} ▾</summary><ol>${ls.map((l) => `<li><a href="#${l.id}">${esc(L(l).title)}</a></li>`).join('')}</ol></details></article>`;
    }).join('');
    main.innerHTML = `<section class="home-hero"><div><div class="eyebrow">${esc(t('home_eyebrow'))}</div><h1>${esc(t('home_title'))}</h1><p class="lead">${esc(t('home_lead'))}</p></div>
      <div class="today">
        <article class="card accent"><div class="label">${esc(cont ? (done ? t('continue') : t('start')) : t('continue'))}</div>${cont ? `<h3>${lessonNo(cont)} · ${esc(L(cont).title)}</h3><p class="muted">${esc(L(modById[cont.module]).title)} · ${esc(t('minutes', { n: cont.minutes }))}</p><a class="btn primary" href="#${cont.id}">${esc(done ? t('continue') : t('start'))} →</a>` : `<h3>✓</h3>`}</article>
        <article class="card"><div class="label">${esc(t('review_today'))}</div><div class="big">${due}</div><p class="muted">${esc(due ? t('cards_due') : t('no_due'))}</p><a class="btn" href="#review">${esc(t('review_now'))}</a></article>
        <article class="card"><div class="label">${esc(t('journal_latest'))}</div>${latest ? `<h3>${esc(latest.title)}</h3><p class="muted">${esc(latest.date)}</p><a class="btn" href="#journal">${esc(t('open'))}</a>` : `<p class="muted">${esc(t('journal_lead'))}</p><a class="btn" href="#journal">${esc(t('journal_empty_cta'))}</a>`}</article>
      </div></section>
      <section class="section"><h2>${esc(t('roadmap'))}</h2><p class="lead">${esc(t('roadmap_lead'))}</p><div class="roadmap">${modCards}</div></section>
      <section class="section"><h2>${esc(t('how_title'))}</h2><div class="steps"><div class="step">${t('how1')}</div><div class="step">${t('how2')}</div><div class="step">${t('how3')}</div><div class="step">${t('how4')}</div></div></section>
      <section class="section"><h2>${esc(t('stats_title'))}</h2><div class="stats">
        <div class="stat"><div class="label">${esc(t('st_lessons'))}</div><div class="big">${done}/${LESSONS.length}</div></div>
        <div class="stat"><div class="label">${esc(t('st_quiz'))}</div><div class="big">${avg === null ? '—' : `${avg}%`}</div></div>
        <div class="stat"><div class="label">${esc(t('st_cards'))}</div><div class="big">${mastered}</div></div>
        <div class="stat"><div class="label">${esc(t('st_days'))}</div><div class="big">${days}</div></div></div></section>`;
    setRail('');
  }

  // ---------- glossary ----------
  let glFilter = { q: '', cat: 'all' };
  const CATS = ['stats', 'math', 'python', 'ml', 'ts', 'fin', 'brain', 'eval', 'formula'];
  function renderGlossary() {
    main.innerHTML = `<section class="wide"><div class="eyebrow">${esc(t('nav_glossary'))}</div><h1>${esc(t('glossary_title'))}</h1><p class="lead">${esc(t('glossary_lead'))}</p>
      <div class="toolbar"><input class="field" id="glq" type="search" placeholder="${esc(t('filter_ph'))}" value="${esc(glFilter.q)}"><span class="muted" id="glCount"></span></div>
      <div class="chips" id="glCats"><button type="button" class="chip" data-cat="all" aria-pressed="${glFilter.cat === 'all'}">${esc(t('all'))}</button>${CATS.map((c) => `<button type="button" class="chip" data-cat="${c}" aria-pressed="${glFilter.cat === c}">${esc(t(`cat_${c}`))}</button>`).join('')}</div>
      <div id="glBody"></div></section>`;
    const draw = () => {
      const q = fold(glFilter.q.trim());
      const items = Object.values(G).filter((g) => (glFilter.cat === 'all' || g.cat === glFilter.cat)
        && (!q || fold([g.vi.title, g.en.title, g.id, ...g.aliases, g.vi.short, g.en.short].join(' ')).includes(q)))
        .sort((a, b) => fold(L(a).title).localeCompare(fold(L(b).title)));
      $('#glCount').textContent = t('n_terms', { n: items.length });
      const groups = new Map();
      for (const g of items) { const k = fold(L(g).title)[0].toUpperCase(); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(g); }
      $('#glBody').innerHTML = [...groups].map(([k, gs]) => `<div class="gl-group"><h3>${esc(k)}</h3><div class="gl-list">${gs.map((g) => `<button type="button" class="gl-item" data-term="${g.id}"><span class="cat">${esc(t(`cat_${g.cat}`))}</span><span class="t">${esc(L(g).title)}</span><span class="o">${esc((lang === 'vi' ? g.en : g.vi).title)}</span><span class="s">${MD.inline(L(g).short)}</span></button>`).join('')}</div></div>`).join('');
    };
    draw();
    $('#glq').addEventListener('input', (e) => { glFilter.q = e.target.value; draw(); });
    $('#glCats').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      glFilter.cat = b.dataset.cat;
      for (const c of $$('#glCats .chip')) c.setAttribute('aria-pressed', String(c === b));
      draw();
    });
    setRail(hintBox());
  }

  // ---------- drawer: term / formula / unknown ----------
  const drawer = $('#drawer');
  let dstack = [];
  const isNarrow = () => window.matchMedia('(max-width: 900px)').matches;
  function syncScrim() { $('#scrim').hidden = !(document.body.classList.contains('side-open') || (!drawer.hidden && isNarrow())); }
  function openDrawer(view, replace) {
    if (replace) dstack = [view]; else dstack.push(view);
    if (dstack.length > 30) dstack.shift();
    drawer.hidden = false;
    renderDrawer();
    syncScrim();
  }
  function closeDrawer() { drawer.hidden = true; dstack = []; syncScrim(); }
  $('#drawerClose').addEventListener('click', closeDrawer);
  $('#drawerBack').addEventListener('click', () => { if (dstack.length > 1) { dstack.pop(); renderDrawer(); } else closeDrawer(); });
  $('#scrim').addEventListener('click', () => { closeDrawer(); closeSidebar(); });

  function extLinks(q, qEn) {
    const enc = encodeURIComponent;
    return [
      { label: t('wiki_vi'), url: `https://vi.wikipedia.org/w/index.php?search=${enc(q)}` },
      { label: t('wiki_en'), url: `https://en.wikipedia.org/w/index.php?search=${enc(qEn || q)}` },
      { label: t('scholar'), url: `https://scholar.google.com/scholar?q=${enc(qEn || q)}` },
      { label: t('google'), url: `https://www.google.com/search?q=${enc(`${qEn || q} quant finance`)}` },
    ];
  }
  function renderDrawer() {
    const v = dstack[dstack.length - 1];
    const body = $('#drawerBody');
    $('#drawerBack').style.visibility = dstack.length > 1 ? 'visible' : 'hidden';
    if (v.type === 'term') {
      const g = G[v.id];
      const gx = L(g);
      const other = lang === 'vi' ? g.en : g.vi;
      $('#drawerKicker').textContent = `${t('term_kicker')} · ${t(`cat_${g.cat}`)}`;
      const lessons = g.lessons.map((id) => lessonById[id]).filter(Boolean);
      body.innerHTML = `<h2 id="drawerTitle">${MD.inline(gx.title)}</h2><p class="alt"><b>${lang === 'vi' ? 'EN' : 'VI'}</b> · ${esc(other.title)}</p>
        <p class="short">${MD.inline(gx.short)}</p>
        ${g.tex ? `<div class="formula-big">${mathHtml(g.tex, true)}</div>` : ''}
        <div class="prose">${MD.render(gx.body)}</div>
        ${g.related.length ? `<div class="drawer-section"><div class="label">${esc(t('related'))}</div><div class="chips">${g.related.filter((r) => G[r]).map((r) => `<button type="button" class="chip" data-term="${r}">${esc(L(G[r]).title)}</button>`).join('')}</div></div>` : ''}
        ${lessons.length ? `<div class="drawer-section"><div class="label">${esc(t('in_lessons'))}</div><div class="chips">${lessons.map((l) => `<a class="chip" href="#${l.id}" data-close>${lessonNo(l)} · ${esc(L(l).title)}</a>`).join('')}</div></div>` : ''}
        <div class="drawer-section"><div class="label">${esc(t('read_more'))}</div><div class="chips">${[...g.links, ...extLinks(g.vi.title, g.en.title).slice(0, 2)].map((x) => `<a class="chip" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.label)} ↗</a>`).join('')}</div></div>
        <div class="drawer-section btn-row"><button type="button" class="btn small" data-act="card" data-id="${g.id}">＋ ${esc(t('add_card'))}</button><button type="button" class="btn small" data-act="prompt" data-q="${esc(gx.title)}">${esc(t('copy_prompt'))}</button><a class="btn small" href="#term-${g.id}" data-close>${esc(t('open_glossary'))}</a></div>`;
    } else if (v.type === 'formula') {
      const entry = v.fid && G[v.fid];
      $('#drawerKicker').textContent = t('formula_kicker');
      const syms = symbolsIn(v.tex);
      body.innerHTML = `<h2 id="drawerTitle">${esc(entry ? L(entry).title : t('explain_formula'))}</h2>
        <div class="formula-big">${mathHtml(v.tex, true)}</div>
        ${entry ? `<p class="short" style="margin-top:14px">${MD.inline(L(entry).short)}</p><div class="prose">${MD.render(L(entry).body)}</div>` : ''}
        <div class="drawer-section"><div class="label">${esc(t('symbols'))}</div>${syms.length ? `<table class="symtab"><tbody>${syms.map((s) => `<tr><td>${tex2html(s.sym, false)}</td><td>${esc(s[lang])}${s.term && G[s.term] ? ` · <a href="#term-${s.term}" class="term-link" data-term="${s.term}">${esc(t('full_explain'))}</a>` : ''}</td></tr>`).join('')}</tbody></table>` : `<p class="muted">${esc(t('no_symbols'))}</p>`}</div>
        ${entry && entry.related.length ? `<div class="drawer-section"><div class="label">${esc(t('related'))}</div><div class="chips">${entry.related.filter((r) => G[r]).map((r) => `<button type="button" class="chip" data-term="${r}">${esc(L(G[r]).title)}</button>`).join('')}</div></div>` : ''}
        <div class="drawer-section btn-row"><button type="button" class="btn small" data-act="copy" data-text="${esc(v.tex)}">${esc(t('copy_tex'))}</button><button type="button" class="btn small" data-act="prompt" data-q="${esc(v.tex)}">${esc(t('copy_prompt'))}</button></div>`;
    } else {
      $('#drawerKicker').textContent = t('unknown_kicker');
      const hits = searchAll(v.text).slice(0, 6);
      body.innerHTML = `<h2 id="drawerTitle">${esc(t('not_found_title', { q: v.text }))}</h2><p class="short">${esc(t('not_found_body'))}</p>
        ${hits.length ? `<div class="drawer-section"><div class="label">${esc(t('course_hits'))}</div><div class="lib-list">${hits.map((h) => `<a class="lib-item" href="${h.type === 'lesson' ? `#${h.id}` : `#term-${h.id}`}" ${h.type === 'term' ? `data-term="${h.id}"` : 'data-close'}><b>${esc(h.title)}</b><span class="muted">${h.snippet}</span></a>`).join('')}</div></div>` : ''}
        <div class="drawer-section"><div class="label">${esc(t('read_more'))}</div><div class="chips">${extLinks(v.text).map((x) => `<a class="chip" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.label)} ↗</a>`).join('')}</div></div>
        <div class="drawer-section btn-row"><button type="button" class="btn small" data-act="prompt" data-q="${esc(v.text)}" data-ctx="${esc(v.context || '')}">${esc(t('copy_prompt'))}</button><button type="button" class="btn small" data-act="custom-card" data-q="${esc(v.text)}" data-ctx="${esc(v.context || '')}">＋ ${esc(t('add_card'))}</button></div>`;
    }
    body.scrollTop = 0;
    autolink($('.prose', body) || body);
  }
  drawer.addEventListener('click', (e) => {
    const close = e.target.closest('[data-close]');
    if (close && !e.target.closest('[data-term]')) { closeDrawer(); return; }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    if (act.dataset.act === 'card') toast(addCard(act.dataset.id) ? (persist(), t('card_added')) : t('card_exists'));
    if (act.dataset.act === 'copy') copyText(act.dataset.text);
    if (act.dataset.act === 'prompt') copyText(promptFor(act.dataset.q, act.dataset.ctx));
    if (act.dataset.act === 'custom-card') { addCustomCard(act.dataset.q, act.dataset.ctx); }
  });

  // Symbol dictionary for the generic formula explainer.
  const SYMBOLS = [
    [/\\sum(?![A-Za-z])/, '\\sum', 'Tổng (cộng tất cả các số hạng theo chỉ số bên dưới/trên).', 'Summation over the index shown below/above.'],
    [/\\prod(?![A-Za-z])/, '\\prod', 'Tích của các số hạng.', 'Product of the terms.'],
    [/\\frac(?![A-Za-z])/, '\\tfrac{a}{b}', 'Phân số: tử số chia mẫu số.', 'Fraction: numerator over denominator.'],
    [/\\sqrt(?![A-Za-z])/, '\\sqrt{x}', 'Căn bậc hai.', 'Square root.'],
    [/\\E(?![A-Za-z])|\\mathbb\{E\}/, '\\mathbb{E}', 'Kỳ vọng (giá trị trung bình lý thuyết).', 'Expectation (theoretical mean).', 'expectation'],
    [/\\Var(?![A-Za-z])/, '\\operatorname{Var}', 'Phương sai: độ phân tán quanh trung bình.', 'Variance: spread around the mean.', 'variance'],
    [/\\Cov(?![A-Za-z])/, '\\operatorname{Cov}', 'Hiệp phương sai: hai biến cùng biến động thế nào.', 'Covariance: how two variables move together.', 'covariance'],
    [/\\Corr(?![A-Za-z])/, '\\operatorname{Corr}', 'Tương quan (hiệp phương sai đã chuẩn hoá về [−1, 1]).', 'Correlation (covariance scaled to [−1, 1]).', 'pearson-correlation'],
    [/\\sigma(?![A-Za-z])/, '\\sigma', 'Độ lệch chuẩn; với lợi suất thì gọi là volatility (biến động).', 'Standard deviation; for returns it is volatility.', 'standard-deviation'],
    [/\\Sigma(?![A-Za-z])/, '\\Sigma', 'Ma trận hiệp phương sai (khi là ma trận), không phải phép tổng.', 'Covariance matrix (when a matrix), not summation.', 'covariance-matrix'],
    [/\\mu(?![A-Za-z])/, '\\mu', 'Trung bình tổng thể / kỳ vọng.', 'Population mean / expected value.', 'mean'],
    [/\\rho(?![A-Za-z])/, '\\rho', 'Hệ số tương quan (thường là của tổng thể hoặc Spearman).', 'Correlation coefficient (population or Spearman).', 'pearson-correlation'],
    [/\\beta(?![A-Za-z])/, '\\beta', 'Hệ số hồi quy; trong tài chính là độ nhạy với thị trường.', 'Regression coefficient; in finance, sensitivity to the market.', 'beta'],
    [/\\alpha(?![A-Za-z])/, '\\alpha', 'Hệ số chặn / lợi suất vượt trội, hoặc mức ý nghĩa của kiểm định (tuỳ ngữ cảnh).', 'Intercept / excess return, or a test\'s significance level (context).', 'alpha'],
    [/\\(?:var)?epsilon(?![A-Za-z])/, '\\varepsilon', 'Nhiễu / sai số ngẫu nhiên mô hình không giải thích được.', 'Noise / error the model does not explain.'],
    [/\\lambda(?![A-Za-z])/, '\\lambda', 'Hệ số điều chuẩn (regularization) hoặc trị riêng.', 'Regularization strength, or an eigenvalue.', 'regularization'],
    [/\\theta(?![A-Za-z])/, '\\theta', 'Tham số của mô hình cần học.', 'Model parameters to learn.'],
    [/\\phi(?![A-Za-z])/, '\\phi', 'Hệ số tự hồi quy trong AR(1).', 'Autoregressive coefficient in AR(1).', 'autoregressive-model'],
    [/\\eta(?![A-Za-z])/, '\\eta', 'Tốc độ học (learning rate) của gradient descent.', 'Learning rate in gradient descent.', 'gradient-descent'],
    [/\\gamma(?![A-Za-z])/, '\\gamma', 'Tham số (ví dụ hệ số chiết khấu hay độ nghiêng), xem ngữ cảnh.', 'A parameter (e.g. a decay or curvature), see context.'],
    [/\\Delta(?![A-Za-z])|\\delta(?![A-Za-z])/, '\\Delta', 'Chênh lệch / thay đổi giữa hai thời điểm.', 'Difference / change between two times.', 'ts-delta'],
    [/\\tau(?![A-Za-z])/, '\\tau', 'Độ trễ hoặc độ dài khoảng thời gian.', 'A lag or a time span.'],
    [/\\nabla(?![A-Za-z])/, '\\nabla', 'Gradient: vector các đạo hàm riêng, chỉ hướng tăng nhanh nhất.', 'Gradient: vector of partial derivatives, direction of steepest ascent.', 'gradient'],
    [/\\partial(?![A-Za-z])/, '\\partial', 'Đạo hàm riêng theo một biến, giữ các biến khác cố định.', 'Partial derivative, holding other variables fixed.', 'gradient'],
    [/\\IC(?![A-Za-z])/, '\\mathrm{IC}', 'Information Coefficient: tương quan giữa dự báo và lợi suất thực tế.', 'Information Coefficient: correlation of forecasts with realized returns.', 'information-coefficient'],
    [/\\IR(?![A-Za-z])/, '\\mathrm{IR}', 'Information Ratio: lợi suất vượt trội chia độ biến động của nó.', 'Information Ratio: active return over its volatility.', 'information-ratio'],
    [/\\SR(?![A-Za-z])/, '\\mathrm{SR}', 'Sharpe ratio.', 'Sharpe ratio.', 'sharpe-ratio'],
    [/\\rank(?![A-Za-z])/, '\\operatorname{rank}', 'Xếp hạng theo lát cắt ngang (giữa các cổ phiếu cùng ngày).', 'Cross-sectional rank (across stocks on the same day).', 'rank-operator'],
    [/\\hat(?![A-Za-z])/, '\\hat{x}', 'Mũ: giá trị ước lượng từ dữ liệu.', 'Hat: a value estimated from data.', 'estimator'],
    [/\\bar(?![A-Za-z])|\\overline(?![A-Za-z])/, '\\bar{x}', 'Gạch trên: trung bình mẫu.', 'Bar: the sample mean.', 'mean'],
    [/\\tilde(?![A-Za-z])/, '\\tilde{x}', 'Dấu ngã: biến đã biến đổi (chuẩn hoá, xếp hạng…).', 'Tilde: a transformed variable (scaled, ranked…).'],
    [/\^\{?\\top\}?|\^\{?T\}?(?![a-z])/, 'x^{\\top}', 'Chuyển vị: đổi hàng thành cột.', 'Transpose: rows become columns.', 'matrix'],
    [/\^\{-1\}/, 'A^{-1}', 'Nghịch đảo ma trận.', 'Matrix inverse.', 'matrix'],
    [/\\\||\\lVert/, '\\lVert x \\rVert', 'Chuẩn (độ dài) của vector.', 'Norm (length) of a vector.', 'norm'],
    [/\\ln(?![A-Za-z])|\\log(?![A-Za-z])/, '\\ln', 'Logarit tự nhiên.', 'Natural logarithm.', 'log-return'],
    [/\\exp(?![A-Za-z])|e\^/, 'e^{x}', 'Hàm mũ cơ số e.', 'Exponential function.'],
    [/\\argmin(?![A-Za-z])|\\arg\s*\\min/, '\\operatorname{arg\\,min}', 'Giá trị của tham số làm biểu thức nhỏ nhất.', 'The parameter value that minimizes the expression.', 'loss-function'],
    [/\\max(?![A-Za-z])|\\min(?![A-Za-z])/, '\\max', 'Giá trị lớn nhất / nhỏ nhất.', 'Maximum / minimum.'],
    [/\\mathcal\{N\}/, '\\mathcal{N}', 'Phân phối chuẩn (Gaussian).', 'Normal (Gaussian) distribution.', 'normal-distribution'],
    [/\\sim(?![A-Za-z])/, '\\sim', '“có phân phối là”.', '“is distributed as”.'],
    [/\\approx(?![A-Za-z])/, '\\approx', 'Xấp xỉ bằng.', 'Approximately equal.'],
    [/\\propto(?![A-Za-z])/, '\\propto', 'Tỷ lệ thuận với.', 'Proportional to.'],
    [/\\infty(?![A-Za-z])/, '\\infty', 'Vô cùng.', 'Infinity.'],
    [/\\in(?![A-Za-z])/, '\\in', 'Thuộc (là phần tử của).', 'Belongs to.'],
    [/\\R(?![A-Za-z])|\\mathbb\{R\}/, '\\mathbb{R}', 'Tập số thực; ℝⁿ là không gian vector n chiều.', 'Real numbers; ℝⁿ is n-dimensional space.', 'vector'],
    [/\\sign(?![A-Za-z])/, '\\operatorname{sign}', 'Dấu: +1, 0 hoặc −1.', 'Sign: +1, 0 or −1.'],
    [/\\mathbf\{1\}|\\mathbb\{1\}/, '\\mathbf{1}', 'Hàm chỉ báo: 1 nếu điều kiện đúng, ngược lại 0.', 'Indicator: 1 if the condition holds, else 0.'],
    [/_\{?t\+1\}?|t\s*\+\s*1/, 'r_{t+1}', 'Chỉ số t+1: kỳ tiếp theo (tương lai). Alpha tại t dự báo lợi suất t+1.', 'Index t+1: the next period. An alpha at t forecasts the t+1 return.', 'forward-return'],
    [/_\{?t-1\}?|t\s*-\s*1/, 'x_{t-1}', 'Chỉ số t−1: kỳ trước.', 'Index t−1: the previous period.', 'lag'],
    [/_\{?i,\s*t\}?|_\{?i\}?(?![a-z])/, 'x_{i,t}', 'Chỉ số i: cổ phiếu thứ i; t: ngày t. Dữ liệu dạng bảng ngày × cổ phiếu.', 'Index i: stock i; t: day t. Data is a date × stock panel.', 'panel-data'],
  ];
  function symbolsIn(tex) {
    const seen = new Set();
    const out = [];
    for (const [re, sym, vi, en, term] of SYMBOLS) {
      if (re.test(tex) && !seen.has(sym)) { seen.add(sym); out.push({ sym, vi, en, term }); }
    }
    return out;
  }

  // ---------- right-click menu, selection pill, hover tips ----------
  const menu = $('#ctxmenu');
  const READABLE = '.prose, .drawer-body, .gl-list, .review-card, .j-view, .lead, h1, .lab-note, .modcard, .lib-item';
  function caretAt(x, y) {
    if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); return p ? { node: p.offsetNode, offset: p.offset } : null; }
    if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); return r ? { node: r.startContainer, offset: r.startOffset } : null; }
    return null;
  }
  function wordAt(text, offset) {
    const isW = (c) => /[\p{L}\p{N}_]/u.test(c || '');
    let a = offset; let b = offset;
    while (a > 0 && isW(text[a - 1])) a--;
    while (b < text.length && isW(text[b])) b++;
    return text.slice(a, b);
  }
  function contextSentence(el, q) {
    const block = el && el.closest && el.closest('p, li, td, .q-text, .s, .short, h1, h2, h3');
    const txt = (block ? block.textContent : '').replace(/\s+/g, ' ').trim();
    if (!txt) return '';
    const i = txt.toLowerCase().indexOf(String(q).toLowerCase());
    const start = Math.max(0, i < 0 ? 0 : i - 120);
    return (start > 0 ? '…' : '') + txt.slice(start, start + 260) + (txt.length > start + 260 ? '…' : '');
  }
  function contextAt(e) {
    const target = e.target;
    if (!target.closest || !target.closest(READABLE)) return null;
    const mathEl = target.closest('.math');
    if (mathEl) return { kind: 'formula', tex: mathEl.dataset.tex, fid: mathEl.dataset.fid || '' };
    const sel = window.getSelection();
    const s = sel && !sel.isCollapsed ? sel.toString().replace(/\s+/g, ' ').trim() : '';
    if (s && s.length <= 140 && sel.rangeCount && sel.getRangeAt(0).intersectsNode(target)) return { kind: 'text', text: s, term: lookup(s), context: contextSentence(target, s) };
    const termEl = target.closest('[data-term]');
    if (termEl && G[termEl.dataset.term]) return { kind: 'text', text: termEl.textContent.trim(), term: G[termEl.dataset.term], context: contextSentence(termEl, termEl.textContent) };
    const c = caretAt(e.clientX, e.clientY);
    if (c && c.node && c.node.nodeType === 3) {
      const data = c.node.data;
      const hit = matchTerms(data).find((m) => c.offset >= m.index && c.offset <= m.index + m.text.length);
      if (hit) return { kind: 'text', text: hit.text, term: G[hit.id], context: contextSentence(target, hit.text) };
      const w = wordAt(data, c.offset);
      if (w.length > 1) return { kind: 'text', text: w, term: lookup(w), context: contextSentence(target, w) };
    }
    return null;
  }
  function promptFor(q, ctx) { return `${t('prompt', { q })}${ctx ? `\n${t('prompt_ctx', { c: ctx })}` : ''}`; }
  function openMenu(ctx, x, y) {
    const items = [];
    const q = ctx.kind === 'formula' ? '' : ctx.text;
    if (ctx.kind === 'formula') {
      items.push({ ic: 'ƒ', label: t('explain_formula'), primary: true, run: () => openDrawer({ type: 'formula', tex: ctx.tex, fid: ctx.fid }, true) });
      items.push({ ic: '⧉', label: t('copy_tex'), run: () => copyText(ctx.tex) });
      items.push({ ic: '?', label: t('copy_prompt'), run: () => copyText(promptFor(ctx.tex)) });
    } else {
      const g = ctx.term;
      if (g) items.push({ ic: '◆', label: t('explain_q', { q: L(g).title }), primary: true, run: () => openDrawer({ type: 'term', id: g.id }, true) });
      else items.push({ ic: '◇', label: t('explain_q', { q }), primary: true, run: () => openDrawer({ type: 'unknown', text: q, context: ctx.context }, true) });
      items.push({ ic: '⌕', label: t('search_course', { q }), run: () => openSearch(q) });
      for (const x of extLinks(g ? g.vi.title : q, g ? g.en.title : q)) items.push({ ic: '↗', label: x.label, href: x.url });
      items.push({ ic: '?', label: t('copy_prompt'), run: () => copyText(promptFor(g ? L(g).title : q, ctx.context)) });
      items.push({ ic: '＋', label: t('add_card'), run: () => { if (g) toast(addCard(g.id) ? (persist(), t('card_added')) : t('card_exists')); else addCustomCard(q, ctx.context); } });
    }
    menu.innerHTML = `<div class="ctx-head">${esc(ctx.kind === 'formula' ? ctx.tex : q)}</div>${items.map((it, i) => (it.href
      ? `<a role="menuitem" class="ctx-item" href="${esc(it.href)}" target="_blank" rel="noopener noreferrer" data-i="${i}"><span class="ic">${it.ic}</span><span class="lbl">${esc(it.label)}</span></a>`
      : `<button type="button" role="menuitem" class="${it.primary ? 'primary' : ''}" data-i="${i}"><span class="ic">${it.ic}</span><span class="lbl">${esc(it.label)}</span></button>`)).join('')}<div class="ctx-foot">${esc(t('ctx_foot'))}</div>`;
    menu.hidden = false;
    const r = menu.getBoundingClientRect();
    menu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - r.width - 8))}px`;
    menu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - r.height - 8))}px`;
    menu.onclick = (ev) => {
      const el = ev.target.closest('[data-i]');
      if (!el) return;
      const it = items[Number(el.dataset.i)];
      closeMenu();
      if (it.run) it.run();
    };
    const first = $('button', menu);
    if (first) first.focus({ preventScroll: true });
  }
  function closeMenu() { menu.hidden = true; }
  menu.addEventListener('keydown', (e) => {
    const btns = $$('[role="menuitem"]', menu);
    const i = btns.indexOf(document.activeElement.closest('[role="menuitem"]'));
    if (e.key === 'ArrowDown') { e.preventDefault(); (btns[i + 1] || btns[0]).focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (btns[i - 1] || btns[btns.length - 1]).focus(); }
  });
  document.addEventListener('contextmenu', (e) => {
    if (e.shiftKey || e.target.closest('input, textarea, [contenteditable="true"]')) return;
    const ctx = contextAt(e);
    if (!ctx) return;
    e.preventDefault();
    hideTip(); hidePill();
    openMenu(ctx, e.clientX, e.clientY);
  });
  document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !menu.contains(e.target)) closeMenu(); });
  window.addEventListener('scroll', () => { closeMenu(); hideTip(); }, { passive: true });
  window.addEventListener('resize', () => { closeMenu(); syncScrim(); });

  // Click on a highlighted term (or term chip) opens its explanation.
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-term]');
    if (!el || e.target.closest('#ctxmenu')) return;
    if (el.closest('.drawer') && el.tagName === 'A' && el.hasAttribute('data-close')) return;
    if (!G[el.dataset.term]) return;
    e.preventDefault();
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && el.classList.contains('term')) return;
    openDrawer({ type: 'term', id: el.dataset.term }, !el.closest('.drawer'));
    hideTip();
  });
  // Copy buttons on code blocks.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy]');
    if (b) copyText(b.closest('figure').querySelector('code').textContent);
  });

  const pill = $('#selpill');
  let pillCtx = null;
  function hidePill() { pill.hidden = true; pillCtx = null; }
  document.addEventListener('selectionchange', debounce(() => {
    const sel = window.getSelection();
    const s = sel && !sel.isCollapsed ? sel.toString().replace(/\s+/g, ' ').trim() : '';
    if (!s || s.length > 140 || !sel.rangeCount) { hidePill(); return; }
    const range = sel.getRangeAt(0);
    const anchor = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
    if (!anchor || !anchor.closest(READABLE) || anchor.closest('input, textarea')) { hidePill(); return; }
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) { hidePill(); return; }
    const g = lookup(s);
    pillCtx = { kind: 'text', text: s, term: g, context: contextSentence(anchor, s) };
    pill.innerHTML = `◆ ${esc(t('explain'))}${g ? ` · ${esc(L(g).title)}` : ''}`;
    pill.hidden = false;
    const pw = pill.offsetWidth;
    const top = rect.bottom + 10 + 36 > window.innerHeight ? rect.top - 44 : rect.bottom + 10;
    pill.style.left = `${Math.max(8, Math.min(rect.left + rect.width / 2 - pw / 2, window.innerWidth - pw - 8))}px`;
    pill.style.top = `${Math.max(8, top)}px`;
  }, 220));
  pill.addEventListener('pointerdown', (e) => e.preventDefault());
  pill.addEventListener('click', () => {
    if (!pillCtx) return;
    const c = pillCtx;
    hidePill();
    if (c.term) openDrawer({ type: 'term', id: c.term.id }, true);
    else openDrawer({ type: 'unknown', text: c.text, context: c.context }, true);
  });

  const tip = $('#tip');
  let tipTimer = null;
  function hideTip() { clearTimeout(tipTimer); tip.hidden = true; }
  document.addEventListener('pointerover', (e) => {
    const el = e.target.closest && e.target.closest('.term');
    if (!el || e.pointerType === 'touch') return;
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => {
      const g = G[el.dataset.term];
      if (!g) return;
      tip.innerHTML = `<b>${esc(L(g).title)}</b>${esc(L(g).short)}`;
      tip.hidden = false;
      const r = el.getBoundingClientRect();
      const tw = tip.offsetWidth;
      const th = tip.offsetHeight;
      tip.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - tw - 8))}px`;
      tip.style.top = `${r.top - th - 8 < 8 ? r.bottom + 8 : r.top - th - 8}px`;
    }, 380);
  });
  document.addEventListener('pointerout', (e) => { if (e.target.closest && e.target.closest('.term')) hideTip(); });

  // ---------- clipboard & toast ----------
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }
  function copyText(s) {
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = s; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.append(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
      toast(ok ? t('copied') : t('copy_fail'));
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(() => toast(t('copied')), fallback);
      else fallback();
    } catch { fallback(); }
  }

  // ---------- search ----------
  let searchIndex = null;
  function plain(md) {
    return String(md || '').replace(/```[\s\S]*?```/g, ' ').replace(/\$\$[\s\S]*?\$\$/g, ' ').replace(/[#>*_`|[\]()]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function buildIndex() {
    const docs = [];
    for (const l of LESSONS) {
      for (const lg of [lang, lang === 'vi' ? 'en' : 'vi']) {
        const x = l[lg];
        const heads = [...x.md.matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1]).join(' · ');
        const text = plain(x.md);
        docs.push({ type: 'lesson', id: l.id, title: `${lessonNo(l)} · ${x.title}`, own: lg === lang, f: { title: fold(x.title), heads: fold(heads), text: fold(text) }, text });
      }
    }
    for (const g of Object.values(G)) {
      const x = L(g);
      const text = `${x.short} ${plain(x.body)}`;
      docs.push({ type: 'term', id: g.id, title: x.title, own: true, f: { title: fold(`${g.vi.title} ${g.en.title}`), heads: fold(g.aliases.join(' ')), text: fold(text) }, text });
    }
    return docs;
  }
  function snippet(text, ft, tok) {
    const i = ft.indexOf(tok);
    if (i < 0) return esc(text.slice(0, 150));
    const s = Math.max(0, i - 60);
    const part = text.slice(s, s + 170);
    const j = i - s;
    return `${s > 0 ? '…' : ''}${esc(part.slice(0, j))}<mark>${esc(part.slice(j, j + tok.length))}</mark>${esc(part.slice(j + tok.length))}…`;
  }
  function searchAll(q) {
    if (!searchIndex) searchIndex = buildIndex();
    const toks = fold(q).split(/[^\p{L}\p{N}_]+/u).filter((x) => x.length > 1);
    if (!toks.length) return [];
    const res = new Map();
    for (const d of searchIndex) {
      let score = 0;
      let ok = true;
      for (const tk of toks) {
        const s = (d.f.title.includes(tk) ? 8 : 0) + (d.f.heads.includes(tk) ? 4 : 0) + Math.min(3, d.f.text.split(tk).length - 1);
        if (!s) { ok = false; break; }
        score += s;
      }
      if (!ok) continue;
      if (d.type === 'term') score += 2;
      if (!d.own) score -= 3;
      const key = `${d.type}:${d.id}`;
      if (!res.has(key) || res.get(key).score < score) res.set(key, { ...d, score, snippet: snippet(d.text, d.f.text, toks[0]) });
    }
    return [...res.values()].sort((a, b) => b.score - a.score).slice(0, 24);
  }
  const searchEl = $('#search');
  const sInput = $('#searchInput');
  let sSel = 0;
  let sRes = [];
  function openSearch(q = '') {
    closeMenu();
    searchEl.hidden = false;
    sInput.value = q;
    $('#searchFoot').textContent = t('search_keys');
    drawSearch();
    sInput.focus();
    sInput.select();
  }
  function closeSearch() { searchEl.hidden = true; }
  function drawSearch() {
    sRes = searchAll(sInput.value);
    sSel = 0;
    $('#searchResults').innerHTML = sInput.value.trim() && !sRes.length ? `<p class="muted" style="padding:12px">${esc(t('search_none'))}</p>`
      : sRes.map((r, i) => `<a class="sr" role="option" aria-selected="${i === 0}" data-i="${i}" href="${r.type === 'lesson' ? `#${r.id}` : `#term-${r.id}`}"><span class="k">${esc(t(r.type === 'lesson' ? 'k_lesson' : 'k_term'))}</span><span><span class="t">${esc(r.title)}</span><span class="x">${r.snippet}</span></span></a>`).join('');
  }
  function pickSearch(i) {
    const r = sRes[i];
    if (!r) return;
    closeSearch();
    if (r.type === 'lesson') location.hash = r.id;
    else openDrawer({ type: 'term', id: r.id }, true);
  }
  sInput.addEventListener('input', debounce(drawSearch, 80));
  sInput.addEventListener('keydown', (e) => {
    const items = $$('.sr', searchEl);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      sSel = Math.max(0, Math.min(items.length - 1, sSel + (e.key === 'ArrowDown' ? 1 : -1)));
      items.forEach((it, i) => it.setAttribute('aria-selected', String(i === sSel)));
      if (items[sSel]) items[sSel].scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter') { e.preventDefault(); pickSearch(sSel); }
  });
  $('#searchResults').addEventListener('click', (e) => { const a = e.target.closest('.sr'); if (a) { e.preventDefault(); pickSearch(Number(a.dataset.i)); } });
  searchEl.addEventListener('pointerdown', (e) => { if (e.target === searchEl) closeSearch(); });
  $('#searchBtn').addEventListener('click', () => openSearch());

  document.addEventListener('keydown', (e) => {
    const typing = e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]');
    if (e.key === 'Escape') {
      if (!menu.hidden) closeMenu();
      else if (!searchEl.hidden) closeSearch();
      else if (!drawer.hidden) closeDrawer();
      else closeSidebar();
      hidePill();
      return;
    }
    if (typing) return;
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || e.key === '/') { e.preventDefault(); openSearch(); return; }
    if (e.key === 'e' && !e.metaKey && !e.ctrlKey && pillCtx) { e.preventDefault(); pill.click(); return; }
    if (currentRoute === 'review') reviewKey(e);
  });

  // ---------- spaced review ----------
  const BOX_DAYS = [0, 1, 2, 4, 8, 16, 32, 64];
  const SEED = ['mean', 'variance', 'standard-deviation', 'covariance', 'pearson-correlation', 'spearman-correlation', 'information-coefficient', 'sharpe-ratio', 'turnover', 'alpha', 'rank-operator', 'neutralization'];
  function cardExists(id) { return Boolean(G[id] || (S.cards[id] && !S.cards[id].deleted)); }
  function addCard(id) {
    if (S.srs[id] && !S.srs[id].deleted) return false;
    S.srs[id] = { box: 0, due: now(), t: now(), added: now() };
    return true;
  }
  function addCustomCard(q, ctx) {
    const id = `c-${now().toString(36)}`;
    S.cards[id] = { front: q, back: ctx || '', t: now() };
    addCard(id);
    persist();
    toast(t('card_added'));
  }
  function grade(id, g) {
    const c = { ...S.srs[id] };
    if (g === 0) { c.box = 0; c.due = now() + 10 * 60e3; }
    else if (g === 1) { c.due = now() + Math.max(10 * 60e3, (BOX_DAYS[c.box] * DAY) / 2); }
    else { c.box = Math.min(BOX_DAYS.length - 1, c.box + (g === 3 ? 2 : 1)); c.due = now() + BOX_DAYS[c.box] * DAY; }
    c.t = now(); c.reps = (c.reps || 0) + 1;
    S.srs[id] = c;
    markDay();
    persist();
  }
  function relTime(ms) {
    const d = ms - now();
    if (d <= 0) return t('due_now');
    if (d < 3600e3) return t('in_min', { n: Math.ceil(d / 60e3) });
    if (d < DAY) return t('in_hours', { n: Math.round(d / 3600e3) });
    return t('in_days', { n: Math.round(d / DAY) });
  }
  let rv = { queue: [], flipped: false };
  function renderReview() {
    const live = Object.entries(S.srs).filter(([id, c]) => !c.deleted && cardExists(id));
    rv.queue = live.filter(([, c]) => c.due <= now()).sort((a, b) => a[1].due - b[1].due).map(([id]) => id);
    rv.flipped = false;
    setRail('');
    const deckRows = live.sort((a, b) => a[1].due - b[1].due).map(([id, c]) => {
      const title = G[id] ? L(G[id]).title : S.cards[id].front;
      return `<tr><td>${esc(title)}</td><td><span class="boxes">${BOX_DAYS.slice(1).map((_, i) => `<i class="${i < c.box ? 'on' : ''}"></i>`).join('')}</span></td><td class="muted">${esc(relTime(c.due))}</td><td><button type="button" class="btn small" data-rm="${esc(id)}">${esc(t('remove'))}</button></td></tr>`;
    }).join('');
    main.innerHTML = `<section class="review-wrap"><div class="eyebrow">${esc(t('nav_review'))}</div><h1>${esc(t('review_title'))}</h1><p class="lead">${esc(t('review_lead'))}</p>
      <div id="rvCard" style="margin-top:20px"></div>
      ${live.length ? `<details style="margin-top:28px"><summary class="label" style="cursor:pointer">${esc(t('deck', { n: live.length }))}</summary><div class="table-wrap" style="margin-top:10px"><table class="deck-table"><tbody>${deckRows}</tbody></table></div></details>` : ''}</section>`;
    drawCard();
    main.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.rm;
      S.srs[id] = { ...S.srs[id], deleted: true, t: now() };
      persist(); renderReview(); renderChrome();
    }));
  }
  function drawCard() {
    const box = $('#rvCard');
    if (!box) return;
    const live = Object.entries(S.srs).filter(([id, c]) => !c.deleted && cardExists(id));
    if (!live.length) {
      box.innerHTML = `<div class="review-card"><div class="front">${esc(t('review_empty'))}</div><p class="muted">${esc(t('review_empty_body'))}</p><div class="btn-row"><button type="button" class="btn primary" id="seedBtn">${esc(t('seed_cards'))}</button><a class="btn" href="#glossary">${esc(t('nav_glossary'))}</a></div></div>`;
      $('#seedBtn').addEventListener('click', () => { for (const id of SEED) if (G[id]) addCard(id); persist(); renderReview(); renderChrome(); });
      return;
    }
    const id = rv.queue[0];
    if (!id) {
      const nextDue = Math.min(...live.map(([, c]) => c.due));
      box.innerHTML = `<div class="review-card"><div class="front">✓ ${esc(t('review_done'))}</div><p class="muted">${esc(t('review_next', { d: relTime(nextDue) }))}</p></div>`;
      return;
    }
    const g = G[id];
    const custom = S.cards[id];
    const front = g ? L(g).title : custom.front;
    const other = g ? (lang === 'vi' ? g.en.title : g.vi.title) : '';
    box.innerHTML = `<div class="review-card" id="rvInner"><div class="label">${g ? esc(t(`cat_${g.cat}`)) : '—'} · ${esc(t('left', { n: rv.queue.length }))}</div><div class="front">${MD.inline(front)}</div>${other ? `<p class="muted" style="margin:0">${esc(other)}</p>` : ''}
      ${rv.flipped ? `<div class="back prose">${g ? `<p>${MD.inline(L(g).short)}</p>${g.tex ? mathHtml(g.tex, true) : ''}<p><button type="button" class="btn small" data-term="${g.id}">${esc(t('full_explain'))}</button></p>` : `<p>${esc(custom.back || '')}</p>`}</div>
      <div class="grade">${[0, 1, 2, 3].map((n) => `<button type="button" class="g${n}" data-g="${n}"><span>${n + 1} · ${esc(t(`g${n}`))}</span><small>${esc(t(`g${n}s`))}</small></button>`).join('')}</div>`
        : `<div class="btn-row"><button type="button" class="btn primary" id="flipBtn">${esc(t('show_answer'))} <kbd>Space</kbd></button></div>`}</div>`;
    const flip = $('#flipBtn');
    if (flip) flip.addEventListener('click', () => { rv.flipped = true; drawCard(); });
    box.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => doGrade(Number(b.dataset.g))));
    if (rv.flipped) autolink($('.back', box));
  }
  function doGrade(n) {
    const id = rv.queue.shift();
    if (!id) return;
    grade(id, n);
    if (n === 0) rv.queue.push(id);
    rv.flipped = false;
    drawCard();
    $('#topnav').innerHTML = navLinks();
  }
  function reviewKey(e) {
    if (!$('#rvInner')) return;
    if (e.key === ' ' && !rv.flipped) { e.preventDefault(); rv.flipped = true; drawCard(); }
    else if (rv.flipped && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); doGrade(Number(e.key) - 1); }
  }

  // ---------- journal ----------
  const SAMPLE = {
    vi: '# Day 01 — Correlation\n\nTương quan Pearson đo quan hệ **tuyến tính** giữa hai biến:\n\n$$r_{XY}=\\frac{\\Cov(X,Y)}{\\sigma_X\\sigma_Y}$$\n\nMột alpha đơn giản là `rank(volume)`. Để biết nó có dự báo được gì không, ta tính **Information Coefficient**: tương quan hạng Spearman giữa giá trị alpha hôm nay và lợi suất ngày mai.',
    en: '# Day 01 — Correlation\n\nPearson correlation measures the **linear** relationship between two variables:\n\n$$r_{XY}=\\frac{\\Cov(X,Y)}{\\sigma_X\\sigma_Y}$$\n\nA simple alpha is `rank(volume)`. To see whether it predicts anything, compute the **Information Coefficient**: the Spearman rank correlation between today\'s alpha values and tomorrow\'s returns.',
  };
  let jv = { sel: null, mode: 'view', confirm: false };
  function journalList() { return Object.values(J).filter((e) => e && !e.deleted).sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.t - a.t); }
  function titleOf(md) {
    const h = /^#{1,3}\s+(.+)$/m.exec(md);
    const line = (h ? h[1] : String(md).split('\n').find((x) => x.trim()) || '').replace(/[*_`#$\\]/g, '').trim();
    return line.slice(0, 90) || localDay();
  }
  function relatedLessons(md) {
    const ids = new Set(matchTerms(md).map((m) => m.id));
    const score = new Map();
    for (const id of ids) for (const lid of G[id].lessons) score.set(lid, (score.get(lid) || 0) + 1);
    return { terms: [...ids], lessons: [...score].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => lessonById[id]).filter(Boolean) };
  }
  function renderJournal() {
    const list = journalList();
    if (jv.sel && !J[jv.sel]) jv.sel = null;
    if (!jv.sel && list.length && jv.mode !== 'new') jv.sel = list[0].id;
    const items = list.map((e) => `<button type="button" class="j-item" data-j="${e.id}" aria-current="${e.id === jv.sel && jv.mode !== 'new'}"><span class="d">${esc(e.date)}${e.day ? ` · #${esc(e.day)}` : ''}</span><span class="t">${esc(e.title)}</span></button>`).join('');
    const chat = S.prefs.chatUrl && /^https:\/\//.test(S.prefs.chatUrl) ? S.prefs.chatUrl : '';
    main.innerHTML = `<section class="wide"><div class="eyebrow">${esc(t('nav_journal'))}</div><h1>${esc(t('journal_title'))}</h1><p class="lead">${esc(t('journal_lead'))}</p>
      <div class="toolbar"><button type="button" class="btn primary" id="jNew">＋ ${esc(t('new_entry'))}</button>${chat ? `<a class="btn" href="${esc(chat)}" target="_blank" rel="noopener noreferrer">${esc(t('open_chat'))} ↗</a>` : ''}
      <input class="field" id="jChat" type="url" placeholder="${esc(t('chat_link_ph'))}" value="${esc(S.prefs.chatUrl || '')}" aria-label="${esc(t('chat_link'))}" title="${esc(t('chat_link'))}"></div></section>
      <div class="journal"><div class="j-list">${items || `<button type="button" class="j-item" aria-current="true"><span class="d">${esc(localDay())}</span><span class="t">${esc(titleOf(SAMPLE[lang]))}</span><span class="example-flag">${esc(t('example'))}</span></button>`}</div><div id="jMain"></div></div>`;
    $('#jNew').addEventListener('click', () => { jv = { sel: null, mode: 'new', confirm: false }; renderJournal(); });
    $('#jChat').addEventListener('change', (e) => { S.prefs.chatUrl = e.target.value.trim(); S.prefsT = now(); persist(); renderJournal(); });
    $$('.j-item[data-j]').forEach((b) => b.addEventListener('click', () => { jv = { sel: b.dataset.j, mode: 'view', confirm: false }; renderJournal(); }));
    const box = $('#jMain');
    if (jv.mode === 'new' || jv.mode === 'edit') {
      const e = jv.mode === 'edit' ? J[jv.sel] : null;
      box.innerHTML = `<div class="sheet" style="max-width:none"><div class="toolbar" style="margin-top:0"><label class="muted">${esc(t('date'))} <input class="field" type="date" id="jDate" value="${esc(e ? e.date : localDay())}" style="flex:none;width:auto"></label><label class="muted">${esc(t('day_no'))} <input class="field" type="number" min="1" id="jDay" value="${esc(e && e.day ? e.day : '')}" style="flex:none;width:90px"></label></div>
        <textarea class="field" id="jText" rows="18" style="width:100%" placeholder="${esc(t('paste_ph'))}">${esc(e ? e.md : '')}</textarea>
        <div class="btn-row" style="margin-top:12px"><button type="button" class="btn primary" id="jSave">${esc(t('save'))}</button><button type="button" class="btn" id="jCancel">${esc(t('cancel'))}</button></div></div>`;
      $('#jText').focus();
      $('#jCancel').addEventListener('click', () => { jv.mode = 'view'; renderJournal(); });
      $('#jSave').addEventListener('click', () => {
        const md = $('#jText').value.trim();
        if (!md) return;
        const id = e ? e.id : `j-${$('#jDate').value.replace(/-/g, '')}-${Math.random().toString(36).slice(2, 7)}`;
        persistJournal({ id, date: $('#jDate').value || localDay(), day: $('#jDay').value || '', title: titleOf(md), md, t: now() });
        markDay(); persist();
        jv = { sel: id, mode: 'view', confirm: false };
        toast(t('saved'));
        renderJournal();
      });
      setRail('');
      return;
    }
    const entry = jv.sel ? J[jv.sel] : null;
    const md = entry ? entry.md : SAMPLE[lang];
    const rel = relatedLessons(md);
    box.innerHTML = `<article class="sheet" style="max-width:none">${entry ? '' : `<p><span class="example-flag">${esc(t('example'))}</span> <span class="muted">${esc(t('example_note'))}</span></p>`}
      <div class="prose j-view">${MDU.render(md)}</div>
      ${entry ? `<div class="btn-row" style="margin-top:22px"><button type="button" class="btn small" id="jEdit">${esc(t('edit'))}</button><button type="button" class="btn small danger" id="jDel">${esc(t('del'))}</button></div>${jv.confirm ? `<div class="confirm" style="margin-top:10px"><span>${esc(t('confirm_del'))}</span><button type="button" class="btn small danger" id="jDelYes">${esc(t('yes_del'))}</button><button type="button" class="btn small" id="jDelNo">${esc(t('cancel'))}</button></div>` : ''}` : ''}</article>`;
    hydrate($('.j-view', box));
    if (entry) {
      $('#jEdit').addEventListener('click', () => { jv.mode = 'edit'; renderJournal(); });
      $('#jDel').addEventListener('click', () => { jv.confirm = true; renderJournal(); });
      if (jv.confirm) {
        $('#jDelYes').addEventListener('click', () => { persistJournal({ id: entry.id, deleted: true, t: now() }); jv = { sel: null, mode: 'view', confirm: false }; renderJournal(); });
        $('#jDelNo').addEventListener('click', () => { jv.confirm = false; renderJournal(); });
      }
    }
    setRail(`${rel.terms.length ? `<div class="rail-block"><h4 class="label">${esc(t('detected_terms'))}</h4><div class="chips">${rel.terms.map((id) => `<button type="button" class="chip" data-term="${id}">${esc(L(G[id]).title)}</button>`).join('')}</div></div>` : ''}
      ${rel.lessons.length ? `<div class="rail-block"><h4 class="label">${esc(t('related_lessons'))}</h4><div class="chips">${rel.lessons.map((l) => `<a class="chip" href="#${l.id}">${lessonNo(l)} · ${esc(L(l).title)}</a>`).join('')}</div></div>` : ''}${hintBox()}`);
  }

  // ---------- library ----------
  let libFilter = { mod: 'all', kind: 'all', lang: 'all' };
  function renderLibrary() {
    const kinds = [...new Set(A.library.map((s) => s.kind))];
    const langs = [...new Set(A.library.map((s) => s.lang))];
    main.innerHTML = `<section class="wide"><div class="eyebrow">${esc(t('nav_library'))}</div><h1>${esc(t('library_title'))}</h1><p class="lead">${esc(t('library_lead'))}</p>
      <div class="toolbar"><select class="field" id="libMod" style="flex:0 1 260px"><option value="all">${esc(t('all_modules'))}</option>${MODS.map((m) => `<option value="${m.id}"${libFilter.mod === m.id ? ' selected' : ''}>${String(m.num).padStart(2, '0')} · ${esc(L(m).title)}</option>`).join('')}</select>
      <select class="field" id="libLang" style="flex:0 1 180px"><option value="all">${esc(t('lang_any'))}</option>${langs.map((x) => `<option value="${x}"${libFilter.lang === x ? ' selected' : ''}>${x.toUpperCase()}</option>`).join('')}</select></div>
      <div class="chips" id="libKinds"><button type="button" class="chip" data-kind="all" aria-pressed="${libFilter.kind === 'all'}">${esc(t('all'))}</button>${kinds.map((k) => `<button type="button" class="chip" data-kind="${k}" aria-pressed="${libFilter.kind === k}">${esc(t(`kind_${k}`))}</button>`).join('')}</div>
      <div class="lib-list" id="libList" style="margin-top:16px"></div></section>`;
    const draw = () => {
      const items = A.library.filter((s) => (libFilter.mod === 'all' || (s.modules || []).includes(libFilter.mod)) && (libFilter.kind === 'all' || s.kind === libFilter.kind) && (libFilter.lang === 'all' || s.lang === libFilter.lang));
      $('#libList').innerHTML = items.map((s) => `<article class="lib-item"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a><span>${esc(s[lang] || s.vi)}</span><div class="lib-meta"><span class="tag kind">${esc(t(`kind_${s.kind}`))}</span><span class="tag">${esc(s.lang.toUpperCase())}</span>${(s.modules || []).map((m) => `<span class="tag">${esc(t('module'))} ${String(modById[m].num).padStart(2, '0')}</span>`).join('')}<span class="tag">${esc(t('checked'))}</span></div></article>`).join('');
    };
    draw();
    $('#libMod').addEventListener('change', (e) => { libFilter.mod = e.target.value; draw(); });
    $('#libLang').addEventListener('change', (e) => { libFilter.lang = e.target.value; draw(); });
    $('#libKinds').addEventListener('click', (e) => { const b = e.target.closest('[data-kind]'); if (!b) return; libFilter.kind = b.dataset.kind; $$('#libKinds .chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b))); draw(); });
    setRail('');
  }

  // ---------- about ----------
  function renderAbout() {
    const exportJson = JSON.stringify({ app: 'alpha-atlas', exportedAt: new Date().toISOString(), state: S, journal: J });
    main.innerHTML = `<article class="sheet"><div class="eyebrow">${esc(t('nav_about'))}</div><h1>${esc(t('about_title'))}</h1>
      <div class="prose" id="aboutProse">${MD.render(lang === 'vi' ? ABOUT_VI : ABOUT_EN)}</div>
      <h2 style="font:600 1.3rem/1.2 var(--font-display);margin:34px 0 8px">${esc(t('data_title'))}</h2>
      <p class="muted" id="syncLine"></p>
      <p class="muted">${esc(t('export_hint'))}</p>
      <textarea class="field" id="exportBox" rows="4" readonly style="width:100%">${esc(exportJson)}</textarea>
      <div class="btn-row" style="margin-top:8px"><button type="button" class="btn small" id="exportBtn">${esc(t('copy'))}</button></div>
      <p class="muted" style="margin-top:20px">${esc(t('import_hint'))}</p>
      <textarea class="field" id="importBox" rows="4" style="width:100%"></textarea>
      <div class="btn-row" style="margin-top:8px"><button type="button" class="btn small" id="importBtn">${esc(t('import'))}</button><button type="button" class="btn small danger" id="resetBtn">${esc(t('reset'))}</button></div>
      <div id="resetConfirm"></div>
      <p class="muted" style="margin-top:28px;font-size:0.8rem">Build ${esc(A.builtAt)} · ${LESSONS.length} lessons · ${Object.keys(G).length} terms · ${A.library.length} sources</p></article>`;
    $('#syncLine').textContent = t(`sync_${Sync.state}`);
    hydrate($('#aboutProse'));
    $('#exportBtn').addEventListener('click', () => { $('#exportBox').select(); copyText(exportJson); });
    $('#importBtn').addEventListener('click', () => {
      const d = parse($('#importBox').value);
      if (!d || d.app !== 'alpha-atlas' || !d.state) { toast(t('import_bad')); return; }
      S = mergeState(S, d.state);
      for (const [id, e] of Object.entries(d.journal || {})) if (!J[id] || (e.t || 0) > (J[id].t || 0)) persistJournal(e);
      persist(); toast(t('imported')); renderChrome(); route(true);
    });
    $('#resetBtn').addEventListener('click', () => {
      $('#resetConfirm').innerHTML = `<div class="confirm" style="margin-top:10px"><span>${esc(t('confirm_reset'))}</span><button type="button" class="btn small danger" id="resetYes">${esc(t('reset'))}</button><button type="button" class="btn small" id="resetNo">${esc(t('cancel'))}</button></div>`;
      $('#resetNo').addEventListener('click', () => { $('#resetConfirm').innerHTML = ''; });
      $('#resetYes').addEventListener('click', () => {
        const prefs = S.prefs;
        const stamp = now();
        const wipe = (map) => Object.fromEntries(Object.keys(map).map((k) => [k, { deleted: true, done: 0, t: stamp }]));
        S = { ...blankState(), prefs, prefsT: S.prefsT, progress: wipe(S.progress), quiz: {}, srs: wipe(S.srs), cards: wipe(S.cards), days: {} };
        for (const id of Object.keys(J)) persistJournal({ id, deleted: true, t: stamp });
        persist(); toast(t('reset_done')); renderChrome(); route(true);
      });
    });
    setRail('');
  }
  const ABOUT_VI = `Alpha Atlas là khoá tự học song ngữ đi kèm chat bài học hằng ngày, theo đúng lộ trình 8 giai đoạn: Python → Toán → ML → Chuỗi thời gian → Dữ liệu tài chính → Tạo alpha → ML nâng cao → Đánh giá & danh mục.

### Cách học hiệu quả nhất
- **Luyện đề và học giãn cách** là hai kỹ thuật được đánh giá hiệu quả cao trong tổng quan của Dunlosky và cộng sự (2013). Vì vậy mỗi bài có quiz, và thuật ngữ được đưa vào bộ ôn tập theo khoảng 1, 2, 4, 8, 16… ngày.
- Đọc bài → làm quiz ngay → đánh dấu đã học → ôn 10 phút mỗi ngày.
- Chuột phải vào bất kỳ từ hay công thức nào để mở giải thích. Với công thức có dấu ƒ, bạn được giải thích từng ký hiệu.

### Phím tắt
| Phím | Tác dụng |
| --- | --- |
| \`/\` hoặc \`Ctrl/⌘ + K\` | Tìm kiếm |
| Chuột phải | Giải thích từ / công thức |
| Bôi đen rồi \`E\` | Giải thích cụm từ đang chọn |
| \`Space\`, \`1\`–\`4\` | Lật thẻ và tự chấm khi ôn tập |
| \`Esc\` | Đóng bảng |

### Về độ chính xác
- Kiến thức toán, thống kê, ML là kiến thức chuẩn trong giáo trình; mỗi bài có mục Đọc thêm trỏ tới nguồn đã kiểm tra.
- Chi tiết riêng của BRAIN (tên toán tử, cấu hình, ngưỡng nộp alpha, công thức Fitness) lấy từ tài liệu chính thức công khai của WorldQuant và nguồn cộng đồng, vì tài liệu BRAIN Learn cần đăng nhập. Các chỗ này được đánh dấu **Cần kiểm chứng**: hãy đối chiếu trong BRAIN Learn sau khi đăng nhập.
- Site không liên kết với WorldQuant. Không phải lời khuyên đầu tư.`;
  const ABOUT_EN = `Alpha Atlas is a bilingual self-study course that runs alongside the daily-lesson chat and follows the same 8-phase roadmap: Python → Math → ML → Time series → Financial data → Alpha generation → Advanced ML → Evaluation & portfolio.

### How to learn with it
- **Practice testing and distributed practice** were rated high-utility techniques in the review by Dunlosky et al. (2013). That is why every lesson has a quiz and terms go into a review deck at intervals of 1, 2, 4, 8, 16… days.
- Read → take the quiz right away → mark as learned → review 10 minutes a day.
- Right-click any word or formula to open an explanation. Formulas marked ƒ come with a symbol-by-symbol explanation.

### Shortcuts
| Key | Action |
| --- | --- |
| \`/\` or \`Ctrl/⌘ + K\` | Search |
| Right-click | Explain a word / formula |
| Select, then \`E\` | Explain the selection |
| \`Space\`, \`1\`–\`4\` | Flip and grade cards in review |
| \`Esc\` | Close panels |

### On accuracy
- Math, statistics and ML content is standard textbook material; every lesson ends with further reading from checked sources.
- BRAIN-specific details (operator names, settings, submission thresholds, the Fitness formula) come from WorldQuant's public pages and community sources, because BRAIN Learn requires a login. These spots are marked **Verify**: check them in BRAIN Learn once signed in.
- Not affiliated with WorldQuant. Not investment advice.`;

  // ---------- labs ----------
  const labRedraws = new Set();
  function redrawLabs() { for (const f of labRedraws) { try { f(); } catch { /* lab removed */ } } }
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  function gauss(r) { let u = 0; let v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function pearson(x, y) {
    const n = x.length;
    let mx = 0; let my = 0;
    for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; }
    mx /= n; my /= n;
    let sxy = 0; let sxx = 0; let syy = 0;
    for (let i = 0; i < n; i++) { const dx = x[i] - mx; const dy = y[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
    return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
  }
  function ranks(a) {
    const idx = a.map((_, i) => i).sort((i, j) => a[i] - a[j]);
    const r = new Array(a.length);
    let i = 0;
    while (i < idx.length) {
      let j = i;
      while (j + 1 < idx.length && a[idx[j + 1]] === a[idx[i]]) j++;
      for (let k = i; k <= j; k++) r[idx[k]] = (i + j) / 2 + 1;
      i = j + 1;
    }
    return r;
  }
  const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
  const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / Math.max(1, a.length - 1)); };
  const fmt = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');
  function colors() {
    const cs = getComputedStyle(document.documentElement);
    const g = (n) => cs.getPropertyValue(n).trim();
    return { ink: g('--ink'), muted: g('--muted'), rule: g('--rule'), long: g('--long'), short: g('--short'), sheet: g('--sheet'), font: '12px "Be Vietnam Pro", system-ui, sans-serif' };
  }
  function niceTicks(min, max, count = 5) {
    const span = max - min || 1;
    const raw = span / count;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const e = raw / mag;
    const step = (e >= 7.5 ? 10 : e >= 3.5 ? 5 : e >= 1.5 ? 2 : 1) * mag;
    const out = [];
    for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
    return out;
  }
  // Sets up a canvas and returns scale helpers; every lab draws through this so axes stay consistent.
  function plot(canvas, { x, y, ratio = 0.56, xlabel = '', ylabel = '', xfmt, yfmt }) {
    const w = Math.max(260, canvas.parentElement.clientWidth);
    const h = Math.round(Math.min(420, Math.max(200, w * ratio)));
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = colors();
    ctx.clearRect(0, 0, w, h);
    const pad = { l: 52, r: 14, t: 14, b: 38 };
    const X = (v) => pad.l + ((v - x[0]) / (x[1] - x[0] || 1)) * (w - pad.l - pad.r);
    const Y = (v) => h - pad.b - ((v - y[0]) / (y[1] - y[0] || 1)) * (h - pad.t - pad.b);
    ctx.font = c.font; ctx.lineWidth = 1;
    for (const v of niceTicks(y[0], y[1], 5)) {
      ctx.strokeStyle = c.rule; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(pad.l, Y(v)); ctx.lineTo(w - pad.r, Y(v)); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(yfmt ? yfmt(v) : String(+v.toFixed(4)), pad.l - 6, Y(v));
    }
    for (const v of niceTicks(x[0], x[1], Math.max(3, Math.floor(w / 110)))) {
      ctx.fillStyle = c.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(xfmt ? xfmt(v) : String(+v.toFixed(4)), X(v), h - pad.b + 6);
    }
    ctx.strokeStyle = c.muted; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, h - pad.b); ctx.lineTo(w - pad.r, h - pad.b); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    if (xlabel) ctx.fillText(xlabel, w - pad.r, h - 2);
    if (ylabel) { ctx.save(); ctx.translate(12, pad.t); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText(ylabel, 0, 0); ctx.restore(); }
    return { ctx, X, Y, w, h, pad, c, clip() { ctx.save(); ctx.beginPath(); ctx.rect(pad.l, pad.t, w - pad.l - pad.r, h - pad.t - pad.b); ctx.clip(); } };
  }
  function line(p, xs, ys, color, width = 2, dash) {
    const { ctx } = p;
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []);
    ctx.beginPath();
    xs.forEach((v, i) => { const X = p.X(v); const Y = p.Y(ys[i]); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  const LABS = {
    correlation: {
      vi: { title: 'Pearson và Spearman: tuyến tính, ngoại lai và xếp hạng', note: 'Thêm ngoại lai: Pearson nhảy mạnh, Spearman gần như đứng yên. Bật quan hệ phi tuyến đơn điệu: Spearman vẫn cao vì nó chỉ quan tâm thứ tự.' },
      en: { title: 'Pearson vs Spearman: linearity, outliers and ranks', note: 'Add outliers: Pearson jumps, Spearman barely moves. Turn on a monotonic non-linear link: Spearman stays high because it only cares about order.' },
      lessons: ['stats-correlation'],
      mount(el, ui) {
        const st = { rho: 0.5, n: 150, out: false, nonlin: false, seed: 7 };
        ui.controls([
          ['range', 'rho', lang === 'vi' ? 'ρ thật' : 'True ρ', -0.95, 0.95, 0.05, st.rho],
          ['range', 'n', lang === 'vi' ? 'Số quan sát n' : 'Observations n', 20, 600, 10, st.n],
          ['check', 'out', lang === 'vi' ? 'Thêm 3 ngoại lai' : 'Add 3 outliers', st.out],
          ['check', 'nonlin', lang === 'vi' ? 'Phi tuyến: y = exp(2y)' : 'Non-linear: y = exp(2y)', st.nonlin],
        ], st);
        const cv = ui.canvas();
        const draw = () => {
          const r = rng(st.seed);
          const x = []; const y = [];
          for (let i = 0; i < st.n; i++) { const a = gauss(r); const b = st.rho * a + Math.sqrt(1 - st.rho ** 2) * gauss(r); x.push(a); y.push(st.nonlin ? Math.exp(2 * b) : b); }
          const nOut = st.out ? 3 : 0;
          for (let k = 0; k < nOut; k++) { x.push(3.2 + k * 0.3); y.push(st.nonlin ? 0.01 : (st.rho >= 0 ? -6 : 6)); }
          const xr = [Math.min(...x) - 0.2, Math.max(...x) + 0.2];
          const yr = [Math.min(...y) - 0.2, Math.max(...y) + 0.2];
          const p = plot(cv, { x: xr, y: yr, ratio: 0.6, xlabel: 'X', ylabel: 'Y', xfmt: (v) => v.toFixed(1), yfmt: (v) => v.toFixed(1) });
          p.clip();
          x.forEach((xv, i) => { p.ctx.fillStyle = i >= st.n ? p.c.short : p.c.long; p.ctx.globalAlpha = i >= st.n ? 1 : 0.55; p.ctx.beginPath(); p.ctx.arc(p.X(xv), p.Y(y[i]), i >= st.n ? 5 : 3, 0, 7); p.ctx.fill(); });
          p.ctx.globalAlpha = 1; p.ctx.restore();
          ui.readout([['Pearson r', pearson(x, y)], ['Spearman ρ', pearson(ranks(x), ranks(y))], [lang === 'vi' ? 'ρ thật' : 'true ρ', st.rho]]);
        };
        ui.onChange(draw); ui.onRerun(() => { st.seed += 1; draw(); });
        return draw;
      },
    },
    ic: {
      vi: { title: 'IC, breadth và Fundamental Law', note: 'Mỗi ngày: tính IC giữa alpha và lợi suất ngày mai trên N cổ phiếu, rồi chạy danh mục long–short theo hạng. Sharpe tăng gần như theo √N khi các cổ phiếu độc lập. Thực tế cổ phiếu tương quan với nhau và có phí giao dịch, nên breadth thật nhỏ hơn N nhiều.' },
      en: { title: 'IC, breadth and the Fundamental Law', note: 'Each day: compute the IC between the alpha and next-day returns across N stocks, then run a rank-weighted long–short book. Sharpe grows roughly like √N when stocks are independent. Real stocks are correlated and trading costs money, so true breadth is far below N.' },
      lessons: ['eval-ic-analysis'],
      mount(el, ui) {
        const NS = [20, 50, 100, 200, 500, 1000, 2000];
        const st = { ic: 0.03, ni: 3, seed: 11 };
        ui.controls([
          ['range', 'ic', lang === 'vi' ? 'IC thật' : 'True IC', 0, 0.15, 0.005, st.ic],
          ['range', 'ni', lang === 'vi' ? 'Số cổ phiếu N' : 'Stocks N', 0, NS.length - 1, 1, st.ni, (v) => NS[v]],
        ], st);
        const cv1 = ui.canvas(); const cv2 = ui.canvas();
        let cache = null;
        const sim = () => {
          const r = rng(st.seed); const N = NS[st.ni]; const T = 252;
          const ics = []; const pnl = [];
          for (let d = 0; d < T; d++) {
            const s = []; const ret = [];
            for (let i = 0; i < N; i++) { const a = gauss(r); s.push(a); ret.push(st.ic * a + Math.sqrt(1 - st.ic ** 2) * gauss(r)); }
            const rs = ranks(s);
            ics.push(pearson(rs, ranks(ret)));
            const m = (N + 1) / 2; let gross = 0;
            for (let i = 0; i < N; i++) gross += Math.abs(rs[i] - m);
            let p = 0;
            for (let i = 0; i < N; i++) p += ((rs[i] - m) / gross) * ret[i] * 0.01;
            pnl.push(p);
          }
          return { N, ics, pnl };
        };
        const draw = (resim) => {
          if (resim !== false || !cache) cache = sim();
          const { N, ics, pnl } = cache;
          const lim = Math.max(0.05, ...ics.map(Math.abs));
          const p1 = plot(cv1, { x: [0, ics.length], y: [-lim, lim], ratio: 0.34, xlabel: lang === 'vi' ? 'ngày' : 'day', ylabel: 'IC', yfmt: (v) => v.toFixed(2) });
          const bw = Math.max(1, (p1.w - p1.pad.l - p1.pad.r) / ics.length - 0.5);
          ics.forEach((v, i) => { p1.ctx.fillStyle = v >= 0 ? p1.c.long : p1.c.short; const y0 = p1.Y(0); const y1 = p1.Y(v); p1.ctx.fillRect(p1.X(i), Math.min(y0, y1), bw, Math.abs(y1 - y0)); });
          line(p1, [0, ics.length], [mean(ics), mean(ics)], p1.c.ink, 1.5, [5, 4]);
          const cum = []; let s = 0; for (const v of pnl) { s += v; cum.push(s); }
          const p2 = plot(cv2, { x: [0, cum.length], y: [Math.min(0, ...cum), Math.max(0.001, ...cum)], ratio: 0.32, xlabel: lang === 'vi' ? 'ngày' : 'day', ylabel: 'PnL', yfmt: (v) => v.toFixed(3) });
          line(p2, cum.map((_, i) => i), cum, p2.c.long, 2);
          const sr = (mean(pnl) / sd(pnl)) * Math.sqrt(252);
          ui.readout([['N', N, 0], ['mean IC', mean(ics), 3], ['ICIR', mean(ics) / sd(ics)], ['Sharpe (ann.)', sr], ['IC·√N·√252', st.ic * Math.sqrt(N) * Math.sqrt(252)]]);
        };
        ui.onChange(() => draw(true)); ui.onRerun(() => { st.seed += 1; draw(true); });
        return () => draw(false);
      },
    },
    overfit: {
      vi: { title: 'Overfitting: bậc đa thức và sai số kiểm tra', note: 'Sai số trên tập huấn luyện luôn giảm khi mô hình phức tạp hơn. Sai số trên dữ liệu mới giảm rồi tăng vọt: đó là overfitting. Trong nghiên cứu alpha, “tập mới” là giai đoạn ngoài mẫu.' },
      en: { title: 'Overfitting: polynomial degree vs test error', note: 'Training error always falls as the model gets more complex. Error on new data falls, then shoots up: that is overfitting. In alpha research, “new data” is the out-of-sample period.' },
      lessons: ['ml-regularization'],
      mount(el, ui) {
        const st = { deg: 3, seed: 5 };
        ui.controls([['range', 'deg', lang === 'vi' ? 'Bậc đa thức' : 'Polynomial degree', 0, 14, 1, st.deg]], st);
        const cv1 = ui.canvas(); const cv2 = ui.canvas();
        const f = (x) => Math.sin(Math.PI * x);
        const cheb = (x, d) => { const out = [1, x]; for (let k = 2; k <= d; k++) out.push(2 * x * out[k - 1] - out[k - 2]); return out.slice(0, d + 1); };
        function fit(xs, ys, d) {
          const k = d + 1; const M = Array.from({ length: k }, () => new Array(k + 1).fill(0));
          for (let i = 0; i < xs.length; i++) { const b = cheb(xs[i], d); for (let a = 0; a < k; a++) { for (let c = 0; c < k; c++) M[a][c] += b[a] * b[c]; M[a][k] += b[a] * ys[i]; } }
          for (let a = 0; a < k; a++) M[a][a] += 1e-8;
          for (let col = 0; col < k; col++) {
            let piv = col; for (let r2 = col + 1; r2 < k; r2++) if (Math.abs(M[r2][col]) > Math.abs(M[piv][col])) piv = r2;
            [M[col], M[piv]] = [M[piv], M[col]];
            for (let r2 = 0; r2 < k; r2++) if (r2 !== col) { const q = M[r2][col] / M[col][col]; for (let c = col; c <= k; c++) M[r2][c] -= q * M[col][c]; }
          }
          const w = M.map((row, i) => row[k] / row[i]);
          return (x) => cheb(x, d).reduce((s, b, i) => s + b * w[i], 0);
        }
        let data = null;
        const make = () => {
          const r = rng(st.seed);
          const tx = []; const ty = []; const vx = []; const vy = [];
          for (let i = 0; i < 15; i++) { const x = -1 + 2 * r(); tx.push(x); ty.push(f(x) + 0.3 * gauss(r)); }
          for (let i = 0; i < 200; i++) { const x = -1 + 2 * r(); vx.push(x); vy.push(f(x) + 0.3 * gauss(r)); }
          const curve = [];
          for (let d = 0; d <= 14; d++) {
            const g = fit(tx, ty, d);
            curve.push([mean(tx.map((x, i) => (g(x) - ty[i]) ** 2)), mean(vx.map((x, i) => (g(x) - vy[i]) ** 2))]);
          }
          data = { tx, ty, vx, vy, curve };
        };
        const draw = () => {
          if (!data) make();
          const { tx, ty, vx, vy, curve } = data;
          const g = fit(tx, ty, st.deg);
          const p = plot(cv1, { x: [-1, 1], y: [-2.2, 2.2], ratio: 0.5, xlabel: 'x', ylabel: 'y', xfmt: (v) => v.toFixed(1), yfmt: (v) => v.toFixed(1) });
          p.clip();
          vx.forEach((x, i) => { p.ctx.fillStyle = p.c.muted; p.ctx.globalAlpha = 0.25; p.ctx.beginPath(); p.ctx.arc(p.X(x), p.Y(vy[i]), 2.2, 0, 7); p.ctx.fill(); });
          p.ctx.globalAlpha = 1;
          const xs = Array.from({ length: 300 }, (_, i) => -1 + (2 * i) / 299);
          line(p, xs, xs.map(f), p.c.muted, 1.5, [5, 4]);
          line(p, xs, xs.map(g), p.c.short, 2.4);
          tx.forEach((x, i) => { p.ctx.fillStyle = p.c.long; p.ctx.beginPath(); p.ctx.arc(p.X(x), p.Y(ty[i]), 4.5, 0, 7); p.ctx.fill(); });
          p.ctx.restore();
          const cap = 1.2;
          const q = plot(cv2, { x: [0, 14], y: [0, cap], ratio: 0.3, xlabel: lang === 'vi' ? 'bậc' : 'degree', ylabel: 'MSE', xfmt: (v) => String(v), yfmt: (v) => v.toFixed(1) });
          q.clip();
          const ds = curve.map((_, i) => i);
          line(q, ds, curve.map((c) => Math.min(cap, c[0])), q.c.long, 2);
          line(q, ds, curve.map((c) => Math.min(cap, c[1])), q.c.short, 2);
          q.ctx.fillStyle = q.c.ink; q.ctx.beginPath(); q.ctx.arc(q.X(st.deg), q.Y(Math.min(cap, curve[st.deg][1])), 5, 0, 7); q.ctx.fill();
          q.ctx.restore();
          ui.readout([[lang === 'vi' ? 'MSE huấn luyện' : 'train MSE', curve[st.deg][0], 3], [lang === 'vi' ? 'MSE kiểm tra' : 'test MSE', curve[st.deg][1], 3], [lang === 'vi' ? 'bậc tốt nhất' : 'best degree', curve.reduce((b, c, i) => (c[1] < curve[b][1] ? i : b), 0), 0]]);
        };
        ui.onChange(draw); ui.onRerun(() => { st.seed += 1; data = null; draw(); });
        return draw;
      },
    },
    stationarity: {
      vi: { title: 'Tính dừng: AR(1) và bước ngẫu nhiên', note: 'φ < 1: chuỗi luôn bị kéo về 0 (dừng, có thể giao dịch đảo chiều). φ = 1: bước ngẫu nhiên, không có mức trung bình để quay về. Tự tương quan giảm dần theo φ^k.' },
      en: { title: 'Stationarity: AR(1) vs random walk', note: 'φ < 1: the series keeps getting pulled back to 0 (stationary, mean-reversion is tradable). φ = 1: a random walk with no level to return to. Autocorrelation decays like φ^k.' },
      lessons: ['ts-stationarity', 'ts-autocorrelation'],
      mount(el, ui) {
        const st = { phi: 0.9, seed: 3 };
        ui.controls([['range', 'phi', 'φ', 0, 1, 0.01, st.phi]], st);
        const cv1 = ui.canvas(); const cv2 = ui.canvas();
        const draw = () => {
          const r = rng(st.seed); const T = 400; const x = [0];
          for (let i = 1; i < T; i++) x.push(st.phi * x[i - 1] + gauss(r));
          const lim = Math.max(4, ...x.map(Math.abs));
          const p = plot(cv1, { x: [0, T], y: [-lim, lim], ratio: 0.36, xlabel: 't', ylabel: 'x_t', yfmt: (v) => v.toFixed(0) });
          line(p, x.map((_, i) => i), x, p.c.long, 1.6);
          line(p, [0, T], [0, 0], p.c.muted, 1, [4, 4]);
          const m = mean(x); const v0 = x.reduce((s, v) => s + (v - m) ** 2, 0);
          const acf = [];
          for (let k = 1; k <= 30; k++) { let s = 0; for (let i = k; i < T; i++) s += (x[i] - m) * (x[i - k] - m); acf.push(s / v0); }
          const q = plot(cv2, { x: [0.5, 30.5], y: [-0.3, 1], ratio: 0.3, xlabel: 'lag k', ylabel: 'ACF', xfmt: (v) => String(Math.round(v)), yfmt: (v) => v.toFixed(1) });
          const bw = (q.w - q.pad.l - q.pad.r) / 30 - 3;
          acf.forEach((v, i) => { q.ctx.fillStyle = v >= 0 ? q.c.long : q.c.short; const y0 = q.Y(0); const y1 = q.Y(v); q.ctx.fillRect(q.X(i + 1) - bw / 2, Math.min(y0, y1), bw, Math.abs(y1 - y0)); });
          line(q, Array.from({ length: 30 }, (_, i) => i + 1), Array.from({ length: 30 }, (_, i) => st.phi ** (i + 1)), q.c.ink, 1.4, [4, 3]);
          const hl = st.phi > 0 && st.phi < 1 ? Math.log(0.5) / Math.log(st.phi) : Infinity;
          ui.readout([['φ', st.phi], ['half-life', hl, 1], ['ACF(1)', acf[0]]]);
        };
        ui.onChange(draw); ui.onRerun(() => { st.seed += 1; draw(); });
        return draw;
      },
    },
    decay: {
      vi: { title: 'Decay, turnover và phí giao dịch', note: 'Tín hiệu gồm phần chậm (có ích) cộng nhiễu nhanh. Decay tuyến tính lọc bớt nhiễu nên turnover giảm mạnh; Sharpe trước phí có thể giảm nhẹ vì tín hiệu bị trễ, nhưng sau phí thường tốt hơn. Đơn vị là mô phỏng, chỉ dùng để so sánh giữa các mức decay.' },
      en: { title: 'Decay, turnover and trading costs', note: 'The signal is a slow useful part plus fast noise. Linear decay filters the noise, so turnover drops sharply; pre-cost Sharpe may dip because the signal lags, but post-cost results usually improve. Units are simulated; compare across decay values only.' },
      lessons: ['eval-turnover-decay'],
      mount(el, ui) {
        const st = { d: 1, cost: 5, seed: 21 };
        ui.controls([
          ['range', 'd', lang === 'vi' ? 'Decay (ngày)' : 'Decay (days)', 1, 20, 1, st.d],
          ['range', 'cost', lang === 'vi' ? 'Phí (bps mỗi lượt)' : 'Cost (bps per unit traded)', 0, 20, 1, st.cost],
        ], st);
        const cv = ui.canvas();
        let base = null;
        const make = () => {
          const r = rng(st.seed); const N = 120; const T = 360;
          const a = Array.from({ length: T }, () => new Float64Array(N));
          const s = Array.from({ length: T }, () => new Float64Array(N));
          const ret = Array.from({ length: T }, () => new Float64Array(N));
          for (let i = 0; i < N; i++) a[0][i] = gauss(r);
          for (let tt = 1; tt < T; tt++) for (let i = 0; i < N; i++) a[tt][i] = 0.97 * a[tt - 1][i] + Math.sqrt(1 - 0.97 ** 2) * gauss(r);
          for (let tt = 0; tt < T; tt++) for (let i = 0; i < N; i++) { s[tt][i] = a[tt][i] + 1.6 * gauss(r); ret[tt][i] = 0.0006 * a[tt][i] + 0.02 * gauss(r); }
          base = { N, T, s, ret };
        };
        const evalD = (d, costBps) => {
          const { N, T, s, ret } = base;
          let prev = null; const pnl = []; const tos = [];
          for (let tt = 20; tt < T - 1; tt++) {
            const w = new Float64Array(N); let wsum = 0;
            for (let k = 0; k < d; k++) { const wt = d - k; wsum += wt; for (let i = 0; i < N; i++) w[i] += wt * s[tt - k][i]; }
            let m = 0; for (let i = 0; i < N; i++) { w[i] /= wsum; m += w[i]; } m /= N;
            let g = 0; for (let i = 0; i < N; i++) { w[i] -= m; g += Math.abs(w[i]); }
            for (let i = 0; i < N; i++) w[i] /= g;
            let p = 0; for (let i = 0; i < N; i++) p += w[i] * ret[tt + 1][i];
            let to = 0; if (prev) for (let i = 0; i < N; i++) to += Math.abs(w[i] - prev[i]);
            prev = w;
            pnl.push(p - (costBps / 1e4) * to); tos.push(to);
          }
          const sr = (mean(pnl) / sd(pnl)) * Math.sqrt(252);
          const annRet = mean(pnl) * 252;
          const to = mean(tos.slice(1));
          return { sr, annRet, to, fit: sr * Math.sqrt(Math.abs(annRet) / Math.max(to, 0.125)) };
        };
        let rowsKey = '';
        let rows = null;
        const draw = () => {
          if (!base) { make(); rowsKey = ''; }
          const ds = Array.from({ length: 20 }, (_, i) => i + 1);
          if (rowsKey !== `${st.seed}:${st.cost}`) { rows = ds.map((d) => evalD(d, st.cost)); rowsKey = `${st.seed}:${st.cost}`; }
          const lo = Math.min(0, ...rows.map((r) => r.sr)); const hi = Math.max(0.5, ...rows.map((r) => r.sr));
          const p = plot(cv, { x: [1, 20], y: [lo, hi], ratio: 0.42, xlabel: lang === 'vi' ? 'decay (ngày)' : 'decay (days)', ylabel: lang === 'vi' ? 'Sharpe sau phí' : 'Sharpe after cost', xfmt: (v) => String(Math.round(v)), yfmt: (v) => v.toFixed(1) });
          line(p, ds, rows.map((r) => r.sr), p.c.long, 2.2);
          const maxTo = Math.max(...rows.map((r) => r.to));
          line(p, ds, rows.map((r) => lo + ((hi - lo) * r.to) / maxTo), p.c.short, 1.6, [5, 4]);
          const cur = rows[st.d - 1];
          p.ctx.fillStyle = p.c.ink; p.ctx.beginPath(); p.ctx.arc(p.X(st.d), p.Y(cur.sr), 5, 0, 7); p.ctx.fill();
          ui.readout([['Sharpe', cur.sr], ['turnover', cur.to, 3], ['Fitness*', cur.fit], [lang === 'vi' ? 'đường đứt: turnover (tương đối)' : 'dashed: turnover (relative)', NaN]]);
        };
        ui.onChange(draw); ui.onRerun(() => { st.seed += 1; base = null; draw(); });
        return draw;
      },
    },
    fitness: {
      vi: { title: 'Máy tính Fitness', note: 'Công thức theo nguồn cộng đồng: Fitness = Sharpe·√(|Returns| / max(Turnover, 0.125)). Dưới 12,5% turnover, giảm thêm turnover không làm Fitness tăng. Hãy kiểm tra lại trong BRAIN Learn.' },
      en: { title: 'Fitness calculator', note: 'Formula from community sources: Fitness = Sharpe·√(|Returns| / max(Turnover, 0.125)). Below 12.5% turnover, trading less no longer raises Fitness. Verify in BRAIN Learn.' },
      lessons: ['eval-performance-metrics'],
      mount(el, ui) {
        const st = { sr: 1.6, ret: 10, to: 30 };
        ui.controls([
          ['range', 'sr', 'Sharpe', 0, 4, 0.05, st.sr],
          ['range', 'ret', lang === 'vi' ? 'Returns (%/năm)' : 'Returns (%/yr)', 0, 40, 0.5, st.ret],
          ['range', 'to', lang === 'vi' ? 'Turnover (%/ngày)' : 'Turnover (%/day)', 1, 100, 1, st.to],
        ], st);
        const cv = ui.canvas();
        const F = (sr, ret, to) => sr * Math.sqrt(Math.abs(ret) / Math.max(to, 0.125));
        const draw = () => {
          const tos = Array.from({ length: 100 }, (_, i) => i + 1);
          const ys = tos.map((x) => F(st.sr, st.ret / 100, x / 100));
          const p = plot(cv, { x: [1, 100], y: [0, Math.max(1.5, ...ys)], ratio: 0.42, xlabel: lang === 'vi' ? 'turnover (%)' : 'turnover (%)', ylabel: 'Fitness', xfmt: (v) => String(Math.round(v)), yfmt: (v) => v.toFixed(1) });
          line(p, [12.5, 12.5], [0, Math.max(1.5, ...ys)], p.c.muted, 1, [4, 4]);
          line(p, tos, ys, p.c.long, 2.2);
          const f = F(st.sr, st.ret / 100, st.to / 100);
          p.ctx.fillStyle = p.c.short; p.ctx.beginPath(); p.ctx.arc(p.X(st.to), p.Y(f), 5.5, 0, 7); p.ctx.fill();
          ui.readout([['Fitness', f], ['√(|R|/max(TO,0.125))', Math.sqrt((st.ret / 100) / Math.max(st.to / 100, 0.125))]]);
        };
        ui.onChange(draw);
        return draw;
      },
    },
  };
  function mountLab(el) {
    const name = el.dataset.lab;
    const lab = LABS[name];
    if (!lab || el.dataset.mounted) return;
    el.dataset.mounted = '1';
    const tx = lab[lang];
    el.innerHTML = `<div class="lab-title"><b>${esc(tx.title)}</b><span class="label">Lab</span></div><div class="lab-controls"></div><div class="lab-plots" style="display:grid;gap:10px"></div><div class="readout"></div><p class="lab-note">${esc(tx.note)}</p>`;
    const ctr = $('.lab-controls', el);
    const plots = $('.lab-plots', el);
    let changeFn = () => {};
    let rerunFn = null;
    const ui = {
      controls(specs, st) {
        ctr.innerHTML = specs.map(([type, key, label, min, max, step, val, show]) => (type === 'check'
          ? `<label class="check"><input type="checkbox" id="lab-${name}-${key}" data-k="${key}"${min ? ' checked' : ''}> ${esc(label)}</label>`
          : `<label>${esc(label)} <output id="lab-${name}-${key}-o">${show ? show(val) : val}</output><input type="range" id="lab-${name}-${key}" data-k="${key}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`)).join('');
        ctr.addEventListener('input', (e) => {
          const k = e.target.dataset.k;
          if (!k) return;
          if (e.target.type === 'checkbox') st[k] = e.target.checked;
          else { st[k] = Number(e.target.value); const spec = specs.find((s) => s[1] === k); $(`#lab-${name}-${k}-o`, el).textContent = spec[7] ? spec[7](st[k]) : e.target.value; }
          changeFn();
        });
      },
      canvas() { const c = document.createElement('canvas'); c.className = 'lab-canvas'; plots.append(c); return c; },
      readout(pairs) {
        $('.readout', el).innerHTML = pairs.map(([k, v, d]) => `<span class="${v < 0 ? 'neg' : ''}">${esc(k)}${Number.isFinite(v) ? ` = <b>${fmt(v, d === undefined ? 2 : d)}</b>` : ''}</span>`).join('');
      },
      onChange(f) { changeFn = f; },
      onRerun(f) { rerunFn = f; },
    };
    const redraw = lab.mount(el, ui);
    if (rerunFn) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn small'; b.textContent = t('rerun');
      b.addEventListener('click', rerunFn);
      ctr.append(b);
    }
    const safe = () => { if (!el.isConnected) { labRedraws.delete(safe); return; } redraw(); };
    labRedraws.add(safe);
    if ('ResizeObserver' in window) { let lastW = 0; new ResizeObserver((en) => { const w = Math.round(en[0].contentRect.width); if (w !== lastW) { lastW = w; requestAnimationFrame(safe); } }).observe(el); }
    redraw();
  }
  function renderLabs() {
    main.innerHTML = `<section class="wide"><div class="eyebrow">${esc(t('nav_labs'))}</div><h1>${esc(t('labs_title'))}</h1><p class="lead">${esc(t('labs_lead'))}</p>
      <div style="display:grid;gap:22px;margin-top:20px">${Object.entries(LABS).map(([name, lab]) => `<div><div class="lab" data-lab="${name}"></div><p class="muted" style="margin:8px 0 0;font-size:0.84rem">${esc(t('used_in'))}: ${lab.lessons.filter((id) => lessonById[id]).map((id) => `<a href="#${id}">${lessonNo(lessonById[id])} · ${esc(L(lessonById[id]).title)}</a>`).join(', ')}</p></div>`).join('')}</div></section>`;
    for (const el of $$('.lab', main)) mountLab(el);
    setRail('');
  }

  // ---------- boot ----------
  applyTheme();
  renderChrome();
  route(false);
  Sync.init();
})();
