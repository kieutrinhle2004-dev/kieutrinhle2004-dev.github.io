// Bài đọc theo sách (dùng cho mọi tiếng, kể cả tiếng Hàn): trang bài, từ vựng, bài tập, nhập file
var ZReadArt = window.ZReadArt || {};
function zrNwHtml(r) {
  const nw = r.nw || [], up = `<button class="btn sm ghost" onclick="Importer.pickArt('${r.id}')">＋ Nhập file từ vựng</button>`;
  if (!nw.length) return r.news || (r.blocks && LANG !== 'ko') ? `<div class="card rnw"><h3 style="margin:0 0 10px">Từ vựng bài này</h3>${up}</div>` : '';
  const dk = ST.decks['dk' + r.id] && !ST.decks['dk' + r.id].del ? 'dk' + r.id : '';
  const mine = ST.decks[NEW_DECK] && !ST.decks[NEW_DECK].del ? new Set(wordsOf(NEW_DECK).map(w => w.word)) : new Set();
  const search = listSearch('nw:' + r.id); if (LQ.q) setTimeout(listFilter, 0);
  return `<div class="card rnw"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h3 style="margin:0">Từ vựng bài này <span class="small muted">(${nw.length} từ)</span></h3>
      <div class="row wrap" style="gap:8px;align-items:center"><span class="nwview"><button class="${nwView() === 'card' ? 'on' : ''}" onclick="nwView('card')">▦ Thẻ</button><button class="${nwView() === 'list' ? 'on' : ''}" onclick="nwView('list')">☰ Danh sách</button></span>
      ${dk ? `<button class="btn sm primary" onclick="go('deck/${dk}')">📚 Mở bộ từ vựng bài này</button>` : `<button class="btn sm primary" onclick="zrMkDeck('${r.id}')">＋ Tạo bộ từ vựng bài này</button>`}<button class="btn sm ghost" onclick="zrNwSave('${r.id}')">⬇ Tải từ vựng xuống</button>${up}</div></div>
    ${search}
    <div class="nwlist ${nwView() === 'list' ? 'nwrows' : 'nwcards'}">${nw.map((x, i) => `<div class="nwi" data-q="${qKey(x.w, x.vi, bkPron(x.w))}" onclick="zrNwTap('${r.id}',${i},this)"><span class="nwn">${i + 1}</span><button class="tplus ${mine.has(x.w) ? 'on' : ''}" onclick="event.stopPropagation();zrNwAdd('${r.id}',${i},this)" title="Thêm vào Từ vựng mới">${mine.has(x.w) ? '✓' : '＋'}</button><button class="ndel" title="Xoá khỏi bài này" onclick="event.stopPropagation();artDel('${r.id}',${i})">✕</button><span class="nww zhw">${esc(x.w)}</span><span class="nwp">${esc(bkPron(x.w))} <button class="say exsay" data-t="${esc(x.w)}" onclick="event.stopPropagation();TTS.speak(this.dataset.t)">🔊</button></span><span class="nwv">${esc(x.vi)}</span>${x.def ? `<div class="nwd hid">${esc(x.def)}</div>` : ''}</div>`).join('')}</div></div>`;
}
function nwView(v) { if (!v) return localStorage.getItem('tv-nwview') || 'card'; localStorage.setItem('tv-nwview', v); document.querySelectorAll('.nwlist').forEach(l => { l.classList.toggle('nwrows', v === 'list'); l.classList.toggle('nwcards', v !== 'list'); }); document.querySelectorAll('.nwview button').forEach(b => b.classList.toggle('on', (b.textContent.includes('Thẻ') ? 'card' : 'list') === v)); }
// Bấm vào một từ của bài: mở flashcard ngay tại trang (lật, chuyển từ trước/sau), không chấm điểm nên không đổi lịch ôn
const NwCard = {
  id: '', i: 0, flipped: false,
  list() { return readById(this.id).nw || []; },
  // Lấy thẻ trong bộ từ của bài (có ví dụ chị đã bổ sung); chưa có thì dựng tạm từ dữ liệu bài, không lưu
  word(i) {
    const r = readById(this.id), x = this.list()[i], did = 'dk' + this.id;
    const w = ST.decks[did] && !ST.decks[did].del && wordsOf(did).find(w => w.word === x.w);
    return w || makeWord(did, zrDeckRows({ ...r, nw: [x] })[0], i);
  },
  open(id, i) {
    this.id = id; this.i = i; this.flipped = false;
    Modal.open('<div id="nwfc"></div>'); this.draw();
    document.removeEventListener('keydown', this.key); document.addEventListener('keydown', this.key);
  },
  draw() {
    const box = document.querySelector('#nwfc'); if (!box) return;
    const n = this.list().length, x = this.list()[this.i], w = this.word(this.i);
    const F = ST.settings.faces.view || DEFAULT_SETTINGS.faces.view;
    box.innerHTML = `<div class="row" style="justify-content:space-between;align-items:center"><span class="muted small">${this.i + 1}/${n}</span><button class="btn sm ghost" onclick="Modal.close()">✕</button></div>
      <div class="scene nwfc"><div class="fc ${this.flipped ? 'flip' : ''}" onclick="NwCard.flip()">
        <div class="face front">${renderFace(w, F.front)}<div class="hint">Chạm để lật</div></div>
        <div class="face back">${renderFace(w, F.back)}${x.def ? `<div class="nwfc-def zhw">${esc(x.def)}</div>` : ''}</div></div></div>
      <div class="pager"><button class="btn" onclick="NwCard.move(-1)" ${this.i > 0 ? '' : 'disabled'}>‹ Trước</button><button class="btn primary" onclick="NwCard.flip()">⟲ Lật thẻ</button><button class="btn" onclick="NwCard.move(1)" ${this.i < n - 1 ? '' : 'disabled'}>Tiếp ›</button></div>`;
    swipe(box.querySelector('.fc'), d => this.move(d));
    if (ST.settings.autoplay && !this.flipped && F.front.includes('word')) TTS.speak(w.word);
  },
  flip() { this.flipped = !this.flipped; const c = document.querySelector('#nwfc .fc'); c && c.classList.toggle('flip', this.flipped); },
  move(d) { const j = this.i + d; if (j < 0 || j >= this.list().length) return; this.i = j; this.flipped = false; this.draw(); },
  key(e) {
    if (!document.querySelector('#nwfc')) return document.removeEventListener('keydown', NwCard.key);
    if (e.key === 'ArrowLeft') NwCard.move(-1);
    else if (e.key === 'ArrowRight') NwCard.move(1);
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); NwCard.flip(); }
    else if (e.key === 'Escape') Modal.close();
  }
};
function zrNwTap(id, i) { NwCard.open(id, i); }
function zrNwAdd(id, i, btn) {
  const r = readById(id), x = r.nw[i], d = newDeck(), ws = wordsOf(d.id);
  const had = ws.filter(w => w.word === x.w);
  if (had.length) { had.forEach(w => { w.del = true; touch(w); }); save(); btn.classList.remove('on'); btn.textContent = '＋'; return toast('Đã bỏ “' + x.w + '” khỏi Từ vựng mới'); }
  const ex = zrExample(r.text, x.w);
  const w = makeWord(d.id, { word: x.w, vi: x.vi, ex: ex ? [{ ko: ex, vi: '' }] : [] }, ws.length);
  ST.words[w.id] = w; touch(d); save(); btn.classList.add('on'); btn.textContent = '✓'; toast('Đã thêm “' + x.w + '” vào Từ vựng mới');
}
// Câu đầu tiên trong bài có chứa từ (làm ví dụ cho thẻ)
function zrExample(text, w) { const st = LANG === 'ko' ? nwStem(w.split(' ').pop()) : w; return bkSents(String(text)).find(s => s.includes(st)) || ''; }
// Bài đọc theo sách dùng chung cho tiếng Hàn và các tiếng khác
function bkLook(t) { return LX ? LX.lookHtml(t) : exLookHtml(t, ''); }
function bkPron(w) { if (LANG === 'ja') return JA.dict ? JA.info(w).kana || '' : ''; if (LANG === 'en') return EN.ipaM ? EN.info(w).ipa || '' : ''; if (LX) return LX.pinyin(w); const p = KoPron.of(w); return p ? '[' + p + ']' : ''; }
function bkSents(t) { return LANG === 'ko' ? String(t).split('\n').flatMap(p => p.match(/(?:[^.?!…]|\.(?=\d))+(?:[.?!…]+["”’'\)]*|$)/g) || []).map(x => x.trim()).filter(Boolean) : ZX.sents(t); }
function zrDeckRows(r) {
  return (r.nw || []).map(x => {
    const own = (x.ex || []).map(([ko, vi]) => ({ ko, vi })), ex = own.length ? '' : zrExample(r.text, x.w);
    return { word: x.w, vi: x.vi, ex: own.length ? own : ex ? [{ ko: ex, vi: '' }] : [], compounds: x.syn || '', book: !!x.book };
  });
}
// Tải từ vựng của bài xuống Excel: chỉ từ và nghĩa, lấy nghĩa đang có trong bộ từ của bài
function zrNwSave(id) {
  const r = readById(id), did = 'dk' + id, m = new Map(ST.decks[did] && !ST.decks[did].del ? wordsOf(did).map(w => [w.word, w.vi]) : []);
  Export.save(Export.xlsx((r.nw || []).map(x => ({ word: x.w, vi: m.get(x.w) || x.vi || '' })), r.title, ['Từ vựng', 'Nghĩa tiếng Việt']), `${r.title} - từ vựng ${new Date().toLocaleDateString('sv')}`.replace(/[\\/:*?"<>|]/g, ' ') + '.xlsx');
  toast(`Đã tải xuống ${r.nw.length} từ`);
}
function zrDropDeck(id) {
  const did = 'dk' + id; if (!ST.decks[did] || !confirm('Bỏ bộ từ vựng của bài này? Tiến độ học của bộ sẽ mất.')) return;
  wordsOf(did).forEach(w => { w.del = true; touch(w); }); const d = ST.decks[did]; d.del = true; touch(d); save(); toast('Đã bỏ bộ từ vựng'); route();
}
function zrMkDeck(id, quiet) {
  const r = readById(id); const did = 'dk' + id; const rows = zrDeckRows(r);
  const cur = ST.decks[did];
  if (cur) for (const w of wordsOf(did)) if (w.ex.some(e => e.vi)) rows.forEach(r => { if (r.word === w.word && !r.book) r.ex = []; });   // chị đã bổ sung ví dụ có dịch thì giữ (trừ từ lấy ví dụ trong sách)
  if (cur && !cur.del) mergeDeck(did, rows);
  else if (cur) { cur.del = false; touch(cur); mergeDeck(did, rows); }
  else { const d = addDeck((r.no ? 'Bài ' + r.no + ' ' : '') + r.title, rows, true, did); d.cat = r.tag || 'Từ vựng bài đọc';
    if (quiet) asSeed(did); else touch(d); }   // bộ tự tạo từ bài đọc: bản đã sửa ở máy khác luôn được giữ
  if (!quiet) { save(); toast('Đã tạo bộ từ vựng ' + rows.length + ' từ'); route(); }
}
/* ---------- Bài đọc theo sách (bài có blocks): Bài đọc · Chú thích · Tư liệu · Gợi ý · Từ vựng · Bài tập ---------- */
// Hình minh hoạ lưu riêng trong máy (IndexedDB 'rimg'), không đồng bộ lên mạng vì nặng
const RImg = {
  m: null,
  async load() { if (!this.m) { try { this.m = (await IDB.get('rimg')) || {}; } catch (e) { this.m = {}; } } return this.m; },
  async add(o) { await this.load(); Object.assign(this.m, o); try { await IDB.set('rimg', this.m); } catch (e) { console.warn(e); } },
  async fill(root) {
    const m = await this.load();
    (root || document).querySelectorAll('img[data-ri]').forEach(el => { const u = m[el.dataset.ri]; if (u) el.src = u; else el.closest('figure').classList.add('noimg'); });
  },
  zoom(el) { if (!el.src) return; Modal.open(`<div class="rzoom"><img src="${el.src}"><div class="small muted center zhw">${esc(el.alt || '')}</div></div>`); }
};
// File nghe của bài (lưu riêng trong máy như hình, không đồng bộ)
const RAud = {
  m: null, urls: {},
  async load() { if (!this.m) { try { this.m = (await IDB.get('raud')) || {}; } catch (e) { this.m = {}; } } return this.m; },
  async add(o) { await this.load(); Object.assign(this.m, o); this.urls = {}; try { await IDB.set('raud', this.m); } catch (e) { console.warn(e); toast('Máy không đủ chỗ để lưu file nghe'); } },
  html(id) { return `<div class="card raud" data-au="${esc(id)}"><div class="raud-h">🎧 File nghe của sách</div><audio controls preload="metadata"></audio>
    <div class="raud-btns"><button class="btn sm ghost" onclick="RAud.seek(this,-5)">« 5 giây</button><button class="btn sm ghost" onclick="RAud.seek(this,5)">5 giây »</button>${[0.75, 1, 1.25].map(v => `<button class="btn sm ghost rate ${v === 1 ? 'on' : ''}" onclick="RAud.rate(this,${v})">${v}×</button>`).join('')}</div>
    <label class="btn sm ghost raud-add">📦 Thêm file nghe (nhập lại file bài đọc)<input type="file" accept=".json,application/json" hidden onchange="ZReadImp(this.files[0])"></label></div>`; },
  async fill(root) {
    const box = (root || document).querySelector('.raud'); if (!box) return;
    const id = box.dataset.au, d = (await this.load())[id]; if (!d) return box.classList.add('noaud');
    if (!this.urls[id]) this.urls[id] = URL.createObjectURL(await (await fetch(d)).blob());
    const a = box.querySelector('audio'); a.src = this.urls[id]; a.onplay = () => bkStop();
  },
  el(b) { return b.closest('.raud').querySelector('audio'); },
  seek(b, s) { const a = this.el(b); a.currentTime = Math.max(0, a.currentTime + s); },
  rate(b, v) { const a = this.el(b); a.playbackRate = a.defaultPlaybackRate = v; b.parentNode.querySelectorAll('.rate').forEach(x => x.classList.toggle('on', x === b)); }
};
function zbFig(b) {
  return `<figure class="rfig"><img data-ri="${esc(b.img)}" alt="${esc(b.cap || '')}" onclick="RImg.zoom(this)"><label class="rfadd small">🖼 Thêm hình<input type="file" accept=".json,application/json" hidden onchange="ZReadImp(this.files[0])"></label>${b.cap ? `<figcaption class="zhw" data-lk="${esc(b.cap)}" data-lv="">${bkLook(b.cap)}</figcaption>` : ''}</figure>`;
}
function zbLookP(t, cls) { return `<p class="${cls || ''}" data-lk="${esc(t)}" data-lv="">${bkLook(t)}</p>`; }
// Khối nội dung tra từ được (Tư liệu)
function zbBlocks(list) {
  return list.map(b => b.img ? zbFig(b) : b.h ? `<h3 class="rh zhw" data-lk="${esc(b.h)}" data-lv="">${bkLook(b.h)}</h3>` : b.h4 ? `<h4 class="rh4 zhw" data-lk="${esc(b.h4)}" data-lv="">${bkLook(b.h4)}</h4>` : zbLookP(b.p)).join('');
}
// Trang đọc tiếng Anh: tên chương tách hai dòng, tiêu đề in hoa đổi về chữ thường, các dòng liệt kê ngắn xếp sát nhau
const EnPage = {
  split(t) { const m = /^(Chapter \d+|Introduction|Conclusion): (.+)$/.exec(t); return m ? [m[1], m[2]] : ['', t]; },
  top(t) { return this.split(t)[0] || t; },
  title(t) { const [a, b] = this.split(t); return `${a ? `<small>${esc(a)}</small>` : ''}${esc(b)}`; },
  SMALL: /^(a|an|and|as|at|but|by|for|in|of|on|or|the|to|with|vs)$/,
  head(t) {
    if (/[a-z]/.test(t)) return t; let start = true;
    return t.toLowerCase().replace(/[a-z][a-z’']*/g, (w, i, s) => { const low = !start && !/[:(]\s*$/.test(s.slice(0, i)) && this.SMALL.test(w); start = false; return low ? w : w[0].toUpperCase() + w.slice(1); });
  },
  item(b) { return !!b && !!b.p && b.p.length < 64 && !/:$/.test(b.p) && !/^[“"]/.test(b.p) && !/[a-z][.!?] [A-Z]/.test(b.p); },
  cls(l, i) { if (LANG !== 'en' || !this.item(l[i])) return ''; const a = this.item(l[i - 1]), z = this.item(l[i + 1]); return a || z ? `rli${z ? '' : ' last'}` : ''; }
};
const ZB_TABS = [['doc', 'Bài đọc'], ['notes', 'Chú thích'], ['refs', 'Tư liệu'], ['tip', 'Gợi ý'], ['vocab', 'Từ vựng'], ['ex', 'Bài tập']];
function ZBook(id, tab) {
  const r = withNw(ST.readings[id]), ko = LANG === 'ko'; ZBook.id = id;
  if (tab) Remember.leave();
  if (tab === 'ex') ZRX.sel = {};
  if (tab) ZBook.tab = tab; if (ZBook.last !== id) { ZBook.last = id; if (!tab) ZBook.tab = localStorage.getItem('tv-bktab-' + id) || 'doc'; }
  localStorage.setItem('tv-bktab-' + id, ZBook.tab);
  const has = { doc: (r.blocks || []).length, notes: (r.notes || []).length, refs: (r.refs || []).length, tip: (r.tip || []).length, vocab: (r.nw || []).length + (r.pn || []).length + (ko ? 0 : 1), ex: (r.ex || []).length };
  const t = has[ZBook.tab] ? ZBook.tab : (ZB_TABS.find(([k]) => has[k]) || ['doc'])[0]; bkStop();
  let body = '', sents = [];
  if (t === 'doc') {
    let k = 0;
    body = `<div class="rtool"><button class="btn sm" id="zrplay" data-t="🔊 Nghe cả bài" onclick="${ko ? 'bkPlay(this)' : 'ZX.play(ZReadArt.s, this, ZReadArt.mark)'}">🔊 Nghe cả bài</button><button class="btn sm ghost" id="trall" onclick="trAll()">Dịch cả bài</button>${ko ? '' : `${ZX.pyBtn()}
      <button class="btn sm ghost" onclick="ZReadArt.toTrans('${id}')">💬 Luyện dịch bài này</button>`}</div>
      ${r.audio ? RAud.html(r.audio) : ''}
      <div class="card rart"><h2 class="zhw center" style="margin:4px 0 6px">${LANG === 'en' ? EnPage.title(r.title) : esc(r.title)}</h2>
      ${(r.pre || []).length ? `<div class="rpre"><b>${ko ? 'Trước khi đọc' : '课前思考'}</b><ol>${r.pre.map(q => `<li data-lk="${esc(q)}" data-lv="">${bkLook(q)}</li>`).join('')}</ol></div>` : ''}
      <div id="rbody" class="rbody zhbody look">${r.blocks.map((b, bi) => {
        if (b.img) return zbFig(b); if (b.h && LANG === 'en') b = { h: EnPage.head(b.h) };
        if (b.h) return `<h3 class="rh zhw" data-lk="${esc(b.h)}" data-lv="">${bkLook(b.h)}</h3>`;
        if (b.h4) return `<h4 class="rh4 zhw" data-lk="${esc(b.h4)}" data-lv="">${bkLook(b.h4)}</h4>`;
        return `<p class="${EnPage.cls(r.blocks, bi)}"><span class="rln">${bkSents(b.p).map(x => { const i = k++; sents.push(x); return `<span class="rsent" data-i="${i}" data-lk="${esc(x)}" data-lv="${esc((r.tv || [])[i] || '')}" onclick="ZReadArt.sent(${i})">${bkLook(x)}</span><span class="rtr hid" id="rtr${i}" onclick="event.stopPropagation();this.classList.toggle('hid')"></span>`; }).join(ko || LANG === 'en' ? ' ' : '')}</span></p>`;
      }).join('')}</div></div>`;
  } else if (t === 'notes') {
    body = `<div class="card rart look"><ol class="rnotes">${r.notes.map(n => `<li><b class="zhw" data-lk="${esc(n.t)}" data-lv="">${bkLook(n.t)}</b><div data-lk="${esc(n.d)}" data-lv="">${bkLook(n.d)}</div></li>`).join('')}</ol></div>`;
  } else if (t === 'refs') {
    body = LANG === 'zh' && PS.parse(r.refs) ? PS.html(r) : `<div class="card rart look rbody zhbody rrefs">${zbBlocks(r.refs)}</div>`;
  } else if (t === 'tip') {
    body = `<div class="card rart look rbody zhbody">${r.tip.map(p => zbLookP(p)).join('')}</div>`;
  } else if (t === 'vocab') {
    body = `${zrNwHtml(r)}${(r.pn || []).length ? `<div class="card rnw"><h3 style="margin:0 0 6px">Tên riêng <span class="small muted">(${r.pn.length})</span></h3><div class="nwlist ${nwView() === 'list' ? 'nwrows' : 'nwcards'}">${r.pn.map((x, i) => `<div class="nwi" data-q="${qKey(x.w, x.vi, x.py)}" onclick="TTS.speak('${esc(x.w)}');this.querySelector('.nwd').classList.toggle('hid')"><span class="nwn">${i + 1}</span><span class="nww zhw">${esc(x.w)}</span><span class="nwp">${esc(x.py || '')}</span><span class="nwv">${esc(x.vi)}</span><div class="nwd hid">${esc(x.def || '')}</div></div>`).join('')}</div></div>` : ''}`;
  } else if (t === 'ex') body = ZRX.html(r);
  app().innerHTML = `${topBar(esc(LANG === 'en' ? EnPage.top(r.title) : r.title), r.book ? 'read/' + r.book : ko ? 'zread' : zBookPath(r).replace(/'/g, '%27'), ko ? '' : `<button class="iconbtn" onclick="ZReadEdit.open('${id}')" title="Sửa bài">✎</button>`)}
    <div class="rtabs ${ko ? 'kbook' : ''}">${ZB_TABS.filter(([k]) => has[k]).map(([k, v]) => `<button class="${k === t ? 'on' : ''}" onclick="ZBook('${id}','${k}')">${k === 'refs' && LANG === 'zh' && PS.parse(r.refs) ? (r.tabs || {}).ps || 'Ngữ pháp' : (r.tabs || {})[k] || v}</button>`).join('')}</div>
    ${ko ? `<div class="kbook">${body}</div>` : body}
    <div class="center" style="margin-top:12px"><button class="btn ${isRead(id) ? 'ghost' : 'primary'}" onclick="ZReadArt.done('${id}')">${isRead(id) ? '✓ Đã đọc xong' : '☐ Đánh dấu đã đọc'}</button></div>`;
  ZReadArt.s = sents;
  if (t === 'doc' && (r.nw || []).length) { const set = new Set(r.nw.map(x => x.w)); $$('#rbody .rw').forEach(el => set.has(el.dataset.w) && el.classList.add('nwk')); }
  ZReadArt.mark = i => { $$('.rsent.play').forEach(x => x.classList.remove('play')); const el = $(`.rsent[data-i="${i}"]`); el && el.classList.add('play'); el && RPages.reveal(el); };
  if (t === 'doc') RPages.init(id, r); else RPages.off();
  ZReadArt.sent = async i => {
    rsay(i); const box = $('#rtr' + i); if (!box) return;
    box.style.display = 'block';
    if (!box.textContent) { box.textContent = 'Đang dịch…'; const v = (r.tv || [])[i] || await trVi(sents[i]).catch(() => '(cần mạng để dịch)'); box.textContent = v; }
  };
  ZReadArt.done = rid => { ST.rstat = ST.rstat || {}; ST.rstat[rid] = isRead(rid) ? { del: 1, u: Date.now() } : { best: 100, t: Date.now(), u: Date.now() }; save(); ZBook(rid); };
  if (t === 'ex') ZRX.after(r);
  RImg.fill(app()); RAud.fill(app());
  window.scrollTo(0, 0);
  if (tab) Remember.restore();
  cleanup = () => bkStop();
}

/* Bài tập theo sách: fill (điền chỗ trống), choice (chọn A–D), pick (chọn cách tạo chữ…), match (nối), qa (trả lời câu hỏi)
   Bài làm lưu ở ST.wdraft['rx:<id>'] = {a:{khoá: giá trị}, c:{mục đã kiểm tra}, u} (đồng bộ cùng nháp). */
// Tên tiếng Việt ngắn cho từng dạng bài (đề tiếng Trung giữ nguyên ở dòng dưới)
const RX_NAMES = [[/造字/, 'Cách tạo chữ'], [/连线/, 'Nối đáp án'], [/关联词完成/, 'Hoàn thành câu với liên từ'], [/关联词填空/, 'Điền liên từ'], [/排列顺序/, 'Sắp xếp câu'], [/组成新词/, 'Ghép từ mới'],
  [/四字词语.*位置/, 'Đặt thành ngữ đúng chỗ'], [/四字词语填空/, 'Điền thành ngữ'], [/搭配/, 'Kết hợp từ'], [/指定词语完成/, 'Hoàn thành câu bằng từ'], [/指定格式/, 'Hoàn thành câu theo mẫu'],
  [/引用/, 'Phép trích dẫn'], [/仿词/, 'Phép phỏng từ'], [/拈连/, 'Phép niêm liên'], [/人格化/, 'Phép nhân hoá'], [/完成对比句/, 'Viết câu đối chiếu'], [/谚语/, 'Đối chiếu trong tục ngữ'], [/对比/, 'Phép đối chiếu'], [/比喻/, 'Phép ví von'],
  [/表达训练/, 'Luyện nói'], [/写作训练/, 'Viết văn'], [/判断正误/, 'Đúng hay sai'], [/选择正确答案/, 'Chọn đáp án'], [/单项选择/, 'Trắc nghiệm'], [/简单概括/, 'Tóm tắt ý'], [/思考与回答/, 'Suy nghĩ và trả lời'],
  [/划线/, 'Giải nghĩa phần gạch chân'], [/词语和句型回答/, 'Trả lời bằng từ và mẫu câu'], [/词语回答/, 'Trả lời bằng từ cho sẵn'], [/词语或成语/, 'Điền từ, thành ngữ'], [/成语填空|的成语/, 'Điền thành ngữ'], [/选词填空|词语填空|词语完成句子/, 'Điền từ'],
  [/回答问题/, 'Trả lời câu hỏi'], [/填空/, 'Điền chỗ trống'], [/众说纷纭/, 'Bàn luận'], [/明察暗访/, 'Khảo sát thực tế'], [/新闻报告/, 'Thuyết trình tin tức'], [/针锋相对/, 'Tranh biện'], [/妙笔生花/, 'Viết bài'], [/调查报告/, 'Viết báo cáo khảo sát'], [/研究报告/, 'Báo cáo nghiên cứu'], [/录屏/, 'Bài quay màn hình']];
const RX_GROUPS = { 词语练习: 'Từ vựng', 语法练习: 'Ngữ pháp', 修辞练习: 'Tu từ', 表达训练: 'Nói', 写作训练: 'Viết' };
function rxName(h) { const hit = RX_NAMES.find(([re]) => re.test(h)); return hit ? hit[1] : ''; }
const ZRX = {
  st(id) { ST.wdraft = ST.wdraft || {}; const o = ST.wdraft['rx:' + id] || { a: {}, c: {} }; o.a = o.a || {}; o.c = o.c || {}; return o; },
  put(id, o) { o.u = Date.now(); ST.wdraft['rx:' + id] = o; clearTimeout(this._t); this._t = setTimeout(save, 600); },
  n(x) { return String(x || '').replace(/[\s\p{P}\p{S}]/gu, '').toLowerCase(); },
  shuf(arr, seed) { const a = arr.slice(); let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  sel: {},
  // Bài có nhiều mục (từ 5 trở lên): hiện lưới thẻ theo dạng bài, bấm thẻ nào làm riêng mục đó
  split(r) { return r.ex.length >= 5; },
  open(si) { this.sel[this.r.id] = si; ZBook(this.r.id); window.scrollTo(0, 0); },
  grid(r) {
    const o = this.st(r.id); let last = null, out = '';
    r.ex.forEach((e, si) => {
      const m = /^(词语练习|语法练习|修辞练习|表达训练|写作训练)\s*/.exec(e.h), group = m ? m[1] : '';
      let name = m ? e.h.slice(m[0].length) : e.h;
      if (group === '表达训练') name = '口头表达'; else if (group === '写作训练') name = '命题作文';
      if (group !== last) { out += `${last === null ? '' : '</div>'}${group ? `<h3 class="ps-sec">${RX_GROUPS[group]} <span class="rxzh zhw">${group}</span></h3>` : ''}<div class="rxgridc">`; last = group; }
      const vi = rxName(e.h);
      const done = e.q.filter((_, qi) => Object.keys(o.a).some(k => (k === `${si}-${qi}` || k.startsWith(`${si}-${qi}-`)) && o.a[k] !== '')).length;
      const score = o.c[si] && (o.sc || {})[si];
      out += `<button class="rxcard ${score ? 'ok' : ''}" onclick="ZRX.open(${si})">${vi ? `<b>${vi}</b><span class="rxzh zhw">${esc(name)}</span>` : `<b class="zhw">${esc(name)}</b>`}<small>${score ? '✓ Đúng ' + score : done ? `Đã làm ${done}/${e.q.length} câu` : e.q.length + ' câu'}</small></button>`;
    });
    return out + '</div>';
  },
  html(r) {
    const o = this.st(r.id), split = this.split(r), cur = split ? this.sel[r.id] : null;
    this.r = r;
    if (split && cur == null) return this.grid(r);
    const nav = split ? `<div class="rxnav"><button class="btn sm ghost" onclick="ZRX.open(null)">‹ Tất cả dạng bài</button><span class="grow"></span><button class="btn sm ghost" onclick="ZRX.open(${cur - 1})" ${cur > 0 ? '' : 'disabled'}>‹ Trước</button><button class="btn sm ghost" onclick="ZRX.open(${cur + 1})" ${cur < r.ex.length - 1 ? '' : 'disabled'}>Tiếp ›</button></div>` : '';
    return nav + r.ex.map((e, si) => {
      if (split && si !== cur) return '';
      let q = '';
      if (e.t === 'fill') q = e.q.map((x, qi) => { const parts = x.s.split('{}'); return `<li class="rxq">${parts.map((p, bi) => `${p ? `<span data-lk="${esc(p)}" data-lv="">${bkLook(p)}</span>` : ''}${bi < parts.length - 1 ? `<input class="rxin zhw" data-k="${si}-${qi}-${bi}" style="width:${Math.max(3, Math.max(...x.a[bi].map(a => a.length))) * 1.15 + 1.2}em" value="${esc(o.a[`${si}-${qi}-${bi}`] || '')}" oninput="ZRX.inp(this)" onfocus="ZRX._f=this" autocomplete="off" autocapitalize="off" spellcheck="false">` : ''}`).join('')}<div class="rxans"></div></li>`; }).join('');
      else if (e.t === 'choice') q = e.q.map((x, qi) => `<li class="rxq"><div data-lk="${esc(x.s)}" data-lv="">${bkLook(x.s)}</div><div class="rxopts">${x.o.map((v, oi) => `<button class="rxo ${o.a[`${si}-${qi}`] === oi ? 'on' : ''}" data-k="${si}-${qi}" data-v="${oi}" onclick="ZRX.pick(this)"><b>${'ABCD'[oi]}.</b> <span class="zhw">${esc(v)}</span></button>`).join('')}</div><div class="rxans"></div></li>`).join('');
      else if (e.t === 'pick') q = `<div class="rxgrid">${e.q.map((x, qi) => `<div class="rxpk"><span class="rxch zhw" onclick="TTS.speak('${esc(x.s)}')">${esc(x.s)}</span><span class="rxpo">${e.o.map(v => `<button class="rxo ${o.a[`${si}-${qi}`] === v ? 'on' : ''}" data-k="${si}-${qi}" data-v="${esc(v)}" onclick="ZRX.pick(this)">${esc(v)}</button>`).join('')}</span><span class="rxans"></span></div>`).join('')}</div>`;
      else if (e.t === 'match') { const rs = this.shuf(e.q.map(x => x[1]), r.id + si); q = e.q.map((x, qi) => `<li class="rxq rxm"><span class="zhw" data-lk="${esc(x[0])}" data-lv="">${bkLook(x[0])}</span><span class="rxarrow">—</span><select class="zhw" data-k="${si}-${qi}" onchange="ZRX.inp(this)"><option value="">chọn…</option>${rs.map(v => `<option ${o.a[`${si}-${qi}`] === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select><div class="rxans"></div></li>`).join(''); }
      else if (e.t === 'qa') q = e.q.map((x, qi) => `<li class="rxq"><div data-lk="${esc(x.s)}" data-lv="">${bkLook(x.s)}</div><textarea class="rxta zhw" rows="3" data-k="${si}-${qi}" oninput="ZRX.inp(this)" placeholder="Viết câu trả lời…">${esc(o.a[`${si}-${qi}`] || '')}</textarea>${x.a ? `<details class="rxsamp"><summary>Đáp án tham khảo</summary><div data-lk="${esc(x.a)}" data-lv="">${bkLook(x.a)}</div></details>` : ''}</li>`).join('');
      const tool = e.t === 'qa' ? '' : `<div class="rxtool"><button class="btn sm primary" onclick="ZRX.check(${si})">Kiểm tra</button><button class="btn sm ghost" onclick="ZRX.reset(${si})">Làm lại</button><span class="rxsc" id="rxsc${si}"></span></div>`;
      return `<div class="card rart rxsec look" id="rxs${si}">${rxName(e.h) ? `<h3 class="rxh">${rxName(e.h)}<span class="rxzh zhw">${esc(e.h)}</span></h3>` : `<h3 class="rxh zhw">${esc(e.h)}</h3>`}${e.img ? zbFig({ img: e.img }) : ''}${(e.bank || []).length ? `<div class="rxbank">${e.bank.map(w => `<button class="rxchip zhw" onclick="ZRX.chip(this,${si})">${esc(w)}</button>`).join('')}</div>` : ''}${e.t === 'pick' ? q : `<ol class="rxlist">${q}</ol>`}${tool}</div>`;
    }).join('');
  },
  after(r) { this.r = r; this._f = null; const o = this.st(r.id); r.ex.forEach((e, si) => { if (o.c[si]) this.check(si, true); this.used(si); }); },
  used(si) { const box = $(`#rxs${si}`); if (!box || !box.querySelector('.rxchip')) return; const vals = [...box.querySelectorAll('.rxin')].map(i => this.n(i.value)).filter(Boolean);
    box.querySelectorAll('.rxchip').forEach(c => c.classList.toggle('used', vals.includes(this.n(c.textContent)))); },
  chip(el, si) { const box = $(`#rxs${si}`); const all = [...box.querySelectorAll('.rxin')]; let inp = this._f && all.includes(this._f) ? this._f : all.find(i => !i.value); if (!inp) return;
    inp.value = el.textContent; this.inp(inp); const nx = all.slice(all.indexOf(inp) + 1).find(i => !i.value) || all.find(i => !i.value); this._f = nx || null;
    all.forEach(i => i.classList.toggle('next', i === nx)); },
  inp(el) { const r = this.r, o = this.st(r.id); o.a[el.dataset.k] = el.value; const si = +el.dataset.k.split('-')[0]; this.used(si); if (o.c[si]) { delete o.c[si]; this.clear(si); } this.put(r.id, o); },
  pick(el) { const r = this.r, o = this.st(r.id); const k = el.dataset.k; const v = /^\d+$/.test(el.dataset.v) && r.ex[+k.split('-')[0]].t === 'choice' ? +el.dataset.v : el.dataset.v;
    o.a[k] = v; $$(`#rxs${k.split('-')[0]} .rxo[data-k="${k}"]`).forEach(b => b.classList.toggle('on', b === el)); const si = +k.split('-')[0]; if (o.c[si]) { delete o.c[si]; this.clear(si); } this.put(r.id, o); },
  clear(si) { $$(`#rxs${si} .ok,#rxs${si} .bad`).forEach(x => x.classList.remove('ok', 'bad')); $$(`#rxs${si} .rxans`).forEach(x => x.innerHTML = ''); const sc = $('#rxsc' + si); if (sc) sc.textContent = ''; },
  check(si, quiet) {
    const r = this.r, e = r.ex[si], o = this.st(r.id); this.clear(si); let ok = 0, tot = 0;
    const box = $(`#rxs${si}`); if (!box) return;
    const mark = (el, good) => { el.classList.add(good ? 'ok' : 'bad'); };
    if (e.t === 'fill') e.q.forEach((x, qi) => {
      const ins = [...box.querySelectorAll(`.rxin[data-k^="${si}-${qi}-"]`)]; const used = new Set(); let allOk = true; const wrong = [];
      ins.forEach((el, bi) => {
        const v = this.n(el.value); let good = false;
        if (x.any) { const j = x.a.findIndex((alts, aj) => !used.has(aj) && alts.some(a => this.n(a) === v)); if (j >= 0 && v) { used.add(j); good = true; } }
        else good = !!v && x.a[bi].some(a => this.n(a) === v);
        tot++; if (good) ok++; else { allOk = false; if (v) wrong.push(bi); } if (v) mark(el, good);
      });
      if (!allOk && ins.some(el => this.n(el.value))) ins[0].closest('li').querySelector('.rxans').innerHTML = x.a.length > 2 ? (wrong.length ? `Đáp án: <span class="zhw">${wrong.map(bi => `chỗ ${bi + 1}: ${esc(x.a[bi][0])}`).join('　')}</span>` : '') : `Đáp án: <span class="zhw">${x.a.map(a => esc(a[0])).join('、')}</span>`;
    });
    else if (e.t === 'choice') e.q.forEach((x, qi) => {
      const v = o.a[`${si}-${qi}`]; tot++; const good = v === x.a; if (good) ok++;
      if (v !== undefined) box.querySelectorAll(`.rxo[data-k="${si}-${qi}"]`).forEach(b => { if (+b.dataset.v === x.a) b.classList.add('ok'); else if (+b.dataset.v === v) b.classList.add('bad'); });
    });
    else if (e.t === 'pick') e.q.forEach((x, qi) => {
      const v = o.a[`${si}-${qi}`]; tot++; const good = v === x.a; if (good) ok++;
      if (v) box.querySelectorAll(`.rxo[data-k="${si}-${qi}"]`).forEach(b => { if (b.dataset.v === x.a) b.classList.add('ok'); else if (b.dataset.v === v) b.classList.add('bad'); });
    });
    else if (e.t === 'match') e.q.forEach((x, qi) => {
      const el = box.querySelector(`select[data-k="${si}-${qi}"]`); tot++; const good = el.value === x[1]; if (good) ok++; if (el.value) mark(el, good);
      if (!good && el.value) el.closest('li').querySelector('.rxans').innerHTML = `Đáp án: <span class="zhw">${esc(x[1])}</span>`;
    });
    const sc = $('#rxsc' + si); if (sc) sc.textContent = `Đúng ${ok}/${tot}`;
    if (!quiet) { o.c[si] = 1; o.sc = o.sc || {}; o.sc[si] = ok + '/' + tot; this.put(r.id, o); clearTimeout(this._t); save(); }
  },
  reset(si) { const r = this.r, o = this.st(r.id); for (const k of Object.keys(o.a)) if (k.split('-')[0] === String(si)) delete o.a[k]; delete o.c[si]; this.put(r.id, o); ZBook(r.id); setTimeout(() => { const el = $('#rxs' + si); el && el.scrollIntoView({ block: 'start' }); }, 30); }
};
// Nhập file bài đọc: {type:'tuvung-zh-doc', sets:[{id,title,tag,no,pre,text,nw:[{w,vi,def}]}]}
// Nghe cả bài (tiếng Hàn): đọc từng câu, tô câu đang đọc
let bkPlaying = false;
function bkStop() { if (LANG !== 'ko') return ZX.stop(); if (bkPlaying) { bkPlaying = false; speechSynthesis.cancel(); } }
function bkPlay(btn) {
  if (bkPlaying) { bkStop(); btn.textContent = '🔊 Nghe cả bài'; $$('.rsent.play').forEach(x => x.classList.remove('play')); return; }
  bkPlaying = true; btn.textContent = '⏹ Dừng'; const sents = ZReadArt.s; let i = 0, again = 0;
  const next = () => {
    if (!bkPlaying || i >= sents.length) { bkPlaying = false; btn.textContent = '🔊 Nghe cả bài'; $$('.rsent.play').forEach(x => x.classList.remove('play')); return; }
    ZReadArt.mark(i);
    const u = new SpeechSynthesisUtterance(sents[i].replace(/[“”"]/g, '')); u.lang = 'ko-KR'; const v = TTS.pick(); if (v) try { u.voice = v; } catch (e) { }
    u.rate = ST.settings.rate; const gen = ttsGen; u.onend = () => { again = 0; i++; next(); };
    u.onerror = e => { if (TTS.external(e, gen) && again++ < 8) return setTimeout(() => { if (gen === ttsGen) next(); }, Math.min(120 * again, 600)); again = 0; i++; next(); };
    speechSynthesis.speak(u);
  };
  speechSynthesis.cancel(); next();
}
async function ZReadImp(f) {
  if (!f) return;
  let j; try { j = JSON.parse(await f.text()); } catch (e) { return toast('File không đọc được'); }
  if (LANG === 'zh' && j && j.type === 'tuvung-zh-viet') return VT.imp(j);
  if (!j || j.type !== 'tuvung-' + LANG + '-doc' || !Array.isArray(j.sets)) return toast('File này không phải file bài đọc');
  ST.readings = ST.readings || {}; const t0 = Date.now(); let nw = 0;
  if (j.imgs) await RImg.add(j.imgs);
  if (j.audio) await RAud.add(j.audio);
  j.sets.forEach((x, i) => {
    const id = String(x.id); const old = ST.readings[id] || { id, created: t0 + i };
    ST.readings[id] = { ...old, title: x.title, tag: x.tag || '', no: x.no || '', pre: x.pre || [], text: x.text, nw: x.nw || [], src: j.src || '', tv: old.text === x.text ? old.tv || [] : [], del: false, u: Date.now() };
    for (const f of ['blocks', 'refs', 'notes', 'tip', 'pn', 'ex', 'tabs', 'book', 'gp', 'audio']) if (x[f]) ST.readings[id][f] = x[f];
    if (LANG !== 'ko' && (x.nw || []).length) zrMkDeck(id, true); nw += (x.nw || []).length;
  });
  save(); Modal.close(); toast(`Đã thêm ${j.sets.length} bài đọc và ${nw} từ vựng`); go(LANG === 'ko' ? 'read' : 'zread'); route();
}

/* Đọc từng trang: chia #rbody thành các trang ngắn (giữ nguyên câu, tra từ, bản dịch), có nút đọc liền cả bài */
const RPages = {
  i: 0, id: null, pages: [],
  whole() { return localStorage.getItem('tv-rmode') === 'all'; },
  off() { this.pages = []; this.id = null; },
  // Tranh đầu trang (tự vẽ, không theo nội dung bài): thuyền, trúc trăng, cầu đỏ, trà và hoa
  art(k) {
    const ink = '#2f2a27', red = '#b5382f', paper = '#fffaf0', n = k % 4;
    const sky = ['#f3d9b1', '#cfe0e3', '#f0cfc4', '#d9e2c8'][n], sun = [590, 310, 300, 600][n];
    const scene = [
      `<g transform="translate(450 108)"><path d="M-70 14q70 30 140 0z" fill="${ink}"/><path d="M-18 14q4-30 30-30t30 30z" fill="#8b5a3c"/><circle cx="-34" cy="-14" r="9" fill="${ink}"/><path d="M-44 14l4-22h14l4 22z" fill="${red}"/><path d="M-60-22l40 44" stroke="${ink}" stroke-width="3"/><path d="M-110 38h60M30 42h80" stroke="${paper}" stroke-width="3"/></g>`,
      `<g stroke="#3f5a45" stroke-width="9" fill="none"><path d="M400 150l14-130M452 150l-4-120M510 150l18-110"/></g><g fill="#4f7256">${[[414, 40], [448, 62], [528, 70], [406, 90]].map(([x, y]) => `<path d="M${x} ${y}q34-22 64-4q-34 4-64 4zM${x} ${y}q-34-10-52 14q30 0 52-14z"/>`).join('')}</g>`,
      `<path d="M330 132q120-96 240 0h-34q-86-62-172 0z" fill="${red}"/><g stroke="${red}" stroke-width="5">${[370, 410, 450, 490, 530].map(x => `<path d="M${x} ${x === 450 ? 84 : x === 410 || x === 490 ? 91 : 108}v-18"/>`).join('')}</g><path d="M362 90q88-52 176 0" stroke="${red}" stroke-width="5" fill="none"/>`,
      `<g transform="translate(420 92)"><path d="M0 0h70q0 40-35 40T0 0z" fill="${paper}"/><path d="M70 6q22 2 14 16t-22 8" stroke="${paper}" stroke-width="6" fill="none"/><path d="M22-10q-10-12 2-24M44-10q-10-12 2-24" stroke="${paper}" stroke-width="3" fill="none"/><path d="M-10 44h90" stroke="${ink}" stroke-width="5"/></g><path d="M640 150q-30-70-100-96M590 92q4-30 30-44" stroke="${ink}" stroke-width="5" fill="none"/><g fill="#e8798a">${[[540, 54], [574, 74], [620, 48], [604, 108], [560, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`
    ][n];
    return `<svg class="rpg-art" viewBox="0 0 900 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="900" height="150" fill="${sky}"/><circle cx="${sun}" cy="38" r="22" fill="#e8825a"/><path d="M0 110C120 50 230 80 340 104S560 40 690 80S830 90 900 66V150H0Z" fill="#8aa59c"/><path d="M0 130C160 104 330 126 470 116S750 134 900 112V150H0Z" fill="#4f6f68"/>${scene}</svg>`;
  },
  len(el) { if (!el.matches('p')) return 0; return [...el.querySelectorAll('.rsent')].reduce((n, s) => n + (s.dataset.lk || '').length, 0); },
  // Đoạn quá dài thì cắt ở ranh giới câu
  cut(body, max) {
    for (const p of [...body.querySelectorAll(':scope > p')]) {
      const ln = p.querySelector('.rln'); if (!ln || p.querySelector('.rsp') || this.len(p) <= max * 1.4) continue;
      let n = 0, cur = ln, last = p;
      for (const node of [...ln.childNodes]) {
        if (node.classList && node.classList.contains('rsent')) {
          const l = (node.dataset.lk || '').length;
          if (n && n + l > max) { const q = document.createElement('p'); q.className = p.className; cur = document.createElement('span'); cur.className = 'rln'; q.append(cur); last.after(q); last = q; n = 0; }
          n += l;
        }
        if (cur !== ln) cur.append(node);
      }
    }
  },
  init(id, r) {
    this.off(); const body = $('#rbody'), tool = $('.rtool'); if (LANG === 'ko' || !body || !tool) return;
    const max = LANG === 'en' ? 450 : 130;
    if (body.querySelectorAll('.rsent').length < 3 || [...body.children].reduce((n, el) => n + this.len(el), 0) <= max * 1.3) return;
    const all = this.whole();
    tool.insertAdjacentHTML('afterbegin', `<button class="btn sm ghost rmode" onclick="RPages.toggle()">${all ? '📄 Đọc từng trang' : '📖 Đọc liền cả bài'}</button>`);
    if (all) return;
    this.id = id; this.cut(body, max);
    const pages = [[]]; let n = 0;
    for (const el of [...body.children]) {
      const l = this.len(el), head = el.matches('h3,h4'), pg = pages[pages.length - 1];
      if (pg.some(x => x.matches('p')) && (head || n + l > max)) { pages.push([]); n = 0; }
      pages[pages.length - 1].push(el); n += l;
    }
    const words = (r.nw || []).slice().sort((a, b) => b.w.length - a.w.length);
    this.pages = pages.map((els, k) => {
      const d = document.createElement('div'); d.className = 'rpg';
      d.innerHTML = this.art(k);
      body.append(d); d.append(...els);
      const text = els.map(e => [...e.querySelectorAll('.rsent')].map(s => s.dataset.lk).join(' ')).join(' ');
      const has = w => LANG === 'en' ? (' ' + text.toLowerCase().replace(/[^a-z’'-]+/g, ' ') + ' ').includes(' ' + w.toLowerCase() + ' ') : text.includes(w);
      const hit = words.filter(x => has(x.w)).slice(0, 6);
      if (hit.length) d.insertAdjacentHTML('beforeend', `<div class="rpg-nw">${hit.map(x => `<button data-w="${esc(x.w)}" onclick="TTS.speak(this.dataset.w)"><b class="zhw">${esc(x.w)}</b>${x.py ? `<i>${esc(x.py)}</i>` : ''}<span>${esc(x.vi || '')}</span></button>`).join('')}</div>`);
      return d;
    });
    const card = body.closest('.rart'); card.classList.add('paged');
    card.insertAdjacentHTML('beforebegin', `<div class="rpg-top"><span class="small muted" id="rpg-n"></span><div class="rpg-bar"><u></u></div></div>`);
    card.insertAdjacentHTML('afterend', `<div class="rpg-nav"><button class="btn ghost" id="rpg-prev" onclick="RPages.go(-1)">‹ Trước</button><button class="btn primary" id="rpg-next" onclick="RPages.go(1)">Tiếp ›</button></div>`);
    this.show(Math.min(+localStorage.getItem('tv-rpg-' + id) || 0, this.pages.length - 1));
  },
  show(i) {
    const n = this.pages.length; if (!n) return;
    this.i = i = Math.max(0, Math.min(n - 1, i)); localStorage.setItem('tv-rpg-' + this.id, i);
    this.pages.forEach((p, k) => p.classList.toggle('on', k === i));
    $('.rart').classList.toggle('later', i > 0);
    $('#rpg-n').textContent = i === n - 1 ? `Trang ${n}/${n} · hết bài` : `Trang ${i + 1}/${n}`;
    $('.rpg-bar u').style.width = (i + 1) / n * 100 + '%';
    $('#rpg-prev').disabled = i === 0; $('#rpg-next').style.visibility = i === n - 1 ? 'hidden' : '';
    $('#app').classList.toggle('rpg-mid', i < n - 1);
  },
  go(step) { this.show(this.i + step); const t = $('.rpg-top'); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: 'start' }); },
  reveal(el) { const k = this.pages.findIndex(p => p.contains(el)); if (k >= 0 && k !== this.i) this.show(k); },
  toggle() { localStorage.setItem('tv-rmode', this.whole() ? 'page' : 'all'); const r = ST.readings[ZBook.id]; if (r && r.blocks && decodeURIComponent(location.hash).includes(ZBook.id)) ZBook(ZBook.id); else route(); },
  active() { return this.pages.length && this.pages[0].isConnected; }
};
addEventListener('keydown', e => {
  if (!RPages.active() || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('.modal')) return;
  if (e.key === 'ArrowRight') RPages.go(1); else if (e.key === 'ArrowLeft') RPages.go(-1);
});
{ let x0 = null, y0 = 0;
  addEventListener('touchstart', e => { x0 = e.touches.length === 1 && RPages.active() && e.target.closest && e.target.closest('.rart.paged') ? e.touches[0].clientX : null; y0 = x0 === null ? 0 : e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) RPages.go(dx < 0 ? 1 : -1); }, { passive: true });
}
