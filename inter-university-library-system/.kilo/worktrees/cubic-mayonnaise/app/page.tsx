"use client"

import { AppHeader } from "@/components/app-header"
import { BookSearch } from "@/components/book-search"
import { NoticeBoard } from "@/components/notice-board"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container mx-auto py-8 px-4 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold">Inter University Library</h1>
          <p className="text-muted-foreground">Search for books across all connected universities</p>
        </div>

        <BookSearch />

        <NoticeBoard />
      </main>
    </div>
  )
}
