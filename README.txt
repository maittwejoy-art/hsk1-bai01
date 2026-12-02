HSK 1 – Bài 1: AI小语，你好!  (Tiếng Trung Thư Mẫn)
====================================================

CÁCH MỞ TRÊN MÁY
1. Giải nén TOÀN BỘ thư mục (giữ index.html cạnh các thư mục assets, audio, Bai_01, Toan_khoa).
2. Bấm đúp index.html (Chrome, Edge, Firefox, Safari).
KHÔNG bắt buộc chạy máy chủ cục bộ. Nếu trình duyệt của bạn chặn audio khi mở trực tiếp
bằng file://, mở PowerShell/Terminal trong thư mục vừa giải nén và chạy:
   python -m http.server 8000
rồi mở http://localhost:8000
(Các bài test của bản này chạy qua máy chủ cục bộ; chưa test mở file:// trực tiếp.)
Cần mạng cho font Be Vietnam Pro (xem mục FONT). Không có mạng thì trang vẫn chạy với font hệ thống.

CẤU TRÚC (dùng chung cho Bài 2–15)
  index.html                  khung trang của Bài 1
  assets/css/hsk-common.css   CSS DÙNG CHUNG cả khóa: token màu, font, cỡ chữ theo vai trò,
                              header, bản đồ trạm, thẻ từ, hội thoại, nút nghe, trắc nghiệm, game
  assets/css/bai01.css        CSS riêng Bài 1 (màn mở bài, ghép tình huống, chữ Hán, văn hoá...)
  assets/js/hsk-core.js       lõi dùng chung: hệ thống audio, bản đồ trạm, điều hướng, tiện ích
  assets/js/bai01-data.js     dữ liệu Bài 1 (từ, hội thoại, timestamp, câu hỏi)
  assets/js/bai01-screens.js  12 màn học của Bài 1
  audio/01-1.mp3 … 01-7.mp3   Bai_01/ (ảnh tình huống, avatar)   Toan_khoa/ (mascot, ảnh nền)
Làm Bài 2: sao chép index.html, bai01.css, bai01-data.js, bai01-screens.js thành bai02.*,
đổi dữ liệu; giữ nguyên hsk-common.css và hsk-core.js. Đổi cỡ chữ cả khóa chỉ cần sửa các
biến --fs-* ở đầu hsk-common.css.

ẢNH NỀN
Toan_khoa/nen-khoa-hoc-16x9.png (ảnh 16:9 mới). Đường dẫn khai báo trong hsk-common.css.

FONT
- Be Vietnam Pro (tiếng Việt + pinyin) nạp từ Google Fonts. Chữ Hán giữ bộ font Khải thể cũ.
- Be Vietnam Pro KHÔNG có các nguyên âm pinyin ǎ ǐ ǒ ǔ ǖ ǘ ǚ ǜ. Trang nạp thêm đúng 16 ký tự này
  từ Noto Sans (liên kết thứ hai trong index.html) và đặt Noto Sans, Segoe UI làm fallback.
- Chưa đóng gói font offline (cần tải file font về; xem phần "CHƯA LÀM"). Khi offline, các chữ
  “Tiếng Trung Thư Mẫn”, “AI Xiǎoyǔ”, “nǐ hǎo”, “nǚ”, “lǜ” hiển thị bằng Segoe UI/system-ui (đủ dấu).

TRẠNG THÁI AUDIO (ba loại)
1) MP3 nguyên track: phát ngay ở chế độ học.
   Màn 1 “Nghe lời chào” (01-1) · Màn 3 “Nghe nhóm” ×3 (01-2, 01-4, 01-6) và “Nghe cả bảng” ·
   Màn 6–8 “Nghe cả bài” (01-1, 01-3, 01-5) · Màn 11 “Nghe mẫu” và “Nghe chậm 0.75×” (01-7) ·
   hộp “Kiểm tra audio”: 7 nút nghe cả track.
2) Đoạn cắt theo timestamp (mốc suy ra từ khoảng lặng, còn “Cần đối chiếu”): loa vẫn PHÁT ở chế độ học.
   Để đối chiếu mốc: bấm “Kiểm tra audio” ở góc trên
   (hoặc mở index.html?verify=1), nghe, tick ô “Đúng” trong bảng. Chỉ khi chế độ này bật,
   bài mới tô sáng thẻ/lượt hội thoại theo audio.
   Gồm: Từ mới (13 loa) · Chữ Hán (2) · Mẫu câu (6) · Hội thoại 1–3 (10 lượt) ·
   Luyện nghe (4 câu × Nghe/Nghe lại/Nghe chậm) · Câu xoắn lưỡi (2 câu) · “Nghe câu đúng” ở Khởi động.
3) Chưa có đoạn gốc: 学生们 (Mẫu câu) dùng GIỌNG MÁY Quan thoại, có nhãn “Giọng máy”.
   Nếu thiết bị chưa cài giọng Quan thoại, trang hiện thông báo rõ ràng.

NÚT NGHE – QUY TẮC
- Chỉ một clip phát tại một thời điểm; chỉ nút vừa bấm đổi sang “Dừng”/trạng thái phát.
- “Nghe cả bảng”: chỉ nút này đổi trạng thái; “Nghe nhóm”: chỉ nút nhóm đó; loa từng thẻ riêng.
- Hết clip, lỗi tải, bấm Dừng, đổi màn, đóng hộp thoại, chuyển tab: trạng thái được xóa.

BẢN ĐỒ TRẠM
12 trạm, bấm để quay lại. Ba trạng thái: đang học (tím), đã xem (viền xanh nhạt),
đã hoàn thành bài tập (xanh đậm + dấu ✓): Khởi động (ghép tình huống + 3 câu), Luyện nghe,
Luyện tập, Game — chỉ ✓ khi học viên làm xong.

CHƯA LÀM / CHỜ XÁC MINH
- Mốc cắt của mọi đoạn ở mục 2: chờ giáo viên nghe đối chiếu (chưa có xác minh bằng tai).
- Hoạt hình thứ tự nét (nút “Viết thử” ở Chữ Hán): dùng thư viện Hanzi Writer + dữ liệu nét tải từ
  jsDelivr, nên CẦN MẠNG; offline chỉ hiện chữ mẫu mờ. Chưa đóng gói offline.
- Giọng máy cho 学生们: đã test luồng bấm/dừng/thông báo; chưa nghe được giọng thật vì máy
  test không có giọng Quan thoại.
- Đóng gói font offline: cần file Be Vietnam Pro (.woff2) và Noto Sans; chưa đóng kèm vì chưa tải được.
