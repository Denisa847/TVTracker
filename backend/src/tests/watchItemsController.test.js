import { jest, describe, test, expect, beforeEach } from '@jest/globals'
import watchItems from '../data/watchItems.js'

const emitMock = jest.fn()

jest.unstable_mockModule('../server.js', () => ({
  io: {
    emit: emitMock,
  },
}))

import {
  getAllItems,
  getAllItemsNoPagination,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
} from '../controllers/watchItemsController.js'


const originalItems = [
  {
    id: 1,
    title: 'Dexter',
    type: 'Series',
    status: 'Watched',
    rating: '⭐⭐⭐',
    genre: 'Crime / Drama',
    seasons: 8,
    description: 'A forensic expert leads a secret double life.'
  },
  {
    id: 2,
    title: 'Sherlock',
    type: 'Series',
    status: 'Not Watched',
    rating: 'Not Rated',
    genre: 'Crime / Mystery',
    seasons: 4,
    description: 'A modern-day detective solves complex cases in London.'
  },
  {
    id: 3,
    title: "Grey's Anatomy",
    type: 'Series',
    status: 'Watching',
    rating: '⭐⭐⭐⭐',
    genre: 'Drama',
    seasons: 21,
    description: 'Doctors at a Seattle hospital balance medical careers and personal lives.'
  },
  {
    id: 4,
    title: 'The Yellow Tie',
    type: 'Movie',
    status: 'Not Watched',
    rating: 'Not Rated',
    genre: 'Biography / Drama',
    duration: 145,
    description: 'A biographical drama'
  },
  {
    id: 5,
    title: 'Good Will Hunting',
    type: 'Movie',
    status: 'Watched',
    rating: '⭐⭐⭐⭐',
    genre: 'Drama',
    duration: 126,
    description: 'A young genius from Boston struggles with his past while discovering his potential.'
  },
  {
    id: 6,
    title: 'Inception',
    type: 'Movie',
    status: 'Not Watched',
    rating: 'Not Rated',
    genre: 'Sci-Fi / Thriller',
    duration: 148,
    description: 'A skilled thief enters dreams to steal secrets and is given a chance at redemption.'
  }
]

function createMockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  }
}

beforeEach(() => {
  emitMock.mockClear()
  watchItems.length = 0
  originalItems.forEach(item => watchItems.push({ ...item }))
})

