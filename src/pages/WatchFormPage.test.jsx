// import { render, screen } from '@testing-library/react'
// import userEvent from '@testing-library/user-event'
// import { MemoryRouter, Routes, Route } from 'react-router-dom'
// import { vi, describe, test, expect, beforeEach } from 'vitest'
// import WatchFormPage from './WatchFormPage'

// const mockAddItem = vi.fn()
// const mockUpdateItem = vi.fn()
// const mockGetItemById = vi.fn()
// const mockNavigate = vi.fn()
// let mockWatchItems = []

// vi.mock('react-router-dom', async () => {
//   const actual = await vi.importActual('react-router-dom')
//   return {
//     ...actual,
//     useNavigate: () => mockNavigate,
//   }
// })

// vi.mock('../context/WatchContext', () => ({
//   useWatch: () => ({
//     addItem: mockAddItem,
//     updateItem: mockUpdateItem,
//     getItemById: mockGetItemById,
//     watchItems: mockWatchItems,
//   }),
// }))

// function renderAddPage(path = '/add') {
//   return render(
//     <MemoryRouter initialEntries={[path]}>
//       <Routes>
//         <Route path="/add" element={<WatchFormPage />} />
//       </Routes>
//     </MemoryRouter>
//   )
// }

// function renderEditPage(
//   path = '/edit/1?page=2&returnTo=%2Fwatchlist%3Fpage%3D2'
// ) {
//   return render(
//     <MemoryRouter initialEntries={[path]}>
//       <Routes>
//         <Route path="/edit/:id" element={<WatchFormPage />} />
//       </Routes>
//     </MemoryRouter>
//   )
// }

// describe('WatchFormPage', () => {
//   beforeEach(() => {
//     mockAddItem.mockClear()
//     mockUpdateItem.mockClear()
//     mockGetItemById.mockClear()
//     mockNavigate.mockClear()
//     mockWatchItems = []
//   })

//   test('shows validation error when required fields are missing', async () => {
//     const user = userEvent.setup()
//     mockGetItemById.mockReturnValue(undefined)

//     renderAddPage()

//     await user.click(screen.getByRole('button', { name: /save/i }))

//     expect(
//       screen.getByText('Please fill in title, type, and status.')
//     ).toBeInTheDocument()
//     expect(mockAddItem).not.toHaveBeenCalled()
//   })

//   test('shows validation error when series seasons is less than 1', async () => {
//     const user = userEvent.setup()
//     mockGetItemById.mockReturnValue(undefined)

//     renderAddPage()

//     await user.type(screen.getByPlaceholderText('Title'), 'Dexter')
//     await user.selectOptions(screen.getByDisplayValue('Select type'), 'Series')
//     await user.selectOptions(screen.getByDisplayValue('Select status'), 'Watched')
//     await user.type(screen.getByPlaceholderText('Seasons'), '0')
//     await user.click(screen.getByRole('button', { name: /save/i }))

//     expect(screen.getByText('Seasons must be at least 1.')).toBeInTheDocument()
//     expect(mockAddItem).not.toHaveBeenCalled()
//   })

//   test('shows validation error when movie duration is less than 1', async () => {
//     const user = userEvent.setup()
//     mockGetItemById.mockReturnValue(undefined)

//     renderAddPage()

//     await user.type(screen.getByPlaceholderText('Title'), 'Titanic')
//     await user.selectOptions(screen.getByDisplayValue('Select type'), 'Movie')
//     await user.selectOptions(screen.getByDisplayValue('Select status'), 'Watched')
//     await user.type(screen.getByPlaceholderText('Duration (minutes)'), '0')
//     await user.click(screen.getByRole('button', { name: /save/i }))

//     expect(
//       screen.getByText('Duration must be at least 1 minute.')
//     ).toBeInTheDocument()
//     expect(mockAddItem).not.toHaveBeenCalled()
//   })

//   test('calls addItem and navigates when add form is valid', async () => {
//     const user = userEvent.setup()
//     mockGetItemById.mockReturnValue(undefined)

