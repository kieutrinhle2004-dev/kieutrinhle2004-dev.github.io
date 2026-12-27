/* ===== Bản tiếng Trung / tiếng Anh: Luyện đọc, Luyện dịch, Viết (email / IELTS Writing), Nói =====
   Bài đọc lưu ở ST.readings, bộ dịch ở ST.trans.sets, dấu sao ST.tstar, điểm ST.tstat
   (cùng tên trường với bản tiếng Hàn nhưng nằm trong dữ liệu riêng của tiếng Trung, đồng bộ với tiền tố zh~). */
'use strict';
const ZX = {
  // Tách câu tiếng Trung (giữ dấu câu và ngoặc đóng)
  sents(text) {
    if (LANG === 'en') return (String(text).match(/[^.!?…\n]+(?:[.!?…]+["'”’)\]]*|$)/g) || []).map(s => s.trim()).filter(s => /[A-Za-z0-9]/.test(s));
    return (String(text).match(/[^。！？!?…；;\n]+[。！？!?…；;]*[”’」』）)]*|[。！？!?…]+/g) || []).map(s => s.trim()).filter(s => s && /[^\s。！？!?…；;”’」』）)]/.test(s)); },
  SPK: /^([^\s:：]{1,10})\s*[：:]\s*/,
  paras(text) {
    return String(text).replace(/\r/g, '').split(/\n+/).map(p => p.trim()).filter(Boolean).map(p => {
      const m = p.match(this.SPK); const sp = m ? m[1] : ''; const body = sp ? p.slice(m[0].length) : p;
      return { sp, ss: this.sents(body) };
    });
  },
  norm(s) { return String(s || '').toLowerCase().replace(/[\s\p{P}\p{S}]/gu, ''); },
  sim(a, b) { a = this.norm(a); b = this.norm(b); if (!a || !b) return 0; return 1 - lev(a, b) / Math.max(a.length, b.length); },
  // Chữ Hán → HTML tra từ được (mỗi câu một khối data-lk)
  look(text) { return `<span data-lk="${esc(text)}" data-lv="">${LX.lookHtml(text)}</span>`; },
  // Câu thuộc tiếng đang học (không phải tiếng Việt)?
  tgt(t) { return LANG === 'en' ? /[A-Za-z]/.test(t) && !/[À-ỹđĐ]/.test(t) : /[\u3400-\u9fff]/.test(t); },
  lookMulti(text) { return String(text).split('\n').map(l => this.look(l)).join('<br>'); },
  // Đọc lần lượt nhiều câu
  playing: null,
  play(list, btn, mark) {
    if (this.playing) { this.stop(); return; }
    let i = 0, again = 0; const tok = this.playing = {}; if (btn) btn.textContent = '⏹ Dừng';
    const next = () => {
      if (this.playing !== tok || i >= list.length) { if (this.playing === tok) this.stop(); return; }
      mark && mark(i);
      const u = new SpeechSynthesisUtterance(list[i]); u.lang = LC.tts; const v = TTS.pick(); if (v) try { u.voice = v; } catch (e) { }
      u.rate = ST.settings.rate; const gen = ttsGen; u.onend = u.onerror = e => { if (TTS.external(e, gen) && again++ < 8) return setTimeout(() => { if (gen === ttsGen) next(); }, Math.min(120 * again, 600)); again = 0; i++; next(); }; speechSynthesis.speak(u);
    };
    speechSynthesis.cancel(); next();
    this._btn = btn; this._mark = mark;
  },
  stop() { this.playing = null; speechSynthesis.cancel(); if (this._btn) this._btn.textContent = this._btn.dataset.t || '🔊 Nghe cả bài'; this._mark && this._mark(-1); },
  pyBtn() { if (LANG === 'en') return ''; if (LANG === 'ja') return phonTog(); return `<label class="pytog small"><input type="checkbox" ${ST.settings.showPy !== false ? 'checked' : ''} onchange="setPy(this.checked)"> Pinyin</label>`; },
  newId(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); },
};

/* ---------- Thẻ bài dạng hàng ngang, mỗi chủ đề một màu pastel ---------- */
const TOPIC_PASTEL = [['#fbe1e8', '#e39aae', '#b0607a'], ['#fce5d3', '#e9ad7f', '#a86c40'], ['#faefc8', '#dcbd62', '#8c7330'], ['#dde9f3', '#93b3cc', '#4f7493'], ['#f1e4da', '#cfa88b', '#86644c'], ['#f9e0dd', '#e09a93', '#9d5a53'], ['#f0e7da', '#d1b48f', '#82694c'], ['#dcece9', '#98c2bb', '#4f7d77']];
const topicCol = {}; function topicColor(t) { if (!(t in topicCol)) topicCol[t] = TOPIC_PASTEL[Object.keys(topicCol).length % TOPIC_PASTEL.length]; return topicCol[t]; }
function rowCard({ n, title, sub, meta, badge, onclick, col }) {
  return `<button class="rrow" style="--bg:${col[0]};--ac:${col[1]}" onclick="${onclick}"><span class="rnum" style="color:${col[2]}">${esc(String(n))}</span>
    <span class="rbody2"><span class="rtt">${esc(String(title).normalize("NFC"))}</span>${sub ? `<span class="rsub">${esc(sub)}</span>` : ''}</span>
    ${badge ? `<span class="rbadge">${badge}</span>` : ''}<span class="rmeta">${esc(meta || '')}</span><span class="rgo">›</span></button>`;
}
function topicHead(t, n, unit, col, extra) { return `<div class="cat-h rhead"><span class="rdot" style="background:${col[1]}"></span><h3>${esc(t)}</h3><span class="small muted">${n} ${unit}</span>${extra || ''}</div>`; }

/* ---------- Luyện đọc ---------- */
function zReads() { return Object.values(ST.readings || {}).filter(r => !r.del).sort((a, b) => (a.created || 0) - (b.created || 0)); }
// Mỗi cuốn sách một thẻ: tên sách là phần đầu của chủ đề "Sách · bài"; bài tự thêm gom vào "Bài đọc khác"
const OTHER_READS = 'Bài đọc khác';
function zBook(r) { const t = String(r.tag || ''), i = t.indexOf(' · '); return i > 0 ? t.slice(0, i) : r.src || OTHER_READS; }
function zBookPath(r) { return 'zread/bk~' + encodeURIComponent(zBook(r)); }
function zBooks(rs) { const m = new Map(); rs.forEach(r => { const b = zBook(r); m.has(b) || m.set(b, []); m.get(b).push(r); }); return [...m].sort((a, b) => (a[0] === OTHER_READS) - (b[0] === OTHER_READS)); }
function ZReadRows(list, book) {
  const num = r => String(r.no || ''), cmp = (a, b) => num(a).localeCompare(num(b), undefined, { numeric: true });
  const tags = {}; [...list].sort(cmp).forEach(r => (tags[r.tag || OTHER_READS] = tags[r.tag || OTHER_READS] || []).push(r));
  return Object.entries(tags).map(([t, l]) => { const col = topicColor('r:' + t), name = t.startsWith(book + ' · ') ? t.slice(book.length + 3) : t; return `${topicHead(name, l.length, 'bài', col)}
    <div class="rlist">${l.map((r, i) => rowCard({ n: i + 1, title: r.title, sub: nwOf(r).length ? nwOf(r).length + ' từ mới' : '', meta: r.text ? ZX.sents(r.text).length + ' câu' : '', badge: isRead(r.id) ? '✓ đã đọc' : '', onclick: `go('zread/${r.id}')`, col })).join('')}</div>`; }).join('');
}
// Tìm bài đọc theo tên bài, chủ đề, sách hoặc chữ trong bài; book = chỉ tìm trong cuốn đang mở
const ZFind = {
  open: false, q: '', book: null,
  btn() { return `<button class="iconbtn" onclick="ZFind.toggle()" title="Tìm bài đọc">🔎</button>`; },
  box(book) {
    if (this.book !== book) { this.book = book; this.q = ''; this.open = false; }
    return `<div id="zfbox" class="search" ${this.open ? '' : 'hidden'}><input class="inp" id="zfq" type="search" placeholder="🔎 Tìm tên bài, chủ đề hoặc chữ trong bài…" value="${esc(this.q)}" oninput="ZFind.run(this.value)" autocomplete="off"></div><div id="zfres"></div>`;
  },
  toggle() {
    this.open = !this.open; $('#zfbox').hidden = !this.open;
    if (this.open) $('#zfq').focus(); else { $('#zfq').value = ''; this.run(''); }
  },
  run(v) {
    this.q = v; const out = $('#zfres'), list = $('#zflist'); if (!out || !list) return;
    const q = fold(v.trim()), c = q.replace(/\s/g, ''); list.hidden = !!q;
    if (!q) return void (out.innerHTML = '');
    const has = t => { const f = fold(String(t || '')); return f.includes(q) || f.replace(/\s/g, '').includes(c); };
    const head = [], body = [];
    for (const r of zReads()) {
      if (this.book !== null && zBook(r) !== this.book) continue;
      if (has(r.title) || has(r.tag) || (LX && has(LX.pinyin(r.title)))) head.push([r, r.tag || '']);
      else { const x = ZX.sents(r.text || '').find(has); if (x) body.push([r, x]); }
    }
    const hits = [...head, ...body], col = topicColor('r:find');
    out.innerHTML = hits.length ? `<div class="small muted" style="margin:0 2px 8px">Tìm thấy ${hits.length} bài</div><div class="rlist">${hits.map(([r, sub], i) => rowCard({ n: i + 1, title: r.title, sub, meta: '', badge: isRead(r.id) ? '✓ đã đọc' : '', onclick: `go('zread/${r.id}')`, col })).join('')}</div>` : '<div class="small muted center">Không tìm thấy bài nào</div>';
  }
};
// Bìa sách đóng chỉ kiểu xưa, tranh tự vẽ (mẫu A chị chọn)
const BKART = (() => {
  const N='#2d4560', T='#c4684a', G='#c9a065';
const mount=(d,c,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`;
const pine=(x,y,s,c=N)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><rect x="-1.5" y="-4" width="3" height="18"/><path d="M0-30 L13-12 L5-13 L17 2 L-17 2 L-5-13 L-13-12Z"/></g>`;
const bird=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-10 0 Q-5-6 0 0 Q5-6 10 0" fill="none" stroke="${N}" stroke-width="1.8" stroke-linecap="round"/>`;
const cloud=(x,y,s,c='#fff')=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity=".9"><path d="M-40 8 Q-40-4-26-4 Q-22-18-4-14 Q8-28 22-12 Q40-14 40 2 Q52 2 50 8Z"/></g>`;
// 320 x 200
const ART={
 // 顶石: đỉnh núi đá có viên đá chóp
 ding:`<rect width="320" height="200" fill="#f3e6d2"/><circle cx="248" cy="52" r="24" fill="${T}" opacity=".85"/>
  ${mount('M0 150 Q50 96 92 128 Q130 70 170 130 Q230 88 320 140 V200 H0Z','#a9b9c6')}
  ${mount('M60 200 L138 74 Q150 66 162 74 L246 200Z',N)}${mount('M138 74 Q150 66 162 74 L178 98 L162 92 L152 106 L140 92 L124 97Z','#f7f0e3',.95)}
  <path d="M132 70 L140 46 L160 44 L170 62 L158 72 L142 71Z" fill="${G}" stroke="#a9834a" stroke-width="1.5"/>
  ${cloud(74,150,1.1)}${cloud(250,168,1.3)}${pine(34,176,1)}${pine(56,184,.75)}${pine(286,180,.9)}${bird(70,52,1)}${bird(96,40,.7)}`,
 // 中国文化: lầu các, đèn lồng
 wen:`<rect width="320" height="200" fill="#f6e9d8"/><circle cx="72" cy="58" r="30" fill="#efc99a"/>
  ${mount('M0 160 Q60 118 120 150 Q200 104 320 150 V200 H0Z','#b7c4cd')}
  <g fill="${T}"><rect x="132" y="128" width="8" height="40"/><rect x="180" y="128" width="8" height="40"/><rect x="156" y="128" width="8" height="40"/><rect x="142" y="92" width="6" height="24"/><rect x="172" y="92" width="6" height="24"/></g>
  <g fill="${N}"><path d="M96 130 Q122 126 132 108 L188 108 Q198 126 224 130 Q200 134 160 132 Q120 134 96 130Z"/><path d="M110 98 Q134 94 142 76 L178 76 Q186 94 210 98 Q188 102 160 100 Q132 102 110 98Z"/><path d="M128 72 Q146 66 160 46 Q174 66 192 72 Q160 78 128 72Z"/></g>
  <circle cx="160" cy="43" r="5" fill="${G}"/><rect x="116" y="168" width="88" height="8" rx="2" fill="${G}"/><rect x="104" y="176" width="112" height="8" rx="2" fill="#b58f57"/>
  ${[[112,142],[208,142]].map(([x,y])=>`<line x1="${x}" y1="${y-14}" x2="${x}" y2="${y-8}" stroke="${N}" stroke-width="1.5"/><ellipse cx="${x}" cy="${y}" rx="8" ry="9" fill="#cf5f43"/><rect x="${x-4}" y="${y+8}" width="8" height="3" fill="${G}"/>`).join('')}
  ${cloud(50,170,1.2)}${cloud(268,162,1.1)}${pine(280,184,1.1)}${bird(244,50,1)}${bird(268,66,.7)}`,
 // 成功之路: con đường uốn lên đỉnh núi
 lu:`<rect width="320" height="200" fill="#eee6d8"/><circle cx="196" cy="56" r="34" fill="#efb98c" opacity=".9"/>
  ${mount('M0 132 Q40 90 80 116 Q120 76 150 110 L196 54 L250 116 Q286 92 320 108 V200 H0Z','#9fb1c0')}
  ${mount('M20 200 Q110 120 196 54 Q256 120 320 170 V200Z',N,.93)}
  <path d="M96 204 C200 176 96 156 168 136 C236 118 160 100 196 62" fill="none" stroke="#f3e2c2" stroke-width="10" stroke-linecap="round" opacity=".95"/>
  <line x1="196" y1="58" x2="196" y2="26" stroke="${G}" stroke-width="3"/><path d="M196 26 L224 33 L196 42Z" fill="${T}"/>
  ${mount('M0 176 Q60 150 130 200 H0Z','#6f8597')}${pine(30,178,1)}${pine(52,188,.75)}${pine(284,188,.85)}${cloud(62,110,.8)}${cloud(280,146,.9)}${bird(92,48,1)}${bird(116,62,.65)}`,
 // 成功篇 1: thuyền buồm trên sông, trăng lên
 thuyen:`<rect width="320" height="200" fill="#f3e3cb"/><circle cx="206" cy="58" r="27" fill="#fbf3df"/><circle cx="206" cy="58" r="34" fill="#fbf3df" opacity=".45"/>
  ${mount('M0 122 Q44 78 92 108 Q124 64 160 104 Q214 74 320 118 V150 H0Z','#cdb796')}${mount('M0 134 Q60 104 110 126 Q190 98 320 132 V150 H0Z','#a98d66')}
  <rect y="138" width="320" height="62" fill="#8fa9ab"/><path d="M182 148 H232 M190 156 H224 M196 164 H216" stroke="#fbf3df" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <path d="M136 152 V70" stroke="#5a4028" stroke-width="3.5"/><path d="M139 72 Q180 92 174 146 L139 146Z" fill="${T}"/><path d="M139 96 Q160 100 171 104 M139 121 Q160 122 175 125" stroke="#f3e2c2" stroke-width="2" fill="none"/><path d="M133 86 Q112 108 106 146 H133Z" fill="#f7efdf"/>
  <path d="M92 152 H186 Q178 174 160 174 H116 Q100 174 92 152Z" fill="#5a4028"/><path d="M84 184 Q104 178 124 184 T164 184 T204 184 T244 184" fill="none" stroke="#f7efdf" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>${bird(98,56,1)}${bird(118,70,.65)}`,
 // 成功篇 2: cầu vòm, lá phong, sen
 cau:`<rect width="320" height="200" fill="#efe1dc"/><circle cx="118" cy="60" r="25" fill="${T}" opacity=".8"/>
  ${mount('M0 126 Q60 70 118 112 Q170 60 220 104 Q264 80 320 120 V160 H0Z','#b9a7b4')}<rect y="142" width="320" height="58" fill="#a3b7bd"/>
  <path d="M60 152 Q160 68 260 152 L236 152 Q214 122 184 122 Q196 134 196 152 H124 Q124 134 136 122 Q106 122 84 152Z" fill="#f7efdf"/><path d="M124 154 Q124 118 160 118 Q196 118 196 154Z" fill="#a3b7bd"/><path d="M132 158 Q134 178 160 178 Q186 178 188 158Z" fill="#f7efdf" opacity=".45"/>
  <path d="M60 148 Q160 62 260 148" fill="none" stroke="#5d4358" stroke-width="5"/>${[[92,124],[114,109],[137,99],[160,96],[183,99],[206,109],[228,124]].map(([x,y])=>`<path d="M${x} ${y} v-13" stroke="#5d4358" stroke-width="3.5" stroke-linecap="round"/>`).join('')}<path d="M88 112 Q160 58 232 112" fill="none" stroke="#5d4358" stroke-width="3"/>
  <path d="M262 40 Q240 44 214 34 M244 42 Q232 56 222 58" stroke="#5a4028" stroke-width="4" fill="none" stroke-linecap="round"/>${[[214,34,10],[226,28,9],[238,36,11],[222,56,9],[234,52,8],[248,32,10],[206,44,6]].map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${i%2?'#d98a5a':T}"/>`).join('')}
  ${[[92,180,1],[222,186,1.1],[116,190,.7]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="4" rx="17" ry="5" fill="#5f8a78"/><path d="M0 2 Q-12-4-8-14 Q-3-10 0-18 Q3-10 8-14 Q12-4 0 2Z" fill="#e3a3a0"/></g>`).join('')}`};
  return ART;
})();
const BK_COVER = { ding: ['#2d4560', 0], wen: ['#9a4a38', 1], lu: ['#3f5f66', 2], thuyen: ['#80602f', 3], cau: ['#694a62', 4] };
const inSuccess = name => /成功篇/.test(name); // bộ 成功篇 nằm riêng một hàng
function zBookCard(name, list) {
  const k = /顶石/.test(name) ? 'ding' : /中国文化/.test(name) ? 'wen' : inSuccess(name) ? (/2/.test(name) ? 'cau' : 'thuyen') : 'lu';
  const m = /^(.*?)\s+(\S*篇.*)$/.exec(name);
  // tách từng chữ để mẫu Thuỷ mặc xếp được tên sách theo cột dọc
  const col = t => `<span class="zc">${(t.match(/\p{Script=Han}|[^\s\p{Script=Han}]+\s*/gu) || [t]).map(c => `<i>${esc(c)}</i>`).join('')}</span>`;
  return coverCard(BKART[k], '0 0 320 200', m ? col(m[1]) + col(m[2]) : col(name), `${list.filter(r => isRead(r.id)).length}/${list.length} bài đã đọc`, zBookPath(list[0]).replace(/'/g, '%27'), BK_COVER[k][0], 'zb c' + BK_COVER[k][1]);
}
function zShelf(books) {
  return [books.filter(b => !inSuccess(b[0])), books.filter(b => inSuccess(b[0]))].filter(l => l.length).map(l => `<div class="bk-grid">${l.map(([b, x]) => zBookCard(b, x)).join('')}</div>`).join('');
}
function ZRead(id) {
  let book = null;
  if (id && id.startsWith('bk~')) { book = id.slice(3); try { book = decodeURIComponent(book); } catch (e) { } }
  else if (id) return ZReadArt(id);
  const books = zBooks(zReads()); const add = `<button class="iconbtn" onclick="ZReadEdit.open()" title="Thêm bài đọc">＋</button>`;
  if (book !== null) {
    const hit = books.find(b => b[0] === book); if (!hit) return go('zread');
    app().innerHTML = `${topBar(esc(book), 'zread', ZFind.btn() + add)}${ZFind.box(book)}<div id="zflist">${ZReadRows(hit[1], book)}</div>`;
    ZFind.run(ZFind.q);
    return;
  }
  let body;
  if (!books.length) body = `<div class="empty"><div class="big">📰</div>Chưa có bài đọc.<br><button class="btn primary" style="margin-top:12px" onclick="ZReadEdit.open()">＋ Thêm bài đọc</button></div>`;
  else if (books.length === 1 && books[0][0] === OTHER_READS) body = ZReadRows(books[0][1], OTHER_READS);
  else body = zShelf(books);
  app().innerHTML = `${topBar('Luyện đọc', '', (books.length ? ZFind.btn() : '') + add)}${ZFind.box(null)}<div id="zflist">${body}</div>`;
  ZFind.run(ZFind.q);
}
function ZReadArt(id) {
  const r = readById(id); if (!r || r.del) return go('zread');
  if (r.blocks) return ZBook(id);
  const P = ZX.paras(r.text); const sents = P.flatMap(p => p.ss); let k = 0;
  const spk = [...new Set(P.map(p => p.sp).filter(Boolean))];
  app().innerHTML = `${topBar(esc(r.title), zBookPath(r).replace(/'/g, '%27'), `<button class="iconbtn" onclick="ZReadEdit.open('${id}')" title="Sửa bài">✎</button>`)}
    <div class="rtool"><button class="btn sm" id="zrplay" data-t="🔊 Nghe cả bài" onclick="ZX.play(ZReadArt.s, this, ZReadArt.mark)">🔊 Nghe cả bài</button><button class="btn sm ghost" id="trall" onclick="trAll()">Dịch cả bài</button>${ZX.pyBtn()}
      <button class="btn sm ghost" onclick="ZReadArt.toTrans('${id}')">💬 Luyện dịch bài này</button></div>
    <div class="card rart"><h2 class="zhw center" style="margin:4px 0 2px">${esc(r.title)}</h2>
      ${(r.pre || []).length ? `<div class="rpre"><b>课前思考</b><ol>${r.pre.map(q => `<li data-lk="${esc(q)}" data-lv="">${LX.lookHtml(q)}</li>`).join('')}</ol></div>` : ''}
      <div id="rbody" class="rbody zhbody look">${P.map(p => `<p class="${p.sp ? 'rdl sp' + (spk.indexOf(p.sp) % 2) : ''}">${p.sp ? `<span class="rsp">${esc(p.sp)}</span>` : ''}<span class="rln">${p.ss.map(s => { const i = k++; return `<span class="rsent" data-i="${i}" data-lk="${esc(s)}" data-lv="${esc((r.tv || [])[i] || '')}" onclick="ZReadArt.sent(${i})">${LX.lookHtml(s)}</span>${LANG === 'en' ? ' ' : ''}<span class="rtr hid" id="rtr${i}" onclick="event.stopPropagation();this.classList.toggle('hid')"></span>`; }).join('')}</span></p>`).join('')}</div>
      <div class="small muted center" style="margin-top:10px">Chạm vào câu để nghe và xem bản dịch máy (che mờ, chạm để hiện) · chạm vào từ để tra</div></div>
    ${zrNwHtml(r)}
    <div class="center" style="margin-top:12px"><button class="btn ${isRead(id) ? 'ghost' : 'primary'}" onclick="ZReadArt.done('${id}')">${isRead(id) ? '✓ Đã đọc xong' : '☐ Đánh dấu đã đọc'}</button></div>`;
  ZReadArt.s = sents;
  if ((r.nw || []).length) { const set = new Set(r.nw.map(x => x.w)); $$('#rbody .rw').forEach(el => set.has(el.dataset.w) && el.classList.add('nwk')); }
  ZReadArt.mark = i => { $$('.rsent.play').forEach(x => x.classList.remove('play')); const el = $(`.rsent[data-i="${i}"]`); el && el.classList.add('play'); };
  ZReadArt.sent = async i => {
    rsay(i); const box = $('#rtr' + i); if (!box) return;
    box.style.display = 'block';
    if (!box.textContent) { box.textContent = 'Đang dịch…'; const v = (r.tv || [])[i] || await trVi(sents[i]).catch(() => '(cần mạng để dịch)'); box.textContent = v; }
  };
  ZReadArt.done = rid => { ST.rstat = ST.rstat || {}; ST.rstat[rid] = isRead(rid) ? { del: 1, u: Date.now() } : { best: 100, t: Date.now(), u: Date.now() }; save(); ZReadArt(rid); };
  cleanup = () => ZX.stop();
}
// Tạo bộ luyện dịch từ một bài đọc (bản dịch máy làm đáp án tham khảo)
ZReadArt.toTrans = async id => {
  const r = ST.readings[id]; const ss = ZX.sents(r.text);
  toast('Đang dịch từng câu…', 2500);
  const items = [];
  for (let i = 0; i < ss.length; i++) items.push({ n: i + 1, ko: ss[i], vi: (r.tv || [])[i] || await trVi(ss[i]).catch(() => '') });
  const sid = 'zr-' + id; ST.trans = ST.trans || { sets: {} };
  ST.trans.sets[sid] = { id: sid, kind: 'cau', title: r.title, tag: 'Từ bài đọc', items, mt: 1, created: Date.now(), u: Date.now() };
  save(); go('ztset/' + sid);
};
// Mục "Từ vựng bài này" (bài nhập từ file có r.nw = [{w, vi, def}])
const ZReadEdit = {
  open(id) {
    const r = id ? ST.readings[id] : null; this.id = id;
    const tags = [...new Set(zReads().map(x => x.tag).filter(Boolean))];
    Modal.open(`<h3>${r ? 'Sửa bài đọc' : 'Thêm bài đọc'}</h3>
      <div class="field"><label>Tiêu đề</label><input class="inp" id="re_t" value="${esc(r ? r.title : '')}" placeholder="Ví dụ: 中国经济的新动能"></div>
      <div class="field"><label>${LANG === 'en' ? 'Chủ đề' : 'Chủ đề / chuyên ngành'}</label><input class="inp" id="re_tag" list="re_tags" value="${esc(r ? r.tag || '' : '')}" placeholder="${LANG === 'en' ? 'VD: Công việc' : 'VD: Kinh tế – Thương mại'}"><datalist id="re_tags">${tags.map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>
      <div class="field"><label class="btn sm ghost">📄 Lấy chữ từ file PDF hoặc txt<input type="file" accept=".pdf,.txt,application/pdf,text/plain" hidden onchange="ReadPdf.pick(this.files[0])"></label> <span id="re_fn" class="small muted"></span><div id="re_pdf" class="card" hidden style="margin-top:8px"></div></div>
      ${r ? '' : `<div class="field"><label class="btn sm ghost">📦 Nhập file bài đọc Claude gửi (.json)<input type="file" accept=".json,application/json" hidden onchange="ZReadImp(this.files[0])"></label></div>`}
      <div class="field"><label>Nội dung (dòng "A：…" sẽ hiện thành hội thoại)</label><textarea class="inp" id="re_x" rows="9">${esc(r ? r.text : '')}</textarea></div>
      <div class="row"><button class="btn primary block grow" onclick="ZReadEdit.save()">Lưu</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>
      ${r ? `<hr class="sep"><button class="btn sm ghost" style="color:#c35f5f" onclick="ZReadEdit.del()">🗑 Xoá bài này</button>` : ''}`);
  },
  save() {
    const title = $('#re_t').value.trim(), text = $('#re_x').value.trim(), tag = $('#re_tag').value.trim();
    if (!text) return toast('Chị dán nội dung bài vào nhé');
    ST.readings = ST.readings || {};
    const id = this.id || ZX.newId('zr');
    const old = ST.readings[id] || { id, created: Date.now() };
    ST.readings[id] = { ...old, title: title || text.slice(0, 16), text, tag, tv: old.text === text ? old.tv : [], u: Date.now() };
    save(); Modal.close(); go('zread/' + id);
  },
  del() { if (!confirm('Xoá bài đọc này?')) return; Object.assign(ST.readings[this.id], { del: true, u: Date.now() }); save(); Modal.close(); go('zread'); }
};

/* ---------- Luyện dịch ---------- */
const ZT_KIND = { bai: ['📑', 'Dịch bài theo đoạn'], cau: ['💬', 'Dịch câu'], doan: ['📄', 'Dịch đoạn văn'], hoithoai: ['🗣️', 'Dịch hội thoại'] };
function zSets() { return Object.values((ST.trans && ST.trans.sets) || {}).filter(s => !s.del && s.items && s.items.length).sort((a, b) => (a.created || 0) - (b.created || 0)); }
function zStarList() { const S = ST.tstar || {}; const out = []; for (const s of zSets()) for (const it of s.items) if (zOn(s.id + ':' + it.n)) out.push({ ...it, set: s.id }); return out; }
// Tranh bìa thẻ Luyện dịch, Luyện viết (bộ "Đồ dùng học tập" chị chọn)
const ZCART = (() => {
const N='#2d4560',T='#c4684a',G='#c9a065',C='#f7f0e3',R='#cf5f43',S='#9fb1c0',W='#fffaf1',K='#3f5f66';
  const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`, L=(d,c,w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const O=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, E=(x,y,a,b,f,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${x2}/>`;
const Q=(x,y,w,h,f,r=4,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
const TX=(x,y,s,t,c)=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" font-family="'Noto Serif CJK SC',serif" font-weight="700" fill="${c}">${t}</text>`;
const bg=c=>Q(0,0,200,216,c,0);
const bubble=(x,y,w,h,f,tail)=>Q(x,y,w,h,f,18)+P(tail,f);
const cat=(x,y,c)=>`<g transform="translate(${x} ${y})">${E(0,34,30,30,c)}${P('M-28-18 L-24-44 L-6-28Z M28-18 L24-44 L6-28Z',c)}${O(0,-8,27,c)}${O(-10,-10,3.5,'#22324a')}${O(10,-10,3.5,'#22324a')}${P('M-3-1 L3-1 L0 3Z',T)}${L('M-26 0 H-14 M14 0 H26','#22324a',1.5)}</g>`;
const panda=(x,y)=>`<g transform="translate(${x} ${y})">${E(0,42,34,32,W)}${E(-28,36,11,20,'#2b3442')}${E(28,36,11,20,'#2b3442')}${O(-24,-30,12,'#2b3442')}${O(24,-30,12,'#2b3442')}${O(0,-6,32,W)}${E(-12,-9,8,10,'#2b3442')}${E(12,-9,8,10,'#2b3442')}${O(-11,-9,2.5,'#fff')}${O(11,-9,2.5,'#fff')}${E(0,6,5,3.5,'#2b3442')}</g>`;
  return {
  bai: bg('#f3e6d2')+Q(46,44,108,130,W,4)+Q(34,34,132,16,G,8)+Q(34,168,132,16,G,8)+[72,92,112,132].map(y=>L(`M64 ${y} H136`,S,5)).join('')+Q(116,138,22,22,R,3)+TX(127,155,15,'译',W),
  cau: bg('#eee6d8')+bubble(24,42,108,74,N,'M50 110 L46 138 L78 114Z')+TX(78,92,40,LANG === 'ja' ? 'あ' : LANG === 'en' ? 'A' : '中','#f7f0e3')+bubble(78,110,100,68,T,'M150 172 L164 196 L128 176Z')+TX(128,156,32,'Việt',W),
  doan: bg('#f6e9d8')+P('M100 64 C76 48 44 48 24 58 V162 C44 152 76 152 100 168Z',W)+P('M100 64 C124 48 156 48 176 58 V162 C156 152 124 152 100 168Z',W)+L('M100 64 V168',G,3)+[82,100,118,136].map(y=>L(`M40 ${y} C56 ${y-5} 72 ${y-5} 86 ${y+2} M114 ${y+2} C128 ${y-5} 144 ${y-5} 160 ${y}`,S,3.5)).join('')+P('M140 44 h18 v44 l-9-10 -9 10Z',R),
  hoithoai: bg('#ece7de')+E(100,150,46,32,'#9a4a38')+P('M54 146 Q28 140 22 112 L36 110 Q44 132 62 134Z','#9a4a38')+L('M146 136 C176 128 176 172 142 168','#9a4a38',8)+Q(72,108,56,14,'#9a4a38',7)+O(100,104,7,G)+[[36,178],[164,184]].map(([x,y])=>P(`M${x-15} ${y} h30 q-2 18 -15 18 t-15-18Z`,N)).join('')+L('M92 88 q-10-14 2-26 M110 86 q-10-14 2-30',S,4),
  mail: bg('#f3e6d2')+Q(36,70,128,90,W,8)+L('M40 76 L100 122 L160 76',G,5)+L('M40 154 L82 112 M160 154 L118 112',G,3)+O(100,122,15,R)+TX(100,128,16,'信',W)+P('M150 30 C176 44 160 70 118 100 L112 94 C120 60 132 40 150 30Z',N)+L('M114 98 L104 110',N,3),
  // sáu trò ở trang Luyện tập
  mix: bg('#f3e6d2')+P('M100 104 L46 50 H154Z',N)+P('M100 104 L46 50 V158Z',T)+P('M154 50 V104 L127 77Z',G)+P('M100 104 L127 77 L154 104 L127 131Z',K)+P('M100 104 L127 131 H73Z',R)+P('M46 158 L73 131 H127 L100 158Z',S)+P('M154 104 V158 H100Z','#e3b887'),
  quiz: bg('#eee6d8')+Q(48,40,92,132,W,6)+[66,98,130].map((y,i)=>Q(60,y,18,18,i===1?R:'#e6dcc8',4)+L(`M88 ${y+9} H126`,S,5)).join('')+L('M64 107 l4 5 l8-10',W,3)+P('M160 44 L170 50 L138 132 L124 146 L128 126Z',N)+P('M128 126 L138 132 L122 152Z','#22324a'),
  match: bg('#f6e9d8')+L('M66 84 C80 128 120 88 136 128',G,4)+[[60,72,T],[142,138,N]].map(([x,y,c])=>L(`M${x} ${y-44} V${y-30}`,G,3)+Q(x-14,y-32,28,7,G,3)+E(x,y,30,27,c)+L(`M${x-13} ${y-22} Q${x-20} ${y} ${x-13} ${y+22} M${x+13} ${y-22} Q${x+20} ${y} ${x+13} ${y+22}`,'#f3dcb0',2)+Q(x-14,y+25,28,7,G,3)+L(`M${x} ${y+33} V${y+46}`,R,4)).join(''),
  listen: bg('#ece7de')+L('M40 48 H160',N,9)+L('M100 50 V66',G,5)+P('M100 62 C70 64 66 96 62 138 H138 C134 96 130 64 100 62Z',G)+Q(54,134,92,13,'#a9834a',6)+O(100,156,9,N)+L('M78 104 H122 M75 116 H125','#a9834a',3)+L('M42 104 q-9 14 0 28 M30 96 q-14 22 0 44 M158 104 q9 14 0 28 M170 96 q14 22 0 44',T,4),
  type: bg('#f3e6d2')+[[34,96,N,'文'],[104,96,T,'字'],[69,34,K,'汉']].map(([x,y,c,t])=>Q(x,y+8,62,62,'#0002',8)+Q(x,y,62,62,c,8)+Q(x+7,y+7,48,48,W,5)+TX(x+31,y+43,34,t,c)).join('') };
})();
const coverCard = (art, box, label, note, path, col, cls = '') => `<button class="bk-card ${cls}" style="--cv:${col}" onclick="go('${path}')"><i class="bk-stitch"></i>
  <span class="bk-art"><svg viewBox="${box}" preserveAspectRatio="xMidYMid slice">${art}</svg></span>
  <span class="bk-label"><b class="zhw">${label}</b></span><small>${note}</small></button>`;
// Thẻ của web tiếng Trung: type 'dich' = cuộn thư/quạt, 'viet' = tờ giấy viết; hình dáng theo từng mẫu giao diện nằm ở theme.css
const zkCard = (type, art, label, note, path, col) => LANG !== 'zh' ? coverCard(art, '0 0 200 216', label, note, path, col)
  : `<button class="zk zk-${type}" style="--cv:${col}" onclick="go('${path}')"><i class="zk-a"></i><span class="zk-in"><span class="zk-art"><svg viewBox="0 0 200 216" preserveAspectRatio="xMidYMid slice">${art}</svg></span><span class="zk-tx"><b>${label}</b><small>${note}</small></span></span><i class="zk-z"></i></button>`;
const zkGrid = type => LANG === 'zh' ? `zk-grid zg-${type}` : 'bk-grid';
const ZT_COVER = { bai: '#2d4560', cau: '#9a4a38', doan: '#3f5f66', hoithoai: '#7a5f3c' };
const ztBack = s => 'ztrans/k~' + (s.kind || 'cau');
// Danh sách bài dịch: nhóm theo chủ đề (tag), mỗi chủ đề một màu
function zTransRows(list, k) {
  const g = {}; list.forEach(s => (g[s.tag || 'Khác'] = g[s.tag || 'Khác'] || []).push(s));
  const many = Object.keys(g).length > 1;
  return Object.entries(g).map(([t, L]) => { const col = topicColor('t:' + t); return `${many ? `<div class="rsubh" style="color:${col[2]}">${esc(t)} <span class="small muted">· ${L.length} bài</span></div>` : ''}<div class="rlist">${L.map((s, i) => {
    const st = (ST.tstat || {})[s.id]; const bd = k === 'bai' ? ztbDone(s) : 0;
    const badge = k === 'bai' ? (bd ? `✓ ${bd}/${s.items.length}` : '') : st ? st.best + '%' : '';
    return rowCard({ n: i + 1, title: s.title, sub: many ? '' : s.tag || '', meta: s.items.length + ' ' + (k === 'cau' ? 'câu' : 'đoạn'), badge, onclick: `go('ztset/${s.id}')`, col });
  }).join('')}</div>`; }).join('');
}
function ZTrans(id) {
  const sets = zSets(), of = k => sets.filter(s => (s.kind || 'cau') === k);
  const k = String(id || '').replace(/^k~/, '');
  if (ZT_KIND[k]) {
    const list = of(k);
    app().innerHTML = `${topBar(ZT_KIND[k][1], 'ztrans', `<button class="iconbtn" onclick="ZTImport.open('${k}')" title="Thêm bài">＋</button>`)}
      ${list.length ? zTransRows(list, k) : '<div class="small muted center">Chưa có bài.</div>'}`;
    return;
  }
  const st = zStarList();
  app().innerHTML = `${topBar('Luyện dịch', '', `<button class="iconbtn" onclick="ZTImport.open()" title="Thêm bài dịch">＋</button>`)}
    ${st.length ? `<button class="newdeck" onclick="go('ztplay/star')"><span class="dname">⭐ Câu đánh dấu</span><span class="dsub">${st.length} câu cần ôn lại</span></button>` : ''}
    <div class="${zkGrid('dich')}">${Object.entries(ZT_KIND).map(([k, [, nm]]) => zkCard('dich', ZCART[k], nm, of(k).length + ' bài', 'ztrans/k~' + k, ZT_COVER[k])).join('')}</div>`;
}
function ZTSet(id) {
  const s = (ST.trans && ST.trans.sets || {})[id]; if (!s) return go('ztrans');
  if (s.kind === 'bai') return ZTBaiSet(s);
  const S = ST.tstar || {};
  app().innerHTML = `${topBar(esc(s.title), ztBack(s), `<button class="iconbtn" onclick="ZTImport.edit('${id}')" title="Sửa">⋯</button>`)}
    ${s.mt ? `<div class="note small">Đáp án tiếng Việt của bài này là bản dịch máy, chỉ để tham khảo.</div>` : ''}
    <div class="row wrap" style="gap:8px;margin-bottom:12px"><button class="btn primary grow" onclick="ztDir='vz';go('ztplay/${id}')">Việt → ${LC.ab}</button><button class="btn primary grow" onclick="ztDir='zv';go('ztplay/${id}')">${LC.ab} → Việt</button></div>
    <div class="card">${s.items.map(it => `<div class="ztrow"><button class="star ${zOn(id + ':' + it.n) ? 'on' : ''}" onclick="ztStar('${id}',${it.n},this)">${zOn(id + ':' + it.n) ? '★' : '☆'}</button><div class="grow"><div class="zhw">${ZX.lookMulti(it.ko)}</div><div class="small muted" style="white-space:pre-line">${esc(it.vi)}</div></div></div>`).join('')}</div>`;
}
// Dấu sao: bỏ sao thì ghi {del} chứ không xoá, để đồng bộ không đưa sao cũ về
function zOn(k) { const v = (ST.tstar || {})[k]; return !!v && !v.del; }
function ztStar(sid, n, el) {
  ST.tstar = ST.tstar || {}; const k = sid + ':' + n;
  ST.tstar[k] = zOn(k) ? { del: 1, u: Date.now() } : { u: Date.now() };
  save(); if (el) { el.classList.toggle('on', zOn(k)); el.textContent = zOn(k) ? '★' : '☆'; }
}
let ztDir = 'vz';
/* ---------- Dịch bài theo đoạn (không chấm điểm) ----------
   Bản dịch lưu ở ST.wdraft['tb:<bài>:<đoạn>:<vz|zv>'] = {x, u} (đồng bộ cùng nháp viết). */
const ztbKey = (sid, n, d) => `tb:${sid}:${n}:${d}`;
function ztbGet(sid, n, d) { return ((ST.wdraft || {})[ztbKey(sid, n, d)] || {}).x || ''; }
function ztbDone(s) { return s.items.filter(it => ztbGet(s.id, it.n, 'vz') || ztbGet(s.id, it.n, 'zv')).length; }
function ZTBaiSet(s) {
  const S = ST.tstar || {};
  const mark = (it, d) => ztbGet(s.id, it.n, d) ? `<span class="tbok">✓ ${d === 'vz' ? 'Việt→' + LC.ab : LC.ab + '→Việt'}</span>` : '';
  app().innerHTML = `${topBar(esc(s.title), ztBack(s), `<button class="iconbtn" onclick="ZTImport.edit('${s.id}')" title="Sửa">⋯</button>`)}
    ${s.src ? `<div class="small muted" style="margin:-4px 2px 8px">${esc(s.src)}</div>` : ''}

    <div class="row wrap" style="gap:8px;margin-bottom:12px"><button class="btn primary grow" onclick="ztDir='vz';go('ztbai/${s.id}')">Việt → ${LC.ab}</button><button class="btn primary grow" onclick="ztDir='zv';go('ztbai/${s.id}')">${LC.ab} → Việt</button></div>
    <div class="card">${s.items.map((it, k) => `<div class="ztrow"><button class="star ${zOn(s.id + ':' + it.n) ? 'on' : ''}" onclick="ztStar('${s.id}',${it.n},this)">${zOn(s.id + ':' + it.n) ? '★' : '☆'}</button><div class="grow" style="cursor:pointer" onclick="ztbAt=${k};go('ztbai/${s.id}')"><div class="small muted">Đoạn ${k + 1} ${mark(it, 'vz')} ${mark(it, 'zv')}</div><div class="zhw" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(it.ko)}</div><div class="small muted" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(it.vi)}</div></div></div>`).join('')}</div>`;
}
// Tách thành đơn vị so sánh: chữ Hán/tiếng Anh từng chữ/từ; tiếng Việt từng tiếng. Dấu câu không tính.
function ztbTok(text, zh) {
  const out = []; const re = zh ? /[\u3400-\u9fff]|[A-Za-z0-9.%]+|\s+|[^\s]/g : /[^\s\p{P}\p{S}]+|\s+|[\p{P}\p{S}]/gu;
  for (const m of String(text).matchAll(re)) { const t = m[0]; const k = /^\s+$/.test(t) || /^[\p{P}\p{S}]$/u.test(t) ? '' : t.toLowerCase(); out.push({ t, k }); }
  return out;
}
function ztbDiff(mine, ans, zh) {
  const A = ztbTok(mine, zh), B = ztbTok(ans, zh); const a = A.filter(x => x.k), b = B.filter(x => x.k);
  const m = a.length, n = b.length; const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) dp[i][j] = a[i].k === b[j].k ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  for (let i = 0, j = 0; i < m && j < n;) { if (a[i].k === b[j].k) { a[i].ok = b[j].ok = 1; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  const html = (L, cls) => L.map(x => x.k && !x.ok ? `<span class="${cls}">${esc(x.t)}</span>` : esc(x.t)).join('').replace(/\n/g, '<br>');
  const miss = []; B.forEach(x => { for (let c = 0; c < x.t.length; c++) miss.push(!!(x.k && !x.ok)); });
  return { mine: html(A, 'tbx'), ans: html(B, 'tbm'), miss };
}
// Đáp án chữ Hán tra từ được (chạm/rê chuột → khung tra từ, lưu vào Từ vựng mới); miss = ký tự chị chưa có (tô vàng)
function ztbLook(text, miss) {
  let pos = 0;
  return String(text).split('\n').map((line, li) => {
    if (li) pos++;
    const segs = LX.seg ? LX.seg(line) : [{ t: line, han: 1 }];
    const html = segs.map(x => {
      const s0 = pos; pos += x.t.length; const m = miss && miss.slice(s0, pos).some(Boolean);
      if (!x.han) return m ? `<span class="tbm">${esc(x.t)}</span>` : esc(x.t);
      return `<span class="rw${m ? ' tbm' : ''}" data-w="${esc(x.t)}"><ruby>${esc(x.t)}<rt>${esc(LX.pinyin(x.t))}</rt></ruby></span>`;
    }).join('');
    return `<span data-lk="${esc(line)}" data-lv="">${html}</span>`;
  }).join('<br>');
}
// Tách đáp án thành câu (để xem từng câu)
function ztbSents(t, zh) {
  t = String(t).replace(/\n+/g, ' ').trim();
  if (zh) return (t.match(/[^。！？!?；;]+[。！？!?；;]*[”’」』）)]*/g) || [t]).map(x => x.trim()).filter(Boolean);
  return t.split(/(?<=[.!?…]["”’)]*)\s+/).map(x => x.trim()).filter(Boolean);
}
// Tô các cụm tiếng Việt có gợi ý (dài trước, không chồng nhau)
function ztbHintHtml(vi, H) {
  if (!H || !H.length) return esc(vi).replace(/\n/g, '<br>');
  const low = vi.toLowerCase(); const used = new Array(vi.length).fill(0); const marks = [];
  [...H].map((h, i) => [h, i]).sort((x, y) => y[0][0].length - x[0][0].length).forEach(([h, i]) => {
    const p = h[0].toLowerCase(); let from = 0, at;
    while ((at = low.indexOf(p, from)) >= 0) { if (!used.slice(at, at + p.length).some(Boolean)) { used.fill(1, at, at + p.length); marks.push([at, at + p.length, i]); break; } from = at + 1; }
  });
  marks.sort((x, y) => x[0] - y[0]); let out = '', c = 0;
  for (const [s, e, i] of marks) { out += esc(vi.slice(c, s)) + `<span class="vh" onclick="ztbHint(this,${i},event)">${esc(vi.slice(s, e))}</span>`; c = e; }
  return (out + esc(vi.slice(c))).replace(/\n/g, '<br>');
}
let ztbAt = 0;
function ztbHint(el, i, ev) {
  if (ev && ev.target.closest && ev.target.closest('.vhp')) return;
  const H = ZTBai.cur && ZTBai.cur.h; if (!H || !H[i]) return; const [vi, z] = H[i];
  const old = el.querySelector('.vhp'); $$('.vhp').forEach(x => x.remove()); if (old) return;
  const py = LANG === 'zh' && LX.pinyin ? [...z.matchAll(/[\u3400-\u9fff]+/g)].map(m => LX.pinyin(m[0])).join(' ') : '';
  const p = document.createElement('span'); p.className = 'vhp';
  p.innerHTML = `<b class="zhw look">${LANG === 'zh' ? ztbLook(z) : ZX.look(z)}</b>${py && ST.settings.showPy === false ? `<span class="small muted"> ${esc(py)}</span>` : ''} <button class="say" onclick="event.stopPropagation();TTS.speak(this.dataset.t)" data-t="${esc(z)}">🔊</button>`;
  el.appendChild(p);
}
function ZTBai(id) {
  const s = (ST.trans && ST.trans.sets || {})[id]; if (!s) return go('ztrans');
  const items = s.items; let i = Math.min(ztbAt || 0, items.length - 1); ztbAt = 0; let shown = false;
  const vz = () => ztDir === 'vz'; const hintOn = () => localStorage.getItem('tv-zhint') !== '0';
  const draw = () => {
    const it = ZTBai.cur = items[i]; const k = s.id + ':' + it.n; const on = zOn(k); const d = vz() ? 'vz' : 'zv';
    const prompt = vz() ? (hintOn() ? ztbHintHtml(it.vi, it.h) : esc(it.vi).replace(/\n/g, '<br>')) : (hintOn() ? ZX.lookMulti(it.ko) : esc(it.ko).replace(/\n/g, '<br>'));
    app().innerHTML = `${topBar(esc(s.title), 'ztset/' + s.id, `<div class="seg"><button class="${vz() ? 'on' : ''}" onclick="ztDir='vz';ZTBai.r()">Việt→${LC.ab}</button><button class="${vz() ? '' : 'on'}" onclick="ztDir='zv';ZTBai.r()">${LC.ab}→Việt</button></div>`)}
      <div class="tbdots">${items.map((x, j) => `<button class="${j === i ? 'on' : ''} ${ztbGet(s.id, x.n, d) ? 'ok' : ''}" onclick="ZTBai.to(${j})">${j + 1}</button>`).join('')}</div>
      <div class="card qbox">
        <div class="row" style="justify-content:space-between;gap:8px"><span class="small muted">${vz() ? 'Dịch sang ' + LC.name : 'Dịch sang tiếng Việt'} · Đoạn ${i + 1}/${items.length}</span>
          <span class="row" style="gap:6px"><button class="btn sm ${hintOn() ? 'primary' : 'ghost'}" onclick="ZTBai.hint()" title="Bật/tắt gợi ý">💡 Gợi ý: ${hintOn() ? 'Bật' : 'Tắt'}</button><button class="star ${on ? 'on' : ''}" onclick="ztStar('${s.id}',${it.n},this)" title="Đánh dấu">${on ? '★' : '☆'}</button></span></div>
        
        <div class="qprompt s tbprompt ${vz() ? '' : 'zhw'}">${prompt} ${vz() ? '' : `<button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(it.ko)}">🔊</button>`}</div>
        <textarea class="inp ${vz() ? 'zhw' : ''}" id="zans" rows="6" style="margin-top:12px;font-size:18px" placeholder="${vz() ? 'Gõ bản dịch ' + LC.name + '…' : 'Gõ bản dịch tiếng Việt…'} (Enter để xem đáp án, Shift+Enter xuống dòng)">${esc(ztbGet(s.id, it.n, d))}</textarea>
        <div class="tbpk"><span class="small muted">Xem đáp án:</span>${ztbSents(vz() ? it.ko : it.vi, vz() && LANG !== 'en').map((x, j) => `<button class="btn sm ghost" onclick="ZTBai.peek(${j},this)">Câu ${j + 1}</button>`).join('')}<button class="btn sm ghost" onclick="ZTBai.check()">Cả đoạn</button></div>
        <div id="zpeek"></div>
        <div id="zfb"></div>
        <div id="zbtn" class="row" style="margin-top:10px"><button class="btn primary block grow" onclick="ZTBai.check()">Xem đáp án <span class="kbd">Enter</span></button></div>
        <div class="snav"><button class="btn ghost" ${i ? '' : 'disabled'} onclick="ZTBai.to(${i - 1})">‹ Đoạn trước</button><button class="btn ghost" ${i + 1 < items.length ? '' : 'disabled'} onclick="ZTBai.to(${i + 1})">Đoạn sau ›</button></div>
      </div>`;
    shown = false; const a = $('#zans'); a.addEventListener('input', () => ZTBai.keep(false)); setTimeout(() => a.focus(), 50);
  };
  ZTBai.r = draw;
  ZTBai.peek = (j, btn) => {
    const it = items[i]; const zh = vz() && LANG !== 'en'; const x = ztbSents(vz() ? it.ko : it.vi, zh)[j]; const box = $('#zpeek');
    if (box.dataset.j === String(j)) { box.dataset.j = ''; box.innerHTML = ''; $$('.tbpk .on').forEach(b => b.classList.remove('on')); return; }
    box.dataset.j = j; $$('.tbpk .on').forEach(b => b.classList.remove('on')); btn && btn.classList.add('on');
    box.innerHTML = `<div class="tbpeek ${vz() ? 'zhw look' : ''}"><span class="small muted">Câu ${j + 1}:</span> ${vz() ? (LANG === 'zh' ? ztbLook(x) : ZX.look(x)) : esc(x)} ${vz() ? `<button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(x)}">🔊</button>` : ''}</div>`;
  };
  ZTBai.keep = (force) => {
    const a = $('#zans'); if (!a) return; const it = items[i]; const key = ztbKey(s.id, it.n, vz() ? 'vz' : 'zv');
    ST.wdraft = ST.wdraft || {}; const o = ST.wdraft[key] || {}; const x = a.value.trim();
    if ((o.x || '') === x) return; if (!x && !o.x) return;
    ST.wdraft[key] = { x, u: Date.now() }; clearTimeout(ZTBai._t); if (force) save(); else ZTBai._t = setTimeout(save, 800);
  };
  ZTBai.to = j => { ZTBai.keep(true); if (j < 0 || j >= items.length) return; i = j; draw(); };
  ZTBai.hint = () => { ZTBai.keep(true); localStorage.setItem('tv-zhint', hintOn() ? '0' : '1'); draw(); };
  ZTBai.check = () => {
    if (shown) return ZTBai.to(i + 1 < items.length ? i + 1 : i);
    const it = items[i]; const a = $('#zans'); const mine = a.value.trim(); ZTBai.keep(true); shown = true;
    const zh = vz() && LANG === 'zh'; const ans = vz() ? it.ko : it.vi; const D = ztbDiff(mine, ans, zh);
    $('#zfb').innerHTML = `${mine ? `<div class="small muted" style="margin-top:12px">Bản của chị <span style="color:#c35f5f">(đỏ = khác đáp án)</span></div><div class="tbmine ${vz() ? 'zhw' : ''}">${D.mine}</div>` : ''}
      <div class="small muted" style="margin-top:12px">Đáp án ${mine ? '<span style="background:#fff0b8">(vàng = chị chưa có)</span>' : ''}</div>
      <div class="tbans ${vz() ? 'zhw look' : ''}">${vz() && LANG === 'zh' ? ztbLook(ans, mine ? D.miss : null) : vz() ? ZX.lookMulti(ans) : mine ? D.ans : esc(ans).replace(/\n/g, '<br>')} <button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(it.ko)}">🔊</button></div>`;
    a.style.display = 'none'; $('#zpeek').innerHTML = ''; $('#zpeek').dataset.j = ''; $$('.tbpk .on').forEach(b => b.classList.remove('on'));
    $('#zbtn').innerHTML = `<button class="btn block grow ghost" onclick="ZTBai.retry()">✏️ Viết lại <span class="kbd">Cách</span></button><button class="btn block grow primary" onclick="ZTBai.check()">${i + 1 < items.length ? 'Đoạn tiếp theo' : 'Xong'} <span class="kbd">Enter</span></button>`;
    if (i + 1 >= items.length) $('#zbtn .primary').onclick = () => go('ztset/' + s.id);
  };
  ZTBai.retry = () => { shown = false; $('#zfb').innerHTML = ''; const a = $('#zans'); a.style.display = ''; a.focus(); $('#zbtn').innerHTML = `<button class="btn primary block grow" onclick="ZTBai.check()">Xem đáp án <span class="kbd">Enter</span></button>`; };
  const key = e => {
    if (Modal.isOpen() || !$('#zans')) return;
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (shown && i + 1 >= items.length) return go('ztset/' + s.id); ZTBai.check(); }
  };
  document.addEventListener('keydown', key); cleanup = () => { ZTBai.keep(true); document.removeEventListener('keydown', key); };
  draw();
}
function ZTPlay(src) {
  let items, title, back = 'ztrans', sid = src;
  if (src === 'star') { items = zStarList(); title = '⭐ Câu đánh dấu'; }
  else if (src && src.startsWith('mail:')) { const m = ZH_MAIL()[+src.slice(5)]; if (!m) return go('zmail'); items = m.s.map((p, i) => ({ n: i + 1, ko: p[0], vi: p[1], set: 'mail' + m.id })); title = m.t; back = 'zmail/' + src.slice(5); }
  else { const s = (ST.trans && ST.trans.sets || {})[src]; if (!s) return go('ztrans'); items = s.items.map(it => ({ ...it, set: s.id })); title = s.title; back = 'ztset/' + src; }
  if (!items.length) return go(back);
  let i = 0, shown = false;
  const vz = () => ztDir === 'vz';
  const draw = () => {
    const it = items[i]; const k = it.set + ':' + it.n; const on = zOn(k);
    app().innerHTML = `${topBar(esc(title), back, `<div class="seg"><button class="${vz() ? 'on' : ''}" onclick="ztDir='vz';ZTPlay.r()">Việt→${LC.ab}</button><button class="${vz() ? '' : 'on'}" onclick="ztDir='zv';ZTPlay.r()">${LC.ab}→Việt</button></div>`)}
      <div class="card qbox">
        <div class="row" style="justify-content:space-between"><span class="small muted">${vz() ? 'Dịch sang ' + LC.name : 'Dịch sang tiếng Việt'} · ${i + 1}/${items.length}</span><button class="star ${on ? 'on' : ''}" onclick="ztStar('${it.set}',${it.n},this)" title="Đánh dấu ôn lại">${on ? '★' : '☆'}</button></div>
        <div class="qprompt s ${vz() ? '' : 'zhw'}" style="text-align:left;white-space:pre-line">${vz() ? esc(it.vi) : ZX.lookMulti(it.ko)} ${vz() ? '' : `<button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(it.ko)}">🔊</button>`}</div>
        <textarea class="inp" id="zans" rows="${it.ko.length > 60 ? 5 : 2}" style="margin-top:12px;font-size:18px" placeholder="${vz() ? (LANG === 'en' ? 'Gõ bản dịch tiếng Anh…' : 'Gõ bản dịch tiếng Trung (chữ Hán)…') : 'Gõ bản dịch tiếng Việt…'} (Enter để xem đáp án, Shift+Enter xuống dòng)"></textarea>
        <div id="zfb"></div>
        <div id="zbtn" class="row" style="margin-top:10px"><button class="btn primary block grow" onclick="ZTPlay.check()">Xem đáp án <span class="kbd">Enter</span></button></div>
      </div>`;
    shown = false; setTimeout(() => $('#zans') && $('#zans').focus(), 50);
    qnav(i, d => { if (d > 0) return ZTPlay.next(); if (items[i].score < 60) requeue(items, i); if (i) { i--; draw(); } });
  };
  ZTPlay.r = draw;
  ZTPlay.check = () => {
    if (shown) return ZTPlay.next();
    const it = items[i]; const mine = $('#zans').value.trim(); const ans = vz() ? it.ko : it.vi;
    const p = Math.round(ZX.sim(mine, ans) * 100); shown = true; if (it.score === undefined) it.score = p;
    $('#zans').readOnly = true; if (vz()) TTS.speak(it.ko);
    $('#zfb').innerHTML = `<div class="small muted" style="margin-top:12px">Đáp án ${mine ? `· giống <b style="color:${p >= 85 ? 'var(--green)' : p >= 60 ? '#c08a2b' : 'var(--red)'}">${p}%</b>` : ''}</div>
      <div class="ex-ans ${vz() ? 'zhw' : ''}" style="font-size:18px;font-weight:600;margin:4px 0;white-space:pre-line">${vz() ? ZX.lookMulti(it.ko) : esc(it.vi)} <button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(it.ko)}">🔊</button></div>
      ${mine && vz() ? `<div class="small muted" style="margin-top:6px">So sánh câu của chị:</div><div class="diff zhw" style="font-size:17px">${diffHtml(mine, it.ko)}</div>` : ''}`;
    $('#zbtn').innerHTML = `<button class="btn block grow ghost" onclick="ZTPlay.retry()">✏️ Viết lại <span class="kbd">Cách</span></button><button class="btn block grow primary" onclick="ZTPlay.next()">${i + 1 < items.length || p < 60 ? 'Câu tiếp theo' : 'Xem kết quả'} <span class="kbd">Enter</span></button>`;
    $('#zans').readOnly = true;
  };
  ZTPlay.retry = () => { shown = false; $('#zfb').innerHTML = ''; const a = $('#zans'); a.readOnly = false; a.value = ''; a.focus(); $('#zbtn').innerHTML = `<button class="btn primary block grow" onclick="ZTPlay.check()">Xem đáp án <span class="kbd">Enter</span></button>`; };
  ZTPlay.next = () => {
    if (items[i].score < 60) requeue(items, i);
    if (i + 1 < items.length) { i++; draw(); return; }
    const total = items.filter(x => !x.again).length;
    const done = items.filter(x => !x.again && x.score != null).map(x => x.score); const avg = done.length ? Math.round(done.reduce((a, b) => a + b, 0) / done.length) : 0;
    if (src !== 'star' && !src.startsWith('mail:') && !items.redo) { ST.tstat = ST.tstat || {}; const o = ST.tstat[src] || { best: 0 }; ST.tstat[src] = { best: Math.max(o.best || 0, avg), last: avg, t: Date.now(), u: Date.now() }; save(); }
    app().innerHTML = `${topBar(esc(title), back)}<div class="card done-box"><div class="big">📝</div><h2>Giống trung bình ${avg}%</h2><p class="muted">${done.length}/${total} ${total > 1 ? 'câu' : 'bài'} đã làm</p>
      <div class="row" style="justify-content:center"><button class="btn primary" onclick="route()">Làm lại</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`;
    redoBar(items, () => { i = 0; draw(); });
  };
  const key = e => {
    if (Modal.isOpen() || !$('#zans')) return;
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ZTPlay.check(); }
  };
  document.addEventListener('keydown', key); cleanup = () => document.removeEventListener('keydown', key);
  draw();
}
// Nhập bài dịch: txt (dán), csv, xlsx. Câu: mỗi dòng "中文 | Việt" (hoặc Tab), hoặc dòng Trung rồi dòng Việt.
// Đoạn văn / hội thoại: các bài cách nhau bằng một dòng trống; trong bài, dòng có chữ Hán là tiếng Trung, còn lại là tiếng Việt.
const ZTImport = {
  open(kind) {
    this.kind = kind || 'cau';
    const tags = [...new Set(zSets().map(s => s.tag).filter(Boolean))];
    Modal.open(`<h3>Thêm bài luyện dịch</h3>
      <div class="seg" style="margin-bottom:10px">${Object.entries(ZT_KIND).map(([k, v]) => `<button class="${k === this.kind ? 'on' : ''}" onclick="ZTImport.kind='${k}';$$('#ztk button').forEach(b=>b.classList.toggle('on',b.dataset.k==='${k}'));ZTImport.help()" data-k="${k}">${v[1]}</button>`).join('')}</div>
      <div class="field"><label>Tên bài</label><input class="inp" id="zt_t" placeholder="VD: Hợp đồng thương mại – bài 1"></div>
      <div class="field"><label>${LANG === 'en' ? 'Chủ đề' : 'Chủ đề / chuyên ngành'}</label><input class="inp" id="zt_g" list="zt_tags" placeholder="${LANG === 'en' ? 'VD: Công việc' : 'VD: Kinh tế – Thương mại'}"><datalist id="zt_tags">${tags.map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>
      <div class="field"><label class="btn sm ghost">📄 Chọn file txt, Excel, CSV<input type="file" accept=".txt,.csv,.xlsx,.json,text/plain,text/csv,application/json" hidden onchange="ZTImport.file(this.files[0])"></label></div>
      <div class="field"><label>Nội dung</label><textarea class="inp" id="zt_x" rows="9"></textarea><div id="zt_help" class="small muted" style="margin-top:4px"></div></div>
      <div id="zt_prev" class="small"></div>
      <div class="row"><button class="btn primary block grow" onclick="ZTImport.save()">Lưu</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>`);
    $('.modal .seg') && ($('.modal .seg').id = 'ztk');
    this.help(); $('#zt_x').addEventListener('input', () => this.preview());
  },
  help() {
    const h = $('#zt_help'); if (!h) return;
    h.innerHTML = this.kind === 'cau' ? `Mỗi dòng một câu: <b>câu ${LC.name} | bản dịch tiếng Việt</b> (hoặc cách bằng Tab). Cũng có thể dòng ${LC.name} rồi dòng tiếng Việt ngay dưới.`
      : this.kind === 'bai' ? `Mỗi đoạn cách nhau bằng <b>một dòng trống</b>. Trong mỗi đoạn: dòng ${LC.name} trước, dòng tiếng Việt sau. Gợi ý từ vựng (không bắt buộc): dòng <b># cụm tiếng Việt = ${LANG === 'en' ? 'English' : '中文'}</b>. Hoặc chọn file .json Claude đóng sẵn.`
      : 'Mỗi ' + (this.kind === 'doan' ? 'đoạn văn' : 'đoạn hội thoại') + ' cách nhau bằng <b>một dòng trống</b>. Trong mỗi phần: các dòng ' + LC.name + ' trước, các dòng tiếng Việt sau.' + (this.kind === 'hoithoai' ? ' Dòng hội thoại viết "A：…".' : '');
    this.preview();
  },
  async file(f) {
    if (!f) return; const ext = (f.name.match(/\.(\w+)$/) || [, ''])[1].toLowerCase();
    if (ext === 'json') return this.json(f);
    let rows = null;
    if (ext === 'xlsx') rows = (await XLSX.read(await f.arrayBuffer())).flatMap(sh => sh.rows);
    else if (ext === 'csv') { const t = (await f.text()).replace(/^\ufeff/, ''); const sep = (t.split('\n')[0].match(/\t/g) || []).length ? '\t' : (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ','; rows = t.split(/\r?\n/).map(l => l.split(sep).map(c => c.replace(/^"|"$/g, ''))); }
    if (rows) $('#zt_x').value = rows.filter(r => r.some(c => String(c ?? '').trim())).map(r => r.map(c => String(c ?? '').replace(/\s*\n\s*/g, ' ')).filter(Boolean).slice(0, 2).join(' | ')).join('\n');
    else $('#zt_x').value = (await f.text()).replace(/^\ufeff/, '');
    if (!$('#zt_t').value) $('#zt_t').value = f.name.replace(/\.\w+$/, '');
    this.preview();
  },
  // File bài dịch Claude đóng sẵn: {type:'tuvung-zh-bai', sets:[{id,title,tag,src,items:[{n,ko,vi,h:[[cụm Việt, 中文]]}]}]}
  async json(f) {
    let d; try { d = JSON.parse((await f.text()).replace(/^\ufeff/, '')); } catch (e) { return toast('File JSON không đọc được'); }
    if (!d || d.type !== 'tuvung-' + LANG + '-bai' || !Array.isArray(d.sets)) return toast('File này không phải bài dịch ' + LC.name);
    ST.trans = ST.trans || { sets: {} }; let n = 0, m = 0;
    for (const x of d.sets) {
      if (!x.id || !x.items || !x.items.length) continue; const old = ST.trans.sets[x.id];
      ST.trans.sets[x.id] = { ...x, kind: 'bai', created: old && !old.del ? old.created : Date.now() + n, u: Date.now() }; n++; m += x.items.length;
    }
    save(); Modal.close(); toast(`Đã thêm ${n} bài (${m} đoạn)`); go('ztrans');
  },
  parse(text, kind) {
    const han = s => ZX.tgt(s);
    text = String(text).replace(/\r/g, '');
    if (kind === 'cau') {
      const out = []; const L = text.split('\n').map(l => l.trim()).filter(Boolean);
      for (let j = 0; j < L.length; j++) {
        const l = L[j]; const m = l.split(/\t|\s*\|\s*/);
        if (m.length >= 2 && han(m[0]) && !han(m[1])) { out.push({ ko: m[0].trim(), vi: m.slice(1).join(' ').trim() }); continue; }
        if (m.length >= 2 && !han(m[0]) && han(m[1])) { out.push({ ko: m[1].trim(), vi: m[0].trim() }); continue; }
        if (han(l) && L[j + 1] && !han(L[j + 1])) { out.push({ ko: l, vi: L[j + 1] }); j++; continue; }
        if (!han(l) && L[j + 1] && han(L[j + 1])) { out.push({ ko: L[j + 1], vi: l }); j++; continue; }
        if (LANG === 'en') { const e = KParser.splitExample(l); if (e && e.ko && e.vi) out.push({ ko: e.ko, vi: e.vi }); continue; }
        const s = l.match(/^(.*[\u3400-\u9fff][。！？!?”）)]*)\s*[-–—:]?\s*([^\u3400-\u9fff]+)$/); if (s) out.push({ ko: s[1].trim(), vi: s[2].trim() });
      }
      return out.filter(x => x.ko).map((x, k) => ({ n: k + 1, ...x }));
    }
    const hint = l => /^#/.test(l) && /=/.test(l);
    return text.split(/\n\s*\n/).map(b => b.split('\n').map(l => l.trim()).filter(Boolean)).filter(b => b.length)
      .map(b => { const H = b.filter(hint).map(l => l.replace(/^#\s*/, '').split(/\s*=\s*/)).filter(p => p[0] && p[1]); b = b.filter(l => !hint(l));
        return { ko: b.filter(han).join('\n'), vi: b.filter(l => !han(l)).join('\n'), ...(H.length ? { h: H } : {}) }; }).filter(x => x.ko).map((x, k) => ({ n: k + 1, ...x }));
  },
  preview() {
    const p = $('#zt_prev'); if (!p) return; const it = this.parse($('#zt_x').value, this.kind);
    p.innerHTML = it.length ? `Đọc được <b>${it.length}</b> ${this.kind === 'cau' ? 'câu' : 'phần'}${it.some(x => !x.vi) ? ` · <span style="color:#c35f5f">${it.filter(x => !x.vi).length} phần thiếu bản dịch</span>` : ''}. Ví dụ: <span class="zhw">${esc(it[0].ko.slice(0, 40))}</span> — ${esc(it[0].vi.slice(0, 50))}` : '';
  },
  save() {
    const items = this.parse($('#zt_x').value, this.kind); if (!items.length) return toast('Chưa đọc được câu nào, chị xem lại định dạng nhé');
    ST.trans = ST.trans || { sets: {} };
    const id = ZX.newId('zt');
    ST.trans.sets[id] = { id, kind: this.kind, title: $('#zt_t').value.trim() || ZT_KIND[this.kind][1], tag: $('#zt_g').value.trim(), items, created: Date.now(), u: Date.now() };
    save(); Modal.close(); go('ztset/' + id);
  },
  edit(id) {
    const s = ST.trans.sets[id];
    Modal.open(`<h3>${esc(s.title)}</h3><div class="field"><label>Tên bài</label><input class="inp" id="zt_t" value="${esc(s.title)}"></div><div class="field"><label>Chủ đề</label><input class="inp" id="zt_g" value="${esc(s.tag || '')}"></div>
      <div class="row"><button class="btn primary block grow" onclick="ZTImport.rename('${id}')">Lưu</button><button class="btn ghost block grow" style="color:#c35f5f" onclick="ZTImport.del('${id}')">🗑 Xoá bài</button></div>`);
  },
  rename(id) { const s = ST.trans.sets[id]; s.title = $('#zt_t').value.trim() || s.title; s.tag = $('#zt_g').value.trim(); s.u = Date.now(); save(); Modal.close(); route(); },
  del(id) { if (!confirm('Xoá bài luyện dịch này?')) return; Object.assign(ST.trans.sets[id], { del: true, u: Date.now() }); save(); Modal.close(); go('ztrans'); }
};

/* ---------- Viết email công việc ---------- */
const ZH_MAIL = () => (LANG === 'en' ? self.EN_WRITE : self.ZH_EMAIL) || [];
function ZMail(i) {
  if (LANG === 'en') return EWrite(i);
  const L = ZH_MAIL();
  if (i == null || i === '') {
    app().innerHTML = `${topBar('Luyện viết')}<div class="${zkGrid('viet')}">${zkCard('viet', ZCART.mail, 'Viết email', L.length + ' chủ đề', 'zmail/list', '#2d4560')}</div>`;
    return;
  }
  if (i === 'list') {
    app().innerHTML = `${topBar('Viết email công việc', 'zmail')}
      <div class="zn-grid">${L.map((m, k) => `<button class="zn zn-viet" onclick="go('zmail/${k}')"><span class="zn-no">Bài ${k + 1}</span><b>${esc(m.t)}</b><small>${esc(m.g)}</small></button>`).join('')}</div>`;
    return;
  }
  const m = L[+i]; if (!m) return go('zmail');
  app().innerHTML = `${topBar(esc(m.t), 'zmail/list', ZX.pyBtn())}
    <div class="card"><div class="eyebrow">Tình huống</div><p style="margin:6px 0 0">${esc(m.sit)}</p></div>
    <div class="card"><div class="row" style="justify-content:space-between"><div class="eyebrow">Email mẫu</div><button class="btn sm" data-t="🔊 Nghe" onclick="ZX.play(ZMail.ss, this)">🔊 Nghe</button></div>
      <div class="mailbox zhw"><div class="small muted">主题：${ZX.look(m.subj)}</div>${m.s.map(p => `<p class="${p[2] ? 'mgap' : ''}">${ZX.look(p[0])}</p>`).join('')}</div>
      <details class="mt"><summary>Bản dịch tiếng Việt</summary><div class="small" style="line-height:1.7"><div class="muted">Tiêu đề: ${esc(m.subjVi)}</div>${m.s.map(p => `<p style="margin:4px 0">${esc(p[1])}</p>`).join('')}</div></details></div>
    <div class="card"><div class="eyebrow">Cụm từ hay dùng</div>${m.ph.map(p => `<div class="ztrow"><div class="grow"><b class="zhw">${ZX.look(p[0])}</b><div class="small muted">${esc(p[1])}</div></div></div>`).join('')}</div>
    <div class="row" style="gap:10px;margin-top:4px"><button class="btn primary block grow" onclick="ztDir='vz';go('ztplay/mail:${i}')">✏️ Luyện dịch email Việt → Trung</button></div>`;
  ZMail.ss = [m.subj, ...m.s.map(p => p[0])];
  cleanup = () => ZX.stop();
}

/* ---------- Đề thi nói HSK (nghị luận) ---------- */
const ZH_SPK = () => (LANG === 'en' ? self.EN_SPEAK : self.ZH_SPEAK) || [];
function ZSpeak(i) {
  if (LANG === 'en') return ESpeak(i);
  const L = ZH_SPK();
  if (i == null || i === '') {
    app().innerHTML = `${topBar('Đề thi nói HSK')}
      <div class="zn-grid">${L.map((m, k) => `<button class="zn zn-noi" onclick="go('zspeak/${k}')"><span class="zn-no">Đề ${k + 1}</span><b class="zhw">${esc(m.q)}</b><small>${esc(m.g)}</small>${ZRec.has(k) ? '<u>đã ghi âm</u>' : ''}</button>`).join('')}</div>`;
    ZRec.scan().then(ch => ch && route());
    return;
  }
  const m = L[+i]; if (!m) return go('zspeak');
  app().innerHTML = `${topBar('Đề ' + (+i + 1), 'zspeak', ZX.pyBtn())}
    <div class="card"><div class="eyebrow">Đề bài</div><div class="zhw" style="font-size:20px;font-weight:700;margin:6px 0">${ZX.look(m.q)} <button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(m.q)}">🔊</button></div><div class="small muted">${esc(m.qv)}</div></div>
    <div class="card" id="zsp"><div class="eyebrow">Luyện nói</div>
      <div class="row wrap" style="gap:8px;margin-top:8px;align-items:center">
        <label class="small">Chuẩn bị <select class="inp" id="zs_p" style="width:auto">${[1, 2, 3, 5].map(x => `<option value="${x}" ${x === (ST.settings.spPrep || 2) ? 'selected' : ''}>${x} phút</option>`).join('')}</select></label>
        <label class="small">Nói <select class="inp" id="zs_s" style="width:auto">${[1, 2, 3, 4].map(x => `<option value="${x}" ${x === (ST.settings.spTalk || 3) ? 'selected' : ''}>${x} phút</option>`).join('')}</select></label>
      </div>
      <div class="zclock" id="zs_c">--:--</div><div class="center small muted" id="zs_st">Bấm Bắt đầu để chuẩn bị. Hết giờ chuẩn bị app tự ghi âm phần nói.</div>
      <div class="row" style="gap:8px;margin-top:10px;justify-content:center"><button class="btn primary" id="zs_go" onclick="ZSp.start()">▶ Bắt đầu</button><button class="btn" onclick="ZSp.talkNow()">🎙️ Nói ngay</button><button class="btn ghost" onclick="ZSp.stop()">⏹ Dừng</button></div>
      <div id="zs_rec" style="margin-top:10px"></div></div>
    <div class="card"><div class="eyebrow">Dàn ý</div><ol class="zout">${m.o.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
    <div class="card"><div class="row" style="justify-content:space-between"><div class="eyebrow">Bài nói mẫu</div><button class="btn sm" data-t="🔊 Nghe" onclick="ZX.play(ZSpeak.ss, this)">🔊 Nghe</button></div>
      <div class="zhw" style="line-height:2.1;font-size:18px">${m.s.map(p => ZX.look(p[0])).join('')}</div>
      <details class="mt"><summary>Bản dịch tiếng Việt</summary><div class="small" style="line-height:1.7">${m.s.map(p => esc(p[1])).join(' ')}</div></details></div>
    <div class="card"><div class="eyebrow">Cụm từ hay dùng</div>${m.ph.map(p => `<div class="ztrow"><div class="grow"><b class="zhw">${ZX.look(p[0])}</b><div class="small muted">${esc(p[1])}</div></div></div>`).join('')}</div>`;
  ZSpeak.ss = m.s.map(p => p[0]);
  ZSp.init(+i);
  cleanup = () => { ZX.stop(); ZSp.stop(true); };
}
// Ghi âm: lưu bản ghi gần nhất của mỗi đề trong IndexedDB của máy này (không đồng bộ)
const ZRec = {
  keys: new Set(), _scanned: false,
  P: LANG + '-rec-',
  async scan() { if (this._scanned) return false; this._scanned = true; let ch = false; for (let k = 0; k < ZH_SPK().length; k++) { try { if (await IDB.get(this.P + k)) { this.keys.add(k); ch = true; } } catch (e) { } } return ch; },
  has(k) { return this.keys.has(k); },
  async get(k) { try { return await IDB.get(this.P + k); } catch (e) { return null; } },
  async put(k, v) { try { await IDB.set(this.P + k, v); this.keys.add(k); } catch (e) { console.warn(e); } },
};
const ZSp = {
  i: 0, timer: null, rec: null, chunks: [],
  async init(i) { this.i = i; this.stop(true); this.showRec(); },
  async showRec() {
    const box = $('#zs_rec'); if (!box) return; const r = await ZRec.get(this.i);
    box.innerHTML = r && r.blob ? `<div class="small muted">Bản ghi gần nhất (${new Date(r.t).toLocaleString('vi-VN')}, ${Math.round(r.sec)} giây):</div><audio controls src="${URL.createObjectURL(r.blob)}" style="width:100%;margin-top:4px"></audio>` : '';
  },
  tick(sec, label, done) {
    clearInterval(this.timer); let left = sec; const c = $('#zs_c'), st = $('#zs_st');
    const show = () => { if (c) c.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); };
    if (st) st.textContent = label; show();
    this.timer = setInterval(() => { left--; show(); if (left <= 0) { clearInterval(this.timer); this.timer = null; done(); } }, 1000);
  },
  start() {
    ST.settings.spPrep = +$('#zs_p').value; ST.settings.spTalk = +$('#zs_s').value; save();
    if (!ST.settings.spPrep) return this.talkNow();
    $('#zsp').classList.add('prep');
    this.tick(ST.settings.spPrep * 60, '⏳ Đang chuẩn bị… (bấm "Nói ngay" nếu đã sẵn sàng)', () => this.talkNow());
  },
  async talkNow() {
    clearInterval(this.timer); const box = $('#zsp'); if (!box) return;
    box.classList.remove('prep'); box.classList.add('talk');
    ST.settings.spTalk = +$('#zs_s').value;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = []; this.t0 = Date.now();
      const mr = this.rec = new MediaRecorder(stream);
      mr.ondataavailable = e => e.data.size && this.chunks.push(e.data);
      mr.onstop = async () => { stream.getTracks().forEach(t => t.stop()); if (this.discard || !this.chunks.length) return; const blob = new Blob(this.chunks, { type: mr.mimeType || 'audio/webm' }); await ZRec.put(this.i, { blob, t: Date.now(), sec: (Date.now() - this.t0) / 1000 }); this.showRec(); };
      this.discard = false; mr.start();
      this.tick(ST.settings.spTalk * 60, '🎙️ Đang ghi âm phần nói… bấm Dừng khi nói xong', () => this.stop());
    } catch (e) {
      console.warn(e); this.tick(ST.settings.spTalk * 60, '🗣️ Đang nói (không ghi âm được: chị cho phép dùng micro trong trình duyệt nhé)', () => this.stop());
    }
  },
  stop(silent) {
    clearInterval(this.timer); this.timer = null;
    if (this.rec && this.rec.state !== 'inactive') { this.discard = !!silent; this.rec.stop(); }
    this.rec = null;
    const box = $('#zsp'); if (box) box.classList.remove('prep', 'talk');
    if (!silent) { const st = $('#zs_st'); if (st) st.textContent = 'Đã dừng. Nghe lại bản ghi bên dưới, so với bài mẫu.'; }
  }
};

/* ===== Tiếng Anh: IELTS Writing (Task 1, Task 2) ===== */
// Biểu đồ đơn giản (SVG) cho Writing Task 1 Academic: {type:'bar'|'line'|'table'|'pie', title, unit, labels, series:[{name,data}]}
function ewChart(c) {
  if (!c) return '';
  const COL = ['#4a7fc1', '#e28b80', '#6bb39a', '#e0b04a', '#9b7ec9', '#7f8c8d'];
  if (c.type === 'table') return `<div class="small" style="font-weight:700;margin:4px 0">${esc(c.title)}</div><div style="overflow-x:auto"><table class="prev ewtab"><tr><th></th>${c.labels.map(l => `<th>${esc(l)}</th>`).join('')}</tr>${c.series.map(s => `<tr><th>${esc(s.name)}</th>${s.data.map(v => `<td>${esc(String(v))}</td>`).join('')}</tr>`).join('')}</table></div>${c.unit ? `<div class="small muted">${esc(c.unit)}</div>` : ''}`;
  if (c.type === 'pie') {
    return `<div class="small" style="font-weight:700;margin:4px 0">${esc(c.title)}</div><div class="row wrap" style="gap:14px;justify-content:center">${c.series.map(s => { let a0 = -Math.PI / 2; const tot = s.data.reduce((x, y) => x + y, 0);
      const arcs = s.data.map((v, k) => { const a1 = a0 + v / tot * 2 * Math.PI; const big = a1 - a0 > Math.PI ? 1 : 0; const p = `M60,60 L${60 + 55 * Math.cos(a0)},${60 + 55 * Math.sin(a0)} A55,55 0 ${big} 1 ${60 + 55 * Math.cos(a1)},${60 + 55 * Math.sin(a1)} Z`; const am = (a0 + a1) / 2; a0 = a1; return `<path d="${p}" fill="${COL[k % 6]}" stroke="#fff"/><text x="${60 + 36 * Math.cos(am)}" y="${64 + 36 * Math.sin(am)}" font-size="10" text-anchor="middle" fill="#fff">${v}%</text>`; }).join('');
      return `<div class="center"><svg viewBox="0 0 120 120" width="150">${arcs}</svg><div class="small">${esc(s.name)}</div></div>`; }).join('')}</div><div class="row wrap small" style="gap:10px;justify-content:center">${c.labels.map((l, k) => `<span><span style="display:inline-block;width:10px;height:10px;background:${COL[k % 6]};border-radius:2px"></span> ${esc(l)}</span>`).join('')}</div>`;
  }
  const W = 560, H = 260, L = 46, B = 34, T = 14, R = 10; const all = c.series.flatMap(s => s.data); const max = Math.max(...all) * 1.1 || 1;
  const step = Math.pow(10, Math.floor(Math.log10(max))); const top = Math.ceil(max / step) * step; const tick = top / 5;
  const x0 = L, w = W - L - R, h = H - T - B, n = c.labels.length;
  let g = '';
  for (let v = 0; v <= top + 1e-9; v += tick) { const y = T + h - v / top * h; g += `<line x1="${x0}" x2="${W - R}" y1="${y}" y2="${y}" stroke="#e6e1dc"/><text x="${x0 - 6}" y="${y + 4}" font-size="11" text-anchor="end" fill="#8a7f78">${+v.toFixed(2)}</text>`; }
  c.labels.forEach((l, k) => { g += `<text x="${x0 + (k + .5) * w / n}" y="${H - 12}" font-size="11" text-anchor="middle" fill="#5a504a">${esc(l)}</text>`; });
  if (c.type === 'line') c.series.forEach((s, j) => { const pts = s.data.map((v, k) => `${x0 + (k + .5) * w / n},${T + h - v / top * h}`); g += `<polyline points="${pts.join(' ')}" fill="none" stroke="${COL[j % 6]}" stroke-width="2.5"/>` + pts.map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="3.5" fill="${COL[j % 6]}"/>`).join(''); });
  else { const bw = w / n * 0.8 / c.series.length; c.series.forEach((s, j) => s.data.forEach((v, k) => { const x = x0 + k * w / n + w / n * 0.1 + j * bw; const y = T + h - v / top * h; g += `<rect x="${x}" y="${y}" width="${bw - 2}" height="${T + h - y}" fill="${COL[j % 6]}" rx="2"/>`; })); }
  return `<div class="small" style="font-weight:700;margin:4px 0">${esc(c.title)}</div><svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:620px;background:#fff;border-radius:10px">${g}</svg>
    <div class="row wrap small" style="gap:12px;justify-content:center">${c.series.map((s, j) => `<span><span style="display:inline-block;width:12px;height:12px;background:${COL[j % 6]};border-radius:3px"></span> ${esc(s.name)}</span>`).join('')}${c.unit ? `<span class="muted">(${esc(c.unit)})</span>` : ''}</div>`;
}
const EW_COUNT = t => (String(t).match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
function EWrite(i) {
  const L = ZH_MAIL();
  if (i == null || i === '') {
    const grp = t => L.map((m, k) => [m, k]).filter(([m]) => m.task === t);
    const card = ([m, k]) => { const d = (ST.wdraft || {})[m.id]; return `<button class="rsq" style="--dc:${DECK_COLORS[k % DECK_COLORS.length]}" onclick="go('zmail/${k}')">${d && d.x ? `<span class="due" style="background:#e4edf8;color:#2f5f9e">✍️ ${EW_COUNT(d.x)} từ</span>` : ''}<span class="rno">${m.task === 1 ? 'Task 1' : 'Task 2'} · Đề ${k + 1}</span><span class="rt">${esc(m.t)}</span><span class="rtag">${esc(m.g)}</span></button>`; };
    app().innerHTML = `${topBar('IELTS Writing')}

      <div class="cat-h"><h3>Task 2 – Nghị luận (250 từ, 40 phút)</h3><span class="small muted">${grp(2).length} đề</span></div><div class="sq-grid">${grp(2).map(card).join('')}</div>
      <div class="cat-h"><h3>Task 1 (150 từ, 20 phút)</h3><span class="small muted">${grp(1).length} đề</span></div><div class="sq-grid">${grp(1).map(card).join('')}</div>`;
    return;
  }
  const m = L[+i]; if (!m) return go('zmail');
  const d = (ST.wdraft || {})[m.id] || {}; const need = m.task === 1 ? 150 : 250; const mins = m.task === 1 ? 20 : 40;
  let paras = []; m.s.forEach((p, k) => { if (!k || p[2]) paras.push([]); paras[paras.length - 1].push(p); });
  app().innerHTML = `${topBar((m.task === 1 ? 'Task 1' : 'Task 2') + ' · Đề ' + (+i + 1), 'zmail')}
    <div class="card"><div class="eyebrow">Đề bài · ${esc(m.g)}</div><div style="font-size:17px;font-weight:600;line-height:1.6;margin:6px 0">${m.q.split('\n').map(l => ZX.look(l)).join('<br>')}</div>
      ${m.chart ? `<div style="margin:10px 0">${ewChart(m.chart)}</div>` : ''}
      <details class="mt"><summary>Dịch đề</summary><div class="small" style="line-height:1.7;white-space:pre-line">${esc(m.qv)}</div></details></div>
    <div class="card" id="zsp"><div class="row" style="justify-content:space-between;align-items:center"><div class="eyebrow">Bài của tôi</div><span class="small" id="ew_n"></span></div>
      <div class="row" style="gap:8px;margin:8px 0;align-items:center;justify-content:center"><span class="zclock" id="zs_c" style="font-size:28px;margin:0">${String(mins).padStart(2, '0')}:00</span><button class="btn sm primary" onclick="EW.start(${mins})">▶ Bấm giờ ${mins} phút</button><button class="btn sm ghost" onclick="EW.stop()">⏹</button></div>
      <textarea class="inp" id="ew_x" rows="12" style="font-size:16px;line-height:1.6" placeholder="Viết bài của chị ở đây… (tự lưu)" oninput="EW.input()">${esc(d.x || '')}</textarea>
      <div class="small muted" id="zs_st" style="margin-top:4px">Yêu cầu tối thiểu ${need} từ.</div></div>
    <div class="card"><div class="eyebrow">Dàn ý</div><ol class="zout">${m.o.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
    <div class="card"><div class="row" style="justify-content:space-between"><div class="eyebrow">Bài mẫu · ${EW_COUNT(m.s.map(p => p[0]).join(' '))} từ</div><button class="btn sm" data-t="🔊 Nghe" onclick="ZX.play(ZMail.ss, this)">🔊 Nghe</button></div>
      <div class="mailbox" style="line-height:1.8;font-size:16.5px">${paras.map(pp => `<p>${pp.map(p => ZX.look(p[0])).join(' ')}</p>`).join('')}</div>
      <details class="mt"><summary>Bản dịch tiếng Việt</summary><div class="small" style="line-height:1.7">${paras.map(pp => `<p style="margin:4px 0">${pp.map(p => esc(p[1])).join(' ')}</p>`).join('')}</div></details></div>
    <div class="card"><div class="eyebrow">Cụm từ hay dùng</div>${m.ph.map(p => `<div class="ztrow"><div class="grow"><b>${ZX.look(p[0])}</b><div class="small muted">${esc(p[1])}</div></div></div>`).join('')}</div>
    <div class="row" style="gap:10px;margin-top:4px"><button class="btn primary block grow" onclick="ztDir='vz';go('ztplay/mail:${i}')">✏️ Luyện dịch bài mẫu Việt → Anh</button></div>`;
  ZMail.ss = m.s.map(p => p[0]); EW.id = m.id; EW.need = need; EW.input(true);
  cleanup = () => { ZX.stop(); EW.stop(true); EW.flush(); };
}
const EW = {
  id: '', need: 250, timer: null, t: null,
  input(first) {
    const x = $('#ew_x'); if (!x) return; const n = EW_COUNT(x.value); const e = $('#ew_n');
    if (e) { e.textContent = n + ' từ'; e.style.color = n >= this.need ? 'var(--green)' : ''; e.style.fontWeight = n >= this.need ? '700' : ''; }
    if (first) return; clearTimeout(this.t); this.t = setTimeout(() => this.flush(), 800);
  },
  flush() {
    clearTimeout(this.t); const x = $('#ew_x'); if (!x || !this.id) return;
    ST.wdraft = ST.wdraft || {}; const o = ST.wdraft[this.id] || {}; if ((o.x || '') === x.value) return;
    ST.wdraft[this.id] = { x: x.value, n: EW_COUNT(x.value), u: Date.now() }; save();
  },
  start(m) {
    clearInterval(this.timer); let left = m * 60; const c = $('#zs_c'), st = $('#zs_st');
    const show = () => { if (c) c.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); };
    show(); if (st) st.textContent = '⏳ Đang tính giờ… viết xong bấm ⏹'; $('#ew_x').focus();
    this.timer = setInterval(() => { left--; show(); if (left <= 0) { this.stop(); const s = $('#zs_st'); if (s) s.textContent = '⏰ Hết giờ! Đếm số từ và so với bài mẫu nhé.'; } }, 1000);
  },
  stop(silent) { clearInterval(this.timer); this.timer = null; if (!silent) { const s = $('#zs_st'); if (s && !/Hết giờ/.test(s.textContent)) s.textContent = 'Đã dừng giờ.'; } }
};

/* ===== Tiếng Anh: IELTS Speaking (Part 1, 2, 3) ===== */
function ESpeak(i) {
  const L = ZH_SPK();
  const PN = { 1: 'Part 1 – Giới thiệu và phỏng vấn', 2: 'Part 2 – Nói theo thẻ đề (1 phút chuẩn bị, 2 phút nói)', 3: 'Part 3 – Thảo luận' };
  if (i == null || i === '') {
    app().innerHTML = `${topBar('IELTS Speaking')}

      ${[1, 2, 3].map(p => { const g = L.map((m, k) => [m, k]).filter(([m]) => m.part === p); return `<div class="cat-h"><h3>${PN[p]}</h3><span class="small muted">${g.length} đề</span></div>
      <div class="sq-grid">${g.map(([m, k]) => `<button class="rsq" style="--dc:${DECK_COLORS[(k + p) % DECK_COLORS.length]}" onclick="go('zspeak/${k}')"><span class="rno">Part ${p}${ZRec.has(k) ? ' · 🎙️' : ''}</span><span class="rt">${esc(m.t || m.q)}</span><span class="rtag">${esc(m.g)}</span></button>`).join('')}</div>`; }).join('')}`;
    ZRec.scan().then(ch => ch && route());
    return;
  }
  const m = L[+i]; if (!m) return go('zspeak');
  const p = m.part; const prep = p === 2 ? 1 : 0, talk = p === 2 ? 2 : p === 1 ? 2 : 4;
  const sel = (id, opts, v) => `<select class="inp" id="${id}" style="width:auto">${opts.map(x => `<option value="${x}" ${x === v ? 'selected' : ''}>${x} phút</option>`).join('')}</select>`;
  const qa = (m.qs || []).map((q, k) => `<div class="ztrow" style="display:block"><div class="row" style="gap:6px;align-items:flex-start"><b class="grow">${k + 1}. ${ZX.look(q[0])}</b><button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(q[0])}">🔊</button></div>
      <details class="mt" style="margin-top:4px"><summary>Câu trả lời mẫu</summary><div style="line-height:1.7;margin-top:4px">${ZX.look(q[1])} <button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(q[1])}">🔊</button></div><div class="small muted" style="margin-top:4px">${esc(q[2] || '')}</div></details></div>`).join('');
  app().innerHTML = `${topBar('Part ' + p + ' · ' + esc(m.t || m.q), 'zspeak')}
    <div class="card"><div class="eyebrow">${p === 2 ? 'Thẻ đề (cue card)' : 'Chủ đề'} · ${esc(m.g)}</div>
      ${p === 2 ? `<div style="font-size:18px;font-weight:700;margin:6px 0">${ZX.look(m.q)} <button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(m.q)}">🔊</button></div><div class="small" style="margin-bottom:4px">You should say:</div><ul class="zout" style="margin-top:0">${m.o.map(x => `<li>${ZX.look(x)}</li>`).join('')}</ul>` : `<div style="font-size:18px;font-weight:700;margin:6px 0">${esc(m.q)}</div>`}
      <div class="small muted">${esc(m.qv)}</div></div>
    <div class="card" id="zsp"><div class="eyebrow">Luyện nói</div>
      <div class="row wrap" style="gap:8px;margin-top:8px;align-items:center"><label class="small">Chuẩn bị ${sel('zs_p', [0, 1, 2], prep)}</label><label class="small">Nói ${sel('zs_s', [1, 2, 3, 4, 5], talk)}</label></div>
      <div class="zclock" id="zs_c">--:--</div><div class="center small muted" id="zs_st">${p === 2 ? 'Bấm Bắt đầu: 1 phút chuẩn bị, hết giờ app tự ghi âm phần nói.' : 'Bấm Bắt đầu rồi lần lượt trả lời các câu hỏi bên dưới; app ghi âm để chị nghe lại.'}</div>
      <div class="row" style="gap:8px;margin-top:10px;justify-content:center"><button class="btn primary" id="zs_go" onclick="ZSp.start()">▶ Bắt đầu</button>${p === 2 ? '<button class="btn" onclick="ZSp.talkNow()">🎙️ Nói ngay</button>' : ''}<button class="btn ghost" onclick="ZSp.stop()">⏹ Dừng</button></div>
      <div id="zs_rec" style="margin-top:10px"></div></div>
    ${qa ? `<div class="card"><div class="eyebrow">Câu hỏi</div>${qa}</div>` : ''}
    ${m.s && m.s.length ? `<div class="card"><div class="row" style="justify-content:space-between"><div class="eyebrow">Bài nói mẫu</div><button class="btn sm" data-t="🔊 Nghe" onclick="ZX.play(ZSpeak.ss, this)">🔊 Nghe</button></div>
      <div style="line-height:1.8;font-size:16.5px">${m.s.map(x => ZX.look(x[0])).join(' ')}</div>
      <details class="mt"><summary>Bản dịch tiếng Việt</summary><div class="small" style="line-height:1.7">${m.s.map(x => esc(x[1])).join(' ')}</div></details></div>` : ''}
    <div class="card"><div class="eyebrow">Cụm từ hay dùng</div>${m.ph.map(x => `<div class="ztrow"><div class="grow"><b>${ZX.look(x[0])}</b><div class="small muted">${esc(x[1])}</div></div></div>`).join('')}</div>`;
  ZSpeak.ss = m.s && m.s.length ? m.s.map(x => x[0]) : (m.qs || []).map(q => q[1]);
  ZSp.init(+i);
  cleanup = () => { ZX.stop(); ZSp.stop(true); };
}
