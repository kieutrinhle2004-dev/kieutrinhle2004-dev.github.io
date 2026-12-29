/* ===== Ngữ pháp TOPIK 1–6: lưới ô vuông, thẻ chi tiết, luyện tập, nhập file ===== */
'use strict';
/* Vài ngữ pháp MẪU để xem cách hiển thị (tự ẩn khi Trinh nhập dữ liệu thật).
   Trong ví dụ, phần ngữ pháp đặt trong [ ] để tô màu và làm bài điền chỗ trống. */
const GRAMMAR_SEED = [
  { id: 'gs1', lv: 1, title: 'V/A-아요/어요', mean: 'Đuôi câu lịch sự thân mật (thì hiện tại)', form: 'Gốc có ㅏ,ㅗ → -아요 · gốc khác → -어요 · 하다 → 해요', explain: 'Dùng trong giao tiếp hằng ngày với người lớn tuổi hơn hoặc người không quá thân, vừa lịch sự vừa mềm mại. Cùng một dạng có thể là câu kể, câu hỏi (lên giọng) hoặc câu đề nghị.', ex: [{ ko: '저는 커피를 [마셔요].', vi: 'Tôi uống cà phê.' }, { ko: '날씨가 정말 [좋아요].', vi: 'Thời tiết thật đẹp.' }, { ko: '주말에 뭐 [해요]?', vi: 'Cuối tuần bạn làm gì?' }] },
  { id: 'gs2', lv: 1, title: 'V-고 싶다', mean: 'Muốn làm gì', form: 'Gốc động từ + -고 싶다 (ngôi thứ ba: -고 싶어하다)', explain: 'Diễn tả mong muốn của người nói (câu kể) hoặc của người nghe (câu hỏi). Khi nói về mong muốn của người khác, dùng -고 싶어하다.', ex: [{ ko: '한국에 [가고 싶어요].', vi: 'Tôi muốn đi Hàn Quốc.' }, { ko: '뭐 [먹고 싶어요]?', vi: 'Bạn muốn ăn gì?' }, { ko: '동생은 강아지를 [키우고 싶어해요].', vi: 'Em tôi muốn nuôi cún.' }] },
  { id: 'gs3', lv: 2, title: 'V/A-아서/어서', mean: 'Vì… nên… / rồi (nối tiếp hành động)', form: 'Gốc có ㅏ,ㅗ → -아서 · gốc khác → -어서 · 하다 → 해서', explain: '(1) Chỉ lý do, nguyên nhân; vế sau không dùng mệnh lệnh hay đề nghị. (2) Hành động trước xảy ra rồi mới đến hành động sau, hai hành động liên quan chặt (đi đến rồi làm gì đó ở đó). Không kết hợp với -았/었 ở vế trước.', ex: [{ ko: '비가 [와서] 집에 있었어요.', vi: 'Vì trời mưa nên tôi đã ở nhà.' }, { ko: '너무 [피곤해서] 일찍 잤어요.', vi: 'Vì quá mệt nên tôi đã ngủ sớm.' }, { ko: '친구를 [만나서] 영화를 봤어요.', vi: 'Tôi gặp bạn rồi cùng xem phim.' }] },
  { id: 'gs4', lv: 2, title: 'V-(으)ㄹ 수 있다/없다', mean: 'Có thể / không thể làm gì', form: 'Gốc không patchim → -ㄹ 수 있다 · có patchim → -을 수 있다', explain: 'Diễn tả khả năng hoặc điều kiện cho phép làm việc gì đó. Phủ định dùng -(으)ㄹ 수 없다.', ex: [{ ko: '저는 한국어를 [할 수 있어요].', vi: 'Tôi có thể nói tiếng Hàn.' }, { ko: '오늘은 바빠서 [만날 수 없어요].', vi: 'Hôm nay bận nên không thể gặp được.' }, { ko: '여기에서 사진을 [찍을 수 있어요]?', vi: 'Ở đây có thể chụp ảnh không?' }] },
  { id: 'gs5', lv: 3, title: 'V/A-(으)ㄴ/는 편이다', mean: 'Thuộc dạng, tương đối…', form: 'Động từ hiện tại → -는 편이다 · tính từ → -(으)ㄴ 편이다', explain: 'Nhận xét một cách mềm mỏng rằng điều gì đó nghiêng về một phía, không khẳng định tuyệt đối. Thường đi với 좀, 꽤, 많이.', ex: [{ ko: '저는 아침을 많이 [먹는 편이에요].', vi: 'Tôi thuộc dạng ăn sáng nhiều.' }, { ko: '이 식당은 가격이 [싼 편이에요].', vi: 'Nhà hàng này giá tương đối rẻ.' }, { ko: '동생은 키가 [큰 편이에요].', vi: 'Em tôi thuộc dạng cao.' }] },
  { id: 'gs6', lv: 3, title: 'V-느라고', mean: 'Vì mải (làm gì) nên…', form: 'Gốc động từ + -느라고', explain: 'Vế trước là việc chiếm thời gian, công sức khiến vế sau (thường là kết quả không mong muốn) xảy ra. Hai vế cùng chủ ngữ, vế trước là động từ, không dùng thì quá khứ ở vế trước.', ex: [{ ko: '숙제를 [하느라고] 잠을 못 잤어요.', vi: 'Vì mải làm bài tập nên tôi không ngủ được.' }, { ko: '드라마를 [보느라고] 전화를 못 받았어요.', vi: 'Mải xem phim nên tôi không nghe máy.' }, { ko: '이사를 [준비하느라고] 바빴어요.', vi: 'Tôi bận vì mải chuẩn bị chuyển nhà.' }] },
  { id: 'gs7', lv: 4, title: 'V-는 바람에', mean: 'Tại vì… (nên xảy ra điều không mong muốn)', form: 'Gốc động từ + -는 바람에', explain: 'Vế trước là nguyên nhân bất ngờ dẫn đến kết quả tiêu cực ở vế sau. Vế sau thường ở thì quá khứ, không dùng mệnh lệnh, đề nghị.', ex: [{ ko: '늦잠을 [자는 바람에] 지각했어요.', vi: 'Tại ngủ quên nên tôi đã đi muộn.' }, { ko: '버스가 [고장 나는 바람에] 늦었어요.', vi: 'Tại xe buýt hỏng nên tôi đến muộn.' }, { ko: '휴대폰을 [떨어뜨리는 바람에] 화면이 깨졌어요.', vi: 'Tại làm rơi điện thoại nên màn hình bị vỡ.' }] },
  { id: 'gs8', lv: 4, title: 'V/A-(으)ㄹ 뿐만 아니라', mean: 'Không những… mà còn…', form: 'Gốc + -(으)ㄹ 뿐만 아니라 · danh từ + 뿐만 아니라', explain: 'Bổ sung thêm thông tin cùng chiều với vế trước; vế sau thường có 도.', ex: [{ ko: '이 옷은 [예쁠 뿐만 아니라] 싸요.', vi: 'Cái áo này không những đẹp mà còn rẻ.' }, { ko: '그는 노래를 [잘할 뿐만 아니라] 춤도 잘 춰요.', vi: 'Anh ấy không những hát hay mà còn nhảy giỏi.' }, { ko: '[한국어뿐만 아니라] 일본어도 배워요.', vi: 'Tôi học không chỉ tiếng Hàn mà cả tiếng Nhật.' }] }
];
const TOPIK_LV_NAME = LANG === 'ja' ? { 1: 'Sơ cấp', 2: 'Sơ trung cấp', 3: 'Trung cấp', 4: 'Trung cao cấp', 5: 'Cao cấp' } : { 1: 'Sơ cấp 1', 2: 'Sơ cấp 2', 3: 'Trung cấp 3', 4: 'Trung cấp 4', 5: 'Cao cấp 5', 6: 'Cao cấp 6' };
const GLV = n => LANG === 'ja' ? 'N' + (6 - n) : 'TOPIK ' + n;
const GLVS = () => LANG === 'ja' ? [1, 2, 3, 4, 5].filter(n => n === 1 || grammarList().some(g => g.lv === n)) : [1, 2, 3, 4, 5, 6];

