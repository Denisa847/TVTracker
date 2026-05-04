import { jest, describe, test, expect, beforeEach } from '@jest/globals'

jest.unstable_mockModule('../lib/prisma.js', () => ({
  default: {
    user: {
      findUnique: jest.fn(),
    },
  },
}))

const prisma = (await import('../lib/prisma.js')).default
const { login } = await import('../controllers/authController.js')

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  }
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('authController login unit tests', () => {
  test('returns 400 when username is missing', async () => {
    const req = {
      body: {
        password: 'pass123',
      },
    }
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Username and password are required',
    })
    expect(prisma.user.findUnique).not.toHaveBeenCalled()
  })

  test('returns 400 when password is missing', async () => {
    const req = {
      body: {
        username: 'denisa',
      },
    }
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Username and password are required',
    })
    expect(prisma.user.findUnique).not.toHaveBeenCalled()
  })

  test('returns 401 when user is not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null)

    const req = {
      body: {
        username: 'denisa',
        password: 'wrong',
      },
    }
    const res = mockRes()

    await login(req, res)

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { username: 'denisa' },
      include: {
        role: {
          include: {
            permissions: true,
          },
        },
      },
    })

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid username or password',
    })
  })

  test('returns 401 when password is incorrect', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      username: 'denisa',
      password: 'correct-password',
      role: {
        name: 'admin',
        permissions: [],
      },
    })

    const req = {
      body: {
        username: 'denisa',
        password: 'wrong-password',
      },
    }
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid username or password',
    })
  })

  test('logs in successfully and returns user role and permissions', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      username: 'denisa',
      password: 'pass123',
      role: {
        name: 'admin',
        permissions: [
          { action: 'CREATE_ITEM' },
          { action: 'DELETE_ITEM' },
        ],
      },
    })

    const req = {
      body: {
        username: 'denisa',
        password: 'pass123',
      },
    }
    const res = mockRes()

    await login(req, res)

    expect(res.json).toHaveBeenCalledWith({
      id: 1,
      username: 'denisa',
      role: 'admin',
      permissions: ['CREATE_ITEM', 'DELETE_ITEM'],
    })

    expect(res.status).not.toHaveBeenCalled()
  })
})