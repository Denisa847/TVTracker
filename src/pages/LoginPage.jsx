import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './LoginPage.css'
import heroImg from '../assets/hero.png'
import { useAuth } from '../context/AuthContext'

function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })

  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setError('')

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.username.trim() || !formData.password.trim()) {
      setError('Please fill in username and password.')
      return
    }

     try {
      await login(formData.username, formData.password)
      navigate('/watchlist')
    } catch (err) {
      setError(err.message)

    }
  }

  return (
    <div
      className="auth-page"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
      <div className="auth-box">
        <h1>Log in</h1>

        {error && <p className="error-message">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            name="username"
            placeholder="Type your username"
            value={formData.username}
            onChange={handleChange}
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            placeholder="Type your password"
            value={formData.password}
            onChange={handleChange}
          />

          <p className="auth-switch">
            Forgot password? <Link to="/forgot-password">Reset it</Link>
            </p>

          <button type="submit">Log In</button>
        </form>

        <p className="auth-switch">
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  )
}

export default LoginPage