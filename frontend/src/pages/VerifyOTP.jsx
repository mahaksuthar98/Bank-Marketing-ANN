
import { useEffect, useState } from 'react'
import { verifyLoginOTP, resendLoginOTP } from '../services/api'

function VerifyOTP({ email, onLogin, onNavigate }) {
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [countdown, setCountdown] = useState(60)

  useEffect(() => {
    if (countdown <= 0) return

    const timer = setTimeout(() => {
      setCountdown((previous) => previous - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [countdown])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const data = await verifyLoginOTP(email, otp)
      onLogin(data.user)
    } catch (err) {
      setError(err.message || 'OTP verification failed.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setError('')
    setMessage('')
    setResending(true)

    try {
      const data = await resendLoginOTP(email)
      setMessage(data.message || 'New OTP sent successfully.')
      setOtp('')
      setCountdown(60)
    } catch (err) {
      setError(err.message || 'Unable to resend OTP.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="auth-page auth-modern-page">
      <div className="auth-screen-brand">
        <span className="auth-brand-logo">B</span>
        <span className="auth-brand-name">
          Bank<span>Predict</span>
        </span>
        <span className="auth-brand-badge">AI - ANN</span>
      </div>

      <div className="auth-card auth-modern-card">
        <div className="auth-form-panel">
          <div className="auth-form-content">
            <h1>Verify Your Email</h1>
            <p className="auth-description">
              Enter the 6-digit verification code sent to {email}.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="login-otp">Verification Code</label>
                <input
                  id="login-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  required
                />
              </div>

              {error && <div className="auth-error">{error}</div>}
              {message && <p>{message}</p>}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </button>
            </form>

            <p className="auth-switch">
              Didn't receive the code?{' '}
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || countdown > 0}
              >
                {resending
                  ? 'Sending...'
                  : countdown > 0
                    ? `Resend OTP in ${countdown}s`
                    : 'Resend OTP'}
              </button>
            </p>

            <p className="auth-switch">
              Wrong email?{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
              >
                Back to Login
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
            <div className="auth-art-card auth-art-floating">
              <div className="auth-floating-icon">✓</div>
              <div className="auth-floating-lines">
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VerifyOTP
