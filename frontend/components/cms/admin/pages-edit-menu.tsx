'use client'

import { PopupList, useDocumentInfo } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { EditMenuItemsClientProps } from 'payload'

export function PagesEditMenuItems(_props: EditMenuItemsClientProps) {
  const { id } = useDocumentInfo()
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  if (!id) return null

  async function discardDrafts() {
    if (!confirm('Discard unpublished changes and restore the last published version?')) return

    setBusy(true)
    try {
      const res = await fetch(`/api/cms/pages/${id}/discard-drafts`, {
        method: 'POST',
        credentials: 'include',
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        window.alert(data.error ?? 'Failed to discard drafts')
        return
      }
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <PopupList.ButtonGroup>
      <PopupList.Button disabled={busy} onClick={discardDrafts}>
        Discard unpublished changes
      </PopupList.Button>
    </PopupList.ButtonGroup>
  )
}
