import { NextResponse } from 'next/server'

import { SITE_URL, getStore, payload } from '@/lib/data'

/**
 * QR in một lần dùng mãi: /q/<slug-trạm> → đếm lượt quét → chuyển sang menu của Trạm.
 * Đổi trang đích sau này chỉ cần sửa file này, không phải in lại QR.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const store = await getStore(slug)
  if (!store) return NextResponse.redirect(`${SITE_URL}/menu`, 302)
  const p = await payload()
  await p
    .create({ collection: 'qr-scans', data: { store: store.id }, overrideAccess: true, depth: 0 })
    .catch(() => null)
  return NextResponse.redirect(`${SITE_URL}/menu?tram=${encodeURIComponent(store.slug)}&utm_source=qr&utm_medium=offline&utm_campaign=${encodeURIComponent(store.slug)}`, 302)
}

export const dynamic = 'force-dynamic'
