/* ===== Trang luyện tập: trắc nghiệm, nối từ, dịch câu, nghe ===== */
'use strict';
const SOURCES = {
  // Học hôm nay: từ mới học hôm nay + từ cũ đã ôn hôm nay
  hn: ['📅 Học hôm nay', () => srsWords().filter(w => w.srs.last && w.srs.last >= dayStart())],
  y1: ['Học hôm qua', () => studiedAgo(1)],
  y2: ['Học hôm kia', () => studiedAgo(2)],
  lrn: ['Đang học', () => todayPlan().lrn, 1],
  done: ['Đã ôn', () => todayPlan().done, 1],
  learned: ['Tất cả từ đã học', () => allWords().filter(w => w.srs.state !== 'new')],
  all: ['Tất cả từ', () => allWords()],
  // ẩn, dùng cho các nút cũ
  new: ['Từ mới', () => todayNewWords(), 1],
  rev: ['Cần ôn', () => todayPlan().rev, 1],
  today: ['Từ học hôm nay', () => allWords().filter(w => w.srs.last && w.srs.last >= dayStart()), 1],
  morning: ['Từ mới sáng nay', () => allWords().filter(firstToday), 1],
  star: ['⭐ Đánh dấu ôn lại', () => allWords().filter(w => w.star)],
  hard: ['Từ hay quên, hay sai', () => allWords().filter(w => (w.srs.lapses || 0) + (w.wrong || 0) > 0), 1],
  idiom: [IDM.ic + ' ' + IDM.name, () => allWords().filter(isIdiom), LANG !== 'ko' ? 0 : 1]
};
// Ba nhóm ngày học lọc thêm được: từ mới học trong ngày đó, hoặc từ cũ ôn lại (hn-new, y1-rev…)
for (const [d, n] of [['hn', 0], ['y1', 1], ['y2', 2]]) for (const [k, name] of [['new', 'Từ mới'], ['rev', 'Ôn lại']])
  SOURCES[d + '-' + k] = [SOURCES[d][0] + ' · ' + name, () => { const day = n ? agoKey(n) : dayKey(); return SOURCES[d][1]().filter(w => newOnDay(w, day) === (k === 'new')); }, 1];
function srcWords(src) {
  if (src && src.startsWith('deck:')) return wordsOf(src.slice(5));
  return (SOURCES[src] || SOURCES.all)[1]();
}
function srcName(src) {
  if (src && src.startsWith('deck:')) return ST.decks[src.slice(5)]?.name || '';
  return (SOURCES[src] || SOURCES.all)[0];
}
const GAMES = {
  mix: ['🎯', 'Tổng hợp', 'Trộn tất cả các dạng: chọn nghĩa, chọn từ, điền chỗ trống, nghe, gõ từ, sắp xếp câu, dịch câu'],
  quiz: ['✏️', 'Trắc nghiệm', 'Chọn nghĩa, chọn từ, điền chỗ trống'],
  match: ['🧩', 'Nối từ', 'Nối từ ' + LC.name + ' với nghĩa, tính giờ'],
  trans: ['💬', 'Dịch câu', 'Dịch câu ví dụ Việt → ' + LC.ab + ' hoặc ' + LC.ab + ' → Việt'],
  listen: ['🎧', 'Nghe và gõ', 'Gõ từ, gõ câu ví dụ hoặc cả hai'],
  type: ['⌨️', 'Gõ từ', 'Nhìn nghĩa, gõ lại từ ' + LC.name + ''],
  order: ['🔀', 'Sắp xếp câu', 'Xếp các từ thành câu ví dụ đúng']
};

// Các cách làm bài Nghe và gõ (chọn ở trang #/listen/<nhóm từ>)
const LISTEN = {
  listen: ['🎧', 'Gõ từ', 'Nghe phát âm rồi gõ lại từ', 'listen', ['listen']],
  dict: ['💬', 'Gõ câu', 'Nghe câu ví dụ rồi gõ lại cả câu', 'cau', ['dict']],
  listen2: ['🎯', 'Cả hai', 'Trộn gõ từ và gõ câu ví dụ', 'mix', ['listen', 'dict']]
};
// Câu ví dụ nghe gõ được: một câu trọn, không có dấu / hay ngoặc
const dictFit = e => !!(e && e.ko && !/[\n\/()（）]/.test(e.ko) && e.ko.trim().length > 1);
// Tốc độ nói riêng của bài nghe gõ câu (không đổi tốc độ đọc chung trong Cài đặt)
const DRate = {
  L: [.5, .7, .9, 1, 1.2],
  get v() { return ST.settings.dictRate || this.L.reduce((a, b) => Math.abs(b - ST.settings.rate) < Math.abs(a - ST.settings.rate) ? b : a); },
  say(t) { TTS.speak(t, this.v); },
  html() { return `<div class="drate" role="group" aria-label="Tốc độ nói"><span>Tốc độ</span>${this.L.map(x => `<button data-r="${x}" class="${x === this.v ? 'on' : ''}" onclick="DRate.set(${x})">${String(x).replace('.', ',')}×</button>`).join('')}</div>`; },
  set(x) {
    setS('dictRate', x); $$('.drate button').forEach(b => b.classList.toggle('on', +b.dataset.r === x));
    this.say($('.qbox .say').dataset.t); const a = $('#ans') || $('#gin'); if (a && !a.disabled && !a.dataset.done) a.focus();
  }
};
function ListenHub(src) {
  src = src || practiceSrc; const words = srcWords(src), n = words.length, m = words.filter(w => w.ex.some(dictFit)).length;
  app().innerHTML = `${topBar('Nghe và gõ', src.startsWith('deck:') ? 'deck/' + src.slice(5) : 'practice')}
    <div class="pr-head"><div><div class="eyebrow">Đang luyện</div><h2>${esc(themed() ? srcName(src).replace(/^[^\p{L}\d]+/u, '') : srcName(src))} <span class="cnt">${n} từ</span></h2></div></div>
    <div class="hub">${Object.entries(LISTEN).map(([k, g], i) => `<button class="game gm${i}" onclick="go('play/${k}/${src}')" ${k === 'listen' ? n ? '' : 'disabled' : m ? '' : 'disabled'}><span class="gi">${themed() ? sticker(g[3]) : g[0]}</span><span class="gtx"><b>${g[1]}</b><small>${PR.note(k + '/' + src) || g[2]}</small></span><span class="gar">›</span></button>`).join('')}</div>
    ${n && !m ? '<p class="muted center">Nhóm này chưa có câu ví dụ.</p>' : ''}`;
}

let practiceSrc = 'hn';
function Practice() {
  if (LANG === 'zh' || LANG === 'ja') LX.loadDict();   // cần để tách từ ở bài sắp xếp câu
  const decks = decksSorted();
  if (!srcWords(practiceSrc).length && !Practice.picked) practiceSrc = allWords().some(w => w.srs.state !== 'new') ? 'learned' : 'all';
  const n = srcWords(practiceSrc).length;
  const [day, kind] = /^(hn|y1|y2)(-|$)/.test(practiceSrc) ? practiceSrc.split('-') : [];
  const cell = (src, name, on, cnt = src) => `<button class="${on ? 'on' : ''}" aria-pressed="${!!on}" onclick="Practice.pick('${src}')">${name}${cnt ? ` <span>${srcWords(cnt).length}</span>` : ''}</button>`;
  app().innerHTML = `${topBar('Luyện tập & trò chơi')}
    ${LANG === 'ko' ? `<button class="diffcard" onclick="go('quiz')"><span class="gi">${themed() ? sticker('doan') : '📝'}</span><span class="gtx"><b>Trắc nghiệm từ vựng TOPIK II</b><small>${quizSets().length ? quizSets().reduce((a, s) => a + s.items.length, 0) + ' câu, mỗi bộ 50 câu' : 'Nhập file tài liệu để làm bài'}</small></span><span class="gar">›</span></button>` : ''}
    ${LANG === 'ko' || LANG === 'ja' ? `<button class="diffcard" onclick="go('gplay/all')"><span class="gi">${themed() ? sticker('bai') : '📘'}</span><span class="gtx"><b>Luyện ngữ pháp</b><small>${GramQ.types().map(t => GTYPES[t][1]).join(', ')}</small></span><span class="gar">›</span></button>` : ''}
    <div class="card"><div class="eyebrow" style="margin-bottom:10px">Chọn nhóm từ để luyện</div>
      <div class="psel"><div class="ps-g ps-a">${['all', 'learned', 'star', ...(LANG !== 'ko' ? ['idiom'] : [])].map(k => cell(k, { all: 'Tất cả từ', learned: 'Tất cả từ đã học', star: 'Đánh dấu ôn lại', idiom: IDM.name }[k], practiceSrc === k)).join('')}</div>
        <div class="ps-g">${[['hn', 'Hôm nay'], ['y1', 'Hôm qua'], ['y2', 'Hôm kia']].map(([k, t]) => cell(kind ? k + '-' + kind : k, 'Học ' + t.toLowerCase(), day === k, k)).join('')}</div>
        <div class="ps-g ps-k">${[['new', 'Từ mới'], ['rev', 'Ôn lại']].map(([k, t]) => cell(kind === k ? day : (day || 'hn') + '-' + k, t, kind === k, day && day + '-' + k)).join('')}</div></div>
      <select class="inp" style="margin-top:10px" onchange="if(this.value){practiceSrc=this.value;Practice()}"><option value="">…hoặc chọn một ${LC.unit}</option>${decks.map(d => `<option value="deck:${d.id}" ${practiceSrc === 'deck:' + d.id ? 'selected' : ''}>${esc(d.name)} (${wordsOf(d.id).length} từ)</option>`).join('')}</select>
    </div>
    <div class="pr-head"><div><div class="eyebrow">Đang luyện</div><h2>${esc(themed() ? srcName(practiceSrc).replace(/^[^\p{L}\d]+/u, '') : srcName(practiceSrc))} <span class="cnt">${n} từ</span></h2></div>
      <label class="pr-n">Số câu <select class="inp" onchange="setS('quizN',+this.value)">${[10, 20, 30, 50, 0].map(v => `<option value="${v}" ${(ST.settings.quizN ?? 10) === v ? 'selected' : ''}>${v || 'Tất cả từ'}</option>`).join('')}</select></label></div>
    <div class="hub">${Object.entries(GAMES).map(([k, g], i) => `<button class="game gm${i}" onclick="go('${k === 'listen' ? k : 'play/' + k}/${practiceSrc}')" ${n ? '' : 'disabled'}><span class="gi">${themed() ? sticker(k === 'trans' ? 'cau' : k) : g[0]}</span><span class="gtx"><b>${g[1]}</b><small>${(k === 'listen' ? Object.keys(LISTEN) : [k]).map(x => PR.note(x + '/' + practiceSrc)).find(Boolean) || g[2]}</small></span><span class="gar">›</span></button>`).join('')}</div>
    ${n ? '' : '<p class="muted center">Nhóm này chưa có từ nào.</p>'}`;
}

