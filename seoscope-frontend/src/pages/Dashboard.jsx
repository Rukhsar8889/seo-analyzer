import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { BarChart3, TrendingUp, LinkIcon, Search, ArrowRight, Loader } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import './Dashboard.css'

const API_BASE = 'http://localhost:3000/api/v1'

const mockChartData = [
  { date: 'Jan 1', score: 65 },
  { date: 'Jan 8', score: 72 },
  { date: 'Jan 15', score: 68 },
  { date: 'Jan 22', score: 75 },
  { date: 'Jan 29', score: 82 },
  { date: 'Feb 5', score: 85 },
  { date: 'Feb 12', score: 88 }
]

export default function Dashboard({ token }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAudits = async () => {
      try {
        const response = await axios.get(`${API_BASE}/seo/audits`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setProjects(response.data)
      } catch (err) {
        console.error("Failed to fetch audits", err)
      } finally {
        setLoading(false)
      }
    }
    fetchAudits()
  }, [token])

  const avgScore = projects.length > 0 
    ? Math.round(projects.reduce((a, b) => a + (b.seo_score || 0), 0) / projects.length) 
    : 0

  return (
    <div className="page-container">
      {/* Quick Stats */}
      <div className="stats-row">
        <QuickStat icon="📈" label="Total Audits" value={projects.length} />
        <QuickStat icon="⭐" label="Avg. SEO Score" value={avgScore} />
        <QuickStat icon="🔗" label="Tracked Domains" value={projects.filter(p => p.type === 'Site Audit').length} />
        <QuickStat icon="⚡" label="Status" value={loading ? "..." : "Active"} />
      </div>

      {/* Charts Section */}
      <div className="dashboard-grid">
        <div className="chart-card full-width">
          <h3>📊 SEO Score Trend (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e9ecef',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="score" 
                stroke="#667eea" 
                strokeWidth={2}
                dot={{ fill: '#667eea', r: 4 }}
                activeDot={{ r: 6 }}
                name="Average SEO Score"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>🚀 Quick Actions</h3>
        <div className="actions-grid">
          <ActionCard
            icon={<Search size={24} />}
            title="Site Auditor"
            description="Analyze your website's SEO"
            link="/auditor"
          />
          <ActionCard
            icon={<TrendingUp size={24} />}
            title="Keyword Analyzer"
            description="Find keyword opportunities"
            link="/keywords"
          />
          <ActionCard
            icon={<LinkIcon size={24} />}
            title="Backlink Checker"
            description="Check your backlink profile"
            link="/backlinks"
          />
          <ActionCard
            icon={<BarChart3 size={24} />}
            title="Competitor Analysis"
            description="Compare with competitors"
            link="/competitor"
          />
        </div>
      </div>

      {/* Recent Projects */}
      <div className="recent-projects">
        <h3>📋 Recent Projects</h3>
        {loading ? (
          <div className="loading-state"><Loader className="spin" /> Loading your data...</div>
        ) : projects.length > 0 ? (
          <div className="projects-table-wrapper">
            <table className="projects-table">
              <thead>
                <tr>
                  <th>URL</th>
                  <th>Type</th>
                  <th>SEO Score</th>
                  <th>Last Analyzed</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {projects.map(project => (
                  <tr key={project.id}>
                    <td className="url-cell">{project.url}</td>
                    <td>{project.type}</td>
                    <td>
                      <span className={`score-badge ${getScoreClass(project.seo_score)}`}>
                        {project.seo_score}
                      </span>
                    </td>
                    <td>{project.created_at ? new Date(project.created_at).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <button className="view-btn">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-message">
            <p>No projects yet. Start by analyzing your first website!</p>
          </div>
        )}
      </div>
    </div>
  )
}

function QuickStat({ icon, label, value }) {
  return (
    <div className="quick-stat">
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  )
}

function ActionCard({ icon, title, description, link }) {
  return (
    <Link to={link} className="action-card">
      <div className="action-icon">{icon}</div>
      <div className="action-content">
        <h4>{title}</h4>
        <p>{description}</p>
      </div>
      <ArrowRight size={18} className="action-arrow" />
    </Link>
  )
}

function getScoreClass(score) {
  if (score >= 80) return 'excellent'
  if (score >= 60) return 'good'
  if (score >= 40) return 'fair'
  return 'poor'
}
