import type { CollectionConfig } from 'payload'

import { revalidateHooks } from '../revalidate'

import { anyone, isOwner, loggedIn, ownerOnly, ownerOnlyField } from '../access'

export const MenuItems: CollectionConfig = {
  slug: 'menu-items',
  labels: { singular: 'Món', plural: 'Món & combo' },
  admin: {
    useAsTitle: 'name',
    group: 'Menu',
    defaultColumns: ['code', 'name', 'category', 'price', 'bestSeller', 'active'],
    listSearchableFields: ['name', 'code'],
  },
  defaultSort: 'sort',
  access: {
    read: anyone,
    create: ownerOnly,
    delete: ownerOnly,
    // Nhân viên được sửa, nhưng mọi trường trừ "Tạm hết" đều khoá ở mức trường.
    update: loggedIn,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'code', label: 'Mã gọi nhanh', type: 'text', required: true, unique: true, admin: { width: '20%' }, access: { update: ownerOnlyField } },
        { name: 'name', label: 'Tên món', type: 'text', required: true, admin: { width: '50%' }, access: { update: ownerOnlyField } },
        { name: 'price', label: 'Giá (đ)', type: 'number', required: true, min: 0, admin: { width: '30%' }, access: { update: ownerOnlyField } },
      ],
    },
    { name: 'slug', label: 'Đường dẫn', type: 'text', required: true, unique: true, index: true, access: { update: ownerOnlyField } },
    { name: 'category', label: 'Nhóm món', type: 'relationship', relationTo: 'categories', required: true, access: { update: ownerOnlyField } },
    { name: 'shortDesc', label: 'Mô tả ngắn (trên thẻ món)', type: 'text', maxLength: 90, access: { update: ownerOnlyField } },
    { name: 'description', label: 'Mô tả chi tiết', type: 'textarea', access: { update: ownerOnlyField } },
    { name: 'includes', label: 'Combo gồm (mỗi dòng một món)', type: 'textarea', access: { update: ownerOnlyField } },
    { name: 'image', label: 'Ảnh món', type: 'upload', relationTo: 'media', access: { update: ownerOnlyField } },
    {
      name: 'sizes',
      label: 'Giá theo cỡ / số miếng (bỏ trống nếu chỉ một giá)',
      type: 'array',
      access: { update: ownerOnlyField },
      fields: [
        { name: 'label', label: 'Cỡ', type: 'text', required: true },
        { name: 'price', label: 'Giá (đ)', type: 'number', required: true, min: 0 },
      ],
    },
    {
      name: 'spicy',
      label: 'Độ cay',
      type: 'select',
      defaultValue: '0',
      options: [
        { label: 'Không cay', value: '0' },
        { label: 'Cay nhẹ 🌶️', value: '1' },
        { label: 'Cay 🌶️🌶️', value: '2' },
      ],
      access: { update: ownerOnlyField },
    },
    { name: 'spicyOption', label: 'Khách chọn được mức cay', type: 'checkbox', defaultValue: false, access: { update: ownerOnlyField } },
    { name: 'allergens', label: 'Chất gây dị ứng (bếp xác nhận)', type: 'text', access: { update: ownerOnlyField } },
    { name: 'timeWindow', label: 'Chỉ bán trong khung giờ (vd 11:00–13:00)', type: 'text', access: { update: ownerOnlyField } },
    { name: 'isNew', label: 'Món mới', type: 'checkbox', defaultValue: false, access: { update: ownerOnlyField } },
    { name: 'bestSeller', label: 'Bán chạy (hiện ở trang chủ)', type: 'checkbox', defaultValue: false, access: { update: ownerOnlyField } },
    { name: 'active', label: 'Đang bán', type: 'checkbox', defaultValue: true, access: { update: ownerOnlyField } },
    { name: 'sort', label: 'Thứ tự', type: 'number', defaultValue: 0, access: { update: ownerOnlyField } },
    {
      name: 'soldOutAt',
      label: 'Tạm hết tại',
      type: 'relationship',
      relationTo: 'stores',
      hasMany: true,
      admin: { position: 'sidebar', description: 'Chọn cửa hàng đang hết món này. Nhân viên chỉ nên bật/tắt cửa hàng của mình.' },
    },
  ],
  hooks: {
    ...revalidateHooks,
    beforeChange: [
      // Nhân viên chỉ được thêm/bớt cửa hàng của chính mình trong "Tạm hết tại".
      async ({ req, data, originalDoc }) => {
        const user = req.user as { role?: string; store?: unknown } | null
        if (!user || isOwner(user as never) || !originalDoc) return data
        const own = typeof user.store === 'object' && user.store ? (user.store as { id: unknown }).id : user.store
        const ids = (v: unknown) => ((v as unknown[]) || []).map((x) => (typeof x === 'object' && x ? (x as { id: unknown }).id : x))
        const before = ids(originalDoc.soldOutAt).filter((id) => id !== own)
        const wantsOwn = ids(data.soldOutAt).includes(own)
        return { ...data, soldOutAt: wantsOwn && own != null ? [...before, own] : before }
      },
    ],
  },
}
