import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './ChatPage.css'
import heroImg from '../assets/hero.png'

const API_URL =
  import.meta.env.VITE_API_URL ||
  `https://${window.location.hostname}:${import.meta.env.VITE_API_PORT}/api`
  

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  `https://${window.location.hostname}:${import.meta.env.VITE_API_PORT}`

const socket=io(SOCKET_URL)
function ChatPage(){
    const navigate=useNavigate()
    const {user}=useAuth()

    const[messages, setMessages]=useState([])
    const[message, setMessage]=useState('')

    useEffect(()=>{
       async function loadMessages(){
         try {
    const response = await fetch(`${API_URL}/chat/messages`)
    const data = await response.json()

    setMessages(Array.isArray(data) ? data : [])
  } catch (err) {
    console.error('Failed to load messages:', err)
    setMessages([])
  }
    }

     loadMessages()

     socket.on('receiveChatMessage', (newMessage) => {
      setMessages((prev) => [...prev, newMessage])
    })

     return () => {
      socket.off('receiveChatMessage')
    }
  }, [])


  const handleSubmit=(e)=>{
    e.preventDefault()

    if(!message.trim())return

    socket.emit('sendChatMessage', {
      username: user?.username || 'Guest',
      message: message.trim(),
    })

    setMessage('')
  }

  return(
    <div  className="chat-page"
    style={{ backgroundImage: `url(${heroImg})` }}>
      <div className="chat-box">
        <h1>Real-Time Chat</h1>

        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg._id || msg.createdAt} className="chat-message">
              <strong>{msg.username}:</strong> {msg.message}
            </div>
          ))}
        </div>

         <form className="chat-form" onSubmit={handleSubmit}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
          />

          <button type="submit">Send</button>
        </form>

        <button className="back-btn" onClick={() => navigate('/watchlist')}>
          Back to Watchlist
        </button>
      </div>
    </div>

  )


}

export default ChatPage