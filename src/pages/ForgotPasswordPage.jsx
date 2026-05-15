import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './ForgotPasswordPage.css'
import heroImg from '../assets/hero.png'
import { useAuth } from '../context/AuthContext'

function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { forgotPassword } = useAuth()

  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [resetToken, setResetToken] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResetToken('')

    if (!username.trim()) {
      setError('Please enter your username.')
      return
    }

    try {
      const data = await forgotPassword(username.trim())
      setResetToken(data.resetToken)
    } catch (err) {
      setError(err.message)
    }
  }

  const goToResetPassword = () => {
    navigate('/reset-password', {
      state: { token: resetToken },
    })
  }

  return (
    <div
      className="forgot-page"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
      <div className="forgot-box">
        <h1>Forgot Password</h1>

        {error && <p className="forgot-error">{error}</p>}

        <form className="forgot-form" onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>

          <input
            id="username"
            type="text"
            placeholder="Type your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <button type="submit">Generate Reset Token</button>
        </form>

        {resetToken && (
          <div className="token-box">
            <p className="token-title">Reset token:</p>
            <p className="token-value">{resetToken}</p>

            <button onClick={goToResetPassword}>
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
