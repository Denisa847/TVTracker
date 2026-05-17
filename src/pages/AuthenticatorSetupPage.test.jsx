import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest'
import AuthenticatorSetupPage from './AuthenticatorSetupPage.jsx'

const { mockNavigate } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
}))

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

function renderPage() {
  return render(
    <MemoryRouter>
      <AuthenticatorSetupPage />
    </MemoryRouter>
  )
}

describe('AuthenticatorSetupPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
    localStorage.clear()
    localStorage.setItem('token', 'fake-token')
    global.fetch = vi.fn()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('renders setup page with generate button', () => {
    renderPage()

    expect(
      screen.getByRole('heading', { name: /setup authenticator/i })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: /generate qr code/i })
    ).toBeInTheDocument()

    expect(screen.getByText(/back/i)).toBeInTheDocument()
  })

  test('generates QR code successfully', async () => {
    const user = userEvent.setup()

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        qrCodeUrl: 'data:image/png;base64,fake-qr',
      }),
    })

    renderPage()

    await user.click(screen.getByRole('button', { name: /generate qr code/i }))

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/authenticator/setup'),
      {
        method: 'POST',
        headers: {
          Authorization: 'Bearer fake-token',
        },
      }
    )

    expect(
      await screen.findByText(/scan this qr code with your phone authenticator app/i)
    ).toBeInTheDocument()

    const qrImage = screen.getByAltText(/authenticator qr code/i)
    expect(qrImage).toHaveAttribute('src', 'data:image/png;base64,fake-qr')

    expect(screen.getByPlaceholderText(/code from phone app/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /enable authenticator/i })).toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: /generate qr code/i })
    ).not.toBeInTheDocument()
  })

  test('shows error when QR generation fails', async () => {
    const user = userEvent.setup()

    global.fetch.mockResolvedValue({
      ok: false,
      json: async () => ({
        message: 'Unauthorized',
      }),
    })

    renderPage()

    await user.click(screen.getByRole('button', { name: /generate qr code/i }))

    expect(await screen.findByText('Unauthorized')).toBeInTheDocument()
    expect(screen.queryByAltText(/authenticator qr code/i)).not.toBeInTheDocument()
  })

  test('enables authenticator successfully and navigates to watchlist', async () => {
  const user = userEvent.setup()

  global.fetch
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        qrCodeUrl: 'data:image/png;base64,fake-qr',
      }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Authenticator enabled successfully!',
      }),
    })

  renderPage()

  await user.click(screen.getByRole('button', { name: /generate qr code/i }))

  await user.type(
    await screen.findByPlaceholderText(/code from phone app/i),
    '123456'
  )

  await user.click(screen.getByRole('button', { name: /enable authenticator/i }))

  expect(global.fetch).toHaveBeenLastCalledWith(
    expect.stringContaining('/auth/authenticator/enable'),
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer fake-token',
      },
      body: JSON.stringify({ code: '123456' }),
    }
  )

  expect(
    await screen.findByText('Authenticator enabled successfully!')
  ).toBeInTheDocument()

  await waitFor(
    () => {
      expect(mockNavigate).toHaveBeenCalledWith('/watchlist')
    },
    { timeout: 1000 }
  )
})



  test('shows error when enabling authenticator fails', async () => {
    const user = userEvent.setup()

    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          qrCodeUrl: 'data:image/png;base64,fake-qr',
        }),
      })
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          message: 'Invalid authenticator code',
        }),
      })

    renderPage()

    await user.click(screen.getByRole('button', { name: /generate qr code/i }))

    await user.type(
      await screen.findByPlaceholderText(/code from phone app/i),
      '000000'
    )

    await user.click(screen.getByRole('button', { name: /enable authenticator/i }))

    expect(await screen.findByText('Invalid authenticator code')).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  test('back text navigates to watchlist', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.click(screen.getByText(/^back$/i))

    expect(mockNavigate).toHaveBeenCalledWith('/watchlist')
  })

  test('clears old error when generating QR again', async () => {
    const user = userEvent.setup()

    global.fetch
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          message: 'Unauthorized',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          qrCodeUrl: 'data:image/png;base64,fake-qr',
        }),
      })

    renderPage()

    await user.click(screen.getByRole('button', { name: /generate qr code/i }))
    expect(await screen.findByText('Unauthorized')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /generate qr code/i }))

    expect(screen.queryByText('Unauthorized')).not.toBeInTheDocument()
    expect(await screen.findByAltText(/authenticator qr code/i)).toBeInTheDocument()
  })
})