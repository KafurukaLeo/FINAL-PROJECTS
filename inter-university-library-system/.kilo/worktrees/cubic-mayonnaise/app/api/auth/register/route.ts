import { type NextRequest, NextResponse } from "next/server"
import { registerUser } from "@/lib/backend-api"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, universityId, role } = await request.json()

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Email, password, and name are required" }, { status: 400 })
    }

    // Call backend API
    const response = await registerUser({
      name,
      email,
      password,
      universityId: universityId || 1,
      role: role || "student",
    })

    return NextResponse.json({
      message: response.message || "Registration successful",
      user: {
        id: email,
        email,
        name,
        role: role || "student",
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Registration failed"
    return NextResponse.json({ error: errorMessage }, { status: 400 })
  }
}
