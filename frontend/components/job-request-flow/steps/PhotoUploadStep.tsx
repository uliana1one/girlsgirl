"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight, Upload, X } from "lucide-react"

const MAX_PHOTOS = 5
const MAX_SIZE_MB = 5
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]

interface PhotoUploadStepProps {
  initialPhotos: readonly File[]
  onNext: (photos: readonly File[]) => void
  onSkip: () => void
}

export function PhotoUploadStep({ initialPhotos, onNext, onSkip }: PhotoUploadStepProps) {
  const [photos, setPhotos] = useState<File[]>([...initialPhotos])
  const [previews, setPreviews] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  // Build preview URLs when photos change; revoke old ones to avoid memory leaks
  useEffect(() => {
    const urls = photos.map((f) => URL.createObjectURL(f))
    setPreviews(urls)
    return () => urls.forEach((u) => URL.revokeObjectURL(u))
  }, [photos])

  const handleFiles = (files: FileList | null) => {
    if (!files) return
    setError(null)

    const incoming = Array.from(files)

    const oversized = incoming.find((f) => f.size > MAX_SIZE_BYTES)
    if (oversized) {
      setError(`${oversized.name} exceeds the ${MAX_SIZE_MB}MB limit.`)
      return
    }

    const wrongType = incoming.find((f) => !ACCEPTED_TYPES.includes(f.type))
    if (wrongType) {
      setError(`${wrongType.name} is not a supported image format (JPEG, PNG, WebP, GIF).`)
      return
    }

    const combined = [...photos, ...incoming].slice(0, MAX_PHOTOS)
    if (photos.length + incoming.length > MAX_PHOTOS) {
      setError(`You can upload up to ${MAX_PHOTOS} photos. Only the first ${MAX_PHOTOS} were kept.`)
    }
    setPhotos(combined)
  }

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div className="space-y-6" aria-labelledby="photo-heading">
      <div>
        <h2
          id="photo-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-semibold outline-none"
        >
          Add photos <span className="text-muted-foreground font-normal">(optional)</span>
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Up to {MAX_PHOTOS} images, max {MAX_SIZE_MB}MB each. Photos help providers understand the job.
        </p>
      </div>

      {/* Drop zone */}
      {photos.length < MAX_PHOTOS && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/40 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          aria-label="Click or drop images to upload"
          onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
        >
          <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">
            Click or drag &amp; drop images here
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            JPEG, PNG, WebP, GIF — up to {MAX_SIZE_MB}MB each
          </p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        multiple
        className="sr-only"
        aria-label="Upload photos"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && (
        <p role="alert" aria-live="polite" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {/* Thumbnails */}
      {previews.length > 0 && (
        <div
          className="grid grid-cols-3 sm:grid-cols-5 gap-2"
          aria-label={`${previews.length} photo${previews.length !== 1 ? "s" : ""} selected`}
        >
          {previews.map((src, i) => (
            <div key={src} className="relative aspect-square">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Selected photo ${i + 1}`}
                className="w-full h-full object-cover rounded-lg border border-border"
              />
              <button
                onClick={() => removePhoto(i)}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full p-0.5 hover:opacity-80"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-3 flex-wrap">
        <Button onClick={() => onNext(photos)} className="flex-1 sm:flex-none">
          {photos.length > 0
            ? `Continue with ${photos.length} photo${photos.length !== 1 ? "s" : ""}`
            : "Continue"}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          onClick={onSkip}
          aria-label="Skip photo upload"
        >
          Skip
        </Button>
      </div>
    </div>
  )
}
