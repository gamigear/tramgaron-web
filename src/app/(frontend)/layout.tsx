import type { Metadata, Viewport } from 'next'
import { Baloo_2, Be_Vietnam_Pro } from 'next/font/google'
import Link from 'next/link'
import Script from 'next/script'
import React from 'react'

import { BRAND, SITE_URL, clean, getSettings, getStores, stationLabel } from '@/lib/data'
import './styles.css'

// next/font tải font lúc build rồi phục vụ từ chính web, trình duyệt khách không gọi Google Fonts.
const body = Be_Vietnam_Pro({ subsets: ['vietnamese', 'latin'], weight: ['400', '500', '700'], variable: '--font-body', display: 'swap' })
const display = Baloo_2({ subsets: ['vietnamese', 'latin'], weight: ['700', '800'], variable: '--font-display', display: 'swap' })

const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND} | Gà rán giòn, cơm gà nóng – Ghé Trạm, nạp liền`, template: `%s · ${BRAND}` },
  description: `${BRAND} – gà rán giòn rụm, cơm gà nóng hổi, lấy liền tại quầy. Xem menu, giá và Trạm gần bạn.`,
  openGraph: { siteName: BRAND, locale: 'vi_VN', type: 'website', images: [{ url: '/brand/og.png', width: 1116, height: 630 }] },
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/brand/favicon.svg', type: 'image/svg+xml' }],
    apple: '/brand/apple-touch-icon.png',
  },
  manifest: '/manifest.webmanifest',
}

// Đang dữ liệu mẫu: không cho Google lập chỉ mục (giá, địa chỉ mẫu không được lọt lên kết quả tìm kiếm).
// Tắt "Đang dùng dữ liệu mẫu" trong /admin → Cài đặt chung là tự mở lại.
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  return settings.sampleMode ? { ...baseMetadata, robots: { index: false, follow: false } } : baseMetadata
}

// Mã GA4 (dạng G-XXXXXXX) đặt ở biến môi trường NEXT_PUBLIC_GA_ID trên Vercel; trống thì không tải gì.
const GA_ID = /^G-[A-Z0-9]{4,20}$/.test(process.env.NEXT_PUBLIC_GA_ID || '') ? process.env.NEXT_PUBLIC_GA_ID : ''

export const viewport: Viewport = { themeColor: '#FC6C04', width: 'device-width', initialScale: 1 }

export const revalidate = 60

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const [settings, stores] = await Promise.all([getSettings(), getStores()])
  const hotline = clean(settings.hotline)
  return (
    <html lang="vi" className={`${body.variable} ${display.variable}`}>
      <body>
        {settings.sampleMode && (
          <div className="sample-flag">Web đang chạy thử: menu, giá và địa chỉ hiện là dữ liệu mẫu.</div>
        )}
        <header className="topbar">
          <div className="wrap topbar__in">
            {/* Nút menu tròn kiểu mẫu: mở danh sách trang */}
            <details className="drawer">
              <summary className="roundbtn" aria-label="Mở menu">
                <span /><span /><span />
              </summary>
              <nav className="drawer__panel" aria-label="Chính">
                <Link href="/">Trang chủ</Link>
                <Link href="/menu">Menu</Link>
                <Link href="/khuyen-mai">Ưu đãi</Link>
                <Link href="/cua-hang">Các Trạm</Link>
                <Link href="/cau-chuyen">Câu chuyện</Link>
                <Link href="/gioi-thieu">Liên hệ</Link>
              </nav>
            </details>
            <Link href="/" className="brand" aria-label={`${BRAND} – trang chủ`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-ngang.webp" alt={BRAND} width={180} height={52} className="brand__logo" />
            </Link>
            <nav className="nav" aria-label="Chính">
              <Link href="/menu">Menu</Link>
              <Link href="/khuyen-mai">Ưu đãi</Link>
              <Link href="/cua-hang">Các Trạm</Link>
              <Link href="/cau-chuyen">Câu chuyện</Link>
            </nav>
            {hotline ? (
              <a href={`tel:${hotline}`} className="topbar__call" data-track="call">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/icons/goi.svg" alt="" width={22} height={22} /> Gọi đặt món
              </a>
            ) : (
              <Link href="/cua-hang" className="topbar__call">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/icons/chi-duong.svg" alt="" width={22} height={22} /> Tìm Trạm
              </Link>
            )}
          </div>
        </header>

        <main>{children}</main>

        <footer className="footer">
          <div className="wrap footer__grid">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-ngang-nen-toi.webp" alt={BRAND} width={220} height={64} />
              <p className="footer__slogan">{settings.footerLine || 'Điểm dừng nhanh cho bữa ngon mỗi ngày.'}</p>
            </div>
            <div>
              <h3>Các Trạm</h3>
              <ul>
                {stores.map((s) => (
                  <li key={s.id}>
                    <Link href={`/cua-hang/${s.slug}`}>
                      {stationLabel(s)} · {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Thông tin</h3>
              <ul>
                <li><Link href="/gioi-thieu">Giới thiệu & liên hệ</Link></li>
                <li><Link href="/chinh-sach/dat-hang">Đặt hàng & huỷ đơn</Link></li>
                <li><Link href="/chinh-sach/thanh-toan">Thanh toán</Link></li>
                <li><Link href="/chinh-sach/nhan-hang">Nhận hàng</Link></li>
                <li><Link href="/chinh-sach/khieu-nai">Đổi trả & khiếu nại</Link></li>
                <li><Link href="/chinh-sach/bao-mat">Bảo mật dữ liệu</Link></li>
                {hotline && <li>Hotline: <a href={`tel:${hotline}`}>{hotline}</a></li>}
              </ul>
            </div>
          </div>
          <div className="wrap footer__legal">
            {clean(settings.legalName) || BRAND}
            {clean(settings.businessReg) ? ` · MST/GCN ĐKKD ${settings.businessReg}` : ''} · tramgaron.com
          </div>
        </footer>

        {/* Thanh nút cố định trên điện thoại */}
        <nav className="dock" aria-label="Nút nhanh">
          <Link href="/menu">Menu</Link>
          <Link href="/cua-hang" className="dock__main">Ghé Trạm</Link>
          <Link href="/khuyen-mai">Ưu đãi</Link>
        </nav>

        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-track]');if(a)gtag('event','lien_he_'+a.getAttribute('data-track'),{link_url:a.href||''})},true);`}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}
