import { useState } from 'react'
import axios from 'axios'
import { AlertCircle, Loader, Check, X } from 'lucide-react'
import './SiteAuditor.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1'

export default function SiteAuditor({ token }) {
  const [url, setUrl] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async (e) => {
    e.preventDefault()
    setError('')
    setResults(null)
    setLoading(true)

    try {
      // Ensure URL has protocol
      let cleanUrl = url.trim()
      if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
        cleanUrl = 'https://' + cleanUrl
      }

      const response = await axios.get(`${API_BASE}/seo/analyze`, {
        params: { url: cleanUrl },
        headers: { Authorization: `Bearer ${token}` }
      })

      setResults(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze website. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🔍 Site Auditor</h1>
        <p>Review page content and technical basics. The score is a transparent on-page heuristic, not a Google ranking score.</p>
      </div>

      <form onSubmit={handleAnalyze} className="auditor-form">
        <div className="input-group">
          <input
            type="url"
            placeholder="Enter website URL (e.g., example.com)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
            required
          />
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? <Loader size={18} className="spin" /> : '🔍 Analyze'}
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
          <div className="score-card">
            <h2>SEO Score</h2>
            <div className="score-display">
              <div className={`score-number ${results.seo_score >= 70 ? 'good' : results.seo_score >= 50 ? 'medium' : 'poor'}`}>
                {results.seo_score}
              </div>
              <p>{results.seo_score >= 70 ? 'Great!' : results.seo_score >= 50 ? 'Good' : 'Needs Work'}</p>
            </div>
          </div>

          <div className="metrics-grid">
            <MetricCard title="Page Title" value={results.title || 'Not found'} />
            <MetricCard title="Meta Description" value={results.meta_description || 'Not found'} />
            <MetricCard title="H1 Tags" value={results.h1_count} />
            <MetricCard title="H2 Tags" value={results.h2_count} />
            <MetricCard title="Total Images" value={results.images_count} />
            <MetricCard title="Images Without Alt" value={results.images_without_alt} warning={results.images_without_alt > 0} />
            <MetricCard title="Word Count" value={results.word_count} />
            <MetricCard title="HTML Response Time" value={`${results.load_time}s`} />
          </div>

          {results.recommendations && results.recommendations.length > 0 && (
            <div className="recommendations">
              <h3>📋 Recommendations</h3>
              <ul>
                {results.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!results && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">🌐</div>
          <p>Enter a URL to get started with your SEO audit</p>
        </div>
      )}
    </div>
  )
}

function MetricCard({ title, value, warning }) {
  // Safety check: handle null or undefined values to prevent crashes
  const displayValue = value === null || value === undefined ? 'N/A' : 
                       typeof value === 'string' ? value : value.toString()
  
  return (
    <div className={`metric-card ${warning ? 'warning' : ''}`}>
      <div className="metric-title">{title}</div>
      <div className="metric-value">{displayValue}</div>
    </div>
  )
}
