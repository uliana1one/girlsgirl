"use client"

import { useState, useRef, useCallback } from "react"
import {
  Bold, Italic, Strikethrough, Link2, Image as ImageIcon,
  List, ListOrdered, Quote, Code, Code2, Minus, Eye,
  Check, X, Loader2,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Props {
  name?: string
  defaultValue?: string
}

type Panel =
  | { kind: "link"; s: number; e: number; selected: string; url: string; text: string }
  | { kind: "image"; url: string; alt: string }
  | null

async function uploadImage(file: File): Promise<string> {
  const supabase = createClient()
  const ext = file.name.split(".").pop() || "png"
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const { data, error } = await supabase.storage
    .from("blog-images")
    .upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw error
  const { data: { publicUrl } } = supabase.storage.from("blog-images").getPublicUrl(data.path)
  return publicUrl
}

export function BlogEditor({ name = "content", defaultValue = "" }: Props) {
  const [value, setValue] = useState(defaultValue)
  const [panel, setPanel] = useState<Panel>(null)
  const [uploading, setUploading] = useState(false)
  const ref = useRef<HTMLTextAreaElement>(null)

  // ── core insert helpers ────────────────────────────────────────────────────

  const insertAround = useCallback((before: string, after: string, placeholder = "text") => {
    const ta = ref.current
    if (!ta) return
    const s = ta.selectionStart
    const e = ta.selectionEnd
    const selected = value.substring(s, e) || placeholder
    const next = value.substring(0, s) + before + selected + after + value.substring(e)
    setValue(next)
    requestAnimationFrame(() => {
      ta.selectionStart = s + before.length
      ta.selectionEnd   = s + before.length + selected.length
      ta.focus()
    })
  }, [value])

  const insertAt = useCallback((text: string, at?: number) => {
    const ta = ref.current
    if (!ta) return
    const pos = at ?? ta.selectionStart
    const next = value.substring(0, pos) + text + value.substring(pos)
    setValue(next)
    requestAnimationFrame(() => {
      ta.selectionStart = ta.selectionEnd = pos + text.length
      ta.focus()
    })
  }, [value])

  // ── link panel ────────────────────────────────────────────────────────────

  const openLinkPanel = () => {
    const ta = ref.current
    if (!ta) return
    const s = ta.selectionStart
    const e = ta.selectionEnd
    setPanel({ kind: "link", s, e, selected: value.substring(s, e), url: "", text: value.substring(s, e) })
  }

  const confirmLink = () => {
    if (panel?.kind !== "link") return
    const linkText = panel.text || panel.selected || "link"
    const html = `<a href="${panel.url}">${linkText}</a>`
    const next = value.substring(0, panel.s) + html + value.substring(panel.e)
    setValue(next)
    setPanel(null)
    requestAnimationFrame(() => {
      const ta = ref.current
      if (!ta) return
      ta.selectionStart = ta.selectionEnd = panel.s + html.length
      ta.focus()
    })
  }

  // ── image panel ───────────────────────────────────────────────────────────

  const openImagePanel = () => setPanel({ kind: "image", url: "", alt: "" })

  const confirmImage = () => {
    if (panel?.kind !== "image" || !panel.url) return
    insertAt(`\n<img src="${panel.url}" alt="${panel.alt}" class="w-full rounded-lg" />\n`)
    setPanel(null)
  }

  // ── paste-to-upload ────────────────────────────────────────────────────────

  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const file = Array.from(e.clipboardData.files).find((f) => f.type.startsWith("image/"))
    if (!file) return
    e.preventDefault()
    setUploading(true)
    try {
      const url = await uploadImage(file)
      insertAt(`\n<img src="${url}" alt="" class="w-full rounded-lg" />\n`)
    } catch (err) {
      console.error("Image upload failed:", err)
    } finally {
      setUploading(false)
    }
  }

  // ── toolbar definition ────────────────────────────────────────────────────

  type Tool =
    | { kind: "sep" }
    | { kind: "btn"; title: string; label?: string; icon?: React.ReactNode; action: () => void }

  const tools: Tool[] = [
    { kind: "btn", title: "Bold",          icon: <Bold className="h-3.5 w-3.5" />,           action: () => insertAround("<strong>", "</strong>") },
    { kind: "btn", title: "Italic",        icon: <Italic className="h-3.5 w-3.5" />,          action: () => insertAround("<em>", "</em>") },
    { kind: "btn", title: "Strikethrough", icon: <Strikethrough className="h-3.5 w-3.5" />,   action: () => insertAround("<s>", "</s>") },
    { kind: "sep" },
    { kind: "btn", title: "Heading 2",  label: "H2", action: () => insertAround("\n<h2>", "</h2>\n") },
    { kind: "btn", title: "Heading 3",  label: "H3", action: () => insertAround("\n<h3>", "</h3>\n") },
    { kind: "btn", title: "Paragraph",  label: "P",  action: () => insertAround("\n<p>", "</p>\n") },
    { kind: "sep" },
    { kind: "btn", title: "Link",  icon: <Link2 className="h-3.5 w-3.5" />,      action: openLinkPanel },
    { kind: "btn", title: "Image", icon: <ImageIcon className="h-3.5 w-3.5" />,  action: openImagePanel },
    { kind: "sep" },
    { kind: "btn", title: "Bullet list",   icon: <List className="h-3.5 w-3.5" />,        action: () => insertAround("\n<ul>\n  <li>", "</li>\n</ul>\n", "list item") },
    { kind: "btn", title: "Numbered list", icon: <ListOrdered className="h-3.5 w-3.5" />, action: () => insertAround("\n<ol>\n  <li>", "</li>\n</ol>\n", "list item") },
    { kind: "sep" },
    { kind: "btn", title: "Blockquote",  icon: <Quote className="h-3.5 w-3.5" />, action: () => insertAround("\n<blockquote>\n  <p>", "</p>\n</blockquote>\n") },
    { kind: "btn", title: "Inline code", icon: <Code className="h-3.5 w-3.5" />,  action: () => insertAround("<code>", "</code>") },
    { kind: "btn", title: "Code block",  icon: <Code2 className="h-3.5 w-3.5" />, action: () => insertAround("\n<pre><code>", "</code></pre>\n") },
    { kind: "sep" },
    { kind: "btn", title: "Divider", icon: <Minus className="h-3.5 w-3.5" />, action: () => insertAt("\n<hr />\n") },
  ]

  const empty = !value.trim()

  return (
    <div className="w-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 bg-muted/40 border border-border rounded-t-lg">
        {tools.map((tool, i) =>
          tool.kind === "sep" ? (
            <div key={i} className="w-px h-5 bg-border mx-1 shrink-0" />
          ) : (
            <button
              key={tool.title}
              type="button"
              title={tool.title}
              onClick={tool.action}
              className={`flex items-center justify-center min-w-[28px] h-7 px-1.5 text-xs font-semibold text-foreground hover:bg-background rounded transition-colors ${
                (tool.title === "Link" && panel?.kind === "link") ||
                (tool.title === "Image" && panel?.kind === "image")
                  ? "bg-background ring-1 ring-primary/30"
                  : ""
              }`}
            >
              {tool.icon ?? tool.label}
            </button>
          )
        )}
        {uploading && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground pr-1">
            <Loader2 className="h-3 w-3 animate-spin" /> Uploading…
          </span>
        )}
      </div>

      {/* Inline panel — link */}
      {panel?.kind === "link" && (
        <div className="flex items-center gap-2 px-3 py-2 bg-muted/60 border-x border-border">
          <span className="text-xs font-medium text-muted-foreground shrink-0">Link</span>
          <input
            autoFocus
            type="url"
            placeholder="https://…"
            value={panel.url}
            onChange={(e) => setPanel({ ...panel, url: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); confirmLink() } if (e.key === "Escape") setPanel(null) }}
            className="flex-1 min-w-0 border border-border rounded px-2 py-1 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <input
            type="text"
            placeholder="Link text (optional)"
            value={panel.text}
            onChange={(e) => setPanel({ ...panel, text: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); confirmLink() } if (e.key === "Escape") setPanel(null) }}
            className="w-44 border border-border rounded px-2 py-1 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button type="button" onClick={confirmLink} title="Insert link" className="flex items-center justify-center h-7 w-7 rounded bg-primary text-primary-foreground hover:bg-primary/90">
            <Check className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => setPanel(null)} title="Cancel" className="flex items-center justify-center h-7 w-7 rounded hover:bg-muted text-muted-foreground">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Inline panel — image */}
      {panel?.kind === "image" && (
        <div className="flex items-center gap-2 px-3 py-2 bg-muted/60 border-x border-border">
          <span className="text-xs font-medium text-muted-foreground shrink-0">Image</span>
          <input
            autoFocus
            type="url"
            placeholder="https://… (or paste an image in the editor)"
            value={panel.url}
            onChange={(e) => setPanel({ ...panel, url: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); confirmImage() } if (e.key === "Escape") setPanel(null) }}
            className="flex-1 min-w-0 border border-border rounded px-2 py-1 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <input
            type="text"
            placeholder="Alt text"
            value={panel.alt}
            onChange={(e) => setPanel({ ...panel, alt: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); confirmImage() } if (e.key === "Escape") setPanel(null) }}
            className="w-44 border border-border rounded px-2 py-1 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button type="button" onClick={confirmImage} disabled={!panel.url} title="Insert image" className="flex items-center justify-center h-7 w-7 rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40">
            <Check className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => setPanel(null)} title="Cancel" className="flex items-center justify-center h-7 w-7 rounded hover:bg-muted text-muted-foreground">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Split pane */}
      <div className={`grid grid-cols-1 lg:grid-cols-2 border border-t-0 border-border rounded-b-lg overflow-hidden ${panel ? "" : ""}`}>
        {/* Source */}
        <div className="flex flex-col border-b lg:border-b-0 lg:border-r border-border">
          <div className="px-3 py-1 bg-muted/30 border-b border-border text-xs font-medium text-muted-foreground select-none">
            HTML source {uploading && <span className="text-primary/70 ml-1">— uploading image…</span>}
          </div>
          <textarea
            ref={ref}
            name={name}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onPaste={handlePaste}
            className="flex-1 w-full min-h-[420px] px-3 py-3 text-sm font-mono bg-background resize-none focus:outline-none leading-relaxed"
            placeholder="<p>Start writing… or paste an image directly into this area.</p>"
            spellCheck={false}
          />
        </div>

        {/* Preview */}
        <div className="flex flex-col">
          <div className="px-3 py-1 bg-muted/30 border-b border-border text-xs font-medium text-muted-foreground flex items-center gap-1.5 select-none">
            <Eye className="h-3 w-3" /> Preview — as it appears on the site
          </div>
          {empty ? (
            <div className="flex-1 min-h-[420px] flex items-center justify-center px-5 py-4">
              <p className="text-sm text-muted-foreground/50 italic">Preview will appear here as you type…</p>
            </div>
          ) : (
            <div
              className="flex-1 min-h-[420px] px-5 py-4 overflow-auto
                prose prose-neutral max-w-none prose-sm
                prose-headings:font-semibold prose-headings:text-foreground
                prose-p:text-muted-foreground prose-p:leading-relaxed
                prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                prose-strong:text-foreground prose-strong:font-semibold
                prose-li:text-muted-foreground prose-li:leading-relaxed
                prose-hr:border-border prose-code:text-foreground
                prose-code:bg-muted prose-code:px-1 prose-code:rounded
                prose-blockquote:text-muted-foreground prose-blockquote:border-l-primary/60
                prose-img:rounded-lg"
              dangerouslySetInnerHTML={{ __html: value }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
