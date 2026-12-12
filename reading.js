/* ===== Luyện đọc: TOPIK 1–6 → danh sách bài → bài đọc (tra từ, nghe, dịch câu) → luyện tập ===== */
'use strict';
/* Bài MẪU (Claude tự viết) để xem cách hiển thị; tự ẩn khi chị thêm bài thật */
const READ_SEED = [
  { id: 'rs1', lv: 2, title: '주말 아침', src: '', sample: true,
    text: '저는 주말 아침에 보통 늦게 일어나요. 일어나서 창문을 열고 커피를 마셔요. 날씨가 좋으면 동네 공원에 가서 산책을 해요. 공원에는 강아지와 함께 산책하는 사람들이 많아요. 산책을 하고 나서 빵집에서 따뜻한 빵을 사요. 집에 돌아와서 가족과 함께 아침을 먹어요. 저는 이런 조용한 주말 아침을 정말 좋아해요.',
    qs: [
      { q: '이 사람은 주말 아침에 일어나서 먼저 무엇을 해요?', o: ['커피를 마셔요', '빵을 사요', '운동을 해요', '청소를 해요'], a: 0, expl: '“일어나서 창문을 열고 커피를 마셔요.”' },
      { q: '날씨가 좋으면 어디에 가요?', o: ['빵집', '공원', '회사', '시장'], a: 1, expl: '“날씨가 좋으면 동네 공원에 가서 산책을 해요.”' },
      { q: '이 글의 내용과 같은 것을 고르세요.', o: ['이 사람은 주말에 일찍 일어나요.', '공원에는 사람이 별로 없어요.', '이 사람은 가족과 함께 아침을 먹어요.', '이 사람은 주말 아침을 싫어해요.'], a: 2, expl: '“집에 돌아와서 가족과 함께 아침을 먹어요.”' }
    ] },
  { id: 'rs2', lv: 3, title: '혼자 하는 여행', src: '', sample: true,
    text: '요즘 혼자 여행을 떠나는 사람들이 늘고 있습니다. 혼자 여행을 하면 다른 사람의 일정에 맞출 필요가 없기 때문에 하고 싶은 일을 마음대로 할 수 있습니다. 또한 새로운 사람을 만나기도 쉽고 자신에 대해 생각할 시간도 많아집니다. 하지만 혼자 여행을 할 때는 안전에 더 신경을 써야 합니다. 숙소는 미리 예약하고 가족이나 친구에게 여행 일정을 알려 주는 것이 좋습니다. 준비만 잘하면 혼자 하는 여행은 잊지 못할 경험이 될 것입니다.',
    qs: [
      { q: '혼자 여행하는 것의 좋은 점이 아닌 것은?', o: ['하고 싶은 일을 마음대로 할 수 있다', '새로운 사람을 만나기 쉽다', '여행 비용이 항상 싸다', '자신에 대해 생각할 시간이 많다'], a: 2, expl: 'Bài không nói đi một mình thì luôn rẻ hơn.' },
      { q: '혼자 여행할 때 주의할 점은 무엇입니까?', o: ['짐을 많이 가져간다', '안전에 더 신경을 쓴다', '숙소를 현지에서 찾는다', '일정을 비밀로 한다'], a: 1, expl: '“혼자 여행을 할 때는 안전에 더 신경을 써야 합니다.”' },
      { q: '이 글의 중심 생각으로 알맞은 것은?', o: ['혼자 하는 여행은 위험하니까 하지 말아야 한다', '준비를 잘하면 혼자 하는 여행은 좋은 경험이 된다', '여행은 친구와 함께 가야 재미있다', '숙소 예약은 필요 없다'], a: 1, expl: 'Câu cuối: “준비만 잘하면 … 잊지 못할 경험이 될 것입니다.”' }
    ] }
];

