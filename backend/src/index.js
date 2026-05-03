import { httpServer } from './server.js'

const PORT = 3001

httpServer.listen(PORT, '0.0.0.0',() => {
  console.log(`Server running on http://0.0.0.0:${PORT}`)
})