
import { useState } from 'react'

function CustomerForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    age: '',
    job: '',
    marital: '',
    education: '',
    balance: '',
    housing: '',
    loan: '',
    month: '',
    campaign: '',
    poutcome: '',
  })

  function handleChange(event) {
    const { name, value } = event.target

    const numericFields = ['age', 'balance', 'campaign']

    setFormData((previousData) => ({
      ...previousData,
      [name]: numericFields.includes(name)
        ? value === '' ? '' : Number(value)
        : value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit(formData)
  }

  return (
    <form className="customer-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <h2>Customer Information</h2>
        <p>Enter customer details to generate a subscription prediction.</p>
      </div>

      <div className="form-grid">

        <div className="form-group">
          <label>Age</label>
          <input
            type="number"
            name="age"
            min="18"
            max="100"
            value={formData.age}
            onChange={handleChange}
            placeholder="Enter age"
            required
          />
        </div>

        <div className="form-group">
          <label>Job</label>
          <select name="job" value={formData.job} onChange={handleChange} required>
            <option value="" disabled>Select job</option>
            {['admin.', 'blue-collar', 'entrepreneur', 'housemaid', 'management', 'retired', 'self-employed', 'services', 'student', 'technician', 'unemployed', 'unknown'].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Marital Status</label>
          <select name="marital" value={formData.marital} onChange={handleChange} required>
            <option value="" disabled>Select marital status</option>
            {['married', 'single', 'divorced'].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Education</label>
          <select name="education" value={formData.education} onChange={handleChange} required>
            <option value="" disabled>Select education</option>
            {['primary', 'secondary', 'tertiary', 'unknown'].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Bank Balance</label>
          <input
            type="number"
            name="balance"
            value={formData.balance}
            onChange={handleChange}
            placeholder="Enter bank balance"
            required
          />
        </div>

        <div className="form-group">
          <label>Housing Loan</label>
          <select name="housing" value={formData.housing} onChange={handleChange} required>
            <option value="" disabled>Select option</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>

        <div className="form-group">
          <label>Personal Loan</label>
          <select name="loan" value={formData.loan} onChange={handleChange} required>
            <option value="" disabled>Select option</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>

        <div className="form-group">
          <label>Last Contact Month</label>
          <select name="month" value={formData.month} onChange={handleChange} required>
            <option value="" disabled>Select month</option>
            {['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].map((item) => (
              <option key={item} value={item}>{item.toUpperCase()}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Campaign Contacts</label>
          <input
            type="number"
            name="campaign"
            min="1"
            value={formData.campaign}
            onChange={handleChange}
            placeholder="Enter contacts"
            required
          />
        </div>

        <div className="form-group">
          <label>Previous Campaign Result</label>
          <select name="poutcome" value={formData.poutcome} onChange={handleChange} required>
            <option value="" disabled>Select previous result</option>
            {['unknown', 'failure', 'other', 'success'].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

      </div>

      <button type="submit" className="predict-button" disabled={loading}>
        {loading ? 'Predicting...' : 'Predict Subscription →'}
      </button>
    </form>
  )
}

export default CustomerForm
