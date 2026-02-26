import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTasks } from '../hooks/useTasks'
import { taskApi } from '../services/api'

vi.mock('../services/api', () => ({
  taskApi: {
    list: vi.fn(),
    create: vi.fn(),
    patch: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  }
}))

const mockTasks = [
  { id: '1', title: 'Daily task', task_type: 'daily', completed: false, custom_days: [] },
  { id: '2', title: 'Custom task', task_type: 'custom', completed: false, custom_days: ['monday'] },
]

beforeEach(() => {
  vi.clearAllMocks()
  taskApi.list.mockResolvedValue({ data: mockTasks })
})

describe('useTasks', () => {
  it('fetches tasks on mount', async () => {
    const { result } = renderHook(() => useTasks())
    await act(async () => {})
    expect(taskApi.list).toHaveBeenCalled()
    expect(result.current.tasks).toHaveLength(2)
  })

  it('fetches tasks with filter', async () => {
    taskApi.list.mockResolvedValue({ data: [mockTasks[0]] })
    const { result } = renderHook(() => useTasks('daily'))
    await act(async () => {})
    expect(taskApi.list).toHaveBeenCalledWith({ task_type: 'daily' })
    expect(result.current.tasks).toHaveLength(1)
  })

  it('creates a task and adds to list', async () => {
    const newTask = { id: '3', title: 'New', task_type: 'daily', completed: false, custom_days: [] }
    taskApi.create.mockResolvedValue({ data: newTask })
    const { result } = renderHook(() => useTasks())
    await act(async () => {})
    await act(async () => {
      await result.current.createTask({ title: 'New', task_type: 'daily' })
    })
    expect(result.current.tasks).toHaveLength(3)
    expect(result.current.tasks[0].id).toBe('3')
  })

  it('toggles task completion', async () => {
    const toggled = { ...mockTasks[0], completed: true }
    taskApi.patch.mockResolvedValue({ data: toggled })
    const { result } = renderHook(() => useTasks())
    await act(async () => {})
    await act(async () => {
      await result.current.toggleTask(mockTasks[0])
    })
    const task = result.current.tasks.find(t => t.id === '1')
    expect(task.completed).toBe(true)
  })

  it('deletes a task', async () => {
    taskApi.delete.mockResolvedValue({})
    const { result } = renderHook(() => useTasks())
    await act(async () => {})
    await act(async () => {
      await result.current.deleteTask('1')
    })
    expect(result.current.tasks.find(t => t.id === '1')).toBeUndefined()
  })

  it('handles WebSocket task.created message', async () => {
    const { result } = renderHook(() => useTasks())
    await act(async () => {})
    const wsTask = { id: '99', title: 'WS Task', task_type: 'daily', completed: false }
    act(() => {
      result.current.handleWsMessage({ type: 'task.created', task: wsTask })
    })
    expect(result.current.tasks.find(t => t.id === '99')).toBeDefined()
  })

  it('handles WebSocket task.updated message', async () => {
    const { result } = renderHook(() => useTasks())
    await act(async () => {})
    act(() => {
      result.current.handleWsMessage({ type: 'task.updated', task: { ...mockTasks[0], completed: true } })
    })
    expect(result.current.tasks.find(t => t.id === '1').completed).toBe(true)
  })

  it('handles WebSocket task.deleted message', async () => {
    const { result } = renderHook(() => useTasks())
    await act(async () => {})
    act(() => {
      result.current.handleWsMessage({ type: 'task.deleted', task_id: '1' })
    })
    expect(result.current.tasks.find(t => t.id === '1')).toBeUndefined()
  })
})
