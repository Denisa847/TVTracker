import express from 'express'
import {
  startGenerator,
  stopGenerator,
  getGeneratorStatus,
} from '../controllers/realtimeGeneratorController.js'

const router = express.Router()

router.get('/status', getGeneratorStatus)
router.post('/start', startGenerator)
router.post('/stop', stopGenerator)

export default router