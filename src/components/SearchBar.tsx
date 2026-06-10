interface Props {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: Props) {
  return (
    <div className="search-bar">
      <span className="search-prompt">&gt; SEARCH:</span>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Symbol or name..."
        className="search-input"
        spellCheck={false}
      />
      {value && (
        <button className="search-clear" onClick={() => onChange('')}>
          [x]
        </button>
      )}
    </div>
  )
}
