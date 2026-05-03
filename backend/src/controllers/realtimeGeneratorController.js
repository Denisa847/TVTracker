// import { faker } from '@faker-js/faker'
// import watchItems from '../data/watchItems.js'
// import { io } from '../server.js'

// let generatorInterval = null

// const movieGenres = [
//   'Drama',
//   'Comedy',
//   'Sci-Fi',
//   'Crime / Drama',
//   'Thriller',
//   'Mystery',
//   'Action',
//   'Biography / Drama',
// ]

// const statuses = ['Watched', 'Watching', 'Not Watched']
// const ratings = ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐', 'Not Rated']

// function generateFakeWatchItem() {
//   const type = faker.helpers.arrayElement(['Movie', 'Series'])
//   const fakeDescriptions = [
//   'A mysterious story full of twists and unexpected events.',
//   'A gripping drama about ambition, secrets, and survival.',
//   'An entertaining series with memorable characters and suspense.',
//   'A thrilling movie that follows a dangerous and emotional journey.',
//   'A dramatic story about relationships, conflict, and personal growth.',
// ]

//   const newItem = {
//     id: watchItems.length ? Math.max(...watchItems.map((item) => item.id)) + 1 : 1,
//     title: faker.word.words({ count: { min: 1, max: 3 } }),
//     type,
//     status: faker.helpers.arrayElement(statuses),
//     rating: faker.helpers.arrayElement(ratings),
//     genre: faker.helpers.arrayElement(movieGenres),
//     description:  faker.helpers.arrayElement(fakeDescriptions),
//   }

//   if (type === 'Movie') {
//     newItem.duration = faker.number.int({ min: 80, max: 180 })
//   }

//   if (type === 'Series') {
//     newItem.seasons = faker.number.int({ min: 1, max: 12 })
//   }

//   return newItem
// }

// export function startGenerator(req, res) {
//   if (generatorInterval) {
//     return res.status(400).json({
//       message: 'Generator is already running',
//     })
//   }

//   generatorInterval = setInterval(() => {
//     const batch = []

//     for (let i = 0; i < 2; i++) {
//       const newItem = generateFakeWatchItem()
//       watchItems.push(newItem)
//       batch.push(newItem)
//     }

//     io.emit('watchItemsBatchCreated', batch)
//   }, 2000)

//   res.json({
//     message: 'Fake data generator started',
//   })
// }

// export function stopGenerator(req, res) {
//   if (!generatorInterval) {
//     return res.status(400).json({
//       message: 'Generator is not running',
//     })
//   }

//   clearInterval(generatorInterval)
//   generatorInterval = null

//   res.json({
//     message: 'Fake data generator stopped',
//   })
// }

// export function getGeneratorStatus(req, res) {
//   res.json({
//     running: Boolean(generatorInterval),
//   })
// }


import { faker } from '@faker-js/faker'
import prisma from '../lib/prisma.js'
import { io } from '../server.js'

let generatorInterval = null

const movieGenres = [
  'Drama',
  'Comedy',
  'Sci-Fi',
  'Crime / Drama',
  'Thriller',
  'Mystery',
  'Action',
  'Biography / Drama',
]

const statuses = ['Watched', 'Watching', 'Not Watched']
const ratings = ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐', 'Not Rated']

function generateFakeWatchItem() {
  const type = faker.helpers.arrayElement(['Movie', 'Series'])

  const fakeDescriptions = [
    'A mysterious story full of twists and unexpected events.',
    'A gripping drama about ambition, secrets, and survival.',
    'An entertaining series with memorable characters and suspense.',
    'A thrilling movie that follows a dangerous and emotional journey.',
    'A dramatic story about relationships, conflict, and personal growth.',
  ]

  return {
    title: faker.word.words({ count: { min: 1, max: 3 } }),
    type,
    status: faker.helpers.arrayElement(statuses),
    rating: faker.helpers.arrayElement(ratings),
    genre: faker.helpers.arrayElement(movieGenres),
    description: faker.helpers.arrayElement(fakeDescriptions),
    duration: type === 'Movie' ? faker.number.int({ min: 80, max: 180 }) : null,
    seasons: type === 'Series' ? faker.number.int({ min: 1, max: 12 }) : null,
  }
}

export function startGenerator(req, res) {
  if (generatorInterval) {
    return res.status(400).json({
      message: 'Generator is already running',
    })
  }

  generatorInterval = setInterval(async () => {
    const batch = []

    for (let i = 0; i < 2; i++) {
      const fakeItem = generateFakeWatchItem()

      try {
        const newItem = await prisma.watchItem.create({
          data: {
            title: fakeItem.title,
            type: {
  connectOrCreate: {
    where: { name: fakeItem.type },
    create: { name: fakeItem.type },
  },
},
status: {
  connectOrCreate: {
    where: { name: fakeItem.status },
    create: { name: fakeItem.status },
  },
},
            rating: fakeItem.rating,
            description: fakeItem.description,
            duration: fakeItem.duration,
            seasons: fakeItem.seasons,
            genre: {
              connectOrCreate: {
                where: { name: fakeItem.genre },
                create: { name: fakeItem.genre },
              },
            },
          },
          include: {
            genre: true,
            type: true,
            status: true,
          },
        })

        batch.push(newItem)
      } catch (error) {
        console.error('Failed to create fake item:', error.message)
      }
    }

    if (batch.length > 0) {
      io.emit('watchItemsBatchCreated', batch)
    }
  }, 2000)

  res.json({
    message: 'Fake data generator started',
  })
}

export function stopGenerator(req, res) {
  if (!generatorInterval) {
    return res.status(400).json({
      message: 'Generator is not running',
    })
  }

  clearInterval(generatorInterval)
  generatorInterval = null

  res.json({
    message: 'Fake data generator stopped',
  })
}

export function getGeneratorStatus(req, res) {
  res.json({
    running: Boolean(generatorInterval),
  })
}