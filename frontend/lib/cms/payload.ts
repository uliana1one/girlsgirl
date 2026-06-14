import { cache } from 'react'
import { getPayload } from 'payload'

import config from '@payload-config'

export const getCms = cache(async () => getPayload({ config }))

export function cmsUnavailable(error: unknown): boolean {
  if (!process.env.DATABASE_URI?.trim() || !process.env.PAYLOAD_SECRET?.trim()) return true
  return error instanceof Error
}
