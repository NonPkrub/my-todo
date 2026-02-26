import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import WeeklyInsight from '../components/WeeklyInsight'

const today = new Date().toISOString().slice(0, 10)
const week  = Array.from({ length: 7 }, (_, i) => {
  const d = new Date()
  d.setDate(d.getDate() - (6 - i))
  return d.toISOString().slice(0, 10)
})

const insight = {
  week,
  daily_rate:  Object.fromEntries(week.map((d, i) => [d, i % 2 === 0 ? 100 : 50])),
  weekly_pct:  71,
  best_streak: 7,
  tasks: [{ id: '1', title: 'วิ่ง', streak: 7, done_days: [week[0], week[1]] }]
}

describe('WeeklyInsight', () => {
  it('renders nothing when no insight', () => {
    const { container } = render(<WeeklyInsight insight={null} />)
    expect(container.firstChild).toBeNull()
  })

  it('shows weekly percentage', () => {
    render(<WeeklyInsight insight={insight} />)
    expect(screen.getByText('71%')).toBeInTheDocument()
  })

  it('shows best streak', () => {
    render(<WeeklyInsight insight={insight} />)
    expect(screen.getByText(/7 วันติด/)).toBeInTheDocument()
  })

  it('shows 7 day columns', () => {
    render(<WeeklyInsight insight={insight} />)
    // 7 day labels จ อ พ พฤ ศ ส อา
    const dayLabels = ['จ', 'อ', 'พ', 'ศ', 'ส', 'อา']
    dayLabels.forEach(d => expect(screen.getAllByText(d).length).toBeGreaterThan(0))
  })

  it('expands per-task detail on click', () => {
    render(<WeeklyInsight insight={insight} />)
    fireEvent.click(screen.getByText('สัปดาห์นี้'))
    expect(screen.getByText('วิ่ง')).toBeInTheDocument()
  })
})
