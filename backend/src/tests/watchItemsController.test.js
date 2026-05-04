import { jest, describe, test, expect, beforeEach } from '@jest/globals'

const emitMock = jest.fn()
const setIoMock = jest.fn()

jest.unstable_mockModule('../lib/socket.js', () => ({
  io: {
    emit: emitMock,
  },
  setIo: setIoMock,
}))

jest.unstable_mockModule('../lib/prisma.js', () => ({
  default: {
    watchItem: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}))

const prisma = (await import('../lib/prisma.js')).default

const {
  getAllItems,
  getAllItemsNoPagination,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  filterItems,
} = await import('../controllers/watchItemsController.js')

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  }
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('watchItemsController unit tests', () => {
  test('getItemById returns 400 for invalid id', async () => {
    const req = { params: { id: 'abc' } }
    const res = mockRes()

    await getItemById(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid item id' })
  })

  test('getItemById returns 404 when item does not exist', async () => {
    prisma.watchItem.findUnique.mockResolvedValue(null)

    const req = { params: { id: '999' } }
    const res = mockRes()

    await getItemById(req, res)

    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({ message: 'Item not found' })
  })

  test('updateItem returns 400 for validation error', async () => {
    prisma.watchItem.findUnique.mockResolvedValue({
      id: 1,
      title: 'Dexter',
      type: { name: 'Series' },
      status: { name: 'Watched' },
    })

    prisma.watchItem.findMany.mockResolvedValue([])

    const req = {
      params: { id: '1' },
      body: { title: '   ' },
    }

    const res = mockRes()

    await updateItem(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({ message: 'title cannot be empty' })
  })

  test('deleteItem emits event after deleting item', async () => {
    const item = {
      id: 1,
      title: 'Inception',
      type: { name: 'Movie' },
      status: { name: 'Watched' },
    }

    prisma.watchItem.findUnique.mockResolvedValue(item)
    prisma.watchItem.delete.mockResolvedValue(item)

    const req = { params: { id: '1' } }
    const res = mockRes()

    await deleteItem(req, res)

    expect(prisma.watchItem.delete).toHaveBeenCalledWith({
      where: { id: 1 },
       include: {
    genre: true,
    type: true,
    status: true,
  },
    })

    expect(emitMock).toHaveBeenCalledWith('watchItemDeleted', item)

    expect(res.json).toHaveBeenCalledWith({
      message: 'Item deleted successfully',
      deletedItem: item,
    })
  })

  test('filterItems returns filtered items', async () => {
    const items = [
      {
        id: 1,
        title: 'Inception',
        type: { name: 'Movie' },
        status: { name: 'Watched' },
        genre: { name: 'Sci-Fi' },
      },
    ]

    prisma.watchItem.findMany.mockResolvedValue(items)

    const req = {
      query: {
        type: 'Movie',
        status: 'Watched',
        genre: 'Sci-Fi',
      },
    }

    const res = mockRes()

    await filterItems(req, res)

    expect(res.json).toHaveBeenCalledWith({
      totalItems: 1,
      data: items,
    })
  })
})

test('filterItems works with no filters', async () => {
  const items = []

  prisma.watchItem.findMany.mockResolvedValue(items)

  const req = { query: {} }
  const res = mockRes()

  await filterItems(req, res)

  expect(prisma.watchItem.findMany).toHaveBeenCalledWith({
    where: {},
    include: {
      genre: true,
      type: true,
      status: true,
    },
    orderBy: {
      id: 'asc',
    },
  })

  expect(res.json).toHaveBeenCalledWith({
    totalItems: 0,
    data: items,
  })
})

test('createItem returns 400 for validation error', async () => {
  prisma.watchItem.findMany.mockResolvedValue([])

  const req = {
    body: {
      title: '',
      type: 'Movie',
      status: 'Watched',
    },
  }

  const res = mockRes()

  await createItem(req, res)

  expect(res.status).toHaveBeenCalledWith(400)
  expect(res.json).toHaveBeenCalledWith({
    message: 'title, type and status are required',
  })
})

test('createItem creates a Series with seasons and default fields', async () => {
  prisma.watchItem.findMany.mockResolvedValue([])
  prisma.watchItem.create.mockResolvedValue({
    id: 1,
    title: 'Dexter',
    rating: 'Not Rated',
    seasons: 8,
    duration: null,
  })

  const req = {
    body: {
      title: ' Dexter ',
      type: 'Series',
      status: 'Watched',
      seasons: '8',
    },
  }

  const res = mockRes()

  await createItem(req, res)

  expect(prisma.watchItem.create).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({
        title: 'Dexter',
        rating: 'Not Rated',
        description: '',
        seasons: 8,
        duration: null,
        genre: undefined,
      }),
    })
  )

  expect(res.status).toHaveBeenCalledWith(201)
})

