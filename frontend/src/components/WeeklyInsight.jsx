import { useState } from 'react'

const DAY_TH = ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา']

function getDayIndex(dateStr) {
  // 0=Mon ... 6=Sun
  const d = new Date(dateStr)
  return (d.getDay() + 6) % 7
}

export default function WeeklyInsight({ insight }) {
  const [expanded, setExpanded] = useState(false)
  if (!insight) return null

  const { week, daily_rate, weekly_pct, best_streak, tasks } = insight

  return (
    <section className="mb-5">
      <button
        className="w-full flex items-center gap-2 mb-3"
        onClick={() => setExpanded(e => !e)}
      >
        <span className="text-base">📊</span>
        <h2 className="text-sm font-semibold" style={{ color: '#6b5c57', fontFamily: 'Prompt,sans-serif' }}>
          สัปดาห์นี้
        </h2>
        <span
          className="text-xs px-2 py-0.5 rounded-full font-semibold ml-1"
          style={{ background: weekly_pct >= 70 ? 'rgba(181,201,161,0.3)' : 'rgba(249,198,208,0.3)', color: weekly_pct >= 70 ? '#508050' : '#c46090' }}
        >
          {weekly_pct}%
        </span>
        {best_streak > 0 && (
          <span className="text-xs" style={{ color: '#e07030' }}>🔥 {best_streak} วันติด</span>
        )}
        <span
          className="ml-auto text-xs transition-transform duration-200"
          style={{ color: '#c0b0aa', transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)', display: 'inline-block' }}
        >
          ▾
        </span>
      </button>

      {/* Dot calendar — always visible */}
      <div className="washi-card p-4">
        {/* Day labels */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {week.map((d, i) => (
            <div key={d} className="text-center text-xs" style={{ color: '#c0b0aa' }}>
              {DAY_TH[getDayIndex(d)]}
            </div>
          ))}
        </div>

        {/* Rate dots */}
        <div className="grid grid-cols-7 gap-1 mb-3">
          {week.map(d => {
            const rate = daily_rate[d] ?? 0
            const isToday = d === new Date().toISOString().slice(0, 10)
            return (
              <div key={d} className="flex flex-col items-center gap-1">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all"
                  style={{
                    background: rate === 0
                      ? '#f0e8e0'
                      : rate === 100
                      ? 'linear-gradient(135deg,#b5c9a1,#80a870)'
                      : 'linear-gradient(135deg,#f9c6d0,#e8a0b0)',
                    color: rate === 0 ? '#c0b0aa' : 'white',
                    boxShadow: isToday ? '0 0 0 2px #e8a0b0' : undefined,
                  }}
                  title={`${d}: ${rate}%`}
                >
                  {rate === 0 ? '·' : rate === 100 ? '✓' : `${rate}`}
                </div>
              </div>
            )
          })}
        </div>

        {/* Progress bar */}
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#ede5de' }}>
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${weekly_pct}%`,
              background: weekly_pct >= 70
                ? 'linear-gradient(90deg,#b5c9a1,#80a870)'
                : 'linear-gradient(90deg,#f9c6d0,#e8a0b0)'
            }}
          />
        </div>
        <p className="text-xs text-right mt-1" style={{ color: '#a08880' }}>
          {weekly_pct >= 70 ? '🌸 ยอดเยี่ยมมาก!' : weekly_pct >= 40 ? '✨ ดีมาก ไปต่อได้เลย' : '💪 เริ่มต้นใหม่ได้เสมอ'}
        </p>
      </div>

      {/* Per-task detail — expandable */}
      {expanded && tasks?.length > 0 && (
        <div className="mt-2 space-y-1.5">
          {tasks.map(t => (
            <div key={t.id} className="washi-card px-3 py-2 flex items-center gap-3">
              <span className="text-xs flex-1 truncate" style={{ color: '#6b5c57' }}>{t.title}</span>
              {/* mini dot row */}
              <div className="flex gap-1">
                {week.map(d => (
                  <div
                    key={d}
                    className="w-3.5 h-3.5 rounded-full"
                    style={{ background: t.done_days?.includes(d) ? '#e8a0b0' : '#ede5de' }}
                    title={d}
                  />
                ))}
              </div>
              <span className="text-xs w-12 text-right" style={{ color: '#e07030' }}>
                {t.streak > 0 ? `🔥 ${t.streak}` : '—'}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
