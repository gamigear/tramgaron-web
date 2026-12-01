import type { Metadata } from 'next'

import { getStores } from '@/lib/data'
import { StationCard } from '../components/Cards'

export const metadata: Metadata = {
  title: { absolute: 'Hệ thống Trạm – Trạm Gà Ròn gần bạn' },
  description: 'Địa chỉ, giờ mở cửa, chỉ đường tới các Trạm Gà Ròn.',
}

export default async function StoresPage() {
  const stores = await getStores()
  return (
    <div className="wrap section">
      <h1 style={{ fontSize: 'clamp(2.2rem,7vw,3.4rem)' }}>Các Trạm</h1>
      <p className="muted">Bấm “Chỉ đường” để mở Google Maps. Giờ mở cửa tính theo giờ Việt Nam.</p>
      <div className="stations">
        {stores.map((s) => (
          <StationCard key={s.id} store={s} />
        ))}
      </div>
    </div>
  )
}
