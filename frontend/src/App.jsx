import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Prediction from './pages/Prediction'
import Records from './pages/Records'
import Trash from './pages/Trash'
import About from './pages/About'

import './styles/app.css'
import './styles/navbar.css'
import './styles/dashboard.css'
import './styles/prediction.css'
import './styles/about.css'
import './styles/about-animation.css'
import './styles/records.css'
import './styles/trash.css'

function getCurrentPage() {
  const page = window.location.hash.replace('#', '')

  if (['dashboard', 'prediction', 'records', 'trash', 'about'].includes(page)) {
    return page
  }

  return 'dashboard'
}

function App() {
  const [currentPage, setCurrentPage] = useState(getCurrentPage)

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

  function renderPage() {
    if (currentPage === 'prediction') return <Prediction />
    if (currentPage === 'records') return <Records />
    if (currentPage === 'trash') return <Trash />
    if (currentPage === 'about') return <About />

    return <Dashboard />
  }

  return (
    <div className="dashboard">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
      />

      <main className="main-content">
        {renderPage()}
      </main>

      <footer className="footer">
        <p>BankPredict | Bank Marketing Subscription Prediction</p>
      </footer>
    </div>
  )
}

export default App