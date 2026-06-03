"use client"

import { Suspense, useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Search } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

function ReportsContent() {
  const { user } = useAuth()
  const [downloads, setDownloads] = useState<any[]>([])
  const [filteredDownloads, setFilteredDownloads] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    fetchReports()
  }, [user])

  useEffect(() => {
    filterReports()
  }, [searchTerm, downloads])

  const fetchReports = async () => {
    try {
      const [downloadsRes, usersRes, booksRes] = await Promise.all([
        fetch("/api/downloads"),
        fetch("/api/users"),
        fetch("/api/books"),
      ])

      const downloadsData = downloadsRes.ok ? await downloadsRes.json() : []
      const usersData = usersRes.ok ? await usersRes.json() : []
      const booksData = booksRes.ok ? await booksRes.json() : []

      const enrichedDownloads = Array.isArray(downloadsData) ? downloadsData : []
        .map((download: any) => {
          const downloadUser = usersData.find((u: any) => u.id === download.userId)
          const book = booksData.find((b: any) => b.id === download.bookId)

          return {
            ...download,
            userName: downloadUser?.name || "Unknown",
            userEmail: downloadUser?.email || "Unknown",
            bookTitle: book?.title || "Unknown",
            bookAuthor: book?.author || "Unknown",
            userUniversityId: downloadUser?.universityId,
          }
        })
        .filter((dl) => dl.userUniversityId === user?.universityId)

      setDownloads(enrichedDownloads)
      setFilteredDownloads(enrichedDownloads)
    } catch (error) {
      console.error("Failed to fetch reports:", error)
    }
  }

  const filterReports = () => {
    let filtered = downloads

    if (searchTerm) {
      filtered = filtered.filter(
        (dl) =>
          dl.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          dl.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
          dl.userEmail.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredDownloads(filtered)
  }

  const exportReport = () => {
    const csvContent = [
      ["Date", "User Name", "User Email", "Book Title", "Author"],
      ...filteredDownloads.map((dl) => [
        new Date(dl.downloadedAt).toLocaleDateString(),
        dl.userName,
        dl.userEmail,
        dl.bookTitle,
        dl.bookAuthor,
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `university-download-report-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>University Download Activity</CardTitle>
            <CardDescription>Track book downloads for your university</CardDescription>
          </div>
          <Button onClick={exportReport} className="gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Search Filter */}
          <div>
            <Label>Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user or book..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* Table */}
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead className="hidden sm:table-cell">Email</TableHead>
                  <TableHead>Book</TableHead>
                  <TableHead className="hidden md:table-cell">Author</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDownloads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No downloads found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDownloads.map((download) => (
                    <TableRow key={download.id}>
                      <TableCell className="whitespace-nowrap">
                        {new Date(download.downloadedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="font-medium">{download.userName}</TableCell>
                      <TableCell className="hidden sm:table-cell">{download.userEmail}</TableCell>
                      <TableCell>{download.bookTitle}</TableCell>
                      <TableCell className="hidden md:table-cell">{download.bookAuthor}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <p className="text-sm text-muted-foreground">
            Showing {filteredDownloads.length} of {downloads.length} downloads
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

function StaffReportsPageContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <div className="flex h-screen bg-background overflow-hidden">
        <DashboardSidebar role="staff" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col lg:ml-64 overflow-hidden">
          <DashboardNavbar
            title="Download Reports"
            description="View and export download activity"
            onMenuClick={() => setSidebarOpen(true)}
          />

          <div className="flex-1 overflow-auto">
            <div className="container mx-auto py-6 px-4 lg:py-8 lg:px-6">
              <ReportsContent />
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default function StaffReportsPage() {
  return (
    <Suspense fallback={null}>
      <StaffReportsPageContent />
    </Suspense>
  )
}
