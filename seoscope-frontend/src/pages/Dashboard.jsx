import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../lib/api'
import { Link } from 'react-router-dom'
import { BarChart3, TrendingUp, LinkIcon, Search, ArrowRight, Loader, FileText } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import './Dashboard.css'

export default function Dashboard({ token }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('audits', { method: 'GET', token })
      .then(response => { if (active) setProjects(Array.isArray(response.data) ? response.data : []) })
      .catch(err => { if (active) setError(err.response?.data?.error || 'Could not load audit history.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  const avgScore = projects.length ? Math.round(projects.reduce((sum, row) => sum + Number(row.seo_score || 0), 0) / projects.length) : 0
  const domains = new Set(projects.map(row => { try { return new URL(row.url).hostname } catch { return row.url } }))
  const trend = useMemo(() => {
    const days = new Map()
    projects.forEach(row => {
      const date = new Date(row.created_at)
      if (!Number.isNaN(date.getTime())) {
        const key = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        const entry = days.get(key) || { date: key, sum: 0, count: 0, time: date.getTime() }
        entry.sum += Number(row.seo_score || 0); entry.count += 1; days.set(key, entry)
      }
    })
    return [...days.values()].sort((a, b) => a.time - b.time).slice(-30).map(row => ({ date: row.date, score: Math.round(row.sum / row.count) }))
  }, [projects])

  return <div className="page-container">
    <div className="stats-row">
      <QuickStat icon="📈" label="Total Audits" value={loading ? '…' : projects.length} />
      <QuickStat icon="⭐" label="Avg. SEO Score" value={loading ? '…' : avgScore} />
      <QuickStat icon="🔗" label="Tracked Domains" value={loading ? '…' : domains.size} />
      <QuickStat icon="⚡" label="Status" value={loading ? 'Loading' : error ? 'Needs attention' : 'Connected'} />
    </div>
    {error && <div className="alert alert-error">{error}</div>}
    <div className="dashboard-grid">
      <div className="chart-card full-width">
        <h3>📊 SEO score trend from saved audits</h3><p>Scores are on-page heuristics; response time is measured by the API host, not a browser performance test.</p>
        {trend.length > 1 ? <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trend}><CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" /><XAxis dataKey="date" /><YAxis domain={[0, 100]} /><Tooltip /><Line type="monotone" dataKey="score" stroke="#667eea" strokeWidth={2} dot={{ r: 4 }} name="Average audit score" /></LineChart>
        </ResponsiveContainer> : <p>{projects.length ? 'Run another audit to see a score trend.' : 'Your trend appears after you save multiple real site audits.'}</p>}
      </div>
    </div>
    <div className="quick-actions">
      <h3>🚀 SEO tools</h3>
      <div className="actions-grid">
        <ActionCard icon={<Search size={24} />} title="Site Auditor" description="Analyze a public page" link="/auditor" />
        <ActionCard icon={<TrendingUp size={24} />} title="Keyword Ideas" description="Discover autocomplete suggestions" link="/keywords" />
        <ActionCard icon={<LinkIcon size={24} />} title="Link Explorer" description="Inspect homepage links" link="/backlinks" />
        <ActionCard icon={<BarChart3 size={24} />} title="Competitor Comparison" description="Compare on-page signals" link="/competitor" />
        <ActionCard icon={<FileText size={24} />} title="Content Studio" description="Create briefs, outlines, and article drafts" link="/content" />
      </div>
    </div>
    <div className="recent-projects">
      <h3>📋 Recent audits</h3>
      {loading ? <div className="loading-state"><Loader className="spin" /> Loading your data...</div> : projects.length ? <div className="projects-table-wrapper">
        <table className="projects-table"><thead><tr><th>URL</th><th>SEO Score</th><th>Last Analyzed</th></tr></thead>
          <tbody>{projects.map(project => <tr key={project.id}><td className="url-cell">{project.url}</td><td><span className={`score-badge ${getScoreClass(project.seo_score)}`}>{project.seo_score}</span></td><td>{project.created_at ? new Date(project.created_at).toLocaleString() : 'N/A'}</td></tr>)}</tbody>
        </table>
      </div> : <div className="empty-message"><p>No audits yet. Analyze a public page to start building your real history.</p><Link to="/auditor">Open Site Auditor <ArrowRight size={16} /></Link></div>}
    </div>
  </div>
}

function QuickStat({ icon, label, value }) {
  return <div className="quick-stat"><div className="stat-icon">{icon}</div><div className="stat-info"><div className="stat-label">{label}</div><div className="stat-value">{value}</div></div></div>
}
function ActionCard({ icon, title, description, link }) {
  return <Link to={link} className="action-card"><div className="action-icon">{icon}</div><div className="action-content"><h4>{title}</h4><p>{description}</p></div><ArrowRight size={18} className="action-arrow" /></Link>
}
function getScoreClass(score) {
  if (score >= 80) return 'excellent'
  if (score >= 60) return 'good'
  if (score >= 40) return 'fair'
  return 'poor'
}
