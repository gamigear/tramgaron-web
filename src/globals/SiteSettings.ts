import type { GlobalConfig } from 'payload'

import { ownerOnly } from '../access'
import { revalidateSite } from '../revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Cài đặt chung',
  admin: { group: 'Hệ thống' },
  access: { read: () => true, update: ownerOnly },
  fields: [
    {
      name: 'orderingEnabled',
      label: 'Bật nhận đặt trước trên web',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Chỉ bật SAU KHI đã được xác nhận thông báo website TMĐT (NĐ 248/2026) và đã hỏi luật sư về dữ liệu cá nhân. Tắt thì nút đặt trước tự ẩn.',
      },
    },
    {
      name: 'sampleMode',
      label: 'Đang dùng dữ liệu mẫu',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Bật: hiện dải "Giá và thông tin đang là mẫu" trên đầu web. Tắt khi đã nhập menu, giá, Trạm thật.' },
    },
    { name: 'slogan', label: 'Khẩu hiệu', type: 'text', defaultValue: 'Ghé Trạm – Nạp liền' },
    { name: 'footerLine', label: 'Câu dưới logo ở chân trang', type: 'text', defaultValue: 'Điểm dừng nhanh cho bữa ngon mỗi ngày.' },
    { name: 'email', label: 'Email liên hệ', type: 'email' },
    { name: 'ownerAddress', label: 'Địa chỉ chủ sở hữu (trang Giới thiệu)', type: 'text' },
    { name: 'businessRegDate', label: 'GPKD cấp ngày, nơi cấp', type: 'text' },
    { name: 'bankAccountName', label: 'Chủ tài khoản nhận chuyển khoản', type: 'text' },
    { name: 'dataContact', label: 'Người phụ trách dữ liệu cá nhân (tên, email)', type: 'text' },
    { name: 'hotline', label: 'Hotline chung', type: 'text' },
    { name: 'facebookUrl', label: 'Facebook', type: 'text' },
    { name: 'tiktokUrl', label: 'TikTok', type: 'text' },
    { name: 'zaloOaUrl', label: 'Zalo OA', type: 'text' },
    { name: 'legalName', label: 'Tên hộ kinh doanh / doanh nghiệp (chân trang)', type: 'text' },
    { name: 'businessReg', label: 'Mã số thuế / số GCN đăng ký kinh doanh', type: 'text' },
    {
      name: 'orderWebhook',
      label: 'Báo đơn qua bot chat',
      type: 'group',
      admin: { description: 'Kênh phụ. Kênh chính là trang /quan-ly trên máy ở quầy. Token đặt trong biến môi trường, không nhập ở đây.' },
      fields: [
        {
          name: 'channel',
          label: 'Kênh',
          type: 'select',
          defaultValue: 'none',
          options: [
            { label: 'Không gửi', value: 'none' },
            { label: 'Telegram', value: 'telegram' },
          ],
        },
      ],
    },
    { name: 'pickupLeadMinutes', label: 'Đặt trước tối thiểu (phút)', type: 'number', defaultValue: 20 },
  ],
  hooks: { afterChange: [() => revalidateSite()] },
}
