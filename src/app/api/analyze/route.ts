import { NextRequest, NextResponse } from 'next/server'
import { analyzeReceipt } from '@/lib/openrouter'

export async function POST(req: NextRequest) {
  try {
    const { imageBase64 } = await req.json()
    if (!imageBase64) return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    const result = await analyzeReceipt(imageBase64)
    return NextResponse.json(result)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
