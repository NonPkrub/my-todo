import React from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import userEvent from '@testing-library/user-event'

// ──────────────────────────────────────────
// Mocks
// ──────────────────────────────────────────

vi.mock('../src/utils/api', () => ({
  taskApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  default: {},
}))

vi.mock('../src/hooks/useWebSocket', () => ({
  useTaskWebSocket: vi.fn(() => ({ current: null })),
}))

import { taskApi } from '../src/utils/api'
import { useTaskWebSocket } from '../src/hooks/useWebSocket'
import TaskCard from '../src/components/TaskCard'
import TaskModal from '../src/components/TaskModal'
import FilterBar from '../src/components/FilterBar'
import App from '../src/App'

// ──────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────

const makeTask = (overrides = {}) => ({
  id: '1',
  title: 'Test Task',
  description: '',
  task_type: 'daily',
  custom_days: [],
  completed: false,
  created_at: new Date().toISOString(),
  ...overrides,
})

// ──────────────────────────────────────────
// TaskCard Tests
// ──────────────────────────────────────────

describe('TaskCard', () => {
  it('renders task title', () => {
    const task = makeTask({ title: 'Buy milk' })
    render(<TaskCard task={task} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('Buy milk')).toBeInTheDocument()
  })

  it('calls onToggle when checkbox clicked', async () => {
    const onToggle = vi.fn()
    const task = makeTask()
    render(<TaskCard task={task} onToggle={onToggle} onEdit={vi.fn()} onDelete={vi.fn()} />)
    await userEvent.click(screen.getByLabelText('toggle task'))
    expect(onToggle).toHaveBeenCalledWith(task)
  })

  it('shows completed state with line-through', () => {
    const task = makeTask({ completed: true })
    render(<TaskCard task={task} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    const title = screen.getByText(task.title)
    expect(title.className).toContain('line-through')
  })

  it('calls onDelete when delete button clicked', async () => {
    const onDelete = vi.fn()
    const task = makeTask()
    const { container } = render(<TaskCard task={task} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={onDelete} />)
    // Make group visible
    const card = container.querySelector('[data-testid="task-card"]')
    fireEvent.mouseEnter(card)
    await userEvent.click(screen.getByLabelText('delete task'))
    expect(onDelete).toHaveBeenCalledWith('1')
  })

  it('shows custom day tags', () => {
    const task = makeTask({ task_type: 'custom', custom_days: ['Monday', 'Friday'] })
    render(<TaskCard task={task} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('月')).toBeInTheDocument()
    expect(screen.getByText('金')).toBeInTheDocument()
  })
})

// ──────────────────────────────────────────
// TaskModal Tests
// ──────────────────────────────────────────

describe('TaskModal', () => {
  it('does not render when closed', () => {
    render(<TaskModal isOpen={false} onClose={vi.fn()} onSave={vi.fn()} task={null} />)
    expect(screen.queryByTestId('task-modal')).not.toBeInTheDocument()
  })

  it('renders when open', () => {
    render(<TaskModal isOpen={true} onClose={vi.fn()} onSave={vi.fn()} task={null} />)
    expect(screen.getByTestId('task-modal')).toBeInTheDocument()
  })

  it('calls onClose when close button clicked', async () => {
    const onClose = vi.fn()
    render(<TaskModal isOpen={true} onClose={onClose} onSave={vi.fn()} task={null} />)
    await userEvent.click(screen.getByLabelText('close modal'))
    expect(onClose).toHaveBeenCalled()
  })

  it('shows validation error when title is empty', async () => {
    render(<TaskModal isOpen={true} onClose={vi.fn()} onSave={vi.fn()} task={null} />)
    await userEvent.click(screen.getByTestId('save-task-btn'))
    expect(screen.getByText('Title is required')).toBeInTheDocument()
  })

  it('calls onSave with form data on submit', async () => {
    const onSave = vi.fn()
    render(<TaskModal isOpen={true} onClose={vi.fn()} onSave={onSave} task={null} />)
    await userEvent.type(screen.getByTestId('task-title-input'), 'New Task')
    await userEvent.click(screen.getByTestId('save-task-btn'))
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'New Task', task_type: 'daily' }))
  })

  it('pre-fills form when editing a task', () => {
    const task = makeTask({ title: 'Existing Task', description: 'desc' })
    render(<TaskModal isOpen={true} onClose={vi.fn()} onSave={vi.fn()} task={task} />)
    expect(screen.getByTestId('task-title-input').value).toBe('Existing Task')
  })

  it('shows day picker when custom type selected', async () => {
    render(<TaskModal isOpen={true} onClose={vi.fn()} onSave={vi.fn()} task={null} />)
    await userEvent.click(screen.getByTestId('type-custom'))
    expect(screen.getByTestId('day-Monday')).toBeInTheDocument()
  })

  it('shows error when no days selected for custom task', async () => {
    render(<TaskModal isOpen={true} onClose={vi.fn()} onSave={vi.fn()} task={null} />)
    await userEvent.type(screen.getByTestId('task-title-input'), 'Custom Task')
    await userEvent.click(screen.getByTestId('type-custom'))
    await userEvent.click(screen.getByTestId('save-task-btn'))
    expect(screen.getByText('Select at least one day')).toBeInTheDocument()
  })
})

