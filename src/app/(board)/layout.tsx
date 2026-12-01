import { Baloo_2 } from 'next/font/google'
import React from 'react'

import './board.css'

const display = Baloo_2({ subsets: ['vietnamese', 'latin'], weight: ['600', '700', '800'], variable: '--font-display' })

export const metadata = { title: 'Bảng menu · Trạm Gà Ròn', robots: { index: false } }

export default function BoardLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={display.variable}>
      <body>{children}</body>
    </html>
  )
}
