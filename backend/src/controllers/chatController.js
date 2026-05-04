import ChatMessage from '../models/ChatMessage.js'

export async function getChatMessages(req,res){
     try {
    const messages = await ChatMessage.find()
      .sort({ createdAt: 1 })
      .limit(50)

    res.json(messages)
  } catch (err) {
    console.error('Failed to load chat messages:', err.message)
    res.status(500).json({ message: 'Failed to load chat messages' })
  }
}