// ──────────────────────────────────────────
// FilterBar Tests
// ──────────────────────────────────────────

describe('FilterBar', () => {
  it('renders all filters', () => {
    render(<FilterBar filter="all" onFilterChange={vi.fn()} taskCounts={{ all: 5, daily: 3, custom: 2 }} />)
    expect(screen.getByTestId('filter-all')).toBeInTheDocument()
    expect(screen.getByTestId('filter-daily')).toBeInTheDocument()
    expect(screen.getByTestId('filter-custom')).toBeInTheDocument()
  })

  it('calls onFilterChange when filter clicked', async () => {
    const onChange = vi.fn()
    render(<FilterBar filter="all" onFilterChange={onChange} taskCounts={{}} />)
    await userEvent.click(screen.getByTestId('filter-daily'))
    expect(onChange).toHaveBeenCalledWith('daily')
  })

  it('shows active filter with indigo styling', () => {
    render(<FilterBar filter="daily" onFilterChange={vi.fn()} taskCounts={{}} />)
    const dailyBtn = screen.getByTestId('filter-daily')
    expect(dailyBtn.className).toContain('bg-indigo')
  })
})

// ──────────────────────────────────────────
// API Integration (Mock) Tests
// ──────────────────────────────────────────

describe('API Integration (mocked)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    taskApi.list.mockResolvedValue({ data: [] })
    useTaskWebSocket.mockReturnValue({ current: null })
  })

  it('loads tasks on mount', async () => {
    taskApi.list.mockResolvedValue({ data: [makeTask({ title: 'Loaded Task' })] })
    render(<App />)
    await waitFor(() => expect(screen.getByText('Loaded Task')).toBeInTheDocument())
    expect(taskApi.list).toHaveBeenCalledTimes(1)
  })

  it('creates task via API', async () => {
    const newTask = makeTask({ id: '99', title: 'Created' })
    taskApi.create.mockResolvedValue({ data: newTask })
    render(<App />)
    await waitFor(() => expect(taskApi.list).toHaveBeenCalled())

    await userEvent.click(screen.getByTestId('new-task-btn'))
    await userEvent.type(screen.getByTestId('task-title-input'), 'Created')
    await userEvent.click(screen.getByTestId('save-task-btn'))

    await waitFor(() => expect(taskApi.create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Created' })))
  })

  it('shows tasks filtered by type', async () => {
    taskApi.list.mockResolvedValue({
      data: [
        makeTask({ id: '1', title: 'Daily Task', task_type: 'daily' }),
        makeTask({ id: '2', title: 'Custom Task', task_type: 'custom', custom_days: ['Monday'] }),
      ]
    })
    render(<App />)
    await waitFor(() => screen.getByText('Daily Task'))

    await userEvent.click(screen.getByTestId('filter-daily'))
    expect(screen.getByText('Daily Task')).toBeInTheDocument()
    expect(screen.queryByText('Custom Task')).not.toBeInTheDocument()
  })
})

// ──────────────────────────────────────────
// WebSocket Message Handling Tests
// ──────────────────────────────────────────

describe('WebSocket message handling', () => {
  let wsCallback

  beforeEach(() => {
    vi.clearAllMocks()
    taskApi.list.mockResolvedValue({ data: [makeTask({ id: '1', title: 'Existing' })] })
    useTaskWebSocket.mockImplementation((cb) => {
      wsCallback = cb
      return { current: null }
    })
  })

  it('adds task on task.created message', async () => {
    render(<App />)
    await waitFor(() => screen.getByText('Existing'))

    act(() => {
      wsCallback({ type: 'task.created', task: makeTask({ id: '2', title: 'WS Created' }) })
    })

    await waitFor(() => expect(screen.getByText('WS Created')).toBeInTheDocument())
  })

  it('updates task on task.updated message', async () => {
    render(<App />)
    await waitFor(() => screen.getByText('Existing'))

    act(() => {
      wsCallback({ type: 'task.updated', task: makeTask({ id: '1', title: 'Updated via WS' }) })
    })

    await waitFor(() => expect(screen.getByText('Updated via WS')).toBeInTheDocument())
    expect(screen.queryByText('Existing')).not.toBeInTheDocument()
  })

  it('removes task on task.deleted message', async () => {
    render(<App />)
    await waitFor(() => screen.getByText('Existing'))

    act(() => {
      wsCallback({ type: 'task.deleted', task: makeTask({ id: '1' }) })
    })

    await waitFor(() => expect(screen.queryByText('Existing')).not.toBeInTheDocument())
  })
})
