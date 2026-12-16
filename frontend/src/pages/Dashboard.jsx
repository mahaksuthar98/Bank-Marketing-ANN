import { useEffect, useState } from 'react'
import { getAnalytics } from '../services/api'

function Dashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const data = await getAnalytics()
        setAnalytics(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadAnalytics()
  }, [])

  const total = analytics?.total_predictions || 0
  const subscribed = analytics?.subscribed || 0
  const notSubscribed = analytics?.not_subscribed || 0

  const subscriptionRate = Number(analytics?.subscription_rate || 0)

  const nonSubscriptionRate = total > 0
    ? 100 - subscriptionRate
    : 0

  const subscribedPercentage = `${subscriptionRate.toFixed(1)}%`
  const notSubscribedPercentage = `${nonSubscriptionRate.toFixed(1)}%`

  const subscribedWidth = total > 0
    ? (subscribed / total) * 100
    : 0

  const notSubscribedWidth = total > 0
    ? (notSubscribed / total) * 100
    : 0

  const formatNumber = (number) =>
    new Intl.NumberFormat('en-IN').format(number)

  return (
    <div className="analytics-dashboard">

      {/* Dashboard Header */}
      <div className="dashboard-heading">
        <div>
          <span className="section-tag">BANK MARKETING ANALYTICS</span>
          <h1>Dashboard Overview</h1>
          <p>Insights based on your customer predictions.</p>
        </div>

        <div className="dashboard-status">
          <span className="status-dot"></span>
          Live Prediction Analytics
        </div>
      </div>

      {loading && (
        <div className="dashboard-card">
          Loading prediction analytics...
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Metric Cards */}
          <section className="metrics-grid">

            <div className="metric-card">
              <div className="metric-top">
                <span>Total Predictions</span>
                <div className="metric-icon blue">👥</div>
              </div>
              <h2>{formatNumber(total)}</h2>
              <p>Total predictions made</p>
            </div>

            <div className="metric-card">
              <div className="metric-top">
                <span>Subscribed</span>
                <div className="metric-icon green">✓</div>
              </div>
              <h2>{formatNumber(subscribed)}</h2>
              <p>Predicted Yes</p>
            </div>

            <div className="metric-card">
              <div className="metric-top">
                <span>Not Subscribed</span>
                <div className="metric-icon purple">↗</div>
              </div>
              <h2>{formatNumber(notSubscribed)}</h2>
              <p>Predicted No</p>
            </div>

            <div className="metric-card">
              <div className="metric-top">
                <span>Subscription Rate</span>
                <div className="metric-icon orange">%</div>
              </div>
              <h2>{subscribedPercentage}</h2>
              <p>Predicted Yes percentage</p>
            </div>

          </section>

          {/* Charts */}
          <section className="charts-grid">

            {/* Subscription Distribution */}
            <div className="dashboard-card distribution-card">

              <div className="card-heading">
                <div>
                  <h3>Subscription Distribution</h3>
                  <p>Based on your prediction records</p>
                </div>
                <span className="card-label">Predictions</span>
              </div>

              <div className="donut-layout">

                <div
                  className="donut-chart"
                  style={{
                    background: total > 0
                      ? `conic-gradient(
                          #3478f6 0% ${subscriptionRate}%,
                          #e5eaf3 ${subscriptionRate}% 100%
                        )`
                      : '#e5eaf3'
                  }}
                >
                  <div className="donut-inner">
                    <strong>{subscribedPercentage}</strong>
                    <span>Subscribed</span>
                  </div>
                </div>

                <div className="chart-legend">

                  <div className="legend-item">
                    <span className="legend-dot subscribed-dot"></span>

                    <div>
                      <strong>Subscribed</strong>
                      <p>{formatNumber(subscribed)} predictions</p>
                      <small>{subscribedPercentage}</small>
                    </div>
                  </div>

                  <div className="legend-item">
                    <span className="legend-dot not-subscribed-dot"></span>

                    <div>
                      <strong>Not Subscribed</strong>
                      <p>{formatNumber(notSubscribed)} predictions</p>
                      <small>{notSubscribedPercentage}</small>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* Prediction Comparison */}
            <div className="dashboard-card comparison-card">

              <div className="card-heading">
                <div>
                  <h3>Prediction Comparison</h3>
                  <p>Yes vs No prediction results</p>
                </div>
              </div>

              <div className="bar-chart">

                <div className="bar-group">
                  <div className="bar-info">
                    <span>Not Subscribed</span>
                    <strong>{formatNumber(notSubscribed)}</strong>
                  </div>

                  <div className="bar-track">
                    <div
                      className="bar-fill not-subscribed-bar"
                      style={{ width: `${notSubscribedWidth}%` }}
                    ></div>
                  </div>
                </div>

                <div className="bar-group">
                  <div className="bar-info">
                    <span>Subscribed</span>
                    <strong>{formatNumber(subscribed)}</strong>
                  </div>

                  <div className="bar-track">
                    <div
                      className="bar-fill subscribed-bar"
                      style={{ width: `${subscribedWidth}%` }}
                    ></div>
                  </div>
                </div>

              </div>

              <div className="comparison-note">
                <span>Prediction Insight</span>
                <p>
                  {total === 0
                    ? 'Make your first customer prediction to view analytics.'
                    : total === 1
                      ? '1 customer prediction recorded so far.'
                      : subscribed > notSubscribed
                        ? 'More customers are predicted to subscribe.'
                        : subscribed === notSubscribed
                          ? 'Both prediction categories have equal results.'
                          : 'More customers are predicted not to subscribe.'}
                </p>
              </div>

            </div>

          </section>
        </>
      )}

    </div>
  )
}

export default Dashboard
