/* ===== Ngữ pháp có sẵn (Claude soạn theo sách 서울대 한국어 2A/2B — TOPIK 2) =====
   Mỗi dòng: bài | ngữ pháp | ý nghĩa | cách kết hợp | giải thích | ví dụ 1 | dịch 1 | ví dụ 2 | dịch 2 | ví dụ 3 | dịch 3
   Trong ví dụ, phần ngữ pháp đặt trong [ ]. */
'use strict';
const GRAM_LIB_TXT = {
2: `
1|N(이)라고 하다|Gọi là…, tên là…|Danh từ có patchim + 이라고 하다 · không patchim + 라고 하다|Dùng để giới thiệu tên hoặc cho biết một vật được gọi là gì. Câu hỏi thường gặp: 이름이 뭐라고 해요? / 한국어로 뭐라고 해요?|제 이름은 투안[이라고 해요].|Tên tôi là Tuấn.|이 과일을 한국어로 '배'[라고 해요].|Loại quả này tiếng Hàn gọi là 'bae' (lê).|이건 한국어로 뭐[라고 해요]?|Cái này tiếng Hàn gọi là gì?
1|V-(으)려고|Để…, định… (mục đích)|Gốc không patchim / ㄹ + -려고 · có patchim + -으려고|Vế trước là mục đích của hành động ở vế sau. Vế sau không dùng mệnh lệnh, đề nghị (-(으)세요, -(으)ㅂ시다). Dùng được với mọi động từ ở vế sau (khác -(으)러 chỉ đi với 가다/오다).|한국 회사에 [취직하려고] 한국어를 배워요.|Tôi học tiếng Hàn để xin việc ở công ty Hàn.|책을 [읽으려고] 도서관에 갔어요.|Tôi đến thư viện để đọc sách.|여름에 [여행하려고] 돈을 모으고 있어요.|Tôi đang tiết kiệm tiền để đi du lịch vào mùa hè.
1|V-거나|Hoặc (làm A) hoặc (làm B)|Gốc động từ/tính từ + -거나|Nối hai hành động/trạng thái và chọn một trong hai. Thì đặt ở cuối câu.|주말에는 영화를 [보거나] 쇼핑을 해요.|Cuối tuần tôi xem phim hoặc đi mua sắm.|피곤하면 음악을 [듣거나] 잠을 자요.|Mệt thì tôi nghe nhạc hoặc ngủ.|모르는 단어는 사전을 [찾거나] 선생님께 물어보세요.|Từ nào không biết thì tra từ điển hoặc hỏi thầy cô nhé.
1|N(이)나|Hoặc (giữa hai danh từ)|Danh từ có patchim + 이나 · không patchim + 나|Chọn một trong hai danh từ. Giống -거나 nhưng gắn sau danh từ.|아침에 [빵이나] 과일을 먹어요.|Buổi sáng tôi ăn bánh mì hoặc trái cây.|[주스나] 커피를 마실래요?|Bạn uống nước ép hay cà phê?|[토요일이나] 일요일에 만나요.|Gặp nhau vào thứ Bảy hoặc Chủ nhật nhé.
2|V-는 것|Việc… (danh từ hoá động từ)|Gốc động từ + -는 것 (văn nói: -는 거)|Biến động từ thành danh từ để làm chủ ngữ, tân ngữ: 취미는 -는 것이에요, -는 것을 좋아하다.|제 취미는 사진을 [찍는 것이에요].|Sở thích của tôi là chụp ảnh.|저는 노래 [부르는 것을] 좋아해요.|Tôi thích hát.|한국어로 [말하는 것이] 어려워요.|Nói bằng tiếng Hàn thì khó.
2|V-(으)ㄹ 줄 알다/모르다|Biết / không biết (cách) làm gì|Gốc không patchim + -ㄹ 줄 알다 · có patchim + -을 줄 알다 (ㄹ: 만들 줄)|Nói về khả năng có được nhờ học hoặc luyện tập: biết bơi, biết lái xe, biết nấu ăn…|저는 수영을 [할 줄 알아요].|Tôi biết bơi.|스키를 [탈 줄 몰라요].|Tôi không biết trượt tuyết.|김치를 [만들 줄 알아요]?|Bạn có biết làm kimchi không?
2|V-(으)ㄴ N|Định ngữ quá khứ của động từ (… đã …)|Gốc không patchim + -ㄴ · có patchim + -은 · ㄹ rơi: 만들다 → 만든|Bổ nghĩa cho danh từ phía sau bằng một hành động đã xảy ra.|어제 [본] 영화가 재미있었어요.|Bộ phim tôi xem hôm qua hay lắm.|이건 제가 [만든] 케이크예요.|Đây là cái bánh tôi đã làm.|지난주에 [읽은] 책 이름이 뭐예요?|Cuốn sách bạn đọc tuần trước tên là gì?
2|A/V-지 않다|Không (phủ định dài)|Gốc + -지 않다|Phủ định động từ, tính từ; nghĩa như 안 + V nhưng trang trọng hơn và dùng tự nhiên với từ dài (공부하다…).|저는 술을 [마시지 않아요].|Tôi không uống rượu.|오늘은 [춥지 않아요].|Hôm nay không lạnh.|요즘은 별로 [바쁘지 않아요].|Dạo này tôi không bận lắm.
3|V-아/어 보다|Thử làm / đã từng làm|Gốc có ㅏ,ㅗ + -아 보다 · gốc khác + -어 보다 · 하다 → 해 보다|(1) Thử làm gì: -아/어 보세요 (hãy thử), -아/어 볼게요. (2) Kinh nghiệm: -아/어 봤어요 (đã từng). Không dùng với 보다 thành 봐 보다.|이 옷을 한번 [입어 보세요].|Chị mặc thử cái áo này xem.|한국 음식을 [먹어 봤어요]?|Bạn đã ăn thử đồ ăn Hàn chưa?|저도 제주도에 [가 보고 싶어요].|Tôi cũng muốn đi Jeju thử.
3|N 동안|Trong suốt (khoảng thời gian)|Danh từ chỉ thời gian + 동안 · động từ: V-는 동안|Chỉ khoảng thời gian một hành động kéo dài.|[방학 동안] 고향에 다녀왔어요.|Trong kỳ nghỉ tôi đã về quê.|[한 시간 동안] 운동했어요.|Tôi đã tập thể dục trong một tiếng.|제가 [요리하는 동안] 청소 좀 해 줄래요?|Trong lúc tôi nấu ăn, bạn dọn dẹp giúp được không?
3|A-(으)ㄴ데/V-는데/N인데 (1)|…mà/nên… (nêu bối cảnh)|Tính từ + -(으)ㄴ데 · động từ, 있다/없다 + -는데 · danh từ + 인데|Nêu tình huống, bối cảnh trước khi nói điều chính (đề nghị, hỏi, mệnh lệnh…).|날씨가 [좋은데] 산책할까요?|Trời đẹp, mình đi dạo nhé?|내일 시험이 [있는데] 같이 공부해요.|Mai có bài thi, mình cùng học nhé.|저는 [학생인데] 할인이 돼요?|Tôi là học sinh, có được giảm giá không?
3|V-(으)ㄹ N|Định ngữ tương lai (… sẽ …)|Gốc không patchim + -ㄹ · có patchim + -을|Bổ nghĩa cho danh từ bằng hành động chưa xảy ra, dự định: 할 일, 먹을 음식, 갈 곳.|오늘 [할] 일이 많아요.|Hôm nay có nhiều việc phải làm.|주말에 [만날] 친구가 있어요.|Cuối tuần tôi có bạn sẽ gặp.|파티에서 [먹을] 음식을 샀어요.|Tôi đã mua đồ ăn để ăn ở bữa tiệc.
4|A-(으)ㄴ/V-는/N인 것 같다|Hình như…, có lẽ… (hiện tại)|Tính từ + -(으)ㄴ 것 같다 · động từ + -는 것 같다 · danh từ + 인 것 같다|Phỏng đoán điều đang xảy ra dựa trên điều thấy, nghe; cũng dùng để nói ý kiến của mình một cách mềm mỏng.|밖에 비가 [오는 것 같아요].|Hình như ngoài trời đang mưa.|이 옷이 좀 [작은 것 같아요].|Cái áo này có vẻ hơi nhỏ.|저 사람이 [선생님인 것 같아요].|Người kia có lẽ là giáo viên.
4|N보다 (더)|Hơn… (so sánh)|Danh từ + 보다 (+ 더)|So sánh: A는 B보다 (더) + tính từ. 보다 gắn sau vật được đem ra so.|지하철이 [버스보다] 빨라요.|Tàu điện ngầm nhanh hơn xe buýt.|오늘이 [어제보다] 더 추워요.|Hôm nay lạnh hơn hôm qua.|저는 [커피보다] 차를 더 좋아해요.|Tôi thích trà hơn cà phê.
4|-았/었으면 좋겠다|Ước gì…, mong là…|Gốc có ㅏ,ㅗ + -았으면 좋겠다 · gốc khác + -었으면 · 하다 → 했으면|Diễn tả mong ước, hy vọng (của mình) về điều chưa xảy ra.|주말에 날씨가 [좋았으면 좋겠어요].|Mong là cuối tuần trời đẹp.|빨리 방학이 [됐으면 좋겠어요].|Ước gì sớm được nghỉ hè.|한국어를 잘[했으면 좋겠어요].|Ước gì tôi giỏi tiếng Hàn.
5|-(으)ㄹ까요? (phỏng đoán)|Liệu… không nhỉ?|Gốc không patchim + -ㄹ까요 · có patchim + -을까요 · quá khứ -았/었을까요|Hỏi ý kiến người nghe về một phỏng đoán. Trả lời bằng -(으)ㄹ 거예요.|내일 비가 [올까요]?|Mai liệu có mưa không nhỉ?|이 식당 음식이 [맛있을까요]?|Đồ ăn quán này liệu có ngon không?|민수 씨가 벌써 [도착했을까요]?|Minsu đã đến nơi chưa nhỉ?
5|-(으)ㄹ 거예요 (phỏng đoán)|Chắc là sẽ…|Gốc không patchim + -ㄹ 거예요 · có patchim + -을 거예요|Ngoài nghĩa dự định (1A), còn dùng để phỏng đoán về người khác/sự việc.|내일은 날씨가 [추울 거예요].|Mai chắc trời sẽ lạnh.|지금 출발하면 늦지 [않을 거예요].|Đi bây giờ thì chắc không muộn đâu.|수진 씨도 그 영화를 [좋아할 거예요].|Chắc Sujin cũng sẽ thích bộ phim đó.
5|-(으)니까|Vì… nên… (lý do, có thể đề nghị)|Gốc không patchim / ㄹ rơi + -니까 · có patchim + -으니까 · danh từ + (이)니까|Nêu lý do; vế sau dùng được mệnh lệnh, đề nghị (khác -아서/어서). Còn có nghĩa "khi… thì phát hiện ra".|비가 [오니까] 우산을 가져가세요.|Trời mưa nên hãy mang ô theo.|시간이 [없으니까] 택시를 탑시다.|Không có thời gian nên mình đi taxi đi.|집에 [가니까] 아무도 없었어요.|Về đến nhà thì (mới thấy) không có ai.
5|V-고 나서|Sau khi… xong thì…|Gốc động từ + -고 나서|Làm xong hành động trước rồi mới làm hành động sau; nhấn mạnh việc trước đã kết thúc.|숙제를 [하고 나서] 놀아요.|Làm bài tập xong rồi chơi.|밥을 [먹고 나서] 약을 드세요.|Ăn cơm xong thì uống thuốc nhé.|영화가 [끝나고 나서] 뭐 할까요?|Phim xong rồi mình làm gì?
6|'르' bất quy tắc|Gốc kết thúc bằng 르 khi gặp -아/어|르 rơi ㅡ, thêm ㄹ: 모르다 → 몰라요, 부르다 → 불러요, 빠르다 → 빨라요|Áp dụng khi gốc 르 gặp nguyên âm -아/어 (-아요, -아서, -았-). Gặp phụ âm thì giữ nguyên: 모르고, 모르지만.|저는 그 사람을 [몰라요].|Tôi không biết người đó.|배가 [불러서] 더 못 먹겠어요.|No quá nên không ăn thêm được nữa.|지하철이 버스보다 [빨라요].|Tàu điện nhanh hơn xe buýt.
6|V-(으)면 되다|Chỉ cần… là được|Gốc không patchim / ㄹ + -면 되다 · có patchim + -으면 되다|Cho biết điều kiện đủ, cách làm: -(으)면 돼요. Câu hỏi: 어떻게 하면 돼요?|이 버튼을 [누르면 돼요].|Chỉ cần bấm nút này là được.|여기에 이름을 [쓰면 돼요].|Viết tên vào đây là được.|명동에 가려면 4호선을 [타면 돼요].|Muốn đi Myeongdong thì đi tuyến số 4 là được.
6|V-(으)ㄴ 것 같다|Hình như đã… (phỏng đoán quá khứ)|Động từ không patchim + -ㄴ 것 같다 · có patchim + -은 것 같다|Phỏng đoán về việc đã xảy ra.|밤에 비가 [온 것 같아요].|Hình như đêm qua trời mưa.|민수 씨가 벌써 [간 것 같아요].|Hình như Minsu đi rồi.|제가 우산을 집에 [놓고 온 것 같아요].|Hình như tôi để quên ô ở nhà.
7|-(으)ㄹ 것 같다|Có lẽ sẽ…, chắc là…|Gốc không patchim + -ㄹ 것 같다 · có patchim + -을 것 같다|Phỏng đoán về tương lai hoặc nói dè dặt ý định của mình (늦을 것 같아요 = chắc tôi sẽ đến muộn).|하늘을 보니까 비가 [올 것 같아요].|Nhìn trời thì có lẽ sắp mưa.|이 영화는 [재미있을 것 같아요].|Phim này chắc sẽ hay.|죄송해요, 오늘 조금 [늦을 것 같아요].|Xin lỗi, hôm nay chắc tôi sẽ đến muộn một chút.
7|V-는지/N인지 알다/모르다|Biết / không biết (là) …|Động từ + -는지 · tính từ + -(으)ㄴ지 · danh từ + 인지 (thường đi với từ để hỏi)|Nối câu hỏi gián tiếp với 알다/모르다/궁금하다: 어디에 있는지, 누구인지…|화장실이 어디에 [있는지] 알아요?|Bạn có biết nhà vệ sinh ở đâu không?|저 사람이 [누구인지] 모르겠어요.|Tôi không biết người kia là ai.|이 단어가 무슨 뜻[인지] 아세요?|Anh có biết từ này nghĩa là gì không?
7|V-(으)려면|Nếu muốn… thì…|Gốc không patchim / ㄹ + -려면 · có patchim + -으려면|Vế trước là ý định giả định, vế sau là điều cần làm: -아/어야 해요, -(으)면 돼요, -(으)세요.|시청에 [가려면] 몇 번 버스를 타야 돼요?|Muốn đến tòa thị chính thì phải đi xe buýt số mấy?|살을 [빼려면] 운동을 해야 해요.|Muốn giảm cân thì phải tập thể dục.|표를 [사려면] 저쪽으로 가세요.|Muốn mua vé thì đi về phía kia.
7|V-다가|Đang… thì (chuyển sang)…|Gốc động từ + -다가 (rút gọn -다)|Hành động trước đang diễn ra thì dừng lại/chuyển sang hành động khác; hai vế cùng chủ ngữ.|공부를 [하다가] 잠이 들었어요.|Đang học thì ngủ quên.|길을 [걷다가] 친구를 만났어요.|Đang đi bộ thì gặp bạn.|쭉 [가다가] 사거리에서 왼쪽으로 가세요.|Đi thẳng rồi đến ngã tư thì rẽ trái.
8|A/V-겠- (phỏng đoán)|Chắc là… (đoán ngay tại chỗ)|Gốc + -겠어요 · quá khứ -았/었겠어요|Phỏng đoán dựa trên tình huống trước mắt, thường để phản ứng, đồng cảm với người nghe.|와, 정말 [맛있겠어요]!|Ồ, trông ngon quá!|밤새 일해서 [피곤하겠어요].|Làm cả đêm chắc mệt lắm.|하늘을 보니까 곧 비가 [오겠어요].|Nhìn trời chắc sắp mưa.
8|N 때문에|Vì / tại (danh từ)|Danh từ + 때문에 · làm vị ngữ: N 때문이에요|Nêu nguyên nhân là một danh từ. Với động từ, tính từ dùng -기 때문에 (bài 13).|[감기 때문에] 학교에 못 갔어요.|Vì bị cảm nên tôi không đi học được.|[일 때문에] 너무 바빠요.|Vì công việc nên tôi rất bận.|길이 막힌 건 [눈 때문이에요].|Đường tắc là vì tuyết.
8|V-아/어 버리다|…mất rồi, …luôn (hết sạch)|Gốc có ㅏ,ㅗ + -아 버리다 · gốc khác + -어 버리다 · 하다 → 해 버리다|Hành động kết thúc hoàn toàn; kèm cảm xúc tiếc nuối hoặc nhẹ nhõm.|케이크를 동생이 다 [먹어 버렸어요].|Em tôi ăn hết sạch bánh mất rồi.|기차가 벌써 [떠나 버렸어요].|Tàu đã chạy mất rồi.|숙제를 빨리 [해 버리고] 놀러 가요.|Làm xong luôn bài tập rồi đi chơi.
8|A/V-(으)ㄹ 때|Khi…, lúc…|Gốc không patchim + -ㄹ 때 · có patchim + -을 때 · danh từ + 때|Chỉ thời điểm hoặc khoảng thời gian xảy ra hành động, trạng thái.|시간이 [있을 때] 뭐 해요?|Lúc rảnh bạn làm gì?|한국에 [올 때] 비행기를 탔어요.|Khi đến Hàn Quốc tôi đã đi máy bay.|[어릴 때] 부산에서 살았어요.|Hồi nhỏ tôi sống ở Busan.
9|A-(으)ㄴ데요/V-는데요|…mà, …đấy ạ (dẫn chuyện, chờ phản hồi)|Tính từ + -(으)ㄴ데요 · động từ + -는데요 · danh từ + 인데요|Kết thúc câu mềm mại khi giải thích hoàn cảnh, chờ người nghe phản hồi, hoặc phản đối nhẹ.|여보세요? 저 민수[인데요].|A lô? Minsu đây ạ.|이 옷은 좀 [비싼데요].|Cái áo này hơi đắt đấy ạ.|사장님은 지금 회의 [중인데요].|Giám đốc bây giờ đang họp ạ.
9|V-는 중이다 / N 중이다|Đang trong lúc…|Động từ + -는 중이다 · danh từ (hành động) + 중이다|Nhấn mạnh việc đang tiến hành; hay dùng khi giải thích vì sao không thể làm việc khác.|지금 밥을 [먹는 중이에요].|Bây giờ tôi đang ăn cơm.|사장님은 [회의 중이세요].|Giám đốc đang họp.|요즘 이사할 집을 [찾는 중이에요].|Dạo này tôi đang tìm nhà để chuyển.
9|A-(으)ㄴ가요?/V-나요?|…vậy ạ? (hỏi nhẹ nhàng)|Tính từ + -(으)ㄴ가요 · động từ, 있다/없다 + -나요 · danh từ + 인가요|Hỏi một cách mềm mỏng, lịch sự hơn -아/어요?|이 근처에 은행이 [있나요]?|Gần đây có ngân hàng không ạ?|그 식당은 음식이 [비싼가요]?|Quán đó đồ ăn có đắt không ạ?|저분이 [선생님인가요]?|Người kia là thầy giáo ạ?
9|N밖에|Chỉ… (đi với phủ định)|Danh từ + 밖에 + 없다/안/못/모르다|Nhấn mạnh số lượng ít, không như mong đợi. Vế sau luôn là phủ định.|지갑에 [천 원밖에] 없어요.|Trong ví chỉ có một nghìn won.|저는 [한국어밖에] 못 해요.|Tôi chỉ nói được tiếng Hàn.|아침에 [커피밖에] 안 마셨어요.|Sáng nay tôi chỉ uống cà phê.
10|N 중에(서)|Trong số…|Danh từ + 중에(서)|Chọn ra một trong một nhóm; hay đi với 제일/가장.|[과일 중에서] 딸기를 제일 좋아해요.|Trong các loại trái cây, tôi thích dâu nhất.|[가족 중에서] 누가 제일 키가 커요?|Trong gia đình ai cao nhất?|[이 두 개 중에] 뭐가 더 좋아요?|Trong hai cái này cái nào tốt hơn?
10|반말 (lối nói thân mật)|Nói trống không với bạn thân, người nhỏ tuổi|Bỏ 요: -아/어요 → -아/어 · 이에요/예요 → 이야/야 · 네 → 응, 아니요 → 아니|Dùng với bạn bè thân, người nhỏ tuổi hơn. Rủ rê: -자; mệnh lệnh: -아/어.|[뭐 먹을래]?|Ăn gì nhé?|나는 학생[이야].|Tớ là học sinh.|우리 내일 영화 [보자].|Mai mình đi xem phim đi.
10|V-(으)ㄹ래요|(Tôi) muốn…, định… / (bạn) có muốn… không?|Gốc không patchim / ㄹ + -ㄹ래요 · có patchim + -을래요|Nói ý muốn của mình hoặc hỏi ý muốn người nghe, thân mật hơn -(으)ㄹ게요/-(으)ㄹ까요.|저는 비빔밥 [먹을래요].|Tôi sẽ ăn bibimbap.|같이 [갈래요]?|Đi cùng không?|피곤해서 집에서 [쉴래요].|Mệt nên tôi muốn nghỉ ở nhà.
10|A-(으)ㄴ데/V-는데 (2)|…nhưng… (đối lập)|Giống (1): tính từ + -(으)ㄴ데 · động từ + -는데|Nối hai vế trái ngược nhau, mềm hơn -지만.|이 식당은 [비싼데] 맛없어요.|Quán này đắt mà dở.|형은 키가 [큰데] 저는 작아요.|Anh tôi cao nhưng tôi thì thấp.|열심히 [공부했는데] 시험을 못 봤어요.|Đã học chăm chỉ nhưng thi không tốt.
11|'ㅅ' bất quy tắc|Gốc kết thúc bằng ㅅ khi gặp nguyên âm|ㅅ rơi trước nguyên âm: 낫다 → 나아요, 짓다 → 지어요, 붓다 → 부어요 · ngoại lệ: 웃다, 씻다, 벗다 giữ ㅅ|Áp dụng khi gặp -아/어, -(으)니까, -(으)면…|약을 먹었는데 감기가 [나았어요].|Uống thuốc rồi nên khỏi cảm.|여기에 집을 [지을] 거예요.|Sẽ xây nhà ở đây.|냄비에 물을 [부으세요].|Đổ nước vào nồi.
11|N마다|Mỗi…|Danh từ + 마다|Lặp lại đều đặn hoặc chỉ tất cả không trừ cái nào.|[주말마다] 등산을 해요.|Cuối tuần nào tôi cũng leo núi.|[사람마다] 생각이 달라요.|Mỗi người một suy nghĩ.|버스가 [10분마다] 와요.|Xe buýt cứ 10 phút có một chuyến.
11|V-는 게 어때요?|…thì thế nào? (khuyên, gợi ý)|Gốc động từ + -는 게 어때요?|Khuyên hoặc gợi ý nhẹ nhàng cho người nghe.|감기에 걸렸으면 좀 [쉬는 게 어때요]?|Bị cảm thì nghỉ một chút xem sao?|운동을 좀 [해 보는 게 어때요]?|Thử tập thể dục xem thế nào?|택시를 [타는 게 어때요]?|Đi taxi thì sao?
11|V-기로 하다|Quyết định…, hẹn…|Gốc động từ + -기로 하다 (thường ở quá khứ -기로 했어요)|Diễn tả quyết định của mình hoặc lời hẹn với người khác.|올해부터 운동을 [하기로 했어요].|Từ năm nay tôi quyết định tập thể dục.|친구와 주말에 [만나기로 했어요].|Tôi đã hẹn gặp bạn vào cuối tuần.|담배를 [끊기로 했어요].|Tôi đã quyết định bỏ thuốc lá.
12|A-아/어 보이다|Trông có vẻ…|Tính từ: ㅏ,ㅗ + -아 보이다 · khác + -어 보이다 · 하다 → 해 보이다|Nhận xét theo vẻ bề ngoài, chỉ dùng với tính từ.|오늘 기분이 [좋아 보여요].|Hôm nay trông bạn vui nhỉ.|이 음식이 [맛있어 보여요].|Món này trông ngon quá.|많이 [피곤해 보여요].|Trông bạn mệt lắm.
12|N처럼/N같이|Giống như…|Danh từ + 처럼 / 같이|So sánh giống nhau về tính chất, cách thức.|[가수처럼] 노래를 잘해요.|Hát hay như ca sĩ.|동생은 [천사같이] 착해요.|Em tôi hiền như thiên thần.|[한국 사람처럼] 말하고 싶어요.|Tôi muốn nói như người Hàn.
12|A-(으)ㄴ/V-는 편이다|Thuộc dạng…, khá…|Tính từ + -(으)ㄴ 편이다 · động từ + -는 편이다 (thường kèm trạng từ: 잘, 많이)|Nhận xét mềm mỏng rằng điều gì nghiêng về một phía, không khẳng định tuyệt đối.|저는 좀 [조용한 편이에요].|Tôi thuộc kiểu khá trầm lặng.|동생은 밥을 많이 [먹는 편이에요].|Em tôi thuộc dạng ăn nhiều.|이 동네는 집값이 [싼 편이에요].|Khu này giá nhà tương đối rẻ.
12|A-게|Một cách… (biến tính từ thành trạng từ)|Gốc tính từ + -게|Bổ nghĩa cho động từ phía sau: 예쁘게, 맛있게, 깨끗하게.|방을 [깨끗하게] 청소했어요.|Tôi đã dọn phòng sạch sẽ.|[맛있게] 드세요.|Chúc ngon miệng (ăn ngon nhé).|머리를 [짧게] 잘랐어요.|Tôi cắt tóc ngắn.
13|A/V-(으)ㄹ지 모르겠다|Không biết có… không|Gốc không patchim + -ㄹ지 · có patchim + -을지 + 모르겠다|Băn khoăn, lo lắng về điều chưa chắc chắn.|내일 비가 [올지 모르겠어요].|Không biết mai có mưa không.|이 선물을 [좋아할지 모르겠어요].|Không biết người ấy có thích món quà này không.|시험에 [합격할 수 있을지 모르겠어요].|Không biết có đỗ được không.
13|A/V-기는 하지만|…thì có…, nhưng…|Gốc + -기는 하지만 (rút gọn -긴 하지만)|Công nhận vế trước nhưng nhấn mạnh ý trái ngược ở vế sau.|이 집은 [좋기는 하지만] 너무 비싸요.|Nhà này tốt thì có tốt nhưng đắt quá.|한국어가 [어렵기는 하지만] 재미있어요.|Tiếng Hàn khó thật nhưng thú vị.|[가 보기는 했지만] 잘 기억이 안 나요.|Đi thì có đi rồi nhưng không nhớ rõ.
13|A/V-기 때문에, N(이)기 때문에|Vì… (lý do rõ ràng)|Gốc + -기 때문에 · danh từ + (이)기 때문에|Nêu lý do một cách rõ ràng, trang trọng; vế sau không dùng mệnh lệnh, đề nghị.|주변이 [조용하기 때문에] 살기 좋아요.|Vì xung quanh yên tĩnh nên sống rất tốt.|내일 시험이 [있기 때문에] 공부해야 해요.|Vì mai có bài thi nên phải học.|그는 [학생이기 때문에] 돈이 별로 없어요.|Vì là sinh viên nên anh ấy không có nhiều tiền.
13|V-기(가) A|…thì (dễ, khó, tiện…)|Gốc động từ + -기(가) + 좋다/쉽다/어렵다/편하다/불편하다|Đánh giá mức độ dễ/khó/tiện khi làm việc gì.|이 동네는 [살기 좋아요].|Khu này sống tốt (dễ sống).|한국어 발음은 [하기 어려워요].|Phát âm tiếng Hàn khó.|지하철역이 가까워서 [다니기 편해요].|Ga tàu gần nên đi lại tiện.
14|V-(으)ㄴ 적(이) 있다/없다|Đã từng / chưa từng…|Gốc không patchim + -ㄴ 적이 있다 · có patchim + -은 적이 있다 · hay dùng -아/어 본 적이 있다|Nói về kinh nghiệm trong quá khứ.|한국 드라마를 [본 적이 있어요].|Tôi đã từng xem phim truyền hình Hàn.|비행기를 [탄 적이 없어요].|Tôi chưa từng đi máy bay.|김치를 [만들어 본 적이 있어요]?|Bạn đã từng thử làm kimchi chưa?
14|A/V-았/었을 때|Khi (đã)…, lúc (đã)…|Gốc ㅏ,ㅗ + -았을 때 · khác + -었을 때 · 하다 → 했을 때|Thời điểm một việc đã hoàn thành trong quá khứ (khác -(으)ㄹ 때 là lúc đang diễn ra).|한국에 처음 [왔을 때] 많이 힘들었어요.|Lúc mới đến Hàn tôi đã rất vất vả.|[어렸을 때] 피아노를 배웠어요.|Hồi nhỏ tôi đã học piano.|제가 [도착했을 때] 영화가 이미 시작했어요.|Lúc tôi đến nơi thì phim đã bắt đầu rồi.
14|V-아도/어도 되다|…cũng được (cho phép)|Gốc ㅏ,ㅗ + -아도 되다 · khác + -어도 되다 · 하다 → 해도 되다|Xin phép hoặc cho phép. Câu hỏi: -아/어도 돼요?|여기서 사진을 [찍어도 돼요]?|Ở đây chụp ảnh được không?|창문을 [열어도 돼요].|Mở cửa sổ cũng được.|내일 조금 늦게 [와도 돼요].|Mai đến muộn một chút cũng được.
14|V-(으)면 안 되다|Không được…|Gốc không patchim / ㄹ + -면 안 되다 · có patchim + -으면 안 되다|Cấm đoán; là câu trả lời phủ định của -아/어도 돼요?|여기서 담배를 [피우면 안 돼요].|Không được hút thuốc ở đây.|박물관에서 음식을 [먹으면 안 돼요].|Không được ăn trong bảo tàng.|수업 시간에 [떠들면 안 돼요].|Không được làm ồn trong giờ học.
15|A-아/어지다|Trở nên…|Tính từ: ㅏ,ㅗ + -아지다 · khác + -어지다 · 하다 → 해지다|Trạng thái thay đổi dần theo thời gian; chỉ dùng với tính từ.|날씨가 많이 [따뜻해졌어요].|Thời tiết đã ấm lên nhiều.|한국어 실력이 [좋아졌어요].|Trình độ tiếng Hàn đã khá lên.|이제 한국 생활에 [익숙해졌어요].|Giờ tôi đã quen với cuộc sống ở Hàn.
15|V-게 되다|Được/bị…, trở nên… (thay đổi do hoàn cảnh)|Gốc động từ + -게 되다|Việc xảy ra không do ý mình mà do hoàn cảnh, hoặc kết quả thay đổi theo thời gian.|회사 일 때문에 한국에 [오게 됐어요].|Vì công việc nên tôi được (phải) sang Hàn.|김치를 [먹을 수 있게 됐어요].|Tôi đã ăn được kimchi rồi.|친구 덕분에 그 사람을 [알게 됐어요].|Nhờ bạn mà tôi biết người đó.
15|V-기 전에|Trước khi…|Gốc động từ + -기 전에 · danh từ + 전에|Hành động ở vế sau xảy ra trước hành động ở vế trước. Vế trước không chia quá khứ.|[자기 전에] 이를 닦아요.|Đánh răng trước khi ngủ.|[먹기 전에] 손을 씻으세요.|Rửa tay trước khi ăn.|한국에 [오기 전에] 한국어를 조금 배웠어요.|Trước khi sang Hàn tôi đã học một chút tiếng Hàn.
15|V-(으)ㄴ 후에|Sau khi…|Gốc không patchim + -ㄴ 후에 · có patchim + -은 후에 · danh từ + 후에|Vế sau xảy ra sau vế trước (giống -(으)ㄴ 다음에).|수업이 [끝난 후에] 만나요.|Gặp nhau sau khi tan học nhé.|밥을 [먹은 후에] 산책했어요.|Ăn cơm xong tôi đi dạo.|[졸업한 후에] 뭐 할 거예요?|Sau khi tốt nghiệp bạn sẽ làm gì?
16|V-아/어 놓다|…sẵn (để đó)|Gốc ㅏ,ㅗ + -아 놓다 · khác + -어 놓다 · 하다 → 해 놓다|Làm xong một việc và giữ nguyên kết quả, thường là chuẩn bị trước.|손님이 오기 전에 음식을 [만들어 놓았어요].|Tôi đã nấu sẵn đồ ăn trước khi khách đến.|창문을 [열어 놓으세요].|Hãy mở sẵn cửa sổ.|호텔을 미리 [예약해 놓았어요].|Tôi đã đặt sẵn khách sạn.
16|N 대신(에)|Thay cho…|Danh từ + 대신(에) · động từ: V-는 대신에|Thay thế cái này bằng cái khác, hoặc người này làm thay người kia.|설날에는 [밥 대신] 떡국을 먹어요.|Ngày Tết người ta ăn canh bánh gạo thay cơm.|[커피 대신] 차를 마실래요.|Tôi uống trà thay cà phê.|제가 [친구 대신] 회의에 갔어요.|Tôi đi họp thay bạn.
16|V-(으)ㄹ까 하다|Đang định…, tính…|Gốc không patchim + -ㄹ까 하다 · có patchim + -을까 하다|Ý định chưa chắc chắn, vẫn còn đang cân nhắc.|주말에 영화를 [볼까 해요].|Cuối tuần tôi đang định đi xem phim.|머리를 [자를까 해요].|Tôi đang tính cắt tóc.|방학에 고향에 [갈까 해요].|Kỳ nghỉ tôi định về quê.
16|A/V-(으)ㄹ 테니까|Vì (tôi) sẽ… / vì chắc là… nên…|Gốc không patchim + -ㄹ 테니까 · có patchim + -을 테니까|(1) Vế trước là ý định của người nói, vế sau là đề nghị với người nghe. (2) Phỏng đoán làm lý do.|제가 음식을 [준비할 테니까] 음료수를 사 오세요.|Tôi sẽ chuẩn bị đồ ăn, bạn mua đồ uống nhé.|길이 [막힐 테니까] 지하철을 타세요.|Chắc đường sẽ tắc nên hãy đi tàu điện.|내가 [도와줄 테니까] 걱정하지 마.|Tớ sẽ giúp nên đừng lo.
17|V-아다/어다 주다|Đi (làm gì) rồi mang đến cho|Gốc ㅏ,ㅗ + -아다 주다 · khác + -어다 주다|Làm hành động ở một nơi rồi mang kết quả đến cho người khác.|도서관에서 책 좀 [빌려다 주세요].|Mượn giúp tôi sách ở thư viện mang về nhé.|물 좀 [갖다 줄래요]?|Lấy giúp tôi chút nước được không?|친구를 집까지 [데려다 줬어요].|Tôi đã đưa bạn về tận nhà.
17|V-(으)ㄹ 뻔하다|Suýt nữa thì…|Gốc không patchim + -ㄹ 뻔했다 · có patchim + -을 뻔했다 (luôn ở quá khứ)|Việc gần như đã xảy ra nhưng cuối cùng không xảy ra.|늦잠을 자서 비행기를 [놓칠 뻔했어요].|Ngủ quên nên suýt lỡ chuyến bay.|길이 미끄러워서 [넘어질 뻔했어요].|Đường trơn nên suýt ngã.|너무 웃겨서 [울 뻔했어요].|Buồn cười quá suýt khóc.
17|'ㅎ' bất quy tắc|Tính từ màu sắc/ 이렇다 khi gặp nguyên âm|ㅎ rơi: 빨갛다 → 빨간, 빨개요 · 그렇다 → 그래요 · ngoại lệ: 좋다, 많다, 놓다 giữ ㅎ|Áp dụng với tính từ như 빨갛다, 노랗다, 하얗다, 이렇다, 어떻다… khi gặp -(으)ㄴ, -아/어.|[빨간] 사과가 맛있어 보여요.|Táo đỏ trông ngon quá.|하늘이 정말 [파래요].|Bầu trời xanh thật.|요즘 [어떻게] 지내요?|Dạo này bạn thế nào?
17|V-아/어 있다|Đang ở trạng thái… (kết quả còn lại)|Gốc ㅏ,ㅗ + -아 있다 · khác + -어 있다 (động từ không có tân ngữ)|Trạng thái kết quả của hành động vẫn còn duy trì (khác -고 있다 là đang làm).|문이 [열려 있어요].|Cửa đang mở.|벽에 그림이 [걸려 있어요].|Trên tường có treo tranh.|사람들이 의자에 [앉아 있어요].|Mọi người đang ngồi trên ghế.
18|V-(으)ㄴ 지 (시간이) 되다|Đã… được (bao lâu)|Gốc không patchim + -ㄴ 지 · có patchim + -은 지 + thời gian + 되다/넘다/지나다|Khoảng thời gian tính từ lúc làm việc gì đến nay.|한국에 [온 지] 6개월이 됐어요.|Tôi đến Hàn được 6 tháng rồi.|한국어를 [배운 지] 1년이 넘었어요.|Tôi học tiếng Hàn đã hơn 1 năm.|밥을 [먹은 지] 얼마 안 됐어요.|Tôi mới ăn cơm chưa lâu.
18|N(이)나 (2)|Những…, tận… (nhiều hơn mong đợi)|Danh từ chỉ số lượng có patchim + 이나 · không patchim + 나|Nhấn mạnh số lượng nhiều hơn dự đoán (ngược với 밖에).|커피를 [다섯 잔이나] 마셨어요.|Tôi đã uống tận năm cốc cà phê.|버스를 [한 시간이나] 기다렸어요.|Tôi đã đợi xe buýt tận một tiếng.|사람이 [백 명이나] 왔어요.|Có tới một trăm người đến.
18|A-다, V-ㄴ다/는다 (văn viết)|Thể trần thuật (nhật ký, báo, bài viết)|Tính từ + -다 · động từ không patchim + -ㄴ다 · có patchim + -는다 · danh từ + (이)다 · quá khứ -았/었다|Dùng trong văn viết: nhật ký, báo chí, bài luận TOPIK.|나는 매일 아침 커피를 [마신다].|Mỗi sáng tôi uống cà phê.|오늘은 날씨가 [춥다].|Hôm nay trời lạnh.|어제 친구와 영화를 [봤다].|Hôm qua tôi xem phim với bạn.
`
};
/* Bài phân biệt ngữ pháp dễ nhầm */
const GRAM_DIFF = [
{ id: 'd1', lv: 2, title: '-아서/어서 vs -(으)니까', sub: 'Hai cách nói lý do',
  note: ['-아서/어서: lý do tự nhiên, khách quan. Vế sau KHÔNG dùng mệnh lệnh, đề nghị. Không gắn -았/었- trước -아서.', '-(으)니까: lý do chủ quan, nhấn mạnh. Vế sau DÙNG ĐƯỢC mệnh lệnh (-(으)세요), đề nghị (-(으)ㅂ시다, -(으)ㄹ까요).', 'Chào hỏi, cảm ơn, xin lỗi: dùng -아서/어서 (만나서 반가워요, 늦어서 죄송해요).'],
  qs: [
    { q: '비가 ( ) 우산을 가져가세요.', o: ['와서', '오니까'], a: 1, expl: 'Vế sau là mệnh lệnh (-세요) → dùng -(으)니까.' },
    { q: '늦( ) 죄송합니다.', o: ['어서', '으니까'], a: 0, expl: 'Xin lỗi, cảm ơn → -아서/어서: 늦어서 죄송합니다.' },
    { q: '시간이 없( ) 택시를 탑시다.', o: ['어서', '으니까'], a: 1, expl: 'Vế sau là rủ rê (-ㅂ시다) → -(으)니까.' },
    { q: '만나( ) 반갑습니다.', o: ['서', '니까'], a: 0, expl: 'Câu chào cố định: 만나서 반갑습니다.' },
    { q: '배가 ( ) 밥을 많이 먹었어요.', o: ['고파서', '고팠어서'], a: 0, expl: 'Không gắn thì quá khứ trước -아서/어서: 고파서.' },
    { q: '날씨가 ( ) 창문을 닫을까요?', o: ['추워서', '추우니까'], a: 1, expl: 'Đề nghị (-(으)ㄹ까요?) → -(으)니까.' }
  ] },
{ id: 'd2', lv: 2, title: '-(으)려고 vs -(으)러', sub: 'Hai cách nói mục đích',
  note: ['-(으)러: vế sau CHỈ là động từ di chuyển: 가다, 오다, 다니다.', '-(으)려고: vế sau là động từ bất kỳ, nhưng KHÔNG dùng mệnh lệnh/đề nghị.', 'Muốn rủ/ra lệnh với mục đích di chuyển: dùng -(으)러 (밥 먹으러 갑시다).'],
  qs: [
    { q: '한국어를 배우( ) 매일 드라마를 봐요.', o: ['러', '려고'], a: 1, expl: 'Vế sau là 보다 (không phải động từ di chuyển) → chỉ dùng -(으)려고.' },
    { q: '한국 회사에 취직하( ) 한국어를 공부해요.', o: ['러', '려고'], a: 1, expl: 'Vế sau là 공부하다 (không phải động từ di chuyển) → chỉ dùng -(으)려고.' },
    { q: '점심 먹( ) 같이 갑시다.', o: ['으러', '으려고'], a: 0, expl: 'Vế sau là đề nghị (-ㅂ시다) → -(으)려고 không dùng được.' },
    { q: '여행을 가( ) 돈을 모으고 있어요.', o: ['러', '려고'], a: 1, expl: 'Vế sau 모으다 không phải di chuyển → -(으)려고.' },
    { q: '책을 빌리( ) 도서관에 오세요.', o: ['러', '려고'], a: 0, expl: 'Mệnh lệnh (-세요) + 오다 → -(으)러.' }
  ] },
{ id: 'd3', lv: 2, title: '-는데 vs -지만', sub: 'Bối cảnh hay đối lập?',
  note: ['-지만: chỉ có nghĩa đối lập "nhưng", rõ ràng.', '-(으)ㄴ데/는데: (1) nêu bối cảnh trước khi đề nghị, hỏi; (2) đối lập nhẹ nhàng.', 'Nếu vế sau là đề nghị/câu hỏi dựa trên hoàn cảnh vế trước → chỉ dùng -는데.'],
  qs: [
    { q: '날씨가 좋( ) 산책할까요?', o: ['은데', '지만'], a: 0, expl: 'Nêu hoàn cảnh để rủ rê → -(으)ㄴ데. -지만 nghĩa "nhưng" không hợp.' },
    { q: '한국어는 어렵( ) 재미있어요.', o: ['지만', '는데'], a: 0, expl: 'Tính từ không dùng -는데 (어렵는데 sai). Đúng: 어렵지만 hoặc 어려운데 (ㅂ bất quy tắc).' },
    { q: '내일 시험이 있( ) 같이 공부할래요?', o: ['는데', '지만'], a: 0, expl: '있다 + -는데: nêu bối cảnh rồi rủ.' },
    { q: '배가 ( ) 뭐 좀 먹을까요?', o: ['고픈데', '고프지만'], a: 0, expl: 'Nêu hoàn cảnh (đói) để rủ ăn → 고픈데. -지만 (nhưng) không hợp nghĩa.' },
    { q: '저는 학생( ) 할인이 돼요?', o: ['인데', '이지만'], a: 0, expl: 'Nêu hoàn cảnh (tôi là học sinh) để hỏi → 인데.' }
  ] },
{ id: 'd4', lv: 2, title: '-(으)ㄴ / -는 / -(으)ㄹ 것 같다', sub: 'Phỏng đoán quá khứ, hiện tại, tương lai',
  note: ['Động từ: -(으)ㄴ 것 같다 = hình như ĐÃ; -는 것 같다 = hình như ĐANG; -(으)ㄹ 것 같다 = có lẽ SẼ.', 'Tính từ hiện tại dùng -(으)ㄴ 것 같다 (작은 것 같다), không dùng -는.', '-(으)ㄹ 것 같다 còn dùng để nói dè dặt: 늦을 것 같아요 (chắc tôi đến muộn).'],
  qs: [
    { q: '길이 젖었어요. 밤에 비가 ( ) 것 같아요.', o: ['온', '오는', '올'], a: 0, expl: 'Đường ướt → mưa ĐÃ rơi đêm qua → 온 것 같아요.' },
    { q: '밖에서 우산을 쓰고 있어요. 지금 비가 ( ) 것 같아요.', o: ['온', '오는', '올'], a: 1, expl: 'Đang thấy người ta che ô → ĐANG mưa → 오는 것 같아요.' },
    { q: '하늘이 흐려요. 곧 비가 ( ) 것 같아요.', o: ['온', '오는', '올'], a: 2, expl: 'Trời âm u, chưa mưa → SẼ mưa → 올 것 같아요.' },
    { q: '이 바지가 좀 ( ) 것 같아요.', o: ['작은', '작는', '작을'], a: 0, expl: 'Tính từ hiện tại: -(으)ㄴ 것 같다 → 작은 것 같아요.' },
    { q: '죄송해요, 길이 막혀서 조금 ( ) 것 같아요.', o: ['늦은', '늦는', '늦을'], a: 2, expl: 'Báo trước việc sắp xảy ra → 늦을 것 같아요.' }
  ] },
{ id: 'd5', lv: 2, title: '-(으)ㄹ 때 vs -았/었을 때', sub: 'Khi đang… hay khi đã…',
  note: ['-(으)ㄹ 때: lúc hành động đang diễn ra hoặc nói chung (매일, 항상).', '-았/었을 때: lúc hành động ĐÃ hoàn thành rồi mới xảy ra vế sau.', 'Ví dụ: 한국에 갈 때 = lúc đang đi sang Hàn (trên đường); 한국에 갔을 때 = khi đã ở Hàn.'],
  qs: [
    { q: '한국에 ( ) 비행기에서 영화를 봤어요.', o: ['갈 때', '갔을 때'], a: 0, expl: 'Xem phim trên máy bay = trong lúc đang đi → 갈 때.' },
    { q: '한국에 ( ) 경복궁을 구경했어요.', o: ['갈 때', '갔을 때'], a: 1, expl: 'Tham quan Gyeongbokgung khi đã đến Hàn → 갔을 때.' },
    { q: '제가 집에 ( ) 동생은 벌써 자고 있었어요.', o: ['도착할 때', '도착했을 때'], a: 1, expl: 'Đến nơi rồi mới thấy em đang ngủ → 도착했을 때.' },
    { q: '저는 ( ) 음악을 들어요.', o: ['운동할 때', '운동했을 때'], a: 0, expl: 'Thói quen, trong lúc tập → 운동할 때.' },
    { q: '어제 친구 집에 ( ) 친구가 집에 없었어요.', o: ['갈 때', '갔을 때'], a: 1, expl: 'Đến nơi rồi mới biết bạn không có nhà → 갔을 때.' }
  ] },
{ id: 'd6', lv: 2, title: '-기 전에 / -(으)ㄴ 후에 / -고 나서', sub: 'Trước khi, sau khi',
  note: ['-기 전에: TRƯỚC khi làm việc ở vế trước.', '-(으)ㄴ 후에 = -(으)ㄴ 다음에: SAU khi.', '-고 나서: sau khi làm XONG, nhấn mạnh việc trước đã kết thúc; gần nghĩa -(으)ㄴ 후에.'],
  qs: [
    { q: '밥을 ( ) 손을 씻으세요.', o: ['먹기 전에', '먹은 후에'], a: 0, expl: 'Rửa tay trước khi ăn → 먹기 전에.' },
    { q: '수업이 ( ) 커피 마시러 가요.', o: ['끝나기 전에', '끝난 후에'], a: 1, expl: 'Đi uống cà phê sau giờ học → 끝난 후에.' },
    { q: '숙제를 다 ( ) 게임을 해요.', o: ['하고 나서', '하기 전에'], a: 0, expl: 'Làm xong bài tập rồi mới chơi game → 하고 나서.' },
    { q: '( ) 이를 닦아요.', o: ['자기 전에', '잔 후에'], a: 0, expl: 'Đánh răng trước khi ngủ → 자기 전에.' },
    { q: '한국에 ( ) 한국어를 조금 배웠어요.', o: ['오기 전에', '온 후에'], a: 0, expl: 'Học trước khi sang Hàn. Lưu ý: -기 전에 không chia quá khứ (오기 전에, không phải 왔기 전에).' }
  ] },
{ id: 'd7', lv: 2, title: '-아/어 있다 vs -고 있다', sub: 'Trạng thái hay đang làm?',
  note: ['-고 있다: hành động ĐANG diễn ra (먹고 있다, 입고 있다).', '-아/어 있다: TRẠNG THÁI còn lại sau khi hành động kết thúc; dùng với động từ không có tân ngữ: 앉다, 서다, 열리다, 닫히다, 걸리다, 켜지다.', 'Chú ý: 문을 열고 있다 (ai đó đang mở cửa) ≠ 문이 열려 있다 (cửa đang ở trạng thái mở).'],
  qs: [
    { q: '문이 ( ).', o: ['열려 있어요', '열고 있어요'], a: 0, expl: '문이 (chủ ngữ, không có người làm) → trạng thái: 열려 있어요.' },
    { q: '민수 씨는 지금 밥을 ( ).', o: ['먹어 있어요', '먹고 있어요'], a: 1, expl: '먹다 có tân ngữ (밥을), đang làm → 먹고 있어요.' },
    { q: '할머니가 의자에 ( ).', o: ['앉아 있어요', '앉고 있어요'], a: 0, expl: 'Trạng thái ngồi → 앉아 있어요.' },
    { q: '벽에 그림이 ( ).', o: ['걸려 있어요', '걸고 있어요'], a: 0, expl: 'Tranh treo trên tường (trạng thái) → 걸려 있어요.' },
    { q: '지금 친구에게 편지를 ( ).', o: ['써 있어요', '쓰고 있어요'], a: 1, expl: 'Đang viết thư (hành động) → 쓰고 있어요.' }
  ] },
{ id: 'd8', lv: 2, title: '-아/어지다 vs -게 되다', sub: 'Hai cách nói "trở nên"',
  note: ['-아/어지다: gắn sau TÍNH TỪ, trạng thái thay đổi (따뜻해지다, 좋아지다).', '-게 되다: gắn sau ĐỘNG TỪ, việc xảy ra do hoàn cảnh hoặc thay đổi kết quả (오게 되다, 알게 되다, 먹을 수 있게 되다).'],
  qs: [
    { q: '봄이 와서 날씨가 ( ).', o: ['따뜻해졌어요', '따뜻하게 됐어요'], a: 0, expl: 'Tính từ 따뜻하다 → -아/어지다 tự nhiên nhất.' },
    { q: '회사 일 때문에 한국에 ( ).', o: ['오게 됐어요', '와졌어요'], a: 0, expl: 'Động từ 오다, do hoàn cảnh → 오게 됐어요.' },
    { q: '매일 연습해서 한국어 발음이 ( ).', o: ['좋아졌어요', '좋게 됐어요'], a: 0, expl: 'Tính từ 좋다 thay đổi dần → 좋아졌어요.' },
    { q: '친구 덕분에 그 사람을 ( ).', o: ['알게 됐어요', '알아졌어요'], a: 0, expl: 'Động từ 알다 → 알게 되다.' },
    { q: '처음에는 못 먹었는데 이제 김치를 먹을 수 ( ).', o: ['있게 됐어요', '있어졌어요'], a: 0, expl: '-(으)ㄹ 수 있게 되다: trở nên có thể làm được.' }
  ] },
{ id: 'd9', lv: 2, title: '-아도 되다 / -(으)면 안 되다 / -(으)면 되다', sub: 'Cho phép, cấm, chỉ cần',
  note: ['-아/어도 되다: …cũng được (cho phép).', '-(으)면 안 되다: không được (cấm).', '-(으)면 되다: chỉ cần… là được (cách làm, điều kiện đủ). Đừng nhầm với -(으)면 안 되다!'],
  qs: [
    { q: 'A: 여기서 사진을 찍어도 돼요? B: 아니요, ( ).', o: ['찍으면 안 돼요', '찍으면 돼요'], a: 0, expl: 'Trả lời "không" cho câu xin phép → -(으)면 안 돼요.' },
    { q: 'A: 이 기계 어떻게 써요? B: 이 버튼을 ( ).', o: ['누르면 돼요', '눌러도 돼요'], a: 0, expl: 'Hỏi cách làm → chỉ cần bấm nút là được: -(으)면 돼요.' },
    { q: '피곤하면 오늘은 일찍 ( ).', o: ['가도 돼요', '가면 안 돼요'], a: 0, expl: 'Cho phép: mệt thì về sớm cũng được.' },
    { q: '도서관에서 큰 소리로 ( ).', o: ['떠들면 안 돼요', '떠들어도 돼요'], a: 0, expl: 'Cấm làm ồn trong thư viện.' },
    { q: '시청에 가려면 2호선을 ( ).', o: ['타면 돼요', '타면 안 돼요'], a: 0, expl: 'Chỉ đường: đi tuyến 2 là được.' }
  ] },
{ id: 'd10', lv: 2, title: 'N밖에 vs N만', sub: 'Hai cách nói "chỉ"',
  note: ['N만: chỉ…, dùng với câu khẳng định hoặc phủ định.', 'N밖에: chỉ… (ít hơn mong đợi), BẮT BUỘC đi với phủ định: 없다, 안, 못, 모르다.', 'N(이)나 (bài 18) thì ngược lại: tận…, nhiều hơn mong đợi.'],
  qs: [
    { q: '지갑에 천 원( ) 없어요.', o: ['밖에', '만'], a: 0, expl: 'Đi với 없어요, nhấn mạnh ít → 밖에.' },
    { q: '저는 커피( ) 마셔요.', o: ['밖에', '만'], a: 1, expl: 'Câu khẳng định (마셔요) → 만. 밖에 phải có phủ định.' },
    { q: '어제 3시간( ) 못 잤어요.', o: ['밖에', '이나'], a: 0, expl: 'Ngủ ít, có 못 → 밖에.' },
    { q: '버스를 한 시간( ) 기다렸어요.', o: ['밖에', '이나'], a: 1, expl: 'Đợi lâu hơn mong đợi, câu khẳng định → (이)나: 한 시간이나.' },
    { q: '우리 반에 남자는 민수 씨( ) 있어요.', o: ['밖에', '만'], a: 1, expl: 'Câu khẳng định 있어요 → 만. (Nếu dùng 밖에 phải nói 밖에 없어요.)' }
  ] },
{ id: 'd11', lv: 2, title: '-(으)ㄹ게요 / -(으)ㄹ래요 / -(으)ㄹ까요', sub: 'Hứa, muốn, rủ',
  note: ['-(으)ㄹ게요: người nói hứa/quyết định làm gì, có xét đến người nghe (제가 할게요).', '-(으)ㄹ래요: nói ý muốn của mình; câu hỏi = hỏi ý muốn người nghe (같이 갈래요?).', '-(으)ㄹ까요?: rủ rê, đề nghị (같이 갈까요?) hoặc hỏi ý kiến (제가 할까요?).'],
  qs: [
    { q: 'A: 누가 청소할 거예요? B: 제가 ( ).', o: ['할게요', '할까요'], a: 0, expl: 'Nhận làm, hứa với người nghe → 할게요.' },
    { q: 'A: 뭐 마실래요? B: 저는 아이스커피 ( ).', o: ['마실래요', '마실까요'], a: 0, expl: 'Trả lời ý muốn của mình → 마실래요.' },
    { q: '날씨가 좋은데 같이 산책 ( )?', o: ['할까요', '할게요'], a: 0, expl: 'Rủ rê → 할까요?' },
    { q: '내일 꼭 일찍 ( ). 걱정하지 마세요.', o: ['올게요', '올까요'], a: 0, expl: 'Hứa với người nghe → 올게요.' },
    { q: '창문을 ( )? 좀 더운 것 같아요.', o: ['열까요', '열래요'], a: 0, expl: 'Hỏi ý kiến người nghe xem mình có nên làm không → 열까요?' }
  ] },
{ id: 'd12', lv: 2, title: '-기 때문에 / N 때문에 / -아서', sub: 'Các cách nói "vì"',
  note: ['N 때문에: gắn sau DANH TỪ (감기 때문에).', '-기 때문에: gắn sau ĐỘNG TỪ, TÍNH TỪ, lý do rõ ràng, trang trọng. Dùng được thì quá khứ: -았/었기 때문에.', '-아서/어서: lý do trong văn nói hằng ngày, không gắn thì quá khứ. Cả ba đều KHÔNG dùng mệnh lệnh/đề nghị ở vế sau.'],
  qs: [
    { q: '( ) 학교에 못 갔어요.', o: ['감기 때문에', '감기기 때문에'], a: 0, expl: 'Danh từ 감기 + 때문에.' },
    { q: '내일 시험이 ( ) 오늘 못 놀아요.', o: ['있기 때문에', '있 때문에'], a: 0, expl: 'Động từ 있다 + -기 때문에.' },
    { q: '어제 많이 ( ) 오늘 피곤해요.', o: ['걸었기 때문에', '걸었어서'], a: 0, expl: 'Quá khứ dùng với -기 때문에 được (걸었기 때문에); -아서 không gắn -었-.' },
    { q: '배가 ( ) 밥을 먹었어요.', o: ['고파서', '고프 때문에'], a: 0, expl: 'Tính từ cần -기 때문에 (고프기 때문에) hoặc -아서 (고파서). 고프 때문에 sai.' },
    { q: '비가 오기 때문에 ( ).', o: ['우산을 가져왔어요', '우산을 가져가세요'], a: 0, expl: '-기 때문에 không đi với mệnh lệnh (-세요). Muốn ra lệnh dùng -(으)니까.' }
  ] }
];
/* Chuyển văn bản trên thành danh sách ngữ pháp */
const GRAMMAR_LIB = (() => {
  const out = [];
  for (const [lv, txt] of Object.entries(GRAM_LIB_TXT)) {
    txt.trim().split('\n').forEach((line, i) => {
      const c = line.split('|').map(s => s.trim()); if (c.length < 5) return;
      const ex = []; for (let k = 5; k + 1 < c.length + 1; k += 2) if (c[k]) ex.push({ ko: c[k], vi: c[k + 1] || '' });
      out.push({ id: `gl${lv}-${i + 1}`, lv: +lv, lesson: +c[0], idx: i, title: c[1], mean: c[2], form: c[3], explain: c[4], ex, lib: 1 });
    });
  }
  return out;
})();
