import type { Metadata } from 'next'

import { getPromotions } from '@/lib/data'

export const metadata: Metadata = { title: { absolute: 'Ưu đãi Trạm Gà Ròn' }, description: 'Combo trưa và ưu đãi tại quầy đang áp dụng.' }

export default async function PromosPage() {
  const promos = await getPromotions()
  return (
    <div className="wrap section">
      <h1 style={{ fontSize: 'clamp(2.2rem,7vw,3.4rem)' }}>Ưu đãi</h1>
      {promos.length === 0 && <p className="muted">Hiện chưa có ưu đãi. Ghé lại sau nhé!</p>}
      <div className="tickets">
        {promos.map((p) => (
          <article key={p.id} className="ticket" style={{ gridTemplateColumns: 'auto 1fr' }}>
            <span className="ticket__big">{p.highlight || '%'}</span>
            <span>
              <span className="ticket__title">{p.title}</span>
              {p.timeWindow && <span className="ticket__meta"><br />{p.timeWindow}</span>}
              {p.description && <span className="ticket__meta"><br />{p.description}</span>}
              {p.terms && <span className="ticket__meta" style={{ opacity: 0.75 }}><br />{p.terms}</span>}
              {p.inStoreOnly && (
                <>
                  <br />
                  <span className="ticket__badge">Đưa màn hình này tại quầy</span>
                </>
              )}
            </span>
          </article>
        ))}
      </div>
    </div>
  )
}
