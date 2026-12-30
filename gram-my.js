/* Ngữ pháp của tôi: đánh dấu ☆ để học sau, trang riêng, thẻ lật và luyện tập theo danh sách đã đánh dấu.
   Ngữ pháp tự thêm (khung tra, dán văn bản) cũng vào đây. Lưu ở ST.wdraft['gs:<id>'] = {at, u}; bỏ dấu thì ghi {del, u} để máy khác cũng bỏ. */
'use strict';
const GStar = {
  // Ngữ pháp thêm từ khung tra (có by) mặc định đã nằm trong danh sách, bấm sao là bỏ ra được
  on(id) { const s = (ST.wdraft || {})['gs:' + id]; return s ? !s.del : !!((ST.grammar || {})[id] || {}).by; },
  at(id) { return ((ST.wdraft || {})['gs:' + id] || {}).at || 0; },
  html(id, cls = '') { const on = this.on(id); return `<span class="star gstar ${cls} ${on ? 'on' : ''}" role="button" tabindex="0" title="${on ? 'Bỏ khỏi' : 'Thêm vào'} Ngữ pháp của tôi" data-gs="${esc(id)}" onclick="event.stopPropagation();event.preventDefault();GStar.tap(this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();GStar.tap(this)}">${on ? '★' : '☆'}</span>`; },
  tap(el) {
    const id = el.dataset.gs, on = !this.on(id), now = Date.now();
    ST.wdraft = ST.wdraft || {}; ST.wdraft['gs:' + id] = on ? { at: now, u: now } : { del: 1, u: now }; save();
    $$('[data-gs]').forEach(x => { if (x.dataset.gs === id) { x.classList.toggle('on', on); x.textContent = on ? '★' : '☆'; x.title = (on ? 'Bỏ khỏi' : 'Thêm vào') + ' Ngữ pháp của tôi'; } });
    $$('.gmy-n').forEach(x => x.textContent = this.count());
    toast(on ? 'Đã thêm vào Ngữ pháp của tôi' : 'Đã bỏ khỏi Ngữ pháp của tôi');
  },
  // mới đánh dấu đứng trước
  list() { return grammarList().filter(g => this.on(g.id)).sort((a, b) => this.at(b.id) - this.at(a.id)); },
  // Bài phân biệt ngữ pháp đã gắn sao
  diffs() { return gramDiffs().filter(d => this.on(d.id)).sort((a, b) => this.at(b.id) - this.at(a.id)); },
  count() { return this.list().length + this.diffs().length; },
  // Xếp theo thứ tự hiện trên trang: chưa học, đang học, đã học
  groups() { const l = this.list(); return [0, 1, 2].map(v => l.filter(g => Mark.get('g:' + g.id) === v)); },
  page() {
    const G = this.groups(), n = G.flat().length, D = this.diffs();
    if (!n && !D.length) return `<div class="empty"><div class="big">☆</div>Chưa có ngữ pháp nào.<br>Bấm ☆ trên thẻ ngữ pháp để thêm vào đây.</div>`;
    return `${n ? `<div class="card gb-card">${GBatch.html()}<div class="row" style="gap:8px;margin-top:14px"><button class="btn grow" onclick="go('gcard/myb')">🃏 Lý thuyết</button><button class="btn primary grow" onclick="go('gplay/my')">✏️ Luyện tập</button></div></div>` : ''}
      ${D.length ? `<div class="section-t"><h3>Phân biệt ngữ pháp <span class="cnt">${D.length}</span></h3>${D.length > 1 ? `<button class="btn sm ghost" onclick="go('gdiff/my/mix')">✏️ Luyện trộn</button>` : ''}</div>${D.map(d => gramDiffCard(d, 'my')).join('')}` : ''}
      ${G.map((l, v) => l.length ? `<div class="section-t"><h3>${Mark.T[v]} <span class="cnt">${l.length}</span></h3></div>${LANG === 'ko' ? GramList.flat(l) : `<div class="sq-grid">${l.map(gramSquare).join('')}</div>`}` : '').join('')}`;
  }
};

/* Đợt ôn trong Ngữ pháp của tôi: lọc tất cả / chưa ôn / đã ôn, chọn số lượng. Lý thuyết và mọi dạng bài dùng chung một đợt
   (nhóm 'myb'), giữ nguyên tới khi đổi, dù ôn xong ngữ pháp đã chuyển sang "đã ôn". Lưu theo máy: tv-gb-<LANG> = {f, n, ids, add, out}.
   add / out: ngữ pháp Kiss tự thêm vào hay bỏ khỏi riêng đợt này (30/12), không đụng tới dấu sao; đổi bộ lọc, số lượng hay đổi đợt thì tính lại từ đầu. */
