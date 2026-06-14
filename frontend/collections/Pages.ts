import type { CollectionConfig } from 'payload'

import { isLoggedIn, publicRead } from '@/lib/cms/payload-access'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
  },
  access: {
    read: publicRead,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: 'URL path without slash, e.g. terms, privacy, cookies, accessibility',
      },
    },
    {
      name: 'metaDescription',
      type: 'textarea',
    },
    {
      name: 'dateLabel',
      type: 'text',
      defaultValue: 'Effective date',
      admin: { description: 'Shown above body, e.g. "Effective date" or "Last reviewed"' },
    },
    {
      name: 'dateValue',
      type: 'text',
    },
    {
      name: 'html',
      type: 'textarea',
      required: true,
      label: 'Body (HTML)',
    },
  ],
}
