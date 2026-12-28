/* ===== Tài liệu tiếng Hàn nhập từ file (ngữ pháp, luyện dịch, trắc nghiệm, từ tham khảo) và các trang đi kèm.
   Nội dung sách KHÔNG nằm trong mã nguồn: chị nhập file .json một lần, lưu ở ST và đồng bộ theo tài khoản. ===== */
'use strict';
const KoPack = {
  pick() { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = () => f.files[0] && this.read(f.files[0]); f.click(); },
  async read(file) {
    try { this.load(JSON.parse(await file.text())); }
    catch (e) { console.warn(e); toast('File không đọc được: ' + e.message, 4000); }
  },
  load(d) {
    if (d.type === 'tuvung-dich' && Array.isArray(d.sets)) d = { sets: d.sets };
    else if (d.type !== 'tuvung-ko-pack') throw new Error('Không đúng định dạng');
    const u = Date.now(), msg = [];
    const put = (obj, list) => { for (const x of list) obj[x.id] = { ...x, u }; };
    if (d.grammar?.length) { put(ST.grammar = ST.grammar || {}, d.grammar); msg.push(d.grammar.length + ' ngữ pháp'); }
    if (d.sets?.length) { ST.trans = ST.trans || { sets: {} }; put(ST.trans.sets, d.sets); msg.push(d.sets.reduce((a, s) => a + s.items.length, 0) + ' câu dịch'); }
    if (d.quiz?.length) { put(ST.quiz = ST.quiz || {}, d.quiz); msg.push(d.quiz.reduce((a, s) => a + s.items.length, 0) + ' câu trắc nghiệm'); }
    if (d.refv?.length) { put(ST.refv = ST.refv || {}, d.refv); msg.push(d.refv.reduce((a, s) => a + s.words.length, 0) + ' từ tham khảo'); }
    save(); toast('Đã nhập ' + msg.join(', '), 5000); route();
  }
};
const quizSets = () => Object.values(ST.quiz || {}).filter(s => !s.del).sort((a, b) => a.idx - b.idx);
const refGroups = () => Object.values(ST.refv || {}).filter(s => !s.del).sort((a, b) => a.idx - b.idx);
const importBtn = () => `<button class="iconbtn" onclick="KoPack.pick()" title="Nhập file tài liệu">＋</button>`;
const noData = () => `<div class="card empty2"><b>Chưa có dữ liệu</b><p>Bấm ＋ ở góc trên để nhập file tài liệu.</p></div>`;