describe('watchItemsController', () => {
  describe('getAllItems', () => {
    test('should return paginated items with default page and limit', () => {
      const req = { query: {} }
      const res = createMockRes()

      getAllItems(req, res)

      expect(res.json).toHaveBeenCalledWith({
        page: 1,
        limit: 4,
        totalItems: 6,
        totalPages: 2,
        data: expect.any(Array),
      })

      const response = res.json.mock.calls[0][0]
      expect(response.data).toHaveLength(4)
    })

    test('should return paginated items with custom page and limit', () => {
      const req = { query: { page: '2', limit: '2' } }
      const res = createMockRes()

      getAllItems(req, res)

      expect(res.json).toHaveBeenCalledWith({
        page: 2,
        limit: 2,
        totalItems: 6,
        totalPages: 3,
        data: [
          expect.objectContaining({ id: 3 }),
          expect.objectContaining({ id: 4 }),
        ],
      })
    })

    test('should return empty data for page past the end', () => {
      const req = { query: { page: '10', limit: '4' } }
      const res = createMockRes()

      getAllItems(req, res)

      expect(res.json).toHaveBeenCalledWith({
        page: 10,
        limit: 4,
        totalItems: 6,
        totalPages: 2,
        data: [],
      })
    })

    test('should return 400 for invalid page', () => {
      const req = { query: { page: '0', limit: '4' } }
      const res = createMockRes()

      getAllItems(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: 'page must be a positive integer',
      })
    })

    test('should return 400 for invalid limit', () => {
      const req = { query: { page: '1', limit: '0' } }
      const res = createMockRes()

      getAllItems(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: 'limit must be a positive integer',
      })
    })
  })

  describe('getAllItemsNoPagination', () => {
    test('should return all items', () => {
      const req = {}
      const res = createMockRes()

      getAllItemsNoPagination(req, res)

      expect(res.json).toHaveBeenCalledWith({
        totalItems: 6,
        data: expect.any(Array),
      })

      const response = res.json.mock.calls[0][0]
      expect(response.data).toHaveLength(6)
    })
  })

  describe('getItemById', () => {
    test('should return item by id', () => {
      const req = { params: { id: '1' } }
      const res = createMockRes()

      getItemById(req, res)

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 1,
          title: 'Dexter',
        })
      )
    })

    test('should return 400 for invalid id', () => {
      const req = { params: { id: 'abc' } }
      const res = createMockRes()

      getItemById(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: 'Invalid item id',
      })
    })

    test('should return 404 when item is not found', () => {
      const req = { params: { id: '999' } }
      const res = createMockRes()

      getItemById(req, res)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: 'Item not found',
      })
    })
  })

  describe('createItem', () => {
    test('should create a new movie item', () => {
      const req = {
        body: {
          title: 'Interstellar',
          type: 'Movie',
          status: 'Watched',
          rating: '⭐⭐⭐⭐⭐',
          genre: 'Sci-Fi',
          duration: 169,
          description: 'Space exploration movie',
        },
      }
      const res = createMockRes()

      createItem(req, res)

      expect(res.status).toHaveBeenCalledWith(201)
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 7,
          title: 'Interstellar',
          type: 'Movie',
          status: 'Watched',
          duration: 169,
        })
      )
      expect(watchItems).toHaveLength(7)
    })

    test('should create a new series item', () => {
      const req = {
        body: {
          title: 'Breaking Bad',
          type: 'Series',
          status: 'Watched',
          seasons: 5,
        },
      }
      const res = createMockRes()

      createItem(req, res)

      const created = res.json.mock.calls[0][0]
      expect(res.status).toHaveBeenCalledWith(201)
      expect(created).toEqual(
        expect.objectContaining({
          id: 7,
          title: 'Breaking Bad',
          type: 'Series',
          status: 'Watched',
          seasons: 5,
          rating: 'Not Rated',
        })
      )
      expect(created.duration).toBeUndefined()
    })

    test('should trim title, genre and description when creating', () => {
      const req = {
        body: {
          title: '  Interstellar  ',
          type: 'Movie',
          status: 'Watched',
          genre: '  Sci-Fi  ',
          description: '  Space movie  ',
          duration: 169,
        },
      }
      const res = createMockRes()

      createItem(req, res)

      const created = res.json.mock.calls[0][0]
      expect(created.title).toBe('Interstellar')
      expect(created.genre).toBe('Sci-Fi')
      expect(created.description).toBe('Space movie')
      expect(created.rating).toBe('Not Rated')
    })

    test('should return 400 when required fields are missing', () => {
      const req = {
        body: {
          type: 'Movie',
          status: 'Watched',
        },
      }
      const res = createMockRes()

      createItem(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: 'title, type and status are required',
      })
    })

    test('should return 400 for duplicate item', () => {
      const req = {
        body: {
          title: 'Dexter',
          type: 'Series',
          status: 'Watched',
        },
      }
      const res = createMockRes()

      createItem(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: 'An item with the same title and type already exists',
      })
    })
  })

  describe('updateItem', () => {
    test('should update an existing item', () => {
      const req = {
        params: { id: '1' },
        body: {
          title: 'Dexter Updated',
          rating: '⭐⭐⭐⭐',
        },
      }
      const res = createMockRes()

      updateItem(req, res)

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 1,
          title: 'Dexter Updated',
          rating: '⭐⭐⭐⭐',
        })
      )
    })

    test('should trim string fields on update', () => {
      const req = {
        params: { id: '1' },
        body: {
          title: '  Dexter Updated  ',
          genre: '  Thriller  ',
          description: '  Updated description  ',
        },
      }
      const res = createMockRes()

      updateItem(req, res)

      const updated = res.json.mock.calls[0][0]
      expect(updated.title).toBe('Dexter Updated')
      expect(updated.genre).toBe('Thriller')
      expect(updated.description).toBe('Updated description')
    })

    test('should return 400 for invalid id', () => {
      const req = {
        params: { id: 'abc' },
        body: { title: 'Updated' },
      }
      const res = createMockRes()

      updateItem(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: 'Invalid item id',
      })
    })

    test('should return 404 when item does not exist', () => {
      const req = {
        params: { id: '999' },
        body: { title: 'Updated' },
      }
      const res = createMockRes()

      updateItem(req, res)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: 'Item not found',
      })
    })

    test('should return 400 for duplicate update', () => {
      const req = {
        params: { id: '1' },
        body: {
          title: 'Inception',
          type: 'Movie',
        },
      }
      const res = createMockRes()

      updateItem(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: 'An item with the same title and type already exists',
      })
    })

    test('should return 400 for invalid update body', () => {
      const req = {
        params: { id: '1' },
        body: {
          rating: 'bad-rating',
        },
      }
      const res = createMockRes()

      updateItem(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: 'rating must be 1 to 5 stars or Not Rated',
      })
    })

    test('should switch Series to Movie and remove seasons', () => {
      const req = {
        params: { id: '1' },
        body: {
          type: 'Movie',
          duration: 120,
        },
      }
      const res = createMockRes()

      updateItem(req, res)

      const updated = res.json.mock.calls[0][0]
      expect(updated.type).toBe('Movie')
      expect(updated.duration).toBe(120)
      expect(updated.seasons).toBeUndefined()
    })

    test('should switch Movie to Series and remove duration', () => {
      const req = {
        params: { id: '6' },
        body: {
          type: 'Series',
          seasons: 3,
        },
      }
      const res = createMockRes()

      updateItem(req, res)

      const updated = res.json.mock.calls[0][0]
      expect(updated.type).toBe('Series')
      expect(updated.seasons).toBe(3)
      expect(updated.duration).toBeUndefined()
    })

    test('should set seasons to null when empty string is provided', () => {
      const req = {
        params: { id: '1' },
        body: {
          seasons: '',
        },
      }
      const res = createMockRes()

      updateItem(req, res)

      const updated = res.json.mock.calls[0][0]
      expect(updated.type).toBe('Series')
      expect(updated.seasons).toBeNull()
    })

    test('should set duration to null when empty string is provided', () => {
      const req = {
        params: { id: '6' },
        body: {
          duration: '',
        },
      }
      const res = createMockRes()

      updateItem(req, res)

      const updated = res.json.mock.calls[0][0]
      expect(updated.type).toBe('Movie')
      expect(updated.duration).toBeNull()
    })
  })

  describe('deleteItem', () => {
    test('should delete an item', () => {
      const req = { params: { id: '1' } }
      const res = createMockRes()

      deleteItem(req, res)

      expect(res.json).toHaveBeenCalledWith({
        message: 'Item deleted successfully',
        deletedItem: expect.objectContaining({
          id: 1,
          title: 'Dexter',
        }),
      })
      expect(watchItems).toHaveLength(5)
    })

    test('should return 400 for invalid id', () => {
      const req = { params: { id: 'abc' } }
      const res = createMockRes()

      deleteItem(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: 'Invalid item id',
      })
    })

    test('should return 404 when deleting missing item', () => {
      const req = { params: { id: '999' } }
      const res = createMockRes()

      deleteItem(req, res)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: 'Item not found',
      })
    })
  })
})