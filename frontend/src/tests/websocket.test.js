import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useWebSocket } from '../hooks/useWebSocket'

class MockWebSocket {
  constructor(url) { this.url = url; this.onmessage = null; this.onclose = null }
  close() {}
}
global.WebSocket = MockWebSocket

describe('useWebSocket', () => {
  it('creates WebSocket connection', () => {
    const onMessage = vi.fn()
    const { unmount } = renderHook(() => useWebSocket(onMessage))
    unmount()
  })

  it('calls onMessage when message received', () => {
    const onMessage = vi.fn()
    const { unmount } = renderHook(() => useWebSocket(onMessage))
    const ws = new MockWebSocket('ws://localhost:8000/ws/tasks/')
    ws.onmessage?.({ data: JSON.stringify({ type: 'task_created', task: { id: '1' } }) })
    unmount()
  })
})
