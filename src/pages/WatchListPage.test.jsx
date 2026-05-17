import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, test, expect, beforeEach } from 'vitest'
import WatchListPage from './WatchListPage.jsx'

const {
  mockNavigate,
  mockUseWatch,
  mockSetSearchParams,
  mockSearchParams,
  mockLogout,
  mockHasPermission,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockUseWatch: vi.fn(),
  mockSetSearchParams: vi.fn(),
  mockSearchParams: new URLSearchParams('page=1'),
  mockLogout: vi.fn(),
  mockHasPermission: vi.fn(() => true),
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: {
      username: 'Denisa8',
      role: 'admin',
    },
    hasPermission: mockHasPermission,
    logout: mockLogout,
  }),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useSearchParams: () => [mockSearchParams, mockSetSearchParams],
  }
})

vi.mock('../context/WatchContext', () => ({
  useWatch: () => mockUseWatch(),
}))

vi.mock('../assets/hero.png', () => ({
  default: 'hero.png',
}))

function createWatchMock(overrides = {}) {
  return {
    watchItems: [],
    totalPages: 1,
    loading: false,
    error: '',
    isOnline: true,
    fetchWatchItems: vi.fn(),
    ...overrides,
  }
}

function renderPage() {
  return render(
    <MemoryRouter>
      <WatchListPage />
    </MemoryRouter>
  )
}


describe('WatchListPage', () => {
  beforeEach(() => {
  mockNavigate.mockClear()
  mockUseWatch.mockReset()
  mockSetSearchParams.mockClear()
  mockSearchParams.set('page', '1')
  mockLogout.mockClear()
  mockHasPermission.mockReturnValue(true)
  localStorage.clear()

  global.fetch = vi.fn()
})
  test('renders watch items in table', () => {
  mockUseWatch.mockReturnValue(
    createWatchMock({
      watchItems: [
        {
          id: 1,
          title: 'Dexter',
          type: 'Series',
          status: 'Watched',
          rating: '⭐⭐⭐',
        },
        {
          id: 2,
          title: 'Inception',
          type: 'Movie',
          status: 'Watched',
          rating: '⭐⭐⭐⭐⭐',
        },
      ],
      totalPages: 1,
    })
  )

  renderPage()

  expect(screen.getByText('Dexter')).toBeInTheDocument()
  expect(screen.getByText('Inception')).toBeInTheDocument()

  expect(screen.getAllByText('Series').length).toBeGreaterThan(0)
  expect(screen.getAllByText('Movie').length).toBeGreaterThan(0)
})

test('filters watch items and shows filtered result', async () => {
  const user = userEvent.setup()

  localStorage.setItem('token', 'fake-token')

  mockUseWatch.mockReturnValue(
    createWatchMock({
      watchItems: [],
    })
  )

  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      data: [
        {
          id: 10,
          title: 'Breaking Bad',
          type: 'Series',
          status: 'Watched',
          rating: '⭐⭐⭐⭐⭐',
        },
      ],
    }),
  })

  renderPage()

  await user.selectOptions(screen.getByDisplayValue('All Types'), 'Series')
  await user.selectOptions(screen.getByDisplayValue('All Statuses'), 'Watched')
  await user.type(screen.getByPlaceholderText('Genre'), 'Crime')

  await user.click(screen.getByRole('button', { name: /filter/i }))

  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('/watch-items/filter/search?type=Series&status=Watched&genre=Crime'),
    {
      headers: {
        Authorization: 'Bearer fake-token',
      },
    }
  )

  expect(await screen.findByText('Breaking Bad')).toBeInTheDocument()
  expect(mockSetSearchParams).toHaveBeenCalledWith({ page: '1' })
})

