import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import { WatchProvider, useWatch } from './WatchContext.jsx'

const {
  mockSocketOn,
  mockSocketDisconnect,
  mockIo,
} = vi.hoisted(() => ({
  mockSocketOn: vi.fn(),
  mockSocketDisconnect: vi.fn(),
  mockIo: vi.fn(() => ({
    on: mockSocketOn,
    disconnect: mockSocketDisconnect,
  })),
}))

vi.mock('socket.io-client', () => ({
  io: mockIo,
}))

function TestComponent() {
  const {
    watchItems,
    currentPage,
    totalPages,
    totalItems,
    loading,
    error,
    isOnline,
    pendingOperations,
    fetchWatchItems,
    fetchAllWatchItems,
    getItemById,
    addItem,
    updateItem,
    deleteItem,
  } = useWatch()

  const runGetById = async () => {
    try {
      const item = await getItemById(1)
      document.body.dataset.result = item.title
    } catch (err) {
      document.body.dataset.result = err.message
    }
  }

  const runUpdateTemp = async () => {
  await updateItem('temp-123', {
    title: 'Updated Temp Movie',
    rating: '⭐⭐⭐⭐',
  })
  document.body.dataset.result = 'updated-temp'
}

const runDeleteTemp = async () => {
  await deleteItem('temp-123')
  document.body.dataset.result = 'deleted-temp'
}

  const runFetchAll = async () => {
  try {
    const items = await fetchAllWatchItems()
    document.body.dataset.result = String(items.length)
  } catch (err) {
    document.body.dataset.result = err.message
  }
}

  const runAdd = async () => {
    try {
      await addItem({
        title: 'New Movie',
        type: 'Movie',
        status: 'Not Watched',
        duration: 120,
      })
      document.body.dataset.result = 'added'
    } catch (err) {
      document.body.dataset.result = err.message
    }
  }

  const runUpdate = async () => {
    await updateItem(1, {
      title: 'Updated Movie',
      rating: '⭐⭐⭐⭐',
    })
    document.body.dataset.result = 'updated'
  }

  const runDelete = async () => {
    await deleteItem(1)
    document.body.dataset.result = 'deleted'
  }

  return (
    <div>
      <p data-testid="loading">{loading ? 'loading' : 'not-loading'}</p>
      <p data-testid="error">{error || 'no-error'}</p>
      <p data-testid="online">{isOnline ? 'online' : 'offline'}</p>
      <p data-testid="page">{currentPage}</p>
      <p data-testid="total-pages">{totalPages}</p>
      <p data-testid="total-items">{totalItems}</p>
      <p data-testid="pending-count">{pendingOperations.length}</p>

      <ul>
        {watchItems.map((item) => (
          <li key={item.id}>
            {item.title} {item.offline ? 'offline' : ''}
          </li>
        ))}
      </ul>

      <button onClick={() => fetchWatchItems(1, 4)}>Fetch Items</button>
      <button onClick={runFetchAll}>Fetch All</button>
      <button onClick={runGetById}>Get By Id</button>
      <button onClick={runAdd}>Add Item</button>
      <button onClick={runUpdate}>Update Item</button>
      <button onClick={runDelete}>Delete Item</button>
      <button onClick={runUpdateTemp}>Update Temp Item</button>
<button onClick={runDeleteTemp}>Delete Temp Item</button>
    </div>
  )
}

function renderProvider() {
  return render(
    <WatchProvider>
      <TestComponent />
    </WatchProvider>
  )
}

