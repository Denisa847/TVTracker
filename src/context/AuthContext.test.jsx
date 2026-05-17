import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { AuthProvider, useAuth } from './AuthContext.jsx'

function TestComponent() {
  const {
    user,
    login,
    verifyLoginCode,
    verifyAuthenticatorLogin,
    register,
    forgotPassword,
    resetPassword,
    logout,
    hasPermission,
  } = useAuth()

  return (
    <div>
      <p data-testid="user">{user ? user.username : 'no-user'}</p>
      <p data-testid="can-create">{hasPermission('create') ? 'yes' : 'no'}</p>

      <button onClick={() => login('denisa', 'test123')}>Login</button>
      <button onClick={() => verifyLoginCode('denisa', '111111')}>Verify Email</button>
      <button onClick={() => verifyAuthenticatorLogin('denisa', '222222', 'mfa-token')}>
        Verify Authenticator
      </button>
      <button onClick={() => register('denisa', 'denisa@test.com', 'test123')}>
        Register
      </button>
      <button onClick={() => forgotPassword('denisa@test.com')}>
        Forgot Email
      </button>
      <button onClick={() => forgotPassword('denisa')}>
        Forgot Username
      </button>
      <button onClick={() => resetPassword('denisa@test.com', '123456', 'newpass')}>
        Reset Email
      </button>
      <button onClick={() => resetPassword('denisa', '123456', 'newpass')}>
        Reset Username
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  )
}

