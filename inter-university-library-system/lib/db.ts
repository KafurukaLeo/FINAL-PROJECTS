export interface User {
  id: string
  email: string
  password: string
  name: string
  role: "admin" | "student" | "staff"
  universityId: string | null
  isActive: boolean
  createdAt: string
  permissions: string[]
}

export interface University {
  id: string
  name: string
  registrationCode: string
  logo: string
  primaryColor: string
  location?: string
  createdAt: string
}

export interface Book {
  id: string
  title: string
  author: string
  isbn: string
  summary: string
  coverImage: string
  universityId: string
  uploadedBy: string
  pdfUrl: string
  category?: string
  createdAt: string
}

export interface Review {
  id: string
  bookId: string
  userId: string
  userName: string
  rating: number
  comment: string
  createdAt: string
}

export interface Notice {
  id: string
  title: string
  content: string
  universityId: string
  postedBy: string
  postedByName: string
  createdAt: string
}

export interface Download {
  id: string
  bookId: string
  userId: string
  downloadedAt: string
}

// Add Permission and Role interfaces for dynamic role and permission management
export interface Permission {
  id: string
  name: string
  description: string
  category: "books" | "users" | "universities" | "notices" | "reports"
}

export interface Role {
  id: string
  name: string
  description: string
  permissions: string[]
  isSystem: boolean
  createdAt: string
}



