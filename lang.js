/* ===== Nhiều ngôn ngữ: chọn tiếng (nút cờ), cấu hình từng tiếng, công cụ tiếng Trung ===== */
'use strict';
const LANG = (() => { try { return localStorage.getItem('tv-lang') === 'zh' ? 'zh' : 'ko'; } catch (e) { return 'ko'; } })();
const LANGS = {
  ko: { name: 'tiếng Hàn', flag: '🇰🇷', tts: 'ko-KR', voiceRe: /^ko/i, gtx: 'ko', lv: 'TOPIK', lvMax: 6, re: /[가-힣]/, store: 'state', part: '', brand: 'tiếng Hàn mỗi ngày', short: 'Tiếng Hàn', Name: 'Tiếng Hàn', ab: 'Hàn', unit: 'ngày', Unit: 'Ngày' },
  zh: { name: 'tiếng Trung', flag: '🇨🇳', tts: 'zh-CN', voiceRe: /^(zh[-_]CN|cmn|zh$|zh[-_]Hans)/i, gtx: 'zh-CN', lv: 'HSK', lvMax: 7, re: /[\u3400-\u9fff]/, store: 'state-zh', part: 'zh~', brand: 'tiếng Trung mỗi ngày', short: 'Tiếng Trung', Name: 'Tiếng Trung', ab: 'Trung', unit: 'bộ', Unit: 'Bộ' },
};
const LC = LANGS[LANG];
const LANG_SOON = [['en', '🇬🇧', 'tiếng Anh'], ['ja', '🇯🇵', 'tiếng Nhật']];
// Nhãn cấp độ của từ: TOPIK 1–6 hoặc HSK 1–9 (7 = HSK 7–9)
function lvLabel(n) { return LANG === 'zh' ? (n >= 8 ? 'Ngoài HSK' : n >= 7 ? 'HSK 7–9' : 'HSK ' + n) : 'TOPIK ' + n; }
function lvList() { return LANG === 'zh' ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6]; }
function setLang(l) {
  if (l === LANG) return;
  try { localStorage.setItem('tv-lang', l); } catch (e) { }
  const go = () => { location.hash = ''; location.reload(); };
  if (window.Sync && Sync.user && Sync.run) Promise.race([Sync.run(), new Promise(r => setTimeout(r, 2500))]).then(go, go); else go();
}
function langBar() {
  return `<div class="langbar">${Object.entries(LANGS).map(([k, v]) => `<button class="${k === LANG ? 'on' : ''}" title="${v.short}" onclick="setLang('${k}')">${v.flag}</button>`).join('')}${LANG_SOON.map(([k, f, n]) => `<button class="soon" title="${n} (sắp có)" onclick="toast('Phần ${n} sẽ có ở các đợt sau')">${f}</button>`).join('')}</div>`;
}
document.documentElement.classList.add('lang-' + LANG);

