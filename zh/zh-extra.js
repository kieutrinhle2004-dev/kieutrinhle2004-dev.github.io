/* ===== Bản tiếng Trung – đợt 2: Luyện đọc, Luyện dịch, Viết email, Đề thi nói =====
   Bài đọc lưu ở ST.readings, bộ dịch ở ST.trans.sets, dấu sao ST.tstar, điểm ST.tstat
   (cùng tên trường với bản tiếng Hàn nhưng nằm trong dữ liệu riêng của tiếng Trung, đồng bộ với tiền tố zh~). */
'use strict';
const ZX = {
  // Tách câu tiếng Trung (giữ dấu câu và ngoặc đóng)
  sents(text) { return (String(text).match(/[^。！？!?…；;\n]+[。！？!?…；;]*[”’」』）)]*|[。！？!?…]+/g) || []).map(s => s.trim()).filter(s => s && /[^\s。！？!?…；;”’」』）)]/.test(s)); },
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
  look(text) { return `<span data-lk="${esc(text)}" data-lv="">${ZH.lookHtml(text)}</span>`; },
  lookMulti(text) { return String(text).split('\n').map(l => this.look(l)).join('<br>'); },
  // Đọc lần lượt nhiều câu
  playing: null,
  play(list, btn, mark) {
    if (this.playing) { this.stop(); return; }
    let i = 0; const tok = this.playing = {}; if (btn) btn.textContent = '⏹ Dừng';
    const next = () => {
      if (this.playing !== tok || i >= list.length) { if (this.playing === tok) this.stop(); return; }
      mark && mark(i);
      const u = new SpeechSynthesisUtterance(list[i]); u.lang = LC.tts; const v = TTS.pick(); if (v) try { u.voice = v; } catch (e) { }
      u.rate = ST.settings.rate; u.onend = u.onerror = () => { i++; next(); }; speechSynthesis.speak(u);
    };
    speechSynthesis.cancel(); next();
    this._btn = btn; this._mark = mark;
  },
  stop() { this.playing = null; speechSynthesis.cancel(); if (this._btn) this._btn.textContent = this._btn.dataset.t || '🔊 Nghe cả bài'; this._mark && this._mark(-1); },
  pyBtn() { return `<label class="pytog small"><input type="checkbox" ${ST.settings.showPy !== false ? 'checked' : ''} onchange="setPy(this.checked)"> Pinyin</label>`; },
  newId(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); },
};

