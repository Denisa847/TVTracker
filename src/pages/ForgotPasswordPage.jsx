import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './ForgotPasswordPage.css'
import heroImg from '../assets/hero.png'
import { useAuth } from '../context/AuthContext'

function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { forgotPassword } = useAuth()

  const [identifier, setIdentifier] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [resetCode, setResetCode] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setResetCode('')

    if (!identifier.trim()) {
      setError('Please enter your email or username.')
      return
    }

    try {
      const data = await forgotPassword(identifier.trim())

      setMessage(data.message)

      if (data.resetCode) {
        setResetCode(data.resetCode)
      } else {
        setTimeout(() => {
          navigate('/reset-password', {
            state: { identifier: identifier.trim() },
          })
        }, 1000)
      }
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div
      className="forgot-page"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
      <div className="forgot-box">
        <h1>Forgot Password</h1>

        {error && <p className="forgot-error">{error}</p>}
        {message && <p className="forgot-success">{message}</p>}

        <form className="forgot-form" onSubmit={handleSubmit}>
          <label htmlFor="identifier">Email or Username</label>

          <input
            id="identifier"
            type="text"
            placeholder="Type your email or username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />

          <button type="submit">Send Reset Code</button>
        </form>

        {resetCode && (
          <div className="token-box">
            <p className="token-title">Demo reset code:</p>
            <p className="token-value">{resetCode}</p>
            <p>This code is shown because this account has no email.</p>

            <button
              onClick={() =>
                navigate('/reset-password', {
                  state: { identifier: identifier.trim(), code: resetCode },
                })
              }
            >
              Continue to Reset Password
            </button>
          </div>
        )}

        <p className="forgot-switch">
          Remember password? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  )
}

export default ForgotPasswordPage