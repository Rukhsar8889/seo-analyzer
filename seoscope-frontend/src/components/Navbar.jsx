import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut, ChevronLeft, ChevronRight, Home, LayoutDashboard, Search, Key, Link2, Users, FileText } from 'lucide-react'
import { useState } from 'react'
import './Navbar.css'

export default function Navbar({ isLoggedIn, onLogout, onCollapseChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    onLogout()
    navigate('/')
    setIsOpen(false)
  }

  const toggleSidebar = () => {
    const newCollapsedState = !isCollapsed
    setIsCollapsed(newCollapsedState)
    if (onCollapseChange) {
      onCollapseChange(newCollapsedState)
    }
  }

  return (
    <nav className={`navbar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="navbar-container">
        <button
          className="sidebar-toggle"
          onClick={toggleSidebar}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>

        <Link to="/" className="navbar-logo">
          
          
        </Link>

        <button
          className="menu-toggle"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <ul className={`nav-menu ${isOpen ? 'active' : ''}`}>
          <li className="nav-item">
            <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>
              <Home size={20} />
              <span>Home</span>
            </Link>
          </li>

          {isLoggedIn ? (
            <>
              <li className="nav-item">
                <Link to="/dashboard" className="nav-link" onClick={() => setIsOpen(false)}>
                  <LayoutDashboard size={20} />
                  <span>Dashboard</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/auditor" className="nav-link" onClick={() => setIsOpen(false)}>
                  <Search size={20} />
                  <span>Site Auditor</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/keywords" className="nav-link" onClick={() => setIsOpen(false)}>
                  <Key size={20} />
                  <span>Keywords</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/backlinks" className="nav-link" onClick={() => setIsOpen(false)}>
                  <Link2 size={20} />
                  <span>Link Explorer</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/competitor" className="nav-link" onClick={() => setIsOpen(false)}>
                  <Users size={20} />
                  <span>Competitors</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/content" className="nav-link" onClick={() => setIsOpen(false)}>
                  <FileText size={20} />
                  <span>Content Studio</span>
                </Link>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <Link to="/login" className="nav-link" onClick={() => setIsOpen(false)}>
                  <span>Login</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/register" className="nav-link nav-link-btn" onClick={() => setIsOpen(false)}>
                  <span>Sign Up</span>
                </Link>
              </li>
            </>
          )}
        </ul>

        {isLoggedIn && (
          <div className="logout-section">
            <button onClick={handleLogout} className="nav-link logout-btn">
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}
