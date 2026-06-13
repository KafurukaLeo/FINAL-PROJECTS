import { type NextRequest, NextResponse } from "next/server"

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export async function GET(request: NextRequest) {
  try {
    const url = new URL(`${BACKEND}/books`)
    const params = request.nextUrl.searchParams
    if (params.has("query")) url.searchParams.set("query", params.get("query") || "")
    if (params.has("universityId")) url.searchParams.set("universityId", params.get("universityId") || "")

    const res = await fetch(url.toString(), { cache: "no-store" })
    const data = await res.text()
    
    try {
      const jsonData = JSON.parse(data)
      if (!res.ok) {
        return NextResponse.json(jsonData, { status: res.status })
      }
      return NextResponse.json(jsonData)
    } catch {
      return NextResponse.json([])
    }
  } catch (error) {
    console.error("Failed to fetch books:", error)
    return NextResponse.json([], { status: 200 })
  }
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") || ""
  const authHeader = request.headers.get("authorization")
  
  // For multipart/form-data, don't set Content-Type (browser sets it with boundary)
  const isMultipart = contentType.includes("multipart/form-data")
  const headers: Record<string, string> = {
    "Content-Type": isMultipart ? contentType : (contentType || "application/json"),
    ...(authHeader ? { authorization: authHeader } : {}),
  }
  
  const body = await request.text()
  console.log("POST /api/books - forwarding to backend:", body.substring(0, 100))
  
  const res = await fetch(`${BACKEND}/books`, {
    method: "POST",
    headers,
    body,
  })
  const data = await res.text()
  console.log("Backend response:", data.substring(0, 200))
  return new NextResponse(data, { status: res.status, headers: { "Content-Type": "application/json" } })
}

