import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { inSlot } from './hours'
import type { Category, Media, MenuItem, Promotion, SiteSetting, Store } from '../payload-types'

export const payload = cache(() => getPayload({ config }))

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3100').replace(/\/$/, '')
export const BRAND = 'Trạm Gà Ròn'
export const SLOGAN = 'Ghé Trạm – Nạp liền'

export const getSettings = cache(async (): Promise<SiteSetting> => {
  const p = await payload()
  return p.findGlobal({ slug: 'site-settings', depth: 0 })
})

export const getCategories = cache(async (): Promise<Category[]> => {
  const p = await payload()
  const r = await p.find({ collection: 'categories', sort: 'sort', limit: 50, depth: 0 })
  return r.docs
})

export const getMenu = cache(async (): Promise<MenuItem[]> => {
  const p = await payload()
  const r = await p.find({
    collection: 'menu-items',
    where: { active: { equals: true } },
    sort: 'sort',
    limit: 300,
    depth: 1,
  })
  return r.docs
})

export const getItem = cache(async (slug: string): Promise<MenuItem | null> => {
  const p = await payload()
  const r = await p.find({ collection: 'menu-items', where: { slug: { equals: slug } }, limit: 1, depth: 1 })
  return r.docs[0] ?? null
})

export const getStores = cache(async (): Promise<Store[]> => {
  const p = await payload()
  const r = await p.find({ collection: 'stores', sort: 'number', limit: 100, depth: 0 })
  return r.docs
})

export const getStore = cache(async (slug: string): Promise<Store | null> => {
  const p = await payload()
  const r = await p.find({ collection: 'stores', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  return r.docs[0] ?? null
})

export const getPromotions = cache(async (): Promise<Promotion[]> => {
  const p = await payload()
  const now = new Date().toISOString()
  const r = await p.find({
    collection: 'promotions',
    where: {
      and: [
        { active: { equals: true } },
        { or: [{ validTo: { exists: false } }, { validTo: { greater_than_equal: now } }] },
      ],
    },
    sort: 'sort',
    limit: 20,
    depth: 0,
  })
  return r.docs
})

// ---------- tiện ích hiển thị ----------

export const vnd = (n?: number | null) => (n == null ? '' : n.toLocaleString('vi-VN') + 'đ')
export const shortK = (n?: number | null) => (n == null ? '' : n % 1000 === 0 ? `${n / 1000}K` : vnd(n))

export const stationLabel = (s: Pick<Store, 'number'>) => `Trạm ${String(s.number).padStart(2, '0')}`

export const idOf = (v: unknown): number | string | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id: number | string }).id ?? null) : (v as number | string)

export const isSoldOutAt = (item: MenuItem, storeId?: number | string | null) => {
  const ids = (item.soldOutAt || []).map(idOf)
  if (storeId != null) return ids.includes(storeId)
  return false
}

export const categoryOf = (item: MenuItem): Category | null =>
  item.category && typeof item.category === 'object' ? item.category : null

// Ảnh minh hoạ tạm (AI vẽ, đã tách nền) theo mã món, dùng khi món chưa có ảnh trong trang quản trị
const STATIC_IMG: Record<string, string> = { G1: '/mon/g1.webp', G2: '/mon/g2.webp', G3: '/mon/g3.webp', R1: '/mon/r1.webp', R2: '/mon/r2.webp', C1: '/mon/c1.webp' }

export const imageOf = (item: { image?: number | Media | null; code?: string; name?: string }, size: 'thumb' | 'card' | 'hero' = 'card') => {
  const m = item.image
  if ((!m || typeof m !== 'object') && item.code && STATIC_IMG[item.code])
    return { url: STATIC_IMG[item.code], alt: `${item.name || item.code} (ảnh minh hoạ)`, cutout: true }
  if (!m || typeof m !== 'object') return null
  const url = m.sizes?.[size]?.url || m.url
  return url ? { url, alt: m.alt || '' } : null
}

export const priceLabel = (item: MenuItem) => {
  const sizes = item.sizes || []
  if (sizes.length > 1) {
    const min = Math.min(...sizes.map((s) => s.price))
    return `từ ${shortK(min)}`
  }
  return shortK(item.price)
}

// ---------- giờ mở cửa (giờ Việt Nam) ----------

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

const nowInVN = () => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date())
  const get = (t: string) => parts.find((p) => p.type === t)?.value || ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day: String(day), minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

export type OpenState = { open: boolean; label: string }

export const openState = (store: Store): OpenState => {
  const { day, minutes } = nowInVN()
  const today = (store.hours || []).filter((h) => (h.days || []).includes(day as never))
  for (const h of today) {
    if (inSlot(minutes, h.open, h.close)) return { open: true, label: `Đang mở · đến ${h.close}` }
  }
  const later = today.filter((h) => toMin(h.open) > minutes).sort((a, b) => toMin(a.open) - toMin(b.open))[0]
  if (later) return { open: false, label: `Đang nghỉ · mở lại lúc ${later.open}` }
  return { open: false, label: 'Đang nghỉ · hôm nay đã đóng cửa' }
}

const DAY_NAMES: Record<string, string> = { '1': 'T2', '2': 'T3', '3': 'T4', '4': 'T5', '5': 'T6', '6': 'T7', '0': 'CN' }

export const hoursText = (store: Store) =>
  (store.hours || []).map((h) => `${(h.days || []).map((d) => DAY_NAMES[d]).join(', ')}: ${h.open}–${h.close}`)

export const directionsUrl = (s: Store) =>
  s.mapsUrl ||
  (s.lat != null && s.lng != null
    ? `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.address} ${s.district || ''} ${s.city || ''}`)}`)

export const telUrl = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
export const zaloUrl = (phone: string) => `https://zalo.me/${phone.replace(/[^\d]/g, '')}`

export const spicyLabel = (lvl?: string | null) => (lvl === '2' ? '🌶️🌶️ Cay' : lvl === '1' ? '🌶️ Cay nhẹ' : '')

/** Ẩn mọi chỗ còn ngoặc vuông "[...]" (thông tin thật chưa có) để không lọt ra web. */
export const clean = (s?: string | null) => (s && !/\[[^\]]*\]/.test(s) ? s : '')
