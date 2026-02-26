export default function FilterBar({ filter, setFilter }) {
  const filters = [
    { value: '', label: 'ทั้งหมด', emoji: '🌸' },
    { value: 'daily', label: 'ทุกวัน', emoji: '☀️' },
    { value: 'custom', label: 'กำหนดเอง', emoji: '🗓️' },
  ]
  return (
    <div className="flex gap-2 mb-4" data-testid="filter-bar">
      {filters.map(f => (
        <button
          key={f.value}
          onClick={() => setFilter(f.value)}
          data-testid={`filter-${f.value || 'all'}`}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
          style={filter === f.value
            ? { background: 'linear-gradient(135deg,#f9c6d0,#e8a0b0)', color: 'white', boxShadow: '0 2px 8px rgba(232,160,176,0.35)' }
            : { background: 'rgba(255,255,255,0.7)', color: '#a08880', border: '1.5px solid #ede5de' }
          }
        >
          <span>{f.emoji}</span>
          <span>{f.label}</span>
        </button>
      ))}
    </div>
  )
}
