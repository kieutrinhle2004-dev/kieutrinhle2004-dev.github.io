/* ===== Cấu trúc câu trong bài đọc (mục Tư liệu): thẻ ôn + bài tập ===== */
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
        cur = { sec, title: t, py, expl: [], coll: [], ex: [] }; items.push(cur);
      } else if (b.p && cur) {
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
    return `<div id="psbox">${this.body()}</div>`;
  },
  body() {
    const s = this.state(this.id);
    return `<div class="ps-seg">${[['cards', 'Thẻ cấu trúc'], ['quiz', 'Bài tập ôn']].map(([k, v]) => `<button class="${s.mode === k ? 'on' : ''}" onclick="PS.mode('${k}')">${v}</button>`).join('')}</div>`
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
  toggle(i) { const o = this.state(this.id).open; o.has(i) ? o.delete(i) : o.add(i); this.paint(); },
  all() { const o = this.state(this.id).open; if (o.size) o.clear(); else this.items.forEach((_, i) => o.add(i)); this.paint(); },
  line(t) { return `<span class="zhw ps-zh" data-lk="${esc(t)}" data-lv="">${bkLook(t)}</span>`; },
  cards() {
    const s = this.state(this.id), ok = this.known(); let sec = null, out = '';
    this.items.forEach((x, i) => {
      if (x.sec !== sec) { out += `${sec === null ? '' : '</div>'}<h3 class="ps-sec zhw">${esc(x.sec)}</h3><div class="ps-grid">`; sec = x.sec; }
      const open = s.open.has(i);
      out += `<div class="ps-card ${open ? 'open' : ''} ${ok.has(x.title) ? 'ok' : ''}">
        <div class="ps-top" onclick="PS.toggle(${i})"><b class="zhw">${esc(x.title)}</b>${x.py ? `<span class="ps-py">${esc(x.py)}</span>` : ''}</div>
        ${open ? `<div class="ps-in">
          ${x.expl.map(p => `<p class="ps-expl">${this.line(p)}</p>`).join('')}
          ${x.coll.map(p => `<p class="ps-coll">${this.line(p)}</p>`).join('')}
          <ol>${x.ex.map(p => `<li>${this.line(p)} <button class="say" data-t="${esc(p)}" onclick="TTS.speak(this.dataset.t)">🔊</button></li>`).join('')}</ol>
          <button class="btn sm ${ok.has(x.title) ? 'primary' : 'ghost'}" onclick="PS.mark(${i})">${ok.has(x.title) ? '✓ Đã thuộc' : 'Đã thuộc'}</button></div>` : ''}
      </div>`;
    });
    return `<div class="ps-bar"><span class="muted">${this.items.length} cấu trúc · đã thuộc ${this.items.filter(x => ok.has(x.title)).length}</span><button class="btn sm ghost" onclick="PS.all()">${s.open.size ? 'Đóng tất cả' : 'Mở tất cả'}</button></div>${out}</div>`;
  },

  /* ---------- Bài tập: điền cấu trúc · nhận ra cấu trúc qua giải thích · ghép câu ---------- */
  shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  options(i) {
    const me = this.items[i];
    const others = this.shuffle(this.items.filter(x => x.title !== me.title));
    others.sort((a, b) => (b.sec === me.sec) - (a.sec === me.sec));
    return this.shuffle([me.title, ...others.slice(0, 3).map(x => x.title)]);
  },
  words(sentence) {
    const d = document.createElement('div'); d.innerHTML = bkLook(sentence);
    d.querySelectorAll('rt').forEach(x => x.remove());
    return [...d.querySelectorAll('.rw')].map(x => x.textContent).filter(Boolean);
  },
  make(type) {
    const ok = this.known(), qs = [];
    this.items.forEach((x, i) => {
      if (type === 'fill') {
        const c = this.shuffle(x.ex).map(e => ({ e, b: this.blank(e, x.title) })).find(o => o.b);
        if (c) qs.push({ type, i, text: c.b, full: c.e });
      } else if (type === 'mean') {
        if (x.expl.length) qs.push({ type, i, text: this.keys(x.title).reduce((t, k) => t.split(k).join('\u0001'), x.expl.join(' ')) });
      } else {
        const c = this.shuffle(x.ex).map(e => ({ e, w: this.words(e) })).find(o => o.w.length >= 4 && o.w.length <= 18);
        if (c) qs.push({ type, i, full: c.e, w: c.w, pool: this.shuffle(c.w.map((t, k) => ({ t, k }))), pick: [] });
      }
    });
    // Cấu trúc chưa thuộc làm trước
    return this.shuffle(qs).sort((a, b) => ok.has(this.items[a.i].title) - ok.has(this.items[b.i].title)).slice(0, 10)
      .map(q => ({ ...q, opts: q.type === 'order' ? null : this.options(q.i), done: false, right: false }));
  },
  async start(type) {
    if (type === 'order' && window.ZH && !ZH.dict) { toast('Đang tải từ điển…'); await ZH.loadDict(); }
    const qs = this.make(type);
    if (!qs.length) return toast('Bài này chưa đủ dữ liệu cho dạng bài này');
    this.state(this.id).quiz = { type, qs, n: 0 }; this.paint();
  },
  again(Q) {
    const q = Q.qs[Q.n];
    if (!q.right) requeue(Q.qs, Q.n, { done: false, chosen: '', right: false, pick: q.pick && [], opts: q.opts && this.shuffle(q.opts) });
  },
  answer(k) {
    const Q = this.state(this.id).quiz, q = Q.qs[Q.n]; if (q.done) return;
    q.done = true; q.chosen = q.opts[k]; q.right = q.chosen === this.items[q.i].title; this.again(Q); this.paint();
  },
  pick(k) { const Q = this.state(this.id).quiz, q = Q.qs[Q.n]; if (q.done || q.pick.includes(k)) return; q.pick.push(k); if (q.pick.length === q.w.length) this.check(); else this.paint(); },
  unpick(k) { const Q = this.state(this.id).quiz, q = Q.qs[Q.n]; if (q.done) return; q.pick = q.pick.filter(x => x !== k); this.paint(); },
  check() {
    const Q = this.state(this.id).quiz, q = Q.qs[Q.n]; if (q.done) return;
    q.done = true; q.right = q.pick.map(k => q.w[k]).join('') === q.w.join(''); this.again(Q); this.paint();
  },
  next() { const Q = this.state(this.id).quiz; if (Q && Q.qs[Q.n] && Q.qs[Q.n].done) { Q.n++; this.paint(); } },
  redo() { const Q = this.state(this.id).quiz; Q.qs = Q.qs.filter(q => !q.right && !q.again).map(q => ({ ...q, queued: false, done: false, chosen: '', pick: q.pick && [] })); Q.n = 0; this.paint(); },
  quit() { this.state(this.id).quiz = null; this.paint(); },
  move(d) { const Q = this.state(this.id).quiz; if (Q && Q.n + d >= 0) { Q.n += d; this.paint(); } },
  quiz() {
    const Q = this.state(this.id).quiz;
    if (!Q) return `<div class="ps-menu">${[['fill', 'Điền cấu trúc', 'Chọn cấu trúc đúng cho chỗ trống trong câu'], ['mean', 'Đoán theo cách dùng', 'Đọc giải thích, chọn cấu trúc'], ['order', 'Ghép câu', 'Chạm các từ theo đúng thứ tự']].map(([k, t, d]) => `<button onclick="PS.start('${k}')"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`;
    if (Q.n >= Q.qs.length) {
      const first = Q.qs.filter(q => !q.again), right = first.filter(q => q.right).length;
      return `<div class="card center ps-q"><h3>Đúng ${right}/${first.length}</h3><div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">${right < first.length ? '<button class="btn primary" onclick="PS.redo()">Ôn tập các câu sai</button>' : ''}<button class="btn ghost" onclick="PS.start('${Q.type}')">Làm lượt mới</button><button class="btn ghost" onclick="PS.quit()">Chọn dạng khác</button></div></div>`;
    }
    const q = Q.qs[Q.n], x = this.items[q.i];
    const gap = t => esc(t).split('\u0001').join('<span class="ps-gap">＿＿</span>');
    let ask;
    if (q.type === 'order') ask = `<div class="ps-line zhw">${q.pick.map(k => `<button class="ps-tk" onclick="PS.unpick(${k})">${esc(q.w[k])}</button>`).join('') || '<span class="muted small">Chạm từ bên dưới</span>'}</div>
      <div class="ps-pool zhw">${q.pool.map(p => `<button class="ps-tk" ${q.pick.includes(p.k) ? 'disabled' : ''} onclick="PS.pick(${p.k})">${esc(p.t)}</button>`).join('')}</div>`;
    else ask = `<div class="ps-ask zhw">${gap(q.text)}</div>
      <div class="ps-opts">${q.opts.map((o, k) => `<button class="zhw ${q.done ? (o === x.title ? 'right' : o === q.chosen ? 'wrong' : '') : ''}" onclick="PS.answer(${k})">${esc(o)}</button>`).join('')}</div>`;
    return `<div class="card ps-q"><div class="row" style="justify-content:space-between;align-items:center"><span class="muted">Câu ${Q.n + 1}/${Q.qs.length}</span><button class="btn sm ghost" onclick="PS.quit()">Thoát</button></div>${ask}
      ${q.done ? `<div class="ps-fb ${q.right ? 'right' : 'wrong'}"><b>${q.right ? 'Đúng rồi' : 'Chưa đúng'}</b> · <b class="zhw">${esc(x.title)}</b>
        ${q.full ? `<div>${this.line(q.full)} <button class="say" data-t="${esc(q.full)}" onclick="TTS.speak(this.dataset.t)">🔊</button></div>` : ''}
        ${x.expl.map(p => `<div class="small">${this.line(p)}</div>`).join('')}</div>
        <button class="btn primary block" onclick="PS.next()">${Q.n + 1 < Q.qs.length ? 'Câu tiếp' : 'Xem kết quả'}</button>` : ''}</div>` + (QNav.go = d => PS.move(d), qnavHtml(Q.n));
  }
};
// Enter = câu tiếp
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !document.querySelector('#psbox .ps-fb')) return;
  e.preventDefault(); PS.next();
});
