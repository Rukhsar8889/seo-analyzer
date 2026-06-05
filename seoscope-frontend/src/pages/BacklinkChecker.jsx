import { useState } from 'react'
import axios from 'axios'
import { AlertCircle, Loader, ExternalLink, BarChart3 } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import './BacklinkChecker.css'

const API_BASE = 'http://localhost:3000/api/v1'
const COLORS = ['#667eea', '#764ba2']

export default function BacklinkChecker({ token }) {
  const [domain, setDomain] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCheck = async (e) => {
    e.preventDefault()
    setError('')
    setResults(null)
    setLoading(true)

    try {
      const response = await axios.post(`${API_BASE}/backlinks/check`, {
        domain: domain.trim()
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      setResults(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to check backlinks. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const chartData = results ? [
    { name: 'Dofollow', value: parseInt(results.dofollow_ratio) },
    { name: 'Nofollow', value: parseInt(results.nofollow_ratio) }
  ] : []

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🔗 Backlink Checker</h1>
        <p>Analyze backlinks and domain authority</p>
      </div>

      <form onSubmit={handleCheck} className="auditor-form">
        <div className="input-group">
          <input
            type="text"
            placeholder="Enter domain (e.g., example.com)"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            disabled={loading}
            required
          />
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? <Loader size={18} className="spin" /> : '🔍 Check'}
          </button>
        </div>
      </form>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {results && (
        <div className="results-container">
          <div className="backlinks-stats">
            <StatCard
              icon="🔗"
              title="Total Backlinks"
              value={results.total_backlinks_count}
              subtitle="Links pointing to this domain"
            />
            <StatCard
              icon="🌐"
              title="Referring Domains"
              value={results.referring_domains_count}
              subtitle="Unique domains"
            />
            <StatCard
              icon="✓"
              title="Dofollow Links"
              value={results.dofollow_ratio}
              subtitle="Pass link juice"
            />
            <StatCard
              icon="⊘"
              title="Nofollow Links"
              value={results.nofollow_ratio}
              subtitle="Don't pass link juice"
            />
          </div>

          {chartData.length > 0 && (
            <div className="chart-container">
              <h3>📊 Dofollow vs Nofollow Ratio</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {results.top_backlinks && results.top_backlinks.length > 0 && (
            <div className="backlinks-list">
              <h3>📈 Top Backlinks</h3>
              <div className="backlinks-items">
                {results.top_backlinks.map((link, idx) => (
                  <div key={idx} className="backlink-item">
                    <div className="backlink-header">
                      <div className="backlink-type">
                        <span className={`type-badge ${link.type}`}>
                          {link.type.toUpperCase()}
                        </span>
                      </div>
                      <div className="backlink-authority">
                        <span className="authority-score">DA: {link.authority}</span>
                      </div>
                    </div>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="backlink-url">
                      {link.url} <ExternalLink size={14} />
                    </a>
                    <div className="backlink-anchor">{link.anchor_text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!results && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">🔗</div>
          <p>Enter a domain to discover its backlink profile</p>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, title, value, subtitle }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-subtitle">{subtitle}</div>
    </div>
  )
}
