
import { useEffect, useState } from 'react'
import {
  getRecords,
  updateRecord,
  deleteRecord,
} from '../services/api'

const initialFormData = {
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
}

const jobOptions = [
  'admin.', 'blue-collar', 'entrepreneur', 'housemaid',
  'management', 'retired', 'self-employed', 'services',
  'student', 'technician', 'unemployed', 'unknown',
]

const maritalOptions = ['married', 'single', 'divorced']
const educationOptions = ['primary', 'secondary', 'tertiary', 'unknown']
const monthOptions = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec',
]
const outcomeOptions = ['unknown', 'failure', 'other', 'success']

function Records() {
  const [records, setRecords] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const recordsPerPage = 7
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')

  const [selectedRecord, setSelectedRecord] = useState(null)
  const [modalMode, setModalMode] = useState('')
  const [formData, setFormData] = useState(initialFormData)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function loadRecords() {
    try {
      setError('')
      const data = await getRecords()
      setRecords(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRecords()
  }, [])

  const filteredRecords = records.filter((record) => {
    const customer = record.customer || {}
    const searchText = search.toLowerCase()

    return (
      String(customer.job || '').toLowerCase().includes(searchText) ||
      String(customer.age || '').includes(searchText) ||
      String(record.prediction || '').toLowerCase().includes(searchText) ||
      String(customer.education || '').toLowerCase().includes(searchText) ||
      String(customer.marital || '').toLowerCase().includes(searchText)
    )
  })

  const totalPages = Math.max(
  1,
  Math.ceil(filteredRecords.length / recordsPerPage)
)

const startIndex = (currentPage - 1) * recordsPerPage

const currentRecords = filteredRecords.slice(
  startIndex,
  startIndex + recordsPerPage
)

useEffect(() => {
  setCurrentPage(1)
}, [search])

useEffect(() => {
  if (currentPage > totalPages) {
    setCurrentPage(totalPages)
  }
}, [currentPage, totalPages])
  
  function formatDate(date) {
    if (!date) return 'N/A'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return 'N/A'

    return parsedDate.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  function openView(record) {
    setSelectedRecord(record)
    setModalMode('view')
    setActionError('')
    setSuccess('')
  }

  function openEdit(record) {
    setSelectedRecord(record)

    setFormData({
      ...initialFormData,
      ...record.customer,
    })

    setModalMode('edit')
    setActionError('')
    setSuccess('')
  }

  function openDelete(record) {
    setSelectedRecord(record)
    setModalMode('delete')
    setActionError('')
    setSuccess('')
  }

  function closeModal() {
    if (saving || deleting) return

    setSelectedRecord(null)
    setModalMode('')
    setActionError('')
  }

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

  async function handleUpdate(event) {
    event.preventDefault()

    if (!selectedRecord) return

    setSaving(true)
    setActionError('')

    try {
      await updateRecord(selectedRecord.id, formData)

      await loadRecords()

      setModalMode('')
      setSelectedRecord(null)
      setSuccess('Customer record updated successfully.')
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!selectedRecord) return

    setDeleting(true)
    setActionError('')

    try {
      await deleteRecord(selectedRecord.id)

      await loadRecords()

      setModalMode('')
      setSelectedRecord(null)
      setSuccess('Customer record deleted successfully.')
    } catch (err) {
      setActionError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  function renderSelect(name, label, options) {
    return (
      <div className="records-form-group">
        <label htmlFor={`edit-${name}`}>{label}</label>

        <select
          id={`edit-${name}`}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          required
        >
          <option value="" disabled>Select {label.toLowerCase()}</option>

          {options.map((option) => (
            <option key={option} value={option}>
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </option>
          ))}
        </select>
      </div>
    )
  }

  function renderInput(name, label, type = 'number', min, max) {
    return (
      <div className="records-form-group">
        <label htmlFor={`edit-${name}`}>{label}</label>

        <input
          id={`edit-${name}`}
          type={type}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          min={min}
          max={max}
          placeholder={`Enter ${label.toLowerCase()}`}
          required
        />
      </div>
    )
  }

  return (
    <div className="records-page">

      {/* PAGE HEADING */}
      <div className="records-heading">
        <div>
          <span className="section-tag">CUSTOMER HISTORY</span>
          <h1>Prediction Records</h1>
          <p>Manage, review and track your customer prediction history.</p>
        </div>

        
      </div>

      
      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="records-success">
          <span>✓</span> {success}
          <button onClick={() => setSuccess('')} aria-label="Close message">
            ×
          </button>
        </div>
      )}

      {/* RECORDS TABLE */}
      <div className="records-card">

        <div className="records-toolbar">
          <div>
            <h3>All Predictions</h3>
            <p>Complete history of customer predictions</p>
          </div>

          <input
            type="search"
            className="records-search"
            placeholder="Search by job, age, education or result..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading && (
          <div className="records-message">
            Loading prediction records...
          </div>
        )}

        {error && (
          <div className="records-message records-error">
            {error}
            <button className="records-btn records-btn-blue" onClick={loadRecords}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          filteredRecords.length === 0 ? (
            <div className="records-message">
              {records.length === 0
                ? 'No prediction records available yet.'
                : 'No matching records found.'}
            </div>
          ) : (
            <div className="records-table-wrapper">
              <table className="records-table">
                <thead>
                  <tr>
                    <th>Customer ID</th>
                    <th>Age</th>
                    <th>Job</th>
                    <th>Result</th>
                    <th>Probability</th>
                    <th>Confidence</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {currentRecords.map((record) => (
                    <tr key={record.id}>
                      <td className="records-customer">
                        <strong>{record.id?.slice(0, 8) || 'N/A'}</strong>
                      </td>

                      <td>{record.customer?.age ?? 'N/A'}</td>

                      <td className="records-job">
                        {record.customer?.job || 'N/A'}
                      </td>

                      <td>
                        <span
                          className={`records-result ${
                            record.prediction === 'Yes'
                              ? 'result-yes'
                              : 'result-no'
                          }`}
                        >
                          {record.prediction}
                        </span>
                      </td>

                      <td>{record.subscription_probability}%</td>
                      <td>{record.confidence}%</td>
                      <td>{formatDate(record.created_at)}</td>

                      <td>
                        <div className="records-actions">
                          <button
                            className="records-btn records-btn-blue"
                            onClick={() => openView(record)}
                            title="View details"
                          >
                            View
                          </button>

                          <button
                            className="records-btn records-btn-green"
                            onClick={() => openEdit(record)}
                            title="Edit record"
                          >
                            Edit
                          </button>

                          <button
                            className="records-btn records-btn-red"
                            onClick={() => openDelete(record)}
                            title="Delete record"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

                {!loading && !error && filteredRecords.length > 0 && (
          <div className="records-pagination">
            <span className="pagination-info">
              Showing {startIndex + 1}–{Math.min(
                startIndex + recordsPerPage,
                filteredRecords.length
              )} of {filteredRecords.length} records
            </span>

            <div className="pagination-controls">
  <button
    className="pagination-btn"
    onClick={() => setCurrentPage((page) => page - 1)}
    disabled={currentPage === 1}
  >
    Previous
  </button>

  {Array.from(
    { length: totalPages },
    (_, index) => index + 1
  ).map((page) => (
    <button
      key={page}
      className={`pagination-number ${
        currentPage === page ? 'active' : ''
      }`}
      onClick={() => setCurrentPage(page)}
    >
      {page}
    </button>
  ))}

  <button
    className="pagination-btn pagination-next"
    onClick={() => setCurrentPage((page) => page + 1)}
    disabled={currentPage === totalPages}
  >
    Next
  </button>
</div>
          </div>
        )}

      </div>

      {/* VIEW MODAL */}
      {modalMode === 'view' && selectedRecord && (
        <div className="records-modal-overlay" onClick={closeModal}>
          <div
            className="records-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="records-modal-header">
              <div>
                <span className="section-tag">CUSTOMER DETAILS</span>
                <h2>Prediction Overview</h2>
              </div>

              <button className="records-modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <div className="records-detail-result">
              <div>
                <span>Prediction Result</span>
                <strong>{selectedRecord.prediction}</strong>
              </div>
              <div>
                <span>Subscription Probability</span>
                <strong>{selectedRecord.subscription_probability}%</strong>
              </div>
              <div>
                <span>Confidence</span>
                <strong>{selectedRecord.confidence}%</strong>
              </div>
            </div>

            <div className="records-detail-grid">
              {Object.entries(selectedRecord.customer || {}).map(
                ([key, value]) => (
                  <div className="records-detail-item" key={key}>
                    <span>{key.replace('_', ' ')}</span>
                    <strong>{String(value)}</strong>
                  </div>
                )
              )}
            </div>

            <div className="records-modal-footer">
              <button
                className="records-btn records-btn-green"
                onClick={() => openEdit(selectedRecord)}
              >
                Edit Record
              </button>

              <button
                className="records-btn records-btn-outline"
                onClick={closeModal}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {modalMode === 'edit' && selectedRecord && (
        <div className="records-modal-overlay" onClick={closeModal}>
          <div
            className="records-modal records-edit-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="records-modal-header">
              <div>
                <span className="section-tag">UPDATE CUSTOMER</span>
                <h2>Edit Prediction Record</h2>
                <p>Update customer details to generate a fresh ANN prediction.</p>
              </div>

              <button className="records-modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="records-edit-grid">

                {renderInput('age', 'Age', 'number', 18, 100)}

                {renderSelect('job', 'Job', jobOptions)}

                {renderSelect('marital', 'Marital Status', maritalOptions)}

                {renderSelect('education', 'Education', educationOptions)}

                {renderInput('balance', 'Bank Balance')}

                {renderSelect('housing', 'Housing Loan', ['yes', 'no'])}

                {renderSelect('loan', 'Personal Loan', ['yes', 'no'])}

                {renderSelect('month', 'Last Contact Month', monthOptions)}

                {renderInput('campaign', 'Campaign Contacts', 'number', 1)}

                {renderSelect('poutcome', 'Previous Campaign Result', outcomeOptions)}

              </div>

              {actionError && (
                <div className="records-modal-error">{actionError}</div>
              )}

              <div className="records-modal-footer">
                <button
                  type="button"
                  className="records-btn records-btn-outline"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="records-btn records-btn-blue records-save-btn"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {modalMode === 'delete' && selectedRecord && (
        <div className="records-modal-overlay" onClick={closeModal}>
          <div
            className="records-modal records-delete-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="records-delete-icon">!</div>

            <h2>Delete Prediction Record?</h2>

            <p>
              Are you sure you want to delete this customer record?
              This action cannot be undone.
            </p>

            <div className="records-delete-info">
              <strong>{selectedRecord.customer?.job || 'Unknown Customer'}</strong>
              <span>Age: {selectedRecord.customer?.age ?? 'N/A'}</span>
            </div>

            {actionError && (
              <div className="records-modal-error">{actionError}</div>
            )}

            <div className="records-modal-footer">
              <button
                className="records-btn records-btn-outline"
                onClick={closeModal}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="records-btn records-btn-red"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Records
