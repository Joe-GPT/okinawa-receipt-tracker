'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getSettings } from '@/lib/settings'
import type { Receipt, Category } from '@/lib/types'
import { CATEGORY_ICONS, CATEGORIES } from '@/lib/types'

export default function Dashboard() {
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

  const s = getSettings()
  const totalJPY = receipts.reduce((sum, r) => sum + r.金額JPY, 0)
  const totalTWD = receipts.reduce((sum, r) => sum + r.金額TWD, 0)

  const today = new Date().toISOString().slice(0, 10)
  const todayJPY = receipts.filter((r) => r.日期 === today).reduce((sum, r) => sum + r.金額JPY, 0)
  const budgetPct = Math.min((todayJPY / s.dailyBudgetJPY) * 100, 100)

  const tripStart = new Date(s.tripStartDate)
  const tripEnd = new Date(s.tripEndDate)
  const now = new Date()
  const dayNum = Math.floor((now.getTime() - tripStart.getTime()) / 86400000) + 1
  const tripDays = Math.floor((tripEnd.getTime() - tripStart.getTime()) / 86400000) + 1
  const inTrip = dayNum >= 1 && dayNum <= tripDays

  const byCategory = CATEGORIES.map((cat) => ({
    cat,
    total: receipts.filter((r) => r.類別 === cat).reduce((sum, r) => sum + r.金額JPY, 0),
  })).filter((x) => x.total > 0).sort((a, b) => b.total - a.total)

  const recent = receipts.slice(0, 5)

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-xl font-bold text-slate-800">🏝️ 沖繩旅遊 2025</h1>
          <p className="text-sm text-slate-500">
            {inTrip ? `第 ${dayNum} 天 / 共 ${tripDays} 天` : `${s.tripStartDate} 出發`}
          </p>
        </div>
        <Link href="/settings" className="text-2xl">⚙️</Link>
      </div>

      {/* Total card */}
      <div className="bg-gradient-to-r from-sky-500 to-cyan-400 rounded-2xl p-5 text-white shadow">
        <p className="text-sm opacity-80">總消費</p>
        <p className="text-3xl font-bold mt-1">¥{totalJPY.toLocaleString()}</p>
        <p className="text-sm opacity-80 mt-1">≈ NT${totalTWD.toLocaleString()}</p>
      </div>

      {/* Today's budget */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-slate-700">今日預算</span>
          <span className="text-sm text-slate-500">
            ¥{todayJPY.toLocaleString()} / ¥{s.dailyBudgetJPY.toLocaleString()}
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all ${
              budgetPct >= 100 ? 'bg-red-400' : budgetPct >= 80 ? 'bg-amber-400' : 'bg-sky-400'
            }`}
            style={{ width: `${budgetPct}%` }}
          />
        </div>
        <p className="text-xs text-slate-400 mt-1">
          {budgetPct >= 100
            ? '⚠️ 已超出預算'
            : `剩餘 ¥${(s.dailyBudgetJPY - todayJPY).toLocaleString()}`}
        </p>
      </div>

      {/* Category breakdown */}
      {byCategory.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">分類消費</h2>
          <div className="space-y-2">
            {byCategory.map(({ cat, total }) => (
              <div key={cat} className="flex items-center gap-2">
                <span className="text-base w-6">{CATEGORY_ICONS[cat]}</span>
                <span className="text-sm text-slate-600 w-12">{cat}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-sky-400"
                    style={{ width: `${(total / totalJPY) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-slate-500 w-20 text-right">¥{total.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent entries */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-sm font-semibold text-slate-700">最近記錄</h2>
          <Link href="/history" className="text-xs text-sky-500">查看全部</Link>
        </div>
        {loading ? (
          <p className="text-sm text-slate-400 text-center py-4">載入中…</p>
        ) : recent.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-3xl mb-2">🧾</p>
            <p className="text-sm text-slate-400">還沒有記錄</p>
            <Link
              href="/scan"
              className="mt-3 inline-block bg-sky-500 text-white text-sm px-4 py-2 rounded-full"
            >
              掃描第一張收據
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recent.map((r) => (
              <div key={r.id} className="flex items-center gap-3">
                <span className="text-xl">{CATEGORY_ICONS[r.類別 as Category] ?? '💴'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{r.項目}</p>
                  <p className="text-xs text-slate-400">{r.店名 || r.日期}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-800">¥{r.金額JPY.toLocaleString()}</p>
                  {r.AI辨識 && <span className="text-xs text-sky-400">AI</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/scan"
          className="bg-sky-500 text-white rounded-2xl p-4 text-center shadow"
        >
          <div className="text-2xl mb-1">📷</div>
          <div className="text-sm font-medium">掃描收據</div>
        </Link>
        <Link
          href="/add"
          className="bg-white text-slate-700 rounded-2xl p-4 text-center shadow-sm border border-slate-100"
        >
          <div className="text-2xl mb-1">✏️</div>
          <div className="text-sm font-medium">手動輸入</div>
        </Link>
      </div>
    </div>
  )
}
