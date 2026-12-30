/* ===== Luyện dịch: thẻ TOPIK → thẻ ngữ pháp → giải thích + luyện dịch Việt → Hàn =====
   Dữ liệu câu dịch (từ sách của chị) KHÔNG nằm trong mã nguồn: chị nhập một lần bằng file .json,
   lưu ở ST.trans.sets và đồng bộ theo tài khoản. */
'use strict';
const TR = { mode: 'sent', q: '', look: true, kind: 'type' };
/* Tách câu tiếng Việt thành cụm từ có nghĩa (kim chi, tàu điện ngầm…) để tra nghĩa theo cụm.
   Từ điển: vi-words.txt (cụm 2–4 tiếng; phần trước dấu # là từ gặp trong tài liệu, được ưu tiên). */
const VIW = { set: null, pri: null, p: null };
function viWordsLoad() {
  if (VIW.set || VIW.p) return VIW.p;
  VIW.p = fetch('vi-words.txt').then(r => r.text()).then(t => {
    const [a, b = ''] = t.split('\n#\n'); VIW.pri = new Set(a.split('\n').filter(Boolean)); VIW.set = new Set([...VIW.pri, ...b.split('\n').filter(Boolean)]);
  }).catch(() => { VIW.p = null; });
  return VIW.p;
}
// Trả về các nhóm [từ đầu, từ cuối] (chỉ số trong mảng tiếng) — ít nhóm nhất, ưu tiên từ có trong tài liệu
function viGroups(syls) {
  const n = syls.length, key = syls.map(x => x.toLowerCase().replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''));
  const best = new Array(n + 1).fill(Infinity), from = new Array(n + 1).fill(0); best[0] = 0;
  for (let i = 0; i < n; i++) {
    if (best[i] === Infinity) continue;
    for (let L = 1; L <= 4 && i + L <= n; L++) {
      // không ghép qua dấu câu
      if (L > 1 && /[^\p{L}\d]$/u.test(syls[i + L - 2])) break;
      let c;
      if (L === 1) c = 1;
      else { const w = key.slice(i, i + L).join(' '); if (!VIW.set || !VIW.set.has(w)) continue; c = VIW.pri.has(w) ? 0.9 : 1; }
      if (best[i] + c < best[i + L]) { best[i + L] = best[i] + c; from[i + L] = i; }
    }
  }
  const out = []; for (let j = n; j > 0; j = from[j]) out.unshift([from[j], j - 1]);
  return out;
}
function viSpans(vi) {
  const syls = vi.split(/\s+/).filter(Boolean);
  return viGroups(syls).map(([a, b]) => `<span class="tw">${esc(syls.slice(a, b + 1).join(' '))}</span>`).join(' ');
}
// Câu đáp án dùng cho bài sắp xếp: bản đầy đủ đầu tiên (không còn dấu /)
function trOrderAns(ko) {
  const alts = trAlts(ko).filter(a => !a.includes('/'));
  const full = alts.filter(a => a.split(' ').length >= Math.max(...alts.map(x => x.split(' ').length)) - 1);
  return (full[0] || alts[0] || ko).trim();
}
function trKindSeg(back) {
  return `<div class="seg tseg" style="margin:0 0 12px"><button class="${TR.kind !== 'order' ? 'on' : ''}" onclick="TR.kind='type';${back}">✏️ Gõ câu dịch</button><button class="${TR.kind === 'order' ? 'on' : ''}" onclick="TR.kind='order';${back}">🧩 Sắp xếp câu</button></div>`;
}
function trSets(dir) { return Object.values((ST.trans && ST.trans.sets) || {}).filter(s => !s.del && (s.dir || 'vk') === (dir || 'vk')).sort((a, b) => a.lv - b.lv || a.idx - b.idx); }
function trSet(id) { return ((ST.trans && ST.trans.sets) || {})[id]; }
function myRev() { return (ST.myrev = ST.myrev || {}); }
const inMine = id => { const m = myRev()[id]; return !!m && !m.del; };
function trStars() { return (ST.tstar = ST.tstar || {}); }
function trStarKey(it) { return it.set && it.n != null ? it.set + ':' + it.n : null; }
function trStarred(it) { const k = trStarKey(it); const v = k && trStars()[k]; return !!(v && !v.del); }
function trStarList() { return Object.entries(trStars()).filter(([k, v]) => !v.del).map(([k]) => { const [set, n] = [k.slice(0, k.lastIndexOf(':')), +k.slice(k.lastIndexOf(':') + 1)]; const s = trSet(set); const it = s && s.items.find(x => x.n === n); return it ? { ...it, set } : null; }).filter(Boolean); }
function trStat(id) { return ((ST.tstat = ST.tstat || {})[id]) || { n: 0, best: 0 }; }
// Thẻ luyện dịch ↔ ngữ pháp trang Ngữ pháp (để chia theo Bài)
const TR_SC1_GID = { 'sc1-1': 'gl1-3', 'sc1-2': 'gl1-4', 'sc1-3': 'gl1-5', 'sc1-4': 'gl1-6', 'sc1-5': 'gl1-8', 'sc1-6': 'gl1-7', 'sc1-7': 'gl1-9', 'sc1-8': 'gl1-10', 'sc1-9': 'gl1-11', 'sc1-10': 'gl1-13', 'sc1-11': 'gl1-14', 'sc1-12': 'gl1-18', 'sc1-13': 'gl1-19', 'sc1-14': 'gl1-16', 'sc1-15': 'gl1-26', 'sc1-16': 'gl1-15', 'sc1-17': 'gl1-17', 'sc1-18': 'gl1-32', 'sc1-19': 'gl1-28', 'sc1-20': 'gl1-20', 'sc1-21': 'gl1-30', 'sc1-22': 'gl1-23', 'sc1-23': 'gl1-25', 'sc1-24': 'gl1-27', 'sc1-25': 'gl1-31', 'sc1-26': 'gl1-24', 'sc1-27': 'gl1-35', 'sc1-28': 'gl1-36', 'sc1-29': 'gl1-29', 'sc1-30': 'gl1-37', 'sc1-31': 'gl1-38', 'sc1-32': 'gl1-39', 'sc1-33': 'gl1-33', 'sc1-34': 'gl1-34' };
function trGram(s) { const id = s.gid || TR_SC1_GID[s.id]; return id ? grammarList().find(x => x.id === id) : null; }
// Chia nhóm: 'gram' = theo Bài của trang Ngữ pháp · 'book' = theo Bài của sách Sơ cấp 2
function trGroups(lv, mode) {
  const ss = trSets().filter(s => s.lv === lv), G = {};
  const gi = s => { const g = trGram(s); return g && g.lv === lv ? g : null; };
  for (const s of ss) {
    const L = mode === 'book' ? (s.bk || 0) : (gi(s) ? gi(s).lesson : 0);
    (G[L] = G[L] || []).push(s);
  }
  const ord = s => { const g = gi(s); return mode === 'book' ? (s.bo ?? s.idx ?? 0) : g ? g.idx : (s.bk || 99) * 1000 + (s.idx || 0) % 1000; };
  return Object.keys(G).map(Number).sort((a, b) => (a || 999) - (b || 999)).map(L => ({ L, sets: G[L].sort((a, b) => ord(a) - ord(b)) }));
}
function trMode(lv) { return trSets().some(s => s.lv === lv && s.bk) ? (ST.settings.trGrp || 'gram') : 'gram'; }
function trExplain(s) {
  // Ưu tiên giải thích từ tài liệu; thêm ví dụ từ trang Ngữ pháp nếu cùng ngữ pháp
  const k = foldKo(s.key || s.title).replace(/^(n|v|a|va|na)/, '');
  // Có giải thích từ tài liệu → chỉ ghép ví dụ khi tên ngữ pháp trùng khớp hẳn (tránh lấy nhầm ngữ pháp TOPIK khác)
  const g0 = trGram(s); if (g0) return { text: s.explain || g0.explain || '', g: g0 };
  const g = k.length >= 2 ? grammarList().find(x => { const t = foldKo(x.title).replace(/^(n|v|a|va|na)/, ''); return t && (t === k || (!s.explain && (t.includes(k) || k.includes(t)))); }) : null;
  return { text: s.explain || (g && g.explain) || '', g };
}
const TR_N = [10, 20, 30, 0];
// Đáp án có nhiều cách ("누구랑/누구와/누구하고 점심 먹겠어요?") → tạo các phương án để chấm
function trAlts(ko) {
  const out = new Set([ko]);
  if (ko.includes('/')) {
    const parts = ko.split(/\s*\/\s*/); parts.forEach(p => out.add(p));
    const m = ko.match(/^(.*?)([^\s\/]+(?:\s*\/\s*[^\s\/]+)+)(.*)$/);
    if (m) m[2].split(/\s*\/\s*/).forEach(w => out.add(m[1] + w + m[3]));
  }
  return [...out];
}

