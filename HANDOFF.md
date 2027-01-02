# HANDOFF: bàn giao cho Claude mới

Cập nhật: 02/01/2027, web đang ở bản **4.2.69**. Đọc hết file này trước khi sửa bất cứ gì.

> **Repo này công khai**, và file ở gốc repo cũng mở được trên web. Không ghi vào đây (hay vào bất kỳ file nào trong repo) mật khoá, email, thông tin riêng tư, hoặc nội dung sách có bản quyền.

## 1. Tóm tắt trong một phút

- Người dùng: **Kiều Trinh**. Nói tiếng Việt, gọi là "chị", múi giờ Asia/Saigon (UTC+7).
- Có hai sản phẩm đang dùng hằng ngày:
  1. **Web flashcard (PWA) 4 tiếng** Hàn, Trung, Nhật, Anh: chính là repo này, chạy ở <https://kieutrinhle2004-dev.github.io>.
  2. **App luyện nghe** chạy riêng trên máy Mac của Kiss (`http://localhost:8765`). Mã nằm ở repo riêng tư `kieutrinhle2004-dev/luyen-nghe`.
- **Nhánh `main` là bản đang chạy.** Merge vào `main` là web đổi ngay.
- Quy trình: kéo `main` mới nhất → sửa trên nhánh riêng → tăng số phiên bản ở **2 chỗ** → thử → mở PR → merge → báo Kiss "chị tải lại trang".
- Việc Kiss đã yêu cầu trên web flashcard: làm xong, thử đạt thì **tự đăng, không hỏi lại**.

## 2. Mục tiêu học

| Tiếng | Trình độ, mục tiêu | Ghi chú |
|---|---|---|
| 🇰🇷 Hàn | Từ TOPIK 2 lên TOPIK 3, 4, 5, 6 | Mục tiêu chính của dự án |
| 🇨🇳 Trung | HSK 6 lên HSK 7–9 | Giản thể, pinyin bật/tắt, không có trang ngữ pháp riêng; thích học theo chuyên ngành |
| 🇬🇧 Anh | Từ B1, hướng tới IELTS | Từ vựng công việc, du lịch; không có trang ngữ pháp |
| 🇯🇵 Nhật | Mới bắt đầu, N5 rồi N4 | Theo Minna no Nihongo 1–50 |

## 3. Quy tắc Kiss đã dặn

### Cách làm việc
- **Tự đăng khi xong** (29/12). Chỉ hỏi trước khi: xoá hoặc ghi đè dữ liệu của Kiss, làm điều Kiss chưa yêu cầu, hoặc cần chọn mẫu thiết kế.
- **Luôn kéo `main` mới nhất trước khi sửa**, để không đè hình và giao diện mới.
- **Thiết kế, màu sắc:** vẽ 2–3 mẫu cho Kiss chọn trước rồi mới làm.
- **Tính năng lớn, app luyện nghe:** hỏi rõ, gửi kế hoạch, chờ duyệt rồi làm.
- **Tên file giao cho Kiss** luôn có số phiên bản hoặc ngày: `ten-file-v2_2026-12-27.json`.
- **Trên máy Mac: chỉ được thêm, không xoá, không sửa tệp của Kiss**, trừ khi Kiss nhờ rõ. Mỗi đợt dọn xoá phải hỏi lại.
- Sau khi đăng, chỉ cần nói "chị tải lại trang". Không dặn bấm "Cài đặt → Cập nhật web".
- Nội dung sách, đề, tài liệu Kiss gửi **không đưa lên repo**. Đóng thành file nhập (JSON/Excel/txt) để Kiss tự nhập bằng nút ＋ hoặc 📦.
- Nội dung có sẵn trong repo (bài đọc, ví dụ, giải thích) phải tự viết, không chép. Bài đọc tiếng Hàn mới thì dựa vào sách và đề Kiss đã gửi, và chỉ viết khi Kiss nhờ.

