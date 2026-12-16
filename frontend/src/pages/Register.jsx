import { useState } from 'react'
import { registerUser } from '../services/api'

function Register({ onNavigate }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (password.length < 12) {
      setError('Password must contain at least 12 characters.')
      return
    }

    setLoading(true)

    try {
      await registerUser({ name: name.trim(), email: email.trim(), password })
      setSuccess('Account created successfully. Please sign in.')
      setTimeout(() => onNavigate('login'), 1200)
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page auth-modern-page">

      <div className="auth-screen-brand">
        <span className="auth-brand-logo">B</span>
        <span className="auth-brand-name">
          Bank<span>Predict</span>
        </span>
        <span className="auth-brand-badge">AI · ANN</span>
      </div>

      <div className="auth-card auth-modern-card auth-register-card">

        <div className="auth-form-panel">
          <div className="auth-form-content">
            
            <h1>Create Account</h1>
            <p className="auth-description">
              Create your account to access the bank marketing prediction platform.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="register-email">Email Address</label>
                <input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="register-password">Password</label>
                <input
                  id="register-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 12 characters"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={128}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="confirm-password">Confirm Password</label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                />
              </div>

              {error && <div className="auth-error">{error}</div>}
              {success && <div className="auth-success">{success}</div>}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
                {!loading && <span>→</span>}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
              >
                Sign In
              </button>
            </p>
          </div>
        </div>

        <div className="auth-visual-panel auth-register-visual">
          <div className="auth-visual-glow auth-glow-one"></div>
          <div className="auth-visual-glow auth-glow-two"></div>

          <div className="auth-visual-art">
            <div className="auth-orbit auth-orbit-one"></div>
            <div className="auth-orbit auth-orbit-two"></div>

            <div className="auth-art-card auth-art-main">
              <div className="auth-art-top">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="auth-register-art-content">
                <div className="auth-profile-circle">
                  <svg viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                  </svg>
                </div>

                <div className="auth-art-lines">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>

              <div className="auth-register-bars">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>

            <div className="auth-art-card auth-art-floating">
              <div className="auth-floating-icon">✓</div>
              <div className="auth-floating-lines">
                <span></span>
                <span></span>
              </div>
            </div>

            <div className="auth-art-dot auth-dot-one"></div>
            <div className="auth-art-dot auth-dot-two"></div>
            <div className="auth-art-dot auth-dot-three"></div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Register
