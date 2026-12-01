'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/** TV ở quầy tự lấy lại giá/món hết mỗi N giây, không cần ai bấm. */
export function AutoRefresh({ seconds = 30 }: { seconds?: number }) {
  const router = useRouter()
  useEffect(() => {
    const t = setInterval(() => router.refresh(), seconds * 1000)
    return () => clearInterval(t)
  }, [router, seconds])
  return null
}
