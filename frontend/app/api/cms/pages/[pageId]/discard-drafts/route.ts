import type { PayloadRequest } from 'payload'
import { getPayload } from 'payload'

import config from '@payload-config'
import { discardPageDraftChanges } from '@/lib/cms/discard-page-drafts'

type RouteContext = {
  params: Promise<{ pageId: string }>
}

export async function POST(req: Request, context: RouteContext) {
  const { pageId } = await context.params
  const payload = await getPayload({ config })

  const auth = await payload.auth({
    req: req as unknown as PayloadRequest,
    headers: req.headers,
  })

  if (!auth.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const result = await discardPageDraftChanges({
    payload,
    req: req as unknown as PayloadRequest,
    pageId,
  })

  if (!result.success) {
    return Response.json({ error: result.error }, { status: 400 })
  }

  return Response.json({ success: true })
}
