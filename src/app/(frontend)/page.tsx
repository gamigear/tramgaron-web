import Link from 'next/link'

import { BRAND, SITE_URL, getMenu, getPromotions, getSettings, getStores, hoursText } from '@/lib/data'
import { ItemCard, StationCard, Ticket } from './components/Cards'

// Nội dung theo file 05 của @nghien-cuu-4ffc. 3 ý "Vì sao" là bản mẫu, chờ chủ quán xác nhận.
const WHY = [
  { icon: 'ga-ran', title: 'Chiên mới mỗi mẻ', text: 'Gà ra chảo khi bạn gọi, giòn tới miếng cuối.' },
  { icon: 'cay', title: 'Sốt nhà Trạm', text: 'Sốt cay, mắm tỏi, phô mai tự pha theo công thức riêng.' },
  { icon: 'dat-truoc', title: 'Có món nhanh', text: 'Gọi theo mã món, nhận tại quầy trong vài phút.' },
]

export default async function Home() {
  const [menu, promos, stores, settings] = await Promise.all([getMenu(), getPromotions(), getStores(), getSettings()])
  const best = menu.filter((m) => m.bestSeller).slice(0, 8)

  // Mô tả có cấu trúc cho Google: từng cửa hàng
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div className="wrap hero__in">
          <div>
            <h1>
              Ghé Trạm<span>Nạp liền</span>
            </h1>
            <p className="hero__lead">Gà rán giòn rụm & cơm gà nóng hổi – lấy liền tại quầy.</p>
            <div className="btn-row">
              <Link href="/menu" className="btn btn--yellow">
                Xem menu
              </Link>
              <Link href="/cua-hang" className="btn btn--ghost">
                Tìm Trạm gần bạn
              </Link>
            </div>
            {settings.orderingEnabled && (
              <p style={{ marginTop: 16 }}>
                <Link href="/dat-truoc" style={{ color: '#fff', fontWeight: 700 }}>
                  Đặt trước – tới là có →
                </Link>
              </p>
            )}
          </div>
          <div className="hero__img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/linh-vat.webp" alt="Chú Ròn – linh vật Trạm Gà Ròn" width={460} height={460} fetchPriority="high" />
          </div>
        </div>
      </section>

      {promos.length > 0 && (
        <section className="section">
          <div className="wrap tickets">
            {promos.slice(0, 2).map((p) => (
              <Ticket key={p.id} promo={p} />
            ))}
          </div>
        </section>
      )}

      {best.length > 0 && (
        <section className="section" style={{ paddingTop: 8 }}>
          <div className="wrap">
            <div className="section__head">
              <h2>Món được ghé nhiều nhất</h2>
              <Link href="/menu">Cả menu →</Link>
            </div>
            <div className="grid">
              {best.map((m) => (
                <ItemCard key={m.id} item={m} hot />
              ))}
            </div>
          </div>
        </section>
      )}

      {settings.orderingEnabled && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="notice" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
              <span>
                <b>Đặt trước – tới là có.</b> Chọn món, chọn giờ, ghé Trạm lấy liền, không phải chờ.
              </span>
              <Link href="/dat-truoc" className="btn btn--sm btn--red">Đặt trước</Link>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Trạm nào cũng sẵn sàng tiếp sức</h2>
            <Link href="/cua-hang">Tất cả →</Link>
          </div>
          <div className="stations">
            {stores.slice(0, 4).map((s) => (
              <StationCard key={s.id} store={s} compact />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Vì sao chọn Trạm?</h2>
          <div className="pillars">
            {WHY.map((w) => (
              <div key={w.title} className="pillar">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/brand/icons/${w.icon}.svg`} alt="" />
                <h3>{w.title}</h3>
                <p className="muted">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
