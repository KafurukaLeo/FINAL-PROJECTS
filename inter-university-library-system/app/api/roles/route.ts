import { NextResponse, type NextRequest } from "next/server"
import { getRoles, createRole } from "@/lib/backend-api"

export async function GET() {
  try {
    const roles = await getRoles()
    return NextResponse.json(Array.isArray(roles) ? roles : [])
  } catch (error) {
    console.error("Failed to fetch roles:", error)
    return NextResponse.json({ error: "Failed to fetch roles" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    if (!data.name) {
      return NextResponse.json({ error: "Role name is required" }, { status: 400 })
    }

    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "") || ""

    const response = await createRole(
      {
        name: data.name,
        description: data.description,
        permissions: data.permissions,
        isSystemy: data.isSystem || false,
      },
      token,
    )

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    console.error("Failed to create role:", error)
    return NextResponse.json({ error: "Failed to create role" }, { status: 500 })
  }
}
