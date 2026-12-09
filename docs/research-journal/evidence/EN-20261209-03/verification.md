# EN-20261209-03 — Cấu trúc lại dự án

Thời điểm: 2026-12-09, Asia/Saigon. Windows 11, Node v24.18.0. Phạm vi do chủ dự án chọn: tài liệu, scripts, src/lib, đổi tên thư mục app.

## Thay đổi
- `english-learning-platform/` → `web/`. Thư mục bị khóa khi đổi tên nên đã sao chép rồi xóa bản cũ; `node_modules` cài lại bằng `npm ci`, chạy `prisma generate`.
- `web/src/lib`: 38 file chia vào ai/, assignments/, audio/, auth/, documents/, hooks/, learning/, vocabulary/; giữ prisma.ts, store.tsx, notifications.ts, roleplay/ ở gốc. Import `@/lib/...` cập nhật toàn bộ; import nội bộ lib giữ dạng tương đối. Cập nhật khóa mock trong test tương ứng.
- `web/scripts`: chia build/, db/, content/, qa/, recording/; chuyển `scripts_inventory.cjs` → `scripts/content/inventory.cjs`, `scripts_verify.cjs` → `scripts/content/verify-content.cjs`, `test-apis.js` → `scripts/qa/`. Sửa đường dẫn `__dirname`, `package.json`.
- `scripts/` gốc: journal/ (export_research_journal.py), content/ (+ pipeline/ từ content_pipeline), release/, archive/ (script một lần đã chạy, extract_pages.py cần PDF SGK đã xóa).
- `docs/`: product/ (+ specs/ 00–29, diagrams/), technical/, project/; giữ release/, research-journal/, verification-logs/, WORKLOG.md. Xóa bản trùng `web/docs/release/01-auth-security.md`; chuyển ảnh `chatbox-ui.png` về `docs/research-journal/evidence/EN-20261012-02/`. Link Markdown tương đối được tính lại.
- Cập nhật đường dẫn trong README, AGENTS.md, DEPLOYMENT, ACCEPTANCE-CHECKLIST, tài liệu product/technical, DevAgentAnnotator. Báo cáo cũ, WORKLOG cũ và nhật ký giữ nguyên văn. `evidence.json` không sửa: các mục trỏ tới đường dẫn cũ sẽ báo source missing.

## Kiểm thử đã chạy
- `npx tsc --noEmit -p .` trong web/: mã thoát 0.
- `node --test` từng `tests/*.test.cjs`: 25 PASS, 6 FAIL giống phiên EN-20261209-01 (thiếu server, thiếu GỦI.docx, test OTP).
- `npm run build`: Compiled successfully, mã thoát 0.
- `python -m py_compile` các script Python đã chuyển và `node --check` các script Node: không lỗi.
- Chạy thử `node scripts/content/verify-content.cjs` (chỉ đếm) và `python scripts/content/check_lessons.py`: chạy được.
- Kiểm tra link Markdown: 30 link hỏng còn lại đều có từ trước (log chưa từng lưu) hoặc trỏ tới PDF đã xóa theo yêu cầu.

## Việc cần làm ngoài repo
- Đổi Root Directory của service Render (và project Vercel nếu còn dùng) từ `english-learning-platform` sang `web` trước lần deploy tiếp theo.
