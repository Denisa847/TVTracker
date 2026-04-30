// import { render, screen } from '@testing-library/react'
// import userEvent from '@testing-library/user-event'
// import { MemoryRouter, Routes, Route } from 'react-router-dom'
// import { vi, describe, test, expect, beforeEach } from 'vitest'
// import WatchDetailPage from './WatchDetailPage.jsx'

// const mockDeleteItem = vi.fn()
// const mockGetItemById = vi.fn()
// const mockNavigate = vi.fn()

// vi.mock('react-router-dom', async () => {
//   const actual = await vi.importActual('react-router-dom')
//   return {
//     ...actual,
//     useNavigate: () => mockNavigate,
//   }
// })

// vi.mock('../context/WatchContext', () => ({
//   useWatch: () => ({
//     getItemById: mockGetItemById,
//     deleteItem: mockDeleteItem,
//   }),
// }))

// function renderPage(path = '/watch/1?page=1') {
//   return render(
//     <MemoryRouter initialEntries={[path]}>
//       <Routes>
//         <Route path="/watch/:id" element={<WatchDetailPage />} />
//       </Routes>
//     </MemoryRouter>
//   )
// }

// describe('WatchDetailPage', () => {
//   beforeEach(() => {
//     mockDeleteItem.mockClear()
//     mockGetItemById.mockClear()
//     mockNavigate.mockClear()
//   })

//   test('renders series item details', () => {
//     mockGetItemById.mockReturnValue({
//       id: 1,
//       title: 'Dexter',
//       type: 'Series',
//       status: 'Watched',
//       rating: '⭐⭐⭐',
//       genre: 'Crime / Drama',
//       seasons: 8,
//       description: 'A forensic expert leads a secret double life.',
//     })

//     renderPage('/watch/1?page=1')

//     expect(screen.getByText('Dexter')).toBeInTheDocument()
//     expect(screen.getByText('Watched')).toBeInTheDocument()
//     expect(screen.getByText('Crime / Drama')).toBeInTheDocument()
    
//   })


//   test('not found back button navigates to watchlist with page query', async () => {
//     const user = userEvent.setup()

//     mockGetItemById.mockReturnValue(undefined)

//     renderPage('/watch/999?page=2')

//     await user.click(screen.getByRole('button', { name: /back/i }))

//     expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=2')
//   })

// //   test('defaults return page to 1 when page query is missing', async () => {
// //     const user = userEvent.setup()

// //     mockGetItemById.mockReturnValue({
// //       id: 1,
// //       title: 'Dexter',
// //       type: 'Series',
// //       status: 'Watched',
// //       rating: '⭐⭐⭐',
// //       genre: 'Crime / Drama',
// //       seasons: 8,
// //       description: 'A forensic expert leads a secret double life.',
// //     })

// //     renderPage('/watch/1')

// //     await user.click(screen.getByRole('button', { name: /back/i }))

// //     expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=1')
// //   })

//   test('edit button navigates to edit page with returnTo', async () => {
//     const user = userEvent.setup()

//     mockGetItemById.mockReturnValue({
//       id: 1,
//       title: 'Dexter',
//       type: 'Series',
//       status: 'Watched',
//       rating: '⭐⭐⭐',
//       genre: 'Crime / Drama',
//       seasons: 8,
//       description: 'A forensic expert leads a secret double life.',
//     })

//     renderPage('/watch/1?page=2')

//     await user.click(screen.getByRole('button', { name: /edit/i }))

//     expect(mockNavigate).toHaveBeenCalledWith(
//       '/edit/1?page=2&returnTo=%2Fwatch%2F1%3Fpage%3D2'
//     )
//   })

//   test('delete confirmation appears and cancel hides it', async () => {
//     const user = userEvent.setup()

//     mockGetItemById.mockReturnValue({
//       id: 1,
//       title: 'Dexter',
//       type: 'Series',
//       status: 'Watched',
//       rating: '⭐⭐⭐',
//       genre: 'Crime / Drama',
//       seasons: 8,
//       description: 'A forensic expert leads a secret double life.',
//     })

//     renderPage('/watch/1?page=1')

//     await user.click(screen.getByRole('button', { name: /^delete$/i }))

//     expect(
//       screen.getByText('Are you sure you want to delete this item?')
//     ).toBeInTheDocument()