function grammarList() {
  const mine = Object.values(ST.grammar || {}).filter(g => !g.del);
  const lib = typeof GRAMMAR_LIB !== 'undefined' ? GRAMMAR_LIB : [];
  const list = mine.length || lib.length ? [...lib, ...mine.map(g => ({ ...g, idx: 1000 + (g.idx ?? 0) }))] : GRAMMAR_SEED.map(g => ({ ...g, sample: true }));
  return list.sort((a, b) => a.lv - b.lv || (a.idx ?? 0) - (b.idx ?? 0));
}
function gramById(id) { return (ST.grammar || {})[id] || (typeof GRAMMAR_LIB !== 'undefined' && GRAMMAR_LIB.find(g => g.id === id)) || GRAMMAR_SEED.find(g => g.id === id); }
const gramDiffs = lv => (typeof GRAM_DIFF !== 'undefined' ? GRAM_DIFF : []).filter(d => !lv || d.lv === lv);
function gramStat(id) { ST.gstat = ST.gstat || {}; return ST.gstat[id] || { n: 0, best: 0, ok: false }; }
function exHtmlGram(e, hid) {
  const raw = e.ko.replace(/[\[\]]/g, '');
  const k = LANG === 'ja' ? JA.markHtml(e.ko) : e.ko.split(/(\[.+?\])/).map(p => /^\[.+\]$/.test(p) ? `<mark>${exLookHtml(p.slice(1, -1))}</mark>` : exLookHtml(p)).join('');
  return `<div class="ex"><div class="row" style="align-items:flex-start"><div class="k ko grow" data-lk="${esc(raw)}" data-lv="${esc(e.vi || '')}">${k}</div><button class="say" style="width:28px;height:28px;font-size:13px" onclick="TTS.speak(this.dataset.t)" data-t="${esc(raw)}">🔊</button></div>
    ${e.vi ? `<div class="v ${hid ? 'hid' : ''}" onclick="this.classList.toggle('hid')">${esc(e.vi)}</div>` : ''}</div>`;
}

