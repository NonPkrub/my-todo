import StreakBadge from './StreakBadge'

const PRIORITY_DOT = {
  high:   { color: '#e05555', label: 'สำคัญมาก' },
  medium: { color: '#e09030', label: 'ปานกลาง' },
  low:    { color: '#60b060', label: 'ไม่เร่งด่วน' },
}

const DURATION_LABEL = { 15: '15 น.', 30: '30 น.', 60: '1 ชม.' }

export default function TaskItem({ task, variant = 'default', onDone, onPin, onDelete }) {
  const dot     = PRIORITY_DOT[task.priority] || PRIORITY_DOT.medium
  const isFocus = variant === 'focus'

  return (
    <div
      className="washi-card p-3.5 flex items-start gap-3 group"
      data-testid="task-item"
      style={{
        opacity: task.completed ? 0.6 : 1,
        borderLeft: isFocus ? `3px solid ${dot.color}` : undefined,
      }}
    >
      {/* Done circle */}
      <button
        onClick={() => onDone(task.id, task.completed)}
        className={`check-circle mt-0.5 flex-shrink-0 ${task.completed ? 'done' : ''}`}
        data-testid="task-toggle"
        aria-label="toggle task"
      >
        {task.completed && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p
            className={`text-sm font-medium leading-snug ${task.completed ? 'line-through' : ''}`}
            style={{ color: task.completed ? '#b0a0a0' : '#2d2420' }}
          >
            {task.title}
          </p>
          {task.streak > 0 && <StreakBadge streak={task.streak} />}
        </div>

        {task.description && (
          <p className="text-xs mt-0.5 truncate" style={{ color: '#a08880' }}>{task.description}</p>
        )}

        {/* Chips */}
        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
          {/* Priority dot */}
          <span className="flex items-center gap-1 text-xs" style={{ color: dot.color }}>
            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: dot.color }} />
            {dot.label}
          </span>

          {/* Duration */}
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#f0e8e0', color: '#a08880' }}>
            ⏱ {DURATION_LABEL[task.duration_min] || `${task.duration_min} น.`}
          </span>

          {/* Type */}
          <span className={`tag ${task.task_type === 'daily' ? 'tag-daily' : 'tag-custom'}`}>
            {task.task_type === 'daily' ? '☀️ ทุกวัน' : '🗓️ กำหนดเอง'}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center gap-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        {/* Pin / unpin focus */}
        <button
          onClick={() => onPin(task.id)}
          title={task.is_focus ? 'เอาออกจากโฟกัส' : 'ปักหมุดโฟกัส'}
          className="w-6 h-6 rounded-full flex items-center justify-center transition-all"
          style={{
            background: task.is_focus ? 'rgba(232,160,176,0.25)' : 'transparent',
            color: task.is_focus ? '#e8a0b0' : '#d0c0bc',
          }}
          data-testid="task-pin"
        >
          📌
        </button>

        {/* Delete */}
        <button
          onClick={() => onDelete(task.id)}
          className="w-6 h-6 rounded-full flex items-center justify-center transition-all"
          style={{ color: '#d4b0b0' }}
          onMouseEnter={e => e.currentTarget.style.color = '#e07070'}
          onMouseLeave={e => e.currentTarget.style.color = '#d4b0b0'}
          data-testid="task-delete"
          aria-label="delete task"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  )
}
