import QRCode from 'qrcode'

import { SITE_URL, getStore } from '@/lib/data'

/** Ảnh QR (SVG, in được mọi cỡ) cho standee/bàn/túi: /qr/<slug-trạm> */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const store = await getStore((await params).slug)
  if (!store) return new Response('Không có Trạm này', { status: 404 })
  const svg = await QRCode.toString(`${SITE_URL}/q/${store.slug}`, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 2,
    color: { dark: '#1E1B18', light: '#FFFFFF' },
  })
  return new Response(svg, {
    headers: {
      'content-type': 'image/svg+xml',
      'content-disposition': `inline; filename="qr-tram-${String(store.number).padStart(2, '0')}.svg"`,
    },
  })
}
