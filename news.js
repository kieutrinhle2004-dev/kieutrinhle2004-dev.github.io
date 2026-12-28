/* ===== Thêm bài báo (web tiếng Trung): dán bài hoặc lấy từ PDF/txt, tự lọc từ khó theo HSK, chọn từ rồi lưu thành bài đọc =====
   Bài lưu trong ST.readings như bài nhập từ file (blocks, nw, ex), có thêm cờ news: 1 để nút ✎ mở lại khung này. */
'use strict';
const NEWS_BOOK = '人民日报';
const NEWS_TOPICS = ['经济', '社会', '文化', '科技', '教育', '健康', '环境', '国际', '体育', '旅游'];
const ZNews = {
  id: null, d: null,
  open(id) {
    const r = id ? ST.readings[id] : null; this.id = r ? id : null;
    const tag = r ? RF.tag(r) : '', i = tag.indexOf(' · ');
    this.d = { title: r ? r.title : '', book: r ? (i > 0 ? tag.slice(0, i) : tag || NEWS_BOOK) : NEWS_BOOK, topic: i > 0 ? tag.slice(i + 3) : '', src: r ? r.newsSrc || '' : '', text: r ? r.text : '', words: null, min: 0 };
    this.form();
  },
  form() {
    const d = this.d;
    Modal.open(`<h3>${this.id ? 'Sửa bài báo' : 'Thêm bài báo'}</h3>
      <div class="field"><label>Tiêu đề</label><input class="inp zhw" id="re_t" value="${esc(d.title)}" placeholder="Để trống thì lấy dòng đầu của bài"></div>
      <div class="nws-2"><div class="field"><label>Thẻ sách</label><input class="inp zhw" id="nws_b" value="${esc(d.book)}"></div>
      <div class="field"><label>Chủ đề</label><input class="inp zhw" id="nws_c" list="nws_cs" value="${esc(d.topic)}" placeholder="VD: 经济"><datalist id="nws_cs">${NEWS_TOPICS.map(t => `<option value="${t}">`).join('')}</datalist></div></div>
      <div class="field"><label>Nguồn (không bắt buộc)</label><input class="inp" id="nws_s" value="${esc(d.src)}" placeholder="Tên báo, ngày hoặc đường dẫn"></div>
      <div class="field"><label class="btn sm ghost">📄 Lấy chữ từ file PDF hoặc txt<input type="file" accept=".pdf,.txt,application/pdf,text/plain" hidden onchange="ReadPdf.pick(this.files[0])"></label> <span id="re_fn" class="small muted"></span><div id="re_pdf" class="card" hidden style="margin-top:8px"></div></div>
      <div class="field"><label>Nội dung bài báo</label><textarea class="inp zhw" id="re_x" rows="9">${esc(d.text)}</textarea></div>
      <div class="row"><button class="btn primary block grow" id="nws_go" onclick="ZNews.scan()">Lọc từ vựng ›</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>
      ${this.id ? `<hr class="sep"><button class="btn sm ghost" style="color:#c35f5f" onclick="ZReadEdit.id='${this.id}';ZReadEdit.del()">🗑 Xoá bài này</button>` : ''}`);
  },
  // Bỏ khoảng trắng đầu đoạn, dòng trống và khoảng trắng chen giữa chữ Hán khi chép từ web
  clean(t) { return String(t).replace(/\r/g, '').split('\n').map(l => l.replace(/[\u3000\u00a0\t]+/g, ' ').replace(/([\u3400-\u9fff，。！？、；：“”]) +(?=[\u3400-\u9fff，。！？、；：“”])/g, '$1').trim()).filter(Boolean).join('\n'); },
  gloss(w) { const s = ZH.def(w).split(/;\s*/).map(x => x.trim()).filter(x => x && !x.includes('[')); let o = ''; for (const x of s.slice(0, 3)) { if (o && (o + '; ' + x).length > 60) break; o += (o ? '; ' : '') + x; } return o; },
  async scan() {
    const d = this.d; let text = this.clean($('#re_x').value), title = $('#re_t').value.trim();
    d.book = $('#nws_b').value.trim() || NEWS_BOOK; d.topic = $('#nws_c').value.trim(); d.src = $('#nws_s').value.trim();
    if (!/[\u3400-\u9fff]/.test(text)) return toast('Chị dán nội dung bài báo vào nhé');
    const ls = text.split('\n');
    if (!title && ls.length > 1 && ls[0].length <= 40 && !/[。！？]$/.test(ls[0])) title = ls[0];
    if (ls.length > 1 && ls[0] === title) text = ls.slice(1).join('\n');
    d.title = title || text.slice(0, 16); d.text = text;
    const b = $('#nws_go'); b.disabled = true; b.textContent = 'Đang lọc từ…';
    await Promise.all([ZH.loadBase(), ZH.loadDict()]);
    if (!$('#nws_go')) return;   // chị đã đóng khung trong lúc chờ
    if (!ZH.dict || !ZH.hsk) { b.disabled = false; b.textContent = 'Lọc từ vựng ›'; return toast('Chưa tải được từ điển, chị thử lại khi có mạng'); }
    const own = 'dk' + this.id, had = new Set(Object.values(ST.words).filter(w => !w.del && w.deck !== own && w.deck !== NEW_DECK && ST.decks[w.deck] && !ST.decks[w.deck].del).map(w => w.word));
    const old = new Map(((this.id && ST.readings[this.id].nw) || []).map(x => [x.w, x])), seen = new Set(), words = [];
    for (const x of ZH.seg(text)) {
      if (!x.han || seen.has(x.t)) continue; seen.add(x.t);
      const lv = ZH.level(x.t), inD = ZH.dict.has(x.t), o = old.get(x.t);
      if (!o && ((lv < 4 && (lv || x.t.length < 2 || !inD)) || /[A-Z]/.test(ZH.py3(x.t)))) continue;   // bỏ từ dễ, chữ lẻ ngoài HSK, tên riêng
      words.push({ w: x.t, lv, vi: o ? o.vi : this.gloss(x.t), had: had.has(x.t), on: !!o });
    }
    for (const [w, o] of old) if (!seen.has(w)) words.push({ w, lv: ZH.level(w), vi: o.vi, had: had.has(w), on: text.includes(w) });
    d.words = words;
    if (old.size) d.min = 4;
    else this.level(words.filter(x => x.lv >= 5 && !x.had).length > 25 ? (words.filter(x => x.lv >= 6 && !x.had).length > 25 ? 7 : 6) : 5, true);
    this.pick();
  },
  shown() { const m = this.d.min; return this.d.words.map((x, i) => [x, i]).filter(([x]) => x.on || (m === 0 ? !x.lv : x.lv >= m)); },
  // Chọn mức HSK: tick mọi từ từ mức đó trở lên (trừ chữ đơn và từ đã có trong bộ khác); mức 0 = xem thêm từ ngoài HSK, không tự tick
  level(m, quiet) { this.d.min = m; if (m) this.d.words.forEach(x => { if (!x.man) x.on = x.w.length > 1 && x.lv >= m && !x.had; }); if (!quiet) this.draw(); },
  pick() {
    Modal.open(`<h3 class="zhw">${esc(this.d.title)}</h3><div id="nws_box"></div>
      <div class="row nws-add"><input class="inp zhw grow" id="nws_w" placeholder="Thêm từ khác trong bài" onkeydown="if(event.key==='Enter'&&!event.isComposing)ZNews.add()"><button class="btn sm ghost" onclick="ZNews.add()">＋ Thêm từ</button></div>
      <div class="row"><button class="btn primary block grow" id="nws_save" onclick="ZNews.save()">Lưu</button><button class="btn ghost block grow" onclick="ZNews.form()">‹ Sửa bài</button></div>`);
    const bg = document.querySelector('.modal-bg'); if (bg) bg.dataset.sticky = 1;
    this.draw();
  },
  draw() {
    const d = this.d, L = this.shown(), n = d.words.filter(x => x.on).length;
    $('#nws_box').innerHTML = `<div class="nws-lv">${[[4, 'HSK 4+'], [5, 'HSK 5+'], [6, 'HSK 6+'], [7, 'HSK 7–9'], [0, `Ngoài HSK (${d.words.filter(x => !x.lv).length})`]].map(([m, t]) => `<button class="btn sm ${d.min === m ? 'primary' : 'ghost'}" onclick="ZNews.level(${m})">${t}</button>`).join('')}</div>
      <div class="small muted" id="nws_n">Đã chọn ${n} từ</div>
      <div class="nws-l">${L.map(([x, i]) => `<div class="nws-r ${x.on ? 'on' : ''}"><input type="checkbox" ${x.on ? 'checked' : ''} aria-label="${esc(x.w)}" onchange="ZNews.tick(${i},this)"><span class="nws-w"><b class="zhw" onclick="TTS.speak('${esc(x.w)}')">${esc(x.w)}</b><small>${esc(ZH.pinyin(x.w))}${x.lv ? ' · HSK ' + (x.lv === 7 ? '7–9' : x.lv) : ''}${x.had ? ' · đã có' : ''}</small></span><input class="inp" value="${esc(x.vi)}" placeholder="Nghĩa tiếng Việt" oninput="ZNews.d.words[${i}].vi=this.value"></div>`).join('') || '<div class="small muted center">Không có từ ở mức này</div>'}</div>`;
  },
  tick(i, el) { const x = this.d.words[i]; x.on = el.checked; el.closest('.nws-r').classList.toggle('on', x.on); $('#nws_n').textContent = `Đã chọn ${this.d.words.filter(y => y.on).length} từ`; },
  add() {
    const w = $('#nws_w').value.trim(); if (!w) return;
    if (!this.d.text.includes(w)) return toast('Từ này không có trong bài');
    const x = this.d.words.find(y => y.w === w);
    if (x) { x.on = true; x.man = 1; } else this.d.words.push({ w, lv: ZH.level(w), vi: this.gloss(w), had: false, on: true, man: 1 });
    $('#nws_w').value = ''; this.draw();
  },
  // Bài điền từ tự tạo: khoét từ trong chính câu của bài, mỗi nhóm tối đa 6 câu, không dùng lại câu
  fills(text, nw) {
    const S = ZX.sents(text), used = new Set(), q = [];
    for (const x of nw) { const s = S.find(s => !used.has(s) && s.includes(x.w) && s.length >= 8 && s.length <= 90); if (!s) continue; used.add(s); q.push({ s: s.replace(x.w, '{}'), a: [[x.w]] }); if (q.length >= 18) break; }
    const out = []; for (let i = 0; i < q.length; i += 6) { const g = q.slice(i, i + 6); if (g.length < 3 && out.length) break; out.push({ t: 'fill', h: '选词填空' + (q.length > 8 ? ' ' + (out.length + 1) : ''), bank: g.map(x => x.a[0][0]).sort(), q: g }); }
    return out;
  },
  async save() {
    const d = this.d, on = d.words.filter(x => x.on), b = $('#nws_save'); b.disabled = true; b.textContent = 'Đang lưu…';
    const id = this.id || ZX.newId('news'), old = (ST.readings || {})[id] || { id, created: Date.now() }, prev = new Map((old.nw || []).map(x => [x.w, x]));
    // Dịch câu ví dụ (câu trong bài có từ đó); mất mạng hoặc chậm thì để trống, vẫn lưu
    const ex = on.map(x => zrExample(d.text, x.w)), vi = {}, todo = [...new Set(ex.filter(Boolean))];
    const work = Promise.all([0, 1, 2, 3].map(async k => { for (let i = k; i < todo.length; i += 4) vi[todo[i]] = await trVi(todo[i]).catch(() => ''); }));
    await Promise.race([work, new Promise(r => setTimeout(r, 12000))]);
    const nw = on.map((x, i) => { const p = prev.get(x.w); return { ...(p && p.own ? { own: 1 } : {}), w: x.w, vi: x.vi.trim(), ex: p && p.own ? p.ex : p && (p.ex || []).length && d.text.includes(p.ex[0][0]) && p.ex[0][1] ? p.ex : ex[i] ? [[ex[i], vi[ex[i]] || '']] : [] }; });
    ST.readings = ST.readings || {};
    const r = { ...old, news: 1, newsSrc: d.src, title: d.title, text: d.text, blocks: d.text.split('\n').map(p => ({ p })), nw, ex: this.fills(d.text, nw), tip: d.src ? ['Nguồn: ' + d.src] : [], tabs: { tip: 'Nguồn báo' }, tv: old.text === d.text ? old.tv || [] : [], del: false, u: Date.now() }, tag = d.book + ' · ' + (d.topic || '新闻');
    if (tag !== RF.tag(old)) RF.setTag(r, tag); ST.readings[id] = r;
    if (old.text !== undefined && ST.wdraft && ST.wdraft['rx:' + id]) ST.wdraft['rx:' + id] = { a: {}, c: {}, u: Date.now() };   // câu hỏi đổi thì bỏ bài làm cũ
    const keep = new Set(nw.map(x => x.w)); wordsOf('dk' + id).forEach(w => { if (prev.has(w.word) && !keep.has(w.word)) { w.del = true; touch(w); } });
    if (nw.length) zrMkDeck(id, true);
    save(); Modal.close(); ZBook.last = null; toast(`Đã lưu bài báo và ${nw.length} từ vựng`);
    if (location.hash.replace(/^#\/?/, '') === 'zread/' + r.id) route(); else go('zread/' + r.id);
  }
};
