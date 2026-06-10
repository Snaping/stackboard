import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import type { Stock, SortConfig, SortField, SortDirection, FilterConfig } from '../types'
import { getStocks, tick } from '../mock'

function parseFilterExpression(expr: string, stocks: Stock[]): Stock[] {
  if (!expr.trim()) return stocks

  const match = expr.match(/^(\w+)\s*(>|<|>=|<=|==|!=)\s*(.+)$/)
  if (!match) return stocks

  const [, field, op, valStr] = match
  const val = parseFloat(valStr)
  if (isNaN(val)) return stocks

  const fieldMap: Record<string, keyof Stock> = {
    price: 'price', change: 'change', changepercent: 'changePercent',
    volume: 'volume', high: 'high', low: 'low', open: 'open',
  }
  const key = fieldMap[field.toLowerCase()]
  if (!key) return stocks

  return stocks.filter(s => {
    const v = s[key] as number
    switch (op) {
      case '>': return v > val
      case '<': return v < val
      case '>=': return v >= val
      case '<=': return v <= val
      case '==': return v === val
      case '!=': return v !== val
      default: return true
    }
  })
}

export function useStocks() {
  const [stocks, setStocks] = useState<Stock[]>(() => getStocks())
  const [sort, setSort] = useState<SortConfig>({ field: null, direction: null })
  const [filter, setFilter] = useState<FilterConfig>({ search: '', expression: '' })
  const [changedCells, setChangedCells] = useState<Map<string, 'up' | 'down'>>(new Map())
  const prevPricesRef = useRef<Map<string, number>>(new Map())

  useEffect(() => {
    const interval = setInterval(() => {
      const newStocks = tick()
      const changes = new Map<string, 'up' | 'down'>()

      newStocks.forEach(s => {
        const prev = prevPricesRef.current.get(s.symbol)
        if (prev !== undefined && prev !== s.price) {
          changes.set(s.symbol, s.price > prev ? 'up' : 'down')
        }
        prevPricesRef.current.set(s.symbol, s.price)
      })

      setStocks(newStocks)
      setChangedCells(changes)

      if (changes.size > 0) {
        setTimeout(() => setChangedCells(new Map()), 800)
      }
    }, 1000)

    // init prev prices
    stocks.forEach(s => prevPricesRef.current.set(s.symbol, s.price))

    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggleSort = useCallback((field: SortField) => {
    setSort(prev => {
      if (prev.field !== field) return { field, direction: 'desc' as SortDirection }
      if (prev.direction === 'desc') return { field, direction: 'asc' as SortDirection }
      return { field: null, direction: null }
    })
  }, [])

  const setSearch = useCallback((search: string) => {
    setFilter(prev => ({ ...prev, search }))
  }, [])

  const setExpression = useCallback((expression: string) => {
    setFilter(prev => ({ ...prev, expression }))
  }, [])

  const resetAll = useCallback(() => {
    setSort({ field: null, direction: null })
    setFilter({ search: '', expression: '' })
  }, [])

  const applySnapshot = useCallback((s: SortConfig, f: FilterConfig) => {
    setSort(s)
    setFilter(f)
  }, [])

  const processedStocks = useMemo(() => {
    let result = [...stocks]

    // search filter
    if (filter.search) {
      const q = filter.search.toUpperCase()
      result = result.filter(s =>
        s.symbol.toUpperCase().includes(q) || s.name.toUpperCase().includes(q)
      )
    }

    // expression filter
    if (filter.expression) {
      result = parseFilterExpression(filter.expression, result)
    }

    // sort
    if (sort.field && sort.direction) {
      const dir = sort.direction === 'asc' ? 1 : -1
      result.sort((a, b) => {
        const av = a[sort.field!]
        const bv = b[sort.field!]
        if (typeof av === 'string' && typeof bv === 'string') return av.localeCompare(bv) * dir
        return ((av as number) - (bv as number)) * dir
      })
    }

    return result
  }, [stocks, sort, filter])

  return {
    stocks: processedStocks,
    allStocks: stocks,
    sort, filter,
    toggleSort, setSearch, setExpression,
    resetAll, setSort, setFilter, applySnapshot,
    changedCells,
  }
}
