
const API_BASE_URL = 'http://127.0.0.1:44683'

// Check backend connection
export async function checkHealth() {
  const response = await fetch(`${API_BASE_URL}/health`)

  if (!response.ok) {
    throw new Error('Backend connection failed')
  }

  return await response.json()
}

// Send customer data for prediction
export async function predictCustomer(customerData) {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(customerData),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Prediction failed. Please check customer details.'
    )
  }

  return data
}

// Fetch dashboard analytics
export async function getAnalytics() {
  const response = await fetch(`${API_BASE_URL}/analytics`)

  if (!response.ok) {
    throw new Error('Unable to load dashboard analytics')
  }

  return await response.json()
}

// Fetch all prediction records
export async function getRecords() {
  const response = await fetch(`${API_BASE_URL}/records`)

  if (!response.ok) {
    throw new Error('Unable to load prediction records')
  }

  return await response.json()
}

// Update existing prediction record
export async function updateRecord(recordId, customerData) {
  const response = await fetch(
    `${API_BASE_URL}/records/${recordId}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(customerData),
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Unable to update prediction record'
    )
  }

  return data
}

// Delete selected prediction record
export async function deleteRecord(recordId) {
  const response = await fetch(
    `${API_BASE_URL}/records/${recordId}`,
    {
      method: 'DELETE',
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Unable to delete prediction record'
    )
  }

  return data
}


// Fetch deleted records from Trash
export async function getTrashRecords() {
  const response = await fetch(`${API_BASE_URL}/trash`)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Unable to load trash records'
    )
  }

  return data
}

// Restore record from Trash
export async function restoreRecord(recordId) {
  const response = await fetch(
    `${API_BASE_URL}/trash/${recordId}/restore`,
    {
      method: 'POST',
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Unable to restore record'
    )
  }

  return data
}

// Permanently delete record from Trash
export async function permanentlyDeleteRecord(recordId) {
  const response = await fetch(
    `${API_BASE_URL}/trash/${recordId}`,
    {
      method: 'DELETE',
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Unable to permanently delete record'
    )
  }

  return data
}
