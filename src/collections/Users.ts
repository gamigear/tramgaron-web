import type { CollectionConfig } from 'payload'

import { isOwner, ownerOnly, ownerOnlyField } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Tài khoản', plural: 'Tài khoản' },
  admin: { useAsTitle: 'email', group: 'Hệ thống', defaultColumns: ['email', 'name', 'role', 'store'] },
  auth: true,
  access: {
    create: ownerOnly,
    delete: ownerOnly,
    read: ({ req }) => (isOwner(req.user as never) ? true : { id: { equals: req.user?.id } }),
    update: ({ req }) => (isOwner(req.user as never) ? true : { id: { equals: req.user?.id } }),
  },
  fields: [
    { name: 'name', label: 'Tên', type: 'text' },
    {
      name: 'role',
      label: 'Vai trò',
      type: 'select',
      required: true,
      defaultValue: 'staff',
      options: [
        { label: 'Chủ quán', value: 'owner' },
        { label: 'Nhân viên quầy', value: 'staff' },
      ],
      access: { create: ownerOnlyField, update: ownerOnlyField },
      saveToJWT: true,
    },
    {
      name: 'store',
      label: 'Cửa hàng phụ trách',
      type: 'relationship',
      relationTo: 'stores',
      admin: { description: 'Nhân viên chỉ thấy đơn và bật/tắt "Tạm hết" của cửa hàng này.' },
      access: { create: ownerOnlyField, update: ownerOnlyField },
      saveToJWT: true,
    },
  ],
}
