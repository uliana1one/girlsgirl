import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { getPayload } from 'payload'

import { parseStandaloneHtml } from '../lib/cms/parse-standalone-html.ts'

const dirname = path.dirname(fileURLToPath(import.meta.url))

function usage(): never {
  console.error(`Usage: pnpm cms:import-page -- <file.html> [--slug=authors/foo] [--publish]`)
  process.exit(1)
}

function argValue(flag: string): string | undefined {
  const entry = process.argv.find((a) => a.startsWith(`${flag}=`))
  return entry?.slice(flag.length + 1)
}

const fileArg = process.argv.find((a) => a.endsWith('.html'))
if (!fileArg) usage()

const filePath = path.resolve(fileArg)
const publish = process.argv.includes('--publish')
const slugOverride = argValue('--slug')

const source = readFileSync(filePath, 'utf8')
const parsed = parseStandaloneHtml(source, { defaultSlug: slugOverride })
const slug = slugOverride || parsed.slug

if (!slug) {
  console.error('Could not determine slug. Pass --slug=your/path')
  process.exit(1)
}

if (parsed.warnings.length) {
  console.warn('Warnings:', parsed.warnings.join(' '))
}

const { default: config } = await import(path.resolve(dirname, '../payload.config.ts'))

const payload = await getPayload({ config })

const existing = await payload.find({
  collection: 'pages',
  where: { slug: { equals: slug } },
  limit: 1,
  draft: true,
})

const data = {
  title: parsed.title || slug,
  slug,
  metaDescription: parsed.metaDescription,
  html: parsed.html,
  jsonLd: parsed.jsonLd || undefined,
  _status: publish ? ('published' as const) : ('draft' as const),
}

if (existing.docs[0]) {
  await payload.update({
    collection: 'pages',
    id: existing.docs[0].id,
    data,
    draft: !publish,
  })
  console.log(`Updated page "${slug}"${publish ? ' (published)' : ' (draft)'}`)
} else {
  await payload.create({
    collection: 'pages',
    data,
    draft: !publish,
  })
  console.log(`Created page "${slug}"${publish ? ' (published)' : ' (draft)'}`)
}
