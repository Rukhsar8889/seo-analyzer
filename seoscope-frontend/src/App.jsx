import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import { clearSession, getSavedSession, saveSession } from './lib/auth'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import SiteAuditor from './pages/SiteAuditor'
import KeywordAnalyzer from './pages/KeywordAnalyzer'
import BacklinkChecker from './pages/BacklinkChecker'
import CompetitorComparison from './pages/CompetitorComparison'
import ContentStudio from './pages/ContentStudio'
import Login from './pages/Login'
import Register from './pages/Register'

function App() {
  const [session, setSession] = useState(() => getSavedSession())
  const token = session?.access_token
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  const handleLogout = () => {
    clearSession()
    setSession(null)
  }

  const handleLogin = (newSession) => {
    saveSession(newSession)
    setSession(newSession)
  }

  useEffect(() => {
    const expire = () => setSession(null)
    window.addEventListener('seoscope:auth-expired', expire)
    return () => window.removeEventListener('seoscope:auth-expired', expire)
  }, [])

  return (
    <Router>
      <div className={`App ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        <Navbar isLoggedIn={!!token} onLogout={handleLogout} onCollapseChange={setIsSidebarCollapsed} />
        <Routes>
          <Route path="/" element={<Landing isLoggedIn={!!token} />} />
          <Route path="/login" element={token ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} />
          <Route path="/register" element={token ? <Navigate to="/dashboard" /> : <Register onLogin={handleLogin} />} />
          <Route path="/dashboard" element={token ? <Dashboard token={token} /> : <Navigate to="/login" />} />
          <Route path="/auditor" element={token ? <SiteAuditor token={token} /> : <Navigate to="/login" />} />
          <Route path="/keywords" element={token ? <KeywordAnalyzer token={token} /> : <Navigate to="/login" />} />
          <Route path="/backlinks" element={token ? <BacklinkChecker token={token} /> : <Navigate to="/login" />} />
          <Route path="/competitor" element={token ? <CompetitorComparison token={token} /> : <Navigate to="/login" />} />
          <Route path="/content" element={token ? <ContentStudio /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
