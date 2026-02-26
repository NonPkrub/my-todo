import { useState } from 'react'
import { useTasks } from './hooks/useTasks'
import FocusSection    from './components/FocusSection'
import RoutineSection  from './components/RoutineSection'
import WeeklyInsight   from './components/WeeklyInsight'
import TaskModal       from './components/TaskModal'
import QuickCapture    from './components/QuickCapture'

// Falling petal decoration
const PETALS = Array.from({ length: 7 }, (_, i) => ({
  left: `${8 + i * 13}%`,
  animationDuration: `${7 + (i % 3) * 2}s`,
  animationDelay: `${i * 1.4}s`,
  width: `${8 + (i % 3) * 3}px`,
  height: `${8 + (i % 3) * 3}px`,
}))

function todayTH() {
  return new Date().toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' })
}

export default function App() {
  const { today, insight, loading, addTask, doneTask, pinTask, removeTask } = useTasks()
  const [showModal, setShowModal] = useState(false)

  const allToday   = [...today.focus, ...today.routines]
  const doneCount  = allToday.filter(t => t.completed).length
  const totalCount = allToday.length
  const pct        = totalCount ? Math.round((doneCount / totalCount) * 100) : 0

  return (
    <div className="min-h-screen relative pb-24">
      {/* petals */}
      {PETALS.map((p, i) => <div key={i} className="petal" style={p} />)}

      {/* top accent bar */}
      <div className="h-1 w-full sticky top-0 z-30" style={{ background: 'linear-gradient(90deg,#f9c6d0,#d4cce8,#b5c9a1,#f9c6d0)' }} />

      <div className="max-w-lg mx-auto px-4 py-8 relative" style={{ zIndex: 2 }}>

        {/* ── Header ── */}
        <div className="mb-7">
          <p className="text-xs mb-0.5" style={{ color: '#b0a090' }}>{todayTH()}</p>
          <div className="flex items-end justify-between">
            <h1 className="text-2xl font-light" style={{ fontFamily: 'Prompt,sans-serif', color: '#2d2420', letterSpacing: '-0.3px' }}>
              ทำสิ่งดีดี 🌸
            </h1>
            <button
              onClick={() => setShowModal(true)}
              className="btn-primary text-xs px-4 py-2"
              data-testid="add-task-btn"
            >
              + เพิ่มรายการ
            </button>
          </div>
        </div>

        {/* ── Today progress pill ── */}
        {totalCount > 0 && (
          <div className="washi-card p-3.5 mb-5 flex items-center gap-3">
            <div className="flex-1">
              <div className="flex justify-between text-xs mb-1.5" style={{ color: '#a08880' }}>
                <span>ความคืบหน้าวันนี้</span>
                <span className="font-semibold" style={{ color: '#c4619a' }}>{doneCount}/{totalCount}</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#ede5de' }}>
                <div className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#f9c6d0,#e8a0b0)' }} />
              </div>
            </div>
            {pct === 100 && <span className="text-lg">🎉</span>}
          </div>
        )}

        {loading ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-2 animate-pulse">🌸</div>
            <p className="text-sm" style={{ color: '#a08880' }}>กำลังโหลด...</p>
          </div>
        ) : (
          <>
            {/* ── Focus Section ── */}
            <FocusSection
              tasks={today.focus}
              suggested={today.suggested}
              onDone={doneTask}
              onPin={pinTask}
              onDelete={removeTask}
            />

            {/* ── Weekly Insight ── */}
            <WeeklyInsight insight={insight} />

            {/* ── Routine Section ── */}
            <RoutineSection
              tasks={today.routines}
              onDone={doneTask}
              onPin={pinTask}
              onDelete={removeTask}
            />

            {/* ── Empty state ── */}
            {totalCount === 0 && !loading && (
              <div className="text-center py-14">
                <div className="text-5xl mb-3">🍵</div>
                <p className="text-base font-medium mb-1" style={{ color: '#6b5c57' }}>ยังไม่มีรายการ</p>
                <p className="text-sm" style={{ color: '#a08880' }}>กด + เพิ่มรายการ หรือกด N บนคีย์บอร์ด</p>
              </div>
            )}
          </>
        )}

        <div className="mt-10 text-center">
          <p className="text-xs" style={{ color: '#d4c4be' }}>Productive Todo ✿ ทุกวันคือโอกาสใหม่</p>
        </div>
      </div>

      {/* Quick capture FAB */}
      <QuickCapture onSave={addTask} />

      {/* Full modal */}
      {showModal && <TaskModal onClose={() => setShowModal(false)} onSave={addTask} />}
    </div>
  )
}