### Giao diện (cả 4 tiếng)
- **Nút "thêm vào…" nào cũng phải bấm lại là huỷ được** (＋ ↔ ✓).
- Giao diện gọn, thoáng. Không thêm đoạn giải thích dài ở đầu trang. Nút nhỏ, cân đối.
- Màu pastel dịu. Không tím, xanh lá đậm, màu chói, viền đậm. Đỏ/hồng trong kết quả bài làm **chỉ dùng cho lỗi sai**.
- Không dùng emoji, sticker hay hình ở phần từ vựng. Chữ gốc to nhất.
- Mỗi giao diện có tranh bìa, màu, trang con riêng. Trong một trang, hai quyển sách không trùng hình; sách mới phải có bìa riêng.
- Nền tối phải đọc được: thêm CSS có `color` đậm cố định thì thêm luật cho `html.th.dk`.
- Mọi trang đều có nút ‹ (trang vừa xem) và nút nhà (trang đầu của mục đang mở, không phải Trang chủ). Bấm lại mục ở menu cũng về trang đầu của mục.
- Thư mục nào sửa được thì phải đổi tên, sắp thứ tự được ngay ở tiêu đề (✎).
- Chữ có thể là tiếng Việt thì không đặt PingFang đầu danh sách font (dấu hiện sai).
- Không tự thêm lại dạng "nhìn hình đoán từ" và dạng "tìm lỗi sai" của sách.

### Bài tập (cả 4 tiếng)
- Hiện đáp án thì **luôn đọc đáp án hoặc cả câu**, dù đúng hay sai.
- Câu nghe (loa lớn `.say-main`): phím Tab = nghe lại từ đầu, con trỏ giữ nguyên ở ô gõ (bản 4.2.50).
- Tập viết chữ cái tiếng Nhật: mở mỗi chữ thì tự đọc và chạy nét mẫu một lần rồi mờ đi; đặt bút xuống thì mẫu tắt ngay (bản 4.2.52).
- Chấm nét viết tay (`Ink.judge`, write.js, cả 3 tiếng): chỉ cần đúng thứ tự, đúng chiều, đúng kiểu nét; to nhỏ, dài ngắn, lệch chỗ vẫn đúng, không chấm theo biên độ (chị chốt 02/01/2027, bản 4.2.53).
- Ô tập viết: một ngón / bút = viết, hai ngón = phóng to thu nhỏ trang. Không đặt lại `touch-action:none`, không `preventDefault` ngón tay.
- Tiếng Nhật, luyện viết có 2 phần (chị chốt 02/01/2027, bản 4.2.54): **Tập viết** (`#/kwrite`, có mẫu, ô vở) và **Kiểm tra viết** (`#/ktest`, ja/ja-test.js: ô trống, mỗi chữ một ô, bấm mới có gợi ý, viết xong mới chấm). Câu dùng gợi ý không tính là đúng và được hỏi lại. Từ ở đáp án phải qua `KT.look` (gắn sẵn chữ Kanji và nghĩa), không tra bằng kana trần vì dễ ra từ đồng âm.
- Kiểm tra viết có hai nút ký hiệu hai bên ô viết (chị chốt 02/01/2027): trái = viết lại, phải = ✓ kiểm tra, chấm xong thành › sang câu sau. Đang viết hoặc chạm đúp thì nút không nhận. Điện thoại, từ nhiều chữ: ẩn hai nút này để ô viết không bị nhỏ. Ô viết to (một chữ khoảng 320px); từ 4 chữ trở lên chia hai hàng, điện thoại hai ô một hàng.
- Kiểm tra viết: viết đúng xong, ô viết hiện nét mẫu và chạy thử một lần để chị viết theo; nét đúng được thay bằng nét chuẩn. Không bắt buộc, không tính điểm, bấm › hoặc Enter sang câu sau lúc nào cũng được (chị chốt 02/01/2027). Viết sai: ô sai đỏ kèm lý do, sau 1,3 giây tự xoá nét sai (chữ đúng trong từ giữ nguyên), nét mẫu chạy một lần rồi mờ đi để chị tự viết lại; điểm vẫn tính theo lần đầu. Muốn bỏ qua thì bấm Câu sau.
- Bảng chữ cái: nút Chọn nhiều hàng (`KSel`), phạm vi `rows:h-a,k-ka`; `chs:あか` = danh sách chữ.
- Câu trắc nghiệm: phím 1 2 3 4 chọn đáp án, Enter = câu tiếp, ← → = câu trước / câu sau (bản 4.2.51).
- Enter = xem đáp án, Enter lần nữa = câu tiếp. Dù đúng hay sai: phím cách = xoá để viết lại, gõ phím bất kỳ = viết câu mới, bấm chuột vào câu = sửa trực tiếp tại chỗ (chị chốt 01/01/2027). Lần viết lại không đổi điểm.
- Không chấm dấu câu. Dịch câu giống từ 85–90% là đúng (tuỳ trang). Bài dịch cả đoạn không chấm điểm. Câu được tính đúng nhưng còn lệch chữ vẫn hiện "Câu của chị" chỉ rõ chỗ lệch.
- Chấm dịch câu (mọi nơi, `fairTrans` trong `games.js`): dư, thiếu hay đặt khác chỗ 저는 (tiếng Nhật 私は) không trừ điểm, không tô lỗi. Bài nghe viết vẫn tính vì phải gõ đúng câu nghe được.
- Dịch câu, sắp xếp câu, nghe viết lại câu: mỗi dạng tối đa 10 câu một lượt dù chọn "Tất cả" (`CAP` trong `games.js`, dùng chung cho Luyện tập và Ngữ pháp, tính cả trong bài Tổng hợp); câu chưa làm đi trước, câu sai hỏi lại không tính. Trang Luyện dịch (`TransPlay`) và các dạng khác vẫn theo số chị chọn.
- Dịch câu ở Luyện tập: tối đa 8/10 số câu lấy từ câu đã làm ở Sắp xếp câu và Nghe viết lại câu mà chưa dịch (`Sent` trong `games.js`, chị chốt 02/01/2027). Dịch câu ở Ngữ pháp: câu đã sắp xếp hoặc nghe viết đi trước. Ngữ pháp có bài "Nghe viết lại câu" (`dict` trong `GTYPES`), chấm và tốc độ nói giống bài Gõ câu của từ vựng.
- Tiếng Trung: âm Hán Việt của từ vựng và thành ngữ luôn ẩn, bấm nút "Hán Việt" mới hiện (`hvBtn`, `viSplit` trong `ui.js`), sang từ khác lại ẩn. Danh sách, trắc nghiệm, nối từ chỉ hiện nghĩa. Tìm kiếm bằng âm Hán Việt vẫn được (chị chốt 02/01/2027).
- Cài đặt mặt thẻ có nút bật, tắt hẳn bản dịch tiếng Việt của câu ví dụ (`settings.exVi`, mặc định bật); khi bật có thêm nút làm mờ (`hideExVi`). Áp dụng cho thẻ từ vựng và flashcard, không áp dụng cho ví dụ ngữ pháp (chị chốt 02/01/2027).
- Dịch câu ở trang Ngữ pháp có nút "Gợi ý từ vựng: Bật/Tắt" (`GHint` trong `gram-play.js`, máy nhớ lựa chọn ở `settings.gHint`): chỉ hiện danh từ, động từ, tính từ chính ở dạng gốc kèm nghĩa (tối đa 5), không theo thứ tự trong câu, không nhắc từ thuộc mẫu ngữ pháp đang hỏi. Nghĩa lấy từ `ko-gloss.js`, `ja/ja-gloss.js`; thêm từ mới thì thêm vào đó, không đưa câu của sách vào.
- Kết quả: "Câu của chị" ở trên, "Đáp án" (khung xanh dương, chữ to) ở dưới.
- Chữ trong đáp án, câu ví dụ phải bấm tra nghĩa được và thêm được vào "Từ vựng mới".
- Thoát giữa chừng rồi mở lại thì hỏi làm tiếp hay làm mới. Từ sai được nhắc lại ở bài khác, nhưng lượt mới vẫn phải đổi từ.

