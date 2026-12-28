/* ===== Thư mục ở mọi trang: đổi tên, sắp thứ tự, chuyển sang thư mục khác =====
   FoldEdit = phần dùng chung (chọn, kéo thả, hoàn tác, bảng ✎). Mỗi trang một bản riêng:
   DeckMove: bộ từ ở Từ vựng và Thành ngữ. Thư mục = d.cat · nhóm (chỉ tiếng Trung) = d.vg, thành ngữ thì d.kind = 'idiom' · thứ tự = d.ord ·
             thứ tự thư mục = ST.settings.vcat = { nhóm: [tên…] }
   ReadMove: bài đọc trong một cuốn · BookMove: các cuốn ở Luyện đọc (dữ liệu: xem RF) · SetMove: bài Luyện dịch (s.tag, thứ tự ST.settings.tcat) */
'use strict';
const NOCAT = 'Bộ từ khác';
const vgHome = d => d.seed ? 'seed' : /^dk/.test(d.id) ? 'read' : 'mine';
const vgOf = d => d.kind === 'idiom' ? 'idiom' : LANG !== 'zh' ? '' : d.vg || vgHome(d);
// Danh sách bộ → { thư mục: [bộ…] } theo thứ tự chị đã xếp
function deckFolders(decks, g) { return foldersOf(decks, d => d.cat || NOCAT, (ST.settings.vcat || {})[g || 'all']); }
// Gom theo thư mục, trong thư mục xếp theo ord, thư mục xếp theo danh sách tên đã lưu; chưa xếp thì giữ thứ tự gốc
function foldersOf(items, key, names) {
  const m = new Map(); items.forEach(d => { const c = key(d); m.has(c) || m.set(c, []); m.get(c).push(d); });
  const by = (l, v) => l.map((d, i) => [d, v(d), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
  const at = c => { const i = (names || []).indexOf(c); return i < 0 ? 1e6 : i; };
  return by([...m], e => at(e[0])).map(([c, l]) => [c, by(l, d => d.ord || 1e6)]);
}
const vgDecks = g => g === 'idiom' ? idiomDecks() : LANG === 'zh' ? vGroupDecks(g) : vocabDecks();

const FoldEdit = {
  nm: '', unit: 'bộ', main: '#vmain', on: false, sel: null, hist: null, g: '', at: '',
  // Mỗi trang tự khai: F() thư mục [[khoá, [mục…]]…] · card(x) · obj(id) · keep/conf dữ liệu cần cho hoàn tác · put(ids, khoá, g) · order(khoá…) · setName · page()
  F(g = this.g) { return []; },
  label(c) { return c; },
  groups() { return []; },
  page() { route(); },
  start(id) { this.on = true; this.at = location.hash; this.sel = new Set(id ? [id] : []); this.hist = []; VQ = ''; this.page(); },
  quit() { this.on = false; this.sel = new Set(); this.hist = []; },
  stop() { this.quit(); this.page(); },
  pick(id) { this.sel.has(id) ? this.sel.delete(id) : this.sel.add(id); this.paint(); },
  pickAll(c) { const ids = this.ids(c); const all = ids.every(i => this.sel.has(i)); ids.forEach(i => all ? this.sel.delete(i) : this.sel.add(i)); this.paint(); },
  ids(c) { return this.F().filter(f => c === undefined || f[0] === c).flatMap(f => f[1]).map(d => d.id); },
  hint: 'Chạm để chọn, kéo ⠿ để sắp xếp',
  paint() {
    $$('.dm-card').forEach(x => { const on = this.sel.has(x.dataset.id); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    const b = $('#dmbar'); if (!b) return; const n = this.sel.size;
    b.innerHTML = `<span class="grow">${n ? `Đã chọn ${n} ${this.unit}` : this.hint}</span>${this.hist.length ? `<button class="btn sm" onclick="${this.nm}.undo()">↶ Hoàn tác</button>` : ''}${this.ask ? `<button class="btn sm primary" ${n ? '' : 'disabled'} onclick="${this.nm}.ask()">Chuyển vào…</button>` : ''}<button class="btn sm" onclick="${this.nm}.stop()">Xong</button>`;
  },
  // Nút trên trang lúc bình thường: "Sắp xếp" cả trang và ✎ cạnh tên thư mục
  btn() { return `<button class="btn sm ghost" onclick="${this.nm}.start()">Sắp xếp</button>`; },
  head(c) { return `<h3 class="fd-t" data-c="${esc(c)}" onclick="${this.nm}.menu(this.dataset.c)">${esc(this.label(c))}</h3>${this.pen(c)}`; },
  pen(c) { return `<button class="fd-ed" data-c="${esc(c)}" onclick="${this.nm}.menu(this.dataset.c)" title="Đổi tên, sắp xếp thư mục" aria-label="Đổi tên, sắp xếp thư mục ${esc(this.label(c))}">✎</button>`; },
  // HTML các thư mục khi đang sắp xếp
  html(folders, g) {
    this.g = g;
    return folders.map(([c, ds], i) => `<section class="dm-f" data-c="${esc(c)}"><div class="cat-h"><h3>${esc(this.label(c))}</h3><button class="fd-ed" data-a="name" title="Đổi tên" aria-label="Đổi tên thư mục ${esc(this.label(c))}">✎</button><span class="small muted">${ds.length} ${this.unit}</span><span class="grow"></span>
      <button class="btn sm ghost" data-a="all">Chọn hết</button><span class="fd-ud"><button class="btn sm ghost" data-a="up" aria-label="Đưa thư mục lên" title="Đưa thư mục lên" ${i ? '' : 'disabled'}>↑</button><button class="btn sm ghost" data-a="down" aria-label="Đưa thư mục xuống" title="Đưa thư mục xuống" ${i < folders.length - 1 ? '' : 'disabled'}>↓</button></span></div>
      ${this.cards(ds)}</section>`).join('');
  },
  grid: 'sq-grid',
  cards(ds) { return `<div class="${this.grid}">${ds.map((d, i) => `<div class="dm-card ${this.rows ? 'dm-r' : ''}" role="button" tabindex="0" data-id="${esc(d.id)}">${this.card(d, i)}<i class="dm-ck">✓</i><i class="dm-h" title="Kéo để sắp xếp">⠿</i></div>`).join('')}</div>`; },
  wire() {
    const m = $(this.main); m.classList.add('dm'); m.insertAdjacentHTML('beforeend', '<div id="dmbar" class="dmbar"></div>'); this.paint();
    m.querySelectorAll('.dm-card > button').forEach(b => { b.removeAttribute('onclick'); b.tabIndex = -1; });
    m.addEventListener('click', e => {
      if (this.moved) { this.moved = false; e.stopPropagation(); return; }
      const a = e.target.closest('[data-a]'), c = e.target.closest('.dm-card');
      if (a) { const f = a.closest('.dm-f').dataset.c; a.dataset.a === 'all' ? this.pickAll(f) : a.dataset.a === 'name' ? this.menu(f) : this.shift(f, a.dataset.a === 'up' ? -1 : 1); }
      else if (c) this.pick(c.dataset.id);
    });
    m.addEventListener('keydown', e => { const c = e.target.closest('.dm-card'); if (c && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); this.pick(c.dataset.id); } });
    m.addEventListener('pointerdown', e => {
      const c = e.target.closest('.dm-card'); if (!c || e.button || (e.pointerType !== 'mouse' && !e.target.closest('.dm-h'))) return;
      e.preventDefault(); this.drag(c, e);
    });
  },
  drag(card, e0) {
    const id = card.dataset.id, x0 = e0.clientX, y0 = e0.clientY; let ghost = null, to = null, x = x0, y = y0, raf = 0;
    const clear = () => $$('.dm-pre,.dm-aft,.dm-in').forEach(n => n.classList.remove('dm-pre', 'dm-aft', 'dm-in'));
    const ids = () => this.sel.has(id) ? this.ids().filter(i => this.sel.has(i)) : [id];
    const aim = () => {
      clear(); to = null; const el = document.elementFromPoint(x, y); if (!el) return;
      const st = el.closest('.vg-road .th-st'), c = el.closest('.dm-card'), f = el.closest('.dm-f');
      if (st) { const g = st.dataset.g; if (g && g !== 'new' && g !== this.g) { to = { g }; st.classList.add('dm-in'); } }
      else if (c && f) { const r = c.getBoundingClientRect(), aft = this.rows ? y > r.top + r.height / 2 : x > r.left + r.width / 2; if (c.dataset.id !== id) { to = { c: f.dataset.c, at: c.dataset.id, aft }; c.classList.add(aft ? 'dm-aft' : 'dm-pre'); } }
      else if (f) { to = { c: f.dataset.c }; f.classList.add('dm-in'); }
    };
    const tick = () => { const d = y < 70 ? -12 : y > innerHeight - 130 ? 12 : 0; if (d) { scrollBy(0, d); aim(); } raf = requestAnimationFrame(tick); };
    const move = e => {
      if (e.pointerId !== e0.pointerId) return; x = e.clientX; y = e.clientY;
      if (!ghost) {
        if (Math.hypot(x - x0, y - y0) < 6) return;
        const r = card.getBoundingClientRect(); ghost = card.cloneNode(true); ghost.classList.add('dm-ghost'); ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
        const n = ids().length; if (n > 1) ghost.insertAdjacentHTML('beforeend', `<b class="dm-n">${n} ${this.unit}</b>`);
        document.body.appendChild(ghost); ids().forEach(i => { const q = $(`.dm-card[data-id="${CSS.escape(i)}"]`); q && q.classList.add('dm-off'); }); raf = requestAnimationFrame(tick);
      }
      ghost.style.transform = `translate(${x - ghost.offsetWidth / 2}px,${y - 40}px) rotate(1.5deg)`; aim();
    };
    const end = e => {
      if (e.pointerId !== e0.pointerId) return;
      removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); cancelAnimationFrame(raf);
      if (!ghost) return; ghost.remove(); clear(); $$('.dm-off').forEach(n => n.classList.remove('dm-off'));
      this.moved = true; setTimeout(() => { this.moved = false; }, 60);
      if (e.type === 'pointercancel' || !to) return;
      this.move(ids(), to.g ? null : to.c, to.g || this.g, to);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  },
  /* ---------- Thay đổi dữ liệu ---------- */
  snap(ids) {
    this.hist = this.hist || [];
    this.hist.push({ d: ids.map(i => { const o = this.obj(i); return [i, this.keep.map(k => o[k])]; }), v: JSON.stringify(ST.settings[this.conf] || {}) }); if (this.hist.length > 30) this.hist.shift();
  },
  done(msg) { save(); if (msg) toast(msg); this.page(); },
  // Chuyển các mục vào thư mục cat của nhóm g; pos = { at: mục đứng cạnh, aft: đặt sau } khi kéo thả. cat = null: giữ nguyên tên thư mục
  move(ids, cat, g = this.g, pos) {
    const all = [...new Set([...ids, ...this.F(g).flatMap(f => f[1]).map(d => d.id)])]; this.snap(all);
    const sig = i => { const o = this.obj(i); return JSON.stringify([this.where(o), o.ord || 0]); }, old = new Map(all.map(i => [i, sig(i)])), from = new Set(ids.map(i => this.where(this.obj(i))[0]));
    const list = c => ((this.F(g).find(f => f[0] === c) || [c, []])[1]).map(d => d.id), was = pos && pos.at ? list(cat) : [];
    for (const i of ids) { const o = this.obj(i); this.put(o, cat, g); delete o.ord; }
    for (const c of new Set(ids.map(i => this.where(this.obj(i))[1]))) {
      const L = list(c), mv = ids.filter(i => L.includes(i)), rest = L.filter(i => !mv.includes(i));
      let k = rest.length; if (pos && pos.at && c === cat) { let p = was.indexOf(pos.at); while (p >= 0 && mv.includes(was[p])) p--; k = p < 0 ? 0 : rest.indexOf(was[p]) + (was[p] !== pos.at || pos.aft ? 1 : 0); }
      rest.splice(k, 0, ...mv); rest.forEach((i, n) => { this.obj(i).ord = n + 1; });
    }
    let ch = 0; all.forEach(i => { if (old.get(i) !== sig(i)) { touch(this.obj(i)); ch++; } });
    if (!ch) { this.hist.pop(); return; }
    this.sel = new Set();
    const G = from.size === 1 && from.has(g) ? null : this.groups().find(x => x[0] === g);
    this.done(pos && pos.at ? '' : `Đã chuyển ${ids.length} ${this.unit} vào ${[G && G[1], cat !== null && this.label(cat, g)].filter(Boolean).join(' › ')}`);
  },
  undo() {
    const h = this.hist.pop(); if (!h) return;
    for (const [i, v] of h.d) { const o = this.obj(i); let c = 0; this.keep.forEach((k, n) => { if (o[k] !== v[n]) { c = 1; if (v[n] === undefined) delete o[k]; else o[k] = v[n]; } }); if (c) touch(o); }
    if (h.v !== JSON.stringify(ST.settings[this.conf] || {})) this.setConf(JSON.parse(h.v));
    this.done('Đã hoàn tác');
  },
  setConf(v) { ST.settings[this.conf] = v; ST.settings.u = Date.now(); },
  keys() { return this.F().map(x => x[0]); },
  shift(c, d) { const L = this.keys(), i = L.indexOf(c); if (!L[i + d]) return; this.snap([]); [L[i], L[i + d]] = [L[i + d], L[i]]; this.order(L); this.done(); },
  // Đổi tên: trùng tên thư mục khác thì gộp vào thư mục đó
  rename(c, n) {
    const F = this.F(), ds = F.find(x => x[0] === c)[1], hit = F.find(x => x[0] !== c && this.label(x[0]) === n); this.snap(ds.map(d => d.id));
    if (hit) { const k = hit[1].length; hit[1].forEach((d, i) => { if (d.ord !== i + 1) { d.ord = i + 1; touch(d); } }); ds.forEach((d, i) => { this.put(d, hit[0], this.g); d.ord = k + i + 1; touch(d); }); }
    else this.setName(c, n, ds);
    this.done(hit ? 'Đã gộp vào ' + n : 'Đã đổi tên thư mục');
  },
  what: 'thư mục', ways: ['↑ Đưa lên', '↓ Đưa xuống'],
  // Bảng ✎: đổi tên, đưa lên/xuống, vào chế độ sắp xếp
  menu(c) {
    Modal.open(`<h3>Chỉnh sửa ${this.what}</h3><div class="field"><label for="dm_n">Tên</label><input class="inp" id="dm_n" value="${esc(this.label(c))}"></div>
      <div class="row"><button class="btn grow" id="dm_u">${this.ways[0]}</button><button class="btn grow" id="dm_d">${this.ways[1]}</button></div>
      ${this.on ? '' : `<button class="btn block ghost" id="dm_s" style="margin-top:8px">${this.sort}</button>`}
      <div class="row" style="margin-top:14px"><button class="btn primary block grow" id="dm_ok">Lưu tên</button><button class="btn ghost block grow" onclick="Modal.close()">Xong</button></div>`);
    const at = () => { const L = this.keys(), i = L.indexOf(c); $('#dm_u').disabled = !L[i - 1]; $('#dm_d').disabled = !L[i + 1]; }; at();
    // vẽ lại trang phía sau mà không đóng bảng
    const step = d => { const el = $('#dm_n').value, L = this.keys(), i = L.indexOf(c); [L[i], L[i + d]] = [L[i + d], L[i]]; if (!L.includes(undefined)) { this.shift(c, d); this.menu(c); $('#dm_n').value = el; const b = $(d < 0 ? '#dm_u' : '#dm_d'); b.disabled || b.focus(); } };
    $('#dm_u').onclick = () => step(-1); $('#dm_d').onclick = () => step(1);
    if (!this.on) $('#dm_s').onclick = () => { Modal.close(); this.start(); const h = [...$$('.dm-f')].find(x => x.dataset.c === c); h && h.scrollIntoView({ block: 'start' }); };
    const ok = () => { const n = $('#dm_n').value.trim(); if (!n) return; Modal.close(); if (n !== this.label(c)) this.rename(c, n); };
    $('#dm_ok').onclick = ok; $('#dm_n').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) ok(); };
  },
  // Bảng chọn nơi chuyển đến
  newG: '', // có chữ thì được tạo nhóm mới (vd. sách mới)
  mkKey(n, g) { return n; },
  mkGroup(n) { return n; },
  ask(id) {
    const ids = id ? [id] : this.ids().filter(i => this.sel.has(i)); if (!ids.length) return;
    const w0 = this.where(this.obj(ids[0])), one = ids.every(i => this.where(this.obj(i)).join('|') === w0.join('|')); let g = w0[0];
    const here = c => one && g === w0[0] && c === w0[1], P = this.groups(), title = this.obj(ids[0]).name || this.obj(ids[0]).title || '';
    const go = c => { Modal.close(); this.move(ids, c, g); };
    const draw = () => {
      $('#dm_l').innerHTML = `${P.length || this.newG ? `<div class="filters dm-gs">${P.map(x => `<button class="pill ${x[0] === g ? 'on' : ''}" data-g="${esc(x[0])}">${esc(x[1])}</button>`).join('')}${this.newG ? `<button class="pill ${g === null ? 'on' : ''}" data-new="1">＋ ${this.newG}</button>` : ''}</div>` : ''}
        ${g === null ? `<input class="inp" id="dm_g" placeholder="Tên ${this.newG.toLowerCase()}" aria-label="Tên ${this.newG.toLowerCase()}">` : `<div class="dm-fs">${this.F(g).map(([c, ds]) => `<button data-c="${esc(c)}" ${here(c) ? 'disabled' : ''}><span class="grow">${esc(this.label(c, g))}</span><small>${here(c) ? 'đang ở đây' : ds.length + ' ' + this.unit}</small></button>`).join('')}</div>`}`;
      if (g === null) $('#dm_g').focus();
    };
    Modal.open(`<h3>Chuyển ${ids.length === 1 ? '“' + esc(title) + '”' : ids.length + ' ' + this.unit} vào</h3><div id="dm_l"></div>
      <div class="row dm-new"><input class="inp grow" id="dm_c" placeholder="Tên thư mục mới" aria-label="Tên thư mục mới"><button class="btn primary" id="dm_mk">Tạo và chuyển</button></div><button class="btn ghost block" style="margin-top:10px" onclick="Modal.close()">Huỷ</button>`);
    draw();
    $('#dm_l').onclick = e => { const p = e.target.closest('[data-g],[data-new]'), c = e.target.closest('[data-c]'); if (p) { g = p.dataset.new ? null : p.dataset.g; draw(); } else if (c && !c.disabled) go(c.dataset.c); };
    const mk = () => {
      const n = $('#dm_c').value.trim(); if (!n) return $('#dm_c').focus();
      if (g === null) { const b = $('#dm_g').value.trim(); if (!b) return $('#dm_g').focus(); g = this.mkGroup(b); }
      const old = this.F(g).find(f => this.label(f[0], g) === n); go(old ? old[0] : this.mkKey(n, g));
    };
    $('#dm_mk').onclick = mk; $('#dm_c').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) mk(); };
  }
};
const foldEdit = o => ({ ...FoldEdit, sel: new Set(), hist: [], ...o });

