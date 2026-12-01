/**
 * Nạp nội dung MẪU từ gói của @nghien-cuu-4ffc / @giao-su-8979
 * (workspace/tram-ga-ran/tu-gamigear/06-goi-noi-dung-chuyen-thuc-thi.md).
 * Giá là giá mẫu. Trạm, địa chỉ là ví dụ. Thay bằng dữ liệu thật trong /admin trước khi ra mắt.
 * Chạy: npm run seed  (xoá rồi tạo lại menu, Trạm, ưu đãi, đơn; giữ tài khoản)
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const payload = await getPayload({ config })

// Chặn chạy nhầm: seed XOÁ SẠCH menu, Trạm, ưu đãi, đơn. Chỉ chạy khi còn ở chế độ dữ liệu mẫu, không ở production,
// trừ khi cố ý thêm --force.
{
  const force = process.argv.includes('--force')
  const s = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const orders = await payload.count({ collection: 'orders', overrideAccess: true })
  if (!force && (process.env.NODE_ENV === 'production' || s.sampleMode === false)) {
    console.error('Từ chối seed: đang production hoặc đã tắt chế độ dữ liệu mẫu (dữ liệu thật). Thêm --force nếu thật sự muốn xoá.')
    process.exit(1)
  }
  if (!force && orders.totalDocs > 20) {
    console.error(`Từ chối seed: đang có ${orders.totalDocs} đơn. Thêm --force nếu thật sự muốn xoá.`)
    process.exit(1)
  }
}

for (const c of ['orders', 'qr-scans', 'menu-items', 'promotions', 'categories', 'stores'] as const) {
  await payload.delete({ collection: c, where: { id: { exists: true } }, overrideAccess: true })
}

const NHOM = [
  { slug: 'combo', ten: 'Combo', thuTu: 1, prefix: 'C' },
  { slug: 'ga-ran', ten: 'Gà rán', thuTu: 2, prefix: 'G' },
  { slug: 'com-ga', ten: 'Cơm gà', thuTu: 3, prefix: 'R' },
  { slug: 'mon-them', ten: 'Món thêm & nước', thuTu: 4, prefix: 'T' },
]

type Mon = { ma: string; nhom: string; ten: string; moTa: string; gia: { co: string; gia: number }[]; cay: number; nhan?: string[]; khungGio?: string; gom?: string }
const MON: Mon[] = [
  { ma: 'G1', nhom: 'ga-ran', ten: 'Gà Giòn Truyền Thống', moTa: 'Lớp bột giòn rụm, thịt mọng nước, chấm tương ớt.', gia: [{ co: '1 miếng', gia: 35000 }, { co: '2 miếng', gia: 65000 }], cay: 0, nhan: ['ban-chay'] },
  { ma: 'G2', nhom: 'ga-ran', ten: 'Gà Sốt Cay Trạm', moTa: 'Gà giòn áo sốt cay ngọt nhà Trạm, cay vừa đủ ghiền.', gia: [{ co: '1 miếng', gia: 38000 }, { co: '2 miếng', gia: 72000 }], cay: 2, nhan: ['ban-chay'] },
  { ma: 'G3', nhom: 'ga-ran', ten: 'Cánh Gà Mắm Tỏi', moTa: 'Cánh gà chiên giòn xóc mắm tỏi thơm lừng.', gia: [{ co: '4 cánh', gia: 59000 }], cay: 1 },
  { ma: 'G4', nhom: 'ga-ran', ten: 'Gà Phô Mai', moTa: 'Gà giòn phủ bột phô mai béo mặn.', gia: [{ co: '1 miếng', gia: 39000 }], cay: 0, nhan: ['moi'] },
  { ma: 'G5', nhom: 'ga-ran', ten: 'Gà Không Xương Popcorn', moTa: 'Gà viên không xương, tiện ăn khi đi đường.', gia: [{ co: 'Hộp vừa', gia: 45000 }], cay: 0 },
  { ma: 'R1', nhom: 'com-ga', ten: 'Cơm Gà Giòn', moTa: 'Cơm nóng, gà giòn cắt miếng, dưa leo, sốt nhà Trạm.', gia: [{ co: 'Phần', gia: 45000 }], cay: 0, nhan: ['ban-chay'] },
  { ma: 'R2', nhom: 'com-ga', ten: 'Cơm Gà Sốt Cay', moTa: 'Cơm nóng với gà sốt cay Trạm, kèm trứng ốp.', gia: [{ co: 'Phần', gia: 49000 }], cay: 2 },
  { ma: 'R3', nhom: 'com-ga', ten: 'Cơm Gà Xé Mắm Tỏi', moTa: 'Gà xé trộn mắm tỏi, cơm nóng, rau thơm.', gia: [{ co: 'Phần', gia: 45000 }], cay: 1 },
  { ma: 'C1', nhom: 'combo', ten: 'Combo Tiếp Sức', moTa: '1 người: 1 gà + 1 khoai + 1 nước.', gia: [{ co: 'Combo', gia: 69000 }], cay: 0, nhan: ['ban-chay'], gom: '1 miếng gà giòn\n1 khoai tây chiên\n1 nước' },
  { ma: 'C2', nhom: 'combo', ten: 'Combo Đồng Hành', moTa: '2 người: 3 gà + 2 khoai + 2 nước.', gia: [{ co: 'Combo', gia: 159000 }], cay: 0, gom: '3 miếng gà giòn\n2 khoai tây chiên\n2 nước' },
  { ma: 'C3', nhom: 'combo', ten: 'Combo Cả Chuyến', moTa: 'Nhóm/gia đình: 6 gà + 2 khoai lớn + 4 nước.', gia: [{ co: 'Combo', gia: 299000 }], cay: 0, gom: '6 miếng gà giòn\n2 khoai tây chiên lớn\n4 nước' },
  { ma: 'C4', nhom: 'combo', ten: 'Combo Trạm Trưa', moTa: '11h–13h: 1 cơm gà + 1 nước.', gia: [{ co: 'Combo', gia: 45000 }], cay: 0, khungGio: '11:00–13:00', gom: '1 cơm gà giòn\n1 nước' },
  { ma: 'T1', nhom: 'mon-them', ten: 'Khoai Tây Chiên', moTa: 'Khoai chiên giòn, rắc muối.', gia: [{ co: 'Phần', gia: 25000 }], cay: 0 },
  { ma: 'T2', nhom: 'mon-them', ten: 'Thêm Trứng Ốp', moTa: '', gia: [{ co: '1 quả', gia: 7000 }], cay: 0 },
  { ma: 'N1', nhom: 'mon-them', ten: 'Trà Chanh Trạm', moTa: 'Trà chanh mát lạnh.', gia: [{ co: 'Ly', gia: 15000 }], cay: 0 },
  { ma: 'N2', nhom: 'mon-them', ten: 'Nước Ngọt Lon', moTa: '', gia: [{ co: 'Lon', gia: 15000 }], cay: 0 },
]

const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const catId: Record<string, number> = {}
for (const n of NHOM) {
  const c = await payload.create({ collection: 'categories', data: { name: n.ten, slug: n.slug, codePrefix: n.prefix, sort: n.thuTu } })
  catId[n.slug] = c.id
}

const hours = [{ days: ['1', '2', '3', '4', '5', '6', '0'], open: '10:00', close: '21:30' }]
const s1 = await payload.create({
  collection: 'stores',
  data: {
    number: 1, name: 'Quận 3 (mẫu)', type: 'store', slug: 'tram-01',
    address: '123 Đường Mẫu, Phường 1', district: 'Quận 3', city: 'TP. Hồ Chí Minh',
    intro: 'Trạm 01 nằm gần ngã tư, tiện ghé lấy trên đường đi làm, đi học.',
    phone: '0900000001', lat: 10.7769, lng: 106.7009, hours, acceptsPreorder: true,
  } as never,
})
const s2 = await payload.create({
  collection: 'stores',
  data: {
    number: 2, name: 'Quầy Quận 1 (mẫu)', type: 'kiosk', slug: 'tram-02',
    address: '45 Đường Ví Dụ', district: 'Quận 1', city: 'TP. Hồ Chí Minh',
    intro: 'Quầy bán nhanh cho dân văn phòng, ghé lấy cơm trưa trong vài phút.',
    phone: '0900000002',
    hours: [{ days: ['1', '2', '3', '4', '5'], open: '10:30', close: '14:00' }, { days: ['1', '2', '3', '4', '5'], open: '16:30', close: '20:00' }],
    acceptsPreorder: true,
  } as never,
})

const ALLERGENS = 'Có thể chứa: bột mì, trứng, đậu nành, mè (đang chờ bếp xác nhận)'
let sort = 0
for (const m of MON) {
  await payload.create({
    collection: 'menu-items',
    data: {
      code: m.ma,
      name: m.ten,
      slug: slugify(m.ten),
      category: catId[m.nhom],
      price: m.gia[0].gia,
      sizes: m.gia.length > 1 ? m.gia.map((g) => ({ label: g.co, price: g.gia })) : [],
      shortDesc: m.moTa || undefined,
      includes: m.gom,
      spicy: String(m.cay),
      spicyOption: m.nhom === 'ga-ran' || m.nhom === 'com-ga',
      allergens: m.nhom === 'mon-them' ? undefined : m.ma === 'G4' ? ALLERGENS.replace('trứng,', 'trứng, sữa,') : ALLERGENS,
      timeWindow: m.khungGio,
      bestSeller: (m.nhan || []).includes('ban-chay'),
      isNew: (m.nhan || []).includes('moi'),
      active: true,
      sort: sort++,
      soldOutAt: m.ma === 'G3' ? [s2.id] : [],
    } as never,
  })
}

await payload.create({
  collection: 'promotions',
  data: {
    title: 'Combo Trạm Trưa', highlight: '45K', timeWindow: '11h–13h · thứ Hai–thứ Sáu',
    description: '1 cơm gà + 1 nước.', terms: 'Áp dụng tại quầy. Không áp dụng cùng ưu đãi khác.', inStoreOnly: true, active: true, sort: 0,
  },
})
await payload.create({
  collection: 'promotions',
  data: {
    title: 'Đưa màn hình giảm 10K', highlight: '-10K', timeWindow: 'Hoá đơn từ 100.000đ',
    terms: 'Mỗi khách 1 lần/ngày, tại quầy.', inStoreOnly: true, active: true, sort: 1,
  },
})

await payload.updateGlobal({
  slug: 'site-settings',
  data: {
    sampleMode: true,
    slogan: 'Ghé Trạm – Nạp liền',
    footerLine: 'Điểm dừng nhanh cho bữa ngon mỗi ngày.',
    orderingEnabled: process.env.SEED_ORDERING === '1',
    pickupLeadMinutes: 15,
  },
})

const email = process.env.SEED_OWNER_EMAIL
const password = process.env.SEED_OWNER_PASSWORD
if (email && password) {
  const exist = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
  if (!exist.docs.length) await payload.create({ collection: 'users', data: { email, password, name: 'Chủ quán', role: 'owner' } })
  const staffEmail = process.env.SEED_STAFF_EMAIL
  const staffPassword = process.env.SEED_STAFF_PASSWORD
  if (staffEmail && staffPassword) {
    const s = await payload.find({ collection: 'users', where: { email: { equals: staffEmail } }, limit: 1 })
    if (!s.docs.length) await payload.create({ collection: 'users', data: { email: staffEmail, password: staffPassword, name: 'Nhân viên Trạm 02', role: 'staff', store: s2.id } })
    else await payload.update({ collection: 'users', id: s.docs[0].id, data: { store: s2.id, password: staffPassword } })
  }
}

console.log(`Seed xong: ${NHOM.length} nhóm, ${MON.length} món, 2 Trạm, 2 ưu đãi (MẪU).`)
process.exit(0)
