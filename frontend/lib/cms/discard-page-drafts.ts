import type { Payload, PayloadRequest } from 'payload'

/** Restore the last published snapshot and drop unpublished draft changes. */
export async function discardPageDraftChanges(args: {
  payload: Payload
  req: PayloadRequest
  pageId: number | string
}): Promise<{ success: boolean; error?: string }> {
  const { payload, req, pageId } = args

  try {
    const page = await payload.findByID({
      collection: 'pages',
      id: pageId,
      overrideAccess: true,
    })

    if (!page) {
      return { success: false, error: 'Page not found' }
    }

    if (page._status !== 'published') {
      return {
        success: false,
        error: 'Page was never published. Delete the document from the menu instead.',
      }
    }

    const { docs } = await payload.findVersions({
      collection: 'pages',
      where: {
        and: [
          { parent: { equals: pageId } },
          { 'version._status': { equals: 'published' } },
        ],
      },
      sort: '-updatedAt',
      limit: 1,
      overrideAccess: true,
    })

    const publishedVersion = docs[0]
    if (!publishedVersion) {
      return { success: false, error: 'No published version found to restore' }
    }

    await payload.restoreVersion({
      collection: 'pages',
      id: publishedVersion.id,
      req,
      overrideAccess: true,
    })

    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to discard drafts',
    }
  }
}
