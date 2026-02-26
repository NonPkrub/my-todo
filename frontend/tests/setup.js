import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock WebSocket globally
global.WebSocket = vi.fn(() => ({
  readyState: 1,
  close: vi.fn(),
  send: vi.fn(),
  onmessage: null,
  onclose: null,
  onerror: null,
}))
