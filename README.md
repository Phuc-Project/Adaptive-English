# Adaptive English (Adaptive study)

Nền tảng học tiếng Anh thích ứng thông minh (Adaptive Learning Platform) hỗ trợ đa vai trò: **Học sinh (Student)**, **Giáo viên (Teacher)** và **Quản trị viên (Admin)**.

---

## 1. Cấu Trúc Dự Án

```
Adaptive-English/
├── web/                      Ứng dụng Next.js 14 (App Router, TypeScript, Tailwind, Prisma)
│   ├── src/
│   │   ├── app/              Trang và API route (student, teacher, admin, api/…)
│   │   ├── components/       Thành phần giao diện (ui, exercise, roleplay, dev)
│   │   └── lib/              Logic nghiệp vụ, chia theo mảng:
│   │       ├── ai/           aiEngine, Leaf (knowledge/memory/retrieval), studyChat, chatSafety
│   │       ├── assignments/  giao bài, chấm, độ khó, đính kèm, roster, nguồn giáo viên
│   │       ├── audio/        lưu trữ và tải lên âm thanh
│   │       ├── auth/         phiên đăng nhập, cookie, OTP đăng ký
│   │       ├── documents/    nhập DOCX/PDF
│   │       ├── hooks/        React hooks dùng chung
│   │       ├── learning/     bài học, placement, biểu đồ kỹ năng, dữ liệu mẫu
│   │       ├── roleplay/     tình huống nhập vai
│   │       ├── vocabulary/   từ điển, FSRS, từ vựng hằng ngày
│   │       └── prisma.ts, store.tsx, notifications.ts
│   ├── prisma/               schema, migrations, seed
│   ├── public/               audio, ảnh tĩnh
│   ├── tests/                *.test.cjs (node:test), *.browser.cjs (Puppeteer)
│   └── scripts/
│       ├── build/            build-auto, build-vercel, start-local, create-clean-archive
│       ├── db/               init-admin, backup, restore, kiểm tra/sửa DB production
│       ├── content/          inject/audit học liệu, inventory, verify-content
│       ├── qa/               kiểm thử hành trình, RBAC, reset mật khẩu, responsive, test-apis
│       └── recording/        quay video hướng dẫn
├── data/                     Học liệu: catalog, normalized, pages, media, dictionary.db.gz
├── scripts/                  Công cụ cấp workspace (Python/Node)
│   ├── journal/              export_research_journal.py (đồng bộ nhật ký Markdown/Word)
│   ├── content/              pipeline thu thập/chuẩn hóa học liệu, sinh audio, curriculum
│   ├── release/              chuẩn bị bản phát hành Vercel, kiểm tra dev annotator
│   └── archive/              script dùng một lần đã chạy trong quá khứ (giữ để tra cứu)
└── docs/
    ├── product/              đặc tả sản phẩm, specs/ (00–29), diagrams/, UI, CHANGELOG
    ├── technical/            từ điển, OTP, Leaf AI, lưu trữ audio, import DOCX, content pipeline
    ├── release/              hồ sơ nghiệm thu, DEPLOYMENT, USER-GUIDE, ACCEPTANCE-CHECKLIST
    ├── project/              audit, gói minh chứng, kinh nghiệm làm việc
    ├── research-journal/     nhật ký nghiên cứu (journal.json, evidence.json, bản xuất)
    ├── verification-logs/    log kiểm chứng
    └── WORKLOG.md            nhật ký công việc
```

Báo cáo cũ trong `docs/release/`, `docs/project/`, `WORKLOG.md` và nhật ký nghiên cứu được giữ nguyên văn, nên có thể còn nhắc đường dẫn cũ `english-learning-platform/` (đã đổi thành `web/` ngày 09/12/2026).

---

## 2. Yêu Cầu Môi Trường (System Requirements)

- **Node.js**: Phiên bản 18.18.0 trở lên hoặc 20.x / 22.x LTS (đã kiểm thử tương thích tốt trên Node.js v24).
- **Trình quản lý gói**: `npm` v9.x trở lên.
- **Python**: Phiên bản 3.10+ (cần thư viện `lxml` để chạy script đồng bộ nhật ký Word).
- **Hệ điều hành**: Hỗ trợ Windows, Linux (Ubuntu 20.04/22.04 LTS), macOS.

---

## 3. Khởi Động Nhanh Cho Nhà Phát Triển (Quickstart)

```bash
# 1. Di chuyển vào thư mục ứng dụng
cd web

# 2. Cài đặt các gói phụ thuộc
npm install

# 3. Cấu hình biến môi trường
cp .env.example .env.local

# 4. Khởi tạo cơ sở dữ liệu SQLite
npx prisma db push

# 5. Khởi tạo tài khoản quản trị viên ban đầu an toàn
node scripts/db/init-admin.cjs admin@yourdomain.edu.vn "MatKhauBaoMat123!" "Admin Tên Bạn"

# 6. Chạy máy chủ phát triển
npm run dev
```

Truy cập hệ thống tại: **`http://localhost:3000`**

---

## 4. Kiểm Thử Hệ Thống (Automated Test Suites)

Các bộ kiểm thử tự động độc lập đã được viết sẵn để chạy kiểm tra toàn bộ tính năng:

```bash
# Trong thư mục web:

# 1. Kiểm thử xác thực & phân quyền đa vai trò (RBAC):
node scripts/qa/test-auth-rbac-suite.js

# 2. Kiểm thử trọn luồng hành trình người dùng (Chrome Headless):
node scripts/qa/run-all-journeys.cjs

# 3. Kiểm thử vòng đời khôi phục mật khẩu thật & thu hồi phiên:
node scripts/qa/verify-password-reset.cjs

# 4. Kiểm thử rà soát giao diện đáp ứng (Mobile 390px, Tablet 768px, Desktop 1440px):
node scripts/qa/audit-responsive-ux.cjs

# 5. Kiểm tra tính toàn vẹn biên dịch production:
npm run build
```

---

## 5. Tài Liệu Hướng Dẫn Chi Tiết

Vui lòng tham khảo bộ tài liệu chuẩn tại thư mục `docs/release/`:
- Hướng dẫn triển khai máy chủ production, sao lưu và rollback: xem [`docs/release/DEPLOYMENT.md`](file:///c:/Users/Administrator/Documents/Codespace/Adaptive%20Learning/Adaptive%20English/docs/release/DEPLOYMENT.md).
- Hướng dẫn người dùng theo vai trò: xem [`docs/release/USER-GUIDE.md`](file:///c:/Users/Administrator/Documents/Codespace/Adaptive%20Learning/Adaptive%20English/docs/release/USER-GUIDE.md).
- Bảng tiêu chí tự nghiệm thu: xem [`docs/release/ACCEPTANCE-CHECKLIST.md`](file:///c:/Users/Administrator/Documents/Codespace/Adaptive%20Learning/Adaptive%20English/docs/release/ACCEPTANCE-CHECKLIST.md).