### Lịch ôn (SRS kiểu Anki)
- Từ mới, lần hiện đầu: Lại 2 phút, Khó 6 phút, Được 10 phút, Dễ 1 ngày. Bấm Lại thì lần sau giữ nguyên các mức này. Bấm Khó hoặc Được thì lần sau là Lại 2 phút, Khó 6 phút, Được 1 ngày, Dễ 1 ngày (chị chốt 01/01/2027, bản 4.2.48; Lại 2 phút từ bản 4.2.49). Sau đó giãn dần (Được ×2,2; Dễ ×3,5).
- **Khoảng cách ôn chỉ tính ngày có học.** Code so hạn ôn phải dùng `dueOf()` / `revDue()`, không dùng thẳng `s.due`.
- Ngày mới bắt đầu lúc 0h00. Mỗi tiếng có giới hạn từ mới/từ ôn và dữ liệu riêng.
- Thứ tự ôn từ cũ: từ bấm Lại, Khó và từ mới học trước, rồi từ của buổi học gần nhất.
- "Đã thuộc" = bấm Được/Dễ ở 3 ngày khác nhau; Khó/Lại thì đếm lại. Đây chỉ là nhãn, không đổi lịch.
- Từ cũ đã ôn hôm nay không quay lại flashcard trong ngày, dù làm bài tập sai.
- Bộ "Từ vựng mới" (`dnew`) chỉ để lưu và xuất file, không vào lịch ôn.

