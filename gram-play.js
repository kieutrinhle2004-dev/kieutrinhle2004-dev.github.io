/* Luyện ngữ pháp: chọn nhóm (tất cả, của tôi, từng cấp, từng bài, một ngữ pháp) rồi chọn dạng bài, giống trang luyện từ vựng.
   #/gplay/<nhóm> = trang chọn · #/gplay/<nhóm>/<dạng> = làm bài. Câu đã hỏi, ngữ pháp vừa sai nhớ ở máy này (tv-gq-<LANG>). */
'use strict';
const GTYPES = {
  theory: ['🃏', 'Lý thuyết', LANG === 'ko' ? 'Nghĩa, cách dùng, cách chia, ví dụ' : 'Lật thẻ xem nghĩa, cách dùng, ví dụ', 'thuyet'],
  mix: ['🎯', 'Tổng hợp', 'Trộn tất cả các dạng', 'mix'],
  conj: ['⌨️', 'Chia từ', 'Nhìn từ gốc, gõ dạng đã chia', 'type'],
  fill: ['✏️', 'Điền vào câu', 'Điền phần còn thiếu trong câu', 'quiz'],
  mean: ['📖', 'Chọn nghĩa', 'Nhìn ngữ pháp, chọn nghĩa đúng', 'doan'],
  order: ['🔀', 'Sắp xếp câu', 'Xếp các từ thành câu đúng', 'order'],
  syn: ['🧩', 'Ngữ pháp thay thế', 'Chọn ngữ pháp cùng nghĩa', 'match'],
  trans: ['💬', 'Dịch câu', 'Dịch câu Việt → ' + LC.ab, 'cau'],
  dict: ['🎧', 'Nghe viết lại câu', 'Nghe câu rồi gõ lại cả câu', 'listen']
};
const GramQ = {
  // ---- nhớ câu đã hỏi (t:) và ngữ pháp vừa sai (m:) ----
  get key() { return 'tv-gq-' + LANG; },
  mem() { try { return JSON.parse(localStorage.getItem(this.key)) || { t: {}, m: {} }; } catch (e) { return { t: {}, m: {} }; } },
  write(o) {
    const e = Object.entries(o.t); if (e.length > 3000) o.t = Object.fromEntries(e.sort((a, b) => b[1] - a[1]).slice(0, 2400));
    try { localStorage.setItem(this.key, JSON.stringify(o)); } catch (x) { }
  },
  id: q => q.t + '|' + q.g.id + '|' + (q.ans + q.prompt).slice(0, 40),
  asked(q, ok, since) {
    const o = this.mem(), now = Date.now(), g = q.g.id; o.t[this.id(q)] = now; o.t['g|' + g] = now;
    const m = o.m[g];
    if (!ok) o.m[g] = { n: 2, at: now }; else if (m && m.at < since) { if (--m.n < 1) delete o.m[g]; else m.at = now; }
    this.write(o);
  },
  // ---- câu hỏi của một ngữ pháp theo dạng ----
  plain: s => String(s || '').replace(/[\[\]]/g, ''),
  // Hai nghĩa có phần giống nhau thì không đặt chung một câu hỏi
  near(a, b) {
    const n = s => String(s || '').toLowerCase().replace(/\(.*?\)/g, ' '), P = s => n(s).split(/[,;\/·…]|\.{2,}/).map(x => x.trim()).filter(Boolean);
    const pa = P(a), pb = P(b); if (pa.some(x => pb.includes(x))) return true;
    const W = s => new Set((n(s).match(/\p{L}+/gu) || []).filter(x => !/^(n|v|a|n1|n2|là|và|của|cho|khi|để|có|không|thì|một|người|việc|cái|dạng|câu)$/.test(x))), wa = W(a), wb = W(b);
    const k = [...wa].filter(x => wb.has(x)).length; return k > 0 && k / Math.min(wa.size, wb.size) >= .5;
  },
  tkey: g => g.title.replace(/[\s\d.①-⑨~\-()（）]/g, ''),
  // ba lựa chọn sai: cùng cấp trước
  wrong(g, pool, f, ans, n = 3) {
    const cand = shuffle(pool.filter(x => x.id !== g.id && this.tkey(x) !== this.tkey(g) && !this.near(x.mean, g.mean))), out = [];
    for (const x of [...cand.filter(x => x.lv === g.lv), ...cand.filter(x => x.lv !== g.lv)]) { if (out.length >= n) break; const v = f(x); if (v && v !== ans && !out.includes(v)) out.push(v); }
    return out;
  },
  blanks: g => (g.ex || []).filter(e => /\[.+?\]/.test(e.ko)),
  sents(g) {
    if (!this._s) this._s = new Map();
    if (!this._s.has(g.id)) this._s.set(g.id, gramSents(g)); return this._s.get(g.id);
  },
  ownEx(g) { return (g.ex || []).filter(e => e.ko && e.vi).map(e => ({ ko: this.plain(e.ko), vi: e.vi })); },
  // Danh sách câu (chưa có lựa chọn sai, thêm lúc hỏi)
  list(g, t) {
    const x = typeof GRAM_EX !== 'undefined' ? GRAM_EX[g.id] : null;
    if (t === 'conj') return x ? KoConj.drill(g).map(c => ({ t, g, prompt: c.w, sub: 'Chia từ theo: ' + x.form, ans: c.a })) : [];
    if (t === 'fill') return x && x.fill.length ? x.fill.map(f => ({ t, g, prompt: f.s.replace(/\[.+?\]/, '＿＿＿'), sub: f.vi, hint: f.w, ans: f.s.match(/\[(.+?)\]/)[1], full: this.plain(f.s) }))
      : this.blanks(g).map(e => ({ t: 'blank', g, prompt: this.plain(e.ko.replace(/\[.+?\]/, '＿＿＿')), sub: e.vi, ans: e.ko.match(/\[(.+?)\]/)[1], full: this.plain(e.ko) }));
    if (t === 'mean') return g.mean ? [{ t, g, prompt: g.title, sub: 'Chọn nghĩa đúng', ans: g.mean }] : [];
    if (t === 'syn') return (g.syn || []).map(s => ({ t, g, prompt: g.title, sub: 'Ngữ pháp nào có thể thay thế?', ans: s }));
    if (t === 'order') return [...this.ownEx(g), ...this.sents(g)].filter(e => Arr.fit(e)).map(e => ({ t, g, prompt: e.vi, sub: 'Sắp xếp câu', ans: e.ko }));
    if (t === 'dict') return [...this.ownEx(g), ...this.sents(g)].filter(e => dictFit(e) && !/(^|\s)[A-Z가나]\s*:/.test(e.ko)).map(e => ({ t, g, prompt: e.vi, sub: 'Nghe viết lại câu', ans: e.ko.trim() }));
    const s = this.sents(g); return (s.length ? s : this.ownEx(g)).map(e => ({ t: 'trans', g, prompt: e.vi, sub: 'Dịch sang ' + LC.name + ', dùng ngữ pháp ' + g.title, ans: this.plain(e.ko) }));
  },
  finish(q, all) {
    const g = q.g; let bad;
    if (q.t === 'mean') bad = this.wrong(g, all, x => x.mean, q.ans);
    else if (q.t === 'blank') bad = this.wrong(g, all, x => { const b = shuffle(this.blanks(x))[0]; return b && b.ko.match(/\[(.+?)\]/)[1]; }, q.ans);
    else if (q.t === 'syn') bad = [...new Set(shuffle(all.filter(x => x.id !== g.id && x.syn && !x.syn.some(s => g.syn.includes(s) || s === g.title) && !this.near(x.mean, g.mean))).flatMap(x => x.syn))].filter(s => s !== g.title).slice(0, 3);
    else return q;
    return bad.length ? { ...q, opts: shuffle([q.ans, ...bad]) } : null;
  },
  pool() { const all = grammarList(); return all.length >= 4 ? all : [...all, ...GRAMMAR_SEED]; },
  types: () => Object.keys(GTYPES).filter(t => t !== 'mix' && t !== 'theory' && (LANG === 'ko' || t !== 'conj' && t !== 'syn')),
  has(focus, t) { return t === 'theory' ? focus.length > 0 : t === 'mix' ? focus.some(g => this.types().some(k => this.list(g, k).length)) : focus.some(g => this.list(g, t).length); },
  // Một lượt n câu: ngữ pháp vừa sai (tối đa 3/10), chưa hỏi hoặc hỏi lâu nhất đi trước; mỗi ngữ pháp chọn câu lâu chưa gặp nhất
  build(focus, type, n) {
    const o = this.mem(), all = this.pool(), at = g => o.t['g|' + g.id] || 0, T = type === 'mix' ? this.types() : [type];
    // Dịch câu: câu đã sắp xếp hoặc nghe viết mà chưa dịch lại đi trước
    const met = q => Math.max(...['order', 'dict'].map(t => o.t[this.id({ ...q, t })] || 0)) > (o.t[this.id(q)] || 0) ? 1 : 0;
    const L = new Map(), of = (g, t) => { const k = g.id + t; if (!L.has(k)) L.set(k, shuffle(this.list(g, t)).sort((a, b) => (t === 'trans' ? met(b) - met(a) : 0) || (o.t[this.id(a)] || 0) - (o.t[this.id(b)] || 0))); return L.get(k); };
    const gs = shuffle(focus).filter(g => T.some(t => of(g, t).length)), N = CAP.of(type, n || (gs.length === 1 ? 999 : gs.length));
    const miss = new Set(gs.filter(g => o.m[g.id]).sort((a, b) => at(a) - at(b)).slice(0, Math.max(1, Math.round(N * .3))));
    const line = [...miss, ...gs.filter(g => !miss.has(g)).sort((a, b) => at(a) - at(b))], cnt = {}, had = {}, out = [];
    for (let more = true; more && out.length < N;) {
      more = false;
      for (const g of line) {
        if (out.length >= N) break;
        // Tổng hợp: chia đều các dạng, ngữ pháp hỏi lại thì đổi dạng
        const h = had[g.id] = had[g.id] || {}, ts = shuffle(T.filter(t => of(g, t).length && !CAP.full(t, cnt))).sort((a, b) => (h[a] || 0) - (h[b] || 0) || (cnt[a] || 0) - (cnt[b] || 0));
        for (const t of ts) { const q = this.finish(of(g, t).shift(), all); if (!q) continue; cnt[t] = (cnt[t] || 0) + 1; h[t] = (h[t] || 0) + 1; out.push(q); more = true; break; }
      }
    }
    // Trộn thứ tự, tránh hai câu liền nhau cùng một ngữ pháp
    const q = shuffle(out); for (let i = 1; i < q.length; i++) if (q[i].g.id === q[i - 1].g.id) { const j = q.findIndex((x, k) => k > i && x.g.id !== q[i - 1].g.id); if (j > 0) [q[i], q[j]] = [q[j], q[i]]; }
    return q;
  }
};

