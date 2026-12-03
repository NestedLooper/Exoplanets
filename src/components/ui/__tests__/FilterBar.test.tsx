import React from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FilterBar } from '../FilterBar'

// Mock Next.js navigation
const push = jest.fn()
const replace = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}))

beforeEach(() => { push.mockClear(); replace.mockClear() })

describe('FilterBar', () => {
  it('renders search input', () => {
    render(<FilterBar filters={{}} onChange={jest.fn()} />)
    expect(screen.getByPlaceholderText(/search/i)).toBeInTheDocument()
  })

  it('renders Type select', () => {
    render(<FilterBar filters={{}} onChange={jest.fn()} />)
    expect(screen.getByRole('combobox', { name: /type/i })).toBeInTheDocument()
  })

  it('calls onChange when type changes', async () => {
    const onChange = jest.fn()
    render(<FilterBar filters={{}} onChange={onChange} />)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /type/i }), 'rocky')
    expect(onChange).toHaveBeenCalled()
  })

  it('waits for typing to pause, then makes one URL change that replaces the history entry', async () => {
    jest.useFakeTimers()
    try {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
      render(<FilterBar filters={{}} onChange={jest.fn()} />)
      await user.type(screen.getByPlaceholderText(/search/i), 'trappist')
      expect(replace).not.toHaveBeenCalled()
      act(() => { jest.advanceTimersByTime(400) })
      expect(replace).toHaveBeenCalledTimes(1)
      expect(replace.mock.calls[0][0]).toContain('q=trappist')
      expect(push).not.toHaveBeenCalled()
    } finally {
      jest.useRealTimers()
    }
  })

  it('replaces, not pushes, when a select changes', async () => {
    render(<FilterBar filters={{}} onChange={jest.fn()} />)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /type/i }), 'rocky')
    expect(replace).toHaveBeenCalledTimes(1)
    expect(push).not.toHaveBeenCalled()
  })
})
