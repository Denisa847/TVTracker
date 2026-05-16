import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './ResetPasswordPage.css'
import heroImg from '../assets/hero.png'
import { useAuth } from '../context/AuthContext'

function ResetPasswordPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { resetPassword } = useAuth()

  const [identifier, setIdentifier] = useState(location.state?.identifier || '')
  const [code, setCode] = useState(location.state?.code || '')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!identifier.trim() || !code.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setError('Please fill in all fields.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      await resetPassword(identifier.trim(), code.trim(), newPassword)
      setMessage('Password reset successfully. You can now log in.')

      setTimeout(() => {
        navigate('/login')
      }, 1500)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div
      className="reset-page"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
      <div className="reset-box">
        <h1>Reset Password</h1>

        {error && <p className="reset-error">{error}</p>}
        {message && <p className="reset-success">{message}</p>}

        <form className="reset-form" onSubmit={handleSubmit}>
          <label htmlFor="identifier">Email or Username</label>

          <input
            id="identifier"
            type="text"
            placeholder="Type your email or username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />

          <label htmlFor="code">Reset Code</label>

          <input
            id="code"
            type="text"
            placeholder="Type the reset code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          <label htmlFor="newPassword">New Password</label>

          <input
            id="newPassword"
            type="password"
            placeholder="Type new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <label htmlFor="confirmPassword">Confirm Password</label>

          <input
            id="confirmPassword"
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button type="submit">Reset Password</button>
        </form>

        <p className="reset-switch">
          Back to <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  )
}

export default ResetPasswordPage