// Gợi ý từ vựng chính cho bài Dịch câu: từ gốc = nghĩa, không theo thứ tự trong câu, không nhắc từ thuộc mẫu ngữ pháp đang hỏi
const GHint = {
  on: () => ST.settings.gHint !== false,
  words(q) {
    const vi = q.prompt, title = q.g.title; let L = [];
    if (LANG === 'ko') L = KoGloss.words(q.ans, vi, title).map(x => ({ w: x.w, vi: x.vi, v: x.pri > 1 }));
    else if (LANG === 'ja') {
      const M = new Map(); allWords().forEach(w => { if (w.vi && !M.has(w.word)) M.set(w.word, w.vi); });
      const G = JaGloss, plain = title.replace(/[NVA～~]/g, '');
      for (const t of JA.tokens(q.ans)) {
        if (!t.j || t.p) continue; const kana = !/[\u30a0-\u30ff\u3400-\u9fff]/.test(t.t);
        let w = kana ? t.t : t.h, m = ''; if (kana && w.length < 3) continue;
        m = M.get(w) || G.W.get(w) || ''; if (!m && /.する$/.test(w)) { const n = w.slice(0, -2); m = M.get(n) || G.W.get(n) || ''; if (m) w = n; }
        if (!m || G.STOP.has(w) || /^[一二三四五六七八九十百千万億]+.{0,3}$/.test(w) || w.length > 1 && plain.includes(w)) continue;
        const k = JA.hasKanji(w) ? (allWords().find(x => x.word === w) || {}).kana || (JA.dict && JA.dict.get(w) || {}).k || '' : '';
        w = w.replace('御飯', 'ご飯').replace('受け付け', '受付');
        L.push({ w, k, vi: m, v: /[うくぐすつぬぶむるい]$/.test(w) && JA.hasKanji(w) });
      }
      L = L.filter((x, i) => L.findIndex(y => y.w === x.w) === i); if (L.length > 5) L = [...L.filter(x => x.v), ...L.filter(x => !x.v)].slice(0, 5);
    }
    // Từ nhiều nghĩa: nghĩa nào có trong câu thì chỉ hiện nghĩa đó
    const low = ' ' + vi.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ') + ' ';
    L.forEach(x => { const a = x.vi.split(/[,;]\s*(?![^(]*\))/), hit = a.filter(y => low.includes(' ' + y.replace(/\(.*?\)/g, '').trim().toLowerCase() + ' ')); if (a.length > 1 && hit.length) x.vi = hit[0].trim(); });
    return L.sort((a, b) => a.v - b.v || a.w.localeCompare(b.w));
  },
  html(q) {
    const L = q.hw || (q.hw = this.words(q)); if (!L.length) return '';
    return `<div class="ghint"><button class="pill ${this.on() ? 'on' : ''}" id="ghb" aria-pressed="${this.on()}" onmousedown="event.preventDefault()" onclick="GHint.toggle()">Gợi ý từ vựng: ${this.on() ? 'Bật' : 'Tắt'}</button><div id="ghl" ${this.on() ? '' : 'hidden'}>${L.map(x => `<span class="hchip"><b class="ko">${esc(x.w)}</b>${x.k ? ` <small>${esc(x.k)}</small>` : ''} <i data-hw="${esc(x.w)}">${esc(x.vi)}</i></span>`).join('')}</div></div>`;
  },
  toggle() { setS('gHint', !this.on()); const b = $('#ghb'); if (!b) return; b.classList.toggle('on', this.on()); b.setAttribute('aria-pressed', this.on()); b.textContent = 'Gợi ý từ vựng: ' + (this.on() ? 'Bật' : 'Tắt'); $('#ghl').hidden = !this.on(); this.fill(); },
  // Từ chưa có nghĩa trong máy thì dịch lúc hiện; không có mạng thì bỏ từ đó
  fill() {
    if (!this.on()) return;
    $$('#ghl i').forEach(async el => { if (el.textContent) return; const w = el.dataset.hw; let v = ''; el.textContent = '…'; try { v = await trVi(w); } catch (e) { } if (v) el.textContent = String(v).toLowerCase(); else el.parentNode.remove(); });
  }
};

