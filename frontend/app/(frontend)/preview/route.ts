import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { PayloadRequest } from 'payload'
import { getPayload } from 'payload'

import config from '@payload-config'

export async function GET(req: Request): Promise<Response> {
  const payload = await getPayload({ config })
  const { searchParams } = new URL(req.url)

  const path = searchParams.get('path')
  const previewSecret = searchParams.get('previewSecret')

  if (!process.env.PREVIEW_SECRET || previewSecret !== process.env.PREVIEW_SECRET) {
    return new Response('Invalid preview secret', { status: 403 })
  }

  if (!path?.startsWith('/')) {
    return new Response('Invalid preview path', { status: 400 })
  }

  let user
  try {
    user = await payload.auth({
      req: req as unknown as PayloadRequest,
      headers: req.headers,
    })
  } catch (error) {
    payload.logger.error({ err: error }, 'Preview auth failed')
    return new Response('Not allowed to preview', { status: 403 })
  }

  const draft = await draftMode()

  if (!user?.user) {
    draft.disable()
    return new Response('Not allowed to preview', { status: 403 })
  }

  draft.enable()
  redirect(path)
}
