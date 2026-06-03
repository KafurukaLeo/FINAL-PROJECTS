"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Users, Building2, Download } from "lucide-react"

export default function AdminDashboard() {
  const { user } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    totalUniversities: 0,
    totalDownloads: 0,
  })

  const hasPermission = (permission: string) => {
    return user?.permissions?.includes(permission) || false
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [booksRes, usersRes, universitiesRes, downloadsRes] = await Promise.all([
        fetch("/api/books"),
        fetch("/api/users"),
        fetch("/api/universities"),
        fetch("/api/downloads"),
      ])

      const books = await booksRes.json()
      const users = await usersRes.json()
      const universities = await universitiesRes.json()
      const downloads = await downloadsRes.json()

      setStats({
        totalBooks: books.length,
        totalUsers: users.length,
        totalUniversities: universities.length,
        totalDownloads: downloads.length,
      })
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
    }
  }

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="flex h-screen bg-background overflow-hidden">
        <DashboardSidebar role="admin" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col lg:ml-64 overflow-hidden">
          <DashboardNavbar
            title="Admin Dashboard"
            description="Welcome to the admin control panel"
            onMenuClick={() => setSidebarOpen(true)}
          />

          <div className="flex-1 overflow-auto">
            <div className="container mx-auto py-6 px-4 lg:py-8 lg:px-6">
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Total Universities</CardTitle>
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalUniversities}</div>
                      <p className="text-xs text-muted-foreground mt-1">Registered in system</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalUsers}</div>
                      <p className="text-xs text-muted-foreground mt-1">Students, staff & admins</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Total Books</CardTitle>
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalBooks}</div>
                      <p className="text-xs text-muted-foreground mt-1">Available across libraries</p>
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
                </div>

                {/* Quick Access */}
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Access</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {hasPermission("manage_universities") && (
                        <a
                          href="/admin/universities"
                          className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors"
                        >
                          <Building2 className="h-5 w-5 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium">Manage Universities</p>
                            <p className="text-sm text-muted-foreground truncate">Add and edit universities</p>
                          </div>
                        </a>
                      )}
                      {hasPermission("manage_users") && (
                        <a
                          href="/admin/users"
                          className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors"
                        >
                          <Users className="h-5 w-5 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium">Manage Users</p>
                            <p className="text-sm text-muted-foreground truncate">View and update user roles</p>
                          </div>
                        </a>
                      )}
                      {hasPermission("manage_books") && (
                        <a
                          href="/admin/books"
                          className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors"
                        >
                          <BookOpen className="h-5 w-5 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium">Manage Books</p>
                            <p className="text-sm text-muted-foreground truncate">View all shared books</p>
                          </div>
                        </a>
                      )}
                    </div>
                    {!hasPermission("manage_universities") && !hasPermission("manage_users") && !hasPermission("manage_books") && (
                      <p className="text-muted-foreground text-center py-8">No permissions available</p>
                    )}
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
