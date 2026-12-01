'use server'

import { randomBytes } from 'crypto'
import { after } from 'next/server'
import { headers } from 'next/headers'

import { SITE_URL, getSettings, payload, vnd } from '@/lib/data'
import { inSlot, nowVN, parseWindow, toMin } from '@/lib/hours'

export type OrderState = { ok: boolean; message: string; ref?: string } | null

/** Phiên bản chính sách khách đồng ý (đổi khi sửa nội dung chính sách đặt hàng/bảo mật). */
const POLICY_VERSION = '2026-12-01'
const IS_PROD = process.env.NODE_ENV === 'production'
const MAX_QTY_PER_LINE = 50
const MAX_QTY_PER_ORDER = 100
const MAX_ORDERS_PER_PHONE_HOUR = 3

// Giới hạn thô theo IP: tối đa 5 đơn / 10 phút (trong bộ nhớ, đủ cho 1 máy chủ).
const hits = new Map<string, number[]>()
const rateLimited = (ip: string) => {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000)
  list.push(now)
  hits.set(ip, list)
  if (hits.size > 5000) hits.clear()
  return list.length > 5
}

const PHONE_RE = /^0(3|5|7|8|9)\d{8}$/
const maskPhone = (p: string) => p.replace(/^(\+?\d{3})\d+(\d{3})$/, '$1****$2')

async function verifyTurnstile(token: string | null, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return !IS_PROD // máy dev được bỏ qua; production thiếu khoá thì từ chối
  if (!token) return false
  try {
    const body = new URLSearchParams({ secret, response: token, remoteip: ip })
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body })
    const j = (await r.json()) as { success?: boolean }
    return Boolean(j.success)
  } catch {
    return false
  }
}

async function notifyTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chat = process.env.TELEGRAM_CHAT_ID
  if (!token || !chat) return
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text }),
    })
  } catch {
    // kênh phụ: lỗi gửi không làm hỏng đơn
  }
}

const fail = (message: string): OrderState => ({ ok: false, message })

