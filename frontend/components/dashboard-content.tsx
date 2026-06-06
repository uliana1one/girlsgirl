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
import {
  Plus, Clock, CheckCircle, AlertCircle, Briefcase, FileText,
  Loader2, Shield, Sparkles, XCircle, PlayCircle, UserCheck,
  MapPin, DollarSign,
} from "lucide-react"
import { track } from "@/lib/analytics"
import {
  PROVIDER_COMPLETE, PROVIDER_START, REQUEST_COMPLETE, REQUEST_START,
} from "@/lib/analytics-events"
import { isOpenJobStatus, jobStatusLabel, JOB_STATUS } from "@/lib/job-status"
import { JobRequestFlow } from "@/components/job-request-flow"

// ─── Domain types ─────────────────────────────────────────────────────────────

interface Profile {
  id: string
  full_name: string | null
  verification_status: string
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
  photos?: string[] | null
}

interface MatchedJobClient {
  full_name: string | null
}

interface MatchedJobRequest {
  id: string
  title: string
  description: string
  city: string | null
  budget: string | null
  status: string
  created_at: string
  user_id: string
  profiles: MatchedJobClient | null
}

export interface MatchedJob {
  id: string
  request_id: string
  requests: MatchedJobRequest | null
}

interface MatchedProvider {
  full_name: string | null
  provider_skills: string | null
}

export interface ClientMatch {
  request_id: string
  profiles: MatchedProvider | null
}

