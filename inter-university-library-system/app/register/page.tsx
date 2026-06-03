"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import type { University } from "@/lib/db"

export default function RegisterPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [registrationCode, setRegistrationCode] = useState("")
  const [universityId, setUniversityId] = useState("")
  const [verifiedUniversity, setVerifiedUniversity] = useState<University | null>(null)
  const [universities, setUniversities] = useState<University[]>([])
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [codeVerified, setCodeVerified] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchUniversities()
  }, [])

  const fetchUniversities = async () => {
    try {
      const response = await fetch("/api/universities")
      const data = await response.json()
      setUniversities(data)
    } catch (err) {
      console.error("Failed to fetch universities:", err)
    }
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    if (!registrationCode || !registrationCode.trim()) {
      setError("Please enter a registration code")
      return
    }

    setIsVerifying(true)

    try {
      const response = await fetch("/api/universities/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationCode: registrationCode.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Invalid registration code")
      }

      setVerifiedUniversity(data.university)
      setUniversityId(String(data.university.id))
      setCodeVerified(true)
      setSuccess("Registration code verified! Your university has been confirmed.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Code verification failed")
      setCodeVerified(false)
    } finally {
      setIsVerifying(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!codeVerified) {
      setError("Please verify your university registration code first")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (!universityId) {
      setError("Please select a university")
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, universityId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Registration failed")
      }

      setSuccess(data.message)
      setTimeout(() => {
        router.push("/login")
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="text-4xl font-bold text-primary">IUL</div>
          </div>
          <CardTitle className="text-2xl font-semibold">Create your account</CardTitle>
          <CardDescription>to continue to Inter University Library</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Step 1: Verify Registration Code */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-blue-900 mb-3">Step 1: Verify Your University</h3>
              <p className="text-sm text-blue-800 mb-3">
                Enter your university's registration code to verify you belong to a legitimate Kigali City university.
              </p>
              <div className="space-y-2">
                <Input
                  type="text"
                  placeholder="Enter your university's registration code (e.g., 00112)"
                  value={registrationCode}
                  onChange={(e) => setRegistrationCode(e.target.value)}
                  disabled={codeVerified}
                  className="h-12"
                />
              </div>
              {codeVerified && verifiedUniversity && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-sm font-medium text-green-900">✓ Verified: {verifiedUniversity.name}</p>
                  <p className="text-xs text-green-800">Registration code confirmed</p>
                </div>
              )}
              <Button 
                type="button"
                onClick={handleVerifyCode}
                disabled={codeVerified || isVerifying}
                className="w-full mt-2 h-10"
                variant={codeVerified ? "outline" : "default"}
              >
                {isVerifying ? "Verifying..." : codeVerified ? "Code Verified ✓" : "Verify Code"}
              </Button>
            </div>

            {/* Step 2: Registration Form - only show after code verification */}
            {codeVerified ? (
              <>
                <div className="bg-green-50 border border-green-200 rounded-lg p-2 mb-4">
                  <p className="text-sm text-green-800">✓ You can now complete your registration</p>
                </div>
                <div className="space-y-2">
                  <Input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-12"
                  />
                </div>
                <div className="bg-gray-50 border rounded-lg p-3 mb-4">
                  <p className="text-sm font-medium text-gray-700">Your University</p>
                  <p className="text-base font-semibold text-primary">{verifiedUniversity?.name}</p>
                </div>
                <div className="space-y-2">
                  <Input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Input
                    type="password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="h-12"
                  />
                </div>

                {error && (
                  <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md border border-destructive/20">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="bg-accent/10 text-accent text-sm p-3 rounded-md border border-accent/20">{success}</div>
                )}

                <Button type="submit" className="w-full h-12" disabled={isLoading}>
                  {isLoading ? "Creating account..." : "Create account"}
                </Button>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Verify your registration code above to continue</p>
              </div>
            )}

            {error && !codeVerified && (
              <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md border border-destructive/20">
                {error}
              </div>
            )}

            {success && !codeVerified && (
              <div className="bg-accent/10 text-accent text-sm p-3 rounded-md border border-accent/20">{success}</div>
            )}

            <div className="text-center text-sm text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link href="/login" className="text-primary hover:underline">
                Sign in
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
