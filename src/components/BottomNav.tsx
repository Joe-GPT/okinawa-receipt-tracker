'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/', label: '首頁', icon: '🏠' },
  { href: '/scan', label: '掃描', icon: '📷' },
  { href: '/add', label: '新增', icon: '✏️' },
  { href: '/history', label: '記錄', icon: '📋' },
  { href: '/stats', label: '統計', icon: '📊' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50">
      <div className="flex max-w-lg mx-auto">
        {NAV_ITEMS.map(({ href, label, icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center py-2 gap-0.5 text-xs transition-colors ${
                active ? 'text-sky-600' : 'text-slate-400'
              }`}
            >
              <span className="text-xl">{icon}</span>
              <span className={active ? 'font-semibold' : ''}>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
