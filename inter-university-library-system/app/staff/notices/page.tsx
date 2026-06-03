"use client"

import { useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { StaffNoticeManagement } from "@/components/staff/notice-management"

export default function NoticesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <div className="flex h-screen bg-background overflow-hidden">
        <DashboardSidebar role="staff" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col lg:ml-64 overflow-hidden">
          <DashboardNavbar
            title="Notice Management"
            description="Create and manage university notices"
            onMenuClick={() => setSidebarOpen(true)}
          />

          <div className="flex-1 overflow-auto">
            <div className="container mx-auto py-6 px-4 lg:py-8 lg:px-6">
              <StaffNoticeManagement />
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
