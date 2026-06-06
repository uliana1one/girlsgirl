"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ApplyModal } from "@/components/browse/ApplyModal"
import {
  MapPin, Briefcase, Clock, Users, FileText, ArrowRight, Info,
} from "lucide-react"

// ─── Types ─────────────────────────────────────────────────────────────────────

interface Provider {
  id: string
  full_name: string | null
  provider_skills: string | null
  provider_description: string | null
  provider_city: string | null
  verification_status: string
}

interface OpenRequest {
  id: string
  title: string
  description: string
  city: string | null
  budget: string | null
  status: string
  created_at: string
}

interface BrowsingSpaceContentProps {
  userId: string
  isProvider: boolean
  isVerifiedProvider: boolean
  providers: Provider[]
  openRequests: OpenRequest[]
}

// ─── Provider card ─────────────────────────────────────────────────────────────

function ProviderCard({ provider }: { provider: Provider }) {
  return (
    <Card className="hover:border-primary/30 transition-colors h-full flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base">
              {provider.full_name ?? "Professional"}
            </CardTitle>
            {provider.provider_city && (
              <p className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                <MapPin className="h-3 w-3 shrink-0" /> {provider.provider_city}
              </p>
            )}
          </div>
          <Badge className="bg-green-500 text-white shrink-0 text-xs">Verified</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 gap-3">
        {provider.provider_skills && (
          <div className="flex flex-wrap gap-1">
            {provider.provider_skills
              .split(",")
              .map(s => s.trim())
              .filter(Boolean)
              .slice(0, 4)
              .map((skill) => (
                <Badge key={skill} variant="secondary" className="text-xs font-normal">
                  {skill}
                </Badge>
              ))}
          </div>
        )}
        {provider.provider_description && (
          <p className="text-sm text-muted-foreground line-clamp-3 flex-1">
            {provider.provider_description}
          </p>
        )}
        <Link
          href={`/dashboard?tab=request&preferred_provider_id=${provider.id}&preferred_provider_name=${encodeURIComponent(provider.full_name ?? "")}`}
          className="mt-auto"
        >
          <Button size="sm" className="w-full">
            Request this professional <ArrowRight className="ml-2 h-3 w-3" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}

// ─── Open request card (for providers) ─────────────────────────────────────────

function OpenRequestCard({
  request,
  isVerifiedProvider,
  userId,
  onApply,
}: {
  request: OpenRequest
  isVerifiedProvider: boolean
  userId: string
  onApply: (request: OpenRequest) => void
}) {
  const date = new Date(request.created_at)
  const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

  return (
    <div className="border border-border rounded-xl p-4 hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-semibold text-sm">{request.title}</h3>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{request.description}</p>
          <div className="flex flex-wrap gap-x-4 mt-2 text-xs text-muted-foreground">
            {request.city && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {request.city}
              </span>
            )}
            {request.budget && (
              <span className="text-primary">{request.budget}</span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> {formatted}
            </span>
          </div>
        </div>
        <div className="shrink-0">
          {isVerifiedProvider ? (
            <Button size="sm" variant="outline" onClick={() => onApply(request)}>
              Apply
            </Button>
          ) : (
            <Button size="sm" variant="outline" disabled title="Only verified providers can apply">
              Apply
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

export function BrowsingSpaceContent({
  userId,
  isProvider,
  isVerifiedProvider,
  providers,
  openRequests,
}: BrowsingSpaceContentProps) {
  const [applyTarget, setApplyTarget] = useState<OpenRequest | null>(null)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Browse</h1>
        <p className="text-muted-foreground mt-1">
          Discover professionals and open service requests on the platform.
        </p>
      </div>

      <Tabs defaultValue="professionals" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-sm">
          <TabsTrigger value="professionals" className="flex items-center gap-2">
            <Users className="h-4 w-4" /> Professionals
          </TabsTrigger>
          <TabsTrigger value="requests" className="flex items-center gap-2">
            <FileText className="h-4 w-4" /> Open Requests
          </TabsTrigger>
        </TabsList>

        {/* ── Professionals tab ── */}
        <TabsContent value="professionals" className="mt-6">
          {providers.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium">No verified professionals yet</p>
              <p className="text-sm mt-1">Check back soon as more providers join the platform.</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                {providers.length} verified professional{providers.length !== 1 ? "s" : ""} available
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {providers.map((p) => (
                  <ProviderCard key={p.id} provider={p} />
                ))}
              </div>
            </>
          )}
        </TabsContent>

        {/* ── Open requests tab ── */}
        <TabsContent value="requests" className="mt-6">
          {!isVerifiedProvider && (
            <Alert className="mb-4 border-primary/30 bg-primary/5">
              <Info className="h-4 w-4 text-primary" />
              <AlertDescription>
                {isProvider
                  ? "Your profile is pending verification. Once verified you can apply to requests."
                  : (
                    <>
                      Verified providers can apply to these requests.{" "}
                      <Link href="/dashboard?tab=provider" className="text-primary underline font-medium">
                        Register as a provider
                      </Link>{" "}
                      to unlock applications.
                    </>
                  )}
              </AlertDescription>
            </Alert>
          )}

          {openRequests.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium">No open requests right now</p>
              <p className="text-sm mt-1">New requests will appear here as clients post them.</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                {openRequests.length} open request{openRequests.length !== 1 ? "s" : ""}
              </p>
              <div className="space-y-3">
                {openRequests.map((req) => (
                  <OpenRequestCard
                    key={req.id}
                    request={req}
                    isVerifiedProvider={isVerifiedProvider}
                    userId={userId}
                    onApply={setApplyTarget}
                  />
                ))}
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      {applyTarget && (
        <ApplyModal
          open={!!applyTarget}
          onClose={() => setApplyTarget(null)}
          request={applyTarget}
          providerId={userId}
        />
      )}
    </div>
  )
}
