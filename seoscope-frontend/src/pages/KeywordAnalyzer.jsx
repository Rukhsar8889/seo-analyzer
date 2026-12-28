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
  const [importedRows, setImportedRows] = useState([])
  const [importError, setImportError] = useState('')


  const importSearchConsoleCsv = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setImportError('')
    try {
      const rows = parseCsv(await file.text())
      if (rows.length < 2) throw new Error('The CSV has no data rows.')
      const headers = rows[0].map(value => value.trim().toLowerCase().replace(/^\\uFEFF/, ''))
      const find = (...names) => headers.findIndex(header => names.includes(header))
      const queryIndex = find('query', 'top queries', 'keyword')
      const clicksIndex = find('clicks')
      const impressionsIndex = find('impressions')
      const ctrIndex = find('ctr')
      const positionIndex = find('position', 'average position')
      if (queryIndex < 0 || impressionsIndex < 0) throw new Error('Expected Search Console columns: query, clicks, impressions, CTR, and position.')
      const values = rows.slice(1).map(row => ({
        keyword: row[queryIndex] || '',
        clicks: Number(String(row[clicksIndex] || '0').replace(/,/g, '')) || 0,
        impressions: Number(String(row[impressionsIndex] || '0').replace(/,/g, '')) || 0,
        ctr: row[ctrIndex] || '',
        position: row[positionIndex] || '',
      })).filter(row => row.keyword)
      if (!values.length) throw new Error('No keyword rows were found in the CSV.')
      setImportedRows(values)
    } catch (error) { setImportError(error.message || 'Could not read this CSV file.') }
    finally { event.target.value = '' }
  }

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


      <section className="results-container gsc-import">
        <h3>Import your Search Console query data</h3>
        <p>Upload a Search Console performance CSV to use your own clicks, impressions, CTR, and position data. This stays in this browser.</p>
        <input type="file" accept=".csv,text/csv" onChange={importSearchConsoleCsv} />
        {importError && <p className="alert alert-error">{importError}</p>}
        {importedRows.length > 0 && <div className="keywords-table-wrapper"><h3>{importedRows.length} imported query rows</h3>
          <table className="keywords-table"><thead><tr><th>Query</th><th>Clicks</th><th>Impressions</th><th>CTR</th><th>Position</th></tr></thead>
            <tbody>{importedRows.slice(0, 100).map((row, index) => <tr key={`${row.keyword}-${index}`}><td>{row.keyword}</td><td>{row.clicks}</td><td>{row.impressions}</td><td>{row.ctr}</td><td>{row.position}</td></tr>)}</tbody>
          </table><p>Showing up to 100 imported rows. Search Console metrics describe the selected report period and property.</p>
        </div>}
      </section>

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


function parseCsv(text) {
  const rows = []; let row = [], field = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (char === '"') quoted = false
      else field += char
    } else if (char === '"') quoted = true
    else if (char === ',') { row.push(field); field = '' }
    else if (char === '\\n') { row.push(field.replace(/\\r$/, '')); rows.push(row); row = []; field = '' }
    else field += char
  }
  if (field.length || row.length) { row.push(field.replace(/\\r$/, '')); rows.push(row) }
  return rows.filter(values => values.some(value => value.trim()))
}