describe('WatchContext', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('token', 'fake-token')
    global.fetch = vi.fn()
    document.body.dataset.result = ''
    mockSocketOn.mockClear()
    mockSocketDisconnect.mockClear()
    mockIo.mockClear()
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.clear()
})

  test('updateItem updates item online and refreshes items', async () => {
  const user = userEvent.setup()

  global.fetch.mockImplementation(async (url, options = {}) => {
    if (String(url).includes('/health')) {
      return { ok: true, json: async () => ({ ok: true }) }
    }

    if (String(url).includes('/watch-items/1') && options.method === 'PUT') {
      return {
        ok: true,
        json: async () => ({
          id: 1,
          title: 'Updated Movie',
        }),
      }
    }

    if (String(url).includes('/watch-items/all')) {
      return {
        ok: true,
        json: async () => ({
          data: [{ id: 1, title: 'Updated Movie' }],
        }),
      }
    }

    if (String(url).includes('/watch-items?page=1&limit=4')) {
      return {
        ok: true,
        json: async () => ({
          data: [{ id: 1, title: 'Updated Movie' }],
          page: 1,
          totalPages: 1,
          totalItems: 1,
        }),
      }
    }

    return {
      ok: true,
      json: async () => ({}),
    }
  })

  renderProvider()

  await user.click(screen.getByRole('button', { name: /^update item$/i }))

  await waitFor(() => {
    expect(document.body.dataset.result).toBe('updated')
  })

  expect(await screen.findByText('Updated Movie')).toBeInTheDocument()

  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('/watch-items/1'),
    expect.objectContaining({
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer fake-token',
      },
    })
  )
})


    test('socket update delete and batch events refresh watch items', async () => {
  const callbacks = {}

  mockSocketOn.mockImplementation((event, callback) => {
    callbacks[event] = callback
  })

  global.fetch.mockImplementation(async (url) => {
    if (String(url).includes('/watch-items/all')) {
      return {
        ok: true,
        json: async () => ({
          data: [{ id: 1, title: 'Socket Refreshed Item' }],
        }),
      }
    }

    if (String(url).includes('/watch-items?page=1&limit=4')) {
      return {
        ok: true,
        json: async () => ({
          data: [{ id: 1, title: 'Socket Refreshed Item' }],
          page: 1,
          totalPages: 1,
          totalItems: 1,
        }),
      }
    }

    return {
      ok: true,
      json: async () => ({ ok: true }),
    }
  })

  renderProvider()

  await act(async () => {
    callbacks.watchItemUpdated()
  })

  expect(await screen.findByText('Socket Refreshed Item')).toBeInTheDocument()

  await act(async () => {
    callbacks.watchItemDeleted()
    callbacks.watchItemsBatchCreated()
  })

  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('/watch-items?page=1&limit=4'),
    expect.any(Object)
  )
})



  test('connects to socket server and disconnects on unmount', () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({}),
    })

    const { unmount } = renderProvider()

    expect(mockIo).toHaveBeenCalled()
    expect(mockSocketOn).toHaveBeenCalledWith('connect', expect.any(Function))
    expect(mockSocketOn).toHaveBeenCalledWith('watchItemCreated', expect.any(Function))
    expect(mockSocketOn).toHaveBeenCalledWith('watchItemUpdated', expect.any(Function))
    expect(mockSocketOn).toHaveBeenCalledWith('watchItemDeleted', expect.any(Function))
    expect(mockSocketOn).toHaveBeenCalledWith('watchItemsBatchCreated', expect.any(Function))

    unmount()

    expect(mockSocketDisconnect).toHaveBeenCalled()
  })

  test('fetchWatchItems loads items from server', async () => {
    const user = userEvent.setup()

    global.fetch.mockImplementation(async (url) => {
      if (String(url).includes('/health')) {
        return { ok: true, json: async () => ({ ok: true }) }
      }

      if (String(url).includes('/watch-items/all')) {
        return {
          ok: true,
          json: async () => ({
            data: [
              { id: 1, title: 'Dexter' },
              { id: 2, title: 'Inception' },
            ],
          }),
        }
      }

      if (String(url).includes('/watch-items?page=1&limit=4')) {
        return {
          ok: true,
          json: async () => ({
            data: [{ id: 1, title: 'Dexter' }],
            page: 1,
            totalPages: 1,
            totalItems: 1,
          }),
        }
      }

      return {
        ok: true,
        json: async () => ({}),
      }
    })

    renderProvider()

    await user.click(screen.getByRole('button', { name: /fetch items/i }))

    expect(await screen.findByText('Dexter')).toBeInTheDocument()
    expect(screen.getByTestId('online')).toHaveTextContent('online')
    expect(screen.getByTestId('page')).toHaveTextContent('1')
    expect(screen.getByTestId('total-items')).toHaveTextContent('1')

    expect(localStorage.getItem('offlineWatchItems')).toContain('Inception')
  })

  test('fetchWatchItems uses offline localStorage when server fails', async () => {
    const user = userEvent.setup()

    localStorage.setItem(
      'offlineWatchItems',
      JSON.stringify([
        { id: 1, title: 'Offline One' },
        { id: 2, title: 'Offline Two' },
      ])
    )

    global.fetch.mockRejectedValue(new Error('Network error'))

    renderProvider()

    await user.click(screen.getByRole('button', { name: /fetch items/i }))

    expect(await screen.findByText('Offline One')).toBeInTheDocument()
    expect(screen.getByText('Offline Two')).toBeInTheDocument()
    expect(screen.getByTestId('online')).toHaveTextContent('offline')
    expect(screen.getByTestId('error')).toHaveTextContent('no-error')
  })

  test('fetchWatchItems shows error when server fails and no offline items exist', async () => {
    const user = userEvent.setup()

    global.fetch.mockRejectedValue(new Error('Network error'))

    renderProvider()

    await user.click(screen.getByRole('button', { name: /fetch items/i }))

    await waitFor(() => {
      expect(screen.getByTestId('online')).toHaveTextContent('offline')
      expect(screen.getByTestId('error')).toHaveTextContent('Failed to fetch')
    })
  })

  test('fetchAllWatchItems saves all items to localStorage', async () => {
    const user = userEvent.setup()

    global.fetch.mockImplementation(async (url) => {
      if (String(url).includes('/watch-items/all')) {
        return {
          ok: true,
          json: async () => ({
            data: [
              { id: 1, title: 'Dexter' },
              { id: 2, title: 'Sherlock' },
            ],
          }),
        }
      }

      return {
        ok: true,
        json: async () => ({ ok: true }),
      }
    })

    renderProvider()

    await user.click(screen.getByRole('button', { name: /fetch all/i }))

    await waitFor(() => {
      expect(document.body.dataset.result).toBe('2')
    })

    expect(localStorage.getItem('offlineWatchItems')).toContain('Dexter')
    expect(localStorage.getItem('offlineWatchItems')).toContain('Sherlock')
  })

  test('getItemById returns item from server', async () => {
    const user = userEvent.setup()

    global.fetch.mockImplementation(async (url) => {
      if (String(url).includes('/watch-items/1')) {
        return {
          ok: true,
          json: async () => ({
            id: 1,
            title: 'Server Item',
          }),
        }
      }

      return {
        ok: true,
        json: async () => ({ ok: true }),
      }
    })

    renderProvider()

    await user.click(screen.getByRole('button', { name: /get by id/i }))

    await waitFor(() => {
      expect(document.body.dataset.result).toBe('Server Item')
    })
  })

  test('getItemById falls back to localStorage when server fails', async () => {
    const user = userEvent.setup()

    localStorage.setItem(
      'offlineWatchItems',
      JSON.stringify([{ id: 1, title: 'Local Item' }])
    )

    global.fetch.mockRejectedValue(new Error('Network error'))

    renderProvider()

    await user.click(screen.getByRole('button', { name: /get by id/i }))

    await waitFor(() => {
      expect(document.body.dataset.result).toBe('Local Item')
    })
  })

  test('addItem adds item online and refreshes items', async () => {
    const user = userEvent.setup()

    global.fetch.mockImplementation(async (url, options = {}) => {
      if (String(url).includes('/health')) {
        return { ok: true, json: async () => ({ ok: true }) }
      }

      if (String(url).includes('/watch-items') && options.method === 'POST') {
        return {
          ok: true,
          json: async () => ({
            id: 10,
            title: 'New Movie',
          }),
        }
      }

      if (String(url).includes('/watch-items/all')) {
        return {
          ok: true,
          json: async () => ({
            data: [{ id: 10, title: 'New Movie' }],
          }),
        }
      }

      if (String(url).includes('/watch-items?page=1&limit=4')) {
        return {
          ok: true,
          json: async () => ({
            data: [{ id: 10, title: 'New Movie' }],
            page: 1,
            totalPages: 1,
            totalItems: 1,
          }),
        }
      }

      return {
        ok: true,
        json: async () => ({}),
      }
    })

    renderProvider()

    await user.click(screen.getByRole('button', { name: /add item/i }))

    expect(await screen.findByText('New Movie')).toBeInTheDocument()

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/watch-items'),
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer fake-token',
        },
      })
    )
  })

  test('updateItem updates pending create operation for temporary offline item', async () => {
  const user = userEvent.setup()

  localStorage.setItem(
    'offlineWatchItems',
    JSON.stringify([
      {
        id: 'temp-123',
        title: 'Temp Movie',
        type: 'Movie',
        status: 'Not Watched',
        offline: true,
      },
    ])
  )

  localStorage.setItem(
    'pendingWatchOperations',
    JSON.stringify([
      {
        type: 'create',
        payload: {
          title: 'Temp Movie',
          type: 'Movie',
          status: 'Not Watched',
        },
      },
    ])
  )

  global.fetch.mockRejectedValue(new Error('Network error'))

  renderProvider()

  await user.click(screen.getByRole('button', { name: /fetch items/i }))
  expect(await screen.findByText(/Temp Movie/i)).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: /update temp item/i }))

  await waitFor(() => {
    expect(screen.getByText(/Updated Temp Movie offline/i)).toBeInTheDocument()
  })

  const operations = JSON.parse(localStorage.getItem('pendingWatchOperations'))

  expect(operations).toHaveLength(1)
  expect(operations[0].type).toBe('create')
  expect(operations[0].payload.title).toBe('Updated Temp Movie')
})

  test('addItem creates offline item and pending operation when server fails', async () => {
    const user = userEvent.setup()

    global.fetch.mockRejectedValue(new Error('Network error'))

    renderProvider()

    await user.click(screen.getByRole('button', { name: /add item/i }))

    expect(await screen.findByText(/New Movie offline/i)).toBeInTheDocument()
    expect(screen.getByTestId('online')).toHaveTextContent('offline')
    expect(screen.getByTestId('pending-count')).toHaveTextContent('1')

    expect(localStorage.getItem('pendingWatchOperations')).toContain('create')
    expect(localStorage.getItem('offlineWatchItems')).toContain('New Movie')
  })

  test('deleteItem removes pending create operation for temporary offline item', async () => {
  const user = userEvent.setup()

  localStorage.setItem(
    'offlineWatchItems',
    JSON.stringify([
      {
        id: 'temp-123',
        title: 'Temp Movie',
        type: 'Movie',
        status: 'Not Watched',
        offline: true,
      },
    ])
  )

  localStorage.setItem(
    'pendingWatchOperations',
    JSON.stringify([
      {
        type: 'create',
        payload: {
          title: 'Temp Movie',
          type: 'Movie',
          status: 'Not Watched',
        },
      },
    ])
  )

  global.fetch.mockRejectedValue(new Error('Network error'))

  renderProvider()

  await user.click(screen.getByRole('button', { name: /fetch items/i }))
  expect(await screen.findByText(/Temp Movie/i)).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: /delete temp item/i }))

  await waitFor(() => {
    expect(screen.queryByText(/Temp Movie/i)).not.toBeInTheDocument()
  })

  expect(localStorage.getItem('pendingWatchOperations')).toBe('[]')
  expect(document.body.dataset.result).toBe('deleted-temp')
})

