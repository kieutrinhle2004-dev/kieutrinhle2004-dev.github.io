/* ===== Web tiếng Hàn: tra nghĩa tiếng Trung, tiếng Anh ngay trên thẻ; từ lưu vào "Từ vựng mới" của tiếng đó ===== */
const XL = {
  tool: l => l === 'zh' ? ZH : EN,
  // "粘; 考上" → từng cụm nghĩa là một từ tra được
  html(text, l) {
    return `<span data-lk="" data-lv="">${String(text).split(/(\s*[;；,，、\/]\s*)/).map((t, i) => {
      const w = t.replace(/\(.*?\)|（.*?）|…|\.{2,}/g, ' ').replace(/\s+/g, ' ').trim();
      return i % 2 || !w ? esc(t) : `<span class="rw" data-xl="${l}" data-w="${esc(w)}">${esc(t)}</span>`;
    }).join('')}</span>`;
  },

  /* --- Dữ liệu của tiếng kia: nằm riêng trong máy, và riêng trên mạng --- */
  async state(l) { return (await IDB.get(LANGS[l].store)) || null; },
  blank: () => ({ v: 1, decks: {}, words: {}, daily: {}, settings: { ...DEFAULT_SETTINGS, mig143: 1 }, fresh: 1 }),
  // Đọc và ghi trong cùng một lượt để không mất thay đổi khác
  edit(l, fn) {
    return new Promise((res, rej) => {
      const t = IDB.db.transaction('kv', 'readwrite'), s = t.objectStore('kv'), q = s.get(LANGS[l].store); let out;
      q.onsuccess = () => { const st = q.result || this.blank(); out = fn(st); s.put(st, LANGS[l].store); };
      t.oncomplete = () => res(out); t.onerror = t.onabort = () => rej(t.error);
    });
  },
  find: (st, w) => { const k = w.toLowerCase(); return Object.values(st && st.words || {}).filter(x => !x.del && x.word.toLowerCase() === k && st.decks[x.deck] && !st.decks[x.deck].del); },
  // Cùng một từ thì luôn cùng một mã: hai máy cùng thêm cũng không bị trùng
  id(w) { let a = 5381, b = 52711; for (const c of w.toLowerCase()) { const n = c.codePointAt(0); a = Math.imul(a, 33) ^ n; b = Math.imul(b, 31) + n | 0; } return 'wx' + (a >>> 0).toString(36) + (b >>> 0).toString(36).padStart(7, '0'); },
  make(l, d) {
    const w = makeWord(NEW_DECK, { word: d.word, vi: d.vi, en: l === 'zh' ? d.en : '', ex: [], topik: 9 }, 0);
    w.id = this.id(d.word); w.topik = 0; delete w.topikGuess; w.imgq = '';
    return touch(this.tool(l).fill(w));
  },
  put(st, words) {
    const d = st.decks[NEW_DECK];
    if (!d || d.del) st.decks[NEW_DECK] = touch({ id: NEW_DECK, name: 'Từ vựng mới', created: Date.now(), special: 1 }); else touch(d);
    for (const w of words) st.words[w.id] = w;
  },
  // Thêm (hoặc bỏ nếu đã có) → trả về trạng thái mới
  async toggle(l, d) {
    const fresh = this.make(l, d);
    const r = await this.edit(l, st => {
      const old = this.find(st, d.word).filter(w => w.deck === NEW_DECK);
      if (old.length) { old.forEach(w => { w.del = true; touch(w); }); return { on: false, words: old, deck: st.decks[NEW_DECK] }; }
      const was = st.words[fresh.id]; if (was && was.srs) fresh.srs = was.srs;   // thêm lại thì giữ tiến độ đã học
      fresh.idx = Object.values(st.words).filter(w => !w.del && w.deck === NEW_DECK).length;
      this.put(st, [fresh]); return { on: true, words: [fresh], deck: st.decks[NEW_DECK] };
    });
    if (this.bc) this.bc.postMessage({ l, words: r.words });
    this.queue = (this.queue || Promise.resolve()).then(() => this.push(l, r)).catch(e => console.warn('xlang', e));
    return r.on;
  },
  // Gửi luôn lên mạng để máy khác thấy; không gửi được thì trang tiếng đó tự gửi khi mở trên máy này
  async push(l, r, tries = 3) {
    if (!Sync.user || !Sync.mod || !navigator.onLine) return;
    const uid = Sync.user.uid, P = LANGS[l].part, now = await Sync.mod.list(uid, P);
    if (!now[P + 'meta']) return;
    const keyOf = w => P + 'w' + (parseInt(w.id.slice(-2), 36) % 16 || 0).toString().padStart(2, '0');
    const need = [...new Set([P + 'meta', ...r.words.map(keyOf)])], got = await Sync.mod.get(uid, need.filter(k => now[k])), out = {};
    for (const [k, x] of Object.entries(got)) now[k] = x.time;
    const meta = got[P + 'meta'].data, rd = (meta.decks || {})[NEW_DECK];
    if (r.on && (!rd || rd.del)) { (meta.decks = meta.decks || {})[NEW_DECK] = r.deck; out[P + 'meta'] = meta; }
    for (const w of r.words) {
      const k = keyOf(w), part = out[k] || (got[k] ? got[k].data : { items: {} }); part.items = part.items || {};
      const cur = part.items[w.id]; if (!cur || (cur.u || 0) < w.u) part.items[w.id] = SyncPack.enc(JSON.parse(JSON.stringify(w)));
      out[k] = part;
    }
    if (Object.values(out).some(v => SyncPack.size(v) > 950000)) return;   // phần quá đầy: để trang tiếng đó tự chia nhỏ
    try { await Sync.mod.push(uid, out, now); }
    catch (e) { if (tries > 1 && /^(failed-precondition|aborted|already-exists)$/.test(e.code)) return this.push(l, r, tries - 1); throw e; }
  },
  // Trang tiếng kia đang mở ở thẻ khác của trình duyệt: nhận từ ngay, kẻo lần lưu sau của nó làm mất
  listen() {
    if (!self.BroadcastChannel) return;
    this.bc = new BroadcastChannel('tv-xlang');
    this.bc.onmessage = e => { const m = e.data; if (m.l !== LANG || !ST) return; if (m.words.some(w => !w.del)) newDeck(); for (const w of m.words) ST.words[w.id] = w; save(); };
  },

  /* --- Giọng đọc của tiếng kia (theo giọng chị đã chọn ở trang đó) --- */
  say(l, text) {
    const C = LANGS[l], all = 'speechSynthesis' in window ? speechSynthesis.getVoices().filter(v => C.voiceRe.test(v.lang)) : [];
    const rank = all.map(v => ({ v, ...TTS.info(v) })).filter(x => !x.novelty).sort((a, b) => b.score - a.score);
    TTS.speak(text, null, all.find(v => TTS.key(v) === this.voice || v.name === this.voice) || (rank[0] && rank[0].v), C.tts);
  },

  /* --- Khung tra từ --- */
  async show(el, word) {
    const l = el.dataset.xl, w = word || el.dataset.w, T = this.tool(l), pop = WLook.pop, zh = l === 'zh';
    WLook.cur = el; $$('.rw.on').forEach(x => x.classList.remove('on')); el.classList.add('on');
    const tick = this.tick = (this.tick || 0) + 1, live = () => tick === this.tick && WLook.cur === el;
    if (!T.dict) { pop.hidden = false; pop.innerHTML = '<div class="muted">Đang tải từ điển…</div>'; WLook.place(el); }
    const [st] = await Promise.all([this.state(l), T.loadBase(), T.loadDict()]);
    if (!live()) return;
    this.voice = st && st.settings && st.settings.voice || '';
    const uk = !!(st && st.settings && st.settings.ipaUk);
    let py = '', sub = '', def = '', rows = [];
    if (zh) {
      const I = ZH.info(w), segs = ZH.seg(w).filter(x => x.han).map(x => x.t);
      py = I.py; def = I.def.split(/;\s*/).slice(0, 3).join('; ');
      sub = `${I.hv ? `<span class="hvline">${esc(I.hv)}</span>` : ''}${I.hsk ? `<span class="chip tp">${lvLabel(I.hsk, 'zh')}</span>` : ''}`;
      if (!def && segs.length > 1) rows = segs.map(s => ({ w: s, go: 1, t: [ZH.pinyin(s), ZH.def(s).split(/;\s*/)[0].slice(0, 40)] }));
      else rows = I.chars.map(c => ({ w: c.c, t: [c.py + (c.hv ? ' · ' + c.hv : ''), c.def.split(/;\s*/)[0].slice(0, 40)] }));
    } else {
      const I = EN.info(w), ws = EN.words(w);
      sub = `<span class="ipa">${I.ipa ? `🇺🇸 ${esc(I.ipa)}` : ''}${I.ipaUk && I.ipaUk !== I.ipa ? ` &nbsp;🇬🇧 ${esc(I.ipaUk)}` : ''}</span>${I.lv ? `<span class="chip tp">${lvLabel(I.lv, 'en')}</span>` : ''}`;
      if (ws.length > 1) rows = ws.map(s => ({ w: s, go: 1, t: [EN.ipa(s, uk), ''] }));
    }
    const d = this.cur = { l, el, word: w, vi: def, en: '' };
    pop.hidden = false;
    pop.innerHTML = `<div class="wl-head"><div><b class="${zh ? 'zhw' : ''}">${esc(w)}</b>${py ? `<span class="wl-py">${esc(py)}</span>` : ''}</div><span class="wl-btns"><button class="say" data-t="${esc(w)}" onclick="XL.say('${l}',this.dataset.t)">🔊</button><button class="iconbtn" onclick="WLook.close()">✕</button></span></div>
      ${sub ? `<div class="wl-sub">${sub}</div>` : ''}
      <div id="xlm" style="margin-top:6px">${esc(def) || 'Đang tra…'}</div>
      ${rows.length ? `<div class="small zhchars" style="margin-top:6px">${rows.map(r => `<div ${r.go ? `class="xl-go" data-w="${esc(r.w)}" onclick="XL.show(XL.cur.el,this.dataset.w)"` : ''}><b class="${zh ? 'zhw' : ''}">${esc(r.w)}</b> ${r.t.filter(Boolean).map(esc).join(' — ')}</div>`).join('')}</div>` : ''}
      <div id="xlb">${this.box(st, l, w)}</div>`;
    WLook.place(el);
    if (!def) {
      d.vi = await this.tr(w, l).catch(() => '');
      if (!live()) return; $('#xlm').textContent = d.vi || '(không tra được, cần mạng)';
      if (!pop.classList.contains('sheet')) WLook.place(el);
    }
  },
  box(st, l, w) {
    const list = this.find(st, w), on = list.some(x => x.deck === NEW_DECK), names = [...new Set(list.map(x => st.decks[x.deck].name))];
    return `<div class="vbox">${names.length ? `<div class="vb-in">✓ Có trong bộ ${LANGS[l].name}: <b>${names.map(esc).join(' · ')}</b></div>` : ''}
      <button class="btn sm block ${on ? 'ghost' : 'primary'}" onclick="XL.press(this)">${on ? '✕ Bỏ khỏi' : '＋ Thêm vào'} Từ vựng mới ${LANGS[l].flag}</button></div>`;
  },
  async press(btn) {
    const d = this.cur; btn.disabled = true;
    try {
      if (!d.vi) d.vi = await this.tr(d.word, d.l).catch(() => '');
      if (d.l === 'zh' && !d.en) d.en = await translate(d.word, 'en', 'zh-CN').catch(() => '');
      const on = await this.toggle(d.l, d);
      toast(on ? `Đã thêm “${d.word}” vào Từ vựng mới của ${LANGS[d.l].name}` : `Đã bỏ “${d.word}” khỏi Từ vựng mới của ${LANGS[d.l].name}`);
    } catch (e) { console.error(e); toast('Chưa lưu được, chị thử lại nhé'); }
    const b = $('#xlb'), st = await this.state(d.l); if (b && this.cur === d) b.innerHTML = this.box(st, d.l, d.word);
  },
  async tr(w, l) {
    const k = l + ':' + w; if (RCACHE[k]) return RCACHE[k];
    const v = await translate(w, 'vi', LANGS[l].gtx); RCACHE[k] = v; try { localStorage.setItem('rd-cache', JSON.stringify(RCACHE)); } catch (e) { }
    return v;
  }
};
XL.listen();
