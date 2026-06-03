"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { AppHeader } from "@/components/app-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface DownloadWithBook {
  id: string
  bookId: string
  userId: string
  downloadedAt: string
  book: any
}

export default function MyDownloadsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [downloads, setDownloads] = useState<DownloadWithBook[]>([])

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    fetchMyDownloads()
  }, [user])

  const fetchMyDownloads = async () => {
    if (!user) return

    try {
      const response = await fetch(`/api/downloads?userId=${user.id}`)
      const data = await response.json()
      setDownloads(data)
    } catch (error) {
      console.error("Failed to fetch downloads:", error)
    }
  }

  const handleRedownload = (pdfUrl: string) => {
    window.open(pdfUrl, "_blank")
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="container mx-auto py-8 px-4 space-y-6">
        <Link href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div>
          <h1 className="text-3xl font-bold">Downloaded Books</h1>
          <p className="text-muted-foreground">Access your previously downloaded books</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {downloads.length === 0 ? (
            <Card className="md:col-span-2 lg:col-span-3">
              <CardContent className="py-8 text-center text-muted-foreground">
                You haven't downloaded any books yet.
              </CardContent>
            </Card>
          ) : (
            downloads.map((download) => (
              <Card key={download.id}>
                <CardHeader>
                  <div className="flex gap-3">
                    <img
                      src={download.book?.coverImage || "/placeholder.svg"}
                      alt={download.book?.title}
                      className="w-16 h-24 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base line-clamp-2">{download.book?.title || "Unknown Book"}</CardTitle>
                      <CardDescription className="text-sm">{download.book?.author}</CardDescription>
                      <p className="text-xs text-muted-foreground mt-1">
                        Downloaded {new Date(download.downloadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button onClick={() => handleRedownload(download.book?.pdfUrl)} className="w-full" variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download Again
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
