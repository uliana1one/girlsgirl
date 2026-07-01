'use client'

import { useDocumentInfo } from '@payloadcms/ui'

function formatAdminDate(iso: string | undefined): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  })
}

export function PagesDatesInfoField() {
  const { initialData, id } = useDocumentInfo()
  const createdAt =
    typeof initialData?.createdAt === 'string' ? initialData.createdAt : undefined
  const updatedAt =
    typeof initialData?.updatedAt === 'string' ? initialData.updatedAt : undefined

  if (!id) {
    return (
      <p style={{ margin: 0, color: 'var(--theme-elevation-500)', fontSize: '0.875rem' }}>
        Created and last modified dates appear here after the first save. They are shown on the
        live page and in JSON-LD for Google.
      </p>
    )
  }

  return (
    <div
      style={{
        display: 'grid',
        gap: '0.75rem',
        fontSize: '0.875rem',
        color: 'var(--theme-text)',
      }}
    >
      <div>
        <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Created</div>
        <div style={{ color: 'var(--theme-elevation-800)' }}>{formatAdminDate(createdAt)}</div>
      </div>
      <div>
        <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Last modified</div>
        <div style={{ color: 'var(--theme-elevation-800)' }}>{formatAdminDate(updatedAt)}</div>
      </div>
      <p style={{ margin: 0, color: 'var(--theme-elevation-500)' }}>
        Used automatically on the page and in structured data for Google.
      </p>
    </div>
  )
}
