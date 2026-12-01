# Trạm Gà Ròn – website (tramgaron.com)

Menu online, thương hiệu, các Trạm, ưu đãi, đặt trước – lấy tại quầy.
Next.js 16 + Payload CMS 3 (trang quản trị `/admin`), PostgreSQL khi chạy thật, SQLite khi dev.

## Chạy trên máy
```bash
cp .env.example .env      # điền PAYLOAD_SECRET (openssl rand -hex 32)
npm ci
npm run seed              # DỮ LIỆU MẪU – chỉ chạy được khi còn ở chế độ dữ liệu mẫu
npm run dev               # http://127.0.0.1:3100
```

## Trang chính
- `/` `/menu` `/menu/<món>` `/cua-hang` `/cua-hang/<trạm>` `/khuyen-mai` `/cau-chuyen` `/gioi-thieu` `/chinh-sach/<...>`
- `/dat-truoc` đặt trước (bật/tắt trong Cài đặt chung; mặc định tắt)
- `/quan-ly` màn hình đơn có chuông cho máy ở quầy
- `/bang-menu/<trạm>` bảng menu TV (`?in=1` bản in A3)
- `/qr/<trạm>` ảnh QR để in, QR trỏ `/q/<trạm>` (đếm lượt quét)

## Production
Bắt buộc `DATABASE_URL` (postgres), `PAYLOAD_SECRET` (≥32 ký tự), `NEXT_PUBLIC_SITE_URL`, `TURNSTILE_SECRET_KEY`;
thiếu thì máy chủ dừng. Đặt máy chủ tại Việt Nam (dữ liệu khách đặt trước). Xem `.env.example`.

### Caddy (bắt buộc)
Web lấy IP khách từ `X-Real-IP` để giới hạn số đơn. Caddy phải ghi đè header này, nếu không khách tự gửi được:
```
tramgaron.com {
  reverse_proxy 127.0.0.1:3000 {
    header_up X-Real-IP {remote_host}
  }
}
```
