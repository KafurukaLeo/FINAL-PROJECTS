"use client"

import type React from "react"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Share2, BookOpen, User, Hash, AlertCircle } from "lucide-react"
import type { Book } from "@/lib/db"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function BookSearch() {
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [books, setBooks] = useState<Book[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [error, setError] = useState("")

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()

    // Reset error
    setError("")

    // Validate search query
    if (!searchQuery.trim()) {
      setError("Please enter a search term")
      return
    }

    if (searchQuery.trim().length < 2) {
      setError("Search term must be at least 2 characters long")
      return
    }

    setIsSearching(true)
    setHasSearched(true)

    try {
      const response = await fetch(`/api/books?query=${encodeURIComponent(searchQuery)}`)
      const data = await response.json()
      setBooks(data)
    } catch (error) {
      console.error("Search failed:", error)
      setError("Failed to search. Please try again.")
    } finally {
      setIsSearching(false)
    }
  }

  const canShareBooks = user?.permissions?.includes("share_books")

  return (
    <div className="space-y-8">
      {!hasSearched ? (
        // Expanded search form (before search)
        <Card className="border-2 overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5">
          <div className="p-8 md:p-12">
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 backdrop-blur-sm mb-2">
                  <BookOpen className="h-10 w-10 text-primary" />
                </div>
                <h2 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  Discover Knowledge
                </h2>
                <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto">
                  Search through thousands of books across multiple university libraries
                </p>
              </div>

              <form onSubmit={handleSearch} className="space-y-4">
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground z-10" />
                    <Input
                      type="text"
                      placeholder="Search by title, author, ISBN, or keywords..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value)
                        setError("")
                      }}
                      className="pl-16 pr-6 h-16 text-lg border-2 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/50 bg-background/80 backdrop-blur-sm"
                    />
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSearching}
                    className="flex-1 h-14 text-base font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
                  >
                    <Search className="h-5 w-5 mr-2" />
                    {isSearching ? "Searching..." : "Search Books"}
                  </Button>
                  {canShareBooks && (
                    <Link href="/share-book" className="sm:w-auto flex-1 sm:flex-none">
                      <Button
                        type="button"
                        size="lg"
                        variant="outline"
                        className="w-full h-14 text-base font-semibold rounded-xl border-2 gap-2 hover:bg-primary/5 bg-transparent"
                      >
                        <Share2 className="h-5 w-5" />
                        Share a Book
                      </Button>
                    </Link>
                  )}
                </div>
              </form>

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground text-center font-medium">Popular searches:</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {[
                    { term: "Computer Science", icon: "💻" },
                    { term: "Mathematics", icon: "📐" },
                    { term: "Physics", icon: "⚛️" },
                    { term: "Engineering", icon: "⚙️" },
                    { term: "Biology", icon: "🧬" },
                    { term: "Chemistry", icon: "🧪" },
                  ].map(({ term, icon }) => (
                    <Button
                      key={term}
                      variant="secondary"
                      size="sm"
                      className="h-9 px-4 rounded-full text-sm font-medium hover:scale-105 transition-transform"
                      onClick={() => {
                        setSearchQuery(term)
                        setError("")
                      }}
                    >
                      <span className="mr-1.5">{icon}</span>
                      {term}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        // Compact search form (after search)
        <Card className="border-2">
          <CardContent className="p-4">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by title, author, ISBN..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setError("")
                  }}
                  className="pl-10 h-11"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isSearching} className="h-11 px-6">
                  <Search className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">{isSearching ? "Searching..." : "Search"}</span>
                </Button>
                {canShareBooks && (
                  <Link href="/share-book">
                    <Button type="button" variant="outline" className="h-11 px-4 bg-transparent">
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </Link>
                )}
              </div>
            </form>
            {error && (
              <Alert variant="destructive" className="mt-3">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {hasSearched && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">
                {books.length > 0 ? `Found ${books.length} ${books.length === 1 ? "book" : "books"}` : "No books found"}
              </h2>
              {searchQuery && (
                <p className="text-muted-foreground mt-1">
                  Results for <span className="font-medium text-foreground">&quot;{searchQuery}&quot;</span>
                </p>
              )}
            </div>
          </div>

          {books.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {books.map((book) => (
                <Link key={book.id} href={`/books/${book.id}`}>
                  <Card className="h-full hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer group">
                    <CardHeader className="space-y-4">
                      <div className="flex gap-4">
                        <div className="relative flex-shrink-0">
                          <img
                            src={book.coverImage || "/placeholder.svg?height=140&width=100"}
                            alt={book.title}
                            className="w-24 h-32 object-cover rounded-md border-2 group-hover:border-primary/50 transition-colors"
                          />
                          <Badge className="absolute -top-2 -right-2 shadow-md">{book.category || "General"}</Badge>
                        </div>
                        <div className="flex-1 min-w-0 space-y-2">
                          <CardTitle className="text-base line-clamp-2 group-hover:text-primary transition-colors">
                            {book.title}
                          </CardTitle>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <User className="h-3.5 w-3.5" />
                              <span className="truncate">{book.author}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Hash className="h-3 w-3" />
                              <span>{book.isbn}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {book.summary || "No description available"}
                      </p>
                      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Click to view details</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="p-12">
              <div className="text-center space-y-3">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-2">
                  <Search className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold">No results found</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Try adjusting your search terms or browse our collection by category
                </p>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
