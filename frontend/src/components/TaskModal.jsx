import { useState } from 'react'

const DAYS = [
  { key: 'Monday', label: 'จ' }, { key: 'Tuesday', label: 'อ' },
  { key: 'Wednesday', label: 'พ' }, { key: 'Thursday', label: 'พฤ' },
  { key: 'Friday', label: 'ศ' }, { key: 'Saturday', label: 'ส' },
  { key: 'Sunday', label: 'อา' },
]

const PRIORITIES = [
  { value: 'high',   label: '🔴 สำคัญมาก' },
  { value: 'medium', label: '🟡 ปานกลาง' },
  { value: 'low',    label: '🟢 ไม่เร่งด่วน' },
]

const DURATIONS = [
  { value: 15, label: '⚡ 15 นาที' },
  { value: 30, label: '🕐 30 นาที' },
  { value: 60, label: '🕐 1 ชั่วโมง' },
]

export default function TaskModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    title: '', description: '',
    task_type: 'daily', custom_days: [],
    priority: 'medium', duration_min: 30,
  })

  const toggleDay = (day) => setForm(f => ({
    ...f,
    custom_days: f.custom_days.includes(day)
      ? f.custom_days.filter(d => d !== day)
      : [...f.custom_days, day]
  }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    await onSave(form)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 flex items-end sm:items-center justify-center z-50"
      style={{ background: 'rgba(45,36,32,0.3)', backdropFilter: 'blur(4px)' }}
      data-testid="modal-overlay"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full sm:max-w-md mx-0 sm:mx-4 animate-pop-in overflow-y-auto"
        style={{ background: '#fffaf6', borderRadius: '24px 24px 0 0', padding: '24px 24px 32px', boxShadow: '0 -4px 40px rgba(45,36,32,0.12)', maxHeight: '90vh' }}
      >
        <div className="w-10 h-1 rounded-full mx-auto mb-4" style={{ background: '#ede5de' }} />

        <div className="flex items-center gap-2 mb-5">
          <span className="text-lg">🌸</span>
          <h2 className="text-base font-semibold" style={{ fontFamily: 'Prompt,sans-serif', color: '#2d2420' }}>เพิ่มรายการใหม่</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#a08880' }}>ชื่อรายการ *</label>
            <input className="washi-input" placeholder="เช่น ออกกำลังกาย, อ่านหนังสือ..."
              value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              data-testid="task-title-input" autoFocus />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#a08880' }}>รายละเอียด</label>
            <textarea className="washi-input resize-none" rows={2} placeholder="รายละเอียดเพิ่มเติม..."
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: '#a08880' }}>ความสำคัญ</label>
            <div className="flex gap-2">
              {PRIORITIES.map(p => (
                <button key={p.value} type="button"
                  onClick={() => setForm(f => ({ ...f, priority: p.value }))}
                  className="flex-1 py-2 rounded-xl text-xs font-medium transition-all"
                  style={form.priority === p.value
                    ? { background: 'linear-gradient(135deg,#f9c6d0,#e8a0b0)', color: 'white', boxShadow: '0 2px 8px rgba(232,160,176,0.3)' }
                    : { background: '#f5ede8', color: '#a08880' }}
                  data-testid={`priority-${p.value}`}
                >{p.label}</button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: '#a08880' }}>เวลาที่ใช้</label>
            <div className="flex gap-2">
              {DURATIONS.map(d => (
                <button key={d.value} type="button"
                  onClick={() => setForm(f => ({ ...f, duration_min: d.value }))}
                  className="flex-1 py-2 rounded-xl text-xs font-medium transition-all"
                  style={form.duration_min === d.value
                    ? { background: 'linear-gradient(135deg,#d4cce8,#b4a8d8)', color: 'white' }
                    : { background: '#f5ede8', color: '#a08880' }}
                  data-testid={`duration-${d.value}`}
                >{d.label}</button>
              ))}
            </div>
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: '#a08880' }}>ประเภท</label>
            <div className="flex gap-2">
              {[{ value: 'daily', label: '☀️ ทุกวัน' }, { value: 'custom', label: '🗓️ กำหนดเอง' }].map(t => (
                <button key={t.value} type="button"
                  onClick={() => setForm(f => ({ ...f, task_type: t.value }))}
                  className="flex-1 py-2 rounded-xl text-sm font-medium transition-all"
                  style={form.task_type === t.value
                    ? { background: 'linear-gradient(135deg,#f9c6d0,#e8a0b0)', color: 'white' }
                    : { background: '#f5ede8', color: '#a08880' }}
                  data-testid={`type-${t.value}`}
                >{t.label}</button>
              ))}
            </div>
          </div>

          {/* Days */}
          {form.task_type === 'custom' && (
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: '#a08880' }}>เลือกวัน</label>
              <div className="flex gap-1.5">
                {DAYS.map(d => (
                  <button key={d.key} type="button" onClick={() => toggleDay(d.key)}
                    className="flex-1 h-9 rounded-xl text-xs font-semibold transition-all"
                    style={form.custom_days.includes(d.key)
                      ? { background: 'linear-gradient(135deg,#f9c6d0,#e8a0b0)', color: 'white' }
                      : { background: '#f5ede8', color: '#a08880' }}
                  >{d.label}</button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">ยกเลิก</button>
            <button type="submit" className="btn-primary flex-1" data-testid="submit-task">บันทึก 🌸</button>
          </div>
        </form>
      </div>
    </div>
  )
}
