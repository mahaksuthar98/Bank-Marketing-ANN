import { useState } from 'react'

function NavIcon({ type }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }

  if (type === 'dashboard') {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="5" rx="2" />
        <rect x="13" y="10" width="8" height="11" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
      </svg>
    )
  }

  if (type === 'records') {
    return (
      <svg {...common}>
        <path d="M8 4h11a2 2 0 0 1 2 2v14H8a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" />
        <path d="M5 8h13M9 12h8M9 16h6" />
      </svg>
    )
  }

  if (type === 'trash') {
    return (
      <svg {...common}>
        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </svg>
    )
  }

  if (type === 'about') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 7h.01" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <path d="M12 3a7 7 0 0 0-4 12.7V19h8v-3.3A7 7 0 0 0 12 3Z" />
      <path d="M9 22h6M9 16h6M12 3V1" />
    </svg>
  )
}

function Navbar({ currentPage, onNavigate, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const navigate = (page) => {
    onNavigate(page)
    setMenuOpen(false)
  }

  const handleLogout = () => {
    setMenuOpen(false)
    onLogout()
  }

  return (
    <nav className={`navbar ${menuOpen ? 'navbar-menu-open' : ''}`}>

      <button
        type="button"
        className="navbar-brand"
        onClick={() => navigate('dashboard')}
      >
        <span className="brand-logo">B</span>
        <span className="brand-name">
          Bank<span className="brand-highlight">Predict</span>
        </span>
        <span className="brand-ai-badge">AI · ANN</span>
      </button>

      <button
        type="button"
        className="navbar-menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
      >
        {menuOpen ? (
          <svg viewBox="0 0 24 24" width="25" height="25" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="25" height="25" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      <div className="navbar-links">
        {[
          { page: 'dashboard', label: 'Dashboard' },
          { page: 'records', label: 'Records' },
          { page: 'trash', label: 'Trash' },
          { page: 'about', label: 'About' },
        ].map((item) => (
          <button
            key={item.page}
            type="button"
            className={`nav-link ${currentPage === item.page ? 'active' : ''}`}
            onClick={() => navigate(item.page)}
          >
            <NavIcon type={item.page} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="navbar-actions">
        <button
          type="button"
          className={`navbar-button ${currentPage === 'prediction' ? 'active' : ''}`}
          onClick={() => navigate('prediction')}
        >
          New Prediction <span>→</span>
        </button>

        <button
          type="button"
          className="navbar-logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

    </nav>
  )
}

export default Navbar
