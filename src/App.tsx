import { useMemo } from 'react'
import { useStocks } from './hooks/useStocks'
import { useTerminal } from './hooks/useTerminal'
import { TerminalHeader } from './components/TerminalHeader'
import { SearchBar } from './components/SearchBar'
import { ExportMenu } from './components/ExportMenu'
import { StockTable } from './components/StockTable'
import { CommandInput } from './components/CommandInput'
import './App.css'

export default function App() {
  const {
    stocks, allStocks, sort, filter,
    toggleSort, setSearch, setExpression,
    resetAll, setSort, setFilter, applySnapshot,
    changedCells,
  } = useStocks()

  const terminalActions = useMemo(() => ({
    toggleSort, setSearch, setExpression,
    resetAll, setSort, setFilter, applySnapshot,
  }), [toggleSort, setSearch, setExpression, resetAll, setSort, setFilter, applySnapshot])

  const { history, execute, navigateHistory } = useTerminal(stocks, terminalActions)

  return (
    <div className="terminal">
      <div className="scanline" />
      <TerminalHeader stockCount={allStocks.length} filteredCount={stocks.length} />
      <div className="toolbar">
        <SearchBar value={filter.search} onChange={setSearch} />
        <ExportMenu
          stocks={stocks}
          sort={sort}
          filter={filter}
          onApplySnapshot={applySnapshot}
        />
      </div>
      {filter.expression && (
        <div className="active-filter">
          <span>FILTER: {filter.expression}</span>
          <button className="terminal-btn-sm" onClick={() => setExpression('')}>[clear]</button>
        </div>
      )}
      <StockTable
        stocks={stocks}
        sort={sort}
        onSort={toggleSort}
        changedCells={changedCells}
      />
      <CommandInput
        history={history}
        onExecute={execute}
        onNavigate={navigateHistory}
      />
    </div>
  )
}
