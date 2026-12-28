/* ===== Ngữ pháp trong bài đọc (trước là mục Tư liệu): thẻ ôn + bài tập ===== */
'use strict';
const PS = {
  st: {}, id: '',

  // Gom refs thành các thẻ {sec, title, py, expl[], coll[], ex[]}; trả null nếu tư liệu không phải dạng cấu trúc + ví dụ
  parse(refs) {
    const items = []; let sec = '', cur = null;
    for (const b of refs || []) {
      if (b.h) { sec = b.h; cur = null; }
      else if (b.h4) {
        let t = String(b.h4).replace(/^\s*\d+\s*[.、．]\s*/, '').trim(), py = '';
        const m = /^(.*[\u3400-\u9fff）)。])\s*([A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüɡńňĀÁǍÀĒÉĚÈŌÓǑÒ][^\u3400-\u9fff]*)$/.exec(t);
        if (m && /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(m[2])) { t = m[1].trim(); py = m[2].trim(); }
        cur = { sec, title: t, py, table: null, expl: [], coll: [], ex: [] }; items.push(cur);
      } else if (b.table && cur) cur.table = b.table;
      else if (b.p && cur) {
        const p = String(b.p).trim(), ex = /^[（(]\s*\d+\s*[)）]\s*/;
        if (ex.test(p)) cur.ex.push(p.replace(ex, ''));
        else if (/[～~｜]/.test(p)) cur.coll.push(p);
        else cur.expl.push(p);
      }
    }
    return items.filter(x => x.ex.length).length >= 3 ? items : null;
  },
  // Phần chữ Hán cố định của cấu trúc: "不只是……，更是……" → 不只是, 更是
  keys(t) {
    const s = t.replace(/[（(][^（）()]*[)）]/g, ' ').replace(/单音节动词|动词|名词|句子/g, ' ');
    return [...new Set(s.match(/[\u3400-\u9fff]+/g) || [])].sort((a, b) => b.length - a.length);
  },
  blank(sentence, title) {
    let out = sentence, n = 0;
    for (const k of this.keys(title)) if (out.includes(k)) { out = out.split(k).join('\u0001'); n++; }
    return n ? out : '';
  },

  state(id) { return this.st[id] || (this.st[id] = { mode: 'cards', open: new Set(), quiz: null }); },
  html(r) {
    this.id = r.id; this.items = this.parse(r.refs);
    // gp: nghĩa Việt, từ đồng nghĩa, nghĩa các câu ví dụ (có trong file nhập bài đọc)
    for (const x of this.items) { const g = (r.gp || {})[x.title] || {}; x.vi = g.vi || ''; x.syn = g.syn || []; x.tr = g.tr || []; }
    return `<div id="psbox">${this.body()}</div>`;
  },
  body() {
    const s = this.state(this.id);
    return `<div class="ps-seg">${[['cards', 'Thẻ ngữ pháp'], ['quiz', 'Bài tập ôn']].map(([k, v]) => `<button class="${s.mode === k ? 'on' : ''}" onclick="PS.mode('${k}')">${v}</button>`).join('')}</div>`
      + (s.mode === 'cards' ? this.cards() : this.quiz());
  },
  paint() { const b = document.querySelector('#psbox'); if (b) b.innerHTML = this.body(); },
  mode(m) { this.state(this.id).mode = m; this.paint(); },

  /* ---------- Thẻ ---------- */
  known() { return new Set(((ST.wdraft || {})['ps:' + this.id] || {}).ok || []); },
  mark(i) {
    const ok = this.known(), t = this.items[i].title; ok.has(t) ? ok.delete(t) : ok.add(t);
    ST.wdraft = ST.wdraft || {}; ST.wdraft['ps:' + this.id] = { ok: [...ok], u: Date.now() }; save(); this.paint();
  },
  // Bộ flashcard riêng từ các thẻ: xem, ôn như bộ từ vựng nhưng không tự vào "Từ mới hôm nay"
  deckId() { return 'dkgp-' + this.id; },
  hasDeck() { const d = ST.decks[this.deckId()]; return !!d && !d.del; },
  async mkDeck() {
    if (window.ZH && !ZH.dict) { toast('Đang tải từ điển…'); await ZH.loadDict(); }
    const did = this.deckId(), r = readById(this.id), cur = ST.decks[did];
    const rows = this.items.map(x => ({ word: x.title, vi: x.vi, ex: x.ex.slice(0, 3).map((e, k) => ({ ko: e, vi: x.tr[k] || '' })), compounds: x.syn.length ? 'Đồng nghĩa: ' + x.syn.join('、') : '' }));
    if (cur) { cur.del = false; mergeDeck(did, rows); }
    else addDeck('Ngữ pháp ' + (r.no ? r.no + ' ' : '') + (String(r.tag || '').split(' · ').pop() || r.title), rows, true, did);
    const d = ST.decks[did]; if (!cur) d.cat = 'Thẻ ngữ pháp'; d.solo = 1; touch(d); save();
    toast('Đã tạo bộ flashcard ' + rows.length + ' thẻ'); go('deck/' + did);
  },
  toggle(i) { const o = this.state(this.id).open; o.has(i) ? o.delete(i) : o.add(i); this.paint(); },
  all() { const o = this.state(this.id).open; if (o.size) o.clear(); else this.items.forEach((_, i) => o.add(i)); this.paint(); },
  line(t) { return `<span class="zhw ps-zh" data-lk="${esc(t)}" data-lv="">${bkLook(t)}</span>`; },
  table(rows) { return `<div class="ps-tbw"><table class="ps-tb">${rows.map((r, i) => `<tr>${r.map((c, j) => i && j ? `<td>${this.line(c)}</td>` : `<th class="zhw">${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>`; },
  cards() {
    const s = this.state(this.id), ok = this.known(); let sec = null, out = '';
    this.items.forEach((x, i) => {
      if (x.sec !== sec) { out += `${sec === null ? '' : '</div>'}<div class="ps-head"><h3 class="ps-sec zhw">${esc(x.sec)}</h3><button class="btn sm ghost" onclick="PS.review('g',${i})">Ôn nhóm này</button></div><div class="ps-grid">`; sec = x.sec; }
      const open = s.open.has(i);
      out += `<div class="ps-card ${open ? 'open' : ''} ${ok.has(x.title) ? 'ok' : ''}">
        <div class="ps-top" onclick="PS.toggle(${i})"><b class="zhw">${esc(x.title)}</b>${x.py ? `<span class="ps-py">${esc(x.py)}</span>` : ''}</div>
        ${open ? `<div class="ps-in">
          ${x.vi ? `<p class="ps-vi">${esc(x.vi)}</p>` : ''}${x.syn.length ? `<p class="ps-syn">Đồng nghĩa: <span class="zhw">${x.syn.map(esc).join('、')}</span></p>` : ''}
          ${x.expl.map(p => `<p class="ps-expl">${this.line(p)}</p>`).join('')}
          ${x.coll.map(p => `<p class="ps-coll">${this.line(p)}</p>`).join('')}
          ${x.table ? this.table(x.table) : ''}
          <ol>${x.ex.map((p, k) => `<li>${this.line(p)} <button class="say" data-t="${esc(p)}" onclick="TTS.speak(this.dataset.t)">🔊</button>${x.tr[k] ? `<div class="ps-tr">${esc(x.tr[k])}</div>` : ''}</li>`).join('')}</ol>
          <button class="btn sm primary" onclick="PS.review('c',${i})">Ôn thẻ này</button>
          <button class="btn sm ${ok.has(x.title) ? 'primary' : 'ghost'}" onclick="PS.mark(${i})">${ok.has(x.title) ? '✓ Đã thuộc' : 'Đã thuộc'}</button></div>` : ''}
      </div>`;
    });
    return `<div class="ps-deck">${this.hasDeck() ? `<button class="btn primary grow" onclick="go('deck/${this.deckId()}')">📚 Mở bộ flashcard</button><button class="btn ghost" onclick="zrDropDeck('gp-${this.id}')">✕ Bỏ bộ</button>` : '<button class="btn primary grow" onclick="PS.mkDeck()">🃏 Tạo bộ flashcard</button>'}</div><div class="ps-bar"><span class="muted">${this.items.length} cấu trúc · đã thuộc ${this.items.filter(x => ok.has(x.title)).length}</span><span class="row" style="gap:8px"><button class="btn sm ghost" onclick="PS.all()">${s.open.size ? 'Đóng tất cả' : 'Mở tất cả'}</button><button class="btn sm primary" onclick="PS.review('all')">Ôn cả bài</button></span></div>${out}</div>`;
  },

  /* ---------- Bài tập: chọn phạm vi (thẻ, nhóm, cả bài), dạng bài và số câu ---------- */
  shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  TYPES: [['mix', 'Trộn các dạng'], ['fill', 'Chọn điền chỗ trống'], ['write', 'Tự gõ chỗ trống'], ['vi', 'Nghĩa tiếng Việt'], ['mean', 'Đoán theo cách dùng'], ['syn', 'Từ đồng nghĩa'], ['order', 'Ghép câu'], ['trans', 'Dịch Việt → Trung']],
  scope() { const s = this.state(this.id), f = s.scope; return this.items.map((_, i) => i).filter(i => !f || (f.kind === 'c' ? i === f.i : this.items[i].sec === this.items[f.i].sec)); },
  review(kind, i) {
    const s = this.state(this.id); s.scope = kind === 'all' ? null : { kind, i }; s.mode = 'quiz'; s.quiz = null; this.paint();
    const b = document.querySelector('#psbox'); b && b.scrollIntoView();
  },
  setScope(v) { this.state(this.id).scope = v === 'all' ? null : { kind: v[0], i: +v.slice(1) }; this.paint(); },
  setNum(n) { this.state(this.id).num = n; this.paint(); },
  options(i, key = 'title') {
    const me = this.items[i];
    const others = this.shuffle(this.items.filter(x => x.title !== me.title && x[key] && x[key] !== me[key]));
    others.sort((a, b) => (b.sec === me.sec) - (a.sec === me.sec));
    return this.shuffle([me.title, ...others.slice(0, 3).map(x => x.title)]);
  },
  words(sentence) {
    const d = document.createElement('div'); d.innerHTML = bkLook(sentence);
    d.querySelectorAll('rt').forEach(x => x.remove());
    return [...d.querySelectorAll('.rw')].map(x => x.textContent).filter(Boolean);
  },
  // Phần chữ cần gõ / chỗ trống của một câu
  hole(sentence, title) { const ks = this.keys(title).filter(k => sentence.includes(k)); return ks.length ? { text: this.blank(sentence, title), ans: ks.sort((a, b) => sentence.indexOf(a) - sentence.indexOf(b)) } : null; },
  // Tất cả câu hỏi làm được của một thẻ theo một dạng
  build(type, i) {
    const x = this.items[i], out = [], add = q => out.push({ type, i, ...q });
    const hide = t => this.keys(x.title).reduce((v, k) => v.split(k).join('\u0001'), t);
    if (type === 'fill' || type === 'write') x.ex.forEach(e => { const h = this.hole(e, x.title); if (h) add({ text: h.text, ans: h.ans, full: e }); });
    else if (type === 'vi') { if (x.vi) add({ text: x.vi }); }
    else if (type === 'mean') { if (x.expl.length) add({ text: hide(x.expl.join(' ')) }); }
    else if (type === 'syn') x.syn.forEach(y => add({ text: y }));
    else x.ex.forEach((e, k) => { if (type === 'trans' && !x.tr[k]) return; const w = this.words(e); if (w.length >= 4 && w.length <= (type === 'trans' ? 30 : 18)) add({ full: e, w, hint: type === 'trans' ? x.tr[k] : '' }); });
    return out;
  },
  make(type, num) {
    const ok = this.known(), types = type === 'mix' ? this.TYPES.slice(1).map(t => t[0]) : [type];
    // mỗi thẻ: các câu xếp xen kẽ dạng bài; lấy lần lượt mỗi thẻ một câu để phủ đều, thẻ chưa thuộc trước
    const piles = this.scope().map(i => {
      const by = this.shuffle(types.map(t => this.shuffle(this.build(t, i))).filter(a => a.length)), pile = [];
      for (let k = 0; by.some(a => a[k]); k++) by.forEach(a => a[k] && pile.push(a[k]));
      return { i, pile };
    }).filter(p => p.pile.length);
    const order = this.shuffle(piles).sort((a, b) => ok.has(this.items[a.i].title) - ok.has(this.items[b.i].title)), qs = [];
    const max = num || order.reduce((n, p) => n + p.pile.length, 0);
    for (let k = 0; qs.length < max && order.some(p => p.pile[k]); k++) for (const p of order) if (p.pile[k] && qs.length < max) qs.push(p.pile[k]);
    return this.shuffle(qs).map(q => ({ ...q, ...this.fresh(q) }));
  },
  fresh(q) {
    const order = q.type === 'order' || q.type === 'trans';
    return { done: false, right: false, chosen: '', typed: '', pick: order ? [] : undefined, pool: order ? this.shuffle(q.w.map((t, k) => ({ t, k }))) : undefined, opts: order || q.type === 'write' ? null : this.options(q.i, q.type === 'vi' ? 'vi' : 'title') };
  },
  async start(type) {
    if (window.ZH && !ZH.dict) { toast('Đang tải từ điển…'); await ZH.loadDict(); }
    const s = this.state(this.id), qs = this.make(type, s.num === undefined ? 10 : s.num);
    if (!qs.length) return toast('Phần này chưa đủ dữ liệu cho dạng bài này');
    s.quiz = { type, qs, n: 0 }; this.paint();
  },
  say(q) { TTS.speak(q.full || this.items[q.i].title); },
  again(Q) {
    const q = Q.qs[Q.n];
    if (!q.right) requeue(Q.qs, Q.n, this.fresh(q));
  },
  answer(k) {
    const Q = this.state(this.id).quiz, q = Q.qs[Q.n]; if (q.done) return;
    q.done = true; q.chosen = q.opts[k]; q.right = q.chosen === this.items[q.i].title; this.again(Q); this.paint(); this.say(q);
  },
  write() {
    const Q = this.state(this.id).quiz, q = Q.qs[Q.n], el = document.querySelector('#psin'); if (q.done || !el || !el.value.trim()) return;
    const clean = t => t.replace(/[\s\p{P}\p{S}]/gu, '');
    q.typed = el.value; q.done = true; q.right = clean(q.typed) === q.ans.join(''); this.again(Q); this.paint(); this.say(q);
  },
  pick(k) { const Q = this.state(this.id).quiz, q = Q.qs[Q.n]; if (q.done || q.pick.includes(k)) return; q.pick.push(k); if (q.pick.length === q.w.length) this.check(); else this.paint(); },
  unpick(k) { const Q = this.state(this.id).quiz, q = Q.qs[Q.n]; if (q.done) return; q.pick = q.pick.filter(x => x !== k); this.paint(); },
  check() {
    const Q = this.state(this.id).quiz, q = Q.qs[Q.n]; if (q.done) return;
    q.done = true; q.right = q.pick.map(k => q.w[k]).join('') === q.w.join(''); this.again(Q); this.paint(); this.say(q);
  },
  next() { const Q = this.state(this.id).quiz; if (Q && Q.qs[Q.n] && Q.qs[Q.n].done) { Q.n++; this.paint(); } },
  redo() { const Q = this.state(this.id).quiz; Q.qs = Q.qs.filter(q => !q.right && !q.again).map(q => ({ ...q, queued: false, bad: false, ...this.fresh(q) })); Q.n = 0; this.paint(); },
  quit() { this.state(this.id).quiz = null; this.paint(); },
  move(d) { const Q = this.state(this.id).quiz; if (Q && Q.n + d >= 0) { Q.n += d; this.paint(); } },
  menu() {
    const s = this.state(this.id), f = s.scope, num = s.num === undefined ? 10 : s.num, idx = this.scope();
    const secs = this.items.map((x, i) => [x.sec, i]).filter(([sec], k, a) => a.findIndex(b => b[0] === sec) === k);
    const cur = !f ? 'all' : f.kind === 'g' ? 'g' + secs.find(([sec]) => sec === this.items[f.i].sec)[1] : 'c' + f.i;
    const opt = (v, t) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(t)}</option>`;
    const types = this.TYPES.filter(([k]) => k === 'mix' || idx.some(i => this.build(k, i).length));
    const total = types.filter(([k]) => k !== 'mix').reduce((n, [k]) => n + idx.reduce((m, i) => m + this.build(k, i).length, 0), 0);
    return `<div class="ps-pick"><label>Ôn phần<select onchange="PS.setScope(this.value)">${opt('all', `Cả bài (${this.items.length} thẻ)`)}${secs.map(([sec, i]) => opt('g' + i, 'Nhóm ' + sec)).join('')}${this.items.map((x, i) => opt('c' + i, 'Thẻ ' + x.title)).join('')}</select></label>
      <div>Số câu<div class="ps-num">${[5, 10, 20, 30, 0].map(n => `<button class="${n === num ? 'on' : ''}" onclick="PS.setNum(${n})">${n || `Tất cả (${total})`}</button>`).join('')}</div></div></div>
      <div class="ps-menu">${types.map(([k, t]) => `<button onclick="PS.start('${k}')"><b>${t}</b></button>`).join('')}</div>`;
  },
  quiz() {
    const Q = this.state(this.id).quiz;
    if (!Q) return this.menu();
    if (Q.n >= Q.qs.length) {
      const first = Q.qs.filter(q => !q.again), right = first.filter(q => q.right).length;
      return `<div class="card center ps-q"><h3>Đúng ${right}/${first.length}</h3><div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">${right < first.length ? '<button class="btn primary" onclick="PS.redo()">Ôn tập các câu sai</button>' : ''}<button class="btn ghost" onclick="PS.start('${Q.type}')">Làm lượt mới</button><button class="btn ghost" onclick="PS.quit()">Chọn lại</button></div></div>`;
    }
    const q = Q.qs[Q.n], x = this.items[q.i];
    const gap = t => esc(t).split('\u0001').join('<span class="ps-gap">＿＿</span>');
    const label = { fill: 'Chọn từ điền vào chỗ trống', write: 'Gõ phần còn thiếu', vi: 'Từ, cấu trúc nào có nghĩa này?', mean: 'Đọc giải thích, chọn từ hoặc cấu trúc', syn: 'Từ nào đồng nghĩa với từ này?', order: 'Ghép thành câu', trans: 'Dịch sang tiếng Trung bằng cách ghép từ' }[q.type];
    let ask;
    if (q.type === 'order' || q.type === 'trans') ask = `${q.hint ? `<div class="ps-ask">${esc(q.hint)}</div>` : ''}<div class="ps-line zhw">${q.pick.map(k => `<button class="ps-tk" onclick="PS.unpick(${k})">${esc(q.w[k])}</button>`).join('') || '<span class="muted small">Chạm từ bên dưới</span>'}</div>
      <div class="ps-pool zhw">${q.pool.map(p => `<button class="ps-tk" ${q.pick.includes(p.k) ? 'disabled' : ''} onclick="PS.pick(${p.k})">${esc(p.t)}</button>`).join('')}</div>`;
    else if (q.type === 'write') ask = `<div class="ps-ask zhw">${gap(q.text)}</div>${x.vi ? `<div class="muted">${esc(x.vi)}</div>` : ''}
      <div class="row" style="gap:8px"><input id="psin" class="ps-in-w zhw grow" autocomplete="off" ${q.done ? 'disabled' : ''} value="${esc(q.typed)}" onkeydown="if(event.key==='Enter'&&!event.isComposing){event.preventDefault();event.stopPropagation();PS.write()}">${q.done ? '' : '<button class="btn primary" onclick="PS.write()">Kiểm tra</button>'}</div>`;
    else ask = `<div class="ps-ask ${q.type === 'vi' ? '' : 'zhw'}">${gap(q.text)}</div>
      <div class="ps-opts">${q.opts.map((o, k) => `<button class="zhw ${q.done ? (o === x.title ? 'right' : o === q.chosen ? 'wrong' : '') : ''}" onclick="PS.answer(${k})">${esc(o)}</button>`).join('')}</div>`;
    const tr = q.full ? x.tr[x.ex.indexOf(q.full)] : '';
    return `<div class="card ps-q"><div class="row" style="justify-content:space-between;align-items:center"><span class="muted">Câu ${Q.n + 1}/${Q.qs.length}</span><button class="btn sm ghost" onclick="PS.quit()">Thoát</button></div><div class="small muted">${label}</div>${ask}
      ${q.done ? `<div class="ps-fb ${q.right ? 'right' : 'wrong'}"><b>${q.right ? 'Đúng rồi' : 'Chưa đúng'}</b> · <b class="zhw">${esc(x.title)}</b>${x.vi ? ' · ' + esc(x.vi) : ''}
        ${q.full ? `<div>${this.line(q.full)} <button class="say" data-t="${esc(q.full)}" onclick="TTS.speak(this.dataset.t)">🔊</button></div>${tr ? `<div class="ps-tr">${esc(tr)}</div>` : ''}` : ''}
        ${x.expl.map(p => `<div class="small">${this.line(p)}</div>`).join('')}</div>
        <button class="btn primary block" onclick="PS.next()">${Q.n + 1 < Q.qs.length ? 'Câu tiếp' : 'Xem kết quả'}</button>` : ''}</div>` + (QNav.go = d => PS.move(d), qnavHtml(Q.n));
  }
};
// Enter = câu tiếp
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !document.querySelector('#psbox .ps-fb')) return;
  e.preventDefault(); PS.next();
});
