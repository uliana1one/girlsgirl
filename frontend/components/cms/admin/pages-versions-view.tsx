'use client'

import { Button, useDocumentInfo } from '@payloadcms/ui'
import { useCallback, useEffect, useState } from 'react'

type PageVersion = {
  id: number
  updatedAt: string
  autosave?: boolean | null
  latest?: boolean | null
  version?: {
    _status?: 'draft' | 'published' | null
    title?: string | null
  }
}

export function PagesVersionsView() {
  const { id } = useDocumentInfo()
  const [versions, setVersions] = useState<PageVersion[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const loadVersions = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const params = new URLSearchParams({
        'where[parent][equals]': String(id),
        limit: '50',
        sort: '-updatedAt',
      })
      const res = await fetch(`/cms/api/pages/versions?${params.toString()}`, {
        credentials: 'include',
      })
      const data = (await res.json()) as { docs?: PageVersion[] }
      setVersions(data.docs ?? [])
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void loadVersions()
  }, [loadVersions])

  async function deleteVersion(versionId: number) {
    if (!confirm('Delete this version? This cannot be undone.')) return

    setDeletingId(versionId)
    try {
      const res = await fetch(`/api/cms/pages/versions/${versionId}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        window.alert(data.error ?? 'Failed to delete version')
        return
      }
      await loadVersions()
    } finally {
      setDeletingId(null)
    }
  }

  if (!id) return null

  return (
    <div style={{ padding: 'var(--base)' }}>
      <p style={{ marginBottom: '1rem', opacity: 0.8 }}>
        Delete old autosaves or draft snapshots. The last remaining version cannot be deleted — use
        the document menu to delete the whole page instead.
      </p>

      {loading ? (
        <p>Loading versions…</p>
      ) : versions.length === 0 ? (
        <p>No versions found.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '0.5rem' }}>Updated</th>
              <th style={{ textAlign: 'left', padding: '0.5rem' }}>ID</th>
              <th style={{ textAlign: 'left', padding: '0.5rem' }}>Status</th>
              <th style={{ textAlign: 'right', padding: '0.5rem' }} />
            </tr>
          </thead>
          <tbody>
            {versions.map((version) => {
              const labels = [
                version.latest ? 'Current draft' : null,
                version.autosave ? 'Autosave' : null,
                version.version?._status === 'published' ? 'Published' : 'Draft',
              ].filter(Boolean)

              return (
                <tr key={version.id} style={{ borderTop: '1px solid var(--theme-elevation-150)' }}>
                  <td style={{ padding: '0.5rem' }}>
                    {new Date(version.updatedAt).toLocaleString()}
                  </td>
                  <td style={{ padding: '0.5rem' }}>{version.id}</td>
                  <td style={{ padding: '0.5rem' }}>{labels.join(' · ')}</td>
                  <td style={{ padding: '0.5rem', textAlign: 'right' }}>
                    <Button
                      buttonStyle="error"
                      disabled={deletingId === version.id || versions.length <= 1}
                      onClick={() => void deleteVersion(version.id)}
                      size="small"
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
