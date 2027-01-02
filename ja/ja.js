/* ===== Tiếng Nhật: Bảng chữ cái (Hiragana, Katakana, Kanji), Bảng của tôi, luyện tập, flashcard, lộ trình, video ===== */
'use strict';

/* ---------- Dữ liệu bảng chữ cái ---------- */
const JK = {
  T: { h: { name: 'Hiragana', ic: 'あ', sub: 'Chữ mềm: từ thuần Nhật, trợ từ, đuôi động từ', c: '#fde2ea' }, k: { name: 'Katakana', ic: 'ア', sub: 'Chữ cứng: từ mượn nước ngoài, tên nước ngoài', c: '#e2ecf9' }, j: { name: 'Kanji', ic: '日', sub: '100 chữ Hán N5: Hán Việt, nghĩa gốc, nét viết', c: '#fdf5d6' } },
  GT: { co: 'Âm cơ bản (bảng 46 chữ)', da: 'Âm đục ゛ và bán đục ゜', yo: 'Âm ghép (ya, yu, yo nhỏ)', sp: 'Âm ngắt, trường âm', kj: '' },
  _rows: {}, _map: null,
  rows(t) {
    if (this._rows[t]) return this._rows[t];
    let R;
    if (t === 'j') {
      const G = []; (self.JA_KANJI || []).forEach(k => { let g = G.find(x => x.name === k.g); if (!g) G.push(g = { id: 'j-' + (G.length + 1), name: k.g, t: 'kj', c: [] }); g.c.push(k); });
      R = G;
    } else R = (self.JA_KANA && self.JA_KANA[t]) || [];
    return this._rows[t] = R;
  },
  // Mọi chữ: { ch, ro, ex, exk, vi, note, row, type } (Kanji thêm k = dữ liệu Kanji)
  map() {
    if (this._map) return this._map; const m = new Map();
    for (const t of ['h', 'k']) for (const r of this.rows(t)) for (const c of r.c) if (!m.has(c[0])) m.set(c[0], { ch: c[0], ro: c[1], ex: c[2], exk: c[3], vi: c[4], note: c[5], row: r.id, type: t });
    for (const r of this.rows('j')) for (const k of r.c) m.set(k.c, { ch: k.c, ro: k.hv, vi: k.m, row: r.id, type: 'j', k });
    return this._map = m;
  },
  item(ch) { return this.map().get(ch); },
  row(id) { for (const t of ['h', 'k', 'j']) { const r = this.rows(t).find(x => x.id === id); if (r) return r; } return null; },
  chars(row) { return row.t === 'kj' ? row.c.map(k => k.c) : row.c.map(c => c[0]); },
  ofType(t) { return this.rows(t).flatMap(r => this.chars(r)); },
  // Phạm vi luyện tập: my | t:h | row:h-ka | rows:h-ka,k-sa (nhiều hàng) | chs:あか (từng chữ) | due
  scope(sc) {
    sc = String(sc || 'my');
    if (sc === 'my') return this.my();
    if (sc.startsWith('t:')) return this.ofType(sc.slice(2));
    if (sc.startsWith('row:')) { const r = this.row(sc.slice(4)); return r ? this.chars(r) : []; }
    if (sc.startsWith('rows:')) return [...new Set(sc.slice(5).split(',').map(x => this.row(x)).filter(Boolean).flatMap(r => this.chars(r)))];
    if (sc.startsWith('chs:')) return [...sc.slice(4)];
    if (sc === 'due') return this.due();
    return [];
  },
  scopeName(sc) {
    sc = String(sc || 'my');
    if (sc === 'my') return 'Bảng của tôi';
    if (sc === 'due') return 'Chữ cần ôn';
    if (sc.startsWith('t:')) return this.T[sc.slice(2)].name;
    if (sc.startsWith('row:')) { const r = this.row(sc.slice(4)); return r ? (r.t === 'kj' ? 'Kanji · ' + r.name : this.T[r.id[0]].name + ' · hàng ' + r.name) : ''; }
    if (sc.startsWith('rows:')) { const R = sc.slice(5).split(',').map(x => this.row(x)).filter(Boolean); return R.length > 5 ? `${R.length} hàng đã chọn` : 'Hàng ' + R.map(r => r.name).join(', '); }
    if (sc.startsWith('chs:')) return 'Chữ cần tập lại';
    return '';
  },
  my() { return Object.entries(ST.kmy || {}).filter(([, v]) => v.on).sort((a, b) => a[1].u - b[1].u).map(([k]) => k).filter(c => this.item(c)); },
  isMy(ch) { return !!(ST.kmy && ST.kmy[ch] && ST.kmy[ch].on); },
  setMy(chs, on) { ST.kmy = ST.kmy || {}; const t = Date.now(); chs.forEach((c, i) => { ST.kmy[c] = { on, u: t + i }; }); save(); },
  srs(ch) { return (ST.ksrs || {})[ch]; },
  due() { const now = Date.now(); return Object.entries(ST.ksrs || {}).filter(([c, s]) => s.due <= now && this.item(c)).map(([c]) => c); },
  learned(chs) { return chs.filter(c => { const s = this.srs(c); return s && s.box >= 2; }).length; },
  // Kết quả tốt nhất của bài kiểm tra từng hàng (đạt ≥ 90% = xong hàng đó trên lộ trình)
  best(rowId) { return ((ST.kprog || {})[rowId] || {}).best || 0; },
  rowDone(rowId) { return this.best(rowId) >= 90; },
  say(ch) { const it = this.item(ch); TTS.speak(it && it.type === 'j' ? (it.k.ex[0] ? it.k.ex[0][1] : ch) : ch); },
};
const KBOX = [0, 1, 2, 4, 8, 16, 32];   // số ngày tới lần ôn sau theo hộp

