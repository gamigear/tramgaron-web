import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { clean, getSettings } from '@/lib/data'
import type { SiteSetting } from '@/payload-types'

/**
 * 5 trang chính sách cho hồ sơ thông báo website TMĐT (nội dung: file 05 mục 8 của @nghien-cuu-4ffc).
 * BẢN NHÁP – cần chủ quán/luật sư rà trước khi bật nhận đơn. Thông tin còn thiếu hiện "đang cập nhật", không lộ ngoặc vuông.
 */
const v = (x?: string | null) => clean(x) || 'đang cập nhật'

const PAGES: Record<string, { title: string; body: (s: SiteSetting) => ReactNode }> = {
  'dat-hang': {
    title: 'Chính sách đặt hàng và huỷ đơn',
    body: () => (
      <ol className="policy-list">
        <li>Khách đặt trước trên website bằng cách chọn món, chọn Trạm và giờ lấy, rồi điền họ tên và số điện thoại.</li>
        <li>Đơn chỉ có hiệu lực khi nhân viên Trạm <b>gọi điện hoặc nhắn Zalo xác nhận</b>. Nếu không liên lạc được sau 2 lần, Trạm có thể huỷ đơn.</li>
        <li>Khách được huỷ hoặc đổi giờ lấy miễn phí bằng cách gọi số của Trạm <b>trước giờ lấy ít nhất 15 phút</b>.</li>
        <li>Đơn đã xác nhận nhưng khách không đến lấy: Trạm giữ món tối đa 30 phút sau giờ hẹn, sau đó đơn được tính là huỷ. Nếu khách đã chuyển khoản trước, Trạm liên hệ để hoàn tiền hoặc hẹn lại.</li>
        <li>Giá trên website có thể thay đổi. Giá áp dụng là giá tại thời điểm Trạm xác nhận đơn.</li>
      </ol>
    ),
  },
  'thanh-toan': {
    title: 'Chính sách thanh toán',
    body: (s) => (
      <ul className="policy-list">
        <li>Trả tiền mặt hoặc chuyển khoản/quét mã QR <b>tại quầy</b> khi nhận món.</li>
        <li>Có thể chuyển khoản trước theo mã QR nhân viên gửi khi xác nhận đơn, vào tài khoản đứng tên {v(s.bankAccountName)}. Nhân viên xác nhận đã nhận tiền khi khách đến lấy.</li>
        <li>Website không lưu thông tin thẻ hay tài khoản ngân hàng của khách.</li>
        <li>Hoá đơn: Trạm xuất hoá đơn điện tử theo quy định. Khách cần hoá đơn có thông tin công ty thì báo khi xác nhận đơn.</li>
      </ul>
    ),
  },
  'nhan-hang': {
    title: 'Chính sách nhận hàng',
    body: () => (
      <ul className="policy-list">
        <li>Hình thức chính: <b>lấy tại quầy</b> của Trạm đã chọn, đúng giờ hẹn.</li>
        <li>Giao gần (nếu Trạm hỗ trợ): trong bán kính khoảng 3 km. Nhân viên báo phí giao và thời gian dự kiến khi xác nhận đơn.</li>
      </ul>
    ),
  },
  'khieu-nai': {
    title: 'Chính sách đổi trả và giải quyết khiếu nại',
    body: (s) => (
      <ul className="policy-list">
        <li>Món sai so với đơn, thiếu món, hoặc có vấn đề về chất lượng: báo ngay tại quầy hoặc gọi số của Trạm <b>trong vòng 2 giờ</b> sau khi nhận, kèm ảnh nếu có. Trạm sẽ làm lại món hoặc hoàn tiền phần bị lỗi.</li>
        <li>Đồ ăn chế biến sẵn không áp dụng đổi trả vì lý do khẩu vị cá nhân.</li>
        <li>Khiếu nại khác: gọi hotline {v(s.hotline)} hoặc email {v(s.email)}. Trạm phản hồi trong 2 ngày làm việc. Nếu không thoả thuận được, các bên giải quyết theo quy định pháp luật.</li>
      </ul>
    ),
  },
  'bao-mat': {
    title: 'Chính sách bảo mật dữ liệu cá nhân',
    body: (s) => (
      <ol className="policy-list">
        <li><b>Dữ liệu thu thập:</b> họ tên, số điện thoại, ghi chú đơn hàng khi khách đặt trước. Ngoài ra là dữ liệu truy cập ẩn danh qua công cụ đo lường, không gồm tên hay số điện thoại.</li>
        <li><b>Mục đích:</b> chỉ để xác nhận, chuẩn bị và giao đơn; liên hệ khi có vấn đề về đơn. Không dùng để quảng cáo nếu khách chưa đồng ý riêng.</li>
        <li><b>Thời gian lưu:</b> dữ liệu đơn hàng tự xoá sau <b>90 ngày</b>, trừ phần bắt buộc lưu theo quy định về hoá đơn và kế toán.</li>
        <li><b>Nơi lưu và người được xem:</b> máy chủ đặt tại Việt Nam. Chỉ chủ quán và nhân viên của Trạm nhận đơn được xem. Tin báo đơn gửi cho nhân viên đã che bớt số điện thoại.</li>
        <li><b>Chia sẻ:</b> không bán hay chia sẻ dữ liệu cho bên thứ ba, trừ đơn vị giao hàng khi khách chọn giao (chỉ tên, số điện thoại, địa chỉ giao) hoặc khi cơ quan nhà nước yêu cầu theo luật.</li>
        <li><b>Quyền của khách:</b> xem, sửa, yêu cầu xoá dữ liệu, rút lại sự đồng ý, bằng cách gọi hotline {v(s.hotline)} hoặc email {v(s.email)}.</li>
        <li><b>Cookie:</b> website dùng cookie để ghi nhớ lựa chọn và đo lượt truy cập. Khách có thể tắt cookie trong trình duyệt.</li>
        <li><b>Liên hệ về dữ liệu:</b> {v(s.dataContact)}.</li>
      </ol>
    ),
  },
}

// Đường dẫn cũ
PAGES['dat-truoc'] = PAGES['dat-hang']

type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = () => Object.keys(PAGES).map((slug) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = PAGES[(await params).slug]
  return p ? { title: p.title } : {}
}

export default async function PolicyPage({ params }: Props) {
  const p = PAGES[(await params).slug]
  if (!p) notFound()
  const s = await getSettings()
  return (
    <div className="wrap section prose">
      <h1 style={{ fontSize: 'clamp(1.9rem,6vw,2.8rem)' }}>{p.title}</h1>
      {p.body(s)}
      <p className="muted" style={{ marginTop: 24 }}>
        Xem thêm: <Link href="/gioi-thieu">Thông tin chủ sở hữu website</Link>
      </p>
    </div>
  )
}
