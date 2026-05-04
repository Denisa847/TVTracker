import request from 'supertest'
import { jest, describe, test, expect, afterAll } from '@jest/globals'
import prisma from '../lib/prisma.js'

const emitMock = jest.fn()
const setIoMock = jest.fn()

jest.unstable_mockModule('../lib/socket.js', () => ({
  io: {
    emit: emitMock,
  },
  setIo: setIoMock,
}))

const { default: app } = await import('../app.js')

afterAll(async () => {
  await request(app).post('/api/realtime-generator/stop').catch(() => {})
  await prisma.$disconnect()
})

describe('Generator API integration tests', () => {
  test('starts and stops the fake data generator', async () => {
    const statusBefore = await request(app).get('/api/realtime-generator/status')

    expect(statusBefore.status).toBe(200)
    expect(statusBefore.body.running).toBe(false)

    const start = await request(app).post('/api/realtime-generator/start')

    expect(start.status).toBe(200)
    expect(start.body.message).toBe('Fake data generator started')

    const startAgain = await request(app).post('/api/realtime-generator/start')

    expect(startAgain.status).toBe(400)
    expect(startAgain.body.message).toBe('Generator is already running')

    const statusAfterStart = await request(app).get('/api/realtime-generator/status')

    expect(statusAfterStart.status).toBe(200)
    expect(statusAfterStart.body.running).toBe(true)

    const stop = await request(app).post('/api/realtime-generator/stop')

    expect(stop.status).toBe(200)
    expect(stop.body.message).toBe('Fake data generator stopped')

    const stopAgain = await request(app).post('/api/realtime-generator/stop')

    expect(stopAgain.status).toBe(400)
    expect(stopAgain.body.message).toBe('Generator is not running')
  })
})

test(
  'generator creates fake items in the database',
  async () => {
    const start = await request(app).post('/api/realtime-generator/start')
    expect(start.status).toBe(200)

    await new Promise((resolve) => setTimeout(resolve, 2500))

    const items = await prisma.watchItem.findMany({
      include: {
        type: true,
        status: true,
        genre: true,
      },
    })

    expect(items.length).toBeGreaterThan(0)
    expect(items[0].type).toBeTruthy()
    expect(items[0].status).toBeTruthy()

    const stop = await request(app).post('/api/realtime-generator/stop')
    expect(stop.status).toBe(200)
  },
  10000
)