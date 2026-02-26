import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import RoutineSection from '../components/RoutineSection'

const task = {
  id: '1', title: 'ออกกำลังกาย', task_type: 'daily',
  priority: 'medium', duration_min: 30, is_focus: false,
  streak: 7, completed: false, done_dates: []
}

describe('RoutineSection', () => {
  it('renders routine tasks', () => {
    render(<RoutineSection tasks={[task]} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('ออกกำลังกาย')).toBeInTheDocument()
  })

  it('shows progress count', () => {
    render(<RoutineSection tasks={[task]} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('0/1')).toBeInTheDocument()
  })

  it('collapses on header click', () => {
    render(<RoutineSection tasks={[task]} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    fireEvent.click(screen.getByText('Routine ประจำวัน'))
    expect(screen.queryByText('ออกกำลังกาย')).not.toBeInTheDocument()
  })

  it('shows empty state when no tasks', () => {
    render(<RoutineSection tasks={[]} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/ยังไม่มี routine/)).toBeInTheDocument()
  })
})