const GBatch = {
  F: { all: 'Tất cả', new: 'Chưa ôn', old: 'Đã ôn' },
  get key() { return 'tv-gb-' + LANG; },
  read() { try { return JSON.parse(localStorage.getItem(this.key)) || { f: 'all', n: 0 }; } catch (e) { return { f: 'all', n: 0 }; } },
  // Đợt thay đổi thì bỏ bài đang làm dở của đợt cũ
  write(s) { localStorage.setItem(this.key, JSON.stringify(s)); for (const t of ['theory', ...Object.keys(GTYPES)]) PR.del('g/' + t + '/myb'); },
  match(f) { return GStar.list().filter(g => f === 'all' || (Mark.get('g:' + g.id) > 0) === (f === 'old')); },
  // Chưa ôn trước, rồi ôn lâu nhất; đợt vừa rồi xếp cuối
  pick(f, n, last = []) {
    const o = GramQ.mem(), at = g => Math.max(o.t['g|' + g.id] || 0, (o.c || {})[g.id]?.at || 0, gramStat(g.id).u || 0), L = new Set(last), k = g => (L.has(g.id) ? 2 : 0) + (Mark.get('g:' + g.id) > 0 ? 1 : 0);
    const ids = this.match(f).sort((a, b) => k(a) - k(b) || at(a) - at(b)).slice(0, n || undefined).map(g => g.id);
    this.write({ f, n, ids }); return ids;
  },
  list() {
    const s = this.read(), out = s.out || [], base = this.base(s).filter(g => !out.includes(g.id));
    return [...base, ...(s.add || []).filter(id => !base.some(g => g.id === id)).map(gramById).filter(g => g && !g.del)];
  },
  base(s) {
    const all = GStar.list(); if (s.f === 'all' && !s.n) return all;
    let ids = (s.ids || []).filter(id => all.some(g => g.id === id));
    // Chọn hết thì ngữ pháp vừa gắn sao cũng vào đợt
    if (!s.n) ids = [...new Set([...ids, ...this.match(s.f).map(g => g.id)])];
    if (!ids.length) { ids = this.pick(s.f, s.n); if (s.add || s.out) this.write({ ...s, ids }); }
    return ids.map(gramById).filter(Boolean);
  },
  set(f, n) { const s = this.read(); this.pick(f ?? s.f, n ?? s.n); route(); },
  // Bỏ một thẻ khỏi đợt / thêm một thẻ vào đợt
  put(id, on) {
    const s = this.read(), add = (s.add || []).filter(x => x !== id), out = (s.out || []).filter(x => x !== id), base = this.base(s).some(g => g.id === id);
    if (on && !base) add.push(id); if (!on && base) out.push(id);
    this.write({ ...this.read(), add, out });
  },
  drop(id) { this.put(id, false); this.redraw(); toast('Đã bỏ khỏi đợt này'); },
  reset() { const s = this.read(); this.write({ f: s.f, n: s.n, ids: s.ids }); this.redraw(); },
  redraw() { const y = window.scrollY; route(); window.scrollTo(0, y); },
  open() {
    this.dirty = false;
    Modal.open(`<h3>Thêm ngữ pháp vào đợt ôn</h3><input class="inp" id="gbq" type="search" placeholder="🔎 Tìm bằng ${LC.name} hoặc tiếng Việt…" oninput="GBatch.find()" autocomplete="off"><div id="gbr"></div><button class="btn primary block gb-ok" onclick="Modal.close()">Xong</button>`, () => { if (this.dirty) this.redraw(); });
    this.find(); if (matchMedia('(hover:hover)').matches) $('#gbq').focus();
  },
  // Chưa gõ gì: hiện thẻ vừa bỏ và ngữ pháp có sao trước, rồi tới các ngữ pháp khác
  find() {
    const q = $('#gbq').value.trim(), inn = new Set(this.list().map(g => g.id)), star = GStar.list(), S = new Set(star.map(g => g.id)), MAX = 60;
    const l = q ? grammarList().map(g => [g, gramScore(g, q)]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || a[0].lv - b[0].lv).map(x => x[0]) : [...star, ...grammarList().filter(g => !S.has(g.id))].filter(g => !inn.has(g.id));
    $('#gbr').innerHTML = `<div class="small muted" id="gbn" style="margin:10px 2px">Đợt này ${inn.size} ngữ pháp</div><div class="wlist">${l.slice(0, MAX).map(g => `<button class="witem" data-gb="${esc(g.id)}" onclick="GBatch.tap(this)"><span class="grow" style="min-width:0"><div class="w ko">${S.has(g.id) ? '<span class="gb-s">★</span> ' : ''}${esc(g.title)}</div><div class="m">${esc(g.mean)}</div></span><span class="chip tp">${GLV(g.lv)}</span><span class="gb-a ${inn.has(g.id) ? 'on' : ''}">${this.lab(inn.has(g.id))}</span></button>`).join('')}</div>${l.length > MAX ? '<p class="small muted center">Gõ để tìm các ngữ pháp khác.</p>' : l.length ? '' : `<p class="muted center">${q ? 'Không tìm thấy ngữ pháp nào.' : 'Mọi ngữ pháp đều đã có trong đợt.'}</p>`}`;
  },
  lab: on => on ? '✓ Đã thêm' : '+ Thêm',
  tap(el) {
    const id = el.dataset.gb, on = !this.list().some(g => g.id === id); this.put(id, on); this.dirty = true;
    const a = el.querySelector('.gb-a'); a.classList.toggle('on', on); a.textContent = this.lab(on); $('#gbn').textContent = `Đợt này ${this.list().length} ngữ pháp`;
  },
  all() { this.full = !this.full; this.redraw(); },
  more() { const s = this.read(); this.pick(s.f, s.n, s.ids); route(); },
  html() {
    const s = this.read(), l = this.list(), m = this.match(s.f).length, mine = s.add?.length || s.out?.length, max = this.full ? l.length : 30;
    return `<div class="eyebrow" style="margin-bottom:10px">Chọn ngữ pháp cho đợt ôn</div>
      <div class="row wrap gb" style="gap:8px">${Object.entries(this.F).map(([k, t]) => { const c = this.match(k).length; return `<button class="pill ${s.f === k ? 'on' : ''}" ${c || s.f === k ? '' : 'disabled'} onclick="GBatch.set('${k}')">${t} <span class="muted">${c}</span></button>`; }).join('')}
        <label class="gb-n">Số ngữ pháp <select class="inp" onchange="GBatch.set(null,+this.value)">${[...new Set([5, 10, 15, 20, 30, s.n])].filter(Boolean).sort((a, b) => a - b).map(v => `<option value="${v}" ${s.n === v ? 'selected' : ''}>${v}</option>`).join('')}<option value="0" ${s.n ? '' : 'selected'}>Tất cả</option></select></label></div>
      <div class="gb-l"><span class="muted small">${l.length || m ? `Đợt này ${l.length} ngữ pháp` : `Không còn ngữ pháp nào ${s.f === 'new' ? 'chưa ôn' : 'đã ôn'}.`}</span><span class="row" style="gap:8px">${mine ? `<button class="btn sm ghost" onclick="GBatch.reset()">Đặt lại</button>` : ''}${s.n && (m > l.length || s.f !== 'all') && this.match(s.f).some(g => !l.includes(g)) ? `<button class="btn sm ghost" onclick="GBatch.more()">Đổi đợt khác</button>` : ''}</span></div>
      <div class="gb-t">${l.slice(0, max).map(g => `<span class="gb-c"><button class="ko" onclick="go('gram/${g.id}')">${esc(g.title)}</button><button class="gb-x" data-id="${esc(g.id)}" title="Bỏ khỏi đợt này" aria-label="Bỏ ${esc(g.title)} khỏi đợt này" onclick="GBatch.drop(this.dataset.id)">×</button></span>`).join('')}${l.length > 30 ? `<button class="gb-m" onclick="GBatch.all()">${this.full ? 'Thu gọn' : `Xem thêm ${l.length - 30}`}</button>` : ''}<button class="gb-add" onclick="GBatch.open()" title="Thêm ngữ pháp" aria-label="Thêm ngữ pháp vào đợt ôn">+</button></div>`;
  }
};

