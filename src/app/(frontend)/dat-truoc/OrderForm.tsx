'use client'

import Link from 'next/link'
import { useActionState, useMemo, useState } from 'react'

import { createOrder, type OrderState } from './actions'

type Item = { id: number; code: string; name: string; price: number; cat: string; sizes: { label: string; price: number }[] }
type Line = { key: string; id: number; code: string; name: string; price: number }
type StoreOpt = { id: number; label: string; slug: string }

export function OrderForm({
  items,
  stores,
  defaultStore,
  preselect,
  turnstileSiteKey,
}: {
  items: Item[]
  stores: StoreOpt[]
  defaultStore?: number
  preselect?: number
  turnstileSiteKey?: string
}) {
  const [state, action, pending] = useActionState<OrderState, FormData>(createOrder, null)
  // Mỗi cỡ là một dòng riêng: qty_<id>_<chỉ số cỡ>; món một giá: qty_<id>
  const lines: Line[] = useMemo(
    () =>
      items.flatMap((i) =>
        i.sizes.length
          ? i.sizes.map((s, k) => ({ key: `${i.id}_${k}`, id: i.id, code: i.code, name: `${i.name} · ${s.label}`, price: s.price }))
          : [{ key: `${i.id}`, id: i.id, code: i.code, name: i.name, price: i.price }],
      ),
    [items],
  )
  const firstKey = lines.find((l) => l.id === preselect)?.key
  const [qty, setQty] = useState<Record<string, number>>(firstKey ? { [firstKey]: 1 } : {})
  const total = useMemo(() => lines.reduce((s, l) => s + (qty[l.key] || 0) * l.price, 0), [qty, lines])

  if (state?.ok && state.ref) {
    return (
      <div className="notice notice--ok">
        <h2 style={{ fontSize: '1.8rem' }}>Đã gửi đơn #{state.ref}</h2>
        <p>{state.message}</p>
        <Link href="/menu" className="btn btn--sm">Về menu</Link>
      </div>
    )
  }

  return (
    <form action={action} className="form">
      {state && !state.ok && <div className="notice notice--err">{state.message}</div>}
      <label>
        Lấy tại
        <select name="store" defaultValue={defaultStore ?? stores[0]?.id} required>
          {stores.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </label>

      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 600, marginBottom: 6 }}>Chọn món</legend>
        <div className="qty-list">
          {lines.map((l) => (
            <div key={l.key} className="qty-row">
              <span className="code" style={{ position: 'static' }}>{l.code}</span>
              <span>
                {l.name}
                <br />
                <small className="muted">{l.price.toLocaleString('vi-VN')}đ</small>
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={50}
                name={`qty_${l.key}`}
                aria-label={`Số lượng ${l.name}`}
                value={qty[l.key] || 0}
                onChange={(e) => setQty({ ...qty, [l.key]: Math.min(50, Math.max(0, Number(e.target.value) || 0)) })}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <p style={{ fontWeight: 800, fontSize: '1.2rem', margin: 0 }}>Tạm tính: {total.toLocaleString('vi-VN')}đ</p>

      <label>
        Giờ lấy (hôm nay)
        <input type="time" name="pickup" required />
      </label>
      <label>
        Họ tên
        <input name="name" autoComplete="name" required maxLength={60} />
      </label>
      <label>
        Số điện thoại
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="09xx xxx xxx" />
      </label>
      <label>
        Thanh toán
        <select name="payment" defaultValue="at-counter">
          <option value="at-counter">Trả tại quầy khi lấy</option>
          <option value="bank-qr">Chuyển khoản QR của quán (nhân viên gửi khi xác nhận)</option>
        </select>
      </label>
      <label>
        Ghi chú (ví dụ: ít cay)
        <textarea name="note" rows={2} maxLength={300} />
      </label>
      {/* bẫy bot: người thật không thấy ô này */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" style={{ display: 'none' }} aria-hidden />
      <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontWeight: 400 }}>
        <input type="checkbox" name="consent" required style={{ minHeight: 'auto', marginTop: 4 }} />
        <span>
          Tôi đồng ý để Trạm Gà Ròn dùng họ tên và số điện thoại này để xác nhận và giao đơn, theo{' '}
          <Link href="/chinh-sach/bao-mat">Chính sách bảo mật</Link> và <Link href="/chinh-sach/dat-hang">Chính sách đặt hàng</Link>.
        </span>
      </label>
      {turnstileSiteKey && (
        <>
          <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} />
        </>
      )}
      <button className="btn btn--red" type="submit" disabled={pending || total === 0}>
        {pending ? 'Đang gửi…' : 'Gửi đơn đặt trước'}
      </button>
    </form>
  )
}
