import type { AnalyzeResult } from './types'

const MODEL = 'google/gemini-2.0-flash-001'

export async function analyzeReceipt(imageBase64: string): Promise<AnalyzeResult> {
  const prompt = `你是日本收據辨識助手。分析這張日本收據圖片，以 JSON 格式回傳：

{
  "店名": "店名（日文原文）",
  "項目": "消費摘要（繁體中文，例如：午餐、便利商店、計程車）",
  "金額JPY": 最終實際支付總金額（整數，日圓），
  "類別": "只能是：餐飲、交通、購物、住宿、景點、其他 其中一個",
  "日期": "YYYY-MM-DD 格式，若看不清楚則 null",
  "備註": "稅別或特殊項目說明，若無則空字串"
}

類別判斷規則：食堂/餐廳/便利商店食品→餐飲，電車/巴士/計程車→交通，超市/百貨/藥妝→購物，飯店→住宿，門票→景點。
只回傳 JSON，不要其他文字。`

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            {
              type: 'image_url',
              image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
            },
          ],
        },
      ],
      response_format: { type: 'json_object' },
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`OpenRouter: ${response.status} ${err}`)
  }

  const data = await response.json()
  const content = data.choices[0].message.content
  return JSON.parse(content) as AnalyzeResult
}
