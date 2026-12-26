// Câu động lực mỗi ngày ở trang chủ (đổi theo ngày, chạm chữ để tra, lưu được cả câu). Tiếng Trung: zh/zh-quotes.js
const QUOTES = {
  ko: [
    ['천 리 길도 한 걸음부터', 'Đường nghìn dặm bắt đầu từ một bước chân'],
    ['시작이 반이다', 'Bắt đầu là đã xong một nửa'],
    ['티끌 모아 태산', 'Góp bụi thành núi lớn'],
    ['고생 끝에 낙이 온다', 'Hết khổ sẽ đến ngày vui'],
    ['뜻이 있는 곳에 길이 있다', 'Ở đâu có ý chí, ở đó có con đường'],
    ['실패는 성공의 어머니', 'Thất bại là mẹ thành công'],
    ['공든 탑이 무너지랴', 'Tháp xây bằng công sức thì sao đổ được'],
    ['열 번 찍어 안 넘어가는 나무 없다', 'Chặt mười nhát thì cây nào cũng đổ'],
    ['낙숫물이 댓돌을 뚫는다', 'Giọt nước mái hiên cũng xuyên thủng đá'],
    ['오늘 할 일을 내일로 미루지 마세요', 'Việc hôm nay đừng để đến ngày mai'],
    ['포기하지 않으면 실패가 아니에요', 'Chưa bỏ cuộc thì chưa phải thất bại'],
    ['천천히 가도 괜찮아요', 'Đi chậm cũng không sao'],
    ['어제보다 나은 오늘을 만들어요', 'Hãy làm cho hôm nay tốt hơn hôm qua'],
    ['꾸준함이 재능을 이겨요', 'Sự bền bỉ thắng được tài năng'],
    ['할 수 있다고 믿으면 할 수 있어요', 'Tin là làm được thì sẽ làm được'],
    ['작은 노력이 큰 변화를 만들어요', 'Cố gắng nhỏ tạo nên thay đổi lớn'],
    ['늦었다고 생각할 때가 가장 빠른 때예요', 'Lúc bạn nghĩ đã muộn chính là lúc sớm nhất'],
    ['꿈은 도망가지 않아요', 'Ước mơ không chạy trốn đâu'],
    ['힘든 시간도 지나가요', 'Thời gian khó khăn rồi cũng qua'],
    ['비 온 뒤에 땅이 굳어진다', 'Sau cơn mưa, đất càng rắn chắc'],
    ['호랑이 굴에 가야 호랑이를 잡는다', 'Phải vào hang cọp mới bắt được cọp'],
    ['가는 말이 고와야 오는 말이 곱다', 'Lời nói đi có đẹp thì lời đáp lại mới đẹp'],
    ['배움에는 끝이 없어요', 'Việc học không có điểm dừng'],
    ['실수해도 괜찮아요, 다시 하면 돼요', 'Sai cũng không sao, làm lại là được'],
    ['오늘도 잘하고 있어요', 'Hôm nay bạn vẫn đang làm tốt'],
    ['하루에 한 걸음씩', 'Mỗi ngày một bước'],
    ['노력은 배신하지 않아요', 'Nỗ lực không phản bội bạn'],
    ['자신을 믿으세요', 'Hãy tin vào chính mình'],
    ['웃으면 복이 와요', 'Cười lên thì phúc sẽ đến'],
    ['지금이 바로 시작할 때예요', 'Bây giờ chính là lúc bắt đầu'],
  ],
  ja: [
    ['七転び八起き', 'Ngã bảy lần, đứng dậy tám lần'],
    ['継続は力なり', 'Kiên trì chính là sức mạnh'],
    ['千里の道も一歩から', 'Đường nghìn dặm bắt đầu từ một bước chân'],
    ['塵も積もれば山となる', 'Góp bụi lâu ngày cũng thành núi'],
    ['石の上にも三年', 'Ngồi trên đá ba năm cũng ấm'],
    ['失敗は成功のもと', 'Thất bại là gốc của thành công'],
    ['為せば成る', 'Làm thì sẽ thành'],
    ['雨降って地固まる', 'Sau cơn mưa, đất càng rắn chắc'],
    ['好きこそ物の上手なれ', 'Có yêu thích thì mới giỏi được'],
    ['習うより慣れろ', 'Luyện cho quen còn hơn chỉ học'],
    ['急がば回れ', 'Muốn nhanh thì hãy đi đường vòng cho chắc'],
    ['案ずるより産むが易し', 'Làm thật còn dễ hơn ngồi lo'],
    ['思い立ったが吉日', 'Ngày nghĩ ra chính là ngày tốt để bắt đầu'],
    ['一期一会', 'Mỗi cuộc gặp chỉ có một lần'],
    ['雨垂れ石を穿つ', 'Giọt nước lâu ngày xuyên thủng đá'],
    ['笑う門には福来る', 'Nhà có tiếng cười thì phúc đến'],
    ['住めば都', 'Ở lâu rồi nơi đâu cũng thành quê'],
    ['猿も木から落ちる', 'Khỉ cũng có lúc ngã cây'],
    ['明日は明日の風が吹く', 'Ngày mai sẽ có gió của ngày mai'],
    ['今日できることは今日しよう', 'Việc làm được hôm nay thì làm ngay hôm nay'],
    ['少しずつ進めば大丈夫', 'Tiến từng chút một là ổn'],
    ['あきらめなければ、道は開ける', 'Không bỏ cuộc thì đường sẽ mở'],
    ['昨日の自分より一歩前へ', 'Tiến hơn mình của hôm qua một bước'],
    ['間違えてもいい、また挑戦しよう', 'Sai cũng được, thử lại nhé'],
    ['小さな努力が大きな力になる', 'Cố gắng nhỏ sẽ thành sức mạnh lớn'],
    ['ゆっくりでも止まらなければいい', 'Chậm cũng được, miễn là không dừng'],
    ['自分を信じよう', 'Hãy tin vào bản thân'],
    ['夢は逃げない', 'Ước mơ không chạy trốn'],
    ['毎日が新しい始まりです', 'Mỗi ngày là một khởi đầu mới'],
    ['今日もよく頑張りました', 'Hôm nay bạn đã cố gắng nhiều rồi'],
  ],
  en: [
    ['Practice makes perfect.', 'Có công mài sắt, có ngày nên kim'],
    ['Well begun is half done.', 'Khởi đầu tốt là xong một nửa'],
    ['Where there is a will, there is a way.', 'Có chí thì nên'],
    ['Actions speak louder than words.', 'Hành động hơn lời nói'],
    ['Rome was not built in a day.', 'Thành Rome không xây trong một ngày'],
    ['Every cloud has a silver lining.', 'Trong cái rủi có cái may'],
    ['No pain, no gain.', 'Không có gian khổ thì không có thành quả'],
    ['Better late than never.', 'Muộn còn hơn không'],
    ['Little by little, one travels far.', 'Đi từng chút một rồi cũng đến nơi xa'],
    ['Slow and steady wins the race.', 'Chậm mà chắc sẽ thắng'],
    ['The early bird catches the worm.', 'Ai dậy sớm sẽ được phần hơn'],
    ['Fortune favours the brave.', 'May mắn mỉm cười với người dám làm'],
    ['Knowledge is power.', 'Tri thức là sức mạnh'],
    ['Never put off until tomorrow what you can do today.', 'Việc hôm nay chớ để ngày mai'],
    ['A journey of a thousand miles begins with a single step.', 'Đường nghìn dặm bắt đầu từ một bước chân'],
    ['Mistakes are proof that you are trying.', 'Mắc lỗi chứng tỏ bạn đang cố gắng'],
    ['You do not have to be perfect to begin.', 'Không cần hoàn hảo mới được bắt đầu'],
    ['Small steps every day lead to big changes.', 'Bước nhỏ mỗi ngày tạo nên thay đổi lớn'],
    ['Believe in yourself and keep going.', 'Hãy tin mình và tiếp tục đi'],
    ['Today is a good day to learn something new.', 'Hôm nay là ngày đẹp để học điều mới'],
    ['Your only limit is the one you accept.', 'Giới hạn duy nhất là giới hạn bạn chấp nhận'],
    ['Progress matters more than perfection.', 'Tiến bộ quan trọng hơn hoàn hảo'],
    ['Hard times do not last forever.', 'Khó khăn không kéo dài mãi'],
    ['The best time to start is now.', 'Lúc tốt nhất để bắt đầu là bây giờ'],
    ['Be patient with yourself.', 'Hãy kiên nhẫn với chính mình'],
    ['What you do today shapes tomorrow.', 'Việc bạn làm hôm nay định hình ngày mai'],
    ['Fall down seven times, stand up eight.', 'Ngã bảy lần, đứng dậy tám lần'],
    ['Great things take time.', 'Việc lớn cần thời gian'],
    ['Keep learning, keep growing.', 'Học không ngừng, lớn không ngừng'],
    ['You are doing better than you think.', 'Bạn đang làm tốt hơn bạn nghĩ'],
  ],
};
function dayQuote() {
  const list = LANG === 'zh' ? ZH_QUOTES : QUOTES[LANG]; const d = new Date();
  return list[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % list.length];
}
function quoteLook(q) { return LANG === 'ko' ? exLookHtml(q) : LX.lookHtml(q); }
function dayQuoteHtml() {
  const [q, vi] = dayQuote();
  // tiếng Trung, Nhật: có từ điển rồi mới tách từ cho đúng
  const D = LANG === 'zh' ? ZH : LANG === 'ja' ? JA : null;
  if (D && !D.dict) D.loadDict().then(() => { const el = $('.th-quote[data-lk]'); if (el) el.innerHTML = quoteLook(el.dataset.lk); });
  return `<p class="th-quote look${q.length > (LANG === 'ja' ? 10 : 24) ? ' long' : ''}" data-lk="${esc(q)}" data-lv="${esc(vi)}">${quoteLook(q)}</p><p class="th-vi">${esc(vi)} <button class="th-save" onclick="saveDayQuote(this)">${quoteSaved(q) ? '✓ Đã lưu' : '＋ Lưu câu'}</button></p>`;
}
const quoteSaved = q => wordsOf(NEW_DECK).some(w => w.word === q);
function saveDayQuote(btn) {
  const [q, vi] = dayQuote(); const old = wordsOf(NEW_DECK).filter(w => w.word === q);
  if (old.length) { old.forEach(w => { w.del = true; touch(w); }); toast('Đã bỏ câu khỏi Từ vựng mới'); }
  else { const d = newDeck(); const w = makeWord(d.id, { word: q, vi, ex: [{ ko: q, vi }] }, wordsOf(d.id).length); ST.words[w.id] = w; touch(d); toast('Đã lưu câu vào Từ vựng mới'); }
  save(); if (btn) btn.textContent = quoteSaved(q) ? '✓ Đã lưu' : '＋ Lưu câu';
}