/* ---------- Tiếng Trung: pinyin, Hán Việt, HSK, tách từ, tra từ ---------- */
const ZH = {
  hsk: null, hv: null, dict: null, _base: null, _dict: null,
  // Dữ liệu nhỏ (HSK + Hán Việt): tải khi mở app tiếng Trung
  loadBase() {
    return this._base || (this._base = Promise.all([
      fetch('zh/zh-hsk.txt').then(r => r.text()).then(t => { const m = new Map(); for (const l of t.split('\n')) { const [w, n] = l.split('\t'); if (w) m.set(w, +n); } this.hsk = m; }),
      fetch('zh/zh-hv.txt').then(r => r.text()).then(t => { const m = new Map(); for (const l of t.split('\n')) { const [c, rest] = l.split('\t'); if (!c) continue; const o = {}; for (const p of rest.split('|')) { const [py, v] = p.split(':'); o[py] = v.split(','); } m.set(c, o); } this.hv = m; }),
    ]).catch(e => { console.warn('zh base', e); this._base = null; }));
  },
  // Từ điển CVDICT (~2,5 MB nén): tải một lần, service worker lưu lại để dùng offline
  loadDict() {
    return this._dict || (this._dict = fetch('zh/zh-dict.txt').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(t => {
      const m = new Map(); let max = 1;
      for (const l of t.split('\n')) { const i = l.indexOf('\t'); if (i < 0) continue; const j = l.indexOf('\t', i + 1); const w = l.slice(0, i); m.set(w, [l.slice(i + 1, j), l.slice(j + 1)]); if (w.length > max) max = w.length; }
      this.dict = m; this.max = Math.min(max, 6); return m;
    }).catch(e => { console.warn('zh dict', e); this._dict = null; }));
  },
  isHan: c => /[\u3400-\u9fff]/.test(c),
  // Tách câu thành từ (khớp dài nhất theo từ điển; chưa tải từ điển thì tách theo HSK, rồi từng chữ)
  seg(text) {
    const out = []; const s = String(text || ''); let i = 0;
    const U = this.userWords(); const has = w => (this.dict && this.dict.has(w)) || (this.hsk && this.hsk.has(w)) || U.has(w);
    while (i < s.length) {
      if (!this.isHan(s[i])) { let j = i; while (j < s.length && !this.isHan(s[j])) j++; out.push({ t: s.slice(i, j), han: false }); i = j; continue; }
      let L = Math.min(this.max || 4, s.length - i);
      for (; L > 1; L--) { const w = s.slice(i, i + L); if (/^[\u3400-\u9fff]+$/.test(w) && has(w)) break; }
      out.push({ t: s.slice(i, i + L), han: true }); i += L;
    }
    return out;
  },
  // Từ trong bộ từ vựng của chị cũng dùng để tách câu (từ chuyên ngành không có trong từ điển)
  userWords() {
    const W = typeof ST !== "undefined" && ST && ST.words; const n = W ? Object.keys(W).length : 0;
    if (this._uw && this._uwn === n) return this._uw;
    const set = new Set(); if (W) for (const w of Object.values(W)) { const t = String(w.word || '').trim(); if (t.length > 1 && t.length <= 8 && /^[\u3400-\u9fff]+$/.test(t)) set.add(t); }
    this._uw = set; this._uwn = n; return set;
  },
  py3(word) {
    const d = this.dict && this.dict.get(word); if (d) return d[0];
    if ([...word].length > 1) return [...word].map(c => this.py3(c)).join(' ');
    if (this.hv && this.hv.get(word)) return Object.keys(this.hv.get(word))[0];
    return '';
  },
  mark(syl) {
    const m = syl.match(/^([a-zA-Zü:]+?)([1-5])$/); if (!m) return syl.replace('u:', 'ü');
    let s = m[1].replace(/u:|v/g, 'ü'); const t = +m[2]; if (t === 5) return s;
    const T = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' }; const low = s.toLowerCase();
    let i = low.indexOf('a'); if (i < 0) i = low.indexOf('e'); if (i < 0 && low.includes('ou')) i = low.indexOf('o');
    if (i < 0) for (let k = low.length - 1; k >= 0; k--) if ('aeiouü'.includes(low[k])) { i = k; break; }
    if (i < 0) return s; return s.slice(0, i) + T[low[i]][t - 1] + s.slice(i + 1);
  },
  marks(py3, join = '') { return String(py3 || '').split(/\s+/).filter(Boolean).map(x => this.mark(x)).join(join); },
  pinyin(word) { return this.marks(this.py3(word)); },
  // Pinyin không dấu, viết liền (để chấm khi gõ pinyin)
  plain(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ü|u:/g, 'v').replace(/[^a-z]/g, ''); },
  plainOf(text) { return this.seg(text).map(x => x.han ? this.plain(this.py3(x.t).replace(/\d/g, '')) : this.plain(x.t)).join(''); },
  hanviet(word) {
    const py = this.py3(word).split(/\s+/); const cs = [...word];
    return cs.map((c, k) => { const o = this.hv && this.hv.get(c); if (!o) return ''; const p = (py.length === cs.length ? py[k] : '').toLowerCase().replace('u:', 'v'); return (o[p] || o[Object.keys(o).find(x => x.slice(0, -1) === p.slice(0, -1))] || Object.values(o)[0] || [''])[0]; }).filter(Boolean).join(' ');
  },
  level(word) { return (this.hsk && this.hsk.get(word)) || 0; },
  def(word) { const d = this.dict && this.dict.get(word); return d ? d[1] : ''; },
  // Câu → HTML: mỗi từ là .rw (tra được), có pinyin (ruby) — ẩn/hiện bằng nút Pinyin
  lookHtml(text, word) {
    let a = -1, b = -1; if (word) { a = text.indexOf(word); b = a < 0 ? -1 : a + word.length; }
    let pos = 0;
    return this.seg(text).map(x => {
      const s = pos; pos += x.t.length; const e = pos;
      const hit = a >= 0 && s < b && e > a;
      if (!x.han) return esc(x.t);
      const inner = `<ruby>${esc(x.t)}<rt>${esc(this.pinyin(x.t))}</rt></ruby>`;
      return `<span class="rw" data-w="${esc(x.t)}">${hit ? '<mark>' + inner + '</mark>' : inner}</span>`;
    }).reduce((acc, h, k, A) => {
      // dấu câu đi liền sau từ: gói chung để không bị rơi xuống đầu dòng
      const m = !h.startsWith('<span') && h.match(/^[，。！？、；：”’）》」』…,.!?;:)]+/);
      if (m && acc.length && acc[acc.length - 1].startsWith('<span class="rw"')) { acc[acc.length - 1] = `<span class="rwg">${acc[acc.length - 1]}${m[0]}</span>`; if (h.length > m[0].length) acc.push(h.slice(m[0].length)); }
      else acc.push(h);
      return acc;
    }, []).join('');
  },
  // Thông tin để hiện ở khung tra từ
  info(word) {
    const py3 = this.py3(word);
    return { word, py: this.marks(py3), hv: this.hanviet(word), hsk: this.level(word), def: this.def(word), chars: [...word].length > 1 ? [...word].map(c => ({ c, py: this.pinyin(c), hv: this.hanviet(c), def: this.def(c) })) : [] };
  },
  // Bổ sung pinyin, Hán Việt, HSK cho một từ vựng
  fill(w) {
    if (!w || !w.word) return w;
    const k = w.word.replace(/[（(].*$/, '').trim();
    const re = this.dict && !w.pyd;
    if (!w.py || (re && !w.pyFix)) w.py = this.pinyin(k);
    if (!w.hv || re) w.hv = this.hanviet(k);
    if (this.dict) w.pyd = 1;
    if (!w.topik) { const n = this.level(k); if (n) { w.topik = n; w.topikGuess = true; } }
    return w;
  },
};
// Khi mở bản tiếng Trung: tải dữ liệu nhỏ ngay, từ điển tải sau (rồi vẽ lại trang để có pinyin/tra từ đầy đủ)
if (LANG === 'zh') {
  ZH.loadBase();
  setTimeout(() => ZH.loadDict().then(d => {
    if (!d || !window.ST) return;
    let n = 0; for (const w of Object.values(ST.words)) if (!w.del && !w.pyd) { ZH.fill(w); n++; }
    if (n) save({ noSync: true });
    if (!document.body.classList.contains('studying') && !(window.Modal && Modal.isOpen())) route();
  }), 800);
}
