import type { CollectionConfig } from 'payload'

import { revalidateHooks } from '../revalidate'

import { anyone, ownerOnly } from '../access'

export const Promotions: CollectionConfig = {
  slug: 'promotions',
  labels: { singular: 'Ưu đãi', plural: 'Ưu đãi' },
  admin: { useAsTitle: 'title', group: 'Menu', defaultColumns: ['title', 'timeWindow', 'inStoreOnly', 'active'] },
  defaultSort: 'sort',
  access: { read: anyone, create: ownerOnly, update: ownerOnly, delete: ownerOnly },
  fields: [
    { name: 'title', label: 'Tiêu đề', type: 'text', required: true },
    { name: 'highlight', label: 'Chữ nổi bật (vd "45K")', type: 'text' },
    { name: 'timeWindow', label: 'Khung giờ (vd "11h–13h, T2–T6")', type: 'text' },
    { name: 'description', label: 'Mô tả', type: 'textarea' },
    { name: 'terms', label: 'Điều kiện', type: 'textarea' },
    { name: 'inStoreOnly', label: 'Chỉ áp dụng tại quầy ("Đưa màn hình này")', type: 'checkbox', defaultValue: true },
    { name: 'stores', label: 'Áp dụng tại (bỏ trống = tất cả)', type: 'relationship', relationTo: 'stores', hasMany: true },
    {
      type: 'row',
      fields: [
        { name: 'validFrom', label: 'Từ ngày', type: 'date' },
        { name: 'validTo', label: 'Đến ngày', type: 'date' },
      ],
    },
    { name: 'active', label: 'Đang chạy', type: 'checkbox', defaultValue: true },
    { name: 'sort', label: 'Thứ tự', type: 'number', defaultValue: 0 },
  ],
  hooks: revalidateHooks,
}
