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
      case 'nd': if (k === 'l' || !d.t) return head + com(d.l, d.v, 'ㄴ') + t; return s + '는' + t;
      case 'm': if (k === 'l') return head + com(d.l, d.v, 'ㄻ') + t; if (k === 'b') return drop + '움' + t; if (k === 'd') return lr + '음' + t; if (k === 's') return drop + '음' + t; if (k === 'h' || !d.t) return head + com(d.l, d.v, 'ㅁ') + t; return s + '음' + t;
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
    if (e.k === 'nd') return k === 'l' ? 'ㄹ rụng, + ㄴ' : d.t ? 'Có patchim → + 는' : 'Không patchim → + ㄴ';
    if (e.k === 'm') return k === 'l' ? 'ㄹ giữ lại → ㄻ' : k === 'b' ? 'ㅂ → 우, rồi + ㅁ' : k === 'd' ? 'ㄷ → ㄹ, rồi + 음' : k === 's' ? 'Bỏ ㅅ, + 음' : d.t ? 'Có patchim → + 음' : 'Không patchim → + ㅁ';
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
  // Danh từ + trợ từ hoặc 이다. Trả về [đáp án, đáp án khác…]
  function noun(w, k, t) {
    const d = dec(w.slice(-1)), p = !!d.t, l = d.t === 'ㄹ';
    switch (k) {
      case '은는': return [w + (p ? '은' : '는') + t];
      case '이가': return [w + (p ? '이' : '가') + t];
      case '을를': return [w + (p ? '을' : '를') + t];
      case '과와': return [w + (p ? '과' : '와') + t];
      case '아야': return [w + (p ? '아' : '야') + t];
      case '예요': return [w + (p ? '이에요' : '예요')];
      case '으로': return [w + (p && !l ? '으로' : '로') + t];
      case '이': return [w + (p ? '이' : '') + t];
      case '아무': return ['아무 ' + w + (p ? '이' : '') + t];
      case '이~': return p ? [w + '이' + t] : [w + t, w + '이' + t];
      case '이고': return p ? [w + '이' + t] : [w + '이' + t, w + t];
      case '였': return p ? [w + '이었' + t] : [w + '였' + t, w + '이었' + t];
      case '여서': return p ? [w + '이라서', w + '이어서'] : [w + '라서', w + '여서', w + '이어서'];
    }
    return [w + t];
  }
  const NOUNS = ['학생', '친구', '선생님', '의사', '회사원', '가수'];
  // Đuôi soạn tay cho ngữ pháp không tự suy ra được, và cho danh từ:
  // id|loại từ[:nhãn] kiểu:đuôi[@từ riêng][@phần đứng trước (động, tính từ) hoặc nhãn đứng sau (danh từ)] · "-" = không dùng loại từ đó
  const SPEC = Object.fromEntries(`gl1-1|N 은는:@회사원,학교,딸,어머니@ + 은/는|N 이가:@선생님,동생,커피,서울@ + 이/가
gl1-2|N 을를:@빵,우유,물,사과,옷,친구,과일,숙제
gl1-3|N 예요:@회사원,가수,선생님,간호사,서울,학교@ + 이에요/예요
gl1-4|N 예요:@회사원,가수,선생님,간호사,서울,학교@ + 이에요/예요
gl1-7|N 이가: 아니에요@회사원,가수,물,친구,집,학교
gl1-8|N 이가:@가방,차,동생,언니,연필,숙제@ + 이/가
gl1-14|N 였:어요
gl1-15|V:-지 않아요 c:지 않아요|A:-지 않아요 c:지 않아요
gl1-19|N 은는:@형,누나,여름,겨울,고기,딸
gl1-22|N 과와:@선생님,누나,빵,우유,딸@ + 와/과|N 이:랑@형,누나,딸,오빠@ + 랑/이랑
gl1-23|N 이고:고
gl1-24|N 이~:지만
gl1-27|N t:일 거예요
gl1-32|N 으로:@왼쪽,아래,집,공항,교실,바다
gl1-33|N 으로:@볼펜,자전거,택시,숟가락,칼,비행기
gl1-36|N 여서:
gl1-37|V:-지 못해요 c:지 못해요
gl1-39|V:-는 것 c:는 것
gl2-1|N 이:라고 해요@김밥,불고기,한글,떡볶이,민준,지수
gl2-4|N 이:나@빵,우유,산,바다,물,주스
gl2-10|V c:는 동안
gl2-11|N t:인데
gl2-13|N t:인 것 같아요
gl2-15|N 였:으면 좋겠어요
gl2-16|N t:일까요
gl2-17|N t:일 거예요
gl2-18|N 이~:니까
gl2-20|V aeo:요@고르다,흐르다,자르다,누르다,서두르다,기르다|A aeo:요@다르다,게으르다
gl2-23|N t:일 것 같아요
gl2-24|N t:인지
gl2-30|N t:일 때
gl2-31|N t:인데요
gl2-32|N t: 중이에요@회의,수업,식사,통화
gl2-33|N t:인가요
gl2-36|V aeo:|A aeo:
gl2-38|N t:인데
gl2-39|V aeo:요@낫다,짓다,붓다,잇다,젓다,긋다|A -
gl2-45|N t:인 편이에요@내성적,외향적,적극적,소극적
gl2-47|N t:일지 모르겠어요
gl2-49|N 이고:기 때문에
gl2-50|V:좋다 c:기 좋아요
gl2-52|N 였:을 때
gl2-62|N t:일 테니까
gl2-66|V aeo: 있어요@가다,남다,살다,붓다,열리다,켜지다
gl2-68|N 이:나@여덟 시간,네 병,두 개,일곱 권,세 마리,네 잔
gl2-69|V nd:다|A c:다|N 이~:다
gk3-1.2|N 이:라고 해요@김치,비빔밥,한글,떡볶이,설날,온돌
gk3-2.1|V -
gk3-2.2|N t: 덕분에@부모님,친구,날씨
gk3-2.3|N t:인가요
gk3-3.3|V:V, đang c:는 것 같아요|V:V, quá khứ n: 것 같아요|N t:인 것 같아요
gk3-5.2|N 으로:@오른쪽,아래,버스,연필,집,바다
gk3-7.2|N 이~:군요
gk3-8.4|V:V, đang c:는 줄 알았어요|V:V, đã n: 줄 알았어요|A n: 줄 알았어요|N t:인 줄 알았어요
gk3-9.3|V eu:시기를 바랍니다|A -
gk3-9.4|N 아무:나@음식,책,노래,날,영화,과일
gk3-10.1|V nd:다고 해요|A c:다고 해요|N 이:라고 해요
gk3-10.2|N 이~:냐고 했어요
gk3-11.2|N 아야:@지훈,민지,서연,은지,현우,하늘
gk3-12.1|V m:
gk3-13.4|N 였:으면 좋겠어요
gk3-14.1a|A -
gk3-14.1b|V aeo:도@@아무리 |A aeo:도@@아무리 
gk3-14.2|N 이~:거든요
gk3-14.3|N 이~:던데요
gk3-15.1|V:V, đã n: 대로
gk4-07|N t:일 리가 없어요
gk4-09|N t:일까 봐
gk4-10|V:V, đang c:는 척했어요|V:V, đã n: 척했어요|N t:인 척했어요
gk4-11|N t:일 텐데
gk4-13|V:V, đang c:는 줄 몰랐어요|V:V, đã n: 줄 몰랐어요|A n: 줄 몰랐어요|N t:인 줄 몰랐어요
gk4-15|N t:일걸요
gk4-18|N t:일 테니까
gk4-22|V:V, đang c:는데도 불구하고|V:V, đã past:는데도 불구하고|N t:인데도 불구하고
gk4-23|N 이~:더라고요
gk4-24|V -
gk4-27|N 였:더라면
gk4-28|V aeo:도@@아무리 |A aeo:도@@아무리 
gk4-32|V c:기는커녕|N 은는:커녕@선물,휴가,전화,저녁,물
gk4-36|V:V, đang c:는 모양이에요|V:V, đã n: 모양이에요|N t:인 모양이에요
gk4-37|V:đang c:는 김에|V:đã n: 김에
gk4-40|N 을를: 통해@경험,운동,영화,신문,회의,소설
gk4-42|N 이~:길래
gk4-43|V -
gk4-44|V:V, đang c:는 걸 보니까|V:V, đã n: 걸 보니까|N t:인 걸 보니까
gk4-47|V l:뿐더러|N t:일뿐더러
gk4-49|N t:일 게 뻔해요
gk4-53|A c:지 않아요@@여간 
gk4-56|N 으로: 말미암아@부주의,홍수,지진,폭설,화재,태풍
gk4-57|V:V, đang c:는 듯해요|V:V, đã n: 듯해요|V:V, sẽ l: 듯해요|A n: 듯해요|N t:인 듯해요
gk4-59|N 은는:요@천재,미인,가수,학생
gk4-60|N t:인들@선생님,친구,전문가,학생
gk4-62|V:V, đang c:는 탓에|V:V, đã n: 탓에
gk5-01|V:V, đang c:는 셈이에요|V:V, đã n: 셈이에요|A n: 셈이에요|N t:인 셈이에요
gk5-04|V -
gk5-09|V:đang c:는 대로|V:đã n: 대로
gk5-11|V:V, đang c:는 것 같아요|V:V, đã n: 것 같아요|V:V, sẽ l: 것 같아요|N t:인 것 같아요
gk5-16|N t:일 뿐만 아니라
gk5-18|N t:일까 봐
gk5-20|N t:일지도 몰라요
gk5-22|N 은는:커녕@여행,선물,전화,저녁,물,데이트
gk5-23|V:V, đang c:는 척했어요|V:V, đã n: 척했어요|N t:인 척했어요
gk5-26|N t:인 반면에
gk5-27|N 이~:면서
gk5-28|V:V, đang c:는데도|V:V, đã past:는데도|N t:인데도
gk5-29|N t:인가 하면
gk5-34|N t:일 게 뻔해요
gk5-35|V:đang c:는 김에|V:đã n: 김에
gk5-40|N 이:든지@무엇,누구,언제,어디,무슨 책
gk5-42|V nd:다길래|A c:다길래|N 이:라길래
gk5-45|N t:일 리가 없어요
gk5-49|V:V, đang c:는 줄 몰랐어요|V:V, đã n: 줄 몰랐어요|N t:인 줄 몰랐어요`.split('\n').map(x => { const [id, ...r] = x.split('|'); return [id, r]; }));
  function specOf(id) {
    return (SPEC[id] || []).map(x => {
      const p = x[0]; if (x.slice(1) === ' -') return { p, off: true };
      const [head, words, more] = x.split('@'), m = head.match(/^.(?::(.+?))? ([^\s:]+):(.*)$/);
      return { p, tag: m[1] || '', k: m[2], t: m[3], words: words ? words.split(',') : null, more: more || '' };
    });
  }
  const POS = { V: 'Động từ', A: 'Tính từ', N: 'Danh từ' }, memo = {};
  // Các từ mẫu (đủ loại gốc, có bất quy tắc, cả danh từ) đã chia theo ngữ pháp này; dùng cho bảng và cho bài Chia từ
  function auto(g) {
    const x = typeof GRAM_EX !== 'undefined' ? GRAM_EX[g.id] : null; if (!x || !x.conj.length) return [];
    if (memo[g.id]) return memo[g.id];
    const spec = specOf(g.id), last = c => bare(c).split(' ').pop(), tt = g.title.trim(), out = [];
    const tagged = x.conj.some(c => /^\((A|V|N)[),]/.test(c.w)) || spec.some(s => s.tag);
    const plain = x.conj.filter(c => !c.w.includes('(') || /^\((A|V)\)/.test(c.w));
    const rows = (p, e, list, tag) => ({
      p, n: POS[p] + (/đang|đã|sẽ|quá khứ/.test(tag || '') ? ' (' + tag.replace('V, ', '') + ')' : ''), tag: tag ? `(${tag}) ` : tagged ? `(${p}) ` : '',
      rows: list.map(w => {
        if (/세요|셨|시기/.test(e.t) && w === '먹다') w = '읽다';
        const f = z => (z.pre || '') + conj(w, z);
        return { w, k: type(w), a: f(e), alts: e.alt ? [f(e.alt)] : [], why: why(w, e) };
      })
    });
    const words = p => SAMPLE[p].map(q => q[0]);
    // động từ, tính từ: suy ra từ đáp án soạn sẵn, trừ loại đã soạn tay hoặc ngữ pháp không đi cùng
    if (plain.length > 1 && plain.every(c => /^[가-힣]+다$/.test(last(c)))) {
      const isAdj = c => /^\(A\)/.test(c.w) || (!/^\(V\)/.test(c.w) && ADJ.test(last(c)));
      const A = plain.filter(isAdj), B = plain.filter(c => !isAdj(c)), nm = [x.form || '', /^gl/.test(g.id) ? tt : ''];
      const only = p => nm.some(n => n.startsWith(p + '-') && !n.includes(p === 'V' ? 'A' : 'V')), all = infer(x.conj, tt);
      // đáp án đôi (…있어요/…없어요): nhận cả hai
      const two = plain.every(c => c.a.split('/').length === 2) ? infer(plain.map(c => ({ w: c.w, a: c.a.split('/')[1] })), '') : null;
      const add = (p, list, use) => { if (!use || spec.some(s => s.p === p) || only(p === 'V' ? 'A' : 'V')) return; const e = all || infer(list, tt); if (e) out.push(rows(p, two ? { ...e, alt: two } : e, words(p))); };
      add('V', B, B.length > 0); add('A', A, A.length > 0 || /^(A\/V|V\/A)\b/.test(tt));
    }
    for (const s of spec) {
      if (s.off) continue;
      if (s.p !== 'N') { out.push(rows(s.p, { k: s.k, t: s.t, pre: s.more }, s.words || words(s.p), s.tag)); continue; }
      const mixed = !/^N/.test(x.form || '') || /V-/.test(x.form);
      out.push({ p: 'N', n: POS.N, tag: mixed ? '(N) ' : '', rows: (s.words || NOUNS).map(w => {
        const d = dec(w.slice(-1)), [a, ...alts] = noun(w, s.k, s.t);
        return { w, more: s.more, k: d.t === 'ㄹ' ? 'l' : d.t ? 'con' : 'vow', a, alts, why: '' };
      }) });
    }
    const at = { V: 0, A: 1, N: 2 };
    return memo[g.id] = out.sort((a, b) => at[a.p] - at[b.p]);
  }
  // Câu hỏi Chia từ: phần soạn sẵn + mọi từ trong bảng cách chia, không lặp từ
  function drill(g) {
    const x = typeof GRAM_EX !== 'undefined' ? GRAM_EX[g.id] : null; if (!x) return [];
    const out = x.conj.map(c => ({ w: c.w, a: c.a })), key = (w, a) => w.replace(/^\([^)]*\)\s*/, '') + '=' + norm(a), has = new Set(out.flatMap(c => c.a.split('/').map(a => key(c.w, a))));
    for (const p of auto(g)) for (const r of p.rows) {
      const w = r.w + (r.more || ''), k = key(w, r.a); if (has.has(k)) continue; has.add(k);
      out.push({ w: p.tag + w, a: [r.a, ...r.alts].join('/') });
    }
    return out;
  }
  function table(g) {
    const x = typeof GRAM_EX !== 'undefined' ? GRAM_EX[g.id] : null; if (!x || !x.conj.length) return '';
    const own = auto(g).map(p => `<div class="kc-h">${p.n}</div><table class="kc">${p.rows.map(r => `<tr><td class="kc-t">${NAME[r.k]}</td><td class="ko"><b>${esc(r.w)}</b>${esc(r.more || '')} → <b class="kc-r">${esc(r.a)}</b></td><td class="kc-w">${r.why}</td></tr>`).join('')}</table>`).join('');
    const more = `<table class="kc">${x.conj.map(c => `<tr><td class="ko">${esc(c.w)}</td><td class="ko">→ <b class="kc-r">${esc(c.a.split('/').join(' · '))}</b></td></tr>`).join('')}</table>`;
    return `${x.form ? `<div class="small muted ko">Dạng: ${esc(x.form)}</div>` : ''}${own}<div class="kc-h">${own ? 'Thêm ví dụ' : 'Ví dụ chia'}</div>${more}`;
  }
  return { conj, ending, auto, drill, table, type, aeo };
})();
