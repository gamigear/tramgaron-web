import Link from 'next/link'

import { BRAND, SITE_URL, categoryOf, getCategories, getMenu, getSettings, getStores, hoursText, imageOf, vnd } from '@/lib/data'
import { ItemCard } from './components/Cards'
import { MenuTabs } from './components/MenuTabs'

// Bố cục theo mẫu chủ dự án gửi 02/12 (file 09 của @nghien-cuu-4ffc), nội dung và icon của Trạm Gà Ròn.
// icon danh mục do @ve-chatgpt-7644 vẽ mới (public/brand/danh-muc), không lấy từ mẫu
const CAT_ICON: Record<string, string> = { combo: 'combo', 'ga-ran': 'ga-ran', 'com-ga': 'com-ga', 'mon-them': 'khoai', nuoc: 'nuoc' }

// 4 thẻ dịch vụ: chỉ ghi điều quán làm thật (giao gần 3 km chủ quán xác nhận 03/12; phí ship chưa có nên không ghi)
const SERVICES = [
  { icon: 'uu-dai', title: 'Tiền mặt, quét QR', text: 'Trả tại quầy bằng tiền mặt hoặc chuyển khoản QR.' },
  { icon: 'dat-truoc', title: 'Gọi món bằng mã', text: 'Đọc mã G1, R2, C1… ở quầy, có món trong vài phút.' },
  { icon: 'giao-gan', title: 'Giao gần 3 km', text: 'Gọi hoặc nhắn Zalo Trạm gần nhất. Giao trong khoảng 3 km, phí giao báo khi chốt đơn.', href: '/cua-hang' },
  { icon: 'cua-hang', title: 'Trạm gần bạn', text: 'Xem giờ mở cửa, chỉ đường và gọi Trạm gần nhất.', href: '/cua-hang' },
]

