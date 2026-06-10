import type { Stock, SortConfig, SortField } from '../types'
import { StockRow } from './StockRow'

interface Props {
  stocks: Stock[]
  sort: SortConfig
  onSort: (field: SortField) => void
  changedCells: Map<string, 'up' | 'down'>
}

const COLUMNS: { field: SortField | null; label: string; className: string }[] = [
  { field: null, label: '#', className: 'col-index' },
  { field: 'symbol', label: 'SYMBOL', className: 'col-symbol' },
  { field: 'name', label: 'NAME', className: 'col-name' },
  { field: 'price', label: 'PRICE', className: 'col-price' },
  { field: 'change', label: 'CHG', className: 'col-change' },
  { field: 'changePercent', label: 'CHG%', className: 'col-percent' },
  { field: 'volume', label: 'VOLUME', className: 'col-volume' },
  { field: 'high', label: 'HIGH', className: 'col-high' },
  { field: 'low', label: 'LOW', className: 'col-low' },
  { field: null, label: 'TREND', className: 'col-spark' },
]

function getSortIndicator(sort: SortConfig, field: SortField | null): string {
  if (!field || sort.field !== field) return ''
  return sort.direction === 'asc' ? ' \u25b2' : ' \u25bc'
}

export function StockTable({ stocks, sort, onSort, changedCells }: Props) {
  return (
    <div className="table-container">
      <table className="stock-table">
        <thead>
          <tr>
            {COLUMNS.map(col => (
              <th
                key={col.label}
                className={`${col.className} ${col.field ? 'sortable' : ''}`}
                onClick={() => col.field && onSort(col.field)}
              >
                {col.label}{getSortIndicator(sort, col.field)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stocks.map((stock, i) => (
            <StockRow
              key={stock.symbol}
              stock={stock}
              index={i + 1}
              flashState={changedCells.get(stock.symbol)}
            />
          ))}
          {stocks.length === 0 && (
            <tr>
              <td colSpan={10} className="empty-row">
                No stocks match current filters
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
