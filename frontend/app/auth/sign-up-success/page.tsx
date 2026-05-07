import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FeedbackWidget } from "@/components/feedback-widget"
import { Mail, ArrowRight } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">Check Your Email</CardTitle>
            <CardDescription>
              We&apos;ve sent you a confirmation link
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              Please check your email inbox and click the confirmation link to activate your account. 
              Once confirmed, we&apos;ll review your verification video and get you set up.
            </p>
            
            <div className="bg-accent/50 rounded-xl p-4">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">What happens next?</strong>
                <br />
                1. Confirm your email
                <br />
                2. We review your verification video
                <br />
                3. You get full access to Girl&apos;s Girl
              </p>
            </div>

            <Link href="/auth/login">
              <Button className="w-full">
                Go to Login
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
      
      <FeedbackWidget />
    </div>
  )
}
