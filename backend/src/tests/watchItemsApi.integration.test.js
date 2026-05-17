import request from 'supertest'
import { jest, describe, test, expect, beforeEach, afterAll } from '@jest/globals'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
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

let token

async function createTestUserAndToken() {
  const role = await prisma.role.create({
    data: {
      name: 'test-admin',
    },
  })

  const permissions = ['create', 'read', 'update', 'delete', 'generator']

  for (const action of permissions) {
    await prisma.permission.create({
      data: {
        action,
        roleId: role.id,
      },
    })
  }

  const hashedPassword = await bcrypt.hash('test123', 10)

  const user = await prisma.user.create({
    data: {
      username: 'testuser',
      email: 'testuser@test.com',
      password: hashedPassword,
      roleId: role.id,
    },
  })

  token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: role.name,
      permissions,
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  )

  await prisma.session.create({
    data: {
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  })
}

beforeEach(async () => {
  await prisma.watchItem.deleteMany()
  await prisma.genre.deleteMany()
  await prisma.type.deleteMany()
  await prisma.status.deleteMany()

  await prisma.session.deleteMany()
  await prisma.user.deleteMany()
  await prisma.permission.deleteMany()
  await prisma.role.deleteMany()

  await createTestUserAndToken()
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe('Watch items API integration tests', () => {
  test('POST /api/watch-items creates an item in the database', async () => {
    const res = await request(app)
      .post('/api/watch-items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Interstellar',
        type: 'Movie',
        status: 'Watched',
        rating: '⭐⭐⭐⭐⭐',
        genre: 'Sci-Fi',
        duration: 169,
        description: 'Space movie',
      })

    expect(res.status).toBe(201)
    expect(res.body.title).toBe('Interstellar')
    expect(res.body.type.name).toBe('Movie')
    expect(res.body.status.name).toBe('Watched')
    expect(res.body.genre.name).toBe('Sci-Fi')

    const dbItem = await prisma.watchItem.findFirst({
      where: { title: 'Interstellar' },
      include: { type: true, status: true, genre: true },
    })

    expect(dbItem).not.toBeNull()
    expect(dbItem.type.name).toBe('Movie')
  })

  test('GET /api/watch-items returns paginated items', async () => {
    await request(app)
      .post('/api/watch-items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Dexter',
        type: 'Series',
        status: 'Watched',
        seasons: 8,
      })

    await request(app)
      .post('/api/watch-items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Inception',
        type: 'Movie',
        status: 'Not Watched',
        duration: 148,
      })

    const res = await request(app)
      .get('/api/watch-items?page=1&limit=1')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.page).toBe(1)
    expect(res.body.limit).toBe(1)
    expect(res.body.totalItems).toBe(2)
    expect(res.body.totalPages).toBe(2)
    expect(res.body.data).toHaveLength(1)
  })

  test('GET /api/watch-items/:id returns one item', async () => {
    const created = await request(app)
      .post('/api/watch-items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Sherlock',
        type: 'Series',
        status: 'Watching',
        seasons: 4,
      })

    const res = await request(app)
      .get(`/api/watch-items/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.title).toBe('Sherlock')
    expect(res.body.type.name).toBe('Series')
  })

  test('PUT /api/watch-items/:id updates an item', async () => {
    const created = await request(app)
      .post('/api/watch-items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Dexter',
        type: 'Series',
        status: 'Watched',
        seasons: 8,
      })

    const res = await request(app)
      .put(`/api/watch-items/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Dexter Updated',
        rating: '⭐⭐⭐⭐',
      })

    expect(res.status).toBe(200)
    expect(res.body.title).toBe('Dexter Updated')
    expect(res.body.rating).toBe('⭐⭐⭐⭐')
  })

  test('DELETE /api/watch-items/:id deletes an item', async () => {
    const created = await request(app)
      .post('/api/watch-items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Inception',
        type: 'Movie',
        status: 'Not Watched',
        duration: 148,
      })

    const res = await request(app)
      .delete(`/api/watch-items/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.message).toBe('Item deleted successfully')

    const check = await request(app)
      .get(`/api/watch-items/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)

    expect(check.status).toBe(404)
  })

  test('GET /api/watch-items/filter/search filters items', async () => {
    await request(app)
      .post('/api/watch-items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Inception',
        type: 'Movie',
        status: 'Not Watched',
        genre: 'Sci-Fi',
        duration: 148,
      })

    const res = await request(app)
      .get('/api/watch-items/filter/search?type=Movie&status=Not%20Watched&genre=Sci-Fi')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.totalItems).toBe(1)
    expect(res.body.data[0].title).toBe('Inception')
  })

  test('POST /api/watch-items returns 400 for duplicate title and type', async () => {
    await request(app)
      .post('/api/watch-items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Dexter',
        type: 'Series',
        status: 'Watched',
        seasons: 8,
      })

    const res = await request(app)
      .post('/api/watch-items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Dexter',
        type: 'Series',
        status: 'Watching',
        seasons: 8,
      })

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('An item with the same title and type already exists')
  })

  test('GET /api/watch-items/all returns all items', async () => {
    await request(app)
      .post('/api/watch-items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Dexter',
        type: 'Series',
        status: 'Watched',
        seasons: 8,
      })

    const res = await request(app)
      .get('/api/watch-items/all')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.totalItems).toBe(1)
    expect(res.body.data[0].title).toBe('Dexter')
  })

  test('GET /api/watch-items returns 400 for invalid limit', async () => {
    const res = await request(app)
      .get('/api/watch-items?page=1&limit=0')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('limit must be a positive integer')
  })

  test('GET /api/watch-items/:id returns 404 for missing item', async () => {
    const res = await request(app)
      .get('/api/watch-items/999')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(404)
    expect(res.body.message).toBe('Item not found')
  })

  test('PUT /api/watch-items/:id returns 400 for invalid id', async () => {
    const res = await request(app)
      .put('/api/watch-items/abc')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated' })

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Invalid item id')
  })

  test('PUT /api/watch-items/:id returns 404 for missing item', async () => {
    const res = await request(app)
      .put('/api/watch-items/999')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated' })

    expect(res.status).toBe(404)
    expect(res.body.message).toBe('Item not found')
  })

  test('DELETE /api/watch-items/:id returns 400 for invalid id', async () => {
    const res = await request(app)
      .delete('/api/watch-items/abc')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Invalid item id')
  })
})