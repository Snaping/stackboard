import { memo } from 'react'
import type { Stock } from '../types'
import { formatPrice, formatChange, formatPercent, formatVolume } from '../utils/format'
import { Sparkline } from './Sparkline'

interface Props {
  stock: Stock
  index: number
  flashState: 'up' | 'down' | undefined
}

export const StockRow = memo(function StockRow({ stock, index, flashState }: Props) {
  const colorClass = stock.changePercent > 0 ? 'up' : stock.changePercent < 0 ? 'down' : 'neutral'

  return (
    <tr className={`stock-row ${colorClass}`}>
      <td className="col-index">{index}</td>
      <td className="col-symbol">{stock.symbol}</td>
      <td className="col-name">{stock.name}</td>
      <td className={`col-price ${flashState ? `flash-${flashState}` : ''}`}>
        {formatPrice(stock.price)}
      </td>
      <td className={`col-change ${colorClass}`}>
        {formatChange(stock.change)}
      </td>
      <td className={`col-percent ${colorClass}`}>
        {formatPercent(stock.changePercent)}
      </td>
      <td className="col-volume">{formatVolume(stock.volume)}</td>
      <td className="col-high">{formatPrice(stock.high)}</td>
      <td className="col-low">{formatPrice(stock.low)}</td>
      <td className="col-spark">
        <Sparkline data={stock.history} positive={stock.changePercent >= 0} />
      </td>
    </tr>
  )
})
