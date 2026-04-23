'use client'

import { useEffect, useState } from 'react'
import type { Receipt, Category, Region } from '@/lib/types'
import { CATEGORY_ICONS, CATEGORIES, REGIONS } from '@/lib/types'

export default function StatsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/notion')
      .then((r) => r.json())
      .then((data) => {
        setReceipts(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const total = receipts.reduce((s, r) => s + r.金額JPY, 0)

  const byCategory = CATEGORIES.map((cat) => ({
    cat,
    total: receipts.filter((r) => r.類別 === cat).reduce((s, r) => s + r.金額JPY, 0),
    count: receipts.filter((r) => r.類別 === cat).length,
  })).filter((x) => x.total > 0).sort((a, b) => b.total - a.total)

  const byRegion = REGIONS.map((reg) => ({
    reg,
    total: receipts.filter((r) => r.地區 === reg).reduce((s, r) => s + r.金額JPY, 0),
    count: receipts.filter((r) => r.地區 === reg).length,
  })).filter((x) => x.total > 0).sort((a, b) => b.total - a.total)

  // Group by date for daily chart
  const byDay: Record<string, number> = {}
  for (const r of receipts) {
    if (r.日期) byDay[r.日期] = (byDay[r.日期] || 0) + r.金額JPY
  }
  const dayEntries = Object.entries(byDay).sort(([a], [b]) => a.localeCompare(b))
  const maxDay = Math.max(...dayEntries.map(([, v]) => v), 1)

  if (loading) return <p className="text-sm text-slate-400 text-center py-8">載入中…</p>

  return (
    <div className="p-4 space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-bold text-slate-800">📊 統計分析</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          共 {receipts.length} 筆 · ¥{total.toLocaleString()} JPY
        </p>
      </div>

      {receipts.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-8">沒有記錄可以統計</p>
      ) : (
        <>
          {/* By Category */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-700 mb-3">分類消費</h2>
            <div className="space-y-3">
              {byCategory.map(({ cat, total: catTotal, count }) => (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span>{CATEGORY_ICONS[cat]}</span>
                      <span className="text-sm text-slate-700">{cat}</span>
                      <span className="text-xs text-slate-400">({count} 筆)</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-800">¥{catTotal.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-sky-400"
                      style={{ width: `${(catTotal / total) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 text-right">
                    {((catTotal / total) * 100).toFixed(1)}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* By Region */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-700 mb-3">地區消費</h2>
            <div className="space-y-3">
              {byRegion.map(({ reg, total: regTotal, count }) => (
                <div key={reg}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-700">📍 {reg}</span>
                      <span className="text-xs text-slate-400">({count} 筆)</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-800">¥{regTotal.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-cyan-400"
                      style={{ width: `${(regTotal / total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Daily chart */}
          {dayEntries.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-700 mb-3">每日消費</h2>
              <div className="space-y-2">
                {dayEntries.map(([date, amount]) => (
                  <div key={date} className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 w-20 shrink-0">{date.slice(5)}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-4 relative">
                      <div
                        className="h-4 rounded-full bg-amber-400 flex items-center pl-2"
                        style={{ width: `${(amount / maxDay) * 100}%`, minWidth: '1rem' }}
                      />
                    </div>
                    <span className="text-xs text-slate-600 w-20 text-right shrink-0">
                      ¥{amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
