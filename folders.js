/* ===== Thư mục của trang Từ vựng (Trung, Anh, Nhật): chuyển bộ sang thư mục / nhóm khác, sắp thứ tự =====
   Thư mục = d.cat · nhóm (chỉ tiếng Trung) = d.vg, thành ngữ thì d.kind = 'idiom' · thứ tự trong thư mục = d.ord
   Thứ tự thư mục: ST.settings.vcat = { nhóm: [tên…] } */
'use strict';
const NOCAT = 'Bộ từ khác';
const vgHome = d => d.seed ? 'seed' : /^dk/.test(d.id) ? 'read' : 'mine';
const vgOf = d => LANG !== 'zh' ? '' : d.kind === 'idiom' ? 'idiom' : d.vg || vgHome(d);
// Danh sách bộ → { thư mục: [bộ…] } theo thứ tự chị đã xếp
function deckFolders(decks, g) {
  const m = {}; decks.forEach(d => { const c = d.cat || NOCAT; (m[c] = m[c] || []).push(d); });
  for (const c in m) m[c] = m[c].map((d, i) => [d, i]).sort((a, b) => (a[0].ord || 1e6) - (b[0].ord || 1e6) || a[1] - b[1]).map(x => x[0]);
  const o = ((ST.settings.vcat || {})[g || 'all']) || []; const at = c => { const i = o.indexOf(c); return i < 0 ? 1e6 : i; };
  return Object.entries(m).map((e, i) => [e, i]).sort((a, b) => at(a[0][0]) - at(b[0][0]) || a[1] - b[1]).map(x => x[0]);
}
const vgDecks = g => LANG === 'zh' ? vGroupDecks(g) : vocabDecks();

