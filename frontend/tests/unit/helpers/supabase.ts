import { vi } from "vitest"

type SessionShape = { access_token: string } | null

export type SupabaseMockOpts = {
  signUpResult?: {
    data?: { user: { id: string } | null; session?: SessionShape }
    error?: { message: string } | null
  }
  signUpThrows?: boolean
  noSession?: boolean
  uploadError?: { message: string } | null
  insertError?: { message: string } | null
  /** signInWithPassword result (Supabase v2 shape) */
  signInResult?: {
    data?: {
      session: SessionShape
      user: { id: string; email?: string } | null
    }
    error?: { message: string } | null
  }
  signInThrows?: boolean
  signOutError?: { message: string } | null
}

export function buildSupabaseMock(opts: SupabaseMockOpts = {}) {
  const session: SessionShape = opts.noSession ? null : { access_token: "tkn" }
  const defaultResult = {
    data: { user: { id: "user-123" }, session },
    error: null,
  }
  const signUp = opts.signUpThrows
    ? vi.fn().mockRejectedValue(new TypeError("Failed to fetch"))
    : vi.fn().mockResolvedValue(opts.signUpResult ?? defaultResult)

  const defaultSignIn = {
    data: {
      session: { access_token: "signed-in-token" },
      user: { id: "user-123", email: "jane@example.com" },
    },
    error: null as { message: string } | null,
  }
  const signInWithPassword = opts.signInThrows
    ? vi.fn().mockRejectedValue(new TypeError("Failed to fetch"))
    : vi.fn().mockResolvedValue(opts.signInResult ?? defaultSignIn)

  const signOut = vi.fn().mockResolvedValue({ error: opts.signOutError ?? null })

  const getUser = vi.fn().mockResolvedValue({
    data: { user: { id: "user-123", email: "jane@example.com" } },
    error: null,
  })

  const upload = vi.fn().mockResolvedValue({ error: opts.uploadError ?? null })
  const eq = vi.fn().mockResolvedValue({ error: opts.insertError ?? null })
  const update = vi.fn().mockReturnValue({ eq })
  const insert = vi.fn().mockResolvedValue({ error: opts.insertError ?? null })
  const select = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ data: [], error: null }) })

  const from = vi.fn().mockImplementation(() => ({
    update,
    insert,
    select,
    eq,
  }))

  const storage = {
    from: vi.fn().mockReturnValue({ upload }),
  }

  const client = {
    auth: { signUp, signInWithPassword, signOut, getUser },
    from,
    storage,
  }

  return { client, signUp, signInWithPassword, signOut, getUser, upload, update, eq, insert, fromFn: from }
}
