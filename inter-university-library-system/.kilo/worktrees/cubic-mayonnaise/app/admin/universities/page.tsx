"use client"

import { useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { UniversityManagement } from "@/components/admin/university-management"

export default function UniversitiesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="flex h-screen bg-background overflow-hidden">
        <DashboardSidebar role="admin" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col lg:ml-64 overflow-hidden">
          <DashboardNavbar
            title="University Management"
            description="Add and manage universities in the system"
            onMenuClick={() => setSidebarOpen(true)}
          />

          <div className="flex-1 overflow-auto">
            <div className="container mx-auto py-6 px-4 lg:py-8 lg:px-6">
              <UniversityManagement />
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
