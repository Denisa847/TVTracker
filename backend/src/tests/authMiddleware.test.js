import { jest, describe, test, expect, beforeEach } from '@jest/globals'

jest.unstable_mockModule('jsonwebtoken', () => ({
  default: {
    verify: jest.fn(),
  },
}))

jest.unstable_mockModule('../lib/prisma.js', () => ({
  default: {
    session: {
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  },
}))

const jwt = (await import('jsonwebtoken')).default
const prisma = (await import('../lib/prisma.js')).default
const { authenticateToken, authorizePermission } = await import('../middleware/authMiddleware.js')

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  }
}

function mockNext() {
  return jest.fn()
}

beforeEach(() => {
  jest.clearAllMocks()
  process.env.JWT_SECRET = 'testsecret'
})

describe('authenticateToken middleware', () => {
  test('returns 401 when token is missing', async () => {
    const req = {
      headers: {},
    }
    const res = mockRes()
    const next = mockNext()

    await authenticateToken(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Access token required',
    })
    expect(next).not.toHaveBeenCalled()
  })

  test('returns 403 when token is invalid', async () => {
    jwt.verify.mockImplementation(() => {
      throw new Error('Invalid token')
    })

    const req = {
      headers: {
        authorization: 'Bearer invalid-token',
      },
    }
    const res = mockRes()
    const next = mockNext()

    await authenticateToken(req, res, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid or expired token',
    })
    expect(next).not.toHaveBeenCalled()
  })

  test('returns 403 when session is missing', async () => {
    jwt.verify.mockReturnValue({
      id: 1,
      username: 'testuser',
      permissions: ['read'],
    })

    prisma.session.findUnique.mockResolvedValue(null)

    const req = {
      headers: {
        authorization: 'Bearer valid-token',
      },
    }
    const res = mockRes()
    const next = mockNext()

    await authenticateToken(req, res, next)

    expect(prisma.session.findUnique).toHaveBeenCalledWith({
      where: { token: 'valid-token' },
    })

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Session expired or logged out',
    })
    expect(next).not.toHaveBeenCalled()
  })

  test('returns 403 and deletes session when session is expired', async () => {
    jwt.verify.mockReturnValue({
      id: 1,
      username: 'testuser',
      permissions: ['read'],
    })

    prisma.session.findUnique.mockResolvedValue({
      token: 'valid-token',
      expiresAt: new Date(Date.now() - 1000),
    })

    prisma.session.delete.mockResolvedValue({})

    const req = {
      headers: {
        authorization: 'Bearer valid-token',
      },
    }
    const res = mockRes()
    const next = mockNext()

    await authenticateToken(req, res, next)

    expect(prisma.session.delete).toHaveBeenCalledWith({
      where: { token: 'valid-token' },
    })

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Session expired',
    })
    expect(next).not.toHaveBeenCalled()
  })

  test('sets req.user and calls next when token and session are valid', async () => {
    const decodedUser = {
      id: 1,
      username: 'testuser',
      permissions: ['read', 'create'],
    }

    jwt.verify.mockReturnValue(decodedUser)

    prisma.session.findUnique.mockResolvedValue({
      token: 'valid-token',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    })

    const req = {
      headers: {
        authorization: 'Bearer valid-token',
      },
    }
    const res = mockRes()
    const next = mockNext()

    await authenticateToken(req, res, next)

    expect(jwt.verify).toHaveBeenCalledWith('valid-token', 'testsecret')
    expect(req.user).toEqual(decodedUser)
    expect(next).toHaveBeenCalled()
    expect(res.status).not.toHaveBeenCalled()
  })
})

describe('authorizePermission middleware', () => {
  test('returns 403 when user does not have permissions array', () => {
    const req = {
      user: {},
    }
    const res = mockRes()
    const next = mockNext()

    authorizePermission('read')(req, res, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith({
      message: 'You do not have permission',
    })
    expect(next).not.toHaveBeenCalled()
  })

  test('returns 403 when user does not have required permission', () => {
    const req = {
      user: {
        permissions: ['read'],
      },
    }
    const res = mockRes()
    const next = mockNext()

    authorizePermission('delete')(req, res, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith({
      message: 'You do not have permission',
    })
    expect(next).not.toHaveBeenCalled()
  })

  test('calls next when user has required permission', () => {
    const req = {
      user: {
        permissions: ['read', 'delete'],
      },
    }
    const res = mockRes()
    const next = mockNext()

    authorizePermission('delete')(req, res, next)

    expect(next).toHaveBeenCalled()
    expect(res.status).not.toHaveBeenCalled()
  })
})