//     renderAddPage()

//     await user.type(screen.getByPlaceholderText('Title'), 'Inception')
//     await user.selectOptions(screen.getByDisplayValue('Select type'), 'Movie')
//     await user.selectOptions(screen.getByDisplayValue('Select status'), 'Watched')
//     await user.selectOptions(screen.getByDisplayValue('Select rating'), '⭐⭐⭐⭐⭐')
//     await user.type(screen.getByPlaceholderText('Genre'), 'Sci-Fi')
//     await user.type(screen.getByPlaceholderText('Duration (minutes)'), '148')
//     await user.type(screen.getByPlaceholderText('Description'), 'A dream thriller.')
//     await user.click(screen.getByRole('button', { name: /save/i }))

//     expect(mockAddItem).toHaveBeenCalledWith({
//       title: 'Inception',
//       type: 'Movie',
//       status: 'Watched',
//       rating: '⭐⭐⭐⭐⭐',
//       genre: 'Sci-Fi',
//       seasons: '',
//       duration: 148,
//       description: 'A dream thriller.',
//     })

//     expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=1')
//   })

//   test('loads existing item data in edit mode and calls updateItem', async () => {
//     const user = userEvent.setup()

//     mockGetItemById.mockReturnValue({
//       id: 1,
//       title: 'Dexter',
//       type: 'Series',
//       status: 'Watched',
//       rating: '⭐⭐⭐',
//       genre: 'Crime / Drama',
//       seasons: 8,
//       duration: '',
//       description: 'A forensic expert leads a secret double life.',
//     })

//     renderEditPage()

//     expect(screen.getByDisplayValue('Dexter')).toBeInTheDocument()
//     expect(screen.getByDisplayValue('Crime / Drama')).toBeInTheDocument()
//     expect(screen.getByDisplayValue('8')).toBeInTheDocument()

//     await user.clear(screen.getByPlaceholderText('Title'))
//     await user.type(screen.getByPlaceholderText('Title'), 'Dexter Updated')
//     await user.click(screen.getByRole('button', { name: /save/i }))

//     expect(mockUpdateItem).toHaveBeenCalledWith({
//       id: 1,
//       title: 'Dexter Updated',
//       type: 'Series',
//       status: 'Watched',
//       rating: '⭐⭐⭐',
//       genre: 'Crime / Drama',
//       seasons: 8,
//       duration: '',
//       description: 'A forensic expert leads a secret double life.',
//     })

//     expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=2')
//   })

//   test('cancel button navigates back to watchlist page 1 in add mode', async () => {
//     const user = userEvent.setup()
//     mockGetItemById.mockReturnValue(undefined)

//     renderAddPage()

//     await user.click(screen.getByRole('button', { name: /cancel/i }))

//     expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=1')
//   })

//   test('shows duplicate error in edit mode when another item has same title and type', async () => {
//   const user = userEvent.setup()

//   mockWatchItems = [
//     {
//       id: 1,
//       title: 'Dexter',
//       type: 'Series',
//       status: 'Watched',
//       rating: '⭐⭐⭐',
//       genre: 'Crime / Drama',
//       seasons: 8,
//       duration: '',
//       description: 'Original',
//     },
//     {
//       id: 2,
//       title: 'Inception',
//       type: 'Movie',
//       status: 'Watched',
//       rating: '⭐⭐⭐⭐⭐',
//       genre: 'Sci-Fi',
//       duration: 148,
//       seasons: '',
//       description: 'Existing duplicate target',
//     },
//   ]

//   mockGetItemById.mockReturnValue({
//     id: 1,
//     title: 'Dexter',
//     type: 'Series',
//     status: 'Watched',
//     rating: '⭐⭐⭐',
//     genre: 'Crime / Drama',
//     seasons: 8,
//     duration: '',
//     description: 'Original',
//   })

//   renderEditPage()

//   await user.clear(screen.getByPlaceholderText('Title'))
//   await user.type(screen.getByPlaceholderText('Title'), 'Inception')

