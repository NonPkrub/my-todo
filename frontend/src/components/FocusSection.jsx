import TaskItem from './TaskItem'

export default function FocusSection({ tasks, suggested, onDone, onPin, onDelete }) {
  const hasFocus = tasks.length > 0

  return (
    <section className="mb-5">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-base">🎯</span>
        <h2 className="text-sm font-semibold" style={{ color: '#6b5c57', fontFamily: 'Prompt,sans-serif' }}>
          วันนี้โฟกัส
        </h2>
        <span className="text-xs ml-auto" style={{ color: '#c0b0aa' }}>
          {tasks.length}/3
        </span>
      </div>

      {hasFocus ? (
        <div className="space-y-2">
          {tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              variant="focus"
              onDone={onDone}
              onPin={onPin}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        /* No focus set — show suggested */
        <div>
          <div className="rounded-2xl p-3 mb-2" style={{ background: 'rgba(249,198,208,0.15)', border: '1px dashed rgba(232,160,176,0.4)' }}>
            <p className="text-xs text-center" style={{ color: '#c4a0a8' }}>
              📌 ยังไม่ได้เลือก — นี่คือที่แนะนำสำหรับวันนี้
            </p>
          </div>
          <div className="space-y-2">
            {suggested.slice(0, 3).map(task => (
              <TaskItem
                key={task.id}
                task={task}
                variant="suggested"
                onDone={onDone}
                onPin={onPin}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
