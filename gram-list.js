/* ===== Trang Ngữ pháp tiếng Hàn (4.2.21, Kiss chọn mẫu B): mỗi bài một thẻ, tên bài sửa được =====
   Tên chị sửa: ST.wdraft['gn:<cấp>-<bài>'] = {v, u}; để trống là về tên có sẵn ({del:1, u}). Tên có sẵn do em đặt theo ngữ pháp trong bài. */
'use strict';
const GL_NAMES = {
  1: ['Giới thiệu, trợ từ cơ bản', 'Đồ vật, vị trí, câu trang trọng', 'Thời gian, nơi chốn, quá khứ', 'Mong muốn, đề nghị', 'Nối danh từ, nối câu', 'Dự định, rủ rê, kính ngữ', 'Hướng đi, phương tiện, mục đích', 'Lý do, khả năng'],
  2: ['Tên gọi, mục đích, lựa chọn', 'Định ngữ, biết cách làm', 'Trải nghiệm, bối cảnh', 'Phỏng đoán, so sánh, ước mong', 'Phỏng đoán, lý do, trình tự', 'Bất quy tắc 르, chỉ cần', 'Phỏng đoán, điều kiện, chuyển ý', 'Lý do, thời điểm, làm xong hẳn', 'Hỏi nhẹ nhàng, đang làm, chỉ', 'Nói thân mật, đối lập', 'Gợi ý, quyết định', 'Vẻ ngoài, so sánh, mức độ', 'Không chắc, lý do, nhận xét', 'Kinh nghiệm, cho phép, cấm', 'Thay đổi, trước và sau', 'Làm sẵn, thay cho, dự tính', 'Suýt nữa, trạng thái còn lại', 'Bao lâu rồi, văn viết'],
  3: ['Chỉ, tên gọi, dự định', 'Trên đường, nhờ có, hỏi lịch sự', 'Lời khuyên, vẻ ngoài', 'Thay vì, thừa nhận một phần', 'Trình tự, chuyển ý, cách thức', 'Dễ xảy ra, trong lúc, điều kiện', 'So sánh, cảm thán, nhận xét', 'Nguyên nhân xấu, đang làm, tưởng là', 'Biết làm, so với, hy vọng', 'Tường thuật lời nói, dự tính', 'Nói thân mật, gọi tên, cứ làm thì', 'Danh từ hoá, tường thuật yêu cầu', 'Diễn tiến, quyết tâm, ước mong', 'Dù thế nào, giải thích, nhớ lại', 'Theo như, bắt buộc, đang định'],
  4: ['Ngay khi, nguyên nhân, đáng làm', 'Lo sợ, giả vờ, dự đoán', 'Suýt nữa, hối tiếc, hồi tưởng', 'Giả định, thói quen, đến cả', 'Dáng vẻ, nhân tiện, tuỳ theo', 'Căn cứ, nhận định, không những', 'Chắc chắn, vì quá, so với', 'Có lẽ, dù thế nào, đổ lỗi']
};
// TOPIK 5 trong tài liệu không chia bài: gom theo ý nghĩa
const GL_G5 = [['Lý do, nguyên nhân', [17, 24, 30, 42]], ['Điều kiện, tuỳ thuộc', [10, 37, 43, 46]], ['Phỏng đoán, vẻ bề ngoài', [11, 18, 20, 23, 34, 44, 45, 49]], ['Đối lập, nhượng bộ', [2, 22, 26, 27, 28, 29, 40, 48]], ['Thời điểm, nhân tiện', [4, 7, 19, 35, 36, 38]], ['Đánh giá, lẽ thường', [6, 13, 21, 31, 33, 39]], ['Mục đích, mức độ', [3, 8, 12, 41]], ['Chỉ, không chỉ', [5, 14, 15, 16]], ['Giống như, giữ nguyên', [1, 9, 25, 32, 47]]];

