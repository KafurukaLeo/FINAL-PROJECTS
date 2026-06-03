import { type NextRequest, NextResponse } from "next/server"

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export async function GET(request: NextRequest) {
  try {
    const url = new URL(`${BACKEND}/books`)
    const params = request.nextUrl.searchParams
    if (params.has("query")) url.searchParams.set("query", params.get("query") || "")
    if (params.has("universityId")) url.searchParams.set("universityId", params.get("universityId") || "")

    const res = await fetch(url.toString(), { cache: "no-store" })
    if (!res.ok) return NextResponse.json([], { status: 200 })
    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Failed to fetch books:", error)
    return NextResponse.json([], { status: 200 })
  }
}

export async function POST(request: NextRequest) {
  const res = await fetch(`${BACKEND}/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  })
  const data = await res.text()
  return new NextResponse(data, { status: res.status, headers: { "Content-Type": res.headers.get("content-type") || "application/json" } })
}

