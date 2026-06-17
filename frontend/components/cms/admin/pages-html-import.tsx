'use client'

import { Button, toast, useForm } from '@payloadcms/ui'
import type { FormState } from 'payload'
import { useRef, useState } from 'react'

import {
  parseStandaloneHtml,
  type ParsedStandaloneHtmlPage,
} from '@/lib/cms/parse-standalone-html'

function formStateWithImport(
  fields: FormState,
  parsed: ParsedStandaloneHtmlPage,
): FormState {
  const values: Record<string, string> = {
    title: parsed.title,
    slug: parsed.slug,
    metaDescription: parsed.metaDescription,
    html: parsed.html,
    jsonLd: parsed.jsonLd,
  }

  // Shallow copy only — structuredClone fails on React elements in Payload form state.
  const next: FormState = { ...fields }

  for (const [path, value] of Object.entries(values)) {
    const field = next[path]
    if (field && typeof field === 'object' && field !== null && 'value' in field) {
      next[path] = { ...field, value }
    }
  }

  return next
}

export function PagesHtmlImportField() {
  const { getFields, replaceState, setModified, setDisabled } = useForm()
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [summary, setSummary] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)

  async function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    setSummary(null)
    setImporting(true)
    setDisabled(true)

    try {
      const text = await file.text()

      // Yield so the UI can show the loading state before heavy work.
      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, 0)
      })

      const parsed = parseStandaloneHtml(text)
      replaceState(formStateWithImport(getFields(), parsed))
      setModified(true)

      const parts = [
        parsed.title && `Title: ${parsed.title}`,
        parsed.slug && `Slug: ${parsed.slug}`,
        parsed.metaDescription && 'Meta description filled',
        parsed.jsonLd && 'JSON-LD filled',
        parsed.html && `Body: ${parsed.html.length.toLocaleString()} chars`,
      ].filter(Boolean)

      setSummary(parts.join(' · '))

      if (parsed.warnings.length) {
        toast.warning(`Imported with notes: ${parsed.warnings.join(' ')}`)
      } else {
        toast.success('HTML imported into form fields')
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to parse HTML file'
      toast.error(message)
      setSummary(null)
    } finally {
      setDisabled(false)
      setImporting(false)
      event.target.value = ''
    }
  }

  return (
    <div
      style={{
        marginBottom: '1.5rem',
        padding: '1rem 1.25rem',
        borderRadius: '8px',
        border: '1px solid var(--theme-elevation-150)',
        background: 'var(--theme-elevation-50)',
      }}
    >
      <p style={{ margin: '0 0 0.35rem', fontWeight: 600 }}>Import standalone HTML</p>
      <p style={{ margin: '0 0 0.75rem', fontSize: '13px', opacity: 0.8, lineHeight: 1.5 }}>
        Upload a full page export (e.g. gg-for-tradeswomen.html). Title, slug, meta, JSON-LD and
        Body will be filled in one step. Header, footer, styles and breadcrumb are stripped.
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <input
          ref={inputRef}
          type="file"
          accept=".html,text/html"
          onChange={onFileChange}
          style={{ display: 'none' }}
        />
        <Button
          buttonStyle="secondary"
          disabled={importing}
          onClick={() => inputRef.current?.click()}
        >
          {importing ? 'Importing…' : 'Choose .html file'}
        </Button>
        {fileName && (
          <span style={{ fontSize: '13px', opacity: 0.85 }}>
            Last file: <strong>{fileName}</strong>
          </span>
        )}
      </div>
      {summary && (
        <p style={{ margin: '0.75rem 0 0', fontSize: '12.5px', lineHeight: 1.5, opacity: 0.9 }}>
          {summary}
        </p>
      )}
    </div>
  )
}
