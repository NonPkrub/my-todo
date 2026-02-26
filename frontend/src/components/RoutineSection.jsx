import { useState } from 'react'
import TaskItem from './TaskItem'

export default function RoutineSection({ tasks, onDone, onPin, onDelete }) {
  const [collapsed, setCollapsed] = useState(false)

  const done  = tasks.filter(t => t.completed).length
  const total = tasks.length

  return (
    <section className="mb-5">
      {/* Header */}
      <button
        className="w-full flex items-center gap-2 mb-3 group"
        onClick={() => setCollapsed(c => !c)}
      >
        <span className="text-base">🌿</span>
        <h2 className="text-sm font-semibold" style={{ color: '#6b5c57', fontFamily: 'Prompt,sans-serif' }}>
          Routine ประจำวัน
        </h2>
        {total > 0 && (
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#f0e8e0', color: '#a08880' }}>
            {done}/{total}
          </span>
        )}
        <span
          className="ml-auto text-xs transition-transform duration-200"
          style={{ color: '#c0b0aa', transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)', display: 'inline-block' }}
        >
          ▾
        </span>
      </button>

      {!collapsed && (
        <div className="space-y-2">
          {tasks.length === 0 && (
            <p className="text-xs text-center py-4" style={{ color: '#c0b0aa' }}>
              ยังไม่มี routine — เพิ่มงานประเภท "ทุกวัน" ได้เลย
            </p>
          )}
          {tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              variant="routine"
              onDone={onDone}
              onPin={onPin}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  )
}
