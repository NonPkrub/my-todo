import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import QuickCapture from '../components/QuickCapture'

describe('QuickCapture', () => {
  it('shows FAB button initially', () => {
    render(<QuickCapture onSave={vi.fn()} />)
    expect(screen.getByTestId('quick-capture-btn')).toBeInTheDocument()
  })

  it('opens input on FAB click', () => {
    render(<QuickCapture onSave={vi.fn()} />)
    fireEvent.click(screen.getByTestId('quick-capture-btn'))
    expect(screen.getByTestId('quick-input')).toBeInTheDocument()
  })

  it('calls onSave with title', async () => {
    const onSave = vi.fn().mockResolvedValue({})
    render(<QuickCapture onSave={onSave} />)
    fireEvent.click(screen.getByTestId('quick-capture-btn'))
    fireEvent.change(screen.getByTestId('quick-input'), { target: { value: 'จดด่วน' } })
    fireEvent.click(screen.getByText('บันทึก'))
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'จดด่วน' })))
  })

  it('does not save empty title', () => {
    const onSave = vi.fn()
    render(<QuickCapture onSave={onSave} />)
    fireEvent.click(screen.getByTestId('quick-capture-btn'))
    fireEvent.click(screen.getByText('บันทึก'))
    expect(onSave).not.toHaveBeenCalled()
  })
})
