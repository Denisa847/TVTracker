// import app from './app.js'

// const PORT = 3001

// app.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`)
// })


//this one I changed for offline, comment the others in case of fail
// import http from 'http'
// import app from './app.js'
// import { Server } from 'socket.io'

// const PORT = 3001

// const httpServer = http.createServer(app)

// export const io = new Server(httpServer, {
//   cors: {
//     origin: 'http://localhost:5173',
//     methods: ['GET', 'POST', 'PUT', 'DELETE'],
//   },
// })

// httpServer.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`)
// })


import http from 'http'
import app from './app.js'
import { Server } from 'socket.io'

export const httpServer = http.createServer(app)

export const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
})