## 4. Web flashcard: mã nguồn

JavaScript thuần, **không có bước build**: sửa file là chạy. `index.html` nạp script theo thứ tự cố định, `zh/`, `en/`, `ja/` chỉ nạp khi đang ở tiếng đó.

| File | Việc |
|---|---|
| `index.html` | Khung trang, menu, thứ tự nạp script, `APP_VERSION` |
| `sw.js` | Chạy offline, `VERSION`, danh sách `FILES` |
| `lang.js` | Nhiều tiếng: nút cờ, cấu hình từng tiếng, tách câu, tra từ zh/en/ja |
| `core.js` | Dữ liệu, IndexedDB, SRS, kế hoạch hôm nay, giọng đọc |
| `ui.js` | Điều hướng (`route`, `Nav`), trang chủ, trang từ, flashcard |
| `games.js` | Luyện tập: trắc nghiệm, gõ từ, nghe và gõ, sắp xếp câu, dịch câu, nối từ |
| `lib.js`, `parser.js`, `xlsx.js` | Thư viện, nhập file, cài đặt, đóng gói đồng bộ (`SyncPack`) |
| `sync.js`, `firebase-config.js` | Đồng bộ Firebase (`sync.js` là bản đã đóng gói, không sửa tay) |
| `folders.js` | Thư mục, sắp xếp, chuyển bộ từ |
| `grammar.js`, `gram-*.js`, `gramdata.js`, `gramfind.js`, `ko-conj.js` | Ngữ pháp: nội dung, bài tập, danh sách, của tôi, liên quan, nhận diện trong câu, bảng chia |
| `reading.js`, `read-lib.js`, `book.js`, `news.js`, `patterns.js` | Luyện đọc: bài đọc, khung tra từ `WLook`, sách có mục/hình/bài tập, bài báo, mẫu câu |
| `translate.js`, `kopack.js` | Luyện dịch tiếng Hàn; trắc nghiệm, từ Hán Hàn từ file nhập |
| `extra.js` | Đọc, dịch, viết, nói của zh/en/ja |
| `viet.js` | Luyện viết tiếng Trung |
| `xlang.js`, `confusables.js`, `ko-pron.js` | Tra chéo Trung/Anh ở web Hàn; phân biệt từ; cách đọc biến âm |
| `write.js`, `hangul.js`, `pen.js`, `strokes/` | Vở tập viết, nét chữ, Apple Pencil |
| `theme.js`, `theme.css`, `style.css`, `covers.js`, `cover-art.js`, `spring-art.js`, `art/` | Giao diện, tranh bìa |
| `zh/`, `en/`, `ja/` | Từ điển và nội dung từng tiếng (giấy phép nguồn xem `NGUON.txt`) |

**Giao diện đang có** (Cài đặt → Giao diện): Hàn `classic, hanok, jeju, spring, seoul, cafe`; Anh `classic, london, oxford, nyc, cots`; Trung `cung, mac, son`; Nhật `anhdao, washi, momiji, natsu, yuki, matsuri`. Mỗi mẫu có sáng/tối và hiệu ứng rơi.

**Bốn mẫu Nhật có tranh phong cảnh** (chị chốt 02/01/2027, bản 4.2.56): `momiji` Kyoto lá đỏ, `natsu` Hiên nhà mùa hè, `yuki` Làng tuyết, `matsuri` Đêm hội đèn lồng. Trong `theme.js` có `scene: true`, khi chọn thì `html` có thêm class `jn`; CSS chung nằm cuối `theme.css`. Ngoài 6 tranh như mẫu khác còn có `art/<mẫu>-kh|kk|kj.svg` (hình trên 3 thẻ ở Bảng chữ cái) và `-t*.svg` (viền trên thẻ của `yuki`, `matsuri`). Tranh bìa máy tính canh theo khung cao 500px, chữ nằm ở trên bên trái để không che người và tuần lộc phía dưới.

### Dữ liệu và đồng bộ
- Tất cả nằm trong `ST`, lưu IndexedDB theo tiếng (`state`, `state-zh`, `state-ja`, `state-en`), đồng bộ lên Firestore (dự án `tu-vung-trinh`, gói miễn phí) khi đăng nhập Google. Phần của mỗi tiếng có tiền tố `zh~`, `ja~`, `en~`.
- Nháp, sao, nhãn, bản Kiss tự sửa phần lớn ở `ST.wdraft['<tiền tố>:…']`.
- **Xoá thì ghi `{del, u}`, đừng xoá khoá**, nếu không máy khác sẽ đưa dữ liệu cũ về. Đổi `srs` thì gọi `touchSrs`; chỗ nào chấm từ thì gọi `logDay`.
- Firestore không nhận mảng lồng mảng và phần lớn hơn 1 MB. Dữ liệu mới phải đi qua `SyncPack`.
- Hình và file nghe trong sách **không đồng bộ**, mỗi máy phải nhập file riêng. Kiss đã nói không cần làm phần này.
- Không sửa luật bảo mật Firestore (mỗi tài khoản chỉ đọc được dữ liệu của mình).