/* ---------- Trắc nghiệm từ vựng TOPIK II ---------- */
function QuizHome() {
  const sets = quizSets();
  app().innerHTML = `${topBar('Trắc nghiệm TOPIK II', 'practice', importBtn())}
    ${sets.length ? `<div class="sq-grid">${sets.map(s => { const st = trStat('qz:' + s.id);
      return `<button class="gsq lv${st.best >= 80 ? 1 : 3}" onclick="go('qplay/${s.id}')"><span class="gt">${esc(s.title)}</span><span class="m">${s.items.length} câu</span><span class="chip tp">${st.n ? 'tốt nhất ' + st.best + '%' : 'chưa làm'}</span></button>`; }).join('')}</div>` : noData()}`;
}
function QuizPlay(id) {
  const s = (ST.quiz || {})[id]; if (!s) return go('quiz');
  const PK = 'tv-qz-' + id;
  let order = s.items.slice(), i = 0, wrong = [], done = false, redo = false; const since = Date.now();
  try {
    const p = JSON.parse(localStorage.getItem(PK));
    if (p && p.i > 0) {
      const list = p.order ? p.order.map(([n, again, graded], k) => { const q = s.items.find(x => x.n === n); return q && { ...q, again: again || 0, graded: graded === undefined ? k < p.i : !!graded }; }).filter(Boolean) : order.map((q, k) => ({ ...q, graded: k < p.i }));
      if (p.i < list.length) { order = list; i = p.i; wrong = s.items.filter(q => p.wrong.includes(q.n)); }
    }
  } catch (e) { }
  const keep = () => { if (!redo) localStorage.setItem(PK, JSON.stringify({ i, wrong: wrong.map(q => q.n), order: order.map(q => [q.n, q.again ? 1 : 0, q.graded ? 1 : 0]) })); };
  const render = () => {
    if (i >= order.length) return finish();
    const q = order[i]; done = false;
    app().innerHTML = `${topBar(esc(s.title), 'quiz', `<span class="muted">${i + 1}/${order.length}</span>`)}
      <div class="progress"><i style="width:${i / order.length * 100}%"></i></div>
      <div class="card qbox">
        <div class="small muted">Câu ${q.n}</div>
        <div class="qprompt s ko">${esc(q.q)}</div>
        <div class="opts">${q.o.map((o, k) => `<button class="opt ko" onclick="QuizPlay.pick(${k})">${k + 1}. ${esc(o)}</button>`).join('')}</div>
        <div id="qfb" style="margin-top:12px"></div></div>
      <div class="center" style="margin-top:12px">${i ? `<button class="btn ghost sm" onclick="QuizPlay.restart()">↺ Làm lại từ đầu</button>` : ''}</div>`;
    qnav(i, d => { if (i + d >= 0) { i += d; keep(); render(); } });
  };
  QuizPlay.pick = k => {
    if (done) return; done = true; const q = order[i]; const b = $$('.opt'); const ok = k === q.a;
    b[q.a].classList.add('ok'); if (!ok) b[k].classList.add('bad');
    if (!q.graded && !q.again) { const w = allWords().find(x => x.word === q.o[q.a]); if (w) ok ? markRight(w, since) : remind(w); }
    if (!q.graded) { if (!ok) { if (!q.again) wrong.push(q); requeue(order, i); } q.graded = true; keep(); }
    TTS.speak(q.q.replace(/\(\s*\)/, q.o[q.a]).replace(/을\/를|이\/가|은\/는|\(.?\)/g, ''));
    $('#qfb').innerHTML = `<button class="btn primary block" id="qnext" onclick="QuizPlay.next()">Tiếp tục <span class="kbd">Enter</span></button>`;
  };
  QuizPlay.next = () => { i++; keep(); render(); };
  QuizPlay.restart = () => { localStorage.removeItem(PK); order = order.filter(q => !q.again); order.forEach(q => { q.queued = false; q.graded = false; }); i = 0; wrong = []; render(); };
  const finish = () => {
    const total = order.filter(x => !x.again).length;
    const good = Math.max(0, order.filter(x => !x.again && x.graded).length - wrong.length);
    const pct = Math.round(good / total * 100);
    if (!redo) { ST.tstat = ST.tstat || {}; const st = trStat('qz:' + id); st.n++; st.best = Math.max(st.best, pct); st.u = Date.now(); ST.tstat['qz:' + id] = st; save(); localStorage.removeItem(PK); }
    const bad = wrong;
    app().innerHTML = `${topBar('Kết quả', 'quiz')}<div class="card done-box"><div class="big">${pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div><h2>${good}/${total} câu đúng</h2>
      <div class="row" style="justify-content:center;margin-top:14px;gap:8px">${bad.length ? `<button class="btn primary" onclick="QuizPlay.redo()">Ôn tập các câu sai (${bad.length})</button>` : ''}<button class="btn" onclick="route()">Làm lại cả bộ</button><button class="btn ghost" onclick="go('quiz')">Quay lại</button></div></div>
      ${bad.length ? `<div class="section-t"><h3>Câu sai <span class="cnt">${bad.length}</span></h3></div><div class="wlist">${bad.map(q => `<div class="witem" style="display:block"><div class="ko" style="white-space:normal">${q.n}. ${esc(q.q)}</div><div class="ko" style="font-weight:700;margin-top:4px">${esc(q.o[q.a])}</div></div>`).join('')}</div>` : ''}`;
    QuizPlay.redo = () => { order = shuffle(bad).map(q => ({ ...q, again: 0, queued: false, graded: false })); i = 0; wrong = []; redo = true; render(); };
  };
  const key = e => {
    if (Modal.isOpen()) return;
    if (!done && /^[1-4]$/.test(e.key)) QuizPlay.pick(+e.key - 1);
    else if (done && e.key === 'Enter' && $('#qnext')) { e.preventDefault(); QuizPlay.next(); }
  };
  const begin = () => { document.addEventListener('keydown', key); cleanup = () => document.removeEventListener('keydown', key); render(); };
  if (!i) return begin();
  const firsts = order.filter(q => q.graded && !q.again).length;
  PR.ask(esc(s.title), 'quiz', 'Trắc nghiệm TOPIK II', { done: order.filter(q => q.graded).length, n: order.length, good: Math.max(0, firsts - wrong.length) }, begin,
    () => { order = s.items.slice(); i = 0; wrong = []; begin(); });
}

