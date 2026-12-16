import { useState } from 'react'
import { requestPasswordReset } from '../services/api'

function ForgotPassword({ onNavigate }) {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const data = await requestPasswordReset(email.trim())
      setMessage(data.message)
    } catch (err) {
      setError(err.message || 'Unable to send reset link.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">B</div>
        <span className="auth-tag">BANKPREDICT · AI ANN</span>

        <h1>Forgot Password?</h1>
        <p className="auth-description">
          Enter your registered email address to receive a password reset link.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="reset-email">Email Address</label>
            <input
              id="reset-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              autoComplete="email"
              required
            />
          </div>

          {error && <div className="auth-error">{error}</div>}
          {message && <div className="auth-success">{message}</div>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <p className="auth-switch">
          Remember your password?{' '}
          <button type="button" onClick={() => onNavigate('login')}>
            Back to Login
          </button>
        </p>
      </div>
    </div>
  )
}

export default ForgotPassword
