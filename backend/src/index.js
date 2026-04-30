import { httpServer } from './server.js'

const PORT = 3001

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})