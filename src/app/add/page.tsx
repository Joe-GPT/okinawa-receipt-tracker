'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSettings, jpyToTwd } from '@/lib/settings'
import type { Category, PaymentMethod, Region } from '@/lib/types'
import { CATEGORIES, PAYMENT_METHODS, REGIONS } from '@/lib/types'

export default function AddPage() {
  const router = useRouter()
  const s = getSettings()
  const today = new Date().toISOString().slice(0, 10)

  const [form, setForm] = useState({
    項目: '',
    店名: '',
    日期: today,
    金額JPY: '',
    類別: '餐飲' as Category,
    付款方式: '現金' as PaymentMethod,
    地區: s.defaultRegion as Region,
    備註: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.項目 || !form.金額JPY) {
      setError('請填寫項目和金額')
      return
    }
    setSaving(true)
    try {
      const jpy = Number(form.金額JPY)
      await fetch('/api/notion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          金額JPY: jpy,
          金額TWD: jpyToTwd(jpy, s.exchangeRate),
          AI辨識: false,
        }),
      })
      router.push('/')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const jpy = Number(form.金額JPY) || 0

  return (
    <div className="p-4 space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-bold text-slate-800">✏️ 手動輸入</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <Field label="項目 *">
          <input
            className="inp"
            placeholder="例：午餐、藥妝"
            value={form.項目}
            onChange={(e) => setForm({ ...form, 項目: e.target.value })}
          />
        </Field>

        <Field label="店名">
          <input
            className="inp"
            placeholder="例：ドン・キホーテ"
            value={form.店名}
            onChange={(e) => setForm({ ...form, 店名: e.target.value })}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="日期">
            <input
              type="date"
              className="inp"
              value={form.日期}
              onChange={(e) => setForm({ ...form, 日期: e.target.value })}
            />
          </Field>
          <Field label="金額（JPY）*">
            <input
              type="number"
              className="inp"
              placeholder="0"
              value={form.金額JPY}
              onChange={(e) => setForm({ ...form, 金額JPY: e.target.value })}
            />
          </Field>
        </div>

        {jpy > 0 && (
          <p className="text-xs text-slate-400">
            ≈ NT${jpyToTwd(jpy, s.exchangeRate).toLocaleString()}（匯率 {s.exchangeRate}）
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Field label="類別">
            <select className="inp" value={form.類別} onChange={(e) => setForm({ ...form, 類別: e.target.value as Category })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="付款方式">
            <select className="inp" value={form.付款方式} onChange={(e) => setForm({ ...form, 付款方式: e.target.value as PaymentMethod })}>
              {PAYMENT_METHODS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </Field>
        </div>

        <Field label="地區">
          <select className="inp" value={form.地區} onChange={(e) => setForm({ ...form, 地區: e.target.value as Region })}>
            {REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>

        <Field label="備註">
          <input
            className="inp"
            placeholder="選填"
            value={form.備註}
            onChange={(e) => setForm({ ...form, 備註: e.target.value })}
          />
        </Field>

        {error && <p className="text-xs text-red-500">⚠️ {error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-sky-500 text-white rounded-xl py-3 font-semibold disabled:opacity-50"
        >
          {saving ? '儲存中…' : '儲存'}
        </button>
      </form>

      <style jsx>{`
        .inp {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 0.5rem;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          color: #1e293b;
          background: #f8fafc;
          outline: none;
        }
        .inp:focus {
          border-color: #38bdf8;
          background: white;
        }
      `}</style>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-slate-500 mb-1">{label}</label>
      {children}
    </div>
  )
}