//     await user.click(screen.getByRole('button', { name: /cancel/i }))

//     expect(
//       screen.queryByText('Are you sure you want to delete this item?')
//     ).not.toBeInTheDocument()
//   })

//   test('delete confirmation deletes item and navigates', async () => {
//     const user = userEvent.setup()

//     mockGetItemById.mockReturnValue({
//       id: 1,
//       title: 'Dexter',
//       type: 'Series',
//       status: 'Watched',
//       rating: '⭐⭐⭐',
//       genre: 'Crime / Drama',
//       seasons: 8,
//       description: 'A forensic expert leads a secret double life.',
//     })

//     renderPage('/watch/1?page=3')

//     await user.click(screen.getByRole('button', { name: /^delete$/i }))
//     await user.click(screen.getByRole('button', { name: /yes, delete/i }))

//     expect(mockDeleteItem).toHaveBeenCalledWith('1')
//     expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=3')
//   })

  
//   test('shows fallback values for missing general fields', () => {
//     mockGetItemById.mockReturnValue({
//       id: 1,
//       title: 'Unknown Title',
//       type: '',
//       status: '',
//       rating: '',
//       genre: '',
//       description: '',
//     })

//     renderPage('/watch/1?page=1')

//     expect(screen.getByText('Unknown Title')).toBeInTheDocument()
//     expect(screen.getByText('Not Rated')).toBeInTheDocument()
//     expect(screen.getByText('No description available.')).toBeInTheDocument()
//     expect(screen.getAllByText('N/A').length).toBeGreaterThanOrEqual(3)
//   })

//   test('does not render seasons for movie items', () => {
//     mockGetItemById.mockReturnValue({
//       id: 2,
//       title: 'Inception',
//       type: 'Movie',
//       status: 'Watched',
//       rating: '⭐⭐⭐⭐⭐',
//       genre: 'Sci-Fi',
//       duration: 148,
//       description: 'A dream thriller.',
//     })

//     renderPage('/watch/2?page=1')

   
//     expect(screen.getByText('148 min')).toBeInTheDocument()
//   })
// })

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { vi, describe, test, expect, beforeEach } from 'vitest'
import WatchDetailPage from './WatchDetailPage.jsx'

const mockDeleteItem = vi.fn()
const mockGetItemById = vi.fn()
const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('../context/WatchContext', () => ({
  useWatch: () => ({
    getItemById: mockGetItemById,
    deleteItem: mockDeleteItem,
  }),
}))

