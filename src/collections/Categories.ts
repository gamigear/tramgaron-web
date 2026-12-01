import type { CollectionConfig } from 'payload'

import { revalidateHooks } from '../revalidate'

import { anyone, ownerOnly } from '../access'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Nhóm món', plural: 'Nhóm món' },
  admin: { useAsTitle: 'name', group: 'Menu', defaultColumns: ['name', 'codePrefix', 'sort'] },
  defaultSort: 'sort',
  access: { read: anyone, create: ownerOnly, update: ownerOnly, delete: ownerOnly },
  fields: [
    { name: 'name', label: 'Tên nhóm', type: 'text', required: true },
    { name: 'slug', label: 'Đường dẫn', type: 'text', required: true, unique: true, index: true },
    { name: 'codePrefix', label: 'Chữ đầu mã món (G, C, K…)', type: 'text', maxLength: 2 },
    { name: 'sort', label: 'Thứ tự', type: 'number', defaultValue: 0 },
  ],
  hooks: revalidateHooks,
}
