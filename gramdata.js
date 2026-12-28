/* ===== Danh mục nhận diện ngữ pháp trong câu (Claude soạn). Giải thích và ví dụ tự viết.
   Mẫu tìm: ㄴ ㄹ ㅂ ㅆ viết rời = phụ âm cuối; {N} = 는/은/ㄴ, {M} = 은/ㄴ, {L} = 을/ㄹ, {A} = sau dạng 아/어, {P} = 았/었/였.
   Loại: v = phần trước là động/tính từ · n = là danh từ · x = không xét · e = đuôi của một từ · p = trợ từ sau danh từ · c = danh từ + 이다.
   LIB: mã ngữ pháp có sẵn‖loại‖mẫu.   NEW: tên‖cấp‖loại‖mẫu‖mẫu tên trong trang Ngữ pháp‖nghĩa‖cách kết hợp‖giải thích‖ví dụ = dịch‖ví dụ = dịch */
'use strict';
const GF_KO_LIB = `
gl1-1‖p‖은|는|이|가
gl1-2‖p‖을|를
gl1-3‖c‖(입니다|이에요|예요)
gl1-7‖x‖(이|가) 아(니|닙|닌)
gl1-8‖x‖((?<!밖)에|에는|에도|이|가) (있|없|계시|계세|계셨)
gl1-9‖e‖(습니다|ㅂ니다)
gl1-10‖e‖(습니까|ㅂ니까)
gl1-12‖p‖에서(는|도|만)?
gl1-13‖e‖(어|아|{A})(?<!네|세|데|래|대|까|게|나|재|냐)요
gl1-14‖e‖{P}(어요|습니다|어|다)
gl1-15‖x‖지(는|도)? 않|(?<=^|\\s)안 (?=\\S)
gl1-16‖v‖고 싶
gl1-17‖e‖(세요|십시오)
gl1-18‖e‖(읍시다|ㅂ시다)
gl1-20‖p‖(에서|에게|에)?도
gl1-21‖p‖(에서|에)?만(은|을|이)?
gl1-22‖p‖하고|와|과|랑|이랑|와는|과는
gl1-23‖e‖고
gl1-24‖e‖지만
gl1-25‖x‖부터 \\S+까지|에서 \\S+까지
gl1-26‖e‖겠(어요|습니다|다)
gl1-27‖v‖{L} (거(예요|에요|야)|겁니다|것(이|입))
gl1-28‖e‖{L}래(요)?
gl1-29‖e‖{L}까(요)?
gl1-31‖p‖(에게|한테|께)(서|는|도)?
gl1-32‖p‖으로|로
gl1-34‖v‖(으러|러)( \\S+)? (가|오|갔|왔|다니|갈|간|올|온|와|갑|옵)
gl1-35‖v‖려고 (하(?!ㄴ국)|해|했|한(?!국)|합|할)
gl1-36‖e‖(어|아|{A})서
gl1-37‖x‖지(는|도)? 못|(?<=^|\\s)못 (?=\\S)
gl1-38‖v‖{L} 수(가|는|도)? (있|없)
gl2-1‖n‖라고 (하(?!ㄴ국)|해|했|합|부르|불)
gl2-2‖e‖(으려고|려고)(요)?
gl2-3‖e‖거나
gl2-4‖p‖나|이나
gl2-5‖v‖는 (것|게|걸|건|거)
gl2-6‖v‖{L} 줄(을|도|은)? (알|압|아|모르|몰)
gl2-7‖e‖{M}
gl2-9‖v‖(어|아|{A}) (보|봤|봐|봅|본|볼)(?!이|여|였|인|입)
gl2-10‖x‖(?<!그)동안
gl2-11‖e‖(는데|은데|ㄴ데)
gl2-12‖e‖{L}
gl2-13‖v‖{N} (것|거) 같
gl2-14‖p‖보다(는|도)?
gl2-15‖v‖{P}으면 (좋겠|하|해|했)
gl2-18‖e‖(으니까|니까)(요)?
gl2-19‖v‖고 나(서|면|니)
gl2-21‖v‖(으면|면) (되|돼|됩|된|됐)
gl2-23‖v‖{L} (것|거) 같
gl2-24‖x‖(는지|은지|ㄴ지) (잘 |안 )?(알|아|압|모르|몰)
gl2-25‖e‖(으려면|려면)
gl2-26‖e‖다가
gl2-28‖x‖때문(에|이|입)
gl2-29‖v‖(어|아|{A}) (버리|버렸|버려|버린|버릴|버립)
gl2-30‖v‖{L} 때
gl2-31‖e‖(는데요|은데요|ㄴ데요)
gl2-32‖x‖중(이|입|인)(?=\\S)
gl2-33‖e‖(나요|은가요|ㄴ가요)
gl2-34‖x‖밖에
gl2-35‖x‖중에(서)?
gl2-40‖p‖마다
gl2-41‖v‖는 (게|것이|건) 어(때|떻|떠)
gl2-42‖v‖기로 (하|했|해|한(?!국)|합|결정|약속)
gl2-43‖v‖(어|아|{A}) 보(이|여|였|인|입)
gl2-44‖p‖처럼|같이
gl2-45‖v‖{N} 편(이|입|인|에)
gl2-46‖e‖게
gl2-47‖v‖{L}지 (잘 )?(모르|몰)
gl2-48‖v‖기(는|ㄴ) (하(?!ㄴ국)|해|했|합)
gl2-49‖v‖기 때문(에|이|입)
gl2-50‖v‖기(가|는|도)? (쉽|쉬|어렵|어려|힘들|좋|싫|편하|편해)
gl2-51‖v‖{M} 적(이|은|도)? (있|없)
gl2-52‖v‖{P}을 때
gl2-53‖v‖(어|아|{A})도 (되|돼|됩|된|좋|괜찮)
gl2-54‖v‖(으면|면) 안 (되|돼|됩|된)
gl2-55‖j‖(어|{A})(졌|져|지|진|질|집)
gl2-56‖x‖게 (되|됐|돼|됩|된|될)
gl2-57‖x‖(기 |\\s)전(에|부터)
gl2-58‖v‖{M} (후|뒤|다음)(에|로|부터)?(?= |$)
gl2-59‖v‖(어|아|{A}) (놓|놨|두|뒀|둔|둡)
gl2-60‖x‖대신(에)?
gl2-61‖v‖{L}까 (하(?!ㄴ국)|해|했|합|생각)
gl2-62‖v‖{L} 테니(까)?
gl2-63‖v‖(어|아|{A})다 (주|줬|줘|준|줄|드리|드렸)
gl2-64‖v‖{L} 뻔(했|하|한(?!국))
gl2-66‖v‖(어|아|{A}) (있|계시|계세|계셨)
gl2-67‖v‖{M} 지(가|는|도)? .{0,14}(되|됐|돼|된|넘|지났)
gl2-69‖e‖(는다|ㄴ다)
`;
const GF_KO_NEW = `
V-고 있다‖1‖v‖고 (있|계시|계세|계셨)‖고있다‖Đang làm gì‖Gốc động từ + -고 있다‖Hành động đang diễn ra hoặc thói quen đang kéo dài. Kính ngữ: -고 계시다.‖지금 음악을 [듣고 있어요]. = Tôi đang nghe nhạc.‖요즘 운전을 [배우고 있어요]. = Dạo này tôi đang học lái xe.
V-아/어 주다‖1‖v‖(어|아|{A}) ?(주(?!로|말|위|문|의|소|인|제|변|차)|줬|줘|준|줄|줍|드리|드려|드렸|드릴)‖어주다|아/어주‖Làm gì cho ai; nhờ ai làm giúp‖Gốc có ㅏ,ㅗ → -아 주다 · gốc khác → -어 주다 · 하다 → 해 주다‖Diễn tả làm việc gì vì người khác. -아/어 주세요 là lời nhờ lịch sự; với người trên dùng -아/어 드리다.‖창문을 [닫아 주세요]. = Làm ơn đóng cửa sổ giúp tôi.‖친구가 숙제를 [도와줬어요]. = Bạn đã giúp tôi làm bài tập.
V-지 마세요 (지 말다)‖1‖v‖지 (마|말)‖지마|지말‖Đừng làm gì‖Gốc động từ + -지 마세요 / -지 마 / -지 말고‖Yêu cầu người nghe không làm việc gì. -지 말고 V: đừng… mà hãy….‖여기서 사진을 [찍지 마세요]. = Đừng chụp ảnh ở đây.‖[걱정하지 말고] 푹 쉬세요. = Đừng lo mà hãy nghỉ ngơi cho khỏe.
V/A-아/어야 하다 (되다)‖1‖v‖(어|아|{A})야(만)? (하(?!ㄴ국)|해|했|합|한(?!국)|할|되|돼|됐|됩|된|될)‖야하다|야되다‖Phải làm gì‖Gốc + -아/어야 하다 / 되다‖Diễn tả việc bắt buộc hoặc cần thiết. Văn nói hay dùng 되다.‖내일까지 숙제를 [내야 해요]. = Phải nộp bài tập trước ngày mai.‖약을 [먹어야 돼요]. = Phải uống thuốc.
V-(으)ㄹ게요‖1‖e‖{L}게(요)?‖ㄹ게요|을게요‖Tôi sẽ… (hứa, quyết định)‖Gốc không patchim → -ㄹ게요 · có patchim → -을게요‖Người nói hứa hoặc báo cho người nghe việc mình sẽ làm. Chỉ dùng với ngôi thứ nhất, không dùng để hỏi.‖제가 먼저 [전화할게요]. = Tôi sẽ gọi trước.‖여기서 [기다릴게요]. = Tôi sẽ đợi ở đây.
V/A-(으)면‖1‖e‖(으면|면)‖^(V/A|A/V|V|동사)?으?면$‖Nếu… thì…‖Gốc không patchim hoặc ㄹ → -면 · có patchim → -으면‖Nêu điều kiện hoặc giả định cho vế sau.‖시간이 [있으면] 놀러 오세요. = Nếu có thời gian thì đến chơi nhé.‖비가 [오면] 집에 있을 거예요. = Nếu mưa thì tôi sẽ ở nhà.
V-(으)면서‖2‖e‖(으면서|면서)‖면서$‖Vừa… vừa…‖Gốc không patchim hoặc ㄹ → -면서 · có patchim → -으면서‖Hai hành động của cùng một chủ ngữ xảy ra cùng lúc.‖음악을 [들으면서] 공부해요. = Tôi vừa nghe nhạc vừa học.‖밥을 [먹으면서] 텔레비전을 봐요. = Tôi vừa ăn cơm vừa xem tivi.
V/A-네요‖2‖e‖네(요)?‖^(V/A|A/V)?네요?$‖… nhỉ, … quá (nhận ra và cảm thán)‖Gốc + -네요‖Bày tỏ cảm nhận về điều người nói vừa trực tiếp thấy hoặc biết.‖오늘 날씨가 [좋네요]. = Hôm nay thời tiết đẹp quá.‖한국어를 정말 [잘하네요]. = Bạn nói tiếng Hàn giỏi thật.
V/A-지요? (죠?)‖1‖e‖(지요|죠)‖^(V/A|A/V)?지요|죠‖…đúng không? / …chứ‖Gốc + -지요 (rút gọn: -죠)‖Xác nhận điều người nói cho rằng người nghe cũng biết, hoặc nói nhẹ nhàng điều hiển nhiên.‖오늘 [춥지요]? = Hôm nay lạnh nhỉ?‖이 식당 음식이 [맛있죠]? = Đồ ăn quán này ngon đúng không?
V/A-잖아요‖3‖e‖잖아(요)?‖잖아‖…mà, …còn gì (nhắc điều đã biết)‖Gốc + -잖아요‖Nhắc lại điều người nghe cũng biết để giải thích hoặc trách nhẹ. Không dùng với người cần giữ lễ.‖오늘 [휴일이잖아요]. = Hôm nay là ngày nghỉ mà.‖제가 [말했잖아요]. = Tôi đã nói rồi còn gì.
V/A-거든요‖3‖e‖거든요?‖거든요‖Vì… mà (giải thích thêm)‖Gốc + -거든요‖Đặt ở cuối câu để nêu lý do mà người nghe chưa biết. -거든 giữa câu nghĩa là "nếu… thì" (vế sau là lời nhờ, khuyên).‖먼저 갈게요. 약속이 [있거든요]. = Tôi về trước nhé. Vì tôi có hẹn.‖이 옷을 샀어요. 정말 [싸거든요]. = Tôi đã mua áo này. Vì nó rẻ thật mà.
V/A-군요 / -는군요‖3‖e‖(는군요|군요|구나|는구나)‖군요‖Thì ra…, … nhỉ‖Tính từ + -군요 · động từ + -는군요 · quá khứ + -았/었군요 · thân mật: -(는)구나‖Người nói vừa mới biết điều gì và nói ra với chút ngạc nhiên.‖벌써 [끝났군요]. = Thì ra đã xong rồi.‖매일 [운동하는군요]. = Thì ra ngày nào bạn cũng tập thể dục.
N(이)라서 / N이어서‖2‖c‖(라서|이라서|여서|이어서)‖라서‖Vì là N nên…‖Danh từ có patchim + 이라서 · không patchim + 라서‖Nêu lý do với danh từ. Vế sau không dùng câu mệnh lệnh.‖[휴일이라서] 사람이 많아요. = Vì là ngày nghỉ nên đông người.‖[학생이라서] 할인을 받았어요. = Vì là sinh viên nên tôi được giảm giá.
N(이)라도‖3‖c‖(라도|이라도)‖라도$‖Dù chỉ là N; ít nhất N cũng được‖Danh từ có patchim + 이라도 · không patchim + 라도‖Chọn một thứ tuy không phải tốt nhất nhưng cũng tạm được.‖배고프면 [빵이라도] 드세요. = Nếu đói thì ăn tạm bánh mì đi.‖[잠깐이라도] 쉬세요. = Nghỉ một lát cũng được.
V-기 위해(서)‖3‖v‖기 위(해|한(?!국)|하)‖기위해‖Để làm gì (mục đích)‖Gốc động từ + -기 위해(서) · danh từ + 을/를 위해(서)‖Nêu mục đích, trang trọng hơn -(으)려고. Trước danh từ dùng -기 위한.‖건강을 [지키기 위해서] 운동해요. = Tôi tập thể dục để giữ gìn sức khỏe.‖시험에 [합격하기 위해] 열심히 공부했어요. = Tôi đã học chăm để thi đỗ.
N을/를 위해(서)‖3‖x‖(을|를) 위(해|한(?!국)|하)‖(을|를)/?(를)?위해‖Vì N, cho N‖Danh từ + 을/를 위해(서) · + 을/를 위한 + danh từ‖Nêu người hoặc điều được hưởng lợi, hoặc mục đích.‖[가족을 위해] 요리했어요. = Tôi đã nấu ăn cho gia đình.‖[꿈을 위해서] 노력해요. = Tôi cố gắng vì ước mơ.
V-는 바람에‖3‖v‖는 바람에‖바람에‖Tại vì… nên (kết quả không mong muốn)‖Gốc động từ + -는 바람에‖Nguyên nhân bất ngờ dẫn tới kết quả xấu. Vế sau thường ở quá khứ, không dùng mệnh lệnh.‖늦잠을 [자는 바람에] 지각했어요. = Tại ngủ quên nên tôi đến muộn.‖버스를 [놓치는 바람에] 택시를 탔어요. = Tại lỡ xe buýt nên tôi đi taxi.
V-느라고‖4‖e‖느라(고)?‖느라‖Vì mải… nên…‖Gốc động từ + -느라고‖Vì dành thời gian, sức lực cho vế trước nên vế sau bị ảnh hưởng. Hai vế cùng chủ ngữ.‖[공부하느라고] 전화를 못 받았어요. = Vì mải học nên tôi không nghe được điện thoại.‖이사 [준비하느라] 바빴어요. = Tôi bận vì chuẩn bị chuyển nhà.
V-자마자‖4‖e‖자마자‖자마자‖Ngay sau khi…‖Gốc động từ + -자마자‖Hành động sau xảy ra liền sau hành động trước.‖집에 [오자마자] 잤어요. = Vừa về đến nhà là tôi ngủ ngay.‖수업이 [끝나자마자] 나갔어요. = Vừa tan học là tôi ra ngoài ngay.
V-도록‖4‖e‖도록‖도록$‖Để…, đến mức…‖Gốc + -도록‖Nêu mục đích hoặc mức độ. Vế trước và vế sau có thể khác chủ ngữ.‖모두 [들을 수 있도록] 크게 말해 주세요. = Hãy nói to để mọi người đều nghe được.‖밤이 [새도록] 이야기했어요. = Chúng tôi nói chuyện đến thâu đêm.
V-도록 하다‖3‖v‖도록 (하(?!ㄴ국)|해|했|합)‖도록하다‖Hãy…, cố gắng…; khiến ai làm gì‖Gốc động từ + -도록 하다‖Khuyên bảo, yêu cầu nhẹ nhàng hoặc nói quyết tâm; cũng dùng để nói cho ai làm gì.‖일찍 [자도록 하세요]. = Hãy cố ngủ sớm.‖내일은 늦지 [않도록 하겠습니다]. = Ngày mai tôi sẽ cố không đến muộn.
V/A-(으)ㄹ 뿐만 아니라‖4‖x‖뿐(만)? 아니라‖뿐만아니라‖Không những… mà còn…‖Gốc + -(으)ㄹ 뿐만 아니라 · danh từ + 뿐만 아니라‖Thêm một điều cùng chiều với điều trước. Vế sau hay có 도.‖이 식당은 [맛있을 뿐만 아니라] 싸요. = Quán này không những ngon mà còn rẻ.‖그는 [영어뿐만 아니라] 한국어도 잘해요. = Anh ấy không những giỏi tiếng Anh mà còn giỏi tiếng Hàn.
V/A-(으)ㄹ 뿐이다‖4‖v‖{L} 뿐(이|입|인)‖ㄹ뿐이다|을뿐이다‖Chỉ… mà thôi‖Gốc + -(으)ㄹ 뿐이다 · danh từ + 뿐이다‖Nhấn mạnh không có gì khác ngoài điều đó.‖저는 할 일을 [했을 뿐이에요]. = Tôi chỉ làm việc phải làm thôi.‖그냥 조금 [피곤할 뿐이에요]. = Tôi chỉ hơi mệt thôi.
V/A-(으)ㄹ 수밖에 없다‖4‖v‖{L} 수밖에‖수밖에‖Chỉ còn cách…, đành phải…‖Gốc + -(으)ㄹ 수밖에 없다‖Không có lựa chọn nào khác, hoặc kết quả tất yếu.‖비가 와서 집에 [있을 수밖에 없었어요]. = Trời mưa nên tôi đành ở nhà.‖매일 연습하니까 [잘할 수밖에 없어요]. = Ngày nào cũng luyện nên giỏi là phải.
V-(으)ㄹ 만하다‖4‖v‖{L} 만(하|한(?!국)|해|했|합)‖ㄹ만하다‖Đáng để…, cũng được‖Gốc động từ + -(으)ㄹ 만하다‖Nói việc gì có giá trị để làm, hoặc ở mức chấp nhận được.‖이 영화는 [볼 만해요]. = Phim này đáng xem.‖한국에서 [가 볼 만한] 곳이 어디예요? = Ở Hàn có chỗ nào đáng đi không?
V/A-(으)ㄹ까 봐(서)‖4‖v‖{L}까 (봐|봤)‖까봐‖Vì sợ rằng…‖Gốc + -(으)ㄹ까 봐(서)‖Lo điều gì xảy ra nên làm vế sau. Vế sau không dùng mệnh lệnh, đề nghị.‖[늦을까 봐] 택시를 탔어요. = Sợ muộn nên tôi đi taxi.‖[잊어버릴까 봐서] 메모했어요. = Sợ quên nên tôi ghi lại.
V/A-(으)ㄹ 텐데‖4‖v‖{L} 텐데‖텐데‖Chắc là… (mà/nên)…‖Gốc + -(으)ㄹ 텐데‖Phỏng đoán kèm lo lắng, tiếc hoặc làm bối cảnh cho vế sau.‖[바쁠 텐데] 와 줘서 고마워요. = Chắc bạn bận mà vẫn đến, cảm ơn nhé.‖길이 [막힐 텐데] 일찍 출발하세요. = Chắc sẽ tắc đường, hãy đi sớm nhé.
V/A-(으)ㄹ수록‖4‖e‖{L}수록‖수록‖Càng… càng…‖(Gốc + -(으)면) gốc + -(으)ㄹ수록‖Mức độ vế trước tăng thì vế sau cũng thay đổi theo.‖한국어는 [배울수록] 재미있어요. = Tiếng Hàn càng học càng thú vị.‖날씨가 [추울수록] 감기에 조심해야 해요. = Trời càng lạnh càng phải cẩn thận cảm cúm.
V/A-(으)ㄹ지도 모르다‖4‖v‖{L}지도 (모르|몰)‖지도모르‖Có lẽ…, biết đâu…‖Gốc + -(으)ㄹ지도 모르다‖Đoán một khả năng không chắc chắn.‖오후에 비가 [올지도 몰라요]. = Chiều có thể sẽ mưa.‖그 사람이 벌써 [갔을지도 몰라요]. = Có lẽ người đó đã đi rồi.
V/A-(으)ㄹ 리(가) 없다‖4‖v‖{L} 리(가|는)? (없|있)‖리가없‖Không thể nào…‖Gốc + -(으)ㄹ 리가 없다‖Người nói tin chắc điều đó không đúng.‖그가 거짓말을 [할 리가 없어요]. = Anh ấy không thể nào nói dối.‖벌써 [끝났을 리가 없어요]. = Không lý nào đã xong rồi.
V/A-(으)ㄴ/는 척하다‖4‖v‖{N} (척|체)(하(?!ㄴ국)|해|했|한(?!국)|합)‖척하다‖Giả vờ…‖Động từ + -는 척하다 · tính từ / quá khứ + -(으)ㄴ 척하다‖Làm ra vẻ như thật dù không phải. Có thể thay bằng -는 체하다.‖[자는 척했어요]. = Tôi giả vờ ngủ.‖그는 [아는 척했어요]. = Anh ấy làm ra vẻ biết.
V/A-(으)ㄴ/는데도‖5‖e‖(는데도|은데도|ㄴ데도)‖데도$|데도불구‖Mặc dù… nhưng vẫn…‖Động từ + -는데도 · tính từ + -(으)ㄴ데도‖Kết quả trái với điều người ta nghĩ từ vế trước. Nhấn mạnh hơn: -는데도 불구하고.‖약을 [먹었는데도] 안 나아요. = Uống thuốc rồi mà vẫn không khỏi.‖[비싼데도] 사람이 많아요. = Đắt mà vẫn đông người.
V/A-(으)ㄴ/는 반면(에)‖5‖v‖{N} 반면‖반면‖Trong khi…, ngược lại…‖Động từ + -는 반면(에) · tính từ + -(으)ㄴ 반면(에)‖So sánh hai mặt trái ngược nhau.‖월급이 [많은 반면에] 일이 힘들어요. = Lương cao nhưng ngược lại công việc vất vả.‖형은 [조용한 반면] 동생은 활발해요. = Anh trầm tính, còn em thì hoạt bát.
V/A-(으)ㄴ/는 셈이다‖5‖v‖{N} 셈(이|입|인)‖셈이다‖Coi như là…, gần như…‖Động từ + -는/-(으)ㄴ 셈이다 · tính từ + -(으)ㄴ 셈이다‖Tính ra thì có thể xem như vậy.‖거의 다 [한 셈이에요]. = Coi như đã làm gần xong.‖일주일에 다섯 번 가니까 매일 [가는 셈이에요]. = Một tuần đi năm lần nên coi như ngày nào cũng đi.
V/A-(으)ㄴ/는 대로‖3‖v‖{N} 대로‖는대로|^대로$‖Theo như…; ngay khi…‖Động từ + -는 대로 / -(으)ㄴ 대로 · danh từ + 대로‖Làm đúng như vế trước, hoặc làm ngay sau khi vế trước xong.‖제가 [말하는 대로] 써 보세요. = Hãy viết theo như tôi nói.‖[도착하는 대로] 연락할게요. = Đến nơi tôi sẽ liên lạc ngay.
V/A-(으)ㄴ/는 모양이다‖4‖v‖({N}|{L}) 모양(이|입|인)‖모양이다‖Hình như…, có vẻ…‖Động từ + -는 모양이다 · tính từ / quá khứ + -(으)ㄴ 모양이다 · tương lai + -(으)ㄹ 모양이다‖Đoán dựa trên dấu hiệu quan sát được, không nói về bản thân.‖밖에 비가 [오는 모양이에요]. = Hình như ngoài trời đang mưa.‖시험이 [어려운 모양이에요]. = Có vẻ bài thi khó.
V/A-나 보다 / -(으)ㄴ가 보다‖4‖v‖((?<!만|떠|어|끝|지|타|빛)나|은가|ㄴ가) (봐|봅니|보네|보다|봤|본데|보군)‖나보다|가보다‖Hình như…, chắc là…‖Động từ + -나 보다 · tính từ + -(으)ㄴ가 보다 · danh từ + 인가 보다‖Đoán từ điều nhìn thấy hoặc nghe được, hay dùng trong văn nói.‖집에 아무도 [없나 봐요]. = Hình như ở nhà không có ai.‖많이 [피곤한가 봐요]. = Chắc là bạn mệt lắm.
V-(으)ㄴ/는 김에‖4‖v‖{N} 김에‖김에‖Nhân tiện… thì…‖Động từ + -는 김에 / -(으)ㄴ 김에‖Tận dụng dịp làm việc này để làm luôn việc khác.‖시장에 [가는 김에] 과일도 사 왔어요. = Nhân tiện đi chợ tôi mua luôn trái cây.‖[말이 나온 김에] 지금 정합시다. = Nhân nói đến thì quyết luôn đi.
V-(으)ㄴ 채(로)‖5‖v‖{M} 채(로)?‖채로?$‖Trong khi vẫn giữ nguyên trạng thái…‖Gốc động từ + -(으)ㄴ 채(로)‖Làm việc khác khi trạng thái trước vẫn giữ nguyên.‖옷을 [입은 채로] 잤어요. = Tôi mặc nguyên quần áo mà ngủ.‖창문을 [연 채] 나갔어요. = Tôi ra ngoài mà để cửa sổ mở.
V-는 길에 / 길이다‖3‖v‖는 길(에|이|입)‖는길‖Trên đường đi…‖가다/오다 + -는 길에 · -는 길이다‖Đang trên đường đi đâu đó, tiện thể làm việc khác.‖집에 [오는 길에] 빵을 샀어요. = Trên đường về nhà tôi đã mua bánh.‖지금 회사에 [가는 길이에요]. = Tôi đang trên đường đến công ty.
V-는 동안‖3‖v‖는 동안‖는동안‖Trong khi, trong lúc…‖Gốc động từ + -는 동안(에)‖Khoảng thời gian vế trước diễn ra thì vế sau cũng xảy ra.‖아이가 [자는 동안] 청소했어요. = Trong lúc con ngủ tôi đã dọn dẹp.‖[기다리는 동안] 책을 읽었어요. = Trong lúc đợi tôi đọc sách.
V-다(가) 보면‖3‖v‖다(가)? 보면‖다가?보면‖Cứ… thì sẽ…‖Gốc động từ + -다(가) 보면‖Nếu tiếp tục làm vế trước thì sẽ có kết quả vế sau.‖[연습하다 보면] 잘하게 될 거예요. = Cứ luyện tập rồi sẽ giỏi lên.‖[살다 보면] 힘든 일도 있어요. = Sống ở đời rồi cũng có lúc vất vả.
V-다(가) 보니(까)‖4‖v‖다(가)? 보니‖다가?보니‖Làm một hồi thì mới thấy…‖Gốc động từ + -다(가) 보니(까)‖Trong khi làm hoặc sau khi làm nhiều lần thì nhận ra điều mới.‖자주 [만나다 보니까] 친해졌어요. = Gặp nhau thường xuyên nên thân lúc nào không hay.‖[걷다 보니] 집에 도착했어요. = Đi bộ một hồi thì đã về đến nhà.
V-(으)려던 참이다‖4‖v‖려던 참‖던참‖Đang định… thì…‖Gốc động từ + -(으)려던 참이다‖Đúng lúc sắp làm việc gì.‖지금 [나가려던 참이었어요]. = Tôi đang định ra ngoài đây.‖저도 [전화하려던 참이었어요]. = Tôi cũng đang định gọi điện.
V-(으)ㄹ 걸 그랬다‖4‖v‖{L} 걸 그랬‖걸그랬‖Biết thế đã… (tiếc)‖Gốc động từ + -(으)ㄹ 걸 그랬다‖Tiếc vì đã không làm việc gì trong quá khứ.‖일찍 [출발할 걸 그랬어요]. = Biết thế đã xuất phát sớm.‖우산을 [가져올 걸 그랬어요]. = Biết thế đã mang ô.
V-곤 하다‖4‖v‖곤 (하(?!ㄴ국)|해|했|합)‖곤하다‖Thường hay…‖Gốc động từ + -곤 하다‖Việc lặp lại nhiều lần như một thói quen.‖주말에는 영화를 [보곤 해요]. = Cuối tuần tôi thường xem phim.‖어릴 때 여기서 [놀곤 했어요]. = Hồi nhỏ tôi hay chơi ở đây.
V-고 말다‖4‖v‖고 (말았|말겠|말)(?!고)‖고말다‖Cuối cùng đã… (tiếc); nhất định sẽ…‖Gốc động từ + -고 말았다 · -고 말겠다‖Quá khứ: kết quả không mong muốn đã xảy ra. Với 겠: quyết tâm mạnh.‖기차를 [놓치고 말았어요]. = Rốt cuộc tôi đã lỡ tàu.‖꼭 [합격하고 말겠어요]. = Tôi nhất định sẽ đỗ.
V/A-더라고요‖4‖e‖더라(고)?(요)?‖더라고‖Tôi thấy là… (kể điều đã trải qua)‖Gốc + -더라고요‖Kể lại điều chính mình đã trực tiếp thấy, nghe, cảm nhận.‖그 식당이 정말 [맛있더라고요]. = Tôi thấy quán đó ngon thật.‖어제는 사람이 [많더라고요]. = Hôm qua tôi thấy đông người lắm.
V/A-던데(요)‖3‖e‖던데(요)?‖던데‖Tôi thấy… mà (đã trực tiếp biết)‖Gốc + -던데(요)‖Nhắc điều mình đã thấy trong quá khứ để làm bối cảnh hoặc bày tỏ ý khác.‖그 옷 [예쁘던데요]. = Cái áo đó tôi thấy đẹp mà.‖아까 누가 [찾아왔던데] 만났어요? = Lúc nãy có người tìm, bạn gặp chưa?
V/A-던 · -았/었던‖4‖e‖던‖던$‖Đã từng…, … dở (hồi tưởng)‖Gốc + -던 + danh từ · -았/었던 + danh từ‖Nhớ lại việc hay làm hoặc còn dở trong quá khứ. -았/었던: việc đã xong.‖이건 제가 [마시던] 커피예요. = Đây là cà phê tôi đang uống dở.‖어릴 때 [살았던] 집이에요. = Đây là ngôi nhà tôi từng sống hồi nhỏ.
V/A-길래‖4‖e‖길래‖^(V/A)?길래$‖Vì thấy… nên…‖Gốc + -길래‖Nêu lý do từ điều người nói nhận thấy; vế sau là hành động của người nói. Hay dùng trong văn nói.‖[맛있어 보이길래] 샀어요. = Thấy trông ngon nên tôi mua.‖비가 [오길래] 우산을 샀어요. = Thấy trời mưa nên tôi mua ô.
V/A-아/어도‖2‖e‖(어|아|{A})도‖어도$|아무리‖Dù… cũng…‖Gốc + -아/어도 (hay đi với 아무리)‖Vế sau không thay đổi dù có vế trước.‖[바빠도] 아침은 꼭 먹어요. = Dù bận tôi vẫn ăn sáng.‖아무리 [찾아도] 없어요. = Tìm mãi cũng không thấy.
V-아/어야겠다‖3‖e‖(어|아|{A})야겠(다|어요|어|습니다|네요)‖야겠다‖Chắc phải… thôi‖Gốc + -아/어야겠다‖Người nói quyết định hoặc thấy cần làm việc gì.‖이제 [자야겠어요]. = Giờ tôi phải đi ngủ thôi.‖살을 [빼야겠어요]. = Tôi phải giảm cân thôi.
V/A-다고 하다 (câu gián tiếp)‖3‖x‖(는|ㄴ|{P}|\\S)다고 (하(?!ㄴ국)|해|했|합|한(?!국)|말|들|생각)‖다고하다‖Nói rằng, nghe nói rằng…‖Động từ + -(느)ㄴ다고 하다 · tính từ + -다고 하다 · danh từ + (이)라고 하다‖Kể lại lời người khác nói. Rút gọn trong văn nói: -대요.‖내일 비가 [온다고 해요]. = Nghe nói mai mưa.‖친구가 [바쁘다고 했어요]. = Bạn tôi nói là bận.
V/A-대요 (câu gián tiếp rút gọn)‖3‖e‖(는대요|ㄴ대요|대요|는대)‖대요$‖Nghe nói…, bảo là…‖Tính từ + -대요 · động từ + -(느)ㄴ대요‖Dạng rút gọn của -다고 해요, dùng khi nói chuyện.‖내일 [춥대요]. = Nghe nói mai lạnh.‖민수는 못 [온대요]. = Minsu bảo là không đến được.
V-(으)라고 하다‖3‖v‖(으라고|라고) (하(?!ㄴ국)|해|했|합|한(?!국)|말)‖으라고하다‖Bảo ai làm gì‖Gốc động từ + -(으)라고 하다‖Kể lại lời yêu cầu, mệnh lệnh.‖의사가 푹 [쉬라고 했어요]. = Bác sĩ bảo nghỉ ngơi nhiều.‖엄마가 일찍 [오라고 하셨어요]. = Mẹ bảo về sớm.
V-자고 하다‖3‖v‖자고 (하(?!ㄴ국)|해|했|합|한(?!국)|말)‖자고하다‖Rủ làm gì‖Gốc động từ + -자고 하다‖Kể lại lời rủ rê, đề nghị.‖친구가 영화를 [보자고 했어요]. = Bạn rủ tôi xem phim.‖같이 [여행 가자고 해요]. = Họ rủ cùng đi du lịch.
V/A-냐고 하다 (묻다)‖3‖v‖냐고 (하(?!ㄴ국)|해|했|합|묻|물)‖냐고하다‖Hỏi rằng…‖Gốc + -(느/으)냐고 하다 / 묻다‖Kể lại câu hỏi của người khác.‖어디에 [가냐고 물었어요]. = Họ hỏi tôi đi đâu.‖[괜찮냐고 했어요]. = Bạn ấy hỏi tôi có ổn không.
V/A-기는(요)‖4‖e‖기는요?‖기는요$‖…gì đâu (phủ nhận nhẹ)‖Gốc + -기는(요)‖Đáp lại khiêm tốn hoặc không đồng ý với lời người khác.‖[잘하기는요]. 아직 멀었어요. = Giỏi gì đâu. Còn kém lắm.‖[고맙기는요]. = Có gì đâu mà cảm ơn.
V-기 쉽다‖3‖v‖기 (쉽|쉬운|쉬워|쉬우)‖기쉽다‖Dễ…, dễ bị…‖Gốc động từ + -기 쉽다‖Khả năng xảy ra cao, hoặc việc làm dễ dàng.‖겨울에는 감기에 [걸리기 쉬워요]. = Mùa đông dễ bị cảm.‖유리는 [깨지기 쉬워요]. = Thủy tinh dễ vỡ.
V-기(를) 바라다‖3‖v‖기(를)? (바라|바랍|바랄|바래)‖기를바라‖Mong rằng…‖Gốc + -기(를) 바라다‖Lời mong ước hoặc yêu cầu trang trọng.‖행복하게 [살기를 바랍니다]. = Mong bạn sống hạnh phúc.‖빨리 [낫기를 바라요]. = Mong bạn mau khỏe.
V/A-기 마련이다‖5‖v‖(기|게) 마련‖마련이다‖Đương nhiên là sẽ…‖Gốc + -기 마련이다 / -게 마련이다‖Điều tất nhiên, ai hay việc gì cũng vậy.‖누구나 [실수하기 마련이에요]. = Ai rồi cũng có lúc sai.‖겨울이 가면 봄이 [오기 마련이다]. = Đông qua thì xuân ắt tới.
V-기 일쑤이다 / 십상이다‖4‖v‖기 (일쑤|십상)‖일쑤|십상‖Hay bị…, dễ…(việc xấu)‖Gốc động từ + -기 일쑤이다 / -기 십상이다‖Việc không tốt xảy ra thường xuyên hoặc rất dễ xảy ra.‖요즘 약속을 [잊어버리기 일쑤예요]. = Dạo này tôi toàn quên hẹn.‖그렇게 하면 [실패하기 십상이에요]. = Làm vậy thì rất dễ thất bại.
V-든지 (…든지)‖5‖x‖든지‖든지‖Dù… hay…; bất cứ…‖Gốc + -든지 · danh từ + (이)든지‖Chọn cái nào cũng được, không quan trọng.‖[가든지 말든지] 마음대로 하세요. = Đi hay không thì tùy bạn.‖[언제든지] 연락하세요. = Hãy liên lạc bất cứ lúc nào.
V-듯이‖5‖e‖듯(이)?‖듯이$‖Như là…, như thể…‖Gốc + -듯(이)‖So sánh vế sau giống như vế trước.‖땀이 [비 오듯이] 흘러요. = Mồ hôi chảy như mưa.‖사람마다 얼굴이 [다르듯이] 생각도 달라요. = Như khuôn mặt mỗi người mỗi khác, suy nghĩ cũng khác.
V/A-(으)ㄴ/는/(으)ㄹ 듯하다‖4‖v‖({N}|{L}) 듯(하(?!ㄴ국)|해|했|한(?!국)|합|싶)‖듯하다‖Dường như…‖Động từ + -는 듯하다 · tính từ / quá khứ + -(으)ㄴ 듯하다 · tương lai + -(으)ㄹ 듯하다‖Phỏng đoán, trang trọng hơn -는 것 같다.‖눈이 [올 듯해요]. = Trời dường như sắp có tuyết.‖모두 [아는 듯했어요]. = Dường như ai cũng biết.
V-다시피‖4‖e‖다시피‖다시피‖Như (bạn biết)…; gần như…‖Gốc động từ + -다시피‖Với 알다, 보다: "như đã biết, đã thấy". Với -다시피 하다: gần như là.‖[아시다시피] 내일은 휴일입니다. = Như quý vị đã biết, mai là ngày nghỉ.‖도서관에서 [살다시피 했어요]. = Tôi gần như sống ở thư viện.
N에 대해(서)‖3‖x‖에 대(해|하|한(?!국))‖에대해‖Về N‖Danh từ + 에 대해(서) · + 에 대한 + danh từ‖Nêu chủ đề được nói, nghĩ, tìm hiểu.‖한국 [문화에 대해서] 이야기했어요. = Chúng tôi nói về văn hóa Hàn.‖[건강에 대한] 책을 읽어요. = Tôi đọc sách về sức khỏe.
N에 따라(서) · N에 따르면‖4‖x‖에 (따라|따르|따른)‖에따라‖Tùy theo N; theo N‖Danh từ + 에 따라(서) · danh từ + 에 따르면‖에 따라: thay đổi theo N. 에 따르면: dẫn nguồn tin.‖[날씨에 따라] 기분이 달라져요. = Tâm trạng thay đổi tùy theo thời tiết.‖[뉴스에 따르면] 내일 눈이 온대요. = Theo tin tức thì mai có tuyết.
N에 의하면 · N에 의해(서)‖4‖x‖에 의(하(?!ㄴ국)|해|한(?!국))‖에의하면‖Theo N; do N, bởi N‖Danh từ + 에 의하면 · danh từ + 에 의해(서)‖에 의하면 dẫn nguồn; 에 의해 nêu tác nhân hoặc căn cứ, dùng trong văn viết.‖[조사에 의하면] 커피를 많이 마신다고 해요. = Theo khảo sát thì người ta uống nhiều cà phê.‖규칙은 [법에 의해] 정해집니다. = Quy tắc được định ra theo luật.
N에 비해(서)‖3‖x‖에 비(해|하|교)‖에비해‖So với N‖Danh từ + 에 비해(서)‖So sánh với một tiêu chuẩn.‖[가격에 비해서] 품질이 좋아요. = So với giá thì chất lượng tốt.‖[작년에 비해] 많이 늘었어요. = So với năm ngoái thì tăng nhiều.
N을/를 통해(서)‖4‖x‖(을|를) 통(해|하|한(?!국))‖통해‖Thông qua N‖Danh từ + 을/를 통해(서)‖Nêu phương tiện, trung gian hoặc quá trình.‖[친구를 통해서] 알게 됐어요. = Tôi biết được qua bạn.‖[경험을 통해] 배웁니다. = Ta học qua trải nghiệm.
N 덕분에‖3‖x‖덕분(에|이|입)‖덕분‖Nhờ có N‖Danh từ + 덕분에 · động từ + -(으)ㄴ 덕분에‖Nêu nguyên nhân của kết quả tốt, thường kèm ý biết ơn.‖[선생님 덕분에] 합격했어요. = Nhờ thầy cô mà tôi đỗ.‖[도와주신 덕분에] 잘 끝났어요. = Nhờ anh chị giúp mà mọi việc xong tốt đẹp.
N 탓에 / 탓이다‖4‖x‖탓(에|이|입|으)‖탓‖Tại N (kết quả xấu)‖Danh từ + 탓에 · động từ + -는/-(으)ㄴ 탓에‖Nêu nguyên nhân của kết quả xấu, có ý trách.‖[날씨 탓에] 여행이 취소됐어요. = Tại thời tiết nên chuyến đi bị hủy.‖남의 [탓으로] 돌리지 마세요. = Đừng đổ lỗi cho người khác.
N조차 / N마저‖4‖p‖조차(도)?|마저(도)?‖조차|마저‖Đến cả N, ngay cả N‖Danh từ + 조차 / 마저‖조차: đến điều cơ bản nhất cũng (không). 마저: đến cả cái cuối cùng.‖바빠서 [밥조차] 못 먹었어요. = Bận đến mức cơm cũng không ăn được.‖[막내마저] 집을 떠났어요. = Đến cả đứa út cũng rời nhà rồi.
N은/는커녕‖4‖x‖(은|는)커녕‖커녕‖N còn chẳng…, nói gì đến…‖Danh từ + 은/는커녕 · gốc + -기는커녕‖Phủ định điều trước, và cả điều nhỏ hơn cũng không được.‖[저축은커녕] 생활비도 부족해요. = Nói gì tiết kiệm, tiền sinh hoạt còn thiếu.‖[칭찬은커녕] 야단만 맞았어요. = Khen thì chẳng thấy, chỉ bị mắng.
N치고(는)‖4‖p‖치고(는)?‖치고‖So với N thì…; đã là N thì…‖Danh từ + 치고(는)‖Khác với điều thường nghĩ về N, hoặc "N nào cũng".‖[외국인치고는] 발음이 좋아요. = Là người nước ngoài mà phát âm tốt.‖[아이치고] 키가 커요. = So với trẻ con thì cao đấy.
N에다(가)‖4‖p‖에다(가)?‖에다가‖Vào N; cộng thêm N‖Danh từ + 에다(가)‖Thêm hoặc đặt cái gì vào đâu, cộng thêm.‖[커피에다가] 우유를 넣었어요. = Tôi cho sữa vào cà phê.‖[벽에다] 그림을 걸었어요. = Tôi treo tranh lên tường.
N만큼‖3‖p‖만큼(은|이나)?‖만큼‖Bằng N, như N‖Danh từ + 만큼 · động từ + -는/-(으)ㄴ/-(으)ㄹ 만큼‖So sánh mức độ ngang nhau.‖[형만큼] 키가 커요. = Tôi cao bằng anh.‖저도 [선생님만큼] 잘하고 싶어요. = Tôi cũng muốn giỏi như thầy cô.
V-(으)ㄴ/는/(으)ㄹ 만큼‖4‖v‖({N}|{L}) 만큼‖는만큼|ㄹ만큼‖Đến mức…, bằng chừng…‖Động từ + -는/-(으)ㄴ/-(으)ㄹ 만큼‖Vế sau tương ứng với mức độ của vế trước.‖[노력한 만큼] 결과가 나와요. = Cố gắng bao nhiêu thì được bấy nhiêu.‖[먹을 만큼만] 가져가세요. = Chỉ lấy vừa đủ ăn thôi nhé.
V/A-(으)ㄹ 정도로‖5‖v‖{L} 정도(로|이|의|예)‖정도로‖Đến mức…‖Gốc + -(으)ㄹ 정도로 · -(으)ㄹ 정도이다‖Nêu mức độ của vế sau bằng một hình ảnh cụ thể.‖눈물이 [날 정도로] 웃었어요. = Tôi cười đến chảy nước mắt.‖못 [걸을 정도로] 아파요. = Đau đến mức không đi được.
V-(으)나 마나‖4‖v‖(으나|나) 마나‖나마나‖Có… hay không cũng vậy‖Gốc động từ + -(으)나 마나‖Kết quả đã rõ nên làm hay không cũng như nhau.‖[보나 마나] 재미없을 거예요. = Khỏi xem cũng biết là chán.‖[물어보나 마나] 안 된다고 할 거예요. = Hỏi hay không thì họ cũng nói là không được.
V/A-았/었더라면‖4‖e‖더라면‖더라면‖Giá mà đã… thì…‖Gốc + -았/었더라면‖Giả định trái với quá khứ, thường kèm tiếc nuối.‖일찍 [출발했더라면] 안 늦었을 거예요. = Nếu đã đi sớm thì đã không muộn.‖[알았더라면] 도와줬을 텐데. = Giá mà biết thì tôi đã giúp.
V-아/어 봤자‖4‖v‖(어|아|{A}) ?봤자‖봤자‖Dù có… cũng vô ích‖Gốc + -아/어 봤자‖Có làm thì kết quả cũng chẳng thay đổi.‖지금 [가 봤자] 늦었어요. = Giờ có đi cũng muộn rồi.‖[말해 봤자] 소용없어요. = Có nói cũng vô ích.
V-(으)ㄴ/는 이상‖5‖v‖{N} 이상(은)?‖는이상‖Một khi đã…‖Động từ + -(으)ㄴ/는 이상‖Vì đã ở trong tình huống đó nên vế sau là đương nhiên.‖[약속한 이상] 지켜야 해요. = Một khi đã hứa thì phải giữ.‖[시작한 이상] 끝까지 하겠습니다. = Một khi đã bắt đầu, tôi sẽ làm đến cùng.
V/A-(으)므로‖5‖e‖(으므로|므로)‖므로‖Vì… nên… (văn viết)‖Gốc + -(으)므로‖Nêu lý do, căn cứ trong văn viết, thông báo.‖눈이 많이 [오므로] 조심하시기 바랍니다. = Vì tuyết rơi nhiều nên xin cẩn thận.‖사람은 [생각하므로] 존재한다. = Con người tồn tại vì có suy nghĩ.
V-고자 (하다)‖4‖e‖고자‖고자‖Muốn…, để… (trang trọng)‖Gốc động từ + -고자 (하다)‖Nêu ý định, mục đích trong văn viết hoặc phát biểu.‖오늘은 환경 문제를 [말씀드리고자] 합니다. = Hôm nay tôi muốn trình bày về vấn đề môi trường.‖꿈을 [이루고자] 노력합니다. = Tôi nỗ lực để đạt ước mơ.
V/A-(으)ㅁ (danh từ hóa)‖3‖e‖(음|ㅁ)(을|이|은)?‖으?ㅁ$‖Việc…, sự… (biến thành danh từ)‖Gốc không patchim → -ㅁ · có patchim → -음‖Dùng trong ghi chú, thông báo, văn viết.‖회의가 [끝났음]. = Cuộc họp đã kết thúc.‖그가 [범인임을] 알았다. = Đã biết hắn là thủ phạm.
V-아/어 가다 / 오다‖3‖v‖(어|아|{A}) (가고|가는|가요|왔|오고|온)‖어가다|어오다‖Dần dần… (tiếp diễn)‖Gốc + -아/어 가다 (từ nay về sau) · -아/어 오다 (từ trước đến nay)‖Trạng thái hay hành động tiếp diễn theo thời gian.‖일이 거의 다 [끝나 가요]. = Công việc sắp xong rồi.‖십 년 동안 한국어를 [공부해 왔어요]. = Tôi đã học tiếng Hàn suốt mười năm nay.
V-(으)ㄹ 생각이다 / 계획이다‖3‖v‖{L} (생각|계획|예정)(이|입|인)‖생각이다‖Định…, dự định…‖Gốc động từ + -(으)ㄹ 생각이다 / 계획이다 / 예정이다‖Nói dự định; 예정 dùng cho lịch đã định.‖내년에 유학을 [갈 생각이에요]. = Năm sau tôi định đi du học.‖회의는 3시에 [시작할 예정입니다]. = Cuộc họp dự kiến bắt đầu lúc 3 giờ.
아무 N(이)나 · 아무 N도‖3‖x‖(?<=^|\\s)아무(나|도|거나|것도| \\S+(나|도))(?=\\s|$|[.,!?])‖아무‖Bất cứ N nào; không N nào cả‖아무 + N + (이)나 (khẳng định) · 아무 + N + 도 + phủ định‖(이)나: chọn cái nào cũng được. 도 đi với phủ định: hoàn toàn không.‖[아무 때나] 오세요. = Đến lúc nào cũng được.‖집에 [아무도] 없어요. = Ở nhà không có ai.
`;
const GF_JA_LIB = `
mn1-2‖(じゃ|では)(ありません|ない)(?!か)
mn1-3‖ですか
mn3-4‖いくら(です|でし)
mn4-4‖から[^。、]{1,10}まで
mn5-1‖[へに](行|来|帰)[きっりまる]
mn6-3‖[きしちにびみりぎいえけせてねべめれ見着寝来]ませんか
mn6-4‖(?<!し)ましょう(?!か)
mn7-5‖もう[^。、]*ました
mn9-1‖が(あり|分かり|わかり)ま
mn9-2‖が(好き|嫌い|上手|下手)
mn9-3‖(です|ます|ました|でした|だ|い|た)から(?!の)
mn9-4‖(どうして|なぜ)
mn10-1‖に(?![^。、]*ことが)[^。、]{1,12}が(あり|い)ま(す|せ)
mn10-4‖(?<=[一-龥ァ-ンんく])や(?=[一-龥ァ-ンぁ-ん])(?![すりる])
mn11-3‖(どのぐらい|どのくらい|ぐらい|くらい|時間|分|日)(ぐらい|くらい)?かか
mn11-4‖だけ
mn12-2‖より
mn12-3‖どちら[がも]|の(ほう|方)が
mn12-4‖(の中で|で)[^。、]*(一番|いちばん)
mn13-1‖(欲し|ほし)[いくか]
mn13-2‖([きしちにびりぎいえけせてねべめれ見寝]|[読飲休住頼込進悩望組編包踏産]み)(たいです|たい(?![へ])|たかった|たくな|たくて)
mn14-1‖[てで](ください|下さい)(?!ませんか)
mn14-2‖[てで](います|いる|いました|いた|いて)
mn14-3‖ましょうか
mn15-1‖[てで]も(いい|よい|かまいません)
mn15-2‖[てで]は(いけません|いけない|だめ)|ちゃ(だめ|いけ)
mn16-2‖[てで]から
mn17-1‖ないで(ください|下さい)
mn17-2‖なければ(なり|なら|いけ)|なくては(いけ|なら)|なきゃ
mn17-3‖なくても(いい|よい|かまいません)
mn18-1‖が?(でき)(ます|る|ません|ない|ました)
mn18-2‖ことです
mn18-3‖(まえ|前)に
mn19-1‖[ただ]ことが(あり|ある|ない)
mn19-2‖[ただ]り、?[^。]*[ただ]り(し|する)
mn19-3‖[くに]なり(ま|た)|[くに]なっ[てた]|[くに]なる
mn21-1‖と(思|おも)[いうっ]
mn21-2‖と(言|い)(い|っ|う)
mn23-1‖(とき|時)(は|に|、)
mn24-2‖[てで](あげ)
mn24-3‖[てで](もら)
mn24-4‖[てで](くれ)
mn25-1‖[ただ]ら(?!いい)
mn25-2‖([っいくしえけせてねべめれげ見着来寝]て|[んい一-龥]で)も(?!いい|よ|か)
mn26-1‖(ん|の)(です|だ)(?=[。か、がよね]|$)
mn26-2‖[てで]いただけませんか
mn26-3‖[ただ]ら(いい|よい)
mn27-2‖(見え|聞こえ)(ま|る|な)
mn27-3‖しか(?!った|く|り|る)
mn28-1‖ながら
mn28-3‖し、
mn29-2‖[てで]しま[いうっ]
mn30-1‖[てで]あり(ます|ました)|[てで]ある
mn30-2‖[てで]お(き|く|い)
mn31-2‖(よう|おう|こう|そう|とう|もう|ろう|ぼう|のう|ごう)と(思|おも)
mn31-3‖つもり
mn31-4‖予定
mn32-1‖(た|だ|ない)(ほう|方)が(いい|よい)
mn32-2‖(でしょう|だろう)
mn32-3‖かもしれ
mn33-2‖なさい
mn33-3‖という(意味|いみ)
mn34-1‖(とおり|通り)に?
mn34-2‖(た|の|だ)(あと|後)(で|に|、)
mn34-3‖ないで(?!ください|下さい)
mn35-1‖[えけせてねべめれげ]ば(?!いい)
mn35-2‖(?<!よう)なら(?![なんいびぶべ])
mn35-3‖ば[^。、]*ほど
mn36-1‖ように、
mn36-2‖ようになり?
mn36-3‖ようにして
mn37-1‖[わかがさたなばまら](れます|れました|れる|れた|れて)
mn38-1‖の(は|が|を)(?=[^。]*)(?<=[るいただ]の[はがを])
mn39-3‖ので
mn40-2‖かどうか
mn40-3‖[てで]み(ます|る|て|た|ません)
mn41-3‖[てで]くださいませんか
mn42-1‖(ため|為)(に|の|、)
mn43-1‖[いきしちりみびえけれめせなうし](そう)(です|だ|に|な)
mn43-2‖(て|んで|いで)(きま|きた|来)
mn44-1‖すぎ[まるたて]
mn44-2‖(やす|にく)[いく](?=です|。|、|て|な|$)
mn45-1‖(場合|ばあい)(は|に)
mn45-2‖(るのに|いのに|なのに|たのに|だのに)
mn46-1‖(る|た|だ|いる)ところ(です|だ|でし)
mn46-2‖[ただ]ばかり
mn46-3‖はず
mn47-1‖(る|た|だ|い)そう(です|だ)
mn47-2‖よう(です|だ(?!い)|でし)
mn48-1‖[わかがさたなばまら](せます|せました|せる|せた|せて)|させ(ます|る|た|ました|て)
mn48-2‖[わかがさたなばまら]せていただけませんか
mn50-3‖(ございます|でございます)
`;
const GF_JA_NEW = `
Vたまま‖3‖[ただ]まま‖まま‖Vẫn giữ nguyên trạng thái…‖Vた + まま · Nの + まま‖Làm việc khác khi trạng thái trước chưa thay đổi.‖電気を[つけたまま]寝ました。 = Tôi để đèn mà ngủ.‖靴を[はいたまま]入らないでください。 = Đừng đi nguyên giày vào.
Vことにする / ことになる‖3‖こと(に|と)(し|な|す)‖ことにする|ことになる‖Quyết định… / được quyết định là…‖Vる / Vない + ことにする · ことになる‖ことにする: tự mình quyết định. ことになる: do người khác hoặc hoàn cảnh quyết định.‖毎日[走ることにしました]。 = Tôi quyết định chạy bộ mỗi ngày.‖来月[転勤することになりました]。 = Tháng sau tôi phải chuyển công tác.
〜によって / によると‖3‖によ(って|ると|り|れば)‖によ‖Tùy theo N, do N / theo N‖N + によって · N + によると‖によって: tùy theo, bởi. によると: dẫn nguồn tin.‖[人によって]考え方が違います。 = Cách nghĩ khác nhau tùy người.‖[天気予報によると]、明日は雨です。 = Theo dự báo thời tiết, mai mưa.
〜について‖3‖につい(て|ての)‖について‖Về N‖N + について‖Nêu chủ đề được nói hoặc tìm hiểu.‖日本の[文化について]話しました。 = Chúng tôi nói về văn hóa Nhật.‖[この問題について]どう思いますか。 = Bạn nghĩ sao về vấn đề này?
〜として‖3‖として‖として‖Với tư cách là N‖N + として‖Nêu tư cách, vai trò.‖[留学生として]日本に来ました。 = Tôi đến Nhật với tư cách du học sinh.‖[趣味として]絵をかいています。 = Tôi vẽ tranh như một sở thích.
〜にとって‖3‖にとって‖にとって‖Đối với N‖N + にとって‖Đánh giá từ góc nhìn của N.‖[私にとって]家族は大切です。 = Đối với tôi gia đình rất quan trọng.‖[子どもにとって]難しい本です。 = Với trẻ con thì đây là sách khó.
〜ばかり‖3‖(?<![ただ])ばかり‖^〜ばかり‖Toàn là…, chỉ toàn…‖N + ばかり · Vて + ばかりいる‖Lặp đi lặp lại một việc, thường có ý chê.‖[ゲームばかり]しています。 = Suốt ngày chỉ chơi game.‖[食べてばかり]います。 = Chỉ toàn ăn thôi.
〜らしい‖3‖らし[いくか]‖らしい‖Nghe nói, có vẻ…; đúng chất N‖Thể thường / N + らしい‖Đoán theo điều nghe được; sau danh từ còn nghĩa "đúng kiểu N".‖あの店は[おいしいらしいです]。 = Nghe nói quán đó ngon.‖今日は[春らしい]天気です。 = Hôm nay thời tiết đúng chất mùa xuân.
〜みたい‖3‖(?<![てで読飲休住頼込進悩望組編包踏産])みたい(だ|で|な|に|。)‖みたい‖Giống như…, hình như…‖Thể thường / N + みたいだ‖Cách nói thân mật của ようだ.‖[雨みたいです]。 = Hình như trời mưa.‖[夢みたいな]話です。 = Chuyện cứ như mơ.
〜間（に）‖3‖(いる|の|ない)間に?‖間‖Trong khi, trong lúc…‖Vている + 間 · Nの + 間‖間: suốt khoảng thời gian đó. 間に: việc xảy ra tại một lúc trong khoảng đó.‖[寝ている間に]雨が降りました。 = Trong lúc tôi ngủ trời đã mưa.‖[夏休みの間]、国へ帰ります。 = Suốt kỳ nghỉ hè tôi về nước.
〜うちに‖3‖うちに‖うちに‖Trong lúc còn…, tranh thủ khi…‖Vる / Vない / Aい / Nの + うちに‖Làm trước khi trạng thái thay đổi.‖[熱いうちに]食べてください。 = Hãy ăn khi còn nóng.‖[忘れないうちに]書きます。 = Tôi ghi lại trước khi quên.
〜わけではない / わけがない‖3‖わけ(では|じゃ|が)(ない|あり)‖わけ‖Không hẳn là… / không thể nào…‖Thể thường + わけではない · わけがない‖わけではない: phủ định một phần. わけがない: chắc chắn không.‖[嫌いなわけではありません]。 = Không hẳn là tôi ghét.‖彼が[知っているわけがない]。 = Anh ấy không thể nào biết được.
〜べき‖3‖べき‖べき‖Nên…, phải…‖Vる + べきだ (する → すべき)‖Ý kiến về việc nên làm theo lẽ phải.‖約束は[守るべきです]。 = Nên giữ lời hứa.‖もっと[勉強すべきだ]。 = Phải học nhiều hơn.
〜からこそ / 〜こそ‖3‖こそ‖こそ‖Chính vì…, chính N‖N + こそ · thể thường + からこそ‖Nhấn mạnh đúng điều đó chứ không phải điều khác.‖[今年こそ]合格します。 = Chính năm nay tôi sẽ đỗ.‖[好きだからこそ]続けられます。 = Chính vì thích nên mới tiếp tục được.
〜さえ‖3‖さえ‖さえ‖Ngay cả N; chỉ cần…‖N + さえ · N + さえ 〜ば‖Đưa ví dụ cực đoan; với ば: chỉ cần điều đó là đủ.‖[ひらがなさえ]読めません。 = Đến hiragana cũng không đọc được.‖[時間さえあれば]行きます。 = Chỉ cần có thời gian là tôi đi.
〜てほしい‖3‖[てで](ほし|欲し)い‖てほしい‖Muốn ai đó làm gì‖Người + に + Vて + ほしい‖Mong người khác làm việc gì.‖もっと[ゆっくり話してほしいです]。 = Tôi muốn bạn nói chậm hơn.‖母に[元気になってほしい]。 = Tôi mong mẹ khỏe lại.
〜始める / 〜終わる / 〜続ける‖3‖[いきしちびみりえけせてねべめれ](始め|終わ|続け)[まるてたりっ]‖始める|続ける‖Bắt đầu / xong / tiếp tục làm‖Vます (bỏ ます) + 始める · 終わる · 続ける‖Nói giai đoạn của hành động.‖日本語を[習い始めました]。 = Tôi đã bắt đầu học tiếng Nhật.‖雨が[降り続けています]。 = Trời cứ mưa mãi.
`;