### Khi thêm tính năng
- Trang mới: thêm vào `route()` trong `ui.js`, dùng `topBar()` để có nút lùi. Màn làm bài mới: thêm vào `Nav.skip` và `studying`. Chuyển hướng dùng `Nav.replace()`.
- Dạng bài mới: dùng `sayAnswer`, `Rewrite`, `practiceOrder` trong `games.js`; câu cho tra từ dùng `exLookHtml`.
- File mới: thêm vào `index.html` **và** `FILES` trong `sw.js`.
- Ngữ pháp mới: thêm dòng liên kết ở `gram-rel.js`. Từ tiếng Hàn bị đoán sai thể gốc: `KoLemma.EXTRA` (`translate.js`) hoặc `KoBase` (`gramfind.js`). Cặp phân biệt mới: `PAIRS` và `CF_LESSONS` (`confusables.js`).

## 5. Cách đăng bản mới

1. `git fetch origin main`, tạo nhánh từ `origin/main`. Xem các PR đang mở: có thể một Claude khác đang làm.
2. Sửa, rồi tăng phiên bản ở **cả hai** chỗ, cùng một số:
   - `sw.js`: `const VERSION = 'tv-4.2.48';`
   - `index.html`: `const APP_VERSION = '4.2.48';`
3. Thử: `python3 -m http.server 8099` ở gốc repo, mở bằng Playwright/Chromium. Kiểm phần vừa sửa ở tiếng bị ảnh hưởng, cỡ máy tính và điện thoại, không có lỗi console. Repo không có bộ test tự động.
4. Ngay trước khi merge, `git fetch` lại. Nếu `main` đã có bản mới thì gộp vào và lấy số kế tiếp.
5. Mở PR, tiêu đề như các bản trước: `4.2.48: Short description`. Merge kiểu squash. Nếu GitHub báo 405 "Base branch was modified" thì thử lại.
6. Xem trang web đã lên số mới, rồi báo Kiss kết quả ngắn gọn.

Sửa riêng tài liệu như file này thì không cần tăng phiên bản.

### Khi hai tài khoản Claude cùng làm
- Hai tài khoản **không thấy bộ nhớ, cuộc trò chuyện và tệp dự án của nhau**. Điểm chung là repo này.
- Mỗi bên một nhánh, một PR, mỗi lúc chỉ nên một bên đăng. Không push thẳng `main`, không force-push nhánh của bên kia.
- Có quy tắc mới, hoặc xong một việc trong mục 8, thì cập nhật file này trong cùng PR.

## 6. App luyện nghe (chỉ trên Mac)

Mã và hướng dẫn cài: repo riêng tư `kieutrinhle2004-dev/luyen-nghe`, đọc `HANDOFF.md` ở đó trước khi sửa. Đẩy mã lên repo không làm app đổi, phải chép vào Mac.

- Nằm ở `Documents/HocTiengHan/LuyenNghe`, mở bằng "Mo Luyen Nghe.command". Server Python, giao diện `static/index.html` và `static/study.js`. **Phải chạy được trên Python 3.9.**
- Có: 4 tiếng, video YouTube / file tải lên / link Xiaohongshu, Bilibili, Douyin; phụ đề song ngữ, tự tạo phụ đề bằng Whisper hoặc từ bản chép lời PDF; tra từ và cụm từ; Nghe, Dictation, Shadowing (chấm bằng Azure nếu có khoá); Sổ từ xuất Anki/CSV; dùng trên iPad cùng Wi-Fi qua https cổng 8766.
- Ôn từ và Bài tập **đã ẩn** theo ý Kiss để web gọn. Đừng bật lại.
- Cài bản mới: **không ghi đè `config.json` (chứa khoá) và `data/`**; cất bản cũ vào `sao-luu/`; so md5 sau khi chép; file `.command` phải `chmod 755` lại.
- Google Dịch có lúc chặn (429); app tự nghỉ 20 phút và dùng MyMemory thay.
- Không đưa app này lên mạng.

