/* Đọc file txt kiểu Anki (tách bằng Tab). Cột: từ | nghĩa | ví dụ 1 | ví dụ 2 | ví dụ 3 | [từ ghép] | [TOPIK] | [ảnh] */
(function (g) {
  const ZHM = typeof LANG !== 'undefined' && LANG === 'zh';   // bản tiếng Trung: "chữ đích" là chữ Hán
  const ENM = typeof LANG !== 'undefined' && LANG === 'en';   // bản tiếng Anh: chữ Latin không dấu tiếng Việt
  const JAM = typeof LANG !== 'undefined' && LANG === 'ja';   // bản tiếng Nhật: kana và Kanji
  const VIETD = /[À-ỹđĐ]/;
  const HANGUL = ZHM ? /[\u3400-\u9fff]/ : ENM ? { test: t => /[A-Za-z]/.test(t) && !VIETD.test(t) && !/[\u3400-\u9fff가-힣]/.test(t) } : JAM ? /[\u3040-\u30ff\u3400-\u9fff]/ : /[ㄱ-ㆎ가-힣]/;
  const LVRE = ZHM ? /^((topik|hsk)\s*)?[1-9]$/i : ENM ? /^(cefr\s*)?[abc][12]$/i : JAM ? /^(jlpt\s*)?n[1-5]$/i : /^(topik\s*)?[1-6]$/i;
  const lvNum = t => JAM ? 6 - +((String(t).match(/[1-5]/) || [6])[0]) : ENM ? (['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf((String(t).match(/[abc][12]/i) || [''])[0].toUpperCase()) + 1) : Math.min(ZHM ? 7 : 6, +(String(t).match(ZHM ? /[1-9]/ : /[1-6]/) || [0])[0]);
  const IPARE = /^\/[^/]+\/$|^\[[^\]]+\]$/;
  const PYRE = /^[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüê\s'’·-]+$/;
  const LATIN = /[A-Za-zÀ-ỹ]/;

  function clean(s) {
    return (s || '').replace(/<br\s*\/?>/gi, ' – ').replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '')
      .replace(/^"|"$/g, '').replace(/\s+/g, ' ').trim();
  }

  // Tách "câu Hàn – câu Việt" với nhiều kiểu dấu khác nhau
  // Tiếng Anh: "English sentence. – Câu tiếng Việt" / "English (Việt)" / không có dấu tách
  function splitExEn(s) {
    const p = s.match(/^(.*?[A-Za-z][^()]*?)\s*\(([^()]*[À-ỹđĐ][^()]*)\)\s*\.?$/);
    if (p && !VIETD.test(p[1])) return { ko: p[1].trim(), vi: p[2].trim() };
    const m = s.split(/\s+[–—|]\s+|\s+-\s+|\s*=>\s*|\s*\/\/\s*/);
    if (m.length >= 2) { const k = m.findIndex(x => VIETD.test(x)); if (k > 0) return { ko: m.slice(0, k).join(' – ').trim(), vi: m.slice(k).join(' – ').trim() }; }
    const i = s.search(VIETD); if (i < 0) return { ko: s, vi: '' };
    const b = s.slice(0, i); const j = Math.max(b.lastIndexOf('. '), b.lastIndexOf('? '), b.lastIndexOf('! '));
    if (j > 0) return { ko: s.slice(0, j + 1).trim(), vi: s.slice(j + 1).trim() };
    return { ko: '', vi: s };
  }
  function splitExample(raw) {
    const s = clean(raw);
    if (!s) return null;
    if (ENM) return splitExEn(s);
    // Kiểu "(bản dịch)" ở cuối
    const p = s.match(ZHM || JAM ? /^(.*[\u3040-\u30ff\u3400-\u9fff][^()]*?)\s*\(([^()]*[A-Za-zÀ-ỹ][^()]*)\)\s*\.?$/ : /^(.*[가-힣][^()]*?)\s*\(([^()]*[A-Za-zÀ-ỹ][^()]*)\)\s*\.?$/);
    if (p && !HANGUL.test(p[2])) return { ko: p[1].trim(), vi: p[2].trim() };
    // Tìm chữ Hàn cuối cùng
    let last = -1;
    for (let i = 0; i < s.length; i++) if (HANGUL.test(s[i])) last = i;
    if (last < 0) return { ko: '', vi: s };
    let j = last + 1;
    while (j < s.length && /[.?!…~"'”’)\]」』,。！？；：、）》]/.test(s[j])) j++;
    const ko = s.slice(0, j).trim();
    let vi = s.slice(j).replace(/^[\s\-–—:|/=>.]+/, '').trim();
    vi = vi.replace(/^\((.*)\)$/, '$1').trim();
    return { ko, vi };
  }

  function splitMeaning(raw) {
    const s = clean(raw);
    const parts = s.split(/\s+--\s+|\s+—\s+(?=[一-鿿])|\s*\|\s*/).map(x => x.trim()).filter(Boolean);
    const out = { vi: '', zh: '', en: '' };
    for (const p of parts) {
      if (!ZHM && /[一-鿿]/.test(p) && !/[À-ỹ]/.test(p) && !out.zh) out.zh = p;
      else if (!out.vi) out.vi = p;
      else if (/^[\x00-\x7F]+$/.test(p) && !out.en) out.en = p;
      else out.vi += ' — ' + p;
    }
    return out;
  }

  function splitWord(raw) {
    const s = clean(raw);
    const m = s.match(/^(.+?)\s*[(（]([^)）]*)[)）]\s*$/);
    if (ENM) { const ip = s.match(/^(.+?)\s*(\/[^/]+\/|\[[^\]]+\])\s*(.*)$/); if (ip && HANGUL.test(ip[1])) { const r = splitWord(ip[1] + (ip[3] ? ' ' + ip[3] : '')); r.ipa = ip[2].replace(/^\[|\]$/g, '/'); return r; } }
    if (m && HANGUL.test(m[1])) return { word: m[1].trim(), form: m[2].trim() };
    return { word: s, form: '' };
  }

  const HAN = /[一-鿿]/, VIET = /[À-ỹđĐ]/;
  // Nhận diện hàng tiêu đề (nếu có) để biết cột nào là gì
  const HEAD = [
    ['py', /pinyin|phiên âm|拼音|cách đọc|kana|furigana/i], ['compounds', /ghép|cụm|compound|합성|搭配|词组/i], ['topik', /topik|hsk|cấp|level|급|等级/i], ['image', /ảnh|hình|image|picture/i],
    ['exvi', /dịch|translation|nghĩa câu|nghĩa ví dụ|번역|翻译/i], ['ex', /ví dụ|vi du|example|예문|câu|例句/i],
    ['ipa', /^ipa$|phát âm|pronunciation/i],
    ['zh', ZHM ? /^\b$/ : /trung|chinese|中|hoa/i], ['en', ENM ? /định nghĩa|definition/i : /anh|english|영어|英/i], ['vi', /việt|nghĩa|meaning|vietnam|뜻|意思|释义/i],
    ['form', /chia|dạng|form|활용/i], ['word', /từ|word|vocab|단어|어휘|korean|hàn|trung|chinese|chữ hán|词|单词|汉字|成语/i]
  ];
  function headerMap(cells) {
    if (ENM) { const m = cells.map(c => { const t = clean(c); if (!t) return null; const h = HEAD.find(([, re]) => re.test(t)); return h ? h[0] : ''; }); return m.includes('word') && !m.includes('') && m.filter(Boolean).length >= 2 ? m : null; }
    if (!cells.length || cells.some(c => HANGUL.test(c) && !(ZHM ? /^\s*(词|词语|单词|生词|拼音|意思|释义|例句|翻译|英文|英语|等级|成语|汉字|搭配|词组)/ : /[가-힣]{0,2}(단어|어휘|예문|번역|뜻|영어|급|활용|합성)/).test(c))) return null;
    const map = cells.map(c => { const t = clean(c); if (!t) return null; const h = HEAD.find(([, re]) => re.test(t)); return h ? h[0] : null; });
    return map.filter(Boolean).length >= 2 && map.includes('word') ? map : null;
  }
  function rowFromHeader(map, cells) {
    const r = { word: '', form: '', vi: '', zh: '', en: '', ex: [], compounds: '', topik: 0, image: '' };
    const exs = [], exvi = [];
    map.forEach((k, i) => {
      const t = clean(cells[i]); if (!k || !t) return;
      if (k === 'word') { const w = splitWord(t); r.word = w.word; if (w.form) r.form = w.form; if (w.ipa) r.ipa = w.ipa; }
      else if (k === 'ipa') r.ipa = '/' + t.replace(/^[\/\[]|[\/\]]$/g, '') + '/';
      else if (k === 'vi') { if (r.vi) r.vi += ' — ' + t; else { const m = splitMeaning(t); r.vi = m.vi; r.zh = r.zh || m.zh; r.en = r.en || m.en; } }
      else if (k === 'ex') exs.push(t);
      else if (k === 'exvi') exvi.push(t);
      else if (k === 'topik') r.topik = lvNum(t);
      else r[k] = r[k] || t;
    });
    exs.forEach((t, n) => { const e = splitExample(t); if (!e) return; if (exvi[n] && (!e.vi || !e.ko)) { e.ko = e.ko || t; e.vi = exvi[n]; } if (e.ko) r.ex.push(e); });
    r.ex = r.ex.slice(0, 3);
    return r;
  }
  // Không có tiêu đề: đoán theo nội dung từng ô
  function rowGuessEn(cols) {
    const w = splitWord(cols[0]);
    const m = splitMeaning(cols[1]);
    if (m.en && !m.vi) { m.vi = m.en; m.en = ''; }
    const ex = [], extra = []; const rest = cols.slice(2).map(clean);
    for (let k = 0; k < rest.length; k++) {
      const t = rest[k]; if (!t) continue;
      if (/^https?:\/\/|^data:image/.test(t)) { extra.push(t); continue; }
      if (LVRE.test(t) || IPARE.test(t)) { extra.push(t); continue; }
      const words = t.split(/\s+/).length, viet = VIETD.test(t);
      if (!viet && /[,;]/.test(t) && !/[.?!]$/.test(t) && t.split(/[,;]/).every(x => x.trim().split(/\s+/).length <= 4)) { extra.push(t); continue; }   // danh sách cụm từ
      if (!viet && words >= 3 && ex.length < 3) {   // câu tiếng Anh; cột sau là tiếng Việt thì ghép
        if (rest[k + 1] && VIETD.test(rest[k + 1]) && !HANGUL.test(rest[k + 1].split(/[.?!]\s/)[0])) { ex.push({ ko: t, vi: rest[k + 1] }); k++; } else ex.push(splitExEn(t));
        continue;
      }
      if (viet && /[A-Za-z]{2,}.*\s.*\s/.test(t) && ex.length < 3 && splitExEn(t).ko) { ex.push(splitExEn(t)); continue; }
      if (/[一-鿿]/.test(t) && !viet && !m.zh) { m.zh = t; continue; }
      if (viet && !m.vi) { m.vi = t; continue; }
      extra.push(t);
    }
    let compounds = '', topik = 0, image = '';
    for (const t of extra) {
      if (/^https?:\/\/|^data:image/.test(t)) image = t;
      else if (LVRE.test(t)) topik = lvNum(t);
      else if (IPARE.test(t)) { if (!w.ipa) w.ipa = '/' + t.slice(1, -1) + '/'; }
      else if (!compounds) compounds = t;
    }
    return { word: w.word, form: w.form, ipa: w.ipa || '', vi: m.vi, zh: m.zh, en: m.en, ex: ex.filter(x => x && x.ko), compounds, topik, image };
  }
  function rowGuess(cols) {
    if (ENM) return rowGuessEn(cols);
    const w = splitWord(cols[0]);
    const m = splitMeaning(cols[1]);
    const ex = [], extra = [];
    const rest = cols.slice(2).map(clean);
    for (let k = 0; k < rest.length; k++) {
      const t = rest[k]; if (!t) continue;
      const hasK = HANGUL.test(t), hasL = LATIN.test(t);
      if (hasK && !hasL && ex.length < 3 && rest[k + 1] && !HANGUL.test(rest[k + 1]) && LATIN.test(rest[k + 1])) { ex.push({ ko: t, vi: rest[k + 1] }); k++; continue; }   // cột Hàn + cột Việt riêng
      if (ex.length < 3 && hasK && hasL) { ex.push(splitExample(t)); continue; }
      if (!hasK && HAN.test(t) && !VIET.test(t) && !m.zh) { m.zh = t; continue; }
      if (!hasK && /^[\x00-\x7F]+$/.test(t) && /[A-Za-z]{2}/.test(t) && !/^https?:/.test(t) && !LVRE.test(t) && !m.en) { m.en = t; continue; }
      if (!hasK && VIET.test(t) && !m.vi) { m.vi = t; continue; }
      extra.push(t);
    }
    let compounds = '', topik = 0, image = '';
    for (const t of extra) {
      if (/^https?:\/\/|^data:image/.test(t)) image = t;
      else if (LVRE.test(t)) topik = lvNum(t);
      else if (ENM && IPARE.test(t) && !w.ipa) w.ipa = '/' + t.slice(1, -1) + '/';
      else if (!compounds) compounds = t;
      else if (ex.length < 3) ex.push(splitExample(t));
    }
    return { word: w.word, form: w.form, ipa: w.ipa || '', vi: m.vi, zh: m.zh, en: m.en, ex: ex.filter(Boolean), compounds, topik, image };
  }
  // Bảng (mỗi hàng là mảng ô) → danh sách từ
  function parseTable(table) {
    const rows = []; let map = null;
    for (const raw of table) {
      const cells = raw.map(c => String(c ?? '').replace(/\r?\n/g, ' <br> '));
      if (!cells.some(c => c.trim())) continue;
      if (!rows.length && !map) { const h = headerMap(cells); if (h) { map = h; continue; } }
      if (String(cells[0] || '').startsWith('#')) continue;
      const r = map ? rowFromHeader(map, cells) : (cells.length >= 2 ? rowGuess(cells) : null);
      if (!r || !r.word || !HANGUL.test(r.word)) continue;
      if (ZHM && r.form && PYRE.test(r.form) && !r.py) { r.py = r.form; r.form = ''; }   // 贸易 (màoyì) → pinyin
      if (JAM) { const k = r.py || r.form; if (k && /^[\u3040-\u30ff・\s]+$/.test(k)) { r.kana = k; if (k === r.form) r.form = ''; } delete r.py; }   // 予約 (よやく) → cách đọc
      rows.push(r);
    }
    return rows;
  }
  function parseDeck(text) {
    const lines = text.replace(/^﻿/, '').split(/\r?\n/);
    return parseTable(lines.map(l => l.split('\t')));
  }
  // CSV: tự nhận dấu phẩy, chấm phẩy hoặc Tab; hỗ trợ ô có ngoặc kép và xuống dòng
  function parseCSV(text) {
    text = text.replace(/^﻿/, '');
    const first = text.split(/\r?\n/, 1)[0];
    const cnt = ch => first.split(ch).length;
    const sep = [['\t', cnt('\t')], [';', cnt(';')], [',', cnt(',')]].sort((a, b) => b[1] - a[1])[0][0];
    const out = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"' && !cell) q = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); out.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); out.push(row); }
    return parseTable(out);
  }

  function deckNameFromFile(name) {
    const base = (name || 'Bộ từ').replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim();
    const m = base.match(/(?:day|ngày)\s*-?\s*(\d+)/i);
    return m ? 'Day ' + m[1] : base;
  }

  g.KParser = { parseDeck, parseCSV, parseTable, splitExample, splitMeaning, splitWord, deckNameFromFile };
  if (typeof module !== 'undefined') module.exports = g.KParser;
})(typeof self !== 'undefined' ? self : globalThis);