let gramLv = 0;
function GrammarPage(lv) {
  if (lv) gramLv = lv === 'my' ? 'my' : +lv || 0;
  const my = gramLv === 'my';
  const all = grammarList();
  const list = gramLv && !my ? all.filter(g => g.lv === gramLv) : all;
  const sample = all.some(g => g.sample);
  app().innerHTML = `${topBar('Ngữ pháp', '', `<button class="iconbtn" onclick="GramPaste.open()" title="Thêm ngữ pháp (dán văn bản hoặc chọn file)">＋</button>`)}
    <div class="search"><input class="inp" id="gq" type="search" placeholder="🔎 Tìm ngữ pháp bằng ${LC.name} hoặc tiếng Việt…" value="${esc(GQ)}" oninput="GQ=this.value;gramSearch()" autocomplete="off"></div>
    <div id="gres"></div>
    <div id="gmain">
    <div class="filters" style="margin:4px 0 12px"><button class="pill ${!gramLv ? 'on' : ''}" onclick="gramGo(0)">Tất cả</button><button class="pill ${my ? 'on' : ''}" onclick="gramGo('my')">★ Ngữ pháp của tôi <span class="muted gmy-n">${GStar.list().length}</span></button>${GLVS().map(n => `<button class="pill ${gramLv === n ? 'on' : ''}" onclick="gramGo(${n})">${GLV(n)} <span class="muted">${all.filter(g => g.lv === n).length}</span></button>`).join('')}</div>
    ${sample ? `<div class="card small" style="margin-bottom:12px;background:var(--amberbg)">Đây là <b>${all.length} ngữ pháp mẫu</b> để chị xem cách hiển thị. Khi chị gửi dữ liệu ngữ pháp, em sẽ nạp vào và các mẫu này tự ẩn.</div>` : ''}
    ${my ? GStar.page() : ''}
    ${list.length && !my ? `<button class="btn block" style="margin-bottom:12px" onclick="go('gplay/${gramLv ? 'lv' + gramLv : 'all'}')">✏️ Luyện tập ${gramLv ? GLV(gramLv) : 'tất cả'} (${list.length} ngữ pháp)</button>` : ''}
    ${GLVS().filter(n => !my && (!gramLv || n === gramLv)).map(n => {
      const g = list.filter(x => x.lv === n); const dd = gramDiffs(n);
      const head = `<div class="section-t"><h3>${GLV(n)} <span class="muted small">· ${TOPIK_LV_NAME[n]}</span>${g.length ? ` <span class="cnt">${g.length}</span>` : ''}</h3></div>`;
      const diff = dd.length ? `<button class="diffcard" onclick="go('gdiff/${n}')"><span class="gi">⚖️</span><span class="gtx"><b>Phân biệt ngữ pháp dễ nhầm</b><small>${dd.length} bài so sánh · ${dd.reduce((a, d) => a + d.qs.length, 0)} câu luyện tập</small></span><span class="gar">›</span></button>` : '';
      if (!g.length) return head + diff + `<div class="muted small" style="padding:4px 2px 8px">Chưa có ngữ pháp, đang chờ dữ liệu.</div>`;
      const byLesson = (gramLv || LANG === 'ja') && g.some(x => x.lesson);
      if (!byLesson) return head + diff + `<div class="sq-grid">${g.map(gramSquare).join('')}</div>`;
      const ls = [...new Set(g.map(x => x.lesson || 0))];
      return head + diff + ls.map(L => { const gg = g.filter(x => (x.lesson || 0) === L);
        return `<div class="lesson-h"><span>${L ? 'Bài ' + L + (typeof GRAM_LESSON_NAME !== 'undefined' && GRAM_LESSON_NAME[n] && GRAM_LESSON_NAME[n][L] ? ' · ' + GRAM_LESSON_NAME[n][L] : '') : 'Ngữ pháp chị thêm'}</span>${L ? `<button class="btn sm ghost" onclick="go('gplay/les${n}-${L}')">✏️ Luyện bài ${L}</button>` : ''}</div><div class="sq-grid">${gg.map(gramSquare).join('')}</div>`; }).join('');
    }).join('')}</div>`;
  if (GQ) gramSearch();
}
// Đổi nhóm: đổi luôn địa chỉ để menu mở lại đúng nhóm
function gramGo(v) { gramLv = v; const h = 'grammar' + (v ? '/' + v : ''); if (location.hash.slice(1).replace(/^\//, '') === h) GrammarPage(); else go(h); }
const gramRow = g => `<button class="witem" onclick="go('gram/${g.id}')"><span class="grow" style="min-width:0"><div class="w ko">${esc(g.title)}</div><div class="m">${esc(g.mean)}</div></span><span class="chip tp">${GLV(g.lv)}${g.lesson ? ' · Bài ' + g.lesson : ''}</span>${GStar.html(g.id)}</button>`;
let GQ = '';
function gramSearch() {
  const box = $('#gres'), main = $('#gmain'); if (!box) return;
  const q = fold(GQ.trim()), qk = foldKo(GQ);
  if (!q) { box.innerHTML = ''; main.hidden = false; return; }
  main.hidden = true;
  const score = g => { const T = foldKo(g.title);
    const isKo = /[가-힣ㄱ-ㅎ]/.test(qk); if (isKo && T === qk) return 100; if (isKo && T.includes(qk)) return 80;
    const raw = GQ.trim(); const hm = viHit(g.mean, raw); if (hm) return 50 + hm * 10;
    if (qk && /[가-힣]/.test(qk) && foldKo(g.form).includes(qk)) return 40;
    if (viHit(g.explain, raw) === 2) return 30;
    if ((g.ex || []).some(e => (qk && /[가-힣]/.test(qk) && foldKo(e.ko).includes(qk)) || viHit(e.vi, raw) === 2)) return 20; return 0; };
  const res = grammarList().map(g => [g, score(g)]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || a[0].lv - b[0].lv);
  const dd = gramDiffs().filter(d => (/[가-힣ㄱ-ㅎ]/.test(qk) && foldKo(d.title).includes(qk)) || viHit(d.sub, GQ) === 2);
  box.innerHTML = `<div class="small muted" style="margin:8px 2px 10px">${res.length || dd.length ? `Tìm thấy <b>${res.length}</b> ngữ pháp${dd.length ? ` và <b>${dd.length}</b> bài phân biệt` : ''}` : 'Không tìm thấy ngữ pháp nào'} cho “${esc(GQ.trim())}”</div>
    ${dd.map(d => `<button class="diffcard" onclick="go('gdiff/${d.lv}/${d.id}')"><span class="gi">⚖️</span><span class="gtx"><b class="ko">${esc(d.title)}</b><small>Phân biệt · ${esc(d.sub)}</small></span><span class="gar">›</span></button>`).join('')}
    <div class="wlist">${res.map(([g]) => gramRow(g)).join('')}</div>`;
}
function gramSquare(g) {
  const s = gramStat(g.id);
  return `<button class="gsq lv${g.lv}" onclick="go('gram/${g.id}')">
    <span class="gt ko">${esc(g.title)}</span><span class="m">${esc(g.mean)}</span><span class="gs-r"><span class="chip tp">${g.lesson ? 'Bài ' + g.lesson : GLV(g.lv)}</span>${GStar.html(g.id)}</span>${Mark.html('g:' + g.id)}</button>`;
}

function GramPage(id) {
  const g = gramById(id); if (!g) return go('grammar');
  // Mở từ Ngữ pháp của tôi thì nút trước/sau đi trong danh sách đó
  const mine = gramLv === 'my' ? GStar.groups().flat() : [], my = mine.some(x => x.id === g.id);
  const list = my ? mine : grammarList().filter(x => x.lv === g.lv); const i = list.findIndex(x => x.id === g.id);
  const prev = list[i - 1], next = list[i + 1]; const s = gramStat(g.id);
  app().innerHTML = `${topBar(my ? 'Ngữ pháp của tôi' : GLV(g.lv), 'grammar/' + (my ? 'my' : g.lv), `${GStar.html(g.id, 'big')}<span class="muted small">${i + 1}/${list.length}</span>${g.sample || g.lib ? '' : `<button class="iconbtn" onclick="GramEdit.open('${g.id}')" title="Sửa">✎</button>`}`)}
    <div class="detail card" id="gd">
      <div class="center"><span class="chip tp">${GLV(g.lv)} · ${TOPIK_LV_NAME[g.lv]}${g.lesson ? ' · Bài ' + g.lesson : ''}</span>${g.sample ? ' <span class="chip lrn">mẫu</span>' : ''} ${Mark.html('g:' + g.id)}</div>
      <h2 class="ko center" style="font-size:30px;margin:10px 0 4px">${esc(g.title)}</h2>
      <div class="center vi" style="font-size:19px;font-weight:600">${esc(g.mean)}</div>
      ${g.form ? `<div class="comp" style="margin-top:14px"><b>Cách kết hợp:</b> <span class="ko">${esc(g.form)}</span></div>` : ''}
      ${g.explain ? `<div style="margin-top:12px;line-height:1.6;white-space:pre-line">${esc(g.explain)}</div>` : ''}
      ${LANG === 'ko' ? KoConj.table(g) : ''}
      ${gramDrill(g)}
      ${g.syn?.length ? `<div class="section-t" style="margin-top:16px"><h3>Ngữ pháp có thể thay thế</h3></div><div class="row wrap" style="gap:8px">${g.syn.map(x => `<span class="pill ko">${esc(x)}</span>`).join('')}</div>` : ''}
      ${g.ex?.length ? `<div class="section-t" style="margin-top:16px"><h3>Ví dụ</h3><button class="btn sm ghost" onclick="setS('hideExVi',!ST.settings.hideExVi);route()">${ST.settings.hideExVi ? 'Hiện' : 'Ẩn'} bản dịch</button></div><div class="exs">${g.ex.map(e => exHtmlGram(e, ST.settings.hideExVi)).join('')}</div>` : ''}
      ${s.n ? `<p class="small muted center">Đã luyện ${s.n} lần · tốt nhất ${s.best}%</p>` : ''}
    </div>
    <div class="pager">
      <button class="btn" ${prev ? `onclick="go('gram/${prev.id}')"` : 'disabled'}>‹ ${prev ? esc(prev.title) : ''}</button>
      <button class="btn primary" onclick="go('gplay/${g.id}')">✏️ Luyện tập</button>
      <button class="btn" ${next ? `onclick="go('gram/${next.id}')"` : 'disabled'}>${next ? esc(next.title) : ''} ›</button>
    </div>`;
  swipe($('#gd'), d => { const t = d > 0 ? next : prev; if (t) go('gram/' + t.id); });
  const key = e => { if (Modal.isOpen()) return; if (e.key === 'ArrowLeft' && prev) go('gram/' + prev.id); if (e.key === 'ArrowRight' && next) go('gram/' + next.id); };
  document.addEventListener('keydown', key); cleanup = () => document.removeEventListener('keydown', key);
}

/* ---------- Câu luyện dịch của từng ngữ pháp (lấy từ trang Luyện dịch) ---------- */
function gramSents(g) {
  if (typeof trSets !== 'function' || LANG !== 'ko') return [];
  const out = [], seen = new Set();
  for (const s of trSets()) if (trGram(s)?.id === g.id) for (const it of s.items) if (it.vi && it.ko && !seen.has(it.vi)) { seen.add(it.vi); out.push(it); }
  return out;
}
let gdShow = 10, gdId = null;
function gramDrill(g) {
  if (gdId !== g.id) { gdId = g.id; gdShow = 10; }
  const list = gramSents(g); if (!list.length) return '';
  return `<div class="section-t" style="margin-top:16px"><h3>Dịch câu <span class="cnt">${list.length}</span></h3></div>
    ${list.slice(0, gdShow).map((it, k) => `<div class="gd-s"><div class="gd-vi">${k + 1}. ${esc(it.vi)}</div>
      <input class="inp ko" placeholder="Gõ câu ${LC.name}… (Enter để xem đáp án)" onkeydown="if(event.key==='Enter'&&!event.isComposing){event.preventDefault();event.stopPropagation();gramPeek(this)}">
      <div class="gd-a ko" hidden>${esc(it.ko)} <button class="say" style="width:28px;height:28px;font-size:13px" onclick="TTS.speak(this.dataset.t)" data-t="${esc(it.ko.split('/')[0])}">🔊</button></div></div>`).join('')}
    ${list.length > gdShow ? `<button class="btn ghost block" onclick="gdShow+=10;route()">Xem thêm ${Math.min(10, list.length - gdShow)} câu</button>` : ''}`;
}
function gramPeek(inp) {
  const a = inp.nextElementSibling; if (!a.hidden) { const all = [...document.querySelectorAll('.gd-s .inp')]; all[all.indexOf(inp) + 1]?.focus(); return; }
  a.hidden = false;
}

/* ---------- Luyện tập ngữ pháp ---------- */
function GramPlay(scope) {
  const all = grammarList(), { focus, back } = gramScope(scope);
  if (!focus.length) return go(back);
  const pool = all.length >= 4 ? all : GRAMMAR_SEED;
  const blanks = g => (g.ex || []).filter(e => /\[.+?\]/.test(e.ko));
  const others = (g, f) => shuffle(pool.filter(x => x.id !== g.id)).map(f).filter(Boolean);
  // Câu hỏi: điền chỗ trống (chọn), ngữ pháp thay thế, dịch câu
  const qs = [];
  const extra = typeof GRAM_EX !== 'undefined' ? GRAM_EX : {};
  const one = focus.length === 1;
  const trans = (g, e) => ({ t: 'type', g, prompt: e.vi, sub: 'Dịch sang ' + LC.name + ', dùng ngữ pháp ' + g.title, ans: e.ko.replace(/[\[\]]/g, '') });
  for (const g of shuffle(focus)) {
    const x = extra[g.id];
    if (x) {   // có bài soạn sẵn: chia từ → điền từ → dịch câu
      const conj = shuffle(x.conj).slice(0, one ? 99 : 1).map(c => ({ t: 'conj', g, prompt: c.w, sub: 'Chia từ theo: ' + x.form, ans: c.a }));
      const fill = shuffle(x.fill).slice(0, one ? 99 : 1).map(f => ({ t: 'fill', g, prompt: f.s.replace(/\[.+?\]/, '＿＿＿'), sub: f.vi, hint: f.w, ans: f.s.match(/\[(.+?)\]/)[1], full: f.s.replace(/[\[\]]/g, '') }));
      const sents = shuffle(gramSents(g)).slice(0, one ? 8 : 1);
      qs.push(...conj, ...fill, ...(sents.length ? sents : shuffle(blanks(g)).slice(0, 1)).map(e => trans(g, e)));
      continue;
    }
    for (const e of shuffle(blanks(g))) {
      const ans = e.ko.match(/\[(.+?)\]/)[1];
      const opts = [ans]; for (const o of others(g, x => { const b = blanks(x)[0]; return b && b.ko.match(/\[(.+?)\]/)[1]; })) { if (opts.length >= 4) break; if (!opts.includes(o)) opts.push(o); }
      qs.push({ t: 'blank', g, prompt: e.ko.replace(/\[.+?\]/, '＿＿＿'), sub: e.vi, ans, opts: shuffle(opts) });
    }
    if (g.syn?.length) {
      const ans = shuffle(g.syn)[0];
      const rest = shuffle(all.filter(x => x.id !== g.id && x.syn).flatMap(x => x.syn)).filter(x => !g.syn.includes(x));
      qs.push({ t: 'syn', g, prompt: g.title, sub: 'Ngữ pháp nào có thể thay thế?', ans, opts: shuffle([ans, ...new Set(rest)].slice(0, 4)) });
    }
    const sents = gramSents(g);
    for (const e of (sents.length ? shuffle(sents).slice(0, one ? 8 : 1) : shuffle(blanks(g)).slice(0, 1))) qs.push(trans(g, e));
  }
  const Q = one ? (extra[focus[0].id] ? qs : shuffle(qs)) : shuffle(qs).slice(0, 15);
  let i = 0, score = 0; const res = {};
  function render() {
    if (i >= Q.length) return finish();
    const q = Q[i];
    app().innerHTML = `${topBar('Luyện ngữ pháp', back, `<span class="muted">${i + 1}/${Q.length}</span>`)}
      <div class="progress"><i style="width:${i / Q.length * 100}%"></i></div>
      <div class="card qbox">
        <div class="small muted">${esc(q.sub)}</div>
        <div class="qprompt ${q.t === 'mean' ? '' : 's'} ${q.t !== 'type' ? 'ko' : ''}">${esc(q.prompt)}</div>
        ${q.t === 'conj' || q.t === 'fill' ? `${q.hint ? `<div class="small muted">Từ cho sẵn: <b class="ko">${esc(q.hint)}</b></div>` : ''}<input class="inp ko" id="gin" autocomplete="off" placeholder="Gõ đáp án… (Enter)" style="margin-top:12px;font-size:19px;text-align:center" onkeydown="if(event.key==='Enter'&&!event.isComposing){event.preventDefault();event.stopPropagation();document.querySelector('#gfb #nextq')?GramPlay.next():GramPlay.input()}"><button class="btn primary block" style="margin-top:10px" id="gchk" onclick="GramPlay.input()">Kiểm tra</button>`
        : q.t === 'type' ? `<textarea class="inp ko" id="gans" style="margin-top:12px;font-size:17px" placeholder="Gõ câu ${LC.name}…"></textarea><button class="btn primary block" style="margin-top:10px" onclick="GramPlay.check()">Xem đáp án</button>`
        : `<div class="opts">${q.opts.map(o => `<button class="opt ko" data-v="${esc(o)}" onclick="GramPlay.pick(this)">${esc(o)}</button>`).join('')}</div>`}
        <div id="gfb" style="margin-top:12px"></div></div>`;
    qnav(i, d => { if (i + d >= 0) { i += d; render(); } });
    $('#gin')?.focus({ preventScroll: true });
  }
  GramPlay.input = () => {
    const q = Q[i], el = $('#gin'); if (!el || el.readOnly) return;
    const n = x => String(x).replace(/[\s\p{P}]/gu, '');
    const ok = q.ans.split('/').some(a => n(a) === n(el.value)) || (!!q.full && n(q.full) === n(el.value));
    el.readOnly = true; el.style.borderColor = ok ? 'var(--green)' : 'var(--red)'; $('#gchk').style.display = 'none';
    fb(ok, `<div class="ko" style="font-size:19px;font-weight:600;margin-bottom:6px">${esc(q.full || q.ans.split('/').join(' · '))}</div>`);
    TTS.speak(q.full || q.ans.split('/')[0]);
  };
  function fb(ok, extra = '') {
    const q = Q[i];
    if (!q.graded) { if (!ok) requeue(Q, i); if (!q.again) { if (ok) score++; const r = res[q.g.id] = res[q.g.id] || { n: 0, ok: 0 }; r.n++; if (ok) r.ok++; } q.graded = true; }
    const typed = $('#gin') || $('#gans'); if (typed) typed.readOnly = true;
    $('#gfb').innerHTML = `${extra}<div style="font-weight:700;color:${ok ? '#4d9a6c' : '#c35f5f'}">${ok ? '✓ Chính xác!' : '✗ Chưa đúng'}</div>
      <div class="small" style="margin-top:4px"><b class="ko">${esc(q.g.title)}</b>: ${esc(q.g.mean)}</div>
      ${!ok && typed ? '<button class="btn block" style="margin-top:12px" onclick="GramPlay.retry()">✏️ Viết lại <span class="kbd">Cách</span></button>' : ''}
      <button class="btn primary block" style="margin-top:${!ok && typed ? 8 : 12}px" id="nextq" onclick="GramPlay.next()">Tiếp tục <span class="kbd">Enter</span></button>`;
    if (!ok && typed) Rewrite.arm(typed, GramPlay.retry);
  }
  GramPlay.pick = el => {
    if ($('.opt.ok,.opt.bad')) return;
    const q = Q[i]; const ok = el.dataset.v === q.ans;
    $$('.opt').forEach(b => { if (b.dataset.v === q.ans) b.classList.add('ok'); }); if (!ok) el.classList.add('bad');
    TTS.speak(q.t === 'blank' ? q.prompt.replace('＿＿＿', q.ans) : q.ans);
    fb(ok);
  };
  GramPlay.check = () => {
    const q = Q[i]; const mine = $('#gans').value.trim();
    $('#gfb').innerHTML = `<div class="small muted">Đáp án tham khảo</div><div class="ko" style="font-size:18px;font-weight:600;margin:4px 0">${esc(q.ans)}</div>
      ${mine ? `<div class="diff ko">${diffHtml(mine, q.ans)}</div>` : ''}
      <div class="row" style="margin-top:10px"><button class="btn block grow g1" onclick="GramPlay.self(0)">Chưa đúng</button><button class="btn block grow g3" onclick="GramPlay.self(1)">Đúng rồi</button></div>`;
    TTS.speak(q.ans);
  };
  GramPlay.self = ok => { fb(!!ok); };
  GramPlay.next = () => { i++; render(); };
  GramPlay.retry = keep => { $('#gfb').innerHTML = ''; if ($('#gchk')) $('#gchk').style.display = ''; Rewrite.open($('#gin') || $('#gans'), keep); };
  function finish() {
    const total = Q.filter(x => !x.again).length;
    ST.gstat = ST.gstat || {};
    for (const [id, r] of Q.redo ? [] : Object.entries(res)) {
      const s = { ...gramStat(id) }; const pct = Math.round(r.ok / r.n * 100);
      s.n++; s.best = Math.max(s.best, pct); s.ok = s.ok || pct >= 80; s.u = Date.now(); ST.gstat[id] = s; Mark.done('g:' + id);
    }
    save();
    const pct = Math.round(score / total * 100);
    app().innerHTML = `${topBar('Kết quả', back)}<div class="card done-box"><div class="big">${pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div>
      <h2>${score}/${total} câu đúng</h2>
      <div class="wlist" style="text-align:left">${Object.entries(res).map(([id, r]) => { const g = gramById(id); return `<button class="witem" onclick="go('gram/${id}')"><span class="grow"><b class="ko">${esc(g.title)}</b><div class="m">${esc(g.mean)}</div></span><span class="chip ${r.ok === r.n ? 'done' : 'hard'}">${r.ok}/${r.n}</span>${GStar.html(id)}</button>`; }).join('')}</div>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" onclick="route()">Làm lượt mới</button><button class="btn ghost" onclick="go('${back}')">Quay lại</button></div></div>`;
    redoBar(Q, () => { i = 0; score = 0; Object.keys(res).forEach(k => delete res[k]); render(); });
  }
  render();
}

/* ---------- Nhập ngữ pháp từ file txt ----------
   Mỗi dòng (cách bằng Tab): TOPIK | ngữ pháp | ý nghĩa | cách kết hợp | giải thích | ví dụ 1 | ví dụ 2 | ví dụ 3
   Ví dụ dạng "câu Hàn – câu Việt"; phần ngữ pháp trong câu Hàn đặt trong [ ] (không bắt buộc). */
const GramImport = {
  pick() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.txt,.tsv,.json,text/plain,application/json'; inp.multiple = true; inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.onchange = async () => { const j = [...inp.files].find(f => /\.json$/i.test(f.name)); if (j) { inp.remove(); return KoPack.read(j); } const texts = []; for (const f of inp.files) texts.push(await f.text()); inp.remove(); GramPaste.fill(texts.join('\n\n')); };
    inp.click();
  },
  parse(text) {
    const out = [];
    for (const line of text.replace(/^﻿/, '').split(/\r?\n/)) {
      const c = line.split('\t').map(x => x.trim()); if (c.length < 3) continue;
      const lv = +String(c[0]).replace(/\D/g, ''); if (!(lv >= 1 && lv <= 6) || !c[1]) continue;
      const ex = c.slice(5).filter(Boolean).map(x => KParser.splitExample(x.replace(/\[/g, '⟦').replace(/\]/g, '⟧'))).filter(Boolean)
        .map(e => ({ ko: e.ko.replace(/⟦/g, '[').replace(/⟧/g, ']'), vi: e.vi }));
      out.push({ lv, title: c[1], mean: c[2] || '', form: c[3] || '', explain: c[4] || '', ex });
    }
    return out;
  },
  commit() {
    ST.grammar = ST.grammar || {};
    const byTitle = {}; Object.values(ST.grammar).forEach(g => byTitle[g.lv + '|' + g.title] = g);
    let n = Object.keys(ST.grammar).length;
    for (const r of this.rows) {
      const old = byTitle[r.lv + '|' + r.title];
      if (old) { for (const k in r) if (Array.isArray(r[k]) ? r[k].length : r[k]) old[k] = r[k]; old.del = false; touch(old); }
      else { const g = touch({ id: uid('g'), idx: n++, ...(this.rows.length <= 30 ? { by: 'me' } : {}), ...r }); ST.grammar[g.id] = g; }
    }
    save(); Modal.close(); toast('Đã nhập ' + this.rows.length + ' ngữ pháp'); go('grammar');
  }
};

/* ---------- Thêm ngữ pháp bằng văn bản ----------
   Mỗi ngữ pháp một đoạn, mỗi dòng "Nhãn: nội dung" (Ngữ pháp, Cấp, Nghĩa, Cách kết hợp, Giải thích, Ví dụ).
   Ví dụ viết "câu = bản dịch" hoặc bản dịch ở dòng dưới. Nhãn viết không dấu, thiếu nhãn, dán từ bảng (Tab) đều đọc được. */
const GramPaste = {
  JA: LANG === 'ja',
  get sample() {
    return this.JA ? `Ngữ pháp: Vたまま
Cấp: N3
Nghĩa: Vẫn giữ nguyên trạng thái…
Cách kết hợp: Vた + まま · Nの + まま
Giải thích: Làm việc khác khi trạng thái trước chưa thay đổi.
Ví dụ: 電気を[つけたまま]寝ました。 = Tôi để đèn mà ngủ.
Ví dụ: 靴を[はいたまま]入らないでください。 = Đừng đi nguyên giày vào.` : `Ngữ pháp: V-는 바람에
Cấp: 3
Nghĩa: Tại vì… nên… (kết quả không mong muốn)
Cách kết hợp: Gốc động từ + -는 바람에
Giải thích: Nguyên nhân bất ngờ dẫn tới kết quả xấu, vế sau thường ở quá khứ.
Ví dụ: 늦잠을 [자는 바람에] 지각했어요. = Tại ngủ quên nên tôi đến muộn.
Ví dụ: 버스를 [놓치는 바람에] 택시를 탔어요. = Tại lỡ xe buýt nên tôi đi taxi.`;
  },
  LABEL: [['title', /^(ngu phap|cau truc|mau cau|ten ngu phap|문법|文法|文型)( so)?( \d+)?$/], ['lv', /^(cap|cap do|trinh do|topik|jlpt|level|bac)$/], ['mean', /^(nghia|y nghia|nghia tieng viet|meaning|뜻|의미|意味)$/],
    ['form', /^(cach ket hop|ket hop|cong thuc|cach chia|cach noi|접속|接続)$/], ['explain', /^(giai thich|cach dung|ghi chu|luu y|chu y|설명|説明)$/], ['syn', /^(thay the|co the thay the|dong nghia|tuong tu|ngu phap (tuong tu|thay the))$/], ['ex', /^(vi du|vd|ex|example|cau vi du|예문|例文|例)( \d+)?$/]],
  FL() { return this.JA ? /[\u3040-\u30ff\u3400-\u9fff]/ : /[가-힣]/; },
  level(s) { const n = +((String(s).match(/[1-6]/) || [])[0] || 0); return !n ? 0 : this.JA ? (n < 6 ? 6 - n : 0) : n; },
  // "câu = bản dịch", "câu (bản dịch)", "câu – bản dịch"…
  ex(line) {
    const FL = this.FL(); let k = -1; for (let i = 0; i < line.length; i++) if (FL.test(line[i])) k = i;
    if (k < 0) return { ko: '', vi: line.trim() };
    const q = line.match(/^(.+?)\s*(?:=|\t|\|)\s*(.+)$/); if (q && FL.test(q[1])) return { ko: q[1].trim(), vi: q[2].trim() };
    k++; while (k < line.length && /[.?!…~"'”’\])」』。！？）]/.test(line[k])) k++;
    return { ko: line.slice(0, k).trim(), vi: line.slice(k).replace(/^[\s\-–—:/>]+/, '').replace(/^\((.*)\)$/, '$1').trim() };
  },
  parse(text, lv0) {
    text = String(text || '').replace(/^\uFEFF/, '').replace(/\r/g, '');
    const lines = text.split('\n');
    if (lines.filter(l => l.split('\t').length >= 3).length > lines.filter(l => l.trim()).length / 2) return GramImport.parse(text);
    const FL = this.FL(), out = []; let cur = null, f = '', gap = false, dl = 0;
    const start = t => { const m = t.match(/^(.*?)\s*[（(]?\b(?:TOPIK|JLPT)\s*(N?[1-6])[)）]?\s*$/i); cur = { lv: m ? this.level(m[2]) : 0, d: dl, title: (m ? m[1] : t).trim(), mean: '', form: '', explain: '', ex: [] }; out.push(cur); f = 'title'; };
    const addEx = s => { const e = this.ex(s); if (!e) return; const last = cur.ex[cur.ex.length - 1]; if (e.ko) cur.ex.push(e); else if (last && !last.vi) last.vi = e.vi; else if (last && e.vi) last.vi += ' ' + e.vi; };
    const sent = s => FL.test(s) && /[.?!。？！…]["”』」)]?(\s|$|\s*[=–—])/.test(s) && s.replace(/[^가-힣\u3040-\u30ff\u3400-\u9fff]/g, '').length > 4;
    for (const raw of lines) {
      const line = raw.replace(/^[\s•●▪■*#>]+|[\s*]+$/g, '').replace(/^[-–]\s+/, ''); if (!line) { gap = true; continue; }
      const m = line.match(/^(?:\d+[.)]\s*)?([^:：=]{1,28}?)\s*[:：]\s*(.*)$/); const key = m && fold(m[1]).replace(/[^a-z0-9가-힣\u3400-\u9fff ]/g, '').trim(); const lab = key && this.LABEL.find(([, re]) => re.test(key));
      if (lab) {
        const v = m[2].trim(); f = lab[0]; gap = false;
        if (f === 'title') { start(v); if (!v) cur.wait = 1; continue; }
        if (f === 'lv') { if (cur && !cur.lv) cur.lv = this.level(v); else if (!cur) dl = this.level(v); continue; }
        if (!cur) continue; if (!v) continue;
        if (f === 'ex') addEx(v); else if (f === 'syn') cur.syn = v.split(/\s*[,;、]\s*/).filter(Boolean); else cur[f] = cur[f] ? cur[f] + '\n' + v : v;
        continue;
      }
      if (/^(TOPIK|JLPT|Cấp|N)\s*N?[1-6]$/i.test(line)) { dl = this.level(line); gap = true; continue; }
      if (cur && cur.wait) { cur.title = line; delete cur.wait; gap = false; continue; }
      const head = line.replace(/^\d+[.)]\s*/, '');
      if (!sent(head) && (!cur || gap) && (FL.test(head) || /^[〜~]/.test(head))) { const p = head.split(/\s*[:：=–—]\s*|\s+-\s+/); start(p[0]); cur.mean = p.slice(1).join(' – ').trim(); gap = false; continue; }
      gap = false; if (!cur) continue;
      if (sent(head) || f === 'ex') { f = 'ex'; addEx(head); continue; }
      if (!cur.mean) { cur.mean = line; f = 'mean'; } else if (!cur.form && /\+/.test(line) && f !== 'explain') { cur.form = line; f = 'form'; } else cur.explain = cur.explain ? cur.explain + '\n' + line : line;
    }
    return out.filter(g => g.title).map(({ d, wait, ...g }) => ({ ...g, lv: g.lv || d || lv0 || 1, ex: g.ex.map(e => /\[.+?\]/.test(e.ko) ? e : { ko: GramFind.mark(g.title, e.ko), vi: e.vi }) }));
  },
  open(text) {
    const lv = gramLv || this.lv || (this.JA ? 1 : 3);
    Modal.open(`<h3>Thêm ngữ pháp</h3>
      <div class="field"><label>Dán văn bản theo mẫu, thêm nhiều ngữ pháp thì cách nhau một dòng trống</label>
        <textarea class="inp ko gp-x" id="gp_x" rows="9" placeholder="${esc(this.sample)}" oninput="GramPaste.show()"></textarea></div>
      <div class="row wrap" style="gap:8px"><button class="btn sm" onclick="GramPaste.tpl()">Điền mẫu</button><button class="btn sm" onclick="GramPaste.copy()">Chép mẫu</button><button class="btn sm" onclick="GramImport.pick()">📄 Chọn file</button>
        <label class="small gp-lv">Cấp <select class="inp" id="gp_lv" onchange="GramPaste.show()">${(this.JA ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6]).map(n => `<option value="${n}" ${n === lv ? 'selected' : ''}>${GLV(n)}</option>`).join('')}</select></label></div>
      <div id="gp_p" class="gp-p"></div>
      <div class="row" style="margin-top:12px"><button class="btn primary block grow" id="gp_ok" onclick="GramPaste.commit()" disabled>Thêm</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>`);
    $('.modal-bg').dataset.sticky = '1';
    $('#gp_x').value = text || ''; this.show();
  },
  fill(text) { if ($('#gp_x')) { const x = $('#gp_x'); x.value = x.value.trim() ? x.value.trim() + '\n\n' + text : text; this.show(); } else this.open(text); },
  tpl() { this.fill(this.sample); $('#gp_x').focus(); },
  async copy() { try { await navigator.clipboard.writeText(this.sample); } catch (e) { const t = document.createElement('textarea'); t.value = this.sample; $('.modal').appendChild(t); t.select(); document.execCommand('copy'); t.remove(); } toast('Đã chép mẫu'); },
  show() {
    const t = $('#gp_x').value; this.lv = +$('#gp_lv').value; const rows = GramImport.rows = t.trim() ? this.parse(t, this.lv) : [];
    const ok = $('#gp_ok'); ok.disabled = !rows.length; ok.textContent = rows.length ? `Thêm ${rows.length} ngữ pháp` : 'Thêm';
    const has = r => Object.values(ST.grammar || {}).some(g => !g.del && g.lv === r.lv && g.title === r.title);
    $('#gp_p').innerHTML = rows.length ? rows.slice(0, 30).map(r => `<div class="gp-r"><span class="chip tp">${GLV(r.lv)}</span><span class="grow"><b class="ko">${esc(r.title)}</b> <span class="muted">${esc(r.mean)}</span><small>${[r.form && 'cách kết hợp', r.explain && 'giải thích', r.ex.length + ' ví dụ', has(r) && 'cập nhật bản đã có'].filter(Boolean).join(' · ')}</small></span></div>`).join('') + (rows.length > 30 ? `<div class="small muted">và ${rows.length - 30} ngữ pháp nữa</div>` : '')
      : t.trim() ? '<div class="small" style="color:#c35f5f">Chưa thấy tên ngữ pháp. Dòng đầu mỗi đoạn viết: Ngữ pháp: …</div>' : '';
  },
  commit() { this.show(); if (GramImport.rows.length) GramImport.commit(); }
};

const GramEdit = {
  open(id) {
    const g = ST.grammar[id]; if (!g) return; this.g = g;
    const ex = [0, 1, 2].map(i => g.ex[i] || { ko: '', vi: '' });
    Modal.open(`<h3>Sửa ngữ pháp</h3>
      <div class="row"><div class="field grow"><label>Ngữ pháp</label><input class="inp ko" id="g_t" value="${esc(g.title)}"></div>
      <div class="field" style="width:30%"><label>Cấp</label><select class="inp" id="g_lv">${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}" ${g.lv === n ? 'selected' : ''}>${GLV(n)}</option>`).join('')}</select></div></div>
      <div class="field"><label>Ý nghĩa</label><input class="inp" id="g_m" value="${esc(g.mean)}"></div>
      <div class="field"><label>Cách kết hợp</label><input class="inp ko" id="g_f" value="${esc(g.form)}"></div>
      <div class="field"><label>Giải thích</label><textarea class="inp" id="g_e">${esc(g.explain)}</textarea></div>
      ${ex.map((e, i) => `<div class="field"><label>Ví dụ ${i + 1} (phần ngữ pháp đặt trong [ ])</label><input class="inp ko" id="g_k${i}" value="${esc(e.ko)}"><input class="inp" style="margin-top:6px" id="g_v${i}" value="${esc(e.vi)}"></div>`).join('')}
      <div class="row"><button class="btn primary block grow" onclick="GramEdit.save()">Lưu</button><button class="btn ghost block grow" onclick="Modal.close()">Huỷ</button></div>
      <hr class="sep"><button class="btn sm ghost" style="color:#c35f5f" onclick="GramEdit.del()">🗑 Xoá ngữ pháp này</button>`);
  },
  save() {
    const v = id => $('#' + id).value.trim(), g = this.g;
    Object.assign(g, { title: v('g_t'), lv: +v('g_lv'), mean: v('g_m'), form: v('g_f'), explain: v('g_e'), ex: [0, 1, 2].map(i => ({ ko: v('g_k' + i), vi: v('g_v' + i) })).filter(e => e.ko).concat(g.ex.slice(3)) });
    touch(g); save(); Modal.close(); route();
  },
  del() { if (!confirm('Xoá ngữ pháp này?')) return; this.g.del = true; touch(this.g); save(); Modal.close(); go('grammar'); }
};

/* ---------- Phân biệt ngữ pháp dễ nhầm ---------- */
function GramDiff(lv, id) {
  lv = +lv || 2; const dd = gramDiffs(lv);
  if (!id) {
    app().innerHTML = `${topBar('Phân biệt ngữ pháp', 'grammar/' + lv)}

      <button class="btn primary block" style="margin-bottom:14px" onclick="go('gdiff/${lv}/mix')">🎯 Trộn tất cả (${Math.min(15, dd.reduce((a, d) => a + d.qs.length, 0))} câu ngẫu nhiên)</button>
      <div class="hub">${dd.map((d, i) => { const st = gramStat(d.id); return `<button class="game gm${i % 6}" onclick="go('gdiff/${lv}/${d.id}')"><span class="gi">⚖️</span><span class="gtx"><b class="ko">${esc(d.title)}</b><small>${esc(d.sub)} · ${d.qs.length} câu${st.n ? ` · tốt nhất ${st.best}%` : ''}</small></span><span class="gar">›</span></button>`; }).join('')}</div>`;
    return;
  }
  const d = dd.find(x => x.id === id);
  if (id !== 'mix' && !d) return go('gdiff/' + lv);
  if (d && !GramDiff._go) {
    app().innerHTML = `${topBar(esc(d.title), 'gdiff/' + lv)}
      <div class="card"><div class="eyebrow">So sánh</div><h2 class="ko" style="margin:4px 0 10px;font-size:22px">${esc(d.title)}</h2>
        <ul class="dnote">${d.note.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>
      <button class="btn primary block" style="margin-top:14px" onclick="GramDiff._go=1;route()">✏️ Làm ${d.qs.length} câu luyện tập</button>`;
    return;
  }
  GramDiff._go = 0;
  const Q = d ? shuffle(d.qs.map(q => ({ ...q, d }))) : shuffle(dd.flatMap(x => x.qs.map(q => ({ ...q, d: x })))).slice(0, 15);
  const back = d ? 'gdiff/' + lv + '/' + d.id : 'gdiff/' + lv;
  let i = 0, score = 0;
  const render = () => {
    if (i >= Q.length) return finish();
    const q = Q[i];
    app().innerHTML = `${topBar('Phân biệt ngữ pháp', 'gdiff/' + lv, `<span class="muted">${i + 1}/${Q.length}</span>`)}
      <div class="progress"><i style="width:${i / Q.length * 100}%"></i></div>
      <div class="card qbox"><div class="small muted">${d ? 'Chọn đáp án đúng' : esc(q.d.title)}</div>
        <div class="qprompt s ko">${esc(q.q).replace('( )', '<span class="blank">＿＿＿</span>')}</div>
        <div class="opts">${q.o.map((o, k) => `<button class="opt ko" data-k="${k}" onclick="GramDiff.pick(${k})">${esc(o)}</button>`).join('')}</div>
        <div id="gfb" style="margin-top:12px"></div></div>`;
    qnav(i, d => { if (i + d >= 0) { i += d; render(); } });
  };
  GramDiff.pick = k => {
    if ($('.opt.ok,.opt.bad')) return;
    const q = Q[i]; const ok = k === q.a; if (!q.graded) { if (ok && !q.again) score++; if (!ok) requeue(Q, i); q.graded = true; }
    $$('.opt').forEach(b => { if (+b.dataset.k === q.a) b.classList.add('ok'); });
    if (!ok) $(`.opt[data-k="${k}"]`).classList.add('bad');
    const full = q.q.replace('( )', q.o[q.a]).replace(/^A: .*? B: /, '');
    $('#gfb').innerHTML = `<div style="font-weight:700;color:${ok ? '#4d9a6c' : '#c35f5f'}">${ok ? '✓ Chính xác!' : '✗ Chưa đúng'}</div>
      <div class="small" style="margin-top:6px;line-height:1.6">${esc(q.expl)}</div>
      <button class="btn primary block" style="margin-top:12px" onclick="GramDiff.next()">Tiếp tục</button>`;
    TTS.speak(full);
  };
  GramDiff.next = () => { i++; render(); };
  const finish = () => {
    const total = Q.filter(x => !x.again).length;
    const pct = Math.round(score / total * 100);
    if (d && !Q.redo) { ST.gstat = ST.gstat || {}; const st = gramStat(d.id); st.n++; st.best = Math.max(st.best, pct); st.ok = st.best >= 80; st.u = Date.now(); ST.gstat[d.id] = st; save(); }
    app().innerHTML = `${topBar('Kết quả', 'gdiff/' + lv)}<div class="card done-box"><div class="big">${pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div><h2>${score}/${total} câu đúng</h2>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" onclick="GramDiff._go=1;route()">Làm lại</button><button class="btn ghost" onclick="go('gdiff/${lv}')">Các bài khác</button></div></div>`;
    redoBar(Q, () => { i = 0; score = 0; render(); });
  };
  render();
}
