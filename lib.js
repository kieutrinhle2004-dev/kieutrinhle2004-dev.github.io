/* ===== Thư viện từ, nhập file, cài đặt, đồng bộ Gmail ===== */
'use strict';
const LIB = { q: '', deck: '', tp: '', st: '' };
function Library() {
  const decks = decksSorted();
  app().innerHTML = `${topBar('Thư viện từ vựng', false, `<button class="iconbtn" onclick="Importer.pick()" title="Nhập file">＋</button>`)}
    <div class="search"><input class="inp" id="lq" placeholder="🔎 Tìm từ ${LC.ab}, nghĩa Việt, Anh…" value="${esc(LIB.q)}" oninput="LIB.q=this.value;libList()">
    <div class="filters" style="margin-top:8px">
      <select onchange="LIB.deck=this.value;libList()"><option value="">Tất cả ngày</option>${decks.map(d => `<option value="${d.id}" ${LIB.deck === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
      <select onchange="LIB.tp=this.value;libList()"><option value="">Mọi cấp ${LC.lv}</option>${lvList().map(n => `<option ${LIB.tp == n ? 'selected' : ''} value="${n}">${lvLabel(n)}</option>`).join('')}<option value="0" ${LIB.tp === '0' ? 'selected' : ''}>Chưa rõ cấp</option></select>
      <select onchange="LIB.st=this.value;libList()"><option value="">Mọi trạng thái</option>${Object.entries(STATUS_TXT).map(([k, v]) => `<option value="${k}" ${LIB.st === k ? 'selected' : ''}>${v}</option>`).join('')}<option value="hard" ${LIB.st === 'hard' ? 'selected' : ''}>Hay quên, hay sai</option></select>
    </div></div>
    <div id="lcount" class="small muted" style="margin:4px 2px 8px"></div>
    <div class="wlist" id="llist"></div>`;
  libList();
}
function libList() {
  const q = fold(LIB.q.trim());
  let ws = allWords().filter(w =>
    (!LIB.deck || w.deck === LIB.deck) && (LIB.tp === '' || String(w.topik || 0) === LIB.tp) &&
    (!LIB.st || (LIB.st === 'hard' ? (w.srs.lapses || 0) + (w.wrong || 0) > 0 : status(w) === LIB.st)) &&
    (!q || fold([w.word, w.form, w.vi, w.zh, w.en, w.compounds].join(' ')).includes(q)));
  const dn = {}; decksSorted().forEach((d, i) => dn[d.id] = i);
  ws.sort((a, b) => (dn[a.deck] - dn[b.deck]) || a.idx - b.idx);
  $('#lcount').textContent = ws.length + ' từ';
  const max = 300;
  $('#llist').innerHTML = ws.slice(0, max).map(wordRow).join('') + (ws.length > max ? `<p class="muted center small">…và ${ws.length - max} từ nữa, hãy tìm hoặc lọc để thu hẹp.</p>` : '') || '<div class="empty">Không có từ nào khớp.</div>';
}

/* ---------- Nhập file txt ---------- */
const Importer = {
  pick(intoDeck, cat, kind) {
    Modal.close(); this.cat = cat || ''; this.kind = kind || ''; this.art = '';
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.txt,.tsv,.csv,.xlsx,.xls,text/plain,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'; inp.multiple = !intoDeck;
    inp.style.display = 'none'; document.body.appendChild(inp);
    inp.onchange = () => { this.read([...inp.files], intoDeck); inp.remove(); };
    inp.click();
  },
  // Nhập file từ vựng cho một bài đọc: cập nhật cả mục Từ vựng của bài lẫn bộ từ dk<bài>
  pickArt(id) { this.pick('dk' + id); this.art = id; },
  toArt(rows) {
    // Từ lặp trong file: giữ dòng cuối; từ đã lặp sẵn trong bài hoặc bộ từ: giữ một
    rows = [...new Map(rows.map(x => [x.word = String(x.word).trim(), x])).values()];
    const id = this.art, own = (ST.readings || {})[id], r = own || { ...RLIB().find(x => x.id === id) }, did = 'dk' + id, list = r.nw = [...new Map((r.nw || []).map(x => [x.w, x])).values()], by = new Map(list.map((x, i) => [x.w, i])), e = nwEdit(id);
    for (const a of e.add) if (!by.has(a.w)) { by.set(a.w, list.length); list.push(a); }
    let added = 0, updated = 0;
    for (const x of rows) {
      const ex = (x.ex || []).filter(y => y.ko).map(y => [y.ko, y.vi || '']), i = by.get(x.word), o = i === undefined ? { w: x.word } : list[i];
      const n = { ...o, vi: x.vi || o.vi || '', ...(ex.length ? { ex, own: 1 } : {}) };
      if (i === undefined) { by.set(x.word, list.length); list.push(n); added++; } else { list[i] = n; updated++; }
    }
    const inFile = new Set(rows.map(x => x.word));
    // Bài có sẵn trong app không sửa được: từ mới và từ làm mới cất ở phần chỉnh của chị
    if (!own) { const mine = new Set([...inFile, ...e.add.map(a => a.w)]); nwPut(id, { add: list.filter(x => mine.has(x.w)), del: e.del.filter(w => !inFile.has(w)) }); }
    else if (e.add.length || e.del.some(w => inFile.has(w))) nwPut(id, { add: [], del: e.del.filter(w => !inFile.has(w)) });
    if (r.news && !Object.keys(((ST.wdraft || {})['rx:' + id] || {}).a || {}).length) r.ex = ZNews.fills(r.text, list);   // chưa làm bài thì tạo lại bài điền từ theo từ mới
    r.u = Date.now();
    if (!ST.decks[did] || ST.decks[did].del) zrMkDeck(id, true);
    const uniq = new Set(); wordsOf(did).forEach(w => { if (uniq.has(w.word)) { w.del = true; touch(w); } uniq.add(w.word); });
    mergeDeck(did, rows);
    return { added, updated };
  },
  async read(files, intoDeck) {
    const items = [];
    for (const f of files) {
      const ext = (f.name.match(/\.([^.]+)$/) || [, ''])[1].toLowerCase();
      try {
        if (ext === 'xls') { toast('File .xls cũ chưa đọc được. Chị mở bằng Excel/Numbers rồi lưu lại dạng .xlsx hoặc .csv nhé.', 5000); continue; }
        if (ext === 'xlsx') {
          const sheets = (await XLSX.read(await f.arrayBuffer())).map(sh => ({ sh, rows: KParser.parseTable(sh.rows) })).filter(x => x.rows.length);
          const one = sheets.length === 1;
          for (const { sh, rows } of sheets) {
            const generic = /^(sheet|trang tính|trang|bảng)\s*\d*$/i.test(sh.name.trim());
            items.push({ name: one && generic ? KParser.deckNameFromFile(f.name) : KParser.deckNameFromFile(generic ? f.name + ' ' + sh.name : sh.name), rows });
          }
          if (!sheets.length) items.push({ name: KParser.deckNameFromFile(f.name), rows: [] });
          continue;
        }
        const text = await f.text();
        const rows = ext === 'csv' ? KParser.parseCSV(text) : KParser.parseDeck(text);
        items.push({ name: KParser.deckNameFromFile(f.name), rows });
      } catch (e) { console.error(e); toast('Không đọc được file ' + f.name + ': ' + e.message, 5000); }
    }
    if (!items.length) return;
    this.items = items; this.into = intoDeck; this.preview();
  },
  preview() {
    const it = this.items;
    const byName = {}; decksSorted().forEach(d => byName[d.name.toLowerCase()] = d);
    Modal.open(`<h3>Nhập ${it.length} file</h3>
      ${it.map((x, k) => {
      const exist = this.into ? ST.decks[this.into] : byName[x.name.toLowerCase()];
      const miss = LANG === 'en' ? 0 : x.rows.filter(r => LANG === 'zh' ? !r.en : !r.zh || !r.en).length;
      return `<div class="card" style="margin-bottom:10px">
        <div class="field"><label>Tên ${LC.unit}</label><input class="inp" id="imn${k}" value="${esc(exist ? exist.name : this.art ? readById(this.art).title : x.name)}" ${this.into ? 'disabled' : ''}></div>
        <div class="small">${x.rows.length} từ${exist ? ` · <b>đã có “${esc(exist.name)}”</b>: sẽ cập nhật, giữ nguyên tiến độ học` : ''}${miss ? ` · ${miss} từ thiếu nghĩa ${LANG === 'zh' ? 'Anh' : 'Trung/Anh'}` : ''}</div>
        <table class="prev" style="margin-top:8px"><tr><th>Từ</th><th>Nghĩa</th><th>Ví dụ 1 (${LC.ab} | Việt)</th></tr>
        ${x.rows.slice(0, 4).map(r => `<tr><td class="ko">${esc(r.word)}${r.form ? `<br><span class="muted">${esc(r.form)}</span>` : ''}</td><td>${esc(r.vi)}${r.zh ? `<br>${esc(r.zh)}` : ''}${r.en ? `<br><i>${esc(r.en)}</i>` : ''}</td><td><span class="ko">${esc(r.ex[0]?.ko || '')}</span><br><span class="muted">${esc(r.ex[0]?.vi || '')}</span></td></tr>`).join('')}
        </table>${x.rows.length > 4 ? `<div class="small muted">…và ${x.rows.length - 4} từ nữa</div>` : ''}
        ${x.rows.length === 0 ? '<div class="small" style="color:#c35f5f">Không đọc được từ nào. Cột đầu tiên cần là từ ' + LC.name + ', cột thứ hai là nghĩa.</div>' : ''}
      </div>`;
    }).join('')}
      ${LANG !== 'ko' && !this.into && this.kind !== 'idiom' ? `<div class="field"><label>${LANG === 'en' ? 'Chủ đề' : 'Chuyên ngành'}</label><input class="inp" id="imcat" list="imcats" placeholder="${LANG === 'en' ? 'VD: Công việc' : 'VD: Kinh tế – Thương mại'}" value="${esc(this.cat || '')}"><datalist id="imcats">${[...new Set(decksSorted().map(d => d.cat).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>` : ''}
      <label class="switch"><span>${LANG === 'en' ? 'Dịch câu ví dụ thiếu nghĩa' : LANG === 'zh' ? 'Tự điền nghĩa tiếng Anh còn thiếu, dịch câu ví dụ thiếu nghĩa' : 'Tự điền nghĩa Trung, Anh còn thiếu'} và đoán cấp ${LC.lv}<br><span class="small muted">Cần mạng, mất vài giây</span></span><input type="checkbox" class="tog" id="imauto" checked></label>
      <div class="row" style="margin-top:12px"><button class="btn primary block grow" id="imgo" onclick="Importer.commit()">Nhập</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>`);
  },
  async commit() {
    const auto = $('#imauto').checked; const btn = $('#imgo'); btn.disabled = true;
    const byName = {}; decksSorted().forEach(d => byName[d.name.toLowerCase()] = d);
    let msg = [], lastDeck = null;
    for (let k = 0; k < this.items.length; k++) {
      const x = this.items[k]; if (!x.rows.length) continue;
      const name = this.art ? readById(this.art).title : this.into ? ST.decks[this.into].name : ($('#imn' + k).value.trim() || x.name);
      if (auto) {
        let n = 0;
        for (const r of x.rows) {
          btn.textContent = `Đang điền nghĩa… ${++n}/${x.rows.length}`;
          if (!r.topik) r.topik = guessTopik(r.word);
          try {
            const q = r.word.replace(/\(.*?\)/g, '').replace(/^[A-Z]?-/i, '');
            if (!r.en && LANG !== 'en' && Importer.kind !== 'idiom') r.en = (await translate(q, 'en')).toLowerCase();
            if (!r.vi && LANG === 'en') r.vi = await translate(q, 'vi');
            if (!r.zh && LANG === 'ko') r.zh = await translate(q, 'zh-CN');
            for (const e of r.ex) if (e.ko && !e.vi) e.vi = await translate(e.ko, 'vi');
          } catch (e) { console.warn(e); }
          r.imgq = r.en;
        }
      }
      const exist = this.into ? ST.decks[this.into] : byName[name.toLowerCase()];
      if (this.art) { const m = this.toArt(x.rows); msg.push(`${name}: thêm ${m.added}, cập nhật ${m.updated}`); }
      else if (exist) { const m = mergeDeck(exist.id, x.rows); msg.push(`${exist.name}: thêm ${m.added}, cập nhật ${m.updated}`); lastDeck = exist; }
      else {
        lastDeck = addDeck(name, x.rows); msg.push(`${name}: ${x.rows.length} từ`);
        if (LANG !== 'ko') { const c = ($('#imcat') && $('#imcat').value.trim()) || this.cat; if (c) lastDeck.cat = c; if (this.kind) lastDeck.kind = this.kind; touch(lastDeck); }
      }
    }
    save(); Modal.close(); toast('Đã nhập ' + msg.join(' · '), 3500);
    if (this.art) { if (readById(this.art).blocks) ZBook(this.art, 'vocab'); else route(); }
    else if (lastDeck && this.items.length === 1) go('deck/' + lastDeck.id); else route();
  }
};

/* ---------- Cài đặt ---------- */
function Settings() {
  const S = ST.settings;
  const voices = TTS.voices;
  app().innerHTML = `${topBar('Cài đặt')}
    <div class="card"><div class="switch"><span><b>Phiên bản ${typeof APP_VERSION !== 'undefined' ? APP_VERSION : ''}</b><br><span class="small muted">Bấm để tải ngay bản mới nhất của web</span></span><button class="btn sm primary" onclick="updateApp(this)">🔄 Cập nhật web</button></div></div>
    ${navigator.maxTouchPoints > 1 ? `<div class="card"><label class="switch"><span><b>Chỉ viết bằng Apple Pencil</b><br><span class="small muted">Ở ô tập viết, ngón tay và lòng bàn tay không vẽ được</span></span><input type="checkbox" class="tog" id="penonly" ${Ink.penOnly() ? 'checked' : ''} onchange="Ink.setPenOnly(this.checked)"></label></div>` : ''}
    <div class="card" id="syncbox">${Sync.html()}</div>
    <div class="section-t"><h3>Giới hạn mỗi ngày</h3></div>
    <div class="card">
      <div class="switch"><span>Số từ mới tối đa mỗi ngày</span><input class="inp" style="width:90px;text-align:center" type="number" min="0" max="500" value="${S.newPerDay}" onchange="setS('newPerDay',+this.value)"></div>
      <div class="switch"><span>Số lượt ôn tối đa mỗi ngày</span><input class="inp" style="width:90px;text-align:center" type="number" min="0" max="9999" value="${S.revPerDay}" onchange="setS('revPerDay',+this.value)"></div>
      ${LANG === 'ja' ? `<label class="switch"><span>Hiện furigana<br><span class="small muted">Cách đọc nhỏ trên chữ Kanji</span></span><input type="checkbox" class="tog" ${S.showPy !== false ? 'checked' : ''} onchange="setPy(this.checked)"></label>
      <label class="switch"><span>Hiện romaji<br><span class="small muted">Chữ Latinh dưới từ và câu ví dụ</span></span><input type="checkbox" class="tog" ${S.showRo !== false ? 'checked' : ''} onchange="setRo(this.checked)"></label>` : ''}
      ${LANG !== 'ko' && LANG !== 'ja' ? `<div class="switch"><span>Số ${IDM.one} mới mỗi ngày</span><input class="inp" style="width:90px;text-align:center" type="number" min="0" max="100" value="${S.idiomPerDay ?? 10}" onchange="setS('idiomPerDay',+this.value)"></div>
      ${LANG === 'zh' ? `<label class="switch"><span>Hiện pinyin<br><span class="small muted">Trên thẻ từ và trên chữ Hán trong câu ví dụ</span></span><input type="checkbox" class="tog" ${S.showPy !== false ? 'checked' : ''} onchange="setPy(this.checked)"></label>` : ''}` : ''}
    </div>
    <div class="section-t"><h3>Mặt thẻ</h3></div>
    <div class="card"><div id="faceed">${FaceEd.html()}</div>
      <hr class="sep">
      <div id="fexvi">${FaceEd.exVi()}</div>
      <label class="switch"><span>Tự phát âm khi hiện thẻ</span><input type="checkbox" class="tog" ${S.autoplay ? 'checked' : ''} onchange="setS('autoplay',this.checked)"></label>
    </div>
    <div class="section-t"><h3>Giọng đọc</h3></div>
    <div class="card">
      <div class="small muted" style="margin-bottom:8px">Dùng cho nút loa trên thẻ từ, flashcard, câu ví dụ và bài luyện nghe. Bấm vào một giọng để chọn và nghe luôn.</div>
      <div id="vlist">${VoiceList.html()}</div>
      <details class="vhelp"><summary>Cách cài thêm giọng tự nhiên</summary>
${LANG === 'en' ? `        <p><b>iPhone / iPad:</b> Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Anh → tải <b>Ava / Zoe (Cao cấp)</b> hoặc <b>Samantha (Nâng cao)</b> (giọng Mỹ), <b>Serena / Daniel</b> (giọng Anh). Tải xong mở lại app.</p>
        <p><b>MacBook:</b> Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng nói… → Tiếng Anh (Mỹ / Vương quốc Anh) → tick <b>Ava, Zoe (Cao cấp)</b>, <b>Serena (Cao cấp)</b>. Tải xong tắt hẳn trình duyệt rồi mở lại.</p>
        <p><b>Giọng "Cần mạng" (Aria, Jenny, Guy, Sonia…):</b> là giọng Microsoft, chỉ có khi mở app bằng <b>Microsoft Edge</b> và có mạng.</p>
        <p><b>IPA Mỹ / Anh:</b> đổi ở trang Từ vựng; app ưu tiên giọng cùng kiểu (Mỹ hoặc Anh).</p>
` : LANG === 'ja' ? `        <p><b>iPhone / iPad:</b> Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Nhật → tải <b>Kyoko (Nâng cao)</b> hoặc <b>O-ren (Cao cấp)</b>, giọng nam <b>Otoya / Hattori</b>. Tải xong mở lại app.</p>
        <p><b>MacBook:</b> Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng nói… → Tiếng Nhật → tick <b>Kyoko (Nâng cao)</b>, <b>O-ren (Cao cấp)</b>, <b>Otoya</b>. Tải xong tắt hẳn trình duyệt rồi mở lại.</p>
        <p><b>Giọng "Cần mạng" (Nanami, Keita…):</b> là giọng Microsoft, chỉ có khi mở app bằng <b>Microsoft Edge</b> và có mạng.</p>
        <p><b>Chrome:</b> có sẵn giọng "Google 日本語" (cần mạng).</p>
` : LANG === 'zh' ? `        <p><b>iPhone / iPad:</b> Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung (Trung Quốc đại lục) → tải <b>Lilian / Lili (Cao cấp)</b> hoặc <b>Tingting (Nâng cao)</b>. Tải xong mở lại app.</p>
        <p><b>MacBook:</b> Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng nói… → Tiếng Trung (Trung Quốc đại lục) → tick <b>Lilian / Lili (Cao cấp)</b>, <b>Tingting (Nâng cao)</b>. Tải xong tắt hẳn trình duyệt rồi mở lại.</p>
        <p><b>Giọng "Cần mạng" (Xiaoxiao, Yunxi…):</b> là giọng Microsoft, chỉ có khi mở app bằng <b>Microsoft Edge</b> và có mạng.</p>
        <p><b>Chrome:</b> có sẵn giọng "Google 普通话" (cần mạng).</p>
` : `        <p><b>iPhone / iPad:</b> Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Hàn → tải <b>Jian (Cao cấp)</b>, <b>Yuna (Nâng cao)</b>, <b>Minsu (Nâng cao)</b>. Tải xong mở lại app.</p>
        <p><b>MacBook:</b> Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng nói… → Tiếng Hàn → tick <b>Jian (Cao cấp)</b>, <b>Yuna / Minsu (Nâng cao)</b>. Tải xong tắt hẳn trình duyệt rồi mở lại.</p>
        <p><b>Giọng "Cần mạng" (SunHi, InJoon, Hyunsu):</b> là giọng Microsoft, chỉ có khi mở app bằng trình duyệt <b>Microsoft Edge</b> và có mạng. Safari/Chrome không có các giọng này.</p>
        <p><b>Chrome:</b> có sẵn giọng "Google 한국의" (cần mạng).</p>
`}
      </details></div>
      <div class="field"><label>Tốc độ đọc: <span id="rv">${S.rate}</span></label><input type="range" min="0.5" max="1.3" step="0.05" value="${S.rate}" oninput="$('#rv').textContent=this.value" onchange="setS('rate',+this.value)"></div>
      <button class="btn sm" onclick="TTS.speak(VoiceList.sample)"><span class="spk-i"></span> Nghe thử</button>
    </div>
    <div class="section-t"><h3>Sao lưu</h3></div>
    <div class="card">
      <div class="row wrap" style="gap:8px">
        <button class="btn sm" onclick="backup()">💾 Tải file sao lưu</button>
        <label class="btn sm ghost">📂 Khôi phục từ file<input type="file" accept=".json" hidden onchange="restore(this)"></label>
        <button class="btn sm ghost" onclick="download('tat-ca-tu-vung.txt', deckToTxt(allWords()))">📤 Xuất toàn bộ từ (txt)</button>
      </div>
      <p class="small muted">File txt: mỗi dòng một từ, các cột cách nhau bằng Tab: từ | nghĩa (Việt -- Trung -- Anh) | ví dụ 1 | ví dụ 2 | ví dụ 3 | từ ghép | cấp ${LC.lv} | link ảnh. Ba cột cuối có thể bỏ trống.</p>
    </div>
    <p class="small muted center" style="margin-top:20px">Từ vựng của Trinh · phiên bản ${APP_VERSION}</p>`;
}
function setS(k, v) { ST.settings[k] = v; touch(ST.settings); save(); }
function setFace(dir, side, k, on) {
  const F = ST.settings.faces[dir] || (ST.settings.faces[dir] = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.faces[dir])));
  if (k === 'syn' && !F.synSet) { if (!F.back.includes('syn')) F.back.push('syn'); F.synSet = 1; }
  const a = F[side]; const i = a.indexOf(k);
  if (on && i < 0) a.push(k); if (!on && i >= 0) a.splice(i, 1);
  touch(ST.settings); save();
  if (FaceEd.after) FaceEd.after();
}
/* Cài đặt mặt thẻ: dùng chung cho trang Cài đặt, thẻ từ vựng và flashcard */
const FaceEd = {
  cur: 'view', after: null,
  NAMES: { view: 'Thẻ từ vựng', kv: 'Flashcard ' + LC.ab + '→Việt', vk: 'Flashcard Việt→' + LC.ab + '' },
  html() {
    const S = ST.settings, d = this.cur, F = S.faces[d] || DEFAULT_SETTINGS.faces[d];
    return `<div class="seg" style="margin-bottom:10px;flex-wrap:wrap">${Object.entries(this.NAMES).map(([k, v]) => `<button class="${d === k ? 'on' : ''}" onclick="FaceEd.cur='${k}';FaceEd.refresh()">${v}</button>`).join('')}</div>
      <div class="small muted" style="margin-bottom:8px">${d === 'view' ? 'Khi bấm vào một từ để xem thẻ' : 'Khi ôn bằng flashcard (đổi chiều bằng nút ⇄ khi học)'}: chọn mục hiện ở mỗi mặt, bấm ↑ ↓ để đổi thứ tự</div>
      <div class="facegrid ordered"><span></span><b class="small">Mặt trước</b><b class="small">Mặt sau</b><b class="small">Thứ tự</b>
      ${faceOrder(F).filter(k => FIELD_NAMES[k]).map((k, i, a) => `<span>${FIELD_NAMES[k]}</span>${['front', 'back'].map(s => `<input type="checkbox" ${faceHas(F, s, k) ? 'checked' : ''} onchange="setFace('${d}','${s}','${k}',this.checked)">`).join('')}<span class="fgmove"><button aria-label="Lên" ${i ? '' : 'disabled'} onclick="FaceEd.move('${d}','${k}',-1)">↑</button><button aria-label="Xuống" ${i < a.length - 1 ? '' : 'disabled'} onclick="FaceEd.move('${d}','${k}',1)">↓</button></span>`).join('')}</div>`;
  },
  move(d, k, step) {
    const F = ST.settings.faces[d] || (ST.settings.faces[d] = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.faces[d])));
    const all = faceOrder(F), shown = all.filter(x => FIELD_NAMES[x]), other = shown[shown.indexOf(k) + step];
    if (!other) return;
    const i = all.indexOf(k), j = all.indexOf(other); [all[i], all[j]] = [all[j], all[i]];
    F.order = all; touch(ST.settings); save(); this.refresh(); if (this.after) this.after();
  },
  // Bản dịch tiếng Việt của câu ví dụ: bật / tắt hẳn; khi bật thì chọn thêm làm mờ hay không (chị chốt 02/01/2027)
  exVi() {
    const S = ST.settings, on = S.exVi !== false, sw = (t, k, v) => `<label class="switch"><span>${t}</span><input type="checkbox" class="tog" ${v ? 'checked' : ''} onchange="FaceEd.setEx('${k}',this.checked)"></label>`;
    return sw('Hiện bản dịch tiếng Việt của câu ví dụ', 'exVi', on) + (on ? sw('Làm mờ bản dịch (chạm vào câu để hiện)', 'hideExVi', S.hideExVi) : '');
  },
  setEx(k, v) { setS(k, v); const b = $('#fexvi'); if (b && k === 'exVi') b.innerHTML = this.exVi(); if (this.after) this.after(); },
  refresh() { const b = $('#faceed'); if (b) b.innerHTML = this.html(); },
  open(which, after) {
    this.cur = which; this.after = after;
    Modal.open(`<h3>Cài đặt mặt thẻ</h3><div id="faceed">${this.html()}</div>
      <div id="fexvi">${FaceEd.exVi()}</div>
      <button class="btn primary block" style="margin-top:12px" onclick="Modal.close()">Xong</button>`, () => { this.after = null; });
  }
};
function backup() { download('tu-vung-sao-luu-' + dayKey() + '.json', JSON.stringify(ST), 'application/json'); }
async function restore(inp) {
  const f = inp.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!d.words || !d.decks) throw 0;
    if (!confirm('Thay toàn bộ dữ liệu hiện tại bằng file sao lưu này?')) return;
    ST = d; delete ST.sync; ST.settings = Object.assign({}, DEFAULT_SETTINGS, ST.settings);
    Object.values(ST.words).forEach(touch); Object.values(ST.decks).forEach(touch); touch(ST.settings);
    save(); toast('Đã khôi phục'); go('vocab');
  } catch (e) { toast('File không hợp lệ'); }
}

/* ---------- Đồng bộ qua tài khoản Google (Firebase) ---------- */
/* Máy chủ đồng bộ không nhận mảng lồng mảng, mỗi phần tối đa 1MB, mỗi lần gửi tối đa 10MB */
const SyncPack = {
  MAX: 700000,
  enc(v) {
    if (Array.isArray(v)) return v.map(x => Array.isArray(x) ? { _arr: this.enc(x) } : this.enc(x));
    if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) if (k !== '') o[k] = this.enc(x); return o; }
    return v;
  },
  dec(v) {
    if (Array.isArray(v)) return v.map(x => this.dec(x));
    if (v && typeof v === 'object') { if (Array.isArray(v._arr)) return this.dec(v._arr); const o = {}; for (const [k, x] of Object.entries(v)) o[k] = this.dec(x); return o; }
    return v;
  },
  // dấu nội dung, không phụ thuộc thứ tự khoá, để không gửi lại phần không đổi
  hash(v) {
    const s = JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort((a, b) => a[0] < b[0] ? -1 : 1)) : x);
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(36) + (a >>> 0).toString(36) + s.length.toString(36);
  },
  size: v => new TextEncoder().encode(JSON.stringify(v)).length,
  // phần quá lớn → chia thành k, k_1, k_2…
  split(P) {
    const out = {};
    for (const [k, v] of Object.entries(P)) {
      if (!v.items || this.size(v) <= this.MAX) { out[k] = v; continue; }
      let i = 0, n = 0, cur = {};
      const flush = () => { out[i ? k + '_' + i : k] = { items: cur }; i++; cur = {}; n = 0; };
      for (const [id, it] of Object.entries(v.items)) { const z = this.size(it) + id.length + 8; if (n && n + z > this.MAX) flush(); cur[id] = it; n += z; }
      flush();
    }
    return out;
  },
  // gộp các mảnh lại, mục nào mới hơn thì giữ
  join(P) {
    const out = {};
    for (const [key, raw] of Object.entries(P)) {
      const k = key.replace(/_\d+$/, ''), v = this.dec(raw);
      if (!v.items) { out[k] = v; continue; }
      const t = out[k] || (out[k] = { items: {} });
      for (const [id, it] of Object.entries(v.items)) if (!t.items[id] || (it.u || 0) > (t.items[id].u || 0)) t.items[id] = it;
    }
    return out;
  },
  batches(P) {
    const out = []; let cur = {}, n = 0;
    for (const [k, v] of Object.entries(P)) { const z = this.size(v); if (n && n + z > 4e6) { out.push(cur); cur = {}; n = 0; } cur[k] = v; n += z; }
    if (n) out.push(cur);
    return out;
  }
};

const Sync = {
  mod: null, user: null, busy: false, last: 0, hashes: {}, err: '', timer: null,
  enabled() { return !!(self.FIREBASE_CONFIG && self.FIREBASE_CONFIG.apiKey); },
  async init() {
    if (!this.enabled()) return;
    try {
      this.mod = await import('./sync.js');
      this.mod.init(self.FIREBASE_CONFIG, u => { this.user = u; this.refreshBox(); if (u) this.run(); });
    } catch (e) { console.warn(e); this.err = 'Không tải được phần đồng bộ (đang offline?)'; }
    window.addEventListener('online', () => this.schedule(1000));
    // rời app thì gửi ngay phần chưa đồng bộ, không đợi hết thời gian chờ
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') this.schedule(500); else if (this.pending) { clearTimeout(this.timer); this.run(); } });
  },
  html() {
    if (!this.enabled()) return `<b>☁️ Đồng bộ iPhone ↔ MacBook</b><p class="small muted">Chưa bật. Dữ liệu đang lưu trên máy này; dùng “Tải file sao lưu” để chuyển sang máy khác.</p>`;
    if (!this.user) return `<b>☁️ Đồng bộ iPhone ↔ MacBook</b><p class="small muted">Đăng nhập bằng Gmail để dữ liệu tự đồng bộ giữa các máy và được lưu trữ an toàn.</p>
      <button class="btn primary block" onclick="Sync.login()">Đăng nhập bằng Google</button>${this.err ? `<p class="small" style="color:#c35f5f">${esc(this.err)}</p>` : ''}`;
    return `<div class="user">${this.user.photo ? `<img src="${esc(this.user.photo)}" referrerpolicy="no-referrer">` : '👤'}<div class="grow"><b>${esc(this.user.name || '')}</b><div class="small muted">${esc(this.user.email || '')}</div></div>
      <button class="btn sm ghost" onclick="Sync.logout()">Đăng xuất</button></div>
      <p class="small muted" id="syncst">${this.busy ? 'Đang đồng bộ…' : this.last ? 'Đã đồng bộ lúc ' + new Date(this.last).toLocaleTimeString('vi-VN') : ''}${this.err ? ` · <span style="color:#c35f5f">${esc(this.err)}</span>` : ''}</p>
      <button class="btn sm" onclick="Sync.run()">↻ Đồng bộ ngay</button>`;
  },
  refreshBox() { const b = $('#syncbox'); if (b) b.innerHTML = this.html(); const d = $('#syncdot'); if (d) d.textContent = this.user ? (this.err ? '⚠️' : '☁️') : ''; },
  async login() { this.err = ''; try { await this.mod.signIn(); } catch (e) { this.err = 'Đăng nhập không thành công: ' + (e.code || e.message); this.refreshBox(); } },
  async logout() { await this.mod.logOut(); this.user = null; this.refreshBox(); },
  schedule(ms = 6000) { if (!this.user) return; this.pending = true; clearTimeout(this.timer); this.timer = setTimeout(() => this.run(), ms); },
  parts() {
    const P = { meta: { settings: ST.settings, decks: ST.decks, daily: ST.daily, gstat: ST.gstat || {}, rstat: ST.rstat || {}, myrev: ST.myrev || {}, tstat: ST.tstat || {}, tstar: ST.tstar || {}, wdraft: ST.wdraft || {} }, tr: { items: {} }, gram: { items: ST.grammar || {} } };
    // Câu dịch TOPIK 1–2 ở phần tr, TOPIK 3 trở lên ở tr3; trắc nghiệm và từ tham khảo chia nhỏ (mỗi phần Firestore ≤ 1MB)
    for (const s of Object.values((ST.trans && ST.trans.sets) || {})) { const k = s.lv >= 3 ? 'tr3' : 'tr'; (P[k] = P[k] || { items: {} }).items[s.id] = s; }
    for (const s of Object.values(ST.quiz || {})) { const k = 'qz' + (s.idx % 4); (P[k] = P[k] || { items: {} }).items[s.id] = s; }
    for (const s of Object.values(ST.refv || {})) { const k = 'rv' + (s.idx % 2); (P[k] = P[k] || { items: {} }).items[s.id] = s; }
    if (LANG === 'ja') P.jx = { ksrs: ST.ksrs || {}, kmy: ST.kmy || {}, kprog: ST.kprog || {}, vids: ST.vids || {}, vf: ST.vf || {} };
    for (const r of Object.values(ST.readings || {})) { const k = 'rd' + ([...r.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 4); (P[k] = P[k] || { items: {} }).items[r.id] = r; }
    for (const w of Object.values(ST.words)) { const k = 'w' + (parseInt(w.id.slice(-2), 36) % 16 || 0).toString().padStart(2, '0'); (P[k] = P[k] || { items: {} }).items[w.id] = w; }
    return JSON.parse(JSON.stringify(P));
  },
  merge(remote) {
    let changed = false;
    const pick = (loc, rem) => { for (const [id, r] of Object.entries(rem || {})) { const l = loc[id]; if (!l) { loc[id] = r; changed = true; } else if ((r.u || 0) > (l.u || 0)) {
      // sửa ngay trên đối tượng cũ: trang đang mở (flashcard, bài tập) vẫn giữ đúng từ, chấm không bị mất
      for (const k of Object.keys(l)) delete l[k]; Object.assign(l, r); changed = true; } } };
    if (remote.meta) {
      pick(ST.decks, remote.meta.decks);
      // bộ có sẵn mỗi máy tự tạo một giờ khác nhau: lấy giờ sớm nhất, để hai máy không gửi qua gửi lại mãi
      for (const [id, r] of Object.entries(remote.meta.decks || {})) if (r.created < ST.decks[id].created) { ST.decks[id].created = r.created; changed = true; }
      const rs = remote.meta.settings; if (rs && (ST.fresh || (rs.u || 0) > (ST.settings.u || 0))) { ST.settings = Object.assign({}, DEFAULT_SETTINGS, rs); changed = true; }
      for (const [k, d] of Object.entries(remote.meta.daily || {})) {
        const l = ST.daily[k] || (ST.daily[k] = { n: 0, r: 0, t: 0, ok: 0 });
        for (const f of ['n', 'r', 't', 'ok', 'p', 'ms', 'xr', 'xn']) if ((d[f] || 0) > (l[f] || 0)) { l[f] = d[f]; changed = true; }
        // từ mới của ngày: máy nào chọn trước thì đứng trước, hai máy ra cùng một danh sách
        if (d.pick && d.pick.length) {
          const mine = l.pick || [], older = !mine.length || (d.pickAt || 9e15) < (l.pickAt || 9e15);
          const a = older ? d.pick : mine, pickd = a.concat((older ? mine : d.pick).filter(x => !a.includes(x)));
          if (pickd.join() !== mine.join()) { l.pick = pickd; changed = true; }
          const at = Math.min(d.pickAt || 9e15, l.pickAt || 9e15); if (at < 9e15) l.pickAt = at;
        }
      }
    }
    if (remote.meta && remote.meta.gstat) { ST.gstat = ST.gstat || {}; pick(ST.gstat, remote.meta.gstat); }
    if (remote.meta && remote.meta.myrev) { ST.myrev = ST.myrev || {}; pick(ST.myrev, remote.meta.myrev); }
    if (remote.meta && remote.meta.tstar) { ST.tstar = ST.tstar || {}; pick(ST.tstar, remote.meta.tstar); }
    if (remote.meta && remote.meta.wdraft) { ST.wdraft = ST.wdraft || {}; pick(ST.wdraft, remote.meta.wdraft); }
    if (remote.meta && remote.meta.tstat) { ST.tstat = ST.tstat || {}; pick(ST.tstat, remote.meta.tstat); }
    for (const k of ['tr', 'tr3']) if (remote[k]) { ST.trans = ST.trans || { sets: {} }; pick(ST.trans.sets, remote[k].items); }
    for (const [k, p] of Object.entries(remote)) { if (/^qz\d/.test(k)) pick(ST.quiz = ST.quiz || {}, p.items); if (/^rv\d/.test(k)) pick(ST.refv = ST.refv || {}, p.items); }
    if (remote.meta && remote.meta.rstat) { ST.rstat = ST.rstat || {}; pick(ST.rstat, remote.meta.rstat); }
    for (const [k, p] of Object.entries(remote)) if (/^rd\d/.test(k)) { ST.readings = ST.readings || {}; pick(ST.readings, p.items); }
    if (remote.jx) for (const f of ['ksrs', 'kmy', 'kprog', 'vids', 'vf']) { ST[f] = ST[f] || {}; pick(ST[f], remote.jx[f === 'vids' ? 'vids' : f]); }
    if (remote.gram) { ST.grammar = ST.grammar || {}; pick(ST.grammar, remote.gram.items); }
    // Từ: chữ/nghĩa lấy bản sửa sau cùng, lịch ôn lấy lượt ôn sau cùng (tính riêng, không đè nhau)
    for (const [k, p] of Object.entries(remote)) if (/^w\d/.test(k)) for (const [id, r] of Object.entries(p.items || {})) {
      const l = ST.words[id];
      if (!l) { ST.words[id] = r; changed = true; continue; }
      const newer = (r.u || 0) > (l.u || 0), mine = srsTime(l), theirs = srsTime(r);
      const srs = theirs > mine || (theirs === mine && newer) ? r.srs : l.srs;
      if (newer) { for (const f of Object.keys(l)) delete l[f]; Object.assign(l, r, { srs }); changed = true; }
      else if (theirs > mine) { l.srs = srs; changed = true; }
    }
    return changed;
  },
  async run() {
    if (this.busy) { this.again = true; return; }   // đang đồng bộ mà có thay đổi mới → đồng bộ thêm lần nữa sau đó
    if (!this.user || !navigator.onLine) return;
    this.busy = true; this.pending = false; this.err = ''; this.refreshBox();
    try {
      const uid = this.user.uid, now = await this.mod.list(uid, LC.part);
      for (const k of Object.keys(now)) if (LC.part ? !k.startsWith(LC.part) : k.includes('~')) delete now[k];
      // ST.sync ghi mỗi phần trên mạng đã gộp vào máy này: t = giờ sửa, h = dấu nội dung. Nằm trong ST để luôn khớp với dữ liệu đã lưu
      if (!ST.sync || ST.sync.uid !== uid) ST.sync = { uid, parts: {} };
      const seen = ST.sync.parts, need = Object.keys(now).filter(k => !seen[k] || seen[k].t !== now[k]);
      const got = need.length ? await this.mod.get(uid, need) : {}, raw = {};
      for (const [k, x] of Object.entries(got)) { raw[k.slice(LC.part.length)] = x.data; now[k] = x.time; }
      let changed = this.merge(SyncPack.join(raw));
      for (const [k, x] of Object.entries(got)) seen[k] = { t: x.time, h: SyncPack.hash(x.data) };
      if (need.length) save({ noSync: true });
      if (ST.fresh) { delete ST.fresh; save({ noSync: true }); }
      if (dedupeDecks() | repairState()) changed = true;
      const enc = {}; for (const [k, v] of Object.entries(this.parts())) enc[k] = SyncPack.enc(v);
      const loc = SyncPack.split(enc), push = {};
      const hs = {};
      for (const [k0, v] of Object.entries(loc)) { const k = LC.part + k0, h = SyncPack.hash(v); if (!now[k] || !seen[k] || seen[k].h !== h) { push[k] = v; hs[k] = h; } }
      for (const group of SyncPack.batches(push)) {
        const t = await this.mod.push(uid, group, now);
        for (const k of Object.keys(group)) seen[k] = { t: t[k], h: hs[k] };
        save({ noSync: true });
      }
      this.last = Date.now();
      // đang gõ thì không vẽ lại trang, kẻo mất ô nhập và bàn phím (iPad)
      const typing = document.activeElement && document.activeElement.matches('input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable="true"]');
      if (changed) {
        save({ noSync: true });
        if (window.studyRefresh && !Modal.isOpen()) window.studyRefresh();
        if (!typing && !document.body.classList.contains('studying') && !Modal.isOpen()) { const y = window.scrollY; route(); window.scrollTo(0, y); }
      }
    } catch (e) {
      if (/^(failed-precondition|aborted|already-exists)$/.test(e.code)) this.again = true;   // máy khác vừa ghi: lấy bản mới về rồi gửi lại
      else if (e.code === 'resource-exhausted') { this.err = 'Đã hết mức đồng bộ miễn phí, sẽ tự thử lại sau. Dữ liệu vẫn lưu trên máy này, đừng xoá bộ nhớ.'; this.schedule(1800000); }
      else { console.error(e); this.err = 'Lỗi đồng bộ: ' + (e.code || e.message); this.schedule(30000); }   // thử lại sau
    }
    this.busy = false; this.refreshBox();
    if (this.again) { this.again = false; this.schedule(1000 + Math.random() * 2000); }
  }
};
window.Sync = Sync;   // save() trong core.js gọi qua window.Sync; thiếu dòng này thì không tự gửi dữ liệu lên mạng

/* Cập nhật web ngay: tải lại mọi tệp từ mạng rồi mở lại app */
async function updateApp(btn) {
  if (btn) { btn.disabled = true; btn.textContent = 'Đang cập nhật…'; }
  try {
    if (Sync.user && Sync.run) { try { await Sync.run(); } catch (e) {} }
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) { try { await reg.update(); } catch (e) {} }
    const files = ['index.html', 'sw.js', 'style.css', ...[...document.scripts].map(s => s.getAttribute('src')).filter(Boolean)];
    await Promise.all(files.map(f => fetch(f, { cache: 'reload' }).catch(() => {})));
    if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('tv-') && k !== 'tv-img').map(k => caches.delete(k))); }
  } catch (e) { console.warn(e); }
  location.reload();
}
