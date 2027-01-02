/* ===== Thêm từ vựng riêng lẻ bằng văn bản (chị chốt 02/01/2027, làm giống Thêm ngữ pháp) =====
   Mỗi từ một đoạn, mỗi dòng "Nhãn: nội dung". Ví dụ viết "câu = bản dịch" hoặc bản dịch ở dòng dưới.
   Viết tắt "từ = nghĩa" (mỗi dòng một từ), nhãn không dấu, thiếu nhãn, dán từ bảng (Tab) đều đọc được. */
'use strict';
const VocabAdd = {
  rows: [], dest: '',
  SAMPLE: {
    ko: `Từ: 예약하다
Nghĩa: đặt trước
Tiếng Trung: 预订
Tiếng Anh: to reserve
Ví dụ: 식당을 예약했어요. = Tôi đã đặt bàn ở nhà hàng.
Ví dụ: 표를 미리 예약하세요. = Hãy đặt vé trước nhé.
Ví dụ: 호텔을 예약하고 싶어요. = Tôi muốn đặt khách sạn.
Từ ghép: 예약 취소 (huỷ đặt trước)
Đồng nghĩa: 예매하다
Cấp: 3`,
    zh: `Từ: 预订
Pinyin: yùdìng
Nghĩa: đặt trước
Tiếng Anh: to reserve
Ví dụ: 我预订了两张机票。 = Tôi đã đặt hai vé máy bay.
Ví dụ: 请提前预订房间。 = Vui lòng đặt phòng trước.
Ví dụ: 这家餐厅需要预订。 = Nhà hàng này cần đặt chỗ trước.
Từ ghép: 预订酒店 (đặt khách sạn)
Đồng nghĩa: 预约
Cấp: 5`,
    ja: `Từ: 予約
Cách đọc: よやく
Nghĩa: sự đặt trước
Ví dụ: ホテルを予約しました。 = Tôi đã đặt khách sạn.
Ví dụ: 予約をお願いします。 = Cho tôi đặt chỗ.
Ví dụ: レストランの予約を忘れました。 = Tôi đã quên đặt chỗ nhà hàng.
Từ ghép: 予約席 (chỗ đã đặt)
Cấp: N4`,
    en: `Từ: reserve
IPA: /rɪˈzɜːrv/
Nghĩa: đặt trước
Ví dụ: I reserved a table for two. = Tôi đã đặt bàn cho hai người.
Ví dụ: Please reserve a room in advance. = Vui lòng đặt phòng trước.
Ví dụ: Can I reserve a seat online? = Tôi có thể đặt chỗ qua mạng không?
Từ ghép: reserve a seat (đặt chỗ)
Đồng nghĩa: book
Cấp: B1`
  },
  get sample() { return this.SAMPLE[LANG]; },
  // Mẫu trống: còn nguyên nhãn, bỏ nội dung
  get blank() { return this.sample.split('\n').map(l => l.replace(/:.*/, ': ') + (/^Ví dụ/.test(l) ? ' = ' : '')).join('\n'); },
  LABEL: [
    ['word', /^(tu|tu vung|tu moi|word|vocab|단어|어휘|词|词语|生词|单词|単語|言葉|thanh ngu|cum tu)( \d+)?$/],
    ['py', /^(pinyin|phien am|cach doc|doc|kana|hiragana|furigana|ipa|phat am|拼音|읽기|読み方)$/], ['hv', /^(han viet|am han viet)$/],
    ['vi', /^(nghia|y nghia|nghia tieng viet|tieng viet|viet|meaning|뜻|의미|意思|意味)$/], ['zh', /^(tieng trung|nghia tieng trung|trung|hoa|tieng hoa|中文|중국어)$/], ['en', /^(tieng anh|nghia tieng anh|anh|english|영어|英文|英語)$/],
    ['form', /^(dang chia|cach chia|chia|dang khac|활용)$/], ['ex', /^(vi du|vd|ex|example|cau vi du|예문|例句|例文|例)( \d+)?$/], ['tr', /^(dich|ban dich|nghia cau|nghia vi du|dich cau)$/],
    ['comp', /^(tu ghep|cum tu hay dung|ket hop|collocations?|tu ghep,? cum tu|합성어|搭配)$/], ['syn', /^(dong nghia|tu dong nghia|synonyms?|유의어|近义词|類義語)$/],
    ['lv', /^(cap|cap do|trinh do|topik|hsk|jlpt|cefr|level)$/], ['note', /^(ghi chu|luu y|note)$/], ['origin', /^(xuat xu|nguon goc|dien tich|出处)$/]
  ],
  // Có chữ của tiếng đang học (tiếng Anh: chữ Latin không dấu tiếng Việt)
  FL(t) { return LANG === 'en' ? /[A-Za-z]/.test(t) && !/[À-ỹđĐ]/.test(t) : LC.re.test(t); },
  level(s) { s = String(s); if (LANG === 'en') return CEFR.indexOf((s.match(/[abc][12]/i) || ['?'])[0].toUpperCase()) + 0 || 0; const n = +((s.match(/[1-9]/) || [0])[0]); return !n ? 0 : LANG === 'ja' ? (n < 6 ? 6 - n : 0) : Math.min(LC.lvMax, n); },
  ex(line) {
    line = line.trim(); const k = line.search(/\s*[=\t|]\s*/), a = k < 0 ? '' : line.slice(0, k).trim(), b = k < 0 ? '' : line.slice(k).replace(/^\s*[=\t|]+>?\s*/, '').trim();
    if (k >= 0) return { ko: a, vi: b };
    if (!this.FL(line) && LANG !== 'en') return { ko: '', vi: line };
    const e = KParser.splitExample(line) || {}; return { ko: e.ko || '', vi: e.vi || '' };
  },
  parse(text) {
    text = String(text || '').replace(/^\uFEFF/, '').replace(/\r/g, '').normalize('NFC');
    const lines = text.split('\n'), full = lines.filter(l => l.trim());
    if (full.filter(l => l.includes('\t')).length > full.length / 2) return KParser.parseDeck(text);
    const out = []; let cur = null, f = '', gap = false;
    const start = t => { cur = { word: '', form: '', vi: '', zh: '', en: '', ex: [], comp: '', syn: '' }; out.push(cur); f = 'word'; title(t); };
    const title = t => { const w = KParser.splitWord(t); cur.word = w.word || ''; if (w.ipa) cur.py = w.ipa; if (w.form) { if (LANG === 'zh' && !this.FL(w.form) || LANG === 'ja') cur.py = w.form; else cur.form = w.form; } };
    const add = (k, v) => { cur[k] = cur[k] ? cur[k] + (k === 'vi' ? '; ' : ', ') + v : v; };
    const addEx = s => { const e = this.ex(s), last = cur.ex[cur.ex.length - 1]; if (e.ko) cur.ex.push(e); else if (e.vi && last) last.vi = last.vi ? last.vi + ' ' + e.vi : e.vi; };
    // Câu (không phải từ): có dấu kết câu, hoặc dài và chứa từ đang nhập
    const sent = s => { const a = s.split(/\s*[=\t|]\s*|\s+[–—:：-]\s+/)[0]; return this.FL(a) && (/[.?!。？！…]["”』」)]?$/.test(a) || /[.?!。？！]["”』」)]?\s/.test(a) || !!cur && !gap && (LANG === 'zh' || LANG === 'ja' ? a.length > 6 : a.split(/\s+/).length > 3)); };
    for (const raw of lines) {
      const line = raw.replace(/^[\s•●▪■*#>]+|[\s*]+$/g, '').replace(/^[-–]\s+/, ''); if (!line) { gap = true; continue; }
      const m = line.match(/^(?:\d+[.)]\s*)?([^:：=]{1,24}?)\s*[:：]\s*(.*)$/), key = m && fold(m[1]).trim(); let lab = key && this.LABEL.find(([, re]) => re.test(key));
      if (!lab && key && key === fold(LC.name)) lab = ['word'];
      if (lab && (lab[0] === 'zh' && LANG === 'zh' || lab[0] === 'en' && LANG === 'en')) lab = ['word'];
      if (lab) {
        const v = m[2].trim(); gap = false;
        if (lab[0] === 'word') { start(v); continue; }
        f = lab[0]; if (!cur || !v) continue;
        if (f === 'ex') addEx(v); else if (f === 'tr') { const l = cur.ex[cur.ex.length - 1]; if (l) l.vi = l.vi || v; } else if (f === 'lv') cur.topik = this.level(v); else if (f === 'vi') { const p = LANG === 'ko' ? KParser.splitMeaning(v) : { vi: v }; add('vi', p.vi || v); if (p.zh) cur.zh = cur.zh || p.zh; if (p.en) cur.en = cur.en || p.en; } else add(f, v);
        continue;
      }
      const head = line.replace(/^\d+[.)]\s*/, '');
      if (cur && !cur.word && f === 'word') { title(head); gap = false; continue; }
      const p = head.split(/\s*[:：=–—]\s*|\s+-\s+/), isWord = this.FL(p[0]) && !sent(head);
      // "từ = nghĩa": luôn là từ mới; từ đứng một mình: chỉ khi mở đầu hoặc cách một dòng trống
      if (isWord && (p.length > 1 && p[1] && f !== 'ex' || !cur || gap || cur.short && !cur.ex.length)) { start(p[0]); cur.vi = p.slice(1).join(' – ').trim(); cur.short = 1; gap = false; continue; }
      gap = false; if (!cur) continue;
      if (sent(head) || f === 'ex') { f = 'ex'; addEx(head); continue; }
      if (!cur.vi) { cur.vi = head; f = 'vi'; } else if (f === 'note') add('note', head); else if (!this.FL(head)) add('vi', head);
    }
    return out.filter(w => w.word && this.FL(w.word)).map(({ short, comp, syn, py, ...w }) => {
      w.more = w.ex.length > 3; w.ex = w.ex.slice(0, 3); w.compounds = [comp, syn && 'Đồng nghĩa: ' + syn].filter(Boolean).join('; ');
      if (py) { if (LANG === 'zh') w.py = py; else if (LANG === 'ja') w.kana = py; else if (LANG === 'en') w.ipa = '/' + py.replace(/^[\/\[]|[\/\]]$/g, '') + '/'; }
      return w;
    });
  },

  /* ---------- Khung nhập ---------- */
  decks() {
    const ok = d => !/^dk/.test(d.id) && d.id !== NEW_DECK || d.id === this.dest, all = decksSorted().filter(ok);
    if (LANG === 'ko') return [['', all]];
    if (LANG === 'zh') return VGROUPS.map(([k, , n]) => [n, all.filter(d => d.id !== NEW_DECK && vgOf(d) === k)]).reverse();
    return [['', all.filter(d => d.kind !== 'idiom').reverse()], [IDM.name, all.filter(d => d.kind === 'idiom')]];
  },
  newName() {
    if (LANG !== 'ko') return 'Từ tự thêm';
    return 'Day ' + (Math.max(0, ...decksSorted().map(d => /^(day|ngày)\s*\d+/i.test(d.name) ? deckNum(d.name) : 0)) + 1);
  },
  open(deck, text) {
    let last = ''; try { last = localStorage.getItem('tv-vadd-' + LANG) || ''; } catch (e) { }
    const live = id => id && ST.decks[id] && !ST.decks[id].del; this.dest = live(deck) ? deck : live(last) ? last : '';
    const G = this.decks().filter(g => g[1].length);
    if (!this.dest && LANG === 'ko' && G[0]) this.dest = G[0][1][0].id;
    const opt = d => `<option value="${d.id}" ${d.id === this.dest ? 'selected' : ''}>${esc(d.name)}</option>`;
    Modal.open(`<h3>Thêm từ vựng</h3>
      <div class="field"><label>Dán hoặc gõ theo mẫu, thêm nhiều từ thì cách nhau một dòng trống</label>
        <textarea class="inp ko gp-x" id="va_x" rows="11" placeholder="${esc(this.sample)}" oninput="VocabAdd.show()"></textarea></div>
      <div class="row wrap" style="gap:8px"><button class="btn sm" onclick="VocabAdd.tpl()">Điền mẫu</button><button class="btn sm" onclick="VocabAdd.copy()">Chép mẫu</button><button class="btn sm" onclick="Importer.pick()">📄 Chọn file</button></div>
      <div class="field" style="margin-top:12px"><label>Thêm vào</label><select class="inp" id="va_d" onchange="VocabAdd.show()"><option value="+" ${this.dest ? '' : 'selected'}>＋ ${LC.Unit} mới…</option><option value="${NEW_DECK}" ${this.dest === NEW_DECK ? 'selected' : ''}>Từ vựng mới (chỉ lưu, không vào lịch học)</option>${G.map(([n, ds]) => n ? `<optgroup label="${esc(n)}">${ds.map(opt).join('')}</optgroup>` : ds.filter(d => d.id !== NEW_DECK).map(opt).join('')).join('')}</select>
        <input class="inp" id="va_n" style="margin-top:6px" placeholder="Tên ${LC.unit} mới" value="${esc(this.newName())}"></div>
      <label class="switch"><span>Tự điền phần còn thiếu<br><span class="small muted">Nghĩa, bản dịch câu ví dụ, cấp ${LC.lv}. Cần mạng</span></span><input type="checkbox" class="tog" id="va_a" checked onchange="VocabAdd.show()"></label>
      <div id="va_p" class="gp-p"></div>
      <div class="row" style="margin-top:12px"><button class="btn primary block grow" id="va_ok" onclick="VocabAdd.commit()" disabled>Thêm</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>`);
    $('.modal-bg').dataset.sticky = '1';
    $('#va_x').value = text || ''; this.show();
  },
  tpl() {
    const x = $('#va_x'), pre = x.value.trim() ? x.value.trim() + '\n\n' : ''; x.value = pre + this.blank; this.show();
    const at = pre.length + this.blank.indexOf('\n'); x.focus(); x.setSelectionRange(at, at);
  },
  async copy() { try { await navigator.clipboard.writeText(this.sample); } catch (e) { const t = document.createElement('textarea'); t.value = this.sample; $('.modal').appendChild(t); t.select(); document.execCommand('copy'); t.remove(); } toast('Đã chép mẫu'); },
  show() {
    const t = $('#va_x').value, d = $('#va_d').value, auto = $('#va_a').checked; $('#va_n').hidden = d !== '+';
    const seen = new Map(); this.parse(t).forEach(r => seen.set(r.word, r)); const rows = this.rows = [...seen.values()];   // từ lặp: giữ lần viết sau
    const ok = $('#va_ok'); ok.disabled = !rows.length; ok.textContent = rows.length ? `Thêm ${rows.length} từ` : 'Thêm';
    const by = new Map(); allWords().forEach(w => by.set(w.word, [...(by.get(w.word) || []), w]));
    const info = r => { const has = by.get(r.word) || [], here = has.find(w => w.deck === d); return [r.py || r.kana || r.ipa, r.ex.length + ' ví dụ' + (r.more ? ' (lấy 3 câu đầu)' : ''), r.topik && lvLabel(r.topik), here ? 'cập nhật thẻ đã có' : has.length && 'đã có ở ' + ST.decks[has[0].deck].name].filter(Boolean).join(' · '); };
    $('#va_p').innerHTML = rows.length ? rows.slice(0, 30).map(r => `<div class="gp-r"><span class="grow"><b class="ko">${esc(r.word)}</b> <span class="muted">${esc(r.vi || (auto ? 'nghĩa sẽ tự điền' : 'chưa có nghĩa'))}</span><small>${esc(info(r))}</small></span></div>`).join('') + (rows.length > 30 ? `<div class="small muted">và ${rows.length - 30} từ nữa</div>` : '')
      : t.trim() && t.trim() !== this.blank.trim() ? '<div class="small" style="color:#c35f5f">Chưa thấy từ nào. Dòng đầu mỗi đoạn viết: Từ: …</div>' : '';
  },
  commit() {
    this.show(); const rows = this.rows; if (!rows.length) return;
    let id = $('#va_d').value; const auto = $('#va_a').checked, name = $('#va_n').value.trim() || this.newName();
    if (id === '+') { const same = decksSorted().find(d => d.name.toLowerCase() === name.toLowerCase()); id = same ? same.id : addDeck(name, [], true).id; }
    else if (id === NEW_DECK) newDeck();
    const d = ST.decks[id], old = wordsOf(id), by = new Map(old.map(w => [w.word, w])); let idx = Math.max(-1, ...old.map(w => w.idx || 0)), n = 0, up = 0; const got = [];
    for (const { more, note, hv, ...r } of rows) {
      let w = by.get(r.word);
      if (w) {   // đã có trong bộ: chỉ thay phần chị có ghi, giữ tiến độ học
        for (const k of ['form', 'vi', 'zh', 'en', 'compounds', 'origin']) if (r[k]) w[k] = r[k];
        if (r.ex.length) w.ex = r.ex.map(e => ({ ...e })); if (r.topik) { w.topik = r.topik; w.topikGuess = false; }
        if (r.py) { w.py = r.py; w.pyFix = 1; } if (r.kana) { w.kana = r.kana; w.kanaFix = 1; } if (r.ipa) { w.ipa = r.ipa; w.ipaFix = 1; } up++;
      } else { w = makeWord(id, r, ++idx); ST.words[w.id] = w; n++; }
      if (note) w.note = note; if (hv) w.hv = hv; touch(w); got.push(w);
    }
    // Ngày đã đánh dấu xong mà thêm từ mới: bỏ dấu xong để từ mới được học như từ mới, các từ cũ giữ nguyên lịch ôn
    const undone = n && d.done; if (undone) d.done = false;
    touch(d); save(); try { localStorage.setItem('tv-vadd-' + LANG, id); } catch (e) { }
    Modal.close(); toast([n && `Đã thêm ${n} từ vào ${d.name}`, up && `cập nhật ${up} từ`, undone && 'đã bỏ dấu "xong"'].filter(Boolean).join(' · '), 3000);
    if (this.at(id)) route(); else go('deck/' + id);
    if (auto) this.fill(got);
  },
  at(id) { return location.hash.replace(/^#\/?/, '') === 'deck/' + id; },
  // Điền phần còn thiếu sau khi đã lưu: không mạng thì bỏ qua, từ vẫn nằm trong bộ. Không đụng vào chỗ đã có chữ
  async fill(ws) {
    let k = 0; try { if (LX && LX.loadDict) await LX.loadDict(); } catch (e) { }
    const put = async (o, f, from, to, low) => { if (o[f] || !from) return; try { const v = await translate(from, to); if (v && !o[f]) { o[f] = low ? v.toLowerCase() : v; k++; } } catch (e) { } };
    for (const w of ws) {
      const before = JSON.stringify(w), q = w.word.replace(/[（(].*?[)）]/g, '').trim(); if (LX) LX.fill(w);
      await put(w, 'vi', q, 'vi', 1); if (LANG !== 'en' && !isIdiom(w)) await put(w, 'en', q, 'en', 1); if (LANG === 'ko') await put(w, 'zh', q, 'zh-CN');
      for (const e of w.ex) await put(e, 'vi', e.ko, 'vi');
      if (!w.imgq && w.en) w.imgq = w.en; if (JSON.stringify(w) !== before && !w.del) touch(w);
    }
    save(); if (k && ws[0] && this.at(ws[0].deck) && !$('.modal')) route();
  }
};
