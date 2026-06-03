import { type NextRequest, NextResponse } from "next/server"

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const res = await fetch(`${BACKEND}/roles/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", authorization: request.headers.get("authorization") || "" },
    body: await request.text(),
  })
  const data = await res.text()
  return new NextResponse(data, { status: res.status, headers: { "Content-Type": res.headers.get("content-type") || "application/json" } })
}

