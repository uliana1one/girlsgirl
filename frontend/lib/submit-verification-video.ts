import { createClient } from "@/lib/supabase/client"

export type SubmitVerificationResult =
  | { ok: true }
  | { ok: false; message: string }

/** Upload clip to Storage and set profile verification fields (requires auth session). */
export async function submitVerificationVideo(
  recordedBlob: Blob,
  verificationWords: string[],
): Promise<SubmitVerificationResult> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, message: "Your session expired. Please log in again." }
  }

  const fileName = `${user.id}/verification_${Date.now()}.webm`
  const fileType = recordedBlob.type || "video/webm"
  const { error: uploadError } = await supabase.storage
    .from("verifications")
    .upload(fileName, recordedBlob, { contentType: fileType, upsert: false })

  if (uploadError) {
    return {
      ok: false,
      message: `We couldn't upload your verification video: ${uploadError.message}`,
    }
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      verification_video_path: fileName,
      verification_words: verificationWords.join(", "),
      verification_status: "pending",
    })
    .eq("id", user.id)

  if (updateError) {
    return {
      ok: false,
      message: `Your video uploaded but we couldn't link it to your profile: ${updateError.message}`,
    }
  }

  return { ok: true }
}