/* ---------- Luyện đọc ---------- */
function zReads() { return Object.values(ST.readings || {}).filter(r => !r.del).sort((a, b) => (a.created || 0) - (b.created || 0)); }
function ZRead(id) {
  if (id) return ZReadArt(id);
  const rs = zReads(); const tags = {}; rs.forEach(r => (tags[r.tag || 'Bài đọc khác'] = tags[r.tag || 'Bài đọc khác'] || []).push(r));
  app().innerHTML = `${topBar('Luyện đọc', '', `<button class="iconbtn" onclick="ZReadEdit.open()" title="Thêm bài đọc">＋</button>`)}
    <div class="note small">Chị dán bài đọc (báo, tài liệu chuyên ngành…) hoặc lấy chữ từ file PDF/txt. Khi đọc: chạm vào từ để xem pinyin, Hán Việt, nghĩa và lưu từ; chạm vào câu để nghe và xem bản dịch.</div>
    ${Object.entries(tags).map(([t, list]) => `<div class="cat-h"><h3>${esc(t)}</h3><span class="small muted">${list.length} bài</span></div>
      <div class="sq-grid">${list.map((r, i) => `<button class="rsq" style="--dc:${DECK_COLORS[i % DECK_COLORS.length]}" onclick="go('zread/${r.id}')">
        ${(ST.rstat || {})[r.id] ? `<span class="due" style="background:#d9f0df;color:#3f8a55">✓ đã đọc</span>` : ''}
        <span class="rno">Bài ${i + 1}</span><span class="rt zhw">${esc(r.title)}</span><span class="rtag">${ZX.sents(r.text).length} câu</span></button>`).join('')}</div>`).join('')
      || `<div class="empty"><div class="big">📰</div>Chưa có bài đọc.<br><button class="btn primary" style="margin-top:12px" onclick="ZReadEdit.open()">＋ Thêm bài đọc</button></div>`}`;
}
function ZReadArt(id) {
  const r = (ST.readings || {})[id]; if (!r || r.del) return go('zread');
  const P = ZX.paras(r.text); const sents = P.flatMap(p => p.ss); let k = 0;
  const spk = [...new Set(P.map(p => p.sp).filter(Boolean))];
  app().innerHTML = `${topBar(esc(r.title), 'zread', `<button class="iconbtn" onclick="ZReadEdit.open('${id}')" title="Sửa bài">✎</button>`)}
    <div class="rtool"><button class="btn sm" id="zrplay" data-t="🔊 Nghe cả bài" onclick="ZX.play(ZReadArt.s, this, ZReadArt.mark)">🔊 Nghe cả bài</button>${ZX.pyBtn()}
      <button class="btn sm ghost" onclick="ZReadArt.toTrans('${id}')">💬 Luyện dịch bài này</button></div>
    <div class="card rart"><h2 class="zhw center" style="margin:4px 0 2px">${esc(r.title)}</h2>
      <div id="rbody" class="rbody zhbody look">${P.map(p => `<p class="${p.sp ? 'rdl sp' + (spk.indexOf(p.sp) % 2) : ''}">${p.sp ? `<span class="rsp">${esc(p.sp)}</span>` : ''}<span class="rln">${p.ss.map(s => { const i = k++; return `<span class="rsent" data-i="${i}" data-lk="${esc(s)}" data-lv="${esc((r.tv || [])[i] || '')}" onclick="ZReadArt.sent(${i})">${ZH.lookHtml(s)}</span><span class="rtr hid" id="rtr${i}" onclick="event.stopPropagation();this.classList.toggle('hid')"></span>`; }).join('')}</span></p>`).join('')}</div>
      <div class="small muted center" style="margin-top:10px">Chạm vào câu để nghe và xem bản dịch máy (che mờ, chạm để hiện) · chạm vào từ để tra</div></div>
    <div class="center" style="margin-top:12px"><button class="btn ${(ST.rstat || {})[id] ? 'ghost' : 'primary'}" onclick="ZReadArt.done('${id}')">${(ST.rstat || {})[id] ? '✓ Đã đọc xong' : '☐ Đánh dấu đã đọc'}</button></div>`;
  ZReadArt.s = sents;
  ZReadArt.mark = i => { $$('.rsent.play').forEach(x => x.classList.remove('play')); const el = $(`.rsent[data-i="${i}"]`); el && el.classList.add('play'); };
  ZReadArt.sent = async i => {
    TTS.speak(sents[i]); const box = $('#rtr' + i); if (!box) return;
    box.style.display = 'block';
    if (!box.textContent) { box.textContent = 'Đang dịch…'; const v = (r.tv || [])[i] || await trVi(sents[i]).catch(() => '(cần mạng để dịch)'); box.textContent = v; }
  };
  ZReadArt.done = rid => { ST.rstat = ST.rstat || {}; if (ST.rstat[rid]) delete ST.rstat[rid]; else ST.rstat[rid] = { best: 100, t: Date.now() }; ST.rstat[rid] && (ST.rstat[rid].u = Date.now()); save(); ZReadArt(rid); };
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
const ZReadEdit = {
  open(id) {
    const r = id ? ST.readings[id] : null; this.id = id;
    const tags = [...new Set(zReads().map(x => x.tag).filter(Boolean))];
    Modal.open(`<h3>${r ? 'Sửa bài đọc' : 'Thêm bài đọc'}</h3>
      <div class="field"><label>Tiêu đề</label><input class="inp" id="re_t" value="${esc(r ? r.title : '')}" placeholder="Ví dụ: 中国经济的新动能"></div>
      <div class="field"><label>Chủ đề / chuyên ngành</label><input class="inp" id="re_tag" list="re_tags" value="${esc(r ? r.tag || '' : '')}" placeholder="VD: Kinh tế – Thương mại"><datalist id="re_tags">${tags.map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>
      <div class="field"><label class="btn sm ghost">📄 Lấy chữ từ file PDF hoặc txt<input type="file" accept=".pdf,.txt,application/pdf,text/plain" hidden onchange="ReadPdf.pick(this.files[0])"></label> <span id="re_fn" class="small muted"></span><div id="re_pdf" class="card" hidden style="margin-top:8px"></div></div>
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
const ZT_KIND = { cau: ['💬', 'Dịch câu'], doan: ['📄', 'Dịch đoạn văn'], hoithoai: ['🗣️', 'Dịch hội thoại'] };
function zSets() { return Object.values((ST.trans && ST.trans.sets) || {}).filter(s => !s.del && s.items && s.items.length).sort((a, b) => (a.created || 0) - (b.created || 0)); }
function zStarList() { const S = ST.tstar || {}; const out = []; for (const s of zSets()) for (const it of s.items) if (S[s.id + ':' + it.n]) out.push({ ...it, set: s.id }); return out; }
function ZTrans() {
  const sets = zSets(); const st = zStarList();
  app().innerHTML = `${topBar('Luyện dịch', '', `<button class="iconbtn" onclick="ZTImport.open()" title="Thêm bài dịch">＋</button>`)}
    <div class="note small">Chị tải lên câu, đoạn văn hoặc hội thoại có bản dịch. Khi luyện: gõ bản dịch, <b>Enter</b> xem đáp án và % giống, <b>Enter</b> lần nữa sang câu tiếp, <b>⌘</b> hoặc nút Viết lại để gõ lại. Bấm ☆ để đánh dấu câu cần ôn.</div>
    ${st.length ? `<button class="newdeck" onclick="go('ztplay/star')"><span class="dname">⭐ Câu đánh dấu</span><span class="dsub">${st.length} câu cần ôn lại</span></button>` : ''}
    ${Object.entries(ZT_KIND).map(([k, [ic, nm]]) => { const list = sets.filter(s => (s.kind || 'cau') === k); return `<div class="cat-h"><h3>${ic} ${nm}</h3><span class="small muted">${list.length} bài</span><span class="grow"></span><button class="btn sm ghost" onclick="ZTImport.open('${k}')">＋ Thêm</button></div>
      ${list.length ? `<div class="sq-grid">${list.map((s, i) => { const t = (ST.tstat || {})[s.id]; return `<button class="rsq" style="--dc:${DECK_COLORS[i % DECK_COLORS.length]}" onclick="go('ztset/${s.id}')">${t ? `<span class="due" style="background:#d9f0df;color:#3f8a55">${t.best}%</span>` : ''}<span class="rno">${esc(s.tag || '')}</span><span class="rt">${esc(s.title)}</span><span class="rtag">${s.items.length} ${k === 'cau' ? 'câu' : 'đoạn'}</span></button>`; }).join('')}</div>` : `<div class="small muted" style="margin:0 2px 8px">Chưa có bài.</div>`}`; }).join('')}`;
}
function ZTSet(id) {
  const s = (ST.trans && ST.trans.sets || {})[id]; if (!s) return go('ztrans');
  const S = ST.tstar || {};
  app().innerHTML = `${topBar(esc(s.title), 'ztrans', `<button class="iconbtn" onclick="ZTImport.edit('${id}')" title="Sửa">⋯</button>`)}
    ${s.mt ? `<div class="note small">Đáp án tiếng Việt của bài này là bản dịch máy, chỉ để tham khảo.</div>` : ''}
    <div class="row wrap" style="gap:8px;margin-bottom:12px"><button class="btn primary grow" onclick="ztDir='vz';go('ztplay/${id}')">Việt → Trung</button><button class="btn primary grow" onclick="ztDir='zv';go('ztplay/${id}')">Trung → Việt</button></div>
    <div class="card">${s.items.map(it => `<div class="ztrow"><button class="star ${S[id + ':' + it.n] ? 'on' : ''}" onclick="ztStar('${id}',${it.n},this)">${S[id + ':' + it.n] ? '★' : '☆'}</button><div class="grow"><div class="zhw">${ZX.lookMulti(it.ko)}</div><div class="small muted" style="white-space:pre-line">${esc(it.vi)}</div></div></div>`).join('')}</div>`;
}
function ztStar(sid, n, el) {
  ST.tstar = ST.tstar || {}; const k = sid + ':' + n;
  if (ST.tstar[k]) delete ST.tstar[k]; else ST.tstar[k] = Date.now();
  save(); if (el) { el.classList.toggle('on', !!ST.tstar[k]); el.textContent = ST.tstar[k] ? '★' : '☆'; }
}
let ztDir = 'vz';
function ZTPlay(src) {
  let items, title, back = 'ztrans', sid = src;
  if (src === 'star') { items = zStarList(); title = '⭐ Câu đánh dấu'; }
  else if (src && src.startsWith('mail:')) { const m = ZH_MAIL()[+src.slice(5)]; if (!m) return go('zmail'); items = m.s.map((p, i) => ({ n: i + 1, ko: p[0], vi: p[1], set: 'mail' + m.id })); title = m.t; back = 'zmail/' + src.slice(5); }
  else { const s = (ST.trans && ST.trans.sets || {})[src]; if (!s) return go('ztrans'); items = s.items.map(it => ({ ...it, set: s.id })); title = s.title; back = 'ztset/' + src; }
  if (!items.length) return go(back);
  let i = 0, shown = false, scores = [];
  const vz = () => ztDir === 'vz';
  const draw = () => {
    const it = items[i]; const k = it.set + ':' + it.n; const on = (ST.tstar || {})[k];
    app().innerHTML = `${topBar(esc(title), back, `<div class="seg"><button class="${vz() ? 'on' : ''}" onclick="ztDir='vz';ZTPlay.r()">Việt→Trung</button><button class="${vz() ? '' : 'on'}" onclick="ztDir='zv';ZTPlay.r()">Trung→Việt</button></div>`)}
      <div class="card qbox">
        <div class="row" style="justify-content:space-between"><span class="small muted">${vz() ? 'Dịch sang tiếng Trung' : 'Dịch sang tiếng Việt'} · ${i + 1}/${items.length}</span><button class="star ${on ? 'on' : ''}" onclick="ztStar('${it.set}',${it.n},this)" title="Đánh dấu ôn lại">${on ? '★' : '☆'}</button></div>
        <div class="qprompt s ${vz() ? '' : 'zhw'}" style="text-align:left;white-space:pre-line">${vz() ? esc(it.vi) : ZX.lookMulti(it.ko)} ${vz() ? '' : `<button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(it.ko)}">🔊</button>`}</div>
        <textarea class="inp" id="zans" rows="${it.ko.length > 60 ? 5 : 2}" style="margin-top:12px;font-size:18px" placeholder="${vz() ? 'Gõ bản dịch tiếng Trung (chữ Hán)…' : 'Gõ bản dịch tiếng Việt…'} (Enter để xem đáp án, Shift+Enter xuống dòng)"></textarea>
        <div id="zfb"></div>
        <div id="zbtn" class="row" style="margin-top:10px"><button class="btn primary block grow" onclick="ZTPlay.check()">Xem đáp án <span class="kbd">Enter</span></button></div>
      </div>`;
    shown = false; setTimeout(() => $('#zans') && $('#zans').focus(), 50);
  };
  ZTPlay.r = draw;
  ZTPlay.check = () => {
    if (shown) return ZTPlay.next();
    const it = items[i]; const mine = $('#zans').value.trim(); const ans = vz() ? it.ko : it.vi;
    const p = Math.round(ZX.sim(mine, ans) * 100); shown = true; scores[i] = p;
    $('#zfb').innerHTML = `<div class="small muted" style="margin-top:12px">Đáp án ${mine ? `· giống <b style="color:${p >= 85 ? 'var(--green)' : p >= 60 ? '#c08a2b' : 'var(--red)'}">${p}%</b>` : ''}</div>
      <div class="ex-ans ${vz() ? 'zhw' : ''}" style="font-size:18px;font-weight:600;margin:4px 0;white-space:pre-line">${vz() ? ZX.lookMulti(it.ko) : esc(it.vi)} <button class="say" onclick="TTS.speak(this.dataset.t)" data-t="${esc(it.ko)}">🔊</button></div>
      ${mine && vz() ? `<div class="small muted" style="margin-top:6px">So sánh câu của chị:</div><div class="diff zhw" style="font-size:17px">${diffHtml(mine, it.ko)}</div>` : ''}`;
    $('#zbtn').innerHTML = `<button class="btn block grow ghost" onclick="ZTPlay.retry()">✏️ Viết lại <span class="kbd">⌘</span></button><button class="btn block grow primary" onclick="ZTPlay.next()">${i + 1 < items.length ? 'Câu tiếp theo' : 'Xem kết quả'} <span class="kbd">Enter</span></button>`;
    $('#zans').readOnly = true; if (vz()) TTS.speak(it.ko);
  };
  ZTPlay.retry = () => { shown = false; $('#zfb').innerHTML = ''; const a = $('#zans'); a.readOnly = false; a.value = ''; a.focus(); $('#zbtn').innerHTML = `<button class="btn primary block grow" onclick="ZTPlay.check()">Xem đáp án <span class="kbd">Enter</span></button>`; };
  ZTPlay.next = () => {
    if (i + 1 < items.length) { i++; draw(); return; }
    const done = scores.filter(x => x != null); const avg = done.length ? Math.round(done.reduce((a, b) => a + b, 0) / done.length) : 0;
    if (src !== 'star' && !src.startsWith('mail:')) { ST.tstat = ST.tstat || {}; const o = ST.tstat[src] || { best: 0 }; ST.tstat[src] = { best: Math.max(o.best || 0, avg), last: avg, t: Date.now(), u: Date.now() }; save(); }
    app().innerHTML = `${topBar(esc(title), back)}<div class="card done-box"><div class="big">📝</div><h2>Giống trung bình ${avg}%</h2><p class="muted">${done.length}/${items.length} ${items.length > 1 ? 'câu' : 'bài'} đã làm</p>
      <div class="row" style="justify-content:center"><button class="btn primary" onclick="route()">Làm lại</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`;
  };
  const key = e => {
    if (Modal.isOpen() || !$('#zans')) return;
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ZTPlay.check(); }
    else if (e.key === 'Meta' && shown) { e.preventDefault(); ZTPlay.retry(); }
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
      <div class="field"><label>Chủ đề / chuyên ngành</label><input class="inp" id="zt_g" list="zt_tags" placeholder="VD: Kinh tế – Thương mại"><datalist id="zt_tags">${tags.map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>
      <div class="field"><label class="btn sm ghost">📄 Chọn file txt, Excel, CSV<input type="file" accept=".txt,.csv,.xlsx,text/plain,text/csv" hidden onchange="ZTImport.file(this.files[0])"></label></div>
      <div class="field"><label>Nội dung</label><textarea class="inp" id="zt_x" rows="9"></textarea><div id="zt_help" class="small muted" style="margin-top:4px"></div></div>
      <div id="zt_prev" class="small"></div>
      <div class="row"><button class="btn primary block grow" onclick="ZTImport.save()">Lưu</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>`);
    $('.modal .seg') && ($('.modal .seg').id = 'ztk');
    this.help(); $('#zt_x').addEventListener('input', () => this.preview());
  },
  help() {
    const h = $('#zt_help'); if (!h) return;
    h.innerHTML = this.kind === 'cau' ? 'Mỗi dòng một câu: <b>câu tiếng Trung | bản dịch tiếng Việt</b> (hoặc cách bằng Tab). Cũng có thể dòng tiếng Trung rồi dòng tiếng Việt ngay dưới.'
      : 'Mỗi ' + (this.kind === 'doan' ? 'đoạn văn' : 'đoạn hội thoại') + ' cách nhau bằng <b>một dòng trống</b>. Trong mỗi phần: các dòng tiếng Trung trước, các dòng tiếng Việt sau.' + (this.kind === 'hoithoai' ? ' Dòng hội thoại viết "A：…".' : '');
    this.preview();
  },
  async file(f) {
    if (!f) return; const ext = (f.name.match(/\.(\w+)$/) || [, ''])[1].toLowerCase();
    let rows = null;
    if (ext === 'xlsx') rows = (await XLSX.read(await f.arrayBuffer())).flatMap(sh => sh.rows);
    else if (ext === 'csv') { const t = (await f.text()).replace(/^\ufeff/, ''); const sep = (t.split('\n')[0].match(/\t/g) || []).length ? '\t' : (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ','; rows = t.split(/\r?\n/).map(l => l.split(sep).map(c => c.replace(/^"|"$/g, ''))); }
    if (rows) $('#zt_x').value = rows.filter(r => r.some(c => String(c ?? '').trim())).map(r => r.map(c => String(c ?? '').replace(/\s*\n\s*/g, ' ')).filter(Boolean).slice(0, 2).join(' | ')).join('\n');
    else $('#zt_x').value = (await f.text()).replace(/^\ufeff/, '');
    if (!$('#zt_t').value) $('#zt_t').value = f.name.replace(/\.\w+$/, '');
    this.preview();
  },
  parse(text, kind) {
    const han = s => /[\u3400-\u9fff]/.test(s);
    text = String(text).replace(/\r/g, '');
    if (kind === 'cau') {
      const out = []; const L = text.split('\n').map(l => l.trim()).filter(Boolean);
      for (let j = 0; j < L.length; j++) {
        const l = L[j]; const m = l.split(/\t|\s*\|\s*/);
        if (m.length >= 2 && han(m[0]) && !han(m[1])) { out.push({ ko: m[0].trim(), vi: m.slice(1).join(' ').trim() }); continue; }
        if (m.length >= 2 && !han(m[0]) && han(m[1])) { out.push({ ko: m[1].trim(), vi: m[0].trim() }); continue; }
        if (han(l) && L[j + 1] && !han(L[j + 1])) { out.push({ ko: l, vi: L[j + 1] }); j++; continue; }
        if (!han(l) && L[j + 1] && han(L[j + 1])) { out.push({ ko: L[j + 1], vi: l }); j++; continue; }
        const s = l.match(/^(.*[\u3400-\u9fff][。！？!?”）)]*)\s*[-–—:]?\s*([^\u3400-\u9fff]+)$/); if (s) out.push({ ko: s[1].trim(), vi: s[2].trim() });
      }
      return out.filter(x => x.ko).map((x, k) => ({ n: k + 1, ...x }));
    }
    return text.split(/\n\s*\n/).map(b => b.split('\n').map(l => l.trim()).filter(Boolean)).filter(b => b.length)
      .map(b => ({ ko: b.filter(han).join('\n'), vi: b.filter(l => !han(l)).join('\n') })).filter(x => x.ko).map((x, k) => ({ n: k + 1, ...x }));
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
const ZH_MAIL = () => self.ZH_EMAIL || [];
function ZMail(i) {
  const L = ZH_MAIL();
  if (i == null || i === '') {
    app().innerHTML = `${topBar('Viết email công việc')}
      <div class="note small">20 tình huống email hay gặp trong công việc. Mỗi bài có: tình huống, email mẫu (tra từ được), bản dịch, cụm từ hay dùng và bài luyện dịch email Việt → Trung.</div>
      <div class="sq-grid">${L.map((m, k) => `<button class="rsq" style="--dc:${DECK_COLORS[k % DECK_COLORS.length]}" onclick="go('zmail/${k}')"><span class="rno">Bài ${k + 1}</span><span class="rt">${esc(m.t)}</span><span class="rtag">${esc(m.g)}</span></button>`).join('')}</div>`;
    return;
  }
  const m = L[+i]; if (!m) return go('zmail');
  app().innerHTML = `${topBar(esc(m.t), 'zmail', ZX.pyBtn())}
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
const ZH_SPK = () => self.ZH_SPEAK || [];
function ZSpeak(i) {
  const L = ZH_SPK();
  if (i == null || i === '') {
    app().innerHTML = `${topBar('Đề thi nói HSK')}
      <div class="note small">${ZH_SPK().length} đề nghị luận kiểu HSK/HSKK cao cấp. Mỗi đề có dàn ý, bài nói mẫu kèm bản dịch, cụm từ hay dùng. Luyện: bấm giờ chuẩn bị rồi nói, có ghi âm để nghe lại.</div>
      <div class="sq-grid">${L.map((m, k) => `<button class="rsq" style="--dc:${DECK_COLORS[(k + 3) % DECK_COLORS.length]}" onclick="go('zspeak/${k}')"><span class="rno">Đề ${k + 1}${ZRec.has(k) ? ' · 🎙️' : ''}</span><span class="rt zhw">${esc(m.q)}</span><span class="rtag">${esc(m.g)}</span></button>`).join('')}</div>`;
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
  async scan() { if (this._scanned) return false; this._scanned = true; let ch = false; for (let k = 0; k < ZH_SPK().length; k++) { try { if (await IDB.get('zh-rec-' + k)) { this.keys.add(k); ch = true; } } catch (e) { } } return ch; },
  has(k) { return this.keys.has(k); },
  async get(k) { try { return await IDB.get('zh-rec-' + k); } catch (e) { return null; } },
  async put(k, v) { try { await IDB.set('zh-rec-' + k, v); this.keys.add(k); } catch (e) { console.warn(e); } },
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
