"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { User } from "@supabase/supabase-js"
import { Plus, Clock, CheckCircle, AlertCircle, Briefcase, FileText, Loader2, Shield, Sparkles, XCircle } from "lucide-react"
import { track } from "@/lib/analytics"
import {
  PROVIDER_COMPLETE,
  PROVIDER_START,
  REQUEST_COMPLETE,
  REQUEST_START,
} from "@/lib/analytics-events"
import { isOpenJobStatus, jobStatusLabel, JOB_STATUS } from "@/lib/job-status"

interface Profile {
  id: string
  full_name: string | null
  verification_status: string
  /** Present when the user has uploaded a verification clip */
  verification_video_path?: string | null
  is_provider: boolean
  is_admin?: boolean | null
  provider_skills: string | null
  provider_description: string | null
  provider_city: string | null
}

interface Request {
  id: string
  title: string
  description: string
  city: string | null
  budget: string | null
  status: string
  created_at: string
}

interface DashboardContentProps {
  user: User
  profile: Profile | null
  requests: Request[]
}

/** Stable calendar date for SSR + hydration (avoids locale mismatch). */
function formatRequestDate(iso: string): string {
  const d = new Date(iso)
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, "0")
  const day = String(d.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function DashboardContent({ user, profile, requests }: DashboardContentProps) {
  const router = useRouter()
  const [localRequests, setLocalRequests] = useState<Request[]>(requests)

  useEffect(() => {
    setLocalRequests(requests)
  }, [requests])

  const [activeTab, setActiveTab] = useState("overview")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Request form
  const [requestTitle, setRequestTitle] = useState("")
  const [requestDescription, setRequestDescription] = useState("")
  const [requestCity, setRequestCity] = useState("")
  const [requestBudget, setRequestBudget] = useState("")

  // Provider form
  const [providerSkills, setProviderSkills] = useState(profile?.provider_skills || "")
  const [providerDescription, setProviderDescription] = useState(profile?.provider_description || "")
  const [providerCity, setProviderCity] = useState(profile?.provider_city || "")

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    if (value === "request") void track(REQUEST_START)
    if (value === "provider" && !profile?.is_provider) void track(PROVIDER_START)
  }

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setIsSubmitting(true)

    try {
      const supabase = createClient()
      const { data: newRequest, error } = await supabase
        .from("requests")
        .insert({
          user_id: user.id,
          title: requestTitle,
          description: requestDescription,
          city: requestCity.trim(),
          budget: requestBudget || null,
        })
        .select("id, title, description, city, budget, status, created_at")
        .single()

      if (error) {
        setError(error.message)
        return
      }

      void track(REQUEST_COMPLETE)
      setSuccess("Your request has been submitted! We'll match you with a provider soon.")
      setRequestTitle("")
      setRequestDescription("")
      setRequestCity("")
      setRequestBudget("")
      if (newRequest) {
        setLocalRequests((prev) => [newRequest as Request, ...prev])
      }
    } catch {
      setError("Failed to submit request")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBecomeProvider = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setIsSubmitting(true)

    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("profiles")
        .update({
          is_provider: true,
          provider_skills: providerSkills,
          provider_description: providerDescription,
          provider_city: providerCity.trim(),
        })
        .eq("id", user.id)

      if (error) {
        setError(error.message)
        return
      }

      if (!profile?.is_provider) void track(PROVIDER_COMPLETE)
      setSuccess("You're now registered as a provider! We'll reach out when we have matching requests.")
      router.refresh()
    } catch {
      setError("Failed to update profile")
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const label = jobStatusLabel(status)
    switch (status) {
      case JOB_STATUS.PUBLISHED:
      case JOB_STATUS.LEGACY_PENDING:
      case JOB_STATUS.DRAFT:
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" /> {label}</Badge>
      case JOB_STATUS.MATCHED:
        return <Badge className="bg-primary"><Sparkles className="h-3 w-3 mr-1" /> {label}</Badge>
      case JOB_STATUS.SCHEDULED:
      case JOB_STATUS.IN_PROGRESS:
        return <Badge variant="outline" className="border-primary/50 text-primary">{label}</Badge>
      case JOB_STATUS.COMPLETED:
        return <Badge variant="outline" className="border-green-500 text-green-600"><CheckCircle className="h-3 w-3 mr-1" /> {label}</Badge>
      case JOB_STATUS.CANCELLED:
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" /> {label}</Badge>
      default:
        return <Badge variant="outline">{label}</Badge>
    }
  }

  const getVerificationBadge = () => {
    switch (profile?.verification_status) {
      case "verified":
        return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" /> Verified</Badge>
      case "rejected":
        return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" /> Rejected</Badge>
      default:
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" /> Pending Verification</Badge>
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome{profile?.full_name ? `, ${profile.full_name}` : ""}!
          </h1>
          <div className="flex items-center gap-2 mt-2">
            {getVerificationBadge()}
            {profile?.is_provider && (
              <Badge variant="outline" className="border-primary text-primary">
                <Briefcase className="h-3 w-3 mr-1" /> Provider
              </Badge>
            )}
            {profile?.is_admin && (
              <Badge variant="outline" className="border-amber-500 text-amber-600">
                <Shield className="h-3 w-3 mr-1" /> Admin
              </Badge>
            )}
          </div>
        </div>
        {profile?.is_admin && (
          <Link href="/admin/queue">
            <Button variant="outline" className="border-amber-500 text-amber-700 hover:bg-amber-50">
              <Shield className="mr-2 h-4 w-4" />
              Open Admin Console
            </Button>
          </Link>
        )}
      </div>

      {/* Need verification video (e.g. signed up with email confirmation before recording) */}
      {profile?.verification_status === "pending" && !profile?.verification_video_path && (
        <Alert className="border-amber-500/40 bg-amber-500/5">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-foreground">
            <span className="font-medium">Record your verification video</span> to finish joining the community.{" "}
            <Link href="/auth/verify-video" className="text-primary font-medium underline">
              Open video verification
            </Link>
          </AlertDescription>
        </Alert>
      )}

      {/* Verification in queue */}
      {profile?.verification_status === "pending" && profile?.verification_video_path && (
        <Alert className="border-primary/30 bg-primary/5">
          <Clock className="h-4 w-4 text-primary" />
          <AlertDescription className="text-foreground">
            Your verification is being reviewed. You can still explore the platform while we verify your account.
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="request">Submit Request</TabsTrigger>
          <TabsTrigger value="provider">Become Provider</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={() => handleTabChange("request")} 
                  className="w-full justify-start"
                  variant="outline"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Submit a New Request
                </Button>
                {!profile?.is_provider && (
                  <Button 
                    onClick={() => handleTabChange("provider")} 
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <Briefcase className="mr-2 h-4 w-4" />
                    Become a Provider
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-accent/50 rounded-xl">
                    <p className="text-3xl font-bold text-primary">{localRequests.length}</p>
                    <p className="text-sm text-muted-foreground">Total Requests</p>
                  </div>
                  <div className="text-center p-4 bg-accent/50 rounded-xl">
                    <p className="text-3xl font-bold text-primary">
                      {localRequests.filter(r => isOpenJobStatus(r.status)).length}
                    </p>
                    <p className="text-sm text-muted-foreground">Open</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Requests */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Your Requests
              </CardTitle>
              <CardDescription>Track the status of your submitted requests</CardDescription>
            </CardHeader>
            <CardContent>
              {localRequests.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">You haven&apos;t submitted any requests yet</p>
                  <Button onClick={() => handleTabChange("request")}>
                    <Plus className="mr-2 h-4 w-4" />
                    Submit Your First Request
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {localRequests.map((request) => (
                    <div 
                      key={request.id} 
                      className="border border-border rounded-xl p-4 hover:border-primary/30 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold">{request.title}</h3>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {request.description}
                          </p>
                          {request.city && (
                            <p className="text-sm text-muted-foreground mt-2">City: {request.city}</p>
                          )}
                          {request.budget && (
                            <p className="text-sm text-primary mt-2">Budget: {request.budget}</p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          {getStatusBadge(request.status)}
                          <span className="text-xs text-muted-foreground">
                            {formatRequestDate(request.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Submit Request Tab */}
        <TabsContent value="request">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Submit a Request
              </CardTitle>
              <CardDescription>
                Tell us what you need help with. We&apos;ll match you with a trusted provider from our community.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {success && (
                <Alert className="mb-4 border-green-500/30 bg-green-500/5">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-600">{success}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleSubmitRequest} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="requestTitle">What do you need help with?</Label>
                  <Input
                    id="requestTitle"
                    placeholder="e.g., Website design, Legal advice, Photography..."
                    value={requestTitle}
                    onChange={(e) => setRequestTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requestDescription">Describe your request in detail</Label>
                  <Textarea
                    id="requestDescription"
                    placeholder="Tell us more about what you need, any specific requirements, timeline, etc."
                    value={requestDescription}
                    onChange={(e) => setRequestDescription(e.target.value)}
                    className="min-h-32"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requestCity">City</Label>
                  <Input
                    id="requestCity"
                    placeholder="Where do you need this service?"
                    value={requestCity}
                    onChange={(e) => setRequestCity(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requestBudget">Budget (optional)</Label>
                  <Input
                    id="requestBudget"
                    placeholder="e.g., $50-100, Negotiable, etc."
                    value={requestBudget}
                    onChange={(e) => setRequestBudget(e.target.value)}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Submit Request
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Become Provider Tab */}
        <TabsContent value="provider">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                {profile?.is_provider ? "Your Provider Profile" : "Become a Provider"}
              </CardTitle>
              <CardDescription>
                {profile?.is_provider 
                  ? "Update your provider profile and skills"
                  : "Share your skills and help other women in our community"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {success && (
                <Alert className="mb-4 border-green-500/30 bg-green-500/5">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-600">{success}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleBecomeProvider} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="providerSkills">Your Skills</Label>
                  <Input
                    id="providerSkills"
                    placeholder="e.g., Web Design, Photography, Coaching, Legal..."
                    value={providerSkills}
                    onChange={(e) => setProviderSkills(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="providerCity">City</Label>
                  <Input
                    id="providerCity"
                    placeholder="Where are you based?"
                    value={providerCity}
                    onChange={(e) => setProviderCity(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="providerDescription">Tell us about yourself</Label>
                  <Textarea
                    id="providerDescription"
                    placeholder="Describe your experience, what services you offer, your availability, etc."
                    value={providerDescription}
                    onChange={(e) => setProviderDescription(e.target.value)}
                    className="min-h-32"
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : profile?.is_provider ? (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Update Profile
                    </>
                  ) : (
                    <>
                      <Briefcase className="mr-2 h-4 w-4" />
                      Register as Provider
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