/* ---------- Trang chính ---------- */
function TransHome(lv) {
  const sets = trSets(); const has = sets.length;
  const mine = Object.keys(myRev()).filter(id => inMine(id) && trSet(id));
  if (lv) return TransLevel(+lv);
  app().innerHTML = `${topBar('Luyện dịch', '', `<button class="iconbtn" onclick="KoPack.pick()" title="Nhập dữ liệu câu dịch">＋</button>`)}
    <div class="search"><input class="inp" id="tq" type="search" placeholder="🔎 Tìm ngữ pháp hoặc câu (tiếng Hàn, tiếng Việt)…" value="${esc(TR.q)}" oninput="TR.q=this.value;trSearch()" autocomplete="off"></div>
    <div id="tres"></div>
    <div id="tmain">
      <div class="seg tseg" style="margin:6px 0 14px"><button class="${TR.mode === 'sent' ? 'on' : ''}" onclick="TR.mode='sent';TransHome()">Việt → Hàn</button><button class="${TR.mode === 'kv' ? 'on' : ''}" onclick="TR.mode='kv';TransHome()">Hàn → Việt</button><button class="${TR.mode === 'read' ? 'on' : ''}" onclick="TR.mode='read';TransHome()">Dịch bài đọc</button></div>
      ${TR.mode === 'kv' ? kvList() : TR.mode === 'read' ? trReadList() : `
      <button class="diffcard" onclick="go('tmy')"><span class="gi">${themed() ? sticker('bang') : '⭐'}</span><span class="gtx"><b>Ôn tập của tôi</b><small>${mine.length ? `${mine.filter(id => myRev()[id].st !== 'done').length} chưa học · ${mine.filter(id => myRev()[id].st === 'done').length} đã ôn` : 'Bấm ＋ trên thẻ ngữ pháp để thêm vào đây'}</small></span><span class="gar">›</span></button>
      ${has ? '' : `<div class="note" style="margin-bottom:14px">Chưa có câu dịch. Bấm <b>＋</b> ở góc trên để nhập file dữ liệu em gửi (chỉ cần làm một lần, sau đó tự đồng bộ sang điện thoại).</div>`}
      <div class="${themed() ? 'kt-grid' : 'sq-grid'}">${[1, 2, 3, 4, 5, 6].map(n => { const ss = sets.filter(s => s.lv === n); const c = ss.reduce((a, s) => a + s.items.length, 0);
        if (themed()) return `<button class="kt kt${n}" onclick="go('trans/${n}')"><span class="kt-art"><svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">${bookArt(KT_ART[n - 1])}</svg></span><span class="kt-tx"><small>TOPIK</small><b>${n}</b><em>${TOPIK_LV_NAME[n]}</em><u>${ss.length ? `${ss.length} ngữ pháp<br>${c} câu` : 'chưa có'}</u></span></button>`;
        return `<button class="gsq lv${n}" onclick="go('trans/${n}')"><span class="gt" style="font-size:26px">TOPIK ${n}</span><span class="m">${TOPIK_LV_NAME[n]}</span><span class="chip tp two">${ss.length ? `${ss.length} ngữ pháp<br>${c} câu` : 'chưa có'}</span></button>`; }).join('')}</div>`}
    </div>`;
  if (TR.q) trSearch();
}
function trCard(s, mode) {
  const st = trStat(s.id), m = inMine(s.id); const g = trGram(s);
  const tno = mode === 'book' ? (s.bk ? 'Sơ cấp 2 · Bài ' + s.bk : s.tag || '') : g && g.lv === s.lv ? 'Bài ' + g.lesson : s.bk ? 'Sơ cấp 2 · Bài ' + s.bk : (s.lesson ? 'Bài ' + s.lesson : s.tag || '');
  return `<div class="tcard"><button class="tbody" onclick="go('tset/${s.id}')">
      <span class="tno">${esc(tno)}</span><span class="tt ko">${esc(s.title)}</span><span class="tsub">${s.items.length} câu${st.n ? ` · tốt nhất ${st.best}%` : ''}</span>${Mark.html('t:' + s.id)}</button>
    <button class="tplus ${m ? 'on' : ''}" title="${m ? 'Đã có trong Ôn tập của tôi (bấm để bỏ)' : 'Thêm vào Ôn tập của tôi'}" onclick="trToggleMine('${s.id}',this)">${m ? '✓' : '＋'}</button></div>`;
}
function trToggleMine(id, btn) {
  const M = myRev();
  if (M[id] && !M[id].del) { M[id] = { st: M[id].st, del: 1, u: Date.now() }; toast('Đã bỏ khỏi Ôn tập của tôi'); }
  else { M[id] = { st: 'todo', u: Date.now() }; toast('Đã thêm vào Ôn tập của tôi'); }
  save(); if (btn) { const on = !M[id].del; btn.classList.toggle('on', on); btn.textContent = on ? '✓' : '＋'; }
}
function TransLevel(lv) {
  const ss = trSets().filter(s => s.lv === lv);
  const hasBk = ss.some(s => s.bk), mode = trMode(lv);
  const groups = trGroups(lv, mode);
  const head = L => mode === 'book' ? (L ? 'Sơ cấp 2 · Bài ' + L : 'Phần thêm') : (L ? 'Bài ' + L : 'Ngữ pháp thêm (không có trong trang Ngữ pháp)');
  app().innerHTML = `${topBar('TOPIK ' + lv + ' · Luyện dịch', 'trans')}
    ${ss.length ? `<div class="small muted" style="margin:-6px 2px 10px">${ss.length} ngữ pháp · ${ss.reduce((a, s) => a + s.items.length, 0)} câu. Bấm ＋ để thêm vào Ôn tập của tôi.</div>
      ${hasBk ? `<div class="seg" style="margin:0 0 6px"><button class="${mode === 'gram' ? 'on' : ''}" onclick="setS('trGrp','gram');route()">Theo bài trang Ngữ pháp</button><button class="${mode === 'book' ? 'on' : ''}" onclick="setS('trGrp','book');route()">Theo bài sách Sơ cấp 2</button></div>` : ''}
      ${groups.map(({ L, sets }) => `<div class="lesson-h"><span>${head(L)} <span class="small muted" style="font-weight:600">· ${sets.length} ngữ pháp</span></span><button class="btn sm ghost" onclick="go('tplay/les:${lv}:${mode}:${L}')">✏️ Luyện ${L ? 'bài ' + L : 'phần này'}</button></div><div class="tgrid">${sets.map(s => trCard(s, mode)).join('')}</div>`).join('')}`
      : `<div class="card empty2"><b>Chưa có câu dịch TOPIK ${lv}</b><p>Khi chị cần, nhắn em nhập thêm tài liệu cho cấp này nhé.</p></div>`}`;
}
function trSearch() {
  const box = $('#tres'), main = $('#tmain'); if (!box) return;
  const raw = TR.q.trim(), qk = foldKo(raw), isKo = /[가-힣ㄱ-ㅎ]/.test(qk);
  if (!raw) { box.innerHTML = ''; main.hidden = false; return; }
  main.hidden = true;
  const sets = trSets().filter(s => (isKo && foldKo(s.title).includes(qk)) || viHit(s.title + ' ' + (s.mean || ''), raw));
  const sents = []; for (const s of trSets()) for (const it of s.items) { if ((isKo && foldKo(it.ko).includes(qk)) || viHit(it.vi, raw) === 2) sents.push([s, it]); if (sents.length >= 60) break; }
  box.innerHTML = `<div class="small muted" style="margin:8px 2px 10px">${sets.length + sents.length ? `Tìm thấy <b>${sets.length}</b> ngữ pháp · <b>${sents.length}${sents.length >= 60 ? '+' : ''}</b> câu` : 'Không tìm thấy'} cho “${esc(raw)}”</div>
    ${sets.length ? `<div class="tgrid" style="margin-bottom:14px">${sets.map(s => trCard(s)).join('')}</div>` : ''}
    <div class="wlist">${sents.map(([s, it]) => `<button class="witem" onclick="go('tset/${s.id}')"><span class="grow" style="min-width:0"><div class="m" style="color:var(--text);white-space:normal">${esc(it.vi)}</div><div class="w ko" style="font-size:16px">${esc(it.ko)}</div></span><span class="chip tp">${esc(s.title)}</span></button>`).join('')}</div>`;
}

