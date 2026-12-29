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
   (nhóm 'myb'), giữ nguyên tới khi đổi, dù ôn xong ngữ pháp đã chuyển sang "đã ôn". Lưu theo máy: tv-gb-<LANG> = {f, n, ids}. */
const GBatch = {
  F: { all: 'Tất cả', new: 'Chưa ôn', old: 'Đã ôn' },
  get key() { return 'tv-gb-' + LANG; },
  read() { try { return JSON.parse(localStorage.getItem(this.key)) || { f: 'all', n: 0 }; } catch (e) { return { f: 'all', n: 0 }; } },
  match(f) { return GStar.list().filter(g => f === 'all' || (Mark.get('g:' + g.id) > 0) === (f === 'old')); },
  // Chưa ôn trước, rồi ôn lâu nhất; đợt vừa rồi xếp cuối
  pick(f, n, last = []) {
    const o = GramQ.mem(), at = g => Math.max(o.t['g|' + g.id] || 0, (o.c || {})[g.id]?.at || 0, gramStat(g.id).u || 0), L = new Set(last), k = g => (L.has(g.id) ? 2 : 0) + (Mark.get('g:' + g.id) > 0 ? 1 : 0);
    const ids = this.match(f).sort((a, b) => k(a) - k(b) || at(a) - at(b)).slice(0, n || undefined).map(g => g.id);
    localStorage.setItem(this.key, JSON.stringify({ f, n, ids }));
    for (const t of ['theory', ...Object.keys(GTYPES)]) PR.del('g/' + t + '/myb');
    return ids;
  },
  list() {
    const s = this.read(), all = GStar.list(); if (s.f === 'all' && !s.n) return all;
    let ids = (s.ids || []).filter(id => all.some(g => g.id === id));
    // Chọn hết thì ngữ pháp vừa gắn sao cũng vào đợt
    if (!s.n) ids = [...new Set([...ids, ...this.match(s.f).map(g => g.id)])];
    if (!ids.length) ids = this.pick(s.f, s.n);
    return ids.map(gramById).filter(Boolean);
  },
  set(f, n) { const s = this.read(); this.pick(f ?? s.f, n ?? s.n); route(); },
  more() { const s = this.read(); this.pick(s.f, s.n, s.ids); route(); },
  html() {
    const s = this.read(), l = this.list(), m = this.match(s.f).length;
    return `<div class="eyebrow" style="margin-bottom:10px">Chọn ngữ pháp cho đợt ôn</div>
      <div class="row wrap gb" style="gap:8px">${Object.entries(this.F).map(([k, t]) => { const c = this.match(k).length; return `<button class="pill ${s.f === k ? 'on' : ''}" ${c || s.f === k ? '' : 'disabled'} onclick="GBatch.set('${k}')">${t} <span class="muted">${c}</span></button>`; }).join('')}
        <label class="gb-n">Số ngữ pháp <select class="inp" onchange="GBatch.set(null,+this.value)">${[...new Set([5, 10, 15, 20, 30, s.n])].filter(Boolean).sort((a, b) => a - b).map(v => `<option value="${v}" ${s.n === v ? 'selected' : ''}>${v}</option>`).join('')}<option value="0" ${s.n ? '' : 'selected'}>Tất cả</option></select></label></div>
      ${l.length ? `<div class="gb-l"><span class="muted small">Đợt này ${l.length} ngữ pháp</span>${s.n && (m > l.length || s.f !== 'all') && this.match(s.f).some(g => !l.includes(g)) ? `<button class="btn sm ghost" onclick="GBatch.more()">Đổi đợt khác</button>` : ''}</div>
      ${s.f !== 'all' || s.n ? `<div class="gb-t">${l.slice(0, 30).map(g => `<button class="ko" onclick="go('gram/${g.id}')">${esc(g.title)}</button>`).join('')}${l.length > 30 ? `<span class="muted small">+${l.length - 30}</span>` : ''}</div>` : ''}` : `<p class="muted small" style="margin:12px 0 0">Không còn ngữ pháp nào ${s.f === 'new' ? 'chưa ôn' : 'đã ôn'}.</p>`}`;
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
