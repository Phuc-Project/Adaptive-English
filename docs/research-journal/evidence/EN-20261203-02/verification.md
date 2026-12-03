# Minh chứng EN-20261203-02

## Phạm vi

- Thêm API hội thoại nhập vai có xác thực student/admin; lấy nội dung gian và vai từ danh mục phía máy chủ, gửi câu trả lời cùng lịch sử giới hạn tới MWAPI, trả về phản hồi và câu hỏi tiếp theo.
- Thay phần luyện nói tự do theo câu hỏi cố định/chấm luật bằng hội thoại nhiều lượt; nhận câu nói qua Web Speech API, hỗ trợ gõ, đọc phản hồi bằng SpeechSynthesis.
- Cập nhật mô tả bước luyện nói nâng cao.

## Kiểm tra đã thực hiện

- `npm ci`: cài 192 packages, exit 0; npm báo 12 vulnerability (1 moderate, 9 high, 2 critical). Không thay dependency.
- `npx prisma generate`: PASS; tạo Prisma Client v5.21.1.
- `npx tsc --noEmit`: PASS, exit 0.
- `npm run build`: PASS, exit 0; Next.js 14.2.35, build có route `/api/roleplay/conversation` và `/student/roleplay/[slug]`. Không chạy test suite.
- `git -c core.whitespace=cr-at-eol diff --check`: PASS, exit 0.
- `py -3 scripts/export_research_journal.py` và `--check`: PASS; nội dung/đóng gói DOCX khớp. Lần xuất đầu 100 entries/420 evidence; lần kiểm tra cuối sau thêm MB421 có 100 entries/421 evidence. Cảnh báo nguồn lịch sử thiếu/thay đổi được giữ nguyên; phân trang Word NOT_VERIFIED.
- Chưa thử trình duyệt/micro, gọi MWAPI hoặc kiểm tra deploy; không có kết quả runtime để khẳng định.
- Không ghi hội thoại vào cơ sở dữ liệu. Endpoint chỉ chấp nhận tài khoản student/admin; nội dung hội thoại nằm trong trạng thái trình duyệt trong phiên.

## Giới hạn

- Cần MWAPI key được cấu hình trên máy chủ để sinh lời thoại; thiếu cấu hình thì endpoint trả lỗi rõ ràng.
- Nhận dạng giọng nói và đọc giọng phụ thuộc Web Speech API/giọng hệ thống của trình duyệt và quyền micro.
- Mã mới đang ở nhánh local `codex/roleplay-voice-conversation`; chưa push, chưa merge, chưa deploy.
