/* Bài tập chia từ và điền từ cho từng ngữ pháp TOPIK 2 (Claude soạn).
   @id|dạng cần chia · c gốc=đáp án;… ('/' = đáp án khác) · f câu có [đáp án]|từ gốc|nghĩa */
'use strict';
const GRAM_EX = (() => {
  const out = {}; let g = null;
  for (const line of `
@gl2-1|N(이)라고 해요
c 민수=민수라고 해요;투안=투안이라고 해요;지우=지우라고 해요;유진=유진이라고 해요;김치=김치라고 해요;비빔밥=비빔밥이라고 해요
f 제 친구는 [하나라고 해요].|하나|Bạn tôi tên là Hana.
f 이 음식은 한국어로 [떡볶이라고 해요].|떡볶이|Món này tiếng Hàn gọi là tteokbokki.
f 저는 베트남에서 온 [란이라고 해요].|란|Tôi là Lan đến từ Việt Nam.
f 이 꽃은 [무궁화라고 해요].|무궁화|Hoa này gọi là mugunghwa.
f 우리 회사 사장님은 [박성민이라고 해요].|박성민|Giám đốc công ty chúng tôi tên là Park Seongmin.
@gl2-2|V-(으)려고
c 만나다=만나려고;먹다=먹으려고;살다=살려고;배우다=배우려고;읽다=읽으려고;듣다=들으려고
f 친구에게 [주려고] 선물을 샀어요.|주다|Tôi mua quà để tặng bạn.
f 아침을 [먹으려고] 일찍 일어났어요.|먹다|Tôi dậy sớm để ăn sáng.
f 살을 [빼려고] 운동을 해요.|빼다|Tôi tập thể dục để giảm cân.
f 한국 음식을 [만들려고] 요리를 배워요.|만들다|Tôi học nấu ăn để làm món Hàn.
f 책을 [빌리려고] 도서관에 갔어요.|빌리다|Tôi đến thư viện để mượn sách.
@gl2-3|V-거나
c 읽다=읽거나;자다=자거나;듣다=듣거나;만들다=만들거나;걷다=걷거나;쇼핑하다=쇼핑하거나
f 저녁에는 책을 [읽거나] 음악을 들어요.|읽다|Buổi tối tôi đọc sách hoặc nghe nhạc.
f 심심할 때 게임을 [하거나] 영화를 봐요.|하다|Lúc buồn chán tôi chơi game hoặc xem phim.
f 모르는 단어는 사전을 [찾거나] 선생님께 물어보세요.|찾다|Từ không biết thì tra từ điển hoặc hỏi thầy cô.
f 방학에는 여행을 [가거나] 아르바이트를 해요.|가다|Kỳ nghỉ tôi đi du lịch hoặc làm thêm.
f 피곤하면 [쉬거나] 잠을 자요.|쉬다|Mệt thì tôi nghỉ hoặc ngủ.
@gl2-4|N(이)나
c 커피=커피나;밥=밥이나;영화=영화나;주말=주말이나;버스=버스나;과일=과일이나
f 점심에는 [김밥이나] 라면을 먹어요.|김밥|Bữa trưa tôi ăn kimbap hoặc mì.
f 목이 마르면 [주스나] 물을 드세요.|주스|Khát thì hãy uống nước ép hoặc nước lọc.
f 시간이 있으면 [영화나] 봅시다.|영화|Nếu rảnh thì mình xem phim chẳng hạn.
f [토요일이나] 일요일에 만나요.|토요일|Gặp nhau vào thứ Bảy hoặc Chủ nhật nhé.
f 학교에 갈 때 [지하철이나] 버스를 타요.|지하철|Đi học tôi đi tàu điện ngầm hoặc xe buýt.
@gl2-5|V-는 것
c 읽다=읽는 것;보다=보는 것;만들다=만드는 것;듣다=듣는 것;먹다=먹는 것;운동하다=운동하는 것
f 제 취미는 음악을 [듣는 것이에요].|듣다|Sở thích của tôi là nghe nhạc.
f 저는 요리 [하는 것을] 좋아해요.|하다|Tôi thích nấu ăn.
f 아침에 일찍 [일어나는 것은] 힘들어요.|일어나다|Dậy sớm buổi sáng thật khó.
f 한국어를 [배우는 것이] 재미있어요.|배우다|Học tiếng Hàn rất thú vị.
f 담배를 [피우는 것은] 건강에 안 좋아요.|피우다|Hút thuốc không tốt cho sức khỏe.
@gl2-6|V-(으)ㄹ 줄 알아요 / 몰라요
c 운전하다=운전할 줄 알아요/운전할 줄 몰라요;읽다=읽을 줄 알아요/읽을 줄 몰라요;만들다=만들 줄 알아요/만들 줄 몰라요;치다=칠 줄 알아요/칠 줄 몰라요;타다=탈 줄 알아요/탈 줄 몰라요;굽다=구울 줄 알아요/구울 줄 몰라요
f 저는 피아노를 [칠 줄 알아요].|치다|Tôi biết chơi piano.
f 동생은 자전거를 [탈 줄 몰라요].|타다|Em tôi không biết đi xe đạp.
f 한글을 [읽을 줄 알아요]?|읽다|Bạn biết đọc chữ Hàn không?
f 어머니는 김치를 [담글 줄 아세요].|담그다|Mẹ tôi biết muối kimchi.
f 저는 운전을 [할 줄 몰라서] 버스를 타요.|하다|Tôi không biết lái xe nên đi xe buýt.
@gl2-7|V-(으)ㄴ (đã làm)
c 보다=본;먹다=먹은;만들다=만든;읽다=읽은;듣다=들은;사다=산
f 어제 [먹은] 음식이 뭐예요?|먹다|Món ăn hôm qua bạn ăn là gì?
f 이것은 제가 [만든] 케이크예요.|만들다|Đây là bánh tôi làm.
f 지난주에 [산] 옷을 입었어요.|사다|Tôi mặc áo mua tuần trước.
f 아까 [들은] 노래 제목이 뭐예요?|듣다|Bài hát vừa nghe tên gì?
f 작년에 [간] 곳을 다시 가고 싶어요.|가다|Tôi muốn đến lại nơi đã đi năm ngoái.
@gl2-8|-지 않아요
c 가다=가지 않아요;먹다=먹지 않아요;춥다=춥지 않아요;만들다=만들지 않아요;바쁘다=바쁘지 않아요;어렵다=어렵지 않아요
f 오늘은 날씨가 [덥지 않아요].|덥다|Hôm nay trời không nóng.
f 저는 아침을 [먹지 않아요].|먹다|Tôi không ăn sáng.
f 이 가방은 [비싸지 않아요].|비싸다|Cái túi này không đắt.
f 주말에는 [일하지 않아요].|일하다|Cuối tuần tôi không làm việc.
f 한국어 공부는 [어렵지 않아요].|어렵다|Học tiếng Hàn không khó.
@gl2-9|V-아/어 보세요
c 가다=가 보세요;먹다=먹어 보세요;읽다=읽어 보세요;듣다=들어 보세요;하다=해 보세요;쓰다=써 보세요
f 이 김치가 맛있어요. 한번 [먹어 보세요].|먹다|Kimchi này ngon. Ăn thử đi.
f 제주도가 아름다워요. 꼭 [가 보세요].|가다|Đảo Jeju đẹp lắm. Nhất định hãy đi thử.
f 저는 한복을 [입어 봤어요].|입다|Tôi đã từng mặc thử hanbok.
f 이 노래 좋아요. [들어 보세요].|듣다|Bài này hay. Nghe thử đi.
f 한국에서 태권도를 [배워 보고] 싶어요.|배우다|Tôi muốn học thử taekwondo ở Hàn.
@gl2-10|N 동안 / V-는 동안
c 방학=방학 동안;일주일=일주일 동안;세 시간=세 시간 동안;한 달=한 달 동안;(V) 자다=자는 동안;(V) 살다=사는 동안
f [일 년 동안] 한국어를 배웠어요.|일 년|Tôi đã học tiếng Hàn trong một năm.
f 어제 [여덟 시간 동안] 잤어요.|여덟 시간|Hôm qua tôi ngủ tám tiếng.
f 제가 요리[하는 동안] 청소해 주세요.|하다|Trong lúc tôi nấu ăn hãy dọn dẹp giúp.
f [휴가 동안] 뭐 했어요?|휴가|Trong kỳ nghỉ bạn đã làm gì?
f 한국에 [있는 동안] 여행을 많이 했어요.|있다|Trong thời gian ở Hàn tôi đi du lịch nhiều.
@gl2-11|-(으)ㄴ데 / -는데 / 인데
c (A) 춥다=추운데;(A) 예쁘다=예쁜데;(V) 가다=가는데;(V) 살다=사는데;(N) 학생=학생인데;(A) 재미있다=재미있는데
f 비가 [오는데] 우산이 있어요?|오다|Trời mưa đấy, bạn có ô không?
f 이 옷은 [예쁜데] 좀 비싸요.|예쁘다|Áo này đẹp nhưng hơi đắt.
f 저는 [학생인데] 할인돼요?|학생|Tôi là học sinh, có được giảm không?
f 지금 시장에 [가는데] 같이 갈래요?|가다|Mình đang đi chợ, đi cùng không?
f 날씨가 [더운데] 창문을 열까요?|덥다|Trời nóng, mở cửa sổ nhé?
@gl2-12|V-(으)ㄹ (sẽ làm) + N
c 가다=갈;먹다=먹을;만들다=만들;읽다=읽을;듣다=들을;살다=살
f 내일 [입을] 옷을 준비했어요.|입다|Tôi đã chuẩn bị áo sẽ mặc ngày mai.
f 지금 [마실] 물이 없어요.|마시다|Bây giờ không có nước để uống.
f 주말에 [볼] 영화를 골라요.|보다|Chọn phim sẽ xem cuối tuần.
f 같이 [놀] 친구가 필요해요.|놀다|Tôi cần bạn để chơi cùng.
f 오늘 저녁에 [먹을] 음식을 샀어요.|먹다|Tôi đã mua đồ ăn cho tối nay.
@gl2-13|-(으)ㄴ/-는/인 것 같아요
c (A) 좋다=좋은 것 같아요;(A) 바쁘다=바쁜 것 같아요;(V) 자다=자는 것 같아요;(V) 만들다=만드는 것 같아요;(N) 의사=의사인 것 같아요;(A) 맛있다=맛있는 것 같아요
f 이 식당은 음식이 [맛있는 것 같아요].|맛있다|Quán này đồ ăn có vẻ ngon.
f 아기가 [자는 것 같아요].|자다|Em bé hình như đang ngủ.
f 요즘 민수 씨가 [바쁜 것 같아요].|바쁘다|Dạo này Minsu có vẻ bận.
f 저 사람은 [한국 사람인 것 같아요].|한국 사람|Người kia hình như là người Hàn.
f 이 문제는 좀 [어려운 것 같아요].|어렵다|Câu này có vẻ hơi khó.
@gl2-14|N보다
c 어제=어제보다;형=형보다;버스=버스보다;여름=여름보다;작년=작년보다;서울=서울보다
f 오늘은 [어제보다] 더 추워요.|어제|Hôm nay lạnh hơn hôm qua.
f 저는 [동생보다] 키가 작아요.|동생|Tôi thấp hơn em tôi.
f 사과가 [바나나보다] 비싸요.|바나나|Táo đắt hơn chuối.
f 저는 [커피보다] 차를 더 좋아해요.|커피|Tôi thích trà hơn cà phê.
f 한국어 발음이 [문법보다] 어려워요.|문법|Phát âm tiếng Hàn khó hơn ngữ pháp.
@gl2-15|-았/었으면 좋겠어요
c 가다=갔으면 좋겠어요;있다=있었으면 좋겠어요;하다=했으면 좋겠어요;오다=왔으면 좋겠어요;춥지 않다=춥지 않았으면 좋겠어요;크다=컸으면 좋겠어요
f 시험에 [합격했으면 좋겠어요].|합격하다|Mong là tôi thi đỗ.
f 눈이 [왔으면 좋겠어요].|오다|Ước gì có tuyết rơi.
f 시간이 더 [있었으면 좋겠어요].|있다|Ước gì có thêm thời gian.
f 키가 좀 더 [컸으면 좋겠어요].|크다|Ước gì cao thêm chút.
f 한국에 [살았으면 좋겠어요].|살다|Tôi mong được sống ở Hàn.
@gl2-16|-(으)ㄹ까요? (đoán)
c 오다=올까요;좋다=좋을까요;춥다=추울까요;많다=많을까요;바쁘다=바쁠까요;왔다=왔을까요
f 주말에 사람이 [많을까요]?|많다|Cuối tuần có đông người không nhỉ?
f 이 옷이 저한테 [어울릴까요]?|어울리다|Áo này hợp với tôi không nhỉ?
f 시험이 [어려울까요]?|어렵다|Thi có khó không nhỉ?
f 민수 씨가 집에 [도착했을까요]?|도착하다|Minsu đã về đến nhà chưa nhỉ?
f 지금 가면 [늦을까요]?|늦다|Giờ đi thì có muộn không nhỉ?
@gl2-17|-(으)ㄹ 거예요 (đoán)
c 오다=올 거예요;좋다=좋을 거예요;덥다=더울 거예요;바쁘다=바쁠 거예요;알다=알 거예요;갔다=갔을 거예요
f 걱정하지 마세요. 시험을 잘 [볼 거예요].|보다|Đừng lo. Bạn sẽ thi tốt thôi.
f 지금쯤 [도착했을 거예요].|도착하다|Chắc giờ này đã đến nơi rồi.
f 그 영화는 [재미있을 거예요].|재미있다|Phim đó chắc hay.
f 내일은 비가 [올 거예요].|오다|Ngày mai chắc sẽ mưa.
f 선생님은 [아실 거예요].|알다 (kính ngữ)|Chắc thầy cô biết.
@gl2-18|-(으)니까
c 가다=가니까;좋다=좋으니까;춥다=추우니까;만들다=만드니까;(N) 주말=주말이니까;(quá khứ) 먹다=먹었으니까
f 시간이 [없으니까] 택시를 탑시다.|없다|Không còn thời gian nên đi taxi thôi.
f 날씨가 [좋으니까] 산책해요.|좋다|Trời đẹp nên đi dạo đi.
f 길이 [복잡하니까] 지하철을 타세요.|복잡하다|Đường đông nên hãy đi tàu điện.
f 지금은 [바쁘니까] 나중에 전화할게요.|바쁘다|Giờ đang bận nên tôi sẽ gọi sau.
f 너무 [더우니까] 에어컨을 켜 주세요.|덥다|Nóng quá, bật điều hòa giúp nhé.
@gl2-19|V-고 나서
c 먹다=먹고 나서;보다=보고 나서;듣다=듣고 나서;만들다=만들고 나서;샤워하다=샤워하고 나서;끝나다=끝나고 나서
f 밥을 [먹고 나서] 약을 드세요.|먹다|Ăn cơm xong rồi hãy uống thuốc.
f 영화를 [보고 나서] 커피를 마셨어요.|보다|Xem phim xong chúng tôi uống cà phê.
f 수업이 [끝나고 나서] 만나요.|끝나다|Tan học xong gặp nhé.
f 운동을 [하고 나서] 샤워해요.|하다|Tập xong thì tắm.
f 이 책을 [읽고 나서] 빌려주세요.|읽다|Đọc xong cuốn này cho tôi mượn.
@gl2-20|르 bất quy tắc: chia -아/어요
c 모르다=몰라요;부르다=불러요;빠르다=빨라요;다르다=달라요;고르다=골라요;기르다=길러요
f 비행기가 기차보다 [빨라요].|빠르다|Máy bay nhanh hơn tàu hỏa.
f 배가 [불러서] 못 먹겠어요.|부르다|No bụng quá không ăn nổi.
f 저는 노래를 [불렀어요].|부르다|Tôi đã hát.
f 마음에 드는 것을 [골라] 보세요.|고르다|Hãy chọn cái bạn thích.
f 제 생각은 [달라요].|다르다|Tôi nghĩ khác.
@gl2-21|V-(으)면 돼요
c 가다=가면 돼요;먹다=먹으면 돼요;만들다=만들면 돼요;읽다=읽으면 돼요;걷다=걸으면 돼요;전화하다=전화하면 돼요
f 여기에 이름을 [쓰면 돼요].|쓰다|Chỉ cần viết tên vào đây.
f 시청역에서 [내리면 돼요].|내리다|Chỉ cần xuống ở ga Tòa thị chính.
f 오후 다섯 시까지 [오면 돼요].|오다|Đến trước năm giờ chiều là được.
f 돈은 다음에 [주면 돼요].|주다|Tiền thì lần sau đưa cũng được.
f 이 길로 쭉 [걸으면 돼요].|걷다|Cứ đi bộ thẳng đường này là được.
@gl2-22|V-(으)ㄴ 것 같아요 (đã xảy ra)
c 가다=간 것 같아요;먹다=먹은 것 같아요;끝나다=끝난 것 같아요;만들다=만든 것 같아요;읽다=읽은 것 같아요;듣다=들은 것 같아요
f 민수 씨는 벌써 [퇴근한 것 같아요].|퇴근하다|Hình như Minsu đã tan làm rồi.
f 어디에서 [본 것 같아요].|보다|Hình như đã gặp ở đâu rồi.
f 지갑을 버스에 [두고 내린 것 같아요].|두고 내리다|Hình như tôi để quên ví trên xe buýt.
f 길이 젖었어요. 비가 [온 것 같아요].|오다|Đường ướt. Hình như trời đã mưa.
f 제가 어제 너무 많이 [먹은 것 같아요].|먹다|Hình như hôm qua tôi ăn nhiều quá.
@gl2-23|-(으)ㄹ 것 같아요
c 오다=올 것 같아요;좋다=좋을 것 같아요;춥다=추울 것 같아요;늦다=늦을 것 같아요;만들다=만들 것 같아요;맛있다=맛있을 것 같아요
f 오늘 좀 [늦을 것 같아요].|늦다|Hôm nay chắc tôi sẽ đến muộn chút.
f 이 케이크 정말 [맛있을 것 같아요].|맛있다|Bánh này trông chắc ngon.
f 주말에는 [바쁠 것 같아요].|바쁘다|Cuối tuần chắc tôi bận.
f 머리가 아파서 [못 갈 것 같아요].|못 가다|Đau đầu quá chắc tôi không đi được.
f 선물을 받으면 [좋아할 것 같아요].|좋아하다|Nhận quà chắc sẽ thích.
@gl2-24|-는지 / -(으)ㄴ지 / 인지
c (V) 가다=가는지;(V) 살다=사는지;(A) 크다=큰지;(A) 좋다=좋은지;(N) 누구=누구인지;(V) 있다=있는지
f 지금 [몇 시인지] 알아요?|몇 시|Bạn biết bây giờ mấy giờ không?
f 그 사람이 어디에 [사는지] 몰라요.|살다|Tôi không biết người đó sống ở đâu.
f 뭘 [좋아하는지] 말해 주세요.|좋아하다|Hãy nói cho tôi bạn thích gì.
f 시험이 언제 [시작되는지] 아세요?|시작되다|Anh chị biết khi nào bắt đầu thi không?
f 이게 얼마나 [비싼지] 몰랐어요.|비싸다|Tôi đã không biết cái này đắt thế nào.
@gl2-25|V-(으)려면
c 가다=가려면;먹다=먹으려면;만들다=만들려면;듣다=들으려면;살다=살려면;합격하다=합격하려면
f 살을 [빼려면] 운동해야 해요.|빼다|Muốn giảm cân thì phải tập thể dục.
f 표를 [사려면] 줄을 서세요.|사다|Muốn mua vé thì hãy xếp hàng.
f 한국어를 [잘하려면] 매일 연습하세요.|잘하다|Muốn giỏi tiếng Hàn thì luyện mỗi ngày.
f 책을 [빌리려면] 학생증이 필요해요.|빌리다|Muốn mượn sách cần thẻ sinh viên.
f 아침에 일찍 [일어나려면] 일찍 자야 해요.|일어나다|Muốn dậy sớm thì phải ngủ sớm.
@gl2-26|V-다가
c 가다=가다가;먹다=먹다가;보다=보다가;자다=자다가;만들다=만들다가;걷다=걷다가
f 학교에 [가다가] 친구를 만났어요.|가다|Đang đi học thì gặp bạn.
f 텔레비전을 [보다가] 잠이 들었어요.|보다|Đang xem tivi thì ngủ mất.
f [자다가] 전화를 받았어요.|자다|Đang ngủ thì nhận điện thoại.
f 요리를 [하다가] 손을 다쳤어요.|하다|Đang nấu ăn thì bị thương tay.
f 비가 [오다가] 그쳤어요.|오다|Trời đang mưa thì tạnh.
@gl2-27|-겠- (đoán: -겠어요)
c 좋다=좋겠어요;힘들다=힘들겠어요;춥다=춥겠어요;바쁘다=바쁘겠어요;피곤하다=피곤하겠어요;(quá khứ) 재미있다=재미있었겠어요
f 내일 여행을 가요? [좋겠어요]!|좋다|Mai đi du lịch à? Thích nhỉ!
f 하루 종일 일해서 [피곤하겠어요].|피곤하다|Làm cả ngày chắc mệt lắm.
f 눈이 오니까 길이 [미끄럽겠어요].|미끄럽다|Có tuyết nên đường chắc trơn.
f 혼자 이사했어요? [힘들었겠어요].|힘들다|Tự chuyển nhà à? Chắc vất vả lắm.
f 점심을 안 먹었어요? [배고프겠어요].|배고프다|Chưa ăn trưa à? Chắc đói lắm.
@gl2-28|N 때문에
c 비=비 때문에;일=일 때문에;시험=시험 때문에;눈=눈 때문에;날씨=날씨 때문에;너=너 때문에
f [비 때문에] 소풍을 못 갔어요.|비|Vì mưa nên không đi dã ngoại được.
f [숙제 때문에] 늦게 잤어요.|숙제|Vì bài tập nên tôi ngủ muộn.
f [교통사고 때문에] 길이 막혀요.|교통사고|Vì tai nạn giao thông nên tắc đường.
f [소음 때문에] 잠을 못 잤어요.|소음|Vì tiếng ồn nên không ngủ được.
f 제가 늦은 것은 [버스 때문이에요].|버스|Tôi đến muộn là tại xe buýt.
@gl2-29|V-아/어 버렸어요
c 가다=가 버렸어요;먹다=먹어 버렸어요;잊다=잊어 버렸어요/잊어버렸어요;자다=자 버렸어요;팔다=팔아 버렸어요;쓰다=써 버렸어요
f 기차가 [떠나 버렸어요].|떠나다|Tàu đã chạy mất rồi.
f 돈을 다 [써 버렸어요].|쓰다|Tôi tiêu sạch tiền rồi.
f 약속을 [잊어버렸어요].|잊다|Tôi quên mất cuộc hẹn.
f 너무 피곤해서 [자 버렸어요].|자다|Mệt quá nên ngủ luôn.
f 옛날 편지를 [버려 버렸어요].|버리다|Tôi vứt hết thư cũ rồi.
@gl2-30|-(으)ㄹ 때
c 가다=갈 때;먹다=먹을 때;춥다=추울 때;살다=살 때;(N) 방학=방학 때;(quá khứ) 어리다=어렸을 때
f 저는 [심심할 때] 음악을 들어요.|심심하다|Lúc buồn chán tôi nghe nhạc.
f 밥을 [먹을 때] 전화하지 마세요.|먹다|Lúc ăn đừng gọi điện.
f [어렸을 때] 시골에 살았어요.|어리다|Hồi nhỏ tôi sống ở quê.
f 길을 [건널 때] 조심하세요.|건너다|Qua đường hãy cẩn thận.
f [힘들 때] 가족이 생각나요.|힘들다|Lúc khó khăn tôi nhớ gia đình.
@gl2-31|-(으)ㄴ데요 / -는데요
c (V) 가다=가는데요;(V) 모르다=모르는데요;(A) 좋다=좋은데요;(A) 춥다=추운데요;(N) 학생=학생인데요;(V) 없다=없는데요
f 지금 안 [계시는데요].|계시다|Hiện giờ không có ở đây ạ.
f 저는 잘 [모르는데요].|모르다|Tôi không rõ lắm ạ.
f 이 신발 정말 [예쁜데요]!|예쁘다|Đôi giày này đẹp thật đấy!
f 길 좀 [묻고 싶은데요].|묻고 싶다|Cho tôi hỏi đường chút ạ.
f 여기는 금연 [구역인데요].|구역|Đây là khu cấm hút thuốc ạ.
@gl2-32|V-는 중이에요 / N 중이에요
c 가다=가는 중이에요;만들다=만드는 중이에요;듣다=듣는 중이에요;공부하다=공부하는 중이에요;(N) 회의=회의 중이에요;(N) 수업=수업 중이에요
f 지금 집에 [가는 중이에요].|가다|Tôi đang trên đường về nhà.
f 저녁을 [준비하는 중이에요].|준비하다|Tôi đang chuẩn bị bữa tối.
f 부장님은 [통화 중이에요].|통화|Trưởng phòng đang nghe điện thoại.
f 집을 [찾는 중이에요].|찾다|Tôi đang tìm nhà.
f 지금은 [시험 중이에요].|시험|Bây giờ đang thi.
@gl2-33|-(으)ㄴ가요? / -나요?
c (V) 가다=가나요;(V) 살다=사나요;(A) 크다=큰가요;(A) 좋다=좋은가요;(N) 학생=학생인가요;(V) 있다=있나요
f 어디에 [사시나요]?|사시다|Anh chị sống ở đâu ạ?
f 값이 [비싼가요]?|비싸다|Giá có đắt không ạ?
f 언제 [출발하나요]?|출발하다|Khi nào khởi hành ạ?
f 이분이 [선생님인가요]?|선생님|Vị này là thầy giáo ạ?
f 오늘 많이 [바쁜가요]?|바쁘다|Hôm nay bận lắm không ạ?
@gl2-34|N밖에 (đi với phủ định)
c 하나=하나밖에;만 원=만 원밖에;한 명=한 명밖에;너=너밖에;한 시간=한 시간밖에;물=물밖에
f 시간이 [십 분밖에] 없어요.|십 분|Chỉ còn mười phút.
f 교실에 학생이 [두 명밖에] 안 왔어요.|두 명|Lớp chỉ có hai học sinh đến.
f 저는 [한국어밖에] 몰라요.|한국어|Tôi chỉ biết tiếng Hàn.
f 아침에 [우유밖에] 못 마셨어요.|우유|Sáng nay chỉ uống được sữa.
f 냉장고에 [계란밖에] 없어요.|계란|Tủ lạnh chỉ còn trứng.
@gl2-35|N 중에서
c 과일=과일 중에서;친구=친구 중에서;계절=계절 중에서;운동=운동 중에서;셋=셋 중에서;이것=이것 중에서
f [계절 중에서] 가을을 제일 좋아해요.|계절|Trong các mùa tôi thích mùa thu nhất.
f [가족 중에서] 누가 키가 제일 커요?|가족|Trong nhà ai cao nhất?
f [한국 음식 중에서] 뭐가 맛있어요?|한국 음식|Trong các món Hàn món nào ngon?
f [우리 반 학생 중에서] 그가 제일 잘해요.|우리 반 학생|Trong học sinh lớp mình cậu ấy giỏi nhất.
f [이 두 개 중에서] 하나를 고르세요.|이 두 개|Hãy chọn một trong hai cái này.
@gl2-36|반말
c 가요=가;먹어요=먹어;학생이에요=학생이야;친구예요=친구야;네=응;아니요=아니
f 너 지금 어디 [가]?|가다|Cậu đang đi đâu đấy?
f 밥 [먹었어]?|먹다 (quá khứ)|Ăn cơm chưa?
f 이건 내 [책이야].|책|Đây là sách của mình.
f 내일 같이 [놀자].|놀다 (rủ)|Mai cùng đi chơi đi.
f 늦었으니까 빨리 [자].|자다 (bảo)|Muộn rồi, ngủ nhanh đi.
@gl2-37|V-(으)ㄹ래요
c 가다=갈래요;먹다=먹을래요;살다=살래요;듣다=들을래요;읽다=읽을래요;쉬다=쉴래요
f 저는 커피 [마실래요].|마시다|Tôi uống cà phê.
f 같이 영화 [볼래요]?|보다|Đi xem phim cùng không?
f 오늘은 집에서 [쉴래요].|쉬다|Hôm nay tôi nghỉ ở nhà.
f 여기에 [앉을래요]?|앉다|Ngồi đây nhé?
f 저는 [안 갈래요].|안 가다|Tôi không đi đâu.
@gl2-38|-(으)ㄴ데 / -는데 (nối hai vế)
c (A) 작다=작은데;(A) 맵다=매운데;(V) 배우다=배우는데;(V) 알다=아는데;(A) 없다=없는데;(quá khứ) 가다=갔는데
f 김치는 [매운데] 맛있어요.|맵다|Kimchi cay nhưng ngon.
f 어제 백화점에 [갔는데] 문을 닫았어요.|가다|Hôm qua đến trung tâm thương mại nhưng đóng cửa.
f 한국어를 [배우는데] 정말 재미있어요.|배우다|Tôi đang học tiếng Hàn, rất thú vị.
f 키는 [작은데] 농구를 잘해요.|작다|Thấp nhưng chơi bóng rổ giỏi.
f 돈은 [없는데] 사고 싶어요.|없다|Không có tiền nhưng muốn mua.
@gl2-39|ㅅ bất quy tắc: chia -아/어요
c 낫다=나아요;짓다=지어요;붓다=부어요;긋다=그어요;(giữ ㅅ) 웃다=웃어요;(giữ ㅅ) 씻다=씻어요
f 감기가 다 [나았어요].|낫다|Cảm đã khỏi hẳn.
f 할아버지가 집을 [지었어요].|짓다|Ông đã xây nhà.
f 컵에 물을 [부어] 주세요.|붓다|Rót nước vào cốc giúp nhé.
f 울어서 눈이 [부었어요].|붓다|Khóc nên mắt sưng.
f 중요한 곳에 줄을 [그으세요].|긋다|Hãy gạch chân chỗ quan trọng.
@gl2-40|N마다
c 날=날마다;주말=주말마다;아침=아침마다;사람=사람마다;나라=나라마다;세 시간=세 시간마다
f [아침마다] 조깅을 해요.|아침|Sáng nào tôi cũng chạy bộ.
f [나라마다] 문화가 달라요.|나라|Mỗi nước văn hóa khác nhau.
f 버스는 [십 분마다] 와요.|십 분|Cứ mười phút có một chuyến xe buýt.
f [방학마다] 고향에 가요.|방학|Kỳ nghỉ nào tôi cũng về quê.
f [사람마다] 좋아하는 것이 달라요.|사람|Mỗi người thích một thứ khác nhau.
@gl2-41|V-는 게 어때요?
c 가다=가는 게 어때요;먹다=먹는 게 어때요;만들다=만드는 게 어때요;걷다=걷는 게 어때요;쉬다=쉬는 게 어때요;전화하다=전화하는 게 어때요
f 피곤하면 일찍 [자는 게 어때요]?|자다|Mệt thì ngủ sớm đi, thế nào?
f 머리가 아프면 약을 [먹는 게 어때요]?|먹다|Đau đầu thì uống thuốc xem sao?
f 선생님께 [물어보는 게 어때요]?|물어보다|Hỏi thầy cô xem thế nào?
f 길이 막히니까 지하철을 [타는 게 어때요]?|타다|Tắc đường nên đi tàu điện nhé?
f 생일에 꽃을 [선물하는 게 어때요]?|선물하다|Sinh nhật tặng hoa thì sao?
@gl2-42|V-기로 했어요
c 가다=가기로 했어요;먹다=먹기로 했어요;만나다=만나기로 했어요;끊다=끊기로 했어요;배우다=배우기로 했어요;살다=살기로 했어요
f 주말에 친구를 [만나기로 했어요].|만나다|Tôi đã hẹn gặp bạn cuối tuần.
f 내년부터 담배를 [끊기로 했어요].|끊다|Tôi quyết định bỏ thuốc từ năm sau.
f 우리는 내년에 [결혼하기로 했어요].|결혼하다|Chúng tôi quyết định kết hôn năm sau.
f 방학에 아르바이트를 [하기로 했어요].|하다|Tôi quyết định đi làm thêm kỳ nghỉ.
f 매일 한 시간씩 [걷기로 했어요].|걷다|Tôi quyết định đi bộ mỗi ngày một tiếng.
@gl2-43|A-아/어 보여요
c 좋다=좋아 보여요;예쁘다=예뻐 보여요;맛있다=맛있어 보여요;피곤하다=피곤해 보여요;어렵다=어려워 보여요;젊다=젊어 보여요
f 그 옷을 입으니까 [날씬해 보여요].|날씬하다|Mặc áo đó trông thon thả.
f 요즘 많이 [바빠 보여요].|바쁘다|Dạo này trông bạn bận lắm.
f 가방이 [무거워 보여요].|무겁다|Túi trông nặng nhỉ.
f 음식이 정말 [맛있어 보여요].|맛있다|Đồ ăn trông ngon quá.
f 어머니가 나이보다 [젊어 보여요].|젊다|Mẹ trông trẻ hơn tuổi.
@gl2-44|N처럼
c 가수=가수처럼;아이=아이처럼;천사=천사처럼;한국 사람=한국 사람처럼;눈=눈처럼;친구=친구처럼
f 얼음이 [돌처럼] 딱딱해요.|돌|Đá lạnh cứng như đá.
f 동생은 [아기처럼] 울었어요.|아기|Em tôi khóc như em bé.
f 피부가 [눈처럼] 하얘요.|눈|Da trắng như tuyết.
f 저도 [선생님처럼] 되고 싶어요.|선생님|Tôi cũng muốn được như thầy cô.
f 그는 한국어를 [한국 사람처럼] 해요.|한국 사람|Anh ấy nói tiếng Hàn như người Hàn.
@gl2-45|-(으)ㄴ/-는 편이에요
c (A) 작다=작은 편이에요;(A) 크다=큰 편이에요;(V) 자다=자는 편이에요;(V) 먹다=먹는 편이에요;(A) 맵다=매운 편이에요;(A) 멀다=먼 편이에요
f 저는 아침에 일찍 [일어나는 편이에요].|일어나다|Tôi thuộc kiểu dậy sớm.
f 이 음식은 좀 [매운 편이에요].|맵다|Món này khá cay.
f 우리 집은 학교에서 [가까운 편이에요].|가깝다|Nhà tôi khá gần trường.
f 저는 고기를 잘 [먹는 편이에요].|먹다|Tôi ăn thịt khá giỏi.
f 요즘은 물가가 [비싼 편이에요].|비싸다|Dạo này giá cả khá đắt.
@gl2-46|A-게
c 깨끗하다=깨끗하게;예쁘다=예쁘게;맛있다=맛있게;크다=크게;짧다=짧게;즐겁다=즐겁게
f 머리를 [짧게] 잘랐어요.|짧다|Tôi cắt tóc ngắn.
f 좀 더 [크게] 말해 주세요.|크다|Nói to hơn chút giúp nhé.
f 점심 [맛있게] 드세요.|맛있다|Chúc ăn trưa ngon miệng.
f 주말 [즐겁게] 보내세요.|즐겁다|Chúc cuối tuần vui vẻ.
f 글씨를 [예쁘게] 써요.|예쁘다|Viết chữ đẹp.
@gl2-47|-(으)ㄹ지 모르겠어요
c 오다=올지 모르겠어요;좋다=좋을지 모르겠어요;맛있다=맛있을지 모르겠어요;살다=살지 모르겠어요;춥다=추울지 모르겠어요;(quá khứ) 가다=갔을지 모르겠어요
f 선물이 마음에 [들지 모르겠어요].|들다|Không biết món quà có vừa ý không.
f 제가 잘할 수 [있을지 모르겠어요].|있다|Không biết tôi có làm tốt được không.
f 시험이 [어려울지 모르겠어요].|어렵다|Không biết thi có khó không.
f 그 사람이 [올지 모르겠어요].|오다|Không biết người đó có đến không.
f 지금 가게가 문을 [열었을지 모르겠어요].|열다|Không biết giờ cửa hàng đã mở chưa.
@gl2-48|-기는 하지만
c 좋다=좋기는 하지만;맵다=맵기는 하지만;가다=가기는 하지만;어렵다=어렵기는 하지만;예쁘다=예쁘기는 하지만;살다=살기는 하지만
f 한국어는 [어렵기는 하지만] 재미있어요.|어렵다|Tiếng Hàn khó thì khó thật nhưng thú vị.
f 이 옷은 [예쁘기는 하지만] 좀 작아요.|예쁘다|Áo này đẹp thật nhưng hơi chật.
f [피곤하기는 하지만] 괜찮아요.|피곤하다|Mệt thì có mệt nhưng ổn.
f 김치를 [먹기는 하지만] 좋아하지는 않아요.|먹다|Ăn kimchi thì có ăn nhưng không thích.
f 그 식당은 [맛있기는 하지만] 멀어요.|맛있다|Quán đó ngon thật nhưng xa.
@gl2-49|-기 때문에 / (이)기 때문에
c 오다=오기 때문에;춥다=춥기 때문에;살다=살기 때문에;(quá khứ) 먹다=먹었기 때문에;(N) 학생=학생이기 때문에;(N) 의사=의사기 때문에/의사이기 때문에
f 비가 [오기 때문에] 우산을 가져왔어요.|오다|Vì trời mưa nên tôi mang ô.
f [바쁘기 때문에] 못 가요.|바쁘다|Vì bận nên không đi được.
f 오늘은 [휴일이기 때문에] 은행이 문을 닫아요.|휴일|Hôm nay ngày nghỉ nên ngân hàng đóng cửa.
f 어제 늦게 [잤기 때문에] 피곤해요.|자다|Hôm qua ngủ muộn nên mệt.
f 교통이 [편리하기 때문에] 여기에 살아요.|편리하다|Giao thông tiện nên tôi sống ở đây.
@gl2-50|V-기(가) 좋아요/쉬워요/어려워요
c (좋다) 살다=살기 좋아요;(쉽다) 읽다=읽기 쉬워요;(어렵다) 듣다=듣기 어려워요;(편하다) 입다=입기 편해요;(불편하다) 먹다=먹기 불편해요;(좋다) 걷다=걷기 좋아요
f 이 책은 글씨가 커서 [읽기 편해요].|읽다 · 편하다|Sách này chữ to nên dễ đọc.
f 한국어는 발음하기 쉽지만 [쓰기 어려워요].|쓰다 · 어렵다|Tiếng Hàn dễ phát âm nhưng khó viết.
f 오늘은 [산책하기 좋아요].|산책하다 · 좋다|Hôm nay thích hợp đi dạo.
f 이 신발은 [신기 불편해요].|신다 · 불편하다|Đôi giày này đi không thoải mái.
f 이 길은 좁아서 [운전하기 힘들어요].|운전하다 · 힘들다|Đường này hẹp nên khó lái.
@gl2-51|V-(으)ㄴ 적이 있어요 / 없어요
c 가다=간 적이 있어요/간 적이 없어요;먹다=먹은 적이 있어요/먹은 적이 없어요;살다=산 적이 있어요/산 적이 없어요;듣다=들은 적이 있어요/들은 적이 없어요;(thử) 타 보다=타 본 적이 있어요/타 본 적이 없어요;읽다=읽은 적이 있어요/읽은 적이 없어요
f 저는 제주도에 [가 본 적이 있어요].|가 보다|Tôi từng đến Jeju.
f 김치를 [만들어 본 적이 없어요].|만들어 보다|Tôi chưa từng làm kimchi.
f 그 이야기를 [들은 적이 있어요].|듣다|Tôi từng nghe chuyện đó.
f 연예인을 [본 적이 있어요]?|보다|Bạn từng thấy người nổi tiếng chưa?
f 저는 한 번도 [지각한 적이 없어요].|지각하다|Tôi chưa một lần đi muộn.
@gl2-52|-았/었을 때
c 가다=갔을 때;먹다=먹었을 때;어리다=어렸을 때;보다=봤을 때;살다=살았을 때;듣다=들었을 때
f 그 소식을 [들었을 때] 깜짝 놀랐어요.|듣다|Nghe tin đó tôi giật mình.
f 집에 [도착했을 때] 아무도 없었어요.|도착하다|Lúc về đến nhà không có ai.
f 처음 [만났을 때] 인상이 좋았어요.|만나다|Lần đầu gặp ấn tượng rất tốt.
f 대학교에 [다녔을 때] 아르바이트를 했어요.|다니다|Hồi học đại học tôi làm thêm.
f 시험에 [합격했을 때] 정말 기뻤어요.|합격하다|Lúc thi đỗ tôi vui lắm.
@gl2-53|V-아도/어도 돼요
c 가다=가도 돼요;먹다=먹어도 돼요;앉다=앉아도 돼요;쓰다=써도 돼요;듣다=들어도 돼요;사용하다=사용해도 돼요
f 여기에 [앉아도 돼요]?|앉다|Tôi ngồi đây được không?
f 이 옷을 [입어 봐도 돼요]?|입어 보다|Tôi mặc thử áo này được không?
f 창문을 [열어도 돼요]?|열다|Tôi mở cửa sổ được không?
f 화장실 좀 [써도 돼요]?|쓰다|Tôi dùng nhờ nhà vệ sinh được không?
f 내일은 [안 와도 돼요].|안 오다|Ngày mai không đến cũng được.
@gl2-54|V-(으)면 안 돼요
c 가다=가면 안 돼요;먹다=먹으면 안 돼요;놀다=놀면 안 돼요;듣다=들으면 안 돼요;눕다=누우면 안 돼요;주차하다=주차하면 안 돼요
f 도서관에서 [떠들면 안 돼요].|떠들다|Không được làm ồn trong thư viện.
f 박물관에서 사진을 [찍으면 안 돼요].|찍다|Không được chụp ảnh trong bảo tàng.
f 수업 시간에 [자면 안 돼요].|자다|Không được ngủ trong giờ học.
f 운전할 때 술을 [마시면 안 돼요].|마시다|Khi lái xe không được uống rượu.
f 여기에 쓰레기를 [버리면 안 돼요].|버리다|Không được vứt rác ở đây.
@gl2-55|A-아/어졌어요
c 좋다=좋아졌어요;춥다=추워졌어요;예쁘다=예뻐졌어요;크다=커졌어요;편하다=편해졌어요;빠르다=빨라졌어요
f 운동을 해서 [건강해졌어요].|건강하다|Nhờ tập thể dục tôi khỏe lên.
f 한국어 발음이 [좋아졌어요].|좋다|Phát âm tiếng Hàn đã tốt lên.
f 요즘 낮이 [길어졌어요].|길다|Dạo này ngày dài ra.
f 물가가 많이 [높아졌어요].|높다|Giá cả đã tăng cao nhiều.
f 방이 [깨끗해졌어요].|깨끗하다|Phòng đã sạch hẳn.
@gl2-56|V-게 됐어요
c 가다=가게 됐어요;알다=알게 됐어요;살다=살게 됐어요;먹다=먹게 됐어요;좋아하다=좋아하게 됐어요;일하다=일하게 됐어요
f 친구 소개로 그를 [알게 됐어요].|알다|Qua bạn giới thiệu tôi quen anh ấy.
f 드라마를 보고 한국을 [좋아하게 됐어요].|좋아하다|Xem phim rồi tôi thành ra thích Hàn Quốc.
f 다음 달부터 부산에서 [일하게 됐어요].|일하다|Từ tháng sau tôi sẽ làm ở Busan.
f 이제 김치를 잘 [먹게 됐어요].|먹다|Giờ tôi đã ăn được kimchi.
f 사정이 있어서 [이사하게 됐어요].|이사하다|Vì có việc nên tôi phải chuyển nhà.
@gl2-57|V-기 전에
c 가다=가기 전에;먹다=먹기 전에;자다=자기 전에;만들다=만들기 전에;(N) 식사=식사 전에;시작하다=시작하기 전에
f 밥을 [먹기 전에] 손을 씻으세요.|먹다|Trước khi ăn hãy rửa tay.
f [떠나기 전에] 인사하고 싶어요.|떠나다|Trước khi đi tôi muốn chào.
f 수영[하기 전에] 준비 운동을 해요.|하다|Trước khi bơi thì khởi động.
f 한국에 [오기 전에] 회사원이었어요.|오다|Trước khi sang Hàn tôi là nhân viên công ty.
f [늦기 전에] 출발합시다.|늦다|Đi trước khi muộn thôi.
@gl2-58|V-(으)ㄴ 후에
c 가다=간 후에;먹다=먹은 후에;끝나다=끝난 후에;만들다=만든 후에;듣다=들은 후에;(N) 식사=식사 후에
f 밥을 [먹은 후에] 산책해요.|먹다|Ăn cơm xong thì đi dạo.
f 일이 [끝난 후에] 전화할게요.|끝나다|Xong việc tôi sẽ gọi.
f 대학교를 [졸업한 후에] 취직했어요.|졸업하다|Tốt nghiệp xong tôi đi làm.
f 손을 [씻은 후에] 요리하세요.|씻다|Rửa tay xong hãy nấu ăn.
f 설명을 [들은 후에] 결정하겠어요.|듣다|Nghe giải thích xong tôi sẽ quyết định.
@gl2-59|V-아/어 놓았어요
c 사다=사 놓았어요;만들다=만들어 놓았어요;열다=열어 놓았어요;쓰다=써 놓았어요;켜다=켜 놓았어요;예약하다=예약해 놓았어요
f 더워서 창문을 [열어 놓았어요].|열다|Nóng nên tôi để cửa sổ mở.
f 여행 가기 전에 호텔을 [예약해 놓았어요].|예약하다|Trước khi đi du lịch tôi đã đặt sẵn khách sạn.
f 책상 위에 메모를 [써 놓았어요].|쓰다|Tôi đã viết sẵn lời nhắn trên bàn.
f 손님이 와서 음식을 [준비해 놓았어요].|준비하다|Có khách nên tôi đã chuẩn bị sẵn đồ ăn.
f 냉장고에 과일을 [넣어 놓았어요].|넣다|Tôi để sẵn hoa quả trong tủ lạnh.
@gl2-60|N 대신
c 밥=밥 대신;커피=커피 대신;저=저 대신;버스=버스 대신;설탕=설탕 대신;형=형 대신
f [커피 대신] 차를 마셔요.|커피|Tôi uống trà thay cà phê.
f 바빠서 [저 대신] 동생이 갔어요.|저|Tôi bận nên em đi thay.
f [엘리베이터 대신] 계단으로 가요.|엘리베이터|Đi cầu thang bộ thay thang máy.
f [선물 대신] 돈을 드렸어요.|선물|Tôi biếu tiền thay quà.
f [고기 대신] 생선을 먹어요.|고기|Tôi ăn cá thay thịt.
@gl2-61|V-(으)ㄹ까 해요
c 가다=갈까 해요;먹다=먹을까 해요;배우다=배울까 해요;팔다=팔까 해요;듣다=들을까 해요;쉬다=쉴까 해요
f 방학에 고향에 [갈까 해요].|가다|Tôi đang tính về quê kỳ nghỉ.
f 저녁에 비빔밥을 [만들까 해요].|만들다|Tối tôi định làm bibimbap.
f 내년에 유학을 [할까 해요].|하다|Năm sau tôi đang tính đi du học.
f 운동을 [시작할까 해요].|시작하다|Tôi đang tính bắt đầu tập thể dục.
f 새 휴대폰을 [살까 해요].|사다|Tôi đang tính mua điện thoại mới.
@gl2-62|-(으)ㄹ 테니까
c 가다=갈 테니까;먹다=먹을 테니까;덥다=더울 테니까;만들다=만들 테니까;(quá khứ) 오다=왔을 테니까;하다=할 테니까
f 제가 [도울 테니까] 걱정하지 마세요.|돕다|Tôi sẽ giúp nên đừng lo.
f 밖이 [추울 테니까] 옷을 입으세요.|춥다|Ngoài trời chắc lạnh, mặc áo vào.
f 길이 [막힐 테니까] 일찍 출발해요.|막히다|Chắc tắc đường nên đi sớm thôi.
f 청소는 제가 [할 테니까] 쉬세요.|하다|Dọn dẹp để tôi làm, anh chị nghỉ đi.
f 배가 [고플 테니까] 이것 좀 드세요.|고프다|Chắc đói rồi, ăn chút này đi.
@gl2-63|V-아다/어다 주세요
c 사다=사다 주세요;빌리다=빌려다 주세요;가져오다=가져다 주세요;찾다=찾아다 주세요;데려오다=데려다 주세요;만들다=만들어다 주세요
f 오는 길에 빵 좀 [사다 주세요].|사다|Trên đường về mua giúp ít bánh mì.
f 저를 역까지 [데려다 주세요].|데리다|Đưa tôi đến ga giúp nhé.
f 물 한 잔만 [갖다 주세요].|가지다|Mang giúp tôi một cốc nước.
f 은행에서 돈 좀 [찾아다 주세요].|찾다|Ra ngân hàng rút giúp ít tiền.
f 아이를 학교에 [데려다 줬어요].|데리다 (quá khứ)|Tôi đã đưa con đến trường.
@gl2-64|V-(으)ㄹ 뻔했어요
c 넘어지다=넘어질 뻔했어요;늦다=늦을 뻔했어요;잊다=잊을 뻔했어요;죽다=죽을 뻔했어요;놓치다=놓칠 뻔했어요;(ㄹ) 울다=울 뻔했어요
f 눈길에서 [넘어질 뻔했어요].|넘어지다|Suýt ngã trên đường tuyết.
f 친구 생일을 [잊을 뻔했어요].|잊다|Suýt quên sinh nhật bạn.
f 차에 [부딪칠 뻔했어요].|부딪치다|Suýt va vào ô tô.
f 버스를 [놓칠 뻔했어요].|놓치다|Suýt lỡ xe buýt.
f 영화가 슬퍼서 [울 뻔했어요].|울다|Phim buồn suýt khóc.
@gl2-65|ㅎ bất quy tắc
c (-(으)ㄴ) 빨갛다=빨간;(-(으)ㄴ) 파랗다=파란;(-(으)ㄴ) 하얗다=하얀;(-아/어요) 노랗다=노래요;(-아/어요) 그렇다=그래요;(-아/어요) 하얗다=하얘요
f [파란] 하늘이 아름다워요.|파랗다|Bầu trời xanh thật đẹp.
f 얼굴이 [빨개졌어요].|빨갛다|Mặt đỏ lên.
f [까만] 구두를 샀어요.|까맣다|Tôi mua giày đen.
f [어떤] 색을 좋아해요?|어떻다|Bạn thích màu thế nào?
f 날씨가 [어때요]?|어떻다|Thời tiết thế nào?
@gl2-66|V-아/어 있어요
c 앉다=앉아 있어요;서다=서 있어요;눕다=누워 있어요;열리다=열려 있어요;닫히다=닫혀 있어요;붙다=붙어 있어요
f 의자에 [앉아 있어요].|앉다|Đang ngồi trên ghế.
f 벽에 그림이 [걸려 있어요].|걸리다|Trên tường có treo tranh.
f 책상 위에 꽃이 [놓여 있어요].|놓이다|Trên bàn có đặt hoa.
f 불이 [켜져 있어요].|켜지다|Đèn đang bật.
f 칠판에 이름이 [쓰여 있어요].|쓰이다|Trên bảng có viết tên.
@gl2-67|V-(으)ㄴ 지 … 됐어요
c 오다=온 지;먹다=먹은 지;배우다=배운 지;살다=산 지;만나다=만난 지;듣다=들은 지
f 한국어를 [배운 지] 일 년이 됐어요.|배우다|Tôi học tiếng Hàn được một năm.
f 점심을 [먹은 지] 한 시간밖에 안 됐어요.|먹다|Ăn trưa mới được một tiếng.
f 이 집에서 [산 지] 오래됐어요.|살다|Sống ở nhà này lâu rồi.
f 담배를 [끊은 지] 3개월이 됐어요.|끊다|Bỏ thuốc được ba tháng.
f 우리가 [만난 지] 백 일이 됐어요.|만나다|Chúng mình quen được trăm ngày.
@gl2-68|N(이)나 (nhiều đến thế)
c 두 시간=두 시간이나;열 개=열 개나;세 번=세 번이나;다섯 명=다섯 명이나;한 달=한 달이나;백만 원=백만 원이나
f 어제 [열두 시간이나] 잤어요.|열두 시간|Hôm qua ngủ tận mười hai tiếng.
f 빵을 [다섯 개나] 먹었어요.|다섯 개|Ăn tận năm cái bánh.
f 그 영화를 [네 번이나] 봤어요.|네 번|Xem phim đó tận bốn lần.
f 친구를 [한 시간이나] 기다렸어요.|한 시간|Đợi bạn tận một tiếng.
f 옷을 [열 벌이나] 샀어요.|열 벌|Mua tận mười bộ quần áo.
@gl2-69|A-다 / V-ㄴ다·는다 (văn viết)
c 가다=간다;먹다=먹는다;좋다=좋다;살다=산다;(N) 학생=학생이다;(quá khứ) 오다=왔다
f 동생은 매일 책을 [읽는다].|읽다|Em tôi ngày nào cũng đọc sách.
f 오늘은 날씨가 [춥다].|춥다|Hôm nay trời lạnh.
f 아버지는 회사에 [다닌다].|다니다|Bố đi làm ở công ty.
f 나는 한국어를 [배운다].|배우다|Tôi học tiếng Hàn.
f 그 사람은 [의사다].|의사|Người đó là bác sĩ.
`.split('\n')) {
    if (line[0] === '@') { const [id, form] = line.slice(1).split('|'); g = out[id] = { form, conj: [], fill: [] }; }
    else if (line.startsWith('c ')) g.conj = line.slice(2).split(';').map(p => { const [w, a] = p.split('='); return { w, a }; });
    else if (line.startsWith('f ')) { const [s, w, vi] = line.slice(2).split('|'); g.fill.push({ s, w, vi }); }
  }
  return out;
})();
