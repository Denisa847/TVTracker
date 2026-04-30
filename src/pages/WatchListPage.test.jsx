// import { render, screen } from '@testing-library/react'
// import userEvent from '@testing-library/user-event'
// import { MemoryRouter } from 'react-router-dom'
// import { vi, describe, test, expect, beforeEach } from 'vitest'
// import WatchListPage from './WatchListPage.jsx'

// const mockNavigate = vi.fn()
// const mockUseWatch = vi.fn()
// const mockSetSearchParams = vi.fn()
// const mockSearchParams = new URLSearchParams('page=1')

// vi.mock('react-router-dom', async () => {
//   const actual = await vi.importActual('react-router-dom')
//   return {
//     ...actual,
//     useNavigate: () => mockNavigate,
//     useSearchParams: () => [mockSearchParams, mockSetSearchParams],
//   }
// })

// vi.mock('../context/WatchContext', () => ({
//   useWatch: () => mockUseWatch(),
// }))

// vi.mock('../assets/hero.png', () => ({
//   default: 'hero.png',
// }))

// function renderPage() {
//   return render(
//     <MemoryRouter>
//       <WatchListPage />
//     </MemoryRouter>
//   )
// }

// describe('WatchListPage', () => {
//   beforeEach(() => {
//     mockNavigate.mockClear()
//     mockUseWatch.mockReset()
//     mockSetSearchParams.mockClear()
//     mockSearchParams.set('page', '1')
//   })

//   test('renders watch items in table', () => {
//     mockUseWatch.mockReturnValue({
//       watchItems: [
//         {
//           id: 1,
//           title: 'Dexter',
//           type: 'Series',
//           status: 'Watched',
//           rating: '⭐⭐⭐',
//         },
//         {
//           id: 2,
//           title: 'Inception',
//           type: 'Movie',
//           status: 'Watched',
//           rating: '⭐⭐⭐⭐⭐',
//         },
//       ],
//     })

//     renderPage()

//     expect(screen.getByText('Dexter')).toBeInTheDocument()
//     expect(screen.getByText('Inception')).toBeInTheDocument()
//     expect(screen.getByText('Series')).toBeInTheDocument()
//     expect(screen.getByText('Movie')).toBeInTheDocument()
//   })

//   test('shows Not Rated when rating is missing', () => {
//     mockUseWatch.mockReturnValue({
//       watchItems: [
//         {
//           id: 1,
//           title: 'Sherlock',
//           type: 'Series',
//           status: 'Not Watched',
//           rating: '',
//         },
//       ],
//     })

//     renderPage()

//     expect(screen.getByText('Not Rated')).toBeInTheDocument()
//   })

//   test('view button navigates to detail page with current page', async () => {
//     const user = userEvent.setup()

//     mockUseWatch.mockReturnValue({
//       watchItems: [
//         {
//           id: 1,
//           title: 'Dexter',
//           type: 'Series',
//           status: 'Watched',
//           rating: '⭐⭐⭐',
//         },
//       ],
//     })

//     renderPage()

//     await user.click(screen.getByRole('button', { name: /view/i }))

//     expect(mockNavigate).toHaveBeenCalledWith('/watch/1?page=1')
//   })

//   test('add button navigates to add page with current page', async () => {
//     const user = userEvent.setup()

//     mockUseWatch.mockReturnValue({
//       watchItems: [],
//     })

//     renderPage()

//     await user.click(screen.getByRole('button', { name: /add/i }))

//     expect(mockNavigate).toHaveBeenCalledWith('/add?page=1')
//   })

 

//   test('next button updates page search param', async () => {
//     const user = userEvent.setup()

//     mockUseWatch.mockReturnValue({
//       watchItems: [
//         { id: 1, title: 'Item 1', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//         { id: 2, title: 'Item 2', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//         { id: 3, title: 'Item 3', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//         { id: 4, title: 'Item 4', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//         { id: 5, title: 'Item 5', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//       ],
//     })

//     renderPage()

//     await user.click(screen.getByRole('button', { name: '>' }))

//     expect(mockSetSearchParams).toHaveBeenCalledWith({ page: '2' })
//   })

//   test('previous button updates page search param', async () => {
//     const user = userEvent.setup()
//     mockSearchParams.set('page', '2')

//     mockUseWatch.mockReturnValue({
//       watchItems: [
//         { id: 1, title: 'Item 1', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//         { id: 2, title: 'Item 2', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//         { id: 3, title: 'Item 3', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//         { id: 4, title: 'Item 4', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//         { id: 5, title: 'Item 5', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//       ],
//     })

//     renderPage()

//     await user.click(screen.getByRole('button', { name: '<' }))

//     expect(mockSetSearchParams).toHaveBeenCalledWith({ page: '1' })
//   })


//   test('resets page to totalPages when current page is too high', () => {
//   mockSearchParams.set('page', '5')

//   mockUseWatch.mockReturnValue({
//     watchItems: [
//       { id: 1, title: 'Item 1', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//       { id: 2, title: 'Item 2', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//       { id: 3, title: 'Item 3', type: 'Movie', status: 'Watched', rating: '⭐⭐⭐' },
//     ],
//   })

//   renderPage()

//   expect(mockSetSearchParams).toHaveBeenCalledWith({ page: '1' })
// })

// test('resets page to 1 when there are no items and page is not 1', () => {
//   mockSearchParams.set('page', '3')

//   mockUseWatch.mockReturnValue({
//     watchItems: [],
//   })

//   renderPage()

//   expect(mockSetSearchParams).toHaveBeenCalledWith({ page: '1' })
// })
// })


import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, test, expect, beforeEach } from 'vitest'
import WatchListPage from './WatchListPage.jsx'

const mockNavigate = vi.fn()
const mockUseWatch = vi.fn()
const mockSetSearchParams = vi.fn()
const mockSearchParams = new URLSearchParams('page=1')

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
    expect(screen.getByText('Series')).toBeInTheDocument()
    expect(screen.getByText('Movie')).toBeInTheDocument()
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
})