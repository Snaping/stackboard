import type { Stock, Snapshot, SortConfig, FilterConfig } from '../types'

export function exportCSV(stocks: Stock[]): void {
  const headers = ['Symbol', 'Name', 'Price', 'Change', 'Change%', 'Volume', 'Open', 'High', 'Low']
  const rows = stocks.map(s => [
    s.symbol, s.name, s.price, s.change, s.changePercent + '%',
    s.volume, s.open, s.high, s.low,
  ])
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  download(csv, 'stackboard-export.csv', 'text/csv')
}

export function exportJSON(stocks: Stock[]): void {
  const data = stocks.map(s => ({
    symbol: s.symbol,
    name: s.name,
    price: s.price,
    change: s.change,
    changePercent: s.changePercent,
    volume: s.volume,
    open: s.open,
    high: s.high,
    low: s.low,
  }))
  const json = JSON.stringify(data, null, 2)
  download(json, 'stackboard-export.json', 'application/json')
}

function download(content: string, filename: string, mime: string): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const SNAPSHOT_KEY = 'stackboard-snapshots'

export function saveSnapshot(name: string, sort: SortConfig, filter: FilterConfig): void {
  const snapshots = listSnapshots()
  const existing = snapshots.findIndex(s => s.name === name)
  const snap: Snapshot = { name, timestamp: Date.now(), sort, filter }
  if (existing >= 0) {
    snapshots[existing] = snap
  } else {
    snapshots.push(snap)
  }
  localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshots))
}

export function loadSnapshot(name: string): Snapshot | null {
  const snapshots = listSnapshots()
  return snapshots.find(s => s.name === name) ?? null
}

export function listSnapshots(): Snapshot[] {
  try {
    const data = localStorage.getItem(SNAPSHOT_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function deleteSnapshot(name: string): boolean {
  const snapshots = listSnapshots()
  const filtered = snapshots.filter(s => s.name !== name)
  if (filtered.length === snapshots.length) return false
  localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(filtered))
  return true
}