Practice.pick = src => { practiceSrc = src; Practice.picked = 1; const y = scrollY; Practice(); scrollTo(0, y); };

function Play(game, src) {
  const words = srcWords(src), id = game + '/' + src;
  const lis = LISTEN[game], name = lis ? 'Nghe và gõ' : GAMES[game]?.[1] || '';
  const back = lis ? 'listen/' + src : src && src.startsWith('deck:') ? 'deck/' + src.slice(5) : 'practice';
  const start = old => {
    if (!old && !words.length) { app().innerHTML = `${topBar(name, back)}<div class="empty"><div class="big">🌱</div>Chưa có từ nào trong nhóm này.</div>`; return; }
    if (game === 'match') return Match(words, back, id, old);
    if (game === 'trans') return Trans(words, back, id, old);
    if (lis && (LANG === 'zh' || LANG === 'ja')) LX.loadDict();   // cần để nhận câu gõ bằng pinyin, kana
    Quiz(words, back, lis ? lis[4] : ['type', 'order'].includes(game) ? [game] : null, game === 'mix', src, id, old);
  };
  const old = PR.get(id);
  if (old) return PR.ask(name, back, `${lis ? lis[1] + ' · ' : ''}${esc(srcName(src))} · ${PR.when(old.at)}`, old, () => start(old), () => start(null));
  start(null);
}

/* ---------- Bài luyện tập đang làm dở (lưu trên máy này) ---------- */
const PR = {
  get key() { return 'tv-pr-' + LANG; },
  all() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { return {}; } },
  write(o) { try { localStorage.setItem(this.key, JSON.stringify(o)); } catch (e) { } },
  get(id) { const s = this.all()[id]; return s && Date.now() - s.at < 14 * DAY ? s : null; },
  // Giữ 12 bài dở gần nhất
  put(id, s) {
    if (!id) return; const o = { ...this.all(), [id]: { ...s, at: Date.now() } };
    this.write(Object.fromEntries(Object.entries(o).sort((a, b) => b[1].at - a[1].at).slice(0, 12)));
  },
  del(id) { const o = this.all(); if (id in o) { delete o[id]; this.write(o); } },
  note(id) { const s = this.get(id); return s ? `<span class="pr-on">Đang làm dở ${s.done}/${s.n}</span>` : ''; },
  when(t) { const d = new Date(t), ds = dayStart(); return t >= ds ? 'hôm nay ' + d.toTimeString().slice(0, 5) : t >= ds - DAY ? 'hôm qua' : d.getDate() + '/' + (d.getMonth() + 1); },
  // s: {done, n, good}
  ask(title, back, sub, s, onOld, onNew) {
    app().innerHTML = `${topBar(title, back)}<div class="card done-box pr-ask"><h2>Bài đang làm dở</h2><p class="muted">${sub}</p>
      <div class="pr-num"><b>${s.done}</b>/${s.n} câu${s.good === undefined ? '' : ` · đúng ${s.good}`}</div>
      <div class="progress"><i style="width:${s.done / s.n * 100}%"></i></div>
      <div class="pr-btns"><button class="btn primary" id="prgo" onclick="PR.go(1)">Làm tiếp <span class="kbd">Enter</span></button><button class="btn ghost" onclick="PR.go(0)">Làm bài mới</button></div></div>`;
    this.go = on => { window.scrollTo(0, 0); on ? onOld() : onNew(); };
    $('#prgo').focus({ preventScroll: true });
  },
  // Cờ của một câu ↔ số gọn để lưu
  F: ['again', 'graded', 'queued', 'bad'],
  pack(q) { return this.F.reduce((n, k, i) => n + (q[k] ? 1 << i : 0), 0); },
  flags(n) { return Object.fromEntries(this.F.map((k, i) => [k, n >> i & 1 ? k === 'again' ? 1 : true : k === 'again' ? 0 : false])); },
  // Vị trí câu kế tiếp chưa làm, sau khi bỏ các từ đã bị xoá
  resume(list, at) { let i = list.slice(0, at).filter(Boolean).length; const qs = list.filter(Boolean); while (i < qs.length && qs[i].graded) i++; return [qs, i]; }
};
/* ---------- Từ làm sai: ưu tiên nhắc lại ở mọi bài luyện tập, tới khi làm đúng ở 2 bài khác ---------- */
function remind(w) { w.miss = 2; w.missAt = Date.now(); touch(w); save(); }
// since = lúc bắt đầu bài này: vừa sai trong chính bài này thì chưa tính là đã nhớ
function markRight(w, since) { if (w && w.miss > 0 && (w.missAt || 0) < since) { w.miss--; w.missAt = Date.now(); touch(w); save(); } }
// Xếp xen kẽ để các từ cần nhắc lại ra sớm
function missFirst(list, get = x => x) {
  const a = list.filter(x => get(x)?.miss > 0), b = list.filter(x => !(get(x)?.miss > 0)), out = [];
  while (a.length || b.length) { if (a.length) out.push(a.shift()); if (b.length) out.push(b.shift()); }
  return out;
}

// Hiện đáp án xong thì đọc đáp án (hoặc cả câu), đúng hay sai đều đọc; bỏ qua chữ tiếng Việt
function sayAnswer(...texts) {
  const t = texts.find(x => x && !/[ăâđêôơưàảãáạèẻẽéẹìỉĩíịòỏõóọùủũúụỳỷỹýỵ\u1ea0-\u1ef9]/i.test(x));
  if (t) TTS.speak(t);
}
function markWrong(w) {
  w.wrong = (w.wrong || 0) + 1;
  // sai trong bài tập → đưa về "cần ôn" hôm nay (không xoá tiến độ)
  if (w.srs.state === 'review' && dueOf(w.srs) > Date.now()) { w.srs.due = Date.now(); w.srs.since = Date.now(); w.srs.t = Date.now(); }
  remind(w);
}
function pool(words) { const all = allWords(); return all.length >= 4 ? all : words; }
function distract(w, words, key, n = 3) {
  const seen = new Set([w[key]]);
  const same = shuffle(words.filter(x => x !== w && x[key] && !seen.has(x[key])));
  const other = shuffle(pool(words).filter(x => x !== w && x[key]));
  const out = [];
  for (const x of [...same, ...other]) { if (out.length >= n) break; if (!seen.has(x[key])) { seen.add(x[key]); out.push(x[key]); } }
  return out;
}

// Câu làm sai được hỏi lại trong cùng lượt, sau vài câu khác (sai tiếp thì hỏi lại nữa)
function requeue(list, i, extra) {
  const q = list[i]; if (!q) return; if (!q.again) q.bad = true;
  if (q.queued) return; q.queued = true;
  list.splice(Math.min(list.length, i + 6), 0, { ...q, again: 1, queued: false, retry: false, miss: undefined, graded: false, score: undefined, ...extra });
}
// Màn kết quả: làm lại riêng các câu sai (lượt này không ghi đè điểm của cả bài)
function redoBar(list, restart) {
  const bad = list.filter(q => q.bad && !q.again).map(q => ({ ...q, again: 0, queued: false, graded: false, retry: false, miss: undefined, bad: false, score: undefined }));
  const h = $('#app .done-box h2'); if (!bad.length || !h) return;
  redoBar.go = () => { list.splice(0, list.length, ...shuffle(bad)); list.redo = true; restart(); };
  h.insertAdjacentHTML('afterend', `<div style="margin:10px 0 6px"><button class="btn primary" onclick="redoBar.go()">Ôn tập các câu sai (${bad.length})</button></div>`);
}
/* Viết lại sau khi hiện đáp án: gõ phím chữ bất kỳ là câu cũ được thay bằng câu mới, phím cách thì xoá trống.
   Ô gõ vẫn mở và chọn sẵn câu cũ, nên bộ gõ tiếng Hàn, Trung, Nhật ghép chữ bình thường ngay từ phím đầu. */
