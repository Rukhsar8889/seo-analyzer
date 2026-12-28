import { useState } from 'react'
import { apiRequest } from '../lib/api'
import { AlertCircle, Loader } from 'lucide-react'
import './KeywordAnalyzer.css'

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
      const response = await apiRequest('keywords', { method: 'POST', body: { keyword: keyword.trim(), country }, token })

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
        <p>Expand a seed into autocomplete ideas using question, comparison, audience, and cost modifiers. Volume and CPC are not estimated.</p>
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
              <h3>📈 Related keyword ideas</h3>
              <p>Suggestions only. Search volume, competition, and CPC are not estimated.</p>
              <table className="keywords-table">
                <thead>
                  <tr>
                    <th>Keyword idea</th>\n                    <th>Suggested from</th>
                  </tr>
                </thead>
                <tbody>
                  {results.suggestions.map((item, idx) => (
                    <tr key={idx}>
                      <td className="keyword-cell">{item.keyword}</td>\n                      <td>{item.seed_query || results.target_keyword}</td>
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

