/* ===== Ngữ pháp đồng nghĩa, trái nghĩa và ngữ pháp nhắc trong phần giải thích (tiếng Hàn; Claude soạn) =====
   Mỗi dòng: khoá‖tên hiện‖mẫu so với tên đã bỏ hết trừ chữ Hangul‖@mã thẻ (chỉ định, khi hai thẻ trùng tên).
   {N} = (으)ㄴ/는, {L} = (으)ㄹ, {A} = 아/어, {P} = 았/었. */
'use strict';
const GramRel = (() => {
  const CON = `
eun‖은/는‖은는
iga‖이/가‖이가
eul‖을/를‖을를
ida‖N입니다 · 이에요/예요‖입니다|이에요예요|이다|이에요|예요
anida‖N이/가 아니다‖(이가)?아니다
bnida‖-ㅂ/습니다‖ㅂ?습니다
ayo‖-아/어요‖{A}요
pa‖-았/었어요‖{P}어요|{P}습니다|{P}
an‖안 V/A‖안
anta‖-지 않다‖지않다
mot‖못 V · -지 못하다‖못|지못하다
sipda‖-고 싶다‖고싶다
seyo‖-(으)세요‖으?세요|으?십시오
ma‖-지 마세요‖지마세요|지말다|지마세요지말다
bsida‖-(으)ㅂ시다‖으?ㅂ시다
do‖N도‖도
man‖N만‖만
bakke‖N밖에‖밖에
ina2‖N(이)나 (nhiều hơn dự đoán)‖\u0000‖gl2-68
ina‖N(이)나‖이?나
geona‖-거나‖거나
deunji‖-든지‖든지|든지든지
hago‖N하고 · 와/과 · (이)랑‖하고|와과|이?랑
go‖-고‖고
jiman‖-지만‖지만
nde1‖-(으)ㄴ데/는데 (bối cảnh)‖으?ㄴ데는데인데‖gl2-11
nde‖-(으)ㄴ데/는데 (nhưng)‖(으?ㄴ데)?는데(인데)?‖gl2-38
giha‖-기는 하지만‖기는하지만|기는하다
dedo‖-(으)ㄴ/는데도‖{N}데도(불구하고)?
get‖-겠어요‖겠어요|겠습니다|겠어요겠습니다|겠
geoye‖-(으)ㄹ 거예요‖{L}(거예요|것입니다|것이다)
geoG‖-(으)ㄹ 거예요 (đoán)‖\u0000‖gl2-17
getG‖-겠- (đoán)‖\u0000‖gl2-27
kkaG‖-(으)ㄹ까요? (đoán)‖\u0000‖gl2-16
geyo‖-(으)ㄹ게요‖{L}게요
raeyo‖-(으)ㄹ래요‖{L}래요
kkayo‖-(으)ㄹ까요?‖{L}까요
ege‖N에게 · 한테 · 께‖에게|한테|께
eseo‖N에서‖에서
reo‖-(으)러 가다/오다‖으?러|으?러가다오다
ryeogo‖-(으)려고‖으?려고
ryeoha‖-(으)려고 하다‖으?려고하다
saeng‖-(으)ㄹ 생각이다‖{L}(생각|계획)이다
kkaha‖-(으)ㄹ까 하다‖{L}까하다
cham‖-(으)려던 참이다‖으?려던참이다
giro‖-기로 하다‖기로하다
goja‖-고자 하다‖고자(하다)?
wihae‖-기 위해(서)‖기위해서?는?
dorok‖-도록‖도록
ge5‖-게 (để)‖\u0000‖gk5-03
ge‖-게 (một cách)‖게
aseo‖-아서/어서‖아서어서|{A}서
nikka‖-(으)니까‖으?니까
gitta‖-기 때문에‖기때문에|기때문에이기때문에
ttae‖N 때문에‖때문에
baram‖-는 바람에‖는바람에
neura‖-느라고‖느라고
tat‖-(으)ㄴ/는 탓에‖{N}({L})?탓(에|이다)?|탓에탓이다|탓에
namo‖-(으)ㄴ 나머지‖{N}나머지
deok‖덕분에‖덕분에
gillae‖-길래‖길래
dagil‖-다길래‖ㄴ?는?다길래
malmi‖N(으)로 말미암아‖으?로말미암아
euro‖-(으)므로‖으?므로
geodyo‖-거든요‖거든요
janayo‖-잖아요‖잖아요
su‖-(으)ㄹ 수 있다/없다‖{L}수(있다|없다|있다없다)
jul‖-(으)ㄹ 줄 알다/모르다‖{L}줄알다(모르다)?
julal‖-(으)ㄴ/는 줄 알았다‖{N}(ㄹ을?)?줄(알다|알았다)
julmo‖-(으)ㄴ/는 줄 몰랐다‖{N}줄몰랐다
jul3‖-(으)ㄴ/는/(으)ㄹ 줄 알다/모르다‖{N}{L}줄알다모르다
neungeot‖-는 것‖는것|기|는것기
eum‖-(으)ㅁ‖으?ㅁ|음ㅁ
boda‖N보다 (더)‖보다더?
bihae‖N에 비해(서)‖에비해서?
gibo‖-기보다는‖기보다는?
cheo‖N처럼 · 같이‖처럼|같이|처럼같이
mankeum‖N만큼‖만큼
motji‖N에 못지않게‖에못지않게
deusi‖-듯이‖듯이
dasi‖-다시피‖다시피
daeroN‖N대로‖\u0000‖gk3-15.1
daero‖-는 대로‖{N}?대로
dongan‖N 동안‖동안
neundong‖-는 동안‖는동안
jung‖-는 중이다‖는중이다|중이다
junge‖-는 중에‖는중에
goitda‖-고 있다‖고있다
seo‖-(으)면서‖으?면서도?
aboda‖-아/어 보다‖{A}보다
jeok‖-(으)ㄴ 적이 있다/없다‖{N}적이?있다없다
geotL‖-(으)ㄹ 것 같다‖{L}것같다
geotN‖-(으)ㄴ/는 것 같다‖{N}(인|{L})?것같다
deut‖-(으)ㄴ/는 듯하다‖{N}({L})?듯하다
moyang‖-(으)ㄴ/는 모양이다‖{N}({L})?모양이다
nabo‖-나 보다‖나보다(으?ㄴ가보다)?
boida‖-아/어 보이다‖{A}보이다
jido‖-(으)ㄹ지도 모르다‖{L}지도?모르(다|겠다)
geolyo‖-(으)ㄹ걸(요)‖{L}걸요?
tende‖-(으)ㄹ 텐데‖{L}텐데
teni‖-(으)ㄹ 테니까‖{L}테니까
jossn‖-았/었으면 좋겠다‖{P}으면좋겠다
bara‖-기를 바라다‖기를?바라다
gona‖-고 나서‖고나서
hue‖-(으)ㄴ 후에‖{N}(후|다음)에|{N}후에{N}다음에
gijeon‖-기 전에‖기전에
jama‖-자마자‖자마자|자마자자
muse‖-기가 무섭게‖기가무섭게
myeon‖-(으)면‖으?면
ryeom‖-(으)려면‖으?려면
geodeun‖-거든‖거든
mdoe‖-(으)면 되다‖으?면(되다|돼요)
ado‖-아/어도 되다‖(아도어도|아어도|{A}도)(되다|돼요|됩니까)
mana‖-(으)면 안 되다‖으?면안(되다|돼요)
jaman‖-지 않으면 안 되다‖지않으면안되다
aya‖-아/어야 하다/되다‖{A}야(하다|되다|하다되다|해요|돼요)
ayaget‖-아/어야겠다‖{A}야겠다
subak‖-(으)ㄹ 수밖에 없다‖{L}수밖에없다
dagam‖-다가‖다가
damy‖-다(가) 보면‖다가?보면
dabo‖-다(가) 보니까‖다가?보니까?
daga‖-다가는‖다가는
beori‖-아/어 버리다‖{A}버리다
goma‖-고 말다‖고말다
nayo‖-(으)ㄴ가요?/나요?‖으?ㄴ가요나요|나요으?은?ㄴ가요|나요
ban‖반말‖(말놓기|)?반말
eottae‖-는 게 어때요?‖는게어때요
gejo‖-는 게 좋다‖는게좋다
pyeon‖-(으)ㄴ/는 편이다‖{N}편이다
giswi‖-기 쉽다‖기쉽다
sips‖-기 십상이다‖기십상이다
ilssu‖-기 일쑤이다‖기일쑤이다|기일쑤이다십상이다
jida‖-아/어지다‖{A}지다
gedoe‖-게 되다‖게되다
daesin‖N 대신에‖대신에?
ndaesin‖-(으)ㄴ/는 대신에‖{N}대신에
neungil‖-는 길에‖는길(에|이다)|는길에길이다
gime‖-는 김에‖{N}김에
manha‖-(으)ㄹ 만하다‖{L}만하다
riga‖-(으)ㄹ 리가 없다‖{L}리가?없다(있다)?
ppeonh‖-(으)ㄹ 게 뻔하다‖{L}게뻔하다
kkabwa‖-(으)ㄹ까 봐‖{L}까봐서?
geolgeu‖-(으)ㄹ 걸 그랬다‖{L}걸그랬(다|어요?)
haeya‖-았/었어야 했는데‖{P}어야했는데
deora‖-았/었더라면‖{P}더라면
deorago‖-더라고요‖더라고요?
deonde‖-던데요‖던데요?
gonha‖-곤 하다‖곤하다
beoreut‖-아/어 버릇하다‖{A}버릇하다
daeda‖-아/어 대다‖{A}대다
bwatja‖-아/어 봤자‖{A}봤자
namana‖-(으)나 마나‖으?나마나
andeul‖-(으)ㄴ들‖으?이?ㄴ들
amuri‖아무리 -아/어도‖아무리{A}도|{A}도
jocha‖N조차 · 마저 · 까지‖조차|마저|조차마저(까지)?
keon‖N은/는커녕‖(은는|기는)커녕
ppundeo‖-(으)ㄹ뿐더러‖({L}|일)뿐더러
ppunman‖-(으)ㄹ 뿐만 아니라‖{L}뿐만아니라
ppuni‖-(으)ㄹ 뿐이다‖({L})?뿐이다
ttareum‖-(으)ㄹ 따름이다‖{L}따름이다
semida‖-(으)ㄴ/는 셈이다‖{N}셈이다
ttara‖N에 따라(서)‖에따라서?
uimyeon‖N에 의하면 · 에 의해‖에의하면|에의해서?|에의한
dally‖N에 달려 있다‖에달려있다
jeongdo‖-(으)ㄹ 정도로‖{L}정도로
mankeumV‖-(으)ㄹ 만큼‖{N}?{L}만큼
banmy‖-(으)ㄴ/는 반면(에)‖{N}반면에?
hamyeon‖-(으)ㄴ/는가 하면‖{N}가하면
godo‖-고도‖고도
nawi‖-(으)ㄹ 나위가 없다‖{L}나위가없다
gineun‖-기는(요)‖기는요?
gun‖-(는)군요‖는?군요
neyo‖-네요‖네요
marye‖-기 마련이다‖(기게)?기?마련이다
irago‖N(이)라고 하다‖이?라고하다
rago‖-(으)라고 하다‖으라고하다
jago‖-자고 하다‖자고하다`;
  // khoá: các khoá đồng nghĩa / gần nghĩa (tự nối cả hai chiều)
  const SYN = `
bnida ayo
an anta
mot su
su jul
sipda jossn raeyo
jossn bara
bsida kkayo
raeyo kkayo
man bakke ppuni ttareum
ppuni ttareum
geona ina deunji
jiman nde giha dedo banmy
nde dedo banmy
banmy hamyeon
dedo godo amuri
geoye ryeoha saeng get
get geyo
geoG getG geotL
ryeoha saeng kkaha cham giro goja
saeng kkaha
reo ryeogo
ryeogo wihae goja dorok ge5
wihae goja dorok
dorok ge5
aseo nikka gitta
nikka gitta gillae teni
gitta ttae euro
gillae dagil
baram neura tat
tat namo ttae
malmi ttae
geodyo janayo
neungeot eum
boda bihae gibo
cheo mankeum deusi
mankeum motji
deusi dasi
dongan neundong
neundong junge seo
jung goitda
aboda jeok
geotN geotL deut moyang nabo boida
geotL deut geolyo jido tende
moyang nabo
teni tende
gona hue
jama muse daero
myeon ryeom geodeun
jaman aya subak
aya ayaget
damy daga
damy dabo
beori goma
eottae gejo
giswi sips ilssu
gonha ilssu beoreut
jida gedoe
daesin ndaesin
neungil gime
geolgeu haeya deora
deorago deonde
bwatja namana andeul amuri
jocha keon
ppundeo ppunman
ttara uimyeon dally
jeongdo mankeumV
gun neyo`;
  const ANT = `
ida anida
ado mana
mdoe mana
seyo ma
bakke ina2
deok tat baram
gijeon hue gona
riga ppeonh
ppunman ppuni
ban bnida
julal julmo`;
  const ON = LANG === 'ko' && typeof GramFind !== 'undefined';
  const only = t => String(t).replace(/명사|동사|형용사/g, '').replace(/[^가-힣ㄱ-ㅎ]/g, '');
  const K = {}; let list = [];
  if (ON) {
    const sub = p => p.replace(/\{N\}/g, '(?:[으은ㄴ는]+)').replace(/\{L\}/g, '(?:[으을]?ㄹ을?|을)').replace(/\{A\}/g, '(?:아어여?|아도어|어|아)').replace(/\{P\}/g, '(?:았었였?|았|었)');
    for (const l of CON.trim().split('\n')) { const [k, name, re, id] = l.split('‖'); K[k] = { k, name, id, re: re[0] === '\\' ? null : new RegExp('^(?:' + sub(re) + ')$'), syn: new Set(), ant: new Set() }; list.push(K[k]); }
    for (const [s, f] of [[SYN, 'syn'], [ANT, 'ant']]) for (const l of s.trim().split('\n')) { const [a, ...r] = l.split(' '); for (const b of r) { K[a][f].add(b); K[b][f].add(a); } }
  }
  // Tên ngữ pháp → các tên con ("V-는 중이다 / N 중이다", "-겠어요 · -겠습니다")
  const parts = t => [t, ...String(t).split(/\s*[·,]\s*|\s+\/\s+|\s+[–-]\s+(?=[a-zà-ỹ])|(?<=[?요])\s*\/\s*/i)].map(only).filter(Boolean);
  const keyOf = c => c ? list.find(x => x.re && x.re.test(c)) : null;
  const pin = id => list.find(x => x.id === id);
  const memo = new Map();
  // Các khoá của một thẻ
  function keys(g) {
    const m = g.id + g.title; if (memo.has(m)) return memo.get(m);
    const p = pin(g.id), r = p ? [p] : [...new Set(parts(g.title).map(keyOf).filter(Boolean))]; memo.set(m, r); return r;
  }
  const lvKey = id => /^g[lk]\d/.test(id) ? id.slice(0, 3) : '';
  // Khoá → thẻ: ưu tiên thẻ cùng bộ với thẻ đang xem, rồi thẻ cấp thấp; chưa có trong trang Ngữ pháp thì lấy ở danh mục
  function card(x, from) {
    const L = grammarList().filter(g => g.id !== from?.id && keys(g).includes(x));
    const g = L.find(g => g.id === x.id) || L.find(g => from && lvKey(from.id) === lvKey(g.id)) || L[0]; if (g) return g;
    const e = GramFind.load().find(e => e.g && keys({ id: e.id, title: e.g.title }).includes(x)); return e ? { id: e.id, ...e.g, cat: true } : null;
  }
  function find(text, from) {
    const x = keyOf(only(text)); if (!x || from && keys(from).includes(x)) return null; const to = TO[from?.id]?.[x.k], g = to ? gramById(to) : card(x, from); return g ? { x, g } : null;
  }
  // Thẻ mẫu: chữ đứng một mình trong các thẻ này không phải là ngữ pháp
  const NOT = { 'gl1-8': /^안$|^밖$/, 'gk3-12.2': /^라고하다$/ }, NEVER = /^(보다|같이)$/;   // 보다 = xem, 같이 = cùng nhau
  const TO = { 'gl2-16': { geoye: 'gl2-17' } };
  const btn = (g, label, cls) => `<button class="${cls} ko" onclick="event.stopPropagation();GramRel.open('${esc(g.id)}',this)">${label}</button>`;
  // Chữ giải thích → tên ngữ pháp trong đó bấm được
  function link(text, g) {
    const s = String(text || ''); if (!ON || !s) return esc(s);
    let out = '', at = 0;
    for (const m of s.matchAll(/[-(~]*[가-힣ㄱ-ㅎ](?:[가-힣ㄱ-ㅎ()?-]|\/(?=[가-힣ㄱ-ㅎ(])| (?=[가-힣(]))*/g)) {
      let t = m[0], i = m.index;
      const n = (r, c) => (t.match(r) || []).length > (t.match(c) || []).length;
      while (t[0] === '(' && n(/\(/g, /\)/g)) { t = t.slice(1); i++; }
      while (t.endsWith(')') && n(/\)/g, /\(/g)) t = t.slice(0, -1);
      if (/[가-힣ㄱ-ㅎ]\?\)$/.test(s.slice(i, i + t.length)) && n(/\)/g, /\(/g)) t = t.slice(0, -1);
      t = t.replace(/[\s(]+$/, ''); const one = only(t); if (NEVER.test(one) || NOT[g?.id]?.test(one)) continue;
      // Chữ rời một âm tiết chỉ nhận khi viết kèm dấu "-" hoặc là 안, 못
      if (one.length === 1 && t[0] !== '-' && !/^(안|못)$/.test(one)) continue;
      const h = find(t, g); if (!h) continue;
      out += esc(s.slice(at, i)) + btn(h.g, esc(t), 'gr-l'); at = i + t.length;
    }
    return out + esc(s.slice(at));
  }
  // Hai nhóm đồng nghĩa, trái nghĩa của một thẻ (gồm cả danh sách có sẵn của chị)
  function rel(g) {
    const r = { syn: [], ant: [] }; if (!ON) return r;
    const mine = keys(g), seen = new Set([g.id]);
    for (const f of ['ant', 'syn']) for (const x of mine) for (const k of K[x.k][f]) { if (mine.includes(K[k])) continue; const c = card(K[k], g); if (c && !seen.has(c.id)) { seen.add(c.id); r[f].push({ name: K[k].name, g: c }); } }
    for (const t of g.syn || []) { const h = find(t, g); if (h && r.ant.some(a => a.g.id === h.g.id)) continue; if (h && r.syn.some(a => a.g.id === h.g.id)) { const a = r.syn.find(a => a.g.id === h.g.id); a.own = 1; continue; } if (h) seen.add(h.g.id); r.syn.push({ name: t, g: h?.g, own: 1 }); }
    r.syn.sort((a, b) => (b.own || 0) - (a.own || 0)); return r;
  }
  function html(g) {
    const r = rel(g), sec = (n, l) => l.length ? `<div class="section-t" style="margin-top:16px"><h3>${n}</h3></div><div class="gr-w">${l.map(x => x.g ? btn(x.g, esc(x.name), 'pill') : `<span class="pill ko gr-n">${esc(x.name)}</span>`).join('')}</div>` : '';
    return sec('Đồng nghĩa, gần nghĩa', r.syn) + sec('Trái nghĩa', r.ant);
  }
  const get = id => { const g = gramById(id); if (g && !g.del) return g; const e = GramFind.load().find(e => e.id === id); return e?.g ? { id, ...e.g, cat: true } : null; };
  return {
    on: ON, link, html, rel, keys, find,
    // Khung tra ngữ pháp
    open(id, el) {
      const g = get(id); if (!g) return; const pop = WLook.pop, inside = pop.contains(el);
      if (!inside && el) { $$('.rw.on').forEach(x => x.classList.remove('on')); WLook.cur = el; }
      if (inside) WLook.cur = WLook.cur || document.body;
      const seeing = location.hash === '#/gram/' + id, own = !g.cat;
      pop.hidden = false; pop.scrollTop = 0;
      pop.innerHTML = `<div class="gr-h"><b class="ko grow">${esc(g.title)}</b>${own ? GStar.html(id) : ''}<button class="iconbtn" onclick="WLook.close()">✕</button></div>
        <div class="gr-m">${esc(g.mean)}</div>${g.form ? `<div class="gf-f ko">${esc(g.form)}</div>` : ''}
        ${g.explain ? `<div class="gr-e">${link(g.explain, g)}</div>` : ''}
        ${(g.ex || []).slice(0, 2).map(e => `<div class="gf-ex"><div class="ko">${esc(e.ko).replace(/\[(.+?)\]/g, '<mark>$1</mark>')}</div>${e.vi ? `<div class="muted">${esc(e.vi)}</div>` : ''}</div>`).join('')}
        ${own ? (seeing ? '' : `<button class="btn sm primary block" onclick="WLook.close();go('gram/${esc(id)}')">Mở thẻ ngữ pháp</button>`) + (g.by === 'find' ? `<button class="btn sm ghost block" onclick="GramRel.toggle('${esc(id)}',this)">✕ Bỏ khỏi Ngữ pháp</button>` : '')
          : `<button class="btn sm primary block" onclick="GramRel.toggle('${esc(id)}',this)">＋ Thêm vào Ngữ pháp</button>`}`;
      if (WLook.cur && WLook.cur !== document.body) WLook.place(WLook.cur);
    },
    toggle(id, el) {
      ST.grammar = ST.grammar || {}; const o = ST.grammar[id];
      if (o && !o.del) { o.del = true; touch(o); toast('Đã bỏ khỏi Ngữ pháp'); }
      else { const e = GramFind.load().find(e => e.id === id); if (!e?.g) return; ST.grammar[id] = touch({ id, idx: Object.keys(ST.grammar).length, by: 'find', ...e.g, ex: e.g.ex.map(x => ({ ...x })) }); toast('Đã thêm “' + e.g.title + '” vào Ngữ pháp'); }
      save(); this.open(id, el);
    }
  };
})();
