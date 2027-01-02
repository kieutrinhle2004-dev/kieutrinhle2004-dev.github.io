// Chấm nét viết tay + quyển vở tập viết ở trang từ (tiếng Hàn, Trung, Nhật).
// Nét chữ: strokes/ja (KanjiVG, CC BY-SA 3.0), strokes/zh (Make Me a Hanzi, Arphic PL) — xem strokes/NGUON.txt.
const Ink = {
  len: a => a.reduce((s, p, i) => i ? s + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0, 0),
  resample(a, k) {
    const L = this.len(a); const out = [a[0]]; let j = 1, acc = 0;
    for (let i = 1; i < k - 1; i++) {
      const want = L * i / (k - 1); let seg;
      while (j < a.length - 1 && acc + (seg = Math.hypot(a[j][0] - a[j - 1][0], a[j][1] - a[j - 1][1])) < want) { acc += seg; j++; }
      seg = Math.hypot(a[j][0] - a[j - 1][0], a[j][1] - a[j - 1][1]) || 1; const t = Math.max(0, Math.min(1, (want - acc) / seg));
      out.push([a[j - 1][0] + (a[j][0] - a[j - 1][0]) * t, a[j - 1][1] + (a[j][1] - a[j - 1][1]) * t]);
    }
    out.push(a[a.length - 1]); return out;
  },
  sample(d, k) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d);
    const L = e.getTotalLength(); return Array.from({ length: k }, (_, i) => { const p = e.getPointAtLength(L * i / (k - 1)); return [p.x, p.y]; });
  },
  // Chấm một nét (Kiss 2/1): chỉ cần đúng thứ tự, đúng chiều, đúng kiểu nét; to nhỏ, dài ngắn, lệch chỗ một chút vẫn đúng.
  // Trả về { shape: lệch dáng (0 = y hệt, đã bỏ qua vị trí và cỡ), pos: lệch vị trí so với mẫu } hoặc null nếu không phải kiểu nét đó.
  fit(user, model) {
    user = user.filter((p, i) => !i || i === user.length - 1 || Math.hypot(p[0] - user[i - 1][0], p[1] - user[i - 1][1]) > 0.3);
    if (user.length < 2) return null;
    const k = 32, ml = this.len(model), smooth = a => a.map((p, i) => i && i < a.length - 1 ? [(a[i - 1][0] + p[0] + a[i + 1][0]) / 3, (a[i - 1][1] + p[1] + a[i + 1][1]) / 3] : p);
    const m = this.resample(model, k); let u = smooth(smooth(this.resample(user, k)));
    const ul = this.len(u), ratio = ul / ml, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (ul < 2.5 || ratio < (ml < 18 ? 0.25 : 0.4) || ratio > (ml < 18 ? 4 : 2.3)) return null;
    const norm = a => { const c = [0, 1].map(d => a.reduce((s, p) => s + p[d], 0) / k), r = Math.sqrt(a.reduce((s, p) => s + (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2, 0) / k) || 1; return { c, a: a.map(p => [(p[0] - c[0]) / r, (p[1] - c[1]) / r]) }; };
    const M = norm(m), U = norm(u), diff = a => a.reduce((s, p, i) => s + dist(p, M.a[i]), 0) / k;
    let shape = diff(U.a);
    // nét khép vòng (ㅇ): bắt đầu từ đâu trên vòng cũng được, miễn đúng chiều
    if (dist(m[0], m[k - 1]) < ml * 0.08 && dist(u[0], u[k - 1]) < ul * 0.25) for (let s = 1; s < k; s++) shape = Math.min(shape, diff(U.a.map((_, i) => U.a[(i + s) % k])));
    else {
      // nét gập, nét cong: phải gập / cong về đúng phía, kéo một đường thẳng thì chưa đúng kiểu nét
      const bend = a => { const [x, y] = a[0], dx = a[k - 1][0] - x, dy = a[k - 1][1] - y, c = Math.hypot(dx, dy) || 1, L = this.len(a), v = a.map(p => ((p[0] - x) * dy - (p[1] - y) * dx) / c / L); return [Math.max(...v), -Math.min(...v), c / L]; };
      const bm = bend(m), bu = bend(u);
      if (bm[2] > 0.15 && [0, 1].some(d => bm[d] > 0.12 && bu[d] < bm[d] * 0.35)) return null;
    }
    return { shape, pos: dist(U.c, M.c) };
  },
  OK: { shape: 0.5, pos: 30 },
  // Nét chị viết ứng với nét nào: 'ok', 'order' (giống một nét phía sau hơn), 'reverse' (ngược chiều), 'no'
  judge(user, models, n) {
    const good = f => f && f.shape <= this.OK.shape && f.pos <= this.OK.pos, cost = f => f.shape * 40 + f.pos;
    const me = this.fit(user, models[n]), later = models.slice(n + 1).map(m => this.fit(user, m)).filter(good).map(cost);
    if (good(me)) return later.some(c => c + 5 < cost(me) * 0.7) ? 'order' : 'ok';
    if (good(this.fit([...user].reverse(), models[n]))) return 'reverse';
    return later.length ? 'order' : 'no';
  },
  // Cài đặt "Chỉ viết bằng Apple Pencil" (nhớ riêng từng máy): ngón tay, lòng bàn tay không vẽ được, vẫn cuộn trang được
  penOnly: () => localStorage.getItem('tv-penonly') === '1',
  setPenOnly(on) { localStorage.setItem('tv-penonly', on ? '1' : '0'); document.documentElement.classList.toggle('penonly', on); },
  // Các nét đang vẽ dở (live), bút đang chạm (pen), đang có từ hai ngón tay (multi)
  live: new Set(), pen: false, multi: false,
  drop() { for (const f of [...this.live]) f(); },
  // Vẽ tay trên một ô SVG: done(điểm) khi nhấc bút
  pad(svg, done) {
    const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 109 / r.width, (e.clientY - r.top) * 109 / r.height]; };
    const line = svg.querySelector('polyline'); let pts = null, id = null;
    const clear = () => { pts = null; id = null; line.setAttribute('points', ''); this.live.delete(clear); };
    // Apple Pencil: không cho "Viết tay" (Scribble) của iPad giành mất nét vẽ; đang viết bằng bút thì lòng bàn tay không phóng / cuộn trang.
    // Ngón tay thì KHÔNG chặn: một ngón = viết (touch-action trong style.css), hai ngón = iPad tự phóng to, thu nhỏ trang.
    for (const ev of ['touchstart', 'touchmove']) svg.addEventListener(ev, e => { if ((this.pen || e.changedTouches[0].touchType === 'stylus') && e.cancelable) e.preventDefault(); }, { passive: false });
    svg.addEventListener('pointerdown', e => {
      const finger = e.pointerType === 'touch';
      if (e.button > 0 || (finger && (this.penOnly() || this.pen || this.multi))) return;
      if (!finger) this.drop();   // bút chạm xuống: bỏ nét do lòng bàn tay vạch ra
      e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) { }
      pts = [at(e)]; id = e.pointerId; this.pen = e.pointerType === 'pen'; this.live.add(clear);
    });
    svg.addEventListener('pointermove', e => { if (!pts || e.pointerId !== id) return; e.preventDefault(); pts.push(at(e)); line.setAttribute('points', pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')); });
    svg.addEventListener('pointerup', e => { if (e.pointerId !== id) return; const a = pts; this.pen = false; clear(); if (a) done(a); });
    svg.addEventListener('pointercancel', e => { if (e.pointerId === id) { this.pen = false; clear(); } });
  },
};

document.documentElement.classList.toggle('penonly', Ink.penOnly());

// Ngón thứ hai chạm xuống = đang phóng to / thu nhỏ: bỏ nét ngón đầu vừa vạch, không chấm nét đó
addEventListener('touchstart', e => {
  const n = [...e.touches].filter(t => t.touchType !== 'stylus').length;
  if (n > 1 && !Ink.pen) { Ink.multi = true; Ink.drop(); }
}, { capture: true, passive: true });
for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, e => { if (!e.touches.length) { Ink.multi = false; if (ev === 'touchcancel') Ink.pen = false; } }, { capture: true, passive: true });

