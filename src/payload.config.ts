import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vi } from '@payloadcms/translations/languages/vi'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { MenuItems } from './collections/MenuItems'
import { Orders } from './collections/Orders'
import { QrScans } from './collections/QrScans'
import { Promotions } from './collections/Promotions'
import { Stores } from './collections/Stores'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Production: thiếu biến quan trọng thì dừng ngay, không chạy với giá trị mặc định
// (SQLite trong container sẽ mất dữ liệu khi triển khai lại; secret rỗng làm phiên đăng nhập không an toàn).
const IS_PROD = process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build'
if (IS_PROD) {
  const missing = ['DATABASE_URL', 'PAYLOAD_SECRET', 'NEXT_PUBLIC_SITE_URL'].filter((k) => !process.env[k])
  if (missing.length) throw new Error(`Thiếu biến môi trường bắt buộc: ${missing.join(', ')}`)
  if ((process.env.PAYLOAD_SECRET || '').length < 32) throw new Error('PAYLOAD_SECRET phải dài ít nhất 32 ký tự')
  if (process.env.REQUIRE_POSTGRES === '1' && !process.env.DATABASE_URL!.startsWith('postgres'))
    throw new Error('Production phải dùng Postgres (DATABASE_URL=postgres://...)')
}

// Máy dev dùng SQLite cho nhẹ. Production (VPS tại Việt Nam) đặt DATABASE_URL=postgres://...
const dbUrl = process.env.DATABASE_URL || 'file:./tram-ga-ran.db'
const db = dbUrl.startsWith('postgres')
  ? postgresAdapter({ pool: { connectionString: dbUrl } })
  : sqliteAdapter({ client: { url: dbUrl } })

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Quản trị Trạm Gà Ròn' },
  },
  collections: [MenuItems, Categories, Stores, Promotions, Orders, QrScans, Media, Users],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db,
  sharp,
  graphQL: { disablePlaygroundInProduction: true },
  i18n: { supportedLanguages: { vi }, fallbackLanguage: 'vi' },
})
