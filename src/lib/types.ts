export type Category = '餐飲' | '交通' | '購物' | '住宿' | '景點' | '其他'
export type PaymentMethod = '現金' | '信用卡' | 'IC卡' | '行動支付'
export type Region = '那霸' | '恩納' | '本部' | '名護' | '石垣' | '宮古島' | '其他'

export const CATEGORIES: Category[] = ['餐飲', '交通', '購物', '住宿', '景點', '其他']
export const PAYMENT_METHODS: PaymentMethod[] = ['現金', '信用卡', 'IC卡', '行動支付']
export const REGIONS: Region[] = ['那霸', '恩納', '本部', '名護', '石垣', '宮古島', '其他']

export const CATEGORY_COLORS: Record<Category, string> = {
  餐飲: 'bg-orange-100 text-orange-700',
  交通: 'bg-blue-100 text-blue-700',
  購物: 'bg-pink-100 text-pink-700',
  住宿: 'bg-purple-100 text-purple-700',
  景點: 'bg-green-100 text-green-700',
  其他: 'bg-gray-100 text-gray-700',
}

export const CATEGORY_ICONS: Record<Category, string> = {
  餐飲: '🍜',
  交通: '🚃',
  購物: '🛍️',
  住宿: '🏨',
  景點: '🗺️',
  其他: '💴',
}

export interface Receipt {
  id?: string
  url?: string
  項目: string
  店名: string
  日期: string
  金額JPY: number
  金額TWD: number
  類別: Category
  付款方式: PaymentMethod
  地區: Region
  AI辨識: boolean
  備註: string
}

export interface AnalyzeResult {
  店名: string
  項目: string
  金額JPY: number
  類別: Category
  日期?: string | null
  備註: string
}

export interface Settings {
  exchangeRate: number
  dailyBudgetJPY: number
  tripStartDate: string
  tripEndDate: string
  defaultRegion: Region
}
