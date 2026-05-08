"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { RefreshCw, Video, Loader2, Check } from "lucide-react"

export type VerificationVideoFormProps = {
  verificationWords: string[]
  onRegenerateWords: () => void
  onComplete: (blob: Blob) => void | Promise<void>
  isSubmitting: boolean
  /** Upload / server errors from parent */
  error: string | null
  submitLabel?: string
}

export function VerificationVideoForm({
  verificationWords,
  onRegenerateWords,
  onComplete,
  isSubmitting,
  error,
  submitLabel = "Complete sign up",
}: VerificationVideoFormProps) {
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)

  const pickMimeType = () => {
    const candidates = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ]
    for (const c of candidates) {
      if (
        typeof MediaRecorder !== "undefined" &&
        typeof MediaRecorder.isTypeSupported === "function" &&
        MediaRecorder.isTypeSupported(c)
      ) {
        return c
      }
    }
    return "video/webm"
  }

  const releaseStream = () => {
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }

  const startCamera = useCallback(async () => {
    setCameraError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err) {
      console.error("Error accessing camera:", err)
      setCameraError("Could not access camera. Please ensure you have granted camera permissions.")
    }
  }, [])

  useEffect(() => {
    void startCamera()
    return () => {
      releaseStream()
    }
  }, [startCamera])

  const startRecording = () => {
    if (!streamRef.current) return

    chunksRef.current = []
    const mimeType = pickMimeType()
    const mediaRecorder = new MediaRecorder(streamRef.current, { mimeType })
    mediaRecorderRef.current = mediaRecorder

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data)
      }
    }

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType })
      setRecordedBlob(blob)
      setRecordedUrl(URL.createObjectURL(blob))
      releaseStream()
    }

    mediaRecorder.start(250)
    setIsRecording(true)
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const retakeVideo = async () => {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl)
    }
    setRecordedBlob(null)
    setRecordedUrl(null)
    await startCamera()
  }

  const handleFinalize = async () => {
    if (!recordedBlob) return
    await onComplete(recordedBlob)
  }

  const displayError = error || cameraError

  return (
    <div className="space-y-4">
      {displayError ? (
        <p className="text-sm text-destructive" role="alert">
          {displayError}
        </p>
      ) : null}

      <div className="bg-accent/50 rounded-xl p-4 text-center">
        <p className="text-sm text-muted-foreground mb-2">Please say these words clearly:</p>
        <p className="text-xl font-semibold text-primary">{verificationWords.join(" - ")}</p>
        <Button variant="ghost" size="sm" onClick={onRegenerateWords} className="mt-2" type="button">
          <RefreshCw className="h-3 w-3 mr-1" />
          Different words
        </Button>
      </div>

      <div className="relative aspect-video bg-muted rounded-xl overflow-hidden">
        {recordedUrl ? (
          <video key="playback" src={recordedUrl} controls playsInline className="w-full h-full object-cover" />
        ) : (
          <video key="live" ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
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
            <Button variant="outline" onClick={retakeVideo} className="flex-1" type="button">
              <RefreshCw className="mr-2 h-4 w-4" />
              Retake
            </Button>
            <Button onClick={handleFinalize} disabled={isSubmitting} className="flex-1" type="button">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  {submitLabel}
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
    </div>
  )
}