export async function createOrder(_prev: OrderState, form: FormData): Promise<OrderState> {
  const settings = await getSettings()
  if (!settings.orderingEnabled) return fail('Tính năng đặt trước sắp ra mắt. Bạn ghé Trạm gần nhất nhé.')

  if (form.get('website')) return { ok: true, message: 'Đã nhận.' } // bẫy bot (ô ẩn)

  // IP: ưu tiên X-Real-IP do Caddy gán (khách không tự đặt được), sau đó mới tới X-Forwarded-For
  const h = await headers()
  const ip = h.get('x-real-ip') || (h.get('x-forwarded-for') || '').split(',').pop()?.trim() || 'local'
  if (rateLimited(ip)) return fail('Bạn đặt hơi nhiều đơn liên tiếp. Thử lại sau ít phút nhé.')
  if (!(await verifyTurnstile(form.get('cf-turnstile-response') as string | null, ip)))
    return fail('Chưa qua bước kiểm tra chống spam. Tải lại trang rồi thử lại.')

  const name = String(form.get('name') || '').trim().slice(0, 60)
  // Chuẩn hoá: +84xxxxxxxxx và 84xxxxxxxxx → 0xxxxxxxxx, để giới hạn theo SĐT không bị lách
  const phone = String(form.get('phone') || '').replace(/[\s.()-]/g, '').replace(/^(\+84|84)(?=\d{9}$)/, '0')
  const storeId = Number(form.get('store'))
  const pickup = String(form.get('pickup') || '') // "HH:MM" hôm nay, giờ VN
  const note = String(form.get('note') || '').trim().slice(0, 300)
  const payment = form.get('payment') === 'bank-qr' ? 'bank-qr' : 'at-counter'
  if (form.get('consent') !== 'on') return fail('Bạn cần đồng ý chính sách đặt hàng và bảo mật.')
  if (!name) return fail('Bạn cho Trạm xin họ tên nhé.')
  if (!PHONE_RE.test(phone)) return fail('Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).')
  if (!/^\d{2}:\d{2}$/.test(pickup)) return fail('Chọn giờ lấy món giúp Trạm.')

  const p = await payload()

  // Giới hạn theo số điện thoại: tối đa 3 đơn / giờ
  const recent = await p.count({
    collection: 'orders',
    where: { and: [{ phone: { equals: phone } }, { createdAt: { greater_than: new Date(Date.now() - 3600_000).toISOString() } }] },
    overrideAccess: true,
  })
  if (recent.totalDocs >= MAX_ORDERS_PER_PHONE_HOUR) return fail('Số điện thoại này vừa đặt nhiều đơn. Bạn gọi thẳng cho Trạm giúp nhé.')

  const store = await p.findByID({ collection: 'stores', id: storeId, depth: 0 }).catch(() => null)
  if (!store || !store.acceptsPreorder) return fail('Trạm này hiện chưa nhận đặt trước.')

  // Giờ lấy: hôm nay theo giờ VN, tối thiểu sau N phút, trong giờ mở cửa hôm nay
  const now = nowVN()
  const pickupAt = new Date(`${now.date}T${pickup}:00+07:00`)
  const leadMin = settings.pickupLeadMinutes ?? 15
  if (pickupAt.getTime() < Date.now() + leadMin * 60_000 - 60_000)
    return fail(`Giờ lấy cần sau ít nhất ${leadMin} phút kể từ bây giờ (trong hôm nay).`)
  const pm = toMin(pickup)
  const slots = (store.hours || []).filter((x) => (x.days || []).includes(now.day as never))
  if (!(store.hours || []).length) return fail('Trạm này chưa cập nhật giờ mở cửa. Bạn gọi thẳng cho Trạm giúp nhé.')
  if (!slots.length) return fail('Hôm nay Trạm này nghỉ. Bạn chọn Trạm khác nhé.')
  if (!slots.some((x) => inSlot(pm, x.open, x.close)))
    return fail(`Trạm mở cửa hôm nay: ${slots.map((x) => `${x.open}–${x.close}`).join(', ')}. Bạn chọn giờ lấy trong khoảng này nhé.`)

  // Món: gộp dòng trùng, giới hạn số lượng, tính giá ở máy chủ (kể cả giá theo cỡ)
  const want = new Map<string, { id: number; size: number; qty: number }>()
  for (const [k, v] of form.entries()) {
    const m = k.match(/^qty_(\d+)(?:_(\d+))?$/)
    if (!m) continue
    const qty = Math.max(0, Math.floor(Number(v) || 0))
    if (!qty) continue
    const key = `${m[1]}_${m[2] ?? '0'}`
    const cur = want.get(key) || { id: Number(m[1]), size: Number(m[2] ?? 0), qty: 0 }
    cur.qty = Math.min(MAX_QTY_PER_LINE, cur.qty + qty)
    want.set(key, cur)
  }
  const wanted = [...want.values()]
  if (!wanted.length) return fail('Bạn chưa chọn món nào.')
  if (wanted.reduce((s, w) => s + w.qty, 0) > MAX_QTY_PER_ORDER)
    return fail(`Mỗi đơn tối đa ${MAX_QTY_PER_ORDER} phần. Đơn lớn hơn bạn gọi thẳng cho Trạm nhé.`)

  const found = await p.find({ collection: 'menu-items', where: { id: { in: [...new Set(wanted.map((w) => w.id))] } }, limit: 200, depth: 0 })
  const problems: string[] = []
  const items = wanted.map((w) => {
    const m = found.docs.find((d) => d.id === w.id)
    if (!m || !m.active) {
      problems.push(m ? `${m.code} ${m.name} (ngừng bán)` : 'một món không còn trên menu')
      return null
    }
    if ((m.soldOutAt || []).map((x) => (typeof x === 'object' ? x.id : x)).includes(store.id)) {
      problems.push(`${m.code} ${m.name} (tạm hết tại Trạm này)`)
      return null
    }
    const win = parseWindow(m.timeWindow)
    if (win && !inSlot(pm, win[0], win[1])) {
      problems.push(`${m.code} ${m.name} (chỉ bán ${win[0]}–${win[1]})`)
      return null
    }
    const sizes = m.sizes || []
    const size = sizes.length ? sizes[w.size] : null
    if (sizes.length && !size) {
      problems.push(`${m.code} ${m.name} (cỡ không hợp lệ)`)
      return null
    }
    return { item: m.id, code: m.code, name: m.name, size: size?.label, unitPrice: size ? size.price : m.price, qty: w.qty }
  })
  if (problems.length) return fail(`Không đặt được: ${problems.join('; ')}. Bạn bỏ món đó ra rồi gửi lại nhé.`)
  const lines = items.filter((x): x is NonNullable<typeof x> => x !== null)
  const total = lines.reduce((s, i) => s + i.unitPrice * i.qty, 0)

  const ref = `T${String(store.number).padStart(2, '0')}-${Date.now().toString(36).slice(-4).toUpperCase()}${randomBytes(2).toString('hex').toUpperCase()}`
  try {
    await p.create({
      collection: 'orders',
      data: {
        ref,
        store: store.id,
        status: 'new',
        customerName: name,
        phone,
        pickupAt: pickupAt.toISOString(),
        items: lines,
        total,
        note,
        payment,
        consentAt: new Date().toISOString(),
        policyVersion: POLICY_VERSION,
      },
      overrideAccess: true,
    })
  } catch {
    return fail('Trạm đang bận xíu, bạn thử lại sau nhé.')
  }

  // Báo đơn kênh phụ: gửi sau khi đã trả lời khách. Không gửi họ tên và nội dung ghi chú ra ngoài.
  after(() =>
    notifyTelegram(
      [
        `🍗 ĐƠN MỚI ${ref} · Trạm ${String(store.number).padStart(2, '0')}`,
        `Lấy lúc ${pickup} · SĐT ${maskPhone(phone)}`,
        ...lines.map((i) => `${i.qty} × ${i.code}${i.size ? ` (${i.size})` : ''}`),
        `Tạm tính: ${vnd(total)} · ${payment === 'bank-qr' ? 'Chuyển khoản' : 'Trả tại quầy'}`,
        note ? 'Có ghi chú' : '',
        `Xác nhận: ${SITE_URL}/quan-ly`,
      ]
        .filter(Boolean)
        .join('\n'),
    ),
  )

  return {
    ok: true,
    ref,
    message: `Trạm đã nhận đơn #${ref}, tạm tính ${vnd(total)}. Nhân viên sẽ gọi hoặc nhắn Zalo xác nhận trong ít phút. Đơn chỉ được giữ khi đã xác nhận.`,
  }
}