const hubOf = s => s === 'myb' ? 'my' : s;
const gscName = s => { let m; return s === 'all' ? 'Tất cả ngữ pháp' : s === 'my' || s === 'myb' ? 'Ngữ pháp của tôi' : (m = /^lv(\d)$/.exec(s)) ? GLV(+m[1]) : (m = /^les(\d)-(\d+)$/.exec(s)) ? GLV(+m[1]) + ' · Bài ' + m[2] : (m = /^grp(\d)-(\d+)$/.exec(s)) ? GLV(+m[1]) + ' · ' + GramList.name(+m[1], +m[2]) : (gramById(s) || {}).title || ''; };
function GramHub(scope) {
  scope = hubOf(scope || 'all'); const run = scope === 'my' ? 'myb' : scope; if (LANG === 'ja') LX.loadDict();
  GramQ._s = null; const all = grammarList(), { focus, back } = gramScope(run), single = !/^(all|my|lv\d|(les|grp)\d-\d+)$/.test(scope);
  if (single && !focus.length) return go('grammar');
  const lvs = GLVS().filter(n => all.some(g => g.lv === n)), pills = [['all', 'Tất cả', all.length], ['my', '★ Của tôi', GStar.list().length], ...lvs.map(n => ['lv' + n, GLV(n), all.filter(g => g.lv === n).length])];
  const les = lvs.map(n => [n, [...new Set(all.filter(g => g.lv === n && g.lesson).map(g => g.lesson))]]).filter(x => x[1].length), nm = (n, L) => LANG === 'ko' ? ' · ' + GramList.name(n, L) : typeof GRAM_LESSON_NAME !== 'undefined' && GRAM_LESSON_NAME[n]?.[L] ? ' · ' + GRAM_LESSON_NAME[n][L] : '';
  const types = ['theory', 'mix', ...GramQ.types()];
  app().innerHTML = `${topBar('Luyện ngữ pháp', back)}
    <div class="card"><div class="eyebrow" style="margin-bottom:10px">Chọn nhóm ngữ pháp</div>
      <div class="row wrap gsrc" style="gap:8px">${pills.map(([k, t, n]) => `<button class="pill ${scope === k ? 'on' : ''}" onclick="Nav.replace('gplay/${k}')">${t} <span class="muted">${n}</span></button>`).join('')}</div>
      ${les.length ? `<select class="inp" style="margin-top:10px" onchange="if(this.value)Nav.replace('gplay/'+this.value)"><option value="">…hoặc chọn một bài</option>${les.map(([n, a]) => `<optgroup label="${GLV(n)}">${a.map(L => `<option value="les${n}-${L}" ${scope === `les${n}-${L}` ? 'selected' : ''}>Bài ${L}${esc(nm(n, L))}</option>`).join('')}</optgroup>`).join('')}</select>` : ''}
    </div>
    ${scope === 'my' && GStar.list().length ? `<div class="card gb-card">${GBatch.html()}</div>` : ''}
    <div class="pr-head"><div><div class="eyebrow">Đang luyện</div><h2 class="${single ? 'ko' : ''}">${esc(gscName(scope))}${single ? '' : ` <span class="cnt">${focus.length} ngữ pháp</span>`}</h2></div>
      <label class="pr-n">Số câu <select class="inp" onchange="setS('quizN',+this.value)">${[10, 20, 30, 50, 0].map(v => `<option value="${v}" ${(ST.settings.quizN ?? 10) === v ? 'selected' : ''}>${v || 'Tất cả'}</option>`).join('')}</select></label></div>
    <div class="hub ${types.length === 8 ? 'h8' : ''}">${types.map((k, i) => { const g = GTYPES[k], ok = GramQ.has(focus, k); return `<button class="game gm${i}" onclick="go('${k === 'theory' ? `gcard/${esc(run)}/t` : `gplay/${esc(run)}/${k}`}')" ${ok ? '' : 'disabled'}><span class="gi">${themed() ? sticker(g[3]) : g[0]}</span><span class="gtx"><b>${g[1]}</b><small>${(k === 'theory' && LANG === 'ko' ? '' : PR.note('g/' + k + '/' + run)) || (ok || !focus.length ? g[2] : 'Nhóm này chưa có')}</small></span><span class="gar">›</span></button>`; }).join('')}</div>
    ${focus.length ? '' : `<p class="muted center">${scope === 'my' && GStar.list().length ? '' : scope === 'my' ? 'Chưa có ngữ pháp nào. Bấm ☆ trên thẻ ngữ pháp để thêm.' : 'Nhóm này chưa có ngữ pháp.'}</p>`}`;
}

