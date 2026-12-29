/* Bảng cách chia động từ, tính từ theo từng ngữ pháp (quy tắc 맞춤법).
   Chỉ hiện bảng tự chia khi kết quả khớp toàn bộ đáp án soạn sẵn trong gram-ex.js. */
'use strict';
/* ---------- Nhãn Chưa học / Đang học / Đã học cho thẻ ngữ pháp và thẻ luyện dịch ----------
   Tự động theo kết quả luyện; bấm vào nhãn để đổi tay (lưu trong ST.wdraft, có đồng bộ). */
const Mark = {
  T: ['Chưa học', 'Đang học', 'Đã học'],
  auto(key) {
    const id = key.slice(2);
    if (key[0] === 'g') { const s = gramStat(id); return s.ok ? 2 : s.n ? 1 : 0; }
    const s = trStat(id); return s.best >= 80 ? 2 : s.n ? 1 : 0;
  },
  get(key) { const m = (ST.wdraft || {})['st:' + key]; return m && m.v >= 0 ? m.v : this.auto(key); },
  html(key) { const v = this.get(key); return `<span class="mk mk${v}" role="button" title="Bấm để đổi" data-mk="${esc(key)}" onclick="event.stopPropagation();event.preventDefault();Mark.tap(this)">${this.T[v]}</span>`; },
  tap(el) {
    const key = el.dataset.mk, v = (this.get(key) + 1) % 3;
    ST.wdraft = ST.wdraft || {}; ST.wdraft['st:' + key] = { v, u: Date.now() }; save();
    document.querySelectorAll('[data-mk]').forEach(x => { if (x.dataset.mk === key) { if ('dot' in x.dataset) { x.className = 'mkd mk' + v; x.title = this.T[v] + ' (bấm để đổi)'; } else { x.className = 'mk mk' + v; x.textContent = this.T[v]; } } });
  },
  // luyện đạt thì nhãn chuyển theo kết quả mới
  done(key) { const m = (ST.wdraft || {})['st:' + key]; if (m && m.v < this.auto(key)) ST.wdraft['st:' + key] = { v: -1, u: Date.now() }; }
};
const KoConj = (() => {
  const L = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', V = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const T = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const dec = c => { const n = c.charCodeAt(0) - 0xAC00; return n < 0 || n > 11171 ? null : { l: L[n / 588 | 0], v: V[(n % 588) / 28 | 0], t: T[n % 28] }; };
  const com = (l, v, t) => String.fromCharCode(0xAC00 + L.indexOf(l) * 588 + V.indexOf(v) * 28 + T.indexOf(t || ''));
  const withT = (ch, t) => { const d = dec(ch); return com(d.l, d.v, t); };
  const isKo = c => !!dec(c);

  // loại gốc từ (để biết có bất quy tắc không)
  function type(word) {
    const s = word.slice(0, -1), c = s.slice(-1), d = dec(c); if (!d) return 'x';
    if (c === '하') return 'ha';
    if (c === '르' && !/(따르|들르|치르)$/.test(s)) return 'reu';
    if (d.t === 'ㅂ') return /(입|잡|좁|씹|뽑|접|업|집)$/.test(s) ? 'con' : 'b';
    if (d.t === 'ㄷ') return /(듣|걷|묻|싣|깨닫)$/.test(s) ? 'd' : 'con';
    if (d.t === 'ㅅ') return /(짓|낫|붓|젓|잇|긋)$/.test(s) ? 's' : 'con';
    if (d.t === 'ㅎ') return /(좋|놓|넣|낳|쌓)$/.test(s) ? 'con' : 'h';
    if (d.t === 'ㄹ') return 'l';
    if (d.t) return 'con';
    return d.v === 'ㅡ' ? 'eu' : 'vow';
  }
  const bright = v => v === 'ㅏ' || v === 'ㅗ' || v === 'ㅑ';
  // dạng -아/어
  function aeo(word) {
    const s = word.slice(0, -1), head = s.slice(0, -1), c = s.slice(-1), d = dec(c), k = type(word);
    const add = (base, v) => base + (bright(v) ? '아' : '어');
    if (k === 'ha') return head + '해';
    if (k === 'reu') { const p = head.slice(-1), pd = dec(p); return head.slice(0, -1) + withT(p, 'ㄹ') + (bright(pd.v) ? '라' : '러'); }
    if (k === 'eu') { const p = head.slice(-1), pd = p && dec(p); return head + com(d.l, pd && bright(pd.v) ? 'ㅏ' : 'ㅓ'); }
    if (k === 'b') return head + com(d.l, d.v) + (/^(돕|곱)$/.test(s) ? '와' : '워');
    if (k === 'd') return add(head + withT(c, 'ㄹ'), d.v);
    if (k === 's') return add(head + com(d.l, d.v), d.v);
    if (k === 'h') return head + com(d.l, { 'ㅏ': 'ㅐ', 'ㅓ': 'ㅔ', 'ㅑ': 'ㅒ', 'ㅕ': 'ㅖ' }[d.v] || d.v);
    if (d.t) return add(s, d.v);
    const m = { 'ㅏ': 'ㅏ', 'ㅓ': 'ㅓ', 'ㅐ': 'ㅐ', 'ㅔ': 'ㅔ', 'ㅕ': 'ㅕ', 'ㅗ': 'ㅘ', 'ㅜ': 'ㅝ', 'ㅣ': 'ㅕ', 'ㅚ': 'ㅙ' }[d.v];
    return m ? head + com(d.l, m) : s + '어';
  }
  // e = {k, t}: k = kiểu đuôi, t = phần đứng sau
  function conj(word, e) {
    const s = word.slice(0, -1), head = s.slice(0, -1), c = s.slice(-1), d = dec(c), k = type(word), t = e.t;
    const drop = head + com(d.l, d.v), lr = head + withT(c, 'ㄹ');
    switch (e.k) {
      case 'aeo': return aeo(word) + t;
      case 'past': { const a = aeo(word); return a.slice(0, -1) + withT(a.slice(-1), 'ㅆ') + t; }
      case 'eu': {
        if (k === 'd') return lr + '으' + t; if (k === 'b') return drop + '우' + t; if (k === 's') return drop + '으' + t; if (k === 'h') return drop + t;
        if (k === 'l') { const x = t ? dec(t[0]) : null; return (x && (x.l === 'ㄴ' || x.l === 'ㅅ' || t[0] === '시' || t[0] === '세') ? drop : s) + t; }
        return d.t ? s + '으' + t : s + t;
      }
      case 'n': case 'l': {
        const j = e.k === 'n' ? 'ㄴ' : 'ㄹ', syl = e.k === 'n' ? '은' : '을';
        if (k === 'b') return drop + (e.k === 'n' ? '운' : '울') + t;
        if (k === 'd') return lr + syl + t; if (k === 's') return drop + syl + t;
        if (k === 'h' || k === 'l' || !d.t) return head + com(d.l, d.v, j) + t;
        return s + syl + t;
      }
      case 'p': if (k === 'b') return drop + '웁' + t; if (k === 'd') return lr + '읍' + t; if (k === 's') return drop + '읍' + t; if (k === 'h' || k === 'l' || !d.t) return head + com(d.l, d.v, 'ㅂ') + t; return s + '읍' + t;
      case 'pn': if (k === 'l' || !d.t) return head + com(d.l, d.v, 'ㅂ') + t; return s + '습' + t;
      case 'c': { if (k === 'l') { const x = t ? dec(t[0]) : null; if (x && (x.l === 'ㄴ' || x.l === 'ㅅ')) return drop + t; } return s + t; }
    }
    return '';
  }
  // đọc đuôi ngữ pháp từ tên, ví dụ "-(으)ㄹ 수 있어요/없어요"
  function ending(title) {
    let x = title.split(/ · | \/ -|\(đ|\(x|\(n|\(s|:/)[0].replace(/^(V\/A|A\/V|V|A)\s*/, '').replace(/^[-~–+\s]+/, '').replace(/[?.!]+$/, '').trim();
    const first = t => t.split('/')[0].replace(/[?.!]/g, '').trimEnd();
    let m;
    if ((m = x.match(/^아\/어(?:\/해|\/여)?\s?(.*)$/))) { const sp = /^아\/어(?:\/해|\/여)?\s/.test(x); return { k: 'aeo', t: (sp ? ' ' : '') + first(m[1]) }; }
    if ((m = x.match(/^(?:았|았\/었|았\/었\/했)(?:\/었)?(.*)$/)) && /^았\/었/.test(x)) return { k: 'past', t: first(m[1]) };
    if ((m = x.match(/^\(으\)ㄴ(.*)$/))) return { k: 'n', t: first(m[1]) };
    if ((m = x.match(/^\(으\)ㄹ(.*)$/))) return { k: 'l', t: first(m[1]) };
    if ((m = x.match(/^\(으\)ㅂ(.*)$/))) return { k: 'p', t: first(m[1]) };
    if ((m = x.match(/^\(으\)(.*)$/))) return { k: 'eu', t: first(m[1]) };
    if ((m = x.match(/^(?:ㅂ\/습|\(스\)ㅂ|습\/ㅂ)(.*)$/))) return { k: 'pn', t: first(m[1]) };
    if (x && isKo(x[0])) return { k: 'c', t: first(x) };
    return null;
  }
  const norm = s => s.replace(/[\s.?!]/g, '');
  const ADJ = /^(크|작|좋|싫|많|적|길|짧|높|낮|비싸|싸|덥|춥|쉽|어렵|맵|예쁘|바쁘|아프|배고프|기쁘|슬프|새롭|가깝|멀|같|다르|빠르|느리|그렇|이렇|저렇|어떻|빨갛|파랗|하얗|까맣|노랗|피곤하|친절하|행복하|깨끗하|조용하|유명하|복잡하|편하|건강하|따뜻하|시원하|재미있|맛있|재미없|맛없|괜찮|늦|이르)다$/;
  const SAMPLE = {
    V: [['가다', 'vow'], ['먹다', 'con'], ['공부하다', 'ha'], ['살다', 'l'], ['듣다', 'd'], ['돕다', 'b'], ['짓다', 's'], ['쓰다', 'eu'], ['부르다', 'reu']],
    A: [['크다', 'eu'], ['작다', 'con'], ['피곤하다', 'ha'], ['멀다', 'l'], ['춥다', 'b'], ['낫다', 's'], ['다르다', 'reu'], ['빨갛다', 'h']]
  };
  const NAME = { vow: 'Không patchim', con: 'Có patchim', ha: '하다', l: 'Patchim ㄹ', d: 'ㄷ bất quy tắc', b: 'ㅂ bất quy tắc', s: 'ㅅ bất quy tắc', h: 'ㅎ bất quy tắc', eu: 'Gốc ㅡ', reu: '르 bất quy tắc' };
  // giải thích từng bước theo loại gốc và kiểu đuôi
  function why(word, e) {
    const k = type(word), s = word.slice(0, -1), d = dec(s.slice(-1)), t = e.t.trim();
    if (e.k === 'aeo' || e.k === 'past') {
      const past = e.k === 'past' ? ', rồi thêm ㅆ (quá khứ)' : '';
      const a = aeo(word);
      if (k === 'ha') return '하 → 해' + past;
      if (k === 'reu') return 'Bỏ ㅡ, thêm ㄹ xuống chữ trước: ' + s + ' → ' + a + past;
      if (k === 'eu') return 'Bỏ ㅡ, ghép ' + (bright(dec(a.slice(-1)).v) ? 'ㅏ' : 'ㅓ') + ' theo nguyên âm chữ trước' + past;
      if (k === 'b') return 'ㅂ → 우, rồi + 어 = ' + (a.endsWith('와') ? '와' : '워') + past;
      if (k === 'd') return 'ㄷ → ㄹ, rồi + ' + a.slice(-1) + past;
      if (k === 's') return 'Bỏ ㅅ, + ' + a.slice(-1) + ' (không rút gọn)' + past;
      if (k === 'h') return 'Bỏ ㅎ, đổi nguyên âm thành ' + dec(a.slice(-1)).v + past;
      if (d.t) return 'Nguyên âm ' + d.v + ' → + ' + (bright(d.v) ? '아' : '어') + past;
      return (a === s ? 'Nguyên âm trùng, gộp làm một' : a.length === s.length ? 'Rút gọn: ' + s + ' + ' + (bright(d.v) ? '아' : '어') + ' → ' + a : '+ 어') + past;
    }
    if (e.k === 'eu' || e.k === 'n' || e.k === 'l' || e.k === 'p') {
      if (k === 'b') return 'ㅂ → 우';
      if (k === 'd') return 'ㄷ → ㄹ, rồi thêm 으';
      if (k === 's') return 'Bỏ ㅅ, vẫn giữ 으';
      if (k === 'h') return 'Bỏ ㅎ, không thêm 으';
      if (k === 'l') { const r = conj(word, e); return r.startsWith(s) ? 'Giống không patchim, không thêm 으' : 'ㄹ rụng, không thêm 으'; }
      return d.t ? 'Có patchim → thêm 으' : 'Không patchim → không thêm 으';
    }
    if (e.k === 'pn') return k === 'l' ? 'ㄹ rụng, + ㅂ' : d.t ? 'Có patchim → + 습' : 'Không patchim → + ㅂ';
    if (k === 'l' && !conj(word, e).startsWith(s)) return 'ㄹ rụng trước ' + t[0];
    return 'Ghép thẳng vào gốc, không đổi';
  }
  // suy ra đuôi từ chính các đáp án soạn sẵn: chỉ nhận khi bộ chia cho ra đúng mọi đáp án
  const KINDS = ['aeo', 'past', 'c', 'eu', 'n', 'l', 'p', 'pn'];
  const HON = /^(드|주무|계)/;
  const bare = c => c.w.replace(/^\((A|V)\)\s*/, '').trim();
  function infer(list, title) {
    const items = list.filter(c => !c.w.includes('(') || /^\((A|V)\)/.test(c.w)).map(c => { const p = bare(c).split(' '), v = p.pop(); return { v, pre: p.join(''), a: c.a.split('/').map(norm) }; })
      .filter(x => !x.a.every(a => HON.test(a)) && !/(있|없)다$/.test(x.v));   // 있다/없다 chia riêng
    if (items.length < 2) return null;
    const hint = ending(title), kinds = hint ? [hint.k, ...KINDS.filter(k => k !== hint.k)] : KINDS;
    const fits = e => items.every(x => x.a.includes(norm((e.pre || '') + x.pre + conj(x.v, e))));
    for (const k of kinds) for (const x of items) for (const c of list) for (const alt of c.a.split('/')) {
      if (!c.w.endsWith(x.v) || (c.w.includes('(') && !/^\((A|V)\)/.test(c.w))) continue;
      for (const pre of ['', '안 ', '못 ']) {
        if (pre && !alt.startsWith(pre)) continue;
        const body = alt.slice(pre.length).replace(/[.?!]/g, '');
        for (let i = 0; i <= body.length; i++) { const e = { k, t: body.slice(i), pre }; if (norm(pre + conj(x.v, e)) === norm(alt) && fits(e)) return e; }
      }
    }
    return null;
  }
  function table(g) {
    const x = typeof GRAM_EX !== 'undefined' ? GRAM_EX[g.id] : null; if (!x || !x.conj.length) return '';
    const last = c => bare(c).split(' ').pop();
    const plain = x.conj.filter(c => !c.w.includes('(') || /^\((A|V)\)/.test(c.w));
    const verbs = plain.length > 1 && plain.every(c => /^[가-힣]+다$/.test(last(c)));
    let auto = '';
    if (verbs) {
      const tt = g.title.trim(), isAdj = c => /^\(A\)/.test(c.w) || (!/^\(V\)/.test(c.w) && ADJ.test(last(c)));
      const A = plain.filter(isAdj), B = plain.filter(c => !isAdj(c));
      const useV = B.length > 0, useA = A.length > 0 || /^(A\/V|V\/A)\b/.test(tt);
      const all = infer(x.conj, tt);
      const eV = useV ? all || infer(B, tt) : null, eA = useA ? all || infer(A, tt) : null;
      const rows = (list, e) => list.map(([w, k]) => {
        if (/세요|셨/.test(e.t) && w === '먹다') w = '읽다';
        return `<tr><td class="kc-t">${NAME[k]}</td><td class="ko"><b>${w}</b> → <b class="kc-r">${(e.pre || '') + conj(w, e)}</b></td><td class="kc-w">${why(w, e)}</td></tr>`;
      }).join('');
      auto = [eV ? ['Động từ', SAMPLE.V, eV] : null, eA ? ['Tính từ', SAMPLE.A, eA] : null].filter(Boolean)
        .map(([n, l, e]) => `<div class="kc-h">${n}</div><table class="kc">${rows(l, e)}</table>`).join('');
    }
    const more = `<table class="kc">${x.conj.map(c => `<tr><td class="ko">${esc(c.w)}</td><td class="ko">→ <b class="kc-r">${esc(c.a.split('/').join(' · '))}</b></td></tr>`).join('')}</table>`;
    return `<div class="section-t" style="margin-top:16px"><h3>Cách chia</h3></div>${x.form ? `<div class="small muted ko">Dạng: ${esc(x.form)}</div>` : ''}${auto}<div class="kc-h">${auto ? 'Thêm ví dụ' : 'Ví dụ chia'}</div>${more}`;
  }
  return { conj, ending, table, type, aeo };
})();
