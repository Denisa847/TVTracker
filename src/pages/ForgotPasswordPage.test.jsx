import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest'
import ForgotPasswordPage from './ForgotPasswordPage.jsx'

const {
  mockNavigate,
  mockForgotPassword,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockForgotPassword: vi.fn(),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    forgotPassword: mockForgotPassword,
  }),
}))

vi.mock('../assets/hero.png', () => ({
  default: 'hero.png',
}))

function renderPage() {
  return render(
    <MemoryRouter>
      <ForgotPasswordPage />
    </MemoryRouter>
  )
}

describe('ForgotPasswordPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
    mockForgotPassword.mockReset()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('renders forgot password form', () => {
    renderPage()

    expect(
      screen.getByRole('heading', { name: /forgot password/i })
    ).toBeInTheDocument()

    expect(screen.getByLabelText(/email or username/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send reset code/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /log in/i })).toHaveAttribute('href', '/login')
  })

  test('shows error when identifier is empty', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.click(screen.getByRole('button', { name: /send reset code/i }))

    expect(screen.getByText('Please enter your email or username.')).toBeInTheDocument()
    expect(mockForgotPassword).not.toHaveBeenCalled()
  })

  test('calls forgotPassword and redirects to reset page when email user has no demo code', async () => {
    const user = userEvent.setup()

    mockForgotPassword.mockResolvedValue({
      message: 'Reset code sent to your email.',
      hasEmail: true,
    })

    renderPage()

    await user.type(screen.getByLabelText(/email or username/i), 'denisa@test.com')
    await user.click(screen.getByRole('button', { name: /send reset code/i }))

    expect(mockForgotPassword).toHaveBeenCalledWith('denisa@test.com')
    expect(await screen.findByText('Reset code sent to your email.')).toBeInTheDocument()

    await waitFor(
      () => {
        expect(mockNavigate).toHaveBeenCalledWith('/reset-password', {
          state: { identifier: 'denisa@test.com' },
        })
      },
      { timeout: 1500 }
    )
  })

  test('shows demo reset code when account has no email', async () => {
    const user = userEvent.setup()

    mockForgotPassword.mockResolvedValue({
      message: 'This account has no email. Demo reset code generated.',
      resetCode: '123456',
      hasEmail: false,
    })

    renderPage()

    await user.type(screen.getByLabelText(/email or username/i), 'admin')
    await user.click(screen.getByRole('button', { name: /send reset code/i }))

    expect(mockForgotPassword).toHaveBeenCalledWith('admin')
    expect(
      await screen.findByText('This account has no email. Demo reset code generated.')
    ).toBeInTheDocument()

    expect(screen.getByText('Demo reset code:')).toBeInTheDocument()
    expect(screen.getByText('123456')).toBeInTheDocument()
    expect(
      screen.getByText('This code is shown because this account has no email.')
    ).toBeInTheDocument()
  })

  test('continue button navigates to reset password with identifier and code', async () => {
    const user = userEvent.setup()

    mockForgotPassword.mockResolvedValue({
      message: 'This account has no email. Demo reset code generated.',
      resetCode: '123456',
      hasEmail: false,
    })

    renderPage()

    await user.type(screen.getByLabelText(/email or username/i), 'admin')
    await user.click(screen.getByRole('button', { name: /send reset code/i }))

    await user.click(
      await screen.findByRole('button', { name: /continue to reset password/i })
    )

    expect(mockNavigate).toHaveBeenCalledWith('/reset-password', {
      state: {
        identifier: 'admin',
        code: '123456',
      },
    })
  })

  test('shows backend error when forgotPassword fails', async () => {
    const user = userEvent.setup()

    mockForgotPassword.mockRejectedValue(new Error('User not found'))

    renderPage()

    await user.type(screen.getByLabelText(/email or username/i), 'missing@test.com')
    await user.click(screen.getByRole('button', { name: /send reset code/i }))

    expect(await screen.findByText('User not found')).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  test('clears previous error when submitting again', async () => {
    const user = userEvent.setup()

    mockForgotPassword
      .mockRejectedValueOnce(new Error('User not found'))
      .mockResolvedValueOnce({
        message: 'Reset code sent to your email.',
        hasEmail: true,
      })

    renderPage()

    await user.type(screen.getByLabelText(/email or username/i), 'missing@test.com')
    await user.click(screen.getByRole('button', { name: /send reset code/i }))

    expect(await screen.findByText('User not found')).toBeInTheDocument()

    await user.clear(screen.getByLabelText(/email or username/i))
    await user.type(screen.getByLabelText(/email or username/i), 'denisa@test.com')
    await user.click(screen.getByRole('button', { name: /send reset code/i }))

    expect(screen.queryByText('User not found')).not.toBeInTheDocument()
    expect(await screen.findByText('Reset code sent to your email.')).toBeInTheDocument()
  })
})