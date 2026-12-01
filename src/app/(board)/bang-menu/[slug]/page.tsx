import { notFound } from 'next/navigation'

import { categoryOf, getCategories, getMenu, getPromotions, getStore, isSoldOutAt, shortK, stationLabel } from '@/lib/data'
import { AutoRefresh } from './AutoRefresh'

export const dynamic = 'force-dynamic'

/** Mở trên TV ở quầy: /bang-menu/<slug-trạm>. Bản in: thêm ?in=1 */
export default async function BoardPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ in?: string }>
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams])
  const [store, cats, menu, promos] = await Promise.all([getStore(slug), getCategories(), getMenu(), getPromotions()])
  if (!store) notFound()
  const print = sp.in === '1'
  const groups = cats.map((c) => ({ cat: c, items: menu.filter((m) => categoryOf(m)?.id === c.id) })).filter((g) => g.items.length)
  const promo = promos.find((p) => !p.stores?.length || p.stores.some((s) => (typeof s === 'object' ? s.id : s) === store.id))

  return (
    <div className={`board${print ? ' board--print' : ''}${Math.max(...groups.map((g) => g.items.length)) > 4 ? ' board--dense' : ''}`} style={{ ['--cols' as string]: Math.min(groups.length, 4) }}>
      {print ? <style>{'body{background:#fff;color:#401102;overflow:visible}'}</style> : <AutoRefresh seconds={30} />}
      <header className="board__head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-ngang-nen-toi.webp" alt="Trạm Gà Ròn" style={{ height: '8vh', width: 'auto' }} />
        <span className="board__station">
          {stationLabel(store)} · {store.name}
        </span>
      </header>
      <div className="board__cols">
        {groups.map((g) => (
          <section key={g.cat.id} className="board__col">
            <h2>{g.cat.name}</h2>
            {g.items.map((m) => (
              <div key={m.id} className={`row${isSoldOutAt(m, store.id) ? ' row--out' : ''}`}>
                <span className="row__code">{m.code}</span>
                <span className="row__name">
                  {m.name}
                  {m.shortDesc && <small>{m.shortDesc}</small>}
                </span>
                <span className="row__price">{shortK(m.price)}</span>
              </div>
            ))}
          </section>
        ))}
      </div>
      <footer className="board__foot">
        <span>Gọi món bằng MÃ cho nhanh · Ghé Trạm – Nạp liền</span>
        {promo && (
          <span className="board__promo">
            {promo.title} {promo.highlight ? `· ${promo.highlight}` : ''} {promo.timeWindow ? `· ${promo.timeWindow}` : ''}
          </span>
        )}
      </footer>
    </div>
  )
}
