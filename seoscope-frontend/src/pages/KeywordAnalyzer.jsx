import { useState } from 'react'
import axios from 'axios'
import { AlertCircle, Loader, TrendingUp } from 'lucide-react'
import './KeywordAnalyzer.css'

const API_BASE = 'http://localhost:3000/api/v1'

export default function KeywordAnalyzer({ token }) {
  const [keyword, setKeyword] = useState('')
  const [country, setCountry] = useState('us')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async (e) => {
    e.preventDefault()
    setError('')
    setResults(null)
    setLoading(true)

    try {
      const response = await axios.post(`${API_BASE}/keywords/analyze`, {
        keyword: keyword.trim(),
        country
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      setResults(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze keyword. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📊 Keyword Analyzer</h1>
        <p>Discover keyword opportunities and search trends</p>
      </div>

      <form onSubmit={handleAnalyze} className="auditor-form">
        <div className="input-group">
          <input
            type="text"
            placeholder="Enter keyword to analyze..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            disabled={loading}
            required
          />
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            disabled={loading}
          >
            <option value="us">United States</option>
            <option value="uk">United Kingdom</option>
            <option value="in">India</option>
            <option value="au">Australia</option>
            <option value="ca">Canada</option>
            <option value="de">Germany</option>
            <option value="fr">France</option>
          </select>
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
          <div className="search-summary">
            <div className="summary-item">
              <div className="summary-label">Target Keyword</div>
              <div className="summary-value">{results.target_keyword}</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">Country</div>
              <div className="summary-value">{results.country}</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">Suggestions Found</div>
              <div className="summary-value">{results.total_suggestions_found}</div>
            </div>
          </div>

          {results.suggestions && results.suggestions.length > 0 && (
            <div className="keywords-table-wrapper">
              <h3>📈 Related Keywords</h3>
              <table className="keywords-table">
                <thead>
                  <tr>
                    <th>Keyword</th>
                    <th>Search Volume</th>
                    <th>Difficulty</th>
                    <th>Est. CPC</th>
                  </tr>
                </thead>
                <tbody>
                  {results.suggestions.map((item, idx) => (
                    <tr key={idx}>
                      <td className="keyword-cell">{item.keyword}</td>
                      <td>{item.search_volume}</td>
                      <td>
                        <span className={`difficulty-badge ${getDifficultyClass(item.difficulty)}`}>
                          {item.difficulty}
                        </span>
                      </td>
                      <td>{item.cpc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!results && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">🎯</div>
          <p>Enter a keyword to discover search trends and related keywords</p>
        </div>
      )}
    </div>
  )
}

function getDifficultyClass(difficulty) {
  const value = parseInt(difficulty)
  if (value < 30) return 'easy'
  if (value < 60) return 'medium'
  return 'hard'
}
