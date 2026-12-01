import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Trạm Gà Ròn',
    short_name: 'Trạm Gà Ròn',
    start_url: '/',
    display: 'standalone',
    theme_color: '#FC6C04',
    background_color: '#FEF4EB',
    icons: [
      { src: '/brand/app-icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/app-icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
