'use client'

import { useEffect, useState } from 'react'
import type { Receipt, Category } from '@/lib/types'
import { CATEGORY_ICONS, CATEGORY_COLORS, CATEGORIES } from '@/lib/types'

export default function HistoryPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [loading, setLoading] = useState(true)
  const [filterCat, setFilterCat] = useState<Category | '全部'>('全部')

  useEffect(() => {
    fetch('/api/notion')
      .then((r) => r.json())
      .then((data) => {
        setReceipts(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = filterCat === '全部' ? receipts : receipts.filter((r) => r.類別 === filterCat)
  const total = filtered.reduce((sum, r) => sum + r.金額JPY, 0)

  // Group by date
  const groups: Record<string, Receipt[]> = {}
  for (const r of filtered) {
    const date = r.日期 || '未知日期'
    if (!groups[date]) groups[date] = []
    groups[date].push(r)
  }
  const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a))

  return (
    <div className="p-4 space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-bold text-slate-800">📋 消費記錄</h1>
        <p className="text-sm text-slate-500 mt-0.5">共 {filtered.length} 筆 · ¥{total.toLocaleString()}</p>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {(['全部', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filterCat === cat
                ? 'bg-sky-500 text-white'
                : 'bg-white text-slate-500 border border-slate-200'
            }`}
          >
            {cat !== '全部' && CATEGORY_ICONS[cat]} {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-400 text-center py-8">載入中…</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-8">沒有記錄</p>
      ) : (
        <div className="space-y-4">
          {sortedDates.map((date) => {
            const dayTotal = groups[date].reduce((s, r) => s + r.金額JPY, 0)
            return (
              <div key={date}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold text-slate-500">{date}</span>
                  <span className="text-xs text-slate-400">¥{dayTotal.toLocaleString()}</span>
                </div>
                <div className="bg-white rounded-2xl shadow-sm divide-y divide-slate-50">
                  {groups[date].map((r) => (
                    <div key={r.id} className="flex items-center gap-3 p-3">
                      <span className="text-xl">{CATEGORY_ICONS[r.類別 as Category] ?? '💴'}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-medium text-slate-800 truncate">{r.項目}</p>
                          {r.AI辨識 && (
                            <span className="text-xs bg-sky-100 text-sky-600 px-1 rounded">AI</span>
                          )}
                        </div>
                        <div className="flex gap-2 mt-0.5">
                          {r.店名 && <p className="text-xs text-slate-400 truncate">{r.店名}</p>}
                          <span className={`text-xs px-1.5 rounded ${CATEGORY_COLORS[r.類別 as Category] ?? 'bg-gray-100 text-gray-600'}`}>
                            {r.地區}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-slate-800">¥{r.金額JPY.toLocaleString()}</p>
                        <p className="text-xs text-slate-400">NT${r.金額TWD.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
