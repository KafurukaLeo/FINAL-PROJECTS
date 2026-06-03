"use client"

import { ProtectedRoute } from "@/components/protected-route"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { PlusCircle } from "lucide-react"
import {
  Bar,
  BarChart,
  Pie,
  PieChart,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Legend,
  CartesianGrid,
  Cell,
  Tooltip,
} from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"

export default function AnalyticsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    totalUniversities: 0,
    totalDownloads: 0,
  })
  const { user } = useAuth()
  const [isNoticeDialogOpen, setIsNoticeDialogOpen] = useState(false)
  const [noticeFormData, setNoticeFormData] = useState({
    title: "",
    content: "",
  })

  const [booksByUniversity, setBooksByUniversity] = useState<any[]>([])
  const [usersByRole, setUsersByRole] = useState<any[]>([])
  const [downloadsByUniversity, setDownloadsByUniversity] = useState<any[]>([])
  const [weeklyActivity, setWeeklyActivity] = useState<any[]>([])

   useEffect(() => {
     fetchAnalytics()
   }, [])

   const fetchAnalytics = async () => {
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

       // Books by university
       const bookCounts = universities.map((uni: any) => ({
         name: uni.name.split(" ")[0],
         books: books.filter((book: any) => book.universityId === uni.id).length,
       }))
       setBooksByUniversity(bookCounts)

       // Users by role
       const roleCounts = users.reduce((acc: any, user: any) => {
         acc[user.role] = (acc[user.role] || 0) + 1
         return acc
       }, {})

       const roleData = Object.entries(roleCounts).map(([role, count]) => ({
         name: role.charAt(0).toUpperCase() + role.slice(1),
         value: count as number,
       }))
       setUsersByRole(roleData)

       // Downloads by university
       const universityDownloads = universities.map((uni: any) => {
         const uniBooks = books.filter((book: any) => book.universityId === uni.id)
         const uniDownloadCount = downloads.filter((dl: any) =>
           uniBooks.some((book: any) => book.id === dl.bookId),
         ).length
         return {
           name: uni.name.split(" ")[0],
           downloads: uniDownloadCount,
         }
       })
       setDownloadsByUniversity(universityDownloads)

       // Weekly activity (mock data)
       const activityData = [
         { day: "Mon", downloads: 12, uploads: 3 },
         { day: "Tue", downloads: 19, uploads: 5 },
         { day: "Wed", downloads: 15, uploads: 4 },
         { day: "Thu", downloads: 25, uploads: 7 },
         { day: "Fri", downloads: 22, uploads: 6 },
         { day: "Sat", downloads: 18, uploads: 2 },
         { day: "Sun", downloads: 10, uploads: 1 },
       ]
       setWeeklyActivity(activityData)
     } catch (error) {
       console.error("Failed to fetch analytics:", error)
     }
   }

   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault()

     if (!user?.universityId) return

     try {
       await fetch("/api/notices", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
           ...noticeFormData,
           universityId: user.universityId,
           postedBy: user.id,
           postedByName: user.name,
         }),
       })

       setIsNoticeDialogOpen(false)
       setNoticeFormData({ title: "", content: "" })
       // Optionally, you could refetch notices if you displayed them here
     } catch (error) {
       console.error("Failed to post notice:", error)
     }
   }

  const exportReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      statistics: stats,
      booksByUniversity,
      usersByRole,
      downloadsByUniversity,
      weeklyActivity,
    }

    const dataStr = JSON.stringify(reportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `analytics-report-${new Date().toISOString().split("T")[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"]

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="flex h-screen bg-background overflow-hidden">
        <DashboardSidebar role="admin" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col overflow-hidden">
          <DashboardNavbar
            title="Analytics & Insights"
            description="Comprehensive system analytics and reports"
            onMenuClick={() => setSidebarOpen(true)}
          />

          <div className="flex-1 overflow-auto">
            <div className="container mx-auto py-6 px-4 lg:py-8 lg:px-6">
              <div className="space-y-6">
                 <div className="flex justify-end space-x-4">
                   <Dialog
                     open={isNoticeDialogOpen}
                     onOpenChange={(open) => setIsNoticeDialogOpen(open)}
                   >
                     <DialogTrigger asChild>
                       <Button variant="outline" className="gap-2">
                         <PlusCircle className="h-4 w-4" />
                         Post Notice
                       </Button>
                     </DialogTrigger>
                     <DialogContent className="w-[400px]">
                       <DialogHeader>
                         <DialogTitle>Post New Notice</DialogTitle>
                         <DialogDescription>Create an announcement for students at your university</DialogDescription>
                       </DialogHeader>
                       <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                         <div className="space-y-2">
                           <Label htmlFor="notice-title">Notice Title</Label>
                           <Input
                             id="notice-title"
                             value={noticeFormData.title}
                             onChange={(e) => setNoticeFormData({ ...noticeFormData, title: e.target.value })}
                             required
                           />
                         </div>
                         <div className="space-y-2">
                           <Label htmlFor="notice-content">Content</Label>
                           <Textarea
                             id="notice-content"
                             value={noticeFormData.content}
                             onChange={(e) => setNoticeFormData({ ...noticeFormData, content: e.target.value })}
                             rows={6}
                             required
                           />
                         </div>
                         <Button type="submit" className="w-full">
                           Post Notice
                         </Button>
                       </form>
                     </DialogContent>
                   </Dialog>
                   <Button onClick={exportReport} className="gap-2">
                     <Download className="h-4 w-4" />
                     Export Report
                   </Button>
                 </div>

                {/* Charts Grid */}
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Books by University */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Books by University</CardTitle>
                      <CardDescription>Distribution of books across universities</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer
                        config={{
                          books: {
                            label: "Books",
                            color: "hsl(var(--chart-1))",
                          },
                        }}
                        className="h-[300px]"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={booksByUniversity}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis dataKey="name" className="text-xs" />
                            <YAxis className="text-xs" />
                            <Tooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="books" fill="hsl(var(--chart-1))" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </ChartContainer>
                    </CardContent>
                  </Card>

                  {/* Users by Role */}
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
                            <Tooltip content={<ChartTooltipContent />} />
                            <Pie
                              data={usersByRole}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={(entry) => `${entry.name}: ${entry.value}`}
                              outerRadius={80}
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

                  {/* Downloads by University */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Downloads by University</CardTitle>
                      <CardDescription>Total downloads from each university</CardDescription>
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
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis dataKey="name" className="text-xs" />
                            <YAxis className="text-xs" />
                            <Tooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="downloads" fill="hsl(var(--chart-2))" radius={[8, 8, 0, 0]} />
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
