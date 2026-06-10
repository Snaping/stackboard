import type { Stock } from './types'

const STOCK_DEFS: { symbol: string; name: string; basePrice: number }[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', basePrice: 198.50 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', basePrice: 175.30 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', basePrice: 420.80 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', basePrice: 185.60 },
  { symbol: 'TSLA', name: 'Tesla Inc.', basePrice: 248.90 },
  { symbol: 'META', name: 'Meta Platforms', basePrice: 510.20 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', basePrice: 880.50 },
  { symbol: 'JPM', name: 'JPMorgan Chase', basePrice: 198.40 },
  { symbol: 'V', name: 'Visa Inc.', basePrice: 280.10 },
  { symbol: 'JNJ', name: 'Johnson & Johnson', basePrice: 156.30 },
  { symbol: 'WMT', name: 'Walmart Inc.', basePrice: 165.80 },
  { symbol: 'PG', name: 'Procter & Gamble', basePrice: 162.50 },
  { symbol: 'MA', name: 'Mastercard Inc.', basePrice: 458.90 },
  { symbol: 'UNH', name: 'UnitedHealth', basePrice: 528.40 },
  { symbol: 'HD', name: 'Home Depot', basePrice: 348.60 },
  { symbol: 'DIS', name: 'Walt Disney', basePrice: 112.30 },
  { symbol: 'BAC', name: 'Bank of America', basePrice: 35.80 },
  { symbol: 'ADBE', name: 'Adobe Inc.', basePrice: 552.70 },
  { symbol: 'CRM', name: 'Salesforce Inc.', basePrice: 265.40 },
  { symbol: 'NFLX', name: 'Netflix Inc.', basePrice: 628.90 },
  { symbol: 'AMD', name: 'AMD Inc.', basePrice: 168.20 },
  { symbol: 'INTC', name: 'Intel Corp.', basePrice: 31.50 },
  { symbol: 'PYPL', name: 'PayPal Holdings', basePrice: 62.80 },
  { symbol: 'CSCO', name: 'Cisco Systems', basePrice: 50.20 },
  { symbol: 'ORCL', name: 'Oracle Corp.', basePrice: 128.60 },
  { symbol: '600519', name: '贵州茅台', basePrice: 1688.00 },
  { symbol: '000858', name: '五粮液', basePrice: 148.50 },
  { symbol: '601318', name: '中国平安', basePrice: 48.60 },
  { symbol: '000333', name: '美的集团', basePrice: 62.30 },
  { symbol: '600036', name: '招商银行', basePrice: 35.80 },
  { symbol: '002594', name: '比亚迪', basePrice: 268.50 },
  { symbol: '601899', name: '紫金矿业', basePrice: 16.80 },
  { symbol: '600900', name: '长江电力', basePrice: 28.50 },
  { symbol: '000001', name: '平安银行', basePrice: 11.20 },
  { symbol: '600276', name: '恒瑞医药', basePrice: 48.90 },
  { symbol: '002415', name: '海康威视', basePrice: 32.60 },
  { symbol: '601012', name: '隆基绿能', basePrice: 22.40 },
  { symbol: '300750', name: '宁德时代', basePrice: 198.60 },
  { symbol: '002475', name: '立讯精密', basePrice: 35.80 },
  { symbol: '600887', name: '伊利股份', basePrice: 28.90 },
  { symbol: 'BABA', name: 'Alibaba Group', basePrice: 78.50 },
  { symbol: 'BIDU', name: 'Baidu Inc.', basePrice: 108.30 },
  { symbol: 'PDD', name: 'PDD Holdings', basePrice: 128.90 },
  { symbol: 'NIO', name: 'NIO Inc.', basePrice: 5.80 },
  { symbol: 'LI', name: 'Li Auto Inc.', basePrice: 32.40 },
  { symbol: 'XPEV', name: 'XPeng Inc.', basePrice: 9.60 },
  { symbol: 'JD', name: 'JD.com Inc.', basePrice: 28.50 },
  { symbol: 'COIN', name: 'Coinbase Global', basePrice: 225.30 },
  { symbol: 'SQ', name: 'Block Inc.', basePrice: 72.80 },
  { symbol: 'UBER', name: 'Uber Technologies', basePrice: 68.40 },
]

function randomWalk(price: number): number {
  const volatility = 0.005
  const change = price * volatility * (Math.random() * 2 - 1)
  return Math.max(0.01, price + change)
}

function initStock(def: { symbol: string; name: string; basePrice: number }): Stock {
  const jitter = def.basePrice * 0.02 * (Math.random() * 2 - 1)
  const open = +(def.basePrice + jitter).toFixed(2)
  let price = open
  const history: number[] = [open]

  for (let i = 0; i < 19; i++) {
    price = randomWalk(price)
    history.push(+price.toFixed(2))
  }

  price = +price.toFixed(2)
  const change = +(price - open).toFixed(2)
  const changePercent = +((change / open) * 100).toFixed(2)
  const high = +Math.max(...history).toFixed(2)
  const low = +Math.min(...history).toFixed(2)
  const volume = Math.floor(Math.random() * 50000000) + 1000000

  return {
    symbol: def.symbol,
    name: def.name,
    price,
    prevPrice: price,
    open,
    high,
    low,
    change,
    changePercent,
    volume,
    history,
  }
}

let stocks: Stock[] = STOCK_DEFS.map(initStock)

export function getStocks(): Stock[] {
  return stocks.map(s => ({ ...s, history: [...s.history] }))
}

export function tick(): Stock[] {
  stocks = stocks.map(stock => {
    const prevPrice = stock.price
    const newPrice = +randomWalk(stock.price).toFixed(2)
    const change = +(newPrice - stock.open).toFixed(2)
    const changePercent = +((change / stock.open) * 100).toFixed(2)
    const high = +Math.max(stock.high, newPrice).toFixed(2)
    const low = +Math.min(stock.low, newPrice).toFixed(2)
    const volume = stock.volume + Math.floor(Math.random() * 100000)
    const history = [...stock.history.slice(-19), newPrice]

    return {
      ...stock,
      price: newPrice,
      prevPrice,
      change,
      changePercent,
      high,
      low,
      volume,
      history,
    }
  })
  return getStocks()
}
