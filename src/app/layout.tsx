import type { Metadata, Viewport } from 'next'
import './globals.css'
import BottomNav from '@/components/BottomNav'

export const metadata: Metadata = {
  title: '沖繩收據記錄',
  description: '2025 沖繩旅遊消費追蹤',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW" className="h-full">
      <body className="min-h-full bg-slate-50">
        <main className="max-w-lg mx-auto pb-safe">{children}</main>
        <BottomNav />
      </body>
    </html>
  )
}
