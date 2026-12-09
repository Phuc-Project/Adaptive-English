# EN-20261209-01 — Dọn workspace và rà lỗi tính năng

Thời điểm: 2026-12-09, Asia/Saigon. Môi trường: Windows 11, Node v24.18.0.

## Dọn dẹp (theo lựa chọn của chủ dự án)
- Xóa khỏi máy: thư mục `.git` rỗng ở thư mục cha (chưa có commit), `ISC/` và `ISCBE/` (dự án NTBE-GO riêng; đã kiểm tra sạch, không stash, `main` khớp `origin/main` trước khi xóa).
- Xóa file sinh tự động: `english-learning-platform/.next/`, `tsconfig.tsbuildinfo`.
- `git rm` (lấy lại được từ lịch sử git): 43 ảnh PNG nháp ở `data/`, `screenshots_tester_texts/`, `starter-kit/`, `prisma/dev.db.bak`, `prisma/dev.db.bak_handover`, 2 PDF SGK Tiếng Anh 6.
- Giữ `Ho-so_Adaptive-English_2026-2027_FINAL.zip` vì đang là minh chứng trong `evidence.json`.

## Lỗi phát hiện và sửa
- Từ điển (`src/lib/dictionary.ts`): chỉ giải nén `data/dictionary.db.gz` khi `VERCEL=1`; repo không có `data/dictionary.db` nên trên Render và máy local, tra từ/gợi ý từ vựng báo "Chưa tìm thấy kho từ điển". Sửa: nếu không có file `.db` thì tìm `.gz` ở `data/` hoặc `../data/` và giải nén vào thư mục tạm. Test `daily-vocabulary` từ 7/8 lên 8/8 PASS. Chưa kiểm chứng trên Render thật.
- `tests/notifications.test.cjs`: thiếu mock `@/lib/assignmentAttachments` sau khi route giao bài thêm đính kèm; bổ sung mock, 4/4 PASS.
- `tests/lesson-engine.test.cjs`: chờ chuỗi cũ "Đang gửi đến giáo viên"; code hiện trả "Đã ghi nhận bài viết…" (chấm AI). Cập nhật kỳ vọng, 21/21 PASS.

## Kiểm thử đã chạy
- `npx tsc --noEmit -p .`: mã thoát 0.
- `npx next build`: mã thoát 0 (chạy trước khi xóa `.next`).
- Toàn bộ `tests/*.test.cjs` bằng `node --test`: xem `tests.log`. 25 PASS, 6 FAIL:
  - 4 FAIL do không chạy server localhost:3000 (không khởi động vì test e2e ghi vào `prisma/dev.db`).
  - 2 FAIL do thiếu `C:/Users/Administrator/Downloads/Documents/GỦI.docx` (đường dẫn máy cũ).
  - `registration-otp`: test còn yêu cầu OTP, nhưng commit 999bc29 đã bỏ OTP khỏi API đăng ký. Chưa sửa vì là quyết định sản phẩm.
- ESLint chưa được cấu hình (`next lint` hỏi cấu hình) nên không chạy.

## Rủi ro cần chủ dự án quyết định
- Đăng ký không OTP, có thể tự chọn vai `teacher`, không giới hạn tần suất.
- `prisma/dev.db` vẫn được commit vào git (có thể chứa hash mật khẩu tài khoản thử).
