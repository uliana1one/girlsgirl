import type { PayloadRequest } from 'payload'
import { getPayload } from 'payload'

import config from '@payload-config'
import { deleteCollectionVersion } from '@/lib/cms/delete-page-version'

type RouteContext = {
  params: Promise<{ versionId: string }>
}

export async function DELETE(req: Request, context: RouteContext) {
  const { versionId } = await context.params
  const payload = await getPayload({ config })

  const auth = await payload.auth({
    req: req as unknown as PayloadRequest,
    headers: req.headers,
  })

  if (!auth.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const result = await deleteCollectionVersion({
    payload,
    req: req as unknown as PayloadRequest,
    collection: 'pages',
    versionId,
  })

  if (!result.success) {
    return Response.json({ error: result.error }, { status: 400 })
  }

  return Response.json({ success: true })
}
