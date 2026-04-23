import type { Settings } from './types'

export const DEFAULT_SETTINGS: Settings = {
  exchangeRate: 0.217,
  dailyBudgetJPY: 8000,
  tripStartDate: '2025-05-01',
  tripEndDate: '2025-05-07',
  defaultRegion: '那霸',
}

export function getSettings(): Settings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS
  try {
    const stored = localStorage.getItem('okinawa-settings')
    if (stored) return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) }
  } catch {}
  return DEFAULT_SETTINGS
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem('okinawa-settings', JSON.stringify(settings))
}

export function jpyToTwd(jpy: number, rate: number): number {
  return Math.round(jpy * rate)
}
