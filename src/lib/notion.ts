import type { Receipt } from './types'

const BASE = 'https://api.notion.com/v1'
const DB_ID = process.env.NOTION_DATABASE_ID!
const TOKEN = process.env.NOTION_TOKEN!

const headers = {
  Authorization: `Bearer ${TOKEN}`,
  'Content-Type': 'application/json',
  'Notion-Version': '2022-06-28',
}

export async function getReceipts(): Promise<Receipt[]> {
  const res = await fetch(`${BASE}/databases/${DB_ID}/query`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      sorts: [{ property: '日期', direction: 'descending' }],
      page_size: 100,
    }),
    cache: 'no-store',
  })

  if (!res.ok) throw new Error(`Notion query failed: ${res.status}`)
  const data = await res.json()

  return data.results.map((page: any) => {
    const p = page.properties
    return {
      id: page.id,
      url: page.url,
      項目: p.項目?.title?.[0]?.text?.content ?? '',
      店名: p.店名?.rich_text?.[0]?.text?.content ?? '',
      日期: p.日期?.date?.start ?? '',
      金額JPY: p['金額JPY']?.number ?? 0,
      金額TWD: p['金額TWD']?.number ?? 0,
      類別: p.類別?.select?.name ?? '其他',
      付款方式: p.付款方式?.select?.name ?? '現金',
      地區: p.地區?.select?.name ?? '其他',
      AI辨識: p.AI辨識?.checkbox ?? false,
      備註: p.備註?.rich_text?.[0]?.text?.content ?? '',
    } as Receipt
  })
}

export async function createReceipt(receipt: Omit<Receipt, 'id' | 'url'>): Promise<void> {
  const res = await fetch(`${BASE}/pages`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      parent: { database_id: DB_ID },
      properties: {
        項目: { title: [{ text: { content: receipt.項目 } }] },
        店名: { rich_text: [{ text: { content: receipt.店名 } }] },
        日期: { date: { start: receipt.日期 } },
        金額JPY: { number: receipt.金額JPY },
        金額TWD: { number: receipt.金額TWD },
        類別: { select: { name: receipt.類別 } },
        付款方式: { select: { name: receipt.付款方式 } },
        地區: { select: { name: receipt.地區 } },
        AI辨識: { checkbox: receipt.AI辨識 },
        備註: { rich_text: [{ text: { content: receipt.備註 } }] },
      },
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Notion create failed: ${res.status} ${err}`)
  }
}
