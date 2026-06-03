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
import { PlusCircle, Edit, Trash2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export function UniversityManagement() {
  const { user } = useAuth()
  const [universities, setUniversities] = useState<University[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingUniversity, setEditingUniversity] = useState<University | null>(null)
  const [deletingUniversity, setDeletingUniversity] = useState<University | null>(null)
  const [error, setError] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    registrationCode: "",
    logo: "",
    primaryColor: "#3b82f6",
    location: "Kigali",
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
    setError("")

    if (!formData.name || !formData.name.trim()) {
      setError("University name is required")
      return
    }

    if (!formData.registrationCode || !formData.registrationCode.trim()) {
      setError("Registration code is required (numeric code like 00112)")
      return
    }

    if (!formData.location || formData.location.trim().toLowerCase() !== "kigali") {
      setError("Registration restricted: Only universities located in Kigali City are allowed to register in the system.")
      return
    }

    const endpointBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    const method = editingUniversity ? "PUT" : "POST"
    const targetUrl = editingUniversity ? `${endpointBase}/universities/${editingUniversity.id}` : `${endpointBase}/universities`

    try {
      const response = await fetch(targetUrl, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          registrationCode: formData.registrationCode,
          logo: formData.logo,
          primarycolor: formData.primaryColor,
          location: formData.location.trim(),
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || "Failed to save university")
      }

      setIsOpen(false)
      setEditingUniversity(null)
      setFormData({ name: "", registrationCode: "", logo: "", primaryColor: "#3b82f6", location: "Kigali" })
      fetchUniversities()
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    }
  }

  const handleEdit = (university: University) => {
    setEditingUniversity(university)
    setFormData({
      name: university.name || "",
      registrationCode: university.registrationCode || "",
      logo: university.logo || "",
      primaryColor: university.primaryColor || "#3b82f6",
      location: university.location || "Kigali",
    })
    setError("")
    setIsOpen(true)
  }

  const handleDelete = async (university: University) => {
    setDeletingUniversity(university)
  }

  const confirmDelete = async () => {
    if (!deletingUniversity) return

    setIsDeleting(true)
    setError("")

    try {
      const endpointBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
      const token = user?.token || localStorage.getItem("token")

      const response = await fetch(`${endpointBase}/universities/${deletingUniversity.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || "Failed to delete university")
      }

      setDeletingUniversity(null)
      fetchUniversities()
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred while deleting")
      console.error("Delete error:", err)
    } finally {
      setIsDeleting(false)
    }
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
            setError("")
            if (!open) {
              setEditingUniversity(null)
              setFormData({ name: "", registrationCode: "", logo: "", primaryColor: "#3b82f6", location: "Kigali" })
            }
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="h-4 w-4 mr-2" />
              Register University
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingUniversity ? "Edit University" : "Register New University"}</DialogTitle>
              <DialogDescription>
                {editingUniversity ? "Update university information" : "Register a new Kigali university in the system"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md border border-destructive/20 mb-2">
                  {error}
                </div>
              )}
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
                <Label htmlFor="code">Registration Code (Numeric - e.g. 00112)</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="00112"
                  value={formData.registrationCode}
                  onChange={(e) => setFormData({ ...formData, registrationCode: e.target.value })}
                  maxLength="10"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Unique identifier for this Kigali university. Students will use this code to verify university.
                </p>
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
                <Label htmlFor="location">Location / City</Label>
                <Input
                  id="location"
                  placeholder="e.g. Kigali"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  The case study is Kigali City Universities. Registrations outside Kigali City are not allowed.
                </p>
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
                {editingUniversity ? "Update University" : "Register University"}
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
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(university)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleDelete(university)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: university.primaryColor }} />
                  {university.primaryColor}
                </div>
                {university.location && (
                  <span className="text-xs font-semibold px-2 py-1 bg-muted rounded-full text-muted-foreground">
                    📍 {university.location}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={!!deletingUniversity} onOpenChange={(open) => {
        if (!open) setDeletingUniversity(null)
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete University</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deletingUniversity?.name}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md border border-destructive/20">
              {error}
            </div>
          )}
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