/* ---------- Trang Bảng chữ cái ---------- */
// Bốn mẫu có tranh phong cảnh (html.jn) dùng biểu tượng nét mảnh; mẫu khác giữ hình đồ dùng
const KICO = {
  write: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  test: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16" stroke-dasharray="2 2.4"/><path d="M8.5 13.5l2.5 2.5l5-6"/>',
  my: '<path d="M12 4l2.4 5l5.6.7l-4.1 3.8l1.1 5.5L12 16.3L7 19l1.1-5.5L4 9.7L9.6 9z"/>',
  due: '<rect x="7" y="4" width="12" height="15" rx="2"/><path d="M5 7.5v11A2.5 2.5 0 0 0 7.5 21H15"/>',
};
const kIco = (k, emo, stk) => document.documentElement.classList.contains('jn') ? `<svg class="kico" viewBox="0 0 24 24" aria-hidden="true">${KICO[k]}</svg>` : themed() ? sticker(stk) : emo;
function KanaHome(t) {
  if (!t) {
    const due = JK.due().length; const my = JK.my().length;
    app().innerHTML = `${topBar('Bảng chữ cái')}

      <div class="kbig">${['h', 'k', 'j'].map(x => { const T = JK.T[x], all = JK.ofType(x), rows = JK.rows(x); const done = rows.filter(r => JK.rowDone(r.id)).length;
        return `<button class="kcardb" style="--c:${T.c}" onclick="go('kana/${x}')"><span class="kic jaw">${T.ic}</span><b>${T.name}</b><span class="small">${T.sub}</span><span class="small muted">${all.length} chữ · ${JK.learned(all)} đã nhớ · ${done}/${rows.length} ${x === 'j' ? 'nhóm' : 'hàng'} đạt 90%</span></button>`; }).join('')}</div>
      <div class="hub khub" style="margin-top:14px">
        <button class="game gm2" onclick="go('kwrite/t:h')"><span class="gi">${kIco('write', '✍️', 'but')}</span><span class="gtx"><b>Tập viết theo nét</b><small>Hiragana · Katakana · Kanji</small></span><span class="gar">›</span></button>
        <button class="game gm3" onclick="go('ktest/t:h')"><span class="gi">${kIco('test', '📝', 'but')}</span><span class="gtx"><b>Kiểm tra viết</b><small>Viết chữ và từ vào ô trống, web chấm</small></span><span class="gar">›</span></button>
        <button class="game gm0" onclick="go('kmy')"><span class="gi">${kIco('my', '⭐', 'bang')}</span><span class="gtx"><b>Bảng của tôi</b><small>${my ? my + ' chữ chị đã chọn để ôn riêng' : 'Bấm ＋ ở đầu hàng hoặc trên chữ để thêm vào đây'}</small></span><span class="gar">›</span></button>
        <button class="game gm1" onclick="go('kcard/due')" ${due ? '' : 'disabled'}><span class="gi">${kIco('due', '🃏', 'bai3')}</span><span class="gtx"><b>Ôn chữ đến hạn</b><small>${due ? due + ' chữ cần ôn hôm nay' : 'Chưa có chữ nào đến hạn'}</small></span><span class="gar">›</span></button>
      </div>`;
    return;
  }
  if (!JK.T[t]) return go('kana');
  const T = JK.T[t]; const rows = JK.rows(t), sel = KSel.on;
  const groups = {}; rows.forEach(r => (groups[r.t] = groups[r.t] || []).push(r));
  const tile = ch => { const it = JK.item(ch); const s = JK.srs(ch); const my = JK.isMy(ch);
    return `<div class="ktile ${s && s.box >= 2 ? 'kn' : ''}" ${sel ? '' : `onclick="go('kchar/${t}/${encodeURIComponent(ch)}')"`}><button class="kplus ${my ? 'on' : ''}" title="${my ? 'Bỏ khỏi' : 'Thêm vào'} Bảng của tôi" onclick="event.stopPropagation();kTogMy(['${ch}'],this)">${my ? '✓' : '＋'}</button>
      <span class="kch jaw">${esc(ch)}</span>${t === 'j' ? `<span class="khv">${esc(it.k.hv)}</span><span class="kvi">${esc(it.k.m)}</span>` : `<span class="kro ro-only">${esc(it.ro)}</span>`}</div>`; };
  app().innerHTML = `${topBar(T.name, 'kana', `<button class="iconbtn" onclick="go('kmy')" title="Bảng của tôi">⭐</button>`)}
    <div class="seg" style="margin-bottom:10px">${['h', 'k', 'j'].map(x => `<button class="${x === t ? 'on' : ''}" onclick="go('kana/${x}')">${JK.T[x].ic} ${JK.T[x].name}</button>`).join('')}</div>
    <div class="row wrap" style="gap:8px;margin-bottom:10px"><button class="btn sm primary" onclick="go('kplay/t:${t}')">✏️ Luyện tập cả bảng</button><button class="btn sm" onclick="go('kcard/t:${t}')">🃏 Flashcard cả bảng</button><button class="btn sm" onclick="go('kwrite/t:${t}')">✍️ Tập viết</button><button class="btn sm" onclick="go('ktest/t:${t}')">📝 Kiểm tra viết</button><button class="btn sm ${sel ? 'primary' : 'ghost'}" onclick="KSel.toggleMode('${t}')">${sel ? 'Xong' : 'Chọn nhiều hàng'}</button><span class="grow"></span>${phonTog()}</div>
    ${Object.entries(groups).map(([gt, rs]) => `${JK.GT[gt] ? `<div class="cat-h"><h3>${JK.GT[gt]}</h3>${sel ? `<span class="grow"></span><button class="btn sm ghost kgsel" data-t="${t}" data-g="${gt}" onclick="KSel.group('${t}','${gt}')"></button>` : ''}</div>` : ''}
      ${rs.map(r => { const chs = JK.chars(r); const allMy = chs.every(c => JK.isMy(c)); const b = JK.best(r.id);
        return `<div class="krow ${sel ? 'pick' : ''}" data-r="${r.id}" ${sel ? `onclick="KSel.row('${r.id}')"` : ''}><div class="krh">${sel ? '<button class="kchk" role="checkbox"></button>' : ''}<button class="kplus big ${allMy ? 'on' : ''}" title="Thêm cả hàng vào Bảng của tôi" onclick="kTogMy(${esc(JSON.stringify(chs))},this,1)">${allMy ? '✓' : '＋'}</button>
          <div class="grow"><b class="jaw">${t === 'j' ? esc(r.name) : 'Hàng ' + esc(r.name) + ' <span class="muted ro-only">(' + esc(r.ro) + ')</span>'}</b>${r.note ? `<div class="small muted">${esc(r.note)}</div>` : ''}</div>
          <span class="krbtn"><button class="btn sm ${b >= 90 ? 'okb' : ''}" onclick="go('kplay/row:${r.id}')">${b ? (b >= 90 ? '✓ ' : '') + b + '%' : '✏️ Luyện'}</button><button class="btn sm ghost" onclick="go('kcard/row:${r.id}')">🃏</button><button class="btn sm ghost" title="Tập viết" onclick="go('kwrite/row:${r.id}')">✍️</button></span></div>
          <div class="kgrid ${t === 'j' ? 'kj' : ''}">${chs.map(tile).join('')}</div></div>`; }).join('')}`).join('')}${sel ? KSel.bar() : ''}`;
  if (sel) KSel.paint();
}
function kTogMy(chs, btn, row) {
  const on = !chs.every(c => JK.isMy(c)); JK.setMy(chs, on);
  toast(on ? `Đã thêm ${chs.length > 1 ? chs.length + ' chữ' : chs[0]} vào Bảng của tôi` : 'Đã bỏ khỏi Bảng của tôi');
  route();
}