test('createItem creates a Movie with duration, genre, and description', async () => {
  prisma.watchItem.findMany.mockResolvedValue([])
  prisma.watchItem.create.mockResolvedValue({
    id: 2,
    title: 'Inception',
    duration: 148,
  })

  const req = {
    body: {
      title: 'Inception',
      type: 'Movie',
      status: 'Watched',
      rating: '⭐⭐⭐⭐⭐',
      genre: 'Sci-Fi',
      duration: '148',
      description: 'Dream movie',
    },
  }

  const res = mockRes()

  await createItem(req, res)

  expect(prisma.watchItem.create).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({
        rating: '⭐⭐⭐⭐⭐',
        description: 'Dream movie',
        seasons: null,
        duration: 148,
        genre: expect.any(Object),
      }),
    })
  )
})

test('updateItem returns 400 for invalid id before database lookup', async () => {
  const req = {
    params: { id: 'abc' },
    body: {},
  }

  const res = mockRes()

  await updateItem(req, res)

  expect(res.status).toHaveBeenCalledWith(400)
  expect(prisma.watchItem.findUnique).not.toHaveBeenCalled()
})

test('updateItem returns 404 when item is missing', async () => {
  prisma.watchItem.findUnique.mockResolvedValue(null)

  const req = {
    params: { id: '999' },
    body: { title: 'Updated' },
  }

  const res = mockRes()

  await updateItem(req, res)

  expect(res.status).toHaveBeenCalledWith(404)
  expect(res.json).toHaveBeenCalledWith({ message: 'Item not found' })
})

test('updateItem updates all optional fields for Movie', async () => {
  const currentItem = {
    id: 1,
    title: 'Dexter',
    type: { name: 'Series' },
    status: { name: 'Watched' },
    seasons: 8,
    duration: null,
  }

  prisma.watchItem.findUnique.mockResolvedValue(currentItem)
  prisma.watchItem.findMany.mockResolvedValue([currentItem])
  prisma.watchItem.update.mockResolvedValue({
    id: 1,
    title: 'Dexter Movie',
  })

  const req = {
    params: { id: '1' },
    body: {
      title: ' Dexter Movie ',
      type: 'Movie',
      status: 'Watching',
      rating: '',
      genre: 'Drama',
      duration: '',
      description: 'Updated',
    },
  }

  const res = mockRes()

  await updateItem(req, res)

  expect(prisma.watchItem.update).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({
        title: 'Dexter Movie',
        rating: 'Not Rated',
        genre: expect.any(Object),
        description: 'Updated',
        seasons: null,
        duration: null,
      }),
    })
  )
})

test('updateItem keeps current seasons when Series seasons is undefined', async () => {
  const currentItem = {
    id: 1,
    title: 'Dexter',
    type: { name: 'Series' },
    status: { name: 'Watched' },
    seasons: 8,
    duration: null,
  }

  prisma.watchItem.findUnique.mockResolvedValue(currentItem)
  prisma.watchItem.findMany.mockResolvedValue([currentItem])
  prisma.watchItem.update.mockResolvedValue(currentItem)

  const req = {
    params: { id: '1' },
    body: { rating: '⭐⭐⭐⭐' },
  }

  const res = mockRes()

  await updateItem(req, res)

  expect(prisma.watchItem.update).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({
        seasons: 8,
        duration: null,
      }),
    })
  )
})

test('deleteItem returns 400 for invalid id', async () => {
  const req = { params: { id: 'abc' } }
  const res = mockRes()

  await deleteItem(req, res)

  expect(res.status).toHaveBeenCalledWith(400)
  expect(res.json).toHaveBeenCalledWith({ message: 'Invalid item id' })
})

test('deleteItem returns 404 when item does not exist', async () => {
  prisma.watchItem.findUnique.mockResolvedValue(null)

  const req = { params: { id: '999' } }
  const res = mockRes()

  await deleteItem(req, res)

  expect(res.status).toHaveBeenCalledWith(404)
  expect(res.json).toHaveBeenCalledWith({ message: 'Item not found' })
})

test('updateItem ignores empty genre string', async () => {
  const currentItem = {
    id: 1,
    title: 'Dexter',
    type: { name: 'Series' },
    status: { name: 'Watched' },
    seasons: 8,
    duration: null,
  }

  prisma.watchItem.findUnique.mockResolvedValue(currentItem)
  prisma.watchItem.findMany.mockResolvedValue([currentItem])
  prisma.watchItem.update.mockResolvedValue(currentItem)

  const req = {
    params: { id: '1' },
    body: { genre: '' },
  }

  const res = mockRes()

  await updateItem(req, res)

  const updateArg = prisma.watchItem.update.mock.calls[0][0]

  expect(updateArg.data.genre).toBeUndefined()
})