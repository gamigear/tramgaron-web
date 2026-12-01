import type { MetadataRoute } from 'next'

import { SITE_URL } from '@/lib/data'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/dat-truoc', '/q/', '/bang-menu', '/quan-ly'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