test('socket watch item created event refreshes watch items', async () => {
  let createdCallback

  mockSocketOn.mockImplementation((event, callback) => {
    if (event === 'watchItemCreated') {
      createdCallback = callback
    }
  })

  global.fetch.mockImplementation(async (url) => {
    if (String(url).includes('/watch-items/all')) {
      return {
        ok: true,
        json: async () => ({
          data: [{ id: 1, title: 'Socket Item' }],
        }),
      }
    }

    if (String(url).includes('/watch-items?page=1&limit=4')) {
      return {
        ok: true,
        json: async () => ({
          data: [{ id: 1, title: 'Socket Item' }],
          page: 1,
          totalPages: 1,
          totalItems: 1,
        }),
      }
    }

    return {
      ok: true,
      json: async () => ({ ok: true }),
    }
  })

  renderProvider()

  await act(async () => {
    createdCallback()
  })

  expect(await screen.findByText('Socket Item')).toBeInTheDocument()
})

  test('addItem rejects duplicate offline item', async () => {
    const user = userEvent.setup()

    localStorage.setItem(
      'offlineWatchItems',
      JSON.stringify([
        {
          id: 1,
          title: 'New Movie',
          type: 'Movie',
          status: 'Watched',
        },
      ])
    )

    global.fetch.mockRejectedValue(new Error('Network error'))

    renderProvider()

    await user.click(screen.getByRole('button', { name: /add item/i }))

    await waitFor(() => {
      expect(document.body.dataset.result).toBe(
        'An item with the same title and type already exists'
      )
    })

    expect(screen.getByTestId('error')).toHaveTextContent(
      'An item with the same title and type already exists'
    )
  })

  test('updateItem updates local item offline when server fails', async () => {
    const user = userEvent.setup()

    localStorage.setItem(
      'offlineWatchItems',
      JSON.stringify([
        {
          id: 1,
          title: 'Old Movie',
          type: 'Movie',
          status: 'Watched',
        },
      ])
    )

    global.fetch.mockRejectedValue(new Error('Network error'))

    renderProvider()

    await user.click(screen.getByRole('button', { name: /update item/i }))

    expect(await screen.findByText(/Updated Movie offline/i)).toBeInTheDocument()
    expect(localStorage.getItem('pendingWatchOperations')).toContain('update')
  })

  test('deleteItem deletes local item offline and creates pending delete operation', async () => {
    const user = userEvent.setup()

    localStorage.setItem(
      'offlineWatchItems',
      JSON.stringify([
        {
          id: 1,
          title: 'Delete Me',
          type: 'Movie',
          status: 'Watched',
        },
      ])
    )

    global.fetch.mockRejectedValue(new Error('Network error'))

    renderProvider()

    await user.click(screen.getByRole('button', { name: /fetch items/i }))
    expect(await screen.findByText('Delete Me')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /delete item/i }))

    await waitFor(() => {
      expect(screen.queryByText('Delete Me')).not.toBeInTheDocument()
    })

    expect(localStorage.getItem('pendingWatchOperations')).toContain('delete')
  })

  test('fetchAllWatchItems throws backend error message when request fails', async () => {
  const user = userEvent.setup()

  global.fetch.mockImplementation(async (url) => {
    if (String(url).includes('/watch-items/all')) {
      return {
        ok: false,
        json: async () => ({
          message: 'Cannot fetch all items',
        }),
      }
    }

    return {
      ok: true,
      json: async () => ({ ok: true }),
    }
  })

  renderProvider()

  await user.click(screen.getByRole('button', { name: /fetch all/i }))

  await waitFor(() => {
    expect(document.body.dataset.result).toBe('Cannot fetch all items')
  })
})