test('clear filter resets inputs and shows original watch items', async () => {
  const user = userEvent.setup()

  mockUseWatch.mockReturnValue(
    createWatchMock({
      watchItems: [
        {
          id: 1,
          title: 'Original Movie',
          type: 'Movie',
          status: 'Watching',
          rating: '⭐⭐⭐',
        },
      ],
    })
  )

  renderPage()

  const genreInput = screen.getByPlaceholderText('Genre')

  await user.selectOptions(screen.getByDisplayValue('All Types'), 'Movie')
  await user.selectOptions(screen.getByDisplayValue('All Statuses'), 'Watching')
  await user.type(genreInput, 'Action')

  await user.click(screen.getByRole('button', { name: /clear/i }))

  expect(screen.getByDisplayValue('All Types')).toBeInTheDocument()
  expect(screen.getByDisplayValue('All Statuses')).toBeInTheDocument()
  expect(genreInput).toHaveValue('')
  expect(screen.getByText('Original Movie')).toBeInTheDocument()
})

  test('shows Not Rated when rating is missing', () => {
    mockUseWatch.mockReturnValue(
      createWatchMock({
        watchItems: [
          {
            id: 1,
            title: 'Sherlock',
            type: 'Series',
            status: 'Not Watched',
            rating: '',
          },
        ],
      })
    )

    renderPage()

    expect(screen.getByText('Not Rated')).toBeInTheDocument()
  })

  test('shows loading message', () => {
    mockUseWatch.mockReturnValue(
      createWatchMock({
        loading: true,
      })
    )

    renderPage()

    expect(screen.getByText('Loading watch items...')).toBeInTheDocument()
  })

  test('shows error message', () => {
    mockUseWatch.mockReturnValue(
      createWatchMock({
        error: 'Failed to load items',
      })
    )

    renderPage()

    expect(screen.getByText('Failed to load items')).toBeInTheDocument()
  })

  test('calls fetchWatchItems with current page on mount', () => {
    const fetchWatchItems = vi.fn()

    mockUseWatch.mockReturnValue(
      createWatchMock({
        fetchWatchItems,
      })
    )

    renderPage()

    expect(fetchWatchItems).toHaveBeenCalledWith(1)
  })

  test('view button navigates to detail page with current page', async () => {
    const user = userEvent.setup()

    mockUseWatch.mockReturnValue(
      createWatchMock({
        watchItems: [
          {
            id: 1,
            title: 'Dexter',
            type: 'Series',
            status: 'Watched',
            rating: '⭐⭐⭐',
          },
        ],
      })
    )

    renderPage()

    await user.click(screen.getByRole('button', { name: /view/i }))

    expect(mockNavigate).toHaveBeenCalledWith('/watch/1?page=1')
  })

  test('add button navigates to add page with current page', async () => {
    const user = userEvent.setup()

    mockUseWatch.mockReturnValue(createWatchMock())

    renderPage()

    await user.click(screen.getByRole('button', { name: /add/i }))

    expect(mockNavigate).toHaveBeenCalledWith('/add?page=1')
  })

  test('next button updates page search param', async () => {
    const user = userEvent.setup()

    mockUseWatch.mockReturnValue(
      createWatchMock({
        watchItems: [
          { id: 1, title: 'Item 1', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
          { id: 2, title: 'Item 2', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
          { id: 3, title: 'Item 3', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
          { id: 4, title: 'Item 4', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
        ],
        totalPages: 2,
      })
    )

    renderPage()

    await user.click(screen.getByRole('button', { name: '>' }))

    expect(mockSetSearchParams).toHaveBeenCalledWith({ page: '2' })
  })

  test('previous button updates page search param', async () => {
    const user = userEvent.setup()
    mockSearchParams.set('page', '2')

    mockUseWatch.mockReturnValue(
      createWatchMock({
        watchItems: [
          { id: 1, title: 'Item 1', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
          { id: 2, title: 'Item 2', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
        ],
        totalPages: 2,
      })
    )

    renderPage()

    await user.click(screen.getByRole('button', { name: '<' }))

    expect(mockSetSearchParams).toHaveBeenCalledWith({ page: '1' })
  })

  test('resets page to totalPages when current page is too high', () => {
    mockSearchParams.set('page', '5')

    mockUseWatch.mockReturnValue(
      createWatchMock({
        watchItems: [
          { id: 1, title: 'Item 1', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
          { id: 2, title: 'Item 2', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
        ],
        totalPages: 2,
      })
    )

    renderPage()

    expect(mockSetSearchParams).toHaveBeenCalledWith({ page: '2' })
  })

  test('resets page to 1 when there are no items and page is not 1', () => {
    mockSearchParams.set('page', '3')

    mockUseWatch.mockReturnValue(
      createWatchMock({
        watchItems: [],
        totalPages: 0,
      })
    )

    renderPage()

    expect(mockSetSearchParams).toHaveBeenCalledWith({ page: '1' })
  })


  test('renders logged in user info', () => {
  mockUseWatch.mockReturnValue(createWatchMock())

  renderPage()

  expect(screen.getByText('Denisa8')).toBeInTheDocument()
  expect(screen.getByText('admin')).toBeInTheDocument()
})

test('setup authenticator button navigates to authenticator setup page', async () => {
  const user = userEvent.setup()

  mockUseWatch.mockReturnValue(createWatchMock())

  renderPage()

  await user.click(screen.getByRole('button', { name: /setup authenticator/i }))

  expect(mockNavigate).toHaveBeenCalledWith('/authenticator-setup')
})

test('chat button navigates to chat page', async () => {
  const user = userEvent.setup()

  mockUseWatch.mockReturnValue(createWatchMock())

  renderPage()

  await user.click(screen.getByRole('button', { name: /chat/i }))

  expect(mockNavigate).toHaveBeenCalledWith('/chat')
})

test('statistics demo button navigates to realtime demo page', async () => {
  const user = userEvent.setup()

  mockUseWatch.mockReturnValue(createWatchMock())

  renderPage()

  await user.click(screen.getByRole('button', { name: /statistics demo/i }))

  expect(mockNavigate).toHaveBeenCalledWith('/realtime-demo')
})

test('logout calls logout and navigates to login', async () => {
  const user = userEvent.setup()

  mockUseWatch.mockReturnValue(createWatchMock())
  mockLogout.mockResolvedValue()

  renderPage()

  await user.click(screen.getByRole('button', { name: /logout/i }))

  expect(mockLogout).toHaveBeenCalled()
  expect(mockNavigate).toHaveBeenCalledWith('/login')
})

test('does not show ADD button when user has no create permission', () => {
  mockHasPermission.mockReturnValue(false)
  mockUseWatch.mockReturnValue(createWatchMock())

  renderPage()

  expect(screen.queryByRole('button', { name: /add/i })).not.toBeInTheDocument()
})

test('shows offline message when app is offline', () => {
  mockUseWatch.mockReturnValue(
    createWatchMock({
      isOnline: false,
    })
  )

  renderPage()

  expect(screen.getByText('Showing offline data')).toBeInTheDocument()
})
})