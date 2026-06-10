import { useState, useCallback } from 'react'
import type { Stock, SortField, SortConfig, FilterConfig, CommandResult } from '../types'
import { exportCSV, exportJSON, saveSnapshot, loadSnapshot, listSnapshots, deleteSnapshot } from '../utils/export'

interface TerminalActions {
  toggleSort: (field: SortField) => void
  setSearch: (s: string) => void
  setExpression: (e: string) => void
  resetAll: () => void
  setSort: (s: SortConfig) => void
  setFilter: (f: FilterConfig) => void
  applySnapshot: (s: SortConfig, f: FilterConfig) => void
}

export function useTerminal(
  stocks: Stock[],
  actions: TerminalActions,
) {
  const [history, setHistory] = useState<CommandResult[]>([])
  const [cmdHistory, setCmdHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  const addResult = useCallback((command: string, output: string, isError = false) => {
    setHistory(prev => [...prev.slice(-49), { command, output, isError }])
  }, [])

  const execute = useCallback((input: string) => {
    const trimmed = input.trim()
    if (!trimmed) return

    setCmdHistory(prev => [...prev, trimmed])
    setHistoryIndex(-1)

    const parts = trimmed.toLowerCase().split(/\s+/)
    const cmd = parts[0]

    switch (cmd) {
      case 'sort': {
        const fieldMap: Record<string, SortField> = {
          price: 'price', name: 'name', symbol: 'symbol',
          change: 'changePercent', volume: 'volume',
          high: 'high', low: 'low',
        }
        const field = fieldMap[parts[1]]
        if (field) {
          actions.toggleSort(field)
          addResult(trimmed, `Sorted by ${parts[1]}`)
        } else {
          addResult(trimmed, `Unknown field: ${parts[1]}. Available: price, name, symbol, change, volume, high, low`, true)
        }
        break
      }
      case 'filter': {
        const expr = parts.slice(1).join(' ')
        if (expr) {
          actions.setExpression(expr)
          addResult(trimmed, `Filter applied: ${expr}`)
        } else {
          addResult(trimmed, 'Usage: filter <field><op><value>  (e.g., filter price>100)', true)
        }
        break
      }
      case 'search': {
        const q = parts.slice(1).join(' ')
        actions.setSearch(q)
        addResult(trimmed, q ? `Searching: ${q}` : 'Search cleared')
        break
      }
      case 'reset': {
        actions.resetAll()
        addResult(trimmed, 'All filters and sorting reset')
        break
      }
      case 'export': {
        if (parts[1] === 'csv') {
          exportCSV(stocks)
          addResult(trimmed, 'Exported to CSV')
        } else if (parts[1] === 'json') {
          exportJSON(stocks)
          addResult(trimmed, 'Exported to JSON')
        } else {
          addResult(trimmed, 'Usage: export csv | export json', true)
        }
        break
      }
      case 'snapshot': {
        const sub = parts[1]
        const name = parts.slice(2).join(' ') || 'default'
        if (sub === 'save') {
          const currentSort: SortConfig = { field: null, direction: null }
          const currentFilter: FilterConfig = { search: '', expression: '' }
          saveSnapshot(name, currentSort, currentFilter)
          addResult(trimmed, `Snapshot "${name}" saved`)
        } else if (sub === 'load') {
          const snap = loadSnapshot(name)
          if (snap) {
            actions.applySnapshot(snap.sort, snap.filter)
            addResult(trimmed, `Snapshot "${name}" loaded`)
          } else {
            addResult(trimmed, `Snapshot "${name}" not found`, true)
          }
        } else if (sub === 'list') {
          const snaps = listSnapshots()
          if (snaps.length === 0) {
            addResult(trimmed, 'No snapshots saved')
          } else {
            const list = snaps.map(s => `  ${s.name} (${new Date(s.timestamp).toLocaleString()})`).join('\n')
            addResult(trimmed, `Saved snapshots:\n${list}`)
          }
        } else if (sub === 'delete') {
          if (deleteSnapshot(name)) {
            addResult(trimmed, `Snapshot "${name}" deleted`)
          } else {
            addResult(trimmed, `Snapshot "${name}" not found`, true)
          }
        } else {
          addResult(trimmed, 'Usage: snapshot save|load|list|delete [name]', true)
        }
        break
      }
      case 'clear': {
        setHistory([])
        break
      }
      case 'help': {
        addResult(trimmed, [
          'Available commands:',
          '  sort <field>           Sort by field (price, name, symbol, change, volume, high, low)',
          '  filter <expr>          Filter stocks (e.g., filter price>100, filter change>0)',
          '  search <query>         Search by symbol or name',
          '  reset                  Reset all filters and sorting',
          '  export csv|json        Export current view',
          '  snapshot save [name]   Save current layout',
          '  snapshot load [name]   Load saved layout',
          '  snapshot list          List all snapshots',
          '  snapshot delete [name] Delete a snapshot',
          '  clear                  Clear terminal output',
          '  help                   Show this help',
        ].join('\n'))
        break
      }
      default:
        addResult(trimmed, `Unknown command: ${cmd}. Type "help" for available commands.`, true)
    }
  }, [stocks, actions, addResult])

  const navigateHistory = useCallback((direction: 'up' | 'down'): string => {
    if (cmdHistory.length === 0) return ''
    if (direction === 'up') {
      const newIndex = historyIndex === -1 ? cmdHistory.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(newIndex)
      return cmdHistory[newIndex]
    } else {
      if (historyIndex === -1) return ''
      const newIndex = historyIndex + 1
      if (newIndex >= cmdHistory.length) {
        setHistoryIndex(-1)
        return ''
      }
      setHistoryIndex(newIndex)
      return cmdHistory[newIndex]
    }
  }, [cmdHistory, historyIndex])

  return { history, execute, navigateHistory }
}
