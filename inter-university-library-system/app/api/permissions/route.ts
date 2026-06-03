import { NextResponse, type NextRequest } from "next/server"
import { getPermissions, createPermission } from "@/lib/backend-api"

export async function GET() {
  try {
    const permissions = await getPermissions()
    return NextResponse.json(Array.isArray(permissions) ? permissions : [])
  } catch (error) {
    console.error("Failed to fetch permissions:", error)
    return NextResponse.json({ error: "Failed to fetch permissions" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    if (!data.name) {
      return NextResponse.json({ error: "Permission name is required" }, { status: 400 })
    }

    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "") || ""

    const response = await createPermission(
      {
        name: data.name,
        description: data.description,
        category: data.category,
      },
      token,
    )

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    console.error("Failed to create permission:", error)
    return NextResponse.json({ error: "Failed to create permission" }, { status: 500 })
  }
}
