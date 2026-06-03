"use client"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Users, Download, Megaphone } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export default function StaffDashboard() {
  const { user } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    totalDownloads: 0,
    totalNotices: 0,
  })

  useEffect(() => {
    fetchDashboardData()
  }, [user])

  const fetchDashboardData = async () => {
    try {
      const [booksRes, usersRes, downloadsRes, noticesRes] = await Promise.all([
        fetch("/api/books"),
        fetch("/api/users"),
        fetch("/api/downloads"),
        fetch("/api/notices"),
      ])

      const books = await booksRes.json()
      const users = await usersRes.json()
      const downloads = await downloadsRes.json()
      const notices = await noticesRes.json()

      const universityBooks = books.filter((book: any) => book.universityId === user?.universityId)
      const universityUsers = users.filter((u: any) => u.universityId === user?.universityId)
      const universityNotices = notices.filter((notice: any) => notice.universityId === user?.universityId)

      setStats({
        totalBooks: universityBooks.length,
        totalUsers: universityUsers.length,
        totalDownloads: downloads.length,
        totalNotices: universityNotices.length,
      })
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
    }
  }

  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <div className="flex h-screen bg-background overflow-hidden">
        <DashboardSidebar role="staff" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col lg:ml-64 overflow-hidden">
          <DashboardNavbar
            title="Staff Dashboard"
            description="Welcome to the staff control panel"
            onMenuClick={() => setSidebarOpen(true)}
          />

          <div className="flex-1 overflow-auto">
            <div className="container mx-auto py-6 px-4 lg:py-8 lg:px-6">
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">University Books</CardTitle>
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalBooks}</div>
                      <p className="text-xs text-muted-foreground mt-1">In your university</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">University Users</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalUsers}</div>
                      <p className="text-xs text-muted-foreground mt-1">Students and staff</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Total Downloads</CardTitle>
                      <Download className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalDownloads}</div>
                      <p className="text-xs text-muted-foreground mt-1">Books downloaded</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Active Notices</CardTitle>
                      <Megaphone className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalNotices}</div>
                      <p className="text-xs text-muted-foreground mt-1">Posted notices</p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Quick Access</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <a
                        href="/staff/notices"
                        className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors"
                      >
                        <Megaphone className="h-5 w-5 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium">Manage Notices</p>
                          <p className="text-sm text-muted-foreground truncate">Post and edit university notices</p>
                        </div>
                      </a>
                      <a
                        href="/staff/reports"
                        className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors"
                      >
                        <BookOpen className="h-5 w-5 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium">View Reports</p>
                          <p className="text-sm text-muted-foreground truncate">University download reports</p>
                        </div>
                      </a>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
