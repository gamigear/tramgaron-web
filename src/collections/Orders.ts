import type { CollectionConfig } from 'payload'

import { isOwner, ordersOfOwnStore, ownerOnly, ownerOnlyField } from '../access'

export const ORDER_STATUSES = [
  { label: 'Mới', value: 'new' },
  { label: 'Đã xác nhận', value: 'confirmed' },
  { label: 'Đã xong, chờ lấy', value: 'ready' },
  { label: 'Đã giao/lấy', value: 'done' },
  { label: 'Huỷ', value: 'cancelled' },
]

/**
 * Đơn đặt trước, lấy tại quầy.
 * Nhân viên (Trạm của mình) chỉ sửa được Trạng thái và Ghi chú nội bộ; các trường khác khoá ở mức trường.
 * Khách KHÔNG tạo đơn qua REST API (create chỉ cho chủ quán); web tạo đơn bằng server action
 * (src/app/(frontend)/dat-truoc/actions.ts) dùng local API, có kiểm tra công tắc nhận đơn.
 */
export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: { singular: 'Đơn đặt trước', plural: 'Đơn đặt trước' },
  admin: {
    useAsTitle: 'ref',
    group: 'Đơn hàng',
    defaultColumns: ['ref', 'store', 'customerName', 'pickupAt', 'total', 'status'],
  },
  defaultSort: '-createdAt',
  access: {
    create: ownerOnly,
    read: ordersOfOwnStore,
    update: ordersOfOwnStore,
    delete: ownerOnly,
  },
  fields: [
    { name: 'ref', label: 'Mã đơn', type: 'text', required: true, unique: true, admin: { readOnly: true }, access: { update: ownerOnlyField } },
    { name: 'store', label: 'Cửa hàng', type: 'relationship', relationTo: 'stores', required: true, access: { update: ownerOnlyField } },
    {
      name: 'status',
      label: 'Trạng thái',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: ORDER_STATUSES,
      admin: { position: 'sidebar' },
    },
    { name: 'customerName', label: 'Tên khách', type: 'text', required: true, access: { update: ownerOnlyField } },
    { name: 'phone', label: 'Điện thoại', type: 'text', required: true, access: { update: ownerOnlyField } },
    { name: 'pickupAt', label: 'Giờ lấy', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime' } }, access: { update: ownerOnlyField } },
    {
      name: 'items',
      label: 'Món',
      type: 'array',
      required: true,
      minRows: 1,
      access: { update: ownerOnlyField },
      fields: [
        { name: 'item', label: 'Món', type: 'relationship', relationTo: 'menu-items', required: true },
        { name: 'code', label: 'Mã', type: 'text' },
        { name: 'name', label: 'Tên (lúc đặt)', type: 'text' },
        { name: 'size', label: 'Cỡ', type: 'text' },
        { name: 'unitPrice', label: 'Đơn giá', type: 'number' },
        { name: 'qty', label: 'SL', type: 'number', required: true, min: 1, max: 50 },
      ],
    },
    { name: 'total', label: 'Tạm tính (đ)', type: 'number', admin: { readOnly: true }, access: { update: ownerOnlyField } },
    { name: 'note', label: 'Ghi chú của khách', type: 'textarea', access: { update: ownerOnlyField } },
    {
      name: 'payment',
      label: 'Thanh toán',
      type: 'select',
      defaultValue: 'at-counter',
      access: { update: ownerOnlyField },
      options: [
        { label: 'Trả tại quầy', value: 'at-counter' },
        { label: 'Chuyển khoản QR của quán', value: 'bank-qr' },
      ],
    },
    { name: 'staffNote', label: 'Ghi chú nội bộ', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'consentAt', label: 'Khách đồng ý lúc', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } }, access: { update: () => false } },
        { name: 'policyVersion', label: 'Phiên bản chính sách', type: 'text', admin: { readOnly: true }, access: { update: () => false } },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      // Nhân viên không được chuyển đơn sang cửa hàng khác.
      ({ req, data, originalDoc, operation }) => {
        const user = req.user as { role?: string } | null
        if (operation === 'update' && user && !isOwner(user as never) && originalDoc) {
          return { ...data, store: originalDoc.store }
        }
        return data
      },
    ],
  },
}
