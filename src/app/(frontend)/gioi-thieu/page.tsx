import type { Metadata } from 'next'

import { BRAND, clean, getSettings } from '@/lib/data'

export const metadata: Metadata = { title: 'Giới thiệu & liên hệ', description: `Thông tin chủ sở hữu website ${BRAND}.` }

/** Thông tin chủ sở hữu – bắt buộc cho website TMĐT. Chủ quán điền trong /admin → Cài đặt chung. */
export default async function AboutPage() {
  const s = await getSettings()
  const v = (x?: string | null) => clean(x) || 'Đang cập nhật'
  const rows: [string, string][] = [
    ['Chủ sở hữu', v(s.legalName)],
    ['Mã số thuế / Số GCN đăng ký kinh doanh', v(s.businessReg)],
    ['Ngày cấp, nơi cấp', v(s.businessRegDate)],
    ['Địa chỉ', v(s.ownerAddress)],
    ['Điện thoại', v(s.hotline)],
    ['Email', v(s.email)],
  ]
  return (
    <div className="wrap section prose">
      <h1 style={{ fontSize: 'clamp(1.9rem,6vw,2.8rem)' }}>Giới thiệu & liên hệ</h1>
      <p>Website tramgaron.com thuộc sở hữu của:</p>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <tbody>
          {rows.map(([k, val]) => (
            <tr key={k} style={{ borderBottom: '1px solid var(--line)' }}>
              <th style={{ textAlign: 'left', padding: '10px 12px 10px 0', fontWeight: 600, width: '45%' }}>{k}</th>
              <td style={{ padding: '10px 0' }}>{val}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
