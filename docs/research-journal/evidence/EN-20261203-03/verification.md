# Minh chứng EN-20261203-03

## Phạm vi

- Gộp hội thoại nhập vai theo tình huống vào bong bóng Leaf đang có; bỏ khung chat nhập vai riêng trên trang.
- Chuyển bối cảnh tình huống/vai đã chọn tới cùng một API hội thoại, đưa hội thoại mẫu vào ngữ cảnh tham khảo để AI không chỉ lặp câu hỏi mẫu.
- Hoàn tất lượt hội thoại tự do không quy đổi sang điểm khớp câu mẫu; không lưu transcript hội thoại nhập vai vào DB.

## Kiểm tra đã chạy

- `npx tsc --noEmit`: PASS, exit 0.
- `npx prisma generate`: PASS, Prisma Client v5.21.1.
- `npm run build`: PASS, Next.js 14.2.35; route `/api/roleplay/conversation` và `/student/roleplay/[slug]` được build.
- `git -c core.whitespace=cr-at-eol diff --check`: PASS, exit 0.
- Chưa chạy test suite hoặc browser E2E; chưa thử microphone, phiên đăng nhập, MWAPI production/key thật.
- Mã nguồn đã được kiểm tra local; deploy Render và HTTP live sẽ được ghi bổ sung sau khi push/hoàn tất deploy.
