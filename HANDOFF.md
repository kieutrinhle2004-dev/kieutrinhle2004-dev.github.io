# HANDOFF: bàn giao cho Claude mới

Cập nhật: 01/01/2027, web đang ở bản **4.2.47**. Đọc hết file này trước khi sửa bất cứ gì.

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
- Enter = xem đáp án, Enter lần nữa = câu tiếp. Viết sai thì gõ phím bất kỳ là viết lại ngay.
- Không chấm dấu câu. Dịch câu giống từ 85–90% là đúng (tuỳ trang). Bài dịch cả đoạn không chấm điểm.
- Kết quả: "Câu của chị" ở trên, "Đáp án" (khung xanh dương, chữ to) ở dưới.
- Chữ trong đáp án, câu ví dụ phải bấm tra nghĩa được và thêm được vào "Từ vựng mới".
- Thoát giữa chừng rồi mở lại thì hỏi làm tiếp hay làm mới. Từ sai được nhắc lại ở bài khác, nhưng lượt mới vẫn phải đổi từ.

### Lịch ôn (SRS kiểu Anki)
- Từ mới: Lại 1 phút, Khó 6 phút, Được 10 phút, Dễ 1 ngày. Sau đó giãn dần (Được ×2,2; Dễ ×3,5).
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

**Giao diện đang có** (Cài đặt → Giao diện): Hàn `classic, hanok, jeju, spring, seoul, cafe`; Anh `classic, london, oxford, nyc, cots`; Trung `cung, mac, son`; Nhật `anhdao, washi`. Mỗi mẫu có sáng/tối và hiệu ứng rơi.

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

Ở kho tệp dự án của tài khoản Claude cũ. Tài khoản mới cần thì nhờ Kiss tải lên, hoặc nhờ Claude bên kia làm phần đó:
- `tu-vung-pwa/du-lieu/`: file nhập và mã soạn bài từ sách (成功之路, 顶石中文, 中国文化, Yonsei, Atomic Habits, báo 人民日报, luyện dịch SC1/SC2, ngữ pháp TOPIK 3–5, Minna…), mã vẽ tranh giao diện (`theme/`).
- `tu-vung-pwa/tools/`: bài thử cũ và `sync-src.js` (nguồn của `sync.js`).
- `tu-vung-pwa/app/` là **bản cũ**, đừng chép ngược lên repo.
- `hoc-tieng-han/`: web học tiếng Hàn đời đầu (một file HTML). Một phần tài liệu chưa chuyển sang PWA; Kiss bảo khi cần sẽ nói rõ phần nào.

Tệp học trên Mac: `Documents/Học ngoại ngữ/` chia theo tiếng rồi theo loại. Tệp mới nên để đúng chỗ đó.

Cấu trúc file nhập: xem phần đọc file trong `parser.js` (từ vựng), `translate.js` (`tuvung-dich`), `kopack.js` (`tuvung-ko-pack`), `book.js` (`tuvung-zh-doc`, `tuvung-zh-viet`), `extra.js` (`tuvung-zh-bai`).

## 8. Việc đang chờ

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
