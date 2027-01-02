// Tập viết theo nét: chị viết bằng chuột / ngón tay / bút, chấm từng nét (thứ tự, chiều, hình dáng).
const KW = {
  sc: '', i: 0, list: [], n: 0, paths: [], miss: 0, demo: 0,
  guide() { return localStorage.getItem('tv-kwguide') !== '0'; },
  chars(sc) { return [...new Set(JK.scope(sc).flatMap(c => [...c]))].filter(c => self.JA_STROKES[c]); },
  url: (sc, ch) => 'kwrite/' + sc + '/' + encodeURIComponent(ch),
  written: ch => !!((ST.wdraft || {})['kw:' + ch] || {}).v,
  go(d) { const c = this.list[this.i + d]; if (c) location.replace('#/' + this.url(this.sc, c)); },
  setGuide(on) { localStorage.setItem('tv-kwguide', on ? '1' : '0'); $('#kwpad').classList.toggle('free', !on); $$('.kwseg button').forEach((b, i) => b.classList.toggle('on', i === (on ? 0 : 1))); this.retry(); },
  retry() { this.stopDemo(); this.n = 0; this.miss = 0; $('#kwink').innerHTML = ''; $('#kwuser').setAttribute('points', ''); $('#kwhint').innerHTML = ''; this.msg(''); this.draw(); },
  msg(t, ok) { const e = $('#kwmsg'); e.textContent = t; e.className = 'kwmsg ' + (ok ? 'okc' : 'badc'); },
  draw() {
    const d = this.paths[this.n], dot = $('#kwdot');
    $('#kwcount').textContent = `Nét ${Math.min(this.n + 1, this.paths.length)}/${this.paths.length}`;
    if (!d) { dot.innerHTML = ''; return; }
    const p = this.sample(d, 2)[0];
    dot.innerHTML = `<circle cx="${p[0]}" cy="${p[1]}" r="4.2"/><text x="${p[0]}" y="${p[1] + 2}">${this.n + 1}</text>`;
  },
  anim(ds) { this.stopDemo(); $('#kwhint').innerHTML = ''; void $('#kwpad').getBoundingClientRect(); $('#kwhint').innerHTML = ds.map((d, i) => `<path pathLength="1" style="animation-delay:${(i * 0.6).toFixed(1)}s" d="${d}"/>`).join(''); },
  // Nét mẫu chạy một lượt rồi mờ dần, để trống chỗ cho chị viết; đặt bút xuống lúc đang chạy thì mẫu tắt ngay
  show() {
    this.anim(this.paths); const g = $('#kwhint');
    this.demo = setTimeout(() => { g.classList.add('fade'); this.demo = setTimeout(() => this.stopDemo(), 900); }, this.paths.length * 600 + 500);
  },
  stopDemo() { if (!this.demo) return; clearTimeout(this.demo); this.demo = 0; const g = $('#kwhint'); if (g) { g.innerHTML = ''; g.classList.remove('fade'); } },
  hint() { if (this.paths[this.n]) this.anim([this.paths[this.n]]); },
  sample: (d, k) => Ink.sample(d, k),
  match(user, d) { return Ink.match(user, Ink.sample(d, 32), this.guide() ? 1 : 1.3); },
  stroke(user) {
    const d = this.paths[this.n]; if (!d || Ink.len(user) < 1) return;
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
    </div><div id="wnote"></div>`;
  const pad = $('#kwpad'); clearTimeout(KW.demo); KW.demo = 0;
  KW.n = 0; KW.miss = 0; KW.draw(); Ink.pad(pad, a => KW.stroke(a));
  pad.addEventListener('pointerdown', e => { if (!(Ink.penOnly() && e.pointerType === 'touch')) KW.stopDemo(); });
  // Mở một chữ: tự đọc chữ đó và chạy nét mẫu một lần
  setTimeout(() => { if (pad.isConnected) JK.say(c); }, 150); KW.show();
  Note.mount($('#wnote'), c);
}
