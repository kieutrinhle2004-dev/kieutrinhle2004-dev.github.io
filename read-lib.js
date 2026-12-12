/* ===== Bài đọc có sẵn (Claude tự viết): chủ đề giao tiếp, TOPIK 2 và TOPIK 3, mỗi cấp 5 bài =====
   text: mỗi dòng là một đoạn; dòng hội thoại bắt đầu bằng "Tên: ".
   tv: bản dịch từng câu theo đúng thứ tự câu (không tính tên người nói).
   nw: từ mới khó hơn trong bài (dạng từ điển + nghĩa) — được tô màu trong bài. */
'use strict';
const READ_LIB = [
/* ---------------- TOPIK 2 ---------------- */
{ id: 'rl2-1', lv: 2, no: 1, kind: 'dlg', title: '식당에서 주문하기',
  text: `점원: 어서 오세요. 몇 분이세요?
투이: 두 명이에요. 창가 쪽 자리 있어요?
점원: 네, 이쪽으로 앉으세요. 메뉴판 여기 있습니다.
투이: 감사합니다. 여기는 뭐가 제일 맛있어요?
점원: 저희 가게는 불고기 정식이 제일 인기가 많아요. 반찬도 무한 리필이 돼요.
투이: 그럼 불고기 정식 두 개 주세요. 그런데 너무 맵지 않게 해 주실 수 있어요?
점원: 네, 그럼요. 불고기는 원래 안 매워요. 음료수는 뭘로 드릴까요?
투이: 물은 셀프예요?
점원: 네, 정수기는 저쪽에 있어요.
투이: 알겠습니다. 그리고 계산은 따로따로 할게요.
점원: 네, 식사 다 하시고 카운터에서 계산해 주세요. 맛있게 드세요!`,
  tv: ['Xin mời vào.', 'Quý khách đi mấy người ạ?', 'Hai người ạ.', 'Có chỗ cạnh cửa sổ không ạ?', 'Dạ có, mời ngồi bên này.', 'Thực đơn đây ạ.', 'Cảm ơn.', 'Ở đây món nào ngon nhất ạ?',
    'Quán chúng tôi món cơm phần bulgogi được ưa chuộng nhất.', 'Món ăn kèm cũng được lấy thêm thoải mái.', 'Vậy cho tôi hai phần cơm bulgogi.', 'Nhưng có thể làm đừng cay quá được không?',
    'Dạ, tất nhiên rồi.', 'Bulgogi vốn không cay.', 'Quý khách dùng đồ uống gì ạ?', 'Nước thì tự lấy ạ?', 'Dạ, máy lọc nước ở đằng kia.', 'Tôi biết rồi.', 'Và chúng tôi sẽ thanh toán riêng.',
    'Dạ, ăn xong quý khách thanh toán ở quầy nhé.', 'Chúc ngon miệng!'],
  nw: [{ w: '창가', vi: 'cạnh cửa sổ' }, { w: '정식', vi: 'cơm phần, set ăn' }, { w: '인기', vi: 'sự ưa chuộng' }, { w: '무한 리필', vi: 'lấy thêm không giới hạn' }, { w: '원래', vi: 'vốn dĩ, ban đầu' }, { w: '셀프', vi: 'tự phục vụ' }, { w: '정수기', vi: 'máy lọc nước' }, { w: '따로따로', vi: 'riêng từng người' }, { w: '계산하다', vi: 'thanh toán, tính tiền' }],
  qs: [
    { q: '투이 씨는 몇 명이 왔어요?', o: ['한 명', '두 명', '세 명', '네 명'], a: 1, expl: '“두 명이에요.”' },
    { q: '이 식당에서 인기가 제일 많은 음식은?', o: ['비빔밥', '김치찌개', '불고기 정식', '냉면'], a: 2, expl: '“불고기 정식이 제일 인기가 많아요.”' },
    { q: '물은 어떻게 마셔요?', o: ['점원이 가져다줘요', '돈을 내고 사요', '손님이 직접 가져와요', '물이 없어요'], a: 2, expl: '“물은 셀프예요?” — “네” → khách tự lấy ở máy lọc nước.' },
    { q: '대화의 내용과 같은 것을 고르세요.', o: ['반찬은 더 먹을 수 없어요.', '두 사람은 계산을 같이 해요.', '불고기는 맵지 않아요.', '창가 자리가 없어요.'], a: 2, expl: '“불고기는 원래 안 매워요.”' }
  ] },
{ id: 'rl2-2', lv: 2, no: 2, kind: 'dlg', title: '길을 물어볼 때',
  text: `마이: 저, 실례합니다. 혹시 이 근처에 우체국이 있어요?
아저씨: 우체국이요? 이 길로 쭉 가다가 사거리에서 왼쪽으로 가세요.
마이: 사거리에서 왼쪽이요? 여기에서 멀어요?
아저씨: 아니요, 걸어서 5분쯤 걸려요. 왼쪽으로 돌면 은행이 보일 거예요. 우체국은 은행 바로 옆 건물이에요.
마이: 아, 그렇군요. 그런데 우체국이 몇 시까지 해요?
아저씨: 보통 6시에 문을 닫아요. 지금 5시 반이니까 서두르는 게 좋겠어요.
마이: 큰일 났네요! 고향에 소포를 보내야 하거든요.
아저씨: 횡단보도를 건너면 지름길이 있어요. 그쪽으로 가면 더 빨라요.
마이: 정말 친절하시네요. 감사합니다!
아저씨: 천만에요. 조심해서 가세요.`,
  tv: ['Xin lỗi cho tôi hỏi.', 'Gần đây có bưu điện không ạ?', 'Bưu điện à?', 'Đi thẳng đường này rồi đến ngã tư thì rẽ trái.', 'Ngã tư rẽ trái ạ?', 'Từ đây có xa không ạ?',
    'Không, đi bộ mất khoảng 5 phút.', 'Rẽ trái là sẽ thấy ngân hàng.', 'Bưu điện là tòa nhà ngay cạnh ngân hàng.', 'À, ra vậy.', 'Mà bưu điện mở đến mấy giờ ạ?',
    'Thường 6 giờ là đóng cửa.', 'Bây giờ 5 giờ rưỡi rồi nên cô nên nhanh lên.', 'Chết rồi!', 'Tôi phải gửi bưu kiện về quê.', 'Băng qua vạch sang đường là có đường tắt.', 'Đi lối đó sẽ nhanh hơn.',
    'Chú thật tốt bụng.', 'Cảm ơn chú!', 'Không có gì.', 'Đi cẩn thận nhé.'],
  nw: [{ w: '실례하다', vi: 'làm phiền, thất lễ' }, { w: '쭉', vi: 'thẳng một mạch' }, { w: '사거리', vi: 'ngã tư' }, { w: '돌다', vi: 'rẽ, quay' }, { w: '서두르다', vi: 'vội vàng, khẩn trương' }, { w: '큰일 나다', vi: 'gay rồi, có chuyện lớn' }, { w: '소포', vi: 'bưu kiện' }, { w: '횡단보도', vi: 'vạch sang đường' }, { w: '지름길', vi: 'đường tắt' }, { w: '천만에요', vi: 'không có gì' }],
  qs: [
    { q: '마이 씨는 어디에 가려고 해요?', o: ['은행', '우체국', '병원', '지하철역'], a: 1, expl: '“이 근처에 우체국이 있어요?”' },
    { q: '우체국은 어디에 있어요?', o: ['사거리 오른쪽', '은행 바로 옆', '지하철역 앞', '횡단보도 뒤'], a: 1, expl: '“우체국은 은행 바로 옆 건물이에요.”' },
    { q: '마이 씨가 서둘러야 하는 이유는?', o: ['우체국이 곧 문을 닫아서', '비가 와서', '친구를 만나야 해서', '길을 몰라서'], a: 0, expl: 'Bưu điện đóng cửa lúc 6 giờ mà bây giờ đã 5 giờ rưỡi.' },
    { q: '‘지름길’의 뜻으로 알맞은 것은?', o: ['넓은 길', '더 빨리 갈 수 있는 길', '위험한 길', '차가 많은 길'], a: 1, expl: '지름길 = đường tắt, con đường đi nhanh hơn.' }
  ] },
{ id: 'rl2-3', lv: 2, no: 3, kind: 'mono', title: '처음 만든 김치찌개',
  text: `안녕하세요. 저는 베트남에서 온 린이에요. 지난 토요일에 저는 처음으로 김치찌개를 만들어 봤어요. 한국 친구 민지 씨가 요리 방법을 자세히 가르쳐 주었어요.
먼저 돼지고기와 잘 익은 김치를 냄비에 넣고 볶았어요. 그다음에 물을 붓고 푹 끓였어요. 물이 끓으면 두부와 파를 썰어서 넣어요. 마지막으로 간을 보고 소금을 조금 넣었어요.
그런데 실수로 소금을 너무 많이 넣어서 찌개가 꽤 짰어요. 저는 실망했지만 민지 씨는 물을 더 넣으면 괜찮다고 했어요. 물을 넣으니까 맛이 훨씬 좋아졌어요. 다음 주에는 된장찌개에 도전해 보고 싶어요.`,
  tv: ['Xin chào.', 'Tôi là Linh đến từ Việt Nam.', 'Thứ Bảy tuần trước lần đầu tiên tôi thử nấu canh kimchi.', 'Bạn Hàn Quốc Minji đã chỉ cách nấu rất chi tiết.',
    'Đầu tiên tôi cho thịt heo và kimchi chua kỹ vào nồi rồi xào.', 'Sau đó tôi đổ nước và đun thật kỹ.', 'Khi nước sôi thì thái đậu phụ và hành cho vào.', 'Cuối cùng tôi nếm thử rồi cho một chút muối.',
    'Nhưng do lỡ tay cho quá nhiều muối nên canh khá mặn.', 'Tôi thất vọng nhưng Minji bảo cho thêm nước là được.', 'Cho nước vào thì vị ngon hơn hẳn.', 'Tuần sau tôi muốn thử sức với canh tương đậu.'],
  nw: [{ w: '자세히', vi: 'chi tiết, tỉ mỉ' }, { w: '익다', vi: 'chín; (kimchi) lên men chua' }, { w: '볶다', vi: 'xào' }, { w: '붓다', vi: 'đổ, rót' }, { w: '푹', vi: '(đun, ngủ) kỹ, say' }, { w: '썰다', vi: 'thái, cắt' }, { w: '간을 보다', vi: 'nếm vị' }, { w: '실수로', vi: 'lỡ tay, do sơ suất' }, { w: '실망하다', vi: 'thất vọng' }, { w: '도전하다', vi: 'thử thách, thử sức' }],
  qs: [
    { q: '누가 요리 방법을 가르쳐 주었어요?', o: ['어머니', '요리 선생님', '한국 친구', '인터넷'], a: 2, expl: '“한국 친구 민지 씨가 요리 방법을 자세히 가르쳐 주었어요.”' },
    { q: '김치찌개를 만들 때 제일 먼저 한 일은?', o: ['물을 끓였어요', '두부를 넣었어요', '돼지고기와 김치를 볶았어요', '소금을 넣었어요'], a: 2, expl: '“먼저 돼지고기와 잘 익은 김치를 냄비에 넣고 볶았어요.”' },
    { q: '찌개가 짠 이유는 무엇이에요?', o: ['김치가 많아서', '소금을 너무 많이 넣어서', '물을 너무 많이 넣어서', '오래 끓여서'], a: 1, expl: '“실수로 소금을 너무 많이 넣어서 찌개가 꽤 짰어요.”' },
    { q: '‘도전해 보고 싶어요’와 뜻이 가까운 것은?', o: ['포기하고 싶어요', '처음으로 시도해 보고 싶어요', '사 먹고 싶어요', '가르쳐 주고 싶어요'], a: 1, expl: '도전하다 = thử sức với điều mới/khó.' }
  ] },
{ id: 'rl2-4', lv: 2, no: 4, kind: 'dlg', title: '옷 가게에서 교환하기',
  text: `직원: 안녕하세요. 무엇을 도와드릴까요?
하나: 어제 여기서 이 원피스를 샀는데요. 집에서 입어 보니까 사이즈가 좀 작아요.
직원: 아, 그러세요? 영수증 가지고 오셨어요?
하나: 네, 여기 있어요. 한 치수 큰 걸로 교환할 수 있을까요?
직원: 잠시만요. 확인해 보겠습니다. 죄송하지만 이 색깔은 큰 사이즈가 품절됐어요.
하나: 아, 그래요? 그럼 다른 색깔은 있어요?
직원: 네, 베이지색하고 남색은 있어요. 한번 입어 보시겠어요?
하나: 남색으로 입어 볼게요. 탈의실이 어디예요?
직원: 저쪽 거울 옆에 있습니다.
하나: 이건 딱 맞네요. 이걸로 바꿔 주세요.
직원: 네, 가격이 같으니까 추가 요금은 없습니다. 혹시 마음이 바뀌면 일주일 안에 환불도 가능해요.`,
  tv: ['Xin chào.', 'Tôi có thể giúp gì cho chị?', 'Hôm qua tôi đã mua chiếc váy này ở đây.', 'Về nhà mặc thử thì thấy cỡ hơi nhỏ.', 'À, vậy ạ?', 'Chị có mang hóa đơn không ạ?',
    'Có, đây ạ.', 'Tôi có thể đổi sang cỡ lớn hơn một số không?', 'Chị đợi một chút.', 'Tôi sẽ kiểm tra.', 'Xin lỗi chị, màu này cỡ lớn đã hết hàng rồi.', 'À, vậy à?', 'Thế có màu khác không?',
    'Dạ, có màu be và màu xanh navy.', 'Chị mặc thử một lần không ạ?', 'Tôi sẽ mặc thử màu xanh navy.', 'Phòng thử đồ ở đâu ạ?', 'Ở cạnh cái gương đằng kia ạ.', 'Cái này vừa khít luôn.', 'Đổi cho tôi cái này nhé.',
    'Dạ, giá như nhau nên không phải trả thêm.', 'Nếu chị đổi ý thì trong vòng một tuần cũng có thể hoàn tiền.'],
  nw: [{ w: '원피스', vi: 'váy liền' }, { w: '영수증', vi: 'hóa đơn' }, { w: '치수', vi: 'số đo, kích cỡ' }, { w: '교환하다', vi: 'đổi (hàng)' }, { w: '품절되다', vi: 'hết hàng' }, { w: '남색', vi: 'màu xanh navy' }, { w: '탈의실', vi: 'phòng thử đồ' }, { w: '딱 맞다', vi: 'vừa khít' }, { w: '추가 요금', vi: 'phụ phí' }, { w: '환불', vi: 'hoàn tiền' }],
  qs: [
    { q: '하나 씨는 왜 가게에 왔어요?', o: ['옷이 작아서 바꾸려고', '옷을 새로 사려고', '영수증을 받으려고', '친구를 만나려고'], a: 0, expl: '“사이즈가 좀 작아요… 큰 걸로 교환할 수 있을까요?”' },
    { q: '처음 산 색깔로 바꿀 수 없는 이유는?', o: ['영수증이 없어서', '큰 사이즈가 품절돼서', '가격이 달라서', '교환 기간이 지나서'], a: 1, expl: '“이 색깔은 큰 사이즈가 품절됐어요.”' },
    { q: '하나 씨는 결국 어떤 옷으로 바꿨어요?', o: ['베이지색 원피스', '남색 원피스', '작은 사이즈 원피스', '바꾸지 않았어요'], a: 1, expl: '“남색으로 입어 볼게요… 이걸로 바꿔 주세요.”' },
    { q: '대화의 내용과 같은 것을 고르세요.', o: ['하나 씨는 돈을 더 냈어요.', '일주일 안에 환불할 수 있어요.', '탈의실은 계산대 옆에 있어요.', '하나 씨는 영수증을 잃어버렸어요.'], a: 1, expl: '“일주일 안에 환불도 가능해요.”' }
  ] },
{ id: 'rl2-5', lv: 2, no: 5, kind: 'dlg', title: '병원에서',
  text: `의사: 어디가 불편해서 오셨어요?
민호: 어제부터 목이 아프고 기침이 많이 나요. 열도 좀 있는 것 같아요.
의사: 언제부터 그랬어요? 혹시 콧물도 나요?
민호: 그저께 비를 맞은 후부터 그랬어요. 콧물은 조금 나요.
의사: 입을 크게 벌려 보세요. 목이 많이 부었네요. 감기 몸살이에요.
민호: 내일 중요한 발표가 있는데 괜찮을까요?
의사: 약을 처방해 드릴 테니까 하루 세 번 식후 30분에 드세요. 그리고 오늘은 무리하지 말고 푹 쉬세요.
민호: 샤워해도 돼요?
의사: 따뜻한 물로 짧게 하는 건 괜찮아요. 찬 음료수나 술은 드시지 마세요.
민호: 네, 알겠습니다. 감사합니다.
의사: 사흘이 지나도 낫지 않으면 다시 오세요.`,
  tv: ['Anh thấy khó chịu ở đâu mà đến khám?', 'Từ hôm qua tôi đau họng và ho nhiều.', 'Hình như tôi cũng hơi sốt.', 'Bị từ khi nào?', 'Có sổ mũi không?', 'Từ sau hôm kia bị dính mưa thì bị vậy.', 'Mũi thì chảy một chút.',
    'Anh há miệng to ra nào.', 'Họng sưng nhiều quá.', 'Anh bị cảm, mệt mỏi đau nhức người.', 'Mai tôi có buổi thuyết trình quan trọng, có sao không ạ?',
    'Tôi sẽ kê thuốc, anh uống ngày ba lần, 30 phút sau bữa ăn.', 'Và hôm nay đừng gắng sức, hãy nghỉ ngơi cho thật khỏe.', 'Tôi tắm được không ạ?', 'Tắm nhanh bằng nước ấm thì được.', 'Đừng uống đồ uống lạnh hay rượu.',
    'Vâng, tôi hiểu rồi.', 'Cảm ơn bác sĩ.', 'Nếu sau ba ngày vẫn không khỏi thì anh quay lại nhé.'],
  nw: [{ w: '불편하다', vi: 'khó chịu, bất tiện' }, { w: '기침', vi: 'ho' }, { w: '콧물', vi: 'nước mũi, sổ mũi' }, { w: '그저께', vi: 'hôm kia' }, { w: '벌리다', vi: 'mở, há (miệng)' }, { w: '붓다', vi: 'sưng' }, { w: '몸살', vi: 'mệt mỏi đau nhức người' }, { w: '처방하다', vi: 'kê đơn' }, { w: '식후', vi: 'sau bữa ăn' }, { w: '무리하다', vi: 'quá sức, gắng sức' }, { w: '사흘', vi: 'ba ngày' }],
  qs: [
    { q: '민호 씨가 아픈 곳이 아닌 것은?', o: ['목', '열', '기침', '배'], a: 3, expl: 'Minho đau họng, ho, hơi sốt, sổ mũi — không nói đau bụng.' },
    { q: '민호 씨는 왜 감기에 걸렸어요?', o: ['찬 음료수를 많이 마셔서', '비를 맞아서', '잠을 못 자서', '발표 준비를 해서'], a: 1, expl: '“그저께 비를 맞은 후부터 그랬어요.”' },
    { q: '약은 언제 먹어야 해요?', o: ['자기 전에 한 번', '식사 전에 두 번', '식후 30분에 하루 세 번', '아플 때만'], a: 2, expl: '“하루 세 번 식후 30분에 드세요.”' },
    { q: '의사가 한 말과 같은 것은?', o: ['샤워를 절대 하지 마세요.', '내일 발표를 하지 마세요.', '사흘 후에도 아프면 다시 오세요.', '술은 조금 마셔도 돼요.'], a: 2, expl: '“사흘이 지나도 낫지 않으면 다시 오세요.”' }
  ] },
/* ---------------- TOPIK 3 ---------------- */
{ id: 'rl3-1', lv: 3, no: 1, kind: 'mono', title: '혼자 떠난 첫 여행',
  text: `저는 작년 가을에 처음으로 혼자 부산 여행을 다녀왔습니다. 원래 친구와 같이 가기로 했는데 친구가 갑자기 출장을 가게 되어서 혼자 떠날 수밖에 없었습니다.
처음에는 솔직히 걱정이 많았습니다. 길을 잃으면 어떡하나, 혼자 밥을 먹으면 어색하지 않을까 하는 생각이 들었기 때문입니다. 그래서 출발하기 전에 숙소와 기차표를 미리 예약하고 가족에게 일정을 알려 두었습니다.
막상 도착해 보니 걱정했던 것과 달리 아주 자유로웠습니다. 다른 사람의 눈치를 볼 필요 없이 가고 싶은 곳에 가고, 먹고 싶은 것을 먹었습니다. 게스트하우스에서는 여러 나라에서 온 여행객들과 친해져서 지금도 연락을 주고받고 있습니다.
이번 여행을 통해 저는 혼자서도 충분히 즐거울 수 있다는 자신감을 얻었습니다. 다음에는 좀 더 먼 곳으로 떠나 보려고 합니다.`,
  tv: ['Mùa thu năm ngoái lần đầu tiên tôi đi du lịch Busan một mình.', 'Ban đầu tôi định đi cùng bạn, nhưng bạn đột nhiên phải đi công tác nên tôi đành phải đi một mình.',
    'Lúc đầu thật lòng tôi rất lo.', 'Vì tôi cứ nghĩ lỡ lạc đường thì sao, ăn cơm một mình có ngại không.', 'Vì vậy trước khi xuất phát tôi đặt trước chỗ ở và vé tàu, rồi báo lịch trình cho gia đình.',
    'Đến nơi rồi mới thấy, khác với những gì tôi lo, mọi thứ rất tự do.', 'Không cần để ý ánh mắt người khác, tôi đi những nơi mình muốn và ăn những món mình thích.', 'Ở nhà nghỉ, tôi làm quen với du khách từ nhiều nước và đến giờ vẫn còn liên lạc với nhau.',
    'Qua chuyến đi này, tôi có được sự tự tin rằng một mình cũng có thể vui trọn vẹn.', 'Lần sau tôi định thử đi đến nơi xa hơn.'],
  nw: [{ w: '출장', vi: 'công tác' }, { w: '-(으)ㄹ 수밖에 없다', vi: 'đành phải, không còn cách nào khác' }, { w: '솔직히', vi: 'thành thật mà nói' }, { w: '어색하다', vi: 'ngượng ngùng, không tự nhiên' }, { w: '막상', vi: 'khi thực sự (làm)' }, { w: '자유롭다', vi: 'tự do' }, { w: '눈치를 보다', vi: 'để ý sắc mặt người khác' }, { w: '여행객', vi: 'du khách' }, { w: '주고받다', vi: 'trao đổi qua lại' }, { w: '자신감', vi: 'sự tự tin' }],
  qs: [
    { q: '이 사람이 혼자 여행을 가게 된 이유는?', o: ['혼자 가는 것을 좋아해서', '친구가 출장을 가게 되어서', '가족이 바빠서', '여행비를 아끼려고'], a: 1, expl: '“친구가 갑자기 출장을 가게 되어서 혼자 떠날 수밖에 없었습니다.”' },
    { q: '여행 전에 이 사람이 한 일이 아닌 것은?', o: ['숙소 예약', '기차표 예약', '가족에게 일정 알리기', '여행객과 연락하기'], a: 3, expl: 'Liên lạc với du khách là việc xảy ra SAU khi gặp ở nhà nghỉ.' },
    { q: '‘막상 도착해 보니’에서 ‘막상’의 뜻으로 알맞은 것은?', o: ['실제로 그 상황이 되니', '빨리', '다시', '일부러'], a: 0, expl: '막상 = khi thực sự đối mặt/làm việc đó.' },
    { q: '이 글의 내용과 같은 것을 고르세요.', o: ['여행 중에 계속 불편했다.', '게스트하우스에서 만난 사람들과 지금도 연락한다.', '다시는 혼자 여행하지 않을 것이다.', '여행지는 제주도였다.'], a: 1, expl: '“지금도 연락을 주고받고 있습니다.”' }
  ] },
{ id: 'rl3-2', lv: 3, no: 2, kind: 'dlg', title: '이사할 집 구하기',
  text: `수아: 요즘 왜 이렇게 피곤해 보여? 무슨 일 있어?
지훈: 다음 달에 계약이 끝나서 이사할 집을 알아보고 있거든. 주말마다 부동산에 다니느라 정신이 없어.
수아: 아, 그렇구나. 마음에 드는 집은 찾았어?
지훈: 어제 본 원룸이 괜찮긴 했는데 회사에서 너무 멀어. 지하철을 두 번이나 갈아타야 해.
수아: 출퇴근 시간이 길면 금방 지칠 텐데. 다른 조건은 어때?
지훈: 보증금은 적당한데 관리비가 생각보다 비싸더라고. 대신 햇빛이 잘 들고 주변이 조용해.
수아: 그럼 회사 근처에 있는 오피스텔도 한번 알아봐. 월세는 조금 더 비싸도 교통비랑 시간을 아낄 수 있잖아.
지훈: 그 생각은 못 했네. 그런데 계약할 때 특히 주의해야 할 게 있을까?
수아: 계약서에 집주인 이름이 맞는지 꼭 확인하고, 수리는 누가 해 주는지도 미리 물어봐.
지훈: 고마워. 덕분에 큰 도움이 됐어. 이사하면 집들이에 꼭 초대할게!`,
  tv: ['Dạo này sao trông cậu mệt mỏi thế?', 'Có chuyện gì à?', 'Tháng sau hết hợp đồng nên tớ đang tìm nhà để chuyển.', 'Cuối tuần nào cũng đi văn phòng bất động sản nên bận tối mắt.', 'À, ra vậy.', 'Đã tìm được nhà ưng ý chưa?',
    'Phòng studio xem hôm qua cũng được, nhưng xa công ty quá.', 'Phải đổi tàu điện ngầm những hai lần.', 'Thời gian đi làm mà dài thì sẽ nhanh kiệt sức đấy.', 'Còn các điều kiện khác thì sao?',
    'Tiền đặt cọc thì vừa phải nhưng phí quản lý đắt hơn tớ nghĩ.', 'Bù lại nắng chiếu vào tốt và xung quanh yên tĩnh.', 'Vậy cậu thử tìm cả officetel gần công ty xem.', 'Tiền thuê tháng có đắt hơn một chút nhưng tiết kiệm được tiền đi lại và thời gian mà.',
    'Tớ không nghĩ ra điều đó.', 'Mà khi ký hợp đồng có gì cần đặc biệt chú ý không?', 'Nhất định phải kiểm tra tên chủ nhà trên hợp đồng có đúng không, và hỏi trước xem ai sẽ sửa chữa khi hỏng hóc.',
    'Cảm ơn cậu.', 'Nhờ cậu mà tớ được giúp rất nhiều.', 'Chuyển nhà xong nhất định tớ sẽ mời cậu đến tiệc tân gia!'],
  nw: [{ w: '계약', vi: 'hợp đồng' }, { w: '부동산', vi: 'bất động sản; văn phòng môi giới nhà' }, { w: '정신이 없다', vi: 'bận tối mắt, rối tung' }, { w: '갈아타다', vi: 'đổi (xe, tàu)' }, { w: '출퇴근', vi: 'đi làm và tan làm' }, { w: '지치다', vi: 'kiệt sức' }, { w: '보증금', vi: 'tiền đặt cọc' }, { w: '관리비', vi: 'phí quản lý' }, { w: '월세', vi: 'tiền thuê tháng' }, { w: '집주인', vi: 'chủ nhà' }, { w: '집들이', vi: 'tiệc tân gia' }],
  qs: [
    { q: '지훈 씨가 요즘 피곤한 이유는?', o: ['회사 일이 많아서', '주말마다 집을 보러 다녀서', '이사를 이미 해서', '잠을 못 자서'], a: 1, expl: '“주말마다 부동산에 다니느라 정신이 없어.”' },
    { q: '어제 본 원룸의 단점은 무엇입니까?', o: ['햇빛이 안 들어온다', '주변이 시끄럽다', '회사에서 너무 멀다', '보증금이 너무 비싸다'], a: 2, expl: '“회사에서 너무 멀어. 지하철을 두 번이나 갈아타야 해.”' },
    { q: '수아 씨가 오피스텔을 추천한 이유는?', o: ['월세가 싸서', '교통비와 시간을 아낄 수 있어서', '집들이를 하기 좋아서', '관리비가 없어서'], a: 1, expl: '“월세는 조금 더 비싸도 교통비랑 시간을 아낄 수 있잖아.”' },
    { q: '계약할 때 주의할 점으로 대화에 나온 것은?', o: ['집주인 이름을 확인한다', '보증금을 먼저 보낸다', '이사 날짜를 바꾼다', '친구와 함께 계약한다'], a: 0, expl: '“계약서에 집주인 이름이 맞는지 꼭 확인하고…”' }
  ] },
{ id: 'rl3-3', lv: 3, no: 3, kind: 'mono', title: '첫 면접을 보던 날',
  text: `지난주 목요일, 저는 한국 회사에서 처음으로 면접을 봤습니다. 면접 전날 밤에는 너무 긴장해서 잠을 거의 못 잤습니다.
면접장에 들어가니 면접관 세 분이 앉아 계셨습니다. 먼저 간단하게 자기소개를 했는데, 미리 연습한 덕분에 생각보다 자연스럽게 말할 수 있었습니다. 그런데 "우리 회사에 지원한 동기가 무엇입니까?"라는 질문을 받았을 때 갑자기 머릿속이 하얘졌습니다.
잠시 숨을 고른 후, 저는 솔직하게 대답하기로 했습니다. 베트남과 한국을 연결하는 일을 하고 싶다는 제 꿈과 그동안 쌓은 경험을 차분하게 설명했습니다. 면접관 한 분이 고개를 끄덕이시는 것을 보고 조금 안심이 되었습니다.
결과는 아직 모르지만 후회는 없습니다. 이번 경험을 통해 완벽하게 준비하는 것보다 진심을 전하는 것이 더 중요하다는 것을 배웠습니다.`,
  tv: ['Thứ Năm tuần trước, lần đầu tiên tôi đi phỏng vấn ở một công ty Hàn Quốc.', 'Đêm trước buổi phỏng vấn tôi căng thẳng đến mức gần như không ngủ được.',
    'Bước vào phòng phỏng vấn thì có ba người phỏng vấn đang ngồi.', 'Đầu tiên tôi giới thiệu bản thân ngắn gọn, nhờ đã luyện trước nên tôi nói tự nhiên hơn mình nghĩ.', 'Nhưng khi nhận câu hỏi “Động cơ ứng tuyển vào công ty chúng tôi là gì?”, đầu óc tôi bỗng trống rỗng.',
    'Sau khi lấy lại hơi thở một lúc, tôi quyết định trả lời thật lòng.', 'Tôi bình tĩnh giải thích ước mơ muốn làm công việc kết nối Việt Nam và Hàn Quốc, cùng những kinh nghiệm tích lũy được.', 'Thấy một người phỏng vấn gật đầu, tôi thấy yên tâm hơn một chút.',
    'Kết quả thì tôi chưa biết nhưng tôi không hối tiếc.', 'Qua trải nghiệm này tôi học được rằng truyền đạt sự chân thành quan trọng hơn chuẩn bị hoàn hảo.'],
  nw: [{ w: '면접', vi: 'phỏng vấn' }, { w: '긴장하다', vi: 'căng thẳng, hồi hộp' }, { w: '면접관', vi: 'người phỏng vấn' }, { w: '지원하다', vi: 'ứng tuyển' }, { w: '동기', vi: 'động cơ' }, { w: '머릿속이 하얘지다', vi: 'đầu óc trống rỗng' }, { w: '숨을 고르다', vi: 'lấy lại hơi thở' }, { w: '쌓다', vi: 'tích lũy, xây' }, { w: '차분하다', vi: 'bình tĩnh, điềm đạm' }, { w: '끄덕이다', vi: 'gật đầu' }, { w: '진심', vi: 'sự chân thành' }],
  qs: [
    { q: '면접 전날 이 사람은 어땠습니까?', o: ['푹 잤다', '긴장해서 거의 못 잤다', '친구를 만났다', '면접을 취소했다'], a: 1, expl: '“너무 긴장해서 잠을 거의 못 잤습니다.”' },
    { q: '이 사람이 당황한 질문은 무엇입니까?', o: ['자기소개', '지원 동기', '희망 월급', '취미'], a: 1, expl: '“지원한 동기가 무엇입니까?” → 머릿속이 하얘졌습니다.' },
    { q: '‘머릿속이 하얘졌다’의 뜻으로 알맞은 것은?', o: ['기분이 좋아졌다', '아무 생각도 나지 않았다', '머리가 아팠다', '잠이 왔다'], a: 1, expl: 'Thành ngữ: đầu óc trống rỗng, không nghĩ ra gì.' },
    { q: '이 사람이 면접을 통해 배운 것은?', o: ['완벽한 준비가 가장 중요하다', '진심을 전하는 것이 더 중요하다', '면접은 어렵지 않다', '자기소개는 필요 없다'], a: 1, expl: 'Câu cuối: “진심을 전하는 것이 더 중요하다는 것을 배웠습니다.”' }
  ] },
{ id: 'rl3-4', lv: 3, no: 4, kind: 'dlg', title: '휴대폰 수리 맡기기',
  text: `직원: 어서 오세요. 어떤 문제로 오셨어요?
리나: 휴대폰을 떨어뜨렸는데 화면에 금이 갔어요. 그리고 터치도 잘 안 돼요.
직원: 한번 볼게요. 액정이 깨졌네요. 액정을 교체하셔야 할 것 같습니다.
리나: 수리비는 얼마나 나올까요?
직원: 보증 기간이 지나서 무상 수리는 어렵고요, 액정 교체는 15만 원 정도 듭니다.
리나: 생각보다 비싸네요. 혹시 보험에 가입되어 있으면 할인이 되나요?
직원: 네, 휴대폰 보험에 가입하셨다면 수리비의 일부를 돌려받으실 수 있어요. 수리 후에 영수증을 보험사에 제출하시면 됩니다.
리나: 다행이네요. 수리하는 데 시간이 얼마나 걸려요?
직원: 부품이 있어서 한 시간이면 충분합니다. 그런데 수리하기 전에 중요한 자료는 미리 백업해 두시는 게 좋아요.
리나: 사진이 많아서 걱정했는데 어제 백업해 뒀어요. 그럼 맡기고 갈게요.
직원: 네, 끝나면 문자로 연락드리겠습니다.`,
  tv: ['Xin mời vào.', 'Chị đến vì vấn đề gì ạ?', 'Tôi làm rơi điện thoại nên màn hình bị nứt.', 'Và cảm ứng cũng không nhạy.', 'Để tôi xem thử.', 'Màn hình LCD bị vỡ rồi.', 'Có lẽ chị phải thay màn hình.',
    'Phí sửa chữa khoảng bao nhiêu ạ?', 'Vì đã hết thời hạn bảo hành nên khó sửa miễn phí, thay màn hình tốn khoảng 150 nghìn won.', 'Đắt hơn tôi nghĩ.', 'Nếu có tham gia bảo hiểm thì có được giảm không ạ?',
    'Dạ, nếu chị đã mua bảo hiểm điện thoại thì có thể nhận lại một phần phí sửa chữa.', 'Sửa xong chị nộp hóa đơn cho công ty bảo hiểm là được.', 'May quá.', 'Sửa mất bao lâu ạ?',
    'Có sẵn linh kiện nên một tiếng là đủ.', 'Nhưng trước khi sửa, chị nên sao lưu trước những dữ liệu quan trọng.', 'Ảnh nhiều nên tôi đã lo, nhưng hôm qua tôi đã sao lưu rồi.', 'Vậy tôi gửi máy lại rồi đi nhé.', 'Dạ, sửa xong tôi sẽ nhắn tin báo chị.'],
  nw: [{ w: '떨어뜨리다', vi: 'làm rơi' }, { w: '금이 가다', vi: 'bị nứt' }, { w: '액정', vi: 'màn hình (LCD)' }, { w: '교체하다', vi: 'thay thế' }, { w: '수리비', vi: 'phí sửa chữa' }, { w: '보증 기간', vi: 'thời hạn bảo hành' }, { w: '무상', vi: 'miễn phí' }, { w: '보험', vi: 'bảo hiểm' }, { w: '제출하다', vi: 'nộp' }, { w: '부품', vi: 'linh kiện' }, { w: '백업하다', vi: 'sao lưu' }, { w: '맡기다', vi: 'gửi, giao cho' }],
  qs: [
    { q: '리나 씨의 휴대폰에 생긴 문제는?', o: ['배터리가 빨리 닳는다', '화면이 깨지고 터치가 잘 안 된다', '소리가 안 나온다', '충전이 안 된다'], a: 1, expl: '“화면에 금이 갔어요. 그리고 터치도 잘 안 돼요.”' },
    { q: '무상 수리를 받을 수 없는 이유는?', o: ['보험이 없어서', '보증 기간이 지나서', '부품이 없어서', '영수증이 없어서'], a: 1, expl: '“보증 기간이 지나서 무상 수리는 어렵고요.”' },
    { q: '수리비 일부를 돌려받으려면 어떻게 해야 합니까?', o: ['수리 센터에 다시 온다', '영수증을 보험사에 제출한다', '문자를 보낸다', '휴대폰을 새로 산다'], a: 1, expl: '“영수증을 보험사에 제출하시면 됩니다.”' },
    { q: '대화의 내용과 같은 것을 고르세요.', o: ['수리는 하루가 걸린다.', '리나 씨는 자료를 백업하지 않았다.', '수리가 끝나면 문자로 알려 준다.', '액정 교체는 5만 원이다.'], a: 2, expl: '“끝나면 문자로 연락드리겠습니다.”' }
  ] },
{ id: 'rl3-5', lv: 3, no: 5, kind: 'dlg', title: '중고 거래로 물건 사기',
  text: `민수: 안녕하세요. 중고 거래 앱에 자전거 올리신 분 맞으시죠?
판매자: 네, 맞아요. 연락 주셔서 감사합니다. 한번 직접 보세요.
민수: 사진보다 상태가 훨씬 좋네요. 얼마나 타셨어요?
판매자: 1년 정도 탔는데 주로 주말에만 타서 거의 새것이나 마찬가지예요. 이사를 가게 돼서 어쩔 수 없이 파는 거예요.
민수: 혹시 고장 난 곳은 없나요?
판매자: 지난달에 타이어를 새로 갈았고 브레이크도 점검을 받았어요. 한번 타 보셔도 돼요.
민수: 타 보니까 정말 좋네요. 그런데 가격을 조금만 깎아 주실 수 있을까요? 학생이라서 좀 부담이 돼서요.
판매자: 음, 원래 15만 원인데 바로 가져가시면 13만 원에 드릴게요.
민수: 정말요? 감사합니다! 계좌 이체로 보내 드려도 될까요?
판매자: 네, 물건 확인하셨으니까 지금 보내 주시면 돼요. 헬멧은 서비스로 드릴게요.
민수: 와, 덕분에 좋은 거래를 했네요. 잘 탈게요!`,
  tv: ['Xin chào.', 'Anh có phải người đăng xe đạp lên ứng dụng mua bán đồ cũ không ạ?', 'Vâng, đúng rồi.', 'Cảm ơn anh đã liên lạc.', 'Anh xem trực tiếp thử đi.', 'Tình trạng còn tốt hơn trong ảnh nhiều.', 'Anh đã đi bao lâu rồi ạ?',
    'Tôi đi khoảng một năm, nhưng chủ yếu chỉ đi cuối tuần nên gần như mới.', 'Tôi phải chuyển nhà nên đành bán thôi.', 'Có chỗ nào bị hỏng không ạ?',
    'Tháng trước tôi mới thay lốp và cũng đã kiểm tra phanh.', 'Anh cứ đi thử một lần cũng được.', 'Đi thử thấy thật sự tốt.', 'Nhưng anh có thể bớt giá cho em một chút được không?', 'Em là sinh viên nên hơi nặng gánh.',
    'Ừm, giá gốc là 150 nghìn won, nếu lấy luôn thì tôi để 130 nghìn won.', 'Thật ạ?', 'Cảm ơn anh!', 'Em chuyển khoản cho anh được không ạ?', 'Được, anh đã kiểm tra hàng rồi nên giờ chuyển là được.', 'Mũ bảo hiểm tôi tặng kèm luôn.',
    'Wow, nhờ anh mà em có một giao dịch tốt.', 'Em sẽ đi cẩn thận ạ!'],
  nw: [{ w: '중고', vi: 'đồ cũ, hàng đã qua sử dụng' }, { w: '거래', vi: 'giao dịch' }, { w: '상태', vi: 'tình trạng' }, { w: '마찬가지', vi: 'cũng như nhau' }, { w: '어쩔 수 없이', vi: 'đành phải' }, { w: '갈다', vi: 'thay (lốp, pin)' }, { w: '점검', vi: 'kiểm tra' }, { w: '깎다', vi: 'bớt giá; gọt' }, { w: '부담', vi: 'gánh nặng' }, { w: '계좌 이체', vi: 'chuyển khoản' }, { w: '서비스', vi: '(đồ) tặng kèm' }],
  qs: [
    { q: '판매자가 자전거를 파는 이유는?', o: ['새 자전거를 사서', '이사를 가게 되어서', '자전거가 고장 나서', '돈이 필요해서'], a: 1, expl: '“이사를 가게 돼서 어쩔 수 없이 파는 거예요.”' },
    { q: '자전거의 상태에 대한 설명으로 맞는 것은?', o: ['사진보다 나쁘다', '브레이크가 고장 났다', '타이어를 최근에 갈았다', '매일 탔다'], a: 2, expl: '“지난달에 타이어를 새로 갈았고…”' },
    { q: '민수 씨는 자전거를 얼마에 샀습니까?', o: ['10만 원', '13만 원', '15만 원', '18만 원'], a: 1, expl: '“바로 가져가시면 13만 원에 드릴게요.”' },
    { q: '‘헬멧은 서비스로 드릴게요’의 뜻은?', o: ['헬멧을 수리해 준다', '헬멧을 무료로 준다', '헬멧을 빌려준다', '헬멧을 비싸게 판다'], a: 1, expl: '서비스 (trong mua bán) = tặng kèm miễn phí.' }
  ] }
];