test('getItemById throws item not found when server and localStorage fail', async () => {
  const user = userEvent.setup()

  localStorage.setItem('offlineWatchItems', JSON.stringify([]))

  global.fetch.mockRejectedValue(new Error('Network error'))

  renderProvider()

  await user.click(screen.getByRole('button', { name: /get by id/i }))

  await waitFor(() => {
    expect(document.body.dataset.result).toBe('Item not found')
  })
})

test('addItem shows backend validation error when server returns 400', async () => {
  const user = userEvent.setup()

  global.fetch.mockImplementation(async (url, options = {}) => {
    if (String(url).includes('/watch-items') && options.method === 'POST') {
      return {
        ok: false,
        status: 400,
        json: async () => ({
          message: 'title, type and status are required',
        }),
      }
    }

    return {
      ok: true,
      json: async () => ({ ok: true }),
    }
  })

  renderProvider()

  await user.click(screen.getByRole('button', { name: /add item/i }))

  await waitFor(() => {
    expect(document.body.dataset.result).toBe('title, type and status are required')
  })

  expect(screen.getByTestId('error')).toHaveTextContent(
    'title, type and status are required'
  )
})


test('deleteItem deletes item online and refreshes items', async () => {
  const user = userEvent.setup()

  localStorage.setItem(
    'offlineWatchItems',
    JSON.stringify([
      {
        id: 1,
        title: 'Delete Online',
        type: 'Movie',
      },
    ])
  )

  global.fetch.mockImplementation(async (url, options = {}) => {
    if (String(url).includes('/health')) {
      return { ok: true, json: async () => ({ ok: true }) }
    }

    if (String(url).includes('/watch-items/1') && options.method === 'DELETE') {
      return {
        ok: true,
        json: async () => ({ message: 'Deleted' }),
      }
    }

    if (String(url).includes('/watch-items/all')) {
      return {
        ok: true,
        json: async () => ({
          data: [],
        }),
      }
    }

    if (String(url).includes('/watch-items?page=1&limit=4')) {
      return {
        ok: true,
        json: async () => ({
          data: [],
          page: 1,
          totalPages: 1,
          totalItems: 0,
        }),
      }
    }

    return {
      ok: true,
      json: async () => ({}),
    }
  })

  renderProvider()

  await user.click(screen.getByRole('button', { name: /delete item/i }))

  await waitFor(() => {
    expect(document.body.dataset.result).toBe('deleted')
  })

  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('/watch-items/1'),
    expect.objectContaining({
      method: 'DELETE',
      headers: {
        Authorization: 'Bearer fake-token',
      },
    })
  )
})


})