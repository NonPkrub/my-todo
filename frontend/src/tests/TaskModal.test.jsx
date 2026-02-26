import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import TaskModal from '../components/TaskModal'

describe('TaskModal', () => {
  it('renders modal', () => {
    render(<TaskModal onClose={vi.fn()} onSave={vi.fn()} />)
    expect(screen.getByTestId('task-title-input')).toBeInTheDocument()
  })

  it('closes on cancel', () => {
    const onClose = vi.fn()
    render(<TaskModal onClose={onClose} onSave={vi.fn()} />)
    fireEvent.click(screen.getByText('キャンセル'))
    expect(onClose).toHaveBeenCalled()
  })

  it('calls onSave with task data', async () => {
    const onSave = vi.fn().mockResolvedValue({})
    const onClose = vi.fn()
    render(<TaskModal onClose={onClose} onSave={onSave} />)
    fireEvent.change(screen.getByTestId('task-title-input'), { target: { value: 'Test Task' } })
    fireEvent.click(screen.getByTestId('submit-task'))
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'Test Task' })))
  })

  it('does not submit when title is empty', () => {
    const onSave = vi.fn()
    render(<TaskModal onClose={vi.fn()} onSave={onSave} />)
    fireEvent.click(screen.getByTestId('submit-task'))
    expect(onSave).not.toHaveBeenCalled()
  })

  it('switches to custom type', () => {
    render(<TaskModal onClose={vi.fn()} onSave={vi.fn()} />)
    fireEvent.click(screen.getByTestId('type-custom'))
    expect(screen.getByText('Mon')).toBeInTheDocument()
  })

  it('closes on overlay click', () => {
    const onClose = vi.fn()
    render(<TaskModal onClose={onClose} onSave={vi.fn()} />)
    fireEvent.click(screen.getByTestId('modal-overlay'))
    expect(onClose).toHaveBeenCalled()
  })
})