const Rewrite = {
  el: null, at: false,   // at: chị đã bấm chuột vào giữa câu để sửa trực tiếp
  // retry(true): bỏ phần đáp án nhưng giữ chữ vừa gõ
  arm(el, retry) {
    this.off(); el.blur(); el.disabled = false; el.readOnly = false; el.dataset.done = 1; this.el = el;
    const had = el.value;
    this.on = () => { if (el.value !== had) retry(true); };
    el.addEventListener('input', this.on); el.addEventListener('focus', this.pick); el.addEventListener('click', this.hit);
    setTimeout(() => this.focus(), 50);
  },
  pick: e => { Rewrite.at = false; e.target.select(); },
  hit: () => { Rewrite.at = true; },
  // Đang đặt con trỏ trong câu: phím cách và ← → dùng để sửa câu như bình thường
  editing(el) { return !!el.dataset.done && this.at && this.el === el && !!el.value && el.selectionStart === el.selectionEnd; },
  // Máy có chuột, bàn phím thì đưa con trỏ vào sẵn; điện thoại thì không, để bàn phím không che đáp án
  focus() { if (this.el && this.el.isConnected && !Modal.isOpen() && matchMedia('(pointer:fine)').matches) this.el.focus({ preventScroll: true }); },
  off() { const el = this.el; if (!el) return; el.removeEventListener('input', this.on); el.removeEventListener('focus', this.pick); el.removeEventListener('click', this.hit); this.at = false; delete el.dataset.done; this.el = null; },
  open(el, keep) { this.off(); el.disabled = false; el.readOnly = false; el.style.borderColor = ''; if (!keep) el.value = ''; el.focus(); }
};
// Safari 27: gợi ý viết tiếp của máy chen vào lúc bộ gõ tiếng Hàn đang ghép chữ làm mất phụ âm (WebKit bug 316230) → tắt ở ô gõ tiếng Hàn
document.addEventListener('focusin', e => { if (LANG === 'ko' && e.target.matches?.('input.ko,textarea.ko')) { e.target.setAttribute('writingsuggestions', 'false'); e.target.setAttribute('autocorrect', 'off'); } });
document.addEventListener('click', e => { if (Rewrite.el && e.target.closest && e.target.closest('#app .say')) setTimeout(() => Rewrite.focus(), 0); });
// Phím Tab ở câu nghe = nghe lại từ đầu, con trỏ vẫn ở ô gõ. Chỉ áp dụng khi màn hình có loa lớn .say-main
let tabAt = 0;
window.addEventListener('keydown', e => {
  if ((e.key !== 'Tab' && e.code !== 'Tab') || e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || Modal.isOpen()) return;
  const b = document.querySelector('#app .say-main'); if (!b || !b.offsetParent) return;
  // Đang chọn chữ bằng bộ gõ Trung / Nhật: Tab là phím của bộ gõ. Tiếng Hàn: đang gõ dở một chữ vẫn nghe lại được
  if ((e.isComposing || e.keyCode === 229) && LANG !== 'ko') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const now = Date.now(); if (e.repeat || now - tabAt < 150) return;   // bộ gõ có thể gửi phím Tab hai lần
  tabAt = now;
  const f = document.activeElement;
  TTS.cur = ''; b.click();   // xoá câu đang đọc để luôn đọc lại, không thành bấm loa lần 2 = tắt tiếng
  setTimeout(() => { if (f && f.isConnected && f.matches('input,textarea') && !f.disabled && document.activeElement !== f) f.focus(); }, 0);
}, true);
// Câu trắc nghiệm: phím 1 2 3 4 chọn đáp án theo thứ tự từ trên xuống (số hiện ở đầu mỗi đáp án, xem .opt::before trong style.css)
window.addEventListener('keydown', e => {
  if (!/^[1-9]$/.test(e.key) || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.isComposing || Modal.isOpen()) return;
  if (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable=true]')) return;
  const box = [...document.querySelectorAll('#app .opts, #app .ps-opts')].find(x => x.offsetParent); if (!box) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (box.querySelector('.ok,.bad,.right,.wrong')) return;   // đã trả lời
  const b = box.querySelectorAll('button')[+e.key - 1]; if (b && !b.disabled) b.click();
}, true);
// Nút câu trước / câu sau (dùng được cả phím ← →); phím cách = Viết lại
const QNav = { go: null };
const qnavHtml = i => `<div class="qnav"><button class="btn ghost" ${i ? '' : 'disabled'} onclick="QNav.go(-1)">‹ Câu trước</button><button class="btn ghost" onclick="QNav.go(1)">Câu sau ›</button></div>`;
function qnav(i, go) { QNav.go = go; app().insertAdjacentHTML('beforeend', qnavHtml(i)); }
window.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.isComposing || Modal.isOpen()) return;
  const space = e.key === ' ', d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
  if (!space && !d) return;
  const t = e.target instanceof Element ? e.target : document.body;
  const field = t.matches('input,textarea') && !t.readOnly && !t.disabled && (!t.dataset.done || Rewrite.editing(t));
  if (space) {
    const b = [...document.querySelectorAll('#app [onclick$="retry()"], #app [onclick="kRetry()"]')].find(x => x.offsetParent);
    if (!b || field) return;
    e.preventDefault(); e.stopPropagation(); if (!e.repeat) b.click(); return;
  }
  if (field && t.value) return;   // đang gõ: mũi tên di chuyển con trỏ
  const btns = document.querySelectorAll('#app .qnav button, #app .snav button');
  const b = btns[d < 0 ? 0 : 1]; if (!b) return;
  e.preventDefault(); e.stopPropagation(); if (!b.disabled) b.click();
}, true);
/* ---------- Sắp xếp câu ví dụ: tách câu thành từ, xáo trộn, chạm hoặc bấm số để xếp lại ---------- */
const Arr = {
  MAX: 9, pool: [], picked: [], _c: new Map(),
  bare: t => t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''),
  norm: t => t.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase(),
  // Tiếng Trung: trình duyệt tách từ theo ngữ cảnh (两家|公司), rồi ghép các mảnh nằm chung một từ trong từ điển (资产负债表, thành ngữ)
  zh(text) {
    if (!self.Intl || !Intl.Segmenter) return ZH.seg(text);
    const U = ZH.userWords(), has = w => (ZH.dict && ZH.dict.has(w)) || (ZH.hsk && ZH.hsk.has(w)) || U.has(w);
    const a = [...new Intl.Segmenter('zh', { granularity: 'word' }).segment(text)].map(x => x.segment), out = [];
    for (let i = 0; i < a.length;) {
      let n = 1; for (let k = Math.min(4, a.length - i); k > 1; k--) { const w = a.slice(i, i + k).join(''); if (/^[\u3400-\u9fff]+$/.test(w) && has(w)) { n = k; break; } }
      out.push({ t: a.slice(i, i + n).join('') }); i += n;
    }
    return out;
  },
  // Các mảnh của câu: Hàn, Anh theo khoảng trắng; Trung, Nhật theo từ, trợ từ ghép vào từ đứng trước
  cut(text) {
    let a;
    if (LANG === 'zh' || LANG === 'ja') {
      a = []; let fresh = true;
      for (const x of LANG === 'zh' ? this.zh(text) : JA.tokens(text)) {
        const t = this.bare(x.t); if (!t) { fresh = true; continue; }
        const tail = LANG === 'zh' ? /^[的了着过吗呢吧啊们地得]$/.test(t) : x.p || /^[\u3040-\u309f]{1,2}$/.test(t) || /^(でした|ました|ません|でしょう)$/.test(t);
        if (tail && !fresh && a.length) a[a.length - 1] += t; else a.push(t);
        fresh = t !== x.t && !x.t.endsWith(t);
      }
    } else a = text.split(/\s+/).map(this.bare).filter(Boolean);
    // Câu dài: gộp hai mảnh ngắn nhất đứng cạnh nhau
    const sp = LANG === 'zh' || LANG === 'ja' ? '' : ' ';
    while (a.length > this.MAX) { let k = 0; for (let i = 1; i < a.length - 1; i++) if ((a[i] + a[i + 1]).length < (a[k] + a[k + 1]).length) k = i; a.splice(k, 2, a[k] + sp + a[k + 1]); }
    // Tiếng Anh: chữ hoa đầu câu làm lộ từ đứng đầu
    if (LANG === 'en' && a[0] && /^(The|A|An|He|She|It|We|They|You|This|That|These|Those|There|My|His|Her|Our|Their|Your|If|When|While|After|Before|As|In|On|At|For|To|Please|Do|Does|Did|Is|Are|Was|Were|Can|Could|Will|Would|Many|Most|Some|All|What|How|Why|Who|Where)\b/.test(a[0])) a[0] = a[0][0].toLowerCase() + a[0].slice(1);
    return a;
  },
  fit(e) {
    if (!e || !e.ko || !e.vi || /[\n\/()]|^\s*[A-Z가나]\s*:/.test(e.ko)) return false;
    if (!this._c.has(e.ko)) { const a = this.cut(e.ko); this._c.set(e.ko, a.length > 2 && new Set(a).size > 2); }
    return this._c.get(e.ko);
  },
  set(e) {
    const a = this.cut(e.ko); let s = shuffle(a);
    for (let k = 0; k < 9 && s.join() === a.join(); k++) s = shuffle(a);
    this.pool = s; this.picked = [];
  },
  html: `<div id="oans" class="oans ko"></div><div id="opool" class="opool ko"></div>
    <div class="row" style="gap:8px;margin-top:14px" id="obtns"><button class="btn ghost" onclick="Arr.reset()">↺ Xếp lại</button><button class="btn primary grow" onclick="Quiz.check()">Kiểm tra <span class="kbd">Enter</span></button></div>`,
  get locked() { return !!$('#nextq'); },
  draw(cls = '') {
    const box = $('#oans'); if (!box) return; const off = cls ? 'disabled' : '';
    box.className = 'oans ko ' + cls;
    box.innerHTML = this.picked.map((k, j) => `<button class="ochip on" ${off} onclick="Arr.back(${j})">${esc(this.pool[k])}</button>`).join('');
    $('#opool').innerHTML = cls ? '' : this.pool.map((t, k) => { const u = this.picked.includes(k); return `<button class="ochip ${u ? 'used' : ''}" ${u ? 'disabled' : ''} onclick="Arr.put(${k})">${esc(t)}<i class="ono">${k + 1}</i></button>`; }).join('');
    $('#obtns').style.display = cls ? 'none' : '';
  },
  put(k) { if (this.locked || k >= this.pool.length || this.picked.includes(k)) return; this.picked.push(k); this.draw(); },
  back(j = this.picked.length - 1) { if (this.locked || j < 0) return; this.picked.splice(j, 1); this.draw(); },
  reset() { this.picked = []; this.draw(); },
  get full() { return this.picked.length === this.pool.length; },
  ok(e) { return this.norm(this.picked.map(k => this.pool[k]).join('')) === this.norm(e.ko); }
};
/* ---------- Trắc nghiệm nhiều dạng ---------- */
const TODAY_SRC = ['hn', 'y1', 'y2', 'new', 'lrn', 'rev', 'done', 'today', 'morning'];
// Độ cần ôn của một từ: mới học trong ngày, bấm Lại/Khó (càng nhiều lần càng cao), làm bài sai
const hardScore = w => (w.srs.hard ? 30 : 0) + Math.min(10, w.srs.hardN || 0) * 10 + Math.min(10, w.wrong || 0) * 8 + Math.min(10, w.srs.lapses || 0) * 8;
const practiceScore = w => (w.miss > 0 ? 300 : 0) + (firstToday(w) ? 100 : 0) + hardScore(w);
// Thứ tự luyện cho một lượt n câu, để mỗi lượt đổi từ và đi hết cả nhóm rồi mới quay lại:
// từ vừa làm sai (tối đa 3/10 số câu, từ lâu chưa hỏi đứng trước), từ chưa hỏi hôm nay (từ cần ôn nhất đứng trước), từ đã hỏi lâu nhất
function practiceOrder(words, n = words.length) {
  const ds = dayStart(), at = w => (w.qz || 0) >= ds ? w.qz : 0, list = shuffle(words);
  const miss = new Set(list.filter(w => w.miss > 0).sort((a, b) => at(a) - at(b)).slice(0, Math.max(1, Math.round(n * .3))));
  return [...miss, ...list.filter(w => !miss.has(w)).sort((a, b) => at(a) - at(b) || practiceScore(b) - practiceScore(a))];
}
function markAsked(w) { if (w && w.id && ST.words[w.id]) { w.qz = Date.now(); save({ noSync: true }); } }
/* Dịch câu, sắp xếp câu, nghe viết lại câu: mỗi dạng tối đa 10 câu một lượt, kể cả khi chọn "Tất cả" (chị chốt 02/01/2027).
   Câu làm sai hỏi lại trong lượt không tính. */
