import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { BRAND, SITE_URL, getStore, getStores, hoursText, stationLabel } from '@/lib/data'
import { StationCard } from '../../components/Cards'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getStores()).map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getStore((await params).slug)
  if (!s) return {}
  return {
    title: { absolute: `${stationLabel(s)} ${s.name} – Gà rán, cơm gà` },
    description: `${stationLabel(s)} tại ${s.address}${s.district ? ', ' + s.district : ''}. Gà rán giòn, cơm gà nóng, gọi ${s.phone}.`,
  }
}

export default async function StorePage({ params }: Props) {
  const s = await getStore((await params).slug)
  if (!s) notFound()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${SITE_URL}/cua-hang/${s.slug}#restaurant`,
    name: `${BRAND} – ${s.name}`,
    telephone: s.phone,
    menu: `${SITE_URL}/menu?tram=${s.slug}`,
    servesCuisine: ['Gà rán', 'Cơm gà'],
    address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: s.district, addressRegion: s.city, addressCountry: 'VN' },
    ...(s.lat != null && s.lng != null ? { geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng } } : {}),
    openingHours: hoursText(s),
  }
  const mapSrc =
    s.lat != null && s.lng != null
      ? `https://maps.google.com/maps?q=${s.lat},${s.lng}&z=16&output=embed`
      : `https://maps.google.com/maps?q=${encodeURIComponent(`${s.address} ${s.district || ''} ${s.city || ''}`)}&z=16&output=embed`

  return (
    <div className="wrap section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <StationCard store={s} />
      <iframe
        title={`Bản đồ ${s.name}`}
        src={mapSrc}
        loading="lazy"
        style={{ width: '100%', height: 320, border: 0, borderRadius: 16, marginTop: 16 }}
        referrerPolicy="no-referrer-when-downgrade"
      />
      <p style={{ marginTop: 16 }}>
        <Link href={`/menu?tram=${s.slug}`} className="btn btn--yellow">
          Xem menu tại {stationLabel(s)}
        </Link>
      </p>
    </div>
  )
}
