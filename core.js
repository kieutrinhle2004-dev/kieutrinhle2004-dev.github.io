/* ===== Lõi: dữ liệu, lưu trữ, SRS kiểu Anki, phát âm, tiện ích ===== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
// Chuẩn hoá để tìm kiếm: chữ thường, bỏ dấu tiếng Việt, đ → d
const fold = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').normalize('NFC');
// Tìm tiếng Việt: có dấu thì so có dấu; khớp nguyên từ được 2 điểm, khớp một phần (≥4 ký tự) được 1 điểm
function viHit(text, raw) {
  raw = String(raw || '').trim().toLowerCase(); if (!raw) return 0;
  const accent = fold(raw) !== raw.normalize('NFC');
  const T = accent ? String(text || '').toLowerCase().normalize('NFC') : fold(text), Q = accent ? raw.normalize('NFC') : fold(raw);
  const esc = Q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp('(^|[^\\p{L}])' + esc + '($|[^\\p{L}])', 'u').test(T)) return 2;
  return Q.length >= 4 && T.includes(Q) ? 1 : 0;
}
const foldKo = t => fold(t).replace(/[-~()\[\]\s·/]/g, '');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const MIN = 60e3, DAY = 864e5;

const DEFAULT_SETTINGS = {
  newPerDay: 20, revPerDay: 200, dayStartHour: 0, eveningHour: 17,
  faces: {
    view: { front: ['word'], back: ['word', 'vi', 'zh', 'en', 'ex', 'compounds', 'topik'] },
    kv: { front: ['word'], back: ['word', 'vi', 'zh', 'en', 'ex', 'compounds', 'topik'] },
    vk: { front: ['vi'], back: ['word', 'vi', 'zh', 'en', 'ex', 'compounds', 'topik'] }
  },
  dir: 'kv', hideExVi: true, autoplay: true, voice: '', rate: 0.9, autoImg: false, u: 0,
  idiomPerDay: 10, showPy: true   // chỉ dùng ở bản tiếng Trung
};

let ST = null;           // toàn bộ dữ liệu
const listeners = [];

/* ---------- IndexedDB ---------- */
const IDB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('tuvung', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => { this.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  get(k) { return new Promise((res, rej) => { const t = this.db.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error); }); },
  set(k, v) { return new Promise((res, rej) => { const t = this.db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
};

let saveTimer = null;
function save(opts = {}) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try { await IDB.set(LC.store, ST); } catch (e) { console.error(e); try { localStorage.setItem('tuvung-' + LC.store, JSON.stringify(ST)); } catch (_) { } }
  }, 250);
  if (!opts.noSync && window.Sync) Sync.schedule();
}
function touch(o) { o.u = Date.now(); return o; }
// Lịch ôn có mốc giờ riêng (srs.t): khi đồng bộ, sửa chữ/nghĩa ở máy này không đè mất lượt ôn ở máy kia
function touchSrs(w) { w.srs.t = Date.now(); return touch(w); }
const srsTime = w => (w.srs && (w.srs.t || w.srs.last)) || 0;

async function loadState() {
  try { await IDB.open(); ST = await IDB.get(LC.store); } catch (e) { console.warn('IDB', e); }
  if (!ST) { try { ST = JSON.parse(localStorage.getItem('tuvung-' + LC.store)); } catch (_) { } }
  if (!ST) {
    ST = { v: 1, decks: {}, words: {}, daily: {}, settings: { ...DEFAULT_SETTINGS, mig143: 1 }, fresh: 1 };
    if (LANG === 'ko' && self.SEED_DECKS) for (const d of self.SEED_DECKS) { addDeck(d.name, d.words, true, 'seed' + deckNum(d.name)); asSeed('seed' + deckNum(d.name)); }
    save({ noSync: true });
  }
  ST.settings = Object.assign({}, DEFAULT_SETTINGS, ST.settings);
  ST.settings.faces = Object.assign({}, DEFAULT_SETTINGS.faces, ST.settings.faces);
  ST.daily = ST.daily || {};
  if (!ST.settings.mig143) { ST.settings.hideExVi = true; ST.settings.mig143 = 1; if (ST.settings.u) ST.settings.u = Date.now(); }
  if (LX) { await LX.loadBase(); zhSeed(); document.documentElement.classList.toggle('nopy', ST.settings.showPy === false); document.documentElement.classList.toggle('noro', ST.settings.showRo === false); }
  if (dedupeDecks() | repairState()) save({ noSync: true });
}
// Bộ có sẵn do máy tự tạo: đánh dấu cũ nhất để khi đồng bộ, tiến độ đã học luôn được giữ
function asSeed(id) { ST.decks[id].u = 1; wordsOf(id).forEach(w => w.u = 1); }
// Tiếng Trung: thêm các bộ có sẵn (từ vựng chuyên ngành, thành ngữ) nếu chưa có; bộ chị đã xoá thì không thêm lại
function zhSeed() {
  let n = 0;
  for (const d of (LANG === 'en' ? self.EN_SEED : LANG === 'ja' ? self.JA_SEED : self.ZH_SEED) || []) {
    if (ST.decks[d.id]) continue;
    const dk = addDeck(d.name, d.words, true, d.id); Object.assign(dk, { cat: d.cat || '', kind: d.kind || '', seed: 1 }); asSeed(d.id); n++;
  }
  if (n) save({ noSync: true });
}
// Gộp các ngày trùng tên (do đồng bộ nhiều máy), giữ tiến độ học tốt nhất của mỗi từ
function dedupeDecks() {
  const groups = {};
  for (const d of Object.values(ST.decks)) if (!d.del) (groups[d.name.trim().toLowerCase()] = groups[d.name.trim().toLowerCase()] || []).push(d);
  let n = 0;
  const prog = w => (w.srs.reps || 0) * 1e13 + (w.srs.last || 0);
  for (const ds of Object.values(groups)) {
    if (ds.length < 2) continue;
    const score = d => wordsOf(d.id).reduce((a, w) => a + (w.srs.reps || 0), 0);
    ds.sort((a, b) => (score(b) - score(a)) || (a.id < b.id ? -1 : 1));
    const keep = ds[0];
    const byWord = {}; wordsOf(keep.id).forEach(w => byWord[w.word] = w);
    for (const d of ds.slice(1)) {
      for (const w of wordsOf(d.id)) {
        const k = byWord[w.word];
        if (k) {
          if (prog(w) > prog(k)) { k.srs = w.srs; k.wrong = Math.max(k.wrong || 0, w.wrong || 0); touch(k); }
          w.del = true; touch(w);
        } else { w.deck = keep.id; touch(w); byWord[w.word] = w; }
      }
      // chỉ mang cờ 'đã xong' sang khi các từ thật sự đã được chuyển sang ôn (không phải ngày còn toàn từ mới)
      if (d.done && !keep.done && wordsOf(keep.id).some(w => w.srs.state !== 'new')) { keep.done = true; touch(keep); }
      d.del = true; touch(d); n++;
    }
  }
  return n;
}

