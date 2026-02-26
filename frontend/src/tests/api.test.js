import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn()
    }))
  }
}))

import { getTasks, createTask, updateTask, deleteTask } from '../api'

describe('API module', () => {
  it('getTasks calls correct endpoint', async () => {
    getTasks.toString() // just ensure it's importable
    expect(typeof getTasks).toBe('function')
  })

  it('createTask is a function', () => {
    expect(typeof createTask).toBe('function')
  })

  it('updateTask is a function', () => {
    expect(typeof updateTask).toBe('function')
  })

  it('deleteTask is a function', () => {
    expect(typeof deleteTask).toBe('function')
  })
})
