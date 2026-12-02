import Link from 'next/link'

import type { MenuItem, Promotion, Store } from '@/payload-types'
import { clean, directionsUrl, hoursText, imageOf, isSoldOutAt, openState, priceLabel, spicyLabel, stationLabel, telUrl, zaloUrl } from '@/lib/data'

export function ItemCard({ item, storeId, hot }: { item: MenuItem; storeId?: number | string | null; hot?: boolean }) {
  const img = imageOf(item, 'card')
  const out = isSoldOutAt(item, storeId)
  return (
    <Link href={`/menu/${item.slug}`} className={`card${out ? ' card--out' : ''}`}>
      <span className="code">{item.code}</span>
      {hot && item.bestSeller ? <span className="tag-hot">Bán chạy</span> : item.isNew ? <span className="tag-new">Mới</span> : null}
      {out && <span className="out-badge">Tạm hết tại Trạm này</span>}
      {img ? (
        <div className="card__img card__img--cut">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.url} alt={img.alt} loading="lazy" />
        </div>
      ) : (
        <div className="card__img card__img--ph" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/linh-vat.webp" alt="" loading="lazy" />
        </div>
      )}
      <div className="card__body">
        <span className="card__name">{item.name}</span>
        {item.shortDesc && <span className="card__desc">{item.shortDesc}</span>}
        {spicyLabel(item.spicy) && <span className="spicy">{spicyLabel(item.spicy)}</span>}
        <span className="card__price">{priceLabel(item)}</span>
      </div>
    </Link>
  )
}

export function Ticket({ promo }: { promo: Promotion }) {
  return (
    <Link href="/khuyen-mai" className="ticket">
      <span className="ticket__big">{promo.highlight || '%'}</span>
      <span>
        <span className="ticket__title">{promo.title}</span>
        <br />
        {promo.timeWindow && <span className="ticket__meta">{promo.timeWindow}</span>}
        {promo.inStoreOnly && (
          <>
            <br />
            <span className="ticket__badge">Dùng tại quầy</span>
          </>
        )}
      </span>
    </Link>
  )
}

export function StationCard({ store, compact }: { store: Store; compact?: boolean }) {
  const st = openState(store)
  return (
    <article className="station">
      <span className="station__no">{stationLabel(store)}</span>
      <Link href={`/cua-hang/${store.slug}`} className="station__name" style={{ textDecoration: 'none' }}>
        {store.name}
      </Link>
      <span className={`status${st.open ? ' status--open' : ''}`}>{st.label}</span>
      <span className="muted">
        {store.address}
        {store.district ? `, ${store.district}` : ''}
      </span>
      {!compact && clean(store.intro) && <span>{store.intro}</span>}
      {!compact && hoursText(store).map((h) => <span key={h} className="muted">{h}</span>)}
      <div className="btn-row">
        <a className="btn btn--red btn--sm" href={directionsUrl(store)} target="_blank" rel="noopener" data-track="directions">
          Chỉ đường
        </a>
        <a className="btn btn--sm" href={telUrl(store.phone)} data-track="call">
          Gọi
        </a>
        <a className="btn btn--ghost btn--sm" href={zaloUrl(store.zalo || store.phone)} target="_blank" rel="noopener" data-track="zalo">
          Nhắn Zalo
        </a>
        {!compact && store.grabUrl && (
          <a className="btn btn--ghost btn--sm" href={store.grabUrl} target="_blank" rel="noopener" data-track="grab">
            GrabFood
          </a>
        )}
        {!compact && store.shopeeUrl && (
          <a className="btn btn--ghost btn--sm" href={store.shopeeUrl} target="_blank" rel="noopener" data-track="shopee">
            ShopeeFood
          </a>
        )}
      </div>
    </article>
  )
}
