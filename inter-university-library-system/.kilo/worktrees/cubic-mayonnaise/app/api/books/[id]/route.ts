import { type NextRequest, NextResponse } from "next/server"

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const res = await fetch(`${BACKEND}/books/${id}`, { cache: "no-store" })
  const data = await res.text()
  return new NextResponse(data, { status: res.status, headers: { "Content-Type": res.headers.get("content-type") || "application/json" } })
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const res = await fetch(`${BACKEND}/books/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  })
  const data = await res.text()
  return new NextResponse(data, { status: res.status, headers: { "Content-Type": res.headers.get("content-type") || "application/json" } })
}

