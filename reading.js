/* ===== Luyện đọc: TOPIK 1–6 → danh sách bài → bài đọc (tra từ, nghe, dịch câu) → luyện tập ===== */
'use strict';
const RLIB = () => (typeof READ_LIB !== 'undefined' ? READ_LIB : []);
function readList() {
  const mine = Object.values(ST.readings || {}).filter(r => !r.del);
  const lib = RLIB().map(r => ({ ...r, lib: 1 }));
  return [...lib, ...mine.sort((a, b) => (a.created || 0) - (b.created || 0))];
}
function readById(id) { const r = (ST.readings || {})[id] || (RLIB().find(r => r.id === id) && { ...(RLIB().find(r => r.id === id)), lib: 1 }); return r && withNw(r); }
/* ---------- Từ vựng của bài đọc: chị thêm / xoá (lưu ST.wdraft['nw:'+id], đồng bộ được) ---------- */
function nwEdit(id) { return (ST.wdraft || {})['nw:' + id] || { add: [], del: [] }; }
function nwOf(r) { const e = nwEdit(r.id), hidden = new Set(e.del), neo = new Map(e.add.map(a => [a.w, a])); return [...(r.nw || []).filter(x => !hidden.has(x.w)).map(x => neo.get(x.w) || x), ...e.add.filter(a => !(r.nw || []).some(x => x.w === a.w))]; }
function withNw(r) { return (ST.wdraft || {})['nw:' + r.id] ? { ...r, nw: nwOf(r) } : r; }
function nwPut(id, e) { ST.wdraft = ST.wdraft || {}; ST.wdraft['nw:' + id] = { ...e, u: Date.now() }; }
// Đang ở trang một bài đọc thì trả về id bài
function artId() { const m = location.hash.match(/^#\/?(?:zread|readart)\/([^/]+)/); return m && readById(m[1]) ? m[1] : ''; }
// Khung tra từ: từ đang nằm ở bộ nào, bỏ / thêm lại vào Từ vựng mới
const VBox = {
  src: null, keys: [],
  matches() { const k = new Set(this.keys); return allWords().filter(w => k.has(w.word.toLowerCase())); },
  html() {
    const list = this.matches(); if (list.length) this.src = list.find(w => w.deck !== NEW_DECK) || list[0];
    const inNew = list.some(w => w.deck === NEW_DECK);
    const names = [...new Set(list.map(w => ST.decks[w.deck].name))];
    return `<div class="vbox">${list.length ? `<div class="vb-in">✓ Có trong bộ: <b>${names.map(esc).join(' · ')}</b><div>${esc(this.src.vi)}</div></div>` : ''}
      <button class="btn sm block ${inNew ? 'ghost' : 'primary'}" onclick="event.stopPropagation();VBox.toggle(this)">${inNew ? '✕ Bỏ khỏi Từ vựng mới' : '＋ Thêm vào Từ vựng mới'}</button></div>`;
  },
  toggle(btn) {
    const old = this.matches().filter(w => w.deck === NEW_DECK), x = this.src;
    if (old.length) { old.forEach(w => { w.del = true; touch(w); }); toast('Đã bỏ “' + x.word + '” khỏi Từ vựng mới'); }
    else {
      const d = newDeck(), w = makeWord(d.id, { word: x.word, vi: x.vi, zh: x.zh, en: x.en, ex: x.ex, form: x.form, compounds: x.compounds, topik: x.topik, py: x.py, ipa: x.ipa, hv: x.hv, kana: x.kana }, wordsOf(d.id).length);
      ST.words[w.id] = w; touch(d); toast('Đã thêm “' + x.word + '” vào Từ vựng mới');
    }
    save(); btn.closest('.vbox').outerHTML = this.html();
  }
};
function artBtn(w, mine, newBtn) {
  VBox.keys = [w, mine && mine.word].filter(Boolean).map(x => x.toLowerCase()); VBox.src = null;
  const found = VBox.matches(), id = artId();
  if (!id) return found.length ? VBox.html() : newBtn;
  const box = found.some(x => x.deck === NEW_DECK) ? VBox.html() : found.length ? `<div class="vbox"><div class="vb-in">✓ Có trong bộ: <b>${[...new Set(found.map(x => ST.decks[x.deck].name))].map(esc).join(' · ')}</b><div>${esc(found[0].vi)}</div></div></div>` : '';
  return box + ((readById(id).nw || []).some(x => x.w === w) ? `<button class="btn sm block ghost" style="margin-top:10px" data-w="${esc(w)}" onclick="event.stopPropagation();artOff(this.dataset.w)">✕ Bỏ khỏi từ vựng bài này</button>` : '<button class="btn sm primary block" style="margin-top:10px" data-art="1">＋ Thêm vào từ vựng bài này</button>');
}
function artAdd(id, word, vi) {
  const e = nwEdit(id), base = ((ST.readings || {})[id] || RLIB().find(r => r.id === id) || {}).nw || [];
  const add = base.some(x => x.w === word) || e.add.some(a => a.w === word) ? e.add : [...e.add, { w: word, vi }];
  nwPut(id, { add, del: e.del.filter(x => x !== word) });
  const did = 'dk' + id, d = ST.decks[did];
  if (!d || d.del) zrMkDeck(id, true);
  else if (!wordsOf(did).some(w => w.word === word)) {
    const x = readById(id).nw.find(n => n.w === word) || { vi }, ex = zrExample(readById(id).text, word);
    const w = makeWord(did, { word, vi: x.vi, ex: ex ? [{ ko: ex, vi: '' }] : [] }, wordsOf(did).length); ST.words[w.id] = w; touch(d);
  }
  save(); toast('Đã thêm “' + word + '” vào từ vựng bài này'); nwRefresh(id);
}
function artOff(word) {
  const id = artId(), i = (readById(id).nw || []).findIndex(x => x.w === word); if (i < 0) return;
  artDel(id, i, true); toast('Đã bỏ “' + word + '” khỏi từ vựng bài này');
  if (window.ReadArticle && ReadArticle.closePop) ReadArticle.closePop(); if (typeof WLook !== 'undefined') WLook.close();
}
function artDel(id, i, quiet) {
  const x = readById(id).nw[i]; if (!x || (!quiet && !confirm('Xoá “' + x.w + '” khỏi từ vựng bài này?'))) return;
  const e = nwEdit(id); nwPut(id, { add: e.add.filter(a => a.w !== x.w), del: [...new Set([...e.del, x.w])] });
  wordsOf('dk' + id).filter(w => w.word === x.w).forEach(w => { w.del = true; touch(w); });
  save(); nwRefresh(id);
}
// Cập nhật tại chỗ, không vẽ lại trang để không mất bản dịch đang mở và không ngắt đọc
function nwRefresh(id) {
  const r = readById(id);
  if (LANG === 'ko' && !r.blocks) { if (ReadArticle.nwBox) ReadArticle.nwBox(r.nw || []); return; }
  const html = zrNwHtml(r), old = $('.card.rnw');
  if (old) old.outerHTML = html; else if (!r.blocks) { const a = $('.card.rart'); a && a.insertAdjacentHTML('afterend', html); }
  const set = new Set((r.nw || []).map(x => x.w)); $$('#rbody .rw[data-w]').forEach(el => el.classList.toggle('nwk', set.has(el.dataset.w)));
}
const nwAllIn = nw => { const mine = new Set(wordsOf(NEW_DECK).map(w => w.word)), have = new Set(allWords().map(w => w.word)); const l = nw.filter(e => !e.w.startsWith('-')); return l.some(e => mine.has(e.w)) && l.every(e => have.has(e.w)); };
function koNwBox(nw) {
  return nw.length ? `<div class="card rnwbox"><div class="row wrap" style="justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><h3 style="margin:0">Từ mới trong bài</h3><div class="row wrap" style="gap:8px">${ST.decks['dk' + artId()] && !ST.decks['dk' + artId()].del ? `<button class="btn sm primary" onclick="go('deck/dk'+artId())">📚 Mở bộ từ vựng bài này</button>` : ''}<button class="btn sm ghost" onclick="zrNwSave(artId())">⬇ Tải từ vựng xuống</button><button class="btn sm ghost" onclick="Importer.pickArt(artId())">＋ Nhập file từ vựng</button></div></div>${listSearch('art:' + artId())}${nw.map((e, k) => { const has = allWords().some(w => w.word === e.w), inNew = has && wordsOf(NEW_DECK).some(w => w.word === e.w); return `<div class="rnwrow" data-q="${qKey(e.w, e.vi)}"><b class="ko">${esc(e.w)}</b><span class="grow">${esc(e.vi)}</span>${e.w.startsWith('-') ? '' : `<button class="say exsay" onclick="TTS.speak(this.dataset.t)" data-t="${esc(e.w)}">🔊</button>`}${inNew ? `<button class="btn sm ghost" style="color:#3f8a55" onclick="ReadArticle.dropNw(${k})">✓ đã thêm</button>` : has ? '<span class="small" style="color:#3f8a55">✓ đã có</span>' : `<button class="btn sm ghost" onclick="ReadArticle.addNw(${k})">＋</button>`}<button class="ndel" title="Xoá khỏi bài này" onclick="artDel(artId(),${k})">✕</button></div>`; }).join('')}
      ${nwAllIn(nw) ? '<button class="btn sm block ghost" style="margin-top:8px" onclick="ReadArticle.dropAllNw()">✕ Bỏ tất cả khỏi Từ vựng mới</button>' : '<button class="btn sm block" style="margin-top:8px" onclick="ReadArticle.addAllNw()">＋ Thêm tất cả vào Từ vựng mới</button>'}</div>` : '';
}
const RSPK = /^([^\s:：]{1,8})\s*[:：]\s*/;
// Đoạn văn: [{sp: tên người nói hoặc '', ss: [câu]}]
function readParas(text) {
  return String(text).replace(/\r/g, '').split(/\n+/).map(p => p.trim()).filter(Boolean).map(p => {
    const m = p.match(RSPK); const sp = m && /[가-힣A-Za-z]/.test(m[1]) ? m[1] : ''; const body = sp ? p.slice(m[0].length) : p;
    const ss = (body.match(/[^]*?[.!?。…]+["”’)\]]*(?=\s|$)|[^]+$/g) || [body]).map(x => x.trim()).filter(Boolean);
    return { sp, ss };
  });
}
function readSentences(text) { return readParas(text).map(p => p.ss); }
// Từ mới của bài: đánh dấu các từ trong câu
function nwStem(w) { return w.length >= 2 && w.endsWith('다') ? w.slice(0, -1) : w; }
function nwMarks(toks, nw) {
  const hit = new Set(); if (!nw) return hit;
  const ok = (t, x) => { const c = cleanTok(t || ''); return !!c && (c.startsWith(x.st) || (x.v && x.st.length >= 3 && c.startsWith(x.st.slice(0, -1)))); };
  for (const e of nw) {
    if (e.w.startsWith('-')) continue;
    const st = e.w.split(' ').map(p => ({ st: nwStem(p), v: p.length >= 2 && p.endsWith('다') }));
    for (let i = 0; i < toks.length; i++) if (st.every((x, j) => ok(toks[i + j], x))) st.forEach((_, j) => hit.add(i + j));
  }
  return hit;
}
const RHANGUL = /[가-힣]/;
function cleanTok(t) { return t.replace(/^[^가-힣A-Za-z0-9]+|[^가-힣A-Za-z0-9]+$/g, ''); }
// Đoán dạng từ điển (rất đơn giản: bỏ trợ từ, đuôi câu thường gặp)
function guessBase(tok) {
  let w = cleanTok(tok); if (!RHANGUL.test(w)) return w;
  const verb = [['했습니다', '하다'], ['합니다', '하다'], ['했어요', '하다'], ['해요', '하다'], ['하고', '하다'], ['해서', '하다'], ['하는', '하다'], ['한', '하다'], ['하면', '하다'], ['하지만', '하다'],
    ['았습니다', '다'], ['었습니다', '다'], ['습니다', '다'], ['았어요', '다'], ['었어요', '다'], ['아요', '다'], ['어요', '다'], ['으면', '다'], ['면서', '다'], ['지만', '다'], ['는데', '다'], ['고', '다'], ['아서', '다'], ['어서', '다'], ['는', '다'], ['기', '다']];
  const part = ['에서는', '에게서', '에서', '에게', '한테', '까지', '부터', '처럼', '보다', '으로', '이나', '에는', '와', '과', '은', '는', '이', '가', '을', '를', '에', '도', '만', '의', '로', '나'];
  // từ có trong từ vựng của chị
  const mine = allWords().find(x => x.word === w || (stemOf(x.word).length >= 2 && w.startsWith(stemOf(x.word))));
  if (mine) return mine.word;
  for (const [suf, rep] of verb) if (w.length > suf.length && w.endsWith(suf)) return w.slice(0, -suf.length) + rep;
  for (const p of part) if (w.length > p.length + 0 && w.endsWith(p) && w.length - p.length >= 1) return w.slice(0, -p.length);
  return w;
}
const RCACHE = (() => { try { return JSON.parse(localStorage.getItem('rd-cache') || '{}'); } catch (e) { return {}; } })();
async function trVi(text) {
  if (RCACHE[text]) return RCACHE[text];
  const v = await translate(text, 'vi');
  RCACHE[text] = v; try { localStorage.setItem('rd-cache', JSON.stringify(RCACHE)); } catch (e) { }
  return v;
}

/* ---------- Trang danh sách ---------- */
function ReadHome(lv) {
  const all = readList();
  const books = [...new Set(all.filter(r => r.book).map(r => r.book))].sort();
  if (lv && String(lv)[0] === 'y') return ReadBook(all.filter(r => r.book === lv), lv);
  if (!lv) {
    const arts = readArts();
    const cover = (i, name, sub, note, to, a = i) => coverCard(bookArt(arts[a % arts.length]), '0 0 320 200', `${name}<em class="ko">${sub}</em>`, note, 'read/' + to, '#46536b', 'zb c' + i % 6);
    app().innerHTML = `${topBar('Luyện đọc', '', `<button class="iconbtn" onclick="ReadEdit.open()" title="Thêm bài đọc">＋</button>`)}
      ${themed() ? `<div class="bk-grid">${[1, 2, 3, 4, 5, 6].map(n => cover(n - 1, 'TOPIK ' + n, TOPIK_LV_NAME[n], all.filter(r => r.lv === n).length + ' bài', n)).join('')}</div>
      ${books.length ? `<h3 class="rsubh">Sách đọc</h3><div class="bk-grid">${books.map((b, i) => { const l = all.filter(r => r.book === b); return cover(i, 'Yonsei ' + b.slice(1), '연세 한국어 읽기', `${l.filter(r => isRead(r.id)).length}/${l.length} bài đã đọc`, b, i + 6); }).join('')}</div>` : ''}` : `<div class="sq-grid">${[1, 2, 3, 4, 5, 6].map(n => { const k = all.filter(r => r.lv === n).length; return `<button class="gsq lv${n}" onclick="go('read/${n}')"><span class="gt" style="font-size:26px">TOPIK ${n}</span><span class="m">${TOPIK_LV_NAME[n]}</span><span class="chip tp">${k} bài</span></button>`; }).join('')}</div>
      ${books.length ? `<h3 class="rsubh">Sách đọc</h3><div class="sq-grid">${books.map((b, i) => { const l = all.filter(r => r.book === b); const d = l.filter(r => isRead(r.id)).length; return `<button class="gsq lv${(i + 3) % 6 + 1}" onclick="go('read/${b}')"><span class="gt" style="font-size:22px">Yonsei ${b.slice(1)}</span><span class="m ko">연세 한국어 읽기</span><span class="chip tp">${d}/${l.length} bài</span></button>`; }).join('')}</div>` : ''}`}
      <div class="center" style="margin-top:16px"><button class="btn ghost sm" onclick="ReadEdit.open()">＋ Thêm bài đọc (dán chữ hoặc file)</button>
      <label class="btn ghost sm" style="margin-left:8px">📦 Nhập file sách đọc<input type="file" accept=".json,application/json" hidden onchange="ZReadImp(this.files[0])"></label></div>`;
    return;
  }
  lv = +lv; const list = all.filter(r => r.lv === lv);
  app().innerHTML = `${topBar('TOPIK ' + lv + ' · Luyện đọc', 'read', `<button class="iconbtn" onclick="ReadEdit.open(null, ${lv})" title="Thêm bài đọc">＋</button>`)}
    ${list.length ? `<div class="sq-grid">${list.map((r, i) => { const st = (ST.rstat || {})[r.id]; const isD = r.kind === 'dlg' || readParas(r.text).some(p => p.sp);
      return `<button class="rsq" style="--dc:${DECK_COLORS[(i + lv) % DECK_COLORS.length]}" onclick="go('readart/${r.id}')">
        ${st ? `<span class="due" style="background:#d9f0df;color:#3f8a55">✓ ${st.best}%</span>` : ''}
        <span class="rno">Bài ${i + 1}</span><span class="rt ko">${esc(r.title)}</span>
        <span class="rtag">${isD ? 'Hội thoại' : 'Tự kể'}${r.nw && r.nw.length ? ` · ${r.nw.length} từ mới` : ''}</span></button>`; }).join('')}</div>`
      : `<div class="empty"><div class="big">📖</div>Chưa có bài đọc TOPIK ${lv}.<br><button class="btn primary" style="margin-top:12px" onclick="ReadEdit.open(null, ${lv})">＋ Thêm bài đọc</button></div>`}`;
}

// Danh sách bài của một cuốn sách, nhóm theo chủ đề
function ReadBook(list, b) {
  if (!list.length) return go('read');
  const tags = [...new Set(list.map(r => r.tag))];
  app().innerHTML = `${topBar('Yonsei 읽기 ' + b.slice(1), 'read')}${tags.map((t, k) => `<h3 class="rsubh ko">${esc(t)}</h3><div class="sq-grid">${list.filter(r => r.tag === t).map(r => `<button class="rsq" style="--dc:${DECK_COLORS[k % DECK_COLORS.length]}" onclick="go('readart/${r.id}')">${isRead(r.id) ? '<span class="due" style="background:#d9f0df;color:#3f8a55">✓</span>' : ''}<span class="rno">Bài ${esc(r.no)}</span><span class="rt ko">${esc(r.title)}</span><span class="rtag">${(r.nw || []).length} từ · ${(r.ex || []).length} bài tập</span></button>`).join('')}</div>`).join('')}`;
}

/* ---------- Trang bài đọc ---------- */
let readOpt = { look: true, space: false };
function ReadArticle(id) {
  const r = readById(id); if (!r) return go('read');
  if (r.blocks) return ZBook(id);
  const P = readParas(r.text); let si = 0; const tv = r.tv || [];
  const spk = [...new Set(P.map(p => p.sp).filter(Boolean))];
  const sentHtml = s => { const toks = s.split(/(\s+)/); const words = toks.filter(t => t && !/\s/.test(t)); const hit = nwMarks(words, r.nw); let wi = 0;
    return toks.map(t => { if (/\s/.test(t) || !t) return t; const k = wi++; return RHANGUL.test(t) ? `<span class="rw${hit.has(k) ? ' rnw' : ''}">${esc(t)}</span>` : esc(t); }).join(''); };
  const html = P.map(p => `<p class="${p.sp ? 'rdl sp' + (spk.indexOf(p.sp) % 2) : ''}">${p.sp ? `<span class="rsp">${esc(p.sp)}</span>` : ''}<span class="rln">${p.ss.map(s => { const k = si++; return `<span class="rsent" data-i="${k}">${sentHtml(s)}</span><span class="rtr hid" id="rtr${k}" onclick="event.stopPropagation();this.classList.toggle('hid')">${tv[k] ? esc(tv[k]) : ''}</span> `; }).join('')}</span></p>`).join('');
  const P2 = P.map(p => p.ss);
  const sents = P2.flat();
  app().innerHTML = `${topBar('TOPIK ' + r.lv, 'read/' + r.lv, `${r.lib ? '' : `<button class="iconbtn" onclick="ReadEdit.open('${r.id}')" title="Sửa bài">✎</button>`}`)}
    <div class="rtool">
      <button class="btn sm" id="rplay" onclick="ReadArticle.playAll()">🔊 Nghe cả bài</button>
      <button class="btn sm ghost" id="trall" onclick="trAll()">Dịch cả bài</button>
      <button class="pill ${readOpt.look ? 'on' : ''}" onclick="readOpt.look=!readOpt.look;this.classList.toggle('on');$('#rbody').classList.toggle('look',readOpt.look)">🔍 Tra từ</button>
      <button class="pill ${readOpt.space ? 'on' : ''}" onclick="readOpt.space=!readOpt.space;this.classList.toggle('on');$('#rbody').classList.toggle('spaced',readOpt.space)">↔ Khoảng cách</button>
    </div>
    <div class="card rart">
      <h2 class="ko center" style="margin:4px 0 2px">${esc(r.title)}</h2>
      ${r.src ? `<div class="center small"><a href="${esc(r.src)}" target="_blank" rel="noopener noreferrer" class="muted">Nguồn</a></div>` : ''}
      <div id="rbody" class="rbody ko ${readOpt.look ? 'look' : ''} ${readOpt.space ? 'spaced' : ''}">${html}</div>
      <div class="small muted center" style="margin-top:10px">Bấm vào một câu để nghe và xem bản dịch (bản dịch che mờ, chạm để hiện)${readOpt.look ? ' · rê chuột hoặc chạm vào từ để tra nghĩa' : ''}</div>
    </div>
    <div id="rnwslot">${koNwBox(r.nw || [])}</div>
    <div class="row" style="gap:10px;margin-top:12px">
      <button class="btn primary block grow" onclick="go('readplay/${r.id}/cloze')">✏️ Điền từ</button>
      <button class="btn primary block grow" onclick="go('readplay/${r.id}/qa')">📝 Đọc hiểu${r.qs && r.qs.length ? ` (${r.qs.length})` : ''}</button>
    </div>
    <div id="rpop" class="rpop" hidden></div>`;
  const body = $('#rbody'), pop = $('#rpop');
  const coarse = matchMedia('(hover: none)').matches;
  let hoverT = null, curTok = null;
  const showPop = async (el, sentIdx) => {
    const tok = cleanTok(el.textContent); if (!tok) return;
    curTok = el; $$('.rw.on').forEach(x => x.classList.remove('on')); el.classList.add('on');
    const base = KoBase.base(tok, nextTok(el)); const sent = sents[sentIdx] || '';
    const mine = allWords().find(w => w.word === base);
    pop.hidden = false;
    pop.innerHTML = `<div class="row" style="justify-content:space-between;align-items:center"><b class="ko" style="font-size:22px">${esc(base)}</b><span><button class="say" onclick="TTS.speak('${esc(base).replace(/'/g, '')}')">🔊</button> <button class="iconbtn" style="width:32px;height:32px" onclick="ReadArticle.closePop()">✕</button></span></div>
      <div id="rpm">Đang tra…</div>
      ${inSent(tok, base, 'ko')}
      ${artBtn(base, mine, '<button class="btn sm primary block" style="margin-top:10px" onclick="ReadArticle.add()">＋ Thêm vào Từ vựng mới</button>')}`;
    const ab = pop.querySelector('[data-art]'); if (ab) ab.onclick = async e => { e.stopPropagation(); ReadArticle.closePop(); artAdd(r.id, base, (await trVi(base).catch(() => '')) || ''); };
    GramFind.attach(pop, el, tv[sentIdx] || '', () => place(el));
    place(el);
    const t0 = el; ReadArticle._cur = { tok, base, sent, mean: '' };
    const m = await trVi(base).catch(() => '');
    if (curTok !== t0) return; $('#rpm') && ($('#rpm').textContent = m || '(không tra được, cần mạng)');
    ReadArticle._cur.mean = m; place(el);
    inSentMean(pop, tok, base, m);
  };
  const place = el => {
    if (coarse || innerWidth < 600) { pop.classList.add('sheet'); return; }
    pop.classList.remove('sheet');
    const b = el.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(innerWidth - 300, b.left + scrollX - 20)) + 'px';
    const h = pop.offsetHeight || 150; pop.style.top = scrollY + (b.top > h + 70 ? b.top - h - 8 : Math.max(8, Math.min(b.bottom + 8, innerHeight - h - 8))) + 'px';
  };
  body.addEventListener('mouseover', e => {
    const w = e.target.closest('.rw'); if (!w || !readOpt.look || coarse) return;
    clearTimeout(hoverT); hoverT = setTimeout(() => showPop(w, +w.closest('.rsent').dataset.i), 350);
  });
  body.addEventListener('mouseout', e => { if (e.target.closest('.rw')) clearTimeout(hoverT); });
  body.addEventListener('click', e => {
    const w = e.target.closest('.rw'); const s = e.target.closest('.rsent');
    if (w && readOpt.look) { stopRead(); clearTimeout(hoverT); showPop(w, +s.dataset.i); return; }
    if (s) ReadArticle.sent(+s.dataset.i);
  });
  ReadArticle.closePop = () => { pop.hidden = true; curTok = null; $$('.rw.on').forEach(x => x.classList.remove('on')); };
  ReadArticle.sent = async i => {
    ReadArticle.closePop();
    $$('.rsent.play').forEach(x => x.classList.remove('play'));
    const el = $(`.rsent[data-i="${i}"]`); el && el.classList.add('play');
    rsay(i);
    const tr = $('#rtr' + i); if (!tr) return;
    tr.style.display = 'block';
    if (!tr.textContent) tr.textContent = await trVi(sents[i]).catch(() => '(không dịch được, cần mạng)');
  };
  let playing = false;
  ReadArticle.playAll = () => {
    if (playing) { playing = false; speechSynthesis.cancel(); $('#rplay').textContent = '🔊 Nghe cả bài'; $$('.rsent.play').forEach(x => x.classList.remove('play')); return; }
    playing = true; $('#rplay').textContent = '⏹ Dừng';
    let i = 0, again = 0;
    const next = () => {
      if (!playing || i >= sents.length) { playing = false; const b = $('#rplay'); if (b) b.textContent = '🔊 Nghe cả bài'; $$('.rsent.play').forEach(x => x.classList.remove('play')); return; }
      $$('.rsent.play').forEach(x => x.classList.remove('play')); const el = $(`.rsent[data-i="${i}"]`); el && el.classList.add('play');
      const u = new SpeechSynthesisUtterance(sents[i].replace(/[“”"]/g, '')); u.lang = 'ko-KR'; const v = TTS.pick(); if (v) try { u.voice = v; } catch (e) { }
      u.rate = ST.settings.rate; const gen = ttsGen; u.onend = () => { again = 0; i++; next(); }; u.onerror = e => { if (TTS.external(e, gen) && again++ < 8) return setTimeout(() => { if (gen === ttsGen) next(); }, Math.min(120 * again, 600)); again = 0; i++; next(); };
      speechSynthesis.speak(u);
    };
    speechSynthesis.cancel(); next();
  };
  ReadArticle.add = async () => {
    const c = ReadArticle._cur; if (!c) return; ReadArticle.closePop();
    const exvi = await trVi(c.sent).catch(() => '');
    ReadAdd.open({ word: c.base, vi: c.mean || '', ex: { ko: c.sent, vi: exvi }, src: r.title });
  };
  ReadArticle.nwBox = nw => {
    r.nw = nw; $('#rnwslot').innerHTML = koNwBox(nw);
    $$('#rbody .rsent').forEach(el => { const t = [...el.childNodes].filter(n => n.textContent.trim()); const hit = nwMarks(t.map(n => n.textContent), nw); t.forEach((n, i) => n.classList && n.classList.toggle('rnw', hit.has(i))); });
  };
  const nwSent = e => { const st = nwStem(e.w.split(' ')[0]); const k = sents.findIndex(x => x.includes(st) || (st.length >= 3 && x.includes(st.slice(0, -1)))); return k < 0 ? { ko: '', vi: '' } : { ko: sents[k], vi: tv[k] || '' }; };
  const nwSave = e => { const d = newDeck(); const ws = wordsOf(d.id); if (ws.some(w => w.word === e.w) || allWords().some(w => w.word === e.w)) return 0; const ex = nwSent(e);
    const w = makeWord(d.id, { word: e.w, vi: e.vi, ex: ex.ko ? [ex] : [] }, ws.length); ST.words[w.id] = w; touch(d); return 1; };
  ReadArticle.addNw = k => { const e = r.nw[k]; if (nwSave(e)) { save(); toast('Đã thêm “' + e.w + '” vào Từ vựng mới'); } route(); };
  ReadArticle.dropNw = k => { const e = r.nw[k]; wordsOf(NEW_DECK).filter(w => w.word === e.w).forEach(w => { w.del = true; touch(w); }); save(); toast('Đã bỏ “' + e.w + '” khỏi Từ vựng mới'); route(); };
  ReadArticle.dropAllNw = () => { const set = new Set(r.nw.map(e => e.w)); const l = wordsOf(NEW_DECK).filter(w => set.has(w.word)); l.forEach(w => { w.del = true; touch(w); }); save(); toast(`Đã bỏ ${l.length} từ khỏi Từ vựng mới`); route(); };
  ReadArticle.addAllNw = () => { let n = 0; for (const e of r.nw) if (!e.w.startsWith('-')) n += nwSave(e); save(); toast(n ? `Đã thêm ${n} từ vào Từ vựng mới` : 'Các từ này đã có trong từ vựng'); route(); };
  const outside = e => { if (!pop.hidden && !e.target.closest('#rpop') && !e.target.closest('.rw')) ReadArticle.closePop(); };
  document.addEventListener('click', outside);
  cleanup = () => { playing = false; speechSynthesis.cancel(); document.removeEventListener('click', outside); };
}

/* ---------- Thêm từ vào "Từ vựng mới" ---------- */
const NEW_DECK = 'dnew';
function newDeck() {
  if (!ST.decks[NEW_DECK] || ST.decks[NEW_DECK].del) { ST.decks[NEW_DECK] = touch({ id: NEW_DECK, name: 'Từ vựng mới', created: Date.now(), special: 1 }); }
  return ST.decks[NEW_DECK];
}
const ReadAdd = {
  open(d) {
    Modal.open(`<h3>Thêm vào "Từ vựng mới"</h3>
      <div class="field"><label>Từ (dạng từ điển)</label><input class="inp ko" id="ra_w" value="${esc(d.word)}"></div>
      <div class="field"><label>Nghĩa tiếng Việt</label><input class="inp" id="ra_vi" value="${esc(d.vi)}"></div>
      <div class="field"><label>Ví dụ (câu trong bài)</label><textarea class="inp ko" id="ra_ex" rows="2">${esc(d.ex.ko)}</textarea><input class="inp" id="ra_exvi" style="margin-top:6px" value="${esc(d.ex.vi)}" placeholder="Bản dịch"></div>
      <div class="small muted">Nghĩa Trung, Anh và cấp TOPIK sẽ tự điền nếu có mạng. Sau này chị gửi em danh sách để bổ sung thêm 2 ví dụ và từ ghép.</div>
      <div class="row" style="margin-top:12px"><button class="btn primary block grow" onclick="ReadAdd.save()">Lưu</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>`);
    // Ô thêm từ chỉ đóng khi bấm Lưu hoặc Huỷ
    const bg = $('.modal-bg'); if (bg) bg.dataset.sticky = '1';
  },
  async save() {
    const word = $('#ra_w').value.trim(); if (!word) return;
    const d = newDeck(); const ws = wordsOf(d.id);
    if (ws.some(w => w.word === word)) { toast('Từ này đã có trong Từ vựng mới'); Modal.close(); return; }
    const w = makeWord(d.id, { word, vi: $('#ra_vi').value.trim(), ex: [{ ko: $('#ra_ex').value.trim(), vi: $('#ra_exvi').value.trim() }].filter(e => e.ko) }, ws.length);
    ST.words[w.id] = w; touch(d); save(); Modal.close(); toast('Đã thêm “' + word + '” vào Từ vựng mới');
    try { const [zh, en] = await Promise.all([LANG !== 'ko' ? '' : translate(word, 'zh-CN').catch(() => ''), LANG === 'en' ? '' : translate(word, 'en').catch(() => '')]); w.zh = w.zh || zh; w.en = w.en || en; touch(w); save(); } catch (e) { }
  }
};

/* ---------- Thêm / sửa bài đọc (dán chữ) ---------- */
const ReadEdit = {
  open(id, lv) {
    const r = id ? ST.readings[id] : null;
    Modal.open(`<h3>${r ? 'Sửa bài đọc' : 'Thêm bài đọc'}</h3>
      <div class="field"><label>Tiêu đề</label><input class="inp ko" id="re_t" value="${esc(r ? r.title : '')}" placeholder="Ví dụ: 한국의 설날"></div>
      <div class="field"><label>Cấp TOPIK</label><select class="inp" id="re_lv">${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}" ${(r ? r.lv : lv || 3) === n ? 'selected' : ''}>TOPIK ${n} · ${TOPIK_LV_NAME[n]}</option>`).join('')}</select></div>
      <div class="field"><label>Link nguồn (không bắt buộc)</label><input class="inp" id="re_src" value="${esc(r ? r.src || '' : '')}" placeholder="https://…"></div>
      <div class="field"><label>Lấy chữ từ file PDF / txt, hoặc nhập file sách đọc (.json)</label>
        <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" onclick="$('#re_file').click()">📄 Chọn file PDF hoặc JSON</button><span id="re_fn" class="small muted grow"></span></div>
        <input type="file" id="re_file" accept=".pdf,.txt,.json,application/pdf,text/plain,application/json" hidden onchange="ReadPdf.pick(this.files[0])">
        <div id="re_pdf" class="pdfbox" hidden></div></div>
      <div class="field"><label>Nội dung bài (dán chữ copy trên web, hoặc chữ lấy từ file sẽ hiện ở đây để chị sửa)</label><textarea class="inp ko" id="re_x" rows="8">${esc(r ? r.text : '')}</textarea></div>
      <div class="small muted">Câu hỏi đọc hiểu: chị gửi bài cho em để em soạn, hoặc thêm sau.</div>
      <div class="row" style="margin-top:12px"><button class="btn primary block grow" onclick="ReadEdit.save('${id || ''}')">Lưu</button>${r ? `<button class="btn ghost block grow" style="color:#c35f5f" onclick="ReadEdit.del('${id}')">Xoá</button>` : ''}<button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>`);
  },
  save(id) {
    const title = $('#re_t').value.trim(), text = $('#re_x').value.trim(); if (!text) return toast('Chị dán nội dung bài vào nhé');
    ST.readings = ST.readings || {};
    const r = id ? ST.readings[id] : { id: uid('r'), created: Date.now(), qs: [] };
    Object.assign(r, { title: title || text.slice(0, 20), lv: +$('#re_lv').value, src: $('#re_src').value.trim(), text });
    ST.readings[r.id] = touch(r); save(); Modal.close();
    if (location.hash === '#/readart/' + r.id) route(); else go('readart/' + r.id);
  },
  del(id) { if (!confirm('Xoá bài đọc này?')) return; const r = ST.readings[id]; r.del = true; touch(r); save(); Modal.close(); go('read/' + r.lv); }
};

/* ---------- Lấy chữ từ file PDF (pdf.js, chỉ tải khi cần) ---------- */
const ReadPdf = {
  lib: null, doc: null, name: '',
  async load() {
    if (this.lib) return this.lib;
    const m = await import('./pdfjs/pdf.min.mjs');
    m.GlobalWorkerOptions.workerSrc = new URL('pdfjs/pdf.worker.min.mjs', location.href).href;
    return this.lib = m;
  },
  async pick(f) {
    if (!f) return;
    if (/\.json$/i.test(f.name)) { Modal.close(); return ZReadImp(f); }
    const box = $('#re_pdf'); this.name = f.name.replace(/\.(pdf|txt)$/i, '');
    $('#re_fn').textContent = f.name;
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') {
      $('#re_x').value = (await f.text()).trim(); this.fillTitle(); return;
    }
    box.hidden = false; box.innerHTML = 'Đang mở file…';
    try {
      const lib = await this.load();
      this.doc = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), cMapUrl: new URL('pdfjs/cmaps/', location.href).href, cMapPacked: true }).promise;
      const n = this.doc.numPages;
      box.innerHTML = `<div class="small">File có <b>${n}</b> trang. Chị chọn trang của bài đọc:</div>
        <div class="row" style="gap:8px;align-items:center;margin-top:6px;flex-wrap:wrap">Từ trang <input class="inp" id="re_p1" type="number" min="1" max="${n}" value="1" style="width:76px"> đến <input class="inp" id="re_p2" type="number" min="1" max="${n}" value="${Math.min(n, 3)}" style="width:76px">
        <button class="btn sm primary" onclick="ReadPdf.extract()">Lấy chữ</button></div><div id="re_pst" class="small muted" style="margin-top:6px"></div>`;
      if (n <= 3) this.extract();
    } catch (e) { console.error(e); box.innerHTML = `<span style="color:#c35f5f">Không mở được file PDF này${/password/i.test(e.name || e.message) ? ' (file có mật khẩu)' : ''}.</span>`; }
  },
  async extract() {
    const d = this.doc; if (!d) return;
    let a = Math.max(1, +$('#re_p1').value || 1), b = Math.min(d.numPages, +$('#re_p2').value || a); if (b < a) [a, b] = [b, a];
    if (b - a > 49) { b = a + 49; toast('Mỗi lần lấy tối đa 50 trang'); }
    const st = $('#re_pst'); const pages = [];
    for (let i = a; i <= b; i++) {
      st.textContent = `Đang lấy chữ trang ${i}/${b}…`;
      const tc = await (await d.getPage(i)).getTextContent();
      pages.push(this.toText(tc.items));
    }
    const text = this.tidy(pages.join('\n\n'));
    if (!RHANGUL.test(text) && text.replace(/\s/g, '').length < 20) {
      st.innerHTML = '<span style="color:#c35f5f">Các trang này không có chữ để lấy (có thể là ảnh scan). Chị gửi file cho em, em sẽ đọc và làm file nhập cho chị.</span>'; return;
    }
    $('#re_x').value = text; this.fillTitle();
    st.textContent = `Đã lấy chữ trang ${a}–${b}. Chị xem lại và xoá phần thừa (số trang, tiêu đề sách…) trong ô bên dưới nhé.`;
  },
  // Ghép các mảnh chữ thành dòng theo toạ độ
  toText(items) {
    const lines = []; let cur = null;
    for (const it of items) {
      if (!('str' in it)) continue;
      const y = Math.round(it.transform[5]), x = it.transform[4], h = Math.abs(it.transform[3]) || 10;
      if (!cur || Math.abs(cur.y - y) > h * 0.5) { cur = { y, h, parts: [], end: x }; lines.push(cur); }
      if (it.str) { const gap = x - cur.end; cur.parts.push((cur.parts.length && gap > h * 0.2 && !/\s$/.test(cur.parts[cur.parts.length - 1]) && !/^\s/.test(it.str) ? ' ' : '') + it.str); cur.end = x + (it.width || 0); }
      if (it.hasEOL) cur = null;
    }
    // dòng cách xa dòng trước → đoạn mới
    let out = '', prev = null;
    for (const l of lines) {
      const t = l.parts.join('').replace(/\s+/g, ' ').trim(); if (!t) continue;
      if (prev) out += (Math.abs(prev.y - l.y) > prev.h * 1.9 ? '\n\n' : '\n');
      out += t; prev = l;
    }
    return out;
  },
  tidy(t) {
    return t.split(/\n{2,}/).map(par => par.split('\n').filter(l => !/^[-–\s]*\d{1,4}[-–\s]*$/.test(l.trim())).reduce((acc, l) => {
      if (!acc) return l;
      return acc + ' ' + l;
    }, '')).filter(Boolean).join('\n\n').replace(/[ \t]+/g, ' ').trim();
  },
  fillTitle() { const t = $('#re_t'); if (!t || t.value.trim()) return; const first = ($('#re_x').value.split('\n')[0] || '').trim(); t.value = first && first.length <= 40 && !/[.!?。]$/.test(first) ? first : this.name; }
};

/* ---------- Luyện tập sau khi đọc ---------- */
function ReadPlay(id, kind) {
  const r = readById(id); if (!r) return go('read');
  const back = 'readart/' + id;
  let qs = [];
  if (kind === 'qa') {
    qs = (r.qs || []).map(q => ({ ...q, t: 'qa' }));
    if (!qs.length) { app().innerHTML = `${topBar('Đọc hiểu', back)}<div class="empty"><div class="big">📝</div>Bài này chưa có câu hỏi đọc hiểu.<br><span class="small">Chị gửi bài cho em, em sẽ soạn câu hỏi và gửi file để nhập vào.</span><br><button class="btn primary" style="margin-top:12px" onclick="go('readplay/${id}/cloze')">✏️ Làm bài điền từ</button></div>`; return; }
  } else {
    const sents = readSentences(r.text).flat();
    const toks = [...new Set(sents.flatMap(s => s.split(/\s+/).map(cleanTok)).filter(t => RHANGUL.test(t) && t.length >= 2))];
    const mineSet = new Set(allWords().map(w => w.word));
    const cand = shuffle(sents.filter(s => s.split(/\s+/).length >= 3));
    for (const s of cand) {
      const ts = s.split(/\s+/).map(cleanTok).filter(t => RHANGUL.test(t) && t.length >= 2);
      if (!ts.length) continue;
      const ans = ts.find(t => mineSet.has(guessBase(t))) || ts.sort((a, b) => b.length - a.length)[0];
      const others = shuffle(toks.filter(t => t !== ans && !ts.includes(t))).slice(0, 3);
      if (others.length < 2) continue;
      qs.push({ t: 'cloze', q: s.replace(ans, '_____'), full: s, o: shuffle([ans, ...others]), ans });
      if (qs.length >= Math.min(10, ST.settings.quizN || 10)) break;
    }
    if (!qs.length) { app().innerHTML = `${topBar('Điền từ', back)}<div class="empty">Bài quá ngắn để tạo bài điền từ.</div>`; return; }
  }
  let i = 0, score = 0;
  const render = () => {
    if (i >= qs.length) return finish();
    const q = qs[i];
    app().innerHTML = `${topBar(kind === 'qa' ? 'Đọc hiểu' : 'Điền từ vào câu', back, `<span class="muted">${i + 1}/${qs.length}</span>`)}
      <div class="progress"><i style="width:${i / qs.length * 100}%"></i></div>
      <div class="card qbox"><div class="qprompt s ko">${esc(q.q)}</div>
        <div class="opts">${q.o.map((o, k) => `<button class="opt ko" data-k="${k}" onclick="ReadPlay.pick(${k})">${esc(o)}</button>`).join('')}</div>
        <div id="fb" style="margin-top:12px"></div></div>
      ${kind === 'qa' ? `<details class="card small" style="margin-top:10px"><summary>Xem lại bài đọc</summary><div class="ko" style="margin-top:8px;line-height:1.8">${esc(r.text)}</div></details>` : ''}`;
    qnav(i, d => { if (i + d >= 0) { i += d; render(); } });
  };
  ReadPlay.pick = k => {
    if ($('.opt.ok,.opt.bad')) return;
    const q = qs[i]; const right = q.t === 'qa' ? q.a : q.o.indexOf(q.ans); const ok = k === right;
    if (!q.graded) { if (ok && !q.again) score++; if (!ok) requeue(qs, i); q.graded = true; }
    $$('.opt').forEach(b => { if (+b.dataset.k === right) b.classList.add('ok'); });
    if (!ok) $(`.opt[data-k="${k}"]`).classList.add('bad');
    $('#fb').innerHTML = `<div style="font-weight:700;color:${ok ? '#4d9a6c' : '#c35f5f'}">${ok ? '✓ Chính xác!' : '✗ Chưa đúng'}</div>
      ${q.t === 'cloze' ? `<div class="ko" style="margin-top:6px">${esc(q.full)} <button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(q.full)}">🔊</button></div>` : q.expl ? `<div class="small" style="margin-top:6px">${esc(q.expl)}</div>` : ''}
      <button class="btn primary block" style="margin-top:12px" id="nextq" onclick="ReadPlay.next()">Tiếp tục <span class="kbd">Enter</span></button>`;
    if (q.t === 'cloze') TTS.speak(q.full); else sayAnswer(q.o[right], q.q);
  };
  ReadPlay.next = () => { i++; render(); };
  const finish = () => {
    const total = qs.filter(x => !x.again).length;
    const pct = Math.round(score / total * 100);
    if (!qs.redo) { ST.rstat = ST.rstat || {}; const st = ST.rstat[id] || { best: 0, n: 0 }; st.n++; st.best = Math.max(st.best, pct); st.u = Date.now(); ST.rstat[id] = st; save(); }
    app().innerHTML = `${topBar('Kết quả', back)}<div class="card done-box"><div class="big">${pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div><h2>${score}/${total} câu đúng</h2>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" onclick="route()">Làm lại</button><button class="btn ghost" onclick="go('${back}')">Về bài đọc</button></div></div>`;
    redoBar(qs, () => { i = 0; score = 0; render(); });
  };
  render();
}

/* ---------- Chọn từ và tải xuống (Excel / CSV / txt) ---------- */
const Export = {
  HEAD: ['Từ vựng', 'Dạng chia', 'Nghĩa tiếng Việt', 'Nghĩa tiếng Trung', 'Nghĩa tiếng Anh', 'Ví dụ 1', 'Dịch 1', 'Ví dụ 2', 'Dịch 2', 'Ví dụ 3', 'Dịch 3', 'Từ ghép', 'TOPIK'],
  rows(ws) { return ws.map(w => { const e = i => w.ex[i] || { ko: '', vi: '' }; return [w.word, w.form, w.vi, w.zh, w.en, e(0).ko, e(0).vi, e(1).ko, e(1).vi, e(2).ko, e(2).vi, w.compounds, w.topik || '']; }); },
  csv(ws) { const q = v => { v = String(v ?? ''); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return '﻿' + [this.HEAD, ...this.rows(ws)].map(r => r.map(q).join(',')).join('\r\n'); },
  txt(ws) { return ws.map(w => [w.form ? `${w.word} (${w.form})` : w.word, [w.vi, w.zh, w.en].filter(Boolean).join(' -- '), ...w.ex.map(e => `${e.ko} – ${e.vi}`), w.compounds || '', w.topik || ''].join('\t')).join('\n'); },
  xlsx(ws, sheet, two) {   // two: chỉ 2 cột từ + nghĩa, là tên hai cột
    const x = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
    const col = n => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };
    const rows = (two ? [two, ...ws.map(w => [w.word, w.vi])] : [this.HEAD, ...this.rows(ws)]).map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => `<c r="${col(ci)}${ri + 1}" t="inlineStr"${ri === 0 ? ' s="1"' : ''}><is><t xml:space="preserve">${x(v)}</t></is></c>`).join('')}</row>`).join('');
    const files = {
      '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
      '_rels/.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      'xl/workbook.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${x((sheet || 'Từ vựng').slice(0, 31).replace(/[\\/?*\[\]:]/g, ' '))}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
      'xl/_rels/workbook.xml.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
      'xl/styles.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>',
      'xl/worksheets/sheet1.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="16" customWidth="1"/><col min="3" max="5" width="18" customWidth="1"/><col min="6" max="11" width="30" customWidth="1"/></cols><sheetData>${rows}</sheetData></worksheet>`
    };
    return this.zip(files);
  },
  zip(files) {
    const enc = new TextEncoder(), crcT = [];
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
    const crc = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = crcT[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    const parts = [], central = []; let off = 0;
    for (const [name, txt] of Object.entries(files)) {
      const nb = enc.encode(name), data = enc.encode(txt), c = crc(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint32(14, c, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(h.buffer), nb, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint32(16, c, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), nb);
      off += 30 + nb.length + data.length;
    }
    const csize = central.reduce((a, b) => a + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, Object.keys(files).length, true); end.setUint16(10, Object.keys(files).length, true);
    end.setUint32(12, csize, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  },
  save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); },
  // Xuất 3 cột cho thẻ "Từ vựng mới": từ · nghĩa Việt · câu ví dụ (tiếng đang học)
  run3(ws, fmt, name) {
    const base = (name || 'tu-vung').replace(/[\\/:*?"<>|]/g, ' ');
    const rows = ws.map(w => [w.word, w.vi, (w.ex[0] || {}).ko || '']);
    if (fmt === 'xlsx') { const H = this.HEAD, R = this.rows; this.HEAD = ['Từ ' + LC.name, 'Nghĩa tiếng Việt', 'Câu ví dụ ' + LC.name]; this.rows = () => rows; try { this.save(this.xlsx(ws, name), base + '.xlsx'); } finally { this.HEAD = H; this.rows = R; } }
    else this.save(new Blob([rows.map(r => r.map(v => String(v).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n')], { type: 'text/plain;charset=utf-8' }), base + '.txt');
    toast(`Đã tải xuống ${ws.length} từ`);
  },
  // Bộ từ của bài đọc: chỉ xuất từ + nghĩa (không xuất câu ví dụ lấy trong bài)
  fromRead: ws => ws.length > 0 && ws.every(w => String(w.deck).startsWith('dk')),
  run(ws, fmt, name) {
    if (!ws.length) return toast('Chị chọn ít nhất một từ nhé');
    if (this.fromRead(ws)) {
      // xuất để bổ sung ví dụ: bỏ những từ đã đủ nghĩa và 3 ví dụ có dịch
      ws = ws.filter(w => !(w.vi && (w.ex || []).filter(e => e.ko && e.vi).length >= 3));
      if (!ws.length) return toast('Các từ này đã đủ nghĩa và ví dụ, không cần xuất');
      const H = this.HEAD, R = this.rows, T = this.txt; this.HEAD = ['Từ vựng', 'Nghĩa tiếng Việt']; this.rows = l => l.map(w => [w.word, w.vi]);
      this.txt = l => l.map(w => [w.word, w.vi].map(v => String(v || '').replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
      try { this.write(ws, fmt, name); } finally { this.HEAD = H; this.rows = R; this.txt = T; }
      return;
    }
    this.write(ws, fmt, name);
  },
  write(ws, fmt, name) {
    const base = (name || 'tu-vung').replace(/[\\/:*?"<>|]/g, ' ');
    if (fmt === 'xlsx') this.save(this.xlsx(ws, name), base + '.xlsx');
    else if (fmt === 'csv') this.save(new Blob([this.csv(ws)], { type: 'text/csv;charset=utf-8' }), base + '.csv');
    else this.save(new Blob([this.txt(ws)], { type: 'text/plain;charset=utf-8' }), base + '.txt');
    toast(`Đã tải xuống ${ws.length} từ`);
  }
};

/* ---------- Tra từ trong câu ví dụ của thẻ từ vựng (giống trang Luyện đọc) ---------- */
// Câu ví dụ → HTML: mỗi từ tiếng Hàn là một .rw (rê chuột/chạm để tra), giữ phần tô màu từ đang học
function exLookHtml(ko, word) {
  if (LX) return LX.lookHtml(ko, word);
  const f = word ? findInSentence(ko, word) : null; const a = f ? f.i : -1, b = f ? f.i + f.len : -1;
  let pos = 0;
  return ko.split(/(\s+)/).map(t => {
    const s = pos; pos += t.length; if (!t || /\s/.test(t)) return t;
    const e = pos; let h;
    if (f && a < e && b > s) { const x = Math.max(a, s) - s, y = Math.min(b, e) - s; h = esc(t.slice(0, x)) + '<mark>' + esc(t.slice(x, y)) + '</mark>' + esc(t.slice(y)); }
    else h = esc(t);
    return RHANGUL.test(t) ? `<span class="rw">${h}</span>` : h;
  }).join('');
}
// Một khung nghĩa chung (gắn vào body, position fixed) cho mọi câu ví dụ có class .ex: trang thẻ từ, học flashcard, duyệt thẻ, xem chi tiết
// Dòng "Trong câu: 먹었어요": dạng đang đứng trong câu, khi khác dạng nguyên mẫu ở trên
const inSent = (tok, base, cls, ipa) => tok === base ? '' : `<div class="small muted insent" style="margin-top:4px">Trong câu: <b class="${cls}">${esc(tok)}</b>${ipa ? ` <span class="ipa">${esc(ipa)}</span>` : ''} <button class="say" style="width:26px;height:26px;font-size:12px" data-t="${esc(tok)}" onclick="event.stopPropagation();TTS.speak(this.dataset.t)">🔊</button> <span class="ism"></span></div>`;
async function inSentMean(pop, tok, base, m) {
  const el = pop.querySelector('.insent .ism'); if (!el || tok === base) return;
  const v = await trVi(tok).catch(() => ''); if (v && el.isConnected && fold(v) !== fold(m || '')) el.textContent = v;
}
// Từ đứng ngay sau từ đang chạm (cách nhau đúng một dấu cách)
const nextTok = el => { const s = el.nextSibling, n = el.nextElementSibling; return n && n.classList.contains('rw') && (s === n || s.nodeType === 3 && !s.data.trim()) ? n.textContent : ''; };
const WLook = {
  init() {
    if (this.pop) return;
    const pop = this.pop = document.createElement('div'); pop.id = 'wlpop'; pop.className = 'rpop wlpop'; pop.hidden = true;
    pop.addEventListener('click', e => e.stopPropagation()); document.body.appendChild(pop);
    const coarse = () => matchMedia('(hover: none)').matches;
    let hoverT = null;
    document.addEventListener('mouseover', e => {
      const w = e.target.closest && e.target.closest('[data-lk] .rw'); if (!w || coarse()) return;
      clearTimeout(hoverT); hoverT = setTimeout(() => this.show(w), 300);
    });
    document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('[data-lk] .rw')) clearTimeout(hoverT); });
    // Bấm/chạm vào từ → tra ngay; chặn lật thẻ và mở bản dịch
    document.addEventListener('click', e => {
      const w = e.target.closest && e.target.closest('[data-lk] .rw');
      if (w) { e.stopPropagation(); e.preventDefault(); clearTimeout(hoverT); window.stopRead && stopRead(); this.show(w); return; }
      if (pop.hidden || e.target.closest('#wlpop')) return;
      this.close();
      // Đang mở khung tra: cú bấm lên thẻ chỉ đóng khung, bấm lần nữa mới lật (nút trên thẻ vẫn chạy)
      if (e.target.closest('.fc,.gk') && !e.target.closest('button,a,input,textarea,select,summary')) { e.stopPropagation(); e.preventDefault(); }
    }, true);
    window.addEventListener('hashchange', () => this.close());
    window.addEventListener('scroll', () => { if (!pop.hidden && !pop.classList.contains('sheet')) this.close(); }, { passive: true });
  },
  place(el) {
    const pop = this.pop;
    if (matchMedia('(hover: none)').matches || innerWidth < 600) { pop.classList.add('sheet'); return; }
    pop.classList.remove('sheet');
    const r = el.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(innerWidth - 300, r.left - 20)) + 'px';
    const h = pop.offsetHeight || 150; pop.style.top = (r.top > h + 16 ? r.top - h - 8 : Math.max(8, Math.min(r.bottom + 8, innerHeight - h - 8))) + 'px';
  },
  async show(el) {
    if (el.dataset.xl) return XL.show(el);
    if (LANG === 'zh') return this.showZh(el);
    if (LANG === 'en') return this.showEn(el);
    if (LANG === 'ja') return this.showJa(el);
    const pop = this.pop; const tok = cleanTok(el.textContent); if (!tok) return;
    this.cur = el; $$('.rw.on').forEach(x => x.classList.remove('on')); el.classList.add('on');
    const exEl = el.closest('[data-lk]'); const sent = exEl && exEl.dataset.lk || ''; const sentVi = exEl && exEl.dataset.lv || '';
    const base = KoBase.base(tok, nextTok(el)); const mine = allWords().find(w => w.word === base || w.word === tok);
    pop.hidden = false;
    pop.innerHTML = `<div class="row" style="justify-content:space-between;align-items:center"><b class="ko" style="font-size:22px">${esc(base)}</b><span><button class="say" onclick="TTS.speak('${esc(base).replace(/'/g, '')}')">🔊</button> <button class="iconbtn" style="width:32px;height:32px" onclick="WLook.close()">✕</button></span></div>
      <div id="wlm">Đang tra…</div>
      ${inSent(tok, base, 'ko')}
      ${artBtn(base, mine, '<button class="btn sm primary block" style="margin-top:10px" onclick="WLook.add()">＋ Thêm vào Từ vựng mới</button>')}`;
    this.artWire(pop); GramFind.attach(pop, el, sentVi, () => this.place(el));
    this.place(el);
    const t0 = el; this._cur = { tok, base, sent, sentVi, mean: '' };
    const m = await trVi(base).catch(() => '');
    if (this.cur !== t0) return; const mm = $('#wlm'); if (mm) mm.textContent = m || '(không tra được, cần mạng)';
    this._cur.mean = m; inSentMean(pop, tok, base, m);
    if (!pop.classList.contains('sheet')) this.place(el);
  },
  // Bản tiếng Trung: pinyin, Hán Việt, cấp HSK, nghĩa CVDICT, từng chữ; Google dịch thêm
  async showZh(el) {
    const pop = this.pop; const tok = el.dataset.w || el.textContent.replace(/[^\u3400-\u9fff]/g, ''); if (!tok) return;
    this.cur = el; $$('.rw.on').forEach(x => x.classList.remove('on')); el.classList.add('on');
    const exEl = el.closest('[data-lk]'); const sent = exEl && exEl.dataset.lk || ''; const sentVi = exEl && exEl.dataset.lv || '';
    const t0 = el;
    if (!ZH.dict) { pop.hidden = false; pop.innerHTML = '<div class="muted">Đang tải từ điển…</div>'; this.place(el); await ZH.loadDict(); if (this.cur !== t0) return; }
    const I = ZH.info(tok); const mine = allWords().find(w => w.word === tok);
    const def = I.def.split(/;\s*/).slice(0, 3).join('; ');
    pop.hidden = false;
    pop.innerHTML = `<div class="wl-head"><div><b class="zhw">${esc(tok)}</b><span class="wl-py">${esc(I.py)}</span></div><span class="wl-btns"><button class="say" onclick="TTS.speak('${esc(tok)}')">🔊</button><button class="iconbtn" onclick="WLook.close()">✕</button></span></div>
      ${I.hv || I.hsk ? `<div class="wl-sub">${I.hv ? `<span class="hvline">${esc(I.hv)}</span>` : ''}${I.hsk ? `<span class="chip tp">${lvLabel(I.hsk)}</span>` : ''}</div>` : ''}
      ${def ? `<div style="margin-top:6px">${esc(def)}</div>` : ''}
      <div id="wlm" class="muted small" style="margin-top:4px">${def ? '' : 'Đang tra…'}</div>
      ${I.chars.length ? `<div class="small zhchars" style="margin-top:6px">${I.chars.map(c => `<div><b class="zhw">${esc(c.c)}</b> ${esc(c.py)}${c.hv ? ' · ' + esc(c.hv) : ''}${c.def ? ' — ' + esc(c.def.split(/;\s*/)[0].slice(0, 40)) : ''}</div>`).join('')}</div>` : ''}
      ${artBtn(tok, mine, '<button class="btn sm primary block" style="margin-top:10px" onclick="WLook.add()">＋ Thêm vào Từ vựng mới</button>')}`;
    this.artWire(pop);
    this._cur = { tok, base: tok, sent, sentVi, mean: def };
    this.place(el);
    const m = await trVi(tok).catch(() => '');
    if (this.cur !== t0) return; const mm = $('#wlm');
    if (mm) mm.textContent = def ? '' : m || '(không tra được, cần mạng)';
    if (!def && m) this._cur.mean = m;
    if (!pop.classList.contains('sheet')) this.place(el);
  },
  // Bản tiếng Nhật: cách đọc, romaji, JLPT, loại từ, từng chữ Kanji (Hán Việt), nghĩa Google
  async showJa(el) {
    const pop = this.pop; const cl = el.cloneNode(true); cl.querySelectorAll('rt').forEach(x => x.remove()); const surf = cl.textContent.trim();
    const tok = el.dataset.w || surf; if (!tok) return;
    this.cur = el; $$('.rw.on').forEach(x => x.classList.remove('on')); el.classList.add('on');
    const exEl = el.closest('[data-lk]'); const sent = exEl && exEl.dataset.lk || ''; const sentVi = exEl && exEl.dataset.lv || '';
    const t0 = el;
    if (!JA.dict) { pop.hidden = false; pop.innerHTML = '<div class="muted">Đang tải từ điển…</div>'; this.place(el); await JA.loadDict(); if (this.cur !== t0) return; }
    const own = el.dataset.vi || '';   // đáp án đã biết chắc từ nào: dùng cách đọc và nghĩa của đáp án
    const I = JA.info(tok, own && el.dataset.r); const mine = allWords().find(w => w.word === tok || (w.kana && w.kana === tok));
    pop.hidden = false;
    pop.innerHTML = `<div class="row" style="justify-content:space-between;align-items:center"><b class="jaw" style="font-size:26px">${esc(tok)}</b><span><button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(tok)}">🔊</button> <button class="iconbtn" style="width:32px;height:32px" onclick="WLook.close()">✕</button></span></div>
      <div style="font-size:16px">${I.kana ? `<span class="jaw">${esc(I.kana)}</span> · ` : ''}<span class="muted">${esc(I.ro)}</span>${I.lv ? ` <span class="chip tp">${lvLabel(I.lv)}</span>` : ''}</div>
      ${I.cls || I.hv ? `<div class="small muted" style="margin-top:2px">${esc(I.cls)}${I.cls && I.hv ? ' · ' : ''}${I.hv ? `<span class="hvline" style="display:inline">${esc(I.hv)}</span>` : ''}</div>` : ''}
      <div id="wlm" style="margin-top:6px">${own ? esc(own) : 'Đang tra…'}</div>
      ${I.def ? `<div class="small muted" style="margin-top:2px">EN: ${esc(I.def)}</div>` : ''}
      ${I.chars.length ? `<div class="small zhchars" style="margin-top:6px">${I.chars.map(c => `<div><b class="jaw">${esc(c.c)}</b> ${c.hv ? esc(c.hv.split(',')[0].toUpperCase()) : ''}${c.on ? ' · On: ' + esc(c.on.split(',').slice(0, 2).join('、')) : ''}${c.kun ? ' · Kun: ' + esc(c.kun.split(',').slice(0, 2).join('、')) : ''}</div>`).join('')}</div>` : ''}
      ${surf && surf !== tok ? `<div class="small muted" style="margin-top:4px">Trong câu: ${esc(surf)}</div>` : ''}
      ${artBtn(tok, mine, '<button class="btn sm primary block" style="margin-top:10px" onclick="WLook.add()">＋ Thêm vào Từ vựng mới</button>')}`;
    this.artWire(pop); GramFind.attach(pop, el, sentVi, () => this.place(el));
    this._cur = { tok, base: tok, sent, sentVi, mean: own };
    this.place(el);
    if (own) return;
    const m = await trVi(tok).catch(() => '');
    if (this.cur !== t0) return; const mm = $('#wlm'); if (mm) mm.textContent = m || (I.def ? '' : '(không tra được, cần mạng)');
    this._cur.mean = m || I.def;
    if (!pop.classList.contains('sheet')) this.place(el);
  },
  // Bản tiếng Anh: IPA Mỹ/Anh, CEFR, từ gốc, nghĩa Google
  async showEn(el) {
    const pop = this.pop; const tok = (el.dataset.w || el.textContent).trim(); if (!tok) return;
    this.cur = el; $$('.rw.on').forEach(x => x.classList.remove('on')); el.classList.add('on');
    const exEl = el.closest('[data-lk]'); const sent = exEl && exEl.dataset.lk || ''; const sentVi = exEl && exEl.dataset.lv || '';
    const t0 = el;
    if (!EN.ipaM) { pop.hidden = false; pop.innerHTML = '<div class="muted">Đang tải từ điển…</div>'; this.place(el); await EN.loadDict(); if (this.cur !== t0) return; }
    const base = EN.info(tok).base; const lw = tok.toLowerCase(); const I = EN.info(base); const head = base === lw ? tok : base;
    const mine = allWords().find(w => { const x = w.word.toLowerCase(); return x === lw || x === base; });
    const uk = !!ST.settings.ipaUk;
    pop.hidden = false;
    pop.innerHTML = `<div class="row" style="justify-content:space-between;align-items:center"><b style="font-size:24px">${esc(head)}</b><span><button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(head)}">🔊</button> <button class="iconbtn" style="width:32px;height:32px" onclick="WLook.close()">✕</button></span></div>
      <div class="small ipa" style="margin-top:2px">${I.ipa ? `<span class="${uk ? 'muted' : ''}">🇺🇸 ${esc(I.ipa)}</span>` : ''}${I.ipaUk && I.ipaUk !== I.ipa ? ` &nbsp;<span class="${uk ? '' : 'muted'}">🇬🇧 ${esc(I.ipaUk)}</span>` : ''}${I.lv ? ` <span class="chip tp">${lvLabel(I.lv)}</span>` : ''}</div>
      <div id="wlm" style="margin-top:6px">Đang tra…</div>
      ${inSent(lw, base, '', EN.info(tok).ipa)}
      ${artBtn(base, mine, '<button class="btn sm primary block" style="margin-top:10px" onclick="WLook.add()">＋ Thêm vào Từ vựng mới</button>')}`;
    this.artWire(pop);
    this._cur = { tok: lw, base, sent, sentVi, mean: '' };
    this.place(el);
    const m = await trVi(head).catch(() => '');
    if (this.cur !== t0) return; const mm = $('#wlm'); if (mm) mm.textContent = m || '(không tra được, cần mạng)';
    this._cur.mean = m; inSentMean(pop, lw, base, m);
    if (!pop.classList.contains('sheet')) this.place(el);
  },
  artWire(pop) {
    const b = pop.querySelector('[data-art]'); if (!b) return;
    b.onclick = async e => {
      e.stopPropagation(); const c = this._cur, id = artId(); if (!c || !id) return; this.close();
      artAdd(id, c.base, c.mean || (await trVi(c.base).catch(() => '')) || '');
    };
  },
  close() { if (!this.pop) return; this.pop.hidden = true; this.cur = null; $$('.rw.on').forEach(x => x.classList.remove('on')); },
  async add() {
    const c = this._cur; if (!c) return; this.close();
    const exvi = c.sentVi || (c.sent ? await trVi(c.sent).catch(() => '') : '');
    ReadAdd.open({ word: c.base, vi: c.mean || '', ex: { ko: c.sent, vi: exvi }, src: '' });
  }
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => WLook.init()); else WLook.init();

/* ---------- Nút loa của từng câu (chỉ đọc khi bấm loa) ---------- */
function rsay(i) {
  const s = document.querySelector(`#rbody .rsent[data-i="${i}"]`); if (!s || s.nextElementSibling?.classList.contains('rsay')) return;
  const c = s.cloneNode(true); c.querySelectorAll('rt').forEach(x => x.remove());
  s.insertAdjacentHTML('afterend', `<button class="say exsay rsay" title="Đọc câu này" data-t="${esc(s.dataset.lk || c.textContent)}" onclick="event.stopPropagation();TTS.speak(this.dataset.t)">🔊</button>`);
}
function rsayOff(box) { const b = document.querySelector(`#rbody .rsent[data-i="${box.id.slice(3)}"] + .rsay`); if (b) b.remove(); }

/* ---------- Trang đọc: đóng bản dịch, ngừng đọc ---------- */
(() => {
  const stopRead = () => {
    const b = document.querySelector('#zrplay,#rplay');
    if (b && b.textContent.includes('Dừng')) b.click(); else if ('speechSynthesis' in window) speechSynthesis.cancel();
    $$('.rsent.play').forEach(x => x.classList.remove('play'));
  };
  const close = box => { box.style.display = 'none'; box.classList.add('hid'); rsayOff(box); };
  window.stopRead = () => stopRead();
  document.addEventListener('click', e => {
    if (!e.target.closest) return;
    // Bản dịch: chạm lần 1 hiện rõ, chạm lần nữa thì đóng
    const box = e.target.closest('.rtr');
    if (box) { e.stopPropagation(); if (box.classList.contains('hid')) box.classList.remove('hid'); else close(box); return; }
    // Chạm lại câu đang mở bản dịch: đóng và ngừng đọc
    const s = e.target.closest('.rsent'); if (!s || e.target.closest('.rw')) return;
    const tr = document.getElementById('rtr' + s.dataset.i);
    if (tr && tr.style.display === 'block') { e.stopPropagation(); close(tr); stopRead(); }
  }, true);
  // Nút nổi "Dừng đọc", chỉ hiện khi đang phát ở trang đọc
  const btn = document.createElement('button'); btn.id = 'ttsstop'; btn.className = 'btn'; btn.textContent = '⏹ Dừng đọc'; btn.hidden = true;
  btn.onclick = e => { e.stopPropagation(); stopRead(); btn.hidden = true; };
  document.body.appendChild(btn);
  if ('speechSynthesis' in window) setInterval(() => { btn.hidden = !((speechSynthesis.speaking || speechSynthesis.pending) && document.querySelector('.rsent')); }, 300);
})();

/* ---------- Hiện / ẩn bản dịch cả bài ---------- */
const trBoxes = () => [...document.querySelectorAll('#rbody .rtr')];
const trShown = x => x.style.display === 'block' && !x.classList.contains('hid') && !!x.textContent;
function trSync() { const b = document.querySelector('#trall'); if (b) b.textContent = trBoxes().length && trBoxes().every(trShown) ? 'Ẩn dịch' : 'Dịch cả bài'; }
let trRun = 0;
async function trAll() {
  const run = ++trRun, b = $('#trall'), boxes = trBoxes();
  if (b.textContent === 'Ẩn dịch') { boxes.forEach(x => { x.style.display = 'none'; x.classList.add('hid'); rsayOff(x); }); b.textContent = 'Dịch cả bài'; return; }
  b.textContent = 'Ẩn dịch';
  const id = artId(), tv = (id && readById(id).tv) || [];
  const todo = boxes.map(box => {
    const i = +box.id.slice(3), s = document.querySelector(`#rbody .rsent[data-i="${i}"]`);
    box.style.display = 'block'; box.classList.remove('hid'); rsay(i);
    if (box.textContent && box.textContent !== 'Đang dịch…') return null;
    box.textContent = tv[i] || 'Đang dịch…';
    if (tv[i] || !s) return null;
    const c = s.cloneNode(true); c.querySelectorAll('rt').forEach(x => x.remove());
    return { box, text: s.dataset.lk || c.textContent };
  }).filter(Boolean);
  // Dịch lần lượt từng câu; bấm "Ẩn dịch" hoặc rời trang thì dừng
  for (const { box, text } of todo) {
    if (run !== trRun || !box.isConnected) break;
    box.textContent = await trVi(text).catch(() => '(cần mạng để dịch)') || '(cần mạng để dịch)';
  }
  if (run !== trRun) todo.forEach(({ box }) => { if (box.textContent === 'Đang dịch…') box.textContent = ''; });
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#rbody')) setTimeout(trSync, 50); });