//   const selects = screen.getAllByRole('combobox')
//   await user.selectOptions(selects[0], 'Movie')
//   await user.click(screen.getByRole('button', { name: /save/i }))

//   expect(
//     screen.getByText('An item with the same title and type already exists.')
//   ).toBeInTheDocument()
//   expect(mockUpdateItem).not.toHaveBeenCalled()
// })

//   test('cancel button navigates to returnTo in edit mode', async () => {
//     const user = userEvent.setup()

//     mockGetItemById.mockReturnValue({
//       id: 1,
//       title: 'Dexter',
//       type: 'Series',
//       status: 'Watched',
//       rating: '⭐⭐⭐',
//       genre: 'Crime / Drama',
//       seasons: 8,
//       duration: '',
//       description: 'A forensic expert leads a secret double life.',
//     })

//     renderEditPage('/edit/1?page=2&returnTo=%2Fwatch%2F1%3Fpage%3D2')

//     await user.click(screen.getByRole('button', { name: /cancel/i }))

//     expect(mockNavigate).toHaveBeenCalledWith('/watch/1?page=2')
//   })
// })


import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { vi, describe, test, expect, beforeEach } from 'vitest'
import WatchFormPage from './WatchFormPage'

const mockAddItem = vi.fn()
const mockUpdateItem = vi.fn()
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
    addItem: mockAddItem,
    updateItem: mockUpdateItem,
    getItemById: mockGetItemById,
  }),
}))

function renderAddPage(path = '/add') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/add" element={<WatchFormPage />} />
      </Routes>
    </MemoryRouter>
  )
}

