"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/lib/auth-context"
import { BookOpen, Users, Download, MessageSquare } from "lucide-react"

export function StaffReports() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    universityBooks: 0,
    universityStudents: 0,
    totalDownloads: 0,
    totalReviews: 0,
  })

  useEffect(() => {
    if (user?.universityId) {
      fetchStats()
    }
  }, [user?.universityId])

  const fetchStats = async () => {
    if (!user?.universityId) return

    try {
      const [booksRes, usersRes, downloadsRes, reviewsRes] = await Promise.all([
        fetch(`/api/books?universityId=${user.universityId}`),
        fetch("/api/users"),
        fetch("/api/downloads"),
        fetch("/api/reviews"),
      ])

      const books = await booksRes.json()
      const users = await usersRes.json()
      const downloads = await downloadsRes.json()
      const reviews = await reviewsRes.json()

      const universityStudents = users.filter((u: any) => u.universityId === user.universityId && u.role === "student")

      setStats({
        universityBooks: books.length,
        universityStudents: universityStudents.length,
        totalDownloads: downloads.length,
        totalReviews: reviews.length,
      })
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">University Reports</h2>
        <p className="text-muted-foreground">Statistics and insights for your university</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">University Books</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.universityBooks}</div>
            <CardDescription>Books from your university</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.universityStudents}</div>
            <CardDescription>Registered students</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Downloads</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDownloads}</div>
            <CardDescription>System-wide downloads</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalReviews}</div>
            <CardDescription>System-wide reviews</CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