/* ---------- Thẻ chi tiết một chữ ---------- */
function strokeSvg(ch, big) {
  const P = (self.JA_STROKES || {})[ch]; if (!P) return '';
  return `<svg class="kstroke ${big ? 'big' : ''}" viewBox="0 0 109 109" aria-hidden="true"><g class="bg">${P.map(d => `<path d="${d}"/>`).join('')}</g><g class="fg">${P.map((d, i) => `<path pathLength="1" style="animation-delay:${(i * 0.6).toFixed(1)}s" d="${d}"/>`).join('')}</g></svg>`;
}
function strokeSet(chs) { return [...chs].map(c => strokeSvg(c, true)).join(''); }
function KanaChar(t, ch) {
  const it = JK.item(ch); if (!it) return go('kana/' + (t || ''));
  t = it.type; const list = JK.ofType(t); const i = list.indexOf(ch);
  const prev = list[i - 1], next = list[i + 1]; const my = JK.isMy(ch); const r = JK.row(it.row);
  const nav = c => c ? `go('kchar/${t}/${encodeURIComponent(c)}')` : '';
  const ex = (w, kana, vi) => { const kj = JA.hasKanji(w); return `<div class="ex kex"><div class="row" style="align-items:center;gap:8px"><div class="grow"><div class="jaw" style="font-size:24px">${kj ? JA.rubyHtml(w, kana) : esc(w)}</div>${kj ? `<div class="small jaw">${esc(kana)}</div>` : ''}<div class="small muted ro-only">${esc(JA.romaji(kana || w))}</div></div><button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(kana || w)}">🔊</button></div><div class="v">${esc(vi)}</div></div>`; };
  let body;
  if (t === 'j') {
    const k = it.k;
    const rd = (arr, hira) => arr.map(x => { const y = x.replace(/[.-]/g, ''); return `<span class="kread"><b class="jaw">${esc(x.replace('.', '・'))}</b> <span class="muted ro-only">${esc(JA.romaji(y))}</span></span>`; }).join('');
    body = `<div class="kdet"><div class="kbigch jaw">${esc(ch)}</div><div class="kanim">${strokeSvg(ch, true)}<button class="btn sm ghost" onclick="kReplay()">▶ Xem lại nét viết</button><button class="btn sm primary" onclick="go(KW.url('t:j','${ch}'))">✍️ Tập viết</button><div class="small muted">${k.n} nét</div></div></div>
      <div class="kmean"><div class="khvbig">${esc(k.hv)}</div><div style="font-size:19px;font-weight:600">${esc(k.m)}</div></div>
      <div class="card kinfo"><div class="eyebrow">Nghĩa gốc (chữ Hán)</div><div>${esc(k.o)}</div></div>
      <div class="card kinfo"><div class="eyebrow">Cách đọc</div><div class="small muted" style="margin-bottom:4px">Âm On (âm Hán, viết Katakana) dùng trong từ ghép; âm Kun (âm Nhật, viết Hiragana) dùng khi chữ đứng một mình hoặc có đuôi Hiragana.</div>
        <div><span class="chip">On</span> ${rd(k.on) || '—'}</div><div style="margin-top:4px"><span class="chip">Kun</span> ${rd(k.kun) || '—'}</div></div>
      <div class="card kinfo"><div class="eyebrow">Từ ví dụ</div>${k.ex.map(e => ex(e[0], e[1], e[2])).join('')}</div>`;
  } else {
    body = `<div class="kdet"><div class="kbigch jaw">${esc(ch)}</div><div class="kanim">${strokeSet(ch)}<button class="btn sm ghost" onclick="kReplay()">▶ Xem lại nét viết</button><button class="btn sm primary" onclick="go(KW.url('t:${t}','${[...ch][0]}'))">✍️ Tập viết</button></div></div>
      <div class="kmean"><div class="khvbig ro-big">${esc(it.ro)}</div>${it.note ? `<div class="small">${esc(it.note)}</div>` : ''}<button class="say" style="margin-top:6px" onclick="JK.say('${ch}')">🔊</button></div>
      ${r && r.note ? `<div class="note small">${esc(r.note)}</div>` : ''}
      <div class="card kinfo"><div class="eyebrow">Từ ví dụ</div>${it.exk ? ex(it.exk, JA.hira(it.ex), it.vi) : ex(it.ex, '', it.vi)}${it.exk ? `<div class="small muted" style="margin-top:4px">Viết bằng ${t === 'h' ? 'Hiragana' : 'Katakana'}: <span class="jaw">${esc(it.ex)}</span></div>` : ''}</div>`;
  }
  app().innerHTML = `${topBar(JK.T[t].name, 'kana/' + t, `<span class="muted small">${i + 1}/${list.length}</span>`)}
    <div class="row" style="gap:8px;margin-bottom:10px"><button class="btn sm ghost" ${prev ? '' : 'disabled'} onclick="${nav(prev)}">‹ ${esc(prev || '')}</button><span class="grow"></span>
      <button class="btn sm ${my ? 'okb' : 'primary'}" onclick="kTogMy(['${ch}'],this)">${my ? '✓ Trong Bảng của tôi' : '＋ Bảng của tôi'}</button><span class="grow"></span><button class="btn sm ghost" ${next ? '' : 'disabled'} onclick="${nav(next)}">${esc(next || '')} ›</button></div>
    <div class="card">${body}</div>
    <div class="row wrap" style="gap:8px;justify-content:center;margin-top:12px">${r ? `<button class="btn sm" onclick="go('kplay/row:${r.id}')">✏️ Luyện ${t === 'j' ? 'nhóm' : 'hàng'} này</button><button class="btn sm ghost" onclick="go('kcard/row:${r.id}')">🃏 Flashcard ${t === 'j' ? 'nhóm' : 'hàng'} này</button>` : ''}</div>`;
  if (t !== 'j') setTimeout(() => JK.say(ch), 150);
  const key = e => { if (e.target.closest('input,textarea')) return; if (e.key === 'ArrowLeft' && prev) eval(nav(prev)); if (e.key === 'ArrowRight' && next) eval(nav(next)); };
  document.addEventListener('keydown', key); cleanup = () => document.removeEventListener('keydown', key);
}
function kReplay() { $$('.kstroke .fg path').forEach(p => { p.style.animation = 'none'; void p.getBoundingClientRect(); p.style.animation = ''; }); }

/* ---------- Bảng của tôi ---------- */
function KanaMy() {
  const L = JK.my(); const by = { h: [], k: [], j: [] }; L.forEach(c => by[JK.item(c).type].push(c));
  const due = L.filter(c => { const s = JK.srs(c); return !s || s.due <= Date.now(); }).length;
  app().innerHTML = `${topBar('Bảng của tôi', 'kana')}
    ${L.length ? `<div class="row wrap" style="gap:8px;margin-bottom:12px"><button class="btn primary" onclick="go('kcard/my')">🃏 Ôn flashcard${due ? ' (' + due + ' chữ đến hạn)' : ''}</button><button class="btn" onclick="go('kwrite/my')">✍️ Tập viết</button><button class="btn" onclick="go('ktest/my')">📝 Kiểm tra viết</button><button class="btn" onclick="go('kplay/my')">✏️ Luyện tập</button><span class="grow"></span>${phonTog()}</div>
      ${Object.entries(by).filter(([, a]) => a.length).map(([t, a]) => `<div class="cat-h"><h3>${JK.T[t].name}</h3><span class="small muted">${a.length} chữ</span><span class="grow"></span><button class="btn sm ghost" onclick="if(confirm('Bỏ ${a.length} chữ ${JK.T[t].name} khỏi Bảng của tôi?'))kTogMy(${esc(JSON.stringify(a))})">Bỏ hết</button></div>
        <div class="kgrid ${t === 'j' ? 'kj' : ''}">${a.map(ch => { const it = JK.item(ch); const s = JK.srs(ch);
          return `<div class="ktile ${s && s.box >= 2 ? 'kn' : ''}" onclick="go('kchar/${t}/${encodeURIComponent(ch)}')"><button class="kplus on" title="Bỏ khỏi Bảng của tôi" onclick="event.stopPropagation();kTogMy(['${ch}'])">✕</button><span class="kch jaw">${esc(ch)}</span>${t === 'j' ? `<span class="khv">${esc(it.k.hv)}</span>` : `<span class="kro ro-only">${esc(it.ro)}</span>`}${s ? `<span class="kdue">${s.due <= Date.now() ? 'cần ôn' : 'ôn ' + kDays(s.due)}</span>` : '<span class="kdue">mới</span>'}</div>`; }).join('')}</div>`).join('')}`
      : `<div class="empty"><div class="big">⭐</div>Bảng của tôi đang trống.<br>Vào <b>Hiragana</b>, <b>Katakana</b> hoặc <b>Kanji</b>, bấm <b>＋</b> ở đầu một hàng (thêm cả hàng) hoặc ở góc một chữ.<div style="margin-top:12px"><button class="btn primary" onclick="go('kana/h')">Mở Hiragana</button></div></div>`}`;
}
function kDays(t) { const d = Math.round((t - Date.now()) / 864e5); return d <= 0 ? 'hôm nay' : d === 1 ? 'ngày mai' : d + ' ngày nữa'; }