function renderPage(path = '/watch/1?page=1') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/watch/:id" element={<WatchDetailPage />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('WatchDetailPage', () => {
  beforeEach(() => {
    mockDeleteItem.mockReset()
    mockGetItemById.mockReset()
    mockNavigate.mockReset()
    mockDeleteItem.mockResolvedValue({})
    mockGetItemById.mockResolvedValue(undefined)
  })

  test('renders series item details', async () => {
    mockGetItemById.mockResolvedValue({
      id: 1,
      title: 'Dexter',
      type: 'Series',
      status: 'Watched',
      rating: '⭐⭐⭐',
      genre: 'Crime / Drama',
      seasons: 8,
      description: 'A forensic expert leads a secret double life.',
    })

    renderPage('/watch/1?page=1')

    expect(await screen.findByText('Dexter')).toBeInTheDocument()
    expect(screen.getByText('Watched')).toBeInTheDocument()
    expect(screen.getByText('Crime / Drama')).toBeInTheDocument()
    expect(screen.getByText('8')).toBeInTheDocument()
  })

  test('not found back button navigates to watchlist with page query', async () => {
    const user = userEvent.setup()

    mockGetItemById.mockResolvedValue(null)

    renderPage('/watch/999?page=2')

    expect(await screen.findByText('Item not found')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /back/i }))

    expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=2')
  })

  test('edit button navigates to edit page with returnTo', async () => {
    const user = userEvent.setup()

    mockGetItemById.mockResolvedValue({
      id: 1,
      title: 'Dexter',
      type: 'Series',
      status: 'Watched',
      rating: '⭐⭐⭐',
      genre: 'Crime / Drama',
      seasons: 8,
      description: 'A forensic expert leads a secret double life.',
    })

    renderPage('/watch/1?page=2')

    expect(await screen.findByText('Dexter')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /edit/i }))

    expect(mockNavigate).toHaveBeenCalledWith(
      '/edit/1?page=2&returnTo=%2Fwatch%2F1%3Fpage%3D2'
    )
  })

  test('delete confirmation appears and cancel hides it', async () => {
    const user = userEvent.setup()

    mockGetItemById.mockResolvedValue({
      id: 1,
      title: 'Dexter',
      type: 'Series',
      status: 'Watched',
      rating: '⭐⭐⭐',
      genre: 'Crime / Drama',
      seasons: 8,
      description: 'A forensic expert leads a secret double life.',
    })

    renderPage('/watch/1?page=1')

    expect(await screen.findByText('Dexter')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^delete$/i }))

    expect(
      screen.getByText('Are you sure you want to delete this item?')
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /cancel/i }))

    expect(
      screen.queryByText('Are you sure you want to delete this item?')
    ).not.toBeInTheDocument()
  })

  test('delete confirmation deletes item and navigates', async () => {
    const user = userEvent.setup()

    mockGetItemById.mockResolvedValue({
      id: 1,
      title: 'Dexter',
      type: 'Series',
      status: 'Watched',
      rating: '⭐⭐⭐',
      genre: 'Crime / Drama',
      seasons: 8,
      description: 'A forensic expert leads a secret double life.',
    })

    renderPage('/watch/1?page=3')

    expect(await screen.findByText('Dexter')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^delete$/i }))
    await user.click(screen.getByRole('button', { name: /yes, delete/i }))

    await waitFor(() => {
      expect(mockDeleteItem).toHaveBeenCalledWith('1')
    })

    expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=3')
  })

  test('shows fallback values for missing general fields', async () => {
    mockGetItemById.mockResolvedValue({
      id: 1,
      title: 'Unknown Title',
      type: '',
      status: '',
      rating: '',
      genre: '',
      description: '',
    })

    renderPage('/watch/1?page=1')

    expect(await screen.findByText('Unknown Title')).toBeInTheDocument()
    expect(screen.getByText('Not Rated')).toBeInTheDocument()
    expect(screen.getByText('No description available.')).toBeInTheDocument()
    expect(screen.getAllByText('N/A').length).toBeGreaterThanOrEqual(3)
  })

  test('shows error message when loading item fails', async () => {
  mockGetItemById.mockRejectedValue(new Error('Failed to load item'))

  renderPage('/watch/1?page=1')

  expect(await screen.findByText('Failed to load item')).toBeInTheDocument()
})

test('back button navigates to watchlist from detail page', async () => {
  const user = userEvent.setup()

  mockGetItemById.mockResolvedValue({
    id: 1,
    title: 'Dexter',
    type: 'Series',
    status: 'Watched',
    rating: '⭐⭐⭐',
    genre: 'Crime / Drama',
    seasons: 8,
    description: 'A forensic expert leads a secret double life.',
  })

  renderPage('/watch/1?page=3')

  expect(await screen.findByText('Dexter')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: /^back$/i }))

  expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=3')
})

  test('does not render seasons for movie items', async () => {
    mockGetItemById.mockResolvedValue({
      id: 2,
      title: 'Inception',
      type: 'Movie',
      status: 'Watched',
      rating: '⭐⭐⭐⭐⭐',
      genre: 'Sci-Fi',
      duration: 148,
      description: 'A dream thriller.',
    })

    renderPage('/watch/2?page=1')

    expect(await screen.findByText('Inception')).toBeInTheDocument()
    expect(screen.getByText('148 min')).toBeInTheDocument()
    expect(screen.queryByText('Seasons:')).not.toBeInTheDocument()
  })

  test('shows fallback delete error message when delete error has no message', async () => {
  const user = userEvent.setup()

  mockGetItemById.mockResolvedValue({
    id: 1,
    title: 'Dexter',
    type: 'Series',
    status: 'Watched',
    rating: '⭐⭐⭐',
    genre: 'Crime / Drama',
    seasons: 8,
    description: 'A forensic expert leads a secret double life.',
  })

  mockDeleteItem.mockRejectedValue({})

  renderPage('/watch/1?page=1')

  expect(await screen.findByText('Dexter')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: /^delete$/i }))
  await user.click(screen.getByRole('button', { name: /yes, delete/i }))

  expect(await screen.findByText('Failed to delete item')).toBeInTheDocument()
})
})