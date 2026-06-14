import type { User } from '@supabase/supabase-js'

import { Breadcrumb } from '@/components/breadcrumb'
import { NavbarWrapper } from '@/components/navbar-wrapper'
import type { CmsPage } from '@/lib/cms/pages'

interface LegalPageViewProps {
  user: User | null
  page: CmsPage
  breadcrumbLabel: string
}

export function LegalPageView({ user, page, breadcrumbLabel }: LegalPageViewProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NavbarWrapper user={user} />
      <div className="max-w-3xl mx-auto w-full px-4 py-12 space-y-8">
        <Breadcrumb items={[{ label: breadcrumbLabel }]} />
        <div>
          <h1 className="text-3xl font-bold text-foreground">{page.title}</h1>
          {page.dateValue && (
            <p className="text-sm text-muted-foreground mt-2">
              {page.dateLabel}: {page.dateValue}
            </p>
          )}
        </div>
        <div
          className="prose prose-neutral max-w-none space-y-8
            prose-headings:font-semibold prose-headings:text-foreground
            prose-p:text-muted-foreground prose-a:text-primary prose-a:underline
            prose-li:text-muted-foreground prose-strong:text-foreground"
          dangerouslySetInnerHTML={{ __html: page.html }}
        />
      </div>
    </div>
  )
}
