/* ===== Đưa từ trong câu về thể nguyên mẫu và nhận diện ngữ pháp trong câu (tiếng Hàn, tiếng Nhật) ===== */
'use strict';
/* ---------- Tiếng Hàn: từ trong câu → thể nguyên mẫu ----------
   So theo từng chữ cái (NFD): gốc từ có trong danh sách + phần đuôi phải là đuôi câu có thật. */
const KoBase = (() => {
  // ㄴ ㄹ ㅁ ㅂ ㅆ đứng đầu một mục là phụ âm cuối của chữ trước
  const CODA = { 'ㄴ': '\u11AB', 'ㄹ': '\u11AF', 'ㅁ': '\u11B7', 'ㅂ': '\u11B8', 'ㅆ': '\u11BB' };
  const jamo = s => s.replace(/[ㄴㄹㅁㅂㅆ]/g, c => CODA[c]).normalize('NFD');
  const list = s => s.trim().split(/\s+/).map(jamo).sort((a, b) => b.length - a.length).join('|');
  const FIN = list(`는 은 ㄴ 을 ㄹ 던 고 고서 고는 고도 고자 곤 고요 지만 지만요 지 지는 지도 지를 진 질 지요 죠 거나 거든 거든요 거니와 게 게끔 게도 게요 기 기가 기는 기는요 기도 기를 기만 기에 기에는 기로 기까지 기보다 기보다는 기엔 긴 길 길래 니 으니 니까 으니까 니까요 으니까요 면 으면 면은 면서 으면서 면서도 으면서도 면서요 으면서요 며 으며 려고 으려고 려고요 으려고요 려면 으려면 려는 으려는 려던 으려던 려 으려 러 으러 도록 든지 든 든가 더니 더라도 더라면 더라 더라고 더라고요 더군요 던데 던데요 던가 던가요 던지 다가 다 다가는 다가도 다시피 느라 느라고 는데 은데 ㄴ데 는데도 은데도 ㄴ데도 는데요 은데요 ㄴ데요 는지 은지 ㄴ지 을지 ㄹ지 는지도 을지도 ㄹ지도 는지를 는가 은가 ㄴ가 는가요 은가요 ㄴ가요 나 나요 으나 을까 ㄹ까 을까요 ㄹ까요 을래 ㄹ래 을래요 ㄹ래요 을게 ㄹ게 을게요 ㄹ게요 을걸 ㄹ걸 을걸요 ㄹ걸요 네 네요 군 군요 는군 는군요 구나 는구나 자 자마자 자고 자고요 자는 자면 잖아 잖아요 음 ㅁ 음을 ㅁ을 음이 음은 으므로 므로 습니다 ㅂ니다 습니까 ㅂ니까 읍시다 ㅂ시다 습니다만 ㅂ니다만 십시오 으십시오 세요 으세요 셔요 으셔요 는다 ㄴ다 는다고 ㄴ다고 다고 다고요 다는 는다는 ㄴ다는 는다면 ㄴ다면 다면 다면서요 는다면서요 ㄴ다면서요 다며 다니 는다니 ㄴ다니 냐 느냐 으냐 냐고 느냐고 으냐고 냐는 라 으라 라고 으라고 라고요 으라고요 라는 으라는 라면 으라면 을수록 ㄹ수록 을뿐더러 ㄹ뿐더러 듯 듯이 대 대요 ㄴ대 ㄴ대요 는대 는대요 래 래요 으래 으래요 재 재요 다길래 는다길래 ㄴ다길래 은들 ㄴ들 을망정 ㄹ망정 을지라도 ㄹ지라도 을테니 ㄹ테니 되 으되 답니다 ㄴ답니다 는답니다`);
  const AFIN = list('요 서 서요 서는 선 서도 도 도요 야 야지 야지요 야죠 야만 야겠다 야겠어요 야겠네요 야겠습니다 야겠어 야겠지요 야겠는데 야겠다고 야겠군요 야한다 야해요 라 다 다가 지 봤자 줘 줘요 버려');
  const EO0 = '(?:\u110B\u1165|\u110B\u1161)(?:' + AFIN + ')?';
  const HON = '(?:' + jamo('으') + ')?(?:' + jamo('시') + '|' + jamo('셨') + ')';
  const PAST = '(?:' + ['았', '었', '였', '셨'].map(jamo).join('|') + ')';
  const GET = '(?:' + jamo('겠') + ')?', EO = '(?:' + ['어', '어요', '어서', '어도', '어야', '어야지', '어야지요', '어라', '아', '아요'].map(jamo).join('|') + ')';
  const reS = new RegExp(`^(?:${HON})?(?:${PAST}(?:${jamo('었')})?${GET}(?:${FIN}|${EO})|${GET}(?:${FIN})|${jamo('겠')}${EO})$`);
  const reA = new RegExp(`^(?:|${AFIN}|${jamo('ㅆ')}(?:${jamo('었')})?${GET}(?:${FIN}|${EO}))$`);
  const reO = new RegExp(`^${EO0}$`);   // chưa rút gọn: 되어, 보아서
  const COP = new RegExp('^(?:이)?(?:에요|예요|야|었.*|였.*|여서|어서|고|고요|지만|라서|라고.*|라는|라도|라면|라며|며|면|면서.*|니까|니|다|던.*|죠|지요|지|잖아요?|거든요?|네요?|군요?|구나|자|든지?|냐고?|래요?|어야|어도|기.*|긴|더라.*|란)$');
  const COPC = new RegExp('^(?:인|일|이세요|이신.*|이셨.*|입니다|입니까|인데.*|인지.*|인가.*|일까.*|일지.*|임|임을|입니다만|인들|일수록|일뿐더러)$');
  const PART = ('은 는 이 가 을 를 에 에는 에도 에만 엔 에서 에서는 에서도 에서만 에서의 에선 에게 에게는 에게도 에게서 한테 한테는 한테도 한테서 께 께서 께서는 께서도 의 도 만 만은 만이 만을 만의 만에 만큼 만큼은 만큼이나 까지 까지는 까지도 까지만 부터 부터는 부터가 처럼 처럼은 보다 보다는 보다도 로 으로 로는 으로는 로도 으로도 로서 으로서 로써 으로써 로부터 으로부터 로만 으로만 와 과 와는 과는 와도 과도 와의 과의 랑 이랑 하고 하고는 나 이나 라도 이라도 란 이란 든지 이든지 든 이든 마다 밖에 조차 조차도 마저 마저도 커녕 은커녕 는커녕 대로 대로는 같이 치고 치고는 에다 에다가 에게로 에까지 에서부터 들 들은 들이 들을 들도 들에게 들과 들의 들에 들한테 들께 들만 들이나 들보다 들처럼 들에게는 들로 들에서').split(' ').sort((a, b) => b.length - a.length);
  // danh từ một chữ hay gặp; chữ khác mà đi với 는/은/고… thì xem là động từ trước
  const N1 = new Set('나너저그이것수집밥말물책일때곳눈손발돈옷길문방차술비꽃산강개새빵약병배코입귀목몸등팔국떡값맛힘꿈속안밖앞뒤옆위밑점중전후날달해밤낮봄시분명번층형딸왕법뜻글춤땅뼈피색별불숲돌잔컵신죄벌꿀소닭쥐양용섬역원절성탑끝겉줄칸답빛짐땀털솜실뿔풀잎뿌벽방창짝편쪽');
  const IRR = { 대가: '대가', 그를: '그', 그는: '그', 이를: '이', 자기는: '자기', 자기를: '자기', 자기가: '자기', 여기는: '여기', 잠을: '잠', 그저께: '그저께', 엊그저께: '엊그저께', 얼마나: '얼마나', 따로따로: '따로따로', 그동안: '그동안', 자기소개를: '자기소개', 내가: '나', 네가: '너', 제가: '저', 누가: '누구', 이게: '이것', 그게: '그것', 저게: '저것', 이건: '이것', 그건: '그것', 저건: '저것', 이걸: '이것', 그걸: '그것', 저걸: '저것', 게: '것', 걸: '것', 건: '것', 거: '것', 거예요: '것', 거에요: '것', 겁니다: '것', 거야: '것', 뭐: '무엇', 뭘: '무엇', 뭐가: '무엇', 내: '나', 제: '저', 네: '네', 우리는: '우리', 전: '저', 난: '나', 넌: '너', 날: '날', 여기서: '여기', 거기서: '거기', 저기서: '저기', 어디서: '어디', 전혀: '전혀', 하지만: '하지만', 그래서: '그래서', 그러면: '그러면', 그런데: '그런데', 그리고: '그리고', 그러니까: '그러니까', 그렇지만: '그렇지만', 그래도: '그래도', 가게: '가게', 어떤: '어떤', 어떻게: '어떻게', 이런: '이런', 그런: '그런', 저런: '저런', 왜냐하면: '왜냐하면', 혹시: '혹시', 정말로: '정말', 진짜로: '진짜' };
  const LIGHT = ['하다', '되다', '시키다', '당하다', '받다', '스럽다', '롭다'];
  const AUX = new Set('주다 보다 지다 버리다 놓다 두다 내다 가다 오다 드리다 있다 하다 대다 나다 먹다 보이다 두다'.split(' '));
  // động/tính từ hay gặp chưa có trong danh sách TOPIK (viết phần gốc)
  const MORE = '말씀드리 죽 죽이 알리 가깝 가꾸 가두 가라앉 가렵 가로막 가리 가리키 가볍 가엾 가져가 가져오 가지 간지럽 갈 갈라지 갈아입 갈아타 감 감기 감추 갑작스럽 값싸 갖 갖추 거두 거칠 걱정스럽 건너 건너가 건너오 건드리 건지 걷 걸 걸리 걸치 걸어가 걸어오 게으르 견디 겪 고르 고맙 고소하 고집스럽 고치 곧 곱 괜찮 괴롭 괴롭히 구르 구부리 굳 굳어지 굵 굶 굽 굽히 귀엽 귀찮 그렇 그리 그립 그만두 그치 긁 긋 기 기르 기대 기울 기울이 길 길어지 깊 까다롭 까맣 깎 깔 깔리 깨 깨끗하 깨닫 깨뜨리 깨물 깨어나 깨우 깨지 꺼내 꺼지 꺾 껴안 꼬집 꼽 꽂 꾸 꾸미 꾸짖 꿇 꿈꾸 끄 끄덕이 끊 끊기 끊어지 끌 끌리 끌어당기 끓 끓이 끝나 끝내 끼 끼어들 끼우 나 나가 나누 나뉘 나르 나무라 나빠지 나쁘 나서 나아가 나아지 나오 나타나 나타내 낚 난처하 날 날리 날씬하 날아가 날아오 날카롭 낡 남 남기 낫 낮 낮추 낯설 낳 내 내놓 내려가 내려놓 내려다보 내려오 내리 내밀 내버리 내보내 내쉬 널 넓 넓히 넘 넘기 넘어가 넘어지 넘치 넣 노랗 노려보 녹 녹이 놀 놀라 놀랍 놀리 놓 놓이 놓치 높 높아지 누렇 누르 눈감 눈뜨 눕 눕히 느끼 느끼하 느리 늘 늘리 늘어나 늘어놓 늙 늦 늦추 늦어지 다가가 다가오 다녀가 다녀오 다니 다루 다르 다물 다스리 다지 다치 다투 닦 닦이 단단하 닫 닫히 달 달라지 달래 달려가 달려오 달려들 달리 달아나 닮 담 담그 담기 답답하 당기 당황하 닿 대 대답하 대신하 더럽 더럽히 더하 더해지 던지 덜 덥 덥히 덧붙이 덮 덮이 데 데려가 데려오 데리 데우 데치 도망가 도와주 돌 돌려주 돌리 돌보 돌아가 돌아다니 돌아보 돌아서 돌아오 돋 돕 되돌리 되돌아가 두 두껍 두드리 두렵 두르 둘러보 둘러싸 둥글 뒤지 뒤집 뒤처지 뒤떨어지 드러나 드러내 드리 드물 듣 들 들려오 들려주 들르 들리 들어가 들어서 들어오 들어올리 들여다보 들이마시 들키 디디 따 따갑 따뜻하 따라가 따라오 따라잡 따라하 따르 따지 때리 때우 떠나 떠나가 떠들 떠오르 떠올리 떨 떨리 떨어뜨리 떨어지 떼 떼어내 떳떳하 똑같 똑똑하 뚫 뚱뚱하 뛰 뛰어가 뛰어나 뛰어나가 뛰어내리 뛰어놀 뛰어들 뛰어오르 뜨 뜨겁 뜯 뜻하 띄 띄우 띠 마르 마땅하 마련하 마주치 마치 막 막히 만만하 만지 말 말리 맑 맛보 맛없 맛있 망가뜨리 망가지 망설이 망치 망하 맞 맞서 맞이하 맞추 맡 맡기 매 매달 매달리 매콤하 맵 머금 머무르 머물 먹이 멀 멀어지 멈추 멋있 멋지 메 메우 멍하 모으 모이 모시 모자라 몰 몰려들 몰아내 못나 못되 못생기 무겁 무너지 무덥 무르 무르익 무섭 무찌르 묵 묶 묶이 문지르 묻 묻히 물 물들 물려받 물러나 물려주 물리 물어보 묽 미끄러지 미끄럽 미루 미치 믿 밀 밀리 밀려오 밉 바꾸 바뀌 바라 바라보 바라다보 바래 바로잡 바르 바치 박 박히 반갑 반기 반짝이 받아들이 받치 밝 밝히 밝아지 밟 밟히 밤새 밤새우 배 배고프 배부르 배웅하 뱉 버티 벌 벌리 벌어지 벌이 벗기 벗어나 베 베풀 벼르 변하 보내 보살피 보이 보채 볶 뵈 뵙 부끄럽 부드럽 부딪치 부딪히 부럽 부르 부러워하 부러지 부리 부서지 부수 부시 부유하 부족하 부추기 부치 부풀 북돋우 분명하 불 불리 불어나 불쌍하 불타 붉 붐비 붓 붙 붙들 붙이 붙잡 붙잡히 비 비기 비비 비뚤어지 비싸 비우 비웃 비추 비치 비키 비틀 빌 빌려주 빌리 빗 빗나가 빛나 빠뜨리 빠르 빠져나가 빠지 빨 빨갛 빨라지 빻 빼 빼앗 빼앗기 빼놓 뺏 뺏기 뻔뻔하 뻗 뽑 뽑히 뿌리 뿌리치 뿜 사귀 사라지 사랑스럽 사로잡 살리 살아가 살아나 살아남 살아오 살찌 살펴보 살피 삶 삼 삼가 삼키 상하 새 새기 새롭 새우 생각나 생겨나 생기 서 서두르 서럽 서운하 서투르 서툴 섞 섞이 설레 섬기 성가시 섭섭하 세 세우 소중하 속 속삭이 속상하 속이 손꼽 솟 솟아오르 솔직하 수줍 쉬 쉽 스미 스치 슬프 시 시끄럽 시달리 시들 시원하 시키 식 식히 신기하 신나 신나하 싣 실리 싫 싫어하 심 심심하 심하 싱겁 싱싱하 싸 싸우 싸이 쌀쌀하 쌓 쌓이 썩 썩이 썰 쏘 쏟 쏟아지 쐬 쑤시 쑥스럽 쓰다듬 쓰러뜨리 쓰러지 쓰이 쓸 쓸데없 쓸쓸하 씌우 씹 씻 씻기 아까워하 아깝 아끼 아니꼽 아름답 아물 아쉽 아파하 아프 악하 안 안기 안되 안타깝 앉히 앓 앞두 앞서 앞서가 앞당기 앞지르 애쓰 약하 얇 얄밉 얕 얕보 어둡 어리 어리석 어렵 어른스럽 어색하 어울리 어기 어떻 어지럽 얹 얻 얻어먹 얼 얼리 얽히 엄하 없애 없어지 엎드리 엎 여기 여리 여쭈 여쭙 연하 열리 엷 엿보 엿듣 영리하 옅 예민하 오르 오르내리 오래되 옮 옮기 올라가 올라오 올라타 올려놓 올려다보 올리 올바르 옳 외롭 외우 외치 요란하 용감하 우러나 우기 우습 우울하 우울해하 울리 울부짖 움직이 움츠리 웃기 웅크리 원하 위하 위태롭 유치하 은은하 의하 이기 이겨내 이끌 이러 이렇 이르 이루 이루어지 이뤄지 이어지 익 익숙하 익숙해지 익히 인하 일깨우 일어나 일어서 일으키 일컫 읽히 잃 잃어버리 입히 잇 잊 잊어버리 잊혀지 자라 자라나 자랑스럽 자르 자빠지 잔잔하 잘나 잘되 잘라내 잘리 잘못되 잘못하 잘생기 잘하 잠그 잠기 잠들 잡수 잡히 저렇 저물 저지르 적 적시 적히 절이 젊 젊어지 접 접히 정답 정하 젖 젖히 조르 조용하 조이 졸 졸리 좁 좁히 종알거리 좋아지 좋아하 죄송하 주고받 주무르 주어지 주저앉 줄 줄어들 줄이 줍 중얼거리 쥐 즐겁 즐기 지겹 지나 지나가 지나치 지내 지니 지루하 지르 지우 지워지 지저분하 지치 지켜보 지키 진하 질리 질기 집 집어넣 집어들 집어먹 짓 짓밟 짖 짙 짜 짜증나 짜증스럽 째 쪼개 쪼그리 쫓 쫓기 쫓아가 쫓아내 쭈그리 찌 찌그러지 찌르 찌푸리 찍 찍히 찢 찢기 찢어지 차 차갑 차리 차지하 착하 참 참견하 찾아가 찾아내 찾아보 찾아오 채우 챙기 처지 쳐다보 촌스럽 추리 추스르 춤추 충분하 취하 치 치르 치우 치솟 치이 친하 친해지 켜지 키우 커지 타오르 타이르 탐나 태어나 태우 태연하 터 터뜨리 터지 털 털어놓 통하 튀 튀기 튀어나오 튼튼하 틀 틀리 틀림없 틀어막 파 파랗 파묻 파묻히 팔리 팽팽하 펴 펴내 편찮 펼치 펼쳐지 포근하 폭넓 푸 푸르 푸짐하 풀 풀리 풀려나 풀어지 품 풍기 피 피어나 피우 피하 피곤하 하찮 하얗 한가하 한가롭 할퀴 핥 합치 해결되 해내 해롭 행하 향하 향기롭 해치 해치우 허물어지 헐 헐뜯 헤매 헤아리 헤어지 헤엄치 헷갈리 화나 화내 화려하 환하 활발하 후회스럽 훌륭하 훑 훑어보 훔치 휘날리 휘두르 휘젓 휩쓸 흐르 흐려지 흐리 흐뭇하 흔들 흔들리 흔하 흘러가 흘러내리 흘러나오 흘리 흥겹 흩날리 흩어지 희 희미하 힘내 힘들어하 힘쓰 힘차 만나 자 가 오 하 보 사 되 타 모르 붇 쓰 더불 아니 이 있 없 좋 크 작 많 짧 덜하 그러하 이러하 어떠하 걸어다니 갈라서 다하 뒤따르 뒤쫓 뒤섞 뒤섞이 불편하 편하 편리하 친절하 특별하 궁금하 답하 급하 강하 귀하 행복하 불행하 중요하 필요하 복잡하 간단하 건강하 유명하 비슷하 다양하 안전하 위험하 심각하 완벽하 정확하 확실하 당연하 자연스럽 부자연스럽 만족스럽 고급스럽 여성스럽'.split(' ');
  let K = null, P = null, size = -1;
  function load() {
    const n = typeof ST !== 'undefined' && ST ? Object.keys(ST.words).length : 0;
    if (K && size === n) return; size = n;
    const mine = allWords().map(w => w.word.trim()).filter(w => /^[가-힣]+$/.test(w)), lex = self.TOPIK_LEX || {};
    K = new Map(); for (const w of MORE) K.set(w + '다', 4); for (const w of KoLemma.EXTRA) K.set(w, 1); for (const w in lex) K.set(w, lex[w]); for (const w of mine) K.set(w, 0.5);
    K.delete('하고'); for (const w of ['듣다', '걷다', '살다', '묻다']) K.set(w, 0.4);   // trùng dạng (들어요, 사는…): chọn từ hay gặp hơn
    P = new Map();   // chữ đầu → các động/tính từ, để dò nhanh. c: gốc giữ nguyên, l: rụng ㄹ, i: gốc đổi trước nguyên âm, a: dạng 아/어
    const put = (v, w, k) => { const c = v[0]; if (!P.has(c)) P.set(c, []); P.get(c).push([v, w, k]); };
    for (const w of new Set([...K.keys(), ...LIGHT, ...AUX])) {
      if (w.length < 2 || !w.endsWith('다') || !/^[가-힣]+$/.test(w)) continue;
      const s = w.slice(0, -1).normalize('NFD'), cut = s.slice(0, -1), t = KoConj.type(w); let A = '';
      try { A = KoConj.aeo(w).normalize('NFD'); } catch (e) { }
      put(s, w, 'c'); if (A && w !== '이다') put(A, w, 'a');
      if (t === 'l') put(cut, w, 'l'); else if (t === 'b') put(cut + '\u110B\u116E', w, 'i'); else if (t === 'd') put(cut + '\u11AF', w, 'i'); else if (t === 's' || t === 'h') put(cut, w, 'i');
      if (w.endsWith('하다')) put(s + '\u110B\u1167', w, 'a');
    }
  }
  // động/tính từ: trả về nguyên mẫu dài nhất mà phần đuôi còn lại hợp lệ
  function pred(tok, deep = 0) {
    load(); if (tok.length > 1 && tok.endsWith('다') && K.has(tok)) return { w: tok, len: 99 };
    const n = tok.normalize('NFD'), hit = [];
    for (const [v, w, k] of P.get(n[0]) || []) {
      if (!n.startsWith(v)) continue; const rest = n.slice(v.length);
      if (/^[\u1161-\u1175]/.test(rest)) continue;
      const add = () => hit.push({ w, len: v.length, lv: K.get(w) || 9, base: k === 'c' ? 1 : 0 }), shut = /[\u11A8-\u11FF]$/.test(v);
      if (k === 'a') {
        if (reA.test(rest)) add();
        else if (!deep && rest.length > 1 && /^[\u1100-\u1112]/.test(rest)) { const r = pred(rest.normalize('NFC'), 1); if (r && AUX.has(r.w)) add(); }
      } else if (k === 'l' ? /^(\u1102|\u1109[\u1175\u1166\u1167]|[\u11AB\u11AF\u11B8])/.test(rest) && reS.test(rest) : k === 'i' ? /^(\u110B\u1173|\u1102|\u1105|\u1106|\u1109[\u1175\u1166\u1167]|[\u11AB\u11AF\u11B8\u11B7])/.test(rest) && reS.test(rest) : (reS.test(rest) && !(shut && /^[\u11A8-\u11FF]/.test(rest)) && !(/^\u110B\u1173/.test(rest) && (!shut || v.endsWith('\u11AF')))) || reO.test(rest)) add();
    }
    return hit.sort((x, y) => y.len - x.len || x.lv - y.lv || (y.base - x.base))[0] || null;
  }
  function noun(tok) {
    load(); if (K.has(tok) && !tok.endsWith('다')) return { w: tok, p: '' };
    let un = null;
    for (const p of PART) if (tok.length > p.length && tok.endsWith(p)) {
      const b = tok.slice(0, -p.length); if (!batchimOk(b, p) || (p === '가' && b.length > 1 && b.endsWith('다') && !/^(바다|소다|판다|수다|사이다)$/.test(b))) continue;
      if (K.has(b) || N1.has(b)) return { w: b, p };
      if (!un && (b.length > 1 || (/^[을를이가]$/.test(p) && !/^(많|같|깊|높|굳|길|일찍)$/.test(b)))) un = { w: b, p, un: 1 };
    }
    for (let i = tok.length - 1; i > 0; i--) { const b = tok.slice(0, i), r = tok.slice(i); if ((K.has(b) || N1.has(b)) && !b.endsWith('다') && (COP.test(r) || COPC.test(r)) && (coda(b) ? /^[이인일입임]/.test(r) : true)) return { w: b, p: r, cop: 1 }; }
    const c = tok.match(/^([가-힣]{2,}?)(입니다|입니까|이에요|예요|이세요|이었.*|였.*|인데요?|인가요?|이라고|이라는|이라서|이라도|이라면)$/); if (c) return { w: c[1], p: c[2], cop: 1, un: 1 };
    return un;
  }
  const coda = b => (b.charCodeAt(b.length - 1) - 0xAC00) % 28;
  function batchimOk(b, p) {
    const c = coda(b);
    if (/^(은|을|이|과|이나|이랑|이라도|이란|이든지?|은커녕)$/.test(p)) return !!c;
    if (/^(는|를|가|와|나|랑|라도|란|든지?|는커녕|와는|와도|와의)$/.test(p)) return !c;
    if (/^으로/.test(p)) return !!c && c !== 8; if (/^로/.test(p)) return !c || c === 8;
    return true;
  }
  const words = s => new Set(s.split(' '));
  const NOUN2 = words('아무나 별로 기운 사자 남자 감자 피자 효자 반지 나라 바람 기름 사과 구름 빨래 모임 피해 새해 진지 도시 민지 기대 지하 놀이 단지 빨대 살림 싸움 웃음 종이 책임 크기 타자 파도 편지 피곤 화가 휴가 수고 자랑 여기 오랜만 자기소개'), NOUN1 = words('밤 발 산 돌 불 문 글 신 줄 돈 섬 절 김 운 선 점 질 품 총 판 짐 잠 말 해 살 풀 벽 반 열 칼 감'), BARE = words('만 전 밤 발 돈 김 점 짐 운 문 글 불 줄 돌 잠 반 한 세 열 잔 잘 덜 늘 참 곧 왜'), SKIP = words('해도 해는 해야 해서 감은 감을 감도');
  // → { base, kind: 'v' động/tính từ · 'n' danh từ… · '' không rõ, tail: trợ từ }
  // next: từ đứng sau (nếu có), để phân biệt 해도 돼요 (하다) với 해도 떴어요 (해 = mặt trời)
  function parse(tok, next) {
    const t = String(tok || '').replace(/[^가-힣]/g, ''); if (!t) return { base: '', kind: '' };
    if (/(해|기대)도$/.test(t)) {
      const nx = String(next || '').replace(/[^가-힣]/g, ''), v = pred(t);
      if (v && (/^(되|돼|됩|된|됐|될|괜찮|좋)/.test(nx) || t === '해도' && nx && !/^(뜨|뜬|떴|지[고는면]|졌|져|진|길|짧|높|밝|없|나[오왔]|달|별)/.test(nx))) return { base: v.w, kind: 'v' };
    }
    const hm = t.match(/^(계|드|주무|잡수)(?=[시셔셨세십신실심])/); if (hm && !/^드세(다|고|지)/.test(t)) return { base: hm[1] + '시다', kind: 'v' };
    if (IRR[t]) return { base: IRR[t], kind: 'n', tail: '' };
    if (/^갈래(요)?$/.test(t)) return { base: '가다', kind: 'v' };
    if (/^대(한|해|해서|해서는|해선|하여|한테서의)$/.test(t)) return { base: '대하다', kind: 'v' };
    if (/^(그|이|저)때/.test(t)) return { base: t.slice(0, 2), kind: 'n', tail: t.slice(2) };
    if (NOUN2.has(t) || BARE.has(t)) return { base: t, kind: 'n', tail: '' };
    if (!SKIP.has(t)) for (const p of PART) { if (p === '하고' || t.length <= p.length || !t.endsWith(p)) continue; const b = t.slice(0, -p.length); if ((NOUN2.has(b) || NOUN1.has(b)) && batchimOk(b, p)) return { base: b, kind: 'n', tail: p }; }
    const hw = t.match(/^(어|그|이|저)(때|땠|래|랬)(?=$|요|어|는|던|서|지|다|습)/); if (hw && t !== '그래서') return { base: (hw[1] === '어' ? '어떻' : hw[1] + '렇') + '다', kind: 'v' };
    if (/^아(니에요|닙니다|니야|닌데요?|니라)$/.test(t)) return { base: '아니다', kind: 'v' };
    load(); if (K.has(t) && (t.length > 1 || N1.has(t) || !pred(t))) return { base: t, kind: t.length > 1 && t.endsWith('다') ? 'v' : 'n', tail: '' };
    const n = noun(t), v = pred(t);
    if (n && !n.un && !n.cop) {
      if (!v) return { base: n.w, kind: 'n', tail: n.p };
      if (n.w.length > 1 || N1.has(n.w)) { if (!(v.len > n.w.normalize('NFD').length + 1)) return { base: n.w, kind: 'n', tail: n.p }; }
    }
    // danh từ + 하다/되다…: 공부했어요 → 공부하다
    for (let i = t.length - 1; i > 0; i--) { const b = t.slice(0, i); if (!(K.has(b) && b.length > 1) && !(b.length > 1 && !v)) continue;
      const r = pred(t.slice(i), 1); if (r && LIGHT.includes(r.w) && !(v && v.len > b.normalize('NFD').length)) return { base: b + r.w, kind: 'v' }; }
    if (v) return { base: v.w, kind: 'v' };
    if (n) return { base: n.w, kind: 'n', tail: n.p, cop: n.cop };
    // động từ lạ: bỏ đuôi câu chắc chắn
    const m = t.match(/^([가-힣]+?)(았|었|였)?(습니다|습니까|어요|아요|지만|는데요?|으면서?|네요|거든요|잖아요|더라고요)$/);
    if (m && m[1]) return { base: m[1] + '다', kind: 'v' };
    return { base: t, kind: '' };
  }
  return { parse, pred, base: (t, next) => parse(t, next).base || t, jamo, reset() { K = null; } };
})();

