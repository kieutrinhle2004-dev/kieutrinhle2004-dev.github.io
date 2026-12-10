/* Đọc file txt kiểu Anki (tách bằng Tab). Cột: từ | nghĩa | ví dụ 1 | ví dụ 2 | ví dụ 3 | [từ ghép] | [TOPIK] | [ảnh] */
(function (g) {
  const HANGUL = /[ㄱ-ㆎ가-힣]/;
  const LATIN = /[A-Za-zÀ-ỹ]/;

  function clean(s) {
    return (s || '').replace(/<br\s*\/?>/gi, ' – ').replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '')
      .replace(/^"|"$/g, '').replace(/\s+/g, ' ').trim();
  }

  // Tách "câu Hàn – câu Việt" với nhiều kiểu dấu khác nhau
  function splitExample(raw) {
    const s = clean(raw);
    if (!s) return null;
    // Kiểu "(bản dịch)" ở cuối
    const p = s.match(/^(.*[가-힣][^()]*?)\s*\(([^()]*[A-Za-zÀ-ỹ][^()]*)\)\s*\.?$/);
    if (p && !HANGUL.test(p[2])) return { ko: p[1].trim(), vi: p[2].trim() };
    // Tìm chữ Hàn cuối cùng
    let last = -1;
    for (let i = 0; i < s.length; i++) if (HANGUL.test(s[i])) last = i;
    if (last < 0) return { ko: '', vi: s };
    let j = last + 1;
    while (j < s.length && /[.?!…~"'”’)\]」』,。]/.test(s[j])) j++;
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
      if (/[一-鿿]/.test(p) && !/[À-ỹ]/.test(p) && !out.zh) out.zh = p;
      else if (!out.vi) out.vi = p;
      else if (/^[\x00-\x7F]+$/.test(p) && !out.en) out.en = p;
      else out.vi += ' — ' + p;
    }
    return out;
  }

  function splitWord(raw) {
    const s = clean(raw);
    const m = s.match(/^(.+?)\s*\(([^)]*)\)\s*$/);
    if (m && HANGUL.test(m[1])) return { word: m[1].trim(), form: m[2].trim() };
    return { word: s, form: '' };
  }

  function parseDeck(text) {
    const rows = [];
    const lines = text.replace(/^﻿/, '').split(/\r?\n/);
    for (const line of lines) {
      if (!line.trim() || line.startsWith('#')) continue;
      let cols = line.split('\t');
      if (cols.length < 2) continue;
      const w = splitWord(cols[0]);
      if (!w.word || !HANGUL.test(w.word)) continue;
      const m = splitMeaning(cols[1]);
      const rest = cols.slice(2);
      const ex = [], extra = [];
      for (const c of rest) {
        const t = clean(c);
        if (!t) continue;
        if (ex.length < 3 && HANGUL.test(t) && LATIN.test(t)) ex.push(splitExample(t));
        else extra.push(t);
      }
      // Cột phụ: từ ghép | TOPIK | ảnh
      let compounds = '', topik = 0, image = '';
      for (const t of extra) {
        if (/^https?:\/\/|^data:image/.test(t)) image = t;
        else if (/^(topik\s*)?[1-6]$/i.test(t)) topik = +t.replace(/\D/g, '');
        else if (!compounds) compounds = t;
        else if (ex.length < 3) ex.push(splitExample(t));
      }
      rows.push({ word: w.word, form: w.form, vi: m.vi, zh: m.zh, en: m.en, ex: ex.filter(Boolean), compounds, topik, image });
    }
    return rows;
  }

  function deckNameFromFile(name) {
    const base = (name || 'Bộ từ').replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim();
    const m = base.match(/(?:day|ngày)\s*-?\s*(\d+)/i);
    return m ? 'Day ' + m[1] : base;
  }

  g.KParser = { parseDeck, splitExample, splitMeaning, splitWord, deckNameFromFile };
  if (typeof module !== 'undefined') module.exports = g.KParser;
})(typeof self !== 'undefined' ? self : globalThis);
