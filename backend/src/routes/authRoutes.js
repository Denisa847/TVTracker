import express from 'express'
import {
  login,
  register,
  logout,
  forgotPassword,
  resetPassword,
  verifyLoginCode,
 setupAuthenticator,
 enableAuthenticator,
 verifyAuthenticatorLogin,
} from '../controllers/authController.js'

import { authenticateToken } from '../middleware/authMiddleware.js'


const router = express.Router()

router.get('/test-auth', (req, res) => {
  res.json({ message: 'Auth routes work' })
})

router.post('/login', login)
router.post('/verify-login-code', verifyLoginCode)
router.post('/register', register)
router.post('/logout', authenticateToken, logout)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)
router.post('/authenticator/setup', authenticateToken, setupAuthenticator)
router.post('/authenticator/enable', authenticateToken, enableAuthenticator)
router.post('/verify-authenticator-login', verifyAuthenticatorLogin)


export default router