/* ---------- Thẻ ngữ pháp: giải thích + chọn số câu ---------- */
function TransSet(id) {
  const s = trSet(id); if (!s) return go('trans');
  const ex = trExplain(s); const st = trStat(id); const m = myRev()[id];
  const n = ST.settings.trN ?? 10;
  app().innerHTML = `${topBar(esc(s.title), 'trans/' + s.lv, `<button class="iconbtn" onclick="trToggleMine('${id}');route()" title="Ôn tập của tôi">${m && !m.del ? '★' : '☆'}</button>`)}
    <div class="card">
      <div class="eyebrow">Cách dùng</div>
      <h2 class="ko" style="margin:4px 0 6px;font-size:24px">${esc(s.title)}</h2><div style="margin-bottom:6px">${Mark.html('t:' + id)}</div>
      ${s.mean ? `<div style="font-weight:600;font-size:17px">${esc(s.mean)}</div>` : ''}
      ${ex.text ? `<div class="texp">${esc(ex.text).replace(/\n/g, '<br>')}</div>` : '<div class="muted small" style="margin-top:8px">Chưa có phần giải thích.</div>'}
      ${ex.g ? `<div class="section-t" style="margin-top:14px"><h3 style="font-size:16px">Ví dụ (trang Ngữ pháp)</h3><button class="btn sm ghost" onclick="go('gram/${ex.g.id}')">Xem ngữ pháp ›</button></div><div class="exs">${(ex.g.ex || []).map(e => exHtmlGram(e, true)).join('')}</div>` : ''}
    </div>
    <div class="card" style="margin-top:12px">
      <div class="eyebrow" style="margin-bottom:10px">Luyện dịch Việt → Hàn</div>
      ${trKindSeg('route()')}
      <div class="row wrap" style="gap:8px;margin:0 0 12px">${TR_N.map(v => `<button class="pill ${n === v ? 'on' : ''}" onclick="setS('trN',${v});route()">${v || 'Toàn bộ'}${v ? ' câu' : ` (${s.items.length})`}</button>`).join('')}</div>
      <button class="btn primary block" onclick="go('tplay/${id}')">${TR.kind === 'order' ? '🧩 Bắt đầu sắp xếp' : '✏️ Bắt đầu dịch'}</button>
      ${st.n ? `<div class="small muted center" style="margin-top:8px">Đã luyện ${st.n} lần · tốt nhất ${st.best}%</div>` : ''}
    </div>`;
}

