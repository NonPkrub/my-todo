import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import FilterBar from '../components/FilterBar'

describe('FilterBar', () => {
  it('renders all filters', () => {
    render(<FilterBar filter="" setFilter={vi.fn()} />)
    expect(screen.getByTestId('filter-all')).toBeInTheDocument()
    expect(screen.getByTestId('filter-daily')).toBeInTheDocument()
    expect(screen.getByTestId('filter-custom')).toBeInTheDocument()
  })

  it('calls setFilter with daily', () => {
    const setFilter = vi.fn()
    render(<FilterBar filter="" setFilter={setFilter} />)
    fireEvent.click(screen.getByTestId('filter-daily'))
    expect(setFilter).toHaveBeenCalledWith('daily')
  })

  it('calls setFilter with custom', () => {
    const setFilter = vi.fn()
    render(<FilterBar filter="" setFilter={setFilter} />)
    fireEvent.click(screen.getByTestId('filter-custom'))
    expect(setFilter).toHaveBeenCalledWith('custom')
  })
})
