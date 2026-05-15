import { httpServer } from './server.js'
import 'dotenv/config'

const PORT = 3001

httpServer.listen(PORT, '0.0.0.0',() => {
  console.log(`Server running on https://0.0.0.0:${PORT}`)
})