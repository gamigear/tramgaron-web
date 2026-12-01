import type { Metadata } from 'next'
import Link from 'next/link'

import { categoryOf, clean, getMenu, getSettings, getStores, stationLabel } from '@/lib/data'
import { OrderForm } from './OrderForm'

export const metadata: Metadata = { title: 'Đặt trước – lấy tại quầy', robots: { index: false } }
export const dynamic = 'force-dynamic'

export default async function PreorderPage({ searchParams }: { searchParams: Promise<{ tram?: string; mon?: string }> }) {
  const { tram, mon } = await searchParams
  const [settings, menu, stores] = await Promise.all([getSettings(), getMenu(), getStores()])

  if (!settings.orderingEnabled) {
    return (
      <div className="wrap section prose">
        <h1 style={{ fontSize: 'clamp(2rem,6vw,3rem)' }}>Đặt trước</h1>
        <p className="notice">
          Tính năng đặt trước sắp ra mắt. Bạn có thể {clean(settings.hotline) ? <>gọi <a href={`tel:${settings.hotline}`}>{settings.hotline}</a> hoặc </> : null}ghé Trạm gần nhất.
        </p>
        <p><Link href="/cua-hang" className="btn btn--red">Tìm Trạm gần bạn</Link></p>
      </div>
    )
  }

  const open = stores.filter((s) => s.acceptsPreorder)
  const items = menu.map((m) => ({
    id: m.id,
    code: m.code,
    name: m.name,
    price: m.price,
    cat: categoryOf(m)?.name || '',
    sizes: (m.sizes || []).map((s) => ({ label: s.label, price: s.price })),
  }))
  return (
    <div className="wrap section" style={{ maxWidth: 680 }}>
      <h1 style={{ fontSize: 'clamp(2rem,6vw,3rem)' }}>Đặt trước – tới là có</h1>
      <p className="muted">Chọn món, chọn giờ, ghé Trạm lấy liền, không phải chờ.</p>
      <OrderForm
        items={items}
        stores={open.map((s) => ({ id: s.id, slug: s.slug, label: `${stationLabel(s)} · ${s.name}` }))}
        defaultStore={open.find((s) => s.slug === tram)?.id}
        preselect={menu.find((m) => m.slug === mon)?.id}
        turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
      />
    </div>
  )
}
