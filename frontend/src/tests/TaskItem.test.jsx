import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import TaskItem from '../components/TaskItem'

const task = {
  id: '1', title: 'ออกกำลังกาย', description: 'วิ่ง 30 นาที',
  task_type: 'daily', priority: 'high', duration_min: 30,
  is_focus: false, streak: 5, completed: false, done_dates: []
}

describe('TaskItem', () => {
  it('renders task title', () => {
    render(<TaskItem task={task} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('ออกกำลังกาย')).toBeInTheDocument()
  })

  it('shows streak badge', () => {
    render(<TaskItem task={task} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/5/)).toBeInTheDocument()
  })

  it('calls onDone on toggle', () => {
    const onDone = vi.fn()
    render(<TaskItem task={task} onDone={onDone} onPin={vi.fn()} onDelete={vi.fn()} />)
    fireEvent.click(screen.getByTestId('task-toggle'))
    expect(onDone).toHaveBeenCalledWith('1', false)
  })

  it('calls onPin on pin click', () => {
    const onPin = vi.fn()
    render(<TaskItem task={task} onDone={vi.fn()} onPin={onPin} onDelete={vi.fn()} />)
    fireEvent.click(screen.getByTestId('task-pin'))
    expect(onPin).toHaveBeenCalledWith('1')
  })

  it('calls onDelete on delete click', () => {
    const onDelete = vi.fn()
    render(<TaskItem task={task} onDone={vi.fn()} onPin={vi.fn()} onDelete={onDelete} />)
    fireEvent.click(screen.getByTestId('task-delete'))
    expect(onDelete).toHaveBeenCalledWith('1')
  })

  it('shows strikethrough when completed', () => {
    render(<TaskItem task={{ ...task, completed: true }} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('ออกกำลังกาย')).toHaveClass('line-through')
  })

  it('shows duration chip', () => {
    render(<TaskItem task={task} onDone={vi.fn()} onPin={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/30 น\./)).toBeInTheDocument()
  })
})
