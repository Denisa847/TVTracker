// import request from 'supertest'
// import { jest, describe, test, expect } from '@jest/globals'

// jest.unstable_mockModule('../server.js', () => ({
//   io: {
//     emit: jest.fn(),
//   },
// }))

// const { default: app } = await import('../app.js')

// describe('GET /api/statistics', () => {
//   test('should return correct statistics', async () => {
//     const res = await request(app).get('/api/statistics')

//     expect(res.statusCode).toBe(200)
//     expect(res.body).toEqual({
//       totalItems: 6,
//       totalMovies: 3,
//       totalSeries: 3,
//       watched: 2,
//       watching: 1,
//       notWatched: 3,
//       averageRating: '3.67',
//     })
//   })
// })