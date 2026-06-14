import type { User } from '@supabase/supabase-js'

import { Navbar } from '@/components/navbar'
import { getLandingNavLinks } from '@/lib/cms/landing'

interface NavbarWrapperProps {
  user: User | null
}

export async function NavbarWrapper({ user }: NavbarWrapperProps) {
  const navLinks = await getLandingNavLinks()
  return <Navbar user={user} navLinks={navLinks} />
}
