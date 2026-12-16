import { useState } from 'react'
import { resetPassword } from '../services/api'

function ResetPassword({ onNavigate }) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const params = new URLSearchParams(
    window.location.hash.split('?')[1] || ''
  )
  const token = params.get('token')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!token) {
      setError('Invalid password reset link.')
      return
    }

    if (password.length < 12) {
      setError('Password must contain at least 12 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const data = await resetPassword(token, password)
      setMessage(data.message)
      setPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err.message || 'Password reset failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">B</div>
        <span className="auth-tag">BANKPREDICT · AI ANN</span>

        <h1>Reset Password</h1>
        <p className="auth-description">
          Create a new password for your BankPredict account.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="confirm-password">Confirm New Password</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              maxLength={128}
              required
            />
          </div>

          {error && <div className="auth-error">{error}</div>}
          {message && <div className="auth-success">{message}</div>}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading || !token || Boolean(message)}
          >
            {loading ? 'Updating Password...' : 'Reset Password'}
          </button>
        </form>

        <p className="auth-switch">
          <button type="button" onClick={() => onNavigate('login')}>
            Back to Login
          </button>
        </p>
      </div>
    </div>
  )
}

export default ResetPassword
