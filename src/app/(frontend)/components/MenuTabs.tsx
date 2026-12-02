'use client'

import { useState, type ReactNode } from 'react'

type Tab = { slug: string; name: string; icon: string }

/** Thanh danh mục dạng viên thuốc: bấm để đổi nhóm món hiện bên dưới (không tải lại trang). */
export function MenuTabs({ tabs, panels }: { tabs: Tab[]; panels: Record<string, ReactNode> }) {
  const [active, setActive] = useState(tabs[0]?.slug)
  return (
    <>
      <div className="pillbar" role="tablist" aria-label="Nhóm món">
        {tabs.map((t) => (
          <button
            key={t.slug}
            role="tab"
            aria-selected={active === t.slug}
            className={`pillbar__item${active === t.slug ? ' is-on' : ''}`}
            onClick={() => setActive(t.slug)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/brand/danh-muc/${t.icon}.webp`} alt="" width={52} height={52} />
            <span>{t.name}</span>
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.slug} role="tabpanel" hidden={active !== t.slug}>
          {panels[t.slug]}
        </div>
      ))}
    </>
  )
}