## 7. Những thứ không có trong repo

Ở kho tệp dự án của tài khoản Claude cũ. Đã đóng gói ngày 01/01/2027 cho Kiss tải về: `ban-giao-1-ma-va-du-lieu_2027-01-01.zip` và `ban-giao-2-bai-doc-sach_2027-01-01.zip` (giải nén chồng lên nhau).
- `tu-vung-pwa/du-lieu/`: file nhập và mã soạn bài từ sách (成功之路, 顶石中文, 中国文化, Yonsei, Atomic Habits, báo 人民日报, luyện dịch SC1/SC2, ngữ pháp TOPIK 3–5, Minna…), mã vẽ tranh giao diện (`theme/`).
- `tu-vung-pwa/tools/`: bài thử cũ và `sync-src.js` (nguồn của `sync.js`).
- `tu-vung-pwa/app/` là **bản cũ**, đừng chép ngược lên repo.
- `hoc-tieng-han/`: web học tiếng Hàn đời đầu (một file HTML). Một phần tài liệu chưa chuyển sang PWA; Kiss bảo khi cần sẽ nói rõ phần nào.

Tệp học trên Mac: `Documents/Học ngoại ngữ/` chia theo tiếng rồi theo loại. Tệp mới nên để đúng chỗ đó.

Cấu trúc file nhập: xem phần đọc file trong `parser.js` (từ vựng), `translate.js` (`tuvung-dich`), `kopack.js` (`tuvung-ko-pack`), `book.js` (`tuvung-zh-doc`, `tuvung-zh-viet`), `extra.js` (`tuvung-zh-bai`).

## 8. Việc đang chờ
- `ja/ja-kanji.txt`: âm Hán Việt đầu tiên của một số chữ không phải âm thông dụng (説 duyệt, 晩 hào). Chưa sửa, đã báo chị 02/01/2027.
- Bảng chữ cái tiếng Nhật: dạng câu gõ romaji (`type` trong `kQuestions`, ja/ja.js) không bao giờ hiện vì `(Q.length + k)` luôn lẻ. Chưa sửa, đã báo chị 01/01/2027.

Theo ghi chú đến 01/01/2027. Hỏi lại Kiss trước khi coi là còn hiệu lực.

**Chờ Kiss thử hoặc phản hồi**
- Gõ tiếng Hàn trên Safari Mac bị mất phụ âm (세탁기): 4.2.45 đã giảm lỗi, chưa xác nhận hết. Nếu còn, hỏi bản macOS và thử trong Ghi chú, hoặc cho web tự ghép chữ từ bàn phím ABC.
- Safari với bộ gõ Trung/Nhật: Enter chọn chữ có thể bị coi là nộp bài. Chưa sửa.
- Các file bài đọc đã gửi: 成功之路 (4 cuốn), 顶石中文 bản mới, Yonsei 1–6.
- Giao diện tiếng Hàn, tiếng Anh mới; Apple Pencil trên iPad; "Ngữ pháp của tôi".

**Để sau, chỉ làm khi Kiss nhắc**
- IELTS Writing Task 1 (hỏi Academic hay General).
- Hội thoại tình huống, thi thử HSK/JLPT, huy hiệu cho web Trung và Nhật.
- Từ vựng và bài tập cho Atomic Habits.
- Chuyển tài liệu còn lại từ web đời đầu.

**Hạn chế đã biết**
- Từ của buổi học xa có thể bị dời mãi nếu Kiss không ôn thêm.
- Phần `meta` trên Firestore có thể vượt 1 MB nếu nháp quá nhiều.
- Bài tập trong sách chưa tự đọc đáp án, vì một nút chấm nhiều câu.
- Safari trên iPhone chỉ cho web dùng vài giọng đọc cơ bản.
- Pinyin tự tạo có thể sai ở chữ đa âm.

## 9. Trang Video tiếng Nhật

Mã: cuối `ja/ja.js` (`VideoPage`, `VideoPlay`, `VAdd`, `VFold`, `VEdit`), đường dẫn `#/video/<tab>` và `#/vplay/<id>`. Dữ liệu `ST.vids`, `ST.vf`, có đồng bộ.

Kiss đã dặn:
- Video bài giảng **tiếng Việt** (thầy cô dạy tiếng Nhật): chỉ lưu link và xem ngay trong trang, không cần phụ đề.
- Xếp theo Gần đây, Theo kênh, Thư mục bài học. Thư mục do Kiss tự tạo, đổi tên, sắp xếp.
- Video **tiếng Nhật** vào mục Luyện nghe, có nút mở trong app luyện nghe trên Mac (`http://localhost:8765/?lang=ja&yt=<link>`), vì web này không lấy được phụ đề YouTube.

