import type { CollectionSlug, Payload, PayloadRequest } from 'payload'

export async function deleteCollectionVersion(args: {
  payload: Payload
  req: PayloadRequest
  collection: CollectionSlug
  versionId: number | string
}): Promise<{ success: boolean; error?: string }> {
  const { payload, req, collection, versionId } = args
  const versionIdStr = String(versionId)

  try {
    const version = await payload.findVersionByID({
      collection,
      id: versionIdStr,
      overrideAccess: true,
    })

    if (!version) {
      return { success: false, error: 'Version not found' }
    }

    const parentId = version.parent
    if (parentId == null) {
      return { success: false, error: 'Version has no parent document' }
    }

    const { totalDocs } = await payload.findVersions({
      collection,
      where: { parent: { equals: parentId } },
      limit: 0,
      overrideAccess: true,
    })

    if (totalDocs <= 1) {
      return { success: false, error: 'Cannot delete the only remaining version' }
    }

    await payload.db.deleteVersions({
      collection,
      req,
      where: { id: { equals: versionId } },
    })

    const newest = await payload.db.findVersions({
      collection,
      req,
      where: { parent: { equals: parentId } },
      sort: '-updatedAt',
      limit: 1,
      pagination: false,
    })

    const newestVersion = newest.docs[0]
    if (newestVersion && !newestVersion.latest) {
      await payload.db.updateVersion({
        id: newestVersion.id,
        collection,
        req,
        returning: false,
        versionData: {
          ...newestVersion,
          latest: true,
        },
      })
    }

    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete version',
    }
  }
}