const DeckMove = {
  on: false, sel: new Set(), hist: [], g: '',
  start(id) { this.on = true; this.sel = new Set(id ? [id] : []); this.hist = []; VQ = ''; VocabPageZh(); },
  stop() { this.on = false; this.sel.clear(); this.hist = []; VocabPageZh(); },
  pick(id) { this.sel.has(id) ? this.sel.delete(id) : this.sel.add(id); this.paint(); },
  pickAll(c) { const ids = deckFolders(vgDecks(this.g), this.g).find(x => x[0] === c)[1].map(d => d.id); const all = ids.every(i => this.sel.has(i)); ids.forEach(i => all ? this.sel.delete(i) : this.sel.add(i)); this.paint(); },
  paint() {
    $$('.dm-card').forEach(x => { const on = this.sel.has(x.dataset.id); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    const b = $('#dmbar'); if (!b) return; const n = this.sel.size;
    b.innerHTML = `<span class="grow">${n ? `Đã chọn ${n} bộ` : 'Chạm để chọn, kéo ⠿ để sắp xếp'}</span>${this.hist.length ? '<button class="btn sm" onclick="DeckMove.undo()">↶ Hoàn tác</button>' : ''}<button class="btn sm primary" ${n ? '' : 'disabled'} onclick="DeckMove.ask()">Chuyển vào…</button><button class="btn sm" onclick="DeckMove.stop()">Xong</button>`;
  },
  // HTML các thư mục khi đang sắp xếp
  html(folders, g) {
    this.g = g;
    return folders.map(([c, ds], i) => `<section class="dm-f" data-c="${esc(c)}"><div class="cat-h"><h3>${esc(c)}</h3><span class="small muted">${ds.length} bộ</span><span class="grow"></span>
      <button class="btn sm ghost" data-a="all">Chọn hết</button><button class="btn sm ghost" data-a="name">Đổi tên</button><button class="btn sm ghost" data-a="up" aria-label="Đưa thư mục lên" title="Đưa thư mục lên" ${i ? '' : 'disabled'}>↑</button><button class="btn sm ghost" data-a="down" aria-label="Đưa thư mục xuống" title="Đưa thư mục xuống" ${i < folders.length - 1 ? '' : 'disabled'}>↓</button></div>
      <div class="sq-grid">${ds.map(d => `<div class="dm-card" role="button" tabindex="0" data-id="${d.id}">${deckCard(d)}<i class="dm-ck">✓</i><i class="dm-h" title="Kéo để sắp xếp">⠿</i></div>`).join('')}</div></section>`).join('');
  },
  wire() {
    const m = $('#vmain'); m.classList.add('dm'); m.insertAdjacentHTML('beforeend', '<div id="dmbar" class="dmbar"></div>'); this.paint();
    m.querySelectorAll('.dm-card > button').forEach(b => { b.removeAttribute('onclick'); b.tabIndex = -1; });
    m.addEventListener('click', e => {
      if (this.moved) { this.moved = false; e.stopPropagation(); return; }
      const a = e.target.closest('[data-a]'), c = e.target.closest('.dm-card');
      if (a) { const f = a.closest('.dm-f').dataset.c; a.dataset.a === 'all' ? this.pickAll(f) : a.dataset.a === 'name' ? this.rename(f) : this.shift(f, a.dataset.a === 'up' ? -1 : 1); }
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
    const ids = () => this.sel.has(id) ? deckFolders(vgDecks(this.g), this.g).flatMap(f => f[1]).map(d => d.id).filter(i => this.sel.has(i)) : [id];
    const aim = () => {
      clear(); to = null; const el = document.elementFromPoint(x, y); if (!el) return;
      const st = el.closest('.vg-road .th-st'), c = el.closest('.dm-card'), f = el.closest('.dm-f');
      if (st) { const g = st.dataset.g; if (g && g !== 'new' && g !== this.g) { to = { g }; st.classList.add('dm-in'); } }
      else if (c && f) { const r = c.getBoundingClientRect(), aft = x > r.left + r.width / 2; if (c.dataset.id !== id) { to = { c: f.dataset.c, at: c.dataset.id, aft }; c.classList.add(aft ? 'dm-aft' : 'dm-pre'); } }
      else if (f) { to = { c: f.dataset.c }; f.classList.add('dm-in'); }
    };
    const tick = () => { const d = y < 70 ? -12 : y > innerHeight - 130 ? 12 : 0; if (d) { scrollBy(0, d); aim(); } raf = requestAnimationFrame(tick); };
    const move = e => {
      if (e.pointerId !== e0.pointerId) return; x = e.clientX; y = e.clientY;
      if (!ghost) {
        if (Math.hypot(x - x0, y - y0) < 6) return;
        const r = card.getBoundingClientRect(); ghost = card.cloneNode(true); ghost.className = 'dm-card dm-ghost'; ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
        const n = ids().length; if (n > 1) ghost.insertAdjacentHTML('beforeend', `<b class="dm-n">${n} bộ</b>`);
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
  snap(ids) { this.hist.push({ d: ids.map(i => { const { cat, vg, kind, ord } = ST.decks[i]; return { i, cat, vg, kind, ord }; }), v: JSON.stringify(ST.settings.vcat || {}) }); if (this.hist.length > 30) this.hist.shift(); },
  done(msg) { save(); if (msg) toast(msg); if (/^#\/vocab/.test(location.hash)) VocabPageZh(); else route(); },
  // cat = null: giữ nguyên tên thư mục (kéo vào vòng tròn nhóm)
  move(ids, cat, g, pos) {
    const all = [...new Set([...ids, ...vgDecks(g).map(d => d.id)])]; this.snap(all);
    const old = new Map(all.map(i => { const d = ST.decks[i]; return [i, [d.cat || '', vgOf(d), d.ord || 0].join('|')]; })), from = new Set(ids.map(i => vgOf(ST.decks[i])));
    const was = pos && pos.at ? ((deckFolders(vgDecks(g), g).find(f => f[0] === cat) || [0, []])[1]).map(d => d.id) : [];
    for (const i of ids) {
      const d = ST.decks[i]; if (cat !== null) d.cat = cat === NOCAT ? '' : cat; delete d.ord;
      if (LANG === 'zh' && vgOf(d) !== g) { if (g === 'idiom') { d.kind = 'idiom'; delete d.vg; } else { if (d.kind === 'idiom') d.kind = ''; if (g === vgHome(d)) delete d.vg; else d.vg = g; } }
    }
    for (const c of new Set(ids.map(i => ST.decks[i].cat || NOCAT))) {
      const L = (deckFolders(vgDecks(g), g).find(f => f[0] === c) || [c, []])[1].map(d => d.id); const mv = ids.filter(i => L.includes(i)), rest = L.filter(i => !mv.includes(i));
      let k = rest.length; if (pos && pos.at && c === cat) { let p = was.indexOf(pos.at); while (p >= 0 && mv.includes(was[p])) p--; k = p < 0 ? 0 : rest.indexOf(was[p]) + (was[p] !== pos.at || pos.aft ? 1 : 0); }
      rest.splice(k, 0, ...mv); rest.forEach((i, n) => { ST.decks[i].ord = n + 1; });
    }
    let ch = 0; all.forEach(i => { const d = ST.decks[i]; if (old.get(i) !== [d.cat || '', vgOf(d), d.ord || 0].join('|')) { touch(d); ch++; } });
    if (!ch) { this.hist.pop(); return; }
    this.sel.clear();
    const name = LANG === 'zh' && !(from.size === 1 && from.has(g)) ? VGROUPS.find(x => x[0] === g)[2] + (cat ? ' › ' + cat : '') : cat;
    this.done(pos && pos.at ? '' : `Đã chuyển ${ids.length} bộ vào ${name}`);
  },
  undo() {
    const h = this.hist.pop(); if (!h) return;
    for (const { i, ...o } of h.d) { const d = ST.decks[i]; let c = 0; for (const k in o) if (d[k] !== o[k]) { c = 1; if (o[k] === undefined) delete d[k]; else d[k] = o[k]; } if (c) touch(d); }
    if (h.v !== JSON.stringify(ST.settings.vcat || {})) { ST.settings.vcat = JSON.parse(h.v); ST.settings.u = Date.now(); }
    this.done('Đã hoàn tác');
  },
  order(L) { ST.settings.vcat = { ...(ST.settings.vcat || {}), [this.g || 'all']: L }; ST.settings.u = Date.now(); },
  shift(c, d) { this.snap([]); const L = deckFolders(vgDecks(this.g), this.g).map(x => x[0]), i = L.indexOf(c); [L[i], L[i + d]] = [L[i + d], L[i]]; this.order(L); this.done(); },
  rename(c) {
    Modal.open(`<h3>Đổi tên thư mục</h3><div class="field"><input class="inp" id="dm_n" aria-label="Tên thư mục" value="${esc(c)}"></div><div class="row"><button class="btn primary block grow" id="dm_ok">Lưu</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>`);
    const ok = () => {
      const n = $('#dm_n').value.trim(); if (!n) return; Modal.close(); if (n === c) return;
      const F = deckFolders(vgDecks(this.g), this.g), ds = F.find(x => x[0] === c)[1], L = F.map(x => x[0]); this.snap(ds.map(d => d.id));
      const base = ((F.find(x => x[0] === n) || [0, []])[1]).length; ds.forEach((d, i) => { d.cat = n === NOCAT ? '' : n; if (base) d.ord = 1000 + i; touch(d); });
      this.order(L.includes(n) ? L.filter(x => x !== c) : L.map(x => x === c ? n : x)); this.done('Đã đổi tên thư mục');
    };
    $('#dm_ok').onclick = ok; $('#dm_n').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) ok(); }; $('#dm_n').focus();
  },
  // Bảng chọn nơi chuyển đến
  ask(id) {
    const ids = id ? [id] : deckFolders(vgDecks(this.g), this.g).flatMap(f => f[1]).map(d => d.id).filter(i => this.sel.has(i)); if (!ids.length) return;
    let g = vgOf(ST.decks[ids[0]]); const cur = ids.every(i => vgOf(ST.decks[i]) === g && (ST.decks[i].cat || NOCAT) === (ST.decks[ids[0]].cat || NOCAT)) ? g + '|' + (ST.decks[ids[0]].cat || NOCAT) : '';
    const go = c => { Modal.close(); this.move(ids, c, g); };
    const draw = () => {
      const F = deckFolders(vgDecks(g), g);
      $('#dm_l').innerHTML = `${LANG === 'zh' ? `<div class="filters dm-gs">${VGROUPS.filter(x => x[0] !== 'new').map(x => `<button class="pill ${x[0] === g ? 'on' : ''}" data-g="${x[0]}">${x[2]}</button>`).join('')}</div>` : ''}
        <div class="dm-fs">${F.map(([c, ds]) => `<button data-c="${esc(c)}" ${cur === g + '|' + c ? 'disabled' : ''}><span class="grow">${esc(c)}</span><small>${cur === g + '|' + c ? 'đang ở đây' : ds.length + ' bộ'}</small></button>`).join('')}</div>`;
    };
    Modal.open(`<h3>Chuyển ${ids.length === 1 ? '“' + esc(ST.decks[ids[0]].name) + '”' : ids.length + ' bộ'} vào</h3><div id="dm_l"></div>
      <div class="row dm-new"><input class="inp grow" id="dm_c" placeholder="Tên thư mục mới" aria-label="Tên thư mục mới"><button class="btn primary" id="dm_mk">Tạo và chuyển</button></div><button class="btn ghost block" style="margin-top:10px" onclick="Modal.close()">Huỷ</button>`);
    draw();
    $('#dm_l').onclick = e => { const p = e.target.closest('[data-g]'), c = e.target.closest('[data-c]'); if (p) { g = p.dataset.g; draw(); } else if (c && !c.disabled) go(c.dataset.c); };
    const mk = () => { const n = $('#dm_c').value.trim(); if (n) go(n); else $('#dm_c').focus(); };
    $('#dm_mk').onclick = mk; $('#dm_c').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) mk(); };
  }
};
window.addEventListener('hashchange', () => { if (!/^#\/vocab/.test(location.hash)) { DeckMove.on = false; DeckMove.sel.clear(); DeckMove.hist = []; } });