/* ---------- Từ vựng, Thành ngữ ---------- */
const DeckMove = foldEdit({
  nm: 'DeckMove', keep: ['cat', 'vg', 'kind', 'ord'], conf: 'vcat', sort: 'Sắp xếp, chuyển các bộ từ',
  F(g = this.g) { return deckFolders(vgDecks(g), g); },
  obj: i => ST.decks[i], card: d => deckCard(d),
  where: d => [vgOf(d), d.cat || NOCAT],
  groups: () => LANG === 'zh' ? VGROUPS.filter(x => x[0] !== 'new').map(x => [x[0], x[2]]) : [],
  page() { const h = location.hash; if (/^#\/?idiom/.test(h)) IdiomPage(); else if (/^#\/?vocab/.test(h)) VocabPage(); else route(); },
  put(d, cat, g) {
    if (cat !== null) d.cat = cat === NOCAT ? '' : cat;
    if (LANG === 'zh' && vgOf(d) !== g) { if (g === 'idiom') { d.kind = 'idiom'; delete d.vg; } else { if (d.kind === 'idiom') d.kind = ''; if (g === vgHome(d)) delete d.vg; else d.vg = g; } }
  },
  order(L) { this.setConf({ ...(ST.settings.vcat || {}), [this.g || 'all']: L }); },
  setName(c, n, ds) { const L = this.keys().map(x => x === c ? n : x); ds.forEach(d => { d.cat = n === NOCAT ? '' : n; touch(d); }); this.order(L); }
});

/* ---------- Luyện đọc (Trung, Anh, Nhật) ----------
   Sách và chủ đề gốc nằm trong r.tag = "Sách · chủ đề" (nhập lại file sách sẽ ghi lại), nên phần chị sửa để riêng:
   r.fb / r.ft = sách / chủ đề đã chuyển đến · ST.settings.rf = { n: [{ k: khoá, n: tên mới }], b: [thứ tự sách], t: [{ b: sách, l: [thứ tự chủ đề] }] }
   Khoá là tên gốc: đổi tên không làm mất bìa sách, bài nhập thêm vẫn vào đúng sách. */
const OTHER_READS = 'Bài đọc khác';
const RF = {
  get v() { return ST.settings.rf || {}; },
  set(o) { ST.settings.rf = { ...this.v, ...o }; ST.settings.u = Date.now(); },
  tagBook(r) { const t = String(r.tag || ''), i = t.indexOf(' · '); return i > 0 ? t.slice(0, i) : r.src || OTHER_READS; },
  book(r) { return r.fb || this.tagBook(r); },
  topic(r) { if (r.ft) return r.ft; const t = r.tag || OTHER_READS, b = this.tagBook(r) + ' · '; return t.startsWith(b) ? t.slice(b.length) : t; },
  name(k, d) { const x = (this.v.n || []).find(x => x.k === k); return x ? x.n : d; },
  bookName(b) { return this.name('b:' + b, b); },
  topicName(t, b) { return this.name('t:' + b + ' · ' + t, t); },
  rename(k, d, n) { const l = (this.v.n || []).filter(x => x.k !== k); if (n !== d) l.push({ k, n }); this.set({ n: l }); },
  books() { return foldersOf(zReads(), r => this.book(r), this.v.b); },
  topics(b) {
    const no = r => String(r.no || ''), l = zReads().filter(r => this.book(r) === b).sort((a, c) => no(a).localeCompare(no(c), undefined, { numeric: true }));
    return foldersOf(l, r => this.topic(r), ((this.v.t || []).find(x => x.b === b) || {}).l);
  },
  // Khoá cho tên mới: tên đang dùng thì trả về khoá cũ, khoá trùng với sách/chủ đề đã đổi tên khác thì thêm số
  key(n, used, label, save) { const hit = used.find(k => label(k) === n); if (hit) return hit; let k = n; for (let i = 2; used.includes(k); i++) k = n + ' (' + i + ')'; save(k); return k; },
  bookKey(n) { return this.key(n, this.books().map(x => x[0]), b => this.bookName(b), k => this.rename('b:' + k, k, n)); },
  topicKey(n, b) { return this.key(n, this.topics(b).map(x => x[0]), t => this.topicName(t, b), k => this.rename('t:' + b + ' · ' + k, k, n)); },
  // Tên đang hiện, dạng "Sách · chủ đề", cho ô Chủ đề khi sửa bài
  tag(r) {
    if (!r.tag && !r.fb && !r.ft) return ''; const b = this.book(r), t = this.topicName(this.topic(r), b);
    return b === OTHER_READS || (!r.fb && !String(r.tag).includes(' · ')) ? t : this.bookName(b) + ' · ' + t;
  },
  // Chị gõ chủ đề khác ở khung sửa bài: vào đúng sách/chủ đề đang mang tên đó
  setTag(r, tag) {
    delete r.fb; delete r.ft; delete r.ord; r.tag = tag; if (!tag) return;
    const B = this.book(r), T = this.topic(r), b = (this.books().find(x => this.bookName(x[0]) === B) || [B])[0], t = (this.topics(b).find(x => this.topicName(x[0], b) === T) || [T])[0];
    if (b !== B) r.fb = b; if (t !== T) r.ft = t;
  }
};
const ReadMove = foldEdit({
  nm: 'ReadMove', unit: 'bài', main: '#zflist', grid: 'rlist', rows: true, keep: ['fb', 'ft', 'ord'], conf: 'rf', what: 'thư mục', sort: 'Sắp xếp, chuyển các bài đọc', newG: 'Sách mới',
  F(g = this.g) { return RF.topics(g); },
  label(c, g = this.g) { return RF.topicName(c, g); },
  obj: i => ST.readings[i], card: (r, i) => zReadRow(r, i, topicColor('r:' + (r.tag || OTHER_READS))),
  where: r => [RF.book(r), RF.topic(r)],
  groups: () => RF.books().map(x => [x[0], RF.bookName(x[0])]),
  put(r, c, g) { if (c === null) c = RF.topic(r); delete r.fb; delete r.ft; if (RF.book(r) !== g) r.fb = g; if (RF.topic(r) !== c) r.ft = c; },
  order(L) { this.setOrd(L); },
  setOrd(L) { RF.set({ t: [...(RF.v.t || []).filter(x => x.b !== this.g), { b: this.g, l: L }] }); },
  setName(c, n) { RF.rename('t:' + this.g + ' · ' + c, c, n); },
  mkKey: (n, g) => RF.topicKey(n, g), mkGroup: n => RF.bookKey(n)
});
// Các cuốn sách: chạm để đổi tên, kéo để xếp chỗ (hai hàng sách giữ riêng như lúc xem)
const BookMove = foldEdit({
  nm: 'BookMove', unit: 'sách', main: '#zflist', grid: 'bk-grid', keep: [], conf: 'rf', what: 'sách', ways: ['← Ra trước', 'Ra sau →'], hint: 'Chạm để đổi tên, kéo ⠿ để sắp xếp', ask: null, sort: 'Sắp xếp các cuốn sách',
  F() { const s = zShelves(RF.books()); return s.map((l, i) => [String(i), l.map(([b, rs]) => ({ id: b, rs }))]); },
  html() { return this.F().map(([c, l]) => `<div class="dm-f" data-c="${c}">${this.cards(l)}</div>`).join(''); },
  card: x => zBookCard(x.id, x.rs),
  label: b => RF.bookName(b),
  shelf(b) { return this.F().map(f => f[1].map(x => x.id)).find(l => l.includes(b)) || []; },
  pick(b) { this.menu(b); },
  start() { if (/^#\/?zread$/.test(location.hash)) return FoldEdit.start.call(this); this.quit(); this.on = true; this.at = '#zread'; go('zread'); },
  menu(b) { this.cur = b; FoldEdit.menu.call(this, b); },
  keys() { return this.shelf(this.cur); },
  order(L) { RF.set({ b: this.F().flatMap(f => { const l = f[1].map(x => x.id); return l.includes(L[0]) ? L : l; }) }); },
  move([id], c, g, pos) {
    const L = this.shelf(id); if (!pos || !L.includes(pos.at)) return; const N = L.filter(x => x !== id); N.splice(N.indexOf(pos.at) + (pos.aft ? 1 : 0), 0, id);
    if (N.join('|') === L.join('|')) return; this.snap([]); this.order(N); this.done();
  },
  rename(b, n) {
    if (RF.books().some(x => x[0] !== b && RF.bookName(x[0]) === n)) return toast('Đã có sách tên ' + n);
    this.snap([]); RF.rename('b:' + b, b, n); this.done('Đã đổi tên sách');
  }
});

/* ---------- Luyện dịch (Trung, Anh, Nhật): thư mục = chủ đề s.tag trong từng dạng bài ---------- */
const NOTAG = 'Khác';
const SetMove = foldEdit({
  nm: 'SetMove', unit: 'bài', main: '#ztlist', grid: 'rlist', rows: true, keep: ['tag', 'ord', 'own'], conf: 'tcat', sort: 'Sắp xếp, chuyển các bài',
  F(g = this.g) { return foldersOf(zSets().filter(s => (s.kind || 'cau') === g), s => s.tag || NOTAG, (ST.settings.tcat || {})[g]); },
  obj: i => ST.trans.sets[i], card: (s, i) => zTransRow(s, i, topicColor('t:' + (s.tag || NOTAG))),
  where: s => [s.kind || 'cau', s.tag || NOTAG],
  // own: chị đã tự xếp, nhập lại file không đổi chủ đề nữa
  put(s, c) { if (c !== null) { s.tag = c === NOTAG ? '' : c; s.own = 1; } },
  order(L) { this.setConf({ ...(ST.settings.tcat || {}), [this.g]: L }); },
  setName(c, n, ds) { const L = this.keys().map(x => x === c ? n : x); ds.forEach(s => { this.put(s, n); touch(s); }); this.order(L); }
});
window.addEventListener('hashchange', () => [DeckMove, ReadMove, BookMove, SetMove].forEach(m => { if (m.on && location.hash !== m.at) m.quit(); }));
