import type { CollectionConfig } from 'payload'

import { revalidateHooks } from '../revalidate'

import { anyone, ownerOnly } from '../access'

const DAYS = [
  { label: 'Thứ 2', value: '1' },
  { label: 'Thứ 3', value: '2' },
  { label: 'Thứ 4', value: '3' },
  { label: 'Thứ 5', value: '4' },
  { label: 'Thứ 6', value: '5' },
  { label: 'Thứ 7', value: '6' },
  { label: 'Chủ nhật', value: '0' },
]

export const Stores: CollectionConfig = {
  slug: 'stores',
  labels: { singular: 'Cửa hàng / quầy', plural: 'Cửa hàng / quầy' },
  admin: { useAsTitle: 'name', group: 'Cửa hàng', defaultColumns: ['number', 'name', 'type', 'phone', 'qrScans'] },
  defaultSort: 'number',
  access: { read: anyone, create: ownerOnly, update: ownerOnly, delete: ownerOnly },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'number', label: 'Số trạm', type: 'number', required: true, admin: { width: '20%', description: 'Hiện thành "Trạm 01"' } },
        { name: 'name', label: 'Tên', type: 'text', required: true, admin: { width: '50%' } },
        {
          name: 'type',
          label: 'Loại',
          type: 'select',
          defaultValue: 'store',
          options: [
            { label: 'Cửa hàng', value: 'store' },
            { label: 'Quầy bán nhanh', value: 'kiosk' },
          ],
          admin: { width: '30%' },
        },
      ],
    },
    { name: 'slug', label: 'Đường dẫn (cũng là mã QR: /q/<slug>)', type: 'text', required: true, unique: true, index: true },
    { name: 'address', label: 'Địa chỉ', type: 'text', required: true },
    { name: 'intro', label: 'Câu giới thiệu (mốc dễ nhận biết)', type: 'textarea' },
    { name: 'district', label: 'Quận/huyện', type: 'text' },
    { name: 'city', label: 'Tỉnh/thành', type: 'text', defaultValue: 'TP. Hồ Chí Minh' },
    {
      type: 'row',
      fields: [
        { name: 'phone', label: 'Điện thoại', type: 'text', required: true },
        { name: 'zalo', label: 'Số Zalo (nếu khác)', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'lat', label: 'Vĩ độ', type: 'number' },
        { name: 'lng', label: 'Kinh độ', type: 'number' },
      ],
    },
    { name: 'mapsUrl', label: 'Link Google Maps (hồ sơ cửa hàng)', type: 'text' },
    { name: 'grabUrl', label: 'Link GrabFood', type: 'text' },
    { name: 'shopeeUrl', label: 'Link ShopeeFood', type: 'text' },
    {
      name: 'hours',
      label: 'Giờ mở cửa',
      type: 'array',
      // Nhận đặt trước thì bắt buộc có giờ mở cửa, nếu không web sẽ nhận đơn mọi giờ
      validate: (value: unknown, { data }: { data: Partial<{ acceptsPreorder: boolean }> }) =>
        data?.acceptsPreorder && !(Array.isArray(value) && value.length)
          ? 'Trạm nhận đặt trước phải có ít nhất một khung giờ mở cửa.'
          : true,
      admin: { description: 'Mỗi dòng một khung giờ. Ngày nào không có dòng là ngày nghỉ.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'days', label: 'Ngày', type: 'select', hasMany: true, required: true, options: DAYS, admin: { width: '50%' } },
            { name: 'open', label: 'Mở', type: 'text', required: true, defaultValue: '10:00', admin: { width: '25%' } },
            { name: 'close', label: 'Đóng', type: 'text', required: true, defaultValue: '21:00', admin: { width: '25%' } },
          ],
        },
      ],
    },
    { name: 'acceptsPreorder', label: 'Nhận đặt trước tại cửa hàng này', type: 'checkbox', defaultValue: true },
  ],
  hooks: {
    ...revalidateHooks,
  },
}
