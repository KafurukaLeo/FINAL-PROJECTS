"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/lib/auth-context"
import type { Notice } from "@/lib/db"
import { Bell } from "lucide-react"

export function NoticeBoard() {
  const { user } = useAuth()
  const [notices, setNotices] = useState<Notice[]>([])

  useEffect(() => {
    if (user?.universityId) {
      fetchNotices()
    }
  }, [user?.universityId])

  const fetchNotices = async () => {
    if (!user?.universityId) return

    try {
      const response = await fetch(`/api/notices?universityId=${user.universityId}`)
      if (!response.ok) {
        console.error("[v0] Failed to fetch notices:", response.status)
        return
      }
      const data = await response.json()
      // Ensure data is an array before slicing
      const noticeArray = Array.isArray(data) ? data : []
      setNotices(noticeArray.slice(0, 5)) // Show latest 5 notices
    } catch (error) {
      console.error("[v0] Failed to fetch notices:", error)
    }
  }

  if (!user?.universityId || notices.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          <CardTitle>University Notices</CardTitle>
        </div>
        <CardDescription>Latest announcements from your university</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {notices.map((notice) => (
            <div key={notice.id} className="border-l-2 border-primary pl-4 py-2">
              <h3 className="font-semibold">{notice.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{notice.content}</p>
              <p className="text-xs text-muted-foreground mt-2">
                Posted by {notice.postedByName} • {new Date(notice.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
