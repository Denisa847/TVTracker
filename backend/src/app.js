import express from 'express'
import cors from 'cors'
import watchItemsRoutes from './routes/watchItemsRoutes.js'
import statisticsRoutes from './routes/statisticsRoutes.js'
import realtimeGeneratorRoutes from './routes/realtimeGeneratorRoutes.js'
import authRoutes from './routes/authRoutes.js'
import chatRoutes from './routes/chatRoutes.js'

const app = express()

// app.use(cors({
//   origin: process.env.FRONTEND_URL || '*',
//   credentials: true,
// }))

// app.use(cors({
//   origin: (origin, callback) => {
//     if (!origin || origin.endsWith('.vercel.app')) {
//       callback(null, true)
//     } else {
//       callback(new Error('Not allowed by CORS'))
//     }
//   },
//   credentials: true,
// }))

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      origin.endsWith('.vercel.app') ||
      origin.includes('localhost') ||
      origin.includes('192.168.')
    ) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },

  credentials: true,
}))

app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'TV Tracker API is running' })
})


app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Server is healthy' })
})

app.use('/api/watch-items', watchItemsRoutes)
app.use('/api/realtime-generator', realtimeGeneratorRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/chat', chatRoutes)



export default app