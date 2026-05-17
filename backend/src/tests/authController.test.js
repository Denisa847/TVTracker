import { jest, describe, test, expect, beforeEach } from '@jest/globals'

jest.unstable_mockModule('../lib/prisma.js', () => ({
  default: {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    role: {
      findUnique: jest.fn(),
    },
    session: {
      create: jest.fn(),
      deleteMany: jest.fn(),
    },
  },
}))

jest.unstable_mockModule('bcrypt', () => ({
  default: {
    compare: jest.fn(),
    hash: jest.fn(),
  },
}))

jest.unstable_mockModule('jsonwebtoken', () => ({
  default: {
    sign: jest.fn(() => 'fake-jwt-token'),
  },
}))

jest.unstable_mockModule('../lib/email.js', () => ({
  sendLoginCode: jest.fn(),
  sendResetCode: jest.fn(),
}))

jest.unstable_mockModule('speakeasy', () => ({
  default: {
    generateSecret: jest.fn(() => ({
      base32: 'FAKESECRET',
    })),
    otpauthURL: jest.fn(() => 'otpauth://fake-url'),
    totp: {
      verify: jest.fn(),
    },
  },
}))

jest.unstable_mockModule('qrcode', () => ({
  default: {
    toDataURL: jest.fn(() => Promise.resolve('data:image/png;base64,fake')),
  },
}))

jest.unstable_mockModule('crypto', () => ({
  default: {
    randomBytes: jest.fn(() => ({
      toString: jest.fn(() => 'fake-mfa-token'),
    })),
  },
}))

const prisma = (await import('../lib/prisma.js')).default
const bcrypt = (await import('bcrypt')).default
const jwt = (await import('jsonwebtoken')).default
const { sendLoginCode, sendResetCode } = await import('../lib/email.js')
const speakeasy = (await import('speakeasy')).default
const QRCode = (await import('qrcode')).default

const {
  login,
  register,
  verifyLoginCode,
  forgotPassword,
  resetPassword,
  logout,
  setupAuthenticator,
  enableAuthenticator,
  verifyAuthenticatorLogin,
} = await import('../controllers/authController.js')

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  }
}

beforeEach(() => {
  jest.clearAllMocks()
  process.env.JWT_SECRET = 'testsecret'
  process.env.JWT_EXPIRES_IN = '1h'
})

