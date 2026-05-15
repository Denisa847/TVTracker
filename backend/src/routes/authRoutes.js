import express from 'express'
import {
  login,
  register,
  logout,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js'

import { authenticateToken } from '../middleware/authMiddleware.js'


const router = express.Router()

router.post('/login', login)
router.post('/register', register)
router.post('/logout', authenticateToken, logout)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)


export default router