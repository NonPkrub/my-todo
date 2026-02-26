import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import FocusSection from '../components/FocusSection'

const task = {
  id: '1', title: 'ส่งรายงาน', description: '', task_type: 'daily',
  priority: 'high', duration_min: 30, is_focus: true,
  streak: 3, completed: false, done_dates: []
}

describe('FocusSection', () => {
  it('renders focus tasks', () => {
    render(<FocusSection tasks={[task]} suggested={[]} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('ส่งรายงาน')).toBeInTheDocument()
  })

  it('shows count 1/3', () => {
    render(<FocusSection tasks={[task]} suggested={[]} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('1/3')).toBeInTheDocument()
  })

  it('shows suggested when no focus', () => {
    render(<FocusSection tasks={[]} suggested={[task]} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('ส่งรายงาน')).toBeInTheDocument()
    expect(screen.getByText(/แนะนำ/)).toBeInTheDocument()
  })
})
