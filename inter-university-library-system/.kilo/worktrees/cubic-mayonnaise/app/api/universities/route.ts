import { type NextRequest, NextResponse } from "next/server"

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export async function GET() {
  const res = await fetch(`${BACKEND}/universities`, { cache: "no-store" })
  if (!res.ok) return NextResponse.json([], { status: 200 })
  const data = await res.json()
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const res = await fetch(`${BACKEND}/universities`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  })
  const data = await res.text()
  return new NextResponse(data, { status: res.status, headers: { "Content-Type": res.headers.get("content-type") || "application/json" } })
}