/* ---------- Ôn tập của tôi ---------- */
function TransMine() {
  const M = myRev(); const ids = Object.keys(M).filter(id => !M[id].del && trSet(id));
  const todo = ids.filter(id => M[id].st !== 'done').map(trSet), done = ids.filter(id => M[id].st === 'done').map(trSet);
  const n = ST.settings.trN ?? 10;
  const col = (list, st) => list.length ? list.map(s => `<div class="mrow"><button class="grow mtitle" onclick="go('tset/${s.id}')"><b class="ko">${esc(s.title)}</b><small>TOPIK ${s.lv} · ${s.items.length} câu${trStat(s.id).n ? ` · tốt nhất ${trStat(s.id).best}%` : ''}</small></button>
      <button class="btn sm ghost" onclick="trMove('${s.id}','${st === 'done' ? 'todo' : 'done'}')">${st === 'done' ? '← Chưa học' : 'Đã ôn →'}</button><button class="iconbtn sm" title="Bỏ" onclick="trToggleMine('${s.id}');route()">✕</button></div>`).join('')
    : `<div class="muted small" style="padding:10px 4px">${st === 'done' ? 'Chưa có thẻ nào. Làm bài đạt từ 80% hoặc bấm "Đã ôn →" để chuyển sang đây.' : 'Trống.'}</div>`;
  const stars = trStarList();
  app().innerHTML = `${topBar('Ôn tập của tôi', 'trans')}
    <div class="card" style="margin-bottom:12px"><div class="row" style="align-items:center;gap:10px"><span style="font-size:26px">⭐</span><div class="grow"><b>Câu đánh dấu cần ôn lại</b><div class="small muted">${stars.length ? stars.length + ' câu · bấm ☆ trên câu khi làm bài để thêm/bỏ' : 'Khi làm bài, bấm ☆ ở góc câu để đánh dấu câu cần ôn lại.'}</div></div>
      <button class="btn primary" onclick="go('tplay/my:star')" ${stars.length ? '' : 'disabled'}>Ôn ${stars.length || ''} câu</button></div></div>
    ${ids.length ? `<div class="card"><div class="eyebrow" style="margin-bottom:10px">Làm bài cho tất cả thẻ</div>
      ${trKindSeg('route()')}
      <div class="row wrap" style="gap:8px;margin:0 0 12px">${TR_N.map(v => `<button class="pill ${n === v ? 'on' : ''}" onclick="setS('trN',${v});route()">${v || 'Toàn bộ'}${v ? ' câu' : ''}</button>`).join('')}</div>
      <div class="row" style="gap:8px"><button class="btn primary grow" onclick="go('tplay/my:todo')" ${todo.length ? '' : 'disabled'}>✏️ Thẻ chưa học (${todo.length})</button><button class="btn grow" onclick="go('tplay/my:all')">Tất cả (${ids.length})</button></div></div>` : ''}
    <div class="mcols">
      <div class="card mcol"><h3>Chưa học <span class="cnt">${todo.length}</span></h3>${col(todo, 'todo')}</div>
      <div class="card mcol"><h3>Đã ôn <span class="cnt">${done.length}</span></h3>${col(done, 'done')}</div>
    </div>
    ${ids.length ? '' : `<div class="note" style="margin-top:12px">Vào Luyện dịch → chọn TOPIK → bấm ＋ trên thẻ ngữ pháp để thêm vào đây.</div>`}`;
}
function trMove(id, st) { const M = myRev(); M[id] = { st, u: Date.now() }; save(); route(); }

/* ---------- Dịch bài đọc ---------- */
function trReadList() {
  const list = readList().filter(r => readSentences(r.text).flat().length);
  return [1, 2, 3, 4, 5, 6].map(n => { const rs = list.filter(r => r.lv === n); if (!rs.length) return '';
    return `<div class="section-t"><h3>TOPIK ${n}</h3></div><div class="sq-grid">${rs.map((r, i) => { const st = trStat('r:' + r.id);
      return `<button class="rsq" style="--dc:${DECK_COLORS[(i + n) % DECK_COLORS.length]}" onclick="go('tplay/r:${r.id}')">${st.n ? `<span class="due" style="background:#d9f0df;color:#3f8a55">✓ ${st.best}%</span>` : ''}<span class="rno">${readSentences(r.text).flat().length} câu</span><span class="rt ko">${esc(r.title)}</span><span class="rtag">${r.tv ? 'Có bản dịch sẵn' : 'Dịch tự động'}</span></button>`; }).join('')}</div>`; }).join('')
    || '<div class="card empty2"><b>Chưa có bài đọc</b></div>';
}

