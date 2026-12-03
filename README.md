# Atok CMS – Digital Edition (demo, desktop)

Built from Figma `Atok | CMS design` → page "Digital Edition" (node 18055:48700).

## Mở nhanh
Mở `Atok-CMS-Digital-Edition.html` bằng Chrome/Edge (file chạy độc lập, không cần mạng – font, hình, code đã nhúng sẵn).

## Chạy từ source
```
npm install
npm run dev      # http://localhost:5173
npm run build    # ra dist/index.html (1 file duy nhất)
```
Stack: React + TypeScript + Vite, CSS thuần (token theo biến Figma), font Inter + Be Vietnam Pro (@fontsource).

## Tính năng
- **Overview**: bảng 11 cấp DE (Level 0–10), chọn vòng giá (1st/2nd… Round), sắp xếp theo Current price, nút 👁 mở drawer **History** (lịch sử đổi giá theo thời gian + vòng).
- **Settings**: 11 thẻ cấu hình DE.
  - ✏️ **Single Edit**: sửa Price / Basic daily rewards / Referral tier / Discount, đổi hình DE (hover vào hình). Nhập sai → toast đỏ "Update failed", đúng → toast xanh "Uploaded successfully".
  - **Mutiple Edit** (v2): lên lịch vòng tiếp theo – chọn **ngày bắt đầu (UTC)** trên lịch + số ngày **Countdown**. Nút Update chỉ bật khi đã chọn đủ 2 ô.
    Giá vòng N = Giá gốc × (N+1) (Round 1 = X2, Round 2 = X3…). Đồng hồ đếm ngược chạy từ 00:00 UTC ngày đã chọn, hết giờ thì giá vòng mới tự áp dụng.
    Level 0 là giá cố định $50 (không tính vào "10 DE levels").
- **Danh sách vòng** (Current round / Next round + Kickoff time + đồng hồ đếm ngược) hiện ở đầu cả tab Overview và Settings.
- **History**: mỗi lần đổi giá ghi kèm nhãn phụ – "(1st Round)", "(2nd Round)"… cho đổi giá theo vòng, **"(Single edit)"** cho sửa lẻ; vòng đã lên lịch hiện "· Scheduled".
- Menu tài khoản có **Skip countdown (demo)** để cho đồng hồ về 0 sau 5 giây, xem giá tự chuyển vòng.
- Sidebar thu gọn (nút ‹), chọn ngôn ngữ EN / Tiếng Việt, menu tài khoản có **Reset demo data**.
- Dữ liệu lưu trong trình duyệt (localStorage `atok.cms.digital-edition.v2`).

## Cấu trúc
- `src/data.ts` – dữ liệu gốc, lưu/đọc, quy tắc giá
- `src/Overview.tsx`, `src/Settings.tsx` – 2 tab
- `src/components.tsx` – Sidebar, TopBar, Tabs, Dropdown, Field, Modal, Drawer, Toast, NftThumb
- `src/i18n.ts` – chuỗi EN/VI
- `src/assets/` – icon SVG + hình DE (export từ Figma)
