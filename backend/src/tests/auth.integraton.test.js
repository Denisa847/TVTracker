import request from 'supertest'
import { describe, test, expect, beforeEach, afterAll, jest } from '@jest/globals'
import bcrypt from 'bcrypt'
import prisma from '../lib/prisma.js'

jest.unstable_mockModule('../lib/email.js', () => ({
  sendLoginCode: jest.fn(),
  sendResetCode: jest.fn(),
}))

const { default: app } = await import('../app.js')
beforeEach(async () => {
  await prisma.session.deleteMany()
  await prisma.permission.deleteMany()
  await prisma.user.deleteMany()
  await prisma.role.deleteMany()

  const role = await prisma.role.create({
    data: {
      name: 'user',
      permissions: {
        create: [
          { action: 'read' },
          { action: 'create' },
        ],
      },
    },
  })

  const hashedPassword = await bcrypt.hash('test123', 10)

  await prisma.user.create({
    data: {
      username: 'testuser',
      email: 'testuser@test.com',
      password: hashedPassword,
      roleId: role.id,
    },
  })
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe('Auth API integration tests', () => {
  test('POST /api/auth/login sends login code for valid user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'test123',
      })

    expect(res.status).toBe(200)
    expect(res.body.message).toBe('Login code sent to your email')
    expect(res.body.username).toBe('testuser')

    const user = await prisma.user.findUnique({
      where: { username: 'testuser' },
    })

    expect(user.loginCode).not.toBeNull()
    expect(user.loginCodeExpires).not.toBeNull()
  })

  test('POST /api/auth/login returns 400 when fields are missing', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: '' })

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Username and password are required')
  })

  test('POST /api/auth/login returns 401 for wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'wrong',
      })

    expect(res.status).toBe(401)
    expect(res.body.message).toBe('Invalid username or password')
  })

  test('POST /api/auth/verify-login-code returns token after valid email code', async () => {
    await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'test123',
      })

    const user = await prisma.user.findUnique({
      where: { username: 'testuser' },
    })

    const res = await request(app)
      .post('/api/auth/verify-login-code')
      .send({
        username: 'testuser',
        code: user.loginCode,
      })

    expect(res.status).toBe(200)
    expect(res.body.token).toBeDefined()
    expect(res.body.user.username).toBe('testuser')
    expect(res.body.user.role).toBe('user')
    expect(res.body.user.permissions).toContain('read')
  })

  test('POST /api/auth/verify-login-code returns 400 for wrong code', async () => {
    await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'test123',
      })

    const res = await request(app)
      .post('/api/auth/verify-login-code')
      .send({
        username: 'testuser',
        code: '000000',
      })

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Invalid or expired login code')
  })
})