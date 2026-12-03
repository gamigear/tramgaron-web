import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
  ...(process.env.NODE_ENV === 'production' ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
]

// Khi NEXT_PUBLIC_SITE_URL là tên miền riêng (vd https://tramgaron.com): chuyển 301 từ bản vercel.app và www về tên miền chính.
// Chỉ bắt đúng host production, không đụng link xem thử (preview) của Vercel.
const siteHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL || '').host
  } catch {
    return ''
  }
})()
const customDomain = siteHost && !siteHost.endsWith('.vercel.app') && !siteHost.startsWith('127.') && !siteHost.startsWith('localhost')
const redirectHosts = customDomain ? ['tramgaron-web.vercel.app', `www.${siteHost.replace(/^www\./, '')}`].filter((h) => h !== siteHost) : []

const nextConfig: NextConfig = {
  // Dockerfile chạy server.js của bản build standalone
  output: 'standalone',
  poweredByHeader: false,
  async redirects() {
    return redirectHosts.map((h) => ({
      source: '/:path*',
      has: [{ type: 'host' as const, value: h }],
      destination: `https://${siteHost}/:path*`,
      statusCode: 301 as const,
    }))
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