/* Sửa trạng thái mỗi khi mở app / đồng bộ:
   - Từ mới mới chỉ lướt qua (đang ở bước học, chưa xong lần học đầu) từ hôm trước → trả về TỪ MỚI, ưu tiên hôm nay
   - Ngày đã đánh dấu xong mà còn từ mới (vd do gộp ngày trùng) → các từ đó thành từ cũ cần ôn */
function repairState() {
  let n = 0; const ds = dayStart(), back = [];
  // Kiss 13/12: Day 156/158/159 giữ "đã xong" → từ thành từ cũ cần ôn (sửa lại bản 2.0.2 đã bỏ cờ)
  if (!ST.settings.mig203) {
    for (const id of ['dmxhjygfh133y4', 'dmxhjygfh6i2um', 'dmxhjygfhwqmqz']) { const d = ST.decks[id]; if (d && !d.del && wordsOf(id).every(w => w.srs.state === 'new')) { d.done = true; touch(d); } }
    ST.settings.mig203 = 1; ST.settings.u = Date.now(); n++;
  }
  // Ngày đã đánh dấu xong mà còn từ chưa học → chuyển các từ đó sang ôn (rải đến hạn 1–7 ngày, như nút "Đánh dấu ngày này đã xong")
  for (const d of Object.values(ST.decks)) {
    if (d.del || !d.done) continue;
    let k = 0;
    for (const w of wordsOf(d.id)) if (w.srs.state === 'new') {
      w.srs = { ...w.srs, state: 'review', ivl: 3 + (k % 5), step: 0, due: ds + (1 + (k % 7)) * DAY, since: Date.now(), fromDone: 1, first: w.srs.first || 1, t: srsTime(w) + 1 };
      touch(w); k++; n++;
    }
  }
  for (const w of Object.values(ST.words)) {
    const s = w.srs; if (w.del || !s) continue;
    if (s.state === 'learning' && !s.lapses && !(s.ivl > 0) && !s.fromDone && s.last && s.last < ds) { w.srs = { ...newSrs(), t: srsTime(w) + 1, dl: studyDays(s) }; touch(w); back.push(w.id); n++; }
  }
  if (back.length) { const t = today(); t.pick = back.concat((t.pick || []).filter(x => !back.includes(x))); }
  return n;
}

/* ---------- Bộ từ (mỗi ngày một bộ) ---------- */
function deckNum(name) { const m = String(name).match(/(\d+)/); return m ? +m[1] : 0; }
function decksSorted() {
  if (LANG !== 'ko') return Object.values(ST.decks).filter(d => !d.del).sort((a, b) => (a.seed && b.seed ? (a.id < b.id ? -1 : 1) : 0) || (a.created - b.created));
  return Object.values(ST.decks).filter(d => !d.del).sort((a, b) => (deckNum(b.name) - deckNum(a.name)) || (b.created - a.created));
}
function wordsOf(deckId) {
  return Object.values(ST.words).filter(w => !w.del && w.deck === deckId).sort((a, b) => a.idx - b.idx);
}
function allWords() { return Object.values(ST.words).filter(w => !w.del && ST.decks[w.deck] && !ST.decks[w.deck].del); }
// Từ dùng cho lịch ôn: bỏ thẻ "Từ vựng mới" (chỉ để lưu và xuất file)
function srsWords() { return allWords().filter(w => w.deck !== 'dnew'); }
function newSrs() { return { state: 'new', due: 0, ivl: 0, ease: 2.5, step: 0, reps: 0, lapses: 0, first: 0, last: 0 }; }
function makeWord(deckId, r, idx) {
  const W = touch({
    id: uid('w'), deck: deckId, idx, word: r.word || '', form: r.form || '', vi: r.vi || '', zh: r.zh || '', en: r.en || '',
    ex: (r.ex || []).map(e => ({ ko: e.ko || '', vi: e.vi || '' })), compounds: r.compounds || '', topik: r.topik || guessTopik(r.word),
    topikGuess: !r.topik, image: r.image || '', emoji: r.emoji || '', imgq: r.imgq || r.en || '', note: '', wrong: 0, srs: newSrs()
  });
  if (r.py) { W.py = r.py; W.pyFix = 1; } if (r.ipa) { W.ipa = r.ipa; W.ipaFix = 1; } if (r.hv) W.hv = r.hv; if (r.kana) { W.kana = r.kana; W.kanaFix = 1; } if (r.origin) W.origin = r.origin;
  if (LX) { if (!r.topik) W.topik = 0; LX.fill(W); }
  return W;
}
function addDeck(name, rows, quiet, fixedId) {
  const d = touch({ id: fixedId || uid('d'), name, created: Date.now() });
  ST.decks[d.id] = d;
  rows.forEach((r, i) => { const w = makeWord(d.id, r, i); if (fixedId) { w.id = fixedId + 'w' + i; } ST.words[w.id] = w; });
  if (!quiet) save();
  return d;
}
// Cập nhật bộ đã có: giữ tiến độ của từ trùng, thêm từ mới
function mergeDeck(deckId, rows) {
  const old = wordsOf(deckId); const byWord = {};
  old.forEach(w => byWord[w.word] = w);
  let added = 0, updated = 0;
  rows.forEach((r, i) => {
    const w = byWord[r.word];
    if (w) {
      const was = JSON.stringify(w);
      Object.assign(w, { form: r.form || w.form, vi: r.vi || w.vi, zh: r.zh || w.zh, en: r.en || w.en, ex: r.ex.length ? r.ex : w.ex, compounds: r.compounds || w.compounds, topik: r.topik || w.topik, image: r.image || w.image, idx: i });
      if (JSON.stringify(w) !== was) touch(w);   // không đổi gì thì không đánh dấu mới, kẻo đè bản sửa ở máy khác
      updated++;
    } else { const nw = makeWord(deckId, r, i); ST.words[nw.id] = nw; added++; }
  });
  touch(ST.decks[deckId]); save();
  return { added, updated };
}