const Note = {
  cache: {}, chars: [], cells: [], word: '',
  RE: { ko: /[가-힣ㄱ-ㅣ]/, zh: /\p{Script=Han}/u, ja: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々]/u },
  async load(c) {
    if (LANG === 'ko') { const d = Hangul.strokes(c); return d && { c, n: d.length, model: i => Ink.sample(d[i], 32), art: i => `<path class="ln" d="${d[i]}"/>` }; }
    const lang = LANG === 'ja' ? 'ja' : 'zh', n = lang === 'ja' ? 64 : 128, key = lang + '/' + (c.codePointAt(0) % n);
    this.cache[key] = this.cache[key] || fetch('strokes/' + key + '.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete this.cache[key]; return null; });
    const d = (await this.cache[key])?.[c]; if (!d) return null;
    if (lang === 'ja') return { c, n: d.length, model: i => Ink.sample(d[i], 24), art: i => `<path class="ln" d="${d[i]}"/>` };
    const [outline, med] = d, s = 109 / 1024;
    return { c, n: outline.length, model: i => med[i].map(([x, y]) => [x * s, (900 - y) * s]), art: i => `<path class="fill" transform="scale(${s} ${-s}) translate(0 -900)" d="${outline[i]}"/>` };
  },
  async mount(el, word) {
    const re = this.RE[LANG]; if (!el || !re) return;
    const list = [...word.replace(/[（(][^）)]*[）)]/g, '').split(/[/／]/)[0]].filter(c => re.test(c));
    if (!list.length) return;
    const chars = (await Promise.all(list.map(c => this.load(c)))).filter(Boolean);
    if (!chars.length || !el.isConnected) return;
    this.chars = chars; this.word = chars.map(x => x.c).join(''); this.draw(el);
  },
  draw(el) {
    const L = this.chars.length, size = innerWidth < 600 ? 72 : 92, width = el.clientWidth - 26;
    const per = Math.max(1, Math.min(L === 1 ? 6 : 3, Math.floor((width + 22) / (L * (size + 8) + 14))));
    const cell = (ch, i, guide) => `<svg class="wcell" data-c="${ch}" viewBox="0 0 109 109" style="width:${size}px"><path class="grid" d="M54.5 2V107M2 54.5H107"/><g class="guide">${guide ? Array.from({ length: this.chars[i].n }, (_, k) => this.chars[i].art(k)).join('') : ''}</g><g class="ink"></g><g class="hint"></g><polyline class="user" points=""/></svg>`;
    // ở trang từ: vở đóng sẵn, chị bấm mới mở (nhớ lựa chọn trên máy); trang tập viết thì luôn mở
    const fold = !location.hash.includes('kwrite'), shut = fold && localStorage.getItem('tv-wnopen') !== '1';
    el.innerHTML = `<div class="card wnote${shut ? ' shut' : ''}"><div class="wnhead"><b>Luyện viết ${[...this.word].length > 1 ? 'từ' : 'chữ'} <span class="wnword">${esc(this.word)}</span></b><span class="wncount"></span><button class="btn sm ghost wnclear" onclick="Note.clear()">Làm lại</button>${fold ? `<button class="btn sm ghost wnfold" onclick="Note.fold(this)">${shut ? 'Mở vở' : 'Đóng vở'}</button>` : ''}</div>
      ${[0, 1, 2].map(r => `<div class="wnrow">${Array.from({ length: per }, () => `<div class="wngroup">${this.chars.map((x, i) => cell(i, i, r === 0)).join('')}</div>`).join('')}</div>`).join('')}</div>`;
    this.cells = [...el.querySelectorAll('.wcell')].map(svg => { const s = { svg, ch: this.chars[+svg.dataset.c], n: 0, miss: 0 }; Ink.pad(svg, pts => this.stroke(s, pts)); return s; });
    this.count();
  },
  fold(btn) {
    const shut = btn.closest('.wnote').classList.toggle('shut');
    localStorage.setItem('tv-wnopen', shut ? '0' : '1'); btn.textContent = shut ? 'Mở vở' : 'Đóng vở';
  },
  stroke(s, pts) {
    if (s.n >= s.ch.n || Ink.len(pts) < 1) return;
    const g = s.svg.querySelector('.hint');
    if (Ink.judge(pts, s.ch.all = s.ch.all || Array.from({ length: s.ch.n }, (_, i) => s.ch.model(i)), s.n) === 'ok') {
      s.svg.querySelector('.ink').insertAdjacentHTML('beforeend', s.ch.art(s.n)); g.innerHTML = ''; s.n++; s.miss = 0;
      if (s.n === s.ch.n) { s.svg.classList.add('done'); if (!today().p) { today().p = 1; save(); } this.count(); }
      return;
    }
    s.svg.classList.add('bad'); setTimeout(() => s.svg.classList.remove('bad'), 450);
    if (++s.miss >= 3) g.innerHTML = s.ch.art(s.n);   // sai 3 lần: hiện mờ nét cần viết
  },
  count() { const e = this.cells[0] && this.cells[0].svg.closest('.wnote').querySelector('.wncount'); if (e) e.textContent = `${this.cells.filter(s => s.n === s.ch.n).length}/${this.cells.length} ô`; },
  clear() { this.cells.forEach(s => { s.n = 0; s.miss = 0; s.svg.classList.remove('done'); s.svg.querySelector('.ink').innerHTML = ''; s.svg.querySelector('.hint').innerHTML = ''; }); this.count(); },
};