/* ---------- Từ vựng tham khảo (Hán Hàn) ---------- */
let RVQ = '';
const RV_MAX = 100;
function RefVocab(gid) {
  const groups = refGroups(); const g = gid && groups.find(x => x.id === gid);
  app().innerHTML = `${topBar(g ? 'Hán Hàn · ' + esc(g.title) : 'Từ vựng tham khảo', g ? 'refv' : 'vocab', importBtn())}
    ${groups.length ? `<div class="search"><input class="inp" id="rvq" type="search" placeholder="🔎 Tìm bằng tiếng Hàn hoặc tiếng Việt…" value="${esc(RVQ)}" autocomplete="off"></div><div id="rvres"></div>` : noData()}`;
  if (!groups.length) return;
  let shown = RV_MAX;
  const draw = () => {
    const raw = RVQ.trim(); let list = null, total = 0;
    if (raw) {
      const isKo = /[가-힣ㄱ-ㅎ]/.test(raw), hit = [];
      for (const x of groups) for (const w of x.words) { const sc = isKo ? (w.w === raw ? 3 : w.w.startsWith(raw) ? 2 : w.w.includes(raw) ? 1 : 0) : viHit(w.vi, raw); if (sc) hit.push([sc, w]); }
      hit.sort((a, b) => b[0] - a[0]); list = hit.map(x => x[1]);
    } else if (g) list = g.words;
    if (!list) { $('#rvres').innerHTML = `<div class="sq-grid">${groups.map(x => `<button class="gsq lv1" onclick="go('refv/${x.id}')"><span class="gt ko" style="font-size:30px">${esc(x.title)}</span><span class="m">${x.words.length} từ</span></button>`).join('')}</div>`; return; }
    total = list.length;
    const have = new Set(allWords().map(w => w.word));
    $('#rvres').innerHTML = `<div class="small muted" style="margin:6px 2px 10px">${total} từ</div><div class="wlist">${list.slice(0, shown).map(w => `<div class="witem"><span class="grow" style="min-width:0"><div class="w ko">${esc(w.w)}</div><div class="m" style="white-space:normal">${esc(w.vi)}</div></span>
      <button class="say" data-t="${esc(w.w.replace(/\(.*?\)/g, ''))}" onclick="TTS.speak(this.dataset.t)">🔊</button><button class="tplus ${have.has(w.w) ? 'on' : ''}" data-w="${esc(w.w)}" data-vi="${esc(w.vi)}" onclick="RefVocab.add(this)" title="Thêm vào Từ vựng mới">${have.has(w.w) ? '✓' : '＋'}</button></div>`).join('')}</div>
      ${total > shown ? `<button class="btn block" style="margin-top:12px" id="rvmore">Xem thêm (${total - shown})</button>` : ''}`;
    const more = $('#rvmore'); if (more) more.onclick = () => { shown += RV_MAX; draw(); };
  };
  RefVocab.add = btn => {
    if (btn.classList.contains('on')) {
      const mine = wordsOf(NEW_DECK).filter(w => w.word === btn.dataset.w);
      if (!mine.length) { const w = allWords().find(w => w.word === btn.dataset.w); return toast('Từ này nằm trong bộ “' + (w ? ST.decks[w.deck].name : '') + '”'); }
      mine.forEach(w => { w.del = true; touch(w); }); save(); btn.classList.remove('on'); btn.textContent = '＋'; return toast('Đã bỏ “' + btn.dataset.w + '” khỏi Từ vựng mới');
    }
    const d = newDeck(); const w = makeWord(d.id, { word: btn.dataset.w, vi: btn.dataset.vi, ex: [] }, wordsOf(d.id).length);
    ST.words[w.id] = w; touch(d); save(); btn.classList.add('on'); btn.textContent = '✓'; toast('Đã thêm “' + btn.dataset.w + '” vào Từ vựng mới');
  };
  $('#rvq').oninput = e => { RVQ = e.target.value; shown = RV_MAX; draw(); };
  draw();
}

