
import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Prediction from './pages/Prediction'
import Records from './pages/Records'
import Trash from './pages/Trash'
import About from './pages/About'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import VerifyOTP from './pages/VerifyOTP'

import {
  getAccessToken,
  getCurrentUser,
  logoutUser,
} from './services/api'

import './styles/app.css'
import './styles/navbar.css'
import './styles/dashboard.css'
import './styles/prediction.css'
import './styles/about.css'
import './styles/about-animation.css'
import './styles/records.css'
import './styles/trash.css'
import './styles/auth.css'

function getCurrentPage() {
  const page = window.location.hash.replace('#', '').split('?')[0]

  if ([
    'dashboard',
    'prediction',
    'records',
    'trash',
    'about',
    'login',
    'register',
    'forgot-password',
    'reset-password',
    'verify-otp',
  ].includes(page)) {
    return page
  }

  return 'dashboard'
}

function App() {
  const [currentPage, setCurrentPage] = useState(getCurrentPage)
  const [user, setUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [otpEmail, setOtpEmail] = useState('')

  useEffect(() => {
    async function verifySession() {
      if (!getAccessToken()) {
        setCheckingAuth(false)
        return
      }

      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
      } catch {
        logoutUser()
        setUser(null)
      } finally {
        setCheckingAuth(false)
      }
    }

    verifySession()
  }, [])

  useEffect(() => {
    function handlePageChange() {
      setCurrentPage(getCurrentPage())
    }

    window.addEventListener('hashchange', handlePageChange)

    return () => {
      window.removeEventListener('hashchange', handlePageChange)
    }
  }, [])

  function navigateTo(page) {
    window.location.hash = page
  }

  function handleOtpSent(email) {
    setOtpEmail(email)
    navigateTo('verify-otp')
  }

  function handleLogin(loggedInUser) {
    setOtpEmail('')
    setUser(loggedInUser)
    navigateTo('dashboard')
  }

  function handleLogout() {
    logoutUser()
    setUser(null)
    setOtpEmail('')
    navigateTo('login')
  }

  function renderPage() {
    if (currentPage === 'prediction') return <Prediction />
    if (currentPage === 'records') return <Records />
    if (currentPage === 'trash') return <Trash />
    if (currentPage === 'about') return <About />

    return <Dashboard />
  }

  if (checkingAuth) {
    return (
      <div className="auth-page">
        <p>Checking your session...</p>
      </div>
    )
  }

  if (!user) {
    let authPage

    if (currentPage === 'register') {
      authPage = <Register onNavigate={navigateTo} />
    } else if (currentPage === 'forgot-password') {
      authPage = <ForgotPassword onNavigate={navigateTo} />
    } else if (currentPage === 'reset-password') {
      authPage = <ResetPassword onNavigate={navigateTo} />
    } else if (currentPage === 'verify-otp' && otpEmail) {
      authPage = (
        <VerifyOTP
          email={otpEmail}
          onLogin={handleLogin}
          onNavigate={navigateTo}
        />
      )
    } else {
      authPage = (
        <Login
          onOtpSent={handleOtpSent}
          onNavigate={navigateTo}
        />
      )
    }

    return (
      <div className="dashboard">
        {authPage}
      </div>
    )
  }

  return (
    <div className="dashboard">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
        user={user}
        onLogout={handleLogout}
      />

      <main key={currentPage} className="main-content page-transition">
        {renderPage()}
      </main>

      <footer className="footer">
        <p>BankPredict | Bank Marketing Subscription Prediction</p>
      </footer>
    </div>
  )
}

export default App
