/* ===== Giao diện: điều hướng, trang chủ, trang bộ từ, flashcard ===== */
'use strict';
const app = () => $('#app');
let cleanup = null;

function route() {
  Remember.leave();
  if (cleanup) { cleanup(); cleanup = null; }
  if (Modal.isOpen()) { Modal.onClose = null; Modal.close(); }
  window.speechSynthesis && speechSynthesis.cancel();
  document.body.classList.remove('side-open');
  const h = location.hash.replace(/^#\/?/, '');
  const [page, a, b] = h.split('/').map(decodeURIComponent);
  // Bản tiếng Trung chưa có Ngữ pháp / Luyện đọc / Luyện dịch (đợt 2) → về trang chủ
  if (LANG === 'ko' && /^z(read|trans|tset|tplay|mail|speak)$/.test(page)) { location.replace('#/'); return; }
  if (LANG !== 'ko' && !(LANG === 'ja' && /^(grammar|gram|gplay|gcard)$/.test(page)) && /^(grammar|gram|gplay|gcard|gdiff|read|readart|readplay|trans|tset|tplay|tmy|kvplay|quiz|qplay|refv)$/.test(page)) { location.replace('#/'); return; }
  if (LANG !== 'ko' && page === 'pairs') { location.replace('#/'); return; }
  if (LANG !== 'ja' && /^(kana|kchar|kmy|kplay|kcard|kwrite|ktest|road|video|vplay)$/.test(page)) { location.replace('#/'); return; }
  if (LANG === 'ja' && /^(idiom|zmail|zspeak)$/.test(page)) { location.replace('#/'); return; }
  Nav.enter(h);
  let tab = { '': 'home', today: 'home', vocab: 'vocab', deck: 'vocab', word: 'vocab', study: 'vocab', grammar: 'grammar', gram: 'grammar', gplay: 'grammar', gcard: 'grammar', gdiff: 'grammar', practice: 'practice', play: 'practice', listen: 'practice', read: 'read', readart: 'read', readplay: 'read', trans: 'trans', tset: 'trans', tplay: 'trans', tmy: 'trans', kvplay: 'trans', quiz: 'practice', qplay: 'practice', refv: 'vocab', idiom: 'idiom', zread: 'zread', ztrans: 'ztrans', ztset: 'ztrans', ztplay: 'ztrans', ztbai: 'ztrans', zmail: 'zmail', zspeak: 'zspeak', kana: 'kana', kchar: 'kana', kmy: 'kana', kplay: 'kana', kcard: 'kana', kwrite: 'kana', ktest: 'kana', road: 'home', pairs: 'pairs', video: 'video', vplay: 'video', library: 'library', settings: 'settings' }[page || ''] || 'home';
  if (LANG !== 'ko' && (a === 'idiom' || (page === 'deck' && ST.decks[a]?.kind === 'idiom') || (page === 'word' && ST.words[a] && isIdiom(ST.words[a])))) tab = 'idiom';
  $$('.side [data-tab], .btm [data-tab]').forEach(x => x.classList.toggle('on', x.dataset.tab === tab));
  window.scrollTo(0, 0);
  const R = { '': Home, today: () => TodayPage(a), vocab: VocabPage, deck: () => DeckPage(a), word: () => WordPage(a), study: () => Study(a), grammar: () => GrammarPage(a), gram: () => GramPage(a), gplay: () => GramPlay(a, b), gcard: () => GramCards(a, b), gdiff: () => GramDiff(a, b), practice: () => Practice(a), play: () => Play(a, b), listen: () => ListenHub(a), read: () => ReadHome(a), readart: () => ReadArticle(a), readplay: () => ReadPlay(a, b), trans: () => TransHome(a), tset: () => TransSet(a), tplay: () => TransPlay(a), tmy: TransMine, kvplay: () => KVPlay(a), quiz: () => QuizHome(), qplay: () => QuizPlay(a), refv: () => RefVocab(a), idiom: IdiomPage, zread: () => ZRead(a), ztrans: () => ZTrans(a), ztset: () => ZTSet(a), ztplay: () => ZTPlay(a), ztbai: () => ZTBai(a), zmail: () => ZMail(a), zspeak: () => ZSpeak(a), kana: () => KanaHome(a), kchar: () => KanaChar(a, b), kmy: () => KanaMy(), kplay: () => KanaPlay(a, b), kcard: () => KanaCards(a), kwrite: () => KanaWrite(a, b), ktest: () => KanaTest(a), road: () => RoadPage(), video: () => VideoPage(a, b), vplay: () => VideoPlay(a), library: Library, settings: Settings, pairs: () => Pairs(a) };
  Nav.busy = true; try { (R[page || ''] || Home)(); } finally { Nav.busy = false; }
  Remember.enter(h, tab);
  Nav.sync(); if (Nav.fresh) Nav.reset();
  const studying = page === 'study' || page === 'play' || (page === 'gplay' && b) || (page === 'gcard' && LANG !== 'ko') || page === 'readplay' || page === 'tplay' || page === 'kvplay' || page === 'qplay' || page === 'ztplay' || page === 'ztbai' || page === 'kplay' || page === 'kcard' || page === 'ktest';
  document.body.classList.toggle('studying', studying);
  // vào ôn / luyện tập = hôm nay có học (dùng cho lịch ôn)
  if (studying && !today().p) { today().p = 1; save(); }
}
const go = h => Nav.go(h);
/* ---------- Nút ‹ về đúng trang vừa xem, nút nhà và bấm lại mục ở menu đều về trang đầu của mục ----------
   a = các trang đã mở trong thẻ trình duyệt này (sessionStorage), i = vị trí hiện tại, mỗi mốc lịch sử giữ tvi của nó. */
const Nav = {
  i: 0, rep: false, busy: false, fresh: false,
  get a() { if (!this._a) { let s; try { s = JSON.parse(sessionStorage.getItem('tv-nav')); } catch (e) { } this._a = s && s.l === LANG && Array.isArray(s.a) ? s.a : []; } return this._a; },
  n(h) { h = String(h || '').replace(/^#?\/?/, ''); try { return decodeURIComponent(h); } catch (e) { return h; } },
  // Màn làm bài: lùi thì bỏ qua, để không tự mở lại một lượt bài mới
  skip: h => !(LANG === 'ko' && /^gcard\//.test(h)) && /^(study|play|gcard|readplay|tplay|kvplay|qplay|ztplay|ztbai|kplay|kcard)(\/|$)|^gplay\/[^/]+\/.|^gdiff\/[^/]+\/mix/.test(h),
  enter(h) {
    clearTimeout(this.wait); h = this.n(h); const s = history.state, a = this.a;
    if (s && s.tvi && s.tvl === LANG && a[s.tvi - 1] === h) { this.i = s.tvi; this.rep = false; return; }
    if (!this.rep || !this.i) this.i++; this.rep = false;
    if (this.i > a.length + 1) this.i = a.length + 1;
    a.length = this.i - 1; a.push(h);
    history.replaceState({ ...s, tvi: this.i, tvl: LANG }, '');
    try { sessionStorage.setItem('tv-nav', JSON.stringify({ l: LANG, a })); } catch (e) { }
  },
  prev() { let k = this.i - 1; while (k > 0 && (this.skip(this.a[k - 1]) || this.a[k - 1] === this.a[this.i - 1])) k--; return k; },
  replace(h) { if (this.n(h) === this.n(location.hash)) return route(); this.rep = true; location.replace('#/' + String(h).replace(/^#?\/?/, '')); },
  go(h) {
    const t = this.n(h), c = this.n(location.hash), p = t.split('/')[0]; if (t === c) return;
    // Trang tự chuyển hướng khi đang vẽ; từ / ngữ pháp trước, sau: thay trang hiện tại, nút ‹ vẫn về danh sách
    if (this.busy || p === c.split('/')[0] && /^(word|gram|kchar|kwrite)$/.test(p)) return this.replace(h);
    const k = this.prev(); if (k && this.a[k - 1] === t) return this.jump(k, h);
    location.hash = h;
  },
  jump(k, h) {
    clearTimeout(this.wait); history.go(k - this.i);
    this.wait = setTimeout(() => this.replace(h), 600);   // trình duyệt không lùi được
  },
  find: () => [...document.querySelectorAll('#app input[type=search], #app #lq')].find(x => x.value && x.offsetParent),
  back(parent) {
    const s = this.find(); if (s) return this.clear(s);   // đang tìm: lùi là thoát tìm
    const k = this.prev(); if (k) this.jump(k, this.a[k - 1]); else this.replace(parent || '');
  },
  clear(s) { s.value = ''; s.dispatchEvent(new Event('input', { bubbles: true })); this.sync(); },
  // Trang đầu mục chỉ hiện ‹ khi có chỗ để lùi
  sync() { const b = document.querySelector('#app .back[data-root]'); if (b) b.hidden = !this.find() && !this.prev(); },
  // Trang đầu của mục đang sáng ở menu
  root(b = document.querySelector('.side [data-tab].on')) { return b ? (/go\('(.*?)'\)/.exec(b.getAttribute('onclick')) || [])[1] || '' : ''; },
  html(parent, root) {
    return `<button class="back" ${root ? 'data-root' : ''} title="Quay lại" aria-label="Quay lại" onclick="Nav.back('${parent || ''}')">‹</button>${this.n(location.hash) !== this.root() ? '<button class="homebtn" title="Về trang đầu của mục" aria-label="Về trang đầu của mục" onclick="Nav.home(Nav.root())"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/></svg></button>' : ''}`;
  },
  // Về trang đầu của mục như mới mở: bỏ tìm kiếm, bộ lọc, chế độ sắp xếp, lên đầu trang
  home(h) {
    [DeckMove, ReadMove, BookMove, SetMove].forEach(m => { if (m.on) m.quit(); });
    if (typeof gramLv !== 'undefined') gramLv = 0; Object.assign(LIB, { q: '', deck: '', tp: '', st: '' }); if (typeof ZFind !== 'undefined') Object.assign(ZFind, { open: false, q: '' });
    this.fresh = true; document.body.classList.remove('side-open');
    if (this.n(h) === this.n(location.hash)) route(); else go(h);
  },
  reset() { this.fresh = false; Remember.stop(); for (let s, k = 0; k < 5 && (s = this.find()); k++) this.clear(s); window.scrollTo(0, 0); }
};
document.addEventListener('input', e => { if (e.target.matches?.('#app input[type=search], #app #lq')) Nav.sync(); });

/* ---------- Nhớ chỗ đang làm dở: mỗi mục trong menu mở lại đúng trang, đúng vị trí, bản dịch đang mở ---------- */
const Remember = {
  cur: null, timers: [],
  get m() {
    if (!this._m) { try { this._m = JSON.parse(localStorage.getItem('tv-last-' + LANG)) || {}; } catch (e) { this._m = {}; } this._m.tab = this._m.tab || {}; this._m.page = this._m.page || {}; }
    return this._m;
  },
  write() { try { localStorage.setItem('tv-last-' + LANG, JSON.stringify(this.m)); } catch (e) { } },
  key(h) { const b = /^(zread|readart)\/(.+)/.exec(h); return b && window.ZBook && ZBook.last === b[2] ? h + '|' + ZBook.tab : h; },
  // Gọi trước khi vẽ lại: ghi vị trí cuộn và các bản dịch đang mở của trang hiện tại
  leave() {
    this.stop(); if (this.cur === null) return;
    const open = [...document.querySelectorAll('.rtr')].filter(x => x.style.display === 'block').map(x => ({ id: x.id, t: x.textContent === 'Đang dịch…' ? '' : x.textContent, hid: x.classList.contains('hid') }));
    const k = this.key(this.cur); delete this.m.page[k];
    this.m.page[k] = { y: Math.round(window.scrollY), open };
    const keys = Object.keys(this.m.page); if (keys.length > 150) delete this.m.page[keys[0]];
    this.write();
  },
  enter(h, tab) { this.cur = h; this.m.tab[tab] = h; this.write(); this.restore(); },
  restore() {
    const s = this.m.page[this.key(this.cur)]; if (!s) return;
    for (const o of s.open || []) { const x = document.getElementById(o.id); if (!x || !o.t) continue; x.textContent = o.t; x.style.display = 'block'; x.classList.toggle('hid', o.hid); }
    trSync();
    if (!s.y) return;
    const to = () => window.scrollTo(0, s.y);
    to(); this.timers = [60, 250, 700].map(t => setTimeout(to, t)); // trang tải chậm thì cuộn lại
  },
  stop() { this.timers.forEach(clearTimeout); this.timers = []; }
};
for (const ev of ['wheel', 'touchstart', 'mousedown', 'keydown']) window.addEventListener(ev, () => Remember.stop(), { passive: true });
window.addEventListener('pagehide', () => Remember.leave());
document.addEventListener('visibilitychange', () => { if (document.hidden) Remember.leave(); });
// Bấm mục khác trong menu → về đúng chỗ đang xem ở mục đó; bấm lại mục đang mở → về trang đầu của mục
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.side [data-tab], .btm [data-tab]');
  if (!b) return;
  if (b.classList.contains('on')) { e.stopPropagation(); e.preventDefault(); return Nav.home(Nav.root(b)); }
  const h = Remember.m.tab[b.dataset.tab]; if (!h) return;
  e.stopPropagation(); e.preventDefault(); go(h);
}, true);
function toggleSide(on) { document.body.classList.toggle('side-open', on); }

function topBar(title, back, right = '') {
  return `<header class="top"><button class="menu-btn" onclick="toggleSide(true)" aria-label="Mở menu">☰</button>${Nav.html(back === true ? '' : back, !back)}<h1>${title}</h1>${right}</header>`;
}

/* ---------- Ôn thêm: khen rồi cho chọn số từ ---------- */
const MoreRev = {
  html(over, fn) {
    const steps = [10, 20, 30, 40].filter(n => n < over);
    return `<div class="more-rev"><h3>Giỏi quá! 🎉</h3><p>Hôm nay còn <b>${over}</b> từ cần ôn. Ôn thêm nhé?</p>
      <div class="mr-grid">${steps.map(n => `<button onclick="${fn}(${n})">Thêm ${n} từ</button>`).join('')}<button class="all" onclick="${fn}(${over})">Ôn hết ${over} từ</button></div></div>`;
  },
  open(over) { Modal.open(this.html(over, 'MoreRev.go') + '<button class="btn ghost block" style="margin-top:10px" onclick="Modal.close()">Để sau</button>'); },
  go(n) { Modal.close(); today().xr = (today().xr || 0) + n; save(); go('study/all'); }
};

/* ---------- Trang chủ ---------- */
function Home() {
  const P = todayPlan();
  const hour = new Date().getHours();
  const hello = hour < 4 ? 'Chào buổi tối 🌙' : hour < 11 ? 'Chào buổi sáng ☀️' : hour < 17 ? 'Chào buổi chiều 🌤️' : 'Chào buổi tối 🌙';
  const streak = calcStreak();
  const now = Date.now(); const lrnDue = P.lrn.filter(w => w.srs.state === 'learning' && w.srs.due <= now + 20 * MIN).length;
  const todo = P.nw.length + P.rev.length + lrnDue;
  app().innerHTML = `
    ${topBar('Chinh phục ' + LC.name + ' mỗi ngày')}
    <div class="hero">
      <div class="dq">${dayQuoteHtml()}</div>
      <h2>${hello}</h2>
      <div class="muted small">Hôm nay: ${ST.settings.newPerDay} từ mới · ${ST.settings.revPerDay} từ cần ôn${streak > 1 ? ` · 🔥 ${streak} ngày liên tiếp` : ''}</div>
      <div class="stats four">
        <button class="stat new" onclick="go('today/new')"><b>${P.nw.length}</b><span>Từ mới</span></button>
        <button class="stat lrn" onclick="go('today/lrn')"><b>${P.lrn.length}</b><span>Đang học</span></button>
        <button class="stat rev" onclick="go('today/rev')"><b>${P.rev.length}</b><span>Cần ôn</span></button>
        <button class="stat okd" onclick="go('today/done')"><b>${P.done.length}</b><span>Đã ôn</span></button>
      </div>
      <button class="btn primary block" onclick="go('study/all')" ${todo ? '' : 'disabled'}>${todo ? '▶ Học hôm nay' : '🎉 Hôm nay đã xong'}</button>
      ${P.over ? `<button class="btn block ghost" style="margin-top:8px" onclick="MoreRev.open(${P.over})">📚 Hôm nay còn ${P.over} từ cần ôn, hãy ôn thêm nhé</button>` : ''}
      ${LANG === 'zh' ? `<button class="btn block ghost" style="margin-top:8px" onclick="NewPick.open()">🗂 Từ mới lấy từ: ${esc(newPickLabel())} · Chọn</button><button class="btn block ghost" style="margin-top:8px" onclick="NewPick.open(true)">🗂 Thành ngữ lấy từ: ${esc(idiomPickLabel())} · Chọn</button>` : ''}
      ${LANG === 'zh' ? '' : `<div class="small muted center" style="margin-top:8px">Từ mới trộn từ các ${LC.unit} · đổi số lượng trong Cài đặt</div>`}
    </div>
    ${LANG === 'ja' ? roadCard() : ''}`;
}

/* ---------- Danh sách từ hôm nay theo nhóm ---------- */
const TODAY_TABS = { new: ['Từ mới', 'Từ mới còn lại để học hôm nay, trộn từ tất cả các ngày chưa đánh dấu xong.'], lrn: ['Đang học', 'Từ mới đã học hôm nay và từ cũ bị quên đang học lại. Ngày mai chuyển sang Cần ôn.'], rev: ['Cần ôn', 'Từ cũ đến hạn chưa ôn hôm nay, xếp theo thời gian đến hạn.'], done: ['Đã ôn', 'Từ cũ đã ôn hôm nay và còn nhớ.'] };
function TodayPage(tab) {
  if (!TODAY_TABS[tab]) tab = 'new';
  const P = todayPlan(); const list = { new: P.nw, lrn: P.lrn, rev: P.rev, done: P.done }[tab];
  const deckName = w => esc(ST.decks[w.deck].name);
  app().innerHTML = `${topBar('Hôm nay', '')}
    <div class="seg" style="margin-bottom:10px">${Object.entries(TODAY_TABS).map(([k, v]) => `<button class="${k === tab ? 'on' : ''}" onclick="go('today/${k}')">${v[0]} (${{ new: P.nw, lrn: P.lrn, rev: P.rev, done: P.done }[k].length})</button>`).join('')}</div>
    <div class="small muted" style="margin:0 2px 12px">${TODAY_TABS[tab][1]}</div>
    ${list.length ? `<div class="sq-grid words">${list.map(w => wordSquare(w).replace('</button>', `<span class="from">${deckName(w)}</span></button>`)).join('')}</div>`
      : `<div class="empty"><div class="big">🌸</div>Chưa có từ nào ở mục này.</div>`}
    ${tab === 'new' || tab === 'rev' ? `<div class="center" style="margin-top:16px"><button class="btn primary" onclick="go('study/all')" ${P.nw.length + P.rev.length ? '' : 'disabled'}>▶ Học hôm nay</button></div>` : ''}`;
}

/* ---------- Trang Từ vựng: các ngày ---------- */
function VocabPage() {
  if (LANG !== 'ko') return VocabPageZh();
  const F = DeckMove.F(DeckMove.g = ''), mv = DeckMove.on, decks = F.flatMap(f => f[1]), words = allWords();
  const nd = ST.decks[NEW_DECK] && !ST.decks[NEW_DECK].del ? wordsOf(NEW_DECK) : [];
  app().innerHTML = `${topBar('Từ vựng', '', `<button class="iconbtn" onclick="VocabAdd.open()" title="Thêm từ vựng (gõ theo mẫu hoặc chọn file)">＋</button><button class="iconbtn" onclick="ExportPick.open()" title="Tải xuống">⬇</button>`)}
    <div class="search" ${mv ? 'hidden' : ''}><input class="inp" id="vq" type="search" placeholder="🔎 Tìm từ vựng bằng ${LC.name} hoặc tiếng Việt…" value="${esc(VQ)}" oninput="VQ=this.value;vocabSearch()" autocomplete="off"></div>
    <div id="vres"></div>
    <div id="vmain">
    <div class="row wrap small muted" style="margin:4px 2px 12px">${decks.length} ngày · ${words.length} từ<span class="grow"></span>${mv || !decks.length ? '' : DeckMove.btn()}</div>
    <div class="nd-row" ${mv ? 'hidden' : ''}>
    <button class="newdeck" onclick="go('deck/${NEW_DECK}')"><span class="dname">Từ vựng mới</span><span class="dsub">${nd.length ? nd.length + ' từ lưu khi luyện đọc' : 'Từ chị lưu khi luyện đọc sẽ nằm ở đây'}</span></button>
    <button class="newdeck" onclick="go('refv')"><span class="dname">Từ vựng tham khảo</span><span class="dsub">${refGroups().length ? refGroups().reduce((a, g) => a + g.words.length, 0) + ' từ Hán Hàn' : 'Từ Hán Hàn'}</span></button>
    </div>
    ${mv ? DeckMove.html(F, '') : F.map(([c, ds]) => `${F.length > 1 || c !== NOCAT ? `<div class="cat-h">${DeckMove.head(c)}<span class="small muted">${ds.length} ngày</span></div>` : ''}<div class="sq-grid">${ds.map(deckCard).join('')}</div>`).join('') || `<div class="empty"><div class="big">📂</div>Chưa có bộ từ. Bấm ＋ để thêm từ hoặc nhập file.</div>`}
    ${mv ? '' : '<div style="margin-top:16px" class="center"><button class="btn ghost sm" onclick="VocabAdd.open()">＋ Thêm từ</button> <button class="btn ghost sm" onclick="Importer.pick()">＋ Nhập file</button> <button class="btn ghost sm" onclick="ExportPick.open()">⬇ Tải xuống</button></div>'}</div>`;
  if (mv) DeckMove.wire();
  if (VQ) vocabSearch();
}
let VQ = '';
function wordMatch(w, q, qk) {
  const W = foldKo(w.word), F = foldKo(w.form);
  if (W === qk) return 100;
  if (LANG === 'ja') {
    const q2 = VQ.trim(); if (/[\u3040-\u30ff]/.test(q2)) { const h = JA.hira(q2), k = JA.hira(w.kana || ''), ww = JA.hira(w.word); if (k === h || ww === h) return 95; if (k.startsWith(h) || ww.startsWith(h)) return 70; if (k.includes(h) || ww.includes(h)) return 50; }
    if (/^[a-z' -]+$/i.test(q2) && !/[À-ỹđĐ]/.test(q2)) { const r = JA.roOf(w).replace(/[^a-z]/g, ''), qq = q2.toLowerCase().replace(/[^a-z]/g, ''); if (qq && r === qq) return 90; if (qq.length >= 2 && r.startsWith(qq)) return 55; }
  }
  const isKo = LANG === 'ja' ? /[\u3400-\u9fff]/.test(qk) : LANG === 'zh' ? /[\u3400-\u9fff]/.test(qk) : LANG === 'en' ? /^[a-z' -]+$/i.test(VQ.trim()) && !/[À-ỹđĐ]/.test(VQ) : /[가-힣ㄱ-ㅎ]/.test(qk);
  if (LANG === 'zh' && w.py && /^[a-zA-Z\s\dāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+$/.test(VQ.trim())) {
    const pq = ZH.plain(VQ), pw = ZH.plain(w.py);
    if (pq && pw === pq) return 90; if (pq.length >= 2 && pw.startsWith(pq)) return 50;
  }
  if (isKo && (W.startsWith(qk) || F.startsWith(qk))) return 80;
  if (isKo && (W.includes(qk) || F.includes(qk))) return 60;
  const raw = VQ.trim();
  if (fold(w.vi).split(/[,;\/]\s*/).some(x => x.trim() === q)) return 70;
  const hv = viHit(w.vi, raw); if (hv) return 40 + hv * 10;
  if (viHit(w.en, raw) || (qk && fold(w.zh).includes(qk))) return 45;
  if (qk && w.ex.some(e => foldKo(e.ko).includes(qk))) return 20;
  if (w.ex.some(e => viHit(e.vi, raw) === 2)) return 15;
  return 0;
}
function vocabSearch() {
  const box = $('#vres'), main = $('#vmain'); if (!box) return;
  const q = fold(VQ.trim()), qk = foldKo(VQ);
  if (!q) { box.innerHTML = ''; main.hidden = false; return; }
  main.hidden = true;
  const res = allWords().map(w => [w, wordMatch(w, q, qk)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 200);
  box.innerHTML = `<div class="small muted" style="margin:8px 2px 10px">${res.length ? `Tìm thấy <b>${res.length}${res.length === 200 ? '+' : ''}</b> từ` : 'Không tìm thấy từ nào'} cho “${esc(VQ.trim())}”</div>
    <div class="wlist">${res.map(([w]) => `<button class="witem" onclick="go('word/${w.id}')"><span class="grow" style="min-width:0"><div class="w ko">${esc(w.word)}</div><div class="m">${viHtml(w)}</div></span><span class="chip new">${esc((ST.decks[w.deck] || {}).name || '')}</span></button>`).join('')}</div>`;
}
// Chọn nhiều ngày để tải xuống
const ExportPick = {
  open() {
    const ds = decksSorted().filter(d => wordsOf(d.id).length);
    Modal.open(`<h3>Tải xuống từ vựng</h3>
      <div class="small muted" style="margin-bottom:8px">Chọn các ngày muốn tải. Muốn chọn từng từ thì mở một ngày rồi bấm "⬇ Chọn từ để tải".</div>
      <label class="row small" style="gap:8px;margin-bottom:6px"><input type="checkbox" onchange="$$('#xp_list input').forEach(c=>c.checked=this.checked)"> <b>Chọn tất cả</b></label>
      <div id="xp_list" class="xplist">${ds.map(d => `<label class="row" style="gap:8px"><input type="checkbox" value="${d.id}"> <span class="grow">${esc(d.name)}</span><span class="small muted">${wordsOf(d.id).length} từ</span></label>`).join('')}</div>
      <div class="row" style="margin-top:12px;gap:8px"><button class="btn primary grow" onclick="ExportPick.go('xlsx')">Excel</button><button class="btn primary grow" onclick="ExportPick.go('csv')">CSV</button><button class="btn primary grow" onclick="ExportPick.go('txt')">txt</button></div>`);
  },
  go(fmt) {
    const ids = $$('#xp_list input:checked').map(c => c.value);
    const ws = ids.flatMap(id => wordsOf(id));
    const name = ids.length === 1 ? ST.decks[ids[0]].name : 'tu-vung-' + dayKey(Date.now());
    if (!ws.length) return toast('Chị chọn ít nhất một ngày nhé');
    Export.run(ws, fmt, name); Modal.close();
  }
};
const DECK_COLORS = ['#fde2ea', '#fdebd8', '#e3f3e6', '#e2ecf9', '#efe5fa', '#fdf5d6', '#dff4f2'];
function deckCard(d) {
  const ws = wordsOf(d.id); const c = counts(ws);
  const due = c.rev + c.lrn; const total = ws.length || 1;
  const n = deckNum(d.name) || [...d.name].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const col = DECK_COLORS[n % DECK_COLORS.length];
  const badge = d.done ? `<span class="due" style="background:#d9f0df;color:#3f8a55">✓ đã xong</span>`
    : due ? `<span class="due">${due} cần ôn</span>` : c.new === ws.length ? `<span class="due" style="background:#fff;color:#5d87b8">mới</span>` : '';
  return `<button class="deck sq ${d.done ? 'isdone' : ''}" style="--dc:${col}" onclick="go('deck/${d.id}')">
    ${badge}
    <span class="dname">${esc(d.name)}</span>
    <span class="dsub">${ws.length} từ · ${c.done} đã thuộc</span>
    <div class="bar"><i class="g" style="width:${c.done / total * 100}%"></i><i class="a" style="width:${c.learning / total * 100}%"></i></div>
  </button>`;
}
function calcStreak() {
  let n = 0, ts = Date.now();
  for (let i = 0; i < 400; i++) {
    const d = ST.daily[dayKey(ts)];
    if (d && d.t > 0) n++; else if (i > 0) break;
    ts -= DAY;
  }
  return n;
}

/* ---------- Thẻ "Từ vựng mới": chỉ lưu để chọn và xuất file (không vào lịch ôn) ---------- */
let NWTab = 'todo', NWSel = new Set();
function NewWordsPage() {
  const d = ST.decks[NEW_DECK]; const all = wordsOf(NEW_DECK);
  const todo = all.filter(w => !w.exported), done = all.filter(w => w.exported).sort((a, b) => b.exported - a.exported || a.idx - b.idx);
  const ws = NWTab === 'done' ? done : todo;
  for (const id of [...NWSel]) if (!ws.some(w => w.id === id)) NWSel.delete(id);
  const nBtn = n => `<button class="pill" onclick="NW.first(${n})" ${ws.length ? '' : 'disabled'}>${n} từ lâu nhất</button>`;
  app().innerHTML = `
    ${topBar(esc(d.name), 'vocab')}

    <div class="filters" style="margin:10px 0"><button class="pill ${NWTab === 'todo' ? 'on' : ''}" onclick="NW.tab('todo')">Chưa xuất <span class="muted">${todo.length}</span></button><button class="pill ${NWTab === 'done' ? 'on' : ''}" onclick="NW.tab('done')">Đã xuất <span class="muted">${done.length}</span></button></div>
    ${ws.length ? `<div class="card selbar nwbar">
      <div class="row wrap" style="gap:6px"><button class="pill" onclick="NW.all(1)">✓ Chọn tất cả</button><button class="pill" onclick="NW.all(0)">✕ Bỏ chọn tất cả</button>${NWTab === 'todo' ? [20, 25, 30, 40].map(nBtn).join('') : ''}</div>
      <div class="row wrap" style="gap:8px;margin-top:10px;align-items:center"><span class="small grow">Đã chọn <b id="selN">${NWSel.size}</b> từ</span>
        <button class="btn sm primary" onclick="NW.go('xlsx')">⬇ Excel</button><button class="btn sm primary" onclick="NW.go('txt')">⬇ txt</button>
        ${NWTab === 'done' ? `<button class="btn sm ghost" onclick="NW.back()">↩ Đưa về Chưa xuất</button>` : ''}<button class="btn sm ghost" onclick="NW.del()">🗑 Xoá</button></div>
      <div class="small muted" style="margin-top:6px">File gồm 3 cột: Từ tiếng Hàn · Nghĩa tiếng Việt · Câu ví dụ tiếng Hàn.</div></div>
      ${listSearch('new')}
      <div class="sq-grid words selecting">${ws.map(w => { const on = NWSel.has(w.id); return `<button class="wsq ${on ? 'picked' : ''}" data-q="${wordQ(w)}" onclick="NW.one(this,'${w.id}')"><span class="tick">${on ? '✓' : ''}</span><span class="w ko">${esc(w.word)}</span>${pronHtml(w.word)}<span class="m">${viHtml(w)}</span></button>`; }).join('')}</div>`
    : NWTab === 'done' ? `<div class="card empty2"><b>Chưa xuất từ nào</b></div>`
    : `<div class="card empty2"><b>${done.length ? 'Đã xuất hết các từ' : 'Chưa có từ nào'}</b><p>Vào trang Luyện đọc, chạm vào một từ để tra nghĩa, rồi bấm <b style="display:inline;font-size:inherit;white-space:nowrap">＋ Thêm vào Từ vựng mới</b>.</p><button class="btn primary" onclick="go('read')">Đi tới Luyện đọc</button></div>`}`;
  listFilter();
}
const NW = {
  list() { const all = wordsOf(NEW_DECK); return NWTab === 'done' ? all.filter(w => w.exported) : all.filter(w => !w.exported); },
  tab(t) { NWTab = t; NWSel.clear(); NewWordsPage(); },
  all(on) { NWSel.clear(); if (on) this.list().forEach(w => NWSel.add(w.id)); NewWordsPage(); },
  first(n) { NWSel.clear(); this.list().slice(0, n).forEach(w => NWSel.add(w.id)); NewWordsPage(); },
  one(el, id) { NWSel.has(id) ? NWSel.delete(id) : NWSel.add(id); const on = NWSel.has(id); el.classList.toggle('picked', on); el.querySelector('.tick').textContent = on ? '✓' : ''; $('#selN').textContent = NWSel.size; },
  picked() { return this.list().filter(w => NWSel.has(w.id)); },
  go(fmt) {
    const ws = this.picked(); if (!ws.length) return toast('Chị chọn ít nhất một từ nhé');
    const dt = new Date(); const name = `Tu vung moi ${dt.getDate()}-${dt.getMonth() + 1}-${dt.getFullYear()}`;
    Export.run3(ws, fmt, name);
    const t = Date.now(); ws.forEach(w => { w.exported = t; touch(w); }); save(); NWSel.clear(); NewWordsPage();
  },
  back() { const ws = this.picked(); if (!ws.length) return toast('Chị chọn ít nhất một từ nhé'); ws.forEach(w => { delete w.exported; touch(w); }); save(); NWSel.clear(); toast(`Đã đưa ${ws.length} từ về Chưa xuất`); NewWordsPage(); },
  del() {
    const ws = this.picked(); if (!ws.length) return toast('Chị chọn ít nhất một từ nhé');
    if (!confirm(`Xoá ${ws.length} từ đã chọn khỏi Từ vựng mới?`)) return;
    ws.forEach(w => { w.del = 1; touch(w); }); save(); NWSel.clear(); toast(`Đã xoá ${ws.length} từ`); NewWordsPage();
  }
};

/* ---------- Trang một ngày: lưới ô vuông ---------- */
let deckSel = null; // Set id từ đang chọn để tải xuống
function DeckPage(id) {
  if (id === NEW_DECK) { newDeck(); return NewWordsPage(); }
  const d = ST.decks[id]; if (!d) return go('vocab');
  if (deckSel && deckSel.deck !== id) deckSel = null;
  const ws = wordsOf(id); const c = counts(ws); const sp = id === NEW_DECK;
  app().innerHTML = `
    ${topBar(esc(d.name), d.kind === 'idiom' ? 'idiom' : 'vocab', sp ? '' : `<button class="iconbtn" onclick="deckMenu('${id}')">⋯</button>`)}
    <div class="dstats"><span class="chip new">${c.new} mới</span><span class="chip lrn">${c.learning} đang học</span><span class="chip done">${c.done} đã thuộc</span>
      ${c.rev + c.lrn ? `<span class="chip tp">${c.rev + c.lrn} cần ôn hôm nay</span>` : ''}
    </div>
    ${sp ? '' : `<button class="btn block ${d.done ? '' : 'ghost'} donebtn" style="margin-top:10px" onclick="toggleDeckDone('${id}')">${d.done ? '✓ ' + LC.Unit + ' này đã xong · bấm để bỏ đánh dấu' : '☐ Đánh dấu ' + LC.unit + ' này đã xong'}</button>
    ${d.done ? `<div class="small muted" style="margin:6px 2px 0">Các từ của ${LC.unit} này không tính là từ mới nữa, chỉ xuất hiện khi đến lịch ôn từ cũ.</div>` : ''}`}
    ${ws.length ? `<div class="modes">
      <button class="mode" onclick="go('study/${id}')"><span class="i">🎴</span>Flashcard</button>
      <button class="mode" onclick="go('play/quiz/deck:${id}')"><span class="i">✏️</span>Luyện tập</button>
      <button class="mode" onclick="go('play/match/deck:${id}')"><span class="i">🧩</span>Nối từ</button>
      <button class="mode" onclick="go('play/trans/deck:${id}')"><span class="i">💬</span>Dịch câu</button>
    </div>` : ''}
    <div class="section-t"><h3>Danh sách từ <span class="cnt">${ws.length}</span></h3><span class="row wrap" style="gap:6px;justify-content:flex-end;white-space:nowrap"><button class="btn sm ghost" onclick="VocabAdd.open('${id}')">＋ Thêm từ</button>${ws.length ? `<button class="btn sm ghost" onclick="deckSelToggle('${id}')">${deckSel ? '✕ Thôi chọn' : '☑ Chọn từ'}</button><button class="btn sm ghost" onclick="go('study/browse:${id}')">👀 Lật xem tất cả</button>` : ''}</span></div>
    ${deckSel ? `<div class="card selbar"><label class="row small" style="gap:6px"><input type="checkbox" ${deckSel.size === ws.length ? 'checked' : ''} onchange="deckSelAll('${id}',this.checked)"> Chọn tất cả</label><span class="small grow">Đã chọn <b id="selN">${deckSel.size}</b> từ</span>
      <button class="btn sm primary" id="selK" onclick="deckSelKnown()" ${deckSel.size ? '' : 'disabled'}>${selKnownLabel()}</button><span class="small muted">Tải về:</span>
      <button class="btn sm ghost" onclick="deckSelGo('xlsx')">Excel</button><button class="btn sm ghost" onclick="deckSelGo('csv')">CSV</button><button class="btn sm ghost" onclick="deckSelGo('txt')">txt</button></div>` : ''}
    ${ws.length ? listSearch('deck:' + id) : ''}
    ${ws.length ? `<div class="sq-grid words ${deckSel ? 'selecting' : ''}">${ws.map(w => deckSel ? selSquare(w) : wordSquare(w)).join('')}</div>`
      : `<div class="card empty2"><b>Chưa có từ nào</b><p>Vào trang Luyện đọc, chạm vào một từ để tra nghĩa, rồi bấm <b style="display:inline;font-size:inherit;white-space:nowrap">＋ Thêm vào Từ vựng mới</b>.</p><button class="btn primary" onclick="go('read')">Đi tới Luyện đọc</button></div>`}`;
  listFilter();
}
function selSquare(w) {
  const on = deckSel.has(w.id);
  return `<button class="wsq ${on ? 'picked' : ''}" data-q="${wordQ(w)}" onclick="deckSelOne(this,'${w.id}')"><span class="tick">${on ? '✓' : ''}</span>${status(w) === 'done' ? '<span class="chip done knownchip">đã thuộc</span>' : ''}
    <span class="w ko">${esc(w.word)}</span>${pronHtml(w.word)}<span class="m">${viHtml(w)}</span></button>`;
}
function deckSelToggle(id) { deckSel = deckSel ? null : Object.assign(new Set(), { deck: id }); DeckPage(id); }
function deckSelAll(id, on) { deckSel.clear(); if (on) wordsOf(id).forEach(w => deckSel.add(w.id)); DeckPage(id); }
function deckSelOne(el, wid) { deckSel.has(wid) ? deckSel.delete(wid) : deckSel.add(wid); const on = deckSel.has(wid); el.classList.toggle('picked', on); el.querySelector('.tick').textContent = on ? '✓' : ''; $('#selN').textContent = deckSel.size; const k = $('#selK'); k.disabled = !deckSel.size; k.textContent = selKnownLabel(); }
// Các từ đang chọn đều đã thuộc thì nút thành "Bỏ đã thuộc"
function selAllKnown() { return !!deckSel.size && [...deckSel].every(id => status(ST.words[id]) === 'done'); }
function selKnownLabel() { return selAllKnown() ? '↺ Bỏ đã thuộc' : '✓ Đã thuộc'; }
function deckSelKnown() {
  const on = !selAllKnown(), n = deckSel.size;
  deckSel.forEach(id => setKnown(ST.words[id], on)); save();
  toast(on ? `Đã đánh dấu ${n} từ là đã thuộc` : `Đã bỏ đánh dấu ${n} từ`); DeckPage(deckSel.deck);
}
function deckSelGo(fmt) { const d = ST.decks[deckSel.deck]; Export.run(wordsOf(d.id).filter(w => deckSel.has(w.id)), fmt, d.name); }
function wordPic(w) {
  return w.image ? `<img src="${esc(w.image)}" loading="lazy" alt="" onerror="this.replaceWith(document.createTextNode('${esc(w.emoji || '📘')}'))">` : esc(w.emoji || '📘');
}
/* ---------- Ô tìm trong một bộ từ / từ vựng một bài đọc: lọc tại chỗ ---------- */
let LQ = { key: '', q: '' };
function qKey(...parts) { return esc(fold(parts.filter(Boolean).join(' | '))); }
function listSearch(key) {
  if (LQ.key !== key) LQ = { key, q: '' };
  const ph = LANG === 'zh' ? 'chữ Hán, pinyin hoặc tiếng Việt' : LANG === 'ja' ? 'chữ Nhật hoặc tiếng Việt' : LC.name + ' hoặc tiếng Việt';
  return `<div class="search lsearch"><input class="inp" id="lsq" type="search" placeholder="🔎 Tìm bằng ${ph}…" value="${esc(LQ.q)}" oninput="LQ.q=this.value;listFilter()" autocomplete="off"><div class="small muted" id="lsn"></div></div>`;
}
function listFilter() {
  const q = fold(LQ.q.trim()), c = q.replace(/\s/g, ''); let n = 0;
  $$('#app [data-q]').forEach(el => { const t = el.dataset.q, ok = !q || t.includes(q) || t.replace(/ /g, '').includes(c); el.style.display = ok ? '' : 'none'; if (ok) n++; });
  const out = $('#lsn'); if (out) out.textContent = q ? (n ? `Tìm thấy ${n} từ` : 'Không tìm thấy từ nào') : '';
}
const wordQ = w => qKey(w.word, w.form, w.vi, w.py, w.kana);
function wordSquare(w) {
  const st = status(w);
  return `<button class="wsq" data-q="${wordQ(w)}" onclick="go('word/${w.id}')"><span class="dot ${st}" title="${STATUS_TXT[st]}"></span>
    <span class="w ko">${esc(w.word)}</span>${pronHtml(w.word)}<span class="m">${viHtml(w)}</span></button>`;
}
function wordRow(w) {
  const st = status(w);
  return `<button class="witem" onclick="go('word/${w.id}')">
    <span class="grow" style="min-width:0"><div class="w ko">${esc(w.word)}</div>${pronHtml(w.word)}<div class="m">${viHtml(w)}</div></span>
    <span style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
      <span class="chip ${st}">${STATUS_TXT[st]}</span>${w.topik ? `<span class="chip tp">${lvLabel(w.topik)}</span>` : ''}
    </span></button>`;
}

/* ---------- Thẻ chi tiết một từ, chuyển ‹ › trong cùng ngày ---------- */
function WordPage(id) {
  const w = ST.words[id]; if (!w || w.del) return go('vocab');
  const ws = wordsOf(w.deck); const i = ws.indexOf(w);
  const prev = ws[i - 1], next = ws[i + 1];
  let flipped = false;
  const draw = () => {
    const F = ST.settings.faces.view || DEFAULT_SETTINGS.faces.view;
    app().innerHTML = `${topBar(esc(ST.decks[w.deck]?.name || ''), 'deck/' + w.deck, `<span class="muted small">${i + 1}/${ws.length}</span><button class="iconbtn" onclick="FaceEd.open('view', WordPage.redraw)" title="Cài đặt mặt thẻ">⚙︎</button><button class="iconbtn" onclick="WordEdit.open('${id}')" title="Sửa thẻ">✎</button>`)}
      <div class="scene"><div class="fc ${flipped ? 'flip' : ''}" id="fc" onclick="WordPage.flip()">
        <div class="face front">${renderFace(w, F.front)}<div class="hint">Chạm để lật · vuốt để chuyển từ</div></div>
        <div class="face back">${renderFace(w, F.back)}</div>
      </div></div>
      <div class="catrow">${['new', 'lrn', 'rev', 'done'].map(c => `<button class="pill cat-${c} ${todayCat(w) === c ? 'on' : ''}" onclick="WordPage.cat('${c}')">${CAT_TXT[c]}</button>`).join('')}</div>
      <p class="small muted center" style="margin:0 0 4px">${todayCat(w) === 'later' ? '<span class="chip">Chưa đến hạn</span> ' : ''}${status(w) === 'done' ? '<span class="chip done">Đã thuộc</span> ' : w.srs.state !== 'new' ? `<span class="chip">Nhớ được ${w.srs.okN || 0}/${KNOW_DAYS} ngày</span> ` : ''}Lần ôn tới: ${w.srs.state === 'new' ? 'Chưa học' : dueOf(w.srs) <= Date.now() ? 'Đến hạn ôn' : new Date(dueOf(w.srs)).toLocaleDateString('vi-VN')}${w.srs.lapses ? ` · quên ${w.srs.lapses} lần` : ''}${w.wrong ? ` · sai bài tập ${w.wrong} lần` : ''}</p>
      <div class="center" style="margin:6px 0 10px"><button class="btn sm ghost knownbtn" onclick="WordPage.known()">${status(w) === 'done' ? '↺ Bỏ đã thuộc' : '✓ Đánh dấu đã thuộc'}</button></div>
      <div class="pager">
        <button class="btn" ${prev ? `onclick="go('word/${prev.id}')"` : 'disabled'}>‹ ${prev ? esc(prev.word) : ''}</button>
        <button class="btn primary" onclick="WordPage.flip()">⟲ Lật thẻ</button>
        <button class="btn" ${next ? `onclick="go('word/${next.id}')"` : 'disabled'}>${next ? esc(next.word) : ''} ›</button>
      </div><div id="wnote"></div>`;
    Note.mount($('#wnote'), w.word);
    swipe($('#fc'), d => { const t = d > 0 ? next : prev; if (t) go('word/' + t.id); });
  };
  WordPage.flip = () => { flipped = !flipped; $('#fc').classList.toggle('flip', flipped); };
  WordPage.redraw = draw;
  WordPage.known = () => { const on = status(w) !== 'done'; setKnown(w, on); save(); toast(on ? 'Đã đánh dấu đã thuộc' : 'Đã bỏ đánh dấu đã thuộc'); draw(); };
  WordPage.cat = c => { setTodayCat(w, c); toast('Đã chuyển sang: ' + CAT_TXT[c]); draw(); };
  draw();
  const F0 = ST.settings.faces.view || DEFAULT_SETTINGS.faces.view;
  if (ST.settings.autoplay && F0.front.includes('word')) TTS.speak(w.word);
  const key = e => {
    if (Modal.isOpen()) return;
    if (e.key === 'ArrowLeft' && prev) go('word/' + prev.id);
    if (e.key === 'ArrowRight' && next) go('word/' + next.id);
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); WordPage.flip(); }
  };
  document.addEventListener('keydown', key); cleanup = () => document.removeEventListener('keydown', key);
}
function toggleDeckDone(id) {
  const d = ST.decks[id];
  if (!d.done && !confirm('Đánh dấu "' + d.name + '" đã xong? Các từ chưa học sẽ không tính là từ mới nữa mà chuyển sang lịch ôn từ cũ.')) return;
  const k = setDeckDone(id, !d.done);
  toast(d.done ? `Đã đánh dấu xong · ${k} từ chuyển sang lịch ôn` : 'Đã bỏ đánh dấu');
  route();
}
function deckMenu(id) {
  const d = ST.decks[id];
  Modal.open(`<h3>${esc(d.name)}</h3>
    <div class="field"><label>Tên ${LC.unit}</label><input class="inp" id="dn" value="${esc(d.name)}"></div>
    <button class="btn block" onclick="renameDeck('${id}')">Lưu tên</button><hr class="sep">
    <button class="btn block ghost" onclick="Modal.close();DeckMove.g=vgOf(ST.decks['${id}']);DeckMove.ask('${id}')">📁 Chuyển sang thư mục khác</button><div style="height:8px"></div>
    <button class="btn block ghost" onclick="Importer.pick('${id}')">📥 Nhập thêm/cập nhật từ file (txt, Excel, CSV)</button><div style="height:8px"></div>
    <button class="btn block ghost" onclick="exportDeck('${id}')">📤 Xuất ${LC.unit} này ra file txt</button><div style="height:8px"></div>
    <button class="btn block ghost" onclick="resetDeck('${id}')">↺ Học lại từ đầu (xoá tiến độ)</button><div style="height:8px"></div>
    <button class="btn block ghost" style="color:#c35f5f" onclick="delDeck('${id}')">🗑 Xoá ${LC.unit} này</button>`);
}
function renameDeck(id) { const v = $('#dn').value.trim(); if (v) { ST.decks[id].name = v; touch(ST.decks[id]); save(); } Modal.close(); route(); }
function resetDeck(id) { if (!confirm('Xoá tiến độ học của ngày này?')) return; wordsOf(id).forEach(w => { w.srs = newSrs(); touchSrs(w); }); save(); Modal.close(); route(); }
function delDeck(id) {
  if (!confirm('Xoá ngày này cùng toàn bộ từ trong đó?')) return;
  touch(ST.decks[id]).del = true; wordsOf(id).forEach(w => touch(w).del = true);
  Object.values(ST.words).forEach(w => { if (w.deck === id) { w.del = true; touch(w); } });
  save(); Modal.close(); go('vocab');
}
function deckToTxt(ws) {
  const cl = s => String(s || '').replace(/[\t\r\n]+/g, ' ');
  return ws.map(w => [w.word + (w.form ? ` (${w.form})` : ''), [w.vi, w.zh, w.en].filter(Boolean).join(' -- '),
  ...[0, 1, 2].map(i => w.ex[i] ? `${w.ex[i].ko} – ${w.ex[i].vi}` : ''), w.compounds, w.topik || '', /^data:/.test(w.image) ? '' : w.image].map(cl).join('\t')).join('\n');
}
function exportDeck(id) { const ws = wordsOf(id); if (Export.fromRead(ws)) return Export.run(ws, 'txt', ST.decks[id].name); download(ST.decks[id].name + '.txt', deckToTxt(ws)); }

/* ---------- Hiển thị một mặt thẻ ---------- */
const FIELD_NAMES = { word: 'Từ ' + LC.name + '', vi: 'Nghĩa tiếng Việt', syn: 'Từ đồng nghĩa', zh: 'Nghĩa tiếng Trung', en: 'Nghĩa tiếng Anh', ex: 'Câu ví dụ', compounds: 'Từ ghép, cụm từ', topik: 'Cấp ' + LC.lv + '' };
if (LANG === 'zh') delete FIELD_NAMES.zh;
if (LANG === 'en') FIELD_NAMES.en = 'Định nghĩa tiếng Anh';
function picHtml(w) {
  return `<div class="pic" data-pic="${w.id}">${w.image ? `<img src="${esc(w.image)}" alt="" onerror="this.parentNode.textContent='${esc(w.emoji || '🖼️')}'">` : esc(w.emoji || '🖼️')}</div>`;
}
/* Tiếng Trung: âm Hán Việt luôn ẩn, chỉ hiện khi chị bấm nút "Hán Việt" (chị chốt 02/01/2027).
   Nghĩa của thành ngữ lưu dạng "Hán Việt — nghĩa": tách ra, chỉ hiện nghĩa. Phần trước " — " chỉ là Hán Việt khi số âm bằng số chữ Hán của từ. */
function viSplit(w) {
  const s = String(w.vi || ''), i = LANG === 'zh' ? s.indexOf(' — ') : -1, n = (String(w.word || '').match(/[\u3400-\u9fff]/g) || []).length;
  return i > 0 && s.slice(0, i).split(/[\s,，;·-]+/).filter(Boolean).length === n ? [s.slice(0, i).trim(), s.slice(i + 3).trim()] : ['', s];
}
const viHtml = w => esc(viSplit(w)[1]);
const hvBtn = hv => hv ? `<button type="button" class="hvbtn" data-hv="${esc(hv)}" title="Hiện, ẩn âm Hán Việt" onclick="event.stopPropagation();hvTog(this)">Hán Việt</button>` : '';
function hvTog(b) { b.textContent = b.classList.toggle('on') ? b.dataset.hv : 'Hán Việt'; b.blur(); }
// Thứ tự hiện trong thẻ (chị tự sắp ở Cài đặt mặt thẻ)
const FACE_ORDER = ['word', 'vi', 'syn', 'zh', 'en', 'topik', 'ex', 'compounds'];
// Ghi chú chỉ là từ loại (N, V, A, V/A, adj., danh từ…) thì không hiện trên thẻ; dữ liệu vẫn giữ
const POS_TAG = /^\s*(?:(?:n|v|a|adj|adv|noun|verb|adjective|adverb|vt|vi|danh từ|động từ|tính từ|phó từ|trạng từ|명사|동사|형용사|부사)\.?\s*(?:[\/,·&+]\s*|$))+$/i;
function faceOrder(F) { const o = (F && F.order || []).filter(k => FACE_ORDER.includes(k)); FACE_ORDER.forEach((k, i) => { if (!o.includes(k)) o.splice(i ? o.indexOf(FACE_ORDER[i - 1]) + 1 : 0, 0, k); }); return o; }
// "Đồng nghĩa: …" trong ô từ ghép được hiện thành mục riêng
function splitSyn(c) { const p = String(c || '').split(/\s*;\s*/).filter(Boolean), re = /^Đồng nghĩa\s*:\s*/i; return { syn: p.filter(x => re.test(x)).map(x => x.replace(re, '')).join('、'), comp: p.filter(x => !re.test(x)).join('; ') }; }
function faceHas(F, side, k) { return F[side].includes(k) || (k === 'syn' && side === 'back' && !F.synSet); }   // mục mới: mặc định hiện ở mặt sau
function renderFace(w, fields, opts = {}) {
  const parts = {}, put = (k, h) => { parts[k] = (parts[k] || '') + h; };
  const set = new Set(fields), F = Object.values(ST.settings.faces || {}).find(f => f.front === fields || f.back === fields);
  if (F && F.back === fields && faceHas(F, 'back', 'syn')) set.add('syn');
  const sc = splitSyn(w.compounds);
  if (set.has('word')) put('word', `<div class="row" style="justify-content:center"><div class="bigword ko">${esc(w.word)}</div><button class="say" onclick="event.stopPropagation();TTS.speak('${esc(w.word).replace(/'/g, '')}')">🔊</button></div>${LANG !== 'ko' ? zhSub(w) : ''}<div class="wsub">${pronHtml(w.word)}${w.form && !POS_TAG.test(w.form) ? `<div class="form ko">${esc(w.form)}</div>` : ''}</div>`);
  if (set.has('vi') && w.vi) put('vi', `<div class="vi">${viHtml(w)}</div>`);
  if (set.has('vi') && w.origin) put('vi', `<div class="origin"><b>Xuất xứ:</b> ${esc(w.origin)}</div>`);
  if (set.has('zh') && w.zh) put('zh', `<div class="zh" lang="zh-CN">${LANG === 'ko' ? XL.html(w.zh, 'zh') : esc(w.zh)}</div>`);
  if (set.has('en') && w.en && !(LANG === 'zh' && isIdiom(w))) put('en', `<div class="en">${LANG === 'ko' ? XL.html(w.en, 'en') : esc(w.en)}</div>`);
  if (set.has('topik') && w.topik) put('topik', `<span class="chip tp">${lvLabel(w.topik)}${w.topikGuess ? ' (gợi ý)' : ''}</span>`);
  if (set.has('ex') && w.ex.length) put('ex', exHtml(w));
  if (set.has('compounds') && sc.comp) put('compounds', `<div class="comp"><b>Từ ghép, cụm từ:</b> <span class="ko">${esc(sc.comp)}</span></div>`);
  if (set.has('syn') && sc.syn) put('syn', `<div class="syn"><b>Đồng nghĩa:</b> <span class="ko">${esc(sc.syn)}</span></div>`);
  return `<div class="mid">${faceOrder(F).map(k => parts[k] || '').join('')}</div>`;
}
// Cách đọc khi có biến âm, hiện dưới từ (chỉ tiếng Hàn)
function pronHtml(word) { const p = LANG === 'ko' ? KoPron.of(word) : ''; return p ? `<div class="pron ko">[${esc(p)}]</div>` : ''; }
function exHtml(w) {
  const hid = ST.settings.hideExVi;
  return `<div class="exs">${w.ex.map(e => `<div class="ex" data-lk="${esc(e.ko)}" data-lv="${esc(e.vi || '')}" onclick="event.stopPropagation();const v=this.querySelector('.v');v&&v.classList.toggle('hid')"><div class="row" style="align-items:flex-start"><div class="k ko grow">${typeof exLookHtml === 'function' ? exLookHtml(e.ko, w.word) : highlight(e.ko, w.word)}</div><button class="say exsay" onclick="event.stopPropagation();TTS.speak(this.dataset.t)" data-t="${esc(e.ko)}">🔊</button></div>
    ${e.vi && ST.settings.exVi !== false ? `<div class="v ${hid ? 'hid' : ''}">${esc(e.vi)}</div>` : ''}</div>`).join('')}</div>`;
}

/* ---------- Flashcard SRS ---------- */
function buildQueue(scope) {
  if (scope === 'idiom') {   // thành ngữ: giới hạn mới riêng, ôn hết các câu đến hạn
    const ws = allWords().filter(isIdiom), now = Date.now();
    return { learn: ws.filter(w => w.srs.state === 'learning'), rev: ws.filter(w => revDue(w, now)).sort(byRevPriority),
      nw: ws.filter(w => w.srs.state === 'new' && inIdiomPick(w.deck)).sort((a, b) => (a.deck < b.deck ? -1 : a.deck > b.deck ? 1 : 0) || a.idx - b.idx).slice(0, idiomLeft()), cram: [] };
  }
  let words;
  const evening = scope === 'evening';
  if (scope === 'all' || evening) words = srsWords();
  else words = wordsOf(scope);
  const now = Date.now(); const L = limitsLeft();
  const deckOrder = {}; decksSorted().reverse().forEach((d, i) => deckOrder[d.id] = i);
  const learn = words.filter(w => w.srs.state === 'learning');
  let rev = words.filter(w => revDue(w, now)).sort(byRevPriority);
  if (evening) rev.sort((a, b) => firstToday(b) - firstToday(a));
  rev = rev.slice(0, L.r);
  const nw = evening ? [] : scope === 'all' ? todayNewWords() : words.filter(w => w.srs.state === 'new').sort((a, b) => (deckOrder[a.deck] - deckOrder[b.deck]) || a.idx - b.idx).slice(0, L.n);
  // Buổi tối: ôn thêm các từ học sáng nay (không làm thay đổi lịch, trừ khi bấm "Lại")
  const cram = evening ? shuffle(words.filter(w => firstToday(w) && w.srs.state === 'review' && dueOf(w.srs, now) > now)) : [];
  return { learn, rev, nw, cram };
}

function Study(scope) {
  if (scope && scope.startsWith('browse:')) return Browse(scope.slice(7));
  const deck = ST.decks[scope];
  const title = scope === 'idiom' ? 'Học ' + IDM.one : scope === 'all' ? 'Học hôm nay' : scope === 'evening' ? 'Ôn tối' : deck ? esc(deck.name) : 'Flashcard';
  const back = deck ? 'deck/' + scope : scope === 'idiom' ? 'idiom' : 'vocab';
  let Q = buildQueue(scope);
  let seenU, cur = null, curKind = '', flipped = false, history = [], redo = [], extraNew = 0, newRun = 0;
  const dir = () => ST.settings.dir;
  // Nhớ phiên học trong ngày (thẻ đang học, hàng đợi, các lượt đã chấm để quay lại) — thoát ra vào lại vẫn đúng chỗ
  const SKEY = 'tv-study-' + LANG + '-' + scope;
  const ids = a => a.map(w => w.id);
  const qIds = q => ({ learn: ids(q.learn), rev: ids(q.rev), nw: ids(q.nw), cram: ids(q.cram) });
  const ws = a => (a || []).map(id => ST.words[id]).filter(w => w && !w.del);
  const snapOut = h => ({ w: h.w.id, srs: h.srs, Q: qIds(h.Q), day: h.day, g: h.g, kind: h.kind });
  const snapIn = h => { const w = ST.words[h.w]; return w && { w, srs: h.srs, Q: { learn: ws(h.Q.learn), rev: ws(h.Q.rev), nw: ws(h.Q.nw), cram: ws(h.Q.cram) }, day: h.day, g: h.g, kind: h.kind }; };
  function keep() {
    try { localStorage.setItem(SKEY, JSON.stringify({ day: dayKey(), cur: cur && cur.id, kind: curKind, flipped, newRun, Q: qIds(Q), hist: history.map(snapOut), redo: redo.map(snapOut) })); } catch (e) {}
  }
  function restore() {
    let S = null; try { S = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) {}
    if (!S || S.day !== dayKey()) return false;
    const st = k => w => w.srs.state === k;
    // Hàng đợi đã lưu, bỏ các từ đã học ở nơi khác; từ đang học lấy lại theo trạng thái thật
    // Từ mới: đúng danh sách của hôm nay như ngoài trang chủ (vừa thêm bộ, đổi số lượng, đồng bộ từ máy khác…), giữ thứ tự của phiên đã lưu
    const saved = ws(S.Q.nw).filter(w => Q.nw.includes(w));
    Q = { learn: Q.learn, rev: Q.rev, nw: saved.concat(Q.nw.filter(w => !saved.includes(w))), cram: ws(S.Q.cram) };
    history = (S.hist || []).map(snapIn).filter(Boolean); redo = (S.redo || []).map(snapIn).filter(Boolean); newRun = S.newRun || 0;
    const c = S.cur && ST.words[S.cur];
    if (!c || c.del) return false;
    const inQ = [Q.learn, Q.rev, Q.nw, Q.cram].some(a => a.includes(c));
    if (!inQ && !redo.length) return false;
    cur = c; curKind = S.kind || (c.srs.state === 'new' ? 'new' : c.srs.state === 'learning' ? 'learn' : 'rev'); flipped = !!S.flipped;
    render(); return true;
  }

  function next() {
    const now = Date.now();
    Q.learn.sort((a, b) => a.srs.due - b.srs.due);
    const dueLearn = Q.learn.filter(w => w.srs.due <= now);
    let pick = null, kind = '';
    // Ưu tiên: từ đang học đến lượt (ôn lại từ mới) → từ mới (2 từ mới rồi 1 từ cũ, xen kẽ) → từ cũ cần ôn
    if (dueLearn.length) { pick = dueLearn[0]; kind = 'learn'; }
    else if (Q.nw.length && (newRun < 2 || !Q.rev.length)) { pick = Q.nw[0]; kind = 'new'; newRun++; }
    else if (Q.rev.length) { pick = Q.rev[0]; kind = 'rev'; newRun = 0; }
    else if (Q.nw.length) { pick = Q.nw[0]; kind = 'new'; }
    else if (Q.rev.length) { pick = Q.rev[0]; kind = 'rev'; }
    else if (Q.cram.length) { pick = Q.cram[0]; kind = 'cram'; }
    else if (Q.learn.length && Q.learn[0].srs.due - now < 20 * MIN) { pick = Q.learn[0]; kind = 'learn'; }
    cur = pick; curKind = kind; flipped = false;
    render();
  }
  const navHtml = () => `<div class="snav"><button class="btn sm ghost" onclick="Study.undo()" ${history.length ? '' : 'disabled'} title="Quay lại từ trước (phím ←)">‹ Từ trước</button>
    <button class="btn sm ghost" onclick="Study.fwd()" ${redo.length || (cur && curKind !== 'learn') ? '' : 'disabled'} title="${redo.length ? 'Đi tiếp, giữ cách chấm cũ' : 'Bỏ qua, để từ này sau'} (phím →)">${redo.length ? 'Từ sau ›' : 'Bỏ qua ›'}</button></div>`;
  function cntHtml() {
    const now = Date.now();
    const c = k => ({ new: 'n', learn: 'l', rev: 'r', cram: 'r' }[curKind] === k ? ' cur' : '');
    return `<span class="n${c('n')}" title="Từ mới">${Q.nw.length}</span><span class="l${c('l')}" title="Đang học">${Q.learn.filter(w => w.srs.due - now < 20 * MIN).length}</span><span class="r${c('r')}" title="Cần ôn">${Q.rev.length + Q.cram.length}</span>`;
  }
  function render() {
    seenU = cur && cur.u;
    const F = ST.settings.faces[dir()];
    if (!cur) {
      const left = Q.learn.length ? `<p class="muted">Còn ${Q.learn.length} từ đang học sẽ đến lượt sau ít phút nữa.</p>` : '';
      const over = scope === 'idiom' ? 0 : (scope === 'all' || scope === 'evening' ? srsWords() : wordsOf(scope)).filter(w => revDue(w)).length;
      app().innerHTML = `${topBar(title, back)}<div class="card done-box"><div class="big">🌸</div><h2>Xong phần hôm nay rồi!</h2>${left}
        ${over ? MoreRev.html(over, 'Study.moreRev') : ''}
        <p class="muted">Hôm nay: ${today().n} từ mới · ${today().r} lượt ôn</p>
        <div class="row wrap" style="justify-content:center;gap:8px">
          ${!['all', 'evening', 'idiom'].includes(scope) ? `<button class="btn" onclick="Study.more()">＋ Học thêm 10 từ mới</button><button class="btn ghost" onclick="go('study/browse:${scope}')">👀 Lật xem tự do</button>` : ''}
          ${history.length ? `<button class="btn ghost" onclick="Study.undo()">‹ Từ trước</button>` : ''}
          <button class="btn ghost" onclick="go('play/quiz/${scope === 'evening' ? 'morning' : scope === 'all' ? 'today' : scope === 'idiom' ? 'idiom' : 'deck:' + scope}')">✏️ Làm bài tập</button>
          ${scope === 'all' ? `<button class="btn ghost" onclick="go('vocab')">Toàn bộ từ vựng</button>` : ''}
        </div></div>`;
      keep(); return;
    }
    const w = cur;
    const opts = [1, 2, 3, 4].map(g => curKind === 'cram' && g > 1 ? 'giữ lịch' : fmtIvl(w.srs, schedule(w.srs, g)));
    app().innerHTML = `
      <div class="study-top">
        ${Nav.html(back)}
        <div class="grow"><b>${title}</b> ${curKind === 'cram' ? '<span class="chip lrn">ôn từ sáng nay</span>' : `<span class="kchip k-${curKind}">${{ new: 'Từ mới', learn: 'Đang học', rev: 'Cần ôn' }[curKind] || ''}</span>`}</div>
        <div class="cnt">${cntHtml()}</div>
        <button class="iconbtn" title="Đảo chiều thẻ" onclick="Study.flipDir()">⇄</button>
        <button class="iconbtn" title="Cài đặt mặt thẻ" onclick="FaceEd.open(ST.settings.dir, ()=>Study.rerender())">⚙︎</button>
        <button class="iconbtn" title="Sửa thẻ" onclick="WordEdit.open('${w.id}', ()=>Study.rerender())">✎</button>
      </div>
      <div class="scene"><div class="fc kind-${curKind} ${flipped ? 'flip' : ''}" id="fc" onclick="Study.flip()">
        <div class="face front">${renderFace(w, F.front)}<div class="hint">Chạm để lật thẻ</div></div>
        <div class="face back">${renderFace(w, F.back)}</div>
      </div></div>
      <div id="act">${flipped ? gradesHtml(opts) : `<button class="btn primary block showbtn" onclick="Study.flip()">Xem đáp án</button>`}</div>${navHtml()}`;
    keep();
    if (!flipped && ST.settings.autoplay && F.front.includes('word')) TTS.speak(w.word);
    IMG.auto(w).then(ok => { if (ok && cur === w) $$(`[data-pic="${w.id}"]`).forEach(el => el.outerHTML = picHtml(w)); });
  }
  function gradesHtml(o) {
    const L = ['Lại', 'Khó', 'Được', 'Dễ'];
    return `<div class="grades">${L.map((t, i) => `<button class="grade g${i + 1}" onclick="Study.grade(${i + 1})">${t}<small>${o[i]}</small></button>`).join('')}</div>`;
  }
  Study.flip = () => {
    if (!cur) return;
    flipped = !flipped;
    $('#fc').classList.toggle('flip', flipped);
    const o = [1, 2, 3, 4].map(g => curKind === 'cram' && g > 1 ? 'giữ lịch' : fmtIvl(cur.srs, schedule(cur.srs, g)));
    $('#act').innerHTML = flipped ? gradesHtml(o) : `<button class="btn primary block showbtn" onclick="Study.flip()">Xem đáp án</button>`;
    keep();
    const F = ST.settings.faces[dir()];
    if (flipped && ST.settings.autoplay && F.back.includes('word') && !F.front.includes('word')) TTS.speak(cur.word);
  };
  Study.grade = (g, keepRedo) => {
    if (!cur || !flipped) return;
    const w = cur;
    if (!keepRedo) redo = [];
    const snap = { w, srs: JSON.parse(JSON.stringify(w.srs)), Q: { learn: [...Q.learn], rev: [...Q.rev], nw: [...Q.nw], cram: [...Q.cram] }, day: { ...today() }, g, kind: curKind };
    const rm = arr => { const i = arr.indexOf(w); if (i >= 0) arr.splice(i, 1); };
    rm(Q.learn); rm(Q.rev); rm(Q.nw); rm(Q.cram);
    if (curKind === 'cram' && g > 1) { const t = today(); t.t++; t.ok++; markMemory(w.srs, g, isKnown(w.srs)); logDay(w.srs, snap.srs); w.srs.last = Date.now(); touchSrs(w); save(); }
    else answer(w, g);
    if (w.srs.state === 'learning') Q.learn.push(w);
    history.push(snap); if (history.length > 30) history.shift();
    next();
  };
  // ‹ Từ trước: trả từ vừa chấm về như trước khi chấm (chấm lại được). Từ sau ›: đi tiếp với cách chấm cũ; nếu không có thì bỏ qua từ này, để sau
  Study.undo = () => {
    const s = history.pop(); if (!s) return;
    if (cur || redo.length) redo.push({ ...s }); else redo.push(s);
    s.w.srs = s.srs; touchSrs(s.w); Q = s.Q; ST.daily[dayKey()] = s.day; save();
    cur = s.w; flipped = true; curKind = s.kind || (s.w.srs.state === 'new' ? 'new' : s.w.srs.state === 'learning' ? 'learn' : 'rev'); render();
  };
  Study.fwd = () => {
    if (redo.length) { const s = redo.pop(); if (cur !== s.w) { cur = s.w; } flipped = true; Study.grade(s.g, true); return; }
    if (!cur || curKind === 'learn') return;
    const a = { new: Q.nw, rev: Q.rev, cram: Q.cram }[curKind]; if (!a) return;
    const i = a.indexOf(cur); if (i >= 0) { a.splice(i, 1); a.push(cur); }
    if (curKind === 'new') newRun = Math.max(0, newRun - 1);
    if (a.length === 1) { toast('Chỉ còn từ này trong nhóm'); return; }
    next();
  };
  Study.flipDir = () => { ST.settings.dir = dir() === 'kv' ? 'vk' : 'kv'; touch(ST.settings); save(); flipped = false; render(); toast(dir() === 'kv' ? 'Chiều thẻ: ' + LC.ab + ' → Việt' : 'Chiều thẻ: Việt → ' + LC.ab + ''); };
  Study.rerender = () => render();
  // Máy khác vừa ôn (đồng bộ về): lập lại hàng đợi, thẻ đã ôn ở máy kia thì chuyển sang thẻ khác
  window.studyRefresh = () => {
    const stale = cur && cur.u !== seenU;
    keep(); Q = buildQueue(scope);
    if (stale || !restore()) next();
  };
  Study.moreRev = n => { const t = today(); t.xr = (t.xr || 0) + n; save(); Q = buildQueue(scope); next(); };
  Study.more = () => {
    extraNew += 10;
    const t = today(); t.xn = (t.xn || 0) + 10;   // nới giới hạn từ mới hôm nay thêm 10
    save(); Q = buildQueue(scope); next();
  };
  const key = e => {
    if (Modal.isOpen()) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flipped ? Study.grade(3) : Study.flip(); }
    else if (flipped && /^[1-4]$/.test(e.key)) Study.grade(+e.key);
    else if (e.key === 'ArrowLeft') Study.undo();
    else if (e.key === 'ArrowRight') Study.fwd();
  };
  document.addEventListener('keydown', key);
  cleanup = () => { document.removeEventListener('keydown', key); window.studyRefresh = null; };
  if (!restore()) next();
}

/* ---------- Lật xem tự do (không chấm điểm) ---------- */
function Browse(deckId) {
  const ws = deckId === 'all' ? allWords() : wordsOf(deckId);
  let i = 0, flipped = false;
  const back = ST.decks[deckId] ? 'deck/' + deckId : '';
  function render() {
    const w = ws[i]; if (!w) return go(back);
    const F = ST.settings.faces[ST.settings.dir];
    app().innerHTML = `<div class="study-top">${Nav.html(back)}
      <div class="grow"><b>Lật xem</b> <span class="muted small">${i + 1}/${ws.length}</span></div>
      <button class="iconbtn" onclick="Browse.shuf()" title="Xáo trộn">🔀</button>
      <button class="iconbtn" onclick="FaceEd.open(ST.settings.dir, ()=>Browse.r())" title="Cài đặt mặt thẻ">⚙︎</button>
      <button class="iconbtn" onclick="WordEdit.open('${w.id}', ()=>Browse.r())">✎</button></div>
      <div class="progress"><i style="width:${(i + 1) / ws.length * 100}%"></i></div>
      <div class="scene"><div class="fc ${flipped ? 'flip' : ''}" id="fc" onclick="Browse.flip()">
        <div class="face front">${renderFace(w, F.front)}<div class="hint">Chạm để lật · vuốt hoặc dùng nút để chuyển</div></div>
        <div class="face back">${renderFace(w, F.back)}</div></div></div>
      <div class="row"><button class="btn block grow" onclick="Browse.go(-1)" ${i ? '' : 'disabled'}>‹ Trước</button><button class="btn primary block grow" onclick="Browse.go(1)">${i < ws.length - 1 ? 'Tiếp ›' : 'Xong'}</button></div>`;
    if (!flipped && ST.settings.autoplay && F.front.includes('word')) TTS.speak(w.word);
    IMG.auto(w).then(ok => { if (ok && ws[i] === w) $$(`[data-pic="${w.id}"]`).forEach(el => el.outerHTML = picHtml(w)); });
    swipe($('#fc'), d => Browse.go(d));
  }
  Browse.flip = () => { flipped = !flipped; $('#fc').classList.toggle('flip', flipped); };
  Browse.go = d => { i += d; if (i < 0) i = 0; flipped = false; render(); };
  Browse.shuf = () => { const s = shuffle(ws); ws.splice(0, ws.length, ...s); i = 0; render(); };
  Browse.r = render;
  render();
}
function swipe(el, cb) {
  let x0 = null;
  el.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  el.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60) cb(dx < 0 ? 1 : -1); x0 = null; });
}

/* ---------- Hộp thoại ---------- */
const Modal = {
  open(html, onClose) {
    this.close();
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal">${html}</div>`;
    // Chỉ đóng khi bấm hẳn vào nền (nhấn và thả chuột đều ở nền), không đóng khi kéo chuột từ ô nhập ra ngoài
    let downBg = false; bg.addEventListener('mousedown', e => { downBg = e.target === bg; });
    bg.addEventListener('click', e => { if (e.target === bg && downBg && !bg.dataset.sticky) this.close(); downBg = false; });
    bg.addEventListener('keydown', e => e.stopPropagation()); bg.addEventListener('keyup', e => e.stopPropagation());
    document.body.appendChild(bg); this.onClose = onClose;
    return bg.firstChild;
  },
  close() { const m = $('.modal-bg'); if (m) { m.remove(); const f = this.onClose; this.onClose = null; f && f(); } },
  isOpen() { return !!$('.modal-bg'); }
};

/* ---------- Xem chi tiết một từ ---------- */
const WordView = {
  open(id) {
    const w = ST.words[id]; if (!w) return;
    const st = status(w), s = w.srs;
    const next = s.state === 'new' ? 'Chưa học' : dueOf(s) <= Date.now() ? 'Đến hạn ôn' : new Date(dueOf(s)).toLocaleDateString('vi-VN');
    Modal.open(`<div class="face" style="position:static;box-shadow:none;background:none;padding:0;overflow:visible">${renderFace(w, ['word', 'vi', 'syn', 'zh', 'en', 'topik'])}</div>
      ${w.ex.length ? exHtml(w) : ''}
      ${splitSyn(w.compounds).comp ? `<div class="comp" style="margin-top:8px"><b>Từ ghép, cụm từ:</b> <span class="ko">${esc(splitSyn(w.compounds).comp)}</span></div>` : ''}
      ${w.note ? `<p class="small">📝 ${esc(w.note)}</p>` : ''}
      <p class="small muted center">${STATUS_TXT[st]} · Lần ôn tới: ${next}${s.lapses ? ` · quên ${s.lapses} lần` : ''}${w.wrong ? ` · sai bài tập ${w.wrong} lần` : ''} · ${esc(ST.decks[w.deck]?.name || '')}</p>
      <div class="row"><button class="btn block grow" onclick="WordEdit.open('${id}')">✎ Sửa thẻ</button><button class="btn ghost block grow" onclick="Modal.close()">Đóng</button></div>`);
  }
};

/* ---------- Sửa thẻ ---------- */
const WordEdit = {
  open(id, after) {
    const w = ST.words[id]; if (!w) return;
    this.w = w; this.after = after; this.image = w.image;
    const ex = [0, 1, 2].map(i => w.ex[i] || { ko: '', vi: '' });
    Modal.open(`<h3>Sửa thẻ</h3>
      <div class="row"><div class="field grow"><label>Từ ${LC.name}</label><input class="inp ko" id="e_word" value="${esc(w.word)}"></div>
      <div class="field" style="width:34%"><label>Dạng chia / ghi chú</label><input class="inp ko" id="e_form" value="${esc(w.form)}"></div></div>
      <div class="field"><label>Nghĩa tiếng Việt</label><input class="inp" id="e_vi" value="${esc(w.vi)}"></div>
      ${LANG === 'zh' ? `<div class="row"><div class="field grow"><label>Pinyin</label><input class="inp" id="e_py" value="${esc(w.py || '')}"></div><div class="field grow"><label>Hán Việt</label><input class="inp" id="e_hv" value="${esc(w.hv || '')}"></div></div>${isIdiom(w) ? `<div class="field"><label>Xuất xứ</label><textarea class="inp" id="e_or">${esc(w.origin || '')}</textarea></div>` : ''}` : ''}
      ${LANG === 'en' ? `<div class="row"><div class="field grow"><label>IPA (Mỹ)</label><input class="inp" id="e_ipa" value="${esc(w.ipa || '')}"></div><div class="field grow"><label>IPA (Anh)</label><input class="inp" id="e_ipauk" value="${esc(w.ipaUk || '')}"></div></div>` : ''}
      <div class="row"><div class="field grow" ${LANG === 'zh' ? 'hidden' : ''}><label>Nghĩa tiếng Trung</label><input class="inp" id="e_zh" value="${esc(w.zh)}"></div>
      <div class="field grow"><label>${LANG === 'en' ? 'Định nghĩa tiếng Anh' : 'Nghĩa tiếng Anh'}</label><input class="inp" id="e_en" value="${esc(w.en)}"></div></div>
      ${ex.map((e, i) => `<div class="field"><label>Ví dụ ${i + 1}</label><input class="inp ko" id="e_k${i}" placeholder="Câu ${LC.name}" value="${esc(e.ko)}"><input class="inp" style="margin-top:6px" id="e_v${i}" placeholder="Dịch tiếng Việt" value="${esc(e.vi)}"></div>`).join('')}
      <div class="field"><label>Từ ghép, cụm từ (cách nhau bằng dấu ;)</label><textarea class="inp ko" id="e_comp">${esc(w.compounds)}</textarea></div>
      <div class="row"><div class="field grow"><label>Cấp ${LC.lv}</label><select class="inp" id="e_tp"><option value="0">Chưa rõ</option>${lvList().map(n => `<option ${w.topik == n ? 'selected' : ''} value="${n}">${lvLabel(n)}</option>`).join('')}</select></div>
      <div class="field" style="width:30%"><label>Biểu tượng</label><input class="inp" id="e_emoji" value="${esc(w.emoji)}" maxlength="4"></div></div>
      <div class="field" style="display:none"><label>Hình ảnh</label>
        <div class="row"><div class="witem" style="width:auto;box-shadow:none;padding:0;background:none"><span class="em" id="e_imgprev" style="width:64px;height:64px">${w.image ? `<img src="${esc(w.image)}">` : esc(w.emoji || '🖼️')}</span></div>
        <div class="grow row wrap" style="gap:6px"><button class="btn sm" onclick="WordEdit.findImg()">🔍 Tìm ảnh</button>
        <label class="btn sm">📷 Ảnh từ máy<input type="file" accept="image/*" hidden onchange="WordEdit.upload(this)"></label>
        <button class="btn sm ghost" onclick="WordEdit.setImg('')">Bỏ ảnh</button></div></div>
        <input class="inp" id="e_imgq" style="margin-top:8px" placeholder="Từ khoá tìm ảnh (tiếng Anh tìm tốt hơn)" value="${esc(w.imgq || w.en || '')}">
        <input class="inp" id="e_imgurl" style="margin-top:6px" placeholder="…hoặc dán link ảnh" value="${/^data:/.test(w.image) ? '' : esc(w.image)}" oninput="WordEdit.setImg(this.value.trim(), true)">
        <div class="imggrid" id="e_imgs"></div></div>
      <div class="field"><label>Ghi chú riêng</label><textarea class="inp" id="e_note">${esc(w.note || '')}</textarea></div>
      <div class="row"><button class="btn primary block grow" onclick="WordEdit.save()">Lưu</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>
      <hr class="sep"><div class="row wrap" style="gap:8px"><button class="btn sm ghost" onclick="WordEdit.reset()">↺ Học lại từ này</button><button class="btn sm ghost" onclick="WordEdit.known()">${status(w) === 'done' ? '↺ Bỏ đã thuộc' : '✓ Đánh dấu đã thuộc'}</button><button class="btn sm ghost" style="color:#c35f5f" onclick="WordEdit.del()">🗑 Xoá từ</button></div>`);
  },
  setImg(url, fromInput) {
    this.image = url;
    $('#e_imgprev').innerHTML = url ? `<img src="${esc(url)}">` : esc(this.w.emoji || '🖼️');
    if (!fromInput && $('#e_imgurl')) $('#e_imgurl').value = /^data:/.test(url) ? '' : url;
  },
  async findImg() {
    const q = $('#e_imgq').value.trim() || this.w.en || this.w.word;
    const box = $('#e_imgs'); box.innerHTML = '<span class="muted small">Đang tìm…</span>';
    const list = await IMG.search(q, 12);
    box.innerHTML = list.length ? list.map(u => `<button onclick="WordEdit.setImg('${esc(u)}')"><img src="${esc(u)}" loading="lazy"></button>`).join('') : '<span class="muted small">Không tìm thấy ảnh. Thử từ khoá tiếng Anh khác, hoặc dán link ảnh.</span>';
  },
  async upload(inp) { const f = inp.files[0]; if (!f) return; try { this.setImg(await IMG.fromFile(f)); } catch (e) { toast('Không đọc được ảnh'); } },
  save() {
    const w = this.w, v = id => $('#' + id).value.trim();
    Object.assign(w, {
      word: v('e_word') || w.word, form: v('e_form'), vi: v('e_vi'), zh: v('e_zh'), en: v('e_en'), compounds: v('e_comp'),
      topik: +v('e_tp'), emoji: v('e_emoji'), image: this.image, imgq: v('e_imgq'), note: v('e_note'),
      ex: [0, 1, 2].map(i => ({ ko: v('e_k' + i), vi: v('e_v' + i) })).filter(e => e.ko || e.vi)
    });
    if (+v('e_tp') !== 0) w.topikGuess = false;
    if (LANG === 'en') { if (v('e_ipa') !== (w.ipa || '') || v('e_ipauk') !== (w.ipaUk || '')) { w.ipa = v('e_ipa'); w.ipaUk = v('e_ipauk'); w.ipaFix = 1; } }
    if (LANG === 'zh') { if (v('e_py') !== (w.py || '')) { w.py = v('e_py'); w.pyFix = 1; } w.hv = v('e_hv'); if ($('#e_or')) w.origin = v('e_or'); }
    w.imgTried = true; touch(w); save();
    const a = this.after; Modal.close(); toast('Đã lưu thẻ');
    a ? a() : route();
  },
  reset() { this.w.srs = newSrs(); touchSrs(this.w); save(); Modal.close(); toast('Từ này sẽ học lại như từ mới'); this.after ? this.after() : route(); },
  known() { const on = status(this.w) !== 'done'; setKnown(this.w, on); save(); Modal.close(); toast(on ? 'Đã đánh dấu đã thuộc' : 'Đã bỏ đánh dấu đã thuộc'); this.after ? this.after() : route(); },
  del() { if (!confirm('Xoá từ này?')) return; this.w.del = true; touch(this.w); save(); Modal.close(); route(); }
};


/* ===== Bản tiếng Trung: trang Từ vựng theo chuyên ngành, trang Thành ngữ ===== */
// Các bộ từ vựng (không gồm thẻ "Từ vựng mới" và các bộ thành ngữ)
function vocabDecks() { return decksSorted().filter(d => d.id !== NEW_DECK && d.kind !== 'idiom'); }
// Pinyin + Hán Việt dưới chữ Hán trên mặt thẻ
function zhSub(w) {
  if (LANG === 'ja') { const ro = JA.roOf(w); return `${w.kana && JA.hasKanji(w.word) ? `<div class="pyline jaw">${esc(w.kana)}</div>` : ''}${ro ? `<div class="pyline roline">${esc(ro)}</div>` : ''}${w.hv ? `<div class="hvline">${esc(w.hv)}</div>` : ''}`; }
  if (LANG === 'en') { const ip = EN.ipaOf(w); return ip ? `<div class="pyline ipa">${esc(ip)}</div>` : ''; }
  return `${w.py ? `<div class="pyline">${esc(w.py)}</div>` : ''}${hvBtn(w.hv || viSplit(w)[0])}`;
}
// Tiếng Trung: trang Từ vựng chia nhóm (giống thẻ Lộ trình ở trang chủ)
const VGROUPS = [['seed', '壹', 'Chuyên ngành'], ['read', '贰', 'Từ bài đọc'], ['new', '叁', 'Sổ từ mới'], ['mine', '肆', 'Kho của tôi'], ['idiom', '伍', 'Thành ngữ']];
const vGroup = () => { const v = localStorage.getItem('tv-vgroup'); return VGROUPS.some(g => g[0] === v && v !== 'new') ? v : 'seed'; };
function pickVGroup(k) { if (k === 'new') return go('deck/' + NEW_DECK); localStorage.setItem('tv-vgroup', k); DeckMove.sel.clear(); VocabPageZh(); }
function vGroupDecks(k) {
  if (k === 'idiom') return idiomDecks();
  if (k === 'new') return ST.decks[NEW_DECK] && !ST.decks[NEW_DECK].del ? [ST.decks[NEW_DECK]] : [];
  return vocabDecks().filter(d => vgOf(d) === k);
}
function vGroupCards(cur) {
  return `<div class="th-road vg-road">${VGROUPS.map(([k, ic, name]) => { const ws = vGroupDecks(k).flatMap(d => wordsOf(d.id)); const done = ws.filter(w => w.srs.state !== 'new').length; return `<button class="th-st ${k === cur ? 'now' : ''}" data-g="${k}" onclick="pickVGroup('${k}')"><u>${ic}</u><b>${name}</b><small>${ws.length ? done + '/' + ws.length + (k === 'idiom' ? ' câu' : ' từ') : 'chưa có'}</small></button>`; }).join('')}</div>`;
}
function vStudyBtn() {
  const P = todayPlan(), now = Date.now();
  const todo = P.nw.length + P.rev.length + P.lrn.filter(w => w.srs.state === 'learning' && w.srs.due <= now + 20 * MIN).length;
  return `<button class="btn primary block vg-go" onclick="go('study/all')" ${todo ? '' : 'disabled'}>${todo ? 'Học hôm nay' : 'Hôm nay đã xong'}</button>`;
}
function VocabPageZh() {
  const zh = LANG === 'zh', g = zh ? vGroup() : '';
  const decks = zh ? vGroupDecks(g) : vocabDecks(); const words = decks.flatMap(d => wordsOf(d.id));
  const nd = ST.decks[NEW_DECK] && !ST.decks[NEW_DECK].del ? wordsOf(NEW_DECK) : [];
  const cats = deckFolders(decks, g), mv = DeckMove.on; DeckMove.g = g;
  app().innerHTML = `${topBar('Từ vựng', '', `<button class="iconbtn" onclick="VocabAdd.open()" title="Thêm từ vựng (gõ theo mẫu hoặc chọn file)">＋</button><button class="iconbtn" onclick="ExportPick.open()" title="Tải xuống">⬇</button>`)}
    <div class="search" ${mv ? 'hidden' : ''}><input class="inp" id="vq" type="search" placeholder="🔎 ${LANG === 'ja' ? 'Tìm bằng chữ Nhật, romaji hoặc tiếng Việt…' : LANG === 'en' ? 'Tìm bằng tiếng Anh hoặc tiếng Việt…' : 'Tìm bằng chữ Hán, pinyin hoặc tiếng Việt…'}" value="${esc(VQ)}" oninput="VQ=this.value;vocabSearch()" autocomplete="off"></div>
    <div id="vres"></div>
    <div id="vmain">
    ${zh ? (mv ? '' : vStudyBtn()) + vGroupCards(g) : ''}
    <div class="row wrap small muted" style="margin:4px 2px 12px">${zh ? '' : cats.length + ' chủ đề · '}${decks.length} bộ · ${words.length} ${g === 'idiom' ? 'câu' : 'từ'} <span class="grow"></span>${mv ? '' : phonTog() + (decks.length ? DeckMove.btn() : '')}</div>
    ${mv ? '' : zh ? (g === 'idiom' ? `<div class="vg-more"><button class="btn sm ghost" onclick="go('idiom')">Học và luyện thành ngữ</button></div>` : '') : `<button class="newdeck" onclick="go('deck/${NEW_DECK}')"><span class="dname">Từ vựng mới</span><span class="dsub">${nd.length ? nd.length + ' từ chị lưu khi tra từ' : 'Từ chị lưu khi tra từ sẽ nằm ở đây'}</span></button>`}
    ${mv ? DeckMove.html(cats, g) : cats.map(([c, ds]) => `<div class="cat-h">${DeckMove.head(c)}<span class="small muted">${ds.length} bộ · ${ds.reduce((a, d) => a + wordsOf(d.id).length, 0)} từ</span><span class="grow"></span><button class="btn sm ghost" data-c="${esc(c)}" onclick="Importer.pick(null, ${g === 'idiom' ? "null, 'idiom'" : 'this.dataset.c'})">＋ Thêm bộ</button></div>
      <div class="sq-grid">${ds.map(deckCard).join('')}</div>`).join('') || `<div class="empty"><div class="big">📂</div>${g === 'read' ? 'Chưa có từ từ bài đọc.' : 'Chưa có bộ từ. Bấm ＋ để thêm từ hoặc nhập file.'}</div>`}
    ${mv ? '' : '<div style="margin-top:16px" class="center"><button class="btn ghost sm" onclick="VocabAdd.open()">＋ Thêm từ</button> <button class="btn ghost sm" onclick="Importer.pick()">＋ Nhập file</button> <button class="btn ghost sm" onclick="ExportPick.open()">⬇ Tải xuống</button></div>'}</div>`;
  if (mv) DeckMove.wire();
  if (VQ) vocabSearch();
}
// Bật/tắt pinyin (tiếng Trung) hoặc đổi IPA Mỹ/Anh (tiếng Anh)
function phonTog() {
  if (LANG === 'ja') return `<span class="row" style="gap:10px"><label class="pytog"><input type="checkbox" ${ST.settings.showPy !== false ? 'checked' : ''} onchange="setPy(this.checked)"> Furigana</label><label class="pytog"><input type="checkbox" ${ST.settings.showRo !== false ? 'checked' : ''} onchange="setRo(this.checked)"> Romaji</label></span>`;
  if (LANG === 'en') return `<span class="seg sm"><button class="${ST.settings.ipaUk ? '' : 'on'}" onclick="setUk(false)">IPA Mỹ</button><button class="${ST.settings.ipaUk ? 'on' : ''}" onclick="setUk(true)">IPA Anh</button></span>`;
  return `<label class="pytog"><input type="checkbox" ${ST.settings.showPy !== false ? 'checked' : ''} onchange="setPy(this.checked)"> Pinyin</label>`;
}
function setUk(on) { setS('ipaUk', !!on); route(); }
function setRo(on) { setS('showRo', on); document.documentElement.classList.toggle('noro', !on); }
function setPy(on) { setS('showPy', on); document.documentElement.classList.toggle('nopy', !on); }
function idiomDecks() { return decksSorted().filter(d => d.kind === 'idiom'); }
function IdiomPage() {
  const F = deckFolders(idiomDecks(), 'idiom'), mv = DeckMove.on; DeckMove.g = 'idiom'; const I = allWords().filter(isIdiom); const c = counts(I);
  const Qn = buildQueue('idiom'); const todo = Qn.nw.length + Qn.rev.length + Qn.learn.filter(w => w.srs.due <= Date.now() + 20 * MIN).length;
  app().innerHTML = `${topBar(IDM.name)}
    ${mv ? '' : `<div class="hero">
      <div class="small muted">${LANG === 'en' ? 'Cụm động từ (phrasal verbs) và cụm từ hay đi cùng nhau (collocations) dùng trong công việc, du lịch và IELTS: IPA, nghĩa và 2 câu ví dụ.' : 'Thành ngữ hay gặp ở HSK 6–9: pinyin, Hán Việt, nghĩa, xuất xứ và 2 câu ví dụ.'} Học bằng flashcard, ôn theo lịch như từ vựng.</div>
      <div class="stats four">
        <div class="stat new"><b>${Qn.nw.length}</b><span>Mới hôm nay</span></div>
        <div class="stat lrn"><b>${c.learning}</b><span>Đang học</span></div>
        <div class="stat rev"><b>${Qn.rev.length}</b><span>Cần ôn</span></div>
        <div class="stat okd"><b>${c.done}</b><span>Đã thuộc</span></div>
      </div>
      <button class="btn primary block" onclick="go('study/idiom')" ${todo ? '' : 'disabled'}>${todo ? '▶ Học ' + IDM.one : '🎉 Hôm nay đã xong'}</button>
      <div class="row wrap" style="gap:8px;margin-top:10px;justify-content:center">
        <button class="btn sm ghost" onclick="go('play/quiz/idiom')">✏️ Luyện tập</button>
        <button class="btn sm ghost" onclick="go('play/match/idiom')">🧩 Nối ${IDM.one}</button>
        <label class="small row" style="gap:6px">Mới mỗi ngày <input class="inp" style="width:70px;text-align:center" type="number" min="0" max="100" value="${ST.settings.idiomPerDay ?? 10}" onchange="setS('idiomPerDay',+this.value);IdiomPage()"></label>
      </div>
    </div>`}
    <div class="section-t"><h3>Các bộ ${IDM.one} <span class="cnt">${I.length}</span></h3>${mv ? '' : `<span class="row" style="gap:8px">${F.length ? DeckMove.btn() : ''}<button class="btn sm ghost" onclick="Importer.pick(null, null, 'idiom')">＋ Nhập thêm</button></span>`}</div>
    <div id="vmain">${mv ? DeckMove.html(F, 'idiom') : F.map(([c, ds]) => `${F.length > 1 || c !== NOCAT ? `<div class="cat-h">${DeckMove.head(c)}<span class="small muted">${ds.length} bộ</span></div>` : ''}<div class="sq-grid">${ds.map(deckCard).join('')}</div>`).join('') || `<div class="empty"><div class="big">${IDM.ic}</div>Chưa có ${IDM.one}.</div>`}</div>`;
  if (mv) DeckMove.wire();
}

/* ---------- Enter = xem đáp án, Enter lần nữa = câu tiếp (mọi màn bài tập chưa tự bắt phím) ---------- */
window.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.defaultPrevented || e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.repeat || Modal.isOpen()) return;
  const t = e.target instanceof Element ? e.target : document.body;
  if (t.closest('button:not(.opt),a,select,summary')) return;   // ô đáp án đã chọn vẫn cho Enter sang câu
  const run = f => { e.preventDefault(); f(); };
  const sec = t.closest('.rxsec');   // bài tập trong sách đọc
  if (sec) {
    const sample = t.matches('textarea') && t.closest('li')?.querySelector('.rxsamp');
    const chk = t.matches('input') && sec.querySelector('.rxtool .btn.primary');
    if (sample) run(() => { sample.open = true; });
    else if (chk) run(() => chk.click());
    return;
  }
  for (const q of ['#nextq', '#tnext', '[onclick="TransPlay.check()"]', '[onclick="Trans.check()"]', '[onclick="Quiz.check()"]', '[onclick="KVPlay.check()"]']) {
    const b = document.querySelector('#app ' + q) || document.querySelector(q);
    if (b && b.offsetParent && !b.disabled) return run(() => b.click());
  }
});

/* ---------- Chọn bộ từ cho "Từ mới hôm nay" (bản tiếng Trung) ---------- */
function newPickLabel() {
  const s = newPickDecks(); if (!s.length) return 'tất cả các bộ';
  return s.length === 1 ? ST.decks[s[0]].name : s.length + ' bộ đã chọn';
}
function idiomPickLabel() {
  const s = idiomPick(); if (s === 'all') return 'tất cả các bộ';
  return !s.length ? 'chưa chọn' : s.length === 1 ? ST.decks[s[0]].name : s.length + ' bộ đã chọn';
}
const NewPick = {
  idm: false,
  open(idm) {
    this.idm = !!idm;
    const p = idm ? idiomPick() : newPickDecks(), sel = new Set(p === 'all' ? [] : p), cats = deckFolders(idm ? idiomDecks() : vocabDecks(), idm ? 'idiom' : LANG === 'zh' ? 'mine' : '');
    const left = d => wordsOf(d.id).filter(w => w.srs.state === 'new').length;
    Modal.open(`<h3>${idm ? 'Học thành ngữ ở bộ nào?' : 'Lấy từ mới từ bộ nào?'}</h3><div class="npk">${cats.map(([c, ds]) => `<div class="npk-c">${esc(c)}</div>${ds.filter(d => !d.done && left(d)).map(d => `<label class="npk-i"><input type="checkbox" value="${d.id}" ${sel.has(d.id) ? 'checked' : ''}><span class="grow">${esc(d.name)}</span><span class="small muted">${left(d)} ${idm ? 'câu' : 'từ'} mới</span></label>`).join('')}`).join('')}</div>
      <div class="row" style="margin-top:12px;gap:8px"><button class="btn primary block grow" onclick="NewPick.save()">Lưu</button><button class="btn ghost block grow" onclick="NewPick.save(true)">Lấy từ tất cả</button></div>`);
    document.querySelectorAll('.npk-c').forEach(h => { if (!h.nextElementSibling || h.nextElementSibling.classList.contains('npk-c')) h.remove(); });
  },
  save(all) {
    const ids = [...document.querySelectorAll('.npk input:checked')].map(x => x.value);
    if (this.idm) ST.settings.newIdiomDecks = all ? 'all' : ids; else ST.settings.newDecks = all ? [] : ids;
    ST.settings.u = Date.now(); delete today().pick; save(); Modal.close(); route();
  }
};
