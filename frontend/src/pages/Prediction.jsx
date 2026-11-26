import { useState } from 'react'
import CustomerForm from '../components/CustomerForm'
import PredictionResult from '../components/PredictionResult'
import { predictCustomer } from '../services/api'

function Prediction() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handlePrediction(customerData) {
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const prediction = await predictCustomer(customerData)
      setResult(prediction)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="prediction-section">
      <div className="section-heading">
        <span className="section-tag">CUSTOMER ANALYSIS</span>
        <h2>Subscription Prediction</h2>
        <p>Enter customer information to generate an ANN prediction.</p>
      </div>

      <div className="prediction-layout">
        <CustomerForm
          onSubmit={handlePrediction}
          loading={loading}
        />

        <div className="result-container">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <PredictionResult result={result} />
        </div>
      </div>
    </section>
  )
}

export default Prediction