Đã đăng từ bản 3.3.0. Mỗi video có ô ghi chú tự lưu. **Chưa thử với video YouTube thật**, Kiss cũng chưa phản hồi. Nút mở app luyện nghe chỉ chạy trên Mac, khi app đang mở.

## 10. Ghi chú chi tiết

### Thói quen học
- Học khoảng 30 phút buổi sáng, 15 phút buổi tối. Dùng Mac (Safari và Chrome), iPhone, iPad kèm Apple Pencil.
- iPad không nhập file sách, chỉ nghe bằng giọng máy đọc.
- Trên Mac đã có giọng tiếng Hàn cao cấp. Nếu tiếng bị ngắt khi bấm thẻ trên Chrome: `core.js` đã có phần tự đọc lại, nghi do tiện ích Chrome.

### File từ vựng
- txt như Anki, cách nhau bằng Tab: từ | nghĩa (Việt -- Trung -- Anh) | 3 ví dụ | từ ghép | TOPIK. Cũng nhận `.xlsx`, `.csv`.
- Kiss gửi file thì Claude bổ sung ví dụ, từ ghép, cấp TOPIK rồi trả lại file nhập.
- Thêm từ riêng lẻ (`VocabAdd` trong `vocab-add.js`, chị chốt 02/01/2027): nút ＋ ở trang Từ vựng và "＋ Thêm từ" trong từng bộ mở khung gõ theo mẫu, giống Thêm ngữ pháp; mẫu có 3 câu ví dụ mỗi từ. Thêm vào bộ đã có thì giữ tiến độ, chỉ thay phần có ghi; bộ đã đánh dấu xong thì bỏ dấu để từ mới được học. Từ lưu trước, phần thiếu (nghĩa, bản dịch ví dụ) Google điền sau, không đè chỗ đã có chữ.
- "Từ vựng mới" có hai mục Chưa xuất, Đã xuất; xuất 3 cột: từ, nghĩa Việt, một ví dụ.
- Nhập lại file cùng `id` là ghi đè nội dung, giữ tiến độ.

### Bài đọc từ sách
- Theo sách: mỗi bài đọc có bài tập riêng, từ vựng chia theo bài. Mỗi từ 3 ví dụ: có trong sách thì lấy của sách, không thì tự đặt câu tự nhiên, **không lấy câu trong bài đọc**.
- Lấy đủ phần bài tập, nhóm theo dạng, bỏ bài tìm lỗi sai. Sách thường không có đáp án: Claude soạn và ghi là tham khảo.
- Cuốn 成功之路 成功篇 2, bài 8–12: dùng ảnh trang sách cộng phần tự soạn (Kiss chọn).
- Trang đọc Trung, Nhật, Anh: lật từng trang, có nút đọc liền cả bài. Câu trong một đoạn viết liền, không cắt một đoạn thành hai trang.
- Báo 人民日报: viết lại 450–500 chữ, khoảng 16 từ mới, 4 mẫu câu, 5–6 mục bài tập, ghi nguồn. Bài Kiss tự gửi thì giữ nguyên văn trong file nhập riêng. Bài tiếp theo đánh số từ 11.

### Ngữ pháp và phân biệt từ tiếng Hàn
- Trang Ngữ pháp: mỗi bài một thẻ, tên nhóm sửa được. Lý thuyết là trang đầy đủ, không lật thẻ; "Cách chia" và "Dịch câu" mặc định đóng. Tiếng Nhật vẫn là thẻ lật.
- Ẩn ghi chú từ loại N, V, A ở mọi thẻ.
- Cặp phân biệt: nghĩa + cách dùng, phân biệt nhanh, có thay thế được không, cách kết hợp, 3 ví dụ mỗi từ. Kiss nhắn 2 từ thì Claude soạn. Bản Kiss tự sửa luôn được ưu tiên.

### Gu thiết kế
- Trung: cổ phong, cố cung, nhẹ nhàng. Nhật: hoa anh đào. Tranh chi tiết, đúng đặc trưng địa phương, bố cục thoáng.
- Đã bị chê, đừng làm lại: bìa Cố cung chói, tháp Seoul và đá Jeju vẽ sơ sài, núi nhọn đều như răng cưa, mái ngói và viền trên ô từ vựng, mưa rơi nhanh.
- Ô Day tiếng Hàn: nền trắng ngà, viền mảnh, số lớn. Hai cuốn 成功篇 cùng bìa tím.