function renderWithProvider() {
  return render(
    <AuthProvider>
      <TestComponent />
    </AuthProvider>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
  localStorage.clear()
  delete document.body.dataset.error
  global.fetch = vi.fn()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  test('starts with no user when localStorage is empty', () => {
    renderWithProvider()

    expect(screen.getByTestId('user')).toHaveTextContent('no-user')
    expect(screen.getByTestId('can-create')).toHaveTextContent('no')
  })

  test('loads user from localStorage when token and loggedUser exist', () => {
    localStorage.setItem('token', 'saved-token')
    localStorage.setItem(
      'loggedUser',
      JSON.stringify({
        username: 'savedUser',
        permissions: ['create'],
      })
    )

    renderWithProvider()

    expect(screen.getByTestId('user')).toHaveTextContent('savedUser')
    expect(screen.getByTestId('can-create')).toHaveTextContent('yes')
  })

  test('login stores token and user when backend returns token', async () => {
    const user = userEvent.setup()

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        token: 'fake-token',
        user: {
          username: 'denisa',
          permissions: ['create'],
        },
      }),
    })

    renderWithProvider()

    await user.click(screen.getByRole('button', { name: /^login$/i }))

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/login'),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'denisa',
          password: 'test123',
        }),
      }
    )

    expect(localStorage.getItem('token')).toBe('fake-token')
    expect(JSON.parse(localStorage.getItem('loggedUser')).username).toBe('denisa')

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('denisa')
    })
  })

  test('login throws error when backend rejects', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      json: async () => ({
        message: 'Invalid username or password',
      }),
    })

    function ErrorTest() {
      const { login } = useAuth()
      return (
        <button
          onClick={async () => {
            try {
              await login('bad', 'bad')
            } catch (err) {
              document.body.dataset.error = err.message
            }
          }}
        >
          Bad Login
        </button>
      )
    }

    render(
      <AuthProvider>
        <ErrorTest />
      </AuthProvider>
    )

    await userEvent.click(screen.getByRole('button', { name: /bad login/i }))

    await waitFor(() => {
      expect(document.body.dataset.error).toBe('Invalid username or password')
    })
  })

  test('verifyLoginCode stores token and user', async () => {
    const user = userEvent.setup()

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        token: 'email-token',
        user: {
          username: 'denisa',
          permissions: ['read'],
        },
      }),
    })

    renderWithProvider()

    await user.click(screen.getByRole('button', { name: /verify email/i }))

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/verify-login-code'),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'denisa',
          code: '111111',
        }),
      }
    )

    expect(localStorage.getItem('token')).toBe('email-token')
    expect(JSON.parse(localStorage.getItem('loggedUser')).username).toBe('denisa')
  })

  test('verifyAuthenticatorLogin stores token and user', async () => {
    const user = userEvent.setup()

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        token: 'auth-token',
        user: {
          username: 'denisa',
          permissions: ['read'],
        },
      }),
    })

    renderWithProvider()

    await user.click(screen.getByRole('button', { name: /verify authenticator/i }))

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/verify-authenticator-login'),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'denisa',
          code: '222222',
          mfaToken: 'mfa-token',
        }),
      }
    )

    expect(localStorage.getItem('token')).toBe('auth-token')
    expect(JSON.parse(localStorage.getItem('loggedUser')).username).toBe('denisa')
  })

  test('register sends username email and password', async () => {
    const user = userEvent.setup()

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        message: 'User registered successfully',
      }),
    })

    renderWithProvider()

    await user.click(screen.getByRole('button', { name: /^register$/i }))

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/register'),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'denisa',
          email: 'denisa@test.com',
          password: 'test123',
        }),
      }
    )
  })

  test('forgotPassword sends email when identifier contains @', async () => {
    const user = userEvent.setup()

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        message: 'Reset code sent',
      }),
    })

    renderWithProvider()

    await user.click(screen.getByRole('button', { name: /forgot email/i }))

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/forgot-password'),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'denisa@test.com',
        }),
      }
    )
  })

  test('forgotPassword sends username when identifier has no @', async () => {
    const user = userEvent.setup()

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        message: 'Reset code sent',
      }),
    })

    renderWithProvider()

    await user.click(screen.getByRole('button', { name: /forgot username/i }))

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/forgot-password'),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'denisa',
        }),
      }
    )
  })

  test('resetPassword sends email payload when identifier contains @', async () => {
    const user = userEvent.setup()

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        message: 'Password reset successfully',
      }),
    })

    renderWithProvider()

    await user.click(screen.getByRole('button', { name: /reset email/i }))

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/reset-password'),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'denisa@test.com',
          code: '123456',
          newPassword: 'newpass',
        }),
      }
    )
  })

  test('resetPassword sends username payload when identifier has no @', async () => {
    const user = userEvent.setup()

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        message: 'Password reset successfully',
      }),
    })

    renderWithProvider()

    await user.click(screen.getByRole('button', { name: /reset username/i }))

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/reset-password'),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'denisa',
          code: '123456',
          newPassword: 'newpass',
        }),
      }
    )
  })

  test('logout calls backend, clears localStorage and user', async () => {
    const user = userEvent.setup()

    localStorage.setItem('token', 'fake-token')
    localStorage.setItem(
      'loggedUser',
      JSON.stringify({
        username: 'denisa',
        permissions: ['create'],
      })
    )

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        message: 'Logged out',
      }),
    })

    renderWithProvider()

    expect(screen.getByTestId('user')).toHaveTextContent('denisa')

    await user.click(screen.getByRole('button', { name: /^logout$/i }))

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/logout'),
      {
        method: 'POST',
        headers: {
          Authorization: 'Bearer fake-token',
        },
      }
    )

    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('loggedUser')).toBeNull()

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('no-user')
    })
  })

  test('logout clears localStorage even when backend logout fails', async () => {
    const user = userEvent.setup()

    localStorage.setItem('token', 'fake-token')
    localStorage.setItem(
      'loggedUser',
      JSON.stringify({
        username: 'denisa',
        permissions: ['create'],
      })
    )

    global.fetch.mockRejectedValue(new Error('Network error'))

    renderWithProvider()

    await user.click(screen.getByRole('button', { name: /^logout$/i }))

    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('loggedUser')).toBeNull()
  })

  test('register throws backend error when register fails', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({
      message: 'Username already exists',
    }),
  })

  function ErrorTest() {
    const { register } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await register('denisa', 'denisa@test.com', 'test123')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Register
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(screen.getByRole('button', { name: /bad register/i }))

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('Username already exists')
  })
})

test('register throws backend error when register fails', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({
      message: 'Username already exists',
    }),
  })

  function ErrorTest() {
    const { register } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await register('denisa', 'denisa@test.com', 'test123')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Register
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(screen.getByRole('button', { name: /bad register/i }))

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('Username already exists')
  })
})
test('register throws backend error when register fails', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({
      message: 'Username already exists',
    }),
  })

  function ErrorTest() {
    const { register } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await register('denisa', 'denisa@test.com', 'test123')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Register
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(screen.getByRole('button', { name: /bad register/i }))

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('Username already exists')
  })
})

test('forgotPassword throws error when backend rejects', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({
      message: 'User not found',
    }),
  })

  function ErrorTest() {
    const { forgotPassword } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await forgotPassword('missing@test.com')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Forgot Password
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(
    screen.getByRole('button', { name: /bad forgot password/i })
  )

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('User not found')
  })
})

