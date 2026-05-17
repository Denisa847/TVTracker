import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { act } from 'react'
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest'
import ResetPasswordPage from './ResetPasswordPage.jsx'


const {
  mockNavigate,
  mockResetPassword,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockResetPassword: vi.fn(),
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
    resetPassword: mockResetPassword,
  }),
}))

vi.mock('../assets/hero.png', () => ({
  default: 'hero.png',
}))

function renderPage(initialState = undefined) {
  return render(
    <MemoryRouter
      initialEntries={[
        {
          pathname: '/reset-password',
          state: initialState,
        },
      ]}
    >
      <Routes>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('ResetPasswordPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
    mockResetPassword.mockReset()
  })

  afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

  test('renders reset password form', () => {
    renderPage()

    expect(
      screen.getByRole('heading', { name: /reset password/i })
    ).toBeInTheDocument()

    expect(screen.getByLabelText(/email or username/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/reset code/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^new password$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /reset password/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /log in/i })).toHaveAttribute('href', '/login')
  })

  test('prefills identifier and code from location state', () => {
    renderPage({
      identifier: 'admin',
      code: '123456',
    })

    expect(screen.getByLabelText(/email or username/i)).toHaveValue('admin')
    expect(screen.getByLabelText(/reset code/i)).toHaveValue('123456')
  })

  test('shows error when fields are empty', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.click(screen.getByRole('button', { name: /reset password/i }))

    expect(screen.getByText('Please fill in all fields.')).toBeInTheDocument()
    expect(mockResetPassword).not.toHaveBeenCalled()
  })

  test('shows error when only some fields are filled', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.type(screen.getByLabelText(/email or username/i), 'denisa@test.com')
    await user.type(screen.getByLabelText(/reset code/i), '123456')

    await user.click(screen.getByRole('button', { name: /reset password/i }))

    expect(screen.getByText('Please fill in all fields.')).toBeInTheDocument()
    expect(mockResetPassword).not.toHaveBeenCalled()
  })

  test('shows error when passwords do not match', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.type(screen.getByLabelText(/email or username/i), 'denisa@test.com')
    await user.type(screen.getByLabelText(/reset code/i), '123456')
    await user.type(screen.getByLabelText(/^new password$/i), 'newpass123')
    await user.type(screen.getByLabelText(/confirm password/i), 'different')

    await user.click(screen.getByRole('button', { name: /reset password/i }))

    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
    expect(mockResetPassword).not.toHaveBeenCalled()
  })


  test('shows backend error when resetPassword fails', async () => {
    const user = userEvent.setup()

    mockResetPassword.mockRejectedValue(new Error('Invalid or expired reset code'))

    renderPage()

    await user.type(screen.getByLabelText(/email or username/i), 'denisa@test.com')
    await user.type(screen.getByLabelText(/reset code/i), '000000')
    await user.type(screen.getByLabelText(/^new password$/i), 'newpass123')
    await user.type(screen.getByLabelText(/confirm password/i), 'newpass123')

    await user.click(screen.getByRole('button', { name: /reset password/i }))

    expect(await screen.findByText('Invalid or expired reset code')).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  test('clears old error when submitting again', async () => {
    const user = userEvent.setup()

    mockResetPassword
      .mockRejectedValueOnce(new Error('Invalid or expired reset code'))
      .mockResolvedValueOnce({})

    renderPage()

    await user.type(screen.getByLabelText(/email or username/i), 'denisa@test.com')
    await user.type(screen.getByLabelText(/reset code/i), '000000')
    await user.type(screen.getByLabelText(/^new password$/i), 'newpass123')
    await user.type(screen.getByLabelText(/confirm password/i), 'newpass123')

    await user.click(screen.getByRole('button', { name: /reset password/i }))

    expect(await screen.findByText('Invalid or expired reset code')).toBeInTheDocument()

    await user.clear(screen.getByLabelText(/reset code/i))
    await user.type(screen.getByLabelText(/reset code/i), '123456')

    await user.click(screen.getByRole('button', { name: /reset password/i }))

    expect(screen.queryByText('Invalid or expired reset code')).not.toBeInTheDocument()
    expect(
      await screen.findByText('Password reset successfully. You can now log in.')
    ).toBeInTheDocument()
  })
})