/* ---------- Làm bài dịch ---------- */
async function TransPlay(src) {
  let items = [], title = '', back = 'trans', key = src, ordered = false;
  const N = ST.settings.trN ?? 10;
  if (src.startsWith('r:')) {
    const r = readById(src.slice(2)); if (!r) return go('trans');
    const ko = readSentences(r.text).flat(); title = r.title; back = 'trans'; ordered = true; TR.mode = 'read';
    items = ko.map((k, i) => ({ ko: k, vi: (r.tv || [])[i] || '' }));
  } else if (src.startsWith('les:')) {
    const [, lv, mode, L] = src.split(':'); const gr = trGroups(+lv, mode).find(x => x.L === +L);
    if (!gr) return go('trans/' + lv);
    items = gr.sets.flatMap(s => s.items.map(it => ({ ...it, set: s.id })));
    title = +L ? (mode === 'book' ? 'Sơ cấp 2 · Bài ' : 'Bài ') + L : 'Ngữ pháp thêm'; back = 'trans/' + lv;
  } else if (src === 'my:star') {
    items = trStarList(); title = 'Câu đánh dấu ⭐'; back = 'tmy';
  } else if (src.startsWith('my:')) {
    const M = myRev(); const ids = Object.keys(M).filter(id => !M[id].del && trSet(id) && (src === 'my:all' || M[id].st !== 'done'));
    items = ids.flatMap(id => trSet(id).items.map(it => ({ ...it, set: id }))); title = 'Ôn tập của tôi'; back = 'tmy';
  } else { const s = trSet(src); if (!s) return go('trans'); items = s.items.map(it => ({ ...it, set: s.id })); title = s.title; back = 'tset/' + s.id; }
  if (!ordered) { items = shuffle(items); if (N) items = items.slice(0, N); }
  if (!items.length) return go(back);
  if (ordered && items.some(x => !x.vi)) {
    app().innerHTML = `${topBar(esc(title), back)}<div class="card center" style="padding:30px">Đang chuẩn bị bản dịch tiếng Việt…</div>`;
    for (const it of items) if (!it.vi) it.vi = await trVi(it.ko).catch(() => '');
    items = items.filter(x => x.vi);
    if (!items.length) { app().innerHTML = `${topBar(esc(title), back)}<div class="card empty2"><b>Cần có mạng</b><p>Bài này chưa có bản dịch sẵn, app cần mạng để dịch tự động.</p></div>`; return; }
  }
  let i = 0, score = 0; const log = [];
  const kind = src.startsWith('r:') ? 'type' : TR.kind;
  if (!VIW.set) { await viWordsLoad(); }
  let ord = null; // { ans, pool:[{t,used}], pick:[idx] }
  const tkey = e => {
    if (Modal.isOpen() || !$('#tfb') || e.defaultPrevented) return;
    if (e.key === 'Enter' && $('#tnext') && document.activeElement && document.activeElement.id !== 'tans' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); $('#tnext').click(); }
  };
  document.addEventListener('keydown', tkey); cleanup = () => document.removeEventListener('keydown', tkey);
  const render = () => {
    if (i >= items.length) return finish();
    const it = items[i];
    const vi = viSpans(it.vi);
    if (kind === 'order') { const ans = trOrderAns(it.ko); const toks = ans.split(/\s+/).filter(Boolean); let sh = shuffle(toks.map((t, k) => ({ t, k })));
      for (let tries = 0; tries < 5 && toks.length > 1 && sh.every((x, k) => x.k === k); tries++) sh = shuffle(sh);
      ord = { ans, pool: sh.map(x => ({ t: x.t, used: false })), pick: [] }; }
    app().innerHTML = `${topBar(esc(title), back, `<span class="muted">${i + 1}/${items.length}</span>`)}
      <div class="progress"><i style="width:${i / items.length * 100}%"></i></div>
      <div class="card qbox">
        <div class="row" style="justify-content:space-between;align-items:center;gap:8px"><div class="small muted grow">Dịch sang tiếng Hàn${it.set && src.startsWith('my:') ? ' · ' + esc(trSet(it.set).title) : ''}</div>
          ${trStarKey(it) ? `<button class="qstar ${trStarred(it) ? 'on' : ''}" title="Đánh dấu câu cần ôn lại" onclick="TransPlay.star(this)">${trStarred(it) ? '★' : '☆'}</button>` : ''}
          <button class="pill ${TR.look ? 'on' : ''}" onclick="TR.look=!TR.look;this.classList.toggle('on');$('#tvi').classList.toggle('look',TR.look);TransPlay.closePop()">🔍 Tra nghĩa ${TR.look ? 'bật' : 'tắt'}</button></div>
        <div id="tvi" class="tvi ${TR.look ? 'look' : ''}">${vi}</div>
        <div id="tpop" class="tpop" hidden></div>
        <div id="thint" class="thint"></div>
        ${kind === 'order' ? `<div class="small muted" style="margin-top:12px">Chạm các từ theo đúng thứ tự (chạm từ đã chọn để bỏ):</div>
        <div id="oans" class="oans ko"></div><div id="opool" class="opool ko"></div>
        <div class="row" style="gap:8px;margin-top:10px" id="tbtns"><button class="btn ghost" onclick="TransPlay.oreset()">↺ Xếp lại</button><button class="btn primary grow" onclick="TransPlay.check()">Kiểm tra</button></div>`
        : `<textarea class="inp ko" id="tans" rows="2" placeholder="Gõ câu tiếng Hàn…" style="font-size:19px;margin-top:10px"></textarea>
        <div class="row" style="gap:8px;margin-top:10px" id="tbtns"><button class="btn ghost" onclick="TransPlay.hint()">💡 Gợi ý từ vựng</button><button class="btn primary grow" onclick="TransPlay.check()">Kiểm tra</button></div>`}
        <div id="tfb" style="margin-top:12px"></div></div>`;
    qnav(i, d => { if ($('#tnext')) commit(); if (i + d >= 0) { i += d; render(); } });
    const ta = $('#tans');
    if (ta) { ta.focus({ preventScroll: true });
      ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#tnext') ? $('#tnext').click() : TransPlay.check(); } }); }
    else TransPlay.odraw();
    $('#tvi').addEventListener('click', async e => {
      const w = e.target.closest('.tw'); if (!w || !TR.look) return;
      speechSynthesis.cancel();
      $$('.tw.on').forEach(x => x.classList.remove('on')); w.classList.add('on');
      const word = w.textContent.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''); if (!word) return;
      const pop = $('#tpop'); pop.hidden = false; pop.innerHTML = `<b>${esc(word)}</b> → <span class="ko" id="tpk">…</span> <button class="iconbtn sm" onclick="TransPlay.closePop()">✕</button>`;
      const got = await KoLemma.match(word, items[i].ko).catch(() => null);
      if (!w.classList.contains('on') || !$('#tpk')) return;
      $('#tpk').textContent = got === null ? '(cần mạng)' : got.length ? got.join(' · ') : 'không có từ riêng trong đáp án';
    });
  };
  TransPlay.closePop = () => { const p = $('#tpop'); if (p) p.hidden = true; $$('.tw.on').forEach(x => x.classList.remove('on')); };
  TransPlay.odraw = () => {
    if (!ord) return; const done = !!$('#tnext');
    $('#oans').innerHTML = ord.pick.length ? ord.pick.map((k, j) => `<button class="ochip on" ${done ? 'disabled' : ''} onclick="TransPlay.otap(${j},1)">${esc(ord.pool[k].t)}</button>`).join('') : '<span class="muted small">…</span>';
    $('#opool').innerHTML = ord.pool.map((x, k) => `<button class="ochip ${x.used ? 'used' : ''}" ${x.used || done ? 'disabled' : ''} onclick="TransPlay.otap(${k},0)">${esc(x.t)}</button>`).join('');
  };
  TransPlay.otap = (k, fromAns) => {
    if ($('#tnext')) return;
    if (fromAns) { const p = ord.pick.splice(k, 1)[0]; ord.pool[p].used = false; }
    else { ord.pool[k].used = true; ord.pick.push(k); }
    TransPlay.odraw();
  };
  TransPlay.oreset = () => { if ($('#tnext') && !ord.retry) return; ord.pool.forEach(x => x.used = false); ord.pick = []; TransPlay.odraw(); };
  TransPlay.oretry = () => { ord.retry = true; ord.pool.forEach(x => x.used = false); ord.pick = []; $('#tfb').innerHTML = ''; $('#tbtns').style.display = ''; TransPlay.odraw(); };
  TransPlay.star = btn => {
    const it = items[i]; const k = trStarKey(it); if (!k) return; const S = trStars();
    const on = !trStarred(it); S[k] = on ? { u: Date.now() } : { del: 1, u: Date.now() }; save();
    btn.classList.toggle('on', on); btn.textContent = on ? '★' : '☆'; toast(on ? 'Đã đánh dấu câu cần ôn lại ⭐' : 'Đã bỏ đánh dấu');
  };
  // Viết lại: ẩn đáp án, xoá câu đã gõ để viết lại (kết quả lần đầu vẫn giữ)
  TransPlay.retry = keep => {
    const ta = $('#tans'); if (!ta || !$('#tnext')) return;
    $('#tfb').innerHTML = ''; $('#tbtns').style.display = ''; items[i].retry = true; Rewrite.open(ta, keep);
  };
  TransPlay.hint = () => {
    const it = items[i]; const toks = KoLemma.words(it.ko);
    $('#thint').innerHTML = `<div class="small muted" style="margin:8px 0 4px">Các từ trong đáp án, dạng nguyên thể (đã xáo trộn):</div>${shuffle(toks).map(t => `<span class="hchip ko">${esc(t)}</span>`).join('')}`;
  };
  TransPlay.check = () => {
    if ($('#tnext')) return;
    const it = items[i];
    if (kind === 'order') return TransPlay.ocheck(it);
    const mine = $('#tans').value.trim();   // ô trống vẫn xem được đáp án
    const noSp = t => t.replace(/(^|\s)(A|B|가|나)\s*:\s*/g, '$1');
    const sim = Math.max(...trAlts(it.ko).map(a => similarity(noSp(mine), noSp(a)))); const auto = sim >= 0.9;
    $('#tbtns').style.display = 'none'; $('#tans').readOnly = true; $('#tans').style.borderColor = auto ? 'var(--green)' : 'var(--red)';
    // Chấm tự động (giống ≥ 90% là đúng); lần viết lại không đổi kết quả lần đầu
    if (it.again) { if (!it.retry && !it.graded) it.miss = !auto; } else if (!it.retry && !it.graded) log.push({ it, mine, sim, ok: auto ? 1 : 0 });
    $('#tfb').innerHTML = `<div style="font-weight:700;color:${auto ? '#4d9a6c' : '#c35f5f'}">${auto ? '✓ Đúng rồi' : `✗ Chưa đúng · giống đáp án ${Math.round(sim * 100)}%`}${it.retry ? ' <span class="small muted">(lần viết lại, không tính điểm)</span>' : ''}</div>
      <div class="small muted" style="margin-top:8px">Đáp án sách (rê chuột hoặc chạm vào từ để tra nghĩa):</div><div class="ko tansr" data-lk="${esc(it.ko)}" data-lv="${esc(it.vi)}">${exLookHtml(it.ko)} <button class="say exsay" onclick="TTS.speak(this.dataset.t)" data-t="${esc(it.ko)}">🔊</button></div>
      ${auto && sim === 1 ? '' : `<div class="small muted" style="margin-top:8px">So sánh (đỏ gạch = thừa/sai, xanh = thiếu):</div><div class="ko diff">${diffHtml(mine.replace(/\s+/g, ' '), it.ko)}</div>`}
      <div class="row" style="gap:8px;margin-top:12px"><button class="btn grow" onclick="TransPlay.retry()">✏️ Viết lại <span class="kbd">Cách</span></button><button class="btn primary grow" id="tnext" onclick="TransPlay.mark()">Tiếp tục <span class="kbd">Enter</span></button></div>`;
    Rewrite.arm($('#tans'), TransPlay.retry); TTS.speak(it.ko);
  };
  TransPlay.ocheck = it => {
    if (ord.pick.length < ord.pool.length) return toast('Chị xếp hết các từ trước nhé');
    const mine = ord.pick.map(k => ord.pool[k].t).join(' ');
    const norm = x => noPunct(x).replace(/\s/g, '');
    const ok = trAlts(it.ko).some(a => norm(a) === norm(mine));
    $('#tbtns').style.display = 'none';
    $('#tfb').innerHTML = `<div style="font-weight:700;color:${ok ? '#4d9a6c' : '#c0504d'}">${ok ? '✓ Đúng rồi!' : '✗ Chưa đúng thứ tự'}</div>
      <div class="small muted" style="margin-top:8px">Đáp án sách:</div><div class="ko tansr" data-lk="${esc(ord.ans)}" data-lv="${esc(it.vi)}">${exLookHtml(it.ko)} <button class="say exsay" onclick="TTS.speak(this.dataset.t)" data-t="${esc(ord.ans)}">🔊</button></div>
      ${ok ? '' : `<div class="small muted" style="margin-top:8px">So sánh (đỏ gạch = sai chỗ, xanh = đúng phải là):</div><div class="ko diff">${diffHtml(mine, ord.ans)}</div>`}
      ${ok || ord.retry ? `<button class="btn primary block" id="tnext" style="margin-top:12px" onclick="TransPlay.mark()">Tiếp tục</button>`
        : `<div class="row" style="gap:8px;margin-top:12px"><button class="btn grow" onclick="TransPlay.oretry()">↺ Xếp lại</button><button class="btn primary grow" id="tnext" onclick="TransPlay.mark()">Tiếp tục</button></div>`}`;
    if (it.again) { if (!ord.retry && !it.graded) it.miss = !ok; } else if (!ord.retry && !it.graded) log.push({ it, mine, sim: ok ? 1 : 0, ok: ok ? 1 : 0 });
    else if (ok) $('#tfb').insertAdjacentHTML('afterbegin', '<div class="small muted">(Lần xếp lại không tính điểm)</div>');
    TransPlay.odraw(); TTS.speak(ord.ans);
  };
  TransPlay.mark = ok => {
    commit(ok); i++; render();
  };
  // Ghi kết quả câu đang xem (chỉ lần đầu)
  const commit = ok => {
    const cur = items[i]; if (cur.graded) return;
    if (!cur.again) { const l = log.find(x => x.it === cur); if (ok !== undefined && l) l.ok = ok; if (l && l.ok) score++; cur.miss = !(l && l.ok); }
    if (cur.miss) requeue(items, i);
    cur.graded = true;
  };
  const finish = () => {
    const total = items.filter(x => !x.again).length;
    const pct = Math.round(score / total * 100);
    const keys = src.startsWith('my:') ? [...new Set(items.map(x => x.set))] : [key];
    ST.tstat = ST.tstat || {};
    if (!src.startsWith('my:') && !items.redo) { const st = trStat(key); st.n++; st.best = Math.max(st.best, pct); st.u = Date.now(); ST.tstat[key] = st; Mark.done('t:' + key); }
    const M = myRev(); let moved = 0;
    for (const k of items.redo ? [] : keys) { const part = log.filter(l => (l.it.set || key) === k); const p = part.length ? part.filter(l => l.ok).length / part.length : 0;
      if (M[k] && !M[k].del && M[k].st !== 'done' && p >= 0.8) { M[k] = { st: 'done', u: Date.now() }; moved++; } }
    save();
    const wrong = log.filter(l => !l.ok);
    app().innerHTML = `${topBar('Kết quả', back)}<div class="card done-box"><div class="big">${pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div><h2>${score}/${total} câu đúng</h2>
      ${moved ? `<div class="small" style="color:#3f8a55">Đã chuyển ${moved} thẻ sang "Đã ôn".</div>` : ''}
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" onclick="route()">Làm lại</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>
      ${wrong.length ? `<div class="section-t"><h3>Câu cần xem lại <span class="cnt">${wrong.length}</span></h3></div><div class="wlist">${wrong.map(l => `<div class="witem" style="display:block"><div class="m" style="color:var(--text);white-space:normal">${esc(l.it.vi)}</div><div class="ko diff" style="margin-top:4px">${diffHtml(l.mine.replace(/\s+/g, ' '), l.it.ko)}</div><div class="ko" style="margin-top:4px;font-weight:600">${esc(l.it.ko)}</div></div>`).join('')}</div>` : ''}`;
    redoBar(items, () => { i = 0; score = 0; log.length = 0; render(); });
  };
  render();
}
const TKCACHE = (() => { try { return JSON.parse(localStorage.getItem('tk-cache') || '{}'); } catch (e) { return {}; } })();
/* ---------- Tra nghĩa theo đáp án: đưa từ trong câu tiếng Hàn về dạng nguyên thể ---------- */
const KoLemma = {
  PART: ['에서는', '에게서', '에서', '에게', '한테', '께서', '까지', '부터', '처럼', '보다', '으로', '이랑', '하고', '이나', '에는', '밖에', '마다', '와', '과', '랑', '은', '는', '이', '가', '을', '를', '에', '도', '만', '의', '로', '나'],
  EXTRA: ('시다 짜다 달다 하다 있다 없다 이다 아니다 가다 오다 보다 먹다 마시다 자다 살다 알다 모르다 주다 받다 사다 팔다 놀다 만들다 읽다 듣다 걷다 묻다 쓰다 서다 앉다 눕다 돕다 입다 벗다 신다 잡다 찾다 웃다 울다 타다 내리다 열다 닫다 켜다 끄다 배우다 가르치다 기다리다 만나다 보내다 쉬다 뛰다 날다 씻다 찍다 치다 춤추다 부르다 고르다 다니다 나가다 나오다 들어가다 들어오다 올라가다 내려가다 돌아가다 돌아오다 가져가다 가져오다 도와주다 말다 싶다 않다 못하다 좋다 싫다 크다 작다 많다 적다 길다 짧다 높다 낮다 비싸다 싸다 덥다 춥다 쉽다 어렵다 맵다 예쁘다 바쁘다 아프다 배고프다 기쁘다 슬프다 새롭다 가깝다 멀다 빠르다 느리다 늦다 이르다 같다 다르다 그렇다 이렇다 저렇다 어떻다 낫다 짓다 붓다 젓다 늘다 줄다 벌다 걸다 들다 일어나다 일어서다 지내다 끝나다 시작되다 잊다 잃다 남다 넘다 되다 몰래 원래 본래 오래 함께 절대 그대로 이대로 저대로 제대로 마음대로 멋대로 따로 서로 홀로 새로 도로 바로 주로 별로 대체로 실제로 정말로 진짜로 억지로 저절로 스스로 날로 그래서 그래도 그러나 그러면 그러니까 그런데 그리고 그러므로 하지만 게다가 더구나 따라서 오히려 차라리 도리어 비로소 마침내 드디어 결국 아까 이따 아직 벌써 이미 금방 방금 당장 잠깐 잠시 한참 한동안 여태 여전히 어느새 문득 갑자기 별안간 너무 아주 매우 훨씬 더욱 가장 거의 겨우 고작 간신히 가까스로 하마터면 자칫 모두 전부 다들 각각 각자 일일이 낱낱이 골고루 고루 두루 어서 얼른 빨리 천천히 살살 살며시 슬며시 살짝 슬쩍 몽땅 잔뜩 듬뿍 실컷 마음껏 힘껏 한껏 자주 가끔 종종 늘 항상 언제나 줄곧 내내 계속 다시 또다시 거듭 새삼 혹시 만약 만일 설령 비록 아무리 도대체 대체 과연 역시 물론 어쩌면 아마 아마도 분명히 틀림없이 반드시 꼭 결코 도저히 좀처럼 전혀 일부러 억척같이 괜히 공연히 헛되이 함부로 감히 차마 끝내 기어이 기어코 부디 제발 멀리 가까이 높이 깊이 널리 달리 많이 적이 같이 나란히 곧게 곧바로 곧장 일찍 늦게 미리 나중에 먼저 처음 마지막 올해 작년 내년 모레 글피 그제 어제 오늘 내일 요즘 요새 평소 한때 이때 그때 접때 사자 남자 감자 피자 효자 반지 나라 바람 기름 사과 구름 빨래 모임 피해 새해 진지 도시 민지 기대 지하 놀이 단지 빨대 살림 싸움 웃음 종이 책임 크기 타자 파도 편지 피곤 화가 휴가 수고 자랑 여기 오랜만 자기소개 고프다 배고프다 구하다 소리치다 짜증내다 뻔하다 교체하다 맞히다 혼나다 정해지다 그만두다 목마르다 비하다 대하다').split(' '),
  _known: null, _pred: null,
  known() {
    if (!this._known) this._known = new Set([...Object.keys(self.TOPIK_LEX || {}), ...allWords().map(w => w.word), ...this.EXTRA]);
    return this._known;
  },
  // các dạng biến đổi của gốc động/tính từ (so theo từng chữ cái Hàn)
  stems(word) {
    const s = word.slice(0, -1).normalize('NFD'), out = [s], cut = s.slice(0, -1), end = s.slice(-1), O = '\u110B';
    if (end === '\u11AF') out.push(cut);                                   // ㄹ rụng
    if (end === '\u11B8') out.push(cut + O + '\u116E', cut + O + '\u1169', cut + O + '\u116F', cut + O + '\u116A'); // ㅂ → 우
    if (end === '\u11AE') out.push(cut + '\u11AF', cut + '\u11AF\u110B\u1173', cut + '\u11AF\u110B\u1165'); // ㄷ → ㄹ
    if (end === '\u11BA') out.push(cut + O + '\u1165', cut + O + '\u1161', cut + O + '\u1173'); // ㅅ rụng
    if (end === '\u11C2') out.push(cut, cut.slice(0, -1) + '\u1162');      // ㅎ
    if (end === '\u1173') { out.push(cut + '\u1165', cut + '\u1161');       // ㅡ rụng
      if (cut.endsWith('\u1105')) { const b = cut.slice(0, -1); out.push(b + '\u11AF\u1105\u1165', b + '\u11AF\u1105\u1161'); } } // 르
    const vv = { '\u1175': '\u1167', '\u1169': '\u116A', '\u116E': '\u116F', '\u116C': '\u116B' }[end];
    if (vv) out.push(cut + vv);                                            // 시어 → 셔, 오아 → 와
    if (word.endsWith('하다')) out.push(cut + '\u1162');                   // 하 → 해
    return out;
  },
  lemma(tok) {
    const w = tok.replace(/[^가-힣]/g, ''); if (!w) return '';
    const K = this.known();
    if (K.has(w)) return w;
    const bare = this.PART.filter(p => w.length > p.length && w.endsWith(p)).map(p => w.slice(0, -p.length));
    const noun = bare.find(b => K.has(b)); if (noun) return noun;
    if (!this._pred) this._pred = [...K].filter(x => x.length > 1 && x.endsWith('다') && /^[가-힣]+$/.test(x)).map(x => ({ w: x, v: this.stems(x) }));
    const n = w.normalize('NFD'); let best = '', len = 0;
    for (const p of this._pred) for (const v of p.v) if (n.startsWith(v)) { const sc = v.length + (v === p.v[0] ? 0.5 : 0); if (sc > len) { best = p.w; len = sc; } }
    if (best && len >= 2) return best;
    const h = w.search(/(합니|해요|해서|했|하고|하는|하지|하면|할|한$)/); if (h > 0) return w.slice(0, h) + '하다';
    const g = guessBase(w); return g;
  },
  words(sentence) { return [...new Set(sentence.split(/[\/]/)[0].replace(/(^|\s)(A|B|가|나)\s*:/g, ' ').split(/\s+/).map(t => this.lemma(t)).filter(Boolean))]; },
  // các nghĩa tiếng Việt của một từ: từ vựng của chị + từ điển của Google
  async meanings(w) {
    const mine = allWords().find(x => x.word === w); const out = mine && mine.vi ? [mine.vi] : [];
    const K = 'lm:' + w; let g = TKCACHE[K];
    if (!g) {
      try {
        const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=ko&tl=vi&dt=t&dt=bd&q=' + encodeURIComponent(w));
        const j = await r.json();
        g = [(j[0] || []).map(x => x[0]).join(''), ...(j[1] || []).flatMap(p => p[1] || [])].join(', ');
        TKCACHE[K] = g; try { localStorage.setItem('tk-cache', JSON.stringify(TKCACHE)); } catch (e) { }
      } catch (e) { g = ''; }
    }
    if (g) out.push(g);
    return out.join(', ');
  },
  // cụm tiếng Việt được chạm ↔ (các) từ trong đáp án
  async match(phrase, sentence) {
    const syl = t => (t.toLowerCase().normalize('NFC').match(/\p{L}+/gu) || []);
    const want = syl(phrase), list = this.words(sentence);
    const found = await Promise.all(list.map(async (w, at) => {
      const senses = (await this.meanings(w)).split(/[,;\/()]+/).map(syl).filter(a => a.length);
      let hit = [], score = 0;
      for (const s of senses) { const h = want.filter(x => s.includes(x)); const sc = h.length + h.length / s.length; if (sc > score) { hit = h; score = sc; } }
      return { w, at, hit, score };
    }));
    const need = new Set(want), pick = [];
    for (const f of found.sort((a, b) => b.score - a.score)) if (f.hit.some(x => need.has(x))) { pick.push(f); f.hit.forEach(x => need.delete(x)); }
    if (!pick.length) {   // nghĩa không trùng chữ: so bản dịch Việt → Hàn với các từ trong đáp án
      const k = await trKo(phrase).catch(() => '');
      const near = list.filter(w => k && (k.includes(w) || (w.length > 1 && k.includes(w.replace(/(하다|다)$/, '')) && w.replace(/(하다|다)$/, ''))));
      return near;
    }
    return pick.sort((a, b) => a.at - b.at).map(f => f.w);
  }
};

async function trKo(w) {
  const k = w.toLowerCase(); if (TKCACHE[k]) return TKCACHE[k];
  const v = await translate(w, 'ko', 'vi'); TKCACHE[k] = v; try { localStorage.setItem('tk-cache', JSON.stringify(TKCACHE)); } catch (e) { } return v;
}

/* ---------- Nhập file dữ liệu câu dịch ---------- */
const TrImport = {
  pick() { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = () => f.files[0] && this.read(f.files[0]); f.click(); },
  async read(file) {
    try {
      const d = JSON.parse(await file.text()); if (d.type !== 'tuvung-dich' || !Array.isArray(d.sets)) throw new Error('Không đúng định dạng');
      ST.trans = ST.trans || { sets: {} }; let n = 0, c = 0;
      for (const s of d.sets) { ST.trans.sets[s.id] = { ...s, u: Date.now() }; n++; c += s.items.length; }
      save(); toast(`Đã nhập ${n} ngữ pháp, ${c} câu dịch`); route();
    } catch (e) { toast('File không đọc được: ' + e.message); }
  }
};
