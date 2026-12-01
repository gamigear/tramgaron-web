import type { Metadata } from 'next'
import Link from 'next/link'

import { SITE_URL, categoryOf, getCategories, getMenu, getSettings, getStore, stationLabel } from '@/lib/data'
import { ItemCard } from '../components/Cards'

export const metadata: Metadata = {
  title: { absolute: 'Menu Trạm Gà Ròn – Gà rán, cơm gà, combo' },
  description: 'Xem menu gà rán giòn, cơm gà, combo kèm giá. Gọi theo mã món, lấy liền tại quầy.',
}

// ?tram=<slug>: khách quét QR của một Trạm → hiện món "Tạm hết" của đúng Trạm đó
export default async function MenuPage({ searchParams }: { searchParams: Promise<{ tram?: string }> }) {
  const { tram } = await searchParams
  const [cats, menu, settings, store] = await Promise.all([getCategories(), getMenu(), getSettings(), tram ? getStore(tram) : null])

  const groups = cats
    .map((c) => ({ cat: c, items: menu.filter((m) => categoryOf(m)?.id === c.id) }))
    .filter((g) => g.items.length > 0)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    name: 'Menu Trạm Gà Ròn',
    url: `${SITE_URL}/menu`,
    inLanguage: 'vi',
    hasMenuSection: groups.map((g) => ({
      '@type': 'MenuSection',
      name: g.cat.name,
      hasMenuItem: g.items.map((m) => ({
        '@type': 'MenuItem',
        name: `${m.code} · ${m.name}`,
        description: m.shortDesc || undefined,
        offers: { '@type': 'Offer', price: m.price, priceCurrency: 'VND' },
      })),
    })),
  }

  return (
    <div className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div style={{ paddingTop: 24 }}>
        <h1 style={{ fontSize: 'clamp(2.2rem,7vw,3.4rem)' }}>Menu</h1>
        <p className="muted">
          {store ? (
            <>
              Đang xem tại <b>{stationLabel(store)} · {store.name}</b>. Đọc <b>mã món</b> (G1, C2…) khi gọi ở quầy cho nhanh.
            </>
          ) : (
            <>Đọc <b>mã món</b> (G1, C2…) khi gọi ở quầy cho nhanh.</>
          )}
        </p>
        {settings.orderingEnabled && (
          <Link href={store ? `/dat-truoc?tram=${store.slug}` : '/dat-truoc'} className="btn btn--ghost btn--sm">
            Đặt trước – lấy tại quầy
          </Link>
        )}
      </div>

      <nav className="tabs" aria-label="Nhóm món">
        {groups.map((g) => (
          <a key={g.cat.id} href={`#${g.cat.slug}`}>
            {g.cat.name}
          </a>
        ))}
      </nav>

      {groups.map((g) => (
        <section key={g.cat.id} id={g.cat.slug} className="menu-cat">
          <h2>{g.cat.name}</h2>
          <div className="grid">
            {g.items.map((m) => (
              <ItemCard key={m.id} item={m} storeId={store?.id} />
            ))}
          </div>
        </section>
      ))}
      <p className="menu-note">Món có thể tạm hết theo từng Trạm. Ảnh mang tính minh hoạ.</p>
    </div>
  )
}
