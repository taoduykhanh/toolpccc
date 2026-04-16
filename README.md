# Tool Hồ sơ PCCC — NĐ 105/2025/NĐ-CP

Công cụ tạo & quản lý bộ hồ sơ Phòng cháy, chữa cháy, cứu nạn, cứu hộ cho cơ sở kinh doanh theo **Khoản 1 Điều 4 Nghị định 105/2025/NĐ-CP** (hiệu lực 01/7/2025).

🔗 **Live demo:** https://taoduykhanh.github.io/toolpccc/

## Tính năng

- Nhập thông tin cơ sở (Phiếu PC01), tự sinh file .docx
- Tạo Nội quy PCCC (mẫu 7 điều theo khuyến nghị NĐ 105)
- Tạo Quyết định thành lập Đội PCCC / văn bản phân công cá nhân
- Lập báo cáo định kỳ (Mẫu PC04)
- Upload tài liệu scan (GCN thẩm duyệt, bảo hiểm cháy nổ, bản vẽ hoàn công, biên bản kiểm tra, ...)
- Kiểm tra checklist hồ sơ theo 10 mục của NĐ 105
- **Xuất toàn bộ hồ sơ thành 1 file `.zip`** đóng gói 10 thư mục đánh số
- Sao lưu / khôi phục dữ liệu giữa các trình duyệt

## Lưu trữ

Dữ liệu lưu hoàn toàn **trong trình duyệt** (IndexedDB). Không gửi lên server. Để chuyển sang máy khác: dùng tính năng **Sao lưu / Khôi phục** → file `.zip` backup.

## Dev

```bash
npm install
npm start          # http://localhost:5500
```

## Deploy

```bash
npm run deploy     # build + push gh-pages branch
```

## Stack

Angular 21 · IndexedDB (idb) · docx · JSZip · file-saver
