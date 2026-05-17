import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, test, expect, beforeEach } from 'vitest'
import RegisterPage from './RegisterPage.jsx'

const {
  mockNavigate,
  mockRegister,
  mockLogin,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockRegister: vi.fn(),
  mockLogin: vi.fn(),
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
    register: mockRegister,
    login: mockLogin,
  }),
}))

vi.mock('../assets/hero.png', () => ({
  default: 'hero.png',
}))

function renderPage() {
  return render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>
  )
}

describe('RegisterPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
    mockRegister.mockReset()
    mockLogin.mockReset()
  })

  test('renders register form fields', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: /register/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument()
    expect(screen.getByText(/already have an account/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /log in/i })).toHaveAttribute('href', '/login')
  })

  test('shows error when fields are empty', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.click(screen.getByRole('button', { name: /register/i }))

    expect(screen.getByText('Please fill in all fields.')).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
    expect(mockLogin).not.toHaveBeenCalled()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  test('shows error when only some fields are filled', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/email/i), 'denisa@test.com')

    await user.click(screen.getByRole('button', { name: /register/i }))

    expect(screen.getByText('Please fill in all fields.')).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
  })

  test('shows error when passwords do not match', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/email/i), 'denisa@test.com')
    await user.type(screen.getByLabelText(/^password$/i), 'test123')
    await user.type(screen.getByLabelText(/confirm password/i), 'different')

    await user.click(screen.getByRole('button', { name: /register/i }))

    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
    expect(mockLogin).not.toHaveBeenCalled()
  })

  test('clears error when user changes input', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.click(screen.getByRole('button', { name: /register/i }))

    expect(screen.getByText('Please fill in all fields.')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/username/i), 'd')

    expect(screen.queryByText('Please fill in all fields.')).not.toBeInTheDocument()
  })

  test('registers user, logs in, and navigates to watchlist', async () => {
    const user = userEvent.setup()

    mockRegister.mockResolvedValue({
      message: 'User registered successfully',
    })

    mockLogin.mockResolvedValue({
      message: 'Login code sent to your email',
    })

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/email/i), 'denisa@test.com')
    await user.type(screen.getByLabelText(/^password$/i), 'test123')
    await user.type(screen.getByLabelText(/confirm password/i), 'test123')

    await user.click(screen.getByRole('button', { name: /register/i }))

    expect(mockRegister).toHaveBeenCalledWith(
      'denisa',
      'denisa@test.com',
      'test123'
    )

    expect(mockLogin).toHaveBeenCalledWith('denisa', 'test123')
    expect(mockNavigate).toHaveBeenCalledWith('/watchlist')
  })

  test('shows backend error when register fails', async () => {
    const user = userEvent.setup()

    mockRegister.mockRejectedValue(new Error('Username already exists'))

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/email/i), 'denisa@test.com')
    await user.type(screen.getByLabelText(/^password$/i), 'test123')
    await user.type(screen.getByLabelText(/confirm password/i), 'test123')

    await user.click(screen.getByRole('button', { name: /register/i }))

    expect(await screen.findByText('Username already exists')).toBeInTheDocument()
    expect(mockLogin).not.toHaveBeenCalled()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  test('shows error when automatic login after register fails', async () => {
    const user = userEvent.setup()

    mockRegister.mockResolvedValue({
      message: 'User registered successfully',
    })

    mockLogin.mockRejectedValue(new Error('Login failed after register'))

    renderPage()

    await user.type(screen.getByLabelText(/username/i), 'denisa')
    await user.type(screen.getByLabelText(/email/i), 'denisa@test.com')
    await user.type(screen.getByLabelText(/^password$/i), 'test123')
    await user.type(screen.getByLabelText(/confirm password/i), 'test123')

    await user.click(screen.getByRole('button', { name: /register/i }))

    expect(mockRegister).toHaveBeenCalled()
    expect(mockLogin).toHaveBeenCalled()
    expect(await screen.findByText('Login failed after register')).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})