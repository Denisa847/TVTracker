import { useState } from 'react'
import './AuthenticatorSetupPage.css'
import heroImg from '../assets/hero.png'
import { useNavigate } from 'react-router-dom'

const API_URL =
  import.meta.env.VITE_API_URL ||
  `https://${window.location.hostname}:${import.meta.env.VITE_API_PORT}/api`

function AuthenticatorSetupPage() {
  const [qrCodeUrl, setQrCodeUrl] = useState('')
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const setupAuthenticator = async () => {
    setError('')
    setMessage('')

    const token = localStorage.getItem('token')

    const response = await fetch(`${API_URL}/auth/authenticator/setup`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      setError(data.message)
      return
    }

    setQrCodeUrl(data.qrCodeUrl)
  }

  const enableAuthenticator = async () => {
    setError('')
    setMessage('')

    const token = localStorage.getItem('token')

    const response = await fetch(`${API_URL}/auth/authenticator/enable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ code }),
    })

    const data = await response.json()

    if (!response.ok) {
      setError(data.message)
      return
    }

    setMessage('Authenticator enabled successfully!')
    setTimeout(() => {
         navigate('/watchlist')
        }, 500)
  }

  return (
    <div
      className="authenticator-page"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
      <div className="authenticator-box">
        <h1>Setup Authenticator</h1>

        {error && <p className="error-message">{error}</p>}
        {message && <p className="success-message">{message}</p>}

        {!qrCodeUrl && (
  <button onClick={setupAuthenticator}>
    Generate QR Code
  </button>
)}

        {qrCodeUrl && (
          <>
            <p className="authenticator-info">
              Scan this QR code with your phone authenticator app.
            </p>

            <img
              className="qr-code"
              src={qrCodeUrl}
              alt="Authenticator QR Code"
            />

            <input
              type="text"
              placeholder="Code from phone app"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />

            <button onClick={enableAuthenticator}>
              Enable Authenticator
            </button>
          </>
        )}

        <p className="back-login-text"onClick={() => navigate('/watchlist')}>
                 Back
                 </p>
      </div>
    </div>
  )
}

export default AuthenticatorSetupPage