/* ---------- Flashcard chữ cái (ôn theo lịch: Chưa nhớ / Nhớ rồi) ---------- */
function kGrade(ch, ok) {
  ST.ksrs = ST.ksrs || {}; const s = ST.ksrs[ch] || { box: 0, n: 0 };
  s.n = (s.n || 0) + 1;
  if (ok) { s.box = Math.min(KBOX.length - 1, (s.box || 0) + 1); const d = new Date(); d.setHours(0, 0, 0, 0); s.due = KBOX[s.box] ? d.getTime() + KBOX[s.box] * 864e5 : Date.now(); }
  else { s.box = 0; s.due = Date.now(); }
  s.u = Date.now(); ST.ksrs[ch] = s; if (typeof logStudy === 'function') logStudy();
  save();
}
function kFace(ch, back) {
  const it = JK.item(ch);
  if (!back) return `<div class="kfront jaw">${esc(ch)}</div><div class="small muted">Chạm để lật thẻ</div>`;
  if (it.type === 'j') { const k = it.k; return `<div class="kfront jaw" style="font-size:64px">${esc(ch)}</div><div class="khvbig">${esc(k.hv)}</div><div style="font-size:18px;font-weight:600">${esc(k.m)}</div><div class="small" style="margin-top:6px">On: <span class="jaw">${esc(k.on.join('、') || '—')}</span> · Kun: <span class="jaw">${esc(k.kun.join('、') || '—')}</span></div>
    <div style="margin-top:8px">${k.ex.map(e => `<div class="jaw" style="font-size:18px">${JA.rubyHtml(e[0], e[1])} <span class="small">${esc(e[2])}</span></div>`).join('')}</div>`; }
  return `<div class="kfront jaw" style="font-size:64px">${esc(ch)}</div><div class="khvbig">${esc(it.ro)}</div>${it.note ? `<div class="small muted">${esc(it.note)}</div>` : ''}
    <div class="jaw" style="font-size:20px;margin-top:8px">${it.exk ? JA.rubyHtml(it.exk, JA.hira(it.ex)) : esc(it.ex)} <span class="small">— ${esc(it.vi)}</span></div><div class="small muted ro-only">${esc(JA.romaji(it.ex))}</div>`;
}
function KanaCards(sc) {
  sc = sc || 'my'; let pool = JK.scope(sc);
  const now = Date.now();
  let queue = sc === 'due' ? pool : pool.filter(c => { const s = JK.srs(c); return !s || s.due <= now; });
  const extra = !queue.length && pool.length; if (extra) queue = shuffle(pool).slice(0, 20); else queue = shuffle(queue);
  if (!pool.length) { app().innerHTML = `${topBar('Flashcard', 'kana')}<div class="empty"><div class="big">🃏</div>${sc === 'my' ? 'Bảng của tôi đang trống. Bấm ＋ trên bảng chữ cái để thêm chữ.' : 'Không có chữ nào cần ôn.'}</div>`; return; }
  const S = { q: queue, i: 0, flip: false, ok: 0, bad: 0, again: [] };
  const back = sc === 'my' ? 'kmy' : /^rows?:/.test(sc) && pool.length ? 'kana/' + JK.item(pool[0]).type : sc.startsWith('t:') ? 'kana/' + sc.slice(2) : 'kana';
  const draw = () => {
    if (S.i >= S.q.length) {
      app().innerHTML = `${topBar('Xong', back)}<div class="card done-box"><div class="big">🎉</div><h2>Đã ôn ${S.ok + S.bad} lượt</h2><p class="muted">${S.ok} lần nhớ · ${S.bad} lần chưa nhớ</p>
        <div class="row" style="justify-content:center;gap:8px;margin-top:12px"><button class="btn primary" onclick="route()">Ôn tiếp</button><button class="btn" onclick="go('kplay/${sc}')">✏️ Luyện tập</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`; return;
    }
    const ch = S.q[S.i];
    app().innerHTML = `${topBar(esc(JK.scopeName(sc)) + (extra ? ' · ôn thêm' : ''), back, `<span class="muted">${S.i + 1}/${S.q.length}</span>`)}
      <div class="progress"><i style="width:${S.i / S.q.length * 100}%"></i></div>
      <div class="card kflash" id="kf" onclick="kFlip()">${kFace(ch, S.flip)}</div>
      <div class="row" style="justify-content:center;gap:10px;margin-top:12px"><button class="say" onclick="JK.say('${ch}')">🔊</button>${S.flip ? `<button class="btn" style="background:#fde2e2" onclick="kAns(false)">😕 Chưa nhớ <span class="small muted">(1)</span></button><button class="btn primary" onclick="kAns(true)">😊 Nhớ rồi <span class="small muted">(2)</span></button>` : `<button class="btn primary" onclick="kFlip()">Lật thẻ <span class="small muted">(Space)</span></button>`}</div>`;
  };
  window.kFlip = () => { S.flip = !S.flip; if (S.flip) JK.say(S.q[S.i]); draw(); };
  window.kAns = ok => { const ch = S.q[S.i]; kGrade(ch, ok); ok ? S.ok++ : S.bad++; if (!ok) S.q.splice(Math.min(S.q.length, S.i + 4), 0, ch); S.i++; S.flip = false; draw(); };
  const key = e => { if (e.key === ' ') { e.preventDefault(); kFlip(); } else if (S.flip && e.key === '1') kAns(false); else if (S.flip && (e.key === '2' || e.key === 'Enter')) kAns(true); };
  document.addEventListener('keydown', key); cleanup = () => document.removeEventListener('keydown', key);
  draw();
}