const CAP = { max: 10, types: ['trans', 'order', 'dict'], of: (t, n) => CAP.types.includes(t) ? Math.min(n || CAP.max, CAP.max) : n, full: (t, cnt) => CAP.types.includes(t) && (cnt[t] || 0) >= CAP.max };
/* ---------- Dịch câu lấy lại câu vừa làm ở Sắp xếp câu và Nghe viết lại câu (Kiss 31/12, 02/01). Nhớ trên máy này: o = lần sắp xếp gần nhất, t = lần dịch gần nhất, d = lần nghe gõ gần nhất ---------- */
const Sent = {
  MAX: 1000, _m: null,
  k: (w, e) => w.id + '|' + e.ko,
  get m() { if (!this._m) { try { this._m = JSON.parse(localStorage.getItem('tv-sent-' + LANG)); } catch (e) { } this._m = { o: {}, t: {}, d: {}, ...this._m }; } return this._m; },
  log(kind, w, e, at = Date.now()) {
    if (!w || !w.id || !e) return; const m = this.m, k = this.k(w, e); m[kind][k] = at;
    const ks = Object.keys(m[kind]); if (ks.length > this.MAX) ks.sort((a, b) => m[kind][a] - m[kind][b]).slice(0, ks.length - this.MAX).forEach(x => delete m[kind][x]);
    try { localStorage.setItem('tv-sent-' + LANG, JSON.stringify(m)); } catch (e) { }
  },
  // Lần gần nhất gặp câu ở bài sắp xếp hoặc nghe viết; 0 nếu chưa gặp, đã dịch sau đó, hoặc quá 14 ngày
  met(w, e) { const { o, t, d } = this.m, k = this.k(w, e), at = Math.max(o[k] || 0, d[k] || 0); return at > (t[k] || 0) && Date.now() - at < 14 * DAY ? at : 0; },
  // Câu đã sắp xếp hoặc nghe viết mà sau đó chưa dịch, lượt gần nhất trước (log ghi giờ bắt đầu lượt), mỗi từ một câu
  waiting(words) {
    const out = [];
    for (const w of words) {
      const e = w.ex.filter(e => e.ko && e.vi && this.met(w, e)).sort((a, b) => this.met(w, b) - this.met(w, a))[0];
      if (e) out.push({ w, e, at: this.met(w, e) });
    }
    return shuffle(out).sort((a, b) => b.at - a.at || practiceScore(b.w) - practiceScore(a.w));
  },
  // Câu chưa làm ở dạng này (hoặc làm lâu nhất) đi trước
  fresh(w, list, kind) { const m = this.m[kind]; return shuffle(list).sort((a, b) => (m[this.k(w, a)] || 0) - (m[this.k(w, b)] || 0))[0]; },
  // Câu của một từ: câu chưa dịch hoặc dịch lâu nhất; thỉnh thoảng (15%) lấy bất kỳ, kể cả câu cũ
  pick(w) {
    const ex = shuffle(w.ex.filter(e => e.ko && e.vi)), t = this.m.t;
    return Math.random() < .15 ? ex[0] : ex.sort((a, b) => (t[this.k(w, a)] || 0) - (t[this.k(w, b)] || 0))[0];
  },
  // Một đợt n câu: tối đa 8/10 từ bài Sắp xếp câu và Nghe viết lại câu, rồi từ chưa thuộc hoặc hay sai (từ lâu chưa hỏi trước, tối đa 3/10), còn lại theo thứ tự luyện chung
  batch(words, n) {
    words = words.filter(w => w.ex.some(e => e.ko && e.vi));
    const got = new Map(), add = (list, max) => { for (const x of list) { if (max <= 0 || got.size >= n) return; if (!got.has(x.w)) { got.set(x.w, x.e || this.pick(x.w)); max--; } } };
    const wait = this.waiting(words);
    add(wait, Math.ceil(n * .8));
    add(shuffle(words.filter(w => w.miss > 0 || hardScore(w) > 0)).sort((a, b) => (a.qz || 0) - (b.qz || 0) || practiceScore(b) - practiceScore(a)).map(w => ({ w })), Math.round(n * .3));
    add(practiceOrder(words.filter(w => !got.has(w)), n).map(w => ({ w })), n);
    return [...got].map(([w, e]) => ({ w, e }));
  }
};
function Quiz(words, back, onlyType, mix, src, id, old) {
  if (onlyType && onlyType.length === 1 && onlyType[0] === 'dict') { words = words.filter(w => w.ex.some(dictFit)); if (!words.length && !old) { app().innerHTML = `${topBar('Nghe và gõ', back)}<div class="empty">Các từ này chưa có câu ví dụ.</div>`; return; } }
  if (onlyType && onlyType[0] === 'order') { words = words.filter(w => w.ex.some(e => Arr.fit(e))); if (!words.length && !old) { app().innerHTML = `${topBar('Sắp xếp câu', back)}<div class="empty">Các từ này chưa có câu ví dụ đủ dài để sắp xếp.</div>`; return; } }
  const want = ST.settings.quizN ?? 10;
  const N = onlyType && onlyType.length === 1 ? Math.min(want || words.length, CAP.of(onlyType[0], want || words.length)) : want || words.length;
  // Tổng hợp (mix) trộn mọi dạng, 'blank' gấp đôi; Trắc nghiệm chỉ có ba dạng chọn đáp án
  const types = onlyType ? onlyType : mix ? ['ko2vi', 'vi2ko', 'blank', 'blank', 'listen', 'type', 'order', 'trans'] : ['ko2vi', 'vi2ko', 'blank'];
  let qs = [], bal = 0; const cnt = {}; const used = new Map(), since = old ? old.since : Date.now();
  // một câu hỏi cho từ w, ưu tiên dạng từ này chưa gặp trong lượt
  const make = w => {
    const had = used.get(w) || used.set(w, new Set()).get(w);
    const can = types.filter(x => !CAP.full(x, cnt)), free = can.filter(x => !had.has(x)), from = free.length ? free : can.length ? can : types;
    let t = from[Math.random() * from.length | 0];
    // Nghe và gõ, cả hai: chia đều gõ từ và gõ câu
    if (onlyType && onlyType.length > 1) { t = bal < 0 || !bal && Math.random() < .5 ? 'dict' : 'listen'; if (t === 'dict' && (CAP.full(t, cnt) || !w.ex.some(dictFit))) t = 'listen'; bal += t === 'dict' ? 1 : -1; }
    if (t === 'blank' && !(w.ex[0] && w.ex.some(e => blankSentence(e.ko, w.word)))) t = had.has('ko2vi') ? 'vi2ko' : 'ko2vi';
    if (t === 'trans' && !w.ex.some(e => e.ko && e.vi)) t = 'vi2ko';
    if (t === 'order' && !w.ex.some(e => Arr.fit(e))) t = 'vi2ko';
    if (t === 'dict' && !w.ex.some(dictFit)) t = 'listen';
    had.add(t); cnt[t] = (cnt[t] || 0) + 1;
    return { w, t, e: t === 'dict' ? Sent.fresh(w, w.ex.filter(dictFit), 'd') : t === 'order' ? Sent.fresh(w, w.ex.filter(e => Arr.fit(e)), 'o') : t === 'trans' ? shuffle(w.ex.filter(e => e.ko && e.vi))[0] : t === 'blank' ? shuffle(w.ex.filter(e => blankSentence(e.ko, w.word)))[0] : null };
  };
  // Làm tiếp bài dở: dựng lại đúng các câu đã lưu
  const load = ({ w: id, t, x, m, f }) => {
    if (m) { const set = m.map(k => ST.words[k]).filter(w => w && !w.del && w.vi); return set.length > 1 && { t: 'match', set, ...PR.flags(f) }; }
    const w = ST.words[id]; if (!w || w.del) return null;
    let e = x >= 0 ? w.ex[x] : null;
    if (t === 'blank' && !(e && blankSentence(e.ko, w.word)) || t === 'trans' && !(e && e.ko && e.vi) || t === 'order' && !Arr.fit(e)) { t = 'ko2vi'; e = null; }
    if (t === 'dict' && !dictFit(e)) { t = 'listen'; e = null; }
    return { w, t, e, ...PR.flags(f) };
  };
  if (!old) {
    // Lượt đầu: mỗi từ một câu (hỏi được nhiều từ nhất). Còn chỗ thì từ hay sai, bấm Khó được hỏi thêm dạng khác
    let order = practiceOrder(words, N);
    // Sắp xếp câu, nghe viết lại câu: sau các từ vừa sai là từ còn câu chưa làm bao giờ, rồi tới câu làm lâu nhất, để mỗi lượt là câu mới
    const K = onlyType && onlyType.length === 1 && { order: 'o', dict: 'd' }[onlyType[0]];
    if (K) {
      const ok = K === 'o' ? e => Arr.fit(e) : dictFit, m = Sent.m[K], at = new Map(words.map(w => [w, Math.min(...w.ex.filter(ok).map(e => m[Sent.k(w, e)] || 0))]));
      const h = Math.min(order.filter(w => w.miss > 0).length, Math.max(1, Math.round(N * .3)));
      order = [...order.slice(0, h), ...order.slice(h).sort((a, b) => at.get(a) - at.get(b))];
    }
    qs.push(...missFirst(shuffle(order.slice(0, N))).map(make));
    const tough = [...order].sort((a, b) => practiceScore(b) - practiceScore(a));
    if (want) while (qs.length < N && order.length) for (const w of tough) { if (qs.length >= N) break; qs.push(make(w)); }
    else if (!onlyType) qs.push(...tough.filter(w => hardScore(w) > 0).slice(0, Math.ceil(words.length * 0.4)).map(make));
    // Luyện từ của hôm nay: thỉnh thoảng chèn một câu nối từ (5 cặp)
    const mw = words.filter(w => w.vi);
    if (mix && TODAY_SRC.includes(String(src).split('-')[0]) && mw.length >= 4) {
      for (let k = 12; k <= qs.length; k += 13) qs.splice(k, 0, { t: 'match', set: missFirst(shuffle(mw)).slice(0, 5) });
    }
  }
  let i = 0, score = 0, wrongs = [];
  if (old) { [qs, i] = PR.resume(old.q.map(load), old.i); score = old.score; wrongs = old.wr.map(k => ST.words[k]).filter(Boolean); }
  const keep = () => {
    const first = qs.filter(q => q.graded).length; if (!first) return;
    PR.put(id, { i, score, since, done: first, n: qs.length, good: score, wr: [...new Set(wrongs)].map(w => w.id), q: qs.map(q => q.t === 'match' ? { m: q.set.map(w => w.id), f: PR.pack(q) } : { w: q.w.id, t: q.t, x: q.e ? q.w.ex.indexOf(q.e) : -1, f: PR.pack(q) }) });
  };
  const T = { match: 'Nối từ', ko2vi: 'Chọn nghĩa đúng', vi2ko: 'Chọn từ ' + LC.name + '', blank: 'Điền vào chỗ trống', listen: 'Nghe và gõ từ', dict: 'Nghe và gõ câu', type: 'Gõ từ ' + LC.name + '', order: 'Sắp xếp câu', trans: 'Dịch câu sang ' + LC.name + '' };
  function render() {
    if (i >= qs.length) return finish();
    keep();
    const { w, t } = qs[i];
    if (t === 'match') return renderMatch();
    let body = '', opts = [];
    if (t === 'ko2vi') { body = `<div class="qprompt ko">${esc(w.word)}</div>`; opts = shuffle([w.vi, ...distract(w, words, 'vi')]); }
    if (t === 'vi2ko') { body = `<div class="qprompt s">${viHtml(w)}</div>`; opts = shuffle([w.word, ...distract(w, words, 'word')]); }
    if (t === 'listen') { body = `<button class="say say-main" style="width:80px;height:80px;font-size:36px;margin:10px auto" onclick="TTS.speak('${esc(w.word).replace(/'/g, '')}');const a=$('#ans');a&&!a.disabled&&a.focus()">🔊</button><div class="muted small">Chạm loa để nghe lại <span class="kbd">Tab</span></div><div class="muted small hint-vi hid" style="margin-top:8px" title="Chạm để xem nghĩa" onclick="this.classList.toggle('hid')">${viHtml(w)}</div>`; setTimeout(() => TTS.speak(w.word), 250); }
    if (t === 'dict') { const e = qs[i].e; body = `<button class="say say-main" style="width:80px;height:80px;font-size:36px;margin:10px auto" data-t="${esc(e.ko)}" onclick="DRate.say(this.dataset.t);const a=$('#ans');a&&!a.disabled&&a.focus()">🔊</button><div class="muted small">Chạm loa để nghe lại <span class="kbd">Tab</span></div>${DRate.html()}${e.vi ? `<div class="muted small hint-vi hid" style="margin-top:8px" title="Chạm để xem nghĩa" onclick="this.classList.toggle('hid')">${esc(e.vi)}</div>` : ''}`; setTimeout(() => DRate.say(e.ko), 250); }
    if (t === 'blank') {
      const e = qs[i].e; const b = blankSentence(e.ko, w.word);
      body = `<div class="qprompt s ko">${esc(b.text)}</div><div class="muted small hint-vi hid" title="Chạm để xem nghĩa" onclick="this.classList.toggle('hid')">${esc(e.vi)}</div>`;
      opts = shuffle([w.word, ...distract(w, words, 'word')]);
    }
    if (t === 'trans') body = `<div class="qprompt s">${esc(qs[i].e.vi)}</div><div class="muted small">Gợi ý: dùng từ “${esc(w.word)}”</div>`;
    if (t === 'order') { Arr.set(qs[i].e); body = `<div class="qprompt s">${esc(qs[i].e.vi)}</div>`; }
    if (t === 'type') body = `<div class="qprompt s">${viHtml(w)}</div>`;
    app().innerHTML = `${topBar(T[t], back, `<span class="muted">${i + 1}/${qs.length}</span>`)}
      <div class="progress"><i style="width:${i / qs.length * 100}%"></i></div>
      <div class="card qbox"><button class="qstar abs ${w.star ? 'on' : ''}" title="Đánh dấu từ này cần ôn lại" onclick="Quiz.star(this)">${w.star ? '★' : '☆'}</button>${body}
        ${t === 'order' ? Arr.html : t === 'trans' || t === 'dict' ? `<textarea class="inp ko" id="ans" rows="2" autocomplete="off" autocapitalize="off" placeholder="${t === 'dict' ? 'Gõ câu vừa nghe…' : `Gõ câu ${LC.name}… (Enter để xem đáp án)`}" ${LANG === 'en' ? 'autocorrect="off" spellcheck="false"' : ''} style="margin-top:16px;font-size:18px"></textarea><button class="btn primary block" style="margin-top:10px" onclick="Quiz.check()">Kiểm tra <span class="kbd">Enter</span></button>`
        : t === 'type' || t === 'listen' ? `<input class="inp ko" id="ans" autocomplete="off" autocapitalize="off" placeholder="${LANG === 'zh' ? 'Gõ chữ Hán hoặc pinyin…' : t === 'listen' ? 'Gõ từ vừa nghe…' : 'Gõ ' + LC.name + '…'}" ${LANG === 'en' ? 'autocorrect="off" spellcheck="false"' : ''} style="margin-top:16px;font-size:20px;text-align:center" onkeydown="if(event.key==='Enter'&&!event.isComposing){event.preventDefault();Quiz.check()}"><button class="btn primary block" style="margin-top:10px" onclick="Quiz.check()">Kiểm tra</button>`
        : `<div class="opts">${opts.map(o => `<button class="opt ${t === 'ko2vi' ? '' : 'ko'}" data-v="${esc(o)}" onclick="Quiz.pick(this)">${t === 'ko2vi' && LANG === 'zh' ? viHtml(allWords().find(x => x.vi === o) || { vi: o }) : esc(o)}</button>`).join('')}</div>`}
        <div id="fb" style="margin-top:12px"></div></div>`;
    qnav(i, goQ);
    if (t === 'order') Arr.draw();
    if (['type', 'listen', 'dict', 'trans'].includes(t)) setTimeout(() => $('#ans') && $('#ans').focus(), 100);
  }
  function feedback(ok, w) {
    $$('.hint-vi.hid').forEach(x => x.classList.remove('hid'));
    const q = qs[i];
    if (!q.graded) { if (!q.retry && !q.again) { if (ok) { score++; markRight(w, since); } else { wrongs.push(w); markWrong(w); } } if (!ok) requeue(qs, i, onlyType ? {} : make(q.w)); markAsked(q.w); if (q.t === 'order') Sent.log('o', w, q.e, since); if (q.t === 'trans') Sent.log('t', w, q.e); if (q.t === 'dict') Sent.log('d', w, q.e, since); q.graded = true; keep(); }
    $('#fb').innerHTML = `<div style="font-weight:700;color:${ok ? '#4d9a6c' : '#c35f5f'}">${ok ? '✓ Chính xác!' : '✗ Chưa đúng'}</div>
      <div class="ko" style="margin-top:4px"><b>${esc(w.word)}</b>${LANG === 'zh' && w.py ? ` <span class="muted">${esc(w.py)}</span>` : LANG === 'en' && EN.ipaOf(w) ? ` <span class="muted ipa">${esc(EN.ipaOf(w))}</span>` : ''} — ${viHtml(w)} <button class="say" style="width:28px;height:28px;font-size:13px" onclick="TTS.speak('${esc(w.word).replace(/'/g, '')}')">🔊</button></div>
      ${['blank', 'order'].includes(qs[i].t) && qs[i].e ? `<div class="qfull"><div class="ko" data-lk="${esc(qs[i].e.ko)}" data-lv="${esc(qs[i].e.vi || '')}">${exLookHtml(qs[i].e.ko, w.word)} <button class="say" style="width:28px;height:28px;font-size:13px" onclick="TTS.speak(this.dataset.t)" data-t="${esc(qs[i].e.ko)}">🔊</button></div><div class="small muted">${esc(qs[i].e.vi || '')}</div></div>` : ''}
      ${!ok && qs[i].t === 'order' ? '<button class="btn block" style="margin-top:12px" onclick="Quiz.retry()">↺ Xếp lại <span class="kbd">Cách</span></button>' : ''}${$('#ans') ? `<button class="btn block" style="margin-top:12px" onclick="Quiz.retry()">✏️ Viết lại <span class="kbd">Cách</span></button>` : ''}
      <button class="btn primary block" style="margin-top:${$('#ans') || !ok && qs[i].t === 'order' ? 8 : 12}px" id="nextq" onclick="Quiz.next()">Tiếp tục <span class="kbd">Enter</span></button>`;
    q.t === 'dict' ? DRate.say(q.e.ko) : TTS.speak(q.e ? q.e.ko : w.word);
    if ($('#ans')) Rewrite.arm($('#ans'), Quiz.retry);
    else setTimeout(() => $('#nextq') && $('#nextq').focus(), 50);
  }
  Quiz.pick = el => {
    if ($('.opt.ok,.opt.bad')) return;
    const { w, t } = qs[i]; const right = t === 'ko2vi' ? w.vi : w.word;
    const ok = el.dataset.v === right;
    $$('.opt').forEach(b => { if (b.dataset.v === right) b.classList.add('ok'); });
    if (!ok) el.classList.add('bad');
    feedback(ok, w);
  };
  Quiz.check = () => {
    if (qs[i] && qs[i].t === 'order') {
      if (Arr.locked) return; if (!Arr.full) return toast('Chị xếp hết các từ trước nhé');
      const ok = Arr.ok(qs[i].e); Arr.draw(ok ? 'ok' : 'bad'); return feedback(ok, qs[i].w);
    }
    const inp = $('#ans'); if (!inp || inp.disabled || inp.dataset.done) return;
    const { w, t, e } = qs[i]; const norm = s => (LANG === 'en' ? s.toLowerCase().replace(/[’']/g, '').replace(/\b(sb|sth|someone|something|somebody|one's|ones)\b/g, '') : s).normalize('NFC').replace(/\(.*?\)/g, '').replace(/[\s.?!\-~,]/g, '');
    if (t === 'dict') {
      const low = s => LANG === 'en' ? s.toLowerCase() : s, a = low(inp.value), b = low(e.ko); let sim = similarity(a, b);
      // Gõ bằng pinyin (Trung) hoặc toàn kana (Nhật) cũng được
      if (LANG === 'zh' && ZH.dict && /[a-z]/i.test(a) && !/[\u3400-\u9fff]/.test(a)) sim = similarity(ZH.plain(a), ZH.plainOf(e.ko));
      if (LANG === 'ja' && !JA.hasKanji(a)) sim = Math.max(sim, similarity(JA.hira(a), JA.hira(JA.tokens(e.ko).map(x => x.r || x.t).join(''))));
      const ok = sim >= .9, pc = Math.min(sim < 1 ? 99 : 100, Math.round(sim * 100));
      inp.disabled = true; inp.style.borderColor = ok ? 'var(--green)' : 'var(--red)';
      feedback(ok, w);
      $('#fb').insertAdjacentHTML('afterbegin', `${sim < 1 && inp.value.trim() && !(LANG === 'zh' && !/[\u3400-\u9fff]/.test(a)) && !(LANG === 'ja' && !JA.hasKanji(a) && JA.hasKanji(b)) ? `<div class="cmpb"><small>Câu của chị</small><div class="ko diff">${diffHtml(low(inp.value.trim()), b)}</div></div>` : ''}<div class="ansb"><small>Đáp án · giống ${pc}%</small><div class="ex-ans ko" data-lk="${esc(e.ko)}" data-lv="${esc(e.vi || '')}">${exLookHtml(e.ko, w.word)} <button class="say" style="width:28px;height:28px;font-size:13px" onclick="DRate.say(this.dataset.t)" data-t="${esc(e.ko)}">🔊</button></div></div>`);
      return;
    }
    if (t === 'trans') {
      const { sim, ans } = fairTrans(inp.value, e.ko), ok = sim >= 0.85;
      inp.disabled = true; inp.style.borderColor = ok ? 'var(--green)' : 'var(--red)';
      feedback(ok, w);
      $('#fb').insertAdjacentHTML('afterbegin', `${sim === 1 || !inp.value.trim() ? '' : `<div class="cmpb"><small>Câu của chị</small><div class="ko diff">${diffHtml(inp.value, ans)}</div></div>`}<div class="ansb"><small>Đáp án · giống ${Math.round(sim * 100)}%</small><div class="ex-ans ko" data-lk="${esc(e.ko)}" data-lv="${esc(e.vi || '')}">${exLookHtml(e.ko, w.word)}</div></div>`);
      return;
    }
    // Bản tiếng Trung: gõ chữ Hán hoặc pinyin (không cần dấu thanh)
    const ok = norm(inp.value) === norm(w.word) || (w.form && norm(inp.value) === norm(w.form)) || (t === 'listen' && LANG === 'ja' && w.kana && norm(inp.value) === norm(w.kana)) || (LANG === 'zh' && /[a-z]/i.test(inp.value) && ZH.plain(inp.value) === ZH.plain(w.py || ZH.pinyin(w.word)));
    inp.disabled = true; inp.style.borderColor = ok ? 'var(--green)' : 'var(--red)';
    feedback(ok, w);
  };
  // Viết lại sau khi sai: gõ lại cho nhớ (câu vẫn tính là sai lần đầu)
  Quiz.retry = keep => {
    if (qs[i].t === 'order') { qs[i].retry = true; $('#fb').innerHTML = ''; Arr.reset(); return; }
    const inp = $('#ans'); if (!inp) return;
    qs[i].retry = true; $('#fb').innerHTML = ''; Rewrite.open(inp, keep);
  };
  Quiz.next = () => { i++; render(); };
  function goQ(d) { if (i + d >= 0) { i += d; render(); } }
  Quiz.star = btn => { const w = qs[i].w; if (!w) return; w.star = w.star ? 0 : 1; touch(w); save(); btn.classList.toggle('on', !!w.star); btn.textContent = w.star ? '★' : '☆'; toast(w.star ? 'Đã đánh dấu ⭐ — xem lại ở Luyện tập → “Đánh dấu ôn lại”' : 'Đã bỏ đánh dấu'); };
  const qkey = e => {
    if (Modal.isOpen()) return;
    // Sắp xếp câu: số chọn từ, ⌫ bỏ từ cuối, Enter kiểm tra
    if (qs[i] && qs[i].t === 'order' && !$('#nextq') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (/^[1-9]$/.test(e.key)) { e.preventDefault(); return Arr.put(+e.key - 1); }
      if (e.key === 'Backspace') { e.preventDefault(); return Arr.back(); }
      if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); e.stopPropagation(); return Quiz.check(); }
    }
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return;
    // Enter lần 1: xem đáp án · Enter lần 2: câu tiếp theo
    if ($('#nextq')) { e.preventDefault(); e.stopPropagation(); Quiz.next(); }
    else if (e.target.id === 'ans' && e.target.tagName === 'TEXTAREA') { e.preventDefault(); Quiz.check(); }
  };
  document.addEventListener('keydown', qkey, true); cleanup = () => { alive = false; document.removeEventListener('keydown', qkey, true); };
  // Câu nối từ trong bài trắc nghiệm
  let msel = null, mbad = 0, alive = true;
  function renderMatch() {
    const set = qs[i].set; msel = null; mbad = 0;
    app().innerHTML = `${topBar('Nối từ', back, `<span class="muted">${i + 1}/${qs.length}</span>`)}
      <div class="progress"><i style="width:${i / qs.length * 100}%"></i></div>
      <div class="card qbox"><p class="small muted center" style="margin-top:0">Chạm một từ ${LC.name} rồi chạm nghĩa của nó</p>
      <div class="match"><div class="col">${shuffle(set).map(w => `<button class="tile ko" data-id="${w.id}" data-s="k" onclick="Quiz.mtap(this)">${esc(w.word)}</button>`).join('')}</div>
      <div class="col">${shuffle(set).map(w => `<button class="tile" data-id="${w.id}" data-s="v" onclick="Quiz.mtap(this)">${viHtml(w)}</button>`).join('')}</div></div>
      <div id="fb" style="margin-top:12px"></div></div>`;
    qnav(i, goQ);
  }
  Quiz.mtap = el => {
    if (el.classList.contains('ok')) return;
    if (el.dataset.s === 'k') TTS.speak(el.textContent);
    if (!msel || msel.dataset.s === el.dataset.s) { $$('.tile.sel').forEach(x => x.classList.remove('sel')); msel = el; el.classList.add('sel'); return; }
    if (msel.dataset.id === el.dataset.id) {
      msel.classList.add('ok'); el.classList.add('ok'); msel = null; markRight(ST.words[el.dataset.id], since);
      if ($$('.tile:not(.ok)').length === 0) {
        if (!qs[i].graded) { if (mbad) requeue(qs, i); else if (!qs[i].again) score++; qs[i].graded = true; keep(); }
        const at = i; setTimeout(() => { if (alive && i === at) Quiz.next(); }, 700);
      }
    } else {
      mbad++; const a = msel; a.classList.add('bad'); el.classList.add('bad');
      const ww = ST.words[a.dataset.s === 'k' ? a.dataset.id : el.dataset.id]; if (ww) { wrongs.push(ww); markWrong(ww); }
      setTimeout(() => { a.classList.remove('bad', 'sel'); el.classList.remove('bad'); }, 450); msel = null;
    }
  };
  function finish() {
    PR.del(id);
    const total = qs.filter(x => !x.again).length;
    const pct = Math.round(score / total * 100);
    app().innerHTML = `${topBar('Kết quả', back)}<div class="card done-box"><div class="big">${pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div>
      <h2>${score}/${total} câu đúng</h2>
      ${wrongs.length ? `<p class="muted">Các từ làm sai đã được đưa vào “cần ôn”:</p><div class="wlist" style="text-align:left">${[...new Set(wrongs)].map(wordRow).join('')}</div>` : '<p class="muted">Tuyệt vời, không sai câu nào!</p>'}
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" onclick="route()">Làm lượt mới</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`;
    redoBar(qs, () => { i = 0; score = 0; wrongs = []; render(); });
  }
  render();
}

