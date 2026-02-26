import { useState, useRef, useEffect } from 'react'

export default function QuickCapture({ onSave }) {
  const [open, setOpen]   = useState(false)
  const [title, setTitle] = useState('')
  const inputRef          = useRef(null)

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50)
  }, [open])

  // keyboard shortcut: N to open
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'n' && !open && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault()
        setOpen(true)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    await onSave({ title: title.trim(), task_type: 'daily', priority: 'medium', duration_min: 30 })
    setTitle('')
    setOpen(false)
  }

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-xl flex items-center justify-center text-2xl transition-all hover:scale-110 active:scale-95 z-40"
          style={{ background: 'linear-gradient(135deg,#f9c6d0,#e8a0b0)', boxShadow: '0 4px 20px rgba(232,160,176,0.5)' }}
          title="เพิ่มด่วน (กด N)"
          data-testid="quick-capture-btn"
        >
          +
        </button>
      )}

      {/* Quick input bar */}
      {open && (
        <div
          className="fixed bottom-0 left-0 right-0 z-50 p-4"
          style={{ background: 'rgba(253,246,238,0.95)', backdropFilter: 'blur(12px)', borderTop: '1px solid rgba(212,169,106,0.2)', boxShadow: '0 -4px 24px rgba(45,36,32,0.1)' }}
        >
          <form onSubmit={handleSubmit} className="max-w-lg mx-auto flex gap-2 items-center">
            <span className="text-lg">🌸</span>
            <input
              ref={inputRef}
              className="washi-input flex-1"
              placeholder="จดด่วน... แล้วค่อยจัดภายหลัง (Esc เพื่อปิด)"
              value={title}
              onChange={e => setTitle(e.target.value)}
              data-testid="quick-input"
            />
            <button type="submit" className="btn-primary px-5 py-2.5 text-sm whitespace-nowrap">
              บันทึก
            </button>
          </form>
        </div>
      )}
    </>
  )
}
