import type { CollectionConfig } from 'payload'

import { ownerOnly } from '../access'

/**
 * Mỗi lượt quét QR là một dòng (không lưu IP hay thông tin khách).
 * Tách khỏi collection Trạm để: không làm mới cache cả web mỗi lần quét, và không mất lượt khi nhiều người quét cùng lúc.
 */
export const QrScans: CollectionConfig = {
  slug: 'qr-scans',
  labels: { singular: 'Lượt quét QR', plural: 'Lượt quét QR' },
  admin: { group: 'Cửa hàng', defaultColumns: ['store', 'createdAt'], description: 'Lọc theo Trạm và ngày để xem số lượt quét.' },
  defaultSort: '-createdAt',
  access: { read: ownerOnly, create: ownerOnly, update: () => false, delete: ownerOnly },
  fields: [{ name: 'store', label: 'Trạm', type: 'relationship', relationTo: 'stores', required: true, index: true }],
}
