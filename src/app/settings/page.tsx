'use client'

import { useState, useEffect } from 'react'
import { getSettings, saveSettings, DEFAULT_SETTINGS } from '@/lib/settings'
import type { Region } from '@/lib/types'
import { REGIONS } from '@/lib/types'

export default function SettingsPage() {
  const [form, setForm] = useState(DEFAULT_SETTINGS)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setForm(getSettings())
  }, [])

  function handleSave() {
    saveSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="p-4 space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-bold text-slate-800">⚙️ 設定</h1>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-4">
        <h2 className="text-sm font-semibold text-slate-700">行程設定</h2>

        <Field label="出發日期">
          <input
            type="date"
            className="inp"
            value={form.tripStartDate}
            onChange={(e) => setForm({ ...form, tripStartDate: e.target.value })}
          />
        </Field>

        <Field label="回程日期">
          <input
            type="date"
            className="inp"
            value={form.tripEndDate}
            onChange={(e) => setForm({ ...form, tripEndDate: e.target.value })}
          />
        </Field>

        <Field label="預設地區">
          <select
            className="inp"
            value={form.defaultRegion}
            onChange={(e) => setForm({ ...form, defaultRegion: e.target.value as Region })}
          >
            {REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-4">
        <h2 className="text-sm font-semibold text-slate-700">預算 & 匯率</h2>

        <Field label="每日預算（JPY）">
          <input
            type="number"
            className="inp"
            value={form.dailyBudgetJPY}
            onChange={(e) => setForm({ ...form, dailyBudgetJPY: Number(e.target.value) })}
          />
        </Field>

        <Field label="JPY → TWD 匯率">
          <input
            type="number"
            step="0.001"
            className="inp"
            value={form.exchangeRate}
            onChange={(e) => setForm({ ...form, exchangeRate: Number(e.target.value) })}
          />
          <p className="text-xs text-slate-400 mt-1">
            ¥1,000 ≈ NT${Math.round(1000 * form.exchangeRate).toLocaleString()}
          </p>
        </Field>
      </div>

      <button
        onClick={handleSave}
        className={`w-full py-3 rounded-xl font-semibold transition-colors ${
          saved ? 'bg-green-500 text-white' : 'bg-sky-500 text-white'
        }`}
      >
        {saved ? '✓ 已儲存' : '儲存設定'}
      </button>

      <div className="bg-slate-100 rounded-2xl p-4 text-xs text-slate-500 space-y-1">
        <p className="font-semibold text-slate-600">資料說明</p>
        <p>• 消費記錄儲存於 Notion 資料庫</p>
        <p>• AI 辨識透過 OpenRouter 呼叫 Gemini 2.0 Flash 模型</p>
        <p>• 匯率手動設定，不自動更新</p>
      </div>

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
