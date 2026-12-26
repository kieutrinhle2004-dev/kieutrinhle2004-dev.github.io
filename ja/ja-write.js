// Tập viết theo nét: chị viết bằng chuột / ngón tay / bút, chấm từng nét (thứ tự, chiều, hình dáng).
const KW = {
  sc: '', i: 0, list: [], n: 0, paths: [], miss: 0, pts: null,
  guide() { return localStorage.getItem('tv-kwguide') !== '0'; },
  chars(sc) { return [...new Set(JK.scope(sc).flatMap(c => [...c]))].filter(c => self.JA_STROKES[c]); },
  url: (sc, ch) => 'kwrite/' + sc + '/' + encodeURIComponent(ch),
  written: ch => !!((ST.wdraft || {})['kw:' + ch] || {}).v,
  go(d) { const c = this.list[this.i + d]; if (c) location.replace('#/' + this.url(this.sc, c)); },
  setGuide(on) { localStorage.setItem('tv-kwguide', on ? '1' : '0'); $('#kwpad').classList.toggle('free', !on); $$('.kwseg button').forEach((b, i) => b.classList.toggle('on', i === (on ? 0 : 1))); this.retry(); },
  retry() { this.n = 0; this.miss = 0; this.pts = null; $('#kwink').innerHTML = ''; $('#kwuser').setAttribute('points', ''); $('#kwhint').innerHTML = ''; this.msg(''); this.draw(); },
  msg(t, ok) { const e = $('#kwmsg'); e.textContent = t; e.className = 'kwmsg ' + (ok ? 'okc' : 'badc'); },
  draw() {
    const d = this.paths[this.n], dot = $('#kwdot');
    $('#kwcount').textContent = `Nét ${Math.min(this.n + 1, this.paths.length)}/${this.paths.length}`;
    if (!d) { dot.innerHTML = ''; return; }
    const p = this.sample(d, 2)[0];
    dot.innerHTML = `<circle cx="${p[0]}" cy="${p[1]}" r="4.2"/><text x="${p[0]}" y="${p[1] + 2}">${this.n + 1}</text>`;
  },
  anim(ds) { $('#kwhint').innerHTML = ''; void $('#kwpad').getBoundingClientRect(); $('#kwhint').innerHTML = ds.map((d, i) => `<path pathLength="1" style="animation-delay:${(i * 0.6).toFixed(1)}s" d="${d}"/>`).join(''); },
  show() { this.anim(this.paths); },
  hint() { if (this.paths[this.n]) this.anim([this.paths[this.n]]); },
  sample(d, k) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d);
    const L = e.getTotalLength(); return Array.from({ length: k }, (_, i) => { const p = e.getPointAtLength(L * i / (k - 1)); return [p.x, p.y]; });
  },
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
  // Điểm lệch của nét chị viết so với nét mẫu; null = chưa đạt
  match(user, d) {
    user = user.filter((p, i) => !i || i === user.length - 1 || Math.hypot(p[0] - user[i - 1][0], p[1] - user[i - 1][1]) > 0.3).map((p, i, a) => i && i < a.length - 1 ? [(a[i - 1][0] + p[0] + a[i + 1][0]) / 3, (a[i - 1][1] + p[1] + a[i + 1][1]) / 3] : p);
    const k = 32, m = this.sample(d, k), ml = this.len(m), ul = this.len(user), u = this.resample(user, k);
    const lax = this.guide() ? 1 : 1.3, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const ratio = ul / ml, short = ml < 18;
    if (ratio < (short ? 0.3 : 0.6) || ratio > (short ? 3 : 1.6)) return null;
    const avg = u.reduce((s, p, i) => s + dist(p, m[i]), 0) / k;
    return dist(u[0], m[0]) < 17 * lax && dist(u[k - 1], m[k - 1]) < 19 * lax && avg < 11 * lax ? avg : null;
  },
  stroke(user) {
    const d = this.paths[this.n]; if (!d || user.length < 2) return;
    if (this.match(user, d) != null) {
      $('#kwink').insertAdjacentHTML('beforeend', `<path d="${d}"/>`); $('#kwhint').innerHTML = ''; this.n++; this.miss = 0; this.msg(''); this.draw();
      if (this.n === this.paths.length) this.done();
      return;
    }
    const why = this.match([...user].reverse(), d) != null ? 'Ngược chiều nét' : this.paths.slice(this.n + 1).some(x => this.match(user, x) != null) ? 'Sai thứ tự nét' : 'Chưa đúng, thử lại';
    this.msg(why); if (++this.miss >= 2) this.hint();
  },
  done() {
    const ch = this.list[this.i]; ST.wdraft = ST.wdraft || {};
    ST.wdraft['kw:' + ch] = { v: ((ST.wdraft['kw:' + ch] || {}).v || 0) + 1, u: Date.now() };
    if (!today().p) today().p = 1; save();
    this.msg('✓ Viết đúng', true); $('#kwok').textContent = '✓'; JK.say(ch);
  },
  bind(svg) {
    const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 109 / r.width, (e.clientY - r.top) * 109 / r.height]; };
    const line = $('#kwuser');
    svg.addEventListener('pointerdown', e => { if (this.n >= this.paths.length || e.button > 0) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) { } this.pts = [at(e)]; line.setAttribute('points', ''); });
    svg.addEventListener('pointermove', e => { if (!this.pts) return; e.preventDefault(); this.pts.push(at(e)); line.setAttribute('points', this.pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')); });
    const end = () => { const a = this.pts; this.pts = null; line.setAttribute('points', ''); if (a) this.stroke(a); };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', () => { this.pts = null; line.setAttribute('points', ''); });
  },
};

function KanaWrite(sc, ch) {
  const list = KW.chars(sc || 't:h');
  if (!list.length) { app().innerHTML = `${topBar('Tập viết', 'kana')}<div class="empty"><div class="big">✍️</div>Chưa có chữ nào</div>`; return; }
  KW.sc = sc || 't:h'; KW.list = list;
  KW.i = ch ? Math.max(0, list.indexOf(ch)) : Math.max(0, list.findIndex(c => !KW.written(c)));
  const c = list[KW.i], it = JK.item(c), on = KW.guide();
  KW.paths = self.JA_STROKES[c];
  const back = it ? 'kana/' + it.type : 'kana';
  const name = !it ? '' : it.type === 'j' ? `${esc(it.k.hv)} · ${esc(it.k.m)}` : `<span class="ro-only">${esc(it.ro)}</span>`;
  app().innerHTML = `${topBar('Tập viết', back, `<span class="muted small">${KW.i + 1}/${list.length}</span>`)}
    <div class="card kwrite">
      <div class="kwhead"><span class="kwch jaw">${esc(c)}</span><span class="kwname">${name}</span><button class="say" onclick="JK.say('${c}')">🔊</button><span id="kwok" class="okc">${KW.written(c) ? '✓' : ''}</span></div>
      <div class="seg kwseg"><button class="${on ? 'on' : ''}" onclick="KW.setGuide(true)">Tô theo mẫu</button><button class="${on ? '' : 'on'}" onclick="KW.setGuide(false)">Tự viết</button></div>
      <svg id="kwpad" class="kwpad ${on ? '' : 'free'}" viewBox="0 0 109 109">
        <g class="grid"><path d="M54.5 0V109M0 54.5H109M0 0L109 109M109 0L0 109"/></g>
        <g class="guide">${KW.paths.map(d => `<path d="${d}"/>`).join('')}</g>
        <g id="kwink" class="ink"></g><g id="kwhint" class="hint"></g><g id="kwdot" class="dot"></g>
        <polyline id="kwuser" class="user" points=""/>
      </svg>
      <div class="kwinfo"><span id="kwcount" class="small muted"></span><span id="kwmsg" class="kwmsg" aria-live="polite"></span></div>
      <div class="row wrap" style="gap:8px;justify-content:center">
        <button class="btn sm" onclick="KW.show()">▶ Xem nét viết</button><button class="btn sm" onclick="KW.hint()">💡 Gợi ý nét</button><button class="btn sm" onclick="KW.retry()">✏️ Viết lại <span class="kbd">Cách</span></button></div>
      <div class="snav"><button class="btn ghost" ${KW.i ? '' : 'disabled'} onclick="KW.go(-1)">‹ Chữ trước</button><button class="btn ghost" ${KW.i < list.length - 1 ? '' : 'disabled'} onclick="KW.go(1)">Chữ sau ›</button></div>
    </div>`;
  KW.n = 0; KW.miss = 0; KW.pts = null; KW.draw(); KW.bind($('#kwpad'));
}