/* ---------- Luyện tập chữ cái: nhìn chữ chọn cách đọc, nghe chọn chữ, gõ romaji, nối chữ ---------- */
function kQuestions(chs, all) {   // all: nhiều hàng, hỏi đủ mọi chữ
  const items = chs.map(c => JK.item(c)).filter(Boolean); if (!items.length) return [];
  const sameType = it => [...JK.map().values()].filter(x => x.type === it.type && x.ch !== it.ch && (it.type === 'j' || x.ch.length === it.ch.length || items.length < 4));
  const opts = (it, key, n = 4) => { const pool = shuffle([...items.filter(x => x !== it), ...sameType(it)]); const o = [it[key]]; for (const x of pool) { if (o.length >= n) break; if (x[key] && !o.includes(x[key])) o.push(x[key]); } return shuffle(o); };
  const N = Math.max(all ? Math.ceil(items.length * 1.25) : 0, Math.min(20, Math.max(10, items.length * 2))); const Q = []; let k = 0;
  const order = shuffle(items);
  while (Q.length < N) {
    const it = order[k++ % order.length];
    if (Q.length && Q.length % 6 === 5 && items.length >= 4) { if (all) k--; const four = shuffle(items).slice(0, 4); Q.push({ t: 'match', set: four }); continue; }
    const types = it.type === 'j' ? ['mean', 'kanji', 'read'] : ['see', 'hear', 'type', 'see'];
    const t = types[(Q.length + k) % types.length];
    if (t === 'see') Q.push({ t, it, prompt: it.ch, sub: 'Chữ này đọc là gì?', ans: it.ro, opts: opts(it, 'ro') });
    else if (t === 'hear') Q.push({ t, it, prompt: '🔊', sub: 'Nghe và chọn chữ đúng', ans: it.ch, opts: opts(it, 'ch'), say: it.ch });
    else if (t === 'type') Q.push({ t, it, prompt: it.ch, sub: 'Gõ romaji của chữ này', ans: it.ro });
    else if (t === 'mean') Q.push({ t, it, prompt: it.ch, sub: 'Chữ Kanji này nghĩa là gì?', ans: it.k.hv + ' – ' + it.k.m, opts: opts(it, 'vi').map(v => { const x = [...JK.map().values()].find(y => y.type === 'j' && y.vi === v); return x.k.hv + ' – ' + x.k.m; }) });
    else if (t === 'kanji') Q.push({ t, it, prompt: it.k.hv + ' – ' + it.k.m, sub: 'Chọn chữ Kanji đúng', ans: it.ch, opts: opts(it, 'ch'), big: true });
    else { const e = it.k.ex[0]; const others = shuffle([...JK.map().values()].filter(x => x.type === 'j' && x !== it)).slice(0, 3).map(x => x.k.ex[0][1]); Q.push({ t, it, prompt: e[0], sub: 'Từ này đọc là gì? (' + e[2] + ')', ans: e[1], opts: shuffle([e[1], ...others]) }); }
  }
  return Q;
}
function KanaPlay(sc) {
  sc = sc || 'my'; const chs = JK.scope(sc);
  const back = sc === 'my' ? 'kmy' : /^(rows?|t):/.test(sc) ? 'kana/' + (chs.length ? JK.item(chs[0]).type : 'h') : 'kana';
  if (!chs.length) { app().innerHTML = `${topBar('Luyện tập', 'kana')}<div class="empty"><div class="big">✏️</div>Chưa có chữ nào để luyện. Bấm ＋ trên bảng chữ cái để thêm vào Bảng của tôi.</div>`; return; }
  const Q = kQuestions(chs, sc.startsWith('rows:')); const S = { i: 0, score: 0, done: false, wrong: [] };
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  const draw = () => {
    if (S.i >= Q.length) {
      const total = Q.filter(x => !x.again).length;
      const pct = Math.round(S.score / total * 100);
      const rowId = sc.startsWith('row:') ? sc.slice(4) : null;
      if (rowId && !Q.redo) { ST.kprog = ST.kprog || {}; const o = ST.kprog[rowId] || {}; if (pct > (o.best || 0)) { ST.kprog[rowId] = { best: pct, u: Date.now() }; save(); } }
      if (sc.startsWith('t:') || sc === 'my') { /* cả bảng: ghi điểm cho từng hàng có đủ chữ đúng */ }
      app().innerHTML = `${topBar('Kết quả', back)}<div class="card done-box"><div class="big">${pct >= 90 ? '🏆' : pct >= 60 ? '👍' : '💪'}</div><h2>${S.score}/${total} câu đúng · ${pct}%</h2>
        <p class="muted">${pct >= 90 ? (rowId ? 'Đạt 90%: hàng này đã được đánh dấu hoàn thành trên lộ trình.' : 'Rất tốt!') : 'Cần đạt 90% để hoàn thành. Ôn lại các chữ sai rồi thử lại nhé.'}</p>
        ${S.wrong.length ? `<div class="kgrid" style="justify-content:center;margin:8px 0">${[...new Set(S.wrong)].map(c => `<div class="ktile" onclick="go('kchar/${JK.item(c).type}/${encodeURIComponent(c)}')"><span class="kch jaw">${esc(c)}</span><span class="kro">${esc(JK.item(c).ro)}</span></div>`).join('')}</div>` : ''}
        <div class="row" style="justify-content:center;gap:8px;margin-top:12px"><button class="btn primary" onclick="route()">Làm lại</button>${S.wrong.length ? `<button class="btn" onclick="JK.setMy(${esc(JSON.stringify([...new Set(S.wrong)]))},true);toast('Đã thêm chữ sai vào Bảng của tôi')">⭐ Thêm chữ sai vào Bảng của tôi</button>` : ''}<button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`;
      redoBar(Q, () => { S.i = 0; S.score = 0; S.wrong = []; draw(); });
      return;
    }
    const q = Q[S.i]; S.done = false;
    const head = `${topBar('Luyện tập · ' + esc(JK.scopeName(sc)), back, `<span class="muted">${S.i + 1}/${Q.length}</span>`)}<div class="progress"><i style="width:${S.i / Q.length * 100}%"></i></div>`;
    if (q.t === 'match') {
      const L = shuffle(q.set), R = shuffle(q.set);
      app().innerHTML = `${head}<div class="card"><div class="qsub center">Nối chữ với cách đọc</div><div class="kmatch"><div>${L.map(x => `<button class="btn kml jaw" data-c="${esc(x.ch)}" onclick="kMatch(this,0)">${esc(x.ch)}</button>`).join('')}</div><div>${R.map(x => `<button class="btn kmr" data-c="${esc(x.ch)}" onclick="kMatch(this,1)">${esc(x.type === 'j' ? x.k.hv : x.ro)}</button>`).join('')}</div></div></div>`;
      S.m = { sel: null, ok: 0, err: 0 }; qnav(S.i, goK); return;
    }
    app().innerHTML = `${head}<div class="card center">
      <div class="qsub">${esc(q.sub)}</div>
      ${q.t === 'hear' ? `<button class="say say-main" style="width:72px;height:72px;font-size:30px;margin:10px auto" onclick="TTS.speak('${q.say}')">🔊</button><div class="muted small">Chạm loa để nghe lại <span class="kbd">Tab</span></div>` : `<div class="kq jaw ${q.big ? 'sm' : ''}">${esc(q.prompt)}</div>`}
      ${q.t === 'type' ? `<input class="inp" id="kans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="vd: ka, shi, tsu…" style="text-align:center;font-size:20px;max-width:260px;margin:8px auto" onkeydown="if(event.key==='Enter'&&!event.isComposing){event.preventDefault();event.stopPropagation();document.querySelector('#kfb button')?kNext():kCheck(this.value)}"><div><button class="btn primary" onclick="kCheck($('#kans').value)">Kiểm tra</button></div>`
        : `<div class="kopts">${q.opts.map(o => `<button class="btn kopt ${q.t === 'hear' || q.t === 'kanji' || q.t === 'read' ? 'jaw' : ''}" onclick="kCheck(this.dataset.v,this)" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`}
      <div id="kfb" class="kfb"></div></div>`;
    qnav(S.i, goK);
    if (q.t === 'hear') setTimeout(() => TTS.speak(q.say), 200);
    const inp = $('#kans'); if (inp) inp.focus();
  };
  function goK(d) { if (S.i + d >= 0) { S.i += d; draw(); } }
  window.kCheck = (v, btn) => {
    if (S.done) return; const q = Q[S.i]; S.done = true;
    const ok = q.t === 'type' ? (norm(v) === norm(q.ans) || (q.ans === 'wo' && norm(v) === 'o') || (q.ans === 'ji' && norm(v) === 'zi') || (q.ans === 'zu' && norm(v) === 'du') || (q.ans === 'shi' && norm(v) === 'si') || (q.ans === 'chi' && norm(v) === 'ti') || (q.ans === 'tsu' && norm(v) === 'tu') || (q.ans === 'fu' && norm(v) === 'hu')) : v === q.ans;
    if (!q.graded) { if (!ok) requeue(Q, S.i); if (!q.again) { if (ok) S.score++; else S.wrong.push(q.it.ch); } kGrade(q.it.ch, ok); q.graded = true; }
    const inp = $('#kans'); if (inp) inp.readOnly = true;
    $$('.kopt').forEach(b => { if (b.dataset.v === q.ans) b.classList.add('right'); else if (b === btn) b.classList.add('wrong'); b.disabled = true; });
    const it = q.it;
    $('#kfb').innerHTML = `<div class="${ok ? 'okc' : 'badc'}">${ok ? '✓ Đúng rồi!' : '✗ Đáp án: ' + esc(q.ans)}</div><div class="jaw" style="font-size:18px;margin-top:4px">${esc(it.ch)} · ${esc(it.type === 'j' ? it.k.hv + ' – ' + it.k.m : it.ro)} ${it.type !== 'j' ? `· ${it.exk ? JA.rubyHtml(it.exk, JA.hira(it.ex)) : esc(it.ex)} (${esc(it.vi)})` : ''}</div>${inp ? '<button class="btn" style="margin-top:10px;margin-right:8px" onclick="kRetry()">✏️ Viết lại <span class="kbd">Cách</span></button>' : ''}<button class="btn primary" style="margin-top:10px" onclick="kNext()">Tiếp ›</button>`;
    if (inp) Rewrite.arm(inp, kRetry); JK.say(it.ch);
  };
  window.kNext = () => { S.i++; draw(); };
  window.kRetry = keep => { S.done = false; $('#kfb').innerHTML = ''; Rewrite.open($('#kans'), keep); };
  window.kMatch = (b, side) => {
    const m = S.m; if (b.classList.contains('right')) return;
    if (side === 0) { $$('.kml').forEach(x => x.classList.remove('on')); b.classList.add('on'); m.sel = b.dataset.c; JK.say(m.sel); return; }
    if (!m.sel) return;
    const l = $$('.kml').find(x => x.dataset.c === m.sel);
    if (b.dataset.c === m.sel) { b.classList.add('right'); l.classList.add('right'); l.classList.remove('on'); m.ok++; m.sel = null; if (m.ok === 4) { const q = Q[S.i], at = S.i; if (!q.graded) { if (m.err) requeue(Q, S.i); else if (!q.again) S.score++; q.graded = true; } setTimeout(() => S.i === at && kNext(), 500); } }
    else { b.classList.add('wrong'); m.err++; if (!Q[S.i].graded) S.wrong.push(m.sel); setTimeout(() => b.classList.remove('wrong'), 500); }
  };
  const key = e => { if (e.key === 'Enter' && S.done && !e.target.closest('input')) kNext(); else if (e.key === 'Enter' && S.done && e.target.closest('input')) { e.preventDefault(); kNext(); } else if (!S.done && /^[1-4]$/.test(e.key) && !e.target.closest('input')) { const b = $$('.kopt')[+e.key - 1]; if (b) b.click(); } };
  document.addEventListener('keydown', key); cleanup = () => document.removeEventListener('keydown', key);
  draw();
}

