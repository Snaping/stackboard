import { useState, useEffect } from 'react'
import { formatTime } from '../utils/format'

interface Props {
  stockCount: number
  filteredCount: number
}

export function TerminalHeader({ stockCount, filteredCount }: Props) {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="terminal-header">
      <div className="header-left">
        <span className="header-logo">STACKBOARD</span>
        <span className="header-version">v1.0</span>
        <span className="header-separator">|</span>
        <span className="header-status">
          <span className="status-dot" />
          LIVE
        </span>
      </div>
      <div className="header-center">
        <span className="header-label">STOCKS:</span>
        <span className="header-value">{filteredCount}/{stockCount}</span>
        <span className="header-separator">|</span>
        <span className="header-label">UPDATE:</span>
        <span className="header-value">1s</span>
      </div>
      <div className="header-right">
        <span className="header-time">{formatTime(time)}</span>
        <span className="header-date">{time.toLocaleDateString('zh-CN')}</span>
      </div>
    </div>
  )
}
