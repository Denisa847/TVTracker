import { faker } from '@faker-js/faker'
import watchItems from '../data/watchItems.js'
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

  const newItem = {
    id: watchItems.length ? Math.max(...watchItems.map((item) => item.id)) + 1 : 1,
    title: faker.word.words({ count: { min: 1, max: 3 } }),
    type,
    status: faker.helpers.arrayElement(statuses),
    rating: faker.helpers.arrayElement(ratings),
    genre: faker.helpers.arrayElement(movieGenres),
    description:  faker.helpers.arrayElement(fakeDescriptions),
  }

  if (type === 'Movie') {
    newItem.duration = faker.number.int({ min: 80, max: 180 })
  }

  if (type === 'Series') {
    newItem.seasons = faker.number.int({ min: 1, max: 12 })
  }

  return newItem
}

export function startGenerator(req, res) {
  if (generatorInterval) {
    return res.status(400).json({
      message: 'Generator is already running',
    })
  }

  generatorInterval = setInterval(() => {
    const batch = []

    for (let i = 0; i < 2; i++) {
      const newItem = generateFakeWatchItem()
      watchItems.push(newItem)
      batch.push(newItem)
    }

    io.emit('watchItemsBatchCreated', batch)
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