### Chỗ nội dung còn thiếu
- Bài dịch "终身教育" thiếu trang 2–6 của tài liệu gốc.
- Bài đọc có sẵn `rl2-1` (khách gọi nước lệch câu hỏi) và `rl2-5` câu 1 chưa chỉnh.
- 2.195/2.500 câu trắc nghiệm TOPIK II đã nạp, phần còn lại quét không đọc được.

### Repo
- **PR #44** không bị mất việc: nhánh bị đặt lại trước khi merge nên PR tự đóng, nội dung đăng lại nguyên vẹn ở PR #45 (4.2.40).
- **35 file `.png` ở gốc repo** là ảnh chụp thử, lọt vào từ PR #16, không file nào dùng đến. Xoá được. Không xoá `icons/` và `art/`.
- Các nhánh `claude/*` còn lại đều đã vào `main`, hoặc là bản cũ đã đăng theo cách khác.
- Dự án này không có tác vụ hẹn giờ nào và không có thread nào đang làm dở.

### Repo khác của Kiss
- `luyen-nghe` (riêng tư): app luyện nghe.
- `hoc-tieng-trung` (riêng tư): web dạy HSK 1–4 cho học sinh, có bàn giao riêng. Dự án Firebase khác.

## 11. Bổ sung sau khi đối chiếu toàn bộ ghi nhớ (01/01/2027)

### Chưa xác nhận, chưa thử
- Đồng bộ iPad và Mac sau bản 4.1.64, 4.1.83: mới thử bằng máy giả lập. Kiss chưa xác nhận đã hết lệch.
- Đăng nhập Google trên iPhone: chưa thử trên máy thật.
- Gõ phím bất kỳ để viết lại (4.2.10): chưa thử trên Safari.
- Từ vựng và ngữ pháp Minna 1–50, vở tập viết: chờ Kiss góp ý.

### Còn thiếu
- "Làm tiếp hay làm mới" chưa có ở Ngữ pháp, Luyện dịch, Đọc hiểu.
- Gói Firebase miễn phí: 10 GiB tải xuống mỗi tháng. Từ 4.1.83 chỉ tải phần thay đổi, đừng đổi lại thành tải hết.
- Tài liệu chưa rõ đã dùng hay chưa: Korean Grammar in Use 1, từ vựng TC3.

### Lựa chọn Kiss đã chốt
- Trắc nghiệm chỉ 3 dạng (chọn nghĩa, chọn từ, điền chỗ trống). Trộn mọi dạng là thẻ Tổng hợp. Từ sai cũ tối đa 3/10 câu.
- "Học hôm qua", "Học hôm kia" là hai ngày học gần nhất, không phải ngày theo lịch.
- Tiếng Nhật: romaji và furigana đều có nút bật/tắt. Ngữ pháp theo Minna đã thay danh sách N5 cũ; 20 bộ từ theo chủ đề vẫn giữ.
- Tiếng Trung: bài học hôm nay lấy từ đúng bộ Kiss đã chọn, không trộn bộ khác.
- Luyện viết tiếng Trung: thêm loại bài thành thẻ trong trang Luyện viết, không làm trang mới.
- Trang chủ không có các ô lớn dẫn vào từng mục; vào mục bằng menu.

### App luyện nghe
- Trang Nghe: ← nghe lại câu vừa nói, → câu sau, không tua 10 giây. Bấm ▶ ở một câu thì phát liên tục từ câu đó.
- Sổ từ: chia Từ vựng / Ngữ pháp, mỗi mục có Chưa xuất / Đã xuất. Mỗi từ một ví dụ là câu trong video. Xuất đúng 3 cột từ, nghĩa, ví dụ; từ lưu lâu nhất trước.
- Không hiện lại dòng "Mở trên iPad" ở Tổng quan.
- Tải video từ link (Xiaohongshu, Bilibili, Douyin) và chấm phát âm Azure: chưa có ghi nhận đã chạy thật trên Mac.

### Tệp trên Mac
- Tiếng Trung chia hai thư mục: "Tôi học (HSK 6-9)" và "Tôi dạy (HSK 1-4)".
- "Học ngoại ngữ/_Trùng chờ xoá": chờ Kiss tự quyết, không tự xoá. "Documents/Sách" là của Kiss, để nguyên.
- Kiss nhắn "sắp xếp thư mục" nghĩa là dọn tệp rời mới trong Documents và Tải về.