function GramPlay(scope, type) {
  if (!type || !GTYPES[type]) return GramHub(scope);
  if (type === 'theory') return Nav.replace(`gcard/${scope}/t`);
  const back = 'gplay/' + hubOf(scope), id = 'g/' + type + '/' + scope, title = GTYPES[type][1], hash = location.hash;
  const start = old => {
    // Tiếng Nhật cần từ điển để tách từ ở bài sắp xếp câu
    if (LANG === 'ja' && !GramPlay.dict) { app().innerHTML = topBar(title, back); return Promise.resolve(LX.loadDict()).catch(() => { }).then(() => { GramPlay.dict = 1; if (location.hash === hash) start(old); }); }
    GramRun(scope, type, back, id, old);
  };
  const old = PR.get(id);
  if (old) return PR.ask(title, back, `${esc(gscName(scope))} · ${PR.when(old.at)}`, old, () => start(old), () => start(null));
  start(null);
}
function GramRun(scope, type, back, id, old) {
  GramQ._s = null; let Q, i = 0, score = 0, res = {}; const since = old ? old.since : Date.now();
  if (old) { [Q, i] = PR.resume(old.q.map(q => { const g = gramById(q.g); return g && !g.del ? { ...q, g, ...PR.flags(q.f) } : null; }), old.i); score = old.score; res = old.res; }
  else Q = GramQ.build(gramScope(scope).focus, type, ST.settings.quizN ?? 10);
  if (!Q.length) return go(back);
  const keep = () => {
    const done = Q.filter(q => q.graded).length; if (!done || Q.redo) return;
    PR.put(id, { i, score, since, res, done, n: Q.length, good: score, q: Q.map(q => ({ t: q.t, g: q.g.id, prompt: q.prompt, sub: q.sub, ans: q.ans, hint: q.hint, full: q.full, opts: q.opts, f: PR.pack(q) })) });
  };
  const T = { conj: 'Chia từ', fill: 'Điền vào câu', blank: 'Điền vào câu', mean: 'Chọn nghĩa', order: 'Sắp xếp câu', syn: 'Ngữ pháp thay thế', trans: 'Dịch câu', dict: 'Nghe viết lại câu' };
  const chk = '<button class="btn primary block" style="margin-top:10px" id="gchk" onclick="GramPlay.check()">Kiểm tra <span class="kbd">Enter</span></button>';
  function render() {
    if (i >= Q.length) return finish();
    keep(); const q = Q[i], t = q.t;
    if (t === 'order') Arr.set({ ko: q.ans });
    app().innerHTML = `${topBar(T[t], back, `<span class="muted">${i + 1}/${Q.length}</span>`)}
      <div class="progress"><i style="width:${i / Q.length * 100}%"></i></div>
      <div class="card qbox">${t === 'order' || t === 'dict' ? '' : `<div class="small muted">${esc(q.sub)}</div>`}
        ${t === 'dict' ? `<button class="say say-main" style="width:80px;height:80px;font-size:36px;margin:10px auto" data-t="${esc(q.ans)}" onclick="DRate.say(this.dataset.t);const a=$('#gin');a&&!a.dataset.done&&a.focus()">🔊</button><div class="muted small">Chạm loa để nghe lại <span class="kbd">Tab</span></div>${DRate.html()}${q.prompt ? `<div class="muted small hint-vi hid" style="margin-top:8px" title="Chạm để xem nghĩa" onclick="this.classList.toggle('hid')">${esc(q.prompt)}</div>` : ''}`
        : `<div class="qprompt s ${t === 'trans' || t === 'order' ? '' : 'ko'}">${esc(q.prompt)}</div>`}
        ${t === 'order' ? Arr.html.replace('Quiz.check()', 'GramPlay.check()')
        : t === 'conj' || t === 'fill' ? `${q.hint ? `<div class="small muted">Từ cho sẵn: <b class="ko">${esc(q.hint)}</b></div>` : ''}<input class="inp ko" id="gin" autocomplete="off" autocapitalize="off" placeholder="Gõ đáp án…" style="margin-top:12px;font-size:19px;text-align:center">${chk}`
        : t === 'trans' || t === 'dict' ? `${t === 'trans' ? GHint.html(q) : ''}<textarea class="inp ko" id="gin" rows="2" autocomplete="off" autocapitalize="off" style="margin-top:12px;font-size:18px" placeholder="${t === 'dict' ? 'Gõ câu vừa nghe…' : `Gõ câu ${LC.name}…`}"></textarea>${chk}`
        : `<div class="opts">${q.opts.map(o => `<button class="opt ${t === 'mean' ? '' : 'ko'}" data-v="${esc(o)}" onclick="GramPlay.pick(this)">${esc(o)}</button>`).join('')}</div>`}
        <div id="gfb" style="margin-top:12px"></div></div>`;
    qnav(i, d => { if (i + d >= 0) { i += d; render(); } });
    if (t === 'order') Arr.draw();
    $('#gin')?.focus({ preventScroll: true }); if (t === 'trans') GHint.fill();
    if (t === 'dict') setTimeout(() => { if (Q[i] === q && $('.say-main') && !$('#nextq')) DRate.say(q.ans); }, 250);
  }
  function fb(ok, extra = '', head = '') {
    const q = Q[i], typed = $('#gin'), again = typed || !ok && q.t === 'order';
    if (!q.graded) {
      if (!ok) requeue(Q, i);
      if (!q.again && !q.retry) { if (ok) score++; const r = res[q.g.id] = res[q.g.id] || { n: 0, ok: 0 }; r.n++; if (ok) r.ok++; GramQ.asked(q, ok, since); }
      q.graded = true; keep();
    }
    // Câu đầy đủ (hoặc một câu ví dụ với bài chọn nghĩa, ngữ pháp thay thế)
    const e = q.t === 'mean' || q.t === 'syn' ? GramQ.ownEx(q.g)[0] : q.t === 'conj' ? null : { ko: q.full || q.ans, vi: ['trans', 'order', 'dict'].includes(q.t) ? q.prompt : q.sub };
    const saying = q.t === 'conj' ? q.ans.split('/')[0] : e ? e.ko : q.t === 'syn' ? q.ans : q.g.title;
    if (typed) typed.style.borderColor = ok ? 'var(--green)' : 'var(--red)'; if ($('#gchk')) $('#gchk').style.display = 'none';
    $('#gfb').innerHTML = `<div style="font-weight:700;color:${ok ? '#4d9a6c' : '#c35f5f'}">${head || (ok ? '✓ Chính xác!' : '✗ Chưa đúng')}</div>${extra}
      ${q.t === 'conj' ? `<div class="qfull"><div class="ko" style="font-weight:600">${esc(q.ans.split('/').join(' · '))} <button class="say" style="width:28px;height:28px;font-size:13px" onclick="TTS.speak(this.dataset.t)" data-t="${esc(saying)}">🔊</button></div></div>`
      : e ? `<div class="qfull ${q.t === 'trans' || q.t === 'dict' ? 'ansb' : ''}">${q.t === 'trans' || q.t === 'dict' ? '<small>Đáp án</small>' : ''}<div class="ko" data-lk="${esc(e.ko)}" data-lv="${esc(e.vi || '')}">${exLookHtml(e.ko)} <button class="say" style="width:28px;height:28px;font-size:13px" onclick="TTS.speak(this.dataset.t)" data-t="${esc(e.ko)}">🔊</button></div><div class="small muted">${esc(e.vi || '')}</div></div>` : ''}
      <div class="small" style="margin-top:6px"><b class="ko">${esc(q.g.title)}</b>: ${esc(q.g.mean)} ${GStar.html(q.g.id)}</div>
      ${again ? `<button class="btn block" style="margin-top:12px" onclick="GramPlay.retry()">${typed ? '✏️ Viết lại' : '↺ Xếp lại'} <span class="kbd">Cách</span></button>` : ''}
      <button class="btn primary block" style="margin-top:${again ? 8 : 12}px" id="nextq" onclick="GramPlay.next()">Tiếp tục <span class="kbd">Enter</span></button>`;
    q.t === 'dict' ? DRate.say(saying) : TTS.speak(saying);
    if (typed) Rewrite.arm(typed, GramPlay.retry); else setTimeout(() => $('#nextq')?.focus({ preventScroll: true }), 50);
  }
  GramPlay.pick = el => {
    if ($('.opt.ok,.opt.bad')) return;
    const q = Q[i], ok = el.dataset.v === q.ans;
    $$('.opt').forEach(b => { if (b.dataset.v === q.ans) b.classList.add('ok'); }); if (!ok) el.classList.add('bad');
    fb(ok);
  };
  GramPlay.check = () => {
    const q = Q[i]; if (!q || $('#nextq')) return;
    if (q.t === 'order') { if (!Arr.full) return toast('Chị xếp hết các từ trước nhé'); const ok = Arr.ok({ ko: q.ans }); Arr.draw(ok ? 'ok' : 'bad'); return fb(ok); }
    const el = $('#gin'), mine = el.value.trim();
    if (q.t === 'trans') {
      // Câu có nhiều cách nói: so với cách gần câu của chị nhất. Tính đúng mà còn lệch chữ vẫn chỉ ra chỗ lệch
      const best = trAlts(q.ans).map(t => ({ t, s: similarity(mine, t) })).sort((a, b) => b.s - a.s)[0] || { t: q.ans, s: similarity(mine, q.ans) }, sim = best.s, ok = sim >= .85;
      return fb(ok, mine ? `<div class="small muted" style="margin-top:4px">Giống ${Math.round(sim * 100)}%</div>${sim === 1 ? '' : `<div class="cmpb"><small>Câu của chị</small><div class="diff ko">${diffHtml(mine.replace(/\s+/g, ' '), best.t)}</div></div>`}` : '', ok && sim < 1 ? '✓ Đúng, còn lệch vài chữ' : '');
    }
    if (q.t === 'dict') {
      let sim = similarity(mine, q.ans); const kana = LANG === 'ja' && !JA.hasKanji(mine);   // tiếng Nhật: gõ toàn kana cũng được
      if (kana) sim = Math.max(sim, similarity(JA.hira(mine), JA.hira(JA.tokens(q.ans).map(x => x.r || x.t).join(''))));
      const ok = sim >= .9;
      return fb(ok, mine ? `<div class="small muted" style="margin-top:4px">Giống ${Math.min(sim < 1 ? 99 : 100, Math.round(sim * 100))}%</div>${sim === 1 || kana && JA.hasKanji(q.ans) ? '' : `<div class="cmpb"><small>Câu của chị</small><div class="diff ko">${diffHtml(mine.replace(/\s+/g, ' '), q.ans)}</div></div>`}` : '', ok && sim < 1 ? '✓ Đúng, còn lệch vài chữ' : '');
    }
    const n = x => String(x).normalize('NFC').replace(/[\s\p{P}]/gu, '');
    fb(q.ans.split('/').some(a => n(a) === n(mine)) || !!q.full && n(q.full) === n(mine));
  };
  GramPlay.next = () => { i++; render(); };
  GramPlay.retry = keepText => { Q[i].retry = true; $('#gfb').innerHTML = ''; if ($('#gchk')) $('#gchk').style.display = ''; if (Q[i].t === 'order') Arr.reset(); else Rewrite.open($('#gin'), keepText); };
  const key = e => {
    if (Modal.isOpen() || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || i >= Q.length || !$('.qbox')) return;
    const next = $('#nextq');
    if (!next && Q[i].t === 'order') {
      if (/^[1-9]$/.test(e.key)) { e.preventDefault(); return Arr.put(+e.key - 1); }
      if (e.key === 'Backspace') { e.preventDefault(); return Arr.back(); }
    }
    if (e.key !== 'Enter' || e.shiftKey || e.repeat || e.target.closest?.('.star,.say')) return;
    if (next) { e.preventDefault(); e.stopPropagation(); GramPlay.next(); }
    else if (Q[i].t === 'order' || e.target.id === 'gin') { e.preventDefault(); e.stopPropagation(); GramPlay.check(); }
  };
  document.addEventListener('keydown', key, true); cleanup = () => document.removeEventListener('keydown', key, true);
  function finish() {
    if (!Q.redo) PR.del(id);
    const total = Q.filter(x => !x.again).length;
    ST.gstat = ST.gstat || {};
    for (const [k, r] of Q.redo ? [] : Object.entries(res)) {
      const s = { ...gramStat(k) }, pct = Math.round(r.ok / r.n * 100);
      s.n++; s.best = Math.max(s.best, pct); s.ok = s.ok || pct >= 80; s.u = Date.now(); ST.gstat[k] = s; Mark.done('g:' + k);
    }
    save();
    const pct = Math.round(score / total * 100);
    app().innerHTML = `${topBar('Kết quả', back)}<div class="card done-box"><div class="big">${pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div>
      <h2>${score}/${total} câu đúng</h2>
      <div class="wlist" style="text-align:left">${Object.entries(res).filter(([k]) => gramById(k)).map(([k, r]) => { const g = gramById(k); return `<button class="witem" onclick="go('gram/${k}')"><span class="grow"><b class="ko">${esc(g.title)}</b><div class="m">${esc(g.mean)}</div></span><span class="chip ${r.ok === r.n ? 'done' : 'hard'}">${r.ok}/${r.n}</span>${GStar.html(k)}</button>`; }).join('')}</div>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" onclick="route()">Làm lượt mới</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`;
    redoBar(Q, () => { i = 0; score = 0; res = {}; render(); });
  }
  render();
}
