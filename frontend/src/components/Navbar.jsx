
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
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </svg>
    )
  }

  if (type === 'prediction') {
    return (
      <svg {...common}>
        <path d="M12 3a7 7 0 0 0-4 12.7V19h8v-3.3A7 7 0 0 0 12 3Z" />
        <path d="M9 22h6M9 16h6M12 3V1M4.9 5.9 3.5 4.5M19.1 5.9l1.4-1.4M5 12H3M21 12h-2" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7h.01" />
    </svg>
  )
}

function Navbar({ currentPage, onNavigate }) {
  return (
    <nav className="navbar">
      <button
        type="button"
        className="navbar-brand"
        onClick={() => onNavigate('dashboard')}
      >
        <span className="brand-logo">B</span>
        <span className="brand-name">
          Bank<span className="brand-highlight">Predict</span>
        </span>
        <span className="brand-ai-badge">AI · ANN</span>
      </button>

      <div className="navbar-links">
        <button
          type="button"
          className={`nav-link ${currentPage === 'dashboard' ? 'active' : ''}`}
          onClick={() => onNavigate('dashboard')}
        >
          <NavIcon type="dashboard" />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          className={`nav-link ${currentPage === 'records' ? 'active' : ''}`}
          onClick={() => onNavigate('records')}
        >
          <NavIcon type="records" />
          <span>Records</span>
        </button>

        <button
          type="button"
          className={`nav-link ${currentPage === 'trash' ? 'active' : ''}`}
          onClick={() => onNavigate('trash')}
        >
          <NavIcon type="trash" />
          <span>Trash</span>
        </button>

        <button
          type="button"
          className={`nav-link ${currentPage === 'about' ? 'active' : ''}`}
          onClick={() => onNavigate('about')}
        >
          <NavIcon type="about" />
          <span>About</span>
        </button>
      </div>

      <button
        type="button"
        className="navbar-button"
        onClick={() => onNavigate('prediction')}
      >
        New Prediction <span>→</span>
      </button>
    </nav>
  )
}

export default Navbar
