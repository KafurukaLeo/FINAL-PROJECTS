import { type NextRequest, NextResponse } from "next/server"

const mockUsers: Record<string, any> = {
  "1": { id: "1", email: "admin@iul.edu", name: "Admin User", role: "admin", universityId: 1, permissions: ["manage_users", "manage_books"] },
  "2": { id: "2", email: "staff@iul.edu", name: "Staff User", role: "staff", universityId: 1, permissions: ["manage_books"] },
  "3": { id: "3", email: "student@iul.edu", name: "Student User", role: "student", universityId: 1, permissions: [] },
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization")
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const userId = token.split(":")[0] || "1"
    
    const mockUser = mockUsers[userId] || mockUsers["1"]
    
    return NextResponse.json({
      id: mockUser.id,
      email: mockUser.email,
      name: mockUser.name,
      role: mockUser.role,
      universityId: mockUser.universityId,
      permissions: mockUser.permissions || [],
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Failed to fetch profile"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}