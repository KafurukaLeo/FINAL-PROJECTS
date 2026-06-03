"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import type { University } from "@/lib/db"
import { PlusCircle, Edit } from "lucide-react"

export function UniversityManagement() {
  const { user } = useAuth()
  const [universities, setUniversities] = useState<University[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingUniversity, setEditingUniversity] = useState<University | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    logo: "",
    primaryColor: "#3b82f6",
  })

  const hasPermission = (permission: string) => {
    // Allow all permissions for admin users
    if (user?.role === "admin") return true
    return user?.permissions?.includes(permission) || false
  }

  useEffect(() => {
    fetchUniversities()
  }, [])

  const fetchUniversities = async () => {
    const response = await fetch("/api/universities")
    const data = await response.json()
    console.log('Fetched universities:', data)
    setUniversities(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const endpointBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    const method = editingUniversity ? "PUT" : "POST"
    const targetUrl = editingUniversity ? `${endpointBase}/universities/${editingUniversity.id}` : `${endpointBase}/universities`

    await fetch(targetUrl, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.name,
        logo: formData.logo,
        primarycolor: formData.primaryColor,
      }),
    })

    setIsOpen(false)
    setEditingUniversity(null)
    setFormData({ name: "", logo: "", primaryColor: "#3b82f6" })
    fetchUniversities()
  }

  const handleEdit = (university: University) => {
    setEditingUniversity(university)
    setFormData({
      name: university.name || "",
      logo: university.logo || "",
      primaryColor: university.primaryColor || "#3b82f6",
    })
    setIsOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Universities</h2>
          <p className="text-muted-foreground">Manage universities in the system</p>
        </div>
        <Dialog
          open={isOpen}
          onOpenChange={(open) => {
            setIsOpen(open)
            if (!open) {
              setEditingUniversity(null)
              setFormData({ name: "", logo: "", primaryColor: "#3b82f6" })
            }
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="h-4 w-4 mr-2" />
              Add University
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingUniversity ? "Edit University" : "Add New University"}</DialogTitle>
              <DialogDescription>
                {editingUniversity ? "Update university information" : "Register a new university in the system"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">University Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="logo">Logo URL</Label>
                <Input
                  id="logo"
                  type="text"
                  placeholder="https://example.com/logo.png or data:image/jpeg;base64,..."
                  value={formData.logo}
                  onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">Primary Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="color"
                    type="color"
                    value={formData.primaryColor}
                    onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                    className="w-20 h-10"
                  />
                  <Input
                    type="text"
                    value={formData.primaryColor}
                    onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                    className="flex-1"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                {editingUniversity ? "Update University" : "Add University"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {universities.map((university) => (
          <Card key={university.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: university.primaryColor }}
                  >
                    {university.logo ? (
                      <img
                        src={university.logo || "/placeholder.svg"}
                        alt={university.name}
                        className="w-full h-full object-cover rounded"
                        onError={(e) => console.log('Image failed to load:', university.logo)}
                      />
                    ) : (
                      university.name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{university.name}</CardTitle>
                    <CardDescription className="text-xs">
                      Added {new Date(university.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleEdit(university)}>
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: university.primaryColor }} />
                {university.primaryColor}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
