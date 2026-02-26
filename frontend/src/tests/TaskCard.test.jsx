import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import TaskCard from '../components/TaskCard'

const task = {
  id: '1',
  title: 'Morning yoga',
  description: 'Sun salutation',
  task_type: 'daily',
  custom_days: [],
  completed: false,
}

describe('TaskCard', () => {
  it('renders task title', () => {
    render(<TaskCard task={task} onToggle={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('Morning yoga')).toBeInTheDocument()
  })

  it('renders task description', () => {
    render(<TaskCard task={task} onToggle={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('Sun salutation')).toBeInTheDocument()
  })

  it('calls onToggle when checkbox clicked', () => {
    const onToggle = vi.fn()
    render(<TaskCard task={task} onToggle={onToggle} onDelete={vi.fn()} />)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledWith('1')
  })

  it('shows completed state with line-through', () => {
    render(<TaskCard task={{ ...task, completed: true }} onToggle={vi.fn()} onDelete={vi.fn()} />)
    const title = screen.getByText('Morning yoga')
    expect(title.className).toContain('line-through')
  })

  it('shows custom days', () => {
    const customTask = { ...task, task_type: 'custom', custom_days: ['monday', 'friday'] }
    render(<TaskCard task={customTask} onToggle={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('M')).toBeInTheDocument()
    expect(screen.getByText('F')).toBeInTheDocument()
  })

  it('requires double-click confirmation to delete', () => {
    const onDelete = vi.fn()
    render(<TaskCard task={task} onToggle={vi.fn()} onDelete={onDelete} />)
    const card = screen.getByTestId('task-card')
    // Hover to show button
    fireEvent.mouseEnter(card)
    const deleteBtn = screen.getByLabelText('Delete task')
    fireEvent.click(deleteBtn)
    expect(onDelete).not.toHaveBeenCalled()
    // Second click confirms
    const confirmBtn = screen.getByLabelText('Confirm delete')
    fireEvent.click(confirmBtn)
    expect(onDelete).toHaveBeenCalledWith('1')
  })
})
