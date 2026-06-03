import { type NextRequest, NextResponse } from "next/server"

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export async function GET(request: NextRequest) {
  try {
    const url = new URL(`${BACKEND}/reviews`)
    const bookId = request.nextUrl.searchParams.get("bookId")
    const userId = request.nextUrl.searchParams.get("userId")

    if (bookId) url.searchParams.set("bookId", bookId)
    if (userId) url.searchParams.set("userId", userId)

    const res = await fetch(url.toString(), { cache: "no-store" })
    if (!res.ok) return NextResponse.json([], { status: 200 })
    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Failed to fetch reviews:", error)
    return NextResponse.json([], { status: 200 })
  }
}

export async function POST(request: NextRequest) {
  const res = await fetch(`${BACKEND}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json", authorization: request.headers.get("authorization") || "" },
    body: await request.text(),
  })
  const data = await res.text()
  return new NextResponse(data, { status: res.status, headers: { "Content-Type": res.headers.get("content-type") || "application/json" } })
}

