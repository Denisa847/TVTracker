import request from 'supertest'
import { describe, test, expect, beforeEach, afterAll } from '@jest/globals'
import app from '../app.js'
import prisma from '../lib/prisma.js'

beforeEach(async () => {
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

  await prisma.user.create({
    data: {
      username: 'testuser',
      password: 'test123',
      roleId: role.id,
    },
  })
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe('Auth API integration tests', () => {
  test('POST /api/auth/login logs in valid user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'test123',
      })

    expect(res.status).toBe(200)
    expect(res.body.username).toBe('testuser')
    expect(res.body.role).toBe('user')
    expect(res.body.permissions).toContain('read')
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
})