/* ---------- Luyện dịch Hàn → Việt ---------- */
function kvList() {
  const sets = trSets('kv');
  if (!sets.length) return noData();
  return [1, 2, 3, 4, 5, 6].map(n => { const ss = sets.filter(s => s.lv === n); if (!ss.length) return '';
    return `<div class="section-t"><h3>TOPIK ${n}</h3></div><div class="sq-grid">${ss.map(s => { const st = trStat(s.id);
      return `<button class="gsq lv${n}" onclick="go('kvplay/${s.id}')"><span class="gt">${esc(s.title.replace('Dịch Hàn → Việt ', ''))}</span><span class="m">${s.items.length} câu</span><span class="chip tp">${st.n ? 'tốt nhất ' + st.best + '%' : 'chưa làm'}</span></button>`; }).join('')}</div>`; }).join('');
}
function KVPlay(id) {
  const s = trSet(id); if (!s) return go('trans');
  TR.mode = 'kv';
  const PK = 'tv-kv-' + id;
  let i = 0, score = 0, done = false;
  const fresh = () => s.items.map((x, k) => ({ ...x, k }));
  let list = fresh();
  try {
    const p = JSON.parse(localStorage.getItem(PK));
    if (p && p.i > 0) {
      const saved = p.order ? p.order.map(([k, again, graded], j) => s.items[k] && { ...s.items[k], k, again, graded: graded === undefined ? j < p.i : !!graded }).filter(Boolean) : list;
      if (p.i < saved.length) { list = saved; i = p.i; score = p.score; }
    }
  } catch (e) { }
  const clean = t => t.replace(/\b[AB]\s*[:.]\s*/g, ' ').replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim();
  const render = () => {
    if (i >= list.length) return finish();
    const it = list[i]; done = false;
    app().innerHTML = `${topBar(esc(s.title), 'trans', `<span class="muted">${i + 1}/${list.length}</span>`)}
      <div class="progress"><i style="width:${i / list.length * 100}%"></i></div>
      <div class="card qbox">
        <div class="small muted">Dịch sang tiếng Việt</div>
        <div class="ko tansr" style="font-size:21px;margin-top:8px" data-lk="${esc(it.ko)}" data-lv="">${exLookHtml(it.ko)} <button class="say exsay" data-t="${esc(clean(it.ko))}" onclick="TTS.speak(this.dataset.t)">🔊</button></div>
        <textarea class="inp" id="kvans" rows="2" placeholder="Gõ câu tiếng Việt…" style="font-size:18px;margin-top:12px"></textarea>
        <button class="btn primary block" style="margin-top:10px" id="kvbtn" onclick="KVPlay.check()">Xem đáp án <span class="kbd">Enter</span></button>
        <div id="kvfb" style="margin-top:12px"></div></div>
      <div class="center" style="margin-top:12px">${i ? `<button class="btn ghost sm" onclick="KVPlay.restart()">↺ Làm lại từ đầu</button>` : ''}</div>`;
    qnav(i, move);
    const ta = $('#kvans'); ta.focus({ preventScroll: true });
    ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.stopPropagation(); done ? KVPlay.next() : KVPlay.check(); } };
  };
  KVPlay.check = () => {
    if (done) return; const it = list[i]; const mine = $('#kvans').value.trim(); done = true;
    const sim = mine ? similarity(clean(mine), clean(it.vi)) : 0, ok = sim >= 0.7;
    $('#kvbtn').style.display = 'none'; $('#kvans').readOnly = true;
    KVPlay.ok = ok; if (it.miss === undefined) it.miss = !ok;
    $('#kvfb').innerHTML = `${mine ? `<div style="font-weight:700;color:${ok ? '#4d9a6c' : '#c35f5f'}">Giống đáp án ${Math.round(sim * 100)}%</div>` : ''}
      <div class="small muted" style="margin-top:8px">Đáp án sách</div><div style="font-size:18px;font-weight:600">${esc(it.vi)}</div>
      <div class="row" style="gap:8px;margin-top:12px"><button class="btn grow" onclick="KVPlay.retry()">✏️ Viết lại</button><button class="btn primary grow" id="kvnext" onclick="KVPlay.next()">Tiếp tục <span class="kbd">Enter</span></button></div>`;
    Rewrite.arm($('#kvans'), KVPlay.retry); TTS.speak(clean(it.ko));
  };
  KVPlay.retry = keep => { done = false; $('#kvfb').innerHTML = ''; $('#kvbtn').style.display = ''; Rewrite.open($('#kvans'), keep); };
  const keep = () => list.redo || localStorage.setItem(PK, JSON.stringify({ i, score, order: list.map(x => [x.k, x.again ? 1 : 0, x.graded ? 1 : 0]) }));
  const commit = () => { const cur = list[i]; if (!done || cur.graded) return; if (KVPlay.ok && !cur.again) score++; if (cur.miss) requeue(list, i); cur.graded = true; };
  const move = d => { commit(); if (i + d < 0) return; KVPlay.ok = false; i += d; keep(); render(); };
  KVPlay.next = () => move(1);
  KVPlay.restart = () => { localStorage.removeItem(PK); list = fresh(); i = 0; score = 0; render(); };
  const finish = () => {
    const total = list.filter(x => !x.again).length;
    const pct = Math.round(score / total * 100);
    if (!list.redo) { ST.tstat = ST.tstat || {}; const st = trStat(id); st.n++; st.best = Math.max(st.best, pct); st.u = Date.now(); ST.tstat[id] = st; save(); localStorage.removeItem(PK); }
    app().innerHTML = `${topBar('Kết quả', 'trans')}<div class="card done-box"><div class="big">${pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div><h2>${score}/${total} câu</h2>
      <div class="row" style="justify-content:center;margin-top:14px;gap:8px"><button class="btn primary" onclick="route()">Làm lại</button><button class="btn ghost" onclick="go('trans')">Quay lại</button></div></div>`;
    redoBar(list, () => { i = 0; score = 0; KVPlay.ok = false; render(); });
  };
  KVPlay.ok = false;
  const key = e => { if (!Modal.isOpen() && done && e.key === 'Enter' && $('#kvnext') && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); KVPlay.next(); } };
  document.addEventListener('keydown', key); cleanup = () => document.removeEventListener('keydown', key);
  render();
}
