import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, test, expect, beforeEach } from 'vitest'
import HomePage from './HomePage.jsx'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('../assets/hero.png', () => ({
  default: 'hero.png',
}))

vi.mock('../assets/logo.png', () => ({
  default: 'logo.png',
}))

function renderPage() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  )
}

describe('HomePage', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
  })

  test('renders homepage content', () => {
    renderPage()

    expect(screen.getByText('TV Tracker')).toBeInTheDocument()
    expect(
      screen.getByText(/your personal movie & series collection/i)
    ).toBeInTheDocument()
    expect(
      screen.getByText(/never forget a great movie or series again/i)
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /tv tracker logo/i })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument()
  })

  test('login button navigates to login page', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.click(screen.getByRole('button', { name: /login/i }))

    expect(mockNavigate).toHaveBeenCalledWith('/login')
  })

  test('register button navigates to register page', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.click(screen.getByRole('button', { name: /register/i }))

    expect(mockNavigate).toHaveBeenCalledWith('/register')
  })
})