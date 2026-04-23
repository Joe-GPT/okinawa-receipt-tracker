import { NextRequest, NextResponse } from 'next/server'
import { getReceipts, createReceipt } from '@/lib/notion'

let cache: { data: unknown; at: number } | null = null
const CACHE_TTL = 3 * 60 * 1000

export async function GET() {
  try {
    if (cache && Date.now() - cache.at < CACHE_TTL) {
      return NextResponse.json(cache.data)
    }
    const receipts = await getReceipts()
    cache = { data: receipts, at: Date.now() }
    return NextResponse.json(receipts)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const receipt = await req.json()
    await createReceipt(receipt)
    cache = null
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
