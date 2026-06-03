"use client"

import type React from "react"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { AppHeader } from "@/components/app-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { Book, Review } from "@/lib/db"
import { Download, Star, ArrowLeft, LogIn, EyeIcon } from "lucide-react"
import Link from "next/link"

export default function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { user } = useAuth()
  const router = useRouter()
  const [book, setBook] = useState<Book | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isViewingPdf, setIsViewingPdf] = useState(false)

  useEffect(() => {
    fetchBook()
    fetchReviews()
  }, [id])

  const fetchBook = async () => {
    try {
      const response = await fetch(`/api/books/${id}`)
      const data = await response.json()
      console.log('Fetched book:', data)
      setBook(data)
    } catch (error) {
      console.error("Failed to fetch book:", error)
    }
  }

  const fetchReviews = async () => {
    try {
      const response = await fetch(`/api/reviews?bookId=${id}`)
      const data = await response.json()
      setReviews(data)
    } catch (error) {
      console.error("Failed to fetch reviews:", error)
    }
  }

  const handleDownload = async () => {
    if (!book || !user) return

    try {
      // Record download
      await fetch("/api/downloads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId: book.id, userId: user.id }),
      })

      // Open PDF in new tab - construct full URL
      const pdfUrl = book.pdfUrl.startsWith('http') ? book.pdfUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}${book.pdfUrl}`
      window.open(pdfUrl, "_blank")
    } catch (error) {
      console.error("Download failed:", error)
    }
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !book) return

    setIsSubmitting(true)

    try {
      await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: book.id,
          userId: user.id,
          userName: user.name,
          rating: newReview.rating,
          comment: newReview.comment,
        }),
      })

      setNewReview({ rating: 5, comment: "" })
      fetchReviews()
    } catch (error) {
      console.error("Failed to submit review:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        <div className="container mx-auto py-8 px-4">
          <div className="text-center text-muted-foreground">Loading...</div>
        </div>
      </div>
    )
  }

  const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0
  const canDownload = user?.permissions?.includes("download_books")
  const canReview = user?.permissions?.includes("post_reviews")

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="container mx-auto py-8 px-4 space-y-6">
        <Link href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Search
          </Button>
        </Link>

        {!user && (
          <Alert>
            <LogIn className="h-4 w-4" />
            <AlertDescription>
              <Link href="/login" className="font-medium underline">
                Login
              </Link>{" "}
              or{" "}
              <Link href="/register" className="font-medium underline">
                register
              </Link>{" "}
              to download books and post reviews.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-1">
            <Card>
              <CardContent className="p-6">
                <img
                  src={book.coverImage || "/placeholder.svg"}
                  alt={book.title}
                  className="w-full rounded-lg shadow-lg mb-4"
                  onError={(e) => console.log('Book cover failed to load:', book.coverImage)}
                />
                {canDownload ? (
                  <Button onClick={handleDownload} className="w-full" size="lg">
                    <EyeIcon className="h-4 w-4 mr-2" />
                    Read PDF
                  </Button>
                ) : (
                  <Link href="/login">
                    <Button className="w-full bg-transparent" size="lg" variant="outline">
                      <LogIn className="h-4 w-4 mr-2" />
                      Login to Download
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-3xl">{book.title}</CardTitle>
                <CardDescription className="text-lg">{book.author}</CardDescription>
                <div className="flex items-center gap-4 mt-2">
                  <Badge variant="secondary">ISBN: {book.isbn}</Badge>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">
                      {avgRating.toFixed(1)} ({reviews.length} reviews)
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold mb-2">Summary</h3>
                <p className="text-muted-foreground leading-relaxed">{book.summary}</p>
              </CardContent>
            </Card>

            {canReview && (
              <Card>
                <CardHeader>
                  <CardTitle>Write a Review</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Rating</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewReview({ ...newReview, rating: star })}
                            className="focus:outline-none"
                          >
                            <Star
                              className={`h-6 w-6 ${star <= newReview.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Your Review</label>
                      <Textarea
                        value={newReview.comment}
                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                        placeholder="Share your thoughts about this book..."
                        rows={4}
                        required
                      />
                    </div>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? "Submitting..." : "Submit Review"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Reviews ({reviews.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reviews.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">No reviews yet. Be the first to review!</p>
                  ) : (
                    reviews.map((review) => (
                      <div key={review.id} className="border-b pb-4 last:border-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-semibold">{review.userName}</p>
                            <div className="flex items-center gap-1 mt-1">
                              {Array.from({ length: review.rating }).map((_, i) => (
                                <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <p className="text-sm text-muted-foreground">{review.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
