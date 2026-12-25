/* Ngữ pháp theo giáo trình Minna no Nihongo (giải thích và ví dụ do Claude soạn). lv 1 = Sơ cấp 1 (N5, bài 1–25), lv 2 = Sơ cấp 2 (N4, bài 26–50).
   Mỗi dòng: bài | ngữ pháp | ý nghĩa | cách kết hợp | giải thích | ví dụ 1 | dịch 1 | ví dụ 2 | dịch 2 | ví dụ 3 | dịch 3 */
'use strict';
const GRAM_LIB_TXT = {
1: `
1|N1はN2です|N1 là N2|N1 + は + N2 + です|は (đọc là wa) nêu chủ đề, です đứng cuối câu cho lịch sự.|私[は]学生[です]。|Tôi là sinh viên.|あの人[は]先生[です]。|Người kia là giáo viên.|父[は]会社員[です]。|Bố tôi là nhân viên công ty.
1|N1はN2じゃありません|N1 không phải là N2|N1 + は + N2 + じゃありません (ではありません)|Phủ định của です. ではありません trang trọng hơn.|私は医者[じゃありません]。|Tôi không phải bác sĩ.|田中さんは学生[じゃありません]。|Anh Tanaka không phải sinh viên.|これは本[ではありません]。|Đây không phải là sách.
1|N1はN2ですか|N1 có phải là N2 không?|Câu + か|Thêm か cuối câu thành câu hỏi, không đảo trật tự từ.|ミラーさんは会社員です[か]。|Anh Miller là nhân viên công ty phải không?|あの人は誰です[か]。|Người kia là ai?|失礼ですが、おいくつです[か]。|Xin lỗi, anh bao nhiêu tuổi ạ?
1|Nも|N cũng|N + も + Vị ngữ|も thay cho は khi điều nói tới giống câu trước.|私[も]学生です。|Tôi cũng là sinh viên.|グプタさん[も]会社員です。|Anh Gupta cũng là nhân viên công ty.|彼女[も]医者ですか。|Cô ấy cũng là bác sĩ à?
1|N1のN2|N2 của / thuộc N1|N1 + の + N2|の nối hai danh từ, N1 bổ nghĩa cho N2.|私はIMC[の]社員です。|Tôi là nhân viên của IMC.|これは大学[の]先生です。|Đây là giảng viên đại học.|あの人は日本語[の]先生です。|Người kia là giáo viên tiếng Nhật.
2|これ / それ / あれ|cái này / đó / kia|これ・それ・あれ + は + N です|これ gần người nói, それ gần người nghe, あれ xa cả hai.|[これ]は辞書です。|Đây là từ điển.|[それ]は私の傘です。|Đó là ô của tôi.|[あれ]は何ですか。|Kia là cái gì?
2|この / その / あの + N|N này / đó / kia|この・その・あの + N|Luôn đi kèm danh từ, không đứng một mình.|[この]本は私のです。|Quyển sách này là của tôi.|[その]鞄は誰のですか。|Cái cặp đó của ai?|[あの]人は田中さんです。|Người kia là anh Tanaka.
2|S1ですか、S2ですか|... hay là ...?|Câu 1 + か、Câu 2 + か|Câu hỏi lựa chọn. Trả lời thẳng bằng một trong hai, không dùng はい/いいえ.|これは「1」です[か]、「7」です[か]。|Đây là số 1 hay số 7?|それはボールペンです[か]、鉛筆です[か]。|Đó là bút bi hay bút chì?|先生は日本人です[か]、中国人です[か]。|Thầy là người Nhật hay người Trung?
2|Nの (lược danh từ)|cái của N|N1 + の|Khi danh từ sau đã rõ thì bỏ đi, chỉ giữ の.|この傘は私[の]です。|Cái ô này là của tôi.|あれは誰[の]ですか。|Kia là của ai?|そのカメラは日本[の]です。|Máy ảnh đó là của Nhật.
3|ここ / そこ / あそこ|chỗ này / đó / kia|ここ・そこ・あそこ + は + N です|Chỉ địa điểm. こちら・そちら・あちら là cách nói lịch sự.|[ここ]は会議室です。|Đây là phòng họp.|食堂は[あそこ]です。|Nhà ăn ở đằng kia.|受付は[こちら]です。|Quầy lễ tân ở phía này ạ.
3|NはPlaceです|N ở (đâu)|N + は + địa điểm + です|Nói vị trí của người hoặc vật. Hỏi bằng どこ / どちら.|お手洗い[は]どこ[です]か。|Nhà vệ sinh ở đâu?|山田さん[は]事務所[です]。|Anh Yamada ở văn phòng.|エレベーター[は]あちら[です]。|Thang máy ở phía kia.
3|お国はどちらですか|hỏi quốc gia, công ty (lịch sự)|N + は + どちら + ですか|どちら dùng thay どこ khi hỏi lịch sự về nước, công ty, trường.|お国は[どちら]ですか。|Bạn đến từ nước nào?|会社は[どちら]ですか。|Anh làm ở công ty nào?|大学は[どちら]ですか。|Bạn học trường nào?
3|いくらですか|bao nhiêu tiền?|N + は + いくら + ですか|Hỏi giá. Trả lời bằng số + 円.|この靴は[いくら]ですか。|Đôi giày này bao nhiêu tiền?|そのワインは[いくら]ですか。|Chai vang đó bao nhiêu?|全部で[いくら]ですか。|Tổng cộng bao nhiêu?
4|今〜時〜分です|bây giờ là ... giờ ... phút|今 + 〜時 + 〜分 + です|Chú ý cách đọc: よじ (4 giờ), しちじ, くじ; いっぷん, さんぷん, じゅっぷん.|今、四[時]十[分]です。|Bây giờ là 4 giờ 10.|今、九[時]半です。|Bây giờ 9 rưỡi.|今、何[時]ですか。|Bây giờ mấy giờ?
4|Vます / ません / ました / ませんでした|thì của động từ lịch sự|V + ます・ません・ました・ませんでした|ます: thói quen, tương lai. ました: quá khứ. ません / ませんでした: phủ định.|毎朝六時に起き[ます]。|Sáng nào tôi cũng dậy lúc 6 giờ.|昨日勉強し[ませんでした]。|Hôm qua tôi không học.|昨日は十一時に寝[ました]。|Hôm qua tôi ngủ lúc 11 giờ.
4|時間にV|làm V vào lúc ...|thời điểm có số + に + V|Thời điểm có con số thì thêm に. 今日, 明日, 毎日 không thêm.|七時[に]起きます。|Tôi dậy lúc 7 giờ.|六月十日[に]帰ります。|Tôi về ngày 10/6.|日曜日[に]休みます。|Chủ nhật tôi nghỉ.
4|N1からN2まで|từ N1 đến N2|N1 + から + N2 + まで|Chỉ điểm bắt đầu và kết thúc của thời gian, nơi chốn.|九時[から]五時[まで]働きます。|Làm từ 9 đến 5 giờ.|月曜日[から]金曜日[まで]勉強します。|Học từ thứ Hai đến thứ Sáu.|銀行は三時[まで]です。|Ngân hàng mở đến 3 giờ.
5|Place へ行きます・来ます・帰ります|đi / đến / về (đâu)|địa điểm + へ + 行きます・来ます・帰ります|へ (đọc là e) chỉ hướng di chuyển.|京都[へ]行きます。|Tôi đi Kyoto.|日本[へ]来ました。|Tôi đã đến Nhật.|うち[へ]帰ります。|Tôi về nhà.
5|phương tiện + で|đi bằng ...|phương tiện + で + V|で chỉ phương tiện. Đi bộ là 歩いて (không dùng で).|電車[で]行きます。|Đi bằng tàu điện.|飛行機[で]帰ります。|Về bằng máy bay.|駅から歩い[て]帰りました。|Đi bộ về từ ga.
5|người + と|cùng với ...|người + と + V|Làm việc cùng ai. Một mình là 一人で.|友達[と]行きます。|Đi cùng bạn.|家族[と]日本へ来ました。|Đến Nhật cùng gia đình.|誰[と]帰りますか。|Bạn về với ai?
5|いつ|khi nào|いつ + V か|Hỏi thời điểm, không thêm に.|[いつ]日本へ来ましたか。|Bạn đến Nhật khi nào?|[いつ]国へ帰りますか。|Bao giờ bạn về nước?|誕生日は[いつ]ですか。|Sinh nhật bạn ngày nào?
6|NをV|làm V (tác động lên N)|N + を + V|を đánh dấu tân ngữ.|パン[を]食べます。|Ăn bánh mì.|手紙[を]書きます。|Viết thư.|写真[を]撮りました。|Đã chụp ảnh.
6|Place で V|làm V ở ...|địa điểm + で + V|で chỉ nơi diễn ra hành động.|図書館[で]勉強します。|Học ở thư viện.|駅[で]新聞を買います。|Mua báo ở ga.|どこ[で]昼ご飯を食べますか。|Bạn ăn trưa ở đâu?
6|Vませんか|... không? (mời)|Vます (bỏ ます) + ませんか|Rủ, mời một cách lịch sự, tôn trọng ý người nghe.|一緒にお茶を飲み[ませんか]。|Uống trà cùng nhé?|映画を見[ませんか]。|Đi xem phim không?|京都へ行き[ませんか]。|Đi Kyoto không?
6|Vましょう|cùng ... nào|Vます (bỏ ます) + ましょう|Đề nghị cùng làm, hoặc đồng ý lời mời.|ちょっと休み[ましょう]。|Nghỉ một chút nào.|一緒に帰り[ましょう]。|Cùng về nào.|ええ、行き[ましょう]。|Ừ, đi thôi.
7|phương tiện/công cụ で V|làm V bằng ...|công cụ / ngôn ngữ + で + V|で chỉ công cụ, cách thức.|箸[で]食べます。|Ăn bằng đũa.|日本語[で]レポートを書きます。|Viết báo cáo bằng tiếng Nhật.|はさみ[で]紙を切ります。|Cắt giấy bằng kéo.
7|「...」は〜語で何ですか|... tiếng ... nói thế nào?|「từ」+ は + ngôn ngữ + で + 何ですか|Hỏi cách nói một từ bằng ngôn ngữ khác.|「ありがとう」は英語[で何ですか]。|"Arigatou" tiếng Anh là gì?|これは日本語[で何ですか]。|Cái này tiếng Nhật là gì?|「Sách」は日本語[で何ですか]。|"Sách" tiếng Nhật là gì?
7|người に あげます・貸します・教えます|cho / cho mượn / dạy ai|người + に + N + を + V|に chỉ người nhận.|母[に]花をあげます。|Tặng hoa cho mẹ.|友達[に]本を貸しました。|Cho bạn mượn sách.|学生[に]英語を教えます。|Dạy tiếng Anh cho sinh viên.
7|người に・から もらいます・借ります・習います|nhận / mượn / học từ ai|người + に (から) + N + を + V|に hoặc から chỉ người cho.|父[に]時計をもらいました。|Được bố cho đồng hồ.|友達[から]お金を借りました。|Mượn tiền từ bạn.|先生[に]日本語を習います。|Học tiếng Nhật từ thầy.
7|もうVました|đã ... rồi|もう + Vました|Hỏi đã làm chưa. Chưa thì trả lời いいえ、まだです.|[もう]昼ご飯を食べ[ました]か。|Bạn ăn trưa chưa?|[もう]荷物を送り[ました]。|Tôi gửi đồ rồi.|いいえ、[まだ]です。|Chưa, chưa làm.
8|Tính từ な / い + です|câu tính từ|N は + Aな(bỏ な)/Aい + です|Cả hai loại đứng trước です. Tính từ い giữ い.|桜はきれい[です]。|Hoa anh đào đẹp.|富士山は高い[です]。|Núi Phú Sĩ cao.|この町は静か[です]。|Thị trấn này yên tĩnh.
8|Phủ định của tính từ|không ...|Aな + じゃありません / Aい → くないです|いい đổi thành よくないです.|暇[じゃありません]。|Không rảnh.|この本は面白[くないです]。|Sách này không hay.|天気はよ[くないです]。|Thời tiết không đẹp.
8|Tính từ + N|N ...|Aな + な + N / Aい + N|Tính từ な thêm な khi đứng trước danh từ.|京都は有名[な]町です。|Kyoto là thành phố nổi tiếng.|白[い]車を買いました。|Mua xe trắng.|親切[な]人です。|Là người tốt bụng.
8|〜はどうですか / どんなN|... thế nào? / N như thế nào?|N は どうですか / どんな + N|どう hỏi cảm nhận; どんな hỏi tính chất của danh từ.|日本の生活は[どう]ですか。|Cuộc sống ở Nhật thế nào?|奈良は[どんな]町ですか。|Nara là thành phố thế nào?|[どんな]料理が好きですか。|Bạn thích món nào?
8|S1が、S2|..., nhưng ...|Câu 1 + が、Câu 2|Nối hai ý trái ngược.|日本の食べ物は美味しいです[が]、高いです。|Đồ ăn Nhật ngon nhưng đắt.|仕事は忙しいです[が]、面白いです。|Việc bận nhưng thú vị.|漢字は難しいです[が]、楽しいです。|Chữ Hán khó nhưng vui.
9|Nがあります・分かります|có / hiểu N|N + が + あります・分かります|Các động từ này dùng が, không dùng を.|お金[が]あります。|Tôi có tiền.|英語[が]分かります。|Tôi hiểu tiếng Anh.|約束[が]あります。|Tôi có hẹn.
9|Nが好き・嫌い・上手・下手です|thích / ghét / giỏi / kém N|N + が + 好き・嫌い・上手・下手 + です|Đối tượng của sở thích, khả năng đi với が.|音楽[が好きです]。|Tôi thích nhạc.|姉は料理[が上手です]。|Chị tôi nấu ăn giỏi.|私は歌[が下手です]。|Tôi hát dở.
9|S1から、S2|vì S1 nên S2|Câu 1 + から、Câu 2|から đứng sau mệnh đề nguyên nhân.|時間がありません[から]、タクシーで行きます。|Vì không có thời gian nên đi taxi.|用事があります[から]、帰ります。|Vì bận nên tôi về.|暑いです[から]、窓を開けます。|Vì nóng nên mở cửa sổ.
9|どうして|tại sao|どうして + Câu + か|Trả lời bằng ...からです.|[どうして]休みましたか。|Sao bạn nghỉ?|[どうして]日本語を勉強しますか。|Sao bạn học tiếng Nhật?|熱がありました[から]です。|Vì tôi bị sốt.
10|PlaceにNがあります・います|ở ... có N|nơi + に + N + が + あります / います|あります cho đồ vật, cây cối; います cho người, động vật.|机の上に本[があります]。|Trên bàn có sách.|公園に子供[がいます]。|Trong công viên có trẻ em.|庭に犬[がいます]。|Trong vườn có chó.
10|NはPlaceにあります・います|N ở ...|N + は + nơi + に + あります / います|Khi N là chủ đề đã biết.|東京ディズニーランド[は]千葉県[にあります]。|Disneyland Tokyo ở tỉnh Chiba.|ミラーさんは事務所[にいます]。|Anh Miller ở văn phòng.|猫はベッドの下[にいます]。|Mèo ở dưới giường.
10|N1の上・下・前・後ろ...|vị trí tương đối|N1 + の + từ chỉ vị trí + に|Ghép từ chỉ vị trí sau N1 bằng の.|銀行[の隣]にスーパーがあります。|Cạnh ngân hàng có siêu thị.|箱[の中]に手紙があります。|Trong hộp có thư.|駅[の前]で会います。|Gặp trước ga.
10|N1やN2 (など)|N1, N2... (liệt kê)|N1 + や + N2 (+ など)|や liệt kê không đầy đủ.|机の上に本[や]ペンがあります。|Trên bàn có sách, bút...|冷蔵庫に肉[や]野菜があります。|Trong tủ lạnh có thịt, rau...|公園に桜[や]桃[など]があります。|Công viên có anh đào, đào...
11|Cách đếm|số lượng|N + を/が + số + đơn vị + V|Lượng từ đặt ngay trước động từ, không cần trợ từ.|りんごを[四つ]買いました。|Mua 4 quả táo.|切手を[五枚]ください。|Cho tôi 5 con tem.|子供が[二人]います。|Có 2 con.
11|khoảng thời gian に N回|... lần trong ...|khoảng thời gian + に + số + 回 + V|Nói tần suất.|一週間[に]三[回]泳ぎます。|Một tuần bơi 3 lần.|一か月[に]二[回]映画を見ます。|Một tháng xem phim 2 lần.|一年[に]一[回]国へ帰ります。|Một năm về nước 1 lần.
11|どのぐらい〜かかります|mất bao lâu / bao nhiêu|どのぐらい + かかります|Hỏi thời gian, tiền bạc cần dùng.|駅まで[どのぐらいかかります]か。|Ra ga mất bao lâu?|バスで二十分[ぐらいかかります]。|Đi buýt mất khoảng 20 phút.|国まで飛行機で五時間[かかります]。|Về nước bay mất 5 tiếng.
11|N だけ|chỉ N|N/số + だけ|Giới hạn.|休みは日曜日[だけ]です。|Chỉ nghỉ chủ nhật.|百円[だけ]あります。|Chỉ có 100 yên.|一人[だけ]来ました。|Chỉ một người đến.
12|Quá khứ của danh từ, tính từ|đã là / đã ...|N・Aな + でした / Aい → かったです|Phủ định quá khứ: じゃありませんでした / くなかったです.|昨日は雨[でした]。|Hôm qua mưa.|旅行は楽し[かったです]。|Chuyến đi vui.|テストは難し[くなかったです]。|Bài thi không khó.
12|N1はN2より〜です|N1 ... hơn N2|N1 + は + N2 + より + tính từ|So sánh hơn.|この車はあの車[より]大きいです。|Xe này to hơn xe kia.|東京は大阪[より]人が多いです。|Tokyo đông hơn Osaka.|今日は昨日[より]寒いです。|Hôm nay lạnh hơn hôm qua.
12|N1とN2とどちらが〜|N1 và N2, cái nào ... hơn?|N1 + と + N2 と どちらが + tính từ + ですか|Trả lời: N のほうが + tính từ.|海と山と[どちらが]好きですか。|Biển và núi, thích cái nào?|夏[のほうが]好きです。|Tôi thích mùa hè hơn.|[どちら]も好きです。|Cái nào tôi cũng thích.
12|N の中で N が一番|trong ..., N ... nhất|N(nhóm) + の中で + 何/誰/どこ + が一番 + tính từ|So sánh nhất.|果物[の中で]何[が一番]好きですか。|Trong các loại quả bạn thích gì nhất?|一年[で]夏[が一番]暑いです。|Trong năm mùa hè nóng nhất.|家族[の中で]父[が一番]背が高いです。|Trong nhà bố cao nhất.
13|Nが欲しいです|muốn có N|N + が + 欲しいです|Chỉ dùng cho mong muốn của người nói (hoặc hỏi người nghe).|車[が欲しいです]。|Tôi muốn có ô tô.|新しい靴[が欲しいです]。|Tôi muốn giày mới.|今、何[が]一番[欲しいです]か。|Giờ bạn muốn gì nhất?
13|Vたいです|muốn làm V|Vます (bỏ ます) + たいです|Chia như tính từ い. Trợ từ を có thể đổi thành が.|日本へ行き[たいです]。|Tôi muốn đi Nhật.|何か食べ[たいです]。|Muốn ăn gì đó.|今日は働き[たくないです]。|Hôm nay không muốn làm.
13|PlaceへV/N に行きます|đi (đâu) để làm gì|nơi + へ + Vます(bỏ ます)/N + に + 行きます・来ます・帰ります|に chỉ mục đích di chuyển.|神戸へインド料理を食べ[に行きます]。|Đến Kobe ăn món Ấn.|日本へ美術の勉強[に来ました]。|Đến Nhật học mỹ thuật.|うちへ昼ご飯を食べ[に帰ります]。|Về nhà ăn trưa.
14|Vてください|hãy V|Vて + ください|Yêu cầu, nhờ vả, mời. Thể て: nhóm 1 う・つ・る→って, む・ぶ・ぬ→んで, く→いて, ぐ→いで, す→して; nhóm 2 bỏ る thêm て; する→して, 来る→来て.|名前を書い[てください]。|Hãy viết tên.|ちょっと待っ[てください]。|Đợi một chút.|どうぞ、食べ[てください]。|Xin mời ăn.
14|Vています (đang)|đang V|Vて + います|Hành động đang diễn ra.|ミラーさんは今、電話し[ています]。|Anh Miller đang gọi điện.|雨が降っ[ています]。|Trời đang mưa.|何をし[ています]か。|Bạn đang làm gì?
14|Vましょうか|để tôi V nhé?|Vます (bỏ ます) + ましょうか|Đề nghị giúp đỡ.|荷物を持ち[ましょうか]。|Để tôi xách đồ nhé?|窓を閉め[ましょうか]。|Tôi đóng cửa nhé?|タクシーを呼び[ましょうか]。|Tôi gọi taxi nhé?
15|Vてもいいです|được phép V|Vて + もいいです(か)|Cho phép, xin phép.|写真を撮っ[てもいいです]か。|Tôi chụp ảnh được không?|ここに座っ[てもいいです]よ。|Ngồi đây được đấy.|この辞書を使っ[てもいいです]か。|Tôi dùng từ điển này được không?
15|Vてはいけません|không được V|Vて + はいけません|Cấm đoán.|ここでたばこを吸っ[てはいけません]。|Không được hút thuốc ở đây.|ここに車を止め[てはいけません]。|Không được đỗ xe ở đây.|試験中、話し[てはいけません]。|Đang thi không được nói chuyện.
15|Vています (trạng thái)|trạng thái, nghề, thói quen|Vて + います|Kết hôn, sống, biết, làm nghề, bán/sản xuất. Phủ định của 知っています là 知りません.|私は結婚し[ています]。|Tôi đã kết hôn.|大阪に住ん[でいます]。|Tôi sống ở Osaka.|IMCはソフトを作っ[ています]。|IMC làm phần mềm.
16|V1て、V2て、V3|làm V1 rồi V2 rồi V3|V1て、V2て、V3ます|Kể các hành động theo thứ tự. Thì do động từ cuối quyết định.|朝起き[て]、シャワーを浴び[て]、会社へ行きます。|Dậy, tắm rồi đi làm.|京都へ行っ[て]、お寺を見ました。|Đến Kyoto rồi xem chùa.|駅まで歩い[て]、電車に乗ります。|Đi bộ ra ga rồi lên tàu.
16|V1てから、V2|sau khi V1 thì V2|V1て + から、V2|Nhấn mạnh V1 xong mới làm V2.|仕事が終わっ[てから]、泳ぎに行きます。|Xong việc rồi đi bơi.|お金を入れ[てから]、ボタンを押してください。|Bỏ tiền vào rồi ấn nút.|国へ帰っ[てから]、何をしますか。|Về nước rồi bạn làm gì?
16|Aくて / Aで / Nで|nối tính từ, danh từ|Aい→くて / Aな・N + で|Nối các đặc điểm cùng chiều.|この部屋は広[くて]、明るいです。|Phòng này rộng và sáng.|彼はハンサム[で]、親切です。|Anh ấy đẹp trai và tốt bụng.|奈良は静か[で]、きれいな町です。|Nara yên tĩnh và đẹp.
16|N1はN2がAです|N1 có N2 ...|N1 + は + N2 + が + tính từ|Miêu tả một bộ phận, đặc điểm.|象[は]鼻[が]長いです。|Voi có vòi dài.|大阪[は]食べ物[が]美味しいです。|Osaka đồ ăn ngon.|マリアさん[は]髪[が]短いです。|Chị Maria tóc ngắn.
17|Vないでください|đừng V|Vない + でください|Yêu cầu không làm gì. Thể ない: nhóm 1 đổi đuôi sang hàng あ (う→わ) + ない; nhóm 2 bỏ る; する→しない, 来る→こない.|ここで写真を撮ら[ないでください]。|Đừng chụp ảnh ở đây.|心配し[ないでください]。|Đừng lo.|傘を忘れ[ないでください]。|Đừng quên ô.
17|Vなければなりません|phải V|Vない (bỏ い) + ければなりません|Bắt buộc phải làm.|薬を飲ま[なければなりません]。|Phải uống thuốc.|レポートを出さ[なければなりません]。|Phải nộp báo cáo.|靴を脱が[なければなりません]。|Phải cởi giày.
17|Vなくてもいいです|không cần V|Vない (bỏ い) + くてもいいです|Không bắt buộc.|明日は来[なくてもいいです]。|Mai không cần đến.|お金を払わ[なくてもいいです]。|Không cần trả tiền.|靴を脱が[なくてもいいです]。|Không cần cởi giày.
17|Nは (đưa tân ngữ làm chủ đề)|còn N thì...|N(を→は) + V|Đưa tân ngữ lên đầu làm chủ đề, を đổi thành は.|荷物[は]ここに置かないでください。|Hành lý thì đừng để đây.|昼ご飯[は]会社の食堂で食べます。|Bữa trưa thì ăn ở công ty.|この本[は]返さなくてもいいです。|Sách này không cần trả.
18|Vる/Nができます|có thể V|N / Vる + こと + が + できます|Khả năng hoặc điều kiện cho phép. Thể từ điển: 書きます→書く, 食べます→食べる, します→する.|私は漢字を読む[ことができます]。|Tôi đọc được chữ Hán.|カードで払う[ことができます]。|Trả bằng thẻ được.|日本語[ができます]。|Tôi biết tiếng Nhật.
18|趣味はVることです|sở thích là V|趣味は + Vる + こと + です|こと biến động từ thành danh từ.|趣味は映画を見る[ことです]。|Sở thích là xem phim.|私の趣味は写真を撮る[ことです]。|Sở thích của tôi là chụp ảnh.|趣味は旅行する[ことです]。|Sở thích là đi du lịch.
18|Vる/Nの/時間 + まえに|trước khi V|Vる / N + の / khoảng thời gian + まえに|Trước V luôn là thể từ điển, dù câu ở quá khứ.|寝る[まえに]、本を読みます。|Trước khi ngủ đọc sách.|食事の[まえに]、手を洗います。|Trước bữa ăn rửa tay.|一年[まえに]、日本へ来ました。|Tôi đến Nhật một năm trước.
19|Vたことがあります|đã từng V|Vた + ことがあります|Kinh nghiệm đã trải qua. Thể た chia như thể て.|富士山に登っ[たことがあります]。|Tôi từng leo Phú Sĩ.|すしを食べ[たことがあります]か。|Bạn từng ăn sushi chưa?|馬に乗っ[たことがありません]。|Tôi chưa từng cưỡi ngựa.
19|V1たり、V2たりします|nào là V1, nào là V2|V1た + り、V2た + り + します|Liệt kê vài hành động tiêu biểu.|日曜日は掃除し[たり]、洗濯し[たり]します。|Chủ nhật dọn dẹp, giặt giũ...|休みの日は本を読ん[だり]、泳い[だり]します。|Ngày nghỉ đọc sách, bơi...|昨日は買い物し[たり]、映画を見[たり]しました。|Hôm qua mua sắm, xem phim...
19|Aく / Aに / Nに なります|trở nên ...|Aい→く / Aな・N + に + なります|Sự thay đổi trạng thái.|寒[くなりました]。|Trời lạnh rồi.|日本語が上手[になりました]。|Tiếng Nhật đã giỏi lên.|今年二十五歳[になります]。|Năm nay tôi 25 tuổi.
20|Thể thường|cách nói thân mật|Vる・Vない・Vた・Vなかった / Aい / Aな・Nだ|Dùng với bạn bè, gia đình, trong nhật ký. です→だ; か bỏ, lên giọng.|明日、来[る]？|Mai cậu đến không?|ううん、行か[ない]。|Không, không đi.|今日は暇[だ]。|Hôm nay rảnh.
20|Vて / Aくて (lược trợ từ, い)|văn nói rút gọn|bỏ は・を・へ; Vている → Vてる|Trong hội thoại thân mật thường bỏ trợ từ và chữ い.|ご飯[、]食べる？|Ăn cơm không?|今、何し[てる]の？|Đang làm gì thế?|そのカレー、美味しい？|Cà ri đó ngon không?
21|S(thể thường)と思います|tôi nghĩ là ...|thể thường + と思います|Phán đoán hoặc ý kiến. Aな・N thêm だ.|明日は雨が降る[と思います]。|Tôi nghĩ mai mưa.|日本は物価が高い[と思います]。|Tôi thấy giá ở Nhật đắt.|彼は親切だ[と思います]。|Tôi nghĩ anh ấy tốt.
21|「S」/ thể thường と言います|nói rằng ...|「trích」+ と / thể thường + と言います|Trích dẫn trực tiếp hoặc gián tiếp.|寝る前に「お休みなさい」[と言います]。|Trước khi ngủ nói "chúc ngủ ngon".|田中さんは明日来る[と言いました]。|Anh Tanaka nói mai đến.|先生は試験は簡単だ[と言いました]。|Thầy nói thi dễ.
21|S(thể thường)でしょう？|... đúng không?|thể thường (Aな・N bỏ だ) + でしょう|Xác nhận, mong người nghe đồng ý.|明日パーティーに行く[でしょう]？|Mai cậu đi tiệc nhỉ?|北海道は寒かった[でしょう]？|Hokkaido lạnh lắm đúng không?|この本、面白い[でしょう]？|Sách này hay đúng không?
21|N1(nơi)でN2があります|ở N1 có (sự kiện)|nơi + で + sự kiện + があります|あります với sự kiện thì nơi dùng で.|東京[で]サッカーの試合[があります]。|Ở Tokyo có trận bóng.|明日、会社[で]会議[があります]。|Mai công ty có họp.|大阪[で]お祭り[がありました]。|Ở Osaka đã có lễ hội.
22|Mệnh đề bổ nghĩa danh từ|N mà ...|Vる・Vた・Vない・Vている + N|Câu thể thường đứng trước danh từ để bổ nghĩa; chủ ngữ trong mệnh đề dùng が.|これは私[が]撮っ[た]写真です。|Đây là ảnh tôi chụp.|あそこに立ってい[る]人は誰ですか。|Người đứng kia là ai?|母[が]作っ[た]料理が好きです。|Tôi thích món mẹ nấu.
22|Vる時間・約束・用事|thời gian / hẹn / việc để V|Vる + 時間・約束・用事 + があります|Nói có thời gian, hẹn, việc cần làm.|朝ご飯を食べる[時間]がありません。|Không có thời gian ăn sáng.|友達と会う[約束]があります。|Có hẹn gặp bạn.|市役所へ行く[用事]があります。|Có việc phải đến tòa thị chính.
23|S とき、|khi ...|Vる・Vない・Vた / Aい / Aな / Nの + とき|Vるとき: trước khi xong; Vたとき: sau khi xong.|道を渡る[とき]、車に気をつけます。|Khi qua đường chú ý xe.|暇な[とき]、遊びに来てください。|Khi rảnh đến chơi nhé.|子供の[とき]、よく川で泳ぎました。|Hồi nhỏ hay bơi ở sông.
23|Vると、|hễ V thì ...|Vる + と、kết quả|Kết quả tất yếu (máy móc, đường đi, tự nhiên).|このボタンを押す[と]、お釣りが出ます。|Ấn nút này thì tiền thừa ra.|右へ曲がる[と]、郵便局があります。|Rẽ phải là có bưu điện.|春になる[と]、桜が咲きます。|Đến xuân hoa anh đào nở.
23|Nを + động từ di chuyển|đi qua, đi trên N|N + を + 歩きます・渡ります・散歩します|を chỉ không gian đi qua.|公園[を]散歩します。|Đi dạo công viên.|橋[を]渡ってください。|Hãy qua cầu.|この道[を]まっすぐ行きます。|Đi thẳng đường này.
24|くれます|(ai) cho tôi|người + は/が + 私に + N + を + くれます|Người khác cho mình hoặc người nhà mình.|佐藤さんは私にチョコレートを[くれました]。|Chị Sato cho tôi sô-cô-la.|これは母が[くれた]時計です。|Đây là đồng hồ mẹ cho.|誰が花を[くれました]か。|Ai tặng hoa cho bạn?
24|Vてあげます|làm V cho ai|người + に + Vて + あげます|Mình làm việc tốt cho người khác. Tránh nói với cấp trên.|弟に宿題を教え[てあげました]。|Tôi dạy em làm bài.|友達に傘を貸し[てあげます]。|Tôi cho bạn mượn ô.|おばあさんの荷物を持っ[てあげました]。|Tôi xách đồ cho cụ bà.
24|Vてもらいます|được ai làm V cho|người + に + Vて + もらいます|Người nhận là chủ ngữ, thể hiện biết ơn.|先生に作文を直し[てもらいました]。|Được thầy sửa bài.|友達に駅まで送っ[てもらいます]。|Được bạn đưa ra ga.|母に料理を教え[てもらいました]。|Được mẹ dạy nấu ăn.
24|Vてくれます|(ai) làm V cho tôi|người + が + Vて + くれます|Người khác tự nguyện làm cho mình.|友達が手伝っ[てくれました]。|Bạn đã giúp tôi.|父が車で迎えに来[てくれます]。|Bố lái xe đến đón.|田中さんが京都を案内し[てくれました]。|Anh Tanaka dẫn tôi đi Kyoto.
25|Vたら、|nếu / sau khi ...|thể quá khứ + ら|Điều kiện giả định, hoặc "sau khi". N・Aな: だったら; Aい: かったら.|お金があっ[たら]、旅行します。|Nếu có tiền sẽ đi du lịch.|雨だっ[たら]、行きません。|Nếu mưa thì không đi.|駅に着い[たら]、電話してください。|Đến ga thì gọi.
25|Vても、|dù ... vẫn ...|Vて・Aくて・Aな/Nで + も|Kết quả trái với mong đợi.|雨が降っ[ても]、行きます。|Dù mưa vẫn đi.|安く[ても]、買いません。|Dù rẻ cũng không mua.|日曜日[でも]、働きます。|Dù chủ nhật vẫn làm.
25|もし・いくら|nếu như / dù ... bao nhiêu|もし ~たら / いくら ~ても|もし nhấn mạnh giả định; いくら nhấn mạnh mức độ.|[もし]一億円あっ[たら]、何をしますか。|Nếu có 100 triệu yên bạn làm gì?|[いくら]考え[ても]、分かりません。|Nghĩ mãi không hiểu.|[いくら]高く[ても]、買いたいです。|Đắt mấy cũng muốn mua.
`,
2: `
26|S(thể thường)んです|giải thích, hỏi lý do|thể thường (Aな・N + な) + んです|Dùng khi giải thích hoặc muốn nghe giải thích về điều trước mắt.|どうした[んです]か。|Bạn làm sao thế?|頭が痛い[んです]。|Tôi bị đau đầu ấy mà.|バスが来なかった[んです]。|Tại xe buýt không đến.
26|Vていただけませんか|nhờ làm giúp (rất lịch sự)|Vて + いただけませんか|Nhờ người trên, lịch sự hơn てください.|日本語を教え[ていただけませんか]。|Dạy tôi tiếng Nhật được không ạ?|手紙を直し[ていただけませんか]。|Sửa giúp tôi bức thư được không ạ?|もう一度言っ[ていただけませんか]。|Nói lại một lần được không ạ?
26|Vたらいいですか|nên làm ... thế nào?|từ để hỏi + Vた + らいいですか|Xin lời khuyên, chỉ dẫn.|どこでカメラを買っ[たらいいですか]。|Nên mua máy ảnh ở đâu?|ごみはいつ出し[たらいいですか]。|Nên đổ rác khi nào?|誰に聞い[たらいいですか]。|Nên hỏi ai?
27|Thể khả năng|có thể V|nhóm 1: đuôi → hàng え + る; nhóm 2: られる; する→できる; 来る→来られる|Trợ từ を thường đổi thành が.|私は漢字が[読めます]。|Tôi đọc được chữ Hán.|一人で[起きられます]か。|Bạn tự dậy được không?|図書館で本が[借りられます]。|Ở thư viện mượn được sách.
27|見えます・聞こえます|nhìn thấy, nghe thấy|N + が + 見えます・聞こえます|Tự nhiên thấy, nghe được (khác với 見られる, 聞ける là có điều kiện để xem, nghe).|窓から海が[見えます]。|Từ cửa sổ thấy biển.|鳥の声が[聞こえます]。|Nghe tiếng chim.|ここから富士山が[見えます]か。|Ở đây thấy Phú Sĩ không?
27|N しか + phủ định|chỉ ... (thôi)|N + しか + Vない|Ý hạn chế, hơi tiếc. しか thay cho が, を.|百円[しか]ありません。|Chỉ có 100 yên.|ローマ字[しか]読めません。|Chỉ đọc được chữ La-tinh.|三時間[しか]寝ませんでした。|Chỉ ngủ 3 tiếng.
28|V1ながらV2|vừa V1 vừa V2|V1ます (bỏ ます) + ながら + V2|V2 là hành động chính.|音楽を聞き[ながら]勉強します。|Vừa nghe nhạc vừa học.|歩き[ながら]話しましょう。|Vừa đi vừa nói chuyện.|働き[ながら]大学に通っています。|Vừa làm vừa học đại học.
28|Vています (thói quen)|thường xuyên V|Vて + います|Việc lặp đi lặp lại đều đặn.|毎朝走っ[ています]。|Sáng nào tôi cũng chạy.|暇なときはいつも本を読ん[でいます]。|Rảnh là đọc sách.|週末は料理を習っ[ています]。|Cuối tuần học nấu ăn.
28|S1し、S2し|vừa ... lại vừa ...|thể thường + し、thể thường + し|Liệt kê nhiều đặc điểm hoặc lý do.|彼は真面目だ[し]、親切だ[し]、経験もあります。|Anh ấy nghiêm túc, tốt bụng, có kinh nghiệm.|安い[し]、美味しい[し]、この店によく来ます。|Vừa rẻ vừa ngon nên hay đến.|雨だ[し]、疲れたから、帰ります。|Trời mưa, lại mệt nên tôi về.
29|Vています (kết quả)|trạng thái còn lại|N + が + tự động từ (Vて) + います|Miêu tả trạng thái nhìn thấy sau một thay đổi.|窓が割れ[ています]。|Cửa sổ đang vỡ.|電気がつい[ています]。|Đèn đang sáng.|ドアが閉まっ[ています]。|Cửa đang đóng.
29|Vてしまいました|lỡ / đã xong|Vて + しまいます|Diễn tả làm xong hẳn, hoặc tiếc nuối vì lỡ làm.|宿題はもうやっ[てしまいました]。|Bài tập làm xong hết rồi.|パスポートをなくし[てしまいました]。|Lỡ làm mất hộ chiếu.|電車に傘を忘れ[てしまいました]。|Lỡ quên ô trên tàu.
30|Vてあります|đã được làm sẵn|N + が + tha động từ (Vて) + あります|Trạng thái do ai đó chủ ý làm.|壁に地図が貼っ[てあります]。|Trên tường có dán bản đồ.|机の上に花が飾っ[てあります]。|Trên bàn có bày hoa.|名前が書い[てあります]。|Có ghi tên.
30|Vておきます|làm sẵn, cứ để|Vて + おきます|Chuẩn bị trước, xử lý sau khi dùng, hoặc giữ nguyên.|旅行の前に切符を買っ[ておきます]。|Mua vé trước chuyến đi.|使ったら、元の所に戻し[ておいてください]。|Dùng xong cất về chỗ cũ.|窓は開け[ておいてください]。|Cứ để cửa sổ mở.
30|まだ + khẳng định|vẫn còn|まだ + Vています / です|Trạng thái vẫn tiếp diễn.|[まだ]雨が降っています。|Trời vẫn mưa.|道具は[まだ]使っています。|Dụng cụ vẫn đang dùng.|[まだ]時間があります。|Vẫn còn thời gian.
31|Thể ý chí|... nào / định ...|nhóm 1: đuôi → hàng お + う; nhóm 2: よう; する→しよう; 来る→こよう|Dạng thân mật của ましょう.|ちょっと[休もう]。|Nghỉ chút đi.|一緒に[帰ろう]。|Cùng về thôi.|手伝[おう]か。|Để tớ giúp nhé?
31|Vようと思っています|đang định V|thể ý chí + と思っています|Dự định đã nghĩ từ trước.|来年、留学し[ようと思っています]。|Tôi định năm sau du học.|会社を作ろ[うと思っています]。|Tôi định mở công ty.|週末は海へ行こ[うと思っています]。|Cuối tuần định đi biển.
31|Vる / Vない つもりです|dự định (không) V|Vる / Vない + つもりです|Ý định khá chắc chắn.|国へ帰る[つもりです]。|Tôi định về nước.|たばこはもう吸わない[つもりです]。|Định không hút thuốc nữa.|大学院に進む[つもりです]。|Định học lên cao học.
31|Vる / Nの 予定です|theo lịch thì ...|Vる / N + の + 予定です|Lịch đã định.|七月に出張する[予定です]。|Dự kiến đi công tác tháng 7.|会議は三時の[予定です]。|Họp dự kiến lúc 3 giờ.|来週帰る[予定です]。|Tuần sau dự kiến về.
32|Vたほうがいいです|nên / không nên V|Vた + ほうがいい / Vない + ほうがいい|Lời khuyên.|毎日運動し[たほうがいいです]。|Nên vận động hàng ngày.|薬を飲ん[だほうがいいです]。|Nên uống thuốc.|おふろに入らない[ほうがいいです]。|Không nên tắm.
32|〜でしょう|chắc là ...|thể thường (Aな・N bỏ だ) + でしょう|Dự đoán, hay dùng trong dự báo thời tiết.|明日は雨[でしょう]。|Mai chắc mưa.|彼は来ない[でしょう]。|Chắc anh ấy không đến.|北海道は寒い[でしょう]。|Hokkaido chắc lạnh.
32|〜かもしれません|có lẽ, không chừng|thể thường (Aな・N bỏ だ) + かもしれません|Khả năng thấp hơn でしょう.|約束に間に合わない[かもしれません]。|Có thể không kịp hẹn.|午後は雪になる[かもしれません]。|Chiều có thể có tuyết.|インフルエンザ[かもしれません]。|Có thể là cúm.
33|Thể mệnh lệnh và cấm|làm đi! / cấm làm!|mệnh lệnh: nhóm 1 → hàng え; nhóm 2 + ろ; する→しろ; 来る→こい. Cấm: Vる + な|Cách nói mạnh, dùng khi khẩn cấp, cổ vũ, biển báo.|早く[逃げろ]。|Chạy nhanh!|ここに車を止める[な]。|Cấm đỗ xe ở đây!|[頑張れ]。|Cố lên!
33|Vなさい|hãy V (bố mẹ, thầy cô)|Vます (bỏ ます) + なさい|Người trên bảo người dưới.|早く寝[なさい]。|Đi ngủ sớm đi.|野菜も食べ[なさい]。|Ăn cả rau đi.|よく聞き[なさい]。|Nghe cho kỹ.
33|XはYという意味です|X nghĩa là Y|X + は + Y + という意味です|Giải thích nghĩa.|「禁煙」はたばこを吸うな[という意味です]。|"Kin'en" nghĩa là cấm hút thuốc.|このマークは何[という意味です]か。|Ký hiệu này nghĩa là gì?|「無料」はお金が要らない[という意味です]。|"Muryou" nghĩa là không mất tiền.
33|「S」と伝えていただけませんか|nhờ nhắn lại|「câu」/ thể thường + と + 伝えていただけませんか|Nhờ chuyển lời. Kể lại lời nhắn: と言っていました.|渡辺さんに「後で電話してください」[と伝えていただけませんか]。|Nhắn chị Watanabe gọi lại được không ạ?|田中さんは休むと[言っていました]。|Anh Tanaka bảo là sẽ nghỉ.|会議は三時からだと[伝えていただけませんか]。|Nhắn giúp họp từ 3 giờ được không ạ?
34|V1た / Nの とおりに、V2|làm đúng như ...|Vた・Vる / N + の + とおりに|Làm theo đúng cách đã thấy, nghe.|私がする[とおりに]やってください。|Làm đúng như tôi làm.|説明書の[とおりに]組み立てました。|Lắp đúng theo hướng dẫn.|先生が言った[とおりに]書きます。|Viết đúng như thầy nói.
34|V1た / Nの あとで、V2|sau khi ...|Vた / N + の + あとで|Nói thứ tự trước sau.|仕事の[あとで]、飲みに行きませんか。|Xong việc đi uống không?|食べた[あとで]、歯を磨きます。|Ăn xong đánh răng.|授業が終わった[あとで]質問します。|Hết giờ học tôi sẽ hỏi.
34|V1て / V1ないで V2|V2 trong trạng thái (không) V1|Vて / Vないで + V2|Cho biết làm V2 như thế nào.|しょうゆをつけ[て]食べます。|Chấm tương mà ăn.|傘をささ[ないで]歩きます。|Đi mà không che ô.|朝ご飯を食べ[ないで]学校へ行きました。|Đi học mà không ăn sáng.
35|Thể điều kiện ば|nếu ...|nhóm 1 → hàng え + ば; nhóm 2 + れば; する→すれば; Aい → ければ; Aな・N + なら|Nêu điều kiện cần để đạt kết quả.|春になれ[ば]、桜が咲きます。|Đến xuân hoa nở.|天気がよけれ[ば]、行きます。|Trời đẹp thì đi.|急げ[ば]、間に合います。|Nhanh thì kịp.
35|Nなら|nếu là N thì|N + なら|Đưa lời khuyên về chủ đề người kia vừa nói.|温泉[なら]、箱根がいいですよ。|Suối nóng thì Hakone được đấy.|日曜日[なら]、大丈夫です。|Chủ nhật thì được.|パソコン[なら]、この店が安いです。|Máy tính thì quán này rẻ.
35|Vば Vるほど|càng ... càng ...|Vば + Vる + ほど / Aければ Aいほど|Mức độ tăng theo nhau.|練習すれ[ば]する[ほど]上手になります。|Càng luyện càng giỏi.|早けれ[ば]早い[ほど]いいです。|Càng sớm càng tốt.|読め[ば]読む[ほど]面白いです。|Càng đọc càng hay.
36|V1ように、V2|để (đạt được) ...|Vる (khả năng) / Vない + ように|V1 là trạng thái mong đạt, thường là thể khả năng hoặc phủ định.|速く泳げる[ように]、練習しています。|Luyện để bơi nhanh.|忘れない[ように]、メモします。|Ghi lại để khỏi quên.|みんなに聞こえる[ように]、大きい声で話します。|Nói to để mọi người nghe thấy.
36|Vるようになりました|đã trở nên làm được|Vる (khả năng) + ようになります|Thay đổi từ không sang có.|日本語が話せる[ようになりました]。|Đã nói được tiếng Nhật.|納豆が食べられる[ようになりました]。|Đã ăn được natto.|自転車に乗れる[ようになりました]か。|Đi được xe đạp chưa?
36|Vるようにしています|cố gắng duy trì|Vる / Vない + ようにしています|Nỗ lực tạo thói quen.|毎日運動する[ようにしています]。|Cố vận động hàng ngày.|甘い物を食べない[ようにしています]。|Cố không ăn đồ ngọt.|時間に遅れない[ようにしてください]。|Đừng đến muộn nhé.
37|Thể bị động|bị / được|nhóm 1 → hàng あ + れる; nhóm 2 + られる; する→される; 来る→こられる|A は B に Vれます: A chịu tác động từ B.|私は先生に[褒められました]。|Tôi được thầy khen.|弟は母に[叱られました]。|Em bị mẹ mắng.|友達に[誘われました]。|Được bạn rủ.
37|N1はN2にN3をVれます|bị ai làm gì đồ của mình|N1 + は + N2 + に + N3 + を + Vれます|Thường mang ý phiền toái.|私は弟にパソコンを[壊されました]。|Tôi bị em làm hỏng máy tính.|電車で足を[踏まれました]。|Bị giẫm chân trên tàu.|どろぼうにお金を[盗まれました]。|Bị trộm lấy tiền.
37|Nが(は) Vられます|bị động vật làm chủ thể|N + が/は + Vれます|Khi không cần nói ai làm: sự kiện, công trình. Sáng tạo dùng によって.|このお寺は八百年前に[建てられました]。|Chùa này xây 800 năm trước.|米はここで[作られています]。|Gạo được trồng ở đây.|この絵はピカソによって[描かれました]。|Tranh này do Picasso vẽ.
38|Vるのは A です|việc V thì ...|Vる + のは + tính từ|の biến mệnh đề thành danh từ làm chủ đề.|朝早く起きる[のは]気持ちがいいです。|Dậy sớm thật dễ chịu.|漢字を覚える[のは]大変です。|Nhớ chữ Hán thật vất.|一人で旅行する[のは]楽しいです。|Đi một mình vui.
38|Vるのが A です / Vるのを忘れました|thích V / quên V / biết V|Vる + のが好き / のを忘れる / のを知っている|の dùng làm tân ngữ.|花を育てる[のが]好きです。|Tôi thích trồng hoa.|電気を消す[のを]忘れました。|Quên tắt đèn.|鈴木さんが結婚した[のを]知っていますか。|Biết chị Suzuki cưới rồi không?
38|Vたのは N です|cái/người ... là N|thể thường + のは + N + です|Nhấn mạnh thông tin N.|私が生まれた[のは]小さな村です。|Nơi tôi sinh là một làng nhỏ.|一番大切な[のは]健康です。|Quan trọng nhất là sức khỏe.|日本へ来た[のは]去年です。|Tôi đến Nhật là năm ngoái.
39|Vて / Aくて / Aで (nguyên nhân)|vì ... nên (cảm xúc, tình trạng)|Vて・Vなくて・Aくて・Aで、...|Vế sau là cảm xúc hoặc việc không chủ ý.|ニュースを聞い[て]、びっくりしました。|Nghe tin mà giật mình.|家族に会えなく[て]、寂しいです。|Không gặp được gia đình nên buồn.|説明が複雑[で]、分かりません。|Giải thích rối quá không hiểu.
39|Nで (nguyên nhân)|vì N|N + で|Nguyên nhân là sự việc, thiên tai.|地震[で]ビルが倒れました。|Nhà đổ vì động đất.|病気[で]会社を休みました。|Nghỉ làm vì ốm.|台風[で]電車が止まりました。|Tàu dừng vì bão.
39|〜ので|vì ... nên (lịch sự, khách quan)|thể thường (Aな・N + な) + ので|Mềm hơn から, hay dùng khi xin phép.|用事がある[ので]、お先に失礼します。|Vì có việc nên tôi xin về trước.|バスが来なかった[ので]、遅れました。|Xe buýt không đến nên tôi muộn.|日曜日な[ので]、休みです。|Vì chủ nhật nên nghỉ.
40|Từ để hỏi + か、V|câu hỏi lồng|từ để hỏi + thể thường (Aな・N bỏ だ) + か|Đưa câu hỏi có từ để hỏi vào trong câu.|会議はいつ終わる[か]、分かりません。|Không biết họp bao giờ xong.|何がいい[か]、考えてください。|Nghĩ xem cái gì hay.|どこへ行った[か]、知っていますか。|Biết đã đi đâu không?
40|〜かどうか|có ... hay không|thể thường (Aな・N bỏ だ) + かどうか|Câu hỏi đúng sai lồng trong câu.|来る[かどうか]、分かりません。|Không biết có đến không.|まちがいがない[かどうか]、見てください。|Xem giúp có lỗi không.|本当[かどうか]調べます。|Kiểm tra có thật không.
40|Vてみます|thử V|Vて + みます|Làm thử xem sao.|この靴をはい[てみます]。|Tôi đi thử đôi giày này.|日本料理を作っ[てみたいです]。|Muốn thử nấu món Nhật.|一度食べ[てみてください]。|Ăn thử một lần đi.
41|いただきます・くださいます・やります|cho nhận với người trên, người dưới|人に N を いただく / 人が N を くださる / 人に N を やる|いただく là nhận (khiêm), くださる là người trên cho mình, やる là cho người dưới, cây, thú.|先生に本を[いただきました]。|Tôi được thầy cho sách.|部長がお土産を[くださいました]。|Trưởng ban cho quà.|花に水を[やります]。|Tưới hoa.
41|Vていただきます・くださいます・やります|làm gì cho nhau (kính / dưới)|Vて + いただく / くださる / やる|Cùng quy tắc như trên, áp cho hành động.|課長に手紙を直し[ていただきました]。|Được trưởng phòng sửa thư.|先生が京都へ連れて行っ[てくださいました]。|Thầy dẫn tôi đi Kyoto.|子供に本を読ん[でやります]。|Đọc sách cho con.
41|Vてくださいませんか|làm giúp được không ạ?|Vて + くださいませんか|Lịch sự hơn てください, kém いただけませんか một chút.|漢字の読み方を教え[てくださいませんか]。|Chỉ tôi cách đọc được không ạ?|ここに名前を書い[てくださいませんか]。|Viết tên vào đây giúp được không ạ?|もう少し待っ[てくださいませんか]。|Đợi thêm chút được không ạ?
42|V ために / Nの ために|để, vì ...|Vる / N + の + ために|Mục đích có chủ ý, hoặc vì lợi ích của N.|店を持つ[ために]、貯金しています。|Tiết kiệm để mở quán.|家族の[ために]働きます。|Làm vì gia đình.|健康の[ために]走っています。|Chạy bộ vì sức khỏe.
42|Vるのに / Nに|dùng để, tốn để ...|Vる + のに / N + に + 使う・便利・かかる|Nói công dụng, chi phí, thời gian.|このはさみは花を切る[のに]使います。|Kéo này dùng cắt hoa.|この辞書は勉強する[のに]便利です。|Từ điển này tiện cho việc học.|家を建てる[のに]半年かかりました。|Xây nhà mất nửa năm.
42|số + は / も|ít nhất / đến tận|số lượng + は・も|は: tối thiểu; も: nhiều hơn mong đợi.|結婚式には五万円[は]必要です。|Đám cưới cần ít nhất 50.000 yên.|駅まで一時間[も]かかりました。|Ra ga mất đến một tiếng.|本を十冊[も]読みました。|Đọc tận 10 quyển.
43|V / A そうです (trông có vẻ)|trông như sắp ...|Vます (bỏ ます) / Aい(bỏ い) / Aな + そうです|Đánh giá theo vẻ ngoài. いい→よさそう.|今にも雨が降り[そうです]。|Trời như sắp mưa.|このケーキは美味し[そうです]。|Bánh trông ngon.|彼は忙し[そうです]ね。|Anh ấy có vẻ bận.
43|Vて来ます|đi làm rồi quay lại|Vて + 来ます|Đi đâu đó làm rồi trở về.|ちょっとたばこを買っ[て来ます]。|Tôi đi mua thuốc rồi về.|切符を確かめ[て来ます]。|Tôi đi kiểm tra vé rồi lại.|外を見[て来ます]。|Ra ngoài xem rồi vào.
44|V / A すぎます|quá ...|Vます (bỏ ます) / Aい(bỏ い) / Aな + すぎます|Vượt mức, thường không tốt.|お酒を飲み[すぎました]。|Uống quá nhiều.|この服は大き[すぎます]。|Áo này rộng quá.|説明が複雑[すぎます]。|Giải thích rối quá.
44|V やすい / にくい|dễ / khó V|Vます (bỏ ます) + やすい・にくい|Chia như tính từ い.|この靴は歩き[やすい]です。|Giày này dễ đi.|この字は読み[にくい]です。|Chữ này khó đọc.|白いシャツは汚れ[やすい]です。|Áo trắng dễ bẩn.
44|Aく / Aに します|làm cho ...|Aい→く / Aな・N + に + します|Tác động làm thay đổi; chọn (N にします).|音を小さ[くします]。|Vặn nhỏ tiếng.|部屋をきれい[にします]。|Dọn phòng cho sạch.|私はコーヒー[にします]。|Tôi chọn cà phê.
45|〜場合は|trong trường hợp ...|Vる・Vた・Vない / Aい / Aな / Nの + 場合は|Giả định tình huống và cách xử lý.|火事の[場合は]、エレベーターを使わないでください。|Khi có cháy đừng dùng thang máy.|遅れる[場合は]、連絡してください。|Nếu muộn thì báo.|領収書が必要な[場合は]、言ってください。|Cần hóa đơn thì bảo.
45|〜のに|vậy mà ...|thể thường (Aな・N + な) + のに|Kết quả trái mong đợi, có ý bất mãn, tiếc.|約束した[のに]、彼は来ませんでした。|Đã hẹn mà anh ấy không đến.|日曜日な[のに]、働かなければなりません。|Chủ nhật mà vẫn phải làm.|一生懸命勉強した[のに]、落ちました。|Học chăm mà vẫn trượt.
46|〜ところです|sắp / đang / vừa mới|Vる / Vている / Vた + ところです|Nhấn mạnh thời điểm của hành động.|これから出かける[ところです]。|Tôi sắp ra ngoài.|今、調べている[ところです]。|Đang tra đây.|たった今帰った[ところです]。|Vừa mới về xong.
46|Vたばかりです|vừa mới V (cảm nhận)|Vた + ばかりです|Người nói thấy là chưa lâu.|先月日本へ来た[ばかりです]。|Mới đến Nhật tháng trước.|さっき食べた[ばかりです]。|Vừa ăn lúc nãy.|このカメラは買った[ばかりです]。|Máy ảnh này mới mua.
46|〜はずです|chắc chắn là ...|thể thường (Aな + な / N + の) + はずです|Suy đoán có căn cứ.|荷物は明日届く[はずです]。|Hàng chắc mai đến.|彼は今日休みの[はずです]。|Hôm nay chắc anh ấy nghỉ.|十分前に出たから、もう着いた[はずです]。|Đi 10 phút rồi, chắc đã đến.
47|〜そうです (nghe nói)|nghe nói ...|thể thường + そうです (N1によると)|Truyền lại thông tin, giữ nguyên thể thường (Aな・N + だ).|天気予報によると、明日は寒くなる[そうです]。|Dự báo nói mai lạnh.|彼女は結婚する[そうです]。|Nghe nói cô ấy sắp cưới.|あの店は美味しい[そうです]。|Nghe nói quán đó ngon.
47|〜ようです|hình như ...|thể thường (Aな + な / N + の) + ようです|Suy đoán từ cảm nhận của chính mình.|隣の部屋に誰かいる[ようです]。|Hình như phòng bên có người.|風邪をひいた[ようです]。|Hình như tôi bị cảm.|留守の[ようです]。|Dường như vắng nhà.
47|声・音・におい・味がします|có tiếng / mùi / vị|N + が + します|Cảm nhận bằng giác quan.|変な音[がします]。|Có tiếng lạ.|いいにおい[がします]ね。|Thơm nhỉ.|このスープは変な味[がします]。|Canh này vị lạ.
48|Thể sai khiến|bắt / cho ai làm|nhóm 1 → hàng あ + せる; nhóm 2 + させる; する→させる; 来る→こさせる|Tự động từ: 人を; tha động từ: 人に N を.|部長は社員を出張[させます]。|Trưởng ban cử nhân viên đi công tác.|母は子供に野菜を[食べさせます]。|Mẹ bắt con ăn rau.|息子を一人で[行かせました]。|Cho con trai đi một mình.
48|Vさせていただけませんか|xin cho phép tôi V|thể sai khiến (て) + いただけませんか|Xin phép lịch sự.|今日は早く帰ら[せていただけませんか]。|Cho tôi về sớm được không ạ?|写真を撮ら[せていただけませんか]。|Cho tôi chụp ảnh được không ạ?|三日休ま[せていただけませんか]。|Cho tôi nghỉ 3 ngày được không ạ?
49|Kính ngữ Vられます|tôn kính (thể bị động)|chia như thể bị động|Tôn trọng hành động của người trên, mức vừa.|社長はもう[帰られました]。|Giám đốc về rồi ạ.|先生は何時に[来られます]か。|Thầy mấy giờ đến ạ?|お酒を[やめられた]そうです。|Nghe nói ngài đã bỏ rượu.
49|おVになります|tôn kính|お + Vます (bỏ ます) + になります|Trang trọng hơn thể bị động. Từ đặc biệt: いらっしゃる, 召し上がる, おっしゃる, なさる, ご覧になる, ご存じ.|先生は[お帰りになりました]。|Thầy đã về ạ.|社長は新聞を[お読みになります]。|Giám đốc đọc báo.|何を[召し上がります]か。|Ngài dùng gì ạ?
49|おVください|mời (ngài) V|お + Vます (bỏ ます) + ください / ご + N + ください|Lời mời, nhờ lịch sự với khách.|少々[お待ちください]。|Xin đợi một chút.|こちらに[お掛けください]。|Mời ngồi đây.|どうぞ[ご利用ください]。|Xin mời sử dụng.
50|おVします / ごNします|khiêm nhường|お + Vます (bỏ ます) + します / ご + N + します|Hạ mình khi làm việc cho người trên.|荷物を[お持ちします]。|Để tôi xách hành lý ạ.|今日の予定を[ご説明します]。|Tôi xin trình bày lịch hôm nay.|駅まで[お送りします]。|Tôi xin tiễn ra ga.
50|Động từ khiêm nhường đặc biệt|参る・申す・いたす...|参る, おる, いただく, 申す, いたす, 拝見する, 存じる, 伺う, お目にかかる|Dùng khi nói về mình.|ミラーと[申します]。|Tôi tên là Miller.|アメリカから[参りました]。|Tôi đến từ Mỹ.|チケットを[拝見します]。|Cho phép tôi xem vé.
50|ございます・でございます|cách nói lịch sự của ある, です|N + が + ございます / N + でございます|Dùng trong phục vụ khách.|お手洗いは二階に[ございます]。|Nhà vệ sinh ở tầng 2 ạ.|こちらは会議室[でございます]。|Đây là phòng họp ạ.|田中[でございます]。|Tôi là Tanaka ạ.
`};
const GRAM_LESSON_NAME = {"1": {"1": "Tự giới thiệu", "2": "Cái này, cái kia", "3": "Địa điểm, giá tiền", "4": "Giờ giấc", "5": "Đi lại", "6": "Ăn uống, sinh hoạt", "7": "Cho và nhận", "8": "Tính từ", "9": "Sở thích, khả năng", "10": "Vị trí, tồn tại", "11": "Số đếm", "12": "So sánh", "13": "Mong muốn", "14": "Thể て: nhờ vả", "15": "Cho phép, cấm đoán", "16": "Nối câu, miêu tả", "17": "Thể ない", "18": "Thể từ điển", "19": "Thể た", "20": "Thể thường", "21": "Ý kiến, trích dẫn", "22": "Mệnh đề bổ nghĩa", "23": "Khi, hễ", "24": "Cho, nhận hành động", "25": "Điều kiện"}, "2": {"26": "Giải thích ～んです", "27": "Thể khả năng", "28": "Vừa ... vừa ...", "29": "Trạng thái", "30": "Chuẩn bị sẵn", "31": "Thể ý chí", "32": "Lời khuyên, dự đoán", "33": "Mệnh lệnh, cấm", "34": "Làm theo", "35": "Thể điều kiện ば", "36": "Mục đích, thay đổi", "37": "Thể bị động", "38": "Danh từ hoá", "39": "Nguyên nhân", "40": "Câu hỏi lồng", "41": "Kính trọng khi cho nhận", "42": "Mục đích ために", "43": "Có vẻ そうです", "44": "Quá mức, khó dễ", "45": "Trường hợp", "46": "Vừa mới", "47": "Nghe nói", "48": "Sai khiến", "49": "Tôn kính ngữ", "50": "Khiêm nhường ngữ"}};
const GRAM_DIFF = [];
const GRAMMAR_LIB = (() => {
  const out = [], nth = {};
  for (const [lv, txt] of Object.entries(GRAM_LIB_TXT)) {
    txt.trim().split('\n').forEach((line, i) => {
      const c = line.split('|').map(s => s.trim()); if (c.length < 5) return;
      const ex = []; for (let k = 5; k + 1 < c.length + 1; k += 2) if (c[k]) ex.push({ ko: c[k], vi: c[k + 1] || '' });
      out.push({ id: `mn${c[0]}-${nth[c[0]] = (nth[c[0]] || 0) + 1}`, lv: +lv, lesson: +c[0], idx: i, title: c[1], mean: c[2], form: c[3], explain: c[4], ex, lib: 1 });
    });
  }
  return out;
})();
