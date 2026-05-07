"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FeedbackWidget } from "@/components/feedback-widget"
import { track, trackOncePerSession } from "@/lib/analytics"
import { SIGNUP_COMPLETE, SIGNUP_START } from "@/lib/analytics-events"
import { ArrowLeft, ArrowRight, Loader2, Video, RefreshCw, Check } from "lucide-react"

const VERIFICATION_WORDS = [
  ["sunshine", "butterfly", "rainbow"],
  ["flower", "sparkle", "dream"],
  ["ocean", "moonlight", "breeze"],
  ["blossom", "harmony", "grace"],
  ["crystal", "melody", "whisper"],
]

export default function SignUpPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  // Video verification
  const [verificationWords, setVerificationWords] = useState<string[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    trackOncePerSession(SIGNUP_START)
    const randomWords = VERIFICATION_WORDS[Math.floor(Math.random() * VERIFICATION_WORDS.length)]
    setVerificationWords(randomWords)

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
      }
    }
  }, [])

  const regenerateWords = () => {
    const randomWords = VERIFICATION_WORDS[Math.floor(Math.random() * VERIFICATION_WORDS.length)]
    setVerificationWords(randomWords)
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err) {
      console.error("Error accessing camera:", err)
      setError("Could not access camera. Please ensure you have granted camera permissions.")
    }
  }

  const startRecording = () => {
    if (!streamRef.current) return
    
    chunksRef.current = []
    const mediaRecorder = new MediaRecorder(streamRef.current)
    mediaRecorderRef.current = mediaRecorder
    
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data)
      }
    }
    
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" })
      setRecordedBlob(blob)
      setRecordedUrl(URL.createObjectURL(blob))
    }
    
    mediaRecorder.start()
    setIsRecording(true)
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const retakeVideo = () => {
    setRecordedBlob(null)
    setRecordedUrl(null)
    if (videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    
    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }
    
    setStep(2)
    startCamera()
  }

  const handleSignUp = async () => {
    if (!recordedBlob) {
      setError("Please record your verification video")
      return
    }
    
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      
      // Sign up the user
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? 
            `${window.location.origin}/auth/callback`,
          data: {
            full_name: fullName,
          },
        },
      })

      if (signUpError) {
        const msg =
          /failed to fetch|networkerror|load failed/i.test(signUpError.message)
            ? "We couldn't reach the server. Check your connection and try again."
            : signUpError.message
        setError(msg)
        return
      }

      if (data.user) {
        // Upload verification video to Supabase Storage
        const fileName = `${data.user.id}/verification_${Date.now()}.webm`
        const { error: uploadError } = await supabase.storage
          .from("verifications")
          .upload(fileName, recordedBlob)

        if (uploadError) {
          console.error("Video upload error:", uploadError)
          // Continue anyway - video can be re-uploaded later
        }

        // Update profile with verification info
        await supabase.from("profiles").update({
          verification_video_path: fileName,
          verification_words: verificationWords.join(", "),
          verification_status: "pending",
        }).eq("id", data.user.id)
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
      }

      void track(SIGNUP_COMPLETE)
      router.push("/auth/sign-up-success")
    } catch {
      setError("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="p-4">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>
      </div>
      
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-primary">
              {step === 1 ? "Join Girl's Girl" : "Video Verification"}
            </CardTitle>
            <CardDescription>
              {step === 1 
                ? "Create your account to get started" 
                : "Record a short video saying the words below"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {step === 1 ? (
              <form onSubmit={handleStep1Submit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>

                <Button type="submit" className="w-full">
                  Continue to Verification
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="bg-accent/50 rounded-xl p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-2">Please say these words clearly:</p>
                  <p className="text-xl font-semibold text-primary">
                    {verificationWords.join(" - ")}
                  </p>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={regenerateWords}
                    className="mt-2"
                    type="button"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Different words
                  </Button>
                </div>
                
                <div className="relative aspect-video bg-muted rounded-xl overflow-hidden">
                  {recordedUrl ? (
                    <video 
                      src={recordedUrl} 
                      controls 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video 
                      ref={videoRef}
                      autoPlay 
                      muted 
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  )}
                  {isRecording && (
                    <div className="absolute top-3 right-3 flex items-center gap-2 bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-sm">
                      <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      Recording
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2">
                  {recordedUrl ? (
                    <>
                      <Button 
                        variant="outline" 
                        onClick={retakeVideo}
                        className="flex-1"
                        type="button"
                      >
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Retake
                      </Button>
                      <Button 
                        onClick={handleSignUp}
                        disabled={isLoading}
                        className="flex-1"
                        type="button"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating...
                          </>
                        ) : (
                          <>
                            <Check className="mr-2 h-4 w-4" />
                            Complete Sign Up
                          </>
                        )}
                      </Button>
                    </>
                  ) : (
                    <Button 
                      onClick={isRecording ? stopRecording : startRecording}
                      variant={isRecording ? "destructive" : "default"}
                      className="w-full"
                      type="button"
                    >
                      <Video className="mr-2 h-4 w-4" />
                      {isRecording ? "Stop Recording" : "Start Recording"}
                    </Button>
                  )}
                </div>
                
                <Button 
                  variant="ghost" 
                  onClick={() => setStep(1)}
                  className="w-full"
                  type="button"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              </div>
            )}
          </CardContent>
          {step === 1 && (
            <CardFooter className="flex justify-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/auth/login" className="text-primary hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </CardFooter>
          )}
        </Card>
      </div>
      
      <FeedbackWidget />
    </div>
  )
}
