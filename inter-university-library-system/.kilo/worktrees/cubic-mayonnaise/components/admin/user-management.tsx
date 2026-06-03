"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import type { User, Role } from "@/lib/db"
import { Switch } from "@/components/ui/switch"

interface UserWithUniversity extends Omit<User, "password"> {
  universityName?: string
}

export function UserManagement() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<UserWithUniversity[]>([])
  const [universities, setUniversities] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<UserWithUniversity | null>(null)
  const [editRole, setEditRole] = useState("")
  const [editStatus, setEditStatus] = useState(false)
  const hasPermission = (permission: string) => {
    // Allow all permissions for admin users
    if (currentUser?.role === "admin") return true
    return currentUser?.permissions?.includes(permission) || false
  }

  useEffect(() => {
    fetchUsers()
    fetchUniversities()
  }, [])

  const fetchUsers = async () => {
    const response = await fetch("/api/users")
    const data = await response.json()
    setUsers(data)
  }

  const fetchUniversities = async () => {
    const response = await fetch("/api/universities")
    const data = await response.json()
    setUniversities(data)
  }


  const handleRoleChange = async (userId: string, roleName: string) => {
    setLoadingId(userId)
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: roleName }),
      })

      if (!res.ok) throw new Error("Failed")

      await fetchUsers()
    } catch (error) {
      console.error("Role update failed:", error)
    } finally {
      setLoadingId(null)
    }
  }
  const handleActivationToggle = async (userId: string, isActive: boolean) => {
    setLoadingId(userId)
    try {
      const res = await fetch(`/api/users/status/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      })

      if (!res.ok) throw new Error("Failed")

      await fetchUsers()
    } catch (error) {
      console.error("Status update failed:", error)
    } finally {
      setLoadingId(null)
    }
  }
  const getUserUniversityName = (universityId: string | null) => {
    if (!universityId) return "No University"
    const uni = universities.find((u) => u.id === universityId)
    return uni?.name || "Unknown"
  }
  const updateRoleFromCard = async (userId: string, role: string) => {
    setLoadingId(userId)
    try {
      await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      })

      await fetchUsers()
    } finally {
      setLoadingId(null)
    }
  }

  const updateStatusFromCard = async (userId: string, isActive: boolean) => {
    setLoadingId(userId)
    try {
      await fetch(`/api/users/status/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      })

      await fetchUsers()
    } finally {
      setLoadingId(null)
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (!hasPermission("manage_users")) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 mx-auto text-muted-foreground">👤</div>
          <h3 className="font-semibold text-lg">Access Denied</h3>
          <p className="text-muted-foreground">You don't have permission to manage users</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">User Management</h2>
        <p className="text-muted-foreground">Manage users, assign roles, and control access</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users ({filteredUsers.length})</CardTitle>
          <CardDescription>Manage user roles and account status</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>University</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Change Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow
                  key={user.id}
                  onClick={() => {
                    setSelectedUser(user)
                    setEditRole(user.role)
                    setEditStatus(user.isActive)
                  }}
                  className="cursor-pointer hover:bg-muted"
                >
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {getUserUniversityName(user.universityId)}
                  </TableCell>
                  <TableCell>{user.role}</TableCell>
                  <TableCell>
                    <Select
                      value={user.role || ""}
                      onValueChange={(role) => handleRoleChange(user.id, role)}
                      disabled={user.id === currentUser?.id || loadingId === user.id}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="student">Student</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.isActive ? "default" : "secondary"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={user.isActive}
                      onCheckedChange={(checked) => handleActivationToggle(user.id, checked)}
                      disabled={user.id === currentUser?.id || loadingId === user.id}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {selectedUser && (
            <>
              {/* Background overlay */}
              <div
                className="fixed inset-0 bg-black/50 z-40"
                onClick={() => setSelectedUser(null)}
              />

              {/* Floating card */}
              <div className="fixed inset-0 flex items-center justify-center z-50">
                <Card className="w-full max-w-md shadow-xl">
                  <CardHeader>
                    <CardTitle>User Details</CardTitle>
                    <CardDescription>
                      Detailed information about selected user
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p><strong>Name:</strong> {selectedUser.name}</p>
                    <p><strong>Email:</strong> {selectedUser.email}</p>
                    <p><strong>University:</strong> {getUserUniversityName(selectedUser.universityId)}</p>

                    {/* ROLE EDIT */}
                    <div className="space-y-1">
                      <label className="text-sm font-medium">Role</label>
                      <Select
                        value={editRole}
                        onValueChange={(value) => {
                          setEditRole(value)
                          updateRoleFromCard(selectedUser.id, value)
                        }}
                        disabled={loadingId === selectedUser.id}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="staff">Staff</SelectItem>
                          <SelectItem value="student">Student</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* STATUS EDIT */}
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm font-medium">Active Status</span>

                      <Switch
                        checked={editStatus}
                        onCheckedChange={(value) => {
                          setEditStatus(value)
                          updateStatusFromCard(selectedUser.id, value)
                        }}
                        disabled={loadingId === selectedUser.id}
                      />
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button variant="outline" onClick={() => setSelectedUser(null)}>
                        Close
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