// Nhóm ngữ pháp để luyện: all · my · myb (đợt ôn trong Ngữ pháp của tôi) · lv3 · les2-7 · một ngữ pháp
function gramScope(scope) {
  const all = grammarList(); let m;
  if (scope === 'all') return { focus: all, back: 'grammar' };
  if (scope === 'myb') return { focus: GBatch.list(), back: 'grammar/my' };
  if (scope === 'my') return { focus: GStar.list(), back: 'grammar/my' };
  if ((m = /^lv(\d)$/.exec(scope))) return { focus: all.filter(g => g.lv === +m[1]), back: 'grammar/' + m[1] };
  if ((m = /^les(\d)-(\d+)$/.exec(scope))) return { focus: all.filter(g => g.lv === +m[1] && g.lesson === +m[2]), back: 'grammar/' + m[1] };
  if ((m = /^grp(\d)-(\d+)$/.exec(scope))) return { focus: all.filter(g => g.lv === +m[1] && !g.lesson && GramList.no(g) === +m[2]), back: 'grammar/' + m[1] };
  const g = gramById(scope); return { focus: g ? [g] : [], back: g ? 'gram/' + g.id : 'grammar' };
}

/* ---------- Lý thuyết: thẻ lật ngữ pháp. Mặt trước là cấu trúc, mặt sau là nghĩa, cách kết hợp, giải thích, cách chia, ví dụ ---------- */
// hub: mở từ trang Luyện ngữ pháp thì nút lùi về lại trang đó
function GramCards(scope, hub) {
  scope = scope || 'my'; const { focus, back: home } = gramScope(scope); if (!focus.length) return go(home);
  const back = hub ? 'gplay/' + hubOf(scope) : home, id = 'g/theory/' + scope;
  if (LANG === 'ko') return GramRead(scope, focus, back);
  const start = old => {
    // Thẻ chưa nhớ lần trước, rồi thẻ chưa xem (theo thứ tự bài, đã học thì để sau), rồi thẻ xem lâu nhất
    const C = GramQ.mem().c || {}, rank = g => { const c = C[g.id]; return c ? c.bad ? 0 : 3 : Mark.get('g:' + g.id) < 2 ? 1 : 2; };
    const n = scope === 'myb' ? 0 : ST.settings.quizN ?? 10;
    const Q = old ? old.ids.map(gramById).filter(g => g && !g.del) : focus.map((g, k) => [g, k, rank(g)]).sort((a, b) => a[2] - b[2] || (a[2] % 3 ? 0 : (C[a[0].id]?.at || 0) - (C[b[0].id]?.at || 0)) || a[1] - b[1]).slice(0, n || focus.length).map(x => x[0]);
    if (!Q.length) return go(back);
    const total = new Set(Q.map(g => g.id)).size, seen = new Set(old ? old.seen : []), bad = new Set(old ? old.bad : []);
    let i = old ? Math.min(old.i, Q.length - 1) : 0, flip = false;
    const keep = () => { if (seen.size) PR.put(id, { i, ids: Q.map(g => g.id), seen: [...seen], bad: [...bad], done: seen.size, n: total }); };
    function backHtml(g) {
      return `<div class="gk-m">${esc(g.mean)}</div>
        ${g.form ? `<div class="comp"><b>Cách kết hợp:</b> <span class="ko">${esc(g.form)}</span></div>` : ''}
        ${g.explain ? `<div class="gk-x">${esc(g.explain)}</div>` : ''}
        ${g.ex?.length ? `<div class="exs">${g.ex.slice(0, 3).map(e => exHtmlGram(e, false)).join('')}</div>` : ''}
        ${g.syn?.length ? `<div class="gk-x"><b>Có thể thay thế:</b> <span class="ko">${g.syn.map(esc).join(' · ')}</span></div>` : ''}`;
    }
    function draw() {
      if (i >= Q.length) {
        PR.del(id);
        app().innerHTML = `${topBar('Kết quả', back)}<div class="card done-box"><div class="big">🎉</div><h2>Đã ôn ${seen.size} ngữ pháp</h2><p class="muted">Nhớ ngay ${seen.size - bad.size}/${seen.size}</p>
          ${bad.size ? `<div class="wlist" style="text-align:left">${[...bad].map(gramById).filter(Boolean).map(gramRow).join('')}</div>` : ''}
          <div class="row wrap" style="justify-content:center;gap:8px;margin-top:14px"><button class="btn" onclick="route()">Ôn tiếp</button><button class="btn primary" onclick="go('gplay/${esc(hubOf(scope))}')">✏️ Luyện tập</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`; return;
      }
      const g = Q[i];
      app().innerHTML = `${topBar('Lý thuyết', back, `<span class="muted">${i + 1}/${Q.length}</span>`)}
        <div class="progress"><i style="width:${i / Q.length * 100}%"></i></div>
        <div class="card gk" id="gk" onclick="GramCards.flip()">${GStar.html(g.id, 'corner')}
          <span class="chip tp">${GLV(g.lv)}${g.lesson ? ' · Bài ' + g.lesson : ''}</span>
          <h2 class="ko">${esc(g.title)}</h2>
          ${flip ? backHtml(g) : ''}</div>
        <div class="row gk-b" style="gap:10px">${flip ? `<button class="btn block grow g1" onclick="GramCards.ans(0)">Chưa nhớ <span class="kbd">1</span></button><button class="btn block grow g3" onclick="GramCards.ans(1)">Nhớ rồi <span class="kbd">2</span></button>` : `<button class="btn primary block grow" onclick="GramCards.flip()">Lật thẻ <span class="kbd">Cách</span></button>`}</div>`;
      qnav(i, d => { if (i + d < 0 || i + d >= Q.length) return; i += d; flip = false; draw(); window.scrollTo(0, 0); });
      const [p, n] = $$('.qnav button'); p.textContent = '‹ Thẻ trước'; n.textContent = 'Thẻ sau ›'; if (i === Q.length - 1) n.disabled = true;
    }
    GramCards.flip = () => { if (i >= Q.length) return; flip = !flip; draw(); };
    GramCards.ans = ok => {
      if (!flip || i >= Q.length) return; const g = Q[i], k = 'g:' + g.id;
      if (!seen.has(g.id)) {
        seen.add(g.id); if (!ok) bad.add(g.id);
        const o = GramQ.mem(); (o.c = o.c || {})[g.id] = { at: Date.now(), ...(ok ? {} : { bad: 1 }) }; GramQ.write(o);
        if (Mark.get(k) === 0) { ST.wdraft = ST.wdraft || {}; ST.wdraft['st:' + k] = { v: 1, u: Date.now() }; save(); }
      }
      if (!ok) Q.splice(Math.min(Q.length, i + 4), 0, g);
      i++; flip = false; if (i < Q.length) keep(); draw(); window.scrollTo(0, 0);
    };
    const key = e => {
      if (Modal.isOpen() || e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.defaultPrevented || i >= Q.length || e.target.closest?.('input,textarea,summary,.star,.say')) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip && e.key === 'Enter' ? GramCards.ans(1) : GramCards.flip(); }
      else if (e.key === '1') GramCards.ans(0); else if (e.key === '2') GramCards.ans(1);
    };
    document.addEventListener('keydown', key); cleanup = () => document.removeEventListener('keydown', key);
    draw();
  };
  const old = PR.get(id);
  if (old) return PR.ask('Lý thuyết', back, `${esc(gscName(scope))} · ${PR.when(old.at)}`, old, () => start(old), () => start(null));
  start(null);
}

