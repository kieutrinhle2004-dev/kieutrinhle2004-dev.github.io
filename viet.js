/* ===== Luyện viết tiếng Trung: cách viết từng loại bài, bài mẫu, đề luyện =====
   Dữ liệu: zh/zh-viet.js. Mỗi bài bắt đầu bằng @id|tên Trung|tên Việt|nhóm|trang sách|số chữ. Đầu dòng:
   ? dùng khi nào   = phần của bài   * cách làm   > mẫu câu   ! sai|đúng|vì sao   # tên bài mẫu
   ~ kiểu dòng;ghi chú|Trung|Việt (c giữa, l sát lề, p lùi hai ô, z lùi vào, r bên phải)   % đề|dịch|dàn ý;dàn ý
   & bài luyện nhỏ|đáp án|giải thích (⏎ là xuống dòng)   ## đề mục   - ý   + ví dụ|giải thích   ^ hình ký hiệu sửa bài|tên|cách dùng */
const VT_GR = [['nen', '写作基础', 'Nền tảng', '#3f5f66'], ['yy', '应用文', 'Văn ứng dụng', '#8f3b34'], ['jx', '记叙文', 'Văn kể chuyện', '#5a7a58'], ['sm', '说明文', 'Văn thuyết minh', '#3f6a8c'], ['yl', '议论文', 'Văn nghị luận', '#7a5a86'], ['sc', '阅读与写作', 'Đọc và viết sơ cấp', '#a9743f']];
// Nhóm sc đi theo thứ tự bài của sách; ba bài này có phần = không phải bố cục bài viết
const VT_PART = { scjiaoxun: 'Ba lượt sửa', sczonga: 'Nhớ lại', sczongb: 'Hai dạng viết' };
const VT_PAGES = ['', '阅读一', '阅读二', '写作练习', '参考答案'];
const VT = {
  L: null, tab: {}, q: {}, sp: {}, imgs: null,
  list() {
    if (this.L) return this.L;
    const L = []; let o;
    for (const line of (self.ZH_VIET || '').split('\n')) {
      const two = line.startsWith('##'), c = two ? '##' : line[0], p = line.slice(c ? c.length : 0).split('|');
      if (c === '@') L.push(o = { id: p[0], g: p[1], zh: p[2], vi: p[3], pg: p[4], len: p[5] || '', body: [], parts: [], tips: [], ph: [], bad: [], ex: [], sm: [], qs: [] });
      else if (!o || !c) continue;
      else if (c === '?') o.intro = p[0];
      else if (c === '=') o.parts.push(p);
      else if (c === '*') o.tips.push(p[0]);
      else if (c === '>') o.ph.push(p);
      else if (c === '!') o.bad.push(p);
      else if (c === '#') o.ext = p;
      else if (c === '~') { const [k, note] = p[0].split(';'); o.ex.push({ k, note, zh: p[1], vi: p[2] }); }
      else if (c === '&') o.sm.push(p);
      else if (c === '%') o.qs.push({ zh: p[0], vi: p[1], o: p[2].split(';') });
      else o.body.push([c, ...p]);
    }
    return this.L = L;
  },
  of(g) { const o = { nen: ['quytrinh', 'dinhdang', 'dauchau', 'suabai', 'modauket', 'yongci', 'xiuci'] }[g], l = this.list().filter(x => x.g === g); return o ? o.map(id => l.find(x => x.id === id)) : g === 'sc' ? l : l.sort((a, b) => !!b.body.length - !!a.body.length); },
  // Chữ Hán nằm trong lời giải thích tiếng Việt
  mix(t) { return esc(t).replace(/[\u3400-\u9fff《》（）“”、，。：；？！……—]*[\u3400-\u9fff][\u3400-\u9fff《》（）“”、，。：；？！…—]*/g, m => `<span class="zhw vtz" data-lk="${m}" data-lv="">${LX.lookHtml(m)}</span>`).replace(/⏎/g, '<br>'); },
  count(t) { return String(t).replace(/\s/g, '').length; },
  draft(id, k) { const d = (ST.wdraft || {})[`vt:${id}:${k}`]; return d && d.x && d.x.trim() ? d : null; },
  cards() {
    return VT_GR.map(([g, zh, vi, col]) => zkCard('viet', zart('v_' + g), vi, `${zh} · ${this.of(g).length} bài`, 'zmail/g-' + g, col));
  },
  group(g) {
    const G = VT_GR.find(x => x[0] === g); if (!G) return go('zmail');
    let n = 0;
    app().innerHTML = `${topBar(`${G[2]} <span class="zhw vt-h">${G[1]}</span>`, 'zmail')}
      <div class="zn-grid">${this.of(g).map(m => { const th = m.body.length && g !== 'nen' && g !== 'sc'; const d = m.qs.filter((_, k) => this.draft(m.id, k)).length; return `<button class="zn zn-viet" onclick="go('zmail/v-${m.id}')"><span class="zn-no">${m.id.startsWith('sczong') ? 'Ôn tập' : th ? 'Đọc trước' : 'Bài ' + ++n}</span><b class="zhw">${esc(m.zh)}</b><small class="vt-s">${esc(m.vi)}</small>${d ? `<u>đã viết ${d}/${m.qs.length}</u>` : ''}</button>`; }).join('')}</div>`;
  },
  open(id, tab) {
    const m = this.list().find(x => x.id === id); if (!m) return go('zmail');
    if (tab) { cleanup && cleanup(); this.tab[id] = tab; }
    const pics = (this.imgs || []).filter(k => k.split(':')[0] === id).sort();
    const T = [['ly', m.body.length && m.g !== 'sc' ? 'Nội dung' : 'Cách viết'], m.ex.length && ['mau', 'Bài mẫu'], m.sm.length && ['nho', 'Luyện nhỏ'], m.qs.length && ['viet', 'Luyện viết'], pics.length && ['sach', 'Trang sách']].filter(Boolean);
    const t = T.some(x => x[0] === this.tab[id]) ? this.tab[id] : 'ly';
    app().innerHTML = `${topBar(`<span class="zhw">${esc(m.zh)}</span> <span class="vt-h">${esc(m.vi)}</span>`, 'zmail/g-' + m.g, t === 'mau' || t === 'viet' ? ZX.pyBtn() : '')}
      ${T.length > 1 ? `<div class="rtabs">${T.map(([k, v]) => `<button class="${k === t ? 'on' : ''}" onclick="VT.open('${id}','${k}')">${v}</button>`).join('')}</div>` : ''}<div class="vt look">${this['t_' + t](m, pics)}</div>`;
    ZMail.ss = m.ex.flatMap(e => ZX.sents(e.zh));
    cleanup = () => ZX.stop();
    if (t === 'viet') this.write(m);
    if (t === 'sach') this.fill();
    if (!this.imgs) this.scan().then(l => l.some(k => k.split(':')[0] === id) && location.hash.replace(/^#\/?/, '') === 'zmail/v-' + id && !['viet', 'nho'].includes(this.tab[id]) && this.open(id));
  },
  badRow([a, b, why]) { return `<div class="vbad"><p class="zhw"><i>✗</i><span>${this.mix(a)}</span></p><p class="zhw ok"><i>✓</i><span>${this.mix(b)}</span></p><small>${this.mix(why)}</small></div>`; },
  t_ly(m) {
    const head = `<div class="card vt-in"><p>${this.mix(m.intro || '')}</p></div>`;
    if (m.body.length) {
      const S = []; m.body.forEach(b => b[0] === '##' ? S.push([b[1], []]) : S[S.length - 1][1].push(b));
      const body = S.map(([h, L]) => `<div class="card"><h3 class="vt-t">${this.mix(h)}</h3>${L.map(([c, a, b, d]) => c === '+' ? `<div class="vex"><b class="zhw">${this.mix(a)}</b><small>${this.mix(b)}</small></div>` : c === '^' ? `<div class="vsym">${this.sym(a)}<div><b>${this.mix(b)}</b><small>${this.mix(d)}</small></div></div>` : `<p class="vli">${this.mix(a)}</p>`).join('')}</div>`).join('');
      if (m.g === 'sc') return head + body + this.steps(m);
      return head + body + (m.bad.length ? `<div class="card"><h3 class="vt-t">Lỗi hay gặp</h3>${m.bad.map(b => this.badRow(b)).join('')}</div>` : '');
    }
    return head + this.steps(m);
  },
  steps(m) {
    return `<div class="card"><h3 class="vt-t">${VT_PART[m.id] || 'Bố cục'}</h3><ol class="vpart">${m.parts.map(p => `<li><b>${this.mix(p[0])}</b><span>${this.mix(p[1])}</span></li>`).join('')}</ol></div>
      <div class="card"><h3 class="vt-t">Cách làm</h3>${m.tips.map(x => `<p class="vli">${this.mix(x)}</p>`).join('')}</div>
      <div class="card"><h3 class="vt-t">Mẫu câu</h3>${m.ph.map(p => `<div class="vex"><b class="zhw">${this.mix(p[0])}</b><small>${this.mix(p[1])}</small></div>`).join('')}</div>
      <div class="card"><h3 class="vt-t">Lỗi hay gặp</h3>${m.bad.map(b => this.badRow(b)).join('')}</div>`;
  },
  t_mau(m) {
    return `<div class="card"><div class="vt-bar"><b>${esc(m.ext[1])}</b><span class="small muted">${this.count(m.ex.map(e => e.zh).join(''))} chữ</span><span class="grow"></span><button class="btn sm" data-t="🔊 Nghe" onclick="ZX.play(ZMail.ss, this)">🔊 Nghe</button><button class="btn sm" onclick="this.textContent = this.closest('.card').classList.toggle('vi-on') ? 'Ẩn dịch' : 'Dịch'">Dịch</button></div>
      <div class="vsheet">${m.ex.map(e => `<div class="vl vl-${e.k}"><i>${esc(e.note)}</i><div><p class="zhw">${ZX.look(e.zh)}</p><small>${esc(e.vi)}</small></div></div>`).join('')}</div></div>`;
  },
  // Bài luyện nhỏ: viết thử rồi mở đáp án; bài viết thử lưu cùng chỗ với nháp
  t_nho(m) {
    return m.sm.map(([q, a, why], i) => { const d = this.draft(m.id, 'n' + i); return `<div class="card vnho"><p class="vli"><b>${i + 1}.</b> ${this.mix(q)}</p>
      <textarea class="inp zhw" rows="2" lang="zh-CN" placeholder="Viết thử ở đây" onchange="VT.keep('${m.id}', ${i}, this.value)">${esc(d ? d.x : '')}</textarea>
      <details><summary>Đáp án</summary><p class="zhw vna">${this.mix(a)}</p><small>${this.mix(why)}</small></details></div>`; }).join('');
  },
  keep(id, i, x) { (ST.wdraft = ST.wdraft || {})[`vt:${id}:n${i}`] = { x, u: Date.now() }; save(); },
  t_viet(m) {
    const k = this.q[m.id] || 0, q = m.qs[k], need = +(m.len.match(/\d+/) || [100])[0], mins = Math.max(10, Math.round(need / 50) * 5);
    const d = this.draft(m.id, k);
    this.need = need;
    return `<div class="vqs">${m.qs.map((_, i) => `<button class="${i === k ? 'on' : ''}" onclick="VT.pick('${m.id}',${i})">Đề ${i + 1}${this.draft(m.id, i) ? ' ✓' : ''}</button>`).join('')}</div>
      <div class="card"><p class="zhw vq">${ZX.look(q.zh)}</p><p class="small muted" style="margin:6px 0 0">${esc(q.vi)}</p>
        <details class="mt"><summary>Gợi ý dàn ý</summary><ol class="zout">${q.o.map(x => `<li>${this.mix(x)}</li>`).join('')}</ol></details></div>
      <div class="card"><div class="vt-bar"><span id="ew_n"></span><span class="small muted">/ ${esc(m.len)}</span><span class="grow"></span><span class="zclock vclk" id="zs_c">${mins}:00</span><button class="btn sm" onclick="VT.clock(this, ${mins})">Bấm giờ</button></div>
        <textarea class="inp zhw vta" id="ew_x" rows="12" lang="zh-CN" placeholder="Viết bài ở đây, web tự lưu" oninput="EW.input()">${esc(d ? d.x : '')}</textarea><div class="small muted" id="zs_st"></div></div>
      <div class="card"><h3 class="vt-t">Tự kiểm tra</h3><div class="vchk">${[...m.parts.filter(() => !m.id.startsWith('sczong')).map(p => m.id === 'scjiaoxun' ? `Đã sửa ${p[0]}` : `Có phần ${p[0]}`), 'Đầu mỗi đoạn lùi hai ô', 'Đúng dấu câu: 、 。 《 》', 'Đọc to lại một lần'].map(x => `<label><input type="checkbox"><span>${this.mix(x)}</span></label>`).join('')}</div></div>`;
  },
  clock(b, mins) { if (EW.timer) EW.stop(); else EW.start(mins); b.textContent = EW.timer ? 'Dừng' : 'Bấm giờ'; },
  pick(id, k) { cleanup && cleanup(); this.q[id] = k; this.open(id); },
  write(m) { EW.id = `vt:${m.id}:${this.q[m.id] || 0}`; EW.need = this.need; EW.input(true); cleanup = () => { ZX.stop(); EW.stop(true); EW.flush(); EW.id = ''; }; },
  // Ảnh trang sách: chỉ lưu trên máy đã nhập
  t_sach(m, pics) {
    if (m.g === 'sc') {
      const k = pics.includes(this.sp[m.id]) ? this.sp[m.id] : pics[0];
      return `<div class="vqs">${pics.map(x => `<button class="zhw ${x === k ? 'on' : ''}" onclick="VT.sp['${m.id}'] = '${x}'; VT.open('${m.id}')">${x === m.id + ':1' && m.id.startsWith('sczong') ? '综合练习' : VT_PAGES[x.split(':')[1]]}</button>`).join('')}</div><div class="vpgs" data-k="${k}"></div>`;
    }
    return pics.map(k => `<div class="vpgs" data-k="${k}"></div>`).join('');
  },
  async fill() {
    for (const { dataset: { k } } of [...document.querySelectorAll('.vpgs')]) { const l = await IDB.get('vimg:' + k).catch(() => null), el = document.querySelector(`.vpgs[data-k="${k}"]`); if (el && l) el.innerHTML = l.map(u => `<img src="${u}" alt="" onclick="RImg.zoom(this)">`).join(''); }
  },
  async scan() { try { this.imgs = (await IDB.get('vimg')) || []; } catch (e) { this.imgs = []; } return this.imgs; },
  async imp(j) {
    const l = new Set(await this.scan()); let n = 0;
    try { for (const [k, v] of Object.entries(j.imgs || {})) { if (!/^[a-z]+:\d$/.test(k) || !Array.isArray(v) || !v.every(u => /^data:image\/(jpeg|webp|png);base64,[\w+/=]+$/.test(u))) continue; await IDB.set('vimg:' + k, v); l.add(k); n += v.length; } }
    catch (e) { console.warn(e); toast('Máy không đủ chỗ để lưu trang sách'); }
    this.imgs = [...l]; await IDB.set('vimg', this.imgs);
    toast(`Đã thêm ${n} trang sách vào Luyện viết`); go('zmail'); route();
  },
  // Hình ký hiệu sửa bài
  sym(k) {
    const W = 230, H = 84, r = '#c8362c', s = 24;
    const T = (t, x = 14, y = 58) => [...t].map((c, i) => `<text x="${x + i * s + s / 2}" y="${y}" text-anchor="middle" font-size="21" fill="currentColor">${c}</text>`).join('');
    const p = (d, f = 'none') => `<path d="${d}" fill="${f}" stroke="${r}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    const o = (x, w = 13, y = 51) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="14" fill="none" stroke="${r}" stroke-width="1.8"/>`;
    const red = (t, x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="19" fill="${r}">${t}</text>`;
    const g = {
      gai: () => T('我在练习做文。') + o(122) + p('M128 38 C140 14 166 10 188 16') + o(202, 14, 20) + red('作', 202, 27),
      shan: () => T('他是我的的朋友。') + o(122) + p('M122 37 C118 16 140 14 136 24 C132 32 120 22 150 16 L206 12'),
      bu: () => T('他唱歌唱很好。') + p('M104 66 L110 56 L116 66 M110 56 V28') + o(110, 14, 15) + red('得', 110, 22),
      diao: () => T('我一起跟你去。') + p('M38 36 V68 H86 V34 H134 V66'),
      liu: () => T('又热又闷的下午') + o(86, 25) + p('M86 37 C84 18 104 16 100 26 C96 32 86 22 112 16 L160 12') + p('M68 77 L74 68 L80 77Z M92 77 L98 68 L104 77Z'),
      jin: () => T('我喜欢') + T('写字。', 110) + p('M86 34 L98 18 L110 34'),
      you: () => T('今天天气很好。', 38) + p('M38 32 H14 V66 H38 M62 32 V24 M62 66 V74 M38 32 H62 M38 66 H62'),
      jie: () => T('雨停了，', 14, 34) + T('我们出门了。', 14, 72) + p('M8 66 C-2 48 30 46 90 46 C150 46 150 28 114 28 M121 22 L114 28 L121 34'),
    }[k];
    return `<svg class="zhw" viewBox="-4 0 ${W} ${H}" width="${W}" height="${H}">${g ? g() : ''}</svg>`;
  },
};
