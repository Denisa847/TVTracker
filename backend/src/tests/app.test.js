import request from 'supertest'
import { jest, describe, test, expect } from '@jest/globals'

jest.unstable_mockModule('../server.js', () => ({
  io: {
    emit: jest.fn(),
  },
}))

const appModule = await import('../app.js')
const app = appModule.default

describe('App', () => {
  test('GET / should return API running message', async () => {
    const res = await request(app).get('/')

    expect(res.statusCode).toBe(200)
    expect(res.body).toEqual({ message: 'TV Tracker API is running' })
  })

  test('GET /api/health should return healthy message', async () => {
    const res = await request(app).get('/api/health')

    expect(res.statusCode).toBe(200)
    expect(res.body).toEqual({
      ok: true,
      message: 'Server is healthy',
    })
  })
})