/* Lý thuyết tiếng Hàn (Kiss 29/12): trang đầy đủ như trang ngữ pháp, chuyển trước/sau theo thứ tự bài, không hỏi Nhớ/Quên.
   Nhớ ngữ pháp đang xem của từng nhóm theo máy: tv-gr-<LANG> = {nhóm: id}. */
function GramRead(scope, list, back) {
  const K = 'tv-gr-' + LANG; let at = {}; try { at = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { }
  const show = g => {
    at[scope] = g.id; localStorage.setItem(K, JSON.stringify(at));
    const o = GramQ.mem(); (o.c = o.c || {})[g.id] = { at: Date.now() }; GramQ.write(o);
    if (cleanup) { cleanup(); cleanup = null; }
    gramView(g, list, 'Lý thuyết', back, x => { show(x); window.scrollTo(0, 0); });
    // Xem đủ lâu rồi rời đi thì "Chưa học" thành "Đang học" (đợt "Chưa ôn" mới tiến được); nhãn chị tự đặt thì giữ
    const t0 = Date.now(), k = 'st:g:' + g.id, off = cleanup;
    cleanup = () => { off(); if (Date.now() - t0 >= GramRead.MIN && Mark.get('g:' + g.id) === 0 && !(ST.wdraft || {})[k]) { ST.wdraft = ST.wdraft || {}; ST.wdraft[k] = { v: 1, u: Date.now() }; save(); } };
  };
  show(list.find(g => g.id === at[scope]) || list[0]);
}
GramRead.MIN = 5000;
