import request from 'supertest'
import watchItems from '../data/watchItems.js'
import { jest, describe, test, expect, beforeEach } from '@jest/globals'

jest.unstable_mockModule('../server.js', () => ({
  io: {
    emit: jest.fn(),
  },
}))

const appModule = await import('../app.js')
const app = appModule.default

const originalItems = watchItems.map(item => ({ ...item }))

beforeEach(() => {
  watchItems.length = 0
  originalItems.forEach(item => watchItems.push({ ...item }))
})

describe('GET /api/watch-items', () => {
  test('should return paginated items', async () => {
    const res = await request(app).get('/api/watch-items')

    expect(res.statusCode).toBe(200)
    expect(res.body.page).toBe(1)
    expect(res.body.limit).toBe(4)
    expect(res.body.totalItems).toBe(6)
    expect(res.body.totalPages).toBe(2)
    expect(Array.isArray(res.body.data)).toBe(true)
    expect(res.body.data).toHaveLength(4)
  })

  test('should return 400 for invalid page', async () => {
    const res = await request(app).get('/api/watch-items?page=0')

    expect(res.statusCode).toBe(400)
    expect(res.body).toEqual({ message: 'page must be a positive integer' })
  })
})

describe('GET /api/watch-items/:id', () => {
  test('should return item by id', async () => {
    const res = await request(app).get('/api/watch-items/1')

    expect(res.statusCode).toBe(200)
    expect(res.body.title).toBe('Dexter')
  })

  test('should return 400 for invalid id', async () => {
    const res = await request(app).get('/api/watch-items/abc')

    expect(res.statusCode).toBe(400)
    expect(res.body).toEqual({ message: 'Invalid item id' })
  })

  test('should return 404 when item does not exist', async () => {
    const res = await request(app).get('/api/watch-items/999')

    expect(res.statusCode).toBe(404)
    expect(res.body).toEqual({ message: 'Item not found' })
  })
})