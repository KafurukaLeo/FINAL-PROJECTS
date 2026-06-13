import { type NextRequest, NextResponse } from "next/server"

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const res = await fetch(`${BACKEND}/books/${id}`, { cache: "no-store" })
  const data = await res.text()
  return new NextResponse(data, { status: res.status, headers: { "Content-Type": "application/json" } })
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const contentType = request.headers.get("content-type") || ""
  const authHeader = request.headers.get("authorization")
  
  // For multipart/form-data, don't set Content-Type (browser sets it with boundary)
  const isMultipart = contentType.includes("multipart/form-data")
  const headers: Record<string, string> = {
    ...(!isMultipart ? { "Content-Type": "application/json" } : {}),
    ...(authHeader ? { authorization: authHeader } : {}),
  }
  
  const res = await fetch(`${BACKEND}/books/${id}`, {
    method: "PUT",
    headers,
    body: await request.text(),
  })
  const data = await res.text()
  return new NextResponse(data, { status: res.status, headers: { "Content-Type": "application/json" } })
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const authHeader = request.headers.get("authorization")
  const res = await fetch(`${BACKEND}/books/${id}`, {
    method: "DELETE",
    headers: authHeader ? { authorization: authHeader } : {},
  })
  const data = await res.text()
  return new NextResponse(data, { status: res.status, headers: { "Content-Type": "application/json" } })
}