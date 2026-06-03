"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Users, Building2, Download } from "lucide-react"
import { Bar, BarChart, Pie, PieChart, ResponsiveContainer, XAxis, YAxis, Legend, CartesianGrid, Cell } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

export function ReportsView() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    totalUniversities: 0,
    totalDownloads: 0,
  })

  const [usersByRole, setUsersByRole] = useState<any[]>([])
  const [downloadsByUniversity, setDownloadsByUniversity] = useState<any[]>([])

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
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

      // Calculate users by role
      const roleCounts = users.reduce((acc: any, user: any) => {
        acc[user.role] = (acc[user.role] || 0) + 1
        return acc
      }, {})

      const roleData = Object.entries(roleCounts).map(([role, count]) => ({
        name: role.charAt(0).toUpperCase() + role.slice(1),
        value: count as number,
      }))
      setUsersByRole(roleData)

      // Calculate downloads by university (mock data for demonstration)
      const universityDownloads = universities.map((uni: any) => {
        const uniBooks = books.filter((book: any) => book.universityId === uni.id)
        const uniDownloadCount = downloads.filter((dl: any) =>
          uniBooks.some((book: any) => book.id === dl.bookId),
        ).length
        return {
          name: uni.name.split(" ")[0], // Short name
          downloads: uniDownloadCount,
        }
      })
      setDownloadsByUniversity(universityDownloads)
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    }
  }

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))"]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Analytics & Reports</h2>
        <p className="text-muted-foreground">Comprehensive system insights and statistics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Universities</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUniversities}</div>
            <CardDescription>Registered in the system</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <CardDescription>Students, staff, and admins</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Books</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBooks}</div>
            <CardDescription>Available in all libraries</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Downloads</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDownloads}</div>
            <CardDescription>Books downloaded by users</CardDescription>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Users by Role</CardTitle>
            <CardDescription>Distribution of user roles in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                value: {
                  label: "Users",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={usersByRole}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => entry.name}
                    outerRadius={100}
                    fill="hsl(var(--chart-1))"
                    dataKey="value"
                  >
                    {usersByRole.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Downloads by University</CardTitle>
            <CardDescription>Total downloads from each university's books</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                downloads: {
                  label: "Downloads",
                  color: "hsl(var(--chart-2))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={downloadsByUniversity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="downloads" fill="hsl(var(--chart-2))" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
