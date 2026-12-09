import { beforeEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

beforeEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.dataset.theme = 'light'
  window.scrollTo = () => {}
})

describe('LaceUp', () => {
  it('switches and persists the dark theme', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }))

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('stridepulse.theme')).toBe('dark')
  })

  it('renders the dashboard feed', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Your feed.' })).not.toBeNull()
    expect(screen.getAllByText('Tuesday tempo, legs are finally back ⚡').length).toBeGreaterThan(0)
  })

  it('allows a weekly goal to be updated', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Edit weekly goal' }))
    const goalInput = screen.getByRole('spinbutton', { name: 'Weekly goal in kilometers' })
    await user.clear(goalInput)
    await user.type(goalInput, '50')
    await user.click(goalInput.closest('.goal-edit').querySelector('button'))

    expect(screen.getAllByText(/of\s+50\s+km/i).length).toBeGreaterThan(0)
    expect(localStorage.getItem('stridepulse.goal')).toBe('50')
  })

  it('logs a new activity', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('link', { name: 'Log activity' }))
    await user.type(screen.getByLabelText('Activity title'), 'Test evening run')
    await user.type(screen.getByLabelText('Distance'), '5')
    await user.clear(screen.getByLabelText('Minutes'))
    await user.type(screen.getByLabelText('Minutes'), '25')
    await user.click(screen.getByRole('button', { name: 'Save activity' }))

    expect(screen.getAllByText('Test evening run').length).toBeGreaterThan(0)
  })
})
