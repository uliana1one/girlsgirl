import { vi } from "vitest"

export type SupabaseMockOpts = {
  signUpResult?: { data?: { user: { id: string } | null }; error?: { message: string } | null }
  signUpThrows?: boolean
  uploadError?: { message: string } | null
  insertError?: { message: string } | null
}

export function buildSupabaseMock(opts: SupabaseMockOpts = {}) {
  const signUp = opts.signUpThrows
    ? vi.fn().mockRejectedValue(new TypeError("Failed to fetch"))
    : vi.fn().mockResolvedValue(
        opts.signUpResult ?? { data: { user: { id: "user-123" } }, error: null },
      )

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
    auth: { signUp },
    from,
    storage,
  }

  return { client, signUp, upload, update, eq, insert, fromFn: from }
}
