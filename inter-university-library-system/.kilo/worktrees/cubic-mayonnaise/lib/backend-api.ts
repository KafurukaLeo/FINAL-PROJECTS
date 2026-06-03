// Backend API client for communicating with the MySQL-based backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

interface FetchOptions extends RequestInit {
  token?: string
}

export async function fetchFromBackend(endpoint: string, options: FetchOptions = {}) {
  const { token, ...fetchOptions } = options
  const url = `${API_BASE_URL}${endpoint}`

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...fetchOptions.headers,
  }

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Backend error: ${response.status} - ${error}`)
  }

  const contentType = response.headers.get("content-type")
  if (contentType?.includes("application/json")) {
    return await response.json()
  }

  return await response.text()
}

// Auth endpoints
export async function loginUser(email: string, password: string) {
  return fetchFromBackend("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
}

export async function registerUser(data: {
  name: string
  email: string
  password: string
  universityId: number
  role?: string
}) {
  return fetchFromBackend("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function getUserProfile(token: string) {
  return fetchFromBackend("/auth/profile", { token })
}

// Universities endpoints
export async function getUniversities() {
  return fetchFromBackend("/universities")
}

export async function getUniversityById(id: number) {
  return fetchFromBackend(`/universities/${id}`)
}

export async function createUniversity(data: any, token: string) {
  return fetchFromBackend("/universities", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  })
}

export async function updateUniversity(id: number, data: any, token: string) {
  return fetchFromBackend(`/universities/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
    token,
  })
}

// Books endpoints
export async function getBooks() {
  return fetchFromBackend("/books")
}

export async function getBookById(id: number) {
  return fetchFromBackend(`/books/${id}`)
}

export async function createBook(data: any, token: string) {
  return fetchFromBackend("/books", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  })
}

export async function updateBook(id: number, data: any, token: string) {
  return fetchFromBackend(`/books/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
    token,
  })
}

export async function deleteBook(id: number, token: string) {
  return fetchFromBackend(`/books/${id}`, {
    method: "DELETE",
    token,
  })
}
// Reviews endpoints
export async function getReviews() {
  return fetchFromBackend("/reviews")
}

export async function getReviewById(id: number) {
  return fetchFromBackend(`/reviews/${id}`)
}

export async function createReview(data: any, token: string) {
  return fetchFromBackend("/reviews", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  })
}

export async function updateReview(id: number, data: any, token: string) {
  return fetchFromBackend(`/reviews/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
    token,
  })
}

// Notices endpoints
export async function getNotices() {
  return fetchFromBackend("/notices")
}

export async function getNoticeById(id: number) {
  return fetchFromBackend(`/notices/${id}`)
}

export async function createNotice(data: any, token: string) {
  return fetchFromBackend("/notices", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  })
}

export async function updateNotice(id: number, data: any, token: string) {
  return fetchFromBackend(`/notices/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
    token,
  })
}

// Downloads endpoints
export async function getDownloads() {
  return fetchFromBackend("/downloads")
}

export async function getDownloadById(id: number) {
  return fetchFromBackend(`/downloads/${id}`)
}

export async function recordDownload(data: { bookId: number; userId: number }, token: string) {
  return fetchFromBackend("/downloads", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  })
}

export async function updateDownload(id: number, data: any, token: string) {
  return fetchFromBackend(`/downloads/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
    token,
  })
}

// Roles endpoints
export async function getRoles() {
  return fetchFromBackend("/roles")
}

export async function getRoleById(id: number) {
  return fetchFromBackend(`/roles/${id}`)
}

export async function createRole(data: any, token: string) {
  return fetchFromBackend("/roles", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  })
}

export async function updateRole(id: number, data: any, token: string) {
  return fetchFromBackend(`/roles/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
    token,
  })
}

// Permissions endpoints
export async function getPermissions() {
  return fetchFromBackend("/permissions")
}

export async function getPermissionById(id: number) {
  return fetchFromBackend(`/permissions/${id}`)
}

export async function createPermission(data: any, token: string) {
  return fetchFromBackend("/permissions", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  })
}

export async function updatePermission(id: number, data: any, token: string) {
  return fetchFromBackend(`/permissions/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
    token,
  })
}