interface DashboardContentProps {
  user: User
  profile: Profile | null
  requests: Request[]
  matchedJobs: MatchedJob[]
  clientMatches: ClientMatch[]
  initialTab?: string
  preferredProviderId?: string
  preferredProviderName?: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatRequestDate(iso: string): string {
  const d = new Date(iso)
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, "0")
  const day = String(d.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function getStatusBadge(status: string) {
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

// ─── Request photos ───────────────────────────────────────────────────────────

function RequestPhotos({ paths }: { paths: string[] }) {
  const [urls, setUrls] = useState<string[]>([])

  useEffect(() => {
    if (paths.length === 0) return
    const supabase = createClient()
    Promise.all(
      paths.map(path =>
        supabase.storage.from("verifications").createSignedUrl(path, 3600)
          .then(({ data }) => data?.signedUrl ?? null)
      )
    ).then(results => setUrls(results.filter((u): u is string => Boolean(u))))
  }, [paths])

  if (urls.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {urls.map((url, i) => (
        <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={`Photo ${i + 1}`}
            className="h-20 w-20 object-cover rounded-lg border border-border hover:opacity-90 transition-opacity"
          />
        </a>
      ))}
    </div>
  )
}

// ─── Job action button ─────────────────────────────────────────────────────────

interface JobActionButtonProps {
  jobId: string
  toStatus: string
  label: string
  icon: React.ReactNode
  onSuccess: (jobId: string, newStatus: string) => void
}

function JobActionButton({ jobId, toStatus, label, icon, onSuccess }: JobActionButtonProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClick = async () => {
    setLoading(true)
    setError(null)
    try {
      const supabase = createClient()
      const { error: rpcError } = await supabase.rpc("transition_job", {
        p_job_id: jobId,
        p_to_status: toStatus,
      })
      if (rpcError) {
        setError(rpcError.message)
        return
      }
      onSuccess(jobId, toStatus)
    } catch {
      setError("Unexpected error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Button size="sm" variant="outline" disabled={loading} onClick={handleClick}>
        {loading ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : icon}
        {label}
      </Button>
      {error && (
        <p className="text-xs text-destructive mt-1" role="alert" aria-live="polite">
          {error}
        </p>
      )}
    </div>
  )
}

// ─── Provider matched-jobs section ───────────────────────────────────────────

interface ProviderJobsSectionProps {
  matchedJobs: MatchedJob[]
}

function ProviderJobsSection({ matchedJobs }: ProviderJobsSectionProps) {
  const [jobs, setJobs] = useState<MatchedJob[]>(matchedJobs)

  useEffect(() => { setJobs(matchedJobs) }, [matchedJobs])

  const handleTransition = (jobId: string, newStatus: string) => {
    setJobs(prev => prev.map(j =>
      j.requests?.id === jobId
        ? { ...j, requests: j.requests ? { ...j.requests, status: newStatus } : j.requests }
        : j
    ))
  }

  if (jobs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Briefcase className="h-5 w-5" /> Your Jobs
          </CardTitle>
          <CardDescription>Jobs matched to you will appear here.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm py-4 text-center">
            No jobs matched yet. Check back soon!
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Briefcase className="h-5 w-5" /> Your Matched Jobs
        </CardTitle>
        <CardDescription>Jobs the admin has assigned to you</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {jobs.map((match) => {
          const req = match.requests
          if (!req) return null
          const clientName = req.profiles?.full_name ?? "Client"
          const canStart = req.status === JOB_STATUS.MATCHED || req.status === JOB_STATUS.SCHEDULED
          const canComplete = req.status === JOB_STATUS.IN_PROGRESS

          return (
            <div
              key={match.id}
              className="border border-border rounded-xl p-4 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold">{req.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{req.description}</p>
                  <div className="flex flex-wrap gap-x-4 mt-2 text-sm text-muted-foreground">
                    {req.city && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {req.city}
                      </span>
                    )}
                    {req.budget && (
                      <span className="flex items-center gap-1 text-primary">
                        <DollarSign className="h-3 w-3" /> {req.budget}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <UserCheck className="h-3 w-3" /> Client: {clientName}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  {getStatusBadge(req.status)}
                  <span className="text-xs text-muted-foreground">{formatRequestDate(req.created_at)}</span>
                </div>
              </div>

              {(canStart || canComplete) && (
                <div className="mt-3 flex gap-2">
                  {canStart && (
                    <JobActionButton
                      jobId={req.id}
                      toStatus={JOB_STATUS.IN_PROGRESS}
                      label="Start job"
                      icon={<PlayCircle className="h-3 w-3 mr-1" />}
                      onSuccess={handleTransition}
                    />
                  )}
                  {canComplete && (
                    <JobActionButton
                      jobId={req.id}
                      toStatus={JOB_STATUS.COMPLETED}
                      label="Mark complete"
                      icon={<CheckCircle className="h-3 w-3 mr-1" />}
                      onSuccess={handleTransition}
                    />
                  )}
                </div>
              )}
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

// ─── Main dashboard component ─────────────────────────────────────────────────

export function DashboardContent({
  user, profile, requests, matchedJobs, clientMatches,
  initialTab, preferredProviderId, preferredProviderName,
}: DashboardContentProps) {
  const router = useRouter()
  const [localRequests, setLocalRequests] = useState<Request[]>(requests)

  useEffect(() => { setLocalRequests(requests) }, [requests])

  const [activeTab, setActiveTab] = useState(initialTab ?? "overview")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Client: optimistic status updates from job action buttons
  const [requestStatuses, setRequestStatuses] = useState<Record<string, string>>({})

  // Provider form
  const [providerSkills, setProviderSkills] = useState(profile?.provider_skills || "")
  const [providerDescription, setProviderDescription] = useState(profile?.provider_description || "")
  const [providerCity, setProviderCity] = useState(profile?.provider_city || "")
  const [providerFieldTouched, setProviderFieldTouched] = useState<Record<string, boolean>>({})

  const providerErrors = {
    skills: providerSkills.trim().length < 3
      ? "Please describe your skills (at least 3 characters)."
      : providerSkills.trim().length > 200
        ? "Skills must be 200 characters or fewer."
        : null,
    city: providerCity.trim().length < 2
      ? "Please enter your city (at least 2 characters)."
      : providerCity.trim().length > 100
        ? "City must be 100 characters or fewer."
        : null,
    description: providerDescription.trim().length < 30
      ? `Please describe yourself (${30 - providerDescription.trim().length} more characters needed).`
      : providerDescription.trim().length > 2000
        ? "Description must be 2000 characters or fewer."
        : null,
  }

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    if (value === "request") void track(REQUEST_START)
    if (value === "provider" && !profile?.is_provider) void track(PROVIDER_START)
  }

  const handleRequestSubmitted = (newRequest: Request) => {
    void track(REQUEST_COMPLETE)
    setLocalRequests(prev => [newRequest, ...prev])
    setActiveTab("overview")
    setSuccess("Your request has been submitted! We'll match you with a provider soon.")
  }

  const handleClientTransition = (jobId: string, newStatus: string) => {
    setRequestStatuses(prev => ({ ...prev, [jobId]: newStatus }))
  }

  const handleBecomeProvider = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    // Mark all provider fields as touched to surface errors
    setProviderFieldTouched({ skills: true, city: true, description: true })

    if (providerErrors.skills || providerErrors.city || providerErrors.description) return

    setIsSubmitting(true)

    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("profiles")
        .update({
          is_provider: true,
          provider_skills: providerSkills.trim(),
          provider_description: providerDescription.trim(),
          provider_city: providerCity.trim(),
        })
        .eq("id", user.id)

      if (error) { setError(error.message); return }

      if (!profile?.is_provider) void track(PROVIDER_COMPLETE)
      setSuccess("You're now registered as a provider! We'll reach out when we have matching requests.")
      router.refresh()
    } catch {
      setError("Failed to update profile")
    } finally {
      setIsSubmitting(false)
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

  // Build a lookup: requestId → matched provider info
  const providerByRequest = Object.fromEntries(
    clientMatches.map(m => [m.request_id, m.profiles])
  )

  return (
    <div className="space-y-8">
      {/* Welcome */}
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
              <Shield className="mr-2 h-4 w-4" /> Open Admin Console
            </Button>
          </Link>
        )}
      </div>

      {/* Verification alerts */}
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
      {profile?.verification_status === "pending" && profile?.verification_video_path && (
        <Alert className="border-primary/30 bg-primary/5">
          <Clock className="h-4 w-4 text-primary" />
          <AlertDescription className="text-foreground">
            Your verification is being reviewed. You can still explore the platform while we verify your account.
          </AlertDescription>
        </Alert>
      )}

      {/* Success message (e.g. after request submitted) */}
      {success && (
        <Alert className="border-green-500/30 bg-green-500/5">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-600">{success}</AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="request">Submit Request</TabsTrigger>
          <TabsTrigger value="provider">Become Provider</TabsTrigger>
        </TabsList>

        {/* ── Overview Tab ── */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button onClick={() => handleTabChange("request")} className="w-full justify-start" variant="outline">
                  <Plus className="mr-2 h-4 w-4" /> Submit a New Request
                </Button>
                {!profile?.is_provider && (
                  <Button onClick={() => handleTabChange("provider")} className="w-full justify-start" variant="outline">
                    <Briefcase className="mr-2 h-4 w-4" /> Become a Provider
                  </Button>
                )}
              </CardContent>
            </Card>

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

          {/* Provider's matched jobs */}
          {profile?.is_provider && (
            <ProviderJobsSection matchedJobs={matchedJobs} />
          )}

          {/* Client's requests */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" /> Your Requests
              </CardTitle>
              <CardDescription>Track the status of your submitted requests</CardDescription>
            </CardHeader>
            <CardContent>
              {localRequests.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">You haven&apos;t submitted any requests yet</p>
                  <Button onClick={() => handleTabChange("request")}>
                    <Plus className="mr-2 h-4 w-4" /> Submit Your First Request
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {localRequests.map((request) => {
                    const effectiveStatus = requestStatuses[request.id] ?? request.status
                    const matchedProvider = providerByRequest[request.id]
                    const canComplete = effectiveStatus === JOB_STATUS.IN_PROGRESS

                    return (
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
                              <p className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                                <MapPin className="h-3 w-3 shrink-0" /> {request.city}
                              </p>
                            )}
                            {request.budget && (
                              <p className="flex items-center gap-1 text-sm text-primary mt-2">
                                <DollarSign className="h-3 w-3 shrink-0" /> {request.budget}
                              </p>
                            )}
                            {/* Matched provider info */}
                            {matchedProvider && (
                              <div className="mt-2 flex items-center gap-2 text-sm">
                                <UserCheck className="h-3 w-3 text-primary" />
                                <span className="font-medium text-primary">
                                  {matchedProvider.full_name ?? "Provider assigned"}
                                </span>
                                {matchedProvider.provider_skills && (
                                  <span className="text-muted-foreground">
                                    · {matchedProvider.provider_skills}
                                  </span>
                                )}
                              </div>
                            )}
                            {/* Uploaded photos */}
                            {request.photos && request.photos.length > 0 && (
                              <RequestPhotos paths={request.photos} />
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-2 shrink-0">
                            {getStatusBadge(effectiveStatus)}
                            <span className="text-xs text-muted-foreground">
                              {formatRequestDate(request.created_at)}
                            </span>
                          </div>
                        </div>

                        {canComplete && (
                          <div className="mt-3">
                            <JobActionButton
                              jobId={request.id}
                              toStatus={JOB_STATUS.COMPLETED}
                              label="Mark complete"
                              icon={<CheckCircle className="h-3 w-3 mr-1" />}
                              onSuccess={handleClientTransition}
                            />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Submit Request Tab — wizard ── */}
        <TabsContent value="request">
          {preferredProviderId && preferredProviderName && (
            <div className="mb-4 px-4 py-2 rounded-lg bg-primary/5 border border-primary/20 text-sm text-primary">
              Requesting <span className="font-semibold">{preferredProviderName}</span> — they will be notified when your request is matched.
            </div>
          )}
          <JobRequestFlow
            userId={user.id}
            onComplete={handleRequestSubmitted}
            preferredProviderId={preferredProviderId}
          />
        </TabsContent>

        {/* ── Become Provider Tab ── */}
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
                  : "Share your skills and help other women in our community"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleBecomeProvider} className="space-y-4" noValidate>
                <div className="space-y-2">
                  <Label htmlFor="providerSkills">Your Skills</Label>
                  <Input
                    id="providerSkills"
                    placeholder="e.g., Web Design, Photography, Coaching, Legal..."
                    value={providerSkills}
                    onChange={(e) => setProviderSkills(e.target.value)}
                    onBlur={() => setProviderFieldTouched(p => ({ ...p, skills: true }))}
                    aria-describedby={providerErrors.skills && providerFieldTouched.skills ? "skills-error" : undefined}
                    aria-invalid={!!(providerErrors.skills && providerFieldTouched.skills)}
                  />
                  {providerErrors.skills && providerFieldTouched.skills && (
                    <p id="skills-error" role="alert" className="text-sm text-destructive">
                      {providerErrors.skills}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="providerCity">City</Label>
                  <Input
                    id="providerCity"
                    placeholder="Where are you based?"
                    value={providerCity}
                    onChange={(e) => setProviderCity(e.target.value)}
                    onBlur={() => setProviderFieldTouched(p => ({ ...p, city: true }))}
                    aria-describedby={providerErrors.city && providerFieldTouched.city ? "city-error" : undefined}
                    aria-invalid={!!(providerErrors.city && providerFieldTouched.city)}
                  />
                  {providerErrors.city && providerFieldTouched.city && (
                    <p id="city-error" role="alert" className="text-sm text-destructive">
                      {providerErrors.city}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="providerDescription">Tell us about yourself</Label>
                  <Textarea
                    id="providerDescription"
                    placeholder="Describe your experience, what services you offer, your availability, etc."
                    value={providerDescription}
                    onChange={(e) => setProviderDescription(e.target.value)}
                    onBlur={() => setProviderFieldTouched(p => ({ ...p, description: true }))}
                    className="min-h-32"
                    aria-describedby={providerErrors.description && providerFieldTouched.description ? "desc-error" : "desc-hint"}
                    aria-invalid={!!(providerErrors.description && providerFieldTouched.description)}
                  />
                  <div id="desc-hint" className="flex justify-between text-xs text-muted-foreground">
                    <span>{providerDescription.length} / 2000</span>
                  </div>
                  {providerErrors.description && providerFieldTouched.description && (
                    <p id="desc-error" role="alert" className="text-sm text-destructive">
                      {providerErrors.description}
                    </p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : profile?.is_provider ? (
                    <><CheckCircle className="mr-2 h-4 w-4" /> Update Profile</>
                  ) : (
                    <><Briefcase className="mr-2 h-4 w-4" /> Register as Provider</>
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
