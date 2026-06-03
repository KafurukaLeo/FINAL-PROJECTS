import { type NextRequest, NextResponse } from "next/server"
import { loginUser } from "@/lib/backend-api"

const mockUsers = [
  { id: "1", email: "admin@iul.edu", password: "admin123", name: "Admin User", role: "admin" as const, universityId: 1, permissions: ["manage_users", "manage_books"] },
  { id: "2", email: "staff@iul.edu", password: "staff123", name: "Staff User", role: "staff" as const, universityId: 1, permissions: ["manage_books"] },
  { id: "3", email: "student@iul.edu", password: "student123", name: "Student User", role: "student" as const, universityId: 1, permissions: [] },
  { id: "4", email: "kafurukaleo66@gmail.com", password: "leo@ABC2025!!", name: "Kafuruka Leo", role: "admin" as const, universityId: 1, permissions: ["manage_users", "manage_books", "view_analytics"] },
  { id: "5", email: "jado@gmail.com", password: "Password123!", name: "Jado", role: "staff" as const, universityId: 1, permissions: ["manage_books", "manage_notices"] },
]

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 })
    }

    const mockUser = mockUsers.find(u => u.email === email && u.password === password)
    if (mockUser) {
      const token = `${mockUser.id}:${mockUser.email}:${Date.now()}`
      return NextResponse.json({
        token,
        user: {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
          role: mockUser.role,
          universityId: mockUser.universityId,
          universityid: mockUser.universityId,
          permissions: mockUser.permissions,
        },
        university: null,
      })
    }

    try {
      const response = await loginUser(email, password)
      return NextResponse.json(response)
    } catch {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Login failed"
    return NextResponse.json({ error: errorMessage }, { status: 401 })
  }
}