function readList() {
  const mine = Object.values(ST.readings || {}).filter(r => !r.del);
  return (mine.length ? mine : READ_SEED).slice().sort((a, b) => a.lv - b.lv || (a.created || 0) - (b.created || 0));
}
function readById(id) { return (ST.readings || {})[id] || READ_SEED.find(r => r.id === id); }
function readSentences(text) {
  return String(text).replace(/\r/g, '').split(/\n+/).map(p => p.trim()).filter(Boolean)
    .map(p => p.match(/[^.!?。…]+[.!?。…]*["”’)]*\s*/g) || [p]).map(ss => ss.map(s => s.trim()).filter(Boolean));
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
  const all = readList(); const sample = all.some(r => r.sample);
  if (!lv) {
    app().innerHTML = `${topBar('Luyện đọc', '', `<button class="iconbtn" onclick="ReadEdit.open()" title="Thêm bài đọc">＋</button>`)}
      ${sample ? `<div class="card small" style="margin-bottom:12px;background:var(--amberbg)">Đây là <b>${all.length} bài mẫu</b> để chị xem cách hiển thị. Khi chị thêm bài đọc của mình (nút ＋), bài mẫu tự ẩn.</div>` : ''}
      <div class="sq-grid">${[1, 2, 3, 4, 5, 6].map(n => { const k = all.filter(r => r.lv === n).length; return `<button class="gsq lv${n}" onclick="go('read/${n}')"><span class="gt" style="font-size:26px">TOPIK ${n}</span><span class="m">${TOPIK_LV_NAME[n]}</span><span class="chip tp">${k} bài</span></button>`; }).join('')}</div>
      <div class="center" style="margin-top:16px"><button class="btn ghost sm" onclick="ReadEdit.open()">＋ Thêm bài đọc</button></div>`;
    return;
  }
  lv = +lv; const list = all.filter(r => r.lv === lv);
  app().innerHTML = `${topBar('TOPIK ' + lv + ' · Luyện đọc', 'read', `<button class="iconbtn" onclick="ReadEdit.open(null, ${lv})" title="Thêm bài đọc">＋</button>`)}
    ${list.length ? `<div class="rlist">${list.map(r => { const st = (ST.rstat || {})[r.id]; return `<button class="rcard" onclick="go('readart/${r.id}')">
      <b class="ko">${esc(r.title)}</b><span class="muted small">${readSentences(r.text).flat().length} câu${r.qs && r.qs.length ? ` · ${r.qs.length} câu hỏi` : ''}${r.sample ? ' · mẫu' : ''}</span>
      <span class="ko rprev">${esc(r.text.slice(0, 80))}…</span>${st ? `<span class="chip done">Đã luyện ${st.best}%</span>` : ''}</button>`; }).join('')}</div>`
      : `<div class="empty"><div class="big">📖</div>Chưa có bài đọc TOPIK ${lv}.<br><button class="btn primary" style="margin-top:12px" onclick="ReadEdit.open(null, ${lv})">＋ Thêm bài đọc</button></div>`}`;
}

/* ---------- Trang bài đọc ---------- */
let readOpt = { look: true, space: false };
function ReadArticle(id) {
  const r = readById(id); if (!r) return go('read');
  const P = readSentences(r.text); let si = 0;
  const html = P.map(ss => `<p>${ss.map(s => { const k = si++; return `<span class="rsent" data-i="${k}">${s.split(/(\s+)/).map(t => /\s/.test(t) || !t ? t : RHANGUL.test(t) ? `<span class="rw">${esc(t)}</span>` : esc(t)).join('')}</span><span class="rtr hid" id="rtr${k}" onclick="this.classList.toggle('hid')"></span> `; }).join('')}</p>`).join('');
  const sents = P.flat();
  app().innerHTML = `${topBar('TOPIK ' + r.lv, 'read/' + r.lv, `${r.sample ? '' : `<button class="iconbtn" onclick="ReadEdit.open('${r.id}')" title="Sửa bài">✎</button>`}`)}
    <div class="rtool">
      <button class="btn sm" id="rplay" onclick="ReadArticle.playAll()">🔊 Nghe cả bài</button>
      <button class="pill ${readOpt.look ? 'on' : ''}" onclick="readOpt.look=!readOpt.look;this.classList.toggle('on');$('#rbody').classList.toggle('look',readOpt.look)">🔍 Tra từ</button>
      <button class="pill ${readOpt.space ? 'on' : ''}" onclick="readOpt.space=!readOpt.space;this.classList.toggle('on');$('#rbody').classList.toggle('spaced',readOpt.space)">↔ Khoảng cách</button>
    </div>
    <div class="card rart">
      <h2 class="ko center" style="margin:4px 0 2px">${esc(r.title)}</h2>
      ${r.src ? `<div class="center small"><a href="${esc(r.src)}" target="_blank" rel="noopener noreferrer" class="muted">Nguồn</a></div>` : ''}
      <div id="rbody" class="rbody ko ${readOpt.look ? 'look' : ''} ${readOpt.space ? 'spaced' : ''}">${html}</div>
      <div class="small muted center" style="margin-top:10px">Bấm vào một câu để nghe và xem bản dịch (bản dịch che mờ, chạm để hiện)${readOpt.look ? ' · rê chuột hoặc chạm vào từ để tra nghĩa' : ''}</div>
    </div>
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
    const base = guessBase(tok); const sent = sents[sentIdx] || '';
    const mine = allWords().find(w => w.word === base);
    pop.hidden = false;
    pop.innerHTML = `<div class="row" style="justify-content:space-between;align-items:center"><b class="ko" style="font-size:22px">${esc(tok)}</b><span><button class="say" onclick="TTS.speak('${esc(tok).replace(/'/g, '')}')">🔊</button> <button class="iconbtn" style="width:32px;height:32px" onclick="ReadArticle.closePop()">✕</button></span></div>
      <div id="rpm" class="muted">Đang tra…</div>
      ${base !== tok ? `<div class="small" style="margin-top:6px">Từ gốc (đoán): <b class="ko">${esc(base)}</b> <span id="rpb" class="muted"></span></div>` : ''}
      ${mine ? `<div class="small" style="margin-top:6px;color:#3f8a55">✓ Đã có trong từ vựng: ${esc(mine.vi)}</div>` : `<button class="btn sm primary block" style="margin-top:10px" onclick="ReadArticle.add()">＋ Thêm vào Từ vựng mới</button>`}`;
    place(el);
    const t0 = el;
    const m = await trVi(tok).catch(() => '(không tra được, cần mạng)');
    if (curTok !== t0) return; $('#rpm') && ($('#rpm').textContent = m);
    if (base !== tok) { const mb = await trVi(base).catch(() => ''); if (curTok === t0 && $('#rpb')) $('#rpb').textContent = mb ? '— ' + mb : ''; }
    ReadArticle._cur = { tok, base, sent, mean: base !== tok ? (RCACHE[base] || m) : m };
  };
  const place = el => {
    if (coarse || innerWidth < 600) { pop.classList.add('sheet'); return; }
    pop.classList.remove('sheet');
    const b = el.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(innerWidth - 300, b.left + scrollX - 20)) + 'px';
    pop.style.top = (b.bottom + scrollY + 8) + 'px';
  };
  body.addEventListener('mouseover', e => {
    const w = e.target.closest('.rw'); if (!w || !readOpt.look || coarse) return;
    clearTimeout(hoverT); hoverT = setTimeout(() => showPop(w, +w.closest('.rsent').dataset.i), 250);
  });
  body.addEventListener('mouseout', e => { if (e.target.closest('.rw')) clearTimeout(hoverT); });
  body.addEventListener('click', e => {
    const w = e.target.closest('.rw'); const s = e.target.closest('.rsent');
    if (w && readOpt.look && coarse) { showPop(w, +s.dataset.i); return; }
    if (s) ReadArticle.sent(+s.dataset.i);
  });
  ReadArticle.closePop = () => { pop.hidden = true; curTok = null; $$('.rw.on').forEach(x => x.classList.remove('on')); };
  ReadArticle.sent = async i => {
    $$('.rsent.play').forEach(x => x.classList.remove('play'));
    const el = $(`.rsent[data-i="${i}"]`); el && el.classList.add('play');
    TTS.speak(sents[i]);
    const tr = $('#rtr' + i); if (!tr) return;
    tr.style.display = 'block';
    if (!tr.textContent) tr.textContent = await trVi(sents[i]).catch(() => '(không dịch được, cần mạng)');
  };
  let playing = false;
  ReadArticle.playAll = () => {
    if (playing) { playing = false; speechSynthesis.cancel(); $('#rplay').textContent = '🔊 Nghe cả bài'; $$('.rsent.play').forEach(x => x.classList.remove('play')); return; }
    playing = true; $('#rplay').textContent = '⏹ Dừng';
    let i = 0;
    const next = () => {
      if (!playing || i >= sents.length) { playing = false; const b = $('#rplay'); if (b) b.textContent = '🔊 Nghe cả bài'; $$('.rsent.play').forEach(x => x.classList.remove('play')); return; }
      $$('.rsent.play').forEach(x => x.classList.remove('play')); const el = $(`.rsent[data-i="${i}"]`); el && el.classList.add('play');
      const u = new SpeechSynthesisUtterance(sents[i].replace(/[“”"]/g, '')); u.lang = 'ko-KR'; const v = TTS.pick(); if (v) try { u.voice = v; } catch (e) { }
      u.rate = ST.settings.rate; u.onend = () => { i++; next(); }; u.onerror = () => { i++; next(); };
      speechSynthesis.speak(u);
    };
    speechSynthesis.cancel(); next();
  };
  ReadArticle.add = async () => {
    const c = ReadArticle._cur; if (!c) return; ReadArticle.closePop();
    const exvi = await trVi(c.sent).catch(() => '');
    ReadAdd.open({ word: c.base, vi: c.mean || '', ex: { ko: c.sent, vi: exvi }, src: r.title });
  };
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
  },
  async save() {
    const word = $('#ra_w').value.trim(); if (!word) return;
    const d = newDeck(); const ws = wordsOf(d.id);
    if (ws.some(w => w.word === word)) { toast('Từ này đã có trong Từ vựng mới'); Modal.close(); return; }
    const w = makeWord(d.id, { word, vi: $('#ra_vi').value.trim(), ex: [{ ko: $('#ra_ex').value.trim(), vi: $('#ra_exvi').value.trim() }].filter(e => e.ko) }, ws.length);
    ST.words[w.id] = w; touch(d); save(); Modal.close(); toast('Đã thêm “' + word + '” vào Từ vựng mới');
    try { const [zh, en] = await Promise.all([translate(word, 'zh-CN').catch(() => ''), translate(word, 'en').catch(() => '')]); w.zh = w.zh || zh; w.en = w.en || en; touch(w); save(); } catch (e) { }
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
      <div class="field"><label>Lấy chữ từ file PDF (hoặc txt)</label>
        <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" onclick="$('#re_file').click()">📄 Chọn file PDF</button><span id="re_fn" class="small muted grow"></span></div>
        <input type="file" id="re_file" accept=".pdf,.txt,application/pdf,text/plain" hidden onchange="ReadPdf.pick(this.files[0])">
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
  };
  ReadPlay.pick = k => {
    if ($('.opt.ok,.opt.bad')) return;
    const q = qs[i]; const right = q.t === 'qa' ? q.a : q.o.indexOf(q.ans); const ok = k === right;
    if (ok) score++;
    $$('.opt').forEach(b => { if (+b.dataset.k === right) b.classList.add('ok'); });
    if (!ok) $(`.opt[data-k="${k}"]`).classList.add('bad');
    $('#fb').innerHTML = `<div style="font-weight:700;color:${ok ? '#4d9a6c' : '#c35f5f'}">${ok ? '✓ Chính xác!' : '✗ Chưa đúng'}</div>
      ${q.t === 'cloze' ? `<div class="ko" style="margin-top:6px">${esc(q.full)} <button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(q.full)}">🔊</button></div>` : q.expl ? `<div class="small" style="margin-top:6px">${esc(q.expl)}</div>` : ''}
      <button class="btn primary block" style="margin-top:12px" id="nextq" onclick="ReadPlay.next()">Tiếp tục</button>`;
    if (q.t === 'cloze') TTS.speak(q.full);
  };
  ReadPlay.next = () => { i++; render(); };
  const finish = () => {
    const pct = Math.round(score / qs.length * 100);
    ST.rstat = ST.rstat || {}; const st = ST.rstat[id] || { best: 0, n: 0 }; st.n++; st.best = Math.max(st.best, pct); st.u = Date.now(); ST.rstat[id] = st; save();
    app().innerHTML = `${topBar('Kết quả', back)}<div class="card done-box"><div class="big">${pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div><h2>${score}/${qs.length} câu đúng</h2>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" onclick="route()">Làm lại</button><button class="btn ghost" onclick="go('${back}')">Về bài đọc</button></div></div>`;
  };
  render();
}

/* ---------- Chọn từ và tải xuống (Excel / CSV / txt) ---------- */
const Export = {
  HEAD: ['Từ vựng', 'Dạng chia', 'Nghĩa tiếng Việt', 'Nghĩa tiếng Trung', 'Nghĩa tiếng Anh', 'Ví dụ 1', 'Dịch 1', 'Ví dụ 2', 'Dịch 2', 'Ví dụ 3', 'Dịch 3', 'Từ ghép', 'TOPIK'],
  rows(ws) { return ws.map(w => { const e = i => w.ex[i] || { ko: '', vi: '' }; return [w.word, w.form, w.vi, w.zh, w.en, e(0).ko, e(0).vi, e(1).ko, e(1).vi, e(2).ko, e(2).vi, w.compounds, w.topik || '']; }); },
  csv(ws) { const q = v => { v = String(v ?? ''); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return '﻿' + [this.HEAD, ...this.rows(ws)].map(r => r.map(q).join(',')).join('\r\n'); },
  txt(ws) { return ws.map(w => [w.form ? `${w.word} (${w.form})` : w.word, [w.vi, w.zh, w.en].filter(Boolean).join(' -- '), ...w.ex.map(e => `${e.ko} – ${e.vi}`), w.compounds || '', w.topik || ''].join('\t')).join('\n'); },
  xlsx(ws, sheet) {
    const x = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
    const col = n => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };
    const rows = [this.HEAD, ...this.rows(ws)].map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => `<c r="${col(ci)}${ri + 1}" t="inlineStr"${ri === 0 ? ' s="1"' : ''}><is><t xml:space="preserve">${x(v)}</t></is></c>`).join('')}</row>`).join('');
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
  run(ws, fmt, name) {
    if (!ws.length) return toast('Chị chọn ít nhất một từ nhé');
    const base = (name || 'tu-vung').replace(/[\\/:*?"<>|]/g, ' ');
    if (fmt === 'xlsx') this.save(this.xlsx(ws, name), base + '.xlsx');
    else if (fmt === 'csv') this.save(new Blob([this.csv(ws)], { type: 'text/csv;charset=utf-8' }), base + '.csv');
    else this.save(new Blob([this.txt(ws)], { type: 'text/plain;charset=utf-8' }), base + '.txt');
    toast(`Đã tải xuống ${ws.length} từ`);
  }
};
