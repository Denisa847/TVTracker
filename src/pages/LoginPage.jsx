import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './LoginPage.css'
import heroImg from '../assets/hero.png'
import { useAuth } from '../context/AuthContext'


function LoginPage() {
  const navigate = useNavigate()
  const { login, verifyLoginCode, verifyAuthenticatorLogin } = useAuth()
  const [loading, setLoading] = useState(false)
  
  const [authenticatorStep, setAuthenticatorStep] = useState(false)
  const [mfaToken, setMfaToken] = useState('')

  const [formData, setFormData] = useState({
  username: '',
  password: '',
  code: '',
})

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [codeStep, setCodeStep] = useState(false)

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
     setError('')
    setMessage('')

    if (authenticatorStep) {
  if (!formData.code.trim()) {
    setError('Please enter the authenticator code.')
    return
  }

  try {
    await verifyAuthenticatorLogin(formData.username, formData.code, mfaToken)
    navigate('/watchlist')
  } catch (err) {
    setError(err.message)
  }

  return
}

    if (!codeStep ) {
      if (!formData.username.trim() || !formData.password.trim()) {
        setError('Please fill in username and password.')
        return
      }

      try {
        setLoading(true)
        
        const data = await login(formData.username, formData.password)
        if (data.token) {
          navigate('/watchlist')
          return
        }
        setCodeStep(true)
        setMessage('Verification code sent to your email.')
       
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }

      return
    }

    if (!formData.code.trim()) {
      setError('Please enter the verification code.')
      return
    }

    try {
      const data = await verifyLoginCode(formData.username, formData.code)

if (data.requiresAuthenticator) {
  setMfaToken(data.mfaToken)
  setAuthenticatorStep(true)
  setCodeStep(false)
  setFormData((prev) => ({ ...prev, code: '' }))
  setMessage('Enter the code from your phone authenticator app.')
  return
}

navigate('/watchlist')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleResendCode = async () => {
  setError('')
  setMessage('')

  if (!formData.username.trim() || !formData.password.trim()) {
    setError('Missing username or password. Please log in again.')
    setCodeStep(false)
    return
  }

  try {
    setLoading(true)
    await login(formData.username, formData.password)
    setMessage('A new verification code was sent to your email.')
    setFormData((prev) => ({
      ...prev,
      code: '',
    }))
  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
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
        {message && <p style={{ color: 'lightgreen', textAlign: 'center' }}>{message}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {!codeStep && !authenticatorStep ? (
            <>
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

              <p className="forgot-password">
                <Link to="/forgot-password">Forgot password?</Link>
              </p>

              <button type="submit" disabled={loading}>
                 {loading ? 'Waiting...' : 'Verify'}
                 </button>
            </>
          ) : (
            <>
              
              {/* <label htmlFor="code">Email Verification Code</label>
              <input
                id="code"
                type="text"
                name="code"
                placeholder="Type the code from your email"
                value={formData.code}
                onChange={handleChange}
              />

              <button type="submit">Verify</button>

              <p
              className="resend-code-text"
              onClick={loading ? undefined : handleResendCode}>
                 {loading ? 'Sending...' : 'Resend Code'}</p> */}

              
              <label htmlFor="code">
                {authenticatorStep ? 'Authenticator Code' : 'Email Verification Code'}
                </label>
                
              <input
              id="code"
              type="text"
              name="code"
              placeholder={authenticatorStep ? 'Type the code from your phone app': 'Type the code from your email'}
              value={formData.code}
               onChange={handleChange}/>


               <button type="submit">Verify</button>
               {!authenticatorStep && (
                <p
                className="resend-code-text"
                onClick={loading ? undefined : handleResendCode}>
                  {loading ? 'Sending...' : 'Resend Code'}
                  </p>
                )}
            </>
          )}
        </form>
        
        {!codeStep &&  !authenticatorStep && (
  <p className="auth-switch">
    Don&apos;t have an account? <Link to="/register">Register</Link>
  </p>
)}


         {codeStep && (
  <p
    className="back-login-text"
    onClick={() => {
      setCodeStep(false)
      setError('')
      setMessage('')
      setFormData((prev) => ({
        ...prev,
        code: '',
      }))
    }}
  >
    Back
  </p>
)}

      </div>
    </div>
  )
}

export default LoginPage