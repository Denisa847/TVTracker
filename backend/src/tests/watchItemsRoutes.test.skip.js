import request from 'supertest'
import { jest, describe, test, expect, beforeEach, afterAll } from '@jest/globals'
import prisma from '../lib/prisma.js'

jest.unstable_mockModule('../server.js', () => ({
  io: {
    emit: jest.fn(),
  },
}))

const { default: app } = await import('../app.js')

beforeEach(async () => {
  await prisma.watchItem.deleteMany()
  await prisma.genre.deleteMany()
  await prisma.type.deleteMany()
  await prisma.status.deleteMany()
})

afterAll(async () => {
  await prisma.$disconnect()
})