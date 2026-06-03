"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { AppHeader } from "@/components/app-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Star, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import type { Review, Book } from "@/lib/db"

interface ReviewWithBook extends Review {
  book?: Book
}

export default function MyReviewsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [reviews, setReviews] = useState<ReviewWithBook[]>([])

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    fetchMyReviews()
  }, [user])

  const fetchMyReviews = async () => {
    if (!user) return

    try {
      const reviewsRes = await fetch(`/api/reviews?userId=${user.id}`)
      const reviewsData = await reviewsRes.json()

      // Fetch book details for each review
      const reviewsWithBooks = await Promise.all(
        reviewsData.map(async (review: Review) => {
          const bookRes = await fetch(`/api/books/${review.bookId}`)
          const book = await bookRes.json()
          return { ...review, book }
        }),
      )

      setReviews(reviewsWithBooks)
    } catch (error) {
      console.error("Failed to fetch reviews:", error)
    }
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
          <h1 className="text-3xl font-bold">My Reviews</h1>
          <p className="text-muted-foreground">All your book reviews in one place</p>
        </div>

        <div className="space-y-4">
          {reviews.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                You haven't reviewed any books yet.
              </CardContent>
            </Card>
          ) : (
            reviews.map((review) => (
               <Link key={review.id} href={`/books/${review.bookId}`}>
              <Card key={review.id}>
                <CardHeader>
                  <div className="flex gap-4">
                    {review.book && (
                      <img
                        src={review.book.coverImage || "/placeholder.svg"}
                        alt={review.book.title}
                        className="w-16 h-24 object-cover rounded"
                      />
                    )}
                    <div className="flex-1">
                      <CardTitle>{review.book?.title || "Unknown Book"}</CardTitle>
                      <CardDescription>{review.book?.author}</CardDescription>
                      <div className="flex items-center gap-1 mt-2">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        ))}
                        <span className="text-sm text-muted-foreground ml-2">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{review.comment}</p>
                </CardContent>
              </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
