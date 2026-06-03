import { NextResponse } from "next/server"

export async function GET() {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    const res = await fetch(`${backendUrl}/users`, {
      headers: { "Content-Type": "application/json" },
    })

    if (!res.ok) {
      throw new Error(`Backend user fetch failed: ${res.status}`)
    }

    const users = await res.json()
    return NextResponse.json(users)
  } catch (error) {
    // If backend unavailable, return empty list instead of 500 error
    return NextResponse.json([], { status: 200 })
  }
}