/* ---------- Lộ trình cho người mới bắt đầu ---------- */
function roadData() {
  const H = JK.rows('h'), K = JK.rows('k'), J = JK.rows('j');
  const pr = rows => ({ done: rows.filter(r => JK.rowDone(r.id)).length, n: rows.length });
  const seedDecks = vocabDecks().filter(d => d.seed); const sw = seedDecks.flatMap(d => wordsOf(d.id)); const swk = sw.filter(w => w.srs && w.srs.state !== 'new').length;
  const G = grammarList(); const gOk = G.filter(g => gramStat(g.id).ok).length;
  const V = vidList(); const vs = V.filter(v => v.seen).length;
  const S = [
    { id: 1, ic: 'あ', name: 'Giai đoạn 1 · Hiragana', time: 'Tuần 1–2', desc: 'Học 46 chữ cơ bản theo hàng, mỗi ngày 2–3 hàng; sau đó âm đục, âm ghép, âm ngắt và trường âm. Mỗi hàng luyện tập đến khi đạt 90%.', p: pr(H), go: 'kana/h', next: H.find(r => !JK.rowDone(r.id)) },
    { id: 2, ic: 'ア', name: 'Giai đoạn 2 · Katakana', time: 'Tuần 3–4', desc: 'Học Katakana giống Hiragana, kèm từ mượn tiếng Anh (コーヒー, テレビ). Bắt đầu học vài bộ từ vựng chủ đề đầu tiên.', p: pr(K), go: 'kana/k', next: K.find(r => !JK.rowDone(r.id)) },
    { id: 3, ic: '日', name: 'Giai đoạn 3 · Trình độ N5', time: 'Tháng 2–4', desc: 'Mỗi ngày: từ vựng theo chủ đề (Học hôm nay), 1–2 chữ Kanji, 1 ngữ pháp N5, nghe 1 video. Cuối giai đoạn có thể thi thử JLPT N5.',
      parts: [{ name: 'Kanji N5', done: pr(J).done, n: J.length, unit: 'nhóm đạt 90%', go: 'kana/j' }, { name: 'Từ vựng sơ cấp', done: swk, n: sw.length, unit: 'từ đã học', go: 'vocab' }, { name: 'Ngữ pháp N5', done: gOk, n: G.length, unit: 'ngữ pháp luyện đạt', go: 'grammar' }, { name: 'Video', done: vs, n: Math.max(V.length, 1), unit: 'video đã xem', go: 'video' }] },
    { id: 4, ic: '🎌', name: 'Giai đoạn 4 · Lên N4', time: 'Sau khoảng 4 tháng', desc: 'Khi đã chắc N5: học thêm khoảng 170 Kanji và 600 từ N4, ngữ pháp N4 (thể khả năng, bị động, kính ngữ đơn giản), luyện nghe hội thoại dài hơn. Phần này sẽ được thêm khi chị học xong N5.' },
  ];
  S.forEach(s => { if (s.parts) { s.p = { done: s.parts.reduce((a, x) => a + Math.min(x.done, x.n), 0), n: s.parts.reduce((a, x) => a + x.n, 0) }; } });
  const cur = S.find(s => s.p && s.p.done < s.p.n) || S[3];
  return { S, cur };
}
function roadCard() {
  const { cur } = roadData(); const pct = cur.p ? Math.round(cur.p.done / cur.p.n * 100) : 100;
  const nx = cur.next ? `Tiếp theo: ${cur.id === 1 || cur.id === 2 ? 'hàng ' : ''}<b class="jaw">${esc(cur.next.name)}</b>` : cur.parts ? 'Học từ vựng, Kanji, ngữ pháp mỗi ngày' : '';
  return `<button class="road-card" onclick="go('road')"><span class="ric jaw">${cur.ic}</span><span class="grow"><b>Lộ trình · ${esc(cur.name)}</b><span class="small muted">${cur.time} · ${nx}</span><span class="rbar"><i style="width:${pct}%"></i></span></span><span class="gar">›</span></button>`;
}
function RoadPage() {
  const { S, cur } = roadData();
  const bar = p => `<span class="rbar"><i style="width:${p.n ? Math.round(p.done / p.n * 100) : 0}%"></i></span>`;
  app().innerHTML = `${topBar('Lộ trình học tiếng Nhật', '')}

    ${S.map(s => `<div class="card road ${s === cur ? 'cur' : ''} ${s.p && s.p.done >= s.p.n ? 'fin' : ''}"><div class="row" style="gap:10px;align-items:center"><span class="ric jaw">${s.ic}</span><div class="grow"><b>${esc(s.name)}</b><div class="small muted">${esc(s.time)}${s.p ? ' · ' + s.p.done + '/' + s.p.n : ''}${s.p && s.p.done >= s.p.n ? ' · ✓ Hoàn thành' : s === cur ? ' · Đang học' : ''}</div></div></div>
      <div class="small" style="margin:6px 0">${esc(s.desc)}</div>${s.p ? bar(s.p) : ''}
      ${s.id <= 2 ? `<div class="rsteps">${JK.rows(s.id === 1 ? 'h' : 'k').map(r => `<button class="rstep ${JK.rowDone(r.id) ? 'ok' : ''} ${s.next === r ? 'nx' : ''}" onclick="go('kplay/row:${r.id}')" title="${JK.best(r.id) ? 'Tốt nhất ' + JK.best(r.id) + '%' : 'Chưa luyện'}"><span class="jaw">${esc(r.name)}</span></button>`).join('')}</div>
        ${s.next ? `<button class="btn sm primary" style="margin-top:8px" onclick="go('kchar/${s.id === 1 ? 'h' : 'k'}/${encodeURIComponent(JK.chars(s.next)[0])}')">▶ Học hàng ${esc(s.next.name)}</button> <button class="btn sm" onclick="go('kplay/row:${s.next.id}')">✏️ Kiểm tra hàng ${esc(s.next.name)}</button>` : ''}` : ''}
      ${s.parts ? `<div class="rparts">${s.parts.map(x => `<button class="rpart" onclick="go('${x.go}')"><b>${esc(x.name)}</b><span class="small muted">${Math.min(x.done, x.n)}/${x.n} ${esc(x.unit)}</span>${bar({ done: Math.min(x.done, x.n), n: x.n })}</button>`).join('')}</div>` : ''}</div>`).join('')}
    <div class="card"><div class="eyebrow">Gợi ý mỗi ngày</div><ol class="small" style="margin:6px 0 0 18px;line-height:1.8">
      <li>5 phút: ôn chữ đến hạn (Bảng chữ cái → Ôn chữ đến hạn).</li><li>15 phút: Học hôm nay (từ mới + từ cần ôn).</li><li>10 phút: 1 ngữ pháp N5, đọc ví dụ thành tiếng.</li><li>10 phút: xem 1 video bài giảng, hoặc nghe một video tiếng Nhật trong app luyện nghe.</li></ol></div>`;
}