const GramList = {
  // Số thứ tự thẻ của một ngữ pháp trong cấp: bài trong sách, nhóm ý nghĩa (TOPIK 5), hoặc 0 = chị thêm
  no(g) { if (g.lesson) return +g.lesson; const m = /^gk5-(\d+)$/.exec(g.id); return m ? GL_G5.findIndex(x => x[1].includes(+m[1])) + 1 : 0; },
  isG5(n, L, all) { return L > 0 && !(all || grammarList()).some(g => g.lv === n && +g.lesson === L); },
  base(n, L) { return !L ? 'Ngữ pháp chị thêm' : n === 5 && this.isG5(n, L) ? (GL_G5[L - 1] || [])[0] || 'Nhóm ' + L : (GL_NAMES[n] || [])[L - 1] || 'Bài ' + L; },
  name(n, L) { const m = (ST.wdraft || {})['gn:' + n + '-' + L]; return m && !m.del && m.v || this.base(n, L); },
  dot(id) { const v = Mark.get('g:' + id); return `<span class="mkd mk${v}" data-dot role="button" title="${Mark.T[v]} (bấm để đổi)" data-mk="g:${esc(id)}" onclick="event.stopPropagation();event.preventDefault();Mark.tap(this);GramList.prog()"></span>`; },
  // Tách loại từ ở đầu (N, V, A) thành chữ nhỏ để phần ngữ pháp nổi lên
  title(t) {
    t = t.replace(/động từ/gi, 'V').replace(/danh từ|명사/gi, 'N').replace(/tính từ/gi, 'A').replace(/ [–-] [a-zà-ỹ].*$/i, '').replace(/\s*\+\s*/g, ' + ');
    const m = /^([NVA](?:\/[NVA])*)(?: \+ ?|(?=-)|(?=[가-힣(]))(.+)$/.exec(t);
    return m && !/[NVA](?![a-zà-ỹ])/.test(m[2]) ? `<i>${m[1]}</i>${esc(m[2])}` : esc(t);
  },
  row(g) { return `<div class="gl-r">${this.dot(g.id)}<button class="gl-b" onclick="go('gram/${g.id}')"><span class="gl-t ko">${this.title(g.title)}</span><span class="gl-m">${esc(g.mean)}</span></button>${GStar.html(g.id)}</div>`; },
  card(n, L, gs, all) {
    const ok = gs.filter(g => Mark.get('g:' + g.id) === 2).length, key = n + '-' + L, sc = L ? (this.isG5(n, L, all) ? 'grp' : 'les') + key : '';
    return `<section class="gl-c" data-gl="${key}"><div class="gl-h"><span class="gl-n c${L ? (L - 1) % 8 : 'x'}">${L || '＋'}</span>
        <div class="gl-x"><button class="gl-nm" title="Sửa tên" onclick="GramList.edit(this)"><b>${esc(this.name(n, L))}</b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button><div class="gl-p"><i style="width:${ok / gs.length * 100}%"></i></div></div>
        <div class="gl-s"><small>${ok}/${gs.length}</small>${sc ? `<button onclick="go('gplay/${sc}')">Luyện</button>` : ''}</div></div>
      ${gs.map(g => this.row(g)).join('')}</section>`;
  },
  // Danh sách không theo bài (Ngữ pháp của tôi)
  flat(gs) { return `<section class="gl-c gl-f">${gs.map(g => this.row(g)).join('')}</section>`; },
  prog() {
    $$('.gl-c[data-gl]').forEach(c => { const d = c.querySelectorAll('.mkd'), k = c.querySelectorAll('.mkd.mk2').length; c.querySelector('.gl-p i').style.width = k / d.length * 100 + '%'; c.querySelector('.gl-s small').textContent = k + '/' + d.length; });
  },
  edit(btn) {
    const c = btn.closest('.gl-c'), [n, L] = c.dataset.gl.split('-').map(Number), old = this.name(n, L), i = document.createElement('input');
    i.className = 'inp gl-in'; i.value = old; i.maxLength = 60; i.placeholder = this.base(n, L); i.setAttribute('aria-label', 'Tên nhóm');
    let done = false;
    const end = keep => {
      if (done) return; done = true; const v = i.value.trim();
      if (keep && v !== old) { ST.wdraft = ST.wdraft || {}; ST.wdraft['gn:' + n + '-' + L] = v && v !== this.base(n, L) ? { v, u: Date.now() } : { del: 1, u: Date.now() }; save(); toast('Đã đổi tên'); }
      btn.querySelector('b').textContent = this.name(n, L); i.replaceWith(btn);
    };
    i.onkeydown = e => { e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); end(true); } else if (e.key === 'Escape') end(false); };
    i.onblur = () => end(true);
    btn.replaceWith(i); i.focus(); i.select();
  },
  page() {
    const my = gramLv === 'my', all = grammarList(), lvs = GLVS().filter(n => all.some(g => g.lv === n)), list = gramLv && !my ? all.filter(g => g.lv === gramLv) : all;
    const tab = (v, t, n, c = '') => `<button class="${gramLv === v ? 'on' : ''}" onclick="gramGo(${typeof v === 'string' ? `'${v}'` : v})">${t}<small class="${c}">${n}</small></button>`;
    app().innerHTML = `${topBar('Ngữ pháp', '', `<button class="iconbtn" onclick="GramPaste.open()" title="Thêm ngữ pháp (dán văn bản hoặc chọn file)">＋</button>`)}
    <div class="search"><input class="inp" id="gq" type="search" placeholder="🔎 Tìm ngữ pháp bằng ${LC.name} hoặc tiếng Việt…" value="${esc(GQ)}" oninput="GQ=this.value;gramSearch()" autocomplete="off"></div>
    <div id="gres"></div>
    <div id="gmain">
    <div class="gl-tabs">${tab(0, 'Tất cả', all.length)}${tab('my', '★ Của tôi', GStar.count(), 'gmy-n')}${lvs.map(n => tab(n, GLV(n), all.filter(g => g.lv === n).length)).join('')}</div>
    ${my ? GStar.page() : `<div class="gl-bar"><div class="gl-lg">${Mark.T.map((t, v) => `<span><i class="mkd mk${v}"></i>${t}</span>`).join('')}</div>${list.length ? `<button class="btn sm primary" onclick="go('gplay/${gramLv ? 'lv' + gramLv : 'all'}')">Luyện tập</button>` : ''}</div>
    ${lvs.concat(gramLv && !lvs.includes(gramLv) ? [gramLv] : []).filter(n => !gramLv || n === gramLv).map(n => {
      const g = list.filter(x => x.lv === n), dd = gramDiffs(n), L = new Map();
      g.forEach(x => { const k = this.no(x); L.has(k) ? L.get(k).push(x) : L.set(k, [x]); });
      return `${gramLv ? '' : `<div class="section-t"><h3>${GLV(n)} <span class="muted small">· ${TOPIK_LV_NAME[n]}</span></h3></div>`}
      ${dd.length ? `<button class="diffcard" onclick="go('gdiff/${n}')"><span class="gi">⚖️</span><span class="gtx"><b>Phân biệt ngữ pháp dễ nhầm</b><small>${dd.length} bài so sánh · ${dd.reduce((a, d) => a + d.qs.length, 0)} câu luyện tập</small></span><span class="gar">›</span></button>` : ''}
      ${g.length ? `<div class="gl-grid">${[...L.keys()].sort((a, b) => (a || 999) - (b || 999)).map(k => this.card(n, k, L.get(k), all)).join('')}</div>` : '<div class="muted small" style="padding:4px 2px 8px">Chưa có ngữ pháp.</div>'}`;
    }).join('')}`}</div>`;
    const on = $('.gl-tabs .on'), box = $('.gl-tabs'); if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - box.clientWidth / 2 + on.offsetWidth / 2;
    if (GQ) gramSearch();
  }
};