describe('authController unit tests', () => {
  test('login returns 400 when fields are missing', async () => {
    const req = { body: { username: '' } }
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Username and password are required',
    })
  })

  test('login returns 401 when user not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null)

    const req = {
      body: {
        username: 'testuser',
        password: 'test123',
      },
    }
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid username or password',
    })
  })

  test('login returns 401 when password is invalid', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      username: 'testuser',
      email: 'test@test.com',
      password: 'hashed-password',
      role: {
        name: 'user',
        permissions: [],
      },
    })

    bcrypt.compare.mockResolvedValue(false)

    const req = {
      body: {
        username: 'testuser',
        password: 'wrong',
      },
    }
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid username or password',
    })
  })

  test('login sends email code for normal user with email', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      username: 'testuser',
      email: 'test@test.com',
      password: 'hashed-password',
      role: {
        name: 'user',
        permissions: [{ action: 'read' }],
      },
    })

    bcrypt.compare.mockResolvedValue(true)
    prisma.user.update.mockResolvedValue({})

    const req = {
      body: {
        username: 'testuser',
        password: 'test123',
      },
    }
    const res = mockRes()

    await login(req, res)

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        loginCode: expect.any(String),
        loginCodeExpires: expect.any(Date),
      },
    })

    expect(sendLoginCode).toHaveBeenCalledWith(
      'test@test.com',
      expect.any(String)
    )

    expect(res.json).toHaveBeenCalledWith({
      message: 'Login code sent to your email',
      username: 'testuser',
    })
  })

  test('login returns 400 for non-admin user without email', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      username: 'testuser',
      email: null,
      password: 'hashed-password',
      role: {
        name: 'user',
        permissions: [],
      },
    })

    bcrypt.compare.mockResolvedValue(true)

    const req = {
      body: {
        username: 'testuser',
        password: 'test123',
      },
    }
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'This user does not have an email set',
    })
  })

  test('login allows admin without email directly', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      username: 'admin',
      email: null,
      password: 'hashed-password',
      role: {
        name: 'admin',
        permissions: [{ action: 'read' }, { action: 'delete' }],
      },
    })

    bcrypt.compare.mockResolvedValue(true)
    prisma.session.create.mockResolvedValue({})

    const req = {
      body: {
        username: 'admin',
        password: 'admin123',
      },
    }
    const res = mockRes()

    await login(req, res)

    expect(jwt.sign).toHaveBeenCalled()
    expect(prisma.session.create).toHaveBeenCalledWith({
      data: {
        token: 'fake-jwt-token',
        userId: 1,
        expiresAt: expect.any(Date),
      },
    })

    expect(res.json).toHaveBeenCalledWith({
      token: 'fake-jwt-token',
      user: {
        id: 1,
        username: 'admin',
        email: null,
        role: 'admin',
        permissions: ['read', 'delete'],
      },
    })
  })

  test('register returns 400 when fields are missing', async () => {
    const req = {
      body: {
        username: 'newuser',
        email: '',
        password: 'test123',
      },
    }
    const res = mockRes()

    await register(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Username, email and password are required',
    })
  })

  test('register returns 400 when username exists', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({ id: 1 })

    const req = {
      body: {
        username: 'testuser',
        email: 'test@test.com',
        password: 'test123',
      },
    }
    const res = mockRes()

    await register(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Username already exists',
    })
  })

  test('register returns 500 when default user role is missing', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(null)
    prisma.role.findUnique.mockResolvedValue(null)

    const req = {
      body: {
        username: 'newuser',
        email: 'new@test.com',
        password: 'test123',
      },
    }
    const res = mockRes()

    await register(req, res)

    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Default user role not found',
    })
  })

  test('register returns 400 when email exists', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 2 })

    prisma.role.findUnique.mockResolvedValue({
      id: 1,
      name: 'user',
    })

    const req = {
      body: {
        username: 'newuser',
        email: 'existing@test.com',
        password: 'test123',
      },
    }
    const res = mockRes()

    await register(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Email already exists',
    })
  })

  test('register creates user successfully', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null)

    prisma.role.findUnique.mockResolvedValue({
      id: 1,
      name: 'user',
    })

    bcrypt.hash.mockResolvedValue('hashed-password')

    prisma.user.create.mockResolvedValue({
      id: 10,
      username: 'newuser',
      email: 'new@test.com',
    })

    const req = {
      body: {
        username: 'newuser',
        email: 'new@test.com',
        password: 'test123',
      },
    }
    const res = mockRes()

    await register(req, res)

    expect(bcrypt.hash).toHaveBeenCalledWith('test123', 10)
    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        username: 'newuser',
        email: 'new@test.com',
        password: 'hashed-password',
        roleId: 1,
      },
    })

    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({
      message: 'User registered successfully',
      user: {
        id: 10,
        username: 'newuser',
        email: 'new@test.com',
      },
    })
  })

  test('verifyLoginCode returns 400 when fields are missing', async () => {
    const req = { body: { username: 'testuser' } }
    const res = mockRes()

    await verifyLoginCode(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Username and code are required',
    })
  })

  test('verifyLoginCode returns 400 for invalid code', async () => {
    prisma.user.findFirst.mockResolvedValue(null)

    const req = {
      body: {
        username: 'testuser',
        code: '000000',
      },
    }
    const res = mockRes()

    await verifyLoginCode(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid or expired login code',
    })
  })

  test('verifyLoginCode creates session when TOTP is disabled', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 1,
      username: 'testuser',
      email: 'test@test.com',
      totpEnabled: false,
      role: {
        name: 'user',
        permissions: [{ action: 'read' }],
      },
    })

    prisma.session.create.mockResolvedValue({})
    prisma.user.update.mockResolvedValue({})

    const req = {
      body: {
        username: 'testuser',
        code: '123456',
      },
    }
    const res = mockRes()

    await verifyLoginCode(req, res)

    expect(prisma.session.create).toHaveBeenCalled()
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        loginCode: null,
        loginCodeExpires: null,
      },
    })

    expect(res.json).toHaveBeenCalledWith({
      token: 'fake-jwt-token',
      user: {
        id: 1,
        username: 'testuser',
        email: 'test@test.com',
        role: 'user',
        permissions: ['read'],
      },
    })
  })

  test('verifyLoginCode requires authenticator when TOTP enabled', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 1,
      username: 'testuser',
      email: 'test@test.com',
      totpEnabled: true,
      role: {
        name: 'user',
        permissions: [{ action: 'read' }],
      },
    })

    prisma.user.update.mockResolvedValue({})

    const req = {
      body: {
        username: 'testuser',
        code: '123456',
      },
    }
    const res = mockRes()

    await verifyLoginCode(req, res)

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        loginCode: null,
        loginCodeExpires: null,
        mfaToken: 'fake-mfa-token',
        mfaTokenExpires: expect.any(Date),
      },
    })

    expect(res.json).toHaveBeenCalledWith({
      requiresAuthenticator: true,
      username: 'testuser',
      mfaToken: 'fake-mfa-token',
      message: 'Authenticator code required',
    })
  })

  test('logout deletes user sessions', async () => {
    prisma.session.deleteMany.mockResolvedValue({ count: 2 })

    const req = {
      user: {
        id: 1,
      },
    }
    const res = mockRes()

    await logout(req, res)

    expect(prisma.session.deleteMany).toHaveBeenCalledWith({
      where: {
        userId: 1,
      },
    })

    expect(res.json).toHaveBeenCalledWith({
      message: 'Logged out successfully',
    })
  })

  test('forgotPassword returns 400 when no identifier', async () => {
    const req = { body: {} }
    const res = mockRes()

    await forgotPassword(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Email or username is required',
    })
  })

  test('forgotPassword returns 404 when user not found', async () => {
    prisma.user.findFirst.mockResolvedValue(null)

    const req = {
      body: {
        email: 'missing@test.com',
      },
    }
    const res = mockRes()

    await forgotPassword(req, res)

    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({
      message: 'User not found',
    })
  })

  test('forgotPassword sends reset code when user has email', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 1,
      email: 'test@test.com',
    })

    prisma.user.update.mockResolvedValue({})

    const req = {
      body: {
        email: 'test@test.com',
      },
    }
    const res = mockRes()

    await forgotPassword(req, res)

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        resetToken: expect.any(String),
        resetTokenExpires: expect.any(Date),
      },
    })

    expect(sendResetCode).toHaveBeenCalledWith(
      'test@test.com',
      expect.any(String)
    )

    expect(res.json).toHaveBeenCalledWith({
      message: 'Reset code sent to your email.',
      hasEmail: true,
    })
  })

  test('forgotPassword returns demo reset code for user without email', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 1,
      email: null,
    })

    prisma.user.update.mockResolvedValue({})

    const req = {
      body: {
        username: 'admin',
      },
    }
    const res = mockRes()

    await forgotPassword(req, res)

    expect(res.json).toHaveBeenCalledWith({
      message: 'This account has no email. Demo reset code generated.',
      resetCode: expect.any(String),
      hasEmail: false,
    })
  })

  test('resetPassword returns 400 when fields are missing', async () => {
    const req = {
      body: {
        username: 'testuser',
        code: '123456',
      },
    }
    const res = mockRes()

    await resetPassword(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Email or username, code and new password are required',
    })
  })

  test('resetPassword returns 400 for invalid code', async () => {
    prisma.user.findFirst.mockResolvedValue(null)

    const req = {
      body: {
        username: 'testuser',
        code: '000000',
        newPassword: 'newpass',
      },
    }
    const res = mockRes()

    await resetPassword(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid or expired reset code',
    })
  })

  test('resetPassword updates password and deletes sessions', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 1,
    })

    bcrypt.hash.mockResolvedValue('new-hashed-password')
    prisma.user.update.mockResolvedValue({})
    prisma.session.deleteMany.mockResolvedValue({})

    const req = {
      body: {
        username: 'testuser',
        code: '123456',
        newPassword: 'newpass',
      },
    }
    const res = mockRes()

    await resetPassword(req, res)

    expect(bcrypt.hash).toHaveBeenCalledWith('newpass', 10)
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        password: 'new-hashed-password',
        resetToken: null,
        resetTokenExpires: null,
      },
    })

    expect(prisma.session.deleteMany).toHaveBeenCalledWith({
      where: { userId: 1 },
    })

    expect(res.json).toHaveBeenCalledWith({
      message: 'Password reset successfully',
    })
  })

  test('setupAuthenticator creates new secret when user has none', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      totpSecret: null,
    })

    prisma.user.update.mockResolvedValue({})

    const req = {
      user: {
        id: 1,
        username: 'testuser',
      },
    }
    const res = mockRes()

    await setupAuthenticator(req, res)

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        totpSecret: 'FAKESECRET',
        totpEnabled: false,
      },
    })

    expect(QRCode.toDataURL).toHaveBeenCalledWith('otpauth://fake-url')

    expect(res.json).toHaveBeenCalledWith({
      message: 'Authenticator setup created',
      qrCodeUrl: 'data:image/png;base64,fake',
      manualKey: 'FAKESECRET',
    })
  })

  test('setupAuthenticator reuses existing secret', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      totpSecret: 'OLDSECRET',
    })

    const req = {
      user: {
        id: 1,
        username: 'testuser',
      },
    }
    const res = mockRes()

    await setupAuthenticator(req, res)

    expect(prisma.user.update).not.toHaveBeenCalled()
    expect(res.json).toHaveBeenCalledWith({
      message: 'Authenticator setup created',
      qrCodeUrl: 'data:image/png;base64,fake',
      manualKey: 'OLDSECRET',
    })
  })

  test('enableAuthenticator returns 400 when code missing', async () => {
    const req = {
      body: {},
      user: {
        id: 1,
      },
    }
    const res = mockRes()

    await enableAuthenticator(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Authenticator code is required',
    })
  })

  test('enableAuthenticator returns 400 when not setup', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      totpSecret: null,
    })

    const req = {
      body: {
        code: '123456',
      },
      user: {
        id: 1,
      },
    }
    const res = mockRes()

    await enableAuthenticator(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Authenticator is not set up',
    })
  })

  test('enableAuthenticator returns 400 for invalid code', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      totpSecret: 'FAKESECRET',
    })

    speakeasy.totp.verify.mockReturnValue(false)

    const req = {
      body: {
        code: '000000',
      },
      user: {
        id: 1,
      },
    }
    const res = mockRes()

    await enableAuthenticator(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid authenticator code',
    })
  })

  test('enableAuthenticator enables TOTP for valid code', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      totpSecret: 'FAKESECRET',
    })

    speakeasy.totp.verify.mockReturnValue(true)
    prisma.user.update.mockResolvedValue({})

    const req = {
      body: {
        code: '123 456',
      },
      user: {
        id: 1,
      },
    }
    const res = mockRes()

    await enableAuthenticator(req, res)

    expect(speakeasy.totp.verify).toHaveBeenCalledWith({
      secret: 'FAKESECRET',
      encoding: 'base32',
      token: '123456',
      window: 2,
    })

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        totpEnabled: true,
      },
    })

    expect(res.json).toHaveBeenCalledWith({
      message: 'Authenticator enabled successfully',
    })
  })

  test('verifyAuthenticatorLogin returns 400 when fields missing', async () => {
    const req = {
      body: {
        username: 'testuser',
      },
    }
    const res = mockRes()

    await verifyAuthenticatorLogin(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Username, authenticator code and MFA token are required',
    })
  })

  test('verifyAuthenticatorLogin returns 400 for invalid MFA session', async () => {
    prisma.user.findFirst.mockResolvedValue(null)

    const req = {
      body: {
        username: 'testuser',
        code: '123456',
        mfaToken: 'bad-token',
      },
    }
    const res = mockRes()

    await verifyAuthenticatorLogin(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid or expired MFA session',
    })
  })

  test('verifyAuthenticatorLogin returns 400 for invalid authenticator code', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 1,
      username: 'testuser',
      email: 'test@test.com',
      totpSecret: 'FAKESECRET',
      totpEnabled: true,
      role: {
        name: 'user',
        permissions: [{ action: 'read' }],
      },
    })

    speakeasy.totp.verify.mockReturnValue(false)

    const req = {
      body: {
        username: 'testuser',
        code: '000000',
        mfaToken: 'fake-mfa-token',
      },
    }
    const res = mockRes()

    await verifyAuthenticatorLogin(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid authenticator code',
    })
  })

  test('verifyAuthenticatorLogin creates session for valid authenticator code', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 1,
      username: 'testuser',
      email: 'test@test.com',
      totpSecret: 'FAKESECRET',
      totpEnabled: true,
      role: {
        name: 'user',
        permissions: [{ action: 'read' }],
      },
    })

    speakeasy.totp.verify.mockReturnValue(true)
    prisma.session.create.mockResolvedValue({})
    prisma.user.update.mockResolvedValue({})

    const req = {
      body: {
        username: 'testuser',
        code: '123 456',
        mfaToken: 'fake-mfa-token',
      },
    }
    const res = mockRes()

    await verifyAuthenticatorLogin(req, res)

    expect(prisma.session.create).toHaveBeenCalledWith({
      data: {
        token: 'fake-jwt-token',
        userId: 1,
        expiresAt: expect.any(Date),
      },
    })

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        mfaToken: null,
        mfaTokenExpires: null,
      },
    })

    expect(res.json).toHaveBeenCalledWith({
      token: 'fake-jwt-token',
      user: {
        id: 1,
        username: 'testuser',
        email: 'test@test.com',
        role: 'user',
        permissions: ['read'],
      },
    })
  })
})