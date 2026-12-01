/**
 * Việc chạy nền khi máy chủ khởi động: mỗi ngày xoá đơn quá 90 ngày
 * (cam kết trong Chính sách bảo mật), kể cả khi không có đơn mới.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const DAY = 86400_000
  const cleanup = async () => {
    try {
      const { getPayload } = await import('payload')
      const { default: config } = await import('@payload-config')
      const p = await getPayload({ config })
      const r = await p.delete({
        collection: 'orders',
        where: { createdAt: { less_than: new Date(Date.now() - 90 * DAY).toISOString() } },
        overrideAccess: true,
      })
      if (r.docs.length) p.logger.info(`Đã xoá ${r.docs.length} đơn quá 90 ngày`)
    } catch (e) {
      console.error('Lỗi dọn đơn cũ', e)
    }
  }
  setTimeout(cleanup, 60_000)
  setInterval(cleanup, DAY)
}
