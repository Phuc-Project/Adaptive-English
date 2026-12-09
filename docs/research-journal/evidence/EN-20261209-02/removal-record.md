# EN-20261209-02 — Xóa các file hồ sơ theo yêu cầu chủ dự án

Thời điểm: 2026-12-09, Asia/Saigon. Thực hiện: Claude (agent) theo yêu cầu "xóa hết các file hồ sơ".

## Đã xóa (file chưa commit, không khôi phục được từ git)
- `Ho-so_Adaptive-English_2026-2027_FINAL.zip` (gói hồ sơ cuối, 24 MB).
- `docs/research-journal/evidence/EN-20261204-01/screenshot-h1.png` … `screenshot-h7.png` (ảnh chụp cho phụ lục).
- `docs/research-journal/evidence/EN-20261204-08/03a-Word-render.pdf`.
- `docs/research-journal/evidence/EN-20261204-09/` 3 PDF phụ lục DU-THAO (IIIa, IIIb, VI).
- `docs/research-journal/evidence/EN-20261204-10/IIIa-Word-render.pdf`.
- `docs/research-journal/evidence/EN-20261204-11/` 5 PDF phụ lục CHO-XAC-NHAN (I, II, IV, V, VI).

## Giữ lại
- Các `verification.md`, `removal-record.md`, `single-package-record.md` của các phiên hồ sơ (biên bản văn bản) và bản sao mã nguồn trong EN-20261204-10.
- Bản ghi/hash cũ trong `evidence.json` không bị sửa; các mục trỏ tới file đã xóa sẽ báo "source missing" khi chạy `--check`.
