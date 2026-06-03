"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { AppHeader } from "@/components/app-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function ShareBookPage() {
  const { user, university } = useAuth()
  const router = useRouter()
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    isbn: "",
    summary: "",
    coverImage: "",
    pdfUrl: "",
  })
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    if (!user) {
      router.push("/login")
    }
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setIsSubmitting(true)

    try {
      const endpoint = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/books`
      const payload = new FormData()
      payload.append("title", formData.title)
      payload.append("author", formData.author)
      payload.append("isbn", formData.isbn)
      payload.append("summary", formData.summary)
      payload.append("coverImage", formData.coverImage)
      payload.append("universityId", String(user?.universityId ?? ""))
      payload.append("uploadedBy", String(user?.id ?? ""))

      if (pdfFile) {
        payload.append("pdfFile", pdfFile)
      } else {
        payload.append("pdfUrl", formData.pdfUrl)
      }

      const response = await fetch(endpoint, {
        method: "POST",
        body: payload,
      })

      if (!response.ok) {
        throw new Error("Failed to share book")
      }

      setSuccess("Book shared successfully!")
      setFormData({
        title: "",
        author: "",
        isbn: "",
        summary: "",
        coverImage: "",
        pdfUrl: "",
      })

      setTimeout(() => {
        router.push("/")
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to share book")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="container mx-auto py-8 px-4 space-y-6 max-w-2xl">
        <Link href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Share a Book</CardTitle>
            <CardDescription>
              Add a new book to {university?.name || "your university"}'s library and share it with other universities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">Book Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter book title"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="author">Author *</Label>
                  <Input
                    id="author"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    placeholder="Enter author name"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="isbn">ISBN *</Label>
                <Input
                  id="isbn"
                  value={formData.isbn}
                  onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                  placeholder="Enter ISBN"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="summary">Summary *</Label>
                <Textarea
                  id="summary"
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Enter book summary"
                  rows={6}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="coverImage">Cover Image URL *</Label>
                <Input
                  id="coverImage"
                  type="url"
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  placeholder="https://example.com/cover.jpg or data:image/jpeg;base64,..."
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Provide a URL to the book's cover image.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pdfUrl">PDF URL</Label>
                <Input
                  id="pdfUrl"
                  type="url"
                  value={formData.pdfUrl}
                  onChange={(e) => setFormData({ ...formData, pdfUrl: e.target.value })}
                  placeholder="https://example.com/book.pdf"
                  required={!pdfFile}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pdfFile">Upload PDF</Label>
                <Input
                  id="pdfFile"
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                />
              </div>
              <p className="text-xs text-muted-foreground">Provide a URL to the book's PDF file</p>
            </div>

            {error && (
                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md border border-destructive/20">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-accent/10 text-accent text-sm p-3 rounded-md border border-accent/20">{success}</div>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                {isSubmitting ? "Sharing Book..." : "Share Book"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
