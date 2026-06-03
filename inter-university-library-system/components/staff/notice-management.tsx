"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import type { Notice } from "@/lib/db"
import { PlusCircle } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export function StaffNoticeManagement() {
  const { user, university } = useAuth()
  const [notices, setNotices] = useState<Notice[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
  })

  useEffect(() => {
    if (user?.universityId) {
      fetchNotices()
    }
  }, [user?.universityId])

  const fetchNotices = async () => {
    if (!user?.universityId) return

    try {
      const response = await fetch(`/api/notices?universityId=${user.universityId}`)
      const data = await response.json()
      setNotices(data)
    } catch (error) {
      console.error("Failed to fetch notices:", error)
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
          ...formData,
          universityId: user.universityId,
          postedBy: user.id,
          postedByName: user.name,
        }),
      })

      setIsOpen(false)
      setFormData({ title: "", content: "" })
      fetchNotices()
    } catch (error) {
      console.error("Failed to post notice:", error)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">University Notices</h2>
          <p className="text-muted-foreground">
            Post announcements for {university?.name || "your university"} students
          </p>
        </div>
        <Dialog
          open={isOpen}
          onOpenChange={(open) => {
            setIsOpen(open)
            if (!open) {
              setFormData({ title: "", content: "" })
            }
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="h-4 w-4 mr-2" />
              Post Notice
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Post New Notice</DialogTitle>
              <DialogDescription>Create an announcement for students at your university</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Notice Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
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
      </div>

      <div className="space-y-4">
        {notices.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No notices posted yet. Create your first notice!
            </CardContent>
          </Card>
        ) : (
          notices.map((notice) => (
            <Card key={notice.id}>
              <CardHeader>
                <CardTitle>{notice.title}</CardTitle>
                <CardDescription>
                  Posted by {notice.postedByName} • {new Date(notice.createdAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{notice.content}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