function renderEditPage(
  path = '/edit/1?page=2&returnTo=%2Fwatchlist%3Fpage%3D2'
) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/edit/:id" element={<WatchFormPage />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('WatchFormPage', () => {
  beforeEach(() => {
    mockAddItem.mockReset()
    mockUpdateItem.mockReset()
    mockGetItemById.mockReset()
    mockNavigate.mockReset()
    mockAddItem.mockResolvedValue({})
    mockUpdateItem.mockResolvedValue({})
    mockGetItemById.mockResolvedValue(undefined)
  })

  test('shows validation error when required fields are missing', async () => {
    const user = userEvent.setup()

    renderAddPage()

    await user.click(screen.getByRole('button', { name: /save/i }))

    expect(
      screen.getByText('Please fill in title, type, and status.')
    ).toBeInTheDocument()
    expect(mockAddItem).not.toHaveBeenCalled()
  })

  // test('shows validation error when series seasons is less than 1', async () => {
  //   const user = userEvent.setup()

  //   renderAddPage()

  //   await user.type(screen.getByPlaceholderText('Title'), 'Dexter')
  //   await user.selectOptions(screen.getByRole('combobox', { name: '' }), 'Series')
  //   await user.selectOptions(screen.getAllByRole('combobox')[1], 'Watched')
  //   await user.type(screen.getByPlaceholderText('Seasons'), '0')
  //   await user.click(screen.getByRole('button', { name: /save/i }))

  //   expect(screen.getByText('Seasons must be at least 1.')).toBeInTheDocument()
  //   expect(mockAddItem).not.toHaveBeenCalled()
  // })

  test('shows validation error when series seasons is less than 1', async () => {
  const user = userEvent.setup()

  renderAddPage()

  const selects = screen.getAllByRole('combobox')

  await user.type(screen.getByPlaceholderText('Title'), 'Dexter')
  await user.selectOptions(selects[0], 'Series')
  await user.selectOptions(selects[1], 'Watched')
  await user.type(screen.getByPlaceholderText('Seasons'), '0')
  await user.click(screen.getByRole('button', { name: /save/i }))

  expect(screen.getByText('Seasons must be at least 1.')).toBeInTheDocument()
  expect(mockAddItem).not.toHaveBeenCalled()
})

  test('shows validation error when movie duration is less than 1', async () => {
    const user = userEvent.setup()

    renderAddPage()

    await user.type(screen.getByPlaceholderText('Title'), 'Titanic')
    await user.selectOptions(screen.getAllByRole('combobox')[0], 'Movie')
    await user.selectOptions(screen.getAllByRole('combobox')[1], 'Watched')
    await user.type(screen.getByPlaceholderText('Duration (minutes)'), '0')
    await user.click(screen.getByRole('button', { name: /save/i }))

    expect(
      screen.getByText('Duration must be at least 1 minute.')
    ).toBeInTheDocument()
    expect(mockAddItem).not.toHaveBeenCalled()
  })

  test('calls addItem and navigates when add form is valid', async () => {
    const user = userEvent.setup()

    renderAddPage()

    const selects = screen.getAllByRole('combobox')

    await user.type(screen.getByPlaceholderText('Title'), 'Inception')
    await user.selectOptions(selects[0], 'Movie')
    await user.selectOptions(selects[1], 'Watched')
    await user.selectOptions(selects[2], '⭐⭐⭐⭐⭐')
    await user.type(screen.getByPlaceholderText('Genre'), 'Sci-Fi')
    await user.type(screen.getByPlaceholderText('Duration (minutes)'), '148')
    await user.type(screen.getByPlaceholderText('Description'), 'A dream thriller.')
    await user.click(screen.getByRole('button', { name: /save/i }))

    await waitFor(() => {
      expect(mockAddItem).toHaveBeenCalledWith({
        title: 'Inception',
        type: 'Movie',
        status: 'Watched',
        rating: '⭐⭐⭐⭐⭐',
        genre: 'Sci-Fi',
        seasons: '',
        duration: 148,
        description: 'A dream thriller.',
      })
    })

    expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=1')
  })

  test('loads existing item data in edit mode and calls updateItem', async () => {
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

    renderEditPage()

    expect(await screen.findByDisplayValue('Dexter')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Crime / Drama')).toBeInTheDocument()
    expect(screen.getByDisplayValue('8')).toBeInTheDocument()

    await user.clear(screen.getByPlaceholderText('Title'))
    await user.type(screen.getByPlaceholderText('Title'), 'Dexter Updated')
    await user.click(screen.getByRole('button', { name: /save/i }))

    await waitFor(() => {
      expect(mockUpdateItem).toHaveBeenCalledWith('1', {
        title: 'Dexter Updated',
        type: 'Series',
        status: 'Watched',
        rating: '⭐⭐⭐',
        genre: 'Crime / Drama',
        seasons: 8,
        duration: '',
        description: 'A forensic expert leads a secret double life.',
      })
    })

    expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=2')
  })

  test('cancel button navigates back to watchlist page 1 in add mode', async () => {
    const user = userEvent.setup()

    renderAddPage()

    await user.click(screen.getByRole('button', { name: /cancel/i }))

    expect(mockNavigate).toHaveBeenCalledWith('/watchlist?page=1')
  })

  test('cancel button navigates to returnTo in edit mode', async () => {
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

    renderEditPage('/edit/1?page=2&returnTo=%2Fwatch%2F1%3Fpage%3D2')

    expect(await screen.findByDisplayValue('Dexter')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /cancel/i }))

    expect(mockNavigate).toHaveBeenCalledWith('/watch/1?page=2')
  })

  test('shows loading state in edit mode before item loads', async () => {
    let resolveItem
    mockGetItemById.mockReturnValue(
      new Promise((resolve) => {
        resolveItem = resolve
      })
    )

    renderEditPage()

    expect(screen.getByText('Loading...')).toBeInTheDocument()

    resolveItem({
      id: 1,
      title: 'Dexter',
      type: 'Series',
      status: 'Watched',
      rating: '⭐⭐⭐',
      genre: 'Crime / Drama',
      seasons: 8,
      description: 'A forensic expert leads a secret double life.',
    })

    expect(await screen.findByDisplayValue('Dexter')).toBeInTheDocument()
  })
})