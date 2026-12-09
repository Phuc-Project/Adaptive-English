# EN-20261204-12 — Kiểm chứng nhập vai giọng nói AI

Thời điểm: 2026-12-04T22:20:09.418287+07:00

## Thay đổi
- `english-learning-platform/src/app/api/roleplay/conversation/route.ts`: bỏ hội thoại mẫu/mẫu câu khỏi prompt; mở đầu tạo bối cảnh ngẫu nhiên (2 biến tấu + seed); trả về reply, question, scene, hintVi, end; lịch sử tối đa 16 lượt.
- `english-learning-platform/src/components/roleplay/VoiceRoleplay.tsx` (mới): giao diện trợ lý giọng nói kiểu Siri — TTS → tự bật micro (rảnh tay), phụ đề trực tiếp, chạm để ngắt lời, ô gõ dự phòng, gợi ý tiếng Việt, kết thúc sau ≥3 lượt.
- `english-learning-platform/src/app/student/roleplay/[slug]/page.tsx`: bước 4 (Mức 2) và bước 5 dùng VoiceRoleplay ngay trong trang; giữ lối vào bong bóng Leaf.

## Kiểm thử đã chạy
- `node node_modules/typescript/bin/tsc --noEmit -p .` trong `english-learning-platform/` (Node v22.23.5, Linux VM): không có lỗi, mã thoát 0.
- `node tests/ai-speaking-verification.test.cjs`: 1 PASS / 5 FAIL do `fetch failed` (không có server chạy); test không thuộc phần nhập vai. Ghi nhận FAIL, không sửa thành PASS.

## Chưa kiểm thử
- Chưa chạy `npm run dev`/build, chưa thử micro/TTS trên trình duyệt thật, chưa gọi MWAPI thật.
