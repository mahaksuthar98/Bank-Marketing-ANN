
import { useEffect, useState } from 'react'
import {
  getTrashRecords,
  restoreRecord,
  permanentlyDeleteRecord,
} from '../services/api'

function Trash() {
  const [records, setRecords] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [actionLoading, setActionLoading] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const recordsPerPage = 7

  async function loadTrash() {
    try {
      setError('')
      const data = await getTrashRecords()
      setRecords(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTrash()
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
    })
  }

  async function handleRestore(recordId) {
    setActionLoading(recordId)
    setError('')
    setSuccess('')

    try {
      await restoreRecord(recordId)
      await loadTrash()
      setSuccess('Customer record restored successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setActionLoading('')
    }
  }

  async function handlePermanentDelete(recordId) {
    const confirmed = window.confirm(
      'Permanently delete this record? This action cannot be undone.'
    )

    if (!confirmed) return

    setActionLoading(recordId)
    setError('')
    setSuccess('')

    try {
      await permanentlyDeleteRecord(recordId)
      await loadTrash()
      setSuccess('Customer record permanently deleted.')
    } catch (err) {
      setError(err.message)
    } finally {
      setActionLoading('')
    }
  }

  return (
    <div className="trash-page">
      <div className="trash-heading">
        <div>
          <span className="trash-tag">RECORD MANAGEMENT</span>
          <h1>Trash</h1>
          <p>Restore deleted customer records or permanently remove them.</p>
        </div>

        <div className="trash-count">
          <span>{records.length}</span>
          <small>Deleted Records</small>
        </div>
      </div>

      {success && (
        <div className="trash-success">
          ✓ {success}
          <button onClick={() => setSuccess('')} aria-label="Close message">
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="trash-error">
          {error}
          <button onClick={loadTrash}>Retry</button>
        </div>
      )}

      <div className="trash-card">
        <div className="trash-toolbar">
          <div>
            <h3>Deleted Predictions</h3>
            <p>Records moved from your prediction history</p>
          </div>

          <input
            type="search"
            className="trash-search"
            placeholder="Search by job, age, education or result..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="trash-message">Loading trash records...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="trash-empty">
            <div className="trash-empty-icon">♻</div>
            <h3>{records.length === 0 ? 'Trash is Empty' : 'No Matching Records'}</h3>
            <p>
              {records.length === 0
                ? 'Deleted customer records will appear here.'
                : 'Try searching with another keyword.'}
            </p>
          </div>
        ) : (
          <>
            <div className="trash-table-wrapper">
              <table className="trash-table">
                <thead>
                  <tr>
                    <th>Customer ID</th>
                    <th>Age</th>
                    <th>Job</th>
                    <th>Result</th>
                    <th>Probability</th>
                    <th>Deleted Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {currentRecords.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <strong>{record.id?.slice(0, 8) || 'N/A'}</strong>
                      </td>
                      <td>{record.customer?.age ?? 'N/A'}</td>
                      <td>{record.customer?.job || 'N/A'}</td>
                      <td>
                        <span
                          className={`trash-result ${
                            record.prediction === 'Yes'
                              ? 'result-yes'
                              : 'result-no'
                          }`}
                        >
                          {record.prediction || 'N/A'}
                        </span>
                      </td>
                      <td>{record.subscription_probability ?? 'N/A'}%</td>
                      <td>{formatDate(record.deleted_at)}</td>
                      <td>
                        <div className="trash-actions">
                          <button
                            className="trash-restore-btn"
                            onClick={() => handleRestore(record.id)}
                            disabled={Boolean(actionLoading)}
                          >
                            {actionLoading === record.id
                              ? 'Please wait...'
                              : 'Restore'}
                          </button>

                          <button
                            className="trash-delete-btn"
                            onClick={() => handlePermanentDelete(record.id)}
                            disabled={Boolean(actionLoading)}
                          >
                            Delete Forever
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="trash-pagination">
              <span>
                Showing {startIndex + 1}–
                {Math.min(startIndex + recordsPerPage, filteredRecords.length)}
                {' '}of {filteredRecords.length} records
              </span>

              <div>
                <button
                  onClick={() => setCurrentPage((page) => page - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                  (page) => (
                    <button
                      key={page}
                      className={currentPage === page ? 'active' : ''}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  onClick={() => setCurrentPage((page) => page + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Trash
