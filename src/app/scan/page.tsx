'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { getSettings, jpyToTwd } from '@/lib/settings'
import type { AnalyzeResult, Category, PaymentMethod, Region } from '@/lib/types'
import { CATEGORIES, PAYMENT_METHODS, REGIONS } from '@/lib/types'

type FormData = {
  項目: string
  店名: string
  日期: string
  金額JPY: number
  類別: Category
  付款方式: PaymentMethod
  地區: Region
  備註: string
}

export default function ScanPage() {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState<FormData | null>(null)

  const s = getSettings()

  function handleFile(file: File) {
    const reader = new FileReader()
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string
      setPreview(dataUrl)
      setError('')
      setAnalyzing(true)

      try {
        const base64 = dataUrl.split(',')[1]
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64 }),
        })
        const data: AnalyzeResult = await res.json()
        if (!res.ok) throw new Error((data as any).error || '辨識失敗')

        setForm({
          項目: data.項目 || '',
          店名: data.店名 || '',
          日期: data.日期 || new Date().toISOString().slice(0, 10),
          金額JPY: data.金額JPY || 0,
          類別: (data.類別 as Category) || '其他',
          付款方式: s.defaultRegion ? '現金' : '現金',
          地區: s.defaultRegion,
          備註: data.備註 || '',
        })
      } catch (e: any) {
        setError(e.message)
      } finally {
        setAnalyzing(false)
      }
    }
    reader.readAsDataURL(file)
  }

  async function handleSave() {
    if (!form) return
    setSaving(true)
    try {
      const twd = jpyToTwd(form.金額JPY, s.exchangeRate)
      await fetch('/api/notion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, 金額TWD: twd, AI辨識: true }),
      })
      router.push('/')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-bold text-slate-800">📷 掃描收據</h1>
      </div>

      {/* Upload area */}
      {!preview && (
        <div
          className="border-2 border-dashed border-sky-300 rounded-2xl p-8 text-center cursor-pointer bg-sky-50 active:bg-sky-100"
          onClick={() => fileRef.current?.click()}
        >
          <div className="text-5xl mb-3">🧾</div>
          <p className="text-slate-600 font-medium">點擊拍照或上傳收據</p>
          <p className="text-xs text-slate-400 mt-1">支援 JPG、PNG、HEIC</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </div>
      )}

      {/* Preview */}
      {preview && (
        <div className="relative">
          <img src={preview} alt="收據預覽" className="w-full rounded-2xl object-contain max-h-64 bg-black" />
          <button
            onClick={() => { setPreview(null); setForm(null); setError('') }}
            className="absolute top-2 right-2 bg-black/50 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm"
          >
            ✕
          </button>
        </div>
      )}

      {/* Analyzing indicator */}
      {analyzing && (
        <div className="bg-sky-50 rounded-2xl p-4 text-center">
          <div className="text-2xl mb-2 animate-pulse">🤖</div>
          <p className="text-sm text-sky-600 font-medium">AI 辨識中…</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3">
          <p className="text-sm text-red-600">⚠️ {error}</p>
        </div>
      )}

      {/* Edit form after analysis */}
      {form && (
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-slate-700">確認資料</h2>

          <Field label="項目">
            <input
              className="input"
              value={form.項目}
              onChange={(e) => setForm({ ...form, 項目: e.target.value })}
            />
          </Field>

          <Field label="店名">
            <input
              className="input"
              value={form.店名}
              onChange={(e) => setForm({ ...form, 店名: e.target.value })}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="日期">
              <input
                type="date"
                className="input"
                value={form.日期}
                onChange={(e) => setForm({ ...form, 日期: e.target.value })}
              />
            </Field>
            <Field label="金額（JPY）">
              <input
                type="number"
                className="input"
                value={form.金額JPY}
                onChange={(e) => setForm({ ...form, 金額JPY: Number(e.target.value) })}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="類別">
              <select className="input" value={form.類別} onChange={(e) => setForm({ ...form, 類別: e.target.value as Category })}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="付款方式">
              <select className="input" value={form.付款方式} onChange={(e) => setForm({ ...form, 付款方式: e.target.value as PaymentMethod })}>
                {PAYMENT_METHODS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
          </div>

          <Field label="地區">
            <select className="input" value={form.地區} onChange={(e) => setForm({ ...form, 地區: e.target.value as Region })}>
              {REGIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>

          <Field label="備註">
            <input
              className="input"
              value={form.備註}
              onChange={(e) => setForm({ ...form, 備註: e.target.value })}
            />
          </Field>

          <div className="pt-1 text-xs text-slate-400">
            TWD 換算：¥{form.金額JPY.toLocaleString()} × {s.exchangeRate} = NT${jpyToTwd(form.金額JPY, s.exchangeRate).toLocaleString()}
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-sky-500 text-white rounded-xl py-3 font-semibold disabled:opacity-50"
          >
            {saving ? '儲存中…' : '確認儲存'}
          </button>
        </div>
      )}

      <style jsx>{`
        .input {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 0.5rem;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          color: #1e293b;
          background: #f8fafc;
          outline: none;
        }
        .input:focus {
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
