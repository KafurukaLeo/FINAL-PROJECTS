"use client"

import { ProtectedRoute } from "@/components/protected-route"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Legend,
  CartesianGrid,
  Tooltip,
} from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { useAuth } from "@/lib/auth-context"

export default function StaffAnalyticsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    totalDownloads: 0,
  })

  const [booksByCategory, setBooksByCategory] = useState<any[]>([])
  const [weeklyActivity, setWeeklyActivity] = useState<any[]>([])

  useEffect(() => {
    fetchAnalytics()
  }, [user])

  const fetchAnalytics = async () => {
    try {
      const [booksRes, usersRes, downloadsRes] = await Promise.all([
        fetch("/api/books"),
        fetch("/api/users"),
        fetch("/api/downloads"),
      ])

      const books = await booksRes.json()
      const users = await usersRes.json()
      const downloads = await downloadsRes.json()

      // Filter by university
      const universityBooks = books.filter((book: any) => book.universityId === user?.universityId)
      const universityUsers = users.filter((u: any) => u.universityId === user?.universityId)

      setStats({
        totalBooks: universityBooks.length,
        totalUsers: universityUsers.length,
        totalDownloads: downloads.length,
      })

      // Books by category (mock data)
      const categoryData = [
        { category: "Science", count: Math.floor(universityBooks.length * 0.3) },
        { category: "Literature", count: Math.floor(universityBooks.length * 0.25) },
        { category: "Technology", count: Math.floor(universityBooks.length * 0.25) },
        { category: "Other", count: Math.floor(universityBooks.length * 0.2) },
      ]
      setBooksByCategory(categoryData)

      // Weekly activity (mock data)
      const activityData = [
        { day: "Mon", downloads: 8, uploads: 2 },
        { day: "Tue", downloads: 12, uploads: 3 },
        { day: "Wed", downloads: 10, uploads: 2 },
        { day: "Thu", downloads: 15, uploads: 4 },
        { day: "Fri", downloads: 14, uploads: 3 },
        { day: "Sat", downloads: 9, uploads: 1 },
        { day: "Sun", downloads: 5, uploads: 0 },
      ]
      setWeeklyActivity(activityData)
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
    }
  }

  const exportReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      university: user?.universityId,
      statistics: stats,
      booksByCategory,
      weeklyActivity,
    }

    const dataStr = JSON.stringify(reportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `staff-analytics-${new Date().toISOString().split("T")[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <div className="flex h-screen bg-background overflow-hidden">
        <DashboardSidebar role="staff" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col overflow-hidden">
          <DashboardNavbar
            title="Analytics & Insights"
            description="University-specific analytics and reports"
            onMenuClick={() => setSidebarOpen(true)}
          />

          <div className="flex-1 overflow-auto">
            <div className="container mx-auto py-6 px-4 lg:py-8 lg:px-6">
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={exportReport} className="gap-2">
                    <Download className="h-4 w-4" />
                    Export Report
                  </Button>
                </div>

                {/* Charts Grid */}
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Books by Category */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Books by Category</CardTitle>
                      <CardDescription>Distribution of books in your university</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer
                        config={{
                          count: {
                            label: "Books",
                            color: "hsl(var(--chart-1))",
                          },
                        }}
                        className="h-[300px]"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={booksByCategory}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis dataKey="category" className="text-xs" />
                            <YAxis className="text-xs" />
                            <Tooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </ChartContainer>
                    </CardContent>
                  </Card>

                  {/* Weekly Activity */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Weekly Activity</CardTitle>
                      <CardDescription>Downloads and uploads over the past week</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer
                        config={{
                          downloads: {
                            label: "Downloads",
                            color: "hsl(var(--chart-1))",
                          },
                          uploads: {
                            label: "Uploads",
                            color: "hsl(var(--chart-3))",
                          },
                        }}
                        className="h-[300px]"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={weeklyActivity}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis dataKey="day" className="text-xs" />
                            <YAxis className="text-xs" />
                            <Tooltip content={<ChartTooltipContent />} />
                            <Legend />
                            <Line
                              type="monotone"
                              dataKey="downloads"
                              stroke="hsl(var(--chart-1))"
                              strokeWidth={2}
                              dot={{ r: 4 }}
                            />
                            <Line
                              type="monotone"
                              dataKey="uploads"
                              stroke="hsl(var(--chart-3))"
                              strokeWidth={2}
                              dot={{ r: 4 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </ChartContainer>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
