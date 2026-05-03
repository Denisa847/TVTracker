import http from 'http'
import app from './app.js'
import { Server } from 'socket.io'

export const httpServer = http.createServer(app)

export const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
})