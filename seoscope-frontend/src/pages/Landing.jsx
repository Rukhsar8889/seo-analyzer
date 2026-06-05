import { Link } from 'react-router-dom'
import { ArrowRight, TrendingUp, Link2, Zap, Shield } from 'lucide-react'
import './Landing.css'

export default function Landing({ isLoggedIn }) {
  return (
    <div className="landing">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Analyze Your Website's SEO in <span>Seconds</span>
          </h1>
          <p className="hero-subtitle">
            Get free SEO insights, keyword analysis, backlink data, and competitor intelligence.
            No credit card required.
          </p>
          <div className="hero-buttons">
            {isLoggedIn ? (
              <>
                <Link to="/dashboard" className="btn btn-primary">
                  Go to Dashboard <ArrowRight size={18} />
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary">
                  Get Started Free <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="btn btn-secondary">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2>Powerful SEO Features</h2>
        <div className="features-grid">
          <FeatureCard
            icon={<Shield size={32} />}
            title="Site Auditor"
            description="Analyze title, meta description, headings, images, page speed, and SSL security"
          />
          <FeatureCard
            icon={<TrendingUp size={32} />}
            title="Keyword Analyzer"
            description="Get search volume, keyword difficulty, related keywords, and CPC estimates"
          />
          <FeatureCard
            icon={<Link2 size={32} />}
            title="Backlink Checker"
            description="Discover backlinks, referring domains, and domain authority scores"
          />
          <FeatureCard
            icon={<Zap size={32} />}
            title="Competitor Analysis"
            description="Compare your site against competitors side-by-side with full metrics"
          />
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <h2>How It Works</h2>
        <div className="steps">
          <Step number={1} title="Enter Your Website" description="Paste any URL to get started" />
          <Step number={2} title="Get SEO Insights" description="Instant analysis with recommendations" />
          <Step number={3} title="Track Progress" description="Save projects and monitor over time" />
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <h2>Ready to Improve Your SEO?</h2>
        <p>Join thousands of marketers and developers using SEOScope.</p>
        {!isLoggedIn && (
          <Link to="/register" className="btn btn-primary btn-large">
            Start Free Analysis <ArrowRight size={20} />
          </Link>
        )}
      </section>
    </div>
  )
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

function Step({ number, title, description }) {
  return (
    <div className="step">
      <div className="step-number">{number}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}