/* ---------- Nối từ ---------- */
// Chạy liền một mạch: cặp nối đúng biến mất, từ mới lấp vào chỗ trống cho tới hết, không chia lượt
function Match(words, back, id, old) {
  const live = ids => ids.map(k => ST.words[k]).filter(w => w && !w.del && w.vi);
  const all = old ? live(old.all) : missFirst(shuffle(words.filter(w => w.vi))), left = new Set(old ? live(old.left) : all);
  const since = old ? old.since : Date.now();
  const PER = 5; let queue = [], done = all.length - left.size, sel = null, start = Date.now() - (old ? old.ms : 0), mistakes = old ? old.mistakes : 0, timer, alive = true;
  const keep = () => { if (done && done < all.length) PR.put(id, { since, mistakes, ms: Date.now() - start, all: all.map(w => w.id), left: [...left].map(w => w.id), done, n: all.length }); };
  const tile = (w, s) => `<button class="tile ${s === 'k' ? 'ko' : ''}" data-id="${w.id}" data-s="${s}" onclick="Match.tap(this)">${s === 'k' ? esc(w.word) : viHtml(w)}</button>`;
  function render() {
    queue = [...left]; const set = queue.splice(0, PER);
    if (!set.length) return finish();
    app().innerHTML = `${topBar('Nối từ', back, `<span class="muted" id="tm">0s</span>`)}
      <div class="progress"><i id="mbar" style="width:${done / all.length * 100}%"></i></div>
      <p class="small muted center">Chạm một từ ${LC.name} rồi chạm nghĩa của nó · <span id="mcnt">${done}/${all.length}</span></p>
      <div class="match"><div class="col">${shuffle(set).map(w => tile(w, 'k')).join('')}</div>
      <div class="col">${shuffle(set).map(w => tile(w, 'v')).join('')}</div></div>`;
  }
  // Chờ trống ít nhất 2 chỗ rồi mới lấp, để cặp mới không lộ đáp án
  function refill() {
    if (!alive) return;
    const gapK = $$('.tile.ok[data-s="k"]'), gapV = $$('.tile.ok[data-s="v"]');
    if (!queue.length || gapK.length < Math.min(2, queue.length)) return;
    const next = queue.splice(0, gapK.length);
    const put = (gaps, s) => shuffle([...gaps]).slice(0, next.length).forEach((g, k) => g.outerHTML = tile(next[k], s));
    put(gapK, 'k'); put(gapV, 'v');
  }
  Match.tap = el => {
    if (el.classList.contains('ok')) return;
    if (el.dataset.s === 'k') TTS.speak(el.textContent);
    if (!sel || sel.dataset.s === el.dataset.s) { $$('.tile.sel').forEach(x => x.classList.remove('sel')); sel = el; el.classList.add('sel'); return; }
    if (sel.dataset.id === el.dataset.id) {
      sel.classList.remove('sel'); sel.classList.add('ok'); el.classList.add('ok'); sel = null;
      const w = ST.words[el.dataset.id]; left.delete(w); markRight(w, since); done++; keep(); $('#mbar').style.width = done / all.length * 100 + '%'; $('#mcnt').textContent = done + '/' + all.length;
      if (done === all.length) setTimeout(() => alive && finish(), 350); else setTimeout(refill, 350);
    } else {
      mistakes++; const a = sel; a.classList.add('bad'); el.classList.add('bad');
      markWrong(ST.words[a.dataset.s === 'k' ? a.dataset.id : el.dataset.id]);
      setTimeout(() => { a.classList.remove('bad', 'sel'); el.classList.remove('bad'); }, 450); sel = null;
    }
  };
  function finish() {
    clearInterval(timer); PR.del(id);
    const s = Math.round((Date.now() - start) / 1000);
    app().innerHTML = `${topBar('Nối từ', back)}<div class="card done-box"><div class="big">🎉</div><h2>Hoàn thành ${all.length} từ</h2>
      <p class="muted">Thời gian ${s} giây · sai ${mistakes} lần</p>
      <div class="row" style="justify-content:center"><button class="btn primary" onclick="route()">Chơi lại</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`;
  }
  timer = setInterval(() => { const t = $('#tm'); if (t) t.textContent = Math.round((Date.now() - start) / 1000) + 's'; }, 1000);
  cleanup = () => { alive = false; clearInterval(timer); };
  render();
}

