'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type Item = { code?: string; name?: string; qty: number; unitPrice?: number }
type Order = {
  id: number
  ref: string
  status: 'new' | 'confirmed' | 'ready' | 'done' | 'cancelled'
  customerName: string
  phone: string
  pickupAt: string
  items: Item[]
  total?: number
  note?: string
  payment?: string
  store?: { number?: number; name?: string } | number
  createdAt: string
}

const NEXT: Record<string, { to: Order['status']; label: string } | null> = {
  new: { to: 'confirmed', label: 'Đã gọi xác nhận' },
  confirmed: { to: 'ready', label: 'Đã làm xong' },
  ready: { to: 'done', label: 'Khách đã lấy' },
  done: null,
  cancelled: null,
}
const STATUS_VI: Record<string, string> = { new: 'MỚI', confirmed: 'Đã xác nhận', ready: 'Chờ lấy', done: 'Xong', cancelled: 'Huỷ' }
const POLL_MS = 10_000
const REMIND_MS = 5 * 60_000 // đơn mới quá 5 phút chưa xác nhận thì chuông kêu lại

const hhmm = (iso: string) =>
  new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' })

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    ;[0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'square'
      o.frequency.value = 880
      g.gain.setValueAtTime(0.25, ctx.currentTime + t)
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3)
      o.connect(g).connect(ctx.destination)
      o.start(ctx.currentTime + t)
      o.stop(ctx.currentTime + t + 0.3)
    })
    navigator.vibrate?.([300, 150, 300])
  } catch {}
}

export function OrdersBoard() {
  const [me, setMe] = useState<{ email: string; role?: string } | null | undefined>(undefined)
  const [orders, setOrders] = useState<Order[]>([])
  const [err, setErr] = useState('')
  const [sound, setSound] = useState(false)
  const seen = useRef<Set<number>>(new Set())
  const lastRing = useRef(0)
  const first = useRef(true)

  const load = useCallback(async () => {
    try {
      const since = new Date(Date.now() - 24 * 3600_000).toISOString()
      const q = new URLSearchParams({
        'where[and][0][status][in]': 'new,confirmed,ready',
        'where[and][1][createdAt][greater_than]': since,
        sort: 'pickupAt',
        depth: '1',
        limit: '100',
      })
      const r = await fetch(`/api/orders?${q}`, { credentials: 'include', cache: 'no-store' })
      if (r.status === 401 || r.status === 403) return setMe(null)
      const j = (await r.json()) as { docs: Order[] }
      setOrders(j.docs)
      setErr('')
      const fresh = j.docs.filter((o) => o.status === 'new' && !seen.current.has(o.id))
      j.docs.forEach((o) => seen.current.add(o.id))
      const stale = j.docs.some((o) => o.status === 'new' && Date.now() - new Date(o.createdAt).getTime() > REMIND_MS)
      if (!first.current && (fresh.length > 0 || (stale && Date.now() - lastRing.current > REMIND_MS))) {
        lastRing.current = Date.now()
        beep()
        if ('Notification' in window && Notification.permission === 'granted' && fresh[0])
          new Notification(`Đơn mới ${fresh[0].ref}`, { body: `Lấy lúc ${hhmm(fresh[0].pickupAt)} · ${fresh[0].customerName}` })
      }
      first.current = false
    } catch {
      setErr('Mất kết nối, đang thử lại…')
    }
  }, [])

  useEffect(() => {
    fetch('/api/users/me', { credentials: 'include' })
      .then((r) => r.json())
      .then((j) => setMe(j.user ?? null))
      .catch(() => setMe(null))
  }, [])

  useEffect(() => {
    if (!me) return
    load()
    const t = setInterval(load, POLL_MS)
    return () => clearInterval(t)
  }, [me, load])

  const setStatus = async (o: Order, status: Order['status']) => {
    await fetch(`/api/orders/${o.id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    load()
  }

  if (me === undefined) return <div className="qm"><p>Đang tải…</p></div>
  if (me === null)
    return (
      <div className="qm qm--center">
        <h1>Quản lý đơn</h1>
        <p>Đăng nhập bằng tài khoản quầy để nhận đơn.</p>
        <a className="qm-btn" href="/admin/login?redirect=%2Fquan-ly">Đăng nhập</a>
      </div>
    )

  const newCount = orders.filter((o) => o.status === 'new').length
  return (
    <div className="qm">
      <header className="qm-head">
        <h1>
          Đơn đặt trước {newCount > 0 && <span className="qm-badge">{newCount} mới</span>}
        </h1>
        <div className="qm-tools">
          {!sound ? (
            <button
              className="qm-btn"
              onClick={() => {
                beep()
                setSound(true)
                if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission()
              }}
            >
              🔔 Bật chuông
            </button>
          ) : (
            <span className="qm-ok">🔔 Chuông đang bật</span>
          )}
          <span className="qm-me">{me.email}</span>
        </div>
      </header>
      {!sound && <p className="qm-warn">Bấm “Bật chuông” một lần mỗi khi mở trang, trình duyệt mới cho phát tiếng.</p>}
      {err && <p className="qm-warn">{err}</p>}
      {orders.length === 0 && <p className="qm-empty">Chưa có đơn nào đang chờ.</p>}
      <div className="qm-list">
        {orders.map((o) => {
          const next = NEXT[o.status]
          const store = typeof o.store === 'object' ? o.store : null
          return (
            <article key={o.id} className={`qm-card qm-card--${o.status}`}>
              <div className="qm-row">
                <b className="qm-ref">#{o.ref}</b>
                <span className="qm-st">{STATUS_VI[o.status]}</span>
              </div>
              <div className="qm-time">Lấy lúc {hhmm(o.pickupAt)}</div>
              <div>
                {o.customerName} · <a href={`tel:${o.phone}`}>{o.phone}</a> ·{' '}
                <a href={`https://zalo.me/${o.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener">Zalo</a>
              </div>
              {store && <div className="qm-muted">Trạm {String(store.number).padStart(2, '0')} · {store.name}</div>}
              <ul>
                {o.items.map((i, k) => (
                  <li key={k}>
                    <b>{i.qty} ×</b> {i.code} {i.name}
                  </li>
                ))}
              </ul>
              {o.note && <div className="qm-note">Ghi chú: {o.note}</div>}
              <div className="qm-muted">
                {(o.total || 0).toLocaleString('vi-VN')}đ · {o.payment === 'bank-qr' ? 'Chuyển khoản' : 'Trả tại quầy'}
              </div>
              <div className="qm-actions">
                {next && (
                  <button className="qm-btn" onClick={() => setStatus(o, next.to)}>
                    {next.label}
                  </button>
                )}
                {o.status !== 'cancelled' && (
                  <button className="qm-btn qm-btn--ghost" onClick={() => confirm(`Huỷ đơn ${o.ref}?`) && setStatus(o, 'cancelled')}>
                    Huỷ
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
