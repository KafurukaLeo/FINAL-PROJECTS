import { type NextRequest, NextResponse } from "next/server"
import { loginUser } from "@/lib/backend-api"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 })
    }

    // Call backend API
    const response = await loginUser(email, password)

    return NextResponse.json({
      user: {
        id: response.user.id,
        email: response.user.email,
        name: response.user.name,
        role: response.user.role,
        universityId: response.user.universityid,
        permissions: response.user.permissions || [],
      },
      university: null,
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Login failed"
    return NextResponse.json({ error: errorMessage }, { status: 401 })
  }
}
