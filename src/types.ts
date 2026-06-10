export interface Stock {
  symbol: string
  name: string
  price: number
  prevPrice: number
  open: number
  high: number
  low: number
  change: number
  changePercent: number
  volume: number
  history: number[]
}

export type SortField = 'symbol' | 'name' | 'price' | 'change' | 'changePercent' | 'volume' | 'high' | 'low'
export type SortDirection = 'asc' | 'desc' | null

export interface SortConfig {
  field: SortField | null
  direction: SortDirection
}

export interface FilterConfig {
  search: string
  expression: string
}

export interface Snapshot {
  name: string
  timestamp: number
  sort: SortConfig
  filter: FilterConfig
}

export interface CommandResult {
  command: string
  output: string
  isError: boolean
}