function guessTopik(word) {
  if (LX) return LX.level(String(word || '').trim());
  const L = self.TOPIK_LEX || {};
  if (!word) return 0;
  const w = word.replace(/\(.*?\)/g, '').replace(/^[-~]|^[A-Z]-/i, '').trim();
  const cands = [w, w.split(' ').pop(), w.replace(/\s+/g, ''), w.replace(/[?.!]$/, '')];
  for (const c of cands) if (L[c]) return Math.min(6, Math.max(1, L[c]));
  if (/하다$/.test(w) && w.length >= 4) return 3;
  return 0;
}

/* ---------- Ngày học (bắt đầu lúc 0 giờ) ---------- */
function dayStart(ts = Date.now()) {
  const h = 0;   // ngày mới bắt đầu lúc 0 giờ (Kiss 26/12; trước là 4 giờ sáng)
  const d = new Date(ts - h * 3600e3); d.setHours(0, 0, 0, 0);
  return d.getTime() + h * 3600e3;
}
function dayKey(ts = Date.now()) { const d = new Date(dayStart(ts)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function today() { const k = dayKey(); return ST.daily[k] || (ST.daily[k] = { n: 0, r: 0, t: 0, ok: 0 }); }
function isEvening() { return new Date().getHours() >= ST.settings.eveningHour || new Date().getHours() < 4; }

/* ---------- SRS kiểu Anki ---------- */
const STEPS = [2, 10];         // phút
const HARD_MIN = 6;            // phút, nút Khó khi đang học
// "Đã thuộc" (Kiss 27/12): nhớ được (Được/Dễ) đủ KNOW_DAYS ngày, không cần liền nhau; bấm Khó/Lại thì về đang học, đếm lại.
// Chỉ là nhãn, không đụng tới lịch ôn. kn: 1 thuộc, 0 chưa; chưa có kn (dữ liệu trước đó) thì theo cách cũ: khoảng ôn từ 21 ngày
const KNOW_DAYS = 3;
const isKnown = s => s.state !== 'new' && (s.kn === 1 || (s.kn === undefined && s.state === 'review' && s.ivl >= 21));
function status(w) {
  const s = w.srs;
  if (s.state === 'new') return 'new';
  return isKnown(s) ? 'done' : 'lrn';
}
// Ghi nhận một lần bấm vào s (lịch mới); known: trước lần bấm này đang là đã thuộc
function markMemory(s, g, known, now = Date.now()) {
  const day = dayStart(now);
  if (g <= 2) { s.kn = 0; s.okN = 0; s.bad = day; delete s.okDay; return; }
  if (known) { s.kn = 1; return; }
  if (s.bad !== day && s.hardDay !== day && s.okDay !== day) { s.okN = (s.okN || 0) + 1; s.okDay = day; }   // ngày đã bấm Khó/Lại thì không tính
  s.kn = (s.okN || 0) >= KNOW_DAYS ? 1 : 0;
}
const STATUS_TXT = { new: 'Mới', lrn: 'Đang học', done: 'Đã thuộc' };
// Đánh dấu / bỏ đánh dấu "đã thuộc". Lịch cũ cất ở srs.kb để bỏ đánh dấu thì trở lại như trước
function setKnown(w, on) {
  const s = w.srs;
  if (on === (status(w) === 'done')) return;
  if (on && s.state === 'new') {
    // từ mới được đánh dấu: cần một lịch ôn; ghi là học từ hôm qua, để không tính vào số từ mới của hôm nay
    const { kb, ...old } = s;
    w.srs = { ...old, state: 'review', ivl: 30, due: dayStart() + 30 * DAY, since: Date.now(), first: old.first || dayStart() - 1, kb: old, kn: 1 };
  } else if (on) s.kn = 1;          // từ đã học: chỉ đổi nhãn, lịch ôn giữ nguyên
  else {
    w.srs = { ...(s.kb || s), kn: 0, okN: 0 };
    delete w.srs.okDay;
  }
  touchSrs(w);
}
function fuzz(ivl) { if (ivl < 3) return ivl; const f = Math.max(1, Math.round(ivl * 0.05)); return ivl + Math.round((Math.random() * 2 - 1) * f); }

// Từ cũ đã bấm Lại ở buổi trước: hôm nay ôn lại theo các bước như từ mới (vẫn tính là từ cũ)
function relearnToday(s, now = Date.now()) {
  if (s.state !== 'review') return false;
  // chỉ tính lần bấm Lại khi nó đã là từ cũ: bấm Lại trong ngày đầu học từ mới thì hôm sau vẫn giãn lịch theo ngày
  if (s.hard) return s.hard === 1 && s.hardDay < dayStart(now) && dayStart(s.first || 0) < s.hardDay;
  return !s.v && !!s.lapses && s.ivl <= 1 && s.last < dayStart(now);   // !v: chấm bằng bản cũ, chưa ghi nút đã bấm → đoán theo số lần quên
}

// Trả về lịch mới (không thay đổi thẻ) — dùng cả để hiện nhãn trên nút
function schedule(s, g, now = Date.now()) {
  const n = { ...s };
  const again = relearnToday(s, now);
  const learning = s.state === 'new' || s.state === 'learning' || again;
  if (g === 1) {                       // Lại → ôn như từ mới
    if (s.state === 'review') { n.lapses = (s.lapses || 0) + 1; n.ease = Math.max(1.3, s.ease - 0.2); }
    n.state = 'learning'; n.step = 0; n.ivl = 0; n.due = now + STEPS[0] * MIN;
  } else if (learning) {
    const step = s.state === 'new' || again ? 0 : s.step;
    // Khó: luôn 6 phút, và qua bước sau như bấm Được (Kiss 1/1): lần hiện kế tiếp Được = 1 ngày. Chỉ bấm Lại mới về bước đầu
    if (g === 2) { n.state = 'learning'; n.step = STEPS.length - 1; n.due = now + HARD_MIN * MIN; }
    else if (g === 3) {
      if (step + 1 >= STEPS.length) { n.state = 'review'; n.ivl = 1; n.due = dayStart(now) + DAY; }
      else { n.state = 'learning'; n.step = step + 1; n.due = now + STEPS[step + 1] * MIN; }
    } else { n.state = 'review'; n.ivl = 1; n.due = dayStart(now) + DAY; }   // Dễ khi mới học: 1 ngày
  } else {                              // đang ôn: Khó = 1 ngày (hoặc ½ nếu khoảng cách ≥7 ngày), Được ×2,2, Dễ ×3,5 (lần ôn đầu: 2 và 4 ngày)
    const base = Math.max(1, s.ivl || 1);
    let ivl;
    if (g === 2) ivl = base < 7 ? 1 : base * 0.5;            // Khó: 1 ngày; từ đã lâu thì còn một nửa
    else if (g === 3) ivl = Math.max(base + 1, base * 2.2);   // Được
    else ivl = Math.max(base + 2, base * 3.5);                // Dễ
    n.ivl = Math.min(3650, ivl >= 7 ? fuzz(Math.round(ivl)) : Math.round(ivl));
    n.due = dayStart(now) + n.ivl * DAY;
  }
  return n;
}
function fmtIvl(s, n, now = Date.now()) {
  const ms = n.due - now;
  if (n.state !== 'review') { const m = Math.max(1, Math.round(ms / MIN)); return m < 60 ? m + ' phút' : Math.round(m / 60) + ' giờ'; }
  const d = n.ivl;
  if (d < 30) return d + ' ngày';
  if (d < 365) return (Math.round(d / 3) / 10).toFixed(1).replace('.0', '') + ' tháng';
  return (d / 365).toFixed(1).replace('.0', '') + ' năm';
}
/* Những ngày đã học một từ (srs.dl, giữ 5 ngày gần nhất), cho nhóm "Học hôm qua", "Học hôm kia" ở Luyện tập */
function studyDays(s) {
  if (s.dl) return s.dl;
  // Từ học trước khi có sổ này: đoán theo các mốc còn lưu. Mốc đúng 1ms trước 0 giờ là do web tự đặt, không phải lúc học
  const real = t => t > 1 && dayStart(t + 1) !== t + 1;
  return [...new Set([s.first, s.last].filter(real).concat(s.okDay || [], s.hardDay || []).map(t => dayKey(t)))].sort();
}
function logDay(s, old = s) { s.dl = [...new Set([...studyDays(old), dayKey()])].sort().slice(-5); }
// Từ của ngày học thứ n trước hôm nay (nhóm "Học hôm qua", "Học hôm kia"): từ mới và từ cũ ôn trong ngày đó
const agoKey = n => [...new Set(srsWords().flatMap(w => studyDays(w.srs)))].filter(d => d < dayKey()).sort().reverse()[n - 1];
// Từ này có phải học lần đầu trong ngày k không (không thì là từ cũ ôn lại)
function newOnDay(w, k) {
  const f = w.srs.first; if (f && (f === 1 || dayStart(f + 1) === f + 1)) return false;   // mốc do web tự đặt cho từ đã biết sẵn
  return !f || dayKey(f) >= k;   // chưa có mốc hoặc mốc sau ngày k: học dở hôm đó rồi học lại
}
function studiedAgo(n) {
  // Chỉ đếm những ngày có học (Kiss 29/12): n = 1 là ngày học gần nhất trước hôm nay, n = 2 là ngày học trước đó nữa
  const k = agoKey(n); return k ? srsWords().filter(w => studyDays(w.srs).includes(k)) : [];
}
function answer(w, g) {
  const now = Date.now(), wasNew = w.srs.state === 'new';
  const prev = JSON.parse(JSON.stringify(w.srs));
  const known = isKnown(prev);
  w.srs = schedule(w.srs, g, now);
  markMemory(w.srs, g, known, now);
  w.srs.reps = (w.srs.reps || 0) + 1; w.srs.last = now; w.srs.v = 1; delete w.srs.kb; logDay(w.srs, prev);
  // Nhớ từ chưa thuộc (Lại = 1, Khó = 2): trong cùng ngày giữ mức nặng nhất, ngày sau bấm Được/Dễ thì bỏ
  const day = dayStart(now);
  if (g <= 2) { w.srs.hardN = (w.srs.hardN || 0) + 1; if (w.srs.hardDay !== day || g < w.srs.hard) w.srs.hard = g; w.srs.hardDay = day; }
  else if (w.srs.hardDay !== day) { delete w.srs.hard; delete w.srs.hardDay; }
  if (!w.srs.first) w.srs.first = now;
  const t = today(); t.t++; if (g > 1) t.ok++;
  if (wasNew) t.n++; else if (prev.state === 'review') t.r++;
  touchSrs(w); save();
  return prev;
}
/* Lịch ôn chỉ tính những ngày chị có học: ngày nghỉ (không vào ôn) thì hạn lùi lại một ngày. Áp dụng từ 24/12/2026. */
const SKIP_FROM = new Date(2026, 11, 24, 12).getTime();
function studiedOn(k) { const d = ST.daily[k]; return !!d && (d.t > 0 || d.n > 0 || d.r > 0 || d.p > 0); }
function dueOf(s, now = Date.now()) {
  if (s.state !== 'review') return s.due;
  const td = dayStart(now);
  let k = 0;
  for (let d = Math.max(dayStart(Math.max(s.last || 0, s.since || 0)) + DAY, dayStart(SKIP_FROM)); d < td; d += DAY) if (!studiedOn(dayKey(d))) k++;
  return dayStart(s.due) + k * DAY;   // hạn ôn tính từ 0 giờ của ngày đó (lịch cũ đặt lúc 4 giờ cũng vậy)
}
// Thứ tự ôn từ cũ: nhóm ưu tiên (đã bấm Lại, đã bấm Khó, từ mới vừa học) rồi đến các từ còn lại. Trong mỗi nhóm, từ học ở buổi gần nhất đứng trước; cùng buổi thì theo hạn ôn (Kiss 31/12)
function prioRank(s) {
  if (s.hard) return s.hard;
  // từ mới mới học một buổi (chưa ôn lại lần nào); !v: chấm bằng bản cũ nên lấy mọi từ còn ở khoảng 1–2 ngày
  if (s.ivl <= 2 && (!s.v || dayStart(s.last || 0) === dayStart(s.first || 0))) return 3;
  return 4;
}
function byRevPriority(a, b) {
  const ra = prioRank(a.srs), rb = prioRank(b.srs);
  return (ra === 4) - (rb === 4) || dayStart(b.srs.last || 0) - dayStart(a.srs.last || 0) || ra - rb || dueOf(a.srs) - dueOf(b.srs);
}
function counts(words) {
  const now = Date.now(); const c = { new: 0, lrn: 0, rev: 0, total: words.length, done: 0, learning: 0 };
  for (const w of words) {
    const s = w.srs, st = status(w);
    if (st === 'done') c.done++; else if (st === 'lrn') c.learning++;
    if (s.state === 'new') c.new++;
    else if (s.state === 'learning' && s.due <= now + 20 * MIN) c.lrn++;
    else if (revDue(w, now)) c.rev++;
  }
  return c;
}
// Số từ đã học/ôn hôm nay tính theo TỪ (không theo số lần bấm), nên đúng cả khi đồng bộ nhiều máy
function isIdiom(w) { const d = ST.decks[w.deck]; return !!(d && d.kind === 'idiom'); }
function learnedNewToday() { return allWords().filter(w => firstToday(w) && !w.srs.fromDone && !isIdiom(w)).length; }
// Thành ngữ (bản tiếng Trung) có giới hạn mới riêng
function idiomLeft() { return Math.max(0, (ST.settings.idiomPerDay ?? 10) - allWords().filter(w => firstToday(w) && isIdiom(w)).length); }
function reviewedOldToday() { const ds = dayStart(); return allWords().filter(w => w.srs.last >= ds && !firstToday(w)).length; }
function limitsLeft() {
  return { n: Math.max(0, ST.settings.newPerDay + (today().xn || 0) - learnedNewToday()), r: Math.max(0, ST.settings.revPerDay + (today().xr || 0) - reviewedOldToday()) };
}
function firstToday(w) { return w.srs.first && w.srs.first >= dayStart(); }

/* ---------- Kế hoạch hôm nay (trộn mọi ngày) ---------- */
function seededShuffle(arr, seed) {
  let h = 2166136261; for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; };
  const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
}
// Bản tiếng Trung: Kiss chọn bộ từ để lấy từ mới (không chọn gì = lấy từ mọi bộ)
function newPickDecks() { return LANG === 'zh' ? (ST.settings.newDecks || []).filter(id => ST.decks[id] && !ST.decks[id].del) : []; }
function inNewPick(id) { const s = newPickDecks(); return !s.length || s.includes(id); }
// Thành ngữ mới lấy từ bộ nào. Chưa chọn (auto): lấy từ mọi bộ, trừ khi đã chọn riêng bài từ vựng.
// 'all' = mọi bộ; danh sách = đúng các bộ đó (rỗng = không học thành ngữ mới)
function idiomPick() {
  if (LANG !== 'zh') return 'all';
  const v = ST.settings.newIdiomDecks;
  if (Array.isArray(v)) return v.filter(id => ST.decks[id] && !ST.decks[id].del);
  return v === 'all' || !newPickDecks().length ? 'all' : [];
}
function inIdiomPick(id) { const s = idiomPick(); return s === 'all' || s.includes(id); }
// Từ mới hôm nay: chọn ngẫu nhiên từ tất cả các ngày chưa đánh dấu xong, giữ cố định trong ngày
function todayNewWords() {
  const t = today(); const need = limitsLeft().n;
  // Không lấy từ thẻ "Từ vựng mới" (dnew): chị sẽ chuyển các từ đó vào ngày sau
  const pool = allWords().filter(w => w.srs.state === 'new' && !ST.decks[w.deck].done && w.deck !== 'dnew' && ST.decks[w.deck].kind !== 'idiom' && inNewPick(w.deck) && (!ST.decks[w.deck].solo || newPickDecks().includes(w.deck)));
  let pick = (t.pick || []).map(id => ST.words[id]).filter(w => w && pool.includes(w));
  if (pick.length < need) {
    const more = seededShuffle(pool.filter(w => !pick.includes(w)), dayKey() + ':' + pool.length).slice(0, need - pick.length);
    pick = pick.concat(more); t.pick = pick.map(w => w.id); t.pickAt = t.pickAt || Date.now();
  }
  return withIdioms(pick.slice(0, need));
}
// Tiếng Trung: "Học hôm nay" gộp cả thành ngữ mới (số lượng theo cài đặt riêng), xen 2 từ 1 thành ngữ
function newIdioms() {
  return allWords().filter(w => isIdiom(w) && w.srs.state === 'new' && !ST.decks[w.deck].done && inIdiomPick(w.deck))
    .sort((a, b) => (a.deck < b.deck ? -1 : a.deck > b.deck ? 1 : 0) || a.idx - b.idx).slice(0, idiomLeft());
}
function withIdioms(words) {
  if (LANG !== 'zh') return words;
  const idm = newIdioms(), out = [];
  for (let i = 0, j = 0; i < words.length || j < idm.length;) { out.push(...words.slice(i, i += 2)); if (j < idm.length) out.push(idm[j++]); }
  return out;
}
// Từ cũ đến hạn và chưa ôn hôm nay. Đã ôn rồi thì hôm nay không hỏi lại (kể cả khi làm bài tập sai), mai mới ôn
const revDue = (w, now = Date.now()) => w.srs.state === 'review' && !(w.srs.last >= dayStart(now)) && dueOf(w.srs, now) <= now;
function todayPlan() {
  const now = Date.now(), ds = dayStart(), words = srsWords(), L = limitsLeft();
  const nw = todayNewWords();
  const touched = w => w.srs.last >= ds;
  // Đang học: từ mới học hôm nay + từ cũ hôm nay bị quên (bấm Lại) đang học lại
  const lrn = words.filter(w => firstToday(w) || w.srs.state === 'learning').sort((a, b) => a.srs.due - b.srs.due);
  // Cần ôn: từ cũ đến hạn, chưa ôn hôm nay, tối đa theo cài đặt
  const rev = words.filter(w => revDue(w, now)).sort(byRevPriority);
  const over = Math.max(0, rev.length - L.r); rev.length = Math.min(rev.length, L.r);   // phần vượt giới hạn vẫn còn hạn, tự chuyển sang hôm sau
  // Đã ôn: từ cũ ôn hôm nay và đã nhớ
  const done = words.filter(w => touched(w) && !firstToday(w) && w.srs.state === 'review');
  return { nw, lrn, rev, done, over };
}

/* ---------- Nhóm của một từ hôm nay (chỉnh tay được) ---------- */
const CAT_TXT = { new: 'Từ mới', lrn: 'Đang học', rev: 'Cần ôn', done: 'Đã ôn', later: 'Chưa đến hạn' };
function todayCat(w) {
  const s = w.srs, ds = dayStart();
  if (s.state === 'new') return 'new';
  if (firstToday(w) || s.state === 'learning') return 'lrn';
  if (s.last >= ds) return 'done';
  if (dueOf(s) <= Date.now()) return 'rev';
  return 'later';
}
function setTodayCat(w, cat) {
  const now = Date.now(), ds = dayStart(), s = { ...w.srs };
  const t = today();
  if (cat === 'new') {
    w.srs = newSrs();
    t.pick = [w.id].concat((t.pick || []).filter(x => x !== w.id)); t.pickAt = 1;
  } else if (cat === 'lrn') {
    Object.assign(s, { state: 'learning', step: 0, ivl: 0, due: now, first: now, last: now, reps: Math.max(1, s.reps || 0), kn: 0, okN: 0 });
    delete s.okDay; logDay(s, w.srs);
    w.srs = s;
  } else {
    if (s.first >= ds || !s.first) s.first = ds - 1;
    s.state = 'review'; s.step = 0; s.ivl = Math.max(1, s.ivl || 0); s.reps = Math.max(1, s.reps || 0);
    if (cat === 'rev') { s.since = now; s.due = now - 1000; s.dl = studyDays(s).filter(k => k !== dayKey()); s.last = Math.min(s.last || 0, ds - 1); }
    else { logDay(s, w.srs); s.last = now; s.due = ds + s.ivl * DAY; }
    w.srs = s;
  }
  touchSrs(w); save();
}

const isRead = id => { const r = (ST.rstat || {})[id]; return !!r && !r.del; };

/* ---------- Đánh dấu một ngày đã xong ---------- */
function setDeckDone(id, on) {
  const d = ST.decks[id]; d.done = !!on; touch(d);
  const ds = dayStart(); let k = 0;
  for (const w of wordsOf(id)) {
    if (on && (w.srs.state === 'new' || w.srs.state === 'learning')) {
      const wasNew = w.srs.state === 'new';
      w.srs = { ...w.srs, state: 'review', ivl: 3 + (k % 5), step: 0, due: ds + (1 + (k % 7)) * DAY, since: Date.now(), fromDone: wasNew ? 1 : w.srs.fromDone };
      if (wasNew && !w.srs.first) w.srs.first = 1;
      touchSrs(w); k++;
    } else if (!on && w.srs.fromDone && (w.srs.reps || 0) === 0) { w.srs = newSrs(); touchSrs(w); k++; }
  }
  save();
  return k;
}

/* ---------- Phát âm tiếng Hàn ---------- */
// Đếm số lần CHÍNH APP tắt tiếng, để phân biệt với việc trình duyệt / tiện ích tự ngắt khi chị bấm chuột
let ttsGen = 0;
if (typeof window !== 'undefined' && 'speechSynthesis' in window) { const stop = speechSynthesis.cancel.bind(speechSynthesis); speechSynthesis.cancel = () => { ttsGen++; stop(); }; }
// Bấm lại nút loa khi đang đọc câu đó = ngừng đọc, loa đổi thành loa gạch chéo; bấm nữa thì đọc lại
let sayBtn = null;
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.say'); if (!b) return;
  sayBtn = b; setTimeout(() => { sayBtn = null; }, 0);
}, true);
const TTS = {
  voices: [],
  cur: '',
  external(e, gen) { return !!e && (e.error === 'interrupted' || e.error === 'canceled') && gen === ttsGen; },
  NOVELTY: /eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bells|bubbles|jester|organ|whisper|zarvox|trinoids|bahh|boing|cellos|wobble|superstar|ralph|fred|junior|kathy|albert|bad news|good news/i,
  MALE: /otoya|hattori|keita|ichiro|daichi|naoki|yunjian|yunxi|yunyang|li-mu|limu|minsu|민수|hyunsu|현수|injoon|인준|bongjin|봉진|gookmin|국민|daniel|alex|aaron|arthur|oliver|guy|davis|andrew|brian|christopher|roger|steffan|ryan|thomas|evan|nathan|male|eddy|grandpa|reed|rocko/i,
  FEMALE: /kyoko|o-ren|nanami|ayumi|haruka|sayaka|aoi|mayu|shiori|tingting|ting-ting|lili|lilian|shasha|yu-shu|meijia|mei-jia|xiaoxiao|xiaoyi|huihui|yaoyao|yuna|유나|jian|지안|sora|소라|sunhi|선히|yuri|유리|seoyeon|서연|jiminn|jimin|지민|samantha|karen|moira|tessa|serena|kate|allison|ava|susan|victoria|zoe|nicky|martha|stephanie|jenny|aria|emma|michelle|libby|sonia|female|flo|grandma|sandy|shelley/i,
  load() {
    if (!('speechSynthesis' in window)) return;
    const f = () => { this.voices = speechSynthesis.getVoices().filter(v => LC.voiceRe.test(v.lang)); };
    f(); speechSynthesis.onvoiceschanged = () => { f(); if (typeof TTS.onchange === 'function') TTS.onchange(); };
  },
  key(v) { return v.voiceURI || v.name; },
  short(v) {
    let n = v.name.replace(/^(Microsoft|Google|Apple)\s+/i, '').replace(/\s*[\(\-–].*$/, '').replace(/\s+Online.*$/i, '').trim();
    if (/^google/i.test(v.name)) n = LANG === 'zh' ? 'Google 普通话' : LANG === 'en' ? v.name.replace(/^Google\s*/i, 'Google ') : 'Google 한국의';
    return n || v.name;
  },
  info(v) {
    const id = (v.voiceURI || '') + ' ' + v.name;
    const tags = []; let score = 2;
    const online = v.localService === false;
    if (this.NOVELTY.test(v.name)) return { tags: [], score: 0, novelty: true };
    if (/premium/i.test(id)) { tags.push('Tự nhiên'); score = 5; }
    else if (/natural|neural|multilingual/i.test(id)) { tags.push('Tự nhiên'); score = 4.5; }
    else if (/enhanced/i.test(id)) { tags.push('Nâng cao'); score = 4; }
    else if (/google/i.test(id)) { score = 3; }
    else if (/yuna|유나/i.test(id)) score = 2.5;
    if (this.MALE.test(v.name)) tags.unshift('Nam'); else if (this.FEMALE.test(v.name) && !tags.length) tags.unshift('Nữ');
    if (online) { tags.push('Cần mạng'); score -= 0.3; }
    if (LANG === 'en') { const gb = /GB/i.test(v.lang); tags.unshift(gb ? 'Anh' : 'Mỹ'); if (gb !== !!(ST && ST.settings.ipaUk)) score -= 0.4; }
    if (/compact/i.test(id)) { tags.push('Cơ bản'); score -= 0.2; }
    else if (/ttsbundle|siri|voice\./i.test(id) && !tags.some(t => /Tự nhiên|Nâng cao/.test(t))) tags.push('Bản khác');
    return { tags, score, novelty: false };
  },
  ranked() { return this.voices.map(v => ({ v, ...this.info(v) })).sort((a, b) => b.score - a.score); },
  best() { const r = this.ranked(); return r.length ? r[0].v : null; },
  chosen() { const k = ST.settings.voice; return k ? this.voices.find(v => this.key(v) === k || v.name === k) : null; },
  pick(skip) {
    const c = this.chosen(); if (c && this.key(c) !== skip) return c;
    const r = this.ranked().filter(x => this.key(x.v) !== skip && !x.novelty);
    return r.length ? r[0].v : null;
  },
  speak(text, rate, voice, lang) {   // lang: đọc tiếng khác với trang đang mở
    if (!('speechSynthesis' in window) || !text) return;
    text = String(text).replace(/\(.*?\)/g, '').replace(/^[-~]|[A-Z]-/g, '').replace(/[.?!…~"“”]/g, ' ').trim();
    const btn = sayBtn; sayBtn = null;
    const stop = btn && this.cur === text && (speechSynthesis.speaking || speechSynthesis.pending);
    speechSynthesis.cancel();
    document.querySelectorAll('.say.off').forEach(x => x.classList.remove('off'));
    if (stop) { btn.classList.add('off'); return; }
    this.cur = text;
    let again = 0;
    const go = (vc, retry) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang || LC.tts; try { if (vc) u.voice = vc; } catch (e) {} u.rate = rate || ST.settings.rate;
      let started = false, at = 0, t0 = 0; u.onstart = () => { started = true; t0 = Date.now(); }; u.onboundary = e => at = e.charIndex;
      // Giữ tham chiếu tới câu đang đọc: trình duyệt có thể dọn mất (GC) khi chị bấm/lật thẻ làm tiếng tắt giữa chừng
      this._live = (this._live || []).filter(x => x !== u).concat(u).slice(-4); const gen = ttsGen;
      u.onend = u.onerror = e => {
        this._live = (this._live || []).filter(x => x !== u);
        // Bị ngắt ngoài ý muốn (lật thẻ, bấm ví dụ…) → đọc tiếp từ chỗ đang dở
        if (this.external(e, gen) && again < 8 && (at > 0 || !t0 || Date.now() - t0 < 600)) { again++; text = text.slice(at).trim() || text; setTimeout(() => { if (gen === ttsGen) go(vc, false); }, Math.min(120 * again, 600)); }
      };
      speechSynthesis.speak(u);
      const wait = vc && vc.localService === false ? 4000 : 1500;
      if (retry) setTimeout(() => { if (gen === ttsGen && !started && !speechSynthesis.speaking) { speechSynthesis.cancel(); go(this.pick(vc && this.key(vc)), false); } }, wait);
    };
    go(voice || (lang ? null : this.pick()), !voice && !lang && this.voices.length > 1);
  }
};

/* ---------- Danh sách giọng (Cài đặt) ---------- */
const VoiceList = {
  sample: LANG === 'ja' ? 'こんにちは。今日も日本語の勉強をがんばりましょう。' : LANG === 'zh' ? '你好！今天也要加油学习中文。' : LANG === 'en' ? 'Hello! Let\'s keep learning English today.' : '안녕하세요. 오늘도 한국어 공부 화이팅!',
  html() {
    try { const v = speechSynthesis.getVoices().filter(v => LC.voiceRe.test(v.lang)); if (v.length) TTS.voices = v; } catch (e) { }
    const S = ST.settings, r = TTS.ranked();
    if (!r.length) return `<div class="small" style="color:#c35f5f">Máy hoặc trình duyệt này chưa có giọng tiếng Hàn. Xem hướng dẫn cài giọng ở dưới.</div>`;
    const cur = TTS.chosen(), best = TTS.best();
    const row = (key, name, tags, on, idx) => `<div class="vrow ${on ? 'on' : ''}" onclick="VoiceList.set(${idx})">
      <span class="vradio"></span><span class="vmain"><b class="vname">${esc(name)}</b>${tags.map(t => `<span class="vtag">${esc(t)}</span>`).join('')}</span>
      <button class="btn sm vtry" onclick="event.stopPropagation();VoiceList.test(${idx})">▶ Nghe thử</button></div>`;
    const main = r.filter(x => !x.novelty), nov = r.filter(x => x.novelty);
    this._list = r.map(x => x.v);
    const idx = v => this._list.indexOf(v);
    let h = row('', 'Tự động', best ? ['Giọng tốt nhất: ' + TTS.short(best)] : [], !cur, -1);
    h += main.map(x => row(TTS.key(x.v), TTS.short(x.v), x.tags, cur === x.v, idx(x.v))).join('');
    if (nov.length) h += `<details class="vmore"><summary>Giọng máy (${nov.length})</summary>${nov.map(x => row(TTS.key(x.v), TTS.short(x.v), x.tags, cur === x.v, idx(x.v))).join('')}</details>`;
    return h;
  },
  set(i) { setS('voice', i < 0 ? '' : TTS.key(this._list[i])); this.refresh(); this.test(i); },
  test(i) { TTS.speak(this.sample, null, i < 0 ? TTS.pick() : this._list[i]); },
  refresh() { const el = document.getElementById('vlist'); if (el) el.innerHTML = this.html(); }
};
TTS.onchange = () => VoiceList.refresh();

/* ---------- Ảnh minh hoạ tự tìm ---------- */
const IMG = {
  async search(q, n = 12) {
    q = (q || '').split(/[;,(]/)[0].trim();
    if (!q) return [];
    const out = [];
    try {
      const r = await fetch('https://api.openverse.org/v1/images/?page_size=' + n + '&mature=false&q=' + encodeURIComponent(q));
      if (r.ok) { const j = await r.json(); for (const x of j.results || []) out.push(x.thumbnail || x.url); }
    } catch (e) { console.warn('openverse', e); }
    if (out.length < 3) {
      try {
        const r = await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=' + n + '&prop=imageinfo&iiprop=url&iiurlwidth=400&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap'));
        const j = await r.json();
        for (const p of Object.values((j.query || {}).pages || {})) if (p.imageinfo) out.push(p.imageinfo[0].thumburl || p.imageinfo[0].url);
      } catch (e) { console.warn('commons', e); }
    }
    return out.filter(Boolean);
  },
  async auto(w) {
    return false; // Trinh muốn bỏ hình ảnh ở phần từ vựng (11/12)
    if (w.image || w.imgTried || !ST.settings.autoImg || !navigator.onLine) return false;
    w.imgTried = true;
    let q = w.imgq || w.en;
    if (!q) q = await translate(w.word, 'en').catch(() => '');
    if (!q) return false;
    const list = await this.search(q, 4);
    if (list[0]) { w.image = list[0]; w.imgAuto = true; touch(w); save(); return true; }
    save({ noSync: true });
    return false;
  },
  // Ảnh từ máy: thu nhỏ còn ~360px để đồng bộ nhẹ
  fromFile(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          const s = Math.min(1, 360 / Math.max(img.width, img.height));
          const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = rej; img.src = fr.result;
      };
      fr.onerror = rej; fr.readAsDataURL(file);
    });
  }
};

