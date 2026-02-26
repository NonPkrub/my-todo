import React, { useState } from 'react'

const WEEKDAY_SHORT = { monday: 'M', tuesday: 'T', wednesday: 'W', thursday: 'Th', friday: 'F', saturday: 'Sa', sunday: 'Su' }

export default function TaskCard({ task, onToggle, onDelete }) {
  const [confirming, setConfirming] = useState(false)

  const handleDelete = () => {
    if (confirming) {
      onDelete(task.id)
    } else {
      setConfirming(true)
      setTimeout(() => setConfirming(false), 2500)
    }
  }

  return (
    <div className={`glass-light rounded-xl px-5 py-4 fade-in group transition-all duration-200 hover:border-sage/20 ${task.completed ? 'opacity-50' : ''}`}
      data-testid="task-card">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          className="checkbox-custom mt-0.5"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          aria-label={`Toggle ${task.title}`}
        />
        <div className="flex-1 min-w-0">
          <p className={`font-body text-sm leading-relaxed ${task.completed ? 'line-through text-ash' : 'text-ink-100'}`}>
            {task.title}
          </p>
          {task.description && (
            <p className="text-xs text-ash mt-1 leading-relaxed">{task.description}</p>
          )}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full border ${
              task.task_type === 'daily'
                ? 'border-sage/30 text-sage bg-jade/10'
                : 'border-mist/20 text-mist bg-stone/40'
            }`}>
              {task.task_type === 'daily' ? '毎日' : task.task_type}
            </span>
            {task.custom_days?.map((d) => (
              <span key={d} className="text-xs px-1.5 py-0.5 rounded border border-ash/20 text-ash">
                {WEEKDAY_SHORT[d] || d}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={handleDelete}
          className={`opacity-0 group-hover:opacity-100 text-xs px-2 py-1 rounded transition-all duration-150 ${
            confirming
              ? 'bg-red-900/40 text-red-300 border border-red-700/40 opacity-100'
              : 'text-ash hover:text-mist'
          }`}
          aria-label={confirming ? 'Confirm delete' : 'Delete task'}
        >
          {confirming ? '確認' : '×'}
        </button>
      </div>
    </div>
  )
}
