
function PredictionResult({ result }) {
  if (!result) {
    return (
      <div className="result-card result-empty">
        <div className="result-top">
          <span className="result-label">MODEL OUTPUT</span>
          <span className="result-indicator">READY</span>
        </div>

        <div className="empty-visual">
          <div className="empty-icon">↗</div>
          <h2>Prediction Overview</h2>
          <p>
            Submit customer information to view subscription probability
            and model results.
          </p>
        </div>
      </div>
    )
  }

  const isPositive = result.prediction === 'Yes'
  const probability = Number(result.subscription_probability) || 0

  return (
    <div className="result-card">
      <div className="result-top">
        <div>
          <span className="result-label">ANN MODEL ANALYSIS</span>
          <h2>Prediction Overview</h2>
        </div>

        <span className="result-indicator">COMPLETED</span>
      </div>

      <div className={`result-status ${isPositive ? 'positive' : 'negative'}`}>
        <span className="status-symbol">
          {isPositive ? '✓' : '×'}
        </span>

        <div>
          <span className="status-caption">PREDICTED OUTCOME</span>
          <h3>
            {isPositive ? 'Likely to Subscribe' : 'Unlikely to Subscribe'}
          </h3>
        </div>
      </div>

      <div className="probability-card">
        <div
          className="probability-chart"
          style={{
            background: `conic-gradient(#536de5 ${probability}%, #e9edf6 ${probability}% 100%)`,
          }}
        >
          <div className="chart-inner">
            <strong>{probability.toFixed(1)}%</strong>
            <span>Probability</span>
          </div>
        </div>

        <div className="probability-description">
          <h3>Subscription Probability</h3>
          <p>
            Estimated likelihood that this customer will subscribe to a
            term deposit.
          </p>
          <div className="chart-legend">
            <span className="legend-dot"></span>
            Subscription likelihood
          </div>
        </div>
      </div>

      <div className="result-metrics">
        <div className="metric-box">
          <span>Model Confidence</span>
          <strong>{result.confidence}%</strong>
        </div>

        <div className="metric-box">
          <span>Classification</span>
          <strong>{result.prediction}</strong>
        </div>
      </div>
    </div>
  )
}

export default PredictionResult
