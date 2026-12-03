import type { MetadataRoute } from 'next'

import { SITE_URL, getSettings } from '@/lib/data'

export const revalidate = 60

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSettings()
  // Đang dữ liệu mẫu: chặn toàn bộ, tắt chế độ mẫu trong /admin thì tự mở lại
  if (settings.sampleMode) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/dat-truoc', '/q/', '/bang-menu', '/quan-ly'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