/* ===== Nhận diện ngữ pháp trong câu (Hàn, Nhật) =====
   Danh mục ở gramdata.js. So trên chữ Hangul tách rời (NFD) để bắt được đuôi dính vào gốc từ (갈 거예요, 해서…). */
const GramFind = (() => {
  const JAG = LANG === 'ja', ON = LANG === 'ko' || JAG;
  const V = '[\u1161\u1162\u1165\u1166\u1167\u116a\u116b\u116f\u1170]', PV = '[\u1161\u1162\u1165\u1167\u116a\u116b\u116f]';
  const CODA = { 'ㄴ': '\u11ab', 'ㄹ': '\u11af', 'ㅁ': '\u11b7', 'ㅂ': '\u11b8', 'ㅆ': '\u11bb' };
  const src = p => p.replace(/\{N\}/g, '(?:는|은|ㄴ)').replace(/\{M\}/g, '(?:은|ㄴ)').replace(/\{L\}/g, '(?:을|ㄹ)').replace(/\{A\}/g, V).replace(/\{P\}/g, PV + 'ㅆ')
    .replace(/[ㄴㄹㅁㅂㅆ]/g, c => CODA[c]).normalize('NFD');
  const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
  const norm = t => String(t).replace(/[\s()\-–·+~〜～・、。]/g, '');
  const NOTGIDA = /^(가지|던지|만지|빠지|떨어지|헤어지|사라지|넘어지|쓰러지|따지|꺼지|터지|번지|퍼지|다지|쏟아지|뒤지|건지|무너지|깨지|이어지|벌어지|펼쳐지)다$/;
  let CAT = null, mineKey = '', mineCat = [];
  function load() {
    if (CAT) return CAT; CAT = [];
    const rx = p => JAG ? p : src(p);
    for (const l of (JAG ? GF_JA_LIB : GF_KO_LIB).trim().split('\n')) { const c = l.split('‖'); const [id, ty, p] = JAG ? [c[0], 'x', c[1]] : c; CAT.push({ id, ty, re: new RegExp(rx(p), 'g'), basic: 'epcj'.includes(ty) }); }
    for (const l of (JAG ? GF_JA_NEW : GF_KO_NEW).trim().split('\n')) {
      const c = l.split('‖'); if (JAG) c.splice(2, 0, 'x'); const [title, lv, ty, p, tre, mean, form, explain, ...ex] = c;
      CAT.push({ id: 'gf' + hash(title), ty, re: new RegExp(rx(p), 'g'), tre: new RegExp(tre), basic: false, g: { lv: JAG ? 6 - lv : +lv, title, mean, form, explain, ex: ex.map(x => { const i = x.indexOf(' = '); return { ko: x.slice(0, i).trim(), vi: x.slice(i + 3).trim() }; }) } });
    }
    CAT.forEach(e => { e.gap = /\[\^。|\\S\+/.test(e.re.source); e.mod = !JAG && /^\(\?:(는|은|을|ㄴ)/.test(e.re.source.normalize('NFC')); e.aeo = !JAG && e.re.source.startsWith(src('(어|아|{A})')); if (e.id === 'gl1-8') e.basic = true; });
    return CAT;
  }
  const mine = () => Object.values(ST.grammar || {}).filter(g => !g.del);
  // Ngữ pháp trong trang Ngữ pháp ứng với một mục của danh mục (null: chưa có)
  function owned(e) {
    if (!e.g) return gramById(e.id) || null;
    const own = (ST.grammar || {})[e.id]; if (own && !own.del) return own;
    return mine().find(g => e.tre.test(norm(g.title))) || null;
  }
  // Ngữ pháp chị tự thêm mà danh mục chưa có: lấy mẫu tìm từ chính tên ngữ pháp
  function titleRe(title) {
    for (let t of String(title).split(/\s[·|]\s|\s*[,;]\s*/)) {
      if (JAG) { const m = t.replace(/\(.*?\)|（.*?）/g, '').match(/[\u3040-\u30ff\u3400-\u9fff]{3,}/); if (m) return new RegExp(m[0].replace(/(です|ます|だ)$/, ''), 'g'); continue; }
      t = t.split('/').pop().replace(/\([^)]*\)/g, '').replace(/[A-Za-z]/g, '').replace(/^[\s\-–ㄴㄹㅁㅂ은는을]+/, '').replace(/다$/, '').trim();
      if (/^[가-힣 ]+$/.test(t) && t.replace(/ /g, '').length >= 2) return new RegExp(t.normalize('NFD').replace(/ /g, ' ?'), 'g');
    }
    return null;
  }
  // Mẫu lấy từ tên bắt đầu sau -(으)ㄴ, -는, -(으)ㄹ: phần đứng trước là từ liền kề
  const PREV = /(ㄴ|ㄹ|은|는|을)\s+[가-힣]/;
  function extra() {
    const L = mine().filter(g => !/^gf/.test(g.id)); const k = L.length + '|' + L.reduce((a, g) => Math.max(a, g.u || 0), 0);
    if (k === mineKey) return mineCat; mineKey = k; mineCat = [];
    for (const g of L) { const n = norm(g.title); if (load().some(e => e.g && e.tre.test(n))) continue; const re = titleRe(g.title); if (re) mineCat.push({ id: g.id, ty: 'x', re, own: true, prev: PREV.test(g.title) }); }
    return mineCat;
  }
  // Câu → [{e, a, b}] với a, b là vị trí trong câu gốc (đã nới ra trọn từ ở tiếng Hàn)
  function find(text) {
    if (!ON) return [];
    load(); const T = String(text).normalize('NFC'); let N = T, map = null;
    const toks = [];
    if (!JAG) { N = ''; map = []; for (let i = 0; i < T.length; i++) { const d = T[i].normalize('NFD'); for (let k = 0; k < d.length; k++) map.push(i); N += d; } map.push(T.length);
      for (const m of T.matchAll(/\S+/g)) { let a = m.index, b = a + m[0].length; while (a < b && !/[가-힣A-Za-z0-9]/.test(T[a])) a++; while (b > a && !/[가-힣A-Za-z0-9]/.test(T[b - 1])) b--; if (b > a) toks.push({ a, b }); } }
    const at = i => toks.find(t => i >= t.a && i < t.b), P = t => { if (t.p) return t.p; const n = toks[toks.indexOf(t) + 1]; return t.p = KoBase.parse(T.slice(t.a, t.b), n && !/[.,!?。]/.test(T.slice(t.b, n.a)) ? T.slice(n.a, n.b) : ''); };
    let out = [];
    for (const e of [...CAT, ...extra()]) {
      e.re.lastIndex = 0;
      for (const m of N.matchAll(e.re)) {
        if (!m[0].trim()) continue;
        if (JAG) { out.push({ e, a: m.index, b: m.index + m[0].length, len: m[0].length }); continue; }
        const lead = m[0].length - m[0].trimStart().length;
        const s = map[m.index + lead], f = map[m.index + m[0].trimEnd().length - 1] + 1; const t1 = at(s), t2 = at(f - 1); if (!t1 || !t2) continue;
        const p = P(t1), w1 = T.slice(t1.a, t1.b), end = map[m.index + m[0].length] === t2.b && (m.index + m[0].length >= N.length || map[m.index + m[0].length - 1] !== map[m.index + m[0].length]);
        if (e.ty === 'v' && p.kind === 'n' && !p.cop && (!e.mod || !KoBase.pred(w1))) continue;
        if (t1 !== t2 && (/지만$/.test(w1) || e.aeo && /[데네게세에래대]$/.test(w1) || /^(그리고|그런데|그러나|여러|서로|개|를)$/.test(w1))) continue;
        if (e.g && /\(danh từ hóa\)/.test(e.g.title) && w1.length < 3) continue;
        if ('ep'.includes(e.ty) && !(end && t1 === t2)) continue;
        if (e.ty === 'e' && !(p.kind === 'v' || p.cop)) continue;
        if (e.ty === 'e' && T.slice(t1.a, t1.b) === p.base) continue;
        if (e.ty === 'p' && !(p.kind === 'n' && !p.cop && p.tail && p.tail.normalize('NFD') === m[0])) continue;
        if (e.ty === 'c' && !(end && p.kind !== 'v' && (p.cop || p.tail && p.tail.normalize('NFD') === m[0]))) continue;
        if (e.ty === 'n' && p.kind === 'v') continue;
        if (e.ty === 'j' && !(p.kind === 'v' && (/지다$/.test(p.base) ? !NOTGIDA.test(p.base) : /해[졌져지진질집]/.test(T.slice(t1.a, t1.b))))) continue;
        const pv = e.prev && toks[toks.indexOf(t1) - 1];
        out.push({ e, a: pv ? pv.a : t1.a, b: t2.b, s: m.index + lead, f: m.index + m[0].length, len: m[0].length });
      }
    }
    // Mẫu nằm gọn trong mẫu dài hơn thì bỏ; cùng một ngữ pháp chỉ giữ một lần ở mỗi chỗ
    const S = x => JAG ? [x.a, x.b] : [x.s, x.f];
    out = out.filter((x, i) => !out.some((y, j) => { if (i === j || (y.e.own && !x.e.own)) return false; if (y.e.gap) return false; const [a, b] = S(x), [c, d] = S(y); return c <= a && d >= b && (d - c > b - a || (x.e.own && !y.e.own) || (d - c === b - a && j < i && x.e.id === y.e.id)); }));
    const ids = new Set();
    return out.sort((x, y) => x.a - y.a || y.len - x.len).filter(x => { const k = x.e.id + '@' + x.a; if (ids.has(k)) return false; ids.add(k); return true; });
  }

  /* ---------- Phần ngữ pháp trong khung tra từ ---------- */
  // Câu chứa từ đang chạm và vị trí của từ đó
  function around(el) {
    const box = el.closest('.rsent,[data-lk]') || el.parentElement; let t = '', a = -1, b = -1;
    (function walk(n) {
      if (n === el) a = t.length;
      if (n.nodeType === 3) t += n.data;
      else if (n.nodeType === 1 && !/^(RT|RP|BUTTON|INPUT|TEXTAREA)$/.test(n.tagName) && !n.matches('.roline,.rtr,.v,.hid')) n.childNodes.forEach(walk);
      if (n === el) b = t.length;
    })(box);
    let s = 0, e = t.length;
    for (const m of t.matchAll(/[.!?。！？]+["”’」』)]*(?=\s|$)|[。！？]+|\n+/g)) { const x = m.index + m[0].length; if (x <= a) s = x; else if (x >= b) { e = x; break; } }
    const q = t.slice(s, e), l = q.length - q.trimStart().length;
    return { text: q.trim(), a: a - s - l, b: b - s - l, whole: s === 0 && !t.slice(e).trim() };
  }
  let cur = null;
  const info = h => { const o = owned(h.e); return o || h.e.g; };
  const inBook = h => !!owned(h.e);
  const added = h => { const o = owned(h.e); return !!o && o.by === 'find'; };
  function row(h, k) {
    const g = info(h); if (!g) return '';
    const ko = JAG ? 'jaw' : 'ko';
    const exh = (g.ex || []).slice(0, 2).map(e => `<div class="gf-ex"><div class="${ko}">${esc(e.ko).replace(/\[(.+?)\]/g, '<mark>$1</mark>')}</div>${e.vi ? `<div class="muted">${esc(e.vi)}</div>` : ''}</div>`).join('');
    const act = added(h) ? `<button class="btn sm block" onclick="GramFind.drop(${k})">✕ Bỏ khỏi Ngữ pháp</button>` : inBook(h) ? '' : `<button class="btn sm primary block" onclick="GramFind.add(${k})">＋ Thêm vào Ngữ pháp</button>`;
    return `<div class="gf-r${cur.open === k ? ' on' : ''}"><button class="gf-t" onclick="GramFind.toggle(${k})"><span class="grow"><b class="${ko}">${esc(g.title)}</b><small>${esc(g.mean)}</small></span>${inBook(h) ? '<i title="Có trong Ngữ pháp">✓</i>' + GStar.html(owned(h.e).id) : ''}<em>${cur.open === k ? '⌃' : '⌄'}</em></button>
      ${cur.open === k ? `<div class="gf-d">${g.form ? `<div class="gf-f">${esc(g.form)}</div>` : ''}${g.explain ? `<div>${typeof GramRel !== 'undefined' ? GramRel.link(g.explain, g.id ? g : { id: h.e.id, title: g.title }) : esc(g.explain)}</div>` : ''}${exh}${act}${inBook(h) ? `<button class="btn sm ghost block" onclick="GramFind.go(${k})">Mở trong trang Ngữ pháp</button>` : ''}</div>` : ''}</div>`;
  }
  function html() {
    const near = [], far = [];
    cur.list.forEach((h, k) => { const hit = h.a < cur.b && h.b > cur.a; if (hit) near.push(k); else if (!h.e.basic && !far.concat(near).some(i => cur.list[i].e.id === h.e.id)) far.push(k); });
    const rest = far.filter(k => !near.some(i => cur.list[i].e.id === cur.list[k].e.id));
    if (!near.length && !rest.length) return '';
    return `<div class="gf-h">Ngữ pháp</div>${near.map(k => row(cur.list[k], k)).join('')}${rest.length ? (cur.all || !near.length && rest.length === 1 ? `<div class="gf-h2">Trong câu này</div>` + rest.map(k => row(cur.list[k], k)).join('') : `<button class="gf-more" onclick="GramFind.more()">＋${rest.length} ngữ pháp khác trong câu</button>`) : ''}`;
  }
  const paint = () => { const b = cur && cur.box; if (!b || !b.isConnected) return; b.innerHTML = html(); b.hidden = !b.innerHTML; cur.after && cur.after(); };
  return {
    find, owned, load, on: ON,
    // Đặt [ ] quanh ngữ pháp có tên title trong câu
    mark(title, s) {
      const n = norm(title); let h = null; const L = find(s);
      if (typeof GRAMMAR_LIB !== 'undefined') h = L.find(x => (x.e.g ? x.e.tre.test(n) : norm((gramById(x.e.id) || {}).title) === n));
      if (h) return s.slice(0, h.a) + '[' + s.slice(h.a, h.b) + ']' + s.slice(h.b);
      const re = titleRe(title); if (!re) return s;
      if (JAG) { const m = re.exec(s); return m ? s.slice(0, m.index) + '[' + m[0] + ']' + s.slice(m.index + m[0].length) : s; }
      const m = re.exec(s.normalize('NFD')); if (!m) return s;
      let a = s.normalize('NFD').slice(0, m.index).normalize('NFC').length, b = s.normalize('NFD').slice(0, m.index + m[0].length).normalize('NFC').length;
      const back = () => { while (a > 0 && /[가-힣]/.test(s[a - 1])) a--; }; back(); if (PREV.test(title) && s[a - 1] === ' ') { a--; back(); } while (b < s.length && /[가-힣]/.test(s[b])) b++;
      return s.slice(0, a) + '[' + s.slice(a, b) + ']' + s.slice(b);
    },
    // Gắn vào khung tra (pop) cho từ el; after: đặt lại vị trí khung
    attach(pop, el, sentVi, after) {
      if (!ON) return; try {
        const A = around(el); const list = find(A.text).filter(h => info(h)); if (!list.length) return;
        const box = document.createElement('div'); box.className = 'gfbox'; pop.appendChild(box);
        box.addEventListener('click', e => e.stopPropagation());
        cur = { ...A, list, box, after, vi: A.whole ? sentVi || '' : '', open: -1, all: false }; paint();
      } catch (e) { console.warn('ngữ pháp', e); }
    },
    toggle(k) { cur.open = cur.open === k ? -1 : k; paint(); },
    more() { cur.all = true; paint(); },
    go(k) { const o = owned(cur.list[k].e); if (o) go('gram/' + o.id); },
    async add(k) {
      const h = cur.list[k], c = cur; if (!h.e.g || inBook(h)) return; ST.grammar = ST.grammar || {};
      const s = c.text.slice(0, h.a) + '[' + c.text.slice(h.a, h.b) + ']' + c.text.slice(h.b);
      const g = ST.grammar[h.e.id] = touch({ id: h.e.id, idx: Object.keys(ST.grammar).length, by: 'find', ...h.e.g, ex: [{ ko: s, vi: c.vi }, ...h.e.g.ex.map(e => ({ ...e }))] });
      save(); toast('Đã thêm “' + g.title + '” vào Ngữ pháp'); paint();
      if (!c.vi) { const vi = await trVi(c.text).catch(() => ''); if (vi && !g.del) { g.ex[0].vi = vi; touch(g); save(); } }
    },
    drop(k) { const o = owned(cur.list[k].e); if (!o || o.by !== 'find') return; o.del = true; touch(o); save(); toast('Đã bỏ “' + o.title + '” khỏi Ngữ pháp'); paint(); }
  };
})();
