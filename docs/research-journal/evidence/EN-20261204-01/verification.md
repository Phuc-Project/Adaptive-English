# EN-20261204-01 — Biên tập lại bộ hồ sơ và chụp màn hình phụ lục

Ngày: 04/12/2026 (Asia/Saigon). Thực hiện: Claude (Anthropic, Claude Opus 5.5) theo yêu cầu của chủ dự án qua chat. Học sinh, giáo viên, địa điểm: chưa xác nhận.

## 1. Bộ hồ sơ bản sửa

- Viết lại 7 tài liệu và poster vào `Bo-ho-so_Adaptive-English_BAN-SUA/`; bản dự thảo `Bo-ho-so_Adaptive-English_DU-THAO/` giữ nguyên.
- Đối chiếu mã nguồn khi rà soát lần 2, phát hiện và sửa trong hồ sơ:
  - Trọng số gợi ý 100/70/40/0% ghi trong `docs/PRODUCT-SPEC.md` KHÔNG có trong mã; mã chỉ tính `independentRate` (tỉ lệ câu không dùng gợi ý). Hồ sơ đã sửa theo mã.
  - Phạm vi học liệu theo `docs/release/03-ai-content.md`: 48 bài ready (lớp 6: 11, lớp 7: 15, lớp 8: 5, lớp 9: 5, B1: 5, giữa kỳ: 7), 6 bài in_preparation; không phải "chỉ Unit 1".
  - Điểm AI chỉ chờ giáo viên duyệt với bài giao; bài tự luyện nhận nhận xét AI ngay (EN-20261011-03).
  - OTP chỉ dùng khi đăng ký, không dùng cho khôi phục mật khẩu.
- Render DOCX sang PDF bằng LibreOffice và xem lại tất cả trang (báo cáo 01: 12 trang).
- Không điền tên học sinh, trường, người hướng dẫn, số liệu khảo sát, chữ ký.

## 2. Chạy thử cục bộ để chụp màn hình

- Môi trường: bản clone GitHub `Phuc-Project/adaptive-english`, commit `60b544732c69319dc90a4e3fdd65a5e292a5f2a3`, trong sandbox đám mây của Claude; Node v22.23.5; Next.js 14.2.35; Google Chrome headless qua puppeteer-core.
- Sandbox chặn `binaries.prisma.sh` (HTTP 403) nên không tải được Prisma engine gốc. Chỉ trong bản clone tạm: bật `previewFeatures = ["driverAdapters"]`, dùng `@prisma/client/wasm` + `@prisma/adapter-libsql@5.21.1` + `@libsql/client@0.8.1`, sửa `src/lib/prisma.ts` và `next.config.js`. KHÔNG commit, KHÔNG đẩy lên GitHub, KHÔNG sửa mã trên máy người dùng.
- CSDL: SQLite mới, tạo bảng từ lược đồ của `prisma/dev.db` trong repo, không chép dữ liệu; đối chiếu đủ cột với `schema.prisma` (không thiếu cột). Không dùng `dev.db` của người dùng.
- Tài khoản thử: `hocsinh.demo@example.test` (student), `giaovien.demo@example.test` (teacher). Không dùng email hay dữ liệu thật.
- Đã chạy: `npx next build` exit 0; `next start -p 3100`; GET / 200; POST /api/auth/login 200.
- Kịch bản: học sinh làm hết bài kiểm tra đầu vào 37 bước (trắc nghiệm luôn chọn đáp án A, đoạn Viết 39 từ, bỏ qua Nói) → kết quả A1 (dữ liệu thử). Giáo viên tạo "Lớp 8 Demo", giao bài Writing; học sinh vào lớp bằng mã và nộp bài; mở trang chấm bài.
- Không cấu hình khóa MWAPI/Gemini/OpenAI: không chụp phản hồi AI, không thử micro.

## 3. Ảnh chụp (1366×860)

| Tệp | Nội dung |
|---|---|
| screenshot-h1.png | Bài kiểm tra đầu vào – câu Đọc hiểu |
| screenshot-h2.png | Kết quả kiểm tra đầu vào |
| screenshot-h3.png | Hồ sơ năng lực – radar |
| screenshot-h4.png | Tủ từ vựng |
| screenshot-h5.png | Nhập vai "Phòng Y tế nhà trường" |
| screenshot-h6.png | Tổng quan giáo viên |
| screenshot-h7.png | Giáo viên chấm bài Writing |

## 4. Lỗi phát hiện

- `src/app/student/home/page.tsx` dòng 38 viết cứng "Chào mừng trở lại, Minh Triết!" — mọi học sinh đều thấy tên này. Chưa sửa (ngoài phạm vi yêu cầu).

## 5. Giới hạn

- Ảnh chụp từ bản chạy thử cục bộ với engine WASM, không phải từ https://adaptive-english.onrender.com; chưa truy cập được bản trực tuyến từ sandbox.
- Bản chạy thử không chứng minh hiệu quả học tập hay hoạt động của AI/micro.
