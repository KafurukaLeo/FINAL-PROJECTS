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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Book, University } from "@/lib/db"
import { PlusCircle, Edit, Trash2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export function BookManagement() {
  const { user } = useAuth()
  const [books, setBooks] = useState<Book[]>([])
  const [universities, setUniversities] = useState<University[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    isbn: "",
    summary: "",
    coverImage: "",
    universityId: "",
    pdfUrl: "",
  })
  const [pdfFile, setPdfFile] = useState<File | null>(null)

  const hasPermission = (permission: string) => {
    // Allow all permissions for admin users
    if (user?.role === "admin") return true
    return user?.permissions?.includes(permission) || false
  }

  useEffect(() => {
    fetchBooks()
    fetchUniversities()
  }, [])

  const fetchBooks = async () => {
    try {
      const response = await fetch("/api/books")
      const data = await response.json()
      setBooks(data)
    } catch (error) {
      console.error("Failed to fetch books:", error)
      setBooks([])
    }
  }

  const fetchUniversities = async () => {
    const response = await fetch("/api/universities")
    const data = await response.json()
    setUniversities(data)
  }

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage("")

    const method = editingBook ? "PUT" : "POST"
    const targetUrl = editingBook ? `/api/books/${editingBook.id}` : "/api/books"

    // Validate required fields before sending
    if (!formData.title.trim() || !formData.author.trim() || !formData.isbn.trim()) {
      setErrorMessage("Title, author, and ISBN are required")
      return
    }

    if (!formData.universityId) {
      setErrorMessage("Please select a university")
      return
    }

    try {
      const token = localStorage.getItem("token")
      
      let res
      if (pdfFile) {
        const payload = new FormData()
        payload.append("title", formData.title)
        payload.append("author", formData.author)
        payload.append("isbn", formData.isbn)
        payload.append("summary", formData.summary)
        payload.append("coverImage", formData.coverImage)
        payload.append("universityId", String(formData.universityId))
        payload.append("uploadedBy", String(user?.id ?? ""))
        payload.append("pdfFile", pdfFile)

        res = await fetch(targetUrl, {
          method,
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: payload,
        })
      } else {
        res = await fetch(targetUrl, {
          method,
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            title: formData.title,
            author: formData.author,
            isbn: formData.isbn,
            summary: formData.summary,
            coverImage: formData.coverImage,
            universityId: formData.universityId,
            uploadedBy: user?.id,
            pdfUrl: formData.pdfUrl,
          }),
        })
      }

      const text = await res.text()
      let data
      try {
        data = JSON.parse(text)
      } catch {
        setErrorMessage(`Invalid response: ${text.substring(0, 100)}`)
        return
      }

      if (!res.ok) {
        console.error("API Error:", res.status, data)
        setErrorMessage(data.message || `Failed to save book (status: ${res.status})`)
        return
      }

      // Success
      setIsOpen(false)
      setEditingBook(null)
      setFormData({
        title: "",
        author: "",
        isbn: "",
        summary: "",
        coverImage: "",
        universityId: "",
        pdfUrl: "",
      })
      setPdfFile(null)
      fetchBooks()
    } catch (error) {
      console.error(error)
      setErrorMessage("An error occurred while saving the book")
    }
  }
  const handleEdit = (book: Book) => {
    setEditingBook(book)
    setFormData({
      title: book.title || "",
      author: book.author || "",
      isbn: book.isbn || "",
      summary: book.summary || "",
      coverImage: book.coverImage || "",
      universityId: book.universityId || "",
      pdfUrl: book.pdfUrl || "",
    })
    setPdfFile(null)
    setIsOpen(true)
  }

  const handleDelete = async (id: string | number) => {
    const confirmDelete = confirm("Are you sure you want to delete this book?")
    if (!confirmDelete) return

    try {
      const token = localStorage.getItem("token")
      await fetch(
        `/api/books/${id}`,
        {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      )

      fetchBooks() // refresh list
    } catch (error) {
      console.error("Delete failed:", error)
    }
  }
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Book Management</h2>
          <p className="text-muted-foreground">Add and manage books in the central library system</p>
        </div>
        <Dialog
          open={isOpen}
          onOpenChange={(open) => {
            setIsOpen(open)
            if (!open) {
              setEditingBook(null)
              setFormData({
                title: "",
                author: "",
                isbn: "",
                summary: "",
                coverImage: "",
                universityId: "",
                pdfUrl: "",
              })
            }
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="h-4 w-4 mr-2" />
              Add Book
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBook ? "Edit Book" : "Add New Book"}</DialogTitle>
              <DialogDescription>
                {editingBook ? "Update book information" : "Add a new book to the central library system"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">Book Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="author">Author</Label>
                  <Input
                    id="author"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="isbn">ISBN</Label>
                  <Input
                    id="isbn"
                    value={formData.isbn}
                    onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="university">University</Label>
                  <Select
                    value={formData.universityId}
                    onValueChange={(value) => setFormData({ ...formData, universityId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select university" />
                    </SelectTrigger>
                    <SelectContent>
                      {universities.map((uni) => (
                        <SelectItem key={uni.id} value={String(uni.id)}>
                          {uni.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="summary">Summary</Label>
                <Textarea
                  id="summary"
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="coverImage">Cover Image URL</Label>
                <Input
                  id="coverImage"
                  type="text"
                  placeholder="https://example.com/cover.jpg or data:image/jpeg;base64,..."
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pdfFile">Upload PDF</Label>
                <Input
                  id="pdfFile"
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                />
              </div>
              {errorMessage && (
                <p className="bg-red-100 text-red-600 p-2 rounded text-sm">
                  {errorMessage}
                </p>
              )}
              <Button type="submit" className="w-full">
                {editingBook ? "Update Book" : "Add Book"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => (
          <Card key={book.id}>
            <CardHeader>
              <div className="flex gap-3">
                <img
                  src={book.coverImage || "/placeholder.svg"}
                  alt={book.title}
                  className="w-16 h-24 object-cover rounded"
                />
                <div className="flex-1">
                  <CardTitle className="text-base line-clamp-2">{book.title}</CardTitle>
                  <CardDescription className="text-sm">{book.author}</CardDescription>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(book)}>
                    <Edit className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(book.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-2">{book.summary}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
