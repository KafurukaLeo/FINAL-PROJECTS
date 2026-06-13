import { type NextRequest, NextResponse } from "next/server"

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const res = await fetch(`${BACKEND}/universities/${id}`, { cache: "no-store" })
    if (!res.ok) return NextResponse.json({ error: "University not found" }, { status: 404 })
    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch university" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const authHeader = request.headers.get("authorization")
    const res = await fetch(`${BACKEND}/universities/${id}`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        ...(authHeader ? { authorization: authHeader } : {}),
      },
      body: await request.text(),
    })
    const data = await res.text()
    return new NextResponse(data, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update university" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const authHeader = request.headers.get("authorization")
    const res = await fetch(`${BACKEND}/universities/${id}`, {
      method: "DELETE",
      headers: { 
        ...(authHeader ? { authorization: authHeader } : {}),
      },
    })
    const data = await res.text()
    return new NextResponse(data, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete university" }, { status: 500 })
  }
}

