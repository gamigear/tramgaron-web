import type { MetadataRoute } from 'next'

import { SITE_URL, getMenu, getStores } from '@/lib/data'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [menu, stores] = await Promise.all([getMenu(), getStores()])
  const now = new Date()
  const page = (path: string, priority = 0.6) => ({ url: `${SITE_URL}${path}`, lastModified: now, priority })
  return [
    page('/', 1),
    page('/menu', 0.9),
    page('/cua-hang', 0.9),
    page('/khuyen-mai', 0.7),
    page('/cau-chuyen', 0.5),
    page('/gioi-thieu', 0.3),
    ...['dat-hang', 'thanh-toan', 'nhan-hang', 'khieu-nai', 'bao-mat'].map((s) => page(`/chinh-sach/${s}`, 0.2)),
    ...stores.map((s) => page(`/cua-hang/${s.slug}`, 0.8)),
    ...menu.map((m) => page(`/menu/${m.slug}`, 0.6)),
  ]
}