test('forgotPassword throws error when backend rejects', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({
      message: 'User not found',
    }),
  })

  function ErrorTest() {
    const { forgotPassword } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await forgotPassword('missing@test.com')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Forgot Password
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(
    screen.getByRole('button', { name: /bad forgot password/i })
  )

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('User not found')
  })
})
test('login does not store user when backend requires verification step', async () => {
  const user = userEvent.setup()

  global.fetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      message: 'Verification code sent',
      requiresEmailVerification: true,
    }),
  })

  renderWithProvider()

  await user.click(screen.getByRole('button', { name: /^login$/i }))

  expect(localStorage.getItem('token')).toBeNull()
  expect(localStorage.getItem('loggedUser')).toBeNull()
  expect(screen.getByTestId('user')).toHaveTextContent('no-user')
})

test('logout without token clears user without calling backend', async () => {
  const user = userEvent.setup()

  localStorage.setItem(
    'loggedUser',
    JSON.stringify({
      username: 'denisa',
      permissions: ['create'],
    })
  )

  renderWithProvider()

  await user.click(screen.getByRole('button', { name: /^logout$/i }))

  expect(global.fetch).not.toHaveBeenCalled()
  expect(localStorage.getItem('token')).toBeNull()
  expect(localStorage.getItem('loggedUser')).toBeNull()
})

test('clears saved user when token is missing', () => {
  localStorage.setItem(
    'loggedUser',
    JSON.stringify({
      username: 'denisa',
      permissions: ['create'],
    })
  )

  renderWithProvider()

  expect(screen.getByTestId('user')).toHaveTextContent('no-user')
  expect(localStorage.getItem('loggedUser')).toBeNull()
  expect(localStorage.getItem('token')).toBeNull()
})

test('clears token when saved user is missing', () => {
  localStorage.setItem('token', 'saved-token')

  renderWithProvider()

  expect(screen.getByTestId('user')).toHaveTextContent('no-user')
  expect(localStorage.getItem('loggedUser')).toBeNull()
  expect(localStorage.getItem('token')).toBeNull()
})

test('login throws default error when backend has no message', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({}),
  })

  function ErrorTest() {
    const { login } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await login('bad', 'bad')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Login Default
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(screen.getByRole('button', { name: /bad login default/i }))

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('Invalid username or password')
  })
})

test('verifyLoginCode throws default error when backend rejects', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({}),
  })

  function ErrorTest() {
    const { verifyLoginCode } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await verifyLoginCode('denisa', '000000')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Verify Email
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(screen.getByRole('button', { name: /bad verify email/i }))

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('Invalid or expired login code')
  })
})

test('verifyAuthenticatorLogin throws default error when backend rejects', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({}),
  })

  function ErrorTest() {
    const { verifyAuthenticatorLogin } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await verifyAuthenticatorLogin('denisa', '000000', 'bad-token')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Verify Authenticator
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(
    screen.getByRole('button', { name: /bad verify authenticator/i })
  )

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('Invalid authenticator code')
  })
})

test('forgotPassword throws default error when backend has no message', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({}),
  })

  function ErrorTest() {
    const { forgotPassword } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await forgotPassword('missing@test.com')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Forgot Default
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(screen.getByRole('button', { name: /bad forgot default/i }))

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('Failed to generate reset code')
  })
})

test('resetPassword throws backend error when reset fails', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({
      message: 'Invalid reset code',
    }),
  })

  function ErrorTest() {
    const { resetPassword } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await resetPassword('denisa@test.com', '000000', 'newpass')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Reset Password
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(screen.getByRole('button', { name: /bad reset password/i }))

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('Invalid reset code')
  })
})

test('resetPassword throws default error when backend has no message', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({}),
  })

  function ErrorTest() {
    const { resetPassword } = useAuth()

    return (
      <button
        onClick={async () => {
          try {
            await resetPassword('denisa@test.com', '000000', 'newpass')
          } catch (err) {
            document.body.dataset.error = err.message
          }
        }}
      >
        Bad Reset Default
      </button>
    )
  }

  render(
    <AuthProvider>
      <ErrorTest />
    </AuthProvider>
  )

  await userEvent.click(screen.getByRole('button', { name: /bad reset default/i }))

  await waitFor(() => {
    expect(document.body.dataset.error).toBe('Failed to reset password')
  })
})

})