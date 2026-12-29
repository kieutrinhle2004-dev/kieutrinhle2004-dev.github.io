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
    $$('.gmy-n').forEach(x => x.textContent = this.list().length);
    toast(on ? 'Đã thêm vào Ngữ pháp của tôi' : 'Đã bỏ khỏi Ngữ pháp của tôi');
  },
  // mới đánh dấu đứng trước
  list() { return grammarList().filter(g => this.on(g.id)).sort((a, b) => this.at(b.id) - this.at(a.id)); },
  // Xếp theo thứ tự hiện trên trang: chưa học, đang học, đã học
  groups() { const l = this.list(); return [0, 1, 2].map(v => l.filter(g => Mark.get('g:' + g.id) === v)); },
  page() {
    const G = this.groups(), n = G.flat().length;
    if (!n) return `<div class="empty"><div class="big">☆</div>Chưa có ngữ pháp nào.<br>Bấm ☆ trên thẻ ngữ pháp để thêm vào đây.</div>`;
    return `<div class="row" style="gap:8px;margin-bottom:12px"><button class="btn grow" onclick="go('gcard/my')">🃏 Lý thuyết</button><button class="btn primary grow" onclick="go('gplay/my')">✏️ Luyện tập</button></div>
      ${G.map((l, v) => l.length ? `<div class="section-t"><h3>${Mark.T[v]} <span class="cnt">${l.length}</span></h3></div><div class="sq-grid">${l.map(gramSquare).join('')}</div>` : '').join('')}`;
  }
};

// Nhóm ngữ pháp để luyện: all · my · lv3 · les2-7 · một ngữ pháp
function gramScope(scope) {
  const all = grammarList(); let m;
  if (scope === 'all') return { focus: all, back: 'grammar' };
  if (scope === 'my') return { focus: GStar.list(), back: 'grammar/my' };
  if ((m = /^lv(\d)$/.exec(scope))) return { focus: all.filter(g => g.lv === +m[1]), back: 'grammar/' + m[1] };
  if ((m = /^les(\d)-(\d+)$/.exec(scope))) return { focus: all.filter(g => g.lv === +m[1] && g.lesson === +m[2]), back: 'grammar/' + m[1] };
  const g = gramById(scope); return { focus: g ? [g] : [], back: g ? 'gram/' + g.id : 'grammar' };
}

/* ---------- Lý thuyết: thẻ lật ngữ pháp. Mặt trước là cấu trúc, mặt sau là nghĩa, cách kết hợp, giải thích, cách chia, ví dụ ---------- */
// hub: mở từ trang Luyện ngữ pháp thì nút lùi về lại trang đó
function GramCards(scope, hub) {
  scope = scope || 'my'; const { focus, back: home } = gramScope(scope); if (!focus.length) return go(home);
  const back = hub ? 'gplay/' + scope : home, id = 'g/theory/' + scope;
  const start = old => {
    // Thẻ chưa nhớ lần trước, rồi thẻ chưa xem (theo thứ tự bài, đã học thì để sau), rồi thẻ xem lâu nhất
    const C = GramQ.mem().c || {}, rank = g => { const c = C[g.id]; return c ? c.bad ? 0 : 3 : Mark.get('g:' + g.id) < 2 ? 1 : 2; };
    const n = ST.settings.quizN ?? 10;
    const Q = old ? old.ids.map(gramById).filter(g => g && !g.del) : focus.map((g, k) => [g, k, rank(g)]).sort((a, b) => a[2] - b[2] || (a[2] % 3 ? 0 : (C[a[0].id]?.at || 0) - (C[b[0].id]?.at || 0)) || a[1] - b[1]).slice(0, n || focus.length).map(x => x[0]);
    if (!Q.length) return go(back);
    const total = new Set(Q.map(g => g.id)).size, seen = new Set(old ? old.seen : []), bad = new Set(old ? old.bad : []);
    let i = old ? Math.min(old.i, Q.length - 1) : 0, flip = false;
    const keep = () => { if (seen.size) PR.put(id, { i, ids: Q.map(g => g.id), seen: [...seen], bad: [...bad], done: seen.size, n: total }); };
    function backHtml(g) {
      const conj = LANG === 'ko' ? KoConj.table(g) : '';
      return `<div class="gk-m">${esc(g.mean)}</div>
        ${g.form ? `<div class="comp"><b>Cách kết hợp:</b> <span class="ko">${esc(g.form)}</span></div>` : ''}
        ${g.explain ? `<div class="gk-x">${esc(g.explain)}</div>` : ''}
        ${conj ? `<details class="gk-c" onclick="event.stopPropagation()"><summary>Bảng cách chia</summary>${conj}</details>` : ''}
        ${g.ex?.length ? `<div class="exs">${g.ex.slice(0, 3).map(e => exHtmlGram(e, false)).join('')}</div>` : ''}
        ${g.syn?.length ? `<div class="gk-x"><b>Có thể thay thế:</b> <span class="ko">${g.syn.map(esc).join(' · ')}</span></div>` : ''}`;
    }
    function draw() {
      if (i >= Q.length) {
        PR.del(id);
        app().innerHTML = `${topBar('Kết quả', back)}<div class="card done-box"><div class="big">🎉</div><h2>Đã ôn ${seen.size} ngữ pháp</h2><p class="muted">Nhớ ngay ${seen.size - bad.size}/${seen.size}</p>
          ${bad.size ? `<div class="wlist" style="text-align:left">${[...bad].map(gramById).filter(Boolean).map(gramRow).join('')}</div>` : ''}
          <div class="row wrap" style="justify-content:center;gap:8px;margin-top:14px"><button class="btn" onclick="route()">Ôn tiếp</button><button class="btn primary" onclick="go('gplay/${esc(scope)}')">✏️ Luyện tập</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`; return;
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
