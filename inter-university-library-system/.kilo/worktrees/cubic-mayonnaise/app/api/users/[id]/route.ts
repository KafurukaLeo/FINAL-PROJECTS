import { type NextRequest, NextResponse } from "next/server"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

    const res = await fetch(`${backendUrl}/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const errorText = await res.text()
      return NextResponse.json({ error: errorText || "Failed to update user" }, { status: res.status })
    }

    const updated = await res.json()
    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 })
  }
}
