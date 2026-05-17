import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, test, expect, beforeEach } from 'vitest'
import LoginPage from './LoginPage.jsx'

const {
  mockNavigate,
  mockLogin,
  mockVerifyLoginCode,
  mockVerifyAuthenticatorLogin,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockLogin: vi.fn(),
  mockVerifyLoginCode: vi.fn(),
  mockVerifyAuthenticatorLogin: vi.fn(),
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
    login: mockLogin,
    verifyLoginCode: mockVerifyLoginCode,
    verifyAuthenticatorLogin: mockVerifyAuthenticatorLogin,
  }),
}))

vi.mock('../assets/hero.png', () => ({
  default: 'hero.png',
}))

function renderPage() {
  return render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
    mockLogin.mockReset()
    mockVerifyLoginCode.mockReset()
    mockVerifyAuthenticatorLogin.mockReset()
  })

  test('renders username and password fields', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByText(/forgot password/i)).toBeInTheDocument()
    expect(screen.getByText(/register/i)).toBeInTheDocument()
  })

  test('shows error when username and password are empty', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.click(screen.getByRole('button', { name: /verify/i }))

    expect(screen.getByText('Please fill in username and password.')).toBeInTheDocument()
    expect(mockLogin).not.toHaveBeenCalled()
  })

  test('calls login and shows email code step', async () => {
    const user = userEvent.setup()

    mockLogin.mockResolvedValue({
      message: 'Login code sent to your email',
      username: 'denisa',
    })

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/password/i), 'test123')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    expect(mockLogin).toHaveBeenCalledWith('denisa', 'test123')
    expect(await screen.findByText('Verification code sent to your email.')).toBeInTheDocument()
    expect(screen.getByLabelText(/email verification code/i)).toBeInTheDocument()
    expect(screen.getByText(/resend code/i)).toBeInTheDocument()
  })

  test('navigates to watchlist when login returns token directly', async () => {
    const user = userEvent.setup()

    mockLogin.mockResolvedValue({
      token: 'fake-token',
      user: { username: 'admin' },
    })

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'admin')
    await user.type(screen.getByLabelText(/password/i), 'admin123')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    expect(mockNavigate).toHaveBeenCalledWith('/watchlist')
  })

  test('shows login error when login fails', async () => {
    const user = userEvent.setup()

    mockLogin.mockRejectedValue(new Error('Invalid username or password'))

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/password/i), 'wrong')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    expect(await screen.findByText('Invalid username or password')).toBeInTheDocument()
  })

  test('shows error when email code is empty', async () => {
    const user = userEvent.setup()

    mockLogin.mockResolvedValue({
      message: 'Login code sent to your email',
      username: 'denisa',
    })

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/password/i), 'test123')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.click(screen.getByRole('button', { name: /verify/i }))

    expect(screen.getByText('Please enter the verification code.')).toBeInTheDocument()
    expect(mockVerifyLoginCode).not.toHaveBeenCalled()
  })

  test('verifies email code and navigates to watchlist when no authenticator required', async () => {
    const user = userEvent.setup()

    mockLogin.mockResolvedValue({
      message: 'Login code sent to your email',
      username: 'denisa',
    })

    mockVerifyLoginCode.mockResolvedValue({
      token: 'fake-token',
      user: { username: 'denisa' },
    })

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/password/i), 'test123')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.type(screen.getByLabelText(/email verification code/i), '123456')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    expect(mockVerifyLoginCode).toHaveBeenCalledWith('denisa', '123456')
    expect(mockNavigate).toHaveBeenCalledWith('/watchlist')
  })

  test('after email code, moves to authenticator step when required', async () => {
    const user = userEvent.setup()

    mockLogin.mockResolvedValue({
      message: 'Login code sent to your email',
      username: 'denisa',
    })

    mockVerifyLoginCode.mockResolvedValue({
      requiresAuthenticator: true,
      username: 'denisa',
      mfaToken: 'mfa-token',
      message: 'Authenticator code required',
    })

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/password/i), 'test123')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.type(screen.getByLabelText(/email verification code/i), '123456')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    expect(await screen.findByText('Enter the code from your phone authenticator app.')).toBeInTheDocument()
    expect(screen.getByLabelText(/authenticator code/i)).toBeInTheDocument()
    expect(screen.queryByText(/resend code/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/register/i)).not.toBeInTheDocument()
  })

  test('shows error when authenticator code is empty', async () => {
    const user = userEvent.setup()

    mockLogin.mockResolvedValue({
      message: 'Login code sent to your email',
      username: 'denisa',
    })

    mockVerifyLoginCode.mockResolvedValue({
      requiresAuthenticator: true,
      mfaToken: 'mfa-token',
    })

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/password/i), 'test123')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.type(screen.getByLabelText(/email verification code/i), '123456')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.click(screen.getByRole('button', { name: /verify/i }))

    expect(screen.getByText('Please enter the authenticator code.')).toBeInTheDocument()
    expect(mockVerifyAuthenticatorLogin).not.toHaveBeenCalled()
  })

  test('verifies authenticator code and navigates to watchlist', async () => {
    const user = userEvent.setup()

    mockLogin.mockResolvedValue({
      message: 'Login code sent to your email',
      username: 'denisa',
    })

    mockVerifyLoginCode.mockResolvedValue({
      requiresAuthenticator: true,
      mfaToken: 'mfa-token',
    })

    mockVerifyAuthenticatorLogin.mockResolvedValue({
      username: 'denisa',
    })

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/password/i), 'test123')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.type(screen.getByLabelText(/email verification code/i), '123456')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.type(screen.getByLabelText(/authenticator code/i), '654321')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    expect(mockVerifyAuthenticatorLogin).toHaveBeenCalledWith(
      'denisa',
      '654321',
      'mfa-token'
    )
    expect(mockNavigate).toHaveBeenCalledWith('/watchlist')
  })

  test('shows error when authenticator verification fails', async () => {
    const user = userEvent.setup()

    mockLogin.mockResolvedValue({
      message: 'Login code sent to your email',
      username: 'denisa',
    })

    mockVerifyLoginCode.mockResolvedValue({
      requiresAuthenticator: true,
      mfaToken: 'mfa-token',
    })

    mockVerifyAuthenticatorLogin.mockRejectedValue(new Error('Invalid authenticator code'))

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/password/i), 'test123')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.type(screen.getByLabelText(/email verification code/i), '123456')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.type(screen.getByLabelText(/authenticator code/i), '000000')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    expect(await screen.findByText('Invalid authenticator code')).toBeInTheDocument()
  })

  test('resend code calls login again and clears code', async () => {
    const user = userEvent.setup()

    mockLogin.mockResolvedValue({
      message: 'Login code sent to your email',
      username: 'denisa',
    })

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/password/i), 'test123')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.type(screen.getByLabelText(/email verification code/i), '111111')
    await user.click(screen.getByText(/resend code/i))

    expect(mockLogin).toHaveBeenCalledTimes(2)
    expect(await screen.findByText('A new verification code was sent to your email.')).toBeInTheDocument()
    expect(screen.getByLabelText(/email verification code/i)).toHaveValue('')
  })

  test('back button returns to username/password step', async () => {
    const user = userEvent.setup()

    mockLogin.mockResolvedValue({
      message: 'Login code sent to your email',
      username: 'denisa',
    })

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/password/i), 'test123')
    await user.click(screen.getByRole('button', { name: /verify/i }))

    await user.click(screen.getByText(/^back$/i))

    expect(screen.getByLabelText(/username/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/email verification code/i)).not.toBeInTheDocument()
  })
})