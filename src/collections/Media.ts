import type { CollectionConfig } from 'payload'

import { anyone, ownerOnly } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Ảnh', plural: 'Thư viện ảnh' },
  admin: { group: 'Hệ thống' },
  access: { read: anyone, create: ownerOnly, update: ownerOnly, delete: ownerOnly },
  fields: [{ name: 'alt', label: 'Mô tả ảnh (cho Google và người khiếm thị)', type: 'text', required: true }],
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], // không nhận SVG (có thể chứa mã)
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      { name: 'thumb', width: 480, formatOptions: { format: 'webp', options: { quality: 78 } } },
      { name: 'card', width: 900, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'hero', width: 1600, formatOptions: { format: 'webp', options: { quality: 80 } } },
    ],
  },
}
