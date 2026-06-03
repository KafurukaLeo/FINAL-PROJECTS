"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Building2, Users, Shield, BookOpen, Megaphone, FileText, LogOut, Home, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"

interface SidebarProps {
  role: "admin" | "staff"
  isOpen: boolean
  onClose: () => void
}

export function DashboardSidebar({ role, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()
  const { logout, user } = useAuth()

  const adminLinks = [
    { href: "/admin", label: "Dashboard", icon: Home },
    { href: "/admin/universities", label: "Universities", icon: Building2 },
    { href: "/admin/users", label: "Users", icon: Users },
    // { href: "/admin/roles", label: "Roles", icon: Shield },
    { href: "/admin/books", label: "Books", icon: BookOpen },
    { href: "/admin/reports", label: "Reports", icon: FileText },
  ]

  const staffLinks = [
    { href: "/staff", label: "Dashboard", icon: Home },
    { href: "/staff/notices", label: "Notices", icon: Megaphone },
    { href: "/staff/reports", label: "Reports", icon: FileText },
  ]

  const links = role === "admin" ? adminLinks : staffLinks

  const SidebarContent = () => (
    <>
      <div className="p-4 lg:p-6 border-b">
        <h2 className="text-lg font-semibold">{role === "admin" ? "Admin Panel" : "Staff Panel"}</h2>
        <p className="text-sm text-muted-foreground">Inter University Library</p>
        <div className="mt-3 pt-3 border-t">
          <p className="text-xs font-medium truncate">{user?.name}</p>
          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
        </div>
      </div>

      <nav className="flex-1 p-3 lg:p-4 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = pathname === link.href
          return (
            <Link key={link.href} href={link.href} onClick={onClose}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={cn("w-full justify-start gap-2 lg:gap-3 h-9 lg:h-10", isActive && "bg-secondary")}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{link.label}</span>
              </Button>
            </Link>
          )
        })}
      </nav>

      <div className="p-3 lg:p-4 border-t space-y-1">
        <Link href="/profile" onClick={onClose}>
          <Button variant="ghost" className="w-full justify-start gap-2 lg:gap-3 h-9 lg:h-10">
            <User className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">Profile</span>
          </Button>
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 lg:gap-3 h-9 lg:h-10 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={logout}
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          <span className="truncate">Logout</span>
        </Button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose}>
          <div
            className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex flex-col h-full bg-card border-r w-64 fixed left-0 top-0 bottom-0 z-30">
        <SidebarContent />
      </div>
    </>
  )
}
