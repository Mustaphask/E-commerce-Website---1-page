const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'

interface ApiFetchOptions extends RequestInit {
  requireAuth?: boolean
}

export async function apiFetch<T = any>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { requireAuth = false, headers = {}, ...fetchOptions } = options

  // Get token from localStorage if available
  let token: string | null = null
  if (typeof window !== 'undefined') {
    token = localStorage.getItem('auth_token')
  }

  // Build headers
  const requestHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    ...headers,
  }

  // Add Authorization header if token exists or auth is required
  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`
  } else if (requireAuth && !token) {
    throw new Error('Authentication required')
  }

  // Build full URL
  const url = path.startsWith('http') ? path : `${API_URL}${path}`

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers: requestHeaders,
    })

    // Handle non-JSON responses
    const contentType = response.headers.get('content-type')
    if (!contentType?.includes('application/json')) {
      const text = await response.text()
      if (!response.ok) {
        throw new Error(`Server error: ${response.status} ${text.substring(0, 100)}`)
      }
      return text as any
    }

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.error || `Request failed with status ${response.status}`)
    }

    return data
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error('Network error: Failed to fetch')
  }
}
