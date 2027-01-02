// Kiểm tra viết chữ Nhật: web đọc / cho nghĩa, chị tự viết vào ô trống (mỗi chữ một ô), viết xong mới chấm.
const KT = {
  // chữ nhỏ ァィゥェォ dùng nét của chữ to
  SM: { 'ァ': 'ア', 'ィ': 'イ', 'ゥ': 'ウ', 'ェ': 'エ', 'ォ': 'オ' }, _m: {}, _same: {},
  paths(c) { return (self.JA_STROKES || {})[this.SM[c] || c]; },
  can(t) { return !!t && [...t].every(c => this.paths(c)); },
  models(c) { return this._m[c] || (this._m[c] = this.paths(c).map(d => Ink.sample(d, 24))); },

  /* ---------- Chấm một chữ viết tự do ---------- */
  // Kéo cả chữ chị viết về đúng chỗ và cỡ của chữ mẫu: viết to, nhỏ, lệch trong ô đều được
  align(S, M) {
    const box = a => { const p = a.flat(), x = p.map(q => q[0]), y = p.map(q => q[1]); const l = Math.min(...x), r = Math.max(...x), t = Math.min(...y), b = Math.max(...y); return { x: (l + r) / 2, y: (t + b) / 2, s: Math.max(r - l, b - t) || 1 }; };
    const u = box(S), m = box(M), k = m.s / u.s; return S.map(a => a.map(([x, y]) => [(x - u.x) * k + m.x, (y - u.y) * k + m.y]));
  },
  cost(S, M) { const A = this.align(S, M); return A.reduce((s, a, i) => { const f = Ink.fit(a, M[i]); return s + (f ? f.shape * 40 + f.pos : 70); }, 0) / M.length; },
  // Chữ khác cùng bảng, cùng số nét (ソ – ン, シ – ツ, い – り…) để biết chị có viết nhầm sang chữ giống không
  same(c) {
    if (this._same[c]) return this._same[c];
    const kata = /[ァ-ヺー]/.test(c), hira = /[ぁ-ゖ]/.test(c); if (!kata && !hira) return this._same[c] = [];
    const big = x => x.replace(/[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]/g, y => String.fromCharCode(y.charCodeAt(0) + 1)), n = this.paths(c).length;
    return this._same[c] = Object.keys(JA_STROKES).filter(x => (kata ? /[ァ-ヺー]/ : /[ぁ-ゖ]/).test(x) && big(x) !== big(c) && x === big(x) && JA_STROKES[x].length === n);
  },
  // '' = đúng; còn lại là lý do sai
  grade(S, c) {
    const M = this.models(c);
    if (!S.length) return 'Chưa viết';
    if (S.length !== M.length) return S.length < M.length ? `Thiếu nét (${S.length}/${M.length})` : `Thừa nét (${S.length}/${M.length})`;
    const A = this.align(S, M);
    for (let i = 0; i < M.length; i++) { const r = Ink.judge(A[i], M, i); if (r !== 'ok') return r === 'reverse' ? `Nét ${i + 1} ngược chiều` : r === 'order' ? 'Sai thứ tự nét' : `Nét ${i + 1} chưa đúng`; }
    const me = this.cost(S, M); let best = null, bc = me * 0.72 - 1;
    for (const x of this.same(c)) { const k = this.cost(S, this.models(x)); if (k < bc) { bc = k; best = x; } }
    return best ? `Giống chữ ${best} hơn` : '';
  },

  /* ---------- Chọn chữ và từ ---------- */
  seg: (sc, on) => `<div class="seg kttab"><button class="${on ? '' : 'on'}" onclick="go('kwrite/${encodeURIComponent(sc)}')">Tập viết</button><button class="${on ? 'on' : ''}" onclick="go('ktest/${encodeURIComponent(sc)}')">Kiểm tra viết</button></div>`,
  get set() { try { return { w: 'm', n: 10, ...JSON.parse(localStorage.getItem('tv-ktset')) }; } catch (e) { return { w: 'm', n: 10 }; } },
  setS(k, v) { localStorage.setItem('tv-ktset', JSON.stringify({ ...this.set, [k]: v })); route(); },
  letters(chs) { return chs.filter(c => this.can(c)).map(c => ({ c: 1, t: c })); },
  // Từ có chữ đang ôn. Ưu tiên từ viết được trọn bằng chữ đang ôn hoặc chữ đã tập viết; thiếu thì thêm từ có ít chữ lạ nhất
  words(chs) {
    const S = new Set(chs.flatMap(c => [...c])), cand = new Map(), kj = c => JA.isKanji(c);
    const add = (t, say, vi, w) => {
      t = String(t || '').replace(/[〜~～・\s。、]/g, ''); if (cand.has(t) || t.length < 2 || t.length > 8 || !vi || !this.can(t)) return;
      const hit = chs.filter(c => t.includes(c)); if (!hit.length || ([...t].some(kj) && !hit.some(kj))) return;
      const has = [...t].some(kj), out = new Set([...t].filter(c => !S.has(c) && !(has && !kj(c)) && !KW.written(c))).size;
      cand.set(t, { t, say: say || t, vi, w: w && w !== t ? w : '', out });
    };
    for (const it of JK.map().values()) { if (it.type === 'j') it.k.ex.forEach(e => add(e[0], e[1], e[2])); else add(it.ex, it.ex, it.vi, it.exk); }
    for (const w of allWords()) { if (w.del) continue; if (w.kana) add(w.kana, w.kana, w.vi, w.word); add(w.word, w.kana || w.word, w.vi, ''); }
    const L = [...cand.values()].sort((a, b) => a.out - b.out); const good = L.filter(x => !x.out);
    return good.length >= 8 ? good : L.slice(0, 8);
  },
  // Lượt mới đổi câu: câu vừa hỏi gần đây xếp sau
  take(list, n) {
    let R = []; try { R = JSON.parse(localStorage.getItem('tv-ktrec')) || []; } catch (e) { }
    return shuffle(list.slice()).sort((a, b) => R.indexOf(a.t) - R.indexOf(b.t)).slice(0, n || list.length);
  },
  build(sc) {
    const { w, n } = this.set, chs = JK.scope(sc), A = w === 'w' ? [] : this.letters(chs), B = w === 'c' ? [] : this.words(chs);
    if (w !== 'm' || !B.length) return this.take(A.length ? A : B, n);
    if (!n) return shuffle([...A, ...B]);
    const b = this.take(B, Math.max(Math.floor(n / 2), n - A.length)); return shuffle([...this.take(A, n - b.length), ...b]);
  },
  // Đề bài: chữ cái cho cách đọc, Kanji cho âm Hán Việt và nghĩa, từ cho nghĩa và cách đọc. Không hiện chữ cần viết.
  ask(q) {
    const tag = x => `<div class="small muted kttag">${x}</div>`, kind = [...q.t].some(c => JA.isKanji(c)) ? 'Kanji' : /[ァ-ヺ]/.test(q.t) || q.t === 'ー' ? 'Katakana' : 'Hiragana';
    if (!q.c) return `${tag('Viết từ này bằng ' + kind)}<div class="ktq">${esc(q.vi)}</div><div class="muted">${esc(JA.romaji(q.say))}</div>`;
    const it = JK.item(q.t);
    if (it.type === 'j') return `${tag('Viết chữ Kanji')}<div class="ktq">${esc(it.k.hv)}</div><div class="muted">${esc(it.k.m)}</div>`;
    const r = JK.row(it.row), twin = JK.ofType(it.type).filter(c => JK.item(c).ro === it.ro).length > 1;
    const ro = /^[っッ]$/.test(q.t) ? 'tsu nhỏ (âm ngắt)' : q.t === 'ー' ? 'Dấu kéo dài' : it.ro;
    return `${tag('Viết chữ ' + kind)}<div class="ktq">${esc(ro)}</div>${twin && r && !/-sp$/.test(r.id) ? `<div class="muted">hàng ${esc(r.ro)}</div>` : ''}`;
  },
  /* Từ trong đáp án: rê chuột / chạm để tra, thêm được vào Từ vựng mới. Gắn sẵn đúng chữ Kanji, cách đọc và nghĩa,
     vì chỉ có kana thì từ điển dễ lấy nhầm từ đồng âm (しょうせつ: 小説 – 勝絶). Câu ví dụ lấy từ bộ từ nếu có. */
  look(w, read, vi, show) {
    const own = allWords().find(x => !x.del && x.word === w && (!x.kana || x.kana === read)), e = own && own.ex && own.ex[0];
    return `<span class="jaw" data-lk="${esc(e ? e.ko : '')}" data-lv="${esc(e ? e.vi : '')}"><span class="rw" data-w="${esc(w)}" data-r="${esc(read)}" data-vi="${esc(vi)}">${esc(show || w)}</span></span>`;
  },
  // Dòng dưới đáp án: nghĩa, chữ Kanji của từ (cụm nhiều từ thì tra được từng từ), chữ cái thì kèm một từ ví dụ
  note(q) {
    if (!q.c) {
      if (!q.w) return esc(q.vi);
      const many = JA.dict && JA.tokens(q.w).filter(x => x.j).length > 1;
      return `${many ? `<span class="jaw ktmany" data-lk="${esc(q.w)}" data-lv="${esc(q.vi)}">${JA.lookHtml(q.w)}</span>` : this.look(q.w, q.say, q.vi)} · ${esc(q.vi)}`;
    }
    const it = JK.item(q.t), e = it.type === 'j' ? it.k.ex[0] : [it.exk || it.ex, it.ex, it.vi];
    return `${it.type === 'j' ? `${esc(it.k.hv)} – ${esc(it.k.m)}` : esc(it.ro)}${e ? ` · ${this.look(e[0], e[1], e[2])}${e[0] !== e[1] ? ` (<span class="jaw">${esc(e[1])}</span>)` : ''} ${esc(e[2])}` : ''}`;
  },
  // Hai nút ký hiệu hai bên ô viết (chị chốt 02/01/2027): trái = viết lại, phải = ✓ kiểm tra, chấm xong thành › sang câu sau
  ICO: { re: '<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4.5h4.5"/>', ok: '<path d="M5 12.5l4.6 4.6L19 7.5"/>', go: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>' },
  side(k, t) { return `<button class="ktside ${k}" title="${t}" aria-label="${t}" onclick="KanaTest.side('${k}')"><svg viewBox="0 0 24 24">${this.ICO[k]}</svg></button>`; },
  sideOk(done) { const b = $('.ktside.ok'); if (!b) return; b.firstChild.innerHTML = this.ICO[done ? 'go' : 'ok']; b.title = done ? 'Tiếp tục' : 'Kiểm tra'; b.setAttribute('aria-label', b.title); },
  say(q) { if (!q.c) TTS.speak(q.say); else if (!/^[っッー]$/.test(q.t)) JK.say(q.t); },
};

function KanaTest(sc) {
  sc = sc || 't:h'; const chs = JK.scope(sc), id = 'ktest/' + sc, title = 'Kiểm tra viết', E = KT.set;
  const first = chs.length && JK.item(chs[0]), back = sc === 'my' ? 'kmy' : first ? 'kana/' + first.type : 'kana';
  if (!chs.length) { app().innerHTML = `${topBar(title, 'kana')}<div class="empty"><div class="big">✍️</div>Chưa có chữ nào</div>`; return; }
  const start = old => {
    const Q = old ? old.q : KT.build(sc); if (!Q.length) return;
    KanaTest.run(sc, id, back, Q, old);
  };
  const old = PR.get(id);
  if (old) return PR.ask(title, back, `${esc(JK.scopeName(sc))} · ${PR.when(old.at)}`, old, () => start(old), () => { PR.del(id); KanaTest(sc); });
  const nc = KT.letters(chs).length, nw = KT.words(chs).length;
  app().innerHTML = `${topBar(title, back)}${KT.seg(sc, 1)}
    <div class="card ktset"><div class="eyebrow">Phạm vi</div><b class="jaw">${esc(JK.scopeName(sc))}</b>
      <div class="eyebrow">Viết gì</div><div class="seg">${[['c', `Chữ cái (${nc})`], ['w', `Từ vựng (${nw})`], ['m', 'Trộn']].map(([k, t]) => `<button class="${E.w === k ? 'on' : ''}" ${k === 'w' && !nw ? 'disabled' : ''} onclick="KT.setS('w','${k}')">${t}</button>`).join('')}</div>
      <div class="eyebrow">Số câu</div><div class="seg">${[10, 20, 30, 0].map(n => `<button class="${E.n === n ? 'on' : ''}" onclick="KT.setS('n',${n})">${n || 'Tất cả'}</button>`).join('')}</div>
      <button class="btn primary block" id="ktgo" onclick="KanaTest.start()">Bắt đầu <span class="kbd">Enter</span></button></div>`;
  KanaTest.start = () => start(null); $('#ktgo').focus({ preventScroll: true });
}
KanaTest.run = (sc, id, back, Q, old) => {
  LX.loadDict();   // tra từ ở đáp án
  KanaTest.now = () => Q[i];
  let i = old ? old.i : 0, score = old ? old.score : 0, bad = old ? old.bad : [], cells = [], hist = [], done = false, demo = 0, busy = 0, wait = 0, then = null, todo = [];
  const keep = () => { const g = Q.filter(q => q.graded).length; if (g && !Q.redo) PR.put(id, { i, score, bad, done: g, n: Q.length, good: score, q: Q }); };
  const stopDemo = () => { clearTimeout(demo); demo = 0; $$('.ktc .hint').forEach(g => { g.innerHTML = ''; g.classList.remove('fade'); }); };
  // Việc chờ sau khi chấm (hiện nét mẫu, hoặc xoá nét sai); chị đặt bút viết sớm thì làm ngay
  const later = (fn, ms) => { clearTimeout(wait); wait = fn ? setTimeout(now, ms) : 0; then = fn || null; };
  const now = () => { const fn = then; later(); if (fn) fn(); };
  const draw = () => {
    later(); stopDemo(); window.scrollTo(0, 0);
    if (i >= Q.length) return finish();
    const q = Q[i], T = [...q.t]; done = false; hist = []; q.hint = false;
    app().innerHTML = `${topBar('Kiểm tra viết', back, `<span class="muted">${i + 1}/${Q.length}</span>`)}<div class="progress"><i style="width:${i / Q.length * 100}%"></i></div>
      <div class="card kttest"><div class="ktask"><div>${KT.ask(q)}</div><button class="say say-main" title="Nghe lại (Tab)" onclick="KanaTest.say()">🔊</button></div>
        <div class="ktrow ${T.length > 1 ? 'many' : ''} ${T.length > 3 ? 'two' : ''}" style="--r:${T.length > 3 ? Math.ceil(T.length / 2) : T.length}">${KT.side('re', 'Viết lại')}<div class="ktcells">${T.map(() => `<div class="ktbox"><svg class="wcell ktc" viewBox="0 0 109 109"><path class="grid" d="M54.5 2V107M2 54.5H107"/><g class="guide"></g><g class="ink"></g><g class="hint"></g><polyline class="user" points=""/></svg><small></small></div>`).join('')}</div>${KT.side('ok', 'Kiểm tra')}</div>
        <div id="ktbtn" class="row wrap ktbtn"><button class="btn sm ghost" onclick="KanaTest.hint()">Gợi ý</button><button class="btn sm ghost" onclick="KanaTest.undo()">Xoá nét cuối</button><button class="btn sm ghost" onclick="KanaTest.wipe()">Xoá hết</button><button class="btn primary ktok" onclick="KanaTest.check()">Kiểm tra <span class="kbd">Enter</span></button></div>
        <div id="fb"></div></div>`;
    qnav(i, d => { if (i + d >= 0) { i += d; keep(); draw(); } });
    cells = $$('.ktc').map((svg, k) => { const c = { svg, ch: T[k], s: [] }; svg.addEventListener('pointerdown', e => { if (Ink.penOnly() && e.pointerType === 'touch') return; busy = Date.now() + 5000; demo && stopDemo(); now(); }); ['pointerup', 'pointercancel'].forEach(n => svg.addEventListener(n, () => { busy = Date.now() + 250; })); Ink.pad(svg, p => { if (Ink.len(p) < 1) return; if (done) return follow(c, p); c.s.push(p); hist.push(c); ink(c); svg.nextElementSibling.textContent = ''; if (c.s.length >= KT.paths(c.ch).length && todo[0] === c) { todo.shift(); if (todo[0]) play(todo[0], KT.paths(todo[0].ch)); } }); return c; });
    setTimeout(() => { if (cells[0] && cells[0].svg.isConnected) KT.say(q); }, 200);
  };
  const ink = c => { c.svg.querySelector('.ink').innerHTML = c.s.map(p => `<polyline points="${p.map(a => a[0].toFixed(1) + ',' + a[1].toFixed(1)).join(' ')}"/>`).join(''); };
  KanaTest.say = () => KT.say(Q[i]);
  // Đang viết (tay tì vào nút) hoặc chạm đúp thì bỏ qua
  KanaTest.side = k => {
    if (Date.now() < busy) return; busy = Date.now() + 350;
    if (k === 're') done ? KanaTest.retry() : KanaTest.wipe(); else done ? KanaTest.next() : KanaTest.check();
  };
  KanaTest.undo = () => { now(); const c = hist.pop(); if (c) { c.s.pop(); ink(c); } };
  KanaTest.wipe = () => { later(); todo = []; hist = []; cells.forEach(c => { c.s = []; ink(c); c.svg.classList.remove('no', 'done'); }); };
  // Gợi ý: chạy nét mẫu một lần ở ô đang viết rồi mờ đi; câu có dùng gợi ý thì không tính là đúng ngay
  KanaTest.hint = () => {
    if (done) return; now(); stopDemo(); const c = cells.find(x => x.s.length < KT.paths(x.ch).length) || cells[cells.length - 1], P = KT.paths(c.ch), g = c.svg.querySelector('.hint'); Q[i].hint = true;
    play(c, P);
  };
  // Chữ nhỏ (ァ, ィ…) dùng nét của chữ to, thu lại
  const fit = (c, h) => `<g ${KT.SM[c.ch] ? 'transform="translate(20 28) scale(.66)"' : ''}>${h}</g>`;
  const play = (c, P) => {
    stopDemo(); const g = c.svg.querySelector('.hint');
    g.innerHTML = fit(c, P.map((d, k) => `<path pathLength="1" style="animation-delay:${(k * 0.6).toFixed(1)}s" d="${d}"/>`).join(''));
    demo = setTimeout(() => { g.classList.add('fade'); demo = setTimeout(stopDemo, 900); }, P.length * 600 + 500);
  };
  /* Viết đúng rồi thì viết thêm một lần theo nét mẫu để nhớ (chị chốt 02/01/2027): nét đúng được thay bằng nét chuẩn.
     Không bắt buộc, không tính điểm, sang câu sau lúc nào cũng được. */
  const trace = () => {
    cells.forEach(c => { c.tr = 0; c.miss = 0; c.svg.querySelector('.ink').innerHTML = ''; c.svg.querySelector('.guide').innerHTML = fit(c, KT.paths(c.ch).map(d => `<path d="${d}"/>`).join('')); });
    if (Date.now() > busy) play(cells[0], KT.paths(cells[0].ch));   // đang đặt bút viết rồi thì không chạy nét mẫu nữa
  };
  // Viết sai: xoá nét ở các ô sai, chạy nét mẫu một lần rồi mờ đi để chị tự viết lại (chị chốt 02/01/2027). Từ nhiều chữ: viết xong ô này mới gợi ý ô sai kế tiếp
  const again = why => {
    todo = cells.filter((c, k) => why[k]); hist = hist.filter(c => !todo.includes(c));
    cells.forEach(c => c.svg.classList.remove('no')); todo.forEach(c => { c.s = []; ink(c); });
    if (Date.now() > busy) play(todo[0], KT.paths(todo[0].ch));
  };
  const follow = (c, p) => {
    if (c.tr === undefined) return; const P = KT.paths(c.ch), lb = c.svg.nextElementSibling; if (c.tr >= P.length) return;
    const m = Ink.judge(KT.SM[c.ch] ? p.map(([x, y]) => [(x - 20) / .66, (y - 28) / .66]) : p, KT.models(c.ch), c.tr);
    if (m !== 'ok') { lb.textContent = m === 'reverse' ? 'Ngược chiều nét' : m === 'order' ? 'Sai thứ tự nét' : 'Chưa đúng, thử lại'; if (++c.miss >= 2) play(c, [P[c.tr]]); return; }
    stopDemo(); c.tr++; c.miss = 0; lb.textContent = ''; c.svg.querySelector('.ink').innerHTML = fit(c, P.slice(0, c.tr).map(d => `<path d="${d}"/>`).join(''));
    if (c.tr < P.length) return;
    const nx = cells.find(x => x.tr < KT.paths(x.ch).length); if (nx) play(nx, KT.paths(nx.ch)); else $('#kttr').textContent = '✓ Đã viết theo mẫu';
  };
  KanaTest.check = () => {
    if (done || wait) return; stopDemo(); todo = []; const q = Q[i], why = cells.map(c => KT.grade(c.s, c.ch)), ok = why.every(x => !x);
    done = ok; cells.forEach((c, k) => { c.svg.classList.remove('done'); c.svg.classList.add(why[k] ? 'no' : 'done'); c.svg.nextElementSibling.textContent = why[k]; if (!why[k]) { ST.wdraft = ST.wdraft || {}; const o = ST.wdraft['kw:' + c.ch] || {}; ST.wdraft['kw:' + c.ch] = { v: (o.v || 0) + 1, u: Date.now() }; } });
    if (!q.graded) {
      if (!q.again) { if (ok && !q.hint) score++; else if (!ok) bad.push(...cells.filter((c, k) => why[k]).map(c => c.ch)); }
      if (!ok || (q.hint && !q.again)) requeue(Q, i); q.graded = true;
      try { const R = (JSON.parse(localStorage.getItem('tv-ktrec')) || []).filter(x => x !== q.t); localStorage.setItem('tv-ktrec', JSON.stringify([...R, q.t].slice(-80))); } catch (e) { }
      keep();
    }
    if (!today().p) today().p = 1; save();
    if (!ok) { $('#fb').innerHTML = '<div class="center ktres badc">✗ Chưa đúng, viết lại nhé</div>'; KT.say(q); return later(() => again(why), 1300); }
    $('#ktbtn').hidden = true; KT.sideOk(true);
    $('#fb').innerHTML = `<div class="ansb"><small>Đáp án</small><div class="ktans"><div class="ktst">${[...q.t].map(c => strokeSvg(KT.SM[c] || c)).join('')}</div><div><div class="ex-ans jaw">${q.c ? esc(q.t) : KT.look(q.w || q.t, q.say, q.vi, q.t)}</div>${q.c ? '' : `<div class="small muted ro-only">${esc(JA.romaji(q.say))}</div>`}<div class="ktnote">${KT.note(q)}</div></div></div></div>
      <div class="center ktres okc">${q.hint ? '✓ Đúng, có dùng gợi ý' : '✓ Viết đúng'}<div class="small muted" id="kttr">Viết theo nét mẫu (không bắt buộc)</div></div>
      <div class="row wrap ktbtn"><button class="btn" onclick="KanaTest.retry()">Viết lại <span class="kbd">Cách</span></button><button class="btn primary ktok" id="nextq" onclick="KanaTest.next()">Tiếp tục <span class="kbd">Enter</span></button></div>`;
    KT.say(q); later(trace, 900);
  };
  // Viết lại không đổi điểm của lần đầu
  KanaTest.retry = () => { stopDemo(); done = false; KT.sideOk(false); KanaTest.wipe(); cells.forEach(c => { delete c.tr; c.svg.querySelector('.guide').innerHTML = ''; c.svg.classList.remove('no', 'done'); c.svg.nextElementSibling.textContent = ''; }); $('#fb').innerHTML = ''; $('#ktbtn').hidden = false; };
  KanaTest.next = () => { i++; keep(); draw(); };
  const finish = () => {
    if (!Q.redo) PR.del(id); const total = Q.filter(q => !q.again).length, pct = Math.round(score / total * 100), B = [...new Set(bad)];
    app().innerHTML = `${topBar('Kết quả', back)}<div class="card done-box"><div class="big">${pct >= 90 ? '🏆' : pct >= 60 ? '👍' : '💪'}</div><h2>${score}/${total} câu viết đúng, không cần gợi ý</h2>
      ${B.length ? `<p class="muted">Chữ cần tập lại</p><div class="row wrap" style="justify-content:center;gap:8px;margin:8px 0">${B.map(c => `<div class="ktile" style="width:78px" onclick="go('kwrite/${encodeURIComponent('chs:' + B.join(''))}/${encodeURIComponent(c)}')"><span class="kch jaw">${esc(c)}</span></div>`).join('')}</div>` : ''}
      <div class="row wrap" style="justify-content:center;gap:8px;margin-top:12px">${B.length ? `<button class="btn" onclick="go('kwrite/${encodeURIComponent('chs:' + B.join(''))}')">Tập viết các chữ này</button>` : ''}<button class="btn" onclick="route()">Làm bài mới</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`;
    redoBar(Q, () => { i = 0; score = 0; bad = []; draw(); });
  };
  const key = e => { if (e.key !== 'Enter' || e.repeat || Modal.isOpen() || !$('.kttest')) return; e.preventDefault(); done ? KanaTest.next() : KanaTest.check(); };
  document.addEventListener('keydown', key); cleanup = () => { document.removeEventListener('keydown', key); clearTimeout(demo); later(); };
  draw();
};

/* ---------- Chọn nhiều hàng để ôn cùng lúc (trộn được Hiragana, Katakana, Kanji) ---------- */
const KSel = {
  on: false, ids: new Set(),
  toggleMode(t) { this.on = !this.on; if (!this.on) this.ids.clear(); const y = scrollY; KanaHome(t); scrollTo(0, y); },
  row(id) { this.ids.has(id) ? this.ids.delete(id) : this.ids.add(id); this.paint(); },
  group(t, gt) { const a = JK.rows(t).filter(r => r.t === gt).map(r => r.id), all = a.every(x => this.ids.has(x)); a.forEach(x => all ? this.ids.delete(x) : this.ids.add(x)); this.paint(); },
  clear() { this.ids.clear(); this.paint(); },
  sc() { const all = ['h', 'k', 'j'].flatMap(t => JK.rows(t).map(r => r.id)); return 'rows:' + all.filter(x => this.ids.has(x)).join(','); },
  go(p) { if (this.ids.size) go(p + '/' + this.sc()); },
  bar() { return `<div class="kselbar"><div class="kselinfo"></div><div class="kselbtn">${[['kplay', 'Luyện tập'], ['kcard', 'Flashcard'], ['kwrite', 'Tập viết'], ['ktest', 'Kiểm tra viết']].map(([p, n], i) => `<button class="btn sm ${i ? '' : 'primary'}" onclick="KSel.go('${p}')">${n}</button>`).join('')}</div></div>`; },
  paint() {
    $$('.krow[data-r]').forEach(el => { const on = this.ids.has(el.dataset.r); el.classList.toggle('on', on); const b = el.querySelector('.kchk'); if (b) { b.textContent = on ? '✓' : ''; b.setAttribute('aria-checked', on); } });
    $$('.kgsel').forEach(b => { const a = JK.rows(b.dataset.t).filter(r => r.t === b.dataset.g); b.textContent = a.every(r => this.ids.has(r.id)) ? 'Bỏ chọn nhóm' : 'Chọn cả nhóm'; });
    const n = this.ids.size, c = n ? JK.scope(this.sc()).length : 0, e = $('.kselinfo'); if (!e) return;
    e.innerHTML = n ? `<b>${n} hàng · ${c} chữ</b> <button class="btn sm ghost" onclick="KSel.clear()">Bỏ chọn</button>` : '<span class="muted">Bấm vào các hàng muốn ôn</span>';
    $$('.kselbtn button').forEach(b => b.disabled = !n);
  },
};
