import { useState } from 'react'
import axios from 'axios'
import { AlertCircle, Loader, Trophy } from 'lucide-react'
import './CompetitorComparison.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1'

export default function CompetitorComparison({ token }) {
  const [urlA, setUrlA] = useState('')
  const [urlB, setUrlB] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCompare = async (e) => {
    e.preventDefault()
    setError('')
    setResults(null)
    setLoading(true)

    try {
      let cleanUrlA = urlA.trim()
      let cleanUrlB = urlB.trim()

      if (!cleanUrlA.startsWith('http://') && !cleanUrlA.startsWith('https://')) {
        cleanUrlA = 'https://' + cleanUrlA
      }
      if (!cleanUrlB.startsWith('http://') && !cleanUrlB.startsWith('https://')) {
        cleanUrlB = 'https://' + cleanUrlB
      }

      const response = await axios.post(`${API_BASE}/competitors/compare`, {
        url_a: cleanUrlA,
        url_b: cleanUrlB
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      setResults(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to compare sites. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>⚖️ Competitor Comparison</h1>
        <p>Compare your website with competitors side-by-side</p>
      </div>

      <form onSubmit={handleCompare} className="auditor-form">
        <div className="input-group input-group-two">
          <input
            type="text"
            placeholder="Enter first website URL"
            value={urlA}
            onChange={(e) => setUrlA(e.target.value)}
            disabled={loading}
            required
          />
          <input
            type="text"
            placeholder="Enter second website URL"
            value={urlB}
            onChange={(e) => setUrlB(e.target.value)}
            disabled={loading}
            required
          />
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? <Loader size={18} className="spin" /> : '⚙️ Compare'}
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
          {results.winner && results.winner !== 'Tie' && (
            <div className="winner-banner">
              <Trophy size={24} />
              <span>
                <strong>{results.winner}</strong> has better SEO performance
              </span>
            </div>
          )}

          <p className="text-muted">{results.score_note}</p>
          <div className="comparison-grid">
            <ComparisonCard
              url={results.comparison.site_a.url}
              seoScore={results.comparison.site_a.seo_score}
              metrics={results.comparison.site_a.metrics}
              winner={results.winner === results.comparison.site_a.url}
            />
            <ComparisonCard
              url={results.comparison.site_b.url}
              seoScore={results.comparison.site_b.seo_score}
              metrics={results.comparison.site_b.metrics}
              winner={results.winner === results.comparison.site_b.url}
            />
          </div>
        </div>
      )}

      {!results && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">⚖️</div>
          <p>Enter two websites to see a detailed comparison</p>
        </div>
      )}
    </div>
  )
}

function ComparisonCard({ url, seoScore, metrics, winner }) {
  return (
    <div className={`comparison-card ${winner ? 'winner' : ''}`}>
      {winner && <div className="winner-badge">🏆 Better</div>}
      
      <h3>{url}</h3>
      
      <div className="score-section">
        <div className={`score-badge ${seoScore >= 70 ? 'good' : seoScore >= 50 ? 'medium' : 'poor'}`}>
          {seoScore}
        </div>
        <p>SEO Score</p>
      </div>

      <div className="metrics-section">
        <MetricRow label="Title Length" value={`${metrics.title_length} chars`} />
        <MetricRow label="Meta Description" value={`${metrics.meta_length} chars`} />
        <MetricRow label="H1 Tags" value={metrics.h1_count} />
        <MetricRow label="Word Count" value={metrics.word_count} />
      </div>
    </div>
  )
}

function MetricRow({ label, value }) {
  return (
    <div className="metric-row">
      <span className="metric-label">{label}</span>
      <span className="metric-value">{value}</span>
    </div>
  )
}
