/* ===== Giao diện riêng cho tiếng Trung và tiếng Nhật: mẫu thiết kế, nền tối, trang chủ, thẻ ===== */
'use strict';
(() => {
  if (LANG !== 'zh' && LANG !== 'ja') return;
  const THEMES = LANG === 'zh'
    ? [['cung', 'Cố cung'], ['mac', 'Thuỷ mặc'], ['son', 'Sơn thuỷ']]
    : [['anhdao', 'Hoa anh đào'], ['washi', 'Washi kimono']];
  const MODES = [['light', 'Sáng'], ['dark', 'Tối'], ['auto', 'Theo máy']];
  const INFO = {
    cung: { quote: '学而时习之', vi: 'Học, rồi thường xuyên ôn lại', brand: 'Hán Cung', seal: '汉', fx: 'petal', fxc: '#d9564c' },
    mac: { quote: '书山有路勤为径', vi: 'Núi sách có đường, siêng năng là lối đi', brand: 'Mặc Hương', seal: '墨', fx: 'petal', fxc: '#c23a30', round: true },
    son: { quote: '千里之行，始于足下', vi: 'Đường xa nghìn dặm bắt đầu từ một bước chân', brand: 'Sơn Thuỷ', seal: '山', fx: 'leaf', fxc: '#d8603a' },
    anhdao: { quote: '一期一会', vi: 'Mỗi ngày học là một lần gặp gỡ', brand: 'Sakura', seal: '桜', fx: 'petal', fxc: '#f28ca6' },
    washi: { quote: '七転び八起き', vi: 'Ngã bảy lần, đứng dậy tám lần', brand: 'Wagokoro', seal: '和', fx: 'petal', fxc: '#ee8da6', round: true },
  };
  const NAVCH = LANG === 'zh' ? { home: '宫', vocab: '词', idiom: '成', zread: '读', ztrans: '译', zmail: '信', zspeak: '说', practice: '练', library: '库', settings: '设' }
    : { home: '家', kana: 'あ', vocab: '語', grammar: '文', zread: '読', ztrans: '訳', video: '映', practice: '練', library: '庫', settings: '設' };
  const root = document.documentElement;
  const KEY = 'tv-th-' + LANG;
  const sys = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const cached = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const pref = () => (typeof ST !== 'undefined' && ST && ST.settings) ? ST.settings : cached();
  const themeId = () => THEMES.some(t => t[0] === pref().theme) ? pref().theme : THEMES[0][0];
  const modeId = () => MODES.some(m => m[0] === pref().mode) ? pref().mode : 'light';
  const isDark = () => modeId() === 'dark' || (modeId() === 'auto' && !!(sys && sys.matches));
  const art = name => `art/${themeId()}-${name}.svg`;
  const heroArt = (id = themeId()) => `art/${id}-${isDark() ? 'd' : 'l'}.svg`;

  let shown = '';
  function apply() {
    const id = themeId(), dk = isDark(), k = id + dk;
    if (typeof ST !== 'undefined' && ST) try { localStorage.setItem(KEY, JSON.stringify({ theme: id, mode: modeId() })); } catch (e) { }
    if (k === shown) return; shown = k;
    THEMES.forEach(t => root.classList.toggle('th-' + t[0], t[0] === id));
    root.classList.add('th'); root.classList.toggle('dk', dk);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bar').trim() || '#fdf6f1';
    const brand = document.querySelector('.side .brand');
    if (brand) brand.innerHTML = `<i class="seal">${INFO[id].seal}</i><div><b>${INFO[id].brand}</b><span id="brandsub">${LC.brand}</span></div>`;
    makeFx();
  }
  /* cánh hoa / lá rơi ở trang chủ */
  function makeFx() {
    let box = document.getElementById('fx');
    if (!box) { box = document.createElement('div'); box.id = 'fx'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box); }
    const I = INFO[themeId()];
    box.className = I.fx; box.style.setProperty('--fx', I.fxc);
    box.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37 + 11) % 101}%;--s:${.6 + (i % 5) * .16};--x:${(i % 2 ? 1 : -1) * (30 + (i * 13) % 90)}px;animation-duration:${11 + (i * 7) % 10}s;animation-delay:-${(i * 2.9) % 17}s"></i>`).join('');
  }
  document.querySelectorAll('.side [data-tab] .i, .btm [data-tab] .i').forEach(e => { const c = NAVCH[e.parentElement.dataset.tab]; if (c) { e.textContent = c; e.classList.remove('x-ic'); } });
  const side = document.querySelector('.side');
  const fit = () => root.style.setProperty('--th-top', side.offsetHeight + 'px');
  if (window.ResizeObserver) new ResizeObserver(fit).observe(side);
  apply();
  if (sys && sys.addEventListener) sys.addEventListener('change', () => { apply(); route(); });

  /* bỏ hình sticker (emoji) trên nút, thay bằng chữ */
  const EMO = /[\p{Extended_Pictographic}\u25b6]\uFE0F?\s*/gu;
  function plain() {
    const ch = LANG === 'zh' ? ['卡', '练', '配', '译'] : ['札', '練', '組', '訳'];
    document.querySelectorAll('#app .mode .i').forEach((e, i) => { if (e.textContent !== ch[i % 4]) e.textContent = ch[i % 4]; });
    document.querySelectorAll('#app .btn, #app .empty .big, #app .switch b, #app b.th-nostk, #app .card > b').forEach(b => b.childNodes.forEach(n => { if (n.nodeType === 3 && EMO.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(EMO, ''); EMO.lastIndex = 0; }));
    const q = document.getElementById('vq'); if (q) q.placeholder = q.placeholder.replace(EMO, '');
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
  const readDone = () => zReads().filter(r => (ST.rstat || {})[r.id]).length;
  const setDone = () => zSets().filter(s => (ST.tstat || {})[s.id] || (s.kind === 'bai' && ztbDone(s))).length;
  function stages() {
    const st = (ic, name, done, n, unit, to) => ({ ic, name, done, n, unit, to });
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
    return [st('壹', 'Từ chuyên ngành', learned(seed), seed.length, 'từ', 'vocab'), st('贰', 'Từ của tôi', learned(mine), mine.length, 'từ', 'vocab'), st('叁', 'Thành ngữ', learned(idm), idm.length, 'câu', 'idiom'),
      st('肆', 'Luyện đọc', readDone(), zReads().length, 'bài', 'zread'), st('伍', 'Luyện dịch', setDone(), zSets().length, 'bài', 'ztrans')];
  }
  function progress() {
    const words = allWords().filter(w => !isIdiom(w));
    const rows = [['Từ vựng', learned(words), words.length]];
    if (LANG === 'ja') { const G = grammarList(); rows.push(['Ngữ pháp', G.filter(g => gramStat(g.id).ok).length, G.length]); }
    else { const I = allWords().filter(isIdiom); rows.push(['Thành ngữ', learned(I), I.length]); }
    rows.push(['Bài đọc', readDone(), zReads().length]);
    if (LANG === 'ja') { const all = ['h', 'k', 'j'].flatMap(t => JK.rows(t).flatMap(r => JK.chars(r))); rows.push(['Chữ Kana, Kanji', JK.learned(all), all.length]); }
    else rows.push(['Bài dịch', setDone(), zSets().length]);
    const days = Object.keys(ST.daily).filter(studiedOn).length;
    const hours = Object.values(ST.daily).reduce((a, d) => a + (d.ms || 0), 0) / 3.6e6;
    const time = hours < 1 ? [Math.round(hours * 60), 'phút học'] : [hours.toFixed(1).replace('.', ','), 'giờ học'];
    return `<div class="th-panel"><div class="th-prog">${rows.map(([n, a, b]) => `<div><p><b>${n}</b><span>${a} / ${b}</span></p><i><em style="width:${b ? Math.max(a ? 2 : 0, a / b * 100) : 0}%"></em></i></div>`).join('')}</div>
      <div class="th-days">${[[days, 'ngày đã học'], time, [calcStreak(), 'ngày liên tiếp']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div></div>`;
  }

  /* ---------- Trang chủ ---------- */
  Home = function () {
    const P = todayPlan(), I = INFO[themeId()];
    const h = new Date().getHours();
    const hello = h < 4 ? 'Chào buổi tối' : h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
    const now = Date.now(); const todo = P.nw.length + P.rev.length + P.lrn.filter(w => w.srs.state === 'learning' && w.srs.due <= now + 20 * MIN).length;
    const S = stages(); const cur = S.find(s => s.done < s.n);
    const card = (key, name, sub, to, pct) => `<button class="th-door" onclick="go('${to}')"><span class="art" style="background-image:url(${art(key)})"></span><b>${name}</b><small>${sub}</small><i><em style="width:${pct}%"></em></i></button>`;
    const words = allWords().filter(w => !isIdiom(w)), pc = (a, b) => b ? a / b * 100 : 0;
    const G = LANG === 'ja' ? grammarList() : [], idm = LANG === 'zh' ? allWords().filter(isIdiom) : [];
    app().innerHTML = `${topBar('Trang chủ')}
    <section class="th-hero ${I.round ? 'round' : ''}">
      <div class="th-art" style="background-image:url(${heroArt()})"></div>
      <div class="th-txt">
        <p class="th-quote">${I.quote}</p><p class="th-vi">${I.vi}</p>
        <h2>${hello}</h2>
        <div class="th-today">${[['new', P.nw, 'từ mới'], ['lrn', P.lrn, 'đang học'], ['rev', P.rev, 'cần ôn'], ['done', P.done, 'đã ôn']].map(([k, l, n]) => `<button onclick="go('today/${k}')"><b>${l.length}</b><span>${n}</span></button>`).join('')}</div>
        <button class="th-go" onclick="go('study/all')" ${todo ? '' : 'disabled'}>${todo ? 'Học hôm nay' : 'Hôm nay đã xong'}</button>
        ${P.over ? `<button class="th-sub" onclick="today().xr=(today().xr||0)+${P.over};save();go('study/all')">Còn ${P.over} từ cần ôn, ôn thêm nhé</button>` : ''}
        ${LANG === 'zh' ? `<button class="th-sub" onclick="NewPick.open()">Từ mới lấy từ: ${esc(newPickLabel())}</button>` : ''}
      </div>
    </section>
    <h3 class="th-h"><span>Lộ trình</span></h3>
    <div class="th-road">${S.map(s => { const c = s.n && s.done >= s.n ? 'done' : s === cur ? 'now' : ''; return `<button class="th-st ${c}" onclick="go('${s.to}')"><u>${s.ic}</u><b>${s.name}</b><small>${c === 'done' ? 'xong' : s.done + '/' + s.n + ' ' + s.unit}</small></button>`; }).join('')}</div>
    ${LANG === 'ja' ? `<div class="th-more"><button class="th-sub" onclick="go('road')">Xem lộ trình chi tiết</button></div>` : ''}
    <h3 class="th-h"><span>Tiến độ của tôi</span></h3>${progress()}
    <h3 class="th-h"><span>Vào học</span></h3>
    <div class="th-doors">
      ${card('vocab', 'Từ vựng', words.length + ' từ', 'vocab', pc(learned(words), words.length))}
      ${LANG === 'ja' ? card('idiom', 'Ngữ pháp', G.length + ' mẫu', 'grammar', pc(G.filter(g => gramStat(g.id).ok).length, G.length)) : card('idiom', 'Thành ngữ', idm.length + ' câu', 'idiom', pc(learned(idm), idm.length))}
      ${card('read', 'Luyện đọc', zReads().length + ' bài', 'zread', pc(readDone(), zReads().length))}
      ${card('trans', 'Luyện dịch', zSets().length + ' bài', 'ztrans', pc(setDone(), zSets().length))}
    </div>`;
  };

  /* ---------- Thẻ bộ từ và thẻ bài đọc / bài dịch ---------- */
  deckCard = function (d) {
    const ws = wordsOf(d.id); const c = counts(ws); const due = c.rev + c.lrn; const total = ws.length || 1;
    const keys = d.kind === 'idiom' ? ['idiom', 'trans', 'read'] : ['vocab', 'read', 'trans', 'idiom'];
    const n = Math.max(0, decksSorted().filter(x => (x.kind === 'idiom') === (d.kind === 'idiom') && x.id !== NEW_DECK).findIndex(x => x.id === d.id));
    const badge = d.done ? '<span class="due">đã xong</span>' : due ? `<span class="due">${due} cần ôn</span>` : c.new === ws.length ? '<span class="due">mới</span>' : '';
    return `<button class="deck th-card ${d.done ? 'isdone' : ''}" onclick="go('deck/${d.id}')"><span class="art" style="background-image:url(${art(keys[n % keys.length])})"></span>${badge}
      <span class="dname">${esc(d.name)}</span><span class="dsub">${ws.length} từ · ${c.done} đã thuộc</span><div class="bar"><i class="g" style="width:${c.done / total * 100}%"></i><i class="a" style="width:${c.learning / total * 100}%"></i></div></button>`;
  };
  rowCard = function ({ n, title, sub, meta, badge, onclick, col }) {
    const keys = ['read', 'vocab', 'trans', 'idiom'];
    return `<button class="rrow th-row" onclick="${onclick}"><span class="rthumb" style="background-image:url(${art(keys[Math.max(0, TOPIC_PASTEL.indexOf(col)) % 4])})"><span>${esc(String(n))}</span></span>
      <span class="rbody2"><span class="rtt">${esc(String(title).normalize('NFC'))}</span>${sub ? `<span class="rsub">${esc(sub)}</span>` : ''}</span>
      ${badge ? `<span class="rbadge">${badge}</span>` : ''}<span class="rmeta">${esc(meta || '')}</span><span class="rgo">›</span></button>`;
  };
  Object.values(ZT_KIND).forEach(k => k[0] = '');

  /* ---------- 3 kiểu xem từ trong một bộ ---------- */
  const WMODES = [['grid', 'Lưới ô'], ['list', 'Danh sách'], ['big', 'Thẻ to']];
  const wmode = () => { const v = localStorage.getItem('tv-wmode'); return WMODES.some(m => m[0] === v) ? v : 'grid'; };
  const baseDeck = DeckPage;
  DeckPage = function (id) {
    baseDeck(id);
    const g = document.querySelector('#app .sq-grid.words'); if (!g) return;
    g.classList.add('wm-' + wmode());
    g.insertAdjacentHTML('beforebegin', `<div class="th-seg">${WMODES.map(([k, n]) => `<button class="${k === wmode() ? 'on' : ''}" data-wm="${k}">${n}</button>`).join('')}</div>`);
    g.previousElementSibling.addEventListener('click', e => { const k = e.target.dataset.wm; if (!k) return; localStorage.setItem('tv-wmode', k); DeckPage(id); });
  };

  /* ---------- Cài đặt: chọn mẫu giao diện ---------- */
  const baseSettings = Settings;
  Settings = function () {
    baseSettings();
    const head = document.querySelector('#app header.top'); if (!head) return;
    head.insertAdjacentHTML('afterend', `<div class="section-t"><h3>Giao diện</h3></div><div class="card th-pick">
      <div class="th-list">${THEMES.map(([k, n]) => `<button class="${k === themeId() ? 'on' : ''}" data-theme="${k}"><span class="${INFO[k].round ? 'round' : ''}" style="background-image:url(${heroArt(k)})"></span><b>${n}</b></button>`).join('')}</div>
      <div class="switch"><span>Nền</span><div class="th-seg">${MODES.map(([k, n]) => `<button class="${k === modeId() ? 'on' : ''}" data-mode="${k}">${n}</button>`).join('')}</div></div></div>`);
    document.querySelector('#app .th-pick').addEventListener('click', e => {
      const b = e.target.closest('[data-theme],[data-mode]'); if (!b) return;
      if (b.dataset.theme) setS('theme', b.dataset.theme); else setS('mode', b.dataset.mode);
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