export default async function Home() {
  const [menu, cats, stores, settings] = await Promise.all([getMenu(), getCategories(), getStores(), getSettings()])
  const combos = menu.filter((m) => categoryOf(m)?.slug === 'combo')

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': stores.map((s) => ({
      '@type': 'Restaurant',
      '@id': `${SITE_URL}/cua-hang/${s.slug}#restaurant`,
      name: `${BRAND} – ${s.name}`,
      servesCuisine: ['Gà rán', 'Cơm gà'],
      priceRange: '₫',
      telephone: s.phone,
      url: `${SITE_URL}/cua-hang/${s.slug}`,
      menu: `${SITE_URL}/menu`,
      image: `${SITE_URL}/brand/og.png`,
      address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: s.district, addressRegion: s.city, addressCountry: 'VN' },
      ...(s.lat != null && s.lng != null ? { geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng } } : {}),
      openingHours: hoursText(s),
    })),
  }

  const tabs = cats
    .filter((c) => menu.some((m) => categoryOf(m)?.id === c.id))
    .map((c) => ({ slug: c.slug, name: c.name, icon: CAT_ICON[c.slug] || 'ga-ran' }))
    // mở sẵn tab Gà rán như mẫu mở sẵn món chính
    .sort((a, b) => (a.slug === 'ga-ran' ? -1 : b.slug === 'ga-ran' ? 1 : 0))
  const panels = Object.fromEntries(
    tabs.map((t) => [
      t.slug,
      <div key={t.slug} className="grid grid--3">
        {menu
          .filter((m) => categoryOf(m)?.slug === t.slug)
          .slice(0, 6)
          .map((m) => (
            <ItemCard key={m.id} item={m} hot />
          ))}
      </div>,
    ]),
  )

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 2. Hero: chữ lớn mờ phía sau, món/linh vật ở giữa, 2 nút viên thuốc */}
      <section className="hero2">
        <div className="hero2__word" aria-hidden>GÀ RÒN</div>
        <div className="hero2__art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mon/hero.webp" alt="Gà rán, cơm gà, khoai tây và nước cam của Trạm Gà Ròn (ảnh minh hoạ)" width={1200} height={900} fetchPriority="high" className="hero2__food" />
          <img src="/brand/linh-vat.webp" alt="" width={160} height={160} className="hero2__mascot" />
        </div>
        <h1 className="sr-only">{BRAND} – Gà rán giòn, cơm gà nóng. Ghé Trạm, nạp liền.</h1>
        <p className="hero2__lead">Gà rán giòn rụm & cơm gà nóng hổi – lấy liền tại quầy.</p>
        <div className="btn-row btn-row--center">
          {settings.orderingEnabled ? (
            <Link href="/dat-truoc" className="pill pill--solid">Đặt trước</Link>
          ) : (
            <Link href="/menu" className="pill pill--solid">Xem menu</Link>
          )}
          <Link href="/cua-hang" className="pill pill--line">Tìm Trạm gần bạn</Link>
        </div>
      </section>

      {/* 3–4. Thanh danh mục + lưới thẻ món */}
      <section className="section" id="menu">
        <div className="wrap wrap--narrow">
          <MenuTabs tabs={tabs} panels={panels} />
          <p style={{ textAlign: 'center', marginTop: 22 }}>
            <Link href="/menu" className="pill pill--line">Xem cả menu</Link>
          </p>
        </div>
      </section>

      {/* 5. Combo ưu đãi: thẻ ngang, vuốt được */}
      {combos.length > 0 && (
        <section className="section">
          <div className="wrap wrap--narrow">
            <div className="section__head">
              <h2 className="title-caps">Combo ưu đãi</h2>
              <Link href="/menu#combo">Tất cả →</Link>
            </div>
          </div>
          <div className="deals">
            {combos.map((c) => {
              const img = imageOf(c, 'card')
              return (
                <article key={c.id} className="deal">
                  <div className="deal__body">
                    <span className="code" style={{ position: 'static', alignSelf: 'flex-start' }}>{c.code}</span>
                    <h3>{c.name}</h3>
                    <ul className="deal__list">
                      {(c.includes || c.shortDesc || '').split('\n').filter(Boolean).map((l) => (
                        <li key={l}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/brand/icons/${/nước|nuoc/i.test(l) ? 'nuoc' : /cơm/i.test(l) ? 'com-ga' : /khoai/i.test(l) ? 'combo' : 'ga-ran'}.svg`} alt="" width={18} height={18} />
                          {l}
                        </li>
                      ))}
                    </ul>
                    <p className="deal__price">
                      Giá combo: <b>{vnd(c.price)}</b>
                    </p>
                  </div>
                  <div className="deal__img">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img.url} alt={img.alt} />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src="/brand/linh-vat.webp" alt="" loading="lazy" className="is-ph" />
                    )}
                  </div>
                  <Link href={settings.orderingEnabled ? `/dat-truoc?mon=${c.slug}` : `/menu/${c.slug}`} className="pill pill--solid deal__btn">
                    {settings.orderingEnabled ? 'Đặt trước' : 'Xem chi tiết'}
                  </Link>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* 6. Bốn thẻ dịch vụ */}
      <section className="section">
        <div className="wrap wrap--narrow services">
          {SERVICES.map((s) => {
            const inner = (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/brand/icons/${s.icon}.svg`} alt="" width={52} height={52} />
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </>
            )
            return s.href ? (
              <Link key={s.title} href={s.href} className="service">{inner}</Link>
            ) : (
              <div key={s.title} className="service">{inner}</div>
            )
          })}
        </div>
      </section>

      {/* 7. Khối kêu gọi cuối trang */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap wrap--narrow">
          <div className="cta">
            <h2 className="title-caps">Ghé Trạm – Nạp liền</h2>
            <p>
              Mỗi cửa hàng là một “Trạm”: chiên theo mẻ nhỏ, sốt pha tại bếp, gọi món bằng mã cho nhanh. Ghé vào là có ngay phần gà
              giòn hay đĩa cơm gà đầy đặn.
            </p>
            <div className="btn-row btn-row--center">
              <Link href="/menu" className="pill pill--solid">Xem menu</Link>
              <Link href="/cau-chuyen" className="pill pill--line">Câu chuyện Trạm</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