async function translate(text, tl, sl = LC.gtx) {
  const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + sl + '&tl=' + tl + '&dt=t&q=' + encodeURIComponent(text));
  if (!r.ok) throw new Error('translate ' + r.status);
  const j = await r.json();
  return (j[0] || []).map(x => x[0]).join('').trim();
}

/* ---------- Tô đậm từ trong câu ví dụ ---------- */
function stemOf(word) {
  let w = String(word).replace(/\(.*?\)/g, '').replace(/^[A-Z]-|^[-~]/i, '').replace(/[?.!]/g, '').trim();
  w = w.split(' ').length > 1 ? w : w;
  return w.replace(/다$/, '').replace(/하$/, '하');
}
function findInSentence(sentence, word) {
  const parts = String(word).replace(/\(.*?\)/g, '').trim().split(/\s+/);
  const tries = [stemOf(word), ...parts.map(stemOf)];
  for (const t of tries) {
    for (let len = t.length; len >= Math.max(1, Math.min(t.length, t.length - 1)); len--) {
      const sub = t.slice(0, len); if (!sub || /^[\s-]+$/.test(sub)) continue;
      const i = sentence.indexOf(sub);
      if (i >= 0) return { i, len: sub.length };
    }
  }
  return null;
}
function highlight(sentence, word) {
  const f = findInSentence(sentence, word);
  if (!f) return esc(sentence);
  return esc(sentence.slice(0, f.i)) + '<mark>' + esc(sentence.slice(f.i, f.i + f.len)) + '</mark>' + esc(sentence.slice(f.i + f.len));
}
function blankSentence(sentence, word) {
  const f = findInSentence(sentence, word);
  if (!f) return null;
  let a = f.i, b = f.i + f.len;
  while (a > 0 && sentence[a - 1] !== ' ') a--;
  while (b < sentence.length && sentence[b] !== ' ' && !/[.?!,]/.test(sentence[b])) b++;
  return { text: sentence.slice(0, a) + '＿＿＿' + sentence.slice(b), answer: sentence.slice(a, b) };
}

function toast(msg, ms = 2200) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), ms);
}
function download(name, text, type = 'text/plain') {
  const b = new Blob([text], { type: type + ';charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
