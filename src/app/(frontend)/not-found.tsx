import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="wrap nf">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/linh-vat.webp" alt="" />
      <h1 style={{ fontSize: 'clamp(2rem,6vw,3rem)' }}>Lạc trạm rồi!</h1>
      <p>Trang này không có. Quay về trang chủ hoặc xem menu nhé.</p>
      <div className="btn-row" style={{ justifyContent: 'center' }}>
        <Link href="/" className="btn btn--red">Trang chủ</Link>
        <Link href="/menu" className="btn btn--ghost">Xem menu</Link>
      </div>
    </div>
  )
}
