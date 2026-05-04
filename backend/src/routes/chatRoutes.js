import express from 'express'
import { getChatMessages } from '../controllers/chatController.js'

const router=express.Router();
router.get('/messages', getChatMessages)

export default router