import { jest, describe, test, expect, beforeEach, afterEach } from '@jest/globals'

const emitMock = jest.fn()
const errorMock = jest.spyOn(console, 'error').mockImplementation(() => {})

jest.unstable_mockModule('../lib/socket.js', () => ({
  io: { emit: emitMock },
  setIo: jest.fn(),
}))

jest.unstable_mockModule('../lib/prisma.js', () => ({
  default: {
    watchItem: {
      create: jest.fn(),
    },
  },
}))

const prisma = (await import('../lib/prisma.js')).default

const {
  startGenerator,
  stopGenerator,
  getGeneratorStatus,
} = await import('../controllers/realtimeGeneratorController.js')

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  }
}

beforeEach(() => {
  jest.useFakeTimers()
  jest.clearAllMocks()
})

afterEach(() => {
  const req = {}
  const res = mockRes()

  stopGenerator(req, res)

  jest.clearAllTimers()
  jest.useRealTimers()
})

describe('realtimeGeneratorController unit tests', () => {
  test('getGeneratorStatus returns false when generator is not running', () => {
    const req = {}
    const res = mockRes()

    getGeneratorStatus(req, res)

    expect(res.json).toHaveBeenCalledWith({
      running: false,
    })
  })

  test('startGenerator starts generator and returns success message', () => {
    const req = {}
    const res = mockRes()

    startGenerator(req, res)

    expect(res.json).toHaveBeenCalledWith({
      message: 'Fake data generator started',
    })
  })

  test('startGenerator returns 400 when already running', () => {
    const req = {}
    const res1 = mockRes()
    const res2 = mockRes()

    startGenerator(req, res1)
    startGenerator(req, res2)

    expect(res2.status).toHaveBeenCalledWith(400)
    expect(res2.json).toHaveBeenCalledWith({
      message: 'Generator is already running',
    })
  })

  test('getGeneratorStatus returns true when generator is running', () => {
    const req = {}
    const res1 = mockRes()
    const res2 = mockRes()

    startGenerator(req, res1)
    getGeneratorStatus(req, res2)

    expect(res2.json).toHaveBeenCalledWith({
      running: true,
    })
  })

  test('stopGenerator returns 400 when generator is not running', () => {
    const req = {}
    const res = mockRes()

    stopGenerator(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Generator is not running',
    })
  })

  test('stopGenerator stops generator and returns success message', () => {
    const req = {}
    const startRes = mockRes()
    const stopRes = mockRes()

    startGenerator(req, startRes)
    stopGenerator(req, stopRes)

    expect(stopRes.json).toHaveBeenCalledWith({
      message: 'Fake data generator stopped',
    })
  })

  test('generator creates two fake items and emits batch event', async () => {
    prisma.watchItem.create
      .mockResolvedValueOnce({ id: 1, title: 'Fake One' })
      .mockResolvedValueOnce({ id: 2, title: 'Fake Two' })

    const req = {}
    const res = mockRes()

    startGenerator(req, res)

    await jest.advanceTimersByTimeAsync(2000)

    expect(prisma.watchItem.create).toHaveBeenCalledTimes(2)

    expect(prisma.watchItem.create).toHaveBeenCalledWith(
  expect.objectContaining({
    data: expect.objectContaining({
      type: expect.objectContaining({
        connectOrCreate: expect.any(Object),
      }),
      status: expect.objectContaining({
        connectOrCreate: expect.any(Object),
      }),
      genre: expect.objectContaining({
        connectOrCreate: expect.any(Object),
      }),
    }),
    include: {
      genre: true,
      type: true,
      status: true,
    },
  })
)

    expect(emitMock).toHaveBeenCalledWith('watchItemsBatchCreated', [
      { id: 1, title: 'Fake One' },
      { id: 2, title: 'Fake Two' },
    ])
  })

  test('generator logs error and does not emit when item creation fails', async () => {
    prisma.watchItem.create.mockRejectedValue(new Error('DB failed'))

    const req = {}
    const res = mockRes()

    startGenerator(req, res)

    await jest.advanceTimersByTimeAsync(2000)

    expect(prisma.watchItem.create).toHaveBeenCalledTimes(2)

    expect(errorMock).toHaveBeenCalledWith(
      'Failed to create fake item:',
      'DB failed'
    )

    expect(emitMock).not.toHaveBeenCalled()
  })
})