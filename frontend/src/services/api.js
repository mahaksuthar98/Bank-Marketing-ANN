const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:44683'

const TOKEN_KEY = 'bankpredict_access_token'

// Authentication token management
export function saveAccessToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearAccessToken() {
  sessionStorage.removeItem(TOKEN_KEY)
}

export function getAccessToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

// Common authenticated API request
async function authorizedFetch(url, options = {}) {
  const token = getAccessToken()

  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
}

// Common response handling
async function handleResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : fallbackMessage
    )
  }

  return data
}

// Register new user
export async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  })

  return handleResponse(response, 'Registration failed.')
}


// Request password reset email
export async function requestPasswordReset(email) {
  const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  })

  return handleResponse(response, 'Unable to request password reset.')
}

// Reset password using email token
export async function resetPassword(token, newPassword) {
  const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      token,
      new_password: newPassword,
    }),
  })

  return handleResponse(response, 'Unable to reset password.')
}


// Login user
export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  return handleResponse(response, 'Login failed.')
}

export async function verifyLoginOTP(email, otp) {
  const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp }),
  })

  const data = await handleResponse(response, 'OTP verification failed.')
  saveAccessToken(data.access_token)
  return data
}


export async function resendLoginOTP(email) {
  const response = await fetch(`${API_BASE_URL}/auth/resend-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })

  return handleResponse(response, 'Unable to resend OTP.')
}


// Get logged-in user
export async function getCurrentUser() {
  const response = await authorizedFetch(`${API_BASE_URL}/auth/me`)

  return handleResponse(response, 'Unable to verify user.')
}

// Logout user
export function logoutUser() {
  clearAccessToken()
}

// Check backend connection
export async function checkHealth() {
  const response = await fetch(`${API_BASE_URL}/health`)

  return handleResponse(response, 'Backend connection failed.')
}

// Send customer data for prediction
export async function predictCustomer(customerData) {
  const response = await authorizedFetch(`${API_BASE_URL}/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(customerData),
  })

  return handleResponse(response, 'Prediction failed.')
}

// Fetch dashboard analytics
export async function getAnalytics() {
  const response = await authorizedFetch(`${API_BASE_URL}/analytics`)

  return handleResponse(response, 'Unable to load dashboard analytics.')
}

// Fetch all prediction records
export async function getRecords() {
  const response = await authorizedFetch(`${API_BASE_URL}/records`)

  return handleResponse(response, 'Unable to load prediction records.')
}

// Update existing prediction record
export async function updateRecord(recordId, customerData) {
  const response = await authorizedFetch(
    `${API_BASE_URL}/records/${recordId}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(customerData),
    }
  )

  return handleResponse(response, 'Unable to update prediction record.')
}

// Delete selected prediction record
export async function deleteRecord(recordId) {
  const response = await authorizedFetch(
    `${API_BASE_URL}/records/${recordId}`,
    {
      method: 'DELETE',
    }
  )

  return handleResponse(response, 'Unable to delete prediction record.')
}

// Fetch deleted records from Trash
export async function getTrashRecords() {
  const response = await authorizedFetch(`${API_BASE_URL}/trash`)

  return handleResponse(response, 'Unable to load trash records.')
}

// Restore record from Trash
export async function restoreRecord(recordId) {
  const response = await authorizedFetch(
    `${API_BASE_URL}/trash/${recordId}/restore`,
    {
      method: 'POST',
    }
  )

  return handleResponse(response, 'Unable to restore record.')
}

// Permanently delete record from Trash
export async function permanentlyDeleteRecord(recordId) {
  const response = await authorizedFetch(
    `${API_BASE_URL}/trash/${recordId}`,
    {
      method: 'DELETE',
    }
  )

  return handleResponse(response, 'Unable to permanently delete record.')
}
