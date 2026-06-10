import type { Stock, SortConfig, FilterConfig } from '../types'
import { exportCSV, exportJSON, saveSnapshot, loadSnapshot, listSnapshots } from '../utils/export'

interface Props {
  stocks: Stock[]
  sort: SortConfig
  filter: FilterConfig
  onApplySnapshot: (s: SortConfig, f: FilterConfig) => void
}

export function ExportMenu({ stocks, sort, filter, onApplySnapshot }: Props) {
  const snapshots = listSnapshots()

  const handleSave = () => {
    const name = prompt('Snapshot name:')
    if (name) {
      saveSnapshot(name, sort, filter)
    }
  }

  const handleLoad = (name: string) => {
    const snap = loadSnapshot(name)
    if (snap) {
      onApplySnapshot(snap.sort, snap.filter)
    }
  }

  return (
    <div className="export-menu">
      <button className="terminal-btn" onClick={() => exportCSV(stocks)}>
        EXPORT CSV
      </button>
      <button className="terminal-btn" onClick={() => exportJSON(stocks)}>
        EXPORT JSON
      </button>
      <button className="terminal-btn" onClick={handleSave}>
        SAVE SNAPSHOT
      </button>
      {snapshots.length > 0 && (
        <div className="snapshot-list">
          <span className="snapshot-label">SNAPSHOTS:</span>
          {snapshots.map(s => (
            <button
              key={s.name}
              className="terminal-btn snapshot-btn"
              onClick={() => handleLoad(s.name)}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