/* ---------- Video học tiếng Nhật ---------- */
function vidList() { return Object.values(ST.vids || {}).filter(v => !v.del); }
function vidFolders() { return Object.values(ST.vf || {}).filter(f => !f.del).sort((a, b) => (a.o ?? 0) - (b.o ?? 0) || a.u - b.u); }
function ytId(u) { u = String(u || '').trim(); const m = u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/|\/embed\/)([\w-]{11})/) || u.match(/^([\w-]{11})$/); return m ? m[1] : ''; }
const VLISTEN = 'listen';
const LN_URL = 'http://localhost:8765/';
function vThumb(v) { return `https://i.ytimg.com/vi/${v.yt}/mqdefault.jpg`; }
function vCard(v) {
  const f = (ST.vf || {})[v.f];
  return `<div class="vcard" onclick="go('vplay/${v.id}')"><div class="vth"><img loading="lazy" src="${vThumb(v)}" alt="">${v.kind === 'ja' ? '<span class="vk ja">🎧 Tiếng Nhật</span>' : ''}${v.seen ? '' : '<span class="vk new">Mới</span>'}</div>
    <div class="vt">${esc(v.title || 'Video ' + v.yt)}</div><div class="small muted">${esc(v.ch || 'Chưa rõ kênh')}${f && !f.del ? ' · 📁 ' + esc(f.name) : ''}</div>
    <button class="vmenu" title="Sửa, chuyển thư mục" onclick="event.stopPropagation();VEdit.open('${v.id}')">⋯</button></div>`;
}
function VideoPage(tab) {
  tab = tab || 'recent'; const V = vidList();
  const TABS = { recent: 'Gần đây', ch: 'Theo kênh', folder: 'Thư mục bài học', listen: '🎧 Luyện nghe' };
  let body = '';
  if (tab === 'recent') { const L = [...V].sort((a, b) => (b.seen || 0) - (a.seen || 0) || b.add - a.add); body = L.length ? `<div class="vgrid">${L.map(vCard).join('')}</div>` : ''; }
  else if (tab === 'ch') { const g = {}; V.forEach(v => (g[v.ch || 'Chưa rõ kênh'] = g[v.ch || 'Chưa rõ kênh'] || []).push(v)); body = Object.entries(g).sort((a, b) => b[1].length - a[1].length).map(([c, a]) => `<div class="cat-h"><h3>${esc(c)}</h3><span class="small muted">${a.length} video</span></div><div class="vgrid">${a.sort((x, y) => x.add - y.add).map(vCard).join('')}</div>`).join(''); }
  else if (tab === 'folder') {
    const F = vidFolders(); const none = V.filter(v => v.kind !== 'ja' && (!v.f || !(ST.vf || {})[v.f] || ST.vf[v.f].del));
    body = `<div class="row" style="gap:8px;margin-bottom:8px"><button class="btn sm primary" onclick="VFold.add()">＋ Thư mục mới</button><span class="small muted">Tạo thư mục theo tên bài học, bấm ⋯ trên video để chuyển thư mục.</span></div>
      ${F.map((f, i) => { const a = V.filter(v => v.f === f.id).sort((x, y) => (x.o ?? x.add) - (y.o ?? y.add)); return `<div class="cat-h"><h3>📁 ${esc(f.name)}</h3><span class="small muted">${a.length} video</span><span class="grow"></span><button class="iconbtn" title="Lên" onclick="VFold.move('${f.id}',-1)" ${i ? '' : 'disabled'}>↑</button><button class="iconbtn" title="Xuống" onclick="VFold.move('${f.id}',1)" ${i < F.length - 1 ? '' : 'disabled'}>↓</button><button class="iconbtn" title="Đổi tên" onclick="VFold.ren('${f.id}')">✎</button><button class="iconbtn" title="Xoá thư mục" onclick="VFold.del('${f.id}')">🗑</button></div>
        ${a.length ? `<div class="vgrid">${a.map(vCard).join('')}</div>` : '<div class="small muted" style="margin:0 4px 10px">Chưa có video. Bấm ⋯ trên một video để chuyển vào đây.</div>'}`; }).join('')}
      ${none.length ? `<div class="cat-h"><h3>Chưa xếp thư mục</h3><span class="small muted">${none.length} video</span></div><div class="vgrid">${none.map(vCard).join('')}</div>` : ''}`;
  } else {
    const L = V.filter(v => v.kind === 'ja').sort((a, b) => b.add - a.add);
    body = `${L.length ? `<div class="vgrid">${L.map(vCard).join('')}</div>` : ''}`;
  }
  app().innerHTML = `${topBar('Video học tiếng Nhật', '')}
    <div class="card vadd"><div class="row wrap" style="gap:8px;align-items:center"><input class="inp grow" id="v_url" placeholder="Dán link YouTube…" style="min-width:220px" onkeydown="if(event.key==='Enter')VAdd.go()">
      <select class="inp" id="v_kind" style="width:auto" onchange="$('#v_fold').hidden=this.value==='ja'"><option value="vi">🇻🇳 Bài giảng tiếng Việt (chỉ lưu)</option><option value="ja" ${tab === 'listen' ? 'selected' : ''}>🎧 Tiếng Nhật (luyện nghe, cần phụ đề)</option></select>
      <select class="inp" id="v_fold" style="width:auto" ${tab === 'listen' ? 'hidden' : ''}><option value="">Chưa xếp thư mục</option>${vidFolders().map(f => `<option value="${f.id}">📁 ${esc(f.name)}</option>`).join('')}</select>
      <button class="btn primary" onclick="VAdd.go()">＋ Thêm</button></div><div id="v_msg" class="small muted" style="margin-top:6px"></div></div>
    <div class="seg" style="margin:12px 0">${Object.entries(TABS).map(([k, v]) => `<button class="${k === tab ? 'on' : ''}" onclick="go('video/${k}')">${v}</button>`).join('')}</div>
    ${body || `<div class="empty"><div class="big">🎬</div>Chưa có video. Dán link YouTube ở trên rồi bấm Thêm.<br><span class="small">Bài giảng tiếng Việt chỉ lưu lại để xem; video tiếng Nhật sẽ nằm trong mục 🎧 Luyện nghe.</span></div>`}`;
}
const VAdd = {
  async meta(url) {
    const enc = encodeURIComponent(url);
    for (const u of [`https://www.youtube.com/oembed?url=${enc}&format=json`, `https://noembed.com/embed?url=${enc}`]) {
      try { const r = await fetch(u); if (!r.ok) continue; const j = await r.json(); if (j && j.title) return { title: j.title, ch: j.author_name || '' }; } catch (e) { }
    }
    return null;
  },
  async go() {
    const url = $('#v_url').value.trim(); const id = ytId(url); const msg = $('#v_msg');
    if (!id) { msg.textContent = 'Link chưa đúng. Chị dán link dạng youtube.com/watch?v=… hoặc youtu.be/…'; return; }
    const kind = $('#v_kind').value; const f = kind === 'ja' ? VLISTEN : $('#v_fold').value;
    const exist = vidList().find(v => v.yt === id && v.kind === kind);
    if (exist) { msg.textContent = 'Video này đã có rồi.'; return; }
    msg.textContent = 'Đang lấy tên video…';
    const m = await this.meta('https://www.youtube.com/watch?v=' + id);
    ST.vids = ST.vids || {}; const vid = 'v' + Date.now().toString(36);
    ST.vids[vid] = { id: vid, yt: id, url: 'https://www.youtube.com/watch?v=' + id, title: m ? m.title : '', ch: m ? m.ch : '', kind, f, add: Date.now(), u: Date.now() };
    save(); $('#v_url').value = '';
    if (!m) { toast('Không lấy được tên video, chị tự đặt tên nhé'); VEdit.open(vid); }
    else toast('Đã thêm: ' + m.title);
    if (!Modal.isOpen()) route();
  },
};
const VFold = {
  add() { const n = prompt('Tên thư mục (vd: Bài 1 – Chào hỏi):'); if (!n || !n.trim()) return; ST.vf = ST.vf || {}; const id = 'f' + Date.now().toString(36); ST.vf[id] = { id, name: n.trim(), o: vidFolders().length, u: Date.now() }; save(); route(); },
  ren(id) { const f = ST.vf[id]; const n = prompt('Tên mới:', f.name); if (!n || !n.trim()) return; f.name = n.trim(); f.u = Date.now(); save(); route(); },
  del(id) { const f = ST.vf[id]; if (!confirm(`Xoá thư mục "${f.name}"? Video bên trong không bị xoá, chỉ chuyển về "Chưa xếp thư mục".`)) return; f.del = 1; f.u = Date.now(); vidList().filter(v => v.f === id).forEach(v => { v.f = ''; v.u = Date.now(); }); save(); route(); },
  move(id, d) { const F = vidFolders(); const i = F.findIndex(f => f.id === id); const j = i + d; if (j < 0 || j >= F.length) return; [F[i], F[j]] = [F[j], F[i]]; F.forEach((f, k) => { f.o = k; f.u = Date.now(); }); save(); route(); },
};
const VEdit = {
  open(id) {
    const v = ST.vids[id]; if (!v) return; const F = vidFolders(); const same = vidList().filter(x => x.f === v.f && v.f).sort((a, b) => (a.o ?? a.add) - (b.o ?? b.add));
    Modal.open(`<h3>Sửa video</h3>
      <div class="field"><label>Tên video</label><input class="inp" id="ve_t" value="${esc(v.title)}"></div>
      <div class="field"><label>Kênh</label><input class="inp" id="ve_c" value="${esc(v.ch)}"></div>
      <div class="field"><label>Loại</label><select class="inp" id="ve_k"><option value="vi" ${v.kind !== 'ja' ? 'selected' : ''}>Bài giảng tiếng Việt</option><option value="ja" ${v.kind === 'ja' ? 'selected' : ''}>Tiếng Nhật (luyện nghe)</option></select></div>
      <div class="field"><label>Thư mục bài học</label><select class="inp" id="ve_f"><option value="">Chưa xếp thư mục</option>${F.map(f => `<option value="${f.id}" ${v.f === f.id ? 'selected' : ''}>📁 ${esc(f.name)}</option>`).join('')}</select></div>
      ${same.length > 1 ? `<div class="row" style="gap:8px"><span class="small muted">Thứ tự trong thư mục:</span><button class="btn sm" onclick="VEdit.ord('${id}',-1)">↑ Lên</button><button class="btn sm" onclick="VEdit.ord('${id}',1)">↓ Xuống</button></div>` : ''}
      <div class="row" style="gap:8px;margin-top:14px"><button class="btn ghost" style="color:#c35f5f" onclick="VEdit.del('${id}')">🗑 Xoá video</button><span class="grow"></span><button class="btn ghost" onclick="Modal.close()">Huỷ</button><button class="btn primary" onclick="VEdit.save('${id}')">Lưu</button></div>`);
  },
  save(id) { const v = ST.vids[id]; const k = $('#ve_k').value; Object.assign(v, { title: $('#ve_t').value.trim(), ch: $('#ve_c').value.trim(), kind: k, f: $('#ve_f').value || (k === 'ja' ? VLISTEN : ''), u: Date.now() }); save(); Modal.close(); route(); },
  ord(id, d) { const v = ST.vids[id]; const L = vidList().filter(x => x.f === v.f).sort((a, b) => (a.o ?? a.add) - (b.o ?? b.add)); const i = L.indexOf(v), j = i + d; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; L.forEach((x, k) => { x.o = k; x.u = Date.now(); }); save(); toast(d < 0 ? 'Đã chuyển lên' : 'Đã chuyển xuống'); },
  del(id) { if (!confirm('Xoá video này khỏi danh sách?')) return; const v = ST.vids[id]; v.del = 1; v.u = Date.now(); save(); Modal.close(); if (location.hash.includes('vplay')) go('video'); else route(); },
};
function VideoPlay(id) {
  const v = (ST.vids || {})[id]; if (!v || v.del) return go('video');
  v.seen = Date.now(); v.u = Date.now(); save({ noSync: false });
  const f = (ST.vf || {})[v.f]; const same = v.f ? vidList().filter(x => x.f === v.f).sort((a, b) => (a.o ?? a.add) - (b.o ?? b.add)) : [];
  const i = same.indexOf(v);
  app().innerHTML = `${topBar(v.kind === 'ja' ? '🎧 Luyện nghe' : 'Video bài giảng', 'video/' + (v.kind === 'ja' ? 'listen' : f ? 'folder' : 'recent'), `<button class="iconbtn" onclick="VEdit.open('${v.id}')" title="Sửa">✎</button>`)}
    <div class="vplayer"><iframe src="https://www.youtube.com/embed/${v.yt}?rel=0&modestbranding=1&playsinline=1" title="${esc(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
    <h2 style="margin:12px 2px 2px">${esc(v.title || 'Video')}</h2><div class="small muted" style="margin:0 2px 10px">${esc(v.ch || '')}${f && !f.del && v.f !== VLISTEN ? ' · 📁 ' + esc(f.name) : ''}</div>
    ${v.kind === 'ja' ? `<div class="card"><div class="eyebrow">Luyện nghe có phụ đề</div><div class="small" style="margin:4px 0 8px">Mở video này trong app luyện nghe trên Mac để có phụ đề Nhật–Việt, furigana, tra từ, Dictation và Shadowing. App luyện nghe cần đang mở (bấm "Mo Luyen Nghe" trên Mac trước).</div>
      <a class="btn primary" href="${LN_URL}?lang=ja&yt=${encodeURIComponent(v.url)}" target="_blank" rel="noopener">🎧 Mở trong app luyện nghe</a></div>` : ''}
    ${same.length > 1 ? `<div class="row" style="gap:8px;margin:10px 0"><button class="btn sm ghost" ${i > 0 ? '' : 'disabled'} onclick="go('vplay/${same[i - 1] ? same[i - 1].id : ''}')">‹ Video trước</button><span class="grow center small muted">${i + 1}/${same.length} trong 📁 ${esc(f.name)}</span><button class="btn sm ghost" ${i < same.length - 1 ? '' : 'disabled'} onclick="go('vplay/${same[i + 1] ? same[i + 1].id : ''}')">Video sau ›</button></div>` : ''}
    <div class="card"><div class="eyebrow">Ghi chú của tôi</div><textarea class="inp" id="v_note" rows="4" placeholder="Ghi lại từ mới, ngữ pháp trong bài… (tự lưu)" oninput="clearTimeout(this._t);this._t=setTimeout(()=>{const v=ST.vids['${v.id}'];v.note=this.value;v.u=Date.now();save()},600)">${esc(v.note || '')}</textarea></div>
    <div class="center" style="margin-top:8px"><a class="small" href="${esc(v.url)}" target="_blank" rel="noopener">Mở trên YouTube ↗</a></div>`;
}
