import { jest, describe, test, expect, beforeEach, afterEach } from '@jest/globals'

const emitMock = jest.fn()

jest.unstable_mockModule('../server.js', () => ({
  io: {
    emit: emitMock,
  },
}))

const watchItemsModule = await import('../data/watchItems.js')
const watchItems = watchItemsModule.default

const realtimeGeneratorModule = await import('../controllers/realtimeGeneratorController.js')
const {
  startGenerator,
  stopGenerator,
  getGeneratorStatus,
} = realtimeGeneratorModule

function createMockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  }
}

const originalItems = [
  {
    id: 1,
    title: 'Dexter',
    type: 'Series',
    status: 'Watched',
    rating: '⭐⭐⭐',
    genre: 'Crime / Drama',
    seasons: 8,
    description: 'A forensic expert leads a secret double life.',
  },
  {
    id: 2,
    title: 'Sherlock',
    type: 'Series',
    status: 'Not Watched',
    rating: 'Not Rated',
    genre: 'Crime / Mystery',
    seasons: 4,
    description: 'A modern-day detective solves complex cases in London.',
  },
]

beforeEach(() => {
  jest.useFakeTimers()
  emitMock.mockClear()

  watchItems.length = 0
  originalItems.forEach((item) => watchItems.push({ ...item }))

  const res = createMockRes()
  stopGenerator({}, res)
})

afterEach(() => {
  const res = createMockRes()
  stopGenerator({}, res)
  jest.clearAllTimers()
  jest.useRealTimers()
})

describe('realtimeGeneratorController', () => {
  test('should return generator status as false initially', () => {
    const req = {}
    const res = createMockRes()

    getGeneratorStatus(req, res)

    expect(res.json).toHaveBeenCalledWith({
      running: false,
    })
  })

  test('should start generator', () => {
    const req = {}
    const res = createMockRes()

    startGenerator(req, res)

    expect(res.json).toHaveBeenCalledWith({
      message: 'Fake data generator started',
    })

    const statusRes = createMockRes()
    getGeneratorStatus({}, statusRes)

    expect(statusRes.json).toHaveBeenCalledWith({
      running: true,
    })
  })

  test('should not start generator twice', () => {
    const req = {}
    const firstRes = createMockRes()
    const secondRes = createMockRes()

    startGenerator(req, firstRes)
    startGenerator(req, secondRes)

    expect(secondRes.status).toHaveBeenCalledWith(400)
    expect(secondRes.json).toHaveBeenCalledWith({
      message: 'Generator is already running',
    })
  })

  test('should stop generator', () => {
    const req = {}
    const startRes = createMockRes()
    const stopRes = createMockRes()

    startGenerator(req, startRes)
    stopGenerator(req, stopRes)

    expect(stopRes.json).toHaveBeenCalledWith({
      message: 'Fake data generator stopped',
    })

    const statusRes = createMockRes()
    getGeneratorStatus({}, statusRes)

    expect(statusRes.json).toHaveBeenCalledWith({
      running: false,
    })
  })

  test('should not stop generator when not running', () => {
    const req = {}
    const res = createMockRes()

    stopGenerator(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Generator is not running',
    })
  })

  test('should generate new items and emit websocket batch after interval', () => {
    const req = {}
    const res = createMockRes()

    const initialLength = watchItems.length

    startGenerator(req, res)

    jest.advanceTimersByTime(2000)

    expect(watchItems.length).toBe(initialLength + 2)
    expect(emitMock).toHaveBeenCalledTimes(1)

    const [eventName, batch] = emitMock.mock.calls[0]
    expect(eventName).toBe('watchItemsBatchCreated')
    expect(batch).toHaveLength(2)

    batch.forEach((item) => {
      expect(item).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          title: expect.any(String),
          type: expect.stringMatching(/Movie|Series/),
          status: expect.stringMatching(/Watched|Watching|Not Watched/),
          genre: expect.any(String),
          description: expect.any(String),
        })
      )

      if (item.type === 'Movie') {
        expect(item.duration).toEqual(expect.any(Number))
      }

      if (item.type === 'Series') {
        expect(item.seasons).toEqual(expect.any(Number))
      }
    })
  })
})