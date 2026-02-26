import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import StreakBadge from '../components/StreakBadge'

describe('StreakBadge', () => {
  it('renders nothing when streak is 0', () => {
    const { container } = render(<StreakBadge streak={0} />)
    expect(container.firstChild).toBeNull()
  })

  it('shows lightning for streak < 3', () => {
    render(<StreakBadge streak={2} />)
    expect(screen.getByText(/⚡/)).toBeInTheDocument()
  })

  it('shows sparkle for streak 3-6', () => {
    render(<StreakBadge streak={5} />)
    expect(screen.getByText(/✨/)).toBeInTheDocument()
  })

  it('shows fire for streak >= 7', () => {
    render(<StreakBadge streak={7} />)
    expect(screen.getByText(/🔥/)).toBeInTheDocument()
  })
})
