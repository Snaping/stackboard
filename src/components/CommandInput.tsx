import { useState, useRef, useEffect } from 'react'
import type { CommandResult } from '../types'

interface Props {
  history: CommandResult[]
  onExecute: (cmd: string) => void
  onNavigate: (dir: 'up' | 'down') => string
}

export function CommandInput({ history, onExecute, onNavigate }: Props) {
  const [input, setInput] = useState('')
  const [expanded, setExpanded] = useState(true)
  const outputRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [history])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onExecute(input)
      setInput('')
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setInput(onNavigate('up'))
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setInput(onNavigate('down'))
    }
  }

  return (
    <div className={`command-panel ${expanded ? 'expanded' : 'collapsed'}`}>
      <div className="command-title" onClick={() => setExpanded(!expanded)}>
        <span>{expanded ? '\u25bc' : '\u25b6'} TERMINAL</span>
        <span className="command-hint">Type &quot;help&quot; for commands</span>
      </div>
      {expanded && (
        <>
          <div className="command-output" ref={outputRef}>
            {history.map((item, i) => (
              <div key={i} className="command-entry">
                <div className="command-input-line">
                  <span className="cmd-prompt">$</span> {item.command}
                </div>
                <div className={`command-result ${item.isError ? 'error' : ''}`}>
                  {item.output}
                </div>
              </div>
            ))}
          </div>
          <div className="command-input-row">
            <span className="cmd-prompt">$</span>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="cmd-input"
              placeholder="Enter command..."
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </>
      )}
    </div>
  )
}
