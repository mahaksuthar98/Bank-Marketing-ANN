import { useState } from 'react'
import { loginUser } from '../services/api'

function Login({ onOtpSent, onNavigate }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await loginUser(email.trim(), password)
      onOtpSent(data.email)
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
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

      <div className="auth-card auth-modern-card">

        <div className="auth-form-panel">
          <div className="auth-form-content">
            
            <h1>Welcome Back</h1>
            <p className="auth-description">
              Sign in to access your bank marketing prediction dashboard.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="forgot-password-link">
                <button
                  type="button"
                  onClick={() => onNavigate('forgot-password')}
                >
                  Forgot Password?
                </button>
              </div>

              {error && <div className="auth-error">{error}</div>}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Signing In...' : 'Sign In'}
                {!loading && <span>→</span>}
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('register')}
              >
                Create Account
              </button>
            </p>
          </div>
        </div>

        <div className="auth-visual-panel">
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

              <div className="auth-art-content">
                <div className="auth-art-circle">
                  <div></div>
                </div>

                <div className="auth-art-lines">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>

              <div className="auth-art-chart">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>

            <div className="auth-art-card auth-art-floating">
              <div className="auth-floating-icon">↗</div>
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

export default Login
