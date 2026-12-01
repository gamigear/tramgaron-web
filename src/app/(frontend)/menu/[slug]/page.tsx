import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { categoryOf, clean, getItem, getMenu, getSettings, imageOf, spicyLabel, vnd } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const menu = await getMenu()
  return menu.map((m) => ({ slug: m.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getItem((await params).slug)
  if (!item) return {}
  const img = imageOf(item, 'hero')
  return {
    title: `${item.name} (${item.code})`,
    description: item.shortDesc || item.description?.slice(0, 150) || undefined,
    openGraph: img ? { images: [img.url] } : undefined,
  }
}

export default async function ItemPage({ params }: Props) {
  const [item, settings] = await Promise.all([getItem((await params).slug), getSettings()])
  if (!item || !item.active) notFound()
  const img = imageOf(item, 'hero')
  const cat = categoryOf(item)
  const sizes = item.sizes || []

  return (
    <div className="wrap">
      <div className="crumbs">
        <Link href="/menu">Menu</Link>
        {cat && (
          <>
            {' / '}
            <Link href={`/menu#${cat.slug}`}>{cat.name}</Link>
          </>
        )}
      </div>
      <div className="detail">
        {img ? (
          <div className="detail__img" style={{ backgroundImage: `url(${img.url})` }} role="img" aria-label={img.alt} />
        ) : (
          <div className="detail__img card__img--ph">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/linh-vat.webp" alt="" style={{ width: '60%' }} />
          </div>
        )}
        <div>
          <span className="code" style={{ position: 'static', display: 'inline-block', marginBottom: 10 }}>
            Mã {item.code}
          </span>
          <h1 style={{ fontSize: 'clamp(2rem,6vw,3.2rem)' }}>{item.name}</h1>
          {item.shortDesc && <p style={{ fontSize: '1.1rem' }}>{item.shortDesc}</p>}
          {sizes.length > 1 ? (
            <ul className="sizes">
              {sizes.map((s) => (
                <li key={s.id || s.label}>
                  {s.label} <b>{vnd(s.price)}</b>
                </li>
              ))}
            </ul>
          ) : (
            <p className="card__price" style={{ fontSize: '2.2rem' }}>{vnd(item.price)}</p>
          )}
          {item.includes && (
            <>
              <h3>Combo gồm</h3>
              <ul>
                {item.includes.split('\n').filter(Boolean).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </>
          )}
          {spicyLabel(item.spicy) && <p className="spicy" style={{ fontSize: '1rem' }}>{spicyLabel(item.spicy)}</p>}
          {item.spicyOption && <p className="muted">Báo mức cay khi gọi: không cay · cay vừa · cay xé.</p>}
          {clean(item.timeWindow) && <p className="muted">Chỉ bán trong khung giờ {item.timeWindow}.</p>}
          {clean(item.allergens) && <p className="muted"><b>Dị ứng:</b> {item.allergens}</p>}
          {item.description && <p style={{ whiteSpace: 'pre-line' }}>{item.description}</p>}
          <div className="notice" style={{ margin: '16px 0' }}>
            Ở quầy chỉ cần nói <b>“{item.code}”</b>.
          </div>
          <div className="btn-row">
            <Link href="/cua-hang" className="btn btn--red">
              Ghé Trạm gần bạn
            </Link>
            {settings.orderingEnabled && (
              <Link href={`/dat-truoc?mon=${item.slug}`} className="btn btn--ghost">
                Đặt trước – lấy tại quầy
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
