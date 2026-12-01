import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: { absolute: 'Câu chuyện Trạm Gà Ròn' },
  description: 'Vì sao chúng tôi gọi mỗi cửa hàng là một "Trạm".',
}

// Bản khung từ file 05 của @nghien-cuu-4ffc. Chờ chủ quán bổ sung: nguồn gà, người sáng lập, Trạm 01.
export default function StoryPage() {
  return (
    <div className="wrap section prose">
      <h1 style={{ fontSize: 'clamp(2.2rem,7vw,3.4rem)' }}>Một trạm dừng, một bữa ngon</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/linh-vat.webp" alt="Chú Ròn" width={220} height={220} style={{ float: 'right', width: 180, margin: '0 0 12px 16px' }} />
      <p style={{ fontSize: '1.12rem' }}>
        Ai cũng có những lúc vội: giờ nghỉ trưa ngắn ngủi, buổi chiều tan học đói meo, hay tối muộn trên đường về nhà. Trạm Gà
        Ròn ra đời cho những lúc như thế. Đó là một điểm dừng nhanh, gọn, nóng hổi, nơi bạn ghé vào là có ngay phần gà giòn hay
        đĩa cơm gà đầy đặn để nạp lại năng lượng.
      </p>
      <p>
        Chúng tôi gọi mỗi cửa hàng là một “Trạm” và đánh số: Trạm 01, Trạm 02… Mỗi Trạm đều giữ chung một cách làm: chiên theo
        mẻ nhỏ, sốt pha tại bếp, và phục vụ nhanh nhất có thể mà không bớt đi độ ngon.
      </p>
      <p>Ghé Trạm nhé. Nạp liền!</p>
      <p style={{ marginTop: 20, clear: 'both' }}>
        <Link href="/cua-hang" className="btn btn--red">Tìm Trạm gần bạn</Link>
      </p>
    </div>
  )
}
