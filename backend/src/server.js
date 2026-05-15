import https from 'https'
import fs from 'fs'
import app from './app.js'
import { Server } from 'socket.io'
import { connectMongo } from './lib/mongo.js'
import ChatMessage from './models/ChatMessage.js'
import { setIo } from './lib/socket.js'

connectMongo()

const httpsOptions = {
  key: fs.readFileSync('./cert/key.pem'),
  cert: fs.readFileSync('./cert/cert.pem'),
}

export const httpServer = https.createServer(httpsOptions, app)

export const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
})

setIo(io)

io.on('connection', (socket) => {
  console.log('User connected:', socket.id)

  socket.on('sendChatMessage', async (data) => {
    try {
      const savedMessage = await ChatMessage.create({
        username: data.username,
        message: data.message,
      })

      io.emit('receiveChatMessage', savedMessage)
    } catch (err) {
      console.error('Chat message error:', err.message)
    }
  })


   socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id)
  })
})