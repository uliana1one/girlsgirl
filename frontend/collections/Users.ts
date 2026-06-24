import type { CollectionConfig } from 'payload'

import { canRegisterUser, isLoggedIn } from '@/lib/cms/payload-access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  access: {
    admin: isLoggedIn,
    create: canRegisterUser,
    read: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  fields: [],
}
