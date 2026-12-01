import type { Metadata } from 'next'

import { OrdersBoard } from './OrdersBoard'

export const metadata: Metadata = { title: 'Quản lý đơn · Trạm Gà Ròn', robots: { index: false } }

/**
 * Trang quản lý đơn cho máy cố định ở quầy (kênh báo đơn chính).
 * Đăng nhập bằng tài khoản trong /admin. Quyền xem đơn do Payload kiểm (nhân viên chỉ thấy Trạm mình).
 */
export default function ManagePage() {
  return <OrdersBoard />
}