/* ---------- Dịch câu ---------- */
let transDir = 'vk';
function Trans(words, back, id, old) {
  const since = old ? old.since : Date.now();
  // mỗi từ một câu
  let items = old ? [] : missFirst(shuffle(Sent.batch(words, 10)), x => x.w);
  items.forEach(x => markAsked(x.w));
  let i = 0, good = 0;
  if (old) {
    [items, i] = PR.resume(old.q.map(q => { const w = ST.words[q.w], e = w && !w.del && w.ex[q.x]; return e && e.ko && e.vi ? { w, e, ...PR.flags(q.f) } : null; }), old.i);
    good = old.good; transDir = old.dir;
  }
  if (!items.length) { app().innerHTML = `${topBar('Dịch câu', back)}<div class="empty">Các từ này chưa có câu ví dụ.</div>`; return; }
  const keep = () => {
    const n = items.filter(x => x.graded).length;
    if (n) PR.put(id, { i, good, since, dir: transDir, done: n, n: items.length, q: items.map(x => ({ w: x.w.id, x: x.w.ex.indexOf(x.e), f: PR.pack(x) })) });
  };
  function render() {
    if (i >= items.length) return finish();
    keep();
    const { w, e } = items[i];
    const vk = transDir === 'vk';
    app().innerHTML = `${topBar('Dịch câu', back, `<div class="seg"><button class="${vk ? 'on' : ''}" onclick="transDir='vk';Trans.r()">Việt→${LC.ab}</button><button class="${vk ? '' : 'on'}" onclick="transDir='kv';Trans.r()">${LC.ab}→Việt</button></div>`)}
      <div class="progress"><i style="width:${i / items.length * 100}%"></i></div>
      <div class="card qbox" style="text-align:left">
        <div class="small muted">${vk ? 'Dịch sang ' + LC.name + '' : 'Dịch sang tiếng Việt'} · câu ${i + 1}/${items.length}</div>
        <div class="qprompt s ${vk ? '' : 'ko'}" style="text-align:left">${esc(vk ? e.vi : e.ko)} ${vk ? '' : `<button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(e.ko)}">🔊</button>`}</div>
        <button class="btn sm ghost" onclick="this.outerHTML='<span class=&quot;chip tp ko&quot;>${esc(w.word).replace(/'/g, '')} = ${viHtml(w).replace(/'/g, '')}</span>'">💡 Gợi ý từ vựng</button>
        <textarea class="inp ${vk ? 'ko' : ''}" id="tans" style="margin-top:12px;font-size:17px" placeholder="${vk ? 'Gõ câu ' + LC.name + '… (Enter để xem đáp án)' : 'Gõ bản dịch… (Enter để xem đáp án)'}"></textarea>
        <button class="btn primary block" id="tchk" style="margin-top:10px" onclick="Trans.check()">Xem đáp án <span class="kbd">Enter</span></button>
        <div id="tfb"></div></div>`;
    const card = $('.qbox'); card.insertAdjacentHTML('afterbegin', `<button class="qstar abs ${w.star ? 'on' : ''}" title="Đánh dấu câu này cần ôn lại" onclick="Trans.star(this)">${w.star ? '★' : '☆'}</button>`);
    shown = false; graded = false;
    qnav(i, d => { if (i + d >= 0) { i += d; render(); } });
    const ta = $('#tans'); ta.focus();
    ta.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); ev.stopPropagation(); shown ? Trans.next() : Trans.check(); } });
  }
  let shown = false, graded = false;
  Trans.star = btn => { const w = items[i].w; w.star = w.star ? 0 : 1; touch(w); save(); btn.classList.toggle('on', !!w.star); btn.textContent = w.star ? '★' : '☆'; toast(w.star ? 'Đã đánh dấu ⭐ — xem lại ở Luyện tập → “Đánh dấu ôn lại”' : 'Đã bỏ đánh dấu'); };
  Trans.retry = keep => { if (!shown) return; shown = false; $('#tfb').innerHTML = ''; Rewrite.open($('#tans'), keep); const b = $('#tchk'); if (b) b.style.display = ''; };
  Trans.next = () => { i++; render(); };
  const tkey = ev => {
    if (!document.getElementById('tans')) { document.removeEventListener('keydown', tkey); return; }
    if (Modal.isOpen && Modal.isOpen()) return;
    if (ev.key === 'Enter' && shown && ev.target.id !== 'tans') { ev.preventDefault(); Trans.next(); }
  };
  document.addEventListener('keydown', tkey);
  cleanup = () => document.removeEventListener('keydown', tkey);
  Trans.r = render;
  Trans.check = () => {
    const { w, e } = items[i]; const vk = transDir === 'vk';
    const mine = $('#tans').value.trim(); const ans = vk ? e.ko : e.vi;
    const fair = vk && mine ? fairTrans(mine, ans) : { sim: mine ? similarity(mine, ans) : 0, ans }, sim = fair.sim;
    const ok = mine && sim >= (vk ? .85 : .6);
    const cur = items[i];
    if (!graded && !cur.graded) { graded = true; Sent.log('t', w, e); if (!ok) requeue(items, i); if (!cur.again) { if (ok) { good++; markRight(w, since); } else markWrong(w); } cur.graded = true; keep(); }
    $('#tans').readOnly = true;
    shown = true;
    const b = $('#tchk'); if (b) b.style.display = 'none';
    $('#tfb').innerHTML = `<hr class="sep"><div class="tres ${ok ? 'ok' : 'bad'}">${!mine ? 'Bạn chưa gõ câu trả lời' : ok ? `Đúng rồi! (${Math.round(sim * 100)}% giống)` : `Chưa đúng (${Math.round(sim * 100)}% giống)`}</div>
      ${mine ? `<div class="cmpb"><small>Câu của chị</small><div class="diff ${vk ? 'ko' : ''}">${diffHtml(mine, fair.ans)}</div></div>` : ''}
      <div class="ansb"><small>Đáp án</small>
      <div class="ex-ans ${vk ? 'ko' : ''}" ${vk ? '' : ''} data-lk="${esc(e.ko)}" data-lv="${esc(e.vi)}">${vk ? exLookHtml(e.ko, w.word) : esc(ans)} ${`<button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(e.ko)}">🔊</button>`}</div>
      ${vk ? '' : `<div class="ko small" data-lk="${esc(e.ko)}" data-lv="${esc(e.vi)}" style="margin-top:4px">${exLookHtml(e.ko, w.word)}</div>`}</div>
      <div class="row" style="margin-top:12px"><button class="btn block grow ghost" onclick="Trans.retry()">✏️ Viết lại <span class="kbd">Cách</span></button><button class="btn block grow primary" onclick="Trans.next()">Câu tiếp theo <span class="kbd">Enter</span></button></div>`;
    Rewrite.arm($('#tans'), Trans.retry); TTS.speak(e.ko);
  };
  function finish() {
    PR.del(id);
    const total = items.filter(x => !x.again).length;
    app().innerHTML = `${topBar('Dịch câu', back)}<div class="card done-box"><div class="big">📝</div><h2>${good}/${total} câu đúng</h2>
      <div class="row" style="justify-content:center"><button class="btn primary" onclick="route()">Lượt mới</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`;
    redoBar(items, () => { i = 0; good = 0; render(); });
  }
  render();
}
// Dịch câu không tính dấu câu (Kiss 29/12), mọi tiếng. Giữ % vì đọc thành chữ. NFC: chữ Hàn trong tệp từ Mac có khi bị tách rời ㄱ+ㅏ, nhìn giống mà so không khớp
const PUNCT = /[~～^`´]|(?![%％])\p{P}/u, noPunct = s => String(s).normalize('NFC').replace(new RegExp(PUNCT, 'gu'), '');
// Chấm dịch câu: dư hay thiếu chủ ngữ "tôi" (저는, 나는 đầu câu; tiếng Nhật 私は) hoặc đặt ở chỗ khác đều không tính lỗi (chị chốt 02/01/2027).
// Trả về độ giống và câu đáp án để so chữ: có 저는 ở đúng chỗ chị gõ, không có nếu chị không gõ. Không dùng cho bài nghe viết.
function fairTrans(mine, ans) {
  mine = String(mine).normalize('NFC').trim(); ans = String(ans).normalize('NFC').trim(); const sim = similarity(mine, ans);
  if (LANG !== 'ko' && LANG !== 'ja' || !mine || sim === 1) return { sim, ans };
  let bare, out;
  if (LANG === 'ja') {
    const re = /(私|わたし)は、?/g; bare = s => s.replace(re, ''); out = bare(ans);
    const h = mine.match(/^(私|わたし)は、?/); if (h) out = h[0] + out;
  } else {
    const me = (t, k) => /^저는[,.]?$/.test(t) || k === 0 && /^나는[,.]?$/.test(t), T = s => s.split(/\s+/); bare = s => T(s).filter((t, k) => !me(t, k)).join(' ');
    const a = T(bare(ans)); T(mine).forEach((t, k) => { if (me(t, k)) a.splice(Math.min(k, a.length), 0, t); }); out = a.join(' ');
  }
  const s = similarity(bare(mine), bare(ans)); return s > sim ? { sim: s, ans: out } : { sim, ans };
}
function similarity(a, b) {
  const n = s => noPunct(s).replace(/\s/g, '');
  a = n(a); b = n(b); if (!a || !b) return 0;
  const d = lev(a, b); return 1 - d / Math.max(a.length, b.length);
}
function lev(a, b) {
  const m = a.length, n = b.length; let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
  return p[n];
}
// Tô màu khác biệt theo từng ký tự: xanh = thiếu (cần thêm), đỏ = thừa/sai. Dấu câu không so sánh: giữ nguyên dấu chị gõ, không báo dấu thiếu
function diffHtml(mine, ans) {
  // k = ký tự đem so ('' = bỏ qua): dấu câu bỏ, gạch nối tính như dấu cách, nhiều dấu cách liền nhau tính một
  const keys = s => { let sp = true; return [...String(s).normalize('NFC')].map(t => { const w = /[\s\-–—‑]/.test(t); const k = w ? (sp ? '' : ' ') : PUNCT.test(t) ? '' : t; if (w || k) sp = w; return { t, k }; }); };
  const A = keys(mine), a = A.map((x, p) => ({ ...x, p })).filter(x => x.k), b = keys(ans).filter(x => x.k);
  while (a.length && a[a.length - 1].k === ' ') a.pop(); while (b.length && b[b.length - 1].k === ' ') b.pop();
  const m = a.length, n = b.length, cjk = LANG === 'zh' || LANG === 'ja', near = p => [A[p - 1], A[p], A[p + 1]].some(x => x && PUNCT.test(x.t));
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) dp[i][j] = a[i].k === b[j].k ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  let i = 0, j = 0, q = 0, out = '';
  const upto = p => { while (q < p) out += esc(A[q++].t); };   // dấu câu chị gõ
  const take = del => { const x = a[i++]; upto(x.p); q = x.p + 1; out += del && !(x.k === ' ' && (cjk || near(x.p))) ? `<del>${esc(x.t)}</del>` : esc(x.t); };
  const add = () => { const x = b[j++]; if (x.k === ' ' && (cjk || near(q))) return; out += `<ins>${esc(x.t)}</ins>`; };
  while (i < m && j < n) { if (a[i].k === b[j].k) { take(); j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) take(true); else add(); }
  while (i < m) take(true);
  while (j < n) add();
  upto(A.length);
  return out;
}
