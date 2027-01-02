/* ===== Mẫu giao diện của cả 4 tiếng: mẫu thiết kế, nền tối, trang chủ, thẻ ===== */
'use strict';
(() => {
  // mẫu đầu tiên là mặc định; 'classic' = giao diện gốc của tiếng Hàn, tiếng Anh
  const THEMES = {
    ko: [['classic', 'Hiện tại'], ['hanok', 'Hanok'], ['jeju', 'Đảo Jeju'], ['spring', 'Xuân hoa đào'], ['seoul', 'Seoul hoàng hôn'], ['cafe', 'Quán cà phê']],
    en: [['classic', 'Hiện tại'], ['london', 'London'], ['oxford', 'Thư viện Oxford'], ['nyc', 'New York'], ['cots', 'Đồng quê Anh']],
    zh: [['cung', 'Cố cung'], ['mac', 'Thuỷ mặc'], ['son', 'Sơn thuỷ']],
    ja: [['anhdao', 'Hoa anh đào'], ['washi', 'Washi kimono'], ['momiji', 'Kyoto lá đỏ'], ['natsu', 'Hiên nhà mùa hè'], ['yuki', 'Làng tuyết'], ['matsuri', 'Đêm hội đèn lồng']],
  }[LANG];
  const MODES = [['light', 'Sáng'], ['dark', 'Tối'], ['auto', 'Theo máy']];
  const INFO = {
    cung: { brand: 'Hán Cung', seal: '汉', fx: 'petal', fxc: '#d9564c' },
    mac: { brand: 'Mặc Hương', seal: '墨', fx: 'petal', fxc: '#c23a30', round: true },
    son: { brand: 'Sơn Thuỷ', seal: '山', fx: 'leaf', fxc: '#d8603a' },
    anhdao: { brand: 'Sakura', seal: '桜', fx: 'petal', fxc: '#f28ca6' },
    jeju: { brand: 'Đảo Jeju', seal: '귤', fx: 'petal', fxc: '#f2a03c' },
    spring: { brand: 'Xuân hoa đào', seal: '봄', fx: 'petal', fxc: '#f497b0' },
    seoul: { brand: 'Seoul', seal: '서', fx: 'petal', fxc: '#f59a7a' },
    cafe: { brand: 'Quán cà phê', seal: '곰', fx: 'leaf', fxc: '#c4764a' },
    oxford: { brand: 'Oxford', seal: 'Ox', fx: 'leaf', fxc: '#b0603c' },
    nyc: { brand: 'New York', seal: 'NY', fx: 'leaf', fxc: '#e0a52c' },
    cots: { brand: 'Đồng quê', seal: 'En', fx: 'petal', fxc: '#e59aa0' },
    hanok: { brand: 'Hanok', seal: '한', fx: 'leaf', fxc: '#d7191f' },
    london: { brand: 'London', seal: 'A', fx: 'petal', fxc: '#ee9ab0' },
    washi: { brand: 'Wagokoro', seal: '和', fx: 'petal', fxc: '#ee8da6', round: true },
    momiji: { brand: 'Momiji', seal: '紅', fx: 'leaf', fxc: '#d9533c', scene: true },
    natsu: { brand: 'Natsu', seal: '夏', fx: 'petal', fxc: '#8fb8e6', scene: true },
    yuki: { brand: 'Yuki', seal: '雪', fx: 'snow', fxc: '#ffffff', scene: true },
    matsuri: { brand: 'Matsuri', seal: '祭', fx: 'petal', fxc: '#ffb45e', scene: true },
  };
  const NAVCH = LANG === 'ko' ? { home: '집', vocab: '말', grammar: '문', read: '읽', trans: '역', practice: '연', library: '책', settings: '설', pairs: '비' }
    : LANG === 'en' ? { home: 'H', vocab: 'V', idiom: 'P', zread: 'R', ztrans: 'T', zmail: 'W', zspeak: 'S', practice: 'Q', library: 'L', settings: 'O' }
    : LANG === 'zh' ? { home: '宫', vocab: '词', idiom: '成', zread: '读', ztrans: '译', zmail: '写', zspeak: '说', practice: '练', library: '库', settings: '设' }
    : { home: '家', kana: 'あ', vocab: '語', grammar: '文', zread: '読', ztrans: '訳', video: '映', practice: '練', library: '庫', settings: '設' };
  const root = document.documentElement;
  const KEY = 'tv-th-' + LANG;
  const sys = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const cached = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const pref = () => (typeof ST !== 'undefined' && ST && ST.settings) ? ST.settings : cached();
  const themeId = () => THEMES.some(t => t[0] === pref().theme) ? pref().theme : THEMES[0][0];
  const modeId = () => MODES.some(m => m[0] === pref().mode) ? pref().mode : 'light';
  const isDark = () => modeId() === 'dark' || (modeId() === 'auto' && !!(sys && sys.matches));
  const MENUS = [['left', 'Bên trái'], ['top', 'Phía trên']];
  const menuId = () => pref().menu === 'top' ? 'top' : 'left';
  const on = () => themeId() !== 'classic';
  // Hiệu ứng rơi ở trang chủ (mọi tiếng, mọi mẫu). Chưa chọn thì theo mẫu; mẫu "Hiện tại" mặc định không rơi
  const FXS = [['petal', 'Hoa'], ['leaf', 'Lá'], ['snow', 'Tuyết'], ['rain', 'Mưa'], ['off', 'Dừng']];
  const fxId = () => FXS.some(f => f[0] === pref().fx) ? pref().fx : on() ? INFO[themeId()].fx : 'off';
  const art = name => `art/${themeId()}-${name}.svg`;
  const heroArt = (id = themeId()) => `art/${id}-${isDark() ? 'd' : 'l'}.svg`;

  const navIcons = [...document.querySelectorAll('.side [data-tab] .i, .btm [data-tab] .i')].map(e => ({ e, text: e.textContent, cls: e.className, ch: NAVCH[e.parentElement.dataset.tab] }));
  const meta = document.querySelector('meta[name="theme-color"]');
  const meta0 = meta ? meta.content : '';
  const zk = typeof ZT_KIND === 'undefined' ? [] : Object.values(ZT_KIND).map(k => ({ k, ic: k[0] }));
  let shown = '', brand0 = null;
  function apply() {
    const id = themeId(), th = on(), dk = th && isDark(), k = id + dk + menuId() + fxId();
    root.classList.toggle('mtop', th && menuId() === 'top');
    if (typeof ST !== 'undefined' && ST) try { localStorage.setItem(KEY, JSON.stringify({ theme: id, mode: modeId(), menu: menuId(), fx: pref().fx })); } catch (e) { }
    if (k === shown) return; shown = k;
    THEMES.forEach(t => root.classList.toggle('th-' + t[0], th && t[0] === id));
    root.classList.toggle('th', th); root.classList.toggle('jn', th && !!INFO[id].scene); root.classList.toggle('dk', dk);
    if (meta) meta.content = th ? getComputedStyle(root).getPropertyValue('--bar').trim() || meta0 : meta0;
    const brand = document.querySelector('.side .brand');
    if (brand && th) {
      if (brand0 === null) brand0 = brand.innerHTML;
      brand.innerHTML = `<i class="seal">${INFO[id].seal}</i><div><b>${INFO[id].brand}</b><span id="brandsub">${LC.brand}</span></div>`;
    } else if (brand && brand0 !== null) { brand.innerHTML = brand0; brand.querySelector('#brandsub').textContent = LC.brand; }
    navIcons.forEach(n => { n.e.textContent = th && n.ch ? n.ch : n.text; n.e.className = th && n.ch ? 'i' : n.cls; });
    zk.forEach(z => z.k[0] = th ? '' : z.ic);
    makeFx();
  }
  /* hoa, lá, mưa hoặc tuyết rơi ở trang chủ */
  function makeFx() {
    let box = document.getElementById('fx');
    if (!box) { box = document.createElement('div'); box.id = 'fx'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box); }
    const f = fxId();
    if (f === 'off') { box.innerHTML = ''; return; }
    // màu theo mẫu nếu đúng kiểu của mẫu, không thì hồng cho hoa, cam đỏ cho lá
    const I = on() ? INFO[themeId()] : null;
    box.className = f; box.style.setProperty('--fx', I && I.fx === f ? I.fxc : f === 'leaf' ? '#d8603a' : '#f28ca6');
    const n = f === 'rain' ? 48 : f === 'snow' ? 55 : 22;
    box.innerHTML = Array.from({ length: n }, (_, i) => {
      const size = .6 + (i % 5) * .16, x = (i % 2 ? 1 : -1) * (30 + (i * 13) % 90);
      const time = f === 'rain' ? 3.2 + (i * 7) % 10 / 5 : (f === 'snow' ? 9 : 11) + (i * 7) % 10;
      return `<i style="left:${(i * 37 + i * i * 3 + 11) % 118}%;--s:${size};--x:${x}px;animation-duration:${time}s;animation-delay:-${(i * 2.9) % 17}s"></i>`;
    }).join('');
  }
  const side = document.querySelector('.side');
  const fit = () => root.style.setProperty('--th-top', side.offsetHeight + 'px');
  if (window.ResizeObserver) new ResizeObserver(fit).observe(side);
  apply();
  if (sys && sys.addEventListener) sys.addEventListener('change', () => { apply(); route(); });

  /* bỏ hình sticker (emoji) trên nút, thay bằng chữ */
  const EMO = /[\p{Extended_Pictographic}\u25b6]\uFE0F?\s*/gu;
  const MODECH = { ko: ['카', '연', '짝', '역'], en: ['Aa', 'Q', '⇄', 'T'], zh: ['卡', '练', '配', '译'], ja: ['札', '練', '組', '訳'] }[LANG];
  const strip = t => { const r = t.replace(EMO, ''); EMO.lastIndex = 0; return r; };
  function plain() {
    if (!on()) return;
    document.querySelectorAll('#app .mode .i').forEach((e, i) => { if (e.textContent !== MODECH[i % 4]) e.textContent = MODECH[i % 4]; });
    // lưới thành ngữ (đa số từ dài): ô rộng, hiện đủ nghĩa; tách âm Hán Việt và nghĩa thành hai dòng
    if (LANG === 'zh') document.querySelectorAll('#app .sq-grid.words').forEach(g => {
      const W = [...g.querySelectorAll('.wsq .w')]; if (!W.length || W.filter(e => e.textContent.length >= 4).length * 2 <= W.length) return;
      if (!g.classList.contains('wm-idiom')) g.classList.add('wm-idiom');
      g.querySelectorAll('.wsq .m').forEach(m => {
        const i = m.textContent.indexOf(' — '); if (m.firstElementChild || i < 0) return;
        const a = document.createElement('small'), b = document.createElement('b');
        a.textContent = m.textContent.slice(0, i); b.textContent = m.textContent.slice(i + 3); m.replaceChildren(a, b);
      });
    });
    // chỉ bỏ hình khi nút còn chữ
    document.querySelectorAll('#app .btn, #app .empty .big, #app .switch b, #app b.th-nostk, #app .card > b').forEach(b => {
      if (!strip(b.textContent).trim()) return;
      b.childNodes.forEach(n => { if (n.nodeType === 3) { const r = strip(n.nodeValue); if (r !== n.nodeValue) n.nodeValue = r; } });
    });
    const q = document.getElementById('vq'); if (q) { const r = strip(q.placeholder); if (r !== q.placeholder) q.placeholder = r; }
  }
  new MutationObserver(plain).observe(document.getElementById('app'), { childList: true, subtree: true });

  const baseRoute = route;
  route = function () {
    apply();
    baseRoute();
    const page = location.hash.replace(/^#\/?/, '').split('/')[0];
    document.body.classList.toggle('on-home', !page);
  };

  /* ---------- Số liệu ---------- */
  const learned = ws => ws.filter(w => w.srs && w.srs.state !== 'new').length;
  const reads = () => LANG === 'ko' ? readList() : zReads();
  const sets = () => LANG === 'ko' ? trSets() : zSets();
  const readN = () => reads().length, setN = () => sets().length;
  const readDone = () => reads().filter(r => isRead(r.id)).length;
  const setDone = () => sets().filter(s => (ST.tstat || {})[s.id] || (s.kind === 'bai' && ztbDone(s))).length;
  function stages() {
    const st = (ic, name, done, n, unit, to) => ({ ic, name, done, n, unit, to });
    if (LANG === 'ko') {
      const G = grammarList();
      return [1, 2, 3, 4, 5, 6].map((lv, i) => { const l = G.filter(g => g.lv === lv); return st(['일', '이', '삼', '사', '오', '육'][i], 'TOPIK ' + lv, l.filter(g => gramStat(g.id).ok).length, l.length, 'ngữ pháp', 'grammar/' + lv); });
    }
    if (LANG === 'ja') {
      const rows = t => { const R = JK.rows(t); return [R.filter(r => JK.rowDone(r.id)).length, R.length]; };
      const minna = (a, b) => {
        const ws = vocabDecks().filter(d => { const m = /^mn(\d+)$/.exec(d.id); return m && +m[1] >= a && +m[1] <= b; }).flatMap(d => wordsOf(d.id));
        const G = grammarList().filter(g => { const m = /^mn(\d+)-/.exec(g.id); return m && +m[1] >= a && +m[1] <= b; });
        return [learned(ws) + G.filter(g => gramStat(g.id).ok).length, ws.length + G.length];
      };
      return [st('あ', 'Hiragana', ...rows('h'), 'hàng', 'kana/h'), st('ア', 'Katakana', ...rows('k'), 'hàng', 'kana/k'), st('字', 'Kanji', ...rows('j'), 'nhóm', 'kana/j'),
        st('五', 'N5 · bài 1–25', ...minna(1, 25), 'mục', 'vocab'), st('四', 'N4 · bài 26–50', ...minna(26, 50), 'mục', 'grammar'), st('読', 'Luyện đọc', readDone(), zReads().length, 'bài', 'zread')];
    }
    const seed = vocabDecks().filter(d => d.seed).flatMap(d => wordsOf(d.id)), mine = vocabDecks().filter(d => !d.seed).flatMap(d => wordsOf(d.id)), idm = allWords().filter(isIdiom);
    if (LANG === 'en') return [st('I', 'Từ theo chủ đề', learned(seed), seed.length, 'từ', 'vocab'), st('II', 'Từ của tôi', learned(mine), mine.length, 'từ', 'vocab'), st('III', IDM.name, learned(idm), idm.length, 'câu', 'idiom'),
      st('IV', 'Luyện đọc', readDone(), readN(), 'bài', 'zread'), st('V', 'Luyện dịch', setDone(), setN(), 'bài', 'ztrans')];
    return [st('壹', 'Từ chuyên ngành', learned(seed), seed.length, 'từ', 'vocab'), st('贰', 'Từ của tôi', learned(mine), mine.length, 'từ', 'vocab'), st('叁', 'Thành ngữ', learned(idm), idm.length, 'câu', 'idiom'),
      st('肆', 'Luyện đọc', readDone(), zReads().length, 'bài', 'zread'), st('伍', 'Luyện dịch', setDone(), zSets().length, 'bài', 'ztrans')];
  }
  function progress() {
    const words = allWords().filter(w => !isIdiom(w));
    const rows = [['Từ vựng', learned(words), words.length]];
    if (LANG === 'ja' || LANG === 'ko') { const G = grammarList(); rows.push(['Ngữ pháp', G.filter(g => gramStat(g.id).ok).length, G.length]); }
    else { const I = allWords().filter(isIdiom); rows.push([IDM.name, learned(I), I.length]); }
    rows.push(['Bài đọc', readDone(), readN()]);
    if (LANG === 'ja') { const all = ['h', 'k', 'j'].flatMap(t => JK.rows(t).flatMap(r => JK.chars(r))); rows.push(['Chữ Kana, Kanji', JK.learned(all), all.length]); }
    else rows.push(['Bài dịch', setDone(), setN()]);
    const days = Object.keys(ST.daily).filter(studiedOn).length;
    const hours = Object.values(ST.daily).reduce((a, d) => a + (d.ms || 0), 0) / 3.6e6;
    const time = hours < 1 ? [Math.round(hours * 60), 'phút học'] : [hours.toFixed(1).replace('.', ','), 'giờ học'];
    return `<div class="th-panel"><div class="th-prog">${rows.map(([n, a, b]) => `<div><p><b>${n}</b><span>${a} / ${b}</span></p><i><em style="width:${b ? Math.max(a ? 2 : 0, a / b * 100) : 0}%"></em></i></div>`).join('')}</div>
      <div class="th-days">${[[days, 'ngày đã học'], time, [calcStreak(), 'ngày liên tiếp']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div></div>`;
  }

  /* ---------- Trang chủ ---------- */
  const baseHome = Home;
  Home = function () {
    if (!on()) return baseHome();
    const P = todayPlan(), I = INFO[themeId()];
    const h = new Date().getHours();
    const hello = h < 4 ? 'Chào buổi tối' : h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
    const now = Date.now(); const todo = P.nw.length + P.rev.length + P.lrn.filter(w => w.srs.state === 'learning' && w.srs.due <= now + 20 * MIN).length;
    const S = stages(); const cur = S.find(s => s.done < s.n);
    const card = (key, name, sub, to, pct) => `<button class="th-door" onclick="go('${to}')"><span class="art" style="background-image:url(${art(key)})"></span><b>${name}</b><small>${sub}</small><i><em style="width:${pct}%"></em></i></button>`;
    const words = allWords().filter(w => !isIdiom(w)), pc = (a, b) => b ? a / b * 100 : 0;
    const gr = LANG === 'ja' || LANG === 'ko', G = gr ? grammarList() : [], idm = gr ? [] : allWords().filter(isIdiom);
    app().innerHTML = `${topBar('Trang chủ')}
    <section class="th-hero ${I.round ? 'round' : ''}">
      <div class="th-art" style="background-image:url(${heroArt()})"></div>
      <div class="th-txt">
        ${dayQuoteHtml()}
        <h2>${hello}</h2>
        <div class="th-today">${[['new', P.nw, 'từ mới'], ['lrn', P.lrn, 'đang học'], ['rev', P.rev, 'cần ôn'], ['done', P.done, 'đã ôn']].map(([k, l, n]) => `<button onclick="go('today/${k}')"><b>${l.length}</b><span>${n}</span></button>`).join('')}</div>
        <button class="th-go" onclick="go('study/all')" ${todo ? '' : 'disabled'}>${todo ? 'Học hôm nay' : 'Hôm nay đã xong'}</button>
        ${P.over ? `<button class="th-sub" onclick="MoreRev.open(${P.over})">Còn ${P.over} từ cần ôn, ôn thêm nhé</button>` : ''}
        ${LANG === 'zh' ? `<button class="th-sub" onclick="NewPick.open()">Từ mới lấy từ: ${esc(newPickLabel())}</button><button class="th-sub" onclick="NewPick.open(true)">Thành ngữ lấy từ: ${esc(idiomPickLabel())}</button>` : ''}
      </div>
    </section>
    <h3 class="th-h"><span>Tiến độ của tôi</span></h3>${progress()}
    <h3 class="th-h"><span>Lộ trình</span></h3>
    <div class="th-road">${S.map(s => { const c = s.n && s.done >= s.n ? 'done' : s === cur ? 'now' : ''; return `<button class="th-st ${c}" onclick="go('${s.to}')"><u>${s.ic}</u><b>${s.name}</b><small>${c === 'done' ? 'xong' : s.n ? s.done + '/' + s.n + ' ' + s.unit : 'chưa có'}</small></button>`; }).join('')}</div>
    ${LANG === 'ja' ? `<div class="th-more"><button class="th-sub" onclick="go('road')">Xem lộ trình chi tiết</button></div>` : ''}
    <h3 class="th-h"><span>Vào học</span></h3>
    <div class="th-doors">
      ${card('vocab', 'Từ vựng', words.length + ' từ', 'vocab', pc(learned(words), words.length))}
      ${gr ? card('idiom', 'Ngữ pháp', G.length + ' mẫu', 'grammar', pc(G.filter(g => gramStat(g.id).ok).length, G.length)) : card('idiom', IDM.name, idm.length + ' câu', 'idiom', pc(learned(idm), idm.length))}
      ${card('read', 'Luyện đọc', readN() + ' bài', LANG === 'ko' ? 'read' : 'zread', pc(readDone(), readN()))}
      ${card('trans', 'Luyện dịch', setN() + ' bài', LANG === 'ko' ? 'trans' : 'ztrans', pc(setDone(), setN()))}
    </div>`;
  };

  /* ---------- Thẻ bộ từ và thẻ bài đọc / bài dịch ---------- */
  // tiếng Hàn: phần Từ vựng không chèn hình, chỉ đổi màu
  const baseCard = deckCard;
  deckCard = function (d) {
    if (!on()) return baseCard(d);
    // Hàn: ô ngày ghi chữ DAY nhỏ phía trên số
    if (LANG === 'ko') return baseCard(d).replace(/(class="dname"[^>]*>)Day (\d+)</, '$1<small>DAY</small>$2<');
    const ws = wordsOf(d.id); const c = counts(ws); const due = c.rev + c.lrn; const total = ws.length || 1;
    const keys = d.kind === 'idiom' ? ['idiom', 'trans', 'read'] : ['vocab', 'read', 'trans', 'idiom'];
    const n = Math.max(0, decksSorted().filter(x => (x.kind === 'idiom') === (d.kind === 'idiom') && x.id !== NEW_DECK).findIndex(x => x.id === d.id));
    const badge = d.done ? '<span class="due">đã xong</span>' : due ? `<span class="due">${due} cần ôn</span>` : c.new === ws.length ? '<span class="due">mới</span>' : '';
    return `<button class="deck th-card ${d.done ? 'isdone' : ''}" onclick="go('deck/${d.id}')"><span class="art" style="background-image:url(${art(keys[n % keys.length])})"></span>${badge}
      <span class="dname">${esc(d.name)}</span><span class="dsub">${ws.length} từ · ${c.done} đã thuộc</span><div class="bar"><i class="g" style="width:${c.done / total * 100}%"></i><i class="a" style="width:${c.learning / total * 100}%"></i></div></button>`;
  };
  if (typeof rowCard === 'function') {
    const baseRow = rowCard;
    rowCard = function (o) {
      if (!on()) return baseRow(o);
      const { n, title, sub, meta, badge, onclick, col } = o;
      const keys = ['read', 'vocab', 'trans', 'idiom'];
      return `<button class="rrow th-row" onclick="${onclick}"><span class="rthumb" style="background-image:url(${art(keys[Math.max(0, TOPIC_PASTEL.indexOf(col)) % 4])})"><span>${esc(String(n))}</span></span>
        <span class="rbody2"><span class="rtt">${esc(String(title).normalize('NFC'))}</span>${sub ? `<span class="rsub">${esc(sub)}</span>` : ''}</span>
        ${badge ? `<span class="rbadge">${badge}</span>` : ''}<span class="rmeta">${esc(meta || '')}</span><span class="rgo">›</span></button>`;
    };
  }

  /* ---------- 3 kiểu xem từ trong một bộ ---------- */
  const WMODES = [['grid', 'Lưới ô'], ['list', 'Danh sách'], ['big', 'Thẻ to']];
  const wmode = () => { const v = localStorage.getItem('tv-wmode'); return WMODES.some(m => m[0] === v) ? v : 'grid'; };
  const baseDeck = DeckPage;
  DeckPage = function (id) {
    baseDeck(id);
    if (!on() || LANG === 'ko') return;
    const g = document.querySelector('#app .sq-grid.words'); if (!g) return;
    g.classList.add('wm-' + wmode());
    g.querySelectorAll('.wsq .w').forEach(el => el.style.setProperty('--n', el.textContent.length));   // độ dài từ → cỡ chữ (tiếng Nhật)
    g.insertAdjacentHTML('beforebegin', `<div class="th-seg">${WMODES.map(([k, n]) => `<button class="${k === wmode() ? 'on' : ''}" data-wm="${k}">${n}</button>`).join('')}</div>`);
    g.previousElementSibling.addEventListener('click', e => { const k = e.target.dataset.wm; if (!k) return; localStorage.setItem('tv-wmode', k); DeckPage(id); });
  };

  /* ---------- Cài đặt: chọn mẫu giao diện ---------- */
  const baseSettings = Settings;
  Settings = function () {
    baseSettings();
    const head = document.querySelector('#app header.top'); if (!head) return;
    head.insertAdjacentHTML('afterend', `<div class="section-t"><h3>Giao diện</h3></div><div class="card th-pick">
      <div class="th-list">${THEMES.map(([k, n]) => `<button class="${k === themeId() ? 'on' : ''}" data-theme="${k}">${k === 'classic' ? '<span class="classic"></span>' : `<span class="${INFO[k].round ? 'round' : ''}" style="background-image:url(${heroArt(k)})"></span>`}<b>${n}</b></button>`).join('')}</div>
      <div class="switch"><span>Hiệu ứng rơi</span><div class="th-seg">${FXS.map(([k, n]) => `<button class="${k === fxId() ? 'on' : ''}" data-fx="${k}">${n}</button>`).join('')}</div></div>
      ${on() ? `<div class="switch"><span>Nền</span><div class="th-seg">${MODES.map(([k, n]) => `<button class="${k === modeId() ? 'on' : ''}" data-mode="${k}">${n}</button>`).join('')}</div></div><div class="switch th-menu"><span>Thanh menu</span><div class="th-seg">${MENUS.map(([k, n]) => `<button class="${k === menuId() ? 'on' : ''}" data-menu="${k}">${n}</button>`).join('')}</div></div>` : ''}</div>`);
    document.querySelector('#app .th-pick').addEventListener('click', e => {
      const b = e.target.closest('[data-theme],[data-mode],[data-menu],[data-fx]'); if (!b) return;
      if (b.dataset.theme) setS('theme', b.dataset.theme); else if (b.dataset.fx) setS('fx', b.dataset.fx); else if (b.dataset.menu) setS('menu', b.dataset.menu); else setS('mode', b.dataset.mode);
      const y = window.scrollY; apply(); Settings(); window.scrollTo(0, y);
    });
  };

  /* ---------- Đếm giờ học (khi đang mở web và có thao tác) ---------- */
  let act = Date.now(), acc = 0;
  ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { act = Date.now(); }, { passive: true }));
  const flush = () => { if (!acc || typeof ST === 'undefined' || !ST) return; today().ms = (today().ms || 0) + acc; acc = 0; save({ noSync: true }); };
  setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - act < 90000) acc += 10000; if (acc >= 60000) flush(); }, 10000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
})();
