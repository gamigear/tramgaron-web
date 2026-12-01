/** Giờ mở cửa dạng "HH:MM". Hỗ trợ khung qua nửa đêm (vd 18:00–01:00). */
export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export const inSlot = (minutes: number, open: string, close: string) => {
  const o = toMin(open)
  const c = toMin(close)
  return c > o ? minutes >= o && minutes <= c : minutes >= o || minutes <= c
}

/** "11:00–13:00" hoặc "11:00-13:00" → [open, close]; sai định dạng trả null */
export const parseWindow = (s?: string | null): [string, string] | null => {
  const m = s?.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/)
  return m ? [m[1].padStart(5, '0'), m[2].padStart(5, '0')] : null
}

/** Giờ và thứ hiện tại ở Việt Nam */
export const nowVN = () => {
  const d = new Date(Date.now() + 7 * 3600_000)
  return { date: d.toISOString().slice(0, 10), day: String(d.getUTCDay()), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() }
}
